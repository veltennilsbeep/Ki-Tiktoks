// Modegeschäft „Fadenkreuz“ (frei erfunden, abgeleitet aus hautarzt.js) + Straße davor. Liegt bei x = MX = 550.
// Verkaufsraum lokal x −2,6 … 2,6, z −2,4 … 2,4; Umkleiden hinter der Glaswand (x 2,6 … 5,8); Fensterfront z = +2,4 zur Straße.
// Behandlungsraum lokal: x −2,6 … 2,6, z −2,4 … 2,4, Höhe 2,8. Große Fenster vorne (z = +2,4) mit Blick auf die Straße.
// Behandlungsstuhl in der Mitte (A.chair, Fuß nach +x), Kopf des Patienten bei ca. (−0,55, 0,95, 0). Schränke + Waschbecken an der Rückwand,
// Röntgen-Leuchtkasten links, Wartebereich hinter der Glastür (rechts). Außen: Praxisgebäude mit Schild, Gehweg, Fahrbahn, Häuserzeile gegenüber, Ring + Hügel.
import * as THREE from 'three';
import { T, M, box, cyl, sphere, rng, gable } from './tex.js';
import { facade, tree, car, lamp, asphalt, paving, signTex, plant, bottle, stripes } from './friseur.js';

export const MX = 550; const ZX = MX;
const RW = 2.6, RD = 2.4, RH = 2.8;
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
function floorTex() { const [c, x] = cv(512, 512); const r = rng(21); x.fillStyle = '#c8b8a8'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,40,60' : '255,255,255'},${r() * 0.06})`; x.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); }
  for (let k = 0; k < 3000; k++) { x.fillStyle = `rgba(60,90,100,${r() * 0.08})`; x.fillRect(r() * 512, r() * 512, 2, 2); } x.strokeStyle = 'rgba(120,150,160,0.7)'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * 128); x.lineTo(512, i * 128); x.stroke(); } return ctex(c, 5, 5); }
function wallTex() { const [c, x] = cv(512, 512); const r = rng(5); x.fillStyle = '#ece6dc'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(0,40,40,${r() * 0.025})`; x.fillRect(r() * 512, r() * 512, 2, 2); } x.fillStyle = '#3a4a6a'; x.fillRect(0, 300, 512, 18); return ctex(c, 3, 1); }
function toothPoster() { const [c, x] = cv(512, 720); x.fillStyle = '#1a1a1e'; x.fillRect(0, 0, 512, 720); x.fillStyle = '#f0c02a'; x.font = 'bold 64px Poppins'; x.textAlign = 'center'; x.fillText('NEW', 256, 110); x.fillText('SEASON', 256, 180);
  x.fillStyle = '#e8e4dc'; x.beginPath(); x.ellipse(256, 330, 60, 70, 0, 0, 7); x.fill(); x.fillStyle = '#3a6ad0'; x.beginPath(); x.moveTo(150, 640); x.lineTo(180, 420); x.lineTo(332, 420); x.lineTo(362, 640); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 34px Poppins'; x.fillText('-30 %', 256, 690); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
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


// --- Requisiten Modegeschäft ---
export function hangShirt(col, kind = 0) { const g = new THREE.Group(); const m = M({ color: col, roughness: 0.85 }); g.add(box(0.36, 0.5, 0.04, m, 0, -0.3, 0, 0.02)); for (const sx of [-1, 1]) { const sl = box(0.12, 0.18, 0.04, m, sx * 0.22, -0.12, 0, 0.02); sl.rotation.z = sx * 0.5; g.add(sl); }
  if (kind === 1) for (let i = 0; i < 4; i++) g.add(box(0.012, 0.012, 0.006, M({ color: 0xffffff }), 0, -0.13 - i * 0.1, 0.024)); g.add(box(0.3, 0.012, 0.012, M({ color: 0x5a3a22 }), 0, -0.05, 0)); g.add(cyl(0.004, 0.004, 0.06, M({ color: 0xc0c4c8, metalness: 0.8 }), 0, -0.02, 0, 6)); return g; }
export function rack(cols) { const g = new THREE.Group(); const chrome = M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.2 }); g.add(cyl(0.015, 0.015, 1.4, chrome, 0, 1.45, 0, 8)); g.children[0].rotation.z = Math.PI / 2; for (const sx of [-0.7, 0.7]) { g.add(cyl(0.015, 0.015, 1.45, chrome, sx, 0.72, 0, 8)); g.add(box(0.05, 0.02, 0.4, chrome, sx, 0.01, 0)); }
  cols.forEach((c, i) => { const sh = hangShirt(c, i % 3 === 1 ? 1 : 0); sh.position.set(-0.6 + i * (1.2 / Math.max(1, cols.length - 1)), 1.45, 0); sh.rotation.y = Math.PI / 2 + (i % 2 ? 0.05 : -0.05); g.add(sh); }); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
export function trashCan(sign = true) { const g = new THREE.Group(); const m = M({ color: 0x5a6a5a, roughness: 0.5, metalness: 0.3 }); g.add(cyl(0.18, 0.15, 0.5, m, 0, 0.25, 0, 20)); const lid = new THREE.Group(); lid.position.set(0, 0.51, -0.18); g.add(lid); lid.add(cyl(0.19, 0.19, 0.03, m, 0, 0, 0.18, 20)); g.userData.lid = lid;
  if (sign) { const [c, x] = cv(256, 224); x.fillStyle = '#f0c02a'; x.beginPath(); x.moveTo(128, 6); x.lineTo(250, 218); x.lineTo(6, 218); x.closePath(); x.fill(); x.strokeStyle = '#111'; x.lineWidth = 12; x.stroke(); x.fillStyle = '#111'; x.font = 'bold 130px Poppins'; x.textAlign = 'center'; x.fillText('!', 128, 196); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.175), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5 })); pl.position.set(0, 0.3, 0.172); g.add(pl); } g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
export function latschen() { const g = new THREE.Group(); const sole = M({ color: 0x2a3a5a, roughness: 0.7 }), strap = M({ color: 0xd8432f, roughness: 0.5 }), dirt = M({ color: 0x6a5a3a, roughness: 1 }); for (const sx of [-1, 1]) { const s = box(0.11, 0.025, 0.27, sole, sx * 0.07, 0.012, 0, 0.01); g.add(s); g.add(box(0.11, 0.03, 0.06, strap, sx * 0.07, 0.04, 0.03, 0.01)); g.add(box(0.08, 0.004, 0.18, dirt, sx * 0.07, 0.026, -0.02)); } return g; }
export function sneakerPair() { const g = new THREE.Group(); const up = M({ color: 0xf6f6f2, roughness: 0.55 }), acc = M({ color: 0x2a6ad0, roughness: 0.5 }), so = M({ color: 0xe0e0e0 }); for (const sx of [-1, 1]) { g.add(box(0.11, 0.08, 0.26, up, sx * 0.07, 0.05, 0, 0.035)); g.add(box(0.12, 0.03, 0.27, so, sx * 0.07, 0.012, 0, 0.012)); const sw = box(0.112, 0.02, 0.1, acc, sx * 0.07, 0.05, -0.02, 0.006); g.add(sw); } g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
export function button() { const g = new THREE.Group(); g.add(cyl(0.014, 0.014, 0.006, M({ color: 0xffffff, roughness: 0.3 }), 0, 0, 0, 14)); g.children[0].rotation.x = Math.PI / 2; return g; }
const steel0 = () => M({ color: 0xd0d4da, metalness: 0.9, roughness: 0.2 });
export function buildModeladen(E) {
  const root = new THREE.Group(); root.name = 'Modeladen'; root.position.set(ZX, 0, 0); E.scene.add(root); const r = rng(81); const A = {};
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
  // --- Verkaufsraum: Kleiderständer, Wandregale, Schuhwand, Kasse, Spiegel, Schaufensterpuppen ---
  const cols1 = [0x3a6ad0, 0xe8e4dc, 0x2a2a30, 0xc84a4a, 0x8ab0d8, 0xf0c02a, 0x5a8a5a, 0xf4f4f0], cols2 = [0xcfe0f2, 0xffffff, 0x8a6a4a, 0x2a4a8a, 0xd8b8a0, 0x4a4a52, 0xb8d8c8, 0xe8c8d0];
  const r1 = rack(cols1); r1.position.set(-1.35, 0, -0.95); add(r1); const r2 = rack(cols2); r2.position.set(1.25, 0, -0.95); add(r2); A.rack1 = r1; A.rack2 = r2;
  // Wandregal hinten mit gefalteten Stapeln
  add(box(4.6, 0.04, 0.4, M({ color: 0x8a6a4a, roughness: 0.6 }), 0, 1.0, -RD + 0.2)); add(box(4.6, 0.04, 0.4, M({ color: 0x8a6a4a, roughness: 0.6 }), 0, 1.5, -RD + 0.2)); add(box(4.6, 0.04, 0.4, M({ color: 0x8a6a4a, roughness: 0.6 }), 0, 2.0, -RD + 0.2));
  for (let sh = 0; sh < 3; sh++) for (let i = 0; i < 12; i++) { const c = [...cols1, ...cols2][(i * 3 + sh * 5) % 16]; for (let k = 0; k < 3 + (i % 3); k++) add(box(0.28, 0.05, 0.3, M({ color: c, roughness: 0.9 }), -2.05 + i * 0.37, 1.045 + sh * 0.5 + k * 0.055, -RD + 0.2, 0.01)); }
  // Schuhwand links
  for (let row = 0; row < 4; row++) { add(box(0.35, 0.03, 2.6, M({ color: 0xf4f4f0, roughness: 0.4 }), -RW + 0.2, 0.5 + row * 0.45, -0.6)); for (let i = 0; i < 6; i++) { const sp = sneakerPair(); sp.scale.setScalar(0.9); sp.position.set(-RW + 0.2, 0.52 + row * 0.45, -1.7 + i * 0.44); sp.rotation.y = Math.PI / 2; sp.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHex() === 0x2a6ad0) { o.material = o.material.clone(); o.material.color.set([0xd8432f, 0x2a6ad0, 0x3a8a3a, 0xf0c02a, 0x2a2a30, 0xe84a8a][(i + row) % 6]); } }); add(sp); } }
  // Kasse vorne rechts
  const kasse = new THREE.Group(); kasse.position.set(1.7, 0, 1.2); add(kasse); kasse.add(box(1.4, 0.95, 0.6, M({ color: 0x2a2a30, roughness: 0.4 }), 0, 0.48, 0, 0.02), box(1.45, 0.04, 0.65, M({ color: 0x8a6a4a, roughness: 0.5 }), 0, 0.97, 0)); kasse.add(box(0.35, 0.22, 0.05, M({ color: 0x1a1a1e }), 0.3, 1.12, -0.1)); kasse.add(box(0.3, 0.17, 0.01, new THREE.MeshStandardMaterial({ color: 0x3ab0e8, emissive: 0x2a90c8, emissiveIntensity: 0.6 }), 0.3, 1.12, -0.07));
  for (let i = 0; i < 4; i++) kasse.add(box(0.22, 0.28, 0.08, M({ color: [0xf0c02a, 0xffffff, 0xc84a4a, 0x3a6ad0][i], roughness: 0.6 }), -0.4 + i * 0.12, 1.13, 0.1, 0.01));
  // Standspiegel (Selfie)
  const mir = new THREE.Group(); mir.position.set(-1.9, 0, 1.0); mir.rotation.y = Math.PI / 2 - 0.3; add(mir); mir.add(box(0.75, 1.9, 0.05, M({ color: 0x1a1a1e, roughness: 0.3 }), 0, 0.98, -0.03)); mir.add(box(0.66, 1.8, 0.01, new THREE.MeshStandardMaterial({ color: 0xc8d4dc, roughness: 0.02, metalness: 1.0, envMapIntensity: 1.4 }), 0, 0.98, 0.0)); A.mirror = mir;
  // Schaufensterpuppen am Fenster
  for (const [px, col] of [[-1.4, 0xc84a4a], [0.2, 0x3a6ad0]]) { const p = new THREE.Group(); p.position.set(px, 0, RD - 0.55); add(p); const pm = M({ color: 0xe8e4dc, roughness: 0.4 }); p.add(cyl(0.02, 0.02, 0.9, steel, 0, 0.45, 0, 8), box(0.3, 0.02, 0.3, steel, 0, 0.01, 0)); p.add(box(0.36, 0.55, 0.2, M({ color: col, roughness: 0.85 }), 0, 1.2, 0, 0.07)); p.add(sphere(0.1, pm, 0, 1.62, 0, 16)); p.add(box(0.3, 0.45, 0.18, M({ color: 0x2a3a5a, roughness: 0.85 }), 0, 0.72, 0, 0.05)); }
  // Teppich + Sitzwürfel
  const rug = new THREE.Mesh(new THREE.CircleGeometry(0.9, 40), M({ color: 0x3a4a6a, roughness: 0.95 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.006, 0.2); add(rug); add(box(0.45, 0.42, 0.45, M({ color: 0xf0c02a, roughness: 0.8 }), 0.9, 0.21, 0.4, 0.06));
  // Poster + Uhr
  const po = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.87), new THREE.MeshStandardMaterial({ map: toothPoster(), roughness: 0.8 })); po.position.set(0, 2.35, -RD + 0.43); po.scale.setScalar(0.7); add(po, false);
  const ck = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.5 })); ck.position.set(-1.2, 2.45, -RD + 0.45); add(ck, false);
  // --- Umkleiden hinter der Glaswand (x = RW … RW + 3) ---
  const wr = new THREE.Group(); wr.position.set(RW, 0, 0); add(wr);
  const wfl = new THREE.Mesh(new THREE.PlaneGeometry(3.2, RD * 2), M({ map: floorTex(), roughness: 0.3 })); wfl.rotation.x = -Math.PI / 2; wfl.position.x = 1.6; wr.add(wfl);
  for (const [w, x, z, ry] of [[3.2, 1.6, -RD, 0], [RD * 2, 3.2, 0, -Math.PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, RH), wallM); m.position.set(x, RH / 2, z); m.rotation.y = ry; wr.add(m); }
  const wc = new THREE.Mesh(new THREE.PlaneGeometry(3.2, RD * 2), M({ color: 0xf6f8f8 })); wc.rotation.x = Math.PI / 2; wc.position.set(1.6, RH, 0); wr.add(wc);
  for (let i = 0; i < 3; i++) { const cb = new THREE.Group(); cb.position.set(2.7, 0, -1.6 + i * 1.1); cb.rotation.y = -Math.PI / 2; wr.add(cb); const wm = M({ color: 0x8a6a4a, roughness: 0.6 }); cb.add(box(0.05, 2.1, 1.0, wm, 0.5, 1.05, 0), box(0.05, 2.1, 1.0, wm, -0.5, 1.05, 0)); cb.add(box(1.0, 2.1, 0.04, wm, 0, 1.05, -0.5));
    const cur = box(0.98, 1.9, 0.03, M({ color: 0x3a4a6a, roughness: 0.95 }), 0, 1.05, 0.5); cb.add(cur); cb.userData.curtain = cur; cb.add(box(0.5, 0.05, 0.02, M({ color: 0xd8dce2, metalness: 0.8 }), 0, 1.6, -0.47)); if (i === 0) A.cabin = cb; }
  wr.add(box(0.6, 1.7, 0.03, new THREE.MeshStandardMaterial({ color: 0xc8d4dc, roughness: 0.02, metalness: 1.0 }), 1.0, 1.1, -RD + 0.03)); wr.add(box(0.9, 0.45, 0.4, M({ color: 0x8a6a4a, roughness: 0.6 }), 1.0, 0.23, RD - 0.5));
  wr.add(box(3.2, 0.9, 0.2, wallM, 1.6, 0.45, RD), box(3.2, 0.5, 0.2, wallM, 1.6, RH - 0.25, RD)); const wgl = new THREE.Mesh(new THREE.PlaneGeometry(3.0, RH - 1.4), glassM); wgl.position.set(1.6, 0.9 + (RH - 1.4) / 2, RD); wr.add(wgl);
  const wpt = new THREE.PointLight(0xf4f8ff, 0.8, 5, 1.4); wpt.position.set(1.6, RH - 0.3, 0); wr.add(wpt);
  noCast.forEach(o => o.traverse(m => { if (m.isMesh) m.castShadow = false; }));
  // --- Draußen: Praxisgebäude (Front bei z = RD) ---
  const bld = new THREE.Group(); bld.position.set(1.4, 0, RD); add(bld); const BW = 9.0;
  const facM = M({ color: 0xf2f0ea, roughness: 0.9 }); bld.add(box(BW, 10.5 - RH, 0.3, facM, 0, RH + (10.5 - RH) / 2, -0.12)); // Obergeschosse; das Erdgeschoss bilden Praxis- und Wartezimmer-Front
  bld.add(box(0.6, RH, 0.3, facM, -BW / 2 + 0.3, RH / 2, -0.12)); bld.add(box(0.3, RH, 0.3, facM, BW / 2 - 0.15, RH / 2, -0.12));
  for (let fy = 4.2; fy < 10; fy += 2.7) for (const fx of [-3.2, -1.6, 0, 1.6, 3.2]) { bld.add(box(0.9, 1.3, 0.06, M({ color: 0x8ab0c8, roughness: 0.15, metalness: 0.4 }), fx, fy, 0.06)); bld.add(box(1.04, 0.08, 0.14, M({ color: 0xf4f2ea }), fx, fy - 0.7, 0.1)); }
  const roofS = gable(BW + 0.6, 2.4, 8.4, M({ map: T.roof(0x5a6a7a, 3, 2) })); roofS.position.set(0, 10.5, -4.1); bld.add(roofS); bld.add(box(BW, 10.5 - RH, 8, facM, 0, RH + (10.5 - RH) / 2, -4.4));
  const sign = box(4.2, 0.6, 0.14, M({ map: signTex('FADENKREUZ · MODE', '#1a1a1e', '#f0c02a', 1024, 150, 92) }), -1.4, 3.15, 0.2); bld.add(sign); A.sign = sign;
  const toothSign = new THREE.Group(); toothSign.position.set(2.6, 3.1, 0.5); bld.add(toothSign); const hs = cyl(0.38, 0.38, 0.08, M({ color: 0xf0c02a, roughness: 0.3 }), 0, 0, 0, 28); hs.rotation.x = Math.PI / 2; toothSign.add(hs);
  const hg = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 3), M({ color: 0x1a1a1e })); hg.position.set(0, -0.05, 0.05); hg.rotation.z = Math.PI / 2 + Math.PI / 6; hg.scale.y = 0.6; toothSign.add(hg); toothSign.add(box(0.05, 0.05, 0.5, steel, 0, 0.1, -0.25));
  // Eingang rechts neben dem Wartezimmer
  bld.add(box(1.2, 2.3, 0.08, M({ color: 0x1a1a1e, roughness: 0.4 }), 3.3, 1.15, 0.1)); bld.add(box(1.0, 1.8, 0.02, glassM, 3.3, 1.2, 0.15)); bld.add(box(0.6, 0.4, 0.02, M({ map: signTex('OFFEN', '#ffffff', '#1a1a1e', 512, 200, 90) }), 2.25, 1.5, 0.14));
  bld.add(box(1.6, 0.12, 1.0, M({ color: 0xb8b2a6 }), 3.3, 0.18, 0.5));
  const fcols = [0xf0d8a8, 0xd8b8a0, 0xc8d8e0, 0xe8c8c0, 0xd0e0c0, 0xf0e0c8, 0xc8c0d8];
  const shops = [{ name: 'SCHUHE', bg: '#5a3a2a', fg: '#ffffff' }, null, { name: 'CAFÉ', bg: '#f4e8c8', fg: '#8a4a2a', awning: stripes('#2a6a5a', '#f4f0e6') }, { name: 'KIOSK', bg: '#c84a2a', fg: '#ffffff' }, null, { name: 'HANDY-SHOP', bg: '#2a2a6a', fg: '#ffffff' }];
  let xr2 = 1.4 + BW / 2 + 0.05, xl = 1.4 - BW / 2 - 0.05; let si = 0;
  for (let i = 0; i < 6; i++) { const w = 5 + r() * 2.5, h = 9 + r() * 4; const fr = facade(w, h, fcols[i % fcols.length], r, shops[si++ % shops.length]); fr.position.set(xr2 + w / 2, 0, RD); add(fr); xr2 += w + 0.05; }
  for (let i = 0; i < 6; i++) { const w = 5 + r() * 2.5, h = 9 + r() * 4; const fr = facade(w, h, fcols[(i + 3) % fcols.length], r, shops[si++ % shops.length]); fr.position.set(xl - w / 2, 0, RD); add(fr); xl -= w + 0.05; }
  const ground = (w, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; add(m); return m; };
  ground(110, 3.0, M({ map: paving(), roughness: 0.85 }), 0, 0.12, RD + 1.5); add(box(110, 0.14, 0.18, M({ color: 0xa8a49a }), 0, 0.06, RD + 3.05));
  ground(110, 7.0, M({ map: asphalt(), roughness: 0.9 }), 0, 0.0, RD + 6.6); for (let i = -27; i < 27; i++) add(box(1.6, 0.01, 0.12, M({ color: 0xf4f4f0 }), i * 4, 0.012, RD + 6.6));
  for (let i = 0; i < 6; i++) add(box(0.5, 0.01, 3.2, M({ color: 0xf4f4f0 }), 8 + i * 0.9, 0.013, RD + 6.6)); // Zebrastreifen
  add(box(110, 0.14, 0.18, M({ color: 0xa8a49a }), 0, 0.06, RD + 10.15)); ground(110, 3.0, M({ map: paving(), roughness: 0.85 }), 0, 0.12, RD + 11.6);
  let xo = -55; let k = 0; while (xo < 55) { const w = 5.5 + r() * 2.5, h = 8 + r() * 6; const fr = facade(w, h, fcols[(k + 2) % fcols.length], r, k % 4 === 1 ? shops[(k >> 2) % 4] : null); fr.rotation.y = Math.PI; fr.position.set(xo + w / 2, 0, RD + 13.1); add(fr); xo += w + 0.05; k++; }
  for (let i = -6; i <= 6; i++) { const t1 = tree(r, 5 + r()); t1.position.set(i * 8 + 7, 0.1, RD + 2.6); add(t1); const t2 = tree(r, 5 + r()); t2.position.set(i * 8 - 1, 0.1, RD + 10.6); add(t2); const l = lamp(); l.position.set(i * 8 + 5.5, 0.1, RD + 2.75); add(l); }
  const carCols = [0xd8342a, 0x2a6ad0, 0xf0f0f0, 0x2a2a2a, 0x3a8a3a, 0xf0c02a, 0x8a8a90];
  for (let i = -6; i <= 6; i++) { if (i === 0 || i === 1) continue; const c = car(carCols[(i + 13) % carCols.length]); c.position.set(i * 6.5 + 1, 0, RD + 4.0); add(c); }
  for (let i = -5; i <= 5; i++) { const c = car(carCols[(i + 20) % carCols.length]); c.rotation.y = Math.PI; c.position.set(i * 7.3 - 2, 0, RD + 9.2); add(c); }
  ground(220, 240, M({ map: T.grass(0x6aae4a, 40) }), 0, -0.02, 0);
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; const R = 62 + r() * 12; const w = 8 + r() * 6, h = 10 + r() * 14; const b = box(w, h, 8, M({ color: fcols[i % fcols.length], roughness: 0.95 }), Math.cos(a) * R, h / 2, Math.sin(a) * R); b.rotation.y = -a; add(b); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; const R = 100 + r() * 12; const h = sphere(30 + r() * 15, M({ color: 0x5e9a48, roughness: 1 }), Math.cos(a) * R, -10, Math.sin(a) * R, 16); h.scale.set(1.6, 0.9, 1); h.castShadow = false; add(h); }
  root.updateMatrixWorld(true);
  const Z = { root, A, RW, RD, RH };
  return Z;
}
