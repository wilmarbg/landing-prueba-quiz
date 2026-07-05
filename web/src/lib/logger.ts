// Logger mínimo del servidor. Emite JSON en una línea (fácil de ingerir en el VPS).
// Regla dura (docs/security.md #20): NUNCA loguear PII (nombre, email, teléfono,
// IP en crudo). Por eso el contexto solo admite primitivas: se loguean ids y
// tipos de evento, nunca objetos de usuario completos que arrastren datos personales.
type LogLevel = "info" | "warn" | "error";

type LogContext = Record<string, string | number | boolean | null>;

function write(level: LogLevel, message: string, context?: LogContext): void {
  const entry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...context,
  };
  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
    return;
  }
  if (level === "warn") {
    console.warn(line);
    return;
  }
  console.log(line);
}

export const logger = {
  info: (message: string, context?: LogContext) => write("info", message, context),
  warn: (message: string, context?: LogContext) => write("warn", message, context),
  error: (message: string, context?: LogContext) => write("error", message, context),
};
