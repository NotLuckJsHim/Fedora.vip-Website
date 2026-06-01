# Security — Fedora.vip

## SQL injection

- **Supabase / Postgres**: The site uses the Supabase JS client with parameterized queries. User input is never concatenated into raw SQL from the browser.
- **Database constraints**: `supabase/schema.sql` and `supabase/security.sql` add `CHECK` constraints on `profiles` (username format, lengths, HTTPS-only avatar URLs).
- **Row Level Security (RLS)**: Profiles and avatars are scoped with `auth.uid()`. Users can only update their own row.

Run `supabase/security.sql` on existing projects after `schema.sql`.

## API abuse

### `/api/orders` (Cloudflare Worker)

| Control | Detail |
|--------|--------|
| Auth | Valid Supabase JWT required; malformed tokens rejected |
| Methods | `GET` only; other methods → `405` |
| Routes | Unknown `/api/*` → `404` |
| Email | Validated before calling Komerza; passed via `URLSearchParams` (encoded) |
| Store ID | Must be a UUID from env (not user-controlled) |
| Rate limit | **30 req/min per IP**, **12 req/min per account** when KV is bound |
| Response | Upstream errors are generic (no Komerza internals leaked) |
| CORS | Allowlist: `fedora.vip`, `www.fedora.vip`, local dev origins |
| Output cap | Max 100 orders; string fields truncated |

### Optional KV rate limiting

```bash
npx wrangler kv namespace create RATE_LIMIT
```

Add to `wrangler.jsonc`:

```jsonc
"kv_namespaces": [{ "binding": "RATE_LIMIT", "id": "<your-namespace-id>" }]
```

Without KV, rely on [Cloudflare Rate Limiting](https://developers.cloudflare.com/waf/rate-limiting-rules/) in the dashboard for `/api/*`.

### Client

- Orders fetch: 2s minimum interval between calls, 15s timeout, `credentials: 'same-origin'`
- Auth/profile: validation in `fedora-web/src/lib/validation.ts` before Supabase calls

## Browser security headers

The Worker adds headers on **all** responses (HTML, assets, API):

- `Content-Security-Policy` (allows Supabase, Komerza checkout, Google Fonts, Discord)
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`

## Secrets

| Secret | Where |
|--------|--------|
| `KOMERZA_API_KEY` | Worker only — never `VITE_*` |
| `SUPABASE_ANON_KEY` | Browser + Worker (anon key is public by design; RLS protects data) |
| Service role key | **Do not** put in the frontend or commit to git |

## Supabase dashboard

Recommended:

1. **Authentication** → enable email confirmation for production
2. **Authentication** → rate limits / CAPTCHA if abuse appears
3. **API** → restrict custom SMTP / redirect URLs to your domains only
4. Rotate keys if they were ever pasted in chat or committed

## Reporting

If you find a vulnerability, contact the site owner via Discord (see site footer) with steps to reproduce — do not post exploit details publicly.
