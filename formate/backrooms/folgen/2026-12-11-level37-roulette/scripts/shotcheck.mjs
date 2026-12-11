import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 540, height: 960 } });
await p.goto('http://localhost:8765/index.html?w=540&h=960'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
console.log(await p.evaluate(async () => { const m = await import('./src/timeline.js'); return m.SHOTS.map(s => `${s[0].toFixed(2)}-${s[1].toFixed(2)} ${(s[1]-s[0]).toFixed(2)} ${s[2]}${s[1] - s[0] <= 0 ? '  !!!' : ''}`).join('\n'); }));
await b.close();
