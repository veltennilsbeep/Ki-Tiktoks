// Staffel 2 Lena F10 – Wohnzimmer der Familie (WX = −200): geschlossener Raum, Fenster mit Gardinen (nachts Vorhänge zu, morgens leuchtende Gardinen – kein Blick nach draußen).
// Raum lokal x −2,4 … 2,4, z −2,0 … 2,0, Höhe 2,55. Hinten (z −2): Sideboard + Fernseher, links/rechts davon Fenster. Links (x −2,4): Sofa mit Kissen, Beistelltisch, Stehlampe.
// Rechts (x +2,4): Bücherregal, großer Standspiegel (A.spiegel), Musikbox auf Hocker. Vorne (z +2): Tür + Kommode mit Fotos. Mitte frei (Teppich zur Seite gerollt) = Tanzfläche.
// setWohn(A, 'nacht' | 'morgen') schaltet Vorhänge/Gardinen und Lampen.
import * as THREE from 'three';
import { T, M, box, cyl, sphere, rng } from './tex.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
export const WX = -200;
const RW = 2.4, RD = 2.0, RH = 2.55;
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
function wallTex() { const [c, x] = cv(512, 512); const r = rng(91); x.fillStyle = '#e9dcc6'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(255,248,236,0.35)'; x.fillRect(i * 64 + 4, 0, 26, 512); }
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(190,160,120,0.22)'; const cx = i * 64 + 17 + (j % 2) * 32, cy = j * 64 + 32; x.beginPath(); x.ellipse(cx, cy, 5, 9, 0, 0, 7); x.fill(); }
  for (let i = 0; i < 9000; i++) { const v = (r() - 0.5) * 0.05; x.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; x.fillRect(r() * 512, r() * 512, 2, 2); } return ctex(c, 4, 2); }
function rugTex() { const [c, x] = cv(512, 256); x.fillStyle = '#3a5a8a'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#e8d8b0'; x.lineWidth = 10; x.strokeRect(16, 16, 480, 224); x.strokeStyle = '#c84a5a'; x.lineWidth = 6; x.strokeRect(36, 36, 440, 184);
  for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#e8d8b0' : '#c84a5a'; x.beginPath(); const px = 86 + i * 68; x.moveTo(px, 90); x.lineTo(px + 26, 128); x.lineTo(px, 166); x.lineTo(px - 26, 128); x.closePath(); x.fill(); } return ctex(c); }
function bookTex(seed) { const [c, x] = cv(512, 128); const r = rng(seed); let px = 0; const C = ['#8a2a3a', '#2a4a7a', '#3a6a3a', '#d8a83a', '#6a3a7a', '#e8e0d0', '#2a2a30', '#c8603a'];
  while (px < 512) { const w = 14 + r() * 22, h = 80 + r() * 44; x.fillStyle = C[Math.floor(r() * C.length)]; x.fillRect(px, 128 - h, w - 2, h); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(px + 3, 128 - h + 12, w - 8, 3); x.fillRect(px + 3, 128 - h + 20, w - 8, 2); px += w; }
  return ctex(c); }
function photoTex(seed) { const [c, x] = cv(128, 160); const r = rng(seed + 40); const g = x.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, ['#8ac0f0', '#f0c08a', '#a0d890', '#f0a0c0'][seed % 4]); g.addColorStop(1, ['#3a7a3a', '#c87a4a', '#4a7ab0', '#7a4a8a'][seed % 4]); x.fillStyle = g; x.fillRect(0, 0, 128, 160);
  for (let i = 0; i < 2 + seed % 2; i++) { const px = 30 + i * 34 + r() * 10; x.fillStyle = ['#f0c8a0', '#e8b890', '#d8a880'][i % 3]; x.beginPath(); x.arc(px, 78, 13, 0, 7); x.fill(); x.fillStyle = ['#d65a8a', '#4a7ad8', '#f0c02a', '#5ab05a'][(i + seed) % 4]; x.fillRect(px - 15, 92, 30, 50); }
  if (seed % 3 === 2) { x.fillStyle = '#e8963a'; x.beginPath(); x.ellipse(64, 135, 24, 14, 0, 0, 7); x.fill(); x.beginPath(); x.arc(84, 121, 10, 0, 7); x.fill(); } return ctex(c); }
function sheerTex() { const [c, x] = cv(256, 512); const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#ffe8c8'); x.fillStyle = g; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(200,170,130,${0.08 + 0.06 * (i % 2)})`; x.fillRect(i * 16, 0, 7, 512); } // Falten
  x.fillStyle = 'rgba(170,150,130,0.12)'; for (let i = 0; i < 4; i++) x.fillRect(0, 120 + i * 100, 256, 3); return ctex(c); }

export function buildWohnzimmer(E) { const root = new THREE.Group(); root.name = 'Wohnzimmer'; root.position.set(WX, 0, 0); E.scene.add(root); const A = { root, lamps: [], lights: [] };
  const wallM = M({ map: wallTex(), roughness: 0.9 }); const white = M({ color: 0xf6f2ea, roughness: 0.5 }); const oak = M({ color: 0xa8784a, roughness: 0.55 }); const dark = M({ color: 0x2a2a30, roughness: 0.45 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, RD * 2), M({ map: T.planks(0xb88a5a, 2.4, 3, 7), roughness: 0.4, envMapIntensity: 0.5 })); fl.rotation.x = -Math.PI / 2; root.add(fl);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(RW * 2, RD * 2), M({ color: 0xf8f6f2, roughness: 0.95 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = RH; root.add(ceil);
  const wall = (w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, RH), wallM); m.position.set(x, RH / 2, z); m.rotation.y = ry; root.add(m); return m; };
  wall(RD * 2, -RW, 0, Math.PI / 2); wall(RD * 2, RW, 0, -Math.PI / 2); wall(RW * 2, 0, -RD, 0); wall(RW * 2, 0, RD, Math.PI);
  for (const sx of [-1, 1]) root.add(box(0.02, 0.09, RD * 2, white, sx * (RW - 0.01), 0.045, 0)); for (const sz of [-1, 1]) root.add(box(RW * 2, 0.09, 0.02, white, 0, 0.045, sz * (RD - 0.01)));
  root.add(box(RW * 2, 0.06, 0.04, white, 0, RH - 0.03, -RD + 0.02)); root.add(box(RW * 2, 0.06, 0.04, white, 0, RH - 0.03, RD - 0.02)); for (const sx of [-1, 1]) root.add(box(0.04, 0.06, RD * 2, white, sx * (RW - 0.02), RH - 0.03, 0));
  // aufgerollter Teppich an der rechten Wand (Platz zum Tanzen), daneben ein kleiner Läufer unter dem Sofa
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.0, 20), M({ map: rugTex(), roughness: 0.95 })); roll.rotation.z = Math.PI / 2; roll.position.set(0.9, 0.11, -1.55); root.add(roll); A.rolle = roll;
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), M({ color: 0xd8c8a8, roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(-1.7, 0.004, 0); root.add(rug);
  // --- hinten: Sideboard + Fernseher, zwei Fenster ---
  const sb = new THREE.Group(); sb.position.set(0, 0, -RD + 0.24); root.add(sb); sb.add(box(1.8, 0.5, 0.42, white, 0, 0.3, 0, 0.02)); for (let i = 0; i < 4; i++) { sb.add(box(0.42, 0.4, 0.005, M({ color: 0xeee8de, roughness: 0.45 }), -0.66 + i * 0.44, 0.3, 0.212)); sb.add(box(0.1, 0.015, 0.02, M({ color: 0xc8a050, metalness: 0.8, roughness: 0.3 }), -0.66 + i * 0.44, 0.44, 0.222)); }
  for (const sx of [-1, 1]) sb.add(cyl(0.02, 0.015, 0.05, oak, sx * 0.8, 0.025, 0, 8));
  const tv = new THREE.Group(); tv.position.set(0, 0.55, -0.02); sb.add(tv); tv.add(box(1.25, 0.72, 0.04, dark, 0, 0.5, 0, 0.01)); const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.19, 0.66), new THREE.MeshStandardMaterial({ color: 0x0a0a10, roughness: 0.15, metalness: 0.4 })); scr.position.set(0, 0.5, 0.021); tv.add(scr); A.tvScreen = scr;
  tv.add(box(0.3, 0.02, 0.18, dark, 0, 0.01, 0)); tv.add(box(0.06, 0.12, 0.04, dark, 0, 0.08, -0.01));
  sb.add(box(0.36, 0.06, 0.2, dark, -0.62, 0.58, 0.05, 0.01)); for (let i = 0; i < 3; i++) sb.add(box(0.12, 0.18, 0.02, M({ color: [0xd84a4a, 0x2a6ad0, 0x3ab06a][i] }), 0.55 + i * 0.05, 0.64, 0.02 + i * 0.03, 0.005));
  const potPlant = (p, s = 1, col = 0xd8704a) => { const g = new THREE.Group(); g.position.set(...p); g.scale.setScalar(s); root.add(g); g.add(cyl(0.12, 0.09, 0.24, M({ color: col, roughness: 0.7 }), 0, 0.12, 0, 16)); const lm = M({ color: 0x3a8a3a, roughness: 0.7 });
    for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), lm); l.scale.set(0.5, 1.4, 0.18); const a = i * 0.7; l.position.set(Math.cos(a) * 0.08, 0.38 + (i % 3) * 0.1, Math.sin(a) * 0.08); l.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5); g.add(l); } return g; };
  A.winGlow = []; A.vorhang = []; A.gardine = [];
  for (const sx of [-1, 1]) { const wx = sx * 1.6; const w = new THREE.Group(); w.position.set(wx, 0, -RD + 0.01); root.add(w);
    w.add(box(1.0, 0.06, 0.08, white, 0, 0.85, 0.03), box(1.0, 0.06, 0.08, white, 0, 2.15, 0.03), box(0.06, 1.36, 0.08, white, -0.47, 1.5, 0.03), box(0.06, 1.36, 0.08, white, 0.47, 1.5, 0.03), box(0.04, 1.3, 0.05, white, 0, 1.5, 0.03));
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.25), new THREE.MeshStandardMaterial({ color: 0x1a2240, emissive: 0xfff2dc, emissiveIntensity: 0, roughness: 0.3 })); gl.position.set(0, 1.5, 0.005); w.add(gl); A.winGlow.push(gl);
    w.add(box(1.1, 0.04, 0.2, white, 0, 0.84, 0.1)); w.add(cyl(0.012, 0.012, 1.5, M({ color: 0xc8a050, metalness: 0.8, roughness: 0.3 }), 0, 2.3, 0.14, 8)).children.at(-1).rotation.z = Math.PI / 2;
    // Gardine (morgens, leuchtet) und schwere Vorhänge (nachts zu)
    const ga = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.5, 24, 1), new THREE.MeshStandardMaterial({ map: sheerTex(), emissive: 0xffeed0, emissiveIntensity: 0.0, emissiveMap: sheerTex(), roughness: 0.9, side: THREE.DoubleSide }));
    { const p = ga.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.025 * Math.sin(p.getX(i) * 38)); ga.geometry.computeVertexNormals(); } ga.position.set(0, 1.52, 0.12); w.add(ga); A.gardine.push(ga);
    const vm = M({ color: 0x2a3a6a, roughness: 0.95, side: THREE.DoubleSide }); for (const s2 of [-1, 1]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 2.0, 20, 1), vm); const p = v.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.035 * Math.sin(p.getX(i) * 30)); v.geometry.computeVertexNormals();
      v.position.set(s2 * 0.27, 1.3, 0.16); v.userData.s = s2; w.add(v); A.vorhang.push(v); } }
  potPlant([-0.98, 0, -RD + 0.3], 1.0); potPlant([2.05, 0, 1.55], 1.2, 0xe8e0d0);
  // Bilder über dem Sideboard
  [[-0.45, 1.95, 0], [0, 2.05, 1], [0.45, 1.95, 2], [0.0, 1.8, 3]].slice(0, 3).forEach(([x, y, k], i) => { const g = new THREE.Group(); g.position.set(x, y + 0.1, -RD + 0.012); root.add(g); g.add(box(0.3, 0.36, 0.02, M({ color: [0x2a2a2a, 0xd8b060, 0xf8f8f8][i], roughness: 0.4 }), 0, 0, 0)); const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.3), M({ map: photoTex(k + 3), roughness: 0.6 })); ph.position.z = 0.012; g.add(ph); });
  // --- links: Sofa, Kissen, Decke, Beistelltisch, Stehlampe ---
  const so = new THREE.Group(); so.position.set(-RW + 0.48, 0, 0.1); so.rotation.y = Math.PI / 2; root.add(so); A.sofa = so; const fab = M({ color: 0x6a7a8a, roughness: 0.95 });
  so.add(box(2.1, 0.22, 0.86, fab, 0, 0.3, 0, 0.06)); so.add(box(2.1, 0.55, 0.22, fab, 0, 0.62, -0.34, 0.08)); for (const sx of [-1, 1]) so.add(box(0.2, 0.42, 0.86, fab, sx * 1.0, 0.45, 0, 0.07));
  for (let i = 0; i < 3; i++) so.add(box(0.62, 0.14, 0.6, M({ color: 0x75879a, roughness: 0.95 }), -0.66 + i * 0.66, 0.47, 0.06, 0.06)); for (const sx of [-1, 1]) so.add(cyl(0.025, 0.02, 0.18, oak, sx * 0.95, 0.09, sx * 0.3, 8));
  [[-0.7, 0xe8a0b8, 0.2], [0.75, 0xf0c02a, -0.25], [0.3, 0xffffff, 0.1]].forEach(([x, c, r]) => { const k = box(0.4, 0.38, 0.14, M({ color: c, roughness: 0.95 }), x, 0.72, -0.18, 0.06); k.rotation.set(-0.25, 0, r); so.add(k); });
  const dk = box(0.7, 0.06, 0.7, M({ color: 0xc84a5a, roughness: 1 }), 0.55, 0.57, 0.1, 0.03); dk.rotation.y = 0.2; so.add(dk);
  const st = new THREE.Group(); st.position.set(-RW + 0.35, 0, -1.4); root.add(st); st.add(cyl(0.25, 0.25, 0.03, oak, 0, 0.55, 0, 24)); st.add(cyl(0.025, 0.025, 0.55, oak, 0, 0.27, 0, 8)); st.add(cyl(0.16, 0.18, 0.02, oak, 0, 0.01, 0, 16));
  st.add(cyl(0.05, 0.05, 0.1, M({ color: 0xf0f0f0, roughness: 0.3 }), 0.08, 0.62, 0.05, 12)); st.add(box(0.18, 0.03, 0.12, M({ color: 0x2a4a7a, roughness: 0.6 }), -0.07, 0.58, -0.05, 0.005));
  const lampM = new THREE.MeshStandardMaterial({ color: 0xfff2dc, emissive: 0xffe0b0, emissiveIntensity: 0.9, roughness: 0.6, side: THREE.DoubleSide });
  const sl = new THREE.Group(); sl.position.set(-RW + 0.35, 0, 1.5); root.add(sl); sl.add(cyl(0.16, 0.18, 0.03, dark, 0, 0.015, 0, 18)); sl.add(cyl(0.015, 0.015, 1.5, M({ color: 0xc8a050, metalness: 0.8, roughness: 0.3 }), 0, 0.77, 0, 8));
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.3, 24, 1, true), lampM); shade.position.y = 1.58; sl.add(shade); A.lamps.push(shade); const slL = new THREE.PointLight(0xffd8a8, 0.8, 4.5, 1.6); slL.position.set(0, 1.5, 0); sl.add(slL); A.lights.push(slL);
  // --- rechts: Bücherregal, Standspiegel, Musikbox ---
  const br = new THREE.Group(); br.position.set(RW - 0.2, 0, -1.0); br.rotation.y = -Math.PI / 2; root.add(br); br.add(box(1.2, 2.0, 0.36, oak, 0, 1.0, 0, 0.01)); br.add(box(1.12, 1.92, 0.02, M({ color: 0x7a5432 }), 0, 1.0, -0.16));
  for (let i = 0; i < 5; i++) { br.add(box(1.12, 0.025, 0.32, oak, 0, 0.06 + i * 0.4, 0.01)); if (i < 4) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.3), M({ map: bookTex(i + 3), transparent: true, roughness: 0.8 })); b.position.set(0, 0.23 + i * 0.4, 0.16); br.add(b); } }
  for (const [x, y, c] of [[0.35, 1.0, 0xd84a7a], [-0.38, 1.82, 0x3ab0d0]]) br.add(sphere(0.06, M({ color: c, roughness: 0.3 }), x, y + 0.07, 0.05, 12));
  const sp = new THREE.Group(); sp.position.set(RW - 0.08, 0, 0.55); sp.rotation.y = -Math.PI / 2 + 0.12; root.add(sp); A.spiegel = sp; sp.add(box(0.72, 1.78, 0.05, M({ color: 0xd8b060, metalness: 0.7, roughness: 0.3 }), 0, 0.95, 0, 0.02));
  const mirM = new THREE.MeshStandardMaterial({ color: 0xd8e4ee, metalness: 0.95, roughness: 0.06, envMapIntensity: 1.2 }); const mg = new Reflector(new THREE.PlaneGeometry(0.64, 1.7), { textureWidth: 1024, textureHeight: 2720, color: 0xd8dce4 }); mg.position.set(0, 0.95, 0.03); sp.add(mg); A.spiegelGlas = mg;
  const mb = new THREE.Group(); mb.position.set(RW - 0.35, 0, 1.4); root.add(mb); A.musikbox = mb; mb.add(cyl(0.18, 0.18, 0.42, oak, 0, 0.21, 0, 20)); mb.add(box(0.3, 0.42, 0.18, dark, 0, 0.63, 0, 0.04));
  for (const y of [0.56, 0.72]) { const m = cyl(0.055, 0.055, 0.01, M({ color: 0x4a4a52, roughness: 0.6 }), 0, y, 0.092, 18); m.rotation.x = Math.PI / 2; mb.add(m); } const led = sphere(0.01, new THREE.MeshBasicMaterial({ color: 0x3aff8a }), 0.1, 0.8, 0.092, 8); mb.add(led);
  // --- vorne: Tür, Kommode mit Fotos, Heizkörper ---
  const door = new THREE.Group(); door.position.set(1.3, 0, RD - 0.02); door.rotation.y = Math.PI; root.add(door); door.add(box(0.86, 2.04, 0.04, M({ color: 0xf4f0e8, roughness: 0.55 }), 0, 1.02, 0)); for (const sx of [-1, 1]) door.add(box(0.06, 2.12, 0.06, white, sx * 0.46, 1.06, 0.01)); door.add(box(0.98, 0.06, 0.06, white, 0, 2.1, 0.01));
  door.add(box(0.12, 0.02, 0.05, M({ color: 0xc8c8c8, metalness: 0.85, roughness: 0.25 }), -0.32, 1.02, 0.045));
  const ko = new THREE.Group(); ko.position.set(-0.6, 0, RD - 0.22); root.add(ko); ko.add(box(1.1, 0.8, 0.4, white, 0, 0.4, 0, 0.02)); for (let i = 0; i < 3; i++) ko.add(box(1.04, 0.22, 0.005, M({ color: 0xeee8de }), 0, 0.15 + i * 0.25, -0.2));
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(-0.35 + i * 0.33, 0.95, 0.02); g.rotation.y = Math.PI + (i - 1) * 0.15; ko.add(g); g.add(box(0.18, 0.24, 0.02, M({ color: [0xd8b060, 0x2a2a2a, 0xf8f8f8][i], roughness: 0.4 }), 0, 0, 0)); const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.19), M({ map: photoTex(i + 7) })); ph.position.z = 0.012; g.add(ph); }
  const hz = new THREE.Group(); hz.position.set(-1.9, 0.2, RD - 0.07); root.add(hz); for (let i = 0; i < 10; i++) hz.add(box(0.06, 0.55, 0.06, white, -0.4 + i * 0.09, 0.3, 0, 0.02));
  // Deckenlampe
  const cl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), lampM); cl.rotation.x = Math.PI; cl.position.set(0, RH - 0.02, 0); root.add(cl); A.lamps.push(cl);
  const cL = new THREE.PointLight(0xffe4c0, 0.9, 6, 1.5); cL.position.set(0, RH - 0.3, 0); root.add(cL); A.lights.push(cL);
  const morning = new THREE.DirectionalLight(0xffe2b8, 0); morning.position.set(WX + 0.5, 2.2, -RD - 2.5); morning.target.position.set(WX, 0, 0.8); E.scene.add(morning, morning.target); A.morning = morning;
  root.traverse(o => { if (o.isMesh) { o.receiveShadow = true; if (o !== fl && o !== ceil && !o.material?.side) o.castShadow = true; } }); fl.castShadow = false; ceil.castShadow = false;
  A.mode = '';
  return A; }
export function setWohn(A, mode) { if (A.mode === mode) return; A.mode = mode; const n = mode === 'nacht';
  A.vorhang.forEach(v => { v.position.x = v.userData.s * (n ? 0.27 : 0.62); v.scale.x = n ? 1 : 0.45; });
  A.gardine.forEach(g => { g.material.emissiveIntensity = n ? 0.0 : 0.95; g.material.color.set(n ? 0x8a8a9a : 0xffffff); });
  A.winGlow.forEach(g => { g.material.emissiveIntensity = n ? 0 : 0.6; });
  A.lamps.forEach(l => { l.material.emissiveIntensity = n ? 1.1 : 0.15; }); A.lights[0].intensity = n ? 1.0 : 0.15; A.lights[1].intensity = n ? 0.7 : 0.3; A.morning.intensity = n ? 0 : 1.6; }
