"use client";

import { QUESTIONS } from "@/config/questions";
import { Button } from "@/components/ui/Button";
import { useQuizMachine } from "./useQuizMachine";
import { TraceProgress } from "./TraceProgress";
import { QuestionCard } from "./QuestionCard";
import { ChallengeFeedback } from "./ChallengeFeedback";
import { TransitionScreen } from "./TransitionScreen";

// Índices de los pasos que son reto (para marcarlos en la línea de trazo).
const CHALLENGE_INDICES = QUESTIONS.map((question, index) => (question.kind === "challenge" ? index : -1)).filter(
  (index) => index >= 0,
);

// Copy del feedback del reto de lógica (r1). Es el único con respuesta correcta.
const R1_CORRECT = "¡Exacto! Así razona un ingeniero.";
const R1_EXPLAIN =
  "Era horario: el segundo engranaje invierte el giro y el tercero lo vuelve a invertir. Este tipo de lógica se entrena.";

export function QuizFlow() {
  const machine = useQuizMachine();

  if (machine.phase === "submittingResult") {
    return <TransitionScreen status="working" total={machine.totalSteps} challengeIndices={CHALLENGE_INDICES} />;
  }

  if (machine.phase === "resultError") {
    return (
      <TransitionScreen
        status="error"
        total={machine.totalSteps}
        challengeIndices={CHALLENGE_INDICES}
        onRetry={machine.onRetryResult}
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <TraceProgress total={machine.totalSteps} currentIndex={machine.stepIndex} challengeIndices={CHALLENGE_INDICES} />

      <div key={machine.stepIndex} className="q-enter">
        <QuestionCard
          question={machine.question}
          selectedOptionId={machine.selectedOptionId}
          disabled={machine.phase !== "answering"}
          onSelect={machine.onSelect}
        />
        {machine.phase === "challengeFeedback" ? (
          <>
            <ChallengeFeedback
              correct={machine.challengeCorrect === true}
              correctMessage={R1_CORRECT}
              incorrectMessage={R1_EXPLAIN}
            />
            <Button variant="primary" onClick={machine.onContinue} className="mt-4 w-full sm:w-auto">
              Continuar
            </Button>
          </>
        ) : null}
      </div>

      {machine.canGoBack ? (
        <button
          type="button"
          onClick={machine.onBack}
          className="self-start font-mono text-xs uppercase tracking-widest text-tinta/50 transition-colors hover:text-plano"
        >
          ← Volver
        </button>
      ) : null}
    </div>
  );
}
