// Bahnhof „Gleis 3“ (BX = 950) und Stadtpark (PKX = 1050) für F16. Beide rundum zugebaut: Häuserring + Hügel, Gras bis zum Horizont.
// Bahnhof lokal: Bahnsteig x −20 … 20, z −1,5 … 2 (Kante bei z = −1,5, Gleis bei z = −3,2), Dach mit Säulen, Gegenbahnsteig bei z = −7.
// Zug fährt in +x ein (A.train, Türmitte Wagen 2 bei lokal x = A.doorX). Park lokal: Weg entlang x, Bank bei (0, 0, −1,2) Blick +z, Teich bei (6, 0, −6).
import * as THREE from 'three';
import { T, M, box, cyl, sphere, rng } from './tex.js';
import { tree, lamp, paving, signTex, facade, plant } from './friseur.js';
export const BX = 950, PKX = 1050;
const fcols = [0xf0d8a8, 0xd8b8a0, 0xc8d8e0, 0xe8c8c0, 0xd0e0c0, 0xf0e0c8, 0xc8c0d8];
function ring(add, r, R0 = 62) {
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; const R = R0 + r() * 12; const w = 8 + r() * 6, h = 10 + r() * 14; const b = box(w, h, 8, M({ color: fcols[i % fcols.length], roughness: 0.95 }), Math.cos(a) * R, h / 2, Math.sin(a) * R); b.rotation.y = -a; b.castShadow = false; add(b); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; const R = 100 + r() * 12; const h = sphere(30 + r() * 15, M({ color: 0x5e9a48, roughness: 1 }), Math.cos(a) * R, -10, Math.sin(a) * R, 16); h.scale.set(1.6, 0.9, 1); h.castShadow = false; add(h); }
  const g = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), M({ map: T.grass(0x6aae4a, 40) })); g.rotation.x = -Math.PI / 2; g.position.y = -0.02; g.receiveShadow = true; add(g);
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
  for (let i = 0; i < 8; i++) { const w = 6 + r() * 3, h = 9 + r() * 6; const f = facade(w, h, fcols[i % 7], r, null); f.rotation.y = Math.PI; f.position.set(-28 + i * 8, 0, -13); add(f); }
  for (let i = -4; i <= 4; i++) { const t = tree(r, 5 + r()); t.position.set(i * 7 + 2, 0, -10.5); add(t); }
  // Zug (3 Wagen), fährt in +x ein
  const train = new THREE.Group(); add(train); A.train = train; const tb = M({ color: 0xf2f2f2, roughness: 0.35, metalness: 0.2 }), red = M({ color: 0xd8242a, roughness: 0.4 }), win = M({ color: 0x24323e, roughness: 0.1, metalness: 0.6 });
  A.doors = [];
  for (let w = 0; w < 3; w++) { const g = new THREE.Group(); g.position.set(-w * 13.2, 0, -3.2); train.add(g); g.add(box(13, 3.0, 2.8, tb, 0, 1.9, 0, 0.2)); g.add(box(13.02, 0.3, 2.82, red, 0, 1.1, 0)); for (let i = -5; i <= 5; i++) if (Math.abs(i) !== 3) g.add(box(0.9, 0.8, 2.84, win, i * 1.1, 2.4, 0));
    for (const dx of [-3.3, 3.3]) { const door = new THREE.Group(); door.position.set(dx, 0, 1.42); g.add(door); const L = box(0.6, 2.1, 0.04, M({ color: 0xd8242a, roughness: 0.4 }), -0.3, 1.45, 0); const R = box(0.6, 2.1, 0.04, M({ color: 0xd8242a, roughness: 0.4 }), 0.3, 1.45, 0); door.add(L, R); door.userData.L = L; door.userData.R = R; A.doors.push(door); }
    if (w === 0) { const nose = sphere(1.5, tb, 6.6, 1.9, 0, 16); nose.scale.set(1.0, 1.0, 0.93); g.add(nose); g.add(box(0.6, 0.9, 2.0, win, 7.4, 2.6, 0)); }
    for (const dx of [-4.5, 4.5]) for (const dz of [-0.9, 0.9]) { const wh = cyl(0.45, 0.45, 0.2, M({ color: 0x1a1a1a }), dx, 0.25, dz, 16); wh.rotation.x = Math.PI / 2; g.add(wh); } }
  A.doorX = -13.2 + 3.3; // Tür Wagen 2 vorne
  A.setTrain = (x, open = 0) => { train.position.x = x; A.doors.forEach(d => { d.userData.L.position.x = -0.3 - open * 0.55; d.userData.R.position.x = 0.3 + open * 0.55; }); train.updateMatrixWorld(true); };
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
  ring(add, r, 55);
  return { root, A };
}
