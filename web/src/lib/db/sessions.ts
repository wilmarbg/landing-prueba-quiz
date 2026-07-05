import { pool } from "./pool";
import type { NewSession, Session } from "@/types/session";

// Crea una sesión anónima. La BD genera id, started_at y deja completed_at NULL.
export async function createSession(data: NewSession): Promise<Session> {
  const result = await pool.query<Session>(
    `INSERT INTO sessions
       (device_type, user_agent, referrer, utm_source, utm_medium, utm_campaign, ip_hash)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      data.device_type,
      data.user_agent,
      data.referrer,
      data.utm_source,
      data.utm_medium,
      data.utm_campaign,
      data.ip_hash,
    ],
  );
  return result.rows[0];
}

// Busca una sesión por id. La usa /api/result (regla 11: 404 si no existe) y
// el lead-service para vincular solo sesiones válidas.
export async function findSessionById(id: string): Promise<Session | null> {
  const result = await pool.query<Session>(`SELECT * FROM sessions WHERE id = $1`, [id]);
  return result.rows[0] ?? null;
}

// Marca la sesión como completada al terminar el test.
export async function markCompleted(sessionId: string): Promise<void> {
  await pool.query(`UPDATE sessions SET completed_at = now() WHERE id = $1`, [sessionId]);
}
