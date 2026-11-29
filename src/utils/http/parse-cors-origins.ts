/**
 * Reads `CORS_ALLOWED_ORIGINS` (comma-separated, e.g. `http://localhost:3001,https://app.example.com`).
 * Empty or unset means no cross-origin browser access.
 */
export const parseCorsOrigins = (raw: string | undefined): string[] =>
  (raw ?? '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter((origin) => origin.length > 0);
