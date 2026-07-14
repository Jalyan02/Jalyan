# Jalyan Credit Intelligence Dashboard

A bank-agent dashboard that turns Jalyan's inland-fisheries farmer data (BMP practices, the Hisab financial ledger, and app-usage behavior) into an explainable, confidence-scored repayment view — built for **IDBI Innovate 2026**.

See [PLAN.md](PLAN.md) for the full design/architecture writeup and data model, [DOCUMENTATION.md](DOCUMENTATION.md) for what every number on the dashboard means and where it comes from, and [PRD_DEPLOY.md](PRD_DEPLOY.md) for production EC2 deployment. This README is just "how do I run it locally."

## Architecture

```
frontend/   React + Vite + TS + Tailwind v4, Firebase Auth (Google SSO), TanStack Query, Recharts, Framer Motion
backend/    FastAPI + firebase-admin, reads Firestore server-side, computes the Repayment Confidence Score
```

The frontend never talks to Firestore directly — it calls the FastAPI backend, which verifies the caller's Firebase ID token, checks them against an agent allow-list, and reads Firestore with a service-account key.

## Prerequisites

- Node.js 20+ and npm
- Python 3.12 (the setup below uses [`uv`](https://docs.astral.sh/uv/) to provision it automatically — install `uv` if you don't have it)
- A copy of the **`Jalyan Firebase Admin SDK.json`** service-account key, placed in the repo root (git-ignored, ask a teammate for it)

## Backend setup

Dependencies are managed with [`uv`](https://docs.astral.sh/uv/) via `pyproject.toml` + `uv.lock` — no manual venv activation needed, `uv run` handles it.

```bash
cd backend
uv sync                # creates .venv and installs exact locked deps (Python 3.12)

cp .env.example .env
# edit .env: add your email to ALLOWED_AGENT_EMAILS (comma-separated)

uv run uvicorn app.main:app --port 8000 --reload
```

Health check: `curl http://localhost:8000/api/health`

If you prefer an activated shell instead of prefixing every command with `uv run`: `source .venv/bin/activate` after `uv sync`, then run `uvicorn app.main:app --port 8000 --reload` directly. **This activation step is required if you run uvicorn without `uv run`** — otherwise your shell falls back to whatever Python/uvicorn is on your global `PATH`, which won't have the project's dependencies installed.

### Backend env vars (`backend/.env`)

| Var | Meaning |
|---|---|
| `FIREBASE_SA_PATH` | Path to the service-account JSON key (default: `../Jalyan Firebase Admin SDK.json`) |
| `FIREBASE_PROJECT_ID` | `jalyan` |
| `ALLOWED_AGENT_EMAILS` | Comma-separated emails allowed to use the dashboard |
| `ALLOWED_AGENT_DOMAINS` | Optional comma-separated domains (whole-domain access) |
| `ENABLE_SYNTHETIC` | Reserved — synthetic farmer cohort is not wired up yet |
| `CORS_ORIGINS` | Frontend origin(s), default `http://localhost:5173` |

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env   # default VITE_API_BASE=http://localhost:8000 is usually fine
npm run dev
```

Open http://localhost:5173 and sign in with an account that's in `ALLOWED_AGENT_EMAILS`.

## Docker

Both services are containerized — backend as a `uv`-managed Python image, frontend as a static Vite build served by nginx (with SPA fallback routing built in) — plus [Dozzle](https://dozzle.dev) for live container-log viewing. Verified working end-to-end against live Firestore.

For a production EC2 deployment (separate compose file, images pulled from a registry, password-protected log viewer), see **[PRD_DEPLOY.md](PRD_DEPLOY.md)**. This section covers local Docker use only.

### Prerequisites

- Docker Desktop (or any Docker Engine + Compose v2) running
- The `backend/.env` file set up (see [Backend setup](#backend-setup) above) — Compose reads it directly
- The **`Jalyan Firebase Admin SDK.json`** key present in the repo root (same requirement as local dev)

### Quick start (both services via Compose)

```bash
docker compose build
docker compose up -d
```

- Frontend: http://localhost:8080
- Backend: http://localhost:8000 (`/api/health`)
- Container logs (Dozzle, no auth in dev): http://localhost:8080/health

Stop everything: `docker compose down`. Rebuild after code changes: `docker compose up -d --build`.

`docker-compose.yml` at the repo root wires the three together:

| What | Detail |
|---|---|
| Backend env vars | Loaded from `backend/.env` via `env_file`, with `FIREBASE_SA_PATH` and `CORS_ORIGINS` overridden for the container (see below) |
| Service-account key | Host file mounted read-only into the backend container at `/run/secrets/firebase-sa.json` — **never baked into the image** |
| Frontend → backend URL | Baked in at **build time** via the `VITE_API_BASE` build arg (Vite env vars are compile-time, not runtime) |
| Dozzle | Reverse-proxied by the frontend's nginx at `/health` (`DOZZLE_BASE=/health`). Actions (start/stop/restart/remove) and an in-browser shell are enabled, so the Docker socket is mounted **read-write** — Dozzle has real control over this host's containers, not just log access. No auth locally — the production compose file adds a password (see PRD_DEPLOY.md) |
| Ports | Backend `8000:8000`, frontend `8080:80` (Dozzle has no host port — only reachable via the nginx proxy) |

**Two gotchas that will silently break things if you change the ports/domains:**

1. `VITE_API_BASE` (frontend build arg) must be a URL **the user's browser** can reach — not a Docker-network hostname like `http://backend:8000`. The browser runs outside the Docker network, so it needs the same `http://localhost:8000` (or whatever host/port you've actually mapped) that you'd use from a browser tab.
2. `CORS_ORIGINS` (backend env override) must match the origin the frontend is actually served from (`http://localhost:8080` by default). If you remap the frontend's host port, update both this and `VITE_API_BASE`'s default expectations together.

If you deploy the two containers to different hosts/domains, override both: `docker compose build --build-arg VITE_API_BASE=https://api.yourdomain.com frontend`, and set `CORS_ORIGINS` to the frontend's real origin.

### Building/running a single service

Still via Compose — just name the service. Simpler than raw `docker build`/`docker run` since Compose already knows the env vars, volumes, and build args from `docker-compose.yml`.

```bash
docker compose build backend        # or: frontend, dozzle
docker compose up -d backend        # starts just that one (and anything it depends_on)
docker compose logs -f backend      # follow its logs
```

To override something for a one-off build (e.g. a different `VITE_API_BASE`), pass `--build-arg`:

```bash
docker compose build --build-arg VITE_API_BASE=https://api.yourdomain.com frontend
```

### Notes

- This is a straightforward dev/demo container setup (single uvicorn worker, no HTTPS termination, no orchestration) — fine for a hackathon demo or local testing, not hardened for production traffic.
- Both Dockerfiles use multi-stage builds and BuildKit cache mounts (`# syntax=docker/dockerfile:1`) for fast rebuilds — dependencies are installed in a separate cached layer from application code.
- If `docker build`/`npm ci` ever fails with a "lock file out of sync" error, regenerate it: `cd frontend && rm -rf node_modules package-lock.json && npm install`.

## Adding a new bank agent

1. Add their email to `ALLOWED_AGENT_EMAILS` in `backend/.env` (comma-separated).
2. Restart the backend (env vars aren't hot-reloaded).
3. They sign in with **Sign in with Google** using that email — no separate account creation needed, since Firebase Auth itself has no allow-list; the backend enforces it on every request.

Google Sign-In must be enabled as a provider on the `jalyan` Firebase project (Console → Authentication → Sign-in method → Google). It already is — if it ever gets disabled, re-enabling regenerates an OAuth client and Firebase will offer to sync updated config into the connected iOS/Android apps. **You can skip that** — this dashboard only uses the web SDK config, which is unaffected either way.

## Project structure

```
docker-compose.yml       Local dev: builds images, no auth on Dozzle (see Docker section)
docker-compose.prod.yml  Production/EC2: pulls images from a registry, auth-gated Dozzle (see PRD_DEPLOY.md)
backend/Dockerfile        uv-managed multi-stage Python image
frontend/Dockerfile       Multi-stage: Vite build → nginx (SPA fallback + /api and /health proxying)
frontend/nginx.conf        Single entry point: serves the SPA, proxies /api/* to backend, /health to Dozzle

backend/app/
  main.py              FastAPI app, CORS, router mount
  auth.py              Firebase ID token verification + agent allow-list
  firestore_client.py  firebase-admin init
  config.py            Env settings
  data/
    loader.py          Normalizes Firestore users + subcollections into flat farmer records
    cache.py            In-memory 5-minute TTL cache over the full farmer list
  scoring/
    engine.py           Repayment Confidence Score — transparent, rule-based (BMP 45% / Financial 30% / Behavioral 25%)
    weights.py           Tunable weights/thresholds
  routers/
    farmers.py           /api/farmers, /api/farmers/{uid}, /api/farmers/{uid}/hisab
    analytics.py         /api/analytics/overview, /api/analytics/fpc

frontend/src/
  lib/                  firebase.ts, auth.tsx (AuthProvider), api.ts (fetch wrapper), utils.ts
  hooks/queries.ts       TanStack Query hooks per backend endpoint
  components/
    ui/                  Design-system primitives (GlassPanel, KpiCard, ConfidenceGauge, Badge, Tabs, …)
    layout/               Sidebar, Topbar, AppShell, RouteGuard
    charts/               Recharts components, themed dark
    farmer/                Farmer-profile tab components (Risk/BMP/Ledger/Behavioral)
  pages/                 Login, Overview, Directory, FarmerProfile, FpcCohorts, DataProvenance
```

## Notes

- The Repayment Confidence Score is a transparent rule-based engine (not ML) — every driver behind a score is traceable to a named Firestore field. See `backend/app/scoring/engine.py` and the in-app **Data Provenance** page.
- There is no prediction / new-applicant entry screen by design — this dashboard is read-only analytics over existing farmers.
- The farmer count is live from Firestore (120+ as of writing) and will keep growing — it isn't pinned to the 51-farmer snapshot in the original static report.
