import { insertEvent } from "@/lib/db/events";
import { errorCode } from "@/lib/db/errors";
import { logger } from "@/lib/logger";
import type { EventMetadata, EventType } from "@/types/event";

// Registra un evento del funnel. Best-effort: los eventos NUNCA bloquean la UI
// ni la respuesta (architecture.md). Si falla —por ejemplo, FK de una sesión
// huérfana— se loguea el código de error y se sigue sin propagar.
// Es el único punto por el que la app persiste eventos (handler y servicios).
export async function recordEvent(
  sessionId: string,
  eventType: EventType,
  metadata: EventMetadata = {},
  step: string | null = null,
): Promise<void> {
  try {
    await insertEvent(sessionId, eventType, metadata, step);
  } catch (error) {
    logger.warn("No se pudo registrar el evento", { eventType, code: errorCode(error) });
  }
}
