import { z } from "zod";

// Body de POST /api/session. Todo opcional: user_agent, ip y referrer los toma
// el handler de headers; utm_* y pageView vienen del cliente si aplican.
export const sessionCreateSchema = z.object({
  pageView: z.boolean().optional(),
  referrer: z.string().max(512).optional(),
  utmSource: z.string().max(128).optional(),
  utmMedium: z.string().max(128).optional(),
  utmCampaign: z.string().max(128).optional(),
});

export type SessionCreateInput = z.infer<typeof sessionCreateSchema>;
