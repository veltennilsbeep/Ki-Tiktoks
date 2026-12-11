// Geometrie-Helfer: UVs in Metern (Texturen decken 1 m ab).
import * as THREE from 'three';

export function box(parent, w, h, d, x, y, z, mat, opt = {}) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0], uv.getY(k) * dims[f][1]); }
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); if (opt.ry) m.rotation.y = opt.ry; parent.add(m); return m;
}
// Fläche: rot = Euler-Array. Boden: [-PI/2,0,0]
export function plane(parent, w, h, mat, x, y, z, rot = [0, 0, 0], uvo = [0, 0]) {
  const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w + uvo[0], uv.getY(i) * h + uvo[1]);
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.rotation.set(...rot); parent.add(m); return m;
}
export const floorRect = (p, x0, x1, z0, z1, mat, y = 0) => plane(p, x1 - x0, z1 - z0, mat, (x0 + x1) / 2, y, (z0 + z1) / 2, [-Math.PI / 2, 0, 0], [x0, -z1]);
export const ceilRect = (p, x0, x1, z0, z1, mat, y) => plane(p, x1 - x0, z1 - z0, mat, (x0 + x1) / 2, y, (z0 + z1) / 2, [Math.PI / 2, 0, 0]);
// Wand entlang x (bei z), Blick nach +z (face=1) oder -z (face=-1)
export const wallX = (p, x0, x1, z, y0, y1, mat, face = 1) => plane(p, x1 - x0, y1 - y0, mat, (x0 + x1) / 2, (y0 + y1) / 2, z, [0, face > 0 ? 0 : Math.PI, 0], [x0, y0]);
// Wand entlang z (bei x), Blick nach +x (face=1) oder -x
export const wallZ = (p, z0, z1, x, y0, y1, mat, face = 1) => plane(p, z1 - z0, y1 - y0, mat, x, (y0 + y1) / 2, (z0 + z1) / 2, [0, face > 0 ? Math.PI / 2 : -Math.PI / 2, 0], [z0, y0]);

// Wand mit Bogen-Öffnungen (in XY-Ebene, extrudiert in z), Öffnungen: {cx, w, h} (h = Kämpferhöhe + Radius)
export function archWall(parent, x0, x1, H, holes, thick, mat, z, ry = 0) {
  const s = new THREE.Shape(); s.moveTo(x0, 0); s.lineTo(x1, 0); s.lineTo(x1, H); s.lineTo(x0, H); s.lineTo(x0, 0);
  for (const o of holes) { const r = o.w / 2, sp = o.h - r, p = new THREE.Path(); p.moveTo(o.cx - r, 0.0001); p.lineTo(o.cx - r, sp); p.absarc(o.cx, sp, r, Math.PI, 0, true); p.lineTo(o.cx + r, 0.0001); p.lineTo(o.cx - r, 0.0001); s.holes.push(p); }
  // Öffnungen gehen bis zum Boden: Shape muss unten offen sein -> wir lassen 1 mm Steg (unsichtbar)
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 20 });
  const m = new THREE.Mesh(g, mat); m.position.z = z - thick / 2; m.rotation.y = ry; parent.add(m); return m;
}
