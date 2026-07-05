import type { JsonValue } from "./json";

// Espejo de la tabla `answers`. answer_value es JSONB: guarda la opción u
// opciones elegidas (respuestas cerradas, ya validadas contra la config).
export type AnswerValue = JsonValue;

export type Answer = {
  // id es BIGSERIAL: node-pg lo devuelve como string (bigint). No se usa en la app.
  id: string;
  session_id: string;
  question_id: string;
  answer_value: AnswerValue;
  answered_at: Date;
};
