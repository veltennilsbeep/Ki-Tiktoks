// Orte „Der Tacho“: Autohaus Stein (Showroom, um 0,0,0), Werkstatt (OFF = -800), Autobahn (HW = +800)
// Flimmerfrei bauen: nichts bündig, Auflagen >= 2–3 cm vor/über ihrer Fläche.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { M, mesh, rng, pbrW } from './assets.js';
import { buildCity } from './city.js';
import { createAvatar } from './avatar.js';
import { CAST, guestSpec, colleagueSpec } from './cast.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const OFF = V(-800, 0, 0);
export const O = (x, y, z) => V(OFF.x + x, y, OFF.z + z);

let MAT; const RR = rng(77);
function mats() {
  if (MAT) return MAT;
  MAT = {
    parquet: pbrW('oakP', 1.4, { color: 0xe8d0b0 }), oakFloor: pbrW('oakP', 1.6, { color: 0xf4e4cc }),
    wallHall: pbrW('stuccoW', 2.6, { color: 0xfff2dc, normal: 0.7 }), panel: pbrW('darkWoodP', 1.2, { color: 0xb88a60 }),
    wallOffice: new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#f1efea'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16000; i++) { x.fillStyle = RR() < 0.5 ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.05)'; x.fillRect(RR() * w, RR() * h, 2, 2); } }), roughness: 0.9, emissive: 0x4a4744, envMapIntensity: 0.4 }), concrete: pbrW('concrete', 2.6, { color: 0xd6d8dc }), brick: pbrW('brick', 1.6, { color: 0xf0e4dc }),
    wood: pbrW('planksP', 1.4, { color: 0xe0c0a0 }), dark: M({ color: 0x24242a, roughness: 0.6 }), black: M({ color: 0x111114, roughness: 0.5 }),
    stage: pbrW('darkWoodP', 1.4, { color: 0x8a6a50 }), velvet: M({ color: 0x9a1a2a, roughness: 0.9 }), velvetD: M({ color: 0x7a1220, roughness: 0.9 }),
    gold: M({ color: 0xe8b840, metalness: 0.85, roughness: 0.28, envMapIntensity: 1.3 }), white: M({ color: 0xf6f6f6, roughness: 0.75 }),
    cloth: M({ color: 0xfbfaf6, roughness: 0.92 }), steel: M({ color: 0xb8bcc2, metalness: 0.8, roughness: 0.35 }), frame: M({ color: 0x2e3238, roughness: 0.45, metalness: 0.5 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xd8ecf8, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.18, envMapIntensity: 1.5, depthWrite: false }),
    plant: [0x4c9a34, 0x5fae3a, 0x3a8a2c].map(c => M({ color: c, flatShading: true, roughness: 0.7 })), pot: M({ color: 0xe8e2d8, roughness: 0.6 }), terra: M({ color: 0xb8643a, roughness: 0.8 }),
    chairFab: M({ color: 0x2e3a4a, roughness: 0.85 }), chairHall: M({ color: 0xd8c8a8, roughness: 0.6 }), seat: M({ color: 0xa8303a, roughness: 0.85 }),
    goldChair: M({ color: 0xd8a848, metalness: 0.8, roughness: 0.3, envMapIntensity: 1.2 }), cushion: M({ color: 0xf2ead8, roughness: 0.85 }), clothGold: M({ color: 0xd8b060, roughness: 0.5, metalness: 0.4 }),
    glassV: new THREE.MeshPhysicalMaterial({ color: 0xe8f4ff, roughness: 0.05, transparent: true, opacity: 0.35, envMapIntensity: 1.6 }), wine: M({ color: 0x7a0a1a, roughness: 0.2 }),
    rose: M({ color: 0xd84a6a, roughness: 0.6 }), blush: M({ color: 0xf2b8c0, roughness: 0.6 }), leaf: M({ color: 0x4a8a3a, roughness: 0.7, flatShading: true }), napkin: M({ color: 0x6e1a28, roughness: 0.8 }),
    candle: M({ color: 0xfaf4e4, roughness: 0.6 }), flame: M({ color: 0xffd080, emissive: 0xffa040, emissiveIntensity: 4 }), bottle: M({ color: 0x1e3a22, roughness: 0.2, metalness: 0.2 }), bottleA: M({ color: 0x8a4a1a, roughness: 0.15 }), bottleC: M({ color: 0xd8e8e0, roughness: 0.1 }),
    runner: new THREE.MeshStandardMaterial({ map: canvasTex(256, 1024, (x, w, h) => { x.fillStyle = '#7a1420'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = RR() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.04)'; x.fillRect(RR() * w, RR() * h, 2, 2); } x.fillStyle = '#c8963c'; x.fillRect(14, 0, 10, h); x.fillRect(w - 24, 0, 10, h); }), roughness: 0.95 }), pilaster: pbrW('plasterP', 1.6, { color: 0xfaf2e6 }), panelL: pbrW('darkWoodP', 1.0, { color: 0xc89a6c }), ceilBeam: M({ color: 0xf4ecdc, roughness: 0.8 }),
    shade: M({ color: 0xfff0d8, emissive: 0xffd8a0, emissiveIntensity: 0.9, side: THREE.DoubleSide, roughness: 0.8 }), bulb: M({ color: 0xffffff, emissive: 0xffe8c0, emissiveIntensity: 2.5 }),
    ledWarm: M({ color: 0xffd080, emissive: 0xffb050, emissiveIntensity: 3 }), truss: M({ color: 0x2a2a2e, metalness: 0.7, roughness: 0.4 }), alu: M({ color: 0xc8ccd2, metalness: 0.7, roughness: 0.35 }),
    ledR: M({ color: 0xe84a3a, emissive: 0xe84a3a, emissiveIntensity: 1 }), ledG: M({ color: 0x3ae86a, emissive: 0x3ae86a, emissiveIntensity: 1 }), ledY: M({ color: 0xe8c83a, emissive: 0xe8c83a, emissiveIntensity: 1 }),
    marbleTop: pbrW('graniteP', 1.0, { color: 0xf0ece6 }), glassShelf: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.3 }),
    frameW: M({ color: 0xf6f2ea, roughness: 0.5 }), glassWin: new THREE.MeshPhysicalMaterial({ color: 0xeaf4ff, roughness: 0.02, transparent: true, opacity: 0.08, envMapIntensity: 1.0, depthWrite: false }),
    rug: M({ color: 0x8a7a6a, roughness: 0.95 }), concreteC: new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#e9e8e5'; x.fillRect(0, 0, w, h); for (let i = 0; i < 20000; i++) { const v = RR(); x.fillStyle = v < 0.5 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.05)'; x.fillRect(RR() * w, RR() * h, 2, 2); } }), roughness: 0.92, emissive: 0x6e6b68, envMapIntensity: 0.3 }), deskTop: pbrW('oakP', 1.2, { color: 0xf0dcc0 }),
    keyboard: M({ color: 0x2a2a2e, roughness: 0.5 }), mugR: M({ color: 0xd8443a, roughness: 0.4 }), mugB: M({ color: 0x3a6ab0, roughness: 0.4 }), yellow: M({ color: 0xe8c83a }),
    pendant: M({ color: 0x1a1a1c, roughness: 0.4, metalness: 0.5, side: THREE.DoubleSide }), potDark: M({ color: 0x3a3a3e, roughness: 0.5 }),
    binderB: M({ color: 0x2a5a9a }), binderY: M({ color: 0xe8b83a }), binderR: M({ color: 0xc83a3a }), paperRoll: M({ color: 0xf4f0e4, roughness: 0.8 }), cork: M({ color: 0xb8905a, roughness: 0.95 }),
    cutMat: M({ color: 0x2a6a4a, roughness: 0.8 }), sofa: M({ color: 0x5a6a7a, roughness: 0.9 }), kitchen: M({ color: 0x2e3238, roughness: 0.5 }), frosted: M({ color: 0xf4f4f4, roughness: 0.8 }),
  };
  return MAT;
}
// ---------- Texturen ----------
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
/** Rathaus-Zeichnung (Entwurf) – auf Leinwand, Monitor, Plan */
function drawRathaus(x, cx, cy, s, ink = '#26313f', fillA = '#cfe3f2', fillB = '#f2e2c8') {
  x.save(); x.translate(cx, cy); x.scale(s, s); x.lineWidth = 4; x.strokeStyle = ink; x.lineJoin = 'round';
  // Sockel, Hauptbau mit Glasfront, Turm mit Uhr, Freitreppe, Bäume
  x.fillStyle = fillB; x.fillRect(-300, -40, 600, 140); x.strokeRect(-300, -40, 600, 140);
  x.fillStyle = fillA; for (let i = 0; i < 10; i++) { x.fillRect(-280 + i * 56, -20, 40, 50); x.strokeRect(-280 + i * 56, -20, 40, 50); x.fillRect(-280 + i * 56, 45, 40, 45); x.strokeRect(-280 + i * 56, 45, 40, 45); }
  x.fillStyle = fillB; x.beginPath(); x.moveTo(-320, -40); x.lineTo(0, -95); x.lineTo(320, -40); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#f6efe2'; x.fillRect(-45, -230, 90, 190); x.strokeRect(-45, -230, 90, 190);
  x.fillStyle = fillA; x.beginPath(); x.moveTo(-55, -230); x.lineTo(0, -290); x.lineTo(55, -230); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(0, -180, 26, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(0, -180); x.lineTo(0, -198); x.moveTo(0, -180); x.lineTo(12, -176); x.stroke();
  x.fillStyle = '#e8e0d0'; for (let k = 0; k < 4; k++) { x.fillRect(-90 + k * 8, 100 + k * 10, 180 - k * 16, 10); x.strokeRect(-90 + k * 8, 100 + k * 10, 180 - k * 16, 10); }
  x.fillStyle = '#7ab85a'; [[-360, 60], [360, 60], [-250, 120], [250, 120]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 34, 0, 7); x.fill(); x.stroke(); });
  x.restore();
}
function screenTex() {
  return canvasTex(1600, 900, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f8fbff'); g.addColorStop(1, '#e4eef8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#7a1f2e'; x.fillRect(0, 0, w, 120); x.fillStyle = '#fff'; x.font = 'bold 64px Poppins, sans-serif'; x.textBaseline = 'middle'; x.fillText('NEUES RATHAUS', 60, 62);
    x.font = 'bold 34px Poppins, sans-serif'; x.textAlign = 'right'; x.fillText('JAHRESFEIER 2026', w - 60, 62); x.textAlign = 'left';
    drawRathaus(x, 820, 560, 1.15);
    x.fillStyle = '#26313f'; x.font = 'bold 46px Poppins, sans-serif'; x.fillText('Entwurf: Markus Krämer', 60, h - 60);
  });
}
function laptopTex() {
  return canvasTex(800, 500, (x, w, h) => {
    x.fillStyle = '#1e2430'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#f2f6fa'; x.fillRect(30, 40, 470, 270); x.fillStyle = '#7a1f2e'; x.fillRect(30, 40, 470, 40); drawRathaus(x, 265, 215, 0.42);
    x.fillStyle = '#dfe6ee'; x.fillRect(530, 40, 240, 120); x.fillRect(530, 190, 240, 120);
    x.fillStyle = '#9ab0c8'; x.font = 'bold 26px Poppins, sans-serif'; x.fillText('Folie 1 / 12', 30, 360);
    x.fillStyle = '#e84a3a'; x.beginPath(); x.arc(52, 430, 14, 0, 7); x.fill(); x.fillStyle = '#c8d4e0'; x.font = '24px Poppins, sans-serif'; x.fillText('Präsentation läuft', 80, 438);
  });
}
/** CAD-Plan auf Jonas' Monitor: Schriftfeld mit Namen; deleted = Name markiert/gelöscht */
const TEXC = {};
/** CAD-Plan auf Jonas' Monitor: 0 = Name Jonas, 1 = markiert + „Name löschen?“, 2 = ersetzt durch Markus Krämer */
export function planTex(mode) { mode = mode === true ? 1 : mode === false ? 0 : mode; const key = 'plan' + mode; if (TEXC[key]) return TEXC[key];
  return TEXC[key] = canvasTex(960, 600, (x, w, h) => {
    x.fillStyle = '#f4f6f8'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a3340'; x.fillRect(0, 0, w, 34); x.fillStyle = '#c8d0da'; x.font = '20px Poppins, sans-serif'; x.fillText('Rathaus_Entwurf_v14.dwg', 14, 24);
    x.strokeStyle = 'rgba(80,110,150,0.25)'; x.lineWidth = 1; for (let i = 0; i < w; i += 24) { x.beginPath(); x.moveTo(i, 34); x.lineTo(i, h); x.stroke(); } for (let j = 34; j < h; j += 24) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
    drawRathaus(x, 400, 330, 0.95, '#2a3a5a', '#e8f0f8', '#ffffff');
    x.fillStyle = '#ffffff'; x.fillRect(640, 440, 300, 140); x.strokeStyle = '#2a3a5a'; x.lineWidth = 3; x.strokeRect(640, 440, 300, 140);
    x.fillStyle = '#2a3a5a'; x.font = 'bold 22px Poppins, sans-serif'; x.fillText('NEUES RATHAUS', 656, 470); x.font = '18px Poppins, sans-serif'; x.fillText('Entwurf:', 656, 510);
    if (mode === 1) { x.fillStyle = '#3a8ae8'; x.fillRect(736, 490, 150, 30); x.fillStyle = '#ffffff'; x.font = 'bold 22px Poppins, sans-serif'; x.fillText('Jonas Weber', 742, 513);
      x.fillStyle = '#e8443a'; x.fillRect(560, 120, 320, 70); x.fillStyle = '#fff'; x.font = 'bold 28px Poppins, sans-serif'; x.fillText('Name löschen?  [ JA ]', 578, 165); }
    else if (mode === 2) { x.fillStyle = '#7a1f2e'; x.font = 'bold 22px Poppins, sans-serif'; x.fillText('Markus Krämer', 742, 513); }
    else { x.fillStyle = '#2a3a5a'; x.font = 'bold 22px Poppins, sans-serif'; x.fillText('Jonas Weber', 742, 513); }
    x.font = '16px Poppins, sans-serif'; x.fillStyle = '#5a6a80'; x.fillText('Maßstab 1:200   Blatt 1', 656, 560);
  }); }
/** Mail an sich selbst: 0 = Entwurf, 1 = gesendet */
export function mailTex(sent) { const key = 'mail' + (sent ? 1 : 0); if (TEXC[key]) return TEXC[key];
  return TEXC[key] = canvasTex(960, 600, (x, w, h) => {
    x.fillStyle = '#eef2f6'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a5ab0'; x.fillRect(0, 0, w, 56); x.fillStyle = '#fff'; x.font = 'bold 26px Poppins, sans-serif'; x.fillText('Neue Nachricht', 24, 38);
    x.fillStyle = '#ffffff'; x.fillRect(30, 80, w - 60, h - 110); x.fillStyle = '#5a6a80'; x.font = '24px Poppins, sans-serif';
    x.fillText('An:', 56, 130); x.fillText('Betreff:', 56, 180); x.fillStyle = '#1a2a40'; x.font = 'bold 24px Poppins, sans-serif'; x.fillText('jonas.weber@mail.de', 160, 130); x.fillText('Rathaus Entwurf – Version 14', 160, 180);
    x.strokeStyle = '#d0d8e0'; x.lineWidth = 2; [150, 200].forEach(y => { x.beginPath(); x.moveTo(50, y); x.lineTo(w - 50, y); x.stroke(); });
    x.fillStyle = '#e8eef6'; x.fillRect(56, 230, 340, 60); x.fillStyle = '#2a5ab0'; x.font = 'bold 22px Poppins, sans-serif'; x.fillText('📎 Rathaus_v14.dwg', 70, 268);
    x.fillStyle = '#5a6a80'; x.font = '22px Poppins, sans-serif'; x.fillText('Sicher ist sicher.', 56, 340);
    if (sent) { x.fillStyle = 'rgba(30,160,90,0.95)'; x.fillRect(260, 400, 440, 110); x.fillStyle = '#fff'; x.font = 'bold 44px Poppins, sans-serif'; x.fillText('✓ Gesendet', 360, 472); }
    else { x.fillStyle = '#2a5ab0'; x.fillRect(w - 250, h - 110, 190, 64); x.fillStyle = '#fff'; x.font = 'bold 30px Poppins, sans-serif'; x.fillText('Senden', w - 215, h - 68); }
  }); }
export function pressCam() { const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(0.16, 0.11, 0.1), M({ color: 0x1a1a1e, roughness: 0.4 }), 0, 0, 0)); g.add(mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.1, 16).rotateX(Math.PI / 2), M({ color: 0x2a2a2e, roughness: 0.3 }), 0, 0, 0.09));
  g.add(mesh(new THREE.BoxGeometry(0.06, 0.05, 0.05), M({ color: 0x2a2a2e }), 0.04, 0.09, 0)); const fl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.01), M({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0 })); fl.position.set(0.04, 0.1, 0.03); g.add(fl); g.userData.flash = fl; return g; }
function skylineTex(night) {
  return canvasTex(2048, 512, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); if (night) { g.addColorStop(0, '#0c1636'); g.addColorStop(1, '#2a3a6a'); } else { g.addColorStop(0, '#5aa8f0'); g.addColorStop(1, '#d4ecff'); }
    x.fillStyle = g; x.fillRect(0, 0, w, h); const r = rng(night ? 4 : 3);
    for (let layer = 0; layer < 3; layer++) { let px = -20; while (px < w) { const bw = 60 + r() * 120, bh = 120 + r() * (220 - layer * 50) + layer * 0; const y = h - bh - layer * 0;
        x.fillStyle = night ? ['#1a2244', '#222c52', '#2c3862'][layer] : ['#b8c8d8', '#c8d4e0', '#dfe8f0'][2 - layer]; x.fillRect(px, y + layer * 40, bw, bh);
        for (let wy = y + layer * 40 + 12; wy < h - 10; wy += 22) for (let wx = px + 8; wx < px + bw - 10; wx += 18) { if (night ? r() < 0.35 : r() < 0.7) { x.fillStyle = night ? 'rgba(255,214,140,0.9)' : 'rgba(255,255,255,0.45)'; x.fillRect(wx, wy, 9, 12); } }
        px += bw + 6 + r() * 20; } }
  });
}
function textTex(text, o = {}) { const { w = 1024, h = 160, bg = null, color = '#fff', font = 'bold 96px Poppins, sans-serif' } = o;
  return canvasTex(w, h, (x) => { if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); } x.font = font; x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 4); }); }
const emis = (map, k = 1) => new THREE.MeshStandardMaterial({ map, color: 0x101010, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: k, roughness: 0.35, envMapIntensity: 0.3 });

// ---------- Möbel-Bausteine ----------
function chair(g, x, z, ry, m, y0 = 0) {
  const c = new THREE.Group(); c.position.set(x, y0, z); c.rotation.y = ry; g.add(c);
  c.add(mesh(new THREE.BoxGeometry(0.48, 0.06, 0.48), m, 0, 0.44, 0)); c.add(mesh(new THREE.BoxGeometry(0.48, 0.5, 0.05), m, 0, 0.72, -0.24));
  [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([a, b]) => c.add(mesh(new THREE.BoxGeometry(0.04, 0.42, 0.04), MAT.steel, a, 0.21, b)));
  return c;
}
function plant(g, x, z, s = 1, y0 = 0, seed = 2) {
  g.add(mesh(new THREE.CylinderGeometry(0.22 * s, 0.17 * s, 0.42 * s, 14), MAT.pot, x, y0 + 0.21 * s, z)); const r = rng(seed);
  for (let i = 0; i < 9; i++) { const l = mesh(new THREE.IcosahedronGeometry(0.2 * s, 0), MAT.plant[i % 3], x + (r() - 0.5) * 0.35 * s, y0 + (0.55 + r() * 0.7) * s, z + (r() - 0.5) * 0.35 * s); l.scale.y = 1.4; g.add(l); }
}
function monitor(g, x, y, z, ry, tex) {
  const m = new THREE.Group(); m.position.set(x, y, z); m.rotation.y = ry; g.add(m);
  m.add(mesh(new THREE.BoxGeometry(0.25, 0.02, 0.18), MAT.dark, 0, 0.01, 0)); m.add(mesh(new THREE.BoxGeometry(0.05, 0.3, 0.04), MAT.dark, 0, 0.16, -0.03));
  m.add(mesh(new THREE.BoxGeometry(0.72, 0.44, 0.04), MAT.black, 0, 0.42, 0));
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.4), tex ? emis(tex, 0.85) : M({ color: 0x2a3a50, emissive: 0x6a8ab0, emissiveIntensity: 0.35 })); s.position.set(0, 0.42, 0.022); m.add(s);
  return s;
}
function desk(g, x, z, ry, w = 1.6, d = 0.8) {
  const t = new THREE.Group(); t.position.set(x, 0, z); t.rotation.y = ry; g.add(t);
  t.add(mesh(new THREE.BoxGeometry(w, 0.04, d), MAT.white, 0, 0.74, 0)); [-1, 1].forEach(sd => t.add(mesh(new THREE.BoxGeometry(0.04, 0.72, d - 0.08), MAT.frame, sd * (w / 2 - 0.06), 0.36, 0)));
  return t;
}
function papers(g, x, y, z, ry, n = 3, seed = 4) { const r = rng(seed); for (let i = 0; i < n; i++) { const p = mesh(new THREE.BoxGeometry(0.3, 0.004, 0.42), MAT.white, x + (r() - 0.5) * 0.15, y + 0.004 + i * 0.006, z + (r() - 0.5) * 0.1); p.rotation.y = ry + (r() - 0.5) * 0.4; g.add(p); } }
/** Architekturmodell des Rathauses (weißes Modell) */
function rathausModel(s = 1) {
  const g = new THREE.Group(); const w = M({ color: 0xd8d4cc, roughness: 0.8 }), gl = M({ color: 0x88acc8, roughness: 0.2, metalness: 0.1 }), base = M({ color: 0xd8c8a8, roughness: 0.8 });
  g.add(mesh(new THREE.BoxGeometry(1.0, 0.04, 0.7), base, 0, 0.02, 0));
  g.add(mesh(new THREE.BoxGeometry(0.72, 0.18, 0.32), w, 0, 0.13, -0.05)); g.add(mesh(new THREE.BoxGeometry(0.68, 0.12, 0.012), gl, 0, 0.12, 0.118));
  g.add(mesh(new THREE.BoxGeometry(0.16, 0.42, 0.16), w, 0, 0.25, -0.05)); g.add(mesh(new THREE.ConeGeometry(0.13, 0.12, 4), gl, 0, 0.52, -0.05));
  const roof = mesh(new THREE.BoxGeometry(0.76, 0.03, 0.36), w, 0, 0.235, -0.05); g.add(roof);
  for (let i = 0; i < 4; i++) g.add(mesh(new THREE.BoxGeometry(0.24 - i * 0.03, 0.02, 0.04), w, 0, 0.05 + i * 0.02, 0.15 + i * 0.03 - 0.12 + 0.12));
  [[-0.4, 0.22], [0.4, 0.22], [-0.38, -0.25], [0.38, -0.25]].forEach(([x, z]) => { g.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 6), M({ color: 0x8a6a4a }), x, 0.08, z)); g.add(mesh(new THREE.IcosahedronGeometry(0.05, 0), M({ color: 0x8ac86a, flatShading: true }), x, 0.14, z)); });
  g.scale.setScalar(s); return g;
}
function chandelier(g, x, y, z) {
  g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), MAT.gold, x, y + 0.45, z));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.04, 8, 32), MAT.gold); ring.rotation.x = Math.PI / 2; ring.position.set(x, y, z); g.add(ring);
  const bulb = M({ color: 0xfff6e0, emissive: 0xffe0a0, emissiveIntensity: 2.2 });
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), bulb, x + Math.cos(a) * 0.7, y + 0.1, z + Math.sin(a) * 0.7)); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transmission: 0, metalness: 0.2, envMapIntensity: 2, emissive: 0xffe8b0, emissiveIntensity: 0.4 })); d.position.set(x + Math.cos(a) * 0.62, y - 0.22, z + Math.sin(a) * 0.62); g.add(d); }
}

// ---------- Lichtstrahlen (God Rays) durch Fenster ----------
/** Fenster-Rechteck (Mitte c, Halbachsen u, v) entlang -sunDir extrudiert; additiv, blendet mit Abstand aus */
function shaft(c, u, v, sunDir, len, color, alpha) {
  const d = sunDir.clone().normalize().multiplyScalar(-len);
  const q = [c.clone().sub(u).sub(v), c.clone().add(u).sub(v), c.clone().add(u).add(v), c.clone().sub(u).add(v)];
  const pos = [], k = [], e = [];
  const quad = (a, b, c2, d2, ka, kb, kc, kd, ea, eb) => { [[a, ka, ea], [b, kb, eb], [c2, kc, eb], [a, ka, ea], [c2, kc, eb], [d2, kd, ea]].forEach(([p, kk, ee]) => { pos.push(p.x, p.y, p.z); k.push(kk); e.push(ee); }); };
  for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; quad(a, b, b.clone().add(d), a.clone().add(d), 0, 0, 1, 1, 0, 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(k, 1)); g.setAttribute('e', new THREE.Float32BufferAttribute(e, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { col: { value: new THREE.Color(color) }, a: { value: alpha } },
    vertexShader: 'attribute float k; attribute float e; varying float vk; varying float ve; void main(){ vk=k; ve=e; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 col; uniform float a; varying float vk; varying float ve; void main(){ float edge=smoothstep(0.,0.18,ve)*smoothstep(1.,0.82,ve); float f=pow(1.-vk,1.6)*smoothstep(0.,0.05,vk+0.02); gl_FragColor=vec4(col*a*f*(0.55+0.45*edge),1.); }' });
  const mesh2 = new THREE.Mesh(g, m); mesh2.userData.dynamic = true; mesh2.frustumCulled = false; return mesh2;
}
function dust(g, box, n, seed) { const r = rng(seed); const mm = new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const geo = new THREE.SphereGeometry(0.005, 5, 4); for (let i = 0; i < n; i++) { const d = new THREE.Mesh(geo, mm); d.position.set(box[0] + r() * (box[3] - box[0]), box[1] + r() * (box[4] - box[1]), box[2] + r() * (box[5] - box[2])); d.userData.dynamic = true; g.add(d); } }

/** Statische Meshes nach Material zusammenfassen (schneller) */
function bakeStatic(group) {
  group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(); const buckets = new Map(); const remove = [];
  group.traverse(o => { if (!o.isMesh || o.userData.dynamic || !o.castShadow) return; if (Array.isArray(o.material) || o.material.transparent || o.material.isShaderMaterial) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.applyMatrix4(inv.clone().multiply(o.matrixWorld)); const key = o.material; if (!buckets.has(key)) buckets.set(key, []); buckets.get(key).push(g); remove.push(o); });
  remove.forEach(o => o.parent.remove(o));
  for (const [m, list] of buckets) { const mm = new THREE.Mesh(mergeGeometries(list, false), m); mm.castShadow = mm.receiveShadow = true; group.add(mm); }
}

// ---------- Festsaal (Jahresfeier) im obersten Stock, Fensterfront nach Osten (+x) mit Blick auf die Skyline ----------
function chiavari(g, x, z, ry) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); const gd = MAT.goldChair, cu = MAT.cushion;
  c.add(mesh(new THREE.BoxGeometry(0.46, 0.07, 0.44), cu, 0, 0.47, 0)); c.add(mesh(new THREE.BoxGeometry(0.46, 0.03, 0.44), gd, 0, 0.43, 0));
  [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]].forEach(([a, b]) => c.add(mesh(new THREE.CylinderGeometry(0.016, 0.014, b < 0 ? 1.0 : 0.43, 8), gd, a, b < 0 ? 0.5 : 0.215, b)));
  c.add(mesh(new THREE.BoxGeometry(0.44, 0.04, 0.03), gd, 0, 0.98, -0.19)); c.add(mesh(new THREE.BoxGeometry(0.44, 0.03, 0.03), gd, 0, 0.72, -0.19));
  for (let i = -2; i <= 2; i++) c.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.25, 6), gd, i * 0.08, 0.85, -0.19));
  return c;
}
function banquetTable(g, x, z, seed) {
  const r = rng(seed); const m = MAT;
  g.add(mesh(new THREE.CylinderGeometry(0.98, 1.02, 0.74, 32, 1, true), m.cloth, x, 0.37, z)); g.add(mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.03, 32), m.cloth, x, 0.755, z));
  g.add(mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.02, 32, 1, true), m.clothGold, x, 0.73, z));
  // Mittelstück: Glasvase mit Blumen, Kerzen
  g.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.32, 14), m.glassV, x, 0.93, z));
  for (let i = 0; i < 14; i++) { const a = r() * 6.28, rr = r() * 0.16; g.add(mesh(new THREE.IcosahedronGeometry(0.06 + r() * 0.03, 1), [m.rose, m.white, m.blush, m.leaf][i % 4], x + Math.cos(a) * rr, 1.12 + r() * 0.12, z + Math.sin(a) * rr)); }
  [[0.28, 0.1], [-0.22, 0.2], [0.05, -0.28]].forEach(([a, b], i) => { g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.12 + i * 0.05, 12), m.candle, x + a, 0.83 + i * 0.025, z + b)); const fl = mesh(new THREE.SphereGeometry(0.014, 8, 6), m.flame, x + a, 0.9 + i * 0.05 + 0.02, z + b); fl.scale.y = 1.8; fl.castShadow = false; g.add(fl); });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.26; const px = x + Math.sin(a) * 0.72, pz = z + Math.cos(a) * 0.72;
    g.add(mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.015, 24), m.white, px, 0.775, pz)); const nap = mesh(new THREE.ConeGeometry(0.05, 0.13, 4), m.napkin, px, 0.85, pz); nap.rotation.y = a; g.add(nap);
    const wx = x + Math.sin(a - 0.28) * 0.6, wz = z + Math.cos(a - 0.28) * 0.6; g.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.08, 6), m.glassV, wx, 0.81, wz)); g.add(mesh(new THREE.CylinderGeometry(0.035, 0.012, 0.08, 12), m.glassV, wx, 0.89, wz)); g.add(mesh(new THREE.CylinderGeometry(0.03, 0.01, 0.03, 12), m.wine, wx, 0.875, wz));
    [-1, 1].forEach(sd => { const cx = px + Math.cos(a) * sd * 0.18, cz = pz - Math.sin(a) * sd * 0.18; const ct = mesh(new THREE.BoxGeometry(0.015, 0.006, 0.18), m.steel, cx, 0.772, cz); ct.rotation.y = a; g.add(ct); }); }
  if (r() < 0.5) { g.add(mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.2, 14), m.steel, x - 0.35, 0.87, z - 0.3)); g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 10), m.bottle, x - 0.35, 1.0, z - 0.3)); g.add(mesh(new THREE.CylinderGeometry(0.012, 0.03, 0.08, 10), m.bottle, x - 0.35, 1.19, z - 0.3)); }
}
function projectPhoto(k) { return canvasTex(400, 300, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ['#8ab8e8', '#f0b080', '#9ac8e0', '#e8a890'][k % 4]); g.addColorStop(1, '#f4ece0'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = ['#e8e2d6', '#f4f4f4', '#d8c8b0', '#c8d8e8'][k % 4]; for (let i = 0; i < 4; i++) { const bw = 50 + ((k + i) % 3) * 30, bh = 80 + ((k * 3 + i) % 4) * 40; x.fillRect(30 + i * 90, h - 40 - bh, bw, bh); x.fillStyle = 'rgba(60,90,130,0.5)'; for (let j = 0; j < bh / 20 - 1; j++) x.fillRect(36 + i * 90, h - 30 - bh + j * 20, bw - 12, 8); x.fillStyle = ['#e8e2d6', '#f4f4f4', '#d8c8b0', '#c8d8e8'][(k + i) % 4]; }
  x.fillStyle = '#5a8a4a'; x.fillRect(0, h - 40, w, 40); }); }

function pendant(g, x, z, HH) { g.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.0, 4), MAT.black, x, HH - 0.5, z)); const sh = mesh(new THREE.ConeGeometry(0.22, 0.24, 20, 1, true), MAT.pendant, x, HH - 1.1, z); g.add(sh);
  const b = mesh(new THREE.SphereGeometry(0.06, 10, 8), MAT.bulb, x, HH - 1.2, z); b.castShadow = false; g.add(b); }
function deskItems(g, x, z, r, lamp = true) {
  g.add(mesh(new THREE.BoxGeometry(0.44, 0.02, 0.14), MAT.keyboard, x, 0.77, z + 0.18)); g.add(mesh(new THREE.BoxGeometry(0.06, 0.025, 0.1), MAT.keyboard, x + 0.32, 0.77, z + 0.2));
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 14), [MAT.white, MAT.mugR, MAT.mugB][Math.floor(r() * 3)], x - 0.55, 0.81, z + 0.1));
  g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 12), MAT.dark, x + 0.6, 0.81, z - 0.05)); for (let i = 0; i < 4; i++) { const p = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 5), [MAT.mugR, MAT.mugB, MAT.yellow, MAT.dark][i], x + 0.6 + (i - 1.5) * 0.012, 0.88, z - 0.05); p.rotation.z = (i - 1.5) * 0.12; g.add(p); }
  papers(g, x - 0.3, 0.76, z + 0.05, 0.3, 2, Math.floor(r() * 99));
  if (lamp) { const lx = x - 0.75, lz = z - 0.15; g.add(mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.025, 14), MAT.black, lx, 0.77, lz)); const a1 = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.42, 6), MAT.black, lx, 0.98, lz - 0.05); a1.rotation.x = -0.2; g.add(a1);
    const a2 = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 6), MAT.black, lx + 0.03, 1.2, lz + 0.08); a2.rotation.x = 1.15; g.add(a2); const sh = mesh(new THREE.ConeGeometry(0.08, 0.13, 16, 1, true), MAT.black, lx + 0.05, 1.18, lz + 0.26); sh.rotation.x = 0.5; g.add(sh); }
  if (r() < 0.6) { const px = x + 0.7, pz = z + 0.2; g.add(mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 12), MAT.terra, px, 0.81, pz)); for (let i = 0; i < 5; i++) g.add(mesh(new THREE.IcosahedronGeometry(0.045, 0), MAT.plant[i % 3], px + (r() - 0.5) * 0.08, 0.89 + r() * 0.06, pz + (r() - 0.5) * 0.08)); }
}
function monstera(g, x, z, s, seed) { const r = rng(seed); g.add(mesh(new THREE.CylinderGeometry(0.26 * s, 0.2 * s, 0.5 * s, 16), MAT.potDark, x, 0.25 * s, z));
  for (let i = 0; i < 14; i++) { const a = r() * 6.28, h = 0.6 + r() * 0.9; const st = mesh(new THREE.CylinderGeometry(0.01, 0.012, h * s, 5), MAT.plant[1], x + Math.cos(a) * 0.1 * s, (0.5 + h / 2) * s, z + Math.sin(a) * 0.1 * s); st.rotation.z = Math.cos(a) * 0.4; st.rotation.x = Math.sin(a) * 0.4; g.add(st);
    const lf = mesh(new THREE.SphereGeometry(0.2 * s, 10, 6), MAT.plant[i % 3], x + Math.cos(a) * 0.35 * s * h, (0.5 + h) * s, z + Math.sin(a) * 0.35 * s * h); lf.scale.set(1, 0.18, 0.75); lf.rotation.y = a; lf.rotation.z = 0.3; g.add(lf); } }

function officeChair(g, x, z, ry) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); const m = MAT;
  c.add(mesh(new THREE.BoxGeometry(0.5, 0.08, 0.48), m.chairFab, 0, 0.47, 0)); c.add(mesh(new THREE.BoxGeometry(0.48, 0.55, 0.06), m.chairFab, 0, 0.82, -0.26)); c.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 8), m.steel, 0, 0.26, 0));
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const leg = mesh(new THREE.BoxGeometry(0.04, 0.03, 0.3), m.black, Math.sin(a) * 0.14, 0.06, Math.cos(a) * 0.14); leg.rotation.y = a; c.add(leg); c.add(mesh(new THREE.SphereGeometry(0.03, 8, 6), m.black, Math.sin(a) * 0.28, 0.03, Math.cos(a) * 0.28)); }
  [-1, 1].forEach(sd => c.add(mesh(new THREE.BoxGeometry(0.05, 0.04, 0.3), m.black, sd * 0.27, 0.66, 0.0)));
}

// ---------- Figuren & Requisiten ----------
function glasses() {
  const g = new THREE.Group(); const S = 0.36; const m = M({ color: 0x1a1a1a, roughness: 0.4, metalness: 0.3 });
  [-0.178, 0.178].forEach(x => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.13 * S, 0.018 * S, 8, 28), m); r.position.set(x * S, 0.72 * S, 0.665 * S); g.add(r); });
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.1 * S, 0.025 * S, 0.025 * S), m); br.position.set(0, 0.76 * S, 0.665 * S); g.add(br);
  [-1, 1].forEach(sd => { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.025 * S, 0.025 * S, 0.5 * S), m); arm.position.set(sd * 0.64 * S, 0.76 * S, 0.36 * S); g.add(arm); const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.34 * S, 0.025 * S, 0.025 * S), m); hinge.position.set(sd * 0.47 * S, 0.76 * S, 0.62 * S); g.add(hinge); });
  return g;
}
function mayorChain(av) {
  const T = av.userData.torso; const gold = M({ color: 0xe8b840, metalness: 0.85, roughness: 0.28, envMapIntensity: 1.3 });
  for (let i = 0; i <= 12; i++) { const u = -1 + i / 6; const l = mesh(new THREE.SphereGeometry(0.026, 8, 6), gold, u * 0.3, 0.33 + 0.36 * u * u, 0.215); T.add(l); }
  const medal = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 20), gold, 0, 0.27, 0.225); medal.rotation.x = Math.PI / 2; T.add(medal);
}
/** Kleine Requisite in der Hand (an Arm-Gruppe, Handhöhe) */
export function handProp(arm, obj) { obj.position.set(0, -0.69, 0.04); obj.rotation.x = Math.PI / 2; arm.add(obj); return obj; }
export function remote() { const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(0.05, 0.03, 0.17), M({ color: 0x1a1a1e, roughness: 0.4 }), 0, 0, 0.06)); g.add(mesh(new THREE.BoxGeometry(0.02, 0.012, 0.02), M({ color: 0xe8443a, emissive: 0xe8443a, emissiveIntensity: 0.6 }), 0, 0.02, 0.1)); g.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.01, 8), M({ color: 0xff3030, emissive: 0xff2020, emissiveIntensity: 3 }), 0, 0.0, 0.147).rotateX(Math.PI / 2)); return g; }
export function usbStick() { const g = new THREE.Group(); g.scale.setScalar(1.7); g.add(mesh(new THREE.BoxGeometry(0.03, 0.012, 0.07), M({ color: 0x14907f, roughness: 0.35 }), 0, 0, 0.03)); g.add(mesh(new THREE.BoxGeometry(0.02, 0.008, 0.025), M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.25 }), 0, 0, 0.078)); return g; }
export function coffeeTray() { const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(0.62, 0.02, 0.36), M({ color: 0x6a4a30, roughness: 0.6 }), 0, 0, 0));
  [[-0.14, -0.06], [0.0, 0.08], [0.14, -0.06]].forEach(([x, z]) => { g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 16), M({ color: 0xffffff }), x, 0.016, z)); g.add(mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.07, 14), M({ color: 0xffffff }), x, 0.057, z)); g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.004, 14), M({ color: 0x5a3a20 }), x, 0.09, z)); });
  return g; }

// ======================================================================
// „Der Tacho“: Autohaus Stein (Showroom um 0,0,0), Werkstatt (OFF = -800), Autobahn (HW = +800)
// ======================================================================
const mg = list => mergeGeometries(list.map(g => g.index ? g.toNonIndexed() : g));
export const HWO = V(800, 0, 0);
export const H = (x, y, z) => V(HWO.x + x, y, HWO.z + z);
export const HERO = V(1.6, 0, -1.2), HERO_RY = -0.55;             // Neuwagen mit Schleife
export const SALES = V(-8.2, 0, -5.4);                              // Verkaufstisch
export const LIFT1 = O(-4.2, 0, -1.5), LIFT2 = O(3.2, 0, -1.2);     // Hebebühnen
export const COCKPIT_SHOP = O(4, 0, -12), COCKPIT_SHOW = V(-6, 0, -16);
export const OMA_CAR = H(9.6, 0, 0);
let RB;
const paintCache = {};
function paint(color) { return paintCache[color] || (paintCache[color] = new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.15 })); }
const CM = {};
function carMats() { if (CM.tire) return CM;
  Object.assign(CM, { tire: M({ color: 0x18181a, roughness: 0.85 }), rim: M({ color: 0xc8ccd2, metalness: 0.85, roughness: 0.25, envMapIntensity: 1.3 }), trim: M({ color: 0x232428, roughness: 0.5 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x3a4e62, roughness: 0.04, metalness: 0.55, envMapIntensity: 2.2, clearcoat: 1 }), head: M({ color: 0xffffff, emissive: 0xfff4e0, emissiveIntensity: 1.2, roughness: 0.2 }),
    tail: M({ color: 0xb01818, emissive: 0xe02020, emissiveIntensity: 0.5, roughness: 0.25 }), blink: M({ color: 0xffa020, emissive: 0xff9010, emissiveIntensity: 0, roughness: 0.3 }),
    chrome: M({ color: 0xe0e4ea, metalness: 0.95, roughness: 0.15, envMapIntensity: 1.5 }), primer: M({ color: 0x9a9ea4, roughness: 0.85 }), paper: M({ color: 0xe8dcc0, roughness: 0.95 }),
    engine: M({ color: 0x3a3c40, metalness: 0.5, roughness: 0.45 }), bow: M({ color: 0xd8202a, roughness: 0.45, metalness: 0.1 }), plate: null });
  return CM; }
function plateTex(txt) { return canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#f6f6f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a4aa8'; x.fillRect(0, 0, 26, h); x.strokeStyle = '#111'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4);
  x.fillStyle = '#111'; x.font = 'bold 40px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2 + 12, h / 2 + 2); }); }
const plateMats = {};
/** Auto im Block-Stil, Front = +z (lokal), Länge 4,3 m. o: { bow, hoodOpen, primer, dent, plate } */
export function car(color, o = {}) {
  const m = carMats(); const p = paint(color); const g = new THREE.Group();
  const rb = (w, h, d, r, mat, x, y, z) => { const b = mesh(new RB(w, h, d, 3, r), mat, x, y, z); g.add(b); return b; };
  rb(1.84, 0.5, 4.3, 0.18, p, 0, 0.6, 0);                                   // Unterbau
  rb(1.78, 0.12, 1.25, 0.06, o.primer ? m.primer : p, 0, 0.87, 1.45);          // Motorhaube (vorn)
  rb(1.78, 0.12, 0.75, 0.05, p, 0, 0.88, -1.72);                                 // Kofferraum
  rb(1.58, 0.5, 2.3, 0.18, m.glass, 0, 1.1, -0.3);                           // Glaskabine
  rb(1.6, 0.08, 1.75, 0.05, p, 0, 1.37, -0.35);                               // Dach
  [-1, 1].forEach(sd => { rb(0.08, 0.44, 0.1, 0.03, p, sd * 0.78, 1.1, 0.8); rb(0.08, 0.44, 0.1, 0.03, p, sd * 0.79, 1.1, -0.35); rb(0.08, 0.44, 0.16, 0.03, p, sd * 0.78, 1.1, -1.38);   // Säulen
    rb(0.05, 0.42, 0.03, 0.01, m.trim, sd * 0.935, 0.62, 0.25); rb(0.05, 0.42, 0.03, 0.01, m.trim, sd * 0.935, 0.62, -0.95);                               // Türfugen
    rb(0.05, 0.04, 0.18, 0.015, m.chrome, sd * 0.94, 0.76, 0.0); rb(0.05, 0.04, 0.18, 0.015, m.chrome, sd * 0.94, 0.76, -1.2);                             // Griffe
    rb(0.18, 0.12, 0.1, 0.03, p, sd * 0.98, 0.98, 0.7);                                                                                              // Spiegel
    [1.38, -1.38].forEach(z => { const t = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 24).rotateZ(Math.PI / 2), m.tire, sd * 0.84, 0.34, z); g.add(t);
      const r = mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.28, 18).rotateZ(Math.PI / 2), m.rim, sd * 0.85, 0.34, z); g.add(r);
      for (let k = 0; k < 5; k++) { const sp = mesh(new THREE.BoxGeometry(0.02, 0.36, 0.05), m.chrome, sd * 0.995, 0.34, z); sp.rotation.x = k / 5 * Math.PI; g.add(sp); }
      rb(0.1, 0.12, 0.9, 0.04, m.trim, sd * 0.9, 0.62, z); });                                                                                     // Radlauf
    rb(0.4, 0.11, 0.05, 0.03, m.head, sd * 0.6, 0.74, 2.13); rb(0.38, 0.1, 0.05, 0.03, m.tail, sd * 0.6, 0.76, -2.13);                               // Lichter
    rb(0.12, 0.06, 0.05, 0.02, m.blink, sd * 0.84, 0.74, 2.13); rb(0.12, 0.06, 0.05, 0.02, m.blink, sd * 0.84, 0.86, -2.13); });
  rb(0.86, 0.16, 0.05, 0.03, m.trim, 0, 0.6, 2.14);                          // Grill
  rb(1.88, 0.2, 0.22, 0.08, o.primer ? m.primer : m.trim, 0, 0.42, 2.06); rb(1.88, 0.2, 0.22, 0.08, m.trim, 0, 0.42, -2.06);   // Stoßfänger
  const pl = o.plate || 'S-RS 2026'; const pm = plateMats[pl] || (plateMats[pl] = M({ map: plateTex(pl), roughness: 0.5 }));
  g.add(mesh(new THREE.BoxGeometry(0.52, 0.12, 0.02), pm, 0, 0.45, 2.18)); const bp = mesh(new THREE.BoxGeometry(0.52, 0.12, 0.02), pm, 0, 0.58, -2.18); bp.rotation.y = Math.PI; g.add(bp);
  if (o.primer) { rb(1.62, 0.44, 0.06, 0.02, m.paper, 0, 1.12, 0.84); [-1, 1].forEach(sd => rb(0.05, 0.4, 1.2, 0.02, m.paper, sd * 0.95, 0.66, -0.4)); }   // Abklebepapier
  if (o.hoodOpen) { g.children.filter(c => Math.abs(c.position.z - 1.45) < 0.01 && Math.abs(c.position.y - 0.98) < 0.01).forEach(c => g.remove(c));
    const hood = mesh(new RB(1.8, 0.08, 1.2, 3, 0.04), p, 0, 0, -0.6); const hp = new THREE.Group(); hp.position.set(0, 0.9, 0.85); hp.rotation.x = -1.05; hp.add(hood); hood.position.set(0, 0, 0.6); g.add(hp);
    g.add(mesh(new THREE.BoxGeometry(1.1, 0.3, 0.8), m.engine, 0, 0.88, 1.45)); g.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 10).rotateZ(Math.PI / 2), m.chrome, 0, 1.04, 1.5)); }
  if (o.bow) { const b = new THREE.Group(); b.position.set(0, 1.43, -0.35); g.add(b);
    b.add(mesh(new THREE.BoxGeometry(0.16, 0.03, 1.72), m.bow, 0, 0, 0)); b.add(mesh(new THREE.BoxGeometry(1.7, 0.03, 0.16), m.bow, 0, 0, 0));
    [-1, 1].forEach(sd => { const l = mesh(new THREE.TorusGeometry(0.24, 0.07, 10, 24), m.bow, sd * 0.24, 0.2, 0); l.scale.set(1, 0.75, 0.6); l.rotation.y = sd * 0.25; g.add(l); b.add(l); l.position.set(sd * 0.24, 0.2, 0);
      [-1, 1].forEach(sz => { const sd2 = mesh(new THREE.BoxGeometry(0.16, 0.6, 0.03), m.bow, 0.83 * sd, -0.25, 0); sd2.position.set(sd * 0.86, -0.28, 0); sd2.rotation.z = sd * 0.1; }); });
    b.add(mesh(new THREE.SphereGeometry(0.11, 12, 10), m.bow, 0, 0.18, 0));
    [-1, 1].forEach(sd => { b.add(mesh(new THREE.BoxGeometry(0.16, 0.55, 0.03), m.bow, 0, -0.26, sd * 0.87)); b.add(mesh(new THREE.BoxGeometry(0.03, 0.55, 0.16), m.bow, sd * 0.86, -0.26, 0)); }); }
  g.userData.blinkMat = m.blink; return g;
}
/** Diagnosegerät (robustes Tablet mit orangem Rahmen), Bildschirm-Textur je Modus */
const DEVTEX = {};
export function devTex(mode) { if (DEVTEX[mode]) return DEVTEX[mode];
  return DEVTEX[mode] = canvasTex(512, 340, (x, w, h) => { x.fillStyle = '#0e1622'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d6fd8'; x.fillRect(0, 0, w, 44);
    x.fillStyle = '#fff'; x.font = 'bold 24px Poppins, sans-serif'; x.textBaseline = 'middle'; x.fillText('OBD-DIAGNOSE  •  STEUERGERÄT', 16, 23);
    if (mode === 'load') { x.fillStyle = '#9ab4d0'; x.font = 'bold 28px Poppins, sans-serif'; x.fillText('Fahrzeug wird ausgelesen …', 36, 140); x.fillStyle = '#26364a'; x.fillRect(36, 190, 440, 30); x.fillStyle = '#3ad86a'; x.fillRect(36, 190, 300, 30); }
    else { x.fillStyle = '#9ab4d0'; x.font = 'bold 26px Poppins, sans-serif'; x.fillText('Tacho-Anzeige:', 30, 96); x.fillText('Motor-Steuergerät:', 30, 196);
      x.fillStyle = '#e8eef4'; x.font = 'bold 46px Poppins, sans-serif'; x.fillText('40.112 km', 250, 96);
      x.fillStyle = '#ff3b30'; x.font = 'bold 64px Poppins, sans-serif'; x.fillText('240.318 km', 30, 262);
      x.fillStyle = '#ff3b30'; x.beginPath(); x.roundRect(330, 168, 160, 52, 10); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 26px Poppins, sans-serif'; x.fillText('ABWEICHUNG', 336, 195); } }); }
export function diagDev(mode = 'load') { const g = new THREE.Group();
  g.add(mesh(new RB(0.27, 0.035, 0.2, 3, 0.02), M({ color: 0xe8781a, roughness: 0.6 }), 0, 0, 0));
  g.add(mesh(new THREE.BoxGeometry(0.235, 0.012, 0.165), M({ color: 0x111114, roughness: 0.3 }), 0, 0.016, 0));
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.225, 0.152), new THREE.MeshStandardMaterial({ map: devTex(mode), color: 0x101010, emissiveMap: devTex(mode), emissive: 0xffffff, emissiveIntensity: 1.1, roughness: 0.25 }));
  s.rotation.x = -Math.PI / 2; s.position.y = 0.0235; g.add(s); g.userData.screen = s; return g; }
export function keyFob() { const g = new THREE.Group(); g.add(mesh(new RB(0.04, 0.018, 0.075, 2, 0.008), M({ color: 0x141416, roughness: 0.35 }), 0, 0, 0.04));
  g.add(mesh(new THREE.BoxGeometry(0.022, 0.004, 0.012), M({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.2 }), 0, 0.011, 0.05));
  const ring = mesh(new THREE.TorusGeometry(0.018, 0.003, 6, 16), M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.2 }), 0, 0, -0.005); ring.rotation.x = Math.PI / 2; g.add(ring);
  g.add(mesh(new THREE.BoxGeometry(0.03, 0.005, 0.03), M({ color: 0xd8202a }), 0, 0, -0.03)); return g; }
export function champagne() { const g = new THREE.Group(); const gl = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.45, envMapIntensity: 1.6 });
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.1, 12), gl, 0, 0.0, 0.1).rotateX(Math.PI / 2)); g.add(mesh(new THREE.CylinderGeometry(0.026, 0.02, 0.07, 12), M({ color: 0xf0d070, roughness: 0.2, emissive: 0x403010 }), 0, 0, 0.095).rotateX(Math.PI / 2)); return g; }
export function notepad() { const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(0.11, 0.012, 0.15), M({ color: 0xf4f0e2 }), 0, 0, 0.07)); g.add(mesh(new THREE.BoxGeometry(0.11, 0.014, 0.02), M({ color: 0x2a4a8a }), 0, 0.002, 0.14)); return g; }
export function phone() { const g = new THREE.Group(); g.add(mesh(new RB(0.075, 0.012, 0.15, 2, 0.008), M({ color: 0x1a1a1e, roughness: 0.3 }), 0, 0, 0.06)); return g; }
export function payslip() { const t = canvasTex(256, 360, (x, w, h) => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, w, h); x.fillStyle = '#222'; x.font = 'bold 26px Poppins, sans-serif'; x.fillText('GEHALT', 20, 40);
  for (let i = 0; i < 7; i++) { x.fillStyle = '#888'; x.fillRect(20, 70 + i * 30, 140, 8); x.fillRect(190, 70 + i * 30, 40, 8); } x.strokeStyle = '#d8202a'; x.lineWidth = 6; x.beginPath(); x.moveTo(170, 290); x.lineTo(240, 330); x.stroke();
  x.fillStyle = '#d8202a'; x.font = 'bold 30px Poppins, sans-serif'; x.fillText('−30 %', 120, 330); });
  const g = new THREE.Group(); const p = mesh(new THREE.BoxGeometry(0.15, 0.003, 0.21), M({ map: t, roughness: 0.9 }), 0, 0, 0.1); g.add(p); return g; }
export function sprayGun() { const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(0.05, 0.05, 0.16), M({ color: 0x8a8e96, metalness: 0.7, roughness: 0.3 }), 0, 0.03, 0.1)); g.add(mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.12, 12), M({ color: 0xd8dce2, metalness: 0.6, roughness: 0.3 }), 0, 0.1, 0.08)); return g; }
/** Kabel als Röhre zwischen zwei Weltpunkten (durchhängend) */
export function cable(a, b, sag = 0.25) { const mid = a.clone().lerp(b, 0.5); mid.y -= sag; const c = new THREE.QuadraticBezierCurve3(a, mid, b);
  const m = new THREE.Mesh(new THREE.TubeGeometry(c, 24, 0.008, 6, false), M({ color: 0x18181a, roughness: 0.5 })); m.castShadow = true; return m; }

// --- Tacho-Kombiinstrument (Nahaufnahmen) ---
function gaugeTex(kind) { return canvasTex(256, 256, (x, w, h) => { const g = x.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, '#1a1e26'); g.addColorStop(1, '#07090c'); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill();
  x.strokeStyle = '#d8dde4'; x.lineWidth = 3; x.beginPath(); x.arc(128, 128, 118, 0, 7); x.stroke(); const n = kind === 'speed' ? 13 : 9;
  for (let i = 0; i < n; i++) { const a = Math.PI * 0.75 + i / (n - 1) * Math.PI * 1.5; x.strokeStyle = i > n - 3 && kind !== 'speed' ? '#ff4040' : '#e8ecf0'; x.lineWidth = 4; x.beginPath(); x.moveTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); x.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); x.stroke();
    x.fillStyle = '#e8ecf0'; x.font = 'bold 17px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(kind === 'speed' ? i * 20 : i, 128 + Math.cos(a) * 78, 128 + Math.sin(a) * 78); }
  x.fillStyle = '#8a9aaa'; x.font = 'bold 15px Poppins, sans-serif'; x.fillText(kind === 'speed' ? 'km/h' : 'x1000/min', 128, 176); }); }
const ODO = {};
export function odoTex(val) { const key = String(val); if (ODO[key]) return ODO[key];
  const s = Math.round(val).toLocaleString('de-DE');
  return ODO[key] = canvasTex(512, 128, (x, w, h) => { x.fillStyle = '#0a1a14'; x.fillRect(0, 0, w, h); x.fillStyle = '#7cf0c0'; x.font = 'bold 76px "Courier New", monospace'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText(s, 400, 68);
    x.font = 'bold 40px Poppins, sans-serif'; x.textAlign = 'left'; x.fillText('km', 412, 76); }); }
function cockpit(scene, pos, ry) { const g = new THREE.Group(); g.position.copy(pos); g.rotation.y = ry; scene.add(g);
  const dash = M({ color: 0x2a2c30, roughness: 0.75 }), dashL = M({ color: 0x3a3c42, roughness: 0.6 });
  g.add(mesh(new RB(1.7, 0.36, 0.55, 3, 0.08), dash, 0, 0.98, 0)); g.add(mesh(new RB(0.62, 0.34, 0.16, 3, 0.06), dashL, -0.38, 1.15, 0.16));   // Armaturenbrett + Hutze
  const gm = (kind, x0) => { const p = new THREE.Mesh(new THREE.CircleGeometry(0.105, 40), new THREE.MeshStandardMaterial({ map: gaugeTex(kind), color: 0x202020, emissiveMap: gaugeTex(kind), emissive: 0xffffff, emissiveIntensity: 0.9 })); p.position.set(x0, 1.2, 0.245); g.add(p);
    const nd = mesh(new THREE.BoxGeometry(0.006, 0.085, 0.004), M({ color: 0xff3020, emissive: 0xff2010, emissiveIntensity: 1.5 }), x0, 1.2, 0.25); nd.geometry.translate(0, 0.04, 0); nd.rotation.z = kind === 'speed' ? 2.2 : 2.0; nd.castShadow = false; g.add(nd); };
  gm('speed', -0.5); gm('rpm', -0.26);
  const od = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.05), new THREE.MeshStandardMaterial({ map: odoTex(40112), color: 0x101010, emissiveMap: odoTex(40112), emissive: 0xffffff, emissiveIntensity: 1.2 })); od.position.set(-0.38, 1.05, 0.29); g.add(od);
  const wheel = new THREE.Group(); wheel.position.set(-0.38, 1.02, 0.5); wheel.rotation.x = -0.35; g.add(wheel);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 10, 40), M({ color: 0x1a1a1c, roughness: 0.55 })); wheel.add(rim);
  wheel.add(mesh(new THREE.BoxGeometry(0.34, 0.035, 0.02), M({ color: 0x1a1a1c }), 0, -0.1, 0));
  g.add(mesh(new RB(0.3, 0.2, 0.12, 3, 0.03), dashL, 0.25, 1.02, 0.26)); for (let i = 0; i < 3; i++) g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 12).rotateX(Math.PI / 2), MAT.steel, 0.17 + i * 0.08, 1.0, 0.33));
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.13), M({ color: 0x0a1018, emissive: 0x1a4a7a, emissiveIntensity: 0.6, roughness: 0.2 })); sc.position.set(0.25, 1.17, 0.29); sc.rotation.x = -0.25; g.add(sc);
  g.add(mesh(new THREE.BoxGeometry(1.8, 0.08, 0.05), MAT.black, 0, 1.62, -0.5)); [-1, 1].forEach(sd => { const pil = mesh(new THREE.BoxGeometry(0.08, 0.75, 0.08), M({ color: 0x2a2c30 }), sd * 0.86, 1.36, -0.28); pil.rotation.x = 0.55; g.add(pil); });
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 0.62), MAT.glassWin); ws.position.set(0, 1.36, -0.28); ws.rotation.x = -0.55 - Math.PI; g.add(ws);
  g.add(mesh(new THREE.BoxGeometry(0.06, 0.03, 0.04), M({ color: 0x111114 }), -0.1, 0.8, 0.27));   // OBD-Buchse
  const il = new THREE.PointLight(0xffe8d0, 1.2, 2.5, 1.5); il.position.set(0, 1.7, 0.7); g.add(il);
  g.userData.odo = od; return g; }

function balloon(g, x, y, z, col, s = 1) { const b = mesh(new THREE.SphereGeometry(0.2 * s, 16, 12), col, x, y, z); b.scale.y = 1.18; g.add(b); const k = mesh(new THREE.ConeGeometry(0.03 * s, 0.05 * s, 6), col, x, y - 0.25 * s, z); k.rotation.x = Math.PI; g.add(k); return b; }
function balloonArch(g, cx, cz, span, h, ry, cols, seed) { const r = rng(seed); const n = 26; const grp = new THREE.Group(); grp.position.set(cx, 0, cz); grp.rotation.y = ry; g.add(grp);
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI; const x = -Math.cos(a) * span / 2, y = Math.sin(a) * h; for (let k = 0; k < 3; k++) balloon(grp, x + (r() - 0.5) * 0.25, y + 0.2 + (r() - 0.5) * 0.25, (r() - 0.5) * 0.3, cols[(i + k) % cols.length], 0.9 + r() * 0.3); } }
function balloonBunch(g, x, z, h, cols, seed) { const r = rng(seed); const str = M({ color: 0xf0f0f0 }); g.add(mesh(new THREE.BoxGeometry(0.16, 0.12, 0.16), MAT.gold, x, 0.06, z));
  for (let i = 0; i < 7; i++) { const bx = x + (r() - 0.5) * 0.7, bz = z + (r() - 0.5) * 0.7, by = h + r() * 0.6; balloon(g, bx, by, bz, cols[i % cols.length], 1.1);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, by - 0.3, 3), str); s.position.set((bx + x) / 2, (by - 0.2) / 2 + 0.06, (bz + z) / 2); s.lookAt(bx, by, bz); s.rotateX(Math.PI / 2); g.add(s); } }
function standTable(g, x, z, seed) { const r = rng(seed); g.add(mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 24), MAT.white, x, 1.08, z)); g.add(mesh(new THREE.CylinderGeometry(0.4, 0.46, 1.05, 20, 1, true), MAT.cloth, x, 0.53, z));
  for (let i = 0; i < 3; i++) { const a = r() * 6.28; g.add(mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.12, 10), MAT.glassV, x + Math.cos(a) * 0.18, 1.15, z + Math.sin(a) * 0.18)); } }
function featherFlag(g, x, z, col, txt) { g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 4.2, 6), MAT.steel, x, 2.1, z)); const t = canvasTex(128, 512, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.fillStyle = '#fff'; c.font = 'bold 64px Poppins, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 4); c.restore(); });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 3.0), M({ map: t, side: THREE.DoubleSide, roughness: 0.8 })); f.position.set(x + 0.39, 2.55, z); f.castShadow = true; g.add(f); }
function priceSign(g, x, z, ry, lines) { const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ry; g.add(s); s.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 8), MAT.steel, 0, 0.55, 0)); s.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 16), MAT.steel, 0, 0.015, 0));
  const t = canvasTex(400, 520, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8202a'; c.fillRect(0, 0, w, 90); c.fillStyle = '#fff'; c.font = 'bold 44px Poppins, sans-serif'; c.textAlign = 'center'; c.fillText(lines[0], w / 2, 62);
    c.fillStyle = '#1a1a1a'; c.font = 'bold 50px Poppins, sans-serif'; c.fillText(lines[1], w / 2, 200); c.font = 'bold 34px Poppins, sans-serif'; c.fillStyle = '#555'; c.fillText(lines[2] || '', w / 2, 280); c.fillStyle = '#d8202a'; c.font = 'bold 72px Poppins, sans-serif'; c.fillText(lines[3] || '', w / 2, 420); });
  s.add(mesh(new THREE.BoxGeometry(0.62, 0.8, 0.03), MAT.frame, 0, 1.4, 0)); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.76), M({ map: t, roughness: 0.6 })); f.position.set(0, 1.4, 0.02); s.add(f); return s; }
function stanchion(g, a, b) { const n = Math.max(2, Math.round(a.distanceTo(b) / 1.8) + 1); const pts = []; for (let i = 0; i < n; i++) { const p = a.clone().lerp(b, i / (n - 1)); pts.push(p); g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 10), MAT.gold, p.x, 0.48, p.z)); g.add(mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.04, 16), MAT.gold, p.x, 0.02, p.z)); g.add(mesh(new THREE.SphereGeometry(0.045, 10, 8), MAT.gold, p.x, 0.97, p.z)); }
  for (let i = 0; i < n - 1; i++) { const c = new THREE.QuadraticBezierCurve3(pts[i].clone().setY(0.9), pts[i].clone().lerp(pts[i + 1], 0.5).setY(0.72), pts[i + 1].clone().setY(0.9)); g.add(mesh(new THREE.TubeGeometry(c, 12, 0.02, 6), MAT.velvet)); } }
function logoTex(sub) { return canvasTex(2048, 360, (x, w, h) => { x.fillStyle = '#d8202a'; x.beginPath(); x.roundRect(20, 30, 300, 300, 40); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 230px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('S', 170, 195);
  x.textAlign = 'left'; x.fillStyle = '#1a1a1e'; x.font = 'bold 170px Poppins, sans-serif'; x.fillText('AUTOHAUS STEIN', 370, 160); x.fillStyle = '#d8202a'; x.font = 'bold 74px Poppins, sans-serif'; x.fillText(sub, 376, 290); }); }
function bannerTex(txt, sub) { return canvasTex(2048, 400, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#b8121e'); g.addColorStop(0.5, '#e8283a'); g.addColorStop(1, '#b8121e'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#ffd860'; x.fillRect(0, 16, w, 10); x.fillRect(0, h - 26, w, 10); x.fillStyle = '#fff'; x.font = 'bold 170px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, 170); x.fillStyle = '#ffe8a0'; x.font = 'bold 70px Poppins, sans-serif'; x.fillText(sub, w / 2, 315); }); }
function carPoster(col, seed) { return canvasTex(400, 560, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ['#2a4a7a', '#7a2a3a', '#2a6a5a'][seed % 3]); g.addColorStop(1, '#101418'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = col; x.beginPath(); x.roundRect(60, 300, 280, 70, 30); x.fill(); x.beginPath(); x.roundRect(110, 250, 170, 70, 26); x.fill(); x.fillStyle = '#111'; [[110, 375], [290, 375]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 28, 0, 7); x.fill(); });
  x.fillStyle = '#fff'; x.font = 'bold 44px Poppins, sans-serif'; x.textAlign = 'center'; x.fillText(['FAHRSPASS', 'SOFORT', 'FINANZIERUNG'][seed % 3], w / 2, 110); x.font = 'bold 30px Poppins, sans-serif'; x.fillText(['ab 0 % Zins', 'verfügbar', 'ab 99 €/Monat'][seed % 3], w / 2, 160); }); }

// ---------- 1) Showroom ----------
function buildShowroom(scene, W) {
  const g = new THREE.Group(); scene.add(g); const m = MAT; const XL = -12, XR = 12, ZB = -9, ZF = 9, HH = 6;
  const floor = pbrW('graniteP', 1.2, { color: 0xf2f2f0, rough: 0.55, env: 0.9 }); g.add(mesh(new THREE.BoxGeometry(XR - XL, 0.2, ZF - ZB), floor, 0, -0.1, 0));
  g.add(mesh(new THREE.BoxGeometry(XR - XL + 0.6, 0.3, 0.3), M({ color: 0x8a8e96, roughness: 0.6 }), 0, 0.15 - 0.3, ZF + 0.2));     // Sockel
  // Rückwand (weiß, Logo), linke Wand mit Postern und Tür, Decke mit LED-Feldern
  g.add(mesh(new THREE.BoxGeometry(XR - XL, HH, 0.3), m.wallOffice, 0, HH / 2, ZB - 0.15)); g.add(mesh(new THREE.BoxGeometry(0.3, HH, ZF - ZB), m.wallOffice, XL - 0.15, HH / 2, 0));
  const lg = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 1.67), M({ map: logoTex('Ihr Partner seit 1998'), transparent: true, roughness: 0.5 })); lg.position.set(-1, 4.3, ZB + 0.06); g.add(lg);
  g.add(mesh(new THREE.BoxGeometry(XR - XL, 0.6, 0.12), M({ color: 0x2a2c30, roughness: 0.5 }), 0, 0.3, ZB + 0.06));   // Sockelleiste dunkel
  const ceil = M({ color: 0xf6f6f4, roughness: 0.9, emissive: 0x3a3a38 }); g.add(mesh(new THREE.BoxGeometry(XR - XL + 0.4, 0.3, ZF - ZB + 0.4), ceil, 0, HH + 0.15, 0));
  const led = M({ color: 0xffffff, emissive: 0xfff6ea, emissiveIntensity: 1.1 }); for (let x = -9; x <= 9; x += 3) for (let z = -6; z <= 6; z += 3) g.add(mesh(new THREE.BoxGeometry(1.8, 0.03, 0.3), led, x, HH - 0.02, z));
  // Glasfronten vorn (z=ZF) und rechts (x=XR) mit Pfosten
  const post = M({ color: 0x2e3238, roughness: 0.4, metalness: 0.6 }); W.showWindows = [];
  for (let x = XL; x <= XR + 0.01; x += 3) g.add(mesh(new THREE.BoxGeometry(0.12, HH, 0.16), post, x, HH / 2, ZF));
  for (let z = ZB; z <= ZF + 0.01; z += 3) g.add(mesh(new THREE.BoxGeometry(0.16, HH, 0.12), post, XR, HH / 2, z));
  g.add(mesh(new THREE.BoxGeometry(XR - XL, 0.14, 0.18), post, 0, HH - 0.07, ZF)); g.add(mesh(new THREE.BoxGeometry(0.18, 0.14, ZF - ZB), post, XR, HH - 0.07, 0)); g.add(mesh(new THREE.BoxGeometry(XR - XL, 0.1, 0.14), post, 0, 3.0, ZF)); g.add(mesh(new THREE.BoxGeometry(0.14, 0.1, ZF - ZB), post, XR, 3.0, 0));
  for (let x = XL + 1.5; x < XR; x += 3) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.9, HH), m.glass); p.position.set(x, HH / 2, ZF); g.add(p); W.showWindows.push({ c: V(x, HH / 2, ZF), u: V(1.4, 0, 0), v: V(0, HH / 2 - 0.1, 0) }); }
  for (let z = ZB + 1.5; z < ZF; z += 3) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.9, HH), m.glass); p.position.set(XR, HH / 2, z); p.rotation.y = Math.PI / 2; g.add(p); }
  // Außen: Fassadenband über der Glasfront mit Schriftzug
  g.add(mesh(new THREE.BoxGeometry(XR - XL + 0.8, 1.4, 0.4), M({ color: 0xf4f4f2, roughness: 0.6 }), 0, HH + 0.6, ZF + 0.1));
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.58), M({ map: logoTex(''), transparent: true, roughness: 0.4, emissive: 0x222222 })); fl.position.set(0, HH + 0.62, ZF + 0.32); g.add(fl);
  g.add(mesh(new THREE.BoxGeometry(0.4, 1.4, ZF - ZB + 0.8), M({ color: 0xf4f4f2, roughness: 0.6 }), XR + 0.1, HH + 0.6, 0));
  // Rückseite/Werkstatt-Anbau draußen (für Außenansicht): Block hinter dem Showroom
  g.add(mesh(new THREE.BoxGeometry(26, 7.5, 16), m.brick, -1, 3.75, ZB - 8.4)); g.add(mesh(new THREE.BoxGeometry(14, 4.2, 0.2), M({ color: 0x5a5e66, metalness: 0.4, roughness: 0.5 }), -4, 2.1, ZB - 0.25 - 16.5));
  // Innen: Posterwand links, Verkaufstisch, Pflanzen, Prospektständer
  [-5, -1.5, 2.0].forEach((z, i) => { g.add(mesh(new THREE.BoxGeometry(0.05, 2.0, 1.45), MAT.frame, XL + 0.04, 2.4, z)); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.9), M({ map: carPoster(['#e8e8e8', '#d8202a', '#2a6ad8'][i], i), roughness: 0.5 })); p.position.set(XL + 0.08, 2.4, z); p.rotation.y = Math.PI / 2; g.add(p); });
  desk(g, SALES.x, SALES.z, Math.PI / 2, 1.8, 0.9); officeChair(g, SALES.x - 0.75, SALES.z, Math.PI / 2); chair(g, SALES.x + 0.85, SALES.z - 0.3, -Math.PI / 2, m.chairFab); chair(g, SALES.x + 0.85, SALES.z + 0.4, -Math.PI / 2, m.chairFab);
  papers(g, SALES.x + 0.1, 0.76, SALES.z + 0.2, 0.2, 3, 8); monstera(g, XL + 0.7, ZB + 0.8, 1.3, 4); monstera(g, XL + 0.7, ZF - 0.9, 1.2, 6); monstera(g, XR - 0.8, ZB + 0.8, 1.25, 7); plant(g, -3.5, ZB + 0.6, 1.4, 0, 3);
  g.add(mesh(new THREE.BoxGeometry(0.5, 1.4, 0.3), MAT.frame, -6, 0.7, ZB + 0.4)); for (let i = 0; i < 3; i++) g.add(mesh(new THREE.BoxGeometry(0.42, 0.3, 0.04), M({ color: [0xd8202a, 0xf4f4f4, 0x2a6ad8][i] }), -6, 0.4 + i * 0.4, ZB + 0.58));
  // Empfangstresen
  g.add(mesh(new RB(3.2, 1.1, 0.8, 3, 0.1), MAT.white, 6.5, 0.55, ZB + 1.6)); g.add(mesh(new THREE.BoxGeometry(3.3, 0.06, 0.9), M({ color: 0x2a2c30, roughness: 0.3 }), 6.5, 1.13, ZB + 1.6)); g.add(mesh(new THREE.BoxGeometry(3.22, 0.1, 0.02), M({ color: 0xd8202a, emissive: 0xd8202a, emissiveIntensity: 0.6 }), 6.5, 0.85, ZB + 2.02));
  // Ausstellungsautos
  [[-6.8, -3.6, 0.45, 0x2a2c34], [6.8, -5.2, -0.5, 0xe8e8ea], [-6.4, 3.8, 0.9, 0x2a6ad8], [8.6, 4.0, -1.0, 0x3a3c40]].forEach(([x, z, ry, c], i) => { const cc = car(c, { plate: ['S-RS 101', 'S-RS 202', 'S-RS 303', 'S-RS 404'][i] }); cc.position.set(x, 0, z); cc.rotation.y = ry; g.add(cc);
    priceSign(g, x + Math.cos(ry) * 1.6, z - Math.sin(ry) * 1.6 + 1.2, ry, ['ANGEBOT', ['Kombi', 'SUV', 'Coupé', 'Limousine'][i], ['2019 • 58.000 km', '2021 • 31.000 km', '2018 • 72.000 km', '2020 • 45.000 km'][i], ['18.490 €', '27.900 €', '15.990 €', '21.500 €'][i]]); });
  const gc = car(0x5a8a5a, { plate: 'S-OM 1951' }); gc.position.set(-3.4, 0, 3.6); gc.rotation.y = 0.7; scene.add(gc); W.greenCar = gc;
  priceSign(gc, 1.9, 1.6, 0, ['ANGEBOT', 'Kompakt', '2015 • 40.000 km', '6.990 €']);
  bakeStatic(g);
  // Deko der Neueröffnung (eigene Gruppe, nur in Gegenwart sichtbar)
  const d = new THREE.Group(); scene.add(d); W.deco = d;
  const carpet = mesh(new THREE.BoxGeometry(2.4, 0.03, 9.2), m.runner, 0, 0.015, 4.3); d.add(carpet);
  stanchion(d, V(-1.55, 0, 8.6), V(-1.55, 0, 1.4)); stanchion(d, V(1.55, 0, 8.6), V(1.55, 0, 3.4));
  const RED = M({ color: 0xd8202a, roughness: 0.35, envMapIntensity: 0.9 }), WHT = M({ color: 0xf8f8f8, roughness: 0.35, envMapIntensity: 0.9 }), GLD = M({ color: 0xe8b840, roughness: 0.25, metalness: 0.7, envMapIntensity: 1.2 });
  balloonArch(d, 0, 8.2, 4.4, 3.3, 0, [RED, WHT, GLD], 3); balloonArch(d, HERO.x - 0.2, HERO.z - 3.2, 6.2, 4.0, HERO_RY * 0.5, [RED, GLD, WHT], 5);
  balloonBunch(d, -4.2, 2.2, 2.4, [RED, WHT, GLD], 7); balloonBunch(d, 5.6, 2.8, 2.5, [GLD, RED, WHT], 9); balloonBunch(d, -9.5, -1.0, 2.6, [RED, GLD], 11); balloonBunch(d, 10.2, -1.5, 2.6, [WHT, RED], 13);
  const bn = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.95), M({ map: bannerTex('GROSSE NEUERÖFFNUNG', 'Sekt • Probefahrten • Angebote'), roughness: 0.7, side: THREE.DoubleSide })); bn.position.set(-1, 2.15, ZB + 0.08); d.add(bn);
  [[-4.5, -1.2], [-2.8, 5.8], [4.2, 5.2], [7.5, 0.8], [-8.5, 1.5]].forEach(([x, z], i) => standTable(d, x, z, i + 3));
  const hero = car(0x3a8ad8, { bow: true, plate: 'S-RS 40' }); hero.position.copy(HERO); hero.rotation.y = HERO_RY; d.add(hero); W.heroCar = hero;
  W.heroSign = priceSign(d, HERO.x + 2.2, HERO.z + 1.6, HERO_RY, ['TOP ZUSTAND', 'Kompakt', '2020 • 40.000 km', '14.990 €']);
  d.add(mesh(new THREE.CylinderGeometry(2.9, 2.95, 0.08, 48), M({ color: 0xf6f6f4, roughness: 0.25, envMapIntensity: 1.2 }), HERO.x, 0.04, HERO.z));   // Drehteller
  d.add(mesh(new THREE.TorusGeometry(2.92, 0.025, 6, 64).rotateX(Math.PI / 2), M({ color: 0xffffff, emissive: 0xfff0d8, emissiveIntensity: 2 }), HERO.x, 0.08, HERO.z));
  // Außen: Vorplatz mit Autos, Fahnen, Pylon, Hecken
  const o = new THREE.Group(); scene.add(o);
  const asph = new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#5a5d62'; x.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { x.fillStyle = RR() < 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.06)'; x.fillRect(RR() * w, RR() * h, 2, 2); } }), roughness: 0.92 });
  asph.map.wrapS = asph.map.wrapT = THREE.RepeatWrapping; asph.map.repeat.set(10, 5);
  o.add(mesh(new THREE.BoxGeometry(60, 0.1, 22), asph, 2, -0.07, ZF + 11.4)); o.add(mesh(new THREE.BoxGeometry(18, 0.1, 40), asph, XR + 9.4, -0.07, -2));
  const line = M({ color: 0xf2f2ee, roughness: 0.7 }); for (let x = -16; x <= 24; x += 2.8) o.add(mesh(new THREE.BoxGeometry(0.12, 0.02, 4.6), line, x, -0.01, ZF + 15));
  [-14, -11.2, -8.4, 9.6, 12.4, 18, 20.8].forEach((x, i) => { const c = car([0xd8d8dc, 0x2a2c34, 0x8a1a22, 0x3a5a8a, 0xe8e8e8, 0x5a5e66, 0x1a3a5a][i], { plate: 'S-RS ' + (500 + i) }); c.position.set(x + 1.4, 0, ZF + 15); c.rotation.y = Math.PI; o.add(c);
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), M({ map: canvasTex(200, 120, (cx, w, h) => { cx.fillStyle = '#ffe000'; cx.fillRect(0, 0, w, h); cx.fillStyle = '#d8202a'; cx.font = 'bold 44px Poppins, sans-serif'; cx.textAlign = 'center'; cx.fillText((9 + i * 2) + '.990€', w / 2, 76); }), emissive: 0x222200 })); tag.position.set(x + 1.4, 1.32, ZF + 15 - 0.62); tag.rotation.set(-0.5, Math.PI, 0); o.add(tag); });
  for (let x = -18; x <= 28; x += 4.5) featherFlag(o, x, ZF + 3.2 + (x > XR ? 0 : 0), x % 9 === 0 ? '#d8202a' : '#1a1a1e', 'STEIN');
  for (let z = -8; z <= 6; z += 4.5) featherFlag(o, XR + 3, z, z % 9 === 0 ? '#1a1a1e' : '#d8202a', 'STEIN');
  o.add(mesh(new THREE.BoxGeometry(0.9, 9, 0.9), M({ color: 0x2a2c30, roughness: 0.5 }), XR + 6, 4.5, ZF + 5)); const py = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), M({ map: canvasTex(400, 400, (x, w, h) => { x.fillStyle = '#d8202a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 300px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('S', w / 2, h / 2 + 12); }), emissive: 0x401010 }));
  py.position.set(XR + 6, 8.4, ZF + 5.47); o.add(py); o.add(mesh(new THREE.BoxGeometry(2.8, 2.8, 0.8), M({ color: 0xd8202a, roughness: 0.4 }), XR + 6, 8.4, ZF + 5));
  const hedge = M({ color: 0x3e7a2e, roughness: 0.9, flatShading: true }); for (let x = -26; x <= 30; x += 1.1) o.add(mesh(new THREE.BoxGeometry(1.15, 0.8, 0.8), hedge, x, 0.4, ZF + 22.6));
  for (let x = -24; x <= 30; x += 7) { o.add(mesh(new THREE.CylinderGeometry(0.12, 0.16, 2.4, 8), MAT.terra, x, 1.2, ZF + 23.6)); o.add(mesh(new THREE.IcosahedronGeometry(1.5, 1), hedge, x, 3.3, ZF + 23.6)); }
  o.add(mesh(new THREE.BoxGeometry(0.2, 0.8, 22), hedge, -18.5, 0.4, ZF + 11)); bakeStatic(o);
  // Lichter Innen
  const pl = (c, i, x, y, z, d2 = 10) => { const l = new THREE.PointLight(c, i, d2, 1.4); l.position.set(x, y, z); scene.add(l); W.lights.show.push(l); return l; };
  [[-6, -4], [0, -4], [6, -4], [-6, 2], [0, 2], [6, 2]].forEach(([x, z]) => pl(0xfff2e4, 2.6, x, 5.3, z, 9));
  const sp = new THREE.SpotLight(0xffe8d0, 22, 16, 0.45, 0.5, 1.2); sp.position.set(HERO.x - 2, 5.7, HERO.z + 3); sp.target.position.copy(HERO).setY(0.8); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); scene.add(sp, sp.target); W.lights.show.push(sp);
}

// ---------- 2) Werkstatt ----------
function buildShop(scene, W) {
  const g = new THREE.Group(); scene.add(g); const m = MAT; const XL = -9, XR = 9, ZB = -7, ZF = 7, HH = 6;
  const epoxy = new THREE.MeshStandardMaterial({ map: canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#8c9096'; x.fillRect(0, 0, w, h); for (let i = 0; i < 30000; i++) { x.fillStyle = RR() < 0.5 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)'; x.fillRect(RR() * w, RR() * h, 2, 2); }
    for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(30,26,20,' + (0.08 + RR() * 0.12) + ')'; x.beginPath(); x.ellipse(RR() * w, RR() * h, 20 + RR() * 60, 14 + RR() * 40, RR() * 3, 0, 7); x.fill(); } }), roughness: 0.55, envMapIntensity: 0.6 });
  g.add(mesh(new THREE.BoxGeometry(XR - XL, 0.2, ZF - ZB), epoxy, OFF.x, -0.1, OFF.z));
  const yel = M({ color: 0xf0c020, roughness: 0.6 }); [LIFT1, LIFT2].forEach(L => { [-1, 1].forEach(sd => g.add(mesh(new THREE.BoxGeometry(0.1, 0.02, 5.4), yel, L.x + sd * 1.7, 0.01, L.z))); g.add(mesh(new THREE.BoxGeometry(3.5, 0.02, 0.1), yel, L.x, 0.01, L.z + 2.7)); });
  const wallLow = M({ color: 0x4a6a8a, roughness: 0.7 }), wallUp = pbrW('brick', 1.6, { color: 0xf4f2ee });
  g.add(mesh(new THREE.BoxGeometry(XR - XL, 1.6, 0.3), wallLow, OFF.x, 0.8, OFF.z + ZB - 0.15)); g.add(mesh(new THREE.BoxGeometry(XR - XL, HH - 1.6, 0.3), wallUp, OFF.x, 1.6 + (HH - 1.6) / 2, OFF.z + ZB - 0.15));
  [XL, XR].forEach(xx => { const sd = Math.sign(xx); g.add(mesh(new THREE.BoxGeometry(0.3, 1.6, ZF - ZB), wallLow, OFF.x + xx + sd * 0.15, 0.8, OFF.z)); g.add(mesh(new THREE.BoxGeometry(0.3, 2.2, ZF - ZB), wallUp, OFF.x + xx + sd * 0.15, 2.7, OFF.z));
    g.add(mesh(new THREE.BoxGeometry(0.3, 1.0, ZF - ZB), wallUp, OFF.x + xx + sd * 0.15, HH - 0.5, OFF.z));                   // Fensterband dazwischen (y 3.8–5.0)
    for (let z = ZB; z <= ZF; z += 2) g.add(mesh(new THREE.BoxGeometry(0.34, 1.2, 0.1), m.frame, OFF.x + xx + sd * 0.15, 4.4, OFF.z + z));
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(ZF - ZB, 1.2), m.glassWin); gl.position.set(OFF.x + xx + sd * 0.15, 4.4, OFF.z); gl.rotation.y = Math.PI / 2; g.add(gl); });
  // Front mit zwei Rolltor-Öffnungen (eine offen, eine halb)
  const fr = M({ color: 0xe8e6e0, roughness: 0.8 }); g.add(mesh(new THREE.BoxGeometry(XR - XL, 1.6, 0.3), fr, OFF.x, HH - 0.8, OFF.z + ZF + 0.15));
  [[XL, -6.6], [-1.4, 1.4], [6.6, XR]].forEach(([a, b]) => g.add(mesh(new THREE.BoxGeometry(b - a, HH - 1.6, 0.3), fr, OFF.x + (a + b) / 2, (HH - 1.6) / 2, OFF.z + ZF + 0.15)));
  const door = M({ color: 0xc8ccd2, metalness: 0.5, roughness: 0.45 }); g.add(mesh(new THREE.BoxGeometry(5.2, 1.4, 0.1), door, OFF.x + 4, HH - 2.3, OFF.z + ZF + 0.05)); for (let y = 3.15; y < 4.4; y += 0.18) g.add(mesh(new THREE.BoxGeometry(5.2, 0.02, 0.12), M({ color: 0x9a9ea4 }), OFF.x + 4, y, OFF.z + ZF + 0.05));
  g.add(mesh(new THREE.BoxGeometry(5.2, 0.5, 0.5), door, OFF.x - 4, HH - 1.85, OFF.z + ZF + 0.05)); g.add(mesh(new THREE.BoxGeometry(5.2, 0.5, 0.5), door, OFF.x + 4, HH - 1.85, OFF.z + ZF + 0.05));
  g.add(mesh(new THREE.BoxGeometry(XR - XL + 0.6, 0.3, ZF - ZB + 0.6), M({ color: 0xe8e8e6, roughness: 0.9, emissive: 0x2a2a28 }), OFF.x, HH + 0.15, OFF.z));
  for (let x = -6; x <= 6; x += 3) for (let z = -4.5; z <= 4.5; z += 4.5) { g.add(mesh(new THREE.BoxGeometry(0.2, 0.08, 1.5), M({ color: 0xd8dce2 }), OFF.x + x, HH - 0.3, OFF.z + z)); g.add(mesh(new THREE.BoxGeometry(0.12, 0.04, 1.4), M({ color: 0xffffff, emissive: 0xf0f6ff, emissiveIntensity: 2.2 }), OFF.x + x, HH - 0.36, OFF.z + z)); }
  for (let x = XL + 1; x < XR; x += 4) g.add(mesh(new THREE.BoxGeometry(0.25, 0.4, ZF - ZB), M({ color: 0x3a3e46, metalness: 0.5, roughness: 0.5 }), OFF.x + x, HH - 0.1, OFF.z));     // Träger
  // Hebebühnen (2-Säulen)
  const liftM = M({ color: 0x2a5aa8, roughness: 0.5, metalness: 0.3 });
  [LIFT1, LIFT2].forEach(L => { [-1, 1].forEach(sd => { g.add(mesh(new THREE.BoxGeometry(0.4, 3.9, 0.4), liftM, L.x + sd * 1.55, 1.95, L.z)); g.add(mesh(new THREE.BoxGeometry(0.7, 0.05, 0.7), liftM, L.x + sd * 1.55, 0.03, L.z)); }); g.add(mesh(new THREE.BoxGeometry(3.5, 0.18, 0.3), liftM, L.x, 3.9, L.z)); });
  const c1 = car(0xe8e8ea, { plate: 'S-RS 777' }); c1.position.copy(LIFT1).setY(1.55); c1.rotation.y = 0; g.add(c1); [-1, 1].forEach(sd => [-1, 1].forEach(sz => g.add(mesh(new THREE.BoxGeometry(0.9, 0.08, 0.15), liftM, LIFT1.x + sd * 1.1, 1.82, LIFT1.z + sz * 0.6))));
  const c2 = car(0x8a2a32, { primer: true, plate: 'S-RS 112' }); c2.position.copy(LIFT2); c2.rotation.y = 0; g.add(c2); W.shopCar = c2;
  // Werkbank, Lochwand mit Werkzeug, Werkzeugwagen, Reifenregal, Ölfass, Kompressor, Schlauchtrommel, Meisterbüro
  const bench = pbrW('planksP', 1.2, { color: 0xc8a888 }); g.add(mesh(new THREE.BoxGeometry(5, 0.08, 0.8), bench, OFF.x - 1, 0.92, OFF.z + ZB + 0.5)); g.add(mesh(new THREE.BoxGeometry(5, 0.84, 0.7), M({ color: 0x5a5e66, roughness: 0.6 }), OFF.x - 1, 0.44, OFF.z + ZB + 0.5));
  g.add(mesh(new THREE.BoxGeometry(5, 1.6, 0.05), M({ color: 0xd8d0c0, roughness: 0.9 }), OFF.x - 1, 2.0, OFF.z + ZB + 0.06)); const tool = M({ color: 0x3a3c42, metalness: 0.6, roughness: 0.4 }), toolR = M({ color: 0xd8302a, roughness: 0.5 });
  const rr = rng(21); for (let i = 0; i < 22; i++) { const tx = OFF.x - 3.3 + (i % 11) * 0.42, ty = 2.5 - Math.floor(i / 11) * 0.7; g.add(mesh(new THREE.BoxGeometry(0.05 + rr() * 0.05, 0.3 + rr() * 0.25, 0.03), i % 3 ? tool : toolR, tx, ty, OFF.z + ZB + 0.11)); }
  g.add(mesh(new THREE.BoxGeometry(0.22, 0.18, 0.3), tool, OFF.x - 2.6, 1.05, OFF.z + ZB + 0.55));
  const cab = M({ color: 0xc8202a, roughness: 0.45, metalness: 0.2 }); g.add(mesh(new RB(1.1, 1.0, 0.6, 3, 0.05), cab, OFF.x + 2.6, 0.6, OFF.z + ZB + 0.6)); for (let i = 0; i < 5; i++) g.add(mesh(new THREE.BoxGeometry(1.0, 0.02, 0.62), MAT.steel, OFF.x + 2.6, 0.25 + i * 0.18, OFF.z + ZB + 0.61));
  g.add(mesh(new RB(0.8, 0.9, 0.5, 3, 0.05), cab, OFF.x + 0.5, 0.55, OFF.z + 2.5));
  const tire = M({ color: 0x1a1a1c, roughness: 0.85 }); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const t = mesh(new THREE.TorusGeometry(0.28, 0.12, 8, 18), tire, OFF.x + XR - 0.5, 0.4 + k * 0.42, OFF.z - 5 + i * 0.85); t.rotation.y = Math.PI / 2; g.add(t); }
  g.add(mesh(new THREE.BoxGeometry(0.06, 2.0, 3.6), MAT.frame, OFF.x + XR - 0.15, 1.0, OFF.z - 3.7));
  g.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 18), M({ color: 0x2a6a3a, roughness: 0.5 }), OFF.x + XL + 0.6, 0.45, OFF.z + 4.5)); g.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 18), M({ color: 0x2a4a8a, roughness: 0.5 }), OFF.x + XL + 0.6, 0.45, OFF.z + 5.3));
  g.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.1, 16).rotateZ(Math.PI / 2), M({ color: 0xd8202a }), OFF.x + XL + 0.8, 0.5, OFF.z + 2.5)); g.add(mesh(new THREE.BoxGeometry(1.2, 0.2, 0.5), MAT.dark, OFF.x + XL + 0.8, 0.1, OFF.z + 2.5));
  const reel = mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.2, 20).rotateZ(Math.PI / 2), M({ color: 0xf0c020 }), OFF.x + XL + 0.2, 3.0, OFF.z - 2); g.add(reel);
  g.add(mesh(new THREE.BoxGeometry(3.0, 3.0, 0.12), M({ color: 0xf4f4f2 }), OFF.x + 6.9, 1.5, OFF.z + ZB + 0.08)); const ow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), M({ color: 0x9ab8d0, roughness: 0.1, metalness: 0.3, emissive: 0x334455 })); ow.position.set(OFF.x + 7.2, 1.9, OFF.z + ZB + 0.15); g.add(ow);
  const ms = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.3), M({ map: canvasTex(512, 96, (x, w, h) => { x.fillStyle = '#1a1a1e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 56px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('MEISTERBÜRO', w / 2, h / 2 + 4); }) })); ms.position.set(OFF.x + 6.9, 2.75, OFF.z + ZB + 0.16); g.add(ms);
  const lg = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.05), M({ map: logoTex('Werkstatt & Service'), transparent: true })); lg.position.set(OFF.x - 1, 4.5, OFF.z + ZB + 0.02); g.add(lg);
  // Hof draußen: Asphalt, Zaun, Autos
  const asph = M({ color: 0x5f6266, roughness: 0.92 }); g.add(mesh(new THREE.BoxGeometry(50, 0.1, 30), asph, OFF.x, -0.07, OFF.z + ZF + 15));
  [[-6, 0x2a2c34], [-3, 0xd8d8dc], [5, 0x5a6a3a], [8, 0x8a1a22]].forEach(([x, c], i) => { const cc = car(c, { plate: 'S-WS ' + (10 + i) }); cc.position.set(OFF.x + x, 0, OFF.z + ZF + 9); cc.rotation.y = Math.PI * 0.5 + (i % 2) * 0.1; g.add(cc); });
  for (let x = -24; x <= 24; x += 2.5) { g.add(mesh(new THREE.BoxGeometry(0.06, 2, 0.06), MAT.steel, OFF.x + x, 1, OFF.z + ZF + 24)); } g.add(mesh(new THREE.BoxGeometry(48, 1.8, 0.02), M({ color: 0x8a9096, transparent: true, opacity: 0.45, roughness: 0.6 }), OFF.x, 1.0, OFF.z + ZF + 24));
  bakeStatic(g);
  W.cockpitShop = cockpit(scene, COCKPIT_SHOP, Math.PI);
  const pl = (c, i, x, y, z, d2 = 10) => { const l = new THREE.PointLight(c, i, d2, 1.3); l.position.set(OFF.x + x, y, OFF.z + z); scene.add(l); W.lights.shop.push(l); return l; };
  [[-6, -4.5], [0, -4.5], [6, -4.5], [-6, 0], [0, 0], [6, 0], [-6, 4.5], [0, 4.5], [6, 4.5]].forEach(([x, z]) => pl(0xeaf2ff, 1.6, x, 5.4, z, 8));
}

// ---------- 3) Autobahn ----------
function buildHighway(scene, W) {
  const g = new THREE.Group(); scene.add(g); const L = 700;
  const grass = new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#5e8a3a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40000; i++) { const v = RR(); x.fillStyle = v < 0.33 ? 'rgba(30,60,10,0.18)' : v < 0.66 ? 'rgba(160,190,90,0.14)' : 'rgba(90,120,40,0.16)'; x.fillRect(RR() * w, RR() * h, 2, 3); } }), roughness: 0.95 });
  grass.map.repeat.set(60, 60); grass.map.wrapS = grass.map.wrapT = THREE.RepeatWrapping;
  g.add(mesh(new THREE.BoxGeometry(1400, 0.2, 1400), grass, HWO.x, -0.35, HWO.z));
  const asphTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#56595e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40000; i++) { x.fillStyle = RR() < 0.5 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.07)'; x.fillRect(RR() * w, RR() * h, 2, 2); } }); asphTex.wrapS = asphTex.wrapT = THREE.RepeatWrapping; asphTex.repeat.set(4, 200);
  const asph = new THREE.MeshStandardMaterial({ map: asphTex, roughness: 0.9 }); g.add(mesh(new THREE.BoxGeometry(24, 0.2, L * 2), asph, HWO.x, -0.1, HWO.z));
  const wl = M({ color: 0xf4f4f0, roughness: 0.6, emissive: 0x202020 });
  [-11, 11].forEach(x => g.add(mesh(new THREE.BoxGeometry(0.15, 0.02, L * 2), wl, HWO.x + x, 0.01, HWO.z)));       // Randlinien (rechts = Standstreifen-Linie bei 8)
  [8, -8, 0.8, -0.8].forEach(x => g.add(mesh(new THREE.BoxGeometry(0.15, 0.02, L * 2), wl, HWO.x + x, 0.01, HWO.z)));
  const dashes = []; for (let z = -L; z < L; z += 18) [4.4, -4.4].forEach(x => dashes.push(new THREE.BoxGeometry(0.15, 0.02, 6).translate(HWO.x + x, 0.012, HWO.z + z)));
  g.add(mesh(mg(dashes), wl));
  // Mittelleitwand (Beton) + Leitplanke rechts mit Pfosten
  g.add(mesh(new THREE.BoxGeometry(0.6, 0.9, L * 2), M({ color: 0xc8c8c4, roughness: 0.85 }), HWO.x, 0.45, HWO.z));
  const rail = M({ color: 0xc0c4ca, metalness: 0.75, roughness: 0.35 }); g.add(mesh(new THREE.BoxGeometry(0.08, 0.32, L * 2), rail, HWO.x + 11.8, 0.6, HWO.z));
  const posts = []; for (let z = -L; z < L; z += 2) posts.push(new THREE.BoxGeometry(0.1, 0.75, 0.1).translate(HWO.x + 11.95, 0.37, HWO.z + z)); g.add(mesh(mg(posts), rail));
  const refl = []; for (let z = -L; z < L; z += 50) refl.push(new THREE.BoxGeometry(0.12, 1.0, 0.12).translate(HWO.x + 12.6, 0.5, HWO.z + z)); g.add(mesh(mg(refl), M({ color: 0xf4f4f0 })));
  // Böschung rechts (steigt an), Lärmschutzwand links
  const slope = mesh(new THREE.BoxGeometry(30, 0.4, L * 2), grass, HWO.x + 12 + 15 * Math.cos(0.22), 15 * Math.sin(0.22) - 0.3, HWO.z); slope.rotation.z = 0.22; g.add(slope);
  g.add(mesh(new THREE.BoxGeometry(40, 0.4, L * 2), grass, HWO.x + 12 + 30 * Math.cos(0.22) + 20, 30 * Math.sin(0.22) - 0.15, HWO.z));
  const nb = M({ color: 0x6a7a6a, roughness: 0.8 }), nbG = new THREE.MeshPhysicalMaterial({ color: 0xcfe0e8, roughness: 0.1, transparent: true, opacity: 0.35 });
  g.add(mesh(new THREE.BoxGeometry(0.25, 4.2, L * 2), nb, HWO.x - 13.5, 2.1, HWO.z)); g.add(mesh(new THREE.BoxGeometry(0.3, 0.5, L * 2), M({ color: 0x8a9a8a }), HWO.x - 13.5, 4.35, HWO.z));
  const np = []; for (let z = -L; z < L; z += 4) np.push(new THREE.BoxGeometry(0.4, 4.6, 0.18).translate(HWO.x - 13.4, 2.3, HWO.z + z)); g.add(mesh(mg(np), M({ color: 0x3a4a3a, metalness: 0.4, roughness: 0.5 })));
  // Bäume auf Böschung und hinter der Wand
  const tr = rng(31), leafs = [M({ color: 0x3e7a2e, flatShading: true, roughness: 0.85 }), M({ color: 0x4f8a34, flatShading: true, roughness: 0.85 }), M({ color: 0x2e6a2a, flatShading: true, roughness: 0.85 })], trunk = M({ color: 0x5a3e2a });
  const tB = [[], [], []], tT = [];
  for (let i = 0; i < 700; i++) { const side = tr() < 0.6 ? 1 : -1; const x = side > 0 ? 18 + tr() * 50 : -16 - tr() * 60; const z = (tr() - 0.5) * L * 1.6; const y = side > 0 ? Math.min(x - 12, 30) * Math.tan(0.22) : 0; const s = 0.8 + tr() * 0.9;
    const k = i % 3; if (tr() < 0.5) tB[k].push(new THREE.ConeGeometry(1.6 * s, 4.5 * s, 7).translate(HWO.x + x, y + 3.2 * s, HWO.z + z)); else tB[k].push(new THREE.IcosahedronGeometry(2.0 * s, 0).translate(HWO.x + x, y + 3.4 * s, HWO.z + z));
    tT.push(new THREE.CylinderGeometry(0.15 * s, 0.22 * s, 2.2 * s, 6).translate(HWO.x + x, y + 1.1 * s, HWO.z + z)); }
  tB.forEach((l, k) => g.add(mesh(mg(l), leafs[k]))); g.add(mesh(mg(tT), trunk));
  // Hügel am Horizont
  const hill = M({ color: 0x6a8a4a, roughness: 0.95, flatShading: true }); const hr = rng(41);
  for (let i = 0; i < 26; i++) { const a = hr() * Math.PI * 2, d = 260 + hr() * 200; const h = mesh(new THREE.SphereGeometry(60 + hr() * 70, 12, 8), hill, HWO.x + Math.cos(a) * d, -40, HWO.z + Math.sin(a) * d); h.scale.y = 0.55 + hr() * 0.3; g.add(h); }
  // Brücke über die Autobahn
  const con = pbrW('concrete', 2.6, { color: 0xd6d8dc }); g.add(mesh(new THREE.BoxGeometry(60, 1.4, 9), con, HWO.x, 6.2, HWO.z - 150)); [-12.8, 12.8].forEach(x => g.add(mesh(new THREE.BoxGeometry(1.6, 6, 7), con, HWO.x + x, 3, HWO.z - 150)));
  g.add(mesh(new THREE.BoxGeometry(60, 1.0, 0.2), rail, HWO.x, 7.4, HWO.z - 145.6));
  // Schilderbrücke
  const sg = canvasTex(1024, 300, (x, w, h) => { x.fillStyle = '#1a5aa8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#fff'; x.font = 'bold 90px Poppins, sans-serif'; x.fillText('Stuttgart', 60, 130); x.font = 'bold 70px Poppins, sans-serif'; x.fillText('Ausfahrt 2 km', 60, 240); });
  g.add(mesh(new THREE.BoxGeometry(0.4, 7, 0.4), rail, HWO.x + 12.5, 3.5, HWO.z - 70)); g.add(mesh(new THREE.BoxGeometry(13, 0.3, 0.3), rail, HWO.x + 6.5, 6.9, HWO.z - 70)); const sgn = new THREE.Mesh(new THREE.PlaneGeometry(7, 2.05), M({ map: sg })); sgn.position.set(HWO.x + 5, 5.8, HWO.z - 69.75); g.add(sgn);
  bakeStatic(g);
  // Omas Auto auf dem Standstreifen (Motorhaube offen), Warndreieck
  const oc = car(0x5a8a5a, { hoodOpen: true, plate: 'S-OM 1951' }); oc.position.copy(OMA_CAR); oc.rotation.y = Math.PI; scene.add(oc); W.omaCar = oc;
  const tri = new THREE.Group(); tri.position.copy(H(9.6, 0, 11)); tri.rotation.y = Math.PI; scene.add(tri);
  const ts = new THREE.Shape(); ts.moveTo(-0.36, 0); ts.lineTo(0.36, 0); ts.lineTo(0, 0.62); ts.lineTo(-0.36, 0); const hole = new THREE.Path(); hole.moveTo(-0.2, 0.09); hole.lineTo(0.2, 0.09); hole.lineTo(0, 0.44); hole.lineTo(-0.2, 0.09); ts.holes.push(hole);
  const tm = mesh(new THREE.ExtrudeGeometry(ts, { depth: 0.03, bevelEnabled: false }), M({ color: 0xe8202a, emissive: 0x501010, roughness: 0.4 }), 0, 0.12, 0); tm.rotation.x = -0.25; tri.add(tm); tri.add(mesh(new THREE.BoxGeometry(0.5, 0.03, 0.3), MAT.black, 0, 0.015, 0.05));
  // Rauch aus dem Motorraum (Sprites, animiert)
  const smokeTex = canvasTex(128, 128, (x, w, h) => { const gr = x.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(235,235,235,0.9)'); gr.addColorStop(1, 'rgba(235,235,235,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
  W.smoke = []; for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, color: 0xd8d8d8 })); scene.add(s); W.smoke.push(s); }
  W.traffic = [0xd8d8dc, 0x2a2c34, 0x8a1a22, 0x3a5a8a, 0xe8e8e8, 0x5a5e66, 0x1a3a5a, 0xe8a020].map((c, i) => { const t = car(c, { plate: 'B-' + (100 + i) }); scene.add(t); return t; });
  const city = buildCity(scene, { origin: HWO.clone().add(V(0, 0, -280)), dir: Math.PI, spread: 0.6, rMin: 20, rMax: 420, groundY: -40, seed: 13, horizon: 0xdfe6ee }); W.cityHw = city;
}
export function setTraffic(t) { WREF.traffic.forEach((c, i) => { const lane = [2.6, 6.3, -2.6, -6.3][i % 4]; const dir = lane > 0 ? -1 : 1; const sp = 26 + (i * 7) % 11; let z = ((i * 97 + sp * t * dir) % 600 + 900) % 600 - 300;
  c.position.set(HWO.x + lane, 0, HWO.z + z); c.rotation.y = dir > 0 ? 0 : Math.PI; }); }
export function setSmoke(t, on = true) { WREF.smoke.forEach((s, i) => { const ph = ((t * 0.55 + i / WREF.smoke.length) % 1); s.visible = on; const p = OMA_CAR.clone().add(V((Math.sin(i * 3.1) * 0.3), 1.2 + ph * 2.6, -1.45 + ph * 0.6));
  s.position.copy(p); const sc = 0.5 + ph * 1.8; s.scale.set(sc, sc, 1); s.material.opacity = (1 - ph) * 0.55 * Math.min(1, ph * 6); }); }
export function setBlink(t, on = true) { const k = on && (t % 0.8) < 0.4 ? 3.5 : 0; if (WREF.omaCar) WREF.omaCar.userData.blinkMat.emissiveIntensity = k; }
let WREF;
export function buildPlaces(scene) {
  mats(); RB = RoundedBoxGeometry; const W = { lights: { show: [], shop: [], hw: [] }, scene }; WREF = W;
  buildShowroom(scene, W); buildShop(scene, W); buildHighway(scene, W);
  W.cockpitShow = cockpit(scene, COCKPIT_SHOW, Math.PI * 0.75);
  W.cityShow = buildCity(scene, { origin: V(0, 0, 0), dir: Math.PI / 4, spread: 1.5, rMin: 44, rMax: 520, groundY: -0.15, seed: 5, horizon: 0xe8eef4 });
  W.cityShowB = buildCity(scene, { origin: V(0, 0, 0), dir: -Math.PI * 0.75, spread: 1.0, rMin: 36, rMax: 420, groundY: -0.15, seed: 6, horizon: 0xe8eef4 });
  W.cityShop = buildCity(scene, { origin: OFF.clone(), dir: 0, spread: 1.6, rMin: 40, rMax: 480, groundY: -0.15, seed: 9, horizon: 0xe8eef4 });
  W.cityShopB = buildCity(scene, { origin: OFF.clone(), dir: Math.PI, spread: 1.6, rMin: 30, rMax: 420, groundY: -0.15, seed: 10, horizon: 0xe8eef4 });
  W.makeShafts = (modes) => {
    W.shaftsShow = new THREE.Group(); scene.add(W.shaftsShow); const sd = V(...modes.show.keyDir).normalize();
    W.showWindows.forEach(w => W.shaftsShow.add(shaft(w.c, w.u, w.v, sd, 12, 0xffe0b8, 0.012)));
    dust(W.shaftsShow, [-10, 0.3, -6, 10, 4.5, 8], 160, 3);
  };
  const make = (spec, scale = 1) => { const a = createAvatar(spec); a.rotation.order = 'YXZ'; a.scale.setScalar(scale); scene.add(a); if (spec.glasses) a.userData.head.add(glasses()); a.visible = false; return a; };
  W.ich = make(CAST.ich); W.ralf = make(CAST.ralf); W.oma = make(CAST.oma); W.vater = make(CAST.vater); W.mutter = make(CAST.mutter); W.kind = make(CAST.kind, 0.66);
  W.rep = make(CAST.reporterin); W.foto = make(CAST.fotograf);
  W.guests = [...Array(18)].map((_, i) => make({ ...guestSpec(i + 1), lod: 0.5 }));
  W.cols = [...Array(3)].map((_, i) => make(colleagueSpec(i + 1)));
  W.all = [W.ich, W.ralf, W.oma, W.vater, W.mutter, W.kind, W.rep, W.foto, ...W.guests, ...W.cols];
  return W;
}
