import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 200, height: 356 } }); await p.goto('http://localhost:8765/index.html?w=200&h=356&part=1&ao=0'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
for (const t of process.argv.slice(2).map(Number)) console.log(t, await p.evaluate(t => { window.renderAt(t); const c = DBG.crew; const f = v => v.toArray().map(x => x.toFixed(2)).join(','); return 'du ' + f(c.du.position) + ' vis ' + c.du.visible + ' | blau ' + f(c.blau.position) + ' | cam ' + f(DBG.camera.position); }, t));
await b.close();
