import { findSessionById, markCompleted } from "@/lib/db/sessions";
import { listAnswersBySession } from "@/lib/db/answers";
import {
  findResultById,
  findResultBySessionId,
  insertResult,
  updateResultProfileIfAbsent,
} from "@/lib/db/results";
import { calculateResult } from "@/lib/scoring/engine";
import { generateProfile } from "@/lib/ai/profile-generator";
import { profileSchema } from "@/lib/validation/profile";
import { isValidCareerCode } from "@/config/scoring-matrix";
import { getCareer } from "@/config/careers";
import { QUESTIONS } from "@/config/questions";
import { CAREER_CODES } from "@/types/quiz";
import { recordEvent } from "./event-service";
import type { ProfileInput } from "@/lib/ai/prompts";
import type { Career, CareerCode } from "@/types/quiz";
import type { QuizAnswers } from "@/lib/scoring/types";
import type { Profile } from "@/types/profile";
import type { JsonValue } from "@/types/json";
import type { Result } from "@/types/result";

type ResultSummary = {
  resultId: string;
  scores: Record<CareerCode, number>;
  topCareers: CareerCode[];
  mathAnxietyFlag: boolean;
};

// La sesión inexistente se distingue para que /api/result responda 404 (regla 11).
export type ComputeResultOutcome =
  | { kind: "ok"; result: ResultSummary }
  | { kind: "session_not_found" };

export type ResultCareerDetail = { career: Career; affinity: number };

// Payload público de la pantalla compartible: SOLO contenido del resultado,
// carreras y el perfil redactado. Nunca session_id ni ip_hash.
export type ResultDetail = {
  resultId: string;
  scores: Record<CareerCode, number>;
  topCareers: ResultCareerDetail[];
  mathAnxietyFlag: boolean;
  profile: Profile;
};

// La BD guarda scores como Record<string, number>; lo reconstruimos con las 6
// claves conocidas (carrera sin puntos = 0).
function toCareerScores(raw: Record<string, number>): Record<CareerCode, number> {
  const scores = {} as Record<CareerCode, number>;
  for (const code of CAREER_CODES) {
    scores[code] = raw[code] ?? 0;
  }
  return scores;
}

function onlyValidCareerCodes(codes: string[]): CareerCode[] {
  return codes.filter(isValidCareerCode);
}

function resolveCareers(codes: string[]): Career[] {
  const careers: Career[] = [];
  for (const code of onlyValidCareerCodes(codes)) {
    const career = getCareer(code);
    if (career) careers.push(career);
  }
  return careers;
}

function toSummary(result: Result): ResultSummary {
  return {
    resultId: result.id,
    scores: toCareerScores(result.scores),
    topCareers: onlyValidCareerCodes(result.top_careers),
    mathAnxietyFlag: result.math_anxiety_flag,
  };
}

// Reconstruye QuizAnswers desde las filas persistidas (answer_value = optionId).
async function loadAnswers(sessionId: string): Promise<QuizAnswers> {
  const rows = await listAnswersBySession(sessionId);
  const answers: QuizAnswers = {};
  for (const row of rows) {
    if (typeof row.answer_value === "string") {
      answers[row.question_id] = row.answer_value;
    }
  }
  return answers;
}

// Traduce cada respuesta a su texto legible (pregunta + label de la opción).
function labelForAnswer(questionId: string, optionId: string): { question: string; answer: string } | null {
  const question = QUESTIONS.find((item) => item.id === questionId);
  if (!question) return null;
  const option = question.options.find((item) => item.id === optionId);
  if (!option) return null;
  return { question: question.title, answer: option.label };
}

function buildAnswerLabels(answers: QuizAnswers): Array<{ question: string; answer: string }> {
  const labels: Array<{ question: string; answer: string }> = [];
  for (const question of QUESTIONS) {
    const optionId = answers[question.id];
    if (!optionId) continue;
    const label = labelForAnswer(question.id, optionId);
    if (label) labels.push(label);
  }
  return labels;
}

function buildProfileInput(
  topCareers: Career[],
  scores: Record<CareerCode, number>,
  mathAnxietyFlag: boolean,
  answers: QuizAnswers,
): ProfileInput {
  const q6 = answers["q6"];
  const r1 = answers["r1"];
  return {
    topCareers,
    scores,
    answerLabels: buildAnswerLabels(answers),
    mathAnxietyFlag,
    mathAnswerLabel: q6 ? (labelForAnswer("q6", q6)?.answer ?? null) : null,
    challengeR1: r1 ? (r1 === "r1_horario" ? "correct" : "incorrect") : "unanswered",
  };
}

// Lee el perfil persistido y lo valida. Si es null o quedó corrupto, devuelve
// null para disparar el backfill (autosana filas viejas o inválidas).
function readStoredProfile(payload: JsonValue | null): Profile | null {
  if (payload === null) return null;
  const parsed = profileSchema.safeParse(payload);
  return parsed.success ? parsed.data : null;
}

// Calcula (o recupera) el resultado de una sesión. El scoring corre SIEMPRE en
// servidor sobre las respuestas persistidas; el cliente no envía puntajes. Tras
// el scoring genera el perfil (IA con fallback) y lo persiste junto al result.
export async function computeResultForSession(sessionId: string): Promise<ComputeResultOutcome> {
  const session = await findSessionById(sessionId);
  if (!session) return { kind: "session_not_found" };

  const existing = await findResultBySessionId(sessionId);
  if (existing) return { kind: "ok", result: toSummary(existing) };

  const answers = await loadAnswers(sessionId);
  const computed = calculateResult(answers);
  const input = buildProfileInput(resolveCareers(computed.topCareers), computed.scores, computed.mathAnxietyFlag, answers);
  const profile = await generateProfile(input);

  const saved = await insertResult({
    session_id: sessionId,
    scores: computed.scores,
    top_careers: computed.topCareers,
    math_anxiety_flag: computed.mathAnxietyFlag,
    ai_generated: profile.aiGenerated,
    ai_model: profile.model,
    profile_payload: profile.payload,
  });

  await markCompleted(sessionId);
  await recordEvent(sessionId, "quiz_completed");
  await recordEvent(sessionId, profile.aiGenerated ? "ai_profile_generated" : "ai_fallback_used", {
    durationMs: profile.durationMs,
    reason: profile.reason,
  });

  return { kind: "ok", result: toSummary(saved) };
}

function buildCareerDetails(
  codes: CareerCode[],
  scores: Record<CareerCode, number>,
): ResultCareerDetail[] {
  const details: ResultCareerDetail[] = [];
  for (const code of codes) {
    const career = getCareer(code);
    if (!career) continue;
    details.push({ career, affinity: scores[code] });
  }
  return details;
}

// Backfill perezoso para filas de fases previas con profile_payload NULL: genera
// el perfil ahora, lo persiste con UPDATE idempotente y emite el evento. No se
// ejecuta en filas nuevas (nacen con perfil). Ver docs/architecture.md.
async function backfillProfile(result: Result): Promise<Profile> {
  const answers = await loadAnswers(result.session_id);
  const input = buildProfileInput(
    resolveCareers(result.top_careers),
    toCareerScores(result.scores),
    result.math_anxiety_flag,
    answers,
  );
  const generated = await generateProfile(input);
  const persisted = await updateResultProfileIfAbsent(
    result.id,
    generated.payload,
    generated.aiGenerated,
    generated.model,
  );
  await recordEvent(result.session_id, generated.aiGenerated ? "ai_profile_generated" : "ai_fallback_used", {
    durationMs: generated.durationMs,
    reason: generated.reason,
    backfill: true,
  });
  return readStoredProfile(persisted.profile_payload) ?? generated.payload;
}

// Detalle público para /resultado/[id]: resultado + carreras del top con su
// contenido rico desde config (no de BD) + el perfil. Sin datos sensibles.
export async function getResultDetail(resultId: string): Promise<ResultDetail | null> {
  const result = await findResultById(resultId);
  if (!result) return null;

  const profile = readStoredProfile(result.profile_payload) ?? (await backfillProfile(result));
  const scores = toCareerScores(result.scores);

  return {
    resultId: result.id,
    scores,
    topCareers: buildCareerDetails(onlyValidCareerCodes(result.top_careers), scores),
    mathAnxietyFlag: result.math_anxiety_flag,
    profile,
  };
}
