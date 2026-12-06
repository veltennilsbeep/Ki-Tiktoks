// Frames, in denen „du“ im Bild ist (Frustum) -> Liste zum Neu-Rendern
import { chromium } from 'playwright-core'; import fs from 'fs';
const [a, b] = process.argv.slice(2).map(Number);
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await br.newPage({ viewport: { width: 108, height: 192 } }); await p.goto('http://localhost:8765/index.html?w=108&h=192&part=1&ao=0'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const list = await p.evaluate(([a, b]) => { const T = DBG.THREE; const out = []; const fr = new T.Frustum(), m = new T.Matrix4();
  for (let n = a; n < b; n++) { APPLY(n / 30); const c = DBG.camera; c.updateMatrixWorld(); m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); fr.setFromProjectionMatrix(m);
    const du = DBG.crew.du; if (!du.visible) continue; const sp = new T.Sphere(du.position.clone().setY(du.position.y + 0.9), 1.0); if (fr.intersectsSphere(sp)) out.push(n); } return out; }, [a, b]);
fs.writeFileSync('out/need.json', JSON.stringify(list)); console.log(list.length); await br.close();
