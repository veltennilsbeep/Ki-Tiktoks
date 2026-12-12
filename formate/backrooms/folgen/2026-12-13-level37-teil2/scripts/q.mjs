import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 540, height: 960 } });
await p.goto('http://localhost:8766/index.html?w=540&h=960'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
console.log(await p.evaluate(async () => { const m = await import('./src/timeline.js'); const t = 30.3; const st = m.TL(t); return JSON.stringify({ uw: st.uw, ev: [m.EV.unter2, m.EV.fuessen, m.EV.dann, m.EV.weg] }); }));
await b.close();
