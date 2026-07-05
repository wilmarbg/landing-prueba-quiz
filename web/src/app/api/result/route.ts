import { NextResponse } from "next/server";
import { computeResultForSession } from "@/lib/services/result-service";
import { readSessionId } from "@/lib/security/session-cookie";
import { firstForwardedIp, hashIp } from "@/lib/security/ip-hash";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { errorCode } from "@/lib/db/errors";
import { logger } from "@/lib/logger";

export async function POST(request: Request): Promise<NextResponse> {
  // Rate limit ANTES de cualquier trabajo (lectura de BD incluida).
  const ip = firstForwardedIp(request.headers.get("x-forwarded-for"));
  if (!checkRateLimit(ip ? hashIp(ip) : "anon")) {
    return NextResponse.json({ error: "Demasiadas solicitudes, intenta en un momento." }, { status: 429 });
  }

  const sessionId = await readSessionId();
  if (!sessionId) {
    return NextResponse.json({ error: "Sesión inválida" }, { status: 401 });
  }

  try {
    const outcome = await computeResultForSession(sessionId);
    if (outcome.kind === "session_not_found") {
      return NextResponse.json({ error: "Sesión no encontrada" }, { status: 404 });
    }
    return NextResponse.json(outcome.result);
  } catch (error) {
    logger.error("No se pudo calcular el resultado", { sessionId, code: errorCode(error) });
    return NextResponse.json({ error: "No se pudo calcular tu resultado" }, { status: 500 });
  }
}
