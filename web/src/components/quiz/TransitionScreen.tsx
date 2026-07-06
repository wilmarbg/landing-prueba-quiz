"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { TraceProgress } from "./TraceProgress";

// Mensajes que rotan mientras la IA redacta el perfil (la generación tarda
// ~12-15s; sin señales de avance la espera se siente rota).
const WORKING_MESSAGES = [
  "Trazando tu perfil…",
  "Conectando tus respuestas con tus carreras…",
  "Armando tu ruta de 30 días…",
];

const ROTATION_MS = 4000;

// Rota entre mensajes cada ROTATION_MS. Con prefers-reduced-motion se queda en
// el primero: texto fijo, sin cambios que distraigan (design.md).
function useRotatingMessage(messages: string[]): string {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;

    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % messages.length);
    }, ROTATION_MS);
    return () => clearInterval(timer);
  }, [messages.length]);

  return messages[index];
}

// Pantalla puente entre el último paso y el resultado. 'working' remata la línea
// de trazo mientras el servidor calcula; 'error' da dirección + reintento.
type TransitionScreenProps = {
  status: "working" | "error";
  total: number;
  challengeIndices: number[];
  onRetry?: () => void;
};

export function TransitionScreen({ status, total, challengeIndices, onRetry }: TransitionScreenProps) {
  const message = useRotatingMessage(WORKING_MESSAGES);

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
      <p className="font-mono text-xs uppercase tracking-widest text-plano" aria-live="polite">
        {message}
      </p>
      <p className="text-base text-tinta/70">Estamos cruzando tus respuestas con las 6 ingenierías.</p>
    </div>
  );
}
