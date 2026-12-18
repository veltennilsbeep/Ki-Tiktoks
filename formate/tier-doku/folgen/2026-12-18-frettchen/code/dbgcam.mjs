const tl = await import('./frettchen_timeline.js');
for (const t of process.argv.slice(2).map(Number)) { const c = tl.camAt(t); const s = tl.SHOTS.find(s => t >= s.t0 && t < s.t1); console.log(t, 'shot', s.t0.toFixed(2), s.t1.toFixed(2), JSON.stringify(s.focus), c.pos.map(v => v.toFixed(2)).join(','), '->', c.target.map(v => v.toFixed(2)).join(','), c.fov); }
