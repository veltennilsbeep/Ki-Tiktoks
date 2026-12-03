// Kleine Block-Städte auf den Plattformen der Schachfiguren
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PAL } from './art.js';
import { TEX, M, mesh, rep, rng, boxUV } from './assets.js';

// ---------- gemeinsame Materialien ----------
let MAT;
function mats() {
  if (MAT) return MAT;
  const plaster = PAL.plaster.map((c, i) => M({ map: rep(i % 2 ? TEX.plaster : TEX.stucco, 0.35), color: c }));
  MAT = {
    plaster, trim: M({ color: PAL.trim }), stone: M({ map: rep(TEX.stoneTiles, 0.5), color: 0xb0a898 }),
    roof: M({ map: rep(TEX.roof, 0.16), color: 0xd09078 }), roof2: M({ map: rep(TEX.roof2, 0.16), color: 0xb0a0a8 }),
    roofDark: M({ map: rep(TEX.roof, 0.16), color: 0x8a6a64 }),
    glassLit: M({ color: 0xffe2b0, emissive: 0xffb050, emissiveIntensity: 0.6, roughness: 0.3 }),
    glassDim: M({ color: 0x7fb6e0, roughness: 0.08, envMapIntensity: 1.2 }),
    door: M({ map: rep(TEX.planks, 0.6), color: 0x8a5a3a }),
    wood: M({ map: rep(TEX.planks, 0.5), color: 0xa07050 }),
    metal: M({ color: PAL.metal, roughness: 0.45, metalness: 0.6 }),
    lantern: M({ color: 0xfff0c8, emissive: 0xffc060, emissiveIntensity: 1.0 }),
    cobble: M({ map: rep(TEX.stoneTiles, 3), color: 0xb8a890, roughness: 0.9 }),
    plaza: M({ map: rep(TEX.herring, 1.6), color: 0xc8b8a0, roughness: 0.9 }),
    leafA: M({ color: PAL.leafA, flatShading: true }), leafB: M({ color: PAL.leafB, flatShading: true }), bark: M({ color: PAL.bark }),
    debris: M({ color: 0x8a5a44, roughness: 0.95, flatShading: true }), dust: null,
    floorPlanks: M({ map: rep(TEX.oak, 0.5), color: 0xc09a78, roughness: 0.6 }),
    interiorWall: M({ map: rep(TEX.plasterRough, 0.4), color: 0xe8d8bc }),
  };
  return MAT;
}

/** Statische Meshes einer Gruppe nach Material zusammenfassen (schneller in SwiftShader) */
export function bakeStatic(group) {
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert(); const buckets = new Map(); const remove = [];
  group.traverse(o => {
    if (!o.isMesh || o.userData.dynamic) return;
    let p = o.parent, dyn = false; while (p && p !== group) { if (p.userData.dynamic) dyn = true; p = p.parent; } if (dyn) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    if (mats.length > 1) return; // Multi-Material nicht backen
    const key = mats[0]; if (!buckets.has(key)) buckets.set(key, []); buckets.get(key).push(g); remove.push(o);
  });
  remove.forEach(o => o.parent.remove(o));
  for (const [m, list] of buckets) { const merged = mergeGeometries(list, false); const mm = new THREE.Mesh(merged, m); mm.castShadow = mm.receiveShadow = true; group.add(mm); }
  return group;
}

// ---------- Bausteine ----------
function gableRoof(w, d, h, mat, over = 0.4) {
  const s = new THREE.Shape(); s.moveTo(-d / 2 - over, 0); s.lineTo(0, h); s.lineTo(d / 2 + over, 0); s.lineTo(-d / 2 - over, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: w + over * 2, bevelEnabled: false }); g.translate(0, 0, -(w + over * 2) / 2);
  const m = new THREE.Mesh(g, mat); m.rotation.y = Math.PI / 2; m.castShadow = m.receiveShadow = true; return m;
}
function windowAt(g, x, y, z, w = 1.0, h = 1.3, lit = true, rotY = 0) {
  const M_ = mats(); const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.y = rotY; g.add(p);
  p.add(mesh(new THREE.BoxGeometry(w + 0.25, h + 0.25, 0.12), M_.trim, 0, 0, 0.02));
  p.add(mesh(new THREE.BoxGeometry(w, h, 0.1), lit ? M_.glassLit : M_.glassDim, 0, 0, 0.06));
  p.add(mesh(new THREE.BoxGeometry(0.07, h, 0.13), M_.trim, 0, 0, 0.08));
  p.add(mesh(new THREE.BoxGeometry(w, 0.07, 0.13), M_.trim, 0, h * 0.1, 0.08));
  p.add(mesh(new THREE.BoxGeometry(w + 0.4, 0.1, 0.3), M_.trim, 0, -h / 2 - 0.12, 0.12));
  return p;
}
/** Haus: Front zeigt nach +z (lokal). opts: w,d,floors,color,roof('gable'|'flat'),lit(0..1),seed */
export function house(o) {
  const M_ = mats(); const r = rng(o.seed || 1); const g = new THREE.Group();
  const fh = 3.0, H = o.floors * fh + 0.4, w = o.w, d = o.d;
  const pm = M_.plaster[(o.color ?? Math.floor(r() * 7)) % M_.plaster.length];
  g.add(mesh(boxUV(w, H, d, 3), pm, 0, H / 2, 0));
  g.add(mesh(boxUV(w + 0.12, 0.7, d + 0.12, 2), M_.stone, 0, 0.35, 0));          // Sockel
  g.add(mesh(new THREE.BoxGeometry(w + 0.25, 0.22, d + 0.25), M_.trim, 0, fh + 0.1, 0)); // Gesims
  g.add(mesh(new THREE.BoxGeometry(w + 0.3, 0.3, d + 0.3), M_.trim, 0, H, 0));
  // Fenster vorne + hinten + seitlich
  const cols = Math.max(1, Math.floor(w / 2.1));
  for (let f = 0; f < o.floors; f++) {
    for (let c = 0; c < cols; c++) {
      const wx = -w / 2 + (c + 0.5) * w / cols, wy = f * fh + 1.75;
      if (f === 0 && c === Math.floor(cols / 2)) continue; // Tür
      windowAt(g, wx, wy, d / 2, 0.95, 1.25, r() < (o.lit ?? 0.6));
      windowAt(g, wx, wy, -d / 2, 0.95, 1.25, r() < (o.lit ?? 0.6) * 0.7, Math.PI);
    }
    const sc = Math.max(1, Math.floor(d / 2.6));
    for (let c = 0; c < sc; c++) { const wz = -d / 2 + (c + 0.5) * d / sc; [-1, 1].forEach(sd => windowAt(g, sd * w / 2, f * fh + 1.75, wz, 0.9, 1.2, r() < (o.lit ?? 0.6) * 0.8, sd * Math.PI / 2)); }
  }
  // Tür
  const dx = -w / 2 + (Math.floor(cols / 2) + 0.5) * w / cols;
  g.add(mesh(new THREE.BoxGeometry(1.3, 2.3, 0.14), M_.trim, dx, 1.15, d / 2 + 0.02));
  g.add(mesh(new THREE.BoxGeometry(1.05, 2.1, 0.14), M_.door, dx, 1.05, d / 2 + 0.06));
  g.add(mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), M_.metal, dx + 0.35, 1.05, d / 2 + 0.16));
  // Dach
  if (o.roof === 'flat') {
    g.add(mesh(new THREE.BoxGeometry(w, 0.8, 0.25), pm, 0, H + 0.5, d / 2 - 0.12)); g.add(mesh(new THREE.BoxGeometry(w, 0.8, 0.25), pm, 0, H + 0.5, -d / 2 + 0.12));
    g.add(mesh(new THREE.BoxGeometry(0.25, 0.8, d), pm, w / 2 - 0.12, H + 0.5, 0)); g.add(mesh(new THREE.BoxGeometry(0.25, 0.8, d), pm, -w / 2 + 0.12, H + 0.5, 0));
    g.add(mesh(new THREE.BoxGeometry(w - 0.5, 0.06, d - 0.5), M_.floorPlanks, 0, H + 0.16, 0));
    g.add(mesh(new THREE.BoxGeometry(1.4, 1.2, 1.4), pm, w / 2 - 1.2, H + 0.75, -d / 2 + 1.2));  // Ausstieg
    g.add(mesh(new THREE.BoxGeometry(1.0, 1.0, 0.08), M_.door, w / 2 - 1.2, H + 0.65, -d / 2 + 1.94));
  } else {
    const rh = 1.8 + r() * 1.0; const roof = gableRoof(w, d, rh, [M_.roof, M_.roof2, M_.roofDark][(o.seed || 0) % 3]); roof.position.y = H + 0.12; g.add(roof);
    g.add(mesh(new THREE.BoxGeometry(0.6, 1.6, 0.6), M_.stone, w * 0.28, H + rh * 0.7, -d * 0.18));     // Schornstein
    g.userData.roofH = rh;
  }
  g.userData.H = H; g.userData.w = w; g.userData.d = d;
  return g;
}

function lampPost(g, x, z, lamps) {
  const M_ = mats(); const p = new THREE.Group(); p.position.set(x, 0, z); g.add(p);
  p.add(mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.4, 6), M_.metal, 0, 1.7, 0));
  p.add(mesh(new THREE.BoxGeometry(0.9, 0.08, 0.08), M_.metal, 0.4, 3.35, 0));
  const piv = new THREE.Group(); piv.position.set(0.8, 3.3, 0); piv.userData.dynamic = true; p.add(piv);
  piv.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 4), M_.metal, 0, -0.17, 0));
  piv.add(mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.45, 6), M_.lantern, 0, -0.55, 0));
  piv.add(mesh(new THREE.ConeGeometry(0.28, 0.2, 6), M_.metal, 0, -0.25, 0));
  lamps.push(piv); return p;
}
function tree(g, x, z, s = 1, seed = 3) {
  const M_ = mats(); const r = rng(seed);
  g.add(mesh(new THREE.CylinderGeometry(0.12 * s, 0.18 * s, 2.2 * s, 6), M_.bark, x, 1.1 * s, z));
  for (let k = 0; k < 4; k++) g.add(mesh(new THREE.IcosahedronGeometry((0.8 + r() * 0.4) * s, 0), k % 2 ? M_.leafA : M_.leafB, x + (r() - 0.5) * 1.1 * s, (2.5 + r() * 0.9) * s, z + (r() - 0.5) * 1.1 * s));
}
function bench(g, x, z, ry) {
  const M_ = mats(); const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b);
  for (let k = 0; k < 3; k++) b.add(mesh(new THREE.BoxGeometry(1.8, 0.06, 0.14), M_.wood, 0, 0.46, -0.18 + k * 0.17));
  b.add(mesh(new THREE.BoxGeometry(1.8, 0.3, 0.05), M_.wood, 0, 0.75, -0.28));
  [-0.75, 0.75].forEach(lx => b.add(mesh(new THREE.BoxGeometry(0.07, 0.9, 0.55), M_.metal, lx, 0.44, -0.05)));
}
function crate(g, x, z, s = 0.6, ry = 0) { const c = mesh(boxUV(s, s, s, 0.6), mats().wood, x, s / 2, z); c.rotation.y = ry; g.add(c); }
function ground(g, R, plazaR = 0, plazaPos = [0, 0]) {
  const M_ = mats();
  const disc = mesh(new THREE.CircleGeometry(R, 56), M_.cobble); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.02; disc.castShadow = false; g.add(disc);
  if (plazaR) { const p = mesh(new THREE.CircleGeometry(plazaR, 40), M_.plaza); p.rotation.x = -Math.PI / 2; p.position.set(plazaPos[0], 0.07, plazaPos[1]); p.castShadow = false; g.add(p); }
  // niedrige Mauer am Rand
  const segs = 40; for (let i = 0; i < segs; i++) { const a = i / segs * Math.PI * 2; const w = mesh(new THREE.BoxGeometry(2 * Math.PI * R / segs + 0.05, 0.7, 0.4), M_.stone, Math.cos(a) * (R - 0.25), 0.35, Math.sin(a) * (R - 0.25)); w.rotation.y = -a + Math.PI / 2; g.add(w); }
}

// ---------- Effekte: Staub, fallende Ziegel, Schutt ----------
function dustTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(200,180,150,0.9)'); gr.addColorStop(1, 'rgba(200,180,150,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
let DT;
function makeFx(g, roofs, seed) {
  const r = rng(seed); DT = DT || dustTex();
  // Staub: Partikel, die von Dachkanten rieseln
  const N = 420, pos = new Float32Array(N * 3), base = [];
  for (let i = 0; i < N; i++) { const rf = roofs[Math.floor(r() * roofs.length)]; base.push([rf.x + (r() - 0.5) * rf.w, rf.y, rf.z + (r() - 0.5) * rf.d, r(), 0.4 + r() * 0.8]); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pm = new THREE.PointsMaterial({ map: DT, size: 3.4, transparent: true, opacity: 0, depthWrite: false, color: 0xcbb89a, sizeAttenuation: true });
  const pts = new THREE.Points(geo, pm); pts.frustumCulled = false; pts.userData.dynamic = true; g.add(pts);
  // Ziegel (fallen bei Beben)
  const tiles = []; const tg = new THREE.BoxGeometry(0.6, 0.1, 0.42);
  for (let i = 0; i < 34; i++) { const rf = roofs[i % roofs.length]; const t = mesh(tg, mats().debris); t.userData.dynamic = true; t.userData.s = [rf.x + (r() - 0.5) * rf.w * 0.8, rf.y, rf.z + (r() - 0.5) * rf.d * 0.8]; t.userData.v = [(r() - 0.5) * 2.5, 1 + r() * 2, (r() - 0.5) * 2.5]; t.userData.rot = [r() * 9, r() * 9]; t.userData.order = r(); t.visible = false; g.add(t); tiles.push(t); }
  // Schutthaufen (Schaden)
  const debris = [];
  for (let i = 0; i < 14; i++) { const rf = roofs[i % roofs.length]; const dg = new THREE.Group(); dg.userData.dynamic = true; const a = r() * 6.28; dg.position.set(rf.x + Math.cos(a) * (rf.w / 2 + 0.6), 0, rf.z + Math.sin(a) * (rf.d / 2 + 0.6));
    for (let k = 0; k < 6; k++) { const b = mesh(new THREE.DodecahedronGeometry(0.18 + r() * 0.2, 0), mats().debris, (r() - 0.5) * 1.2, 0.1, (r() - 0.5) * 1.2); b.rotation.set(r() * 3, r() * 3, 0); dg.add(b); }
    dg.userData.order = r(); dg.visible = false; g.add(dg); debris.push(dg); }
  return { pts, base, tiles, debris, pm };
}
/** Pro Frame: Staub/Ziegel/Schutt aktualisieren. events = [{t, amp}] (Beben dieser Stadt) */
export function updateFx(fx, t, events, damage) {
  // Staub
  let q = 0; for (const e of events) { const dt = t - e.t; if (dt >= 0 && dt < 4) q = Math.max(q, e.amp * Math.exp(-dt * 0.9)); }
  fx.pm.opacity = Math.min(0.9, q * 1.1);
  const arr = fx.pts.geometry.attributes.position.array;
  fx.base.forEach((b, i) => { const ph = ((t * b[4] * 0.35 + b[3]) % 1); arr[i * 3] = b[0] + Math.sin(i + t) * 0.3 * ph; arr[i * 3 + 1] = b[1] - ph * b[1] * 0.98; arr[i * 3 + 2] = b[2] + Math.cos(i * 1.3 + t) * 0.3 * ph; });
  fx.pts.geometry.attributes.position.needsUpdate = true;
  // Ziegel: jedes Beben wirft einen Teil der Ziegel
  fx.tiles.forEach((tl, i) => {
    let ev = null; events.forEach((e, k) => { const share = Math.min(1, e.amp * 0.5); if (tl.userData.order > (k * 0.31) % 1 && tl.userData.order <= (k * 0.31) % 1 + share * 0.45 && t >= e.t) ev = e; });
    if (!ev) { tl.visible = false; return; }
    const dt = t - ev.t, [sx, sy, sz] = tl.userData.s, [vx, vy, vz] = tl.userData.v;
    const tFall = (vy + Math.sqrt(vy * vy + 2 * 9.8 * sy)) / 9.8; const tt = Math.min(dt, tFall);
    tl.visible = true; tl.position.set(sx + vx * tt, Math.max(0.05, sy + vy * tt - 4.9 * tt * tt), sz + vz * tt);
    tl.rotation.set(tl.userData.rot[0] * tt, tl.userData.rot[1] * tt, 0);
  });
  fx.debris.forEach(dg => { dg.visible = dg.userData.order < damage; });
  return q;
}

/** Loch im Dach (Schaden): dunkle Fläche auf der vorderen Dachschräge + verrutschte Ziegel */
function roofHole(h, i, holes) {
  if (!h.userData.roofH) return; const rh = h.userData.roofH, half = h.userData.d / 2 + 0.4, ang = Math.atan(rh / half);
  const g = new THREE.Group(); g.userData.dynamic = true; const zz = 1.0, x = 0.9 * (i % 2 ? 1 : -1) * (h.userData.w / 6);
  g.position.set(x, h.userData.H + 0.12 + rh * (1 - zz / half) + 0.03, zz); g.rotation.x = ang; h.add(g);
  const dark = M({ color: 0x120c0a, roughness: 1 }); g.add(mesh(new THREE.BoxGeometry(1.5, 0.06, 1.1), dark, 0, 0, 0));
  for (let k = 0; k < 5; k++) { const b = mesh(new THREE.BoxGeometry(0.5, 0.08, 0.35), mats().debris, -0.7 + k * 0.35, 0.08, 0.6 + (k % 2) * 0.2); b.rotation.set(0.3 * (k % 3), 0.4 * k, 0.2); g.add(b); }
  g.add(mesh(new THREE.BoxGeometry(0.1, 0.1, 1.2), mats().wood, 0.2, 0.05, 0)); // Dachlatte
  g.visible = false; holes.push(g);
}

// =================== Bauernstadt (Hauptschauplatz) ===================
export function buildPawnTown() {
  const M_ = mats(); const g = new THREE.Group(); const R = 18.6; const lamps = []; const roofs = [];
  ground(g, R, 6.2, [0, 3]);
  const HOUSES = [
    { x: -13.4, z: 1.0, w: 6, d: 6, floors: 2, roof: 'flat', color: 3, seed: 11 },   // Dach-Terrasse (Erzähler & Nia)
    { x: -10.6, z: -9.6, w: 6, d: 5, floors: 2, color: 1, seed: 12 },
    { x: -8.4, z: 11.2, w: 6, d: 5, floors: 2, color: 2, seed: 13 },
    { x: 0.0, z: 15.3, w: 7, d: 5, floors: 2, color: 0, seed: 14 },
    { x: 8.6, z: 11.0, w: 6, d: 5, floors: 3, color: 5, seed: 15 },
    { x: 13.4, z: 2.4, w: 6, d: 6, floors: 2, color: 4, seed: 16 },
    { x: 9.0, z: -11.6, w: 6, d: 5, floors: 2, color: 6, seed: 17 },
    { x: 0.0, z: -15.2, w: 7, d: 4.6, floors: 2, color: 2, seed: 18 },
  ];
  const houses = HOUSES.map(h => { const o = house(h); o.position.set(h.x, 0, h.z); o.rotation.y = Math.atan2(-h.x, -h.z); g.add(o); roofs.push({ x: h.x, z: h.z, y: o.userData.H + (o.userData.roofH || 0) * 0.6, w: h.w, d: h.d }); return o; });
  // Rathaus mit begehbarem Erdgeschoss
  const rh = buildRathaus(); rh.group.position.set(0, 0, -6.6); g.add(rh.group); roofs.push({ x: 0, z: -6.6, y: 9, w: 10, d: 7 });
  // Platz: Brunnen, Bäume, Bänke, Laternen, Kisten
  g.add(mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.6, 12), M_.stone, 0, 0.3, 3)); g.add(mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.08, 12), M({ color: 0x3f6f80, roughness: 0.15, envMapIntensity: 1 }), 0, 0.56, 3));
  g.add(mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.6, 8), M_.stone, 0, 1.1, 3)); g.add(mesh(new THREE.SphereGeometry(0.32, 10, 8), M_.stone, 0, 2.0, 3));
  tree(g, -6.8, -0.8, 1, 5); tree(g, 7.2, -1.2, 1.1, 7); tree(g, 5.6, 9.6, 0.9, 9);
  bench(g, -5.2, 4.6, Math.PI / 2 - 0.4); bench(g, 5.0, 2.0, -Math.PI / 2);
  [[-5.4, 0.4], [5.6, 6.6], [-3.6, 9.4], [3.4, -1.6], [-9.6, 4.6], [6.6, -7.0]].forEach(([x, z]) => lampPost(g, x, z, lamps));
  { const st = new THREE.Group(); st.position.set(9.2, 0, 6.8); st.rotation.y = -2.2; g.add(st);
    st.add(mesh(new THREE.BoxGeometry(2.4, 0.9, 1.0), M_.wood, 0, 0.45, 0)); [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]].forEach(([x, z]) => st.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 5), M_.wood, x, 1.2, z)));
    const aw = mesh(new THREE.BoxGeometry(2.7, 0.08, 1.4), M({ color: 0xd84a3a }), 0, 2.4, 0.1); aw.rotation.x = 0.2; st.add(aw);
    [0xe04a3a, 0xf2c14e, 0x6abf4b, 0xf08a2a].forEach((c, i) => st.add(mesh(new THREE.SphereGeometry(0.16, 8, 6), M({ color: c }), -0.8 + i * 0.5, 1.0, 0.1))); }
  [[-6.4, 6.4], [6.0, -0.2], [-2.2, -2.6], [2.4, -2.6]].forEach(([x, z], i) => { g.add(mesh(new THREE.BoxGeometry(1.2, 0.45, 0.5), M_.wood, x, 0.22, z)); for (let q = 0; q < 6; q++) g.add(mesh(new THREE.IcosahedronGeometry(0.14, 0), M({ color: q % 2 ? PAL.leafA : [0xe04a5a, 0xf2c14e, 0xa07ad8, 0xffffff][(i + q) % 4], flatShading: true }), x - 0.45 + q * 0.18, 0.52, z)); });
  crate(g, -10.2, 6.2, 0.7, 0.3); crate(g, -9.5, 6.6, 0.55, 0.9); crate(g, 10.5, 6.0, 0.6, 0.2);
  g.add(mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.8, 10), M_.wood, -10.0, 0.4, 7.3));
  // Kellerluken (zwei Doppeltüren am Platz)
  const hatches = [[-4.4, 7.6, 0.25], [4.4, 7.8, -0.25]].map(([x, z, ry]) => {
    const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = ry; g.add(h);
    h.add(mesh(new THREE.BoxGeometry(2.0, 0.3, 1.6), M_.stone, 0, 0.15, 0));
    h.add(mesh(new THREE.BoxGeometry(1.6, 0.02, 1.3), M({ color: 0x0a0806, roughness: 1 }), 0, 0.31, 0));
    const doors = [-1, 1].map(sd => { const p = new THREE.Group(); p.position.set(sd * 0.8, 0.32, 0); p.userData.dynamic = true; h.add(p); const d = mesh(new THREE.BoxGeometry(0.8, 0.08, 1.3), M_.door, -sd * 0.4, 0.04, 0); p.add(d); p.add(mesh(new THREE.BoxGeometry(0.06, 0.1, 1.2), M_.metal, -sd * 0.6, 0.1, 0)); return p; });
    h.userData.setOpen = (k) => { doors[0].rotation.z = -k * 1.9; doors[1].rotation.z = k * 1.9; };
    h.userData.setOpen(0); h.userData.dynamic = true;
    return h;
  });
  // Schaden: eingedrückte Dachstellen + schiefe Laterne
  const holes = []; houses.slice(1, 6).forEach((h, i) => roofHole(h, i, holes));
  const fx = makeFx(g, roofs, 21);
  bakeStatic(g);
  return { group: g, R, lamps, hatches, fx, holes, rathaus: rh, terrace: { x: -13.4, y: houses[0].userData.H + 0.2, z: 1.0 }, houses };
}

function wallWithHoles(len, h, th, holes, mat) {
  // Wand entlang lokaler x-Achse, zentriert; holes: [{c, w, y0, y1}]
  const g = new THREE.Group(); const sorted = [...holes].sort((a, b) => a.c - b.c); let x = -len / 2;
  const seg = (x0, x1, y0, y1) => { if (x1 - x0 < 0.01 || y1 - y0 < 0.01) return; g.add(mesh(boxUV(x1 - x0, y1 - y0, th, 3), mat, (x0 + x1) / 2, (y0 + y1) / 2, 0)); };
  for (const o of sorted) { seg(x, o.c - o.w / 2, 0, h); seg(o.c - o.w / 2, o.c + o.w / 2, 0, o.y0); seg(o.c - o.w / 2, o.c + o.w / 2, o.y1, h); x = o.c + o.w / 2; }
  seg(x, len / 2, 0, h); return g;
}
function frameOpening(g, c, w, y0, y1, th, mat, mullion = true) {
  g.add(mesh(new THREE.BoxGeometry(w + 0.3, 0.16, th + 0.16), mat, c, y1 + 0.08, 0)); g.add(mesh(new THREE.BoxGeometry(w + 0.4, 0.14, th + 0.3), mat, c, y0 - 0.07, 0));
  [-1, 1].forEach(sd => g.add(mesh(new THREE.BoxGeometry(0.14, y1 - y0, th + 0.16), mat, c + sd * (w / 2 + 0.07), (y0 + y1) / 2, 0)));
  if (mullion) { g.add(mesh(new THREE.BoxGeometry(0.06, y1 - y0, 0.06), mat, c, (y0 + y1) / 2, 0)); g.add(mesh(new THREE.BoxGeometry(w, 0.06, 0.06), mat, c, y0 + (y1 - y0) * 0.6, 0)); }
}
function buildRathaus() {
  const M_ = mats(); const g = new THREE.Group(); const W = 10, D = 7, H1 = 4.2, T = 0.3;
  const wm = M({ map: rep(TEX.stucco, 0.35), color: 0xe9dcc2 });
  const im = M_.interiorWall;
  // Erdgeschoss-Wände (Doppelwand: außen Stuck, innen Putz)
  const south = wallWithHoles(W, H1, T, [{ c: 0, w: 1.8, y0: 0, y1: 2.8 }, { c: -3, w: 1.4, y0: 1.0, y1: 2.7 }, { c: 3, w: 1.4, y0: 1.0, y1: 2.7 }], wm); south.position.z = D / 2; g.add(south);
  const north = wallWithHoles(W, H1, T, [{ c: -2.5, w: 1.7, y0: 0.9, y1: 2.8 }, { c: 2.5, w: 1.7, y0: 0.9, y1: 2.8 }], wm); north.position.z = -D / 2; g.add(north);
  const west = wallWithHoles(D, H1, T, [{ c: 0, w: 1.7, y0: 0.9, y1: 2.8 }], wm); west.rotation.y = Math.PI / 2; west.position.x = -W / 2; g.add(west);
  const east = wallWithHoles(D, H1, T, [{ c: 0, w: 1.7, y0: 0.9, y1: 2.8 }], wm); east.rotation.y = -Math.PI / 2; east.position.x = W / 2; g.add(east);
  frameOpening(south, 0, 1.8, 0.02, 2.8, T, M_.trim, false); frameOpening(south, -3, 1.4, 1.0, 2.7, T, M_.trim); frameOpening(south, 3, 1.4, 1.0, 2.7, T, M_.trim);
  frameOpening(north, -2.5, 1.7, 0.9, 2.8, T, M_.trim); frameOpening(north, 2.5, 1.7, 0.9, 2.8, T, M_.trim);
  frameOpening(west, 0, 1.7, 0.9, 2.8, T, M_.trim); frameOpening(east, 0, 1.7, 0.9, 2.8, T, M_.trim);
  // Innenverkleidung (leicht wärmer)
  [[0, D / 2 - T / 2 - 0.02, W - 0.7, 0], [0, -D / 2 + T / 2 + 0.02, W - 0.7, 0]].forEach(() => {});
  // Boden, Decke, Sockel
  g.add(mesh(new THREE.BoxGeometry(W + 0.4, 0.4, D + 0.4), M_.stone, 0, -0.1, 0));
  const fl = mesh(new THREE.BoxGeometry(W - 0.6, 0.06, D - 0.6), M_.floorPlanks, 0, 0.12, 0); g.add(fl);
  g.add(mesh(new THREE.BoxGeometry(W, 0.3, D), M({ map: rep(TEX.planks, 0.5), color: 0x6a4a34 }), 0, H1 + 0.15, 0));
  // Obergeschoss (massiv) mit Fenstern
  g.add(mesh(boxUV(W, 3.4, D, 3), wm, 0, H1 + 0.3 + 1.7, 0));
  g.add(mesh(new THREE.BoxGeometry(W + 0.3, 0.25, D + 0.3), M_.trim, 0, H1 + 0.32, 0)); g.add(mesh(new THREE.BoxGeometry(W + 0.4, 0.3, D + 0.4), M_.trim, 0, H1 + 3.7, 0));
  [-3.3, -1.1, 1.1, 3.3].forEach(x => { windowAt(g, x, H1 + 2.0, D / 2, 0.9, 1.4, true); windowAt(g, x, H1 + 2.0, -D / 2, 0.9, 1.4, x > 0, Math.PI); });
  const roof = gableRoof(W, D, 2.6, M_.roofDark); roof.position.y = H1 + 3.85; g.add(roof);
  // Uhrturm
  const tw = mesh(boxUV(3, 6.5, 3, 3), wm, 0, H1 + 3.7 + 3.25, 1.0); g.add(tw);
  g.add(mesh(new THREE.BoxGeometry(3.3, 0.3, 3.3), M_.trim, 0, H1 + 3.7 + 6.6, 1.0));
  const spire = mesh(new THREE.ConeGeometry(2.4, 4.2, 4), M({ color: 0x4f6f68, roughness: 0.55 }), 0, H1 + 3.7 + 6.6 + 2.2, 1.0); spire.rotation.y = Math.PI / 4; g.add(spire);
  const ck = document.createElement('canvas'); ck.width = ck.height = 128; const cx = ck.getContext('2d'); cx.fillStyle = '#f4ead6'; cx.beginPath(); cx.arc(64, 64, 60, 0, 7); cx.fill(); cx.strokeStyle = '#2a2018'; cx.lineWidth = 6; cx.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; cx.fillStyle = '#2a2018'; cx.fillRect(64 + Math.cos(a) * 48 - 3, 64 + Math.sin(a) * 48 - 3, 6, 6); } cx.lineWidth = 7; cx.beginPath(); cx.moveTo(64, 64); cx.lineTo(64, 24); cx.moveTo(64, 64); cx.lineTo(92, 74); cx.stroke();
  const clockT = new THREE.CanvasTexture(ck); clockT.colorSpace = THREE.SRGBColorSpace;
  [[0, 2.52, 0], [Math.PI, -0.52, 0]].forEach(([ry, z]) => { const c = new THREE.Mesh(new THREE.CircleGeometry(1.0, 24), M({ map: clockT, emissive: 0xffd8a0, emissiveIntensity: 0.25, emissiveMap: clockT })); c.position.set(0, H1 + 3.7 + 4.6, z); c.rotation.y = ry; g.add(c); });
  // Fahne
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 4), M_.metal, 0, H1 + 3.7 + 9.6, 1.0));
  // Innen: Teppich, Tisch mit altem Schachbrett, Regal, Bilder, Hängelampe
  const carpet = mesh(new THREE.BoxGeometry(5, 0.03, 3.6), M({ color: 0x7a2a26, roughness: 0.95 }), 0, 0.16, -0.2); g.add(carpet);
  const tbl = new THREE.Group(); tbl.position.set(0, 0, -0.4); g.add(tbl);
  tbl.add(mesh(new THREE.BoxGeometry(2.4, 0.1, 1.7), M_.wood, 0, 0.92, 0)); [[-1.05, -0.7], [1.05, -0.7], [-1.05, 0.7], [1.05, 0.7]].forEach(([x, z]) => tbl.add(mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), M_.wood, x, 0.46, z)));
  const shelf = new THREE.Group(); shelf.position.set(4.45, 0, -2.2); shelf.rotation.y = -Math.PI / 2; g.add(shelf);
  shelf.add(mesh(new THREE.BoxGeometry(2.0, 2.4, 0.4), M_.wood, 0, 1.2, 0)); const bc = [0x8a2a22, 0x2a4a6a, 0x3a6a3a, 0xb08a3a, 0x5a3a6a];
  for (let s = 0; s < 3; s++) for (let i = 0; i < 9; i++) shelf.add(mesh(new THREE.BoxGeometry(0.16, 0.5, 0.3), M({ color: bc[(i * 3 + s) % 5] }), -0.8 + i * 0.2, 0.55 + s * 0.75, 0.08));
  // Bilderrahmen innen an Südwand
  [-1.6, 1.6].forEach((x, i) => { const f = mesh(new THREE.BoxGeometry(1.0, 0.8, 0.06), M({ color: 0x6a4a20, metalness: 0.4, roughness: 0.4 }), x, 2.6, D / 2 - 0.2); g.add(f); g.add(mesh(new THREE.BoxGeometry(0.85, 0.65, 0.02), M({ color: i ? 0x6a8aa0 : 0x8aa070 }), x, 2.6, D / 2 - 0.24)); });
  // Stühle am Tisch
  [[-0.7, -2.0, 0], [0.7, -2.0, 0], [-1.6, -0.4, Math.PI / 2], [1.6, -0.4, -Math.PI / 2]].forEach(([x, z, ry]) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
    c.add(mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), M_.wood, 0, 0.5, 0)); c.add(mesh(new THREE.BoxGeometry(0.5, 0.6, 0.06), M_.wood, 0, 0.82, -0.22)); [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([lx, lz]) => c.add(mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), M_.wood, lx, 0.25, lz))); });
  // Hängelampe
  g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 4), M_.metal, 0, H1 - 0.5, -0.4)); g.add(mesh(new THREE.ConeGeometry(0.5, 0.35, 12, 1, true), M_.metal, 0, H1 - 1.05, -0.4));
  g.add(mesh(new THREE.SphereGeometry(0.15, 10, 8), M_.lantern, 0, H1 - 1.15, -0.4));
  // dynamisches Schachbrett auf dem Tisch
  const boardC = document.createElement('canvas'); boardC.width = boardC.height = 1024; const boardT = new THREE.CanvasTexture(boardC); boardT.colorSpace = THREE.SRGBColorSpace; boardT.anisotropy = 8;
  const bmesh = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.05, 1.3), [M_.wood, M_.wood, M({ map: boardT, color: 0x9a8c7c, roughness: 0.85, envMapIntensity: 0.1 }), M_.wood, M_.wood, M_.wood]); bmesh.position.set(0, 1.0, -0.4); bmesh.castShadow = bmesh.receiveShadow = true; g.add(bmesh);
  return { group: g, board: { canvas: boardC, tex: boardT, mesh: bmesh, center: new THREE.Vector3(0, 1.03, -0.4), size: 1.3 }, W, D, H1,
    door: new THREE.Vector3(0, 0, D / 2), winWest: new THREE.Vector3(-W / 2, 1.85, 0), winNorthE: new THREE.Vector3(2.5, 1.85, -D / 2), winNorthW: new THREE.Vector3(-2.5, 1.85, -D / 2) };
}

// =================== Springer-Stadt ===================
export function buildKnightTown() {
  const g = new THREE.Group(); const R = 15.2; const lamps = []; const roofs = [];
  ground(g, R, 4.5, [0, 0]);
  const HS = [
    { x: -9.5, z: -4.5, w: 5.5, d: 5, floors: 2, color: 5, seed: 31 }, { x: -9.0, z: 5.5, w: 5, d: 5, floors: 2, roof: 'flat', color: 0, seed: 32 },
    { x: 0.5, z: 10.4, w: 6, d: 4.5, floors: 2, color: 2, seed: 33 }, { x: 9.2, z: 5.6, w: 5, d: 5, floors: 3, color: 1, seed: 34 },
    { x: 9.6, z: -4.6, w: 5, d: 5, floors: 2, color: 6, seed: 35 }, { x: 0.5, z: -10.4, w: 6, d: 4.5, floors: 2, color: 3, seed: 36 },
  ];
  const houses = HS.map(h => { const o = house({ ...h, lit: 0.8 }); o.position.set(h.x, 0, h.z); o.rotation.y = Math.atan2(-h.x, -h.z); g.add(o); roofs.push({ x: h.x, z: h.z, y: o.userData.H + (o.userData.roofH || 0) * 0.6, w: h.w, d: h.d }); return o; });
  // kleiner Glockenturm in der Mitte
  const M_ = mats(); g.add(mesh(boxUV(2.4, 8, 2.4, 3), M_.plaster[3], 0, 4, 0)); const sp = mesh(new THREE.ConeGeometry(2.0, 3.4, 4), M({ color: 0x6a3a2a }), 0, 9.7, 0); sp.rotation.y = Math.PI / 4; g.add(sp);
  windowAt(g, 0, 6.3, 1.2, 0.8, 1.2, true); windowAt(g, 0, 6.3, -1.2, 0.8, 1.2, true, Math.PI);
  [[-4.5, 2.5], [4.5, -2.5], [3.5, 4.5], [-4, -3.5]].forEach(([x, z]) => lampPost(g, x, z, lamps));
  tree(g, 5.0, 1.0, 0.8, 4);
  const holes = []; houses.forEach((h, i) => roofHole(h, i, holes));
  // Notstützen/Bretter an einem Haus (Spuren früherer Beben)
  const fx = makeFx(g, roofs, 41);
  bakeStatic(g);
  return { group: g, R, lamps, fx, holes, houses, flatRoof: { x: -9.0, y: houses[1].userData.H + 0.2, z: 5.5 } };
}

// =================== Damen-Stadt ===================
export function buildQueenTown() {
  const g = new THREE.Group(); const R = 18.2; const lamps = []; const roofs = [];
  ground(g, R, 4, [0, 0]);
  const r = rng(77); let k = 0;
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.2, rad = 11.5; const h = { x: Math.cos(a) * rad, z: Math.sin(a) * rad, w: 5, d: 4.5, floors: 2 + (i % 3 === 0 ? 1 : 0), color: (i * 3) % 7, seed: 50 + i, lit: 0.9 };
    const o = house(h); o.position.set(h.x, 0, h.z); o.rotation.y = Math.atan2(-h.x, -h.z); g.add(o); roofs.push({ x: h.x, z: h.z, y: o.userData.H + 1, w: 5, d: 4.5 }); }
  const M_ = mats(); g.add(mesh(boxUV(3, 10, 3, 3), M({ map: rep(TEX.stucco, 0.35), color: 0xf0e8d8 }), 0, 5, 0)); const sp = mesh(new THREE.ConeGeometry(2.4, 4.5, 4), M({ color: 0x3f5f78 }), 0, 12.2, 0); sp.rotation.y = Math.PI / 4; g.add(sp);
  [[0, 1.55, 0], [Math.PI, -1.55, 0]].forEach(([ry, z]) => { windowAt(g, 0, 7.5, z, 1, 1.5, true, ry); windowAt(g, 0, 4, z, 1, 1.5, true, ry); });
  [[-5, 3], [5, -3], [3, 5], [-4, -5], [6, 3], [-6, -1]].forEach(([x, z]) => lampPost(g, x, z, lamps));
  // Silhouetten der Bewohner (kleine dunkle Block-Figuren)
  const sil = M({ color: 0x14100e, roughness: 0.9 }); const people = [];
  for (let i = 0; i < 10; i++) { const p = new THREE.Group(); const a = r() * 6.28, rad = 3 + r() * 4.5; p.position.set(Math.cos(a) * rad, 0, Math.sin(a) * rad); p.add(mesh(new THREE.BoxGeometry(0.7, 0.7, 0.36), sil, 0, 1.08, 0)); p.add(mesh(new THREE.BoxGeometry(0.7, 0.72, 0.36), sil, 0, 0.36, 0)); p.add(mesh(new THREE.BoxGeometry(0.45, 0.43, 0.45), sil, 0, 1.66, 0)); p.userData.dynamic = true; p.userData.ph = r() * 6; g.add(p); people.push(p); }
  const fx = makeFx(g, roofs, 61);
  bakeStatic(g);
  // Lichter (emissive) separat steuerbar: Material der beleuchteten Fenster wird geteilt -> Kopie für die Dame
  return { group: g, R, lamps, fx, people };
}

// =================== Mini-Städte (übrige Figuren) ===================
let MINI;
function miniMats() {
  if (MINI) return MINI;
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
  x.drawImage(TEX.stucco.image, 0, 0, 128, 128); x.fillStyle = 'rgba(230,200,160,0.3)'; x.fillRect(0, 0, 128, 128);
  const r = rng(3); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { x.fillStyle = r() < 0.65 ? '#ffd890' : '#7fb6e0'; x.fillRect(14 + i * 40, 14 + j * 40, 20, 24); }
  const em = document.createElement('canvas'); em.width = 128; em.height = 128; const ex = em.getContext('2d'); ex.fillStyle = '#000'; ex.fillRect(0, 0, 128, 128); const r2 = rng(3);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const lit = r2() < 0.65; ex.fillStyle = lit ? '#ffb060' : '#000'; ex.fillRect(14 + i * 40, 14 + j * 40, 20, 24); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const et = new THREE.CanvasTexture(em); et.colorSpace = THREE.SRGBColorSpace;
  MINI = { wall: M({ map: t, emissive: 0xffffff, emissiveMap: et, emissiveIntensity: 0.5 }), roof: M({ map: rep(TEX.roof, 0.3), color: 0xc08070 }) };
  return MINI;
}
export function buildMiniTown(R, seed) {
  const g = new THREE.Group(); const r = rng(seed); const mm = miniMats();
  ground(g, R);
  const n = 7 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + r() * 0.3, rad = R * (0.45 + r() * 0.2), w = 4 + r() * 2, d = 4 + r() * 1.5, h = 5 + r() * 3;
    const hg = new THREE.Group(); hg.position.set(Math.cos(a) * rad, 0, Math.sin(a) * rad); hg.rotation.y = -a; g.add(hg);
    hg.add(mesh(new THREE.BoxGeometry(w, h, d), mm.wall, 0, h / 2, 0)); const rf = gableRoof(w, d, 2, mm.roof, 0.3); rf.position.y = h; hg.add(rf);
  }
  g.add(mesh(new THREE.BoxGeometry(2.5, 9, 2.5), mm.wall, 0, 4.5, 0)); const sp = mesh(new THREE.ConeGeometry(2, 3.5, 4), mm.roof, 0, 10.7, 0); sp.rotation.y = Math.PI / 4; g.add(sp);
  bakeStatic(g); return g;
}
