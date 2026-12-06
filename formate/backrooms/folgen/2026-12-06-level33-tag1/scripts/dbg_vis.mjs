import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 200, height: 356 } }); await p.goto('http://localhost:8765/index.html?w=200&h=356&part=1&ao=0'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
console.log(await p.evaluate(() => { const out = []; let prev = {}; for (let n = 126; n < 1661; n++) { APPLY(n / 30); for (const k of ['du', 'blau']) { const v = DBG.crew[k].visible; if (prev[k] !== v) out.push(k + (v ? ' an ' : ' aus ') + n); prev[k] = v; } } return out.join('\n'); }));
await b.close();
