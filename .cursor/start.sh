#!/usr/bin/env bash
# Serves the static iPhone dashboard so status.json can be fetched.
# Idempotent: a second run leaves an existing server session in place.
set -euo pipefail

root="/agent/repos/AI-Security-Dashboard-2026"
session="dashboard"
port="8080"

if [ ! -d "$root" ]; then
  exit 0
fi

if tmux has-session -t "$session" 2>/dev/null; then
  exit 0
fi

if python3 -c "import socket; s=socket.socket(); s.settimeout(0.5); r=s.connect_ex(('127.0.0.1', ${port})); s.close(); raise SystemExit(0 if r == 0 else 1)"; then
  exit 0
fi

tmux new-session -d -s "$session" "cd '$root' && exec python3 -m http.server ${port} --bind 0.0.0.0 >>/tmp/dashboard-http.log 2>&1"

ready=0
for _ in $(seq 1 50); do
  if python3 -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:${port}/status.json', timeout=1).read()" >/dev/null 2>&1; then
    ready=1
    break
  fi
  sleep 0.2
done

if [ "$ready" -ne 1 ]; then
  echo "dashboard static server did not become ready on port ${port}" >&2
  tmux capture-pane -pt "$session" >&2 || true
  exit 1
fi
