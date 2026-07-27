# Austin Municipal Updates Assistant

An evidence-first assistant for exploring Austin City Council updates. Read
`BUSINESS_OVERVIEW.md` and `PROJECT_PLAN.md` before contributing.

## Local development

Docker Compose is the supported local-development path. It runs PostgreSQL 16
with pgvector, the FastAPI service, and the Next.js web application using the
same production-oriented images that deployment builds extend.

```bash
cp .env.example .env
docker compose up --build
```

Open:

- Web: <http://localhost:3000>
- API documentation: <http://localhost:8000/docs>
- API liveness: <http://localhost:8000/api/v1/health/live>

Stop services without deleting the database volume:

```bash
docker compose down
```

Delete local volumes only when intentionally resetting local data:

```bash
docker compose down --volumes
```

## Validation

```bash
docker compose config --quiet
docker compose run --rm api pytest
docker compose run --rm web npm test -- --run
```

The root `Makefile` provides equivalent convenience targets on systems with
`make`. Docker Compose commands remain the portable source of truth.

## Container contract

- `backend/Dockerfile` produces `development` and `production` targets.
- The production backend image is shared by the API and ingestion entrypoints.
- `frontend/Dockerfile` produces development, build, and production targets.
- Local source mounts and hot reload exist only in `compose.yaml`.
- AWS deployments must build immutable production targets from a Git commit;
  production must never use bind mounts or development servers.

Cloud deployment, ingestion, migrations, and evaluation commands remain planned
until their milestones are implemented. See `PROJECT_PLAN.md` for current status.

