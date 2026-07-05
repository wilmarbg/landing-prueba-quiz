import { z } from "zod";
import { CAREER_CODES } from "@/types/quiz";

// Valida la salida de la IA (regla 14 de security.md): estructura exacta y
// longitudes máximas. La coincidencia de codes con topCareers (mismos 3, mismo
// orden) se verifica aparte en profile-generator, porque depende de la petición.
const careerEntry = z.object({
  code: z.enum(CAREER_CODES),
  whyYou: z.string().min(1).max(600),
  firstProject: z.string().min(1).max(400),
});

const prepWeek = z.object({
  week: z.number().int().min(1).max(4),
  focus: z.string().min(1).max(160),
  // Máximo holgado: las acciones incluyen pasos de "cómo llegar" al recurso.
  actions: z.array(z.string().min(1).max(320)).min(1).max(3),
});

export const profileSchema = z.object({
  intro: z.string().min(1).max(700),
  careers: z.array(careerEntry).length(3),
  mathSection: z.object({
    title: z.string().min(1).max(140),
    body: z.string().min(1).max(900),
  }),
  prepPlan: z.array(prepWeek).length(4),
  closing: z.string().min(1).max(500),
});
