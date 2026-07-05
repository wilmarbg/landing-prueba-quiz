// Wrappers fetch de nuestra propia API para el flujo del quiz (cliente).
// Devuelven tipos claros; la orquestación (retry 401, reenvío de respuestas)
// vive en useQuizMachine, que es quien conoce el estado completo.

export type SessionInput = {
  logPageView: boolean;
  referrer?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
};

export async function createSession(input: SessionInput): Promise<boolean> {
  try {
    const response = await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pageView: input.logPageView,
        referrer: input.referrer ?? undefined,
        utmSource: input.utmSource ?? undefined,
        utmMedium: input.utmMedium ?? undefined,
        utmCampaign: input.utmCampaign ?? undefined,
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

// Devuelve el status HTTP para que el llamador distinga el 401 (sesión huérfana).
export async function postAnswer(questionId: string, optionId: string): Promise<number> {
  try {
    const response = await fetch("/api/answers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId, optionId }),
    });
    return response.status;
  } catch {
    return 0; // fallo de red: se tratará como no-ok sin romper la UI
  }
}

export type ResultOutcome = { ok: true; resultId: string } | { ok: false };

export async function computeResult(): Promise<ResultOutcome> {
  try {
    const response = await fetch("/api/result", { method: "POST" });
    if (!response.ok) return { ok: false };
    const data: unknown = await response.json();
    if (data && typeof data === "object" && "resultId" in data) {
      const resultId = (data as { resultId: unknown }).resultId;
      if (typeof resultId === "string") return { ok: true, resultId };
    }
    return { ok: false };
  } catch {
    return { ok: false };
  }
}
