// Welt „Tierschule Pfotenhof“ (Folge 14, B2 Krimi zum Mitraten) – komplett neu entworfen (BAUKASTEN 5b):
// Holz-Schulhaus mit moosgrünem Dach, durch das ein RIESENBAUM wächst (Nest-Klassenzimmer in der Krone, Hängebrücken), Türen in drei Größen
// (Maus, normal, Giraffe), Maulwurfshügel und Ententeich im Hof, Holztor mit Schild. Ringsum die Stadt.
// Innen: Pokalhalle (Streifentapete Petrol/Gold, Vitrine im Spot, Spinde), Mensa (Pudding-Berg, Loch im Boden), Gegenüberstellung (Krimi-Wand).
export const S = 0.36, KID = 0.85;
export const CHURCH = [-105, 0, 145];
export const SPIRE_TOP = 58;
export const HALL = [400, 0, 0], MENSA = [400, 0, -120], LINE = [400, 0, -240];
export const CAMO = [1.9, -5.62];   // Cleos Platz an der Tapete (Hallen-Koordinaten, Rückwand), rechts neben der Vitrine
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

// Fell-/Federn-/Schuppen-Textur
function furTex(color, seed = 1, kind = 'fur') { return canvasTex(256, 256, (x, w, h) => { const r = rng(seed); const c = new THREE.Color(color); x.fillStyle = hex(c); x.fillRect(0, 0, w, h);
  if (kind === 'scale') { for (let j = 0; j < 18; j++) for (let i = 0; i < 18; i++) { const k = 0.85 + r() * 0.3; x.fillStyle = hex(c.clone().multiplyScalar(k)); x.beginPath(); x.arc(i * 15 + (j % 2) * 7, j * 15, 7, 0, 7); x.fill(); } return; }
  for (let i = 0; i < 2600; i++) { const k = 0.75 + r() * 0.5; x.strokeStyle = hex(c.clone().multiplyScalar(k)); x.globalAlpha = 0.5; x.lineWidth = 1.5; const px = r() * w, py = r() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 4, py + 5 + r() * 6); x.stroke(); } x.globalAlpha = 1; }); }
// Streifentapete der Pokalhalle (Petrol/Gold, feine Ranken) – auch Cleos Tarnung
const WALLPAPER = (rep = [1, 1]) => canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#167a70'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { x.fillStyle = '#d8b450'; x.fillRect(i * 64 + 22, 0, 20, h); x.fillStyle = '#0f5e56'; x.fillRect(i * 64 + 4, 0, 4, h); }
  x.strokeStyle = 'rgba(255,230,150,0.35)'; x.lineWidth = 2; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(i * 64 + 52, j * 64 + 30, 7, 0, 5); x.stroke(); } }, rep);

// ---------- Besetzung: Tiere mit Streetwear ----------
export const CAST = {
  ich:   { skinTex: furTex(0x8e8e98, 1), face: 'smile+coon', ears: { t: 'round', c: 0x6e6e78, in: 0x2a2a30 }, tail: { t: 'ring', c: 0x8e8e98, c2: 0x2a2a30 }, top: { type: 'hoodie', color: 0xff8a12, zip: true }, bottom: { type: 'cargo', color: 0x22222a }, shoes: { color: 0xffffff, sole: 0xff6a12 }, bag: { color: 0x1a1a22, strap: 0xff6a12 } },
  hugo:  { skinTex: furTex(0x9a7a5a, 2), face: 'smile+sloth', claws: 0xf0e4c8, tuft: 0x6a4a30, top: { type: 'hoodie', color: 0x4ad8b8, print: 'moon', printColor: 0xffffff }, bottom: { type: 'jogger', color: 0x3a3a4a, stripe: 0x4ad8b8 }, shoes: { color: 0x2a2a2a, sole: 0x4ad8b8 } },
  elsa:  { skinTex: furTex(0x2c3040, 3), face: 'smile+magpie', beak: 0x4a4a58, tailFeather: 0x1a2a6a, chains: true, shadesUp: 0xffc81e, top: { type: 'jacket', color: 0x15151a, kind: 'cotton', inner: 0xffffff }, bottom: { type: 'jogger', color: 0xf4f4f4, stripe: 0x1a1a1a }, shoes: { color: 0xffffff, sole: 0xffc81e }, belly: 0xffffff },
  moritz:{ skinTex: furTex(0x6e5e72, 4), face: 'smile+mole', ears: { t: 'tiny', c: 0x6e5e72 }, helmet: 0xffc81e, shades: 0x111111, paws: 0xff8aa8, top: { type: 'jacket', color: 0x2a5ad0, kind: 'cotton', inner: 0xff8a1a }, bottom: { type: 'cargo', color: 0x5a4a34 }, shoes: { color: 0x6a4a2a, sole: 0x2a1a10, boots: true } },
  cleo:  { skinTex: furTex(0x5ac83a, 5, 'scale'), face: 'smile', crest: 0x3a9a2a, tail: { t: 'curl', c: 0x5ac83a }, sash: 0xd8222a, top: { type: 'shirt', color: 0xffffff, tie: 0xd8222a }, bottom: { type: 'skirt', color: 0x2a3a7a }, shoes: { color: 0xd8222a, sole: 0xffffff, tights: 0x5ac83a } },
  uhl:   { skinTex: furTex(0x8a5a32, 6), face: 'grim+owl', ears: { t: 'tuft', c: 0x6a4222 }, beak: 0xffb020, glasses: 0xd8a020, top: { type: 'coat', color: 0x6a2a6a }, bottom: { type: 'skirt', color: 0x3a1a3a }, shoes: { color: 0x2a1a10, sole: 0x2a1a10, tights: 0x5a3a22 } },
};
const EXTRAS = [
  { skinTex: furTex(0xf4f0ec, 7), face: 'smile+bunny', ears: { t: 'long', c: 0xf4f0ec, in: 0xffb0c0 }, top: { type: 'hoodie', color: 0xff5aa8, print: 'star', printColor: 0xffffff }, bottom: { type: 'jeans', color: 0x3a5a8a }, shoes: { color: 0xffffff, sole: 0xff5aa8 } },
  { skinTex: furTex(0xe8741a, 8), face: 'smile+fox', ears: { t: 'point', c: 0xe8741a, in: 0x2a1a10 }, tail: { t: 'bush', c: 0xe8741a, c2: 0xffffff }, top: { type: 'jacket', color: 0x2a6ad8, kind: 'denim', inner: 0xffffff }, bottom: { type: 'jogger', color: 0x2a2a30, stripe: 0xffffff }, shoes: { color: 0x111111, sole: 0xe8741a } },
  { skinTex: furTex(0xffb4c4, 9), face: 'smile+pig', ears: { t: 'round', c: 0xff9ab0, in: 0xe87890 }, top: { type: 'tee', color: 0xffd23f, print: 'star', printColor: 0x1a1a1a }, bottom: { type: 'shorts', color: 0x2a2a34, stripe: 0xffffff }, shoes: { color: 0xffffff, sole: 0x2a6ad8 } },
  { skinTex: furTex(0xf2f2f2, 10), face: 'smile+panda', ears: { t: 'round', c: 0x1e1e22, in: 0x1e1e22 }, top: { type: 'flannel', color: 0xd8222a, inner: 0x222222 }, bottom: { type: 'cargo', color: 0x3a3a30 }, shoes: { color: 0xffd23f, sole: 0x111111 } },
];

function animal(spec, sc = 1) {
  const a = createAvatar(spec); a.scale.setScalar(sc); a.userData.sc = sc; const H = a.userData.head; const Tq = a.userData.torso.children[0];
  const mm = (c, o = {}) => M({ color: c, roughness: 0.75, ...o }); const fur = M({ map: spec.skinTex, roughness: 0.9 });
  if (spec.ears) { const e = spec.ears; const em = mm(e.c), im = mm(e.in ?? e.c);
    [-1, 1].forEach(s => { if (e.t === 'round') { const o = sphere(0.3 * S, em, s * 0.48 * S, 1.26 * S, -0.05 * S, 14); o.scale.set(1, 1, 0.45); H.add(o); const i = sphere(0.18 * S, im, s * 0.48 * S, 1.26 * S, 0.06 * S, 12); i.scale.set(1, 1, 0.3); H.add(i); }
      if (e.t === 'tiny') { const o = sphere(0.14 * S, em, s * 0.58 * S, 1.05 * S, 0, 10); H.add(o); }
      if (e.t === 'long') { const o = box(0.3 * S, 1.3 * S, 0.14 * S, em, s * 0.3 * S, 1.8 * S, -0.05 * S, 0.06 * S); o.rotation.z = s * -0.12; H.add(o); const i = box(0.16 * S, 1.0 * S, 0.04 * S, im, s * 0.3 * S, 1.8 * S, 0.03 * S); i.rotation.z = s * -0.12; H.add(i); }
      if (e.t === 'point') { const o = mesh(new THREE.ConeGeometry(0.26 * S, 0.62 * S, 4), em, s * 0.4 * S, 1.48 * S, 0); o.rotation.set(0, Math.PI / 4, s * -0.2); H.add(o); }
      if (e.t === 'tuft') { const o = mesh(new THREE.ConeGeometry(0.16 * S, 0.55 * S, 6), em, s * 0.46 * S, 1.42 * S, 0); o.rotation.z = s * -0.5; H.add(o); } }); }
  if (spec.beak) { const b = mesh(new THREE.ConeGeometry(0.15 * S, 0.42 * S, 10), mm(spec.beak, { roughness: 0.4 }), 0, 0.56 * S, 0.8 * S); b.rotation.x = Math.PI / 2; H.add(b); }
  if (spec.crest) { for (let i = 0; i < 5; i++) { const c = mesh(new THREE.ConeGeometry(0.1 * S, 0.32 * S, 5), mm(spec.crest), 0, 1.28 * S, (0.45 - i * 0.24) * S); H.add(c); } }
  if (spec.tuft) { [-0.15, 0, 0.15].forEach((x, i) => { const t = mesh(new THREE.ConeGeometry(0.12 * S, 0.35 * S, 6), mm(spec.tuft), x * S, 1.32 * S, 0.1 * S); t.rotation.z = (i - 1) * 0.5; H.add(t); }); }
  if (spec.helmet) { const hm = mm(spec.helmet, { roughness: 0.35 }); const d = mesh(new THREE.SphereGeometry(0.72 * S, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), hm, 0, 1.15 * S, 0); H.add(d); H.add(cyl(0.82 * S, 0.82 * S, 0.06 * S, hm, 0, 1.15 * S, 0.06 * S, 24));
    const lamp = cyl(0.14 * S, 0.14 * S, 0.14 * S, mm(0x2a2a2a), 0, 1.38 * S, 0.66 * S, 12); lamp.rotation.x = Math.PI / 2; H.add(lamp); const ll = cyl(0.11 * S, 0.11 * S, 0.02 * S, M({ color: 0xfff6c0, emissive: 0xfff0a0, emissiveIntensity: 2.5 }), 0, 1.38 * S, 0.74 * S, 12); ll.rotation.x = Math.PI / 2; H.add(ll); }
  if (spec.shades) { const gm = mm(spec.shades, { roughness: 0.15, metalness: 0.4 }); [-0.28, 0.28].forEach(x => { const l = cyl(0.22 * S, 0.22 * S, 0.04 * S, gm, x * S, 0.72 * S, 0.67 * S, 18); l.rotation.x = Math.PI / 2; H.add(l); }); H.add(box(0.2 * S, 0.05 * S, 0.05 * S, gm, 0, 0.74 * S, 0.67 * S)); }
  if (spec.shadesUp) { const gm = mm(spec.shadesUp, { roughness: 0.2, metalness: 0.8 }), lm = mm(0x3a2a10, { roughness: 0.1, metalness: 0.5 }); [-0.28, 0.28].forEach(x => { const l = cyl(0.2 * S, 0.2 * S, 0.04 * S, lm, x * S, 1.2 * S, 0.5 * S, 18); l.rotation.x = Math.PI / 2 - 0.6; H.add(l); const r = mesh(new THREE.TorusGeometry(0.2 * S, 0.03 * S, 6, 18), gm, x * S, 1.2 * S, 0.52 * S); r.rotation.x = -0.6; H.add(r); }); }
  if (spec.chains) { const g = M({ color: 0xffc81e, metalness: 0.9, roughness: 0.2, emissive: 0x4a3000, emissiveIntensity: 0.3 }); [0.62, 0.8].forEach((rr, i) => { const t = mesh(new THREE.TorusGeometry(rr * S, 0.05 * S, 6, 24), g, 0, (3.95 - i * 0.25) * S, 0.12 * S); t.rotation.x = Math.PI / 2 + 0.45; Tq.add(t); }); Tq.add(sphere(0.12 * S, g, 0, 3.05 * S, 0.56 * S, 10)); }
  if (spec.sash) { const s = box(0.32 * S, 2.6 * S, 0.06 * S, mm(spec.sash), 0, 3.0 * S, 0.53 * S); s.rotation.z = 0.62; Tq.add(s); Tq.add(sphere(0.16 * S, M({ color: 0xffd23f, metalness: 0.7, roughness: 0.3 }), 0.45 * S, 3.6 * S, 0.58 * S, 10)); }
  if (spec.belly) { /* Elster: weißer Bauch über dem Shirt sichtbar */ }
  if (spec.tail) { const t = spec.tail; const g = new THREE.Group(); g.position.set(0, 2.15 * S, -0.55 * S); Tq.add(g); a.userData.tail = g;
    if (t.t === 'ring') { for (let i = 0; i < 6; i++) { const c = cyl(0.3 * S, 0.3 * S, 0.34 * S, i % 2 ? mm(t.c2) : M({ map: spec.skinTex, roughness: 0.9 }), 0, -0.1 * S * i, -(0.2 + i * 0.32) * S, 12); c.rotation.x = Math.PI / 2 - 0.3; g.add(c); } g.add(sphere(0.3 * S, mm(t.c2), 0, -0.6 * S, -2.1 * S, 12)); }
    if (t.t === 'bush') { const b = sphere(0.5 * S, mm(t.c), 0, -0.2 * S, -1.0 * S, 14); b.scale.set(0.8, 0.8, 1.8); g.add(b); const tip = sphere(0.32 * S, mm(t.c2), 0, -0.3 * S, -1.9 * S, 12); g.add(tip); }
    if (t.t === 'curl') { const c = mesh(new THREE.TorusGeometry(0.5 * S, 0.17 * S, 10, 24, Math.PI * 1.6), M({ map: spec.skinTex }), 0, -0.6 * S, -0.7 * S); c.rotation.y = Math.PI / 2; g.add(c); } }
  if (spec.tailFeather) { const f = box(0.5 * S, 0.08 * S, 1.8 * S, mm(spec.tailFeather, { roughness: 0.3, metalness: 0.3 }), 0, 1.9 * S, -1.3 * S); f.rotation.x = 0.5; Tq.add(f); }
  a.userData.arms.forEach(arm => { if (spec.claws) for (let i = -1; i <= 1; i++) { const c = box(0.12 * S, 0.5 * S, 0.12 * S, mm(spec.claws), i * 0.28 * S, -2.15 * S, 0.2 * S); c.rotation.x = 0.4; arm.add(c); }
    if (spec.paws) { arm.add(box(1.25 * S, 0.5 * S, 1.25 * S, mm(spec.paws), 0, -2.0 * S, 0.1 * S, 0.1 * S)); } });
  // Tarnung: alles außer Gesicht bekommt die Tapete
  const meshes = []; a.traverse(o => { if (o.isMesh && o !== a.userData.face) meshes.push([o, o.material]); });
  a.userData.defFace = spec.face; const mod = spec.face.split('+').slice(1).join('+'); a.userData.mood = (k) => a.userData.setFace(mod && !k.includes('+') ? k + '+' + mod : k);
  a.userData.setCamo = (on, camoM) => { meshes.forEach(([o, m]) => o.material = on ? camoM : m); };
  return a;
}

export function build(E) {
  const { scene } = E; const r = rng(141);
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


  // ================= TIERSCHULE PFOTENHOF =================
  // Look: sonniger Morgen, warmes Honigholz, moosgrüne Dächer, Himmelblau, Gold (Pokal). Wiedererkennung: Riesenbaum durchs Dach mit
  // Nest-Klassenzimmern + Hängebrücken, Türen in drei Größen, Maulwurfshügel + Ententeich im Hof.
  const sch = new THREE.Group(); add(sch); const R0 = {};
  const woodM = M({ map: T.planks(0xc88a48, 3, 2, 31), roughness: 0.8 }), darkWood = M({ map: T.planks(0x6a3e1e, 2, 2, 32), roughness: 0.8 });
  const mossRoof = M({ map: T.roof(0x4f9a3a, 6, 3), roughness: 0.8 }), mossRoofS = M({ map: T.roof(0x4f9a3a, 3, 2), roughness: 0.8 });
  const goldM = M({ color: 0xffc81e, metalness: 0.85, roughness: 0.22, emissive: 0x6a4a00, emissiveIntensity: 0.25 });
  // Fassade: Holz-Bohlen + Fachwerk-Balken + runde Fenster mit grünem Rahmen und warmem Licht; Kachel 4 × 4,4 m
  const facT = canvasTex(256, 280, (x, w, h) => { const rr = rng(41); x.fillStyle = '#d29a58'; x.fillRect(0, 0, w, h);
    for (let j = 0; j < 14; j++) { x.fillStyle = `hsl(${28 + rr() * 6},${48 + rr() * 10}%,${54 + rr() * 8}%)`; x.fillRect(0, j * 20, w, 18); x.fillStyle = 'rgba(60,30,10,0.35)'; x.fillRect(0, j * 20 + 18, w, 2); }
    x.fillStyle = '#5a3418'; x.fillRect(0, 0, 14, h); x.fillRect(0, h - 16, w, 16); x.fillRect(0, 0, w, 12);
    x.fillStyle = '#3f7a32'; x.beginPath(); x.arc(w / 2, 130, 70, 0, 7); x.fill();
    const g = x.createRadialGradient(w / 2, 120, 5, w / 2, 130, 60); g.addColorStop(0, '#ffe6a8'); g.addColorStop(1, '#e8a050'); x.fillStyle = g; x.beginPath(); x.arc(w / 2, 130, 56, 0, 7); x.fill();
    x.strokeStyle = '#3f7a32'; x.lineWidth = 8; x.beginPath(); x.moveTo(w / 2, 74); x.lineTo(w / 2, 186); x.moveTo(w / 2 - 56, 130); x.lineTo(w / 2 + 56, 130); x.stroke();
    x.fillStyle = '#ff5aa8'; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(w / 2 - 60 + i * 20, 214 + (i % 2) * 4, 8, 0, 7); x.fill(); } x.fillStyle = '#3f8a2a'; x.fillRect(w / 2 - 76, 222, 152, 18); });
  const facM = M({ map: facT, roughness: 0.85 });
  function fbox(w, h, d, tw = 4, th = 4.4) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); if (ay > 0.5) { uv.setXY(i, uv.getX(i) * w / 8, uv.getY(i) * d / 8); continue; } const sx = ax > 0.5 ? d : w; uv.setXY(i, uv.getX(i) * sx / tw, uv.getY(i) * h / th); }
    const m = new THREE.Mesh(g, [facM, facM, woodM, woodM, facM, facM]); m.castShadow = m.receiveShadow = true; return m; }
  const leafM = [M({ map: T.leaves(0x3f9a2e), roughness: 0.9 }), M({ map: T.leaves(0x56b23a), roughness: 0.9 }), M({ map: T.leaves(0x2e8030), roughness: 0.9 })];
  const barkM = M({ map: T.bark(0x6a4a2e, 2, 4) });
  { // Haupthaus 36 × 13 × 15 + Flügel, moosgrünes Satteldach (First entlang x) mit Gauben, Dach offen in der Mitte für den Baum
    const main = fbox(36, 13, 15); main.position.set(0, 6.5, -8); sch.add(main);
    sch.add(box(36.6, 0.5, 15.6, darkWood, 0, 13.2, -8)); sch.add(box(36.6, 1.0, 15.6, M({ map: T.stone(0x9a948a, 2) }), 0, 0.5, -8));
    [-1, 1].forEach(s => { const rf = gable(16.4, 8, 15.4, mossRoof); rf.rotation.y = Math.PI / 2; rf.position.set(s * 10.6, 13.4, -8); sch.add(rf); });
    [-14, -8, 8, 14].forEach(x => { sch.add(box(2.6, 3.0, 2.6, woodM, x, 15.4, -2.6)); const dr = gable(3.2, 1.8, 3.0, mossRoofS); dr.position.set(x, 16.9, -2.6); sch.add(dr); const dw = new THREE.Mesh(new THREE.CircleGeometry(0.8, 20), M({ color: 0xffe0a0, emissive: 0xffa040, emissiveIntensity: 0.5 })); dw.position.set(x, 15.4, -1.28); sch.add(dw); });
    // Seitenflügel (zweistöckig, rund-Fenster) bilden den Hof
    [-1, 1].forEach(s => { const wing = fbox(11, 9, 20); wing.position.set(s * 25, 4.5, 5); sch.add(wing); const wr = gable(11.6, 5, 20.6, mossRoof); wr.position.set(s * 25, 9.0, 5); sch.add(wr); sch.add(box(11.4, 0.4, 20.4, darkWood, s * 25, 9.05, 5)); });
    // Türen in drei Größen: Maus (0,5 m), normal (2,6 m), Giraffe (7,5 m)
    const doorM = M({ map: T.planks(0x2f7a8a, 1, 1, 33), roughness: 0.7 }), frameM = M({ color: 0xf4efe0, roughness: 0.6 });
    const door = (x, w, h, col) => { const g = new THREE.Group(); g.position.set(x, 0, -0.45); sch.add(g); g.add(box(w + 0.5, h + 0.3, 0.3, frameM, 0, (h + 0.3) / 2 + 1.0, 0)); const dm = doorM.clone(); dm.color.set(col); g.add(box(w, h, 0.32, dm, 0, h / 2 + 1.0, 0.02)); g.add(sphere(Math.max(0.05, w * 0.06), goldM, w * 0.32, h * 0.5 + 1.0, 0.22, 10));
      const top = mesh(new THREE.CylinderGeometry((w + 0.5) / 2, (w + 0.5) / 2, 0.3, 20, 1, false, -Math.PI / 2, Math.PI), frameM, 0, h + 1.15, 0); top.rotation.x = Math.PI / 2; g.add(top); return g; };
    door(0, 2.6, 3.0, 0xffffff); door(-4.4, 1.6, 7.4, 0xffd23f); door(3.2, 0.42, 0.55, 0xff5aa8);
    // kleine Schilder über den Türen (Piktogramme)
    sch.add(box(10, 1.4, 4.2, M({ map: T.stone(0xb8b0a0, 1) }), -1, 0.7, 1.8)); for (let k = 0; k < 3; k++) sch.add(box(10, 0.24, 0.9, M({ map: T.stone(0xc8c0b0, 1) }), -1, 0.12 + k * 0.24, 4.3 - k * 0.5));
    // Riesiges Schild über den Türen: Holzbrett, TIERSCHULE + PFOTENHOF mit Pfotenspuren
    const signT = canvasTex(2048, 680, (x, w, h) => { const rr = rng(5); x.fillStyle = '#7a4a22'; x.beginPath(); x.roundRect(10, 10, w - 20, h - 20, 70); x.fill();
      for (let j = 0; j < 6; j++) { x.fillStyle = `rgba(${rr() < 0.5 ? '255,220,170' : '40,20,5'},0.12)`; x.fillRect(30, 40 + j * 105, w - 60, 50); }
      x.strokeStyle = '#ffd23f'; x.lineWidth = 20; x.beginPath(); x.roundRect(34, 34, w - 68, h - 68, 56); x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = 'bold 150px Poppins'; x.fillStyle = '#ffffff'; x.letterSpacing = '34px'; x.fillText('TIERSCHULE', w / 2, 200);
      const gg = x.createLinearGradient(0, 320, 0, 560); gg.addColorStop(0, '#fff2a0'); gg.addColorStop(1, '#ffb000'); x.letterSpacing = '8px'; x.font = 'bold 240px Poppins'; x.lineWidth = 16; x.strokeStyle = '#3a1a06'; x.strokeText('PFOTENHOF', w / 2, 460); x.fillStyle = gg; x.fillText('PFOTENHOF', w / 2, 460);
      const paw = (cx, cy, s) => { x.fillStyle = '#ffd23f'; x.beginPath(); x.ellipse(cx, cy + 14 * s, 30 * s, 24 * s, 0, 0, 7); x.fill(); [[-30, -18], [-11, -34], [11, -34], [30, -18]].forEach(([dx, dy]) => { x.beginPath(); x.ellipse(cx + dx * s, cy + dy * s, 10 * s, 13 * s, 0, 0, 7); x.fill(); }); };
      paw(150, 200, 1.5); paw(w - 150, 200, 1.5); });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(17, 5.6), new THREE.MeshStandardMaterial({ map: signT, emissive: 0xffffff, emissiveMap: signT, emissiveIntensity: 0.18, roughness: 0.6, transparent: true }));
    sign.position.set(0, 10.6, -0.1); sch.add(sign); sch.add(box(16.6, 5.2, 0.3, darkWood, 0, 10.6, -0.3)); R0.sign = sign;
    // Turm-Uhr links (Pfoten-Zeiger) und Glocke
    const clk = cyl(1.5, 1.5, 0.2, M({ color: 0xfff6e0 }), -13, 9.5, -0.35, 28); clk.rotation.x = Math.PI / 2; sch.add(clk); sch.add(mesh(new THREE.TorusGeometry(1.5, 0.15, 8, 28), goldM, -13, 9.5, -0.25));
    [0, 1].forEach(k => { const hd = box(0.14, k ? 1.1 : 0.8, 0.06, M({ color: 0x2a1a10 }), -13, 9.5 + (k ? 0.45 : 0.3), -0.18); hd.rotation.z = k ? 0.4 : -1.4; sch.add(hd); });
  }
  { // RIESENBAUM durchs Dach: Stamm mit Wurzeln, Krone aus vielen Kugeln, Nest-Klassenzimmer (runde Holzhäuser), Hängebrücken
    const tx = 0, tz = -8; sch.add(cyl(3.2, 4.6, 46, barkM, tx, 23, tz, 20));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const rt = cyl(0.6, 1.3, 7, barkM, tx + Math.cos(a) * 4.2, 1.0, tz + Math.sin(a) * 4.2, 8); rt.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1); sch.add(rt); }
    // Äste
    [[1, 0.2, 30, 14], [-1, -0.3, 33, 13], [0.6, 2.2, 38, 11], [-0.6, 2.6, 27, 12], [0.1, 4.0, 35, 10]].forEach(([dx, ang, y, L]) => { const b = cyl(0.6, 1.2, L, barkM, tx + Math.cos(ang) * L / 2 * Math.sign(dx || 1), y, tz + Math.sin(ang) * L / 2, 10); b.rotation.set(0, -ang, Math.PI / 2 - 0.4 * Math.sign(dx || 1)); sch.add(b); });
    const crown = new THREE.Group(); crown.position.set(tx, 0, tz); sch.add(crown);
    for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = 4 + r() * 15, y = 34 + r() * 16 - d * 0.35; crown.add(sphere(4 + r() * 4, leafM[i % 3], Math.cos(a) * d, y, Math.sin(a) * d * 0.8, 12)); }
    // Nest-Klassenzimmer
    const pods = [[-10, 28, -4, 0xff8a3a], [11, 31, -6, 0x2a9ad8], [-5, 38, 4, 0xffd23f], [7, 25, 5, 0xe84a8a]];
    pods.forEach(([x, y, z, col]) => { const g = new THREE.Group(); g.position.set(tx + x, y, tz + z); sch.add(g); g.add(cyl(2.4, 2.0, 3.2, woodM, 0, 0, 0, 18)); const rf = mesh(new THREE.ConeGeometry(3.0, 2.6, 18), M({ map: T.roof(col, 3, 1) }), 0, 2.9, 0); g.add(rf);
      g.add(cyl(2.6, 2.6, 0.3, darkWood, 0, -1.7, 0, 18)); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + 0.5; const w = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), M({ color: 0xffe2a0, emissive: 0xffa040, emissiveIntensity: 0.55 })); w.position.set(Math.sin(a) * 2.26, 0.2, Math.cos(a) * 2.26); w.rotation.y = a; g.add(w); const ring = mesh(new THREE.TorusGeometry(0.58, 0.08, 6, 18), darkWood, Math.sin(a) * 2.28, 0.2, Math.cos(a) * 2.28); ring.rotation.y = a; g.add(ring); }
      g.add(cyl(0.05, 0.05, 6, M({ color: 0x8a6a4a }), 0, 4.6, 0, 6)); });
    // Hängebrücken (Bretter + Seile) zwischen Nestern
    const bridge = (p, q) => { const A = new THREE.Vector3(...p), B = new THREE.Vector3(...q); const n = 14; for (let i = 0; i <= n; i++) { const k = i / n; const P = A.clone().lerp(B, k); P.y -= Math.sin(k * Math.PI) * 1.2; const pl = box(1.4, 0.1, 0.35, woodM, P.x, P.y, P.z); pl.lookAt(B.x, P.y, B.z); sch.add(pl); } };
    bridge([tx - 10, 26.3, tz - 4], [tx - 3, 26.5, tz]); bridge([tx + 3, 23.3, tz + 2], [tx + 7, 23.3, tz + 5]); bridge([tx + 3, 29.3, tz - 2], [tx + 11, 29.3, tz - 6]);
  }
  // Hof: Rasen, Pfoten-Weg, Ententeich mit Seerosen, Maulwurfshügel, Klettergerüst, Bänke, Blumenkübel, Laternen
  { plane(48, 34, M({ map: T.grass(0x5cbf3a, 1), roughness: 0.95 }), 0, 0.03, 16, 12, 8, sch);
    const pathM = M({ map: T.stone(0xe8dcc4, 1) }); plane(5, 30, pathM, 0, 0.045, 18, 2, 10, sch);
    const pawM = M({ color: 0xc88a48, roughness: 0.7 }); for (let i = 0; i < 9; i++) { const z = 6 + i * 3.2, x = (i % 2 ? 0.8 : -0.8); const pd = mesh(new THREE.CircleGeometry(0.42, 16), pawM, x, 0.05, z); pd.rotation.x = -Math.PI / 2; sch.add(pd); [[-0.42, -0.45], [-0.15, -0.62], [0.15, -0.62], [0.42, -0.45]].forEach(([a, b]) => { const t = mesh(new THREE.CircleGeometry(0.15, 10), pawM, x + a, 0.051, z + b); t.rotation.x = -Math.PI / 2; sch.add(t); }); }
    // Teich
    const pond = mesh(new THREE.CircleGeometry(6, 40), M({ color: 0x2a9ad0, roughness: 0.08, metalness: 0.2, emissive: 0x0a3a5a, emissiveIntensity: 0.3 }), -13, 0.06, 18); pond.rotation.x = -Math.PI / 2; pond.scale.set(1, 0.7, 1); sch.add(pond);
    const rim = mesh(new THREE.TorusGeometry(6, 0.35, 8, 40), M({ map: T.stone(0x9a948a, 1) }), -13, 0.1, 18); rim.rotation.x = -Math.PI / 2; rim.scale.set(1, 0.7, 1); sch.add(rim);
    for (let i = 0; i < 8; i++) { const lp = mesh(new THREE.CircleGeometry(0.5, 12, 0.3, Math.PI * 1.8), M({ color: 0x3aa83a }), -13 + Math.cos(i * 2.1) * 3.5, 0.08, 18 + Math.sin(i * 2.1) * 2.4); lp.rotation.x = -Math.PI / 2; sch.add(lp); if (i % 3 === 0) sch.add(sphere(0.15, M({ color: 0xff8ab8, emissive: 0xff5aa8, emissiveIntensity: 0.3 }), lp.position.x, 0.2, lp.position.z, 8)); }
    // Enten (Block-Enten)
    [[-14, 17], [-11.5, 19.5]].forEach(([x, z], i) => { const d = new THREE.Group(); d.position.set(x, 0.12, z); d.rotation.y = i * 2; sch.add(d); d.add(box(0.6, 0.35, 0.9, M({ color: 0xffffff }), 0, 0.2, 0, 0.1)); d.add(box(0.35, 0.35, 0.35, M({ color: 0x2a8a4a }), 0, 0.55, 0.35, 0.08)); d.add(box(0.2, 0.08, 0.2, M({ color: 0xffa020 }), 0, 0.5, 0.6)); });
    // Maulwurfshügel
    const dirt = M({ map: T.sand(0x6a4a2a, 1), roughness: 1 }); [[8, 10], [12, 14], [9.5, 20], [14, 24], [6, 26], [16, 9]].forEach(([x, z]) => { const h = mesh(new THREE.SphereGeometry(0.9, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), dirt, x, 0.02, z); h.scale.y = 0.6; sch.add(h); });
    // Klettergerüst (für Faultiere) + Rutsche
    const jg = new THREE.Group(); jg.position.set(14, 0, 17); sch.add(jg); const barM = M({ color: 0xff5a3a, roughness: 0.4, metalness: 0.2 });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) jg.add(cyl(0.08, 0.08, 4, barM, -2 + i * 1.33, 2, j * 2.4 - 1.2, 8)); for (let i = 0; i < 4; i++) { const b = cyl(0.07, 0.07, 4, M({ color: 0x2a9ad8 }), 0, 4 - i * 0.01, i * 0.8 - 1.2, 8); b.rotation.z = Math.PI / 2; jg.add(b); }
    const sl = box(1.2, 0.1, 5, M({ color: 0xffd23f, roughness: 0.3 }), 3.6, 2, 0); sl.rotation.x = 0; sl.rotation.z = -0.6; jg.add(sl);
    // Bänke, Laternen, Blumenkübel
    const benchM = M({ map: T.planks(0x8a5a32, 1, 1, 3) }); [[-6, 10], [6, 10], [-6, 26], [6, 26]].forEach(([x, z]) => { sch.add(box(2.2, 0.1, 0.6, benchM, x, 0.5, z)); sch.add(box(2.2, 0.5, 0.08, benchM, x, 0.8, z - 0.28)); [-0.9, 0.9].forEach(d => sch.add(box(0.1, 0.5, 0.5, mats.steel, x + d, 0.25, z))); });
    [[-3.5, 7], [3.5, 7], [-3.5, 20], [3.5, 20]].forEach(([x, z]) => { sch.add(cyl(0.1, 0.12, 3.6, mats.steel, x, 1.8, z, 8)); const lb = box(0.45, 0.6, 0.45, M({ color: 0xfff0c0, emissive: 0xffc060, emissiveIntensity: 0.6 }), x, 3.8, z); sch.add(lb); sch.add(box(0.6, 0.12, 0.6, mats.steel, x, 4.15, z)); });
    const petal = [0xff5aa8, 0xffd23f, 0xff7a2a, 0xb07aff]; [[-8, 4], [8, 4], [-17, 6], [18, 30]].forEach(([x, z], bi) => { sch.add(cyl(1.3, 1.1, 0.8, M({ map: T.planks(0x8a5a32, 1, 1, 4) }), x, 0.4, z, 16)); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; sch.add(sphere(0.25, M({ color: petal[(i + bi) % 4], emissive: petal[(i + bi) % 4], emissiveIntensity: 0.15 }), x + Math.cos(a) * 0.8, 1.05, z + Math.sin(a) * 0.8, 8)); } sch.add(sphere(0.9, leafM[1], x, 1.0, z, 10)); });
    tree(-20, 26, 0.9, sch); tree(21, 25, 0.85, sch); tree(-21, 14, 0.8, sch);
    // Sportplatz links, Kleintier-Ställe rechts, Turnhalle hinten
    const cx = -50, cz = 8; plane(24, 50, mats.track, cx, 0.025, cz, 1, 1, sch); plane(18, 44, mats.field, cx, 0.035, cz, 4, 10, sch); [-1, 1].forEach(s => { const gl = new THREE.Group(); gl.position.set(cx, 0, cz + s * 21); sch.add(gl); [-3, 3].forEach(d => gl.add(cyl(0.1, 0.1, 2.4, mats.white, d, 1.2, 0, 8))); const cb = cyl(0.1, 0.1, 6, mats.white, 0, 2.4, 0, 8); cb.rotation.z = Math.PI / 2; gl.add(cb); });
    const hall2 = fbox(28, 10, 16); hall2.position.set(0, 5, -34); sch.add(hall2); const hr = gable(16.6, 6, 28.6, mossRoof); hr.rotation.y = Math.PI / 2; hr.position.set(0, 10, -34); sch.add(hr);
    for (let i = 0; i < 3; i++) { const st = new THREE.Group(); st.position.set(46, 0, -4 + i * 12); sch.add(st); st.add(box(8, 3.4, 8, woodM, 0, 1.7, 0)); const sr = gable(8.6, 2.6, 8.6, mossRoofS); sr.position.set(0, 3.4, 0); st.add(sr); st.add(box(2, 2.4, 0.1, M({ color: [0xff5aa8, 0x2a9ad8, 0xffd23f][i] }), 0, 1.2, 4.02)); }
  }
  // Holzzaun vorn mit Tor-Bogen (zweites Schild klein)
  for (let x = -60; x <= 60; x += 2.4) { if (Math.abs(x) < 4) continue; add(box(0.18, 1.3, 0.18, M({ color: 0xffffff }), x, 0.65, 32)); } [0.5, 1.1].forEach(y => { [-1, 1].forEach(s => add(box(56, 0.12, 0.08, M({ color: 0xffffff }), s * 32, y, 32))); });
  [-1, 1].forEach(s => { add(box(0.6, 4.6, 0.6, darkWood, s * 3.4, 2.3, 32)); }); { const ar = mesh(new THREE.TorusGeometry(3.4, 0.3, 8, 24, Math.PI), darkWood, 0, 4.6, 32); add(ar); }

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

  // ---------- POKALHALLE (Krimi-Licht: dunkles Holz, Streifentapete, Vitrine im Spot, Spinde links, Fenster rechts) ----------
  const hall = new THREE.Group(); hall.position.set(...HALL); add(hall);
  const wpM = (w, h) => { const m = M({ map: WALLPAPER([w / 1.2, h / 1.2]), roughness: 0.8 }); return m; };
  const camoM = M({ map: WALLPAPER([2.0, 2.0]), roughness: 0.8 });
  { const floorM = M({ map: T.planks(0x7a4a28, 4, 4, 51), roughness: 0.55 }); hall.add(boxUV(16.4, 0.2, 12.4, floorM, 0, -0.06, 0, 3));
    hall.add(boxUV(16, 0.2, 12, M({ map: T.plaster(0xe8dcc8, 3) }), 0, 5.6, 0, 3));
    const bw = new THREE.Mesh(new THREE.PlaneGeometry(16, 5.6), wpM(16, 5.6)); bw.position.set(0, 2.8, -5.85); hall.add(bw); hall.add(box(16, 5.6, 0.2, darkWood, 0, 2.8, -6.0));
    hall.add(box(16, 0.18, 0.1, M({ color: 0x3a2010 }), 0, 0.09, -5.8)); hall.add(box(16, 0.22, 0.14, darkWood, 0, 5.45, -5.8));
    // Seitenwände: Holzvertäfelung unten, Tapete oben
    [[-8, Math.PI / 2], [8, -Math.PI / 2]].forEach(([x, ry]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.3), wpM(12, 4.3)); p.position.set(x * 0.99, 3.45, 0); p.rotation.y = ry; hall.add(p); hall.add(box(0.3, 1.3, 12, darkWood, x, 0.65, 0)); hall.add(box(0.36, 0.1, 12, goldM, x * 0.985, 1.32, 0)); hall.add(box(0.3, 5.6, 12, darkWood, x * 1.03, 2.8, 0)); });
    const fw = new THREE.Mesh(new THREE.PlaneGeometry(16, 5.6), wpM(16, 5.6)); fw.position.set(0, 2.8, 5.85); fw.rotation.y = Math.PI; hall.add(fw); hall.add(box(16, 5.6, 0.2, darkWood, 0, 2.8, 6.0));
    // Tür vorn rechts
    const hd = new THREE.Group(); hd.position.set(5, 0, 5.8); hall.add(hd); hd.add(box(1.8, 3.0, 0.12, M({ map: T.planks(0x5a3218, 1, 1, 9) }), 0, 1.5, 0)); hd.add(box(2.2, 0.25, 0.25, darkWood, 0, 3.1, 0)); hd.add(sphere(0.07, goldM, -0.6, 1.4, -0.1, 8)); R0.hallDoor = hd;
    // Deckenbalken (an einem hängt Hugo)
    [-1.5, 1.8, 4.2].forEach(z => hall.add(box(16, 0.32, 0.32, darkWood, 0, 5.1, z)));
    // roter Läufer
    const run = mesh(new THREE.PlaneGeometry(2.2, 9.5), M({ map: T.carpet(0xa81a2a, 1), roughness: 0.95 }), -0.8, 0.02, 1.2); run.rotation.x = -Math.PI / 2; hall.add(run);
    [-1.1, 1.1].forEach(dx => { const b = mesh(new THREE.PlaneGeometry(0.1, 9.5), goldM, -0.8 + dx, 0.025, 1.2); b.rotation.x = -Math.PI / 2; hall.add(b); });
    // Fenster rechts (Spitzbogen, kühles Tageslicht) + Siegerfotos
    [-3.5, 0.5, 4.0].forEach(z => { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.8), M({ color: 0xbfe0ff, emissive: 0x9ac8ff, emissiveIntensity: 0.9 })); w.rotation.y = -Math.PI / 2; w.position.set(7.84, 3.0, z); hall.add(w);
      [[0, 1.45, 1.8, 0.12], [0, -1.45, 1.8, 0.12]].forEach(([a, b, ww, hh]) => hall.add(box(0.12, hh, ww, darkWood, 7.8, 3.0 + b, z + a))); [-0.85, 0.85].forEach(d => hall.add(box(0.12, 3.0, 0.12, darkWood, 7.8, 3.0, z + d))); hall.add(box(0.12, 0.08, 1.7, darkWood, 7.8, 3.3, z)); });
    const photoT = (seed, col) => canvasTex(200, 240, (x, w, h) => { const rr = rng(seed); x.fillStyle = '#f4ead4'; x.fillRect(0, 0, w, h); x.fillStyle = col; x.fillRect(16, 16, w - 32, h - 70); x.fillStyle = '#2a1a10'; x.fillRect(70, 60, 60, 60); x.fillStyle = '#ffd23f'; x.beginPath(); x.moveTo(60, 150); x.lineTo(140, 150); x.lineTo(125, 115); x.lineTo(75, 115); x.fill(); x.fillStyle = '#5a3a1e'; x.font = 'bold 28px Poppins'; x.textAlign = 'center'; x.fillText(String(2010 + Math.floor(rr() * 15)), w / 2, h - 22); });
    [[-1.6, 0x4a8ad8], [2.4, 0xd85a8a], [6.0, 0x5aa84a]].forEach(([z, c], i) => { const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.96), M({ map: photoT(i + 3, hex(c)) })); ph.rotation.y = -Math.PI / 2; ph.position.set(7.82, 2.8, z - 0.1); if (z < 5.5) hall.add(ph); hall.add(box(0.06, 1.06, 0.9, goldM, 7.86, 2.8, z - 0.1)); });
    // Wandleuchten (warm)
    [[-7.7, -3], [-7.7, 3], [7.7, -5.2], [-4, -5.7], [5.2, -5.7]].forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 3.1, z); hall.add(g); g.add(box(0.14, 0.4, 0.14, goldM, 0, 0, 0)); const sh = mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.32, 14), M({ color: 0xfff0d0, emissive: 0xffb060, emissiveIntensity: 1.2 }), 0, 0.32, 0); g.add(sh); const sp = new THREE.Sprite(glowM('255,236,200', '255,160,60')); sp.scale.set(1.0, 1.0, 1); sp.position.y = 0.35; g.add(sp); });
    [[-6, -3], [-6, 3], [5, -4], [4, 3]].forEach(([x, z]) => { const l = new THREE.PointLight(0xffc080, 5, 9, 1.4); l.position.set(x, 3.3, z); hall.add(l); });
    // Regale links der Vitrine mit kleinen Pokalen/Medaillen
    [-4.6, 4.6].forEach((x, si) => { hall.add(box(2.4, 0.08, 0.45, darkWood, x, 1.7, -5.6)); hall.add(box(2.4, 0.08, 0.45, darkWood, x, 2.6, -5.6));
      for (let k = 0; k < 3; k++) [1.74, 2.64].forEach((y, j) => { const c = [0xc8ccd4, 0xc8864a, 0xffc81e][(k + j + si) % 3]; const tm = M({ color: c, metalness: 0.85, roughness: 0.25 }); hall.add(cyl(0.06, 0.1, 0.06, tm, x - 0.8 + k * 0.8, y + 0.07, -5.55, 10)); hall.add(cyl(0.025, 0.025, 0.14, tm, x - 0.8 + k * 0.8, y + 0.17, -5.55, 8)); hall.add(cyl(0.12, 0.05, 0.16, tm, x - 0.8 + k * 0.8, y + 0.32, -5.55, 12)); }); });
    // VITRINE (Sockel + Glas + rotes Samtkissen, leer) im Spot
    const V0 = [-0.8, -4.7]; const vit = new THREE.Group(); vit.position.set(V0[0], 0, V0[1]); hall.add(vit); R0.vit = vit;
    vit.add(box(1.4, 1.1, 1.4, darkWood, 0, 0.55, 0)); vit.add(box(1.5, 0.1, 1.5, goldM, 0, 1.12, 0)); vit.add(box(1.5, 0.1, 1.5, goldM, 0, 0.05, 0));
    const glass = M({ color: 0xd8f0ff, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false }); vit.add(box(1.2, 1.4, 1.2, glass, 0, 1.87, 0)); [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].forEach(([a, b]) => vit.add(box(0.04, 1.4, 0.04, goldM, a, 1.87, b))); vit.add(box(1.24, 0.06, 1.24, goldM, 0, 2.6, 0));
    vit.add(box(0.7, 0.14, 0.7, M({ map: T.carpet(0xb01a30, 1), roughness: 1 }), 0, 1.24, 0)); const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.22), M({ map: label('GOLDENE PFOTE', { bg: '#c89a30', color: '#3a2008', size: 120, w: 1024, h: 260 }), metalness: 0.5, roughness: 0.3 })); pl.position.set(0, 0.8, 0.71); vit.add(pl);
    const spot = new THREE.SpotLight(0xfff2d8, 60, 12, 0.42, 0.6, 1.2); spot.position.set(V0[0], 5.4, V0[1] + 1.5); spot.target.position.set(V0[0], 1.2, V0[1]); hall.add(spot, spot.target); R0.spot = spot;
    hall.add(cyl(0.18, 0.12, 0.3, M({ color: 0x1a1a1a, metalness: 0.6, roughness: 0.4 }), V0[0], 5.35, V0[1] + 1.5, 12));
    // Lichtkegel (sichtbar, Staub)
    const coneT = canvasTex(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,240,210,0.55)'); g.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const cone = mesh(new THREE.CylinderGeometry(0.15, 1.3, 4.3, 24, 1, true), new THREE.MeshBasicMaterial({ map: coneT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }), V0[0], 3.25, V0[1] + 0.75); cone.castShadow = cone.receiveShadow = false; cone.rotation.x = -0.32; hall.add(cone); R0.cone = cone;
    // LOCH vor der Vitrine (Maulwurf)
    const hole = mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshBasicMaterial({ color: 0x0a0604 }), V0[0], 0.03, V0[1] + 1.1); hole.rotation.x = -Math.PI / 2; hall.add(hole);
    const dirtM = M({ map: T.sand(0x5a3a1e, 1), roughness: 1 }); const dr = mesh(new THREE.TorusGeometry(0.5, 0.14, 8, 24), dirtM, V0[0], 0.02, V0[1] + 1.1); dr.rotation.x = -Math.PI / 2; dr.scale.z = 0.6; hall.add(dr); for (let i = 0; i < 8; i++) { const a = i * 0.8; hall.add(sphere(0.05 + (i % 3) * 0.02, dirtM, V0[0] + Math.cos(a) * 0.8, 0.03, V0[1] + 1.1 + Math.sin(a) * 0.7, 6)); }
    // SPINDE links (Elsas Spind offen)
    const lockC = [0xd8222a, 0xffb81e, 0x2a6ad8, 0x2a9a4a, 0x7a3fd0, 0xff5aa8, 0x1fb8a8, 0xe86a1a, 0x2a6ad8, 0xd8222a];
    R0.lockers = []; for (let i = 0; i < 10; i++) { const z = -4.2 + i * 0.88; const lm = M({ color: lockC[i], roughness: 0.45, metalness: 0.3 }); const g = new THREE.Group(); g.position.set(-7.55, 0, z); hall.add(g);
      const bm = M({ color: 0x3a3a40, metalness: 0.4, roughness: 0.5 }); if (i === 5) { g.add(box(0.05, 2.1, 0.86, bm, -0.26, 1.25, 0)); [-0.42, 0.42].forEach(dz => g.add(box(0.55, 2.1, 0.04, bm, 0, 1.25, dz))); g.add(box(0.55, 0.05, 0.86, bm, 0, 2.28, 0)); g.add(box(0.55, 0.05, 0.86, bm, 0, 0.22, 0)); const il = new THREE.PointLight(0xfff0d0, 1.2, 1.6, 1.5); il.position.set(0.1, 1.6, 0); g.add(il); } else g.add(box(0.55, 2.1, 0.86, bm, 0, 1.25, 0)); const dg = new THREE.Group(); dg.position.set(0.29, 0, -0.42); g.add(dg); const dd = box(0.04, 1.95, 0.82, lm, 0, 1.25, 0.42); dg.add(dd);
      for (let k = 0; k < 4; k++) dg.add(box(0.05, 0.03, 0.4, M({ color: 0x1a1a1a }), 0.01, 2.0 - k * 0.07, 0.42)); dg.add(box(0.06, 0.16, 0.05, M({ color: 0xd8d8d8, metalness: 0.8, roughness: 0.3 }), 0.03, 1.25, 0.72)); R0.lockers.push(dg); }
    // Inhalt von Elsas Spind (Nr. 5): Löffel, Schlüssel, Brille, Alu-Kugeln, Münzen, Spiegel
    const EL = -4.2 + 5 * 0.88; R0.elsaZ = EL; const shinyM = M({ color: 0xe8ecf0, metalness: 1, roughness: 0.15 }), goldS = M({ color: 0xffd23f, metalness: 1, roughness: 0.2 });
    const stash = new THREE.Group(); stash.position.set(-7.5, 0, EL); hall.add(stash); stash.add(box(0.5, 0.03, 0.8, M({ color: 0x2a2a30 }), 0, 1.35, 0)); stash.add(box(0.5, 0.03, 0.8, M({ color: 0x2a2a30 }), 0, 0.75, 0));
    for (let i = 0; i < 7; i++) { const sp = new THREE.Group(); sp.position.set(0.05, 1.42 + i * 0.01, -0.3 + i * 0.1); sp.rotation.set(0, 0.3 * i, Math.PI / 2 - 0.1); stash.add(sp); sp.add(cyl(0.012, 0.012, 0.22, shinyM, 0, 0, 0, 6)); const bo = sphere(0.04, shinyM, 0, 0.13, 0, 10); bo.scale.set(1, 1.5, 0.4); sp.add(bo); }
    for (let i = 0; i < 5; i++) { const k = new THREE.Group(); k.position.set(0.12, 1.9 - i * 0.06, -0.25 + i * 0.12); stash.add(k); k.add(mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 14), goldS)); k.add(box(0.015, 0.11, 0.01, goldS, 0, -0.08, 0)); }
    const gl = new THREE.Group(); gl.position.set(0.15, 1.6, 0.15); gl.rotation.y = Math.PI / 2; stash.add(gl); [-0.07, 0.07].forEach(x => gl.add(mesh(new THREE.TorusGeometry(0.055, 0.01, 6, 18), M({ color: 0x1a1a1a }), x, 0, 0))); gl.add(box(0.05, 0.01, 0.01, M({ color: 0x1a1a1a }), 0, 0, 0));
    for (let i = 0; i < 9; i++) stash.add(sphere(0.06 + (i % 3) * 0.015, M({ color: 0xd8dce4, metalness: 1, roughness: 0.4 }), -0.05 + (i % 3) * 0.08, 0.84, -0.3 + i * 0.07, 7));
    for (let i = 0; i < 12; i++) { const c = cyl(0.03, 0.03, 0.008, goldS, (i % 4) * 0.05 - 0.1, 1.4, 0.2 + Math.floor(i / 4) * 0.08, 12); stash.add(c); }
    stash.add(box(0.02, 0.3, 0.24, M({ color: 0xf0f8ff, metalness: 1, roughness: 0.05 }), -0.22, 1.7, 0.1));
    // Poster: KLASSENSPRECHERWAHL (Cleo-Hinweis) zwischen Spinden und Ecke
    const pT = canvasTex(400, 560, (x, w, h) => { x.fillStyle = '#fff4d8'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a9a4a'; x.fillRect(0, 0, w, 110); x.fillStyle = '#fff'; x.font = 'bold 46px Poppins'; x.textAlign = 'center'; x.fillText('WÄHLT', w / 2, 70); x.fillStyle = '#5ac83a'; x.beginPath(); x.roundRect(110, 150, 180, 180, 40); x.fill(); x.fillStyle = '#fff'; [165, 235].forEach(cx => { x.beginPath(); x.arc(cx, 230, 30, 0, 7); x.fill(); }); x.fillStyle = '#1a1614'; [165, 235].forEach(cx => { x.beginPath(); x.arc(cx, 234, 13, 0, 7); x.fill(); }); x.strokeStyle = '#1a1614'; x.lineWidth = 8; x.beginPath(); x.arc(200, 270, 34, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke(); x.fillStyle = '#2a2a2a'; x.font = 'bold 64px Poppins'; x.fillText('CLEO', w / 2, 420); x.font = 'bold 30px Poppins'; x.fillText('KLASSENSPRECHERIN', w / 2, 480); x.fillStyle = '#d8222a'; x.fillText('★ ★ ★', w / 2, 530); });
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.4), M({ map: pT })); poster.position.set(-7.82, 3.0, 4.9); poster.rotation.y = Math.PI / 2; hall.add(poster); R0.posterP = [HALL[0] - 7.82, 3.0, HALL[2] + 4.9];
  }
  // ---------- MENSA (warm, hell): Fliesen, Theke, Tische, Pudding-Berg, Loch im Boden ----------
  const mensa = new THREE.Group(); mensa.position.set(...MENSA); add(mensa);
  { const tileT = canvasTex(256, 256, (x, w, h) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = (i + j) % 2 ? '#f4f0e4' : '#e8a84a'; x.fillRect(i * 64, j * 64, 64, 64); } }, [8, 6]);
    mensa.add(boxUV(16.4, 0.2, 12.4, M({ map: tileT, roughness: 0.35 }), 0, -0.06, 0, 16));
    const wallM = M({ map: T.plaster(0xffe48a, 3) }); mensa.add(boxUV(16, 4.6, 0.3, wallM, 0, 2.3, -6, 3)); mensa.add(boxUV(0.3, 4.6, 12, wallM, -8, 2.3, 0, 3)); mensa.add(boxUV(0.3, 4.6, 12, wallM, 8, 2.3, 0, 3)); mensa.add(boxUV(16, 4.6, 0.3, wallM, 0, 2.3, 6, 3)); mensa.add(boxUV(16, 0.2, 12, M({ map: T.plaster(0xfff6e0, 3) }), 0, 4.6, 0, 3));
    for (let x = -7; x <= 7; x += 1) mensa.add(box(0.5, 0.06, 0.06, M({ color: 0x2aa8c8 }), x, 1.2, -5.83));
    // Theke + Tabletts + Menü-Tafel
    mensa.add(box(10, 1.0, 1.0, M({ color: 0xd0d4d8, metalness: 0.7, roughness: 0.3 }), 0, 0.5, -4.6)); mensa.add(box(10, 0.06, 1.2, M({ color: 0xe8ecf0, metalness: 0.8, roughness: 0.2 }), 0, 1.02, -4.6));
    for (let i = 0; i < 5; i++) { mensa.add(box(0.8, 0.12, 0.5, M({ color: 0xc8c8c8, metalness: 0.6 }), -4 + i * 2, 1.12, -4.6)); mensa.add(sphere(0.18, M({ color: [0xffd23f, 0x8a4a22, 0xff8ab0][i % 3] }), -4 + i * 2, 1.25, -4.6, 10)); }
    const mT = canvasTex(1024, 480, (x, w, h) => { x.fillStyle = '#24402f'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23f'; x.font = 'bold 110px Poppins'; x.textAlign = 'center'; x.fillText('HEUTE:', w / 2, 140); x.fillStyle = '#fff'; x.font = 'bold 150px Poppins'; x.fillText('PUDDING', w / 2, 320); x.font = 'bold 60px Poppins'; x.fillStyle = '#ff9ad0'; x.fillText('so viel du willst', w / 2, 420); });
    mensa.add(box(5.2, 2.6, 0.1, M({ color: 0x4a2a18 }), 0, 3.0, -5.8)); const mb = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 2.35), M({ map: mT })); mb.position.set(0, 3.0, -5.74); mensa.add(mb);
    // Tische mit Bänken
    const tM = M({ map: T.planks(0xd89a5a, 1, 1, 7) }); [[-5, 1.5], [5, 1.5], [-5, 4.2], [5, 4.2]].forEach(([x, z]) => { mensa.add(box(3.2, 0.08, 1.0, tM, x, 0.78, z)); mensa.add(box(0.1, 0.78, 0.8, mats.steel, x - 1.4, 0.39, z)); mensa.add(box(0.1, 0.78, 0.8, mats.steel, x + 1.4, 0.39, z)); [-0.75, 0.75].forEach(d => mensa.add(box(3.0, 0.08, 0.35, M({ color: 0x2a8ad8 }), x, 0.46, z + d)));
      for (let k = 0; k < 3; k++) { mensa.add(cyl(0.16, 0.12, 0.08, M({ color: 0xffffff }), x - 1 + k, 0.86, z, 12)); mensa.add(sphere(0.1, M({ color: 0xffd23f }), x - 1 + k, 0.92, z, 8)); } });
    // PUDDING-BERG (Vanille + Schoko + Sahne + Kirsche) auf Riesenteller
    const pud = new THREE.Group(); pud.position.set(-1.6, 0, -1.4); mensa.add(pud); R0.pud = pud;
    pud.add(cyl(2.2, 2.0, 0.12, M({ color: 0xffffff, roughness: 0.2 }), 0, 0.06, 0, 32)); pud.add(cyl(1.3, 1.7, 1.2, M({ color: 0xffd860, roughness: 0.25, emissive: 0x3a2a00, emissiveIntensity: 0.2 }), 0, 0.72, 0, 32)); pud.add(cyl(1.0, 1.3, 0.7, M({ color: 0x7a3e18, roughness: 0.25 }), 0, 1.67, 0, 32));
    pud.add(cyl(1.05, 1.05, 0.12, M({ color: 0xa85a2a, roughness: 0.2 }), 0, 2.06, 0, 32)); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; const d = cyl(0.12, 0.08, 0.6 + (i % 3) * 0.25, M({ color: 0xa85a2a, roughness: 0.2 }), Math.cos(a) * 1.05, 1.8 - (i % 3) * 0.12, Math.sin(a) * 1.05, 10); pud.add(d); }
    pud.add(sphere(0.6, M({ color: 0xffffff, roughness: 0.5 }), 0, 2.3, 0, 16)); pud.add(sphere(0.22, M({ color: 0xd8102a, roughness: 0.15 }), 0, 2.9, 0, 14)); const stem = cyl(0.02, 0.02, 0.35, M({ color: 0x3a6a2a }), 0.06, 3.15, 0, 6); stem.rotation.z = -0.4; pud.add(stem);
    [-1, 1].forEach(s => { const sp = new THREE.Group(); sp.position.set(s * 1.9, 0.18, 0.9); sp.rotation.set(0, s, 0.2); pud.add(sp); sp.add(cyl(0.05, 0.05, 1.2, M({ color: 0xd8d8d8, metalness: 1, roughness: 0.2 }), 0, 0, 0, 8)); });
    // Loch im Boden (Moritz kommt raus)
    const mh = mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: 0x0a0604 }), 1.3, 0.03, -0.4); mh.rotation.x = -Math.PI / 2; mensa.add(mh); const mdr = mesh(new THREE.TorusGeometry(0.6, 0.16, 8, 24), M({ map: T.sand(0x5a3a1e, 1) }), 1.3, 0.02, -0.4); mdr.rotation.x = -Math.PI / 2; mensa.add(mdr);
    for (let i = 0; i < 6; i++) mensa.add(box(0.3, 0.04, 0.12, M({ color: 0xe8a84a }), 1.3 + Math.cos(i) * 0.9, 0.04, -0.4 + Math.sin(i * 1.7) * 0.8));
    [[-4, -2], [4, -2], [0, 3]].forEach(([x, z]) => { const l = new THREE.PointLight(0xffe0b0, 6, 12, 1.3); l.position.set(x, 4.2, z); mensa.add(l); mensa.add(box(1.4, 0.08, 0.4, M({ color: 0xffffff, emissive: 0xfff0d0, emissiveIntensity: 1.2 }), x, 4.48, z)); });
  }
  // ---------- GEGENÜBERSTELLUNG (Krimi-Wand mit Größenlinien, drei Spots) ----------
  const line = new THREE.Group(); line.position.set(...LINE); add(line);
  { const lT = canvasTex(1024, 512, (x, w, h) => { x.fillStyle = '#3a4250'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,0.55)'; x.fillStyle = 'rgba(255,255,255,0.7)'; x.font = 'bold 22px Poppins';
      for (let i = 0; i <= 20; i++) { const y = h - i * h / 20; x.lineWidth = i % 4 === 0 ? 4 : 2; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); if (i % 4 === 0) { x.fillText(`${i * 10}`, 10, y - 6); x.fillText(`${i * 10}`, w - 60, y - 6); } } });
    const lw = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), M({ map: lT, roughness: 0.9 })); lw.position.set(0, 2.0, -2.9); line.add(lw); line.add(box(8.4, 4.4, 0.2, M({ color: 0x1a1e26 }), 0, 2.0, -3.05));
    line.add(boxUV(12, 0.2, 10, M({ map: T.stone(0x3a3a40, 2), roughness: 0.6 }), 0, -0.06, 0, 3)); [-1, 1].forEach(s => line.add(box(0.3, 4.6, 10, M({ color: 0x14161c }), s * 6, 2.3, 0))); line.add(box(12, 0.2, 10, M({ color: 0x14161c }), 0, 4.6, 0));
    const VT = canvasTex(1024, 160, (x, w, h) => { x.fillStyle = '#d8222a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 110px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.letterSpacing = '12px'; x.fillText('VERDÄCHTIGE', w / 2, h / 2 + 6); });
    const vs = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.66), M({ map: VT, emissive: 0xffffff, emissiveMap: VT, emissiveIntensity: 0.25 })); vs.position.set(0, 4.15, -2.8); line.add(vs);
    R0.lineSpots = []; [-2.2, 0, 2.2].forEach((x, i) => { const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5), M({ map: label(String(i + 1), { bg: '#ffffff', color: '#1a1a1a', size: 200, w: 256, h: 192 }) })); pl.position.set(x, 3.35, -2.78); line.add(pl);
      const sp = new THREE.SpotLight(0xfff4e0, 45, 9, 0.38, 0.5, 1.2); sp.position.set(x, 4.4, 0.8); sp.target.position.set(x, 1.0, -2.0); line.add(sp, sp.target); R0.lineSpots.push(sp);
      const fd = mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.02, 24), M({ color: 0xffffff, emissive: 0xfff0d0, emissiveIntensity: 0.15, roughness: 0.6 }), x, 0.01, -2.0); line.add(fd); });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.3), M({ map: label('?', { bg: 'none', color: '#ffd23f', size: 300, w: 256, h: 320, stroke: 14, strokeColor: '#1a1a1a' }), transparent: true, emissive: 0xffd23f, emissiveIntensity: 0.2 })); q.position.set(2.2, 1.5, -2.6); line.add(q); R0.lineQ = q;
  }


  // ---------- Requisiten ----------
  const R = R0; const props = [];
  const P = (o) => { add(o); props.push(o); return o; };
  // Goldpokal „Goldene Pfote“ (Ursprung = Unterkante)
  R.pokal = (() => { const g = new THREE.Group(); const pts = [[0.0, 0], [0.16, 0], [0.16, 0.05], [0.07, 0.09], [0.045, 0.16], [0.045, 0.3], [0.09, 0.34], [0.2, 0.42], [0.24, 0.56], [0.25, 0.7], [0.27, 0.72], [0.0, 0.72]].map(([a, b]) => new THREE.Vector2(a, b));
    const gm = M({ color: 0xffc81e, metalness: 0.95, roughness: 0.18, emissive: 0x6a4a00, emissiveIntensity: 0.25 }); const cup = mesh(new THREE.LatheGeometry(pts, 36), gm); g.add(cup);
    [-1, 1].forEach(s => { const h = mesh(new THREE.TorusGeometry(0.1, 0.025, 8, 18, Math.PI * 1.2), gm, s * 0.27, 0.56, 0); h.rotation.z = s > 0 ? -Math.PI * 0.6 : Math.PI * 0.4; g.add(h); });
    g.add(box(0.36, 0.1, 0.36, darkWood, 0, -0.05, 0)); const paw = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), M({ color: 0x8a5a10, metalness: 0.8, roughness: 0.3 })); paw.position.set(0, 0.5, 0.215); g.add(paw); return P(g); })();
  R.lupe = (() => { const g = new THREE.Group(); g.add(mesh(new THREE.TorusGeometry(0.09, 0.015, 8, 24), M({ color: 0xffc81e, metalness: 0.9, roughness: 0.25 }))); const gl = mesh(new THREE.CircleGeometry(0.085, 24), M({ color: 0xcfeaff, roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide })); g.add(gl); g.add(cyl(0.015, 0.018, 0.18, darkWood, 0, -0.18, 0, 8)); return P(g); })();
  // Kamera auf Stativ (Schulfoto)
  R.camera = (() => { const g = new THREE.Group(); [0, 2.1, 4.2].forEach(a => { const l = cyl(0.025, 0.025, 1.5, M({ color: 0x1a1a1a }), Math.sin(a) * 0.25, 0.7, Math.cos(a) * 0.25, 6); l.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); g.add(l); }); g.add(box(0.36, 0.26, 0.2, M({ color: 0x2a2a2a }), 0, 1.5, 0)); const ob = cyl(0.08, 0.09, 0.14, M({ color: 0x111111 }), 0, 1.5, 0.15, 14); ob.rotation.x = Math.PI / 2; g.add(ob); return P(g); })();
  // Effekte: Blitz (Sprite), Glitzer-Funken, Pfeil-Glanz
  R.flash = P(new THREE.Sprite(glowM('255,255,255', '255,230,160'))); R.flash2 = P(new THREE.Sprite(glowM('255,255,240', '255,220,120')));
  R.setFlash = (p, s = 2, sp = R.flash) => { sp.visible = true; sp.position.set(...p); sp.scale.set(s, s, 1); };
  const NS = 240; const sparks = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.03), new THREE.MeshBasicMaterial({ color: 0xfff6c0 }), NS); sparks.frustumCulled = false; add(sparks); const ssd = Array.from({ length: NS }, () => [r(), r(), r(), r()]);
  const sm4 = new THREE.Matrix4(), sq = new THREE.Quaternion(), sv = new THREE.Vector3(), ss = new THREE.Vector3();
  R.setSparks = (c, t, rad = 1, n = NS, sz = 1, col = 0xfff6c0) => { sparks.visible = true; sparks.material.color.set(col); sparks.count = n; for (let i = 0; i < n; i++) { const [a, b, d, e] = ssd[i]; const ang = a * 6.28 + t * (0.6 + b), rr = rad * (0.3 + d * 0.7); sv.set(c[0] + Math.cos(ang) * rr, c[1] + (((e + t * 0.25 * (0.5 + b)) % 1) - 0.5) * rad * 1.6, c[2] + Math.sin(ang) * rr); const pulse = sz * (0.6 + 0.6 * Math.abs(Math.sin(t * 6 + i))); ss.setScalar(pulse); sq.setFromAxisAngle(sv.clone().normalize(), t * 3 + i); sm4.compose(sv, sq, ss); sparks.setMatrixAt(i, sm4); } sparks.instanceMatrix.needsUpdate = true; };
  // Erdbrocken (Maulwurf kommt raus)
  const dirtP = M({ map: T.sand(0x5a3a1e, 1), roughness: 1 }); R.clods = Array.from({ length: 10 }, () => P(sphere(0.07, dirtP, 0, 0, 0, 6)));
  // Pudding-Klecks auf Moritz' Helm
  R.blob = P(sphere(0.14, M({ color: 0xffd860, roughness: 0.25 }), 0, 0, 0, 12));

  // ---------- Figuren ----------
  const ich = animal(CAST.ich, KID), hugo = animal(CAST.hugo, KID), elsa = animal(CAST.elsa, KID), moritz = animal(CAST.moritz, KID), cleo = animal(CAST.cleo, KID), uhl = animal(CAST.uhl, 1.1);
  const kids = EXTRAS.map(k => animal(k, KID));
  const all = [ich, hugo, elsa, moritz, cleo, uhl, ...kids]; all.forEach(a => scene.add(a));
  R.camoM = camoM;
  Object.assign(R, { world, sch, hall, mensa, line, ich, hugo, elsa, moritz, cleo, uhl, kids, all, mats, sparks });
  function reset() {
    sch.visible = true; sparks.visible = false;
    props.forEach(p => { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.scale.setScalar(1); });
    R.lockers.forEach(d => d.rotation.y = 0); R.hallDoor.rotation.y = 0; R.lineQ.visible = true; R.lineSpots.forEach(s => s.intensity = 45); R.spot.intensity = 60; R.cone.visible = true;
    cleo.userData.setCamo(false, camoM); all.forEach(a => { if (a.userData.tail) { a.userData.tail.visible = true; a.userData.tail.rotation.set(0, 0, 0); } });
    all.forEach(a => { a.visible = false; a.rotation.order = 'YXZ'; a.rotation.set(0, 0, 0); a.position.set(0, -100, 0); a.scale.setScalar(a.userData.sc); a.userData.torso.rotation.set(0, 0, 0); a.userData.head.rotation.set(0, 0, 0); a.userData.legs.forEach(l => l.rotation.set(0, 0, 0)); a.userData.arms.forEach(l => l.rotation.set(0, 0, 0)); pose(a, {}); a.userData.hip.position.y = 2 * S; a.userData.setMouthOpen(false); a.userData.setFace(a.userData.defFace); });
  }
  reset();
  return { R, reset };
}
