// Espejo de la tabla `sessions`. timestamptz -> Date (node-pg lo parsea así).
export type DeviceType = "mobile" | "tablet" | "desktop";

export type Session = {
  id: string;
  started_at: Date;
  completed_at: Date | null;
  device_type: DeviceType | null;
  user_agent: string | null;
  referrer: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  ip_hash: string | null;
};

// Datos para crear una sesión. id, started_at y completed_at los maneja la BD.
export type NewSession = {
  device_type: DeviceType | null;
  user_agent: string | null;
  referrer: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  ip_hash: string | null;
};
