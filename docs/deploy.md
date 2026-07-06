# Despliegue en VPS — Descubre tu Ingeniería

App sobre la infraestructura CoreBit existente (Cloudflare → Nginx del host →
contenedor Docker). Asume que la base (Nginx, certificado wildcard
`*.corebitgt.com`, firewall y PostgreSQL) YA existe y NO se toca.

- **Dominio:** `vocacional.corebitgt.com`
- **Puerto del contenedor en el host:** `8083` (el POS usa 8081; CNB, 8082)
- **Base de datos:** PostgreSQL NATIVO del host, accedido por `host.docker.internal`
- **Un solo contenedor:** el monolito Next.js sirve la UI y los Route Handlers
  (`/api/*`) en el mismo origen. No hay backend separado.

## Arquitectura

```
Navegador
  │  https://vocacional.corebitgt.com
  ▼
Cloudflare (naranja, Full strict)
  ▼
Nginx del HOST (80/443)  ──proxy──►  127.0.0.1:8083
                                        ▼
                             contenedor vocacional-web (Next.js standalone, :3000)
                               ├─ UI (landing, quiz, resultado)
                               └─ /api/* (session, answers, result, lead, events)
                                     ▼
                             PostgreSQL del host (host.docker.internal:5432)
                                     ▼
                             Anthropic API (salida HTTPS, solo server-side)
```

El contenedor solo escucha en `127.0.0.1:8083`; nunca se expone directo a internet.

## Archivos que agrega el proyecto

- `web/Dockerfile` — build multi-stage de Next (deps → builder → runner standalone, usuario no-root).
- `web/.dockerignore` — excluye `node_modules`, `.next`, `.env*`, etc.
- `docker-compose.yml` (raíz) — orquesta el contenedor, mapea `127.0.0.1:8083:3000`, inyecta el `.env`.
- `.env.production.example` (raíz) — plantilla del `.env` de servidor.

## La base de datos YA EXISTE

El esquema (tablas `careers`, `sessions`, `events`, `answers`, `results`, `leads`
y las vistas de métricas) se creó manualmente en el VPS. **No hay migraciones que
correr.** El contenedor solo se conecta con el rol `lead_magnet_app` (sin DELETE
ni DDL). Ver `docs/architecture.md`.

## Layout esperado en el servidor

Un solo repo; el compose vive en la raíz y construye `./web`:

```
/srv/vocacional/            (este repo)
├── docker-compose.yml
├── .env                     (copiado de .env.production.example — NO se commitea)
└── web/                     (la app + Dockerfile)
```

---

## Pasos

### 1. Clonar el repo en el servidor

```bash
sudo mkdir -p /srv/vocacional
sudo chown -R $USER:$USER /srv/vocacional
git clone <URL_DEL_REPO> /srv/vocacional
cd /srv/vocacional
```

### 2. Crear el `.env`

```bash
cp .env.production.example .env
nano .env
```

Completar con los valores reales. Puntos clave:
- `DATABASE_HOST=host.docker.internal` y `DATABASE_PORT=5432` (puerto REAL del host).
- `DATABASE_USER=lead_magnet_app`, `DATABASE_PASSWORD=…`, `DATABASE_NAME=lead_magnet`.
- `ANTHROPIC_API_KEY=…` y `ANTHROPIC_MODEL=claude-haiku-4-5` (o un modelo válido).
- `IP_HASH_SALT=…` → generarlo con `openssl rand -hex 32`.
- `NEXT_PUBLIC_SITE_URL=https://vocacional.corebitgt.com`.

### 3. Levantar con Docker

```bash
cd /srv/vocacional
sudo docker compose up -d --build
sudo docker ps        # vocacional-web debe estar "Up (healthy)"
```

Pruebas locales en el servidor (antes de tocar DNS/Nginx):

```bash
curl -I http://127.0.0.1:8083/                       # 200: sirve la landing (sin BD)
curl -i -X POST http://127.0.0.1:8083/api/session    # 200 + Set-Cookie: crea sesión => la BD responde
```

> El `POST /api/session` inserta una fila y devuelve la cookie `lm_session`: si da
> 200 con `Set-Cookie`, la conexión a Postgres funciona. Si da 500, revisar el
> `.env` y la conectividad a la BD (ver nota de Postgres/firewall abajo).

### 4. Crear el registro DNS en Cloudflare

`DNS → Records → Add record`:
- Type: **A**
- Name: `vocacional`
- IPv4: la IP del VPS
- Proxy status: **Naranja (Proxied)**
- TTL: Auto

### 5. Crear el bloque de Nginx del host

> Reutiliza el certificado wildcard `*.corebitgt.com` ya instalado (no se genera uno nuevo).

```bash
sudo nano /etc/nginx/sites-available/vocacional
```

Contenido:

```nginx
# Redirige HTTP -> HTTPS
server {
    listen 80;
    server_name vocacional.corebitgt.com;
    return 301 https://$host$request_uri;
}

# Sirve por HTTPS
server {
    listen 443 ssl;
    server_name vocacional.corebitgt.com;

    ssl_certificate     /etc/ssl/cloudflare/corebitgt.pem;
    ssl_certificate_key /etc/ssl/cloudflare/corebitgt.key;

    location / {
        proxy_pass http://127.0.0.1:8083;   # contenedor vocacional-web
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # La generación del perfil con IA puede tardar (timeout interno 35s);
        # el read_timeout debe quedar por encima de ese margen.
        proxy_connect_timeout 15s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}
```

Activar y recargar:

```bash
sudo ln -s /etc/nginx/sites-available/vocacional /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 6. Verificar

```bash
curl -I https://vocacional.corebitgt.com
```

En el navegador (incógnito): entrar a `https://vocacional.corebitgt.com`, confirmar
el candado (HTTPS), hacer el test completo, ver la pantalla de resultados (perfil
de IA o fallback) y enviar el formulario de lead. Confirmar en la BD que llegó la
fila a `leads` y que hay eventos en `events`.

---

## Actualizar el sistema (nuevos cambios)

```bash
cd /srv/vocacional
git pull
sudo docker compose up -d --build
```

Si algo raro persiste tras el build, reconstruir sin cache:

```bash
sudo docker compose build --no-cache && sudo docker compose up -d
```

## Notas

- **No tocar** el POS, el CNB, el certificado SSL, el modo SSL de Cloudflare ni el
  firewall base.
- El puerto 8083 no debe chocar con otros: verificar con `sudo ss -tlnp | grep 8083`.
- Logs: `sudo docker compose logs -f web`.
- **Postgres / firewall (VERIFICAR, no cambiar salvo que falte):** el contenedor
  llega a la BD por `host.docker.internal` (subred Docker `172.x`). Igual que con el
  POS/CNB, debe existir en `pg_hba.conf` una regla que cubra `172.16.0.0/12` con
  password y que `ufw` permita `172.16.0.0/12 → 5432`. Si faltara, agregar
  `host lead_magnet lead_magnet_app 172.16.0.0/12 scram-sha-256` y
  `sudo systemctl reload postgresql`.
- **IP del visitante:** detrás de Cloudflare + Nginx, el `X-Forwarded-For` que ve la
  app lo pone Nginx. La app solo guarda `sha256(ip + IP_HASH_SALT)`, nunca la IP
  cruda (security.md #6, #20).
- **CSP:** hoy con `'unsafe-inline'`/`'unsafe-eval'` (los exige el runtime de Next).
  Endurecer con nonces vía `proxy.ts` queda como mejora futura (no bloquea el deploy).
