#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
PG_BIN="${PG_BIN:-/usr/lib/postgresql/18/bin}"
STATE="$PWD/.netpulse-state"
DATA="$STATE/pgdata"
SOCKET="$STATE/socket"
PORT=55432
mkdir -p "$STATE" "$SOCKET"
chmod 700 "$STATE" "$SOCKET"
if [[ "${1:-start}" == stop ]]; then
  if [[ -f "$DATA/PG_VERSION" ]]; then "$PG_BIN/pg_ctl" -D "$DATA" -m fast stop; fi
  exit
fi
if [[ ! -f .env ]]; then
  python3 - <<'PY'
from pathlib import Path
import secrets
p=Path(".env")
p.write_text("DB_HOST=127.0.0.1\nDB_PORT=55432\nDB_NAME=netpulse\nDB_USER=netpulse\nDB_PASSWORD="+secrets.token_hex(24)+"\nJWT_SECRET="+secrets.token_hex(48)+"\nJWT_EXPIRES_IN=15m\nHOST=127.0.0.1\nPORT=3000\nHEARTBEAT_TIMEOUT_SECONDS=120\nMONITOR_INTERVAL_SECONDS=15\nNETPULSE_TEST_DB=netpulse_test\nCORS_ORIGINS=\n")
p.chmod(0o600)
PY
fi
# Refuse to use another cluster or database configuration.
grep -qx 'DB_HOST=127.0.0.1' .env
grep -qx 'DB_PORT=55432' .env
grep -qx 'DB_USER=netpulse' .env
grep -qx 'DB_NAME=netpulse' .env
grep -qx 'NETPULSE_TEST_DB=netpulse_test' .env
export PGPASSWORD="$(sed -n 's/^DB_PASSWORD=//p' .env)"
if [[ ! -f "$DATA/PG_VERSION" ]]; then
  pw="$(mktemp "$STATE/pw.XXXXXX")"
  trap 'rm -f "$pw"' EXIT
  printf '%s\n' "$PGPASSWORD" > "$pw"
  "$PG_BIN/initdb" -D "$DATA" -U netpulse --auth=scram-sha-256 --pwfile="$pw"
  rm -f "$pw"
  trap - EXIT
fi
if ! "$PG_BIN/pg_ctl" -D "$DATA" status >/dev/null 2>&1; then
  "$PG_BIN/pg_ctl" -D "$DATA" -l "$STATE/postgres.log" -o "-p $PORT -h 127.0.0.1 -k '$SOCKET'" -w start
fi
for db in netpulse netpulse_test; do
 if ! "$PG_BIN/psql" -h 127.0.0.1 -p "$PORT" -U netpulse -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$db'" | grep -qx 1; then
  "$PG_BIN/createdb" -h 127.0.0.1 -p "$PORT" -U netpulse "$db"
 fi
done
unset PGPASSWORD
echo "Dedicated NetPulse PostgreSQL ready on 127.0.0.1:$PORT"
