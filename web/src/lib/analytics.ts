import type { EventMetadata, EventType } from "@/types/event";

// Emisor de eventos del cliente. Fire-and-forget: NUNCA bloquea la UI ni lanza
// errores al usuario. Solo acepta los 13 eventType canónicos (tipado).
// El servidor emite por su cuenta los eventos atados a mutaciones (ver la tabla
// "Dueño único por evento" en docs/architecture.md): desde aquí NO se emiten
// question_answered ni quiz_completed.
export function trackEvent(
  eventType: EventType,
  step?: string,
  metadata?: EventMetadata,
): void {
  if (typeof window === "undefined") return;

  const body = JSON.stringify({ eventType, step, metadata });

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/events", blob)) return;
    }
    // Fallback: fetch con keepalive para que sobreviva a la navegación.
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
      credentials: "same-origin",
    }).catch(() => {});
  } catch {
    // La analítica jamás debe romper la experiencia.
  }
}
