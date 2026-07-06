import { z } from "zod";

// Validación de variables de entorno del servidor (docs/security.md #3).
// Si falta o es inválida alguna, la app falla al ARRANCAR con un mensaje claro,
// no a mitad de un request. Solo se importa desde código de servidor.
const envSchema = z.object({
  DATABASE_HOST: z.string().min(1),
  DATABASE_PORT: z.coerce.number().int().positive(),
  DATABASE_USER: z.string().min(1),
  DATABASE_PASSWORD: z.string().min(1),
  DATABASE_NAME: z.string().min(1),
  ANTHROPIC_API_KEY: z.string().min(1),
  ANTHROPIC_MODEL: z.string().min(1),
  IP_HASH_SALT: z.string().min(1),
  // Token de acceso al panel interno /metricas (herramienta de solo lectura).
  // Mínimo 32 chars para que no sea adivinable por fuerza bruta.
  METRICS_TOKEN: z.string().min(32),
  NEXT_PUBLIC_SITE_URL: z.string().url(),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const parsed = envSchema.safeParse(process.env);
  if (parsed.success) {
    return parsed.data;
  }
  // No se imprime el valor de las variables (podrían ser secretos), solo su nombre.
  const invalidKeys = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
  throw new Error(`Variables de entorno inválidas o faltantes: ${invalidKeys}`);
}

export const env = loadEnv();
