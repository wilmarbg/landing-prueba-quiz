import { QuizFlow } from "@/components/quiz/QuizFlow";

// Experiencia del test. El estado vive en el cliente (QuizFlow); esta página solo
// compone. Columna angosta centrada; la retícula del body respira a los lados.
export default function QuizPage() {
  return (
    <main className="mx-auto flex w-full max-w-screen-sm flex-1 flex-col justify-center px-5 py-10">
      <QuizFlow />
    </main>
  );
}
