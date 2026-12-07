// Welt v2: „Heldenschule“ – große weiße Schule (U-Form, 3 Etagen) mit bunter Schrift, Schulhof, oranger Basketballplatz, Sportplatz,
// dichte Stadt ringsum (Häuserblocks an Straßen, Läden, Autos, Bäume, Laternen), Kirche mit hohem Turm als Landmarke.
// Schule: Front nach +z, Hof z -3..28, Straße vor der Schule bei z = 40. Innenräume weit weg: Bunker (x = 400), Büro (x = 400, z = 80), Mensa (x = 400, z = 160).
import * as THREE from 'three';
import { createAvatar, pose } from './avatar.js';
import { T, M, mesh, box, boxUV, cyl, sphere, label, rng, gable } from './tex.js';

export const S = 0.36, KID = 0.85;
export const H1 = 4.4, FLOORS = 3, SH = H1 * FLOORS;      // Etagenhöhe, Schulhöhe
export const ROOF = SH + 0.05;                              // Dachfläche (begehbar)
export const BENCH = [-12, 0, 16];
export const TREE = [-15, 0, 13];
export const STAGE = [9, 0, 20];
export const CHURCH = [-105, 0, 145];                        // Kirche (Turm-Fuß)
export const SPIRE_TOP = 58;
export const KEY_SPOT = [CHURCH[0], 44.6, CHURCH[2] + 3.3]; // Schlüssel auf dem Turm-Sims (Front +z)
export const BUNKER = [400, 0, 0], OFFICE = [400, 0, 80], MENSA = [400, 0, 160];

function canvasTex(w, h, draw, rep = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; }
const glowTex = (c0 = '255,255,255', c1 = '255,220,120') => canvasTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, `rgba(${c0},1)`); g.addColorStop(0.3, `rgba(${c1},0.7)`); g.addColorStop(1, `rgba(${c1},0)`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
const hex = (c) => '#' + new THREE.Color(c).getHexString();
// Fassade: ein Fenster pro Kachel (3 m breit × Etagenhöhe), Wandfarbe + Fenster mit Rahmen, Sims, leichter Schmutz
function facadeTex(wall, frame = '#ffffff', glass = '#6f9cc0', seed = 1, shop = false) {
  return canvasTex(256, 256, (x, w, h) => { const r = rng(seed); x.fillStyle = wall; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.05})`; x.fillRect(r() * w, r() * h, 2, 2); }
    if (shop) { x.fillStyle = '#3a4048'; x.fillRect(10, 40, w - 20, h - 40); const g = x.createLinearGradient(0, 50, 0, h); g.addColorStop(0, '#9cc8e8'); g.addColorStop(1, '#4a6a88'); x.fillStyle = g; x.fillRect(18, 48, w - 36, h - 48); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(30, 60, 30, h - 80); return; }
    x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(0, h - 14, w, 6);                     // Geschossband
    x.fillStyle = frame; x.fillRect(64, 56, 128, 136);
    const g = x.createLinearGradient(0, 64, 0, 184); g.addColorStop(0, glass); g.addColorStop(1, hex(new THREE.Color(glass).multiplyScalar(0.65))); x.fillStyle = g; x.fillRect(74, 66, 108, 116);
    x.fillStyle = frame; x.fillRect(125, 66, 6, 116); x.fillRect(74, 116, 108, 5);
    x.fillStyle = 'rgba(255,255,255,0.28)'; x.beginPath(); x.moveTo(80, 70); x.lineTo(112, 70); x.lineTo(84, 170); x.lineTo(80, 170); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(58, 192, 140, 10); });                  // Fensterbank
}
// Box mit Fassade auf den Seiten (Kachel = tw × th Meter) und Dachmaterial oben
function facadeBox(w, h, d, fac, roof, tw = 3, th = 3.2) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); if (ay > 0.5) { uv.setXY(i, uv.getX(i) * w / 8, uv.getY(i) * d / 8); continue; } const sx = ax > 0.5 ? d : w; uv.setXY(i, uv.getX(i) * sx / tw, uv.getY(i) * h / th); }
  const m = new THREE.Mesh(g, [fac, fac, roof, roof, fac, fac]); m.castShadow = m.receiveShadow = true; return m;
}

export const CAST = {
  ich:    { skin: 0xf0c49a, face: 'smile', hair: { style: 'spiky', color: 0x4a2814 }, top: { type: 'hoodie', color: 0xff6a12 }, bottom: { type: 'jeans', color: 0x2c4a7a }, shoes: { color: 0x1fb89a, sole: 0xffffff }, bag: { color: 0x2a3a5a, strap: 0x1a2030 } },
  lena:   { skin: 0xf6d6c0, face: 'smile', hair: { style: 'ponytail', color: 0xe8b84a }, top: { type: 'jacket', color: 0x14a8b8, kind: 'cotton', inner: 0xffffff }, bottom: { type: 'jeans', color: 0x6a90c8 }, shoes: { color: 0xff5a9a, sole: 0xffffff } },
  ben:    { skin: 0x9a6a46, face: 'grin', hair: { style: 'curly', color: 0x161010 }, top: { type: 'jacket', color: 0xd8222a, kind: 'cotton', inner: 0xf4f4f4 }, bottom: { type: 'jogger', color: 0x1e1e24, stripe: 0xffffff }, shoes: { color: 0xffffff, sole: 0xd8222a } },
  jonas:  { skin: 0xf2d0b0, face: 'smile', hair: { style: 'swoop', color: 0x2a2018 }, top: { type: 'sweater', color: 0x2e6a48, inner: 0xffffff }, bottom: { type: 'slacks', color: 0x6a6a70 }, shoes: { color: 0x5a3a22, sole: 0x2a1a10 }, glasses: 0x1a1a1a },
  brummer:{ skin: 0xf0c0a0, face: 'smile', hair: { style: 'fringe', color: 0x9a9a9a }, top: { type: 'shirt', color: 0xf4f4f8, tie: 0xb02a2a }, bottom: { type: 'slacks', color: 0x34405a }, shoes: { color: 0x1e1e1e, sole: 0x111111 }, glasses: 0x2a2a2a },
};
const KIDS = [
  { skin: 0x8a5a3a, hair: { style: 'curly', color: 0x1a1210 }, top: { type: 'hoodie', color: 0x7a4fd0 }, bottom: { type: 'jeans', color: 0x2a3a5a }, shoes: { color: 0xffffff, sole: 0xdddddd } },
  { skin: 0xf2d0b0, hair: { style: 'bun', color: 0xb85a2a }, top: { type: 'tee', color: 0xffd23f, print: 'star', printColor: 0xff5a3a }, bottom: { type: 'skirt', color: 0x2a4a8a }, shoes: { color: 0x2a2a2a, sole: 0xffffff } },
  { skin: 0xd9a273, hair: { style: 'fringe', color: 0x141010 }, top: { type: 'flannel', color: 0x3a6ad8, inner: 0x222222 }, bottom: { type: 'cargo', color: 0x6a6450 }, shoes: { color: 0x3a3a3a, sole: 0xffffff } },
  { skin: 0xf4dccc, hair: { style: 'long', color: 0x5a2a14 }, top: { type: 'sweater', color: 0xff8ac8, inner: 0xffffff }, bottom: { type: 'jeans', color: 0x3b5b8c }, shoes: { color: 0xffffff, sole: 0xff8ac8 } },
  { skin: 0xc8946a, hair: { style: 'spiky', color: 0x2a1a10 }, top: { type: 'tee', color: 0x2ab84a, print: 'bolt', printColor: 0xffffff }, bottom: { type: 'shorts', color: 0x2a2a34 }, shoes: { color: 0x2a5aff, sole: 0xffffff } },
  { skin: 0xf0c8a8, hair: { style: 'ponytail', color: 0x1a1210 }, top: { type: 'hoodie', color: 0xf4f4f4 }, bottom: { type: 'jogger', color: 0x3a4a8a, stripe: 0xffd23f }, shoes: { color: 0xff3b3b, sole: 0xffffff } },
];
KIDS.forEach(k => { k.face = 'smile'; });
function avatar(spec, sc = 1) { const a = createAvatar(spec); a.scale.setScalar(sc); a.userData.sc = sc; return a; }

// ---------- Taube ----------
function pigeonParts() {
  const body = new THREE.SphereGeometry(0.16, 12, 9); body.scale(1, 0.85, 1.5);
  const neck = new THREE.SphereGeometry(0.1, 10, 7); neck.translate(0, 0.1, 0.16);
  const head = new THREE.SphereGeometry(0.085, 10, 8); head.translate(0, 0.2, 0.22);
  const beak = new THREE.ConeGeometry(0.022, 0.07, 6); beak.rotateX(Math.PI / 2); beak.translate(0, 0.19, 0.32);
  const tail = new THREE.BoxGeometry(0.15, 0.03, 0.18); tail.translate(0, 0.02, -0.3);
  const wing = new THREE.BoxGeometry(0.32, 0.03, 0.22); wing.translate(0.16, 0, 0);
  return { body, neck, head, beak, tail, wing };
}
function makePigeon(mats) {
  const P = pigeonParts(); const g = new THREE.Group();
  const add = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; g.add(o); return o; };
  add(P.body, mats.pgBody); add(P.neck, mats.pgNeck); add(P.head, mats.pgHead); add(P.beak, mats.pgBeak); add(P.tail, mats.pgDark);
  [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 5), mats.pgEye); e.position.set(s * 0.065, 0.22, 0.27); g.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.01, 5, 4), mats.black); p.position.set(s * 0.079, 0.222, 0.28); g.add(p);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.012, 0.12), mats.pgDark); bar.position.set(s * 0.17, 0.08, -0.02); g.add(bar); });
  const wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * 0.1, 0.06, 0); g.add(w); const m = new THREE.Mesh(P.wing, mats.pgWing); m.scale.x = s; m.castShadow = true; w.add(m); return w; });
  [-1, 1].forEach(s => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 4), mats.pgLeg); l.position.set(s * 0.05, -0.17, 0); g.add(l); });
  g.userData = { flap(t, amt = 1) { wings.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * amt * (0.2 + 0.9 * Math.sin(t))); }, fold() { wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * 0.15); } };
  return g;
}

export function build(E) {
  const { scene } = E; const r = rng(91);
  const plaster = (c, s = 1) => M({ map: T.plaster(c, s), roughness: 0.85 });
  const mats = {
    grass: M({ map: T.grass(0x4fb83a, 1), roughness: 0.95 }), paving: M({ map: T.stone(0xb8b4ac, 1), roughness: 0.9 }), asphalt: M({ map: T.gravel(0x4a4e54, 1), roughness: 0.95 }), walk: M({ map: T.stone(0xc8c4bc, 1), roughness: 0.9 }),
    schoolFac: M({ map: facadeTex('#f4f2ec', '#f8f8f8', '#5f8fb8', 3), roughness: 0.8 }), schoolBase: M({ map: T.stone(0xa8a8a4, 2) }), roofGray: M({ color: 0x8a8c90, roughness: 0.9 }), trim: M({ color: 0xd8d8d4, roughness: 0.6 }),
    glassDoor: M({ color: 0x6a9cc8, roughness: 0.08, metalness: 0.4 }), metal: M({ color: 0xa8b0b8, metalness: 0.6, roughness: 0.35 }), steel: M({ color: 0x5a6470, metalness: 0.7, roughness: 0.4 }), white: M({ color: 0xffffff, roughness: 0.6 }),
    black: new THREE.MeshBasicMaterial({ color: 0x111111 }), gold: M({ color: 0xffc81e, metalness: 0.85, roughness: 0.25, emissive: 0x6a4a00, emissiveIntensity: 0.25 }),
    leaves: M({ map: T.leaves(0x3fa83a), roughness: 0.9 }), bark: M({ map: T.bark(0x6a4a2e, 1, 2) }), wood: M({ map: T.planks(0xb07a48, 1, 1, 5) }), concrete: M({ map: T.stone(0x9a9a96, 3) }),
    court: M({ color: 0xf06a1a, roughness: 0.75 }), courtLine: M({ color: 0xffffff, roughness: 0.6 }), track: M({ color: 0xc84a3a, roughness: 0.9 }), field: M({ map: T.grass(0x3fa838, 1), roughness: 0.95 }),
    pgBody: M({ color: 0x8890a8, roughness: 0.75 }), pgHead: M({ color: 0x6e7690, roughness: 0.75 }), pgDark: M({ color: 0x3e4458, roughness: 0.8 }), pgWing: M({ color: 0x9aa2b8, roughness: 0.75 }), pgNeck: M({ color: 0x4a9a7a, roughness: 0.35, metalness: 0.35, emissive: 0x3a2a6a, emissiveIntensity: 0.2 }),
    pgBeak: M({ color: 0x4a3a3a, roughness: 0.6 }), pgLeg: M({ color: 0xd86a6a, roughness: 0.6 }), pgEye: new THREE.MeshBasicMaterial({ color: 0xff7a1a }),
    xray: new THREE.MeshBasicMaterial({ color: 0x7af0ff, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending }),
    speed: new THREE.MeshBasicMaterial({ color: 0xfff6c8, transparent: true, opacity: 0.5, depthWrite: false }),
    cake: M({ color: 0xffeef4 }), cream: M({ color: 0xff7ab8 }), flame: new THREE.MeshBasicMaterial({ color: 0xffd040 }), copper: M({ color: 0x5aa88a, roughness: 0.55, metalness: 0.2 }), brick: M({ map: T.bricks(0xa85a3a, 3, 3) }),
  };
  const world = new THREE.Group(); scene.add(world);
  const add = (o) => { world.add(o); return o; };
  const plane = (w, d, m, x, y, z, rx = w / 4, rz = d / 4) => { const g = new THREE.PlaneGeometry(w, d); const p = mesh(g, m.clone ? m : m, x, y, z); p.rotation.x = -Math.PI / 2; p.castShadow = false; if (m.map) { p.material = m.clone(); p.material.map = m.map.clone(); p.material.map.needsUpdate = true; p.material.map.repeat.set(rx, rz); } return add(p); };

  // ---------- Boden: Rasen + Straßenraster ----------
  plane(1400, 1400, mats.grass, 0, 0, 0, 280, 280);
  // Straßen (10 m) + Gehwege (3 m) im Raster: Linien bei x = ±70, ±140, ±210 und z = -40, 40, 110, 180
  const XS = [-210, -140, -70, 70, 140, 210], ZS = [-110, -40, 40, 110, 180];
  const road = (x, z, w, d) => { plane(w, d, mats.asphalt, x, 0.03, z, w / 6, d / 6); };
  XS.forEach(x => { road(x, 35, 10, 520); [-1, 1].forEach(s => { const b = boxUV(3, 0.16, 520, mats.walk, x + s * 6.5, 0.08, 35, 2); b.castShadow = false; add(b); }); });
  ZS.forEach(z => { road(0, z, 520, 10); [-1, 1].forEach(s => { const b = boxUV(520, 0.16, 3, mats.walk, 0, 0.081, z + s * 6.5, 2); b.castShadow = false; add(b); }); });
  // Mittellinien
  const dash = M({ color: 0xf4f4f0, roughness: 0.6 });
  ZS.forEach(z => { for (let x = -255; x < 255; x += 6) { if (XS.some(c => Math.abs(x - c) < 7)) continue; const d = mesh(new THREE.PlaneGeometry(2.8, 0.18), dash, x, 0.045, z); d.rotation.x = -Math.PI / 2; d.castShadow = false; add(d); } });
  XS.forEach(x => { for (let z = -220; z < 290; z += 6) { if (ZS.some(c => Math.abs(z - c) < 7)) continue; const d = mesh(new THREE.PlaneGeometry(0.18, 2.8), dash, x, 0.045, z); d.rotation.x = -Math.PI / 2; d.castShadow = false; add(d); } });
  // Zebrastreifen vor der Schule
  for (let i = 0; i < 7; i++) { const d = mesh(new THREE.PlaneGeometry(0.6, 9), dash, -4 + i * 1.3, 0.046, 40); d.rotation.x = -Math.PI / 2; d.castShadow = false; add(d); }

  // ---------- Schule (U-Form, weiß, 3 Etagen) ----------
  const sch = new THREE.Group(); add(sch);
  { const main = facadeBox(64, SH, 16, mats.schoolFac, mats.roofGray, 3.2, H1); main.position.set(0, SH / 2, -11); sch.add(main);
    [-1, 1].forEach(s => { const wing = facadeBox(14, SH, 22, mats.schoolFac, mats.roofGray, 3.2, H1); wing.position.set(s * 25, SH / 2, 5); sch.add(wing);
      sch.add(box(14.6, 0.6, 22.6, mats.trim, s * 25, SH + 0.3, 5)); sch.add(box(14.4, 0.8, 22.4, mats.schoolBase, s * 25, 0.4, 5)); });
    sch.add(box(64.6, 0.6, 16.6, mats.trim, 0, SH + 0.3, -11)); sch.add(box(64.4, 0.8, 16.4, mats.schoolBase, 0, 0.4, -11));
    for (let f = 1; f < FLOORS; f++) { sch.add(box(36.2, 0.25, 0.3, mats.trim, 0, f * H1, -2.9)); [-1, 1].forEach(s => sch.add(box(0.3, 0.25, 22.2, mats.trim, s * 18.05, f * H1, 5))); }
    // Dachaufbauten (Technik) + Geländer für die Dach-Pause
    sch.add(boxUV(6, 2.2, 4, mats.concrete, -18, SH + 1.1, -14, 2)); sch.add(boxUV(4, 1.6, 3, mats.metal, 14, SH + 0.8, -15, 1));
    for (let x = -31; x <= 31; x += 2) sch.add(box(0.06, 1.0, 0.06, mats.steel, x, SH + 0.6 + 0.5, -5.0)); sch.add(box(62.2, 0.07, 0.07, mats.steel, 0, SH + 1.6, -5.0));
    // Eingang: Glas-Portal, Vordach, Stufen
    sch.add(box(8, 3.6, 0.3, mats.glassDoor, 0, 2.2, -2.95)); for (let i = -2; i <= 2; i++) sch.add(box(0.12, 3.6, 0.36, mats.steel, i * 2, 2.2, -2.9));
    sch.add(box(11, 0.35, 4.0, mats.trim, 0, 4.3, -1.0)); [-5, 5].forEach(x => sch.add(cyl(0.15, 0.15, 4.1, mats.steel, x, 2.05, 0.7, 10)));
    for (let k = 0; k < 3; k++) sch.add(boxUV(10, 0.18, 1.2 - k * 0.35, mats.schoolBase, 0, 0.09 + k * 0.18, -2.2 - k * 0.0 + 0.4 - k * 0.2, 1));
    // bunter Schriftzug: jeder Buchstabe eigene Farbe
    const word = 'HELDENSCHULE', cols = ['#e8322a', '#ff8a1a', '#f4c21a', '#3ab84a', '#1f8ad8', '#7a4fd0'];
    const lt = canvasTex(2048, 300, (x, w, h) => { x.font = 'bold 230px Poppins, sans-serif'; x.textBaseline = 'middle'; let px = 40; const sp = (w - 80) / word.length;
      [...word].forEach((ch, i) => { x.lineWidth = 16; x.strokeStyle = 'rgba(0,0,0,0.18)'; x.strokeText(ch, px + 6, h / 2 + 8); x.fillStyle = cols[i % cols.length]; x.fillText(ch, px, h / 2); px += sp; }); });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(30, 4.4), M({ map: lt, transparent: true, roughness: 0.5 })); sign.position.set(0, SH - 2.0, -2.88); sch.add(sign);
    // Fahrradständer, Bänke, Bäume in Kübeln, Laternen
    for (let i = 0; i < 10; i++) { const x = -16 + i * 1.0; sch.add(mesh(new THREE.TorusGeometry(0.45, 0.04, 6, 16, Math.PI), mats.steel, x, 0, 1.0)); }
    const bikeCols = [0xe8322a, 0x1f8ad8, 0x2a2a2a, 0x3ab84a]; for (let i = 0; i < 4; i++) { const b = new THREE.Group(); b.position.set(-15 + i * 2.2, 0, 1.0); sch.add(b); [-0.55, 0.55].forEach(z => { const wh = mesh(new THREE.TorusGeometry(0.33, 0.04, 6, 20), mats.black, 0, 0.36, z); wh.rotation.y = Math.PI / 2; b.add(wh); }); const fr = box(0.05, 0.05, 1.0, M({ color: bikeCols[i] }), 0, 0.6, 0); b.add(fr); b.add(box(0.05, 0.4, 0.05, M({ color: bikeCols[i] }), 0, 0.5, -0.3)); }
  }
  // Schulhof (Pflaster), Himmel-und-Hölle, Bänke, Bäume
  plane(36, 31, mats.paving, 0, 0.02, 13, 9, 8);
  { const hop = canvasTex(256, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = 10; const sq = [[88, 400], [88, 320], [48, 240], [128, 240], [88, 160], [48, 80], [128, 80]]; sq.forEach(([a, b]) => x.strokeRect(a, b, 80, 80)); x.fillStyle = '#f4c21a'; x.font = 'bold 50px Poppins'; sq.forEach(([a, b], i) => x.fillText(String(i + 1), a + 26, b + 58)); });
    const hp = mesh(new THREE.PlaneGeometry(2.4, 4.8), M({ map: hop, transparent: true }), 5, 0.035, 12); hp.rotation.x = -Math.PI / 2; hp.castShadow = false; add(hp); }
  const benchMesh = (x, z, ry) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; b.add(boxUV(2.4, 0.1, 0.55, mats.wood, 0, 0.48, 0, 1)); b.add(boxUV(2.4, 0.45, 0.08, mats.wood, 0, 0.85, -0.26, 1)); [-1, 1].forEach(s => b.add(box(0.08, 0.5, 0.55, mats.steel, s * 1.0, 0.24, 0))); add(b); return b; };
  benchMesh(BENCH[0], BENCH[2], 0.5); benchMesh(13, 8, -0.5); benchMesh(-6, 25, Math.PI);
  const tree = (x, z, s = 1) => { const t = new THREE.Group(); t.position.set(x, 0, z); t.add(cyl(0.25 * s, 0.38 * s, 3.5 * s, mats.bark, 0, 1.75 * s, 0, 10)); [[0, 4.6, 0, 2.1], [1.1, 4.0, 0.5, 1.5], [-1.0, 4.1, -0.4, 1.6], [0.3, 5.5, -0.4, 1.4], [-0.4, 4.9, 0.9, 1.3]].forEach(([a, b, c, rr]) => t.add(sphere(rr * s, mats.leaves, a * s, b * s, c * s, 12))); add(t); return t; };
  tree(TREE[0], TREE[2]); tree(15, 24, 0.9); tree(-16, 26, 0.85); tree(16, 3, 0.8);
  // Zaun/Hecke vorn mit Tor
  for (let x = -60; x <= 60; x += 4) { if (Math.abs(x) < 5) continue; add(box(3.8, 1.2, 0.8, M({ map: T.leaves(0x2f8a2e), roughness: 0.9 }), x, 0.6, 31)); }
  // Basketballplatz (orange) rechts, Sportplatz (Rasen + rote Bahn) links
  { const cx = 46, cz = 14; plane(15, 28, mats.court, cx, 0.03, cz, 1, 1); const L = (w, d, x, z) => { const p = mesh(new THREE.PlaneGeometry(w, d), mats.courtLine, x, 0.04, z); p.rotation.x = -Math.PI / 2; p.castShadow = false; add(p); };
    L(15, 0.12, cx, cz - 13.9); L(15, 0.12, cx, cz + 13.9); L(0.12, 28, cx - 7.4, cz); L(0.12, 28, cx + 7.4, cz); L(15, 0.12, cx, cz);
    [-1, 1].forEach(s => { const z = cz + s * 13; add(cyl(0.1, 0.1, 3.5, mats.steel, cx, 1.75, z + s * 1.2, 8)); const bd = box(1.8, 1.1, 0.06, mats.white, cx, 3.4, z + s * 0.9); add(bd); const ring = mesh(new THREE.TorusGeometry(0.23, 0.02, 6, 16), M({ color: 0xff5a1a }), cx, 3.05, z + s * 0.6); ring.rotation.x = Math.PI / 2; add(ring); });
    // Zaun um den Platz
    for (let z = cz - 14.5; z <= cz + 14.5; z += 2.9) [-8, 8].forEach(dx => add(cyl(0.04, 0.04, 3, mats.steel, cx + dx, 1.5, z, 6))); }
  { const cx = -46, cz = 10; plane(22, 48, mats.track, cx, 0.025, cz, 1, 1); plane(16, 42, mats.field, cx, 0.035, cz, 4, 10);
    [-1, 1].forEach(s => { const g = new THREE.Group(); g.position.set(cx, 0, cz + s * 19.5); g.rotation.y = s > 0 ? Math.PI : 0; add(g); [-2.5, 2.5].forEach(px => g.add(cyl(0.07, 0.07, 2.2, mats.white, px, 1.1, 0, 8))); const tp = cyl(0.07, 0.07, 5, mats.white, 0, 2.2, 0, 8); tp.rotation.z = Math.PI / 2; g.add(tp); }); }
  const ball = sphere(0.18, M({ map: label('●', { bg: '#ffffff', color: '#222', size: 160, w: 256, h: 256 }) }), 0, 0.18, 0, 16); add(ball);

  // ---------- Stadt: Häuserblocks dicht an den Straßen ----------
  const WALLS = ['#f2eee4', '#e8dcc4', '#d8d4cc', '#f0e0b8', '#c8d8e4', '#e4c8b8', '#b8b0a4', '#f4e8d8', '#dce8d0'];
  const facMats = WALLS.map((c, i) => M({ map: facadeTex(c, '#fafafa', i % 2 ? '#6a92b8' : '#7aa0c0', 10 + i), roughness: 0.85 }));
  const brickFac = M({ map: facadeTex('#a85a40', '#f0ece4', '#6a92b8', 33), roughness: 0.9 });
  const shopFac = M({ map: facadeTex('#ece8e0', '#ffffff', '#6a92b8', 40, true), roughness: 0.6 });
  const roofs = [M({ color: 0x7a7c80, roughness: 0.9 }), M({ color: 0x8a5a48, roughness: 0.9 }), M({ color: 0x6a6c70, roughness: 0.9 })];
  const awnCols = [0xe8322a, 0x1f8ad8, 0x2a9a4a, 0xf4a21a, 0x7a4fd0];
  const SHOPS = ['BÄCKEREI', 'EIS', 'KIOSK', 'BUCHLADEN', 'PIZZA', 'APOTHEKE', 'BLUMEN', 'CAFÉ'];
  // Gebäudereihe entlang einer Blockkante: von a nach b (Gebäudefront zeigt nach außen = Richtung Straße)
  function row(x0, z0, x1, z1, outRy, depth = 12, minF = 3, maxF = 6, shops = true) { const L = Math.hypot(x1 - x0, z1 - z0); let s = 0;
    while (s < L - 4) { const w = Math.min(L - s, 9 + Math.floor(r() * 6)); const f = minF + Math.floor(r() * (maxF - minF + 1)); const h = f * 3.2; const t = (s + w / 2) / L;
      const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = outRy; add(g);
      const fac = r() < 0.15 ? brickFac : facMats[Math.floor(r() * facMats.length)]; const b = facadeBox(w - 0.1, h, depth, fac, roofs[Math.floor(r() * 3)], 3, 3.2); b.position.set(0, h / 2, -depth / 2); g.add(b);
      g.add(box(w + 0.2, 0.4, 0.5, mats.trim, 0, h + 0.2, 0.0));
      if (shops && r() < 0.65) { const sb = facadeBox(w - 0.3, 3.2, 0.3, shopFac, mats.trim, w - 0.3, 3.2); sb.position.set(0, 1.6, 0.16); g.add(sb);
        const aw = box(w - 0.6, 0.12, 1.4, M({ color: awnCols[Math.floor(r() * awnCols.length)], roughness: 0.7 }), 0, 3.1, 0.85); aw.rotation.x = 0.18; g.add(aw);
        const nm = SHOPS[Math.floor(r() * SHOPS.length)]; const sg = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w - 1, 5), 0.6), M({ map: label(nm, { bg: '#ffffff', color: '#2a2a2a', size: 120, w: 1024, h: 150 }) })); sg.position.set(0, 3.55, 0.34); g.add(sg); }
      s += w; } }
  // Blöcke zwischen den Straßen (Straßenmitte ± 8 m Abstand)
  const xs = [-280, ...XS, 280], zs = [-180, ...ZS, 250];
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    const xa = xs[i] + 8, xb = xs[i + 1] - 8, za = zs[j] + 8, zb = zs[j + 1] - 8; const cx = (xa + xb) / 2, cz = (za + zb) / 2;
    if (xa < 70 && xb > -70 && za < 40 && zb > -40) continue;                                             // Schulgelände
    if (Math.hypot(cx - CHURCH[0], cz - CHURCH[2]) < 30) continue;                                       // Kirchplatz
    const near = Math.hypot(cx, cz) < 170; const mf = near ? 3 : 4, xf = near ? 6 : 9;
    row(xa, zb, xb, zb, 0, 12, mf, xf); row(xb, za, xa, za, Math.PI, 12, mf, xf); row(xb, zb, xb, za, Math.PI / 2, 12, mf, xf, false); row(xa, za, xa, zb, -Math.PI / 2, 12, mf, xf, false);
    // Innenhof füllen
    add(box(xb - xa - 24, 5, zb - za - 24, roofs[0], cx, 2.5, cz)); }
  // Schulgelände hinten: Turnhalle + Parkplatz
  { const gym = facadeBox(30, 9, 20, M({ map: facadeTex('#eeeae2', '#ffffff', '#8ab0c8', 55), roughness: 0.8 }), mats.roofGray, 6, 9); gym.position.set(0, 4.5, -28); add(gym);
    const gs = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.6), M({ map: label('SPORTHALLE', { bg: '#1f8ad8', color: '#ffffff', size: 130, w: 1024, h: 160 }) })); gs.position.set(0, 7.5, -17.9); add(gs); }
  // Bäume entlang der Straßen + Laternen + Autos
  const carCols = [0xd8222a, 0xf4f4f4, 0x1f4a8a, 0x9aa0a8, 0x2a2a2e, 0xf4c21a, 0x2a8a5a];
  function car(x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; add(g); const cm = M({ color: carCols[Math.floor(r() * carCols.length)], roughness: 0.3, metalness: 0.4 });
    g.add(box(1.8, 0.7, 4.2, cm, 0, 0.65, 0, 0.12)); g.add(box(1.6, 0.6, 2.2, cm, 0, 1.25, -0.2, 0.12)); g.add(box(1.62, 0.45, 2.0, M({ color: 0x2a3440, roughness: 0.1, metalness: 0.5 }), 0, 1.25, -0.2));
    [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]].forEach(([a, b]) => { const w = cyl(0.33, 0.33, 0.25, mats.black, a, 0.33, b, 14); w.rotation.z = Math.PI / 2; g.add(w); }); }
  ZS.forEach(z => { for (let x = -250; x < 250; x += 11 + r() * 8) { if (XS.some(c => Math.abs(x - c) < 9)) continue; if (Math.abs(z - 40) < 1 && Math.abs(x) < 9) continue;
    tree(x, z + 7.5 * (r() < 0.5 ? 1 : -1), 0.7 + r() * 0.3); if (r() < 0.45) car(x + 3, z + (r() < 0.5 ? 3.2 : -3.2), Math.PI / 2 + (r() < 0.5 ? 0 : Math.PI)); } });
  XS.forEach(x => { for (let z = -170; z < 250; z += 13 + r() * 8) { if (ZS.some(c => Math.abs(z - c) < 9)) continue; if (r() < 0.5) car(x + (r() < 0.5 ? 3.2 : -3.2), z, r() < 0.5 ? 0 : Math.PI); } });
  for (let x = -60; x <= 60; x += 15) { add(cyl(0.08, 0.1, 5.5, mats.steel, x, 2.75, 34.5, 8)); add(box(0.5, 0.15, 1.2, mats.steel, x, 5.5, 35.0)); }
  // Ferne Hochhäuser + Hügel bis zum Horizont
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, d = 330 + r() * 80; const w = 20 + r() * 20, h = 30 + r() * 50; const b = facadeBox(w, h, w, facMats[i % facMats.length], roofs[0], 3, 3.2); b.position.set(Math.sin(a) * d, h / 2, Math.cos(a) * d); b.rotation.y = a; add(b); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const hll = sphere(160, M({ color: 0x5a9a4a, roughness: 1 }), Math.sin(a) * 620, -110, Math.cos(a) * 620, 16); hll.castShadow = false; add(hll); }

  // ---------- Kirche mit hohem Turm ----------
  const church = new THREE.Group(); church.position.set(...CHURCH); add(church);
  { plane(50, 50, mats.paving, CHURCH[0], 0.025, CHURCH[2], 12, 12);
    const nave = boxUV(14, 14, 30, M({ map: T.plaster(0xece4d4, 3) }), 0, 7, -18, 3); church.add(nave); const nr = gable(14.6, 7, 30.6, M({ map: T.roof(0x8a4a3a, 4, 6) })); nr.position.set(0, 14, -18); church.add(nr);
    church.add(boxUV(7, 40, 7, M({ map: T.plaster(0xf0e8d8, 3) }), 0, 20, 0, 3)); church.add(box(7.6, 0.6, 7.6, mats.trim, 0, 40.3, 0)); church.add(box(7.6, 0.4, 7.6, mats.trim, 0, 30, 0));
    // Schall-Fenster + Uhr
    [[0, 3.52, 0], [3.52, 0, Math.PI / 2], [-3.52, 0, -Math.PI / 2]].forEach(([x, z, ry]) => { const w = box(1.6, 3.2, 0.1, M({ color: 0x3a3028 }), x, 35, z); w.rotation.y = ry; church.add(w); const ar = mesh(new THREE.CircleGeometry(0.8, 16, 0, Math.PI), M({ color: 0x3a3028 }), x, 36.6, z); ar.rotation.y = ry; church.add(ar); });
    const clk = cyl(1.5, 1.5, 0.15, M({ color: 0xffffff }), 0, 26, 3.56, 24); clk.rotation.x = Math.PI / 2; church.add(clk); [0, 1].forEach(k => { const hd = box(0.1, k ? 1.1 : 0.8, 0.06, mats.black, 0, 26 + (k ? 0.45 : 0.3), 3.66); hd.rotation.z = k ? 0.3 : -1.5; church.add(hd); });
    // Turmsims oben (hier liegt der Schlüssel) + Kupferhelm
    church.add(box(8.2, 0.35, 8.2, mats.trim, 0, 44.4, 0)); church.add(boxUV(6, 3.6, 6, M({ map: T.plaster(0xf0e8d8, 2) }), 0, 42.6, 0, 2));
    const sp = mesh(new THREE.ConeGeometry(4.0, 13, 8), mats.copper, 0, 44.6 + 6.5, 0); church.add(sp); church.add(cyl(0.06, 0.06, 2.2, mats.gold, 0, SPIRE_TOP + 0.5, 0, 6)); church.add(box(1.0, 0.1, 0.1, mats.gold, 0, SPIRE_TOP + 0.9, 0));
    church.add(box(2.4, 3.6, 0.3, M({ map: T.planks(0x6a3a1e, 1, 1, 3) }), 0, 1.8, 3.56)); }

  // ---------- Schulfest ----------
  const fest = new THREE.Group(); add(fest);
  { const cols = [0xe8322a, 0xff8a1a, 0xf4c21a, 0x3ab84a, 0x1f8ad8, 0x7a4fd0].map(c => M({ color: c, roughness: 0.6, side: THREE.DoubleSide }));
    const string = (x0, z0, x1, z1, y = 4.2) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / 0.7); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; const tri = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 3), cols[i % cols.length]); tri.rotation.x = Math.PI; tri.position.set(x0 + (x1 - x0) * t, y - 0.6 * Math.sin(t * Math.PI) - 0.25, z0 + (z1 - z0) * t); fest.add(tri); } };
    [[-15, 9], [-5, 9], [5, 9], [15, 9]].forEach(([x, z]) => fest.add(cyl(0.07, 0.07, 4.4, mats.white, x, 2.2, z, 6))); string(-15, 9, -5, 9); string(-5, 9, 5, 9); string(5, 9, 15, 9);
    [[-12, 23, 0], [-4, 26, 1], [12, 25, 2]].forEach(([x, z, k]) => { const st = new THREE.Group(); st.position.set(x, 0, z); st.rotation.y = Math.PI; fest.add(st);
      st.add(boxUV(3, 1.0, 1.2, mats.wood, 0, 0.5, 0, 1)); [-1.4, 1.4].forEach(px => [-0.5, 0.5].forEach(pz => st.add(cyl(0.05, 0.05, 2.6, mats.white, px, 1.3, pz, 6))));
      const roof = box(3.4, 0.15, 1.8, cols[k * 2], 0, 2.6, 0); st.add(roof); const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.5), M({ map: label(['WAFFELN', 'LIMO', 'LOSE'][k], { bg: '#ffffff', color: '#d8222a', size: 140, w: 900, h: 180 }) })); sg.position.set(0, 2.1, 0.61); st.add(sg); });
    for (let i = 0; i < 10; i++) { const x = -15 + r() * 30, z = 9.5 + r() * 3; const h = 3 + r() * 2; fest.add(cyl(0.01, 0.01, h, mats.white, x, h / 2, z, 3)); const bl = sphere(0.4, cols[i % cols.length], x, h + 0.35, z, 12); bl.scale.y = 1.2; fest.add(bl); }
    const sg = new THREE.Group(); sg.position.set(...STAGE); sg.rotation.y = -0.5; fest.add(sg); sg.add(boxUV(6, 0.8, 3.5, mats.wood, 0, 0.4, 0, 1));
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.1), M({ map: label('SCHULFEST', { bg: '#1f8ad8', color: '#ffffff', size: 160, w: 1400, h: 256 }) })); ban.position.set(0, 3.6, -1.6); sg.add(ban); [-2.9, 2.9].forEach(x => sg.add(cyl(0.08, 0.08, 4.1, mats.white, x, 2.0, -1.6, 6))); }

  // ---------- Bunker ----------
  const bunker = new THREE.Group(); bunker.position.set(...BUNKER); add(bunker);
  { bunker.add(boxUV(12, 0.2, 10, mats.concrete, 0, -0.06, 0, 2)); bunker.add(boxUV(12, 0.2, 10, mats.concrete, 0, 3.6, 0, 2));
    [[0, -5, 12, 0], [0, 5, 12, 0], [-6, 0, 10, Math.PI / 2], [6, 0, 10, Math.PI / 2]].forEach(([x, z, w, ry]) => { const b = boxUV(w, 3.8, 0.4, M({ map: T.metal(0xa8b0b8, 2), metalness: 0.4, roughness: 0.5 }), x, 1.8, z, 2); b.rotation.y = ry; bunker.add(b); });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.8), M({ map: label('BUNKER · KLASSENARBEIT', { bg: '#f4c21a', color: '#111', size: 90, w: 1400, h: 256 }) })); sg.position.set(0, 2.9, -4.78); bunker.add(sg);
    for (let i = 0; i < 6; i++) { const x = -3 + (i % 3) * 3, z = -0.5 + Math.floor(i / 3) * 2.4; bunker.add(boxUV(1.1, 0.06, 0.6, mats.wood, x, 0.72, z, 1)); bunker.add(box(1.0, 0.7, 0.05, mats.steel, x, 0.36, z - 0.25)); bunker.add(box(0.3, 0.02, 0.22, mats.white, x, 0.76, z)); }
    const l = new THREE.PointLight(0xfff4d8, 18, 14, 1.2); l.position.set(0, 3.2, 0); bunker.add(l); bunker.add(cyl(0.4, 0.4, 0.1, M({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1 }), 0, 3.45, 0, 16)); }

  // ---------- Büro mit Tresor ----------
  const office = new THREE.Group(); office.position.set(...OFFICE); add(office);
  const safeDoor = new THREE.Group();
  { office.add(boxUV(10, 0.2, 9, M({ map: T.carpet(0x6a3a3a, 4) }), 0, -0.06, 0, 2)); office.add(boxUV(10, 0.2, 9, mats.white, 0, 3.6, 0, 2));
    [[0, -4.5, 10, 0], [-5, 0, 9, Math.PI / 2], [5, 0, 9, Math.PI / 2]].forEach(([x, z, w, ry]) => { const b = boxUV(w, 3.8, 0.3, M({ map: T.plaster(0xe8ece8, 2) }), x, 1.8, z, 2); b.rotation.y = ry; office.add(b); });
    office.add(boxUV(2.6, 0.12, 1.2, mats.wood, 1.5, 0.8, -1.0, 1)); office.add(boxUV(2.4, 0.75, 1.0, mats.wood, 1.5, 0.38, -1.0, 1));
    const sf = new THREE.Group(); sf.position.set(-2.2, 0, -3.7); office.add(sf); sf.add(box(2.2, 2.6, 1.4, mats.steel, 0, 1.3, 0, 0.08)); safeDoor.position.set(-0.95, 1.3, 0.72); sf.add(safeDoor);
    safeDoor.add(box(1.9, 2.3, 0.12, mats.metal, 0.95, 0, 0, 0.05)); const dial = cyl(0.3, 0.3, 0.1, mats.gold, 1.25, 0.25, 0.1, 20); dial.rotation.x = Math.PI / 2; safeDoor.add(dial); safeDoor.add(box(0.5, 0.08, 0.12, mats.gold, 1.25, -0.35, 0.1)); safeDoor.add(box(0.08, 0.2, 0.05, mats.black, 0.5, -0.35, 0.09));
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.35), M({ map: label('ZEUGNISSE', { bg: '#d8222a', color: '#fff', size: 130, w: 900, h: 220 }) })); sg.position.set(0.95, 0.85, 0.07); safeDoor.add(sg);
    const l = new THREE.PointLight(0xfff0d8, 10, 14, 1.2); l.position.set(0, 3.2, 0); office.add(l); }

  // ---------- Requisiten ----------
  const key = new THREE.Group(); { key.add(mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 18), mats.gold)); key.add(box(0.035, 0.28, 0.03, mats.gold, 0, -0.22, 0)); [-0.3, -0.36].forEach(y => key.add(box(0.08, 0.035, 0.03, mats.gold, 0.05, y, 0))); } add(key);
  const keyGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('255,255,220', '255,210,60'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6 })); keyGlow.scale.setScalar(0.7); key.add(keyGlow);
  const cake = new THREE.Group(); { cake.add(cyl(0.35, 0.35, 0.3, mats.cake, 0, 0.15, 0, 20)); cake.add(cyl(0.36, 0.36, 0.06, mats.cream, 0, 0.3, 0, 20)); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; cake.add(cyl(0.015, 0.015, 0.14, M({ color: [0xe8322a, 0x1f8ad8, 0xf4c21a][i % 3] }), Math.cos(a) * 0.24, 0.4, Math.sin(a) * 0.24, 5)); const fl = sphere(0.025, mats.flame, Math.cos(a) * 0.24, 0.49, Math.sin(a) * 0.24, 6); fl.scale.y = 1.6; cake.add(fl); }
    cake.add(boxUV(0.9, 0.85, 0.9, mats.wood, 0, -0.43, 0, 1)); } add(cake);
  const partyHat = mesh(new THREE.ConeGeometry(0.28 * S * 2.4, 0.75 * S * 2.4, 14), M({ map: label('★', { bg: '#1f8ad8', color: '#f4c21a', size: 200, w: 256, h: 256 }) }));
  const crumbs = new THREE.Group(); for (let i = 0; i < 12; i++) { const c = sphere(0.025, M({ color: 0xe8c890 }), (r() - 0.5) * 1.2, 0.02, (r() - 0.5) * 1.2, 5); crumbs.add(c); } add(crumbs);
  const breadBag = new THREE.Group(); breadBag.add(box(0.25, 0.32, 0.12, M({ color: 0xd8b888, roughness: 0.9 }), 0, 0, 0, 0.03)); add(breadBag);
  const streaks = new THREE.Group(); add(streaks); for (let i = 0; i < 9; i++) streaks.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1), mats.speed));
  function setStreaks(p, ry, len = 4, t = 0) { streaks.visible = true; streaks.position.set(...p); streaks.rotation.y = ry; streaks.children.forEach((s, i) => { s.scale.z = len * (0.6 + 0.4 * Math.sin(i * 1.7)); s.position.set(((i % 3) - 1) * 0.28, 0.3 + Math.floor(i / 3) * 0.45, -s.scale.z / 2 - 0.4 - 0.3 * Math.sin(t * 9 + i)); }); }
  const xbeams = new THREE.Group(); [-1, 1].forEach(sd => { const g = new THREE.ConeGeometry(0.08, 1, 10, 1, true); g.translate(0, -0.5, 0); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mats.xray); m.position.x = sd * 0.1; xbeams.add(m); });
  const xeyes = [-0.28, 0.28].map(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.06 * S * 2.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0xaff6ff })); e.position.set(x * S, 0.68 * S, 0.67 * S); return e; });
  const NC = 400; const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.1, 0.06), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NC); conf.frustumCulled = false; add(conf);
  const cseed = Array.from({ length: NC }, () => [r(), r(), r(), r()]); const cm4 = new THREE.Matrix4(), cq = new THREE.Quaternion(), cs = new THREE.Vector3(1, 1, 1), cp = new THREE.Vector3(), ce = new THREE.Euler();
  const CC = [0xe8322a, 0xff8a1a, 0xf4c21a, 0x3ab84a, 0x1f8ad8, 0x7a4fd0]; cseed.forEach((s, i) => conf.setColorAt(i, new THREE.Color(CC[i % 6])));
  function setConfetti(c, t, rad = 6, on = true) { conf.visible = on; if (!on) return; for (let i = 0; i < NC; i++) { const [a, b, d, e] = cseed[i]; const y = ((d * 7 - t * (1.2 + e)) % 7 + 7) % 7; cp.set(c.x + (a - 0.5) * rad * 2 + Math.sin(t * 2 + i) * 0.3, c.y + y, c.z + (b - 0.5) * rad * 2); ce.set(t * 4 + i, t * 3 + i * 2, 0); cq.setFromEuler(ce); cm4.compose(cp, cq, cs); conf.setMatrixAt(i, cm4); } conf.instanceMatrix.needsUpdate = true; }

  // ---------- Tauben ----------
  const pigeons = Array.from({ length: 12 }, () => { const p = makePigeon(mats); add(p); return p; });
  const NS = 500; const P = pigeonParts();
  const swBody = new THREE.InstancedMesh(P.body, mats.pgBody, NS), swHead = new THREE.InstancedMesh(P.head, mats.pgHead, NS), swNeck = new THREE.InstancedMesh(P.neck, mats.pgNeck, NS), swW = [new THREE.InstancedMesh(P.wing, mats.pgWing, NS), new THREE.InstancedMesh(P.wing, mats.pgWing, NS)];
  const swarm = [swBody, swHead, swNeck, ...swW]; swarm.forEach(m => { m.frustumCulled = false; m.castShadow = true; add(m); });
  const sseed = Array.from({ length: NS }, () => [r(), r(), r(), r(), r()]); const sm = new THREE.Matrix4(), sq = new THREE.Quaternion(), sv = new THREE.Vector3(), ss = new THREE.Vector3(), wm = new THREE.Matrix4(), wl = new THREE.Matrix4();
  function setSwarm(c, k, t, o = {}) { const on = o.on ?? true; swarm.forEach(m => m.visible = on); if (!on) return; const scl = o.scale ?? 1.4, spread = o.spread ?? 60, h = o.height ?? 20, n = o.count ?? NS;
    for (let i = 0; i < NS; i++) { const [a, b, d, e, f] = sseed[i]; if (i >= n) { sm.makeScale(0, 0, 0); swarm.forEach(m => m.setMatrixAt(i, sm)); continue; }
      const kk = Math.min(1, Math.max(0, k * (1.25 + e * 0.5) - d * 0.35)); const ang = a * Math.PI * 2, rad0 = (o.r0 ?? 6) * Math.sqrt(b); const rad = rad0 + spread * kk * (0.4 + 0.6 * f);
      const y = (o.y0 ?? 0.3) + h * Math.sin(Math.min(1, kk * 1.6) * Math.PI / 2) * (0.6 + 0.6 * e) + Math.sin(t * 2 + i) * 0.3 * kk;
      sv.set(c.x + Math.cos(ang + kk * 0.6) * rad, c.y + y, c.z + Math.sin(ang + kk * 0.6) * rad); sq.setFromEuler(new THREE.Euler(kk > 0.02 ? -0.35 : 0, -ang + Math.PI / 2 - 0.6, 0)); ss.setScalar(scl);
      sm.compose(sv, sq, ss); swBody.setMatrixAt(i, sm); swHead.setMatrixAt(i, sm); swNeck.setMatrixAt(i, sm); const flap = kk > 0.02 ? 0.2 + 0.9 * Math.sin(t * 22 + i * 1.3) : -0.15;
      [-1, 1].forEach((s, j) => { wl.makeRotationZ(s * flap * -1); wl.setPosition(s * 0.1, 0.06, 0); wm.multiplyMatrices(sm, wl); if (s < 0) { wl.makeScale(-1, 1, 1); wm.multiply(wl); } swW[j].setMatrixAt(i, wm); }); }
    swarm.forEach(m => m.instanceMatrix.needsUpdate = true); }

  // ---------- Figuren + Accessoires ----------
  const ich = avatar(CAST.ich, KID), lena = avatar(CAST.lena, KID), ben = avatar(CAST.ben, KID), jonas = avatar(CAST.jonas, KID), brummer = avatar(CAST.brummer);
  const kids = KIDS.map(k => avatar(k, KID));
  // Ben: weißes Stirnband mit rotem Streifen; Lena: pinke Haarspange (Stern) + Armband; Ich: Kappe nach hinten? (nein – Haare sichtbar), Schlüsselband an der Tasche
  { const hb = new THREE.Group(); ben.userData.head.add(hb); hb.position.set(0, 0.92 * S, 0); hb.add(box(1.62 * S, 0.26 * S, 1.62 * S, M({ color: 0xffffff, roughness: 0.6 }), 0, 0, 0, 0.02)); hb.add(box(1.64 * S, 0.08 * S, 1.64 * S, M({ color: 0xd8222a }), 0, 0, 0, 0.01));
    const st = new THREE.Mesh(new THREE.CircleGeometry(0.12 * S * 2, 5), M({ color: 0xff4a9a, roughness: 0.4 })); st.position.set(0.5 * S, 1.05 * S, 0.45 * S); st.rotation.set(-0.4, 0.6, 0); lena.userData.head.add(st);
    const ws = box(0.5 * S, 0.12 * S, 0.5 * S, M({ color: 0x1a1a1a }), 0, -1.45 * S, 0); lena.userData.arms[0].add(ws); const wf = box(0.3 * S, 0.05 * S, 0.3 * S, M({ color: 0xff4a9a, emissive: 0x401020 }), 0, -1.45 * S, 0.27 * S); lena.userData.arms[0].add(wf);
    const ch = box(1.0 * S, 0.06 * S, 0.06 * S, M({ color: 0xf4c21a }), 0, 3.95 * S, 0.53 * S); const jt = jonas.userData.torso; }
  xeyes.forEach(e => jonas.userData.head.add(e)); jonas.userData.head.add(xbeams); xbeams.position.set(0, 0.68 * S, 0.7 * S);
  ich.userData.head.add(partyHat); partyHat.position.set(0, 1.55 * S, 0); partyHat.rotation.z = 0.15;
  const all = [ich, lena, ben, jonas, brummer, ...kids]; all.forEach(a => scene.add(a));

  const R = { world, sch, fest, bunker, office, church, safeDoor, key, keyGlow, cake, partyHat, crumbs, breadBag, streaks, setStreaks, xbeams, xeyes, setConfetti, conf, pigeons, setSwarm, swarm, ball, mats,
    ich, lena, ben, jonas, brummer, kids, all };
  function reset() {
    key.visible = false; cake.visible = false; partyHat.visible = false; streaks.visible = false; xbeams.visible = false; xeyes.forEach(e => e.visible = false); conf.visible = false; swarm.forEach(m => m.visible = false); fest.visible = false; crumbs.visible = false; breadBag.visible = false;
    pigeons.forEach(p => { p.visible = false; p.scale.setScalar(1); p.rotation.set(0, 0, 0); p.userData.fold(); }); ball.position.set(-46, 0.18, 10); safeDoor.rotation.y = 0;
    all.forEach(a => { a.visible = false; a.rotation.order = 'YXZ'; a.rotation.set(0, 0, 0); a.position.set(0, -100, 0); a.userData.torso.rotation.set(0, 0, 0); a.userData.head.rotation.set(0, 0, 0); a.userData.legs.forEach(l => l.rotation.set(0, 0, 0)); a.userData.arms.forEach(l => l.rotation.set(0, 0, 0)); pose(a, {}); a.userData.hip.position.y = 2 * S; a.userData.setMouthOpen(false); a.userData.setFace('smile'); });
  }
  reset();
  return { R, reset };
}
