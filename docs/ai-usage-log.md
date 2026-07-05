# Registro de uso de IA (entregable de la prueba técnica)

> Claude Code: agrega una entrada cuando (a) generes una pieza significativa
> de código, (b) el usuario tome una decisión sobre una propuesta tuya, o
> (c) se detecte y corrija un error en código generado por IA.
> Formato: tabla corta, sin narrativa larga.

## Herramientas utilizadas

| Herramienta | Rol en el proyecto |
|---|---|
| Claude (claude.ai) | Investigación de usuario, ideación, diseño de solución, arquitectura de BD |
| Claude Code | Generación de código dirigida por reglas (CLAUDE.md), bajo revisión humana |

## Bitácora de decisiones

| Fecha | Actividad | Qué hizo la IA | Qué decidió el humano | Cómo se validó |
|---|---|---|---|---|
| 2026-07-02 | Investigación | Búsqueda de evidencia sobre elección de carrera y barreras (miedo a matemática, costo) | Selección de la idea final y ángulo diferenciador | Contraste de fuentes; evidencia citada en el documento de investigación |
| 2026-07-02 | Arquitectura BD | Propuesta de esquema, vistas de métricas y rol de permisos mínimos | Aprobación del esquema; uso de Postgres propio en vez de Supabase | Ejecución y verificación en pgAdmin |
| 2026-07-03 | Revisión de código | En `scoring-matrix.ts`, `isValidCareerCode` validaba contra un objeto literal quemado, duplicando la lista de carreras (segunda fuente de verdad que podía desincronizarse de `CAREER_CODES`) | En revisión humana se detectó la duplicación y se ordenó derivar la validación de `CAREER_CODES` (única fuente de verdad) | `typecheck` + `lint` en verde |
| 2026-07-03 | Motor de scoring | Generó `lib/scoring/engine.ts` (funciones puras) y el script de verificación `engine.check.ts` a partir del algoritmo descrito en los comentarios de `scoring-matrix.ts` | Humano definió los pesos y el algoritmo (máximo teórico normalizado); aprobó el enfoque antes de codificar y verificó a mano la tabla de máximos | `typecheck` + `lint` ✓ y `npx tsx engine.check.ts`: 3 perfiles (software/redes/industrial) dan #1 al 100% |
| 2026-07-03 | Capa de API | Generó 6 Route Handlers, 4 servicios, 5 esquemas zod y utilidades de seguridad (ip-hash, rate-limit, cookie) siguiendo las reglas de `architecture.md` y `security.md` | Humano aprobó el plan y firmas antes de codificar; decidió el trato de cookie huérfana (FK 23503 → 401), rate-limit antes de todo trabajo, y que `ResultDetail` no exponga session_id/ip_hash | `typecheck` + `lint` ✓ (prueba viva contra BD la corre el usuario en local) |
| 2026-07-03 | Experiencia del quiz (UI) | Generó landing, flujo del quiz (máquina de estados, línea de trazo SVG, retos, transición) y `lib/analytics.ts`, aplicando la skill de diseño "Plano de ingeniero" | Humano decidió el mapa de dueño único por evento (evitar doble conteo), el bootstrap perezoso de sesión (funnel íntegro) y el reenvío de TODAS las respuestas tras un 401 (resultado nunca parcial); aprobó plan (a)/(b)/(c) antes de codificar | `typecheck` + `lint` ✓ y smoke test SSR: landing, /quiz y resultado responden 200 con la línea de trazo renderizada |
| 2026-07-03 | Integración IA + fallback | Generó `lib/ai/` (cliente REST a Anthropic, generador de perfil con parseo/validación zod, plantillas de fallback) e integró el backfill perezoso en `result-service`; propuso el borrador completo de los prompts | Humano revisó los prompts palabra por palabra y pidió 3 ajustes (guías de longitud dentro del esquema, prohibir frases que revelen que recibió datos, matemática según la respuesta exacta de q6); decidió NO instalar el SDK (REST directo) y aprobó esquema y backfill | `typecheck` + `lint` ✓; `npx tsx` confirma que el fallback valida contra `profileSchema` en ambas variantes (la prueba viva contra la API de pago la corre el usuario con su clave) |
| 2026-07-04 | Prevención de bug de costo | Al diseñar la pantalla de resultados, la IA advirtió que `generateMetadata` y el render de la página llamarían a `getResultDetail` por separado en el mismo request; en una fila legacy sin perfil eso dispararía el **backfill de IA dos veces** (doble gasto en la API de pago). Propuso memoizar con `cache()` de React | Humano confirmó el enfoque (`cache()` en `loadResult`, una sola llamada por request) y pidió registrar el hallazgo como prevención de bug de costo | `typecheck` + `lint` ✓; validación UUID antes de tocar la BD evita además el error de tipo de Postgres en ids inválidos |
| 2026-07-04 | Pantalla de resultados (UI) | Generó `components/results/` (encabezado con línea de trazo completa, medidores de afinidad en CSS puro con `scaleX`, tarjetas de carrera, sección matemática, ruta de 30 días, compartir, tracker), la página server, `not-found.tsx`, `shortCareerLabel` y el metadata dinámico, aplicando la skill de diseño | Humano aprobó el árbol server/cliente (3 islotes), autorizó la excepción de lectura directa a `getResultDetail`, aprobó el `shortLabel` recortado (defensivo, coherente entre título y compartir) y `generateMetadata`/`not-found` como se propusieron | `typecheck` + `lint` ✓ |
| 2026-07-04 | Empaquetado para deploy | Generó `web/Dockerfile` (multi-stage standalone, no-root, healthcheck), `web/.dockerignore`, `docker-compose.yml`, `.env.production.example` y la guía `docs/deploy.md`, adaptando un ejemplo de despliegue previo del usuario (CoreBit) a un ÚNICO contenedor (monolito Next) en vez de front+back separados | Humano aportó la infra (Cloudflare→Nginx→Docker, Postgres del host, cert wildcard) y el dominio `vocacional.corebitgt.com`; decidió puerto 8083 y reutilizar el patrón CoreBit. La IA resolvió pasar PLACEHOLDERS de env en el build (porque `env.ts` valida al importar) manteniendo los secretos solo en runtime | `typecheck` + `lint` ✓; ejecución real del deploy en el VPS la hace el usuario con `docs/deploy.md` |
| 2026-07-04 | Captura de lead (UI) | Generó `LeadForm` y subcomponentes (`ChannelToggle`, `CareerChips`, `LeadSuccess`, hook `useLeadForm`): validación cliente reutilizando `leadSubmitSchema` (misma fuente que el servidor), honeypot fuera de pantalla, estados de éxito/429/error en el lugar, y `lead_form_viewed` vía IntersectionObserver | Humano aprobó plan (a)/(b)/(c) y pidió 3 ajustes: threshold del observer a 0.35, `trim()` del nombre antes de validar/enviar + primer token para el saludo de éxito, y banner genérico sin culpar a la conexión; fijó el copy de consentimiento | `typecheck` + `lint` ✓ (envío real contra la BD lo prueba el usuario) |
| 2026-07-04 | Revisión humana de contenido | La revisión detectó tres defectos en el texto generado por IA: copy del test genérico, **voseo mezclado** con tuteo (el intro decía "pensás/resolvés") y **plantilla de fallback repetitiva** (misma fórmula "Es una carrera para quienes disfrutan X" en las 3 carreras). La IA reescribió los `whyYou` con un ángulo propio por carrera y depuró el voseo | Humano reescribió el copy del test (v2, fuente de verdad), **curó los recursos verificados** (`config/resources.ts`) y decidió: (a) sacar toda URL cruda de las plantillas —los enlaces los renderiza la UI—, (b) restringir a la IA a una **lista blanca de nombres** de recursos (`ALLOWED_RESOURCE_NAMES`) y prohibirle escribir URLs, (c) reglas de tuteo estricto y de `whyYou` variados en el system prompt | Verificación programática: IDs de `questions.ts` v2 == claves de `SCORING_MATRIX` (35=35, `r1_horario` intacto) → scoring sin cambios; `npx tsx` confirma que el fallback valida contra `profileSchema` en 6 permutaciones, con `whyYou` distintos, sin URLs y sin voseo; `typecheck` + `lint` ✓ |

## Qué se delegó a la IA vs. qué decidió el humano

**Delegado a la IA:** generación de código repetitivo (componentes, queries,
validaciones), redacción inicial de documentación, búsqueda de evidencia.

**Decidido por el humano:** la idea de producto y su justificación, la
arquitectura y el stack, los pesos del scoring, la revisión de todo el código
antes de commit, el diseño de la experiencia, y la validación con usuarios.

## Cómo se validó el código generado

- Revisión manual de cada archivo antes de commit (lectura completa).
- `typecheck` y `lint` obligatorios (hooks automáticos de Claude Code).
- Pruebas manuales del flujo completo en cada iteración.
- Reglas de seguridad verificadas contra checklist de docs/security.md.
