# Full CMS

A modular content management system:

| Module | Stack | Purpose | Port |
|---|---|---|---|
| `full-cms-be` | Spring Boot 3 / Java 21 | REST API: articles, pages, categories + user management (proxied to Keycloak) | 8082 |
| `full-cms-fe` | React + Vite + TS | Public site: navigation from CMS pages, article listing/detail, sanitized rich-text rendering | 3000 (dev: 5173) |
| `full-cms-fe-admin` | React + Vite + TS | Admin app: content CRUD with a TipTap rich text editor, user management, Keycloak login (PKCE) | 3001 (dev: 5174) |
| `full-cms-keycloak` | Keycloak 26 | Auth server with pre-configured `full-cms` realm | 8080 |
| Postgres 17 | — | Databases `fullcms` (CMS) and `keycloak` | 5432 |

```
 Browser ──► full-cms-fe (3000) ───────► full-cms-be (8082) ──► Postgres
 Browser ──► full-cms-fe-admin (3001) ─┐        │
                 │ login (OIDC/PKCE)   └────────┤ validates JWT,
                 ▼                              ▼ manages users via Admin API
            Keycloak (8080) ◄───────────────────┘
```

## Quick start (Docker)

```bash
docker compose up --build
```

First start takes a few minutes (Maven + npm builds). Then:

- Public site: http://localhost:3000
- Admin app: http://localhost:3001
- Backend API: http://localhost:8082
- Keycloak console: http://localhost:8080 (`kcadmin` / `kcadmin`)

### Default users (realm `full-cms`)

| User | Password | Roles |
|---|---|---|
| `admin` | `admin` | ADMIN, EDITOR — full access incl. user management |
| `editor` | `editor` | EDITOR — content only, no Users section |

Demo content (2 articles, About/Contact pages, 2 categories) is seeded on first
backend start; disable with `SEED_ENABLED=false`.

Article and page bodies are authored in the admin app's rich text editor
(TipTap) and stored as HTML; the public site sanitizes it with DOMPurify
before rendering.

## Roles & security

- `/api/public/**` — no auth (published content only)
- `/api/admin/**` — requires `ADMIN` or `EDITOR` realm role (JWT from Keycloak)
- `/api/admin/users/**` — requires `ADMIN`
- The backend talks to the Keycloak Admin API with the `full-cms-be` service
  account (client credentials), which has `manage-users` on the realm.

## Local development (without Docker for the apps)

Keycloak + Postgres still come from compose:

```bash
docker compose up postgres keycloak
```

**Backend** (Java 21 + Maven):

```bash
cd full-cms-be
mvn spring-boot:run        # http://localhost:8082
```

**Public frontend:**

```bash
cd full-cms-fe
npm install
npm run dev                # http://localhost:5173
```

**Admin frontend:**

```bash
cd full-cms-fe-admin
npm install
npm run dev                # http://localhost:5174
```

Dev origins (5173/5174) are already allowed in CORS and in the Keycloak client's
redirect URIs.

## API overview

Public:

```
GET /api/public/articles?page=&size=&category={slug}
GET /api/public/articles/{slug}
GET /api/public/pages
GET /api/public/pages/{slug}
GET /api/public/categories
```

Admin (Bearer token):

```
GET/POST        /api/admin/articles      GET/PUT/DELETE /api/admin/articles/{id}
GET/POST        /api/admin/pages         GET/PUT/DELETE /api/admin/pages/{id}
GET/POST        /api/admin/categories    PUT/DELETE     /api/admin/categories/{id}
GET             /api/admin/stats
GET/POST        /api/admin/users         GET/PUT/DELETE /api/admin/users/{id}
PUT             /api/admin/users/{id}/password
```

## Configuration

Backend env vars (defaults target local dev; compose overrides for Docker):

| Variable | Default |
|---|---|
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://localhost:5432/fullcms` |
| `KEYCLOAK_ISSUER_URI` | `http://localhost:8080/realms/full-cms` |
| `KEYCLOAK_JWKS_URI` | `.../protocol/openid-connect/certs` |
| `KEYCLOAK_BASE_URL` | `http://localhost:8080` |
| `KEYCLOAK_CLIENT_SECRET` | `full-cms-be-secret` |
| `CORS_ALLOWED_ORIGINS` | localhost 3000/3001/5173/5174 |
| `SEED_ENABLED` | `true` |

Frontend build args: `VITE_API_URL`, `VITE_KEYCLOAK_URL` (admin only).

## Before production

- Change every default secret/password (Keycloak admin, realm users,
  `full-cms-be` client secret, Postgres).
- Put real hostnames into the Keycloak client's redirect URIs / web origins,
  `KEYCLOAK_ISSUER_URI` and `CORS_ALLOWED_ORIGINS`.
- Run Keycloak with `start` (not `start-dev`) behind TLS.
- Switch `spring.jpa.hibernate.ddl-auto` from `update` to validated migrations
  (Flyway/Liquibase).
