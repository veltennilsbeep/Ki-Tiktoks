// Staffel 2 Lena F9 – Flur in Lenas Wohnung (FX = −100): geschlossener Gang, kein Blick nach draußen (Milchglasfenster am Ende).
// Gang x −0,75 … 0,75, z −3,2 … 3,2, Höhe 2,5. Garderobe links (z ≈ 0,9), Kommode rechts (z ≈ −0,6), Heizkörper links (z ≈ −1,6), Türen seitlich, Läufer in der Mitte.
import * as THREE from 'three';
import { T, M, box, cyl, sphere, rng } from './tex.js';
export const FX = -100;
const FW = 0.75, FL = 3.2, FH = 2.5;
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
function wallTex() { const [c, x] = cv(512, 512); const r = rng(81); x.fillStyle = '#efe6d8'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 12000; i++) { const v = (r() - 0.5) * 0.06; x.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; x.fillRect(r() * 512, r() * 512, 3, 3); }
  for (let i = 0; i < 9; i++) { x.strokeStyle = 'rgba(200,170,140,0.18)'; x.lineWidth = 10; x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 512); x.stroke(); } return ctex(c, 3, 1.5); }
function runnerTex() { const [c, x] = cv(256, 1024); x.fillStyle = '#8a2a3a'; x.fillRect(0, 0, 256, 1024); x.fillStyle = '#e8c87a'; x.fillRect(12, 12, 232, 1000); x.fillStyle = '#7a2232'; x.fillRect(22, 22, 212, 980);
  for (let j = 0; j < 8; j++) { const y = 70 + j * 125; x.fillStyle = '#e8c87a'; x.beginPath(); x.moveTo(128, y - 45); x.lineTo(180, y); x.lineTo(128, y + 45); x.lineTo(76, y); x.closePath(); x.fill(); x.fillStyle = '#2a4a6a'; x.beginPath(); x.moveTo(128, y - 25); x.lineTo(155, y); x.lineTo(128, y + 25); x.lineTo(101, y); x.closePath(); x.fill(); }
  const r = rng(5); for (let i = 0; i < 6000; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.12})`; x.fillRect(r() * 256, r() * 1024, 2, 2); } return ctex(c); }
function photoTex(seed) { const [c, x] = cv(128, 160); const r = rng(seed); const g = x.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, ['#8ac0f0', '#f0c08a', '#a0d890'][seed % 3]); g.addColorStop(1, ['#3a7a3a', '#c87a4a', '#4a7ab0'][seed % 3]); x.fillStyle = g; x.fillRect(0, 0, 128, 160);
  for (let i = 0; i < 2 + seed % 2; i++) { const px = 30 + i * 34 + r() * 10; x.fillStyle = ['#f0c8a0', '#e8b890', '#d8a880'][i % 3]; x.beginPath(); x.arc(px, 78, 13, 0, 7); x.fill(); x.fillStyle = ['#d65a8a', '#4a7ad8', '#f0c02a', '#5ab05a'][(i + seed) % 4]; x.fillRect(px - 15, 92, 30, 50); }
  if (seed === 2) { x.fillStyle = '#e8963a'; x.beginPath(); x.ellipse(64, 130, 26, 16, 0, 0, 7); x.fill(); x.beginPath(); x.arc(84, 116, 11, 0, 7); x.fill(); }
  return ctex(c); }
export function buildFlur(E) { const root = new THREE.Group(); root.name = 'Flur'; root.position.set(FX, 0, 0); E.scene.add(root); const A = { root };
  const wallM = M({ map: wallTex(), roughness: 0.9 }); const white = M({ color: 0xf6f2ea, roughness: 0.5 }); const wood = M({ color: 0x8a5a36, roughness: 0.55 }); const dark = M({ color: 0x3a2a22, roughness: 0.5 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(FW * 2, FL * 2), M({ map: T.planks(0xb07a4a, 1.2, 5, 4), roughness: 0.45 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; root.add(fl);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(FW * 2, FL * 2), M({ color: 0xf8f6f2, roughness: 0.95 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = FH; root.add(ceil);
  const wall = (w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, FH), wallM); m.position.set(x, FH / 2, z); m.rotation.y = ry; m.receiveShadow = true; root.add(m); };
  wall(FL * 2, -FW, 0, Math.PI / 2); wall(FL * 2, FW, 0, -Math.PI / 2); wall(FW * 2, 0, -FL, 0); wall(FW * 2, 0, FL, Math.PI);
  // Fußleisten
  for (const sx of [-1, 1]) root.add(box(0.02, 0.08, FL * 2, white, sx * (FW - 0.01), 0.04, 0)); for (const sz of [-1, 1]) root.add(box(FW * 2, 0.08, 0.02, white, 0, 0.04, sz * (FL - 0.01)));
  // Läufer
  const run = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 4.6), M({ map: runnerTex(), roughness: 0.95 })); run.rotation.x = -Math.PI / 2; run.position.set(0, 0.004, -0.2); run.receiveShadow = true; root.add(run); A.runner = run;
  // Milchglasfenster am Ende (z = −FL), warm leuchtend
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.1), new THREE.MeshStandardMaterial({ color: 0xfff6e8, emissive: 0xfff0d8, emissiveIntensity: 0.85, roughness: 0.3 })); win.position.set(0, 1.45, -FL + 0.012); root.add(win);
  root.add(box(0.8, 0.05, 0.05, white, 0, 0.88, -FL + 0.03), box(0.8, 0.05, 0.05, white, 0, 2.02, -FL + 0.03), box(0.05, 1.2, 0.05, white, -0.38, 1.45, -FL + 0.03), box(0.05, 1.2, 0.05, white, 0.38, 1.45, -FL + 0.03), box(0.03, 1.1, 0.03, white, 0, 1.45, -FL + 0.03));
  root.add(box(0.9, 0.04, 0.16, white, 0, 0.86, -FL + 0.08)); const pot = new THREE.Group(); pot.position.set(0.25, 0.88, -FL + 0.09); root.add(pot); pot.add(cyl(0.06, 0.05, 0.11, M({ color: 0xd8704a, roughness: 0.7 }), 0, 0.055, 0, 14)); for (let i = 0; i < 7; i++) { const l = sphere(0.05, M({ color: 0x3a8a3a, roughness: 0.7 }), Math.cos(i) * 0.04, 0.15 + (i % 3) * 0.03, Math.sin(i) * 0.03, 8); l.scale.set(0.5, 1.2, 0.3); l.rotation.z = Math.cos(i * 2) * 0.6; pot.add(l); }
  // Türen (Zarge, Blatt, Klinke): links Bad (z −0,6), rechts Lenas Zimmer (z 1,8) mit Türschild, rechts Küche (z −2,2), hinten Wohnungstür (z = +FL)
  const door = (x, z, ry, col, sign) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g); g.add(box(0.86, 2.04, 0.04, M({ color: col, roughness: 0.55 }), 0, 1.02, 0.0)); for (const sx of [-1, 1]) g.add(box(0.06, 2.12, 0.06, white, sx * 0.46, 1.06, 0.01)); g.add(box(0.98, 0.06, 0.06, white, 0, 2.1, 0.01));
    g.add(box(0.12, 0.02, 0.05, M({ color: 0xc8c8c8, metalness: 0.85, roughness: 0.25 }), -0.32, 1.02, 0.045)); g.add(box(0.04, 0.12, 0.012, M({ color: 0xc8c8c8, metalness: 0.85, roughness: 0.25 }), -0.36, 1.0, 0.026));
    for (const [y, h] of [[0.55, 0.7], [1.5, 0.8]]) { g.add(box(0.62, h, 0.008, M({ color: new THREE.Color(col).multiplyScalar(0.94), roughness: 0.6 }), 0, y, 0.022)); }
    if (sign) { const [c, x2] = cv(256, 128); x2.fillStyle = '#ffd8e8'; x2.beginPath(); x2.roundRect(4, 4, 248, 120, 30); x2.fill(); x2.fillStyle = '#5a2a4a'; x2.font = 'bold 40px Poppins, sans-serif'; x2.textAlign = 'center'; x2.fillText(sign, 128, 78); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.15), new THREE.MeshStandardMaterial({ map: ctex(c), roughness: 0.7 })); p.position.set(0, 1.55, 0.03); g.add(p); }
    return g; };
  door(-FW + 0.02, -0.6, Math.PI / 2, 0xf4f0e8, 'BAD 🛁'); A.lenaDoor = door(FW - 0.02, 1.8, -Math.PI / 2, 0xf4f0e8, 'LENA 🐾'); door(FW - 0.02, -2.2, -Math.PI / 2, 0xf4f0e8, null); door(0, FL - 0.02, Math.PI, 0x7a5a42, null);
  // Garderobe links (z 0,9): Brett mit Haken, Jacken, Schal, Mütze; darunter Schuhbank mit Turnschuhen
  const gar = new THREE.Group(); gar.position.set(-FW + 0.02, 0, 0.9); gar.rotation.y = Math.PI / 2; root.add(gar); A.garderobe = gar; gar.add(box(1.2, 0.14, 0.03, wood, 0, 1.72, 0.015)); gar.add(box(1.2, 0.03, 0.26, wood, 0, 1.9, 0.13));
  const JC = [0x2a4a7a, 0x6a6a3a, 0xc8445a, 0x3a3a40]; for (let i = 0; i < 4; i++) { const hx = -0.45 + i * 0.3; gar.add(cyl(0.008, 0.008, 0.07, M({ color: 0xb0b0b0, metalness: 0.8, roughness: 0.3 }), hx, 1.72, 0.06, 8)).children; const j = new THREE.Group(); j.position.set(hx, 1.7, 0.1); gar.add(j);
    const jm = M({ color: JC[i], roughness: 0.85 }); const b = box(0.32, 0.72, 0.12, jm, 0, -0.38, 0.0, 0.05); b.scale.set(1, 1, 1); j.add(b); j.add(box(0.12, 0.6, 0.1, jm, -0.17, -0.36, 0.0, 0.04)); j.add(box(0.12, 0.6, 0.1, jm, 0.17, -0.36, 0.0, 0.04)); j.rotation.z = (i % 2 ? 1 : -1) * 0.04; if (i === 2) j.add(box(0.09, 0.8, 0.03, M({ color: 0xf0d84a, roughness: 0.9 }), 0.05, -0.32, 0.075, 0.01)); }
  gar.add(cyl(0.1, 0.11, 0.1, M({ color: 0xe86a8a, roughness: 0.95 }), 0.35, 1.97, 0.12, 16)); gar.add(sphere(0.04, M({ color: 0xffffff, roughness: 1 }), 0.35, 2.05, 0.12, 10));
  gar.add(box(1.0, 0.04, 0.32, wood, 0, 0.42, 0.18)); for (const sx of [-1, 1]) gar.add(box(0.04, 0.42, 0.3, wood, sx * 0.48, 0.21, 0.18)); gar.add(box(0.96, 0.03, 0.28, wood, 0, 0.12, 0.18));
  for (let i = 0; i < 3; i++) { const sh = new THREE.Group(); sh.position.set(-0.3 + i * 0.28, 0.135, 0.18); sh.rotation.y = 0.2 * (i - 1); gar.add(sh); const c = [0x2a2a30, 0x6a4a2a, 0xe8e8e8][i]; for (const sx of [-1, 1]) { sh.add(box(0.075, 0.06, 0.2, M({ color: c, roughness: 0.6 }), sx * 0.045, 0.03, 0, 0.025)); sh.add(box(0.077, 0.012, 0.205, M({ color: 0xf0f0f0 }), sx * 0.045, 0.006, 0, 0.004)); } }
  // Kommode rechts (z −0,6) mit Schlüsselschale, Spiegel darüber
  const ko = new THREE.Group(); ko.position.set(FW - 0.2, 0, -0.6); root.add(ko); A.kommode = ko; ko.add(box(0.38, 0.8, 0.9, white, 0, 0.4, 0, 0.02)); for (let i = 0; i < 3; i++) { ko.add(box(0.005, 0.2, 0.84, M({ color: 0xe8e2d8, roughness: 0.5 }), -0.19, 0.16 + i * 0.25, 0)); ko.add(box(0.02, 0.025, 0.12, M({ color: 0xc8a050, metalness: 0.8, roughness: 0.3 }), -0.2, 0.2 + i * 0.25, 0)); }
  ko.add(cyl(0.08, 0.05, 0.03, M({ color: 0x5a8ab0, roughness: 0.3 }), 0, 0.815, 0.2, 18)); ko.add(box(0.05, 0.01, 0.02, M({ color: 0xd8c060, metalness: 0.9, roughness: 0.2 }), 0.01, 0.835, 0.2)); ko.add(cyl(0.07, 0.07, 0.24, M({ color: 0xf0e8f4, roughness: 0.2 }), 0, 0.92, -0.25, 16));
  for (let i = 0; i < 5; i++) { const f = sphere(0.035, M({ color: [0xf06a8a, 0xf0c02a, 0xffffff][i % 3], roughness: 0.6 }), Math.cos(i * 1.3) * 0.05, 1.08 + (i % 2) * 0.04, -0.25 + Math.sin(i * 1.3) * 0.05, 8); ko.add(f); }
  const mir = new THREE.Group(); mir.position.set(FW - 0.015, 1.5, -0.6); mir.rotation.y = -Math.PI / 2; root.add(mir); mir.add(box(0.62, 0.82, 0.03, M({ color: 0xd8b060, metalness: 0.7, roughness: 0.3 }), 0, 0, 0)); mir.add(box(0.54, 0.74, 0.01, new THREE.MeshStandardMaterial({ color: 0xc8d8e8, metalness: 0.92, roughness: 0.08 }), 0, 0, 0.02));
  // Heizkörper links (z −1,7)
  const hz = new THREE.Group(); hz.position.set(-FW + 0.06, 0.2, -1.75); root.add(hz); A.heizung = hz; for (let i = 0; i < 9; i++) hz.add(box(0.06, 0.55, 0.06, white, 0, 0.3, -0.36 + i * 0.09, 0.02)); hz.add(box(0.03, 0.03, 0.8, white, 0.0, 0.62, 0)); hz.add(cyl(0.025, 0.025, 0.06, M({ color: 0xf8f8f8 }), 0.05, 0.62, 0.42, 10));
  // Bilderrahmen (Familienfotos, eins mit Brösel)
  [[-1, 1.55, -0.35, 0], [-1, 1.62, -0.95, 1], [1, 1.6, 0.6, 2], [1, 1.5, 0.95, 0], [-1, 1.55, 2.3, 1], [1, 1.6, -1.4, 2]].forEach(([sx, y, z, k], i) => { const g = new THREE.Group(); g.position.set(sx * (FW - 0.012), y, z); g.rotation.y = -sx * Math.PI / 2; root.add(g); g.add(box(0.26, 0.32, 0.02, M({ color: [0x2a2a2a, 0xd8b060, 0xf8f8f8][i % 3], roughness: 0.4, metalness: i % 3 === 1 ? 0.6 : 0 }), 0, 0, 0)); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.26), new THREE.MeshStandardMaterial({ map: photoTex(k + i), roughness: 0.5 })); p.position.z = 0.012; g.add(p); });
  // Deckenlampen + Licht
  for (const z of [-1.8, 0.2, 2.0]) { root.add(cyl(0.14, 0.18, 0.08, new THREE.MeshStandardMaterial({ color: 0xfff6e8, emissive: 0xfff0d8, emissiveIntensity: 0.9 }), 0, FH - 0.05, z, 20)); const pl = new THREE.PointLight(0xffeed8, 0.55, 4.5, 1.6); pl.position.set(0, FH - 0.2, z); root.add(pl); }
  // Lichtschalter, Schlüsselbrett
  root.add(box(0.01, 0.08, 0.08, white, -FW + 0.006, 1.05, 1.62)); const kb = new THREE.Group(); kb.position.set(FW - 0.012, 1.45, 1.15); kb.rotation.y = -Math.PI / 2; root.add(kb); kb.add(box(0.3, 0.1, 0.02, wood, 0, 0, 0)); for (let i = 0; i < 3; i++) kb.add(box(0.012, 0.05, 0.008, M({ color: 0xd8c060, metalness: 0.9, roughness: 0.2 }), -0.08 + i * 0.08, -0.07, 0.02));
  root.traverse(o => { if (o.isMesh) { o.receiveShadow = true; if (o !== fl && o !== run && o !== ceil) o.castShadow = true; } }); [fl, ceil, run].forEach(o => { o.castShadow = false; });
  return A; }
