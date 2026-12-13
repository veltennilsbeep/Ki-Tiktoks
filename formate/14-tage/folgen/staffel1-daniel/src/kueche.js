// Mamas Küche (Erdgeschoss, Fenster zur Straße; abgeleitet aus hautarzt.js). Liegt bei x = KX = 650.
// Raum lokal x −2,6 … 2,6, z −2,4 … 2,4; Küchenzeile an der Rückwand (Herd x 0,8, Spüle x −0,6, Kühlschrank x −2,1), Tisch vorn links, Fensterfront z = +2,4.
// Behandlungsraum lokal: x −2,6 … 2,6, z −2,4 … 2,4, Höhe 2,8. Große Fenster vorne (z = +2,4) mit Blick auf die Straße.
// Behandlungsstuhl in der Mitte (A.chair, Fuß nach +x), Kopf des Patienten bei ca. (−0,55, 0,95, 0). Schränke + Waschbecken an der Rückwand,
// Röntgen-Leuchtkasten links, Wartebereich hinter der Glastür (rechts). Außen: Praxisgebäude mit Schild, Gehweg, Fahrbahn, Häuserzeile gegenüber, Ring + Hügel.
import * as THREE from 'three';
import { T, M, box, cyl, sphere, rng, gable } from './tex.js';
import { facade, tree, car, lamp, asphalt, paving, signTex, plant, bottle, stripes } from './friseur.js';

export const KX = 650; const ZX = KX;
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
export function buildKueche(E) {
  const root = new THREE.Group(); root.name = 'Kueche'; root.position.set(ZX, 0, 0); E.scene.add(root); const r = rng(83); const A = {};
  const noCast = []; const add = (o, cast = true) => { root.add(o); if (!cast) noCast.push(o); return o; };
  // --- Raum ---
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, RD * 2), M({ map: floorTex(), roughness: 0.25, envMapIntensity: 0.6 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; add(fl);
  const wallM = M({ map: wallTex(), roughness: 0.85 });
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
  const calC = document.createElement('canvas'); calC.width = 256; calC.height = 320; { const x = calC.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 320); x.fillStyle = '#c84a4a'; x.fillRect(0, 0, 256, 60); x.fillStyle = '#fff'; x.font = 'bold 40px Poppins'; x.textAlign = 'center'; x.fillText('DEZEMBER', 128, 45); x.fillStyle = '#333'; x.font = '24px Poppins'; for (let i = 0; i < 31; i++) x.fillText(String(i + 1), 26 + (i % 7) * 34, 100 + Math.floor(i / 7) * 46); x.strokeStyle = '#e84a8a'; x.lineWidth = 5; x.beginPath(); x.arc(26 + (16 % 7) * 34, 92 + Math.floor(16 / 7) * 46, 18, 0, 7); x.stroke(); }
  const calT = new THREE.CanvasTexture(calC); calT.colorSpace = THREE.SRGBColorSpace; const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), M({ map: calT })); cal.position.set(RW - 0.01, 1.6, 1.2); cal.rotation.y = -Math.PI / 2; add(cal, false);
  // Küchenzeile Rückwand
  const front = M({ color: 0xf4f0e6, roughness: 0.4 }), top = M({ color: 0x5a4a3a, roughness: 0.35 });
  add(box(4.2, 0.85, 0.6, front, 0.3, 0.43, -RD + 0.3)); add(box(4.25, 0.04, 0.64, top, 0.3, 0.87, -RD + 0.32)); for (let i = 0; i < 7; i++) { add(box(0.56, 0.78, 0.01, M({ color: 0xe8e4d8, roughness: 0.4 }), -1.5 + i * 0.6, 0.45, -RD + 0.605), false); add(box(0.14, 0.02, 0.02, steel, -1.5 + i * 0.6, 0.78, -RD + 0.62), false); }
  add(box(4.2, 0.7, 0.35, front, 0.3, 2.0, -RD + 0.18)); for (let i = 0; i < 7; i++) add(box(0.56, 0.66, 0.01, M({ color: 0xe8e4d8, roughness: 0.4 }), -1.5 + i * 0.6, 2.0, -RD + 0.36), false);
  // Fliesenspiegel
  const tiles = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.75), M({ color: 0xd8e8e0, roughness: 0.3 })); tiles.position.set(0.3, 1.27, -RD + 0.01); add(tiles, false);
  // Herd + Haube
  add(box(0.6, 0.02, 0.55, M({ color: 0x1a1a1e, roughness: 0.2 }), 0.8, 0.9, -RD + 0.32)); for (const [dx, dz] of [[-0.14, -0.12], [0.14, -0.12], [-0.14, 0.12], [0.14, 0.12]]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.008, 6, 20), M({ color: 0x6a6a70 })); r.rotation.x = Math.PI / 2; r.position.set(0.8 + dx, 0.915, -RD + 0.32 + dz); add(r, false); }
  add(box(0.7, 0.3, 0.45, steel, 0.8, 1.55, -RD + 0.25));
  const pot = cyl(0.12, 0.11, 0.14, M({ color: 0xc84a2a, roughness: 0.35 }), 0.66, 0.99, -RD + 0.2, 20); add(pot);
  // Spüle
  add(box(0.6, 0.05, 0.45, M({ color: 0xc8ccd2, metalness: 0.8, roughness: 0.25 }), -0.6, 0.87, -RD + 0.32)); add(cyl(0.015, 0.015, 0.3, steel, -0.6, 1.02, -RD + 0.12, 8));
  // Kühlschrank
  const fr = new THREE.Group(); fr.position.set(-2.1, 0, -RD + 0.35); add(fr); fr.add(box(0.7, 1.9, 0.65, M({ color: 0xf6f6f2, roughness: 0.3 }), 0, 0.95, 0, 0.03)); fr.add(box(0.03, 0.5, 0.03, steel, 0.28, 1.3, 0.34)); for (let i = 0; i < 5; i++) fr.add(box(0.06, 0.06, 0.01, M({ color: [0xe84a4a, 0x2a8ad0, 0xf0c02a, 0x3a8a3a, 0xe84a8a][i] }), -0.2 + (i % 3) * 0.15, 1.5 - Math.floor(i / 3) * 0.2, 0.33));
  // Obst + Kram auf der Platte
  const bowlF = new THREE.Group(); bowlF.position.set(-1.3, 0.9, -RD + 0.3); add(bowlF); bowlF.add(cyl(0.16, 0.1, 0.07, M({ color: 0xf0ece0, roughness: 0.3 }), 0, 0.035, 0, 20)); for (let i = 0; i < 6; i++) bowlF.add(sphere(0.045, M({ color: [0xd8342a, 0xf0c02a, 0x6aa84a][i % 3], roughness: 0.4 }), Math.cos(i) * 0.07, 0.09, Math.sin(i) * 0.07, 12));
  // Tisch + Stühle
  const tb = new THREE.Group(); tb.position.set(-0.9, 0, 0.7); add(tb); tb.add(box(1.2, 0.05, 0.8, M({ color: 0xb8865a, roughness: 0.5 }), 0, 0.75, 0)); for (const [x, z] of [[-0.55, -0.35], [0.55, -0.35], [-0.55, 0.35], [0.55, 0.35]]) tb.add(cyl(0.025, 0.025, 0.75, M({ color: 0x8a5a3a }), x, 0.375, z, 8));
  const cloth = box(0.5, 0.005, 0.5, M({ color: 0xd84a4a, roughness: 0.9 }), 0, 0.78, 0); tb.add(cloth); A.table = tb;
  for (const sx of [-1, 1]) { const ch = new THREE.Group(); ch.position.set(-0.9 + sx * 0.85, 0, 0.7); ch.rotation.y = sx * Math.PI / 2; add(ch); ch.add(box(0.42, 0.04, 0.42, M({ color: 0x8a5a3a, roughness: 0.6 }), 0, 0.45, 0)); ch.add(box(0.42, 0.5, 0.04, M({ color: 0x8a5a3a, roughness: 0.6 }), 0, 0.72, -0.2)); for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) ch.add(cyl(0.018, 0.018, 0.45, M({ color: 0x6a4a2a }), x, 0.22, z, 6)); }
  // Lampe über dem Tisch, Uhr
  add(cyl(0.006, 0.006, 0.8, M({ color: 0x222222 }), -0.9, RH - 0.4, 0.7, 6), false); add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M({ color: 0xf0c060, roughness: 0.5, side: THREE.DoubleSide })), false); root.children[root.children.length - 1].position.set(-0.9, RH - 0.8, 0.7);
  const ck = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.5 })); ck.position.set(-1.2, 2.55, -RD + 0.37); add(ck, false);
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
    tuer.add(box(1.1, 2.15, 0.06, M({ color: false ? 0x5a2a1a : 0x2a2c30, roughness: 0.5 }), 0.55, 1.08, 0)); tuer.add(box(0.7, 1.3, 0.02, new THREE.MeshPhysicalMaterial({ color: 0xd8ecf8, transparent: true, opacity: 0.3, roughness: 0.03, depthWrite: false }), 0.55, 1.25, 0.04));
    tuer.add(box(0.05, 0.4, 0.06, M({ color: 0xd8b060, metalness: 0.9, roughness: 0.2 }), 0.98, 1.05, 0.08));
    bld.add(box(1.6, 0.12, 1.0, M({ color: 0xb8b2a6 }), 3.3, 0.18, 0.5));
    if (false) { const mk = document.createElement('canvas'); mk.width = 256; mk.height = 340; { const x = mk.getContext('2d'); x.fillStyle = '#1e2a24'; x.fillRect(0, 0, 256, 340); x.fillStyle = '#f4e2a8'; x.font = 'bold 34px Poppins'; x.textAlign = 'center'; x.fillText('SPEISEKARTE', 128, 50); x.font = '24px Poppins'; ['Pizza  9,50', 'Pasta  11,00', 'Tiramisu  6,00', 'Espresso  2,50'].forEach((t, i) => x.fillText(t, 128, 110 + i * 50)); } const mt = new THREE.CanvasTexture(mk); mt.colorSpace = THREE.SRGBColorSpace; const ms = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.6), M({ map: mt })); ms.position.set(4.35, 1.4, 0.05); bld.add(ms); }
  }
  const fcols = [0xf0d8a8, 0xd8b8a0, 0xc8d8e0, 0xe8c8c0, 0xd0e0c0, 0xf0e0c8, 0xc8c0d8];
  const shops = [null, { name: 'FAHRSCHULE', bg: '#2a6ad0', fg: '#ffffff' }, null, { name: 'SUPERMARKT', bg: '#3a8a3a', fg: '#ffffff', awning: stripes('#3a8a3a', '#f4f0e6') }, null, { name: 'POST', bg: '#f0c02a', fg: '#1a1a1a' }];
  let xr2 = 1.4 + BW / 2 + 0.05, xl = 1.4 - BW / 2 - 0.05; let si = 0;
  for (let i = 0; i < 6; i++) { const w = 5 + r() * 2.5, h = 9 + r() * 4; const sh = shops[si++ % shops.length]; const fr = facade(w, h, fcols[i % fcols.length], r, sh); fr.position.set(xr2 + w / 2, 0, RD); add(fr); if (sh && sh.name === 'FAHRSCHULE') { A.fahr = fr; A.fahrW = w; } xr2 += w + 0.05; }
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
  ground(220, 240, M({ map: T.grass(0x6aae4a, 40) }), 0, -0.02, 0);
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; const R = 62 + r() * 12; const w = 8 + r() * 6, h = 10 + r() * 14; const b = box(w, h, 8, M({ color: fcols[i % fcols.length], roughness: 0.95 }), Math.cos(a) * R, h / 2, Math.sin(a) * R); b.rotation.y = -a; add(b); }
  for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; const R = 92 + r() * 14; const t = tree(r, 9 + r() * 5); t.scale.setScalar(1.7); t.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); t.traverse(m => { if (m.isMesh) m.castShadow = false; }); add(t); }   // Wald statt grüner Hügel (Nils 13.12.)
  for (const sx of [-1, 1]) { const q = facade(17, 12, fcols[(sx + 3) % fcols.length], r, null); q.rotation.y = -sx * Math.PI / 2; q.position.set(sx * 56, 0, RD + 6.6); add(q); }   // Straßenabschluss: Häuser quer am Ende

  root.updateMatrixWorld(true);
  const Z = { root, A, RW, RD, RH };
  return Z;
}
