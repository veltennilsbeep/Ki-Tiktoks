#!/bin/sh
# Render + Mux: sh tools/render.sh <ss> <out.mp4> [procs]   (Server: python3 -m http.server 8765 im code-Ordner)
cd "$(dirname "$0")/../code" || exit 1
SS=${1:-2}; OUT=${2:-/tmp/schulbus2.mp4}; NP=${3:-4}
DUR=$(python3 -c "import json,re;print(json.loads(re.sub(r'^window\.T2=|;\s*$','',open('data.js').read().strip()))['DUR'])")
N=$(python3 -c "import math;print(math.ceil($DUR*30))")
rm -rf frames; mkdir -p frames
STEP=$(( (N + NP - 1) / NP ))
i=0; while [ $i -lt $NP ]; do F0=$((i*STEP)); F1=$(( (i+1)*STEP )); [ $F1 -gt $N ] && F1=$N
  PAGE="schulbus.html?ss=$SS" node seq2.mjs x $F0 $F1 frames > /tmp/render_$i.log 2>&1 &
  i=$((i+1)); done
wait
python3 mix.py ../audio /tmp/mix.wav
ffmpeg -v error -y -framerate 30 -i frames/%04d.jpg -i /tmp/mix.wav -c:v libx264 -preset medium -crf ${CRF:-18} -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "$OUT"
ls -la "$OUT"
