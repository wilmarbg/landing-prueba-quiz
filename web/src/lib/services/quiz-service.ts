import { createSession } from "@/lib/db/sessions";
import { upsertAnswer } from "@/lib/db/answers";
import { isForeignKeyViolation } from "@/lib/db/errors";
import { hashIp } from "@/lib/security/ip-hash";
import { recordEvent } from "./event-service";
import type { DeviceType } from "@/types/session";

type CreateQuizSessionInput = {
  ip: string | null;
  userAgent: string | null;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  logPageView: boolean;
};

// Outcome distinguible: si el session_id (de la cookie) ya no existe en BD, el
// FK falla y lo reportamos como sesión inválida para que el handler responda 401.
export type RecordAnswerOutcome = { kind: "ok" } | { kind: "session_not_found" };

// Heurística simple de dispositivo desde el user-agent (suficiente para métricas).
function deviceTypeFromUserAgent(userAgent: string | null): DeviceType | null {
  if (!userAgent) return null;
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk|android(?!.*mobile)/.test(ua)) return "tablet";
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/.test(ua)) return "mobile";
  return "desktop";
}

// Crea la sesión anónima. La IP se hashea de inmediato (nunca se persiste cruda).
export async function createQuizSession(input: CreateQuizSessionInput): Promise<string> {
  const session = await createSession({
    device_type: deviceTypeFromUserAgent(input.userAgent),
    user_agent: input.userAgent,
    referrer: input.referrer,
    utm_source: input.utmSource,
    utm_medium: input.utmMedium,
    utm_campaign: input.utmCampaign,
    ip_hash: input.ip ? hashIp(input.ip) : null,
  });

  if (input.logPageView) {
    await recordEvent(session.id, "page_view");
  }

  return session.id;
}

// Guarda una respuesta (upsert) y registra el evento question_answered.
export async function recordAnswer(
  sessionId: string,
  questionId: string,
  optionId: string,
): Promise<RecordAnswerOutcome> {
  try {
    await upsertAnswer(sessionId, questionId, optionId);
  } catch (error) {
    if (isForeignKeyViolation(error)) return { kind: "session_not_found" };
    throw error;
  }
  await recordEvent(sessionId, "question_answered", { questionId }, questionId);
  return { kind: "ok" };
}
