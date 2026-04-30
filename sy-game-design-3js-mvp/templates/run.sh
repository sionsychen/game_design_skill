#!/usr/bin/env bash
# One-click launcher: build + serve + open browser. macOS/Linux.
set -e
cd "$(dirname "$0")"
node build.js
PORT="${PORT:-8877}"
(command -v xdg-open >/dev/null && xdg-open "http://localhost:$PORT") \
  || (command -v open >/dev/null && open "http://localhost:$PORT") \
  || echo "Open http://localhost:$PORT manually."
node server.js
