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

  // ================= SPUKSCHLOSS-SCHULE auf dem Hügel (Neubau 08.12. abends, Nils: „Schulen sehen immer gleich aus“) =================
  // Look: Dämmerung, lila Nebel, schiefe Türme mit Schieferhauben, gotische Fenster glühen orange/giftgrün, Kürbis-Laternen-Weg,
  // schmiedeeisernes Tor mit großem leuchtendem Schriftzug MONSTERSCHULE, Vollmond hinter dem Schloss, Dorf unten im Tal.
  const stoneTex = (base, seed, rx = 1, ry = 1) => canvasTex(512, 512, (x, w, h) => { const rr = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let row = 0; row < 16; row++) { const off = (row % 2) * 32; for (let c = -1; c < 9; c++) { const v = 0.75 + rr() * 0.4; const col = new THREE.Color(base).multiplyScalar(v); x.fillStyle = '#' + col.getHexString(); x.fillRect(c * 64 + off + 2, row * 32 + 2, 60, 28); } }
    for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(40,70,40,${rr() * 0.18})`; x.beginPath(); x.ellipse(rr() * w, rr() * h, 10 + rr() * 30, 6 + rr() * 16, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(0,0,0,${rr() * 0.12})`; x.fillRect(rr() * w, rr() * h, 2, 2); } }, [rx, ry]);
  // Fassade mit gotischen Spitzbogen-Fenstern (Licht innen: orange oder giftgrün) – Emissive-Map, damit sie in der Dämmerung glühen
  function gothFac(seed, glow = '#ffb347', glow2 = '#7dff6a') { const rr = rng(seed); const base = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#5a5468'; x.fillRect(0, 0, w, h); for (let row = 0; row < 8; row++) { const off = (row % 2) * 16; for (let c = -1; c < 9; c++) { const v = 0.75 + rr() * 0.4; x.fillStyle = `rgb(${90 * v | 0},${84 * v | 0},${104 * v | 0})`; x.fillRect(c * 32 + off + 1, row * 32 + 1, 30, 30); } }
      x.fillStyle = '#2a2430'; x.beginPath(); x.moveTo(84, 230); x.lineTo(84, 110); x.quadraticCurveTo(84, 50, 128, 30); x.quadraticCurveTo(172, 50, 172, 110); x.lineTo(172, 230); x.closePath(); x.fill();
      x.fillStyle = '#3a3240'; x.fillRect(74, 228, 108, 12); });
    const em = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const lit = rr(); const c = lit < 0.55 ? glow : lit < 0.75 ? glow2 : '#1a1420'; const g = x.createLinearGradient(0, 40, 0, 230); g.addColorStop(0, c); g.addColorStop(1, lit < 0.75 ? '#5a2a10' : '#000'); x.fillStyle = g;
      x.beginPath(); x.moveTo(92, 224); x.lineTo(92, 112); x.quadraticCurveTo(92, 60, 128, 42); x.quadraticCurveTo(164, 60, 164, 112); x.lineTo(164, 224); x.closePath(); x.fill();
      x.fillStyle = '#000'; x.fillRect(125, 40, 6, 190); x.fillRect(92, 140, 72, 5); });
    return M({ map: base, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 1.6, roughness: 0.9 }); }
  const facs = [gothFac(3), gothFac(7, '#ff9a3a', '#9a6aff'), gothFac(11)];
  const slate = M({ map: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#3a2a52'; x.fillRect(0, 0, w, h); for (let j = 0; j < 12; j++) for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(${20 + (i * 7 + j * 13) % 30},${10 + (i * 11) % 20},${40 + (j * 9) % 30},0.6)`; x.beginPath(); x.roundRect(i * 30 - (j % 2) * 15, j * 22, 28, 24, [0, 0, 10, 10]); x.fill(); } }, [3, 3]), roughness: 0.7 });
  const stoneM = M({ map: stoneTex('#6a6478', 31, 4, 2), roughness: 0.95 }), stoneDark = M({ map: stoneTex('#4a4456', 33, 3, 3), roughness: 0.95 });
  const ironM = M({ color: 0x1a1620, metalness: 0.7, roughness: 0.45 });
  const glowOrange = new THREE.MeshBasicMaterial({ color: 0xffa040 }), glowGreen = new THREE.MeshBasicMaterial({ color: 0x8aff6a });

  // ---------- Boden: Plateau (Hof, dunkles Gras), Hang ins Tal, Dorf unten ----------
  plane(260, 200, M({ map: T.grass(0x3a5a34, 1), roughness: 0.95 }), 0, 0, -30, 52, 40);
  { const g = new THREE.PlaneGeometry(400, 120, 40, 12); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const yy = p.getY(i); p.setZ(i, -Math.max(0, (60 - yy)) * 0.16); } g.computeVertexNormals(); const m = mesh(g, M({ map: T.grass(0x34502e, 1), roughness: 0.95 }), 0, 0.0, 130); m.rotation.x = -Math.PI / 2; m.material.map.repeat.set(60, 20); m.castShadow = false; add(m); } // Hang Richtung +z (bis -19 m tief)
  // Kopfsteinpflaster-Hof und Weg zum Tor
  plane(36, 31, M({ map: T.stone(0x5e5866, 1), roughness: 0.9 }), 0, 0.02, 13, 12, 10);
  plane(5, 8, M({ map: T.stone(0x5e5866, 1), roughness: 0.9 }), 0, 0.021, 32, 2, 3);
  // Straße unten im Tal + Dorf mit schiefen Häusern (warme Fenster)
  const houseFac = [gothFac(41, '#ffc060', '#ffc060'), gothFac(43, '#ffb050', '#ff9a40'), gothFac(47, '#ffd080', '#ffb050')];
  const roofM = [M({ map: T.roof(0x3a2a40, 3, 2) }), M({ map: T.roof(0x5a2a2a, 3, 2) }), M({ map: T.roof(0x2a3a3a, 3, 2) })];
  function crookedHouse(x, y, z, ry, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; add(g); const w = (6 + r() * 4) * s, h = (6 + r() * 6) * s, d = (6 + r() * 3) * s;
    const b = facadeBox(w, h, d, houseFac[Math.floor(r() * 3)], stoneDark, 3, 3.2); b.position.y = h / 2; g.add(b); const rf = gable(w + 0.8, h * 0.55, d + 0.8, roofM[Math.floor(r() * 3)]); rf.position.y = h; rf.rotation.z = (r() - 0.5) * 0.12; g.add(rf);
    if (r() < 0.6) { g.add(boxUV(0.8, 2.5, 0.8, stoneDark, w * 0.25, h + h * 0.4, 0, 1)); } g.rotation.z = (r() - 0.5) * 0.04; }
  for (let i = 0; i < 70; i++) { const x = -190 + r() * 380, z = 70 + r() * 110; if (Math.abs(x) < 14 && z < 95) continue; const y = -Math.min(19.2, Math.max(0, (z - 70) * 0.16 + 9.6)) - 0.5; crookedHouse(x, y, z, Math.PI + (r() - 0.5) * 0.6, 0.9 + r() * 0.5); }
  // Serpentinen-Weg den Hügel hinunter mit Laternen
  const lampGlow = new THREE.MeshBasicMaterial({ color: 0xffc070 });
  function lantern(x, y, z, h = 3.2) { add(cyl(0.06, 0.09, h, ironM, x, y + h / 2, z, 8)); add(box(0.32, 0.42, 0.32, ironM, x, y + h + 0.1, z)); add(box(0.22, 0.3, 0.22, lampGlow, x, y + h + 0.1, z)); }
  for (let k = 0; k < 10; k++) { const z = 36 + k * 7, y = -Math.max(0, (z - 70) * 0.16 + 9.6) * (z > 40 ? 1 : 0); lantern(-4 + (k % 2) * 8, Math.min(0, -(z - 34) * 0.16), z); }

  // ---------- Das Schloss ----------
  const sch = new THREE.Group(); add(sch);
  { // Haupthaus (Front bei z = -3), Flügel links/rechts (wie bisher Hof-Rahmen), Zinnen
    const main = facadeBox(44, 14, 16, facs[0], stoneDark, 4, 4.6); main.position.set(0, 7, -11); sch.add(main);
    [-1, 1].forEach(s => { const wing = facadeBox(12, 10.5, 22, facs[s > 0 ? 1 : 2], stoneDark, 4, 4.6); wing.position.set(s * 24, 5.25, 5); sch.add(wing);
      for (let z = -5; z <= 15; z += 2) sch.add(boxUV(0.9, 1.1, 0.9, stoneM, s * 24 + s * 5.6, 11.05, z, 1)); for (let x = -5; x <= 5; x += 2) sch.add(boxUV(0.9, 1.1, 0.9, stoneM, s * 24 + x, 11.05, 15.6, 1)); });
    for (let x = -21; x <= 21; x += 2) sch.add(boxUV(0.9, 1.2, 0.9, stoneM, x, 14.6, -3.4, 1));
    sch.add(boxUV(44.6, 0.5, 16.6, stoneM, 0, 14.0, -11, 2)); sch.add(boxUV(44.6, 1.2, 16.6, stoneDark, 0, 0.6, -11, 2));
    // Türme: rund, schief, Schieferhauben, kleine Fenster glühen
    const tower = (x, z, rad, h, tilt, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.set(0, ry, 0); sch.add(g);
      const body = mesh(new THREE.CylinderGeometry(rad, rad * 1.08, h, 20), M({ map: stoneTex('#625c70', 51 + x | 0, 6, h / 4), roughness: 0.95 }), 0, h / 2, 0); g.add(body);
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; g.add(boxUV(0.8, 1.0, 0.8, stoneM, Math.cos(a) * rad, h + 0.4, Math.sin(a) * rad, 1)); }
      const top = new THREE.Group(); top.position.y = h + 0.3; top.rotation.z = tilt; g.add(top); top.add(mesh(new THREE.CylinderGeometry(rad * 0.82, rad * 0.88, 3.2, 18), stoneM, 0, 1.6, 0));
      const cone = mesh(new THREE.ConeGeometry(rad * 1.15, rad * 2.6, 18), slate, 0, 3.2 + rad * 1.3, 0); top.add(cone); top.add(cyl(0.05, 0.05, 2.4, ironM, 0, 3.2 + rad * 2.6 + 1.0, 0, 6));
      const fl = mesh(new THREE.PlaneGeometry(1.4, 0.8), M({ color: 0x8aff6a, emissive: 0x2a6a10, side: THREE.DoubleSide }), 0.7, 3.2 + rad * 2.6 + 1.8, 0); top.add(fl);
      [[0, h * 0.55], [Math.PI * 0.5, h * 0.75], [Math.PI, h * 0.4], [-Math.PI * 0.4, h * 0.85]].forEach(([a, yy], i) => { const w = mesh(new THREE.PlaneGeometry(0.9, 1.6), i % 2 ? glowGreen : glowOrange, Math.sin(a) * (rad + 0.03), yy, Math.cos(a) * (rad + 0.03)); w.rotation.y = a; g.add(w); });
      const tw = mesh(new THREE.PlaneGeometry(1.1, 1.3), glowOrange, 0, 2.0, rad * 0.86); top.add(tw); };
    tower(-23, -14, 4.2, 24, 0.06); tower(23, -14, 3.8, 20, -0.09); tower(-31, 16, 3.0, 15, -0.05); tower(31, 16, 3.2, 17, 0.08);
    // großer Mittelturm über dem Portal mit grüner Uhr
    const ct = new THREE.Group(); ct.position.set(0, 0, -6); sch.add(ct); ct.add(boxUV(9, 26, 9, stoneM, 0, 13, 0, 2)); for (let k = -4; k <= 4; k += 2) { ct.add(boxUV(0.9, 1.2, 0.9, stoneM, k, 26.6, 4.2, 1)); ct.add(boxUV(0.9, 1.2, 0.9, stoneM, k, 26.6, -4.2, 1)); }
    const ctop = new THREE.Group(); ctop.position.y = 26; ctop.rotation.z = 0.05; ct.add(ctop); { const cc = mesh(new THREE.ConeGeometry(6.8, 14, 4), slate, 0, 7, 0); cc.rotation.y = Math.PI / 4; ctop.add(cc); }
    const clk = cyl(2.2, 2.2, 0.3, M({ color: 0x0a1a0a, emissive: 0x7dff6a, emissiveIntensity: 0.9 }), 0, 20, 4.62, 32); clk.rotation.x = Math.PI / 2; ct.add(clk);
    [0, 1].forEach(k => { const hd = box(0.18, k ? 1.7 : 1.2, 0.1, ironM, 0, 20 + (k ? 0.75 : 0.5), 4.82); hd.rotation.z = k ? 2.3 : -0.9; ct.add(hd); });
    // Portal: Spitzbogen, Holztor halb offen, warmes Licht innen, Stufen, Fackeln
    const arch = new THREE.Shape(); arch.moveTo(-2.6, 0); arch.lineTo(-2.6, 4.2); arch.quadraticCurveTo(-2.6, 6.8, 0, 7.6); arch.quadraticCurveTo(2.6, 6.8, 2.6, 4.2); arch.lineTo(2.6, 0); arch.closePath();
    const ag = new THREE.ShapeGeometry(arch); const am = new THREE.Mesh(ag, new THREE.MeshBasicMaterial({ color: 0xffa850 })); am.position.set(0, 0, -2.88); sch.add(am);
    const frame = new THREE.Shape(); frame.moveTo(-3.4, 0); frame.lineTo(-3.4, 4.4); frame.quadraticCurveTo(-3.4, 7.6, 0, 8.6); frame.quadraticCurveTo(3.4, 7.6, 3.4, 4.4); frame.lineTo(3.4, 0); frame.lineTo(2.6, 0); frame.lineTo(2.6, 4.2); frame.quadraticCurveTo(2.6, 6.8, 0, 7.6); frame.quadraticCurveTo(-2.6, 6.8, -2.6, 4.2); frame.lineTo(-2.6, 0); frame.closePath();
    const fm = new THREE.Mesh(new THREE.ExtrudeGeometry(frame, { depth: 0.6, bevelEnabled: false }), stoneM); fm.position.set(0, 0, -3.0); fm.castShadow = true; sch.add(fm);
    [-1, 1].forEach(s => { const leaf = new THREE.Group(); leaf.position.set(s * 2.6, 0, -2.75); leaf.rotation.y = s * 1.1; sch.add(leaf); leaf.add(boxUV(2.5, 6.4, 0.2, M({ map: T.planks(0x4a2a1a, 1, 1, 9) }), -s * 1.25, 3.2, 0, 1)); for (let k = 0; k < 3; k++) leaf.add(box(2.5, 0.12, 0.26, ironM, -s * 1.25, 1 + k * 2.2, 0)); });
    for (let k = 0; k < 4; k++) sch.add(boxUV(8 - k * 0.8, 0.22, 1.2, stoneDark, 0, 0.11 + k * 0.22, -1.6 + 0.0 - k * 0.3 + 0.9, 1));
    const torch = (x, z) => { sch.add(box(0.2, 0.7, 0.3, ironM, x, 4.2, z)); const f = mesh(new THREE.ConeGeometry(0.22, 0.6, 8), new THREE.MeshBasicMaterial({ color: 0xffc040 }), x, 4.85, z + 0.05); sch.add(f); const L = new THREE.PointLight(0xff9a40, 18, 14, 1.6); L.position.set(x, 4.9, z + 0.6); sch.add(L); };
    torch(-4.0, -2.6); torch(4.0, -2.6);
    // Efeu/Ranken an der Fassade, Wasserspeier
    const ivy = M({ map: T.leaves(0x2a4a2a), roughness: 0.9 }); [[-14, 9, 4], [11, 7, 5], [-19, 5, 3], [17, 10, 3.5]].forEach(([x, y, s]) => { const m = sphere(1, ivy, x, y, -2.8, 10); m.scale.set(s * 0.7, s, 0.25); sch.add(m); });
    [-20, -8, 8, 20].forEach(x => { const gg = new THREE.Group(); gg.position.set(x, 13.4, -2.6); sch.add(gg); gg.add(box(0.7, 0.6, 1.2, stoneDark, 0, 0, 0.3)); gg.add(box(0.5, 0.45, 0.5, stoneDark, 0, 0.2, 0.95)); [-1, 1].forEach(s => { const e = box(0.08, 0.08, 0.04, glowGreen, s * 0.14, 0.26, 1.21); gg.add(e); const w = box(0.06, 0.5, 0.7, stoneDark, s * 0.4, 0.3, 0.2); w.rotation.z = s * 0.6; gg.add(w); }); });
    // Fledermaus-Girlande über dem Portal (wie vorher, jetzt vor Stein)
  }
  // ---------- Schmiedeeisernes Tor mit großem leuchtendem Schriftzug ----------
  { const gx = 0, gz = 31; [-1, 1].forEach(s => { add(boxUV(1.6, 6.5, 1.6, stoneM, gx + s * 4.6, 3.25, gz, 1)); const pk = mesh(new THREE.ConeGeometry(1.0, 1.5, 4), slate, gx + s * 4.6, 7.25, gz); pk.rotation.y = Math.PI / 4; add(pk);
      const pump = new THREE.Group(); pump.position.set(gx + s * 4.6, 8.0, gz); add(pump); });
    // Bogen + Gitterstäbe
    const bar = (x, h) => { add(cyl(0.05, 0.05, h, ironM, gx + x, h / 2, gz, 6)); add(mesh(new THREE.ConeGeometry(0.1, 0.3, 4), ironM, gx + x, h + 0.15, gz)); };
    for (let x = -3.6; x <= 3.6; x += 0.45) bar(x, 3.6 + 0.5 * Math.cos(x / 3.6 * Math.PI / 2));
    for (let x = -38; x <= 38; x += 0.55) { if (Math.abs(x) < 5.6) continue; bar(x, 2.4); } add(box(76, 0.08, 0.08, ironM, 0, 2.2, gz)); add(box(76, 0.08, 0.08, ironM, 0, 0.5, gz));
    for (let x = -36; x <= 36; x += 8) { if (Math.abs(x) < 6) continue; add(boxUV(0.9, 2.9, 0.9, stoneM, x, 1.45, gz, 1)); }
    [-1, 1].forEach(s => { for (let z = -24; z <= 30; z += 0.6) { add(cyl(0.05, 0.05, 2.4, ironM, s * 38, 1.2, z, 6)); } add(box(0.08, 0.08, 54, ironM, s * 38, 2.2, 3)); });
    const arcPts = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24; arcPts.push(new THREE.Vector3(gx - Math.cos(a) * 4.6, 6.6 + Math.sin(a) * 2.0, gz)); }
    const arcM = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts), 40, 0.12, 6), ironM, 0, 0, 0); add(arcM);
    // Schriftzug: einzelne Buchstaben, giftgrün leuchtend mit dunklem Rand, auf dem Bogen
    const word = 'MONSTERSCHULE'; [...word].forEach((ch, i) => { const t = canvasTex(128, 160, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = 'bold 140px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 16; x.strokeStyle = '#1a0a24'; x.strokeText(ch, w / 2, h / 2 + 8); x.fillStyle = i % 2 ? '#a6ff5a' : '#ffb03a'; x.fillText(ch, w / 2, h / 2 + 8); });
      const a = Math.PI * (0.17 + 0.66 * (i + 0.5) / word.length); const p = mesh(new THREE.PlaneGeometry(0.74, 0.95), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.1 }), gx - Math.cos(a) * 4.6, 6.6 + Math.sin(a) * 2.0 + 0.62, gz + 0.12); p.rotation.z = Math.PI / 2 - a; p.castShadow = false; add(p); });
    const gl = new THREE.PointLight(0x8aff6a, 10, 10, 1.6); gl.position.set(gx, 8.6, gz + 1.8); add(gl);
  }
  // ---------- Hof: Kürbis-Laternen-Weg, Grabstein-Bänke, knorriger Baum, tote Bäume, Brunnen mit grünem Schleim ----------
  const pumpM = M({ color: 0xff7a12, roughness: 0.6 }), stemM = M({ color: 0x3a6a2a }), faceM = new THREE.MeshBasicMaterial({ color: 0xffd040 });
  const pumpkin = (x, z, s = 1, ry = 0, y = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; add(g); for (let k = 0; k < 6; k++) { const sg = sphere(0.32 * s, pumpM, Math.cos(k / 6 * Math.PI * 2) * 0.13 * s, 0.3 * s, Math.sin(k / 6 * Math.PI * 2) * 0.13 * s, 12); sg.scale.y = 0.85; g.add(sg); } g.add(cyl(0.04 * s, 0.05 * s, 0.18 * s, stemM, 0, 0.62 * s, 0, 6));
    [-0.13, 0.13].forEach(ex => { const e = mesh(new THREE.CircleGeometry(0.07 * s, 3), faceM, ex * s, 0.36 * s, 0.43 * s); g.add(e); }); const mo = mesh(new THREE.PlaneGeometry(0.28 * s, 0.07 * s), faceM, 0, 0.2 * s, 0.43 * s); g.add(mo); return g; };
  for (let z = 2; z <= 29; z += 3.0) { pumpkin(-2.6, z, 0.75, 0.3); pumpkin(2.6, z + 1.5, 0.75, -0.3); }
  [[-6.5, 0.2], [-5.2, 0.6], [5.4, 0.4], [6.6, 0.1], [-11, 2.6], [11.5, 2.8], [-15.5, 4.5]].forEach(([x, z], i) => pumpkin(x, z, 0.9 + (i % 3) * 0.25, i));
  [[-2.6, 8], [2.6, 18], [-2.6, 26]].forEach(([x, z]) => { const L = new THREE.PointLight(0xff9030, 6, 8, 1.6); L.position.set(x, 0.9, z); add(L); });
  // Bänke als Grabsteine („Hier ruht die Mathe-Hausaufgabe“)
  const benchMesh = (x, z, ry) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; b.add(boxUV(2.4, 0.12, 0.6, stoneDark, 0, 0.48, 0, 1)); [-1, 1].forEach(s => b.add(boxUV(0.4, 0.48, 0.55, stoneDark, s * 0.95, 0.24, 0, 1))); add(b); return b; };
  benchMesh(BENCH[0], BENCH[2], 0.5); benchMesh(13, 8, -0.5); benchMesh(-6, 25, Math.PI);
  const graveTex = (t) => canvasTex(256, 320, (x, w, h) => { x.fillStyle = '#7a7486'; x.beginPath(); x.moveTo(0, h); x.lineTo(0, 90); x.quadraticCurveTo(w / 2, -40, w, 90); x.lineTo(w, h); x.fill(); x.fillStyle = '#2a2430'; x.font = 'bold 34px Poppins'; x.textAlign = 'center'; t.split('|').forEach((l, i) => x.fillText(l, w / 2, 130 + i * 44)); });
  [['HIER RUHT|DIE MATHE-|HAUSAUFGABE', 9, 13, -0.4], ['R.I.P.|SCHULMILCH', -9, 20, 0.5], ['RUHE|IN DER|PAUSE!', 12.5, 22, -0.6]].forEach(([t, x, z, ry]) => { const m = mesh(new THREE.PlaneGeometry(1.0, 1.25), M({ map: graveTex(t), transparent: true, alphaTest: 0.2, side: THREE.DoubleSide }), x, 0.62, z); m.rotation.y = ry; add(m); const bk = box(0.98, 1.0, 0.18, stoneDark, x, 0.5, z); bk.rotation.y = ry; bk.position.x -= Math.sin(ry) * 0.1; bk.position.z -= Math.cos(ry) * 0.1; add(bk); });
  const bark = M({ map: T.bark(0x2a2028, 1, 2) });
  function deadTree(x, z, s = 1, seed = 1) { const rr = rng(seed); const g = new THREE.Group(); g.position.set(x, 0, z); add(g); const seg = (p, dir, len, rad, depth) => { const q = p.clone().add(dir.clone().multiplyScalar(len)); const m = mesh(new THREE.CylinderGeometry(rad * 0.7, rad, len, 6), bark, 0, 0, 0); m.position.copy(p).lerp(q, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); g.add(m);
      if (depth > 0) for (let k = 0; k < 2 + (rr() < 0.4); k++) { const nd = dir.clone().add(new THREE.Vector3((rr() - 0.5) * 1.6, rr() * 0.6, (rr() - 0.5) * 1.6)).normalize(); seg(q, nd, len * 0.7, rad * 0.65, depth - 1); } };
    seg(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.1, 1, 0), 3.2 * s, 0.35 * s, 3); return g; }
  deadTree(-14, 26, 1.1, 5); deadTree(15, 25, 1.0, 9); deadTree(-30, 26, 1.3, 13); deadTree(30, 27, 1.2, 17); deadTree(-33, -24, 1.4, 19); deadTree(34, -22, 1.3, 23);
  // großer knorriger Schattenbaum (Satz 3: Ich flüchte vor der Sonne darunter) – dunkles lila Laub
  const tree = (x, z, s = 1) => { const t = new THREE.Group(); t.position.set(x, 0, z); t.add(cyl(0.3 * s, 0.5 * s, 3.5 * s, bark, 0, 1.75 * s, 0, 8)); const lv = M({ map: T.leaves(0x4a2a5a), roughness: 0.9 }); [[0, 4.6, 0, 2.3], [1.3, 4.0, 0.5, 1.7], [-1.2, 4.1, -0.4, 1.8], [0.3, 5.6, -0.4, 1.5], [-0.4, 4.9, 1.0, 1.4]].forEach(([a, b, c, rr]) => t.add(sphere(rr * s, lv, a * s, b * s, c * s, 12))); add(t); return t; };
  tree(TREE[0], TREE[2]);
  // Brunnen mit giftgrünem Schleim
  { add(cyl(1.6, 1.8, 0.7, stoneM, 12, 0.35, 14, 20)); const sl = cyl(1.4, 1.4, 0.05, M({ color: 0x6aff3a, emissive: 0x3aa81a, emissiveIntensity: 0.8, roughness: 0.2 }), 12, 0.66, 14, 20); add(sl); for (let k = 0; k < 5; k++) add(sphere(0.12, M({ color: 0x8aff5a, emissive: 0x4ac82a }), 12 + Math.cos(k * 1.3) * 0.8, 0.72, 14 + Math.sin(k * 1.3) * 0.7, 8)); const L = new THREE.PointLight(0x7aff4a, 5, 6, 1.6); L.position.set(12, 1.2, 14); add(L); }
  const ball = sphere(0.18, M({ color: 0xff7a12 }), -40, 0.18, 0, 12); add(ball);
  // ---------- Umgebung: Wald aus dunklen Tannen rundherum, Hügelkette, Vollmond, Fledermäuse ----------
  const pine = (x, y, z, s) => { const g = new THREE.Group(); g.position.set(x, y, z); add(g); g.add(cyl(0.2 * s, 0.3 * s, 1.6 * s, bark, 0, 0.8 * s, 0, 6)); const pm = M({ color: 0x1f3a2e, roughness: 0.9 }); [[2.2, 3.0, 1.6], [1.7, 2.6, 3.4], [1.1, 2.2, 5.0]].forEach(([rad, h, y]) => g.add(mesh(new THREE.ConeGeometry(rad * s, h * s, 8), pm, 0, y * s, 0))); };
  for (let i = 0; i < 260; i++) { const a = r() * Math.PI * 2, d = 48 + r() * 120; const x = Math.sin(a) * d, z = Math.cos(a) * d - 10; if (z > 40 && Math.abs(x) < 120) continue; pine(x, z > 34 ? -Math.min(19, (z - 34) * 0.16) : 0, z, 1.2 + r() * 1.4); }
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; const hl = sphere(170, M({ color: 0x2a2a3e, roughness: 1 }), Math.sin(a) * 560, -120, Math.cos(a) * 560, 16); hl.castShadow = false; add(hl); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, d = 330 + r() * 60; crookedHouse(Math.sin(a) * d, -30 + r() * 10, Math.cos(a) * d, a + Math.PI, 2.5); }
  { const mm = new THREE.MeshBasicMaterial({ color: 0xfff0c8, fog: false }); const moon = mesh(new THREE.SphereGeometry(30, 32, 20), mm, 60, 170, -520); moon.castShadow = false; add(moon); [[8, 5, 0.12], [-10, -6, 0.1], [4, -12, 0.08]].forEach(([dx, dy, rr]) => { const c = mesh(new THREE.CircleGeometry(30 * rr * 2, 16), new THREE.MeshBasicMaterial({ color: 0xe8d8b0, fog: false }), 60 + dx, 170 + dy, -490); c.castShadow = false; add(c); });
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('255,240,210', '200,180,255'), transparent: true, opacity: 0.55, depthWrite: false, fog: false })); halo.scale.set(220, 220, 1); halo.position.set(60, 170, -505); add(halo); }
  const batM = new THREE.MeshBasicMaterial({ color: 0x120c18, side: THREE.DoubleSide }); const bats = new THREE.Group(); add(bats);
  for (let i = 0; i < 18; i++) { const b = new THREE.Group(); b.userData = { a: r() * 6.28, r: 10 + r() * 22, y: 14 + r() * 14, sp: 0.4 + r() * 0.5, c: [(r() - 0.5) * 30, -10 + r() * 6] }; [-1, 1].forEach(s => { const w = mesh(new THREE.PlaneGeometry(0.7, 0.35), batM, s * 0.35, 0, 0); w.castShadow = false; b.add(w); }); b.add(sphere(0.12, batM, 0, 0, 0, 6)); bats.add(b); }
  const setBats = (t) => bats.children.forEach((b, i) => { const u = b.userData; const a = u.a + t * u.sp; b.position.set(u.c[0] + Math.cos(a) * u.r, u.y + Math.sin(t * 2 + i) * 1.2, u.c[1] + Math.sin(a) * u.r * 0.6); b.rotation.y = -a; const f = Math.sin(t * 18 + i) * 0.7; b.children[0].rotation.y = f; b.children[1].rotation.y = -f; });
  // Fledermaus-Girlande über dem Portal
  { const batTex = canvasTex(1024, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#2a2230'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 20); x.quadraticCurveTo(w / 2, 70, w, 20); x.stroke(); for (let i = 0; i < 9; i++) { const cx = 60 + i * 113, cy = 20 + 50 * Math.sin((i + 0.5) / 9 * Math.PI) * 0.9; x.fillStyle = i % 2 ? '#7a3fd0' : '#1e1824'; x.beginPath(); x.moveTo(cx, cy + 8); x.quadraticCurveTo(cx - 20, cy, cx - 42, cy + 6); x.quadraticCurveTo(cx - 30, cy + 18, cx - 26, cy + 30); x.quadraticCurveTo(cx - 14, cy + 22, cx, cy + 34); x.quadraticCurveTo(cx + 14, cy + 22, cx + 26, cy + 30); x.quadraticCurveTo(cx + 30, cy + 18, cx + 42, cy + 6); x.quadraticCurveTo(cx + 20, cy, cx, cy + 8); x.fill(); } });
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.2), M({ map: batTex, transparent: true, side: THREE.DoubleSide, alphaTest: 0.3 })); bg.position.set(0, 8.9, -2.2); add(bg); }
  // Spinnennetz-Ecken am Tor
  { const web = canvasTex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(230,230,255,0.7)'; x.lineWidth = 2; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI / 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 256, Math.sin(a) * 256); x.stroke(); } for (let rr = 30; rr < 256; rr += 34) { x.beginPath(); for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI / 2; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.stroke(); } });
    [-1, 1].forEach(s => { const m = mesh(new THREE.PlaneGeometry(1.6, 1.6), M({ map: web, transparent: true, side: THREE.DoubleSide, depthWrite: false }), s * 3.6, 5.6, 31.05); m.scale.x = -s; m.castShadow = false; add(m); }); }

  // ---------- Klassenzimmer (Rollos immer unten – wegen Vampiren) ----------
  const cls = new THREE.Group(); cls.position.set(...CLASS); add(cls);
  const doorLeaf = new THREE.Group(); const note = new THREE.Group();
  { const wallM = M({ map: stoneTex('#7a7088', 61, 3, 1.5), roughness: 0.95 }), floorM = M({ map: T.planks(0x6a4a3a, 3, 3, 7), roughness: 0.7 });
    cls.add(boxUV(14, 0.2, 11, floorM, 0, -0.06, 0, 3)); cls.add(boxUV(14, 0.2, 11, M({ map: T.planks(0x3a2a22, 2, 2, 5) }), 0, 3.7, 0, 3)); for (let x = -6; x <= 6; x += 2) cls.add(box(0.25, 0.3, 11, M({ map: T.planks(0x2a1c16, 1, 4, 3) }), x, 3.5, 0));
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
    const blind = canvasTex(256, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? '#5a0a1a' : '#8a1a2a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#d8a83a'; x.fillRect(0, h - 22, w, 10); });
    [-3.5, 0, 3.5].forEach(z => { cls.add(box(0.1, 2.3, 2.6, mats.white, -6.95, 1.9, z)); const b = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.1), new THREE.MeshStandardMaterial({ map: blind, emissive: 0xff8a5a, emissiveMap: blind, emissiveIntensity: 0.25, roughness: 0.8 })); b.rotation.y = Math.PI / 2; b.position.set(-6.88, 1.9, z); cls.add(b); cls.add(box(0.25, 0.08, 2.7, mats.white, -6.85, 0.75, z)); });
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
    const candleM = new THREE.MeshBasicMaterial({ color: 0xffd070 }); [[-2.5, 0], [3, 1]].forEach(([x, z]) => { cls.add(cyl(0.015, 0.015, 0.9, mats.black, x, 3.1, z, 4)); const ring = mesh(new THREE.TorusGeometry(0.7, 0.04, 6, 24), M({ color: 0x2a2028, metalness: 0.6, roughness: 0.4 }), x, 2.65, z); ring.rotation.x = Math.PI / 2; cls.add(ring); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; cls.add(cyl(0.035, 0.035, 0.18, M({ color: 0xf4ecd8 }), x + Math.cos(a) * 0.7, 2.76, z + Math.sin(a) * 0.7, 6)); cls.add(mesh(new THREE.ConeGeometry(0.03, 0.08, 6), candleM, x + Math.cos(a) * 0.7, 2.9, z + Math.sin(a) * 0.7)); } });
    // Trank-Regal hinten rechts (giftgrün/lila leuchtend), Spinnweben in den Ecken, Kerzen auf dem Lehrerpult
    { const sh = new THREE.Group(); sh.position.set(5.6, 0, 5.2); cls.add(sh); sh.add(boxUV(2.4, 2.6, 0.4, M({ map: T.planks(0x3a2418, 1, 1, 7) }), 0, 1.3, 0, 1)); const pc = [0x7aff4a, 0xb06aff, 0xff6a9a, 0x4ad8ff]; for (let row = 0; row < 3; row++) { sh.add(box(2.3, 0.05, 0.36, M({ map: T.planks(0x5a3a26, 1, 1, 7) }), 0, 0.5 + row * 0.75, -0.04)); for (let k = 0; k < 6; k++) { const c = pc[(k + row) % 4]; const b = cyl(0.07, 0.09, 0.28, M({ color: c, emissive: c, emissiveIntensity: 0.9, roughness: 0.15, transparent: true, opacity: 0.85 }), -0.9 + k * 0.36, 0.67 + row * 0.75, -0.06, 10); sh.add(b); } }
      const pl = new THREE.PointLight(0x9aff6a, 4, 4, 1.6); pl.position.set(0, 1.5, -0.6); sh.add(pl); }
    { const web = canvasTex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(240,240,255,0.55)'; x.lineWidth = 2; for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI / 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 256, Math.sin(a) * 256); x.stroke(); } for (let rr = 30; rr < 256; rr += 34) { x.beginPath(); for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI / 2; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.stroke(); } });
      [[-6.9, 3.55, -5.4, 1, 1], [6.9, 3.55, -5.4, -1, 1], [-6.9, 3.55, 5.4, 1, -1]].forEach(([x, y, z, sx, sz]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), M({ map: web, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.position.set(x + sx * 0.5, y - 0.5, z); m.scale.set(sx, -1, 1); m.rotation.y = 0; cls.add(m); }); }
    [-5.1, -4.2].forEach(x => { cls.add(cyl(0.04, 0.04, 0.22, M({ color: 0xf4ecd8 }), x, 0.91, -4.0, 6)); cls.add(mesh(new THREE.ConeGeometry(0.035, 0.09, 6), candleM, x, 1.07, -4.0)); });
    const l1 = new THREE.PointLight(0xffb060, 14, 14, 1.3); l1.position.set(-2.5, 2.7, 0); cls.add(l1); const l2 = new THREE.PointLight(0xffb060, 14, 14, 1.3); l2.position.set(3, 2.7, 1); cls.add(l2); const l4 = new THREE.PointLight(0xffa050, 3, 3, 1.5); l4.position.set(-4.6, 1.3, -3.8); cls.add(l4);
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
  const R = { setBats, world, sch, cls, home, doorLeaf, note, ich, tilo, fang, mama, papa, kids, mia, zack, kai, lilli, frank, parents, ghost, all, setHorns, horns, tufts, setTufts, teeth, wrapRings, brush, rain, setRain, cullRain, mats };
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
