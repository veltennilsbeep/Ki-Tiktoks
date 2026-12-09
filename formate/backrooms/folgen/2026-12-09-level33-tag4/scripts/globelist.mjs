// node scripts/globelist.mjs out.json "Name1|Name2" – Frames, in denen eine Kugelleuchte < 4 m an der Kamera ist, + Frames der genannten Einstellungen
import { chromium } from 'playwright-core'; import fs from 'fs';
const [out, names] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 90, height: 160 } });
await p.goto('http://localhost:8765/index.html?w=90&h=160&ao=0'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const N = names.split('|');
const L = await p.evaluate((N) => { const D = window.DBG; const G = D.L.fc.userData.globes; const res = []; const n = Math.round(window.DUR * 30);
  for (let f = 0; f < n; f++) { const t = f / 30; window.APPLY(t); const c = D.camera.position; const near = G.some(g => g.position.distanceTo(c) < 2.2); const sh = window.SHOTLIST.find(s => t >= s[0] && t < s[1]); if (near || (sh && N.some(x => sh[2].startsWith(x)))) res.push(f); } return res; }, N);
fs.writeFileSync(out, JSON.stringify(L)); console.log(L.length); await b.close();
