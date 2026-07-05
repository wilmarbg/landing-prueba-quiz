import { QUESTIONS } from "@/config/questions";
import { TraceProgress } from "@/components/quiz/TraceProgress";
import type { Career } from "@/types/quiz";

// Índices de los pasos que son reto, para colorearlos en la línea de trazo.
const CHALLENGE_INDICES = QUESTIONS.map((question, index) =>
  question.kind === "challenge" ? index : -1,
).filter((index) => index >= 0);

// Encabezado de plano: cierra la metáfora de la línea de trazo (completa, con sus
// 8 nodos) rematando en la carrera #1 y la intro del perfil.
type ResultHeaderProps = {
  topCareer: Career;
  intro: string;
};

export function ResultHeader({ topCareer, intro }: ResultHeaderProps) {
  return (
    <header className="flex flex-col gap-5">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-plano">
        Tu perfil de ingeniería — Universidad Galileo
      </p>
      <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-tinta sm:text-5xl">
        {topCareer.shortName}
      </h1>
      <TraceProgress
        total={QUESTIONS.length}
        currentIndex={QUESTIONS.length - 1}
        challengeIndices={CHALLENGE_INDICES}
        complete
      />
      <p className="text-base leading-relaxed text-tinta/80">{intro}</p>
    </header>
  );
}
