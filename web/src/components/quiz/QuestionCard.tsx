import { OptionButton } from "./OptionButton";
import { GearsDiagram } from "./GearsDiagram";
import type { Question } from "@/types/quiz";

// Una pregunta por pantalla. Los retos se distinguen con el eyebrow en casco;
// las preguntas normales, en plano. El helper (importante en Q6) va en cuerpo
// cálido, sin tratamiento de examen.
type QuestionCardProps = {
  question: Question;
  selectedOptionId: string | null;
  disabled: boolean;
  onSelect: (optionId: string) => void;
};

export function QuestionCard({ question, selectedOptionId, disabled, onSelect }: QuestionCardProps) {
  const isChallenge = question.kind === "challenge";

  return (
    <div>
      <p className={`font-mono text-xs uppercase tracking-[0.2em] ${isChallenge ? "text-casco" : "text-plano"}`}>
        {question.eyebrow}
      </p>
      <h2 className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight text-tinta sm:text-3xl">
        {question.title}
      </h2>
      {question.helper ? <p className="mt-3 text-base text-tinta/75">{question.helper}</p> : null}

      {question.id === "r1" ? <GearsDiagram /> : null}

      <div className="mt-6 flex flex-col gap-3">
        {question.options.map((option) => (
          <OptionButton
            key={option.id}
            label={option.label}
            hint={option.hint}
            selected={selectedOptionId === option.id}
            disabled={disabled}
            onClick={() => onSelect(option.id)}
          />
        ))}
      </div>
    </div>
  );
}
