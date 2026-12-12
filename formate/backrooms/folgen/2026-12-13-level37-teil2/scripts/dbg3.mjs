import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 540, height: 960 } }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:8765/index.html?w=540&h=960'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
for (const n of [1185, 1100]) { const r = await p.evaluate((n) => { window.renderFrame(n); const c = window.__du.canvas; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 10) k++; return [k, window.__du.root.visible, window.__du.plane.visible, window.__du.mat.opacity, window.__du.plane.geometry.boundingSphere]; }, n); console.log(n, JSON.stringify(r)); }
await b.close();
