// Daniels Zimmer bei Mama (Kinderzimmer, nie renoviert) + Blick nach draußen. Regler: muell, schimmel, rollladen, kakerlake, makeover, bettAlt.
// Raum: x −2,2 … 2,2, z −2,0 … 2,0, Höhe 2,5. Bett links an der Wand, Schreibtisch hinten rechts, Fenster hinten Mitte, Tür rechts.
import * as THREE from 'three';
import { T, M, box, cyl, sphere, rng, label } from './tex.js';

const RW = 2.2, RD = 2.0, RH = 2.5;
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
const noShadowCast = (o) => { o.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = true; } }); return o; };

// ---------- Texturen ----------
function wallpaper() { // verblichene Kindertapete: hellblau, Raketen + Autos
  const [c, x] = cv(512, 512); const r = rng(3); x.fillStyle = '#a9c6d8'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 18; i++) { const px = (i % 6) * 86 + 20 + (Math.floor(i / 6) % 2) * 43, py = Math.floor(i / 6) * 170 + 40; x.save(); x.translate(px, py); x.rotate(-0.5); x.globalAlpha = 0.35;
    if (i % 2) { x.fillStyle = '#f2f2f2'; x.beginPath(); x.ellipse(0, 0, 12, 30, 0, 0, 7); x.fill(); x.fillStyle = '#d65a4a'; x.beginPath(); x.moveTo(-12, 18); x.lineTo(-22, 34); x.lineTo(-8, 28); x.fill(); x.beginPath(); x.moveTo(12, 18); x.lineTo(22, 34); x.lineTo(8, 28); x.fill(); x.fillStyle = '#5a8ad6'; x.beginPath(); x.arc(0, -6, 6, 0, 7); x.fill(); }
    else { x.rotate(0.5); x.fillStyle = '#e8c14a'; x.fillRect(-24, -8, 48, 14); x.fillRect(-12, -18, 26, 12); x.fillStyle = '#333'; x.beginPath(); x.arc(-13, 7, 7, 0, 7); x.arc(13, 7, 7, 0, 7); x.fill(); }
    x.restore(); }
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.04})`; x.fillRect(r() * 512, r() * 512, 2, 2); }
  // Vergilbung
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(160,140,60,0.12)'); g.addColorStop(1, 'rgba(160,140,60,0.0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  return ctex(c, 3, 2.5);
}
function wallpaperLena() { // gedecktes Altrosa mit kleinen Monden/Sternen, vergilbt
  const [c, x] = cv(512, 512); const r = rng(4); x.fillStyle = '#c9a6b4'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 24; i++) { const px = (i % 6) * 86 + 20 + (Math.floor(i / 6) % 2) * 43, py = Math.floor(i / 6) * 128 + 40; x.save(); x.translate(px, py); x.globalAlpha = 0.35; x.fillStyle = '#f6eef0';
    if (i % 2) { x.beginPath(); x.arc(0, 0, 14, 0, 7); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(6, -4, 12, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; }
    else { x.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, rr = k % 2 ? 4 : 10; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.fill(); } x.restore(); }
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.04})`; x.fillRect(r() * 512, r() * 512, 2, 2); }
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, 'rgba(150,130,70,0.12)'); g.addColorStop(1, 'rgba(150,130,70,0.0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  return ctex(c, 3, 2.5); }
function fluffTex() { const [c, x] = cv(512, 512); const r = rng(5); x.fillStyle = '#f0c8d8'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 14000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '200,140,170'},${r() * 0.35})`; x.fillRect(r() * 512, r() * 512, 2, 4); }
  for (let i = 0; i < 18; i++) { const px = r() * 512, py = r() * 512, rr = 15 + r() * 30; const g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, 'rgba(140,110,60,0.45)'); g.addColorStop(1, 'rgba(140,110,60,0)'); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); } return ctex(c, 1, 1); }
function border(lena) { const [c, x] = cv(512, 64); x.fillStyle = lena ? '#f0dce4' : '#e8d26a'; x.fillRect(0, 0, 512, 64); x.fillStyle = lena ? '#a86a9a' : '#d8584a'; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(i * 64, 64); x.lineTo(i * 64 + 32, 14); x.lineTo(i * 64 + 64, 64); x.fill(); } x.fillStyle = '#3a6ac0'; x.fillRect(0, 0, 512, 8); return ctex(c, 8, 1); }
function plaid(a = '#3b5ea8', b = '#b8443a', dirt = 0) { const [c, x] = cv(512, 512); const r = rng(9); x.fillStyle = a; x.fillRect(0, 0, 512, 512);
  x.globalAlpha = 0.55; x.fillStyle = b; for (let i = 0; i < 512; i += 128) { x.fillRect(i, 0, 48, 512); x.fillRect(0, i, 512, 48); } x.globalAlpha = 0.35; x.fillStyle = '#f0e6c0'; for (let i = 0; i < 512; i += 128) { x.fillRect(i + 70, 0, 8, 512); x.fillRect(0, i + 70, 512, 8); } x.globalAlpha = 1;
  for (let i = 0; i < 30 * dirt; i++) { const px = r() * 512, py = r() * 512, rr = 10 + r() * 30; const g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, 'rgba(120,90,30,0.5)'); g.addColorStop(1, 'rgba(120,90,30,0)'); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
  return ctex(c, 2, 2); }
function moldTex() { const [c, x] = cv(512, 512); const r = rng(13); x.clearRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { const a = r() * Math.PI * 2, d = Math.pow(r(), 0.7) * 220; const px = 256 + Math.cos(a) * d, py = 256 + Math.sin(a) * d * 0.8, rr = 6 + r() * 26 * (1 - d / 260); const g = x.createRadialGradient(px, py, 0, px, py, rr);
    const col = r() < 0.6 ? '30,40,25' : '60,90,40'; g.addColorStop(0, `rgba(${col},${0.6 + r() * 0.3})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function shutterTex(open = 0) { const [c, x] = cv(256, 512); x.fillStyle = '#c9c7bd'; x.fillRect(0, 0, 256, 512);
  for (let j = 0; j < 512; j += 24) { const g = x.createLinearGradient(0, j, 0, j + 24); g.addColorStop(0, '#dcdad0'); g.addColorStop(0.8, '#a8a69c'); g.addColorStop(1, '#6a685f'); x.fillStyle = g; x.fillRect(0, j, 256, 22); x.fillStyle = '#ffe9b0'; for (let k = 0; k < 256; k += 32) x.fillRect(k + 4, j + 22, 6, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function screenTex(kind = 'chat') { // Bildschirm: Chat-Oberfläche (frei erfunden, keine Marke)
  const [c, x] = cv(1024, 576); x.fillStyle = '#2b2d36'; x.fillRect(0, 0, 1024, 576); x.fillStyle = '#1e1f26'; x.fillRect(0, 0, 70, 576); x.fillStyle = '#25262e'; x.fillRect(70, 0, 220, 576);
  ['#6c7cf0', '#f05a7a', '#3ac08a', '#f0b43a'].forEach((col, i) => { x.fillStyle = col; x.beginPath(); x.arc(35, 45 + i * 70, 24, 0, 7); x.fill(); });
  x.font = 'bold 22px Poppins'; x.fillStyle = '#8e9099'; ['# allgemein', '# memes', '# mod-chat', '# zocken', '🔊 voice'].forEach((t, i) => x.fillText(t, 92, 60 + i * 46));
  const msgs = [['lea 🐱', '#ff8ac8', 'gute nacht dani 🥺'], ['dani', '#7ad0ff', 'gn 😴 (bin noch 3h wach)'], ['xX_Kev', '#f0b43a', '@dani mod bitte bann den'], ['dani', '#7ad0ff', '✅ erledigt'], ['lea 🐱', '#ff8ac8', 'mein held 😳']];
  msgs.forEach(([n, col, m], i) => { const y = 70 + i * 100; x.fillStyle = col; x.beginPath(); x.arc(340, y + 20, 22, 0, 7); x.fill(); x.font = 'bold 24px Poppins'; x.fillStyle = col; x.fillText(n, 378, y + 12); x.font = '24px Poppins'; x.fillStyle = '#dcdde2'; x.fillText(m, 378, y + 44); });
  x.fillStyle = '#383a44'; x.beginPath(); x.roundRect(320, 520, 680, 40, 10); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function posterTex(kind) { const [c, x] = cv(512, 720);
  if (kind === 'gamer') { const g = x.createLinearGradient(0, 0, 512, 720); g.addColorStop(0, '#2a0a4a'); g.addColorStop(1, '#0a2a5a'); x.fillStyle = g; x.fillRect(0, 0, 512, 720);
    x.strokeStyle = '#ff3ad0'; x.lineWidth = 10; x.strokeRect(20, 20, 472, 680); x.fillStyle = '#3af0ff'; x.font = 'bold 96px Poppins'; x.textAlign = 'center'; x.fillText('GAMER', 256, 220); x.fillStyle = '#ff3ad0'; x.fillText('ZONE', 256, 330);
    x.fillStyle = '#ffe23a'; x.font = 'bold 34px Poppins'; x.fillText('NICHT STÖREN', 256, 600); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(206, 380); x.lineTo(306, 440); x.lineTo(206, 500); x.fill(); }
  if (kind === 'band') { const g = x.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, '#1a1030'); g.addColorStop(1, '#4a1a4a'); x.fillStyle = g; x.fillRect(0, 0, 512, 720);
    x.fillStyle = '#ffd0e8'; x.beginPath(); x.arc(256, 300, 150, 0, 7); x.fill(); x.fillStyle = '#1a1030'; x.beginPath(); x.arc(310, 260, 140, 0, 7); x.fill();
    x.textAlign = 'center'; x.fillStyle = '#ff7ac0'; x.font = 'bold 70px Poppins'; x.fillText('MIDNIGHT', 256, 560); x.fillStyle = '#fff'; x.font = 'bold 54px Poppins'; x.fillText('CATS', 256, 625); x.font = '24px Poppins'; x.fillStyle = '#c8b0e0'; x.fillText('TOUR 2025', 256, 670); }
  if (kind === 'game') { x.fillStyle = '#0a3a3a'; x.fillRect(0, 0, 512, 720); x.strokeStyle = '#3af0c0'; x.lineWidth = 10; x.strokeRect(20, 20, 472, 680); x.textAlign = 'center'; x.fillStyle = '#3af0c0'; x.font = 'bold 80px Poppins'; x.fillText('LEVEL', 256, 200); x.fillStyle = '#f0e03a'; x.font = 'bold 150px Poppins'; x.fillText('99', 256, 380);
    x.fillStyle = '#fff'; x.font = 'bold 36px Poppins'; x.fillText('SCHLAF IST', 256, 520); x.fillText('FÜR NOOBS', 256, 570); }
  if (kind === 'tuerLena') { x.fillStyle = '#fde8f0'; x.fillRect(0, 0, 512, 720); x.fillStyle = '#c02a6a'; x.textAlign = 'center'; x.font = 'bold 66px Poppins'; x.fillText('KEIN', 256, 230); x.fillText('ZUTRITT', 256, 320); x.fillStyle = '#333'; x.font = 'bold 38px Poppins'; x.fillText('außer Brösel 🐾', 256, 450); x.font = '30px Poppins'; x.fillText('(und Chips)', 256, 510); }
  if (kind === 'urkunde') { x.fillStyle = '#f4ecd2'; x.fillRect(0, 0, 512, 720); x.strokeStyle = '#b8902a'; x.lineWidth = 14; x.strokeRect(24, 24, 464, 672); x.fillStyle = '#7a5a12'; x.textAlign = 'center'; x.font = 'bold 54px Poppins'; x.fillText('URKUNDE', 256, 150);
    x.font = 'bold 40px Poppins'; x.fillStyle = '#333'; x.fillText('MOD DES', 256, 300); x.fillText('MONATS', 256, 350); x.font = '30px Poppins'; x.fillText('Server „Zock-Höhle“', 256, 440); x.fillText('März 2023', 256, 490); x.fillStyle = '#d8b03a'; x.beginPath(); x.arc(256, 590, 50, 0, 7); x.fill(); }
  if (kind === 'tuer') { x.fillStyle = '#fff6d8'; x.fillRect(0, 0, 512, 720); x.fillStyle = '#d02a2a'; x.textAlign = 'center'; x.font = 'bold 74px Poppins'; x.fillText('BETRETEN', 256, 250); x.fillText('VERBOTEN', 256, 350); x.fillStyle = '#333'; x.font = 'bold 40px Poppins'; x.fillText('(auch Mama)', 256, 460); x.font = 'bold 120px Poppins'; x.fillText('⚠', 256, 640); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function canTex(col, txt) { const [c, x] = cv(256, 128); x.fillStyle = col; x.fillRect(0, 0, 256, 128); x.fillStyle = '#111'; x.fillRect(0, 50, 256, 30); x.fillStyle = '#fff'; x.font = 'bold 26px Poppins'; x.textAlign = 'center'; x.fillText(txt, 64, 74); x.fillText(txt, 192, 74); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function pizzaTex() { const [c, x] = cv(256, 256); x.fillStyle = '#d8c09a'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#c0392b'; x.font = 'bold 34px Poppins'; x.textAlign = 'center'; x.fillText('PIZZA', 128, 110); x.fillText('BLITZ', 128, 150); x.strokeStyle = '#c0392b'; x.lineWidth = 6; x.beginPath(); x.arc(128, 128, 100, 0, 7); x.stroke();
  for (let i = 0; i < 6; i++) { const g = x.createRadialGradient(40 + i * 35, 200, 0, 40 + i * 35, 200, 30); g.addColorStop(0, 'rgba(140,90,20,0.45)'); g.addColorStop(1, 'rgba(140,90,20,0)'); x.fillStyle = g; x.fillRect(0, 160, 256, 96); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// ---------- Bauteile ----------
export function cockroach() {
  const g = new THREE.Group(); const bm = new THREE.MeshStandardMaterial({ color: 0x6a2e0e, roughness: 0.2, metalness: 0.15 }); const wm = new THREE.MeshStandardMaterial({ color: 0x8a4418, roughness: 0.15, metalness: 0.15 }); const lm = new THREE.MeshStandardMaterial({ color: 0x3a1a08, roughness: 0.45 });
  const body = sphere(0.04, bm, 0, 0.022, -0.01, 18); body.scale.set(0.72, 0.4, 1.85); g.add(body);
  for (const s of [-1, 1]) { const w = sphere(0.036, wm, s * 0.014, 0.03, -0.02, 16); w.scale.set(0.45, 0.28, 1.95); w.rotation.y = s * 0.06; g.add(w); }
  const shield = sphere(0.026, wm, 0, 0.028, 0.05, 14); shield.scale.set(1.1, 0.45, 0.85); g.add(shield); const head = sphere(0.014, bm, 0, 0.02, 0.07, 12); g.add(head);
  for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) { const z0 = 0.03 - k * 0.032; const sp = 0.7 - k * 0.5;
      const pts = [new THREE.Vector3(s * 0.02, 0.016, z0), new THREE.Vector3(s * 0.04, 0.03, z0 + 0.008 * Math.sin(sp)), new THREE.Vector3(s * 0.055, 0.0, z0 + 0.022 * Math.sin(sp) - (k === 2 ? 0.025 : 0))];
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1), 8, 0.0028, 5), lm)); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.006, 0.024, 0.078), new THREE.Vector3(s * 0.025, 0.045, 0.11), new THREE.Vector3(s * 0.05, 0.05, 0.15), new THREE.Vector3(s * 0.08, 0.035, 0.17)]), 16, 0.0013, 4), lm));
    g.add(sphere(0.0045, new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.1 }), s * 0.01, 0.026, 0.077, 8)); }
  g.scale.setScalar(1.25);
  // Namensschild (Name kommt per setName)
  const sign = new THREE.Group(); sign.position.set(0.1, 0, -0.04); const post = cyl(0.002, 0.002, 0.06, lm, 0, 0.03, 0, 5); sign.add(post);
  const card = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.035), new THREE.MeshStandardMaterial({ map: label('???', { w: 512, h: 210, size: 120 }), roughness: 0.8 })); card.position.set(0, 0.075, 0); sign.add(card); g.add(sign); g.userData.sign = sign;
  g.userData.setName = (n) => { card.material.map = label(n, { w: 512, h: 210, size: n.length > 6 ? 90 : 120 }); card.material.needsUpdate = true; sign.visible = !!n; };
  sign.visible = false; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
function bottle(r, col) { const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.15, transmission: 0, transparent: true, opacity: 0.7, metalness: 0, clearcoat: 1 });
  const b = cyl(0.04, 0.04, 0.22, m, 0, 0.11, 0, 12); g.add(b); const n = cyl(0.015, 0.035, 0.06, m, 0, 0.25, 0, 10); g.add(n); const cap = cyl(0.016, 0.016, 0.02, new THREE.MeshStandardMaterial({ color: [0x2a7ad0, 0xd02a2a, 0xffffff][Math.floor(r() * 3)] }), 0, 0.29, 0, 10); g.add(cap);
  const lab = cyl(0.0405, 0.0405, 0.07, new THREE.MeshStandardMaterial({ color: [0xffffff, 0xf0d03a, 0x3ac0f0][Math.floor(r() * 3)], roughness: 0.6 }), 0, 0.12, 0, 12); g.add(lab); return g; }
const CANS = [['#1a1a1a', 'VOLT'], ['#2ad04a', 'VOLT'], ['#f0d03a', 'ZAPP'], ['#3a6af0', 'ZAPP'], ['#e83a8a', 'RUSH']];
function can(r) { const [col, txt] = CANS[Math.floor(r() * CANS.length)]; const m = new THREE.MeshStandardMaterial({ map: canTex(col, txt), roughness: 0.3, metalness: 0.5 }); const c = cyl(0.033, 0.033, 0.12, m, 0, 0.06, 0, 14); const top = cyl(0.03, 0.033, 0.01, new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.8, roughness: 0.3 }), 0, 0.125, 0, 14); const g = new THREE.Group(); g.add(c, top); return g; }

// ---------- Aufbau ----------
export function buildZimmer(E, opt = {}) {
  const root = new THREE.Group(); root.name = 'Zimmer'; E.scene.add(root); const r = rng(21);
  const A = {}; // Ankerpunkte für Labels
  const LENA = !!opt.lena; const wallM = new THREE.MeshStandardMaterial({ map: LENA ? wallpaperLena() : wallpaper(), roughness: 0.9 });
  const floorM = new THREE.MeshStandardMaterial({ map: T.planks(0xb08a5e, 4, 4, 2), roughness: 0.7 });
  const ceilM = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.95 });
  // Boden, Decke
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, RD * 2), floorM); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, RD * 2), ceilM); ceil.rotation.x = Math.PI / 2; ceil.position.y = RH; root.add(ceil);
  // Wände (Fenster-Öffnung in der Rückwand: x −1,0 … 0,1, y 0,95 … 2,15)
  const WX0 = -1.0, WX1 = 0.1, WY0 = 0.95, WY1 = 2.15;
  const wall = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallM.clone()); m.material.map = wallM.map.clone(); m.material.map.repeat.set(w / 1.4, h / 1.4); m.material.map.needsUpdate = true; m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; root.add(m); return m; };
  wall(WX0 + RW, RH, (-RW + WX0) / 2, RH / 2, -RD, 0); wall(RW - WX1, RH, (WX1 + RW) / 2, RH / 2, -RD, 0); wall(WX1 - WX0, WY0, (WX0 + WX1) / 2, WY0 / 2, -RD, 0); wall(WX1 - WX0, RH - WY1, (WX0 + WX1) / 2, (WY1 + RH) / 2, -RD, 0);
  wall(RD * 2, RH, -RW, RH / 2, 0, Math.PI / 2); wall(RD * 2, RH, RW, RH / 2, 0, -Math.PI / 2); wall(RW * 2, RH, 0, RH / 2, RD, Math.PI);
  // Wandborte + Fußleiste
  const bm = new THREE.MeshStandardMaterial({ map: border(LENA), roughness: 0.8 });
  // Borte nie über das Fenster (Nils 19.12.): Rückwand in zwei Stücke links/rechts vom Fenster; bei Lena gar keine Borte (Lichterkette statt dessen)
  for (const [w, x, z, ry, noBorder] of [[WX0 + RW, (-RW + WX0) / 2, -RD + 0.005, 0], [RW - WX1, (WX1 + RW) / 2, -RD + 0.005, 0], [WX1 - WX0, (WX0 + WX1) / 2, -RD + 0.005, 0, true], [RD * 2, -RW + 0.005, 0, Math.PI / 2], [RD * 2, RW - 0.005, 0, -Math.PI / 2], [RW * 2, 0, RD - 0.005, Math.PI]]) { if (!LENA && !noBorder) { const b = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.12), bm); b.position.set(x, 1.32, z); b.rotation.y = ry; root.add(b); }
    const sk = box(ry === 0 || ry === Math.PI ? w : 0.02, 0.08, ry === 0 || ry === Math.PI ? 0.02 : w, M({ color: 0xf4f0e4 }), x, 0.04, z); root.add(sk); }
  // Fenster: Laibung, Rahmen, Glas, Rollladen
  const frameM = M({ color: 0xf6f6f2, roughness: 0.5 });
  const win = new THREE.Group(); win.position.set((WX0 + WX1) / 2, (WY0 + WY1) / 2, -RD); root.add(win); const ww = WX1 - WX0, wh = WY1 - WY0;
  win.add(box(ww, 0.04, 0.22, frameM, 0, -wh / 2 + 0.02, -0.08), box(ww + 0.1, 0.03, 0.26, M({ color: 0xe8e4da }), 0, -wh / 2 - 0.01, 0.02), box(ww, 0.04, 0.22, frameM, 0, wh / 2 - 0.02, -0.08), box(0.04, wh, 0.22, frameM, -ww / 2 + 0.02, 0, -0.08), box(0.04, wh, 0.22, frameM, ww / 2 - 0.02, 0, -0.08), box(0.05, wh, 0.06, frameM, 0, 0, -0.12));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false })); glass.position.z = -0.12; win.add(glass);
  const shutter = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshStandardMaterial({ map: shutterTex(), roughness: 0.6, emissive: 0x000000 })); shutter.position.z = -0.19; win.add(shutter); A.rollladen = new THREE.Vector3((WX0 + WX1) / 2, 1.7, -RD + 0.05);
  // Außenwelt hinter dem Fenster (sichtbar, wenn der Rollladen oben ist)
  const outside = new THREE.Group(); root.add(outside); buildOutside(outside, r);
  // Außenwände (damit von draußen nichts offen wirkt)
  { const facade = M({ color: 0xe8dcc8, roughness: 0.9 }); const fz = -RD - 0.25; const ow = (w, x, y, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), facade); m.position.set(x, y, fz); m.rotation.y = Math.PI; outside.add(m); }; }
  // Bett
  const bed = new THREE.Group(); bed.position.set(-RW + 0.52, 0, -RD + 1.05); root.add(bed); A.bed = bed;
  const wood = M({ map: T.planks(0x8a5a32, 1, 1, 7), roughness: 0.6 });
  bed.add(box(1.04, 0.3, 2.06, wood, 0, 0.2, 0), box(1.04, 0.75, 0.06, wood, 0, 0.375, -1.04), box(1.04, 0.45, 0.06, wood, 0, 0.225, 1.04));
  const BED = LENA ? ['#7a5a9a', '#e86a9a'] : ['#3b5ea8', '#b8443a']; const blanketM = new THREE.MeshStandardMaterial({ map: plaid(BED[0], BED[1], 1), roughness: 0.95 }); A.blanketM = blanketM;
  bed.add(box(0.98, 0.18, 1.98, M({ color: 0xe8e2d0 }), 0, 0.44, 0, 0.05));
  const blanket = box(1.02, 0.12, 1.45, blanketM, 0, 0.56, 0.25, 0.05); blanket.rotation.x = 0.01; bed.add(blanket); bed.userData.blanket = blanket;
  const pillow = box(0.62, 0.14, 0.38, M({ color: 0xe8e0c8, roughness: 0.95 }), 0, 0.58, -0.75, 0.06); bed.add(pillow);
  // Schimmel hinterm Bett (Rückwand + linke Wand)
  const moldM = new THREE.MeshStandardMaterial({ map: moldTex(), transparent: true, depthWrite: false, roughness: 1 }); A.moldM = moldM;
  const mold1 = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.9), moldM); mold1.position.set(-RW + 0.6, 1.0, -RD + 0.008); root.add(mold1);
  const mold2 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), moldM); mold2.position.set(-RW + 0.008, 0.95, -RD + 0.35); mold2.rotation.y = Math.PI / 2; root.add(mold2); A.schimmel = new THREE.Vector3(-RW + 0.6, 1.15, -RD + 0.02);
  // Schreibtisch + Setup
  const desk = new THREE.Group(); desk.position.set(1.25, 0, -RD + 0.38); root.add(desk); A.desk = desk;
  desk.add(box(1.5, 0.04, 0.72, M({ color: LENA ? 0xf2eeea : 0x2a2a2e, roughness: 0.5 }), 0, 0.74, 0)); for (const sx of [-0.7, 0.7]) desk.add(box(0.05, 0.72, 0.6, M({ color: LENA ? 0xe8e2dc : 0x1a1a1e }), sx, 0.36, 0));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.5), new THREE.MeshBasicMaterial({ map: screenTex(), toneMapped: false })); scr.position.set(-0.05, 1.12, -0.2); desk.add(scr); desk.add(box(0.92, 0.54, 0.04, M({ color: 0x111111 }), -0.05, 1.12, -0.225), box(0.06, 0.3, 0.06, M({ color: 0x111111 }), -0.05, 0.9, -0.24), box(0.3, 0.02, 0.2, M({ color: 0x111111 }), -0.05, 0.765, -0.22));
  const rgbM = new THREE.MeshStandardMaterial({ color: 0xff2ad0, emissive: 0xff2ad0, emissiveIntensity: 2 }); A.rgbM = rgbM;
  desk.add(box(0.5, 0.025, 0.16, M({ color: 0x151515 }), -0.05, 0.775, 0.12)); const kb = box(0.48, 0.006, 0.14, rgbM, -0.05, 0.79, 0.12); desk.add(kb);
  desk.add(box(0.07, 0.03, 0.11, M({ color: 0x151515 }), 0.36, 0.77, 0.12));
  const tower = new THREE.Group(); tower.position.set(0.52, 0, -0.05); desk.add(tower); tower.add(box(0.22, 0.48, 0.46, M({ color: 0x151518, roughness: 0.4 }), 0, 0.26, 0)); tower.add(box(0.005, 0.4, 0.38, new THREE.MeshStandardMaterial({ color: 0x3af0ff, emissive: 0x3af0ff, emissiveIntensity: 1.5 }), -0.111, 0.27, 0));
  // Gaming-Stuhl
  const chair = new THREE.Group(); chair.position.set(1.0, 0, -0.75); chair.rotation.y = 0.5; root.add(chair); A.chair = chair; const cR = M({ color: LENA ? 0xe86a9a : 0xc0262a, roughness: 0.5 }), cB = M({ color: LENA ? 0xf4f0f2 : 0x18181a, roughness: 0.5 });
  chair.add(box(0.55, 0.1, 0.52, cB, 0, 0.5, 0, 0.04), box(0.52, 0.8, 0.1, cB, 0, 0.95, -0.25, 0.05), box(0.14, 0.7, 0.11, cR, -0.16, 0.95, -0.22, 0.03), box(0.14, 0.7, 0.11, cR, 0.16, 0.95, -0.22, 0.03), cyl(0.03, 0.03, 0.36, M({ color: 0x666666, metalness: 0.8, roughness: 0.3 }), 0, 0.28, 0));
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const leg = box(0.3, 0.03, 0.04, cB, Math.cos(a) * 0.15, 0.08, Math.sin(a) * 0.15); leg.rotation.y = -a; chair.add(leg); }
  // Wäscheberg auf dem Stuhl
  const laundry = new THREE.Group(); chair.add(laundry); [0x3a5a9a, 0xd8d8d0, 0x2a2a2a, 0x8a3a3a].forEach((c, i) => { const l = box(0.4, 0.07, 0.35, M({ color: c, roughness: 1 }), (r() - 0.5) * 0.1, 0.6 + i * 0.06, (r() - 0.5) * 0.1, 0.03); l.rotation.y = r(); laundry.add(l); });
  // Poster + Urkunde
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.87), new THREE.MeshStandardMaterial({ map: posterTex(LENA ? 'band' : 'gamer'), roughness: 0.6 })); poster.position.set(1.0, 1.85, -RD + 0.01); poster.rotation.z = 0.03; root.add(poster);
  const urk = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.47), new THREE.MeshStandardMaterial({ map: posterTex(LENA ? 'game' : 'urkunde'), roughness: 0.6 })); urk.position.set(1.75, 1.75, -RD + 0.02); root.add(urk); root.add(box(0.38, 0.51, 0.015, M({ color: 0x3a2a1a }), 1.75, 1.75, -RD + 0.01));
  // Tür rechts
  const door = new THREE.Group(); door.position.set(RW - 0.01, 0, 1.15); root.add(door); A.door = door;
  door.add(box(0.05, 2.05, 0.88, M({ color: 0xf2efe6, roughness: 0.6 }), 0, 1.025, 0)); door.add(box(0.06, 2.12, 0.06, M({ color: 0xe8e4da }), 0, 1.06, -0.47), box(0.06, 2.12, 0.06, M({ color: 0xe8e4da }), 0, 1.06, 0.47), box(0.06, 0.06, 1.0, M({ color: 0xe8e4da }), 0, 2.1, 0));
  door.add(box(0.06, 0.02, 0.12, M({ color: 0xc8c8c8, metalness: 0.8, roughness: 0.3 }), -0.04, 1.05, -0.32));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.56), new THREE.MeshStandardMaterial({ map: posterTex(LENA ? 'tuerLena' : 'tuer'), roughness: 0.7 })); sign.position.set(-0.03, 1.45, 0); sign.rotation.y = -Math.PI / 2; door.add(sign);
  // Teller-Stapel neben der Tür (Mamas Essen)
  const plates = new THREE.Group(); plates.position.set(RW - 0.35, 0, 0.45); root.add(plates); A.teller = new THREE.Vector3(RW - 0.35, 0.15, 0.45);
  for (let i = 0; i < 6; i++) { const p = cyl(0.13, 0.1, 0.02, M({ color: 0xf4f4f0, roughness: 0.3 }), (r() - 0.5) * 0.03, 0.01 + i * 0.022, (r() - 0.5) * 0.03, 20); plates.add(p); }
  plates.add(cyl(0.06, 0.05, 0.02, M({ color: 0xc07a3a, roughness: 0.8 }), 0.02, 0.145, 0.01, 10));
  // Regal mit Figuren (rechte Wand)
  const shelf = new THREE.Group(); shelf.position.set(RW - 0.13, 1.55, -0.55); root.add(shelf); shelf.add(box(0.25, 0.03, 0.9, wood, 0, 0, 0), box(0.25, 0.03, 0.9, wood, 0, 0.4, 0));
  [[0xe84a3a, 0.2], [0x3ac0f0, -0.1], [0xf0c03a, -0.3], [0x8a4af0, 0.35]].forEach(([c, z], i) => { const f = new THREE.Group(); f.position.set(0, 0.015, z); f.add(cyl(0.035, 0.04, 0.12, M({ color: c, roughness: 0.4 }), 0, 0.06, 0, 10), sphere(0.045, M({ color: c, roughness: 0.4 }), 0, 0.16, 0, 12)); shelf.add(f); });
  shelf.add(box(0.2, 0.25, 0.05, M({ color: 0x2a6ad0 }), 0, 0.15, 0.05)); // Spielebox
  // Kleiderschrank vorne links
  const ward = new THREE.Group(); ward.position.set(-RW + 0.33, 0, RD - 0.75); root.add(ward); ward.add(box(0.6, 2.0, 1.2, M({ color: 0xe8e0d0, roughness: 0.6 }), 0, 1.0, 0)); ward.add(box(0.01, 1.9, 0.01, M({ color: 0x999999 }), 0.3, 1.0, 0)); for (const z of [-0.08, 0.08]) ward.add(box(0.03, 0.15, 0.02, M({ color: 0xaaaaaa, metalness: 0.7 }), 0.31, 1.05, z));
  // Teppich
  const rug = new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), LENA ? new THREE.MeshStandardMaterial({ map: fluffTex(), roughness: 1 }) : new THREE.MeshStandardMaterial({ map: plaid('#5a8a4a', '#2a4a2a', 2), roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0.1, 0.004, 0.2); rug.receiveShadow = true; root.add(rug);
  // Deckenlampe + Leuchtsterne
  root.add(cyl(0.25, 0.32, 0.16, M({ color: 0xf0d870, roughness: 0.6 }), 0, RH - 0.2, 0, 20), cyl(0.006, 0.006, 0.12, M({ color: 0x333333 }), 0, RH - 0.06, 0, 6));
  const starM = new THREE.MeshStandardMaterial({ color: 0xd8ffa0, emissive: 0xb8ff70, emissiveIntensity: 0.0 }); A.starM = starM;
  for (let i = 0; i < 26; i++) { const s = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, rr = k % 2 ? 0.025 : 0.06; s[k ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } const m = new THREE.Mesh(new THREE.ShapeGeometry(s), starM); m.rotation.x = Math.PI / 2; m.position.set((r() - 0.5) * 3.8, RH - 0.005, (r() - 0.5) * 3.6); m.rotation.z = r() * 3; root.add(m); }

  if (LENA) { // Lichterkette an Rück- und linker Wand (unter der Decke), Fotowand über dem Bett, Spiegel mit Hoodie drüber
    const bulbM = new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffd890, emissiveIntensity: 2.2 }); const wireM = M({ color: 0x3a3a2a }); A.bulbM = bulbM;
    const chain = (a, b, n, sag) => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; const p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI * 4) ** 2 * sag; pts.push(p); } root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 3, 0.004, 4), wireM)); for (let i = 1; i < n; i++) { const b2 = sphere(0.022, bulbM, pts[i].x, pts[i].y - 0.02, pts[i].z, 10); b2.scale.y = 1.3; root.add(b2); } };
    chain(new THREE.Vector3(-RW + 0.03, RH - 0.12, -RD + 0.03), new THREE.Vector3(RW - 0.03, RH - 0.12, -RD + 0.03), 40, 0.1); chain(new THREE.Vector3(-RW + 0.03, RH - 0.12, -RD + 0.03), new THREE.Vector3(-RW + 0.03, RH - 0.12, RD - 0.03), 36, 0.1);
    const fairy = new THREE.PointLight(0xffd8a0, 1.2, 4, 1.6); fairy.position.set(-1.2, RH - 0.3, -1.2); root.add(fairy); A.fairy = fairy;
    const pc = ['#e8a0b8', '#a0c0e8', '#f0d090', '#b0e0b0', '#d0b0f0', '#f0b090', '#a8d8e0'];
    for (let i = 0; i < 9; i++) { const ph = new THREE.Group(); ph.position.set(-RW + 0.006, 1.45 + Math.floor(i / 3) * 0.24 + (i % 2) * 0.02, -RD + 0.55 + (i % 3) * 0.27); ph.rotation.set(0, Math.PI / 2, (i % 2 ? 0.08 : -0.06)); root.add(ph);
      ph.add(box(0.17, 0.2, 0.004, M({ color: 0xfafaf4 }), 0, 0, 0)); ph.add(box(0.14, 0.14, 0.005, M({ color: new THREE.Color(pc[i % pc.length]) }), 0, 0.015, 0.001)); ph.add(box(0.06, 0.02, 0.006, M({ color: 0xe8d8a0, roughness: 0.6 }), 0, 0.1, 0.002)); }
    const mir = new THREE.Group(); mir.position.set(RW - 0.02, 0, -1.25); mir.rotation.y = -Math.PI / 2; root.add(mir);
    mir.add(box(0.5, 1.5, 0.03, M({ color: 0xf2eeea }), 0, 1.05, 0)); mir.add(box(0.42, 1.4, 0.01, new THREE.MeshStandardMaterial({ color: 0xc8d8e8, metalness: 0.9, roughness: 0.08 }), 0, 1.05, 0.016));
    const hz = M({ color: 0x5a4a6a, roughness: 0.95 }); const dg = new THREE.Group(); mir.add(dg); A.mirDrape = dg; A.mirror = mir; const drape = box(0.54, 0.55, 0.06, hz, 0, 1.55, 0.05, 0.03); dg.add(drape); for (const sx of [-1, 1]) { const sl = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.4, 4, 10), hz); sl.position.set(sx * 0.2, 1.2, 0.07); dg.add(sl); } }
  // --- Müll (Regler muell) ---
  const trash = new THREE.Group(); root.add(trash); A.trash = trash; const items = [];
  const addT = (o, w) => { o.userData.w = w; trash.add(o); items.push(o); return o; };
  // Flaschenberg Ecke vorne rechts (Pfand)
  const PX = -0.42, PZ = -1.42; if (LENA) { const LC = [0x8a7a96, 0x3a3a44, 0xe8e2d4, 0xd86a8a, 0x5a7ab0, 0x2a2a2a, 0xc8a0d8, 0x7a9a7a]; for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, d = Math.pow(r(), 0.6) * 0.55; const x = PX + Math.cos(a) * d, z = PZ + Math.sin(a) * d * 0.85; if (z < -RD + 0.1) continue; const h = Math.max(0, 0.55 - d * 0.9) * (0.5 + r() * 0.5);
    const o = box(0.3 + r() * 0.2, 0.05, 0.22 + r() * 0.15, M({ color: LC[i % LC.length], roughness: 1 }), x, h + 0.025, z, 0.022); o.rotation.set((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5); addT(o, i / 70); } }
  if (!LENA) for (let i = 0; i < 110; i++) { const a = r() * Math.PI * 2, d = Math.pow(r(), 0.6) * 0.6; const x = PX + Math.cos(a) * d, z = PZ + Math.sin(a) * d * 0.85; if (z < -RD + 0.08) continue; const h = Math.max(0, 0.5 - d * 0.7) * r();
    const o = r() < 0.55 ? bottle(r, [0xd8f0e0, 0xc8e8ff, 0xb8f0b8][i % 3]) : can(r); o.position.set(x, h, z); if (r() < 0.75) { o.rotation.set(Math.PI / 2, r() * 6, 0); o.position.y = h + 0.04; } else o.rotation.y = r() * 6; addT(o, i / 110); }
  A.pfand = new THREE.Vector3(PX, 0.4, PZ);
  // Dosen auf dem Schreibtisch und am Boden verteilt
  const mug = () => { const g = new THREE.Group(); const mm = M({ color: [0xf4f0e8, 0xe86a9a, 0x6a8ad0][Math.floor(r() * 3)], roughness: 0.35 }); g.add(cyl(0.04, 0.036, 0.09, mm, 0, 0.045, 0, 14)); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 6, 12), mm); hd.position.set(0.045, 0.05, 0); g.add(hd); g.add(cyl(0.035, 0.035, 0.005, M({ color: 0x4a3018, roughness: 0.2 }), 0, 0.08, 0, 12)); return g; };
  for (let i = 0; i < 9; i++) { const o = LENA && i % 2 ? mug() : can(r); o.position.set(0.6 + r() * 1.2, 0.76, -RD + 0.25 + r() * 0.35); if (o.position.x > 0.95 && o.position.x < 1.45 && o.position.z < -RD + 0.4) o.position.x += 0.6; addT(o, r()); }
  for (let i = 0; i < (LENA ? 10 : 26); i++) { const o = can(r); o.position.set((r() - 0.5) * 3.2, 0.033, (r() - 0.3) * 2.8); o.rotation.set(Math.PI / 2, r() * 6, 0); if (Math.abs(o.position.x - 0.1) < 0.5 && Math.abs(o.position.z - 0.6) < 0.5) continue; addT(o, r()); }
  // Pizzakartons (Stapel neben dem Bett), oberster mit Kakerlake
  const pzM = new THREE.MeshStandardMaterial({ map: pizzaTex(), roughness: 0.9 }); const pzS = M({ color: 0xc8ac84, roughness: 0.9 });
  const pz = new THREE.Group(); pz.position.set(-1.0, 0, 0.55); root.add(pz); A.pizza = pz;
  for (let i = 0; i < 6; i++) { const b = new THREE.Group(); b.position.set((r() - 0.5) * 0.06, 0.025 + i * 0.05, (r() - 0.5) * 0.06); b.rotation.y = (r() - 0.5) * 0.4; b.add(box(0.42, 0.045, 0.42, pzS, 0, 0, 0)); const top = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), pzM); top.rotation.x = -Math.PI / 2; top.position.y = 0.0235; b.add(top); b.userData.w = i / 6; pz.add(b); items.push(b); }
  const roach = cockroach(); roach.position.set(-1.0, 0.32, 0.5); roach.rotation.y = 0.7; root.add(roach); A.roach = roach;
  // Wäsche + Socken auf dem Boden
  for (let i = 0; i < 7; i++) { const o = box(0.25 + r() * 0.2, 0.03, 0.2 + r() * 0.15, M({ color: [0x3a3a3a, 0xd8d8d0, 0x3a5a9a, 0x7a2a2a][i % 4], roughness: 1 }), (r() - 0.5) * 2.4, 0.015, (r() - 0.2) * 2.6, 0.012); o.rotation.y = r() * 3; addT(o, r()); }
  // Chips-Tüten
  for (let i = 0; i < (LENA ? 12 : 4); i++) { const o = box(0.22, 0.04, 0.3, new THREE.MeshStandardMaterial({ color: [0xe8382a, 0xf0c02a][i % 2], roughness: 0.25, metalness: 0.5 }), (r() - 0.5) * 2.4, 0.02, (r() - 0.2) * 2.4, 0.02); o.rotation.y = r() * 3; addT(o, r()); }

  // --- Laptop (für die Bett-Szene) ---
  const laptop = new THREE.Group(); root.add(laptop); A.laptop = laptop; laptop.add(box(0.36, 0.02, 0.25, M({ color: 0x2a2a30, roughness: 0.4, metalness: 0.4 }), 0, 0.01, 0));
  const lid = new THREE.Group(); lid.position.set(0, 0.02, -0.125); laptop.add(lid); lid.add(box(0.36, 0.24, 0.012, M({ color: 0x2a2a30, roughness: 0.4, metalness: 0.4 }), 0, 0.12, 0)); const lscr = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.2), new THREE.MeshBasicMaterial({ map: screenTex(), toneMapped: false })); lscr.position.set(0, 0.12, 0.007); lid.add(lscr); lid.rotation.x = -0.25; laptop.userData.lid = lid; laptop.visible = false;
  const laptopLight = new THREE.PointLight(0x8ab8ff, 0, 1.6, 1.5); laptop.add(laptopLight); laptopLight.position.set(0, 0.25, 0.25); laptop.userData.light = laptopLight;

  // --- Raumlicht ---
  const monLight = new THREE.PointLight(0x7aa8ff, 0, 4.5, 1.6); monLight.position.set(1.2, 1.2, -1.2); root.add(monLight);
  const rgbLight = new THREE.PointLight(0xff3ad0, 0, 2.5, 2); rgbLight.position.set(1.7, 0.4, -1.4); root.add(rgbLight);
  const lamp = new THREE.PointLight(0xffe2b0, 0, 7, 1.4); lamp.position.set(0, RH - 0.4, 0); root.add(lamp);
  const slit = new THREE.SpotLight(0xffd8a0, 0, 6, 0.6, 0.8, 1.5); slit.position.set(-0.45, 1.6, -RD - 0.5); slit.target.position.set(-0.2, 0, 0.5); root.add(slit, slit.target);
  const sunIn = new THREE.SpotLight(0xfff0d0, 0, 9, 0.55, 0.6, 1.2); sunIn.position.set(-0.45, 2.6, -RD - 1.5); sunIn.target.position.set(-0.5, 0, 0.6); sunIn.castShadow = true; sunIn.shadow.mapSize.set(1024, 1024); root.add(sunIn, sunIn.target);

  noShadowCast(root); // Wände/Decke werfen keine Schatten (Hauptlicht kommt von oben)
  [bed, desk, chair, trash, pz, roach, laptop, plates, shelf, ward].forEach(g => g.traverse(o => { if (o.isMesh) o.castShadow = true; }));

  const Z = { root, A, RW, RD, RH, items, roach, laptop, outside, shutter, win };
  Z.state = {};
  Z.set = (st = {}) => { const s = Z.state = { muell: 1, schimmel: 1, rollladen: 0, kakerlake: true, licht: 'nacht', bettAlt: 1, name: '', ...st };
    items.forEach(o => o.visible = o.userData.w < s.muell - 0.001 || s.muell >= 1); trash.visible = s.muell > 0.001; pz.visible = s.muell > 0.15;
    moldM.opacity = s.schimmel; mold1.visible = mold2.visible = s.schimmel > 0.01;
    const op = s.rollladen; shutter.scale.y = Math.max(0.001, 1 - op); shutter.position.y = op * wh / 2; shutter.visible = op < 0.995; outside.visible = op > 0.005;
    roach.visible = !!s.kakerlake; roach.userData.setName(s.name || '');
    blanketM.map = plaid(s.bettAlt > 0.5 ? BED[0] : '#f0f0ea', s.bettAlt > 0.5 ? BED[1] : '#e8b0c8', s.bettAlt); blanketM.needsUpdate = true;
    const night = s.licht === 'nacht';
    monLight.intensity = night ? 3.2 : 1.0; rgbLight.intensity = night ? 0.9 : 0.3; lamp.intensity = s.licht === 'lampe' ? 6 : 0; slit.intensity = night && op < 0.3 ? 2.5 : 0; sunIn.intensity = op > 0.3 ? 40 * op : 0;
    starM.emissiveIntensity = night ? 1.2 : 0; rgbM.emissiveIntensity = night ? 2.2 : 1.2;
    shutter.material.emissive.set(night ? 0x000000 : 0x202018);
  };
  Z.set({});
  return Z;
}

// Straße vor dem Fenster: Gehweg, Straße, Häuserreihe gegenüber, Bäume, Hügel-Horizont
function buildOutside(g, r) {
  const z0 = -RD - 0.3; const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), M({ map: T.grass(0x6aa84a, 20) })); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -3.2, z0 - 30); g.add(ground);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(80, 7), M({ color: 0x55575c, roughness: 0.9 })); street.rotation.x = -Math.PI / 2; street.position.set(0, -3.18, z0 - 9); g.add(street);
  for (let i = -10; i <= 10; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.15), M({ color: 0xf0f0f0 })); l.rotation.x = -Math.PI / 2; l.position.set(i * 3.2, -3.17, z0 - 9); g.add(l); }
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(80, 3), M({ color: 0xb8b2a8, roughness: 0.9 })); walk.rotation.x = -Math.PI / 2; walk.position.set(0, -3.15, z0 - 4); g.add(walk);
  // eigene Hauswand unter dem Fenster nicht nötig (Blick geht nach vorn/unten über die Brüstung)
  const cols = [0xe8d8c0, 0xd8c8b8, 0xf0e0c8, 0xc8d8e0, 0xe8c8b0, 0xd0d8c0];
  for (let i = -6; i <= 6; i++) { const w = 5.5 + r() * 2, h = 7 + r() * 5; const hx = i * 7.2 + (r() - 0.5); const hz = z0 - 17; const house = new THREE.Group(); house.position.set(hx, -3.2, hz); g.add(house);
    house.add(box(w, h, 6, M({ color: cols[(i + 12) % cols.length], roughness: 0.9 }), 0, h / 2, 0));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.75, 2.4, 4), M({ map: T.roof(0xa8442e, 3, 2) })); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.75); roof.position.y = h + 1.2; house.add(roof);
    for (let fy = 1.6; fy < h - 1; fy += 2.6) for (let fx = -w / 2 + 1; fx < w / 2 - 0.5; fx += 1.6) { house.add(box(0.9, 1.2, 0.05, M({ color: 0x8ab0c8, roughness: 0.2, metalness: 0.3 }), fx + 0.3, fy, 3.02)); house.add(box(1.0, 0.08, 0.12, M({ color: 0xf4f4f0 }), fx + 0.3, fy - 0.62, 3.05)); }
    if (i % 2 === 0) { const tr = new THREE.Group(); tr.position.set(hx + 3.4, -3.2, z0 - 6.5); tr.add(cyl(0.18, 0.25, 3, M({ map: T.bark() }), 0, 1.5, 0, 8)); tr.add(sphere(1.6, M({ map: T.leaves(0x4c9a34) }), 0, 3.8, 0, 12)); g.add(tr); } }
  // hintere Reihe + Hügel als Horizont
  for (let i = -8; i <= 8; i++) { const h = 9 + r() * 8; g.add(box(6, h, 6, M({ color: 0xb8c0c8, roughness: 1 }), i * 7, -3.2 + h / 2, z0 - 32)); }
  const hill = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M({ color: 0x7aa86a, roughness: 1 })); hill.scale.set(2, 0.25, 1); hill.position.set(0, -3.2, z0 - 90); g.add(hill);
  // Hauswand außen um das Fenster (damit man beim Rausschauen die eigene Fassade sieht)
  const fac = M({ color: 0xeee2cc, roughness: 0.9 }); const fz = -RD - 0.24;
  g.add(box(12, 3.2 + 0.95, 0.1, fac, 0, (-3.2 + 0.95) / 2, fz)); g.add(box(12, 4, 0.1, fac, 0, 2.15 + 2, fz)); g.add(box(5.5, 1.2, 0.1, fac, -1.0 - 2.75, 1.55, fz)); g.add(box(5.5, 1.2, 0.1, fac, 0.1 + 2.75, 1.55, fz));
}
