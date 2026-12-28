// Tier-Doku Rettungs-Reihe #10 – Igel: Igel-Gehege im Mittelgang (zwischen Schildkrötentisch hinten und Kaninchen-/Meerschweinchen-Gehege vorne),
// Raum-Koordinaten. Holzboden mit Einstreu, glatte weiße Wände (keiner klettert hoch), Tür mit Riegel vorne rechts,
// Wühlkiste voller Laub mit Mehlwürmern (Mitte), Igelhaus mit dicken Wänden + Gang als Eingang (links, weit weg vom Kanarienvogel-Gesang),
// Futterstelle + Wasser + Küchenwaage rechts. Ab Folge 11 ist alles fertig da (IG_FERTIG).
import * as THREE from 'three';
import { mat, add as add0, group, canvasTex, rng, smooth, easeOutBack, clamp01 } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;

export const IG = { x0: -1.6, x1: 0.52, z0: -0.64, z1: 0.12, yb: 0.012, fy: 0.06, wh: 0.4, t: 0.03 };
IG.cx = (IG.x0 + IG.x1) / 2; IG.cz = (IG.z0 + IG.z1) / 2;
export const IDOOR = { x0: 0.08, x1: 0.34 };                                                      // Tür in der Vorderwand (z1)
export const WK = { x0: -0.72, x1: -0.18, z0: -0.56, z1: 0.04, h: 0.12, fill: 0.095 };              // Wühlkiste
export const IH = { x0: -1.55, x1: -1.1, z0: -0.58, z1: -0.18, h: 0.25, t: 0.045 };                // Igelhaus (Außenmaß)
export const GANG = { x0: IH.x1, x1: IH.x1 + 0.2, zc: -0.37, w: 0.22, h: 0.19 };                   // Gang (Außenmaß), Öffnung nach +x
export const BOWL = { x: 0.0, z: -0.46 }, WATER = { x: 0.17, z: -0.52 }, SCALE = { x: 0.3, z: -0.3 };
export const IG_FERTIG = { floor: 1, walls: [1, 1, 1, 1], door: 1, latch: 1, wk: { base: 1, walls: [1, 1, 1, 1], leaves: 1, worms: 1 }, house: { floor: 1, walls: [1, 1, 1, 1], roof: 1, gang: [1, 1, 1], leaves: 1 } };
export const IG_LEER = { floor: 0, walls: [0, 0, 0, 0], door: 0, latch: 0, wk: { base: 0, walls: [0, 0, 0, 0], leaves: 0, worms: 0 }, house: { floor: 0, walls: [0, 0, 0, 0], roof: 0, gang: [0, 0, 0], leaves: 0 } };
export const inIG = p => p[0] > IG.x0 + IG.t && p[0] < IG.x1 - IG.t && p[2] > IG.z0 + IG.t && p[2] < IG.z1 - IG.t;

const woodTex = (c1 = '#ead0a4', seed = 3) => canvasTex(512, 256, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); const r = rng(seed);
  g.strokeStyle = 'rgba(150,100,55,0.2)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const y = r() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 6, W * 0.7, y - 6, W, y + 2); g.stroke(); } });
const beddingTex = () => canvasTex(1024, 512, (g, W, H) => { g.fillStyle = '#eedfba'; g.fillRect(0, 0, W, H); const r = rng(29);
  for (let i = 0; i < 6000; i++) { g.fillStyle = ['#e0cb98', '#f8efd6', '#d4bd86', '#f2e3c0', '#e6d2a2'][i % 5]; g.save(); g.translate(r() * W, r() * H); g.rotate(r() * PI); g.fillRect(-7, -2.5, 14, 5); g.restore(); } });
export const LEAFC = ['#c8642a', '#d9902e', '#a8501e', '#e0b040', '#8a5a2a', '#b87a34', '#9a6b30'];
const leafTex = () => canvasTex(1024, 1024, (g, W, H) => { g.fillStyle = '#9a5a26'; g.fillRect(0, 0, W, H); const r = rng(41);
  for (let i = 0; i < 1400; i++) { const x = r() * W, y = r() * H, s = 14 + r() * 18, a = r() * PI * 2; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = LEAFC[i % LEAFC.length];
    g.beginPath(); g.ellipse(0, 0, s, s * 0.55, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,30,10,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); g.restore(); } });
// Laubblatt als flache, leicht gewölbte Form
function leafGeo(s) { const sh = new THREE.Shape(); sh.moveTo(-s, 0); sh.quadraticCurveTo(0, s * 0.62, s, 0); sh.quadraticCurveTo(0, -s * 0.62, -s, 0);
  const g = new THREE.ShapeGeometry(sh, 6); g.rotateX(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.12 * (p.getX(i) / s) ** 2 * s); return g; }

export function buildIgGehege(R, O) {
  const { x0, x1, z0, z1, yb, fy, wh, t } = IG, cx = IG.cx, cz = IG.cz, w = x1 - x0, d = z1 - z0;
  const woodM = mat('#ffffff', { map: woodTex() }), woodD = mat('#ffffff', { map: woodTex('#c9935c', 5) }), wallM = mat('#f7f5f0'), rail = mat('#b88452');
  const M = O.ig = {};
  // Boden: Holzplatte + Einstreu
  M.floor = group(R, [cx, yb, cz]);
  add(M.floor, boxB(w, fy - yb - 0.008, d), woodD, [0, 0, 0], 0, 1, { group: 'igFloor' });
  add(M.floor, boxB(w - 0.05, 0.008, d - 0.05), mat('#ffffff', { map: beddingTex() }), [0, fy - yb - 0.008, 0], 0, 1, { group: 'igBed', cast: false });
  // Wände: glatte weiße Platten mit Holzleiste oben (Leiste 5 mm über der Platte, an den Ecken versetzt)
  const mkWall = (len, along, px, pz, holes = null, k = 0) => { const g = group(R, [px, fy - 0.004, pz]);
    if (holes) { // Wand mit echter Türöffnung: links, rechts, Sturz (nur entlang x)
      const [a, b] = holes[0], L = a + len / 2, Rr = len / 2 - b;
      add(g, boxB(L, wh, t), wallM, [-len / 2 + L / 2, 0, 0], 0, 1, { group: 'igWall' + k });
      add(g, boxB(Rr, wh, t), wallM, [len / 2 - Rr / 2, 0, 0], 0, 1, { group: 'igWall' + k });
      add(g, boxB(b - a + 0.002, 0.06, t), wallM, [(a + b) / 2, wh - 0.06, 0], 0, 1, { group: 'igWall' + k }); }
    else add(g, along === 'x' ? boxB(len, wh, t) : boxB(t, wh, len), wallM, [0, 0, 0], 0, 1, { group: 'igWall' + k });
    add(g, along === 'x' ? boxB(len + 0.012, 0.022, t + 0.014) : boxB(t + 0.014, 0.022, len + 0.012), rail, [0, wh - 0.017 + (k % 2 ? 0.006 : 0.011), 0], 0, 1, { group: 'igRail' + k });
    return g; };
  M.walls = [mkWall(w, 'x', cx, z0 + t / 2, null, 0), mkWall(d - 2 * t, 'z', x1 - t / 2, cz, null, 1),
    mkWall(w, 'x', cx, z1 - t / 2, [[IDOOR.x0 - cx, IDOOR.x1 - cx]], 2), mkWall(d - 2 * t, 'z', x0 + t / 2, cz, null, 3)];
  // Tür (glatte Platte mit Griff) + Riegel
  M.door = group(R, [IDOOR.x0, fy - 0.004, z1 - t / 2]);
  add(M.door, boxB(IDOOR.x1 - IDOOR.x0 - 0.008, wh - 0.066, t * 0.7), mat('#ffffff', { map: woodTex('#d9ae7c', 17) }), [(IDOOR.x1 - IDOOR.x0) / 2, 0.002, 0], 0, 1, { group: 'igDoor' });
  add(M.door, boxB(IDOOR.x1 - IDOOR.x0 + 0.004, 0.024, t * 0.7 + 0.012), rail, [(IDOOR.x1 - IDOOR.x0) / 2, wh - 0.086, 0], 0, 1, { group: 'igDoorR' });
  add(M.door, new THREE.CylinderGeometry(0.008, 0.008, 0.05, 10).rotateZ(PI / 2), mat('#9aa2ac'), [IDOOR.x1 - IDOOR.x0 - 0.05, 0.2, t * 0.5], 0, 1, { group: 'igKnob' });
  M.latch = group(R, [IDOOR.x1 - 0.004, fy + 0.27, z1 + 0.003]);
  add(M.latch, boxB(0.03, 0.04, 0.008), mat('#7d858f'), [0.025, -0.02, 0], 0, 1, { group: 'igLatchB' });
  M.bolt = add(M.latch, new THREE.CylinderGeometry(0.0055, 0.0055, 0.06, 10).rotateZ(PI / 2), mat('#c9ced6'), [0.0, 0, 0.008], 0, 1, { group: 'igBolt' });
  add(M.latch, new THREE.CylinderGeometry(0.004, 0.004, 0.022, 8), mat('#c9ced6'), [0.012, 0.011, 0.008], 0, 1, { group: 'igBolt' });
  // Riegel auch innen (gleiche Höhe, durch die Tür), damit man ihn von innen sieht
  M.latchIn = group(R, [IDOOR.x1 - 0.004, fy + 0.27, z1 - t - 0.003], [0, PI, 0]);
  add(M.latchIn, boxB(0.03, 0.04, 0.008), mat('#7d858f'), [-0.025, -0.02, 0], 0, 1, { group: 'igLatchB2' });
  M.boltIn = add(M.latchIn, new THREE.CylinderGeometry(0.0055, 0.0055, 0.06, 10).rotateZ(PI / 2), mat('#c9ced6'), [0.0, 0, 0.008], 0, 1, { group: 'igBolt2' });
  add(M.latchIn, new THREE.CylinderGeometry(0.004, 0.004, 0.022, 8), mat('#c9ced6'), [-0.012, 0.011, 0.008], 0, 1, { group: 'igBolt2' });
  // ---------- Wühlkiste ----------
  const W = M.wk = {}, wkx = (WK.x0 + WK.x1) / 2, wkz = (WK.z0 + WK.z1) / 2, ww = WK.x1 - WK.x0, wd = WK.z1 - WK.z0;
  W.base = group(R, [wkx, fy + 0.002, wkz]); add(W.base, boxB(ww, 0.014, wd), woodM, [0, 0, 0], 0, 1, { group: 'wkBase' });
  const wt = 0.018;
  W.walls = [[ww, wt, 0, -wd / 2 + wt / 2], [wt, wd - 2 * wt, ww / 2 - wt / 2, 0], [ww, wt, 0, wd / 2 - wt / 2], [wt, wd - 2 * wt, -ww / 2 + wt / 2, 0]].map(([a, b, px, pz], k) =>
    add(R, boxB(a, WK.h - (k % 2 ? 0.004 : 0), b), woodM, [wkx + px, fy + 0.016, wkz + pz], 0, 1, { group: 'wkWall' + k }));
  W.leaves = group(R, [wkx, fy + 0.016, wkz]);
  add(W.leaves, boxB(ww - 2 * wt - 0.004, WK.fill - 0.016, wd - 2 * wt - 0.004), mat('#ffffff', { map: leafTex() }), [0, 0, 0], 0, 1, { group: 'wkFill', cast: false });
  W.loose = []; { const r = rng(77); for (let i = 0; i < 46; i++) { const s = 0.018 + r() * 0.016; const L = add(W.leaves, leafGeo(s), new THREE.MeshLambertMaterial({ color: LEAFC[i % LEAFC.length], side: THREE.DoubleSide }),
      [(r() - 0.5) * (ww - 0.08), WK.fill - 0.016 + 0.003 + r() * 0.012, (r() - 0.5) * (wd - 0.08)], [r() * 0.3 - 0.15, r() * PI * 2, r() * 0.3 - 0.15], 1, { group: 'wkLeaf' + (i % 5), cast: false });
    L.userData.y0 = L.position.y; W.loose.push(L); } }
  // Mehlwürmer (schauen zwischen den Blättern hervor)
  W.worms = []; { const r = rng(5); const wm = mat('#d9a95a'), wm2 = mat('#b98238');
    for (let i = 0; i < 7; i++) { const g = group(W.leaves, [(r() - 0.5) * (ww - 0.12), WK.fill - 0.016 + 0.004, (r() - 0.5) * (wd - 0.12)], [0, r() * PI * 2, 0]);
      for (let k = 0; k < 6; k++) add(g, new THREE.SphereGeometry(0.0042, 8, 6), k % 2 ? wm : wm2, [0, 0.002 + Math.sin(k * 0.8) * 0.002, (k - 2.5) * 0.0055], 0, [1, 0.9, 1.15], { group: 'worm' + i, cast: false });
      g.userData.ph = r() * 6; W.worms.push(g); } }
  // ---------- Igelhaus: dicke Holzwände, Dach mit Überstand, Gang als Eingang, innen Laub ----------
  const H = M.house = {}, hx = (IH.x0 + IH.x1) / 2, hz = (IH.z0 + IH.z1) / 2, hw = IH.x1 - IH.x0, hd = IH.z1 - IH.z0, ht = IH.t;
  const hw1 = mat('#ffffff', { map: woodTex('#b7825a', 9) }), hw2 = mat('#ffffff', { map: woodTex('#c79466', 11) });
  H.floor = group(R, [hx, fy + 0.002, hz]); add(H.floor, boxB(hw, 0.016, hd), hw1, [0, 0, 0], 0, 1, { group: 'ihFloor' });
  const hy = fy + 0.018, wH = IH.h - 0.018;
  // Wand mit Öffnung zum Gang (+x)
  const gO = { z0: GANG.zc - GANG.w / 2 + 0.025, z1: GANG.zc + GANG.w / 2 - 0.025, h: GANG.h - 0.025 };
  const sideX = (() => { const s = new THREE.Shape(); s.moveTo(-(hd - 2 * ht) / 2, 0); s.lineTo((hd - 2 * ht) / 2, 0); s.lineTo((hd - 2 * ht) / 2, wH); s.lineTo(-(hd - 2 * ht) / 2, wH); s.closePath();
    const hp = new THREE.Path(), a = gO.z0 - hz, b = gO.z1 - hz; hp.moveTo(a, -0.001); hp.lineTo(b, -0.001); hp.lineTo(b, gO.h); hp.lineTo(a, gO.h); hp.closePath(); s.holes.push(hp);
    const g = new THREE.ExtrudeGeometry(s, { depth: ht, bevelEnabled: false }); g.translate(0, 0, -ht / 2); g.rotateY(-PI / 2); return g; })();
  H.walls = [add(R, boxB(hw, wH, ht), hw2, [hx, hy, IH.z0 + ht / 2], 0, 1, { group: 'ihW0' }), add(R, sideX, hw2, [IH.x1 - ht / 2, hy, hz], 0, 1, { group: 'ihW1' }),
    add(R, boxB(hw, wH, ht), hw2, [hx, hy, IH.z1 - ht / 2], 0, 1, { group: 'ihW2' }), add(R, boxB(ht, wH, hd - 2 * ht), hw2, [IH.x0 + ht / 2, hy, hz], 0, 1, { group: 'ihW3' })];
  H.roof = group(R, [hx, fy + IH.h, hz]);
  add(H.roof, boxB(hw + 0.05, 0.03, hd + 0.05), mat('#ffffff', { map: woodTex('#7c8f5a', 13) }), [0, 0.001, 0], 0, 1, { group: 'ihRoof' });
  add(H.roof, boxB(hw + 0.07, 0.012, hd + 0.07), mat('#5f7444'), [0, 0.031, 0], 0, 1, { group: 'ihRoof2' });
  // Gang: Boden, zwei Seiten, Deckel (Öffnung nach +x)
  const gl = GANG.x1 - GANG.x0, gx = (GANG.x0 + GANG.x1) / 2, gt = 0.025;
  H.gang = [group(R, [gx, fy + 0.002, GANG.zc]), group(R, [gx, fy + 0.002, GANG.zc]), group(R, [gx, fy + 0.002 + GANG.h - gt, GANG.zc])];
  add(H.gang[0], boxB(gl, 0.016, GANG.w), hw1, [0, 0, 0], 0, 1, { group: 'gaFloor' });
  for (const s of [-1, 1]) add(H.gang[1], boxB(gl, GANG.h - gt, gt), hw2, [0, 0.016, s * (GANG.w / 2 - gt / 2)], 0, 1, { group: 'gaSide' });
  add(H.gang[2], boxB(gl + 0.02, gt, GANG.w + 0.02), mat('#ffffff', { map: woodTex('#7c8f5a', 13) }), [0, 0, 0], 0, 1, { group: 'gaTop' });
  // Laub im Haus (Nest)
  H.leaves = group(R, [hx - 0.02, hy, hz]);
  add(H.leaves, new THREE.SphereGeometry(1, 20, 12, 0, PI * 2, 0, PI / 2), mat('#ffffff', { map: leafTex() }), [0, 0, 0], 0, [hw / 2 - ht - 0.015, 0.06, hd / 2 - ht - 0.015], { group: 'ihNest', cast: false });
  { const r = rng(91); for (let i = 0; i < 16; i++) { const a = r() * PI * 2, rr = 0.03 + r() * 0.1; add(H.leaves, leafGeo(0.02 + r() * 0.01), new THREE.MeshLambertMaterial({ color: LEAFC[i % LEAFC.length], side: THREE.DoubleSide }),
    [Math.cos(a) * rr * 0.9, 0.004 + 0.05 * Math.max(0, 1 - rr / 0.13), Math.sin(a) * rr * 0.7], [r() * 0.5 - 0.25, r() * 6, r() * 0.5 - 0.25], 1, { group: 'ihLeaf', cast: false }); } }
  // ---------- Futterstelle: Schale mit Katzenfutter + Rührei, Wasserschale, Milchschale (wird weggestellt), Küchenwaage ----------
  const bowlGeo = new THREE.CylinderGeometry(0.06, 0.045, 0.035, 26, 1, true).translate(0, 0.0175, 0);
  const mkBowl = (col, key) => { const g = group(R); add(g, bowlGeo, new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: key });
    add(g, new THREE.CircleGeometry(0.045, 24).rotateX(-PI / 2), mat(col), [0, 0.003, 0], 0, 1, { group: key, cast: false });
    add(g, new THREE.TorusGeometry(0.06, 0.004, 6, 30).rotateX(PI / 2), mat(col), [0, 0.035, 0], 0, 1, { group: key }); return g; };
  M.bowl = mkBowl('#e98a5a', 'igBowl');
  { const r = rng(13); M.food = group(M.bowl, [0, 0.006, 0]);
    for (let i = 0; i < 16; i++) add(M.food, new THREE.DodecahedronGeometry(0.0085, 0), mat(['#7a4a2a', '#8f5a34', '#6a3e22'][i % 3]), [(r() - 0.5) * 0.06, 0.006 + r() * 0.01, (r() - 0.5) * 0.06], [r() * 6, r() * 6, 0], [1, 0.8, 1], { group: 'catFood', cast: false });
    for (let i = 0; i < 8; i++) add(M.food, new THREE.SphereGeometry(0.009, 8, 6), mat(['#f6d64a', '#fbe580'][i % 2]), [(r() - 0.5) * 0.05 + 0.012, 0.012 + r() * 0.008, (r() - 0.5) * 0.05], [0, r() * 6, 0], [1.3, 0.55, 1], { group: 'egg', cast: false }); }
  M.water = mkBowl('#7fb6dc', 'igWater'); add(M.water, new THREE.CircleGeometry(0.052, 24).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: '#a9dcf5' }), [0, 0.026, 0], 0, 1, { group: 'igWaterW', cast: false, noPass: true });
  M.milk = mkBowl('#d9d9e3', 'igMilk'); add(M.milk, new THREE.CircleGeometry(0.052, 24).rotateX(-PI / 2), mat('#fbfbfd'), [0, 0.026, 0], 0, 1, { group: 'igMilkW', cast: false, noPass: true });
  // Küchenwaage mit Anzeige (Canvas-Textur wird bei Bedarf neu gezeichnet)
  M.scale = group(R);
  add(M.scale, boxB(0.22, 0.03, 0.2), mat('#eef0f2'), [0, 0, 0], 0, 1, { group: 'scaleB' });
  add(M.scale, boxB(0.23, 0.006, 0.21), mat('#c9cdd3'), [0, 0, 0], 0, 1, { group: 'scaleF', cast: false });
  M.plate = add(M.scale, new THREE.CylinderGeometry(0.1, 0.1, 0.008, 36), mat('#d6dbe1'), [0, 0.034, -0.01], 0, 1, { group: 'scaleP' });
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  M.dispCv = cv; M.dispTex = tex; M.dispVal = null;
  add(M.scale, new THREE.PlaneGeometry(0.11, 0.04).rotateX(-0.35), new THREE.MeshBasicMaterial({ map: tex }), [0, 0.018, 0.101], 0, 1, { group: 'scaleD', cast: false, noPass: true });
  drawDisp(M, 0);
}
export function drawDisp(M, g) { const v = Math.round(g / 10) * 10; if (M.dispVal === v) return; M.dispVal = v; const c = M.dispCv.getContext('2d');
  c.fillStyle = '#1f3a2e'; c.fillRect(0, 0, 256, 96); c.fillStyle = '#9dffb8'; c.font = '700 64px Poppins'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(v ? String(v) : '0', 190, 52);
  c.font = '700 34px Poppins'; c.textAlign = 'left'; c.fillText('g', 200, 58); M.dispTex.needsUpdate = true; }

const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const sy = (m, k) => { m.visible = k > 0.02; m.userData.sy0 ??= m.scale.y; m.scale.y = Math.max(0.001, smooth(k)) * m.userData.sy0; };
const popS = (m, k) => { m.visible = k > 0.02; m.userData.s0 ??= m.scale.clone(); const c = pop(k); m.scale.set(m.userData.s0.x * c, m.userData.s0.y * c, m.userData.s0.z * c); };
const dropY = (m, k, h) => { m.visible = k > 0.02; m.userData.y0 ??= m.position.y; m.position.y = m.userData.y0 + (1 - smooth(k)) * h; };
// g: Bau-Zustand; pr: Requisiten { bowl:[x,y,z,k], water:[..], milk:[..], scale:[x,y,z,k], grams, leafT, wormEat }
export function applyIgGehege(O, g, pr = {}) {
  const M = O.ig;
  M.floor.visible = g.floor > 0.02; M.floor.scale.set(pop(g.floor), 1, pop(g.floor));
  M.walls.forEach((m, k) => sy(m, g.walls[k]));
  M.door.visible = g.door > 0.02; M.door.rotation.y = (1 - smooth(g.door)) * 1.5; M.door.scale.y = Math.max(0.001, Math.min(1, g.door * 3));
  popS(M.latch, g.latch); M.bolt.position.x = g.latch > 0.9 ? -0.012 * smooth(clamp01((g.latch - 0.9) * 10)) : 0;
  popS(M.latchIn, g.latch); M.boltIn.position.x = g.latch > 0.9 ? 0.012 * smooth(clamp01((g.latch - 0.9) * 10)) : 0;
  const W = M.wk; W.base.visible = g.wk.base > 0.02; W.base.scale.set(pop(g.wk.base), 1, pop(g.wk.base)); W.walls.forEach((m, k) => sy(m, g.wk.walls[k]));
  W.leaves.visible = g.wk.leaves > 0.02; W.leaves.scale.y = Math.max(0.001, smooth(g.wk.leaves));
  const lt = pr.leafT ?? -1;
  W.loose.forEach((L, k) => { if (lt < 0 || g.wk.leaves >= 1) { L.position.y = L.userData.y0; return; } const u = clamp01((lt - k * 0.012) / 0.4); L.position.y = L.userData.y0 + (1 - u) * (1 - u) * 0.35; L.visible = u > 0; });
  W.worms.forEach((m, k) => { const on = g.wk.worms > (k + 1) / 8 && !(pr.wormEat > 0 && k === 0); m.visible = on; m.rotation.z = Math.sin((pr.tf || 0) * 4 + m.userData.ph) * 0.2; });
  const H = M.house; H.floor.visible = g.house.floor > 0.02; H.floor.scale.set(pop(g.house.floor), 1, pop(g.house.floor));
  H.walls.forEach((m, k) => sy(m, g.house.walls[k])); dropY(H.roof, g.house.roof, 0.3);
  { const l = smooth(clamp01(pr.lid || 0)); H.roof.position.y += l * 0.34; H.roof.position.z = H.roof.userData.z0 ??= H.roof.position.z; H.roof.position.z -= l * 0.16; H.roof.rotation.x = -l * 0.45; }
  H.gang.forEach((m, k) => { if (k === 2) dropY(m, g.house.gang[2], 0.25); else { m.visible = g.house.gang[k] > 0.02; m.scale.set(Math.max(0.001, smooth(g.house.gang[k])), 1, 1); } });
  popS(H.leaves, g.house.leaves);
  const place = (m, p) => { if (!p || p[3] <= 0.02) { m.visible = false; return; } m.visible = true; m.position.set(p[0], p[1], p[2]); m.userData.s0 = null; m.scale.setScalar(pop(p[3])); };
  place(M.bowl, pr.bowl); place(M.water, pr.water); place(M.milk, pr.milk); place(M.scale, pr.scale);
  if (M.food) M.food.visible = (pr.foodK ?? 1) > 0.5;
  if (pr.grams != null) drawDisp(M, pr.grams);
  M.plate.position.y = 0.034 - (pr.press || 0) * 0.003;
}
