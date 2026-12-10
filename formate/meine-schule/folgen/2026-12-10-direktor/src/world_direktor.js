// Welt „Schule zum Goldenen Los“ (Folge 16, B1 Switch-up, Ich = Star) – komplett neu entworfen (BAUKASTEN 5b):
// moderne, weiße Schule mit türkis-korallen Fensterbändern, in der Mitte der runde Losturm mit riesiger gläserner Lostrommel (bunte Lose)
// auf goldenem Gestell, darunter der Direktor-Balkon mit Mikro + rotem Teppich, Lautsprecher-Trichter überall im Hof.
// Nach „Dritte Durchsage“: zwei gelb/rote Röhrenrutschen aus den Fenstern in den Hof. Mensa-Pavillon rechts, Basketballplatz links.
// Innenräume weit weg: Chefbüro (x = 400), Klassenzimmer (x = 400, z = -120), Mensa (x = -400).
export const S = 0.36, KID = 0.85;
import * as THREE from 'three';
import { createAvatar, pose } from './avatar.js';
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

// ---------- Besetzung ----------
// Ich (Leo): knallroter Hoodie mit Krone, weiße Sneaker mit gelber Sohle, später goldene Krawatte. Herr Bock: grauer Anzug, Schnauzer, Brille.
export const CAST = {
  ich:   { skin: 0xf0c49a, face: 'grin', hair: { style: 'spiky', color: 0x6a3a1a }, top: { type: 'hoodie', color: 0xe8202a, print: 'star', printColor: 0xffd23f }, bottom: { type: 'jogger', color: 0x22242c, stripe: 0xffd23f }, shoes: { color: 0xffffff, sole: 0xffc81e } },
  bock:  { skin: 0xf0c8a8, face: 'grim', hair: { style: 'fringe', color: 0xb8b8b8 }, top: { type: 'shirt', color: 0xf4f4f4, tie: 0x2a3a6a }, bottom: { type: 'slacks', color: 0x4a4e58 }, shoes: { color: 0x2a1a10, sole: 0x1a1008 }, glasses: 0x2a2a2a, brows: 0x9a9a9a, mustache: 0xa8a8a8, jacket: 0x5a5e6a },
  insp:  { skin: 0xe8c0a0, face: 'grim', hair: { style: 'bun', color: 0x2a1a14 }, top: { type: 'coat', color: 0x4a2a6a }, bottom: { type: 'skirt', color: 0x2a2a34 }, shoes: { color: 0x111111, sole: 0x111111, tights: 0x2a2a34 }, glasses: 0xc8a050 },
  mama:  { skin: 0xf0c49a, face: 'smile', hair: { style: 'ponytail', color: 0x6a3a1a }, top: { type: 'sweater', color: 0x2aa86a, inner: 0xffffff }, bottom: { type: 'jeans', color: 0x3a5a8a }, shoes: { color: 0xffffff, sole: 0x2aa86a } },
  hm:    { skin: 0xd8a07a, face: 'smile', hair: { style: 'curly', color: 0x2a1a10 }, top: { type: 'flannel', color: 0x2a6ad8, inner: 0x222222 }, bottom: { type: 'cargo', color: 0x4a4a3a }, shoes: { color: 0x3a2214, sole: 0x2a1a10 } },
};
const KIDS = [
  { skin: 0xf2d0b0, face: 'smile', hair: { style: 'ponytail', color: 0xc8401a }, top: { type: 'tee', color: 0xff5aa8, print: 'star', printColor: 0xffffff }, bottom: { type: 'jeans', color: 0x3a5a8a }, shoes: { color: 0xffffff, sole: 0xff5aa8 } },
  { skin: 0x8a5a3a, face: 'smile', hair: { style: 'fringe', color: 0x1a1008 }, top: { type: 'jacket', color: 0x2a9a4a, kind: 'cotton', inner: 0xffffff }, bottom: { type: 'jogger', color: 0x2a2a30, stripe: 0xffffff }, shoes: { color: 0x111111, sole: 0x3ac85a } },
  { skin: 0xe8c0a0, face: 'smile', hair: { style: 'long', color: 0x2a1a10 }, top: { type: 'hoodie', color: 0x8a4fd0, print: 'moon', printColor: 0xffffff }, bottom: { type: 'skirt', color: 0x2a2a34 }, shoes: { color: 0xffffff, sole: 0x8a4fd0, tights: 0x2a2a34 } },
  { skin: 0xf0c49a, face: 'smile', hair: { style: 'curly', color: 0x3a2010 }, top: { type: 'flannel', color: 0xff8a12, inner: 0x222222 }, bottom: { type: 'shorts', color: 0x2a2a34, stripe: 0xffd23f }, shoes: { color: 0xffd23f, sole: 0xffffff } },
  { skin: 0xc89068, face: 'smile', hair: { style: 'bun', color: 0x1a1008 }, top: { type: 'tee', color: 0x1fb8d8, print: 'bolt', printColor: 0xffd23f }, bottom: { type: 'cargo', color: 0x5a5a40 }, shoes: { color: 0xffffff, sole: 0x1fb8d8 } },
  { skin: 0xf2d0b0, face: 'smile', hair: { style: 'swoop', color: 0xe8c060 }, top: { type: 'sweater', color: 0xffd23f, inner: 0xffffff }, bottom: { type: 'jeans', color: 0x2a3a5a }, shoes: { color: 0x2a2a2a, sole: 0xff3b3b } },
  { skin: 0x8a5a3a, face: 'smile', hair: { style: 'ponytail', color: 0x1a1008 }, top: { type: 'hoodie', color: 0x1f5ad8, zip: true }, bottom: { type: 'jogger', color: 0x3a3a44, stripe: 0xffffff }, shoes: { color: 0xffffff, sole: 0x1f5ad8 } },
  { skin: 0xf0c49a, face: 'smile', hair: { style: 'spiky', color: 0x1a1a1a }, top: { type: 'tee', color: 0x3ac85a, print: 'star', printColor: 0xffffff }, bottom: { type: 'shorts', color: 0x2a2a34 }, shoes: { color: 0x111111, sole: 0xffffff } },
  { skin: 0xe8c0a0, face: 'smile', hair: { style: 'long', color: 0xe8c060 }, top: { type: 'jacket', color: 0xff5a3a, kind: 'cotton', inner: 0xffffff }, bottom: { type: 'jeans', color: 0x2a3a5a }, shoes: { color: 0xffffff, sole: 0xff5a3a } },
  { skin: 0xc89068, face: 'smile', hair: { style: 'fringe', color: 0x3a2010 }, top: { type: 'hoodie', color: 0x2ac8a8, print: 'moon', printColor: 0xffffff }, bottom: { type: 'cargo', color: 0x3a3a30 }, shoes: { color: 0xffd23f, sole: 0xffffff } },
];
export const OFFICE = [400, 0, 0], CLASS = [400, 0, -120], MENSA = [-400, 0, 0];
export const TOWER = [0, 0, -4], BALC = [0, 8.4, 4.4], DESKS = [[-3.2, -2.6], [0, -2.6], [3.2, -2.6], [-3.2, 0.4], [0, 0.4], [3.2, 0.4]];
export const SLIDE_A = [-17, 0, 6], SLIDE_B = [17, 0, 6];

function avatar(spec, sc = 1) {
  const a = createAvatar(spec); a.scale.setScalar(sc); a.userData.sc = sc; const H = a.userData.head; const U = a.userData.torso;
  const mm = (c, o = {}) => M({ color: c, roughness: 0.8, ...o });
  if (spec.mustache) { const m = mm(spec.mustache); [-1, 1].forEach(s => { const b = box(0.42 * S, 0.16 * S, 0.12 * S, m, s * 0.2 * S, 0.5 * S, 0.66 * S, 0.03 * S); b.rotation.z = s * -0.25; H.add(b); }); }
  if (spec.brows) { const m = mm(spec.brows); [-1, 1].forEach(s => { const b = box(0.36 * S, 0.1 * S, 0.1 * S, m, s * 0.28 * S, 0.98 * S, 0.66 * S, 0.02 * S); b.rotation.z = s * 0.3; H.add(b); }); }
  // Sakko (offen) über dem Hemd
  if (spec.jacket) { const jm = M({ color: spec.jacket, roughness: 0.75 }); [-1, 1].forEach(s => { U.add(box(0.62 * S, 2.0 * S, 1.06 * S, jm, s * 0.72 * S, 1.0 * S, 0, 0.04 * S)); const lp = box(0.3 * S, 0.8 * S, 0.08 * S, jm, s * 0.36 * S, 1.55 * S, 0.55 * S, 0.02 * S); lp.rotation.z = s * 0.35; U.add(lp); });
    a.userData.arms.forEach(arm => arm.children.slice(0, 1).forEach(c => { c.material = jm; })); }
  // goldene Krawatte (umschaltbar)
  { const gm = M({ color: 0xffc81e, metalness: 0.75, roughness: 0.28, emissive: 0x6a4a00, emissiveIntensity: 0.35 }); const g = new THREE.Group(); g.position.set(0, 0, 0.56 * S); U.add(g);
    g.add(box(0.3 * S, 0.24 * S, 0.12 * S, gm, 0, 1.78 * S, 0.02 * S, 0.04 * S)); const bl = box(0.42 * S, 1.25 * S, 0.06 * S, gm, 0, 1.0 * S, 0.0, 0.03 * S); g.add(bl);
    const tip = mesh(new THREE.ConeGeometry(0.3 * S, 0.3 * S, 4), gm, 0, 0.26 * S, 0.0); tip.rotation.set(0, Math.PI / 4, Math.PI); tip.scale.z = 0.2; g.add(tip); g.visible = false; a.userData.gtie = g; }
  return a;
}

export function build(E) {
  const { scene } = E; const r = rng(141);
  const mats = {
    grass: M({ map: T.grass(0x4fb83a, 1), roughness: 0.95 }), paving: M({ map: T.stone(0xb8b4ac, 1), roughness: 0.9 }), asphalt: M({ map: T.gravel(0x4a4e54, 1), roughness: 0.95 }), walk: M({ map: T.stone(0xc8c4bc, 1), roughness: 0.9 }),
    white: M({ color: 0xffffff, roughness: 0.6 }), black: new THREE.MeshBasicMaterial({ color: 0x111111 }), steel: M({ color: 0x5a6470, metalness: 0.7, roughness: 0.4 }), trim: M({ color: 0xd8d8d4, roughness: 0.6 }),
    gold: M({ color: 0xffc81e, metalness: 0.85, roughness: 0.25, emissive: 0x6a4a00, emissiveIntensity: 0.3 }), leaves: M({ map: T.leaves(0x3fa83a), roughness: 0.9 }), bark: M({ map: T.bark(0x6a4a2e, 1, 2) }),
    red: M({ color: 0xd8222a, roughness: 0.6 }), wood: M({ map: T.planks(0x8a5a32, 1, 1, 3) }), darkwood: M({ map: T.planks(0x5a3a22, 1, 1, 5) }), hay: M({ map: T.sand(0xe8c860, 1), roughness: 1 }),
  };
  const world = new THREE.Group(); scene.add(world);
  const add = (o) => { world.add(o); return o; };
  const plane = (w, d, m, x, y, z, rx = w / 4, rz = d / 4, parent = world) => { const g = new THREE.PlaneGeometry(w, d); const p = mesh(g, m, x, y, z); p.rotation.x = -Math.PI / 2; p.castShadow = false; if (m.map) { p.material = m.clone(); p.material.map = m.map.clone(); p.material.map.needsUpdate = true; p.material.map.repeat.set(rx, rz); } parent.add(p); return p; };
  const glowM = (c0, c1) => new THREE.SpriteMaterial({ map: glowTex(c0, c1), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const tree = (x, z, s = 1, parent = world) => { const t = new THREE.Group(); t.position.set(x, 0, z); t.add(cyl(0.25 * s, 0.38 * s, 3.5 * s, mats.bark, 0, 1.75 * s, 0, 10)); [[0, 4.6, 0, 2.1], [1.1, 4.0, 0.5, 1.5], [-1.0, 4.1, -0.4, 1.6], [0.3, 5.5, -0.4, 1.4], [-0.4, 4.9, 0.9, 1.3]].forEach(([a, b, c, rr]) => t.add(sphere(rr * s, mats.leaves, a * s, b * s, c * s, 12))); parent.add(t); return t; };
  const R = {}; const props = [];
  const P = (o) => { add(o); props.push(o); return o; };
  const txt = (s, o = {}) => new THREE.Mesh(new THREE.PlaneGeometry(o.pw ?? 4, o.ph ?? 1), M({ map: label(s, { w: 1024, h: 256, size: 150, ...o }), transparent: o.bg === 'none', roughness: 0.6, ...(o.em ? { emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 } : {}) }));

  // ================= SCHULE ZUM GOLDENEN LOS =================
  // Look: sonniger Morgen, strahlend weiße moderne Schule, Fensterbänder abwechselnd türkis und koralle, goldene Akzente.
  // Wiedererkennung: (1) gläserne Lostrommel mit hunderten bunten Losen auf dem Turm, (2) Direktor-Balkon mit rotem Teppich + goldenem Mikro,
  // (3) gelbe/rote Röhrenrutschen aus den Fenstern (ab „Dritte Durchsage“) + Lautsprecher-Trichter im Hof.
  const sch = new THREE.Group(); add(sch); R.sch = sch;
  const whiteM = M({ map: T.plaster(0xf6f4ee, 1), roughness: 0.85 });
  // Fassaden-Kachel: weiße Wand, breites Fensterband mit farbigem Rahmen und Sonnenschutz-Lamellen
  const bandT = (col, seed) => canvasTex(256, 256, (x, w, h) => { const rr = rng(seed); x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(${rr() < 0.5 ? '255,255,255' : '80,80,90'},${rr() * 0.05})`; x.fillRect(rr() * w, rr() * h, 2, 2); }
    x.fillStyle = col; x.fillRect(0, 70, w, 120); const g = x.createLinearGradient(0, 80, 0, 180); g.addColorStop(0, '#a8d8f8'); g.addColorStop(1, '#5a8ab8'); x.fillStyle = g; x.fillRect(10, 82, w - 20, 96);
    x.fillStyle = col; x.fillRect(124, 82, 8, 96); x.fillStyle = 'rgba(255,255,255,0.32)'; x.beginPath(); x.moveTo(20, 176); x.lineTo(60, 84); x.lineTo(80, 84); x.lineTo(40, 176); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 4; k++) x.fillRect(10, 86 + k * 8, w - 20, 2);   // Jalousie oben
    x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(0, 190, w, 8); });
  const facA = M({ map: bandT('#1fb8b0', 3), roughness: 0.7 }), facB = M({ map: bandT('#ff6a4a', 4), roughness: 0.7 });
  function wing(w, h, d, fac) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); if (ay > 0.5) { uv.setXY(i, uv.getX(i) * w / 8, uv.getY(i) * d / 8); continue; } const sx = ax > 0.5 ? d : w; uv.setXY(i, uv.getX(i) * sx / 4, uv.getY(i) * h / 4.2); }
    const m = new THREE.Mesh(g, [fac, fac, mats.roofTop, mats.roofTop, fac, fac]); m.castShadow = m.receiveShadow = true; return m; }
  mats.roofTop = M({ map: T.gravel(0xb8b8b0, 1), roughness: 0.95 });
  // Flügel links (türkis), rechts (koralle), je 3 Geschosse à 4,2 m; Attika + Dachaufbauten
  [[-1, facA], [1, facB]].forEach(([s, fac]) => { const wg = wing(22, 12.6, 15, fac); wg.position.set(s * 17, 6.3, -13.5); sch.add(wg);
    sch.add(box(22.4, 0.8, 15.4, whiteM, s * 17, 13.0, -13.5)); sch.add(box(4, 2, 3, mats.steel, s * 22, 14.2, -16)); sch.add(box(2.5, 1.2, 2.5, mats.steel, s * 12, 13.9, -18));
    for (let k = 0; k < 6; k++) { const sp = box(2.0, 0.06, 1.2, M({ color: 0x2a3a5a, metalness: 0.5, roughness: 0.3 }), s * (10 + k * 2.3), 13.55, -10); sp.rotation.x = -0.35; sch.add(sp); }   // Solarpaneele
    // Geschossbänder in Weiß + farbige Stützen am Erdgeschoss
    [4.2, 8.4].forEach(y => sch.add(box(22.2, 0.35, 0.4, whiteM, s * 17, y, -5.9)));
    for (let x = 7; x <= 27; x += 4) sch.add(box(0.5, 4.2, 0.5, M({ color: s < 0 ? 0x1fb8b0 : 0xff6a4a, roughness: 0.6 }), s * x, 2.1, -5.6)); });
  // Rückflügel (Sporthalle) + Seitenflügel, damit hinten nichts offen ist
  { const sh = wing(60, 10, 18, M({ map: bandT('#ffc81e', 6), roughness: 0.7 })); sh.position.set(0, 5, -29); sch.add(sh); sch.add(box(60.4, 0.6, 18.4, whiteM, 0, 10.3, -29));
    [-1, 1].forEach(s => { const sw = wing(12, 8.4, 20, s < 0 ? facA : facB); sw.position.set(s * 34, 4.2, -20); sch.add(sw); sch.add(box(12.4, 0.6, 20.4, whiteM, s * 34, 8.7, -20)); }); }
  // Losturm in der Mitte (rund, weiß mit goldenen Ringen), Eingang unten, Balkon im 2. OG, oben die Lostrommel
  { const tw = new THREE.Group(); tw.position.set(...TOWER); sch.add(tw); R.tower = tw;
    tw.add(cyl(6.2, 6.4, 18, whiteM, 0, 9, 0, 40)); [4.2, 8.4, 12.6, 17.6].forEach(y => tw.add(cyl(6.45, 6.45, 0.35, mats.gold, 0, y, 0, 40)));
    // Fensterschlitze rundum
    for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; if (Math.abs(Math.sin(a)) < 0.35 && Math.cos(a) > 0) continue; [10.5, 14.8].forEach(y => { const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.6), M({ color: 0x7ab0e0, roughness: 0.15, metalness: 0.4 })); wn.position.set(Math.sin(a) * 6.42, y, Math.cos(a) * 6.42); wn.rotation.y = a; tw.add(wn); }); }
    // Eingang: Glasportal mit goldenem Rahmen
    tw.add(box(7.2, 4.4, 0.4, mats.gold, 0, 2.2, 6.2)); tw.add(box(6.4, 3.8, 0.3, M({ color: 0x8ac0e8, roughness: 0.08, metalness: 0.5, emissive: 0x2a4a6a, emissiveIntensity: 0.2 }), 0, 1.95, 6.36)); tw.add(box(0.15, 3.8, 0.35, mats.gold, 0, 1.95, 6.42));
    tw.add(box(9, 0.3, 4, whiteM, 0, 4.6, 7.6)); // Vordach
    // Direktor-Balkon (halbrund) mit goldenem Geländer, rotem Teppich, Mikro
    const bp = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 0.5, 32, 1, false, -Math.PI / 2, Math.PI), whiteM); bp.position.set(0, 8.15, 6.0); bp.castShadow = bp.receiveShadow = true; tw.add(bp);
    for (let k = 0; k <= 16; k++) { const a = -Math.PI / 2 + k / 16 * Math.PI; tw.add(cyl(0.05, 0.05, 1.1, mats.gold, Math.sin(a) * 4.0, 8.95, 6.0 + Math.cos(a) * 4.0, 6)); }
    const rl = new THREE.Mesh(new THREE.TorusGeometry(4.0, 0.08, 8, 40, Math.PI), mats.gold); rl.rotation.set(Math.PI / 2, 0, 0); rl.position.set(0, 9.5, 6.0); rl.rotation.z = Math.PI; tw.add(rl);
    // Teppich hängt über die Brüstung
    const carT = canvasTex(256, 512, (x, w, h) => { x.fillStyle = '#c8141c'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffc81e'; x.fillRect(16, 0, 14, h); x.fillRect(w - 30, 0, 14, h); x.font = 'bold 150px Poppins'; x.textAlign = 'center'; x.fillText('★', w / 2, 300); });
    const cp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 4.0), M({ map: carT, roughness: 0.9, side: THREE.DoubleSide })); cp.position.set(0, 6.4, 10.25); tw.add(cp);
    tw.add(box(2.4, 0.05, 4.0, M({ map: carT, roughness: 0.9 }), 0, 8.43, 7.9));
    // Balkontür
    tw.add(box(2.6, 3.4, 0.2, M({ color: 0x8ac0e8, roughness: 0.08, metalness: 0.5 }), 0, 10.1, 6.18)); tw.add(box(3.0, 0.2, 0.3, mats.gold, 0, 11.9, 6.2));
    // goldener Mikro-Ständer vorn auf dem Balkon
    const mic = new THREE.Group(); mic.position.set(0, 8.4, 9.3); tw.add(mic); R.balcMic = mic; mic.add(cyl(0.25, 0.3, 0.06, mats.gold, 0, 0.03, 0, 16)); mic.add(cyl(0.03, 0.03, 1.4, mats.gold, 0, 0.72, 0, 8)); const mh = cyl(0.07, 0.05, 0.35, mats.gold, 0, 1.45, 0.1, 10); mh.rotation.x = -1.0; mic.add(mh); mic.add(sphere(0.11, M({ color: 0x2a2a2a, roughness: 0.4 }), 0, 1.55, 0.24, 12));
    // Schild SCHULE ZUM GOLDENEN LOS – groß, über dem Balkon, mit Lose-Kugeln
    const sgT = canvasTex(2048, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1fb8b0'); g.addColorStop(1, '#128a88'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffc81e'; x.lineWidth = 26; x.strokeRect(14, 14, w - 28, h - 28);
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.font = 'bold 170px Poppins'; x.fillText('SCHULE ZUM', w / 2, 150); x.fillStyle = '#ffd84a'; x.strokeStyle = '#8a5a00'; x.lineWidth = 10; x.font = 'bold 230px Poppins'; x.strokeText('GOLDENEN LOS', w / 2, 345); x.fillText('GOLDENEN LOS', w / 2, 345);
      ['#ff5a5a', '#ffd23f', '#3ac85a', '#2a8ad8', '#ff5aa8'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(110 + (i % 2) * 40, 120 + i * 60, 26, 0, 7); x.fill(); x.beginPath(); x.arc(w - 110 - (i % 2) * 40, 120 + i * 60, 26, 0, 7); x.fill(); }); });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(17, 4.25), M({ map: sgT, roughness: 0.5, emissive: 0xffffff, emissiveMap: sgT, emissiveIntensity: 0.12 })); sg.position.set(0, 15.0, 6.9); tw.add(sg); tw.add(box(17.5, 4.7, 0.3, mats.gold, 0, 15.0, 6.7));
    [-7, 7].forEach(x => tw.add(box(0.4, 4.5, 0.6, mats.steel, x, 15, 6.4)));
    // Lostrommel oben: goldenes Gestell, Glaskugel mit bunten Losen, Kurbelrad, Ausgaberinne
    const dr = new THREE.Group(); dr.position.set(0, 25.5, 0); tw.add(dr); R.drumG = dr;
    tw.add(cyl(6.6, 6.6, 0.8, whiteM, 0, 18.4, 0, 40)); tw.add(cyl(3.2, 4.2, 1.6, mats.gold, 0, 19.6, 0, 32));
    [-1, 1].forEach(s => { const leg = box(0.6, 7, 0.6, mats.gold, s * 6.0, 22.6, 0); leg.rotation.z = s * 0.12; tw.add(leg); tw.add(cyl(0.7, 0.7, 0.6, mats.gold, s * 5.6, 25.5, 0, 16).rotateZ(Math.PI / 2)); });
    const spin = new THREE.Group(); dr.add(spin); R.drum = spin;
    const glass = new THREE.Mesh(new THREE.SphereGeometry(5.2, 40, 24), new THREE.MeshPhysicalMaterial({ color: 0xe8f6ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.28, depthWrite: false, clearcoat: 1 })); spin.add(glass);
    [0, 1, 2].forEach(i => { const rg = new THREE.Mesh(new THREE.TorusGeometry(5.25, 0.14, 8, 64), mats.gold); rg.rotation.y = i * Math.PI / 3; spin.add(rg); });
    const ballCols = [0xff3b3b, 0xffd23f, 0x3ac85a, 0x2a8ad8, 0xff5aa8, 0xff8a12, 0xffffff, 0x8a4fd0];
    const NB = 260; const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 12, 8), M({ color: 0xffffff, roughness: 0.3 }), NB); const rb = rng(21); const m4 = new THREE.Matrix4();
    for (let i = 0; i < NB; i++) { let p; do { p = new THREE.Vector3((rb() - 0.5) * 9, (rb() - 0.5) * 9, (rb() - 0.5) * 9); } while (p.length() > 4.5 || p.y > 1.2 + (p.x * 0.2)); m4.makeTranslation(p.x, p.y, p.z); balls.setMatrixAt(i, m4); balls.setColorAt(i, new THREE.Color(ballCols[i % 8])); }
    balls.castShadow = true; spin.add(balls); R.balls = balls;
    const crank = new THREE.Group(); crank.position.set(6.4, 0, 0); dr.add(crank); R.crank = crank; const wh = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.16, 8, 32), mats.gold); wh.rotation.y = Math.PI / 2; crank.add(wh);
    for (let k = 0; k < 6; k++) { const sp = box(0.12, 4, 0.12, mats.gold, 0, 0, 0); sp.rotation.x = k * Math.PI / 6; crank.add(sp); }
    // Rinne, aus der das Los rollt (vorn, Richtung Balkon)
    const ch = box(0.9, 0.3, 6, mats.gold, 0, 19.6, 4.0); ch.rotation.x = 0.55; tw.add(ch);
  }
  // Lautsprecher-Trichter (für die Durchsagen) an Masten im Hof + an der Fassade
  const hornM = M({ color: 0xd8dce0, metalness: 0.6, roughness: 0.35 });
  const horn = (x, y, z, ry, parent = sch) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); const c = mesh(new THREE.CylinderGeometry(0.55, 0.12, 1.2, 16, 1, true), M({ color: 0xd8dce0, metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide }), 0, 0, 0.5); c.rotation.x = Math.PI / 2; g.add(c); g.add(cyl(0.18, 0.18, 0.4, mats.steel, 0, 0, -0.2, 10).rotateX(Math.PI / 2)); return g; };
  R.horns = [];
  [[-12, 14], [12, 14], [-12, 26], [12, 26]].forEach(([x, z]) => { sch.add(cyl(0.12, 0.15, 7, mats.steel, x, 3.5, z, 8)); R.horns.push(horn(x, 6.6, z + 0.2, x < 0 ? 0.5 : -0.5), horn(x, 6.6, z - 0.2, x < 0 ? 0.5 + Math.PI : -0.5 + Math.PI)); });
  [-26, -10, 10, 26].forEach(x => R.horns.push(horn(x, 11.2, -5.5, 0)));
  // Hof: helles Pflaster, aufgemaltes Spielfeld mit großem Los-Kreis, Beete, Bänke, Bäume, Fahrradständer
  { const pav = M({ map: T.stone(0xe4dfd4, 1), roughness: 0.85 }); plane(64, 40, pav, 0, 0.03, 14, 14, 9, sch);
    const yardT = canvasTex(1024, 1024, (x, w, h) => { x.clearRect(0, 0, w, h); x.lineWidth = 26; x.strokeStyle = '#ffc81e'; x.beginPath(); x.arc(512, 512, 420, 0, 7); x.stroke(); x.strokeStyle = '#1fb8b0'; x.beginPath(); x.arc(512, 512, 330, 0, 7); x.stroke();
      ['#ff5a5a', '#ffd23f', '#3ac85a', '#2a8ad8', '#ff5aa8', '#ff8a12', '#8a4fd0', '#1fb8b0'].forEach((c, i) => { const a = i / 8 * Math.PI * 2; x.fillStyle = c; x.beginPath(); x.arc(512 + Math.cos(a) * 375, 512 + Math.sin(a) * 375, 34, 0, 7); x.fill(); });
      x.fillStyle = '#ff6a4a'; x.font = 'bold 230px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LOS!', 512, 520); });
    const yp = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), M({ map: yardT, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false })); yp.rotation.x = -Math.PI / 2; yp.position.set(0, 0.05, 18); sch.add(yp);
    // Beete + Bäume + Bänke
    [[-24, 12], [24, 12], [-24, 26], [24, 26]].forEach(([x, z]) => { sch.add(box(6, 0.5, 3, M({ map: T.planks(0x8a5a32, 2, 1, 4) }), x, 0.25, z)); sch.add(box(5.6, 0.1, 2.6, M({ map: T.leaves(0x3fa83a), roughness: 1 }), x, 0.52, z)); for (let k = 0; k < 7; k++) sch.add(sphere(0.25, M({ color: [0xff5a5a, 0xffd23f, 0xff5aa8, 0xffffff][k % 4], roughness: 0.8 }), x - 2.4 + k * 0.8, 0.7, z + (k % 2 - 0.5) * 1.2, 8)); tree(x, z + (z < 20 ? -3 : 3), 0.8, sch); });
    [[-6, 8], [6, 8], [-6, 29], [6, 29]].forEach(([x, z]) => { sch.add(box(3, 0.12, 0.7, M({ map: T.planks(0xc8823a, 1, 1, 5) }), x, 0.55, z)); sch.add(box(3, 0.6, 0.1, M({ map: T.planks(0xc8823a, 1, 1, 5) }), x, 0.85, z + 0.32)); [-1.3, 1.3].forEach(d => sch.add(box(0.1, 0.55, 0.6, mats.steel, x + d, 0.27, z))); });
    // Fahrradständer mit bunten Rädern
    for (let k = 0; k < 8; k++) { const bx = -30 + k * 1.1, bz = 2.5; const bc = M({ color: [0xff3b3b, 0x2a8ad8, 0xffd23f, 0x3ac85a][k % 4], metalness: 0.4, roughness: 0.4 }); [-0.5, 0.5].forEach(d => { const wl = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.04, 6, 18), mats.black); wl.position.set(bx, 0.36, bz + d); wl.rotation.y = Math.PI / 2; sch.add(wl); }); sch.add(box(0.06, 0.06, 1.0, bc, bx, 0.6, bz)); sch.add(box(0.06, 0.5, 0.06, bc, bx, 0.6, bz - 0.3)); }
    // Basketballplatz links (kräftiges Orange)
    plane(22, 30, M({ color: 0xe8662a, roughness: 0.85 }), -48, 0.03, 10, 1, 1, sch);
    const lineT = canvasTex(512, 700, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = 8; x.strokeRect(20, 20, w - 40, h - 40); x.beginPath(); x.moveTo(20, h / 2); x.lineTo(w - 20, h / 2); x.stroke(); x.beginPath(); x.arc(w / 2, h / 2, 70, 0, 7); x.stroke(); x.beginPath(); x.arc(w / 2, 20, 180, 0, Math.PI); x.stroke(); x.beginPath(); x.arc(w / 2, h - 20, 180, Math.PI, 0); x.stroke(); });
    const lp = new THREE.Mesh(new THREE.PlaneGeometry(20, 28), M({ map: lineT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); lp.rotation.x = -Math.PI / 2; lp.position.set(-48, 0.05, 10); sch.add(lp);
    [-1, 1].forEach(s => { const z = 10 + s * 13.2; sch.add(cyl(0.12, 0.12, 3.6, mats.steel, -48, 1.8, z + s * 0.6, 8)); sch.add(box(1.8, 1.1, 0.08, M({ color: 0xffffff }), -48, 3.6, z)); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.03, 6, 16), M({ color: 0xff4a1a })); rim.rotation.x = Math.PI / 2; rim.position.set(-48, 3.15, z - s * 0.3); sch.add(rim); });
    // Zaun um den Platz
    for (let z = -5; z <= 25; z += 2.5) [-59.5, -36.5].forEach(x => sch.add(cyl(0.05, 0.05, 3, mats.steel, x, 1.5, z, 6)));
    // Mensa-Pavillon rechts: Glasfront, Vordach koralle, Schild MENSA
    const mg = new THREE.Group(); mg.position.set(47, 0, 6); sch.add(mg); R.mensaG = mg;
    mg.add(box(20, 6, 18, whiteM, 0, 3, -2)); mg.add(box(18, 4.2, 0.2, M({ color: 0x9ac8e8, roughness: 0.08, metalness: 0.5, emissive: 0x2a4a6a, emissiveIntensity: 0.15 }), 0, 2.3, 7.05)); for (let x = -9; x <= 9; x += 3) mg.add(box(0.2, 4.4, 0.3, mats.trim, x, 2.3, 7.1));
    mg.add(box(21, 0.3, 4, M({ color: 0xff6a4a, roughness: 0.6 }), 0, 4.9, 8.5)); const ms = txt('MENSA', { bg: '#ff6a4a', color: '#ffffff', size: 180, pw: 7, ph: 1.6 }); ms.position.set(0, 5.4, 7.15); mg.add(ms);
    R.pizzaSign = (() => { const g = new THREE.Group(); g.position.set(0, 8.3, 6.6); mg.add(g); const pT = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#e8a040'; x.beginPath(); x.arc(256, 256, 240, 0, 7); x.fill(); x.fillStyle = '#d8301a'; x.beginPath(); x.arc(256, 256, 205, 0, 7); x.fill(); x.fillStyle = '#ffe8a0'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(256 + Math.cos(i * 2.1) * (60 + i * 9), 256 + Math.sin(i * 2.1) * (60 + i * 9), 26, 0, 7); x.fill(); } x.fillStyle = '#8a1a10'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(256 + Math.cos(i * 0.7 + 1) * (40 + i * 16), 256 + Math.sin(i * 0.7 + 1) * (40 + i * 16), 22, 0, 7); x.fill(); } });
      const pz = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), M({ map: pT, roughness: 0.7, emissive: 0xffffff, emissiveMap: pT, emissiveIntensity: 0.15 })); g.add(pz); const tx = txt('NUR NOCH PIZZA!', { bg: '#ffd23f', color: '#c8141c', size: 120, pw: 8, ph: 1.4 }); tx.position.set(0, -2.6, 0.1); g.add(tx); g.visible = false; return g; })();
    // Rückseite + Seiten der Mensa: Bäume
    tree(57, -14, 0.9, sch); tree(37, -14, 0.8, sch);
    // Hecke + Zaun zur Straße vorn, Tor in der Mitte
    for (let x = -62; x <= 62; x += 4) { if (Math.abs(x) < 9) continue; sch.add(box(3.8, 1.3, 0.9, M({ map: T.leaves(0x2f8a2e), roughness: 0.9 }), x, 0.65, 33)); }
    [-8.5, 8.5].forEach(x => { sch.add(box(1.2, 3.2, 1.2, whiteM, x, 1.6, 33)); sch.add(sphere(0.6, mats.gold, x, 3.6, 33, 16)); });
    const gate = txt('SCHULE ZUM GOLDENEN LOS', { bg: '#1fb8b0', color: '#ffffff', size: 92, pw: 16, ph: 1.4 }); gate.position.set(0, 4.3, 33.1); sch.add(gate); sch.add(box(16.6, 1.8, 0.2, mats.gold, 0, 4.3, 32.95));
    // Seitenränder des Geländes: Wiese + Hecke
    [-1, 1].forEach(s => { for (let z = -28; z <= 30; z += 4) sch.add(box(0.9, 1.3, 3.8, M({ map: T.leaves(0x2f8a2e), roughness: 0.9 }), s * 63, 0.65, z)); });
  }
  // Röhrenrutschen (ab Durchsage 3): aus Fenstern im 2. OG der Flügel spiralförmig in den Hof
  { const sg = new THREE.Group(); sch.add(sg); R.slides = sg; sg.visible = false; R.slideCurves = [];
    [[SLIDE_A, -1, 0xffc81e], [SLIDE_B, 1, 0xff3b3b]].forEach(([base, s, col]) => { const pts = []; const top = [s * 17, 9.6, -5.4];
      for (let i = 0; i <= 40; i++) { const u = i / 40; const a = u * Math.PI * 2.5; const rad = 3.2; const y = top[1] * (1 - u) + 0.7 * u; const cx = base[0], cz = base[2] - 3.5;
        const p = u < 0.12 ? new THREE.Vector3(top[0], top[1] - u * 4, top[2] + u / 0.12 * 3.2) : new THREE.Vector3(cx + Math.sin(a) * rad * s, y, cz + Math.cos(a) * rad); pts.push(p); }
      pts.push(new THREE.Vector3(base[0] + s * 0.0, 0.6, base[2] + 2.5)); const cv = new THREE.CatmullRomCurve3(pts); R.slideCurves.push(cv);
      const tm = M({ color: col, roughness: 0.35, metalness: 0.05, side: THREE.DoubleSide }); const tb = new THREE.Mesh(new THREE.TubeGeometry(cv, 260, 0.85, 20, false), tm); tb.castShadow = tb.receiveShadow = true; sg.add(tb);
      // Ringe + Stützen
      for (let k = 2; k < 24; k += 2) { const u = k / 24; const p = cv.getPointAt(u), t = cv.getTangentAt(u); const rg = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.08, 6, 20), M({ color: 0xffffff, roughness: 0.5 })); rg.position.copy(p); rg.lookAt(p.clone().add(t)); sg.add(rg); if (k % 4 === 0 && p.y > 1.2) sg.add(cyl(0.1, 0.1, p.y - 0.8, mats.steel, p.x, (p.y - 0.8) / 2, p.z, 8)); }
      // Fensteröffnung + Ausstieg (Matte)
      sg.add(box(2.6, 2.6, 0.4, M({ color: 0x2a2a2a }), top[0], top[1], -5.75)); const ep = cv.getPointAt(1); sg.add(box(3.4, 0.25, 3, M({ color: 0x2a8ad8, roughness: 0.9 }), ep.x, 0.12, ep.z + 1.6)); });
  }
  // ---------- Stadt: Häuserblocks dicht an den Straßen ----------
  const CHURCH = [9999, 0, 9999];
  const XS = [-210, -140, -70, 70, 140, 210], ZS = [-110, -40, 40, 110, 180];
  { plane(1400, 1400, mats.grass, 0, 0, 0, 280, 280);
    const road = (x, z, w, d) => { plane(w, d, mats.asphalt, x, 0.03, z, w / 6, d / 6); };
    XS.forEach(x => { road(x, 35, 10, 520); [-1, 1].forEach(s => { const b = boxUV(3, 0.16, 520, mats.walk, x + s * 6.5, 0.08, 35, 2); b.castShadow = false; add(b); }); });
    ZS.forEach(z => { road(0, z, 520, 10); [-1, 1].forEach(s => { const b = boxUV(520, 0.16, 3, mats.walk, 0, 0.081, z + s * 6.5, 2); b.castShadow = false; add(b); }); });
    const dash = M({ color: 0xf4f4f0, roughness: 0.6 });
    ZS.forEach(z => { for (let x = -255; x < 255; x += 6) { if (XS.some(c => Math.abs(x - c) < 7)) continue; const d = mesh(new THREE.PlaneGeometry(2.8, 0.18), dash, x, 0.045, z); d.rotation.x = -Math.PI / 2; d.castShadow = false; add(d); } });
    XS.forEach(x => { for (let z = -220; z < 290; z += 6) { if (ZS.some(c => Math.abs(z - c) < 7)) continue; const d = mesh(new THREE.PlaneGeometry(0.18, 2.8), dash, x, 0.045, z); d.rotation.x = -Math.PI / 2; d.castShadow = false; add(d); } });
    for (let i = 0; i < 7; i++) { const d = mesh(new THREE.PlaneGeometry(0.6, 9), dash, -4 + i * 1.3, 0.046, 40); d.rotation.x = -Math.PI / 2; d.castShadow = false; add(d); } }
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
    if (xa < 70 && xb > -70 && za < 40 && zb > -40) continue;                                          // Schulgelände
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
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, d = 330 + r() * 80; if (Math.abs(a - Math.PI) < 0.75) continue; const w = 20 + r() * 20, h = 30 + r() * 50; const b = facadeBox(w, h, w, facMats[i % facMats.length], roofs[0], 3, 3.2); b.position.set(Math.sin(a) * d, h / 2, Math.cos(a) * d); b.rotation.y = a; add(b); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const hll = sphere(160, M({ color: 0x5a9a4a, roughness: 1 }), Math.sin(a) * 620, -110, Math.cos(a) * 620, 16); hll.castShadow = false; add(hll); }

  // Fensterbild „Blick auf die Stadt“ (Häuser, Bäume, Himmel – kein leerer Horizont)
  const viewT = (seed, yard = false) => canvasTex(512, 512, (x, w, h) => { const rr = rng(seed); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5aa8f0'); g.addColorStop(0.6, '#cfe8ff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,0.9)'; x.beginPath(); x.ellipse(120, 90, 70, 22, 0, 0, 7); x.ellipse(360, 60, 60, 18, 0, 0, 7); x.fill();
    const cols = ['#f4e6c8', '#e8c8d8', '#cfe0f0', '#f0d8a8', '#d8ecd0', '#f4d0b8', '#e0d4f0']; let px = -10; while (px < w) { const bw = 50 + rr() * 60, bh = 120 + rr() * 140; x.fillStyle = cols[Math.floor(rr() * cols.length)]; x.fillRect(px, h * 0.72 - bh, bw, bh + 200); x.fillStyle = ['#b24a34', '#5a4a7a', '#8a5a3a'][Math.floor(rr() * 3)]; x.beginPath(); x.moveTo(px - 4, h * 0.72 - bh); x.lineTo(px + bw / 2, h * 0.72 - bh - 30); x.lineTo(px + bw + 4, h * 0.72 - bh); x.fill();
      x.fillStyle = '#6a92b8'; for (let wy = h * 0.72 - bh + 18; wy < h * 0.72 - 10; wy += 30) for (let wx = px + 8; wx < px + bw - 14; wx += 20) x.fillRect(wx, wy, 10, 14); px += bw + 2; }
    x.fillStyle = '#3fa83a'; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(rr() * w, h * 0.74, 22 + rr() * 18, 0, 7); x.fill(); }
    x.fillStyle = yard ? '#e4dfd4' : '#8ac86a'; x.fillRect(0, h * 0.76, w, h); if (yard) { x.strokeStyle = '#ffc81e'; x.lineWidth = 8; x.beginPath(); x.ellipse(w / 2, h * 0.88, 160, 40, 0, 0, 7); x.stroke(); } });
  const winFrame = (parent, wdt, hgt, x, y, z, ry, tex) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); const pn = new THREE.Mesh(new THREE.PlaneGeometry(wdt, hgt), new THREE.MeshBasicMaterial({ map: tex, fog: false })); g.add(pn); const fm = M({ color: 0xffffff, roughness: 0.5 });
    g.add(box(wdt + 0.2, 0.12, 0.15, fm, 0, hgt / 2, 0.05)); g.add(box(wdt + 0.2, 0.2, 0.3, fm, 0, -hgt / 2, 0.1)); g.add(box(0.12, hgt, 0.15, fm, -wdt / 2, 0, 0.05)); g.add(box(0.12, hgt, 0.15, fm, wdt / 2, 0, 0.05)); g.add(box(0.08, hgt, 0.12, fm, 0, 0, 0.05)); return g; };
  const sunRay = (parent, x, y, z, ry, rz, len = 8, col = '255,236,190', a = 0.32) => { const ray = new THREE.Mesh(new THREE.PlaneGeometry(len, 2.6), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (xx, ww, hh) => { const g = xx.createLinearGradient(0, 0, ww, 0); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); xx.fillStyle = g; xx.fillRect(0, 0, ww, hh); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); ray.position.set(x, y, z); ray.rotation.set(0, ry, rz); parent.add(ray); return ray; };

  // ---------- Chefbüro (Holz, grüner Teppich, riesiger Schreibtisch, Durchsage-Mikro, Galerie der Los-Direktoren) ----------
  const off = new THREE.Group(); off.position.set(...OFFICE); add(off); R.off = off;
  { const panT = T.planks(0x7a4a2a, 1, 3, 8); const panM = M({ map: panT, roughness: 0.7 }); const wallUp = M({ color: 0xf0e6d0, roughness: 0.9 });
    off.add(boxUV(12, 0.2, 10, M({ map: T.carpet ? T.carpet(0x2a6a4a, 1) : null, color: T.carpet ? 0xffffff : 0x2a6a4a, roughness: 1 }), 0, -0.06, 0, 2)); off.add(box(12, 0.3, 10, M({ color: 0xf6f2e8 }), 0, 4.6, 0));
    // Wände: unten Holz, oben Creme; Rückwand (z = -5) mit großem Fenster zum Hof
    [[0, -5, 12, 0], [0, 5, 12, 0], [-6, 0, 10, 1], [6, 0, 10, 1]].forEach(([x, z, L, rot]) => { if (z === -5) return; const wl = rot ? boxUV(0.25, 4.6, L, wallUp, x, 2.3, z, 2) : boxUV(L, 4.6, 0.25, wallUp, x, 2.3, z, 2); off.add(wl); const pn = rot ? box(0.1, 1.6, L, panM, x + (x < 0 ? 0.15 : -0.15), 0.8, z) : box(L, 1.6, 0.1, panM, x, 0.8, z + (z < 0 ? 0.15 : -0.15)); off.add(pn); });
    off.add(boxUV(3.5, 4.6, 0.25, wallUp, -4.25, 2.3, -5, 1)); off.add(boxUV(3.5, 4.6, 0.25, wallUp, 4.25, 2.3, -5, 1)); off.add(box(5, 1.0, 0.25, wallUp, 0, 0.5, -5)); off.add(box(5, 0.8, 0.25, wallUp, 0, 4.2, -5));
    winFrame(off, 5, 2.8, 0, 2.4, -5.02, 0, viewT(7, true)); sunRay(off, 0, 2.5, -2.5, Math.PI / 2, -0.5, 7);
    // Vorhänge rot mit Gold
    [-1, 1].forEach(s => { const cu = box(0.8, 3.6, 0.15, M({ color: 0xb8141c, roughness: 0.9 }), s * 2.9, 2.6, -4.75); off.add(cu); off.add(box(0.85, 0.12, 0.2, mats.gold, s * 2.9, 1.3, -4.7)); }); off.add(cyl(0.05, 0.05, 6.6, mats.gold, 0, 4.4, -4.75, 8).rotateZ(Math.PI / 2));
    // Schreibtisch (riesig), Ledersessel (zu groß für mich), Telefon, Namensschild, Durchsage-Mikro mit rotem Licht, Papierstapel
    const dk = new THREE.Group(); dk.position.set(0, 0, -2.2); off.add(dk); R.desk = dk; const dM = M({ map: T.planks(0x5a3218, 1, 1, 3), roughness: 0.5 });
    dk.add(boxUV(4.4, 0.12, 1.8, dM, 0, 1.0, 0, 1)); dk.add(box(4.3, 0.9, 0.08, dM, 0, 0.5, 0.86)); [-1, 1].forEach(s => dk.add(box(1.0, 0.95, 1.7, dM, s * 1.65, 0.47, 0))); dk.add(box(4.4, 0.04, 1.8, M({ color: 0x2a5a3a, roughness: 0.9 }), 0, 1.07, 0));
    const ch = new THREE.Group(); ch.position.set(0, 0, -3.5); off.add(ch); R.chair = ch; const lM = M({ color: 0x3a1a10, roughness: 0.45 }); ch.add(box(1.3, 0.35, 1.2, lM, 0, 0.75, 0, 0.1)); ch.add(box(1.4, 2.4, 0.35, lM, 0, 1.9, -0.55, 0.15)); [-1, 1].forEach(s => ch.add(box(0.25, 0.5, 1.1, lM, s * 0.7, 1.05, 0, 0.08))); ch.add(cyl(0.08, 0.08, 0.55, mats.steel, 0, 0.3, 0, 8)); ch.add(cyl(0.6, 0.6, 0.06, mats.steel, 0, 0.05, 0, 12));
    for (let k = 0; k < 7; k++) ch.add(box(0.12, 0.12, 0.12, mats.gold, -0.55 + k * 0.18, 3.0, -0.55));  // goldene Nieten
    const np = new THREE.Group(); np.position.set(0, 1.18, 0.72); dk.add(np); np.add(box(1.5, 0.22, 0.12, mats.gold, 0, 0, 0)); const npt = txt('DIREKTOR', { bg: '#2a1a10', color: '#ffd84a', size: 160, pw: 1.36, ph: 0.17 }); npt.position.set(0, 0, 0.065); np.add(npt);
    const mc = new THREE.Group(); mc.position.set(-0.9, 1.08, 0.2); dk.add(mc); R.deskMic = mc; mc.add(box(0.5, 0.08, 0.4, M({ color: 0x2a2a2a, roughness: 0.4 }), 0, 0.04, 0)); const arm = cyl(0.025, 0.025, 0.6, mats.gold, 0, 0.35, 0, 8); arm.rotation.x = 0.3; mc.add(arm); mc.add(sphere(0.09, M({ color: 0x2a2a2a, roughness: 0.35 }), 0, 0.64, 0.12, 12));
    R.onAir = box(0.14, 0.06, 0.06, M({ color: 0xff2020, emissive: 0xff1010, emissiveIntensity: 0.4 }), 0.15, 0.1, 0.21); mc.add(R.onAir);
    const durT = label('DURCHSAGE', { bg: '#c8141c', color: '#ffffff', size: 150, w: 1024, h: 220 }); const dsg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.34), M({ map: durT, emissive: 0xff4040, emissiveMap: durT, emissiveIntensity: 0.0 })); dsg.position.set(0, 3.55, -4.84); off.add(dsg); R.onAirSign = dsg;
    const ph = new THREE.Group(); ph.position.set(1.3, 1.08, 0.1); dk.add(ph); R.phone = ph; ph.add(box(0.55, 0.12, 0.45, M({ color: 0xd8222a, roughness: 0.4 }), 0, 0.06, 0, 0.04)); const hs = new THREE.Group(); hs.position.set(0, 0.17, 0); ph.add(hs); R.handset = hs; hs.add(box(0.6, 0.08, 0.12, M({ color: 0xd8222a, roughness: 0.4 }), 0, 0, 0, 0.03)); [-1, 1].forEach(s => hs.add(box(0.14, 0.1, 0.16, M({ color: 0xd8222a, roughness: 0.4 }), s * 0.26, -0.03, 0, 0.04)));
    [[0.4, 0.3], [0.7, -0.4]].forEach(([x, z], i) => { for (let k = 0; k < 6 + i * 3; k++) dk.add(box(0.5, 0.03, 0.7, M({ color: k % 3 ? 0xffffff : 0xf4f0e0 }), x + (k % 2) * 0.02, 1.1 + k * 0.035, z)); });
    dk.add(cyl(0.12, 0.1, 0.3, M({ color: 0xffffff }), -1.7, 1.24, -0.4, 12)); // Tasse
    // Galerie der Los-Direktoren an der linken Wand: Kinder, Lehrer, Oma, Hausmeister – „sogar Eltern“
    const portrait = (seed, bgc, skin, hair, shirt, cap, txtS) => canvasTex(256, 320, (x, w, h) => { x.fillStyle = '#c8a050'; x.fillRect(0, 0, w, h); x.fillStyle = bgc; x.fillRect(14, 14, w - 28, h - 60); x.fillStyle = shirt; x.fillRect(58, 200, 140, 60); x.fillStyle = skin; x.fillRect(84, 90, 88, 92); x.fillStyle = hair; x.fillRect(78, 78, 100, cap ? 30 : 22);
      x.fillStyle = '#111'; x.fillRect(104, 122, 10, 14); x.fillRect(142, 122, 10, 14); x.fillRect(110, 154, 36, 6); x.fillStyle = '#ffc81e'; x.fillRect(122, 200, 12, 50); x.fillStyle = '#3a2a10'; x.font = 'bold 30px Poppins'; x.textAlign = 'center'; x.fillText(txtS, w / 2, h - 18); });
    const PORT = [['#9ad8ff', '#f0c49a', '#6a3a1a', '#3ac85a', 0, 'MIA, 4b'], ['#ffd0e0', '#e8c0a0', '#c8c8c8', '#5a5e6a', 0, 'OMA HILDE'], ['#d0ffd8', '#c89068', '#1a1008', '#2a6ad8', 1, 'HAUSMEISTER'], ['#fff0b0', '#f2d0b0', '#e8c060', '#ff5aa8', 0, 'TOM, 2a'], ['#e0d4ff', '#f0c8a8', '#b8b8b8', '#f4f4f4', 0, 'HERR BOCK']];
    off.add(box(0.08, 0.5, 8.6, M({ color: 0xffffff }), -5.85, 4.15, 0)); const gt = txt('UNSERE DIREKTOREN', { bg: '#1fb8b0', color: '#ffffff', size: 110, pw: 3.2, ph: 0.45 }); gt.position.set(-5.82, 4.0, 0); gt.rotation.y = Math.PI / 2; off.add(gt);
    PORT.forEach((p, i) => { const tx = portrait(i, ...p); const fr = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.3), M({ map: tx, roughness: 0.6 })); fr.position.set(-5.84, 2.65, -3.4 + i * 1.7); fr.rotation.y = Math.PI / 2; off.add(fr); });
    // rechte Wand: Pokalschrank + Fahne + Pflanze
    const cab = new THREE.Group(); cab.position.set(5.6, 0, 1); off.add(cab); cab.add(box(0.7, 3.2, 3, dM, 0, 1.6, 0)); for (let s = 0; s < 3; s++) { cab.add(box(0.6, 0.05, 2.8, M({ color: 0xffffff }), -0.1, 0.7 + s * 0.9, 0)); for (let b = 0; b < 4; b++) { cab.add(cyl(0.09, 0.06, 0.22, mats.gold, -0.15, 0.85 + s * 0.9, -1.0 + b * 0.66, 10)); cab.add(sphere(0.14, mats.gold, -0.15, 1.05 + s * 0.9, -1.0 + b * 0.66, 10)); } }
    off.add(cyl(0.45, 0.35, 0.7, M({ color: 0xffffff }), 4.6, 0.35, -4.2, 14)); [[0, 1.3, 0, 0.6], [0.3, 1.0, 0.2, 0.45], [-0.3, 1.1, -0.1, 0.5]].forEach(([a, b, c, rr]) => off.add(sphere(rr, mats.leaves, 4.6 + a, b, -4.2 + c, 10)));
    off.add(box(2.6, 0.08, 0.6, M({ color: 0xffffff }), 3.8, 2.8, 4.78)); const clk = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), M({ map: canvasTex(128, 128, (x) => { x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.strokeStyle = '#111'; x.lineWidth = 6; x.beginPath(); x.moveTo(64, 64); x.lineTo(64, 22); x.moveTo(64, 64); x.lineTo(96, 64); x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; x.fillStyle = '#111'; x.fillRect(64 + Math.cos(a) * 52 - 3, 64 + Math.sin(a) * 52 - 3, 6, 6); } }) }));
    clk.position.set(-4.3, 3.0, -4.86); off.add(clk); R.clock = clk;
    // Tür (vorn rechts): Rahmen, offenes Türblatt, heller Flur dahinter
    { const dg = new THREE.Group(); dg.position.set(3.4, 0, 4.86); off.add(dg); const fr = M({ color: 0xffffff, roughness: 0.5 });
      dg.add(box(0.2, 2.6, 0.3, fr, -0.75, 1.3, 0)); dg.add(box(0.2, 2.6, 0.3, fr, 0.75, 1.3, 0)); dg.add(box(1.7, 0.2, 0.3, fr, 0, 2.6, 0));
      const hall = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.5), new THREE.MeshBasicMaterial({ map: canvasTex(128, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#e8dcc8'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#1fb8b0'; x.fillRect(0, 150, w, 8); x.fillStyle = '#d8d0c0'; x.fillRect(30, 40, 70, 90); }), fog: false })); hall.position.set(0, 1.25, -0.14); hall.rotation.y = Math.PI; dg.add(hall);
      const leaf = new THREE.Group(); leaf.position.set(-0.65, 0, -0.1); leaf.rotation.y = -1.9; dg.add(leaf); leaf.add(box(1.3, 2.45, 0.08, M({ map: T.planks(0x8a5a32, 1, 1, 6) }), 0.65, 1.23, 0)); leaf.add(sphere(0.06, mats.gold, 1.15, 1.1, -0.08, 8)); }
    [[-3, 2], [3, 2]].forEach(([x, z]) => { const l = new THREE.PointLight(0xffe0b0, 7, 10, 1.3); l.position.set(x, 4.1, z); off.add(l); }); }

  // ---------- Klassenzimmer 5c (hell, türkis, große Fenster mit Stadt) ----------
  const cls = new THREE.Group(); cls.position.set(...CLASS); add(cls); R.cls = cls;
  { const floorM = M({ map: T.planks(0xc89a6a, 4, 4, 7), roughness: 0.7 }); const wM = M({ color: 0xbfe8e2, roughness: 0.9 }); const wW = M({ color: 0xf6f4ee, roughness: 0.9 });
    cls.add(boxUV(16, 0.2, 14, floorM, 0, -0.06, 0, 3)); cls.add(box(16, 0.3, 14, M({ color: 0xffffff }), 0, 4.4, 0));
    cls.add(boxUV(16, 4.4, 0.25, wM, 0, 2.2, -7, 2)); cls.add(boxUV(16, 4.4, 0.25, wM, 0, 2.2, 7, 2)); cls.add(boxUV(0.25, 4.4, 14, wM, 8, 2.2, 0, 2));
    // linke Wand: Fensterband mit Stadtblick
    cls.add(box(0.25, 1.0, 14, wW, -8, 0.5, 0)); cls.add(box(0.25, 0.8, 14, wW, -8, 4.0, 0)); [-7, -2.33, 2.33, 7].forEach(z => cls.add(box(0.25, 2.6, 0.3, wW, -8, 2.3, z)));
    [-4.66, 0, 4.66].forEach((z, i) => { winFrame(cls, 4.3, 2.6, -7.86, 2.3, z, Math.PI / 2, viewT(30 + i)); sunRay(cls, -5, 2.0, z + 0.5, 0.2, -0.5, 8); });
    // Tafel + Pult + Plakate
    const bt = canvasTex(2048, 760, (x, w, h) => { x.fillStyle = '#24402f'; x.fillRect(0, 0, w, h); const r2 = rng(4); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(255,255,255,${r2() * 0.04})`; x.fillRect(r2() * w, r2() * h, 30, 6); }
      x.fillStyle = '#ffffff'; x.font = 'bold 120px Poppins'; x.fillText('Heute Direktor:', 90, 170); x.fillStyle = '#ffd23f'; x.font = 'bold 200px Poppins'; x.fillText('LEO ★', 90, 400); x.fillStyle = '#ff9ad0'; x.font = 'bold 90px Poppins'; x.fillText('Hausaufgaben: KEINE!', 90, 600);
      x.strokeStyle = '#ffffff'; x.lineWidth = 8; x.font = 'bold 80px Poppins'; x.fillStyle = '#ffffff'; x.fillText('2 + 2 = Pizza', 1350, 300); });
    cls.add(box(7.6, 2.8, 0.1, M({ color: 0x4a2a18 }), 0, 2.4, -6.84)); const brd = new THREE.Mesh(new THREE.PlaneGeometry(7.3, 2.6), M({ map: bt, roughness: 0.9 })); brd.position.set(0, 2.4, -6.78); cls.add(brd);
    cls.add(boxUV(2.4, 1.0, 1.0, M({ map: T.planks(0xc89a6a, 1, 1, 3) }), -4.5, 0.5, -5.2, 1));
    const poster = (title, col, lines) => canvasTex(512, 700, (x, w, h) => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, h); x.fillStyle = col; x.fillRect(0, 0, w, 130); x.fillStyle = '#ffffff'; x.font = 'bold 62px Poppins'; x.textAlign = 'center'; x.fillText(title, w / 2, 88); x.fillStyle = '#2a2a2a'; x.font = 'bold 50px Poppins'; lines.forEach((t, i) => x.fillText(t, w / 2, 250 + i * 90)); });
    [[7.86, -3.5, -Math.PI / 2, poster('LOS-REGELN', '#1fb8b0', ['Jeder kann', 'gezogen', 'werden.', 'Jeden Tag.'])], [7.86, 2.5, -Math.PI / 2, poster('KLASSE 5c', '#ff6a4a', ['Mathe', 'Deutsch', 'Sport', 'Pizza?'])], [4.6, -6.84, 0, poster('LESEN!', '#8a4fd0', ['Bücher', 'sind cool'])]].forEach(([x, z, ry, tx]) => { const pp = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.9), M({ map: tx, roughness: 0.8 })); pp.position.set(x, 2.5, z); pp.rotation.y = ry; cls.add(pp); });
    // Pulte + Stühle (2 Reihen à 3), letzte Reihe hinten: winziger Platz von Herrn Bock
    const deskM = M({ map: T.planks(0xd8aa7a, 1, 1, 9) }), chairCols = [0xff6a4a, 0x1fb8b0, 0xffc81e];
    const mkDesk = (x, z, tiny = false) => { const d = new THREE.Group(); d.position.set(x, 0, z); cls.add(d); d.add(boxUV(1.8, 0.07, 0.72, deskM, 0, 0.76, 0, 1)); d.add(box(1.7, 0.55, 0.06, deskM, 0, 0.47, -0.32)); [-0.85, 0.85].forEach(a => d.add(box(0.06, 0.76, 0.66, mats.steel, a, 0.38, 0)));
      [-0.42, 0.42].forEach((sx, j) => { const c = new THREE.Group(); c.position.set(sx, 0, 0.62); d.add(c); const cm = M({ color: chairCols[(Math.abs(Math.round(x)) + j) % 3], roughness: 0.6 }); c.add(box(0.46, 0.05, 0.44, cm, 0, 0.45, 0, 0.02)); c.add(box(0.46, 0.42, 0.04, cm, 0, 0.72, 0.22, 0.02)); [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].forEach(([a, b]) => c.add(box(0.04, 0.45, 0.04, mats.steel, a, 0.22, b))); }); return d; };
    DESKS.forEach(([x, z]) => mkDesk(x, z));
    // Bocks Platz: allein in Reihe 3, Mini-Stuhl
    const bd = mkDesk(0, 3.6); R.bockDesk = bd;
    [[-5, -3], [5, -3], [-5, 3], [5, 3]].forEach(([x, z]) => { const l = new THREE.PointLight(0xfff0d8, 6, 12, 1.3); l.position.set(x, 4.0, z); cls.add(l); });
    // Garderobe + Ranzen an der Rückwand
    for (let k = 0; k < 6; k++) { cls.add(box(0.08, 0.08, 0.3, mats.steel, -5 + k * 2, 2.0, 6.75)); cls.add(box(0.7, 0.8, 0.35, M({ color: [0xff5aa8, 0x2a8ad8, 0x3ac85a, 0xffd23f, 0xff6a4a, 0x8a4fd0][k], roughness: 0.7 }), -5 + k * 2, 1.45, 6.65, 0.08)); } }

  // ---------- Mensa (lange Tische, Theke mit Pizza-Bergen, bunte Stühle, große Fenster) ----------
  const mns = new THREE.Group(); mns.position.set(...MENSA); add(mns); R.mns = mns;
  { const fM = M({ map: T.stone(0xe8e4dc, 1), roughness: 0.6 }); fM.map.repeat.set(6, 6); const wM = M({ color: 0xfff4e0, roughness: 0.9 });
    mns.add(boxUV(20, 0.2, 16, fM, 0, -0.06, 0, 3)); mns.add(box(20, 0.3, 16, M({ color: 0xffffff }), 0, 4.8, 0));
    mns.add(boxUV(20, 4.8, 0.25, wM, 0, 2.4, -8, 2)); mns.add(boxUV(0.25, 4.8, 16, wM, 10, 2.4, 0, 2)); mns.add(boxUV(0.25, 4.8, 16, wM, -10, 2.4, 0, 2));
    // vorne Fensterfront (Hof)
    mns.add(box(20, 0.8, 0.25, wM, 0, 0.4, 8)); mns.add(box(20, 0.8, 0.25, wM, 0, 4.4, 8)); [-10, -5, 0, 5, 10].forEach(x => mns.add(box(0.3, 3.4, 0.3, wM, x, 2.4, 8)));
    [-7.5, -2.5, 2.5, 7.5].forEach((x, i) => winFrame(mns, 4.7, 3.2, x, 2.4, 7.9, Math.PI, viewT(50 + i, true)));
    // Kachel-Streifen korallrot + Schild MENSA
    mns.add(box(20, 0.4, 0.1, M({ color: 0xff6a4a }), 0, 1.4, -7.84)); const ms = txt('MENSA', { bg: '#ff6a4a', color: '#ffffff', size: 170, pw: 3.6, ph: 0.9 }); ms.position.set(0, 3.8, -7.84); mns.add(ms);
    // Theke hinten mit Glas
    const ctr = new THREE.Group(); ctr.position.set(0, 0, -6.2); mns.add(ctr); ctr.add(boxUV(12, 1.1, 1.2, M({ map: T.planks(0xc8823a, 2, 1, 5) }), 0, 0.55, 0, 1)); ctr.add(box(12.2, 0.08, 1.4, M({ color: 0xd8dce0, metalness: 0.6, roughness: 0.3 }), 0, 1.14, 0)); ctr.add(box(12, 0.6, 0.05, M({ color: 0xe8f6ff, transparent: true, opacity: 0.35, roughness: 0.05 }), 0, 1.6, 0.5));
    // Tische + Stühle
    const tM = M({ color: 0xffffff, roughness: 0.5 }); R.mensaTables = [];
    [[-5, -1.5], [5, -1.5], [-5, 3.5], [5, 3.5]].forEach(([x, z]) => { const tg = new THREE.Group(); tg.position.set(x, 0, z); mns.add(tg); tg.add(box(6, 0.08, 1.4, tM, 0, 0.78, 0)); [-2.7, 2.7].forEach(a => tg.add(box(0.1, 0.76, 1.2, mats.steel, a, 0.38, 0))); R.mensaTables.push(tg);
      for (let k = 0; k < 4; k++) [-1, 1].forEach(s => { const cm = M({ color: [0xff6a4a, 0x1fb8b0, 0xffc81e, 0x3ac85a][(k + (s > 0 ? 1 : 0)) % 4], roughness: 0.6 }); const c = new THREE.Group(); c.position.set(-2.1 + k * 1.4, 0, s * 1.05); tg.add(c); c.add(box(0.46, 0.05, 0.44, cm, 0, 0.45, 0, 0.02)); c.add(box(0.46, 0.42, 0.04, cm, 0, 0.72, s * 0.22, 0.02)); [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].forEach(([a, b]) => c.add(box(0.04, 0.45, 0.04, mats.steel, a, 0.22, b))); }); });
    [[-5, -2], [5, -2], [-5, 4], [5, 4]].forEach(([x, z]) => { const l = new THREE.PointLight(0xfff0d0, 7, 12, 1.3); l.position.set(x, 4.3, z); mns.add(l); mns.add(cyl(0.6, 0.6, 0.1, M({ color: 0xffffff, emissive: 0xfff0d0, emissiveIntensity: 1.2 }), x, 4.62, z, 16)); }); }

  // ---------- Requisiten ----------
  const pizzaT = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#e0a040'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); x.fillStyle = '#d83018'; x.beginPath(); x.arc(128, 128, 108, 0, 7); x.fill(); x.fillStyle = '#ffe8a0'; for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(128 + Math.cos(i * 2.3) * (20 + i * 5), 128 + Math.sin(i * 2.3) * (20 + i * 5), 13, 0, 7); x.fill(); } x.fillStyle = '#8a1a10'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(128 + Math.cos(i * 0.9 + 1) * (25 + i * 9), 128 + Math.sin(i * 0.9 + 1) * (25 + i * 9), 11, 0, 7); x.fill(); } });
  const pizzaM = [M({ color: 0xd8903a, roughness: 0.8 }), M({ map: pizzaT, roughness: 0.75 }), M({ color: 0xc8803a, roughness: 0.8 })];
  R.pizza = (s = 1) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.45 * s, 0.45 * s, 0.05 * s, 28), pizzaM); p.castShadow = true; return p; };
  const boxM = M({ map: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#f4ead8'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8301a'; x.font = 'bold 60px Poppins'; x.textAlign = 'center'; x.fillText('PIZZA', w / 2, 140); x.strokeStyle = '#2a8a3a'; x.lineWidth = 10; x.strokeRect(12, 12, w - 24, h - 24); }), roughness: 0.9 });
  R.pizzaBox = (open = false) => { const g = new THREE.Group(); g.add(box(1.0, 0.12, 1.0, M({ color: 0xf4ead8, roughness: 0.9 }), 0, 0.06, 0, 0.01)); const lid = box(1.0, 0.03, 1.0, boxM, 0, 0.13, 0, 0.01); g.add(lid); if (open) { lid.position.set(0, 0.55, -0.5); lid.rotation.x = -1.4; } return g; };
  // Pizza-Stapel (Theke, Tische): Gruppen, die je nach Einstellung sichtbar/leer sind
  R.pizzaStacks = []; [[-4, -6.2], [-1.3, -6.2], [1.3, -6.2], [4, -6.2]].forEach(([x, z], i) => { const g = new THREE.Group(); g.position.set(MENSA[0] + x, 1.18, MENSA[2] + z); add(g); for (let k = 0; k < 9 + i * 2; k++) { const b = R.pizzaBox(false); b.position.set((k % 2) * 0.03, k * 0.135, 0); b.rotation.y = (k % 3) * 0.06; g.add(b); } R.pizzaStacks.push(g); });
  R.tablePizzas = []; R.mensaTables.forEach((tg, i) => { for (let k = 0; k < 4; k++) [-1, 1].forEach(s => { const p = R.pizza(1); tg.updateMatrixWorld(true); p.position.set(tg.position.x + MENSA[0] - 2.1 + k * 1.4, 0.84, tg.position.z + MENSA[2] + s * 0.4); add(p); R.tablePizzas.push(p); }); });
  // Chaos-Pizza (Boden, Wände) für „Überall Pizza“
  R.mess = new THREE.Group(); add(R.mess); { const rr = rng(77); for (let i = 0; i < 40; i++) { const p = R.pizza(0.6 + rr() * 0.5); p.position.set(MENSA[0] + (rr() - 0.5) * 18, 0.04 + (i % 3) * 0.002, MENSA[2] + (rr() - 0.5) * 13); p.rotation.set((rr() - 0.5) * 0.2, rr() * 6, 0); R.mess.add(p); }
    for (let i = 0; i < 10; i++) { const b = R.pizzaBox(true); b.position.set(MENSA[0] + (rr() - 0.5) * 16, 0, MENSA[2] + (rr() - 0.5) * 12); b.rotation.y = rr() * 6; R.mess.add(b); }
    for (let i = 0; i < 6; i++) { const p = R.pizza(0.8); p.rotation.x = Math.PI / 2; p.position.set(MENSA[0] - 6 + i * 2.4, 2.2 + (i % 2) * 0.7, MENSA[2] - 7.84); R.mess.add(p); } }
  // Hof-Chaos: Pizza auf dem Pflaster + Kartons
  R.yardMess = new THREE.Group(); add(R.yardMess); { const rr = rng(88); for (let i = 0; i < 40; i++) { const p = R.pizza(0.7 + rr() * 0.4); p.position.set((rr() - 0.5) * 34, 0.06, 6 + rr() * 22); p.rotation.y = rr() * 6; R.yardMess.add(p); } for (let i = 0; i < 14; i++) { const b = R.pizzaBox(rr() < 0.5); b.position.set((rr() - 0.5) * 34, 0.05, 6 + rr() * 22); b.rotation.y = rr() * 6; R.yardMess.add(b); } }
  // Lose-Kugel + Namenszettel
  R.ball = P(sphere(0.5, M({ color: 0xffc81e, metalness: 0.7, roughness: 0.25, emissive: 0x6a4a00, emissiveIntensity: 0.3 }), 0, 0, 0, 24));
  const slipT = (name, sub) => canvasTex(1024, 512, (x, w, h) => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffc81e'; x.lineWidth = 24; x.strokeRect(12, 12, w - 24, h - 24); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1fb8b0'; x.font = 'bold 70px Poppins'; x.fillText(sub, w / 2, 110); x.fillStyle = '#c8141c'; x.font = 'bold 190px Poppins'; x.fillText(name, w / 2, 300); x.fillStyle = '#ffc81e'; x.font = 'bold 60px Poppins'; x.fillText('★ ★ ★', w / 2, 440); });
  R.slipLeo = slipT('LEO', 'DIREKTOR FÜR HEUTE:'); R.slipMama = slipT('MAMA', 'DIREKTOR*IN FÜR HEUTE:');
  { const sm = M({ map: R.slipLeo, roughness: 0.7, side: THREE.DoubleSide }); R.slip = P(new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), sm)); R.setSlip = (k) => { sm.map = k ? R.slipMama : R.slipLeo; sm.needsUpdate = true; }; }
  // Klemmbrett der Inspektorin, Ranzen-Riemen über Bock, Hand-Mikro
  R.clip = P((() => { const g = new THREE.Group(); g.add(box(0.5, 0.65, 0.03, M({ color: 0x8a5a2a }), 0, 0, 0)); g.add(box(0.42, 0.52, 0.01, M({ map: label('✓ ✗ ?', { bg: '#ffffff', color: '#c8141c', size: 90, w: 256, h: 320 }) }), 0, -0.03, 0.02)); g.add(box(0.2, 0.06, 0.05, mats.steel, 0, 0.32, 0.02)); return g; })());
  R.handMic = P((() => { const g = new THREE.Group(); g.add(cyl(0.05, 0.035, 0.32, mats.gold, 0, 0, 0, 10)); g.add(sphere(0.085, M({ color: 0x2a2a2a, roughness: 0.4 }), 0, 0.2, 0, 12)); return g; })());
  R.bigClock = P(new THREE.Mesh(new THREE.CircleGeometry(1, 32), M({ map: canvasTex(256, 256, (x) => { x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.strokeStyle = '#c8141c'; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 118, 0, 7); x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; x.fillStyle = '#111'; x.fillRect(128 + Math.cos(a) * 100 - 5, 128 + Math.sin(a) * 100 - 5, 10, 10); } }), roughness: 0.5 })));
  { const hm = M({ color: 0x111111 }); R.hands = [box(0.12, 0.55, 0.03, hm, 0, 0.25, 0.03), box(0.09, 0.8, 0.03, hm, 0, 0.38, 0.05)].map(h => { const g = new THREE.Group(); g.add(h); R.bigClock.add(g); return g; }); }
  R.ranzen = P(box(0.6, 0.7, 0.28, M({ color: 0xff5aa8, roughness: 0.7 }), 0, 0, 0, 0.06)); R.ranzen.add(box(0.5, 0.25, 0.06, M({ color: 0xffd23f }), 0, -0.12, 0.15, 0.03));
  // Sechs (Klassenarbeit)
  R.test = P(new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.0), M({ map: canvasTex(384, 512, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2a2a'; x.font = 'bold 30px Poppins'; x.fillText('Mathe-Arbeit', 30, 60); x.fillStyle = '#9a9aa8'; for (let i = 0; i < 8; i++) x.fillRect(30, 100 + i * 34, 200 + (i * 37) % 100, 6); x.strokeStyle = '#d8141c'; x.lineWidth = 10; x.beginPath(); x.arc(270, 380, 80, 0, 7); x.stroke(); x.fillStyle = '#d8141c'; x.font = 'bold 150px Poppins'; x.textAlign = 'center'; x.fillText('6', 270, 432); }), side: THREE.DoubleSide, roughness: 0.8 })));
  // Glanz-Funkeln für „glänzt die ganze Schule“: nutzt Sparks
  // Zzz-Sprites
  const zT = label('Z', { bg: 'none', color: '#ffffff', size: 200, w: 256, h: 256, stroke: 18, strokeColor: '#2a3a6a' });
  R.zzz = [0, 1, 2].map(() => P(new THREE.Sprite(new THREE.SpriteMaterial({ map: zT, transparent: true, depthWrite: false }))));
  R.setZzz = (p, t, s = 0.4) => R.zzz.forEach((z, i) => { const k = ((t * 0.6 + i / 3) % 1); z.visible = true; z.position.set(p[0] + k * 0.5 * s * 2, p[1] + k * 1.4 * s * 2, p[2]); const sc = s * (0.5 + k); z.scale.set(sc, sc, 1); z.material.opacity = Math.sin(k * Math.PI); });
  // Konfetti
  const NC = 260; const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.12, 0.08), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NC); conf.frustumCulled = false; add(conf); R.conf = conf; const ccd = Array.from({ length: NC }, () => [r(), r(), r(), r()]);
  { const cc = [0xd8222a, 0xffd23f, 0x2a5ad8, 0x3ac85a, 0xff5aa8, 0xffffff]; for (let i = 0; i < NC; i++) conf.setColorAt(i, new THREE.Color(cc[i % 6])); }
  R.setConf = (c, t, rad = 6, h = 8) => { conf.visible = true; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(1.5, 1.5, 1.5); for (let i = 0; i < NC; i++) { const [a, b, d, e] = ccd[i]; v.set(c[0] + (a - 0.5) * rad * 2 + Math.sin(t * 2 + i) * 0.3, c[1] + h - ((e * h + t * (1.5 + b)) % h), c[2] + (d - 0.5) * rad * 2); q.setFromEuler(new THREE.Euler(t * 4 + i, t * 3 + a * 6, 0)); m4.compose(v, q, sc); conf.setMatrixAt(i, m4); } conf.instanceMatrix.needsUpdate = true; };
  // Effekte: Blitz-Sprite, Puff-Wolke (Staub/Spritzer/Nebel), Funken
  R.flash = P(new THREE.Sprite(glowM('255,255,255', '255,180,80')));
  R.setFlash = (p, s = 2) => { R.flash.visible = true; R.flash.position.set(...p); R.flash.scale.set(s, s, 1); };
  const poofM = M({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.3, roughness: 1, transparent: true, opacity: 0.9, depthWrite: false });
  R.poof = (() => { const g = new THREE.Group(); for (let i = 0; i < 16; i++) { const s = sphere(0.35 + r() * 0.3, poofM, (r() - 0.5) * 1.2, (r() - 0.2) * 1.4, (r() - 0.5) * 1.2, 12); s.castShadow = false; s.userData.d = s.position.clone(); g.add(s); } return P(g); })();
  R.setPoof = (p, k, size = 1, col = 0xffffff) => { const g = R.poof; g.visible = k < 1; g.position.set(...p); poofM.color.set(col); const e = 1 - Math.pow(1 - Math.min(1, k), 2); g.children.forEach((s) => { s.position.copy(s.userData.d).multiplyScalar((0.4 + e * 1.4) * size); s.scale.setScalar((0.3 + e * 1.2) * size); }); poofM.opacity = 0.9 * (1 - Math.max(0, (k - 0.55) / 0.45)); };
  const NS = 240; const sparks = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.035), new THREE.MeshBasicMaterial({ color: 0xfff6c0 }), NS); sparks.frustumCulled = false; add(sparks); const ssd = Array.from({ length: NS }, () => [r(), r(), r(), r()]);
  const sm4 = new THREE.Matrix4(), sq = new THREE.Quaternion(), sv = new THREE.Vector3(), ss = new THREE.Vector3();
  // Funken: wirbelnde Wolke um c; dir (optional) = Sprühkegel in Richtung dir (Niesen)
  R.setSparks = (c, t, rad = 1, n = NS, sz = 1, col = 0xfff6c0, dirv = null, k = 0) => { sparks.visible = true; sparks.material.color.set(col); sparks.count = n; for (let i = 0; i < n; i++) { const [a, b, d, e] = ssd[i];
      if (dirv) { const sp = (0.2 + k * 2.2) * (0.4 + d); sv.set(c[0] + dirv[0] * sp + (a - 0.5) * sp * 0.8, c[1] + dirv[1] * sp + (b - 0.5) * sp * 0.8 - k * k * 0.3, c[2] + dirv[2] * sp + (e - 0.5) * sp * 0.8); }
      else { const ang = a * 6.28 + t * (0.6 + b), rr = rad * (0.3 + d * 0.7); sv.set(c[0] + Math.cos(ang) * rr, c[1] + (((e + t * 0.25 * (0.5 + b)) % 1) - 0.5) * rad * 1.6, c[2] + Math.sin(ang) * rr); }
      const pulse = sz * (0.6 + 0.6 * Math.abs(Math.sin(t * 6 + i))); ss.setScalar(pulse); sq.setFromAxisAngle(new THREE.Vector3(1, 1, 0).normalize(), t * 3 + i); sm4.compose(sv, sq, ss); sparks.setMatrixAt(i, sm4); } sparks.instanceMatrix.needsUpdate = true; };

  // ---------- Figuren ----------
  const ich = avatar(CAST.ich, KID), bock = avatar(CAST.bock, 1.08), insp = avatar(CAST.insp, 1.05), mama = avatar(CAST.mama, 1.0), hm = avatar(CAST.hm, 1.05);
  const kids = KIDS.map(k => avatar(k, KID));
  const all = [ich, bock, insp, mama, hm, ...kids]; all.forEach(a => scene.add(a));
  // Ranzen auf Bocks Rücken (eigenes Teil am Torso)
  { const bg = new THREE.Group(); bg.position.set(0, 1.0 * S, -0.75 * S); bock.userData.torso.add(bg); bg.add(box(1.5 * S, 1.6 * S, 0.6 * S, M({ color: 0xff5aa8, roughness: 0.7 }), 0, 0, 0, 0.12 * S)); bg.add(box(1.2 * S, 0.5 * S, 0.12 * S, M({ color: 0xffd23f, roughness: 0.6 }), 0, -0.35 * S, -0.34 * S, 0.05 * S));
    [-0.55, 0.55].forEach(x => bg.add(box(0.2 * S, 1.9 * S, 0.06 * S, M({ color: 0xffd23f }), x * S, 0, 1.33 * S, 0.02 * S)));
    bg.visible = false; bock.userData.bag = bg; }
  Object.assign(R, { world, sch, ich, bock, insp, mama, hm, kids, all, mats, sparks, conf });
  function reset() {
    sch.visible = true; sparks.visible = false; conf.visible = false; R.slides.visible = false; R.pizzaSign.visible = false; R.mess.visible = false; R.yardMess.visible = false;
    R.pizzaStacks.forEach(g => g.visible = true); R.tablePizzas.forEach(p => p.visible = true); R.onAir.material.emissiveIntensity = 0.4; R.onAirSign.material.emissiveIntensity = 0;
    R.handset.position.set(0, 0.17, 0); R.handset.rotation.set(0, 0, 0); R.setSlip(0); R.drum.rotation.set(0, 0, 0); R.crank.rotation.set(0, 0, 0);
    props.forEach(p => { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.scale.setScalar(1); });
    R.zzz.forEach(z => z.visible = false);
    all.forEach(a => { a.visible = false; a.rotation.order = 'YXZ'; a.rotation.set(0, 0, 0); a.position.set(0, -100, 0); a.scale.setScalar(a.userData.sc); a.userData.torso.rotation.set(0, 0, 0); a.userData.head.rotation.set(0, 0, 0); a.userData.legs.forEach(l => l.rotation.set(0, 0, 0)); a.userData.arms.forEach(l => l.rotation.set(0, 0, 0)); pose(a, {}); a.userData.hip.position.y = 2 * S; a.userData.setMouthOpen(false); a.userData.setFace(a === bock || a === insp ? 'grim' : 'smile'); a.userData.gtie.visible = false; });
    bock.userData.bag.visible = false;
  }
  reset();
  return { R, reset };
}
