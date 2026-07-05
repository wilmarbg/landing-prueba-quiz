// Rate limiting simple en memoria (ventana deslizante por key). Suficiente para
// UN solo contenedor, que es el despliegue de esta app (security.md #10). Si se
// escalara a varias réplicas habría que mover esto a Redis o similar.

const requestTimestampsByKey = new Map<string, number[]>();

const DEFAULT_LIMIT = 10;
const DEFAULT_WINDOW_MS = 60_000;

// Registra un intento y devuelve true si está dentro del límite. Un `key`
// típico es el ip_hash. Debe evaluarse ANTES de cualquier trabajo (incluida
// lectura de BD) en los endpoints de escritura.
export function checkRateLimit(
  key: string,
  limit: number = DEFAULT_LIMIT,
  windowMs: number = DEFAULT_WINDOW_MS,
): boolean {
  const now = Date.now();
  const windowStart = now - windowMs;
  const recent = (requestTimestampsByKey.get(key) ?? []).filter((time) => time > windowStart);

  if (recent.length >= limit) {
    requestTimestampsByKey.set(key, recent);
    return false;
  }

  recent.push(now);
  requestTimestampsByKey.set(key, recent);
  return true;
}
