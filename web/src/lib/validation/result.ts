import { z } from "zod";

// El id de resultado es un UUID (columna results.id). Se valida el parámetro de
// ruta de GET /api/result/[id] antes de consultar la BD.
export const resultIdSchema = z.uuid();
