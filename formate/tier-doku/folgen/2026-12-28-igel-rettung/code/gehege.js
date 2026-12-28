// Tier-Doku Rettungs-Reihe #4 – Zwergkaninchen: Bodengehege mitten im Zimmer (auf dem runden Teppich), Raum-Koordinaten des Tierheims.
// Boden, Holzsockel + Gitterwände, Etage mit Rampe, Gitterdeckel + Tür mit Schloss, Heuraufe, Buddelkiste, Versteck mit zwei Ausgängen,
// Kühlplatte aus Granit, Wassernapf; dazu der kleine Zoohandel-Käfig vom Anfang. Ab Folge 5 ist alles fertig da (Bau-Werte = 1).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;

// Gehege: Vorderseite (Tür) bei x1 (zur Raummitte), Rückseite bei z0 (Richtung Rennmäuse)
export const KG = { x0: -1.78, x1: -0.18, z0: 0.28, z1: 1.62, yb: 0.018, fy: 0.058, wh: 0.55 };
export const KC = { x: (KG.x0 + KG.x1) / 2, z: (KG.z0 + KG.z1) / 2 };
export const KDOOR = { z0: 0.8, z1: 1.14 };                                         // Tür in der Vorderwand (x = x1), Scharnier bei z0
export const ETA = { x0: KG.x0 + 0.03, x1: KG.x0 + 0.56, z0: KG.z0 + 0.03, z1: KG.z0 + 0.6, h: 0.27 };   // Etage hinten links
export const RAMP = { x0: ETA.x1, x1: ETA.x1 + 0.42, z0: KG.z0 + 0.06, z1: KG.z0 + 0.22 };            // Rampe entlang der Rückwand
export const HAY = { x: -0.62, z: KG.z0 + 0.075, w: 0.32 };                                            // Heuraufe an der Rückwand
export const DIG = { x0: KG.x0 + 0.04, x1: KG.x0 + 0.5, z0: KG.z1 - 0.48, z1: KG.z1 - 0.04, h: 0.15 }; // Buddelkiste vorne links
export const HIDE = { x0: -1.17, x1: -0.73, z0: 0.84, z1: 1.16, h: 0.2 };                              // Versteck in der Mitte (Ausgänge an beiden x-Enden)
export const COOL = { x: -0.45, z: 1.4, w: 0.34, d: 0.28, t: 0.025 };                                  // Kühlplatte vorne rechts
export const WAT = { x: -0.32, z: KG.z0 + 0.14 };                                                      // Wassernapf hinten rechts
export const SCAGE = { x: 0.3, z: 0.95, w: 0.46, d: 0.3, h: 0.26 };                                    // kleiner Käfig am Landeplatz

const woodTex = (c1 = '#e3c08e', seed = 3) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); const r = rng(seed);
  g.strokeStyle = 'rgba(150,100,55,0.18)'; g.lineWidth = 1.5; for (let i = 0; i < 30; i++) { const y = r() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 5, W * 0.7, y - 5, W, y + 2); g.stroke(); } });
const strawTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#ecd9a6'; g.fillRect(0, 0, W, H); const r = rng(21);
  for (let i = 0; i < 2600; i++) { g.fillStyle = ['#dcc283', '#f6e8c2', '#cdb070', '#efdcaa', '#e2c98e'][i % 5]; g.save(); g.translate(r() * W, r() * H); g.rotate(r() * PI); g.fillRect(-9, -1.5, 18, 3); g.restore(); } }, [3, 2.5]);
const soilTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#7a5434'; g.fillRect(0, 0, W, H); const r = rng(31);
  for (let i = 0; i < 4200; i++) { g.fillStyle = ['#6a4628', '#8a6240', '#5e3e22', '#93694a'][i % 4]; g.beginPath(); g.arc(r() * W, r() * H, 1.5 + r() * 3.5, 0, 7); g.fill(); } }, [1.2, 1.2]);
const graniteTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#9aa3ad'; g.fillRect(0, 0, W, H); const r = rng(41);
  for (let i = 0; i < 5000; i++) { g.fillStyle = ['#7d8792', '#b9c1ca', '#5f6872', '#d3d9df', '#8c96a1'][i % 5]; g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 3); } });
const hayTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#c9b35c'; g.fillRect(0, 0, W, H); const r = rng(51);
  for (let i = 0; i < 2400; i++) { g.strokeStyle = ['#e3cf7a', '#a8943e', '#d8c26a', '#9fae58', '#efe09a'][i % 5]; g.lineWidth = 2 + r() * 2; const x = r() * W, y = r() * H, a = r() * PI; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 28, y + Math.sin(a) * 28); g.stroke(); } });
// Gitterstäbe als Geometrie (kein Alpha-Gitter → kein Flackern): Feld der Länge len entlang 'x' oder 'z', Höhe h
function bars(len, h, axis, sp = 0.032, r = 0.0026, skip = null) { const gs = []; const n = Math.max(2, Math.round(len / sp));
  for (let i = 1; i < n; i++) { const s = -len / 2 + i * len / n; if (skip && s > skip[0] && s < skip[1]) continue; const g = new THREE.CylinderGeometry(r, r, h, 5); g.translate(axis === 'x' ? s : 0, h / 2, axis === 'x' ? 0 : s); gs.push(g); }
  for (const y of [h * 0.5]) { const g = new THREE.BoxGeometry(axis === 'x' ? len : 0.006, 0.006, axis === 'x' ? 0.006 : len); g.translate(0, y, 0); gs.push(g); }
  return mergeGeometries(gs.map(g => g.toNonIndexed())); }

export function buildGehege(R, O) {
  const { x0, x1, z0, z1, yb, fy, wh } = KG, cx = KC.x, cz = KC.z, w = x1 - x0, d = z1 - z0;
  const woodM = mat('#ffffff', { map: woodTex() }), woodD = mat('#ffffff', { map: woodTex('#c99a63', 5) }), barM = mat('#5d6470'), railM = mat('#b8875a');
  const K = O.kg = {};
  // --- Boden: Holzplatte + Einstreu (Stroh-Pellets) ---------------------------------------------------------------
  K.floor = group(R, [cx, yb, cz]);
  add(K.floor, boxB(w, fy - yb - 0.008, d), woodD, [0, 0, 0], 0, 1, { group: 'kgFloor' });
  add(K.floor, boxB(w - 0.03, 0.008, d - 0.03), mat('#ffffff', { map: strawTex() }), [0, fy - yb - 0.008, 0], 0, 1, { group: 'kgStraw', cast: false });
  // --- Wände: Eckpfosten + Mittelpfosten, Holzsockel (12 cm) + Gitterfeld, Handlauf oben ------------------------------
  const PH = wh + 0.02;
  const postXZ = [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [cx, z0], [cx, z1], [x0, cz], [x1, KDOOR.z0 - 0.02], [x1, KDOOR.z1 + 0.02]];
  K.posts = postXZ.map(([x, z]) => add(R, boxB(0.04, PH, 0.04), railM, [x, fy, z], 0, 1, { group: 'kgPost' }));
  const SOCK = 0.12;
  K.walls = [];
  const wall = (ax, ay, bx, by, k, skip) => { const len = Math.hypot(bx - ax, by - ay), axis = Math.abs(bx - ax) > 0.01 ? 'x' : 'z';
    const g = group(R, [(ax + bx) / 2, fy, (ay + by) / 2]);
    add(g, boxB(axis === 'x' ? len : 0.022, SOCK, axis === 'x' ? 0.022 : len), woodM, [0, 0, 0], 0, 1, { group: 'kgSock' + k });
    const bg = bars(len - 0.02, wh - SOCK - 0.012, axis, 0.032, 0.0026, skip); bg.translate(0, SOCK, 0); add(g, bg, barM, [0, 0, 0], 0, 1, { group: 'kgBars' + k, cast: false });
    add(g, boxB(axis === 'x' ? len + 0.03 : 0.032, 0.022, axis === 'x' ? 0.032 : len + 0.03), railM, [0, wh - 0.012 + k * 0.0015, 0], 0, 1, { group: 'kgRail' + k });
    K.walls.push(g); return g; };
  wall(x0, z0, x1, z0, 0); wall(x0, z0, x0, z1, 1); wall(x0, z1, x1, z1, 2);
  // Vorderwand (x1) in zwei Stücken neben der Tür
  wall(x1, z0, x1, KDOOR.z0 - 0.02, 3); wall(x1, KDOOR.z1 + 0.02, x1, z1, 4);
  // Tür: Rahmen + Stäbe, Scharnier bei z0 (öffnet nach außen +x)
  K.door = group(R, [x1, fy, KDOOR.z0]); { const dl = KDOOR.z1 - KDOOR.z0;
    const dg = group(K.door, [0, 0, dl / 2]);
    add(dg, boxB(0.024, SOCK, dl - 0.01), woodM, [0, 0, 0], 0, 1, { group: 'kgDoor' });
    const bg = bars(dl - 0.02, wh - SOCK - 0.012, 'z'); bg.translate(0, SOCK, 0); add(dg, bg, barM, [0, 0, 0], 0, 1, { group: 'kgDoorB', cast: false });
    add(dg, boxB(0.03, 0.02, dl), railM, [0, wh - 0.02, 0], 0, 1, { group: 'kgDoorR' });
    for (const s of [-1, 1]) add(dg, boxB(0.03, wh - 0.02, 0.022), railM, [0, 0, s * (dl / 2 - 0.011)], 0, 1, { group: 'kgDoorR' }); }
  // Schloss an der Tür (vorne, Riegelseite bei z1)
  K.lock = group(R, [x1 + 0.03, fy + wh * 0.66, KDOOR.z1 - 0.01], [0, 0, 0], 1.3);
  add(K.lock, boxB(0.022, 0.05, 0.06), mat('#d9b04a'), [0, -0.05, 0], [0, PI / 2, 0], 1, { group: 'kgLockB' });
  add(K.lock, new THREE.TorusGeometry(0.02, 0.005, 8, 18, PI), mat('#c9ccd2'), [0, 0, 0], [0, PI / 2, 0], 1, { group: 'kgLockS' });
  add(K.lock, new THREE.CircleGeometry(0.007, 12), mat('#2f343c'), [0.012, -0.028, 0], [0, PI / 2, 0], 1, { group: 'kgLockK', cast: false, noPass: true });
  K.latch = add(R, boxB(0.014, 0.022, 0.05), mat('#8a9099'), [x1 + 0.016, fy + wh * 0.5, KDOOR.z1 + 0.01], 0, 1, { group: 'kgLatch' });
  // --- Gitterdeckel (senkt sich) ----------------------------------------------------------------------------------
  K.lid = group(R, [cx, fy + wh + 0.012, cz]);
  { const gs = []; const nX = Math.round(w / 0.05), nZ = Math.round(d / 0.05);
    for (let i = 1; i < nX; i++) { const g = new THREE.CylinderGeometry(0.0024, 0.0024, d - 0.02, 5).rotateX(PI / 2); g.translate(-w / 2 + i * w / nX, 0.004, 0); gs.push(g); }
    for (let j = 1; j < nZ; j++) { const g = new THREE.CylinderGeometry(0.0024, 0.0024, w - 0.02, 5).rotateZ(PI / 2); g.translate(0, 0.009, -d / 2 + j * d / nZ); gs.push(g); }
    add(K.lid, mergeGeometries(gs.map(g => g.toNonIndexed())), barM, [0, 0, 0], 0, 1, { group: 'kgLidB', cast: false });
    for (const [px, pz, sw, sd] of [[0, -d / 2 + 0.012, w + 0.02, 0.024], [0, d / 2 - 0.012, w + 0.02, 0.024], [-w / 2 + 0.012, 0, 0.024, d - 0.024], [w / 2 - 0.012, 0, 0.024, d - 0.024], [0, 0, 0.022, d - 0.04]]) add(K.lid, boxB(sw, 0.016, sd), mat('#4a515c'), [px, 0, pz], 0, 1, { group: 'kgLidF' }); }
  // --- Etage mit Beinen + Rampe -----------------------------------------------------------------------------------
  { const ew = ETA.x1 - ETA.x0, ed = ETA.z1 - ETA.z0, ex = (ETA.x0 + ETA.x1) / 2, ez = (ETA.z0 + ETA.z1) / 2;
    K.etaLegs = [[ETA.x0 + 0.03, ETA.z0 + 0.03], [ETA.x1 - 0.03, ETA.z0 + 0.03], [ETA.x1 - 0.03, ETA.z1 - 0.03], [ETA.x0 + 0.03, ETA.z1 - 0.03]].map(([x, z]) => add(R, boxB(0.035, ETA.h, 0.035), railM, [x, fy, z], 0, 1, { group: 'kgEtaL' }));
    K.eta = group(R, [ex, fy + ETA.h, ez]);
    add(K.eta, boxB(ew, 0.022, ed), woodM, [0, -0.022, 0], 0, 1, { group: 'kgEta' });
    add(K.eta, boxB(ew - 0.03, 0.006, ed - 0.03), mat('#ffffff', { map: strawTex() }), [0, 0.0, 0], 0, 1, { group: 'kgEtaS', cast: false });
    for (const [px, pz, sw, sd] of [[0, ed / 2 - 0.008, ew, 0.016], [-ew / 2 + 0.008, 0, 0.016, ed - 0.03]]) add(K.eta, boxB(sw, 0.04, sd), woodD, [px, 0, pz], 0, 1, { group: 'kgEtaE' });
    // Rampe: hohes Ende an der Etage, tiefes Ende auf dem Boden (Richtung +x), Querleisten
    const rl = Math.hypot(RAMP.x1 - RAMP.x0, ETA.h), ang = Math.atan2(ETA.h, RAMP.x1 - RAMP.x0), rd = RAMP.z1 - RAMP.z0;
    K.ramp = group(R, [RAMP.x1, fy + 0.004, (RAMP.z0 + RAMP.z1) / 2], [0, 0, -ang]);
    K.rampIn = group(K.ramp, [0, 0, 0]);
    add(K.rampIn, new THREE.BoxGeometry(rl, 0.016, rd).translate(-rl / 2, 0.008, 0), woodM, [0, 0, 0], 0, 1, { group: 'kgRamp' });
    for (let k = 1; k < 7; k++) add(K.rampIn, boxB(0.012, 0.01, rd - 0.02), woodD, [-k * rl / 7, 0.016, 0], 0, 1, { group: 'kgRampL', cast: false });
    K.rampL = rl; K.rampAng = ang; }
  // --- Wassernapf (kommt mit dem Boden) ------------------------------------------------------------------------------
  K.water = group(R, [WAT.x, fy, WAT.z]);
  add(K.water, new THREE.CylinderGeometry(0.07, 0.06, 0.045, 24).translate(0, 0.0225, 0), mat('#e9e6e0'), [0, 0, 0], 0, 1, { group: 'kgWat' });
  add(K.water, new THREE.CylinderGeometry(0.058, 0.058, 0.004, 24), mat('#8fd0ea'), [0, 0.038, 0], 0, 1, { group: 'kgWatW', cast: false });
  // --- Heuraufe an der Rückwand: Rückbrett, Seitenteile, Stäbe vorne schräg, Dach; Heu füllt sich --------------------
  K.hay = {}; { const H0 = fy + 0.12, hw = HAY.w;
    K.hay.back = group(R, [HAY.x, H0, KG.z0 + 0.02]); add(K.hay.back, boxB(hw, 0.24, 0.018), woodM, [0, 0, 0], 0, 1, { group: 'kgHayBk' });
    K.hay.sides = [-1, 1].map(s => { const g = group(R, [HAY.x + s * (hw / 2 - 0.009), H0, KG.z0 + 0.02]);
      const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.13, 0.08); sh.lineTo(0.13, 0.22); sh.lineTo(0, 0.24); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.018, bevelEnabled: false }); geo.rotateY(-PI / 2); geo.translate(0.009, 0, 0); add(g, geo, woodD, [0, 0, 0], 0, 1, { group: 'kgHayS' + s }); return g; });
    K.hay.bars = group(R, [HAY.x, H0, KG.z0 + 0.02]);
    { const gs = []; for (let i = 0; i < 8; i++) { const x = -hw / 2 + 0.03 + i * (hw - 0.06) / 7; const a = new THREE.Vector3(x, 0.01, 0.01), b = new THREE.Vector3(x, 0.22, 0.13);
        const g = new THREE.CylinderGeometry(0.003, 0.003, a.distanceTo(b), 6); g.translate(0, a.distanceTo(b) / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); g.translate(a.x, a.y, a.z); gs.push(g); }
      const tb = new THREE.BoxGeometry(hw - 0.02, 0.012, 0.012); tb.translate(0, 0.222, 0.13); gs.push(tb);
      add(K.hay.bars, mergeGeometries(gs.map(g => g.toNonIndexed())), mat('#7a828e'), [0, 0, 0], 0, 1, { group: 'kgHayBar', cast: false }); }
    K.hay.roof = group(R, [HAY.x, H0 + 0.24, KG.z0 + 0.02]); add(K.hay.roof, boxB(hw + 0.03, 0.016, 0.16), railM, [0, 0, 0.07], [0.12, 0, 0], 1, { group: 'kgHayR' });
    K.hay.fill = group(R, [HAY.x, H0, KG.z0 + 0.03]);
    { const hm = new THREE.MeshLambertMaterial({ map: hayTex() }); const hs = new THREE.Shape(); hs.moveTo(0, 0.008); hs.lineTo(0.09, 0.07); hs.lineTo(0.11, 0.2); hs.lineTo(0.0, 0.215); hs.closePath();
      const hg = new THREE.ExtrudeGeometry(hs, { depth: hw - 0.05, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 }); hg.rotateY(-PI / 2); hg.translate((hw - 0.05) / 2, 0, 0);
      add(K.hay.fill, hg, hm, [0, 0, 0], 0, 1, { group: 'kgHayF', cast: false });
      for (let k = 0; k < 7; k++) add(K.hay.fill, new THREE.CylinderGeometry(0.0016, 0.0016, 0.08, 4), mat(['#d9c26a', '#b8a24c', '#e6d07a'][k % 3]), [-hw / 2 + 0.04 + k * 0.04, 0.2 + (k % 2) * 0.02, 0.1 + (k % 3) * 0.01], [0.6 + k * 0.2, 0, 0.5 - k * 0.15], 1, { group: 'kgHayH', cast: false }); }
    // Heuhalme, die beim Befüllen hineinfallen
    K.hayDrop = []; const r = rng(77); for (let k = 0; k < 18; k++) { const m = add(R, new THREE.CylinderGeometry(0.0018, 0.0018, 0.07, 4), mat(['#d9c26a', '#c9b45a', '#e6d07a'][k % 3]), [0, 0, 0], 0, 1, { group: 'kgHayD', cast: false }); m.userData = { dx: (r() - 0.5) * (hw - 0.08), dz: 0.05 + r() * 0.06, d: r() * 0.5, s: r() * 9 }; m.visible = false; K.hayDrop.push(m); } }
  // --- Buddelkiste: Boden, 4 Wände, Erde steigt, Erdkrümel ----------------------------------------------------------
  K.dig = {}; { const bw = DIG.x1 - DIG.x0, bd = DIG.z1 - DIG.z0, bx = (DIG.x0 + DIG.x1) / 2, bz = (DIG.z0 + DIG.z1) / 2;
    K.dig.base = group(R, [bx, fy + 0.002, bz]); add(K.dig.base, boxB(bw, 0.014, bd), woodD, [0, 0, 0], 0, 1, { group: 'kgDigB' });
    K.dig.walls = [[0, -bd / 2 + 0.009, bw, 0.018], [bw / 2 - 0.009, 0, 0.018, bd - 0.036], [0, bd / 2 - 0.009, bw, 0.018], [-bw / 2 + 0.009, 0, 0.018, bd - 0.036]].map(([px, pz, sw, sd], k) => {
      const g = group(R, [bx + px, fy + 0.002, bz + pz]); add(g, boxB(sw, DIG.h + k * 0.002, sd), mat('#ffffff', { map: woodTex('#d9a56a', 7 + k) }), [0, 0, 0], 0, 1, { group: 'kgDigW' + k }); return g; });
    K.dig.soil = group(R, [bx, fy + 0.016, bz]); add(K.dig.soil, boxB(bw - 0.036, 1, bd - 0.036), [mat('#6a4628'), mat('#6a4628'), mat('#ffffff', { map: soilTex() }), mat('#6a4628'), mat('#6a4628'), mat('#6a4628')], [0, 0, 0], 0, 1, { group: 'kgSoil', cast: false });
    K.dig.mound = add(R, new THREE.SphereGeometry(1, 18, 10, 0, PI * 2, 0, PI / 2), mat('#ffffff', { map: soilTex() }), [bx + 0.05, fy + 0.016 + 0.1, bz - 0.04], 0, [0.09, 0.03, 0.07], { group: 'kgSoilM', cast: false });
    K.crumbs = []; const r = rng(88); for (let k = 0; k < 26; k++) { const m = add(R, new THREE.DodecahedronGeometry(1, 0), mat(['#6a4628', '#8a6240', '#5e3e22'][k % 3]), [0, 0, 0], 0, 0.006 + r() * 0.005, { group: 'kgCrumb', cast: false }); m.userData = { a: (r() - 0.5) * 1.6, v: 0.5 + r() * 0.6, d: r(), s: r() * 9 }; m.visible = false; K.crumbs.push(m); }
    K.chips = []; for (let k = 0; k < 22; k++) { const m = add(R, new THREE.BoxGeometry(0.016, 0.003, 0.006), mat(['#dcc283', '#f6e8c2', '#cdb070'][k % 3]), [0, 0, 0], 0, 1, { group: 'kgChip', cast: false }); m.userData = { a: (r() - 0.5) * 1.6, v: 0.4 + r() * 0.5, d: r(), s: r() * 9 }; m.visible = false; K.chips.push(m); } }
  // --- Versteck: Holzhaus mit zwei Ausgängen (an beiden x-Enden), flaches Dach ---------------------------------------
  K.hide = {}; { const hw = HIDE.x1 - HIDE.x0, hd = HIDE.z1 - HIDE.z0, hx = (HIDE.x0 + HIDE.x1) / 2, hz = (HIDE.z0 + HIDE.z1) / 2, hh = HIDE.h, t = 0.018;
    const hm = mat('#ffffff', { map: woodTex('#e8c896', 9) }), hm2 = mat('#ffffff', { map: woodTex('#d6ae78', 10) });
    K.hide.floor = group(R, [hx, fy + 0.002, hz]); add(K.hide.floor, boxB(hw, 0.008, hd), hm2, [0, 0, 0], 0, 1, { group: 'kgHideF', cast: false });
    // Längswände (z0, z1) massiv, Stirnwände (x0, x1) mit Bogen-Ausgang (echtes Loch)
    const endWall = (sgn) => { const s = new THREE.Shape(); s.moveTo(-hd / 2, 0); s.lineTo(hd / 2, 0); s.lineTo(hd / 2, hh); s.lineTo(-hd / 2, hh); s.closePath();
      const p = new THREE.Path(); p.moveTo(-0.07, 0); p.lineTo(-0.07, 0.09); p.absarc(0, 0.09, 0.07, PI, 0, true); p.lineTo(0.07, 0); p.closePath(); s.holes.push(p);
      const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 16 }); g.rotateY(PI / 2); g.translate(-t / 2, 0, 0); return g; };
    K.hide.walls = [];
    for (const s of [-1, 1]) { const g = group(R, [hx + s * (hw / 2 - t / 2), fy + 0.002, hz]); add(g, endWall(s), hm, [0, 0, 0], 0, 1, { group: 'kgHideE' + s }); K.hide.walls.push(g); }
    for (const s of [-1, 1]) { const g = group(R, [hx, fy + 0.002, hz + s * (hd / 2 - t / 2)]); add(g, boxB(hw - 2 * t, hh, t), hm, [0, 0, 0], 0, 1, { group: 'kgHideL' + s }); K.hide.walls.push(g); }
    K.hide.roof = group(R, [hx, fy + 0.002 + hh, hz]); add(K.hide.roof, boxB(hw + 0.04, 0.02, hd + 0.04), mat('#ffffff', { map: woodTex('#b98a55', 12) }), [0, 0, 0], 0, 1, { group: 'kgHideR' });
    add(K.hide.roof, boxB(hw - 0.04, 0.006, hd - 0.03), mat('#ffffff', { map: strawTex() }), [0, 0.02, 0], 0, 1, { group: 'kgHideRS', cast: false }); }
  // --- Kühlplatte (Granit) -------------------------------------------------------------------------------------
  K.cool = group(R, [COOL.x, fy + 0.002, COOL.z]);
  add(K.cool, new THREE.BoxGeometry(COOL.w, COOL.t, COOL.d, 1, 1, 1).translate(0, COOL.t / 2, 0), mat('#ffffff', { map: graniteTex() }), [0, 0, 0], 0, 1, { group: 'kgCool' });
  K.frost = []; for (let k = 0; k < 10; k++) { const m = add(R, new THREE.OctahedronGeometry(0.008, 0), new THREE.MeshBasicMaterial({ color: '#d8f2ff' }), [0, 0, 0], 0, 1, { group: 'kgFrost', cast: false, noPass: true }); m.userData.noPass = true; m.visible = false; K.frost.push(m); }
  // --- kleiner Zoohandel-Käfig (Anfang): Kunststoffwanne + Gitteraufsatz -------------------------------------------
  K.cage = group(R, [SCAGE.x, 0, SCAGE.z]); { const { w: cw, d: cd, h: chh } = SCAGE;
    add(K.cage, boxB(cw, 0.08, cd), mat('#5aa6c8'), [0, 0.004, 0], 0, 1, { group: 'scTray' });
    add(K.cage, boxB(cw - 0.03, 0.006, cd - 0.03), mat('#ffffff', { map: strawTex() }), [0, 0.04, 0], 0, 1, { group: 'scStraw', cast: false });
    for (const s of [-1, 1]) { const g = bars(cw, chh - 0.08, 'x', 0.028, 0.0022); g.translate(0, 0.08, s * cd / 2); add(K.cage, g, mat('#c9ccd2'), [0, 0, 0], 0, 1, { group: 'scBars', cast: false });
      const g2 = bars(cd, chh - 0.08, 'z', 0.028, 0.0022); g2.translate(s * cw / 2, 0.08, 0); add(K.cage, g2, mat('#c9ccd2'), [0, 0, 0], 0, 1, { group: 'scBars', cast: false }); }
    const gs = []; for (let i = 1; i < 16; i++) { const g = new THREE.CylinderGeometry(0.0022, 0.0022, cd, 5).rotateX(PI / 2); g.translate(-cw / 2 + i * cw / 16, chh, 0); gs.push(g); }
    for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(cw, 0.006, 0.006); g.translate(0, chh, s * cd / 2); gs.push(g); const g2 = new THREE.BoxGeometry(0.006, 0.006, cd); g2.translate(s * cw / 2, chh, 0); gs.push(g2); }
    add(K.cage, mergeGeometries(gs.map(g => g.toNonIndexed())), mat('#c9ccd2'), [0, 0, 0], 0, 1, { group: 'scTop', cast: false });
    add(K.cage, new THREE.CylinderGeometry(0.03, 0.026, 0.02, 14).translate(0, 0.01, 0), mat('#f2a65a'), [0.15, 0.044, -0.07], 0, 1, { group: 'scBowl' }); }
  return K;
}
