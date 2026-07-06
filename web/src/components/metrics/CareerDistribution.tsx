import type { CareerSlice } from "@/lib/db/metrics";

// Distribución de la carrera #1 recomendada: cada carrera con una mini-barra
// (ancho = su porcentaje) y el % en mono. Barras como divs (no chartjs).
type CareerDistributionProps = {
  slices: CareerSlice[];
};

export function CareerDistribution({ slices }: CareerDistributionProps) {
  if (slices.length === 0) {
    return <p className="text-sm text-tinta/50">Sin datos todavía.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {slices.map((slice) => (
        <li key={slice.carrera} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm text-tinta">{slice.carrera}</span>
            <span className="font-mono text-xs tabular-nums text-tinta/60">
              {slice.vecesTop1} · {slice.porcentaje === null ? "—" : `${slice.porcentaje}%`}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-btn bg-reticula/30">
            <div className="h-full rounded-btn bg-plano" style={{ width: `${slice.porcentaje ?? 0}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
