import { z } from "zod";
import { EVENT_TYPES } from "@/types/event";
import type { JsonValue } from "@/types/json";

// metadata es JSON libre pero acotado. Definimos un esquema recursivo de JSON
// para que `z.infer` produzca EventMetadata sin castear a `any`.
const jsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonValueSchema),
    z.record(z.string(), jsonValueSchema),
  ]),
);

const MAX_METADATA_BYTES = 1024;

// Body de POST /api/events. eventType es whitelist canónica (no strings libres).
export const eventSubmitSchema = z
  .object({
    eventType: z.enum(EVENT_TYPES),
    step: z.string().max(120).optional(),
    metadata: z.record(z.string(), jsonValueSchema).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.metadata && JSON.stringify(value.metadata).length > MAX_METADATA_BYTES) {
      ctx.addIssue({ code: "custom", message: "metadata excede el tamaño máximo", path: ["metadata"] });
    }
  });

export type EventSubmitInput = z.infer<typeof eventSubmitSchema>;
