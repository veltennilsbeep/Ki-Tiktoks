#!/bin/bash
# Kontaktbogen: scripts/contact.sh <timeline.json> <step> <prefix> [t0] [t1] [w] [h]
TL=$1; STEP=$2; PRE=$3; T0=${4:-0}; T1=${5:-999}; W=${6:-360}; H=${7:-640}
node scripts/run.mjs "window.loadFilm().then(()=>fetch('/$TL')).then(r=>r.json()).then(tl=>{ window.setTimeline(tl); const ts=[]; for(let t=$T0;t<Math.min($T1,tl.duration+0.6);t+=$STEP) ts.push(+t.toFixed(2)); return window.renderTimes(ts); })" $PRE "?w=$W&h=$H" 2>&1 | grep -v 404 | tail -5
