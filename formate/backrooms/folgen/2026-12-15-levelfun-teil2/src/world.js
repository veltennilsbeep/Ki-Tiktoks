// Welt Level Fun =): normaler Indoorspielplatz (Kindergeburtstag) -> Tür mit Smiley -> endlose Partyräume.
import * as THREE from 'three';
import * as T from './tex.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0, envMapIntensity: 0.4, ...o });
const rnd = T.rng(77);

// ---------- Fun-Raster ----------
export const CELL = 7, FH = 3.2, NI = 11, NJ = 11, FX0 = -77, FZ0 = 4;
export const cc = (i, j) => ({ x: FX0 + i * CELL, z: FZ0 + j * CELL });
// besondere Räume
export const R = {
  start: [6, 0], invite: [6, 1], corr: [6, 2], end: [6, 6], cake: [5, 2],
  gifts1: [5, 3], gifts2: [5, 4], pit: [5, 5], balloons: [4, 5], exit: [3, 5],
};
const isCell = (i, j, k) => R[k][0] === i && R[k][1] === j;
const special = (i, j) => Object.keys(R).find(k => isCell(i, j, k) && !['start', 'invite', 'corr', 'end'].includes(k)) || null;
// Wand zwischen zwei Zellen: Durchgang? (false = geschlossene Wand)
function opening(i, j, i2, j2) {
  const a = special(i, j), b = special(i2, j2);
  const ex = (x, y) => isCell(x, y, 'exit');
  if (ex(i, j) || ex(i2, j2)) { // Ausgangsraum: nur Zugang von den Ballons (Osten)
    const o = ex(i, j) ? [i2, j2] : [i, j]; return isCell(o[0], o[1], 'balloons'); }
  if (a === 'cake' || b === 'cake') { const o = a === 'cake' ? [i2, j2] : [i, j]; return isCell(o[0], o[1], 'corr') || isCell(o[0], o[1], 'gifts1'); }
  return true;
}

// ---------- Texturen ----------
function wallpaperFun() {
  return T.tex(T.cv(512, 512, (c, w, h) => {
    c.fillStyle = '#e9c949'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 64) { c.fillStyle = 'rgba(255,240,170,0.35)'; c.fillRect(x, 0, 22, h); c.fillStyle = 'rgba(190,140,20,0.12)'; c.fillRect(x + 22, 0, 3, h); }
    const r = T.rng(5), cols = ['#e0484e', '#3a8fe0', '#43b85a', '#e870b8', '#ff9a2e'];
    for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h; c.fillStyle = cols[i % 5]; c.globalAlpha = 0.55; c.beginPath(); c.ellipse(x, y, 9, 11, 0, 0, 7); c.fill(); c.strokeStyle = cols[i % 5]; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y + 11); c.quadraticCurveTo(x + 5, y + 20, x, y + 30); c.stroke(); }
    c.globalAlpha = 1; const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(90,60,10,0.0)'); g.addColorStop(1, 'rgba(90,60,10,0.18)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h, rr = 6 + r() * 30; const gg = c.createRadialGradient(x, y, 0, x, y, rr); gg.addColorStop(0, 'rgba(120,90,20,0.10)'); gg.addColorStop(1, 'rgba(120,90,20,0)'); c.fillStyle = gg; c.fillRect(0, 0, w, h); }
  }));
}
function carpetFun() {
  return T.tex(T.cv(512, 512, (c, w, h) => {
    c.fillStyle = '#9c2638'; c.fillRect(0, 0, w, h);
    const r = T.rng(9); for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(${r() < 0.5 ? 60 : 180},20,40,${0.12 * r()})`; c.fillRect(r() * w, r() * h, 2, 2); }
    const cols = ['#ffd23f', '#3fb0ff', '#4fe07a', '#ff7ad1', '#ffffff', '#ff8a2e'];
    for (let i = 0; i < 380; i++) { c.save(); c.translate(r() * w, r() * h); c.rotate(r() * 6.3); c.fillStyle = cols[i % cols.length]; c.globalAlpha = 0.8; if (i % 3) c.fillRect(-4, -2, 8, 4); else { c.beginPath(); c.arc(0, 0, 3, 0, 7); c.fill(); } c.restore(); }
  }));
}
function ceilFun() { const t = T.tiles({ n: 2, base: [226, 220, 196], grout: [170, 160, 130], seed: 44 }); return t.map; }
function playFloor() { return T.tex(T.cv(512, 512, (c, w, h) => { const cols = ['#3b82d6', '#46b35a', '#e8483e', '#f2c12e']; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = cols[(x + y * 2) % 4]; c.fillRect(x * 128, y * 128, 128, 128); c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 3; c.strokeRect(x * 128, y * 128, 128, 128);
  // Puzzle-Nasen
  c.fillStyle = cols[(x + 1 + y * 2) % 4]; c.beginPath(); c.arc(x * 128 + 128, y * 128 + 64, 14, 0, 7); c.fill(); } })); }
function playWall() { return T.tex(T.cv(512, 512, (c, w, h) => { c.fillStyle = '#f6efe2'; c.fillRect(0, 0, w, h); c.fillStyle = '#6cc3ef'; c.fillRect(0, h * 0.78, w, h * 0.22); c.fillStyle = '#f2c12e'; c.fillRect(0, h * 0.74, w, h * 0.04); const r = T.rng(3); for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(0,0,0,${0.02 * r()})`; c.fillRect(r() * w, r() * h, 3, 3); } })); }

export function materials() {
  const M = {};
  const wp = wallpaperFun(); wp.repeat.set(0.5, 0.5); M.wall = std({ map: wp, roughness: 0.75 });
  const cp = carpetFun(); cp.repeat.set(0.5, 0.5); M.carpet = std({ map: cp, roughness: 0.95 });
  const ce = ceilFun(); ce.repeat.set(1, 1); M.ceil = std({ map: ce, roughness: 0.9 });
  M.panel = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.4, 1.1) });
  M.base = std({ color: 0xf3ede0, roughness: 0.5 });
  M.cloth = std({ color: 0xf2f0ea, roughness: 0.8 }); M.clothP = std({ color: 0xf2a6c4, roughness: 0.8 }); M.clothB = std({ color: 0x9fd0f2, roughness: 0.8 });
  M.wood = std({ color: 0xa9774a, roughness: 0.7 }); M.chairM = std({ color: 0xe8e2d6, roughness: 0.5 });
  M.plate = std({ color: 0xffffff, roughness: 0.3 }); M.cup = std({ color: 0xff6aa8, roughness: 0.5 });
  M.cake = std({ color: 0xfff4f0, roughness: 0.7 }); M.cakePink = std({ color: 0xf6a0c0, roughness: 0.7 }); M.cakeBrown = std({ color: 0x6b3a22, roughness: 0.8 }); M.cream = std({ color: 0xffffff, roughness: 0.6 });
  M.flame = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.1, 0.6) });
  M.door = std({ color: 0x8a5a36, roughness: 0.6 }); M.doorG = std({ color: 0x9aa0a6, roughness: 0.55, metalness: 0.1 }); M.metal = std({ color: 0xc8ccd0, metalness: 0.9, roughness: 0.3 });
  M.pFloor = std({ map: playFloor(), roughness: 0.7 }); M.pFloor.map.repeat.set(0.5, 0.5);
  M.pWall = std({ map: playWall(), roughness: 0.9 }); M.pWall.map.repeat.set(1 / 6, 1 / 7); M.pCeil = std({ color: 0xf4f4f2, roughness: 0.9 });
  M.window = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.4, 1.55) }); M.frame = std({ color: 0xf0f0f0, roughness: 0.4 });
  M.padB = std({ color: 0x2f7fd6, roughness: 0.6 }); M.padR = std({ color: 0xe0413b, roughness: 0.6 }); M.padY = std({ color: 0xf2c12e, roughness: 0.6 }); M.padG = std({ color: 0x3fae55, roughness: 0.6 });
  M.net = std({ color: 0x222222, roughness: 0.8, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  M.slide = std({ color: 0xf2c12e, roughness: 0.25, side: THREE.DoubleSide });
  M.gift = [0xe0414b, 0x3a7fe0, 0x3fb85a, 0xf2c12e, 0xb05ae0, 0xff8a2e].map(c => std({ color: c, roughness: 0.45 }));
  M.ribbon = std({ color: 0xfff6d8, roughness: 0.4, metalness: 0.2 });
  M.pitWall = std({ color: 0x2a6cc8, roughness: 0.6 });
  M.hat = std({ map: T.textTex(128, 128, (c, w, h) => { const cols = ['#ff4d6d', '#ffd23f', '#3fb0ff']; for (let i = 0; i < 8; i++) { c.fillStyle = cols[i % 3]; c.fillRect(i * 16, 0, 16, h); } }), roughness: 0.6 });
  return M;
}

// ---------- Batch: statische Geometrie pro Material zusammenführen ----------
class Batch {
  constructor() { this.m = new Map(); }
  add(geo, mat) { if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(geo); }
  box(w, h, d, x, y, z, mat, ry = 0, uvm = 1) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] * uvm, uv.getY(k) * dims[f][1] * uvm); }
    if (ry) g.rotateY(ry); g.translate(x, y, z); this.add(g, mat); return g; }
  cyl(rt, rb, h, x, y, z, mat, seg = 20) { const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(x, y, z); this.add(g, mat); }
  plane(w, h, mat, x, y, z, rx, ry, uvo = [0, 0]) { const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w + uvo[0], uv.getY(i) * h + uvo[1]); g.rotateX(rx); g.rotateY(ry); g.translate(x, y, z); this.add(g, mat); }
  build(parent, opt = {}) { for (const [mat, gs] of this.m) { const g = mergeGeometries(gs.map(x => x.index ? x.toNonIndexed() : x)); const ms = new THREE.Mesh(g, mat); if (opt.shadow) { ms.castShadow = true; ms.receiveShadow = true; } parent.add(ms); } }
}

// Ballons als InstancedMesh (Farbe pro Instanz) + Schnüre
const BCOLS = [0xe0242c, 0x2a62e0, 0xf2c018, 0x30b050, 0xe060b0, 0xff8a2e, 0xffffff];
function balloons(parent, list, { r = 0.17, strings = true } = {}) {
  const geo = new THREE.SphereGeometry(r, 18, 14); geo.scale(1, 1.18, 1);
  const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15, envMapIntensity: 0.7 });
  const im = new THREE.InstancedMesh(geo, mat, list.length); const m4 = new THREE.Matrix4(), col = new THREE.Color();
  list.forEach((b, k) => { m4.makeScale(b.s || 1, b.s || 1, b.s || 1); m4.setPosition(b.x, b.y, b.z); im.setMatrixAt(k, m4); col.setHex(b.c ?? BCOLS[k % BCOLS.length]); im.setColorAt(k, col); });
  parent.add(im);
  if (strings) { const pts = []; list.forEach(b => { if (b.str === 0) return; const L = b.str ?? 0.9; pts.push(b.x, b.y - r * 1.18 * (b.s || 1), b.z, b.x + 0.04, b.y - L, b.z + 0.03); });
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); parent.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.6 }))); }
  return { im, list, r };
}
// Wimpelkette (Dreiecke, Vertexfarben)
function garland(B, a, b, n, sag, matCache) {
  const pos = [], colA = [], cols = [[0.88, 0.2, 0.25], [0.2, 0.5, 0.9], [0.95, 0.78, 0.15], [0.25, 0.72, 0.35], [0.9, 0.45, 0.75]];
  for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, du = 0.5 / n; const P = (q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - Math.sin(Math.PI * q) * sag, a[2] + (b[2] - a[2]) * q];
    const p0 = P(u - du * 0.85), p1 = P(u + du * 0.85), pm = P(u); const tip = [pm[0], pm[1] - 0.26, pm[2]]; pos.push(...p0, ...p1, ...tip); const c = cols[k % 5]; for (let q = 0; q < 3; q++) colA.push(...c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colA, 3)); g.computeVertexNormals(); B.add(g, matCache);
}

export function buildWorld(scene, M) {
  const U = {}; const g = new THREE.Group(); scene.add(g);
  const pennant = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.7 });

  // ===================== NORMALER SPIELPLATZ (x 0..20, z 0..22) =====================
  const nr = new THREE.Group(); g.add(nr); U.nrGroup = nr; const NB = new Batch();
  const PW = 20, PD = 22, PH = 6.5;
  NB.plane(PW, PD, M.pFloor, PW / 2, 0, PD / 2, -Math.PI / 2, 0, [0, 0]);
  NB.plane(PW, PD, M.pCeil, PW / 2, PH, PD / 2, Math.PI / 2, 0);
  NB.plane(PW, PH, M.pWall, PW / 2, PH / 2, 0, 0, 0); NB.plane(PW, PH, M.pWall, PW / 2, PH / 2, PD, 0, Math.PI); NB.plane(PD, PH, M.pWall, 0, PH / 2, PD / 2, 0, Math.PI / 2);
  // Fensterwand x=20
  NB.plane(PD, PH, M.pWall, PW, PH / 2, PD / 2, 0, -Math.PI / 2);
  for (let z = 2; z < PD - 1; z += 4) { NB.plane(3, 3.6, M.window, PW - 0.02, 3.4, z + 1.5, 0, -Math.PI / 2); NB.box(0.12, 3.8, 0.12, PW - 0.05, 3.4, z, M.frame); NB.box(0.12, 3.8, 0.12, PW - 0.05, 3.4, z + 3, M.frame); NB.box(0.12, 0.12, 3.1, PW - 0.05, 1.55, z + 1.5, M.frame); NB.box(0.12, 0.12, 3.1, PW - 0.05, 5.25, z + 1.5, M.frame); }
  // Deckenlampen (rund)
  for (let x = 4; x < PW; x += 6) for (let z = 4; z < PD; z += 6) NB.cyl(0.55, 0.55, 0.06, x, PH - 0.03, z, M.panel, 24);
  // Bällebad (x 2.5..9.5, z 13..19)
  const BP = { x0: 2.5, x1: 9.5, z0: 13, z1: 19.2 }; U.BP = BP;
  for (const [w, d, x, z] of [[BP.x1 - BP.x0 + 0.5, 0.25, (BP.x0 + BP.x1) / 2, BP.z0], [BP.x1 - BP.x0 + 0.5, 0.25, (BP.x0 + BP.x1) / 2, BP.z1], [0.25, BP.z1 - BP.z0, BP.x0, (BP.z0 + BP.z1) / 2], [0.25, BP.z1 - BP.z0, BP.x1, (BP.z0 + BP.z1) / 2]]) NB.box(w, 0.62, d, x, 0.31, z, M.padB);
  for (const x of [BP.x0, BP.x1]) for (const z of [BP.z0, BP.z1]) NB.box(0.4, 0.7, 0.4, x, 0.35, z, M.padR);
  const pitBalls = (x0, x1, z0, z1, top, n, seed) => { const r = T.rng(seed), geo = new THREE.SphereGeometry(0.085, 10, 8); const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.35, envMapIntensity: 0.5 }), n); const m4 = new THREE.Matrix4(), col = new THREE.Color(); const cs = [0xe0242c, 0x2a62e0, 0xf2c018, 0x30b050, 0xffffff, 0xff8a2e];
    for (let k = 0; k < n; k++) { const layer = k / n; m4.makeTranslation(x0 + 0.1 + r() * (x1 - x0 - 0.2), top - 0.08 - layer * 0.25 + r() * 0.04, z0 + 0.1 + r() * (z1 - z0 - 0.2)); im.setMatrixAt(k, m4); col.setHex(cs[Math.floor(r() * cs.length)]); im.setColorAt(k, col); } return im; };
  nr.add(pitBalls(BP.x0 + 0.12, BP.x1 - 0.12, BP.z0 + 0.12, BP.z1 - 0.12, 0.52, 2600, 3));
  // Klettergerüst + Rutsche (x 13..17, z 13..18)
  NB.box(3.2, 0.15, 3.2, 15, 2.2, 15.5, M.padY); for (const x of [13.5, 16.5]) for (const z of [14, 17]) NB.cyl(0.09, 0.09, 4.2, x, 2.1, z, M.padR, 12);
  NB.box(3.4, 0.15, 3.4, 15, 4.2, 15.5, M.padG); NB.box(3.0, 0.08, 0.08, 15, 2.9, 14, M.padB); NB.box(3.0, 0.08, 0.08, 15, 2.9, 17, M.padB);
  NB.plane(3, 1.9, M.net, 15, 3.2, 13.98, 0, 0); NB.plane(3, 1.9, M.net, 15, 3.2, 17.02, 0, 0);
  for (let k = 0; k < 6; k++) NB.box(0.5, 0.08, 0.3, 17.0 + 0.1, 0.35 + k * 0.36, 15.5 - 0.9 + (k % 2) * 0.0, M.padR);
  { const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 4.6, 24, 1, true, Math.PI * 0.5, Math.PI), M.slide); sl.rotation.z = Math.PI / 2; sl.rotation.y = 0; const sg = new THREE.Group(); sg.add(sl); sg.rotation.z = 0.48; sg.position.set(11.0, 1.25, 15.5); nr.add(sg); sl.castShadow = true; }
  // Partytisch (x 7..12, z 5..7)
  const TBL = { x: 9.5, z: 6.5 }; U.TBL = TBL;
  NB.box(5, 0.08, 1.6, TBL.x, 0.75, TBL.z, M.clothP); for (const dx of [-2.3, 2.3]) for (const dz of [-0.65, 0.65]) NB.box(0.07, 0.75, 0.07, TBL.x + dx, 0.37, TBL.z + dz, M.chairM);
  NB.box(5.02, 0.3, 1.62, TBL.x, 0.62, TBL.z, M.clothP);
  for (let k = 0; k < 6; k++) { const x = TBL.x - 2 + k * 0.8; for (const dz of [-0.5, 0.5]) { NB.cyl(0.16, 0.14, 0.02, x, 0.8, TBL.z + dz, M.plate); NB.cyl(0.05, 0.04, 0.13, x + 0.22, 0.86, TBL.z + dz * 0.8, M.cup, 10); } }
  // Torte mit Kerzen (Mitte)
  NB.cyl(0.36, 0.36, 0.26, TBL.x, 0.92, TBL.z, M.cakePink, 32); NB.cyl(0.26, 0.26, 0.2, TBL.x, 1.15, TBL.z, M.cake, 32);
  U.flames = []; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28, x = TBL.x + Math.cos(a) * 0.16, z = TBL.z + Math.sin(a) * 0.16; NB.cyl(0.012, 0.012, 0.12, x, 1.31, z, M.cup, 6); const f = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), M.flame); f.scale.y = 1.7; f.position.set(x, 1.4, z); nr.add(f); U.flames.push(f); }
  for (let k = 0; k < 4; k++) { const hm = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.25, 16), M.hat); hm.position.set(TBL.x - 1.6 + k * 1.1, 0.92, TBL.z + (k % 2 ? 0.5 : -0.5)); nr.add(hm); }
  // Banner „ALLES GUTE!“ an der Wand links (x=0)
  { const bt = T.textTex(1024, 220, (c, w, h) => { const cols = ['#e0414b', '#3a7fe0', '#3fb85a', '#f2c12e', '#b05ae0']; const txt = 'ALLES GUTE!'; c.font = 'bold 150px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; let x = 60; const step = (w - 120) / (txt.length - 1); for (let i = 0; i < txt.length; i++) { const xx = 60 + i * step; c.fillStyle = cols[i % 5]; c.beginPath(); c.moveTo(xx - 44, 20); c.lineTo(xx + 44, 20); c.lineTo(xx + 44, 170); c.lineTo(xx, 205); c.lineTo(xx - 44, 170); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 92px Anton'; c.fillText(txt[i], xx, 100); } });
    const bn = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.5), new THREE.MeshStandardMaterial({ map: bt, transparent: true, roughness: 0.7, side: THREE.DoubleSide })); bn.position.set(0.04, 4.3, 7); bn.rotation.y = Math.PI / 2; nr.add(bn); }
  garland(NB, [0.1, 5.4, 1], [0.1, 5.4, 13], 18, 0.5, pennant); garland(NB, [1, 5.6, 21.9], [19, 5.6, 21.9], 26, 0.7, pennant); garland(NB, [1, 5.6, 0.1], [19, 5.6, 0.1], 26, 0.7, pennant);
  // Ballons im Spielplatz
  { const L = []; const r = T.rng(12); for (const [cx, cz, n] of [[TBL.x - 2.6, TBL.z - 1.2, 7], [TBL.x + 2.7, TBL.z + 1.2, 7], [1.2, 2, 6], [18.8, 20.5, 6], [12, 20.8, 5], [1, 20.5, 5]]) for (let k = 0; k < n; k++) L.push({ x: cx + (r() - 0.5) * 0.7, y: 2.2 + r() * 0.6, z: cz + (r() - 0.5) * 0.7, str: 1.4 + r() * 0.5 });
    for (let k = 0; k < 40; k++) L.push({ x: 1 + r() * 18, y: PH - 0.25, z: 1 + r() * 20, str: 0.6 });
    balloons(nr, L); }
  // Bänke + Geschenketisch
  NB.box(3, 0.4, 0.5, 4, 0.2, 2, M.padG); NB.box(1.6, 0.7, 0.8, 16.5, 0.35, 3, M.wood);
  [[16.1, 0.86, 2.9, 0], [16.6, 0.9, 3.1, 1], [17.0, 0.84, 2.8, 2]].forEach(([x, y, z, k]) => { NB.box(0.32, 0.3, 0.32, x, y, z, M.gift[k]); NB.box(0.33, 0.31, 0.05, x, y, z, M.ribbon); });
  // DIE TÜR mit Smiley (hinten, z=PD, hinter dem Bällebad)
  const DOOR = { x: 6, z: PD - 0.02 }; U.DOOR = DOOR;
  const smileyT = T.textTex(256, 256, (c, w, h) => { c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(128, 128, 118, 0, 7); c.fill(); c.lineWidth = 10; c.strokeStyle = '#3a2a00'; c.stroke(); c.fillStyle = '#2a1e00'; c.beginPath(); c.ellipse(88, 98, 14, 24, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(168, 98, 14, 24, 0, 0, 7); c.fill(); c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.arc(128, 128, 72, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); });
  U.smileyT = smileyT;
  const mkDoor = (parent, mat, withSmiley) => { const pv = new THREE.Group(); const d = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.1, 0.06), mat); d.position.set(0.5, 1.05, 0); pv.add(d); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), M.metal); kn.position.set(0.88, 1.0, 0.05); pv.add(kn); const kn2 = kn.clone(); kn2.position.z = -0.05; pv.add(kn2);
    if (withSmiley) { const smM = new THREE.MeshStandardMaterial({ map: smileyT, transparent: true, roughness: 0.5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); for (const sd of [-1, 1]) { const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), smM); sm.position.set(0.5, 1.55, sd * 0.046); pv.add(sm); } }
    parent.add(pv); return pv; };
  NB.box(0.12, 2.25, 0.12, DOOR.x - 0.56, 1.12, DOOR.z - 0.04, M.frame); NB.box(0.12, 2.25, 0.12, DOOR.x + 0.56, 1.12, DOOR.z - 0.04, M.frame); NB.box(1.25, 0.12, 0.12, DOOR.x, 2.19, DOOR.z - 0.04, M.frame);
  U.nDoor = mkDoor(nr, M.door, true); U.nDoor.position.set(DOOR.x + 0.5, 0, DOOR.z - 0.06); U.nDoor.rotation.y = Math.PI; // Angel rechts (von innen gesehen)
  U.nDoorDark = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.15, 0.4) })); U.nDoorDark.position.set(DOOR.x, 1.05, DOOR.z + 0.005); U.nDoorDark.rotation.y = Math.PI; nr.add(U.nDoorDark);
  NB.build(nr, { shadow: true });
  nr.traverse(o => { if (o.isMesh || o.isInstancedMesh) { o.castShadow = true; o.receiveShadow = true; } });

  // ===================== LEVEL FUN (Raster) =====================
  const fun = new THREE.Group(); g.add(fun); U.funGroup = fun; const FB = new Batch();
  const X0 = FX0 - CELL / 2, X1 = FX0 + (NI - 0.5) * CELL, Z0 = FZ0 - CELL / 2, Z1 = FZ0 + (NJ - 0.5) * CELL;
  { const cp = M.carpet; FB.plane(X1 - X0, Z1 - Z0, cp, (X0 + X1) / 2, 0, (Z0 + Z1) / 2, -Math.PI / 2, 0, [X0, -Z1]); FB.plane(X1 - X0, Z1 - Z0, M.ceil, (X0 + X1) / 2, FH, (Z0 + Z1) / 2, Math.PI / 2, 0, [X0, Z0]); }
  const DW = 1.7, DH = 2.35, TH = 0.2;
  // Wand entlang x (konstantes z) von xa..xb mit optionaler Öffnung bei xc
  const wallXseg = (xa, xb, z, open, xc) => { const parts = open ? [[xa, xc - DW / 2], [xc + DW / 2, xb]] : [[xa, xb]];
    for (const [a, b] of parts) { if (b - a < 0.01) continue; FB.box(b - a, FH, TH, (a + b) / 2, FH / 2, z, M.wall); FB.box(b - a, 0.12, TH + 0.04, (a + b) / 2, 0.06, z, M.base); }
    if (open) { FB.box(DW, FH - DH, TH, xc, DH + (FH - DH) / 2, z, M.wall); FB.box(0.08, DH, TH + 0.06, xc - DW / 2, DH / 2, z, M.base); FB.box(0.08, DH, TH + 0.06, xc + DW / 2, DH / 2, z, M.base); FB.box(DW + 0.16, 0.08, TH + 0.06, xc, DH, z, M.base); } };
  const wallZseg = (za, zb, x, open, zc) => { const parts = open ? [[za, zc - DW / 2], [zc + DW / 2, zb]] : [[za, zb]];
    for (const [a, b] of parts) { if (b - a < 0.01) continue; FB.box(TH, FH, b - a, x, FH / 2, (a + b) / 2, M.wall); FB.box(TH + 0.04, 0.12, b - a, x, 0.06, (a + b) / 2, M.base); }
    if (open) { FB.box(TH, FH - DH, DW, x, DH + (FH - DH) / 2, zc, M.wall); FB.box(TH + 0.06, DH, 0.08, x, DH / 2, zc - DW / 2, M.base); FB.box(TH + 0.06, DH, 0.08, x, DH / 2, zc + DW / 2, M.base); FB.box(TH + 0.06, 0.08, DW + 0.16, x, DH, zc, M.base); } };
  for (let i = 0; i < NI; i++) for (let j = 0; j <= NJ; j++) { const c0 = cc(i, Math.min(j, NJ - 1)); const z = FZ0 + (j - 0.5) * CELL; const edge = j === 0 || j === NJ;
    let open = !edge && opening(i, j - 1, i, j); if (j === 0 && i === R.start[0]) open = false; wallXseg(c0.x - CELL / 2, c0.x + CELL / 2, z, open, c0.x); }
  for (let i = 0; i <= NI; i++) for (let j = 0; j < NJ; j++) { const c0 = cc(Math.min(i, NI - 1), j); const x = FX0 + (i - 0.5) * CELL; const edge = i === 0 || i === NI;
    wallZseg(c0.z - CELL / 2, c0.z + CELL / 2, x, !edge && opening(i - 1, j, i, j), c0.z); }
  // Deckenpaneele (Leuchten) – als eigene Meshes je Zelle, damit sie flackern/ausgehen können
  U.panels = {}; const panelGeo = new THREE.BoxGeometry(1.2, 0.04, 0.6);
  const panelMats = {};
  for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) { const c0 = cc(i, j); const key = i + ',' + j; const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.35, 1.25, 0.95) }); panelMats[key] = mat;
    for (const [dx, dz] of [[-1.6, -1.6], [1.6, 1.6], [-1.6, 1.6], [1.6, -1.6]]) { const p = new THREE.Mesh(panelGeo, mat); p.position.set(c0.x + dx, FH - 0.02, c0.z + dz); fun.add(p); } }
  U.panelMats = panelMats;
  // Einrichtung pro Zelle
  const balloonL = [], floorBal = [];
  const gift = (x, z, s, k, ry = 0, y0 = 0) => { FB.box(s, s * 0.85, s, x, y0 + s * 0.425, z, M.gift[k % 6], ry); FB.box(s + 0.01, s * 0.86, s * 0.14, x, y0 + s * 0.425, z, M.ribbon, ry); FB.box(s * 0.14, s * 0.86, s + 0.01, x, y0 + s * 0.425, z, M.ribbon, ry); };
  const table = (x, z, ry, cloth, r) => { // Tisch mit Tischdecke, Tellern, Bechern, Hüten, Stühlen
    const tw = 2.0, td = 1.0; const rot = (dx, dz) => [x + dx * Math.cos(ry) + dz * Math.sin(ry), z - dx * Math.sin(ry) + dz * Math.cos(ry)];
    FB.box(tw, 0.06, td, x, 0.76, z, cloth, ry); FB.box(tw + 0.02, 0.34, td + 0.02, x, 0.58, z, cloth, ry);
    for (const dx of [-0.6, 0, 0.6]) for (const dz of [-0.3, 0.3]) { const [px, pz] = rot(dx, dz); FB.cyl(0.15, 0.13, 0.02, px, 0.8, pz, M.plate, 16); if (r() < 0.6) { const [qx, qz] = rot(dx + 0.2, dz * 0.6); FB.cyl(0.045, 0.035, 0.12, qx, 0.86, qz, M.cup, 8); } }
    for (const dx of [-0.6, 0.6]) for (const sd of [-1, 1]) { const [px, pz] = rot(dx, sd * 0.85); FB.box(0.42, 0.05, 0.42, px, 0.45, pz, M.chairM, ry); const [bx, bz] = rot(dx, sd * 1.04); FB.box(0.42, 0.5, 0.05, bx, 0.7, bz, M.chairM, ry); for (const ex of [-0.18, 0.18]) for (const ez of [-0.18, 0.18]) { const [lx, lz] = rot(dx + ex, sd * 0.85 + ez); FB.box(0.04, 0.45, 0.04, lx, 0.22, lz, M.chairM); } }
    const [hx, hz] = rot(0.3, 0); const hm = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.25, 12), M.hat); hm.position.set(hx, 0.93, hz); fun.add(hm);
  };
  U.cellBal = {};
  for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) {
    const c0 = cc(i, j), r = T.rng(100 + i * 31 + j * 7), sp = special(i, j);
    const q = [[2.1, 2.0], [-2.1, 2.0], [2.1, -2.0], [-2.1, -2.0]];
    // Wimpelketten
    if (!sp || sp === 'gifts1') { garland(FB, [c0.x - CELL / 2 + 0.2, FH - 0.15, c0.z - CELL / 2 + 0.15], [c0.x + CELL / 2 - 0.2, FH - 0.15, c0.z - CELL / 2 + 0.15], 12, 0.45, pennant); if (r() < 0.5) garland(FB, [c0.x - CELL / 2 + 0.15, FH - 0.15, c0.z - CELL / 2 + 0.3], [c0.x - CELL / 2 + 0.15, FH - 0.15, c0.z + CELL / 2 - 0.3], 12, 0.4, pennant); }
    if (!sp) {
      const inv = isCell(i, j, 'invite'); const k = inv || isCell(i, j, 'corr') ? 0 : Math.floor(r() * 4); const [tx, tz] = q[k]; const cloth = [M.cloth, M.clothP, M.clothB][Math.floor(r() * 3)];
      const iStart = isCell(i, j, 'start') || isCell(i, j, 'invite') || isCell(i, j, 'corr');
      U.TABLES = U.TABLES || {}; U.TABLES[i + ',' + j] = { x: c0.x + tx * (iStart ? 1.05 : 1), z: c0.z + tz };
      if (!isCell(i, j, 'end')) table(c0.x + tx * (iStart ? 1.05 : 1), c0.z + tz, r() < 0.5 ? 0 : Math.PI / 2, cloth, r);
      if (r() < 0.8) { const [gx, gz] = inv ? q[2] : q[(k + 2) % 4]; for (let n = 0; n < 2 + Math.floor(r() * 3); n++) gift(c0.x + gx + (r() - 0.5) * 0.9, c0.z + gz + (r() - 0.5) * 0.9, 0.25 + r() * 0.25, Math.floor(r() * 6), r() * 1.5); }
      for (let n = 0; n < 9; n++) balloonL.push({ x: c0.x + (r() - 0.5) * (CELL - 1.2), y: FH - 0.24 - r() * 0.06, z: c0.z + (r() - 0.5) * (CELL - 1.2), str: 0.5 + r() * 0.7, ci: i + ',' + j });
      for (let n = 0; n < 3; n++) { const [fx, fz] = q[Math.floor(r() * 4)]; floorBal.push({ x: c0.x + fx * 1.25 + (r() - 0.5) * 0.4, y: 0.2, z: c0.z + fz * 1.25 + (r() - 0.5) * 0.4, str: 0 }); }
    }
  }
  // Einladung an der Wand (Raum „invite“, Westwand)
  { const c0 = cc(...R.invite); U.INV = { x: c0.x - CELL / 2 + TH / 2 + 0.012, y: 1.55, z: c0.z - 2.0 };
    const it = T.textTex(512, 700, (c, w, h) => drawInvite(c, w, h)); const inv = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.85), new THREE.MeshStandardMaterial({ map: it, roughness: 0.7 })); inv.position.set(U.INV.x, U.INV.y, U.INV.z); inv.rotation.y = Math.PI / 2; fun.add(inv);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), M.padR.clone()); pin.position.set(U.INV.x + 0.01, U.INV.y + 0.38, U.INV.z); fun.add(pin); }
  // Kuchenraum: riesige Torte + Stuhl mit Namensschild
  { const c0 = cc(...R.cake); U.CAKE = { x: c0.x - 0.6, z: c0.z };
    const tiers = [[1.25, 0.8, M.cakePink], [0.95, 0.7, M.cake], [0.65, 0.6, M.cakePink]]; let y = 0;
    for (const [rad, h, m] of tiers) { FB.cyl(rad, rad, h, U.CAKE.x, y + h / 2, U.CAKE.z, m, 48); FB.cyl(rad + 0.04, rad + 0.04, 0.08, U.CAKE.x, y + h, U.CAKE.z, M.cream, 48);
      for (let k = 0; k < 24; k++) { const a = k / 24 * 6.28; const s2 = new THREE.SphereGeometry(0.07, 8, 6); s2.translate(U.CAKE.x + Math.cos(a) * (rad + 0.02), y + h - 0.02, U.CAKE.z + Math.sin(a) * (rad + 0.02)); FB.add(s2, M.cream); }
      y += h; }
    U.cakeTop = y; U.bigFlames = [];
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28, x = U.CAKE.x + Math.cos(a) * 0.35, z = U.CAKE.z + Math.sin(a) * 0.35; FB.cyl(0.03, 0.03, 0.3, x, y + 0.15, z, M.cup, 8); const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M.flame); f.scale.y = 1.7; f.position.set(x, y + 0.36, z); fun.add(f); U.bigFlames.push(f); }
    // Stück fehlt? Nein: ganzer Kuchen. Stuhl davor (Richtung Osten, wo du reinkommst)
    U.CHAIR = { x: U.CAKE.x + 2.0, z: U.CAKE.z };
    FB.box(0.55, 0.06, 0.55, U.CHAIR.x, 0.5, U.CHAIR.z, M.wood); FB.box(0.06, 0.7, 0.55, U.CHAIR.x - 0.26, 0.86, U.CHAIR.z, M.wood); for (const ex of [-0.24, 0.24]) for (const ez of [-0.24, 0.24]) FB.box(0.05, 0.5, 0.05, U.CHAIR.x + ex, 0.25, U.CHAIR.z + ez, M.wood);
    const nt = T.textTex(512, 256, (c, w, h) => { c.fillStyle = '#fff8e6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e0414b'; c.lineWidth = 14; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#c8203a'; c.font = '150px Hand'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DU', w / 2, h / 2 + 6); });
    U.nameTex = nt; const ns = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshStandardMaterial({ map: nt, roughness: 0.6 })); ns.position.set(U.CHAIR.x - 0.22, 1.05, U.CHAIR.z); ns.rotation.y = Math.PI / 2; fun.add(ns);
    // Teller mit Kuchenstück auf dem Stuhl
    garland(FB, [c0.x - CELL / 2 + 0.2, FH - 0.1, c0.z - 3.3], [c0.x + CELL / 2 - 0.2, FH - 0.1, c0.z + 3.3], 16, 0.6, pennant); garland(FB, [c0.x - CELL / 2 + 0.2, FH - 0.1, c0.z + 3.3], [c0.x + CELL / 2 - 0.2, FH - 0.1, c0.z - 3.3], 16, 0.6, pennant);
    const r = T.rng(5); for (let n = 0; n < 26; n++) { const a = r() * 6.28, d = 2.2 + r() * 0.9; balloonL.push({ x: c0.x + Math.cos(a) * d, y: FH - 0.24, z: c0.z + Math.sin(a) * d, str: 0.6 + r() * 0.8, ci: 'cake' }); }
  }
  // Geschenke-Gang (Teil 2)
  for (const key of ['gifts1', 'gifts2']) { const c0 = cc(...R[key]), r = T.rng(key.length * 13);
    for (const sd of [-1, 1]) for (let z = -3.2; z < 3.3; z += 0.55) { let y0 = 0; for (let lv = 0; lv < 3 + Math.floor(r() * 3); lv++) { const s = 0.4 + r() * 0.25; if (y0 + s > FH - 0.4) break; gift(c0.x + sd * (1.6 + r() * 1.2), c0.z + z + (r() - 0.5) * 0.15, s, Math.floor(r() * 6), (r() - 0.5) * 0.5, y0); y0 += s * 0.85; } }
    for (let n = 0; n < 6; n++) balloonL.push({ x: c0.x + (r() - 0.5) * 5, y: FH - 0.24, z: c0.z + (r() - 0.5) * 6, str: 0.7, ci: key });
  }
  U.WIGGLE = (() => { const c0 = cc(...R.gifts2); return { x: c0.x - 1.0, z: c0.z + 0.6, s: 0.55 }; })();
  { const w = U.WIGGLE; U.wiggle = new THREE.Group(); const b1 = new THREE.Mesh(new THREE.BoxGeometry(w.s, w.s * 0.85, w.s), M.gift[4]); b1.position.y = w.s * 0.425; const b2 = new THREE.Mesh(new THREE.BoxGeometry(w.s + 0.01, w.s * 0.86, w.s * 0.14), M.ribbon); b2.position.y = w.s * 0.425; const b3 = b2.clone(); b3.rotation.y = Math.PI / 2; const lid = new THREE.Mesh(new THREE.BoxGeometry(w.s * 1.06, 0.08, w.s * 1.06), M.gift[4]); lid.position.y = w.s * 0.87; U.wiggleLid = lid; U.wiggle.add(b1, b2, b3, lid); U.wiggle.position.set(w.x, 0, w.z); fun.add(U.wiggle); }
  // Bällebad-Raum (Teil 2)
  { const c0 = cc(...R.pit); const P = { x0: c0.x - 2.8, x1: c0.x + 2.8, z0: c0.z - 2.6, z1: c0.z + 2.6 }; U.PIT = P;
    for (const [w, d, x, z] of [[P.x1 - P.x0 + 0.3, 0.3, (P.x0 + P.x1) / 2, P.z0], [P.x1 - P.x0 + 0.3, 0.3, (P.x0 + P.x1) / 2, P.z1], [0.3, P.z1 - P.z0, P.x0, (P.z0 + P.z1) / 2], [0.3, P.z1 - P.z0, P.x1, (P.z0 + P.z1) / 2]]) FB.box(w, 0.75, d, x, 0.375, z, M.pitWall);
    fun.add(pitBalls(P.x0 + 0.15, P.x1 - 0.15, P.z0 + 0.15, P.z1 - 0.15, 0.68, 3400, 8));
    const r = T.rng(66); for (let n = 0; n < 10; n++) balloonL.push({ x: c0.x + (r() - 0.5) * 6, y: FH - 0.24, z: c0.z + (r() - 0.5) * 6, str: 0.7, ci: 'pit' });
    // Zettel im Bällebad
    const nt = T.textTex(300, 400, (c) => drawNote(c, 300, 400, true)); U.pitNote = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.34), new THREE.MeshStandardMaterial({ map: nt, roughness: 0.7, side: THREE.DoubleSide })); fun.add(U.pitNote); }
  // Ballon-Raum: dicht bis unter die Decke (Teil 2)
  { const c0 = cc(...R.balloons), r = T.rng(91), L = []; U.BROOM = c0;
    for (let n = 0; n < 900; n++) { const x = c0.x + (r() - 0.5) * (CELL - 0.5), z = c0.z + (r() - 0.5) * (CELL - 0.5), y = 0.25 + r() * (FH - 0.5);
      if (Math.abs(z - c0.z) < 0.45 && y < 2.1) continue; L.push({ x, y, z, str: 0, s: 0.9 + r() * 0.5 }); }
    U.denseBal = balloons(fun, L, { strings: false }); }
  // Ausgangsraum: zwei Türen an der Westwand (links = Süden? Blick nach Westen: links = +z)
  { const c0 = cc(...R.exit); const xw = c0.x - CELL / 2 + TH / 2 + 0.01; U.EXIT = { x: c0.x, z: c0.z, xw, left: c0.z + 0.95, right: c0.z - 0.95 };
    for (const [zc, mat] of [[U.EXIT.left, M.door], [U.EXIT.right, M.doorG]]) { for (const dz of [-0.58, 0.58]) FB.box(0.1, 2.25, 0.1, xw + 0.03, 1.12, zc + dz, M.base); FB.box(0.1, 0.1, 1.26, xw + 0.03, 2.2, zc, M.base);
      const pv = new THREE.Group(); pv.position.set(xw + 0.06, 0, zc + 0.5); const d = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 1.0), mat); d.position.set(0, 1.05, -0.5); pv.add(d); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), M.metal); kn.position.set(0.06, 1.0, -0.88); pv.add(kn); fun.add(pv);
      const bk = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), new THREE.MeshBasicMaterial({ color: 0x000000 })); bk.position.set(xw + 0.008, 1.05, zc); bk.rotation.y = Math.PI / 2; fun.add(bk);
      if (mat === M.doorG) U.greyDoor = pv; else U.smileDoor = pv; }
    const sign = T.textTex(512, 160, (c, w, h) => { c.fillStyle = '#0c3a16'; c.fillRect(0, 0, w, h); c.fillStyle = '#7dffa0'; c.font = '96px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AUSGANG =)', w / 2, h / 2 + 4); });
    U.exitSign = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.31), new THREE.MeshBasicMaterial({ map: sign, color: new THREE.Color(1.6, 1.6, 1.6) })); U.exitSign.position.set(xw + 0.05, 2.55, U.EXIT.left); U.exitSign.rotation.y = Math.PI / 2; fun.add(U.exitSign);
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshStandardMaterial({ map: smileyT, transparent: true, roughness: 0.5 })); sm.position.set(xw + 0.1, 1.55, U.EXIT.left); sm.rotation.y = Math.PI / 2; fun.add(sm);
    }
  // Start-Tür (Fun-Seite, Südwand von „start“) – fällt zu, dann ist sie weg
  { const c0 = cc(...R.start); const z = FZ0 - CELL / 2 + TH / 2 + 0.01; U.FDOOR = { x: c0.x, z };
    U.fDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.25, 0.06), M.base); U.fDoorFrame.position.set(c0.x, 1.12, z + 0.01); fun.add(U.fDoorFrame);
    U.fDoor = mkDoor(fun, M.door, true); U.fDoor.position.set(c0.x - 0.5, 0, z + 0.06);
    U.fDoorLight = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.2, 2.1) })); U.fDoorLight.position.set(c0.x, 1.05, z + 0.045); fun.add(U.fDoorLight); }
  U.balloons = balloons(fun, balloonL); balloons(fun, floorBal, { strings: false });
  // platzender Ballon (Teil 1): einzelner Ballon im Einladungs-Raum
  { const c0 = cc(...R.invite); U.POP = { x: c0.x + 1.3, y: 2.55, z: c0.z + 1.6 }; U.popBal = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), new THREE.MeshPhysicalMaterial({ color: 0xe0242c, roughness: 0.28, clearcoat: 1 })); U.popBal.scale.y = 1.18; U.popBal.position.set(U.POP.x, U.POP.y, U.POP.z); fun.add(U.popBal);
    const cg = new THREE.PlaneGeometry(0.09, 0.055); U.confetti = []; const r = T.rng(4); for (let k = 0; k < 40; k++) { const m = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: BCOLS[k % 6], side: THREE.DoubleSide })); m.visible = false; fun.add(m); U.confetti.push({ m, v: [(r() - 0.5) * 3, (r() - 0.2) * 2.5, (r() - 0.5) * 3], rs: r() * 20 }); }
    U.confSets = [0, 1, 2].map(n => { const L = []; for (let k = 0; k < 40; k++) { const m = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: BCOLS[(k + n) % 6], side: THREE.DoubleSide })); m.visible = false; fun.add(m); L.push({ m, v: [(r() - 0.5) * 3, (r() - 0.2) * 2.5, (r() - 0.5) * 3], rs: r() * 20 }); } return L; }); }
  FB.build(fun);
  return U;
}

// Einladung (auch als Overlay)
export function drawInvite(c, w, h, overlay = false) {
  c.save(); c.fillStyle = '#fff6dc'; c.fillRect(0, 0, w, h);
  const r = T.rng(2), cols = ['#e0414b', '#3a7fe0', '#3fb85a', '#f2c12e', '#e870b8'];
  for (let i = 0; i < 70; i++) { c.fillStyle = cols[i % 5]; c.globalAlpha = 0.7; c.save(); c.translate(r() * w, r() < 0.5 ? r() * h * 0.16 : h - r() * h * 0.12); c.rotate(r() * 6); c.fillRect(-w * 0.012, -w * 0.006, w * 0.024, w * 0.012); c.restore(); }
  c.globalAlpha = 1; c.strokeStyle = '#e0414b'; c.lineWidth = w * 0.02; c.strokeRect(w * 0.04, w * 0.04, w - w * 0.08, h - w * 0.08);
  if (!overlay) { c.fillStyle = '#c8203a'; c.textAlign = 'center'; c.font = `${w * 0.13}px Hand`; c.fillText('Willkommen', w / 2, h * 0.3); c.fillText('zur Party!', w / 2, h * 0.43); c.fillStyle = '#1d2f5e'; c.font = `${w * 0.09}px Hand`; c.fillText('Iss niemals', w / 2, h * 0.62); c.fillText('den Kuchen.', w / 2, h * 0.73); c.font = `${w * 0.16}px Anton`; c.fillStyle = '#e8b81a'; c.fillText('=)', w / 2, h * 0.9); }
  c.restore();
}
// Zettel (zerknittert) – Teil 2
export function drawNote(c, w, h, small = false) {
  c.save(); c.fillStyle = '#efe9d8'; c.fillRect(0, 0, w, h);
  const r = T.rng(4); for (let i = 0; i < 18; i++) { const x = r() * w, y = r() * h; c.strokeStyle = `rgba(120,110,90,${0.12 + r() * 0.12})`; c.lineWidth = w / 260; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * w * 0.6, y + (r() - 0.5) * h * 0.4); c.stroke(); }
  c.strokeStyle = 'rgba(80,120,170,0.3)'; c.lineWidth = w / 300; for (let y = h * 0.14; y < h; y += h / 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  if (small) { c.fillStyle = '#1d2f5e'; c.font = `${w * 0.12}px Hand`; c.fillText('Ihr Lächeln', w * 0.12, h * 0.38); c.fillText('lügt', w * 0.12, h * 0.55); c.fillStyle = '#b3191b'; c.fillText('IMMER.', w * 0.12, h * 0.74); }
  c.restore();
}
