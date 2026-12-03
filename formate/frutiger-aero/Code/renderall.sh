#!/bin/bash
cd /home/claude/aero
for s in hook vision funktion halle verkauf tropical labor specs bruch; do
  node segvideo.mjs $s 30 1 2>&1 | grep -v "GL Driver"
done
echo ALLDONE
