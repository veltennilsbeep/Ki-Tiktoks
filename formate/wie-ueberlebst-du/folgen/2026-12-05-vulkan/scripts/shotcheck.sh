#!/bin/bash
# Shot-Prüfung: Kamera pro Frame auslesen, Schnitte erkennen (Sprung > 0.6 m oder Blickwechsel > 12°), Längen ausgeben.
node scripts/run.mjs "import('/src/film.js').then(m=>fetch('/plan/timeline.json').then(r=>r.json()).then(tl=>{ m.setTimeline(tl); const c=window.S.camera; const res=[]; let pp=null, pd=null, last=0;
  const N=Math.round(tl.duration*30); for(let f=0;f<N;f++){ m.filmFrame(window.S,f/30); const p=c.position.clone(); const d=c.getWorldDirection(p.clone()).clone();
    if(pp){ const jump=p.distanceTo(pp), ang=Math.acos(Math.min(1,d.dot(pd)))*57.3; if(jump>0.6||ang>12){ res.push([+(last/30).toFixed(2),+((f-last)/30).toFixed(2)]); last=f; } }
    pp=p; pd=d; } res.push([+(last/30).toFixed(2),+((N-last)/30).toFixed(2)]); return JSON.stringify(res); }))" | tail -1 > out/shots.json
python3 - <<'P'
import json; s=json.loads(json.load(open('out/shots.json')))
L=[d for _,d in s]; print(len(s),'Einstellungen, Ø',round(sum(L)/len(L),2),'s, max',max(L),'s')
print('> 2.0 s:',[x for x in s if x[1]>2.0]); print('< 0.6 s:',[x for x in s if x[1]<0.6])
P
