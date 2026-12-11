// Orte „Die Fernbedienung“: Festsaal (Jahresfeier, um 0,0,0) und Architekturbüro (um OFF = 300,0,0)
// Flimmerfrei bauen: nichts bündig, Auflagen >= 2–3 cm vor/über ihrer Fläche.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M, mesh, rng, pbrW } from './assets.js';
import { buildCity } from './city.js';
import { createAvatar } from './avatar.js';
import { CAST, guestSpec, colleagueSpec } from './cast.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const OFF = V(-800, 0, 0);
export const O = (x, y, z) => V(OFF.x + x, y, OFF.z + z);
export const STAGE_Y = 0.8;
export const LECTERN = V(-2.2, STAGE_Y, -10.4);
export const TECH = V(-9.3, 0, -7.6);           // Technik-Tisch (Mitte Tischplatte am Boden)
export const MY_DESK = O(-3.2, 0, -3.6);        // Jonas' Platz (Stuhl-Position)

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

function buildHall(scene, W) {
  const g = new THREE.Group(); scene.add(g); const m = MAT;
  const XW = 11, ZB = -14, ZF = 12, HH = 7, ZM = (ZF + ZB) / 2, ZL = ZF - ZB;
  // Boden: Parkett + roter Teppich-Läufer im Mittelgang
  g.add(mesh(new THREE.BoxGeometry(2 * XW + 0.8, 0.2, ZL + 0.8), m.parquet, 0, -0.1, ZM));
  const run = mesh(new THREE.BoxGeometry(2.2, 0.03, 20.5), m.runner, 0, 0.015, 2.0); g.add(run);
  // Westwand (−x): Pilaster, Wandleuchten, Projektfotos
  g.add(mesh(new THREE.BoxGeometry(0.4, HH, ZL), m.wallHall, -XW - 0.2, HH / 2, ZM));
  for (let z = ZB + 2; z < ZF - 1; z += 4.4) { g.add(mesh(new THREE.BoxGeometry(0.22, HH - 0.6, 0.6), m.pilaster, -XW + 0.11, (HH - 0.6) / 2, z)); g.add(mesh(new THREE.BoxGeometry(0.34, 0.3, 0.76), m.pilaster, -XW + 0.17, HH - 0.75, z)); g.add(mesh(new THREE.BoxGeometry(0.3, 0.25, 0.7), m.pilaster, -XW + 0.15, 0.125, z)); }
  for (let z = ZB + 4.2, k = 0; z < ZF - 2; z += 4.4, k++) {
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshStandardMaterial({ map: projectPhoto(k), roughness: 0.5 })); ph.position.set(-XW + 0.06, 2.6, z); ph.rotation.y = Math.PI / 2; g.add(ph);
    g.add(mesh(new THREE.BoxGeometry(0.05, 1.36, 1.76), m.gold, -XW + 0.025, 2.6, z));
    [-0.55, 0.55].forEach(dz => { g.add(mesh(new THREE.BoxGeometry(0.08, 0.22, 0.12), m.gold, -XW + 0.04, 4.1, z + dz)); const sh = mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.22, 16, 1, true), m.shade, -XW + 0.2, 4.32, z + dz); sh.castShadow = false; g.add(sh); g.add(mesh(new THREE.SphereGeometry(0.05, 10, 8), m.bulb, -XW + 0.2, 4.28, z + dz)); });
  }
  // Ostwand (+x): 4 hohe Fenster (echte Öffnungen), Rahmen, Sprossen, Vorhänge
  const WZ = [-8.4, -3.6, 1.2, 6.0], WW = 2.6, WY0 = 0.7, WY1 = 5.9;
  const eastX = XW + 0.2; let zc = ZB;
  const piers = []; WZ.forEach(z => { piers.push([zc, z - WW / 2]); zc = z + WW / 2; }); piers.push([zc, ZF]);
  piers.forEach(([a, b]) => g.add(mesh(new THREE.BoxGeometry(0.4, HH, b - a), m.wallHall, eastX, HH / 2, (a + b) / 2)));
  WZ.forEach(z => { g.add(mesh(new THREE.BoxGeometry(0.4, WY0, WW), m.wallHall, eastX, WY0 / 2, z)); g.add(mesh(new THREE.BoxGeometry(0.4, HH - WY1, WW), m.wallHall, eastX, (HH + WY1) / 2, z));
    g.add(mesh(new THREE.BoxGeometry(0.5, 0.08, WW + 0.2), m.white, XW + 0.05, WY0 + 0.04, z));                                     // Fensterbank
    [[0, WY1 - 0.06, WW + 0.1, 0.12], [0, WY0 + 0.1, WW + 0.1, 0.12], [0, 4.6, WW, 0.08]].forEach(([dz, y, w, h]) => g.add(mesh(new THREE.BoxGeometry(0.14, h, w), m.frameW, XW + 0.22, y, z + dz)));
    [-WW / 2 + 0.05, 0, WW / 2 - 0.05].forEach(dz => g.add(mesh(new THREE.BoxGeometry(0.14, WY1 - WY0, dz === 0 ? 0.07 : 0.12), m.frameW, XW + 0.22, (WY0 + WY1) / 2, z + dz)));
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(WW, WY1 - WY0), m.glassWin); gl.position.set(XW + 0.3, (WY0 + WY1) / 2, z); gl.rotation.y = -Math.PI / 2; g.add(gl);
    [-1, 1].forEach(sd => { for (let k = 0; k < 3; k++) { const cz = z + sd * (WW / 2 + 0.25 + k * 0.12); const c1 = mesh(new THREE.CylinderGeometry(0.1, 0.17, 3.4, 10), k % 2 ? m.velvet : m.velvetD, XW - 0.2 - k * 0.04, 5.0, cz); g.add(c1); const c2 = mesh(new THREE.CylinderGeometry(0.2, 0.1, 3.3, 10), k % 2 ? m.velvet : m.velvetD, XW - 0.2 - k * 0.04, 1.65, cz); g.add(c2); }
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 16), m.gold); tie.position.set(XW - 0.24, 3.3, z + sd * (WW / 2 + 0.37)); tie.rotation.x = Math.PI / 2; g.add(tie); });
    g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, WW + 1.6, 10).rotateX(Math.PI / 2), m.gold, XW - 0.2, HH - 0.6, z));
  });
  W.hallWindows = WZ.map(z => ({ c: V(XW + 0.3, (WY0 + WY1) / 2, z), u: V(0, 0, WW / 2 - 0.08), v: V(0, (WY1 - WY0) / 2 - 0.1, 0) }));
  // Vorder- und Rückwand
  g.add(mesh(new THREE.BoxGeometry(2 * XW + 0.8, HH, 0.4), m.wallHall, 0, HH / 2, ZB - 0.2)); g.add(mesh(new THREE.BoxGeometry(2 * XW + 0.8, HH, 0.4), m.wallHall, 0, HH / 2, ZF + 0.2));
  // Holzvertäfelung (Kassettenfelder) und Stuckleisten an West- und Vorderwand
  const wains = (axis, from, to, fixed) => { for (let t = from; t < to - 0.9; t += 1.3) { const c = t + 0.65; if (axis === 'z') { g.add(mesh(new THREE.BoxGeometry(0.05, 1.05, 1.26), m.panel, fixed, 0.6, c)); g.add(mesh(new THREE.BoxGeometry(0.04, 0.7, 0.9), m.panelL, fixed + 0.04, 0.6, c)); } else { g.add(mesh(new THREE.BoxGeometry(1.26, 1.05, 0.05), m.panel, c, 0.6, fixed)); g.add(mesh(new THREE.BoxGeometry(0.9, 0.7, 0.04), m.panelL, c, 0.6, fixed - 0.04)); } } };
  wains('z', ZB + 4.9, ZF, -XW + 0.025); wains('x', -XW, XW, ZF - 0.025);
  g.add(mesh(new THREE.BoxGeometry(0.1, 0.1, ZL), m.gold, -XW + 0.05, 1.18, ZM)); g.add(mesh(new THREE.BoxGeometry(2 * XW, 0.1, 0.1), m.gold, 0, 1.18, ZF - 0.05));
  [[-XW + 0.12, ZM, 0.25, ZL], [XW - 0.12, ZM, 0.25, ZL]].forEach(([x, z, w, d]) => g.add(mesh(new THREE.BoxGeometry(w, 0.3, d), m.white, x, HH - 0.15, z)));
  g.add(mesh(new THREE.BoxGeometry(2 * XW, 0.3, 0.25), m.white, 0, HH - 0.15, ZF - 0.12)); g.add(mesh(new THREE.BoxGeometry(2 * XW, 0.3, 0.25), m.white, 0, HH - 0.15, ZB + 0.12));
  // Kassettendecke mit Einbauspots
  g.add(mesh(new THREE.BoxGeometry(2 * XW + 0.8, 0.3, ZL + 0.8), m.white, 0, HH + 0.15, ZM));
  for (let x = -XW + 2.2; x < XW; x += 4.4) g.add(mesh(new THREE.BoxGeometry(0.35, 0.35, ZL), m.ceilBeam, x, HH - 0.175, ZM));
  for (let z = ZB + 2; z < ZF; z += 4) g.add(mesh(new THREE.BoxGeometry(2 * XW, 0.34, 0.35), m.ceilBeam, 0, HH - 0.17, z));
  for (let x = -XW + 4.4; x < XW - 1; x += 4.4) for (let z = ZB + 4; z < ZF - 1; z += 4) { const d = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 14), m.bulb, x - 2.2 + 2.2, HH - 0.005, z - 2 + 2); d.castShadow = false; g.add(d); }
  // Bühne mit Kante, LED-Leiste, Treppe
  const SZ = ZB + 2.5; g.add(mesh(new THREE.BoxGeometry(15, STAGE_Y, 5.0), m.stage, 0, STAGE_Y / 2, SZ));
  g.add(mesh(new THREE.BoxGeometry(15.04, STAGE_Y - 0.06, 0.05), m.black, 0, STAGE_Y / 2 - 0.02, SZ + 2.52)); g.add(mesh(new THREE.BoxGeometry(15.04, 0.05, 0.06), m.gold, 0, STAGE_Y - 0.03, SZ + 2.53));
  const led = mesh(new THREE.BoxGeometry(14.8, 0.03, 0.03), m.ledWarm, 0, 0.08, SZ + 2.56); led.castShadow = false; g.add(led);
  for (let k = 0; k < 3; k++) g.add(mesh(new THREE.BoxGeometry(1.6, STAGE_Y * (k + 1) / 4, 0.32), m.stage, -6.4, STAGE_Y * (k + 1) / 8, SZ + 2.66 + (2 - k) * 0.32));
  // Leinwand
  g.add(mesh(new THREE.BoxGeometry(8.5, 4.95, 0.1), m.black, 0, 4.15, ZB + 0.08));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 4.61), emis(screenTex(), 0.8)); scr.position.set(0, 4.15, ZB + 0.16); g.add(scr); W.hallScreen = scr;
  // Portal-Vorhänge + Schriftzug oben
  [-1, 1].forEach(sd => { for (let k = 0; k < 9; k++) g.add(mesh(new THREE.CylinderGeometry(0.16, 0.19, HH - 0.5, 10), k % 2 ? m.velvet : m.velvetD, sd * (5.0 + k * 0.28), (HH - 0.5) / 2, ZB + 0.55 + (k % 2) * 0.1)); });
  g.add(mesh(new THREE.BoxGeometry(16, 0.62, 0.2), m.velvetD, 0, HH - 0.55, ZB + 0.9));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 0.5), new THREE.MeshStandardMaterial({ map: textTex('25 JAHRE KRÄMER ARCHITEKTEN', { w: 2048, h: 160, color: '#f0c860', font: 'bold 104px Poppins, sans-serif' }), transparent: true, emissive: 0x8a6a20, emissiveIntensity: 0.25, roughness: 0.3, metalness: 0.6 }));
  sign.position.set(0, HH - 0.55, ZB + 1.02); g.add(sign);
  // Lautsprecher, Traverse mit Scheinwerfern und sichtbaren Lichtkegeln
  [-1, 1].forEach(sd => { g.add(mesh(new THREE.BoxGeometry(0.6, 1.4, 0.55), m.black, sd * 6.9, STAGE_Y + 0.7, SZ + 1.6)); [0.35, 0.95].forEach(y => g.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 18).rotateX(Math.PI / 2), m.dark, sd * 6.9, STAGE_Y + y + 0.05, SZ + 1.88))); });
  g.add(mesh(new THREE.BoxGeometry(13, 0.25, 0.25), m.truss, 0, HH - 1.1, -6.6)); [-6.5, 6.5].forEach(x => g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 6), m.steel, x, HH - 0.55, -6.6)));
  W.stageBeams = [];
  [-4.8, -2.4, 2.4, 4.8].forEach((x, i) => { const from = V(x, HH - 1.3, -6.6), to = i === 1 ? LECTERN.clone().add(V(0, 0.5, 0)) : V(x * 0.55, STAGE_Y, -11.0);
    const sp = mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.36, 12), m.black, from.x, from.y, from.z); sp.lookAt(to); sp.rotateX(Math.PI / 2); g.add(sp);
    const len = from.distanceTo(to); const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.75, len, 20, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { col: { value: new THREE.Color(0xffe2b0) } }, vertexShader: 'varying vec2 vu; void main(){ vu=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform vec3 col; varying vec2 vu; void main(){ float a=0.06*pow(vu.y,1.4)*(0.6+0.4*sin(vu.x*6.283*3.)); gl_FragColor=vec4(col*a,1.); }' }));
    cone.position.copy(from).lerp(to, 0.5); cone.lookAt(to); cone.rotateX(-Math.PI / 2); cone.userData.dynamic = true; g.add(cone); W.stageBeams.push(cone); });
  // Rednerpult
  const lp = new THREE.Group(); lp.position.copy(LECTERN); g.add(lp);
  lp.add(mesh(new THREE.BoxGeometry(0.8, 1.1, 0.55), m.stage, 0, 0.55, 0)); lp.add(mesh(new THREE.BoxGeometry(0.92, 0.06, 0.66), m.gold, 0, 1.13, -0.02)); lp.add(mesh(new THREE.BoxGeometry(0.84, 0.08, 0.6), m.black, 0, 0.04, 0));
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.3), new THREE.MeshStandardMaterial({ map: textTex('KRÄMER', { w: 512, h: 220, bg: '#6e1a28', color: '#f0c860', font: 'bold 120px Poppins, sans-serif' }), roughness: 0.5 })); logo.position.set(0, 0.72, 0.285); lp.add(logo);
  lp.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.45, 6), m.black, -0.18, 1.35, 0.15)); lp.add(mesh(new THREE.SphereGeometry(0.035, 10, 8), m.black, -0.18, 1.58, 0.2));
  [-4.5, 4.5].forEach(x => { g.add(mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.5, 14), m.gold, x, STAGE_Y + 0.25, SZ + 2.0)); for (let i = 0; i < 16; i++) g.add(mesh(new THREE.IcosahedronGeometry(0.1, 1), [m.rose, m.white, m.blush, m.leaf][i % 4], x + Math.cos(i * 2.4) * 0.22, STAGE_Y + 0.62 + (i % 4) * 0.07, SZ + 2.0 + Math.sin(i * 2.4) * 0.22)); });
  // Beamer an der Decke
  g.add(mesh(new THREE.BoxGeometry(0.06, 0.6, 0.06), m.black, 0, HH - 0.3, -1.6)); g.add(mesh(new THREE.BoxGeometry(0.55, 0.22, 0.5), m.white, 0, HH - 0.7, -1.6)); g.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 14).rotateX(Math.PI / 2), m.black, 0, HH - 0.7, -1.87));
  // Kronleuchter
  [[-5.5, -2.5], [5.5, -2.5], [-5.5, 5.5], [5.5, 5.5]].forEach(([x, z]) => chandelier(g, x, HH - 1.4, z));
  // Tische + Stühle
  W.tables = []; W.seats = [];
  const tpos = []; [-7.4, -3.4, 3.4, 7.4].forEach(x => [-4.4, -0.2, 4.0, 8.2].forEach(z => tpos.push([x, z])));
  tpos.forEach(([x, z], ti) => { banquetTable(g, x, z, ti + 3); W.tables.push(V(x, 0, z));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.26; const cx = x + Math.sin(a) * 1.3, cz = z + Math.cos(a) * 1.3; const ry = a + Math.PI; chiavari(g, cx, cz, ry); W.seats.push({ p: V(cx, 0, cz), ry, table: V(x, 0, z), back: Math.cos(a) }); } });
  // Technik-Tisch (schwarz bespannt) mit Laptop, Mischpult
  g.add(mesh(new THREE.BoxGeometry(1.6, 0.76, 0.75), m.black, TECH.x, 0.38, TECH.z)); g.add(mesh(new THREE.BoxGeometry(1.64, 0.03, 0.79), m.dark, TECH.x, 0.775, TECH.z));
  const lap = new THREE.Group(); lap.position.set(TECH.x + 0.1, 0.79, TECH.z - 0.02); lap.rotation.y = -0.35; g.add(lap); W.laptop = lap;
  lap.add(mesh(new THREE.BoxGeometry(0.38, 0.018, 0.26), m.alu, 0, 0.009, 0));
  const lid = new THREE.Group(); lid.position.set(0, 0.018, -0.13); lid.rotation.x = -0.32; lap.add(lid); lid.add(mesh(new THREE.BoxGeometry(0.38, 0.25, 0.012), m.alu, 0, 0.125, 0));
  const ls = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.22), emis(laptopTex(), 0.9)); ls.position.set(0, 0.125, 0.0075); lid.add(ls);
  g.add(mesh(new THREE.BoxGeometry(0.34, 0.06, 0.24), m.dark, TECH.x - 0.5, 0.82, TECH.z + 0.08));
  for (let i = 0; i < 8; i++) g.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.02, 8), [m.ledR, m.ledG, m.ledY][i % 3], TECH.x - 0.64 + i * 0.04, 0.86, TECH.z + 0.04));
  // Bar an der Vorderwand mit beleuchtetem Flaschenregal
  g.add(mesh(new THREE.BoxGeometry(6, 1.1, 0.7), m.stage, 0, 0.55, ZF - 1.6)); g.add(mesh(new THREE.BoxGeometry(6.1, 0.06, 0.8), m.marbleTop, 0, 1.13, ZF - 1.6));
  const barLed = mesh(new THREE.BoxGeometry(5.9, 0.03, 0.03), m.ledWarm, 0, 0.06, ZF - 1.22); barLed.castShadow = false; g.add(barLed);
  [1.6, 2.2, 2.8].forEach(y => { g.add(mesh(new THREE.BoxGeometry(5, 0.05, 0.3), m.glassShelf, 0, y, ZF - 0.2)); for (let i = 0; i < 22; i++) { const bm = [m.bottle, m.bottleA, m.bottleC][i % 3]; g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 10), bm, -2.3 + i * 0.22, y + 0.145, ZF - 0.2)); g.add(mesh(new THREE.CylinderGeometry(0.012, 0.03, 0.07, 10), bm, -2.3 + i * 0.22, y + 0.3, ZF - 0.2)); } });
  const backGlow = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.8), new THREE.MeshBasicMaterial({ color: 0xffc070 })); backGlow.position.set(0, 2.3, ZF - 0.02); backGlow.rotation.y = Math.PI; g.add(backGlow);
  // Pflanzen in Ecken
  [[-10.2, -12.6], [-10.2, 11.0], [10.2, 11.0], [10.2, -12.6]].forEach(([x, z], i) => plant(g, x, z, 1.7, 0, i + 2));
  bakeStatic(g);
  // Lichter (nur im Saal sichtbar)
  W.hallLights = [];
  const pl = (c, i, x, y, z, d = 14) => { const l = new THREE.PointLight(c, i, d, 1.5); l.position.set(x, y, z); scene.add(l); W.hallLights.push(l); return l; };
  pl(0xffc890, 4, -5.5, 5.0, -2.5); pl(0xffc890, 4, 5.5, 5.0, -2.5); pl(0xffc890, 3.5, -5.5, 5.0, 5.5); pl(0xffc890, 3, 5.5, 5.0, 5.5);
  pl(0xffb070, 5, -10.0, 4.0, -2); pl(0xffb070, 5, -10.0, 4.0, 6.5); pl(0xffc890, 4, 0, 5.5, -12.0, 12); pl(0xffd0a0, 6, -5, 5.8, 10.5, 12); pl(0xffd0a0, 6, 5, 5.8, 10.5, 12); pl(0xffb060, 4, 0, 2.2, ZF - 1.0, 7);
  const spot = new THREE.SpotLight(0xffeccc, 24, 22, 0.3, 0.5, 1.3); spot.position.set(-2.4, HH - 1.3, -6.6); spot.target.position.copy(LECTERN).add(V(0, 1.2, 0)); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -0.0004; spot.shadow.normalBias = 0.02; scene.add(spot, spot.target); W.hallLights.push(spot);
  const tspot = new THREE.SpotLight(0xffd8a8, 45, 14, 0.42, 0.6, 1.3); tspot.position.set(TECH.x + 3.2, HH - 1.6, TECH.z - 0.5); tspot.target.position.copy(TECH).add(V(0, 1.1, 0.5)); tspot.castShadow = true; tspot.shadow.mapSize.set(2048, 2048); tspot.shadow.bias = -0.0004; tspot.shadow.normalBias = 0.02; scene.add(tspot, tspot.target); W.hallLights.push(tspot);
  const scrL = new THREE.PointLight(0xdfe8ff, 4, 10, 1.5); scrL.position.set(0, 3.5, ZB + 2.6); scene.add(scrL); W.hallLights.push(scrL);
  return g;
}

// ---------- Architekturbüro (hoch oben, Glasfront nach −z mit Skyline) ----------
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

function buildOffice(scene, W) {
  const g = new THREE.Group(); g.position.copy(OFF); scene.add(g); const m = MAT;
  const XW = 9, ZB = -7, ZF = 7, HH = 3.6;
  g.add(mesh(new THREE.BoxGeometry(2 * XW + 0.8, 0.2, ZF - ZB + 0.8), m.oakFloor, 0, -0.1, 0));
  const rug = mesh(new THREE.BoxGeometry(3.4, 0.02, 2.4), m.rug, -6.2, 0.01, 4.8); g.add(rug);
  // Wände: Westen Ziegel mit Regalen, Osten Putz, Norden (Tür, Küche)
  g.add(mesh(new THREE.BoxGeometry(0.4, HH, ZF - ZB + 0.8), m.brick, -XW - 0.2, HH / 2, 0)); g.add(mesh(new THREE.BoxGeometry(0.4, HH, ZF - ZB + 0.8), m.wallOffice, XW + 0.2, HH / 2, 0));
  g.add(mesh(new THREE.BoxGeometry(2 * XW + 0.8, HH, 0.4), m.wallOffice, 0, HH / 2, ZF + 0.2));
  // Sichtbetondecke mit Unterzügen
  g.add(mesh(new THREE.BoxGeometry(2 * XW + 0.8, 0.3, ZF - ZB + 0.8), m.concreteC, 0, HH + 0.15, 0));
  [-4.5, 0, 4.5].forEach(x => g.add(mesh(new THREE.BoxGeometry(0.45, 0.4, ZF - ZB), m.concreteC, x, HH - 0.2, 0)));
  // Glasfront (−z): Brüstung, schwarze Stahlprofile, Glas – Sonne fällt hindurch
  g.add(mesh(new THREE.BoxGeometry(2 * XW + 0.8, 0.15, 0.4), m.concrete, 0, 0.075, ZB - 0.2)); g.add(mesh(new THREE.BoxGeometry(2 * XW + 0.8, 0.3, 0.4), m.concreteC, 0, HH - 0.15, ZB - 0.2));
  for (let x = -XW; x <= XW + 0.01; x += 1.5) g.add(mesh(new THREE.BoxGeometry(0.07, HH - 0.45, 0.16), m.frame, x, 0.15 + (HH - 0.45) / 2, ZB - 0.1));
  g.add(mesh(new THREE.BoxGeometry(2 * XW, 0.06, 0.16), m.frame, 0, 2.75, ZB - 0.1)); g.add(mesh(new THREE.BoxGeometry(2 * XW, 0.06, 0.16), m.frame, 0, 0.18, ZB - 0.1));
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(2 * XW, HH - 0.45), m.glassWin); gl.position.set(0, 0.15 + (HH - 0.45) / 2, ZB - 0.2); g.add(gl);
  W.officeWindows = []; for (let x = -XW + 1.5; x < XW; x += 3) W.officeWindows.push({ c: O(x, 1.45, ZB - 0.15), u: V(1.45, 0, 0), v: V(0, 1.25, 0) });
  // Ziegelwand-Regale mit Modellen, Ordnern, Büchern, Planrollen
  for (let k = 0; k < 3; k++) { const sz = -4.2 + k * 2.4; const sx = -XW + 0.22; g.add(mesh(new THREE.BoxGeometry(0.4, 0.04, 2.2), m.wood, sx, 0.02, sz));
    [0.45, 1.05, 1.65, 2.25].forEach((y, ri) => { g.add(mesh(new THREE.BoxGeometry(0.42, 0.04, 2.2), m.wood, sx, y, sz));
      if ((ri + k) % 3 === 2) { const md = rathausModel(0.45); md.position.set(sx, y + 0.03, sz - 0.3); g.add(md); const m2 = rathausModel(0.35); m2.position.set(sx, y + 0.03, sz + 0.6); m2.rotation.y = 1; g.add(m2); }
      else for (let i = 0; i < 12; i++) { const h = 0.3 + ((i * 7 + ri) % 4) * 0.04; g.add(mesh(new THREE.BoxGeometry(0.26, h, 0.07), [m.binderB, m.binderY, m.binderR, m.dark, m.white][(i + ri + k) % 5], sx + 0.02, y + 0.02 + h / 2, sz - 0.95 + i * 0.16)); } });
    [-1.1, 1.1].forEach(dz => g.add(mesh(new THREE.BoxGeometry(0.42, 2.3, 0.04), m.wood, sx, 1.15, sz + dz))); }
  for (let i = 0; i < 7; i++) { const pr = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9 + (i % 3) * 0.15, 10), m.paperRoll, -XW + 0.4 + (i % 3) * 0.08, 0.5, 2.6 + i * 0.09); pr.rotation.z = 0.12 * (i % 2 ? 1 : -1); g.add(pr); }
  g.add(mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.5, 16, 1, true), m.black, -XW + 0.45, 0.25, 2.85));
  // Pinnwand mit Skizzen an der Ostwand
  g.add(mesh(new THREE.BoxGeometry(0.04, 1.2, 2.6), m.cork, XW - 0.02, 1.7, 2.8));
  for (let i = 0; i < 9; i++) { const sk = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.36), new THREE.MeshStandardMaterial({ map: canvasTex(256, 184, (x, w, h) => { x.fillStyle = '#f8f6f0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a3a5a'; x.lineWidth = 2; drawRathaus(x, w / 2, h / 2 + 20, 0.28, '#2a3a5a', '#f8f6f0', '#f8f6f0'); }), roughness: 0.8 }));
    sk.position.set(XW - 0.05, 1.35 + (i % 3) * 0.38, 1.85 + Math.floor(i / 3) * 0.9 + (i % 2) * 0.05); sk.rotation.y = -Math.PI / 2; sk.rotation.z = (i % 3 - 1) * 0.04; g.add(sk); }
  // Jonas' Arbeitsplatz am Fenster (er sitzt mit dem Rücken zur Glasfront, Blick +z)
  const dx = MY_DESK.x - OFF.x, dz = MY_DESK.z - OFF.z;
  g.add(mesh(new THREE.BoxGeometry(2.0, 0.045, 0.85), m.deskTop, dx, 0.74, dz + 0.75)); [-0.94, 0.94].forEach(sx => { g.add(mesh(new THREE.BoxGeometry(0.05, 0.72, 0.7), m.frame, dx + sx, 0.36, dz + 0.75)); });
  W.myScreen = monitor(g, dx - 0.15, 0.765, dz + 1.0, Math.PI - 0.08, planTex(false)); monitor(g, dx + 0.6, 0.765, dz + 0.98, Math.PI + 0.32);
  { const r = rng(5); deskItems(g, dx - 0.05, dz + 0.55, r, false); }
  g.add(mesh(new THREE.BoxGeometry(0.34, 0.012, 0.24), m.dark, dx + 0.5, 0.768, dz + 0.55));
  officeChair(g, dx, dz - 0.05, 0);
  { const lx = dx - 0.82, lz = dz + 0.95; g.add(mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.03, 14), m.dark, lx, 0.775, lz)); const a1 = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 6), m.dark, lx, 0.99, lz - 0.05); a1.rotation.x = -0.25; g.add(a1);
    const a2 = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 6), m.dark, lx + 0.05, 1.28, lz - 0.25); a2.rotation.x = 1.0; a2.rotation.z = 0.3; g.add(a2);
    const shade = mesh(new THREE.ConeGeometry(0.1, 0.16, 16, 1, true), M({ color: 0x1d7fa3, side: THREE.DoubleSide, roughness: 0.4 }), lx + 0.15, 1.3, lz - 0.45); shade.rotation.x = 0.4; g.add(shade);
    const bl = mesh(new THREE.SphereGeometry(0.04, 10, 8), M({ color: 0xfff4d8, emissive: 0xffe8b0, emissiveIntensity: 3 }), lx + 0.15, 1.24, lz - 0.47); bl.userData.dynamic = true; g.add(bl);
    W.deskLamp = new THREE.PointLight(0xffd08a, 0, 6, 1.5); W.deskLamp.position.set(OFF.x + lx + 0.15, 1.18, OFF.z + lz - 0.5); scene.add(W.deskLamp); }
  // Beistelltisch mit Rathaus-Modell
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.04, 0.8), m.deskTop, dx - 1.9, 0.74, dz + 0.4)); [-1, 1].forEach(sd => g.add(mesh(new THREE.BoxGeometry(0.04, 0.72, 0.7), m.frame, dx - 1.9 + sd * 0.55, 0.36, dz + 0.4)));
  const mdl = rathausModel(1); mdl.position.set(dx - 1.9, 0.765, dz + 0.4); mdl.rotation.y = 0.5; g.add(mdl);
  g.add(mesh(new THREE.BoxGeometry(0.4, 0.005, 0.3), m.cutMat, dx - 1.55, 0.763, dz + 0.65));
  // Kollegen-Tische (zwei Reihen) mit Hängeleuchten
  W.colDesks = [];
  [[-5.6, 2.6], [-1.6, 2.6], [2.4, 2.6], [-5.6, 5.2], [-1.6, 5.2], [2.4, 5.2]].forEach(([x, z], i) => { const r = rng(i + 21);
    g.add(mesh(new THREE.BoxGeometry(1.8, 0.045, 0.85), m.deskTop, x, 0.74, z)); [-0.84, 0.84].forEach(sx => g.add(mesh(new THREE.BoxGeometry(0.05, 0.72, 0.7), m.frame, x + sx, 0.36, z)));
    monitor(g, x - 0.1, 0.765, z + 0.25, Math.PI, null); if (i % 2) monitor(g, x + 0.62, 0.765, z + 0.22, Math.PI + 0.3, null);
    deskItems(g, x, z - 0.15, r, i % 2 === 0); officeChair(g, x, z - 0.8, 0); pendant(g, x, z, HH); W.colDesks.push(O(x, 0, z - 0.8)); });
  pendant(g, dx, dz + 0.75, HH);
  // Lounge-Ecke: Sofa, Couchtisch
  g.add(mesh(new THREE.BoxGeometry(2.2, 0.42, 0.85), m.sofa, -6.3, 0.21, 6.0)); g.add(mesh(new THREE.BoxGeometry(2.2, 0.5, 0.22), m.sofa, -6.3, 0.62, 6.35)); [-1, 1].forEach(sd => g.add(mesh(new THREE.BoxGeometry(0.22, 0.6, 0.85), m.sofa, -6.3 + sd * 1.1, 0.3, 6.0)));
  g.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 24), m.deskTop, -6.3, 0.42, 4.6)); g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 8), m.frame, -6.3, 0.2, 4.6));
  // Glas-Besprechungsraum rechts hinten: x 4.6..9, z -7..-1.6
  const mx0 = 4.6, mz1 = -1.6;
  const gpanel = (w, x, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, HH - 0.1), m.glass); p.position.set(x, (HH - 0.1) / 2, z); p.rotation.y = ry; g.add(p); };
  gpanel(5.4, mx0, -4.3, Math.PI / 2); gpanel(4.4, 6.8, mz1, 0);
  [-7, -5.2, -3.4, mz1].forEach(z => g.add(mesh(new THREE.BoxGeometry(0.06, HH, 0.06), m.frame, mx0, HH / 2, z))); [mx0, 6.0, 7.5, 9].forEach(x => g.add(mesh(new THREE.BoxGeometry(0.06, HH, 0.06), m.frame, x, HH / 2, mz1)));
  g.add(mesh(new THREE.BoxGeometry(0.06, 0.06, 5.4), m.frame, mx0, HH - 0.04, -4.3)); g.add(mesh(new THREE.BoxGeometry(4.4, 0.06, 0.06), m.frame, 6.8, HH - 0.04, mz1));
  g.add(mesh(new THREE.BoxGeometry(0.02, 0.1, 5.3), m.frosted, mx0 + 0.03, 1.05, -4.3)); g.add(mesh(new THREE.BoxGeometry(4.3, 0.1, 0.02), m.frosted, 6.8, 1.05, mz1 + 0.03));
  W.meetTable = O(6.8, 0, -4.3);
  g.add(mesh(new THREE.BoxGeometry(2.8, 0.05, 1.2), m.deskTop, 6.8, 0.75, -4.3)); [-1.1, 1.1].forEach(x => g.add(mesh(new THREE.BoxGeometry(0.08, 0.72, 0.9), m.frame, 6.8 + x, 0.36, -4.3)));
  const mdl2 = rathausModel(0.9); mdl2.position.set(6.8, 0.775, -4.3); mdl2.rotation.y = 0.3; g.add(mdl2);
  [[5.9, -5.25, 0], [7.0, -5.25, 0], [6.1, -3.35, Math.PI], [7.5, -3.35, Math.PI], [7.9, -5.25, 0]].forEach(([x, z, r]) => officeChair(g, x, z, r));
  [[6.3, -4.05], [7.3, -4.55]].forEach(([x, z]) => { g.add(mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.09, 12), m.white, x, 0.82, z)); g.add(mesh(new THREE.BoxGeometry(0.21, 0.004, 0.3), m.white, x - 0.25, 0.777, z)); });
  { const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), emis(canvasTex(800, 450, (x, w, h) => { x.fillStyle = '#f4f8fc'; x.fillRect(0, 0, w, h); drawRathaus(x, 400, 270, 0.6); x.fillStyle = '#6e1a28'; x.fillRect(0, 0, w, 50); x.fillStyle = '#fff'; x.font = 'bold 30px Poppins, sans-serif'; x.fillText('Rathaus – Präsentation Stadt', 20, 34); }), 0.7));
    tv.position.set(XW - 0.06, 1.6, -4.3); tv.rotation.y = -Math.PI / 2; g.add(tv); g.add(mesh(new THREE.BoxGeometry(0.04, 0.96, 1.66), m.black, XW - 0.02, 1.6, -4.3)); }
  pendant(g, 6.3, -4.3, HH); pendant(g, 7.3, -4.3, HH);
  // Küchenzeile mit Kaffeemaschine, Oberschränke
  g.add(mesh(new THREE.BoxGeometry(3.0, 0.9, 0.65), m.kitchen, 6.5, 0.45, ZF - 0.4)); g.add(mesh(new THREE.BoxGeometry(3.04, 0.05, 0.7), m.marbleTop, 6.5, 0.925, ZF - 0.4));
  g.add(mesh(new THREE.BoxGeometry(3.0, 0.7, 0.38), m.kitchen, 6.5, 2.05, ZF - 0.22)); g.add(mesh(new THREE.BoxGeometry(0.4, 0.45, 0.4), m.black, 6.0, 1.175, ZF - 0.45)); g.add(mesh(new THREE.BoxGeometry(0.3, 0.06, 0.06), m.steel, 6.0, 1.15, ZF - 0.23));
  // große Pflanzen am Fenster und in Ecken
  [[-8.3, -6.3, 1.5], [3.9, -6.3, 1.3], [8.3, 1.2, 1.4], [-8.3, 6.4, 1.3], [3.8, 6.3, 1.2]].forEach(([x, z, s], i) => monstera(g, x, z, s, i + 11));
  // Projekt-Plakate
  [[-4, 0], [-1.2, 1], [1.6, 2]].forEach(([x, k]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.85), new THREE.MeshStandardMaterial({ map: projectPhoto(k + 1), roughness: 0.6 }));
    p.position.set(x, 1.9, ZF - 0.04); p.rotation.y = Math.PI; g.add(p); g.add(mesh(new THREE.BoxGeometry(1.28, 0.93, 0.02), m.black, x, 1.9, ZF - 0.015)); });
  bakeStatic(g);
  W.officeLights = [];
  const pl = (c, i, x, y, z, d = 9) => { const l = new THREE.PointLight(c, i, d, 1.3); l.position.set(OFF.x + x, y, OFF.z + z); scene.add(l); W.officeLights.push(l); return l; };
  pl(0xffe8cc, 2.2, -3.6, 2.6, 3.8); pl(0xffe8cc, 2.2, 2.4, 2.6, 3.8); pl(0xfff0dc, 1.6, 6.8, 2.4, -4.3);
  return g;
}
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

export function buildPlaces(scene) {
  mats(); const W = {};
  buildHall(scene, W); buildOffice(scene, W);
  W.cityHall = buildCity(scene, { origin: V(12, 0, -1), dir: Math.PI / 2, spread: 1.15, rMin: 35, rMax: 520, groundY: -62, seed: 3, horizon: 0xf4c8a0 });
  W.cityOffice = buildCity(scene, { origin: O(0, 0, -8), dir: Math.PI, spread: 1.2, rMin: 30, rMax: 520, groundY: -70, seed: 9, horizon: 0xe8eef4 });
  W.makeShafts = (modes) => {
    W.shaftsHall = new THREE.Group(); scene.add(W.shaftsHall); const sd = V(...modes.hall.keyDir).normalize();
    W.hallWindows.forEach(w => W.shaftsHall.add(shaft(w.c, w.u, w.v, sd, 22, 0xffb878, 0.28)));
    dust(W.shaftsHall, [4, 0.8, -11, 10.8, 5.5, 8], 260, 3);
    W.shaftsOffice = new THREE.Group(); scene.add(W.shaftsOffice); const so = V(...modes.day.keyDir).normalize();
    W.officeWindows.forEach(w => W.shaftsOffice.add(shaft(w.c, w.u, w.v, so, 9, 0xffd8a8, 0.1)));
    dust(W.shaftsOffice, [OFF.x - 8, 0.3, OFF.z - 6.8, OFF.x + 8, 3, OFF.z - 1], 260, 5);
  };
  const make = (spec) => { const a = createAvatar(spec); a.rotation.order = 'YXZ'; scene.add(a); if (spec.glasses) a.userData.head.add(glasses()); if (spec.chain) mayorChain(a); a.visible = false; return a; };
  W.ich = make(CAST.ich); W.ichB = make(CAST.ichBuero); W.chef = make(CAST.chef); W.chefB = make(CAST.chef); W.bm = make(CAST.bm); W.stadt = make(CAST.stadt);
  W.guests = [...Array(60)].map((_, i) => make({ ...guestSpec(i + 1), lod: 0.4 }));
  W.cols = [...Array(6)].map((_, i) => make(colleagueSpec(i + 1)));
  W.all = [W.ich, W.ichB, W.chef, W.chefB, W.bm, W.stadt, ...W.guests, ...W.cols];
  return W;
}
