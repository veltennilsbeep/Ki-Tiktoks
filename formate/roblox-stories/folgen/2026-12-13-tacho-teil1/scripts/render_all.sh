#!/bin/bash
# Vollrender 1080x1920 in 2 Workern; überspringt fertige Frames
cd "$(dirname "$0")/.."
N=$(python3 -c "import json;print(round(json.load(open('plan/timeline.json'))['duration']*30))")
H=$((N/2))
node scripts/render.mjs 0 $H 1080 1920 out/frames > out/w0.log 2>&1 &
node scripts/render.mjs $H $N 1080 1920 out/frames > out/w1.log 2>&1 &
wait
