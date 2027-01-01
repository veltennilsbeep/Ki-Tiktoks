// Folge 7 (Mall): „Stadtgalerie“ – Einkaufszentrum mit Glasdach (Nils 31.12.: extra neu bauen, Glasdecke mit schönem Lichteinfall, cleane Fliesen, Läden, Leute).
//   const MA = buildMall(E, { x: 800 });  MA.root (an/aus), MA.W(x, y, z) → Weltpunkt aus Mall-lokal.
//   Lokal: Halle x −6 … 6, z −30 … 10, Boden y = 0; Galerie (OG) y = 4,5 auf x ±3,5 … ±10; Läden EG/OG links/rechts (Tiefe 4, Fronten bei x = ±6).
//   Eingang (Glasfassade + Drehtür MA.dreh bei (0 | 10)) nach +z, davor Platz (z 10 … 24), Straße (z 24 … 32), Häuser gegenüber, Ring + Hügel.
//   Rolltreppen (hoch x = −0,7 / runter x = +0,7) von z −5,2 (y 0) bis z −13,0 (y 4,5) auf die Brücke (z −13 … −16,5). MA.setTreppe(t) bewegt die Stufen, MA.tp(u) = Punkt auf der Hoch-Treppe (u in m).
//   Modeladen „KARO & CO“ links EG, lokal-Laden (lx, lz) → MA.LW(lx, y, lz): Front lz = 0 (zur Halle), innen lz −8 … 0, lx −4 … 4 (Halle-z = −4 − lx).
//     Kasse MA.L.kasse, Jeans-Wand, Hemden-Stange, Schuh-Wand, Umkleiden + Spiegel (Koordinaten unten in MA.L).
import * as THREE from 'three';
import { T, M, box, cyl, sphere, mesh, rng } from './tex.js';
import { haus, hinterhaus, linde, laterne, pflaster, asphalt, gehweg } from './markt.js';

export const MALL_L = {
  // Mittag unter dem Glasdach: Sonne steil von oben (Streifen der Dachträger), helle Fliesen, etwas Dunst
  HALLE: { skyTop: 0x4a92e0, skyHor: 0xdcecf8, fog: 0xe6edf2, fogD: 0.0025, key: [0xfff2e0, 3.3, [-0.32, 0.88, 0.34]], hemi: [0xeef2fa, 0xa89e90, 0.85], fill: 0.3, rim: [0xfff0dc, 0.5], rimDir: [0.5, 0.6, -1], env: 0.7, clouds: true, stars: false, vig: 0.16, bloom: 0.14, exp: 0.98, sat: 1.08, con: 1.06 },
  LADEN: { skyTop: 0x4a92e0, skyHor: 0xdcecf8, fog: 0xe6edf2, fogD: 0.003, key: [0xfff2e0, 2.6, [-0.32, 0.88, 0.34]], hemi: [0xfff6ee, 0xa89880, 0.8], fill: 0.35, rim: [0xfff0dc, 0.45], env: 0.75, clouds: true, stars: false, vig: 0.16, bloom: 0.14, exp: 1.0, sat: 1.06, con: 1.05 },
  PLATZ: { skyTop: 0x3f86d8, skyHor: 0xdcecf4, fog: 0xd6e2e8, fogD: 0.0055, key: [0xfff0d8, 3.2, [-0.55, 0.7, 0.5]], hemi: [0xc8dcf4, 0x7a6a54, 0.95], fill: 0.32, rim: [0xffe8c8, 0.8], rimDir: [0.6, 0.4, -1], env: 0.6, clouds: true, stars: false, vig: 0.18, bloom: 0.16, exp: 1.05, sat: 1.1, con: 1.08 },
};

function cv(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 16; return t; }
function txt(lines, o = {}) { const w = o.w ?? 1024, h = o.h ?? 256; const [c, x] = cv(w, h); if (o.bg) { x.fillStyle = o.bg; x.fillRect(0, 0, w, h); } x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach(([t, px, y, col, xx]) => { x.font = `bold ${px}px Poppins, "Noto Color Emoji"`; x.fillStyle = col ?? o.fg ?? '#222'; x.fillText(t, (xx ?? 0.5) * w, y * h); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; }

// ---------- Texturen ----------
function fliesenTex() { const [c, x] = cv(1024); const r = rng(81); const n = 4, s = 1024 / n;   // große polierte Steinfliesen 80 cm, leicht geädert
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const l = 232 + r() * 12; x.fillStyle = `rgb(${l},${l - 3},${l - 8})`; x.fillRect(i * s, j * s, s, s);
    for (let k = 0; k < 7; k++) { x.strokeStyle = `rgba(150,140,128,${0.05 + r() * 0.08})`; x.lineWidth = 1 + r() * 2.5; x.beginPath(); let px = i * s + r() * s, py = j * s; x.moveTo(px, py); for (let q = 0; q < 6; q++) { px += (r() - 0.5) * 60; py += s / 6; x.lineTo(px, py); } x.stroke(); }
    for (let k = 0; k < 900; k++) { x.fillStyle = `rgba(120,110,100,${r() * 0.05})`; x.fillRect(i * s + r() * s, j * s + r() * s, 2, 2); } }
  x.strokeStyle = 'rgba(150,145,138,0.75)'; x.lineWidth = 3; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, 1024); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(1024, i * s); x.stroke(); }
  return ctex(c); }
function parkettTex() { const [c, x] = cv(512); const r = rng(83); for (let j = 0; j < 16; j++) { let px = -r() * 200; while (px < 512) { const w = 120 + r() * 160; const l = 0.85 + r() * 0.25; x.fillStyle = `rgb(${196 * l | 0},${158 * l | 0},${112 * l | 0})`; x.fillRect(px, j * 32, w, 31);
      for (let k = 0; k < 4; k++) { x.strokeStyle = `rgba(90,60,30,${0.06 + r() * 0.08})`; x.beginPath(); x.moveTo(px, j * 32 + r() * 30); x.lineTo(px + w, j * 32 + r() * 30); x.stroke(); } x.fillStyle = 'rgba(60,40,20,0.35)'; x.fillRect(px + w - 1, j * 32, 2, 31); px += w; } x.fillStyle = 'rgba(60,40,20,0.3)'; x.fillRect(0, j * 32 + 31, 512, 1); }
  return ctex(c); }
export function karoTex(a = '#b8262a', b = '#2a1a1a', n = 8) { const [c, x] = cv(512); x.fillStyle = a; x.fillRect(0, 0, 512, 512); const s = 512 / n;   // Holzfäller-Karo (rot/schwarz, feine helle Linien)
  x.globalAlpha = 0.55; x.fillStyle = b; for (let i = 0; i < n; i += 2) { x.fillRect(i * s, 0, s, 512); x.fillRect(0, i * s, 512, s); } x.globalAlpha = 0.35; for (let i = 0; i < n; i += 2) for (let j = 0; j < n; j += 2) x.fillRect(i * s, j * s, s, s);
  x.globalAlpha = 0.45; x.strokeStyle = '#f0d8b0'; x.lineWidth = 2; for (let i = 0; i < n; i++) { x.beginPath(); x.moveTo(i * s + s * 0.5, 0); x.lineTo(i * s + s * 0.5, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * s + s * 0.5); x.lineTo(512, i * s + s * 0.5); x.stroke(); }
  x.globalAlpha = 1; const r = rng(5); for (let i = 0; i < 20000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.05})`; x.fillRect(r() * 512, r() * 512, 2, 2); } return ctex(c, 3, 2); }
const SHOPS = [   // Name, Schildfarbe, Textfarbe, Ware (Rückwand)
  ['SCHUHWERK', '#2a2a30', '#f4d070', 'schuhe'], ['TECHNIKWELT', '#1e5ad8', '#ffffff', 'tech'], ['BÜCHERECK', '#2a4a3a', '#f4ecd8', 'buch'], ['CAFÉ BOHNE', '#5a3a24', '#f4e4c8', 'cafe'],
  ['ROSA DUFT', '#e86a9a', '#ffffff', 'kosmetik'], ['SPIELKISTE', '#f0c02a', '#c8242a', 'spiel'], ['SPORT 24', '#d8242a', '#ffffff', 'sport'], ['BRILLENHAUS', '#3a3a8a', '#ffffff', 'brille'],
  ['HANDYSHOP', '#1a1a1e', '#3ddc84', 'tech'], ['TASCHEN & CO', '#8a5a3a', '#f4ecd8', 'kosmetik'], ['EIS ANTONIO', '#f8e0ea', '#c83a6a', 'cafe'], ['MODE FÜR ALLE', '#f4f4f0', '#2a2a30', 'mode']];
function rueckwand(kind, seed) { const [c, x] = cv(1024, 512); const r = rng(seed); const bg = { schuhe: '#e8e2d8', tech: '#eef2f6', buch: '#efe6d4', cafe: '#d8c0a0', kosmetik: '#f8e8ee', spiel: '#f4f0e0', sport: '#e8ecee', brille: '#f0f0f4', mode: '#f2efe8' }[kind];
  x.fillStyle = bg; x.fillRect(0, 0, 1024, 512); const P = { schuhe: ['#2a2a30', '#f4f4f0', '#c8402a', '#3a6ad0', '#8a5a3a'], tech: ['#1a1a1e', '#3a3a40', '#c8ccd2', '#1e5ad8'], buch: ['#8a2a2a', '#2a4a8a', '#3a7a3a', '#d8b040', '#6a4a8a', '#e8e0d0'], cafe: ['#5a3a24', '#f4ecd8', '#c8863a', '#8a5a3a'],
    kosmetik: ['#e86a9a', '#f4f4f4', '#d8b050', '#a04ad8', '#5ab0d8'], spiel: ['#d8242a', '#f0c02a', '#2a6ad0', '#3a9a4a', '#f07a2a'], sport: ['#d8242a', '#1a1a1e', '#f4f4f4', '#2a6ad0'], brille: ['#1a1a1e', '#8a5a3a', '#c8ccd2'], mode: ['#2a4373', '#f4f4f0', '#c8402a', '#d8b040', '#3a3a40'] }[kind];
  for (let j = 0; j < 4; j++) { const y = 70 + j * 115; x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(20, y + 70, 984, 10); x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(20, y + 80, 984, 6);
    let px = 30; while (px < 990) { const w = kind === 'buch' ? 14 + r() * 10 : 36 + r() * 46, h = kind === 'buch' ? 50 + r() * 20 : 30 + r() * 38; x.fillStyle = P[Math.floor(r() * P.length)]; x.beginPath(); x.roundRect(px, y + 70 - h, w, h, kind === 'buch' ? 2 : 8); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(px + 3, y + 72 - h, w * 0.3, h - 6); px += w + (kind === 'buch' ? 2 : 14 + r() * 16); } }
  if (kind === 'cafe') { x.fillStyle = '#2a1a10'; x.fillRect(300, 20, 424, 150); x.fillStyle = '#f4ecd8'; x.font = 'bold 44px Poppins'; x.textAlign = 'center'; x.fillText('Cappuccino 3,20', 512, 80); x.fillText('Croissant 2,10', 512, 140); }
  const t = ctex(c); return t; }

// ---------- Bauteile ----------
const weiss = M({ color: 0xf6f5f2, roughness: 0.5 }), weissM = M({ color: 0xeeedea, roughness: 0.75 }), stahl = M({ color: 0xd6dade, metalness: 0.85, roughness: 0.25 }), dunkel = M({ color: 0x2a2c30, metalness: 0.4, roughness: 0.4 });
const glasM = () => new THREE.MeshStandardMaterial({ color: 0xd8eef4, roughness: 0.03, metalness: 0.15, transparent: true, opacity: 0.18, depthWrite: false, envMapIntensity: 1.4, side: THREE.DoubleSide });
function glasPlatte(w, h, m) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.castShadow = false; p.receiveShadow = false; return p; }
function pflanze(s = 1, r = Math.random) { const g = new THREE.Group(); g.add(cyl(0.42 * s, 0.34 * s, 0.7 * s, M({ color: 0xe8e4dc, roughness: 0.35 }), 0, 0.35 * s, 0, 24)); g.add(cyl(0.4 * s, 0.4 * s, 0.04, M({ color: 0x4a3a2a, roughness: 1 }), 0, 0.68 * s, 0, 20));
  g.add(cyl(0.05 * s, 0.07 * s, 1.5 * s, M({ color: 0x6a5040, roughness: 0.9 }), 0, 1.4 * s, 0, 8)); const lm = new THREE.MeshStandardMaterial({ map: T.leaves(0x4a8a3a), roughness: 0.8 });
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((0.32 + r() * 0.2) * s, 1), lm); b.position.set((r() - 0.5) * 0.7 * s, (2.0 + r() * 0.7) * s, (r() - 0.5) * 0.7 * s); b.castShadow = true; g.add(b); }
  g.traverse(k => { if (k.isMesh) k.castShadow = k.receiveShadow = true; }); return g; }
function bank() { const g = new THREE.Group(); const h = M({ color: 0xb8865a, roughness: 0.55 }); for (let i = 0; i < 4; i++) g.add(box(1.8, 0.04, 0.1, h, 0, 0.46, -0.18 + i * 0.12)); for (const x of [-0.75, 0.75]) g.add(box(0.06, 0.44, 0.5, stahl, x, 0.22, 0)); return g; }

// Laden-Einheit: Front lokal z = 0 nach +z, innen bis z = −D, Breite w (x), Höhe h. Schild oben.
function laden(w, D, h, sh, seed, glas) { const g = new THREE.Group(); const [name, bg, fg, kind] = sh; const r = rng(seed);
  g.add(box(w, 0.04, D, weissM, 0, 0.02, -D / 2)); g.add(box(w, 0.1, D, weiss, 0, h + 0.05, -D / 2));
  const rw = rueckwand(kind, seed); const back = mesh(new THREE.PlaneGeometry(w - 0.2, h - 0.2), new THREE.MeshStandardMaterial({ map: rw, emissiveMap: rw, emissive: 0xffffff, emissiveIntensity: 0.32, roughness: 0.7 })); back.position.set(0, h / 2, -D + 0.02); g.add(back);
  for (const s of [-1, 1]) g.add(box(0.14, h, D, weiss, s * (w / 2 - 0.07), h / 2, -D / 2));
  // Ware: zwei Tische / Regale mit bunten Kisten
  const P = ['#c8402a', '#3a6ad0', '#f0c02a', '#3a9a4a', '#e86a9a', '#f4f4f0', '#2a2a30'];
  for (const tx of [-w * 0.22, w * 0.22]) { const tz = -D * 0.5 - r() * 0.6; g.add(box(1.4, 0.8, 0.8, M({ color: 0xf0ece4, roughness: 0.5 }), tx, 0.4, tz, 0.02)); for (let i = 0; i < 8; i++) g.add(box(0.22 + r() * 0.1, 0.12 + r() * 0.15, 0.2, M({ color: P[Math.floor(r() * P.length)], roughness: 0.5 }), tx - 0.5 + (i % 4) * 0.32, 0.87, tz - 0.18 + Math.floor(i / 4) * 0.36)); }
  // Licht-Paneele an der Decke
  for (let i = 0; i < 3; i++) { const lp = box(0.9, 0.03, 0.9, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4e4, emissiveIntensity: 1.2 }), (i - 1) * w * 0.3, h - 0.01, -D * 0.5); lp.castShadow = false; g.add(lp); }
  // Front: Pfosten, Blende mit Schild, Glas links/rechts, Eingang 2 m offen
  g.add(box(0.22, h, 0.24, dunkel, -w / 2 + 0.11, h / 2, 0)); g.add(box(0.22, h, 0.24, dunkel, w / 2 - 0.11, h / 2, 0));
  g.add(box(w, 0.7, 0.26, M({ color: new THREE.Color(bg), roughness: 0.4 }), 0, h - 0.35, 0.02));
  const sm = mesh(new THREE.PlaneGeometry(w * 0.82, 0.5), new THREE.MeshStandardMaterial({ map: txt([[name, 150, 0.54, fg]], { w: 1400, h: 256, bg }), emissive: 0xffffff, emissiveIntensity: 0.25, emissiveMap: null, roughness: 0.4 })); sm.material.emissiveMap = sm.material.map; sm.position.set(0, h - 0.35, 0.16); sm.castShadow = false; g.add(sm);
  const gw = (w - 0.44 - 2.0) / 2; for (const s of [-1, 1]) { const gp = glasPlatte(gw, h - 0.7, glas); gp.position.set(s * (1.0 + gw / 2), (h - 0.7) / 2, 0); g.add(gp); g.add(box(gw, 0.06, 0.08, dunkel, s * (1.0 + gw / 2), 0.03, 0)); g.add(box(0.06, h - 0.7, 0.08, dunkel, s * 1.0, (h - 0.7) / 2, 0)); }
  if (kind === 'mode' || kind === 'sport') for (const s of [-1, 1]) { const pu = puppe(P[Math.floor(r() * 5)]); pu.position.set(s * (1.0 + gw / 2), 0, -0.6); g.add(pu); }
  g.traverse(k => { if (k.isMesh && k.castShadow === undefined) k.castShadow = true; }); return g; }
function puppe(col) { const g = new THREE.Group(); const w = M({ color: 0xf2efea, roughness: 0.3 }), k = M({ color: new THREE.Color(col), roughness: 0.8 }); g.add(cyl(0.2, 0.22, 0.03, stahl, 0, 0.015, 0, 18)); g.add(cyl(0.015, 0.015, 0.8, stahl, 0, 0.42, 0, 8));
  const b = cyl(0.16, 0.13, 0.55, k, 0, 1.15, 0, 18); b.scale.z = 0.7; g.add(b); g.add(cyl(0.05, 0.05, 0.12, w, 0, 1.48, 0, 10)); const h = sphere(0.1, w, 0, 1.62, 0, 16); h.scale.y = 1.2; g.add(h); g.add(cyl(0.13, 0.15, 0.5, M({ color: 0x2a4373, roughness: 0.8 }), 0, 0.67, 0, 16)); return g; }

// Rolltreppe: Start (x, 0, z0) → Ende (x, RISE, z1) mit z1 < z0; flache Stücke FL an beiden Enden. dir = +1 fährt hoch, −1 runter.
function rolltreppe(x, z0, z1, RISE, dir) { const g = new THREE.Group(); const FL = 1.1; const run = z0 - z1, L = Math.hypot(run, RISE), a = Math.atan2(RISE, run); const TOT = FL + L + FL;
  const pfad = (u) => { u = THREE.MathUtils.clamp(u, 0, TOT); if (u < FL) return new THREE.Vector3(x, 0, z0 + FL - u); if (u < FL + L) { const k = (u - FL) / L; return new THREE.Vector3(x, RISE * k, z0 - run * k); } return new THREE.Vector3(x, RISE, z1 - (u - FL - L)); };
  const stufeM = M({ color: 0x8a8e94, metalness: 0.7, roughness: 0.35 }), kante = M({ color: 0xf0c02a, roughness: 0.5 });
  const N = Math.floor(TOT / 0.4); const stufen = []; for (let i = 0; i < N; i++) { const s = new THREE.Group(); s.add(box(0.95, 0.2, 0.38, stufeM, 0, -0.1, 0)); s.add(box(0.95, 0.012, 0.04, kante, 0, 0.002, 0.17)); g.add(s); stufen.push(s); }
  const set = (t) => { for (let i = 0; i < N; i++) { const u = ((i * 0.4 + dir * t * 0.5) % TOT + TOT) % TOT; stufen[i].position.copy(pfad(u)); } };
  set(0);
  // Seiten: Verkleidung unten (Edelstahl), Glas-Balustrade, schwarzer Handlauf, Kamm-Platten an den Enden
  const mid = pfad(FL + L / 2); const verk = box(1.35, 0.9, L, M({ color: 0xc8ccd2, metalness: 0.8, roughness: 0.3 }), x, mid.y - 0.62, mid.z); verk.rotation.x = a; g.add(verk);
  const verkU = box(1.35, 1.0, L + 0.6, M({ color: 0x9a9ea4, metalness: 0.6, roughness: 0.4 }), x, mid.y - 1.2, mid.z); verkU.rotation.x = a; g.add(verkU);
  const gm = glasM(); gm.opacity = 0.28; const hl = M({ color: 0x141416, roughness: 0.35 });
  for (const s of [-1, 1]) { const bx = x + s * 0.6; const gp = glasPlatte(L, 0.85, gm); gp.rotation.set(-a, s > 0 ? -Math.PI / 2 : -Math.PI / 2, 0); gp.rotation.order = 'YXZ'; gp.rotation.set(a * (s > 0 ? 1 : 1), -Math.PI / 2, 0);
    const gg = new THREE.Group(); gg.position.set(bx, mid.y + 0.5, mid.z); gg.rotation.x = a; g.add(gg); const gpl = glasPlatte(0.02, 0.85, gm); gpl.geometry = new THREE.BoxGeometry(0.02, 0.85, L); gg.add(gpl);
    gg.add(box(0.07, 0.06, L, hl, 0, 0.45, 0, 0.02)); gg.add(box(0.1, 0.12, L, M({ color: 0xb8bcc2, metalness: 0.8, roughness: 0.3 }), 0, -0.44, 0));
    for (const [yy, zz] of [[0, z0 + FL / 2], [RISE, z1 - FL / 2]]) { const fl = new THREE.Group(); fl.position.set(bx, yy + 0.5, zz); g.add(fl); const fg = glasPlatte(0.02, 0.85, gm); fg.geometry = new THREE.BoxGeometry(0.02, 0.85, FL); fl.add(fg); fl.add(box(0.07, 0.06, FL, hl, 0, 0.45, 0, 0.02)); fl.add(box(0.1, 0.12, FL, M({ color: 0xb8bcc2, metalness: 0.8, roughness: 0.3 }), 0, -0.44, 0)); } }
  g.add(box(1.3, 0.03, 0.5, M({ color: 0xb8bcc2, metalness: 0.8, roughness: 0.3 }), x, 0.015, z0 + FL + 0.25)); g.add(box(1.3, 0.03, 0.5, M({ color: 0xb8bcc2, metalness: 0.8, roughness: 0.3 }), x, RISE + 0.015, z1 - FL - 0.25));
  g.traverse(k => { if (k.isMesh && k.material.transparent !== true) { k.castShadow = true; k.receiveShadow = true; } });
  g.userData = { set, pfad, TOT, FL, L, a, z0, z1 }; return g; }

// Drehtür: Trommel r = 1,45, Öffnungen nach ±z, 4 Glasflügel. setDreh(winkel)
function drehtuer() { const g = new THREE.Group(); const R = 1.45, H = 2.5; const gm = glasM(); gm.opacity = 0.22;
  for (const t0 of [Math.PI / 4 + 0.08, Math.PI * 5 / 4 + 0.08]) { const arc = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 36, 1, true, t0, Math.PI / 2 - 0.16), gm); arc.position.y = H / 2; g.add(arc);
    for (const tt of [t0, t0 + Math.PI / 2 - 0.16]) g.add(box(0.07, H, 0.07, stahl, Math.sin(tt) * R, H / 2, Math.cos(tt) * R)); }
  g.add(cyl(R + 0.12, R + 0.12, 0.34, M({ color: 0x3a3e44, metalness: 0.6, roughness: 0.35 }), 0, H + 0.17, 0, 40)); g.add(cyl(R + 0.05, R + 0.05, 0.03, M({ color: 0x5a5e64, metalness: 0.7, roughness: 0.4 }), 0, 0.015, 0, 40));
  const fl = new THREE.Group(); g.add(fl); fl.add(cyl(0.07, 0.07, H, stahl, 0, H / 2, 0, 12));
  for (let i = 0; i < 4; i++) { const w = new THREE.Group(); w.rotation.y = i * Math.PI / 2; fl.add(w); const p = new THREE.Mesh(new THREE.BoxGeometry(0.03, H - 0.1, R - 0.1), gm); p.position.set(0, H / 2, (R - 0.05) / 2 + 0.03); w.add(p);
    w.add(box(0.06, 0.08, R - 0.08, stahl, 0, 0.06, R / 2)); w.add(box(0.06, 0.08, R - 0.08, stahl, 0, H - 0.06, R / 2)); w.add(box(0.06, H, 0.06, stahl, 0, H / 2, R - 0.06)); w.add(box(0.04, 0.04, 0.5, stahl, 0.05, 1.05, R * 0.55)); }
  g.traverse(k => { if (k.isMesh && k.material.transparent !== true) { k.castShadow = true; k.receiveShadow = true; } });
  g.userData = { setDreh: (a) => { fl.rotation.y = a; }, R }; return g; }

// ---------- Welt ----------
export function buildMall(E, opt = {}) {
  const root = new THREE.Group(); root.name = 'mall'; const X = opt.x ?? 800; root.position.set(X, 0, 0); E.scene.add(root); const add = (...o) => { o.forEach(k => root.add(k)); return o[0]; };
  const MA = { root, X }; const r = rng(opt.seed ?? 91); const glas = glasM(); const EG = 4.0, OG = 4.5, OGH = 3.6, DACH = 9.4;
  // Boden Halle + Galerie
  { const fm = new THREE.MeshStandardMaterial({ map: fliesenTex(), roughness: 0.2, metalness: 0.0, envMapIntensity: 1.0 }); fm.map.repeat.set(20 / 3.2, 42 / 3.2); const f = mesh(new THREE.PlaneGeometry(20, 42), fm); f.rotation.x = -Math.PI / 2; f.position.set(0, 0, -10); f.castShadow = false; add(f);
    const om = fm.clone(); om.map = fm.map.clone(); om.map.needsUpdate = true; om.map.repeat.set(6.5 / 3.2, 40 / 3.2);
    for (const s of [-1, 1]) { const sl = box(6.5, 0.42, 40, [weiss, weiss, om, weiss, weiss, weiss], s * 6.75, OG - 0.21, -10); add(sl);   // Galerie-Decke unten weiß, oben Fliesen
      for (let i = 0; i < 7; i++) { const lp = box(0.5, 0.02, 0.5, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4e0, emissiveIntensity: 1.4 }), s * 4.8, OG - 0.43, 6 - i * 6); lp.castShadow = false; add(lp); } }
    // Brücke OG (z −13 … −16,5) zwischen den Galerien
    add(box(7.0, 0.42, 3.5, [weiss, weiss, om, weiss, weiss, weiss], 0, OG - 0.21, -14.75)); }
  // Säulen an der Galeriekante
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) add(cyl(0.24, 0.24, OG - 0.42, weiss, s * 3.75, (OG - 0.42) / 2, 7 - i * 6, 24));
  // Glas-Geländer an Galerie + Brücke
  { const gm = glasM(); gm.opacity = 0.22; const hl = M({ color: 0xc8ccd0, metalness: 0.85, roughness: 0.2 });
    const gel = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); const g = new THREE.Group(); g.position.set((x0 + x1) / 2, OG, (z0 + z1) / 2); g.rotation.y = Math.atan2(x1 - x0, z1 - z0); add(g);
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.0, L), gm); p.position.y = 0.52; g.add(p); g.add(box(0.06, 0.05, L, hl, 0, 1.05, 0, 0.02)); g.add(box(0.08, 0.06, L, hl, 0, 0.03, 0)); for (let k = 0; k <= L / 1.5; k++) g.add(box(0.03, 1.05, 0.03, hl, 0, 0.52, -L / 2 + k * 1.5)); };
    for (const s of [-1, 1]) { gel(s * 3.52, 10, s * 3.52, -13); gel(s * 3.52, -16.5, s * 3.52, -30); }
    gel(-3.5, -16.52, 3.5, -16.52); gel(-3.5, -12.98, -1.35, -12.98); gel(1.35, -12.98, 3.5, -12.98); }
  // Rolltreppen (hoch links, runter rechts) auf die Brücke
  { const up = rolltreppe(-0.7, -5.2, -11.9, OG, 1), dn = rolltreppe(0.7, -5.2, -11.9, OG, -1); add(up, dn); MA.up = up; MA.dn = dn;
    MA.setTreppe = (t) => { up.userData.set(t); dn.userData.set(t); }; MA.tp = (u) => up.userData.pfad(u); MA.TREPPE = up.userData;
    const sch = mesh(new THREE.PlaneGeometry(1.2, 0.3), new THREE.MeshStandardMaterial({ map: txt([['⬆ 1. OG', 130, 0.55, '#ffffff']], { w: 700, h: 180, bg: '#1e5ad8' }), roughness: 0.4 })); sch.position.set(-0.7, OG - 0.55, -12.4); sch.rotation.y = Math.PI; add(sch);
    const sch2 = sch.clone(); sch2.position.set(0, 2.9, -4.5); sch2.rotation.y = 0; add(sch2); add(box(0.05, 2.9, 0.05, stahl, 0.62, 1.45, -4.5)); }
  // Läden EG + OG links/rechts (Einheiten à 6 m), links EG z −8 … 0 = Modeladen (separat)
  let si = 0; const units = [5.5, -0.5, -6.5, -12.5, -18.5, -24.5];
  for (const s of [-1, 1]) for (const [y, h] of [[0, EG], [OG, OGH]]) for (const zc of units) { if (s < 0 && y === 0 && (zc === -0.5 || zc === -6.5)) continue;
    const L = laden(6, 4, h, SHOPS[si++ % SHOPS.length], 11 + si * 7, glas); L.position.set(s * 6, y, zc); L.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2; add(L); }
  // Kopfende (z −30): großes „FOOD COURT“ über zwei Geschosse
  { add(box(20, DACH, 0.3, weiss, 0, DACH / 2, -30.2)); const fc = mesh(new THREE.PlaneGeometry(7, 1.0), new THREE.MeshStandardMaterial({ map: txt([['🍕 FOOD COURT 🍜', 140, 0.55, '#ffffff']], { w: 1600, h: 230, bg: '#e8483a' }), roughness: 0.4 })); fc.position.set(0, 7.6, -30.0); add(fc);
    const gm = glasM(); for (const [y, h] of [[0.2, 3.6], [OG + 0.2, 2.4]]) { const gp = glasPlatte(9, h, gm); gp.position.set(0, y + h / 2, -29.9); add(gp); }
    const bw = rueckwand('cafe', 5); const bk = mesh(new THREE.PlaneGeometry(9, 3.6), new THREE.MeshStandardMaterial({ map: bw, emissiveMap: bw, emissive: 0xffffff, emissiveIntensity: 0.3 })); bk.position.set(0, 2.0, -30.03); add(bk);
    const uhr = new THREE.Mesh(new THREE.CircleGeometry(0.6, 40), new THREE.MeshStandardMaterial({ map: (() => { const [c, x] = cv(256); x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.strokeStyle = '#222'; x.lineWidth = 10; x.stroke(); x.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillRect(128 + Math.sin(a) * 98 - 4, 128 - Math.cos(a) * 98 - 10, 8, 20); } x.lineWidth = 9; x.beginPath(); x.moveTo(128, 128); x.lineTo(178, 110); x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(128, 128); x.lineTo(124, 40); x.stroke(); return ctex(c); })() }));
    uhr.position.set(0, 8.75, -30.0); add(uhr); }
  // Seiten- und Dachaufbau über den Läden, Glasdach über der Halle (Satteldach mit Stahlträgern → Lichtstreifen)
  { for (const s of [-1, 1]) { add(box(0.3, DACH, 42, weissM, s * 14.35, DACH / 2, -10)); add(box(4.2, 0.4, 42, M({ color: 0x8a8e92, roughness: 0.6 }), s * 12.3, OG + 0.2, -10)); add(box(4.2, 0.4, 42, M({ color: 0x8a8e92, roughness: 0.6 }), s * 12.3, DACH + 0.2, -10)); add(box(4.3, 0.5, 42, weiss, s * 8.0, OG + OGH + 0.25, -10)); add(box(2.0, DACH - OG - OGH - 0.5, 41, weiss, s * 7.0, (OG + OGH + 0.5 + DACH) / 2, -10)); add(box(4.5, 0.4, 42, M({ color: 0x8a8e92, roughness: 0.6 }), s * 8.2, DACH + 0.2, -10)); }
    const gm = glasM(); gm.opacity = 0.1; const rise = 1.6, half = 6; const Ls = Math.hypot(half, rise), a = Math.atan2(rise, half);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(Ls, 41), gm); p.rotation.order = 'ZXY'; p.rotation.set(-Math.PI / 2, 0, 0); const gg = new THREE.Group(); gg.position.set(s * half / 2, DACH + rise / 2, -10); gg.rotation.z = -s * a; gg.add(p); p.castShadow = false; add(gg);
      for (let i = 0; i <= 20; i++) { const b = box(Ls, 0.14, 0.12, stahl, 0, 0.0, 10.5 - i * 2.05); b.position.set(s * half / 2, DACH + rise / 2 - 0.05, -10 + 10.5 - i * 2.05 - 0); b.position.z = 10.5 - i * 2.05 - 0 - 0; b.position.z = 10.4 - i * 2.05; b.rotation.z = -s * a; add(b); }
      for (let k = 1; k < 4; k++) { const y = DACH + rise * k / 4, xx = s * half * (1 - k / 4); add(box(0.1, 0.1, 41, stahl, xx, y - 0.04, -10)); } }
    add(box(0.25, 0.25, 41, stahl, 0, DACH + rise, -10)); for (const s of [-1, 1]) add(box(0.3, 0.3, 41, stahl, s * 6.0, DACH, -10)); }
  // Hängende Banner + Deko in der Halle
  { const ban = (txt1, col, z, s) => { const b = mesh(new THREE.PlaneGeometry(1.3, 3.2), new THREE.MeshStandardMaterial({ map: txt([['SALE', 230, 0.28, '#ffffff'], [txt1, 200, 0.55, '#ffe14a'], ['WINTER', 150, 0.8, '#ffffff']], { w: 520, h: 1280, bg: col }), side: THREE.DoubleSide, roughness: 0.7 })); b.position.set(s * 2.4, 6.9, z); b.rotation.y = Math.PI / 2; b.castShadow = true; add(b);
      add(cyl(0.01, 0.01, 1.6, stahl, s * 2.4, 9.3, z, 4)); }; ban('−70 %', '#d8242a', 0, -1); ban('−70 %', '#1e5ad8', -6, 1); ban('−70 %', '#d8242a', -22, 1); ban('−70 %', '#1e5ad8', -22, -1);
    for (const [x, z] of [[-1.6, 4.5], [1.6, 4.5], [-1.6, -21], [1.6, -21]]) { const p = pflanze(1, r); p.position.set(x, 0, z); add(p); }
    for (const [x, z, ry] of [[-2.4, 1.5, Math.PI / 2], [2.4, -1.5, -Math.PI / 2], [-2.4, -18.5, Math.PI / 2], [2.4, -24, -Math.PI / 2]]) { const b = bank(); b.position.set(x, 0, z); b.rotation.y = ry; add(b); }
    // Info-Säule
    { const ig = new THREE.Group(); ig.position.set(1.8, 0, 7.2); add(ig); ig.add(box(0.7, 2.2, 0.3, M({ color: 0x2a2c30, roughness: 0.4 }), 0, 1.1, 0, 0.04)); const ip = mesh(new THREE.PlaneGeometry(0.58, 1.6), new THREE.MeshStandardMaterial({ map: txt([['i', 200, 0.12, '#1e5ad8'], ['EG', 60, 0.3, '#222'], ['Mode · Schuhe', 44, 0.38, '#444'], ['Café · Technik', 44, 0.45, '#444'], ['1. OG', 60, 0.6, '#222'], ['Food Court', 44, 0.68, '#444'], ['Spiele · Sport', 44, 0.75, '#444']], { w: 380, h: 1050, bg: '#f4f6f8' }), emissive: 0xffffff, emissiveIntensity: 0.2, roughness: 0.4 })); ip.material.emissiveMap = ip.material.map; ip.position.set(0, 1.25, 0.16); ig.add(ip); }
    // Kaffee-Stand (Insel) hinter der Rolltreppe
    { const kg = new THREE.Group(); kg.position.set(0, 0, -20); add(kg); kg.add(box(2.6, 1.05, 1.2, M({ color: 0x5a3a24, roughness: 0.5 }), 0, 0.525, 0, 0.04)); kg.add(box(2.7, 0.05, 1.3, M({ color: 0xf4f0e8, roughness: 0.3 }), 0, 1.08, 0));
      for (const x of [-1.2, 1.2]) kg.add(cyl(0.04, 0.04, 1.4, stahl, x, 1.8, 0, 8)); kg.add(box(2.8, 0.35, 1.4, M({ color: 0xf4ecd8, roughness: 0.6 }), 0, 2.6, 0)); const ks = mesh(new THREE.PlaneGeometry(2.4, 0.3), new THREE.MeshStandardMaterial({ map: txt([['☕ KAFFEE', 150, 0.55, '#5a3a24']], { w: 1000, h: 128, bg: '#f4ecd8' }) })); ks.position.set(0, 2.6, 0.71); kg.add(ks);
      kg.add(box(0.5, 0.5, 0.4, stahl, -0.7, 1.35, -0.2)); for (let i = 0; i < 5; i++) kg.add(cyl(0.04, 0.035, 0.1, M({ color: 0xf4f4f0 }), 0.2 + i * 0.12, 1.16, 0.3, 10)); } }
  // Eingang: Glasfassade mit Drehtür (z = 10), Steinfassade außen, großes Schild
  { const Z = 10; const gm = glasM(); gm.opacity = 0.14; const mul = M({ color: 0x3a3e44, metalness: 0.6, roughness: 0.35 });
    const DT = drehtuer(); DT.position.set(0, 0, Z); add(DT); MA.dreh = DT;
    for (const [x0, x1] of [[-6, -1.6], [1.6, 6]]) { const gp = glasPlatte(x1 - x0, DACH - 0.4, gm); gp.position.set((x0 + x1) / 2, (DACH - 0.4) / 2, Z); add(gp); }
    { const gp = glasPlatte(3.2, DACH - 3.1, gm); gp.position.set(0, 2.85 + (DACH - 3.1) / 2 - 0.2, Z); add(gp); }
    for (let x = -6; x <= 6.01; x += 1.5) if (Math.abs(x) > 1.5) add(box(0.09, DACH - 0.4, 0.14, mul, x, (DACH - 0.4) / 2, Z)); for (const y of [3.0, 6.2]) { add(box(12, 0.09, 0.14, mul, 0, y, Z)); }
    add(box(4.5, 0.09, 0.14, mul, -3.8, 0.05, Z)); add(box(4.5, 0.09, 0.14, mul, 3.8, 0.05, Z));
    const stein = new THREE.MeshStandardMaterial({ map: (() => { const [c, x] = cv(512); const rr = rng(95); x.fillStyle = '#ddd4c4'; x.fillRect(0, 0, 512, 512); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const l = 0.95 + rr() * 0.08; x.fillStyle = `rgb(${221 * l | 0},${212 * l | 0},${196 * l | 0})`; x.fillRect(i * 256 + 3, j * 128 + 3, 250, 122); } for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(0,0,0,${rr() * 0.05})`; x.fillRect(rr() * 512, rr() * 512, 2, 2); } return ctex(c, 1, 1); })(), roughness: 0.75 });
    const sb = (w, h, xx, yy) => { const b = box(w, h, 0.5, stein, xx, yy, Z + 0.05); b.material = stein.clone(); b.material.map = stein.map.clone(); b.material.map.needsUpdate = true; b.material.map.repeat.set(w / 3, h / 3); add(b); };
    sb(4.2, DACH + 1.6, -8.1, (DACH + 1.6) / 2); sb(4.2, DACH + 1.6, 8.1, (DACH + 1.6) / 2); sb(12, 1.6, 0, DACH + 0.8);
    const sch = mesh(new THREE.PlaneGeometry(9.6, 1.2), new THREE.MeshStandardMaterial({ map: txt([['STADTGALERIE', 170, 0.56, '#1e3a6a']], { w: 1800, h: 225, bg: '#ddd4c4' }), roughness: 0.6 })); sch.position.set(0, DACH + 0.8, Z + 0.31); add(sch);
    const dach = box(6, 0.2, 2.6, M({ color: 0x3a3e44, metalness: 0.5, roughness: 0.4 }), 0, 3.35, Z + 1.3); add(dach); add(box(6.0, 0.35, 0.1, M({ color: 0x1e5ad8, roughness: 0.4 }), 0, 3.35, Z + 2.6));
    // links/rechts weitere Fassade des Einkaufszentrums (bis x ±24) mit Werbeflächen
    for (const s of [-1, 1]) { const w2 = box(14, 12, 0.6, stein, s * 17.1, 6, Z + 0.05); w2.material = stein.clone(); w2.material.map = stein.map.clone(); w2.material.map.needsUpdate = true; w2.material.map.repeat.set(5, 4); add(w2); add(box(10, 12, 40, weissM, s * 19.35, 6, Z - 20.2));
      const wp = mesh(new THREE.PlaneGeometry(6, 3.4), new THREE.MeshStandardMaterial({ map: txt([[s < 0 ? 'NEUE' : 'WINTER', 150, 0.33, '#ffffff'], [s < 0 ? 'KOLLEKTION' : 'SALE −70 %', 150, 0.66, '#ffe14a']], { w: 1100, h: 620, bg: s < 0 ? '#2a2a30' : '#d8242a' }), roughness: 0.5 })); wp.position.set(s * 16.5, 7.2, Z + 0.37); add(wp);
      for (let i = 0; i < 3; i++) { const sf = glasPlatte(3.2, 2.6, gm); sf.position.set(s * (12.6 + i * 3.6), 1.5, Z + 0.36); add(sf); const bw = rueckwand(['mode', 'schuhe', 'sport'][i], 30 + i + (s > 0 ? 9 : 0)); const bk = mesh(new THREE.PlaneGeometry(3.2, 2.6), new THREE.MeshStandardMaterial({ map: bw, emissiveMap: bw, emissive: 0xffffff, emissiveIntensity: 0.25 })); bk.position.set(s * (12.6 + i * 3.6), 1.5, Z + 0.3); add(bk); } } }
  // Außen: Platz, Straße, Häuser gegenüber und seitlich, Bäume, Laternen, Hintergrund-Ring
  { const pm = new THREE.MeshStandardMaterial({ map: pflaster(), roughness: 0.85 }); pm.map.repeat.set(80 / 5, 14 / 5); const p = mesh(new THREE.PlaneGeometry(80, 14), pm); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.005, 17); p.castShadow = false; add(p);
    const am = new THREE.MeshStandardMaterial({ map: asphalt(), roughness: 0.95 }); am.map.repeat.set(80, 80); const a = mesh(new THREE.PlaneGeometry(600, 600), am); a.rotation.x = -Math.PI / 2; a.position.y = -0.02; a.castShadow = false; add(a);
    const gw = new THREE.MeshStandardMaterial({ map: gehweg(), roughness: 0.9 }); gw.map.repeat.set(80 / 2, 1.5); const g2 = mesh(new THREE.PlaneGeometry(80, 3), gw); g2.rotation.x = -Math.PI / 2; g2.position.set(0, 0.01, 33.5); g2.castShadow = false; add(g2);
    const lm = M({ color: 0xf0ece0, roughness: 0.6 }); for (let k = -10; k <= 10; k++) add(box(1.6, 0.01, 0.15, lm, k * 4, -0.01, 28)); add(box(80, 0.12, 0.25, M({ color: 0xb8b2a6 }), 0, 0.04, 24.1)); add(box(80, 0.12, 0.25, M({ color: 0xb8b2a6 }), 0, 0.04, 32));
    const PUTZ = ['#f2e6cc', '#e8d2b0', '#f4ead8', '#dfe6d8', '#f0d8c8', '#e4d8e8', '#f6eed0', '#d8e2e8'], DA = [0xa8442e, 0x8a3a2a, 0xb4583a, 0x6a3a30, 0x9a4a3a];
    const LAD = [{ name: 'APOTHEKE', bg: '#2a8a5a', fg: '#ffffff', cols: ['#f4f4f4', '#3a8a5a'] }, { name: 'BÄCKEREI', bg: '#f4e4c0', fg: '#8a4a1a', cols: ['#c8863a', '#e0b070'] }, { name: 'BANK', bg: '#d8242a', fg: '#ffffff', cols: ['#f4f4f4'] }, { name: 'PIZZERIA', bg: '#2a6a3a', fg: '#ffffff', cols: ['#d8342a', '#f4ecd8'] }, { name: 'KIOSK', bg: '#1e5ad8', fg: '#ffffff', cols: ['#f0c02a', '#d8242a'] }];
    let xx = -44, k = 0; while (xx < 44) { const w = 6 + r() * 2.5; const hs = haus(w - 0.05, 9, 9 + Math.floor(r() * 3) * 2.8, { putz: PUTZ[k % 8], dach: DA[k % 5], fachwerk: false, balken: '#5a3420', laden: k % 2 ? { ...LAD[k % 5] } : null, tuer: '#3a4a5a', tuerX: 0.3 }, r); hs.position.set(-(xx + w / 2), 0, 35.2); hs.rotation.y = Math.PI; add(hs); xx += w; k++; }
    for (const s of [-1, 1]) { let zz = 10.5; let kk = 0; while (zz > -40) { const w = 7 + r() * 2; const hs = hinterhaus(w, 10, 10 + Math.floor(r() * 3) * 3, PUTZ[(kk + 3) % 8], DA[(kk + 2) % 5], r); hs.position.set(s * 30, 0, zz - w / 2); hs.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2; add(hs); zz -= w; kk++; } }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const hs = haus(7.5, 9, 9 + i * 2.8, { putz: PUTZ[(i * 3 + (s > 0 ? 1 : 0)) % 8], dach: DA[i % 5], fachwerk: false, balken: '#5a3420', laden: i === 1 ? { ...LAD[(i + (s > 0 ? 2 : 0)) % 5] } : null, tuer: '#3a4a5a' }, r); hs.position.set(s * (26.5 - i * 0.1) + s * 0, 0, 20 - i * 0); hs.position.set(s * (24.5 + i * 7.5 - 3.75 + 3.75), 0, 9.6); hs.rotation.y = 0; add(hs); }
    for (const [x, z] of [[-14, 14], [14, 14], [-14, 20.5], [14, 20.5], [-26, 20.5], [26, 20.5]]) { const t = linde(r, 1.0); t.position.set(x, 0, z); add(t); add(cyl(1.0, 1.0, 0.1, M({ color: 0x6a5a48 }), x, 0.03, z, 20)); }
    for (const x of [-8, 8, -20, 20, -32, 32]) { const l = laterne(); l.position.set(x, 0, 23.4); add(l); }
    for (const [x, z] of [[-5, 16], [5, 16]]) { const p = pflanze(1.1, r); p.position.set(x, 0, z); add(p); }
    for (const [x, z] of [[-9, 18], [9, 18]]) { const b = bank(); b.position.set(x, 0, z); add(b); }
    // Fahrradständer + Poller
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.025, 6, 16, Math.PI), stahl); b.position.set(-12 + i * 0.6, 0, 12.5); b.rotation.y = Math.PI / 2; b.castShadow = true; add(b); }
    for (let i = -3; i <= 3; i++) add(cyl(0.1, 0.12, 0.8, M({ color: 0x3a3e44, metalness: 0.5, roughness: 0.4 }), i * 2.6, 0.4, 23.5, 10));
    // Hintergrund: zweiter Häuserring + Hügel
    for (let i = 0; i < 160; i++) { const a = r() * Math.PI * 2, d = 55 + r() * 55; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 8 && z < 38 && Math.abs(x) < 45) continue; if (Math.abs(x) < 26 && z < 12 && z > -42) continue;
      const hh = hinterhaus(7 + r() * 5, 8 + r() * 4, 7 + Math.floor(r() * 4) * 3, PUTZ[Math.floor(r() * 8)], DA[Math.floor(r() * 5)], r); hh.position.set(x, 0, z); hh.rotation.y = Math.round(r() * 4) * Math.PI / 2; add(hh); }
    const hillM = new THREE.MeshStandardMaterial({ color: 0x5a7a4a, roughness: 1 }); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, d = 240 + r() * 50; const h = mesh(new THREE.SphereGeometry(80 + r() * 40, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), hillM); h.scale.y = 0.35; h.position.set(Math.cos(a) * d, -4, Math.sin(a) * d); h.castShadow = false; add(h); }
    const rg = new THREE.BoxGeometry(1, 1, 1); rg.translate(0, 0.5, 0); const ri = new THREE.InstancedMesh(rg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), 400); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    for (let i = 0; i < 400; i++) { const a = r() * Math.PI * 2, d = 115 + r() * 90; m4.compose(new THREE.Vector3(Math.cos(a) * d, 0, Math.sin(a) * d), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 7), new THREE.Vector3(8 + r() * 8, 8 + r() * 16, 8 + r() * 8)); ri.setMatrixAt(i, m4); c.set(PUTZ[i % 8]); ri.setColorAt(i, c); } add(ri); }

  // ---------- Modeladen „KARO & CO“ (EG links, Halle-z −8 … 0) ----------
  { const lg = new THREE.Group(); lg.position.set(-6, 0, -4); lg.rotation.y = Math.PI / 2; add(lg); MA.laden = lg; const w = 8, D = 8, h = EG; const la = (...o) => { o.forEach(k => lg.add(k)); return o[0]; };
    const pk = new THREE.MeshStandardMaterial({ map: parkettTex(), roughness: 0.45 }); pk.map.repeat.set(4, 4); la(box(w, 0.04, D, pk, 0, 0.02, -D / 2)); la(box(w, 0.1, D, weiss, 0, h + 0.05, -D / 2));
    const wand = M({ color: 0xf4f1ea, roughness: 0.8 }); la(box(w, h, 0.15, wand, 0, h / 2, -D + 0.07)); for (const s of [-1, 1]) la(box(0.15, h, D, wand, s * (w / 2 - 0.07), h / 2, -D / 2));
    la(box(w, 0.1, 0.5, M({ color: 0x2a2a30 }), 0, 0.05, -D + 0.32));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const sp = cyl(0.12, 0.12, 0.03, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2dc, emissiveIntensity: 2 }), -3 + i * 2, h - 0.02, -1.5 - j * 2.5, 16); sp.castShadow = false; la(sp); }
    for (const [x, z] of [[0, -2.2], [0, -5.8]]) { const pl = new THREE.PointLight(0xfff0dc, 3.2, 10, 1.6); pl.position.set(x, h - 0.4, z); la(pl); }
    // Front zur Halle
    la(box(0.3, h, 0.3, dunkel, -w / 2 + 0.15, h / 2, 0)); la(box(0.3, h, 0.3, dunkel, w / 2 - 0.15, h / 2, 0)); la(box(w, 0.8, 0.3, M({ color: 0xb8262a, roughness: 0.4 }), 0, h - 0.4, 0.02));
    const sm = mesh(new THREE.PlaneGeometry(6, 0.58), new THREE.MeshStandardMaterial({ map: txt([['KARO & CO', 150, 0.55, '#ffffff']], { w: 1400, h: 180, bg: '#b8262a' }), roughness: 0.4 })); sm.position.set(0, h - 0.4, 0.18); sm.castShadow = false; la(sm);
    const sm2 = sm.clone(); sm2.rotation.y = Math.PI; sm2.position.z = -0.14; la(sm2);
    for (const s of [-1, 1]) { const gp = glasPlatte(1.6, h - 0.8, glas); gp.position.set(s * 3.0, (h - 0.8) / 2, 0); la(gp); la(box(0.06, h - 0.8, 0.08, dunkel, s * 2.2, (h - 0.8) / 2, 0)); const pu = puppe(s < 0 ? '#b8262a' : '#2a4373'); pu.position.set(s * 3.0, 0, -0.6); pu.rotation.y = s * 0.3; la(pu); }
    const sale = mesh(new THREE.PlaneGeometry(1.2, 0.8), new THREE.MeshStandardMaterial({ map: txt([['SALE', 170, 0.35, '#ffffff'], ['−70 %', 190, 0.72, '#ffe14a']], { w: 600, h: 400, bg: '#d8242a' }), roughness: 0.6, side: THREE.DoubleSide })); sale.position.set(0, 2.9, -1.6); la(sale); la(cyl(0.005, 0.005, 0.7, stahl, -0.5, 3.6, -1.6, 4)); la(cyl(0.005, 0.005, 0.7, stahl, 0.5, 3.6, -1.6, 4));
    // Jeans-Wand (Rückwand, lx −3,6 … 0,6): Fächer mit gestapelten Jeans in Blautönen
    const JB = [0x2a4373, 0x3a5a94, 0x1e2e50, 0x5a7ab0, 0x24365e];
    { const reg = M({ color: 0xe8e2d6, roughness: 0.6 }); la(box(4.4, 2.6, 0.5, reg, -1.5, 1.3, -D + 0.4)); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = -3.2 + i * 1.1, cy = 0.35 + j * 0.62; la(box(1.02, 0.56, 0.42, M({ color: 0xf8f6f0, roughness: 0.5 }), cx, cy + 0.28, -D + 0.42));
        for (let k = 0; k < 4 + ((i + j) % 2); k++) la(box(0.78, 0.085, 0.34, M({ color: JB[(i + j + k) % 5], roughness: 0.85 }), cx + (k % 2) * 0.02, cy + 0.06 + k * 0.09, -D + 0.5)); }
      const js = mesh(new THREE.PlaneGeometry(2.2, 0.42), new THREE.MeshStandardMaterial({ map: txt([['JEANS 👖', 150, 0.55, '#2a4373']], { w: 1100, h: 210, bg: '#f4f1ea' }) })); js.position.set(-1.5, 3.0, -D + 0.16); la(js); }
    // Hemden-Stange (lx −2,6, lz −3 … −5,8) mit karierten Hemden
    { const st = M({ color: 0x2a2a2e, metalness: 0.6, roughness: 0.3 }); const x0 = -2.4; for (const z of [-2.9, -5.9]) la(cyl(0.02, 0.02, 1.6, st, x0, 0.8, z, 8)); const rod = cyl(0.015, 0.015, 3.0, st, x0, 1.6, -4.4, 8); rod.rotation.x = Math.PI / 2; la(rod);
      const KT = [['#b8262a', '#2a1a1a'], ['#2a5a3a', '#1a1a1a'], ['#2a4a8a', '#1a1a2a'], ['#b8262a', '#2a1a1a'], ['#d8a02a', '#3a2a1a'], ['#8a2a2a', '#f4ecd8'], ['#b8262a', '#2a1a1a']];
      for (let i = 0; i < 11; i++) { const [a, b] = KT[i % KT.length]; const tm = new THREE.MeshStandardMaterial({ map: karoTex(a, b, 8), roughness: 0.85 }); tm.map.repeat.set(1.5, 1.5); const hz = -3.1 - i * 0.25;
        const hm = box(0.5, 0.75, 0.05, tm, x0, 1.18, hz, 0.02); hm.rotation.y = Math.PI / 2; la(hm); const bg = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.008, 4, 12, Math.PI), st); bg.position.set(x0, 1.52, hz); bg.rotation.y = Math.PI / 2; la(bg); }
      MA.hemdTex = karoTex; }
    // Schuh-Wand (linke Wand lx = −3,9 … Front), Regale mit Sneakern
    { const reg = M({ color: 0xf4f1ea, roughness: 0.6 }); const SC = [0xf4f4f0, 0x2a2a30, 0xc8402a, 0x3a6ad0, 0x8a5a3a, 0xf0c02a]; for (let j = 0; j < 5; j++) { la(box(0.35, 0.03, 2.4, reg, -3.75, 0.35 + j * 0.45, -2.4));
        for (let i = 0; i < 6; i++) { const sh = new THREE.Group(); sh.position.set(-3.72, 0.37 + j * 0.45, -1.45 - i * 0.38); sh.rotation.y = 0.5; la(sh); const c = SC[(i + j * 2) % 6]; sh.add(box(0.11, 0.07, 0.26, M({ color: c, roughness: 0.6 }), 0, 0.045, 0, 0.03)); sh.add(box(0.12, 0.025, 0.27, M({ color: 0xf8f8f4, roughness: 0.5 }), 0, 0.012, 0, 0.01)); } }
      const ss = mesh(new THREE.PlaneGeometry(1.6, 0.36), new THREE.MeshStandardMaterial({ map: txt([['SCHUHE 👟', 140, 0.55, '#2a2a30']], { w: 900, h: 200, bg: '#f4f1ea' }) })); ss.position.set(-3.9, 2.85, -2.4); ss.rotation.y = Math.PI / 2; la(ss); }
    // Umkleiden (rechts hinten lx 1,6 … 3,9, lz −5 … −7,9) mit Vorhang + großer Spiegel davor
    { const vm = M({ color: 0x3a3a44, roughness: 0.9 }); for (let i = 0; i < 2; i++) { const cz = -5.6 - i * 1.35; la(box(1.6, 2.4, 0.05, weiss, 3.1, 1.2, cz + 0.65)); const v = box(0.06, 2.1, 1.25, vm, 2.3, 1.15, cz); la(v); la(cyl(0.012, 0.012, 1.3, stahl, 2.3, 2.25, cz, 6)).rotation.x = Math.PI / 2; }
      la(box(1.6, 2.4, 0.05, weiss, 3.1, 1.2, -5.6 - 0.7 - 1.35 + 0.02)); const spg = mesh(new THREE.PlaneGeometry(1.0, 2.0), new THREE.MeshStandardMaterial({ color: 0xe8eef2, metalness: 0.95, roughness: 0.05, envMapIntensity: 1.5 })); spg.position.set(1.3, 1.15, -D + 0.18); la(spg);
      la(box(1.12, 2.12, 0.05, M({ color: 0x1e1e22, roughness: 0.4 }), 1.3, 1.15, -D + 0.15)); const um = mesh(new THREE.PlaneGeometry(1.5, 0.3), new THREE.MeshStandardMaterial({ map: txt([['UMKLEIDE', 120, 0.55, '#2a2a30']], { w: 800, h: 160, bg: '#f4f1ea' }) })); um.position.set(2.3, 2.75, -6.3); um.rotation.y = -Math.PI / 2; la(um); }
    // Kasse (vorne rechts, lx 2,4, lz −1,9): Theke, Kartenterminal, Bildschirm, Tüten
    { const kt = new THREE.Group(); kt.position.set(2.4, 0, -2.0); la(kt); kt.add(box(2.0, 1.0, 0.65, M({ color: 0x2a2a30, roughness: 0.35 }), 0, 0.5, 0, 0.03)); kt.add(box(2.1, 0.05, 0.75, M({ color: 0xc89a6a, roughness: 0.45 }), 0, 1.025, 0));
      const kas = mesh(new THREE.PlaneGeometry(1.2, 0.3), new THREE.MeshStandardMaterial({ map: txt([['KASSE', 140, 0.55, '#ffffff']], { w: 700, h: 170, bg: '#b8262a' }) })); kas.position.set(0, 0.6, 0.33); kt.add(kas);
      const term = new THREE.Group(); term.position.set(-0.5, 1.05, 0.15); kt.add(term); term.add(box(0.09, 0.03, 0.16, M({ color: 0x1a1a1e, roughness: 0.4 }), 0, 0.015, 0, 0.01)); const tsc = mesh(new THREE.PlaneGeometry(0.07, 0.06), new THREE.MeshStandardMaterial({ map: txt([['📶', 150, 0.5, '#3ddc84']], { w: 256, h: 220, bg: '#1e2a3a' }), emissive: 0xffffff, emissiveIntensity: 0.6 })); tsc.material.emissiveMap = tsc.material.map; tsc.rotation.x = -Math.PI / 2 + 0.3; tsc.position.set(0, 0.033, -0.02); term.add(tsc); MA.terminal = term;
      kt.add(box(0.45, 0.32, 0.04, M({ color: 0x1a1a1e }), 0.5, 1.28, -0.15)); kt.add(box(0.05, 0.2, 0.05, M({ color: 0x1a1a1e }), 0.5, 1.1, -0.15));
      for (let i = 0; i < 3; i++) { const tu = box(0.3, 0.38, 0.12, M({ color: 0xb8262a, roughness: 0.6 }), 0.9, 1.24, 0.15 - i * 0.14, 0.01); kt.add(tu); } kt.traverse(k => { if (k.isMesh) k.castShadow = k.receiveShadow = true; }); }
    // Pflanze, Teppich, zweiter Tisch mit gefalteten Pullis
    { const p = pflanze(0.8, r); p.position.set(3.3, 0, -3.6); la(p); const tt = new THREE.Group(); tt.position.set(0.2, 0, -4.2); la(tt); tt.add(box(1.5, 0.75, 0.9, M({ color: 0xc89a6a, roughness: 0.5 }), 0, 0.375, 0, 0.02)); const PC = [0xb8262a, 0x2a4373, 0xf4ecd8, 0x3a6a3a, 0x8a8a8e]; for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) tt.add(box(0.36, 0.06, 0.3, M({ color: PC[(i + k) % 5], roughness: 0.9 }), -0.5 + (i % 3) * 0.5, 0.78 + k * 0.065, -0.2 + Math.floor(i / 3) * 0.4)); }
    lg.traverse(k => { if (k.isMesh && k.material.transparent !== true && k.castShadow !== false) { k.castShadow = true; k.receiveShadow = true; } });
    MA.LW = (lx, y, lz) => new THREE.Vector3(X - 6 + lz, y, -4 - lx);   // Laden-lokal → Welt
    MA.LRY = (a) => a + Math.PI / 2;   // lokale Blickrichtung (0 = zur Halle, + = nach lokal +x) → Welt-ry   // Blickrichtung lokal → Welt
    MA.L = { kasse: [2.4, -2.0], kunde: [2.4, -1.15], verk: [2.4, -2.75], jeans: [-1.5, -7.0], stange: [-1.6, -4.4], schuhe: [-3.0, -2.4], spiegel: [1.3, -6.9], umkleide: [2.3, -5.6] }; }
  root.traverse(k => { if (k.isMesh && k.castShadow === undefined) k.castShadow = true; });
  MA.W = (x, y, z) => new THREE.Vector3(X + x, y, z);
  MA.DACH = DACH; MA.OG = OG;
  return MA; }
