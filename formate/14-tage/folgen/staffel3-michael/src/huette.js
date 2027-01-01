// Staffel 3 „Michael, der Waldmann“ – Michaels Grundstück im Wald (Nils 29.12.)
// buildHuette(E) → H. Ursprung = Mitte des Hofs, Boden y = 0, vorne = +z (Tor), hinten = −z.
//   Blockhütte H.HUETTE: Wände x −3,5 … 3,5, z −6,25 … −0,75, Boden innen y = H.FY; Veranda z −0,75 … 1,05; Tür vorne Mitte (H.tuer.rotation.y öffnet).
//   Zaun rundherum x −11 … 11, z −10 … 11, Tor vorne Mitte (x −0,9 … 0,9, H.tor). Weg vom Tor in den Wald (+z).
//   Gehege rechts vorne (x 4 … 10, z 1,5 … 8,5) mit Stall, Hühnerstall, Ziege H.ziege, Hühner H.huehner.
//   Dusch-Hütte H.DUSCHE (−8,6 | −6,9) mit Regenfass oben, Plumpsklo H.KLO (8,8 | −7,6) mit Herz in der Tür.
//   Feuerstelle H.FEUER (−4,8 | 4,8), Hackklotz mit Axt, Holzstapel links an der Hütte, Regentonne, Werkbank rechts an der Hütte,
//   Wäscheleine links, Gemüsebeet + Vogelscheuche links vorne, Günthers Höhle (hohler Stamm) H.GUENTHER neben der Veranda.
//   Rundherum dichter Wald (Fichten + Birken, Farne, Steine, Pilze), Hügelring mit Wald am Horizont.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { T, M, box, cyl, sphere, rng, mesh } from './tex.js';

export const HL = {
  // cinematisch (Nils 29.12.): tiefe warme Sonne von links vorne, lange Schatten, kühle Schatten, warmer Dunst, Gegenlicht-Kante
  TAG: { skyTop: 0x3f78c8, skyHor: 0xf2dcb8, fog: 0xcfc4a4, fogD: 0.019, key: [0xffc98a, 3.9, [-0.72, 0.36, 0.42]], hemi: [0x9ab8e4, 0x30291a, 0.72], fill: 0.14, rim: [0xffd8a0, 1.1], rimDir: [0.6, 0.35, -1], env: 0.42, clouds: true, stars: false, vig: 0.32, bloom: 0.3, exp: 1.12, sat: 1.1, con: 1.12 },
  TAG_FLACH: { skyTop: 0x4a92e0, skyHor: 0xd4eaf4, fog: 0xc4dccf, fogD: 0.011, key: [0xfff0d6, 2.7, [-0.5, 0.72, 0.48]], hemi: [0xdcecff, 0x6a7a4a, 1.05], fill: 0.32, rim: [0xfff2d8, 0.55], env: 0.7, clouds: true, stars: false, vig: 0.18, bloom: 0.15, exp: 1.0, sat: 1.04, con: 1.07 },
  MORGEN: { skyTop: 0x6a92d8, skyHor: 0xffd8b0, fog: 0xe4d8c4, fogD: 0.016, key: [0xffc890, 2.3, [0.75, 0.32, 0.4]], hemi: [0xe0d8f0, 0x6a6a48, 1.0], fill: 0.3, rim: [0xffd8a8, 0.7], env: 0.6, clouds: true, stars: false, vig: 0.2, bloom: 0.22, exp: 1.0, sat: 1.1, con: 1.05 },
  ABEND: { skyTop: 0x34407a, skyHor: 0xffa070, fog: 0xc89880, fogD: 0.013, key: [0xffa060, 2.1, [0.85, 0.24, -0.4]], hemi: [0xb0a0d0, 0x5a4a38, 0.95], fill: 0.25, rim: [0xffc080, 0.8], env: 0.45, clouds: true, stars: false, vig: 0.24, bloom: 0.3, exp: 1.0, sat: 1.12, con: 1.05 },
  NACHT: { skyTop: 0x070d24, skyHor: 0x1c2850, fog: 0x141c34, fogD: 0.018, key: [0x9ab0ff, 0.9, [0.4, 0.85, -0.3]], hemi: [0x5a6ab8, 0x1a1a24, 0.75], fill: 0.2, rim: [0xa8b8ff, 0.5], env: 0.25, clouds: false, stars: true, vig: 0.28, bloom: 0.38, exp: 1.08, sat: 1.0, con: 1.06 },
  INNEN: { skyTop: 0x4a92e0, skyHor: 0xd4eaf4, fog: 0xc4dccf, fogD: 0.004, key: [0xfff0d6, 2.2, [-0.3, 0.6, 0.75]], hemi: [0xf0e8dc, 0x8a6a48, 0.9], fill: 0.35, rim: [0xfff2d8, 0.3], env: 0.65, clouds: true, stars: false, vig: 0.2, bloom: 0.2, exp: 1.02, sat: 1.1, con: 1.06 },
};

// ---------- Texturen ----------
function cv(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rx = 1, ry = 1, srgb = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
const rgb = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
const memo = {}; const once = (k, f) => memo[k] || (memo[k] = f());

// entrindeter, verwitterter Stamm: Maserung entlang v (Länge), Risse, dunklere Flecken
const logTex = (seed = 1) => once('log' + seed, () => { const [c, x] = cv(512); const r = rng(seed); x.fillStyle = '#86684a'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) { const px = r() * 512, w = 6 + r() * 30; const g0 = r(); x.fillStyle = g0 < 0.3 ? rgb(150, 140, 126, 0.3) : rgb(112 + r() * 46, 84 + r() * 30, 54 + r() * 22, 0.35); x.fillRect(px, 0, w, 512); }
  for (let i = 0; i < 260; i++) { x.strokeStyle = rgb(60, 36, 18, 0.12 + r() * 0.2); x.lineWidth = 0.8 + r() * 2.2; const px = r() * 512; x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + r() * 14 - 7, 170, px + r() * 14 - 7, 340, px + r() * 8 - 4, 512); x.stroke(); }
  for (let i = 0; i < 24; i++) { x.strokeStyle = rgb(40, 24, 12, 0.5); x.lineWidth = 1.5 + r() * 2; const px = r() * 512, py = r() * 512, l = 30 + r() * 90; x.beginPath(); x.moveTo(px, py); x.lineTo(px + r() * 4 - 2, py + l); x.stroke(); }
  for (let i = 0; i < 10; i++) { const px = r() * 512, py = r() * 512; const g = x.createRadialGradient(px, py, 1, px, py, 9 + r() * 6); g.addColorStop(0, 'rgba(50,28,12,0.85)'); g.addColorStop(0.5, 'rgba(90,56,28,0.5)'); g.addColorStop(1, 'rgba(90,56,28,0)'); x.fillStyle = g; x.fillRect(px - 16, py - 16, 32, 32); }   // Äste
  for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,240,210,0.05)'; x.fillRect(r() * 512, r() * 512, 2, 2); }
  return ctex(c, 1, 1); });
const endTex = () => once('end', () => { const [c, x] = cv(256); const r = rng(4); x.fillStyle = '#c09a6c'; x.fillRect(0, 0, 256, 256);
  for (let k = 26; k > 0; k--) { x.strokeStyle = rgb(120 - k, 76, 38, 0.35 + r() * 0.2); x.lineWidth = 1.5 + r() * 2; x.beginPath(); x.ellipse(128 + r() * 4, 128 + r() * 4, k * 4.8, k * 4.6, 0, 0, 7); x.stroke(); }
  x.strokeStyle = 'rgba(60,36,16,0.7)'; x.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = r() * 7; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); x.stroke(); }
  const g = x.createRadialGradient(128, 128, 100, 128, 128, 128); g.addColorStop(0, 'rgba(70,44,22,0)'); g.addColorStop(1, 'rgba(70,44,22,1)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return ctex(c); });
const barkTex = (col = '#5a4030', seed = 3) => once('bark' + col + seed, () => { const [c, x] = cv(256, 512); const r = rng(seed); x.fillStyle = col; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 90; i++) { x.strokeStyle = rgb(20, 12, 6, 0.25 + r() * 0.35); x.lineWidth = 2 + r() * 5; const px = r() * 256; x.beginPath(); x.moveTo(px, 0); for (let y = 0; y <= 512; y += 32) x.lineTo(px + Math.sin(y * 0.05 + i) * 6 + r() * 4, y); x.stroke(); }
  for (let i = 0; i < 4000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.06)'; x.fillRect(r() * 256, r() * 512, 2, 3); } return ctex(c, 2, 3); });
const birkeTex = () => once('birke', () => { const [c, x] = cv(256, 512); const r = rng(8); x.fillStyle = '#ece8de'; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 60; i++) { x.fillStyle = rgb(30, 28, 26, 0.6 + r() * 0.35); const y = r() * 512, w = 10 + r() * 70, h = 2 + r() * 6; x.beginPath(); x.ellipse(r() * 256, y, w / 2, h / 2, 0, 0, 7); x.fill(); }
  for (let i = 0; i < 3000; i++) { x.fillStyle = 'rgba(80,70,60,0.08)'; x.fillRect(r() * 256, r() * 512, 3, 1); } return ctex(c, 1, 2); });
const shingleTex = () => once('shingle', () => { const [c, x] = cv(512); const r = rng(12); x.fillStyle = '#3e3428'; x.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 12; j++) { let px = -(j % 2) * 20; while (px < 512) { const w = 28 + r() * 26; const v = 0.75 + r() * 0.4; const gg = x.createLinearGradient(0, j * 43, 0, j * 43 + 43); gg.addColorStop(0, rgb(98 * v, 82 * v, 62 * v)); gg.addColorStop(1, rgb(70 * v, 58 * v, 44 * v)); x.fillStyle = gg; x.fillRect(px + 1, j * 43, w - 2, 41);
      for (let k = 0; k < 4; k++) { x.strokeStyle = 'rgba(30,22,14,0.25)'; x.lineWidth = 1; const lx = px + r() * w; x.beginPath(); x.moveTo(lx, j * 43); x.lineTo(lx + r() * 3, j * 43 + 41); x.stroke(); }
      x.fillStyle = 'rgba(20,14,8,0.55)'; x.fillRect(px + 1, j * 43 + 39, w - 2, 3); px += w; } }
  for (let i = 0; i < 26; i++) { const px = r() * 512, py = r() * 512, rr = 14 + r() * 40; const g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, 'rgba(96,120,52,0.75)'); g.addColorStop(1, 'rgba(96,120,52,0)'); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); }   // Moos
  for (let i = 0; i < 8000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.04)'; x.fillRect(r() * 512, r() * 512, 2, 2); } return ctex(c, 3, 2); });
const boardTex = (col = 0x8a6440, seed = 5) => once('board' + col + seed, () => { const [c, x] = cv(512); const r = rng(seed); const C = new THREE.Color(col); x.fillStyle = '#' + C.getHexString(); x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { const v = 0.8 + r() * 0.35; x.fillStyle = rgb(C.r * 255 * v, C.g * 255 * v, C.b * 255 * v); x.fillRect(i * 64, 0, 62, 512);
    for (let k = 0; k < 16; k++) { x.strokeStyle = rgb(40, 24, 12, 0.08 + r() * 0.1); x.lineWidth = 1 + r() * 1.5; const px = i * 64 + r() * 60; x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + r() * 6 - 3, 170, px + r() * 6 - 3, 340, px + r() * 4 - 2, 512); x.stroke(); }
    if (r() < 0.6) { const py = r() * 480; x.fillStyle = 'rgba(50,30,14,0.6)'; x.beginPath(); x.ellipse(i * 64 + 20 + r() * 24, py, 5, 8, 0, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(20,12,6,0.6)'; x.fillRect(i * 64 + 62, 0, 2, 512); }
  for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.04)'; x.fillRect(r() * 512, r() * 512, 2, 2); } return ctex(c); });
const stoneTex = () => once('stone', () => { const [c, x] = cv(256); const r = rng(21); x.fillStyle = '#8a8680'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { const px = r() * 256, py = r() * 256, rr = 10 + r() * 30; const g = x.createRadialGradient(px, py, 0, px, py, rr); const v = r() < 0.5 ? '40,38,34' : '200,196,186'; g.addColorStop(0, `rgba(${v},0.25)`); g.addColorStop(1, `rgba(${v},0)`); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
  for (let i = 0; i < 12; i++) { const px = r() * 256, py = r() * 256, rr = 8 + r() * 20; const g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, 'rgba(90,120,50,0.5)'); g.addColorStop(1, 'rgba(90,120,50,0)'); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
  for (let i = 0; i < 6000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.08)'; x.fillRect(r() * 256, r() * 256, 1.5, 1.5); } return ctex(c); });
const furTex = (col = '#6a4a30', seed = 2) => once('fur' + col + seed, () => { const [c, x] = cv(256); const r = rng(seed); x.fillStyle = col; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) { x.strokeStyle = r() < 0.5 ? 'rgba(0,0,0,0.18)' : 'rgba(255,230,190,0.12)'; x.lineWidth = 1.2; const px = r() * 256, py = r() * 256, a = 1.3 + r() * 0.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * 7, py + Math.sin(a) * 7); x.stroke(); } return ctex(c); });
const wattleTex = () => once('wattle', () => { const [c, x] = cv(512, 256); const r = rng(31); x.fillStyle = '#3a2a1a'; x.fillRect(0, 0, 512, 256);
  for (let j = 0; j < 12; j++) { const y = j * 21 + 10; const ph = (j % 2) * Math.PI; x.lineCap = 'round';
    for (let p = 0; p < 2; p++) { x.strokeStyle = rgb(120 + r() * 40, 84 + r() * 30, 48 + r() * 20); x.lineWidth = 11 + r() * 3; x.beginPath(); for (let px = 0; px <= 512; px += 8) x.lineTo(px, y + Math.sin(px / 64 * Math.PI + ph) * 4 + p * 2); x.stroke(); }
    x.strokeStyle = 'rgba(30,18,8,0.4)'; x.lineWidth = 2; x.beginPath(); for (let px = 0; px <= 512; px += 8) x.lineTo(px, y + 5 + Math.sin(px / 64 * Math.PI + ph) * 4); x.stroke(); }
  for (let i = 0; i < 4000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.1)' : 'rgba(255,240,200,0.06)'; x.fillRect(r() * 512, r() * 256, 2, 2); } return ctex(c, 1, 1); });
const strawTex = () => once('straw', () => { const [c, x] = cv(256); const r = rng(41); x.fillStyle = '#c8a85a'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { x.strokeStyle = r() < 0.5 ? 'rgba(120,90,30,0.4)' : 'rgba(250,230,150,0.45)'; x.lineWidth = 1 + r(); const px = r() * 256, py = r() * 256, a = r() * 7, l = 6 + r() * 14; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); } return ctex(c, 2, 2); });
const sackTex = () => once('sack', () => { const [c, x] = cv(256); const r = rng(43); x.fillStyle = '#a08860'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 4) { x.fillStyle = 'rgba(60,44,24,0.25)'; x.fillRect(i, 0, 1.5, 256); x.fillRect(0, i, 256, 1.5); } for (let i = 0; i < 3000; i++) { x.fillStyle = 'rgba(0,0,0,0.08)'; x.fillRect(r() * 256, r() * 256, 2, 2); } return ctex(c, 2, 2); });

// Waldboden (kachelt, 4 m) – Nadeln, Moos, Erde
const floorTile = () => once('floor', () => { const [c, x] = cv(512); const r = rng(51); x.fillStyle = '#46502c'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) { const px = r() * 512, py = r() * 512, rr = 20 + r() * 70; const g = x.createRadialGradient(px, py, 0, px, py, rr); const k = r(); const col = k < 0.35 ? '92,72,44' : k < 0.7 ? '62,92,38' : '104,120,52'; g.addColorStop(0, `rgba(${col},0.55)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
  for (let i = 0; i < 5000; i++) { const px = r() * 512, py = r() * 512, a = r() * 7, l = 3 + r() * 6; x.strokeStyle = r() < 0.6 ? 'rgba(130,96,52,0.45)' : 'rgba(40,46,20,0.4)'; x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(200,220,140,0.06)'; x.fillRect(r() * 512, r() * 512, 2, 2); } return c; });

// ---------- Grund-Bausteine ----------
const wood = (seed = 1, col = 0xffffff) => new THREE.MeshStandardMaterial({ map: logTex(seed), color: col, roughness: 0.88 });
const endM = () => once('endM', () => new THREE.MeshStandardMaterial({ map: endTex(), roughness: 0.9 }));
/** liegender Stamm entlang der x-Achse (Mitte im Ursprung) */
function logX(len, r, seed = 1, col) { const g = new THREE.CylinderGeometry(r, r * 1.04, len, 14, 1); const m = new THREE.Mesh(g, [wood(seed, col), endM(), endM()]); m.rotation.z = Math.PI / 2; m.castShadow = m.receiveShadow = true; return m; }
function stick(a, b, r, mat, seg = 8) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const l = A.distanceTo(B); const c = mesh(new THREE.CylinderGeometry(r * 0.85, r, l, seg), mat); c.position.copy(A).add(B).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return c; }
function rock(r, rr, mat) { const g = new THREE.IcosahedronGeometry(r, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.78 + rr() * 0.36; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.7, p.getZ(i) * k); } g.computeVertexNormals(); return mesh(g, mat); }

// ---------- Bäume (instanziert) ----------
function firGeo(seed) { const r = rng(seed); const parts = []; const layers = 9;
  for (let k = 0; k < layers; k++) { const f = k / layers; const rad = 2.35 * (1 - f * 0.86) + 0.18, h = 2.2 - f * 0.9, y = 1.9 + f * 9.0; const g = new THREE.ConeGeometry(rad, h, 16, 3, true); const p = g.attributes.position; const ph = r() * 7, ph2 = r() * 7;
    const col = []; for (let i = 0; i < p.count; i++) { let px = p.getX(i), py = p.getY(i), pz = p.getZ(i); const t = (py + h / 2) / h; const a = Math.atan2(pz, px); const rim = t < 0.02;
      const jag = 1 + (Math.sin(a * 8 + ph) * 0.1 + Math.sin(a * 3 + ph2) * 0.08) * (1 - t); px *= jag; pz *= jag; if (rim) py -= 0.3 + Math.max(0, Math.sin(a * 8 + ph)) * 0.25; p.setXYZ(i, px, py + y, pz);
      const v = 0.5 + t * 0.32 + (1 - t) * Math.max(0, Math.sin(a * 8 + ph)) * 0.28 + (r() - 0.5) * 0.06; col.push(v * 0.92, v, v * 0.9); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.deleteAttribute('uv'); parts.push(g.toNonIndexed()); }
  const top = new THREE.ConeGeometry(0.3, 1.5, 8, 1, true); top.translate(0, 11.4, 0); const tc = []; for (let i = 0; i < top.attributes.position.count; i++) tc.push(0.85, 0.95, 0.8); top.setAttribute('color', new THREE.Float32BufferAttribute(tc, 3)); top.deleteAttribute('uv'); parts.push(top.toNonIndexed());
  const m = mergeGeometries(parts); m.computeVertexNormals(); return m; }
function birchCrown(seed) { const r = rng(seed); const parts = []; for (let i = 0; i < 12; i++) { const g = new THREE.IcosahedronGeometry(0.75 + r() * 0.6, 2); const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const j = 0.85 + r() * 0.3; p.setXYZ(k, p.getX(k) * j, p.getY(k) * j * 0.85, p.getZ(k) * j); }
    g.translate((r() - 0.5) * 2.6, 6.2 + r() * 3.4, (r() - 0.5) * 2.6); const col = []; for (let k = 0; k < p.count; k++) { const v = 0.8 + r() * 0.35; col.push(v, v, v * 0.9); } g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.deleteAttribute('uv'); parts.push(g.toNonIndexed()); }
  const m = mergeGeometries(parts); m.computeVertexNormals(); return m; }

export function buildHuette(E, opt = {}) {
  const root = new THREE.Group(); root.name = 'huette'; E.scene.add(root); const add = (...o) => { o.forEach(k => root.add(k)); return o[0]; };
  const H = { root };
  const r = rng(opt.seed ?? 7);
  const FY = 0.42; H.FY = FY;   // Hüttenboden innen

  // ---------- Boden ----------
  const GS = 64, GP = 4096;   // Hof-Boden 84 × 84 m
  { const [c, x] = cv(GP); const tile = floorTile(); const per = GP / GS * 4; for (let i = 0; i < GS / 4 + 1; i++) for (let j = 0; j < GS / 4 + 1; j++) x.drawImage(tile, i * per, j * per, per, per);
    const W = (m) => (m + GS / 2) / GS * GP;   // Meter → Pixel
    // Hof: kurzes, helleres Gras innerhalb des Zauns (weiche Kante)
    for (let i = 0; i < 900; i++) { const px = -12 + r() * 24, pz = -11 + r() * 23; const rr = (0.8 + r() * 1.6) / GS * GP; const g = x.createRadialGradient(W(px), W(pz), 0, W(px), W(pz), rr); const col = r() < 0.5 ? '78,110,46' : '96,124,52'; g.addColorStop(0, `rgba(${col},0.55)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(W(px) - rr, W(pz) - rr, rr * 2, rr * 2); }
    for (let i = 0; i < 90000; i++) { const px = -11.5 + r() * 23, pz = -10.5 + r() * 22; x.strokeStyle = r() < 0.5 ? 'rgba(50,90,24,0.35)' : 'rgba(170,200,100,0.3)'; x.lineWidth = 1; x.beginPath(); x.moveTo(W(px), W(pz)); x.lineTo(W(px) + r() * 2 - 1, W(pz) - 2 - r() * 3); x.stroke(); }
    // Trampelpfade (Erde)
    const path = (pts, w) => { x.lineCap = 'round'; x.lineJoin = 'round'; for (const [lw, col] of [[w * 1.5, 'rgba(110,86,52,0.35)'], [w, 'rgba(116,88,56,0.85)'], [w * 0.55, 'rgba(134,104,66,0.6)']]) { x.strokeStyle = col; x.lineWidth = lw / GS * GP; x.beginPath(); pts.forEach(([a, b], k) => k ? x.lineTo(W(a), W(b)) : x.moveTo(W(a), W(b))); x.stroke(); } };
    path([[0, 1.2], [0.3, 4], [-0.2, 7.5], [0, 11], [0.6, 14], [-0.4, 18], [0.8, 23], [2.4, 28], [1.5, 34], [-0.5, 40], [-1, 44]], 1.3);   // Veranda → Tor → Wald
    path([[-0.6, 2.2], [-2.4, 3.4], [-4.2, 4.4]], 0.8); path([[0.6, 2.2], [3, 3.2], [5.2, 4.8]], 0.7);
    path([[-1.0, 1.4], [-3.9, 1.35], [-4.4, -0.3], [-5.4, -0.9], [-6.9, -3.1], [-8.3, -5.9]], 0.7); path([[1.0, 1.4], [3.9, 1.35], [4.6, -0.3], [5.4, -0.8], [7.0, -3.6], [8.6, -6.6]], 0.7); path([[-4.8, 5], [-6.6, 7.2]], 0.6);
    // Feuerstelle: Asche + Erde
    { const g = x.createRadialGradient(W(-4.8), W(4.8), 0, W(-4.8), W(4.8), 2.4 / GS * GP); g.addColorStop(0, 'rgba(40,34,30,0.95)'); g.addColorStop(0.35, 'rgba(90,72,50,0.8)'); g.addColorStop(1, 'rgba(110,86,52,0)'); x.fillStyle = g; x.fillRect(W(-7.5), W(2), 6 / GS * GP, 6 / GS * GP); }
    // Gehege: zertrampelt + Stroh
    for (let i = 0; i < 400; i++) { const px = 4.2 + r() * 5.6, pz = 1.7 + r() * 6.6; const rr = (0.3 + r() * 0.8) / GS * GP; const g = x.createRadialGradient(W(px), W(pz), 0, W(px), W(pz), rr); const col = r() < 0.6 ? '118,92,58' : '200,170,96'; g.addColorStop(0, `rgba(${col},0.5)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(W(px) - rr, W(pz) - rr, rr * 2, rr * 2); }
    // Holzspäne am Hackklotz
    for (let i = 0; i < 260; i++) { const a = r() * 7, d = r() * 1.4; x.fillStyle = r() < 0.5 ? 'rgba(220,180,120,0.8)' : 'rgba(180,140,90,0.7)'; x.save(); x.translate(W(-2.8 + Math.cos(a) * d), W(2.0 + Math.sin(a) * d)); x.rotate(r() * 7); x.fillRect(-3, -1, 6, 2.5); x.restore(); }
    const t = ctex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 16;
    const g = mesh(new THREE.PlaneGeometry(GS, GS), new THREE.MeshStandardMaterial({ map: t, roughness: 0.97 })); g.rotation.x = -Math.PI / 2; g.castShadow = false; add(g);
    const outer = mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ map: ctex(floorTile(), 225, 225), roughness: 0.97 })); outer.rotation.x = -Math.PI / 2; outer.position.y = -0.02; outer.castShadow = false; add(outer); }

  // ---------- Blockhütte ----------
  const HW = 7, HD = 5.5, HZ = -3.5, LR = 0.16, LS = 0.3, NL = 9, Y0 = 0.38;
  const yTop = Y0 + NL * LS; H.HUETTE = { x0: -HW / 2, x1: HW / 2, z0: HZ - HD / 2, z1: HZ + HD / 2, yTop };
  const hut = new THREE.Group(); add(hut); H.hut = hut;
  // Löcher: [von, bis, yUnten, yOben] entlang der Wand
  const DOOR = [-0.55, 0.55, FY, FY + 2.0]; const WIN_F = [1.4, 2.6, 1.25, 2.25]; const WIN_FL = [-2.6, -1.4, 1.25, 2.25];
  const WIN_R = [-3.85, -2.85, 1.25, 2.2]; const WIN_L = [-3.0, -1.8, 1.25, 2.2];
  function wall(axis, fixed, a0, a1, odd, holes) { let s = 11;
    for (let k = 0; k < NL; k++) { const y = Y0 + k * LS + (odd ? LS / 2 : 0) + LR * 0.2; let segs = [[a0 - 0.38, a1 + 0.38]];
      for (const h of holes) if (y + LR * 0.6 > h[2] && y - LR * 0.6 < h[3]) segs = segs.flatMap(([s0, s1]) => { const out = []; if (h[0] > s0) out.push([s0, Math.min(s1, h[0])]); if (h[1] < s1) out.push([Math.max(s0, h[1]), s1]); return out; });
      for (const [s0, s1] of segs) { if (s1 - s0 < 0.05) continue; const lg = logX(s1 - s0, LR * (0.94 + ((s * 7 + k * 3) % 5) * 0.02), (s++ % 4) + 1); const m = (s0 + s1) / 2;
        if (axis === 'x') lg.position.set(m, y, fixed); else { lg.rotation.set(0, Math.PI / 2, Math.PI / 2); lg.position.set(fixed, y, m); } hut.add(lg);
        if (k > 0) { const c0 = Math.max(s0, a0 + 0.1), c1 = Math.min(s1, a1 - 0.1); if (c1 - c0 > 0.05) { const cy = y - LS / 2, cm = (c0 + c1) / 2; hut.add(axis === 'x' ? box(c1 - c0, LS * 0.42, LR * 1.15, chink, cm, cy, fixed) : box(LR * 1.15, LS * 0.42, c1 - c0, chink, fixed, cy, cm)); } } } } }
  const chink = M({ color: 0xb4a284, roughness: 1 });
  wall('x', HZ + HD / 2, -HW / 2, HW / 2, false, [DOOR, WIN_F, WIN_FL]);
  wall('x', HZ - HD / 2, -HW / 2, HW / 2, false, [[-0.6, 0.6, 1.25, 2.1]]);
  wall('z', HW / 2, HZ - HD / 2, HZ + HD / 2, true, [WIN_R]);
  wall('z', -HW / 2, HZ - HD / 2, HZ + HD / 2, true, [WIN_L]);
  // Fundament aus Feldsteinen
  { const sm = new THREE.MeshStandardMaterial({ map: stoneTex(), roughness: 0.9 }); const ring = (x0, x1, z0, z1) => { for (let x = x0; x <= x1; x += 0.42) { for (const z of [z0, z1]) { const s = rock(0.24 + r() * 0.06, r, sm); s.position.set(x + (r() - 0.5) * 0.08, 0.1, z + (r() - 0.5) * 0.06); s.rotation.y = r() * 7; hut.add(s); } }
      for (let z = z0 + 0.42; z < z1; z += 0.42) for (const x of [x0, x1]) { const s = rock(0.24 + r() * 0.06, r, sm); s.position.set(x + (r() - 0.5) * 0.06, 0.1, z); s.rotation.y = r() * 7; hut.add(s); } };
    ring(-HW / 2 - 0.1, HW / 2 + 0.1, HZ - HD / 2, HZ + HD / 2); }
  // Boden innen
  hut.add(box(HW - 0.2, 0.06, HD - 0.2, new THREE.MeshStandardMaterial({ map: boardTex(0x8a6440, 6), roughness: 0.8 }), 0, FY - 0.03, HZ));
  hut.add(box(HW - 0.1, FY - 0.1, HD - 0.1, M({ color: 0x3a2c1e }), 0, (FY - 0.1) / 2, HZ));
  // Giebel (senkrechte Bretter mit Deckleisten), Dach
  const RISE = 1.85, OVH = 0.55, RL = HW + 1.3; const run = HD / 2 + OVH; const ang = Math.atan2(RISE, HD / 2); const slab = Math.hypot(run, run * Math.tan(ang));
  { const gm = new THREE.MeshStandardMaterial({ map: boardTex(0x7a5636, 9), roughness: 0.85 });
    for (const sx of [HW / 2, -HW / 2]) { const sp = new THREE.Shape(); sp.moveTo(-HD / 2 - 0.1, 0); sp.lineTo(HD / 2 + 0.1, 0); sp.lineTo(0, RISE); sp.closePath();
      const g = new THREE.ExtrudeGeometry(sp, { depth: 0.08, bevelEnabled: false }); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2, uv.getY(i) / 2);
      const gb = mesh(g, gm); gb.rotation.y = Math.PI / 2; gb.position.set(sx - 0.04, yTop - 0.02, HZ); hut.add(gb);
      for (let zz = -HD / 2 + 0.3; zz < HD / 2; zz += 0.55) { const hh = RISE * (1 - Math.abs(zz) / (HD / 2 + 0.1)); if (hh > 0.1) hut.add(box(0.03, hh, 0.06, M({ color: 0x5a3e26 }), sx + (sx > 0 ? 0.06 : -0.06), yTop + hh / 2, HZ + zz)); } }
    const sh = shingleTex(); const under = new THREE.MeshStandardMaterial({ map: boardTex(0x8a6440, 7), roughness: 0.85 }); const side = M({ color: 0x4a3626 });
    for (const sgn of [1, -1]) { const t = sh.clone(); t.needsUpdate = true; t.repeat.set(RL / 1.6, slab / 1.2); const top = new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 });
      const g = new THREE.BoxGeometry(RL, 0.14, slab); const sl = new THREE.Mesh(g, [side, side, top, under, side, side]); sl.castShadow = sl.receiveShadow = true;
      sl.rotation.x = sgn * ang; const mz = HZ + sgn * (run / 2), my = yTop + RISE - (run / 2) * Math.tan(ang) + 0.1; sl.position.set(0, my, mz); hut.add(sl);
      // Traufbrett
      hut.add(box(RL, 0.18, 0.05, side, 0, yTop + RISE - run * Math.tan(ang) + 0.02, HZ + sgn * (run + 0.02))); }
    // First: halber Stamm
    const ridge = logX(RL + 0.1, 0.14, 2); ridge.position.set(0, yTop + RISE + 0.16, HZ); hut.add(ridge);
  }
  // Schornstein aus Feldsteinen (rechte Wand hinten)
  { const sm = new THREE.MeshStandardMaterial({ map: stoneTex(), roughness: 0.92 }); const cx = HW / 2 + 0.42, cz = HZ - 1.3; const top = yTop + RISE + 0.9;
    for (let y = 0.1; y < top; y += 0.2) { const w = y < yTop ? 0.95 : 0.62; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { if (i === 1 && j === 1) continue; const s = box(w / 3 * 1.05, 0.21, w / 3 * 1.05, sm, cx + (i - 1) * w / 3 + (r() - 0.5) * 0.03, y, cz + (j - 1) * w / 3 + (r() - 0.5) * 0.03, 0.035); s.rotation.y = (r() - 0.5) * 0.15; hut.add(s); } }
    hut.add(box(0.7, 0.08, 0.7, sm, cx, top + 0.04, cz, 0.02)); hut.add(box(0.34, 0.06, 0.34, M({ color: 0x141210 }), cx, top + 0.06, cz));
    // Rauch
    const sm2 = new THREE.MeshStandardMaterial({ color: 0xd8dcdc, roughness: 1, transparent: true, opacity: 0.32, depthWrite: false }); H.rauch = new THREE.Group(); hut.add(H.rauch);
    for (let i = 0; i < 9; i++) { const k = i / 9; const p = sphere(0.22 + k * 0.6, sm2, cx + k * 1.8 + Math.sin(i) * 0.15, top + 0.3 + k * 3.4, cz + k * 0.6, 12); p.castShadow = false; p.material = sm2.clone(); p.material.opacity = 0.34 * (1 - k * 0.8); H.rauch.add(p); } }
  // Tür (Bretter mit Z-Strebe), Rahmen
  { const fm = new THREE.MeshStandardMaterial({ map: logTex(3), roughness: 0.85 }); const zf = HZ + HD / 2;
    for (const xx of [DOOR[0] - 0.06, DOOR[1] + 0.06]) hut.add(box(0.14, DOOR[3] - FY + 0.12, 0.38, fm, xx, (FY + DOOR[3]) / 2 + 0.03, zf));
    hut.add(box(DOOR[1] - DOOR[0] + 0.3, 0.16, 0.4, fm, 0, DOOR[3] + 0.1, zf)); hut.add(box(DOOR[1] - DOOR[0] + 0.3, 0.1, 0.42, fm, 0, FY + 0.02, zf + 0.02));
    const door = new THREE.Group(); door.position.set(DOOR[0] + 0.01, FY + 0.03, zf + 0.09); hut.add(door); H.tuer = door; const dw = DOOR[1] - DOOR[0] - 0.02, dh = DOOR[3] - FY - 0.05;
    const dm = new THREE.MeshStandardMaterial({ map: boardTex(0x6a4a2c, 11), roughness: 0.85 }); door.add(box(dw, dh, 0.06, dm, dw / 2, dh / 2, 0));
    const brace = M({ color: 0x5a3c22 }); for (const yy of [0.25, dh - 0.25]) door.add(box(dw - 0.06, 0.12, 0.04, brace, dw / 2, yy, 0.05)); const diag = box(0.1, Math.hypot(dw - 0.15, dh - 0.5), 0.04, brace, dw / 2, dh / 2, 0.05); diag.rotation.z = Math.atan2(dw - 0.15, dh - 0.5); door.add(diag);
    const iron = M({ color: 0x2a2a2a, metalness: 0.6, roughness: 0.5 }); for (const yy of [0.3, dh - 0.3]) door.add(box(0.36, 0.05, 0.015, iron, 0.18, yy, 0.075)); door.add(stick([dw - 0.12, dh * 0.5 - 0.12, 0.08], [dw - 0.12, dh * 0.5 + 0.12, 0.08], 0.018, wood(2)));
    door.add(box(0.03, 0.08, 0.03, wood(2), dw - 0.12, dh * 0.5 - 0.1, 0.06), box(0.03, 0.08, 0.03, wood(2), dw - 0.12, dh * 0.5 + 0.1, 0.06));
    // Geweih über der Tür
    const gw = new THREE.Group(); gw.position.set(0, DOOR[3] + 0.16, zf + 0.2); gw.scale.setScalar(0.7); hut.add(gw); const bone = M({ color: 0xe8dcc4, roughness: 0.7 }); gw.add(box(0.2, 0.2, 0.05, wood(4), 0, 0, -0.03, 0.02));
    for (const s of [-1, 1]) { let p = [s * 0.06, 0.02, 0.02]; const pts = [[0.16, 0.12], [0.26, 0.28], [0.3, 0.46]]; for (const [dx, dy] of pts) { const q = [s * dx, dy, 0.03]; gw.add(stick(p, q, 0.022, bone, 6)); p = q; } gw.add(stick([s * 0.2, 0.17, 0.03], [s * 0.12, 0.33, 0.05], 0.014, bone, 6)); gw.add(stick([s * 0.27, 0.34, 0.03], [s * 0.4, 0.42, 0.04], 0.014, bone, 6)); } }
  // Fenster (Rahmen, Sprossen, schmutziges Glas, Läden)
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0x5a6a68, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.5, transmission: 0, depthWrite: false });
  function windowAt(cx, cy, cz, w, h, rotY) { const g = new THREE.Group(); g.position.set(cx, cy, cz); g.rotation.y = rotY; hut.add(g); const fm = new THREE.MeshStandardMaterial({ map: logTex(2), roughness: 0.85 });
    g.add(box(w + 0.2, 0.12, 0.4, fm, 0, -h / 2 - 0.04, 0.02), box(w + 0.2, 0.12, 0.38, fm, 0, h / 2 + 0.04, 0)); for (const s of [-1, 1]) g.add(box(0.1, h + 0.1, 0.38, fm, s * (w / 2 + 0.03), 0, 0));
    g.add(box(w + 0.3, 0.06, 0.18, fm, 0, -h / 2 - 0.1, 0.24));   // Fensterbrett
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassM); gl.position.z = 0.02; g.add(gl);
    const sp = M({ color: 0x4a3420 }); g.add(box(0.05, h, 0.05, sp, 0, 0, 0.03), box(w, 0.05, 0.05, sp, 0, 0, 0.03));
    // Schmutz/Spinnweben: Ecke
    const lm = new THREE.MeshStandardMaterial({ map: boardTex(0x5a6a3a, 13), roughness: 0.85 });
    for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(s * (w / 2 + 0.08), 0, 0.21); sh.rotation.y = -s * 0.22; g.add(sh); sh.add(box(w / 2 + 0.02, h + 0.06, 0.04, lm, s * (w / 4 + 0.01), 0, 0)); for (const yy of [-h / 3, h / 3]) sh.add(box(w / 2 - 0.04, 0.08, 0.025, M({ color: 0x4a5a2e }), s * (w / 4 + 0.01), yy, 0.03)); }
    return g; }
  const zf = HZ + HD / 2;
  windowAt((WIN_F[0] + WIN_F[1]) / 2, (WIN_F[2] + WIN_F[3]) / 2, zf, WIN_F[1] - WIN_F[0], WIN_F[3] - WIN_F[2], 0);
  windowAt((WIN_FL[0] + WIN_FL[1]) / 2, (WIN_FL[2] + WIN_FL[3]) / 2, zf, WIN_FL[1] - WIN_FL[0], WIN_FL[3] - WIN_FL[2], 0);
  windowAt(HW / 2, (WIN_R[2] + WIN_R[3]) / 2, (WIN_R[0] + WIN_R[1]) / 2, WIN_R[1] - WIN_R[0], WIN_R[3] - WIN_R[2], Math.PI / 2);
  windowAt(-HW / 2, (WIN_L[2] + WIN_L[3]) / 2, (WIN_L[0] + WIN_L[1]) / 2, WIN_L[1] - WIN_L[0], WIN_L[3] - WIN_L[2], -Math.PI / 2);
  windowAt(0, (1.25 + 2.1) / 2, HZ - HD / 2, 1.2, 0.85, Math.PI);

  // ---------- Veranda ----------
  { const vz0 = zf + 0.1, vz1 = zf + 1.85; const dm = new THREE.MeshStandardMaterial({ map: boardTex(0x8a6644, 15), roughness: 0.82 }); const t = dm.map.clone(); t.needsUpdate = true; t.repeat.set(1, 3.5); t.rotation = Math.PI / 2; dm.map = t;
    hut.add(box(HW + 0.6, 0.08, vz1 - vz0, dm, 0, FY - 0.02, (vz0 + vz1) / 2));
    for (const xx of [-HW / 2, -HW / 6, HW / 6, HW / 2]) { const p = logX(vz1 - vz0, 0.09, 4); p.rotation.set(0, Math.PI / 2, Math.PI / 2); p.position.set(xx, FY - 0.15, (vz0 + vz1) / 2); hut.add(p); }
    // Stufen
    for (let i = 0; i < 2; i++) hut.add(box(1.6, 0.07, 0.34, dm, 0, FY - 0.16 - i * 0.14, vz1 + 0.15 + i * 0.32), box(1.5, FY - 0.18 - i * 0.14, 0.3, M({ color: 0x4a3622 }), 0, (FY - 0.18 - i * 0.14) / 2, vz1 + 0.15 + i * 0.32));
    // Pfosten + Balken + Pultdach
    const pE = 2.46, zS = zf + 0.3, pT = yTop + RISE - (zS - HZ) * Math.tan(ang) - 0.12; for (const xx of [-HW / 2 + 0.05, -1.15, 1.15, HW / 2 - 0.05]) { const p = logX(pE - FY, 0.085, 1); p.rotation.set(0, 0, 0); p.position.set(xx, (FY + pE) / 2, vz1 - 0.12); hut.add(p); }
    const beam = logX(HW + 0.5, 0.1, 2); beam.position.set(0, pE + 0.04, vz1 - 0.12); hut.add(beam);
    const dz = vz1 + 0.3 - zS, a2 = Math.atan2(pT - pE - 0.1, dz); const t2 = shingleTex().clone(); t2.needsUpdate = true; t2.repeat.set((HW + 0.8) / 1.6, Math.hypot(dz, pT - pE) / 1.2);
    const side = M({ color: 0x4a3626 }); const pr = new THREE.Mesh(new THREE.BoxGeometry(HW + 0.8, 0.12, Math.hypot(dz, pT - pE) + 0.1), [side, side, new THREE.MeshStandardMaterial({ map: t2, roughness: 0.92 }), new THREE.MeshStandardMaterial({ map: boardTex(0x8a6440, 7) }), side, side]);
    pr.castShadow = pr.receiveShadow = true; pr.rotation.x = a2; pr.position.set(0, (pT + pE + 0.1) / 2, zS + dz / 2); hut.add(pr);
    // Geländer seitlich
    const rm = wood(3); for (const s of [-1, 1]) { hut.add(stick([s * (HW / 2 + 0.05), FY + 0.95, vz0], [s * (HW / 2 + 0.05), FY + 0.95, vz1 - 0.12], 0.045, rm)); hut.add(stick([s * (HW / 2 + 0.05), FY + 0.5, vz0], [s * (HW / 2 + 0.05), FY + 0.5, vz1 - 0.12], 0.04, rm)); }
    for (const s of [-1, 1]) { hut.add(stick([s * 1.15, FY + 0.95, vz1 - 0.12], [s * (HW / 2 - 0.05), FY + 0.95, vz1 - 0.12], 0.045, rm)); for (let xx = 1.45; xx < HW / 2 - 0.1; xx += 0.36) hut.add(stick([s * xx, FY + 0.05, vz1 - 0.12], [s * xx, FY + 0.95, vz1 - 0.12], 0.028, rm, 6)); }
    // Schaukelstuhl aus Ästen + Fell, Laterne, Stiefel
    const st = new THREE.Group(); st.position.set(-2.3, FY, zf + 0.9); st.rotation.y = 0.35; hut.add(st); const sm = wood(4);
    for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.03, 6, 20, 1.3), sm); k.rotation.set(0, Math.PI / 2, Math.PI + 0.9); k.position.set(s * 0.25, 0.56, 0.05); k.castShadow = true; st.add(k);
      st.add(stick([s * 0.25, 0.08, 0.25], [s * 0.25, 0.45, 0.22], 0.025, sm), stick([s * 0.25, 0.08, -0.2], [s * 0.25, 1.0, -0.3], 0.028, sm), stick([s * 0.25, 0.65, 0.25], [s * 0.25, 0.65, -0.22], 0.025, sm)); }
    st.add(box(0.5, 0.05, 0.45, sm, 0, 0.45, 0.02)); for (let i = 0; i < 4; i++) st.add(stick([-0.25, 0.6 + i * 0.12, -0.24 - i * 0.017], [0.25, 0.6 + i * 0.12, -0.24 - i * 0.017], 0.02, sm, 6));
    const fell = box(0.48, 0.04, 0.7, new THREE.MeshStandardMaterial({ map: furTex('#8a6a48', 4), roughness: 1 }), 0, 0.5, -0.05, 0.02); fell.rotation.x = -0.3; st.add(fell);
    const lat = lantern(); lat.position.set(1.15, pE - 0.05, vz1 - 0.12); hut.add(lat); H.laterne = lat;
    const boots = new THREE.Group(); boots.position.set(0.9, FY, zf + 0.35); hut.add(boots); for (const s of [-1, 1]) { const b = new THREE.Group(); b.position.x = s * 0.12; b.rotation.y = s * 0.2; boots.add(b); const lm = M({ color: 0x3a2a1a, roughness: 0.75 }); b.add(box(0.12, 0.3, 0.14, lm, 0, 0.17, 0, 0.04), box(0.13, 0.08, 0.3, lm, 0, 0.04, 0.08, 0.04)); } }

  // ---------- Innenraum ----------
  { const iz = HZ; const IN = new THREE.Group(); hut.add(IN); H.innen = IN;
    // Ofen (Steinherd an der rechten Wand, hinten) mit Glut
    const sm = new THREE.MeshStandardMaterial({ map: stoneTex(), roughness: 0.92 }); IN.add(box(1.0, 1.0, 1.0, sm, HW / 2 - 0.7, FY + 0.5, HZ - 1.3, 0.05)); IN.add(box(0.6, 0.4, 0.2, M({ color: 0x120e0c }), HW / 2 - 1.15, FY + 0.38, HZ - 1.3).rotateY(Math.PI / 2));
    IN.add(box(0.4, 0.12, 0.4, new THREE.MeshStandardMaterial({ color: 0xff6a20, emissive: 0xff5010, emissiveIntensity: 1.4 }), HW / 2 - 0.75, FY + 0.25, HZ - 1.3));
    IN.add(box(1.1, 0.06, 1.1, M({ color: 0x2a2826, metalness: 0.5, roughness: 0.5 }), HW / 2 - 0.7, FY + 1.03, HZ - 1.3));
    const topf = cyl(0.17, 0.14, 0.2, M({ color: 0x1a1a1a, metalness: 0.6, roughness: 0.4 }), HW / 2 - 0.75, FY + 1.16, HZ - 1.2, 16); IN.add(topf);
    // Bett aus Ästen + Fellen (linke hintere Ecke)
    const bm = wood(2); const bx = -HW / 2 + 1.05, bz = HZ - HD / 2 + 1.1; for (const s of [-1, 1]) { const l = logX(2.0, 0.08, 1); l.rotation.set(0, Math.PI / 2, Math.PI / 2); l.position.set(bx + s * 0.55, FY + 0.32, bz + 0.3); IN.add(l); }
    IN.add(box(1.2, 0.16, 2.0, new THREE.MeshStandardMaterial({ map: strawTex(), roughness: 1 }), bx, FY + 0.4, bz + 0.3)); const f1 = box(1.25, 0.08, 1.6, new THREE.MeshStandardMaterial({ map: furTex('#7a5a3a', 6), roughness: 1 }), bx, FY + 0.52, bz + 0.5, 0.04); f1.rotation.y = 0.05; IN.add(f1);
    const f2 = box(0.9, 0.12, 0.6, new THREE.MeshStandardMaterial({ map: furTex('#a8a090', 7), roughness: 1 }), bx, FY + 0.58, bz - 0.4, 0.05); IN.add(f2);
    for (const s of [-1, 1]) for (const zz of [bz - 0.7, bz + 1.3]) IN.add(cyl(0.06, 0.07, 0.5, bm, bx + s * 0.55, FY + 0.25, zz, 8));
    // Tisch + Hocker aus Baumstümpfen
    const tm = new THREE.MeshStandardMaterial({ map: boardTex(0x8a6440, 17), roughness: 0.8 }); IN.add(box(1.4, 0.08, 0.8, tm, -1.4, FY + 0.76, HZ + 1.0)); for (const s of [-1, 1]) for (const t of [-1, 1]) IN.add(cyl(0.05, 0.06, 0.74, bm, -1.4 + s * 0.6, FY + 0.37, HZ + 1.0 + t * 0.3, 8));
    for (const [xx, zz] of [[-2.4, HZ + 1.0], [-1.4, HZ + 0.25]]) IN.add(stump(0.2, 0.46, xx, FY, zz));
    IN.add(cyl(0.05, 0.04, 0.1, M({ color: 0xa87a4a }), -1.2, FY + 0.85, HZ + 1.05, 10)); IN.add(box(0.26, 0.03, 0.18, wood(3), -1.6, FY + 0.81, HZ + 0.95, 0.01));
    // Regal mit Gläsern, Kräutern, Fellen an der Wand
    const shelf = (y) => IN.add(box(1.6, 0.05, 0.3, tm, 0.4, FY + y, HZ - HD / 2 + 0.32)); shelf(1.1); shelf(1.6);
    const jars = [0xd8a040, 0x8a3a2a, 0xe8e0c8, 0x5a7a3a, 0x3a2a1a]; for (let i = 0; i < 9; i++) { const y = i < 5 ? 1.13 : 1.63; IN.add(cyl(0.06, 0.06, 0.14 + r() * 0.06, new THREE.MeshStandardMaterial({ color: jars[i % 5], roughness: 0.3, transparent: true, opacity: 0.85 }), -0.25 + (i % 5) * 0.3, FY + y + 0.09, HZ - HD / 2 + 0.32, 12)); }
    for (let i = 0; i < 4; i++) { const k = new THREE.Group(); k.position.set(1.6 + i * 0.22, FY + 2.15, HZ - HD / 2 + 0.3); IN.add(k); for (let j = 0; j < 6; j++) k.add(stick([0, 0, 0], [(r() - 0.5) * 0.12, -0.35, (r() - 0.5) * 0.08], 0.008, M({ color: 0x6a8a3a }), 4)); }
    const wf = box(1.0, 1.3, 0.04, new THREE.MeshStandardMaterial({ map: furTex('#6a4a2a', 8), roughness: 1 }), -HW / 2 + 0.22, FY + 1.6, HZ + 1.2, 0.05); wf.rotation.y = Math.PI / 2; IN.add(wf);
    // Werkzeug an der Wand, Felle auf dem Boden
    const fl = box(1.6, 0.03, 1.1, new THREE.MeshStandardMaterial({ map: furTex('#8a6844', 9), roughness: 1 }), 0.2, FY + 0.02, HZ + 0.2, 0.02); fl.rotation.y = 0.2; IN.add(fl);
    // Lichtquelle innen (Glut + Fenster) – nur aktiv, wenn innen gefilmt wird
    const pl = new THREE.PointLight(0xffa860, 0, 6, 1.6); pl.position.set(HW / 2 - 1.1, FY + 0.7, HZ - 1.3); IN.add(pl); H.ofenLicht = pl;
    const pl2 = new THREE.PointLight(0xfff0d8, 0, 9, 1.4); pl2.position.set(0, FY + 2.3, HZ + 0.4); IN.add(pl2); H.innenLicht = pl2;
    H.setInnen = (on) => { pl.intensity = on ? 2.2 : 0.6; pl2.intensity = on ? 3.0 : 0; }; H.setInnen(false);
    H.INNEN = { bett: new THREE.Vector3(bx, FY + 0.6, bz + 0.4), tisch: new THREE.Vector3(-1.4, FY + 0.8, HZ + 1.0), ofen: new THREE.Vector3(HW / 2 - 0.7, FY + 1.05, HZ - 1.3), tuer: new THREE.Vector3(0, FY, zf - 0.4) }; }

  // ---------- Neben der Hütte: Holzstapel, Regentonne, Werkbank ----------
  { // Holzstapel links unter eigenem Vordach
    const sx = -HW / 2 - 0.75; const lm = new THREE.MeshStandardMaterial({ map: barkTex('#5a4232', 5), roughness: 0.95 });
    for (let row = 0; row < 6; row++) for (let i = 0; i < 12; i++) { const rr = 0.09 + r() * 0.03; const g = new THREE.CylinderGeometry(rr, rr, 0.62, 7, 1, false, 0, r() < 0.5 ? Math.PI * 2 : Math.PI);
      const m = new THREE.Mesh(g, [lm, endM(), endM()]); m.castShadow = m.receiveShadow = true; m.rotation.set(0, (r() - 0.5) * 0.15, Math.PI / 2); m.rotation.x = r() * 7; m.position.set(sx + (r() - 0.5) * 0.06, 0.12 + row * 0.19, HZ - 2.2 + i * 0.37 + (row % 2) * 0.18); hut.add(m); }
    for (const zz of [HZ - 2.4, HZ + 2.3]) hut.add(stick([sx - 0.5, 0, zz], [sx - 0.5, 1.6, zz], 0.06, wood(1)));
    const t3 = shingleTex().clone(); t3.needsUpdate = true; t3.repeat.set(3, 0.8); const vd = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 5.0), [M({ color: 0x4a3626 }), M({ color: 0x4a3626 }), new THREE.MeshStandardMaterial({ map: t3 }), M({ color: 0x6a4a30 }), M({ color: 0x4a3626 }), M({ color: 0x4a3626 })]);
    vd.castShadow = vd.receiveShadow = true; vd.rotation.z = -0.32; vd.position.set(sx - 0.05, 1.8, HZ); hut.add(vd); H.HOLZ = new THREE.Vector3(sx, 0, HZ);
    // Regentonne mit Dachrinne (vorne rechts)
    const tonne = barrel(); tonne.position.set(HW / 2 + 0.45, 0, HZ - HD / 2 + 0.25); hut.add(tonne); const zr = HZ - run - 0.08; const rin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, RL - 0.4, 10, 1, true, 0, Math.PI), M({ color: 0x6a4a30, side: THREE.DoubleSide }));
    rin.rotation.set(0, 0, Math.PI / 2); rin.rotation.x = Math.PI; rin.position.set(0.2, yTop + RISE - run * Math.tan(ang) - 0.06, zr); hut.add(rin); hut.add(stick([HW / 2 + 0.45, yTop + RISE - run * Math.tan(ang) - 0.06, zr], [HW / 2 + 0.45, 1.3, zr], 0.04, M({ color: 0x6a4a30 })), stick([HW / 2 + 0.45, 1.3, zr], [HW / 2 + 0.45, 0.95, HZ - HD / 2 + 0.25], 0.04, M({ color: 0x6a4a30 })));
    // Werkbank rechts an der Hütte mit Schnitzereien
    const wb = new THREE.Group(); wb.position.set(HW / 2 + 0.6, 0, HZ + 1.7); wb.rotation.y = Math.PI / 2; hut.add(wb); H.werkbank = wb; H.WERKBANK = new THREE.Vector3(HW / 2 + 0.6, 0.95, HZ + 1.7);
    const tm = new THREE.MeshStandardMaterial({ map: boardTex(0x9a7048, 19), roughness: 0.8 }); wb.add(box(1.8, 0.1, 0.7, tm, 0, 0.9, 0)); for (const s of [-1, 1]) for (const t of [-1, 1]) wb.add(box(0.1, 0.88, 0.1, wood(1), s * 0.8, 0.44, t * 0.27)); wb.add(box(1.6, 0.05, 0.6, tm, 0, 0.25, 0));
    const fig = (x, z, s = 1) => { const f = carvedRaccoon(); f.position.set(x, 0.95, z); f.scale.setScalar(s); f.rotation.y = 0.4 + r(); wb.add(f); }; fig(-0.5, 0.1, 1); fig(-0.25, -0.12, 0.8); fig(0.3, 0.15, 1.1);
    wb.add(stick([0.5, 0.96, -0.1], [0.75, 0.96, -0.05], 0.012, M({ color: 0x9a9a9a, metalness: 0.8, roughness: 0.3 }), 6)); wb.add(box(0.12, 0.04, 0.04, wood(3), 0.43, 0.96, -0.11));   // Schnitzmesser
    for (let i = 0; i < 40; i++) { const s = box(0.04, 0.005, 0.015, M({ color: 0xe0b880 }), (r() - 0.5) * 1.4, 0.955, (r() - 0.5) * 0.5); s.rotation.y = r() * 7; wb.add(s); }
    // Säge + Bogen an der Wand
    const saw = new THREE.Group(); saw.position.set(0.35, 1.45, -0.44); wb.add(saw); saw.add(box(0.7, 0.14, 0.01, M({ color: 0xb8b8b8, metalness: 0.8, roughness: 0.35 }), 0, 0, 0), box(0.16, 0.12, 0.04, wood(2), 0.42, 0.02, 0)); }

  // ---------- Hackklotz mit Axt ----------
  { const hk = stump(0.34, 0.5, -2.8, 0, 2.0); add(hk); H.HACKKLOTZ = new THREE.Vector3(-2.8, 0.5, 2.0);
    const axt = axe(); axt.position.set(-2.72, 0.53, 2.05); axt.rotation.set(0.15, 0.5, -0.5); add(axt); H.axt = axt;
    for (let i = 0; i < 5; i++) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.45, 7, 1, false, 0, Math.PI), [new THREE.MeshStandardMaterial({ map: barkTex('#5a4232', 5) }), endM(), endM()]); h.castShadow = true; h.position.set(-2.8 + (r() - 0.5) * 1.4, 0.08, 2.0 + (r() - 0.5) * 1.0 + 0.7); h.rotation.set(Math.PI / 2, r() * 7, 0); h.rotation.z = r() * 7; add(h); } }

  // ---------- Feuerstelle ----------
  { const fx = -4.8, fz = 4.8; H.FEUER = new THREE.Vector3(fx, 0, fz); const sm = new THREE.MeshStandardMaterial({ map: stoneTex(), roughness: 0.9 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const s = rock(0.16 + r() * 0.05, r, sm); s.position.set(fx + Math.cos(a) * 0.72, 0.08, fz + Math.sin(a) * 0.72); s.rotation.y = r() * 7; add(s); }
    const char = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.95 }); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; add(stick([fx + Math.cos(a) * 0.45, 0.05, fz + Math.sin(a) * 0.45], [fx + Math.cos(a) * 0.05, 0.3, fz + Math.sin(a) * 0.05], 0.05, char, 7)); }
    const glut = sphere(0.24, new THREE.MeshStandardMaterial({ color: 0x3a1a0c, emissive: 0xff5a10, emissiveIntensity: 0.9, roughness: 0.9 }), fx, 0.02, fz, 14); glut.scale.y = 0.25; add(glut); H.glut = glut;
    const fl = new THREE.Group(); fl.position.set(fx, 0.08, fz); add(fl); H.flammen = fl; const flm = (c, k) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, transparent: true, opacity: 0.85, depthWrite: false });
    for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.1 + r() * 0.06, 0.4 + r() * 0.35, 8), flm(i % 2 ? 0xffb030 : 0xff6a18, 2.2)); f.position.set((r() - 0.5) * 0.25, 0.22, (r() - 0.5) * 0.25); fl.add(f); }
    fl.visible = false; const fp = new THREE.PointLight(0xff9040, 0, 8, 1.5); fp.position.set(fx, 0.6, fz); add(fp); H.setFeuer = (on) => { fl.visible = on; fp.intensity = on ? 4 : 0; };
    // Dreibein mit Topf
    const tm = wood(4); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; add(stick([fx + Math.cos(a) * 0.75, 0, fz + Math.sin(a) * 0.75], [fx, 1.45, fz], 0.035, tm, 6)); }
    add(stick([fx, 1.42, fz], [fx, 0.75, fz], 0.006, M({ color: 0x2a2a2a, metalness: 0.7 }), 4)); const pot = cyl(0.2, 0.16, 0.26, M({ color: 0x1c1c1c, metalness: 0.6, roughness: 0.45 }), fx, 0.62, fz, 18); add(pot); const bail = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.008, 4, 20, Math.PI), M({ color: 0x2a2a2a, metalness: 0.7 })); bail.position.set(fx, 0.75, fz); add(bail);
    // Sitze: drei Stümpfe + Bank aus halbem Stamm
    for (const [a, d] of [[2.4, 1.7], [3.6, 1.75], [0.3, 1.8]]) add(stump(0.22 + r() * 0.04, 0.42, fx + Math.cos(a) * d, 0, fz + Math.sin(a) * d));
    const bank = logX(2.0, 0.16, 2); bank.position.set(fx + 0.9, 0.42, fz - 1.6); bank.rotation.y = 0.6; add(bank);
    for (const s of [-0.7, 0.7]) { const b = new THREE.Vector3(fx + 0.9 + Math.cos(0.6) * s, 0, fz - 1.6 - Math.sin(0.6) * s); add(stump(0.14, 0.24, b.x, 0, b.z)); } }

  // ---------- Zaun rundherum ----------
  const FX0 = -11, FX1 = 11, FZ0 = -10, FZ1 = 11; H.ZAUN = { x0: FX0, x1: FX1, z0: FZ0, z1: FZ1 };
  { const pm = new THREE.MeshStandardMaterial({ map: barkTex('#6a5040', 9), roughness: 0.92 }); const rm = new THREE.MeshStandardMaterial({ map: logTex(3), color: 0xc8c0b4, roughness: 0.9 });
    const post = (x, z, h = 1.25) => { const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.set((r() - 0.5) * 0.05, r() * 7, (r() - 0.5) * 0.05); add(p); p.add(cyl(0.07, 0.08, h, pm, 0, h / 2, 0, 9)); p.add(mesh(new THREE.ConeGeometry(0.07, 0.12, 9), pm)).children.at(-1).position.y = h + 0.06; return p; };
    const rail = (a, b) => { for (const y of [0.48, 0.98]) { const sag = 0.025 + r() * 0.02; const A = [a[0], y + (r() - 0.5) * 0.04, a[1]], B = [b[0], y + (r() - 0.5) * 0.04, b[1]]; const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - sag, (A[2] + B[2]) / 2];
        add(stick(A, m, 0.045, rm, 8)); add(stick(m, B, 0.045, rm, 8)); } };
    const side = (a, b, gate) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.round(L / 2.0); let prev = null;
      for (let i = 0; i <= n; i++) { const k = i / n; const p = [a[0] + (b[0] - a[0]) * k + (r() - 0.5) * 0.06, a[1] + (b[1] - a[1]) * k + (r() - 0.5) * 0.06];
        if (gate && Math.abs(p[0]) < 0.95) { prev = null; continue; } post(p[0], p[1]); if (prev) rail(prev, p); prev = p; } return prev; };
    side([FX0, FZ0], [FX1, FZ0]); side([FX1, FZ0], [FX1, FZ1]); side([FX0, FZ0], [FX0, FZ1]);
    // vorne mit Tor
    const nL = 5; let prev = null; for (let i = 0; i <= nL; i++) { const x = FX0 + (-0.95 - FX0) * i / nL; const p = [x, FZ1 + (r() - 0.5) * 0.05]; post(p[0], p[1]); if (prev) rail(prev, p); prev = p; }
    prev = null; for (let i = 0; i <= nL; i++) { const x = 0.95 + (FX1 - 0.95) * i / nL; const p = [x, FZ1 + (r() - 0.5) * 0.05]; post(p[0], p[1]); if (prev) rail(prev, p); prev = p; }
    for (const s of [-1, 1]) { const p = post(s * 0.98, FZ1, 1.75); p.rotation.set(0, 0, 0); }
    add(stick([-1.05, 1.82, FZ1], [1.05, 1.82, FZ1], 0.07, wood(2)));   // Querbalken über dem Tor
    const tor = new THREE.Group(); tor.position.set(-0.9, 0, FZ1); tor.rotation.y = -0.55; add(tor); H.tor = tor; const gm = wood(3);
    for (const x of [0.06, 1.74]) tor.add(stick([x, 0.12, 0], [x, 1.15, 0], 0.045, gm)); for (const y of [0.25, 0.7, 1.12]) tor.add(stick([0.03, y, 0], [1.77, y, 0], 0.04, gm)); tor.add(stick([0.08, 0.25, 0], [1.72, 1.12, 0], 0.035, gm));
    // Schild am Tor
    const sc = document.createElement('canvas'); sc.width = 512; sc.height = 192; const sx = sc.getContext('2d'); const bt = boardTex(0x8a6440, 21).image; sx.drawImage(bt, 0, 0, 512, 192);
    sx.fillStyle = 'rgba(40,22,10,0.92)'; sx.font = 'bold 92px Poppins'; sx.textAlign = 'center'; sx.textBaseline = 'middle'; sx.fillText('PRIVAT!', 256, 100); sx.strokeStyle = 'rgba(40,22,10,0.6)'; sx.lineWidth = 6; sx.strokeRect(14, 14, 484, 164);
    const st = ctex(sc); const schild = box(0.9, 0.34, 0.04, [M({ color: 0x6a4a30 }), M({ color: 0x6a4a30 }), M({ color: 0x6a4a30 }), M({ color: 0x6a4a30 }), new THREE.MeshStandardMaterial({ map: st, roughness: 0.85 }), M({ color: 0x6a4a30 })], 0, 0, 0);
    schild.position.set(-2.3, 1.05, FZ1 + 0.08); schild.rotation.z = 0.06; add(schild); }

  // ---------- Gehege mit Stall, Hühnerstall, Ziege, Hühnern ----------
  { const GX0 = 4.0, GX1 = 10.0, GZ0 = 1.5, GZ1 = 8.5; H.GEHEGE = { x0: GX0, x1: GX1, z0: GZ0, z1: GZ1 };
    const wm = new THREE.MeshStandardMaterial({ map: wattleTex(), roughness: 0.95 }); const pm = new THREE.MeshStandardMaterial({ map: barkTex('#5a4434', 11), roughness: 0.95 });
    const panel = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.max(1, Math.round(L / 1.5));
      for (let i = 0; i < n; i++) { const k0 = i / n, k1 = (i + 1) / n; const p0 = [a[0] + (b[0] - a[0]) * k0, a[1] + (b[1] - a[1]) * k0], p1 = [a[0] + (b[0] - a[0]) * k1, a[1] + (b[1] - a[1]) * k1]; const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
        const t = wm.map.clone(); t.needsUpdate = true; t.repeat.set(l / 1.5, 1); const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); const pnl = box(l, 0.85, 0.07, m, (p0[0] + p1[0]) / 2, 0.5, (p0[1] + p1[1]) / 2); pnl.rotation.y = -Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); add(pnl);
        add(cyl(0.045, 0.05, 1.05, pm, p0[0], 0.52, p0[1], 7)); } add(cyl(0.045, 0.05, 1.05, pm, b[0], 0.52, b[1], 7)); };
    panel([GX0, GZ0], [GX1, GZ0]); panel([GX1, GZ0], [GX1, GZ1]); panel([GX1, GZ1], [GX0, GZ1]); panel([GX0, GZ1], [GX0, 5.6]); panel([GX0, 4.4], [GX0, GZ0]);
    const gt = new THREE.Group(); gt.position.set(GX0, 0, 4.4); gt.rotation.y = 0.9; add(gt); for (const y of [0.25, 0.55, 0.85]) gt.add(stick([0, y, 0.05], [0, y, 1.15], 0.03, wood(3))); gt.add(stick([0, 0.2, 0.1], [0, 0.9, 1.1], 0.03, wood(3))); for (const z of [0.08, 1.12]) gt.add(stick([0, 0.1, z], [0, 0.95, z], 0.035, wood(3)));
    // Stall (Pultdach, hinten im Gehege)
    const S = new THREE.Group(); S.position.set(8.4, 0, 2.6); add(S); const bm = new THREE.MeshStandardMaterial({ map: boardTex(0x7a5838, 23), roughness: 0.88 });
    S.add(box(3.0, 1.6, 0.08, bm, 0, 0.8, -0.95)); for (const s of [-1, 1]) { const sw = new THREE.Shape(); sw.moveTo(-1, 0); sw.lineTo(1, 0); sw.lineTo(1, 1.65); sw.lineTo(-1, 1.35); sw.closePath(); const g = new THREE.ExtrudeGeometry(sw, { depth: 0.08, bevelEnabled: false }); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2, uv.getY(i) / 2); const m = mesh(g, bm); m.rotation.y = Math.PI / 2; m.position.set(s * 1.5 - 0.04, 0, 0); S.add(m); }
    for (const x of [-1.45, 1.45]) S.add(cyl(0.06, 0.07, 1.4, wood(1), x, 0.7, 1.0, 8)); const t4 = shingleTex().clone(); t4.needsUpdate = true; t4.repeat.set(2, 1.4); const rf = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 2.4), [M({ color: 0x4a3626 }), M({ color: 0x4a3626 }), new THREE.MeshStandardMaterial({ map: t4 }), bm, M({ color: 0x4a3626 }), M({ color: 0x4a3626 })]); rf.castShadow = rf.receiveShadow = true; rf.rotation.x = 0.14; rf.position.set(0, 1.55, 0.05); S.add(rf);
    S.add(box(2.9, 0.06, 1.9, new THREE.MeshStandardMaterial({ map: strawTex(), roughness: 1 }), 0, 0.03, 0)); const heu = box(0.9, 0.5, 0.6, new THREE.MeshStandardMaterial({ map: strawTex(), roughness: 1 }), -0.8, 0.28, -0.5, 0.08); S.add(heu);
    for (let i = 0; i < 8; i++) S.add(stick([0.3 + i * 0.13, 0.7, -0.88], [0.3 + i * 0.13, 1.2, -0.7], 0.012, wood(2), 5)); S.add(box(1.1, 0.4, 0.2, new THREE.MeshStandardMaterial({ map: strawTex() }), 0.75, 1.0, -0.78, 0.05));
    // Hühnerstall auf Stelzen + Rampe
    const HS = new THREE.Group(); HS.position.set(5.3, 0, 2.5); HS.rotation.y = 0.25; add(HS); const hm = new THREE.MeshStandardMaterial({ map: boardTex(0x9a4a32, 25), roughness: 0.85 });
    for (const s of [-1, 1]) for (const t of [-1, 1]) HS.add(cyl(0.04, 0.045, 0.75, wood(1), s * 0.5, 0.37, t * 0.38, 7)); HS.add(box(1.15, 0.7, 0.9, hm, 0, 1.08, 0));
    const t5 = shingleTex().clone(); t5.needsUpdate = true; t5.repeat.set(1, 0.6); for (const s of [-1, 1]) { const rr = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.05, 0.62), [M({ color: 0x4a3626 }), M({ color: 0x4a3626 }), new THREE.MeshStandardMaterial({ map: t5 }), M({ color: 0x6a4a30 }), M({ color: 0x4a3626 }), M({ color: 0x4a3626 })]); rr.castShadow = true; rr.rotation.x = s * 0.6; rr.position.set(0, 1.6, s * 0.24); HS.add(rr); }
    HS.add(box(0.26, 0.3, 0.02, M({ color: 0x1a120c }), 0, 0.95, 0.46)); const ramp = box(0.26, 0.03, 1.0, wood(3), 0, 0.42, 0.85); ramp.rotation.x = 0.6; HS.add(ramp); for (let i = 0; i < 5; i++) { const q = box(0.26, 0.02, 0.02, wood(2), 0, 0.2 + i * 0.1, 1.2 - i * 0.14); HS.add(q); }
    // Trog (ausgehöhlter Stamm) + Wasser
    const trog = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.3, 14, 1, false, Math.PI / 2, Math.PI), [wood(2), endM(), endM()]); trog.rotation.z = Math.PI / 2; trog.rotation.y = 0.2; trog.position.set(7.6, 0.24, 6.6); trog.castShadow = true; add(trog);
    const wasser = box(1.2, 0.01, 0.3, new THREE.MeshStandardMaterial({ color: 0x5a7a7a, roughness: 0.05, metalness: 0.2 }), 7.6, 0.18, 6.6); wasser.rotation.y = 0.2; add(wasser);
    add(box(0.9, 0.45, 0.55, new THREE.MeshStandardMaterial({ map: strawTex(), roughness: 1 }), 5.6, 0.23, 7.2, 0.08));
    // Tiere
    const z = goat(); z.position.set(7.0, 0, 4.6); z.rotation.y = -2.4; add(z); H.ziege = z;
    H.huehner = []; for (const [x, zz, ry, col] of [[5.0, 4.8, 0.6, 0xf4f0e8], [5.8, 5.6, 2.1, 0xa8582a], [6.4, 4.0, -1.2, 0xf4f0e8], [5.2, 6.4, 3.4, 0x3a2a22]]) { const h = chicken(col); h.position.set(x, 0, zz); h.rotation.y = ry; add(h); H.huehner.push(h); } }

  // ---------- Dusch-Hütte (Regenfass oben) ----------
  { const D = new THREE.Group(); D.position.set(-8.6, 0, -6.9); D.rotation.y = 0.35; add(D); H.dusche = D; H.DUSCHE = new THREE.Vector3(-8.6, 0, -6.9);
    const bm = new THREE.MeshStandardMaterial({ map: boardTex(0x8a6a48, 27), roughness: 0.88 }); const W = 1.3;
    for (const [x, z] of [[-W / 2, -W / 2], [W / 2, -W / 2], [-W / 2, W / 2], [W / 2, W / 2]]) D.add(cyl(0.065, 0.075, 2.75, wood(1), x, 1.375, z, 9));
    D.add(box(W, 1.75, 0.05, bm, 0, 1.0, -W / 2)); for (const s of [-1, 1]) D.add(box(0.05, 1.75, W, bm, s * W / 2, 1.0, 0));
    for (let i = 0; i < 5; i++) D.add(box(W - 0.1, 0.05, 0.16, wood(2), 0, 0.14, -W / 2 + 0.16 + i * 0.25));   // Lattenrost
    D.add(box(W, 0.12, W, M({ color: 0x5a4632 }), 0, 0.05, 0));
    // Vorhang aus Sackleinen vorne
    const sg = new THREE.PlaneGeometry(W - 0.1, 1.5, 16, 1); const sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, Math.sin(sp.getX(i) * 14) * 0.035); sg.computeVertexNormals();
    const vh = mesh(sg, new THREE.MeshStandardMaterial({ map: sackTex(), roughness: 1, side: THREE.DoubleSide })); vh.position.set(0, 1.12, W / 2); D.add(vh); D.add(stick([-W / 2, 1.88, W / 2], [W / 2, 1.88, W / 2], 0.02, wood(3)));
    // Plattform + Fass + Eimer-Brause mit Zugseil
    D.add(box(W + 0.15, 0.08, W + 0.15, wood(2), 0, 2.75, 0)); const fass = barrel(); fass.position.set(0, 2.79, 0); fass.scale.setScalar(0.9); D.add(fass);
    D.add(stick([0, 2.72, 0], [0, 2.3, 0], 0.025, M({ color: 0x6a6a6a, metalness: 0.6 }), 8)); const eim = cyl(0.13, 0.09, 0.16, M({ color: 0x7a7a7a, metalness: 0.7, roughness: 0.35 }), 0, 2.22, 0, 14); D.add(eim);
    D.add(stick([0.08, 2.2, 0], [0.12, 1.55, 0.05], 0.006, M({ color: 0xc8b088 }), 4)); D.add(sphere(0.03, wood(3), 0.12, 1.52, 0.05, 8));
    // Seife am Band, Handtuch (Fell) über der Wand, Schild
    D.add(box(0.1, 0.05, 0.07, M({ color: 0x9a8a60, roughness: 0.6 }), -W / 2 + 0.1, 1.3, -0.2, 0.02)); const ht = box(0.4, 0.6, 0.03, new THREE.MeshStandardMaterial({ map: furTex('#a8986e', 12), roughness: 1 }), W / 2 + 0.03, 1.55, 0.1, 0.02); ht.rotation.y = Math.PI / 2; D.add(ht);
    D.add(signBoard('DUSCHE', 0.55, 0.2, -W / 2 - 0.04, 1.6, 0.3, -Math.PI / 2)); }

  // ---------- Plumpsklo mit Herz ----------
  { const K = new THREE.Group(); K.position.set(8.8, 0, -7.6); K.rotation.y = -0.4; add(K); H.klo = K; H.KLO = new THREE.Vector3(8.8, 0, -7.6);
    const bm = new THREE.MeshStandardMaterial({ map: boardTex(0x8a6644, 29), roughness: 0.88 }); const W = 1.15, Dp = 1.2, Hf = 2.3, Hb = 2.05;
    for (const s of [-1, 1]) { const sw = new THREE.Shape(); sw.moveTo(-Dp / 2, 0); sw.lineTo(Dp / 2, 0); sw.lineTo(Dp / 2, Hf); sw.lineTo(-Dp / 2, Hb); sw.closePath(); const g = new THREE.ExtrudeGeometry(sw, { depth: 0.05, bevelEnabled: false }); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2, uv.getY(i) / 2); const m = mesh(g, bm); m.rotation.y = -Math.PI / 2; m.position.set(s * W / 2 + (s > 0 ? 0.05 : 0), 0, 0); K.add(m); }
    K.add(box(W, Hb, 0.05, bm, 0, Hb / 2, -Dp / 2)); K.add(box(W, 0.1, Dp, M({ color: 0x5a4632 }), 0, 0.05, 0));
    for (const [x, z] of [[-W / 2, -Dp / 2], [W / 2, -Dp / 2], [-W / 2, Dp / 2], [W / 2, Dp / 2]]) K.add(box(0.08, z > 0 ? Hf : Hb, 0.08, wood(1), x, (z > 0 ? Hf : Hb) / 2, z));
    const t6 = shingleTex().clone(); t6.needsUpdate = true; t6.repeat.set(1, 1); const rf = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, 0.07, Dp + 0.5), [M({ color: 0x4a3626 }), M({ color: 0x4a3626 }), new THREE.MeshStandardMaterial({ map: t6 }), bm, M({ color: 0x4a3626 }), M({ color: 0x4a3626 })]); rf.castShadow = rf.receiveShadow = true; rf.rotation.x = -Math.atan2(Hf - Hb, Dp); rf.position.set(0, (Hf + Hb) / 2 + 0.05, 0.05); K.add(rf);
    // Sitzbank mit Loch
    K.add(box(W - 0.1, 0.5, 0.55, bm, 0, 0.3, -Dp / 2 + 0.3)); const loch = cyl(0.14, 0.14, 0.02, M({ color: 0x0e0a08 }), 0, 0.56, -Dp / 2 + 0.3, 20); loch.scale.z = 0.8; K.add(loch);
    K.add(box(0.2, 0.25, 0.02, M({ color: 0x5a7a2a }), 0.35, 1.0, -Dp / 2 + 0.04)); for (let i = 0; i < 7; i++) { const l = sphere(0.07, M({ color: [0x5a8a2a, 0x7a9a3a, 0x9a8a3a][i % 3], roughness: 0.8 }), 0.35 + (r() - 0.5) * 0.12, 0.92 + (r() - 0.5) * 0.15, -Dp / 2 + 0.07, 8); l.scale.set(1, 1.4, 0.3); K.add(l); }   // Klopapier = Blätter
    // Tür mit ausgesägtem Herz
    const door = new THREE.Group(); door.position.set(-W / 2 + 0.04, 0.1, Dp / 2 + 0.03); door.rotation.y = 0; K.add(door); H.kloTuer = door; const dw = W - 0.08, dh = Hf - 0.32;
    const ds = new THREE.Shape(); ds.moveTo(0, 0); ds.lineTo(dw, 0); ds.lineTo(dw, dh); ds.lineTo(0, dh); ds.closePath(); const hx = dw / 2, hy = dh - 0.38, hs = 0.11; const heart = new THREE.Path();
    heart.moveTo(hx, hy - hs * 1.1); heart.bezierCurveTo(hx - hs * 1.6, hy - hs * 0.1, hx - hs * 1.1, hy + hs * 1.3, hx, hy + hs * 0.55); heart.bezierCurveTo(hx + hs * 1.1, hy + hs * 1.3, hx + hs * 1.6, hy - hs * 0.1, hx, hy - hs * 1.1); ds.holes.push(heart);
    const dg = new THREE.ExtrudeGeometry(ds, { depth: 0.045, bevelEnabled: false }); const uv = dg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2, uv.getY(i) / 2); door.add(mesh(dg, new THREE.MeshStandardMaterial({ map: boardTex(0x7a5838, 31), roughness: 0.88 })));
    for (const yy of [0.3, dh - 0.75]) door.add(box(dw - 0.06, 0.1, 0.03, M({ color: 0x5a3c22 }), dw / 2, yy, 0.06)); door.add(stick([dw - 0.1, dh / 2 - 0.12, 0.07], [dw - 0.1, dh / 2 + 0.08, 0.07], 0.015, wood(2), 6));
    K.add(box(0.5, 0.05, 0.2, wood(2), 0, -0.02, Dp / 2 + 0.25)); }

  // ---------- Wäscheleine ----------
  { const a = new THREE.Vector3(-9.8, 1.8, -3.2), b = new THREE.Vector3(-9.6, 1.8, 2.8); for (const p of [a, b]) { add(stick([p.x, 0, p.z], [p.x, 1.95, p.z], 0.05, wood(1))); add(stick([p.x, 1.8, p.z - 0.25], [p.x, 1.8, p.z + 0.25], 0.035, wood(1))); }
    const pts = []; for (let i = 0; i <= 20; i++) { const k = i / 20; pts.push(new THREE.Vector3(a.x + (b.x - a.x) * k, 1.8 - Math.sin(k * Math.PI) * 0.14, a.z + (b.z - a.z) * k)); } const curve = new THREE.CatmullRomCurve3(pts); add(mesh(new THREE.TubeGeometry(curve, 40, 0.008, 5), M({ color: 0xc8b48a })));
    const hang = (k, w, h, mat, off = 0) => { const p = curve.getPoint(k); const g = new THREE.PlaneGeometry(w, h, 6, 6); const ps = g.attributes.position; for (let i = 0; i < ps.count; i++) ps.setZ(i, Math.sin(ps.getX(i) * 9 + off) * 0.025 + (ps.getY(i) < 0 ? Math.sin(ps.getX(i) * 20) * 0.01 : 0)); g.computeVertexNormals(); g.translate(0, -h / 2, 0);
      const m = mesh(g, mat); m.position.copy(p); m.rotation.y = Math.PI / 2 + 0.03; add(m); add(box(0.03, 0.07, 0.02, wood(3), p.x + 0.01, p.y + 0.01, p.z - w / 2 + 0.05), box(0.03, 0.07, 0.02, wood(3), p.x + 0.01, p.y + 0.01, p.z + w / 2 - 0.05)); return m; };
    const ds = (col, seed) => new THREE.MeshStandardMaterial({ map: furTex(col, seed), roughness: 1, side: THREE.DoubleSide });
    hang(0.18, 0.9, 1.1, ds('#7a5a38', 13), 1); hang(0.42, 0.75, 0.9, new THREE.MeshStandardMaterial({ map: rag('#6a6448', 3), side: THREE.DoubleSide, roughness: 1 }), 2);
    hang(0.62, 0.55, 1.0, new THREE.MeshStandardMaterial({ map: rag('#a89a7a', 5), side: THREE.DoubleSide, roughness: 1 }), 3); hang(0.78, 0.18, 0.38, new THREE.MeshStandardMaterial({ map: rag('#5a4a3a', 7), side: THREE.DoubleSide, roughness: 1 }), 4); hang(0.85, 0.18, 0.36, new THREE.MeshStandardMaterial({ map: rag('#4a5a3a', 9), side: THREE.DoubleSide, roughness: 1 }), 5); }

  // ---------- Gemüsebeet + Vogelscheuche ----------
  { const bx = -7.3, bz = 8.3; const fm = wood(2); for (const s of [-1, 1]) { const l = logX(3.2, 0.11, 1); l.position.set(bx, 0.11, bz + s * 0.75); add(l); const l2 = logX(1.6, 0.11, 2); l2.rotation.set(0, Math.PI / 2, Math.PI / 2); l2.position.set(bx + s * 1.55, 0.11, bz); add(l2); }
    add(box(3.0, 0.2, 1.4, M({ color: 0x4a3622, roughness: 1 }), bx, 0.08, bz));
    const kohl = M({ color: 0x6a9a4a, roughness: 0.7 }), kohl2 = M({ color: 0x8ab85a, roughness: 0.6 }); for (let i = 0; i < 5; i++) { const x = bx - 1.15 + i * 0.58; const k = sphere(0.17, kohl, x, 0.3, bz - 0.35, 12); k.scale.y = 0.8; add(k); for (let j = 0; j < 5; j++) { const b = sphere(0.12, kohl2, x + Math.cos(j * 1.3) * 0.12, 0.26, bz - 0.35 + Math.sin(j * 1.3) * 0.12, 8); b.scale.set(1, 0.35, 1); b.rotation.set(Math.cos(j) * 0.6, 0, Math.sin(j) * 0.6); add(b); } }
    const kr = M({ color: 0x4a8a2a, roughness: 0.8 }); for (let i = 0; i < 9; i++) { const x = bx - 1.25 + i * 0.31; for (let j = 0; j < 4; j++) add(stick([x, 0.18, bz + 0.35], [x + Math.cos(j * 1.6) * 0.07, 0.42, bz + 0.35 + Math.sin(j * 1.6) * 0.07], 0.01, kr, 4)); add(cyl(0.03, 0.012, 0.05, M({ color: 0xe07a22 }), x, 0.2, bz + 0.35, 8)); }
    // Vogelscheuche in Michaels alten Klamotten
    const vs = new THREE.Group(); vs.position.set(bx + 2.2, 0, bz + 0.2); vs.rotation.y = -0.5; add(vs); vs.add(stick([0, 0, 0], [0, 1.9, 0], 0.04, wood(1)), stick([-0.7, 1.45, 0], [0.7, 1.45, 0], 0.035, wood(1)));
    const kl = new THREE.MeshStandardMaterial({ map: rag('#5a6a8a', 11), roughness: 1 }); vs.add(box(0.5, 0.65, 0.22, kl, 0, 1.25, 0, 0.06)); for (const s of [-1, 1]) vs.add(box(0.5, 0.16, 0.18, kl, s * 0.42, 1.45, 0, 0.05));
    const kopf = sphere(0.19, new THREE.MeshStandardMaterial({ map: sackTex(), roughness: 1 }), 0, 1.78, 0, 14); vs.add(kopf); vs.add(cyl(0.3, 0.3, 0.03, new THREE.MeshStandardMaterial({ map: strawTex() }), 0, 1.94, 0, 18), cyl(0.15, 0.17, 0.16, new THREE.MeshStandardMaterial({ map: strawTex() }), 0, 2.02, 0, 16));
    for (const s of [-1, 1]) vs.add(sphere(0.025, M({ color: 0x1a1410 }), s * 0.07, 1.8, 0.17, 8)); vs.add(box(0.12, 0.015, 0.01, M({ color: 0x1a1410 }), 0, 1.7, 0.185));
    const str = M({ color: 0xd8b860, roughness: 1 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) vs.add(stick([s * 0.66, 1.45, 0], [s * (0.72 + r() * 0.1), 1.34 - r() * 0.1, (r() - 0.5) * 0.1], 0.008, str, 4));
    const krahe = new THREE.Group(); krahe.position.set(0.6, 1.48, 0); vs.add(krahe); const km = M({ color: 0x14141a, roughness: 0.5 }); const kb = sphere(0.07, km, 0, 0.06, 0, 12); kb.scale.set(1.5, 1, 1); krahe.add(kb, sphere(0.045, km, 0.09, 0.12, 0, 10)); krahe.add(mesh(new THREE.ConeGeometry(0.015, 0.06, 6), M({ color: 0x3a3a3a }))).children.at(-1).position.set(0.15, 0.12, 0); krahe.children.at(-1).rotation.z = -Math.PI / 2; }

  // ---------- Günthers Höhle (hohler Stamm neben der Veranda) ----------
  { const gx = -5.4, gz = 0.95; H.GUENTHER = new THREE.Vector3(gx, 0, gz + 0.9); const g = new THREE.Group(); g.position.set(gx, 0, gz); g.rotation.y = 0.12; add(g);
    const outer = new THREE.CylinderGeometry(0.42, 0.45, 1.8, 18, 1, true); const om = new THREE.MeshStandardMaterial({ map: barkTex('#5a4636', 14), roughness: 0.95, side: THREE.DoubleSide }); const o = mesh(outer, om); o.rotation.x = Math.PI / 2; o.position.y = 0.42; g.add(o);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.45, 18), new THREE.MeshStandardMaterial({ map: endTex(), roughness: 0.9, side: THREE.DoubleSide })); ring.position.set(0, 0.42, 0.9); g.add(ring); const ring2 = ring.clone(); ring2.position.z = -0.9; g.add(ring2);
    const inner = mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.8, 18, 1, true), M({ color: 0x3a2618, side: THREE.BackSide })); inner.rotation.x = Math.PI / 2; inner.position.y = 0.42; g.add(inner);
    g.add(box(0.5, 0.06, 1.5, new THREE.MeshStandardMaterial({ map: furTex('#9a7a5a', 15), roughness: 1 }), 0, 0.12, 0, 0.03));   // Decke drin
    // Günthers Beute: Löffel, Kronkorken, Socke
    g.add(box(0.12, 0.01, 0.03, M({ color: 0xd8d8d8, metalness: 0.9, roughness: 0.2 }), 0.1, 0.16, 0.55)); g.add(cyl(0.025, 0.025, 0.006, M({ color: 0xd8b830, metalness: 0.8, roughness: 0.3 }), -0.08, 0.16, 0.6, 10)); g.add(cyl(0.025, 0.025, 0.006, M({ color: 0xc83030, metalness: 0.7, roughness: 0.3 }), -0.02, 0.16, 0.7, 10));
    const sign = signBoard('GÜNTHER', 0.6, 0.2, 0, 0.98, 0.7, 0); sign.rotation.x = -0.15; g.add(sign); }

  // ---------- Kleinzeug im Hof: Steine, Stümpfe, Pilze, Gras ----------
  const sm = new THREE.MeshStandardMaterial({ map: stoneTex(), roughness: 0.9 });
  const free = (x, z, m = 0.6) => { if (Math.abs(x) < 4.2 + m && z > -6.8 - m && z < 2.4 + m) return false; if (x > 3.6 - m && x < 10.4 + m && z > 1.1 - m && z < 8.9 + m) return false;
    if (Math.abs(x - -4.8) < 2.2 + m && Math.abs(z - 4.8) < 2.4 + m) return false; if (Math.abs(x + 2.8) < 1.1 + m && Math.abs(z - 2.4) < 1.1 + m) return false; if (Math.abs(x + 5.4) < 0.6 + m && z > -0.1 - m && z < 2.0 + m) return false; if (Math.abs(x + 8.6) < 1.2 + m && Math.abs(z + 6.9) < 1.2 + m) return false;
    if (Math.abs(x - 8.8) < 1.1 + m && Math.abs(z + 7.6) < 1.2 + m) return false; if (Math.abs(x + 7.3) < 2.6 + m && Math.abs(z - 8.3) < 1.2 + m) return false; if (Math.abs(x + 9.7) < 0.7 + m && z > -3.6 && z < 3.2) return false; if (Math.abs(x) < 1.2 && z > 1) return false; return true; };
  for (let i = 0; i < 14; i++) { let x, z; do { x = -10.4 + r() * 20.8; z = -9.4 + r() * 19.8; } while (!free(x, z)); const s = rock(0.12 + r() * 0.2, r, sm); s.position.set(x, 0.04, z); s.rotation.y = r() * 7; add(s); }
  // Grasbüschel (instanziert): Hof + Waldrand
  { const blades = []; for (let i = 0; i < 7; i++) { const g = new THREE.ConeGeometry(0.018, 0.26 + (i % 3) * 0.06, 3, 1); g.translate(0, 0.13, 0); g.rotateZ((i - 3) * 0.16); g.rotateY(i * 0.9); g.translate(Math.cos(i * 2.1) * 0.04, 0, Math.sin(i * 2.1) * 0.04); blades.push(g.toNonIndexed()); }
    const tg = mergeGeometries(blades); tg.computeVertexNormals(); const tm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }); const N = 5200; const im = new THREE.InstancedMesh(tg, tm, N); im.castShadow = false; im.receiveShadow = true;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); let n = 0;
    for (let tries = 0; n < N && tries < 60000; tries++) { const inYard = n < 3600; let x, z; if (inYard) { x = -11 + r() * 22; z = -10 + r() * 21; if (!free(x, z, 0.1)) continue; if (Math.abs(x) < 1.1 && z > 1.5) continue; } else { const a = r() * Math.PI * 2, d = 12 + r() * 22; x = Math.cos(a) * d; z = Math.sin(a) * d * 1.05; if (Math.abs(x) < 12 && z > -11 && z < 12) continue; }
      const s = 0.7 + r() * 0.9; q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 7); m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s, s * (0.7 + r() * 0.7), s)); im.setMatrixAt(n, m4);
      c.setHSL(0.23 + r() * 0.06, 0.38 + r() * 0.14, 0.2 + r() * 0.09); im.setColorAt(n, c); n++; }
    im.count = n; add(im); }

  // ---------- Wald rundherum ----------
  { const trunkG = new THREE.CylinderGeometry(0.16, 0.3, 3.4, 9); trunkG.translate(0, 1.7, 0); const trunkM = new THREE.MeshStandardMaterial({ map: barkTex('#4a3626', 17), roughness: 0.95 });
    const firMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: false }); const geos = [firGeo(1), firGeo(2), firGeo(3)];
    const spots = []; const okTree = (x, z) => { if (x > -13.5 && x < 13.5 && z > -12.5 && z < 13.5) return false; if (z > 10 && Math.abs(x - pathX(z)) < 2.6) return false; for (const s of spots) if ((s[0] - x) ** 2 + (s[1] - z) ** 2 < s[2]) return false; return true; };
    function pathX(z) { const P = [[11, 0], [14, 0.6], [18, -0.4], [23, 0.8], [28, 2.4], [34, 1.5], [40, -0.5], [60, -3], [90, -2]]; for (let i = 0; i < P.length - 1; i++) if (z >= P[i][0] && z <= P[i + 1][0]) { const k = (z - P[i][0]) / (P[i + 1][0] - P[i][0]); return P[i][1] + (P[i + 1][1] - P[i][1]) * k; } return 0; }
    H.pathX = pathX;
    const list = [[], [], []];
    // nahe Reihe dichter, dann weiter raus
    for (let tries = 0; tries < 26000 && spots.length < 1500; tries++) { const a = r() * Math.PI * 2, d = 13 + Math.pow(r(), 0.8) * 110; const x = Math.cos(a) * d, z = Math.sin(a) * d; const s = d < 25 ? 0.85 + r() * 0.55 : 0.9 + r() * 0.7; const md = (2.3 * s) ** 2 * 0.7; if (!okTree(x, z)) continue;
      spots.push([x, z, md]); list[(spots.length) % 3].push([x, z, s, r() * 7]); }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    for (let v = 0; v < 3; v++) { const L = list[v]; const fi = new THREE.InstancedMesh(geos[v], firMat, L.length); const ti = new THREE.InstancedMesh(trunkG, trunkM, L.length); fi.castShadow = ti.castShadow = true; fi.receiveShadow = ti.receiveShadow = true;
      L.forEach(([x, z, s, ry], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry); m4.compose(new THREE.Vector3(x, -0.05, z), q, new THREE.Vector3(s, s * (0.95 + (i % 5) * 0.06), s)); fi.setMatrixAt(i, m4); ti.setMatrixAt(i, m4); c.setHSL(0.3 + ((i * 37) % 10) * 0.007, 0.34 + ((i * 13) % 7) * 0.025, 0.15 + ((i * 7) % 9) * 0.009); fi.setColorAt(i, c); });
      add(fi, ti); }
    // Birken am Waldrand (Farbtupfer)
    const bt = new THREE.CylinderGeometry(0.1, 0.16, 7, 9); bt.translate(0, 3.5, 0); const bm = new THREE.MeshStandardMaterial({ map: birkeTex(), roughness: 0.8 }); const cg = birchCrown(5); const cm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
    const B = []; for (let tries = 0; tries < 4000 && B.length < 46; tries++) { const a = r() * Math.PI * 2, d = 13.5 + r() * 14; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (!okTree(x, z)) continue; spots.push([x, z, 4]); B.push([x, z, 0.8 + r() * 0.4, r() * 7]); }
    const bti = new THREE.InstancedMesh(bt, bm, B.length), bci = new THREE.InstancedMesh(cg, cm, B.length); bti.castShadow = bci.castShadow = true; bti.receiveShadow = bci.receiveShadow = true;
    B.forEach(([x, z, s, ry], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry); m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s, s, s)); bti.setMatrixAt(i, m4); bci.setMatrixAt(i, m4); c.setHSL(0.21 + r() * 0.05, 0.46, 0.3 + r() * 0.06); bci.setColorAt(i, c); }); add(bti, bci);
    // Büsche + Farne am Waldrand
    const bg = new THREE.IcosahedronGeometry(1, 1); const bush = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }); const BU = []; for (let tries = 0; tries < 3000 && BU.length < 140; tries++) { const a = r() * Math.PI * 2, d = 12.4 + r() * 16; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (x > -12 && x < 12 && z > -11 && z < 12.2) continue; if (z > 10 && Math.abs(x - pathX(z)) < 1.6) continue; BU.push([x, z]); }
    const bi = new THREE.InstancedMesh(bg, bush, BU.length); bi.castShadow = true; bi.receiveShadow = true; BU.forEach(([x, z], i) => { const s = 0.5 + r() * 0.6; m4.compose(new THREE.Vector3(x, s * 0.45, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 7), new THREE.Vector3(s * 1.3, s * 0.85, s * 1.2)); bi.setMatrixAt(i, m4); c.setHSL(0.27 + r() * 0.05, 0.4, 0.16 + r() * 0.06); bi.setColorAt(i, c); }); add(bi);
    const fern = fernGeo(); const fm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, side: THREE.DoubleSide }); const FE = []; for (let tries = 0; tries < 5000 && FE.length < 420; tries++) { const a = r() * Math.PI * 2, d = 11.6 + r() * 26; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (x > -11.4 && x < 11.4 && z > -10.4 && z < 11.6) continue; if (z > 10 && Math.abs(x - pathX(z)) < 1.2) continue; FE.push([x, z]); }
    // ein paar Farne auch am Zaun innen
    for (const [x, z] of [[-10.5, -9.3], [-10.4, 6], [10.4, -9.2], [10.5, 9.8], [-10.3, 10.3], [-3.8, -9.4], [3.5, -9.5], [10.5, -2], [-6.5, 10.4]]) FE.push([x, z]);
    const fi = new THREE.InstancedMesh(fern, fm, FE.length); fi.castShadow = true; fi.receiveShadow = true; FE.forEach(([x, z], i) => { const s = 0.6 + r() * 0.6; m4.compose(new THREE.Vector3(x, 0, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 7), new THREE.Vector3(s, s, s)); fi.setMatrixAt(i, m4); c.setHSL(0.26 + r() * 0.05, 0.45, 0.2 + r() * 0.06); fi.setColorAt(i, c); }); add(fi);
    // Steine mit Moos, umgefallene Stämme, Fliegenpilze am Waldrand
    for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, d = 12.5 + r() * 18; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (x > -12 && x < 12 && z > -11 && z < 12.2) continue; if (z > 10 && Math.abs(x - pathX(z)) < 1.4) continue; const s = rock(0.2 + r() * 0.5, r, sm); s.position.set(x, 0.05, z); s.rotation.y = r() * 7; add(s); }
    for (const [x, z, ry] of [[-15, -6, 0.4], [16, 4, -0.8], [-6, -15.5, 1.4], [14.5, -13, 0.2], [-17, 9, 2.0]]) { const l = logX(4.5, 0.32, 2, 0x8a7a6a); l.position.set(x, 0.3, z); l.rotation.y = ry; add(l); for (let k = 0; k < 4; k++) { const mm = sphere(0.2 + r() * 0.1, M({ color: 0x5a7a34 }), x + Math.cos(ry) * (k - 1.5) * 1.0, 0.58, z - Math.sin(ry) * (k - 1.5) * 1.0, 8); mm.scale.y = 0.35; add(mm); } }
    const pilz = (x, z, s = 1) => { const p = new THREE.Group(); p.position.set(x, 0, z); p.scale.setScalar(s); add(p); p.add(cyl(0.025, 0.035, 0.16, M({ color: 0xf4efe4 }), 0, 0.08, 0, 10)); const h = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M({ color: 0xd8241e, roughness: 0.45 })); h.position.y = 0.15; h.scale.y = 0.75; h.castShadow = true; p.add(h);
      for (let k = 0; k < 6; k++) { const a = k * 1.1, e = 0.3 + (k % 3) * 0.35; p.add(sphere(0.011, M({ color: 0xffffff }), Math.cos(a) * 0.085 * Math.sin(e + 0.4), 0.15 + 0.065 * Math.cos(e), Math.sin(a) * 0.085 * Math.sin(e + 0.4), 6)); } };
    for (const [x, z] of [[-12.4, 3], [-12.2, 3.3], [12.6, -4], [12.3, 6.6], [-2.4, -11.4], [5, 12.4], [-5.5, 12.6], [-12.5, -7.7]]) pilz(x, z, 0.9 + r() * 0.5);
    // Horizont: Hügelring mit Wald (geschlossen, kein Ende der Welt)
    const hillM = new THREE.MeshStandardMaterial({ color: 0x2e4a2a, roughness: 1 }); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2 + r() * 0.2, d = 230 + r() * 60; const h = mesh(new THREE.SphereGeometry(70 + r() * 40, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), hillM); h.position.set(Math.cos(a) * d, -8, Math.sin(a) * d); h.scale.y = 0.35 + r() * 0.25; h.castShadow = false; add(h); }
    const farG = new THREE.ConeGeometry(2.2, 9, 7); farG.translate(0, 4.5, 0); const farM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }); const FN = 2600; const far = new THREE.InstancedMesh(farG, farM, FN); far.castShadow = false;
    for (let i = 0; i < FN; i++) { const a = r() * Math.PI * 2, d = 120 + r() * 150; const x = Math.cos(a) * d, z = Math.sin(a) * d; const s = 0.9 + r() * 0.8; m4.compose(new THREE.Vector3(x, -0.5 + Math.max(0, (d - 200) * 0.1), z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 7), new THREE.Vector3(s, s, s)); far.setMatrixAt(i, m4); c.setHSL(0.33, 0.3, 0.12 + r() * 0.04); far.setColorAt(i, c); } add(far);
  }

  // ---------- Lichtstrahlen durch die Bäume (cinematisch) ----------
  { const [c, x] = cv(64, 256); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.25, 'rgba(255,255,255,0.9)'); g.addColorStop(0.8, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 256);
    const sg = x.createLinearGradient(0, 0, 64, 0); const [c2, x2] = cv(64, 256); x2.drawImage(c, 0, 0); x2.globalCompositeOperation = 'destination-in'; sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(0.5, 'rgba(0,0,0,1)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); x2.fillStyle = sg; x2.fillRect(0, 0, 64, 256);
    const tex = new THREE.CanvasTexture(c2); H.strahlen = new THREE.Group(); add(H.strahlen); const dir = new THREE.Vector3(-0.72, 0.36, 0.42).normalize();
    const spots = [[-9, -4], [-7, 6.5], [7, 0], [-4, -9.5], [9, 9.5], [-11.5, 1], [-7.5, 10.5], [11.5, -6], [3, 13], [-2, 16], [5, 18]];
    for (const [px, pz] of spots) { const w = 0.9 + r() * 1.6, len = 34; const m = new THREE.MeshBasicMaterial({ map: tex, color: 0xffe2b0, transparent: true, opacity: 0.07 + r() * 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
      for (let k = 0; k < 2; k++) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, len), m); pl.position.set(px, 0, pz).addScaledVector(dir, len / 2 - 1); pl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); pl.rotateY(k * Math.PI / 2 + r()); pl.renderOrder = 5; H.strahlen.add(pl); } }
    H.setStrahlen = (on) => { H.strahlen.visible = on; }; }
  // Staubkörnchen im Licht
  { const N = 500, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = -12 + r() * 24; pos[i * 3 + 1] = 0.3 + r() * 4; pos[i * 3 + 2] = -11 + r() * 23; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    H.staub = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff0c8, size: 0.025, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false })); add(H.staub); }

  // Zielpunkte für Kameras
  H.P = { tor: new THREE.Vector3(0, 0, 11), veranda: new THREE.Vector3(0, FY, zf + 0.9), hof: new THREE.Vector3(0, 0, 4), gehege: new THREE.Vector3(7, 0, 5), feuer: new THREE.Vector3(-4.8, 0, 4.8) };
  return H;
}

// ---------- Requisiten ----------
export function lantern() { const g = new THREE.Group(); const iron = M({ color: 0x2a2622, metalness: 0.6, roughness: 0.5 }); g.add(box(0.16, 0.02, 0.16, iron, 0, 0, 0), box(0.18, 0.03, 0.18, iron, 0, 0.26, 0)); for (const [x, z] of [[-0.075, -0.075], [0.075, -0.075], [-0.075, 0.075], [0.075, 0.075]]) g.add(box(0.012, 0.26, 0.012, iron, x, 0.13, z));
  g.add(mesh(new THREE.ConeGeometry(0.11, 0.1, 4), iron)).children.at(-1).position.y = 0.32; g.children.at(-1).rotation.y = Math.PI / 4; const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 5, 12), iron); ring.position.y = 0.4; g.add(ring);
  g.add(box(0.14, 0.22, 0.14, new THREE.MeshPhysicalMaterial({ color: 0xfff4d8, transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false }), 0, 0.13, 0)); const fl = sphere(0.025, new THREE.MeshStandardMaterial({ color: 0xffd080, emissive: 0xffb040, emissiveIntensity: 2 }), 0, 0.1, 0, 8); fl.scale.y = 1.6; g.add(fl); g.userData.flamme = fl; g.position.y = -0.42; const w = new THREE.Group(); w.add(g); return w; }
export function barrel() { const g = new THREE.Group(); const prof = []; for (let i = 0; i <= 10; i++) { const k = i / 10; prof.push(new THREE.Vector2(0.3 + Math.sin(k * Math.PI) * 0.05, k * 0.9)); } const bg = new THREE.LatheGeometry(prof, 20); const m = mesh(bg, new THREE.MeshStandardMaterial({ map: boardTex(0x7a5232, 33), roughness: 0.8, side: THREE.DoubleSide })); g.add(m);
  const iron = M({ color: 0x3a3632, metalness: 0.6, roughness: 0.45 }); for (const k of [0.1, 0.35, 0.65, 0.9]) { const rr = 0.3 + Math.sin(k * Math.PI) * 0.05 + 0.006; const t = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.012, 5, 28), iron); t.rotation.x = Math.PI / 2; t.position.y = k * 0.9; g.add(t); }
  const w = mesh(new THREE.CircleGeometry(0.29, 24), new THREE.MeshStandardMaterial({ color: 0x3a5050, roughness: 0.05, metalness: 0.2 })); w.rotation.x = -Math.PI / 2; w.position.y = 0.82; g.add(w); return g; }
export function stump(rr, h, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); const m = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr * 1.18, h, 14), [new THREE.MeshStandardMaterial({ map: barkTex('#5a4232', 19), roughness: 0.95 }), new THREE.MeshStandardMaterial({ map: endTex(), roughness: 0.9 }), M({ color: 0x3a2a1a })]); m.position.y = h / 2; m.castShadow = m.receiveShadow = true; g.add(m);
  for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.3; const root = mesh(new THREE.ConeGeometry(rr * 0.35, rr * 1.2, 6), new THREE.MeshStandardMaterial({ map: barkTex('#5a4232', 19) })); root.rotation.set(0, 0, Math.PI / 2 + 0.5); root.rotation.y = -a; root.position.set(Math.cos(a) * rr * 1.1, 0.05, Math.sin(a) * rr * 1.1); g.add(root); } return g; }
export function axe() { const g = new THREE.Group(); g.add(stick([0, 0, 0], [0, 0.75, 0], 0.022, M({ color: 0xa87a48, roughness: 0.6 }), 8)); const head = new THREE.Shape(); head.moveTo(-0.03, 0); head.lineTo(0.05, 0.0); head.lineTo(0.17, -0.06); head.lineTo(0.18, 0.1); head.lineTo(0.05, 0.08); head.lineTo(-0.03, 0.08); head.closePath();
  const hg = new THREE.ExtrudeGeometry(head, { depth: 0.035, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 }); hg.translate(0, 0, -0.0175); const h = mesh(hg, M({ color: 0x8a8e94, metalness: 0.8, roughness: 0.35 })); h.position.set(0, 0.0, 0); h.rotation.z = Math.PI; h.position.y = 0.04; g.add(h); return g; }
export function carvedRaccoon() { const g = new THREE.Group(); const wm = M({ color: 0xd8a870, roughness: 0.7 }), dk = M({ color: 0x8a5a30, roughness: 0.7 }); const b = sphere(0.05, wm, 0, 0.05, 0, 10); b.scale.set(1, 1.1, 0.9); g.add(b); g.add(sphere(0.035, wm, 0, 0.115, 0.01, 10)); g.add(box(0.05, 0.012, 0.01, dk, 0, 0.12, 0.04));
  for (const s of [-1, 1]) g.add(mesh(new THREE.ConeGeometry(0.012, 0.025, 5), wm)).children.at(-1).position.set(s * 0.02, 0.15, 0); const t = cyl(0.012, 0.018, 0.08, dk, -0.03, 0.03, -0.05, 6); t.rotation.x = 1.0; g.add(t); return g; }
function signBoard(text, w, h, x, y, z, ry) { const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const x2 = c.getContext('2d'); x2.drawImage(boardTex(0x9a7048, 35).image, 0, 0, 512, c.height); x2.fillStyle = 'rgba(40,22,10,0.9)'; x2.font = `bold ${Math.round(c.height * 0.62)}px Poppins`; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillText(text, 256, c.height / 2 + 4);
  const t = ctex(c); const e = M({ color: 0x6a4a30 }); const m = box(w, h, 0.03, [e, e, e, e, new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }), e], 0, 0, 0); m.position.set(x, y, z); m.rotation.y = ry; return m; }
function rag(col, seed) { return once('rag' + col + seed, () => { const [c, x] = cv(256); const r = rng(seed); x.fillStyle = col; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 256; i += 3) { x.fillStyle = 'rgba(0,0,0,0.08)'; x.fillRect(i, 0, 1, 256); }
  for (let i = 0; i < 14; i++) { const px = r() * 256, py = r() * 256, rr = 10 + r() * 30; const g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, 'rgba(60,40,20,0.5)'); g.addColorStop(1, 'rgba(60,40,20,0)'); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
  for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(160,130,90,0.9)'; const px = 20 + r() * 200, py = 20 + r() * 200; x.fillRect(px, py, 30 + r() * 20, 26 + r() * 16); x.strokeStyle = 'rgba(40,30,20,0.8)'; x.setLineDash([4, 3]); x.strokeRect(px, py, 40, 34); x.setLineDash([]); }   // Flicken
  return ctex(c); }); }
function fernGeo() { const parts = []; for (let i = 0; i < 9; i++) { const g = new THREE.PlaneGeometry(0.16, 0.75, 1, 6); const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k) + 0.375; const w = Math.sin(y / 0.75 * Math.PI) * 1.0; p.setXYZ(k, p.getX(k) * w, y, -y * y * 0.9); } g.rotateX(-0.6); g.rotateY(i / 9 * Math.PI * 2); parts.push(g.toNonIndexed()); }
  const m = mergeGeometries(parts); m.deleteAttribute('uv'); m.computeVertexNormals(); return m; }

// ---------- Tiere ----------
export function goat() { const g = new THREE.Group(); const ft = (c, sd) => { const t = furTex(c, sd).clone(); t.needsUpdate = true; t.repeat.set(3, 3); return new THREE.MeshStandardMaterial({ map: t, roughness: 1 }); };
  const fm = M({ color: 0xa8784a, roughness: 0.95 }), blk = M({ color: 0x2a2422, roughness: 0.95 }), wht = M({ color: 0xece4d4, roughness: 0.95 }); const hoof = M({ color: 0x1e1a18 }), horn = M({ color: 0x8a7a5e, roughness: 0.55 });
  const body = mesh(new THREE.CapsuleGeometry(0.19, 0.42, 10, 20), fm); body.rotation.x = Math.PI / 2; body.scale.set(0.95, 1.05, 1); body.position.set(0, 0.55, -0.02); g.add(body);
  const bauch = mesh(new THREE.CapsuleGeometry(0.14, 0.36, 8, 16), wht); bauch.rotation.x = Math.PI / 2; bauch.position.set(0, 0.44, 0); g.add(bauch);
  g.add(box(0.045, 0.02, 0.62, blk, 0, 0.75, -0.03, 0.01));
  for (const [x, z, f] of [[-0.1, 0.24, 1], [0.1, 0.24, 1], [-0.1, -0.28, 0], [0.1, -0.28, 0]]) { const th = cyl(0.06, 0.036, 0.24, fm, x, 0.42, z - (f ? 0 : 0.02), 10); g.add(th); g.add(cyl(0.026, 0.022, 0.3, blk, x, 0.16, z, 8)); g.add(sphere(0.03, blk, x, 0.3, z, 8)); g.add(cyl(0.022, 0.028, 0.045, hoof, x, 0.022, z + 0.006, 8)); }
  const neck = cyl(0.075, 0.12, 0.3, fm, 0, 0.72, 0.34, 12); neck.rotation.x = 0.7; g.add(neck);
  const head = new THREE.Group(); head.position.set(0, 0.86, 0.45); head.rotation.x = 0.15; g.add(head); g.userData.head = head;
  const hd = sphere(0.1, fm, 0, 0, 0, 16); hd.scale.set(0.85, 0.92, 1.05); head.add(hd); const snout = sphere(0.068, fm, 0, -0.065, 0.1, 14); snout.scale.set(0.72, 0.72, 1.3); head.add(snout);
  head.add(sphere(0.026, M({ color: 0x2a2020 }), 0, -0.07, 0.185, 8));
  for (const s of [-1, 1]) { head.add(sphere(0.021, M({ color: 0xd8b040, roughness: 0.25 }), s * 0.066, 0.025, 0.06, 10)); head.add(box(0.026, 0.007, 0.006, M({ color: 0x101010 }), s * 0.074, 0.025, 0.077));
    const ear = sphere(0.05, fm, s * 0.115, 0.02, -0.03, 10); ear.scale.set(1.5, 0.38, 0.65); ear.rotation.z = s * -0.25; head.add(ear);
    const hr = new THREE.Group(); hr.position.set(s * 0.035, 0.08, -0.03); head.add(hr); let a = [0, 0, 0]; for (let k = 1; k <= 5; k++) { const t = k / 5; const b = [s * 0.012 * k, 0.03 * k - 0.004 * k * k, -0.028 * k]; const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.014 * (1 - t * 0.7), 0.016 * (1 - (t - 0.2) * 0.7), 0.04, 6), horn); seg.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()); hr.add(seg); a = b; } }
  const bart = mesh(new THREE.ConeGeometry(0.026, 0.11, 6), blk); bart.position.set(0, -0.15, 0.08); bart.rotation.x = Math.PI + 0.2; head.add(bart);
  const tail = mesh(new THREE.ConeGeometry(0.028, 0.1, 6), blk); tail.position.set(0, 0.76, -0.45); tail.rotation.x = -0.4; g.add(tail);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
export function chicken(col = 0xf4f0e8) { const g = new THREE.Group(); const fm = M({ color: col, roughness: 0.85 }), red = M({ color: 0xd8241e, roughness: 0.5 }), yel = M({ color: 0xe8b030, roughness: 0.6 });
  const b = sphere(0.13, fm, 0, 0.22, 0, 14); b.scale.set(0.85, 0.9, 1.15); g.add(b); const tail = sphere(0.08, fm, 0, 0.32, -0.13, 10); tail.scale.set(0.5, 1.2, 0.8); tail.rotation.x = -0.5; g.add(tail);
  const head = new THREE.Group(); head.position.set(0, 0.38, 0.12); g.add(head); g.userData.head = head; head.add(sphere(0.06, fm, 0, 0, 0, 12)); const k = mesh(new THREE.ConeGeometry(0.018, 0.05, 6), yel); k.rotation.x = Math.PI / 2; k.position.set(0, -0.005, 0.07); head.add(k);
  for (let i = 0; i < 3; i++) head.add(sphere(0.018, red, 0, 0.06, -0.02 + i * 0.022, 6)); head.add(sphere(0.016, red, 0, -0.04, 0.05, 6)); for (const s of [-1, 1]) head.add(sphere(0.01, M({ color: 0x101010 }), s * 0.05, 0.012, 0.03, 6));
  for (const s of [-1, 1]) { g.add(cyl(0.008, 0.008, 0.12, yel, s * 0.05, 0.07, 0.01, 5)); const f = box(0.04, 0.008, 0.05, yel, s * 0.05, 0.005, 0.03); g.add(f); const w = sphere(0.08, fm, s * 0.1, 0.23, -0.02, 10); w.scale.set(0.3, 0.7, 1.1); g.add(w); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
export { firGeo, barkTex, birchCrown, birkeTex, fernGeo, rock, logX, floorTile };   // Folge 6: Landstraße (bus.js)
