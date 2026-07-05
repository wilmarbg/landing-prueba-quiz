import { Button } from "@/components/ui/Button";
import { TraceProgress } from "./TraceProgress";

// Pantalla puente entre el último paso y el resultado. 'working' remata la línea
// de trazo mientras el servidor calcula; 'error' da dirección + reintento.
type TransitionScreenProps = {
  status: "working" | "error";
  total: number;
  challengeIndices: number[];
  onRetry?: () => void;
};

export function TransitionScreen({ status, total, challengeIndices, onRetry }: TransitionScreenProps) {
  if (status === "error") {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-plano">Algo falló</p>
        <h2 className="font-display text-2xl font-bold text-tinta">No pudimos generar tu resultado</h2>
        <p className="text-base text-tinta/70">Fue un problema momentáneo. Inténtalo de nuevo.</p>
        <Button variant="cta" onClick={onRetry}>
          Reintentar
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <div className="w-full max-w-sm">
        <TraceProgress total={total} currentIndex={total - 1} challengeIndices={challengeIndices} complete />
      </div>
      <p className="font-mono text-xs uppercase tracking-widest text-plano">Trazando tu perfil…</p>
      <p className="text-base text-tinta/70">Estamos cruzando tus respuestas con las 6 ingenierías.</p>
    </div>
  );
}
