// Level 37 – Poolrooms: weiße Kachelhallen, knöcheltiefes Wasser, Oberlichter, Bögen. Alles in Code gebaut.
// Koordinaten (m): Wasserboden y=0, Wasseroberfläche y=WY. Halle H1 x -8..8, z 0..24, Decke 4.5.
// Vorn (z=0): Fahrstuhl (x=5) + Treppe nach oben (x -1.8..1.8, z 0.4..3.6) in einen trockenen Raum (y=2.4, z -5..0).
// Hinten (z=24): großer Bogen in Halle H2 (z 24..48). Rechts (x=8): Bogen in H3 (x 8..20, z 0..12) und
// trockener Gang G (x 8..23, z 14.5..17.5, Boden 0.26) mit Knick nach +z (x 20..23, z 17.5..30).
// Links (x=-8): zwei hohe Bögen in einen hellen Lichtschacht (x -12..-8).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const WY = 0.16, CEIL = 4.5;
export const SUNX = 10 / 30, SUNZ = 4 / 30; // Sonnenrichtung (dx/dy, dz/dy) – passt zu sun.position (10,30,4) relativ zum Ziel
const RAYMAT = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide, fog: false, uniforms: { k: { value: 1 } },
  vertexShader: 'varying float vy; varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vy = position.y; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform float k; varying float vy; varying vec3 vN; varying vec3 vV; void main(){ float f = smoothstep(-4.6, 0.0, vy) * 0.55 + 0.1; float e = pow(abs(dot(vN, vV)), 3.0); gl_FragColor = vec4(vec3(1.0, 0.98, 0.93) * 0.07 * f * e * k, 1.0); }' });
export const RAY = RAYMAT;
const loader = new THREE.TextureLoader(); const pend = [];
function tex(file, srgb, rep = 1) {
  const t = loader.load('./assets/tex/' + file); pend.push(new Promise(r => { const iv = setInterval(() => { if (t.image && t.image.complete !== false && t.image.width) { clearInterval(iv); r(); } }, 20); }));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(rep, rep); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const poolTexReady = () => Promise.all(pend);

// ---------- Kaustik (gemeinsame Uniforms, in Standard-Materialien eingespritzt) ----------
export const CAUS = { t: { value: 0 }, k: { value: 1 }, still: { value: 0 } };
const CAUS_GLSL = `
uniform float cT; uniform float cK; uniform float cStill; varying vec3 vWp;
float causF(vec2 p, float t){ vec2 q = p * 1.6; float c = 0.0;
  for (int i = 0; i < 3; i++) { q += vec2(sin(q.y * 1.37 + t * 0.62), cos(q.x * 1.13 - t * 0.55)) * 0.48; c += 1.0 / (1.0 + 7.0 * abs(sin(q.x) * sin(q.y))); }
  return pow(c / 3.0, 3.2); }
`;
function caustic(mat, opt = {}) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.cT = CAUS.t; sh.uniforms.cK = CAUS.k; sh.uniforms.cStill = CAUS.still;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + CAUS_GLSL).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float h = vWp.y; float m = ${opt.floor ? '1.0 - smoothstep(0.1, 0.5, h)' : 'smoothstep(-0.2, 0.3, h) * (1.0 - smoothstep(0.4, 1.9, h))'};
        vec2 pp = ${opt.floor ? 'vWp.xz' : 'vec2(vWp.x + vWp.z, vWp.y * 1.4) * 1.8'};
        float tt = cT * (1.0 - cStill);
        float c = causF(pp, tt) * 0.6 + causF(pp * 1.9 + 3.1, tt * 1.3) * 0.4;
        totalEmissiveRadiance += vec3(0.75, 0.97, 1.0) * c * m * cK * ${opt.k ?? '0.4'} * mix(1.0, 0.25, cStill); }`);
  };
  return mat;
}

export function materials() {
  const M = {};
  const mk = (name, rep, extra = {}) => new THREE.MeshStandardMaterial({ map: tex(name + '_diff.jpg', true, rep), normalMap: tex(name + '_nor.png', false, rep), roughnessMap: tex(name + '_arm.png', false, rep), roughness: 1, metalness: 0, envMapIntensity: 0.9, normalScale: new THREE.Vector2(0.9, 0.9), ...extra });
  M.wall = caustic(mk('tile_white', 1)); M.floor = caustic(mk('tile_pool', 1), { floor: true, k: 1.3 });
  M.dry = mk('tile_white', 1); M.dry.color = new THREE.Color(0xf4f4f0);
  M.ceil = new THREE.MeshStandardMaterial({ color: 0xf2f3f1, roughness: 0.92, envMapIntensity: 0.5, side: THREE.DoubleSide });
  M.sky = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveIntensity: 3.2 });
  M.glow = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xf6fbff, emissiveIntensity: 1.6 });
  M.steel = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.9, roughness: 0.22, envMapIntensity: 1.3 });
  M.stripe = caustic(new THREE.MeshStandardMaterial({ color: 0x2aa6b8, roughness: 0.2, envMapIntensity: 1 }));
  M.paper = new THREE.MeshStandardMaterial({ color: 0xe9e4d6, roughness: 0.95, side: THREE.DoubleSide });
  return M;
}

// Wand mit Öffnungen (rechteckig oder mit Rundbogen). Wand liegt entlang u (Weltachse 'x' oder 'z'), Normale zur anderen Achse.
// ops: [{a, b, h, arch}] – u-Bereich, Höhe der senkrechten Kanten, arch=true → Halbkreis oben.
function wall(M, axis, c, u0, u1, ops = [], H = CEIL, d = 0.3, y0 = 0, mat = null) {
  const s = new THREE.Shape(); s.moveTo(u0, y0);
  const floorOps = ops.filter(o => (o.y ?? 0) <= y0 + 0.01).sort((p, q) => p.a - q.a), upOps = ops.filter(o => (o.y ?? 0) > y0 + 0.01);
  for (const o of floorOps) { const r = (o.b - o.a) / 2; s.lineTo(o.a, y0); s.lineTo(o.a, o.h); if (o.arch) s.absarc(o.a + r, o.h, r, Math.PI, 0, true); else s.lineTo(o.b, o.h); s.lineTo(o.b, y0); }
  s.lineTo(u1, y0); s.lineTo(u1, H); s.lineTo(u0, H); s.lineTo(u0, y0);
  for (const o of upOps) { const p = new THREE.Path(); const r = (o.b - o.a) / 2; p.moveTo(o.a, o.y); p.lineTo(o.a, o.h); if (o.arch) p.absarc(o.a + r, o.h, r, Math.PI, 0, true); else p.lineTo(o.b, o.h); p.lineTo(o.b, o.y); p.lineTo(o.a, o.y); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 24 });
  g.translate(0, 0, -d / 2);
  const m = new THREE.Mesh(g, mat || M.wall); m.castShadow = m.receiveShadow = true;
  if (axis === 'x') m.position.set(0, 0, c); else { m.rotation.y = -Math.PI / 2; m.position.set(c, 0, 0); }
  return m;
}
const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
// Kasten mit Welt-UVs (1 m = 1 Textur-Wiederholung)
function tbox(w, h, d, m, x, y, z) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const [a, b] = ax > 0.5 ? [d, h] : ay > 0.5 ? [w, d] : [w, h]; uv.setXY(i, uv.getX(i) * a, uv.getY(i) * b); }
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o;
}
function plane(w, d, m, x, y, z, up = 1) {
  const g = new THREE.PlaneGeometry(w, d); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w + x - w / 2, uv.getY(i) * d - z + d / 2);
  const o = new THREE.Mesh(g, m); o.rotation.x = up > 0 ? -Math.PI / 2 : Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; return o;
}
// Decke mit quadratischen Oberlichtern + Lichtschächten
function ceiling(G, M, x0, x1, z0, z1, y, holes, U) {
  // Decke als Raster aus Kästen (robust, keine Triangulierungsfehler): Zellen zwischen den Lochkanten, Löcher ausgespart
  const xs = new Set([x0, x1]), zs = new Set([z0, z1]); for (const [hx, hz, hw] of holes) { xs.add(hx - hw / 2); xs.add(hx + hw / 2); zs.add(hz - hw / 2); zs.add(hz + hw / 2); }
  const X = [...xs].sort((p, q) => p - q), Z = [...zs].sort((p, q) => p - q);
  for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Z.length - 1; j++) {
    const cx = (X[i] + X[i + 1]) / 2, cz = (Z[j] + Z[j + 1]) / 2;
    if (holes.some(([hx, hz, hw]) => Math.abs(cx - hx) < hw / 2 && Math.abs(cz - hz) < hw / 2)) continue;
    G.add(tbox(X[i + 1] - X[i] + 0.002, 0.3, Z[j + 1] - Z[j] + 0.002, M.dry, cx, y + 0.15, cz));
  }
  for (const [hx, hz, hw] of holes) {
    const sh = 0.9;
    for (const [dx, dz, w, d] of [[-hw / 2, 0, 0.06, hw], [hw / 2, 0, 0.06, hw], [0, -hw / 2, hw, 0.06], [0, hw / 2, hw, 0.06]]) G.add(tbox(w, sh, d, M.dry, hx + dx, y + 0.3 + sh / 2, hz + dz));
    const p = plane(hw, hw, M.sky, hx, y + 0.3 + sh - 0.02, hz, -1); p.castShadow = false; G.add(p);
    U.skylights.push([hx, y, hz, hw]);
    if (U.rays !== false) { const len = y + 0.3; const g = new THREE.CylinderGeometry(hw * 0.55, hw * 0.62, len, 20, 6, true); g.translate(0, -len / 2, 0);
      const pa = g.attributes.position; for (let i = 0; i < pa.count; i++) { const yy = pa.getY(i); pa.setX(i, pa.getX(i) + yy * SUNX); pa.setZ(i, pa.getZ(i) + yy * SUNZ); }
      g.computeVertexNormals(); const r = new THREE.Mesh(g, RAYMAT); r.position.set(hx, y + 0.3, hz); r.userData.keep = true; r.renderOrder = 5; G.add(r); U.rays.push(r); }
  }
}

export function buildPool(M) {
  const G = new THREE.Group(); const U = G.userData; U.skylights = []; U.lamps = []; U.rays = [];
  // ---------- Böden ----------
  G.add(plane(16, 24, M.floor, 0, 0, 12));            // H1
  G.add(plane(16, 24, M.floor, 0, 0, 36));            // H2
  G.add(plane(12, 12, M.floor, 14, 0, 6));            // H3
  G.add(plane(4, 6, M.floor, -10, 0, 11));            // Lichtschacht
  // ---------- H1 Wände ----------
  // vorn z=0: Treppen-Öffnung oben (x -1.8..1.8, ab y 2.4), Fahrstuhl x 4.4..5.6
  G.add(wall(M, 'x', 0, -8, 8, [{ a: -1.8, b: 1.8, h: 3.9, y: 2.4 }, { a: 4.35, b: 5.65, h: 2.3, y: 0 }], CEIL));
  // hinten z=24: großer Bogen
  G.add(wall(M, 'x', 24, -8, 8, [{ a: -2.2, b: 2.2, h: 2.1, arch: true, y: 0 }], CEIL));
  // rechts x=8: Bogen in H3 (z 4..8), Öffnung in den Gang (z 14.5..17.5, ab Boden)
  G.add(wall(M, 'z', 8, 0, 24, [{ a: 4, b: 8, h: 2.2, arch: true, y: 0 }, { a: 14.5, b: 17.5, h: 2.6, arch: true, y: 0 }], CEIL));
  // links x=-8: zwei hohe Bögen in den Lichtschacht
  G.add(wall(M, 'z', -8, 0, 24, [{ a: 8.8, b: 10.6, h: 2.8, arch: true, y: 0 }, { a: 11.4, b: 13.2, h: 2.8, arch: true, y: 0 }], CEIL));
  // ---------- H2 ----------
  G.add(wall(M, 'z', -8, 24, 48)); G.add(wall(M, 'z', 8, 24, 48, [{ a: 34, b: 37, h: 2.4, arch: true, y: 0 }]));
  G.add(wall(M, 'x', 48, -8, 8, [{ a: -2, b: 2, h: 2.4, arch: true, y: 0 }]));
  G.add(box(4.6, 3.8, 0.3, M.glow, 0, 1.9, 49.6)); // helles Weiß hinter dem letzten Bogen (Ferne)
  for (const sx of [-2.5, 2.5]) G.add(box(0.3, 3.8, 3, M.wall, sx, 1.9, 48.3 + 1.2));
  // ---------- H3 (x 8..20, z 0..12, Decke 3.4) ----------
  G.add(wall(M, 'x', 0, 8, 20, [], 3.4)); G.add(wall(M, 'x', 12, 8, 20, [], 3.4)); G.add(wall(M, 'z', 20, 0, 12, [{ a: 5, b: 7, h: 2.0, arch: true, y: 0 }], 3.4));
  G.add(box(2.4, 2.6, 0.3, M.glow, 20.6, 1.3, 6));
  // ---------- Lichtschacht links ----------
  G.add(wall(M, 'z', -12, 8, 14)); G.add(wall(M, 'x', 8, -12, -8)); G.add(wall(M, 'x', 14, -12, -8));
  // ---------- Gang G: trocken, Boden 0.26, x 8..23 z 14.5..17.5, dann Knick nach +z ----------
  const GY = 0.26, GH = 3.0;
  G.add(tbox(12, GY, 3, M.dry, 14, GY / 2, 16)); G.add(plane(3, 15.5, M.floor, 21.5, 0, 22.25)); // Gang trocken bis x=20, danach Wasser um die Ecke
  G.add(tbox(0.5, GY * 0.5, 3, M.dry, 8.25, GY * 0.25, 16)); // Stufe
  G.add(wall(M, 'x', 14.5, 8, 23, [], GH, 0.3, 0, M.dry)); G.add(wall(M, 'x', 17.5, 8, 20, [], GH, 0.3, 0, M.dry)); G.add(wall(M, 'z', 23, 14.5, 30, [{ a: 15.3, b: 16.7, h: 2.3, arch: true, y: 0 }], GH, 0.3, 0, M.dry)); G.add(box(0.2, 3.2, 2.4, M.glow, 23.9, 1.6, 16)); 
  G.add(wall(M, 'z', 20, 17.5, 30, [], GH, 0.3, 0, M.dry)); G.add(wall(M, 'x', 30, 20, 23, [], GH, 0.3, 0, M.dry));
  G.add(box(15, 0.3, 3.6, M.ceil, 15.5, GH + 0.15, 16)); G.add(box(3.6, 0.3, 12.6, M.ceil, 21.5, GH + 0.15, 23.7));
  // Lichtstreifen in der Gangdecke
  for (let x = 10; x < 21; x += 3) { const p = plane(1.2, 1.0, M.sky, x, GH - 0.01, 16, -1); G.add(p); U.lamps.push([x, GH - 0.3, 16]); }
  for (let z = 20; z < 30; z += 3) { const p = plane(1.0, 1.2, M.sky, 21.5, GH - 0.01, z, -1); G.add(p); U.lamps.push([21.5, GH - 0.3, z]); }
  // Ende hinter dem Knick: sehr hell (Gegenlicht für die Gestalt)
  G.add(box(2.6, 2.6, 0.2, M.glow, 21.5, GY + 1.3, 29.8));
  // ---------- Treppe nach oben (x -1.8..1.8) in den trockenen Raum ----------
  const NS = 8, RISE = 0.3, RUN = 0.4;
  for (let i = 0; i < NS; i++) { const z = 3.6 - i * RUN - RUN / 2, h = (i + 1) * RISE; G.add(tbox(3.6, h, RUN, M.dry, 0, h / 2, z)); G.add(box(3.6, 0.025, 0.05, M.stripe, 0, h + 0.01, z + RUN / 2 - 0.03)); }
  for (const sx of [-1.65, 1.65]) { const l = Math.hypot(NS * RUN, NS * RISE); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, l, 12), M.steel); r.position.set(sx, 0.9 + NS * RISE / 2, 3.6 - NS * RUN / 2); r.rotation.x = Math.atan2(NS * RUN, NS * RISE); r.castShadow = true; G.add(r);
    for (let k = 0; k <= 3; k++) { const z = 3.5 - k * (NS * RUN - 0.2) / 3, y = (3.6 - z) / RUN * RISE; G.add(box(0.03, 0.9, 0.03, M.steel, sx, y + 0.45, z)); } }
  // oberer Raum (trocken), y 2.4, z -5..0
  G.add(tbox(16, 2.4, 5, M.dry, 0, 1.2, -2.5)); G.add(wall(M, 'x', -5, -8, 8, [{ a: -0.8, b: 0.8, h: 4.3, y: 2.4001 }], CEIL)); G.add(box(1.6, 2.1, 0.2, M.glow, 0, 2.4 + 1.05, -5.4));
  G.add(wall(M, 'z', -8, -5, 0)); G.add(wall(M, 'z', 8, -5, 0));
  // ---------- Fahrstuhl in der Vorderwand ----------
  const door = new THREE.Group(); const dm = M.steel; const dl = box(0.6, 2.3, 0.05, dm, 4.7, 1.15, -0.02); const dr = box(0.6, 2.3, 0.05, dm, 5.3, 1.15, -0.02); door.add(dl, dr); G.add(door);
  G.add(box(1.5, 0.08, 0.12, M.steel, 5, 2.36, 0.12)); for (const sx of [4.33, 5.67]) G.add(box(0.08, 2.4, 0.12, M.steel, sx, 1.2, 0.12));
  for (const [w, h, d, x, y, z] of [[1.4, 2.4, 0.06, 5, 1.2, -1.75], [0.06, 2.4, 1.6, 4.3, 1.2, -0.95], [0.06, 2.4, 1.6, 5.7, 1.2, -0.95], [1.4, 0.06, 1.6, 5, 2.4, -0.95], [1.4, 0.06, 1.6, 5, 0.03, -0.95]]) G.add(box(w, h, d, M.steel, x, y, z)); // Kabine hohl
  G.add(box(1.0, 0.03, 0.6, M.glow, 5, 2.36, -0.95));
  U.doors = [dl, dr];
  // ---------- Säulen ----------
  const pill = (x, z) => { G.add(tbox(0.7, CEIL, 0.7, M.wall, x, CEIL / 2, z)); G.add(box(0.74, 0.04, 0.74, M.stripe, x, 1.2, z)); };
  for (const x of [-4, 4]) for (const z of [4, 8, 12, 16, 20]) pill(x, z);
  for (const x of [-4, 0, 4]) for (const z of [28, 32, 36, 40, 44]) pill(x, z);
  pill(14, 4); pill(14, 8);
  // Farbband (Poolrooms-Akzent) rundum auf 1,2 m: dünne Leiste an den Wänden
  for (const [x, z, w, d] of [[-7.84, 12, 0.02, 24], [7.84, 12, 0.02, 24], [-7.84, 36, 0.02, 24], [7.84, 36, 0.02, 24]]) G.add(box(w, 0.04, d, M.stripe, x, 1.2, z));
  // ---------- Decken mit Oberlichtern ----------
  const holesH1 = []; for (const x of [-6, -2, 2, 6]) for (const z of [6, 10, 14, 18, 22]) holesH1.push([x, z, 1.5]);
  ceiling(G, M, -8, 8, 0, 24, CEIL, holesH1, U);
  const holesH2 = []; for (const x of [-6, -2, 2, 6]) for (const z of [26, 30, 34, 38, 42, 46]) holesH2.push([x, z, 1.5]);
  ceiling(G, M, -8, 8, 24, 48, CEIL, holesH2, U);
  ceiling(G, M, 8, 20, 0, 12, 3.4, [[11, 3, 1.2], [17, 3, 1.2], [11, 9, 1.2], [17, 9, 1.2]], U);
  ceiling(G, M, -12, -8, 8, 14, CEIL, [[-10, 11, 3.0]], U);
  ceiling(G, M, -8, 8, -5, 0, CEIL, [[-4, -2.5, 1.4], [4, -2.5, 1.4]], U);
  // ---------- Zettel an der Säule (4, 12), Seite zum Betrachter (-x) ----------
  const note = new THREE.Group();
  const nt = noteTex(); const n = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.46, 6, 8), new THREE.MeshStandardMaterial({ map: nt, roughness: 0.9, side: THREE.DoubleSide, transparent: true, alphaTest: 0.05 }));
  const pa = n.geometry.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.012 * Math.sin(pa.getX(i) * 14 + pa.getY(i) * 9));
  n.geometry.computeVertexNormals(); n.position.set(3.63, 1.55, 12.05); n.rotation.y = -Math.PI / 2; n.rotation.z = 0.04; n.castShadow = true; note.add(n); G.add(note); U.note = n;
  U.lamps.push([0, 3.6, 6], [0, 3.6, 18], [0, 3.6, 30]);
  return G;
}

function noteTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 700; const g = c.getContext('2d');
  g.fillStyle = '#ece6d6'; g.beginPath(); g.moveTo(8, 12); g.lineTo(500, 4); g.lineTo(506, 690); g.lineTo(14, 696); g.closePath(); g.fill();
  // Wasserflecken
  for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(150,140,110,${0.05 + Math.random() * 0.06})`; g.beginPath(); g.ellipse(Math.random() * 512, Math.random() * 700, 30 + Math.random() * 90, 20 + Math.random() * 60, Math.random() * 3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(25,40,70,0.88)'; g.font = 'bold 64px "Comic Sans MS", Arial'; g.textAlign = 'center';
  const L = ['Wenn das', 'Wasser', 'still wird,', 'bist du', 'nicht', 'allein.'];
  L.forEach((l, i) => g.fillText(l, 256, 140 + i * 92));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------- Wasser: Spiegelung mit Fresnel, Wellen-Normalmap, Ringwellen, Glätte („still“) ----------
import { Reflector } from 'three/addons/objects/Reflector.js';
export function buildWater(W, D, cx, cz, normalTex) {
  const shader = {
    name: 'PoolWater',
    uniforms: { color: { value: new THREE.Color(0xffffff) }, tDiffuse: { value: null }, textureMatrix: { value: null }, tNormal: { value: normalTex }, time: { value: 0 }, calm: { value: 0 },
      tint: { value: new THREE.Color(0x5fd0cf) }, deep: { value: new THREE.Color(0x1fa8b4) }, rip: { value: [new THREE.Vector4(0, 0, -99, 0), new THREE.Vector4(0, 0, -99, 0), new THREE.Vector4(0, 0, -99, 0), new THREE.Vector4(0, 0, -99, 0)] } },
    vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
      void main(){ vUv = textureMatrix * vec4(position, 1.0); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform sampler2D tNormal; uniform float time; uniform float calm; uniform vec3 tint; uniform vec3 deep; uniform vec4 rip[4];
      varying vec4 vUv; varying vec3 vW;
      void main(){
        vec2 p = vW.xz; float tt = time * (1.0 - calm);
        vec3 n1 = texture2D(tNormal, p * 0.31 + vec2(tt * 0.021, tt * 0.017)).rgb * 2.0 - 1.0;
        vec3 n2 = texture2D(tNormal, p * 0.57 - vec2(tt * 0.019, -tt * 0.026)).rgb * 2.0 - 1.0;
        vec2 d = (n1.xy + n2.xy) * 0.018 * (1.0 - calm);
        for (int i = 0; i < 4; i++) { vec2 dp = p - rip[i].xy; float r = length(dp); float age = time - rip[i].z;
          if (age > 0.0 && age < 6.0) { float front = age * 0.9; float w = sin((r - front) * 22.0) * exp(-abs(r - front) * 3.5) * exp(-age * 0.55) * rip[i].w; d += normalize(dp + 1e-4) * w * 0.035; } }
        vec4 uv = vUv; uv.xy += d * uv.w; vec3 refl = texture2DProj(tDiffuse, uv).rgb;
        vec3 V = normalize(cameraPosition - vW); float cosT = clamp(V.y, 0.0, 1.0);
        float fres = 0.04 + 0.96 * pow(1.0 - cosT, 5.0); fres = clamp(fres * 1.2 + 0.18, 0.0, 1.0);
        vec3 body = mix(tint, deep, 0.25);
        vec3 c = mix(body * 0.9, refl, fres);
        float a = mix(0.42, 0.97, fres);
        gl_FragColor = vec4(c, a);
      }`
  };
  const geo = new THREE.PlaneGeometry(W, D);
  const r = new Reflector(geo, { textureWidth: 1024, textureHeight: 1024, clipBias: 0.003, shader, multisample: 0 });
  r.material.transparent = true; r.material.depthWrite = false; r.rotation.x = -Math.PI / 2; r.position.set(cx, WY, cz); r.renderOrder = 3;
  return r;
}
export function waterNormalTex(size = 512, seed = 7) {
  let a = seed; const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); const img = g.createImageData(size, size);
  const ph = []; for (let i = 0; i < 14; i++) ph.push([rnd() * 6.28, 1 + Math.floor(rnd() * 7), 1 + Math.floor(rnd() * 7), (0.3 + rnd() * 0.7) * (rnd() < 0.5 ? 1 : -1)]);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let dx = 0, dy = 0; for (const [p, kx, ky, w] of ph) { const s = Math.cos((kx * x + ky * y) / size * 6.283 + p) * w; dx += s * kx; dy += s * ky; }
    const nx = -dx * 0.05, ny = -dy * 0.05, l = Math.hypot(nx, ny, 1); const i = (y * size + x) * 4;
    img.data[i] = (nx / l * .5 + .5) * 255; img.data[i + 1] = (ny / l * .5 + .5) * 255; img.data[i + 2] = (1 / l * .5 + .5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// Statische Geometrie pro Material zusammenführen
export function mergeStatic(G) {
  G.updateMatrixWorld(true); const groups = new Map(); const kill = [];
  G.traverse(o => {
    if (!o.isMesh || o.userData.keep) return; let p = o.parent, keep = false; while (p && p !== G) { if (p.userData.keep) keep = true; p = p.parent; } if (keep) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) return; const key = o.material.uuid + (o.castShadow ? 's' : 'n');
    if (!groups.has(key)) groups.set(key, { m: o.material, cs: o.castShadow, list: [] }); groups.get(key).list.push(g); kill.push(o);
  });
  kill.forEach(o => o.parent.remove(o));
  for (const { m, cs, list } of groups.values()) { const mg = mergeGeometries(list, false); const mesh = new THREE.Mesh(mg, m); mesh.castShadow = cs; mesh.receiveShadow = true; G.add(mesh); }
  return kill.length;
}
