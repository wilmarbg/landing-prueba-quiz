import { pool } from "./pool";

// Capa de lectura del panel interno /metricas. SOLO SELECT a las vistas de
// métricas ya existentes (v_funnel, v_daily_metrics, v_career_distribution,
// v_drop_off) + 2 consultas directas pequeñas. Sin parámetros de usuario en el
// SQL (nada que sanear). node-pg entrega BIGINT (count) y NUMERIC (round) como
// STRING; cada función los convierte a number explícitamente antes de salir.

// --- Filas crudas tal como las devuelve node-pg (Row = shape de la vista) ---

type FunnelRow = {
  visitas: string;
  iniciaron: string;
  completaron: string;
  leads: string;
  compartieron: string;
  // round(...) sobre NULLIF puede ser NULL (división por cero sin datos).
  pct_inicio: string | null;
  pct_finalizacion: string | null;
  pct_conversion_lead: string | null;
};

type DailyMetricRow = {
  dia: string; // date → 'YYYY-MM-DD'
  iniciaron: string;
  completaron: string;
  leads: string;
};

type CareerDistributionRow = {
  carrera: string;
  veces_recomendada_top1: string;
  porcentaje: string | null;
};

type DropOffRow = {
  ultimo_evento: string;
  ultimo_paso: string | null;
  sesiones_abandonaron: string;
};

type AiReliabilityRow = {
  generated: string;
  fallback: string;
};

// --- Tipos limpios (números) que consume la UI ---

export type Funnel = {
  visitas: number;
  iniciaron: number;
  completaron: number;
  leads: number;
  compartieron: number;
  pctInicio: number | null;
  pctFinalizacion: number | null;
  pctConversionLead: number | null;
};

export type DailyMetric = {
  dia: string;
  iniciaron: number;
  completaron: number;
  leads: number;
};

export type CareerSlice = {
  carrera: string;
  vecesTop1: number;
  porcentaje: number | null;
};

export type DropOff = {
  ultimoEvento: string;
  ultimoPaso: string | null;
  sesiones: number;
};

export type AiReliability = {
  generated: number;
  fallback: number;
};

// Convierte un NUMERIC que puede venir NULL (pct sin datos) a number | null.
function toNullableNumber(value: string | null): number | null {
  return value === null ? null : Number(value);
}

// Funnel completo (1 fila). Si no hay ninguna sesión la vista igual devuelve una
// fila con ceros y pct en NULL, así que siempre hay algo que mostrar.
export async function getFunnel(): Promise<Funnel> {
  const result = await pool.query<FunnelRow>(`SELECT * FROM v_funnel`);
  const row = result.rows[0];
  return {
    visitas: Number(row?.visitas ?? 0),
    iniciaron: Number(row?.iniciaron ?? 0),
    completaron: Number(row?.completaron ?? 0),
    leads: Number(row?.leads ?? 0),
    compartieron: Number(row?.compartieron ?? 0),
    pctInicio: toNullableNumber(row?.pct_inicio ?? null),
    pctFinalizacion: toNullableNumber(row?.pct_finalizacion ?? null),
    pctConversionLead: toNullableNumber(row?.pct_conversion_lead ?? null),
  };
}

// Últimos 14 días (la vista viene ORDER BY día ASC; pedimos los más recientes).
// `dia` es tipo DATE y node-pg lo parsea a un objeto Date de JS; lo forzamos a
// texto ISO en el SQL para que llegue como string (evita renderizar un Date y
// cualquier corrimiento de zona horaria). El texto 'YYYY-MM-DD' ordena igual que la fecha.
export async function getDailyMetrics(): Promise<DailyMetric[]> {
  const result = await pool.query<DailyMetricRow>(
    `SELECT to_char(dia, 'YYYY-MM-DD') AS dia, iniciaron, completaron, leads
     FROM v_daily_metrics
     ORDER BY dia DESC
     LIMIT 14`,
  );
  return result.rows.map((row) => ({
    dia: row.dia,
    iniciaron: Number(row.iniciaron),
    completaron: Number(row.completaron),
    leads: Number(row.leads),
  }));
}

// Distribución de la carrera #1 recomendada.
export async function getCareerDistribution(): Promise<CareerSlice[]> {
  const result = await pool.query<CareerDistributionRow>(`SELECT * FROM v_career_distribution`);
  return result.rows.map((row) => ({
    carrera: row.carrera,
    vecesTop1: Number(row.veces_recomendada_top1),
    porcentaje: toNullableNumber(row.porcentaje),
  }));
}

// Dónde abandonan (top 10 por número de sesiones).
export async function getDropOff(): Promise<DropOff[]> {
  const result = await pool.query<DropOffRow>(`SELECT * FROM v_drop_off LIMIT 10`);
  return result.rows.map((row) => ({
    ultimoEvento: row.ultimo_evento,
    ultimoPaso: row.ultimo_paso,
    sesiones: Number(row.sesiones_abandonaron),
  }));
}

// Total de leads capturados (consulta directa pequeña).
export async function getLeadCount(): Promise<number> {
  const result = await pool.query<{ total: string }>(`SELECT count(*) AS total FROM leads`);
  return Number(result.rows[0]?.total ?? 0);
}

// Confiabilidad de la IA: cuántos perfiles los generó la IA vs. el fallback.
// Una sola query con dos FILTER (la métrica que reveló el bug de timeout).
export async function getAiReliability(): Promise<AiReliability> {
  const result = await pool.query<AiReliabilityRow>(
    `SELECT
       count(*) FILTER (WHERE event_type = 'ai_profile_generated') AS generated,
       count(*) FILTER (WHERE event_type = 'ai_fallback_used')     AS fallback
     FROM events`,
  );
  const row = result.rows[0];
  return {
    generated: Number(row?.generated ?? 0),
    fallback: Number(row?.fallback ?? 0),
  };
}
