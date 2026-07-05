import { NextResponse } from "next/server";
import { answerSubmitSchema } from "@/lib/validation/answer";
import { recordAnswer } from "@/lib/services/quiz-service";
import { readSessionId } from "@/lib/security/session-cookie";
import { errorCode } from "@/lib/db/errors";
import { logger } from "@/lib/logger";

export async function POST(request: Request): Promise<NextResponse> {
  const sessionId = await readSessionId();
  if (!sessionId) {
    return NextResponse.json({ error: "Sesión inválida" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const parsed = answerSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  try {
    const outcome = await recordAnswer(sessionId, parsed.data.questionId, parsed.data.optionId);
    if (outcome.kind === "session_not_found") {
      return NextResponse.json({ error: "Sesión inválida" }, { status: 401 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error("No se pudo guardar la respuesta", { sessionId, code: errorCode(error) });
    return NextResponse.json({ error: "No se pudo guardar la respuesta" }, { status: 500 });
  }
}
