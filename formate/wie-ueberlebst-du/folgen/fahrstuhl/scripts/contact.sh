#!/bin/bash
# Kontaktbogen: scripts/contact.sh <timeline.json> <step> <prefix> [t0] [t1]
TL=$1; STEP=$2; PRE=$3; T0=${4:-0}; T1=${5:-999}
node scripts/run.mjs "fetch('/$TL').then(r=>r.json()).then(tl=>{ window.setTimeline(tl); const ts=[]; for(let t=$T0;t<Math.min($T1,tl.duration+0.5);t+=$STEP) ts.push(+t.toFixed(2)); window._ts=ts; return window.renderTimes(ts); })" $PRE '?w=360&h=640' 2>&1 | grep -v 404 | tail -5
