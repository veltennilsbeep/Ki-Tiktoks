// Welt: „An meiner Schule bekommt jeder mit 12 eine Superkraft“ – knallige Heldenschule mitten in einer bunten Kleinstadt
// Schule bei (0,0,0), Front nach +z, Schulhof davor (z 6..32), Bank unter dem Baum links, Fest-Stände rechts.
// Stadt ringsum (Häuser ab r = 48). Innenräume weit weg: Bunker (x = 300), Büro mit Tresor (x = 300, z = 60), Mensa (x = 300, z = 120).
import * as THREE from 'three';
import { createAvatar, pose } from './avatar.js';
import { T, M, mesh, box, boxUV, cyl, sphere, label, rng, gable } from './tex.js';

export const S = 0.36, KID = 0.85;
export const BENCH = [-9, 0, 15];
export const TREE = [-11.5, 0, 13];
export const STAGE = [8, 0, 18];
export const BUNKER = [300, 0, 0], OFFICE = [300, 0, 60], MENSA = [300, 0, 120];

function canvasTex(w, h, draw, rep = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; }
const glowTex = (c0 = '255,255,255', c1 = '255,220,120') => canvasTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, `rgba(${c0},1)`); g.addColorStop(0.3, `rgba(${c1},0.7)`); g.addColorStop(1, `rgba(${c1},0)`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
const yardTex = () => canvasTex(1024, 1024, (x, w, h) => { const r = rng(3); x.fillStyle = '#7a7f8a'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.08})`; x.fillRect(r() * w, r() * h, 3, 3); }
  // Himmel-und-Hölle + Spielfeldlinien
  x.strokeStyle = '#ffe14a'; x.lineWidth = 10; [[420, 560], [420, 640], [380, 720], [460, 720], [420, 800]].forEach(([a, b]) => x.strokeRect(a, b, 80, 80));
  x.fillStyle = '#ffe14a'; x.font = 'bold 50px Poppins'; ['1', '2', '3', '4', '5'].forEach((n, i) => x.fillText(n, [445, 445, 405, 485, 445][i], [615, 695, 775, 775, 855][i]));
  x.strokeStyle = '#ffffff'; x.lineWidth = 8; x.strokeRect(620, 380, 340, 560); x.beginPath(); x.arc(790, 660, 70, 0, 7); x.stroke(); x.beginPath(); x.moveTo(620, 660); x.lineTo(960, 660); x.stroke(); });
const posterTex = (txt, bg, fg) => label(txt, { bg, color: fg, size: 120, w: 1024, h: 256 });
const KIDCOL = [0xff3b6b, 0x2fd0ff, 0xffd23f, 0x7cfc4a, 0xb05cff, 0xff8a1f];

export const CAST = {
  ich:    { skin: 0xf0c49a, face: 'smile', hair: { style: 'spiky', color: 0x5a3018 }, top: { type: 'hoodie', color: 0xff7a12 }, bottom: { type: 'jeans', color: 0x2f5aa8 }, shoes: { color: 0x22d0a0, sole: 0xffffff } },
  lena:   { skin: 0xf6d6c0, face: 'grin', hair: { style: 'ponytail', color: 0xffd24a }, top: { type: 'tee', color: 0xff3b8d, print: 'star', printColor: 0xffe14a }, bottom: { type: 'skirt', color: 0x7a3cff }, shoes: { color: 0xffffff, sole: 0xff3b8d } },
  ben:    { skin: 0x9a6a46, face: 'grin', hair: { style: 'curly', color: 0x1a1210 }, top: { type: 'hoodie', color: 0x1f8cff }, bottom: { type: 'jogger', color: 0x1f5ad8, stripe: 0xffe14a }, shoes: { color: 0xffe14a, sole: 0xffffff } },
  jonas:  { skin: 0xf2d0b0, face: 'grim', hair: { style: 'swoop', color: 0x2a2a2a }, top: { type: 'shirt', color: 0x8a4fff, tie: null }, bottom: { type: 'slacks', color: 0x2a2a44 }, shoes: { color: 0x2a2a2a, sole: 0xffffff } },
  brummer:{ skin: 0xf0c0a0, face: 'smile', hair: { style: 'fringe', color: 0x8a8a8a }, top: { type: 'jacket', color: 0x2a3a6a, kind: 'cotton', inner: 0xffffff }, bottom: { type: 'slacks', color: 0x2a3a6a }, shoes: { color: 0x1e1e1e, sole: 0x111111 }, glasses: 0x1a1a1a },
  koechin:{ skin: 0xd8a478, face: 'grin', hair: { style: 'bun', color: 0x4a2a1a }, top: { type: 'shirt', color: 0xffffff, tie: null }, bottom: { type: 'skirt', color: 0x3a8ad8 }, shoes: { color: 0xffffff, sole: 0xdddddd } },
};
const KIDS = [
  { skin: 0x8a5a3a, hair: { style: 'curly', color: 0x1a1210 }, top: { type: 'tee', color: 0x2ee86a }, bottom: { type: 'shorts', color: 0x2a3a8a } },
  { skin: 0xf2d0b0, hair: { style: 'bun', color: 0xd85a2a }, top: { type: 'hoodie', color: 0x23d5e8 }, bottom: { type: 'skirt', color: 0xff3b6b } },
  { skin: 0xd9a273, hair: { style: 'fringe', color: 0x141010 }, top: { type: 'tee', color: 0xffd23f, print: 'bolt', printColor: 0xff3b3b }, bottom: { type: 'jeans', color: 0x2f4a8a } },
  { skin: 0xf4dccc, hair: { style: 'long', color: 0x7a3b1e }, top: { type: 'sweater', color: 0xff6ad5 }, bottom: { type: 'jeans', color: 0x3b5b8c } },
];
KIDS.forEach((k, i) => { k.face = 'grin'; k.shoes = { color: [0xff3b3b, 0xffffff, 0x2a5aff, 0xffd020][i], sole: 0xffffff }; });
function avatar(spec, sc = 1) { const a = createAvatar(spec); a.scale.setScalar(sc); a.userData.sc = sc; return a; }

// ---------- Taube (Low-Poly) ----------
function pigeonParts() {
  const body = new THREE.SphereGeometry(0.16, 10, 8); body.scale(1, 0.85, 1.5);
  const neck = new THREE.SphereGeometry(0.1, 8, 6); neck.translate(0, 0.1, 0.16);
  const head = new THREE.SphereGeometry(0.085, 10, 8); head.translate(0, 0.2, 0.22);
  const beak = new THREE.ConeGeometry(0.025, 0.08, 6); beak.rotateX(Math.PI / 2); beak.translate(0, 0.19, 0.33);
  const tail = new THREE.BoxGeometry(0.16, 0.03, 0.18); tail.translate(0, 0.02, -0.3);
  const wing = new THREE.BoxGeometry(0.32, 0.03, 0.22); wing.translate(0.16, 0, 0);
  return { body, neck, head, beak, tail, wing };
}
function makePigeon(mats) {
  const P = pigeonParts(); const g = new THREE.Group();
  const add = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; g.add(o); return o; };
  add(P.body, mats.pgBody); add(P.neck, mats.pgNeck); add(P.head, mats.pgBody); add(P.beak, mats.pgBeak); add(P.tail, mats.pgDark);
  [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), mats.pgEye); e.position.set(s * 0.065, 0.22, 0.27); g.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.011, 5, 4), mats.black); p.position.set(s * 0.08, 0.222, 0.282); g.add(p); });
  const wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * 0.1, 0.06, 0); g.add(w); const m = new THREE.Mesh(P.wing, mats.pgWing); m.scale.x = s; m.castShadow = true; w.add(m); return w; });
  const legs = [-1, 1].map(s => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 4), mats.pgBeak); l.position.set(s * 0.05, -0.17, 0); g.add(l); return l; });
  g.userData = { wings, legs, flap(t, amt = 1) { wings.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * amt * (0.2 + 0.9 * Math.sin(t))); }, fold() { wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * 0.15); } };
  return g;
}

export function build(E) {
  const { scene } = E; const r = rng(77);
  const mats = {
    grass: M({ map: T.grass(0x5fd040, 60), roughness: 0.95 }), yard: M({ map: yardTex(), roughness: 0.9 }), street: M({ map: T.gravel(0x555a62, 20), roughness: 0.9 }),
    wallY: M({ map: T.plaster(0xffcc33, 3) }), wallW: M({ map: T.plaster(0xfff6e8, 3) }), roofR: M({ map: T.roof(0xe8382a, 4, 2) }), trimB: M({ color: 0x1f7aff, roughness: 0.5 }),
    glass: M({ color: 0x9ad8ff, roughness: 0.08, metalness: 0.3, emissive: 0x2a6aa8, emissiveIntensity: 0.25 }), wood: M({ map: T.planks(0xc0844a, 1, 1, 5) }), woodDark: M({ map: T.planks(0x6a3e22, 1, 1, 7) }),
    metal: M({ color: 0x9aa4b0, metalness: 0.6, roughness: 0.35 }), steel: M({ color: 0x5a6470, metalness: 0.7, roughness: 0.4 }), concrete: M({ map: T.stone(0x9a9a96, 3) }), white: M({ color: 0xffffff, roughness: 0.6 }),
    black: new THREE.MeshBasicMaterial({ color: 0x111111 }), gold: M({ color: 0xffc81e, metalness: 0.85, roughness: 0.25, emissive: 0x6a4a00, emissiveIntensity: 0.25 }),
    leaves: M({ map: T.leaves(0x3fbf3a), roughness: 0.9 }), bark: M({ map: T.bark(0x7a5032, 1, 2) }), red: M({ color: 0xff3b3b, roughness: 0.5 }),
    pgBody: M({ color: 0x8e98b4, roughness: 0.75 }), pgDark: M({ color: 0x5a6280, roughness: 0.8 }), pgWing: M({ color: 0xa8b0c8, roughness: 0.75 }), pgNeck: M({ color: 0x4ac08a, roughness: 0.35, metalness: 0.3, emissive: 0x3a2a6a, emissiveIntensity: 0.25 }),
    pgBeak: M({ color: 0xff9a3a, roughness: 0.5 }), pgEye: new THREE.MeshBasicMaterial({ color: 0xff7a1a }),
    xray: new THREE.MeshBasicMaterial({ color: 0x7af0ff, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending }),
    cape: M({ color: 0xff2a3a, roughness: 0.55, side: THREE.DoubleSide }), speed: new THREE.MeshBasicMaterial({ color: 0xfff2a0, transparent: true, opacity: 0.55, depthWrite: false }),
    cake: M({ color: 0xffe0ec }), cream: M({ color: 0xff6ab4 }), flame: new THREE.MeshBasicMaterial({ color: 0xffd040 }),
  };
  const world = new THREE.Group(); scene.add(world);

  // ---------- Boden ----------
  { const g = mesh(new THREE.PlaneGeometry(1200, 1200), mats.grass); g.rotation.x = -Math.PI / 2; g.castShadow = false; world.add(g); g.material.map.repeat.set(120, 120);
    const y = boxUV(40, 0.1, 30, mats.yard, 0, 0.05, 18, 40); y.material = mats.yard; y.castShadow = false; world.add(y);
    // Straßen: Ring + Achsen
    const ring = mesh(new THREE.RingGeometry(40, 46, 80), mats.street, 0, 0.06, 0); ring.rotation.x = -Math.PI / 2; ring.castShadow = false; world.add(ring);
    [0, Math.PI / 2].forEach(a => { const s = boxUV(6, 0.1, 400, mats.street, 0, 0.055, 0, 6); s.rotation.y = a; s.castShadow = false; world.add(s); }); }

  // ---------- Heldenschule ----------
  const sch = new THREE.Group(); world.add(sch); const schWins = [];
  { const W = 26, D = 10, H = 9, cz = -4;
    sch.add(boxUV(W, H, D, mats.wallY, 0, H / 2, cz, 3)); sch.add(boxUV(W + 0.6, 0.5, D + 0.6, mats.trimB, 0, H + 0.25, cz, 2));
    const roof = gable(W + 0.6, 3.6, D + 1.4, mats.roofR); roof.rotation.y = 0; roof.position.set(0, H + 0.5, cz); sch.add(roof);
    // Fenster in zwei Etagen (blaue Rahmen, helles Glas)
    for (const y of [2.4, 6.2]) for (let i = -5; i <= 5; i++) { if (y < 3 && Math.abs(i) < 1) continue; const x = i * 2.25;
      const fr = box(1.6, 2.0, 0.2, mats.trimB, x, y, cz + D / 2 + 0.06); sch.add(fr); const gl = box(1.3, 1.7, 0.2, mats.glass, x, y, cz + D / 2 + 0.1); sch.add(gl); schWins.push(gl); }
    // Tür, Vordach, Treppe
    sch.add(box(3.0, 3.4, 0.3, mats.red, 0, 1.7, cz + D / 2 + 0.1)); sch.add(box(0.12, 3.0, 0.1, mats.white, 0, 1.6, cz + D / 2 + 0.28));
    sch.add(box(4.6, 0.25, 2.0, mats.trimB, 0, 3.8, cz + D / 2 + 1.0)); sch.add(boxUV(5, 0.3, 1.6, mats.concrete, 0, 0.15, cz + D / 2 + 0.8, 1));
    // Schild mit Blitz
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.6), M({ map: label('⚡ HELDENSCHULE ⚡', { bg: '#1f7aff', color: '#ffe14a', size: 150, w: 1600, h: 256, stroke: 10, strokeColor: '#0a2a6a' }) }));
    sg.position.set(0, H - 0.9, cz + D / 2 + 0.08); sch.add(sg);
    // Uhrturm in der Mitte
    sch.add(boxUV(3.4, 4.5, 3.4, mats.wallW, 0, H + 2.2, cz, 2)); const tr = mesh(new THREE.ConeGeometry(2.8, 3.2, 4), mats.roofR, 0, H + 6.0, cz); tr.rotation.y = Math.PI / 4; sch.add(tr);
    const clk = cyl(1.1, 1.1, 0.12, M({ color: 0xffffff }), 0, H + 2.6, cz + 1.75, 24); clk.rotation.x = Math.PI / 2; sch.add(clk);
    [0, 1].forEach(k => { const h = box(0.08, k ? 0.8 : 0.55, 0.05, mats.black, 0, H + 2.6 + (k ? 0.35 : 0.22), cz + 1.83); h.rotation.z = k ? 0.4 : -1.4; sch.add(h); });
    // Fahne + Fahnenmast
    sch.add(cyl(0.08, 0.08, 9, mats.metal, 15, 4.5, 6, 8)); const fl = mesh(new THREE.PlaneGeometry(2.4, 1.5), M({ map: label('⚡', { bg: '#ff3b3b', color: '#ffe14a', size: 200, w: 384, h: 240 }), side: THREE.DoubleSide }), 16.25, 8.2, 6); sch.add(fl); }

  // Fußballtore, Bank, Baum
  [[-2, 6.4], [-2, 31.6]].forEach(([x, z], i) => { const g = new THREE.Group(); g.position.set(x + 8.6, 0, z); g.rotation.y = i ? Math.PI : 0; world.add(g);
    [-1.6, 1.6].forEach(px => g.add(cyl(0.07, 0.07, 1.6, mats.white, px, 0.8, 0, 8))); const top = cyl(0.07, 0.07, 3.2, mats.white, 0, 1.6, 0, 8); top.rotation.z = Math.PI / 2; g.add(top);
    const net = mesh(new THREE.PlaneGeometry(3.2, 1.6), M({ color: 0xffffff, transparent: true, opacity: 0.35, side: THREE.DoubleSide }), 0, 0.8, -0.6); net.rotation.x = 0.35; g.add(net); });
  const ball = sphere(0.18, M({ map: label('⚽', { bg: '#ffffff', color: '#111', size: 200, w: 256, h: 256 }) }), 0, 0.18, 0, 16); world.add(ball);
  { const b = new THREE.Group(); b.position.set(...BENCH); b.rotation.y = 0.5; world.add(b); b.add(boxUV(2.4, 0.12, 0.6, mats.wood, 0, 0.5, 0, 1)); b.add(boxUV(2.4, 0.5, 0.1, mats.wood, 0, 0.85, -0.28, 1)); [-1, 1].forEach(s => b.add(box(0.1, 0.5, 0.5, mats.steel, s * 1.0, 0.25, 0)));
    const t = new THREE.Group(); t.position.set(...TREE); world.add(t); t.add(cyl(0.35, 0.5, 4, mats.bark, 0, 2, 0, 10)); [[0, 5, 0, 2.4], [1.2, 4.2, 0.6, 1.6], [-1.1, 4.4, -0.4, 1.7], [0.3, 5.8, -0.5, 1.6]].forEach(([x, y, z, rr]) => t.add(sphere(rr, mats.leaves, x, y, z, 12))); }
  // Bäume am Rand
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + 0.2, d = 30 + r() * 6; const x = Math.sin(a) * d, z = Math.cos(a) * d; if (z > 5 && Math.abs(x) < 22) continue; const t = new THREE.Group(); t.position.set(x, 0, z); world.add(t); t.add(cyl(0.3, 0.4, 3, mats.bark, 0, 1.5, 0, 8)); t.add(sphere(1.8 + r(), mats.leaves, 0, 4, 0, 10)); }

  // ---------- Schulfest: Wimpel, Stände, Ballons, Bühne ----------
  const fest = new THREE.Group(); world.add(fest);
  { const cols = KIDCOL.map(c => M({ color: c, roughness: 0.6, side: THREE.DoubleSide }));
    const string = (x0, z0, x1, z1, y = 4.2) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / 0.7); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; const tri = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.5, 3), cols[i % cols.length]); tri.rotation.x = Math.PI; tri.position.set(x0 + (x1 - x0) * t, y - 0.6 * Math.sin(t * Math.PI) - 0.25, z0 + (z1 - z0) * t); tri.rotation.y = Math.atan2(x1 - x0, z1 - z0); fest.add(tri); } };
    [[-14, 8], [-4, 8], [6, 8], [16, 8]].forEach(([x, z]) => fest.add(cyl(0.08, 0.08, 4.4, mats.white, x, 2.2, z, 6)));
    string(-14, 8, -4, 8); string(-4, 8, 6, 8); string(6, 8, 16, 8);
    [[-12, 24, 0], [-5, 27, 1], [13, 26, 2]].forEach(([x, z, k]) => { const st = new THREE.Group(); st.position.set(x, 0, z); st.rotation.y = Math.PI; fest.add(st);
      st.add(boxUV(3, 1.0, 1.2, mats.wood, 0, 0.5, 0, 1)); [-1.4, 1.4].forEach(px => [-0.5, 0.5].forEach(pz => st.add(cyl(0.05, 0.05, 2.6, mats.white, px, 1.3, pz, 6))));
      const roof = box(3.4, 0.15, 1.8, cols[k * 2], 0, 2.6, 0); st.add(roof); const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.5), M({ map: label(['WAFFELN', 'LIMO', 'LOSE'][k], { bg: '#ffffff', color: '#e8222a', size: 140, w: 900, h: 180 }) })); sg.position.set(0, 2.1, 0.61); st.add(sg); });
    for (let i = 0; i < 14; i++) { const x = -15 + r() * 30, z = 9 + r() * 4; const h = 3 + r() * 2; fest.add(cyl(0.01, 0.01, h, mats.white, x, h / 2, z, 3)); const bl = sphere(0.45, cols[i % cols.length], x, h + 0.4, z, 12); bl.scale.y = 1.2; fest.add(bl); }
    // Bühne mit Banner
    const sg = new THREE.Group(); sg.position.set(...STAGE); sg.rotation.y = -0.6; fest.add(sg); sg.add(boxUV(6, 0.8, 3.5, mats.wood, 0, 0.4, 0, 1));
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.1), M({ map: label('SCHULFEST', { bg: '#ff3b8d', color: '#ffffff', size: 160, w: 1400, h: 256 }) })); ban.position.set(0, 3.6, -1.6); sg.add(ban); [-2.9, 2.9].forEach(x => sg.add(cyl(0.08, 0.08, 4.1, mats.white, x, 2.0, -1.6, 6))); }

  // ---------- Stadt ----------
  const houses = [];
  { const HC = [0xff6a6a, 0x6ad0ff, 0xffd84a, 0x9aff6a, 0xff9ad8, 0xb89aff, 0xffb04a, 0x6affd0]; const RC = [0xe8382a, 0x2a5ad8, 0x8a3a2a, 0x3a8a3a];
    for (let ring = 0; ring < 3; ring++) { const R0 = 52 + ring * 22, n = 18 + ring * 6; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + ring * 0.2 + r() * 0.05; if (Math.abs(Math.sin(a)) < 0.06 || Math.abs(Math.cos(a)) < 0.06) continue;
      const x = Math.sin(a) * R0, z = Math.cos(a) * R0; const w = 6 + r() * 4, d = 6 + r() * 3, h = 5 + r() * 6 + ring * 2; const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = a + Math.PI; world.add(g);
      g.add(boxUV(w, h, d, M({ map: T.plaster(HC[(i + ring) % HC.length], 2) }), 0, h / 2, 0, 3)); const rf = gable(w + 0.4, 2.4, d + 0.4, M({ map: T.roof(RC[i % RC.length], 2, 1) })); rf.position.y = h; g.add(rf);
      for (let fy = 1.8; fy < h - 1; fy += 2.6) for (let fx = -w / 2 + 1.4; fx < w / 2 - 1; fx += 2.2) g.add(box(1.0, 1.3, 0.1, mats.glass, fx, fy, d / 2 + 0.03));
      houses.push(g); } }
    // Rathaus mit Turm im Norden (+x)
    const rh = new THREE.Group(); rh.position.set(62, 0, -10); rh.rotation.y = -Math.PI / 2; world.add(rh); rh.add(boxUV(14, 10, 10, M({ map: T.plaster(0xfff0d8, 3) }), 0, 5, 0, 3)); rh.add(boxUV(4, 12, 4, M({ map: T.plaster(0xffe0b0, 3) }), 0, 16, 0, 2));
    const rt = mesh(new THREE.ConeGeometry(3.4, 4.5, 4), mats.roofR, 0, 24.3, 0); rt.rotation.y = Math.PI / 4; rh.add(rt); }

  // ---------- Bunker (Klassenarbeit) ----------
  const bunker = new THREE.Group(); bunker.position.set(...BUNKER); world.add(bunker);
  { bunker.add(boxUV(12, 0.2, 10, mats.concrete, 0, -0.06, 0, 2)); bunker.add(boxUV(12, 0.2, 10, mats.concrete, 0, 3.6, 0, 2));
    [[0, -5, 12, 0], [0, 5, 12, 0], [-6, 0, 10, Math.PI / 2], [6, 0, 10, Math.PI / 2]].forEach(([x, z, w, ry]) => { const b = boxUV(w, 3.8, 0.4, M({ map: T.metal(0x7a8490, 2), metalness: 0.5, roughness: 0.5 }), x, 1.8, z, 2); b.rotation.y = ry; bunker.add(b); });
    for (let i = 0; i < 12; i++) [-4.75].forEach(z => bunker.add(sphere(0.06, mats.steel, -5.4 + i * 1.0, 3.2, z + -0.0, 6)));
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.8), M({ map: label('BUNKER · KLASSENARBEIT', { bg: '#ffd23f', color: '#111', size: 90, w: 1400, h: 256 }) })); sg.position.set(0, 2.9, -4.78); bunker.add(sg);
    // gelb-schwarze Warnstreifen
    const strp = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#ffd23f'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; for (let i = -2; i < 10; i++) { x.beginPath(); x.moveTo(i * 32, h); x.lineTo(i * 32 + 16, h); x.lineTo(i * 32 + 48, 0); x.lineTo(i * 32 + 32, 0); x.fill(); } }, [6, 1]);
    const st = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 0.4), M({ map: strp })); st.position.set(0, 0.5, -4.78); bunker.add(st);
    for (let i = 0; i < 6; i++) { const x = -3 + (i % 3) * 3, z = -0.5 + Math.floor(i / 3) * 2.4; bunker.add(boxUV(1.1, 0.06, 0.6, mats.wood, x, 0.72, z, 1)); bunker.add(box(1.0, 0.7, 0.05, mats.steel, x, 0.36, z - 0.25)); bunker.add(box(0.3, 0.02, 0.22, mats.white, x, 0.76, z)); }
    const l = new THREE.PointLight(0xfff4d8, 14, 14, 1.2); l.position.set(0, 3.2, 0); bunker.add(l); bunker.add(cyl(0.4, 0.4, 0.1, M({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1 }), 0, 3.45, 0, 16)); }

  // ---------- Büro mit Tresor ----------
  const office = new THREE.Group(); office.position.set(...OFFICE); world.add(office);
  const safeDoor = new THREE.Group();
  { office.add(boxUV(10, 0.2, 9, M({ map: T.carpet(0xb02a3a, 4) }), 0, -0.06, 0, 2)); office.add(boxUV(10, 0.2, 9, mats.wallW, 0, 3.6, 0, 2));
    [[0, -4.5, 10, 0], [-5, 0, 9, Math.PI / 2], [5, 0, 9, Math.PI / 2]].forEach(([x, z, w, ry]) => { const b = boxUV(w, 3.8, 0.3, M({ map: T.plaster(0x8ad0ff, 2) }), x, 1.8, z, 2); b.rotation.y = ry; office.add(b); });
    office.add(boxUV(2.6, 0.12, 1.2, mats.woodDark, 1.5, 0.8, -1.0, 1)); office.add(boxUV(2.4, 0.75, 1.0, mats.woodDark, 1.5, 0.38, -1.0, 1));
    // Tresor
    const sf = new THREE.Group(); sf.position.set(-2.2, 0, -3.7); office.add(sf); sf.add(box(2.2, 2.6, 1.4, mats.steel, 0, 1.3, 0, 0.08)); safeDoor.position.set(-0.95, 1.3, 0.72); sf.add(safeDoor);
    safeDoor.add(box(1.9, 2.3, 0.12, mats.metal, 0.95, 0, 0, 0.05)); const dial = cyl(0.3, 0.3, 0.1, mats.gold, 1.25, 0.25, 0.1, 20); dial.rotation.x = Math.PI / 2; safeDoor.add(dial); const hdl = box(0.5, 0.08, 0.12, mats.gold, 1.25, -0.35, 0.1); safeDoor.add(hdl);
    const kh = box(0.08, 0.2, 0.05, mats.black, 0.5, -0.35, 0.09); safeDoor.add(kh);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.35), M({ map: label('ZEUGNISSE', { bg: '#ff3b3b', color: '#fff', size: 130, w: 900, h: 220 }) })); sg.position.set(0.95, 0.85, 0.07); safeDoor.add(sg);
    const pics = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), M({ map: label('BESTER DIREKTOR', { bg: '#ffe14a', color: '#1f4a9a', size: 90, w: 1024, h: 640 }) })); pics.position.set(2.0, 2.3, -4.33); office.add(pics);
    const l = new THREE.PointLight(0xfff0d8, 10, 14, 1.2); l.position.set(0, 3.2, 0); office.add(l); }

  // ---------- Mensa ----------
  const mensa = new THREE.Group(); mensa.position.set(...MENSA); world.add(mensa);
  const plates = [];
  { mensa.add(boxUV(14, 0.2, 10, M({ map: T.planks(0xe8b878, 3, 3, 9) }), 0, -0.06, 0, 2)); mensa.add(boxUV(14, 0.2, 10, mats.wallW, 0, 3.8, 0, 2));
    [[0, -5, 14, 0], [-7, 0, 10, Math.PI / 2], [7, 0, 10, Math.PI / 2]].forEach(([x, z, w, ry]) => { const b = boxUV(w, 4, 0.3, M({ map: T.plaster(0xb8ff9a, 2) }), x, 1.9, z, 2); b.rotation.y = ry; mensa.add(b); });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.9), M({ map: label('MENSA', { bg: '#ff7a12', color: '#fff', size: 170, w: 1024, h: 230 }) })); sg.position.set(0, 3.0, -4.83); mensa.add(sg);
    mensa.add(boxUV(8, 1.0, 1.0, mats.metal, 0, 0.5, -3.8, 1)); for (let i = 0; i < 4; i++) mensa.add(box(1.4, 0.15, 0.7, M({ color: [0xffcc33, 0xff6a3a, 0x7ad04a, 0xd8a060][i] }), -2.7 + i * 1.8, 1.07, -3.8));
    const priceT = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), M({ map: label('TAUBEN: 0 €', { bg: '#1f7aff', color: '#ffe14a', size: 120, w: 1024, h: 512 }) })); priceT.position.set(4.6, 2.3, -4.83); mensa.add(priceT);
    // langer Tisch mit Tellern
    mensa.add(boxUV(6, 0.12, 1.4, mats.wood, 0, 0.8, 0.5, 1)); [-2.5, 2.5].forEach(x => mensa.add(box(0.12, 0.8, 1.2, mats.steel, x, 0.4, 0.5)));
    [-1, 1].forEach(s => mensa.add(boxUV(6, 0.1, 0.4, mats.wood, 0, 0.45, 0.5 + s * 1.0, 1)));
    for (let i = 0; i < 6; i++) { const p = cyl(0.22, 0.18, 0.04, mats.white, -2.2 + i * 0.88, 0.88, 0.5 + (i % 2 ? 0.25 : -0.25), 16); mensa.add(p); const f = sphere(0.1, M({ color: [0xffd23f, 0xff7a3a, 0x8ae04a][i % 3] }), p.position.x, 0.93, p.position.z, 8); f.scale.y = 0.5; mensa.add(f); plates.push(p); }
    const l = new THREE.PointLight(0xfff4e0, 12, 16, 1.2); l.position.set(0, 3.4, 0.5); mensa.add(l); }

  // ---------- Requisiten ----------
  const key = new THREE.Group(); { const rg = mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 18), mats.gold); key.add(rg); const sh = box(0.035, 0.28, 0.03, mats.gold, 0, -0.22, 0); key.add(sh); [-0.3, -0.36].forEach(y => key.add(box(0.08, 0.035, 0.03, mats.gold, 0.05, y, 0))); } world.add(key);
  const keyGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('255,255,220', '255,210,60'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 })); keyGlow.scale.setScalar(0.9); key.add(keyGlow);
  const cake = new THREE.Group(); { cake.add(cyl(0.35, 0.35, 0.3, mats.cake, 0, 0.15, 0, 20)); cake.add(cyl(0.36, 0.36, 0.06, mats.cream, 0, 0.3, 0, 20)); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; cake.add(cyl(0.015, 0.015, 0.14, M({ color: KIDCOL[i % 6] }), Math.cos(a) * 0.24, 0.4, Math.sin(a) * 0.24, 5)); const fl = sphere(0.025, mats.flame, Math.cos(a) * 0.24, 0.49, Math.sin(a) * 0.24, 6); fl.scale.y = 1.6; cake.add(fl); } } world.add(cake);
  const partyHat = mesh(new THREE.ConeGeometry(0.28 * S * 2.4, 0.75 * S * 2.4, 14), M({ map: label('★', { bg: '#ff3b8d', color: '#ffe14a', size: 200, w: 256, h: 256 }) }));
  const cape = new THREE.Group(); { const c = mesh(new THREE.PlaneGeometry(2.0 * S, 3.2 * S, 1, 4), mats.cape); c.position.set(0, -1.4 * S, 0); cape.add(c); }
  // Geschwindigkeits-Streifen (Ben)
  const streaks = new THREE.Group(); world.add(streaks); for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1), mats.speed); streaks.add(s); }
  function setStreaks(p, ry, len = 4, t = 0) { streaks.visible = true; streaks.position.set(...p); streaks.rotation.y = ry; streaks.children.forEach((s, i) => { s.scale.z = len * (0.6 + 0.4 * Math.sin(i * 1.7)); s.position.set(((i % 3) - 1) * 0.28, 0.3 + Math.floor(i / 3) * 0.45, -s.scale.z / 2 - 0.4 - 0.3 * Math.sin(t * 9 + i)); }); }
  // Röntgenstrahlen (Jonas)
  const xbeams = new THREE.Group(); [-1, 1].forEach(sd => { const g = new THREE.ConeGeometry(0.09, 1, 10, 1, true); g.translate(0, -0.5, 0); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mats.xray); m.position.x = sd * 0.1 * 1; xbeams.add(m); });
  const xeyes = [-0.28, 0.28].map(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.075 * S * 2.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0xaff6ff })); e.position.set(x * S, 0.68 * S, 0.66 * S); return e; });
  // Konfetti
  const NC = 500; const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.12, 0.07), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NC); conf.frustumCulled = false; world.add(conf);
  const cseed = Array.from({ length: NC }, () => [r(), r(), r(), r()]); const cm4 = new THREE.Matrix4(), cq = new THREE.Quaternion(), cs = new THREE.Vector3(1, 1, 1), cp = new THREE.Vector3(), ce = new THREE.Euler();
  cseed.forEach((s, i) => conf.setColorAt(i, new THREE.Color(KIDCOL[i % 6])));
  function setConfetti(c, t, rad = 6, on = true) { conf.visible = on; if (!on) return; for (let i = 0; i < NC; i++) { const [a, b, d, e] = cseed[i]; const y = ((d * 7 - t * (1.2 + e)) % 7 + 7) % 7; cp.set(c.x + (a - 0.5) * rad * 2 + Math.sin(t * 2 + i) * 0.3, c.y + y, c.z + (b - 0.5) * rad * 2); ce.set(t * 4 + i, t * 3 + i * 2, 0); cq.setFromEuler(ce); cm4.compose(cp, cq, cs); conf.setMatrixAt(i, cm4); } conf.instanceMatrix.needsUpdate = true; }

  // ---------- Tauben: Heldentauben + Schwarm ----------
  const pigeons = Array.from({ length: 10 }, () => { const p = makePigeon(mats); world.add(p); return p; });
  const NS = 700; const P = pigeonParts();
  const swBody = new THREE.InstancedMesh(P.body, mats.pgBody, NS), swHead = new THREE.InstancedMesh(P.head, mats.pgBody, NS), swNeck = new THREE.InstancedMesh(P.neck, mats.pgNeck, NS), swW = [new THREE.InstancedMesh(P.wing, mats.pgWing, NS), new THREE.InstancedMesh(P.wing, mats.pgWing, NS)];
  const swarm = [swBody, swHead, swNeck, ...swW]; swarm.forEach(m => { m.frustumCulled = false; m.castShadow = true; world.add(m); });
  const sseed = Array.from({ length: NS }, () => [r(), r(), r(), r(), r()]);
  const sm = new THREE.Matrix4(), sq = new THREE.Quaternion(), sv = new THREE.Vector3(), ss = new THREE.Vector3(), wm = new THREE.Matrix4(), wl = new THREE.Matrix4();
  // Schwarm: Start um c (Radius r0 am Boden/Dächern), k 0..1 = aufsteigen und über die Stadt ausschwärmen; mode 'up' | 'back' (zurück zu c)
  function setSwarm(c, k, t, o = {}) { const on = o.on ?? true; swarm.forEach(m => m.visible = on); if (!on) return; const scl = o.scale ?? 1.6, spread = o.spread ?? 90, h = o.height ?? 22, n = o.count ?? NS;
    for (let i = 0; i < NS; i++) { const [a, b, d, e, f] = sseed[i]; if (i >= n) { sm.makeScale(0, 0, 0); swarm.forEach(m => m.setMatrixAt(i, sm)); continue; }
      const kk = Math.min(1, Math.max(0, k * (1.25 + e * 0.5) - d * 0.35)); const ang = a * Math.PI * 2, rad0 = (o.r0 ?? 6) * Math.sqrt(b);
      const rad = rad0 + spread * kk * (0.4 + 0.6 * f); const y = (o.y0 ?? 0.3) + h * Math.sin(Math.min(1, kk * 1.6) * Math.PI / 2) * (0.6 + 0.6 * e) + Math.sin(t * 2 + i) * 0.3 * kk;
      sv.set(c.x + Math.cos(ang + kk * 0.6) * rad, c.y + y, c.z + Math.sin(ang + kk * 0.6) * rad);
      const dir = Math.atan2(Math.cos(ang + 0.6) , -Math.sin(ang + 0.6)); sq.setFromEuler(new THREE.Euler(kk > 0.02 ? -0.35 : 0, -ang + Math.PI / 2 - 0.6, 0)); ss.setScalar(scl);
      sm.compose(sv, sq, ss); swBody.setMatrixAt(i, sm); swHead.setMatrixAt(i, sm); swNeck.setMatrixAt(i, sm);
      const flap = kk > 0.02 ? 0.2 + 0.9 * Math.sin(t * 22 + i * 1.3) : -0.15;
      [-1, 1].forEach((s, j) => { wl.makeRotationZ(s * flap * -1); wl.setPosition(s * 0.1, 0.06, 0); wm.multiplyMatrices(sm, wl); if (s < 0) { wl.makeScale(-1, 1, 1); wm.multiply(wl); } swW[j].setMatrixAt(i, wm); }); }
    swarm.forEach(m => m.instanceMatrix.needsUpdate = true); }

  // ---------- Figuren ----------
  const ich = avatar(CAST.ich, KID), lena = avatar(CAST.lena, KID), ben = avatar(CAST.ben, KID), jonas = avatar(CAST.jonas, KID), brummer = avatar(CAST.brummer), koechin = avatar(CAST.koechin);
  const kids = KIDS.map(k => avatar(k, KID));
  lena.userData.torso.add(cape); cape.position.set(0, 1.95 * S, -0.55 * S); cape.rotation.x = 0.15;
  xeyes.forEach(e => jonas.userData.head.add(e)); jonas.userData.head.add(xbeams); xbeams.position.set(0, 0.68 * S, 0.7 * S);
  ich.userData.head.add(partyHat); partyHat.position.set(0, 1.55 * S, 0); partyHat.rotation.z = 0.15;
  const all = [ich, lena, ben, jonas, brummer, koechin, ...kids]; all.forEach(a => scene.add(a));

  const R = { world, sch, schWins, houses, fest, bunker, office, mensa, safeDoor, plates, key, keyGlow, cake, partyHat, cape, streaks, setStreaks, xbeams, xeyes, setConfetti, conf, pigeons, setSwarm, swarm, ball, mats,
    ich, lena, ben, jonas, brummer, koechin, kids, all };
  function reset() {
    key.visible = false; cake.visible = false; partyHat.visible = false; streaks.visible = false; xbeams.visible = false; xeyes.forEach(e => e.visible = false); conf.visible = false; swarm.forEach(m => m.visible = false); fest.visible = false;
    pigeons.forEach(p => { p.visible = false; p.scale.setScalar(1); p.rotation.set(0, 0, 0); p.userData.fold(); }); ball.position.set(9, 0.18, 22); safeDoor.rotation.y = 0; cape.rotation.x = 0.15;
    all.forEach(a => { a.visible = false; a.rotation.set(0, 0, 0); a.position.set(0, -100, 0); a.userData.torso.rotation.set(0, 0, 0); a.userData.head.rotation.set(0, 0, 0); a.userData.legs.forEach(l => l.rotation.set(0, 0, 0)); a.userData.arms.forEach(l => l.rotation.set(0, 0, 0)); pose(a, {}); a.userData.hip.position.y = 2 * S; a.userData.setMouthOpen(false); a.userData.setFace('smile'); });
  }
  reset();
  return { R, reset };
}
