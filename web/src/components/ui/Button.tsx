import type { ButtonHTMLAttributes } from "react";

// Primitiva de botón del sistema "Plano de ingeniero".
// - primary: acción neutra (tinta sobre papel).
// - cta: ÚNICO acento cálido (casco), reservado para la acción principal.
// - ghost: acción secundaria discreta.
type ButtonVariant = "primary" | "cta" | "ghost";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-tinta text-papel hover:bg-tinta/90",
  cta: "bg-casco text-tinta hover:bg-casco/90",
  ghost: "border border-reticula bg-transparent text-tinta hover:bg-reticula/40",
};

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  // min-h-11 = 44px: touch target mínimo (docs/design.md).
  const base =
    "inline-flex min-h-11 items-center justify-center rounded-btn px-5 py-2.5 " +
    "font-sans text-base font-semibold transition-colors " +
    "disabled:cursor-not-allowed disabled:opacity-50";
  return <button className={`${base} ${variantClasses[variant]} ${className}`} {...props} />;
}
