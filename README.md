# Math Quest — Home Tuition (Ages 9–15, KSSM)

Interactive math practice app for kids, aligned with the **Malaysian KSSM curriculum** (primary → Form 1).

- Svelte 5 + Vite — fully static, no backend, no accounts
- Age 9–15, KSSM-adaptive topics (arithmetic, fractions, decimals, percent, algebra, word problems, order of operations)
- Local progress (streak / solved / best) saved in the browser's `localStorage`
- Zero external dependencies at runtime — the whole thing is one static bundle

## Run locally

```bash
npm install
npm run dev      # dev server
npm run build    # production build -> dist/
npm run preview  # serve the production build
```

## Host this on your NAS (e.g. Dokploy)

The app is a static SPA. The simplest path is a **Dockerfile → nginx** container:

### Option A — Dokploy (recommended, fits your CF-tunnel setup)

1. Push this folder to a Git remote you control (GitHub, a private GitHub, etc.).
2. In Dokploy: **Create → Service → Application** → pick the repo + branch.
3. Build **Dockerfile**, expose port `80`.
4. In the Dokploy service's domain field, add (e.g.) `maths.nazrul.app` — underneath it already runs nginx on port 80.
5. If your Cloudflare tunnel for the NAS has a wildcard route, it will pick it up automatically; otherwise add a new hostname → `<container>:80` in the tunnel.

### Option B — Plain nginx / nginx-proxy on the NAS

```bash
docker build -t mathquest .
docker run -d --name mathquest -p 3001:80 mathquest
```

Then point your Cloudflare tunnel hostname at `http://<nas-ip>:3001` (or via the tunnel's service-to-container mapping).

### Option C — Any static host / directory

```bash
npm run build
# copy dist/ to wherever your NAS serves static files
# (nginx, Apache, Dokploy static site, filebrowser, Garage, etc.)
```

## Legacy

`legacy-self-contained.html` is the original single-file HTML version, kept for reference.
