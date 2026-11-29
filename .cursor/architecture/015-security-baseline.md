# 015 - Security baseline

## Status

Accepted

## Context

A security audit (Nov 2026) of every project built from these templates found the same gaps repeated: APIs listening on all network interfaces with no auth, `cors()` open to every site, optional secrets that let everything through when unset, secrets compared with `!==`, raw error messages returned to callers, and API keys shipped to the browser through `NEXT_PUBLIC_*`. The starter now ships the fixes so new projects start safe.

## Decision

### 1) Bind to loopback

- The API listens on `API_BIND_HOST`, default `127.0.0.1`. The project dispatcher proxies to it (ADR 011).
- Use `0.0.0.0` only when another device must call this API directly, and only together with an auth check (section 3).

### 2) CORS allowlist, not `cors()`

- `setupEarlyMiddleware` allows only the origins in `CORS_ALLOWED_ORIGINS` (comma-separated). Empty means no browser on another origin can call the API.
- Requests with no `Origin` header (server-to-server, curl, the dispatcher) are unaffected. CORS is a browser rule, **not authentication**: it stops other websites from using a visitor's browser against this API, nothing more.
- Storage servers have no CORS at all; only servers call them.

### 3) Shared secrets fail closed and compare in constant time

- Protect routes with `createRequireSecretMiddleware({ envName, headerName })` from `src/services/security`.
  - Env var unset → `500` for every request (never "open because unset").
  - Missing or wrong secret → `401`.
- Compare secrets only with `safeEqualSecret` (`src/utils/http`), never `===` / `!==`.
- ❌ Never write "when configured" middleware that calls `next()` when the secret is missing. For local dev, set the secret in `.env`.

### 4) Limits and headers

- JSON and form bodies are capped by `JSON_BODY_LIMIT` (default `100kb`); too large → `413`, bad JSON → `400`.
- `helmet()` sets standard security headers; `x-powered-by` is disabled.
- Rate limiting lives in the dispatcher (per-IP proxy limits). An API reachable without the dispatcher adds `express-rate-limit` on its public routes.

### 5) Errors never leak internals

- Log the full error with `❌`; respond `{ success: false, error: 'Internal server error' }`. Never send `err.message`, stack traces or SQL errors to the caller (ADR 006).

### 6) No secrets in the browser

- Anything named `NEXT_PUBLIC_*` ships in the JavaScript bundle. Never put API keys or shared secrets there.
- When a web app needs a key to call an API, the browser calls a Next.js route handler, and the handler adds the key from a server-only env var.

## Related

- [006 - Logging & error response standards](./006-logging-and-error-response-standards.md)
- [011 - Project dispatcher role](./011-project-dispatcher-role.md)
- [013 - Dispatcher secrets per hop](./013-dispatcher-secrets-per-hop.md)
