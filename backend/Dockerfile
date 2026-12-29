FROM ghcr.io/astral-sh/uv:0.14.0 AS uv
FROM python:3.12-slim

COPY --from=uv /uv /usr/local/bin/uv
WORKDIR /app

COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev

ENV PATH="/app/.venv/bin:$PATH" PYTHONDONTWRITEBYTECODE=1

COPY alembic.ini ./
COPY app ./app
COPY migrations ./migrations
