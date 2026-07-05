import { NextResponse } from "next/server";
import { leadSubmitSchema, normalizeContactValue } from "@/lib/validation/lead";
import { submitLead } from "@/lib/services/lead-service";
import { readSessionId } from "@/lib/security/session-cookie";
import { firstForwardedIp, hashIp } from "@/lib/security/ip-hash";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { errorCode } from "@/lib/db/errors";
import { logger } from "@/lib/logger";

export async function POST(request: Request): Promise<NextResponse> {
  // Rate limit ANTES de cualquier trabajo.
  const ip = firstForwardedIp(request.headers.get("x-forwarded-for"));
  if (!checkRateLimit(ip ? hashIp(ip) : "anon")) {
    return NextResponse.json({ error: "Demasiadas solicitudes, intenta en un momento." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const parsed = leadSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  // Honeypot: si el campo oculto viene lleno es un bot. Descarte silencioso (200).
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  try {
    const sessionId = await readSessionId();
    await submitLead({
      fullName: parsed.data.fullName,
      contactChannel: parsed.data.contactChannel,
      contactValue: normalizeContactValue(parsed.data.contactChannel, parsed.data.contactValue),
      careerInterest: parsed.data.careerInterest || null,
      sessionId,
    });
    // No se reflejan datos del lead en la respuesta (no exponer PII).
    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error("No se pudo guardar el lead", { code: errorCode(error) });
    return NextResponse.json({ error: "No se pudieron guardar tus datos" }, { status: 500 });
  }
}
