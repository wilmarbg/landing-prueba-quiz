import { env } from "@/lib/env";
import { logger } from "@/lib/logger";

// Cliente Anthropic por REST directo (sin SDK): menos dependencias, control total.
const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";
// Timeout holgado: la generación real ronda 12-15s (perfil ~1100-1300 tokens).
// 35s da margen y queda por debajo del proxy_read_timeout 60s de Nginx (deploy.md).
const TIMEOUT_MS = 35_000;
// El perfil JSON completo no cabía en 2000 (stop_reason max_tokens truncaba y
// rompía el parseo). 4096 lo cubre con la longitud de salida ya recortada en prompts.ts.
const MAX_TOKENS = 4096;
const TEMPERATURE = 0.7;

export type AiFailureReason = "timeout" | "network_error" | "http_error" | "empty_response";

export class AiUnavailableError extends Error {
  readonly reason: AiFailureReason;
  readonly retryable: boolean;

  constructor(reason: AiFailureReason, retryable: boolean, message: string) {
    super(message);
    this.name = "AiUnavailableError";
    this.reason = reason;
    this.retryable = retryable;
  }
}

// Extrae el texto del primer bloque de tipo "text" de la respuesta de la API.
function extractText(data: unknown): string | null {
  if (!data || typeof data !== "object" || !("content" in data)) return null;
  const content = (data as { content: unknown }).content;
  if (!Array.isArray(content)) return null;
  for (const block of content) {
    if (block && typeof block === "object" && "type" in block && block.type === "text" && "text" in block) {
      const text = (block as { text: unknown }).text;
      if (typeof text === "string") return text;
    }
  }
  return null;
}

async function singleAttempt(systemPrompt: string, userPrompt: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(ANTHROPIC_URL, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "content-type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": ANTHROPIC_VERSION,
      },
      body: JSON.stringify({
        model: env.ANTHROPIC_MODEL,
        max_tokens: MAX_TOKENS,
        temperature: TEMPERATURE,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });
  } catch (error) {
    // AbortError = se agotó el timeout; no se reintenta para acotar el tiempo total.
    if (error instanceof Error && error.name === "AbortError") {
      throw new AiUnavailableError("timeout", false, "timeout de 12s");
    }
    throw new AiUnavailableError("network_error", true, "fallo de red");
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    const retryable = response.status === 429 || response.status >= 500;
    throw new AiUnavailableError("http_error", retryable, `status ${response.status}`);
  }

  const text = extractText(await response.json());
  if (!text) throw new AiUnavailableError("empty_response", false, "respuesta sin texto");
  return text;
}

// Llama a Claude. Un reintento SOLO en error de red o 5xx/429 (no en 4xx ni
// timeout). Devuelve el texto o lanza AiUnavailableError. Nunca loguea el
// prompt ni la API key: solo modelo, duración y outcome.
export async function callClaude(systemPrompt: string, userPrompt: string): Promise<string> {
  const startedAt = Date.now();
  try {
    let text: string;
    try {
      text = await singleAttempt(systemPrompt, userPrompt);
    } catch (error) {
      if (error instanceof AiUnavailableError && error.retryable) {
        text = await singleAttempt(systemPrompt, userPrompt);
      } else {
        throw error;
      }
    }
    logger.info("Perfil IA generado", { model: env.ANTHROPIC_MODEL, durationMs: Date.now() - startedAt, outcome: "ok" });
    return text;
  } catch (error) {
    const reason = error instanceof AiUnavailableError ? error.reason : "network_error";
    logger.warn("IA no disponible", { model: env.ANTHROPIC_MODEL, durationMs: Date.now() - startedAt, outcome: reason });
    if (error instanceof AiUnavailableError) throw error;
    throw new AiUnavailableError("network_error", false, "fallo inesperado");
  }
}
