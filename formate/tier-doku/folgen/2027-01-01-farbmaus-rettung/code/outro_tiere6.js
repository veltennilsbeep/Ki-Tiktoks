// Outro-Tiere ab Folge 14 (Telefon: Nymphensittich vs. Kampffisch): Kampffisch aus Videos/04 Kampffisch/code/fisch.js (buildBetta/poseBetta),
// Nymphensittich = makeSittichHQ('n') aus sittich.js (grau, gelbe Haube, orange Wangen)
import * as THREE from 'three';
import { mat, add as add0, group, canvasTex } from './engine.js';
import { makeSittichHQ, poseSittich } from './sittich.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const BETTA_S = 1.0;
export const makeNymph = () => makeSittichHQ('n');
export const poseNymph = poseSittich;
// ---------- Betta ----------
function finTex(c1, c2) {
  return canvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(0, h / 2, 10, 0, h / 2, w); gr.addColorStop(0, c1); gr.addColorStop(0.55, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 3; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2 + i * 34); g.stroke(); }
  });
}
function bodyTex(c1, c2, c3) {
  return canvasTex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c1); gr.addColorStop(0.6, c2); gr.addColorStop(1, c3); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 2; for (let y = 20; y < h - 20; y += 12) for (let x = (y / 12 % 2) * 8; x < w; x += 16) { g.beginPath(); g.arc(x, y, 6, 0.2, Math.PI - 0.2); g.stroke(); }
  });
}
function finShape(pts) { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i += 2) s.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); s.closePath(); const g = new THREE.ShapeGeometry(s, 12); g.rotateY(-Math.PI / 2); return g; }
// planar UVs for fins (x/y of the shape before the rotation -> now z/y)
function finUV(g) { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, -p.getZ(i) / 0.065, 0.5 + p.getY(i) / 0.09); uv.needsUpdate = true; return g; }

export function buildBetta(kind = 'blue') {
  const C = kind === 'blue' ? ['#1f3fb8', '#2f5fe0', '#6f9af0', '#2f5fe0', '#e0476b'] : ['#a8201f', '#d83a3a', '#f07a6a', '#d83a3a', '#6b1a7a'];
  const grp = 'betta_' + kind;
  const o = new THREE.Group(), b = new THREE.Group(); o.add(b);   // b: body pivot (pitch / roll)
  const bm = new THREE.MeshLambertMaterial({ map: bodyTex(C[0], C[1], C[2]) });
  const fm = new THREE.MeshLambertMaterial({ map: finTex(C[3], C[4]), side: THREE.DoubleSide });
  const O = { grp };
  add(b, new THREE.SphereGeometry(1, 24, 16), bm, [0, 0, 0], 0, [0.0078, 0.0128, 0.028], { group: grp });
  add(b, new THREE.SphereGeometry(1, 16, 12), bm, [0, -0.0005, 0.016], 0, [0.0066, 0.0095, 0.012], { group: grp });   // head
  // tail on a pivot at the peduncle
  const tp = group(b, [0, 0, -0.024]); O.tail = tp;
  O.tailMesh = add(tp, finUV(finShape([[0, -0.006], [-0.016, -0.026], [-0.04, -0.03], [-0.052, 0], [-0.04, 0.03], [-0.016, 0.026], [0, 0.006]])), fm, [0, 0, 0], 0, 1, { group: grp, cast: false });
  const dp = group(b, [0, 0.009, 0.004]); O.dorsal = dp;
  add(dp, finUV(finShape([[0.004, 0], [-0.002, 0.016], [-0.024, 0.022], [-0.03, 0.01], [-0.026, -0.002]])), fm, [0, 0, 0], 0, 1, { group: grp, cast: false });
  const ap = group(b, [0, -0.009, 0.01]); O.anal = ap;
  add(ap, finUV(finShape([[0.004, 0], [-0.004, -0.019], [-0.03, -0.024], [-0.038, -0.01], [-0.03, 0.002]])), fm, [0, 0, 0], 0, 1, { group: grp, cast: false });
  O.pelvic = [-1, 1].map(sx => { const p = group(b, [sx * 0.003, -0.009, 0.015], [0, 0, sx * 0.15]); add(p, finUV(finShape([[0.002, 0], [0.0, -0.01], [-0.008, -0.026], [-0.004, -0.012], [-0.002, 0]])), fm, [0, 0, 0], 0, 1, { group: grp, cast: false }); return p; });
  O.pect = [-1, 1].map(sx => { const p = group(b, [sx * 0.0068, -0.002, 0.012], [0, sx * 0.5, 0]); add(p, new THREE.CircleGeometry(0.006, 12), new THREE.MeshLambertMaterial({ color: C[2], side: THREE.DoubleSide, transparent: true, opacity: 0.8 }), [0, 0, -0.005], [0, Math.PI / 2, 0], [1, 0.6, 1], { group: grp, cast: false }); return p; });
  // eyes, mouth
  for (const sx of [-1, 1]) {
    add(b, new THREE.SphereGeometry(0.003, 12, 10), mat('#ffffff'), [sx * 0.0049, 0.0025, 0.0205], 0, [0.8, 1, 1], { group: grp });
    add(b, new THREE.SphereGeometry(0.0017, 10, 8), mat('#1a1a21'), [sx * 0.0064, 0.0027, 0.0218], 0, 1, { group: grp });
  }
  O.mouth = add(b, new THREE.SphereGeometry(0.0022, 10, 8), mat('#1f2a55'), [0, 0.0015, 0.0275], 0, [1, 0.6, 1], { group: grp });
  // "beard" (opercular membrane) shown when flaring
  O.beard = [-1, 1].map(sx => add(b, new THREE.CircleGeometry(0.007, 14), new THREE.MeshLambertMaterial({ color: '#7a1f2a', side: THREE.DoubleSide }), [sx * 0.0068, -0.004, 0.011], [0, sx * Math.PI / 2, 0], 1, { group: grp, cast: false }));
  o.userData = { b, ...O };
  o.scale.setScalar(BETTA_S);
  return o;
}
// pose: {tm, swim (0..1 speed), flare, rest, gulp, pitch, roll}
export function poseBetta(o, s) {
  const U = o.userData, t = s.tm || 0, sw = s.swim ?? 0.3, fl = s.flare || 0, rest = s.rest || 0;
  const f = 3 + sw * 6;
  U.b.rotation.set(-(s.pitch || 0) - 0.35 * (s.gulp || 0), Math.sin(t * f) * 0.05 * (0.4 + sw) * (1 - rest), (s.roll || 0) + rest * 0.25);
  U.b.position.y = Math.sin(t * 1.7) * 0.0015 * (1 - rest);
  U.tail.rotation.y = Math.sin(t * f + 0.9) * (0.18 + 0.25 * sw) * (1 - 0.7 * rest);
  U.tail.scale.set(1, 1 + 0.25 * fl, 1 + 0.15 * fl);
  U.dorsal.rotation.x = -0.1 * fl + Math.sin(t * f * 0.5) * 0.06; U.dorsal.scale.setScalar(1 + 0.35 * fl);
  U.anal.rotation.x = 0.1 * fl - Math.sin(t * f * 0.5) * 0.06 + 0.9 * rest; U.anal.scale.setScalar(1 + 0.35 * fl);
  U.pelvic.forEach((p, i) => { p.rotation.x = 0.2 + Math.sin(t * 2 + i) * 0.15 + 1.1 * rest; });
  U.pect.forEach((p, i) => { p.rotation.y = (i ? 1 : -1) * (0.5 + Math.sin(t * 9 + i * 1.3) * 0.35); });
  U.beard.forEach(m => { m.visible = fl > 0.05; m.scale.setScalar(Math.max(0.01, fl * (1 + 0.1 * Math.sin(t * 12)))); });
  U.mouth.scale.set(1, 0.6 + 0.8 * Math.max(0, Math.sin(t * 7)) * (s.gulp || 0), 1);
}

