# Arquitectura

## Decisión: un solo proyecto Next.js (monolito modular)

Versión: **Next.js 16** (App Router), React 19. La app vive en `web/`.

No hay backend separado. Justificación: alcance de 6-10 horas, un solo deploy,
y los Route Handlers de Next.js cumplen el rol de controladores HTTP. La
separación de responsabilidades se logra POR CAPAS dentro del mismo proyecto,
no por repositorios. Si el proyecto creciera, `lib/services` y `lib/db` se
extraen a un backend sin reescribir lógica.

### Notas de Next 16 (afectan cómo se escribe el código de esta arquitectura)

- **APIs de request son asíncronas** (cambio obligatorio vs Next 15): `cookies()`,
  `headers()`, `params` y `searchParams` devuelven Promise. En la página
  `resultado/[id]/page.tsx` hay que `await props.params`; en los Route Handlers
  que lean/escriban la cookie de sesión hay que `await cookies()`.
- **Endurecer la CSP con nonces** se hará en `proxy.ts`, no `middleware.ts`: en
  Next 16 el archivo `middleware` está deprecado y se renombró a `proxy`
  (runtime nodejs, sin edge).
- `next lint` fue eliminado: el script `lint` invoca `eslint` directo y `build`
  ya no linta. ESLint usa flat config (`eslint.config.mjs`).

## Estructura de carpetas (inamovible)

```
src/
  app/                      # SOLO enrutamiento y composición de páginas
    page.tsx                # landing
    quiz/page.tsx           # experiencia del test
    resultado/[id]/page.tsx # pantalla de resultados (compartible)
    api/                    # Route Handlers = capa de controladores
      session/route.ts
      answers/route.ts
      result/route.ts
      lead/route.ts
      events/route.ts
  components/
    ui/                     # primitivas: Button, Card, ProgressLine...
    quiz/                   # componentes de la experiencia del test
    results/                # componentes de la pantalla de resultados
  lib/
    db/                     # ÚNICA capa que importa `pg`
      pool.ts               # pool de conexiones singleton
      sessions.ts           # queries de sessions (parametrizadas)
      answers.ts, results.ts, leads.ts, events.ts
    services/               # lógica de negocio; orquesta db + scoring + ai
      quiz-service.ts
      result-service.ts
      lead-service.ts
    scoring/                # motor de afinidad: funciones PURAS, sin I/O
      engine.ts
      types.ts
    ai/                     # cliente Anthropic + prompts + fallback
      client.ts
      profile-generator.ts
      fallback-templates.ts
    validation/             # esquemas zod compartidos por API y formularios
    analytics.ts            # trackEvent(sessionId, eventType, metadata)
    logger.ts
  config/                   # FUENTE DE VERDAD del contenido
    careers.ts              # carreras (espejo de la tabla `careers`)
    questions.ts            # preguntas, opciones y retos del test
    scoring-matrix.ts       # pesos: respuesta -> puntos por carrera
  types/                    # tipos compartidos del dominio
```

## Reglas de dependencia entre capas (estrictas)

```
app/pages ──> components ──> (solo props y tipos)
app/api   ──> lib/validation ──> lib/services ──> lib/db
                                              ──> lib/scoring
                                              ──> lib/ai
```

1. `app/` (páginas) NUNCA importa `lib/db` ni `lib/ai`. Habla con `app/api`.
   **Excepción (solo lectura):** un Server Component de página puede llamar
   DIRECTAMENTE a un servicio de lectura (`result-service.getResultDetail`) en
   vez de hacer self-fetch HTTP a su propia API en el servidor (anti-patrón).
   Aplica solo a lectura en render de servidor; las mutaciones y TODO el código
   cliente siguen pasando por `app/api`. El endpoint público equivalente
   (`GET /api/result/[id]`) se mantiene para consumo externo del recurso.
2. `components/` NUNCA hace fetch directo a servicios externos ni importa `pg`.
3. Route Handlers son DELGADOS: parsear → validar con zod → llamar UN servicio
   → responder. Sin lógica de negocio en el handler.
4. `lib/services` no conoce HTTP (no importa NextRequest/NextResponse).
5. `lib/scoring` es puro: recibe respuestas, devuelve puntajes. Sin DB, sin IA.
   Esto lo hace testeable y explicable ante el evaluador.
6. `lib/db` expone funciones con nombre de intención (`insertLead`,
   `findResultById`), nunca SQL suelto fuera de esta capa.

## Base de datos (YA EXISTE — solo consumir)

Tablas: `careers`, `sessions`, `events`, `answers`, `results`, `leads`.
Vistas de métricas: `v_funnel`, `v_daily_metrics`, `v_career_distribution`,
`v_drop_off`. Rol de conexión: `lead_magnet_app` (sin DELETE ni DDL).

Columnas clave:
- `results.scores` JSONB `{"sistemas": 82, ...}`, `top_careers` TEXT[],
  `math_anxiety_flag` BOOL, `ai_generated` BOOL, `profile_payload` JSONB.
- `leads.contact_channel` CHECK ('email','whatsapp'), unique por contacto.
- `events.metadata` JSONB libre; `event_type` TEXT canónico (ver abajo).

## Eventos canónicos de analytics (no inventar otros)

`page_view`, `quiz_start`, `question_answered`, `challenge_start`,
`challenge_completed`, `quiz_completed`, `result_viewed`,
`ai_profile_generated`, `ai_fallback_used`, `lead_form_viewed`,
`lead_submitted`, `result_shared`, `cta_clicked`.

Todo evento se registra vía `POST /api/events`. Desde el cliente se emite con
`lib/analytics.ts` (`trackEvent`); desde el servidor, como efecto de la mutación,
con `lib/services/event-service.ts` (`recordEvent`). Los eventos NUNCA bloquean
la UI: fire-and-forget con `navigator.sendBeacon` o fetch sin await del resultado.

### Dueño único por evento (fuente de verdad — no duplicar)

Cada evento canónico tiene UN solo emisor para no inflar `v_funnel`/`v_daily_metrics`.
Los eventos atados a una mutación los emite el **servidor** (disparo fiable aunque
el cliente se cierre); los demás, el **cliente**.

| Evento | Dueño | Dónde |
|---|---|---|
| `page_view` | servidor | `/api/session` (logPageView) |
| `question_answered` | servidor | `/api/answers` |
| `quiz_completed` | servidor | `/api/result` (solo al crear el result) |
| `lead_submitted` | servidor | `/api/lead` |
| `ai_profile_generated` | servidor | `/api/result` / `lib/ai` (Fase 5) |
| `ai_fallback_used` | servidor | `/api/result` / `lib/ai` (Fase 5) |
| `quiz_start` | cliente | clic en CTA del landing |
| `challenge_start` | cliente | al mostrar un reto (r1, r2) |
| `challenge_completed` | cliente | al responder un reto |
| `result_viewed` | cliente | pantalla de resultados (Fase 6) |
| `result_shared` | cliente | botón compartir (Fase 6) |
| `lead_form_viewed` | cliente | al ver el formulario de lead (Fase 7) |
| `cta_clicked` | cliente | CTAs de la pantalla de resultados (Fases 6-7) |

Regla: el cliente NO emite eventos que el servidor ya emite como efecto de su
mutación (p. ej. nunca `question_answered` ni `quiz_completed` desde el navegador).

## Flujo de datos de la experiencia

1. Landing → `POST /api/session` crea sesión (UUID en cookie httpOnly).
2. Cada respuesta → `POST /api/answers` (upsert) + evento.
3. Al terminar → `POST /api/result`: el servicio corre `scoring/engine`,
   llama a `ai/profile-generator` (timeout 35s → fallback), persiste en
   `results` y devuelve el perfil.
4. Pantalla de resultados es una ruta pública `/resultado/[id]` (compartible).
5. Formulario de lead → `POST /api/lead` (upsert por contacto).

## Manejo de errores

- La IA SIEMPRE puede fallar: `profile-generator` captura timeout/error y
  devuelve plantilla de `fallback-templates.ts`. El usuario nunca ve un error
  por culpa de la IA; se registra `ai_fallback_used`.
- Errores de API: respuesta JSON `{ error: string }` con status correcto,
  mensaje genérico al cliente, detalle solo en logs del servidor.
