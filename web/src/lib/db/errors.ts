import { DatabaseError } from "pg";

// Traduce errores de Postgres a predicados legibles. Mantiene el detalle de
// `pg` dentro de la capa db: los servicios preguntan por intención, no por
// códigos SQLSTATE sueltos.

// 23503 = foreign_key_violation. Ocurre, p. ej., al insertar con un
// session_id de una cookie huérfana (la sesión ya no existe en BD).
export function isForeignKeyViolation(error: unknown): boolean {
  return error instanceof DatabaseError && error.code === "23503";
}

// 23505 = unique_violation. Ocurre en la carrera concurrente al insertar un
// result para una sesión que otra request insertó primero (session_id UNIQUE).
export function isUniqueViolation(error: unknown): boolean {
  return error instanceof DatabaseError && error.code === "23505";
}

// Código de error seguro para loguear (nunca credenciales ni PII). Cubre tanto
// los SQLSTATE de Postgres (DatabaseError) como los errores de conexión de Node
// (ECONNREFUSED, ETIMEDOUT, ENOTFOUND...), que no son DatabaseError.
export function errorCode(error: unknown): string | null {
  if (error instanceof DatabaseError) return error.code ?? null;
  if (error && typeof error === "object" && "code" in error) {
    const code = (error as { code: unknown }).code;
    if (typeof code === "string") return code;
  }
  return null;
}

// Resumen corto para el log del servidor cuando no hay código (p. ej. el timeout
// de conexión del pool, que es un Error plano). Es detalle de infraestructura,
// no PII del visitante: sirve para diagnosticar fallos de BD/IA en logs.
export function describeError(error: unknown): string {
  const code = errorCode(error);
  if (code) return code;
  if (error instanceof Error) return error.message;
  return "unknown";
}
