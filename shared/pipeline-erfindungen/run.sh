#!/bin/bash
# Worker: rendert die angegebenen 8-s-Abschnitte, überspringt fertige. VIDEO=<datei.js> (Standard: neueste Folge)
cd /tmp/work/scene
VIDEO=${VIDEO:-11.js}
for k in "$@"; do
  out=/tmp/work/parts/p$(printf %02d $k).mp4
  [ -f "$out" ] && continue
  t0=$((k*8)); t1=$((k*8+8))
  node render_video.mjs $VIDEO $out range $t0 $t1 > /tmp/work/parts/log$k.txt 2>&1
done
