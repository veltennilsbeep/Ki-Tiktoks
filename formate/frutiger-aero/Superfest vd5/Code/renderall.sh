#!/bin/bash
cd /home/claude/sf/code
for s in "$@"; do node segvideo.mjs $s 30 1 2>&1 | grep -v "GL Driver\|404\|NaN\|Infinity\|GPU stall"; done
echo ALLDONE "$@"
