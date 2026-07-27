# syntax=docker/dockerfile:1.7
FROM python:3.12-slim AS base

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /app

RUN addgroup --system app && adduser --system --ingroup app app

COPY backend/pyproject.toml ./pyproject.toml
COPY backend/src ./src

FROM base AS development
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -e ".[dev]"
COPY backend/tests ./tests
USER app
EXPOSE 8000
CMD ["uvicorn", "atx_updates.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]

FROM base AS production
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir .
USER app
EXPOSE 8000
CMD ["uvicorn", "atx_updates.main:app", "--host", "0.0.0.0", "--port", "8000"]
