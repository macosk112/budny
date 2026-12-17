#!/usr/bin/env bash
set -euo pipefail

# Restore a custom-format pg_dump file into a target Neon branch/database.
# Usage: ./scripts/restore-db.sh <path/to/budny_YYYYMMDD_HHMMSS.dump> [target_direct_url]
# Recommended: Restore into a Neon test branch first before touching production!

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <dump_file> [target_direct_url]" >&2
  exit 1
fi

DUMP_FILE="$1"
if [[ ! -f "$DUMP_FILE" ]]; then
  echo "Error: File not found: $DUMP_FILE" >&2
  exit 1
fi

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [[ -f "$ROOT_DIR/.env.local" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env.local"
  set +a
fi

TARGET_URL="${2:-${DATABASE_URL_UNPOOLED:-${DATABASE_URL:-}}}"
if [[ -z "$TARGET_URL" ]]; then
  echo "Error: Provide target_direct_url or set DATABASE_URL_UNPOOLED / DATABASE_URL." >&2
  exit 1
fi

TARGET_URL="${TARGET_URL/-pooler./.}"

if ! command -v pg_restore >/dev/null 2>&1; then
  echo "Error: pg_restore not found. Install PostgreSQL client tools (e.g. brew install libpq)." >&2
  exit 1
fi

echo "Restoring $DUMP_FILE into target database..."
pg_restore \
  --dbname="$TARGET_URL" \
  --clean \
  --if-exists \
  --no-owner \
  --no-acl \
  "$DUMP_FILE"

echo "Restore complete."
