import { timingSafeEqual } from "node:crypto";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { env } from "@/lib/env";
import { getMetricsSnapshot } from "@/lib/services/metrics-service";
import { MetricsHeader } from "@/components/metrics/MetricsHeader";
import { MetricCard } from "@/components/metrics/MetricCard";
import { FunnelChart } from "@/components/metrics/FunnelChart";
import { DailyTable } from "@/components/metrics/DailyTable";
import { CareerDistribution } from "@/components/metrics/CareerDistribution";
import { DropOffTable } from "@/components/metrics/DropOffTable";
import { AiReliability } from "@/components/metrics/AiReliability";

// Herramienta INTERNA de solo lectura. No la enlaza ninguna página pública.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Datos en vivo: nunca se cachea, se renderiza fresca en cada request.
export const dynamic = "force-dynamic";

// Compara el token recibido con el esperado en tiempo constante. Requiere
// buffers de igual longitud; si difieren en longitud, es inválido directo
// (timingSafeEqual lanzaría con longitudes distintas). Nunca se loguea el token.
function tokenMatches(provided: string, expected: string): boolean {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  if (providedBuffer.length !== expectedBuffer.length) return false;
  return timingSafeEqual(providedBuffer, expectedBuffer);
}

type MetricsPageProps = {
  searchParams: Promise<{ token?: string | string[] }>;
};

export default async function MetricsPage(props: MetricsPageProps) {
  const params = await props.searchParams;
  const token = typeof params.token === "string" ? params.token : "";

  // Token ausente o inválido → 404 (no revelamos que la ruta existe).
  if (!tokenMatches(token, env.METRICS_TOKEN)) {
    notFound();
  }

  const metrics = await getMetricsSnapshot();

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10">
      <MetricsHeader generatedAt={new Date()} />

      <MetricCard
        title="Recorrido — de la visita al lead"
        description="Cuántas personas avanzan en cada paso: desde que llegan a la página hasta que dejan sus datos."
      >
        <FunnelChart funnel={metrics.funnel} />
        <p className="font-mono text-xs text-tinta/50">Filas en la tabla leads: {metrics.leadCount}</p>
      </MetricCard>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <MetricCard
          title="Últimos 14 días"
          description="Actividad por día: cuántos empezaron el test, cuántos lo terminaron y cuántos dejaron sus datos."
        >
          <DailyTable rows={metrics.daily} />
        </MetricCard>

        <MetricCard
          title="Carreras recomendadas (#1)"
          description="Qué carrera quedó en primer lugar en los resultados de quienes completaron el test."
        >
          <CareerDistribution slices={metrics.careers} />
        </MetricCard>

        <MetricCard
          title="Dónde se quedan"
          description="El último paso que hizo cada persona que no llegó a dejar sus datos."
        >
          <DropOffTable rows={metrics.dropOff} />
        </MetricCard>

        <MetricCard
          title="Confiabilidad de IA"
          description="Qué porcentaje de los perfiles fue redactado por la IA. Cuando la IA falla, un sistema de respaldo genera el perfil y el usuario no nota la diferencia."
        >
          <AiReliability data={metrics.aiReliability} />
        </MetricCard>
      </div>
    </main>
  );
}
