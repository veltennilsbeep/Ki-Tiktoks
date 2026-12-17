#!/bin/bash
# startet bei Bedarf den lokalen Server, dann render.mjs
cd "$(dirname "$0")"
curl -s -o /dev/null http://127.0.0.1:8765/index.html || { nohup python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 & sleep 1; }
node render.mjs "$@"
