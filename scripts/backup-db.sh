#!/usr/bin/env bash
set -euo pipefail

# Backup schema `budny` from Neon budny_db using direct (non-pooled) connection.
# Usage: ./scripts/backup-db.sh [output_dir]

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT_DIR="${1:-$ROOT_DIR/backups}"
mkdir -p "$OUT_DIR"

if [[ -f "$ROOT_DIR/.env.local" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env.local"
  set +a
fi

DIRECT_URL="${DATABASE_URL_UNPOOLED:-${DATABASE_URL:-}}"
if [[ -z "$DIRECT_URL" ]]; then
  echo "Error: Set DATABASE_URL_UNPOOLED or DATABASE_URL (in .env.local or env)." >&2
  exit 1
fi

# Strip Neon -pooler suffix so pg_dump uses a direct connection
DIRECT_URL="${DIRECT_URL/-pooler./.}"

if ! command -v pg_dump >/dev/null 2>&1; then
  echo "Error: pg_dump not found. Install PostgreSQL client tools (e.g. brew install libpq)." >&2
  exit 1
fi

STAMP="$(date +%Y%m%d_%H%M%S)"
DUMP_FILE="$OUT_DIR/budny_${STAMP}.dump"

echo "Backing up budny schema -> $DUMP_FILE"
pg_dump "$DIRECT_URL" \
  --format=custom \
  --compress=9 \
  --schema=budny \
  --no-owner \
  --no-acl \
  --file="$DUMP_FILE"

echo "Backup complete: $DUMP_FILE ($(du -h "$DUMP_FILE" | cut -f1))"
echo "Tip (optional encrypt): openssl enc -aes-256-cbc -pbkdf2 -salt -in \"$DUMP_FILE\" -out \"${DUMP_FILE}.enc\""
