// sammelt Ton-Ereignisse aus Timeline/Roulette -> plan/events.json
import { chromium } from 'playwright-core'; import fs from 'fs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 540, height: 960 } });
await p.goto('http://localhost:8765/index.html?w=540&h=960'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const r = await p.evaluate(async () => {
  const m = await import('./src/timeline.js'); const R = await import('./src/roulette.js');
  const steps = []; let prev = null, prevArea = null; const areas = [];
  for (let t = R.RL.push1; t < m.DUR; t += 1 / 240) { const st = m.TL(t); const ph = st.du.s.phase || 0, w = st.du.s.walk || 0; const n = Math.floor(ph / Math.PI);
    if (prev !== null && n !== prev && w > 0.05) steps.push([+t.toFixed(3), st.area, +w.toFixed(2), st.du.vis !== false ? 1 : 0]); prev = n;
    const sh = m.SHOTS.find(s => t >= s[0] && t < s[1]); const a = (sh && sh[3](0.5, t, st).area) || st.area; if (a !== prevArea) { areas.push([+t.toFixed(3), a]); prevArea = a; } }
  return { EV: m.EV, DUR: m.DUR, RL: R.RL, ticks: R.TICKS.map(x => +x[0].toFixed(3)), steps, areas, shots: m.SHOTS.map(s => [s[0], s[1], s[2]]) };
});
fs.writeFileSync('plan/events.json', JSON.stringify(r, null, 1)); console.log('steps', r.steps.length, 'ticks', r.ticks.length, 'areas', JSON.stringify(r.areas)); await b.close();
