// Welt: normales Hallenbad -> Gang -> Poolrooms (Level 37) mit Nebenhalle.
import * as THREE from 'three';
import * as T from './tex.js';
import { box, plane, floorRect, ceilRect, wallX, wallZ, archWall } from './geo.js';

const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0, envMapIntensity: 0.5, ...o });
const tileMat = (opt, m = {}) => { const t = T.tiles(opt); return std({ map: t.map, normalMap: t.normalMap, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.2, envMapIntensity: 0.75, ...m }); };

export function materials() {
  const M = {};
  // Poolrooms
  M.white = tileMat({ n: 7, base: [232, 238, 237], grout: [200, 212, 211], seed: 2 }, { roughness: 0.35, normalScale: new THREE.Vector2(0.3, 0.3), envMapIntensity: 0.5 });
  M.floor = tileMat({ n: 7, base: [228, 234, 233], grout: [192, 205, 204], seed: 4 }, { roughness: 0.34, normalScale: new THREE.Vector2(0.18, 0.18), envMapIntensity: 0.45 });
  M.pool = tileMat({ n: 7, base: [120, 214, 220], grout: [80, 160, 170], seed: 5 }, { roughness: 0.3 });
  M.deep = tileMat({ n: 7, base: [70, 170, 186], grout: [44, 120, 136], seed: 6 }, { roughness: 0.35 });
  M.coping = std({ color: 0xf6f8f7, roughness: 0.25, envMapIntensity: 0.6 });
  M.gutter = std({ color: 0x31474a, roughness: 0.6 });
  M.chrome = std({ color: 0xdfe6e8, metalness: 1, roughness: 0.12, envMapIntensity: 1.2 });
  M.sky = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.7, 2.6) });
  M.skyOff = std({ color: 0x1c2a2c, roughness: 0.3, envMapIntensity: 0.3 });
  M.skyFrame = std({ color: 0xdfe5e4, roughness: 0.4 });
  // Normales Hallenbad
  M.nFloor = tileMat({ n: 5, base: [214, 204, 186], grout: [170, 160, 142], seed: 11, accent: [[86, 150, 196], 0, (x, y) => false] }, { roughness: 0.32 });
  M.nWall = tileMat({ n: 6, base: [214, 232, 240], grout: [176, 196, 206], seed: 12, accent: [[70, 132, 190], 0, (x, y) => y === 2] }, { roughness: 0.28 });
  M.nPool = tileMat({ n: 6, base: [74, 156, 206], grout: [56, 120, 170], seed: 13 }, { roughness: 0.35 });
  M.nCeil = std({ map: T.plain({ base: [236, 236, 232], seed: 14, amp: 0.05 }), roughness: 0.9 });
  M.lane = std({ color: 0x173a78, roughness: 0.5 });
  M.window = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 1.32, 1.45) });
  M.frame = std({ color: 0x2b3440, roughness: 0.5 });
  M.redW = std({ color: 0xd8342e, roughness: 0.5 });
  M.white2 = std({ color: 0xf4f4f0, roughness: 0.5 });
  M.wood = std({ color: 0xb98a5a, roughness: 0.7 });
  M.cWall = tileMat({ n: 6, base: [226, 232, 230], grout: [186, 194, 192], seed: 15 }, { roughness: 0.3 });
  M.cFloor = tileMat({ n: 5, base: [168, 172, 170], grout: [128, 132, 130], seed: 16 }, { roughness: 0.4 });
  M.lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.38, 1.3) });
  M.door = std({ color: 0x8c9496, roughness: 0.45, metalness: 0.4 });
  M.ao = new THREE.MeshBasicMaterial({ map: T.gradStrip(), transparent: true, opacity: 0.32, depthWrite: false, color: 0x0a2a2a });
  return M;
}

// weicher Schattenstreifen an Kanten (Fake-AO)
function aoStrip(g, M, x, y, z, w, h, rot, op = 0.3) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.ao.clone()); m.material.opacity = op; m.position.set(x, y, z); m.rotation.set(...rot); m.renderOrder = 1; g.add(m); return m; }

function waterMat(color, opacity) {
  const n = T.waterNormal().clone(); n.needsUpdate = true; n.repeat.set(0.18, 0.18);
  return std({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.07, metalness: 0.0, transparent: true, opacity, normalMap: n, normalScale: new THREE.Vector2(0.5, 0.5), envMapIntensity: 0.5, depthWrite: false });
}

// Becken: Boden, Wände, Wasser, Randsteine, Lampen, Kaustik
function pool(g, M, W, { x0, x1, z0, z1, depth, tile, water, coping = true, lamps = true, caus = true, gutter = false }) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  floorRect(g, x0, x1, z0, z1, tile, -depth);
  wallX(g, x0, x1, z0, -depth, 0, tile, 1); wallX(g, x0, x1, z1, -depth, 0, tile, -1);
  wallZ(g, z0, z1, x0, -depth, 0, tile, 1); wallZ(g, z0, z1, x1, -depth, 0, tile, -1);
  const wp = plane(g, w, d, water, cx, -0.1, cz, [-Math.PI / 2, 0, 0]); wp.renderOrder = 3;
  if (coping) { const c = 0.28; box(g, w + 2 * c, 0.05, c, cx, 0.02, z0 - c / 2, M.coping); box(g, w + 2 * c, 0.05, c, cx, 0.02, z1 + c / 2, M.coping); box(g, c, 0.05, d, x0 - c / 2, 0.02, cz, M.coping); box(g, c, 0.05, d, x1 + c / 2, 0.02, cz, M.coping); }
  if (gutter) { for (const z of [z0 + 0.06, z1 - 0.06]) box(g, w, 0.02, 0.1, cx, -0.07, z, M.gutter); }
  if (lamps) for (let x = x0 + 2; x < x1 - 1; x += 4) for (const [z, ry] of [[z0 + 0.01, 0], [z1 - 0.01, Math.PI]]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.6, 2.6) })); l.position.set(x, -Math.min(0.7, depth * 0.5), z); l.rotation.y = ry; g.add(l); }
  let cm = null;
  if (caus) { cm = new THREE.MeshBasicMaterial({ map: T.caustics().clone(), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }); cm.map.needsUpdate = true; cm.map.repeat.set(w / 3, d / 3); const cp = plane(g, w, d, cm, cx, -depth + 0.01, cz, [-Math.PI / 2, 0, 0]); cp.geometry.attributes.uv.array.forEach((v, i, a) => a[i] = i % 2 ? v / d : v / w); }
  // Tiefe-Verdunkelung (Volumen)
  if (depth > 2) { const v = new THREE.Mesh(new THREE.BoxGeometry(w - 0.02, depth - 0.15, d - 0.02), new THREE.MeshBasicMaterial({ color: 0x0b5c66, transparent: true, opacity: 0.35, side: THREE.BackSide, depthWrite: false, fog: false })); v.position.set(cx, -depth / 2 - 0.1, cz); g.add(v); }
  return { wp, cm };
}

// Text auf Fliese (Tiefenangabe)
function depthMark(g, txt, x, z, ry) {
  const t = T.textTex(256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(20,40,44,0.92)'; c.font = 'bold 84px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 4); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.35), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, color: 0xbbbbbb })); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, 0.051, z); m.renderOrder = 2; g.add(m);
}

function ladder(g, M, x, z, dir) { // Leiter ins Becken (dir: +1 Becken liegt in +z)
  for (const dx of [-0.28, 0.28]) {
    const pts = [new THREE.Vector3(0, -1.0, 0.12 * dir), new THREE.Vector3(0, 0.0, 0.12 * dir), new THREE.Vector3(0, 0.75, 0.0), new THREE.Vector3(0, 0.75, -0.3 * dir), new THREE.Vector3(0, 0.0, -0.45 * dir)];
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.025, 8), M.chrome); tube.position.set(x + dx, 0, z); g.add(tube);
  }
  for (let i = 0; i < 3; i++) box(g, 0.56, 0.03, 0.08, x, -0.25 - i * 0.3, z + 0.1 * dir, M.chrome);
}

export const HALL = { x0: -150, x1: 3.8, z0: 23, z1: 58, H: 7, arcZ: 58, entry: { z0: 25.1, z1: 26.2, h: 2.15 }, walkZ: 36 };
export const H3 = { x0: -36, x1: -4, z1: 158, H: 8 };
export const BLK = { n: 26, z0: 111.7, dz: 1.36, top: 0.42, note: 10, freeze: 12, tip: 16 };
export const blockPos = (i) => ({ x: -20 + 0.28 * Math.sin(i * 1.7), z: BLK.z0 + i * BLK.dz });
export const SL = { left: -18.1, right: -21.9 };
export const R2 = { z0: 58.4, z1: 104.5, wall: 108, wx0: -20.7, wx1: -19.3, depth: 4.5, doorX: -20, H: 7 };
export const NROOM = { x0: 4.2, x1: 22, z0: -2, z1: 22, H: 6, pool: { x0: 9.6, x1: 19.6, z0: 1, z1: 19, depth: 1.8 }, door: { x0: 9.5, x1: 11.1 } };
export const CORR = { x0: 3.8, x1: 14, z0: 22, z1: 31, H: 2.9 };
export const UMK = { x0: 6.2, x1: 14, z0: 23, z1: 31, H: 2.8 };

// Boden mit Löchern (Becken) – ShapeGeometry, UV in Metern
function floorHoles(g, x0, x1, z0, z1, holes, mat, y = 0) {
  const s = new THREE.Shape(); s.moveTo(x0, -z0); s.lineTo(x1, -z0); s.lineTo(x1, -z1); s.lineTo(x0, -z1); s.closePath();
  for (const h of holes) { const p = new THREE.Path(); p.moveTo(h.x0, -h.z0); p.lineTo(h.x0, -h.z1); p.lineTo(h.x1, -h.z1); p.lineTo(h.x1, -h.z0); p.closePath(); s.holes.push(p); }
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), mat); m.rotation.x = -Math.PI / 2; m.position.y = y; g.add(m); return m;
}
const sky = (g, M, x, z, H, lit) => { plane(g, 2.6, 2.6, M.skyFrame, x, H - 0.005, z, [Math.PI / 2, 0, 0]); plane(g, 2.2, 2.2, lit ? M.sky : M.skyOff, x, H - 0.02, z, [Math.PI / 2, 0, 0]); };
function signTex(txt, w = 768, h = 192, bg = '#2459b8', fs = 96) { return T.textTex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 6; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#fff'; c.font = `bold ${fs}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 4); }); }
function signMesh(g, txt, w, h, x, y, z, ry, opt = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: signTex(txt, 768, Math.round(768 * h / w), opt.bg, opt.fs), roughness: 0.5, emissive: opt.glow ? 0xffffff : 0x000000, emissiveIntensity: opt.glow || 0, emissiveMap: null })); if (opt.glow) m.material.emissiveMap = m.material.map; m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; }

// Lichtstrahl (volumetrisch, additiv) entlang Richtung dir, Länge len
function beamMat() { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: 0.05 }, col: { value: new THREE.Color(1.0, 0.92, 0.75) } },
  vertexShader: 'varying vec3 vp; void main(){ vp = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'varying vec3 vp; uniform float k; uniform vec3 col; void main(){ float a = (1.0 - smoothstep(0.05,0.5,abs(vp.x))) * (1.0 - smoothstep(0.15,0.5,abs(vp.y))) * (0.15 + 0.85 * smoothstep(-0.5,0.5,vp.z)); gl_FragColor = vec4(col * a * k, 1.0); }' }); }

export function buildWorld(scene, M) {
  const g = new THREE.Group(); scene.add(g); const U = { pools: [], npc: [] };
  const nr = new THREE.Group(); g.add(nr); U.nrGroup = nr;
  // ================= NORMALES HALLENBAD (hell, Sonne durch Fenster) =================
  const N = NROOM, NP = N.pool;
  floorHoles(nr, N.x0, N.x1, N.z0, N.z1, [NP], M.nFloor);
  const nw = waterMat(0x2aa6dc, 0.6); nw.emissiveIntensity = 0.12; U.nWater = nw; U.pools.push(pool(nr, M, null, { ...NP, tile: M.nPool, water: nw }));
  for (let i = 1; i < 4; i++) { const x = NP.x0 + (NP.x1 - NP.x0) * (i + 0.5) / 4 - (NP.x1 - NP.x0) / 8; box(nr, 0.25, 0.01, NP.z1 - NP.z0 - 2, x, -NP.depth + 0.012, (NP.z0 + NP.z1) / 2, M.lane); }
  const ropeTex = T.textTex(64, 8, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i < 2 || i > 5 ? '#d8342e' : (i % 2 ? '#f4f4f0' : '#2459b8'); c.fillRect(i * 8, 0, 8, h); } }); ropeTex.wrapS = THREE.RepeatWrapping; ropeTex.repeat.set(16, 1);
  for (let i = 1; i < 4; i++) { const x = NP.x0 + (NP.x1 - NP.x0) * i / 4; const r = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, NP.z1 - NP.z0, 10), std({ map: ropeTex, roughness: 0.5 })); r.rotation.set(Math.PI / 2, 0, 0); r.position.set(x, -0.06, (NP.z0 + NP.z1) / 2); nr.add(r); }
  for (let i = 0; i < 4; i++) { const x = NP.x0 + (NP.x1 - NP.x0) * (i + 0.5) / 4; box(nr, 0.5, 0.7, 0.6, x, 0.35, NP.z1 + 0.55, M.white2); box(nr, 0.52, 0.05, 0.62, x, 0.72, NP.z1 + 0.55, M.lane); }
  // Wände
  wallX(nr, N.x0, N.x1, N.z0, 0, N.H, M.nWall, 1);
  wallZ(nr, N.z0, N.z1, N.x1, 0, N.H, M.nWall, -1);
  wallX(nr, N.x0, N.door.x0, N.z1, 0, N.H, M.nWall, -1); wallX(nr, N.door.x1, N.x1, N.z1, 0, N.H, M.nWall, -1); wallX(nr, N.door.x0, N.door.x1, N.z1, 2.4, N.H, M.nWall, -1);
  box(nr, 0.08, 2.4, 0.12, N.door.x0, 1.2, N.z1 - 0.05, M.frame); box(nr, 0.08, 2.4, 0.12, N.door.x1, 1.2, N.z1 - 0.05, M.frame); box(nr, 1.7, 0.1, 0.12, (N.door.x0 + N.door.x1) / 2, 2.42, N.z1 - 0.05, M.frame);
  // Westwand: Fensterfront (Sonne kommt von Westen)
  wallZ(nr, N.z0, N.z1, N.x0, 0, 0.5, M.nWall, 1); wallZ(nr, N.z0, N.z1, N.x0, 5.6, N.H, M.nWall, 1);
  for (let z = N.z0; z <= N.z1 + 0.01; z += (N.z1 - N.z0) / 8) box(nr, 0.22, 5.1, 0.18, N.x0 + 0.05, 3.05, z, M.frame);
  for (const y of [0.5, 5.6, 3.2]) box(nr, 0.22, y === 3.2 ? 0.08 : 0.16, N.z1 - N.z0, N.x0 + 0.05, y, (N.z0 + N.z1) / 2, M.frame);
  // Draußen: Wiese, Freibad, Bäume, Hecke, Himmel
  const skyT = T.textTex(2048, 768, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4f97de'); gr.addColorStop(0.55, '#a9d2f3'); gr.addColorStop(0.74, '#e4f1fb'); gr.addColorStop(0.75, '#9cc28a'); gr.addColorStop(1, '#7fae62'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const r = T.rng(11); for (let i = 0; i < 16; i++) { const x = r() * w, y = 60 + r() * 260, s2 = 60 + r() * 120; for (let k = 0; k < 6; k++) { const g = c.createRadialGradient(x + k * s2 * 0.35, y + Math.sin(k) * 10, 0, x + k * s2 * 0.35, y + Math.sin(k) * 10, s2 * 0.6); g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); } }
    c.fillStyle = '#8fb3a0'; c.beginPath(); c.moveTo(0, h * 0.75); for (let x = 0; x <= w; x += 32) c.lineTo(x, h * 0.75 - 40 - 30 * Math.sin(x / 300) - 20 * Math.sin(x / 90)); c.lineTo(w, h * 0.75); c.fill();
    for (let i = 0; i < 90; i++) { const x = r() * w, s2 = 18 + r() * 30; c.fillStyle = ['#4b7d4a', '#5a8e55', '#3f6f40'][i % 3]; c.beginPath(); c.ellipse(x, h * 0.75 - s2 * 0.8, s2, s2 * 1.3, 0, 0, 7); c.fill(); } });
  const skyM = new THREE.MeshBasicMaterial({ map: skyT, fog: false, color: new THREE.Color(1.1, 1.1, 1.1) });
  const op = new THREE.Mesh(new THREE.PlaneGeometry(82, 30), skyM); op.position.set(-62, 10, -18.7); op.rotation.y = Math.PI / 2; nr.add(op);
  const op2 = new THREE.Mesh(new THREE.PlaneGeometry(66, 30), skyM); op2.position.set(-29, 10, 22.6); op2.rotation.y = Math.PI; nr.add(op2);
  const op3 = new THREE.Mesh(new THREE.PlaneGeometry(66, 30), skyM); op3.position.set(-29, 10, -60); nr.add(op3);
  const grassT = T.plain({ base: [112, 168, 86], seed: 21, amp: 0.22, scales: [[8, 0.4], [64, 0.35], [256, 0.25]] }); const grass = std({ map: grassT, roughness: 1 }); grassT.repeat.set(0.25, 0.25);
  const outG = new THREE.Group(); nr.add(outG);
  // Freibad
  const FB = { x0: -24, x1: -8, z0: -6, z1: 10 };
  floorHoles(outG, -61, 4.2, -59, 22.5, [FB], grass, -0.02);
  const fbw = std({ color: 0x35b6ea, roughness: 0.06, transparent: true, opacity: 0.9, emissive: 0x0a4a70, emissiveIntensity: 0.25, normalMap: T.waterNormal(), normalScale: new THREE.Vector2(0.3, 0.3), envMapIntensity: 0.9 });
  const fbTile = tileMat({ n: 5, base: [92, 182, 226], grout: [70, 150, 196], seed: 31 }, { roughness: 0.3 });
  floorRect(outG, FB.x0, FB.x1, FB.z0, FB.z1, fbTile, -1.4); wallX(outG, FB.x0, FB.x1, FB.z0, -1.4, 0, fbTile, 1); wallX(outG, FB.x0, FB.x1, FB.z1, -1.4, 0, fbTile, -1); wallZ(outG, FB.z0, FB.z1, FB.x0, -1.4, 0, fbTile, 1); wallZ(outG, FB.z0, FB.z1, FB.x1, -1.4, 0, fbTile, -1);
  const fbp = plane(outG, FB.x1 - FB.x0, FB.z1 - FB.z0, fbw, (FB.x0 + FB.x1) / 2, -0.12, (FB.z0 + FB.z1) / 2, [-Math.PI / 2, 0, 0]); U.fbWater = fbw;
  const pave = std({ map: T.tiles({ n: 2, base: [214, 206, 190], grout: [170, 162, 148], seed: 33 }).map, roughness: 0.8 });
  floorRect(outG, FB.x0 - 2.5, FB.x1 + 2.5, FB.z0 - 2.5, FB.z0, pave, 0.0); floorRect(outG, FB.x0 - 2.5, FB.x1 + 2.5, FB.z1, FB.z1 + 2.5, pave, 0.0); floorRect(outG, FB.x0 - 2.5, FB.x0, FB.z0, FB.z1, pave, 0.0); floorRect(outG, FB.x1, FB.x1 + 2.5, FB.z0, FB.z1, pave, 0.0);
  const loungeCols = [0xffffff, 0x2f80d0, 0xf2c12e, 0xe8584a]; for (let i = 0; i < 7; i++) { const z = FB.z0 + 0.6 + i * 2.2, x = FB.x1 + 1.3; box(outG, 0.7, 0.12, 1.8, x, 0.32, z, std({ color: loungeCols[i % 4], roughness: 0.6 })); box(outG, 0.7, 0.5, 0.1, x, 0.55, z - 0.85, std({ color: loungeCols[i % 4], roughness: 0.6 })).rotation.x = -0.5; }
  for (const [x, z, col] of [[FB.x1 + 1.3, FB.z0 + 2.8, 0xe8584a], [FB.x1 + 1.3, FB.z0 + 9.4, 0x2f80d0], [FB.x0 - 1.3, FB.z0 + 6, 0xf2c12e]]) { box(outG, 0.06, 2.2, 0.06, x, 1.1, z, M.white2); const u = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.55, 16), std({ color: col, roughness: 0.7 })); u.position.set(x, 2.35, z); outG.add(u); }
  // Bäume + Hecke
  const trunk = std({ color: 0x6b4a32, roughness: 0.9 }), leafs = [0x4f8a3e, 0x5f9b48, 0x3f7a36].map(c => std({ color: c, roughness: 0.85 }));
  const tr = T.rng(17); const tree = (x, z, sc) => { const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * sc, 0.22 * sc, 2.6 * sc, 8), trunk); t2.position.set(x, 1.3 * sc, z); outG.add(t2); for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((1.1 + tr() * 0.6) * sc, 1), leafs[k % 3]); b.position.set(x + (tr() - 0.5) * 1.6 * sc, (2.9 + tr() * 1.4) * sc, z + (tr() - 0.5) * 1.6 * sc); outG.add(b); } };
  for (const [x, z, sc] of [[-6, -14, 1.3], [-14, -16, 1.1], [-30, -12, 1.4], [-34, 2, 1.2], [-32, 16, 1.35], [-14, 18, 1.0], [-4, 16, 0.9], [-44, -6, 1.6], [-46, 12, 1.5], [-22, -22, 1.2], [-2, -6, 0.8]]) tree(x, z, sc);
  const hedge = std({ color: 0x4a7f3c, roughness: 0.95 }); box(outG, 0.9, 1.0, 22, 1.4, 0.5, 10, hedge);
  outG.traverse(o => { if (o.isMesh) { o.castShadow = o.geometry.type !== 'PlaneGeometry' && o.geometry.type !== 'ShapeGeometry'; o.receiveShadow = true; } });

  // Holzdecke mit Lamellen
  ceilRect(nr, N.x0, N.x1, N.z0, N.z1, M.nCeil, N.H);
  for (let z = N.z0 + 0.4; z < N.z1; z += 0.6) box(nr, N.x1 - N.x0, 0.12, 0.16, (N.x0 + N.x1) / 2, N.H - 0.08, z, M.wood);
  for (let z = 2; z < N.z1; z += 6) for (const x of [7, 13, 18]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 24), M.lamp); l.position.set(x, N.H - 0.2, z); nr.add(l); }
  // Lichtstrahlen durch die Fenster
  U.beams = [];
  { const dir = new THREE.Vector3(42, -30, 6).normalize(); const bm = beamMat(); U.beamMat = bm;
    for (let z = N.z0 + 1.5; z < N.z1; z += (N.z1 - N.z0) / 8) { const len = 11; const geo = new THREE.BoxGeometry(1, 1, 1); const m = new THREE.Mesh(geo, bm); m.scale.set(2.6, 4.8, len);
      const start = new THREE.Vector3(N.x0 + 0.2, 3.1, z); m.position.copy(start).addScaledVector(dir, len / 2); m.lookAt(start.clone().addScaledVector(dir, -1)); m.renderOrder = 6; nr.add(m); U.beams.push(m); } }
  // Kaustik-Reflexe an der Decke über dem Becken
  { const cm = new THREE.MeshBasicMaterial({ map: T.caustics().clone(), transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }); cm.map.needsUpdate = true; cm.map.repeat.set(3, 5);
    const cp = new THREE.Mesh(new THREE.PlaneGeometry(NP.x1 - NP.x0, NP.z1 - NP.z0), cm); cp.rotation.x = Math.PI / 2; cp.position.set((NP.x0 + NP.x1) / 2, N.H - 0.25, (NP.z0 + NP.z1) / 2); nr.add(cp); U.ceilCaus = cm; }
  // Bademeister-Hochstuhl (der normale), Bänke mit Handtüchern, Pflanzen, Uhr, Schilder, Wasserball
  { const cx = 8.7, cz = 10; for (const dx of [-0.35, 0.35]) for (const dz of [-0.35, 0.35]) box(nr, 0.07, 1.8, 0.07, cx + dx, 0.9, cz + dz, M.white2); box(nr, 0.9, 0.08, 0.9, cx, 1.8, cz, M.white2); box(nr, 0.08, 0.7, 0.9, cx - 0.42, 2.2, cz, M.white2); box(nr, 0.06, 0.6, 0.6, cx - 0.47, 2.25, cz, M.redW);
    const umb = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.4, 12), M.redW); umb.position.set(cx, 3.0, cz); nr.add(umb); box(nr, 0.04, 1.0, 0.04, cx, 2.45, cz, M.white2); }
  const towelCols = ['#e8584a', '#3b7fd1', '#f2c12e', '#46b07a'];
  for (const [z, n] of [[1.5, 3], [6.5, 2], [15, 2]]) { box(nr, 0.5, 0.06, 2.6, N.x1 - 0.45, 0.46, z, M.wood); for (const dz of [-1.1, 1.1]) box(nr, 0.44, 0.45, 0.06, N.x1 - 0.45, 0.22, z + dz, M.frame);
    for (let i = 0; i < n; i++) box(nr, 0.48, 0.05, 0.6, N.x1 - 0.45, 0.52, z - 0.8 + i * 0.85, std({ color: towelCols[(i + Math.round(z)) % 4], roughness: 0.9 })); }
  const leaf = std({ color: 0x3f8a3c, roughness: 0.8 }), pot = std({ color: 0xd8d2c4, roughness: 0.6 });
  for (const [x, z] of [[21.2, -1.2], [21.2, 21.2], [5.0, -1.2], [12.0, -1.3]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.25, 0.6, 16), pot); p.position.set(x, 0.3, z); nr.add(p); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.3 + (i % 3) * 0.06, 10, 8), leaf); b.position.set(x + Math.sin(i * 2.1) * 0.25, 0.9 + (i % 3) * 0.32, z + Math.cos(i * 2.1) * 0.25); nr.add(b); } }
  const clockT = T.textTex(256, 256, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = '#222'; c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.lineWidth = 6; c.beginPath(); c.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); c.lineTo(128 + Math.sin(a) * 106, 128 - Math.cos(a) * 106); c.stroke(); } c.lineCap = 'round'; c.lineWidth = 10; c.beginPath(); c.moveTo(128, 128); c.lineTo(178, 108); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(128, 128); c.lineTo(118, 43); c.stroke(); });
  const clk = new THREE.Mesh(new THREE.CircleGeometry(0.45, 32), new THREE.MeshStandardMaterial({ map: clockT, roughness: 0.4 })); clk.position.set(17, 4.2, N.z0 + 0.03); clk.rotation.y = 0; nr.add(clk);
  signMesh(nr, 'HALLENBAD', 4.4, 0.8, 11.5, 4.3, N.z0 + 0.03, 0);
  signMesh(nr, 'UMKLEIDEN  ·  WC', 2.2, 0.42, 10.3, 2.85, N.z1 - 0.03, Math.PI, { fs: 80 });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), std({ map: T.textTex(256, 128, (c) => { const cols = ['#e33', '#fff', '#36c', '#fff', '#fc2', '#fff']; for (let i = 0; i < 6; i++) { c.fillStyle = cols[i]; c.fillRect(i * 256 / 6, 0, 256 / 6 + 1, 128); } }), roughness: 0.35 })); ball.position.set(15.5, 0.02, 5); nr.add(ball); U.ball = ball;
  // ================= UMKLEIDE (warm, aufgeräumt) + die neue Tür =================
  {
  const C = CORR, E = HALL.entry;
  const uFloor = tileMat({ n: 3, base: [226, 220, 208], grout: [188, 180, 168], seed: 41 }, { roughness: 0.45 });
  const uWall = std({ color: 0xf1ece2, roughness: 0.85 });
  const uWood = std({ map: T.plain({ base: [176, 128, 84], seed: 43, amp: 0.18, scales: [[4, 0.2], [64, 0.5], [256, 0.3]] }), roughness: 0.6 });
  floorRect(g, C.x0, C.x1, C.z0, C.z1, uFloor); ceilRect(g, C.x0, C.x1, C.z0, C.z1, M.nCeil, C.H);
  // Wände (Süd mit Tür zum Bad, West mit der neuen Tür)
  wallX(g, C.x0, N.door.x0, C.z0 + 0.01, 0, C.H, uWall, 1); wallX(g, N.door.x1, C.x1, C.z0 + 0.01, 0, C.H, uWall, 1); wallX(g, N.door.x0, N.door.x1, C.z0 + 0.01, 2.4, C.H, uWall, 1);
  wallX(g, C.x0, C.x1, C.z1, 0, C.H, uWall, -1); wallZ(g, C.z0, C.z1, C.x1, 0, C.H, uWall, -1);
  wallZ(g, C.z0, E.z0, C.x0 + 0.01, 0, C.H, uWall, 1); wallZ(g, E.z1, C.z1, C.x0 + 0.01, 0, C.H, uWall, 1); wallZ(g, E.z0, E.z1, C.x0 + 0.01, E.h, C.H, uWall, 1);
  // Holzvertäfelung unten
  box(g, C.x1 - C.x0, 1.1, 0.03, (C.x0 + C.x1) / 2, 0.55, C.z1 - 0.02, uWood); box(g, 0.03, 1.1, C.z1 - C.z0, C.x1 - 0.02, 0.55, (C.z0 + C.z1) / 2, uWood);
  box(g, 0.03, 1.1, E.z0 - C.z0 - 0.15, C.x0 + 0.03, 0.55, (C.z0 + E.z0 - 0.15) / 2, uWood); box(g, 0.03, 1.1, C.z1 - E.z1 - 0.15, C.x0 + 0.03, 0.55, (C.z1 + E.z1 + 0.15) / 2, uWood);
  box(g, N.door.x0 - C.x0, 1.1, 0.03, (C.x0 + N.door.x0) / 2, 0.55, C.z0 + 0.03, uWood); box(g, C.x1 - N.door.x1, 1.1, 0.03, (C.x1 + N.door.x1) / 2, 0.55, C.z0 + 0.03, uWood);
  // Türrahmen zum Bad
  box(g, 0.08, 2.4, 0.14, N.door.x0, 1.2, C.z0 + 0.05, M.frame); box(g, 0.08, 2.4, 0.14, N.door.x1, 1.2, C.z0 + 0.05, M.frame); box(g, 1.7, 0.1, 0.14, (N.door.x0 + N.door.x1) / 2, 2.42, C.z0 + 0.05, M.frame);
  // Spinde: Ostwand und Nordwand, Holzfronten mit Nummern
  const lockCols = [0xd9a066, 0xc98f58, 0xe2ae74];
  const lockT = (i) => T.textTex(64, 160, (c, w, h) => { c.fillStyle = '#' + lockCols[i % 3].toString(16); c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(80,50,25,0.45)'; c.lineWidth = 3; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = 'rgba(60,40,20,0.55)'; for (let y = 16; y < 40; y += 5) c.fillRect(14, y, 36, 2); c.fillStyle = '#fff'; c.fillRect(20, 52, 24, 16); c.fillStyle = '#333'; c.font = 'bold 13px Mont8'; c.textAlign = 'center'; c.fillText(String(101 + i), 32, 65); });
  for (let i = 0; i < 14; i++) { const z = C.z0 + 0.9 + i * 0.56; if (z > C.z1 - 0.6) break; const lm = std({ map: lockT(i), roughness: 0.55 }); const b = box(g, 0.5, 1.95, 0.54, C.x1 - 0.28, 0.98, z, lm); box(g, 0.03, 0.1, 0.04, C.x1 - 0.55, 1.05, z + 0.17, M.chrome); }
  for (let i = 0; i < 12; i++) { const x = C.x1 - 1.2 - i * 0.56; if (x < 6.2) break; const lm = std({ map: lockT(i + 5), roughness: 0.55 }); box(g, 0.54, 1.95, 0.5, x, 0.98, C.z1 - 0.28, lm); box(g, 0.03, 0.1, 0.04, x + 0.17, 1.05, C.z1 - 0.55, M.chrome); }
  // Bänke mit Handtüchern und Taschen
  for (const [bx, bz, len] of [[10.2, 26.2, 3.6], [7.6, 28.6, 2.6]]) { box(g, 0.45, 0.06, len, bx, 0.46, bz, uWood); for (const dz of [-len / 2 + 0.3, len / 2 - 0.3]) box(g, 0.4, 0.43, 0.05, bx, 0.22, bz + dz, M.chrome); }
  const towelC2 = [0x4aa3df, 0xf2c12e, 0xe8584a, 0x5cc29a];
  [[10.2, 25.1, 0], [10.25, 27.3, 1], [7.6, 29.3, 2]].forEach(([x, z, i]) => { box(g, 0.42, 0.05, 0.55, x, 0.51, z, std({ color: towelC2[i], roughness: 0.95 })); box(g, 0.05, 0.3, 0.55, x + 0.2, 0.35, z, std({ color: towelC2[i], roughness: 0.95 })); });
  box(g, 0.32, 0.26, 0.5, 10.15, 0.62, 26.1, std({ color: 0x2c3e66, roughness: 0.8 })); box(g, 0.3, 0.2, 0.4, 7.6, 0.59, 28.1, std({ color: 0xd35d3a, roughness: 0.8 }));
  // Spiegel + Ablage an der Südwand, Pflanzen, Fön
  box(g, 2.2, 0.9, 0.03, 6.5, 1.6, C.z0 + 0.06, std({ color: 0xdfe9ec, roughness: 0.12, metalness: 0.35, envMapIntensity: 1.5 })); box(g, 2.3, 0.04, 0.25, 6.5, 1.1, C.z0 + 0.15, uWood);
  const pot = std({ color: 0xe6dccb, roughness: 0.7 }), leaf = std({ color: 0x4f8f3c, roughness: 0.8 });
  for (const [px, pz] of [[13.4, 22.6], [4.4, 30.4], [8.9, 22.6]]) { const pp = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.4, 16), pot); pp.position.set(px, 0.2, pz); g.add(pp); for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), leaf); l.scale.set(0.6, 1.4, 0.6); l.position.set(px + Math.cos(k) * 0.15, 0.6 + (k % 3) * 0.12, pz + Math.sin(k * 2) * 0.15); l.rotation.z = Math.cos(k) * 0.5; g.add(l); } }
  // Lampen
  for (const [x, z] of [[6.5, 25], [10.3, 25], [6.5, 29], [10.3, 29.2]]) { const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 24), M.lamp); lp.position.set(x, C.H - 0.02, z); g.add(lp); }
  signMesh(g, 'DAMEN  ·  HERREN', 1.6, 0.3, 10.3, 2.55, C.z1 - 0.32, Math.PI, { fs: 70 });
  U.umkLight = new THREE.PointLight(0xffdcb0, 0, 12, 1.4); U.umkLight.position.set(9, 2.5, 26.5); g.add(U.umkLight);
  // Die neue Tür: alte Stahltür, halb offen, Scharnier an der Nordseite, geht in die Umkleide auf
  const dz0 = E.z0, dz1 = E.z1, dw = dz1 - dz0;
  const rust = std({ map: T.plain({ base: [96, 112, 104], seed: 47, amp: 0.3, scales: [[6, 0.3], [48, 0.4], [200, 0.3]] }), roughness: 0.55, metalness: 0.55 });
  const fr = std({ color: 0x3a3f3c, roughness: 0.5, metalness: 0.6 });
  U.doorFrame = new THREE.Group(); g.add(U.doorFrame);
  box(U.doorFrame, 0.22, E.h + 0.1, 0.08, C.x0 + 0.02, (E.h + 0.1) / 2, dz0 - 0.04, fr); box(U.doorFrame, 0.22, E.h + 0.1, 0.08, C.x0 + 0.02, (E.h + 0.1) / 2, dz1 + 0.04, fr); box(U.doorFrame, 0.22, 0.1, dw + 0.16, C.x0 + 0.02, E.h + 0.05, (dz0 + dz1) / 2, fr);
  U.newDoor = new THREE.Group(); U.newDoor.position.set(C.x0 + 0.03, 0, dz1); g.add(U.newDoor);
  const leaf2 = new THREE.Group(); U.newDoor.add(leaf2);
  box(leaf2, 0.05, E.h - 0.02, dw - 0.04, 0, (E.h - 0.02) / 2, -dw / 2, rust);
  box(leaf2, 0.1, 0.04, 0.16, 0.06, 1.05, -dw + 0.12, M.chrome);
  const stT = T.textTex(256, 320, (c, w, h) => { c.fillStyle = '#f2c12e'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14); c.beginPath(); c.moveTo(w / 2, 30); c.lineTo(w / 2 + 62, 140); c.lineTo(w / 2 - 62, 140); c.closePath(); c.lineWidth = 12; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.stroke(); c.font = '78px Anton'; c.textAlign = 'center'; c.fillText('!', w / 2, 132); c.font = '44px Anton'; c.fillText('ACHTUNG', w / 2, 196); c.font = '25px Mont8'; c.fillText('BETRETEN AUF', w / 2, 238); c.fillText('EIGENE GEFAHR', w / 2, 270); });
  const st2 = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.65), std({ map: stT, roughness: 0.6 })); st2.position.set(0.03, 1.45, -dw / 2); st2.rotation.y = Math.PI / 2; leaf2.add(st2);
  U.doorLeak = new THREE.PointLight(0x40d0c0, 0, 6, 1.6); U.doorLeak.position.set(C.x0 + 0.5, 1.0, (dz0 + dz1) / 2); g.add(U.doorLeak);
  
  }
  const E = HALL.entry;
  // ================= POOLROOMS: HALLE (endlos, Module) =================
  const Hh = HALL, holes = [], mods = [0, -48, -96];
  U.w1 = waterMat(0x30cfd0, 0.62); U.w2 = waterMat(0x0b8d9c, 0.84);
  for (const xo of mods) {
    const P1 = { x0: -34 + xo, x1: -2 + xo, z0: 27.5, z1: 33.5, depth: 0.9 }, P2a = { x0: -34 + xo, x1: -21.5 + xo, z0: 38.5, z1: 54, depth: 4.2 }, P2b = { x0: -18.5 + xo, x1: -2 + xo, z0: 38.5, z1: 54, depth: 4.2 };
    holes.push(P1, P2a, P2b);
    U.pools.push(pool(g, M, null, { ...P1, tile: M.pool, water: U.w1, lamps: xo > -60 }));
    for (const P of [P2a, P2b]) U.pools.push(pool(g, M, null, { ...P, tile: M.deep, water: U.w2, gutter: true, lamps: xo > -60 }));
    for (const x of [-28, -10]) box(g, 1.0, Hh.H + 4.2, 1.0, x + xo, (Hh.H - 4.2) / 2, 47.5, M.white);
    for (let x = P2a.x0 + 3; x < P2b.x1; x += 9) depthMark(g, '4,20 m', x, P2a.z0 - 0.55, 0);
    ladder(g, M, -6 + xo, P2a.z0, 1); ladder(g, M, -30 + xo, P2a.z0, 1);
    for (let i = 0; i < 3; i++) box(g, 3, 0.3, 0.4, P1.x1 - 2, -0.15 - i * 0.3, P1.z0 + 0.2 + i * 0.4, M.pool);
  }
  floorHoles(g, Hh.x0, Hh.x1, Hh.z0, Hh.z1 - 0.4, holes, M.floor);
  wallX(g, Hh.x0, Hh.x1, Hh.z0, 0, Hh.H, M.white, 1); wallZ(g, Hh.z0, Hh.z1, Hh.x0, 0, Hh.H, M.white, 1);
  wallZ(g, E.z1, Hh.z1, Hh.x1, 0, Hh.H, M.white, -1); wallZ(g, Hh.z0, E.z0, Hh.x1, 0, Hh.H, M.white, -1); wallZ(g, E.z0, E.z1, Hh.x1, E.h, Hh.H, M.white, -1);
  U.blocker = box(g, 0.12, E.h, E.z1 - E.z0, Hh.x1 - 0.07, E.h / 2, (E.z0 + E.z1) / 2, M.white); U.blocker.visible = false;
  ceilRect(g, Hh.x0, Hh.x1, Hh.z0, R2.wall, M.white, Hh.H);
  const litH = new Set(['-8,35', '-24,35', '-32,35', '-56,35', '-16,51', '-88,51']);
  for (let x = 0; x >= -144; x -= 8) for (const z of [27, 35, 43, 51]) sky(g, M, x, z, Hh.H, litH.has(`${x},${z}`));
  const ah = []; for (let cx = -146; cx < 2; cx += 7) ah.push({ cx, w: 4.2, h: 5.4 });
  archWall(g, Hh.x0, Hh.x1, Hh.H, ah, 0.8, M.white, Hh.arcZ);
  for (let x = -146.5; x + 3.5 < 3.0; x += 7) box(g, 0.9, Hh.H, 0.5, x + 3.5, Hh.H / 2, Hh.z0 + 0.25, M.white);
  { const bm = M.pool, y = 1.15, h = 0.14, e = 0.015; box(g, Hh.x1 - Hh.x0, h, e, (Hh.x0 + Hh.x1) / 2, y, Hh.z0 + e, bm); box(g, e, h, Hh.z1 - E.z1, Hh.x1 - e, y, (E.z1 + Hh.z1) / 2, bm); }
  for (let i = 0; i < 12; i++) box(g, 2.0, 0.22, 0.42, -70, 0.11 + i * 0.22, 45 + i * 0.42, M.white);
  box(g, 2.0, 2.64, 0.42 * 12, -70, 1.32 - 0.11, 45 + 0.42 * 5.5, M.white);
  aoStrip(g, M, (Hh.x0 + Hh.x1) / 2, 0.012, Hh.z0 + 0.35, Hh.x1 - Hh.x0, 0.7, [-Math.PI / 2, 0, 0], 0.22);
  // ================= RAUM 2: schmaler Steg zwischen tiefem Wasser =================
  U.w3 = waterMat(0x0a8494, 0.86);
  const L2 = { x0: Hh.x0, x1: R2.wx0, z0: R2.z0, z1: R2.z1, depth: R2.depth }, Rr = { x0: R2.wx1, x1: Hh.x1, z0: R2.z0, z1: R2.z1, depth: R2.depth };
  U.pools.push(pool(g, M, null, { ...L2, tile: M.deep, water: U.w3, lamps: false, coping: false }));
  U.pools.push(pool(g, M, null, { ...Rr, tile: M.deep, water: U.w3, lamps: false, coping: false }));
  for (const [x0, x1] of [[L2.x0, L2.x1], [Rr.x0, Rr.x1]]) for (let x = Math.max(x0 + 1, -60); x < x1 - 0.5; x += 3.2) for (const z of [R2.z0 + 0.01, R2.z1 - 0.01]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 5, 5) })); l.position.set(x, -0.8, z); l.rotation.y = z < 80 ? 0 : Math.PI; g.add(l); }
  for (const x of [R2.wx0, R2.wx1]) { for (let z = R2.z0 + 4; z < R2.z1; z += 3.2) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 5, 5) })); l.position.set(x + (x < -20 ? -0.01 : 0.01), -0.8, z); l.rotation.y = x < -20 ? -Math.PI / 2 : Math.PI / 2; g.add(l); } }
  floorRect(g, R2.wx0, R2.wx1, Hh.arcZ - 0.4, R2.z1, M.floor); floorRect(g, Hh.x0, Hh.x1, R2.z1, R2.wall, M.floor);
  for (const sd of [R2.wx0, R2.wx1]) { box(g, 0.2, 0.05, R2.z1 - R2.z0, sd + (sd < -20 ? 0.1 : -0.1), 0.02, (R2.z0 + R2.z1) / 2, M.coping); wallZ(g, R2.z0, R2.z1, sd, -R2.depth, 0, M.deep, sd < -20 ? -1 : 1); }
  box(g, Hh.x1 - Hh.x0, 0.05, 0.25, (Hh.x0 + Hh.x1) / 2, 0.02, R2.z1 + 0.12, M.coping);
  for (let z = 63; z < R2.z1 - 2; z += 7) { for (const x of [-24.5, -15.5, -33.5, -6.5, -42.5, 2.5, -51.5]) box(g, 1.0, Hh.H + R2.depth, 1.0, x, (Hh.H - R2.depth) / 2, z, M.white); }
  for (let x = 0; x >= -144; x -= 8) for (const z of [64, 72, 80, 88, 96, 104]) if (Math.abs(x + 20) > 6 || true) sky(g, M, x, z, Hh.H, (x === -16 || x === -24) && (z === 72 || z === 96));
  // Rückwand mit Notausgang
  const D = R2, dw = 1.3, dh = 2.3;
  wallX(g, Hh.x0, D.doorX - dw / 2, D.wall, 0, Hh.H, M.white, -1); wallX(g, D.doorX + dw / 2, Hh.x1, D.wall, 0, Hh.H, M.white, -1); wallX(g, D.doorX - dw / 2, D.doorX + dw / 2, D.wall, dh, Hh.H, M.white, -1);
  wallX(g, H3.x0, D.doorX - dw / 2, D.wall + 0.05, 0, H3.H, M.white, 1); wallX(g, D.doorX + dw / 2, H3.x1, D.wall + 0.05, 0, H3.H, M.white, 1); wallX(g, D.doorX - dw / 2, D.doorX + dw / 2, D.wall + 0.05, dh, H3.H, M.white, 1);
  box(g, 0.1, dh + 0.1, 0.14, D.doorX - dw / 2 - 0.05, dh / 2, D.wall + 0.12, M.frame); box(g, 0.1, dh + 0.1, 0.14, D.doorX + dw / 2 + 0.05, dh / 2, D.wall + 0.12, M.frame); box(g, dw + 0.2, 0.1, 0.14, D.doorX, dh + 0.05, D.wall + 0.12, M.frame);
  box(g, 0.1, dh + 0.1, 0.14, D.doorX - dw / 2 - 0.05, dh / 2, D.wall - 0.04, M.frame); box(g, 0.1, dh + 0.1, 0.14, D.doorX + dw / 2 + 0.05, dh / 2, D.wall - 0.04, M.frame); box(g, dw + 0.2, 0.1, 0.14, D.doorX, dh + 0.05, D.wall - 0.04, M.frame);
  U.doorPivot = new THREE.Group(); U.doorPivot.position.set(D.doorX - dw / 2, 0, D.wall + 0.02); g.add(U.doorPivot);
  const leafM = std({ color: 0x5c6a6e, roughness: 0.5, metalness: 0.3 }); box(U.doorPivot, dw - 0.04, dh - 0.03, 0.05, dw / 2, dh / 2, 0, leafM); box(U.doorPivot, 0.9, 0.05, 0.08, dw / 2, 1.05, -0.06, M.chrome); box(U.doorPivot, 0.9, 0.05, 0.08, dw / 2, 1.05, 0.06, M.chrome);
  const at = T.textTex(512, 220, (c, w, h) => { c.fillStyle = '#0c8a3a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8fff0'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 68px Arial'; c.fillText('NOTAUSGANG', w / 2, h * 0.36); c.font = 'bold 70px Arial'; c.fillText('🏃 →', w / 2, h * 0.74); });
  U.exitSign = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.6), new THREE.MeshBasicMaterial({ map: at, color: new THREE.Color(1.6, 1.6, 1.6) })); U.exitSign.position.set(D.doorX, dh + 0.55, D.wall - 0.06); U.exitSign.rotation.y = Math.PI; g.add(U.exitSign);
  U.exitLight = new THREE.PointLight(0x3dff7a, 0, 7, 1.8); U.exitLight.position.set(D.doorX, 2.6, D.wall - 1.0); g.add(U.exitLight);
  // ================= HALLE 3 (Teil 2): Rutschenhalle, Steg aus Startblöcken, zwei Rutschen =================
  U.stairLight = new THREE.PointLight(0x4dff8a, 0, 6, 1.6); g.add(U.stairLight);
  const P3 = { x0: H3.x0 + 1.0, x1: H3.x1 - 1.0, z0: 110.6, z1: 147.4, depth: 3.6 };
  U.w4 = waterMat(0x08717e, 0.62); U.w4.emissiveIntensity = 0.16;
  U.pools.push(pool(g, M, null, { ...P3, tile: M.deep, water: U.w4, lamps: true, coping: true }));
  floorHoles(g, H3.x0, H3.x1, D.wall + 0.05, H3.z1, [P3], M.floor);
  wallZ(g, D.wall, H3.z1, H3.x0, 0, H3.H, M.white, 1); wallZ(g, D.wall, H3.z1, H3.x1, 0, H3.H, M.white, -1); wallX(g, H3.x0, H3.x1, H3.z1, 0, H3.H, M.white, -1);
  ceilRect(g, H3.x0, H3.x1, D.wall, H3.z1, M.white, H3.H);
  for (let x = H3.x0 + 4; x < H3.x1 - 2; x += 8) for (let z = D.wall + 4; z < H3.z1 - 1; z += 8) sky(g, M, x, z, H3.H, (Math.abs(x + 20) < 5 && (z < 114 || (z > 130 && z < 136) || z > 150)));
  for (let z = 116; z < 146; z += 9) for (const x of [-29.5, -10.5]) box(g, 0.9, H3.H + P3.depth, 0.9, x, (H3.H - P3.depth) / 2, z, M.white);
  // Startblöcke
  const blockTop = std({ color: 0xeef3f2, roughness: 0.4 }), blockNum = (i) => T.textTex(128, 64, (c, w, h) => { c.fillStyle = '#eef3f2'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f5fae'; c.fillRect(0, h * 0.72, w, h * 0.28); c.fillStyle = '#123'; c.font = '42px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), w / 2, h * 0.38); });
  U.blocks = [];
  for (let i = 0; i < BLK.n; i++) { const p = blockPos(i); const grp = new THREE.Group(); grp.position.set(p.x, -0.1, p.z); g.add(grp);
    box(grp, 0.44, P3.depth + 0.3, 0.44, 0, 0.1 - (P3.depth + 0.3) / 2 + 0.3, 0, M.white);
    const top = box(grp, 0.64, 0.1, 0.62, 0, BLK.top - 0.05 + 0.1, 0, blockTop); top.rotation.x = -0.06;
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), std({ map: blockNum(i), roughness: 0.5 })); nm.position.set(0, 0.32 + 0.1, -0.225); nm.rotation.y = Math.PI; grp.add(nm);
    U.blocks.push(grp); }
  // Zettel auf einem Startblock
  { const p = blockPos(BLK.note); const nt = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.34), new THREE.MeshStandardMaterial({ map: T.textTex(300, 400, (c) => drawNote(c, 300, 400, true)), roughness: 0.6 })); nt.rotation.set(-Math.PI / 2 - 0.06, 0, 0.35); nt.position.set(0.05, BLK.top + 0.1 + 0.012, 0.04); U.blocks[BLK.note].add(nt); }
  // Schatten unter Wasser (von oben gesehen: liegende Gestalt)
  const shT = T.textTex(256, 512, (c, w, h) => { c.filter = 'blur(10px)'; c.fillStyle = 'rgba(0,0,0,1)'; c.beginPath(); c.ellipse(w / 2, h * 0.16, w * 0.12, w * 0.14, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(w / 2, h * 0.45, w * 0.17, h * 0.2, 0, 0, 7); c.fill(); c.fillRect(w * 0.42, h * 0.6, w * 0.07, h * 0.36); c.fillRect(w * 0.52, h * 0.6, w * 0.07, h * 0.36); c.save(); c.translate(w * 0.36, h * 0.3); c.rotate(0.5); c.fillRect(-w * 0.03, 0, w * 0.06, h * 0.34); c.restore(); c.save(); c.translate(w * 0.64, h * 0.3); c.rotate(-0.5); c.fillRect(-w * 0.03, 0, w * 0.06, h * 0.34); c.restore(); });
  U.uwShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 4.2), new THREE.MeshBasicMaterial({ map: shT, transparent: true, opacity: 0, depthWrite: false, color: 0x000000, fog: false })); U.uwShadow.rotation.x = -Math.PI / 2; U.uwShadow.position.set(-30, -0.55, 128); U.uwShadow.renderOrder = 5; g.add(U.uwShadow);
  // Wellenringe (Platschen)
  const ringT = T.textTex(128, 128, (c) => { c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 5; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(64, 64, 38, 0, 7); c.stroke(); });
  U.ripples = Array.from({ length: 6 }, () => { const r = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringT, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.7, 0.95, 1) })); r.rotation.x = -Math.PI / 2; r.position.y = -0.07; r.renderOrder = 4; g.add(r); return r; });
  // Rutschen überall (Röhren aus Glasfaser, verblichene Farben)
  const slideMats = [0xeef3f2, 0xe9d48e, 0x8fd3cc, 0xd99a92].map(c => std({ color: c, roughness: 0.28, side: THREE.DoubleSide, envMapIntensity: 0.6 }));
  const tube = (pts, r, m, seg = 160) => { const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); const ms = new THREE.Mesh(new THREE.TubeGeometry(cv, seg, r, 18, false), m); g.add(ms); return { ms, cv }; };
  const helix = (cx, cz, y0, y1, rad, turns, ph, m) => { const pts = []; for (let k = 0; k <= 60; k++) { const u = k / 60, a = ph + u * turns * Math.PI * 2; pts.push([cx + Math.cos(a) * rad, y0 + (y1 - y0) * u, cz + Math.sin(a) * rad]); } tube(pts, 0.5, m, 260);
    const tw = box(g, 1.4, y0 + 0.2, 1.4, cx + Math.cos(ph) * (rad + 1.3), (y0 + 0.2) / 2, cz + Math.sin(ph) * (rad + 1.3), M.white); box(g, 2.2, 0.12, 2.2, cx + Math.cos(ph) * (rad + 1.3), y0 + 0.26, cz + Math.sin(ph) * (rad + 1.3), M.coping);
    for (let k = 0; k < 4; k++) box(g, 0.14, y0 * (1 - k / 4), 0.14, cx + Math.cos(ph + k * 1.6) * rad, y0 * (1 - k / 4) / 2, cz + Math.sin(ph + k * 1.6) * rad, M.chrome); };
  helix(-30.2, 119, 6.6, 0.2, 2.3, 2.2, 0.4, slideMats[0]); helix(-9.8, 124, 6.8, 0.2, 2.1, 2.5, 2.6, slideMats[2]); helix(-30.4, 137.5, 6.4, 0.2, 2.2, 2.0, -0.6, slideMats[1]); helix(-9.6, 141, 6.6, 0.2, 2.4, 2.3, 3.4, slideMats[3]);
  tube([[-35, 7.2, 112], [-27, 6.4, 118], [-18, 5.6, 117], [-12, 4.8, 122], [-15, 3.6, 129], [-24, 2.4, 131], [-26.5, 0.4, 134]], 0.45, slideMats[2]);
  tube([[-5, 7.4, 150], [-12, 6.8, 146], [-24, 6.0, 148], [-31, 4.8, 143], [-28, 3.2, 136], [-22.5, 1.6, 139], [-23.2, 0.3, 142.5]], 0.45, slideMats[0]);
  tube([[-35, 6.0, 152], [-29, 5.2, 156], [-21, 6.2, 155.5], [-12, 5.4, 156], [-6, 3.0, 152], [-8.5, 1.0, 148.6]], 0.42, slideMats[1]);
  // Ende der Halle: zwei Rutschen (links trocken = +x, gelb | rechts mit Wasser = -x, dunkelblau)
  const dryM = std({ color: 0xe8b93a, roughness: 0.38, side: THREE.DoubleSide, envMapIntensity: 0.5 }), wetM = std({ color: 0x1c4f9c, roughness: 0.04, side: THREE.DoubleSide, envMapIntensity: 1.4 });
  const voidM = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide });
  const slidePts = (x) => [[x, 1.25, 151.8], [x, 1.15, 153.2], [x, 0.98, 154.8], [x, 0.78, 156.3], [x, 0.62, 157.7], [x, 0.5, 159.2]];
  for (const [x, wet, sd] of [[SL.left, false, 1], [SL.right, true, -1]]) {
    box(g, 1.6, 1.0, 1.7, x, 0.5, 150.6, M.white); for (let k = 0; k < 4; k++) box(g, 1.6, 0.25, 0.4, x, 0.125 + k * 0.25, 148.95 + k * 0.4, M.white);
    for (const dx of [-0.75, 0.75]) { for (const yy of [1.45, 1.85]) box(g, 0.05, 0.05, 1.7, x + dx, yy, 150.6, M.chrome); for (const zz of [149.8, 151.4]) box(g, 0.05, 0.9, 0.05, x + dx, 1.45, zz, M.chrome); }
    const cv = new THREE.CatmullRomCurve3(slidePts(x).map(p => new THREE.Vector3(...p)));
    const tb = new THREE.Mesh(new THREE.TubeGeometry(cv, 90, 0.58, 24, false), wet ? wetM : dryM); g.add(tb);
    // Röhre verschwindet hinter der Rückwand ins Dunkle: schwarzer Abschluss im Inneren
    const cap = new THREE.Mesh(new THREE.CircleGeometry(0.57, 24), voidM); cap.position.set(x, 0.62, 157.75); cap.rotation.x = 0.1; g.add(cap);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 10, 36), M.coping); rim.position.set(x, 1.25, 151.8); g.add(rim);
    // Wandkragen, wo die Röhre in der Rückwand verschwindet
    const col = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.08, 10, 36), M.coping); col.position.set(x, 0.66, 157.93); g.add(col);
    if (wet) {
      const wt = T.textTex(64, 256, (c, w, h) => { c.fillStyle = 'rgba(150,235,255,0.55)'; c.fillRect(0, 0, w, h); for (let k = 0; k < 50; k++) { c.fillStyle = `rgba(240,255,255,${0.4 + Math.random() * 0.6})`; c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 12 + Math.random() * 30); } });
      wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(1, 6);
      U.slideWater = new THREE.MeshBasicMaterial({ map: wt, transparent: true, depthWrite: false, color: new THREE.Color(1.1, 1.3, 1.4), side: THREE.DoubleSide });
      // Wasserfilm als flache Rinne am Röhrenboden (folgt genau der Röhre, liegt innen)
      const pts = cv.getPoints(80), pos = [], uv = [], idx = [];
      pts.forEach((p, i) => { for (const s2 of [-1, 1]) { const a2 = s2 * 0.62; pos.push(p.x + Math.sin(a2) * 0.53, p.y - Math.cos(a2) * 0.53, p.z); uv.push(s2 < 0 ? 0 : 1, i / 80 * 6); } if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i); });
      const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fg.setIndex(idx);
      g.add(new THREE.Mesh(fg, U.slideWater));
      // Rohr mit Wasserstrahl in die Röhre, nasse Pfütze auf dem Podest
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 12), M.chrome); pipe.rotation.x = Math.PI / 2; pipe.position.set(x, 2.05, 151.9); g.add(pipe);
      const wM = std({ color: 0xbff2ff, emissive: 0x4cc8dc, emissiveIntensity: 0.7, roughness: 0.02, transparent: true, opacity: 0.85, envMapIntensity: 2 });
      const fall = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.85, 14), wM); fall.position.set(x, 1.62, 151.55); g.add(fall);
      const pud = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.5), std({ color: 0x0b6a78, roughness: 0.02, metalness: 0.2, transparent: true, opacity: 0.55, envMapIntensity: 1.8 })); pud.rotation.x = -Math.PI / 2; pud.position.set(x, 1.006, 150.55); g.add(pud);
    }
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.35), new THREE.MeshBasicMaterial({ map: T.textTex(256, 128, (c, w, h) => { c.fillStyle = '#123'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#fff'; c.font = '64px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(sd > 0 ? '1' : '2', w / 2, h / 2 + 2); }), color: new THREE.Color(1.2, 1.2, 1.2) })); sg.position.set(x, 2.6, 152.3); sg.rotation.y = Math.PI; g.add(sg);
  }
  U.slideLamp = new THREE.Mesh(new THREE.BoxGeometry(5, 0.08, 0.4), M.lamp); U.slideLamp.position.set(-20, 3.6, 152.6); g.add(U.slideLamp);
  // Zettel auf dem Boden
  U.noteTex = T.textTex(300, 400, (c) => drawNote(c, 300, 400, true));
  U.note = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshStandardMaterial({ map: U.noteTex, roughness: 0.6 }));
  U.note.rotation.set(-Math.PI / 2, 0, 0.5); U.note.position.set(1.2, 0.012, 25.0); g.add(U.note);
  // Schatten nur im normalen Hallenbad
  nr.traverse(o => { if (o.isMesh && !o.material.transparent && !(o.material.isShaderMaterial)) { o.castShadow = true; o.receiveShadow = true; } });
  op.castShadow = false; op2.castShadow = false; op3.castShadow = false;
  return U;
}

// Zettel (auch als Overlay benutzt). small = Version auf dem Boden
export function drawNote(c, w, h, small = false) {
  c.save(); c.fillStyle = '#efe9d8'; c.fillRect(0, 0, w, h);
  // Nassflecken
  const r = T.rng(4); for (let i = 0; i < 14; i++) { const x = r() * w, y = r() * h, rr = (0.05 + r() * 0.18) * w; const gr = c.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(120,140,140,0.16)'); gr.addColorStop(1, 'rgba(120,140,140,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }
  c.strokeStyle = 'rgba(80,120,170,0.35)'; c.lineWidth = w / 300; for (let y = h * 0.14; y < h; y += h / 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.strokeStyle = 'rgba(200,60,60,0.35)'; c.beginPath(); c.moveTo(w * 0.12, 0); c.lineTo(w * 0.12, h); c.stroke();
  if (small) { c.fillStyle = 'rgba(30,30,40,0.85)'; for (let i = 0; i < 10; i++) c.fillRect(w * 0.18, h * (0.18 + i * 0.07), w * (0.4 + r() * 0.35), h * 0.02); }
  c.restore();
}
