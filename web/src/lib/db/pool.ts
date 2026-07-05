import { Pool } from "pg";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";

// Singleton de Pool. En dev, el HMR de Next recarga los módulos y crearía un
// Pool nuevo en cada recarga (fugando conexiones); lo cacheamos en globalThis
// para reutilizarlo. En producción es un módulo normal.
const globalForPool = globalThis as unknown as { pgPool?: Pool };

function createPool(): Pool {
  const pool = new Pool({
    host: env.DATABASE_HOST,
    port: env.DATABASE_PORT,
    user: env.DATABASE_USER,
    password: env.DATABASE_PASSWORD,
    database: env.DATABASE_NAME,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });

  // Los errores de clientes inactivos se emiten aquí. NUNCA logueamos la
  // connection string ni credenciales (security.md #20): solo el código de
  // error de Postgres, que es seguro (ej. 'ECONNREFUSED', '57P01').
  pool.on("error", (error: Error & { code?: string }) => {
    logger.error("Error inesperado en el pool de Postgres", {
      code: error.code ?? null,
    });
  });

  return pool;
}

export const pool = globalForPool.pgPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalForPool.pgPool = pool;
}
