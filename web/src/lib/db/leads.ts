import { pool } from "./pool";
import type { Lead, NewLead } from "@/types/lead";

// Upsert de lead por (contact_channel, lower(contact_value)) — así el mismo
// contacto no genera filas duplicadas si el usuario reenvía el formulario.
// consent_at se deriva de consent en la BD (now() si consintió, si no NULL).
export async function upsertLead(data: NewLead): Promise<Lead> {
  const result = await pool.query<Lead>(
    `INSERT INTO leads
       (session_id, result_id, full_name, contact_channel, contact_value,
        career_interest, consent, consent_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, CASE WHEN $7 THEN now() ELSE NULL END)
     ON CONFLICT (contact_channel, lower(contact_value))
     DO UPDATE SET
       full_name       = EXCLUDED.full_name,
       career_interest = EXCLUDED.career_interest,
       consent         = EXCLUDED.consent,
       consent_at      = EXCLUDED.consent_at,
       session_id      = EXCLUDED.session_id,
       result_id       = EXCLUDED.result_id
     RETURNING *`,
    [
      data.session_id,
      data.result_id,
      data.full_name,
      data.contact_channel,
      data.contact_value,
      data.career_interest,
      data.consent,
    ],
  );
  return result.rows[0];
}
