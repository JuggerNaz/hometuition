# Math Quest — Home Tuition (Ages 9–15, KSSM)

Interactive math practice app for kids, aligned with the **Malaysian KSSM curriculum** (primary → Form 1).

- Svelte 5 + Vite — fully static, no backend, no accounts
- Age 9–15, KSSM-adaptive topics (arithmetic, fractions, decimals, percent, algebra, word problems, order of operations)
- Local progress (streak / solved / best) saved in the browser's `localStorage`
- Zero external dependencies at runtime — the whole thing is one static bundle

## Run locally

```bash
npm ci
npm run dev      # dev server
npm run build    # production build -> dist/
npm run preview  # serve the production build
```

## Verify before deploying

1. `npm ci && npm run build` — clean production build (`dist/` with `index.html` + `assets/`).
2. `npm run preview` — the app must load, play a round, and reach the end screen in a real browser (not just `curl` the shell HTML).

## Host this on your NAS (e.g. Dokploy)

The app is a static SPA. The simplest path is a **Dockerfile → nginx** container:

### Option A — Dokploy (recommended, fits your CF-tunnel setup)

1. Push this folder to a Git remote you control (GitHub, a private GitHub, etc.).
2. In Dokploy: **Create → Application** → connect the repo (`JuggerNaz/hometuition`), choose the `main` branch.
3. Build **Dockerfile**, expose port `80`.
4. Set the app **domain** (`tuition.nazrul.app`) — **disable Let's Encrypt** (edge TLS comes from Cloudflare; Let's Encrypt cannot reach a tunnel-only origin).
5. Route the new hostname through the Cloudflare tunnel (Zero Trust → Networks → Tunnels → your tunnel → Add route → `tuition.nazrul.app` → `http://host.docker.internal:80`). Verify `curl -I https://tuition.nazrul.app` → 200, then open the app and run a round.
6. If you add `traefik.yml` overrides on the NAS, note that Dokploy updates can reset `trustForwardedHeaders` — recheck after any update (see the NAS notes file) or you may get HTTPS/HTTP redirect loops.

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
