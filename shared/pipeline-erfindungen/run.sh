#!/bin/bash
# Worker: rendert die angegebenen 8-s-Abschnitte, überspringt fertige
cd /tmp/work/scene
for k in "$@"; do
  out=/tmp/work/parts/p$(printf %02d $k).mp4
  [ -f "$out" ] && continue
  t0=$((k*8)); t1=$((k*8+8))
  node render_video.mjs 08-toaster-video.js $out range $t0 $t1 > /tmp/work/parts/log$k.txt 2>&1
done
