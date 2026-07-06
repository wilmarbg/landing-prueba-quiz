# syntax=docker/dockerfile:1
# Imagen del monolito Next.js (sirve UI + Route Handlers en el mismo origen).
# Contexto de build = web/. Salida standalone (next.config: output:'standalone').

# ---- deps: instala dependencias con el lockfile ----
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---- builder: compila Next en modo standalone ----
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# El build importa src/lib/env.ts, que valida TODAS las variables con zod. Aquí
# se pasan PLACEHOLDERS solo para que esa validación no falle durante el build:
# los secretos reales entran en RUNTIME por el compose, nunca quedan en la imagen
# (security.md #22). Ninguna de estas variables se inyecta en el bundle cliente.
ARG NEXT_PUBLIC_SITE_URL=https://vocacional.corebitgt.com
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    DATABASE_HOST=build \
    DATABASE_PORT=5432 \
    DATABASE_USER=build \
    DATABASE_PASSWORD=build \
    DATABASE_NAME=build \
    ANTHROPIC_API_KEY=build \
    ANTHROPIC_MODEL=claude-haiku-4-5 \
    IP_HASH_SALT=build \
    METRICS_TOKEN=build-placeholder-not-a-real-secret-0000000000 \
    NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ---- runner: imagen mínima, usuario no-root ----
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# Usuario no-root (security.md #22).
RUN addgroup -g 1001 -S nodejs && adduser -u 1001 -S nextjs -G nodejs

# Solo el output standalone (server + node_modules mínimos trazados), los assets
# estáticos y public. Nada de código fuente ni devDependencies en la imagen final.
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

USER nextjs
EXPOSE 3000

# La landing no toca la BD: sirve para health-check aunque Postgres esté caído.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/ >/dev/null 2>&1 || exit 1

CMD ["node", "server.js"]
