#!/bin/bash
cd /home/claude/fototag
(timeout 560 node scripts/render.mjs 1534 1601 1620 2880 out/frames2 >> out/w0.log 2>&1) &
(timeout 560 node scripts/render.mjs 1601 1668 1620 2880 out/frames2 >> out/w1.log 2>&1) &
wait
find out/frames2 -name '*.png' -size -200k -delete
ls out/frames2 | wc -l
