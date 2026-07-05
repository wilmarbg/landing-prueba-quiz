// Tipo recursivo para valores JSON (columnas JSONB). Evita `any` manteniendo la
// seguridad de tipos al serializar/deserializar payloads hacia/desde Postgres.
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };
