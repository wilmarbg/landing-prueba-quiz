import type { HTMLAttributes } from "react";

// Primitiva de tarjeta: superficie clara con borde de retícula, esquinas de 12px
// y la única sombra sutil del sistema (docs/design.md). Sin glassmorphism.
type CardProps = HTMLAttributes<HTMLDivElement>;

export function Card({ className = "", ...props }: CardProps) {
  return (
    <div
      className={`rounded-card border border-reticula bg-white p-6 shadow-plano ${className}`}
      {...props}
    />
  );
}
