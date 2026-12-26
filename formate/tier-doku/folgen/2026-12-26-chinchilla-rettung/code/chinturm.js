// Tier-Doku Rettungs-Reihe #8 – Chinchilla: Kletterturm in der linken hinteren Ecke, direkt hinter dem Axolotl-Aquarium (kühlste Ecke).
// Raum-Koordinaten. Vorderseite = x1 (zeigt zur Raummitte, +x), Rückwand an der linken Zimmerwand (x0), lange Achse entlang z.
// Holzsockel mit Einstreu, 4 Holzpfosten, Gitter als echte Stäbe (Geometrie), Rückwand aus Holz, Gitterdach,
// 4 versetzte Etagen-Bretter, Granitplatte unten (Kühlecke), Glashaus mit Sandbad unten, Baumhaus oben mit zwei Ausgängen.
// Ab Folge 9 ist alles fertig da (alle Bau-Werte = 1, CT_FERTIG).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;

export const CT = { x0: -2.95, x1: -2.17, z0: -1.92, z1: -1.0, base: 0.1, top: 1.75, p: 0.045 };
CT.cx = (CT.x0 + CT.x1) / 2; CT.cz = (CT.z0 + CT.z1) / 2; CT.fy = CT.base + 0.018;   // Oberkante Einstreu
// Etagen-Bretter: Höhe (Oberkante), z-Bereich; volle Tiefe in x (innen)
export const SHELVES = [
  { y: 0.44, z0: CT.z0 + 0.03, z1: CT.z0 + 0.42 },
  { y: 0.8, z0: CT.z1 - 0.42, z1: CT.z1 - 0.03 },
  { y: 1.13, z0: CT.z0 + 0.03, z1: CT.z0 + 0.4 },
  { y: 1.42, z0: CT.z1 - 0.46, z1: CT.z1 - 0.03 },
];
export const GRAN = { x: -2.62, z: -1.755, w: 0.32, d: 0.22, t: 0.03 };           // Granitplatte (unten, unter Brett 1)
export const SANDH = { x: -2.68, z: -1.2, w: 0.42, d: 0.3, h: 0.36 };          // Glashaus mit Sandbad (unten, unter Brett 2)
SANDH.y = CT.fy + 0.004; SANDH.sand = 0.05;
export const TREE = { x: -2.62, z: -1.255, w: 0.4, d: 0.3, h: 0.27 };            // Baumhaus auf Brett 4
TREE.y = SHELVES[3].y + 0.004;
export const CT_FERTIG = { ghost: 0, base: 1, posts: [1, 1, 1, 1], back: 1, grids: [1, 1, 1], roof: 1, door: 1, shelves: [1, 1, 1, 1], gran: 1, sandHouse: [1, 1, 1], sand: 1, dustT: -1, tree: { floor: 1, walls: [1, 1, 1, 1], roof: 1 }, therm: 0 };
export const inCT = p => p[0] > CT.x0 + 0.02 && p[0] < CT.x1 - 0.02 && p[2] > CT.z0 + 0.02 && p[2] < CT.z1 - 0.02 && p[1] > CT.base && p[1] < CT.top;

const woodTex = (c1 = '#e3c08e', seed = 3, rep = null) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); const r = rng(seed);
  g.strokeStyle = 'rgba(150,100,55,0.2)'; g.lineWidth = 1.5; for (let i = 0; i < 34; i++) { const y = r() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 5, W * 0.7, y - 5, W, y + 2); g.stroke(); }
  for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(120,80,40,0.25)'; g.beginPath(); g.ellipse(r() * W, r() * H, 6, 3, 0, 0, 7); g.fill(); } }, rep);
const granTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#9aa0a8'; g.fillRect(0, 0, W, H); const r = rng(23);
  for (let i = 0; i < 2600; i++) { g.fillStyle = ['#5e646c', '#c9ccd2', '#7a7f87', '#e8e9ec', '#3f444b', '#b0a49a'][i % 6]; g.beginPath(); g.arc(r() * W, r() * H, 0.8 + r() * 2.2, 0, 7); g.fill(); } });
const sandTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#efdcb4'; g.fillRect(0, 0, W, H); const r = rng(31);
  for (let i = 0; i < 1800; i++) { g.fillStyle = ['#e2caa0', '#f8ecd2', '#d8bd90', '#fff6e2'][i % 4]; g.fillRect(r() * W, r() * H, 1.5 + r() * 2, 1.5 + r() * 2); } });
const beddingTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#e8d2a4'; g.fillRect(0, 0, W, H); const r = rng(17);
  for (let i = 0; i < 1400; i++) { g.strokeStyle = ['#d6bc88', '#f4e6c6', '#c9ab78', '#fbf0d8'][i % 4]; g.lineWidth = 1.5 + r() * 2; const x = r() * W, y = r() * H, a = r() * PI, l = 5 + r() * 10; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }, [2, 3]);

// Gitter-Paneel als echte Stäbe: Breite w (lokale x), Höhe h, senkrechte Stäbe alle sp, waagrechte Streben alle hs
function gridGeo(w, h, sp = 0.032, hs = 0.25, r = 0.0032) {
  const gs = [];
  const n = Math.round(w / sp);
  for (let i = 1; i < n; i++) gs.push(new THREE.CylinderGeometry(r, r, h, 5).translate(-w / 2 + i * w / n, h / 2, 0).toNonIndexed());
  for (let y = hs; y < h - 0.05; y += hs) gs.push(new THREE.BoxGeometry(w, 0.009, 0.009).translate(0, y, 0).toNonIndexed());
  return mergeGeometries(gs);
}

export function buildChinTurm(R, O) {
  const { x0, x1, z0, z1, base, top, p, cx, cz } = CT, w = x1 - x0, d = z1 - z0, H = top - base;
  const D = O.ct = {};
  const woodM = mat('#ffffff', { map: woodTex('#e2bf8a', 3) }), woodD = mat('#ffffff', { map: woodTex('#c99a62', 9) }), metalD = mat('#3c424c'), postM = mat('#ffffff', { map: woodTex('#d6ad74', 5) });
  // --- Sockel (Holzkasten mit Einstreu-Wanne) ---
  D.base = group(R, [cx, 0, cz]);
  add(D.base, boxB(w + 0.02, base, d + 0.02), woodD, [0, 0.002, 0], 0, 1, { group: 'ctBase' });
  add(D.base, boxB(w - 0.02, 0.018, d - 0.02), mat('#ffffff', { map: beddingTex() }), [0, base, 0], 0, 1, { group: 'ctBed', cast: false });
  add(D.base, boxB(0.012, base * 0.6, d * 0.7), woodM, [w / 2 + 0.016, base * 0.2, 0], 0, 1, { group: 'ctDrawer' });            // Schublade vorne
  add(D.base, boxB(0.016, 0.016, 0.12), mat('#c9a64a'), [w / 2 + 0.026, base * 0.48, 0], 0, 1, { group: 'ctDrawerG' });
  // --- Pfosten ---
  D.posts = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z], k) => add(R, boxB(p, H + 0.03, p), postM, [x + (x < cx ? p / 2 : -p / 2), base, z + (z < cz ? p / 2 : -p / 2)], 0, 1, { group: 'ctPost' + k }));
  // --- Rückwand (Holz, an der Zimmerwand) ---
  D.back = add(R, boxB(0.016, H, d - 2 * p), woodM, [x0 + 0.01, base, cz], 0, 1, { group: 'ctBack' });
  // --- Gitter: vorne (x1), Seite z0, Seite z1 ---
  const gF = gridGeo(d - 2 * p, H), gS = gridGeo(w - 2 * p, H);
  D.grids = [
    add(R, gF, metalD, [x1 - p / 2, base, cz], [0, PI / 2, 0], 1, { group: 'ctGridF', cast: false }),
    add(R, gS, metalD, [cx, base, z0 + p / 2], 0, 1, { group: 'ctGridA', cast: false }),
    add(R, gS, metalD, [cx, base, z1 - p / 2], 0, 1, { group: 'ctGridB', cast: false }),
  ];
  // Tür vorne (Rahmen + Riegel), dreht sich beim Bau zu
  D.door = group(R, [x1 + 0.004, base + 0.5, z0 + p + 0.02]);
  { const dw = 0.36, dh = 0.5; for (const [px, py, sw, sh] of [[dw / 2, 0, dw, 0.02], [dw / 2, dh, dw, 0.02], [0, dh / 2, 0.02, dh], [dw, dh / 2, 0.02, dh]]) add(D.door, new THREE.BoxGeometry(0.02, sh, sw === 0.02 ? 0.02 : sw), metalD, [0, py, px], 0, 1, { group: 'ctDoor' });
    add(D.door, boxB(0.03, 0.05, 0.022), mat('#d9b04a'), [0.012, dh * 0.5 - 0.025, dw - 0.005], 0, 1, { group: 'ctLatch' }); }
  // --- Gitterdach ---
  D.roof = group(R, [cx, top + 0.005, cz]);
  { const gs = []; for (let k = 1; k < 16; k++) gs.push(new THREE.CylinderGeometry(0.003, 0.003, w - 0.02, 5).rotateZ(PI / 2).translate(0, 0, -d / 2 + k * d / 16).toNonIndexed());
    add(D.roof, mergeGeometries(gs), metalD, [0, 0, 0], 0, 1, { group: 'ctRoofB', cast: false });
    add(D.roof, boxB(w + 0.02, 0.03, d + 0.02).translate(0, 0.003, 0), woodD, [0, 0, 0], 0, [1, 1, 1], { group: 'ctRoofF' });
    D.roof.children[1].geometry = (() => { const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.01, -d / 2 - 0.01); s.lineTo(w / 2 + 0.01, -d / 2 - 0.01); s.lineTo(w / 2 + 0.01, d / 2 + 0.01); s.lineTo(-w / 2 - 0.01, d / 2 + 0.01); s.closePath();
      const hp = new THREE.Path(); hp.moveTo(-w / 2 + 0.03, -d / 2 + 0.03); hp.lineTo(-w / 2 + 0.03, d / 2 - 0.03); hp.lineTo(w / 2 - 0.03, d / 2 - 0.03); hp.lineTo(w / 2 - 0.03, -d / 2 + 0.03); hp.closePath(); s.holes.push(hp);
      return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }).rotateX(PI / 2).translate(0, 0.032, 0); })(); }
  // --- Etagen-Bretter (mit kleiner Leiste vorne) ---
  D.shelves = SHELVES.map((s, k) => { const g = group(R, [cx, s.y, (s.z0 + s.z1) / 2]); const sw = w - 2 * p - 0.004, sd = s.z1 - s.z0;
    add(g, boxB(sw, 0.024, sd).translate(0, -0.024, 0), woodM, [0, 0, 0], 0, 1, { group: 'ctShelf' + k });
    add(g, boxB(0.024, 0.04, 0.024).translate(0, -0.064, 0), woodD, [sw / 2 - 0.03, 0, (k % 2 ? -1 : 1) * (sd / 2 - 0.02)], 0, 1, { group: 'ctShelfS' + k });
    g.userData.x0 = cx; return g; });
  // --- Granitplatte ---
  D.gran = group(R, [GRAN.x, CT.fy + 0.003, GRAN.z]);
  add(D.gran, boxB(GRAN.w, GRAN.t, GRAN.d), mat('#ffffff', { map: granTex() }), [0, 0, 0], 0, 1, { group: 'ctGran' });
  // --- Glashaus mit Sandbad: Holzboden-Schale, Glaswände (Seiten + Dach), runder Eingang vorne (+x) ---
  { const S = SANDH, gl = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }), fr = mat('#8fd0e6');
    D.sandHouse = [group(R, [S.x, S.y, S.z]), group(R, [S.x, S.y, S.z]), group(R, [S.x, S.y, S.z])];
    // 0: Schale (Boden + niedrige Wände)
    add(D.sandHouse[0], boxB(S.w, 0.012, S.d), woodD, [0, 0, 0], 0, 1, { group: 'shBase' });
    // 1: Glaswände + Kanten (Front mit rundem Loch)
    const front = (() => { const s = new THREE.Shape(); s.moveTo(-S.d / 2, 0); s.lineTo(S.d / 2, 0); s.lineTo(S.d / 2, S.h); s.lineTo(-S.d / 2, S.h); s.closePath(); const hp = new THREE.Path(); hp.absarc(0, 0.1, 0.075, 0, PI * 2, true); s.holes.push(hp); return new THREE.ShapeGeometry(s, 24).rotateY(PI / 2); })();
    const frontZ = (() => { const s = new THREE.Shape(); s.moveTo(-S.w / 2, 0); s.lineTo(S.w / 2, 0); s.lineTo(S.w / 2, S.h); s.lineTo(-S.w / 2, S.h); s.closePath(); const hp = new THREE.Path(); hp.absarc(0, 0.085, 0.068, 0, PI * 2, true); s.holes.push(hp); return new THREE.ShapeGeometry(s, 24); })();
    add(D.sandHouse[1], frontZ, gl, [0, 0.012, -S.d / 2], 0, 1, { group: 'shGlass', cast: false, noPass: true });
    add(D.sandHouse[1], new THREE.TorusGeometry(0.068, 0.006, 8, 32), fr, [0, 0.097, -S.d / 2], 0, 1, { group: 'shRing', cast: false });
    add(D.sandHouse[1], new THREE.PlaneGeometry(S.d, S.h).translate(0, S.h / 2, 0).rotateY(PI / 2), gl, [S.w / 2, 0.012, 0], 0, 1, { group: 'shGlass', cast: false, noPass: true });
    add(D.sandHouse[1], new THREE.PlaneGeometry(S.w, S.h).translate(0, S.h / 2, 0), gl, [0, 0.012, S.d / 2], 0, 1, { group: 'shGlass', cast: false, noPass: true });
    add(D.sandHouse[1], new THREE.PlaneGeometry(S.d, S.h).translate(0, S.h / 2, 0).rotateY(PI / 2), gl, [-S.w / 2, 0.012, 0], 0, 1, { group: 'shGlass', cast: false, noPass: true });
    for (const [px, pz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) add(D.sandHouse[1], boxB(0.01, S.h, 0.01), fr, [px * (S.w / 2 - 0.005), 0.012, pz * (S.d / 2 - 0.005)], 0, 1, { group: 'shEdge', cast: false });
    // 2: Glasdach (leicht gewölbt) mit Kante
    add(D.sandHouse[2], new THREE.PlaneGeometry(S.w, S.d).rotateX(-PI / 2), gl, [0, 0, 0], 0, 1, { group: 'shRoof', cast: false, noPass: true });
    for (const pz of [-1, 1]) add(D.sandHouse[2], boxB(S.w + 0.01, 0.01, 0.01), fr, [0, -0.005, pz * S.d / 2], 0, 1, { group: 'shRoofE', cast: false });
    for (const px of [-1, 1]) add(D.sandHouse[2], boxB(0.01, 0.01, S.d), fr, [px * S.w / 2, -0.005, 0], 0, 1, { group: 'shRoofE', cast: false });
    D.sandHouse[2].userData.y0 = S.y + 0.012 + S.h;
    // Sand (steigt beim Einfüllen)
    D.sand = add(R, boxB(S.w - 0.012, 1, S.d - 0.012), mat('#ffffff', { map: sandTex() }), [S.x, S.y + 0.012, S.z], 0, [1, 0.001, 1], { group: 'shSand', cast: false });
    // Staubwölkchen (im Glashaus)
    const dm = new THREE.MeshBasicMaterial({ color: '#f6e8c8', transparent: true, opacity: 0.5, depthWrite: false });
    const r = rng(9); D.dust = Array.from({ length: 22 }, () => { const m = add(R, new THREE.SphereGeometry(1, 8, 6), dm.clone(), [S.x, S.y, S.z], 0, 0.01, { group: 'shDust', cast: false, noPass: true }); m.userData = { a: r() * PI * 2, v: 0.4 + r() * 0.6, d: r(), h: r() }; m.visible = false; return m; });
  }
  // --- Baumhaus oben (Brett 4): Boden, 4 Wände (Ausgang vorne +x und Ausgang zur Mitte -z), Satteldach ---
  { const T = TREE, hw = T.w, hd = T.d, hh = T.h, tw = 0.014, bark = mat('#ffffff', { map: woodTex('#a8784a', 21) }), light = mat('#ffffff', { map: woodTex('#d8b07c', 22) });
    D.tree = { floor: group(R, [T.x, T.y, T.z]), walls: [], roof: group(R, [T.x, T.y + hh, T.z]) };
    add(D.tree.floor, boxB(hw, 0.014, hd), light, [0, 0, 0], 0, 1, { group: 'thFloor' });
    const wallHole = (W, Hh, hole) => { const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, Hh); s.lineTo(-W / 2, Hh); s.closePath();
      if (hole) { const hp = new THREE.Path(); hp.moveTo(hole[0] - 0.05, 0.016); hp.lineTo(hole[0] + 0.05, 0.016); hp.lineTo(hole[0] + 0.05, 0.09); hp.absarc(hole[0], 0.09, 0.05, 0, PI, false); hp.lineTo(hole[0] - 0.05, 0.016); s.holes.push(hp); }
      return new THREE.ExtrudeGeometry(s, { depth: tw, bevelEnabled: false, curveSegments: 16 }).translate(0, 0, -tw / 2); };
    // Wand 0: vorne (+x, Ausgang), 1: hinten (-x), 2: Seite -z (Ausgang zur Mitte), 3: Seite +z
    const W0 = group(R, [T.x + hw / 2 - tw / 2, T.y + 0.014, T.z], [0, PI / 2, 0]); add(W0, wallHole(hd - 0.002, hh - 0.014, [0.04]), bark, [0, 0, 0], 0, 1, { group: 'thW0' });
    const W1 = group(R, [T.x - hw / 2 + tw / 2, T.y + 0.014, T.z], [0, PI / 2, 0]); add(W1, wallHole(hd - 0.002, hh - 0.014, null), bark, [0, 0, 0], 0, 1, { group: 'thW1' });
    const W2 = group(R, [T.x, T.y + 0.014, T.z - hd / 2 + tw / 2]); add(W2, wallHole(hw - 2 * tw - 0.002, hh - 0.014, [0.06]), bark, [0, 0, 0], 0, 1, { group: 'thW2' });
    const W3 = group(R, [T.x, T.y + 0.014, T.z + hd / 2 - tw / 2]); add(W3, wallHole(hw - 2 * tw - 0.002, hh - 0.014, null), bark, [0, 0, 0], 0, 1, { group: 'thW3' });
    D.tree.walls = [W0, W1, W2, W3];
    // Dach: zwei schräge Platten (First entlang x)
    for (const s of [-1, 1]) add(D.tree.roof, boxB(hw + 0.05, 0.016, hd / 2 / Math.cos(0.42) + 0.03), light, [0, 0.0, s * hd / 4], [s * 0.42, 0, 0], 1, { group: 'thRoof' + s });
    D.tree.roof.children.forEach((m, k) => { const s = k ? 1 : -1; m.position.set(0, Math.tan(0.42) * hd / 4 - 0.004, s * (hd / 4 + 0.006)); m.rotation.set(s * 0.42, 0, 0); m.geometry.translate(0, -0.008, 0); });
    // Heu im Baumhaus
    add(D.tree.floor, new THREE.SphereGeometry(1, 14, 8, 0, PI * 2, 0, PI / 2), mat('#d9c46e'), [-0.06, 0.014, 0.03], 0, [0.12, 0.035, 0.09], { group: 'thHay', cast: false });
  }
  // --- Wand-Thermometer an der Vorderkante (Pfosten vorne, z0), zeigt erst 26 °C, dann 18 °C ---
  D.therm = group(R, [x1 + 0.03, 1.0, z0 + p + 0.06]);
  add(D.therm, boxB(0.012, 0.22, 0.05), mat('#f6f3ee'), [0, -0.11, 0], 0, 1, { group: 'thermB' });
  add(D.therm, new THREE.CylinderGeometry(0.006, 0.006, 0.16, 8), mat('#e9eef2'), [0.008, 0.0, 0], 0, 1, { group: 'thermT', cast: false });
  add(D.therm, new THREE.SphereGeometry(0.012, 10, 8), mat('#e64a3c'), [0.008, -0.085, 0], 0, 1, { group: 'thermBulb', cast: false });
  D.thermFill = add(D.therm, boxB(0.008, 1, 0.008), mat('#e64a3c'), [0.012, -0.085, 0], 0, [1, 0.1, 1], { group: 'thermF', cast: false });
  // --- Bauplan-Hologramm (zeigt vor dem Bau, wie hoch der Turm wird) ---
  D.ghost = group(R, [cx, base, cz]);
  D.ghostM = new THREE.MeshBasicMaterial({ color: '#8fd8ff', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  D.ghostL = new THREE.LineBasicMaterial({ color: '#4fb8f0', transparent: true, opacity: 0.9 });
  add(D.ghost, boxB(w, H, d), D.ghostM, [0, 0, 0], 0, 1, { group: 'ghost', cast: false, noPass: true });
  { const e = new THREE.LineSegments(new THREE.EdgesGeometry(boxB(w, H, d)), D.ghostL); D.ghost.add(e);
    for (const sy of SHELVES) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.001, sy.z1 - sy.z0)), D.ghostL); l.position.set(0, sy.y - base, (sy.z0 + sy.z1) / 2 - cz); D.ghost.add(l); } }
  return D;
}
