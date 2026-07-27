.PHONY: setup dev stop logs lint test test-e2e db-up db-down ingest build compose-check

setup:
	docker compose build

dev:
	docker compose up --build

stop:
	docker compose down

logs:
	docker compose logs --follow

lint:
	docker compose run --rm api sh -c "ruff check . && ruff format --check . && mypy src"
	docker compose run --rm web npm run lint

test:
	docker compose run --rm api pytest
	docker compose run --rm web npm test -- --run

test-e2e:
	@echo "Planned: Playwright will be added with the first user journey."

db-up:
	docker compose up -d db

db-down:
	docker compose stop db

ingest:
	docker compose --profile tools run --rm ingestion $(ARGS)

build:
	docker build --target production -f backend/Dockerfile -t atx-updates-api:local .
	docker build --target production -f frontend/Dockerfile -t atx-updates-web:local .

compose-check:
	docker compose config --quiet

