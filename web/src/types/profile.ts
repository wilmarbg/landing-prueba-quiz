import type { CareerCode } from "./quiz";

// Estructura de `results.profile_payload`. Es la MISMA para la IA y para el
// fallback de plantillas, así la UI (Fase 6) no distingue el origen.
export type ProfileCareer = {
  code: CareerCode;
  whyYou: string; // por qué TÚ: conecta sus respuestas con la carrera
  firstProject: string; // 1 proyecto concreto de primer año
};

export type ProfileMathSection = {
  title: string;
  body: string; // tono según la relación del estudiante con la matemática
};

export type ProfilePrepWeek = {
  week: number; // 1..4
  focus: string;
  actions: string[]; // 2-3 acciones concretas y gratuitas
};

export type Profile = {
  intro: string; // 2-3 frases, habla del estudiante
  careers: ProfileCareer[]; // exactamente 3, en el orden de topCareers
  mathSection: ProfileMathSection; // siempre presente
  prepPlan: ProfilePrepWeek[]; // ruta de 30 días en 4 semanas
  closing: string;
};
