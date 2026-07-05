# Descubre tu Ingeniería — Lead Magnet Universidad Galileo

Herramienta interactiva (test vocacional + mini-retos) que recomienda ingenierías
de Universidad Galileo a aspirantes de 16-19 años en Guatemala, genera un perfil
personalizado con IA y captura leads DESPUÉS de entregar valor.

**Este proyecto es una prueba técnica evaluada. La claridad del código y la
disciplina de arquitectura pesan tanto como la funcionalidad.**

## Stack (no agregar dependencias sin aprobación explícita del usuario)

- Next.js 16 (App Router) + TypeScript `strict`
- Tailwind CSS (sin librerías de componentes)
- PostgreSQL nativo vía `pg` (SIN ORM — queries parametrizadas)
- Anthropic API (solo server-side) con fallback a plantillas locales
- `zod` para validación en todos los bordes
- Deploy: Docker + Nginx en VPS propio

## Comandos

- `npm run dev` — desarrollo
- `npm run build` — build de producción
- `npm run lint` — ESLint
- `npm run typecheck` — `tsc --noEmit`

## Documentos obligatorios (leer ANTES de trabajar en el área correspondiente)

- Arquitectura y estructura de carpetas: @docs/architecture.md
- Seguridad (obligatorio en TODO código de API/DB/IA): @docs/security.md
- Diseño visual y copy (obligatorio en TODO componente UI): @docs/design.md
- Bitácora de estado del proyecto: @docs/estado.md
- Despliegue en el VPS (Docker + Nginx + Cloudflare): @docs/deploy.md

## Reglas de código — SIMPLICIDAD ANTE TODO

Otro desarrollador debe entender cualquier archivo en menos de 2 minutos.

1. Funciones ≤ 30 líneas. Componentes ≤ 150 líneas. Si crece, dividir.
2. Early returns en vez de if/else anidados. Máximo 2 niveles de anidación.
3. Nombres descriptivos completos: `calculateCareerScores`, no `calcScores` ni `csc`.
4. PROHIBIDO `any`. PROHIBIDO `@ts-ignore`. Tipar todo explícitamente.
5. Sin abstracciones prematuras: no crear helpers/genéricos "por si acaso".
   Duplicar 2 veces está bien; a la tercera se extrae.
6. Sin one-liners ingeniosos. Código aburrido y obvio > código elegante y críptico.
7. Comentarios explican POR QUÉ, no QUÉ. Si el qué necesita comentario, renombrar.
8. Código e identificadores en inglés. Textos visibles al usuario en español (tú cercano).
9. Named exports siempre (excepto páginas/layouts de Next que exigen default).
10. Un archivo = una responsabilidad. Si el nombre lleva "And", dividirlo.

## Flujo de trabajo obligatorio

1. Antes de implementar una feature: proponer plan corto (archivos a tocar,
   enfoque) y esperar confirmación. No escribir código en el primer mensaje.
2. Al terminar cada sesión de trabajo: actualizar `docs/estado.md`
   (qué se hizo, qué falta, decisiones tomadas).
3. Registrar el uso de IA en `docs/ai-usage-log.md` cuando se tome una
   decisión relevante (es un entregable de la prueba técnica).
4. Commits pequeños y descriptivos en español: `feat: motor de scoring por carrera`.
5. NUNCA marcar una tarea como completada sin correr `npm run typecheck` y
   `npm run lint` con éxito.

## Fuente de verdad — NO alucinar

- Las carreras, preguntas, pesos de scoring y textos viven en `src/config/`.
  NUNCA inventar carreras, datos de la universidad, salarios ni estadísticas:
  si un dato no está en `src/config/` o no lo proporcionó el usuario, PREGUNTAR.
- El esquema de base de datos YA EXISTE (fue creado manualmente en el VPS).
  Está documentado en @docs/architecture.md. NO crear migraciones ni tablas
  nuevas sin aprobación. Los nombres de tablas/columnas son inamovibles.
- Los nombres canónicos de eventos de analytics están en la sección de
  eventos de @docs/architecture.md. No inventar nombres nuevos.

## Qué NO hacer nunca

- No introducir ORMs, librerías de estado global, ni frameworks de UI.
- No usar `dangerouslySetInnerHTML` (la salida de la IA se renderiza como texto).
- No exponer claves: nada de secretos en código, en `NEXT_PUBLIC_*`, ni en logs.
- No tocar archivos `.env` (hay hook que lo bloquea; usar `.env.example`).
- No hacer llamadas a la API de Anthropic desde componentes cliente.
- No dejar `console.log` en código final (usar el logger de `src/lib/logger.ts`).
- No escribir SQL con interpolación de strings. Solo parámetros `$1, $2...`.
