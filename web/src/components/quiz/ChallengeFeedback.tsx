// Feedback inmediato de un reto con respuesta correcta (r1). El acierto es un
// momento de logro (acento casco); el fallo es amable y explica, sin castigar
// (acento plano). Se muestra ~1.5s antes de avanzar.
type ChallengeFeedbackProps = {
  correct: boolean;
  correctMessage: string;
  incorrectMessage: string;
};

export function ChallengeFeedback({ correct, correctMessage, incorrectMessage }: ChallengeFeedbackProps) {
  return (
    <div
      role="status"
      className={`mt-4 rounded-card border border-reticula border-l-4 bg-white p-4 shadow-plano ${
        correct ? "border-l-casco" : "border-l-plano"
      }`}
    >
      <p className={`font-mono text-[11px] uppercase tracking-widest ${correct ? "text-casco" : "text-plano"}`}>
        {correct ? "Correcto" : "Buen intento"}
      </p>
      <p className="mt-1 text-sm text-tinta/80">{correct ? correctMessage : incorrectMessage}</p>
    </div>
  );
}
