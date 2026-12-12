// Ton-Ereignisse Teil 2 -> plan/events.json (Ticks, Sprung-Landungen, Schritte)
import { chromium } from 'playwright-core'; import fs from 'fs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 540, height: 960 } });
await p.goto('http://localhost:8766/index.html?w=540&h=960'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const r = await p.evaluate(async () => {
  const m = await import('./src/timeline.js'); const R = await import('./src/roulette.js');
  const steps = [], lands = []; let prevPh = null, prevY = 0, up = false;
  for (let t = R.RL.push1; t < m.DUR; t += 1 / 240) { const st = m.TL(t); const y = st.du.y || 0, w = st.du.s.walk || 0, ph = st.du.s.phase || 0;
    if (y > prevY + 0.002) up = true; if (up && y <= prevY + 1e-4 && prevY - y < 1e-3 && y > 0.3) { lands.push(+t.toFixed(3)); up = false; }
    if (y < 0.05) { const n = Math.floor(ph / Math.PI); if (prevPh !== null && n !== prevPh && w > 0.05) steps.push([+t.toFixed(3), st.area, +w.toFixed(2), 1]); prevPh = n; }
    prevY = y; }
  return { EV: m.EV, DUR: m.DUR, RL: R.RL, ticks: R.TICKS.map(x => +x[0].toFixed(3)), steps, lands };
});
fs.writeFileSync('plan/events.json', JSON.stringify(r, null, 1)); console.log('steps', r.steps.length, 'lands', r.lands.length, 'ticks', r.ticks.length); await b.close();
