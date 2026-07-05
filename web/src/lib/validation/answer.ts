import { z } from "zod";
import { QUESTIONS } from "@/config/questions";

// Body de POST /api/answers. Validación ESTRICTA contra la config: la pregunta
// debe existir y la opción debe pertenecer a ESA pregunta (no texto libre).
export const answerSubmitSchema = z
  .object({
    questionId: z.string(),
    optionId: z.string(),
  })
  .superRefine((value, ctx) => {
    const question = QUESTIONS.find((item) => item.id === value.questionId);
    if (!question) {
      ctx.addIssue({ code: "custom", message: "Pregunta desconocida", path: ["questionId"] });
      return;
    }
    const optionBelongsToQuestion = question.options.some((option) => option.id === value.optionId);
    if (!optionBelongsToQuestion) {
      ctx.addIssue({ code: "custom", message: "Opción inválida", path: ["optionId"] });
    }
  });

export type AnswerSubmitInput = z.infer<typeof answerSubmitSchema>;
