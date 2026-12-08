#!/bin/bash
# Worker für das Vollrendern: rendert die angegebenen 8-s-Abschnitte nacheinander, überspringt fertige.
# Aufruf (2 Worker parallel, im Hintergrund): VIDEO=13.js nohup ./runall.sh 0 2 4 6 & VIDEO=13.js nohup ./runall.sh 1 3 5 7 &
# (je Worker ~7 min pro 8-s-Abschnitt bei 1080×1920; Fortschritt in /tmp/work/parts/log<k>.txt)
cd /tmp/work/scene
for k in "$@"; do out=/tmp/work/parts/p$(printf %02d $k).mp4; [ -f "$out" ] && continue; t0=$((k*8)); t1=$((k*8+8)); node render_video.mjs ${VIDEO:-13.js} $out range $t0 $t1 > /tmp/work/parts/log$k.txt 2>&1; done
