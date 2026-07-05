import type { ProfileMathSection } from "@/types/profile";

// Sección matemática: mensaje cálido de mentor, NO una alerta. Sin iconografía de
// advertencia; fondo de retícula al 40% para diferenciarla sin gritar.
export function MathSection({ section }: { section: ProfileMathSection }) {
  return (
    <section className="rounded-card border border-reticula bg-reticula/40 p-6">
      <h2 className="font-display text-xl font-bold text-tinta">{section.title}</h2>
      <p className="mt-3 text-base leading-relaxed text-tinta/80">{section.body}</p>
    </section>
  );
}
