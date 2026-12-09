// Welt „Zauberschule Funkelstein“ (Folge 13, B3 rückwärts erzählt) – komplett neu entworfen (BAUKASTEN 5b):
// Märchen-Zauberschloss aus hellem Sandstein mit schiefen Türmen (violette Spitzdächer, goldene Sterne), großer Hauptturm mit einem Ring aus
// schwebenden Büchern, Buntglas-Rosette über dem Tor, leuchtender türkiser Zauberbrunnen im Hof, schwebende Laternen. Ringsum eine Altstadt mit Giebelhäusern.
// Schule: Front nach +z, Hof z 0..30, Straße vor der Schule bei z = 40. Innenräume weit weg: Klassenzimmer (x = 400), Fundbüro im Keller (z = -120).
// Wiederverwendet nur Technik (Engine, Avatare, Texturen, Stadt-Generator am Rand).
export const S = 0.36, KID = 0.85;
export const CHURCH = [-105, 0, 145];
export const SPIRE_TOP = 58;
export const CLASS = [400, 0, 0], CELLAR = [400, 0, -120];
export const WIN = [-7.5, 9.2, 1.4];   // Erkerfenster an der Fassade (1. OG links vom Tor, Front bei z = 1,4) – hier fliege ich raus
import * as THREE from 'three';
import { createAvatar, pose } from './avatar.js';
import { faceTex } from './faces.js';
import { T, M, mesh, box, boxUV, cyl, sphere, label, rng, gable } from './tex.js';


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


// ---------- Besetzung (Zauberhüte + Streetwear-Details) ----------
const HATV = 0x5a2ab8;
export const CAST = {
  ich:   { skin: 0xf0c49a, face: 'smile', hair: { style: 'spiky', color: 0x5a3218 }, top: { type: 'hoodie', color: 0xffc81a, zip: true }, bottom: { type: 'cargo', color: 0x2a2a34 }, shoes: { color: 0xffffff, sole: 0xff3b3b }, bag: { color: 0xd8222a, strap: 0x1a2030 }, hat: { color: HATV, band: 0xffc81a, crooked: true, tape: true } },
  mika:  { skin: 0xc89068, face: 'smile', hair: { style: 'curly', color: 0x1a1008 }, top: { type: 'sweater', color: 0x1fb8a8, inner: 0xffffff }, bottom: { type: 'slacks', color: 0x34385a }, shoes: { color: 0x2a2a2a, sole: 0x1fe8c8 }, glasses: 0x1a1a1a, hat: { color: HATV, band: 0x1fe8c8 } },
  knurz: { skin: 0xf0c8a8, face: 'grim', hair: { style: 'fringe', color: 0x8a8a8a }, top: { type: 'coat', color: 0x7a5a3a }, bottom: { type: 'slacks', color: 0x4a3a2a }, shoes: { color: 0x5a3a22, sole: 0x2a1a10 }, mustache: 0x8a8a8a, brows: 0x6a6a6a },
  eisen: { skin: 0xf2d0b0, face: 'grim', hair: { style: 'bun', color: 0x6a6a72 }, top: { type: 'coat', color: 0x4a5260 }, bottom: { type: 'skirt', color: 0x2a2f3a }, shoes: { color: 0x1a1a1a, sole: 0x1a1a1a, tights: 0x3a3a44 }, glasses: 0x3a3a3a },
  dir:   { skin: 0xf0c8a8, face: 'grim', hair: { style: 'long', color: 0xe8e8e8 }, top: { type: 'coat', color: 0x4a1f8a }, bottom: { type: 'slacks', color: 0x3a1a6a }, shoes: { color: 0x2a1a10, sole: 0xffc81e }, glasses: 0xffc81e, brows: 0xe8e8e8, hat: { color: 0x2a1a6a, band: 0xffc81e, tall: true, stars: true } },
};
const KIDS = [
  { skin: 0xf2d0b0, face: 'smile', hair: { style: 'ponytail', color: 0xc8401a }, top: { type: 'tee', color: 0xff5aa8, print: 'star', printColor: 0xffffff }, bottom: { type: 'jeans', color: 0x3a5a8a }, shoes: { color: 0xffffff, sole: 0xff5aa8 }, hat: { color: HATV, band: 0xff5aa8 } },
  { skin: 0x8a5a3a, face: 'smile', hair: { style: 'fringe', color: 0x1a1008 }, top: { type: 'jacket', color: 0x2a6ad8, kind: 'cotton', inner: 0xffffff }, bottom: { type: 'jogger', color: 0x2a2a30, stripe: 0xffffff }, shoes: { color: 0x111111, sole: 0x2a6ad8 }, hat: { color: HATV, band: 0x2a6ad8 } },
  { skin: 0xe8c0a0, face: 'smile', hair: { style: 'long', color: 0x2a1a10 }, top: { type: 'hoodie', color: 0x3ac85a, print: 'moon', printColor: 0xffffff }, bottom: { type: 'skirt', color: 0x2a2a34 }, shoes: { color: 0xffffff, sole: 0x3ac85a, tights: 0x2a2a34 }, hat: { color: HATV, band: 0x3ac85a } },
  { skin: 0xf0c49a, face: 'smile', hair: { style: 'swoop', color: 0xe8c060 }, top: { type: 'flannel', color: 0xd8222a, inner: 0x222222 }, bottom: { type: 'shorts', color: 0x2a2a34, stripe: 0xffd23f }, shoes: { color: 0xffd23f, sole: 0xffffff }, hat: { color: HATV, band: 0xffd23f } },
];
// Klassenzimmer: Zweier-Tische, Schüler schauen nach -z zur Tafel
export const DESKS = [[-3.6, -1.6], [0, -1.6], [3.6, -1.6], [-3.6, 1.0], [0, 1.0], [3.6, 1.0], [-3.6, 3.6], [0, 3.6], [3.6, 3.6]];

function avatar(spec, sc = 1) {
  const a = createAvatar(spec); a.scale.setScalar(sc); a.userData.sc = sc; const H = a.userData.head;
  const mm = (c, o = {}) => M({ color: c, roughness: 0.8, ...o });
  if (spec.hat) { const h = spec.hat; const g = new THREE.Group(); g.position.set(0, 1.2 * S, 0); H.add(g); a.userData.hat = g;
    const hm = M({ map: T.carpet(h.color, 1), roughness: 0.9 });
    g.add(mesh(new THREE.CylinderGeometry(1.05 * S, 1.1 * S, 0.1 * S, 24), hm, 0, 0.05 * S, 0));
    const ht = h.tall ? 2.8 : 1.9; const cone = mesh(new THREE.ConeGeometry(0.7 * S, ht * S, 20), hm, 0, (0.1 + ht / 2) * S, 0); g.add(cone);
    // Spitze knickt leicht nach hinten
    const tip = mesh(new THREE.ConeGeometry(0.28 * S, 0.9 * S, 14), hm, 0, (0.1 + ht + 0.12) * S, -0.25 * S); tip.rotation.x = -0.7; g.add(tip);
    g.add(mesh(new THREE.CylinderGeometry(0.72 * S, 0.74 * S, 0.24 * S, 24), mm(h.band, { roughness: 0.5 }), 0, 0.28 * S, 0));
    if (h.stars) for (let i = 0; i < 5; i++) { const st = mesh(new THREE.OctahedronGeometry(0.12 * S), M({ color: 0xffd23f, emissive: 0xffb000, emissiveIntensity: 0.6, metalness: 0.6, roughness: 0.3 }), Math.sin(i * 1.3) * 0.42 * S, (0.7 + i * 0.4) * S, Math.cos(i * 1.3) * 0.42 * S); g.add(st); }
    if (h.tape) { [0.6, -0.6].forEach(rz => { const tp = box(0.7 * S, 0.14 * S, 0.04 * S, mm(0xd8d8d0, { roughness: 0.4 }), 0.1 * S, 1.0 * S, 0.5 * S); tp.rotation.set(-0.35, 0, rz); g.add(tp); }); }
    if (h.crooked) g.rotation.z = 0.22; }
  if (spec.mustache) { const m = mm(spec.mustache); [-1, 1].forEach(s => { const b = box(0.42 * S, 0.16 * S, 0.12 * S, m, s * 0.2 * S, 0.5 * S, 0.66 * S, 0.03 * S); b.rotation.z = s * -0.25; H.add(b); }); }
  if (spec.brows) { const m = mm(spec.brows); [-1, 1].forEach(s => { const b = box(0.36 * S, 0.1 * S, 0.1 * S, m, s * 0.28 * S, 0.98 * S, 0.66 * S, 0.02 * S); b.rotation.z = s * 0.3; H.add(b); }); }
  if (spec.beard) { const m = M({ map: T.carpet(spec.beard, 1), roughness: 1 }); H.add(box(1.1 * S, 0.22 * S, 0.22 * S, m, 0, -0.14 * S, 0.5 * S, 0.08 * S)); const lb = box(0.75 * S, 0.9 * S, 0.22 * S, m, 0, -0.62 * S, 0.55 * S, 0.1 * S); lb.rotation.x = 0.12; H.add(lb); }
  return a;
}

export function build(E) {
  const { scene } = E; const r = rng(131);
  const mats = {
    grass: M({ map: T.grass(0x4fb83a, 1), roughness: 0.95 }), paving: M({ map: T.stone(0xb8b4ac, 1), roughness: 0.9 }), asphalt: M({ map: T.gravel(0x4a4e54, 1), roughness: 0.95 }), walk: M({ map: T.stone(0xc8c4bc, 1), roughness: 0.9 }),
    white: M({ color: 0xffffff, roughness: 0.6 }), black: new THREE.MeshBasicMaterial({ color: 0x111111 }), steel: M({ color: 0x5a6470, metalness: 0.7, roughness: 0.4 }), trim: M({ color: 0xd8d8d4, roughness: 0.6 }),
    gold: M({ color: 0xffc81e, metalness: 0.85, roughness: 0.25, emissive: 0x6a4a00, emissiveIntensity: 0.3 }), leaves: M({ map: T.leaves(0x3fa83a), roughness: 0.9 }), bark: M({ map: T.bark(0x6a4a2e, 1, 2) }),
    copper: M({ color: 0x5aa88a, roughness: 0.55, metalness: 0.2 }), track: M({ color: 0xc84a3a, roughness: 0.9 }), field: M({ map: T.grass(0x3fa838, 1), roughness: 0.95 }),
  };
  const world = new THREE.Group(); scene.add(world);
  const add = (o) => { world.add(o); return o; };
  const plane = (w, d, m, x, y, z, rx = w / 4, rz = d / 4, parent = world) => { const g = new THREE.PlaneGeometry(w, d); const p = mesh(g, m, x, y, z); p.rotation.x = -Math.PI / 2; p.castShadow = false; if (m.map) { p.material = m.clone(); p.material.map = m.map.clone(); p.material.map.needsUpdate = true; p.material.map.repeat.set(rx, rz); } parent.add(p); return p; };
  const glowM = (c0, c1) => new THREE.SpriteMaterial({ map: glowTex(c0, c1), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const tree = (x, z, s = 1, parent = world) => { const t = new THREE.Group(); t.position.set(x, 0, z); t.add(cyl(0.25 * s, 0.38 * s, 3.5 * s, mats.bark, 0, 1.75 * s, 0, 10)); [[0, 4.6, 0, 2.1], [1.1, 4.0, 0.5, 1.5], [-1.0, 4.1, -0.4, 1.6], [0.3, 5.5, -0.4, 1.4], [-0.4, 4.9, 0.9, 1.3]].forEach(([a, b, c, rr]) => t.add(sphere(rr * s, mats.leaves, a * s, b * s, c * s, 12))); parent.add(t); return t; };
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


  // ================= ZAUBERSCHULE FUNKELSTEIN =================
  // Look: sonniger Vormittag, Märchenschloss aus Sandstein, violette Schieferdächer, Gold, Türkis. Wiedererkennung: Bücherring um den Hauptturm,
  // schiefe Türme mit goldenen Sternen, leuchtender Zauberbrunnen. Alles in Gruppe `sch` (wird weggezaubert, dann bleibt nur Wiese).
  const sch = new THREE.Group(); add(sch); const R0 = {};
  const stoneTex = (seed) => canvasTex(512, 512, (x, w, h) => { const rr = rng(seed); x.fillStyle = '#e8d8b8'; x.fillRect(0, 0, w, h);
    for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) { const ox = (j % 2) * 32; x.fillStyle = `hsl(${38 + rr() * 8},${32 + rr() * 14}%,${76 + rr() * 9}%)`; x.fillRect(i * 64 + ox + 2, j * 32 + 2, 60, 28); }
    for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(${rr() < 0.5 ? '255,255,255' : '90,70,40'},${rr() * 0.07})`; x.fillRect(rr() * w, rr() * h, 2, 2); } });
  const sandM = M({ map: stoneTex(5), roughness: 0.9 }); sandM.map.repeat.set(4, 4);
  const sandM2 = M({ map: stoneTex(6), roughness: 0.9 }); sandM2.map.repeat.set(3, 6);
  const slateM = M({ map: T.roof(0x6a3ad0, 6, 3), roughness: 0.7 }), slateC = M({ map: T.roof(0x6a3ad0, 4, 3), roughness: 0.7 });
  const starM = M({ color: 0xffd23f, emissive: 0xffb000, emissiveIntensity: 1.1, metalness: 0.5, roughness: 0.3 });
  // Fassade: Sandstein mit Spitzbogen-Fenstern (Buntglas, warmes Innenlicht), eine Kachel = 3,4 × 4,6 m
  const facT = canvasTex(256, 352, (x, w, h) => { const rr = rng(9); x.fillStyle = '#e6d4b0'; x.fillRect(0, 0, w, h);
    for (let j = 0; j < 11; j++) for (let i = -1; i < 5; i++) { const ox = (j % 2) * 30; x.fillStyle = `hsl(${38 + rr() * 8},${30 + rr() * 12}%,${75 + rr() * 9}%)`; x.fillRect(i * 60 + ox + 2, j * 32 + 2, 56, 28); }
    x.fillStyle = '#cbb48a'; x.beginPath(); x.moveTo(70, 300); x.lineTo(70, 130); x.quadraticCurveTo(70, 60, 128, 40); x.quadraticCurveTo(186, 60, 186, 130); x.lineTo(186, 300); x.fill();
    const g = x.createLinearGradient(0, 60, 0, 290); g.addColorStop(0, '#9a7ae8'); g.addColorStop(0.5, '#5a9ad8'); g.addColorStop(1, '#3a5aa8'); x.fillStyle = g;
    x.beginPath(); x.moveTo(82, 290); x.lineTo(82, 132); x.quadraticCurveTo(82, 74, 128, 56); x.quadraticCurveTo(174, 74, 174, 132); x.lineTo(174, 290); x.fill();
    x.strokeStyle = '#3a2a1a'; x.lineWidth = 3; for (let yy = 90; yy < 290; yy += 34) { x.beginPath(); x.moveTo(82, yy); x.lineTo(174, yy); x.stroke(); } x.beginPath(); x.moveTo(128, 56); x.lineTo(128, 290); x.stroke();
    const cols = ['rgba(255,210,60,0.55)', 'rgba(255,90,170,0.45)', 'rgba(60,230,200,0.45)']; for (let k = 0; k < 6; k++) { x.fillStyle = cols[k % 3]; x.fillRect(k % 2 ? 128 : 82, 90 + Math.floor(k / 2) * 68, 46, 34); }
    x.fillStyle = 'rgba(255,255,255,0.3)'; x.beginPath(); x.moveTo(88, 280); x.lineTo(96, 130); x.lineTo(104, 130); x.lineTo(96, 280); x.fill();
    x.fillStyle = '#b89a6a'; x.fillRect(62, 296, 132, 12); });
  const facM = M({ map: facT, roughness: 0.85 });
  function facadeBox2(w, h, d, tw = 3.4, th = 4.6) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); if (ay > 0.5) { uv.setXY(i, uv.getX(i) * w / 8, uv.getY(i) * d / 8); continue; } const sx = ax > 0.5 ? d : w; uv.setXY(i, uv.getX(i) * sx / tw, uv.getY(i) * h / th); }
    const m = new THREE.Mesh(g, [facM, facM, sandM, sandM, facM, facM]); m.castShadow = m.receiveShadow = true; return m; }
  // runder Turm: Schaft mit Fensterband, Zinnenkranz, Spitzdach, Stern; lean = Schräglage (schiefe Türme)
  function tower(x, z, rad, hgt, lean = [0, 0], roofH = 9, star = true) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.set(lean[0], 0, lean[1]); sch.add(g);
    const shaft = mesh(new THREE.CylinderGeometry(rad, rad * 1.06, hgt, 28), sandM2, 0, hgt / 2, 0); g.add(shaft);
    for (let y = 6; y < hgt - 2; y += 4.8) for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + (y % 2) * 0.4; const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), facWinM); win.position.set(Math.sin(a) * (rad + 0.03), y, Math.cos(a) * (rad + 0.03)); win.rotation.y = a; g.add(win); }
    g.add(mesh(new THREE.CylinderGeometry(rad + 0.5, rad + 0.5, 0.6, 28), sandM, 0, hgt + 0.3, 0));
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; const cr = box(0.8, 0.9, 0.5, sandM, Math.sin(a) * (rad + 0.25), hgt + 1.05, Math.cos(a) * (rad + 0.25)); cr.rotation.y = a; g.add(cr); }
    const cone = mesh(new THREE.ConeGeometry(rad + 1.0, roofH, 28), slateC, 0, hgt + 0.6 + roofH / 2, 0); g.add(cone);
    g.add(mesh(new THREE.CylinderGeometry(rad + 1.05, rad + 1.05, 0.25, 28), mats.gold, 0, hgt + 0.65, 0));
    if (star) { const st = starShape(1.3); st.position.set(0, hgt + roofH + 1.8, 0); g.add(st); g.add(cyl(0.08, 0.08, 1.6, mats.gold, 0, hgt + roofH + 0.6, 0, 6)); }
    return g; }
  const facWinM = M({ map: canvasTex(128, 256, (x, w, h) => { x.fillStyle = '#cbb48a'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#b08ae8'); g.addColorStop(1, '#3a6ab8'); x.fillStyle = g; x.beginPath(); x.moveTo(12, h - 8); x.lineTo(12, 70); x.quadraticCurveTo(64, 0, 116, 70); x.lineTo(116, h - 8); x.fill(); x.strokeStyle = '#3a2a1a'; x.lineWidth = 3; x.beginPath(); x.moveTo(64, 30); x.lineTo(64, h - 8); x.moveTo(12, 140); x.lineTo(116, 140); x.stroke(); x.fillStyle = 'rgba(255,220,80,0.45)'; x.fillRect(14, 142, 48, 100); }), roughness: 0.5, emissive: 0x3a2a6a, emissiveIntensity: 0.25 });
  function starShape(s) { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, rad = (i % 2 ? 0.42 : 1) * s; i ? sh.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : sh.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); } sh.closePath();
    const gm = new THREE.ExtrudeGeometry(sh, { depth: 0.3 * s, bevelEnabled: true, bevelSize: 0.06 * s, bevelThickness: 0.06 * s, bevelSegments: 1 }); gm.translate(0, 0, -0.15 * s); const m = mesh(gm, starM); return m; }
  { // Haupthaus 32 × 14 × 16, steiles violettes Dach (First entlang x), Gauben
    const main = facadeBox2(32, 14, 16); main.position.set(0, 7, -8); sch.add(main);
    sch.add(box(32.6, 0.6, 16.6, sandM, 0, 14.2, -8)); sch.add(box(32.6, 1.2, 16.6, sandM, 0, 0.6, -8));
    const rf = gable(17.4, 9, 33, slateM); rf.rotation.y = Math.PI / 2; rf.position.set(0, 14.5, -8); sch.add(rf);
    [-10, -3.5, 3.5, 10].forEach(x => { const dm = box(2.4, 3.2, 3, sandM, x, 16.6, -2.4); sch.add(dm); const dr = gable(3.0, 1.8, 3.4, slateC); dr.position.set(x, 18.2, -2.4); sch.add(dr); const dw = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.0), facWinM); dw.position.set(x, 16.6, -0.88); sch.add(dw); });
    // Torbogen: Holztür mit Eisenbeschlägen, Bogen aus Sandstein
    const door = new THREE.Group(); door.position.set(0, 0, 0.02); sch.add(door);
    const doorM = M({ map: T.planks(0x6a3a1e, 1, 1, 6), roughness: 0.8 }); [-1, 1].forEach(s => { const d = box(2.0, 5.2, 0.25, doorM, s * 1.02, 2.6 + 1.2, 0.1); door.add(d); [1.6, 3.6, 5.6].forEach(y => door.add(box(1.8, 0.14, 0.08, mats.steel, s * 1.02, y + 0.5, 0.25))); door.add(sphere(0.12, mats.gold, s * 0.3, 3.8, 0.3, 10)); });
    const arch = mesh(new THREE.TorusGeometry(2.6, 0.5, 10, 24, Math.PI), sandM2, 0, 6.4, 0.25); door.add(arch); [-1, 1].forEach(s => door.add(box(1.0, 6.4, 1.0, sandM2, s * 2.6, 3.2, 0.25)));
    door.add(box(7, 1.2, 4, sandM, 0, 0.6, 2.2)); for (let k = 0; k < 3; k++) door.add(box(7 - k * 0.0, 0.25, 1.0, sandM, 0, 0.12 + k * 0.25, 4.6 - k * 0.6));
    // Buntglas-Rosette über dem Tor
    const ros = new THREE.Mesh(new THREE.CircleGeometry(2.0, 40), new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#2a1a10'; x.fillRect(0, 0, w, h); const cs = ['#ff4aa8', '#ffd23f', '#3ae8d0', '#7a5aff', '#ff8a2a', '#4aa8ff']; for (let k = 0; k < 12; k++) { x.fillStyle = cs[k % 6]; x.beginPath(); x.moveTo(256, 256); x.arc(256, 256, 240, k / 12 * Math.PI * 2 + 0.03, (k + 1) / 12 * Math.PI * 2 - 0.03); x.fill(); } x.fillStyle = '#2a1a10'; x.beginPath(); x.arc(256, 256, 90, 0, 7); x.fill(); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(256, 256, 70, 0, 7); x.fill(); }), emissive: 0xffffff, emissiveIntensity: 0.25, roughness: 0.4 }));
    ros.position.set(0, 10.0, 0.03); sch.add(ros); const rr2 = mesh(new THREE.TorusGeometry(2.05, 0.22, 8, 40), sandM2, 0, 10.0, 0.08); sch.add(rr2);
    // Riesiges Schild über dem Tor (zweizeilig, violett mit Goldrand)
    const signT = canvasTex(2048, 640, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6a2ad8'); g.addColorStop(1, '#3a128a'); x.fillStyle = g; x.beginPath(); x.roundRect(10, 10, w - 20, h - 20, 80); x.fill();
      x.strokeStyle = '#ffd23f'; x.lineWidth = 22; x.beginPath(); x.roundRect(30, 30, w - 60, h - 60, 66); x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = 'bold 150px Poppins'; x.fillStyle = '#ffffff'; x.letterSpacing = '30px'; x.fillText('ZAUBERSCHULE', w / 2, 200);
      const gg = x.createLinearGradient(0, 300, 0, 560); gg.addColorStop(0, '#fff2a0'); gg.addColorStop(1, '#ffb000'); x.fillStyle = gg; x.font = 'bold 230px Poppins'; x.letterSpacing = '10px'; x.lineWidth = 14; x.strokeStyle = '#2a0a5a'; x.strokeText('FUNKELSTEIN', w / 2, 440); x.fillText('FUNKELSTEIN', w / 2, 440);
      x.fillStyle = '#ffd23f'; [[120, 200], [w - 120, 200]].forEach(([cx, cy]) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rad = i % 2 ? 26 : 62; x.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); } x.fill(); }); });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(17, 5.3), new THREE.MeshStandardMaterial({ map: signT, emissive: 0xffffff, emissiveMap: signT, emissiveIntensity: 0.22, roughness: 0.5, transparent: true }));
    sign.position.set(0, 14.3, 1.15); sch.add(sign); sch.add(box(16.4, 4.8, 0.3, M({ color: 0x2a0a5a }), 0, 14.3, 0.95)); [-1, 1].forEach(s => { sch.add(box(0.3, 2.6, 0.3, mats.gold, s * 7.6, 12.0, 0.9)); }); R0.sign = sign;
    // Ecktürme (schief!) + großer Hauptturm hinten mit Bücherring
    tower(-17.5, -0.5, 3.2, 24, [0.0, 0.06]); tower(17.5, -0.5, 3.2, 21, [0.02, -0.08]); tower(-17.5, -15.5, 2.8, 19, [0, 0.04], 8); tower(17.5, -15.5, 2.8, 27, [-0.03, -0.05], 10);
    const big = tower(0, -14, 4.6, 34, [0.0, 0.03], 13); big.add(mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.8, 28), sandM, 0, 26, 0));
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; big.add(box(0.6, 0.6, 0.6, sandM, Math.sin(a) * 5.5, 26.7, Math.cos(a) * 5.5)); }
    R0.bigTower = big;
    // Bücherring (schwebt und dreht sich)
    const ring = new THREE.Group(); ring.position.set(0, 28, -14); sch.add(ring); R0.books = ring; const bc = [0xd8222a, 0x1f6ad8, 0x2a9a4a, 0xffb81e, 0x7a3fd0, 0xff5aa8, 0x1fb8a8, 0xe86a1a]; const pageM = M({ color: 0xfff6e0, roughness: 0.9 });
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; const b = new THREE.Group(); b.position.set(Math.cos(a) * 9, Math.sin(i * 1.7) * 1.4, Math.sin(a) * 9); b.rotation.set(Math.sin(i) * 0.5, -a, Math.cos(i * 2) * 0.6); ring.add(b);
      const cm = M({ color: bc[i % bc.length], roughness: 0.6 }); [-1, 1].forEach(s => { const cv2 = box(1.0, 0.06, 1.4, cm, s * 0.52, 0, 0); cv2.rotation.z = s * 0.45; b.add(cv2); const pg = box(0.9, 0.16, 1.3, pageM, s * 0.47, 0.06, 0); pg.rotation.z = s * 0.42; b.add(pg); }); }
    // Seitenflügel mit Arkaden links/rechts (Hof begrenzen)
    [-1, 1].forEach(s => { const wing = facadeBox2(10, 9.2, 22); wing.position.set(s * 26, 4.6, 6); sch.add(wing); const wr = gable(10.8, 5, 22.6, slateM); wr.position.set(s * 26, 9.2, 6); sch.add(wr); sch.add(box(10.6, 0.5, 22.6, sandM, s * 26, 9.25, 6));
      tower(s * 26, 18.5, 2.4, 15, [0, s * -0.05], 7); });
  }
  // Hof: Kopfsteinpflaster, Weg aus hellem Stein, Zauberbrunnen, schwebende Laternen, Bäume, Bänke, Hecke mit Tor
  { const cob = M({ map: T.gravel(0xb8aa98, 1), roughness: 0.9 }); plane(44, 31, cob, 0, 0.03, 15.5, 10, 7, sch); plane(5, 30, M({ map: T.stone(0xe8dcc4, 1) }), 0, 0.045, 16, 2, 10, sch);
    const fx = 0, fz = 15; const fb = mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.9, 32), sandM2, fx, 0.45, fz); sch.add(fb);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 0.1, 32), M({ color: 0x2ae8d8, emissive: 0x18c8c0, emissiveIntensity: 0.9, roughness: 0.15, metalness: 0.1 })); water.position.set(fx, 0.82, fz); sch.add(water);
    sch.add(cyl(0.5, 0.7, 2.4, sandM2, fx, 1.6, fz, 16)); const bowl = mesh(new THREE.CylinderGeometry(1.5, 0.6, 0.5, 24), sandM2, fx, 2.9, fz); sch.add(bowl);
    const orb = sphere(0.75, M({ color: 0xaaffff, emissive: 0x3af0ff, emissiveIntensity: 1.6, roughness: 0.1 }), fx, 4.4, fz, 24); sch.add(orb); R0.orb = orb;
    const og = new THREE.Sprite(glowM('255,255,255', '60,240,255')); og.scale.set(4.5, 4.5, 1); og.position.set(fx, 4.4, fz); sch.add(og);
    // Laternen (schwebende Flammen über Steinsäulen)
    [[-6, 6], [6, 6], [-6, 24], [6, 24], [-14, 14], [14, 14]].forEach(([x, z]) => { sch.add(box(0.6, 2.2, 0.6, sandM2, x, 1.1, z)); sch.add(box(0.9, 0.2, 0.9, sandM, x, 2.3, z)); const f = sphere(0.28, M({ color: 0xffe0a0, emissive: 0xffa030, emissiveIntensity: 2.2 }), x, 3.1, z, 12); sch.add(f); const sp = new THREE.Sprite(glowM('255,240,200', '255,160,40')); sp.scale.set(1.8, 1.8, 1); sp.position.set(x, 3.1, z); sch.add(sp); });
    tree(-15, 25, 0.9, sch); tree(15, 25, 0.85, sch); tree(-19, 8, 0.8, sch); tree(19, 8, 0.75, sch);
    const benchM = M({ map: T.planks(0x8a5a32, 1, 1, 3) }); [[-9, 12], [9, 12], [-9, 20], [9, 20]].forEach(([x, z]) => { sch.add(box(2.2, 0.1, 0.6, benchM, x, 0.5, z)); sch.add(box(2.2, 0.5, 0.08, benchM, x, 0.8, z - 0.28)); [-0.9, 0.9].forEach(d => sch.add(box(0.1, 0.5, 0.5, mats.steel, x + d, 0.25, z))); });
    // Beete mit Zauberpflanzen (bunte Leuchtblüten)
    const petal = [0xff5aa8, 0xffd23f, 0x7a5aff, 0x3ae8d0]; [[-11, 4], [11, 4], [-11, 28], [11, 28]].forEach(([x, z], bi) => { sch.add(box(5, 0.4, 2, M({ color: 0x6a4a30 }), x, 0.2, z)); for (let i = 0; i < 9; i++) { const px = x - 2 + (i % 5) * 1.0, pz = z - 0.5 + Math.floor(i / 5) * 0.9; sch.add(cyl(0.04, 0.04, 0.8, mats.leaves, px, 0.7, pz, 6)); sch.add(sphere(0.22, M({ color: petal[(i + bi) % 4], emissive: petal[(i + bi) % 4], emissiveIntensity: 0.5 }), px, 1.15, pz, 10)); } });
    // Sportplatz links (Besenflug-Ringe), Gewächshaus rechts, Nebengebäude hinten
    const cx = -48, cz = 8; plane(24, 50, mats.track, cx, 0.025, cz, 1, 1, sch); plane(18, 44, mats.field, cx, 0.035, cz, 4, 10, sch);
    [-1, 1].forEach(s => [-3, 0, 3].forEach((dx, i) => { const h = 7 + (i === 1 ? 2 : 0); sch.add(cyl(0.12, 0.12, h, mats.gold, cx + dx, h / 2, cz + s * 20, 8)); const rg = mesh(new THREE.TorusGeometry(1.1, 0.12, 8, 24), mats.gold, cx + dx, h + 1.0, cz + s * 20); sch.add(rg); }));
    const gh = new THREE.Group(); gh.position.set(48, 0, 8); sch.add(gh); const glassM = M({ color: 0xbfe8e0, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.45, depthWrite: false });
    gh.add(box(16, 5, 26, glassM, 0, 2.5, 0)); const ghr = gable(16.2, 4, 26.2, glassM); ghr.position.set(0, 5, 0); gh.add(ghr); for (let z = -13; z <= 13; z += 2.6) { gh.add(box(16.2, 0.12, 0.12, M({ color: 0xffffff }), 0, 5, z)); gh.add(box(0.12, 5, 0.12, M({ color: 0xffffff }), 8, 2.5, z)); gh.add(box(0.12, 5, 0.12, M({ color: 0xffffff }), -8, 2.5, z)); }
    for (let i = 0; i < 18; i++) { const p = sphere(0.9 + r() * 0.7, M({ color: [0x2a9a4a, 0x5ac83a, 0x1f8a6a][i % 3] }), -6 + (i % 6) * 2.4, 1.0, -10 + Math.floor(i / 6) * 9, 10); gh.add(p); }
    const hall = facadeBox2(28, 10, 16); hall.position.set(0, 5, -32); sch.add(hall); const hr = gable(16.6, 6, 28.6, slateM); hr.rotation.y = Math.PI / 2; hr.position.set(0, 10, -32); sch.add(hr);
    // Wiese unter allem (wird sichtbar, wenn die Schule weg ist): Gänseblümchen + Löwenzahn
    const fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 6, 4), M({ color: 0xffffff, roughness: 0.8 }), 900), fy = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 6, 4), M({ color: 0xffd23f, roughness: 0.8 }), 500);
    const fm4 = new THREE.Matrix4(); for (let i = 0; i < 900; i++) { fm4.makeTranslation((r() - 0.5) * 110, 0.06, -45 + r() * 78); fl.setMatrixAt(i, fm4); } for (let i = 0; i < 500; i++) { fm4.makeTranslation((r() - 0.5) * 110, 0.07, -45 + r() * 78); fy.setMatrixAt(i, fm4); }
    const meadow = new THREE.Group(); meadow.add(fl, fy); add(meadow); R0.meadow = meadow;
  }
  // Hecke vorn mit Tor
  for (let x = -60; x <= 60; x += 4) { if (Math.abs(x) < 5) continue; add(box(3.8, 1.4, 0.9, M({ map: T.leaves(0x2f8a2e), roughness: 0.9 }), x, 0.7, 32)); }
  [-1, 1].forEach(s => { add(box(1.0, 4.0, 1.0, sandM2, s * 3.2, 2.0, 32)); add(sphere(0.5, starM, s * 3.2, 4.4, 32, 10)); });
  // ---------- Stadt: Häuserblocks dicht an den Straßen ----------
  const WALLS = ['#f4e6c8', '#e8c8d8', '#cfe0f0', '#f0d8a8', '#d8ecd0', '#f4d0b8', '#e0d4f0', '#f8eed8', '#c8e4e0'];
  const facMats = WALLS.map((c, i) => M({ map: facadeTex(c, '#fafafa', i % 2 ? '#6a92b8' : '#7aa0c0', 10 + i), roughness: 0.85 }));
  const brickM = M({ map: T.bricks(0x9a4a3a, 1, 2) });
  const brickFac = M({ map: facadeTex('#a85a40', '#f0ece4', '#6a92b8', 33), roughness: 0.9 });
  const shopFac = M({ map: facadeTex('#ece8e0', '#ffffff', '#6a92b8', 40, true), roughness: 0.6 });
  const roofs = [M({ color: 0x7a7c80, roughness: 0.9 }), M({ color: 0x8a5a48, roughness: 0.9 }), M({ color: 0x6a6c70, roughness: 0.9 })];
  const gRoofs = [M({ map: T.roof(0xb24a34, 3, 2) }), M({ map: T.roof(0x5a4a7a, 3, 2) }), M({ map: T.roof(0x8a5a3a, 3, 2) }), M({ map: T.roof(0x3a6a7a, 3, 2) })];
  const awnCols = [0xe8322a, 0x1f8ad8, 0x2a9a4a, 0xf4a21a, 0x7a4fd0];
  const SHOPS = ['BÄCKEREI', 'EIS', 'KIOSK', 'BUCHLADEN', 'PIZZA', 'APOTHEKE', 'BLUMEN', 'CAFÉ'];
  // Gebäudereihe entlang einer Blockkante: von a nach b (Gebäudefront zeigt nach außen = Richtung Straße)
  function row(x0, z0, x1, z1, outRy, depth = 12, minF = 3, maxF = 6, shops = true) { const L = Math.hypot(x1 - x0, z1 - z0); let s = 0;
    while (s < L - 4) { const w = Math.min(L - s, 9 + Math.floor(r() * 6)); const f = minF + Math.floor(r() * (maxF - minF + 1)); const h = f * 3.2; const t = (s + w / 2) / L;
      const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = outRy; add(g);
      const fac = r() < 0.15 ? brickFac : facMats[Math.floor(r() * facMats.length)]; const b = facadeBox(w - 0.1, h, depth, fac, roofs[Math.floor(r() * 3)], 3, 3.2); b.position.set(0, h / 2, -depth / 2); g.add(b);
      g.add(box(w + 0.2, 0.4, 0.5, mats.trim, 0, h + 0.2, 0.0)); if (Math.hypot(x, z) < 230) { const gr = gable(w + 0.4, Math.min(7, w * 0.55), depth + 0.6, gRoofs[Math.floor(r() * 4)]); gr.position.set(0, h, -depth / 2); g.add(gr); if (r() < 0.5) { const ch = box(0.8, 2.2, 0.8, brickM, w * 0.25, h + 2.6, -depth * 0.6); g.add(ch); } }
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
  // Bäume entlang der Straßen + Laternen + Autos
  const carCols = [0xd8222a, 0xf4f4f4, 0x1f4a8a, 0x9aa0a8, 0x2a2a2e, 0xf4c21a, 0x2a8a5a];
  function car(x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; add(g); const cm = M({ color: carCols[Math.floor(r() * carCols.length)], roughness: 0.3, metalness: 0.4 });
    g.add(box(1.8, 0.7, 4.2, cm, 0, 0.65, 0, 0.12)); g.add(box(1.6, 0.6, 2.2, cm, 0, 1.25, -0.2, 0.12)); g.add(box(1.62, 0.45, 2.0, M({ color: 0x2a3440, roughness: 0.1, metalness: 0.5 }), 0, 1.25, -0.2));
    [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]].forEach(([a, b]) => { const w = cyl(0.33, 0.33, 0.25, mats.black, a, 0.33, b, 14); w.rotation.z = Math.PI / 2; g.add(w); }); }
  ZS.forEach(z => { for (let x = -250; x < 250; x += 11 + r() * 8) { if (XS.some(c => Math.abs(x - c) < 9)) continue; if (Math.abs(z - 40) < 1 && Math.abs(x) < 9) continue;
    tree(x, z + 7.5 * (r() < 0.5 ? 1 : -1), 0.7 + r() * 0.3); if (r() < 0.45) car(x + 3, z + (r() < 0.5 ? 3.2 : -3.2), Math.PI / 2 + (r() < 0.5 ? 0 : Math.PI)); } });
  XS.forEach(x => { for (let z = -170; z < 250; z += 13 + r() * 8) { if (ZS.some(c => Math.abs(z - c) < 9)) continue; if (r() < 0.5) car(x + (r() < 0.5 ? 3.2 : -3.2), z, r() < 0.5 ? 0 : Math.PI); } });
  for (let x = -60; x <= 60; x += 15) { if (Math.abs(x) < 8) continue; add(cyl(0.08, 0.1, 5.5, mats.steel, x, 2.75, 34.5, 8)); add(box(0.5, 0.15, 1.2, mats.steel, x, 5.5, 35.0)); }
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


  // ---------- Fenster an der Fassade, aus dem ich rausfliege (Flügel offen, warmes Innenlicht) ----------
  { const wg = new THREE.Group(); wg.position.set(WIN[0], WIN[1], 0); sch.add(wg); R0.win = wg;
    wg.add(box(2.8, 0.25, 1.4, sandM2, 0, -2.45, 0.7)); wg.add(box(2.8, 1.0, 0.3, sandM2, 0, -1.9, 1.25)); [-1, 1].forEach(s => wg.add(box(0.4, 4.35, 1.4, sandM2, s * 1.2, -0.27, 0.7)));
    wg.add(box(3.0, 0.3, 1.6, sandM, 0, 1.95, 0.75)); const er = gable(3.2, 1.5, 1.8, slateC); er.position.set(0, 2.1, 0.75); wg.add(er); wg.add(box(2.9, 0.12, 0.08, mats.gold, 0, -1.35, 1.42));
    [[2.8, 1.4, -2.75], [2.2, 1.05, -3.05], [1.5, 0.7, -3.35], [0.8, 0.4, -3.65]].forEach(([bw, bd, by]) => wg.add(box(bw, 0.3, bd, sandM2, 0, by, bd / 2))); wg.add(sphere(0.25, mats.gold, 0, -3.85, 0.25, 12));
    const back = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 4.2), M({ color: 0xffc888, emissive: 0xff9a40, emissiveIntensity: 0.55 })); back.position.set(0, -0.3, 0.04); wg.add(back);
    [-1, 1].forEach(s => { const fl = new THREE.Group(); fl.position.set(s * 1.4, 0.05, 1.42); fl.rotation.y = s * 1.7; wg.add(fl); fl.add(box(0.95, 2.7, 0.08, M({ color: 0x5a2ab8 }), s * 0.48, 0, 0)); fl.add(box(0.7, 0.08, 0.1, mats.gold, s * 0.48, 0.6, 0.03)); fl.add(box(0.7, 0.08, 0.1, mats.gold, s * 0.48, -0.6, 0.03)); }); }
  // ---------- Klassenzimmer (Zauber-Klasse: Steinwände, Holzbalken, Buntglasfenster, schwebende Kerzen, Bücherregale) ----------
  const cls = new THREE.Group(); cls.position.set(...CLASS); add(cls);
  const candles = [];
  { const wallM = M({ map: stoneTex(12), roughness: 0.9 }); wallM.map.repeat.set(3, 1.2); const floorM = M({ map: T.planks(0x9a6a42, 3, 3, 7), roughness: 0.7 }), beamM = M({ map: T.planks(0x5a3a22, 1, 4, 2) });
    cls.add(boxUV(15, 0.2, 12, floorM, 0, -0.06, 0, 3)); cls.add(boxUV(15, 0.2, 12, M({ map: T.plaster(0xe8dcc8, 3) }), 0, 4.4, 0, 3));
    cls.add(boxUV(15, 4.6, 0.3, wallM, 0, 2.2, -6, 3)); cls.add(boxUV(15, 4.6, 0.3, wallM, 0, 2.2, 6, 3)); cls.add(boxUV(0.3, 4.6, 12, wallM, -7.5, 2.2, 0, 3)); cls.add(boxUV(0.3, 4.6, 12, wallM, 7.5, 2.2, 0, 3));
    for (let x = -6; x <= 6; x += 3) cls.add(box(0.35, 0.35, 12, beamM, x, 4.15, 0));
    // Buntglasfenster links (Spitzbogen, leuchtend) + Lichtstrahlen
    [-3.6, 0, 3.6].forEach(z => { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 3.0), new THREE.MeshStandardMaterial({ map: facWinM.map, emissive: 0xffffff, emissiveMap: facWinM.map, emissiveIntensity: 1.0, roughness: 0.4 })); w.rotation.y = Math.PI / 2; w.position.set(-7.33, 2.4, z); cls.add(w);
      const ray = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.4), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (x, ww, hh) => { const g = x.createLinearGradient(0, 0, ww, 0); g.addColorStop(0, 'rgba(255,230,180,0.35)'); g.addColorStop(1, 'rgba(255,230,180,0)'); x.fillStyle = g; x.fillRect(0, 0, ww, hh); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      ray.position.set(-5.3, 1.9, z + 0.3); ray.rotation.set(0, 0.25, -0.5); cls.add(ray); });
    // Tafel: Mathearbeit
    const bt = canvasTex(2048, 820, (x, w, h) => { x.fillStyle = '#24402f'; x.fillRect(0, 0, w, h); const r2 = rng(4); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(255,255,255,${r2() * 0.04})`; x.fillRect(r2() * w, r2() * h, 30, 6); }
      x.fillStyle = '#ffffff'; x.font = 'bold 170px Poppins'; x.fillText('MATHEARBEIT', 80, 200); x.fillStyle = '#ffd23f'; x.font = 'bold 100px Poppins'; x.fillText('Herr Knurz', 90, 340);
      x.fillStyle = '#ffffff'; x.font = 'bold 90px Poppins'; x.fillText('7 × 🐸 + 3 = ?', 90, 520); x.fillText('√ Drachenei = ?', 90, 680); x.fillStyle = '#ff9ad0'; x.fillText('Zaubern', 1380, 520); x.fillText('VERBOTEN!', 1300, 640); x.strokeStyle = '#ff9ad0'; x.lineWidth = 10; x.strokeRect(1260, 420, 650, 290); });
    cls.add(box(7.6, 3.0, 0.1, M({ color: 0x4a2a18 }), -0.3, 2.2, -5.82)); const brd = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.8), M({ map: bt, roughness: 0.9 })); brd.position.set(-0.3, 2.2, -5.76); cls.add(brd);
    // Regale hinten mit Büchern, Zaubertränken (leuchtend), Globus, Eule
    const shelfM = M({ map: T.planks(0x6a4228, 1, 1, 3) }); [-4.5, 4.5].forEach(x => { cls.add(box(4.2, 3.4, 0.5, shelfM, x, 1.7, 5.6)); for (let s = 0; s < 4; s++) { cls.add(box(4.0, 0.06, 0.45, shelfM, x, 0.4 + s * 0.85, 5.5)); for (let b = 0; b < 12; b++) { const hh = 0.45 + r() * 0.25; const bk = box(0.22, hh, 0.32, M({ color: [0xd8222a, 0x1f6ad8, 0x2a9a4a, 0xffb81e, 0x7a3fd0, 0xff5aa8][Math.floor(r() * 6)] }), x - 1.8 + b * 0.32, 0.43 + s * 0.85 + hh / 2, 5.45); cls.add(bk); } } });
    [-1.2, 0, 1.2].forEach((x, i) => { const pc = [0xff4aa8, 0x3af0d0, 0xb07aff][i]; cls.add(box(1.2, 0.08, 0.4, shelfM, x, 1.6, 5.7)); const pt = sphere(0.18, M({ color: pc, emissive: pc, emissiveIntensity: 0.9, roughness: 0.1 }), x, 1.84, 5.7, 12); cls.add(pt); cls.add(cyl(0.05, 0.06, 0.18, M({ color: 0xcce8ff, roughness: 0.1, transparent: true, opacity: 0.7 }), x, 2.05, 5.7, 8)); });
    // Lehrerpult vorn links, Zauberbuch, Tür rechts vorn
    cls.add(boxUV(2.0, 0.9, 0.9, M({ map: T.planks(0x5a3218, 1, 1, 3) }), -4.6, 0.45, -4.4, 1));
    const doorG = new THREE.Group(); doorG.position.set(7.33, 0, -3.6); cls.add(doorG); doorG.add(box(0.12, 2.8, 1.5, M({ map: T.planks(0x6a3a1e, 1, 1, 4) }), 0, 1.4, 0)); doorG.add(mesh(new THREE.TorusGeometry(0.75, 0.12, 8, 16, Math.PI), M({ color: 0x4a2a18 }), 0, 2.8, 0));
    R0.doorG = doorG;
    // Pulte (dunkles Holz) mit Stühlen
    const deskM = M({ map: T.planks(0x8a5a32, 1, 1, 9) }), chairM = M({ color: 0x7a3fd0, roughness: 0.6 });
    DESKS.forEach(([x, z]) => { const d = new THREE.Group(); d.position.set(x, 0, z); cls.add(d); d.add(boxUV(1.8, 0.07, 0.72, deskM, 0, 0.76, 0, 1)); d.add(box(1.7, 0.55, 0.06, deskM, 0, 0.47, -0.32)); [[-0.85, 0], [0.85, 0]].forEach(([a]) => d.add(box(0.08, 0.76, 0.68, deskM, a, 0.38, 0)));
      [-0.42, 0.42].forEach(sx => { const c = new THREE.Group(); c.position.set(sx, 0, 0.62); d.add(c); c.add(box(0.46, 0.05, 0.44, chairM, 0, 0.45, 0, 0.02)); c.add(box(0.46, 0.42, 0.04, chairM, 0, 0.72, 0.22, 0.02)); [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].forEach(([a, b]) => c.add(box(0.03, 0.45, 0.03, mats.steel, a, 0.225, b))); }); });
    // schwebende Kerzen (warmes Hauptlicht)
    for (let i = 0; i < 16; i++) { const x = -6 + (i % 4) * 4, z = -4 + Math.floor(i / 4) * 2.8; const cg = new THREE.Group(); cg.position.set(x + (r() - 0.5), 3.3 + r() * 0.4, z + (r() - 0.5)); cls.add(cg); cg.add(cyl(0.06, 0.06, 0.35, M({ color: 0xfff4dc, roughness: 0.6 }), 0, 0, 0, 8)); cg.add(sphere(0.06, M({ color: 0xffe0a0, emissive: 0xffa030, emissiveIntensity: 3 }), 0, 0.23, 0, 8)); const sp = new THREE.Sprite(glowM('255,240,200', '255,160,40')); sp.scale.set(0.6, 0.6, 1); sp.position.y = 0.24; cg.add(sp); candles.push(cg); }
    [[-3, -2], [3, -2], [-3, 3], [3, 3]].forEach(([x, z]) => { const l = new THREE.PointLight(0xffc890, 9, 12, 1.3); l.position.set(x, 3.4, z); cls.add(l); });
  }

  // ---------- Fundbüro im Keller (Gewölbe, Laterne, Berg aus Hausaufgaben) ----------
  const cel = new THREE.Group(); cel.position.set(...CELLAR); add(cel);
  { const vM = M({ map: stoneTex(21), roughness: 0.95 }); vM.map.repeat.set(3, 1.4); vM.color.set(0xb8b0c8);
    cel.add(boxUV(16, 0.2, 13, M({ map: T.stone(0x7a7470, 2) }), 0, -0.06, 0, 3)); cel.add(boxUV(16, 5, 0.3, vM, 0, 2.4, -6.5, 3)); cel.add(boxUV(0.3, 5, 13, vM, -8, 2.4, 0, 3)); cel.add(boxUV(0.3, 5, 13, vM, 8, 2.4, 0, 3)); cel.add(boxUV(16, 5, 0.3, vM, 0, 2.4, 6.5, 3));
    cel.add(boxUV(16, 0.3, 13, vM, 0, 4.9, 0, 3)); [-4.5, 4.5].forEach(z => cel.add(box(16, 0.45, 0.45, M({ map: T.planks(0x4a2a18, 4, 1, 2) }), 0, 4.55, z)));
    // Schild FUNDBÜRO
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.2), M({ map: label('FUNDBÜRO', { bg: '#6a3a1e', color: '#ffd23f', size: 170, w: 1024, h: 280 }) })); sg.position.set(0, 3.7, -6.3); cel.add(sg); cel.add(box(4.6, 1.4, 0.08, M({ color: 0x3a2010 }), 0, 3.7, -6.36));
    // Regale mit verlorenen Sachen (Hüte, Besen, Bücher, Kessel)
    const shM = M({ map: T.planks(0x5a3a22, 1, 1, 5) }); [-6.8, 6.8].forEach(x => { cel.add(box(0.6, 3.2, 9, shM, x, 1.6, 0)); for (let s = 0; s < 3; s++) { cel.add(box(0.7, 0.06, 9, shM, x, 0.5 + s * 1.1, 0)); for (let k = 0; k < 7; k++) { const z = -3.8 + k * 1.25; const kind = (k + s) % 3;
      if (kind === 0) { const h = mesh(new THREE.ConeGeometry(0.25, 0.6, 12), M({ color: [0x5a2ab8, 0x2a6ad8, 0x2a9a4a][s] }), x, 0.85 + s * 1.1, z); cel.add(h); } else if (kind === 1) cel.add(sphere(0.25, M({ color: 0x2a2a2a, metalness: 0.5, roughness: 0.4 }), x, 0.78 + s * 1.1, z, 12)); else cel.add(box(0.3, 0.45, 0.6, M({ color: [0xd8222a, 0xffb81e, 0x1fb8a8][s] }), x, 0.78 + s * 1.1, z)); } } });
    // Laterne (warm) + kaltes Gewölbe-Licht
    [[-4.2, 2.6], [4.4, -3.4]].forEach(([lx, lz]) => { cel.add(cyl(0.02, 0.02, 1.0, mats.steel, lx, 4.3, lz, 6)); const lan = box(0.35, 0.5, 0.35, M({ color: 0xffd890, emissive: 0xffa030, emissiveIntensity: 1.0 }), lx, 3.6, lz); cel.add(lan);
    const ll = new THREE.PointLight(0xffb060, 9, 12, 1.4); ll.position.set(lx, 3.3, lz); cel.add(ll); const lg = new THREE.Sprite(glowM('255,230,180', '255,150,40')); lg.scale.set(1.0, 1.0, 1); lg.position.set(lx, 3.6, lz); cel.add(lg); }); const cool = new THREE.PointLight(0x8aa8ff, 6, 14, 1.2); cool.position.set(0, 4.2, 4); cel.add(cool);
  }
  // Berg aus Hausaufgaben (Blätter + Hefte), Mitte des Fundbüros
  const paperT = canvasTex(128, 180, (x, w, h) => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8aa8d8'; x.lineWidth = 2; for (let y = 24; y < h; y += 14) { x.beginPath(); x.moveTo(8, y); x.lineTo(w - 8, y); x.stroke(); } x.strokeStyle = '#3a3a6a'; x.lineWidth = 2; for (let y = 22; y < h - 20; y += 14) { x.beginPath(); x.moveTo(12, y); for (let k = 12; k < w - 20; k += 8) x.lineTo(k, y - 3 * Math.sin(k + y)); x.stroke(); } });
  const pile = new THREE.Group(); pile.position.set(CELLAR[0], 0, CELLAR[2] - 0.5); add(pile);
  { const NP = 700; const pm = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.3, 0.42), M({ map: paperT, roughness: 0.9, side: THREE.DoubleSide }), NP); const q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s1 = new THREE.Vector3(1, 1, 1), m4 = new THREE.Matrix4();
    for (let i = 0; i < NP; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 3.4; const hgt = Math.max(0.03, 2.3 * (1 - d / 3.5)) * (0.85 + r() * 0.15); p.set(Math.cos(a) * d, hgt * r() * 0.4 + hgt * 0.6, Math.sin(a) * d); e.set(-Math.PI / 2 + (r() - 0.5) * 1.2, r() * 6, (r() - 0.5) * 1.2); q.setFromEuler(e); m4.compose(p, q, s1); pm.setMatrixAt(i, m4); }
    pile.add(pm); const inner = mesh(new THREE.ConeGeometry(3.3, 2.3, 24), M({ color: 0xf4efe0, roughness: 0.95 }), 0, 1.1, 0); pile.add(inner);
    for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, d = 0.5 + r() * 2.8; const hb = box(0.3, 0.04, 0.42, M({ color: [0xd8222a, 0x1f6ad8, 0x2a9a4a, 0xffb81e, 0x7a3fd0][i % 5] }), Math.cos(a) * d, Math.max(0.05, 2.2 * (1 - d / 3.5)) + 0.04, Math.sin(a) * d); hb.rotation.set((r() - 0.5) * 0.6, r() * 6, (r() - 0.5) * 0.6); pile.add(hb); } }
  // korrigierte Stapel neben dem Berg (rote Haken)
  const doneT = canvasTex(128, 180, (x, w, h) => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a3a6a'; x.lineWidth = 2; for (let y = 22; y < h - 20; y += 14) { x.beginPath(); x.moveTo(12, y); for (let k = 12; k < w - 20; k += 8) x.lineTo(k, y - 3 * Math.sin(k + y)); x.stroke(); } x.strokeStyle = '#e8222a'; x.lineWidth = 8; x.beginPath(); x.moveTo(30, 90); x.lineTo(56, 120); x.lineTo(100, 50); x.stroke(); });

  // ---------- Requisiten ----------
  const R = R0; const props = [];
  const P = (o) => { add(o); props.push(o); return o; };
  // Zauberstab mit Klebeband (zeigt entlang -y = Armrichtung), Spitze leuchtet
  function wand(taped = true) { const g = new THREE.Group(); const wm = M({ color: 0x5a3218, roughness: 0.6 }); const st = cyl(0.012, 0.018, 0.42, wm, 0, -0.21, 0, 8); g.add(st);
    if (taped) [-0.14, -0.24].forEach(y => g.add(cyl(0.024, 0.024, 0.05, M({ color: 0xd8d8d0, roughness: 0.35 }), 0, y, 0, 10)));
    const tip = sphere(0.022, M({ color: 0xffffff, emissive: 0xfff0a0, emissiveIntensity: 2 }), 0, -0.43, 0, 8); g.add(tip); g.userData.tip = tip; const gl = new THREE.Sprite(glowM('255,255,255', '255,220,120')); gl.scale.set(0.25, 0.25, 1); gl.position.y = -0.43; g.add(gl); g.userData.glow = gl; return P(g); }
  R.wandMe = wand(true); R.wandMika = wand(false); R.wandDir = wand(false);
  // zerbrochener Stab (zweites Stück baumelt am Klebeband)
  R.wandBroken = (() => { const g = new THREE.Group(); const wm = M({ color: 0x5a3218, roughness: 0.6 }); g.add(cyl(0.014, 0.018, 0.2, wm, 0, -0.1, 0, 8)); g.add(cyl(0.024, 0.024, 0.05, M({ color: 0xd8d8d0 }), 0, -0.19, 0, 10)); const tip = new THREE.Group(); tip.position.y = -0.2; tip.rotation.x = 1.3; g.add(tip); tip.add(cyl(0.012, 0.014, 0.22, wm, 0, -0.11, 0, 8)); return P(g); })();
  // Besen
  R.broom = (() => { const g = new THREE.Group(); g.add(cyl(0.035, 0.035, 2.0, M({ color: 0x8a5a32 }), 0, 0, 0, 8)); const br = mesh(new THREE.ConeGeometry(0.28, 0.7, 14, 1, true), M({ color: 0xd8b060, roughness: 1, side: THREE.DoubleSide }), 0, -1.2, 0); br.rotation.x = Math.PI; g.add(br); g.add(cyl(0.06, 0.06, 0.12, M({ color: 0xd8222a }), 0, -0.88, 0, 10)); g.children[0].rotation.set(0, 0, 0); return P(g); })();
  // Heft: voll (Hausaufgaben) oder leer
  const heftT = (full) => canvasTex(512, 360, (x, w, h) => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8e0d0'; x.fillRect(w / 2 - 4, 0, 8, h); x.strokeStyle = '#a8c0e8'; x.lineWidth = 2; for (let y = 40; y < h; y += 24) { x.beginPath(); x.moveTo(10, y); x.lineTo(w - 10, y); x.stroke(); }
    if (full) { x.strokeStyle = '#2a2a7a'; x.lineWidth = 3; for (let y = 38; y < h - 20; y += 24) [[20, w / 2 - 20], [w / 2 + 20, w - 20]].forEach(([a, b]) => { x.beginPath(); x.moveTo(a, y); for (let k = a; k < b; k += 7) x.lineTo(k, y - 6 * Math.abs(Math.sin(k * 0.7 + y))); x.stroke(); }); x.fillStyle = '#2a2a7a'; x.font = 'bold 34px Poppins'; x.fillText('Hausaufgabe', 24, 28); }
    else { x.fillStyle = '#c8c0b0'; x.font = 'bold 30px Poppins'; x.fillText('Hausaufgabe', 24, 28); } });
  const heftFull = heftT(true), heftEmpty = heftT(false);
  function heft(cover = 0x1f6ad8) { const g = new THREE.Group(); g.add(box(0.44, 0.012, 0.31, M({ color: cover }), 0, 0, 0)); const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.29), M({ map: heftFull, roughness: 0.9 })); pg.rotation.x = -Math.PI / 2; pg.position.y = 0.008; g.add(pg); g.userData.pg = pg; g.userData.set = (f) => pg.material.map = f ? heftFull : heftEmpty; return P(g); }
  R.heftMe = heft(0xffc81a); R.heftMika = heft(0x1fb8a8); R.heftKnurz = heft(0xffc81a);
  // Mathearbeit-Blätter (auf jedem Pult) + 2 Stapel (Frau Eisenberg)
  const testT = canvasTex(256, 360, (x, w, h) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8222a'; x.font = 'bold 34px Poppins'; x.textAlign = 'center'; x.fillText('MATHEARBEIT', w / 2, 46); x.fillStyle = '#334'; x.font = 'bold 28px Poppins'; ['1) 7 × 8 = ___', '2) 144 : 12 = ___', '3) 3² + 4² = ___', '4) ½ von 90 = ___'].forEach((s, i) => { x.textAlign = 'left'; x.fillText(s, 22, 110 + i * 60); }); });
  const testM = M({ map: testT, roughness: 0.9, side: THREE.DoubleSide });
  R.tests = DESKS.map(() => { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.42), testM); t.rotation.x = -Math.PI / 2; return P(t); });
  R.testBig = P(new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.297), testM));
  R.stacks = [0, 1].map(() => { const g = new THREE.Group(); for (let i = 0; i < 14; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.42), [testM, testM, testM, testM, testM, testM]); t.position.y = i * 0.013; t.rotation.y = (i % 3 - 1) * 0.04; g.add(t); } return P(g); });
  R.redPen = P(cyl(0.012, 0.012, 0.16, M({ color: 0xe8222a }), 0, 0, 0, 8));
  R.doneSheet = P(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.42), M({ map: doneT, side: THREE.DoubleSide })));
  // Zauber-Effekte: Strahl, Blitz (Sprite), Puff-Wolke, Funken
  R.beam = P(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })));
  R.beam2 = P(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xc08aff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })));
  R.flash = P(new THREE.Sprite(glowM('255,255,255', '200,140,255'))); R.flash2 = P(new THREE.Sprite(glowM('255,255,240', '255,220,120')));
  R.setBeam = (a, b, w = 1) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const L = A.distanceTo(B); [R.beam, R.beam2].forEach((m, i) => { m.visible = true; m.position.copy(A).add(B).multiplyScalar(0.5); m.scale.set(w, L, w); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); }); };
  R.setFlash = (p, s = 2, sp = R.flash) => { sp.visible = true; sp.position.set(...p); sp.scale.set(s, s, 1); };
  const poofM = M({ color: 0xd8b8ff, emissive: 0x9a6aff, emissiveIntensity: 0.6, roughness: 1, transparent: true, opacity: 0.9, depthWrite: false });
  R.poof = (() => { const g = new THREE.Group(); for (let i = 0; i < 16; i++) { const s = sphere(0.35 + r() * 0.3, poofM, (r() - 0.5) * 1.2, (r() - 0.2) * 1.4, (r() - 0.5) * 1.2, 12); s.castShadow = false; s.userData.d = s.position.clone(); g.add(s); } return P(g); })();
  R.setPoof = (p, k, size = 1) => { const g = R.poof; g.visible = k < 1; g.position.set(...p); const e = 1 - Math.pow(1 - Math.min(1, k), 2); g.children.forEach((s, i) => { s.position.copy(s.userData.d).multiplyScalar(0.4 + e * 1.4); s.scale.setScalar((0.3 + e * 1.2) * size); }); poofM.opacity = 0.95 * (1 - Math.max(0, (k - 0.55) / 0.45)); };
  const NS = 240; const sparks = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.035), new THREE.MeshBasicMaterial({ color: 0xfff6c0 }), NS); sparks.frustumCulled = false; add(sparks); const ssd = Array.from({ length: NS }, () => [r(), r(), r(), r()]);
  const sm4 = new THREE.Matrix4(), sq = new THREE.Quaternion(), sv = new THREE.Vector3(), ss = new THREE.Vector3();
  R.setSparks = (c, t, rad = 1, n = NS, sz = 1, col = 0xfff6c0) => { sparks.visible = true; sparks.material.color.set(col); sparks.count = n; for (let i = 0; i < n; i++) { const [a, b, d, e] = ssd[i]; const ang = a * 6.28 + t * (0.6 + b), rr = rad * (0.3 + d * 0.7); sv.set(c[0] + Math.cos(ang) * rr, c[1] + (((e + t * 0.25 * (0.5 + b)) % 1) - 0.5) * rad * 1.6, c[2] + Math.sin(ang) * rr); const pulse = sz * (0.6 + 0.6 * Math.abs(Math.sin(t * 6 + i))); ss.setScalar(pulse); sq.setFromAxisAngle(sv.clone().normalize(), t * 3 + i); sm4.compose(sv, sq, ss); sparks.setMatrixAt(i, sm4); } sparks.instanceMatrix.needsUpdate = true; };

  // ---------- Figuren ----------
  const ich = avatar(CAST.ich, KID), mika = avatar(CAST.mika, KID), knurz = avatar(CAST.knurz, 1.05), eisen = avatar(CAST.eisen, 1.08), dir = avatar(CAST.dir, 1.12);
  const kids = KIDS.map(k => avatar(k, KID));
  const all = [ich, mika, knurz, eisen, dir, ...kids]; all.forEach(a => scene.add(a));
  Object.assign(R, { world, sch, cls, cel, pile, candles, ich, mika, knurz, eisen, dir, kids, all, mats, sparks });
  function reset() {
    sch.visible = true; sch.scale.set(1, 1, 1); sch.position.set(0, 0, 0); R.meadow.visible = true; sparks.visible = false;
    props.forEach(p => { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.scale.setScalar(1); });
    [R.heftMe, R.heftMika, R.heftKnurz].forEach(h => h.userData.set(true));
    all.forEach(a => { a.visible = false; a.rotation.order = 'YXZ'; a.rotation.set(0, 0, 0); a.position.set(0, -100, 0); a.scale.setScalar(a.userData.sc); a.userData.torso.rotation.set(0, 0, 0); a.userData.head.rotation.set(0, 0, 0); a.userData.legs.forEach(l => l.rotation.set(0, 0, 0)); a.userData.arms.forEach(l => l.rotation.set(0, 0, 0)); pose(a, {}); a.userData.hip.position.y = 2 * S; a.userData.setMouthOpen(false); a.userData.setFace(a === knurz || a === eisen || a === dir ? 'grim' : 'smile'); });
  }
  reset();
  return { R, reset };
}
