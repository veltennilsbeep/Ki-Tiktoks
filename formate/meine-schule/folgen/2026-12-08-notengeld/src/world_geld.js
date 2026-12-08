// Welt „Talerschule“ (Noten-Geld, Vorlage Monsterschule/Heldenschule): große weiße Schule (U-Form, 3 Etagen) mit bunter Schrift TALERSCHULE, goldene €-Fahnen,
// Noten-Kurs-Tafel auf dem Hof, goldene „1“ auf Sockel, Emils Villa mit Pool direkt neben dem Schulhof (rechts), Sportplatz links, dichte Stadt ringsum.
// Schule: Front nach +z, Hof z -3..28, Straße vor der Schule bei z = 40. Innenräume weit weg: Klassenzimmer (x = 400), Fahrradkeller (z = -120), Mensa (z = 240).
import * as THREE from 'three';
import { createAvatar, pose } from './avatar.js';
import { faceTex } from './faces.js';
import { T, M, mesh, box, boxUV, cyl, sphere, label, rng, gable } from './tex.js';

export const S = 0.36, KID = 0.85;
export const H1 = 4.4, FLOORS = 3, SH = H1 * FLOORS;      // Etagenhöhe, Schulhöhe
export const ROOF = SH + 0.05;
export const BENCH = [-12, 0, 16];
export const TREE = [-15, 0, 13];
export const CHURCH = [-105, 0, 145];
export const SPIRE_TOP = 58;
export const VILLA = [50, 0, -4], POOL = [50, 0, 12];
export const CLASS = [400, 0, 0], CELLAR = [400, 0, -120], MENSA = [400, 0, 240];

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
export const CAST = {
  ich:   { skin: 0xf0c49a, face: 'smile', hair: { style: 'fringe', color: 0x4a2814 }, top: { type: 'hoodie', color: 0xff6a1a, zip: true }, bottom: { type: 'jeans', color: 0x3a5a8a }, shoes: { color: 0xf4f4f4, sole: 0x1fb8e8 }, bag: { color: 0x2a8a5a, strap: 0x1a2030 } },
  emil:  { skin: 0xf6d2b0, face: 'smile', hair: { style: 'swoop', color: 0xe8c060 }, top: { type: 'jacket', color: 0xf4ecd8, kind: 'cotton', inner: 0xffffff }, bottom: { type: 'slacks', color: 0xd8c8a0 }, shoes: { color: 0xffffff, sole: 0xffc81e } },
  pfen:  { skin: 0xf2cfae, face: 'smile', hair: { style: 'bun', color: 0x9a9aa4 }, top: { type: 'sweater', color: 0x1fa89a, inner: 0xffffff }, bottom: { type: 'skirt', color: 0x2a3448 }, shoes: { color: 0x5a3a22, sole: 0x2a1a10, tights: 0x6a5a5a }, glasses: 0x1a1a1a },
  koch:  { skin: 0xe8b890, face: 'smile', hair: { style: 'fringe', color: 0x2a1a10 }, top: { type: 'shirt', color: 0xffffff, tie: 0xd8222a }, bottom: { type: 'slacks', color: 0x3a3a44 }, shoes: { color: 0x1a1a1a, sole: 0x1a1a1a } },
};
// reiche Kinder (Gold-Ketten, Markenlook) + normale Mitschüler
const RICH = [
  { skin: 0xf2d0b0, face: 'smile', hair: { style: 'ponytail', color: 0xf0d070 }, top: { type: 'hoodie', color: 0xff7ab8, zip: true }, bottom: { type: 'jogger', color: 0xff7ab8, stripe: 0xffffff }, shoes: { color: 0xffffff, sole: 0xffc81e } },   // Lara
  { skin: 0x8a5a3a, face: 'smile', hair: { style: 'curly', color: 0x1a1008 }, top: { type: 'jacket', color: 0x7a3fd0, kind: 'cotton', inner: 0x111111 }, bottom: { type: 'cargo', color: 0xf0f0f0 }, shoes: { color: 0x111111, sole: 0xffc81e } }, // Kofi
  { skin: 0xf0c8a0, face: 'smile', hair: { style: 'fringe', color: 0x101010 }, top: { type: 'shirt', color: 0x9ad0ff, tie: 0xffc81e }, bottom: { type: 'slacks', color: 0x1a2a4a }, shoes: { color: 0x6a3a1e, sole: 0x2a1a10 } },  // Moritz
  { skin: 0xe8c0a0, face: 'smile', hair: { style: 'long', color: 0x6a3a1e }, top: { type: 'tee', color: 0x1a1a1e, print: '€', printColor: 0xffc81e }, bottom: { type: 'skirt', color: 0xffc81e }, shoes: { color: 0xffffff, sole: 0xff3b8a, tights: 0xf0d0b0 } }, // Sophie
];
const NORM = [
  { skin: 0xf0c49a, face: 'smile', hair: { style: 'spiky', color: 0x3a2a1a }, top: { type: 'tee', color: 0x3ab84a, print: 'bolt', printColor: 0xffffff }, bottom: { type: 'shorts', color: 0x2a2a34, stripe: 0xffd23f }, shoes: { color: 0xffd23f, sole: 0xffffff } },
  { skin: 0xd8a07a, face: 'smile', hair: { style: 'bun', color: 0x2a1a10 }, top: { type: 'flannel', color: 0xd8222a, inner: 0x222222 }, bottom: { type: 'jeans', color: 0x3a4a6a }, shoes: { color: 0x2a2a2a, sole: 0x9aff3a } },
];
// Klassenzimmer: Zweier-Tische (Mitte), Schüler schauen nach -z zur Tafel
export const DESKS = [[-4, -2], [0, -2], [4, -2], [-4, 0.6], [0, 0.6], [4, 0.6], [-4, 3.2], [0, 3.2], [4, 3.2]];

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

  // ================= TALERSCHULE = Gold-Bank-Palast (Neubau 08.12. abends, Nils: „Schulen sehen immer gleich aus“) =================
  // Look: goldene Stunde, Marmor + Gold, Säulen-Tempelfront wie eine Bank, riesiger Schriftzug im Fries, Kuppel mit drehender Goldmünze,
  // offene Tresortür als Eingang, roter Teppich, Münzbrunnen, Palmen in Goldkübeln.
  const sch = new THREE.Group(); add(sch);
  const marble = M({ map: canvasTex(512, 512, (x, w, h) => { const rr = rng(77); x.fillStyle = '#f4efe6'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(150,140,130,${0.08 + rr() * 0.12})`; x.lineWidth = 1 + rr() * 2; x.beginPath(); let px = rr() * w, py = rr() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (rr() - 0.4) * 90; py += (rr() - 0.5) * 60; x.lineTo(px, py); } x.stroke(); } for (let j = 0; j < 8; j++) { x.fillStyle = 'rgba(120,110,100,0.12)'; x.fillRect(0, j * 64, w, 2); } }, [3, 3]), roughness: 0.35 });
  const goldM = M({ color: 0xffc81e, metalness: 0.9, roughness: 0.22, emissive: 0x5a3a00, emissiveIntensity: 0.3 });
  const palFac = M({ map: facadeTex('#f2ece0', '#e8b820', '#6a9cc8', 91), roughness: 0.4 });
  { // Haupthaus + Flügel (Marmor, goldene Fensterrahmen), Gesimse in Gold
    const main = facadeBox(52, 15, 18, palFac, marble, 3.4, 5); main.position.set(0, 7.5, -12); sch.add(main);
    sch.add(box(53, 0.8, 19, goldM, 0, 15.2, -12)); sch.add(boxUV(53, 1.4, 19, marble, 0, 0.7, -12, 3));
    [-1, 1].forEach(s => { const wing = facadeBox(12, 11, 22, palFac, marble, 3.4, 5); wing.position.set(s * 24.5, 5.5, 5); sch.add(wing); sch.add(box(12.6, 0.6, 22.6, goldM, s * 24.5, 11.2, 5)); sch.add(boxUV(12.6, 1.2, 22.6, marble, s * 24.5, 0.6, 5, 3));
      for (let z = -4; z <= 14; z += 3) { const u = mesh(new THREE.SphereGeometry(0.5, 12, 8), goldM, s * 24.5 + s * 5.8, 12.0, z); sch.add(u); } });
    // Säulenhalle (Tempelfront) vor dem Haupthaus: Podest, 10 Säulen mit Goldkapitell, Gebälk, Giebel
    sch.add(boxUV(34, 1.3, 7, marble, 0, 0.65, -0.3, 2));
    for (let k = 0; k < 5; k++) sch.add(boxUV(34 + 2 - k * 0.4, 0.26, 1.0, marble, 0, 0.13 + k * 0.26, 3.6 - k * 0.5 + 0.0, 2));
    for (let i = 0; i < 10; i++) { const x = -15.3 + i * 3.4; const c = mesh(new THREE.CylinderGeometry(0.62, 0.72, 11.2, 20), marble, x, 1.3 + 5.6, 1.2); sch.add(c); sch.add(box(1.7, 0.5, 1.7, goldM, x, 12.75, 1.2)); sch.add(box(1.7, 0.4, 1.7, marble, x, 1.5, 1.2)); for (let f = 0; f < 10; f++) { const a = f / 10 * Math.PI * 2; sch.add(box(0.06, 10.6, 0.06, M({ color: 0xd8d0c0 }), x + Math.cos(a) * 0.66, 6.9, 1.2 + Math.sin(a) * 0.66)); } }
    sch.add(boxUV(36, 1.0, 6.5, marble, 0, 13.5, -0.6, 2));
    // Fries mit riesigem Gold-Schriftzug TALERSCHULE
    const ft = canvasTex(2048, 200, (x, w, h) => { x.fillStyle = '#2a1e10'; x.fillRect(0, 0, w, h); x.font = 'bold 168px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; const g = x.createLinearGradient(0, 20, 0, 180); g.addColorStop(0, '#fff2a0'); g.addColorStop(0.5, '#ffc81e'); g.addColorStop(1, '#b07800'); x.fillStyle = g; x.letterSpacing = '24px'; x.fillText('TALERSCHULE', w / 2, h / 2 + 10); x.strokeStyle = '#ffc81e'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); });
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(34, 3.3), new THREE.MeshStandardMaterial({ map: ft, emissive: 0xffffff, emissiveMap: ft, emissiveIntensity: 0.35, roughness: 0.35, metalness: 0.3 })); fr.position.set(0, 15.6, 2.66); sch.add(fr); sch.add(box(35, 3.5, 0.5, marble, 0, 15.6, 2.38));
    const ped = gable(36, 6, 6.5, marble); ped.position.set(0, 17.35, -0.6); sch.add(ped);
    const ce = mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.3, 32), goldM, 0, 19.3, 2.6); ce.rotation.x = Math.PI / 2; sch.add(ce); const cel = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), new THREE.MeshBasicMaterial({ map: label('€', { bg: 'none', color: '#7a4a00', size: 220, w: 256, h: 256 }), transparent: true })); cel.position.set(0, 19.3, 2.77); sch.add(cel);
    // Kuppel mit Goldrippen + drehende Riesenmünze
    const dome = mesh(new THREE.SphereGeometry(8.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M({ color: 0xe8b040, metalness: 0.75, roughness: 0.3, emissive: 0x4a2a00, emissiveIntensity: 0.25 }), 0, 16, -13); sch.add(dome); sch.add(mesh(new THREE.CylinderGeometry(8.8, 8.8, 2.4, 32), marble, 0, 16.4, -13));
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const rb = mesh(new THREE.TorusGeometry(8.55, 0.12, 6, 24, Math.PI / 2), goldM, 0, 16, -13); rb.rotation.set(0, a, Math.PI / 2); sch.add(rb); }
    const coinG = new THREE.Group(); coinG.position.set(0, 27.5, -13); sch.add(coinG); const cn = mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.4, 40), goldM, 0, 0, 0); cn.rotation.x = Math.PI / 2; coinG.add(cn); [-1, 1].forEach(s => { const f = new THREE.Mesh(new THREE.CircleGeometry(2.1, 40), new THREE.MeshStandardMaterial({ map: label('1 €', { bg: '#ffc81e', color: '#7a4a00', size: 120, w: 256, h: 256 }), metalness: 0.6, roughness: 0.3 })); f.position.z = s * 0.21; f.rotation.y = s > 0 ? 0 : Math.PI; coinG.add(f); }); coinG.add(cyl(0.15, 0.15, 3, goldM, 0, -2.6, 0, 8)); sch.userData.coin = coinG;
    // Eingang: offene runde Tresortür (Stahl mit Goldbolzen), dahinter warmes Licht
    sch.add(mesh(new THREE.CircleGeometry(2.6, 40), new THREE.MeshBasicMaterial({ color: 0xffd890 }), 0, 4.0, -2.94));
    const ring = mesh(new THREE.TorusGeometry(2.75, 0.35, 12, 40), M({ color: 0x9aa4b0, metalness: 0.9, roughness: 0.25 }), 0, 4.0, -2.85); sch.add(ring);
    const vd = new THREE.Group(); vd.position.set(2.75, 4.0, -2.6); vd.rotation.y = -1.25; sch.add(vd); const vdd = mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.9, 40), M({ color: 0xb0b8c4, metalness: 0.9, roughness: 0.2 }), 2.6, 0, 0.3); vdd.rotation.x = Math.PI / 2; vd.add(vdd);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; const b = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.6, 10), goldM, 2.6 + Math.cos(a) * 2.2, Math.sin(a) * 2.2, 0.85); b.rotation.x = Math.PI / 2; vd.add(b); }
    const whl = mesh(new THREE.TorusGeometry(0.8, 0.09, 8, 24), goldM, 2.6, 0, 0.85); vd.add(whl); [0, 1, 2].forEach(k => { const sp = box(1.7, 0.1, 0.1, goldM, 2.6, 0, 0.85); sp.rotation.z = k * Math.PI / 3; vd.add(sp); });
    const vl = new THREE.PointLight(0xffd08a, 14, 14, 1.4); vl.position.set(0, 4, -1); sch.add(vl);
    // Goldene Laternen an der Treppe
    [-9, 9].forEach(x => { sch.add(cyl(0.12, 0.15, 3.6, goldM, x, 3.1, 3.4, 10)); sch.add(sphere(0.38, new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), x, 5.1, 3.4, 12)); });
  }
  // Roter Teppich vom Tor bis zur Tresortür, Palmen in Goldkübeln, Münzbrunnen
  { const rc = M({ color: 0xc8142a, roughness: 0.9 }); const cp = mesh(new THREE.PlaneGeometry(3, 30), rc, 0, 0.045, 17); cp.rotation.x = -Math.PI / 2; cp.castShadow = false; add(cp); [-1.55, 1.55].forEach(x => add(box(0.12, 0.03, 30, goldM, x, 0.05, 17)));
    for (let k = 0; k < 5; k++) { const z = 3.6 - k * 0.5 - 0.25; add(box(3, 0.02, 1.0, rc, 0, 0.27 + k * 0.26, z)); }
    const palmPot = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); add(g); g.add(cyl(0.55, 0.42, 0.9, goldM, 0, 0.45, 0, 16)); for (let i = 0; i < 7; i++) g.add(cyl(0.13 - i * 0.006, 0.15 - i * 0.006, 0.6, M({ color: 0x8a6a48, roughness: 0.9 }), Math.sin(i * 0.3) * 0.12, 1.2 + i * 0.6, 0, 8));
      for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; const lf = box(0.4, 0.04, 1.8, M({ color: 0x3aa83a, roughness: 0.8 }), Math.sin(a) * 0.8, 5.3, Math.cos(a) * 0.8); lf.rotation.order = 'YXZ'; lf.rotation.y = a; lf.rotation.x = 0.4; g.add(lf); } };
    [4, 11, 18, 25].forEach(z => { palmPot(-4.6, z); palmPot(4.6, z); });
    const fx = -9.5, fz = 22; add(cyl(2.4, 2.6, 0.7, marble, fx, 0.35, fz, 28)); const wt = cyl(2.15, 2.15, 0.05, M({ color: 0x3ac8f0, roughness: 0.05, metalness: 0.3, emissive: 0x0a4a6a, emissiveIntensity: 0.4 }), fx, 0.66, fz, 28); add(wt);
    add(cyl(0.35, 0.5, 2.2, marble, fx, 1.1, fz, 12)); add(cyl(1.0, 0.3, 0.3, goldM, fx, 2.3, fz, 16));
    for (let k = 0; k < 24; k++) { const a = k * 2.4, rr = 0.4 + (k % 5) * 0.33; add(cyl(0.08, 0.08, 0.02, goldM, fx + Math.cos(a) * rr, 0.69, fz + Math.sin(a) * rr, 10)); }
    const jet = mesh(new THREE.ConeGeometry(0.6, 1.6, 12, 1, true), M({ color: 0xcfefff, transparent: true, opacity: 0.45, depthWrite: false, roughness: 0.05 }), fx, 3.2, fz); jet.rotation.x = Math.PI; add(jet);
    // goldenes Tor mit Schriftzug-Bogen am Hof-Eingang (z = 31)
    [-1, 1].forEach(s => { add(boxUV(1.2, 5.2, 1.2, marble, s * 4.2, 2.6, 31, 1)); add(sphere(0.6, goldM, s * 4.2, 5.7, 31, 16)); });
    const arc = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.18, 8, 32, Math.PI), goldM); arc.position.set(0, 5.2, 31); add(arc);
    const at = canvasTex(1024, 220, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = 'bold 150px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = '#5a3a00'; x.strokeText('WILLKOMMEN', w / 2, h / 2 + 6); x.fillStyle = '#ffd84a'; x.fillText('WILLKOMMEN', w / 2, h / 2 + 6); });
    const ap = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.3), new THREE.MeshBasicMaterial({ map: at, transparent: true })); ap.position.set(0, 7.0, 31.1); add(ap);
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

  // ---------- Emils Villa mit Pool (direkt neben dem Schulhof, rechts) ----------
  const villa = new THREE.Group(); villa.position.set(...VILLA); add(villa);
  { const wM = M({ map: T.plaster(0xfbfaf6, 3), roughness: 0.7 }), glassM = M({ color: 0x8ac8f0, roughness: 0.05, metalness: 0.5, emissive: 0x1a3a5a, emissiveIntensity: 0.15 }), goldT = M({ color: 0xffc81e, metalness: 0.85, roughness: 0.25, emissive: 0x6a4a00, emissiveIntensity: 0.25 }), darkM = M({ color: 0x2a2a30, roughness: 0.5 });
    villa.add(boxUV(20, 4.2, 12, wM, 0, 2.1, -2, 3)); villa.add(boxUV(15, 3.8, 10, wM, -1.5, 6.1, -3, 3)); villa.add(box(21, 0.35, 13, darkM, 0, 4.3, -2)); villa.add(box(16, 0.35, 11, darkM, -1.5, 8.15, -3));
    // große Glasfronten nach +z (zum Pool) mit Goldrahmen
    for (let i = -4; i <= 4; i++) { villa.add(box(1.9, 3.4, 0.08, glassM, i * 2.1, 2.0, 4.04)); villa.add(box(0.12, 3.6, 0.16, goldT, i * 2.1 + 1.05, 2.0, 4.06)); }
    for (let i = -3; i <= 3; i++) { villa.add(box(1.9, 3.0, 0.08, glassM, -1.5 + i * 2.1, 6.0, 2.04)); villa.add(box(0.12, 3.2, 0.16, goldT, -1.5 + i * 2.1 + 1.05, 6.0, 2.06)); }
    // Glasbalkon oben, goldene Buchstaben, Seitenfenster zur Schule (-x)
    villa.add(box(15, 1.0, 0.06, M({ color: 0xbfe8ff, roughness: 0.05, transparent: true, opacity: 0.45, depthWrite: false }), -1.5, 4.95, 4.1)); villa.add(box(15, 0.08, 0.1, goldT, -1.5, 5.45, 4.1));
    const vs = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.0), M({ map: label('VILLA EMIL', { bg: 'none', color: '#ffc81e', size: 150, w: 1024, h: 200, stroke: 10, strokeColor: '#5a3a00' }), transparent: true, metalness: 0.5, roughness: 0.3 })); vs.position.set(5.5, 7.0, 2.08); villa.add(vs);
    for (let z = -6; z <= 2; z += 2.6) { const sw = box(0.08, 2.6, 1.8, glassM, -10.04, 2.2, z); villa.add(sw); const sw2 = box(0.08, 2.4, 1.8, glassM, -9.29, 6.0, z - 0.5); villa.add(sw2); }
    // Terrasse (Holz) + Pool
    plane(26, 14, M({ map: T.planks(0xc89a68, 1, 1, 21), roughness: 0.7 }), VILLA[0], 0.05, VILLA[2] + 11, 6, 3);
    const P = [POOL[0] - VILLA[0], POOL[2] - VILLA[2]];
    villa.add(box(13, 0.25, 7.6, M({ color: 0xf4f4f0, roughness: 0.5 }), P[0], 0.12, P[1]));
    const water = new THREE.Mesh(new THREE.PlaneGeometry(12, 6.6, 1, 1), M({ color: 0x28c8f0, roughness: 0.06, metalness: 0.25, emissive: 0x0a5a7a, emissiveIntensity: 0.35 })); water.rotation.x = -Math.PI / 2; water.position.set(P[0], 0.27, P[1]); water.receiveShadow = true; villa.add(water);
    // Rutsche (rot) + Sprungbrett, Schwimmring Flamingo-pink, Liegen, Sonnenschirme
    { const sl = new THREE.Group(); sl.position.set(P[0] - 5.2, 0, P[1] - 4.6); villa.add(sl); sl.add(box(0.8, 2.6, 0.8, M({ color: 0xffd23f }), 0, 1.3, -0.6)); const ch = box(0.7, 0.12, 4.0, M({ color: 0xe8322a, roughness: 0.35 }), 0, 1.45, 1.4); ch.rotation.x = 0.62; sl.add(ch); [-0.37, 0.37].forEach(x => { const r = box(0.06, 0.25, 4.0, M({ color: 0xe8322a, roughness: 0.35 }), x, 1.55, 1.4); r.rotation.x = 0.62; sl.add(r); }); }
    villa.add(box(0.6, 0.08, 2.4, M({ color: 0x1f8ad8 }), P[0] + 3, 0.6, P[1] - 4.0));
    const ring = mesh(new THREE.TorusGeometry(0.55, 0.22, 10, 22), M({ color: 0xff7ab8, roughness: 0.35 }), P[0] + 2.0, 0.33, P[1] + 0.6); ring.rotation.x = Math.PI / 2; villa.add(ring); villa.userData.ring = ring;
    const ring2 = mesh(new THREE.TorusGeometry(0.5, 0.2, 10, 22), M({ color: 0xffd23f, roughness: 0.35 }), P[0] - 2.5, 0.33, P[1] + 1.4); ring2.rotation.x = Math.PI / 2; villa.add(ring2);
    const lounger = (x, z, c) => { const g = new THREE.Group(); g.position.set(x, 0, z); villa.add(g); g.add(box(0.7, 0.12, 1.9, M({ color: 0xffffff }), 0, 0.4, 0)); const bk = box(0.7, 0.1, 0.8, M({ color: 0xffffff }), 0, 0.65, -0.95); bk.rotation.x = -0.7; g.add(bk); g.add(box(0.66, 0.06, 1.8, M({ color: c }), 0, 0.48, 0.05)); [[-0.3, -0.8], [0.3, -0.8], [-0.3, 0.8], [0.3, 0.8]].forEach(([a, b]) => g.add(box(0.05, 0.36, 0.05, goldT, a, 0.18, b))); };
    lounger(P[0] + 7.5, P[1] - 1.5, 0x1fb8e8); lounger(P[0] + 8.6, P[1] - 1.5, 0xff7ab8); lounger(P[0] + 7.5, P[1] + 2.2, 0xffd23f);
    const umb = (x, z, c) => { villa.add(cyl(0.04, 0.04, 2.6, goldT, x, 1.3, z, 8)); villa.add(mesh(new THREE.ConeGeometry(1.4, 0.6, 12), M({ color: c, roughness: 0.7, side: THREE.DoubleSide }), x, 2.7, z)); };
    umb(P[0] + 8, P[1] + 0.3, 0xffffff); umb(P[0] - 8.5, P[1] + 1.5, 0xff7ab8);
    // Palmen
    const palm = (x, z, h = 5) => { const g = new THREE.Group(); g.position.set(x, 0, z); villa.add(g); for (let i = 0; i < 8; i++) { const s = cyl(0.18 - i * 0.008, 0.2 - i * 0.008, h / 8 + 0.02, M({ color: 0x8a6a48, roughness: 0.9 }), Math.sin(i * 0.25) * 0.25, h / 16 + i * h / 8, 0, 8); g.add(s); }
      for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; const lf = box(0.5, 0.05, 2.4, M({ color: 0x3aa83a, roughness: 0.8 }), Math.sin(a) * 1.0 + 0.25, h + 0.1, Math.cos(a) * 1.0); lf.rotation.y = a; lf.rotation.x = 0.35; lf.rotation.order = 'YXZ'; g.add(lf); } };
    palm(P[0] - 8.5, P[1] - 3.5, 5.5); palm(P[0] + 9.5, P[1] + 4.5, 6); palm(P[0] + 10, P[1] - 4.5, 5);
    // goldenes Auto in der Einfahrt + Party-Lautsprecher
    { const g = new THREE.Group(); g.position.set(9.5, 0, -12); g.rotation.y = Math.PI / 2; villa.add(g); g.add(box(2.0, 0.6, 4.6, goldT, 0, 0.6, 0, 0.15)); g.add(box(1.8, 0.55, 2.0, M({ color: 0x1a2028, roughness: 0.1, metalness: 0.6 }), 0, 1.15, -0.3, 0.1)); [[-0.95, 1.4], [0.95, 1.4], [-0.95, -1.4], [0.95, -1.4]].forEach(([a, b]) => { const w = cyl(0.34, 0.34, 0.25, mats.black, a, 0.34, b, 14); w.rotation.z = Math.PI / 2; g.add(w); }); }
    [[P[0] + 6.3, P[1] - 3.6]].forEach(([x, z]) => { villa.add(box(0.6, 1.1, 0.6, darkM, x, 0.55, z)); { const sp = cyl(0.2, 0.2, 0.04, M({ color: 0x555555 }), x, 0.75, z + 0.31, 16); sp.rotation.x = Math.PI / 2; villa.add(sp); } });
    // Glaszaun mit Goldkante zum Schulhof (x = 37) + Hecke hinten
    for (let z = -16; z <= 26; z += 2) { villa.add(box(0.06, 1.2, 1.96, M({ color: 0xcfefff, roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false }), 37 - VILLA[0], 0.6, z - VILLA[2])); villa.add(box(0.1, 0.08, 2.0, goldT, 37 - VILLA[0], 1.22, z - VILLA[2])); }
    for (let x = 38; x <= 64; x += 2.2) villa.add(box(2.1, 2.2, 1.0, M({ map: T.leaves(0x2f8a2e), roughness: 0.9 }), x - VILLA[0], 1.1, -17 - VILLA[2]));
    for (let z = -16; z <= 28; z += 2.2) villa.add(box(1.0, 2.2, 2.1, M({ map: T.leaves(0x2f8a2e), roughness: 0.9 }), 64 - VILLA[0], 1.1, z - VILLA[2]));
    villa.add(box(28, 0.1, 13, M({ map: T.grass(0x52c040, 1), roughness: 0.95 }), 51 - VILLA[0], 0.04, 23.5 - VILLA[2]));
  }

  // ---------- Geld-Deko an der Schule: goldene €-Fahnen, Noten-Kurs-Tafel, goldene 1 ----------
  { const flagM = M({ color: 0xffc81e, roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide }), flagM2 = M({ color: 0x1fa85a, roughness: 0.7, side: THREE.DoubleSide });
    [-14, -9, 9, 14].forEach((x, i) => { add(cyl(0.08, 0.1, 9, mats.steel, x, 4.5, 2.2, 8)); const f = mesh(new THREE.PlaneGeometry(1.6, 2.6, 6, 1), i % 2 ? flagM2 : flagM, x + 0.85, 7.4, 2.2); const p = f.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 2.5) * 0.12); f.geometry.computeVertexNormals(); add(f);
      const em = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), M({ map: label('€', { bg: 'none', color: i % 2 ? '#ffd23f' : '#ffffff', size: 220, w: 256, h: 256 }), transparent: true, side: THREE.DoubleSide })); em.position.set(x + 0.85, 7.5, 2.32); add(em); });
    // Noten-Kurs-Tafel (wie an der Börse)
    const kt = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#10141c'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffc81e'; x.font = 'bold 96px Poppins'; x.textAlign = 'center'; x.fillText('NOTEN-KURS', w / 2, 120);
      const rows = [['1', '+1.000 €', '#3aff6a'], ['2', '+500 €', '#3aff6a'], ['3', '+100 €', '#3aff6a'], ['4', '0 €', '#ffffff'], ['5', '−100 €', '#ff5a5a'], ['6', '−1.000 €', '#ff5a5a']];
      rows.forEach(([n, v, c], i) => { const y = 250 + i * 130; x.fillStyle = 'rgba(255,255,255,0.08)'; x.fillRect(40, y - 85, w - 80, 110); x.textAlign = 'left'; x.fillStyle = '#ffffff'; x.font = 'bold 90px Poppins'; x.fillText('NOTE ' + n, 80, y); x.textAlign = 'right'; x.fillStyle = c; x.fillText(v + (c === '#ff5a5a' ? ' ▼' : c === '#3aff6a' ? ' ▲' : ''), w - 80, y); }); });
    const kb = new THREE.Group(); kb.position.set(-9.5, 0, 7.5); kb.rotation.y = 0.35; add(kb); [-1.6, 1.6].forEach(x => kb.add(cyl(0.1, 0.1, 5.4, mats.steel, x, 2.7, -0.1, 8))); kb.add(box(3.8, 3.8, 0.25, M({ color: 0x2a2a30 }), 0, 3.3, -0.1)); const kp = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.5), new THREE.MeshBasicMaterial({ map: kt })); kp.position.set(0, 3.3, 0.04); kb.add(kp);
    // goldene „1“ auf Sockel mitten im Hof
    const one = new THREE.Group(); one.position.set(6.5, 0, 14); one.rotation.y = -0.4; add(one); one.add(boxUV(2.0, 1.0, 2.0, mats.schoolBase, 0, 0.5, 0, 1)); one.add(box(0.7, 3.0, 0.5, mats.gold, 0, 2.5, 0)); const fl = box(0.9, 0.5, 0.5, mats.gold, -0.35, 3.75, 0); fl.rotation.z = 0.6; one.add(fl); one.add(box(1.5, 0.3, 0.6, mats.gold, 0, 1.15, 0)); }

  // ---------- Klassenzimmer (Mathetest) ----------
  const cls = new THREE.Group(); cls.position.set(...CLASS); add(cls);
  const lamps = [], screens = [], calcs = [];
  const screenOn = new THREE.MeshBasicMaterial({ color: 0x8ad8ff }), screenOff = new THREE.MeshBasicMaterial({ color: 0x0a0c10 });
  const lampOn = M({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.2 }), lampOff = M({ color: 0xd8d8d8, roughness: 0.6 });
  { const wallM = M({ map: T.plaster(0xfff0c8, 3) }), floorM = M({ map: T.planks(0xc89a68, 3, 3, 7), roughness: 0.7 });
    cls.add(boxUV(14, 0.2, 11, floorM, 0, -0.06, 0, 3)); cls.add(boxUV(14, 0.2, 11, mats.white, 0, 3.7, 0, 3));
    cls.add(boxUV(14, 3.8, 0.3, wallM, 0, 1.8, -5.6, 3)); cls.add(boxUV(14, 3.8, 0.3, wallM, 0, 1.8, 5.6, 3));
    cls.add(boxUV(0.3, 3.8, 11, wallM, -7.1, 1.8, 0, 3)); cls.add(boxUV(0.3, 3.8, 11, wallM, 7.1, 1.8, 0, 3));
    [[0, -5.43, 14], [0, 5.43, 14]].forEach(([x, z, w]) => cls.add(box(w, 0.12, 0.04, M({ color: 0x8a6a4a }), x, 0.06, z)));
    // Fenster links (Milchglas hell, Tageslicht) mit Rahmen
    [-3.5, 0, 3.5].forEach(z => { cls.add(box(0.1, 2.3, 2.6, mats.white, -6.95, 1.9, z)); const g = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.1), new THREE.MeshStandardMaterial({ color: 0xe8f4ff, emissive: 0xdff0ff, emissiveIntensity: 0.9, roughness: 0.3 })); g.rotation.y = Math.PI / 2; g.position.set(-6.88, 1.9, z); cls.add(g); cls.add(box(0.06, 2.1, 0.06, mats.white, -6.86, 1.9, z)); cls.add(box(0.25, 0.08, 2.7, mats.white, -6.85, 0.75, z)); });
    // Tafel: Mathetest
    const bt = canvasTex(2048, 820, (x, w, h) => { x.fillStyle = '#2f5a46'; x.fillRect(0, 0, w, h); const r2 = rng(4); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(255,255,255,${r2() * 0.04})`; x.fillRect(r2() * w, r2() * h, 30, 6); }
      x.fillStyle = '#ffffff'; x.font = 'bold 150px Poppins'; x.fillText('MATHETEST', 80, 190); x.fillStyle = '#ffd23f'; x.font = 'bold 120px Poppins'; x.fillText('EINS = 10.000 €', 80, 380); x.fillStyle = '#ff8a8a'; x.fillText('SECHS = −1.000 €', 80, 540);
      x.fillStyle = '#ffffff'; x.font = 'bold 80px Poppins'; x.fillText('37 × 8 = ?', 1300, 690); x.fillText('1.250 − 475 = ?', 80, 720); x.strokeStyle = '#ffffff'; x.lineWidth = 8; x.strokeRect(1420, 120, 520, 330); x.font = 'bold 70px Poppins'; x.fillText('KEINE', 1520, 250); x.fillText('HANDYS!', 1490, 360); });
    cls.add(box(7.4, 3.0, 0.1, M({ color: 0x6a4a30 }), -0.5, 1.95, -5.42)); const brd = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 2.8), M({ map: bt, roughness: 0.9 })); brd.position.set(-0.5, 1.95, -5.36); cls.add(brd);
    cls.add(box(7.0, 0.06, 0.18, mats.white, -0.5, 0.52, -5.3));
    // Poster hinten + Uhr
    [['BÖRSEN-AG', '#1fa85a', -4], ['ZINSEN SIND COOL', '#1f8ad8', 0], ['NOTE 1 = VILLA', '#ffb81e', 4]].forEach(([t, c, x]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), M({ map: label(t, { bg: c, color: '#ffffff', size: 100, w: 1100, h: 520 }) })); p.position.set(x, 2.3, 5.43); p.rotation.y = Math.PI; cls.add(p); });
    const clk = cyl(0.35, 0.35, 0.05, M({ color: 0xffffff }), 4.5, 3.0, -5.42, 24); clk.rotation.x = Math.PI / 2; cls.add(clk);
    // Tür rechts hinten
    cls.add(box(0.1, 2.3, 1.2, M({ map: T.planks(0x9a6a42, 1, 1, 4) }), 7.0, 1.15, 4.0));
    // Pulte: jeder Platz mit Tablet (Bildschirm an/aus) + reiche Plätze mit goldenem Taschenrechner
    const deskM = M({ map: T.planks(0xd8b080, 1, 1, 9) }), legM = M({ color: 0x5a6470, metalness: 0.5, roughness: 0.4 }), chairM = M({ color: 0x1fa85a, roughness: 0.6 });
    DESKS.forEach(([x, z], di) => { const d = new THREE.Group(); d.position.set(x, 0, z); cls.add(d); d.add(boxUV(1.7, 0.06, 0.7, deskM, 0, 0.75, 0, 1)); [[-0.78, -0.3], [0.78, -0.3], [-0.78, 0.3], [0.78, 0.3]].forEach(([a, b]) => d.add(box(0.05, 0.75, 0.05, legM, a, 0.375, b)));
      [-0.42, 0.42].forEach(sx => { const c = new THREE.Group(); c.position.set(sx, 0, 0.62); d.add(c); c.add(box(0.46, 0.05, 0.44, chairM, 0, 0.45, 0, 0.02)); c.add(box(0.46, 0.42, 0.04, chairM, 0, 0.72, 0.22, 0.02)); [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].forEach(([a, b]) => c.add(box(0.03, 0.45, 0.03, legM, a, 0.225, b)));
        const tb = new THREE.Group(); tb.position.set(sx + 0.12, 0.8, -0.12); tb.rotation.x = -0.25; d.add(tb); tb.add(box(0.26, 0.012, 0.19, M({ color: 0x2a2a30, roughness: 0.4 }), 0, 0, 0)); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.16), screenOn); sc.rotation.x = -Math.PI / 2; sc.position.y = 0.008; tb.add(sc); screens.push(sc); }); });
    // Lehrerpult + Lampen
    cls.add(boxUV(1.8, 0.8, 0.8, M({ map: T.planks(0x7a4a2a, 1, 1, 3) }), -4.6, 0.4, -4.2, 1));
    [[-3.5, -2], [3.5, -2], [-3.5, 2.5], [3.5, 2.5]].forEach(([x, z]) => { const l = box(1.4, 0.06, 0.4, lampOn, x, 3.57, z); cls.add(l); lamps.push(l); });
    const l1 = new THREE.PointLight(0xfff2dc, 16, 16, 1.2); l1.position.set(-2.5, 3.2, 0); cls.add(l1); const l2 = new THREE.PointLight(0xfff2dc, 16, 16, 1.2); l2.position.set(3, 3.2, 1); cls.add(l2); lamps.push(l1, l2);
  }
  function setPower(on) { lamps.forEach(l => { if (l.isLight) l.visible = on; else l.material = on ? lampOn : lampOff; }); screens.forEach(s => s.material = on ? screenOn : screenOff); calcs.forEach(c => c.userData.scr.material = on ? c.userData.on : screenOff); }

  // ---------- Fahrradkeller mit meinem Karton ----------
  const cel = new THREE.Group(); cel.position.set(...CELLAR); add(cel);
  { const conc = M({ map: T.stone(0xa8a8a0, 2), roughness: 0.95 }), conc2 = M({ map: T.plaster(0xd8d4c8, 2), roughness: 0.95 });
    cel.add(boxUV(12, 0.2, 9, M({ map: T.stone(0x8a8a84, 2) }), 0, -0.06, 0, 3)); cel.add(boxUV(12, 0.2, 9, conc, 0, 3.0, 0, 3));
    cel.add(boxUV(12, 3.2, 0.3, conc2, 0, 1.5, -4.6, 3)); cel.add(boxUV(12, 3.2, 0.3, conc2, 0, 1.5, 4.6, 3)); cel.add(boxUV(0.3, 3.2, 9, conc2, -6.1, 1.5, 0, 3)); cel.add(boxUV(0.3, 3.2, 9, conc2, 6.1, 1.5, 0, 3));
    cel.add(box(12, 0.9, 0.04, M({ color: 0x5a8a6a, roughness: 0.8 }), 0, 0.45, -4.43)); // grüner Sockelstreifen
    // Rohre an der Decke
    [[-1.2, 0x8a8a90], [-0.9, 0xd8222a], [1.8, 0x5a6aa8]].forEach(([z, c]) => { const p = cyl(0.07, 0.07, 12, M({ color: c, metalness: 0.4, roughness: 0.5 }), 0, 2.75, z, 10); p.rotation.z = Math.PI / 2; cel.add(p); });
    // Kellerfenster oben (Tageslicht)
    [-3, 2].forEach(x => { cel.add(box(1.4, 0.6, 0.1, M({ color: 0xeaf6ff, emissive: 0xdff0ff, emissiveIntensity: 1.0 }), x, 2.55, -4.42)); cel.add(box(1.5, 0.08, 0.15, mats.white, x, 2.22, -4.4)); });
    // Schild
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.55), M({ map: label('FAHRRADKELLER', { bg: '#1f6ad8', color: '#ffffff', size: 110, w: 1024, h: 200 }) })); sg.position.set(3.2, 2.2, -4.43); cel.add(sg);
    // Fahrräder in Ständern an der Rückwand und rechts
    const bikeCols = [0xe8322a, 0x1f8ad8, 0x2a2a2a, 0x3ab84a, 0xff7ab8, 0xffd23f, 0x7a3fd0];
    const bike = (x, z, ry, c) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; cel.add(b); [-0.55, 0.55].forEach(zz => { const wh = mesh(new THREE.TorusGeometry(0.33, 0.035, 6, 20), mats.black, 0, 0.36, zz); wh.rotation.y = Math.PI / 2; b.add(wh); }); const cm = M({ color: c, roughness: 0.4, metalness: 0.3 }); b.add(box(0.05, 0.05, 1.0, cm, 0, 0.62, 0)); const dn = box(0.05, 0.05, 0.75, cm, 0, 0.48, -0.25); dn.rotation.x = 0.6; b.add(dn); b.add(box(0.05, 0.45, 0.05, cm, 0, 0.6, 0.35)); b.add(box(0.12, 0.05, 0.2, mats.black, 0, 0.86, 0.35)); b.add(box(0.5, 0.04, 0.04, mats.steel, 0, 0.92, -0.5)); };
    for (let i = 0; i < 8; i++) bike(-5.2 + i * 0.8, -3.7, 0, bikeCols[i % 7]);
    for (let i = 0; i < 5; i++) bike(5.3, -2.2 + i * 0.8, Math.PI / 2, bikeCols[(i + 3) % 7]);
    // Glühbirne + Licht
    cel.add(cyl(0.01, 0.01, 0.6, mats.black, 0, 2.6, 0.5, 4)); cel.add(sphere(0.09, M({ color: 0xfff4d0, emissive: 0xffe8a0, emissiveIntensity: 2.0 }), 0, 2.25, 0.5, 12));
    const bl = new THREE.PointLight(0xffe0a8, 14, 12, 1.2); bl.position.set(0, 2.15, 0.5); cel.add(bl);
    // MEIN Karton (vorn offen, nach +z): Boden, Rückwand, Seiten, Deckel-Klappen, Kissen, Kiste als Tisch, Taschenlampe, Schild
    const cardTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#c8955a'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 14) { x.fillStyle = 'rgba(90,50,20,0.14)'; x.fillRect(i, 0, 4, h); } x.fillStyle = 'rgba(240,240,230,0.85)'; x.fillRect(0, 420, w, 50); x.fillStyle = 'rgba(30,20,10,0.55)'; x.font = 'bold 54px Poppins'; x.fillText('↑↑ OBEN', 40, 120); x.fillStyle = 'rgba(200,30,30,0.7)'; x.fillText('ZERBRECHLICH', 40, 220); });
    const cardM = M({ map: cardTex, roughness: 0.95 }); const kar = new THREE.Group(); kar.position.set(-2.0, 0, 0.6); cel.add(kar);
    kar.add(box(1.6, 0.03, 1.4, cardM, 0, 0.015, 0)); kar.add(box(1.6, 1.4, 0.03, cardM, 0, 0.7, -0.7)); [-0.8, 0.8].forEach(x => kar.add(box(0.03, 1.4, 1.4, cardM, x, 0.7, 0))); kar.add(box(1.6, 0.03, 1.4, cardM, 0, 1.4, 0));
    [-1, 1].forEach(s => { const f = box(0.03, 0.55, 1.4, cardM, s * 0.8, 1.4, 0); f.position.set(s * 1.05, 1.32, 0); f.rotation.z = s * 0.5; kar.add(f); });
    const ks = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.29), M({ map: label('MEIN ZIMMER', { bg: '#fffdf2', color: '#2a2a2a', size: 110, w: 1024, h: 300 }), roughness: 0.9 })); ks.position.set(0.15, 1.56, 0.6); ks.rotation.z = -0.04; kar.add(ks);
    kar.add(box(1.4, 0.12, 0.6, M({ color: 0x1f8ad8, roughness: 0.9 }), 0, 0.09, -0.35, 0.04));
    cel.add(box(0.7, 0.4, 0.45, M({ map: T.planks(0xb88a58, 1, 1, 13) }), -2.0, 0.2, 1.55)); cel.add(box(0.3, 0.01, 0.4, mats.white, -2.1, 0.405, 1.55)); { const fl = cyl(0.035, 0.035, 0.18, M({ color: 0xffd23f }), -1.75, 0.44, 1.5, 10); fl.rotation.z = Math.PI / 2; cel.add(fl); }
    const tl = new THREE.PointLight(0xfff0c0, 2.5, 3, 1.5); tl.position.set(-2.0, 1.0, 1.0); cel.add(tl);
    // Spardose (Glas mit Münzen) im Karton
    cel.add(cyl(0.11, 0.11, 0.24, M({ color: 0xcfefff, roughness: 0.05, transparent: true, opacity: 0.5, depthWrite: false }), -1.45, 0.15, 0.25, 14)); cel.add(cyl(0.1, 0.1, 0.08, M({ color: 0xc87a3a, metalness: 0.7, roughness: 0.35 }), -1.45, 0.07, 0.25, 14));
  }

  // ---------- Mensa (Preise!) ----------
  const men = new THREE.Group(); men.position.set(...MENSA); add(men);
  const term = new THREE.Group();
  { const tile = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#e8e8e4'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8c8c4'; for (let i = 0; i <= 4; i++) { x.fillRect(i * 64 - 2, 0, 4, h); x.fillRect(0, i * 64 - 2, w, 4); } }, [8, 6]);
    men.add(box(16, 0.2, 12, M({ map: tile, roughness: 0.5 }), 0, -0.06, 0)); men.add(boxUV(16, 0.2, 12, mats.white, 0, 4.0, 0, 3));
    const wallM = M({ map: T.plaster(0xffd88a, 3) }); men.add(boxUV(16, 4.2, 0.3, wallM, 0, 2.0, -6.1, 3)); men.add(boxUV(16, 4.2, 0.3, wallM, 0, 2.0, 6.1, 3)); men.add(boxUV(0.3, 4.2, 12, wallM, -8.1, 2.0, 0, 3)); men.add(boxUV(0.3, 4.2, 12, wallM, 8.1, 2.0, 0, 3));
    // Fenster rechts (hell)
    [-3, 1, 5].forEach(z => men.add(box(0.1, 2.0, 2.6, M({ color: 0xeaf6ff, emissive: 0xdff0ff, emissiveIntensity: 1.0 }), 7.92, 2.2, z)));
    // Theke mit Glas + Essen
    men.add(boxUV(10, 1.0, 1.0, M({ color: 0xb8c0c8, metalness: 0.6, roughness: 0.35 }), -1, 0.5, -4.2, 1)); men.add(box(10, 0.04, 0.5, M({ color: 0xcfefff, roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false }), -1, 1.4, -4.0)); men.add(box(10, 0.04, 1.1, M({ color: 0xe0e4e8, metalness: 0.5, roughness: 0.3 }), -1, 1.02, -4.2));
    const food = [[0xc8823a, -4.5], [0xffd23f, -2.5], [0x3ab84a, -0.5], [0xe8322a, 1.5]]; food.forEach(([c, x]) => { men.add(box(1.4, 0.1, 0.6, M({ color: 0xd8dce0, metalness: 0.6, roughness: 0.3 }), x, 1.06, -4.25)); for (let i = 0; i < 5; i++) { const s = box(0.22, 0.05, 0.16, M({ color: c, roughness: 0.6 }), x - 0.45 + i * 0.22, 1.13, -4.25 + (i % 2) * 0.12, 0.02); men.add(s); } });
    // Preistafel über der Theke
    const pt = canvasTex(2048, 640, (x, w, h) => { x.fillStyle = '#1a1a1e'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23f'; x.font = 'bold 110px Poppins'; x.textAlign = 'center'; x.fillText('HEUTE IN DER MENSA', w / 2, 120);
      [['SCHNITZEL', '300 €'], ['POMMES', '120 €'], ['APFEL', '40 €'], ['LEITUNGSWASSER', '15 €']].forEach(([a, b], i) => { const y = 260 + i * 110; x.textAlign = 'left'; x.fillStyle = '#ffffff'; x.font = 'bold 88px Poppins'; x.fillText(a, 140, y); x.textAlign = 'right'; x.fillStyle = i ? '#ffffff' : '#ff6a3a'; x.fillText(b, w - 140, y); }); });
    const pb = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 2.35), new THREE.MeshBasicMaterial({ map: pt })); pb.position.set(-1, 2.9, -5.9); men.add(pb); men.add(box(7.8, 2.6, 0.1, M({ color: 0x3a3a40 }), -1, 2.9, -5.98));
    // Aufsteller auf der Theke: SCHNITZEL 300 €
    { const at = canvasTex(512, 640, (x, w, h) => { x.fillStyle = '#1a1a1e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffd23f'; x.lineWidth = 14; x.strokeRect(14, 14, w - 28, h - 28); x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = 'bold 92px Poppins'; x.fillText('SCHNITZEL', w / 2, 200); x.fillStyle = '#ff6a3a'; x.font = 'bold 170px Poppins'; x.fillText('300 €', w / 2, 420); x.fillStyle = '#ffd23f'; x.font = 'bold 50px Poppins'; x.fillText('nur heute!', w / 2, 540); });
      const ap = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), new THREE.MeshBasicMaterial({ map: at })); ap.position.set(-4.5, 1.6, -3.72); ap.rotation.x = -0.12; men.add(ap); { const fr = box(0.84, 1.04, 0.03, M({ color: 0x5a3a22 }), -4.5, 1.6, -3.765); fr.rotation.x = -0.12; men.add(fr); } }
    // Kartenterminal an der Kasse (rechts an der Theke)
    term.position.set(3.4, 1.04, -3.85); men.add(term); term.add(box(0.2, 0.06, 0.3, M({ color: 0x2a2a30, roughness: 0.4 }), 0, 0.03, 0, 0.02)); const tsc = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.1), new THREE.MeshBasicMaterial({ color: 0x3aff6a })); tsc.rotation.x = -Math.PI / 2 + 0.5; tsc.position.set(0, 0.07, -0.06); term.add(tsc); term.userData.scr = tsc;
    men.add(box(1.0, 1.0, 0.8, M({ color: 0x3a3a40, roughness: 0.4 }), 3.4, 0.5, -3.4));
    // Tische: goldener Tisch der Reichen (links), normaler Tisch (rechts)
    const table = (x, z, top, chair, gold) => { const g = new THREE.Group(); g.position.set(x, 0, z); men.add(g); g.add(box(3.2, 0.08, 1.2, top, 0, 0.76, 0)); [[-1.45, -0.5], [1.45, -0.5], [-1.45, 0.5], [1.45, 0.5]].forEach(([a, b]) => g.add(box(0.07, 0.76, 0.07, gold ? mats.gold : mats.steel, a, 0.38, b)));
      [-1, 0, 1].forEach(i => [-1, 1].forEach(s => { const c = new THREE.Group(); c.position.set(i * 1.0, 0, s * 0.95); c.rotation.y = s > 0 ? Math.PI : 0; g.add(c); c.add(box(0.48, 0.05, 0.46, chair, 0, 0.45, 0)); c.add(box(0.48, gold ? 0.75 : 0.45, 0.05, chair, 0, gold ? 0.85 : 0.7, -0.22)); [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([a, b]) => c.add(box(0.04, 0.45, 0.04, gold ? mats.gold : mats.steel, a, 0.225, b))); })); return g; };
    table(-3.5, 1.5, mats.gold, M({ color: 0x8a1a2a, roughness: 0.6 }), true); table(3.5, 2.0, M({ color: 0xe8e8e8, roughness: 0.6 }), M({ color: 0x1f8ad8, roughness: 0.6 }), false);
    // Teller mit Schnitzel auf dem Goldtisch
    [-1, 0, 1].forEach(i => { men.add(cyl(0.18, 0.16, 0.03, M({ color: 0xffffff, roughness: 0.3 }), -3.5 + i, 0.82, 1.0, 20)); const sn = box(0.24, 0.03, 0.16, M({ color: 0xc8823a, roughness: 0.7 }), -3.5 + i, 0.85, 1.0, 0.01); men.add(sn); men.add(sphere(0.03, M({ color: 0xffe84a }), -3.5 + i + 0.08, 0.87, 0.98, 8)); });
    [[-4, -1], [3, 0], [-4, 4], [3, 4.5]].forEach(([x, z]) => { const l = box(1.6, 0.06, 0.5, lampOn, x, 3.87, z); men.add(l); });
    const ml = new THREE.PointLight(0xfff2dc, 18, 18, 1.2); ml.position.set(0, 3.4, 0); men.add(ml);
  }

  // ---------- Requisiten ----------
  const billTex = canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#9ad8a8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a8a5a'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#2a6a4a'; x.font = 'bold 64px Poppins'; x.fillText('100', 20, 86); x.font = 'bold 54px Poppins'; x.fillText('€', 200, 84); x.fillStyle = 'rgba(255,255,255,0.5)'; x.beginPath(); x.arc(150, 64, 28, 0, 7); x.fill(); });
  const billM = M({ map: billTex, roughness: 0.8, side: THREE.DoubleSide });
  // Geldstapel (Bündel) – Gruppe mit n Bündeln
  const stackTex = canvasTex(256, 64, (x, w, h) => { for (let i = 0; i < h; i += 3) { x.fillStyle = i % 6 ? '#a8e0b4' : '#8ac898'; x.fillRect(0, i, w, 3); } });
  const stackM = [M({ map: stackTex }), M({ map: stackTex }), M({ map: billTex }), M({ color: 0x8ac898 }), M({ map: stackTex }), M({ map: stackTex })];
  function moneyStack(n = 3) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.08), stackM); b.position.set((i % 2) * 0.17 - 0.08, 0.025 + Math.floor(i / 2) * 0.05, 0); b.castShadow = true; g.add(b); const band = box(0.03, 0.052, 0.082, M({ color: 0xffd23f }), b.position.x, b.position.y, 0); g.add(band); } add(g); return g; }
  const stack1000 = moneyStack(2), stackBig = moneyStack(10), stackEmil = moneyStack(2);
  // Geldregen (Scheine)
  const NB = 220; const bills = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.08), billM, NB); bills.frustumCulled = false; add(bills); const bseed = Array.from({ length: NB }, () => [r(), r(), r(), r()]); const bm = new THREE.Matrix4(), bq = new THREE.Quaternion(), be = new THREE.Euler(), bs = new THREE.Vector3(1, 1, 1), bp = new THREE.Vector3();
  function setBills(c, t, on = true, size = 3, hgt = 3) { bills.visible = on; if (!on) return; for (let i = 0; i < NB; i++) { const [a, b, d, e] = bseed[i]; const y = ((d * hgt - t * 0.9) % hgt + hgt) % hgt; bp.set(c[0] + (a - 0.5) * size + Math.sin(t * 2 + i) * 0.1, c[1] + y, c[2] + (b - 0.5) * size); be.set(t * 3 * (e - 0.5) + a * 6, t * 2 * e + b * 6, d * 6); bq.setFromEuler(be); bm.compose(bp, bq, bs); bills.setMatrixAt(i, bm); } bills.instanceMatrix.needsUpdate = true; }
  // Münze (Cent), goldene Karte, goldener Taschenrechner, Test-Blätter, Pausenbrot
  const coin = cyl(0.035, 0.035, 0.006, M({ color: 0xc8703a, metalness: 0.8, roughness: 0.3, emissive: 0x3a1a00, emissiveIntensity: 0.3 }), 0, 0, 0, 20); add(coin);
  const card = box(0.085, 0.054, 0.004, mats.gold, 0, 0, 0); add(card);
  function goldCalc() { const g = new THREE.Group(); g.add(box(0.1, 0.016, 0.15, mats.gold, 0, 0, 0, 0.005)); const on = new THREE.MeshBasicMaterial({ map: label('1.000.000', { bg: '#a8f0a0', color: '#103a10', size: 150, w: 1024, h: 256 }) }); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.03), on); scr.rotation.x = -Math.PI / 2; scr.position.set(0, 0.0085, -0.045); g.add(scr); g.userData = { scr, on };
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.add(box(0.016, 0.006, 0.014, M({ color: j === 3 ? 0xff8a1a : 0xfff4d0, roughness: 0.4 }), -0.03 + j * 0.02, 0.01, -0.005 + i * 0.02)); calcs.push(g); add(g); return g; }
  const calcEmil = goldCalc(), calcs2 = [goldCalc(), goldCalc(), goldCalc()];
  const sheet = (grade, col) => { const tx = canvasTex(256, 360, (x, w, h) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, w, h); x.fillStyle = '#9ab'; for (let i = 0; i < 3; i++) x.fillRect(30, 52 + i * 26, 196, 4); x.strokeStyle = col; x.lineWidth = 18; x.beginPath(); x.arc(128, 232, 92, 0, 7); x.stroke(); x.fillStyle = col; x.font = 'bold 170px Poppins'; x.textAlign = 'center'; x.fillText(grade, 128, 292); x.font = 'bold 30px Poppins'; x.fillText('MATHETEST', 128, 30); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.297), M({ map: tx, roughness: 0.9, side: THREE.DoubleSide })); m.castShadow = true; add(m); return m; };
  const sheet1 = sheet('1', '#1aa83a'), sheet6 = sheet('6', '#e8222a'), sheet5 = sheet('5', '#ff8a1a'), sheet1b = sheet('1', '#1aa83a');
  // Münzhaufen (Cent + Euro)
  const coins = new THREE.Group(); { const cu = M({ color: 0xc8703a, metalness: 0.8, roughness: 0.3 }), ag = M({ color: 0xd8d8d0, metalness: 0.85, roughness: 0.3 }); for (let i = 0; i < 16; i++) { const c = cyl(0.03, 0.03, 0.006, i % 3 ? cu : ag, (r() - 0.5) * 0.3, 0.003 + (i % 4) * 0.006, (r() - 0.5) * 0.2, 16); coins.add(c); } } add(coins);
  const sandwich = new THREE.Group(); { const br = M({ color: 0xe8c890, roughness: 0.9 }); sandwich.add(box(0.12, 0.02, 0.1, br, 0, 0, 0, 0.006)); sandwich.add(box(0.125, 0.012, 0.105, M({ color: 0x5ac83a }), 0, 0.016, 0)); sandwich.add(box(0.12, 0.012, 0.1, M({ color: 0xff8aa8 }), 0, 0.027, 0)); sandwich.add(box(0.12, 0.02, 0.1, br, 0, 0.044, 0, 0.006)); } add(sandwich);
  const sandwich2 = sandwich.clone(); add(sandwich2);
  // Gold-Kette + Uhr für reiche Kinder
  const chainM = M({ color: 0xffc81e, metalness: 0.9, roughness: 0.25, emissive: 0x5a3a00, emissiveIntensity: 0.3 });
  const chain = (a, r0 = 0.52) => { const ch = new THREE.Mesh(new THREE.TorusGeometry(r0 * S, 0.04 * S, 6, 24), chainM); ch.rotation.x = Math.PI / 2 + 0.45; ch.position.set(0, 1.9 * S, 0.12 * S); a.userData.torso.add(ch); const pd = box(0.22 * S, 0.3 * S, 0.06 * S, chainM, 0, 1.45 * S, 0.53 * S); a.userData.torso.add(pd); };

  // ---------- Figuren ----------
  const ich = avatar(CAST.ich, KID), emil = avatar(CAST.emil, KID), pfen = avatar(CAST.pfen), koch = avatar(CAST.koch);
  const rich = RICH.map(k => avatar(k, KID)); const norm = NORM.map(k => avatar(k, KID));
  const ichJ = avatar(CAST.ich, 0.62), emilJ = avatar({ ...CAST.emil, top: { type: 'tee', color: 0x1f8ad8, print: 'star', printColor: 0xffffff }, bottom: { type: 'shorts', color: 0x2a2a34 } }, 0.62);
  chain(emil); rich.forEach((a, i) => { if (i !== 2) chain(a, 0.5); });
  // Emil: Sonnenbrille (schwarz, im Haar), goldene Uhr
  {     const w = box(0.5 * S, 0.22 * S, 0.5 * S, chainM, 0, -1.5 * S, 0); emil.userData.arms[0].add(w); }
  const all = [ich, emil, pfen, koch, ...rich, ...norm, ichJ, emilJ]; all.forEach(a => scene.add(a));
  const props = [stack1000, stackBig, stackEmil, coin, card, calcEmil, ...calcs2, sheet1, sheet6, sheet5, sheet1b, coins, sandwich, sandwich2];
  const R = { world, sch, villa, cls, cel, men, term, ich, emil, pfen, koch, rich, norm, ichJ, emilJ, all, setPower, setBills, bills, stack1000, stackBig, stackEmil, coin, card, calcEmil, calcs2, sheet1, sheet6, sheet5, sheet1b, coins, sandwich, sandwich2, mats };
  function reset() {
    setPower(true); bills.visible = false; term.userData.scr.material.color.set(0x3aff6a);
    props.forEach(p => { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.scale.setScalar(1); });
    all.forEach(a => { a.visible = false; a.rotation.order = 'YXZ'; a.rotation.set(0, 0, 0); a.position.set(0, -100, 0); a.userData.torso.rotation.set(0, 0, 0); a.userData.head.rotation.set(0, 0, 0); a.userData.legs.forEach(l => l.rotation.set(0, 0, 0)); a.userData.arms.forEach(l => l.rotation.set(0, 0, 0)); pose(a, {}); a.userData.hip.position.y = 2 * S; a.userData.setMouthOpen(false); a.userData.setFace('smile'); });
  }
  reset();
  return { R, reset };
}
