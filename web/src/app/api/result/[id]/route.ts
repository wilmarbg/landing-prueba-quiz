import { NextResponse } from "next/server";
import { resultIdSchema } from "@/lib/validation/result";
import { getResultDetail } from "@/lib/services/result-service";
import { errorCode } from "@/lib/db/errors";
import { logger } from "@/lib/logger";

// Ruta pública (pantalla compartible /resultado/[id]). En Next 16 params es async.
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const { id } = await context.params;

  const parsed = resultIdSchema.safeParse(id);
  if (!parsed.success) {
    return NextResponse.json({ error: "Resultado no encontrado" }, { status: 404 });
  }

  try {
    const detail = await getResultDetail(parsed.data);
    if (!detail) {
      return NextResponse.json({ error: "Resultado no encontrado" }, { status: 404 });
    }
    return NextResponse.json(detail);
  } catch (error) {
    logger.error("No se pudo cargar el resultado", { resultId: parsed.data, code: errorCode(error) });
    return NextResponse.json({ error: "No se pudo cargar el resultado" }, { status: 500 });
  }
}
