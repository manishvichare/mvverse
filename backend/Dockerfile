# backend/Dockerfile
# Used by ../docker-compose.yml. Not required for local dev without Docker —
# see backend/README.md for the venv + uvicorn workflow.

FROM python:3.12-slim

WORKDIR /app

# System deps needed to build cryptography/psycopg2 wheels on slim images
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt psycopg2-binary

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
