import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 540, height: 960 } });
await p.goto('http://localhost:8765/index.html?w=540&h=960'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
console.log(await p.evaluate(async () => { const m = await import('./src/timeline.js'); const t = 21.0; return JSON.stringify({ shots: m.SHOTS.filter(s => t >= s[0] && t < s[1]).map(s => s[2] + ' ' + s[0] + '-' + s[1]), du: m.TL(t).du, ev: [m.EV.vor, m.EV.dieEs] }); }));
await b.close();
