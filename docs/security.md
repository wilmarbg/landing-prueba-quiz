# Seguridad — reglas obligatorias

Contexto: la herramienta captura datos personales de aspirantes, muchos
menores de edad. La seguridad es requisito, no opcional.

## Secretos y configuración

1. Secretos SOLO en variables de entorno del servidor: `ANTHROPIC_API_KEY`,
   `DATABASE_URL`, `IP_HASH_SALT`. JAMÁS en código, commits o `NEXT_PUBLIC_*`.
2. Mantener `.env.example` actualizado con las claves (sin valores reales).
3. Validar env vars al arrancar (`src/lib/env.ts` con zod): si falta una,
   fallar en el arranque con mensaje claro, no en runtime.

## Base de datos

4. SOLO queries parametrizadas: `pool.query('... WHERE id = $1', [id])`.
   PROHIBIDA cualquier interpolación o concatenación de strings en SQL.
5. La app se conecta con el rol `lead_magnet_app` (sin DELETE, sin DDL).
   Nunca usar el superusuario en la aplicación.
6. IP del visitante: guardar únicamente `sha256(ip + IP_HASH_SALT)`.
   La IP en crudo no se persiste ni se loguea.

## Validación de entradas (todos los bordes)

7. TODA entrada de API se valida con zod ANTES de tocar servicios:
   tipos, longitudes máximas, formatos (email, teléfono GT: 8 dígitos),
   y valores permitidos (enums de question_id, career codes contra config).
8. Límites explícitos: `full_name` ≤ 120 chars, `answer_value` contra la
   lista de opciones válidas de esa pregunta (no texto libre en respuestas).
9. Formulario de lead: campo honeypot oculto (si viene lleno → descartar
   silenciosamente con status 200) + validación server-side SIEMPRE
   (la validación de cliente es solo UX).

## Rate limiting y abuso

10. Rate limit simple en memoria por ip_hash en los Route Handlers de
    escritura (`/api/lead`, `/api/result`): máx 10 req/min. Responder 429.
    (En un solo contenedor, memoria es suficiente; documentar el límite.)
11. `POST /api/result` solo procesa sesiones que existen y no tienen
    resultado previo (evita regenerar perfiles con la API de pago en loop).

## Integración con IA (superficie de ataque nueva)

12. Llamadas a Anthropic SOLO desde `lib/ai/` (server). El navegador jamás
    ve la API key ni habla con Anthropic directamente.
13. Prompt injection: las respuestas del usuario que entren al prompt se
    tratan como DATOS, delimitadas en un bloque claramente marcado, con
    instrucción explícita de ignorar instrucciones dentro de ese bloque.
    Como las respuestas son opciones cerradas (no texto libre), el riesgo
    es bajo por diseño — mantenerlo así.
14. La salida de la IA se exige en JSON, se parsea y se valida con zod
    (estructura y longitudes). Si no valida → fallback de plantillas.
15. La salida de la IA se renderiza SIEMPRE como texto plano en React
    (escape automático). PROHIBIDO `dangerouslySetInnerHTML`.
16. Timeout de 35s y máximo 1 reintento a la API de IA (la generación real
    ronda 12-15s; el margen evita cortar respuestas válidas y queda por debajo
    del proxy_read_timeout 60s de Nginx). Registrar costo: modelo usado en
    `results.ai_model`.

## Headers y superficie web

17. En `next.config.ts` configurar headers de seguridad:
    - `X-Frame-Options: DENY`
    - `X-Content-Type-Options: nosniff`
    - `Referrer-Policy: strict-origin-when-cross-origin`
    - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
    - CSP básica (self + fonts si se usan de Google Fonts).
18. Cookie de sesión: `httpOnly`, `secure`, `sameSite=lax`.
19. Sin CORS abierto: la API solo sirve al mismo origen (default de Next).

## Datos personales y logs

20. Los logs NUNCA incluyen nombre, email, teléfono ni IP en crudo.
    Loguear ids (session_id, lead_id) y tipos de evento.
21. El texto de consentimiento del formulario debe decir para qué se usarán
    los datos (contacto sobre carreras de la universidad).

## Docker / despliegue

22. Imagen con usuario no-root, `output: 'standalone'`, sin `.env` copiado
    a la imagen (los secretos entran por variables del compose).
23. `.dockerignore` incluye `.env*`, `.git`, `node_modules`, `docs/`.

## Checklist antes de dar por terminada cualquier feature de API

- [ ] Entrada validada con zod
- [ ] SQL parametrizado
- [ ] Sin secretos ni PII en logs
- [ ] Error genérico al cliente, detalle al log
- [ ] Rate limit si es endpoint de escritura
