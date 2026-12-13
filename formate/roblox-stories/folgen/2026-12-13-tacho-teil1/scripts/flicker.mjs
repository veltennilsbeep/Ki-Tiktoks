// Flimmertest: Mittel-Frame jeder Einstellung zweimal, Kamera um 5 mm seitlich verschoben -> out/flick/<n>_a/_b.png
import fs from 'node:fs'; import { open, grab } from './browser.mjs';
const shots = JSON.parse(fs.readFileSync('plan/shots.json')); fs.mkdirSync('out/flick', { recursive: true });
const { p, close } = await open(540, 960);
for (const s of shots) { const f = Math.round((s.t0 + s.t1) / 2 * 30);
  await p.evaluate(() => { window.CAM_NUDGE = 0; }); fs.writeFileSync(`out/flick/${String(f).padStart(5, '0')}_a.png`, await grab(p, f));
  await p.evaluate(() => { window.CAM_NUDGE = 0.005; }); fs.writeFileSync(`out/flick/${String(f).padStart(5, '0')}_b.png`, await grab(p, f)); }
await close();
