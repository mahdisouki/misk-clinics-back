#!/bin/sh
set -eu

if [ -z "${DATABASE_URL:-}" ]; then
  echo "DATABASE_URL is not set" >&2
  exit 1
fi

npx prisma db push

if [ "${RUN_SEED:-}" = "true" ]; then
  npx tsx prisma/seed.ts
fi

exec node dist/index.js
