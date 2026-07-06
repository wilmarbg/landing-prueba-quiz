import {
  getAiReliability,
  getCareerDistribution,
  getDailyMetrics,
  getDropOff,
  getFunnel,
  getLeadCount,
} from "@/lib/db/metrics";
import type { AiReliability, CareerSlice, DailyMetric, DropOff, Funnel } from "@/lib/db/metrics";

// Servicio de lectura del panel interno. Existe para respetar la regla de capas
// (la página NO importa lib/db directo; habla con un servicio, como getResultDetail).
// Agrega las 6 lecturas en paralelo y devuelve una foto completa del funnel.
export type MetricsSnapshot = {
  funnel: Funnel;
  daily: DailyMetric[];
  careers: CareerSlice[];
  dropOff: DropOff[];
  leadCount: number;
  aiReliability: AiReliability;
};

export async function getMetricsSnapshot(): Promise<MetricsSnapshot> {
  const [funnel, daily, careers, dropOff, leadCount, aiReliability] = await Promise.all([
    getFunnel(),
    getDailyMetrics(),
    getCareerDistribution(),
    getDropOff(),
    getLeadCount(),
    getAiReliability(),
  ]);

  return { funnel, daily, careers, dropOff, leadCount, aiReliability };
}
