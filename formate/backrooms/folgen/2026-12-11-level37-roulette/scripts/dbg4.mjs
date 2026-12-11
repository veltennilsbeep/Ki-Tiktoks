import { chromium } from 'playwright-core'; import fs from 'fs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 540, height: 960 } }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:8765/index.html?w=540&h=960'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
let i = 0; for (const z of [33.4, 34.0, 31.0]) { const d = await p.evaluate(([n, z]) => { window.CAMZ = z; window.HIDEBM = 1; return window.renderFrame(n); }, [1185, z]); fs.writeFileSync(`out/dz${i++}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
await b.close();
