// Staffel 2 Lena – Läden für F9–F15 (alle Namen frei erfunden), abgeleitet aus Staffel 1 laden2.js (Raumhülle + Straße).
// buildLaden(E, kind, X): kind = 'schuhe' (Schuhladen „Absatzliebe“) | 'tanz' (Tanzschule „Taktgefühl“) | 'drogerie' („Röschen“) | 'nagel' (Nagelstudio „Glitzerhand“) | 'parfum' (Parfümerie „Duftzauber“).
// Orte: LX = { schuhe: 650, tanz: 850, drogerie: 1050, nagel: 1250, parfum: 1450 } (≥ 200 auseinander, damit die Ring-Bäume nicht in andere Orte ragen).
// Raum lokal x −2,6 … 2,6, z −2,4 … 2,4, Höhe 2,8, Fensterfront z = +2,4 zur Straße. Requisiten am Ende exportiert.
import * as THREE from 'three';
import { T, M, box, cyl, sphere, rng, gable } from './tex.js';
import { facade, tree, car, lamp, asphalt, paving, signTex, plant, bottle, stripes } from './friseur.js';

const RW = 2.6, RD = 2.4, RH = 2.8;
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
function floorTex() { const [c, x] = cv(512, 512); const r = rng(21); x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,40,60' : '255,255,255'},${r() * 0.06})`; x.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); }
  for (let k = 0; k < 3000; k++) { x.fillStyle = `rgba(60,90,100,${r() * 0.08})`; x.fillRect(r() * 512, r() * 512, 2, 2); } x.strokeStyle = 'rgba(120,150,160,0.7)'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * 128); x.lineTo(512, i * 128); x.stroke(); } return ctex(c, 5, 5); }
function wallTex() { const [c, x] = cv(512, 512); const r = rng(5); x.fillStyle = '#f4ecd0'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(0,40,40,${r() * 0.025})`; x.fillRect(r() * 512, r() * 512, 2, 2); } x.fillStyle = '#c8a040'; x.fillRect(0, 300, 512, 18); return ctex(c, 3, 1); }
function toothPoster() { const [c, x] = cv(512, 720); x.fillStyle = '#fbf4f0'; x.fillRect(0, 0, 512, 720); x.fillStyle = '#b8564a'; x.font = 'bold 52px Poppins'; x.textAlign = 'center'; x.fillText('DEINE HAUT', 256, 70);
  const L = [['#f4d0b8', 'Oberhaut'], ['#e8a890', 'Lederhaut'], ['#f0e0a0', 'Unterhaut']]; L.forEach(([col, t], i) => { x.fillStyle = col; x.fillRect(70, 130 + i * 150, 372, 140); x.fillStyle = '#5a3a30'; x.font = 'bold 30px Poppins'; x.fillText(t, 256, 210 + i * 150); });
  x.strokeStyle = '#7a3a2a'; x.lineWidth = 6; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(110 + i * 75, 130); x.quadraticCurveTo(100 + i * 75, 280, 120 + i * 75, 400); x.stroke(); }
  x.font = 'bold 34px Poppins'; x.fillStyle = '#b8564a'; x.fillText('EINCREMEN!', 256, 690); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function xrayTex() { const [c, x] = cv(512, 256); x.fillStyle = '#0c1418'; x.fillRect(0, 0, 512, 256); x.strokeStyle = 'rgba(220,240,255,0.8)'; x.lineWidth = 4; x.beginPath(); x.ellipse(130, 132, 70, 92, 0, 0, 7); x.stroke();
  const r = rng(4); x.fillStyle = 'rgba(255,90,80,0.95)'; const pts = []; for (let i = 0; i < 40; i++) { const a = r() * 7, d = r() * 70; const px = 130 + Math.cos(a) * d * 0.9, py = 132 + Math.sin(a) * d * 1.2; pts.push([px, py]); x.beginPath(); x.arc(px, py, 3.5, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(200,230,255,0.9)'; x.font = 'bold 26px Poppins'; x.fillText('HAUTANALYSE', 230, 60); x.font = '22px Poppins'; x.fillText('Pickel: 112', 230, 110); x.fillText('Glanz: 98 %', 230, 145); x.fillStyle = 'rgba(255,90,80,1)'; x.fillText('STATUS: ?!', 230, 185);
  x.fillStyle = 'rgba(200,220,240,0.6)'; x.font = '20px Poppins'; x.fillText('PATIENT: D.', 230, 236); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function clockTex() { const [c, x] = cv(256, 256); x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.strokeStyle = '#222'; x.lineWidth = 10; x.stroke(); x.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillRect(128 + Math.sin(a) * 98 - 4, 128 - Math.cos(a) * 98 - 10, 8, 20); }
  x.lineWidth = 9; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + 50, 128 - 30); x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 - 10, 40); x.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// --- Requisiten (exportiert für das Video) ---
const C2 = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export function calculator() { const g = new THREE.Group(); g.add(box(0.07, 0.11, 0.012, M({ color: 0x2a2c32, roughness: 0.5 }), 0, 0, 0, 0.005));
  const [c, x] = cv(256, 96); x.fillStyle = '#b8c8a0'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#1a2a1a'; x.font = 'bold 64px Poppins'; x.textAlign = 'right'; x.fillText('ERROR', 244, 72);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.056, 0.021), new THREE.MeshStandardMaterial({ map: C2(c), emissive: 0x9ab080, emissiveIntensity: 0.25, roughness: 0.4 })); scr.position.set(0, 0.035, 0.0065); g.add(scr);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.add(box(0.011, 0.009, 0.004, M({ color: j === 3 ? 0xe07a3a : 0xd8dce2, roughness: 0.4 }), -0.021 + j * 0.014, 0.008 - i * 0.014, 0.007, 0.002));
  return g; }
export function brush() { const g = new THREE.Group(); g.add(cyl(0.006, 0.005, 0.16, M({ color: 0xf2f2ee, roughness: 0.4 }), 0, 0.08, 0, 8)); g.add(cyl(0.008, 0.006, 0.02, M({ color: 0xc8ccd2, metalness: 0.8, roughness: 0.3 }), 0, 0.17, 0, 8)); g.add(box(0.016, 0.03, 0.006, M({ color: 0x5aa04a, roughness: 0.6 }), 0, 0.195, 0, 0.003)); return g; }
export function maskBowl() { const g = new THREE.Group(); const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M({ color: 0xffffff, roughness: 0.2, side: THREE.DoubleSide })); bowl.scale.y = 0.6; g.add(bowl); const cr = cyl(0.055, 0.055, 0.004, M({ color: 0x6aa84a, roughness: 0.8 }), 0, -0.01, 0, 20); g.add(cr); return g; }
export function pan() { const g = new THREE.Group(); const m = M({ color: 0x2a2a2e, roughness: 0.2, metalness: 0.7 }); const p = cyl(0.12, 0.1, 0.03, m, 0, 0, 0, 28); g.add(p); const inn = cyl(0.11, 0.11, 0.002, new THREE.MeshStandardMaterial({ color: 0xc8c8d0, roughness: 0.18, metalness: 0.35, envMapIntensity: 1.2 }), 0, 0.016, 0, 28); g.add(inn);
  g.add(box(0.2, 0.018, 0.03, M({ color: 0x1a1a1a, roughness: 0.5 }), 0.21, 0.01, 0, 0.008)); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
export function tube(col = 0xf4f0ea, cap = 0xd88a7a) { const g = new THREE.Group(); g.add(box(0.045, 0.14, 0.02, M({ color: col, roughness: 0.4 }), 0, 0, 0, 0.008)); g.add(cyl(0.012, 0.012, 0.025, M({ color: cap }), 0, 0.08, 0, 10)); g.add(box(0.047, 0.035, 0.022, M({ color: cap }), 0, -0.015, 0)); return g; }
function dentalChair() { const g = new THREE.Group(); const up = M({ color: 0xc8706a, roughness: 0.35 }), base = M({ color: 0xf2f4f6, roughness: 0.25, metalness: 0.1 }), chrome = M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.2 });
  g.add(box(0.7, 0.06, 0.5, base, 0.1, 0.03, 0, 0.02)); g.add(cyl(0.1, 0.12, 0.4, base, 0, 0.25, 0, 18)); // Fuß + Säule
  g.add(box(0.55, 0.1, 0.56, up, 0, 0.5, 0, 0.04)); // Sitz (Blick +x)
  const back = new THREE.Group(); back.position.set(-0.26, 0.52, 0); back.rotation.z = 0.95; g.add(back); back.add(box(0.1, 0.72, 0.52, up, -0.04, 0.36, 0, 0.04)); back.add(box(0.08, 0.2, 0.26, up, -0.04, 0.82, 0, 0.04));
  const leg = new THREE.Group(); leg.position.set(0.26, 0.5, 0); leg.rotation.z = 0.15; g.add(leg); leg.add(box(0.62, 0.08, 0.5, up, 0.31, 0, 0, 0.035));
  for (const s of [-1, 1]) g.add(box(0.35, 0.05, 0.07, up, 0.02, 0.68, s * 0.31, 0.02), box(0.03, 0.16, 0.03, chrome, 0.02, 0.6, s * 0.31));
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g; }


// --- Requisiten Küche ---
export function can(col = 0x3ad06a) { const g = new THREE.Group(); g.add(cyl(0.033, 0.033, 0.12, M({ color: col, roughness: 0.3, metalness: 0.6 }), 0, 0.06, 0, 14)); g.add(cyl(0.028, 0.033, 0.01, M({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.25 }), 0, 0.125, 0, 14)); g.add(box(0.02, 0.05, 0.002, M({ color: 0x111111 }), 0, 0.07, 0.033)); return g; }
export function crate() { const g = new THREE.Group(); const m = M({ color: 0xd8342a, roughness: 0.5 }); g.add(box(0.42, 0.04, 0.3, m, 0, 0.02, 0)); for (const [x, z, w, d] of [[0, 0.15, 0.42, 0.02], [0, -0.15, 0.42, 0.02], [0.21, 0, 0.02, 0.3], [-0.21, 0, 0.02, 0.3]]) g.add(box(w, 0.25, d, m, x, 0.13, z)); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const c = can([0x3ad06a, 0x2a6ad0, 0xe84a8a, 0xf0c02a][(i + j) % 4]); c.position.set(-0.15 + i * 0.1, 0.04, -0.1 + j * 0.1); g.add(c); } return g; }
export function cucumber() { const g = new THREE.Group(); const c = cyl(0.03, 0.03, 0.26, M({ color: 0x2a7a2a, roughness: 0.6 }), 0, 0, 0, 12); c.rotation.z = Math.PI / 2; g.add(c); for (const sx of [-1, 1]) g.add(sphere(0.03, M({ color: 0x2a7a2a, roughness: 0.6 }), sx * 0.13, 0, 0, 10)); return g; }
export function jar() { const g = new THREE.Group(); g.add(cyl(0.06, 0.06, 0.16, new THREE.MeshPhysicalMaterial({ color: 0xc8e8b0, transparent: true, opacity: 0.6, roughness: 0.05 }), 0, 0.08, 0, 18)); for (let i = 0; i < 4; i++) { const c = cyl(0.015, 0.015, 0.12, M({ color: 0x4a7a2a }), -0.025 + (i % 2) * 0.05, 0.08, -0.02 + (i >> 1) * 0.04, 8); g.add(c); } const lid = cyl(0.062, 0.062, 0.03, M({ color: 0xd8b82a, metalness: 0.6, roughness: 0.3 }), 0, 0.175, 0, 18); g.add(lid); g.userData.lid = lid; return g; }
export function bottle2(col = 0x9ad8f8, h = 0.3) { const g = new THREE.Group(); g.add(cyl(0.04, 0.04, h * 0.75, new THREE.MeshPhysicalMaterial({ color: col, transparent: true, opacity: 0.7, roughness: 0.05 }), 0, h * 0.375, 0, 16)); g.add(cyl(0.015, 0.04, h * 0.2, new THREE.MeshPhysicalMaterial({ color: col, transparent: true, opacity: 0.7, roughness: 0.05 }), 0, h * 0.85, 0, 16)); g.add(cyl(0.017, 0.017, 0.03, M({ color: 0x2a6ad0 }), 0, h, 0, 10)); return g; }
export function board() { const g = new THREE.Group(); g.add(box(0.4, 0.02, 0.26, M({ color: 0xc89a60, roughness: 0.7 }), 0, 0.01, 0, 0.008)); for (let i = 0; i < 6; i++) g.add(cyl(0.028, 0.028, 0.01, M({ color: 0x9ad07a, roughness: 0.6 }), -0.12 + i * 0.03, 0.025, 0.05, 12)); return g; }
const steel0 = () => M({ color: 0xd0d4da, metalness: 0.9, roughness: 0.2 });

export function buildLaden(E, kind, ZX) {
  const root = new THREE.Group(); root.name = 'Laden_' + kind; root.position.set(ZX, 0, 0); E.scene.add(root); const r = rng({ schuhe: 31, tanz: 41, drogerie: 51, nagel: 61, parfum: 97 }[kind] ?? 7); const A = {};
  const noCast = []; const add = (o, cast = true) => { root.add(o); if (!cast) noCast.push(o); return o; };
  // --- Raum ---
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, RD * 2), M({ map: kind === 'tanz' ? parkettTex() : floorTex(), roughness: kind === 'tanz' ? 0.35 : 0.25, envMapIntensity: 0.6 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; add(fl);
  const wallM = M({ map: wallTex(), roughness: 0.85, color: { schuhe: 0xf0e4ff, tanz: 0xfff0dc, drogerie: 0xe8f6ff, nagel: 0xffe0ec, parfum: 0xffe8f0 }[kind] ?? 0xffffff });
  const wall = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallM); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; add(m, false); };
  wall(RW * 2, RH, 0, RH / 2, -RD, 0); wall(RD * 2, RH, -RW, RH / 2, 0, Math.PI / 2);
  // rechte Wand: Glaswand mit Tür zum Wartezimmer
  const frameM = M({ color: 0xf2f4f6, roughness: 0.3 }); const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, roughness: 0.03, depthWrite: false, envMapIntensity: 0.6 });
  for (const z of [-RD, -0.8, 0.4, RD]) add(box(0.08, RH, 0.08, frameM, RW, RH / 2, z), false); add(box(0.08, 0.1, RD * 2, frameM, RW, 2.2, 0), false); add(box(0.08, 0.6, RD * 2, frameM, RW, RH - 0.3, 0), false);
  for (const [a, b] of [[-RD, -0.8], [0.4, RD]]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(b - a, 2.15), glassM); gl.rotation.y = -Math.PI / 2; gl.position.set(RW, 1.1, (a + b) / 2); add(gl, false); }
  const doorG = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.1), glassM); doorG.rotation.y = -Math.PI / 2; doorG.position.set(RW, 1.05, -0.2); add(doorG, false); add(box(0.06, 0.3, 0.03, M({ color: 0xb0b8bc, metalness: 0.8, roughness: 0.2 }), RW - 0.04, 1.05, 0.25), false);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, RD * 2), M({ color: 0xf6f8f8 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = RH; add(ceil, false);
  for (const z of [-1.2, 0.6]) { add(box(1.2, 0.04, 0.6, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf4fbff, emissiveIntensity: 0.8 }), 0, RH - 0.02, z), false); const pt = new THREE.PointLight(0xf4f8ff, 1.1, 6, 1.4); pt.position.set(0, RH - 0.3, z); root.add(pt); }
  // Fensterfront (z = +RD): Brüstung, drei große Fenster, Lamellen
  add(box(RW * 2, 0.9, 0.2, wallM, 0, 0.45, RD), false); add(box(RW * 2, 0.5, 0.2, wallM, 0, RH - 0.25, RD), false); for (const x of [-RW, -0.9, 0.9, RW]) add(box(0.22, RH, 0.2, wallM, x, RH / 2, RD), false);
  add(box(RW * 2, 0.04, 0.3, M({ color: 0xffffff, roughness: 0.3 }), 0, 0.92, RD - 0.05), false);
  for (const [a, b] of [[-RW + 0.11, -1.01], [-0.79, 0.79], [1.01, RW - 0.11]]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(b - a, RH - 1.4), glassM); gl.position.set((a + b) / 2, 0.9 + (RH - 1.4) / 2, RD); add(gl, false); add(box(b - a, 0.04, 0.05, frameM, (a + b) / 2, 1.6, RD - 0.02), false);
    for (let i = 0; i < 6; i++) add(box(b - a, 0.02, 0.06, M({ color: 0xf4f4f0, roughness: 0.5 }), (a + b) / 2, RH - 0.52 - i * 0.05, RD - 0.12), false); }
  const pf = plant(0.9); pf.position.set(-1.8, 0.94, RD - 0.15); add(pf); const pf2 = plant(0.8); pf2.position.set(1.9, 0.94, RD - 0.15); add(pf2);
  const steel = M({ color: 0xd0d4da, metalness: 0.9, roughness: 0.2 }); const lm = M({ color: 0xf2f4f6, roughness: 0.3, metalness: 0.2 });
  // rechte Wand massiv (statt Glaswand) mit Tür, Kalender
  add(box(0.1, RH, RD * 2, wallM, RW + 0.05, RH / 2, 0), false); add(box(0.06, 2.05, 0.9, M({ color: 0xe8e0d0, roughness: 0.6 }), RW - 0.02, 1.03, -0.3)); add(box(0.04, 0.05, 0.14, steel, RW - 0.06, 1.0, 0.05));
  furnish(kind, add, A, r, M, box, cyl, sphere, plant);
  noCast.forEach(o => o.traverse(m => { if (m.isMesh) m.castShadow = false; }));
  // --- Draußen: Praxisgebäude (Front bei z = RD) ---
  const bld = new THREE.Group(); bld.position.set(1.4, 0, RD); add(bld); const BW = 9.0;
  const facM = M({ color: 0xf2f0ea, roughness: 0.9 }); bld.add(box(BW, 10.5 - RH, 0.3, facM, 0, RH + (10.5 - RH) / 2, -0.12)); // Obergeschosse; das Erdgeschoss bilden Praxis- und Wartezimmer-Front
  bld.add(box(0.6, RH, 0.3, facM, -BW / 2 + 0.3, RH / 2, -0.12)); bld.add(box(0.3, RH, 0.3, facM, BW / 2 - 0.15, RH / 2, -0.12));
  for (let fy = 4.2; fy < 10; fy += 2.7) for (const fx of [-3.2, -1.6, 0, 1.6, 3.2]) { bld.add(box(0.9, 1.3, 0.06, M({ color: 0x8ab0c8, roughness: 0.15, metalness: 0.4 }), fx, fy, 0.06)); bld.add(box(1.04, 0.08, 0.14, M({ color: 0xf4f2ea }), fx, fy - 0.7, 0.1)); }
  const roofS = gable(BW + 0.6, 2.4, 8.4, M({ map: T.roof(0x5a6a7a, 3, 2) })); roofS.position.set(0, 10.5, -4.1); bld.add(roofS); bld.add(box(BW, 10.5 - RH, 8, facM, 0, RH + (10.5 - RH) / 2, -4.4));
  { // Eingang rechts neben dem Fensterband: Wand mit Türöffnung, Windfang dahinter, Tür mit Glas an Scharnier (A.tuer.rotation.y < 0 = offen)
    const ew = M({ color: 0xf2f0ea, roughness: 0.9 }); const xL = RW + 0.05 - 1.4, xR = BW / 2 - 0.3; // in bld-Koordinaten (bld bei x = 1,4)
    bld.add(box(2.7 - xL, RH, 0.3, ew, (xL + 2.7) / 2, RH / 2, -0.12)); bld.add(box(xR - 3.9, RH, 0.3, ew, (3.9 + xR) / 2, RH / 2, -0.12)); bld.add(box(1.2, RH - 2.3, 0.3, ew, 3.3, 2.3 + (RH - 2.3) / 2, -0.12));
    bld.add(box(1.2, 2.3, 0.05, M({ color: 0x3a2a20, roughness: 0.8 }), 3.3, 1.15, -1.6)); bld.add(box(0.05, 2.3, 1.5, ew, 2.72, 1.15, -0.85)); bld.add(box(0.05, 2.3, 1.5, ew, 3.88, 1.15, -0.85)); bld.add(box(1.2, 0.05, 1.5, ew, 3.3, 2.3, -0.85)); bld.add(box(1.2, 0.03, 1.5, M({ color: 0x5a3a2a }), 3.3, 0.13, -0.85));
    const lamp = new THREE.MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffc070, emissiveIntensity: 1.2 }); bld.add(box(0.5, 0.04, 0.3, lamp, 3.3, 2.26, -0.8));
    const fr = M({ color: 0x2a2c30, roughness: 0.4, metalness: 0.4 }); for (const sx of [2.7, 3.9]) bld.add(box(0.08, 2.32, 0.34, fr, sx, 1.16, -0.1)); bld.add(box(1.28, 0.1, 0.34, fr, 3.3, 2.32, -0.1));
    const tuer = new THREE.Group(); tuer.position.set(2.75, 0.12, 0.02); bld.add(tuer); A.tuer = tuer;
    tuer.add(box(1.1, 2.15, 0.06, M({ color: 0x2a2c30, roughness: 0.5 }), 0.55, 1.08, 0)); tuer.add(box(0.7, 1.3, 0.02, new THREE.MeshPhysicalMaterial({ color: 0xd8ecf8, transparent: true, opacity: 0.3, roughness: 0.03, depthWrite: false }), 0.55, 1.25, 0.04));
    tuer.add(box(0.05, 0.4, 0.06, M({ color: 0xd8b060, metalness: 0.9, roughness: 0.2 }), 0.98, 1.05, 0.08));
    bld.add(box(1.6, 0.12, 1.0, M({ color: 0xb8b2a6 }), 3.3, 0.18, 0.5));
  }
  { const SG = { schuhe: ['ABSATZLIEBE', '#2a1a3a', '#ff8ac8'], tanz: ['TANZSCHULE TAKTGEFÜHL', '#1a2a4a', '#f4e2a8'], drogerie: ['DROGERIE RÖSCHEN', '#ffffff', '#d8406a'], nagel: ['GLITZERHAND NAILS', '#fbe8f0', '#c8306a'], parfum: ['DUFTZAUBER', '#f8eef4', '#8a5aa8'] }[kind]; const sgn = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.8), M({ map: signTex(SG[0], SG[1], SG[2], 1024, 200, SG[0].length > 14 ? 78 : 110) })); A.sign = sgn; sgn.position.set(-1.4, 3.25, 0.06); bld.add(sgn); }
  const fcols = [0xf0d8a8, 0xd8b8a0, 0xc8d8e0, 0xe8c8c0, 0xd0e0c0, 0xf0e0c8, 0xc8c0d8];
  const shops = [null, { name: 'APOTHEKE', bg: '#d8342a', fg: '#ffffff' }, null, { name: 'BÄCKEREI', bg: '#c8963a', fg: '#ffffff', awning: stripes('#c8963a', '#f4f0e6') }, null, { name: 'BUCHLADEN', bg: '#3a5a8a', fg: '#ffffff' }];
  let xr2 = 1.4 + BW / 2 + 0.05, xl = 1.4 - BW / 2 - 0.05; let si = 0;
  for (let i = 0; i < 6; i++) { const w = 5 + r() * 2.5, h = 9 + r() * 4; const sh = shops[si++ % shops.length]; const fr = facade(w, h, fcols[i % fcols.length], r, sh); fr.position.set(xr2 + w / 2, 0, RD); add(fr); if (sh) (A.shops = A.shops || {})[sh.name] = fr; xr2 += w + 0.05; }
  for (let i = 0; i < 6; i++) { const w = 5 + r() * 2.5, h = 9 + r() * 4; const fr = facade(w, h, fcols[(i + 3) % fcols.length], r, shops[si++ % shops.length]); fr.position.set(xl - w / 2, 0, RD); add(fr); xl -= w + 0.05; }
  const ground = (w, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; add(m); return m; };
  ground(110, 3.0, M({ map: paving(), roughness: 0.85 }), 0, 0.12, RD + 1.5); add(box(110, 0.14, 0.18, M({ color: 0xa8a49a }), 0, 0.06, RD + 3.05));
  ground(110, 7.0, M({ map: asphalt(), roughness: 0.9 }), 0, 0.0, RD + 6.6); for (let i = -27; i < 27; i++) add(box(1.6, 0.01, 0.12, M({ color: 0xf4f4f0 }), i * 4, 0.012, RD + 6.6));
  for (let i = 0; i < 6; i++) add(box(0.5, 0.01, 3.2, M({ color: 0xf4f4f0 }), 8 + i * 0.9, 0.013, RD + 6.6)); // Zebrastreifen
  add(box(110, 0.14, 0.18, M({ color: 0xa8a49a }), 0, 0.06, RD + 10.15)); ground(110, 3.0, M({ map: paving(), roughness: 0.85 }), 0, 0.12, RD + 11.6);
  let xo = -55; let k = 0; while (xo < 55) { const w = 5.5 + r() * 2.5, h = 8 + r() * 6; const fr = facade(w, h, fcols[(k + 2) % fcols.length], r, k % 4 === 1 ? shops[(k >> 2) % 4] : null); fr.rotation.y = Math.PI; fr.position.set(xo + w / 2, 0, RD + 13.1); add(fr); xo += w + 0.05; k++; }
  for (let i = -6; i <= 6; i++) { const t1 = tree(r, 5 + r()); t1.position.set(i * 8 + 7, 0.1, RD + 2.6); add(t1); (A.near = A.near || []).push(t1); const t2 = tree(r, 5 + r()); t2.position.set(i * 8 - 1, 0.1, RD + 10.6); add(t2); const l = lamp(); l.position.set(i * 8 + 5.5, 0.1, RD + 2.75); add(l); A.near.push(l); }
  const carCols = [0xd8342a, 0x2a6ad0, 0xf0f0f0, 0x2a2a2a, 0x3a8a3a, 0xf0c02a, 0x8a8a90];
  for (let i = -6; i <= 6; i++) { if (i === 0 || i === 1) continue; const c = car(carCols[(i + 13) % carCols.length]); c.position.set(i * 6.5 + 1, 0, RD + 4.0); add(c); A.near.push(c); }
  for (let i = -5; i <= 5; i++) { const c = car(carCols[(i + 20) % carCols.length]); c.rotation.y = Math.PI; c.position.set(i * 7.3 - 2, 0, RD + 9.2); add(c); }
  ground(220, 240, M({ map: T.grass(0x6aae4a, 40) }), 0, -0.03, 0);
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; const R = 62 + r() * 12; const w = 8 + r() * 6, h = 10 + r() * 14; const b = box(w, h, 8, M({ color: fcols[i % fcols.length], roughness: 0.95 }), Math.cos(a) * R, h / 2, Math.sin(a) * R); b.rotation.y = -a; add(b); }
  for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; const R = 92 + r() * 14; const t = tree(r, 9 + r() * 5); t.scale.setScalar(1.7); t.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); t.traverse(m => { if (m.isMesh) m.castShadow = false; }); add(t); }   // Wald statt grüner Hügel (Nils 13.12.)
  for (const sx of [-1, 1]) { const q = facade(17, 12, fcols[(sx + 3) % fcols.length], r, null); q.rotation.y = -sx * Math.PI / 2; q.position.set(sx * 56, 0, RD + 6.6); add(q); }   // Straßenabschluss: Häuser quer am Ende

  root.updateMatrixWorld(true);
  const Z = { root, A, RW, RD, RH };
  return Z;
}


export const LX = { schuhe: 650, tanz: 850, drogerie: 1050, nagel: 1250, parfum: 1450 };
// Parkett (Tanzschule)
function parkettTex() { const [c, x] = cv(512, 512); const r = rng(33); for (let j = 0; j < 16; j++) for (let i = -1; i < 4; i++) { const off = (j % 2) * 64; const v = 150 + r() * 40; x.fillStyle = `rgb(${v + 40},${v},${v - 50})`; x.fillRect(i * 128 + off, j * 32, 128, 32);
  x.strokeStyle = 'rgba(60,30,10,0.35)'; x.lineWidth = 2; x.strokeRect(i * 128 + off, j * 32, 128, 32); for (let k = 0; k < 6; k++) { x.strokeStyle = `rgba(90,50,20,${0.08 + r() * 0.1})`; x.beginPath(); const yy = j * 32 + 4 + r() * 24; x.moveTo(i * 128 + off, yy); x.lineTo(i * 128 + off + 128, yy + (r() - 0.5) * 4); x.stroke(); } }
  return ctex(c, 3, 3); }
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// ---------- Requisiten Staffel 2 (exportiert) ----------
export function heelShoe(col = 0xc81e2a) { const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.25, clearcoat: 0.8 }); // Spitze nach +z, Absatz hinten, Höhe ~0,1
  const sole = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.008, 0.21), M({ color: 0x1a1a1a, roughness: 0.5 })); sole.position.set(0, 0.06, 0.02); sole.rotation.x = 0.42; g.add(sole);
  const toe = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); toe.scale.set(0.85, 0.55, 1.45); toe.position.set(0, 0.022, 0.085); g.add(toe);
  const back = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.038, 0.05, 20, 1, true, -Math.PI * 0.65, Math.PI * 1.3), m); back.material = m.clone(); back.material.side = THREE.DoubleSide; back.position.set(0, 0.12, -0.065); back.rotation.y = Math.PI; g.add(back);
  const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.004, 0.1, 10), m); heel.position.set(0, 0.05, -0.075); g.add(heel); const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.006, 8), M({ color: 0x111111 })); tip.position.set(0, 0.003, -0.075); g.add(tip);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
export function flatShoe(col) { const g = new THREE.Group(); const m = M({ color: col, roughness: 0.5 }); g.add(box(0.08, 0.05, 0.22, m, 0, 0.025, 0, 0.02)); g.add(box(0.082, 0.012, 0.225, M({ color: 0xf0f0f0 }), 0, 0.006, 0, 0.004)); return g; }
export function polish(col) { const g = new THREE.Group(); g.add(cyl(0.016, 0.016, 0.035, new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.92 }), 0, 0.0175, 0, 14)); g.add(cyl(0.007, 0.009, 0.035, M({ color: 0x111111, roughness: 0.3 }), 0, 0.052, 0, 10)); return g; }
export function uvLamp() { const g = new THREE.Group(); const w = M({ color: 0xf6f4f2, roughness: 0.3, side: THREE.DoubleSide }); const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 28, 1, true, -Math.PI / 2, Math.PI), w); arch.rotation.x = Math.PI / 2; g.add(arch);
  g.add(box(0.26, 0.012, 0.2, M({ color: 0xf6f4f2, roughness: 0.3 }), 0, 0.002, 0)); const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.16), new THREE.MeshBasicMaterial({ color: 0x8a6aff, transparent: true, opacity: 0.55, side: THREE.DoubleSide })); glow.rotation.x = Math.PI / 2; glow.position.y = 0.11; g.add(glow); g.userData.glow = glow;
  const pl = new THREE.PointLight(0x7a5aff, 0.6, 0.6, 2); pl.position.y = 0.06; g.add(pl); g.userData.light = pl; return g; }
export function nailFile() { const g = new THREE.Group(); g.add(box(0.012, 0.12, 0.003, M({ color: 0xe8a0b8, roughness: 0.9 }), 0, 0, 0, 0.002)); return g; }
export function vacuum() { const g = new THREE.Group(); const red = M({ color: 0xd8342a, roughness: 0.4 }), blk = M({ color: 0x222226, roughness: 0.5 }); // Bodenstaubsauger, Griff oben bei y ≈ 0,98
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), red); body.scale.set(1, 0.75, 1.3); body.position.set(0, 0.13, -0.25); g.add(body); for (const sx of [-1, 1]) { const wh = cyl(0.06, 0.06, 0.03, blk, sx * 0.15, 0.06, -0.3, 16); wh.rotation.z = Math.PI / 2; g.add(wh); }
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0.2, -0.12), V(0, 0.35, 0.0), V(0, 0.55, 0.05)]), 20, 0.022, 8), blk); g.add(hose);
  const rod = cyl(0.016, 0.016, 0.9, M({ color: 0xc8ccd2, metalness: 0.8, roughness: 0.3 }), 0, 0.5, 0.12, 10); rod.rotation.x = -0.12; g.add(rod); g.add(box(0.26, 0.04, 0.08, blk, 0, 0.03, 0.18, 0.01)); g.add(box(0.03, 0.1, 0.04, blk, 0, 0.98, 0.05, 0.01));
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
export function phoneJail() { const g = new THREE.Group(); const glass = new THREE.MeshPhysicalMaterial({ color: 0xdff0ff, transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false }); // durchsichtige Box mit Zeitschloss
  g.add(box(0.2, 0.2, 0.14, glass, 0, 0.1, 0)); g.add(box(0.21, 0.04, 0.15, M({ color: 0x2a2a30, roughness: 0.4 }), 0, 0.22, 0, 0.01)); const [c, x] = cv(128, 48); x.fillStyle = '#0a1a10'; x.fillRect(0, 0, 128, 48); x.fillStyle = '#3aff8a'; x.font = 'bold 34px monospace'; x.textAlign = 'center'; x.fillText('09:59', 64, 36);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.035), new THREE.MeshBasicMaterial({ map: ctex(c), toneMapped: false })); scr.position.set(0, 0.22, 0.076); g.add(scr); g.userData.screen = { c, x, tex: scr.material.map }; return g; }
export function catBed() { const g = new THREE.Group(); const m = M({ color: 0xe8a0b8, roughness: 0.95 }); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 12, 32), m); rim.rotation.x = Math.PI / 2; rim.position.y = 0.07; g.add(rim); g.add(cyl(0.22, 0.22, 0.05, M({ color: 0xf6e0ea, roughness: 1 }), 0, 0.025, 0, 28)); return g; }
export function carton(w = 0.5, h = 0.35, d = 0.4, open = true) { const g = new THREE.Group(); const m = M({ color: 0xc89a60, roughness: 0.85 }); g.add(box(w, 0.01, d, m, 0, 0.005, 0)); for (const sx of [-1, 1]) { g.add(box(0.01, h, d, m, sx * w / 2, h / 2, 0)); g.add(box(w, h, 0.01, m, 0, h / 2, sx * d / 2)); }
  if (open) for (const sx of [-1, 1]) { const fg = new THREE.Group(); fg.position.set(0, h, sx * d / 2); fg.rotation.x = sx * 0.9; const f = box(w, 0.008, d / 2, m, 0, 0, sx * d / 4); fg.add(f); g.add(fg); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
export function sprayCan(col = 0xe86aa0) { const g = new THREE.Group(); g.add(cyl(0.028, 0.028, 0.18, M({ color: col, roughness: 0.3, metalness: 0.5 }), 0, 0.09, 0, 16)); g.add(cyl(0.02, 0.026, 0.03, M({ color: 0xf0f0f0, roughness: 0.3 }), 0, 0.195, 0, 14)); g.add(box(0.012, 0.012, 0.012, M({ color: 0x222222 }), 0, 0.215, 0.012)); return g; }
export function flacon(col = 0xf2d6a8) { const g = new THREE.Group(); g.add(box(0.07, 0.08, 0.035, new THREE.MeshPhysicalMaterial({ color: col, transparent: true, opacity: 0.78, roughness: 0.04, clearcoat: 1 }), 0, 0.04, 0, 0.01)); g.add(cyl(0.012, 0.012, 0.015, M({ color: 0xd8b060, metalness: 0.9, roughness: 0.2 }), 0, 0.088, 0, 12)); g.add(sphere(0.016, M({ color: 0xf4f0ec, roughness: 0.3 }), 0, 0.11, 0, 14)); return g; }
export function scentStrip() { const g = new THREE.Group(); g.add(box(0.012, 0.13, 0.001, M({ color: 0xfaf8f4, roughness: 0.9 }), 0, 0, 0)); return g; }
export function rosePin() { const g = new THREE.Group(); const w = M({ color: 0xfbf8f4, roughness: 0.6, side: THREE.DoubleSide }); for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.016 - i * 0.0012, 12, 8, 0, Math.PI * 1.3), w); p.rotation.set(0.3 + i * 0.25, i * 0.9, 0); p.scale.set(1, 0.9, 0.6); g.add(p); }
  for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 6), M({ color: 0x3a8a3a, roughness: 0.6 })); l.scale.set(0.5, 1.3, 0.2); l.position.set(sx * 0.016, -0.018, -0.004); l.rotation.z = sx * 0.7; g.add(l); } g.add(cyl(0.002, 0.002, 0.05, M({ color: 0x2a6a2a }), 0, -0.035, 0, 6)); return g; }
export function hairClip(col = 0x2a2a2a) { const g = new THREE.Group(); const m = M({ color: col, roughness: 0.4, metalness: 0.4 }); g.add(box(0.004, 0.003, 0.05, m, 0, 0, 0)); g.add(box(0.004, 0.003, 0.045, m, 0, 0.004, 0.002)); return g; }
export function makeupBag() { const g = new THREE.Group(); const m = M({ color: 0xe8a0b8, roughness: 0.8 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 12), m); b.scale.set(1.2, 0.6, 0.6); b.position.y = 0.07; g.add(b); g.add(box(0.26, 0.008, 0.01, M({ color: 0xd8b060, metalness: 0.8 }), 0, 0.14, 0)); return g; }
// Einrichtung je Laden
function furnish(kind, add, A, r, M, box, cyl, sphere, plant) {
  const white = M({ color: 0xf8f4f6, roughness: 0.3 }), gold = M({ color: 0xd8b060, roughness: 0.3, metalness: 0.8 }), wood = M({ color: 0xb8865a, roughness: 0.55 }), glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.15, roughness: 0.03, depthWrite: false });
  const mirrorM = new THREE.MeshStandardMaterial({ color: 0xc8d8e8, metalness: 0.92, roughness: 0.06 });
  if (kind === 'schuhe') {
    // Wandregale voller Schuhe (Rückwand + linke Wand), Podest mit den roten Heels unter einem Spot, Anprobe-Bänke, Bodenspiegel, Kasse
    const cols = [0xc81e2a, 0x1a1a1a, 0xe8c0a0, 0x2a6ad0, 0xf0f0f0, 0xd8b060, 0xe86aa0, 0x6a3a1c, 0x3a8a5a];
    for (let lv = 0; lv < 5; lv++) { add(box(4.4, 0.03, 0.34, white, 0.3, 0.45 + lv * 0.42, -2.2)); for (let i = 0; i < 16; i++) { const sh = (i + lv) % 3 === 0 ? heelShoe(cols[(i * 3 + lv) % cols.length]) : flatShoe(cols[(i * 5 + lv) % cols.length]); sh.position.set(-1.8 + i * 0.27, 0.465 + lv * 0.42, -2.18); sh.rotation.y = 0.5 + (i % 2) * 0.2; sh.scale.setScalar(0.9); add(sh); } }
    add(box(4.5, 2.4, 0.05, M({ color: 0xf0e4ff, roughness: 0.6 }), 0.3, 1.3, -2.38));
    for (let lv = 0; lv < 4; lv++) { add(box(0.34, 0.03, 3.2, white, -2.42, 0.55 + lv * 0.45, -0.2)); for (let i = 0; i < 11; i++) { const sh = (i + lv) % 2 ? heelShoe(cols[(i + lv * 2) % cols.length]) : flatShoe(cols[(i * 2 + lv) % cols.length]); sh.position.set(-2.4, 0.565 + lv * 0.45, -1.6 + i * 0.28); sh.rotation.y = Math.PI / 2 + 0.3; sh.scale.setScalar(0.9); add(sh); } }
    const pod = new THREE.Group(); pod.position.set(0.2, 0, -0.6); add(pod); pod.add(cyl(0.35, 0.38, 0.55, white, 0, 0.275, 0, 32)); pod.add(cyl(0.36, 0.36, 0.02, gold, 0, 0.56, 0, 32)); const h1 = heelShoe(0xc81e2a), h2 = heelShoe(0xc81e2a); h1.position.set(-0.07, 0.57, 0); h2.position.set(0.08, 0.57, 0.03); h2.rotation.y = -0.3; h1.rotation.y = 0.2; pod.add(h1, h2); A.podest = pod; A.redHeels = [h1, h2];
    const spot = new THREE.SpotLight(0xfff2e0, 3, 3.5, 0.35, 0.5, 1.5); spot.position.set(0.2, 2.7, -0.6); spot.target.position.set(0.2, 0.55, -0.6); add(spot, false); add(spot.target, false);
    for (const [x, z, ry] of [[-1.2, 0.8, 0], [1.3, 0.2, Math.PI / 2]]) { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; add(b); b.add(box(1.2, 0.1, 0.45, M({ color: 0xe86aa0, roughness: 0.7 }), 0, 0.45, 0, 0.04)); for (const sx of [-1, 1]) b.add(box(0.06, 0.4, 0.4, white, sx * 0.55, 0.2, 0)); }
    A.bench = [-1.2, 0.8];
    const fm = new THREE.Group(); fm.position.set(-0.4, 0, 1.4); fm.rotation.set(-0.15, Math.PI + 0.3, 0); add(fm); fm.add(box(0.5, 0.6, 0.03, gold, 0, 0.35, 0)); fm.add(box(0.44, 0.54, 0.01, mirrorM, 0, 0.35, 0.02)); A.bodenspiegel = fm;
    const kasse = new THREE.Group(); kasse.position.set(1.7, 0, -1.4); add(kasse); kasse.add(box(1.2, 1.0, 0.55, white, 0, 0.5, 0, 0.02)); kasse.add(box(1.25, 0.04, 0.6, gold, 0, 1.02, 0)); kasse.add(box(0.3, 0.2, 0.25, M({ color: 0x2a2c30 }), 0.3, 1.14, 0, 0.02)); A.kasse = kasse;
    for (let i = 0; i < 5; i++) add(box(0.3, 0.12, 0.18, M({ color: [0xf0e4ff, 0xffd8e8, 0xd8e8ff][i % 3], roughness: 0.6 }), -0.4 + (i % 3) * 0.32, 0.06 + Math.floor(i / 3) * 0.12, 1.9));
    for (const x of [-1.2, 0.3, 1.8]) { const pl = new THREE.PointLight(0xfff4f8, 0.45, 4, 1.6); pl.position.set(x, 2.4, -0.4); add(pl, false); }
  } else if (kind === 'tanz') {
    // Tanzsaal: Spiegelwand hinten mit Stange, Discokugel, Stühle an der linken Wand, Musikanlage, Plakat „Walzer – Grundschritt“
    add(box(5.1, 2.2, 0.03, mirrorM, 0, 1.25, -2.36)); add(box(5.2, 0.06, 0.06, gold, 0, 2.38, -2.34));
    const barre = cyl(0.025, 0.025, 4.8, wood, 0, 1.0, -2.2, 12); barre.rotation.z = Math.PI / 2; add(barre); for (const x of [-2.2, 0, 2.2]) add(box(0.03, 0.05, 0.16, gold, x, 1.0, -2.28));
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 2), new THREE.MeshStandardMaterial({ color: 0xe0e4ea, metalness: 1, roughness: 0.15, flatShading: true })); ball.position.set(0, 2.45, 0); add(ball); add(cyl(0.004, 0.004, 0.3, M({ color: 0x222222 }), 0, 2.7, 0, 6), false); A.discokugel = ball;
    for (let i = 0; i < 6; i++) { const ch = new THREE.Group(); ch.position.set(-2.3, 0, -1.6 + i * 0.6); ch.rotation.y = Math.PI / 2; add(ch); ch.add(box(0.42, 0.05, 0.42, M({ color: 0x8a2a4a, roughness: 0.7 }), 0, 0.46, 0, 0.02)); ch.add(box(0.42, 0.45, 0.05, wood, 0, 0.72, -0.19, 0.02)); for (const [ax, az] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) ch.add(cyl(0.015, 0.015, 0.45, wood, ax, 0.22, az, 6)); }
    const anl = new THREE.Group(); anl.position.set(2.0, 0, -1.8); add(anl); for (const sx of [-1, 1]) { anl.add(box(0.3, 0.7, 0.3, M({ color: 0x1a1a1e, roughness: 0.5 }), sx * 0.45, 0.35, 0, 0.02)); const mem = cyl(0.09, 0.09, 0.02, M({ color: 0x3a3a40 }), sx * 0.45, 0.45, 0.16, 20); mem.rotation.x = Math.PI / 2; anl.add(mem); } anl.add(box(0.5, 0.15, 0.3, M({ color: 0x2a2a30 }), 0, 0.85, 0, 0.02));
    const [c, x] = cv(512, 680); x.fillStyle = '#fbf4e4'; x.fillRect(0, 0, 512, 680); x.fillStyle = '#1a2a4a'; x.font = 'bold 56px Poppins'; x.textAlign = 'center'; x.fillText('WALZER', 256, 80); x.font = 'bold 30px Poppins'; x.fillText('Grundschritt', 256, 125);
    for (let i = 0; i < 6; i++) { const px = 160 + (i % 2) * 190, py = 200 + Math.floor(i / 2) * 150; x.fillStyle = i % 2 ? '#d84a7a' : '#2a6ad0'; x.beginPath(); x.ellipse(px, py, 34, 58, 0.3, 0, 7); x.fill(); x.fillStyle = '#1a2a4a'; x.font = 'bold 40px Poppins'; x.fillText(String(i % 3 + 1), px, py + 14); }
    const po = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.8), M({ map: ctex(c) })); po.position.set(-2.58, 1.6, 1.4); po.rotation.y = Math.PI / 2; add(po, false);
    for (const x2 of [-1.5, 0, 1.5]) { const pl = new THREE.PointLight(0xffe8c8, 0.5, 4.5, 1.5); pl.position.set(x2, 2.4, 0); add(pl, false); }
  } else if (kind === 'drogerie') {
    // Regalreihen mit bunten Produkten, Schminktisch mit Spiegel + Glühbirnen (A.schminktisch), Hocker (A.hocker)
    const pc = [0xe86aa0, 0xf4f0ea, 0x6ac0f0, 0xf0c02a, 0x8ad08a, 0xc8a0e8, 0xf08a5a, 0xffffff];
    for (let lv = 0; lv < 5; lv++) { add(box(4.4, 0.03, 0.34, white, 0.3, 0.4 + lv * 0.4, -2.2)); for (let i = 0; i < 30; i++) { const h = 0.08 + ((i * 7 + lv) % 5) * 0.02; const o = (i + lv) % 3 === 0 ? cyl(0.025, 0.025, h, M({ color: pc[(i + lv * 3) % pc.length], roughness: 0.3 }), -1.85 + i * 0.145, 0.415 + lv * 0.4 + h / 2, -2.18, 10) : box(0.1, h, 0.06, M({ color: pc[(i * 3 + lv) % pc.length], roughness: 0.5 }), -1.85 + i * 0.145, 0.415 + lv * 0.4 + h / 2, -2.18); add(o); } }
    add(box(4.5, 2.4, 0.05, M({ color: 0xe8f6ff, roughness: 0.6 }), 0.3, 1.3, -2.38));
    for (const zx of [-1.0, 0.1]) { const sh = new THREE.Group(); sh.position.set(-0.9, 0, zx); add(sh); sh.add(box(2.0, 1.5, 0.35, white, 0, 0.75, 0, 0.02)); for (let lv = 0; lv < 4; lv++) for (let i = 0; i < 13; i++) for (const sz of [-1, 1]) { const h = 0.07 + ((i + lv) % 4) * 0.02; sh.add(box(0.1, h, 0.05, M({ color: pc[(i * 5 + lv + (sz > 0 ? 3 : 0)) % pc.length], roughness: 0.45 }), -0.9 + i * 0.15, 0.2 + lv * 0.36 + h / 2, sz * 0.2)); } }
    const mt = new THREE.Group(); mt.position.set(1.6, 0, -0.2); mt.rotation.y = -Math.PI / 2; add(mt); A.schminktisch = mt;
    mt.add(box(1.3, 0.05, 0.55, white, 0, 0.78, 0, 0.02)); mt.add(box(1.3, 0.72, 0.5, white, 0, 0.38, 0.0, 0.02)); mt.add(box(0.9, 0.85, 0.03, white, 0, 1.3, -0.24)); mt.add(box(0.8, 0.75, 0.01, mirrorM, 0, 1.3, -0.22));
    const bulb = new THREE.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0xffe8b0, emissiveIntensity: 1.6 }); for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) mt.add(sphere(0.025, bulb, sx * 0.47, 0.95 + i * 0.17, -0.22, 10)); const ml = new THREE.PointLight(0xfff0d8, 0.9, 2.2, 1.6); ml.position.set(0, 1.3, 0.2); mt.add(ml);
    for (let i = 0; i < 9; i++) mt.add(cyl(0.012, 0.012, 0.09, M({ color: pc[i % pc.length], roughness: 0.3 }), -0.5 + i * 0.12, 0.85, 0.12, 8));
    const stool = new THREE.Group(); stool.position.set(1.0, 0, -0.2); add(stool); stool.add(cyl(0.2, 0.2, 0.08, M({ color: 0xe86aa0, roughness: 0.5 }), 0, 0.62, 0, 20)); stool.add(cyl(0.03, 0.03, 0.6, gold, 0, 0.3, 0, 8)); stool.add(cyl(0.18, 0.2, 0.03, gold, 0, 0.015, 0, 16)); A.hocker = [1.0, 0, -0.2];
    for (const x2 of [-1.2, 0.3, 1.8]) { const pl = new THREE.PointLight(0xf4fbff, 0.45, 4, 1.6); pl.position.set(x2, 2.4, -0.4); add(pl, false); }
  } else if (kind === 'nagel') {
    // Nagelstudio: zwei Manikür-Tische mit Lampe + UV-Lampe (A.tische[i].userData.uv), Lackwand, Polsterstühle, Wartesofa, Neon-Ring
    const pc = [0xe8306a, 0xf2c6c4, 0xd84a7a, 0xffffff, 0xc8a0e8, 0xf08a5a, 0x8ad0e8, 0xd8b060, 0x2a1a2a, 0xe86aa0, 0xa8306a, 0xf4e0d8];
    add(box(4.5, 2.4, 0.05, M({ color: 0xffe0ec, roughness: 0.6 }), 0.3, 1.3, -2.38));
    for (let lv = 0; lv < 8; lv++) { add(box(3.0, 0.02, 0.12, white, -0.4, 0.75 + lv * 0.2, -2.3)); for (let i = 0; i < 22; i++) { const pb = polish(pc[(i + lv * 5) % pc.length]); pb.position.set(-1.8 + i * 0.13, 0.76 + lv * 0.2, -2.28); add(pb); } }
    A.tische = [];
    for (const [x, z] of [[-0.9, -0.5], [1.1, -0.5]]) { const t = new THREE.Group(); t.position.set(x, 0, z); add(t); A.tische.push(t); t.add(box(1.0, 0.04, 0.55, white, 0, 0.76, 0, 0.02)); t.add(box(0.95, 0.72, 0.5, M({ color: 0xf4e4ec, roughness: 0.5 }), 0, 0.37, 0, 0.02));
      t.add(box(0.3, 0.05, 0.2, M({ color: 0xfbe8f0, roughness: 0.9 }), 0, 0.8, 0.05, 0.02)); const uv = uvLamp(); uv.position.set(0.32, 0.79, -0.05); uv.scale.setScalar(0.85); t.add(uv); t.userData.uv = uv;
      const arm = cyl(0.012, 0.012, 0.5, gold, -0.4, 1.02, -0.18, 8); arm.rotation.z = 0.5; t.add(arm); const lh = cyl(0.07, 0.04, 0.06, white, -0.28, 1.22, -0.05, 16); lh.rotation.x = 0.6; t.add(lh);
      for (const sz of [-1, 1]) { const ch = new THREE.Group(); ch.position.set(0, 0, sz * 0.62); ch.rotation.y = sz > 0 ? Math.PI : 0; t.add(ch); ch.add(box(0.5, 0.12, 0.5, M({ color: 0xe86aa0, roughness: 0.6 }), 0, 0.48, 0, 0.05)); ch.add(box(0.5, 0.5, 0.1, M({ color: 0xe86aa0, roughness: 0.6 }), 0, 0.78, -0.22, 0.05)); ch.add(cyl(0.04, 0.2, 0.42, gold, 0, 0.21, 0, 12)); } }
    const sofa = new THREE.Group(); sofa.position.set(-2.0, 0, 1.3); sofa.rotation.y = Math.PI / 2; add(sofa); sofa.add(box(1.4, 0.4, 0.6, M({ color: 0xf2c6c4, roughness: 0.9 }), 0, 0.25, 0, 0.08)); sofa.add(box(1.4, 0.5, 0.15, M({ color: 0xf2c6c4, roughness: 0.9 }), 0, 0.6, -0.25, 0.06));
    const neon = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 8, 40), new THREE.MeshStandardMaterial({ color: 0xff8ac8, emissive: 0xff5aa8, emissiveIntensity: 2 })); neon.position.set(1.6, 1.9, -2.34); add(neon, false);
    for (const x2 of [-1.0, 0.8]) { const pl = new THREE.PointLight(0xfff0f6, 0.5, 4, 1.6); pl.position.set(x2, 2.4, -0.3); add(pl, false); }
  } else {
    // Parfümerie: Glasvitrinen + Wandregale mit vielen Flakons, Spiegel, Theke
    const white = M({ color: 0xf8f4f6, roughness: 0.3 }), gold = M({ color: 0xd8b060, roughness: 0.3, metalness: 0.8 }), glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.15, roughness: 0.03, depthWrite: false });
    const cols = [0xf0b0d0, 0xb0d8f0, 0xf0d890, 0xc8f0c0, 0xe0c0f0, 0xf4c8a0, 0x9ad0d8];
    const flakon = (x, y, z, i, s = 1) => { const g = new THREE.Group(); g.position.set(x, y, z); add(g); g.add(box(0.06 * s, 0.09 * s, 0.035 * s, new THREE.MeshPhysicalMaterial({ color: cols[i % cols.length], transparent: true, opacity: 0.8, roughness: 0.05 }), 0, 0.045 * s, 0, 0.008)); g.add(cyl(0.012 * s, 0.012 * s, 0.03 * s, gold, 0, 0.1 * s, 0, 8)); return g; };
    for (const [x0, w] of [[-2.55, 0]]) {} // (Platzhalter)
    for (let lv = 0; lv < 5; lv++) { add(box(4.4, 0.03, 0.32, white, 0.3, 0.7 + lv * 0.38, -2.22)); for (let i = 0; i < 26; i++) flakon(-1.85 + i * 0.17, 0.72 + lv * 0.38, -2.2, i + lv * 3); }
    add(box(4.5, 2.4, 0.05, M({ color: 0xf4e4ec, roughness: 0.6 }), 0.3, 1.3, -2.38));
    for (let lv = 0; lv < 4; lv++) { add(box(0.32, 0.03, 3.2, white, -2.42, 0.8 + lv * 0.4, -0.2)); for (let i = 0; i < 16; i++) flakon(-2.42, 0.82 + lv * 0.4, -1.6 + i * 0.19, i * 2 + lv); }
    A.vitrinen = [];
    for (const [x, z] of [[-0.9, -0.3], [0.9, -0.3]]) { const v = new THREE.Group(); v.position.set(x, 0, z); add(v); v.add(box(1.2, 0.8, 0.5, white, 0, 0.4, 0, 0.02)); v.add(box(1.2, 0.3, 0.5, glass, 0, 0.95, 0)); for (let i = 0; i < 8; i++) { const f = flakon(x - 0.45 + i * 0.13, 0.81, z + (i % 2 ? 0.1 : -0.1), i + 2, 1.2); } A.vitrinen.push(v); }
    A.theke = new THREE.Group(); A.theke.position.set(1.6, 0, 1.1); add(A.theke); A.theke.add(box(1.4, 1.0, 0.55, white, 0, 0.5, 0, 0.02)); A.theke.add(box(1.45, 0.04, 0.6, gold, 0, 1.02, 0));
    const c = document.createElement('canvas'); c.width = 512; c.height = 160; { const x = c.getContext('2d'); x.fillStyle = '#f8eef4'; x.fillRect(0, 0, 512, 160); x.fillStyle = '#b06a8a'; x.font = 'italic bold 80px Poppins'; x.textAlign = 'center'; x.fillText('Duftzauber', 256, 108); }
    const tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; const tf = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.44), M({ map: tt })); tf.position.set(0.3, 2.45, -2.34); add(tf, false);
    for (const x of [-1.2, 0.3, 1.8]) { const pl = new THREE.PointLight(0xfff0f4, 0.5, 4, 1.6); pl.position.set(x, 2.4, -0.5); add(pl, false); }
  }
}
