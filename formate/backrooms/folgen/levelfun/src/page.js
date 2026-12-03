// Der Page: zu groß, rote Pagen-Uniform, kein Gesicht. Plus Messing-Gepäckwagen.
import * as THREE from 'three';
import { load } from './tex.js';

function cap(r, len, mat, seg = 20) { const g = new THREE.CapsuleGeometry(r, len, 8, seg); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m; }
function pivot(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }

export function createPage() {
  const fabricN = load('wall_nor', false);
  const red = new THREE.MeshStandardMaterial({ color: 0x7a0e14, roughness: 0.62, normalMap: fabricN, normalScale: new THREE.Vector2(0.25, 0.25), envMapIntensity: 0.4 });
  const black = new THREE.MeshStandardMaterial({ color: 0x14100f, roughness: 0.55, envMapIntensity: 0.4 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xc8962e, metalness: 1, roughness: 0.32, envMapIntensity: 1.2 });
  const glove = new THREE.MeshStandardMaterial({ color: 0xe9e4d8, roughness: 0.8 });
  const skin = new THREE.MeshPhysicalMaterial({ color: 0xbfb2a2, roughness: 0.55, clearcoat: 0.15, clearcoatRoughness: 0.5, envMapIntensity: 0.35 });
  const root = new THREE.Group(); root.name = 'page';
  const H = 1.0; // Skalierung über root.scale (Gesamthöhe ~2,45 m)
  const hip = pivot(root, 0, 1.18, 0);
  // Beine: Ober- und Unterschenkel, schwarze Hose mit Goldstreifen
  const legs = [];
  for (const s of [-1, 1]) {
    const up = pivot(hip, s * 0.13, 0, 0);
    const th = cap(0.085, 0.42, black); th.position.y = -0.3; up.add(th);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.5, 0.02), gold); stripe.position.set(s * 0.085, -0.3, 0); up.add(stripe);
    const kn = pivot(up, 0, -0.6, 0);
    const sh = cap(0.07, 0.42, black); sh.position.y = -0.27; kn.add(sh);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.3), new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.25, envMapIntensity: 1 })); shoe.position.set(0, -0.56, 0.06); shoe.castShadow = true; kn.add(shoe);
    legs.push({ up, kn });
  }
  // Rumpf: Jacke mit Taille (Lathe-Profil), Schöße
  const torso = pivot(hip, 0, 0.02, 0);
  const prof = [[0.0, -0.13], [0.2, -0.12], [0.205, 0.0], [0.17, 0.16], [0.16, 0.3], [0.185, 0.48], [0.215, 0.64], [0.205, 0.75], [0.15, 0.83], [0.08, 0.88], [0.0, 0.89]];
  const jacket = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 40), red); jacket.scale.z = 0.7; jacket.castShadow = true; torso.add(jacket);
  const rAt = y => { for (let i = 0; i < prof.length - 1; i++) if (y >= prof[i][1] && y <= prof[i + 1][1]) { const u = (y - prof[i][1]) / (prof[i + 1][1] - prof[i][1]); return prof[i][0] + (prof[i + 1][0] - prof[i][0]) * u; } return 0.18; };
  const tails = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0.2, 0), new THREE.Vector2(0.235, -0.18), new THREE.Vector2(0.26, -0.34)], 40, 0, Math.PI * 2), new THREE.MeshStandardMaterial({ color: 0x6a0c12, roughness: 0.65, side: THREE.DoubleSide })); tails.scale.z = 0.72; tails.position.y = -0.1; torso.add(tails);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.172, 0.04, 32), gold); belt.position.y = 0.17; belt.scale.z = 0.72; torso.add(belt);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const y = 0.26 + i * 0.11; const b = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 8), gold); b.position.set(s * 0.06, y, rAt(y) * 0.7 + 0.004); torso.add(b); }
  for (const s of [-1, 1]) { const shc = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 14), red); shc.position.set(s * 0.235, 0.77, 0); shc.scale.set(1, 0.8, 0.9); torso.add(shc); }
  // Kragen + Epauletten
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.08, 20), red); collar.position.y = 0.9; torso.add(collar);
  const ctrim = new THREE.Mesh(new THREE.TorusGeometry(0.083, 0.008, 8, 24), gold); ctrim.rotation.x = Math.PI / 2; ctrim.position.y = 0.92; torso.add(ctrim);
  for (const s of [-1, 1]) { const ep = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.022, 0.12), gold); ep.position.set(s * 0.24, 0.835, 0); ep.rotation.z = -s * 0.25; torso.add(ep); }
  // Arme
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = pivot(torso, s * 0.26, 0.77, 0);
    const ua = cap(0.05, 0.46, red); ua.position.y = -0.29; sh.add(ua);
    const el = pivot(sh, 0, -0.58, 0);
    const fa = cap(0.045, 0.46, red); fa.position.y = -0.27; el.add(fa);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 16), gold); cuff.position.y = -0.52; el.add(cuff);
    const hand = new THREE.Group(); hand.position.y = -0.62; el.add(hand);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), glove); palm.scale.set(0.8, 1.3, 0.55); hand.add(palm);
    for (let f = 0; f < 4; f++) { const fi = cap(0.012, 0.11, glove, 8); fi.position.set((f - 1.5) * 0.022, -0.1, 0.01); hand.add(fi); }
    arms.push({ sh, el, hand });
  }
  // Hals + Kopf ohne Gesicht + Pillbox-Mütze
  const neckP = pivot(torso, 0, 0.92, 0);
  const neck = cap(0.042, 0.16, skin); neck.position.y = 0.08; neckP.add(neck);
  const headP = pivot(neckP, 0, 0.2, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 40, 28), skin); head.scale.set(0.9, 1.35, 1.0); head.position.y = 0.12; head.castShadow = true; headP.add(head);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.09, 28), red); hat.position.set(0.01, 0.29, -0.01); hat.rotation.z = -0.12; headP.add(hat);
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.022, 28), gold); hatBand.position.set(0.01, 0.255, -0.01); hatBand.rotation.z = -0.12; headP.add(hatBand);
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.004, 6, 30, Math.PI), black); strap.position.set(0, 0.12, 0); strap.rotation.set(0, Math.PI / 2, Math.PI); headP.add(strap);
  root.scale.setScalar(1.08);
  root.userData = { hip, legs, torso, arms, neckP, headP };
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return root;
}

// p: { walk:{ph,amp}, push (0..1 Arme nach vorn auf den Wagen), headYaw, headPitch, headTilt, lean, reach, bow }
export function posePage(pg, p, t) {
  const u = pg.userData; const w = p.walk || { ph: 0, amp: 0 }; const s = Math.sin(w.ph), c = Math.cos(w.ph); const a = w.amp || 0;
  u.legs[0].up.rotation.x = s * 0.38 * a; u.legs[1].up.rotation.x = -s * 0.38 * a;
  u.legs[0].kn.rotation.x = Math.max(0, -c) * 0.55 * a; u.legs[1].kn.rotation.x = Math.max(0, c) * 0.55 * a;
  u.hip.position.y = 1.18 - Math.abs(c) * 0.025 * a;
  const push = p.push || 0, reach = p.reach || 0, bow = p.bow || 0;
  u.torso.rotation.x = 0.08 * push + (p.lean || 0) + bow * 0.4;
  for (let i = 0; i < 2; i++) {
    const sd = i ? 1 : -1; const A = u.arms[i];
    const sw = -s * sd * 0.25 * a * (1 - push);
    A.sh.rotation.x = -push * 0.5 + sw - (i === 1 ? reach * 1.3 : 0);
    A.sh.rotation.z = sd * (0.06 + push * -0.02);
    A.el.rotation.x = -push * 0.4 - 0.1 - (i === 1 ? reach * 0.4 : 0);
  }
  u.neckP.rotation.x = (p.headPitch || 0) * 0.5; u.headP.rotation.x = (p.headPitch || 0) * 0.5 + Math.sin(t * 0.7) * 0.02;
  u.neckP.rotation.y = (p.headYaw || 0) * 0.5; u.headP.rotation.y = (p.headYaw || 0) * 0.5;
  u.headP.rotation.z = (p.headTilt || 0);
}

// Messing-Gepäckwagen (Birdcage) mit Koffern. Vorne = +z.
export function createCart() {
  const g = new THREE.Group(); g.name = 'cart';
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: 0.28, envMapIntensity: 1.3 });
  const carpet = new THREE.MeshStandardMaterial({ map: load('carpet_col'), normalMap: load('carpet_nor', false), roughness: 0.95 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.7 });
  const W = 0.75, L = 1.25;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(W, 0.06, L), carpet); deck.position.y = 0.22; g.add(deck);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(W + 0.04, 0.05, L + 0.04), brass); rim.position.y = 0.19; g.add(rim);
  for (const [x, z] of [[-W / 2 + 0.06, -L / 2 + 0.1], [W / 2 - 0.06, -L / 2 + 0.1], [-W / 2 + 0.06, L / 2 - 0.1], [W / 2 - 0.06, L / 2 - 0.1]]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 20), rubber); wh.rotation.z = Math.PI / 2; wh.position.set(x, 0.08, z); g.add(wh);
    const fork = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.05), brass); fork.position.set(x + (x < 0 ? -0.03 : 0.03), 0.13, z); g.add(fork);
  }
  // Bogen-Gestell an den Enden
  for (const z of [-L / 2 + 0.03, L / 2 - 0.03]) {
    for (const x of [-W / 2 + 0.02, W / 2 - 0.02]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.45, 12), brass); p.position.set(x, 0.95, z); g.add(p); }
    const arch = new THREE.Mesh(new THREE.TorusGeometry(W / 2 - 0.02, 0.018, 10, 32, Math.PI), brass); arch.position.set(0, 1.67, z); g.add(arch);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), brass); ball.position.set(0, 1.67 + W / 2 - 0.02, z); g.add(ball);
  }
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, L, 12), brass); top.rotation.x = Math.PI / 2; top.position.set(0, 1.67 + W / 2 - 0.02, 0); g.add(top);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, W, 12), brass); bar.rotation.z = Math.PI / 2; bar.position.set(0, 1.05, -L / 2 - 0.02); g.add(bar);
  // Koffer
  const leathers = [0x5a3420, 0x2d2a26, 0x6b4a2a, 0x3c2418];
  const ks = [[0.6, 0.42, 0.22, 0, 0.42, -0.3], [0.55, 0.38, 0.2, 0, 0.42, 0.05], [0.45, 0.3, 0.18, 0.02, 0.69, -0.25], [0.35, 0.26, 0.24, -0.05, 0.36, 0.42], [0.4, 0.22, 0.16, 0.03, 0.95, -0.22]];
  ks.forEach(([w, h, d, x, y, z], i) => {
    const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: leathers[i % 4], roughness: 0.55, normalMap: load('dark_wood_nor', false), normalScale: new THREE.Vector2(0.3, 0.3) }));
    k.position.set(x, y, z); k.rotation.y = (i % 2 ? 0.08 : -0.05); g.add(k);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.01, 0.03, d + 0.01), new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.6 })); strap.position.set(x, y, z); strap.rotation.y = k.rotation.y; g.add(strap);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 6, 14, Math.PI), brass); handle.position.set(x, y + h / 2, z); handle.rotation.y = k.rotation.y + Math.PI / 2; g.add(handle);
  });
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
