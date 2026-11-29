# Express Server Template — Agent Rules

BEFORE implementing ANY feature, you MUST:
1. Read `.cursor/architecture/README.md`.
2. Search `.cursor/architecture/` for relevant Express ADRs.
3. Follow documented patterns EXACTLY.

## Layout (no `src/domains/`)

| Path | Purpose |
|------|---------|
| **`src/model/{entity}/`** | Table row and write-input types ([008](../architecture/008-domain-models.md)) |
| **`src/data/{table}/`** | **CRUD only** — one folder per database table, one function per file |
| **`src/services/{feature}/`** | Routers, handlers, `processX()` business logic (only when it exists) |
| **`src/services/middleware`**, **`health`**, **`server`** | Cross-cutting (shipped in starter) |
| **`src/utils/{feature}/`** | Pure helpers used 2+ times |

**Never** add `src/domains/`. Business logic that uses CRUD belongs in **`src/services`**, not in `src/data`.

## Services (HTTP + business logic)

- ALWAYS organize API features in `src/services/{feature}/` with `router.ts`, `routes/`, optional `config.ts` and `types.ts`.
- MUST use router factory pattern: `createXRouter(): Router`; NEVER export a router instance directly.
- ALWAYS keep routers thin: route definitions only, no business logic.
- ALWAYS keep handlers in `src/services/{feature}/routes/` with one handler per file.
- Create `processX()` files in the same `src/services/{feature}/` folder ONLY when an operation has logic beyond plain CRUD (multi-step writes, cross-table rules, derived values, external or AI calls). NEVER create pass-through `processX()` functions that just forward to a data function.
- MUST use `type` and NEVER use `interface`.

## Handlers

- MUST follow: (1) log `📥`, (2) get managed client (null → `500`), (3) validate params, query and body (bad → `400`), (4) call the `src/data/{table}/` function for plain CRUD, or `processX()` only when one exists for real business logic, (5) respond `200` with data, or `404` when get/update/delete finds no row. One try/catch around the whole body logs `❌` and answers `500`.
- NEVER inline business logic or database queries in handlers.
- MUST add JSDoc on router factories, handlers, and `processX()` functions.
- MUST return `{ success: false, error }` with `500` on server errors; `200` / `400` / `404` per ADR 006.

## SQL

- NEVER `CREATE FUNCTION`, `CREATE TRIGGER`, or stored procedures. Tables, indexes, grants, RLS, and `CHECK` only ([010](../architecture/010-no-sql-functions.md)).
- MUST set `updated_at` in data-layer CRUD, not in the database.

## Data layer (`src/data/{table}/`)

- MUST place **only** database CRUD in `src/data/{table}/` — **one folder per table**.
- MUST keep **one CRUD function per file** with JSDoc.
- MUST NOT put model types in `src/data/` — use `src/model/{entity}/`.
- MUST NOT put business rules, HTTP, or orchestration in `src/data/`.
- NEVER inline queries in handlers or `processX()` — call data functions instead.

## Managed clients & edge

- MUST use `getManagedSupabaseClient()` / `getManagedAnthropicClient()` / `getManagedStripeClient()` when added; NEVER `createClient()` or `new Stripe()` in handlers, services, or data code.
- MUST initialize managed clients once at startup; null-check before use → `500`.
- Supabase edge functions MUST ONLY call Railway endpoints.

## Security ([015](../architecture/015-security-baseline.md))

- MUST bind `127.0.0.1` by default; MUST NOT use open `cors()` (allowlist via `CORS_ALLOWED_ORIGINS`).
- MUST protect secret-gated routes with `createRequireSecretMiddleware`; NEVER let a missing secret mean "open"; NEVER compare secrets with `===`/`!==`.
- NEVER return `err.message` to callers; NEVER put keys in `NEXT_PUBLIC_*`.

## Logging

Use emoji prefixes: `🚀` `✅` `❌` `📥` `📤` `🤖` `💾`

## Quick reference

- [001 – File & service organization](../architecture/001-file-and-service-organization.md)
- [002 – Router factory & handler pattern](../architecture/002-router-factory-and-handler-pattern.md)
- [003 – Data layer CRUD boundaries](../architecture/003-data-layer-crud-boundaries.md)
- [004 – Managed clients & startup init](../architecture/004-managed-clients-and-startup-init.md)
- [005 – Edge functions Railway-only](../architecture/005-edge-functions-railway-only.md)
- [006 – Logging & error response standards](../architecture/006-logging-and-error-response-standards.md)
- [007 – Starter template layout](../architecture/007-starter-template-layout.md)
- [008 – Domain models](../architecture/008-domain-models.md)
- [009 – Stripe Checkout one-time payment](../architecture/009-stripe-checkout-one-time-payment.md)
- [010 – No SQL functions](../architecture/010-no-sql-functions.md)
- [015 – Security baseline](../architecture/015-security-baseline.md)
