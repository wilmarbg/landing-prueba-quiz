# Bitácora del proyecto (memoria entre sesiones)

> Claude Code: actualiza este archivo AL FINAL de cada sesión de trabajo.
> Es la primera lectura al retomar el proyecto. Mantenerlo corto: máximo
> 10 líneas por sección, borrar lo obsoleto.

## Estado actual

- [x] Proyecto Next.js inicializado (andamiaje: tokens, fuentes, env, logger, headers)
- [x] Config de contenido (careers, questions, scoring-matrix) — provisto y validado por el usuario
- [x] Capa db (pool + queries parametrizadas de las 6 tablas) + tipos de dominio
- [x] Motor de scoring (puro, determinista, verificado con 3 perfiles)
- [x] Capa de API (5 endpoints + servicios + validación zod + seguridad); backend server-side de eventos
- [x] Flujo del quiz (UI): landing + experiencia + línea de trazo + placeholder de resultado
- [x] Analytics de eventos (cliente): quiz + result_viewed/shared/cta_clicked (Fase 6) + lead_form_viewed (Fase 7). Los atados a mutación los emite el servidor.
- [x] Integración IA + fallback (`lib/ai/`, REST directo sin SDK; perfil validado con zod; backfill perezoso)
- [x] Pantalla de resultados `/resultado/[id]` (Server Component, lee `getResultDetail` directo; medidores CSS; compartir; not-found)
- [x] Captura de leads (UI del formulario `LeadForm`; consume el POST /api/lead ya existente)
- [x] Empaquetado para deploy: `web/Dockerfile` (standalone, no-root), `web/.dockerignore`, `docker-compose.yml`, `.env.production.example` + guía `docs/deploy.md`. Falta ejecutarlo en el VPS.
- [x] Fix crítico: la IA generaba al 100% en fallback (ver sesión más abajo).
- [x] Panel interno `/metricas` (solo lectura, acceso por token; solo SELECT a las vistas existentes).

## Última sesión (2026-07-05) — Panel interno /metricas

- **Qué es:** herramienta INTERNA de solo lectura para demostrar el funnel en vivo. Ninguna
  página pública la enlaza; `robots: noindex,nofollow`; no emite eventos (no contamina métricas).
- **Acceso por token:** nueva env `METRICS_TOKEN` (≥32 chars) en `env.ts` + `.env.example` y
  `.env.production.example` (con comando `node -e ...`) + placeholder en el stage `builder` del
  Dockerfile (solo build, nunca ENV del runner). La página compara `searchParams.token` con
  `crypto.timingSafeEqual` (longitudes distintas → inválido directo); ausente/inválido → `notFound()`.
  El token NUNCA se loguea. **Pendiente runtime:** agregar `METRICS_TOKEN` al `.env.local` (dev) y
  al `.env` del VPS (prod) o la ruta dará 404.
- **Datos:** `lib/db/metrics.ts` (solo SELECT a `v_funnel`, `v_daily_metrics`,
  `v_career_distribution`, `v_drop_off` + count de leads y de eventos IA). node-pg da BIGINT/NUMERIC
  como string → cada función convierte a number explícito (`pct_*` puede ser null). Filas crudas
  tipadas con sufijo `Row`; tipos limpios para la UI. La página habla con `metrics-service.ts`
  (agrega en `Promise.all`), NO importa `lib/db` directo (respeta la regla de capas).
- **UI:** `components/metrics/` (server puro, cero JS cliente): funnel como pieza central (barras
  estilo `AffinityGauges`), grid 2×2 (14 días, carreras #1, abandono, confiabilidad IA), estados
  vacíos "Sin datos todavía" (sin NaN%). `force-dynamic` (datos frescos por request). Typecheck + lint ✓.
- **Legibilidad para negocio (misma sesión):** cada tarjeta lleva una descripción humana bajo el
  título (`MetricCard.description`); funnel con tooltip por paso (`title` nativo, no intrusivo). La
  tarjeta "Dónde abandonan" → "Dónde se quedan": `event-labels.ts` traduce cada `event_type` a una
  frase (`EVENT_LABELS: Record<EventType,string>`, exhaustivo), `humanizeStep` mapea el `step`
  (q1..q6→"Pregunta N" vía eyebrow, r1/r2→"Reto N", career code→shortName, resto→"—", nunca id crudo).
  `buildDropOffGroups` fusiona por (etiqueta+paso) sumando personas y parte en dos bloques ("se fueron
  antes de terminar" / "terminaron sin dejar datos") por índice vs `quiz_completed`. Solo presentación
  + `metrics.ts`; NO se tocó SQL ni `events`. Lógica verificada con `npx tsx` (trío de resultado→1 fila,
  clasificación y humanización correctas).

## Sesión previa (2026-07-05) — Fix: la IA nunca generaba (100% fallback)

- **Bug:** las 10 filas de `results` tenían `ai_generated=false`. Lo enmascaraba el fallback
  (perfil digno). Se detectó por la métrica de confiabilidad (`ai_fallback_used` al 100%).
- **Causa (evidencia):** llamada real 200 OK (key/modelo OK); la generación completa tardaba
  **21.7s** vs `TIMEOUT_MS=12s` (`outcome: timeout`), y `MAX_TOKENS=2000` truncaba el JSON
  (`stop_reason: max_tokens`). Dos causas sumadas → fallback determinista.
- **Fix en `lib/ai/client.ts`:** `MAX_TOKENS` 2000→4096, `TIMEOUT_MS` 12s→35s (bajo el
  `proxy_read_timeout 60s` de Nginx). Reproducido con `node --env-file` (sin exponer la key).
- **Latencia atacada en la raíz:** recorté las guías de longitud del system prompt
  (`prompts.ts`) — intro ~350c, whyYou ~380c, mathSection.body ~550c, EXACTAMENTE 2 acciones
  por semana ~170c, closing ~300c. Los máximos de zod NO cambian (son techos de seguridad).
  Objetivo ~1100-1300 tokens → espera ~12-15s.
- **UX de espera:** `TransitionScreen` ahora rota 3 mensajes cada 4s ("Trazando tu perfil…",
  "Conectando tus respuestas…", "Armando tu ruta de 30 días…"), manteniendo la línea animada;
  con `prefers-reduced-motion` queda en texto fijo (sin rotación).
- Docs sincronizadas (12s→35s): `architecture.md`, `security.md`, `deploy.md`. Episodio
  completo documentado en `ai-usage-log.md`. Typecheck + lint ✓; la prueba viva con
  `ai_generated=true` la confirma el usuario con su clave.

## Sesión previa (2026-07-04) — Pantalla de resultados (Fase 6)

- `resultado/[id]/page.tsx`: **Server Component** que llama directo a
  `getResultDetail(id)` (excepción de lectura autorizada, documentada en architecture.md).
  `loadResult` memoizado con `cache()` de React → generateMetadata y el render comparten
  UNA llamada (evita disparar el backfill de IA 2× por request). UUID inválido → `notFound()`
  ANTES de tocar la BD (no revienta Postgres). Perfil siempre completo; la UI no menciona IA.
- Islotes cliente (solo 3): `ResultViewTracker` (emite `result_viewed` 1× al montar),
  `ShareBlock` (navigator.share → wa.me fallback + copiar; `result_shared` con method),
  `TrackedLink` (enlace externo con `cta_clicked`). Todo lo demás es server.
- Medidores de afinidad en **CSS puro** (`gauge-fill` con `scaleX` 0→1, `gauge-track` con
  marcas de regla): se animan 1× en el primer paint del HTML servido, sin JS; reduced-motion
  los deja en estado final. #1 en plano+casco, #2/#3 tinta tenue, otras 3 en fila mono.
- Componentes `components/results/` (≤150 líneas): ResultHeader (línea de trazo completa),
  AffinityGauges, CareerCard, MathSection, PrepPlan, LeadPlaceholder (Card `#recibir-info`
  para Fase 7), ShareBlock, ResultFooter. `not-found.tsx` propia de la ruta (CTA a la landing).
- `shortCareerLabel` recorta "Ingeniería en/Ingeniería " (defensivo) para título y compartir,
  coherentes entre sí. `generateMetadata` dinámico (openGraph es_GT, canónica con SITE_URL).
- Typecheck + lint ✓. Prueba viva end-to-end (con BD + API real) la corre el usuario.

## Ajustes post-revisión humana (2026-07-04)

- **Copy v2 del test** (`questions.ts`): textos más vivos/guatemaltecos, MISMOS IDs. Verificado
  por script efímero: 35 opciones == 35 claves de `SCORING_MATRIX`, `r1_horario` intacto → scoring sin tocar.
- **`GearsDiagram.tsx`** (reto r1): SVG de 3 engranajes en fila, estilo plano. Estático a propósito
  (animar los vecinos revelaría la respuesta; animar solo el 1º sería incoherente). Solo se muestra en `r1`.
- **Recursos verificados** (`config/resources.ts`, curado por humano): bloque en `PrepPlan` con `EXAM_INFO`
  + `STUDY_RESOURCES` como enlaces (cta_clicked con `{resource:id}`). La IA ya NO escribe URLs: se le
  restringe a `ALLOWED_RESOURCE_NAMES` (lista blanca de nombres) en el system prompt.
- **Tono**: system prompt exige tuteo estricto (prohíbe voseo) y `whyYou` con ángulo propio por carrera.
  Fallback reescrito: intro sin voseo, cada `whyYou` distinto, acciones sin URLs. Validado con `npx tsx`.

## Última sesión (2026-07-04) — Empaquetado para deploy (Fase 8)

- Un solo contenedor: el monolito Next sirve UI + `/api/*`. `web/Dockerfile` multi-stage
  (deps → builder → runner standalone), usuario no-root `nextjs`, healthcheck a la landing (no toca BD).
- El build pasa PLACEHOLDERS de env (el build importa `env.ts` que valida con zod); los secretos
  reales entran en runtime por `docker-compose.yml` (`env_file: .env`), nunca en la imagen (security #22).
- `docker-compose.yml` (raíz) mapea `127.0.0.1:8083:3000` (solo localhost; Nginx del host hace el TLS)
  y `extra_hosts host.docker.internal:host-gateway` para llegar al Postgres nativo del host.
- Contexto de build = `web/` (evita que Next confunda la raíz por el `.git`); se movió el `.dockerignore`
  a `web/` y se borró el de la raíz. `.env.production.example` (raíz) = plantilla del `.env` de servidor.
- Guía `docs/deploy.md`: dominio `vocacional.corebitgt.com`, puerto 8083, bloque Nginx (cert wildcard
  reutilizado), registro A en Cloudflare, verificación con `curl` a `/api/session`. Registrado en CLAUDE.md.

## Sesión previa (2026-07-04) — Captura de lead (Fase 7)

- `LeadForm` (cliente) reemplaza al placeholder en `#recibir-info`. Subcomponentes: `ChannelToggle`
  (WhatsApp/Correo, WhatsApp por defecto), `CareerChips` (3 shortName, #1 preseleccionada, envía code),
  `LeadSuccess` (estado terminal en el lugar), y el hook `useLeadForm` (estado, validación, submit, observer).
- Valida al submit con `leadSubmitSchema` (MISMA fuente que el servidor); `fullName` se `trim()` antes de
  validar/enviar; errores inline amables + `aria-describedby` + focus al primer error; contactValue crudo
  (el server normaliza el teléfono GT). Honeypot `website` oculto fuera de pantalla (no display:none).
- Respuestas: 200 → `LeadSuccess` (terminal, no reenviable); 429 → banner "demasiados intentos"; 400/500/red
  → banner genérico + "Reintentar". Sin detalles técnicos al cliente.
- `lead_form_viewed`: IntersectionObserver threshold 0.35, una vez, se desconecta al disparar. `lead_submitted`
  lo emite el servidor (no se duplica). Botón `casco` deshabilitado solo durante el envío.
- Typecheck + lint ✓. `LeadPlaceholder` eliminado.

## Próximo paso inmediato

- Ejecutar el deploy en el VPS siguiendo `docs/deploy.md`: clonar en `/srv/vocacional`, crear `.env`,
  `docker compose up -d --build`, registro A `vocacional` en Cloudflare, bloque Nginx (cert wildcard),
  verificar con `curl` a `/api/session` y luego el flujo completo por el dominio. Confirmar filas en
  `leads`/`events`. Mejora opcional post-deploy: endurecer CSP con nonces vía `proxy.ts`.
- Antes de probar `/metricas`: generar `METRICS_TOKEN` (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
  y agregarlo al `.env.local` (dev) y al `.env` del VPS (prod). Acceso: `/metricas?token=<valor>`.

## Decisiones tomadas (no re-discutir sin razón nueva)

- Monolito Next.js por capas; sin ORM; sin librerías de UI.
- Scoring con reglas y pesos propios; IA solo redacta el perfil.
- Fallback a plantillas si la IA falla (el usuario nunca ve el error).
- App en subcarpeta `web/`; gobernanza (CLAUDE.md, docs/, .claude/) en la raíz; un solo repo git.
- Tailwind v3 (no v4) para tener `tailwind.config.ts` real, coherente con la doc de diseño.
- **Convención de nombres**: la capa `db` habla snake_case (espeja las columnas reales de la BD, sin mapeo). Cualquier traducción a camelCase ocurre en `services` hacia arriba, no en `db`.
- **Sufijo `Row`**: los tipos que reflejan una tabla de la BD llevan sufijo `Row` (ej. `CareerRow` en `types/career-row.ts`). Los tipos de dominio/contenido de la app NO llevan sufijo (ej. `Career` en `types/quiz.ts`). Esto resuelve la colisión de nombres entre la fila de BD y el catálogo rico de contenido.
- **API**: handlers delgados (no importan `lib/db`); servicios sin HTTP; outcomes discriminados (`{kind}`) en vez de excepciones para control de flujo (404/401). Errores al cliente siempre genéricos + detalle solo al logger (sin PII).
- **FK de sesión huérfana** (cookie vieja + BD reseteada): cualquier insert que dependa del FK de sesión traduce 23503 → `session_not_found` → 401 (no 500). El lead lo evita resolviendo la sesión antes de insertar.
- **Cookie `secure` solo en producción** (dev sobre http); `httpOnly`+`sameSite=lax` siempre. Cookie `lm_session` es la fuente de verdad del session_id post-/api/session.
- **Rate limit** en memoria por `ip_hash` (10/min) evaluado ANTES de todo trabajo en `/api/result` y `/api/lead`. Suficiente para un solo contenedor; mover a Redis si se escala.
- **Dueño único por evento** (tabla en `architecture.md`): eventos atados a mutación los emite el servidor; los demás el cliente. El cliente NUNCA duplica question_answered ni quiz_completed.
- **Bootstrap de sesión en `/quiz`**: NO se crea sesión al montar (la cookie es httpOnly, no se puede leer en JS; crear una nueva fragmentaría el funnel). Se crea perezosamente vía el 401 de `/api/answers`, reenviando todas las respuestas acumuladas.
- **IA sin SDK**: se llama a la API de Anthropic por REST con `fetch` (no se instaló `@anthropic-ai/sdk`). Modelo desde `env.ANTHROPIC_MODEL`. La IA SOLO redacta el perfil; el match lo decide el scoring. Salida exigida en JSON y validada con zod; si algo falla → fallback de plantillas (el usuario nunca ve error).
- **Backfill de perfil idempotente**: filas viejas con `profile_payload` null se rellenan en el GET vía `UPDATE ... WHERE profile_payload IS NULL` (primer escritor gana, nunca sobrescribe). Las filas nuevas nacen con perfil, así que no pasan por ahí. Coste acotado: 2 GET concurrentes sobre la misma fila legacy podrían gastar 2 llamadas a la IA (deuda consciente).
- **Página de resultados = Server Component con lectura directa**: `resultado/[id]` llama a `getResultDetail` sin pasar por `GET /api/result/[id]` (evita self-fetch HTTP en servidor). Excepción SOLO de lectura en render; mutaciones y cliente siguen usando `app/api`. La API pública se conserva para enlaces externos. `loadResult` va memoizado con `cache()` para no duplicar el backfill entre `generateMetadata` y el render.
- **Panel `/metricas` con acceso por token en query param**: solución simple para una herramienta interna de esta entrega (`?token=…` comparado con `timingSafeEqual`; 404 si inválido). Trade-off consciente: el token viaja en la URL (queda en historial/logs/referer). Mitigado con `noindex,nofollow`, sin loguearlo y sin enlaces públicos. Para producción real → header/basic-auth en Nginx. Detalle en `ai-usage-log.md`.

## Deuda técnica / pendientes conscientes

- **Next 16 + React 19** confirmado (doc actualizada a 16). Breaking changes que aplicarán al escribir features: (a) `params`/`searchParams` async → `await props.params` en `resultado/[id]/page.tsx`; (b) `cookies()`/`headers()` async → `await` en los Route Handlers que tocan la cookie de sesión; (c) la CSP con nonces se hará en `proxy.ts`, no `middleware.ts`. NO afecta a `next/font` ni a `output:'standalone'` (build OK). `web/AGENTS.md` puede quedarse como recordatorio.
- CSP con `'unsafe-inline'`/`'unsafe-eval'` (los exige el runtime de Next). Endurecer con nonces vía `proxy.ts` en la fase de features.
- Prettier no está instalado; el hook post-edit hace no-op hasta que se agregue (no está en el stack aprobado).
- **Generación de perfil síncrona (evolución futura).** Hoy `POST /api/result` espera ~12-15s a que la IA redacte antes de responder. Descartado para esta entrega: hacerlo asíncrono (responder de inmediato con el scoring y rellenar el perfil en segundo plano, con la UI haciendo polling o revalidando) mejoraría la percepción de velocidad, pero añade complejidad (estado "perfil pendiente", endpoint de polling, invalidación) que no justifica el alcance actual. El backfill perezoso ya existente es la base sobre la que se construiría.
