// node scripts/probe.mjs t1,t2 – Positionen von Kamera, Figuren, Lampe
import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 90, height: 160 } }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:8765/index.html?w=90&h=160&ao=0'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
for (const t of process.argv[2].split(',').map(Number)) console.log(t, await p.evaluate(t => { window.APPLY(t); const D = window.DBG; const f = o => [o.position.x, o.position.y, o.position.z].map(v => v.toFixed(2)).join(' ') + (o.visible ? '' : ' (unsichtbar)'); return 'cam ' + f(D.camera) + ' | du ' + f(D.crew.du) + ' | or ' + f(D.crew.orange) + ' | lamp ' + f(D.lamp) + ' | P0 ' + f(D.dolls[0]) + ' | P1 ' + f(D.dolls[1]); }, t));
await b.close();
