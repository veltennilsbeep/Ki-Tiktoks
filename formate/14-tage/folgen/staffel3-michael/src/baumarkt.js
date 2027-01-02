// Folge 9 (Baumarkt): „WERKHOF Baumarkt“ – große Halle mit Lichtbändern, Hochregale (orange/blau), Sanitär-Ausstellung, Farben-Wand, Kassen, Glasfront mit Parkplatz + Häusern davor.
//   const BM = buildBaumarkt(E, { x: 1200 });  BM.root (an/aus), BM.W(x, y, z) → Weltpunkt aus Baumarkt-lokal.
//   Lokal: Halle x −15 … 15, z −35 … 9, Boden y = 0, Dach y = 8. Eingang (Schiebetür BM.tuer(k)) bei (0 | 9), Hauptgang x −2,5 … 2,5.
//   Sanitär links vorne (x −14 … −4, z −9 … 1): Klos BM.KLOS[i] (Blick +x), Duschkabinen BM.DUSCHEN[i], Boiler an der Wand. Farben rechts vorne (x 4 … 14, z −9 … 1), Farbwand bei x = 14.
//   Kassen bei z ≈ 5 (x −9 / −5,5 / 6). Draußen: Parkplatz (z 9 … 30) mit Autos, Bäumen, Laternen, Häuserring.
//   Requisiten-Bausteine (auch für die Hütte): toilette(), duschkabine(), farbeimer(col), einkaufswagen(), solarBoiler(), blumenkasten(w), lichterkette(a, b, n).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M, box, cyl, sphere, mesh, rng } from './tex.js';
import { hinterhaus, linde, laterne, asphalt } from './markt.js';

export const BAUM_L = {
  // helle Halle: Licht von oben durch die Lichtbänder, viel Umgebungslicht, leicht kühl (Leuchtstoff) + warme Sonne
  HALLE: { skyTop: 0x4a92e0, skyHor: 0xdcecf8, fog: 0xe8ecf0, fogD: 0.0015, key: [0xfff4e4, 2.3, [-0.25, 0.92, 0.3]], hemi: [0xf2f6ff, 0x9a968e, 0.95], fill: 0.36, rim: [0xfff0dc, 0.45], rimDir: [0.5, 0.6, -1], env: 0.7, clouds: true, stars: false, vig: 0.2, bloom: 0.1, exp: 0.9, sat: 1.12, con: 1.1 },
};

function cv(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 16; return t; }
function txt(lines, o = {}) { const w = o.w ?? 1024, h = o.h ?? 256; const [c, x] = cv(w, h); if (o.bg) { x.fillStyle = o.bg; x.fillRect(0, 0, w, h); } x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach(([t, px, y, col, xx]) => { x.font = `bold ${px}px Poppins, "Noto Color Emoji"`; x.fillStyle = col ?? o.fg ?? '#222'; x.fillText(t, (xx ?? 0.5) * w, y * h); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; }
const schild = (lines, w, h, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: txt(lines, o), roughness: 0.5 })); return m; };
const ORANGE = 0xf07a1a, BLAU = 0x1e5ad8;

// ---------- Texturen ----------
function betonTex() { const [c, x] = cv(1024); const r = rng(201); x.fillStyle = '#a9aaa8'; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) { const px = r() * 1024, py = r() * 1024, rr = 60 + r() * 200; const g = x.createRadialGradient(px, py, 0, px, py, rr); const l = r() < 0.5 ? '255,255,255' : '90,90,88'; g.addColorStop(0, `rgba(${l},0.07)`); g.addColorStop(1, `rgba(${l},0)`); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
  for (let i = 0; i < 40000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '60,60,60' : '255,255,255'},${r() * 0.06})`; x.fillRect(r() * 1024, r() * 1024, 2, 2); }
  x.strokeStyle = 'rgba(70,70,70,0.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 1); x.lineTo(1024, 1); x.moveTo(1, 0); x.lineTo(1, 1024); x.stroke();   // Fugenschnitt alle 4 m
  return ctex(c); }
function paneelTex(col = '#e4e6e8') { const [c, x] = cv(512); x.fillStyle = col; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.05)'; x.fillRect(i * 64, 0, 64, 512); x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(i * 64, 0, 2, 512); } return ctex(c); }
function trapezTex() { const [c, x] = cv(256); for (let i = 0; i < 8; i++) { const g = x.createLinearGradient(i * 32, 0, i * 32 + 32, 0); g.addColorStop(0, '#c8ccd0'); g.addColorStop(0.5, '#eef0f2'); g.addColorStop(1, '#b4b8bc'); x.fillStyle = g; x.fillRect(i * 32, 0, 32, 256); } return ctex(c); }
function fliesenTex(col = '#f4f6f6', fuge = '#c8ccce', n = 8) { const [c, x] = cv(512); x.fillStyle = fuge; x.fillRect(0, 0, 512, 512); const s = 512 / n; const r = rng(7);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = col; x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); x.fillStyle = `rgba(255,255,255,${0.1 + r() * 0.15})`; x.fillRect(i * s + 4, j * s + 4, s * 0.5, 3); } return ctex(c); }
function gitterTex() { const [c, x] = cv(256); x.clearRect(0, 0, 256, 256); x.strokeStyle = '#c8ccd2'; x.lineWidth = 7; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 256); x.stroke(); x.beginPath(); x.moveTo(0, i * 32); x.lineTo(256, i * 32); x.stroke(); } const t = ctex(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function etikettTex(col, r) { const [c, x] = cv(128, 64); x.fillStyle = col; x.fillRect(0, 0, 128, 64); x.fillStyle = 'rgba(255,255,255,0.92)'; x.fillRect(0, 20, 128, 24); x.fillStyle = '#222'; x.fillRect(14, 28, 50 + r() * 40, 8); x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(0, 60, 128, 4); return x.getImageData ? c : c; }

// ---------- Requisiten ----------
const weissKeramik = () => M({ color: 0xf6f6f2, roughness: 0.12, metalness: 0.0, envMapIntensity: 0.9 });
export function toilette() { const g = new THREE.Group(); const km = weissKeramik();
  const pr = []; for (let i = 0; i <= 12; i++) { const k = i / 12; pr.push(new THREE.Vector2(0.13 + 0.08 * Math.sin(k * Math.PI * 0.55) + 0.03 * k, k * 0.38)); }
  const sock = mesh(new THREE.LatheGeometry(pr, 28), km); sock.scale.set(1, 1, 1.35); g.add(sock);
  const top = mesh(new THREE.TorusGeometry(0.17, 0.035, 10, 30), km); top.rotation.x = Math.PI / 2; top.position.y = 0.39; top.scale.set(1, 1.3, 1); g.add(top);
  const innen = mesh(new THREE.CircleGeometry(0.15, 28), M({ color: 0x9ac8d8, roughness: 0.05, metalness: 0.1 })); innen.rotation.x = -Math.PI / 2; innen.position.y = 0.33; innen.scale.set(1, 1.3, 1); g.add(innen); g.userData.wasser = innen;
  const sitz = new THREE.Group(); sitz.position.set(0, 0.42, -0.2); g.add(sitz); const sm = M({ color: 0xfafaf8, roughness: 0.25 });
  const ring = mesh(new THREE.TorusGeometry(0.16, 0.03, 8, 30), sm); ring.rotation.x = Math.PI / 2; ring.scale.set(1, 1.3, 0.5); ring.position.set(0, 0, 0.2); sitz.add(ring);
  const deckel = new THREE.Group(); sitz.add(deckel); g.userData.deckel = deckel; const dm = mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.025, 30), sm); dm.scale.set(1, 1, 1.3); dm.position.set(0, 0.02, 0.2); deckel.add(dm); deckel.rotation.x = -1.75;   // offen
  const tank = box(0.42, 0.36, 0.18, km, 0, 0.62, -0.3, 0.04); g.add(tank); g.add(box(0.44, 0.04, 0.2, km, 0, 0.82, -0.3, 0.015));
  const knopf = cyl(0.045, 0.045, 0.02, M({ color: 0xd8dce0, metalness: 0.9, roughness: 0.2 }), 0, 0.85, -0.3, 20); g.add(knopf); g.userData.knopf = knopf;
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g; }
export function duschkabine(o = {}) { const g = new THREE.Group(); const W = o.w ?? 0.95; const chrom = M({ color: 0xdfe3e6, metalness: 0.95, roughness: 0.15 });
  g.add(box(W, 0.08, W, weissKeramik(), 0, 0.04, 0, 0.02)); g.add(cyl(0.04, 0.04, 0.01, M({ color: 0x8a8e92, metalness: 0.9 }), 0, 0.085, 0, 16));
  const gm = new THREE.MeshStandardMaterial({ color: 0xdff0f4, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
  for (const [x, z, ry] of [[0, W / 2, 0], [W / 2, 0, Math.PI / 2]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(W, 1.95), gm); p.position.set(x, 1.06, z); p.rotation.y = ry; g.add(p); }
  for (const [x, z] of [[W / 2, W / 2], [-W / 2, W / 2], [W / 2, -W / 2]]) g.add(box(0.025, 1.95, 0.025, chrom, x, 1.06, z));
  g.add(box(W, 0.025, 0.025, chrom, 0, 2.04, W / 2), box(0.025, 0.025, W, chrom, W / 2, 2.04, 0));
  g.add(cyl(0.012, 0.012, 1.2, chrom, -W / 2 + 0.06, 1.35, -W / 2 + 0.06, 8)); const kopf = cyl(0.09, 0.05, 0.03, chrom, -W / 2 + 0.2, 1.95, -W / 2 + 0.2, 20); g.add(kopf); g.add(box(0.2, 0.015, 0.015, chrom, -W / 2 + 0.13, 1.95, -W / 2 + 0.13));
  g.add(box(0.1, 0.06, 0.04, chrom, -W / 2 + 0.06, 1.0, -W / 2 + 0.1, 0.01)); g.userData.kopf = kopf.position.clone();
  g.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = q.material !== gm; }); return g; }
export function farbeimer(col = 0xc8342a, r = 1) { const g = new THREE.Group(); const [c, x] = cv(256, 128); x.fillStyle = '#f4f4f0'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#' + new THREE.Color(col).getHexString(); x.fillRect(0, 30, 256, 66); x.fillStyle = '#fff'; x.font = 'bold 30px Poppins'; x.textAlign = 'center'; x.fillText('WERKHOF', 128, 74); const t = ctex(c);
  const m = [new THREE.MeshStandardMaterial({ map: t, roughness: 0.35, metalness: 0.3 }), M({ color: 0xc8ccd0, metalness: 0.8, roughness: 0.3 }), M({ color: 0xc8ccd0, metalness: 0.8, roughness: 0.3 })];
  g.add(mesh(new THREE.CylinderGeometry(0.12 * r, 0.115 * r, 0.24 * r, 24), m, 0, 0.12 * r, 0)); const bg = new THREE.Mesh(new THREE.TorusGeometry(0.11 * r, 0.004, 6, 24, Math.PI), M({ color: 0x8a8e92, metalness: 0.9 })); bg.position.y = 0.24 * r; g.add(bg); return g; }
export function einkaufswagen() { const g = new THREE.Group(); const gt = gitterTex(); const gmat = new THREE.MeshStandardMaterial({ map: gt, alphaTest: 0.5, transparent: false, side: THREE.DoubleSide, metalness: 0.8, roughness: 0.3, color: 0xffffff });
  const L = 0.9, B = 0.55, Hh = 0.45, y0 = 0.5; const rot = M({ color: 0xd8241e, roughness: 0.4 }); const st = M({ color: 0xb8bcc2, metalness: 0.9, roughness: 0.25 });
  const pl = (w, h, x, y, z, ry, rx = 0) => { const t = gt.clone(); t.needsUpdate = true; t.repeat.set(w * 8, h * 8); const mm = gmat.clone(); mm.map = t; const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mm); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); p.castShadow = true; g.add(p); };
  pl(L, Hh, 0, y0 + Hh / 2, B / 2, 0); pl(L, Hh, 0, y0 + Hh / 2, -B / 2, 0); pl(B, Hh, L / 2, y0 + Hh / 2, 0, Math.PI / 2); pl(B, Hh, -L / 2, y0 + Hh / 2, 0, Math.PI / 2); pl(L, B, 0, y0, 0, 0, -Math.PI / 2);
  for (const [a, b] of [[[-L / 2, y0 + Hh, B / 2], [L / 2, y0 + Hh, B / 2]], [[-L / 2, y0 + Hh, -B / 2], [L / 2, y0 + Hh, -B / 2]], [[L / 2, y0 + Hh, -B / 2], [L / 2, y0 + Hh, B / 2]], [[-L / 2, y0 + Hh, -B / 2], [-L / 2, y0 + Hh, B / 2]]]) { const v0 = new THREE.Vector3(...a), v1 = new THREE.Vector3(...b); const d = v1.clone().sub(v0); const c2 = cyl(0.012, 0.012, d.length(), st, 0, 0, 0, 6); c2.position.copy(v0).add(d.multiplyScalar(0.5)); c2.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v1.clone().sub(v0).normalize()); g.add(c2); }
  for (const [x, z] of [[-L / 2 + 0.05, -B / 2 + 0.05], [L / 2 - 0.05, -B / 2 + 0.05], [-L / 2 + 0.05, B / 2 - 0.05], [L / 2 - 0.05, B / 2 - 0.05]]) { g.add(cyl(0.014, 0.014, y0 - 0.08, st, x, (y0 + 0.08) / 2, z, 6)); const w = cyl(0.055, 0.055, 0.035, M({ color: 0x2a2a2e, roughness: 0.6 }), x, 0.055, z, 14); w.rotation.x = Math.PI / 2; g.add(w); }
  g.add(cyl(0.02, 0.02, B + 0.1, rot, -L / 2 - 0.12, y0 + Hh + 0.12, 0, 10)).children.at(-1).rotation.x = Math.PI / 2; for (const s of [-1, 1]) g.add(box(0.15, 0.02, 0.02, st, -L / 2 - 0.06, y0 + Hh + 0.06, s * B / 2));
  g.userData.griff = new THREE.Vector3(-L / 2 - 0.12, y0 + Hh + 0.12, 0); g.userData.korb = new THREE.Vector3(0, y0 + 0.02, 0); return g; }
export function solarBoiler() { const g = new THREE.Group(); const dk = M({ color: 0x1a1c22, roughness: 0.35, metalness: 0.4 });
  const tank = cyl(0.26, 0.26, 1.25, dk, 0, 0.5, 0, 24); tank.rotation.z = Math.PI / 2; g.add(tank); for (const s of [-1, 1]) g.add(cyl(0.27, 0.27, 0.04, M({ color: 0xc8ccd0, metalness: 0.9, roughness: 0.3 }), s * 0.62, 0.5, 0, 24)).children.at(-1).rotation.z = Math.PI / 2;
  const [c, x] = cv(256, 192); x.fillStyle = '#132a6a'; x.fillRect(0, 0, 256, 192); x.strokeStyle = 'rgba(180,210,255,0.6)'; x.lineWidth = 3; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(i * 256 / 6, 0); x.lineTo(i * 256 / 6, 192); x.stroke(); } for (let j = 1; j < 4; j++) { x.beginPath(); x.moveTo(0, j * 48); x.lineTo(256, j * 48); x.stroke(); } x.fillStyle = 'rgba(255,255,255,0.2)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(140, 0); x.lineTo(0, 120); x.fill();
  const pn = box(1.3, 0.04, 0.95, [dk, dk, new THREE.MeshStandardMaterial({ map: ctex(c), roughness: 0.15, metalness: 0.5 }), dk, dk, dk], 0, 0.3, 0.55); pn.rotation.x = 0.5; g.add(pn);
  const al = M({ color: 0xb8bcc2, metalness: 0.9, roughness: 0.3 }); g.add(box(0.04, 0.35, 0.04, al, -0.6, 0.17, 0.85), box(0.04, 0.35, 0.04, al, 0.6, 0.17, 0.85));
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g; }
export function blumenkasten(w = 1.2, seed = 3) { const g = new THREE.Group(); const r = rng(seed); g.add(box(w, 0.2, 0.22, M({ color: 0xf4f0e6, roughness: 0.6 }), 0, 0.1, 0, 0.02)); g.add(box(w - 0.06, 0.03, 0.18, M({ color: 0x3a2a1a, roughness: 1 }), 0, 0.2, 0));
  const blatt = M({ color: 0x3a7a32, roughness: 0.7 }); const farben = [0xff3a5a, 0xffc83a, 0xf8f4f0, 0xd84ad8, 0xff7a2a];
  for (let i = 0; i < Math.round(w * 14); i++) { const x = -w / 2 + 0.06 + r() * (w - 0.12), z = (r() - 0.5) * 0.12; const b = sphere(0.05 + r() * 0.03, blatt, x, 0.26 + r() * 0.04, z, 8); b.scale.set(1.3, 0.7, 1); g.add(b); }
  for (let i = 0; i < Math.round(w * 16); i++) { const x = -w / 2 + 0.06 + r() * (w - 0.12), z = (r() - 0.5) * 0.16; const f = sphere(0.028 + r() * 0.014, M({ color: farben[i % 5], roughness: 0.5 }), x, 0.31 + r() * 0.07, z, 8); g.add(f); }
  for (let i = 0; i < Math.round(w * 6); i++) { const x = -w / 2 + 0.1 + r() * (w - 0.2); const h = box(0.03, 0.16, 0.02, blatt, x, 0.16, 0.13); h.rotation.x = 0.5; g.add(h); }   // Hängepflanzen vorne
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
export function lichterkette(a, b, n = 24, sag = 0.18) { const g = new THREE.Group(); const pts = []; for (let i = 0; i <= 24; i++) { const k = i / 24; pts.push(a.clone().lerp(b, k).add(new THREE.Vector3(0, -Math.sin(k * Math.PI) * sag, 0))); } const cu = new THREE.CatmullRomCurve3(pts);
  g.add(mesh(new THREE.TubeGeometry(cu, 48, 0.005, 4), M({ color: 0x2a2a22 }))); const bm = new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffc870, emissiveIntensity: 2.6, roughness: 0.4 }); g.userData.mat = bm;
  for (let i = 0; i < n; i++) { const p = cu.getPoint((i + 0.5) / n); const s2 = sphere(0.022, bm, p.x, p.y - 0.03, p.z, 10); s2.castShadow = false; g.add(s2); } return g; }

// ---------- Regal (doppelseitig, orange Stützen, blaue Traversen, Ware als eine Geometrie mit Vertexfarben) ----------
function waren(len, levels, seed, art, oneSide = false) { const r = rng(seed); const parts = []; const col = new THREE.Color();
  const KART = [0xc8a070, 0xb89060, 0xd8b88a, 0xe8e0d0], BUNT = [0xd8241e, 0x1e5ad8, 0xf0b020, 0x2a9a4a, 0xf4f4f0, 0x2a2a2e, 0xf07a1a, 0x7a3ad0];
  const add = (g, c) => { const n = g.attributes.position.count; const a = []; col.setHex(c); const v = 0.85 + r() * 0.2; for (let i = 0; i < n; i++) a.push(col.r * v, col.g * v, col.b * v); g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); g.deleteAttribute('uv'); parts.push(g.toNonIndexed()); };
  for (const side of oneSide ? [1] : [-1, 1]) for (let l = 0; l < levels; l++) { const y0 = 0.12 + l * (4.2 / levels) + 0.06; let z = -len / 2 + 0.08;
    while (z < len / 2 - 0.2) { const kind = art === 'farben' ? 'dose' : (l === levels - 1 ? 'karton' : (r() < 0.55 ? 'bunt' : (r() < 0.5 ? 'karton' : 'dose')));
      if (kind === 'dose') { const rr = 0.09 + r() * 0.04, h = 0.18 + r() * 0.12; const nn = Math.floor(2 + r() * 3); const c = art === 'farben' ? BUNT[Math.floor(r() * 8)] : BUNT[Math.floor(r() * 8)]; for (let k = 0; k < nn && z < len / 2 - 0.2; k++) { for (let d = 0; d < 2; d++) { const g = new THREE.CylinderGeometry(rr, rr, h, 12); g.translate(side * (0.18 + d * 0.26), y0 + h / 2, z + rr); add(g, c); } z += rr * 2 + 0.02; } }
      else if (kind === 'bunt') { const w = 0.14 + r() * 0.2, h = 0.2 + r() * 0.35, d = 0.35 + r() * 0.15; const c = BUNT[Math.floor(r() * 8)]; const nn = 1 + Math.floor(r() * 4); for (let k = 0; k < nn && z < len / 2 - 0.2; k++) { const g = new THREE.BoxGeometry(d, h, w); g.translate(side * (0.08 + d / 2), y0 + h / 2, z + w / 2); add(g, c); z += w + 0.015; } }
      else { const w = 0.35 + r() * 0.35, h = 0.3 + r() * 0.35, d = 0.45 + r() * 0.1; const g = new THREE.BoxGeometry(d, h, w); g.translate(side * (0.08 + d / 2), y0 + h / 2, z + w / 2); add(g, KART[Math.floor(r() * 4)]); if (r() < 0.6) { const g2 = new THREE.BoxGeometry(d * 0.9, h * 0.8, w * 0.9); g2.translate(side * (0.08 + d / 2), y0 + h + h * 0.4, z + w / 2); add(g2, KART[Math.floor(r() * 4)]); } z += w + 0.03; }
      if (r() < 0.08) z += 0.3 + r() * 0.4; } }
  const m = mergeGeometries(parts); m.computeVertexNormals(); return m; }
function regal(len, seed, o = {}) { const g = new THREE.Group(); const levels = o.levels ?? 4, H = 4.6, D = o.oneSide ? 0.7 : 1.3; const orange = M({ color: ORANGE, roughness: 0.45, metalness: 0.2 }), blau = M({ color: BLAU, roughness: 0.45, metalness: 0.2 }), blech = M({ color: 0xb4b8bc, roughness: 0.5, metalness: 0.5 });
  const xs = o.oneSide ? [0.05, D] : [-D / 2, D / 2]; const xc = o.oneSide ? D / 2 : 0;
  for (let z = -len / 2; z <= len / 2 + 0.01; z += len / Math.round(len / 2.7)) for (const x of xs) g.add(box(0.08, H, 0.08, orange, x, H / 2, z));
  for (let l = 0; l <= levels; l++) { const y = 0.12 + l * (4.2 / levels); for (const x of xs) g.add(box(0.06, 0.11, len, blau, x, y, 0)); if (l < levels) g.add(box(D - 0.04, 0.03, len, blech, xc, y + 0.06, 0)); }
  const wm = waren(len, levels, seed, o.art, o.oneSide); const w = new THREE.Mesh(wm, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })); w.castShadow = w.receiveShadow = true; if (o.oneSide) w.position.x = 0.02; g.add(w);
  g.traverse(q => { if (q.isMesh) { q.castShadow = q.receiveShadow = true; } }); return g; }

// ---------- Auto (Parkplatz) ----------
function auto(col, r) { const g = new THREE.Group(); const lack = M({ color: col, roughness: 0.25, metalness: 0.5 }); const glas = M({ color: 0x1a2430, roughness: 0.05, metalness: 0.6 });
  g.add(box(1.8, 0.7, 4.2, lack, 0, 0.55, 0, 0.12)); g.add(box(1.6, 0.55, 2.2, glas, 0, 1.15, -0.2, 0.15)); g.add(box(1.5, 0.08, 2.0, lack, 0, 1.44, -0.2, 0.04));
  for (const [x, z] of [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]]) { const w = cyl(0.33, 0.33, 0.24, M({ color: 0x18181a, roughness: 0.8 }), x, 0.33, z, 16); w.rotation.z = Math.PI / 2; g.add(w); }
  g.add(box(1.5, 0.12, 0.04, M({ color: 0xf4f0d8, emissive: 0x6a6a50, emissiveIntensity: 0.3 }), 0, 0.65, 2.11)); g.rotation.y = (r() - 0.5) * 0.06; return g; }

export function buildBaumarkt(E, opt = {}) {
  const root = new THREE.Group(); root.name = 'baumarkt'; const X = opt.x ?? 1200; root.position.set(X, 0, 0); E.scene.add(root); const add = (...o) => { o.forEach(k => root.add(k)); return o[0]; };
  const BM = { root, X, W: (x, y, z) => new THREE.Vector3(X + x, y, z) }; const r = rng(opt.seed ?? 303);
  const X0 = -15, X1 = 15, Z0 = -35, Z1 = 9, DACH = 8;
  // Boden
  { const bt = betonTex(); bt.repeat.set(30 / 4, 44 / 4); const f = mesh(new THREE.PlaneGeometry(30, 44), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.32, metalness: 0.05, envMapIntensity: 0.8 })); f.rotation.x = -Math.PI / 2; f.position.set(0, 0, (Z0 + Z1) / 2); f.castShadow = false; add(f);
    // gelbe Gang-Markierungen am Hauptgang
    const gel = M({ color: 0xf2c418, roughness: 0.5 }); for (const s of [-1, 1]) { const l = box(0.1, 0.005, 38, gel, s * 2.6, 0.003, -14); l.castShadow = false; add(l); } }
  // Wände (Paneele) + orange Leitband
  { const pm = new THREE.MeshStandardMaterial({ map: paneelTex(), roughness: 0.7 }); const band = M({ color: ORANGE, roughness: 0.5 });
    const wand = (w, x, z, ry) => { const t = pm.map.clone(); t.needsUpdate = true; t.repeat.set(w / 4, DACH / 4); const m = mesh(new THREE.PlaneGeometry(w, DACH), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); m.position.set(x, DACH / 2, z); m.rotation.y = ry; m.castShadow = false; add(m); const b = mesh(new THREE.PlaneGeometry(w, 0.6), band); b.position.set(x + Math.sin(ry) * 0.02, 5.4, z + Math.cos(ry) * 0.02); b.rotation.y = ry; b.castShadow = false; add(b); };
    wand(30, 0, Z0, 0); wand(44, X0, (Z0 + Z1) / 2, Math.PI / 2); wand(44, X1, (Z0 + Z1) / 2, -Math.PI / 2);
    // Vorderwand innen links/rechts der Glasfront (x ±6 … ±15)
    for (const s of [-1, 1]) { const w = 9; const t = pm.map.clone(); t.needsUpdate = true; t.repeat.set(w / 4, 2); const m = mesh(new THREE.PlaneGeometry(w, DACH), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); m.position.set(s * 10.5, DACH / 2, Z1); m.rotation.y = Math.PI; m.castShadow = false; add(m); }
    add(box(12, DACH - 4.2, 0.2, pm, 0, 4.2 + (DACH - 4.2) / 2, Z1 + 0.05));   // Sturz über der Glasfront
    const ban = schild([['HERZLICH WILLKOMMEN', 120, 0.5, '#ffffff']], 7, 0.8, { w: 1600, h: 180, bg: '#f07a1a' }); ban.position.set(0, 5.0, Z1 - 0.08); ban.rotation.y = Math.PI; add(ban);
    // Außenhülle (damit draußen nichts offen ist)
    const aus = M({ color: 0xdadcde, roughness: 0.8 }); add(box(30.4, DACH + 0.6, 0.2, aus, 0, (DACH + 0.6) / 2, Z0 - 0.15)); for (const s of [-1, 1]) add(box(0.2, DACH + 0.6, 44.4, aus, s * 15.15, (DACH + 0.6) / 2, (Z0 + Z1) / 2)); }
  // Dach: Trapezblech innen, drei Lichtbänder, LED-Leuchtbänder, Stahlträger
  { const tm = trapezTex(); tm.repeat.set(30 / 2, 1); const d = mesh(new THREE.PlaneGeometry(30, 44), new THREE.MeshStandardMaterial({ map: tm, roughness: 0.6, metalness: 0.4, side: THREE.DoubleSide })); d.rotation.x = Math.PI / 2; d.position.set(0, DACH, (Z0 + Z1) / 2); d.castShadow = false; add(d);
    const lb = new THREE.MeshBasicMaterial({ color: 0xeaf4ff }); for (const x of [-8, 0, 8]) { const p = mesh(new THREE.PlaneGeometry(1.8, 40), lb); p.rotation.x = Math.PI / 2; p.position.set(x, DACH - 0.02, -13); p.castShadow = false; add(p); }
    const stahl = M({ color: 0x5a6068, roughness: 0.5, metalness: 0.6 }); for (let z = Z0 + 2; z < Z1; z += 5) { const t = box(30, 0.5, 0.18, stahl, 0, DACH - 0.35, z); t.castShadow = false; add(t); }
    const led = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf4f8ff, emissiveIntensity: 1.6 }); for (const x of [-12, -4.5, 4.5, 12]) for (let z = Z0 + 3; z < Z1 - 1; z += 4.2) { const l = box(0.18, 0.06, 3.0, led, x, 6.6, z); l.castShadow = false; add(l); add(cyl(0.006, 0.006, 1.3, stahl, x, 7.3, z, 4)); } }
  // Hochregale: drei Gänge je Seite (x ±4,5 / ±8,5 / ±12,5), Wandregale x ±14,3 – von z −33 bis −11
  { const LEN = 22, ZC = -22; const rows = [[-4.5, 'gemischt'], [-8.5, 'gemischt'], [4.5, 'gemischt'], [8.5, 'gemischt'], [-12.3, 'gemischt'], [12.3, 'gemischt']];
    rows.forEach(([x, art], i) => { const g = regal(LEN, 400 + i * 17, { art }); g.position.set(x, 0, ZC); add(g); });
    for (const s of [-1, 1]) { const g = regal(LEN, 470 + s, { oneSide: true }); g.position.set(s * 14.9, 0, ZC); g.rotation.y = s > 0 ? Math.PI : 0; add(g); }
    // Gang-Schilder über den Gängen
    const GANG = [['🔧 WERKZEUG', -6.5], ['🔩 SCHRAUBEN', -10.5], ['🪵 HOLZ', -13.6], ['💡 ELEKTRO', 6.5], ['🌱 GARTEN', 10.5], ['🔌 LAMPEN', 13.6]];
    for (const [t, x] of GANG) { const sc = schild([[t, 96, 0.52, '#ffffff']], 2.4, 0.6, { w: 800, h: 200, bg: '#1e5ad8' }); sc.position.set(x, 5.6, -10.6); add(sc); const b = sc.clone(); b.rotation.y = Math.PI; b.position.z = -10.62; add(b); add(cyl(0.008, 0.008, 2.1, M({ color: 0x5a6068 }), x - 1, 6.95, -10.6, 4), cyl(0.008, 0.008, 2.1, M({ color: 0x5a6068 }), x + 1, 6.95, -10.6, 4)); }
    // Kopf-Aufsteller (Aktionsware) am Hauptgang
    for (const [x, t, c] of [[-3.2, 'LICHTERKETTEN −20 %', '#d8241e'], [3.2, 'BLUMENKÄSTEN', '#2a9a4a']]) { const kg = new THREE.Group(); kg.position.set(x, 0, -10.2); add(kg); kg.add(box(1.2, 1.4, 0.8, M({ color: 0xf4f0e8, roughness: 0.6 }), 0, 0.7, 0)); const sc = schild([[t, 70, 0.5, '#ffffff']], 1.2, 0.35, { w: 800, h: 230, bg: c }); sc.position.set(0, 1.6, 0.41); kg.add(sc);
      for (let i = 0; i < 6; i++) kg.add(box(0.3, 0.2, 0.25, M({ color: [0xd8b88a, 0x2a9a4a, 0xf4f0e6][i % 3] }), -0.4 + (i % 3) * 0.4, 1.5, -0.2 + Math.floor(i / 3) * 0.3)); } }
  // Sanitär-Ausstellung links vorne: Fliesenwand, Podest mit drei Klos, zwei Duschkabinen, Boiler, Waschbecken
  { const SX = -14.2; const fw = mesh(new THREE.PlaneGeometry(10, 3.2), new THREE.MeshStandardMaterial({ map: (() => { const t = fliesenTex('#f2f4f4', '#c4c8ca', 8); t.repeat.set(5, 1.6); return t; })(), roughness: 0.15 })); fw.position.set(SX + 0.02, 1.6, -4); fw.rotation.y = Math.PI / 2; fw.castShadow = false; add(fw);
    const fw2 = mesh(new THREE.PlaneGeometry(10, 0.5), new THREE.MeshStandardMaterial({ map: (() => { const t = fliesenTex('#2a6a8a', '#1a4a6a', 4); t.repeat.set(10, 0.5); return t; })(), roughness: 0.2 })); fw2.position.set(SX + 0.025, 3.0, -4); fw2.rotation.y = Math.PI / 2; add(fw2);
    const pod = box(2.2, 0.18, 9.5, M({ color: 0xe8e4dc, roughness: 0.4 }), SX + 1.15, 0.09, -4); add(pod);
    BM.KLOS = []; for (const z of [-8.0, -6.4, -4.8]) { const k = toilette(); k.position.set(SX + 0.5, 0.18, z); k.rotation.y = Math.PI / 2; add(k); BM.KLOS.push(k);
      const p = schild([['149 €', 90, 0.5, '#d8241e']], 0.36, 0.16, { w: 360, h: 160, bg: '#ffe14a' }); p.position.set(SX + 1.0, 0.6, z + 0.35); p.rotation.y = Math.PI / 2 - 0.2; add(p); add(cyl(0.01, 0.01, 0.42, M({ color: 0x8a8e92, metalness: 0.9 }), SX + 1.0, 0.39, z + 0.35, 6)); }
    BM.DUSCHEN = []; for (const z of [-2.6, -1.0]) { const d = duschkabine(); d.position.set(SX + 0.7, 0.18, z); d.rotation.y = Math.PI / 2; add(d); BM.DUSCHEN.push(d); }
    const boiler = cyl(0.25, 0.25, 0.9, M({ color: 0xf4f4f0, roughness: 0.3 }), SX + 0.3, 2.0, 0.5, 24); add(boiler); add(sphere(0.25, M({ color: 0xf4f4f0, roughness: 0.3 }), SX + 0.3, 2.45, 0.5, 20), sphere(0.25, M({ color: 0xf4f4f0, roughness: 0.3 }), SX + 0.3, 1.55, 0.5, 20)); add(cyl(0.05, 0.05, 0.02, M({ color: 0x2a9ad8, emissive: 0x2a9ad8, emissiveIntensity: 0.6 }), SX + 0.55, 2.1, 0.5, 14)).children; BM.BOILER = new THREE.Vector3(SX + 0.3, 2.0, 0.5);
    const wb = new THREE.Group(); wb.position.set(SX + 0.35, 0.18, -9.4); wb.rotation.y = Math.PI / 2; add(wb); wb.add(box(0.6, 0.18, 0.45, weissKeramik(), 0, 0.82, 0, 0.05), box(0.3, 0.8, 0.2, weissKeramik(), 0, 0.4, -0.1, 0.05)); wb.add(cyl(0.02, 0.02, 0.2, M({ color: 0xdfe3e6, metalness: 0.95, roughness: 0.15 }), 0, 1.0, -0.15, 8));
    const spm = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.8), M({ color: 0xcfe0ea, metalness: 0.95, roughness: 0.05 })); spm.position.set(SX + 0.03, 1.6, -9.4); spm.rotation.y = Math.PI / 2; add(spm);
    const sc = schild([['🚽 SANITÄR', 110, 0.52, '#ffffff']], 2.6, 0.62, { w: 840, h: 200, bg: '#2a6a8a' }); sc.position.set(-9.5, 4.6, -4); sc.rotation.y = Math.PI / 2; add(sc); add(cyl(0.008, 0.008, 3.4, M({ color: 0x5a6068 }), -9.5, 6.6, -5.1, 4), cyl(0.008, 0.008, 3.4, M({ color: 0x5a6068 }), -9.5, 6.6, -2.9, 4));
    // Regal mit Sanitärteilen im Rücken der Ausstellung (Blick von den Klos Richtung Gang)
    const g = regal(8, 512, { oneSide: true, levels: 3 }); g.position.set(-5.2, 0, -4.4); g.rotation.y = Math.PI; g.scale.y = 0.6; add(g); }
  // Farben rechts vorne: hohe Farbwand (Eimer), Mischmaschine, Farbfächer-Aufsteller
  { const g = regal(10, 620, { oneSide: true, art: 'farben', levels: 5 }); g.position.set(14.9, 0, -4); g.rotation.y = Math.PI; add(g);
    const g2 = regal(8, 640, { art: 'farben', levels: 4 }); g2.position.set(5.4, 0, -4.4); g2.scale.y = 0.62; add(g2);
    const mm = new THREE.Group(); mm.position.set(11.2, 0, 0.2); mm.rotation.y = -Math.PI / 2; add(mm); mm.add(box(1.2, 1.5, 0.8, M({ color: 0xf4f4f0, roughness: 0.4 }), 0, 0.75, 0, 0.04), box(1.1, 0.35, 0.7, M({ color: BLAU, roughness: 0.4 }), 0, 1.7, 0, 0.04)); const ms = schild([['FARBMISCHUNG', 60, 0.5, '#ffffff']], 1.0, 0.18, { w: 600, h: 110, bg: '#1e5ad8' }); ms.position.set(0, 1.7, 0.36); mm.add(ms);
    const fa = new THREE.Group(); fa.position.set(8.4, 0, 0.6); add(fa); fa.add(box(1.4, 1.9, 0.08, M({ color: 0xf4f4f0, roughness: 0.5 }), 0, 0.95, 0)); for (let i = 0; i < 48; i++) { const c = new THREE.Color().setHSL((i % 12) / 12, 0.65, 0.35 + Math.floor(i / 12) * 0.13); fa.add(box(0.1, 0.24, 0.01, M({ color: c, roughness: 0.6 }), -0.6 + (i % 12) * 0.108, 0.6 + Math.floor(i / 12) * 0.28, 0.05)); }
    const sc = schild([['🎨 FARBEN', 110, 0.52, '#ffffff']], 2.6, 0.62, { w: 840, h: 200, bg: '#d8241e' }); sc.position.set(9.5, 4.6, -4); sc.rotation.y = -Math.PI / 2; add(sc); add(cyl(0.008, 0.008, 3.4, M({ color: 0x5a6068 }), 9.5, 6.6, -5.1, 4), cyl(0.008, 0.008, 3.4, M({ color: 0x5a6068 }), 9.5, 6.6, -2.9, 4));
    // Eimer-Pyramide als Aktion
    for (let i = 0; i < 10; i++) { const lay = i < 4 ? 0 : i < 7 ? 1 : i < 9 ? 2 : 3; const k = [0, 4, 7, 9][lay]; const e = farbeimer([0xc8342a, 0xf4f0e6, 0x2a6a4a, 0xf0b020][lay], 1.3); e.position.set(7.0 + (i - k - (3 - lay) / 2) * 0.33 + 0.5, lay * 0.31, 2.2); add(e); } }
  // Kassen
  { BM.KASSEN = []; for (const x of [-9, -5.5, 6.5]) { const kg = new THREE.Group(); kg.position.set(x, 0, 5.0); add(kg); kg.add(box(0.9, 0.9, 3.2, M({ color: 0x3a3e44, roughness: 0.5 }), 0, 0.45, 0, 0.03), box(0.6, 0.04, 2.6, M({ color: 0x1a1a1c, roughness: 0.7 }), 0, 0.92, -0.2));
      kg.add(box(0.3, 0.25, 0.3, M({ color: 0x2a2a2e, roughness: 0.4 }), 0.25, 1.05, 1.2), box(0.3, 0.2, 0.02, new THREE.MeshStandardMaterial({ color: 0x3a8ad8, emissive: 0x2a6ab0, emissiveIntensity: 0.5 }), 0.25, 1.3, 1.1)); kg.add(cyl(0.03, 0.03, 1.6, M({ color: 0x8a8e92, metalness: 0.8 }), -0.4, 0.8 + 0.8, 1.5, 8));
      const nr = schild([[String(BM.KASSEN.length + 1), 150, 0.55, '#ffffff']], 0.3, 0.3, { w: 256, h: 256, bg: '#f07a1a' }); nr.position.set(-0.4, 2.55, 1.5); kg.add(nr); const nr2 = nr.clone(); nr2.rotation.y = Math.PI; nr2.position.z = 1.49; kg.add(nr2); BM.KASSEN.push(kg); } }
  // Glasfront mit Schiebetür (z = 9)
  { const gm = new THREE.MeshStandardMaterial({ color: 0xcfe4ec, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }); const mul = M({ color: 0x3a3e44, metalness: 0.6, roughness: 0.35 });
    for (const [x0, x1] of [[-6, -1.6], [1.6, 6]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 4.2), gm); p.position.set((x0 + x1) / 2, 2.1, Z1); add(p); }
    for (let x = -6; x <= 6.01; x += 1.5) add(box(0.08, 4.2, 0.12, mul, x, 2.1, Z1)); add(box(12, 0.12, 0.14, mul, 0, 4.2, Z1), box(12, 0.08, 0.14, mul, 0, 0.04, Z1));
    const fl = []; for (const s of [-1, 1]) { const f = new THREE.Group(); add(f); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), gm); p.position.y = 1.3; f.add(p); f.add(box(1.6, 0.06, 0.06, mul, 0, 2.6, 0), box(0.06, 2.6, 0.06, mul, s * 0.78, 1.3, 0)); fl.push([f, s]); }
    add(box(3.4, 0.35, 0.3, mul, 0, 2.8, Z1)); BM.tuer = (k) => fl.forEach(([f, s]) => f.position.set(s * (0.8 + 1.5 * k), 0, Z1 + 0.05)); BM.tuer(0);
    // Außenfassade (orange Streifen + Schild)
    const aus = M({ color: 0xe4e4e0, roughness: 0.85 }); for (const s of [-1, 1]) add(box(9, DACH + 0.6, 0.3, aus, s * 10.5, (DACH + 0.6) / 2, Z1 + 0.2)); add(box(12, DACH - 4.2 + 0.6, 0.3, aus, 0, 4.2 + (DACH - 4.2 + 0.6) / 2, Z1 + 0.25));
    add(box(30.4, 0.9, 0.34, M({ color: ORANGE, roughness: 0.5 }), 0, DACH - 0.2, Z1 + 0.3)); const ws = schild([['WERKHOF', 230, 0.45, '#ffffff'], ['BAUMARKT', 90, 0.84, '#ffe14a']], 9, 2.2, { w: 1600, h: 400, bg: '#1e5ad8' }); ws.position.set(0, 6.0, Z1 + 0.42); add(ws);
    add(box(4.5, 0.15, 2.6, mul, 0, 3.2, Z1 + 1.3)); }
  // Draußen: Parkplatz, Autos, Einkaufswagen-Box, Bäume, Laternen, Häuserring, Hügel
  { const am = new THREE.MeshStandardMaterial({ map: asphalt(), roughness: 0.95 }); am.map.repeat.set(60, 60); const a = mesh(new THREE.PlaneGeometry(400, 400), am); a.rotation.x = -Math.PI / 2; a.position.set(0, -0.015, 0); a.castShadow = false; add(a);
    const gw = M({ color: 0xb8b2a6, roughness: 0.9 }); add(box(40, 0.12, 2.5, gw, 0, 0.06, Z1 + 1.4)).castShadow = false;
    const lm = M({ color: 0xf2f0e8, roughness: 0.6 }); for (let i = -7; i <= 7; i++) for (const z of [15, 23]) { const l = box(0.1, 0.01, 5, lm, i * 2.6, 0.0, z); l.castShadow = false; add(l); }
    const COLS = [0xd8241e, 0x2a2a2e, 0xf4f4f0, 0x3a6ad8, 0x8a8e92, 0x2a6a4a, 0xe8c040, 0x5a2a2a]; for (let i = -7; i < 7; i++) for (const z of [15, 23]) { if (r() < 0.35 || (Math.abs(i * 2.6 + 1.3) < 3 && z === 15)) continue; const c = auto(COLS[Math.floor(r() * 8)], r); c.position.set(i * 2.6 + 1.3, 0, z); c.rotation.y += r() < 0.5 ? 0 : Math.PI; add(c); }
    const wb = new THREE.Group(); wb.position.set(8.5, 0, 12); add(wb); wb.add(box(0.05, 2.4, 3.2, M({ color: 0x5a6068, metalness: 0.5 }), -1.5, 1.2, 0), box(3.2, 0.06, 3.4, M({ color: 0x5a6068, metalness: 0.5 }), 0, 2.4, 0)); for (let i = 0; i < 5; i++) { const w = einkaufswagen(); w.position.set(-1.0 + i * 0.2, 0, 0); w.rotation.y = Math.PI / 2; wb.add(w); }
    for (const [x, z] of [[-14, 19], [14, 19], [-20, 12], [20, 12], [-8, 28], [8, 28], [-24, 28], [24, 28]]) { const t = linde(r, 1.1); t.position.set(x, 0, z); add(t); }
    for (const x of [-11, -5.5, 5.5, 11]) for (const z of [19]) { const l = laterne(); l.position.set(x, 0, z); add(l); }
    const PUTZ = ['#f2e6cc', '#e8d2b0', '#f4ead8', '#dfe6d8', '#f0d8c8', '#e4d8e8', '#f6eed0', '#d8e2e8'], DA = [0xa8442e, 0x8a3a2a, 0xb4583a, 0x6a3a30, 0x9a4a3a];
    let xx = -46, k = 0; while (xx < 46) { const w = 7 + r() * 3; const hs = hinterhaus(w, 10, 9 + Math.floor(r() * 3) * 3, PUTZ[k % 8], DA[k % 5], r); hs.position.set(xx + w / 2, 0, 38); hs.rotation.y = Math.PI; add(hs); xx += w + 0.5; k++; }
    for (const s of [-1, 1]) { let zz = 34; let kk = 0; while (zz > -44) { const w = 8 + r() * 2; const hs = hinterhaus(w, 10, 8 + Math.floor(r() * 3) * 3, PUTZ[(kk + 3) % 8], DA[(kk + 2) % 5], r); hs.position.set(s * 30, 0, zz - w / 2); hs.rotation.y = -s * Math.PI / 2; add(hs); zz -= w + 0.5; kk++; } }
    const hm = M({ color: 0x5a7a4a, roughness: 1 }); for (let i = 0; i < 14; i++) { const a2 = i / 14 * Math.PI * 2; const h = sphere(40, hm, Math.cos(a2) * 150, -22, Math.sin(a2) * 150 - 10, 16); h.castShadow = false; add(h); } }
  // Licht in der Halle (ergänzend zum Tageslicht): großflächig weich
  { const pl = new THREE.PointLight(0xf4f8ff, 2.2, 40, 1.2); pl.position.set(-8, 6.0, -3); add(pl); const pl2 = new THREE.PointLight(0xf4f8ff, 2.2, 40, 1.2); pl2.position.set(8, 6.0, -3); add(pl2); const pl3 = new THREE.PointLight(0xf4f8ff, 1.8, 40, 1.2); pl3.position.set(0, 6.0, 4); add(pl3); BM.lichter = [pl, pl2, pl3]; }
  root.traverse(o => { if (o.isMesh && o.material?.transparent) o.castShadow = false; });
  return BM; }
