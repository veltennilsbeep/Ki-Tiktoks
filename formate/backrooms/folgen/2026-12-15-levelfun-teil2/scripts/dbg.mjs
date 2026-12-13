// node scripts/dbg.mjs t '{"pos":[..],"tgt":[..],"fov":40}' out.jpg
import { chromium } from 'playwright-core'; import fs from 'fs';
const [t, dbg, outp] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 540, height: 960 } }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:8768/index.html'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
await p.evaluate(d => { window.DBG = JSON.parse(d); }, dbg);
const d = await p.evaluate(n => window.renderFrame(n), Math.round(+t * 30)); fs.writeFileSync(outp, Buffer.from(d.split(',')[1], 'base64')); await b.close();
