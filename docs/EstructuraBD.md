-- PASO 1 — Ejecutar conectado a la BD "lead_magnet"
-- =====================================================================
 
-- ---------------------------------------------------------------------
-- 1. CATÁLOGO DE CARRERAS
--    Carreras de ingeniería de primer ingreso de Universidad Galileo.
--    NOTA: verificar nombres oficiales exactos en galileo.edu antes
--    de la entrega y actualizar este seed si es necesario.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS careers (
    code        TEXT PRIMARY KEY,              -- identificador corto usado por la app
    name        TEXT NOT NULL,                 -- nombre oficial de la carrera
    faculty     TEXT,                          -- facultad (verificar en sitio oficial)
    description TEXT,                          -- descripción corta para mostrar en resultados
    info_url    TEXT,                          -- enlace a la página oficial de la carrera
    active      BOOLEAN NOT NULL DEFAULT TRUE, -- permite ocultar carreras sin borrar datos
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
 
INSERT INTO careers (code, name, faculty) VALUES
    ('sistemas',           'Ingeniería en Sistemas, Informática y Ciencias de la Computación', 'FISICC'),
    ('electronica',        'Ingeniería en Electrónica',            'FISICC'),
    ('mecatronica',        'Ingeniería en Mecatrónica',            'FISICC'),
    ('telecomunicaciones', 'Ingeniería en Telecomunicaciones',     'FISICC'),
    ('industrial',         'Ingeniería Industrial',                NULL),
    ('administrativa',     'Ingeniería Administrativa',            NULL),
    ('construccion',       'Ingeniería de la Construcción',        NULL),
    ('energia',            'Ingeniería en Sistemas Energéticos',   NULL),
    ('quimica',            'Ingeniería Química',                   NULL)
ON CONFLICT (code) DO NOTHING;
 
-- ---------------------------------------------------------------------
-- 2. SESIONES ANÓNIMAS
--    Una fila por visitante que inicia la experiencia.
--    Privacidad: NO se guarda IP en crudo, solo un hash (ip_hash),
--    relevante porque parte del público objetivo es menor de edad.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sessions (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    started_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at  TIMESTAMPTZ,                 -- la app la marca al finalizar el test
    device_type   TEXT,                        -- 'mobile' | 'tablet' | 'desktop'
    user_agent    TEXT,
    referrer      TEXT,                        -- de dónde llegó el visitante
    utm_source    TEXT,                        -- atribución de campañas
    utm_medium    TEXT,
    utm_campaign  TEXT,
    ip_hash       TEXT                         -- sha256(ip + salt), nunca IP en crudo
);
 
CREATE INDEX IF NOT EXISTS idx_sessions_started_at ON sessions (started_at);
 
-- ---------------------------------------------------------------------
-- 3. EVENTOS DEL FUNNEL (instrumentación de métricas)
--    Nombres canónicos de event_type usados por la app:
--      'page_view'            -> llegó a la landing
--      'quiz_start'           -> presionó "Comenzar"
--      'question_answered'    -> respondió una pregunta (question_id en metadata)
--      'challenge_start'      -> inició un mini-reto
--      'challenge_completed'  -> completó un mini-reto
--      'quiz_completed'       -> terminó todo el flujo de preguntas/retos
--      'result_viewed'        -> vio su pantalla de resultados
--      'ai_profile_generated' -> el perfil lo generó la IA
--      'ai_fallback_used'     -> se usó plantilla local (falla/timeout de IA)
--      'lead_form_viewed'     -> vio el formulario de captura
--      'lead_submitted'       -> dejó sus datos
--      'result_shared'        -> compartió su resultado
--      'cta_clicked'          -> clic en CTA (cuál, en metadata)
--    Se usa TEXT (no ENUM) para poder agregar eventos durante la
--    iteración sin migraciones; la app centraliza los nombres.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS events (
    id         BIGSERIAL PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    step       TEXT,                            -- paso/pantalla donde ocurrió (opcional)
    metadata   JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
 
CREATE INDEX IF NOT EXISTS idx_events_session    ON events (session_id);
CREATE INDEX IF NOT EXISTS idx_events_type_date  ON events (event_type, created_at);
 
-- ---------------------------------------------------------------------
-- 4. RESPUESTAS INDIVIDUALES
--    Permite analizar qué responden los aspirantes (insight para
--    admisiones) y recalcular scoring si se ajustan los pesos.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS answers (
    id           BIGSERIAL PRIMARY KEY,
    session_id   UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    question_id  TEXT NOT NULL,                -- id lógico definido en la app (ej. 'q3_interes')
    answer_value JSONB NOT NULL,               -- valor u opciones elegidas
    answered_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_answers_session_question UNIQUE (session_id, question_id)
);
 
-- ---------------------------------------------------------------------
-- 5. RESULTADOS CALCULADOS
--    Una fila por sesión que completa el test.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS results (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id        UUID NOT NULL UNIQUE REFERENCES sessions(id) ON DELETE CASCADE,
    scores            JSONB NOT NULL,           -- {"sistemas": 82, "mecatronica": 74, ...}
    top_careers       TEXT[] NOT NULL,          -- ['sistemas','mecatronica','industrial']
    math_anxiety_flag BOOLEAN NOT NULL DEFAULT FALSE, -- activó el ángulo anti-miedo a la mate
    ai_generated      BOOLEAN NOT NULL DEFAULT FALSE, -- TRUE = perfil por IA, FALSE = plantilla
    ai_model          TEXT,                     -- ej. 'claude-sonnet-4-6' (NULL si fallback)
    profile_payload   JSONB,                    -- texto del perfil + ruta de 30 días generados
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
 
-- ---------------------------------------------------------------------
-- 6. LEADS CAPTURADOS
--    Con consentimiento explícito y vínculo a sesión/resultado para
--    que admisiones tenga el contexto completo del interesado.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS leads (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id      UUID REFERENCES sessions(id) ON DELETE SET NULL,
    result_id       UUID REFERENCES results(id)  ON DELETE SET NULL,
    full_name       TEXT NOT NULL,
    contact_channel TEXT NOT NULL CHECK (contact_channel IN ('email', 'whatsapp')),
    contact_value   TEXT NOT NULL,
    career_interest TEXT REFERENCES careers(code),
    consent         BOOLEAN NOT NULL DEFAULT FALSE, -- aceptó ser contactado
    consent_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
 
-- Evita leads duplicados por el mismo contacto (la app hace upsert)
CREATE UNIQUE INDEX IF NOT EXISTS uq_leads_contact
    ON leads (contact_channel, lower(contact_value));
 
-- =====================================================================
-- VISTAS DE MÉTRICAS
-- Responden directamente al entregable "Definición de métricas".
-- =====================================================================
 
-- Funnel completo con tasas de conversión entre pasos
CREATE OR REPLACE VIEW v_funnel AS
WITH per_session AS (
    SELECT
        s.id,
        bool_or(e.event_type = 'page_view')      AS viewed,
        bool_or(e.event_type = 'quiz_start')     AS started,
        bool_or(e.event_type = 'quiz_completed') AS completed,
        bool_or(e.event_type = 'lead_submitted') AS converted,
        bool_or(e.event_type = 'result_shared')  AS shared
    FROM sessions s
    LEFT JOIN events e ON e.session_id = s.id
    GROUP BY s.id
)
SELECT
    count(*) FILTER (WHERE viewed)                                   AS visitas,
    count(*) FILTER (WHERE started)                                  AS iniciaron,
    count(*) FILTER (WHERE completed)                                AS completaron,
    count(*) FILTER (WHERE converted)                                AS leads,
    count(*) FILTER (WHERE shared)                                   AS compartieron,
    round(100.0 * count(*) FILTER (WHERE started)
        / NULLIF(count(*) FILTER (WHERE viewed), 0), 1)              AS pct_inicio,
    round(100.0 * count(*) FILTER (WHERE completed)
        / NULLIF(count(*) FILTER (WHERE started), 0), 1)             AS pct_finalizacion,
    round(100.0 * count(*) FILTER (WHERE converted)
        / NULLIF(count(*) FILTER (WHERE completed), 0), 1)           AS pct_conversion_lead
FROM per_session;
 
-- Métricas por día (para gráficas de tendencia)
CREATE OR REPLACE VIEW v_daily_metrics AS
SELECT
    date_trunc('day', e.created_at)::date                            AS dia,
    count(DISTINCT e.session_id)
        FILTER (WHERE e.event_type = 'quiz_start')                   AS iniciaron,
    count(DISTINCT e.session_id)
        FILTER (WHERE e.event_type = 'quiz_completed')               AS completaron,
    count(DISTINCT e.session_id)
        FILTER (WHERE e.event_type = 'lead_submitted')               AS leads
FROM events e
GROUP BY 1
ORDER BY 1;
 
-- Distribución de carreras recomendadas (posición 1 del top)
CREATE OR REPLACE VIEW v_career_distribution AS
SELECT
    c.name                                       AS carrera,
    count(*)                                     AS veces_recomendada_top1,
    round(100.0 * count(*) / NULLIF(sum(count(*)) OVER (), 0), 1) AS porcentaje
FROM results r
JOIN careers c ON c.code = r.top_careers[1]
GROUP BY c.name
ORDER BY veces_recomendada_top1 DESC;
 
-- Análisis de abandono: último evento registrado por sesión no convertida
CREATE OR REPLACE VIEW v_drop_off AS
WITH last_event AS (
    SELECT DISTINCT ON (e.session_id)
        e.session_id, e.event_type, e.step, e.created_at
    FROM events e
    WHERE e.session_id NOT IN (
        SELECT session_id FROM events WHERE event_type = 'lead_submitted'
    )
    ORDER BY e.session_id, e.created_at DESC
)
SELECT
    event_type AS ultimo_evento,
    step       AS ultimo_paso,
    count(*)   AS sesiones_abandonaron
FROM last_event
GROUP BY event_type, step
ORDER BY sesiones_abandonaron DESC;


-- =====================================================================
-- Corrección del seed de `careers` a las 6 ingenierías reales de
-- pregrado de Universidad Galileo (FISICC + FACTI), verificadas en las
-- páginas oficiales de ambas facultades.
--
-- Ejecutar en pgAdmin conectado a la BD "lead_magnet".
-- Es seguro re-ejecutarlo (idempotente).
-- =====================================================================

-- Actualiza nombres oficiales, facultad y enlace de las 6 que se quedan
UPDATE careers SET
    name     = 'Ingeniería de Sistemas, Informática y Ciencias de la Computación',
    faculty  = 'FISICC',
    info_url = 'https://www.galileo.edu/fisicc/'
WHERE code = 'sistemas';

UPDATE careers SET
    name     = 'Ingeniería en Electrónica',
    faculty  = 'FISICC',
    info_url = 'https://www.galileo.edu/fisicc/'
WHERE code = 'electronica';

UPDATE careers SET
    name     = 'Ingeniería en Mecatrónica',
    faculty  = 'FISICC',
    info_url = 'https://www.galileo.edu/fisicc/'
WHERE code = 'mecatronica';

UPDATE careers SET
    name     = 'Ingeniería en Telecomunicaciones y Redes Teleinformáticas',
    faculty  = 'FISICC',
    info_url = 'https://www.galileo.edu/fisicc/'
WHERE code = 'telecomunicaciones';

UPDATE careers SET
    name     = 'Ingeniería Industrial',
    faculty  = 'FACTI',
    info_url = 'https://www.galileo.edu/facti/'
WHERE code = 'industrial';

UPDATE careers SET
    name     = 'Ingeniería Administrativa',
    faculty  = 'FACTI',
    info_url = 'https://www.galileo.edu/facti/'
WHERE code = 'administrativa';

-- Elimina las 3 que no forman parte del test (no hay datos que dependan
-- de ellas en una BD nueva). Si prefieres conservarlas ocultas en vez de
-- borrarlas, comenta el DELETE y usa el UPDATE de abajo.
DELETE FROM careers WHERE code IN ('construccion', 'energia', 'quimica');
-- UPDATE careers SET active = FALSE WHERE code IN ('construccion','energia','quimica');