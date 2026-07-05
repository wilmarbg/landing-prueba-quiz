import { NextResponse } from "next/server";
import { eventSubmitSchema } from "@/lib/validation/event";
import { recordEvent } from "@/lib/services/event-service";
import { readSessionId } from "@/lib/security/session-cookie";

// Diseñado para navigator.sendBeacon: responde 204 rápido y no bloquea la UI.
export async function POST(request: Request): Promise<NextResponse> {
  const sessionId = await readSessionId();
  if (!sessionId) {
    // Sin sesión no hay a quién atribuir el evento: 204 silencioso (no es error).
    return new NextResponse(null, { status: 204 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const parsed = eventSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  await recordEvent(sessionId, parsed.data.eventType, parsed.data.metadata ?? {}, parsed.data.step ?? null);
  return new NextResponse(null, { status: 204 });
}
