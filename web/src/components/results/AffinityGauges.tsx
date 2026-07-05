import { getCareer } from "@/config/careers";
import { CAREER_CODES } from "@/types/quiz";
import type { CareerCode } from "@/types/quiz";
import type { ResultCareerDetail } from "@/lib/services/result-service";

// Firma técnica de la pantalla: los 3 top como medidores de instrumento. El
// relleno se anima UNA vez al montar por CSS puro (scaleX), así este componente
// se queda en servidor. Las otras 3 carreras van como fila mono discreta.
type AffinityGaugesProps = {
  topCareers: ResultCareerDetail[];
  scores: Record<CareerCode, number>;
};

// #1 en azul plano con % en casco; #2 y #3 en tinta tenue.
const FILL_BY_RANK = ["bg-plano", "bg-tinta/40", "bg-tinta/40"];
const PERCENT_BY_RANK = ["text-casco", "text-tinta/60", "text-tinta/60"];

export function AffinityGauges({ topCareers, scores }: AffinityGaugesProps) {
  const topCodes = new Set(topCareers.map((entry) => entry.career.code));
  const others = CAREER_CODES.filter((code) => !topCodes.has(code)).map((code) => ({
    code,
    shortName: getCareer(code)?.shortName ?? code,
    score: scores[code],
  }));

  return (
    <section aria-label="Afinidad por carrera" className="flex flex-col gap-4">
      {topCareers.map((entry, rank) => (
        <Gauge
          key={entry.career.code}
          label={entry.career.shortName}
          affinity={entry.affinity}
          fillClass={FILL_BY_RANK[rank] ?? "bg-tinta/40"}
          percentClass={PERCENT_BY_RANK[rank] ?? "text-tinta/60"}
        />
      ))}
      <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
        {others.map((other) => (
          <li key={other.code} className="font-mono text-xs text-tinta/40">
            {other.shortName} · {other.score}%
          </li>
        ))}
      </ul>
    </section>
  );
}

type GaugeProps = {
  label: string;
  affinity: number;
  fillClass: string;
  percentClass: string;
};

function Gauge({ label, affinity, fillClass, percentClass }: GaugeProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-tinta">{label}</span>
        <span className={`font-mono text-sm tabular-nums ${percentClass}`}>{affinity}%</span>
      </div>
      <div className="gauge-track h-3 w-full overflow-hidden rounded-btn bg-reticula/30">
        <div className={`gauge-fill h-full rounded-btn ${fillClass}`} style={{ width: `${affinity}%` }} />
      </div>
    </div>
  );
}
