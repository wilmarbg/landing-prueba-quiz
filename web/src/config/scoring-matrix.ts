import { CAREER_CODES } from '@/types/quiz';
import type { CareerCode, ScoringMatrix } from '@/types/quiz';

// =====================================================================
// MATRIZ DE SCORING — la decisión de producto más importante del test.
//
// Cada opción del test aporta puntos (0-3) a una o varias carreras.
// Estos pesos NO los define la IA: los definimos nosotros con criterio,
// y por eso el resultado es explicable y defendible ante el jurado.
//
// La IA solo redacta la explicación del resultado; el "match" en sí
// es este cálculo transparente. Ajustar aquí no toca el copy del test.
//
// Escala de intención:
//   3 = la opción apunta claramente a esa carrera
//   2 = afinidad fuerte secundaria
//   1 = afinidad leve / rasgo compartido
//   (sin entrada) = no aporta
// =====================================================================

export const SCORING_MATRIX: ScoringMatrix = {
  // Q1 — ¿Qué te emocionaría más construir?
  q1_app: { sistemas: 3 },
  q1_robot: { mecatronica: 3, electronica: 1 },
  q1_red: { telecomunicaciones: 3 },
  q1_fabrica: { industrial: 3, administrativa: 1 },
  q1_dispositivo: { electronica: 3, mecatronica: 1 },

  // Q2 — ¿Qué actividad harías por horas?
  q2_programar: { sistemas: 3, telecomunicaciones: 1 },
  q2_armar: { electronica: 3, mecatronica: 2 },
  q2_organizar: { administrativa: 3, industrial: 1 },
  q2_optimizar: { industrial: 3, administrativa: 1 },
  q2_conectar: { telecomunicaciones: 3, mecatronica: 1 },

  // R1 — Reto de lógica (engranajes). Correcta: r1_horario.
  // Aporte leve a carreras de razonamiento espacial/mecánico; el valor
  // principal del reto es la confianza (ver math_anxiety en el resultado).
  r1_horario: { mecatronica: 1, electronica: 1 },
  r1_antihorario: {},
  r1_nogira: {},

  // Q3 — ¿Qué problema de Guatemala resolverías?
  q3_negocios: { sistemas: 3, administrativa: 1 },
  q3_internet: { telecomunicaciones: 3 },
  q3_automatizar: { mecatronica: 3, industrial: 1 },
  q3_eficiencia: { industrial: 3, administrativa: 2 },
  q3_dispositivos: { electronica: 3, mecatronica: 1 },

  // Q4 — ¿Cómo prefieres aprender? (aporte moderado)
  q4_manos: { mecatronica: 2, electronica: 2 },
  q4_logica: { sistemas: 2, electronica: 1 },
  q4_panorama: { industrial: 2, administrativa: 2 },
  q4_gente: { administrativa: 3 },

  // R2 — Reto de enfoque (sin respuesta correcta; revela estilo)
  r2_app: { sistemas: 3 },
  r2_datos: { industrial: 2, sistemas: 1 },
  r2_sensor: { mecatronica: 2, electronica: 2 },
  r2_proceso: { administrativa: 2, industrial: 2 },

  // Q5 — ¿Dónde te ves trabajando?
  q5_software: { sistemas: 3 },
  q5_planta: { mecatronica: 2, electronica: 2 },
  q5_liderando: { administrativa: 3, industrial: 1 },
  q5_campo: { telecomunicaciones: 3 },
  q5_produccion: { industrial: 3 },

  // Q6 — Relación con la matemática (aporte leve; ver flag abajo)
  q6_gusta: { electronica: 1, mecatronica: 1, sistemas: 1 },
  q6_defiendo: {},
  q6_estresa: {},
  q6_miedo: {},
};

// Opciones que activan el ángulo anti-miedo a la matemática.
// Si el estudiante elige alguna, results.math_anxiety_flag = true y el
// perfil incluye un mensaje que desactiva ese miedo + la ruta de 30 días
// enfatiza reforzar bases antes del examen de ubicación.
export const MATH_ANXIETY_OPTION_IDS: string[] = ['q6_estresa', 'q6_miedo'];

// Cuántas carreras se muestran como resultado (top N).
export const TOP_CAREERS_COUNT = 3;

// --- Notas para el motor de scoring (lib/scoring/engine.ts) ---
// 1. Sumar los puntos de cada opción elegida por carrera -> raw[code].
// 2. Calcular el máximo teórico por carrera recorriendo TODAS las
//    preguntas y tomando, en cada una, la opción que más aporta a esa
//    carrera. Esto se deriva de esta misma matriz (no hardcodear).
// 3. affinity[code] = round(raw[code] / maxTeorico[code] * 100), 0-100.
//    Normalizar por el máximo de cada carrera corrige que unas tengan
//    más opciones a favor que otras (ej. telecomunicaciones).
// 4. top = las TOP_CAREERS_COUNT carreras con mayor affinity (desempate
//    por orden de CAREER_CODES para que sea determinista).
export function isValidCareerCode(code: string): code is CareerCode {
  return (CAREER_CODES as readonly string[]).includes(code);
}
