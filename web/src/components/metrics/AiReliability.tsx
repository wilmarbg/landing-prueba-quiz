import type { AiReliability as AiReliabilityData } from "@/lib/db/metrics";

// Confiabilidad de la IA: perfiles generados por IA vs. fallback de plantillas,
// con % de éxito. Es la métrica que reveló el bug de timeout: un fallback al
// 100% significa que la IA nunca corrió.
type AiReliabilityProps = {
  data: AiReliabilityData;
};

export function AiReliability({ data }: AiReliabilityProps) {
  const total = data.generated + data.fallback;

  if (total === 0) {
    return <p className="text-sm text-tinta/50">Sin datos todavía.</p>;
  }

  const successPct = Math.round((data.generated / total) * 1000) / 10;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-3xl font-medium tabular-nums text-tinta">{successPct}%</span>
        <span className="text-sm text-tinta/60">generados por IA</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-btn bg-reticula/30">
        <div className="h-full rounded-btn bg-plano" style={{ width: `${successPct}%` }} />
      </div>
      <dl className="flex justify-between font-mono text-xs tabular-nums text-tinta/60">
        <div className="flex flex-col">
          <dt>Por IA</dt>
          <dd className="text-tinta">{data.generated}</dd>
        </div>
        <div className="flex flex-col text-right">
          <dt>Fallback</dt>
          <dd className="text-tinta">{data.fallback}</dd>
        </div>
      </dl>
    </div>
  );
}
