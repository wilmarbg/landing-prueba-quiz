import { pool } from "./pool";
import type { NewResult, Result } from "@/types/result";
import type { JsonValue } from "@/types/json";

// Persiste el resultado calculado de una sesión. scores y profile_payload van
// como JSONB (JSON.stringify + cast); top_careers como text[] (node-pg mapea
// el array JS directamente). La BD genera id y created_at.
// Idempotente por session_id (UNIQUE): si otra request concurrente ya insertó
// el result, ON CONFLICT DO NOTHING evita duplicar y devolvemos el existente.
export async function insertResult(data: NewResult): Promise<Result> {
  const inserted = await pool.query<Result>(
    `INSERT INTO results
       (session_id, scores, top_careers, math_anxiety_flag, ai_generated, ai_model, profile_payload)
     VALUES ($1, $2::jsonb, $3, $4, $5, $6, $7::jsonb)
     ON CONFLICT (session_id) DO NOTHING
     RETURNING *`,
    [
      data.session_id,
      JSON.stringify(data.scores),
      data.top_careers,
      data.math_anxiety_flag,
      data.ai_generated,
      data.ai_model,
      data.profile_payload === null ? null : JSON.stringify(data.profile_payload),
    ],
  );
  if (inserted.rows[0]) return inserted.rows[0];

  // Hubo conflicto: el result ya existía. Lo leemos y lo devolvemos.
  const existing = await findResultBySessionId(data.session_id);
  if (!existing) throw new Error("insertResult: conflicto sin fila existente");
  return existing;
}

// Busca un resultado por su id (ruta pública compartible /resultado/[id]).
export async function findResultById(id: string): Promise<Result | null> {
  const result = await pool.query<Result>(`SELECT * FROM results WHERE id = $1`, [id]);
  return result.rows[0] ?? null;
}

// Busca el resultado de una sesión (session_id es UNIQUE). La usa /api/result
// para no recalcular (regla 11) y el lead-service para vincular result_id.
export async function findResultBySessionId(sessionId: string): Promise<Result | null> {
  const result = await pool.query<Result>(`SELECT * FROM results WHERE session_id = $1`, [sessionId]);
  return result.rows[0] ?? null;
}

// Backfill perezoso del perfil (filas viejas con profile_payload NULL). El
// WHERE ... IS NULL hace la operación idempotente: solo escribe el primero que
// llega; una request concurrente afecta 0 filas y lee la ya existente. Nunca
// sobrescribe un profile_payload ya presente.
export async function updateResultProfileIfAbsent(
  id: string,
  profilePayload: JsonValue,
  aiGenerated: boolean,
  aiModel: string | null,
): Promise<Result> {
  const updated = await pool.query<Result>(
    `UPDATE results
       SET profile_payload = $2::jsonb, ai_generated = $3, ai_model = $4
     WHERE id = $1 AND profile_payload IS NULL
     RETURNING *`,
    [id, JSON.stringify(profilePayload), aiGenerated, aiModel],
  );
  if (updated.rows[0]) return updated.rows[0];

  // Otra request lo llenó primero (o el id no existe): devolvemos lo que hay.
  const existing = await findResultById(id);
  if (!existing) throw new Error("updateResultProfileIfAbsent: fila inexistente");
  return existing;
}
