import { env } from "@/lib/env";
import { logger } from "@/lib/logger";
import { profileSchema } from "@/lib/validation/profile";
import { AiUnavailableError, callClaude } from "./client";
import { buildFallbackProfile } from "./fallback-templates";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompts";
import type { ProfileInput } from "./prompts";
import type { Profile } from "@/types/profile";
import type { CareerCode } from "@/types/quiz";

export type GenerateProfileResult = {
  payload: Profile;
  aiGenerated: boolean;
  model: string | null; // env.ANTHROPIC_MODEL si fue IA; null si fallback
  durationMs: number;
  reason: string | null; // por qué se usó fallback (null si fue IA)
};

// Motivo de rechazo del contenido de la IA (además de los de AiUnavailableError).
class ProfileRejectedError extends Error {
  readonly reason: string;
  constructor(reason: string) {
    super(reason);
    this.name = "ProfileRejectedError";
    this.reason = reason;
  }
}

// La IA debe responder solo JSON, pero por robustez extraemos el primer objeto.
function extractFirstJsonObject(text: string): string | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  return text.slice(start, end + 1);
}

function sameOrder(actual: CareerCode[], expected: CareerCode[]): boolean {
  if (actual.length !== expected.length) return false;
  return actual.every((code, index) => code === expected[index]);
}

function parseAndValidate(raw: string, expectedOrder: CareerCode[]): Profile {
  const jsonText = extractFirstJsonObject(raw);
  if (!jsonText) throw new ProfileRejectedError("no_json");

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new ProfileRejectedError("invalid_json");
  }

  const result = profileSchema.safeParse(parsed);
  if (!result.success) throw new ProfileRejectedError("schema_invalid");

  const codes = result.data.careers.map((career) => career.code);
  if (!sameOrder(codes, expectedOrder)) throw new ProfileRejectedError("careers_mismatch");

  return result.data;
}

function failureReason(error: unknown): string {
  if (error instanceof AiUnavailableError) return error.reason;
  if (error instanceof ProfileRejectedError) return error.reason;
  return "unknown";
}

// Genera el perfil con IA; ante CUALQUIER fallo (timeout, JSON roto, esquema
// inválido, carreras que no coinciden) devuelve el fallback de plantillas.
// El usuario nunca ve un error por culpa de la IA (docs/architecture.md).
export async function generateProfile(input: ProfileInput): Promise<GenerateProfileResult> {
  const startedAt = Date.now();
  const expectedOrder = input.topCareers.map((career) => career.code);

  try {
    const raw = await callClaude(SYSTEM_PROMPT, buildUserPrompt(input));
    const payload = parseAndValidate(raw, expectedOrder);
    return { payload, aiGenerated: true, model: env.ANTHROPIC_MODEL, durationMs: Date.now() - startedAt, reason: null };
  } catch (error) {
    const reason = failureReason(error);
    logger.warn("Se usó plantilla de fallback para el perfil", { reason });
    return {
      payload: buildFallbackProfile(input),
      aiGenerated: false,
      model: null,
      durationMs: Date.now() - startedAt,
      reason,
    };
  }
}
