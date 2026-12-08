#!/usr/bin/env bash
# Serve the static iPhone dashboard on every boot.
# Idempotent: if the port is already open, exit. Otherwise stay in the foreground.
set -euo pipefail

PORT=4173
ROOT="/agent/repos/AI-Security-Dashboard-2026"

if [ ! -f "${ROOT}/index.html" ]; then
  echo "dashboard page is not checked out; nothing to serve"
  exit 0
fi

if curl -sf -o /dev/null --max-time 2 "http://127.0.0.1:${PORT}/status.json"; then
  echo "dashboard already listening on ${PORT}"
  exit 0
fi

cd "$ROOT"
exec python3 -m http.server "$PORT" --bind 0.0.0.0
