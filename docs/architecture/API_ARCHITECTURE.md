# PKM CORPORATIONS — API Architecture

All API endpoints follow a consistent typed JSON envelope (`lib/api/response.ts`):
- **Success:** `{ ok: true, data: T }`
- **Failure:** `{ ok: false, error: { code: string, message: string, fieldErrors?: Record<string, string[]> } }`

Input validation uses **Zod v4** (`lib/validation/schemas.ts`).

## Endpoints Implemented (Phase 5)
| Method & Route | Purpose | Validation & Security | Unconfigured Behaviour |
|---|---|---|---|
| `GET /api/health` | Safe app & Supabase connectivity diagnostic | Zero leaked URLs/keys/DB errors | HTTP `200`, `status: "unconfigured"` |
| `GET /api/catalogue/[division]` | Read-only division catalogue endpoint | Validates division slug enum + `search`, `category`, `limit`, `offset` | HTTP `200`, `source: "static-fallback"`, `isDemoFallback: true` |
| `POST /api/enquiries` | Persists validated public/division enquiries | Zod schema, email/phone checks, invisible `website` honeypot spam filter, server-side division slug lookup | HTTP `503`, `code: "SUPABASE_UNCONFIGURED"` (never fakes delivery) |
| `POST /api/quotations` | Persists validated quotation requests + line items | Same Zod + honeypot + server-only admin write boundary | HTTP `503`, `code: "SUPABASE_UNCONFIGURED"` (never fakes delivery) |

## Abuse & Error Hygiene
- Invalid JSON returns HTTP `400` (`INVALID_JSON`).
- Field validation failures return HTTP `400` (`VALIDATION_FAILED`) with structured `fieldErrors`.
- Honeypot triggers return a silent HTTP `200` sink without persisting spam rows.
- Unexpected DB failures return generic HTTP `500` (`PERSISTENCE_FAILED`) without exposing PostgreSQL stack traces or table schemas.
- Future Phase 6/7 additions: rate limiting (e.g., Upstash/edge KV), CAPTCHA/Turnstile if needed, authenticated staff endpoints, and full lead management routes.

> No payment, checkout, webhook, or transaction API endpoints exist.
