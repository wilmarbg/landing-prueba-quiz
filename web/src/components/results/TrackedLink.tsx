"use client";

import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";
import type { EventMetadata, EventType } from "@/types/event";

// Enlace externo que emite un evento de analítica al hacer clic (islote cliente).
// Se usa para "Conocer la carrera" con cta_clicked; abre en pestaña nueva.
type TrackedLinkProps = {
  href: string;
  event: EventType;
  step?: string;
  metadata?: EventMetadata;
  className?: string;
  children: ReactNode;
};

export function TrackedLink({ href, event, step, metadata, className, children }: TrackedLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className={className}
      onClick={() => trackEvent(event, step, metadata)}
    >
      {children}
    </a>
  );
}
