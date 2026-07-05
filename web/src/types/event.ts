import type { JsonValue } from "./json";

// Nombres canónicos de event_type (EstructuraBD.md / architecture.md).
// La columna es TEXT en la BD, pero la app centraliza los nombres aquí: no
// inventar otros. Se usa TEXT (no ENUM) para iterar sin migraciones.
// Fuente ÚNICA de verdad: el array; el tipo se deriva de él (para poder
// reutilizar la lista en el enum de zod sin duplicarla).
export const EVENT_TYPES = [
  "page_view",
  "quiz_start",
  "question_answered",
  "challenge_start",
  "challenge_completed",
  "quiz_completed",
  "result_viewed",
  "ai_profile_generated",
  "ai_fallback_used",
  "lead_form_viewed",
  "lead_submitted",
  "result_shared",
  "cta_clicked",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

// metadata JSONB libre: objeto de claves string con valores JSON.
export type EventMetadata = { [key: string]: JsonValue };
