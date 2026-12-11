// 3D-Skyline vor den Fenstern: echte Gebäude-Blöcke mit Fassaden-Texturen, Dachdetails, Straßenraster, Bäume.
// Kein Nebel: Tiefe nur über leichte Luftperspektive (Fassadenfarbe minimal zum Horizont gemischt).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from './assets.js';

function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
// Fassaden-Kachel = 6 m breit × 12 m hoch (2 Achsen × 4 Geschosse)
const FACADES = [
  { wall: '#d8cbb4', win: ['#7fa6c8', '#a8c8e0'], frame: '#f4efe4', cols: 2, kind: 'punch' },     // Beige, Lochfassade
  { wall: '#5e86a8', win: ['#9ec4e0', '#cfe4f4'], frame: '#3a4e62', cols: 3, kind: 'glass' },     // Glas-Vorhangfassade
  { wall: '#a8543a', win: ['#5a7a96', '#8aaac4'], frame: '#efe6da', cols: 2, kind: 'punch' },     // Ziegel
  { wall: '#eeeeea', win: ['#6a8eb0', '#9cbcd8'], frame: '#d0d0cc', cols: 1, kind: 'ribbon' },    // Weiß, Fensterbänder
  { wall: '#2e3a48', win: ['#4a6a88', '#7a9ab8'], frame: '#1e2630', cols: 3, kind: 'glass' },     // dunkler Glasturm
  { wall: '#c8bca8', win: ['#7a96b0', '#a4bed4'], frame: '#8a7a64', cols: 2, kind: 'punch' },     // Sandstein
];
function facadeTex(f, seed) {
  const r = rng(seed); const lit = [];
  const map = canvas(256, 512, (x, w, h) => {
    x.fillStyle = f.wall; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)'; x.fillRect(r() * w, r() * h, 2, 2); }
    for (let fl = 0; fl < 4; fl++) {
      const y0 = fl * 128;
      if (f.kind === 'ribbon') { x.fillStyle = f.frame; x.fillRect(0, y0 + 30, w, 70); const g = x.createLinearGradient(0, y0 + 34, 0, y0 + 96); g.addColorStop(0, f.win[1]); g.addColorStop(1, f.win[0]); x.fillStyle = g; x.fillRect(0, y0 + 36, w, 58); x.fillStyle = f.frame; for (let k = 0; k < 6; k++) x.fillRect(k * 43, y0 + 36, 4, 58); lit.push([0, y0 + 36, w, 58]); continue; }
      const n = f.kind === 'glass' ? f.cols * 2 : f.cols * 2; const cw = w / n;
      for (let c = 0; c < n; c++) {
        const gx = c * cw + (f.kind === 'glass' ? 2 : cw * 0.22), gw = f.kind === 'glass' ? cw - 4 : cw * 0.56, gy = y0 + (f.kind === 'glass' ? 6 : 26), gh = f.kind === 'glass' ? 116 : 78;
        x.fillStyle = f.frame; x.fillRect(gx - 4, gy - 4, gw + 8, gh + 8);
        const g = x.createLinearGradient(0, gy, 0, gy + gh); g.addColorStop(0, f.win[1]); g.addColorStop(1, f.win[0]); x.fillStyle = g; x.fillRect(gx, gy, gw, gh);
        x.fillStyle = 'rgba(255,255,255,0.18)'; x.beginPath(); x.moveTo(gx, gy + gh * 0.6); x.lineTo(gx + gw * 0.6, gy); x.lineTo(gx + gw * 0.85, gy); x.lineTo(gx, gy + gh * 0.9); x.fill();
        if (f.kind !== 'glass') { x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(gx - 4, gy + gh + 4, gw + 8, 5); }
        lit.push([gx, gy, gw, gh]);
      }
      if (f.kind === 'glass') { x.fillStyle = f.frame; x.fillRect(0, y0 + 122, w, 8); }
    }
  });
  const emis = canvas(256, 512, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); lit.forEach(([a, b, c, d]) => { if (r() < 0.42) { const warm = r(); x.fillStyle = warm < 0.7 ? `rgb(255,${200 + (r() * 40 | 0)},${120 + (r() * 60 | 0)})` : 'rgb(200,225,255)'; x.globalAlpha = 0.5 + r() * 0.5; x.fillRect(a, b, c, d); x.globalAlpha = 1; } }); });
  return { map, emis };
}
/** Box mit Welt-UVs: Fassade kachelt in 6 × 12 m */
function bldGeo(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); if (ay > 0.5) { uv.setXY(i, 0.02, 0.02); continue; } const sx = ax > 0.5 ? d : w; uv.setXY(i, uv.getX(i) * sx / 6, uv.getY(i) * h / 12); }
  return g;
}
/**
 * buildCity(scene, { origin, dir, spread, rMin, rMax, groundY, seed, horizon })
 * dir: Richtung (Winkel atan2(x,z)), in der die Stadt vom Ursprung aus liegt.
 */
export function buildCity(scene, o) {
  const r = rng(o.seed || 7); const grp = new THREE.Group(); scene.add(grp);
  const hor = new THREE.Color(o.horizon || 0xf0d8c0);
  const tex = FACADES.map((f, i) => facadeTex(f, 11 + i * 7));
  // Pro Fassadentyp 3 Entfernungsstufen (leichte Luftperspektive)
  const mats = FACADES.map((f, i) => [0, 1, 2].map(k => new THREE.MeshStandardMaterial({ map: tex[i].map, emissiveMap: tex[i].emis, emissive: 0xffd8a0, emissiveIntensity: 0, roughness: f.kind === 'glass' ? 0.25 : 0.8, metalness: f.kind === 'glass' ? 0.3 : 0, envMapIntensity: f.kind === 'glass' ? 1.2 : 0.4, color: new THREE.Color(0xffffff).lerp(hor, k * 0.14) })));
  const roofM = new THREE.MeshStandardMaterial({ color: 0x8a8c90, roughness: 0.95 }), roofD = new THREE.MeshStandardMaterial({ color: 0x5a5e66, roughness: 0.8 });
  const buckets = new Map(); const push = (m, g) => { if (!buckets.has(m)) buckets.set(m, []); buckets.get(m).push(g); };
  const fwd = new THREE.Vector3(Math.sin(o.dir), 0, Math.cos(o.dir)), side = new THREE.Vector3(fwd.z, 0, -fwd.x);
  const cell = 30, gy = o.groundY;
  for (let a = Math.floor(o.rMin / cell); a * cell < o.rMax; a++) for (let b = -40; b <= 40; b++) {
    const depth = a * cell + cell / 2, lat = b * cell; const ang = Math.atan2(lat, depth); if (Math.abs(ang) > o.spread) continue; const dist = Math.hypot(depth, lat); if (dist < o.rMin || dist > o.rMax) continue;
    const nb = r() < 0.35 ? 2 : 1;
    for (let k = 0; k < nb; k++) {
      const w = nb === 2 ? 9 + r() * 5 : 12 + r() * 11, d = 12 + r() * 11; let h = dist < 160 ? 8 + r() * 24 : 16 + r() * 44; if (dist > 200 && r() < 0.12) h = 70 + r() * 80;
      const off = nb === 2 ? (k ? 7.5 : -7.5) : (r() - 0.5) * 4;
      const p = new THREE.Vector3().addScaledVector(fwd, depth + (r() - 0.5) * 4).addScaledVector(side, lat + off).add(o.origin); p.y = gy + h / 2;
      const fi = h > 70 ? (r() < 0.5 ? 1 : 4) : [0, 2, 3, 5, 1][Math.floor(r() * 5)]; const tier = dist < 110 ? 0 : dist < 200 ? 1 : 2;
      const ry = o.dir + (r() < 0.8 ? 0 : 0.3);
      const g = bldGeo(w, h, d); g.rotateY(ry); g.translate(p.x, p.y, p.z); push(mats[fi][tier], g);
      // Dach: Attika, Technikaufbauten, Antennen, teils Stufen (Hochhäuser)
      const roof = new THREE.BoxGeometry(w - 1.2, 0.6, d - 1.2); roof.rotateY(ry); roof.translate(p.x, gy + h + 0.3, p.z); push(roofM, roof);
      for (let q = 0; q < 2 + Math.floor(r() * 3); q++) { const bx = new THREE.BoxGeometry(1.5 + r() * 3, 1 + r() * 2.2, 1.5 + r() * 3); const lp = new THREE.Vector3((r() - 0.5) * (w - 4), 0, (r() - 0.5) * (d - 4)).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); bx.rotateY(ry); bx.translate(p.x + lp.x, gy + h + 0.8, p.z + lp.z); push(roofD, bx); }
      if (h > 70) { const st = bldGeo(w * 0.65, h * 0.18, d * 0.65); st.rotateY(ry); st.translate(p.x, gy + h + h * 0.09, p.z); push(mats[fi][tier], st);
        const ant = new THREE.CylinderGeometry(0.25, 0.4, 14, 6); ant.translate(p.x, gy + h * 1.18 + 7, p.z); push(roofD, ant); }
    }
  }
  // Boden mit Straßenraster
  const groundTex = canvas(512, 512, (x, w, h) => { x.fillStyle = '#7a7e84'; x.fillRect(0, 0, w, h); x.fillStyle = '#4a4e54'; x.fillRect(0, 0, w, 90); x.fillRect(0, 0, 90, h); x.fillStyle = '#d8d4cc'; x.fillRect(90, 90, 14, h); x.fillRect(90, 90, w, 14);
    x.strokeStyle = '#e8e4da'; x.setLineDash([20, 20]); x.lineWidth = 4; x.beginPath(); x.moveTo(0, 45); x.lineTo(w, 45); x.moveTo(45, 0); x.lineTo(45, h); x.stroke(); });
  groundTex.repeat.set(1, 1);
  const gm = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.95 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(o.rMax * 3, o.rMax * 3), gm); ground.rotation.x = -Math.PI / 2; ground.position.set(o.origin.x + fwd.x * o.rMax, gy + 0.02, o.origin.z + fwd.z * o.rMax);
  { const uv = ground.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * o.rMax * 3 / cell, uv.getY(i) * o.rMax * 3 / cell); } grp.add(ground);
  // Bäume entlang der Straßen
  const leaf = new THREE.MeshStandardMaterial({ color: 0x4f8a34, roughness: 0.85, flatShading: true });
  for (let i = 0; i < 260; i++) { const depth = o.rMin + r() * (o.rMax - o.rMin), lat = (r() - 0.5) * 2 * depth * Math.tan(o.spread); const sn = Math.round(lat / cell) * cell - cell / 2 + 2.5;
    const p = new THREE.Vector3().addScaledVector(fwd, depth).addScaledVector(side, sn).add(o.origin); const t = new THREE.IcosahedronGeometry(2.2 + r() * 1.4, 0); t.translate(p.x, gy + 3.5, p.z); push(leaf, t); }
  for (const [m, list] of buckets) { const mesh = new THREE.Mesh(mergeGeometries(list.map(g => g.index ? g.toNonIndexed() : g), false), m); grp.add(mesh); }
  grp.userData.setNight = (on) => mats.flat().forEach(m => { m.emissiveIntensity = on ? 1.4 : 0; });
  return grp;
}
