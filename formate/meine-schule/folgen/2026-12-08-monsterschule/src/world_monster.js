// Welt „Monsterschule“ (Vorlage Heldenschule): große weiße Schule (U-Form, 3 Etagen) mit bunter Schrift MONSTERSCHULE, lila Fahnen, Kürbisse, Fledermaus-Girlanden,
// Schulhof, oranger Basketballplatz, Sportplatz, dichte Stadt ringsum, Kirche als Landmarke.
// Schule: Front nach +z, Hof z -3..28, Straße vor der Schule bei z = 40. Innenräume weit weg: Klassenzimmer (x = 400), Flur (dahinter), Esszimmer (x = 400, z = 120).
import * as THREE from 'three';
import { createAvatar, pose } from './avatar.js';
import { faceTex } from './faces.js';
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
export const CLASS = [400, 0, 0], HOME = [400, 0, 120];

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

// ---------- Besetzung (Streetwear-Details: Reißverschluss, Prints, Ketten, Sneaker mit farbiger Sohle) ----------
const BANDAGE = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, 256, 256); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < 256; y += 22) { const off = (r() - 0.5) * 10; x.fillStyle = `rgba(${r() < 0.5 ? '255,250,235' : '200,185,150'},0.55)`; x.save(); x.translate(0, y); x.rotate(off * 0.004); x.fillRect(-10, 0, 280, 18); x.restore(); x.strokeStyle = 'rgba(120,100,70,0.45)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, y + 19 + off * 0.3); x.lineTo(256, y + 19 - off * 0.3); x.stroke(); }
  for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(90,70,40,${r() * 0.08})`; x.fillRect(r() * 256, r() * 256, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const FUR = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#8a7058'; x.fillRect(0, 0, 256, 256); let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1600; i++) { const px = r() * 256, py = r() * 256; x.strokeStyle = r() < 0.5 ? 'rgba(50,35,25,0.3)' : 'rgba(255,240,220,0.14)'; x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 6, py + 8 + r() * 10); x.stroke(); }
  x.fillStyle = 'rgba(230,205,175,0.55)'; x.beginPath(); x.ellipse(128, 175, 70, 60, 0, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
export const CAST = {
  ich:   { skin: 0xf0c49a, face: 'smile', hair: { style: 'fringe', color: 0x4a2814 }, top: { type: 'hoodie', color: 0xffe23a, zip: true }, bottom: { type: 'cargo', color: 0x26262c }, shoes: { color: 0xffffff, sole: 0xff3b8a }, bag: { color: 0x14a8b8, strap: 0x1a2030 } },
  tilo:  { skinTex: FUR, face: 'smile', hair: { style: 'spiky', color: 0x6a5240 }, top: { type: 'hoodie', color: 0x23232b, print: 'moon', printColor: 0xffd84a }, bottom: { type: 'jogger', color: 0x6a6e78, stripe: 0xff3b3b }, shoes: { color: 0xe8222a, sole: 0xffffff } },
  fang:  { skin: 0xece6f2, face: 'smile', hair: { style: 'swoop', color: 0x121014 }, top: { type: 'shirt', color: 0xf4f0f4, tie: 0x8a1020 }, bottom: { type: 'slacks', color: 0x1a1a22 }, shoes: { color: 0x111111, sole: 0x111111 } },
  mama:  { skin: 0xf2cfae, face: 'smile', hair: { style: 'long', color: 0x6a3a1e }, top: { type: 'sweater', color: 0xff7ab8, inner: 0xffffff }, bottom: { type: 'jeans', color: 0x4a6aa8 }, shoes: { color: 0xffffff, sole: 0xff7ab8 } },
  papa:  { skin: 0xf0c4a0, face: 'smile', hair: { style: 'fringe', color: 0xb8904a }, top: { type: 'sweater', color: 0x2e8a5a, inner: 0xf4f4f4 }, bottom: { type: 'slacks', color: 0x5a5a62 }, shoes: { color: 0x6a4228, sole: 0x2a1a10 }, glasses: 0x1a1a1a },
};
const KIDS = [
  { skinTex: BANDAGE, face: 'smile', top: { type: 'wrap', map: BANDAGE }, bottom: { type: 'wrap', map: BANDAGE }, shoes: { color: 0xd8c8a8, sole: 0xff5a9a } },                                   // Mumie Mia
  { skin: 0x8ab870, face: 'nervous', hair: { style: 'curly', color: 0x2a3a20 }, top: { type: 'flannel', color: 0x7a3fd0, inner: 0x222222 }, bottom: { type: 'jeans', color: 0x3a4a6a }, shoes: { color: 0x2a2a2a, sole: 0x9aff3a } }, // Zombie Zack
  { skin: 0xa87ad8, face: 'smile', hair: { style: 'fringe', color: 0x2a1a40 }, top: { type: 'tee', color: 0x1fb89a, print: 'bolt', printColor: 0xffffff }, bottom: { type: 'shorts', color: 0x2a2a34, stripe: 0xffd23f }, shoes: { color: 0xffd23f, sole: 0xffffff } }, // Kyklop Kai
  { skin: 0xe8503a, face: 'grin', hair: { style: 'ponytail', color: 0x1a1010 }, top: { type: 'jacket', color: 0x1a1a1e, kind: 'denim', inner: 0xff3b3b }, bottom: { type: 'skirt', color: 0x8a1a2a }, shoes: { color: 0x1a1a1a, sole: 0xff3b3b, tights: 0x2a1010 } }, // Teufelchen Lilli
  { skin: 0x9ab89a, face: 'smile', hair: { style: 'fringe', color: 0x101010 }, top: { type: 'jacket', color: 0x3a3a44, kind: 'cotton', inner: 0xffd23f }, bottom: { type: 'cargo', color: 0x4a5a3a }, shoes: { color: 0x3a3a3a, sole: 0xff8a1a } }, // Frank
];
const PARENTS = [
  { skinTex: BANDAGE, face: 'smile', top: { type: 'wrap', map: BANDAGE }, bottom: { type: 'wrap', map: BANDAGE }, shoes: { color: 0xd8c8a8, sole: 0x8a7a5a } },   // Mumien-Mama
  { skin: 0x8ab870, face: 'smile', hair: { style: 'fringe', color: 0x2a3a20 }, top: { type: 'shirt', color: 0xc8c8a8, tie: 0x5a3a2a }, bottom: { type: 'slacks', color: 0x4a4a3a }, shoes: { color: 0x3a2a1a, sole: 0x1a1a1a } }, // Zombie-Papa
  { skin: 0xd8402a, face: 'smile', hair: { style: 'long', color: 0x1a0a0a }, top: { type: 'coat', color: 0x2a0a14 }, bottom: { type: 'skirt', color: 0x2a0a14 }, shoes: { color: 0x1a1a1a, sole: 0x1a1a1a, tights: 0x1a1010 } },  // Teufels-Mama
];
// Klassenzimmer: Zweier-Tische (Mitte), Schüler schauen nach -z zur Tafel; Esszimmer-Stühle [x, z, ry]
export const DESKS = [[-4, -2], [0, -2], [4, -2], [-4, 0.6], [0, 0.6], [4, 0.6], [-4, 3.2], [0, 3.2], [4, 3.2]];
export const HOME_SEATS = [[-1.55, 0, Math.PI / 2], [1.55, 0, -Math.PI / 2], [0, -0.95, 0], [0, 0.95, Math.PI]];

function avatar(spec, sc = 1) { const a = createAvatar(spec); a.scale.setScalar(sc); a.userData.sc = sc; return a; }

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
    const word = 'MONSTERSCHULE', cols = ['#7a4fd0', '#3ab84a', '#ff8a1a', '#e8322a', '#1f8ad8', '#f4c21a'];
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

  // ---------- Monster-Deko an der Schule: lila Fahnen, Kürbisse, Fledermaus-Girlande ----------
  { const flagM = M({ color: 0x7a3fd0, roughness: 0.7, side: THREE.DoubleSide }), flagM2 = M({ color: 0x3ab84a, roughness: 0.7, side: THREE.DoubleSide });
    [-14, -9, 9, 14].forEach((x, i) => { add(cyl(0.08, 0.1, 9, mats.steel, x, 4.5, 2.2, 8)); const f = mesh(new THREE.PlaneGeometry(1.6, 2.6, 6, 1), i % 2 ? flagM2 : flagM, x + 0.85, 7.4, 2.2); const p = f.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 2.5) * 0.12); f.geometry.computeVertexNormals(); add(f);
      const em = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), M({ map: label('👁', { bg: 'none', color: '#ffffff', size: 180, w: 256, h: 256 }), transparent: true, side: THREE.DoubleSide })); em.position.set(x + 0.85, 7.6, 2.3); add(em); });
    const pumpM = M({ color: 0xff7a12, roughness: 0.6 }), stemM = M({ color: 0x3a6a2a }), faceM = new THREE.MeshBasicMaterial({ color: 0xffd040 });
    const pumpkin = (x, z, s = 1, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; add(g); for (let k = 0; k < 6; k++) { const sg = sphere(0.32 * s, pumpM, Math.cos(k / 6 * Math.PI * 2) * 0.13 * s, 0.3 * s, Math.sin(k / 6 * Math.PI * 2) * 0.13 * s, 12); sg.scale.y = 0.85; g.add(sg); } g.add(cyl(0.04 * s, 0.05 * s, 0.18 * s, stemM, 0, 0.62 * s, 0, 6));
      [-0.13, 0.13].forEach(ex => { const e = mesh(new THREE.CircleGeometry(0.07 * s, 3), faceM, ex * s, 0.36 * s, 0.43 * s); g.add(e); }); const mo = mesh(new THREE.PlaneGeometry(0.28 * s, 0.07 * s), faceM, 0, 0.2 * s, 0.43 * s); g.add(mo); return g; };
    [[-6.5, 0.2], [-5.2, 0.6], [5.4, 0.4], [6.6, 0.1], [-11, 2.6], [11.5, 2.8], [-15.5, 4.5]].forEach(([x, z], i) => pumpkin(x, z, 0.8 + (i % 3) * 0.2, i));
    const batTex = canvasTex(1024, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#2a2230'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 20); x.quadraticCurveTo(w / 2, 70, w, 20); x.stroke(); for (let i = 0; i < 9; i++) { const cx = 60 + i * 113, cy = 20 + 50 * Math.sin((i + 0.5) / 9 * Math.PI) * 0.9; x.fillStyle = i % 2 ? '#7a3fd0' : '#1e1824'; x.beginPath(); x.moveTo(cx, cy + 8); x.quadraticCurveTo(cx - 20, cy, cx - 42, cy + 6); x.quadraticCurveTo(cx - 30, cy + 18, cx - 26, cy + 30); x.quadraticCurveTo(cx - 14, cy + 22, cx, cy + 34); x.quadraticCurveTo(cx + 14, cy + 22, cx + 26, cy + 30); x.quadraticCurveTo(cx + 30, cy + 18, cx + 42, cy + 6); x.quadraticCurveTo(cx + 20, cy, cx, cy + 8); x.fill(); } });
    const bats = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.4), M({ map: batTex, transparent: true, side: THREE.DoubleSide, alphaTest: 0.3 })); bats.position.set(0, 3.55, 1.02); add(bats); }

  // ---------- Klassenzimmer (Rollos immer unten – wegen Vampiren) ----------
  const cls = new THREE.Group(); cls.position.set(...CLASS); add(cls);
  const doorLeaf = new THREE.Group(); const note = new THREE.Group();
  { const wallM = M({ map: T.plaster(0xe6f2ea, 3) }), floorM = M({ map: T.planks(0xc89a68, 3, 3, 7), roughness: 0.7 });
    cls.add(boxUV(14, 0.2, 11, floorM, 0, -0.06, 0, 3)); cls.add(boxUV(14, 0.2, 11, mats.white, 0, 3.7, 0, 3));
    cls.add(boxUV(14, 3.8, 0.3, wallM, 0, 1.8, -5.6, 3)); cls.add(boxUV(14, 3.8, 0.3, wallM, 0, 1.8, 5.6, 3));
    cls.add(boxUV(0.3, 3.8, 11, wallM, -7.1, 1.8, 0, 3));
    // rechte Wand mit Türöffnung (z 3.4..4.6)
    cls.add(boxUV(0.3, 3.8, 8.9, wallM, 7.1, 1.8, -1.05, 3)); cls.add(boxUV(0.3, 3.8, 1.0, wallM, 7.1, 1.8, 5.1, 3)); cls.add(boxUV(0.3, 1.4, 1.2, wallM, 7.1, 3.0, 4.0, 3));
    [3.35, 4.65].forEach(z => cls.add(box(0.36, 2.35, 0.08, mats.white, 7.1, 1.15, z))); cls.add(box(0.36, 0.08, 1.38, mats.white, 7.1, 2.32, 4.0));
    // Sockelleiste
    [[0, -5.43, 14, 0], [0, 5.43, 14, 0]].forEach(([x, z, w]) => cls.add(box(w, 0.12, 0.04, M({ color: 0x8a6a4a }), x, 0.06, z)));
    // Tür (Scharnier bei z = 3.4), Zettel ELTERNABEND außen und innen
    doorLeaf.position.set(7.05, 0, 3.4); cls.add(doorLeaf); doorLeaf.add(boxUV(0.06, 2.28, 1.2, M({ map: T.planks(0x9a6a42, 1, 1, 4) }), 0, 1.14, 0.6, 1)); doorLeaf.add(box(0.12, 0.05, 0.18, mats.metal, -0.06, 1.05, 1.05));
    note.position.set(-0.05, 1.5, 0.62); doorLeaf.add(note);
    const nt = canvasTex(512, 640, (x, w, h) => { x.fillStyle = '#fffdf2'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8222a'; x.font = 'bold 74px Poppins'; x.textAlign = 'center'; x.fillText('ELTERN-', w / 2, 120); x.fillText('ABEND', w / 2, 200); x.fillStyle = '#222'; x.font = 'bold 46px Poppins'; x.fillText('HEUTE 18 UHR', w / 2, 300); x.fillText('ALLE ELTERN', w / 2, 380); x.fillText('KOMMEN!', w / 2, 440); x.fillStyle = '#7a3fd0'; x.font = 'bold 120px Poppins'; x.fillText('👻', w / 2, 590); x.fillStyle = 'rgba(200,40,40,0.8)'; x.fillRect(w / 2 - 40, 0, 80, 26); });
    const np = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), M({ map: nt, roughness: 0.9 })); np.rotation.y = -Math.PI / 2; note.add(np);
    const np2 = np.clone(); np2.rotation.y = Math.PI / 2; np2.position.x = 0.1; note.add(np2);
    // Fenster links: Rollos unten, Licht scheint durch
    const blind = canvasTex(256, 512, (x, w, h) => { x.fillStyle = '#efe2c0'; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { const g = x.createLinearGradient(0, y, 0, y + 16); g.addColorStop(0, '#fff6dc'); g.addColorStop(0.7, '#e6d6b0'); g.addColorStop(1, '#b8a888'); x.fillStyle = g; x.fillRect(0, y, w, 15); } });
    [-3.5, 0, 3.5].forEach(z => { cls.add(box(0.1, 2.3, 2.6, mats.white, -6.95, 1.9, z)); const b = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.1), new THREE.MeshStandardMaterial({ map: blind, emissive: 0xfff0c8, emissiveMap: blind, emissiveIntensity: 0.55, roughness: 0.8 })); b.rotation.y = Math.PI / 2; b.position.set(-6.88, 1.9, z); cls.add(b); cls.add(box(0.25, 0.08, 2.7, mats.white, -6.85, 0.75, z)); });
    // Tafel mit Monsterkunde
    const bt = canvasTex(2048, 820, (x, w, h) => { x.fillStyle = '#2f5a46'; x.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.04})`; x.fillRect(Math.random() * w, Math.random() * h, 30, 6); }
      x.fillStyle = '#ffffff'; x.font = 'bold 110px Poppins'; x.fillText('MONSTERKUNDE', 80, 150); x.fillStyle = '#ffd23f'; x.font = 'bold 150px Poppins'; x.fillText('GEFAHR:', 80, 360); x.fillStyle = '#ff6a6a'; x.fillText('MENSCH!', 80, 530);
      x.strokeStyle = '#ffffff'; x.lineWidth = 14; x.lineCap = 'round'; const cx = 1560, cy = 300; x.beginPath(); x.arc(cx, cy, 90, 0, 7); x.moveTo(cx, cy + 90); x.lineTo(cx, cy + 330); x.moveTo(cx - 140, cy + 160); x.lineTo(cx + 140, cy + 160); x.moveTo(cx, cy + 330); x.lineTo(cx - 110, cy + 480); x.moveTo(cx, cy + 330); x.lineTo(cx + 110, cy + 480); x.stroke();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(cx - 32, cy - 15, 12, 0, 7); x.arc(cx + 32, cy - 15, 12, 0, 7); x.fill(); x.beginPath(); x.arc(cx, cy + 30, 40, 0.1 * Math.PI, 0.9 * Math.PI); x.stroke();
      x.strokeStyle = '#ff6a6a'; x.lineWidth = 12; x.beginPath(); x.moveTo(1880, 150); x.lineTo(1750, 230); x.moveTo(1880, 150); x.lineTo(1850, 250); x.stroke(); x.fillStyle = '#ff6a6a'; x.font = 'bold 60px Poppins'; x.fillText('KEINE HÖRNER!', 1260, 760);
      x.fillStyle = '#ffffff'; x.font = 'bold 56px Poppins'; x.fillText('• schreit „Hausaufgaben!“', 80, 660); x.fillText('• macht das Licht an', 80, 740); });
    cls.add(box(7.4, 3.0, 0.1, M({ color: 0x6a4a30 }), -0.5, 1.95, -5.42)); const brd = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 2.8), M({ map: bt, roughness: 0.9 })); brd.position.set(-0.5, 1.95, -5.36); cls.add(brd);
    cls.add(box(7.0, 0.06, 0.18, mats.white, -0.5, 0.52, -5.3));
    // Poster hinten
    [['SCHLEIM-AG', '#3ab84a', -4], ['NACHTWANDERUNG', '#7a3fd0', 0], ['GRUSEL-CHOR', '#ff8a1a', 4]].forEach(([t, c, x]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), M({ map: label(t, { bg: c, color: '#ffffff', size: 110, w: 1100, h: 520 }) })); p.position.set(x, 2.3, 5.43); p.rotation.y = Math.PI; cls.add(p); });
    // Spinde-Haken hinten links
    for (let i = 0; i < 6; i++) cls.add(box(0.06, 0.06, 0.22, mats.metal, -6 + i * 0.4, 1.6, 5.35));
    // Pulte (Zweier-Tische) 3 Reihen × 3, Stühle
    const deskM = M({ map: T.planks(0xd8b080, 1, 1, 9) }), legM = M({ color: 0x5a6470, metalness: 0.5, roughness: 0.4 }), chairM = M({ color: 0x2a7ad8, roughness: 0.6 });
    DESKS.forEach(([x, z]) => { const d = new THREE.Group(); d.position.set(x, 0, z); cls.add(d); d.add(boxUV(1.7, 0.06, 0.7, deskM, 0, 0.75, 0, 1)); [[-0.78, -0.3], [0.78, -0.3], [-0.78, 0.3], [0.78, 0.3]].forEach(([a, b]) => d.add(box(0.05, 0.75, 0.05, legM, a, 0.375, b)));
      [-0.42, 0.42].forEach(sx => { const c = new THREE.Group(); c.position.set(sx, 0, 0.62); d.add(c); c.add(box(0.46, 0.05, 0.44, chairM, 0, 0.45, 0, 0.02)); c.add(box(0.46, 0.42, 0.04, chairM, 0, 0.72, 0.22, 0.02)); [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].forEach(([a, b]) => c.add(box(0.03, 0.45, 0.03, legM, a, 0.225, b))); });
      d.add(box(0.3, 0.02, 0.22, mats.white, -0.42, 0.79, -0.05)); d.add(box(0.3, 0.02, 0.22, M({ color: 0xffd23f }), 0.42, 0.79, -0.08)); });
    // Lehrerpult
    cls.add(boxUV(1.8, 0.8, 0.8, M({ map: T.planks(0x7a4a2a, 1, 1, 3) }), -4.6, 0.4, -4.2, 1)); cls.add(box(0.3, 0.3, 0.3, M({ color: 0xd8222a }), -4.2, 0.95, -4.2)); 
    // Deckenlampen + Licht
    [[-3.5, -2], [3.5, -2], [-3.5, 2.5], [3.5, 2.5]].forEach(([x, z]) => cls.add(box(1.4, 0.06, 0.4, M({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.2 }), x, 3.57, z)));
    const l1 = new THREE.PointLight(0xfff2dc, 16, 16, 1.2); l1.position.set(-2.5, 3.2, 0); cls.add(l1); const l2 = new THREE.PointLight(0xfff2dc, 16, 16, 1.2); l2.position.set(3, 3.2, 1); cls.add(l2);
    // Flur hinter der Tür: Spinde, Boden, Licht
    const hall = new THREE.Group(); hall.position.set(9.0, 0, 3.5); cls.add(hall); hall.add(boxUV(3.4, 0.2, 14, M({ map: T.stone(0xb8b8c8, 2) }), 0, -0.06, 0, 2)); hall.add(boxUV(3.4, 0.2, 14, mats.white, 0, 3.0, 0, 2)); hall.add(boxUV(0.3, 3.2, 14, M({ map: T.plaster(0xd8e4f0, 2) }), 1.8, 1.5, 0, 2));
    const lockM = [0x7a3fd0, 0x3ab84a, 0xff8a1a].map(c => M({ color: c, roughness: 0.5, metalness: 0.2 })); for (let i = 0; i < 18; i++) { const lk = box(0.5, 1.9, 0.6, lockM[i % 3], 1.35, 0.95, -6.5 + i * 0.75); hall.add(lk); hall.add(box(0.02, 0.4, 0.4, mats.black, 1.04, 1.6, -6.5 + i * 0.75)); }
    const l3 = new THREE.PointLight(0xfff2dc, 6, 10, 1.2); l3.position.set(0, 2.6, 1); hall.add(l3); }

  // ---------- Esszimmer zu Hause (Sonntag) ----------
  const home = new THREE.Group(); home.position.set(...HOME); add(home);
  { const wp = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#f6ead2'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 32) { x.fillStyle = 'rgba(200,120,90,0.18)'; x.fillRect(i, 0, 12, h); } }, [6, 2]);
    const wallM = M({ map: wp }); home.add(boxUV(9, 0.2, 8, M({ map: T.planks(0xa87048, 3, 3, 11), roughness: 0.6 }), 0, -0.06, 0, 3)); home.add(boxUV(9, 0.2, 8, mats.white, 0, 3.0, 0, 3));
    [[0, -4, 9, 0], [0, 4, 9, 0], [-4.5, 0, 8, Math.PI / 2], [4.5, 0, 8, Math.PI / 2]].forEach(([x, z, w, ry]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 3.2, 0.3), wallM); b.position.set(x, 1.5, z); b.rotation.y = ry; b.receiveShadow = true; home.add(b); });
    // Milchglasfenster (hell) hinten + Vorhänge
    [-2, 2].forEach(x => { home.add(box(1.8, 1.8, 0.1, M({ color: 0xffffff, emissive: 0xfff6e6, emissiveIntensity: 1.1, roughness: 0.3 }), x, 1.7, -3.82)); home.add(box(2.0, 0.1, 0.16, mats.white, x, 0.78, -3.8)); [-1.1, 1.1].forEach(dx => home.add(box(0.4, 2.4, 0.1, M({ color: 0xd8483a, roughness: 0.9 }), x + dx, 1.6, -3.74))); });
    // Bilder
    [[-3.0, 0xffd23f], [0, 0x1f8ad8], [3.0, 0x3ab84a]].forEach(([x, c]) => { home.add(box(0.9, 0.7, 0.05, M({ color: 0x5a3a22 }), x, 2.1, 3.83)); home.add(box(0.76, 0.56, 0.02, M({ color: c }), x, 2.1, 3.8)); });
    // Tisch, Stühle, Essen
    home.add(boxUV(2.4, 0.08, 1.3, M({ map: T.planks(0x8a5a32, 1, 1, 6) }), 0, 0.76, 0, 1)); home.add(box(2.5, 0.02, 1.4, M({ color: 0xffffff, roughness: 0.9 }), 0, 0.81, 0)); [[-1.1, -0.55], [1.1, -0.55], [-1.1, 0.55], [1.1, 0.55]].forEach(([a, b]) => home.add(box(0.07, 0.76, 0.07, mats.wood, a, 0.38, b)));
    HOME_SEATS.forEach(([x, z, ry]) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; home.add(c); c.add(box(0.48, 0.05, 0.46, mats.wood, 0, 0.45, 0, 0.02)); c.add(box(0.48, 0.55, 0.05, mats.wood, 0, 0.75, -0.22, 0.02)); [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([a, b]) => c.add(box(0.04, 0.45, 0.04, mats.wood, a, 0.225, b))); });
    const plateM = M({ color: 0xffffff, roughness: 0.3 }); HOME_SEATS.forEach(([x, z]) => { const p = cyl(0.17, 0.15, 0.03, plateM, x * 0.62, 0.84, z * 0.55, 20); home.add(p); home.add(cyl(0.035, 0.03, 0.14, M({ color: 0xbfe8ff, roughness: 0.05, transparent: true, opacity: 0.6 }), x * 0.62 + 0.22, 0.9, z * 0.55 - 0.05, 10)); });
    home.add(cyl(0.3, 0.26, 0.05, plateM, 0, 0.84, 0, 24)); const roast = sphere(0.2, M({ color: 0x8a4a22, roughness: 0.6 }), 0, 0.95, 0, 16); roast.scale.set(1.3, 0.7, 1); home.add(roast);
    home.add(cyl(0.08, 0.06, 0.25, M({ color: 0x1f8ad8, roughness: 0.3 }), -0.6, 0.95, 0.05, 12)); [0xff5a9a, 0xffd23f, 0xff8a1a].forEach((c, i) => home.add(sphere(0.07, M({ color: c }), -0.6 + (i - 1) * 0.06, 1.13, 0.05, 8)));
    home.add(cyl(0.18, 0.18, 0.12, M({ color: 0x3ab84a }), 0.6, 0.88, 0, 14));
    home.add(cyl(0.01, 0.01, 0.8, mats.black, 0, 2.6, 0, 4)); home.add(cyl(0.05, 0.35, 0.3, M({ color: 0xfff4d8, emissive: 0xffe8b0, emissiveIntensity: 0.6 }), 0, 2.1, 0, 16));
    const hl = new THREE.PointLight(0xffe8c8, 10, 10, 1.2); hl.position.set(0, 2.3, 0); home.add(hl);
    home.add(boxUV(1.6, 1.0, 0.5, M({ map: T.planks(0x6a4a2a, 1, 1, 2) }), -3.4, 0.5, -3.4, 1)); }

  // ---------- Regen ----------
  const NR = 1600; const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.45, 0.012), new THREE.MeshBasicMaterial({ color: 0xdce8f4, transparent: true, opacity: 0.55, depthWrite: false }), NR); rain.frustumCulled = false; add(rain);
  const rseed = Array.from({ length: NR }, () => [r(), r(), r()]); const rm = new THREE.Matrix4();
  function setRain(c, t, on = true, size = 14) { rain.visible = on; if (!on) return; for (let i = 0; i < NR; i++) { const [a, b, d] = rseed[i]; const y = ((d * 10 - t * 14) % 10 + 10) % 10; rm.makeTranslation(c.x + (a - 0.5) * size, c.y + y - 2, c.z + (b - 0.5) * size); rain.setMatrixAt(i, rm); } rain.instanceMatrix.needsUpdate = true; }
  const rv = new THREE.Vector3(), z0 = new THREE.Matrix4().makeScale(0, 0, 0);
  function cullRain(cp, rad = 1.6) { if (!rain.visible) return; for (let i = 0; i < NR; i++) { rain.getMatrixAt(i, rm); rv.setFromMatrixPosition(rm); if (rv.distanceTo(cp) < rad) rain.setMatrixAt(i, z0); } rain.instanceMatrix.needsUpdate = true; }

  // ---------- Figuren ----------
  const ich = avatar(CAST.ich, KID), tilo = avatar(CAST.tilo, KID), fang = avatar(CAST.fang), mama = avatar(CAST.mama), papa = avatar(CAST.papa);
  const kids = KIDS.map(k => avatar(k, KID)); const [mia, zack, kai, lilli, frank] = kids;
  const parents = PARENTS.map(k => avatar(k, 1));
  const hornCone = (m, rad, h) => { const g = new THREE.ConeGeometry(rad, h, 10); g.translate(0, h / 2, 0); const o = new THREE.Mesh(g, m); o.castShadow = true; return o; };
  // Pappe-Hörner (Ich): Pappe mit Klebeband; Kaugummi (pink) an der Basis
  const cardTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#c8955a'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 10) { x.fillStyle = 'rgba(90,50,20,0.18)'; x.fillRect(i, 0, 3, h); } x.fillStyle = 'rgba(240,240,230,0.85)'; x.fillRect(0, 190, w, 40); x.fillStyle = 'rgba(0,0,0,0.25)'; x.font = 'bold 40px Poppins'; x.fillText('→ OBEN', 40, 120); });
  const cardM = M({ map: cardTex, roughness: 0.95 }); const gumM = M({ color: 0xff6ab8, roughness: 0.35 });
  const horns = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.4 * S, 1.3 * S, 0.05 * S); ich.userData.head.add(g); const c = hornCone(cardM, 0.24 * S, 1.05 * S); g.add(c); g.rotation.z = -s * 0.35; const gum = sphere(0.2 * S, gumM, 0, 0.06 * S, 0.05 * S, 12); gum.scale.set(1.5, 0.75, 1.5); gum.visible = false; g.add(gum); g.userData = { s, cone: c, gum }; return g; });
  function setHorns(droop = 0, glued = false) { horns.forEach(g => { const s = g.userData.s; g.rotation.set(droop * 0.5, 0, -s * (0.35 + droop * 1.6)); g.userData.cone.scale.set(1, 1 - droop * 0.25, 1); g.userData.gum.visible = glued; }); }
  // Werwolf Tilo: Ohren, Fellbüschel an den Wangen, Silberkette
  const furTex = (c1, c2, seed) => canvasTex(256, 256, (x, w, h) => { const rr = rng(seed); x.fillStyle = c1; x.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { const px = rr() * w, py = rr() * h; x.strokeStyle = rr() < 0.5 ? c2 : 'rgba(255,255,255,0.12)'; x.lineWidth = 1 + rr() * 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (rr() - 0.5) * 6, py + 8 + rr() * 10); x.stroke(); } });
  const furM = M({ map: furTex('#8a7058', 'rgba(50,35,25,0.35)', 5), roughness: 0.95 });
  { const H = tilo.userData.head; [-1, 1].forEach(s => { const e = hornCone(furM, 0.22 * S, 0.55 * S); e.position.set(s * 0.42 * S, 1.08 * S, -0.05 * S); e.rotation.z = -s * 0.25; H.add(e); const inner = hornCone(M({ color: 0xd89a8a }), 0.12 * S, 0.38 * S); inner.position.set(s * 0.42 * S, 1.1 * S, 0.06 * S); inner.rotation.z = -s * 0.25; H.add(inner);
      for (let k = 0; k < 3; k++) { const t = hornCone(furM, 0.09 * S, 0.3 * S); t.position.set(s * 0.64 * S, (0.35 + k * 0.16) * S, 0.1 * S); t.rotation.z = -s * (1.9 - k * 0.2); H.add(t); } });
    const ch = new THREE.Mesh(new THREE.TorusGeometry(0.52 * S, 0.035 * S, 6, 24), M({ color: 0xd8dce4, metalness: 0.9, roughness: 0.25 })); ch.rotation.x = Math.PI / 2 - 0.35; ch.position.set(0, 1.98 * S, 0.2 * S); tilo.userData.torso.add(ch); }
  // Fellbüschel (liegen rum, fliegen beim Bürsten)
  const tufts = new THREE.Group(); add(tufts); for (let i = 0; i < 26; i++) { const t = sphere(0.05 + r() * 0.04, furM, 0, 0, 0, 7); t.scale.set(1.6, 0.5, 1); t.userData.seed = [r(), r(), r()]; tufts.add(t); }
  function setTufts(c, t = 0, fly = 0, rad = 1.2) { tufts.visible = true; tufts.position.set(...c); tufts.children.forEach((m, i) => { const [a, b, d] = m.userData.seed; const ang = a * Math.PI * 2; const up = fly ? (((d * 2 + t * 0.8) % 2)) * 0.9 : 0; m.position.set(Math.cos(ang) * rad * (0.2 + b), 0.02 + up + (fly ? Math.sin(t * 3 + i) * 0.1 : 0), Math.sin(ang) * rad * (0.2 + b)); m.rotation.set(a * 3 + t * fly * 2, b * 5, 0); }); }
  // Vampir Fangmann: Umhang (außen schwarz, innen rot), Stehkragen; Plastik-Zähne als Requisite
  { const U = fang.userData.torso; const blk = M({ color: 0x16141c, roughness: 0.55 }), red = M({ color: 0xb01828, roughness: 0.5 });
    U.add(box(2.4 * S, 4.1 * S, 0.08 * S, blk, 0, -0.05 * S, -0.62 * S)); U.add(box(2.3 * S, 4.0 * S, 0.04 * S, red, 0, -0.05 * S, -0.56 * S));
    [-1, 1].forEach(s => { const c = box(0.95 * S, 1.0 * S, 0.06 * S, red, s * 0.78 * S, 2.35 * S, -0.25 * S); c.rotation.set(-0.25, s * 0.55, 0); U.add(c); const c2 = box(0.95 * S, 1.0 * S, 0.05 * S, blk, s * 0.8 * S, 2.35 * S, -0.31 * S); c2.rotation.set(-0.25, s * 0.55, 0); U.add(c2); });
    U.add(sphere(0.12 * S, M({ color: 0xd8222a, roughness: 0.3, metalness: 0.4 }), 0, 1.75 * S, 0.56 * S, 10)); }
  const teeth = new THREE.Group(); { teeth.add(box(0.1, 0.025, 0.04, M({ color: 0xff8aa8, roughness: 0.4 }), 0, 0, 0, 0.01)); [-0.03, 0.03].forEach(x => { const c = mesh(new THREE.ConeGeometry(0.012, 0.045, 6), M({ color: 0xffffff, roughness: 0.3 }), x, -0.03, 0.01); c.rotation.x = Math.PI; teeth.add(c); }); } add(teeth);
  // Teufelchen Lilli: echte Hörner; Frank: Schrauben am Hals
  { const H = lilli.userData.head; [-1, 1].forEach(s => { const h = hornCone(M({ color: 0x5a0a14, roughness: 0.4 }), 0.15 * S, 0.6 * S); h.position.set(s * 0.38 * S, 1.12 * S, 0.05 * S); h.rotation.z = -s * 0.4; H.add(h); });
    const F = frank.userData.head; [-1, 1].forEach(s => { const b = cyl(0.08 * S, 0.08 * S, 0.5 * S, mats.metal, s * 0.78 * S, 0.2 * S, 0, 8); b.rotation.z = Math.PI / 2; F.add(b); const n2 = cyl(0.14 * S, 0.14 * S, 0.06 * S, mats.metal, s * 1.02 * S, 0.2 * S, 0, 8); n2.rotation.z = Math.PI / 2; F.add(n2); });
    const PH = parents[2].userData.head; [-1, 1].forEach(s => { const h = hornCone(M({ color: 0x5a0a14, roughness: 0.4 }), 0.17 * S, 0.75 * S); h.position.set(s * 0.38 * S, 1.12 * S, 0.05 * S); h.rotation.z = -s * 0.4; PH.add(h); }); }
  // Mumie: extra Bandagen-Ringe (für „dreimal extra eingewickelt“)
  const wrapRings = new THREE.Group(); { const bm = M({ map: BANDAGE, roughness: 0.95, side: THREE.DoubleSide }); for (let i = 0; i < 3; i++) { const g = new THREE.CylinderGeometry(0.42, 0.42, 0.22, 20, 1, true); const m = new THREE.Mesh(g, bm); m.castShadow = true; wrapRings.add(m); } } add(wrapRings);
  // Geist Gesa: schwebendes Tuch mit Gesicht
  const ghost = new THREE.Group(); { const gm = M({ color: 0xf6f6ff, emissive: 0xe8e8ff, emissiveIntensity: 0.25, roughness: 0.6, transparent: true, opacity: 0.92 }); const head = sphere(0.36, gm, 0, 1.05, 0, 20); ghost.add(head); const sk = mesh(new THREE.CylinderGeometry(0.36, 0.5, 0.95, 20, 4, true), gm, 0, 0.55, 0); const p = sk.geometry.attributes.position; for (let k = 0; k < p.count; k++) if (p.getY(k) < -0.4) p.setY(k, p.getY(k) + Math.sin(Math.atan2(p.getX(k), p.getZ(k)) * 6) * 0.06); sk.material = gm.clone(); sk.material.side = THREE.DoubleSide; ghost.add(sk);
    const fm = new THREE.MeshBasicMaterial({ map: faceTex('shocked'), transparent: true, depthWrite: false }); const fc = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), fm); fc.position.set(0, 1.03, 0.37); ghost.add(fc); ghost.userData.faceM = fm; } add(ghost);
  // Bürste
  const brush = new THREE.Group(); { brush.add(box(0.05, 0.28, 0.03, M({ color: 0xff5a9a, roughness: 0.4 }), 0, -0.1, 0, 0.01)); brush.add(box(0.12, 0.1, 0.05, M({ color: 0xff5a9a, roughness: 0.4 }), 0, 0.08, 0, 0.02)); for (let i = 0; i < 12; i++) brush.add(box(0.008, 0.008, 0.04, mats.black, -0.045 + (i % 4) * 0.03, 0.05 + Math.floor(i / 4) * 0.03, 0.04)); } add(brush);
  // Handtasche Mama
  { const hb = box(0.32 * 2.6 * S, 0.26 * 2.6 * S, 0.12 * 2.6 * S, M({ color: 0xd8222a, roughness: 0.4 }), 0, -1.85 * S, 0.25 * S, 0.02); mama.userData.arms[0].add(hb); }

  const all = [ich, tilo, fang, mama, papa, ...kids, ...parents]; all.forEach(a => scene.add(a));
  const R = { world, sch, cls, home, doorLeaf, note, ich, tilo, fang, mama, papa, kids, mia, zack, kai, lilli, frank, parents, ghost, all, setHorns, horns, tufts, setTufts, teeth, wrapRings, brush, rain, setRain, cullRain, mats };
  function reset() {
    rain.visible = false; tufts.visible = false; teeth.visible = false; wrapRings.visible = false; brush.visible = false; ghost.visible = false; ghost.position.set(0, -100, 0); ghost.rotation.set(0, 0, 0); ghost.userData.faceM.map = faceTex('shocked');
    doorLeaf.rotation.y = 0; setHorns(0, false);
    all.forEach(a => { a.visible = false; a.rotation.order = 'YXZ'; a.rotation.set(0, 0, 0); a.position.set(0, -100, 0); a.userData.torso.rotation.set(0, 0, 0); a.userData.head.rotation.set(0, 0, 0); a.userData.legs.forEach(l => l.rotation.set(0, 0, 0)); a.userData.arms.forEach(l => l.rotation.set(0, 0, 0)); pose(a, {}); a.userData.hip.position.y = 2 * S; a.userData.setMouthOpen(false); a.userData.setFace(a.userData.baseFace || 'smile'); });
  }
  // Monster behalten ihre Gesichts-Merkmale bei jedem Ausdruck (Kyklop-Auge, Wolfsnase, Vampirzähne, Narbe)
  all.forEach(a => { a.userData.baseFace = 'smile'; a.userData.mod = ''; const sf = a.userData.setFace; a.userData.setFace = k => sf(k.includes('+') ? k : k + a.userData.mod); });
  kai.userData.mod = '+one'; tilo.userData.mod = '+wolf'; fang.userData.mod = '+fangs'; zack.userData.mod = '+stitch';
  reset();
  return { R, reset };
}
