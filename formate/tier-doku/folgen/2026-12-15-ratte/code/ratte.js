// Tier-Doku #18 – Ratte: Wohnstube im 1. Stock eines Fachwerkhauses am Marktplatz einer Altstadt.
// Innen: Fachwerk (dunkle Balken auf hellem Putz), Deckenbalken, Dielen, drei Sprossenfenster zum Markt (+x),
// Kachelofen, Sofa, Flickenteppich (dort entsteht später der Auslauf), Kommode, Regal, Stehlampe.
// An der Rückwand (−z) entsteht das hohe Ratten-Gehege (Bodenwanne, Gitter, 3 Etagen).
// Außen: Marktplatz mit Kopfsteinpflaster, Brunnen, Laternen, Marktständen; Fachwerkhäuser mit Giebeln rundherum,
// Straßen laufen in alle Richtungen weiter (Häuserblöcke im Raster), Kirche mit Turm, Horizont-Ring + Hügel.
// Einheiten = Meter. Zimmerboden y = FY. Markt bei +x.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
function addS(parent, geo, material, pos, rot = [0, 0, 0], scl = 1, key = 'static', opts = {}) { const m = add(parent, geo, material, pos, rot, scl, opts); m.userData.merge = key; return m; }
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
// Satteldach als Prisma: Breite w (x), Höhe h, Länge d (z), First entlang z
function prismZ(w, h, d) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2);
  const uv = g.attributes.uv, g0 = g.groups[0]; for (let i = g0.start; i < g0.start + g0.count; i++) uv.setXY(i, (uv.getX(i) + w / 2) / w, uv.getY(i) / h); return g; }
function wallGeo(w, h, holes, t) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h); s.closePath();
  holes.forEach(([a, b, c, d]) => { const p = new THREE.Path(); p.moveTo(a, b); p.lineTo(a, d); p.lineTo(c, d); p.lineTo(c, b); p.closePath(); s.holes.push(p); });
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); }
const PI = Math.PI;
export const FY = 3.0;                                     // Stubenboden (1. Stock)
export const ROOM = { x0: -2.6, x1: 2.6, z0: -2.3, z1: 2.3, h: 2.55 };
export const WINS = [[-1.75, -0.95], [-0.4, 0.4], [0.95, 1.75]];   // drei Sprossenfenster in der +x-Wand
export const WY = [FY + 0.85, FY + 2.05];
export const FRONT = ROOM.x1 + 0.25;                       // Fassade zum Markt
// Gehege an der Rückwand: Gestell 0,25 m, Bodenwanne 0,15 m, Gitter bis 1,35 m über Wannenboden
export const G = { x0: -1.3, x1: -0.3, z0: -2.27, z1: -1.67, leg: 0.25, tub: 0.15, top: 1.35, tw: 0.012 };
export const TB = FY + G.leg + 0.02;                       // Wannenboden innen
export const TF = TB + 0.025;                              // Einstreu-Oberfläche (Ratten laufen hier)
export const TOP = TB + G.top;
export const GI = { x0: G.x0 + G.tw, x1: G.x1 - G.tw, z0: G.z0 + G.tw, z1: G.z1 - G.tw };
export const E1 = { x0: GI.x0, x1: -0.78, y: TB + 0.45, z0: GI.z0, z1: -1.82 };    // Etage 1 links
export const E2 = { x0: -0.82, x1: GI.x1, y: TB + 0.76, z0: GI.z0, z1: -1.82 };    // Etage 2 rechts
export const E3 = { x0: GI.x0, x1: GI.x1, y: TB + 1.06, z0: GI.z0, z1: -1.86 };            // Etage 3 oben (hinten, vorne Lücke)
export const ROPE = { x: -0.38, z: -1.78 };
export const DIG = { x0: -1.26, x1: -0.88, z0: -2.22, z1: -1.86, h: 0.1 };                  // Buddelkiste (unten links)
export const GNAW = { x: -0.46, z: -1.97 };                                                     // Nage-Ecke (unten rechts)
export const DOOR = { x0: -0.78, x1: -0.52, y0: TB + 0.16, y1: TB + 0.42 };                  // Gittertür vorne
export const RUG = { x0: -1.5, x1: 1.2, z0: -1.4, z1: 0.9 };
export const RAMPE = { z0: G.z1 + 0.27, x: (DOOR.x0 + DOOR.x1) / 2 };                         // Rampe: von der offenen Tür bis z0+0.5 auf den Teppich
export const BRIDGE = { x: -0.18, z: -0.55, len: 0.6 };
export const TUBE = { x: 0.42, z: -0.2, len: 0.5 };
export const TUNNEL = { x: 0.0, z: 0.35, len: 0.55 };
export const HOUSE = { x: -0.8, z: -2.08, w: 0.34, d: 0.26, h: 0.15 };                       // Kuschelhaus auf Etage 3
export const BOX = { x: 0.15, z: -0.1, w: 0.36, d: 0.26, h: 0.22 };                            // Transportbox auf dem Teppich
export const KOM = { x: 1.5, z: 2.05 };                                                         // Kommode Südwand
export const BLOCKS = [];
const RUGY = FY + 0.012;
export const RY = RUGY + 0.002;                             // Oberfläche Teppich

// ---------- Texturen ----------
const PLASTER = ['#f6ecd8', '#f2dccb', '#e9eed8', '#f4e4bc', '#e8dcef', '#f6d7c2', '#dfe9ee', '#f3e9e0'];
const TIMBER = ['#5a3a28', '#4a3a3a', '#6a4430', '#3f4a5a'];
const ROOFC = ['#a8503a', '#8a4a3c', '#b8613f', '#7a5a52', '#975040'];
// Fachwerk-Fassade (Giebelseite zur Straße): floors Geschosse, cols Fensterachsen
function fachwerk(g, w, h, base, beam, floors, cols, mode, shop) {
  g.fillStyle = mode === 'lit' ? '#000' : base; g.fillRect(0, 0, w, h);
  const fh = h / floors, cw = w / cols, bw = 9;
  for (let f = 0; f < floors; f++) {
    const y0 = f * fh, ground = f === floors - 1;
    for (let c = 0; c < cols; c++) {
      const x = c * cw + cw * 0.26, y = y0 + fh * 0.22, ww = cw * 0.48, hh = fh * 0.52, on = (f * 3 + c * 5 + floors) % 4 !== 1;
      if (ground && shop && c === 1) { if (mode === 'lit') { g.fillStyle = '#ffcf70'; g.fillRect(c * cw + 10, y0 + fh * 0.25, cw - 20, fh * 0.7); continue; }
        g.fillStyle = '#7a4a30'; g.fillRect(c * cw + 6, y0 + fh * 0.2, cw - 12, fh * 0.8); g.fillStyle = mode === 'eve' ? '#3a4566' : '#9cc4e0'; g.fillRect(c * cw + 12, y0 + fh * 0.26, cw - 24, fh * 0.45); continue; }
      if (ground && c === 0) { if (mode === 'lit') continue; g.fillStyle = '#6a4430'; g.beginPath(); g.moveTo(x - 4, y0 + fh); g.lineTo(x - 4, y0 + fh * 0.38); g.arc(x + ww / 2, y0 + fh * 0.38, ww / 2 + 4, PI, 0); g.lineTo(x + ww + 4, y0 + fh); g.fill(); continue; }
      if (mode === 'lit') { if (on) { g.fillStyle = '#ffc860'; g.fillRect(x, y, ww, hh); } continue; }
      g.fillStyle = '#ffffff'; g.fillRect(x - 5, y - 5, ww + 10, hh + 10); g.fillStyle = mode === 'eve' ? '#3a4566' : '#8fb6d0'; g.fillRect(x, y, ww, hh);
      g.fillStyle = '#ffffff'; g.fillRect(x + ww / 2 - 2, y, 4, hh); g.fillRect(x, y + hh / 2 - 2, ww, 4);
      if (!ground && (c + f) % 2 === 0) { g.fillStyle = '#7a5a3c'; g.fillRect(x - 6, y + hh + 5, ww + 12, 9); g.fillStyle = ['#e0574b', '#f28fb0', '#f2c14e'][(c + f) % 3]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + k * ww / 4, y + hh + 3, 5, 0, 7); g.fill(); } }
    }
    if (mode === 'lit') continue;
    g.fillStyle = beam;
    g.fillRect(0, y0, w, bw); g.fillRect(0, y0 + fh - bw, w, bw);                    // Rähm + Schwelle
    if (!ground) { g.fillRect(0, y0 + fh * 0.18 - 3, w, 6); g.fillRect(0, y0 + fh * 0.78, w, 6); }
    for (let c = 0; c <= cols; c++) { const x = Math.min(w - bw, Math.max(0, c * cw - bw / 2)); g.fillRect(x, y0, bw, fh); }
    if (!ground) { g.lineWidth = 7; g.strokeStyle = beam; for (let c = 0; c < cols; c++) { const xa = c * cw, xb = c * cw + cw * 0.2, xc = c * cw + cw * 0.8, xd = (c + 1) * cw;
      g.beginPath(); g.moveTo(xa + 4, y0 + fh * 0.78); g.lineTo(xb, y0 + fh * 0.2); g.moveTo(xd - 4, y0 + fh * 0.78); g.lineTo(xc, y0 + fh * 0.2); g.stroke(); } }
  }
}
const facadeTex = (base, beam, floors, cols, mode, shop) => canvasTex(256, 128 * floors, (g, w, h) => fachwerk(g, w, h, base, beam, floors, cols, mode, shop));
const gableTex = (base, beam) => canvasTex(256, 128, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = beam; for (const x of [0.25, 0.5, 0.75]) g.fillRect(w * x - 4, 0, 8, h); g.fillRect(0, h * 0.55, w, 7);
  g.fillStyle = '#ffffff'; g.fillRect(w / 2 - 16, h * 0.62, 32, 30); g.fillStyle = '#8fb6d0'; g.fillRect(w / 2 - 12, h * 0.62 + 4, 24, 22); });
const roofTex = col => canvasTex(128, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.14)'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(255,255,255,0.06)'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 2, h); });
const furTex = (base, dark, light, seed = 7) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  for (let i = 0; i < 1100; i++) { g.fillStyle = r() < 0.5 ? dark : light; const x = r() * w, y = r() * h; g.fillRect(x, y, 2, 5 + r() * 4); } });

export function buildWorld(scene) {
  const O = { litMats: [] };
  const statics = new THREE.Group(); scene.add(statics);
  const NC = { cast: false };
  const dark = mat('#3f4450');

  // ================= Boden: Kopfsteinpflaster überall, Straßen etwas dunkler =================
  const cobble = (c1, c2) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = r() < 0.5 ? c2 : c1; g.beginPath(); g.ellipse(j * 32 + 16 + (i % 2) * 8, i * 32 + 16, 13, 12, 0, 0, 7); g.fill(); } g.strokeStyle = 'rgba(80,75,70,0.3)'; g.lineWidth = 2; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.ellipse(j * 32 + 16 + (i % 2) * 8, i * 32 + 16, 13, 12, 0, 0, 7); g.stroke(); } }, [200, 200]);
  add(scene, new THREE.PlaneGeometry(900, 900), mat('#ffffff', { map: cobble('#a9a39a', '#b8b2a8') }), [0, 0, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'ground', noPass: true });
  const mk = cobble('#c4b8a4', '#d2c6b0'); mk.repeat.set(12, 14);
  add(scene, new THREE.PlaneGeometry(27.15, 32).rotateX(-PI / 2), mat('#ffffff', { map: mk }), [FRONT + 13.575, 0.02, 0], 0, 1, { cast: false, group: 'market', noPass: true });

  const crowns = ['#6fae62', '#79b866', '#6aa85e', '#83c06e'].map(c => mat(c));
  const trunkM = mat('#7a5a3c');
  const tree = (x, z, r, k, th = 2.6) => { addS(statics, new THREE.CylinderGeometry(0.16, 0.22, th, 10), trunkM, [x, th / 2, z], 0, 1, 'trunk'); addS(statics, new THREE.SphereGeometry(r, 16, 12), crowns[k % 4], [x, th + r * 0.6, z], 0, [1, 0.92, 1], 'crown' + (k % 4)); addS(statics, new THREE.SphereGeometry(r * 0.7, 14, 10), crowns[(k + 1) % 4], [x + r * 0.45, th + r * 1.05, z - r * 0.2], 0, 1, 'crown' + ((k + 1) % 4)); };
  const roofMs = ROOFC.map(c => { const t = roofTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return new THREE.MeshLambertMaterial({ color: '#ffffff', map: t }); });
  // Fassaden-Materialien (geteilt): je Putzfarbe × Geschosszahl
  const FM = new Map();
  const facM = (ci, floors, shop) => { const key = ci + '|' + floors + '|' + shop; if (FM.has(key)) return FM.get(key);
    const ft = facadeTex(PLASTER[ci % PLASTER.length], TIMBER[ci % TIMBER.length], floors, 3, 'day', shop), lt = facadeTex(PLASTER[ci % PLASTER.length], TIMBER[ci % TIMBER.length], floors, 3, 'lit', shop);
    const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: ft, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0 }); O.litMats.push(fm);
    fm.userData = { day: ft, eve: facadeTex(PLASTER[ci % PLASTER.length], TIMBER[ci % TIMBER.length], floors, 3, 'eve', shop) };
    const side = mat(PLASTER[ci % PLASTER.length]); const gm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: gableTex(PLASTER[ci % PLASTER.length], TIMBER[ci % TIMBER.length]) });
    const r = { fm, side, gm }; FM.set(key, r); return r; };
  // Fachwerkhaus: Giebel zur Straße. (cx,cz) = Mitte der Front, dir = Blickrichtung der Front (Winkel um y, 0 = +x), w Breite, d Tiefe
  let hi = 0;
  const house = (cx, cz, ang, w, d, floors, ci, key, shop = false) => {
    const fh = 2.9, H = floors * fh, M = facM(ci, floors, shop);
    const gp = group(statics, [cx, 0, cz], [0, ang, 0]);
    // Front = +x lokal. Box: x Tiefe (nach hinten −x), z Breite
    const mats = [M.fm, M.fm, M.side, M.side, M.side, M.side];
    addS(gp, boxB(d, H, w), mats, [-d / 2, 0, 0], 0, 1, key, NC);
    // Satteldach mit First entlang x (Giebel vorne/hinten): Prisma mit Kappen = Giebel
    const rh = w * 0.62; const pg = prismZ(w + 0.3, rh, d + 0.3); pg.rotateY(PI / 2);
    addS(gp, pg, [M.gm, roofMs[(ci + floors) % ROOFC.length]], [-d / 2, H + 0.01, 0], 0, 1, key + 'r', NC);
    // Gesims-Leiste über dem Erdgeschoss (vorkragendes Obergeschoss angedeutet), leicht vor der Front
    addS(gp, boxB(0.18, 0.16, w), mat(TIMBER[ci % TIMBER.length]), [0.09, fh - 0.08, 0], 0, 1, key + 'g', NC);
    hi++; return gp; };
  // Häuserreihe entlang einer Kante: von p0 nach p1 (Weltkoordinaten), Front zeigt nach normal (Winkel ang)
  const rowAlong = (x0, z0, x1, z1, ang, seed, depth = 10, skip = null, near = false) => {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 7)), w = L / n, ux = (x1 - x0) / L, uz = (z1 - z0) / L;
    for (let k = 0; k < n; k++) { const cx = x0 + ux * (k + 0.5) * w, cz = z0 + uz * (k + 0.5) * w;
      if (skip && skip(cx, cz)) continue;
      const fl = 2 + ((k * 7 + seed * 3) % 3 === 0 ? 1 : 0) + (near && k % 3 === 1 ? 1 : 0), ci = (k * 3 + seed * 5) % PLASTER.length;
      house(cx, cz, ang, w - 0.02, depth, fl, ci, near ? 'n' + hi : 'h' + ((k + seed) % 6), near && k % 2 === 0);
      BLOCKS.push([cx - 6, cx + 6, 0, fl * 2.9 + w * 0.62, cz - 6, cz + 6]); } };
  // Häuserblock: Rechteck, Häuser an allen vier Seiten mit Fronten nach außen, innen Hofgrün
  const block = (x0, x1, z0, z1, seed, near = false, skip = null) => {
    const dep = Math.min(10, (Math.min(x1 - x0, z1 - z0)) / 2 - 0.5);
    rowAlong(x1, z0 + dep, x1, z1 - dep, 0, seed, dep, skip, near);               // Ostseite, Front +x
    rowAlong(x0, z1 - dep, x0, z0 + dep, PI, seed + 1, dep, skip, near);          // Westseite, Front −x
    rowAlong(x0, z1, x1, z1, -PI / 2, seed + 2, dep, skip, near);                 // Südseite, Front +z
    rowAlong(x1, z0, x0, z0, PI / 2, seed + 3, dep, skip, near);                  // Nordseite, Front −z
    if (x1 - x0 > 2 * dep + 0.5 && z1 - z0 > 2 * dep + 0.5) addS(statics, boxB(x1 - x0 - 2 * dep + 0.2, 0.05, z1 - z0 - 2 * dep + 0.2), mat('#9fd07e'), [(x0 + x1) / 2, 0.01, (z0 + z1) / 2], 0, 1, 'yard', NC);
  };
  // Raster: Straßen 6 m. Spalten in x, Reihen in z. Der Marktplatz ist x FRONT..30, z −16..16.
  const XS = [[-118, -94], [-88, -64], [-58, -34], [-28, FRONT], [30.1, 54], [60, 84], [90, 114]];
  const ZS = [[-110, -84], [-78, -52], [-46, -22], [-16, 16], [22, 46], [52, 78], [84, 110]];
  XS.forEach(([x0, x1], i) => ZS.forEach(([z0, z1], j) => {
    const nearB = Math.abs(i - 3.5) <= 1 && j === 3;
    if (i === 3 && j === 3) { block(x0, x1, z0, z1, 1, true, (cx, cz) => Math.abs(cx - FRONT) < 0.5 && Math.abs(cz) < 3.6); return; }   // unser Block (eigenes Haus ausgespart)
    if (i === 3 && j !== 3) { block(x0, 30.1, z0, z1, i * 7 + j, Math.abs(j - 3) === 1); return; }   // Blöcke nördlich/südlich vom Markt reichen über die Marktbreite
    block(x0, x1, z0, z1, i * 7 + j, nearB);
  }));
  // Straßenbeläge (Asphalt-Bänder) zwischen den Blöcken – leicht über dem Pflaster
  const roadM = mat('#8e8c88');
  for (const [a, b] of [[-94, -88], [-64, -58], [-34, -28], [54, 60], [84, 90]]) add(scene, new THREE.PlaneGeometry(b - a, 300).rotateX(-PI / 2), roadM, [(a + b) / 2, 0.01, 0], 0, 1, { cast: false, group: 'roadX', noPass: true });
  for (const [a, b] of [[-84, -78], [-52, -46], [-22, -16], [16, 22], [46, 52], [78, 84]]) add(scene, new THREE.PlaneGeometry(300, b - a).rotateX(-PI / 2), roadM, [0, 0.012, (a + b) / 2], 0, 1, { cast: false, group: 'roadZ', noPass: true });

  // ================= Unser Haus (Hülle, innen ausgeblendet): Giebel zum Markt, 3 Geschosse =================
  { const M = facM(2, 3, false); O.shell = group(scene); O.shell.userData.lineGroup = 'shell';
    const w = 7.2, d = 10, H = 3 * 2.9;
    add(O.shell, boxB(d, H, w), [M.fm, M.fm, M.side, M.side, M.side, M.side], [FRONT - d / 2 + 0.02, 0, 0], 0, 1, { group: 'shell', cast: false });   // Front 2 cm vor der Zimmerwand (kein Z-Fighting)
    const pg = prismZ(w + 0.3, w * 0.62, d + 0.3); pg.rotateY(PI / 2); add(O.shell, pg, [M.gm, roofMs[0]], [FRONT - d / 2, H + 0.01, 0], 0, 1, { group: 'shellR', cast: false });
    add(O.shell, boxB(0.18, 0.16, w), mat(TIMBER[2]), [FRONT + 0.09, 2.9 - 0.08, 0], 0, 1, { group: 'shellG', cast: false });
    BLOCKS.push([FRONT - 10, FRONT, 0, 14, -3.6, 3.6]);
    for (const sz of [-1, 1]) house(FRONT, sz * 4.8, 0, 2.38, 10, sz > 0 ? 2 : 3, sz > 0 ? 5 : 6, 'fill' + sz); }

  // ================= Marktplatz: Brunnen, Laternen, Stände, Bänke, Bäume, Fahrräder =================
  { const MX = FRONT + 13.5;
    const f = group(statics, [MX, 0, 0]);
    addS(f, new THREE.CylinderGeometry(2.6, 2.7, 0.6, 8), mat('#c9bfae'), [0, 0.3, 0], 0, 1, 'fountain', NC);
    addS(f, new THREE.CylinderGeometry(2.35, 2.35, 0.08, 8), mat('#8fc6de'), [0, 0.5, 0], 0, 1, 'fwater', NC);
    addS(f, new THREE.CylinderGeometry(0.35, 0.45, 2.2, 10), mat('#d9cfbe'), [0, 1.1, 0], 0, 1, 'fcol', NC);
    addS(f, new THREE.CylinderGeometry(0.9, 0.5, 0.3, 10), mat('#d9cfbe'), [0, 2.3, 0], 0, 1, 'fbowl', NC);
    addS(f, new THREE.SphereGeometry(0.35, 12, 10), mat('#c9a64a'), [0, 2.7, 0], 0, 1, 'fgold', NC);
    O.lampHeads = [];
    for (const [x, z] of [[FRONT + 2.2, -6], [FRONT + 2.2, 6], [FRONT + 2.2, -13], [FRONT + 2.2, 13], [28, -6], [28, 6], [28, -13], [28, 13], [MX, -14.5], [MX, 14.5], [MX - 6, -14.5], [MX + 6, 14.5]]) {
      addS(statics, new THREE.CylinderGeometry(0.06, 0.09, 3.6, 8), dark, [x, 1.8, z], 0, 1, 'lamp'); addS(statics, boxB(0.36, 0.5, 0.36), dark, [x, 3.6, z], 0, 1, 'lampB'); O.lampHeads.push([x, 3.85, z]); }
    // Marktstände (abgedeckt) mit gestreiften Dächern
    const stripe = (c) => canvasTex(128, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : c; g.fillRect(i * 16, 0, 16, h); } });
    [['#e0574b', MX - 7, -8, 0.2], ['#3f78bd', MX - 7.5, 7.5, -0.15], ['#7fbf7f', MX + 6, -9, 0.1], ['#f2c14e', MX + 7, 8, -0.2]].forEach(([c, x, z, r], k) => {
      const s = group(statics, [x, 0, z], [0, r, 0]); addS(s, boxB(2.6, 0.9, 1.2), mat('#c99a63'), [0, 0, 0], 0, 1, 'stand' + k, NC);
      for (const [px, pz] of [[-1.25, -0.55], [1.25, -0.55], [-1.25, 0.55], [1.25, 0.55]]) addS(s, boxB(0.06, 2.2, 0.06), dark, [px, 0, pz], 0, 1, 'standP', NC);
      const rt = new THREE.MeshLambertMaterial({ color: '#ffffff', map: stripe(c) }); addS(s, prismZ(2.9, 0.5, 1.6).rotateY(PI / 2), rt, [0, 2.2, 0], 0, 1, 'standR' + k, NC);
      for (let b = 0; b < 4; b++) addS(s, boxB(0.4, 0.25, 0.35), mat(['#e0574b', '#f2c14e', '#7fbf7f', '#e9a66a'][(b + k) % 4]), [-0.9 + b * 0.6, 0.9, 0], 0, 1, 'crate' + ((b + k) % 4), NC); });
    for (const [x, z, r] of [[MX - 3.4, -3.4, 0.8], [MX + 3.4, 3.4, -2.3], [MX + 3.4, -3.4, 2.3], [MX - 3.4, 3.4, -0.8]]) { const b = group(statics, [x, 0, z], [0, r, 0]); addS(b, boxB(1.6, 0.06, 0.45), mat('#a8743f'), [0, 0.42, 0], 0, 1, 'bench', NC); addS(b, boxB(1.6, 0.4, 0.06), mat('#a8743f'), [0, 0.5, -0.22], 0, 1, 'bench', NC); for (const s of [-0.7, 0.7]) addS(b, boxB(0.06, 0.42, 0.4), dark, [s, 0, 0], 0, 1, 'benchL', NC); }
    tree(26.5, -11, 1.8, 0, 3.2); tree(26.5, 11, 1.8, 1, 3.2); tree(MX + 8, 0, 1.6, 2, 3.0);
    for (let k = 0; k < 4; k++) { const g = group(statics, [FRONT + 0.9, 0, 4.4 + k * 0.7]); addS(g, new THREE.TorusGeometry(0.33, 0.035, 6, 16), dark, [0.5, 0.35, 0], 0, 1, 'bike', NC); addS(g, new THREE.TorusGeometry(0.33, 0.035, 6, 16), dark, [-0.5, 0.35, 0], 0, 1, 'bike', NC); addS(g, boxB(1.0, 0.04, 0.04), mat(['#e0574b', '#3f78bd', '#f2c14e', '#7fbf7f'][k]), [0, 0.6, 0], 0, 1, 'bikeF' + k, NC); } }
  // ================= Kirche hinter dem Ostblock, Horizont-Ring, Hügel =================
  { const ch = group(statics, [44, 0, -4]); addS(ch, boxB(14, 12, 9), mat('#e4d6bc'), [0, 0, 0], 0, 1, 'church', NC); addS(ch, prismZ(9.4, 5, 14.4).rotateY(PI / 2), mat('#8a4a3c'), [0, 12, 0], 0, 1, 'churchR', NC);
    addS(ch, boxB(5, 30, 5), mat('#e4d6bc'), [-6, 0, 0], 0, 1, 'tower', NC); addS(ch, new THREE.ConeGeometry(3.8, 14, 4).translate(0, 7, 0), mat('#5f8f7a'), [-6, 30, 0], [0, PI / 4, 0], 1, 'towerR', NC);
    addS(ch, new THREE.CylinderGeometry(1.1, 1.1, 0.12, 20), mat('#ffffff'), [-8.55, 24, 0], [0, 0, PI / 2], 1, 'clock', NC); }
  for (let a = 0; a < 64; a++) { const ang = a / 64 * PI * 2, r = 135 + (a % 3) * 8, x = Math.cos(ang) * r, z = Math.sin(ang) * r;
    const fl = 2 + (a % 2); const M = facM(a % PLASTER.length, fl, false); const g = group(statics, [x, 0, z], [0, PI - ang, 0]);
    addS(g, boxB(9, fl * 2.9, 14), [M.fm, M.fm, M.side, M.side, M.side, M.side], [-4.5, 0, 0], 0, 1, 'hz' + (a % 6), NC);
    addS(g, prismZ(9.3, 4.5, 14.3), roofMs[a % ROOFC.length], [-4.5, fl * 2.9, 0], 0, 1, 'hzr' + (a % 6), NC); }
  const hillM = ['#8fc27a', '#86b973', '#98c983'].map(c => mat(c));
  for (let a = 0; a < 40; a++) { const ang = a / 40 * PI * 2, r = 260 + (a % 3) * 20; addS(statics, new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, 0, PI / 2), hillM[a % 3], [Math.cos(ang) * r, 0, Math.sin(ang) * r], [0, -ang, 0], [70, 30 + (a % 4) * 8, 50], 'hill' + (a % 3), NC); }

  // ================= Wohnstube innen (Fachwerk) =================
  { const Rm = ROOM, t = 0.25, beamM = mat('#6a4430'), beamM2 = mat('#5f3d2b');
    const pl = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f6eedd'; g.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? 'rgba(220,205,175,0.25)' : 'rgba(255,255,255,0.3)'; g.fillRect(r() * w, r() * h, 6 + r() * 10, 3 + r() * 6); } }, [4, 2]);
    const wallM = mat('#ffffff', { map: pl });
    const planks = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#b98252', '#a9744a', '#c48d5c', '#b07a4c'][i % 4]; g.fillRect(i * w / 8, 0, w / 8, h); } g.fillStyle = 'rgba(0,0,0,0.13)'; for (let i = 0; i < 8; i++) { g.fillRect(i * w / 8, 0, 3, h); g.fillRect(i * w / 8, ((i * 97) % 256), w / 8, 3); } }, [3, 3]);
    add(scene, new THREE.PlaneGeometry(Rm.x1 - Rm.x0 + 0.02, Rm.z1 - Rm.z0 + 0.02), mat('#ffffff', { map: planks }), [0, FY, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'floor' });
    add(scene, new THREE.PlaneGeometry(Rm.x1 - Rm.x0 + 0.02, Rm.z1 - Rm.z0 + 0.02), mat('#f8f2e6'), [0, FY + Rm.h, 0], [PI / 2, 0, 0], 1, { cast: false, group: 'ceil' });
    add(scene, boxB(Rm.x1 - Rm.x0 + 0.5, 0.3, Rm.z1 - Rm.z0 + 0.5), mat('#e6d0b8'), [0, FY - 0.312, 0], 0, 1, { group: 'sock', cast: false });
    const L = Rm.z1 - Rm.z0 + 2 * t, H = Rm.h + 0.02;
    { const g = wallGeo(L, H, WINS.map(([a, b]) => [a - Rm.z0 + t, WY[0] - FY, b - Rm.z0 + t, WY[1] - FY]), t); g.rotateY(-PI / 2); g.translate(Rm.x1 + t, FY - 0.01, Rm.z0 - t); add(scene, g, wallM, [0, 0, 0], 0, 1, { group: 'wallE' }); }
    { const g = wallGeo(L, H, [], t); g.rotateY(-PI / 2); g.translate(Rm.x0, FY - 0.01, Rm.z0 - t); add(scene, g, wallM, [0, 0, 0], 0, 1, { group: 'wallW' }); }
    add(scene, boxB(Rm.x1 - Rm.x0, H, t), wallM, [0, FY - 0.01, Rm.z0 - t / 2], 0, 1, { group: 'wallN' });
    add(scene, boxB(Rm.x1 - Rm.x0, H, t), wallM, [0, FY - 0.01, Rm.z1 + t / 2], 0, 1, { group: 'wallS' });
    // Fachwerk innen: Schwelle, Rähm, Pfosten, Riegel, Streben – 3 cm vor der Wand, je Wand eigene Tiefe
    const fw = (wall) => { // wall: {axis:'z'|'x', c: Wandkoordinate, dir: Richtung in den Raum, a0, a1, posts:[...], skip:[[a,b],...]}
      const { axis, c, dir, a0, a1, posts, rieg, braces } = wall, d = 0.03 + (axis === 'x' ? 0.002 : 0);
      const place = (a, y, la, h, k) => { const p = axis === 'z' ? [a, y, c + dir * d / 2] : [c + dir * d / 2, y, a]; const g = axis === 'z' ? boxB(la, h, d) : boxB(d, h, la); add(scene, g, k ? beamM2 : beamM, p, 0, 1, { group: 'fw' + axis + c.toFixed(1), cast: false }); };
      place((a0 + a1) / 2, FY + Rm.h - 0.16, a1 - a0, 0.16, 1);                               // Rähm
      posts.forEach(a => place(a, FY + 0.13, 0.14, Rm.h - 0.29, 0));
      rieg.forEach(([ra, rb, y]) => place((ra + rb) / 2, FY + y, rb - ra, 0.12, 1));
      braces.forEach(([ba, bb, up]) => { const len = Math.hypot(bb - ba, Rm.h - 0.42), ang = Math.atan2(bb - ba, Rm.h - 0.42) * (up ? 1 : -1);
        const g = new THREE.BoxGeometry(0.12, len, d); const m = add(scene, g, beamM2, axis === 'z' ? [(ba + bb) / 2, FY + 0.13 + (Rm.h - 0.29) / 2, c + dir * (d / 2 + 0.001)] : [c + dir * (d / 2 + 0.001), FY + 0.13 + (Rm.h - 0.29) / 2, (ba + bb) / 2], 0, 1, { group: 'fwB' + axis + c.toFixed(1), cast: false });
        if (axis === 'z') m.rotation.z = -ang; else m.rotation.x = ang; }); };
    fw({ axis: 'z', c: Rm.z0, dir: 1, a0: Rm.x0, a1: Rm.x1, posts: [Rm.x0 + 0.07, -1.55, 0.05, 1.2, Rm.x1 - 0.07], rieg: [[0.12, 1.13, 1.2], [1.27, Rm.x1 - 0.14, 1.2]], braces: [[0.15, 1.1, 1]] });
    fw({ axis: 'z', c: Rm.z1, dir: -1, a0: Rm.x0, a1: Rm.x1, posts: [Rm.x0 + 0.07, -1.85, 0.1, 1.0, Rm.x1 - 0.07], rieg: [[0.17, 0.93, 1.25], [-1.78, 0.03, 1.25]], braces: [[1.07, Rm.x1 - 0.14, 0]] });
    fw({ axis: 'x', c: Rm.x0, dir: 1, a0: Rm.z0, a1: Rm.z1, posts: [Rm.z0 + 0.07, -0.8, 0.8, Rm.z1 - 0.07], rieg: [[-0.73, 0.73, 1.75]], braces: [[Rm.z0 + 0.14, -0.87, 1], [0.87, Rm.z1 - 0.14, 0]] });
    fw({ axis: 'x', c: Rm.x1, dir: -1, a0: Rm.z0, a1: Rm.z1, posts: [Rm.z0 + 0.07, -2.0, -0.7, 0.7, 2.0, Rm.z1 - 0.07], rieg: WINS.map(([a, b]) => [a, b, 0.72]), braces: [] });
    // Deckenbalken quer (entlang z), je eigene Höhe
    for (let k = 0; k < 5; k++) add(scene, boxB(0.16, 0.18, Rm.z1 - Rm.z0 - 0.002), beamM, [-2.0 + k * 1.0, FY + Rm.h - 0.18 - k * 0.0015, 0], 0, 1, { group: 'cbeam' + k, cast: false });
    // Fußleisten
    for (const [x, z, w, d, k] of [[0, Rm.z0 + 0.032 + 0.012, Rm.x1 - Rm.x0, 0.024, 'N'], [0, Rm.z1 - 0.044, Rm.x1 - Rm.x0, 0.024, 'S']]) add(scene, boxB(w, 0.11, d), mat('#7a5038'), [x, FY, z], 0, 1, { group: 'skirt' + k, cast: false });
    // Fenster: Rahmen mit Sprossen, Fensterbank, Glanz, Gardinen-Schals, Blumen
    const wf = mat('#ffffff');
    for (const [z0, z1] of WINS) { const zc = (z0 + z1) / 2, wz = z1 - z0, wh = WY[1] - WY[0];
      for (const [y, h] of [[WY[0], 0.06], [WY[1] - 0.06, 0.06], [WY[0] + wh * 0.5 - 0.025, 0.05]]) add(scene, boxB(0.07, h, wz), wf, [Rm.x1 + 0.13, y, zc], 0, 1, { group: 'winF' });
      for (const z of [z0 + 0.03, zc, z1 - 0.03]) add(scene, boxB(0.07, wh - 0.12, 0.05), wf, [Rm.x1 + 0.13, WY[0] + 0.06, z], 0, 1, { group: 'winF' });
      add(scene, boxB(0.34, 0.045, wz + 0.16), mat('#8a5a3c'), [Rm.x1 - 0.03, WY[0] - 0.045, zc], 0, 1, { group: 'winB' });
      const shineW = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide });
      for (const [o, ww] of [[0.15, 0.05], [0.24, 0.02], [0.7, 0.04]]) add(scene, new THREE.PlaneGeometry(ww, wh * 0.6), shineW, [Rm.x1 + 0.135, (WY[0] + WY[1]) / 2, z0 + o * wz], [0, PI / 2, 0.3], 1, { group: 'winS', cast: false, noPass: true });
      for (const z of [z0 - 0.13, z1 + 0.13]) { const cg = group(scene, [Rm.x1 - 0.1, FY + 2.3, z]); for (let k = 0; k < 3; k++) add(cg, new THREE.CylinderGeometry(0.045, 0.07, 2.2, 10).translate(0, -1.1, 0), mat('#d9e8d0'), [0, 0, (k - 1) * 0.06], 0, 1, { group: 'curtain' }); }
      add(scene, new THREE.CylinderGeometry(0.012, 0.012, wz + 0.5, 8), dark, [Rm.x1 - 0.1, FY + 2.33, zc], [PI / 2, 0, 0], 1, { group: 'rod' }); }
    // Blumentopf auf der mittleren Fensterbank
    { const x = Rm.x1 - 0.1, z = 0.0; add(scene, new THREE.CylinderGeometry(0.08, 0.06, 0.14, 14).translate(0, 0.07, 0), mat('#c9805a'), [x, WY[0], z], 0, 1, { group: 'wpot' }); for (let l = 0; l < 6; l++) add(scene, new THREE.SphereGeometry(0.045, 10, 8), mat(l % 2 ? '#e0574b' : '#5f9f55'), [x + Math.cos(l) * 0.04, WY[0] + 0.17 + (l % 3) * 0.03, z + Math.sin(l) * 0.04], 0, 1, { group: 'wfl' }); }
    // Tür (Südwand, Holz mit Kassetten)
    { add(scene, boxB(0.9, 2.05, 0.045), mat('#8a5a3c'), [-0.9, FY + 0.002, Rm.z1 - 0.035], 0, 1, { group: 'door' });
      for (const y of [0.3, 1.15]) add(scene, boxB(0.6, 0.6, 0.02), mat('#9a6a48'), [-0.9, FY + y, Rm.z1 - 0.067], 0, 1, { group: 'doorK' + y });
      add(scene, boxB(0.03, 0.14, 0.05), mat('#c9a64a'), [-0.55, FY + 1.0, Rm.z1 - 0.08], 0, 1, { group: 'knob' }); }
    // Kachelofen (Ecke Südwest): grüne Kacheln, Sockel, Abdeckung
    { const kt = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#5f9f7a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8e2d0'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); } g.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.fillRect(i * 32 + 6, j * 32 + 6, 10, 10); }, [3, 5]);
      const ox = Rm.x0 + 0.45, oz = Rm.z1 - 0.45;
      add(scene, boxB(0.8, 0.15, 0.8), mat('#d9cfbe'), [ox, FY + 0.002, oz], 0, 1, { group: 'ofenS' });
      add(scene, boxB(0.7, 1.55, 0.7), mat('#ffffff', { map: kt }), [ox, FY + 0.15, oz], 0, 1, { group: 'ofen' });
      add(scene, boxB(0.8, 0.08, 0.8), mat('#d9cfbe'), [ox, FY + 1.7, oz], 0, 1, { group: 'ofenT' });
      add(scene, boxB(0.24, 0.22, 0.02), mat('#3a3330'), [ox + 0.351, FY + 0.45, oz], [0, PI / 2, 0], 1, { group: 'ofenD' }); }
    // Sofa an der Westwand (rot), Kissen
    { const sx = Rm.x0 + 0.48, sz = 0.35, sm = mat('#c0584a'), sm2 = mat('#a84a3e');
      add(scene, boxB(0.85, 0.42, 1.9), sm, [sx, FY + 0.002, sz], 0, 1, { group: 'sofa' }); add(scene, boxB(0.24, 0.85, 1.9), sm2, [Rm.x0 + 0.17, FY + 0.002, sz], 0, 1, { group: 'sofa' });
      for (const s of [-1, 1]) add(scene, boxB(0.85, 0.6, 0.18), sm2, [sx, FY + 0.002, sz + s * 0.86], 0, 1, { group: 'sofa' });
      for (let k = 0; k < 2; k++) add(scene, boxB(0.6, 0.1, 0.76), sm, [sx + 0.08, FY + 0.422, sz - 0.39 + k * 0.78], 0, 1, { group: 'sofaC' + k });
      add(scene, boxB(0.14, 0.36, 0.36), mat('#f2c14e'), [Rm.x0 + 0.36, FY + 0.53, sz - 0.5], [0, 0, -0.25], 1, { group: 'pillow1' }); add(scene, boxB(0.14, 0.34, 0.34), mat('#7fb0e6'), [Rm.x0 + 0.36, FY + 0.53, sz + 0.48], [0, 0, -0.25], 1, { group: 'pillow2' }); }
    // Flickenteppich (Streifen) – hier entsteht der Auslauf
    O.rugTex = canvasTex(256, 256, (g, w, h) => { const cs = ['#e9a66a', '#7fb0e6', '#f2d24e', '#c9e0b0', '#e98fa0', '#f6ead6']; for (let i = 0; i < 16; i++) { g.fillStyle = cs[(i * 5) % 6]; g.fillRect(0, i * 16, w, 16); } g.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 16; i++) for (let j = 0; j < 32; j++) g.fillRect(j * 8 + (i % 2) * 4, i * 16 + 7, 3, 2); });
    add(scene, boxB(RUG.x1 - RUG.x0, 0.012, RUG.z1 - RUG.z0), [mat('#e6d3b0'), mat('#e6d3b0'), mat('#ffffff', { map: O.rugTex }), mat('#e6d3b0'), mat('#e6d3b0'), mat('#e6d3b0')], [(RUG.x0 + RUG.x1) / 2, FY + 0.002, (RUG.z0 + RUG.z1) / 2], 0, 1, { group: 'rug', cast: false });
    // Kommode (Südwand rechts) mit Lampe und Bild
    { const k = KOM; add(scene, boxB(1.1, 0.8, 0.45), mat('#a8743f'), [k.x, FY + 0.002, k.z], 0, 1, { group: 'kom' });
      for (let r = 0; r < 3; r++) { add(scene, boxB(1.0, 0.22, 0.02), mat('#b8844f'), [k.x, FY + 0.06 + r * 0.25, k.z - 0.232], 0, 1, { group: 'komD' + r }); add(scene, boxB(0.12, 0.03, 0.03), mat('#c9a64a'), [k.x, FY + 0.16 + r * 0.25, k.z - 0.25], 0, 1, { group: 'komK' }); }
      O.tlampM = new THREE.MeshLambertMaterial({ color: '#f6e9c8', emissive: '#ffd98a', emissiveIntensity: 0, side: THREE.DoubleSide });
      add(scene, new THREE.CylinderGeometry(0.06, 0.08, 0.3, 12).translate(0, 0.15, 0), mat('#e9e9ef'), [k.x - 0.3, FY + 0.802, k.z], 0, 1, { group: 'tlamp' });
      add(scene, new THREE.CylinderGeometry(0.12, 0.18, 0.2, 18, 1, true), O.tlampM, [k.x - 0.3, FY + 1.2, k.z], 0, 1, { group: 'tlampS' });
      for (let b = 0; b < 5; b++) add(scene, boxB(0.05, 0.24 + (b % 2) * 0.04, 0.18), mat(['#e0574b', '#3f78bd', '#f2c14e', '#7fbf7f', '#9b7fd0'][b]), [k.x + 0.15 + b * 0.055, FY + 0.802, k.z], 0, 1, { group: 'kbook' + b }); }
    // Regal an der Nordwand rechts mit Büchern, Krügen
    { const bx0 = 0.55, bx1 = 1.75, bz = Rm.z0 + 0.22; for (const x of [bx0 + 0.015, bx1 - 0.015]) add(scene, boxB(0.03, 1.9, 0.32), mat('#9a6a48'), [x, FY + 0.002, bz], 0, 1, { group: 'shelf' }); add(scene, boxB(bx1 - bx0, 0.03, 0.32), mat('#9a6a48'), [(bx0 + bx1) / 2, FY + 1.902, bz], 0, 1, { group: 'shelf' });
      add(scene, boxB(bx1 - bx0 - 0.06, 1.82, 0.02), mat('#7a5038'), [(bx0 + bx1) / 2, FY + 0.04, bz - 0.14], 0, 1, { group: 'shelfB', cast: false });
      const bc = ['#e0574b', '#3f78bd', '#f2c14e', '#7fbf7f', '#9b7fd0', '#e9a66a', '#5f6b7d'];
      for (let r = 0; r < 4; r++) { add(scene, boxB(bx1 - bx0 - 0.06, 0.025, 0.28), mat('#b8844f'), [(bx0 + bx1) / 2, FY + 0.05 + r * 0.45, bz - 0.01], 0, 1, { group: 'shelfR' + r });
        let x = bx0 + 0.07; for (let b = 0; x < bx1 - 0.12; b++) { const w = 0.04 + ((b * 7 + r) % 3) * 0.015, h = 0.24 + ((b * 5 + r * 3) % 4) * 0.035; add(scene, boxB(w - 0.004, h, 0.2), mat(bc[(b + r * 2) % 7]), [x + w / 2, FY + 0.076 + r * 0.45, bz + 0.02], 0, 1, { group: 'book' + ((b + r * 2) % 7) }); x += w; if (b % 5 === 4) x += 0.14; } } }
    // Stehlampe neben dem Sofa
    { const fl = group(scene, [Rm.x0 + 0.35, FY, -0.95]); add(fl, new THREE.CylinderGeometry(0.15, 0.17, 0.03, 18), dark, [0, 0.015, 0], 0, 1, { group: 'flamp' }); add(fl, new THREE.CylinderGeometry(0.015, 0.015, 1.5, 8).translate(0, 0.75, 0), dark, [0, 0.03, 0], 0, 1, { group: 'flamp' });
      O.flampM = new THREE.MeshLambertMaterial({ color: '#f6e9c8', emissive: '#ffd98a', emissiveIntensity: 0, side: THREE.DoubleSide }); add(fl, new THREE.CylinderGeometry(0.16, 0.24, 0.3, 20, 1, true), O.flampM, [0, 1.62, 0], 0, 1, { group: 'flampS' }); }
    const plant = (x, z, s, k) => { add(scene, new THREE.CylinderGeometry(0.16 * s, 0.12 * s, 0.32 * s, 16).translate(0, 0.16 * s, 0), mat(['#e9e9ef', '#c9805a'][k % 2]), [x, FY + 0.002, z], 0, 1, { group: 'pot' + k }); for (let l = 0; l < 6; l++) { const a = l * 1.05; add(scene, new THREE.SphereGeometry(0.16 * s, 10, 8), mat(['#5f9f55', '#6aa85e', '#4f8f4a'][l % 3]), [x + Math.cos(a) * 0.12 * s, FY + (0.45 + (l % 3) * 0.18) * s, z + Math.sin(a) * 0.12 * s], 0, [0.7, 1.4, 0.7], { group: 'leaf' + k }); } };
    plant(Rm.x1 - 0.35, -2.0, 1.2, 0); plant(Rm.x1 - 0.35, 2.0, 1.1, 1); plant(0.25, Rm.z0 + 0.3, 0.9, 3);
    const pic = (bg, fg) => canvasTex(160, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.35, h * 0.35); g.lineTo(w * 0.6, h * 0.7); g.lineTo(w * 0.8, h * 0.45); g.lineTo(w, h); g.fill(); g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(w * 0.75, h * 0.25, 12, 0, 7); g.fill(); });
    add(scene, box(0.02, 0.55, 0.75), new THREE.MeshLambertMaterial({ map: pic('#cfe6f2', '#7fbf7f') }), [Rm.x0 + 0.045, FY + 1.5, 0.35], 0, 1, { group: 'pic1', cast: false });
    add(scene, box(0.02, 0.61, 0.81), mat('#c9a64a'), [Rm.x0 + 0.036, FY + 1.5, 0.35], 0, 1, { group: 'pic1F', cast: false });
    add(scene, box(0.5, 0.4, 0.02), new THREE.MeshLambertMaterial({ map: pic('#f6e0c8', '#e9a66a') }), [1.5, FY + 1.7, Rm.z1 - 0.045], 0, 1, { group: 'pic2', cast: false });
    O.ceilLampM = new THREE.MeshLambertMaterial({ color: '#fff3c2', emissive: '#ffe2a0', emissiveIntensity: 0.15 });
    add(scene, new THREE.SphereGeometry(0.18, 18, 10, 0, PI * 2, 0, PI / 2), O.ceilLampM, [0.5, FY + Rm.h - 0.62, 0.2], [PI, 0, 0], 1, { group: 'clamp', cast: false });
    add(scene, new THREE.CylinderGeometry(0.008, 0.008, 0.45, 6), dark, [0.5, FY + Rm.h - 0.4, 0.2], 0, 1, { group: 'clampC' }); }

  // ================= Einzug: Transportbox auf dem Teppich =================
  { const B = BOX, Bx = group(scene, [B.x, RY, B.z], [0, 0.35, 0]); O.box = Bx;
    const pl = mat('#f2a65a'), pl2 = mat('#e08f44');
    add(Bx, boxB(B.d - 0.006, 0.015, B.w - 0.006), pl2, [0, 0.002, 0], 0, 1, { group: 'box' });   // Boden innen, nicht bündig mit den Wänden
    add(Bx, boxB(B.d, B.h, 0.012), pl, [0, 0.002, -B.w / 2 + 0.006], 0, 1, { group: 'box' }); add(Bx, boxB(B.d, B.h, 0.012), pl, [0, 0.002, B.w / 2 - 0.006], 0, 1, { group: 'box' });
    add(Bx, boxB(0.012, B.h, B.w - 0.024), pl, [-B.d / 2 + 0.006, 0.002, 0], 0, 1, { group: 'box' });
    add(Bx, boxB(B.d + 0.01, 0.02, B.w + 0.01), pl2, [0, B.h + 0.002, 0], 0, 1, { group: 'boxT' });
    add(Bx, new THREE.TorusGeometry(0.05, 0.008, 6, 14, PI), dark, [0, B.h + 0.022, 0], [0, PI / 2, 0], 1, { group: 'boxH' });
    for (let k = 0; k < 4; k++) add(Bx, box(0.004, 0.05, 0.1), dark, [0, B.h * 0.55, -B.w / 2 - 0.001 + (k > 1 ? B.w + 0.002 : 0)], [0, 0, 0], 1, { group: 'boxV', cast: false });
    O.boxDoor = group(Bx, [B.d / 2 + 0.002, 0.017, 0]); const dg = group(O.boxDoor, [0, 0, 0]);
    for (let k = 0; k < 6; k++) add(dg, boxB(0.006, B.h - 0.02, 0.006), dark, [0, 0, -B.w / 2 + 0.03 + k * (B.w - 0.06) / 5], 0, 1, { group: 'boxD' });
    for (const y of [0, B.h - 0.026]) add(dg, boxB(0.008, 0.008, B.w - 0.03), dark, [0, y, 0], 0, 1, { group: 'boxD' });
    O.boxDoorG = dg; }

  // ================= Gehege =================
  { const w = G.x1 - G.x0, d = G.z1 - G.z0, gx = (G.x0 + G.x1) / 2, gz = (G.z0 + G.z1) / 2;
    const woodT = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#e2c49a'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(150,110,60,0.22)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(0, i * 19 + 4); g.bezierCurveTo(W * 0.3, i * 19 + 10, W * 0.6, i * 19 - 4, W, i * 19 + 6); g.stroke(); } });
    const woodM = mat('#ffffff', { map: woodT }), woodD = mat('#c9a06e'), metal = mat('#4a5560');
    // Gestell mit Rollen + Bodenwanne (blau)
    O.frame = group(scene, [gx, FY, gz]);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { add(O.frame, boxB(0.025, G.leg + 0.02, 0.025), metal, [sx * (w / 2 - 0.02), 0.05, sz * (d / 2 - 0.02)], 0, 1, { group: 'frameL' }); add(O.frame, new THREE.CylinderGeometry(0.03, 0.03, 0.025, 14), dark, [sx * (w / 2 - 0.02), 0.032, sz * (d / 2 - 0.02)], [PI / 2, 0, 0], 1, { group: 'frameR' + sx + sz }); }
    for (const sz of [-1, 1]) add(O.frame, boxB(w - 0.02, 0.025, 0.025), metal, [0, G.leg - 0.005, sz * (d / 2 - 0.02)], 0, 1, { group: 'frameB' });
    const tubM = mat('#5fa0d6'), tubM2 = mat('#4f8fc4');
    O.tub = group(scene, [gx, TB - 0.012, gz]);
    add(O.tub, boxB(w, 0.012, d), tubM2, [0, 0, 0], 0, 1, { group: 'tub' });
    for (const s of [-1, 1]) { add(O.tub, boxB(w, G.tub, 0.012), tubM, [0, 0.012, s * (d / 2 - 0.006)], 0, 1, { group: 'tub' }); add(O.tub, boxB(0.012, G.tub, d - 0.024), tubM, [s * (w / 2 - 0.006), 0.012, 0], 0, 1, { group: 'tub' }); }
    for (const s of [-1, 1]) { add(O.tub, boxB(w + 0.008, 0.014, 0.024), tubM2, [0, G.tub + 0.012, s * (d / 2 - 0.008)], 0, 1, { group: 'tubRim', cast: false }); add(O.tub, boxB(0.024, 0.016, d - 0.04), tubM2, [s * (w / 2 - 0.008), G.tub + 0.012, 0], 0, 1, { group: 'tubRim', cast: false }); }
    // Einstreu in der Wanne (helle Späne)
    O.litter = add(scene, boxB(w - 0.026, 0.024, d - 0.026), mat('#ffffff', { map: canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#efe2c4'; g.fillRect(0, 0, W, H); const r = rng(5); for (let i = 0; i < 900; i++) { g.fillStyle = ['#e2d0a6', '#f8eed6', '#d8c290'][i % 3]; g.save(); g.translate(r() * W, r() * H); g.rotate(r() * 3); g.fillRect(-4, -1.5, 8, 3); g.restore(); } }, [2, 1]) }), [gx, TB + 0.001, gz], 0, 1, { group: 'litter', cast: false });
    // Gitterwände: 4 Seiten, Stäbe als Alpha-Textur, Rahmen-Pfosten
    const gt = canvasTex(256, 256, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = '#3f4a56'; g.lineWidth = 3; for (let x = 4; x <= W; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } g.lineWidth = 3; for (const y of [3, H / 2, H - 3]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } });
    const gridM = (rx, ry) => { const t = gt.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }); };
    const gy = TB + G.tub + 0.004, gh = G.top - G.tub - 0.004;
    O.grid = [];
    for (const [px, pz, rot, len, k] of [[gx, G.z1 - 0.004, 0, w, 0], [gx, G.z0 + 0.004, 0, w, 1], [G.x0 + 0.004, gz, PI / 2, d, 2], [G.x1 - 0.004, gz, PI / 2, d, 3]]) {
      const g = group(scene, [px, gy, pz], [0, rot, 0]);
      let geo;
      if (k === 0) { // Front mit Türloch
        const s = new THREE.Shape(); s.moveTo(-len / 2, 0); s.lineTo(len / 2, 0); s.lineTo(len / 2, gh); s.lineTo(-len / 2, gh); s.closePath();
        const hp = new THREE.Path(); const a = DOOR.x0 - gx, b = DOOR.x1 - gx, y0 = DOOR.y0 - gy, y1 = DOOR.y1 - gy; hp.moveTo(a, y0); hp.lineTo(a, y1); hp.lineTo(b, y1); hp.lineTo(b, y0); hp.closePath(); s.holes.push(hp);
        geo = new THREE.ShapeGeometry(s); const uv = geo.attributes.uv, pos = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + len / 2) / len, pos.getY(i) / gh);
      } else geo = new THREE.PlaneGeometry(len - 0.02, gh).translate(0, gh / 2, 0);
      add(g, geo, gridM(len / 0.25, gh / 0.4), [0, 0, 0], 0, 1, { group: 'grid' + k, cast: false, noPass: true });
      for (const sx of [-1, 1]) add(g, boxB(0.016, gh, 0.016), metal, [sx * (len / 2 - 0.008), 0, k === 0 ? 0.004 : 0], 0, 1, { group: 'gridP' + k, cast: false });
      add(g, boxB(len - 0.03, 0.016, 0.016), metal, [0, gh - 0.016, k === 0 ? 0.0045 : 0], 0, 1, { group: 'gridT' + k, cast: false });
      g.userData.k = k; O.grid.push(g); }
    // Tür (Rahmen + Stäbe), Scharnier unten, klappt nach vorne auf
    O.door = group(scene, [(DOOR.x0 + DOOR.x1) / 2, DOOR.y0, G.z1 + 0.006]);
    { const dw = DOOR.x1 - DOOR.x0, dh = DOOR.y1 - DOOR.y0; const dg = group(O.door); O.doorG = dg;
      for (const [x, y, ww, hh] of [[0, 0, dw, 0.012], [0, dh - 0.012, dw, 0.012], [-dw / 2 + 0.006, 0, 0.012, dh], [dw / 2 - 0.006, 0, 0.012, dh]]) add(dg, boxB(ww, hh, 0.012), metal, [x, y, 0], 0, 1, { group: 'door' });
      for (let k = 1; k < 7; k++) add(dg, boxB(0.004, dh - 0.02, 0.004), metal, [-dw / 2 + k * dw / 7, 0.01, 0], 0, 1, { group: 'doorB', cast: false });
      add(dg, boxB(0.03, 0.02, 0.02), mat('#c9a64a'), [0, dh - 0.03, 0.012], 0, 1, { group: 'doorK' }); }
    // Dachgitter
    O.roof = group(scene, [gx, TOP + 0.006, gz]);
    { const rt = canvasTex(256, 128, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = '#3f4a56'; g.lineWidth = 3; for (let x = 0; x <= W; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let yy = 0; yy <= H; yy += 32) { g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); } });
      add(O.roof, new THREE.PlaneGeometry(w - 0.03, d - 0.03).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: rt, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), [0, 0.004, 0], 0, 1, { group: 'roofG', cast: false, noPass: true });
      for (const [px, pz, sw, sd] of [[0, -d / 2 + 0.01, w, 0.02], [0, d / 2 - 0.01, w, 0.02], [-w / 2 + 0.01, 0, 0.02, d - 0.04], [w / 2 - 0.01, 0, 0.02, d - 0.04]]) add(O.roof, boxB(sw, 0.016, sd), metal, [px, 0, pz], 0, 1, { group: 'roofF' }); }
    // Etagen (Holz) + Rampen
    const shelf = (E, k) => { const g = group(scene, [(E.x0 + E.x1) / 2, E.y, (E.z0 + E.z1) / 2]); add(g, boxB(E.x1 - E.x0, 0.018, E.z1 - E.z0), woodM, [0, 0, 0], 0, 1, { group: 'eta' + k }); add(g, boxB(E.x1 - E.x0, 0.012, 0.012), woodD, [0, 0.018, (E.z1 - E.z0) / 2 - 0.006], 0, 1, { group: 'etaL' + k }); return g; };
    O.etas = [shelf(E1, 1), shelf(E2, 2), shelf(E3, 3)];
    const ramp = (x0, y0, x1, y1, z, k) => { const len = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); const g = group(scene, [x0, y0, z], [0, 0, a]);
      add(g, boxB(len, 0.012, 0.08).translate(len / 2, 0, 0), woodM, [0, 0, 0], 0, 1, { group: 'ramp' + k }); for (let i = 1; i < 6; i++) add(g, boxB(0.008, 0.008, 0.08), woodD, [i * len / 6, 0.012, 0], 0, 1, { group: 'rampS' + k, cast: false }); return g; };
    O.ramps = [ramp(-0.44, TF, -0.79, E1.y + 0.018, -2.19, 1), ramp(-1.1, E1.y + 0.018, -0.83, E2.y + 0.018, -2.19, 2)];
    // Hängematten (Stoff, durchhängend) + 4 Bänder, unter Etage 1 und 2
    const hamTex = (c1, c2) => canvasTex(128, 128, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); g.fillStyle = c2; for (let i = 0; i < 8; i += 2) g.fillRect(0, i * 16, W, 16); g.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.beginPath(); g.arc(i * 22 + 11, j * 22 + 11, 3, 0, 7); g.fill(); } });
    const hamGeo = (hw, hd, sag) => { const g = new THREE.PlaneGeometry(hw, hd, 12, 8).rotateX(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (hw / 2), v = p.getZ(i) / (hd / 2); p.setY(i, -sag * (1 - u * u) * (1 - 0.4 * v * v)); } g.computeVertexNormals(); return g; };
    O.hams = [[E1, '#e98fa0', '#f6c4cf', 0.32, 0.3], [E2, '#7fb0e6', '#c8def5', 0.3, 0.3]].map(([E, c1, c2, hw, hd], k) => {
      const cx = (E.x0 + E.x1) / 2, cz = -2.03, y = E.y - 0.03; const g = group(scene, [cx, y, cz]);
      const cloth = add(g, hamGeo(hw, hd, 0.08), new THREE.MeshLambertMaterial({ color: '#ffffff', map: hamTex(c1, c2), side: THREE.DoubleSide }), [0, -0.06, 0], 0, 1, { group: 'ham' + k });
      const straps = []; for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) straps.push(add(g, new THREE.CylinderGeometry(0.0025, 0.0025, 0.065, 5).translate(0, -0.0325, 0), mat(c1), [sx * hw / 2, 0, sz * hd / 2], 0, 1, { group: 'hamS' + k, cast: false }));
      g.userData = { cloth, straps, y }; return g; });
    // Kletterseil (Dach bis Boden), Knoten
    O.rope = group(scene, [ROPE.x, TOP - 0.004, ROPE.z]);
    { const L = TOP - TF - 0.01; add(O.rope, new THREE.CylinderGeometry(0.011, 0.011, L, 10).translate(0, -L / 2, 0), mat('#d9b97a'), [0, 0, 0], 0, 1, { group: 'rope' });
      for (let k = 0; k < 6; k++) add(O.rope, new THREE.SphereGeometry(0.022, 12, 8), mat('#c9a66a'), [0, -0.12 - k * (L - 0.15) / 5.5, 0], 0, [1, 0.8, 1], { group: 'ropeK' }); O.ropeL = L; }
    // Nage-Ecke: 2 Äste + 3 Holzklötze
    O.branches = [[GNAW.x - 0.06, GNAW.z - 0.08, 0.6, 0.34, 0.5], [GNAW.x + 0.1, GNAW.z + 0.02, -0.9, 0.3, 0.42]].map(([x, z, ry, len, lean], k) => { const g = group(scene, [x, TF, z], [0, ry, 0]);
      const bm = mat(['#8a6a4a', '#7a5a3c'][k]); const bg = new THREE.CylinderGeometry(0.011, 0.016, len, 8); bg.translate(0, len / 2, 0); const b = add(g, bg, bm, [0, 0, 0], [0, 0, lean], 1, { group: 'branch' + k });
      add(b, new THREE.CylinderGeometry(0.006, 0.008, len * 0.35, 6).translate(0, len * 0.175, 0), bm, [0, len * 0.55, 0], [0, 0, -0.7], 1, { group: 'branch' + k }); return g; });
    O.blocks = [[GNAW.x + 0.02, TF, GNAW.z + 0.12, 0.07, 0.2], [GNAW.x + 0.11, TF, GNAW.z + 0.1, 0.06, -0.3], [GNAW.x + 0.06, TF + 0.06, GNAW.z + 0.11, 0.055, 0.5]].map(([x, y, z, s, r], k) => add(scene, boxB(s, s * 0.85, s), mat(['#e2c49a', '#d9b585', '#ecd2a8'][k]), [x, y, z], [0, r, 0], 1, { group: 'wblock' + k }));
    // Buddelkiste: 4 Wände, Boden, Erde, Futterstücke
    O.digBox = group(scene, [(DIG.x0 + DIG.x1) / 2, TF, (DIG.z0 + DIG.z1) / 2]);
    { const dw = DIG.x1 - DIG.x0, dd = DIG.z1 - DIG.z0, dm = mat('#9a6a48'), dm2 = mat('#8a5a3c');
      O.digWalls = [];
      for (const [x, z, ww, ddp] of [[0, dd / 2 - 0.008, dw, 0.016], [0, -dd / 2 + 0.008, dw, 0.016], [-dw / 2 + 0.008, 0, 0.016, dd - 0.032], [dw / 2 - 0.008, 0, 0.016, dd - 0.032]]) O.digWalls.push(add(O.digBox, boxB(ww, DIG.h, ddp), O.digWalls.length < 2 ? dm : dm2, [x, 0.001, z], 0, 1, { group: 'digW' + O.digWalls.length }));
      const soilT = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#6a4a30'; g.fillRect(0, 0, W, H); const r = rng(8); for (let i = 0; i < 700; i++) { g.fillStyle = ['#5a3e28', '#7a5838', '#4f3522'][i % 3]; g.beginPath(); g.arc(r() * W, r() * H, 2 + r() * 4, 0, 7); g.fill(); } });
      O.soil = add(O.digBox, boxB(dw - 0.034, 1, dd - 0.034), [mat('#5a3e28'), mat('#5a3e28'), mat('#ffffff', { map: soilT }), mat('#5a3e28'), mat('#5a3e28'), mat('#5a3e28')], [0, 0.002, 0], 0, [1, 0.001, 1], { group: 'soil', cast: false });
      O.food = []; for (let k = 0; k < 7; k++) { const a = k * 2.3, r = 0.04 + (k % 3) * 0.04; O.food.push(add(O.digBox, new THREE.SphereGeometry(0.012, 10, 8), mat(['#f2c14e', '#e98f44', '#9fd07e', '#e0574b'][k % 4]), [Math.cos(a) * r, 0, Math.sin(a) * r * 0.7], 0, [1, 0.8, 1.3], { group: 'food' + (k % 4) })); }
      O.dirt = []; for (let k = 0; k < 10; k++) O.dirt.push(add(scene, new THREE.SphereGeometry(1, 6, 5), mat('#6a4a30'), [0, 0, 0], 0, 0.01, { group: 'dirt', cast: false })); }
    // Kuschelhaus auf Etage 3: Boden, 4 Wände (vorne großer runder Eingang), weiches Kissen-Dach
    O.house = group(scene, [HOUSE.x, E3.y + 0.018, HOUSE.z]);
    { const { w: hw, d: hd, h: hh } = HOUSE; const hm = mat('#ffffff', { map: woodT }), hm2 = mat('#c48a56');
      O.hFloor = add(O.house, boxB(hw, 0.012, hd), hm2, [0, 0.001, 0], 0, 1, { group: 'hFloor' });
      const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.lineTo(hw, 0); fs.lineTo(hw, hh); fs.lineTo(0, hh); fs.closePath(); const hp = new THREE.Path(); hp.absarc(hw / 2, 0.07, 0.064, 0, PI * 2, true); fs.holes.push(hp);
      const front = new THREE.ExtrudeGeometry(fs, { depth: 0.012, bevelEnabled: false, curveSegments: 20 }); front.translate(-hw / 2, 0.012, hd / 2 - 0.012);
      O.hWalls = [add(O.house, front, hm, [0, 0, 0], 0, 1, { group: 'hW' }), add(O.house, boxB(hw, hh, 0.012), hm, [0, 0.012, -hd / 2 + 0.006], 0, 1, { group: 'hW' }),
        add(O.house, boxB(0.012, hh, hd - 0.024), hm, [-hw / 2 + 0.006, 0.012, 0], 0, 1, { group: 'hW' }), add(O.house, boxB(0.012, hh, hd - 0.024), hm, [hw / 2 - 0.006, 0.012, 0], 0, 1, { group: 'hW' })];
      O.hRoof = group(O.house, [0, 0.012 + hh, 0]);
      add(O.hRoof, new THREE.SphereGeometry(1, 24, 12, 0, PI * 2, 0, PI / 2), mat('#ffffff', { map: canvasTex(128, 128, (g, W, H) => { g.fillStyle = '#9b7fd0'; g.fillRect(0, 0, W, H); g.fillStyle = '#b9a2e6'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 16, W, 7); }) }), [0, -0.004, 0], 0, [hw / 2 + 0.02, 0.085, hd / 2 + 0.02], { group: 'hRoof' });
      add(O.house, boxB(hw - 0.03, 0.02, hd - 0.03), mat('#f6ead6'), [0, 0.013, 0], 0, 1, { group: 'hBed', cast: false }); }
    // Auslauf auf dem Teppich: Rampe (von der Tür), Brücke, Röhre, Tunnel
    { const rz0 = G.z1 + 0.012, rlen = Math.hypot(0.5, DOOR.y0 - RY), ra = Math.atan2(DOOR.y0 - RY, 0.5);
      O.rampe = group(scene, [RAMPE.x, DOOR.y0 - 0.004, rz0], [0, 0, 0]); const rg = group(O.rampe, [0, 0, 0], [ra, 0, 0]); O.rampeG = rg;
      add(rg, boxB(0.12, 0.014, rlen).translate(0, 0, rlen / 2), woodM, [0, 0, 0], 0, 1, { group: 'rampe' }); for (let i = 1; i < 9; i++) add(rg, boxB(0.12, 0.01, 0.01), woodD, [0, 0.014, i * rlen / 9], 0, 1, { group: 'rampeS', cast: false });
      for (const s of [-1, 1]) add(rg, boxB(0.01, 0.03, rlen), woodD, [s * 0.065, 0, rlen / 2], 0, 1, { group: 'rampeR' }); O.rampeLen = rlen; O.rampeAng = ra; }
    O.bridge = group(scene, [BRIDGE.x, RY, BRIDGE.z], [0, PI / 2, 0]);
    { const L = BRIDGE.len, n = 9; O.bridgeSlats = []; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = -L / 2 + u * L, y = Math.sin(u * PI) * 0.12; O.bridgeSlats.push(add(O.bridge, boxB(0.06, 0.014, 0.13), mat(['#d9b585', '#c9a06e'][i % 2]), [x, y + 0.02, 0], [0, 0, -Math.cos(u * PI) * 0.6], 1, { group: 'bridge' })); }
      O.bridgeFeet = [-1, 1].map(s => add(O.bridge, boxB(0.03, 0.025, 0.15), woodD, [s * (L / 2 - 0.02), 0.001, 0], 0, 1, { group: 'bridgeF' }));
      // Seitenholme (Bogen) + Pfosten, damit es klar eine Brücke ist
      for (const sz of [-1, 1]) { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(new THREE.Vector3(-L / 2 + u * L, Math.sin(u * PI) * 0.12 + 0.075, sz * 0.072)); }
        O.bridgeFeet.push(add(O.bridge, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.008, 6), woodD, [0, 0, 0], 0, 1, { group: 'bridgeR' }));
        for (let i = 1; i < 6; i++) { const u = i / 6; O.bridgeFeet.push(add(O.bridge, boxB(0.01, 0.05, 0.01), woodD, [-L / 2 + u * L, Math.sin(u * PI) * 0.12 + 0.028, sz * 0.072], 0, 1, { group: 'bridgeR' })); } } }
    O.tube = group(scene, [TUBE.x, RY + 0.06, TUBE.z], [0, -0.5, 0]);
    { const tg = new THREE.CylinderGeometry(0.06, 0.06, TUBE.len, 28, 1, true); tg.rotateZ(PI / 2); add(O.tube, tg, mat('#7fd0a0', { side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'tube' });
      for (const s of [-1, 1]) add(O.tube, new THREE.TorusGeometry(0.06, 0.008, 8, 28), mat('#5fb080'), [s * TUBE.len / 2, 0, 0], [0, PI / 2, 0], 1, { group: 'tubeR' }); }
    O.tunnel = group(scene, [TUNNEL.x, RY, TUNNEL.z], [0, 0.25, 0]);
    { const tg = new THREE.CylinderGeometry(0.075, 0.075, TUNNEL.len, 28, 6, true, 0, PI); tg.rotateZ(PI / 2); add(O.tunnel, tg, mat('#ffffff', { side: THREE.DoubleSide, map: canvasTex(128, 64, (g, W, H) => { g.fillStyle = '#f2a65a'; g.fillRect(0, 0, W, H); g.fillStyle = '#e08f44'; for (let i = 0; i < 8; i++) g.fillRect(i * 16, 0, 6, H); }) }), [0, 0.002, 0], 0, 1, { group: 'tunnel' }); }
  }

  // ================= Licht =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#e8dccb', 0.14 * PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * PI);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(2048, 2048);
  O.sun.shadow.radius = 12; O.sun.shadow.blurSamples = 12; O.sun.shadow.bias = -0.0006;
  scene.add(O.sun, O.sun.target);
  // Nachmittagssonne durchs Fenster: Lichtflecken auf den Dielen (flache Decals 5 mm über dem Boden)
  O.sunPatchM = new THREE.MeshBasicMaterial({ color: '#fff1c8', transparent: true, opacity: 0.3, depthWrite: false });
  for (const [z0, z1] of WINS) add(scene, new THREE.PlaneGeometry(1.0, (z1 - z0) * 0.92).rotateX(-PI / 2), O.sunPatchM, [ROOM.x1 - 0.75, FY + 0.005, (z0 + z1) / 2 - 0.2], [0, 0.15, 0], 1, { group: 'sunP', cast: false, noPass: true });
  O.lampM = new THREE.MeshLambertMaterial({ color: '#fff3c2', emissive: '#ffd98a', emissiveIntensity: 0 });
  O.lampHeads.forEach(p => addS(statics, new THREE.SphereGeometry(0.22, 12, 8), O.lampM, p, 0, 1, 'lampH', NC));
  mergeStatics(statics);
  O.rat = makeRatHQ('a'); scene.add(O.rat);
  O.rat2 = makeRatHQ('b'); scene.add(O.rat2);
  return O;
}

// ---------------- Ratte (Haupttier, +z = vorne, Körper ~0,2 m + Schwanz ~0,19 m) ----------------
// a = Agouti (graubraun, heller Bauch), b = „Husky“-Weiß mit grauer Kappe
export function makeRatHQ(kind = 'a') {
  const Gp = { group: 'rat' + kind };
  const A = kind === 'a';
  const ft = furTex(A ? '#a08a74' : '#f3f1ee', A ? '#857160' : '#e2ded8', A ? '#b9a28a' : '#ffffff', A ? 7 : 11);
  const hoodT = A ? ft : furTex('#8f8c94', '#7a7780', '#a6a3aa', 13);
  const fur = new THREE.MeshLambertMaterial({ color: '#ffffff', map: ft }), hood = new THREE.MeshLambertMaterial({ color: '#ffffff', map: hoodT });
  const belly = mat(A ? '#efe6da' : '#ffffff'), pink = mat('#f4b2bd'), pinkD = mat('#e597a6'), eyeM = mat('#15121a'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), teeth = mat('#f2b45a');
  const root = new THREE.Group();
  const body = group(root, [0, 0.05, 0]);
  add(body, new THREE.SphereGeometry(1, 28, 18), fur, [0, 0, -0.02], 0, [0.052, 0.046, 0.095], Gp);
  add(body, new THREE.SphereGeometry(1, 22, 14), A ? fur : hood, [0, 0.012, -0.005], 0, [0.04, 0.036, 0.07], Gp);   // Rückenstreifen/Kappe
  add(body, new THREE.SphereGeometry(1, 18, 12), belly, [0, -0.016, 0.0], 0, [0.04, 0.03, 0.075], Gp);
  const neck = group(body, [0, 0.02, 0.07]); const head = group(neck, [0, 0, 0]);
  add(head, new THREE.SphereGeometry(1, 22, 16), hood, [0, 0.004, 0.018], 0, [0.033, 0.029, 0.04], Gp);
  add(head, new THREE.SphereGeometry(1, 18, 12), hood, [0, -0.004, 0.05], 0, [0.02, 0.017, 0.03], Gp);          // Schnauze
  add(head, new THREE.SphereGeometry(1, 12, 10), belly, [0, -0.013, 0.05], 0, [0.014, 0.007, 0.022], Gp);
  const nose = add(head, new THREE.SphereGeometry(0.0058, 12, 10), mat('#ff8fae'), [0, -0.0015, 0.0795], 0, 1, Gp);
  const jaw = group(head, [0, -0.013, 0.069]);
  for (const sx of [-1, 1]) add(jaw, boxB(0.0026, 0.007, 0.002), teeth, [sx * 0.0015, -0.006, 0.002], 0, 1, { group: 'ratT', cast: false, noPass: true });
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.0195, 0.012, 0.04]);
    add(e, new THREE.SphereGeometry(0.0068, 14, 10), eyeM, [0, 0, 0], 0, 1, Gp); add(e, new THREE.SphereGeometry(0.0022, 8, 6), white, [sx * 0.0015, 0.0028, 0.0045], 0, 1, { ...Gp, cast: false });
    const lid = add(e, new THREE.SphereGeometry(0.0073, 14, 10, 0, PI * 2, 0, PI / 2), hood, [0, 0, 0], 0, 1, Gp); lid.visible = false; return { e, lid }; });
  const ears = [-1, 1].map(sx => { const e = group(head, [sx * 0.024, 0.028, 0.01], [0, 0, -sx * 0.35]);
    add(e, new THREE.SphereGeometry(1, 16, 12), pinkD, [0, 0.014, 0], 0, [0.018, 0.019, 0.0045], Gp); add(e, new THREE.SphereGeometry(1, 14, 10), pink, [0, 0.014, 0.0025], 0, [0.0135, 0.0145, 0.0025], Gp); return e; });
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) { const wg = new THREE.CylinderGeometry(0.0005, 0.0005, 0.05, 4); wg.rotateZ(PI / 2); wg.translate(sx * 0.025, 0, 0);
    add(head, wg, mat(A ? '#3a3330' : '#f8f8f8'), [sx * 0.008, -0.006 + k * 0.0035, 0.07], [0, sx * -0.3, (k - 1.5) * 0.16 * sx], 1, { group: 'ratW', cast: false, noPass: true }); }
  const fronts = [-1, 1].map(sx => { const pw = group(body, [sx * 0.022, -0.022, 0.06]);
    add(pw, new THREE.SphereGeometry(1, 10, 8), fur, [0, -0.008, 0], 0, [0.008, 0.016, 0.008], Gp);
    const hand = group(pw, [0, -0.024, 0.003]); add(hand, new THREE.SphereGeometry(1, 8, 6), pink, [0, 0, 0.003], 0, [0.0055, 0.0025, 0.007], Gp);
    for (let f = -1; f <= 1; f++) add(hand, new THREE.SphereGeometry(1, 6, 5), pink, [f * 0.0028, 0, 0.009], 0, [0.0015, 0.0013, 0.0035], Gp);
    pw.userData = { sx, hand }; return pw; });
  const hinds = [-1, 1].map(sx => { const lg = group(body, [sx * 0.034, -0.012, -0.06]);
    add(lg, new THREE.SphereGeometry(1, 12, 10), fur, [0, -0.006, 0], 0, [0.018, 0.024, 0.03], Gp);
    const foot = group(lg, [0, -0.034, 0.006]); add(foot, new THREE.SphereGeometry(1, 10, 8), pink, [0, 0.002, 0.012], 0, [0.008, 0.0035, 0.02], Gp);
    lg.userData = { sx, foot }; return lg; });
  const tail = []; let tp = group(body, [0, -0.02, -0.11]);
  for (let i = 0; i < 12; i++) { const r = 0.0062 * (1 - i / 14); const s = group(tp, [0, 0, i ? -0.016 : 0]); const cg = new THREE.CylinderGeometry(r * 0.92, r, 0.018, 8); cg.rotateX(PI / 2); cg.translate(0, 0, -0.008);
    add(s, cg, pinkD, [0, 0, 0], 0, 1, Gp); tail.push(s); tp = s; }
  root.userData = { body, neck, head, nose, jaw, eyes, ears, fronts, hinds, tail };
  return root;
}
// p: { x, y, z, rot, show, tf, walk, run, rear, dig, sniff, look, lookUp, chew, sad, sleep, curl, groom, climb, lie, headX, pitch, roll, seed }
export function poseRat(S, p) {
  const u = S.userData, tf = p.tf || 0;
  S.visible = p.show !== 0; if (!S.visible) return;
  S.position.set(p.x, p.y || 0, p.z); S.rotation.set(0, p.rot || 0, 0);
  const climb = p.climb || 0; S.rotateX(-(p.pitch || 0) - climb * 1.35);
  const walk = p.walk || 0, run = p.run || 0, rear = p.rear || 0, dig = p.dig || 0, curl = p.curl || 0, lie = p.lie || 0;
  const gait = tf * (run > 0.5 ? 20 : 10), hop = Math.abs(Math.sin(gait)) * (walk * 0.008 + run * 0.012 + climb * 0.004);
  S.rotateZ(p.roll || 0);
  u.body.position.y = 0.05 + rear * 0.034 + hop - (p.sad || 0) * 0.004 - curl * 0.012 - lie * 0.008;
  u.body.rotation.set(-rear * 0.62 + dig * 0.25 + Math.sin(gait) * 0.07 * (walk + run + climb), curl * 0.5, 0);
  const breath = 1 + 0.025 * Math.sin(tf * (p.sleep ? 2.2 : 4.5));
  u.body.scale.set(breath, breath, 1 - curl * 0.12);
  u.neck.rotation.set((p.headX || 0) + rear * 0.52 - dig * 0.3 - (p.lookUp || 0) + (p.sad || 0) * 0.35 + (p.chew || 0) * 0.12 + curl * 0.5 + lie * 0.2, (p.look || 0) + Math.sin(tf * 1.3 + (p.seed || 0)) * 0.08 * (1 - walk - run) + curl * 0.6, p.headZ || 0);
  u.nose.scale.setScalar(1 + 0.22 * Math.max(0, Math.sin(tf * 21 + (p.seed || 0))) * (p.sniff ?? 1) * (1 - (p.sleep || 0)));
  u.jaw.position.y = -0.013 - (p.chew || 0) * Math.max(0, Math.sin(tf * 17)) * 0.0035;
  u.ears.forEach((e, k) => { e.rotation.x = Math.max(0, Math.sin(tf * 2.6 + k * 1.9 + (p.seed || 0))) ** 8 * 0.4 + (p.sad || 0) * 0.8; e.rotation.z = -(k ? 1 : -1) * (0.35 + (p.sad || 0) * 0.5 + curl * 0.3); });
  u.fronts.forEach(pw => { const { sx } = pw.userData;
    const sw = Math.sin(gait + (sx > 0 ? 0 : PI)) * (walk * 0.6 + run * 0.9 + climb * 0.8) + dig * Math.sin(tf * 22 + (sx > 0 ? 0 : PI)) * 0.9 + (p.groom || 0) * (0.9 + Math.sin(tf * 13 + sx) * 0.3);
    pw.rotation.set(-sw * 0.7 - rear * 0.9 - (p.chew || 0) * 0.5 * rear - climb * 0.6 + curl * 0.6, 0, 0); pw.position.y = -0.022 + rear * 0.012; });
  u.hinds.forEach(lg => { lg.rotation.set(Math.sin(gait + PI / 2 + (lg.userData.sx > 0 ? 0 : PI)) * (walk * 0.5 + run * 0.9 + climb * 0.6) + rear * 0.6 - dig * 0.2 + curl * 0.5, 0, 0); });
  u.tail.forEach((s, i) => { s.rotation.y = Math.sin(tf * 1.5 - i * 0.5 + (p.seed || 0)) * 0.1 * (1 - curl) + Math.sin(gait - i * 0.6) * 0.07 * (walk + run) + curl * 0.38 * (i < 10 ? 1 : 0.5);
    s.rotation.x = i < 2 ? 0.28 - rear * 0.35 - lie * 0.2 : (i < 6 ? -0.03 : -0.02) + climb * 0.04 + lie * 0.06; });
  const shut = Math.max(p.sleep || 0, Math.sin(tf * 1.05 + (p.seed || 0)) > 0.985 ? 1 : 0);
  u.eyes.forEach(({ lid }) => { lid.visible = shut > 0.05; lid.rotation.x = -PI / 2 + shut * PI / 2 * 0.98; });
}
function mergeStatics(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map(); const toRemove = [];
  root.traverse(o => {
    if (!o.isMesh || !o.userData.merge) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    let g = o.geometry.clone().applyMatrix4(o.matrixWorld);
    g = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (Array.isArray(o.material)) {
      o.geometry.groups.forEach(gr => {
        const part = new THREE.BufferGeometry();
        for (const k of ['position', 'normal', 'uv']) { const a = g.attributes[k]; if (!a) continue; part.setAttribute(k, new THREE.BufferAttribute(a.array.slice(gr.start * a.itemSize, (gr.start + gr.count) * a.itemSize), a.itemSize)); }
        const key = mats[gr.materialIndex].uuid + '|' + o.userData.merge;
        if (!buckets.has(key)) buckets.set(key, { m: mats[gr.materialIndex], gs: [], k: o.userData.merge, cast: o.castShadow });
        buckets.get(key).gs.push(part);
      });
    } else {
      const key = o.material.uuid + '|' + o.userData.merge;
      if (!buckets.has(key)) buckets.set(key, { m: o.material, gs: [], k: o.userData.merge, cast: o.castShadow });
      buckets.get(key).gs.push(g);
    }
    toRemove.push(o);
  });
  toRemove.forEach(o => o.parent.remove(o));
  for (const { m, gs, k, cast } of buckets.values()) {
    const merged = mergeGeometries(gs.map(g => { if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }), false);
    const mesh = new THREE.Mesh(merged, m); mesh.castShadow = cast; mesh.receiveShadow = true; mesh.userData.lineGroup = 'm_' + k;
    root.add(mesh);
  }
}
