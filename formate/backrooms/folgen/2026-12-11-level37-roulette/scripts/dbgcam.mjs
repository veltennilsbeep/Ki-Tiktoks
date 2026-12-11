// node scripts/dbgcam.mjs out.jpg t '{"pos":[..],"tgt":[..],"fov":40,"area":"normal"}'
import { chromium } from 'playwright-core'; import fs from 'fs';
const [o, t, js] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 540, height: 960 } }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:8765/index.html?w=540&h=960'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const d = await p.evaluate(([t, js]) => { window.DBG = JSON.parse(js); Object.assign(window, window.DBG.win || {}); return window.renderFrame(Math.round(t * 30)); }, [+t, js]); fs.writeFileSync(o, Buffer.from(d.split(',')[1], 'base64')); await b.close();
