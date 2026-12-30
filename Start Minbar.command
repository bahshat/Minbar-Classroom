#!/bin/bash
cd "$(dirname "$0")"
if ! lsof -i :8000 >/dev/null 2>&1; then
  python3 -m http.server 8000 >/tmp/minbar-classroom-server.log 2>&1 &
  sleep 1
fi
open -a "Google Chrome" http://localhost:8000 2>/dev/null || open http://localhost:8000
