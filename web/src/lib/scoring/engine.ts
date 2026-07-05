import { QUESTIONS } from '@/config/questions';
import {
  MATH_ANXIETY_OPTION_IDS,
  SCORING_MATRIX,
  TOP_CAREERS_COUNT,
} from '@/config/scoring-matrix';
import { CAREER_CODES } from '@/types/quiz';
import type { CareerCode, Question } from '@/types/quiz';
import type { QuizAnswers, ResultData } from './types';

// Motor de afinidad: funciones PURAS, sin I/O, sin DB, sin IA. Mismas
// respuestas -> mismo resultado. El "match" es este cálculo transparente;
// la IA solo redacta la explicación después (ver docs/architecture.md).

// Crea un acumulador con las 6 carreras en 0. Base de raw, max y afinidad.
function createZeroScores(): Record<CareerCode, number> {
  const scores = {} as Record<CareerCode, number>;
  for (const code of CAREER_CODES) {
    scores[code] = 0;
  }
  return scores;
}

// Verifica que la opción exista Y pertenezca a esa pregunta. Un id desconocido
// o cruzado (opción de otra pregunta) se ignora sin romper el cálculo.
function isValidAnswer(questionId: string, optionId: string): boolean {
  const question = QUESTIONS.find((item) => item.id === questionId);
  if (!question) return false;
  return question.options.some((option) => option.id === optionId);
}

// Mayor peso que cualquier opción de esta pregunta aporta a `code` (0 si ninguna).
function bestOptionWeight(question: Question, code: CareerCode): number {
  let best = 0;
  for (const option of question.options) {
    const weight = SCORING_MATRIX[option.id]?.[code] ?? 0;
    if (weight > best) best = weight;
  }
  return best;
}

// Máximo teórico por carrera: como se elige UNA opción por pregunta, el techo
// es la suma, sobre todas las preguntas, de la opción más afín a esa carrera.
// Se deriva de la matriz + las preguntas; nada hardcodeado.
function calculateTheoreticalMax(): Record<CareerCode, number> {
  const max = createZeroScores();
  for (const question of QUESTIONS) {
    for (const code of CAREER_CODES) {
      max[code] += bestOptionWeight(question, code);
    }
  }
  return max;
}

// Constante de módulo: solo depende de config estática, se calcula una vez.
export const THEORETICAL_MAX = calculateTheoreticalMax();

// Suma los puntos de las opciones elegidas por carrera (respuestas inválidas
// se ignoran). Es el puntaje "crudo" antes de normalizar.
function calculateRawScores(answers: QuizAnswers): Record<CareerCode, number> {
  const raw = createZeroScores();
  for (const [questionId, optionId] of Object.entries(answers)) {
    if (!isValidAnswer(questionId, optionId)) continue;
    const weights = SCORING_MATRIX[optionId];
    if (!weights) continue;
    for (const code of CAREER_CODES) {
      raw[code] += weights[code] ?? 0;
    }
  }
  return raw;
}

// Normaliza raw contra el máximo teórico -> afinidad 0-100 por carrera.
function toAffinity(raw: Record<CareerCode, number>): Record<CareerCode, number> {
  const scores = createZeroScores();
  for (const code of CAREER_CODES) {
    const max = THEORETICAL_MAX[code];
    if (max === 0) continue; // carrera sin opciones a favor: queda en 0%
    const percentage = Math.round((raw[code] / max) * 100);
    scores[code] = Math.min(100, Math.max(0, percentage));
  }
  return scores;
}

// Las TOP_CAREERS_COUNT de mayor afinidad. Desempate determinista por el orden
// de CAREER_CODES para que el mismo empate produzca siempre el mismo top.
function pickTopCareers(scores: Record<CareerCode, number>): CareerCode[] {
  return [...CAREER_CODES]
    .sort((first, second) => {
      if (scores[second] !== scores[first]) return scores[second] - scores[first];
      return CAREER_CODES.indexOf(first) - CAREER_CODES.indexOf(second);
    })
    .slice(0, TOP_CAREERS_COUNT);
}

// True si el estudiante eligió alguna opción que revela miedo a la matemática.
function hasMathAnxiety(answers: QuizAnswers): boolean {
  const chosenOptionIds = Object.values(answers);
  return MATH_ANXIETY_OPTION_IDS.some((id) => chosenOptionIds.includes(id));
}

// Punto de entrada: respuestas -> afinidades, top 3 y flag. Puro y determinista.
export function calculateResult(answers: QuizAnswers): ResultData {
  const raw = calculateRawScores(answers);
  const scores = toAffinity(raw);
  return {
    scores,
    topCareers: pickTopCareers(scores),
    mathAnxietyFlag: hasMathAnxiety(answers),
  };
}
