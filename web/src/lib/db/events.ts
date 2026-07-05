import { pool } from "./pool";
import type { EventMetadata, EventType } from "@/types/event";

// Registra un evento del funnel. metadata es opcional (default {}); step es la
// pantalla/paso donde ocurrió (columna propia, la usa la vista v_drop_off).
export async function insertEvent(
  sessionId: string,
  eventType: EventType,
  metadata: EventMetadata = {},
  step: string | null = null,
): Promise<void> {
  await pool.query(
    `INSERT INTO events (session_id, event_type, step, metadata)
     VALUES ($1, $2, $3, $4::jsonb)`,
    [sessionId, eventType, step, JSON.stringify(metadata)],
  );
}
