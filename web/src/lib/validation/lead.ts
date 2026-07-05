import { z } from "zod";
import { isValidCareerCode } from "@/config/scoring-matrix";
import type { ContactChannel } from "@/types/lead";

// Teléfono Guatemala: 8 dígitos. Se acepta un +502 opcional que se limpia.
function normalizeGuatemalaPhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("502") && digits.length === 11) return digits.slice(3);
  return digits;
}

function isValidGuatemalaPhone(value: string): boolean {
  return /^\d{8}$/.test(normalizeGuatemalaPhone(value));
}

// Deja el contact_value en forma canónica para el upsert (evita duplicados):
// email en minúsculas, teléfono como 8 dígitos sin separadores.
export function normalizeContactValue(channel: ContactChannel, value: string): string {
  if (channel === "email") return value.trim().toLowerCase();
  return normalizeGuatemalaPhone(value);
}

// Body de POST /api/lead. `website` es el honeypot (campo oculto): el handler lo
// usa para descartar bots. El consentimiento es obligatorio (literal true).
export const leadSubmitSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120),
    contactChannel: z.enum(["email", "whatsapp"]),
    contactValue: z.string().trim().min(1).max(160),
    careerInterest: z.string().optional(),
    consent: z.literal(true),
    website: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.contactChannel === "email") {
      if (!z.email().safeParse(value.contactValue).success) {
        ctx.addIssue({ code: "custom", message: "Email inválido", path: ["contactValue"] });
      }
    } else if (!isValidGuatemalaPhone(value.contactValue)) {
      ctx.addIssue({ code: "custom", message: "Teléfono inválido", path: ["contactValue"] });
    }
    if (value.careerInterest && !isValidCareerCode(value.careerInterest)) {
      ctx.addIssue({ code: "custom", message: "Carrera inválida", path: ["careerInterest"] });
    }
  });

export type LeadSubmitInput = z.infer<typeof leadSubmitSchema>;
