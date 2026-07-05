import { pool } from "./pool";
import type { AnswerValue } from "@/types/answer";

// Fila mínima que necesita el scoring: qué opción se eligió en cada pregunta.
export type AnswerRow = { question_id: string; answer_value: AnswerValue };

// Guarda (o reemplaza) la respuesta de una pregunta para una sesión.
// El UNIQUE (session_id, question_id) hace idempotente el reintento del cliente:
// re-responder actualiza el valor en vez de duplicar filas.
export async function upsertAnswer(
  sessionId: string,
  questionId: string,
  value: AnswerValue,
): Promise<void> {
  await pool.query(
    `INSERT INTO answers (session_id, question_id, answer_value)
     VALUES ($1, $2, $3::jsonb)
     ON CONFLICT (session_id, question_id)
     DO UPDATE SET answer_value = EXCLUDED.answer_value, answered_at = now()`,
    [sessionId, questionId, JSON.stringify(value)],
  );
}

// Todas las respuestas de una sesión, para recalcular el scoring en servidor.
export async function listAnswersBySession(sessionId: string): Promise<AnswerRow[]> {
  const result = await pool.query<AnswerRow>(
    `SELECT question_id, answer_value FROM answers WHERE session_id = $1`,
    [sessionId],
  );
  return result.rows;
}
