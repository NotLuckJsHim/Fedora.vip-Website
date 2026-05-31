# Fedora.vip-Website

Website for [Fedora.vip](https://fedora.vip). Source lives in `fedora-web/` (Vite + React + TypeScript).

## Development

```bash
cd fedora-web
pnpm install
pnpm dev
```

## Build

```bash
cd fedora-web
pnpm build
```

Output is written to `fedora-web/dist/`.

## Deploy (Cloudflare Pages / Netlify)

The site must be **built** before deploy. `dist/` is not in git.

| Setting | Value |
|--------|--------|
| Root / base directory | `fedora-web` |
| Build command | `npm install && npm run build` |
| Output / publish directory | `dist` |

If the publish folder is wrong (repo root or `fedora-web` source), the page stays white and the console shows MIME type errors for module scripts and 404s for `/fedora-logo-nobg.png`.

Netlify uses `netlify.toml` at the repo root.

### Cloudflare Workers (wrangler deploy)

If your build log shows `npx wrangler versions upload`, use these settings:

| Setting | Value |
|--------|--------|
| **Build command** | *(leave empty)* |
| **Deploy command** | `npm run deploy` |

Do **not** use `npx wrangler deploy` alone — `fedora-web/dist` does not exist until `npm run build` runs.

`npm run deploy` = build Vite app, then `wrangler deploy`.

Root `wrangler.jsonc` points at **`fedora-web/dist`** (built files), not `fedora-web` source.

### Cloudflare Pages (fix white screen)

Live site was serving **source** (`/src/main.tsx`) instead of the **built** app. Use one of these:

**Option A — GitHub Action (recommended)**  
GitHub Actions builds on every push to `main` and publishes to branch `cloudflare-deploy`.

In Cloudflare Pages → your project → **Settings** → **Build**:

| Setting | Value |
|--------|--------|
| Production branch | `cloudflare-deploy` |
| Root directory | `/` (leave empty) |
| Build command | *(empty)* |
| Build output directory | `/` |

Turn off or remove any old build command on branch `main` that points at `fedora-web` without building.

**Option B — Build on Cloudflare**  
Production branch: `main`

| Setting | Value |
|--------|--------|
| Root directory | `fedora-web` |
| Build command | `npm ci && npm run build` |
| Build output directory | `dist` |

Or set root to `/` and build command: `npm run build`, output: `fedora-web/dist`.

`fedora-web/public/_routes.json` keeps static assets out of the SPA fallback.
"# Fedora.vip-Website" 
"# Fedora.vip-Website" 
"# Fedora.vip-Website" 
