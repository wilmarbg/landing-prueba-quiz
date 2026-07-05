import { findSessionById } from "@/lib/db/sessions";
import { findResultBySessionId } from "@/lib/db/results";
import { upsertLead } from "@/lib/db/leads";
import { recordEvent } from "./event-service";
import type { ContactChannel } from "@/types/lead";

type SubmitLeadInput = {
  fullName: string;
  contactChannel: ContactChannel;
  contactValue: string; // ya normalizado por la capa de validación
  careerInterest: string | null; // ya validado como CareerCode o null
  sessionId: string | null;
};

// Persiste el lead (upsert por contacto). Vincula session_id y result_id SOLO si
// existen realmente (una cookie huérfana no debe romper el FK): resolvemos la
// sesión y su resultado antes de insertar.
export async function submitLead(input: SubmitLeadInput): Promise<void> {
  const session = input.sessionId ? await findSessionById(input.sessionId) : null;
  const sessionId = session ? session.id : null;
  const result = sessionId ? await findResultBySessionId(sessionId) : null;

  await upsertLead({
    session_id: sessionId,
    result_id: result ? result.id : null,
    full_name: input.fullName,
    contact_channel: input.contactChannel,
    contact_value: input.contactValue,
    career_interest: input.careerInterest,
    consent: true,
  });

  if (sessionId) {
    await recordEvent(sessionId, "lead_submitted");
  }
}
