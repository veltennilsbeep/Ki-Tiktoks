// Tier-Doku Rettungs-Reihe #9 – Meerschweinchen: offenes Bodengehege in der Raummitte, rechts neben dem Kaninchen-Gehege
// (mit Abstand), zwischen Schildkrötentisch (hinten) und Voliere (vorne), links vom Degu-Glasgehege. Raum-Koordinaten.
// Boden mit Einstreu, Holzsockel + Gitter (oben offen, Meerschweinchen klettern nicht), Etage hinten mit Rampe,
// Gemüsebar an der rechten Wand (Brett, Heuraufe, Dach, Paprika/Gurke/Kräuter), zwei Häuschen vorne (Eingang nach hinten, weg von der Schlange).
// Ab Folge 10 ist alles fertig da (MG_FERTIG).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, canvasTex, rng, smooth, easeOutBack, clamp01 } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;

export const MG = { x0: 0.0, x1: 0.66, z0: 0.22, z1: 1.68, yb: 0.018, fy: 0.058, wh: 0.36, sock: 0.14 };
MG.cx = (MG.x0 + MG.x1) / 2; MG.cz = (MG.z0 + MG.z1) / 2;
export const META = { x0: MG.x0 + 0.03, x1: MG.x1 - 0.03, z0: MG.z0 + 0.03, z1: MG.z0 + 0.32, h: 0.17 };       // Etage hinten (volle Breite)
export const MRAMP = { x0: 0.43, x1: 0.6, zt: META.z1, zb: META.z1 + 0.42 };                                    // Rampe: oben an der Etage, unten bei zb
export const GB = { x0: 0.4, x1: MG.x1 - 0.02, z0: 1.0, z1: 1.34 };                                              // Gemüsebar an der rechten Wand
export const HOUSES = [{ x0: MG.x0 + 0.04, x1: MG.x0 + 0.3, z0: MG.z1 - 0.3, z1: MG.z1 - 0.03, h: 0.17 }, { x0: MG.x1 - 0.3, x1: MG.x1 - 0.04, z0: MG.z1 - 0.3, z1: MG.z1 - 0.03, h: 0.17 }];
export const MG_FERTIG = { floor: 1, posts: [1, 1, 1, 1, 1, 1], walls: [1, 1, 1, 1], etaL: 1, eta: 1, ramp: 1, bottle: 1, gb: { board: 1, rack: 1, hay: 1, roof: 1, food: [1, 1, 1, 1, 1, 1, 1, 1] }, houses: [{ floor: 1, walls: [1, 1, 1, 1], roof: 1, hay: 1 }, { floor: 1, walls: [1, 1, 1, 1], roof: 1, hay: 1 }] };
export const MG_LEER = { floor: 0, posts: [0, 0, 0, 0, 0, 0], walls: [0, 0, 0, 0], etaL: 0, eta: 0, ramp: 0, bottle: 0, gb: { board: 0, rack: 0, hay: 0, roof: 0, food: [0, 0, 0, 0, 0, 0, 0, 0] }, houses: [{ floor: 0, walls: [0, 0, 0, 0], roof: 0, hay: 0 }, { floor: 0, walls: [0, 0, 0, 0], roof: 0, hay: 0 }] };
export const inMG = p => p[0] > MG.x0 + 0.02 && p[0] < MG.x1 - 0.02 && p[2] > MG.z0 + 0.02 && p[2] < MG.z1 - 0.02;

const woodTex = (c1 = '#ead0a4', seed = 3) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); const r = rng(seed);
  g.strokeStyle = 'rgba(150,100,55,0.18)'; g.lineWidth = 1.5; for (let i = 0; i < 30; i++) { const y = r() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 5, W * 0.7, y - 5, W, y + 2); g.stroke(); } });
const beddingTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#f0e2c0'; g.fillRect(0, 0, W, H); const r = rng(23);
  for (let i = 0; i < 3000; i++) { g.fillStyle = ['#e2cf9e', '#faf1da', '#d8c28c', '#f4e6c4', '#e9d6a8'][i % 5]; g.save(); g.translate(r() * W, r() * H); g.rotate(r() * PI); g.fillRect(-6, -2, 12, 4); g.restore(); } }, [2, 3]);
const hayTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#c9b35c'; g.fillRect(0, 0, W, H); const r = rng(52);
  for (let i = 0; i < 2400; i++) { g.strokeStyle = ['#e3cf7a', '#a8943e', '#d8c26a', '#9fae58', '#efe09a'][i % 5]; g.lineWidth = 2 + r() * 2; const x = r() * W, y = r() * H, a = r() * PI; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 28, y + Math.sin(a) * 28); g.stroke(); } });
function bars(len, h, axis, sp = 0.03, r = 0.0025) { const gs = []; const n = Math.max(2, Math.round(len / sp));
  for (let i = 1; i < n; i++) { const s = -len / 2 + i * len / n; const g = new THREE.CylinderGeometry(r, r, h, 5); g.translate(axis === 'x' ? s : 0, h / 2, axis === 'x' ? 0 : s); gs.push(g); }
  return mergeGeometries(gs.map(g => g.toNonIndexed())); }

export function buildMsGehege(R, O) {
  const { x0, x1, z0, z1, yb, fy, wh, sock } = MG, cx = MG.cx, cz = MG.cz, w = x1 - x0, d = z1 - z0;
  const woodM = mat('#ffffff', { map: woodTex() }), woodD = mat('#ffffff', { map: woodTex('#cf9f68', 5) }), barM = mat('#5d6470'), railM = mat('#a8774c'), mint = mat('#8fd3c0');
  const M = O.mg = {};
  // Boden: Holzplatte + helle Einstreu
  M.floor = group(R, [cx, yb, cz]);
  add(M.floor, boxB(w, fy - yb - 0.008, d), woodD, [0, 0, 0], 0, 1, { group: 'mgFloor' });
  add(M.floor, boxB(w - 0.03, 0.008, d - 0.03), mat('#ffffff', { map: beddingTex() }), [0, fy - yb - 0.008, 0], 0, 1, { group: 'mgBed', cast: false });
  // Pfosten (Ecken + Mitte der Längsseiten)
  M.posts = [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, cz], [x1, cz]].map(([x, z]) => add(R, boxB(0.036, wh + 0.016, 0.036), railM, [x, fy, z], 0, 1, { group: 'mgPost' }));
  // Wände: Holzsockel (mintgrün gestrichen) + Gitter + Handlauf (Höhen leicht versetzt gegen Flackern)
  M.walls = [];
  const wall = (ax, az, bx, bz, k) => { const len = Math.hypot(bx - ax, bz - az), axis = Math.abs(bx - ax) > 0.01 ? 'x' : 'z';
    const g = group(R, [(ax + bx) / 2, fy, (az + bz) / 2]);
    add(g, boxB(axis === 'x' ? len - 0.036 : 0.02, sock, axis === 'x' ? 0.02 : len - 0.036), mint, [0, 0, 0], 0, 1, { group: 'mgSock' + k });
    const bg = bars(len - 0.04, wh - sock - 0.012, axis); bg.translate(0, sock, 0); add(g, bg, barM, [0, 0, 0], 0, 1, { group: 'mgBars' + k, cast: false });
    add(g, boxB(axis === 'x' ? len + 0.02 : 0.03, 0.02, axis === 'x' ? 0.03 : len + 0.02), railM, [0, wh - 0.01 + k * 0.0015, 0], 0, 1, { group: 'mgRail' + k });
    M.walls.push(g); };
  wall(x0, z0, x1, z0, 0); wall(x1, z0, x1, z1, 1); wall(x0, z1, x1, z1, 2); wall(x0, z0, x0, z1, 3);
  // Etage mit Beinen, Kante vorne, Rampe
  { const ew = META.x1 - META.x0, ed = META.z1 - META.z0, ex = (META.x0 + META.x1) / 2, ez = (META.z0 + META.z1) / 2;
    M.etaLegs = [[META.x0 + 0.025, META.z1 - 0.025], [META.x1 - 0.025, META.z1 - 0.025], [META.x0 + 0.025, META.z0 + 0.025], [META.x1 - 0.025, META.z0 + 0.025]].map(([x, z]) => add(R, boxB(0.03, META.h - 0.02, 0.03), railM, [x, fy, z], 0, 1, { group: 'mgEtaL' }));
    M.eta = group(R, [ex, fy + META.h, ez]);
    add(M.eta, boxB(ew, 0.02, ed), woodM, [0, -0.02, 0], 0, 1, { group: 'mgEta' });
    add(M.eta, boxB(ew - 0.03, 0.005, ed - 0.03), mat('#ffffff', { map: beddingTex() }), [0, 0.0, 0], 0, 1, { group: 'mgEtaS', cast: false });
    // Schutzkante vorne (mit Lücke für die Rampe)
    const gap0 = MRAMP.x0 - ex, gap1 = MRAMP.x1 - ex;
    add(M.eta, boxB(gap0 + ew / 2, 0.045, 0.014), woodD, [(-ew / 2 + gap0) / 2, 0, ed / 2 - 0.007], 0, 1, { group: 'mgEtaE' });
    add(M.eta, boxB(ew / 2 - gap1, 0.045, 0.014), woodD, [(ew / 2 + gap1) / 2, 0, ed / 2 - 0.007], 0, 1, { group: 'mgEtaE' });
    const run = MRAMP.zb - MRAMP.zt, rl = Math.hypot(run, META.h), ang = Math.atan2(META.h, run), rw = MRAMP.x1 - MRAMP.x0;
    M.ramp = group(R, [(MRAMP.x0 + MRAMP.x1) / 2, fy + 0.004, MRAMP.zb], [ang, 0, 0]);
    M.rampIn = group(M.ramp);
    add(M.rampIn, new THREE.BoxGeometry(rw, 0.014, rl).translate(0, 0.007, -rl / 2), woodM, [0, 0, 0], 0, 1, { group: 'mgRamp' });
    for (let k = 1; k < 7; k++) add(M.rampIn, boxB(rw - 0.02, 0.008, 0.01), woodD, [0, 0.014, -k * rl / 7], 0, 1, { group: 'mgRampL', cast: false });
    for (const s of [-1, 1]) add(M.rampIn, boxB(0.01, 0.03, rl), woodD, [s * (rw / 2 - 0.005), 0.0, -rl / 2], 0, 1, { group: 'mgRampS' + s });
    M.rampL = rl; }
  // Trinkflasche an der linken Wand (innen)
  M.bottle = group(R, [x0 + 0.03, fy + 0.12, 0.72]);
  add(M.bottle, new THREE.CylinderGeometry(0.028, 0.028, 0.16, 18).translate(0, 0.08, 0), new THREE.MeshLambertMaterial({ color: '#cfeefc' }), [0, 0, 0], 0, 1, { group: 'mgBot' });
  add(M.bottle, new THREE.CylinderGeometry(0.026, 0.026, 0.09, 18).translate(0, 0.045, 0), mat('#7fc7ea'), [0, 0.005, 0], 0, 1, { group: 'mgBotW', cast: false, noPass: true });
  add(M.bottle, new THREE.CylinderGeometry(0.03, 0.03, 0.03, 18), mat('#3a7fd0'), [0, 0.175, 0], 0, 1, { group: 'mgBotC' });
  add(M.bottle, new THREE.CylinderGeometry(0.004, 0.004, 0.06, 8), mat('#c9ccd2'), [0.012, -0.02, 0], [0, 0, 0.6], 1, { group: 'mgBotN' });
  // Gemüsebar: Brett, Heuraufe an der Wand, Dach auf zwei Pfosten, Futter
  M.gb = {}; { const bw = GB.x1 - GB.x0, bd = GB.z1 - GB.z0, bx = (GB.x0 + GB.x1) / 2, bz = (GB.z0 + GB.z1) / 2;
    M.gb.board = group(R, [bx, fy, bz]); add(M.gb.board, boxB(bw, 0.024, bd), woodM, [0, 0, 0], 0, 1, { group: 'gbBoard' });
    add(M.gb.board, boxB(bw - 0.02, 0.006, bd - 0.02), mat('#d6a36c'), [0, 0.024, 0], 0, 1, { group: 'gbBoardT', cast: false });
    // Heuraufe: Rückbrett an der Wand, schräge Stäbe, Heu
    const H0 = fy + 0.09, hz = bd - 0.04;
    M.gb.rack = group(R, [GB.x1 - 0.012, H0, bz]);
    add(M.gb.rack, boxB(0.014, 0.17, hz), woodD, [0, 0, 0], 0, 1, { group: 'gbRackB' });
    for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.09, 0.05); sh.lineTo(0.09, 0.16); sh.lineTo(0, 0.17); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }); geo.rotateY(PI); geo.translate(0, 0, s * (hz / 2) + (s > 0 ? 0 : 0.012)); add(M.gb.rack, geo, woodD, [0, 0, 0], 0, 1, { group: 'gbRackS' + s }); }
    { const gs = []; for (let i = 0; i < 7; i++) { const z = -hz / 2 + 0.03 + i * (hz - 0.06) / 6; const a = new THREE.Vector3(-0.004, 0.01, z), b = new THREE.Vector3(-0.088, 0.16, z);
        const g = new THREE.CylinderGeometry(0.0028, 0.0028, a.distanceTo(b), 6); g.translate(0, a.distanceTo(b) / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); g.translate(a.x, a.y, a.z); gs.push(g); }
      const tb = new THREE.BoxGeometry(0.012, 0.012, hz - 0.01); tb.translate(-0.088, 0.162, 0); gs.push(tb);
      add(M.gb.rack, mergeGeometries(gs.map(g => g.toNonIndexed())), mat('#7a828e'), [0, 0, 0], 0, 1, { group: 'gbRackBar', cast: false }); }
    M.gb.hay = group(R, [GB.x1 - 0.02, H0, bz]);
    { const hm = new THREE.MeshLambertMaterial({ map: hayTex() }); const hs = new THREE.Shape(); hs.moveTo(0, 0.01); hs.lineTo(0.018, 0.05); hs.lineTo(0.068, 0.15); hs.lineTo(0, 0.16); hs.closePath();
      const hg = new THREE.ExtrudeGeometry(hs, { depth: hz - 0.04, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }); hg.translate(0, 0, -(hz - 0.04) / 2); hg.rotateY(PI);
      add(M.gb.hay, hg, hm, [0, 0, 0], 0, 1, { group: 'gbHay', cast: false });
      for (let k = 0; k < 6; k++) add(M.gb.hay, new THREE.CylinderGeometry(0.0015, 0.0015, 0.07, 4), mat(['#d9c26a', '#b8a24c', '#e6d07a'][k % 3]), [-0.05 - (k % 2) * 0.02, 0.15 + (k % 3) * 0.012, -hz / 2 + 0.04 + k * 0.045], [0.5 - k * 0.2, 0, 0.6 + k * 0.1], 1, { group: 'gbHayH', cast: false }); }
    // Dach: zwei Pfosten vorne, schräges Dach mit Schindeln (Rot)
    M.gb.roof = group(R, [bx, fy, bz]);
    for (const s of [-1, 1]) add(M.gb.roof, boxB(0.018, 0.27, 0.018), railM, [-bw / 2 + 0.012, 0.024, s * (bd / 2 - 0.012)], 0, 1, { group: 'gbPost' });
    const rf = group(M.gb.roof, [0.01, 0.3, 0], [0, 0, -0.2]);
    add(rf, boxB(bw + 0.04, 0.014, bd + 0.03), mat('#c8574a'), [0, 0, 0], 0, 1, { group: 'gbRoof' });
    for (let k = 0; k < 4; k++) add(rf, boxB(0.012, 0.006, bd + 0.032), mat('#a9443a'), [-bw / 2 + 0.03 + k * (bw + 0.01) / 4, 0.014, 0], 0, 1, { group: 'gbRoofL', cast: false });
    // Futter auf dem Brett: rote + gelbe Paprika-Streifen, Gurkenscheiben, Petersilie
    M.gb.food = []; const FY = fy + 0.03, r = rng(9);
    const pap = (c, x, z, a) => { const g = group(R, [x, FY, z], [0, a, 0]);
      add(g, new THREE.CylinderGeometry(0.024, 0.024, 0.045, 14, 1, true, PI - 1.0, 2.0).rotateX(PI / 2), new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }), [0, -0.012, 0], 0, 1, { group: 'gbPap' + c }); M.gb.food.push(g); };
    const cuc = (x, z) => { const g = group(R, [x, FY, z]); add(g, new THREE.CylinderGeometry(0.02, 0.02, 0.008, 18).translate(0, 0.004, 0), mat('#4f9a3a'), [0, 0, 0], 0, 1, { group: 'gbCuc' });
      add(g, new THREE.CylinderGeometry(0.017, 0.017, 0.0084, 18).translate(0, 0.004, 0), mat('#d8efb0'), [0, 0.0002, 0], 0, 1, { group: 'gbCuc', cast: false }); M.gb.food.push(g); };
    const herb = (x, z) => { const g = group(R, [x, FY, z]); add(g, new THREE.CylinderGeometry(0.0015, 0.0015, 0.05, 4).rotateZ(1.2).translate(0, 0.006, 0), mat('#4f8a32'), [0, 0, 0], 0, 1, { group: 'gbHerb', cast: false });
      for (let k = 0; k < 5; k++) add(g, new THREE.SphereGeometry(1, 8, 6), mat(['#5fa83c', '#4f9a32', '#6fb84a'][k % 3]), [-0.018 + k * 0.006, 0.012 + (k % 2) * 0.004, (k % 3 - 1) * 0.007], 0, [0.007, 0.004, 0.007], { group: 'gbHerb', cast: false }); M.gb.food.push(g); };
    pap('#e0352b', GB.x0 + 0.05, GB.z0 + 0.06, 0.4); pap('#f2c12e', GB.x0 + 0.06, GB.z0 + 0.14, -0.3); pap('#e0352b', GB.x0 + 0.05, GB.z0 + 0.23, 0.9);
    cuc(GB.x0 + 0.11, GB.z0 + 0.09); cuc(GB.x0 + 0.115, GB.z0 + 0.19); herb(GB.x0 + 0.1, GB.z0 + 0.28); herb(GB.x0 + 0.13, GB.z0 + 0.14); pap('#f2c12e', GB.x0 + 0.045, GB.z0 + 0.3, 0.1); }
  // Häuschen (Eingang zur Gehegemitte, Rückseite + Seite zur Schlange geschlossen), Heu drin
  M.houses = HOUSES.map((H, k) => { const hw = H.x1 - H.x0, hd = H.z1 - H.z0, hx = (H.x0 + H.x1) / 2, hz = (H.z0 + H.z1) / 2, o = {};
    const wm = mat('#ffffff', { map: woodTex(k ? '#e8c890' : '#dcb478', 11 + k) });
    o.floor = group(R, [hx, fy, hz]); add(o.floor, boxB(hw, 0.008, hd), woodD, [0, 0, 0], 0, 1, { group: 'hsF' + k });
    o.walls = [];
    // Vorderwand (zur Gehegemitte, -z) mit Bogeneingang als echtes Loch
    { const s = new THREE.Shape(); s.moveTo(-hw / 2, 0); s.lineTo(hw / 2, 0); s.lineTo(hw / 2, H.h); s.lineTo(-hw / 2, H.h); s.closePath(); const hp = new THREE.Path(); hp.moveTo(-0.05, 0); hp.lineTo(-0.05, 0.075); hp.absarc(0, 0.075, 0.05, PI, 0, true); hp.lineTo(0.05, 0); hp.closePath(); s.holes.push(hp);
      const g = group(R, [hx, fy + 0.008, H.z0]); add(g, new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: false, curveSegments: 12 }), wm, [0, 0, 0], 0, 1, { group: 'hsW' + k }); o.walls.push(g); }
    { const g = group(R, [hx, fy + 0.008, H.z1 - 0.014]); add(g, boxB(hw, H.h, 0.014), wm, [0, 0, 0], 0, 1, { group: 'hsW' + k }); o.walls.push(g); }
    for (const s of [-1, 1]) { const g = group(R, [hx + s * (hw / 2 - 0.007), fy + 0.008, hz]); add(g, boxB(0.014, H.h, hd - 0.004), wm, [0, 0, 0], 0, 1, { group: 'hsW' + k }); o.walls.push(g); }
    // Satteldach (First entlang z)
    o.roof = group(R, [hx, fy + 0.008 + H.h, hz]);
    for (const s of [-1, 1]) add(o.roof, boxB(hw / 2 + 0.035, 0.014, hd + 0.04), mat(k ? '#5a8fc8' : '#5fa36a'), [s * (hw / 4 + 0.006), 0.035, 0], [0, 0, -s * 0.5], 1, { group: 'hsR' + k });
    { const tri = new THREE.Shape(); tri.moveTo(-hw / 2, 0); tri.lineTo(hw / 2, 0); tri.lineTo(0, 0.07); tri.closePath(); for (const zz of [-hd / 2, hd / 2 - 0.012]) add(o.roof, new THREE.ExtrudeGeometry(tri, { depth: 0.012, bevelEnabled: false }), wm, [0, -0.002, zz], 0, 1, { group: 'hsG' + k }); }
    // Heu im Häuschen (sichtbar durch den Eingang)
    o.hay = group(R, [hx, fy + 0.008, hz]);
    add(o.hay, new THREE.SphereGeometry(1, 16, 10, 0, PI * 2, 0, PI / 2), new THREE.MeshLambertMaterial({ map: hayTex() }), [0, 0, 0.0], 0, [hw / 2 - 0.022, 0.065, hd / 2 - 0.022], { group: 'hsHay' + k, cast: false });
    return o; });
}

const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const sy = (m, k) => { m.visible = k > 0.02; m.userData.sy0 ??= m.scale.y; m.scale.y = Math.max(0.001, smooth(k)) * m.userData.sy0; };
const popS = (m, k) => { m.visible = k > 0.02; m.userData.s0 ??= m.scale.clone(); const c = pop(k); m.scale.set(m.userData.s0.x * c, m.userData.s0.y * c, m.userData.s0.z * c); };
const dropY = (m, k, h) => { m.visible = k > 0.02; m.userData.y0 ??= m.position.y; m.position.y = m.userData.y0 + (1 - smooth(k)) * h; };
export function applyMsGehege(O, g) {
  const M = O.mg;
  M.floor.visible = g.floor > 0.02; M.floor.scale.set(pop(g.floor), 1, pop(g.floor));
  M.posts.forEach((m, k) => sy(m, g.posts[k])); M.walls.forEach((m, k) => sy(m, g.walls[k]));
  M.etaLegs.forEach(m => sy(m, g.etaL)); dropY(M.eta, g.eta, 0.35);
  M.ramp.visible = g.ramp > 0.02; M.rampIn.scale.set(1, 1, Math.max(0.001, smooth(g.ramp)));
  popS(M.bottle, g.bottle);
  popS(M.gb.board, g.gb.board); M.gb.rack.visible = g.gb.rack > 0.02; M.gb.rack.scale.set(1, Math.max(0.001, smooth(g.gb.rack)), 1);
  M.gb.hay.visible = g.gb.hay > 0.02; M.gb.hay.scale.set(1, Math.max(0.001, g.gb.hay), 1);
  dropY(M.gb.roof, g.gb.roof, 0.3); M.gb.food.forEach((m, k) => popS(m, g.gb.food[k] ?? 1));
  M.houses.forEach((o, k) => { const h = g.houses[k]; o.floor.visible = h.floor > 0.02; o.floor.scale.set(pop(h.floor), 1, pop(h.floor));
    o.walls.forEach((m, j) => sy(m, h.walls[j])); dropY(o.roof, h.roof, 0.25); popS(o.hay, h.hay); });
}
