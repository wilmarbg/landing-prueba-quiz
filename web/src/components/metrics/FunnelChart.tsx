import type { Funnel } from "@/lib/db/metrics";

// El funnel como pieza central: 5 pasos en barras horizontales estilo
// instrumento (mismo lenguaje que AffinityGauges), con el número absoluto grande
// en mono y el % de conversión respecto al paso anterior entre barras.
type FunnelChartProps = {
  funnel: Funnel;
};

type Step = {
  label: string;
  value: number;
  // % de conversión desde el paso anterior (null en el primero y donde la vista no lo da).
  conversion: number | null;
  // Aclaración humana (tooltip nativo, no intrusivo) de qué significa la etiqueta.
  hint: string;
};

function buildSteps(f: Funnel): Step[] {
  return [
    { label: "Visitas", value: f.visitas, conversion: null, hint: "Personas que llegaron a la página de inicio." },
    { label: "Iniciaron", value: f.iniciaron, conversion: f.pctInicio, hint: "Presionaron Comenzar y empezaron el test." },
    { label: "Completaron", value: f.completaron, conversion: f.pctFinalizacion, hint: "Terminaron todas las preguntas del test." },
    { label: "Leads", value: f.leads, conversion: f.pctConversionLead, hint: "Dejaron sus datos de contacto." },
    { label: "Compartieron", value: f.compartieron, conversion: null, hint: "Compartieron su resultado con alguien." },
  ];
}

export function FunnelChart({ funnel }: FunnelChartProps) {
  const steps = buildSteps(funnel);
  const max = Math.max(funnel.visitas, 1); // evita dividir por cero cuando no hay datos
  const hasData = steps.some((step) => step.value > 0);

  if (!hasData) {
    return <p className="text-sm text-tinta/50">Sin datos todavía.</p>;
  }

  return (
    <ol className="flex flex-col gap-3">
      {steps.map((step) => (
        <li key={step.label} className="flex flex-col gap-1.5" title={step.hint}>
          {step.conversion !== null && (
            <span className="font-mono text-xs text-tinta/50">↓ {step.conversion}% del paso anterior</span>
          )}
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-medium text-tinta">{step.label}</span>
            <span className="font-mono text-xl font-medium tabular-nums text-tinta">{step.value}</span>
          </div>
          <div className="gauge-track h-3 w-full overflow-hidden rounded-btn bg-reticula/30">
            <div
              className="gauge-fill h-full rounded-btn bg-plano"
              style={{ width: `${(step.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}
