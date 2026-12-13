// Mamas Haus (Einfamilienhaus mit Vorgarten) für den Tag-Nacht-Übergang im langen Video. Liegt bei x = HSX = 1200, Front nach +z.
// Haus: Putz, Sockel, Sprossenfenster mit Läden, Gardinen + Nachtlicht, Haustür mit Glas, Vordach, Lampe, Briefkasten, Dachziegel, Dachrinne,
// Fallrohr, Schornstein, Dachfenster, Sat-Schüssel; Garage mit Einfahrt + Mamas rotem Auto; Vorgarten mit Rasen, Plattenweg, Holzzaun,
// Tor, Beeten, Hecken, Bäumchen, Mülltonnen, Fahrrad. Nachbarhäuser links/rechts, zweite Häuserreihe dahinter, Straße + Laternen vorne.
import * as THREE from 'three';
import { T, M, box, cyl, sphere, rng, gable } from './tex.js';
import { tree, paving, asphalt } from './friseur.js';
import { auto } from './autos.js';
export const HSX = 0;   // eigene Seite (tagnacht.html) – liegt im Himmels-Kugelzentrum
function windowGlass() { return new THREE.MeshPhysicalMaterial({ color: 0x9ab8cc, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55, envMapIntensity: 1.2 }); }
// Ein Haus: w Breite, d Tiefe, f Geschosse, Farben; glows = Liste der Nachtlicht-Materialien
export function haus(o = {}) {
  const r = rng(o.seed || 1); const g = new THREE.Group(); const W = o.w || 9, D = o.d || 8, F = o.f || 2, FH = 2.9, H = F * FH + 0.4;
  const wall = M({ map: T.plaster(o.col || 0xf2e6cf, 2), roughness: 0.92 }), stone = M({ map: T.stone(0x8a847a, 2), roughness: 0.9 }), white = M({ color: 0xf6f4ee, roughness: 0.5 });
  const shutM = M({ color: o.laden || 0x3c6e4a, roughness: 0.6 }), glass = windowGlass();
  const glow = new THREE.MeshStandardMaterial({ color: 0x2a2418, emissive: 0xffc070, emissiveIntensity: 0 }); (o.glows || []).push(glow);
  g.add(box(W, H, D, wall, 0, H / 2, -D / 2)); g.add(box(W + 0.06, 0.55, D + 0.06, stone, 0, 0.27, -D / 2));
  for (let f = 1; f < F; f++) g.add(box(W + 0.04, 0.12, 0.06, white, 0, f * FH + 0.3, 0.02));          // Gesims
  for (const sx of [-1, 1]) g.add(box(0.14, H, 0.1, white, sx * (W / 2 - 0.05), H / 2, 0.03));        // Eckleisten
  // Fenster mit Rahmen, Sprossen, Bank, Gardine, Nachtlicht, Läden (oben)
  const fenster = (x, y, w = 1.1, h = 1.35, laden = false) => { const q = new THREE.Group(); q.position.set(x, y, 0.06); g.add(q);
    q.add(box(w, h, 0.02, glow, 0, 0, -0.05)); const cur = M({ color: [0xf4ece0, 0xe8d8c8, 0xd8e4ec][Math.floor(r() * 3)], roughness: 0.95 }); q.add(box(w * 0.28, h * 0.95, 0.02, cur, -w * 0.34, 0, -0.03)); q.add(box(w * 0.28, h * 0.95, 0.02, cur, w * 0.34, 0, -0.03));
    q.add(box(w, h, 0.01, glass, 0, 0, -0.012)); q.add(box(w + 0.16, 0.08, 0.1, white, 0, h / 2 + 0.04, 0.0)); q.add(box(w + 0.16, 0.08, 0.1, white, 0, -h / 2 - 0.04, 0.0)); for (const sx of [-1, 1]) q.add(box(0.08, h + 0.16, 0.1, white, sx * (w / 2 + 0.04), 0, 0.0));
    q.add(box(0.05, h, 0.06, white, 0, 0, -0.01)); q.add(box(w, 0.05, 0.06, white, 0, h * 0.12, -0.01)); q.add(box(w + 0.3, 0.06, 0.22, stone, 0, -h / 2 - 0.1, 0.08));
    if (laden) for (const sx of [-1, 1]) { const l = box(w * 0.5, h + 0.05, 0.04, shutM, sx * (w * 0.75 + 0.08), 0, 0.03); q.add(l); for (let i = 0; i < 7; i++) q.add(box(w * 0.46, 0.02, 0.02, M({ color: 0x2a5a3a }), sx * (w * 0.75 + 0.08), -h / 2 + 0.15 + i * (h - 0.3) / 6, 0.06)); }
    if (laden && r() < 0.6) { const bk = box(w * 0.9, 0.18, 0.2, M({ color: 0x7a4a2a }), 0, -h / 2 - 0.25, 0.18); q.add(bk); for (let i = 0; i < 7; i++) q.add(sphere(0.07, M({ color: [0xe84a6a, 0xf0c02a, 0xd83a3a, 0xf4f4f0][i % 4] }), -w * 0.4 + i * w * 0.13, -h / 2 - 0.1, 0.2, 8)); } };
  const nx = Math.max(3, Math.round(W / 2.2)); const xs = [...Array(nx)].map((_, i) => -W / 2 + W * (i + 0.5) / nx);
  for (let f = 0; f < F; f++) xs.forEach((x, i) => { if (f === 0 && o.tuer !== false && i === Math.floor(nx / 2)) return; fenster(x, f * FH + 1.65, 1.1, 1.35, f > 0); });
  // Haustür mit Glas, Rahmen, Stufen, Vordach, Lampe, Hausnummer, Klingel, Briefkasten
  if (o.tuer !== false) { const tx = xs[Math.floor(nx / 2)]; const t = new THREE.Group(); t.position.set(tx, 0, 0); g.add(t);
    t.add(box(1.25, 2.35, 0.08, M({ color: o.tuerCol || 0x7a3a24, roughness: 0.55 }), 0, 1.6, -0.02)); t.add(box(0.5, 0.9, 0.02, glass, 0, 2.05, 0.03)); for (let i = 0; i < 2; i++) t.add(box(0.36, 0.5, 0.02, M({ color: 0x6a3020 }), 0, 0.95, 0.03));
    t.add(box(0.06, 0.25, 0.06, M({ color: 0xd8b060, metalness: 0.9, roughness: 0.25 }), 0.45, 1.45, 0.06)); for (const sx of [-1, 1]) t.add(box(0.12, 2.5, 0.14, white, sx * 0.68, 1.62, 0.0)); t.add(box(1.5, 0.12, 0.14, white, 0, 2.86, 0.0));
    for (let i = 0; i < 3; i++) t.add(box(1.9 - i * 0.2, 0.15, 0.95 - i * 0.25, stone, 0, 0.08 + i * 0.15, 0.48 - i * 0.12));
    const vd = box(2.2, 0.1, 1.2, M({ map: T.roof(0x5a5a62, 2, 1) }), 0, 3.15, 0.55); vd.rotation.x = 0.12; t.add(vd); for (const sx of [-1, 1]) { const b = box(0.06, 0.06, 0.9, M({ color: 0x2a2a2e, metalness: 0.6 }), sx * 1.0, 2.95, 0.45); b.rotation.x = -0.6; t.add(b); }
    const lamp = new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xffc060, emissiveIntensity: 0.2 }); (o.glows || []).push(lamp); t.add(box(0.16, 0.24, 0.16, lamp, 0.95, 2.3, 0.1, 0.02)); t.add(box(0.2, 0.04, 0.2, M({ color: 0x1a1a1a }), 0.95, 2.44, 0.1));
    const nc = document.createElement('canvas'); nc.width = 64; nc.height = 64; { const x = nc.getContext('2d'); x.fillStyle = '#1a3a6a'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#fff'; x.font = 'bold 44px Poppins'; x.textAlign = 'center'; x.fillText(o.nr || '7', 32, 48); } const nt = new THREE.CanvasTexture(nc); nt.colorSpace = THREE.SRGBColorSpace; const np = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), M({ map: nt })); np.position.set(-0.95, 2.2, 0.06); t.add(np);
    t.add(box(0.34, 0.42, 0.16, M({ color: 0xd8b020, roughness: 0.4 }), -1.05, 1.2, 0.1, 0.03)); t.add(box(0.08, 0.12, 0.03, white, 0.95, 1.6, 0.06)); t.add(box(0.9, 0.02, 0.5, M({ color: 0x5a4030, roughness: 1 }), 0, 0.47, 0.75)); g.userData.tuer = t; }
  // Dach: Ziegel, Überstand, Ortgang, Dachrinne, Fallrohr, Schornstein, Dachfenster, Sat-Schüssel
  const RH = W * 0.42; const roofM = M({ map: T.roof(o.dach || 0xa8442e, 4, 3), roughness: 0.8 });
  const sl = Math.hypot(W / 2 + 0.5, RH); const ang = Math.atan2(RH, W / 2 + 0.5);
  for (const sx of [-1, 1]) { const p = box(sl, 0.14, D + 0.8, roofM, sx * (W / 2 + 0.5) / 2, H + RH / 2, -D / 2); p.rotation.z = -sx * ang; g.add(p); }
  const gab = gable(W, RH, D - 0.1, wall); gab.position.set(0, H, -D / 2); g.add(gab);
  g.add(box(0.2, 0.18, D + 0.9, M({ color: 0x7a3020 }), 0, H + RH + 0.05, -D / 2));
  const metal = M({ color: 0x9aa0a6, metalness: 0.7, roughness: 0.35 });
  for (const sx of [-1, 1]) { const gr = cyl(0.08, 0.08, D + 0.8, metal, sx * (W / 2 + 0.45), H - 0.05, -D / 2, 10); gr.rotation.x = Math.PI / 2; g.add(gr); }
  g.add(cyl(0.05, 0.05, H, metal, W / 2 + 0.38, H / 2, 0.15, 8)); g.add(cyl(0.05, 0.05, 0.6, metal, W / 2 + 0.42, H - 0.3, 0.3, 8)); g.add(box(0.25, 0.05, 0.2, metal, W / 2 + 0.38, 0.1, 0.25));
  // Ortgang-Bretter an der Giebelseite vorne (Haus steht traufständig: Giebel links/rechts) – Traufe vorne
  // Giebel vorne: Ortgangbretter + Giebelfenster
  for (const sx of [-1, 1]) { const ob = box(sl + 0.1, 0.22, 0.08, white, sx * (W / 2 + 0.5) / 2, H + RH / 2 - 0.05, 0.42); ob.rotation.z = -sx * ang; g.add(ob); }
  { const q = new THREE.Group(); q.position.set(0, H + RH * 0.35, 0.06); g.add(q); q.add(box(0.9, 0.9, 0.02, glow, 0, 0, -0.05)); q.add(box(0.9, 0.9, 0.01, glass, 0, 0, -0.02)); q.add(box(1.04, 0.08, 0.08, white, 0, 0.48, 0)); q.add(box(1.04, 0.08, 0.08, white, 0, -0.48, 0)); for (const sx of [-1, 1]) q.add(box(0.08, 1.04, 0.08, white, sx * 0.48, 0, 0)); q.add(box(0.05, 0.9, 0.05, white, 0, 0, 0)); q.add(box(0.9, 0.05, 0.05, white, 0, 0, 0)); }
  const sch = new THREE.Group(); sch.position.set(-W * 0.25, H + RH * 0.55, -D * 0.6); g.add(sch); sch.add(box(0.7, 2.0, 0.7, M({ map: T.bricks(0x9a4a32, 1, 2) }), 0, 0.6, 0)); sch.add(box(0.85, 0.12, 0.85, stone, 0, 1.65, 0));
  if (o.sat) { const s = new THREE.Group(); s.position.set(W / 2 - 0.6, H + 0.3, 0.1); g.add(s); const dish = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 8, 0, Math.PI * 2, 0, 0.9), M({ color: 0xe8e8e8, side: THREE.DoubleSide })); dish.rotation.x = Math.PI / 2 - 0.3; s.add(dish); s.add(cyl(0.03, 0.03, 0.5, metal, 0, -0.2, -0.2, 6)); }
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
function zaun(len, col = 0x7a4a2a) { const g = new THREE.Group(); const wm = M({ map: T.planks(col, 1, 1, 3), roughness: 0.8 }); const n = Math.round(len / 0.16);
  for (let i = 0; i < n; i++) { const x = -len / 2 + (i + 0.5) * len / n; const p = box(0.09, 0.95, 0.035, wm, x, 0.5, 0); g.add(p); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.1, 4), wm); tip.rotation.y = Math.PI / 4; tip.position.set(x, 1.02, 0); tip.scale.set(1, 1, 0.4); g.add(tip); }
  for (const y of [0.3, 0.75]) g.add(box(len, 0.08, 0.04, wm, 0, y, -0.04)); for (let x = -len / 2; x <= len / 2 + 0.01; x += 2) g.add(box(0.1, 1.05, 0.1, wm, x, 0.52, -0.05)); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function busch(r, s = 1, col = 0x3c7a2a) { const g = new THREE.Group(); const lm = M({ map: T.leaves(col), roughness: 0.85 }); for (let i = 0; i < 5; i++) g.add(sphere((0.35 + r() * 0.2) * s, lm, (r() - 0.5) * 0.6 * s, (0.3 + r() * 0.25) * s, (r() - 0.5) * 0.4 * s, 10)); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function beet(r, w, d) { const g = new THREE.Group(); g.add(box(w, 0.1, d, M({ color: 0x4a3222, roughness: 1 }), 0, 0.05, 0)); const fc = [0xe84a6a, 0xf0c02a, 0xf4f4f0, 0xa04ad8, 0xf07a2a, 0xd83a3a];
  for (let i = 0; i < Math.round(w * d * 40); i++) { const x = (r() - 0.5) * w * 0.9, z = (r() - 0.5) * d * 0.9, h = 0.15 + r() * 0.2; g.add(cyl(0.008, 0.008, h, M({ color: 0x3a7a2a }), x, 0.1 + h / 2, z, 4)); g.add(sphere(0.035 + r() * 0.02, M({ color: fc[i % fc.length], roughness: 0.7 }), x, 0.1 + h, z, 7)); } return g; }
function tonne(col) { const g = new THREE.Group(); g.add(box(0.6, 1.0, 0.7, M({ color: col, roughness: 0.6 }), 0, 0.5, 0, 0.04)); g.add(box(0.64, 0.06, 0.74, M({ color: col, roughness: 0.5 }), 0, 1.03, 0, 0.02)); for (const sx of [-0.22, 0.22]) { const w = cyl(0.08, 0.08, 0.05, M({ color: 0x111111 }), sx, 0.08, -0.36, 10); w.rotation.z = Math.PI / 2; g.add(w); } return g; }
function laterne() { const g = new THREE.Group(); const m = M({ color: 0x2a3036, roughness: 0.4, metalness: 0.5 }); g.add(cyl(0.07, 0.1, 4.2, m, 0, 2.1, 0, 10)); const kopf = new THREE.MeshStandardMaterial({ color: 0xfff4d8, emissive: 0xffd080, emissiveIntensity: 0.1 }); g.add(box(0.5, 0.18, 0.3, m, 0, 4.25, 0.3)); g.add(box(0.4, 0.06, 0.24, kopf, 0, 4.15, 0.3)); g.userData.kopf = kopf; return g; }
// Ganze Straße mit Mamas Haus in der Mitte
export function buildHaus(E) {
  const root = new THREE.Group(); root.position.set(HSX, 0, 0); E.scene.add(root); const r = rng(42); const A = { glows: [], lamps: [] }; const add = (o) => { root.add(o); return o; };
  const ground = (w, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; add(m); return m; };
  // Straße vorne (z 9 … 16), Gehweg (z 6,6 … 9), Bordstein
  ground(200, 7, M({ map: asphalt(), roughness: 0.9 }), 0, 0.0, 12.5); for (let i = -20; i < 20; i++) add(box(1.8, 0.01, 0.12, M({ color: 0xf4f4f0 }), i * 4.5, 0.012, 12.5));
  ground(200, 2.6, M({ map: paving(), roughness: 0.85 }), 0, 0.12, 7.75); add(box(200, 0.14, 0.2, M({ color: 0xa8a49a }), 0, 0.06, 9.05)); ground(200, 2.6, M({ map: paving(), roughness: 0.85 }), 0, 0.12, 17.3); add(box(200, 0.14, 0.2, M({ color: 0xa8a49a }), 0, 0.06, 15.95));
  // Grundstücke: Mamas Haus (Mitte) + Nachbarn
  const lots = [{ x: -15, col: 0xdcc8b0, dach: 0x6a5a52, laden: 0x6a4a3a, tuer: 0x2a4a6a, w: 8.5, nr: '5' }, { x: 0, col: 0xf2e6cf, dach: 0xa8442e, laden: 0x3c6e4a, tuer: 0x7a3a24, w: 9, nr: '7', mama: true }, { x: 15, col: 0xc8d8e0, dach: 0x4a5a6a, laden: 0x3a4a6a, tuer: 0x8a2a2a, w: 8.5, nr: '9' }];
  for (const L of lots) { const h = haus({ ...L, glows: A.glows, seed: 7 + L.x }); h.position.set(L.x - 1.2, 0, -1.0); add(h); if (L.mama) A.haus = h;
    // Garage rechts neben dem Haus mit Tor, Flachdach, Einfahrt
    const gx = L.x + L.w / 2 + 0.6; const ga = new THREE.Group(); ga.position.set(gx, 0, -1.0); add(ga); const gw = M({ map: T.plaster(L.col, 1), roughness: 0.9 }); ga.add(box(3.4, 2.7, 6.0, gw, 0, 1.35, -3.0)); ga.add(box(3.6, 0.18, 6.3, M({ color: 0x5a5a5e }), 0, 2.78, -3.0));
    const tor = box(2.7, 2.15, 0.06, M({ color: 0xe8e8e4, roughness: 0.5 }), 0, 1.08, 0.02); ga.add(tor); for (let i = 1; i < 5; i++) ga.add(box(2.7, 0.03, 0.03, M({ color: 0xb8b8b4 }), 0, i * 0.43, 0.06));
    ground(3.2, 7.0, M({ map: paving(), roughness: 0.85 }), gx, 0.015, 2.5);
    // Vorgarten: Rasen, Plattenweg, Zaun mit Tor, Beete, Hecke, Büsche, Bäumchen
    ground(L.w + 1.5, 7.2, M({ map: T.grass(0x5fa83a, 6), roughness: 0.95 }), L.x - 1.2, 0.01, 2.6);
    const tx = L.x - 1.2 + (h.userData.tuer ? h.userData.tuer.position.x : 0);
    for (let i = 0; i < 7; i++) { const p = box(1.0, 0.05, 0.7, M({ map: T.stone(0xb8b0a2, 1), roughness: 0.9 }), tx + (r() - 0.5) * 0.08, 0.03, 0.3 + i * 0.9); p.rotation.y = (r() - 0.5) * 0.1; add(p); }
    const zl = L.w + 1.5; const z1 = zaun((zl - 1.2) / 2 - 0.1); z1.position.set(L.x - 1.2 - zl / 4 - 0.3, 0.02, 6.4); add(z1); const z2 = zaun((zl - 1.2) / 2 - 0.1); z2.position.set(L.x - 1.2 + zl / 4 + 0.3, 0.02, 6.4); add(z2);
    const gate = zaun(1.0, 0x6a3a1a); gate.position.set(tx + 0.4, 0.02, 6.4); gate.rotation.y = -0.6; add(gate); for (const sx of [-0.62, 0.62]) add(box(0.14, 1.25, 0.14, M({ color: 0x5a3a1a }), tx + sx, 0.62, 6.4));
    const b1 = beet(r, 2.6, 0.8); b1.position.set(tx - 2.4, 0.0, 1.4); add(b1); const b2 = beet(r, 2.2, 0.7); b2.position.set(tx + 2.4, 0.0, 4.8); add(b2);
    for (let i = 0; i < 5; i++) { const b = busch(r, 0.9 + r() * 0.4, [0x3c7a2a, 0x4a8a34, 0x2e6a26][i % 3]); b.position.set(L.x - 1.2 - L.w / 2 + 0.4 + i * (L.w / 4), 0, 0.6 + (i % 2) * 0.3); add(b); }
    const hk = box(0.6, 1.1, 7.0, M({ map: T.leaves(0x2e6a26), roughness: 0.9 }), L.x - 1.2 - L.w / 2 - 0.55, 0.55, 2.6); add(hk);
    const t = tree(r, 4.2 + r()); t.scale.setScalar(0.75); t.position.set(tx - 3.3, 0, 4.2); add(t);
    for (const [c, i] of [[0x2a5a9a, 0], [0x7a5a3a, 1], [0x3a3a3e, 2]]) { const tn = tonne(c); tn.position.set(gx + 1.2, 0.02, 5.2 + i * 0.0 - i * 0.75 + 1.0); tn.rotation.y = -Math.PI / 2; add(tn); }
    if (L.mama) { A.auto = auto(0xd8342a); A.auto.rotation.y = -Math.PI / 2; A.auto.position.set(gx, 0.02, 2.8); add(A.auto);
      const brief = new THREE.Group(); brief.position.set(tx - 0.9, 0, 6.2); add(brief); brief.add(cyl(0.04, 0.04, 1.0, M({ color: 0x2a2a2e }), 0, 0.5, 0, 8)); brief.add(box(0.4, 0.3, 0.3, M({ color: 0xd8b020, roughness: 0.4 }), 0, 1.1, 0, 0.04));
      const gnom = new THREE.Group(); gnom.position.set(tx + 1.6, 0.02, 2.0); add(gnom); gnom.add(cyl(0.12, 0.16, 0.3, M({ color: 0x2a6ad0 }), 0, 0.15, 0, 10)); gnom.add(sphere(0.11, M({ color: 0xf2c4a0 }), 0, 0.38, 0, 10)); const hat = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 10), M({ color: 0xd8242a })); hat.position.set(0, 0.6, 0); gnom.add(hat); gnom.add(sphere(0.09, M({ color: 0xf4f4f0 }), 0, 0.32, 0.06, 8)); } }
  // Laternen + Straßenbäume, parkende Autos gegenüber
  for (let i = -3; i <= 3; i++) { if (i === -1) continue; const l = laterne(); l.position.set(i * 15 + 9.2, 0.12, 8.7); add(l); A.lamps.push(l.userData.kopf); }
  for (const [x, c] of [[-24, 0x2a6ad0], [-8, 0x8a8a90], [23, 0x3a8a3a]]) { const a = auto(c); a.position.set(x, 0, 14.9); a.rotation.y = Math.PI; add(a); }
  // zweite Häuserreihe dahinter (Dächer sichtbar), Bäume dazwischen
  for (let i = -4; i <= 4; i++) { const h = haus({ col: [0xe8d8c0, 0xd8c8b8, 0xc8d0d8, 0xe0d0c8][(i + 8) % 4], dach: [0x8a3a2a, 0x5a5a62, 0xa8442e][(i + 9) % 3], w: 8 + r() * 2, seed: 30 + i, glows: A.glows, tuer: false }); h.position.set(i * 12 + 4, 0, -18 - r() * 3); h.rotation.y = (r() - 0.5) * 0.1; add(h); }
  for (let i = 0; i < 16; i++) { const t = tree(r, 5 + r() * 2); t.position.set(-45 + i * 6 + r() * 2, 0, -11 - r() * 3); add(t); }
  // Ferne: Häuserring + bewaldete Hügel, Wiese bis zum Horizont
  ground(400, 400, M({ map: T.grass(0x6aae4a, 60) }), 0, -0.03, 0);
  const fc = [0xf0d8a8, 0xd8b8a0, 0xc8d8e0, 0xe8c8c0, 0xd0e0c0];
  for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2; const R = 70 + r() * 14; const w = 9 + r() * 6, h = 8 + r() * 9; const b = box(w, h, 8, M({ color: fc[i % 5], roughness: 0.95 }), Math.cos(a) * R, h / 2, Math.sin(a) * R); b.rotation.y = -a; b.castShadow = false; add(b); const rf = gable(w + 0.4, 3, 8.4, M({ map: T.roof(0x8a3a2a, 3, 2) })); rf.position.set(b.position.x, h, b.position.z); rf.rotation.y = -a + Math.PI / 2; add(rf); }
  for (let i = 0; i < 70; i++) { const a = i / 70 * Math.PI * 2; const R = 95 + r() * 10; const t = tree(r, 9 + r() * 5); t.scale.setScalar(1.6); t.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); add(t); }
  return { root, A };
}
