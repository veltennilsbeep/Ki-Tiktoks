#!/bin/bash
# Vollrender 1,5x Supersampling (1620x2880) in 2 Workern; überspringt fertige Frames
cd /home/claude/fototag
N=$(python3 -c "import json;print(round(json.load(open('plan/timeline.json'))['duration']*30))")
H=$((N/2))
node scripts/render.mjs 0 $H 1620 2880 out/frames2 > out/w0.log 2>&1 &
node scripts/render.mjs $H $N 1620 2880 out/frames2 > out/w1.log 2>&1 &
wait
