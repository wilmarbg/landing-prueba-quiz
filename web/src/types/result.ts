import type { JsonValue } from "./json";

// Espejo de la tabla `results`. scores mapea code de carrera -> puntaje 0..100.
// profile_payload se tipa como JsonValue: su estructura la define la fase de IA,
// aquí no se inventa.
export type Result = {
  id: string;
  session_id: string;
  scores: Record<string, number>;
  top_careers: string[];
  math_anxiety_flag: boolean;
  ai_generated: boolean;
  ai_model: string | null;
  profile_payload: JsonValue | null;
  created_at: Date;
};

// Datos para persistir un resultado. id y created_at los maneja la BD.
export type NewResult = {
  session_id: string;
  scores: Record<string, number>;
  top_careers: string[];
  math_anxiety_flag: boolean;
  ai_generated: boolean;
  ai_model: string | null;
  profile_payload: JsonValue | null;
};
