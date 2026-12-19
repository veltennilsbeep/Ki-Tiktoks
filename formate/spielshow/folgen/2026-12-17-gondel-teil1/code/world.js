// Spiel 1 „Die Gondel“ – Kinderzimmer-Halle mit Abgrund und Spielzeug-Seilbahn
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';

export const W = 1080, H = 1920;
// Qualität: ?ss=2 → 2160×3840 rendern (Supersampling), 4× MSAA, SMAA, Schatten 4096. Ohne Parameter: Vorschau.
const QP = new URLSearchParams(location.search); export const SS = +(QP.get('ss') || 1); export const HQ = SS > 1;
export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W * SS, H * SS, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(72, W / H, 0.05, 140);
scene.add(camera);
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const matCache = {};
export function toon(c, extra = {}) { const k = c + JSON.stringify(extra); if (!matCache[k]) matCache[k] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, metalness: 0, ...extra }); return matCache[k]; }
export function ol(mesh) { return mesh; }
export function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
export const rnd = (() => { let s = 12345; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const ink = '#2a2440';
const PAL = ['#ff5a5f', '#ffb400', '#3db8ff', '#5cd65c', '#a06bff', '#ff8a3d', '#ff6fb5'];

// ---------- Maße ----------
export const HALL = { X: 11, Z0: -15, EDGE: 0, FAR: 32, Z1: 39, WH: 8.5, CEIL: 12.5 };
export const CABLE_Y = 6.15;        // Laufwerk auf dem Seil
export const DOCK = new THREE.Vector3(0, CABLE_Y, 1.75); // Gondel an der Station (Kabinenmitte)


const pitTex = canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a3b42'); gr.addColorStop(0.12, '#1d1e23'); gr.addColorStop(0.4, '#07070a'); gr.addColorStop(1, '#000000'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const fadeTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#888888'); gr.addColorStop(1, '#000000'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); return t; })();

// ---------- Licht ----------
scene.background = new THREE.Color(0x07080c);
scene.fog = new THREE.Fog(0x0b0c11, 14, 48);
scene.add(new THREE.HemisphereLight(0x8fa4c4, 0x2a2018, 0.38));
scene.add(new THREE.AmbientLight(0xffffff, 0.04));
const key = new THREE.SpotLight(0xffe0b0, 420, 0, 0.62, 0.75, 2);
key.position.set(1.5, 24, -6); key.target.position.set(0, 0, -2); scene.add(key, key.target);
key.castShadow = true; key.shadow.mapSize.set(HQ ? 4096 : 2048, HQ ? 4096 : 2048); key.shadow.camera.near = 10; key.shadow.camera.far = 50; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 3;
// Haupt-Spot auf den Einstieg (sichtbarer Kegel)
const center = new THREE.SpotLight(0xfff0d8, 700, 0, 0.3, 0.45, 2);
center.position.set(0, 19, -2.2); center.target.position.set(0, 0, -2.2); scene.add(center, center.target);
center.castShadow = true; center.shadow.mapSize.set(HQ ? 4096 : 1536, HQ ? 4096 : 1536); center.shadow.camera.near = 8; center.shadow.camera.far = 26; center.shadow.bias = -0.0004; center.shadow.normalBias = 0.02; center.shadow.radius = 3;
{ const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 5.0, 18.5, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe6c0, alphaMap: fadeTex, transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); cone.position.set(0, 9.7, -2.2); scene.add(cone);
  const lampH = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 0.8, 24), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.5 })); lampH.position.set(0, 19.3, -2.2); scene.add(lampH); }
// schräge Bühnenlichter auf die Wartefläche
for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + 0.6; const s = new THREE.SpotLight(0xffe9d2, 190, 0, 0.45, 0.5, 2); s.position.set(9 * Math.sin(a), 9.5, -5 + 6 * Math.cos(a)); s.target.position.set(0, 1.2, -4); scene.add(s, s.target); }
// Licht über dem Abgrund: Seilbahn bleibt sichtbar
for (const z of [7, 16]) { const s = new THREE.SpotLight(0xdfe8ff, 620, 0, 0.3, 0.7, 2); s.position.set(0, 16, z); s.target.position.set(0, -20, z); scene.add(s, s.target); const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 5.2, 40, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xcfe0ff, alphaMap: fadeTex, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); cone.position.set(0, -4, z); scene.add(cone); }
// schwacher Lichtschimmer, der in der Tiefe verschwindet
for (const z of [3, 11, 20]) { const p = new THREE.PointLight(0x8090b0, 25, 22, 2); p.position.set(0, -6, z); scene.add(p); }
// rotes Glimmen tief unten im Abgrund

const rim = new THREE.DirectionalLight(0x6f8fc8, 0.3); rim.position.set(-8, 6, 14); scene.add(rim);

// ---------- Wandbilder (Kindermalerei) ----------
function cloud(g, x, y, s) { g.fillStyle = '#ffffff'; g.strokeStyle = ink; g.lineWidth = 7; const bs = [[0, 0, 1], [-0.9, 0.25, 0.7], [0.9, 0.25, 0.75], [-0.45, -0.35, 0.75], [0.45, -0.4, 0.8]]; g.beginPath(); for (const [a, b, r] of bs) { g.moveTo(x + a * s + r * s, y + b * s); g.arc(x + a * s, y + b * s, r * s, 0, 7); } g.stroke(); g.beginPath(); for (const [a, b, r] of bs) { g.moveTo(x + a * s + r * s, y + b * s); g.arc(x + a * s, y + b * s, r * s, 0, 7); } g.fill(); }
const PW = 4.4; // Breite eines Wandfelds
function mural(m) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * HALL.WH / PW); const g = c.getContext('2d'), w = c.width, h = c.height;
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#6cc6ff'); sky.addColorStop(0.65, '#bfe8ff'); sky.addColorStop(1, '#fff3d6'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  const H0 = h * 0.74;
  const r2 = (() => { let s = 99 + m * 17; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  if (m === 0) { const sx = 680, sy = 330; g.strokeStyle = '#ffb400'; g.lineWidth = 16; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; g.beginPath(); g.moveTo(sx + Math.cos(a) * 125, sy + Math.sin(a) * 125); g.lineTo(sx + Math.cos(a) * 175, sy + Math.sin(a) * 175); g.stroke(); }
    g.fillStyle = '#ffd93b'; g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.arc(sx, sy, 105, 0, 7); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(sx - 35, sy - 15, 11, 0, 7); g.arc(sx + 35, sy - 15, 11, 0, 7); g.fill(); g.lineWidth = 9; g.beginPath(); g.arc(sx, sy + 10, 45, 0.3, 2.84); g.stroke(); cloud(g, 250, 520, 70);
  } else if (m === 1) { ['#ff5a5f', '#ff8a3d', '#ffd93b', '#5cd65c', '#3db8ff', '#a06bff'].forEach((col, i) => { g.strokeStyle = col; g.lineWidth = 40; g.beginPath(); g.arc(512, H0 + 40, 430 - i * 40, Math.PI, 0); g.stroke(); }); cloud(g, 130, H0 - 20, 70); cloud(g, 900, H0 - 30, 75); cloud(g, 520, 300, 80);
  } else if (m === 2) { cloud(g, 300, 300, 60); [[620, 420, '#ff5a5f'], [740, 360, '#3db8ff'], [820, 480, '#ffb400'], [520, 540, '#5cd65c']].forEach(([x, y, col]) => { g.strokeStyle = ink; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y + 80); g.quadraticCurveTo(x - 30, y + 250, x + 10, H0 - 40); g.stroke(); g.fillStyle = col; g.lineWidth = 7; g.beginPath(); g.ellipse(x, y, 62, 78, 0, 0, 7); g.fill(); g.stroke(); });
  } else if (m === 3) { cloud(g, 760, 330, 75); cloud(g, 200, 560, 55); const kx = 380, ky = 360; g.fillStyle = '#ff6fb5'; g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.moveTo(kx, ky - 110); g.lineTo(kx + 80, ky); g.lineTo(kx, ky + 140); g.lineTo(kx - 80, ky); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = ink; g.lineWidth = 4; g.beginPath(); g.moveTo(kx, ky + 140); for (let k = 1; k < 8; k++) g.lineTo(kx + Math.sin(k) * 40 + k * 14, ky + 140 + k * 45); g.stroke();
  } else if (m === 4) { cloud(g, 520, 320, 80); [[250, 560, '#a06bff'], [800, 610, '#ffb400']].forEach(([x, y, col]) => { g.fillStyle = col; g.strokeStyle = ink; g.lineWidth = 6; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 45, y - 25, 45, 38, s * 0.4, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(x + s * 35, y + 30, 32, 26, -s * 0.3, 0, 7); g.fill(); g.stroke(); } g.fillStyle = ink; g.fillRect(x - 7, y - 50, 14, 100); });
  } else { cloud(g, 220, 330, 70); cloud(g, 820, 520, 60); g.strokeStyle = ink; g.lineWidth = 5; g.setLineDash([14, 14]); g.beginPath(); g.moveTo(80, 700); g.bezierCurveTo(300, 560, 420, 780, 600, 480); g.stroke(); g.setLineDash([]); g.fillStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.moveTo(600, 480); g.lineTo(760, 400); g.lineTo(640, 530); g.closePath(); g.fill(); g.stroke(); }
  for (const [col, off, amp, ph] of [['#8fdc6a', 0, 40, 0], ['#5ec95a', 60, 30, 2.1]]) { g.fillStyle = col; g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, H0 + off - amp * Math.sin(x / w * 2 * Math.PI * 2 + ph)); g.lineTo(w, h); g.closePath(); g.fill(); g.stroke(); }
  for (let k = 0; k < 3; k++) { const x = 90 + k * 380 + r2() * 60, y = H0 + 70; g.fillStyle = '#9a6a3a'; g.strokeStyle = ink; g.lineWidth = 6; g.fillRect(x - 12, y - 60, 24, 110); g.strokeRect(x - 12, y - 60, 24, 110); g.fillStyle = k % 2 ? '#3fbf5a' : '#6ad65c'; g.beginPath(); g.arc(x, y - 105, 62, 0, 7); g.fill(); g.stroke(); }
  for (let k = 0; k < 9; k++) { const x = 40 + k * 115 + r2() * 40, y = h - 70 - r2() * 60; g.strokeStyle = '#2f8f3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 60); g.stroke(); g.fillStyle = PAL[(k + m) % PAL.length]; for (let q = 0; q < 5; q++) { const a = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(a) * 13, y + Math.sin(a) * 13, 10, 0, 7); g.fill(); } g.fillStyle = '#ffd93b'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); }
  g.fillStyle = '#ffffff'; g.fillRect(0, h - 26, w, 26); g.fillStyle = PAL[m]; g.fillRect(0, h - 22, w, 14);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ roughness: 0.84, map: t });
}
const MURALS = [0, 1, 2, 3, 4, 5].map(mural);
const concrete = new THREE.MeshStandardMaterial({ color: 0xffffff, map: pitTex, roughness: 0.95 });
const TUNNEL = { z: 1.75, y: 3.3, w: 3.5, h: 7.9 };
const wallBack = toon(0xf4efe6);
// Wand aus Feldern: von (x0,z0) nach (x1,z1), Wandbild von y=yb bis WH, darunter Beton bis -40
function wall(a, b, yb = 0, holes = []) {
  const d = b.clone().sub(a), L = d.length(), n = Math.ceil(L / PW), dir = d.clone().normalize();
  const nrm = new THREE.Vector3(dir.z, 0, -dir.x); // zeigt in die Halle
  for (let i = 0; i < n; i++) {
    const w = L / n, c = a.clone().addScaledVector(dir, (i + 0.5) * w);
    const g = new THREE.Group(); g.position.copy(c); g.rotation.y = Math.atan2(nrm.x, nrm.z); scene.add(g);
    const lxDir = new THREE.Vector3(Math.cos(g.rotation.y), 0, -Math.sin(g.rotation.y));
    const hole = holes.find(H => Math.abs(H.p.clone().sub(c).dot(lxDir)) < w / 2 + H.w / 2 - 0.01);   // auch Felder, die das Loch nur teilweise schneiden
    const hasHole = !!hole; const hl = hole ? hole.p.clone().sub(c).dot(lxDir) : 0; const HW = hole ? hole.w : 0, HT = hole ? hole.top : 0;
    let geo;
    if (hasHole) {   // Wandfeld mit echtem Loch für den Gondel-Tunnel
      const H0 = yb, H1 = HALL.WH; const x0 = Math.max(hl - HW / 2, -w / 2), x1 = Math.min(hl + HW / 2, w / 2), y0 = H0, y1 = Math.min(HT, H1 - 0.3);
      const pts = [[-w / 2, H0], [x0, H0], [x0, y1], [x1, y1], [x1, H0], [w / 2, H0], [w / 2, H1], [-w / 2, H1]].filter((p, k, A) => k === 0 || Math.hypot(p[0] - A[k - 1][0], p[1] - A[k - 1][1]) > 1e-4);
      const sh = new THREE.Shape(); sh.moveTo(...pts[0]); for (const p of pts.slice(1)) sh.lineTo(...p); sh.closePath();
      geo = new THREE.ShapeGeometry(sh); const pa = geo.attributes.position, uv = geo.attributes.uv; for (let k = 0; k < pa.count; k++) uv.setXY(k, (pa.getX(k) + w / 2) / w, (pa.getY(k) - H0) / (H1 - H0)); uv.needsUpdate = true;
      const pm = new THREE.Mesh(geo, MURALS[(i + Math.abs(Math.round(a.x * 3 + a.z * 7))) % 6]); pm.position.z = 0.02; g.add(pm);
      // dicke Wand um das Loch (Laibung), damit man die Wandstärke sieht
      for (const [bw, bh, bx, by] of [[w, H1 - y1, 0, (y1 + H1) / 2], [w, 41 + H0, 0, (H0 - 41) / 2], [x0 + w / 2, y1 - y0, (x0 - w / 2) / 2, (y0 + y1) / 2], [w / 2 - x1, y1 - y0, (x1 + w / 2) / 2, (y0 + y1) / 2]]) { if (bw < 0.01) continue; const bk = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.5), wallBack); bk.position.set(bx, by, -0.25); g.add(bk); }
    } else {
      const pm = new THREE.Mesh(new THREE.PlaneGeometry(w, HALL.WH - yb), MURALS[(i + Math.abs(Math.round(a.x * 3 + a.z * 7))) % 6]);
      pm.position.set(0, yb + (HALL.WH - yb) / 2, 0.02); g.add(pm);
      const back = new THREE.Mesh(new THREE.BoxGeometry(w, HALL.WH + 41, 0.4), wallBack); back.position.set(0, (HALL.WH - 41) / 2, -0.2); g.add(back);
    }
    if (yb < 0 || true) { const low = new THREE.Mesh(new THREE.PlaneGeometry(w, 40 + yb), concrete); low.position.set(0, yb - (40 + yb) / 2, 0.03); g.add(low); }
  }
}
const { X, Z0, EDGE, FAR, Z1, WH } = HALL;
const V3 = (x, z) => new THREE.Vector3(x, 0, z);
// Seitenwände über die ganze Länge; im Bereich des Abgrunds geht das Wandbild bis y=0 und darunter dunkler Beton
const TOP = TUNNEL.y + TUNNEL.h / 2;
wall(V3(-X, Z0), V3(-X, -0.3), 0); wall(V3(-X, -0.3), V3(-X, Z1), 0, [{ p: V3(-X, TUNNEL.z), w: TUNNEL.w, top: TOP }]);
wall(V3(X, Z1), V3(X, -0.3), 0, [{ p: V3(X, TUNNEL.z), w: TUNNEL.w, top: TOP }]); wall(V3(X, -0.3), V3(X, Z0), 0);
wall(V3(X, Z0), V3(-X, Z0), 0);
wall(V3(-X, Z1), V3(X, Z1), 0, [{ p: V3(0, Z1), w: 2.3, top: 3.3 }]);
// Sockelleiste auf den Plattformen
for (const [z0, z1] of [[Z0, EDGE], [FAR, Z1]]) for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.3, z1 - z0), toon(0xffffff)); b.position.set(s * (X - 0.06), 0.15, (z0 + z1) / 2); scene.add(b); }
// Decke: gemalter Himmel, gedimmt
const skyTex = canvasTex(2048, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3fa9ff'); gr.addColorStop(1, '#9fd8ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let k = 0; k < 22; k++) cloud(g, (k * 131) % w, (k * 71) % h, 40 + (k % 4) * 14); });
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, Z1 - Z0), new THREE.MeshBasicMaterial({ map: skyTex, color: 0x262c36, fog: false })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, HALL.CEIL, (Z0 + Z1) / 2); scene.add(ceil);
{ const cr = new THREE.Mesh(new THREE.BoxGeometry(2 * X, 0.3, 0.3), toon(0xffffff)); for (const z of [Z0 + 0.15, Z1 - 0.15]) { const c = cr.clone(); c.position.set(0, WH, z); scene.add(c); } }

// ---------- Böden ----------
const floorTex = canvasTex(1024, 1024, (g, w, h) => {
  const n = 4, s = w / n, cols = ['#ff7b7b', '#ffd25a', '#6cc7ff', '#7fdc7a', '#b58cff', '#ffa45c'];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = cols[(i * 3 + j * 2) % cols.length]; g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = 'rgba(40,30,60,0.35)'; g.lineWidth = 4;
  for (let i = 0; i <= n; i++) for (let j = 0; j < n; j++) {
    const x = i * s, y0 = j * s; g.beginPath(); g.moveTo(x, y0); for (let k = 0; k < 4; k++) { const yy = y0 + (k + 0.5) * s / 4; g.lineTo(x, yy - 18); g.arc(x + ((k + i) % 2 ? 14 : -14), yy, 18, -Math.PI / 2, Math.PI / 2, (k + i) % 2 === 0); g.lineTo(x, yy + 18); } g.lineTo(x, y0 + s); g.stroke();
    const y = i * s, x0 = j * s; g.beginPath(); g.moveTo(x0, y); for (let k = 0; k < 4; k++) { const xx = x0 + (k + 0.5) * s / 4; g.lineTo(xx - 18, y); g.arc(xx, y + ((k + i) % 2 ? 14 : -14), 18, Math.PI, 0, (k + i) % 2 === 1); g.lineTo(xx + 18, y); } g.lineTo(x0 + s, y); g.stroke();
  }
  for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.06})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
});
function floorMesh(z0, z1) { const t = floorTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2 * X / 3.2, (z1 - z0) / 3.2); const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, z1 - z0), new THREE.MeshStandardMaterial({ roughness: 0.82, map: t })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0, (z0 + z1) / 2); scene.add(m); return m; }
floorMesh(Z0, EDGE); floorMesh(FAR, Z1);
// Kanten der Plattformen: dicke Platte (Puzzlematten-Kante) + Zuckerstangen-Bordstein + dunkle Abbruchkante
const stripeTex = canvasTex(512, 64, (g, w, h) => { for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#ff3b45'; g.beginPath(); g.moveTo(k * 32 - 32, h); g.lineTo(k * 32, 0); g.lineTo(k * 32 + 32, 0); g.lineTo(k * 32, h); g.fill(); } }, [6, 1]);
for (const [z, s] of [[EDGE, 1], [FAR, -1]]) {
  const slab = new THREE.Mesh(new THREE.BoxGeometry(2 * X, 1.2, 0.5), toon(0x2a2732)); slab.position.set(0, -0.612, z - s * 0.25); scene.add(slab);
  const deep = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, 40), concrete); deep.position.set(0, -21.25, z + s * 0.002); if (s < 0) deep.rotation.y = Math.PI; scene.add(deep);
  for (const side of [-1, 1]) { const len = X - 1.0; const curb = new THREE.Mesh(new THREE.BoxGeometry(len, 0.16, 0.22), new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.6 })); curb.position.set(side * (1.0 + len / 2), 0.08, z - s * 0.13); scene.add(curb); }
}
// tiefer Grund: schwarz
{ const b = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, FAR - EDGE), new THREE.MeshBasicMaterial({ color: 0x020203 })); b.rotation.x = -Math.PI / 2; b.position.set(0, -42, (EDGE + FAR) / 2); scene.add(b); }

// ---------- Station: Querträger (Schiene) mit Tunnel rechts/links ----------
const yellow = toon(0xffc83a), red = toon(0xff4a4f), blue = toon(0x3db8ff), dark = toon(0x2a2440, { roughness: 0.5 });
export const RAIL_Z = DOCK.z;
for (const zz of [RAIL_Z, FAR - (RAIL_Z - EDGE)]) {
  const beam = new THREE.Mesh(new RoundedBoxGeometry(2 * X + 0.4, 0.55, 0.7, 3, 0.12), yellow); beam.position.set(0, CABLE_Y + 0.62, zz); scene.add(beam);
  for (let k = -10; k <= 10; k += 2) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.56, 0.72), red); st.position.set(k, CABLE_Y + 0.62, zz); scene.add(st); }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(2 * X + 0.4, 0.08, 0.16), toon(0x9aa0aa, { metalness: 0.6, roughness: 0.35 })); rail.position.set(0, CABLE_Y + 0.3, zz); scene.add(rail);
  // Seilscheibe in der Mitte
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.1, 10, 32), dark); wheel.position.set(0, CABLE_Y + 0.2, zz + (zz > 10 ? -0.45 : 0.45)); scene.add(wheel);
  const hubm = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.25, 16), red); hubm.rotation.x = Math.PI / 2; hubm.position.copy(wheel.position); scene.add(hubm);
}
// Tunnel-Öffnungen in den Seitenwänden (Gondel-Garage)
for (const s of [-1, 1]) {
  // Schacht: 26 m tief, innen dunkler Beton mit Rippen, Schiene läuft weiter, Licht verliert sich nach hinten
  const tunMat = new THREE.MeshBasicMaterial({ color: 0x121317, side: THREE.BackSide, fog: false });   // unbeleuchtet: der Hallen-Spot darf hier nicht hinein
  const tun = new THREE.Mesh(new THREE.BoxGeometry(26, TUNNEL.h + 0.4, TUNNEL.w + 0.3), tunMat); tun.position.set(s * (X + 13), TUNNEL.y, TUNNEL.z); scene.add(tun);
  for (let k = 1; k < 13; k++) { const rib = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, TUNNEL.w + 0.3), new THREE.MeshBasicMaterial({ color: 0x1d1e24, fog: false })); rib.position.set(s * (X + k * 2), TUNNEL.y + TUNNEL.h / 2 + 0.05, TUNNEL.z); scene.add(rib); }
  const trail = new THREE.Mesh(new THREE.BoxGeometry(26, 0.5, 0.7), new THREE.MeshBasicMaterial({ color: 0x24252b, fog: false })); trail.position.set(s * (X + 13), CABLE_Y + 0.62, RAIL_Z); scene.add(trail);
  { const fadeC = document.createElement('canvas'); fadeC.width = 256; fadeC.height = 4; const fx = fadeC.getContext('2d'); const gr = fx.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.35, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); fx.fillStyle = gr; fx.fillRect(0, 0, 256, 4);
    const ft = new THREE.CanvasTexture(fadeC); const fm = new THREE.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    for (const [ry, py, pz, w, h, rx] of [[0, TUNNEL.y, TUNNEL.z - TUNNEL.w / 2 + 0.02, 26, TUNNEL.h, 0], [Math.PI, TUNNEL.y, TUNNEL.z + TUNNEL.w / 2 - 0.02, 26, TUNNEL.h, 0]]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), fm); pl.position.set(s * (X + 13), py, pz); pl.rotation.y = ry; if (s < 0) pl.scale.x = -1; scene.add(pl); }
    for (const yy of [TUNNEL.y - TUNNEL.h / 2 + 0.02, TUNNEL.y + TUNNEL.h / 2 - 0.02]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(26, TUNNEL.w), fm); pl.rotation.x = yy > TUNNEL.y ? Math.PI / 2 : -Math.PI / 2; pl.position.set(s * (X + 13), yy, TUNNEL.z); if (s < 0) pl.scale.x = -1; scene.add(pl); }
    const endP = new THREE.Mesh(new THREE.PlaneGeometry(TUNNEL.w + 0.4, TUNNEL.h + 0.5), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false })); endP.position.set(s * (X + 25.9), TUNNEL.y, TUNNEL.z); endP.rotation.y = -s * Math.PI / 2; scene.add(endP); }
  const tl = new THREE.PointLight(0xffd9a0, 4, 4.5, 2); tl.position.set(s * (X + 1.2), TUNNEL.y + 2.6, TUNNEL.z); scene.add(tl);
  { const tw = TUNNEL.w, top = Math.min(TUNNEL.y + TUNNEL.h / 2, WH - 0.3); for (const [w, h, dz, cy] of [[0.3, top + 0.3, -tw / 2 - 0.15, top / 2], [0.3, top + 0.3, tw / 2 + 0.15, top / 2], [tw + 0.6, 0.35, 0, top + 0.17]]) { const f = new THREE.Mesh(new RoundedBoxGeometry(0.24, h, w, 2, 0.06), s > 0 ? red : blue); f.position.set(s * (X - 0.12), cy, RAIL_Z + dz); scene.add(f); } }
}
// Ziel: leuchtende Tür am anderen Ende
{ const room = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.4, 5), new THREE.MeshStandardMaterial({ color: 0xbfffd0, emissive: 0x4fbf6a, emissiveIntensity: 0.7, roughness: 0.8, side: THREE.BackSide })); room.position.set(0, 1.7, Z1 + 2.5); scene.add(room);
  const gl = new THREE.PointLight(0x9dffb8, 30, 14, 2); gl.position.set(0, 2, Z1 - 1.5); scene.add(gl);
  for (const [w, h, x, y] of [[0.3, 3.5, -1.25, 1.75], [0.3, 3.5, 1.25, 1.75], [2.8, 0.3, 0, 3.4]]) { const f = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.2, 2, 0.06), toon(0x5cd65c)); f.position.set(x, y, Z1 - 0.15); scene.add(f); } }

// ---------- Seil (mit Durchhang, kann nach dem Riss peitschen) ----------
const CA = new THREE.Vector3(0, CABLE_Y, RAIL_Z + 0.5), CB = new THREE.Vector3(0, CABLE_Y, FAR - (RAIL_Z - EDGE) - 0.5);
export function cableY(z) { const u = (z - CA.z) / (CB.z - CA.z); return CABLE_Y - 1.1 * 4 * u * (1 - u); }
const cableMat = toon(0x222428, { metalness: 0.5, roughness: 0.4 });
const cablePts = n => Array.from({ length: n }, (_, i) => { const z = CA.z + (CB.z - CA.z) * i / (n - 1); return new THREE.Vector3(0, cableY(z), z); });
export const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts(60)), 120, 0.045, 8), cableMat); scene.add(cable);
const cable2 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts(60).map(p => p.clone().add(new THREE.Vector3(0, 0.75, 0)))), 120, 0.025, 6), cableMat); scene.add(cable2);
// Peitschen: Seil schwingt nach dem Riss bei zSnap
export function cableWhip(amp, t, zSnap) {
  const pts = cablePts(80).map(p => { const d = Math.abs(p.z - zSnap); const env = Math.exp(-d * 0.18) * amp; p.y += env * Math.sin(t * 9 - d * 0.9); p.x += env * 0.4 * Math.cos(t * 7 - d * 0.7); return p; });
  cable.geometry.dispose(); cable.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.045, 8);
}

// ---------- Gondel (Spielzeug-Kabine) ----------
const CW = 3.0, CD = 2.6, CH = 2.3; export const CAB = { CW, CD, CH, FLOOR: 0.12 };
function textTex(txt, bg, fg, w = 512, h = 256, font = 'Anton', size = 190) { return canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.font = `900 ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.fillText(txt, w / 2, h / 2 + 10); }); }
function discTex(n, col) { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = ink; g.stroke(); g.font = '900 170px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(n, 128, 140); }); }
const glassMat = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.1, envMap: envTex, envMapIntensity: 1.2, depthWrite: false, side: THREE.DoubleSide });
export function makeGondola(colHex, num) {
  const G = { root: new THREE.Group(), num };  // root = Laufwerk am Seil
  const body = new THREE.Group(); G.root.add(body); G.body = body;   // schwingt um das Laufwerk
  const cabin = new THREE.Group(); cabin.position.y = -CABLE_Y; body.add(cabin); G.cabin = cabin;   // Kabinenboden bei y=0 (angedockt)
  const col = toon(colHex), colD = toon(new THREE.Color(colHex).multiplyScalar(0.72).getHex()), white = toon(0xfdf6e8);
  // Boden
  const fl = new THREE.Mesh(new RoundedBoxGeometry(CW, 0.2, CD, 2, 0.06), colD); fl.position.y = 0.02; cabin.add(fl);
  const fin = new THREE.Mesh(new THREE.PlaneGeometry(CW - 0.2, CD - 0.2), toon(0x9fd8ff)); fin.rotation.x = -Math.PI / 2; fin.position.y = CAB.FLOOR + 0.005; cabin.add(fin);
  const under = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), col); under.scale.set(CW / 2, 0.35, CD / 2); under.position.y = -0.06; cabin.add(under);
  // Brüstung (unten farbig) – Türseite (-z) mit Öffnung
  const LH = 1.0;
  const addB = (w, d, x, z) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, LH, d, 2, 0.05), col); m.position.set(x, LH / 2 + 0.1, z); cabin.add(m); return m; };
  addB(CW, 0.1, 0, CD / 2 - 0.05); addB(0.1, CD, -CW / 2 + 0.05, 0); addB(0.1, CD, CW / 2 - 0.05, 0);
  const DOORW = 1.5; const sideW = (CW - DOORW) / 2; addB(sideW, 0.1, -(DOORW / 2 + sideW / 2), -CD / 2 + 0.05); addB(sideW, 0.1, DOORW / 2 + sideW / 2, -CD / 2 + 0.05);
  // Fenster + Pfosten
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = new THREE.Mesh(new RoundedBoxGeometry(0.16, CH - LH, 0.16, 2, 0.05), white); p.position.set(x * (CW / 2 - 0.08), LH + 0.1 + (CH - LH) / 2, z * (CD / 2 - 0.08)); cabin.add(p); }
  for (const [w, x, z, ry] of [[CW - 0.2, 0, CD / 2 - 0.05, 0], [CD - 0.2, -CW / 2 + 0.05, 0, Math.PI / 2], [CD - 0.2, CW / 2 - 0.05, 0, Math.PI / 2], [sideW - 0.1, -(DOORW / 2 + sideW / 2), -CD / 2 + 0.05, 0], [sideW - 0.1, DOORW / 2 + sideW / 2, -CD / 2 + 0.05, 0]]) {
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(w, CH - LH - 0.1), glassMat); gp.position.set(x, LH + 0.1 + (CH - LH) / 2, z); gp.rotation.y = ry; cabin.add(gp); }
  for (const [w, d, x, z] of [[CW + 0.04, 0.1, 0, CD / 2 - 0.03], [sideW, 0.1, -(DOORW / 2 + sideW / 2), -CD / 2 + 0.03], [sideW, 0.1, DOORW / 2 + sideW / 2, -CD / 2 + 0.03], [0.1, CD + 0.04, -CW / 2 + 0.03, 0], [0.1, CD + 0.04, CW / 2 - 0.03, 0]]) { const rl = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), white); rl.position.set(x, LH + 0.12, z); cabin.add(rl); }
  // Dach
  const roof = new THREE.Mesh(new RoundedBoxGeometry(CW + 0.3, 0.32, CD + 0.3, 3, 0.12), toon(0xffc83a)); roof.position.y = CH + 0.25; cabin.add(roof);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xffc83a)); dome.scale.set(CW / 2, 0.35, CD / 2); dome.position.y = CH + 0.38; cabin.add(dome);
  // Innenlicht (Deckenleuchte, schwach)
  const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), new THREE.MeshBasicMaterial({ color: 0xfff1d6 })); lamp.rotation.x = Math.PI / 2; lamp.position.y = CH + 0.08; cabin.add(lamp);
  // Nummernscheiben + MAX-4-Schild
  for (const [x, z, ry] of [[CW / 2 + 0.01, 0, Math.PI / 2], [-CW / 2 - 0.01, 0, -Math.PI / 2], [0, CD / 2 + 0.01, 0]]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.36, 32), new THREE.MeshStandardMaterial({ map: discTex(num, '#' + new THREE.Color(colHex).getHexString()), roughness: 0.5 })); d.position.set(x, 0.6, z); d.rotation.y = ry; cabin.add(d); }
  const signT = textTex('MAX 4', '#ffd93b', '#1a1420', 512, 200, 'Anton', 150);
  const sign = new THREE.Mesh(new RoundedBoxGeometry(1.25, 0.48, 0.08, 2, 0.04), [toon(0xffd93b), toon(0xffd93b), toon(0xffd93b), toon(0xffd93b), toon(0xffd93b), new THREE.MeshStandardMaterial({ map: signT, emissiveMap: signT, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.5 })]);
  sign.position.set(0, CH - 0.02, -CD / 2 - 0.12); cabin.add(sign); G.sign = sign;
  // Schiebetüren (zwei Flügel, gleiten nach außen)
  G.doors = [];
  for (const s of [-1, 1]) { const dg = new THREE.Group(); cabin.add(dg); const lo = new THREE.Mesh(new RoundedBoxGeometry(DOORW / 2, LH, 0.07, 2, 0.03), col); lo.position.y = LH / 2 + 0.1; dg.add(lo); const gp = new THREE.Mesh(new THREE.PlaneGeometry(DOORW / 2 - 0.1, CH - LH - 0.2), glassMat); gp.position.y = LH + 0.1 + (CH - LH) / 2; dg.add(gp); const fr = new THREE.Mesh(new THREE.BoxGeometry(0.08, CH - 0.1, 0.09), white); fr.position.set(-s * (DOORW / 4 - 0.04), CH / 2 + 0.05, 0); dg.add(fr); dg.position.set(s * DOORW / 4, 0, -CD / 2 - 0.08); G.doors.push({ g: dg, s }); }
  G.setDoor = k => G.doors.forEach(d => { d.g.position.x = d.s * (DOORW / 4 + k * (DOORW / 2 - 0.05)); });
  // Gehänge: Arm vom Dach hoch zum Laufwerk
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, CABLE_Y - CH - 0.45, 12), toon(0x8b929c, { metalness: 0.6, roughness: 0.35 })); arm.position.y = (CH + 0.45 - CABLE_Y) / 2 + 0.0; body.add(arm);
  arm.position.y = -(CABLE_Y - CH - 0.45) / 2; G.arm = arm;
  const joint = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), toon(0xffc83a)); joint.position.y = -(CABLE_Y - CH - 0.5); body.add(joint);
  const trolley = new THREE.Group(); G.root.add(trolley); G.trolley = trolley;
  const tb = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.32, 0.9, 2, 0.06), toon(0x8b929c, { metalness: 0.6, roughness: 0.35 })); tb.position.y = 0.05; trolley.add(tb);
  for (const z of [-0.3, 0.3]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 16), dark); wh.rotation.z = Math.PI / 2; wh.position.set(0, 0.1, z); trolley.add(wh); }
  scene.add(G.root);
  return G;
}

export function enableShadows(root) { root.traverse(o => { if (o.isMesh) { const m = o.material; if (m && !Array.isArray(m) && (m.isShaderMaterial || m.isMeshBasicMaterial || m.transparent)) { o.castShadow = false; o.receiveShadow = false; return; } o.castShadow = true; o.receiveShadow = true; } }); }

// ---------- Bloom / Composer ----------
const rtC = new THREE.WebGLRenderTarget(W * SS, H * SS, { type: THREE.HalfFloatType, samples: HQ ? 4 : 0 });
export const composer = new EffectComposer(renderer, rtC);
composer.setPixelRatio(1); composer.setSize(W * SS, H * SS);
// nur das Ziel des RenderPass braucht MSAA (RenderPass schreibt immer in renderTarget1) → spart Speicher
if (HQ) { composer.renderTarget2.dispose(); composer.renderTarget2 = new THREE.WebGLRenderTarget(W * SS, H * SS, { type: THREE.HalfFloatType, samples: 0 }); composer.writeBuffer = composer.renderTarget2; }
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W * SS / 2, H * SS / 2), 0.35, 0.5 * SS, 0.95));
composer.addPass(new OutputPass());
if (HQ) composer.addPass(new SMAAPass(W * SS, H * SS));

export { THREE, RoundedBoxGeometry, envTex };
