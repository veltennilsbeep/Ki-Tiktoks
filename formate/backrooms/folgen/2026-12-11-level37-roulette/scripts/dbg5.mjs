import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 540, height: 960 } }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:8765/index.html?w=540&h=960'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const r = await p.evaluate(() => { window.renderFrame(1185); const T = window.__THREE; const rc = new T.Raycaster(); const o = window.__cam.position.clone(); const d = new T.Vector3(-9.5, 1.0, 36).sub(o).normalize(); rc.set(o, d);
  return rc.intersectObjects(window.__scene.children, true).slice(0, 6).map(h => [h.distance.toFixed(2), h.object.type, h.object.geometry.type, h.object.material.type, h.object.material.transparent, h.object.position.toArray().map(v => v.toFixed(2)).join(','), h.object.material.color?.getHexString()]); });
console.log(JSON.stringify(r, null, 0)); await b.close();
