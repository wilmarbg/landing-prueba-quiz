import { Card } from "@/components/ui/Card";
import { TrackedLink } from "./TrackedLink";
import type { Career } from "@/types/quiz";
import type { ProfileCareer } from "@/types/profile";

// Tarjeta de una carrera del top: por qué TÚ (del perfil), primer proyecto y un
// detalle real de config (dayInLife). Enlace a la carrera con cta_clicked.
type CareerCardProps = {
  career: Career;
  entry: ProfileCareer;
  rank: number;
};

export function CareerCard({ career, entry, rank }: CareerCardProps) {
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-plano">{career.faculty}</p>
        <span className="font-mono text-xs text-tinta/40">{String(rank).padStart(2, "0")}</span>
      </div>
      <h3 className="font-display text-2xl font-bold text-tinta">{career.shortName}</h3>
      <p className="text-base leading-relaxed text-tinta/80">{entry.whyYou}</p>
      <div className="rounded-btn border border-reticula bg-papel p-4">
        <p className="font-mono text-xs uppercase tracking-widest text-tinta/50">
          Tu primer proyecto podría ser
        </p>
        <p className="mt-1.5 text-sm text-tinta">{entry.firstProject}</p>
      </div>
      <p className="text-sm italic leading-relaxed text-tinta/60">{career.dayInLife}</p>
      <TrackedLink
        href={career.infoUrl}
        event="cta_clicked"
        step={career.code}
        metadata={{ career: career.code }}
        className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-plano hover:underline"
      >
        Conocer la carrera
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </TrackedLink>
    </Card>
  );
}
