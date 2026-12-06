// Welt: „Meine Schule liegt in einer Wüste, die nachts wandert“
// Lehmschule in der Mitte (Front nach +z), Schulhof mit Holzzaun, Wassertank, Außentreppe, Schulbus.
// Laternenweg nach Süden (+z), Sport-Düne im Osten, „höchste Düne“ im Nordwesten, wandernde Düne (das Ding) im Norden hinter dem Zaun.
import * as THREE from 'three';
import { createAvatar, pose } from './avatar.js';
import { T, M, mesh, box, boxUV, cyl, sphere, label, rng } from './tex.js';

export const S = 0.36, KID = 0.85, SMALL = 0.78;
export const FENCE = { x0: -18, x1: 18, z0: -14, z1: 16 };
export const SPORT = [38, 0, 2];          // Sport-Düne (Gipfel), Hang nach Westen zur Schule
export const HIGH = [-48, 0, -46];        // höchste Düne
export const DOOR = [0, 0, 0.05];         // Schultür (Front der Schule bei z = 0)
export const TANK = [-12, 0, 5];
export const BUS = [11, 0, 8.5];
export const STAIR_X = 8.85;
export const lanternZ = Array.from({ length: 14 }, (_, i) => 20 + i * 9);
export const lanternX = z => 3.2 * Math.sin(z / 17);

const g2 = (x, z, cx, cz, ax, az) => Math.exp(-(((x - cx) / ax) ** 2 + ((z - cz) / az) ** 2));
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Gelände: Schulgelände flach, ringsum Dünen
export function H(x, z) {
  const r = Math.hypot(x / 1.0, (z - 2) / 1.0);
  const u = 0.045 * x + 0.9 * Math.sin(0.021 * z), v = 0.034 * z + 0.7 * Math.sin(0.027 * x);
  let h = 5.5 * Math.pow(0.5 + 0.5 * Math.sin(u), 2.2) + 3.2 * Math.pow(0.5 + 0.5 * Math.sin(v + 1.3), 1.8);
  h *= sstep(30, 70, r);
  // Laternenweg nach Süden etwas flacher
  if (z > 16) h *= 1 - 0.65 * Math.exp(-(((x - lanternX(z)) / 9) ** 2));
  h += 9.5 * g2(x, z, SPORT[0], SPORT[2], 12, 16) * (x < SPORT[0] ? 1 : 0.65 + 0.35 * Math.exp(-(((x - SPORT[0]) / 4) ** 2)));
  h += 18 * g2(x, z, HIGH[0], HIGH[2], 20, 24);
  return h;
}

function canvasTex(w, h, draw, srgb = true, rep = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; }
const sandTex = (rep) => canvasTex(1024, 1024, (x, w, h) => { const r = rng(81); x.fillStyle = '#d9b07a'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { const cx = r() * w, cy = r() * h, rr = 60 + r() * 180; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); const d = r() < 0.5; g.addColorStop(0, d ? 'rgba(150,95,50,0.16)' : 'rgba(255,230,180,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
  // Rippel (Windmuster)
  for (let i = 0; i < 90; i++) { const y0 = i * (h / 90) + r() * 4; x.strokeStyle = `rgba(120,75,35,${0.10 + r() * 0.08})`; x.lineWidth = 2.5; x.beginPath(); for (let k = 0; k <= 64; k++) { const px = k * w / 64; const py = y0 + Math.sin(k * 0.45 + i * 0.7) * 5 + Math.sin(k * 0.13 + i) * 6; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
    x.strokeStyle = `rgba(255,236,200,${0.10 + r() * 0.08})`; x.lineWidth = 1.5; x.beginPath(); for (let k = 0; k <= 64; k++) { const px = k * w / 64; const py = y0 + 3 + Math.sin(k * 0.45 + i * 0.7) * 5 + Math.sin(k * 0.13 + i) * 6; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
  for (let i = 0; i < 26000; i++) { x.fillStyle = r() < 0.5 ? `rgba(255,240,210,${r() * 0.18})` : `rgba(90,55,25,${r() * 0.12})`; x.fillRect(r() * w, r() * h, 2, 2); } }, true, rep);
const adobeTex = () => canvasTex(512, 512, (x, w, h) => { const r = rng(83); x.fillStyle = '#d6a674'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 50; i++) { const cx = r() * w, cy = r() * h, rr = 30 + r() * 90; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, r() < 0.5 ? 'rgba(130,80,40,0.18)' : 'rgba(255,225,180,0.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
  for (let i = 0; i < 30; i++) { x.strokeStyle = `rgba(90,55,30,${0.15 + r() * 0.15})`; x.lineWidth = 1.2; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 40; py += r() * 30; x.lineTo(px, py); } x.stroke(); }
  for (let i = 0; i < 14000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,240,220' : '80,50,30'},${r() * 0.12})`; x.fillRect(r() * w, r() * h, 2, 2); } }, true);
const glowTex = (c0 = '255,250,230', c1 = '255,200,120') => canvasTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, `rgba(${c0},1)`); g.addColorStop(0.25, `rgba(${c1},0.75)`); g.addColorStop(1, `rgba(${c1},0)`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }, true);

function wallHoles(len, h, holes, mat, th = 0.3) {
  const g = new THREE.Group(); const hs = [...holes].sort((a, b) => a.c - b.c); let x = -len / 2;
  for (const o of hs) { const a = o.c - o.w / 2, b = o.c + o.w / 2;
    if (a > x + 0.001) g.add(boxUV(a - x, h, th, mat, (x + a) / 2, h / 2, 0, 2));
    if (o.y0 > 0.001) g.add(boxUV(o.w, o.y0, th, mat, o.c, o.y0 / 2, 0, 2));
    if (o.y1 < h - 0.001) g.add(boxUV(o.w, h - o.y1, th, mat, o.c, (h + o.y1) / 2, 0, 2)); x = b; }
  if (len / 2 > x + 0.001) g.add(boxUV(len / 2 - x, h, th, mat, (x + len / 2) / 2, h / 2, 0, 2));
  return g;
}
function palm(mats, h = 7, r) { const g = new THREE.Group(); let px = 0, py = 0; const bend = 0.6 + r() * 0.6;
  for (let i = 0; i < 8; i++) { const s = cyl(0.2 - i * 0.012, 0.24 - i * 0.012, h / 8 + 0.05, mats.palmTrunk, px, py + h / 16, 0, 7); s.rotation.z = -bend * i / 40; g.add(s); px += Math.sin(bend * i / 40) * h / 8; py += h / 8; }
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; const lf = new THREE.Group(); lf.position.set(px, py, 0); lf.rotation.y = a; const bl = box(0.7, 0.05, 3.2, mats.palmLeaf, 0, -0.5, 1.5, 0.02); bl.rotation.x = 0.45; lf.add(bl); g.add(lf); }
  return g; }
function lantern(mats) { const g = new THREE.Group(); g.add(cyl(0.06, 0.08, 3.2, mats.woodDark, 0, 1.6, 0, 7)); g.add(box(0.7, 0.07, 0.07, mats.woodDark, 0.3, 3.1, 0));
  const lamp = new THREE.Group(); lamp.position.set(0.6, 2.8, 0); g.add(lamp); lamp.add(box(0.3, 0.05, 0.3, mats.metal, 0, 0.22, 0)); const gl = box(0.22, 0.32, 0.22, mats.lampOff, 0, 0, 0, 0.02); lamp.add(gl);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => lamp.add(box(0.03, 0.36, 0.03, mats.metal, a * 0.12, 0, b * 0.12))); lamp.add(box(0.26, 0.04, 0.26, mats.metal, 0, -0.18, 0));
  g.userData.glass = gl; g.userData.lamp = lamp; return g; }

const CAST = {
  ich:   { skin: 0xf0c49a, face: 'smile', hair: { style: 'spiky', color: 0x5a3018 }, top: { type: 'tee', color: 0xf5a01a }, bottom: { type: 'shorts', color: 0x2f4a6a }, shoes: { color: 0xd8352a, sole: 0xf2f2f2 }, scarf: 0xd8352a },
  mira:  { skin: 0xb07850, face: 'smile', hair: { style: 'ponytail', color: 0x1a1210 }, top: { type: 'tee', color: 0x2ab0a8 }, bottom: { type: 'jeans', color: 0x3a5a8a }, shoes: { color: 0xe86aa8, sole: 0xf6f6f6 } },
  kaya:  { skin: 0xc8946a, face: 'smile', hair: { style: 'fringe', color: 0x3a3430 }, top: { type: 'jacket', color: 0x4a6a7a, kind: 'cotton', inner: 0xe8dcc0 }, bottom: { type: 'cargo', color: 0x6a6450 }, shoes: { color: 0x5a3a22, sole: 0x2a1a10, boots: true } },
  kayaY: { skin: 0xc8946a, face: 'grin', hair: { style: 'fringe', color: 0x2a201a }, top: { type: 'tee', color: 0x3a7ac8 }, bottom: { type: 'shorts', color: 0x6a6450 }, shoes: { color: 0xf2f2f2, sole: 0x3a3a3a } },
  emre:  { skin: 0xd8a478, face: 'grin', hair: { style: 'curly', color: 0x2a1a10 }, top: { type: 'tee', color: 0xe8e0c8 }, bottom: { type: 'shorts', color: 0x3a5a3a }, shoes: { color: 0x3a3a3a, sole: 0xf2f2f2 } },
};
const KIDS = [
  { skin: 0x8a5a3a, hair: { style: 'curly', color: 0x1a1210 }, top: { type: 'tee', color: 0xd83a3a }, bottom: { type: 'shorts', color: 0x2a3a5a } },
  { skin: 0xf2d0b0, hair: { style: 'bun', color: 0xe0b860 }, top: { type: 'tee', color: 0x7a4fb0 }, bottom: { type: 'skirt', color: 0x4a6a9a } },
  { skin: 0xd9a273, hair: { style: 'fringe', color: 0x141010 }, top: { type: 'shirt', color: 0x4aa84a }, bottom: { type: 'shorts', color: 0x3a3d44 } },
  { skin: 0xf4dccc, hair: { style: 'long', color: 0x8a3b1e }, top: { type: 'tee', color: 0x3a8ad8 }, bottom: { type: 'jeans', color: 0x3b5b8c } },
];
KIDS.forEach((k, i) => { k.face = 'smile'; k.shoes = { color: [0x3a3a3a, 0xf2f2f2, 0x2a5a8a, 0xd8a020][i], sole: 0xeeeeee }; });

function avatar(spec, sc = 1) { const a = createAvatar(spec); a.scale.setScalar(sc); a.userData.sc = sc; return a; }
function capMesh(color) { const g = new THREE.Group(); const m = M({ color, roughness: 0.95 }); const d = sphere(0.7 * S, m, 0, 0, 0, 16); d.scale.set(1.0, 0.6, 1.0); g.add(d); const br = box(1.1 * S, 0.06 * S, 0.65 * S, m, 0, -0.05 * S, 0.8 * S, 0.02); g.add(br); g.add(sphere(0.08 * S, m, 0, 0.42 * S, 0, 8)); return g; }

export function build(E) {
  const { scene } = E; const r = rng(31);
  const mats = {
    sand: M({ map: sandTex([90, 90]), roughness: 0.95, envMapIntensity: 0.25 }), sandS: M({ map: sandTex([3, 3]), roughness: 0.95, envMapIntensity: 0.25 }),
    sandDark: M({ color: 0x8a5a30, roughness: 1 }), adobe: M({ map: adobeTex(), roughness: 0.95 }), adobeL: M({ color: 0xe8c89a, roughness: 0.9 }),
    wood: M({ map: T.planks(0x9a6a42, 1, 1, 5) }), woodDark: M({ map: T.planks(0x5a3a22, 1, 1, 7) }), blue: M({ map: T.planks(0x2a7ab8, 1, 1, 9) }),
    metal: M({ color: 0x6a7078, metalness: 0.5, roughness: 0.45 }), dark: M({ color: 0x24201c }), white: M({ color: 0xf4f0e8, roughness: 0.6 }),
    glass: M({ color: 0x8ab4cc, roughness: 0.1, metalness: 0.25 }), glassDark: M({ color: 0x2a3440, roughness: 0.1, metalness: 0.3 }), glow: M({ color: 0xffe0a0, emissive: 0xffb050, emissiveIntensity: 1.2 }),
    lampOff: M({ color: 0xf0e0b0, roughness: 0.3, emissive: 0x403020, emissiveIntensity: 0.3, transparent: true, opacity: 0.9 }),
    lampOn: M({ color: 0xfff0c0, emissive: 0xffb040, emissiveIntensity: 2.4 }),
    palmTrunk: M({ map: T.bark(0x8a6a48, 1, 2) }), palmLeaf: M({ color: 0x4a8a3a, roughness: 0.8, side: THREE.DoubleSide }), rock: M({ map: T.stone(0xa07a5a, 2) }),
    yellow: M({ color: 0xf2c21a, roughness: 0.45, metalness: 0.15 }), tire: M({ color: 0x1e1e1e, roughness: 0.9 }), red: M({ color: 0xc8302a, roughness: 0.6 }),
    busFloor: M({ color: 0x3a3a3a, roughness: 0.9 }), busIn: M({ color: 0xe8e0c8, roughness: 0.8 }), seat: M({ color: 0x2f5a3a, roughness: 0.7 }), busGlass: M({ color: 0xa8d0e8, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.28, depthWrite: false }), tank: M({ color: 0xc8ccd0, metalness: 0.4, roughness: 0.45 }), rust: M({ color: 0x8a4a2a, roughness: 0.8 }),
  };
  const world = new THREE.Group(); scene.add(world);

  // ---------- Gelände ----------
  { const g = new THREE.PlaneGeometry(900, 900, 300, 300); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, H(x, z)); } g.computeVertexNormals();
    const t = mesh(g, mats.sand); t.castShadow = false; world.add(t); }
  // ferne Dünen bis zum Horizont
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2 + r() * 0.1, d = 470 + r() * 160; const m = sphere(60 + r() * 60, mats.sand, Math.cos(a) * d, -18, Math.sin(a) * d, 18); m.scale.set(1.6, 0.35 + r() * 0.2, 0.8); m.rotation.y = r() * 3; m.castShadow = false; world.add(m); }
  // Felsen
  for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, d = 40 + r() * 120; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 14 && Math.abs(x - lanternX(z)) < 8) continue; if (Math.hypot(x - SPORT[0], z - SPORT[2]) < 16) continue;
    const k = sphere(0.8 + r() * 1.8, mats.rock, x, H(x, z) - 0.2, z, 7); k.scale.set(1, 0.6 + r() * 0.4, 1.2); k.rotation.y = r() * 3; world.add(k); }

  // ---------- Schule (Lehm, flaches Dach, blaue Fensterläden) ----------
  const sch = new THREE.Group(); world.add(sch); const schWins = [];
  { const Wd = 16, Dp = 8, Ht = 4.6, cz = -4;
    sch.add(boxUV(Wd + 0.6, 0.3, Dp + 0.6, mats.adobeL, 0, 0.15, cz, 2));
    const front = wallHoles(Wd, Ht, [{ c: -5.5, w: 1.5, y0: 1.2, y1: 2.9 }, { c: -2.6, w: 1.5, y0: 1.2, y1: 2.9 }, { c: 0, w: 1.4, y0: 0, y1: 2.5 }, { c: 2.6, w: 1.5, y0: 1.2, y1: 2.9 }, { c: 5.5, w: 1.5, y0: 1.2, y1: 2.9 }], mats.adobe); front.position.set(0, 0, cz + Dp / 2); sch.add(front);
    const back = wallHoles(Wd, Ht, [{ c: -4, w: 1.5, y0: 1.2, y1: 2.9 }, { c: 0, w: 1.5, y0: 1.2, y1: 2.9 }, { c: 4, w: 1.5, y0: 1.2, y1: 2.9 }], mats.adobe); back.position.set(0, 0, cz - Dp / 2); sch.add(back);
    [-1, 1].forEach(sd => { const w = wallHoles(Dp - 0.3, Ht, [{ c: 0, w: 1.4, y0: 1.2, y1: 2.9 }], mats.adobe); w.rotation.y = Math.PI / 2; w.position.set(sd * (Wd / 2 - 0.15), 0, cz); sch.add(w); });
    sch.add(boxUV(Wd + 0.4, 0.35, Dp + 0.4, mats.adobeL, 0, Ht + 0.1, cz, 2));
    // Brüstung
    [[0, cz + Dp / 2 + 0.05, Wd + 0.4, 0.3], [0, cz - Dp / 2 - 0.05, Wd + 0.4, 0.3]].forEach(([x, z, w, d]) => sch.add(boxUV(w, 0.6, d, mats.adobe, x, Ht + 0.55, z, 2)));
    [-1, 1].forEach(sd => sch.add(boxUV(0.3, 0.6, Dp + 0.4, mats.adobe, sd * (Wd / 2 + 0.05), Ht + 0.55, cz, 2)));
    // Holzbalken-Enden (typisch Lehmbau)
    for (let i = 0; i < 9; i++) { const bb = cyl(0.11, 0.11, 0.6, mats.woodDark, -7.2 + i * 1.8, Ht - 0.2, cz + Dp / 2 + 0.25, 8); bb.rotation.x = Math.PI / 2; sch.add(bb); }
    // Fenster: Glas + Läden
    [[-5.5, 1], [-2.6, 1], [2.6, 1], [5.5, 1]].forEach(([x]) => { const w = box(1.5, 1.7, 0.06, mats.glassDark, x, 2.05, cz + Dp / 2 - 0.05); schWins.push(w); sch.add(w); sch.add(box(1.6, 0.12, 0.45, mats.adobeL, x, 1.15, cz + Dp / 2 + 0.12));
      [-1, 1].forEach(s => { const sh = box(0.72, 1.7, 0.06, mats.blue, x + s * 1.15, 2.05, cz + Dp / 2 + 0.2); sh.rotation.y = s * 0.2; sch.add(sh); }); });
    [-4, 0, 4].forEach(x => { const w = box(1.5, 1.7, 0.06, mats.glassDark, x, 2.05, cz - Dp / 2 + 0.05); schWins.push(w); sch.add(w); });
    [-1, 1].forEach(sd => { const w = box(0.06, 1.7, 1.4, mats.glassDark, sd * (Wd / 2 - 0.2), 2.05, cz); schWins.push(w); sch.add(w); });
    // Tür (Holz, blau) + Rahmen
    const door = box(1.3, 2.4, 0.08, mats.blue, 0, 1.2, cz + Dp / 2 - 0.02); sch.add(door); sch.add(box(1.7, 0.18, 0.4, mats.woodDark, 0, 2.6, cz + Dp / 2 + 0.1));
    // Schild
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 0.95), M({ map: label('WÜSTENSCHULE', { bg: '#f4ead6', color: '#1f6aa8', size: 150, w: 1400, h: 215 }) })); sg.position.set(0, Ht + 0.55, cz + Dp / 2 + 0.22); sch.add(sg);
    // Glockenbogen auf dem Dach
    { const b = new THREE.Group(); b.position.set(-5, Ht + 0.25, cz); sch.add(b); b.add(boxUV(0.4, 2.0, 0.6, mats.adobe, -0.7, 1.0, 0, 1)); b.add(boxUV(0.4, 2.0, 0.6, mats.adobe, 0.7, 1.0, 0, 1)); b.add(boxUV(1.8, 0.4, 0.6, mats.adobe, 0, 2.2, 0, 1));
      const bell = mesh(new THREE.CylinderGeometry(0.15, 0.32, 0.45, 12), M({ color: 0xb8902a, metalness: 0.7, roughness: 0.35 }), 0, 1.65, 0); b.add(bell); }
    // Außentreppe an der Ostseite (zum Dach), darunter Hohlraum
    // Stufen (Trittstufe + Setzstufe), darunter schräge Lehm-Unterseite, Pfeiler, Podest auf dem Dach, Geländer
    for (let k = 0; k < 13; k++) { const y = 0.35 * (k + 1), z = 0.6 - k * 0.55; sch.add(boxUV(1.2, 0.12, 0.6, mats.adobeL, STAIR_X, y, z, 1)); sch.add(boxUV(1.2, 0.35, 0.12, mats.adobe, STAIR_X, y - 0.17, z + 0.24, 1)); }
    { const L = Math.hypot(7.15, 4.55); const st = boxUV(1.2, 0.3, L, mats.adobe, STAIR_X, 4.55 / 2 - 0.1, 0.85 - 7.15 / 2, 1); st.rotation.x = Math.atan2(4.55, 7.15); sch.add(st);
      // Wangen links/rechts der Stufen (Seitenansicht wie eine echte Treppe)
      [-1, 1].forEach(sd => { const w = boxUV(0.12, 0.7, L, mats.adobe, STAIR_X + sd * 0.62, 4.55 / 2 + 0.15, 0.85 - 7.15 / 2, 1); w.rotation.x = Math.atan2(4.55, 7.15); sch.add(w); });
      sch.add(boxUV(1.2, 4.6, 0.5, mats.adobe, STAIR_X, 2.3, -6.6, 1)); sch.add(boxUV(1.3, 0.3, 1.6, mats.adobeL, STAIR_X, 4.6, -7.0, 1));
      const hr = box(0.08, 0.08, L, mats.woodDark, STAIR_X + 0.62, 4.55 / 2 + 1.05, 0.85 - 7.15 / 2); hr.rotation.x = Math.atan2(4.55, 7.15); sch.add(hr);
      for (let k = 0; k < 5; k++) { const z = 0.3 - k * 1.55, y = 0.35 + (0.3 - z) * 0.636; sch.add(box(0.06, 0.9, 0.06, mats.woodDark, STAIR_X + 0.62, y + 0.5, z)); }
      // Krempel unter der Treppe
      sch.add(boxUV(0.6, 0.5, 0.5, mats.wood, STAIR_X - 0.1, 0.25, -4.6, 1)); sch.add(cyl(0.25, 0.25, 0.7, mats.rust, STAIR_X + 0.15, 0.35, -5.4, 10)); }
    // Wasserkrüge, Bank
    sch.add(boxUV(3, 0.45, 0.6, mats.wood, -4, 0.45, 1.2, 1)); [-5.2, -2.8].forEach(x => sch.add(box(0.15, 0.45, 0.5, mats.woodDark, x, 0.22, 1.2)));
    const wl = new THREE.PointLight(0xffb060, 0, 18, 1.6); wl.position.set(0, 2.8, 2.0); sch.add(wl); sch.userData.light = wl; sch.userData.door = door;
  }
  // Sandhaufen vor der Tür (morgens)
  const doorDune = sphere(1.0, mats.sandS, 0, 0, 1.2, 20); doorDune.scale.set(2.2, 1.4, 1.6); world.add(doorDune);
  const shovelSand = sphere(0.18, mats.sandS, 0, 0, 0, 10); world.add(shovelSand);

  // ---------- Zaun ----------
  { const F = FENCE; const posts = []; const add = (x, z) => posts.push([x, z]);
    for (let x = F.x0; x <= F.x1 + 0.01; x += 2) { add(x, F.z0); if (Math.abs(x) > 2.1) add(x, F.z1); }
    for (let z = F.z0 + 2; z < F.z1; z += 2) { add(F.x0, z); add(F.x1, z); }
    posts.forEach(([x, z]) => world.add(box(0.14, 1.3, 0.14, mats.woodDark, x, 0.65, z)));
    const rail = (x0, z0, x1, z1) => [0.5, 1.05].forEach(y => { const L = Math.hypot(x1 - x0, z1 - z0); const b = box(L, 0.08, 0.05, mats.wood, (x0 + x1) / 2, y, (z0 + z1) / 2); b.rotation.y = -Math.atan2(z1 - z0, x1 - x0); world.add(b); });
    rail(F.x0, F.z0, F.x1, F.z0); rail(F.x0, F.z0, F.x0, F.z1); rail(F.x1, F.z0, F.x1, F.z1); rail(F.x0, F.z1, -2, F.z1); rail(2, F.z1, F.x1, F.z1);
    [-2, 2].forEach(x => world.add(box(0.22, 2.4, 0.22, mats.woodDark, x, 1.2, F.z1))); world.add(box(4.4, 0.25, 0.22, mats.woodDark, 0, 2.4, F.z1)); }

  // ---------- Wassertank auf Stelzen ----------
  { const g = new THREE.Group(); g.position.set(...TANK); world.add(g);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const l = box(0.18, 3.2, 0.18, mats.rust, a * 1.1, 1.6, b * 1.1); g.add(l); });
    [1.0, 2.2].forEach(y => { g.add(box(2.4, 0.08, 0.08, mats.rust, 0, y, 1.1)); g.add(box(2.4, 0.08, 0.08, mats.rust, 0, y, -1.1)); g.add(box(0.08, 0.08, 2.4, mats.rust, 1.1, y, 0)); g.add(box(0.08, 0.08, 2.4, mats.rust, -1.1, y, 0)); });
    g.add(cyl(1.5, 1.5, 2.2, mats.tank, 0, 4.3, 0, 24)); g.add(mesh(new THREE.ConeGeometry(1.6, 0.6, 24), mats.tank, 0, 5.7, 0)); for (let k = 0; k < 4; k++) g.add(cyl(1.52, 1.52, 0.06, mats.metal, 0, 3.4 + k * 0.6, 0, 24));
    g.add(box(0.1, 3.4, 0.1, mats.metal, 1.6, 1.7, 0.3)); g.add(box(0.1, 3.4, 0.1, mats.metal, 1.6, 1.7, -0.3)); for (let k = 0; k < 8; k++) g.add(box(0.08, 0.05, 0.6, mats.metal, 1.6, 0.4 + k * 0.4, 0));
    const tap = cyl(0.05, 0.05, 0.6, mats.metal, 0, 3.0, 0, 6); g.add(tap); }
  // Palmen am Tank
  [[-15.5, 2.5, 7], [-14, 10, 6], [15.5, -9, 6.5]].forEach(([x, z, h]) => { const p = palm(mats, h, r); p.position.set(x, 0, z); p.rotation.y = r() * 6; world.add(p); });

  // ---------- Schulbus (gelb, große Sandreifen) ----------
  const bus = new THREE.Group(); bus.position.set(...BUS); bus.rotation.y = -0.35; world.add(bus); const busWins = [];
  { // hohler Bus: Fahrgestell, Boden, dünne Wände, Fenster mit Glas, Dach, Sitzreihen innen
    bus.add(box(2.56, 0.3, 7.7, mats.dark, 0, 1.08, 0)); bus.add(box(2.4, 0.08, 7.5, mats.busFloor, 0, 1.27, 0));
    [-1, 1].forEach(s => { bus.add(box(0.08, 0.9, 7.6, mats.yellow, s * 1.21, 1.7, 0)); bus.add(box(0.1, 0.1, 7.7, mats.dark, s * 1.23, 2.15, 0)); });
    bus.add(box(2.5, 1.85, 0.1, mats.yellow, 0, 2.1, -3.78)); bus.add(box(2.5, 0.16, 7.7, mats.yellow, 0, 3.06, 0, 0.05)); bus.add(box(2.3, 0.04, 7.4, mats.busIn, 0, 2.97, 0));
    bus.add(box(2.4, 1.2, 1.6, mats.yellow, 0, 1.5, 4.4, 0.12)); bus.add(box(2.5, 0.9, 0.1, mats.yellow, 0, 1.65, 3.78));
    for (let i = 0; i <= 6; i++) [-1, 1].forEach(s => bus.add(box(0.1, 0.84, 0.16, mats.yellow, s * 1.2, 2.6, -3.66 + i * 1.12)));
    for (let i = 0; i < 6; i++) [-1, 1].forEach(s => { const w = box(0.02, 0.78, 0.95, mats.busGlass, s * 1.2, 2.6, -3.1 + i * 1.12); bus.add(w); busWins.push(w); });
    for (let i = 0; i < 6; i++) [-1, 1].forEach(s => { const z = -3.0 + i * 1.12; bus.add(box(0.95, 0.14, 0.5, mats.seat, s * 0.62, 1.72, z, 0.04)); bus.add(box(0.95, 0.6, 0.12, mats.seat, s * 0.62, 2.05, z - 0.28, 0.04)); bus.add(box(0.06, 0.4, 0.06, mats.metal, s * 0.62, 1.47, z)); });
    bus.add(box(2.1, 0.9, 0.05, mats.glass, 0, 2.6, 3.81)); bus.add(box(2.0, 0.5, 0.06, mats.dark, 0, 1.4, 5.22)); [-0.75, 0.75].forEach(x => bus.add(sphere(0.14, mats.glow, x, 1.75, 5.2, 8)));
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.4), M({ map: label('SCHULBUS', { bg: '#f2c21a', color: '#1e1e1e', size: 120, w: 800, h: 160 }) })); sg.position.set(0, 2.85, 3.84); bus.add(sg);
    [[-1.25, -2.4], [1.25, -2.4], [-1.25, 3.4], [1.25, 3.4]].forEach(([x, z]) => { const t = cyl(0.75, 0.75, 0.6, mats.tire, x, 0.75, z, 18); t.rotation.z = Math.PI / 2; bus.add(t); const h = cyl(0.3, 0.3, 0.62, mats.metal, x, 0.75, z, 10); h.rotation.z = Math.PI / 2; bus.add(h); });
    bus.add(box(0.06, 1.8, 0.9, mats.glassDark, 1.27, 1.7, 3.2)); }

  // ---------- Laternen ----------
  const lanterns = lanternZ.map((z, i) => { const l = lantern(mats); const x = lanternX(z) + (i % 2 ? 2.2 : -2.2); l.position.set(x, H(x, z) - 0.05, z); l.rotation.y = i % 2 ? Math.PI : 0; world.add(l); return l; });
  // zwei Laternen am Tor + eine einzelne auf der höchsten Düne
  const gateL = [-2.6, 2.6].map((x, i) => { const l = lantern(mats); l.position.set(x, 0, FENCE.z1 + 0.4); l.rotation.y = i ? Math.PI : 0; world.add(l); return l; });
  const highL = lantern(mats); highL.position.set(HIGH[0] + 1.2, H(HIGH[0] + 1.2, HIGH[2]) - 0.1, HIGH[2]); world.add(highL);
  const allL = [...gateL, ...lanterns, highL];
  const lampLights = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight(0xffb050, 0, 14, 1.5); world.add(l); return l; });
  function lightsOn(on, near) { allL.forEach(l => l.userData.glass.material = on ? mats.lampOn : mats.lampOff); lampLights.forEach(l => l.intensity = 0); if (!on) return;
    const c = near || new THREE.Vector3(0, 0, 10); const sorted = [...allL].sort((a, b) => a.position.distanceTo(c) - b.position.distanceTo(c));
    lampLights.forEach((pl, i) => { const l = sorted[i]; l.userData.lamp.getWorldPosition(pl.position); pl.position.y -= 0.3; pl.intensity = 7; }); }

  // ---------- Das Ding: wandernde Düne mit Augen ----------
  const cre = new THREE.Group(); world.add(cre);
  const creBody = new THREE.Group(); cre.add(creBody);
  { const g = new THREE.PlaneGeometry(22, 18, 90, 72); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const e = Math.exp(-((x / 7.2) ** 2 + (z / 5.6) ** 2) * 1.0);
      // Kamm leicht nach hinten versetzt, Front (+z) steiler
      const crest = 7.0 * Math.exp(-((x / 7.2) ** 2) - (z / (z > 0 ? 4.4 : 6.0)) ** 2); p.setY(i, Math.max(0, crest - 0.08)); }
    g.computeVertexNormals(); const m = mesh(g, mats.sandS); m.material = mats.sand.clone(); m.material.map = sandTex([6, 5]); creBody.add(m); creBody.userData.mesh = m; }
  // Augen: dunkle Höhlen, darin helle Kerne (Lichtpunkt) – aus denselben Elementen wie die Kit-Augen (schwarze Ovale mit Lichtpunkt)
  const eyes = new THREE.Group(); cre.add(eyes); const eyeParts = [];
  { const blk = new THREE.MeshBasicMaterial({ color: 0x0c0806 }), wh = new THREE.MeshBasicMaterial({ color: 0xffffff }), ring = new THREE.MeshBasicMaterial({ map: glowTex('255,240,200', '255,190,90'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    [-1, 1].forEach(s => { const g = new THREE.Group(); g.position.x = s * 0.9; eyes.add(g);
      const hole = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), blk); hole.scale.set(0.75, 1.0, 0.35); g.add(hole);
      const hi = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), wh); hi.position.set(-0.12 * s + 0.05, 0.2, 0.17); g.add(hi);
      const hi2 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), wh); hi2.position.set(0.1, -0.1, 0.17); g.add(hi2);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), ring); gl.position.z = -0.05; gl.material = ring.clone(); g.add(gl);
      eyeParts.push({ g, gl }); }); }
  const eyeLight = new THREE.PointLight(0xffd8a0, 0, 8, 1.6); eyes.add(eyeLight); eyeLight.position.z = 1.2;
  // Augen: v = Sichtbarkeit (0..1), glow = Leuchten, lid = Lidschluss (0 offen, 1 zu)
  function setEyes(v = 1, glow = 0.5, lid = 0) { eyes.visible = v > 0.01; eyeParts.forEach(p => { p.g.scale.set(1, Math.max(0.05, (1 - lid)) * v, 1); p.gl.material.opacity = glow * v; }); eyeLight.intensity = 2.5 * glow * v; }
  // Düne platzieren: x,z, Skalierung, Hebung (0..1), Augenposition relativ
  function setCre(x, z, s = 1, rise = 0, ry = 0) { cre.visible = true; cre.position.set(x, -0.05, z); cre.rotation.y = ry; cre.scale.setScalar(s);
    creBody.scale.set(1 + 0.12 * rise, 1 + 0.9 * rise, 1 + 0.12 * rise); creBody.position.y = 1.2 * rise; }
  // Augen auf dem Kamm: peek 0 = unter dem Kamm, 1 = über dem Kamm; scale = Augengröße
  function eyesAt(peek = 1, scl = 1, fwd = 0) { const top = 7.0 * creBody.scale.y + creBody.position.y; eyes.position.set(0, top - 0.95 * scl + peek * 0.95 * scl, 0.6 + fwd); eyes.scale.setScalar(scl); }
  // Sand-Wolke beim Zusammenfallen (Instanzen)
  const NB = 1400; const burst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), M({ color: 0xd8ae78, roughness: 1 }), NB); burst.frustumCulled = false; burst.castShadow = false; world.add(burst);
  const bseed = Array.from({ length: NB }, () => [r(), r(), r(), r()]); const bm = new THREE.Matrix4(); const bq = new THREE.Quaternion(); const bs = new THREE.Vector3(); const bp = new THREE.Vector3();
  function setBurst(c, k, R0 = 7, Hh = 9) { burst.visible = k > 0 && k < 1; if (!burst.visible) return;
    for (let i = 0; i < NB; i++) { const [a, b, cc, d] = bseed[i]; const ang = a * Math.PI * 2, rr = Math.sqrt(b) * R0; const y0 = cc * Hh; const fall = Math.max(0, y0 - k * (Hh + 2) * (0.6 + d * 0.6));
      const out = 1 + k * (0.15 + d * 0.45); bp.set(c.x + Math.cos(ang) * rr * out, c.y + fall + 0.05, c.z + Math.sin(ang) * rr * out); bs.setScalar((1 - k * 0.7) * (0.6 + d)); bq.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a * 9); bm.compose(bp, bq, bs); burst.setMatrixAt(i, bm); }
    burst.instanceMatrix.needsUpdate = true; }
  // Mulde (Krater) nach dem Zusammenfallen
  const hollow = new THREE.Group(); world.add(hollow);
  { const ringG = new THREE.TorusGeometry(3.4, 1.1, 10, 40); const rm = mesh(ringG, mats.sandS); rm.rotation.x = -Math.PI / 2; rm.scale.z = 0.55; hollow.add(rm); const fl = mesh(new THREE.CircleGeometry(3.2, 30), mats.sandS); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.04; hollow.add(fl);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const s = sphere(1.1 + r() * 0.8, mats.sandS, Math.cos(a) * 4.6, -0.2, Math.sin(a) * 4.6, 10); s.scale.y = 0.45; hollow.add(s); } }
  // Fußspuren (Mira) – Reihe dunkler Ovale
  const prints = new THREE.Group(); world.add(prints); const printM = new THREE.MeshStandardMaterial({ color: 0x6a4224, roughness: 1 });
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 6), printM); m.scale.set(0.9, 0.18, 1.6); prints.add(m); }
  function setPrints(p0, p1, k = 1, hf = H) { prints.visible = true; prints.children.forEach((m, i) => { const t = i / (prints.children.length - 1); const x = p0[0] + (p1[0] - p0[0]) * t + (i % 2 ? 0.16 : -0.16), z = p0[2] + (p1[2] - p0[2]) * t; m.visible = t <= k; m.position.set(x, hf(x, z) + 0.0, z); m.rotation.y = Math.atan2(p1[0] - p0[0], p1[2] - p0[2]); }); }

  // ---------- Requisiten ----------
  const shovel = new THREE.Group(); { shovel.add(cyl(0.025, 0.03, 1.4, mats.woodDark, 0, 0.7, 0, 6)); shovel.add(box(0.3, 0.38, 0.03, mats.metal, 0, -0.15, 0.02, 0.02)); shovel.add(box(0.2, 0.05, 0.05, mats.woodDark, 0, 1.4, 0)); } world.add(shovel);
  const shoe = new THREE.Group(); { const pm = M({ color: 0xe86aa8, roughness: 0.6 }); shoe.add(box(0.14, 0.09, 0.3, pm, 0, 0.07, 0, 0.03)); shoe.add(box(0.15, 0.04, 0.32, mats.white, 0, 0.02, 0.005, 0.015)); shoe.add(box(0.1, 0.02, 0.1, mats.white, 0, 0.12, 0.04)); } world.add(shoe);
  const capOld = capMesh(0xc88a78); world.add(capOld);          // ausgeblichene Mütze (Requisit)
  const capOn = capMesh(0xd83a2a);                              // Emres Mütze in der Rückblende (auf dem Kopf)

  // ---------- Figuren ----------
  const ich = avatar(CAST.ich, KID), mira = avatar(CAST.mira, KID), kaya = avatar(CAST.kaya), kayaY = avatar(CAST.kayaY, SMALL), emre = avatar(CAST.emre, SMALL);
  emre.userData.head.add(capOn); capOn.position.set(0, 1.18 * S, 0.02);
  const kids = KIDS.map(k => avatar(k, KID));
  const all = [ich, mira, kaya, kayaY, emre, ...kids]; all.forEach(a => scene.add(a));
  const R = { world, sch, schWins, bus, busWins, lanterns, highL, lightsOn, doorDune, shovelSand, cre, creBody, setCre, setEyes, eyesAt, setBurst, hollow, prints, setPrints, shovel, shoe, capOld, mats,
    ich, mira, kaya, kayaY, emre, kids, all, eyes };
  function reset() {
    cre.visible = false; creBody.visible = true; highL.visible = true; setEyes(0); setBurst(new THREE.Vector3(), 0); hollow.visible = false; prints.visible = false; doorDune.visible = false; shovelSand.visible = false;
    shovel.visible = false; shoe.visible = false; capOld.visible = false; lightsOn(false); schWins.forEach(w => w.material = mats.glassDark); sch.userData.light.intensity = 0;
    all.forEach(a => { a.visible = false; a.rotation.set(0, 0, 0); a.position.set(0, -100, 0); pose(a, {}); a.userData.torso.rotation.set(0, 0, 0); a.userData.head.rotation.set(0, 0, 0); a.userData.legs.forEach(l => l.rotation.set(0, 0, 0)); a.userData.arms.forEach(l => l.rotation.set(0, 0, 0)); pose(a, {}); a.userData.hip.position.y = 2 * S; a.userData.setMouthOpen(false); a.userData.setFace('smile'); });
  }
  reset();
  return { R, reset };
}
