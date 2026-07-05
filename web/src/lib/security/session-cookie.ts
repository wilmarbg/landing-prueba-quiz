import { cookies } from "next/headers";

// Cookie de sesión: es la fuente de verdad del session_id en todas las rutas
// después de /api/session. httpOnly + sameSite=lax siempre; secure solo en
// producción (en dev sobre http una cookie secure no se setearía y rompería
// el flujo local). En Next 16 cookies() es asíncrono.
export const SESSION_COOKIE = "lm_session";

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24; // 24h: dura lo que una sesión de test

export async function readSessionId(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

export async function writeSessionId(sessionId: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE_SECONDS,
  });
}
