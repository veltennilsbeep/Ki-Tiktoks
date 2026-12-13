#!/bin/sh
# Frames: sh tools/render.sh <page> <ss> <fps> <framesdir> [procs]   (Server: python3 -m http.server 8765 im code-Ordner)
cd "$(dirname "$0")/../code" || exit 1
PG=$1; SS=$2; FPS=$3; FR=$4; NP=${5:-4}
DUR=$(python3 -c "import json,re;print(json.loads(re.sub(r'^window\.T2=|;\s*$','',open('data.js').read().strip()))['DUR'])")
N=$(python3 -c "import math;print(math.ceil($DUR*$FPS))")
rm -rf $FR; mkdir -p $FR
STEP=$(( (N + NP - 1) / NP ))
i=0; while [ $i -lt $NP ]; do F0=$((i*STEP)); F1=$(( (i+1)*STEP )); [ $F1 -gt $N ] && F1=$N
  PORT=${PORT:-8765} FPS=$FPS PAGE="$PG?ss=$SS" node seq2.mjs x $F0 $F1 $FR > /tmp/render_${PORT:-8765}_$i.log 2>&1 &
  i=$((i+1)); done
wait; cat /tmp/render_${PORT:-8765}_*.log | grep -v "^done" | head; ls $FR | wc -l
