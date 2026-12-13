// Bahnhof „Gleis 3“ (BX = 950) und Stadtpark (PKX = 1050) für F16. Beide rundum zugebaut: Häuserring + Hügel, Gras bis zum Horizont.
// Bahnhof lokal: Bahnsteig x −20 … 20, z −1,5 … 2 (Kante bei z = −1,5, Gleis bei z = −3,2), Dach mit Säulen, Gegenbahnsteig bei z = −7.
// Zug fährt in +x ein (A.train, Türmitte Wagen 2 bei lokal x = A.doorX). Park lokal: Weg entlang x, Bank bei (0, 0, −1,2) Blick +z, Teich bei (6, 0, −6).
import * as THREE from 'three';
import { T, M, box, cyl, sphere, rng } from './tex.js';
import { tree, lamp, paving, signTex, facade, plant } from './friseur.js';
export const BX = 950, PKX = 1050;
const fcols = [0xf0d8a8, 0xd8b8a0, 0xc8d8e0, 0xe8c8c0, 0xd0e0c0, 0xf0e0c8, 0xc8c0d8];
function ring(add, r, R0 = 62, gy = -0.02) {
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; const R = R0 + r() * 12; const w = 8 + r() * 6, h = 10 + r() * 14; const b = box(w, h, 8, M({ color: fcols[i % fcols.length], roughness: 0.95 }), Math.cos(a) * R, h / 2, Math.sin(a) * R); b.rotation.y = -a; b.castShadow = false; add(b); }
  for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; const R = R0 + 26 + r() * 14; const t = tree(r, 9 + r() * 5); t.scale.setScalar(1.7); t.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); t.traverse(m => { if (m.isMesh) m.castShadow = false; }); add(t); }
  const g = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), M({ map: T.grass(0x6aae4a, 40) })); g.rotation.x = -Math.PI / 2; g.position.y = gy; g.receiveShadow = true; add(g);
}
export function buildBahnhof(E) {
  const root = new THREE.Group(); root.position.set(BX, 0, 0); E.scene.add(root); const r = rng(61); const A = {}; const add = (o) => { root.add(o); return o; };
  const conc = M({ map: paving(), roughness: 0.85 }), grey = M({ color: 0x8a8e94, roughness: 0.6 }), steel = M({ color: 0x5a6068, roughness: 0.4, metalness: 0.6 });
  // Bahnsteige
  add(box(48, 0.8, 3.6, conc, 0, 0.0, 0.3));   // Oberkante y = 0,4
  add(box(48, 0.04, 0.25, M({ color: 0xf0f0f0 }), 0, 0.41, -1.2)); add(box(48, 0.02, 0.08, M({ color: 0xf0c02a }), 0, 0.42, -0.85));
  const pl2 = box(48, 0.8, 3.6, conc, 0, 0.0, -7.0); add(pl2); add(box(48, 0.04, 0.25, M({ color: 0xf0f0f0 }), 0, 0.41, -5.4));
  // Gleise
  for (const z of [-3.2]) { add(box(48, 0.2, 2.6, M({ color: 0x6a6258, roughness: 1 }), 0, -0.3, z)); for (let i = -60; i < 60; i++) add(box(0.22, 0.12, 2.2, M({ color: 0x5a4a3a, roughness: 0.9 }), i * 0.4, -0.15, z)); for (const dz of [-0.72, 0.72]) add(box(48, 0.1, 0.07, M({ color: 0xa8acb2, metalness: 0.8, roughness: 0.3 }), 0, -0.05, z + dz)); }
  // Dach + Säulen + Lampen
  for (let x = -16; x <= 16; x += 4) { add(cyl(0.08, 0.08, 3.2, steel, x, 2.0, 0.8, 10)); }
  add(box(36, 0.15, 3.4, M({ color: 0xd8dce2, roughness: 0.5 }), 0, 3.65, 0.4)); add(box(36, 0.3, 0.1, M({ color: 0x2a6ad0 }), 0, 3.5, -1.3));
  for (let x = -14; x <= 14; x += 4) { const l = box(1.2, 0.06, 0.2, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4e0, emissiveIntensity: 0.5 }), x, 3.5, 0.4); add(l); }
  // Schild „GLEIS 3“, Uhr, Bänke, Automat, Mülleimer
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.5), M({ map: signTex('3  ·  KLEINSTADT HBF', '#1a3a8a', '#ffffff', 1024, 200, 86) })); sg.position.set(-2, 3.0, 0.8); add(sg); const sgb = sg.clone(); sgb.rotation.y = Math.PI; sgb.position.z = 0.78; add(sgb);
  A.sign = sg;
  const ck = new THREE.Group(); ck.position.set(3.5, 2.9, 0.8); add(ck); ck.add(cyl(0.3, 0.3, 0.08, M({ color: 0xffffff }), 0, 0, 0, 24)).rotation.x = Math.PI / 2; ck.add(box(0.03, 0.2, 0.02, M({ color: 0x111111 }), 0, 0.08, 0.05)); ck.add(box(0.15, 0.03, 0.02, M({ color: 0x111111 }), 0.06, 0, 0.05));
  for (const x of [-6, 6]) { const b = new THREE.Group(); b.position.set(x, 0.4, 1.4); add(b); b.add(box(1.6, 0.06, 0.45, M({ color: 0x2a6a4a, roughness: 0.5 }), 0, 0.45, 0)); b.add(box(1.6, 0.4, 0.05, M({ color: 0x2a6a4a }), 0, 0.7, 0.22)); for (const sx of [-0.7, 0.7]) b.add(box(0.06, 0.45, 0.4, steel, sx, 0.22, 0)); }
  add(box(0.7, 1.8, 0.5, M({ color: 0xd8342a, roughness: 0.4 }), 9, 1.3, 1.6)); add(cyl(0.22, 0.22, 0.8, M({ color: 0xf0c02a }), -9, 0.8, 1.6, 14));
  // Bahnhofsgebäude hinter dem Bahnsteig + Häuser
  const bh = box(30, 6, 6, M({ color: 0xc89a6a, roughness: 0.9 }), 0, 3.0, 5.5); add(bh);
  for (let x = -12; x <= 12; x += 3) { add(box(1.6, 2.2, 0.06, M({ color: 0x8ab0c8, roughness: 0.15, metalness: 0.4 }), x, 1.6, 2.47)); add(box(1.6, 1.4, 0.06, M({ color: 0x8ab0c8, roughness: 0.15, metalness: 0.4 }), x, 4.3, 2.47)); }
  const big = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.0), M({ map: signTex('BAHNHOF', '#ffffff', '#1a3a8a', 1024, 180, 120) })); big.position.set(0, 5.4, 2.46); add(big);
  for (let i = 0; i < 16; i++) { const w = 6 + r() * 3, h = 9 + r() * 6; const f = facade(w, h, fcols[i % 7], r, null); f.rotation.y = Math.PI; f.position.set(-60 + i * 8, 0, -13); add(f); }
  for (let i = 0; i < 16; i++) { const w = 7 + r() * 3, h = 12 + r() * 8; const f = facade(w, h, fcols[(i + 3) % 7], r, null); f.rotation.y = Math.PI; f.position.set(-62 + i * 8.5, 0, -24); add(f); }
  for (let x = -16; x <= 16; x += 4) add(cyl(0.08, 0.08, 3.2, M({ color: 0x5a6068, metalness: 0.6 }), x, 2.0, -7.5, 10)); add(box(36, 0.15, 3.4, M({ color: 0xd8dce2, roughness: 0.5 }), 0, 3.65, -7.2));
  for (let i = -4; i <= 4; i++) { const t = tree(r, 5 + r()); t.position.set(i * 7 + 2, 0, -10.5); add(t); }
  // Zug (3 Wagen), fährt in +x ein – Nils 13.12.: echte Fenster, Fahrgäste, Schiebetüren mit Fenster, Innenraum hinter der Tür
  const train = new THREE.Group(); add(train); A.train = train;
  const tb = M({ color: 0xf2f2f2, roughness: 0.3, metalness: 0.25 }), red = M({ color: 0xd8242a, roughness: 0.4 }), tgrey = M({ color: 0x3a3e46, roughness: 0.5 }), seatM = M({ color: 0x2a4a8a, roughness: 0.85 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xbfd6e6, transparent: true, opacity: 0.25, roughness: 0.03, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide });
  const lightM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf4f8ff, emissiveIntensity: 0.9 });
  const skin = [0xf2c4a0, 0xd8a07a, 0x8a5a3a, 0xf6d0b4], shirt = [0x2a6ad0, 0x3a8a3a, 0xd8a02a, 0x8a3a8a, 0x3a3a3e, 0xd84a4a, 0x4ab0b8], hair = [0x2a1a12, 0x6a4a2a, 0xc8a060, 0x1a1a1a];
  const fahrgast = (x, z, ry, k) => { const p = new THREE.Group(); p.position.set(x, 0.45, z); p.rotation.y = ry; const sc = M({ color: shirt[k % shirt.length], roughness: 0.8 });
    p.add(box(0.36, 0.5, 0.24, sc, 0, 0.82, -0.02, 0.08)); p.add(box(0.34, 0.16, 0.42, M({ color: 0x2a3a5a }), 0, 0.5, 0.14, 0.05)); p.add(sphere(0.12, M({ color: skin[k % 4] }), 0, 1.2, 0, 14)); const hc = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 8, 0, Math.PI * 2, 0, 1.6), M({ color: hair[k % 4] })); hc.position.set(0, 1.22, -0.01); p.add(hc);
    for (const sx of [-0.21, 0.21]) { const a = box(0.09, 0.4, 0.1, sc, sx, 0.75, 0.05, 0.03); a.rotation.x = -0.6; p.add(a); } return p; };
  A.doors = []; let kk = 0;
  for (let w = 0; w < 3; w++) { const g = new THREE.Group(); g.position.set(-w * 13.2, 0, -3.2); train.add(g); const L = 13, B = 2.8, zf = B / 2;
    g.add(box(L, 0.12, B, tgrey, 0, 0.42, 0)); g.add(box(L, 0.05, B - 0.1, M({ color: 0x5a5e66, roughness: 0.9 }), 0, 0.49, 0));       // Boden
    g.add(box(L, 0.35, B, red, 0, 0.25, 0, 0.05)); g.add(box(L, 0.4, B, tb, 0, 3.3, 0, 0.18)); g.add(box(L - 0.4, 0.04, B - 0.3, M({ color: 0xe8eaee }), 0, 3.08, 0)); g.add(box(L - 1, 0.03, 0.3, lightM, 0, 3.04, 0));
    for (const ex of [-L / 2, L / 2]) g.add(box(0.08, 2.7, B, tb, ex, 1.85, 0));
    // Seitenwände: Brüstung (bis 1,35), Fensterband (1,35 – 2,6) mit Säulen, Oberband, Türöffnungen bei ±3,3
    const doorsX = [-3.3, 3.3], DW = 1.4;
    for (const side of [-1, 1]) { const z = side * zf; const segs = [[-L / 2, -3.3 - DW / 2], [-3.3 + DW / 2, 3.3 - DW / 2], [3.3 + DW / 2, L / 2]];
      for (const [a, b] of segs) { const c = (a + b) / 2, wd = b - a; g.add(box(wd, 0.9, 0.06, tb, c, 0.9, z)); g.add(box(wd, 0.12, 0.08, red, c, 1.1, z + side * 0.01)); g.add(box(wd, 0.55, 0.06, tb, c, 2.85, z));
        g.add(box(wd, 1.25, 0.02, glass, c, 1.975, z)); for (let x = a + 0.05; x <= b; x += 1.15) g.add(box(0.09, 1.25, 0.08, tgrey, x, 1.975, z)); g.add(box(wd, 0.06, 0.08, tgrey, c, 1.37, z)); g.add(box(wd, 0.06, 0.08, tgrey, c, 2.58, z)); }
      for (const dx of doorsX) { g.add(box(0.1, 2.3, 0.1, red, dx - DW / 2, 1.6, z)); g.add(box(0.1, 2.3, 0.1, red, dx + DW / 2, 1.6, z)); g.add(box(DW + 0.1, 0.4, 0.06, tb, dx, 2.95, z)); } }
    // Innenraum: Sitzgruppen (2+2, gegenüber), Gepäckablage, Haltestangen an den Türen
    for (const [a, b] of [[-L / 2 + 0.3, -3.3 - DW / 2 - 0.2], [-3.3 + DW / 2 + 0.2, 3.3 - DW / 2 - 0.2], [3.3 + DW / 2 + 0.2, L / 2 - 0.3]]) for (let x = a + 0.4; x < b - 0.2; x += 1.6) for (const side of [-1, 1]) for (const f of [-1, 1]) {
      const sx = x + f * 0.35, sz = side * 0.75; g.add(box(0.45, 0.12, 0.9, seatM, sx, 0.92, sz, 0.04)); const bk = box(0.1, 0.7, 0.9, seatM, sx + f * 0.26, 1.3, sz, 0.04); g.add(bk); g.add(box(0.12, 0.2, 0.9, seatM, sx + f * 0.26, 1.75, sz, 0.04));
      if (side > 0 && ((kk++ * 7) % 5) < 3) g.add(fahrgast(sx - f * 0.02, sz + 0.2, f > 0 ? -Math.PI / 2 : Math.PI / 2, kk)); }
    for (const side of [-1, 1]) g.add(box(L - 0.4, 0.04, 0.35, M({ color: 0xc8ccd2, metalness: 0.7, roughness: 0.3 }), 0, 2.55, side * 1.05));
    for (const dx of doorsX) { for (const pz of [-0.5, 0.5]) g.add(cyl(0.025, 0.025, 2.6, M({ color: 0xf0c02a, roughness: 0.4 }), dx, 1.8, pz, 8)); g.add(box(DW, 0.02, 0.6, M({ color: 0xf0c02a }), dx, 0.52, zf - 0.32)); }
    // Schiebetüren (je zwei Flügel mit Fenster), auf der Bahnsteigseite animiert
    for (const dx of doorsX) for (const side of [-1, 1]) { const door = new THREE.Group(); door.position.set(dx, 0, side * (zf + 0.04)); g.add(door);
      const leaf = (sg) => { const q = new THREE.Group(); q.add(box(0.66, 2.15, 0.05, red, 0, 1.6, 0)); q.add(box(0.44, 1.0, 0.06, glass, 0, 2.05, 0)); q.add(box(0.5, 0.06, 0.07, tgrey, 0, 2.58, 0)); q.add(box(0.5, 0.06, 0.07, tgrey, 0, 1.52, 0)); q.add(box(0.06, 1.0, 0.07, tgrey, sg * 0.25, 2.05, 0)); q.add(box(0.03, 0.35, 0.08, M({ color: 0x2a2a2e }), -sg * 0.3, 1.45, 0)); door.add(q); return q; };
      const Lf = leaf(-1), Rf = leaf(1); Lf.position.x = -0.34; Rf.position.x = 0.34; door.userData.L = Lf; door.userData.R = Rf; if (side > 0) A.doors.push(door);
      const bt = new THREE.MeshStandardMaterial({ color: 0x2a8a3a, emissive: 0x2ad04a, emissiveIntensity: 0.6 }); door.add(box(0.1, 0.1, 0.04, bt, 0.8, 1.4, side * 0.03)); }
    // Fahrwerk, Stromabnehmer auf Wagen 0, Front
    for (const dx of [-4.5, 4.5]) { g.add(box(2.4, 0.4, 2.2, M({ color: 0x2a2a2e }), dx, 0.15, 0)); for (const sx of [-0.7, 0.7]) for (const dz of [-0.9, 0.9]) { const wh = cyl(0.42, 0.42, 0.14, M({ color: 0x1a1a1a }), dx + sx, 0.1, dz, 16); wh.rotation.x = Math.PI / 2; g.add(wh); } }
    if (w === 0) { const nose = new THREE.Mesh(new THREE.SphereGeometry(1.5, 20, 12, 0, Math.PI), tb); nose.rotation.y = Math.PI / 2; nose.scale.set(0.93, 1.05, 1.0); nose.position.set(L / 2, 1.9, 0); g.add(nose); const ws = new THREE.Mesh(new THREE.SphereGeometry(1.52, 20, 12, 0, Math.PI, 0.35, 0.9), M({ color: 0x1a2a36, roughness: 0.05, metalness: 0.7 })); ws.rotation.y = Math.PI / 2; ws.scale.set(0.93, 1.05, 1.0); ws.position.set(L / 2, 1.95, 0); g.add(ws);
      for (const sz of [-0.8, 0.8]) g.add(box(0.1, 0.12, 0.3, new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xfff0c0, emissiveIntensity: 1.0 }), L / 2 + 1.3, 1.2, sz)); g.add(box(1.2, 0.08, 0.6, tgrey, 0, 3.6, 0)); const pa = box(1.4, 0.05, 0.05, tgrey, 0.3, 3.95, 0); pa.rotation.z = 0.5; g.add(pa); } }
  A.doorX = -13.2 + 3.3; // Tür Wagen 2 vorne
  A.setTrain = (x, open = 0) => { train.position.x = x; A.doors.forEach(d => { d.userData.L.position.x = -0.34 - open * 0.62; d.userData.R.position.x = 0.34 + open * 0.62; }); train.updateMatrixWorld(true); };
  A.setTrain(60, 0);
  ring(add, r, 70);
  root.traverse(o => { if (o.isMesh && o.castShadow === undefined) o.castShadow = true; });
  return { root, A };
}
export function buildPark(E) {
  const root = new THREE.Group(); root.position.set(PKX, 0, 0); E.scene.add(root); const r = rng(77); const A = {}; const add = (o) => { root.add(o); return o; };
  // Wege
  const path = new THREE.Mesh(new THREE.PlaneGeometry(60, 2.2), M({ color: 0xd8c8a0, roughness: 0.95 })); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, 0); path.receiveShadow = true; add(path);
  const p2 = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 30), M({ color: 0xd8c8a0, roughness: 0.95 })); p2.rotation.x = -Math.PI / 2; p2.position.set(-8, 0.012, -10); add(p2);
  // Bank (Blick +z) mit Laterne, Mülleimer
  const bench = new THREE.Group(); bench.position.set(0, 0, -1.6); add(bench); const wood = M({ color: 0x9a6a3a, roughness: 0.6 }), iron = M({ color: 0x2a2e34, roughness: 0.4, metalness: 0.6 });
  for (let i = 0; i < 4; i++) bench.add(box(1.8, 0.04, 0.1, wood, 0, 0.45, -0.18 + i * 0.12)); for (let i = 0; i < 3; i++) { const b = box(1.8, 0.1, 0.03, wood, 0, 0.62 + i * 0.13, -0.27); b.rotation.x = -0.15; bench.add(b); } for (const sx of [-0.8, 0.8]) { bench.add(box(0.06, 0.45, 0.5, iron, sx, 0.22, 0)); bench.add(box(0.06, 0.45, 0.06, iron, sx, 0.7, -0.27)); }
  A.bench = bench; const l = lamp(); l.position.set(1.6, 0, -1.9); add(l);
  // Teich + Enten, Springbrunnen, Blumenbeete
  const pond = new THREE.Mesh(new THREE.CircleGeometry(4.5, 40), M({ color: 0x4a8ab8, roughness: 0.05, metalness: 0.3 })); pond.rotation.x = -Math.PI / 2; pond.position.set(7, 0.02, -7); add(pond); const rim = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.15, 6, 40), M({ color: 0xb8b2a6 })); rim.rotation.x = Math.PI / 2; rim.position.set(7, 0.05, -7); add(rim);
  for (let i = 0; i < 4; i++) { const d = new THREE.Group(); d.position.set(5 + i * 1.3, 0.08, -6 - (i % 2) * 1.5); add(d); d.add(sphere(0.12, M({ color: 0xf4f4f0 }), 0, 0.08, 0, 10)); d.add(sphere(0.07, M({ color: 0x2a7a3a }), 0.12, 0.2, 0, 8)); d.add(box(0.06, 0.02, 0.03, M({ color: 0xf0a02a }), 0.2, 0.2, 0)); }
  const fn = new THREE.Group(); fn.position.set(-6, 0, 4.5); add(fn); fn.add(cyl(1.4, 1.5, 0.5, M({ color: 0xc8c2b6, roughness: 0.8 }), 0, 0.25, 0, 24)); fn.add(cyl(1.25, 1.25, 0.05, M({ color: 0x5a9ac8, roughness: 0.05 }), 0, 0.46, 0, 24)); fn.add(cyl(0.15, 0.2, 1.2, M({ color: 0xc8c2b6 }), 0, 0.9, 0, 12)); fn.add(cyl(0.6, 0.4, 0.15, M({ color: 0xc8c2b6 }), 0, 1.5, 0, 16));
  const fcol = [0xe84a6a, 0xf0c02a, 0xf4f4f0, 0xa04ad8, 0xf07a2a];
  for (const [bx, bz] of [[-3.5, -2.2], [3.8, 2.0], [-2.5, 2.4]]) { add(box(2.2, 0.12, 0.8, M({ color: 0x4a3222 }), bx, 0.06, bz)); for (let i = 0; i < 18; i++) { const fx = bx - 1 + r() * 2, fz = bz - 0.3 + r() * 0.6; add(cyl(0.008, 0.008, 0.18, M({ color: 0x3a7a2a }), fx, 0.2, fz, 5)); add(sphere(0.04, M({ color: fcol[i % 5], roughness: 0.7 }), fx, 0.3, fz, 8)); } }
  // Bäume rundherum, Hecken, Laternen am Weg
  for (let i = 0; i < 60; i++) { const a = r() * Math.PI * 2, d = 6 + r() * 26; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(z) < 2.2 || Math.hypot(x - 7, z + 7) < 5.5 || Math.hypot(x + 6, z - 4.5) < 2.5) continue; const t = tree(r, 4.5 + r() * 2); t.position.set(x, 0, z); add(t); }
  for (let x = -24; x <= 24; x += 8) { const l2 = lamp(); l2.position.set(x + 4, 0, 1.4); l2.rotation.y = Math.PI; add(l2); }
  for (const z of [-30, 30]) add(box(60, 1.2, 0.8, M({ map: T.leaves(0x3c8a2a), roughness: 0.9 }), 0, 0.6, z));
  ring(add, r, 55, -0.045);
  return { root, A };
}
