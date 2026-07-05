import { NextResponse } from "next/server";
import { sessionCreateSchema } from "@/lib/validation/session";
import { createQuizSession } from "@/lib/services/quiz-service";
import { writeSessionId } from "@/lib/security/session-cookie";
import { firstForwardedIp } from "@/lib/security/ip-hash";
import { describeError } from "@/lib/db/errors";
import { logger } from "@/lib/logger";

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsed = sessionCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  try {
    const ip = firstForwardedIp(request.headers.get("x-forwarded-for"));
    const sessionId = await createQuizSession({
      ip,
      userAgent: request.headers.get("user-agent"),
      referrer: parsed.data.referrer ?? request.headers.get("referer"),
      utmSource: parsed.data.utmSource ?? null,
      utmMedium: parsed.data.utmMedium ?? null,
      utmCampaign: parsed.data.utmCampaign ?? null,
      logPageView: parsed.data.pageView ?? false,
    });

    await writeSessionId(sessionId);
    return NextResponse.json({ sessionId }, { status: 201 });
  } catch (error) {
    logger.error("No se pudo crear la sesión", { detail: describeError(error) });
    return NextResponse.json({ error: "No se pudo iniciar la sesión" }, { status: 500 });
  }
}
