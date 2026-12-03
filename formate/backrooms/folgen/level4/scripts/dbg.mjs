import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 270, height: 480 } });
await p.goto('http://localhost:8765/index.html?w=270&h=480&part=2&ao=0'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const r = await p.evaluate((t) => { window.renderAt(t); const D = window.DBG; const c = D.camera.position; const o = { cam: [c.x, c.y, c.z].map(v => v.toFixed(2)) }; for (const k in D.crew) o[k] = [D.crew[k].position.x.toFixed(2), D.crew[k].position.z.toFixed(2), D.crew[k].visible]; o.page = [D.page.position.x.toFixed(2), D.page.position.z.toFixed(2)];
  const rc = new (D.camera.constructor === Object ? Object : window.DBG.camera.constructor)(); return o; }, +process.argv[2]);
console.log(JSON.stringify(r)); await b.close();
