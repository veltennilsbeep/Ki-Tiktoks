// Optiker „Optik Scharfblick“ (frei erfunden, abgeleitet aus hautarzt.js, F7) + Straße davor. Liegt bei x = OX = 450.
// Behandlungsraum lokal: x −2,6 … 2,6, z −2,4 … 2,4, Höhe 2,8. Große Fenster vorne (z = +2,4) mit Blick auf die Straße.
// Sehtest-Platz: Stuhl bei (0,4, 0, 1,3) Blick nach −z auf die Sehtafel (Rückwand, x = 0,4). Gestell-Wand links (x = −RW),
// Theke mit Spiegel rechts hinten, Garderobenständer rechts vorne, Präsentiertisch links vorne, Wartebereich hinter der Glaswand. Außen: Praxisgebäude mit Schild, Gehweg, Fahrbahn, Häuserzeile gegenüber, Ring + Hügel.
import * as THREE from 'three';
import { T, M, box, cyl, sphere, rng, gable } from './tex.js';
import { facade, tree, car, lamp, asphalt, paving, signTex, plant, bottle, stripes } from './friseur.js';

export const OX = 450; const ZX = OX;
const RW = 2.6, RD = 2.4, RH = 2.8;
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
function floorTex() { const [c, x] = cv(512, 512); const r = rng(21); x.fillStyle = '#d8ccc2'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,40,60' : '255,255,255'},${r() * 0.06})`; x.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); }
  for (let k = 0; k < 3000; k++) { x.fillStyle = `rgba(60,90,100,${r() * 0.08})`; x.fillRect(r() * 512, r() * 512, 2, 2); } x.strokeStyle = 'rgba(120,150,160,0.7)'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * 128); x.lineTo(512, i * 128); x.stroke(); } return ctex(c, 5, 5); }
function wallTex() { const [c, x] = cv(512, 512); const r = rng(5); x.fillStyle = '#f0e2d8'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(0,40,40,${r() * 0.025})`; x.fillRect(r() * 512, r() * 512, 2, 2); } x.fillStyle = '#d88a7a'; x.fillRect(0, 300, 512, 18); return ctex(c, 3, 1); }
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


const C2 = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
// --- Requisiten / Brillen (exportiert für das Video) ---
// Alle Brillen in Kopf-Koordinaten von daniel.js: Augen bei (±0,06, 0,185, 0,178)
export function glasses(kind = 'rund', col = 0x1a1a1a) { const g = new THREE.Group(); const fm = M({ color: col, roughness: 0.35, metalness: 0.15 }); const gl = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.05, depthWrite: false });
  const arms = (y = 0.19, x = 0.115) => { for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.008, 0.17), fm); a.position.set(s * x, y, 0.095); a.rotation.y = s * -0.12; g.add(a); } };
  if (kind === 'stern') { const st = (R) => { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? R * 0.45 : R; i ? sh.lineTo(Math.cos(a) * r, -Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, -Math.sin(a) * r); } return sh; };
    const pm = M({ color: 0xff4aa8, roughness: 0.3, metalness: 0.2 }); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(st(0.07), { depth: 0.012, bevelEnabled: false }), pm); m.position.set(s * 0.068, 0.19, 0.176); g.add(m); const l = new THREE.Mesh(new THREE.ShapeGeometry(st(0.052)), M({ color: 0x2a1a3a, roughness: 0.1, metalness: 0.4 })); l.position.set(s * 0.068, 0.19, 0.19); g.add(l); }
    g.add(box(0.03, 0.012, 0.012, pm, 0, 0.2, 0.182)); const sm = new THREE.MeshBasicMaterial({ color: 0xfff6c0 }); for (const s of [-1, 1]) g.add(sphere(0.006, sm, s * 0.1, 0.25, 0.19, 6)); arms(0.2, 0.13); }
  else if (kind === 'ski') { const fr = M({ color: 0xf04a2a, roughness: 0.4 }); const lens = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 12, Math.PI / 2 - 0.85, 1.7, 1.3, 0.5), new THREE.MeshStandardMaterial({ color: 0xffa030, metalness: 0.9, roughness: 0.08, emissive: 0x803000, emissiveIntensity: 0.25 })); lens.position.set(0, 0.2, 0.0); lens.rotation.x = -0.12; g.add(lens);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 8, 40, 1.8), fr); rim.rotation.set(0, 0, Math.PI / 2 - 0.9); rim.scale.set(1, 1, 1); const band = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.018, 8, 40), M({ color: 0x2a2a3a, roughness: 0.7 })); band.rotation.x = Math.PI / 2; band.position.y = 0.2; band.scale.set(1.0, 1.12, 1); g.add(band);
    }
  else if (kind === 'monokel') { const gold = M({ color: 0xe0b040, metalness: 0.9, roughness: 0.2 }); const r = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.006, 10, 32), gold); r.position.set(-0.06, 0.185, 0.182); g.add(r); const l = new THREE.Mesh(new THREE.CircleGeometry(0.044, 28), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.15, roughness: 0.02, metalness: 0.5 })); l.position.set(-0.06, 0.185, 0.183); g.add(l);
    const pts = []; for (let i = 0; i <= 12; i++) { const k = i / 12; pts.push(new THREE.Vector3(-0.1 - k * 0.04, 0.15 - k * 0.24, 0.17 - k * 0.06 + Math.sin(k * 3) * 0.02)); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0025, 5), gold)); }
  else { // 'rund' (Probierbrille) oder 'schwarz' (das Gewinner-Gestell wie daniel.js 'neu')
    for (const s of [-1, 1]) { const ring = new THREE.Mesh(kind === 'rund' ? new THREE.TorusGeometry(0.045, 0.006, 10, 28) : new THREE.TorusGeometry(0.046, 0.009, 4, 4), fm); ring.position.set(s * 0.06, 0.185, 0.178); if (kind !== 'rund') { ring.rotation.z = Math.PI / 4; ring.scale.set(1.12, 0.8, 1); } g.add(ring); const l = new THREE.Mesh(new THREE.CircleGeometry(0.044, 24), gl); l.position.set(s * 0.06, 0.185, 0.179); g.add(l); }
    const br = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.005, 6, 12, Math.PI), fm); br.position.set(0, 0.19, 0.182); g.add(br); arms(); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
// Dünnes Brillenglas (Optikerin hält es hoch) und dickes altes Glas
export function lensDisc(thick = false) { const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color: thick ? 0xdde6c8 : 0xf0f8ff, roughness: 0.04, transmission: 0.6, transparent: true, opacity: 0.55, thickness: 0.02, clearcoat: 1, depthWrite: false });
  const d = cyl(0.045, 0.045, thick ? 0.03 : 0.003, m, 0, 0, 0, 32); d.rotation.x = Math.PI / 2; g.add(d); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.045, thick ? 0.015 : 0.0015, 8, 32), new THREE.MeshStandardMaterial({ color: thick ? 0xb8c8a0 : 0xd8f0ff, roughness: 0.1, transparent: true, opacity: 0.8 })); g.add(rim); return g; }
// Klebeband am Bügel (für die alte Brille, Kopf-Koordinaten)
export function tapeOnArm(side = 1) { const g = new THREE.Group(); const tm = M({ color: 0xf4ecd0, roughness: 0.6, emissive: 0x302a1a, emissiveIntensity: 0.2 }); for (let i = 0; i < 3; i++) { const t = cyl(0.012, 0.012, 0.016, tm, 0, 0, 0, 12); t.rotation.x = Math.PI / 2; t.rotation.z = 0.2 * i; t.position.set(0, 0, i * 0.006); g.add(t); } const flap = box(0.02, 0.003, 0.014, tm, 0.012, -0.012, 0.006); flap.rotation.z = -0.8; g.add(flap); g.scale.setScalar(1.35); g.position.set(side * 0.114, 0.19, 0.155); g.rotation.y = side * -0.12; return g; }
function eyeChartTex() { const [c, x] = cv(512, 768); x.fillStyle = '#fbfbf6'; x.fillRect(0, 0, 512, 768); x.fillStyle = '#111'; x.textAlign = 'center';
  const rows = [['E', 220], ['F P', 120], ['T O Z', 84], ['L P E D', 62], ['P E C F D', 48], ['E D F C Z P', 38], ['F E L O P Z D', 30], ['D E F P O T E C', 24], ['L E F O D P C T', 19]]; let y = 230; rows.forEach(([t, sz], i) => { x.font = `bold ${sz}px Poppins`; x.fillText(t, 256, y); y += sz * 0.55 + 34; });
  x.fillStyle = '#c03030'; x.fillRect(40, 268, 432, 6); return C2(c); }
function frameWallTex() { const [c, x] = cv(512, 512); x.fillStyle = '#eef2f4'; x.fillRect(0, 0, 512, 512); const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(200,220,235,0.6)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); return C2(c); }
function posterTex() { const [c, x] = cv(512, 720); x.fillStyle = '#1f3a5a'; x.fillRect(0, 0, 512, 720); x.fillStyle = '#fff'; x.font = 'bold 60px Poppins'; x.textAlign = 'center'; x.fillText('DURCHBLICK', 256, 110); x.font = 'bold 34px Poppins'; x.fillStyle = '#9ad0ff'; x.fillText('Gläser ab 0,9 mm', 256, 170);
  x.strokeStyle = '#fff'; x.lineWidth = 16; for (const sx of [-1, 1]) { x.beginPath(); x.arc(256 + sx * 105, 400, 85, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(220, 380); x.quadraticCurveTo(256, 350, 292, 380); x.stroke(); x.font = 'bold 40px Poppins'; x.fillStyle = '#ffd43b'; x.fillText('SCHARF SEHEN.', 256, 640); return C2(c); }
export function buildOptiker(E) {
  const root = new THREE.Group(); root.name = 'Optiker'; root.position.set(ZX, 0, 0); E.scene.add(root); const r = rng(78); const A = {};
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
  const pf2 = plant(0.8); pf2.position.set(1.9, 0.94, RD - 0.15); add(pf2);
  // --- Einrichtung Optiker ---
  const wood = M({ color: 0xc89a6a, roughness: 0.55 }), white = M({ color: 0xf6f8f8, roughness: 0.35 }), navy = M({ color: 0x1f3a5a, roughness: 0.45 }), steel = M({ color: 0xd0d4da, metalness: 0.9, roughness: 0.2 }), dark = M({ color: 0x2a2c32, roughness: 0.4 });
  const fcolsG = [0x1a1a1a, 0x8a4a2a, 0x2a5ad0, 0xc8302a, 0xd8b040, 0x3a8a5a, 0x7a3ab0, 0xe8e0d0, 0x5a3a2a, 0x1f3a5a];
  // Gestell-Wand links: beleuchtete Rückwand, 5 Glasböden, je 7 Brillen
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.7), new THREE.MeshStandardMaterial({ map: frameWallTex(), emissive: 0xffffff, emissiveIntensity: 0.25, roughness: 0.6 })); fw.position.set(-RW + 0.03, 1.45, -0.2); fw.rotation.y = Math.PI / 2; add(fw, false);
  add(box(0.08, 1.9, 3.8, wood, -RW + 0.04, 1.45, -0.2), false); add(box(0.4, 0.6, 3.8, white, -RW + 0.2, 0.3, -0.2));
  A.wall = [];
  for (let row = 0; row < 5; row++) { const y = 0.75 + row * 0.33; add(box(0.24, 0.015, 3.5, new THREE.MeshPhysicalMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.5, roughness: 0.05 }), -RW + 0.15, y, -0.2), false);
    for (let i = 0; i < 9; i++) { const gk = glasses(row === 2 && i === 4 ? 'stern' : 'rund', fcolsG[(row * 3 + i) % fcolsG.length]); gk.scale.setScalar(1.25); gk.rotation.y = Math.PI / 2; gk.position.set(-RW + 0.0, y - 0.21, -1.75 + i * 0.39); add(gk); A.wall.push(gk); } }
  // Poster neben der Gestell-Wand
  const po = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.87), new THREE.MeshStandardMaterial({ map: posterTex(), roughness: 0.8 })); po.position.set(-RW + 0.02, 1.6, 1.75); po.rotation.y = Math.PI / 2; add(po, false);
  // Sehtafel (Leuchtkasten) an der Rückwand
  const chart = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.93), new THREE.MeshStandardMaterial({ map: eyeChartTex(), emissive: 0xffffff, emissiveMap: eyeChartTex(), emissiveIntensity: 0.55, roughness: 0.5 })); chart.position.set(0.4, 1.5, -RD + 0.06); add(chart, false); add(box(0.7, 1.01, 0.05, navy, 0.4, 1.5, -RD + 0.025), false); A.chart = chart;
  // Sehtest-Platz: Stuhl (Blick −z), Phoropter am Ständer
  const ch = new THREE.Group(); ch.position.set(0.4, 0, 1.3); ch.rotation.y = Math.PI; add(ch); ch.add(box(0.52, 0.1, 0.5, navy, 0, 0.48, 0, 0.03), box(0.52, 0.6, 0.08, navy, 0, 0.82, -0.24, 0.03), cyl(0.05, 0.05, 0.42, steel, 0, 0.22, 0, 10), cyl(0.24, 0.24, 0.03, dark, 0, 0.015, 0, 20)); for (const s of [-1, 1]) ch.add(box(0.06, 0.04, 0.4, navy, s * 0.28, 0.66, 0, 0.015)); A.chair = ch;
  const ph = new THREE.Group(); ph.position.set(1.45, 0, 0.5); add(ph); ph.add(cyl(0.035, 0.035, 1.35, white, 0, 0.68, 0, 10), cyl(0.22, 0.25, 0.05, white, 0, 0.025, 0, 20)); const arm = box(0.5, 0.05, 0.05, white, -0.22, 1.34, 0); ph.add(arm);
  const phh = new THREE.Group(); phh.position.set(-0.45, 1.22, 0); ph.add(phh); phh.add(box(0.34, 0.16, 0.08, M({ color: 0x3a3c44, roughness: 0.35, metalness: 0.3 }), 0, 0, 0, 0.03)); for (const s of [-1, 1]) { phh.add(cyl(0.065, 0.065, 0.09, M({ color: 0x2a2c32, metalness: 0.4, roughness: 0.3 }), s * 0.085, 0, 0, 20)); phh.children[phh.children.length - 1].rotation.x = Math.PI / 2; const l = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), M({ color: 0x9ad0ff, emissive: 0x2a5a8a, emissiveIntensity: 0.5, roughness: 0.05 })); l.position.set(s * 0.085, 0, 0.047); phh.add(l); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; phh.add(sphere(0.007, steel, s * 0.085 + Math.cos(a) * 0.055, Math.sin(a) * 0.055, 0.047, 6)); } } A.phoropter = ph;
  // Garderobenständer rechts vorne (Mantel + Hut + Schal) – den begrüßt Daniel
  const gs = new THREE.Group(); gs.position.set(1.9, 0, 1.75); add(gs); A.coat = gs; const cw = M({ color: 0x6a4a2a, roughness: 0.5 });
  gs.add(cyl(0.03, 0.035, 1.8, cw, 0, 0.9, 0, 10)); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; const l = box(0.32, 0.03, 0.04, cw, Math.cos(a) * 0.13, 0.04, Math.sin(a) * 0.13); l.rotation.y = -a; gs.add(l); const h = box(0.16, 0.025, 0.025, cw, Math.cos(a) * 0.08, 1.72, Math.sin(a) * 0.08); h.rotation.set(0, -a, 0.6); gs.add(h); }
  gs.add(sphere(0.045, cw, 0, 1.82, 0, 12)); const coatM = M({ color: 0x8a6a4a, roughness: 0.85 }); const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.27, 1.05, 18, 1, true), coatM); coat.material.side = THREE.DoubleSide; coat.position.set(0, 1.18, 0.06); gs.add(coat); gs.add(sphere(0.18, coatM, 0, 1.68, 0.05, 16)); gs.children[gs.children.length - 1].scale.set(1.15, 0.45, 0.9);
  for (const s of [-1, 1]) { const sl = cyl(0.055, 0.06, 0.7, coatM, s * 0.2, 1.3, 0.06, 10); sl.rotation.z = s * 0.12; gs.add(sl); } for (let i = 0; i < 3; i++) gs.add(sphere(0.012, M({ color: 0x2a1a10 }), 0, 1.5 - i * 0.16, 0.24, 8));
  const hat = new THREE.Group(); hat.position.set(0, 1.86, 0.02); gs.add(hat); hat.add(cyl(0.17, 0.17, 0.015, M({ color: 0x2a2a30, roughness: 0.6 }), 0, 0, 0, 24), cyl(0.1, 0.11, 0.12, M({ color: 0x2a2a30, roughness: 0.6 }), 0, 0.065, 0, 20), cyl(0.112, 0.112, 0.025, M({ color: 0x8a2a2a }), 0, 0.02, 0, 20));
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 8, 20), M({ color: 0xc8302a, roughness: 0.8 })); scarf.rotation.x = Math.PI / 2; scarf.position.set(0, 1.62, 0.04); gs.add(scarf); gs.add(box(0.08, 0.4, 0.03, M({ color: 0xc8302a, roughness: 0.8 }), 0.06, 1.4, 0.2));
  // Theke rechts hinten mit Spiegel, Etuis, Kasse, Hocker
  const th = new THREE.Group(); th.position.set(1.55, 0, -1.55); add(th); th.add(box(1.6, 0.95, 0.6, white, 0, 0.475, 0, 0.02), box(1.7, 0.05, 0.68, wood, 0, 0.97, 0, 0.01), box(1.62, 0.12, 0.02, navy, 0, 0.8, 0.31));
  const mir = new THREE.Group(); mir.position.set(-0.45, 1.0, 0.05); th.add(mir); mir.add(cyl(0.05, 0.07, 0.03, steel, 0, 0.015, 0, 14), cyl(0.012, 0.012, 0.25, steel, 0, 0.14, 0, 8)); const mr = new THREE.Mesh(new THREE.CircleGeometry(0.15, 32), new THREE.MeshStandardMaterial({ color: 0xd8e8f4, metalness: 1, roughness: 0.04, envMapIntensity: 1.4 })); mr.position.set(0, 0.42, 0.012); mir.add(mr); const mf = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.012, 8, 32), steel); mf.position.set(0, 0.42, 0.012); mir.add(mf); mir.rotation.y = 0.5; A.mirror = mir;
  for (let i = 0; i < 4; i++) { const et = box(0.16, 0.05, 0.07, M({ color: [0x1f3a5a, 0xc8302a, 0x1a1a1a, 0xd8b040][i], roughness: 0.4 }), 0.05 + i * 0.18, 1.02, 0.1, 0.02); th.add(et); }
  th.add(box(0.28, 0.2, 0.22, dark, 0.6, 1.1, -0.15, 0.02)); th.add(box(0.24, 0.14, 0.01, M({ color: 0x5ab0ff, emissive: 0x3a80c0, emissiveIntensity: 0.6 }), 0.6, 1.16, -0.035));
  const disp = lensDisc(false); disp.position.set(-0.05, 1.03, -0.15); disp.rotation.x = -1.2; th.add(disp);
  // Regal hinter der Theke (Rückwand) mit Etuis und Pflegemitteln
  add(box(1.6, 0.04, 0.3, wood, 1.7, 1.5, -RD + 0.15)); add(box(1.6, 0.04, 0.3, wood, 1.7, 1.9, -RD + 0.15)); const cols = [0x2a8ad0, 0xe8e8e8, 0x1f3a5a, 0xf0c02a, 0xe84a8a];
  for (let i = 0; i < 7; i++) { const b = bottle(cols[i % 5], 0.1 + r() * 0.06, 0.022); b.position.set(1.0 + i * 0.22, 1.52, -RD + 0.15); add(b); } for (let i = 0; i < 5; i++) add(box(0.17, 0.06, 0.08, M({ color: cols[(i + 2) % 5], roughness: 0.4 }), 1.05 + i * 0.29, 1.95, -RD + 0.15, 0.02));
  // Präsentiertisch links vorne mit Brillen auf Ständern
  const pt = new THREE.Group(); pt.position.set(-1.25, 0, 1.05); add(pt); pt.add(cyl(0.45, 0.45, 0.05, wood, 0, 0.8, 0, 32), cyl(0.06, 0.06, 0.78, steel, 0, 0.4, 0, 12), cyl(0.3, 0.3, 0.03, dark, 0, 0.015, 0, 24));
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const st = new THREE.Group(); st.position.set(Math.cos(a) * 0.28, 0.83, Math.sin(a) * 0.28); st.rotation.y = -a + Math.PI / 2; pt.add(st); st.add(cyl(0.01, 0.025, 0.12, white, 0, 0.06, 0, 10)); const gk = glasses('rund', fcolsG[(i + 4) % fcolsG.length]); gk.position.set(0, -0.06, -0.12); st.add(gk); }
  const pf = plant(0.9); pf.position.set(-1.9, 0.94, RD - 0.15); add(pf); const pf3 = plant(1.2); pf3.position.set(-2.2, 0, -2.0); add(pf3);
  // Teppich im Sehtest-Bereich
  const rug = new THREE.Mesh(new THREE.CircleGeometry(0.9, 40), M({ color: 0x8ab0c8, roughness: 0.95 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0.4, 0.005, 0.8); add(rug);
  // Uhr, Meisterbrief
  const ck = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.5 })); ck.position.set(-1.2, 2.3, -RD + 0.02); add(ck, false);
  const dip = box(0.4, 0.3, 0.02, M({ color: 0x3a2a1a }), -0.9, 1.65, -RD + 0.01); add(dip, false); add(box(0.34, 0.24, 0.01, M({ color: 0xf8f2e0 }), -0.9, 1.65, -RD + 0.025), false);
  const spot = new THREE.SpotLight(0xfff6e8, 2.2, 4, 0.6, 0.6, 1.2); spot.position.set(ZX + 0.4, 2.6, 1.0); spot.target.position.set(ZX + 0.4, 1.0, 1.3); E.scene.add(spot, spot.target); A.spot = spot;
  const C2l = new THREE.PointLight(0xeaf4ff, 0.6, 3, 1.5); C2l.position.set(-RW + 0.6, 1.6, -0.2); root.add(C2l);
  // --- Wartezimmer hinter der Glaswand (x = RW … RW + 3) ---
  const wr = new THREE.Group(); wr.position.set(RW, 0, 0); add(wr);
  const wfl = new THREE.Mesh(new THREE.PlaneGeometry(3.2, RD * 2), M({ map: floorTex(), roughness: 0.3 })); wfl.rotation.x = -Math.PI / 2; wfl.position.x = 1.6; wr.add(wfl);
  for (const [w, x, z, ry] of [[3.2, 1.6, -RD, 0], [RD * 2, 3.2, 0, -Math.PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, RH), wallM); m.position.set(x, RH / 2, z); m.rotation.y = ry; wr.add(m); }
  const wc = new THREE.Mesh(new THREE.PlaneGeometry(3.2, RD * 2), M({ color: 0xf6f8f8 })); wc.rotation.x = Math.PI / 2; wc.position.set(1.6, RH, 0); wr.add(wc);
  for (let i = 0; i < 5; i++) { const c = new THREE.Group(); c.position.set(2.9, 0, -1.8 + i * 0.75); c.rotation.y = -Math.PI / 2; wr.add(c); c.add(box(0.48, 0.06, 0.45, M({ color: 0xc8706a, roughness: 0.4 }), 0, 0.46, 0, 0.02), box(0.48, 0.45, 0.06, M({ color: 0xc8706a, roughness: 0.4 }), 0, 0.72, -0.2, 0.02), box(0.04, 0.44, 0.04, steel, -0.2, 0.22, 0), box(0.04, 0.44, 0.04, steel, 0.2, 0.22, 0)); }
  const aq = new THREE.Group(); aq.position.set(1.2, 0, -RD + 0.35); wr.add(aq); aq.add(box(1.0, 0.75, 0.45, M({ color: 0x3a3a40 }), 0, 0.38, 0)); aq.add(box(0.96, 0.5, 0.4, new THREE.MeshStandardMaterial({ color: 0x4ab0d8, transparent: true, opacity: 0.55, roughness: 0.05, emissive: 0x2a80a0, emissiveIntensity: 0.4 }), 0, 1.0, 0)); for (let i = 0; i < 5; i++) aq.add(sphere(0.03, M({ color: [0xff8a2a, 0xf0d02a, 0xff4a6a][i % 3] }), -0.35 + i * 0.17, 0.95 + (i % 2) * 0.12, 0.05, 8));
  const wp = plant(1.1); wp.position.set(2.85, 0, RD - 0.4); wr.add(wp); const mag = box(0.5, 0.42, 0.5, M({ color: 0xf4f4f0 }), 2.4, 0.21, 1.9); wr.add(mag); for (let i = 0; i < 3; i++) wr.add(box(0.2, 0.01, 0.27, M({ color: [0xe84a4a, 0x2a8ad0, 0xf0c02a][i] }), 2.4 + (i - 1) * 0.06, 0.43 + i * 0.012, 1.9));
  wr.add(box(3.2, 0.9, 0.2, wallM, 1.6, 0.45, RD), box(3.2, 0.5, 0.2, wallM, 1.6, RH - 0.25, RD)); const wgl = new THREE.Mesh(new THREE.PlaneGeometry(3.0, RH - 1.4), glassM); wgl.position.set(1.6, 0.9 + (RH - 1.4) / 2, RD); wr.add(wgl);
  const wpt = new THREE.PointLight(0xf4f8ff, 0.8, 5, 1.4); wpt.position.set(1.6, RH - 0.3, 0); wr.add(wpt);
  noCast.forEach(o => o.traverse(m => { if (m.isMesh) m.castShadow = false; }));
  // --- Draußen: Praxisgebäude (Front bei z = RD) ---
  const bld = new THREE.Group(); bld.position.set(1.4, 0, RD); add(bld); const BW = 9.0;
  const facM = M({ color: 0xf2f0ea, roughness: 0.9 }); bld.add(box(BW, 10.5 - RH, 0.3, facM, 0, RH + (10.5 - RH) / 2, -0.12)); // Obergeschosse; das Erdgeschoss bilden Praxis- und Wartezimmer-Front
  bld.add(box(0.6, RH, 0.3, facM, -BW / 2 + 0.3, RH / 2, -0.12)); bld.add(box(0.3, RH, 0.3, facM, BW / 2 - 0.15, RH / 2, -0.12));
  for (let fy = 4.2; fy < 10; fy += 2.7) for (const fx of [-3.2, -1.6, 0, 1.6, 3.2]) { bld.add(box(0.9, 1.3, 0.06, M({ color: 0x8ab0c8, roughness: 0.15, metalness: 0.4 }), fx, fy, 0.06)); bld.add(box(1.04, 0.08, 0.14, M({ color: 0xf4f2ea }), fx, fy - 0.7, 0.1)); }
  const roofS = gable(BW + 0.6, 2.4, 8.4, M({ map: T.roof(0x5a6a7a, 3, 2) })); roofS.position.set(0, 10.5, -4.1); bld.add(roofS); bld.add(box(BW, 10.5 - RH, 8, facM, 0, RH + (10.5 - RH) / 2, -4.4));
  const sign = box(4.2, 0.6, 0.14, M({ map: signTex('OPTIK SCHARFBLICK', '#1f3a5a', '#ffffff', 1024, 150, 92) }), -1.4, 3.15, 0.2); bld.add(sign); A.sign = sign;
  const gSign = new THREE.Group(); gSign.position.set(2.6, 3.1, 0.55); bld.add(gSign); gSign.add(box(0.05, 0.05, 0.5, steel, 0, 0.12, -0.25)); { const gm = M({ color: 0x1f3a5a, roughness: 0.35, metalness: 0.3 }); for (const sx of [-1, 1]) { const rg = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 12, 32), gm); rg.position.x = sx * 0.28; gSign.add(rg); const ln = new THREE.Mesh(new THREE.CircleGeometry(0.2, 28), M({ color: 0xd8f0ff, emissive: 0x9ad0ff, emissiveIntensity: 0.5, roughness: 0.1 })); ln.position.set(sx * 0.28, 0, 0.01); gSign.add(ln); } gSign.add(box(0.14, 0.05, 0.05, gm, 0, 0.06, 0)); }
  // Eingang rechts neben dem Wartezimmer
  bld.add(box(1.2, 2.3, 0.08, M({ color: 0x1f8a82, roughness: 0.4 }), 3.3, 1.15, 0.1)); bld.add(box(1.0, 1.8, 0.02, glassM, 3.3, 1.2, 0.15)); bld.add(box(0.6, 0.4, 0.02, M({ map: signTex('OPTIKER', '#ffffff', '#1f3a5a', 512, 200, 80) }), 2.25, 1.5, 0.14));
  bld.add(box(1.6, 0.12, 1.0, M({ color: 0xb8b2a6 }), 3.3, 0.18, 0.5));
  const fcols = [0xf0d8a8, 0xd8b8a0, 0xc8d8e0, 0xe8c8c0, 0xd0e0c0, 0xf0e0c8, 0xc8c0d8];
  const shops = [{ name: 'BÄCKEREI', bg: '#8a4a2a', fg: '#ffffff', awning: stripes('#c87a3a', '#f4f0e6') }, null, { name: 'BLUMEN', bg: '#3a7a3a', fg: '#ffffff', awning: stripes('#5aa04a', '#f4f0e6') }, { name: 'DROGERIE', bg: '#2a6ad0', fg: '#ffffff' }, null, { name: 'BUCHLADEN', bg: '#6a2a4a', fg: '#ffffff' }];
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
