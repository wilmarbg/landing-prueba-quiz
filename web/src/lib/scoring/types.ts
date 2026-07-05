import type { CareerCode } from '@/types/quiz';

// Respuestas del test tal como llegan del cliente: por cada pregunta, el id de
// la opción elegida. questionId y optionId son los de config/questions.ts.
export type QuizAnswers = Record<string, string>;

// Salida pura del motor de scoring. La capa `services` la traduce a las
// columnas de la tabla `results` (scores, top_careers, math_anxiety_flag).
export interface ResultData {
  scores: Record<CareerCode, number>; // afinidad 0-100 por cada una de las 6 carreras
  topCareers: CareerCode[]; // las TOP_CAREERS_COUNT de mayor afinidad, orden desc
  mathAnxietyFlag: boolean; // activó el ángulo anti-miedo a la matemática
}
