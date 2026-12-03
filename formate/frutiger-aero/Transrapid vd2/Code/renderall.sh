#!/bin/bash
# renderall.sh <segmente...>  – rendert Bild für Bild nach frames_all/
cd /home/claude/aero
for s in "$@"; do node segvideo.mjs $s 30 1 2>&1 | grep -v "GL Driver\|404\|NaN\|Infinity"; done
echo ALLDONE "$@"
