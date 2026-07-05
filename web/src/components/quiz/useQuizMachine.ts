"use client";

import { useEffect, useReducer, useRef } from "react";
import { useRouter } from "next/navigation";
import { QUESTIONS } from "@/config/questions";
import { trackEvent } from "@/lib/analytics";
import { computeResult, createSession, postAnswer } from "./quiz-api";

const SELECT_ADVANCE_MS = 250;

export type QuizPhase = "answering" | "challengeFeedback" | "submittingResult" | "resultError";

type QuizState = {
  stepIndex: number;
  answers: Record<string, string>;
  phase: QuizPhase;
  pendingOptionId: string | null;
  challengeCorrect: boolean | null;
};

type QuizAction =
  | { type: "select"; optionId: string }
  | { type: "challengeFeedback"; correct: boolean }
  | { type: "advance" }
  | { type: "back" }
  | { type: "submitting" }
  | { type: "resultError" };

const initialState: QuizState = {
  stepIndex: 0,
  answers: {},
  phase: "answering",
  pendingOptionId: null,
  challengeCorrect: null,
};

function reducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case "select":
      return {
        ...state,
        pendingOptionId: action.optionId,
        answers: { ...state.answers, [QUESTIONS[state.stepIndex].id]: action.optionId },
      };
    case "challengeFeedback":
      return { ...state, phase: "challengeFeedback", challengeCorrect: action.correct };
    case "advance":
      return { ...state, stepIndex: state.stepIndex + 1, phase: "answering", pendingOptionId: null, challengeCorrect: null };
    case "back":
      return { ...state, stepIndex: Math.max(0, state.stepIndex - 1), phase: "answering", pendingOptionId: null, challengeCorrect: null };
    case "submitting":
      return { ...state, phase: "submittingResult" };
    case "resultError":
      return { ...state, phase: "resultError" };
    default:
      return state;
  }
}

export function useQuizMachine() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const router = useRouter();

  // answersRef espeja las respuestas para el reenvío asíncrono tras un 401.
  const answersRef = useRef<Record<string, string>>({});
  const pendingRef = useRef<Set<Promise<void>>>(new Set());
  const sessionFixRef = useRef<Promise<void> | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const question = QUESTIONS[state.stepIndex];
    if (question.kind === "challenge") trackEvent("challenge_start", question.id);
  }, [state.stepIndex]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  function trackPending(work: Promise<unknown>): void {
    const settled = work.then(() => undefined, () => undefined);
    pendingRef.current.add(settled);
    void settled.finally(() => pendingRef.current.delete(settled));
  }

  // Crea una sesión nueva UNA sola vez aunque varios 401 concurran.
  async function ensureFreshSession(): Promise<void> {
    if (!sessionFixRef.current) {
      sessionFixRef.current = createSession({ logPageView: false }).then(() => undefined);
    }
    await sessionFixRef.current;
  }

  async function resendAllAnswers(): Promise<void> {
    const entries = Object.entries(answersRef.current);
    await Promise.all(entries.map(([questionId, optionId]) => postAnswer(questionId, optionId)));
  }

  async function persistAnswer(questionId: string, optionId: string): Promise<void> {
    const status = await postAnswer(questionId, optionId);
    if (status !== 401) return;
    // Sesión ausente/huérfana: nueva sesión + reenvío de TODO lo acumulado
    // (no solo la que falló), para que el resultado nunca use respuestas parciales.
    await ensureFreshSession();
    await resendAllAnswers();
  }

  function schedule(action: () => void, ms: number): void {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(action, ms);
  }

  async function completeQuiz(): Promise<void> {
    dispatch({ type: "submitting" });
    await Promise.allSettled([...pendingRef.current]); // respuestas persistidas antes del result
    const outcome = await computeResult();
    if (!outcome.ok) {
      dispatch({ type: "resultError" });
      return;
    }
    router.push(`/resultado/${outcome.resultId}`);
  }

  function finishStep(isLast: boolean): void {
    if (isLast) void completeQuiz();
    else dispatch({ type: "advance" });
  }

  function onSelect(optionId: string): void {
    if (state.phase !== "answering" || state.pendingOptionId) return;
    const question = QUESTIONS[state.stepIndex];
    answersRef.current = { ...answersRef.current, [question.id]: optionId };
    trackPending(persistAnswer(question.id, optionId));
    if (question.kind === "challenge") trackEvent("challenge_completed", question.id);
    dispatch({ type: "select", optionId });

    const isLast = state.stepIndex === QUESTIONS.length - 1;
    if (question.kind === "challenge" && question.correctOptionId) {
      // Reto con respuesta correcta: mostramos el feedback y esperamos a que
      // el estudiante pulse "Continuar" (no auto-avanzamos, para que lo lea).
      dispatch({ type: "challengeFeedback", correct: optionId === question.correctOptionId });
    } else {
      schedule(() => finishStep(isLast), SELECT_ADVANCE_MS);
    }
  }

  // Avanza desde la pantalla de feedback de un reto (botón "Continuar").
  function onContinue(): void {
    if (state.phase !== "challengeFeedback") return;
    finishStep(state.stepIndex === QUESTIONS.length - 1);
  }

  function onBack(): void {
    if (state.stepIndex === 0 || state.pendingOptionId) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    dispatch({ type: "back" });
  }

  function onRetryResult(): void {
    void completeQuiz();
  }

  const question = QUESTIONS[state.stepIndex];
  const selectedOptionId = state.pendingOptionId ?? state.answers[question.id] ?? null;

  return {
    question,
    stepIndex: state.stepIndex,
    totalSteps: QUESTIONS.length,
    phase: state.phase,
    selectedOptionId,
    challengeCorrect: state.challengeCorrect,
    canGoBack: state.stepIndex > 0 && state.phase === "answering" && state.pendingOptionId === null,
    onSelect,
    onContinue,
    onBack,
    onRetryResult,
  };
}
