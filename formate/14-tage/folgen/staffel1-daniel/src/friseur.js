// Friseursalon „Schnittpunkt“ (frei erfunden) + Straße davor: Gehweg, Fahrbahn, Häuserzeile gegenüber, Nachbarläden, Bäume, Autos, Hügel-Horizont.
// Liegt bei x = 150. Salon lokal: x −2,6 … 2,6, z −2,2 … 2,2 (Schaufenster vorne bei z = +2,2, Blick nach +z auf die Straße), Höhe 2,9.
// Stationen: Spiegel + Stühle an der Rückwand (Stuhl A bei x = −0,9, Stuhl B bei x = +1,1), Waschbecken rechts (x = +2,0), Wartebank links vorn.
import * as THREE from 'three';
import { auto } from './autos.js';
import { T, M, box, cyl, sphere, rng, label, gable } from './tex.js';

export const SX = 150;
const RW = 2.6, RD = 2.2, RH = 2.9;
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
function checker() { const [c, x] = cv(512, 512); const n = 8, s = 64; const r = rng(4); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#1d1d22' : '#f1eee6'; x.fillRect(i * s, j * s, s, s); x.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.05})`; x.fillRect(i * s, j * s, s, s); }
  x.strokeStyle = 'rgba(120,120,120,0.5)'; x.lineWidth = 2; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(512, i * s); x.stroke(); } return ctex(c, 5, 4); }
function paneling() { const [c, x] = cv(512, 256); x.fillStyle = '#6b4428'; x.fillRect(0, 0, 512, 256); const r = rng(8); for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.1})`; x.fillRect(i * 64, 0, 3, 256); x.fillStyle = 'rgba(255,220,180,0.06)'; x.fillRect(i * 64 + 8, 20, 48, 216); }
  for (let k = 0; k < 120; k++) { x.strokeStyle = `rgba(30,15,5,${0.05 + r() * 0.08})`; x.beginPath(); const px = r() * 512; x.moveTo(px, 0); x.lineTo(px + r() * 6 - 3, 256); x.stroke(); } return ctex(c, 3, 1); }
function wallTex() { const [c, x] = cv(512, 512); x.fillStyle = '#5e8a7a'; x.fillRect(0, 0, 512, 512); const r = rng(6); for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(255,255,255,0.05)'; x.fillRect(i * 20, 0, 10, 512); } for (let i = 0; i < 6000; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.04})`; x.fillRect(r() * 512, r() * 512, 2, 2); } return ctex(c, 2, 1); }
function posterHair() { const [c, x] = cv(512, 720); x.fillStyle = '#f3ead6'; x.fillRect(0, 0, 512, 720); x.fillStyle = '#b8342a'; x.font = 'bold 54px Poppins'; x.textAlign = 'center'; x.fillText('FRISUREN', 256, 70);
  const cuts = ['#2a1a10', '#5a3a22', '#1a1a1a', '#8a5a2a', '#3a2416', '#c89a5a']; for (let i = 0; i < 6; i++) { const cx = 130 + (i % 2) * 250, cy = 190 + Math.floor(i / 2) * 190; x.fillStyle = '#e8b896'; x.beginPath(); x.ellipse(cx, cy + 15, 52, 62, 0, 0, 7); x.fill(); x.fillStyle = cuts[i];
    x.beginPath(); if (i === 0) { x.ellipse(cx, cy - 22, 58, 40, 0, Math.PI, 0); } else if (i === 1) { x.moveTo(cx - 58, cy); x.quadraticCurveTo(cx, cy - 110, cx + 58, cy); x.lineTo(cx + 40, cy - 25); x.lineTo(cx - 40, cy - 25); } else if (i === 2) { x.ellipse(cx, cy - 30, 50, 24, 0, Math.PI, 0); } else if (i === 3) { x.ellipse(cx, cy - 25, 60, 48, 0, Math.PI, 0); x.rect(cx - 62, cy - 25, 18, 70); x.rect(cx + 44, cy - 25, 18, 70); } else if (i === 4) { x.moveTo(cx - 55, cy - 10); x.lineTo(cx - 20, cy - 70); x.lineTo(cx + 55, cy - 30); x.lineTo(cx + 55, cy - 10); } else { x.ellipse(cx, cy - 28, 56, 34, 0.2, Math.PI, 0); } x.fill();
    x.fillStyle = '#222'; x.beginPath(); x.arc(cx - 18, cy + 12, 5, 0, 7); x.arc(cx + 18, cy + 12, 5, 0, 7); x.fill(); x.font = 'bold 26px Poppins'; x.fillText(['KLASSIK', 'TOLLE', 'BUZZ', 'BOB', 'UNDERCUT', 'SURFER'][i], cx, cy + 100); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function priceBoard() { const [c, x] = cv(512, 400); x.fillStyle = '#1e2a24'; x.fillRect(0, 0, 512, 400); x.strokeStyle = '#c9a54a'; x.lineWidth = 10; x.strokeRect(8, 8, 496, 384); x.fillStyle = '#f2e6c0'; x.font = 'bold 44px Poppins'; x.textAlign = 'center'; x.fillText('PREISE', 256, 70);
  x.font = 'bold 32px Poppins'; x.textAlign = 'left'; [['Schnitt', '18 €'], ['Waschen', '6 €'], ['Bart', '12 €'], ['Augenbraue', '5 €'], ['Notfall', '??? €']].forEach(([a, b], i) => { x.fillText(a, 40, 130 + i * 56); x.textAlign = 'right'; x.fillText(b, 470, 130 + i * 56); x.textAlign = 'left'; }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function signTex(text, bg, fg, w = 1024, h = 200, size = 120) { const [c, x] = cv(w, h); x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.font = `bold ${size}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 6); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function windowText() { const [c, x] = cv(1024, 256); x.clearRect(0, 0, 1024, 256); x.fillStyle = '#f4e2a8'; x.font = 'bold 110px Poppins'; x.textAlign = 'center'; x.fillText('SCHNITTPUNKT', 512, 120); x.font = 'bold 54px Poppins'; x.fillText('FRISEUR · SEIT 1987', 512, 200); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function poleTex() { const [c, x] = cv(128, 256); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 128, 256); for (let i = -4; i < 8; i++) { x.fillStyle = i % 2 ? '#d22a2a' : '#2a4ad2'; x.beginPath(); x.moveTo(0, i * 48); x.lineTo(128, i * 48 + 64); x.lineTo(128, i * 48 + 88); x.lineTo(0, i * 48 + 24); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
export function asphalt() { const [c, x] = cv(512, 512); const r = rng(12); x.fillStyle = '#4a4c52'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 20000; i++) { const v = r(); x.fillStyle = v < 0.5 ? `rgba(0,0,0,${r() * 0.15})` : `rgba(255,255,255,${r() * 0.08})`; x.fillRect(r() * 512, r() * 512, 2, 2); } return ctex(c, 20, 3); }
export function paving() { const [c, x] = cv(512, 512); const r = rng(14); x.fillStyle = '#b8b2a6'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.07})`; x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } x.strokeStyle = 'rgba(80,75,65,0.6)'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(512, i * 64); x.stroke(); } return ctex(c, 30, 2); }

export function hedgeTrimmer() { const g = new THREE.Group(); const red = M({ color: 0xd8342a, roughness: 0.4 }), steel = M({ color: 0xc8ccd2, metalness: 0.85, roughness: 0.25 });
  for (const s of [-1, 1]) { const bl = box(0.035, 0.5, 0.008, steel, s * 0.02, 0.32, 0); bl.rotation.z = s * 0.06; g.add(bl); const hd = box(0.04, 0.3, 0.04, red, s * 0.05, -0.08, 0, 0.012); hd.rotation.z = -s * 0.18; g.add(hd); }
  g.add(cyl(0.02, 0.02, 0.03, M({ color: 0x333333, metalness: 0.6 }), 0, 0.07, 0, 12)); return g; }
export function scissors() { const g = new THREE.Group(); const steel = M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.2 }), blk = M({ color: 0x1a1a1a, roughness: 0.4 });
  for (const s of [-1, 1]) { const bl = box(0.012, 0.11, 0.003, steel, s * 0.008, 0.06, 0); bl.rotation.z = s * 0.15; g.add(bl); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.015, 0.004, 6, 14), blk); ring.position.set(s * 0.02, -0.02, 0); g.add(ring); } return g; }
export function comb() { const g = new THREE.Group(); const cm = M({ color: 0x1a1a1a, roughness: 0.35 }); g.add(box(0.16, 0.03, 0.006, cm, 0, 0, 0)); for (let i = 0; i < 14; i++) g.add(box(0.004, 0.035, 0.005, cm, -0.07 + i * 0.011, -0.03, 0)); return g; }
export function waxStrip(hairy = 0) { const g = new THREE.Group(); g.add(box(0.11, 0.03, 0.004, M({ color: 0x6ac0f0, roughness: 0.5 }), 0, 0, 0)); g.add(box(0.03, 0.032, 0.005, M({ color: 0xffffff, roughness: 0.6 }), 0.045, 0, 0.001)); if (hairy) { const hm = M({ color: 0x2e1e12, roughness: 0.6 }); for (let i = 0; i < 22; i++) g.add(box(0.002, 0.012, 0.002, hm, -0.045 + i * 0.0043, (i % 3 - 1) * 0.004, 0.003)); } return g; }
// Haarhaufen auf dem Boden (Strähnen) + Fund: zwei Chips, USB-Stick
export function hairPile(seed = 3) { const g = new THREE.Group(); const r = rng(seed); const hm = new THREE.MeshStandardMaterial({ color: 0x3a2616, roughness: 0.4 });
  for (let i = 0; i < 260; i++) { const a = r() * Math.PI * 2, rad = Math.pow(r(), 0.7) * 0.32; const p0 = new THREE.Vector3(Math.cos(a) * rad, 0.005 + (0.32 - rad) * 0.25 * r(), Math.sin(a) * rad); const d = new THREE.Vector3(r() - 0.5, (r() - 0.3) * 0.2, r() - 0.5).normalize().multiplyScalar(0.06 + r() * 0.08);
    const p1 = p0.clone().addScaledVector(d, 0.5).add(new THREE.Vector3(0, 0.01, 0)), p2 = p0.clone().add(d); g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p0, p1, p2]), 5, 0.0035, 4), hm)); }
  const chipM = M({ color: 0xe8b84a, roughness: 0.5 }); const chips = []; for (let i = 0; i < 2; i++) { const ch = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 8, 0, Math.PI * 2, 0, 0.6), chipM); ch.scale.set(1.2, 0.5, 0.9); ch.position.set(-0.06 + i * 0.12, 0.055, 0.05 - i * 0.04); ch.rotation.set(0.4, i, 0.3); ch.castShadow = true; g.add(ch); chips.push(ch); }
  const usb = new THREE.Group(); usb.add(box(0.05, 0.012, 0.018, M({ color: 0x2a6ad0, roughness: 0.4 }), 0, 0, 0, 0.003), box(0.018, 0.008, 0.013, M({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.2 }), 0.033, 0, 0)); usb.position.set(0.05, 0.06, 0.11); usb.rotation.set(0.2, 0.6, 0.15); g.add(usb);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData = { chips, usb }; return g; }
// Frisierumhang (sitzend), Kopf frei
export function cape(col = 0x22303a) { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.55, side: THREE.DoubleSide });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.42, 0.62, 32, 1, true), m); c.position.y = -0.3; c.scale.z = 0.85; g.add(c); const top = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 8, 24), new THREE.MeshStandardMaterial({ color: 0xf4f4f0 })); top.rotation.x = Math.PI / 2; g.add(top);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }

function chair(col = 0xb0242a) { const g = new THREE.Group(); const chrome = M({ color: 0xd8dce2, metalness: 0.95, roughness: 0.15 }), leather = M({ color: col, roughness: 0.35 }), blk = M({ color: 0x1a1a1a, roughness: 0.5 });
  g.add(cyl(0.3, 0.3, 0.04, chrome, 0, 0.02, 0, 32), cyl(0.06, 0.08, 0.36, chrome, 0, 0.22, 0, 16));
  g.add(box(0.56, 0.12, 0.52, leather, 0, 0.46, 0, 0.04)); g.add(box(0.52, 0.66, 0.12, leather, 0, 0.84, -0.24, 0.05)); g.add(box(0.3, 0.14, 0.08, leather, 0, 1.25, -0.27, 0.035));
  for (const s of [-1, 1]) { g.add(box(0.07, 0.06, 0.44, leather, s * 0.31, 0.68, 0.0, 0.025)); g.add(box(0.03, 0.18, 0.03, chrome, s * 0.31, 0.58, 0.18)); g.add(box(0.03, 0.18, 0.03, chrome, s * 0.31, 0.58, -0.16)); }
  g.add(box(0.36, 0.03, 0.16, chrome, 0, 0.16, 0.4)); g.add(box(0.03, 0.3, 0.03, chrome, 0, 0.28, 0.32)); g.add(box(0.08, 0.04, 0.08, blk, 0.18, 0.12, 0.12));
  g.userData.w = w; g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g; }
export function bottle(col, h = 0.16, r = 0.03) { const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.85 }); g.add(cyl(r, r, h, m, 0, h / 2, 0, 14), cyl(r * 0.5, r * 0.5, 0.03, M({ color: 0x222222 }), 0, h + 0.015, 0, 10)); return g; }
export function plant(s = 1) { const g = new THREE.Group(); g.add(cyl(0.14 * s, 0.11 * s, 0.26 * s, M({ color: 0xc86a3a, roughness: 0.8 }), 0, 0.13 * s, 0, 18)); const lm = M({ map: T.leaves(0x3f8a3a), roughness: 0.7 }); const r = rng(7);
  for (let i = 0; i < 9; i++) { const l = sphere(0.12 * s, lm, (r() - 0.5) * 0.22 * s, 0.42 * s + r() * 0.35 * s, (r() - 0.5) * 0.22 * s, 10); l.scale.set(0.8, 1.3, 0.8); g.add(l); } return g; }
export function tree(r, h = 5) { const g = new THREE.Group(); g.add(cyl(0.14, 0.2, h * 0.55, M({ map: T.bark(0x6a4a30, 1, 2) }), 0, h * 0.27, 0, 10)); const lm = M({ map: T.leaves(0x4c9a34), roughness: 0.8 });
  for (let i = 0; i < 6; i++) { const b = sphere(1.0 + r() * 0.5, lm, (r() - 0.5) * 1.6, h * 0.62 + r() * 1.2, (r() - 0.5) * 1.6, 12); g.add(b); } g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
export function car(col) { return auto(col); }   // Nils 13.12.: überall das detaillierte Auto mit Scheiben (autos.js)
export function lamp() { const g = new THREE.Group(); const m = M({ color: 0x2a3036, roughness: 0.4, metalness: 0.5 }); g.add(cyl(0.06, 0.08, 4.5, m, 0, 2.25, 0, 10), box(0.9, 0.06, 0.08, m, 0.4, 4.45, 0), box(0.4, 0.1, 0.22, M({ color: 0xf4f0e0, emissive: 0xfff0c0, emissiveIntensity: 0.2 }), 0.8, 4.38, 0)); return g; }
export function facade(w, h, col, r, shop) { // Haus der Straßenzeile, Front nach +z (lokal), Breite w, Höhe h. Läden: echter Verkaufsraum (3 m tief) hinter Glas (Nils 13.12.)
  const g = new THREE.Group(); const wallM = M({ color: col, roughness: 0.9 }); const glass = M({ color: 0x8ab0c8, roughness: 0.15, metalness: 0.4 }), white = M({ color: 0xf4f2ea });
  const SD = 3.0, GH = 3.1;   // Ladentiefe, Erdgeschoss-Höhe
  if (shop) { g.add(box(w, h - GH, 8, wallM, 0, GH + (h - GH) / 2, -4)); g.add(box(w, GH, 8 - SD, wallM, 0, GH / 2, -SD - (8 - SD) / 2)); for (const sx of [-1, 1]) g.add(box(0.3, GH, SD, wallM, sx * (w / 2 - 0.15), GH / 2, -SD / 2)); }
  else g.add(box(w, h, 8, wallM, 0, h / 2, -4));
  const roof = gable(w + 0.4, 2.2, 8.4, M({ map: T.roof(0xa8442e, 3, 2) })); roof.position.set(0, h, -4); g.add(roof);
  for (let fy = shop ? 4.4 : 3.6; fy < h - 0.8; fy += 2.7) for (let fx = -w / 2 + 0.9; fx < w / 2 - 0.5; fx += 1.5) { g.add(box(0.9, 1.3, 0.06, glass, fx + 0.25, fy, 0.02)); g.add(box(1.04, 0.08, 0.14, white, fx + 0.25, fy - 0.7, 0.06)); g.add(box(1.04, 0.1, 0.08, white, fx + 0.25, fy + 0.7, 0.04)); if (r() < 0.35) g.add(box(0.95, 0.25, 0.25, M({ color: 0x3a8a3a }), fx + 0.25, fy - 0.55, 0.18)); }
  g.add(box(w, 0.25, 0.3, M({ color: 0xe8e2d4 }), 0, 3.25, 0.1));
  if (shop) { const iw = w - 0.6; const n = shop.name;
    // Innenraum: Boden, Decke mit Lichtband, Rückwand
    g.add(box(iw, 0.04, SD, M({ map: T.planks(n === 'EISCAFÉ' ? 0xd8c8b0 : 0xb89a7a, 2, 1, 5), roughness: 0.6 }), 0, 0.02, -SD / 2)); g.add(box(iw, 0.05, SD, M({ color: 0xf4f2ee }), 0, GH - 0.03, -SD / 2));
    for (const z of [-0.8, -2.2]) g.add(box(iw * 0.7, 0.04, 0.25, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4e0, emissiveIntensity: 0.9 }), 0, GH - 0.07, z));
    const back = M({ color: n === 'FAHRSCHULE' ? 0xdfe8f4 : n === 'BLUMEN' ? 0xe8f0e0 : n === 'EISCAFÉ' ? 0xf8e8ee : 0xf2ece0, roughness: 0.9 }); g.add(box(iw, GH, 0.05, back, 0, GH / 2, -SD + 0.02));
    const fill = (cols, rows, y0, dy, sx, sh) => { for (let j = 0; j < rows; j++) { g.add(box(iw - 0.4, 0.04, 0.35, M({ color: 0xb08a5a }), 0, y0 + j * dy, -SD + 0.22)); for (let i = 0; i < Math.floor((iw - 0.5) / sx); i++) { const c = cols[Math.floor(r() * cols.length)]; g.add(box(sx * 0.8, sh * (0.7 + r() * 0.3), 0.24, M({ color: c, roughness: 0.6 }), -iw / 2 + 0.35 + i * sx, y0 + j * dy + sh / 2 + 0.02, -SD + 0.22)); } } };
    if (n === 'FAHRSCHULE') { // Theorieraum: Leinwand mit Schild, Tische, Stühle, Plakate
      g.add(box(1.8, 1.0, 0.04, M({ color: 0xffffff }), 0, 1.75, -SD + 0.06)); g.add(box(0.5, 0.5, 0.02, M({ color: 0xd8242a }), 0, 1.75, -SD + 0.09)); g.add(box(0.3, 0.08, 0.02, white, 0, 1.75, -SD + 0.1));
      for (const px of [-iw / 2 + 0.6, iw / 2 - 0.6]) g.add(box(0.6, 0.8, 0.02, M({ color: px < 0 ? 0x2a6ad0 : 0xf0c02a }), px, 1.7, -SD + 0.06));
      for (let i = 0; i < 2; i++) for (let j = -1; j <= 1; j++) { const tx = j * (iw / 3.2), tz = -1.0 - i * 0.9; g.add(box(0.9, 0.05, 0.45, M({ color: 0xe8e4dc }), tx, 0.74, tz)); for (const sx of [-0.4, 0.4]) for (const sz of [-0.18, 0.18]) g.add(box(0.03, 0.72, 0.03, M({ color: 0x5a5a5e }), tx + sx, 0.36, tz + sz)); g.add(box(0.4, 0.05, 0.4, M({ color: 0x2a6ad0 }), tx, 0.46, tz + 0.45)); g.add(box(0.4, 0.45, 0.05, M({ color: 0x2a6ad0 }), tx, 0.7, tz + 0.66)); g.add(box(0.3, 0.02, 0.22, M({ color: 0xfaf6e8 }), tx + 0.1, 0.78, tz)); } }
    else if (n === 'BLUMEN') { const fc = [0xe84a6a, 0xf0c02a, 0xf4f4f0, 0xa04ad8, 0xf07a2a, 0xd8242a, 0x8ad0f0];
      for (let row = 0; row < 3; row++) for (let i = 0; i < Math.floor(iw / 0.45); i++) { const x = -iw / 2 + 0.3 + i * 0.45, z = -SD + 0.4 + row * 0.6, y = 0.3 + (2 - row) * 0.35; g.add(cyl(0.16, 0.13, 0.3, M({ color: 0x6a7a8a, metalness: 0.6, roughness: 0.3 }), x, y, z, 12)); g.add(box(0.5, 0.04, 0.3, M({ color: 0x8a6a4a }), x, y - 0.17, z)); for (let k = 0; k < 6; k++) { g.add(cyl(0.006, 0.006, 0.4, M({ color: 0x3a7a2a }), x + (r() - 0.5) * 0.15, y + 0.3, z + (r() - 0.5) * 0.15, 4)); g.add(sphere(0.05, M({ color: fc[(i + k + row) % fc.length], roughness: 0.7 }), x + (r() - 0.5) * 0.18, y + 0.5 + r() * 0.1, z + (r() - 0.5) * 0.16, 8)); } }
      g.add(box(1.2, 0.95, 0.5, M({ color: 0x7a5a3a }), iw / 2 - 0.8, 0.48, -0.9)); }
    else if (n === 'EISCAFÉ') { // Eistheke mit Sorten, Tischchen, Kaffeemaschine
      const th = new THREE.Group(); th.position.set(-iw / 2 + 1.4, 0, -1.6); g.add(th); th.add(box(2.4, 0.95, 0.7, M({ color: 0xf4f4f0 }), 0, 0.48, 0, 0.02)); th.add(box(2.4, 0.35, 0.6, new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, roughness: 0.02, depthWrite: false }), 0, 1.12, 0.05));
      const ic = [0xf4c8d8, 0x8a5a3a, 0xf8f0d8, 0x9ad87a, 0xf0e070, 0xd84a6a, 0x7ab0e8, 0xf4a060]; ic.forEach((c, i) => { th.add(box(0.26, 0.08, 0.26, M({ color: 0xd8dce2, metalness: 0.7 }), -1.0 + (i % 4) * 0.66 / 1.0, 0.97, -0.12 + Math.floor(i / 4) * 0.3)); th.add(sphere(0.12, M({ color: c, roughness: 0.6 }), -1.0 + (i % 4) * 0.66, 1.0, -0.12 + Math.floor(i / 4) * 0.3, 10)).scale.set(1, 0.45, 1); });
      g.add(box(0.5, 0.6, 0.4, M({ color: 0x2a2a2e, metalness: 0.5 }), -iw / 2 + 0.6, 1.25, -SD + 0.3)); fill([0xf4f4f0, 0xd8e8f0, 0xf8d8e0], 1, 1.6, 0.4, 0.25, 0.2);
      { const au = new THREE.Group(); au.position.set(-iw / 2 + 1.4, 0, 0.42); g.add(au); au.add(box(2.2, 1.0, 0.55, M({ color: 0x7ac8e8, roughness: 0.5 }), 0, 0.5, 0, 0.03)); au.add(box(2.3, 0.06, 0.65, M({ color: 0xf4f4f0 }), 0, 1.03, 0)); [0xf4c8d8, 0x8a5a3a, 0xf8f0d8, 0x9ad87a, 0xf0e070, 0xd84a6a].forEach((c, i) => { au.add(box(0.28, 0.06, 0.22, M({ color: 0xd8dce2, metalness: 0.7 }), -0.85 + i * 0.34, 1.09, 0)); au.add(sphere(0.11, M({ color: c, roughness: 0.6 }), -0.85 + i * 0.34, 1.12, 0, 10)).scale.set(1, 0.5, 1); });
        au.add(box(2.2, 0.32, 0.5, new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, roughness: 0.02, depthWrite: false }), 0, 1.25, 0.02)); const ec = document.createElement('canvas'); ec.width = 512; ec.height = 96; { const x = ec.getContext('2d'); x.fillStyle = '#f4f4f0'; x.fillRect(0, 0, 512, 96); x.fillStyle = '#d84a7a'; x.font = 'bold 60px Poppins'; x.textAlign = 'center'; x.fillText('EIS ZUM MITNEHMEN', 256, 70); } const et = new THREE.CanvasTexture(ec); et.colorSpace = THREE.SRGBColorSpace; au.add(box(2.2, 0.3, 0.03, M({ map: et }), 0, 0.72, 0.29)); }
      for (const tx of [iw / 2 - 1.0, iw / 2 - 2.2]) { g.add(cyl(0.32, 0.32, 0.03, M({ color: 0xf4f4f0 }), tx, 0.74, -1.3, 16)); g.add(cyl(0.03, 0.03, 0.74, M({ color: 0x5a5a5e }), tx, 0.37, -1.3, 6)); for (const sx of [-0.5, 0.5]) { g.add(cyl(0.18, 0.18, 0.04, M({ color: 0x7ac8e8 }), tx + sx, 0.46, -1.3, 12)); g.add(box(0.34, 0.36, 0.04, M({ color: 0x7ac8e8 }), tx + sx * 1.35, 0.66, -1.3)); } } }
    else { const cols = n === 'APOTHEKE' ? [0xf4f4f4, 0x3a8a5a, 0xd8e8f0] : n === 'BÄCKEREI' ? [0xc8863a, 0xe0b070, 0x9a5a2a] : n === 'BUCHLADEN' ? [0x2a4a8a, 0x8a2a2a, 0x2a6a3a, 0xd8b040] : n === 'POST' ? [0xf0c02a, 0xc8a070, 0xe8d8b0] : [0xd8342a, 0x2a6ad0, 0xf0c02a, 0x3a8a3a, 0xf4f4f0];
      fill(cols, 4, 0.35, 0.55, 0.32, 0.38); g.add(box(1.4, 1.0, 0.55, M({ color: 0xe8e4dc }), iw / 2 - 1.0, 0.5, -1.0)); g.add(box(0.35, 0.3, 0.3, M({ color: 0x2a2a2e }), iw / 2 - 1.0, 1.15, -1.0)); }
    // Schaufenster: Rahmen, Scheibe, Tür, Schild, Markise
    const fr = M({ color: 0x2a2c30, roughness: 0.4, metalness: 0.4 });
    g.add(box(iw, 0.5, 0.1, wallM, 0, 0.25, 0.02)); g.add(box(iw, 0.12, 0.12, fr, 0, 0.52, 0.05)); g.add(box(iw, 0.12, 0.12, fr, 0, GH - 0.36, 0.05)); for (const fx of [-iw / 2, -iw / 6, iw / 6, iw / 2]) g.add(box(0.1, GH - 0.4, 0.12, fr, fx, (GH - 0.4) / 2 + 0.2, 0.05));
    g.add(box(iw, GH - 0.9, 0.02, new THREE.MeshPhysicalMaterial({ color: 0xd8ecf8, transparent: true, opacity: 0.14, roughness: 0.03, metalness: 0.1, depthWrite: false }), 0, 0.5 + (GH - 0.9) / 2, 0.04));
    g.add(box(w - 0.4, 0.5, 0.12, M({ map: signTex(n, shop.bg, shop.fg, 1024, 160, 100) }), 0, 2.95, 0.12));
    if (shop.awning) { const aw = box(w - 0.4, 0.06, 1.2, M({ map: shop.awning }), 0, 2.62, 0.62); aw.rotation.x = 0.25; g.add(aw); } }
  else { g.add(box(1.1, 2.1, 0.08, M({ color: 0x6a3a20, roughness: 0.6 }), -w / 4, 1.05, 0.04)); for (let fx = 0.2; fx < w / 2 - 0.6; fx += 1.4) g.add(box(0.9, 1.2, 0.06, glass, fx, 1.5, 0.03)); }
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g; }
export function stripes(a, b) { const [c, x] = cv(256, 64); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(i * 32, 0, 32, 64); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t; }

export function buildFriseur(E) {
  const root = new THREE.Group(); root.name = 'Friseur'; root.position.set(SX, 0, 0); E.scene.add(root); const r = rng(41); const A = {};
  const noCast = []; const add = (o, cast = true) => { root.add(o); if (!cast) noCast.push(o); return o; };
  // --- Innenraum ---
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, RD * 2), M({ map: checker(), roughness: 0.3, envMapIntensity: 0.6 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; add(fl);
  const wallM = M({ map: wallTex(), roughness: 0.85 }), panM = M({ map: paneling(), roughness: 0.55 }), trim = M({ color: 0xc9a54a, metalness: 0.6, roughness: 0.3 });
  const wall = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallM); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; add(m, false); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.0), panM); p.position.set(x, 0.5, z); p.rotation.y = ry; p.translateZ(0.01); p.receiveShadow = true; add(p, false); const tr = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.05), trim); tr.position.set(x, 1.0, z); tr.rotation.y = ry; tr.translateZ(0.015); add(tr, false); };
  wall(RW * 2, RH, 0, RH / 2, -RD, 0); wall(RD * 2, RH, -RW, RH / 2, 0, Math.PI / 2); wall(RD * 2, RH, RW, RH / 2, 0, -Math.PI / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, RD * 2), M({ color: 0xf2efe8 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = RH; add(ceil, false);
  // Spiegel + Ablage an der Rückwand (zwei Plätze)
  const mirM = new THREE.MeshStandardMaterial({ color: 0xbfcad2, metalness: 1, roughness: 0.04, envMapIntensity: 1.4 });
  A.stations = [-0.9, 1.1];
  for (const sx of A.stations) { add(box(0.95, 1.25, 0.04, M({ color: 0x3a2414, roughness: 0.5 }), sx, 1.62, -RD + 0.03)); add(box(0.85, 1.15, 0.02, mirM, sx, 1.62, -RD + 0.06)); for (const dx of [-0.52, 0.52]) { add(box(0.06, 0.22, 0.06, trim, sx + dx, 1.95, -RD + 0.08)); add(sphere(0.045, new THREE.MeshStandardMaterial({ color: 0xfff2d0, emissive: 0xffe8b0, emissiveIntensity: 1.6 }), sx + dx, 2.1, -RD + 0.1, 12)); }
    add(box(1.1, 0.06, 0.4, M({ color: 0xeae6dc, roughness: 0.3 }), sx, 0.92, -RD + 0.2)); add(box(1.0, 0.86, 0.36, M({ color: 0x3a2414, roughness: 0.55 }), sx, 0.45, -RD + 0.2));
    const cols = [0x2a8ad0, 0xe84a8a, 0x3ac07a, 0xf0c02a]; for (let i = 0; i < 4; i++) { const b = bottle(cols[i], 0.12 + r() * 0.08, 0.025); b.position.set(sx - 0.4 + i * 0.09, 0.95, -RD + 0.12); add(b); }
    const jar = new THREE.Group(); jar.add(cyl(0.05, 0.05, 0.2, new THREE.MeshPhysicalMaterial({ color: 0x3ac0e8, transmission: 0, transparent: true, opacity: 0.6, roughness: 0.05, clearcoat: 1 }), 0, 0.1, 0, 18)); for (let i = 0; i < 3; i++) { const cb = comb(); cb.rotation.z = Math.PI / 2 + (i - 1) * 0.2; cb.scale.setScalar(0.8); cb.position.set((i - 1) * 0.012, 0.18, 0); jar.add(cb); } jar.position.set(sx + 0.3, 0.95, -RD + 0.2); add(jar);
    const cl = box(0.05, 0.14, 0.04, M({ color: 0x1a1a1a, roughness: 0.3 }), sx + 0.42, 0.97, -RD + 0.25, 0.012); cl.rotation.z = Math.PI / 2; add(cl); }
  A.chairs = A.stations.map(sx => { const c = chair(); c.position.set(sx, 0, -1.25); add(c); return c; });
  // Preistafel + Frisuren-Poster + Diplom
  const pb = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.55), new THREE.MeshStandardMaterial({ map: priceBoard(), roughness: 0.7 })); pb.position.set(0.1, 1.85, -RD + 0.02); add(pb, false);
  const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.05), new THREE.MeshStandardMaterial({ map: posterHair(), roughness: 0.8 })); ph.position.set(-RW + 0.02, 1.7, -0.9); ph.rotation.y = Math.PI / 2; add(ph, false);
  // Regal mit Produkten (linke Wand)
  for (let k = 0; k < 3; k++) { add(box(0.28, 0.03, 1.2, M({ color: 0x3a2414 }), -RW + 0.15, 1.2 + k * 0.38, 0.55)); for (let i = 0; i < 8; i++) { const b = bottle([0x2a8ad0, 0xe8e8e8, 0x1a1a1a, 0xd8a03a, 0x8a3ad0][(i + k) % 5], 0.12 + r() * 0.1, 0.03); b.position.set(-RW + 0.15, 1.22 + k * 0.38, 0.05 + i * 0.14); add(b); } }
  // Waschbecken (rechte Wand, Rückwärts-Waschplatz)
  const wash = new THREE.Group(); wash.position.set(2.05, 0, 0.35); wash.rotation.y = -Math.PI / 2; add(wash); A.wash = wash;
  wash.add(box(0.7, 0.8, 0.5, M({ color: 0x1a1a1a, roughness: 0.4 }), 0, 0.4, -0.28)); const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M({ color: 0xf4f4f0, roughness: 0.15, side: THREE.DoubleSide })); bowl.scale.set(1.1, 0.6, 0.85); bowl.position.set(0, 0.98, -0.28); wash.add(bowl);
  A.water = new THREE.Mesh(new THREE.CircleGeometry(0.25, 28), new THREE.MeshStandardMaterial({ color: 0x6a4a22, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.92 })); A.water.rotation.x = -Math.PI / 2; A.water.scale.set(1.1, 0.85, 1); A.water.position.set(0, 0.92, -0.28); wash.add(A.water);
  const tap = new THREE.Group(); tap.add(cyl(0.015, 0.015, 0.25, M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.15 }), 0, 0.12, 0, 10)); const sp = box(0.02, 0.02, 0.14, M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.15 }), 0, 0.24, 0.06); tap.add(sp); tap.position.set(0.0, 0.98, -0.5); wash.add(tap);
  A.washChair = chair(0x1a1a1a); A.washChair.position.set(0, 0, 0.32); A.washChair.rotation.y = 0; wash.add(A.washChair);
  A.stream = cyl(0.008, 0.008, 0.2, new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.55, roughness: 0.05 }), 0, 1.0, -0.38, 8); wash.add(A.stream);
  // Handtücher-Stapel + Föhn
  for (let i = 0; i < 4; i++) add(box(0.35, 0.06, 0.25, M({ color: i % 2 ? 0xf4f4f0 : 0x5e8a7a, roughness: 0.95 }), 2.3, 0.86 + i * 0.065, -1.3, 0.02)); add(box(0.6, 0.82, 0.45, M({ color: 0x3a2414 }), 2.25, 0.41, -1.3));
  // Wartebereich vorne links: Bank, Tischchen, Zeitschriften, Pflanze
  add(box(1.4, 0.1, 0.45, M({ color: 0xb0242a, roughness: 0.4 }), -1.7, 0.48, 1.3, 0.03)); add(box(1.4, 0.45, 0.08, M({ color: 0xb0242a, roughness: 0.4 }), -1.7, 0.72, 1.53, 0.03)); for (const dx of [-0.6, 0.6]) add(box(0.05, 0.44, 0.4, M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.2 }), -1.7 + dx, 0.22, 1.3));
  add(cyl(0.25, 0.25, 0.03, M({ color: 0x3a2414 }), -0.75, 0.45, 1.35, 20)); add(cyl(0.03, 0.03, 0.44, M({ color: 0xd8dce2, metalness: 0.9 }), -0.75, 0.22, 1.35, 8)); for (let i = 0; i < 3; i++) { const mg = box(0.2, 0.01, 0.27, M({ color: [0xe84a4a, 0x2a8ad0, 0xf0c02a][i] }), -0.75 + (i - 1) * 0.05, 0.47 + i * 0.012, 1.35); mg.rotation.y = i * 0.4; add(mg); }
  const pl = plant(1.2); pl.position.set(-2.3, 0, 1.9); add(pl); const pl2 = plant(1.0); pl2.position.set(2.35, 0, 1.9); add(pl2);
  // Pendelleuchten + Licht
  for (const lx of [-1.3, 0.1, 1.5]) { add(cyl(0.005, 0.005, 0.5, M({ color: 0x111111 }), lx, RH - 0.25, -0.6, 6), false); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.18, 20, 1, true), M({ color: 0x1e3a30, side: THREE.DoubleSide, roughness: 0.4 })); sh.position.set(lx, RH - 0.55, -0.6); add(sh, false); add(sphere(0.05, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0c8, emissiveIntensity: 2.5 }), lx, RH - 0.62, -0.6, 10), false);
    const pt = new THREE.PointLight(0xffe2b8, 1.6, 4.5, 1.5); pt.position.set(lx, RH - 0.75, -0.5); root.add(pt); }
  // Schaufenster-Front (z = +RD): Rahmen, Glas, Tür mit Glöckchen, Schriftzug
  const frameM = M({ color: 0x1e3a30, roughness: 0.45 }); add(box(RW * 2, 0.35, 0.12, frameM, 0, RH - 0.175, RD), false); add(box(RW * 2, 0.4, 0.12, frameM, 0, 0.2, RD), false);
  for (const fx of [-RW, -0.6, 0.4, RW]) add(box(0.1, RH, 0.12, frameM, fx, RH / 2, RD), false);
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.02, metalness: 0, depthWrite: false, envMapIntensity: 0.6 });
  for (const [a, b] of [[-RW, -0.6], [0.4, RW]]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(b - a, RH - 0.75), glassM); gl.position.set((a + b) / 2, 0.4 + (RH - 0.75) / 2, RD); add(gl, false); }
  const wt = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.45), new THREE.MeshBasicMaterial({ map: windowText(), transparent: true, depthWrite: false, side: THREE.DoubleSide })); wt.position.set(1.5, 1.75, RD + 0.01); add(wt, false);
  const door = new THREE.Group(); door.position.set(-0.6, 0, RD); add(door, false); door.add(box(1.0, 2.25, 0.05, frameM, 0.5, 1.125, 0)); const dg = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.7), glassM); dg.position.set(0.5, 1.2, 0.03); door.add(dg); door.add(box(0.03, 0.3, 0.05, trim, 0.88, 1.05, 0.06)); A.door = door;
  const bell = cyl(0.03, 0.05, 0.06, trim, -0.5, RH - 0.45, RD - 0.1, 12); add(bell, false);
  noCast.forEach(o => o.traverse(m => { if (m.isMesh) m.castShadow = false; }));
  // --- Draußen: Gebäude des Salons + Nachbarn (Front bei z = RD) ---
  const bld = new THREE.Group(); bld.position.set(0, 0, RD); add(bld);
  bld.add(box(RW * 2 + 0.2, 7.5, 0.3, M({ color: 0xe8d8b8, roughness: 0.9 }), 0, RH + 3.75, -0.1)); // Obergeschosse über dem Salon
  for (let fy = 4.2; fy < 10; fy += 2.7) for (const fx of [-1.6, 0, 1.6]) { bld.add(box(0.9, 1.3, 0.06, M({ color: 0x8ab0c8, roughness: 0.15, metalness: 0.4 }), fx, fy, 0.06)); bld.add(box(1.04, 0.08, 0.14, M({ color: 0xf4f2ea }), fx, fy - 0.7, 0.1)); }
  const roofS = gable(RW * 2 + 0.6, 2.4, 8.4, M({ map: T.roof(0xa8442e, 3, 2) })); roofS.position.set(0, RH + 7.5, -4.1); bld.add(roofS);
  const sign = box(3.6, 0.55, 0.14, M({ map: signTex('SCHNITTPUNKT', '#1e3a30', '#f4e2a8') }), 0.3, RH + 0.15, 0.18); bld.add(sign); A.sign = sign;
  const pole = new THREE.Group(); pole.position.set(-RW + 0.15, 1.6, 0.35); bld.add(pole); const pt = poleTex(); pole.add(cyl(0.09, 0.09, 0.8, new THREE.MeshStandardMaterial({ map: pt, roughness: 0.2, emissive: 0xffffff, emissiveMap: pt, emissiveIntensity: 0.25 }), 0, 0, 0, 24)); pole.add(sphere(0.1, trim, 0, 0.45, 0, 14), sphere(0.1, trim, 0, -0.45, 0, 14), box(0.06, 0.06, 0.3, trim, 0, 0, -0.18)); A.pole = pt;
  const cols = [0xf0d8a8, 0xd8b8a0, 0xc8d8e0, 0xe8c8c0, 0xd0e0c0, 0xf0e0c8, 0xc8c0d8];
  const shops = [{ name: 'BÄCKEREI', bg: '#f4e8c8', fg: '#8a4a1a', awning: stripes('#d8342a', '#f4f0e6') }, { name: 'KIOSK', bg: '#2a6ad0', fg: '#ffffff' }, { name: 'BLUMEN', bg: '#3a8a3a', fg: '#ffffff', awning: stripes('#3a8a3a', '#f4f0e6') }, null, { name: 'DÖNER', bg: '#d8342a', fg: '#ffffff' }, null];
  let xr = RW + 0.1, xl = -RW - 0.1; let si = 0;
  for (let i = 0; i < 7; i++) { const w = 5 + r() * 2.5, h = 9 + r() * 4; const fr = facade(w, h, cols[i % cols.length], r, shops[si++ % shops.length]); fr.position.set(xr + w / 2, 0, RD); add(fr); xr += w + 0.05; }
  for (let i = 0; i < 7; i++) { const w = 5 + r() * 2.5, h = 9 + r() * 4; const fr = facade(w, h, cols[(i + 3) % cols.length], r, shops[si++ % shops.length]); fr.position.set(xl - w / 2, 0, RD); add(fr); xl -= w + 0.05; }
  // Gehweg, Bordstein, Fahrbahn, Gegenseite
  const ground = (w, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; add(m); return m; };
  ground(110, 3.0, M({ map: paving(), roughness: 0.85 }), 0, 0.12, RD + 1.5); add(box(110, 0.14, 0.18, M({ color: 0xa8a49a }), 0, 0.06, RD + 3.05));
  ground(110, 7.0, M({ map: asphalt(), roughness: 0.9 }), 0, 0.0, RD + 6.6); for (let i = -27; i < 27; i++) add(box(1.6, 0.01, 0.12, M({ color: 0xf4f4f0 }), i * 4, 0.012, RD + 6.6));
  add(box(110, 0.14, 0.18, M({ color: 0xa8a49a }), 0, 0.06, RD + 10.15)); ground(110, 3.0, M({ map: paving(), roughness: 0.85 }), 0, 0.12, RD + 11.6);
  let xo = -55; let k = 0; while (xo < 55) { const w = 5.5 + r() * 2.5, h = 8 + r() * 6; const fr = facade(w, h, cols[(k + 2) % cols.length], r, k % 4 === 1 ? shops[(k >> 2) % 3 + 1] : null); fr.rotation.y = Math.PI; fr.position.set(xo + w / 2, 0, RD + 13.1); add(fr); xo += w + 0.05; k++; }
  // Bäume, Laternen, Autos, Fahrräder
  for (let i = -6; i <= 6; i++) { const t1 = tree(r, 5 + r()); t1.position.set(i * 8 + 3, 0.1, RD + 2.6); add(t1); const t2 = tree(r, 5 + r()); t2.position.set(i * 8 - 1, 0.1, RD + 10.6); add(t2); const l = lamp(); l.position.set(i * 8 - 3, 0.1, RD + 2.75); add(l); }
  const carCols = [0xd8342a, 0x2a6ad0, 0xf0f0f0, 0x2a2a2a, 0x3a8a3a, 0xf0c02a, 0x8a8a90];
  for (let i = -6; i <= 6; i++) { if (i === 0) continue; const c = car(carCols[(i + 13) % carCols.length]); c.position.set(i * 6.5 + 1, 0, RD + 4.0); add(c); }
  for (let i = -5; i <= 5; i++) { const c = car(carCols[(i + 20) % carCols.length]); c.rotation.y = Math.PI; c.position.set(i * 7.3 - 2, 0, RD + 9.2); add(c); }
  // Weite: Boden, Hinterhäuser, Hügelring
  ground(220, 240, M({ map: T.grass(0x6aae4a, 40) }), 0, -0.02, 0);
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; const R = 62 + r() * 12; const w = 8 + r() * 6, h = 10 + r() * 14; const b = box(w, h, 8, M({ color: cols[i % cols.length], roughness: 0.95 }), Math.cos(a) * R, h / 2, Math.sin(a) * R); b.rotation.y = -a; add(b); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; const R = 100 + r() * 12; const h = sphere(30 + r() * 15, M({ color: 0x5e9a48, roughness: 1 }), Math.cos(a) * R, -10, Math.sin(a) * R, 16); h.scale.set(1.6, 0.9, 1); h.castShadow = false; add(h); }
  // Vögel auf dem Dach gegenüber (fliegen beim Schrei auf)
  A.birds = []; const bm = M({ color: 0x2a2a30, roughness: 0.6 }); for (let i = 0; i < 9; i++) { const b = new THREE.Group(); b.add(sphere(0.12, bm, 0, 0, 0, 10)); for (const s of [-1, 1]) { const w = box(0.28, 0.02, 0.12, bm, s * 0.16, 0.02, 0); b.add(w); b.userData['w' + s] = w; } b.userData.home = new THREE.Vector3(-6 + i * 1.6, RH + 7.6, RD + 0.4); add(b); A.birds.push(b); }
  root.updateMatrixWorld(true);
  const F = { root, A, RW, RD, RH };
  F.w = (x, y, z) => new THREE.Vector3(SX + x, y, z);
  F.flyBirds = (k, t) => A.birds.forEach((b, i) => { const h = b.userData.home; const f = Math.max(0, k - i * 0.03); b.position.set(h.x + f * (i - 4) * 2.2, h.y + f * f * 6 + f * 3, h.z + f * 4); b.rotation.y = (i - 4) * 0.2; const fl = f > 0 ? Math.sin(t * 40 + i) * 0.8 : 0; b.userData.w1.rotation.z = fl; b.userData['w-1'].rotation.z = -fl; });
  F.flyBirds(0, 0);
  F.setWater = (dirt) => { A.water.material.color.set(new THREE.Color(0xbfe6f4).lerp(new THREE.Color(0x5a3a1a), dirt)); A.water.material.opacity = 0.55 + dirt * 0.4; };
  F.pole = (t) => { A.pole.offset.y = -t * 0.4; };
  return F;
}
