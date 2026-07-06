import { QUESTIONS } from "@/config/questions";
import { getCareer } from "@/config/careers";
import { EVENT_TYPES } from "@/types/event";
import type { EventType } from "@/types/event";
import type { DropOff } from "@/lib/db/metrics";

// Traducción humana de cada evento del funnel para audiencia de negocio (nada de
// nombres técnicos). Record exhaustivo: si se agrega un EventType, TS obliga a
// traducirlo aquí. Varios eventos comparten etiqueta a propósito (se agrupan).
export const EVENT_LABELS: Record<EventType, string> = {
  page_view: "Solo miró la página de inicio",
  quiz_start: "Empezó el test y lo dejó",
  question_answered: "Se quedó a mitad del test",
  challenge_start: "Llegó a un reto y lo dejó",
  challenge_completed: "Resolvió un reto y luego salió",
  quiz_completed: "Terminó el test sin ver su resultado",
  result_viewed: "Vio su resultado (no dejó datos)",
  ai_profile_generated: "Vio su resultado (no dejó datos)",
  ai_fallback_used: "Vio su resultado (no dejó datos)",
  lead_form_viewed: "Vio el formulario y no lo envió",
  lead_submitted: "Dejó sus datos",
  result_shared: "Compartió su resultado (no dejó datos)",
  cta_clicked: "Fue a ver una carrera (no dejó datos)",
};

// Frontera de negocio: haber completado el test (quiz_completed) parte el funnel
// entre "se fue antes" y "terminó sin convertir".
const COMPLETED_INDEX = EVENT_TYPES.indexOf("quiz_completed");

function labelForEvent(eventType: string): string {
  return EVENT_LABELS[eventType as EventType] ?? "Otro paso";
}

function phaseForEvent(eventType: string): "before" | "after" {
  const index = EVENT_TYPES.indexOf(eventType as EventType);
  return index !== -1 && index < COMPLETED_INDEX ? "before" : "after";
}

// Traduce el valor crudo de `step` (question_id, career code o método) a algo
// legible. Nunca devuelve un id crudo: lo desconocido cae a "—".
export function humanizeStep(step: string | null): string {
  if (!step) return "—";
  const question = QUESTIONS.find((item) => item.id === step);
  if (question) {
    const kindLabel = question.kind === "challenge" ? "Reto" : "Pregunta";
    const number = parseInt(question.eyebrow.replace(/\D/g, ""), 10); // 'PREGUNTA 03' → 3
    return Number.isNaN(number) ? kindLabel : `${kindLabel} ${number}`;
  }
  const career = getCareer(step);
  if (career) return career.shortName;
  return "—";
}

export type DropOffGroupRow = {
  evento: string;
  paso: string;
  personas: number;
};

export type DropOffGroups = {
  before: DropOffGroupRow[];
  after: DropOffGroupRow[];
};

// Agrupa las filas técnicas por (etiqueta humana + paso humano) sumando sesiones
// y las reparte en los dos bloques de lectura de negocio, cada uno ordenado por
// número de personas desc. Presentación pura: no toca el SQL ni la vista.
export function buildDropOffGroups(rows: DropOff[]): DropOffGroups {
  const merged = new Map<string, { phase: "before" | "after"; evento: string; paso: string; personas: number }>();

  for (const row of rows) {
    const phase = phaseForEvent(row.ultimoEvento);
    const evento = labelForEvent(row.ultimoEvento);
    const paso = humanizeStep(row.ultimoPaso);
    const key = `${phase}::${evento}::${paso}`;
    const existing = merged.get(key);
    if (existing) existing.personas += row.sesiones;
    else merged.set(key, { phase, evento, paso, personas: row.sesiones });
  }

  const before: DropOffGroupRow[] = [];
  const after: DropOffGroupRow[] = [];
  for (const item of merged.values()) {
    const target = item.phase === "before" ? before : after;
    target.push({ evento: item.evento, paso: item.paso, personas: item.personas });
  }
  const byPersonas = (a: DropOffGroupRow, b: DropOffGroupRow) => b.personas - a.personas;
  before.sort(byPersonas);
  after.sort(byPersonas);
  return { before, after };
}
