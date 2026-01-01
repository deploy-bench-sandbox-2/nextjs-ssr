# nextjs-ssr

A members app built with the Next.js App Router and TypeScript. Visitors register with an email and a password, log in, see a `/dashboard` page rendered on the server, and log out.

Passwords are hashed with scrypt from `node:crypto`. Sessions are stored in Postgres. The session cookie holds a random session id and its HMAC-SHA256 signature, keyed with `SESSION_SECRET`. The cookie gets the `Secure` flag when the request has `X-Forwarded-Proto: https`.

SQL migrations are in `migrations/`. `npm run migrate` applies the pending ones and records them in a `schema_migrations` table. The web process never migrates on start.

Pages: `/`, `/register`, `/login`, `/dashboard`.

Endpoints:

- `POST /api/register`, `POST /api/login`, `POST /api/logout`: the form handlers.
- `GET /health` (same handler as `GET /api/health`): returns `{"app":"nextjs-ssr","status":"ok"|"fail","checks":{...},"nonce":"..."}`. The checks are `database`, `migrations`, `secrets`, and `nonce` when `?nonce=` is given. The nonce (1-64 characters of `A-Za-z0-9_-`) is written to the `health_probe` table, read back and echoed; any other value gets a 400. The status is 200 when every check passes and 503 otherwise.

Environment variables:

- `DATABASE_URL`: Postgres connection string, `postgres://user:pass@host:port/db`. No default.
- `SESSION_SECRET`: key for signing session cookies, at least 32 characters. No default.
- `PORT`: listening port. Default `8080`, bound to `0.0.0.0`.
