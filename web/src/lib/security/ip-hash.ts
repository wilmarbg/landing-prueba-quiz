import { createHash } from "node:crypto";
import { env } from "@/lib/env";

// La IP en crudo NUNCA se persiste ni se loguea (security.md #6). Solo se guarda
// sha256(ip + salt), que sirve para rate limiting y deduplicar sin identificar.

// Extrae la IP del cliente del header x-forwarded-for (primer valor), porque en
// producción estamos detrás de Nginx/Cloudflare. Devuelve null si no hay header.
export function firstForwardedIp(headerValue: string | null): string | null {
  if (!headerValue) return null;
  const first = headerValue.split(",")[0]?.trim();
  return first ? first : null;
}

export function hashIp(ip: string): string {
  return createHash("sha256").update(ip + env.IP_HASH_SALT).digest("hex");
}
