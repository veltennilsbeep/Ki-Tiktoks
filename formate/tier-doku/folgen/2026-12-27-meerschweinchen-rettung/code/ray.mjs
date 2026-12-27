import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [t, pts] = [parseFloat(process.argv[2]), JSON.parse(process.argv[3])];
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, s) => { const f = path.join(path.resolve('.'), decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); });
await new Promise(r => srv.listen(0, r));
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await br.newPage({ viewport: { width: 540, height: 960 } }); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(`http://localhost:${srv.address().port}/index.html?w=540&h=960`); await p.waitForFunction(() => window.ready, null, { timeout: 180000 });
const r = await p.evaluate(async ([t, pts]) => { window.TD.frameAt(t); const THREE = await import('three'); const { scene, camera } = window.TD; const rc = new THREE.Raycaster(); const out = [];
  for (const [x, y] of pts) { rc.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), camera); const h = rc.intersectObjects(scene.children, true).filter(i => { let o = i.object; while (o) { if (!o.visible) return false; o = o.parent; } return true; }).slice(0, 3);
    out.push(h.map(i => (i.object.userData.lineGroup || i.object.name || '?') + '@' + i.distance.toFixed(2) + ' ' + i.object.material?.color?.getHexString())); }
  return { out, cam: camera.position.toArray().map(v => v.toFixed(2)) }; }, [t, pts]);
console.log(JSON.stringify(r, null, 1)); await br.close(); srv.close();
