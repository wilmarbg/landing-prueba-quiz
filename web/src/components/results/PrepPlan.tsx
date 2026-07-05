import { EXAM_INFO, STUDY_RESOURCES } from "@/config/resources";
import { TrackedLink } from "./TrackedLink";
import type { ProfilePrepWeek } from "@/types/profile";

// Ruta de 30 días como pasos de plano técnico: S1…S4 en mono, cada acción con
// una marca de check de trazo técnico (SVG 1.5px, sin emojis). Cierra el perfil.
type PrepPlanProps = {
  weeks: ProfilePrepWeek[];
  closing: string;
};

export function PrepPlan({ weeks, closing }: PrepPlanProps) {
  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-plano">Ruta de 30 días</p>
        <h2 className="font-display text-2xl font-bold text-tinta">Tu plan para llegar al examen</h2>
      </div>
      <ol className="flex flex-col gap-5">
        {weeks.map((week) => (
          <li key={week.week} className="flex gap-4">
            <span className="pt-0.5 font-mono text-sm font-medium text-plano">
              S{week.week}
            </span>
            <div className="flex flex-col gap-2 border-l border-reticula pl-4">
              <p className="font-semibold text-tinta">{week.focus}</p>
              <ul className="flex flex-col gap-2">
                {week.actions.map((action, index) => (
                  <li key={index} className="flex gap-2 text-sm leading-relaxed text-tinta/80">
                    <CheckMark />
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
      <VerifiedResources />
      <p className="text-base leading-relaxed text-tinta/80">{closing}</p>
    </section>
  );
}

// Recursos curados por humano (config/resources.ts). La IA nunca genera URLs;
// aquí se renderizan los enlaces reales. Cada clic emite cta_clicked.
function VerifiedResources() {
  return (
    <div className="flex flex-col gap-4 border-t border-reticula pt-5">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-plano">Recursos verificados</p>
      <TrackedLink
        href={EXAM_INFO.url}
        event="cta_clicked"
        step="examen"
        metadata={{ resource: "examen" }}
        className="inline-flex min-h-11 items-center justify-center rounded-btn border border-reticula bg-white px-5 py-2.5 text-center font-sans text-sm font-semibold text-tinta transition-colors hover:bg-reticula/40"
      >
        {EXAM_INFO.label}
      </TrackedLink>
      <ul className="flex flex-col gap-3">
        {STUDY_RESOURCES.map((resource) => (
          <li key={resource.id}>
            <TrackedLink
              href={resource.url}
              event="cta_clicked"
              step={resource.id}
              metadata={{ resource: resource.id }}
              className="font-mono text-sm font-medium text-plano hover:underline"
            >
              {resource.name}
            </TrackedLink>
            <p className="mt-0.5 text-sm leading-relaxed text-tinta/70">{resource.what}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CheckMark() {
  return (
    <svg
      className="mt-0.5 shrink-0 text-plano"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
