#!/bin/sh
set -e

if [ "${RUN_MIGRATIONS:-0}" = "1" ]; then
    echo "Running Django migrations..."
    python manage.py migrate --noinput
fi

if [ "${RUN_SEED:-0}" = "1" ]; then
    echo "Seeding sample test data..."
    python manage.py seed_data
fi

PORT="${BACKEND_PORT:-8000}"
WORKERS="${GUNICORN_WORKERS:-2}"
THREADS="${GUNICORN_THREADS:-4}"
echo "Starting Gunicorn on 0.0.0.0:${PORT} (workers=${WORKERS}, threads=${THREADS})..."
exec gunicorn config.wsgi:application \
    --bind "0.0.0.0:${PORT}" \
    --worker-class gthread \
    --workers "${WORKERS}" \
    --threads "${THREADS}"
