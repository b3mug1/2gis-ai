# QalaMap — Instructions for AI Agents

These instructions apply to the whole repository. Read the nearest `AGENTS.md` before editing a subproject. Follow the user's current request and established repository behavior; do not assume that an old README, generated file, or training data describes the installed application accurately.

## 1. Product and working principles

QalaMap is a consumer local-discovery product, initially focused on Astana, Kazakhstan. It combines natural-language search, AI recommendations, real 2GIS place data, map exploration, route actions, history, favorites, and user accounts.

- Keep the experience clear, fast, accessible, mobile-friendly, and visually consistent with the QalaMap brand.
- Preserve working routes, authentication, API contracts, data models, search behavior, map behavior, and user data unless the user explicitly asks to change them.
- Never invent businesses, ratings, reviews, prices, working hours, popularity counts, or analytics. Render optional fields only when they exist in the real response.
- Distinguish AI-generated reasoning from factual 2GIS information.
- Prefer small, focused changes that fit the existing architecture. Avoid unnecessary dependencies and unrelated refactors.
- Communicate with the user in Russian. Write code, comments, and technical documentation in English.

## 2. Repository map and architecture

This is a full-stack monorepo.

### Backend

- `src/cityguide_backend/main.py` — FastAPI app creation, middleware, lifespan, and router registration.
- `src/cityguide_backend/api/routes/` — HTTP endpoints and request/response wiring.
- `src/cityguide_backend/application/services/` — search, authentication, favorites, statistics, and other application behavior.
- `src/cityguide_backend/application/schemas.py` — Pydantic API schemas.
- `src/cityguide_backend/domain/` — entities and repository/service ports.
- `src/cityguide_backend/infrastructure/repositories.py` and `infrastructure/db/` — SQLAlchemy persistence.
- `src/cityguide_backend/infrastructure/external/` — the TokenHarbor AI adapter and 2GIS client.
- `src/cityguide_backend/core/config.py` — Pydantic settings. Environment variables override defaults.
- `alembic/` — database schema migrations. Every schema change needs a migration.

### Frontend

- `2gis-frontend/` — React 19, TypeScript, and Vite 8 SPA. It is not a Next.js application; `package.json` and `vite.config.ts` are authoritative if other docs say otherwise.
- `2gis-frontend/src/router.tsx` — route definitions. Main pages include `/`, `/chat`, `/history`, `/favorites`, `/profile`, `/settings`, and `/admin`; auth pages include `/login`, `/register`, and OAuth callbacks.
- `2gis-frontend/src/pages/` — route-level UI.
- `2gis-frontend/src/components/` — shared UI, chat/search, map, auth, and comparison components.
- `2gis-frontend/src/services/` — typed API calls.
- `2gis-frontend/src/types/api.ts` — frontend API models. Keep these aligned with backend schemas.
- `2gis-frontend/src/lib/api.ts` — Axios client, bearer-token handling, and refresh flow.
- `2gis-frontend/src/features/auth/AuthContext.tsx` — current user session and login/register/OAuth flows.
- `2gis-frontend/src/context/` — theme and `ru`/`en`/`kz` localization.
- `2gis-frontend/src/components/map/MapView.tsx` and `MapModal.tsx` — 2GIS map, marker selection, and route actions.
- `2gis-frontend/public/` — static assets. `qalamap-logo-v2.svg` is the current cache-versioned logo; `qalamap-auth-preview.html` is a standalone design preview, not the production React login flow.

`2gis-frontend/AGENTS.md` contains product-specific frontend guidance and generated Next.js boilerplate. Follow its QalaMap product/design guidance, but do not apply Next.js instructions to the current Vite app.

### Runtime and deployment

- `docker-compose.yml` — local full-stack environment; frontend is exposed on port `7000`, API on `8001`, PostgreSQL on `5433`, and Redis on `6380` by default.
- `docker-compose.prod.yml` — production Compose services and persistent database/cache volumes.
- `Caddyfile` — TLS reverse proxy and `/api/*` routing.
- `Dockerfile` — backend image; `2gis-frontend/Dockerfile` — multi-stage Vite build and Nginx runtime.
- `.github/workflows/ci.yml` — CI and production deploy workflow.
- `.github/deploy/` — restricted EC2 deployment receiver and deploy command.
- `docs/deployment.md` — deployment setup and operational notes.

The repository root README contains some legacy framework wording. Verify stack details from the installed project files and CI rather than copying stale claims.

## 3. API and data-flow rules

- Preserve endpoint paths, HTTP methods, request/response formats, and validation contracts unless the user authorizes a coordinated API change.
- Backend route handlers belong in `api/routes`; domain/business logic belongs in application services; persistence belongs behind existing repositories/ports.
- Keep frontend HTTP access in the existing API client/services. Do not call backend endpoints ad hoc from presentational components when a service already exists.
- Search, popular-place discovery, suggestions, comparison, history, favorites, statistics, authentication, and 2GIS behavior already have implementations. Extend those flows rather than replacing them with mock data.
- Validate untrusted input at the API boundary and escape or sanitize external data before placing it in HTML or URLs.
- Do not expose provider credentials, JWT secrets, OAuth secrets, database URLs, or production environment values in source, client bundles, logs, or assistant output.

### API keys and environment variables

- Root `.env` is local/runtime configuration and must never be committed, copied into a deployment archive, printed, or included in logs.
- `.env.example` files may document variable names and safe placeholders only.
- Treat every `VITE_*` variable as public: Vite embeds it in client assets. Never put a private backend secret in a `VITE_*` variable. Browser-required map keys must be restricted at the provider to the intended origins and APIs.
- Keep TokenHarbor, 2GIS catalog, database, Redis, JWT, and OAuth secrets server-side.
- TokenHarbor is QalaMap's only AI provider. Its model is `deepseek-v4.1-flash:free`; keep the key in server environment configuration.

### Authentication

- Preserve the existing React email login/register, Google/GitHub OAuth, callback routes, refresh-token flow, and session behavior.
- Do not claim Apple sign-in is implemented unless a backend/provider integration exists.
- Do not store passwords, OAuth client secrets, or extra access tokens in `localStorage`. Use the established token client/session code.
- The standalone HTML auth preview is a design prototype: it intentionally reports that providers/backend are not connected and must not be used as a substitute for the real app auth flow.

### 2GIS maps

- Preserve the current 2GIS Maps JS loader, map lifecycle, coordinate order, selected-place synchronization, popup escaping, and `MapModal` route building.
- Avoid unnecessary map reinitialization. When changing the map/list layout, preserve marker-to-result and result-to-marker selection.
- Do not fabricate routes, transit stops, distances, or place details. Keep map controls usable on touch devices and ensure map size is valid after responsive layout changes.

## 4. QalaMap design and frontend conventions

- Use the shared `BrandMark` and current `/qalamap-logo-v2.svg` asset. If replacing the logo, use a new versioned filename and update `BrandMark`, the main favicon, the standalone auth preview, and the deploy health check together; Cloudflare may retain the previous asset at the old URL.
- Reuse the existing CSS tokens in `2gis-frontend/src/globals.css`, shared UI primitives, Lucide icons, typography, and spacing patterns. Keep light and dark themes supported.
- Keep interfaces responsive from narrow mobile widths through desktop. Use semantic elements, visible keyboard focus, accessible labels, adequate contrast, and reduced-motion behavior.
- Preserve loading, empty, error, retry, and authentication-required states. Avoid blank or misleading states while requests are running.
- Keep the auth preview self-contained in one HTML file when editing it; do not add a framework or fake a successful login.
- Avoid new generic dashboard cards, decorative gradients outside the established brand mark, excessive animation, and placeholder controls that look functional but are not.

## 5. Validation commands

Run checks relevant to the change and report exact failures. Do not claim a check passed unless it completed successfully.

Backend, from the repository root:

```bash
uv sync --all-extras --dev
uv run ruff format --check
uv run ruff check
uv run pytest
```

Frontend, from `2gis-frontend/`:

```bash
npm ci
npm run build
npm run lint
```

There is currently no standalone frontend test script. CI runs backend formatting, lint, tests, and a frontend production build. For a standalone HTML preview, validate its embedded JavaScript syntax and verify the asset is included in the production build.

If the local `.venv` points to a missing Python executable, do not blindly replace the environment. Use an isolated temporary `UV_PROJECT_ENVIRONMENT` with a supported Python version for local checks, and leave project dependencies/lockfiles unchanged unless the task requires it.

## 6. Production deployment and GitHub Actions

- Pushes to `master` are production releases: after CI passes, `.github/workflows/ci.yml` automatically archives and deploys that exact commit to AWS, rebuilds the API/frontend Compose services, and checks the public health endpoint and logo asset.
- Pull requests run CI only; they do not deploy.
- Deploy completed project changes to AWS EC2 by default, unless the user requests a local change or a different branch. Commit the intended changes, push to `master`, and monitor the existing deployment workflow through completion.
- Ask for explicit authorization before changing GitHub secrets or variables, changing EC2 deployment access, or performing a manual production deployment outside the normal workflow.
- The workflow requires the repository Actions secret `QALAMAP_DEPLOY_KEY` and variable `QALAMAP_DEPLOY_KNOWN_HOST`. Never print or expose the secret value.
- The EC2 key is restricted to the root-owned `/usr/local/sbin/qalamap-deploy` receiver. It accepts a Git archive over stdin, rejects unsafe paths and environment files, and invokes the deploy command from the checked-out release.
- The deployment archive must not contain `.env`, `.env.local`, credentials, `.git`, local virtual environments, or build caches. Preserve the server's `.env`, PostgreSQL/Redis volumes, and Caddy data.
- Deployment runs Alembic migrations when the API container starts. Review migration compatibility and data impact before adding migrations; never run destructive database commands without explicit approval.
- After a deploy, verify GitHub Actions completed successfully, the public `/api/health` endpoint returns `status: ok`, the app/favicon assets return HTTP 200, and expected containers are running.

## 7. Change workflow

For substantial work:

1. Inspect relevant source, types, tests, package versions, and local instructions.
2. Identify existing behavior and integration points that must remain intact.
3. Make the smallest maintainable implementation that satisfies the request.
4. Run focused checks, then broader relevant checks when practical.
5. Review `git diff` and `git status`; do not stage unrelated user changes or secrets.
6. Summarize the implementation, validation results, deployment status if applicable, and known limitations.
