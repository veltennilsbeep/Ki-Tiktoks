// Basis-Bausteine (aus Level Fun übernommen): Box/Plane mit Welt-UVs, Fahrstuhl, Tür.
import * as THREE from 'three';
import { load, textTex, rng } from './tex.js';

// ---------- Geometrie-Helfer mit Welt-UVs ----------
function boxUV(geo, w, h, d, tile) {
  const uv = geo.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / tile, uv.getY(k) * dims[f][1] / tile); }
  uv.needsUpdate = true; return geo;
}
export function box(parent, w, h, d, x, y, z, mat, tile = 1, o = {}) {
  const m = new THREE.Mesh(boxUV(new THREE.BoxGeometry(w, h, d), w, h, d, tile), mat);
  m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = true; if (o.ry) m.rotation.y = o.ry; parent.add(m); return m;
}
export function plane(parent, w, h, mat, tile, pos, rot, o = {}) {
  const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile + (o.ou || 0), uv.getY(i) * h / tile + (o.ov || 0));
  const m = new THREE.Mesh(g, mat); m.position.copy(pos); m.rotation.set(...rot); m.receiveShadow = true; parent.add(m); return m;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
export const std = (o) => new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, envMapIntensity: 0.4, ...o });
export const COLS = [0xe8304a, 0x2f6fe0, 0xf2c21a, 0x2fb85a, 0xe060b0, 0xff8a1f, 0x8a4ae0];

// Fahrstuhl in einer Wand (lokal: Öffnung bei z=0, Kabine bei -z) – detailliert: Edelstahl gebürstet, Rahmen, Kopfteil mit Anzeige + Pfeilen,
// Türflügel mit Fugen, Gummikante und Trittblech, Schwelle, Ruftableau; innen Holz/Spiegel-Paneele, Handlauf, Lichtdecke, Bedienfeld.
let _brushed = null;
function brushedTex() {
  if (_brushed) return _brushed;
  _brushed = textTex(512, 512, (c, w, h) => { const r = rng(17); c.fillStyle = '#9ea3a8'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const x = r() * w, l = 40 + r() * 260, a = 0.04 + r() * 0.08; c.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(20,24,28,${a})`; c.fillRect(x, r() * h - 40, 1 + r() * 1.5, l); } });
  _brushed.wrapS = _brushed.wrapT = THREE.RepeatWrapping; return _brushed;
}
export function elevator(g, M, x, z, ry, digit = '?') {
  const el = new THREE.Group(); el.position.set(x, 0, z); el.rotation.y = ry; g.add(el);
  const ss = std({ map: brushedTex(), color: 0xe8ecf0, metalness: 0.9, roughness: 0.32, envMapIntensity: 1.1 });
  const ssDark = std({ map: brushedTex(), color: 0x6c7076, metalness: 0.85, roughness: 0.4, envMapIntensity: 0.9 });
  const rubber = std({ color: 0x0c0c0c, roughness: 0.9 });
  const glowA = std({ color: 0x220800, emissive: 0xff6a20, emissiveIntensity: 2.2 });
  // Rahmen: äußere Blende + innere dunkle Laibung
  box(el, 2.2, 0.16, 0.06, 0, 2.5, 0.05, ss, 1); for (const s of [-1, 1]) box(el, 0.16, 2.5, 0.06, s * 1.02, 1.25, 0.05, ss, 1);
  box(el, 1.92, 0.06, 0.2, 0, 2.39, -0.06, ssDark, 1); for (const s of [-1, 1]) box(el, 0.06, 2.36, 0.2, s * 0.91, 1.18, -0.06, ssDark, 1);
  // Kopfteil mit Anzeige und Pfeilen
  box(el, 1.2, 0.32, 0.05, 0, 2.8, 0.06, ssDark, 1);
  const disp = textTex(256, 96, () => {}); const dm = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.13), std({ map: disp, emissiveMap: disp, emissive: 0xffffff, emissiveIntensity: 1.8, color: 0x111111 }));
  dm.position.set(0, 2.8, 0.095); el.add(dm); box(el, 0.4, 0.18, 0.02, 0, 2.8, 0.085, M.black, 1, { cast: false });
  const tri = new THREE.Shape(); tri.moveTo(-0.035, 0); tri.lineTo(0.035, 0); tri.lineTo(0, 0.05); tri.closePath();
  const up = new THREE.Mesh(new THREE.ShapeGeometry(tri), glowA); up.position.set(-0.36, 2.79, 0.09); el.add(up);
  const dn = new THREE.Mesh(new THREE.ShapeGeometry(tri), std({ color: 0x1a0a04, emissive: 0x401004, emissiveIntensity: 0.6 })); dn.rotation.z = PI; dn.position.set(0.36, 2.82, 0.09); el.add(dn);
  const setDisp = (txt, on = 1) => { const c = disp.userData.ctx; c.fillStyle = '#060403'; c.fillRect(0, 0, 256, 96); c.font = 'bold 72px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff3b1a'; c.shadowBlur = 14 * on; c.fillStyle = on > 0.1 ? '#ff5a2a' : '#1a0804'; c.fillText(txt, 128, 52); disp.needsUpdate = true; };
  setDisp(digit);
  // Schwelle
  box(el, 1.82, 0.02, 0.16, 0, 0.01, -0.02, ss, 1, { cast: false }); for (let i = 0; i < 3; i++) box(el, 1.8, 0.004, 0.008, 0, 0.022, -0.07 + i * 0.05, rubber, 1, { cast: false });
  // Türflügel (Gruppe pro Flügel)
  const doors = [];
  for (const s of [-1, 1]) {
    const d = new THREE.Group(); d.position.set(s * 0.45, 0, -0.09); el.add(d);
    box(d, 0.9, 2.34, 0.035, 0, 1.17, 0, ss, 0.8);
    box(d, 0.9, 0.28, 0.006, 0, 0.16, 0.02, ssDark, 1, { cast: false }); // Trittblech
    for (const y of [0.32, 2.2]) box(d, 0.86, 0.006, 0.004, 0, y, 0.019, rubber, 1, { cast: false });
    box(d, 0.006, 1.86, 0.004, -s * 0.38, 1.26, 0.019, rubber, 1, { cast: false });
    box(d, 0.012, 2.34, 0.04, -s * 0.445, 1.17, 0, rubber, 1, { cast: false }); // Gummikante an der Mittelfuge
    doors.push(d);
  }
  // Ruftableau rechts
  const cp = new THREE.Group(); cp.position.set(1.32, 1.15, 0.03); el.add(cp);
  box(cp, 0.12, 0.26, 0.015, 0, 0, 0, ss, 1, { cast: false });
  for (const [y, lit] of [[0.05, true], [-0.05, false]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 20), lit ? glowA : std({ color: 0x777777, metalness: 0.9, roughness: 0.3 })); b.rotation.x = PI / 2; b.position.set(0, y, 0.012); cp.add(b); }
  // Kabine
  const car = new THREE.Group(); car.position.z = -1.5; el.add(car);
  const wood = M.wood;
  box(car, 1.9, 0.05, 2.7, 0, -0.02, 0, std({ color: 0x2a2a2c, roughness: 0.7, normalMap: load('concrete_floor_01_nor', false) }), 1.2);
  box(car, 1.9, 0.05, 2.7, 0, 2.62, 0, ssDark, 1);
  for (const sx of [-1, 1]) { box(car, 0.05, 2.6, 2.7, sx * 0.95, 1.3, 0, ss, 1); for (let i = 0; i < 3; i++) box(car, 0.012, 1.5, 0.78, sx * 0.92, 1.45, -0.9 + i * 0.9, wood, 1); }
  box(car, 1.9, 2.6, 0.05, 0, 1.3, -1.35, ss, 1);
  const mir = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.4), std({ color: 0xbfc6cc, metalness: 1, roughness: 0.06, envMapIntensity: 1.4 })); mir.position.set(0, 1.55, -1.32); car.add(mir);
  for (const sx of [-1, 0, 1]) { const rl = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, sx ? 2.3 : 1.6, 12), ss); if (sx) { rl.rotation.x = PI / 2; rl.position.set(sx * 0.88, 0.92, -0.1); } else { rl.rotation.z = PI / 2; rl.position.set(0, 0.92, -1.27); } car.add(rl); }
  for (let ix = -1; ix <= 1; ix++) for (let iz = 0; iz < 3; iz++) { const sp = new THREE.Mesh(new THREE.CircleGeometry(0.06, 20), M.tube); sp.rotation.x = PI / 2; sp.position.set(ix * 0.55, 2.59, -0.9 + iz * 0.85); car.add(sp); }
  const ip = new THREE.Group(); ip.position.set(0.9, 1.2, 1.0); ip.rotation.y = -PI / 2; car.add(ip);
  box(ip, 0.22, 0.6, 0.015, 0, 0, 0, ssDark, 1, { cast: false });
  for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.01, 16), i === 5 ? glowA : std({ color: 0x8a8a8a, metalness: 0.9, roughness: 0.3 })); b.rotation.x = PI / 2; b.position.set((i % 2 ? 0.05 : -0.05), 0.2 - Math.floor(i / 2) * 0.1, 0.012); ip.add(b); }
  const carLight = new THREE.PointLight(0xfff2e6, 2.5, 3.5, 2); carLight.position.set(0, 2.3, -0.2); car.add(carLight);
  el.userData = { doors, setDisp, car, carLight };
  return el;
}
export function setDoors(el, open) { el.userData.doors.forEach((d, i) => { const s = i ? 1 : -1; d.position.x = s * (0.45 + 0.86 * open); }); }

// Normale Tür (lokal: Wand bei z=0, Innenseite +z). Flügel öffnet nach +z.
export function door(g, M, x, z, ry, mat, w = 1.0) {
  const d = new THREE.Group(); d.position.set(x, 0, z); d.rotation.y = ry; g.add(d);
  box(d, 0.1, 2.3, 0.14, -w / 2 - 0.05, 1.15, 0, M.trim, 1); box(d, 0.1, 2.3, 0.14, w / 2 + 0.05, 1.15, 0, M.trim, 1); box(d, w + 0.2, 0.1, 0.14, 0, 2.3, 0, M.trim, 1);
  const hinge = new THREE.Group(); hinge.position.set(-w / 2, 0, 0.0); d.add(hinge);
  const leaf = box(hinge, w, 2.24, 0.05, w / 2, 1.12, 0, mat, 1);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), M.steel); knob.position.set(w - 0.1, 1.02, 0.05); hinge.add(knob);
  const knob2 = knob.clone(); knob2.position.z = -0.05; hinge.add(knob2);
  d.userData = { hinge, leaf }; return d;
}

