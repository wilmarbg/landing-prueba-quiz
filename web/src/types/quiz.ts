// Tipos del dominio del test vocacional.
// Fuente de verdad de los códigos de carrera: deben coincidir EXACTAMENTE
// con la columna careers.code en PostgreSQL.

export const CAREER_CODES = [
  'sistemas',
  'electronica',
  'mecatronica',
  'telecomunicaciones',
  'industrial',
  'administrativa',
] as const;

export type CareerCode = (typeof CAREER_CODES)[number];

export interface Career {
  code: CareerCode;
  name: string; // nombre oficial completo (para resultados formales)
  shortName: string; // nombre corto para la UI
  faculty: 'FISICC' | 'FACTI';
  tagline: string; // frase gancho de una línea
  description: string; // qué es, en lenguaje cercano
  projects: string[]; // qué podrías construir (ejemplos concretos)
  dayInLife: string; // cómo se siente un día típico
  outcomes: string[]; // salidas laborales
  traits: string[]; // palabras clave que se pasan al prompt de IA
  infoUrl: string; // enlace oficial (verificar antes de entregar)
}

export type QuestionKind = 'question' | 'challenge';

export interface QuestionOption {
  id: string; // clave única; enlaza con scoring-matrix.ts (ej. 'q1_app')
  label: string; // texto visible al estudiante
  hint?: string; // subtítulo opcional
}

export interface Question {
  id: string; // ej. 'q1', 'r1'
  kind: QuestionKind; // 'question' = pregunta normal, 'challenge' = mini-reto
  order: number; // orden de aparición (1..N)
  eyebrow: string; // etiqueta mono, ej. 'PREGUNTA 01' / 'RETO 01'
  title: string; // la pregunta visible
  helper?: string; // texto de apoyo opcional
  options: QuestionOption[];
  correctOptionId?: string; // solo retos con respuesta correcta (feedback positivo)
}

// Mapa de pesos: id de opción -> puntos que aporta a cada carrera.
// Una opción puede aportar a varias carreras. Las opciones sin entrada
// (o vacías) no aportan puntos: es intencional.
export type ScoringMatrix = Record<string, Partial<Record<CareerCode, number>>>;
