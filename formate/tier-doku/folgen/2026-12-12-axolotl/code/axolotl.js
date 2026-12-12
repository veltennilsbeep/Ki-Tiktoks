// Tier-Doku #15 – Axolotl: Altbau-Dachgeschoss mitten in der Stadt.
// Innen: Arbeitszimmer unterm Dach (Kniestock, Dachschrägen 45°, zwei Dachfenster, Giebelfenster über das Nachbardach).
// Außen: Altbau-Zeilen beidseits einer Straße, Hinterhöfe mit Bäumen, Querstraßen, Kirchturm, Fernsehturm, Horizont-Ring.
// Bauten: Becken (Unterschrank, Glas, Wasser), Sandboden, Kühlung (2 Lüfter + Kühlgerät), Schattenecke (Steinhöhle, Tonröhre,
// Schwimmpflanzen), Schwammfilter (statt starkem Filter), Futterstelle (Schale + Pinzette).
// Einheiten = Meter. Dachboden y = FY. Firstrichtung = z. Straße bei +x.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
function addS(parent, geo, material, pos, rot = [0, 0, 0], scl = 1, key = 'static', opts = {}) { const m = add(parent, geo, material, pos, rot, scl, opts); m.userData.merge = key; return m; }
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
function prismZ(w, h, d) { // Dachprisma: Breite w (x), Höhe h, Länge d (z), Unterkante y=0
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
function shapeGeo(pts, holes, t) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath();
  holes.forEach(([a, b, c, d]) => { const p = new THREE.Path(); p.moveTo(a, b); p.lineTo(a, d); p.lineTo(c, d); p.lineTo(c, b); p.closePath(); s.holes.push(p); });
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); }
const PI = Math.PI;
export const FY = 15.0;                                   // Dachgeschoss-Boden
export const ROOM = { x0: -2.6, x1: 2.6, z0: -3.0, z1: 3.0, knee: 1.0, ceil: 2.6, flat: 1.0 };
export const CAB = { x0: -0.52, x1: 0.52, z0: -2.96, z1: -2.5, h: 0.75 };        // Unterschrank
export const TANK = { x0: -0.5, x1: 0.5, z0: -2.94, z1: -2.52, y: FY + 0.75, h: 0.45, wl: 0.4 };   // Becken (y = Oberkante Schrank)
export const TB = TANK.y + 0.022;                          // Glasboden (innen)
export const SAND = 0.03;                                  // Sandschicht
export const GYT = TB + SAND;                              // Sandoberfläche
export const WTOP = TANK.y + 0.022 + TANK.wl;              // Wasseroberfläche
export const DESK = { x: 0.0, z: 2.45, w: 1.4, d: 0.65, h: 0.75 };                // Schreibtisch unter dem Giebelfenster
export const RWIN = [[-2.15, -1.15], [0.55, 1.55]];        // Dachfenster (+x-Schräge), z-Bereiche, u 0.45..1.45 entlang der Schräge
export const BLOCKS = [];
const WALLC = ['#f2d7b6', '#cfe0ef', '#f3e6a8', '#e9c4c8', '#d8e8cf', '#efe1cc', '#f6c9a8', '#d9d2ec', '#e8d3e8', '#f0dcc0'];
const ROOFC = ['#b5502a', '#7d8aa6', '#c4692d', '#8f6a72', '#5f6b7d', '#a85a3a'];
const facadeTex = (base, cols, rows) => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const rh = h / rows, cw = w / cols;
  for (let r = 0; r < rows; r++) { g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(0, r * rh + rh - 6, w, 6);
    for (let c = 0; c < cols; c++) { const x = c * cw + cw * 0.27, y = r * rh + rh * 0.2, ww = cw * 0.46, hh = rh * 0.6;
      g.fillStyle = '#ffffff'; g.fillRect(x - 5, y - 5, ww + 10, hh + 10); g.fillStyle = r % 3 === 1 && c % 2 ? '#a9cce3' : '#8fbad6'; g.fillRect(x, y, ww, hh);
      g.fillStyle = '#ffffff'; g.fillRect(x + ww / 2 - 2, y, 4, hh); g.fillRect(x, y + hh * 0.3, ww, 4);
      g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(x - 8, y + hh + 5, ww + 16, 7); } }
});
const roofTex = col => canvasTex(128, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 3); });

export function buildWorld(scene) {
  const O = {};
  const R = rng(15);
  const statics = new THREE.Group(); scene.add(statics);
  const NC = { cast: false };
  const dark = mat('#3f4450');

  // ================= Boden + Straßen =================
  const ground = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#cfc8bc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#bdb6aa'; g.lineWidth = 3; for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } }, [160, 160]);
  add(scene, new THREE.PlaneGeometry(700, 700), mat('#ffffff', { map: ground }), [0, 0, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'ground', noPass: true });
  const roadTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#7d7f86'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f0ea'; for (let y = 10; y < h; y += 128) g.fillRect(w / 2 - 5, y, 10, 64); }, [1, 60]);
  const roadM = mat('#ffffff', { map: roadTex });
  // Hauptstraße entlang z bei x = 9 (Breite 7), Parallelstraße hinten bei x = -36
  for (const x of [9, -36]) add(scene, new THREE.PlaneGeometry(7, 600), roadM, [x, 0.03, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'road', noPass: true });
  const roadTex2 = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#7d7f86'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f0ea'; for (let x = 10; x < w; x += 128) g.fillRect(x, h / 2 - 5, 64, 10); }, [60, 1]);
  for (const z of [-44, 44]) add(scene, new THREE.PlaneGeometry(600, 7), mat('#ffffff', { map: roadTex2 }), [0, 0.035, z], [-PI / 2, 0, 0], 1, { cast: false, group: 'road2', noPass: true });

  const crowns = ['#6fae62', '#79b866', '#6aa85e', '#83c06e'].map(c => mat(c));
  const trunkM = mat('#7a5a3c');
  const tree = (x, z, r, k, th = 3.2) => { addS(statics, new THREE.CylinderGeometry(0.18, 0.25, th, 10), trunkM, [x, th / 2, z], 0, 1, 'trunk'); addS(statics, new THREE.SphereGeometry(r, 18, 12), crowns[k % 4], [x, th + r * 0.6, z], 0, [1, 0.9, 1], 'crown' + (k % 4)); };

  // ================= Altbau-Zeilen =================
  const roofMs = ROOFC.map(c => { const t = roofTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3); return new THREE.MeshLambertMaterial({ color: '#ffffff', map: t }); });
  let hi = 0;
  // Haus: Front zur Straße (dir = +1: Front bei x1, dir = -1: Front bei x0). Box x0..x1, z0..z1, Traufe eave, Satteldach mit First entlang z.
  const house = (x0, x1, z0, z1, eave, i, key) => { const c = WALLC[i % WALLC.length], w = x1 - x0, d = z1 - z0, floors = Math.max(3, Math.round(eave / 3.1));
    const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: facadeTex(c, 3, floors) }); fm.map.wrapS = THREE.RepeatWrapping; fm.map.repeat.set(Math.max(1, Math.round(d / 4.5)), 1);
    const sm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: facadeTex(c, 3, floors) }); sm.map.wrapS = THREE.RepeatWrapping; sm.map.repeat.set(Math.max(1, Math.round(w / 4.5)), 1);
    addS(statics, boxB(w, eave, d), [fm, fm, mat(c), mat(c), sm, sm], [(x0 + x1) / 2, 0, (z0 + z1) / 2], 0, 1, key + 'h' + (i % 10), NC);
    const rh = w / 2 * 0.95; addS(statics, prismZ(w + 0.6, rh, d), roofMs[i % 6], [(x0 + x1) / 2, eave - 0.3 * 0.95, (z0 + z1) / 2], 0, 1, key + 'r' + (i % 6), NC);
    if (i % 3 === 0) addS(statics, boxB(0.7, 1.6, 0.7), mat('#a85a3a'), [(x0 + x1) / 2 + w * 0.18, eave + rh * 0.4, z0 + d * 0.3], 0, 1, 'chim', NC);
    BLOCKS.push([x0, x1, 0, eave + rh, z0, z1]); hi++; };
  // Zeilen: [x0, x1, Hausnummer-Versatz]; z läuft von -120 bis 120, Unterbrechung durch Querstraßen bei ±44
  const row = (x0, x1, key, seed, skipOurs) => { const r = rng(seed); let z = -122;
    while (z < 122) { let w = 7 + Math.floor(r() * 4); if (z < -47.5 && z + w > -47.5) w = -47.5 - z; if (z < 40.5 && z + w > 40.5) w = 40.5 - z;
      if (z >= -47.5 && z < -40.5) { z = -40.5; continue; } if (z >= 40.5 && z < 47.5) { z = 47.5; continue; }
      if (skipOurs && z + w > -3.3 && z < 3.3) { // unser Haus + Nachbarn passend anschließen
        if (z < -3.3) { house(x0, x1, z, -3.3, 15.88, hi, key); } z = 3.3; house(x0, x1, 3.3, 3.3 + 8, 12.0, hi, key); z = 11.3; continue; }
      house(x0, x1, z, z + w, 12.5 + Math.floor(r() * 4) * 1.5, hi, key); z += w; } };
  row(-3.0, 3.0, 'a', 3, true);             // unsere Zeile (Front zur Straße bei x = 3)
  row(15.0, 27.0, 'b', 7, false);           // gegenüber
  row(-29.0, -17.0, 'c', 11, false);        // hinter dem Hof
  row(-57.0, -43.0, 'd', 17, false);        // jenseits der Parallelstraße
  row(41.0, 55.0, 'e', 23, false);          // zweite Reihe gegenüber
  // Hinterhof zwischen x = -17 und -3: Bäume, Fahrradständer, Mülltonnen, Wiese
  const lawn = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#93c874' : '#9fd07e'; g.fillRect(0, i * h / 8, w, h / 8 + 1); } }, [6, 40]);
  add(scene, new THREE.PlaneGeometry(13, 240), mat('#ffffff', { map: lawn }), [-10, 0.02, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'lawn', noPass: true });
  for (let z = -110; z < 120; z += 13) { tree(-10 + (Math.abs(z) % 3) * 1.5, z, 2.4, Math.abs(z) % 4, 4.2); if (Math.abs(z) % 2) addS(statics, boxB(1.4, 1.1, 0.8), mat('#5f8f5a'), [-5, 0, z + 4], 0, 1, 'bin'); }
  // Straße: Bäume, Laternen, geparkte Autos, Gehwege
  const walkM = mat('#d9d3c8');
  for (const x of [4.0, 14.0]) addS(statics, boxB(2.0, 0.1, 240), walkM, [x, 0, 0], 0, 1, 'walk', NC);
  const carCols = ['#4f8fd6', '#e0574b', '#f2c14e', '#7fbf7f', '#e9e9ef', '#9b7fd0'];
  for (let z = -112; z < 116; z += 9) { if (Math.abs(z) > 40 && Math.abs(z) < 48) continue;
    if (Math.abs(z) % 18 < 9) tree(13.6, z + 2, 1.6, Math.abs(z) % 4, 3.6); else addS(statics, new THREE.CylinderGeometry(0.08, 0.1, 5, 10), dark, [4.6, 2.5, z], 0, 1, 'lamp');
    const k = Math.abs(Math.round(z / 9)); if (k % 3 !== 1) { const cx = 6.4, cz = z + 4; addS(statics, boxB(1.8, 0.75, 4), mat(carCols[k % 6]), [cx, 0.3, cz], 0, 1, 'car' + (k % 6)); addS(statics, boxB(1.65, 0.6, 2.2), mat('#9cc4e0'), [cx, 1.05, cz - 0.2], 0, 1, 'carW');
      for (const [wx, wz] of [[0.85, 1.3], [-0.85, 1.3], [0.85, -1.3], [-0.85, -1.3]]) addS(statics, new THREE.CylinderGeometry(0.34, 0.34, 0.25, 14), mat('#2f2f37'), [cx + wx, 0.34, cz + wz], [0, 0, PI / 2], 1, 'carT'); } }
  // Kirchturm + Fernsehturm + Horizont-Ring
  { const ch = group(statics, [-30, 0, 70]); addS(ch, boxB(7, 30, 7), mat('#d9c9a8'), [0, 0, 0], 0, 1, 'church'); addS(ch, new THREE.ConeGeometry(5.2, 14, 4).translate(0, 7, 0), mat('#5f8f7a'), [0, 30, 0], [0, PI / 4, 0], 1, 'churchR'); BLOCKS.push([-33.5, -26.5, 0, 44, 66.5, 73.5]); }
  { const tv = group(statics, [120, 0, -150]); addS(tv, new THREE.CylinderGeometry(2.0, 3.2, 120, 16).translate(0, 60, 0), mat('#e9e9ef'), [0, 0, 0], 0, 1, 'tv'); addS(tv, new THREE.SphereGeometry(9, 20, 14), mat('#b9c4d0'), [0, 100, 0], 0, 1, 'tvK'); addS(tv, new THREE.CylinderGeometry(0.6, 0.6, 30, 8).translate(0, 15, 0), mat('#e0574b'), [0, 109, 0], 0, 1, 'tvA'); }
  for (let a = 0; a < 60; a++) { const ang = a / 60 * PI * 2, r = 165 + (a % 3) * 14, x = Math.cos(ang) * r, z = Math.sin(ang) * r;
    const g = group(statics, [x, 0, z], [0, -ang, 0]); const h = 14 + (a % 5) * 4, c = WALLC[a % WALLC.length];
    const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: facadeTex(c, 4, Math.round(h / 3.1)) }); fm.map.wrapS = THREE.RepeatWrapping; fm.map.repeat.set(3, 1);
    addS(g, boxB(16, h, 22), [fm, fm, mat(c), mat(c), fm, fm], [0, 0, 0], 0, 1, 'hz' + a, NC);
    addS(g, prismZ(16.6, 5, 22), roofMs[a % 6], [0, h, 0], [0, PI / 2, 0], 1, 'hzr' + (a % 6), NC); }

  // ================= Unser Haus außen (wird innen ausgeblendet) =================
  { const c = '#f3e6cf', d = 6.6;
    const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: facadeTex(c, 3, 5) }); fm.map.wrapS = THREE.RepeatWrapping; fm.map.repeat.set(1, 1);
    O.shell = group(scene); O.shell.userData.lineGroup = 'shell';
    add(O.shell, boxB(6.0, FY + 0.88, d), [fm, fm, mat(c), mat(c), fm, fm], [0, 0, 0], 0, 1, { group: 'shell' });
    add(O.shell, prismZ(6.6, 3.3, d), roofMs[0], [0, FY + 0.58, 0], 0, 1, { group: 'shellR' });
    // Dachfenster außen (dunkles Glas) auf der +x-Schräge, leicht über der Dachfläche
    const gl = mat('#4f7fa3');
    for (const [za, zb] of RWIN) { const u = 0.95, sx = 2.6 - u / Math.SQRT2 + 0.28 / Math.SQRT2 + 0.03, sy = FY + 1.0 + u / Math.SQRT2 + 0.28 / Math.SQRT2 + 0.03;
      add(O.shell, box(0.95, 0.04, zb - za), gl, [2.03, FY + 3.88 - 2.03 + 0.02, (za + zb) / 2], [0, 0, -PI / 4], 1, { group: 'rwinOut' }); }
    // Giebelfenster auf der Nordseite (über dem Nachbardach)
    add(O.shell, box(1.0, 1.2, 0.04), gl, [0, FY + 1.5, 3.32], 0, 1, { group: 'gwinOut' });
    BLOCKS.push([-3, 3, 0, FY + 3.9, -3.3, 3.3]); }

  // ================= Dachzimmer innen =================
  { const Rm = ROOM, t = 0.22;
    const wp = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f6efe2'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(210,190,160,0.22)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 9, h); }, [4, 2]);
    const wallM = mat('#ffffff', { map: wp }), slopeM = mat('#f4f0ea');
    const planks = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c8935d' : '#bf8a55'; g.fillRect(0, i * h / 8, w, h / 8); } g.fillStyle = 'rgba(0,0,0,0.1)'; for (let i = 0; i < 8; i++) g.fillRect(0, i * h / 8, w, 3); }, [3, 4]);
    add(scene, new THREE.PlaneGeometry(Rm.x1 - Rm.x0, Rm.z1 - Rm.z0), mat('#ffffff', { map: planks }), [0, FY, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'floor' });
    add(scene, new THREE.PlaneGeometry(2 * Rm.flat + 0.02, Rm.z1 - Rm.z0), slopeM, [0, FY + Rm.ceil, 0], [PI / 2, 0, 0], 1, { cast: false, group: 'ceil' });
    // Kniestock-Wände (x = ±2.6, 1 m hoch)
    for (const s of [-1, 1]) add(scene, boxB(t, Rm.knee + 0.02, Rm.z1 - Rm.z0 + 2 * t), wallM, [s * (Rm.x1 + t / 2), FY - 0.01, 0], 0, 1, { group: 'knee' + s });
    // Dachschrägen (Platten mit Fensterlöchern auf +x). Lokal: u entlang der Schräge (0..L), v entlang z.
    const L = 1.6 * Math.SQRT2;
    for (const s of [-1, 1]) { const holes = s > 0 ? RWIN.map(([za, zb]) => [0.45, za, 1.45, zb]) : [];
      const g = shapeGeo([[0, Rm.z0 - t], [L + 0.02, Rm.z0 - t], [L + 0.02, Rm.z1 + t], [0, Rm.z1 + t]], holes, 0.17);
      const ex = new THREE.Vector3(-s / Math.SQRT2, 1 / Math.SQRT2, 0), ey = new THREE.Vector3(0, 0, s), ez = new THREE.Vector3().crossVectors(ex, ey);
      const m4 = new THREE.Matrix4().makeBasis(ex, ey, ez).setPosition(s * Rm.x1, FY + Rm.knee, 0); g.applyMatrix4(m4);
      O['slope' + s] = add(scene, g, slopeM, [0, 0, 0], 0, 1, { group: 'slope' + s }); }
    // Dachfenster-Rahmen (weiß) innen, Leibung
    for (const [za, zb] of RWIN) { const fr = group(scene, [Rm.x1 - 0.95 / Math.SQRT2, FY + Rm.knee + 0.95 / Math.SQRT2, (za + zb) / 2], [0, 0, PI / 4]);
      for (const [px, pz, w, d] of [[-0.5, 0, 0.05, zb - za + 0.1], [0.5, 0, 0.05, zb - za + 0.1], [0, -(zb - za) / 2, 1.0, 0.05], [0, (zb - za) / 2, 1.0, 0.05]]) add(fr, box(w, 0.26, d), mat('#ffffff'), [px, 0.11, pz], 0, 1, { group: 'rwinF' });
      add(fr, box(0.025, 0.02, zb - za), mat('#ffffff'), [0, 0.2, 0], 0, 1, { group: 'rwinF' }); }
    // Giebelwände (z = ±3): Fünfeck, Nordseite mit Fenster
    const gp = [[Rm.x0 - t, -0.01], [Rm.x1 + t, -0.01], [Rm.x1 + t, Rm.knee], [Rm.flat + 0.02, Rm.ceil + 0.02], [-Rm.flat - 0.02, Rm.ceil + 0.02], [Rm.x0 - t, Rm.knee]].map(([x, y]) => [x, y + FY]);
    add(scene, shapeGeo(gp, [], t), wallM, [0, 0, Rm.z0 - t], 0, 1, { group: 'gableS' });
    add(scene, shapeGeo(gp, [[-0.5, FY + 0.95, 0.5, FY + 2.1]], t), wallM, [0, 0, Rm.z1], 0, 1, { group: 'gableN' });
    for (const [a, b, c2, d2] of [[-0.55, FY + 2.1, 0.55, FY + 2.15], [-0.55, FY + 0.9, 0.55, FY + 0.95], [-0.55, FY + 0.95, -0.5, FY + 2.1], [0.5, FY + 0.95, 0.55, FY + 2.1]]) add(scene, boxB(c2 - a, d2 - b, 0.06), mat('#ffffff'), [(a + c2) / 2, b, Rm.z1 - 0.025], 0, 1, { group: 'gwinF' });
    add(scene, boxB(0.03, 1.15, 0.04), mat('#ffffff'), [0, FY + 0.95, Rm.z1 + 0.11], 0, 1, { group: 'gwinF' });
    add(scene, boxB(1.1, 0.04, 0.26), mat('#ffffff'), [0, FY + 0.91, Rm.z1 - 0.1], 0, 1, { group: 'gwinB' });
    // Holzbalken (Pfetten/Sparren angedeutet) an der flachen Decke
    for (const z of [-1.5, 0, 1.5]) add(scene, box(2.04, 0.14, 0.14), mat('#a9774a'), [0, FY + Rm.ceil - 0.06, z], 0, 1, { group: 'beam' });
    // Möbel: Schreibtisch unter dem Giebelfenster, Stuhl, Regal am Kniestock, Sessel, Teppich, Pflanze, Heizkörper, Bilder, Lampe
    const wood = mat('#c99a63'), wood2 = mat('#b98552');
    const D = DESK; add(scene, boxB(D.w, 0.05, D.d), wood, [D.x, FY + D.h - 0.05, D.z], 0, 1, { group: 'desk' });
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(scene, boxB(0.05, D.h - 0.05, 0.05), wood2, [D.x + dx * (D.w / 2 - 0.05), FY, D.z + dz * (D.d / 2 - 0.05)], 0, 1, { group: 'desk' });
    add(scene, boxB(0.36, 0.02, 0.25), mat('#3f4450'), [D.x + 0.4, FY + D.h + 0.002, D.z + 0.05], 0, 1, { group: 'laptop' });
    add(scene, boxB(0.36, 0.24, 0.015), mat('#3f4450'), [D.x + 0.4, FY + D.h + 0.02, D.z + 0.17], [-0.25, 0, 0], 1, { group: 'laptop' });
    add(scene, new THREE.CylinderGeometry(0.05, 0.04, 0.1, 12), mat('#e0574b'), [D.x - 0.55, FY + D.h + 0.002 + 0.05, D.z + 0.1], 0, 1, { group: 'mug' });
    { const ch = group(scene, [D.x + 0.1, FY, D.z - 0.65], [0, 0.3, 0]); add(ch, boxB(0.45, 0.05, 0.45), mat('#3f78bd'), [0, 0.45, 0], 0, 1, { group: 'chair' }); add(ch, boxB(0.45, 0.45, 0.05), mat('#3f78bd'), [0, 0.5, -0.22], 0, 1, { group: 'chair' }); add(ch, new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8).translate(0, 0.21, 0), dark, [0, 0.01, 0], 0, 1, { group: 'chair' }); add(ch, new THREE.CylinderGeometry(0.25, 0.25, 0.03, 16), dark, [0, 0.015, 0], 0, 1, { group: 'chair' }); }
    add(scene, boxB(3.0, 0.012, 2.0), mat('#9fc3d9'), [0.3, FY + 0.004, 0.2], 0, 1, { group: 'rug', cast: false });
    add(scene, boxB(2.92, 0.013, 1.92), mat('#b9d4e4'), [0.3, FY + 0.006, 0.2], 0, 1, { group: 'rug2', cast: false });
    // Regal am westlichen Kniestock mit Büchern
    for (const y of [0.02, 0.42, 0.82]) add(scene, boxB(0.32, 0.03, 2.2), wood, [Rm.x0 + 0.17, FY + y, 0.4], 0, 1, { group: 'shelf' });
    for (const z of [-0.7, 1.5]) add(scene, boxB(0.32, 0.86, 0.03), wood, [Rm.x0 + 0.17, FY, z], 0, 1, { group: 'shelf' });
    for (let i = 0; i < 22; i++) { const sh = i < 11 ? 0.05 : 0.45, z = -0.62 + (i % 11) * 0.19 + (i % 3) * 0.01; add(scene, boxB(0.22, 0.26 + (i % 4) * 0.03, 0.06 + (i % 2) * 0.03), mat(['#e0574b', '#3f78bd', '#f2c14e', '#7fbf7f', '#9b7fd0'][i % 5]), [Rm.x0 + 0.17, FY + sh + 0.002, z], 0, 1, { group: 'books' + (i % 5) }); }
    // Sessel + Stehlampe (Ost)
    { const s = group(scene, [1.8, FY, 0.9], [0, -PI / 2 + 0.3, 0]), sm = mat('#e9a66a'); add(s, boxB(0.8, 0.4, 0.75), sm, [0, 0.01, 0], 0, 1, { group: 'arm' }); add(s, boxB(0.8, 0.5, 0.18), sm, [0, 0.4, -0.3], 0, 1, { group: 'arm' }); for (const k of [-1, 1]) add(s, boxB(0.15, 0.6, 0.75), sm, [k * 0.38, 0.01, 0], 0, 1, { group: 'arm' }); }
    add(scene, new THREE.CylinderGeometry(0.02, 0.02, 1.4, 8).translate(0, 0.7, 0), dark, [1.6, FY, 1.75], 0, 1, { group: 'flamp' }); add(scene, new THREE.CylinderGeometry(0.12, 0.2, 0.25, 16, 1, true), mat('#fff3c2', { side: THREE.DoubleSide }), [1.6, FY + 1.45, 1.75], 0, 1, { group: 'flampS' });
    add(scene, new THREE.CylinderGeometry(0.17, 0.13, 0.32, 16).translate(0, 0.16, 0), mat('#e9e9ef'), [-1.9, FY + 0.002, -2.55], 0, 1, { group: 'plant' }); add(scene, new THREE.SphereGeometry(0.33, 14, 10), mat('#6aa85e'), [-1.9, FY + 0.62, -2.55], 0, [1, 1.25, 1], { group: 'plant' });
    add(scene, boxB(0.9, 0.5, 0.08), mat('#f4f4f6'), [-1.4, FY + 0.12, Rm.z1 - 0.06], 0, 1, { group: 'radiator' });
    add(scene, box(0.5, 0.36, 0.03), mat('#9cc4e0'), [-1.6, FY + 1.5, Rm.z0 + 0.016], 0, 1, { group: 'pic1' }); add(scene, box(0.4, 0.5, 0.03), mat('#f2c14e'), [1.5, FY + 1.35, Rm.z0 + 0.016], 0, 1, { group: 'pic2' });
    // Deckenlampe
    add(scene, new THREE.SphereGeometry(0.12, 16, 10), mat('#fff3c2', { emissive: '#ffe9a0' }), [0, FY + Rm.ceil - 0.35, 0.6], 0, 1, { group: 'clamp', cast: false }); add(scene, new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6), dark, [0, FY + Rm.ceil - 0.12, 0.6], 0, 1, { group: 'clamp' });
    // Thermometer an der Giebelwand neben dem Becken
    O.therm = group(scene, [0.85, FY + 1.25, Rm.z0 + 0.012]);
    add(O.therm, box(0.1, 0.4, 0.02), mat('#ffffff'), [0, 0, 0], 0, 1, { group: 'therm' });
    add(O.therm, new THREE.SphereGeometry(0.025, 10, 8), mat('#ff4b4b'), [0, -0.17, 0.006], 0, 1, { group: 'thermB', cast: false });
    O.thermBar = add(O.therm, boxB(0.022, 1, 0.022), mat('#ff4b4b'), [0, -0.17, 0.006], 0, [1, 0.15, 1], { group: 'thermB', cast: false });
    // Lichtkegel durchs Dachfenster (für „helles Licht“), nur als Effekt
    O.beam = group(scene); const bm = new THREE.MeshBasicMaterial({ color: '#fff1b0', transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide });
    { const g = new THREE.BufferGeometry(); const za = RWIN[0][0] + 0.05, zb = RWIN[0][1] - 0.05, x1a = Rm.x1 - 1.2 / Math.SQRT2, y1a = FY + Rm.knee + 1.2 / Math.SQRT2, x1b = Rm.x1 - 0.55 / Math.SQRT2, y1b = FY + Rm.knee + 0.55 / Math.SQRT2;
      const top = [[x1a, y1a, za], [x1a, y1a, zb], [x1b, y1b, zb], [x1b, y1b, za]], bot = [[-0.45, TANK.y + 0.5, -2.95], [-0.45, TANK.y + 0.5, -2.2], [0.35, TANK.y + 0.5, -2.2], [0.35, TANK.y + 0.5, -2.95]];
      const v = []; for (let i = 0; i < 4; i++) { const a = top[i], b = top[(i + 1) % 4], c = bot[(i + 1) % 4], d = bot[i]; v.push(...a, ...b, ...c, ...a, ...c, ...d); }
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); O.beamM = bm; add(O.beam, g, bm, [0, 0, 0], 0, 1, { group: 'beam', cast: false, noPass: true, receive: false }); } }

  // ================= Einzug: Styropor-Transportbox auf dem Schreibtisch + Kies-Sack =================
  { const D = DESK, B = group(scene, [D.x - 0.2, FY + D.h, D.z - 0.05]); O.tbox = B;
    const sty = mat('#f4f6f8'), bw = 0.42, bd = 0.3, bh = 0.11;
    add(B, boxB(bw, 0.02, bd), sty, [0, 0.002, 0], 0, 1, { group: 'tbox' });
    for (const s of [-1, 1]) { add(B, boxB(bw, bh, 0.03), sty, [0, 0.002, s * (bd / 2 - 0.015)], 0, 1, { group: 'tbox' }); add(B, boxB(0.03, bh, bd - 0.06), sty, [s * (bw / 2 - 0.015), 0.002, 0], 0, 1, { group: 'tbox' }); }
    O.tboxWater = add(B, boxB(bw - 0.06, 0.075, bd - 0.06), new THREE.MeshLambertMaterial({ color: '#86cde9', transparent: true, opacity: 0.25, depthWrite: false }), [0, 0.024, 0], 0, 1, { group: 'tboxW', cast: false, noPass: true });
    O.tboxSurf = add(B, new THREE.PlaneGeometry(bw - 0.06, bd - 0.06).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: '#bfe6f5', transparent: true, opacity: 0.35, depthWrite: false }), [0, 0.1, 0], 0, 1, { group: 'tboxW', cast: false, noPass: true });
    O.tboxLid = group(B, [0, bh + 0.004, 0]); add(O.tboxLid, boxB(bw + 0.02, 0.03, bd + 0.02), sty, [0, 0, 0], 0, 1, { group: 'tboxL' });
    add(O.tboxLid, box(0.2, 0.002, 0.08), new THREE.MeshBasicMaterial({ map: canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0574b'; g.font = '800 44px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LEBENDE TIERE', w / 2, h / 2 + 2); }) }), [0, 0.032, 0], 0, 1, { group: 'tboxLbl', cast: false });
    // Kies-Sack (bunt), steht rechts neben der Box
    O.kies = group(scene, [D.x + 0.25, FY + D.h, D.z - 0.12]);
    const kt = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#e9f2f8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.fillStyle = ['#e0574b', '#f2c14e', '#3f78bd', '#7fbf7f', '#ffffff'][i % 5]; g.beginPath(); g.arc(Math.random() * w, h * 0.45 + Math.random() * h * 0.55, 6, 0, 7); g.fill(); } g.fillStyle = '#1a1a21'; g.font = '800 26px Poppins, sans-serif'; g.textAlign = 'center'; g.fillText('KIES', w / 2, 60); });
    add(O.kies, new THREE.CylinderGeometry(0.075, 0.09, 0.26, 18).translate(0, 0.13, 0), mat('#ffffff', { map: kt }), [0, 0.003, 0], 0, 1, { group: 'kies' });
    add(O.kies, new THREE.SphereGeometry(0.075, 14, 8, 0, PI * 2, 0, PI / 2), mat('#e9f2f8'), [0, 0.26, 0], 0, [1, 0.4, 1], { group: 'kies' });
    // Kieselsteine, die er einsaugt (in der Box)
    O.pebbles = []; for (let i = 0; i < 6; i++) { const m = add(scene, new THREE.SphereGeometry(0.009, 10, 8), mat(['#e0574b', '#f2c14e', '#3f78bd', '#7fbf7f', '#ffffff', '#e0574b'][i]), [0, 0, 0], 0, [1, 0.8, 1], { group: 'peb' + i, cast: false }); O.pebbles.push(m); } }

  // ================= Unterschrank + Becken =================
  { const C = CAB, cw = C.x1 - C.x0, cd = C.z1 - C.z0, cx = (C.x0 + C.x1) / 2, cz = (C.z0 + C.z1) / 2, y0 = FY, cm = mat('#3f5b73'), cm2 = mat('#4d6d88');
    O.cBase = add(scene, boxB(cw, 0.04, cd), cm, [cx, y0 + 0.003, cz], 0, 1, { group: 'cab' });
    O.cSides = [-1, 1].map(s => add(scene, boxB(0.03, C.h - 0.07, cd), cm, [cx + s * (cw / 2 - 0.015), y0 + 0.043, cz], 0, 1, { group: 'cab' }));
    O.cMid = add(scene, boxB(0.025, C.h - 0.07, cd - 0.03), cm, [cx, y0 + 0.043, cz - 0.015], 0, 1, { group: 'cab' });
    O.cBack = add(scene, boxB(cw - 0.06, C.h - 0.07, 0.015), cm, [cx, y0 + 0.043, C.z0 + 0.008], 0, 1, { group: 'cab' });
    O.cTop = add(scene, boxB(cw + 0.02, 0.03, cd + 0.02), cm, [cx, y0 + C.h - 0.03, cz], 0, 1, { group: 'cabT' });
    O.cShelf = add(scene, boxB(cw - 0.06, 0.02, cd - 0.03), cm2, [cx, y0 + 0.33, cz - 0.01], 0, 1, { group: 'cabS' });
    // Türen (öffnen sich für das Kühlgerät): Scharnier links/rechts außen
    O.cDoors = [-1, 1].map(s => { const g = group(scene, [cx + s * (cw / 2), y0 + 0.045, C.z1 + 0.006]); add(g, boxB(cw / 2 - 0.006, C.h - 0.08, 0.02), cm2, [-s * (cw / 4 - 0.003), 0, 0.01], 0, 1, { group: 'cabD' + s }); add(g, boxB(0.015, 0.12, 0.02), mat('#d9d6cf'), [-s * (cw / 2 - 0.05), 0.33, 0.03], 0, 1, { group: 'cabD' + s }); g.userData.s = s; return g; });
    // Becken: Bodenplatte (dunkel), Glas nur als Kanten + Glanz (Nils 07.12.)
    const T = TANK, L = T.x1 - T.x0, Dd = T.z1 - T.z0, tx = (T.x0 + T.x1) / 2, tz = (T.z0 + T.z1) / 2, y = T.y;
    O.tBase = add(scene, boxB(L, 0.02, Dd), mat('#2f333b'), [tx, y + 0.002, tz], 0, 1, { group: 'tBase' });
    O.tFloor = add(scene, boxB(L - 0.02, 0.002, Dd - 0.02), mat('#cfe3ef'), [tx, y + 0.0225, tz], 0, 1, { group: 'tFloor', cast: false });
    const edge = mat('#2f333b');
    O.tEdges = [[T.x0, T.z0], [T.x1, T.z0], [T.x0, T.z1], [T.x1, T.z1]].map(([x, z]) => add(scene, boxB(0.018, T.h, 0.018), edge, [x + (x === T.x0 ? 0.009 : -0.009), y + 0.022, z + (z === T.z0 ? 0.009 : -0.009)], 0, 1, { group: 'tEdge' }));
    O.tTopRim = [T.z0 + 0.009, T.z1 - 0.009].map(z => add(scene, boxB(L, 0.018, 0.018), edge, [tx, y + 0.022 + T.h - 0.018, z], 0, 1, { group: 'tEdgeT' }));
    O.tTopRim.push(...[T.x0 + 0.009, T.x1 - 0.009].map(x => add(scene, boxB(0.018, 0.018, Dd - 0.036), edge, [x, y + 0.022 + T.h - 0.016, tz], 0, 1, { group: 'tEdgeT' })));
    const shineM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false });
    O.tShine = [];
    for (const [px, pz, ry, w] of [[tx, T.z1, 0, L], [T.x0, tz, PI / 2, Dd], [T.x1, tz, PI / 2, Dd]]) {
      const g = group(scene, [px, y + 0.022, pz], [0, ry, 0]); O.tShine.push(g);
      for (const [o, ww] of [[-0.3, 0.05], [-0.22, 0.02], [0.25, 0.04]]) if (Math.abs(o) * 2 < w) add(g, new THREE.PlaneGeometry(ww, T.h * 0.8).translate(0, T.h * 0.45, 0), shineM, [o * w, 0, 0], [0, 0, 0.35], 1, { group: 'shine', cast: false, noPass: true }); }
    // Wasser: Volumen (außen gesehen, leicht türkis), Oberfläche (von unten/oben)
    O.waterM = new THREE.MeshLambertMaterial({ color: '#86d3ea', transparent: true, opacity: 0.26, depthWrite: false });
    O.water = add(scene, boxB(L - 0.02, 1, Dd - 0.02), O.waterM, [tx, TB, tz], 0, [1, 0.001, 1], { group: 'water', cast: false, noPass: true, receive: false });
    O.surfM = new THREE.MeshLambertMaterial({ color: '#d4f1fb', transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide });
    O.surf = add(scene, new THREE.PlaneGeometry(L - 0.02, Dd - 0.02).rotateX(-PI / 2), O.surfM, [tx, WTOP, tz], 0, 1, { group: 'surf', cast: false, noPass: true, receive: false });
    // Einlauf-Strahl beim Befüllen
    O.pour = add(scene, new THREE.CylinderGeometry(0.012, 0.016, 1, 10).translate(0, -0.5, 0), new THREE.MeshLambertMaterial({ color: '#9fdcf0', transparent: true, opacity: 0.7 }), [T.x1 - 0.1, y + T.h + 0.25, tz], 0, 1, { group: 'pour', cast: false, noPass: true });
    O.hose = add(scene, new THREE.CylinderGeometry(0.014, 0.014, 0.5, 10), mat('#7fbf7f'), [T.x1 - 0.1, y + T.h + 0.5, tz], 0, 1, { group: 'hose' });
    // Sand: Schicht steigt
    const sandT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#efdcae'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = ['#e2cc98', '#f6e8c4', '#d9c189'][i % 3]; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, [4, 2]);
    O.sand = add(scene, boxB(L - 0.022, 1, Dd - 0.022), mat('#ffffff', { map: sandT }), [tx, TB + 0.001, tz], 0, [1, 0.001, 1], { group: 'sand', cast: false });
    // Sand-Rieseln (Strahl von oben)
    O.sandPour = add(scene, new THREE.CylinderGeometry(0.02, 0.035, 1, 12).translate(0, -0.5, 0), mat('#efdcae'), [tx - 0.15, y + T.h + 0.2, tz], 0, 1, { group: 'sandPour', cast: false });
    // Kühlung: 2 Lüfter auf der Vorderkante (Klemme + Rahmen + Rotor), Kühlgerät im Schrank + Schläuche
    O.fans = [-0.2, 0.2].map(fx => { const g = group(scene, [tx + fx, y + 0.022 + T.h, T.z1 - 0.012]);
      add(g, boxB(0.03, 0.05, 0.03), dark, [0, -0.03, 0], 0, 1, { group: 'fanC' + fx });               // Klemme am Rand
      const hd = group(g, [0, 0.075, -0.01], [-0.55, 0, 0]); g.userData.hd = hd;
      add(hd, box(0.12, 0.12, 0.03), mat('#e9e9ef'), [0, 0, 0], 0, 1, { group: 'fan' + fx });
      add(hd, new THREE.TorusGeometry(0.05, 0.005, 6, 24), dark, [0, 0, 0.017], 0, 1, { group: 'fanR' + fx, cast: false });
      const rot = group(hd, [0, 0, 0.019]); for (let b = 0; b < 5; b++) add(rot, box(0.018, 0.045, 0.003), mat('#7fd0ff'), [Math.cos(b * 1.2566) * 0.024, Math.sin(b * 1.2566) * 0.024, 0], [0, 0, b * 1.2566 + 1.6], 1, { group: 'fanB' + fx, cast: false });
      add(rot, new THREE.CylinderGeometry(0.013, 0.013, 0.01, 14), dark, [0, 0, 0.002], [PI / 2, 0, 0], 1, { group: 'fanB' + fx, cast: false }); g.userData.rot = rot; return g; });
    O.chiller = group(scene, [cx - 0.24, y0 + 0.05, cz + 0.02]);
    add(O.chiller, boxB(0.34, 0.26, 0.3), mat('#e9eef2'), [0, 0, 0], 0, 1, { group: 'chiller' });
    add(O.chiller, box(0.22, 0.12, 0.005), new THREE.MeshLambertMaterial({ map: canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#c9d3db'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a96a0'; for (let x = 6; x < w; x += 10) g.fillRect(x, 6, 4, h - 12); }) }), [0, 0.17, 0.152], 0, 1, { group: 'chillerG', cast: false });
    add(O.chiller, box(0.09, 0.04, 0.005), new THREE.MeshBasicMaterial({ map: canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#1a1a21'; g.fillRect(0, 0, w, h); g.fillStyle = '#7fd0ff'; g.font = '800 40px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('16°', w / 2, h / 2 + 2); }) }), [0.09, 0.06, 0.152], 0, 1, { group: 'chillerD', cast: false });
    // Schläuche: hinter dem Becken (zwischen Becken und Wand) hoch, oben über den Rand ins Wasser
    O.chHoses = [-0.08, 0.04].map((hx, k) => { const g = group(scene, [cx - 0.24 + hx, y0 + 0.31, -2.972]); add(g, new THREE.CylinderGeometry(0.01, 0.01, 1, 8).translate(0, 0.5, 0), mat(k ? '#3f78bd' : '#e0574b'), [0, 0, 0], 0, 1, { group: 'chHose' + k });
      const top = group(scene, [cx - 0.24 + hx, TANK.y + 0.022 + TANK.h + 0.03, -2.972]); add(top, new THREE.CylinderGeometry(0.01, 0.01, 0.07, 8), mat(k ? '#3f78bd' : '#e0574b'), [0, 0, 0.035], [PI / 2, 0, 0], 1, { group: 'chHose' + k });
      add(top, new THREE.CylinderGeometry(0.01, 0.01, 0.16, 8), mat(k ? '#3f78bd' : '#e0574b'), [0, -0.08, 0.07], 0, 1, { group: 'chHose' + k }); g.userData.top = top; return g; });
    // Schattenecke: Steinhöhle (5 Steine), Tonröhre, Schwimmpflanzen
    const stoneMs = ['#9a9590', '#8a8580', '#a8a39c'].map(c => mat(c));
    const ST = [[-0.36, 0.0, -2.62, 0.07, 0.05, 0.05], [-0.22, 0.0, -2.63, 0.06, 0.05, 0.05], [-0.36, 0.0, -2.84, 0.07, 0.05, 0.05], [-0.22, 0.0, -2.84, 0.06, 0.05, 0.05], [-0.29, 0.09, -2.73, 0.13, 0.025, 0.15]];
    O.stones = ST.map(([x, yy, z, sx, sy, sz], i) => { const m = add(scene, new THREE.SphereGeometry(1, 14, 10), stoneMs[i % 3], [x, GYT + yy + sy * 0.8, z], [0, i * 0.7, 0], [sx, sy, sz], { group: 'stone' + i }); m.userData.s = [sx, sy, sz]; return m; });
    // Höhle: die vier Stütz-Steine stehen links/rechts, der Deckstein liegt quer → Durchgang entlang z frei
        O.tube = group(scene, [0.12, GYT + 0.04, -2.8], [0, 0.35, 0]);
    { const tg = new THREE.CylinderGeometry(0.042, 0.042, 0.22, 22, 1, true); tg.rotateZ(PI / 2); add(O.tube, tg, mat('#c9764a', { side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'tube' });
      const rg = new THREE.TorusGeometry(0.042, 0.004, 6, 22); for (const s of [-1, 1]) add(O.tube, rg, mat('#b5663c'), [s * 0.11, 0, 0], [0, PI / 2, 0], 1, { group: 'tube' }); }
    O.plants = []; const PP = [[-0.38, -2.7], [-0.25, -2.6], [-0.1, -2.75], [0.05, -2.62], [0.2, -2.85], [0.32, -2.66], [-0.42, -2.87], [0.42, -2.8]];
    PP.forEach(([x, z], i) => { const g = group(scene, [x, WTOP + 0.002, z]); for (let k = 0; k < 3; k++) add(g, new THREE.SphereGeometry(1, 10, 6, 0, PI * 2, 0, PI / 2), mat(['#5f9f55', '#6aa85e', '#4f8f4a'][(i + k) % 3]), [Math.cos(k * 2.1) * 0.03, 0, Math.sin(k * 2.1) * 0.03], 0, [0.034, 0.01, 0.034], { group: 'plant' + (i % 3), cast: false });
      for (let k = 0; k < 4; k++) add(g, new THREE.CylinderGeometry(0.0015, 0.0015, 0.05, 4).translate(0, -0.025, 0), mat('#e9f2e0'), [Math.cos(k * 1.6) * 0.008, 0, Math.sin(k * 1.6) * 0.008], 0, 1, { group: 'plantR', cast: false }); O.plants.push(g); });
    // starker Filter (falsch): Kasten am Rand mit Auslauf + Strömungs-Bläschen
    O.strong = group(scene, [T.x1 - 0.06, y + 0.022 + T.h, T.z0 + 0.06]);
    add(O.strong, boxB(0.12, 0.16, 0.08), dark, [0, -0.04, 0], 0, 1, { group: 'strong' }); add(O.strong, boxB(0.04, 0.04, 0.12), dark, [-0.06, -0.1, 0.05], 0, 1, { group: 'strong' });
    add(O.strong, new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8).translate(0, -0.15, 0), dark, [0.03, -0.04, -0.01], 0, 1, { group: 'strong' });
    O.jet = []; for (let i = 0; i < 18; i++) O.jet.push(add(scene, new THREE.SphereGeometry(0.004, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [0, 0, 0], 0, 1, { group: 'jet', cast: false }));
    // Schwammfilter: Fuß, schwarzer Schwamm-Zylinder (Rillen), Steigrohr, Luftschlauch, langsame Bläschen
    O.sponge = group(scene, [T.x1 - 0.08, GYT, T.z0 + 0.08]);
    add(O.sponge, new THREE.CylinderGeometry(0.045, 0.05, 0.015, 18).translate(0, 0.0075, 0), mat('#4a4f58'), [0, 0, 0], 0, 1, { group: 'sponge' });
    O.spongeBody = add(O.sponge, new THREE.CylinderGeometry(0.042, 0.042, 1, 20).translate(0, 0.5, 0), mat('#2f3a44', { map: canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#2f3a44'; g.fillRect(0, 0, w, h); g.fillStyle = '#3d4a55'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 7); }) }), [0, 0.015, 0], 0, [1, 0.001, 1], { group: 'sponge' });
    O.spongePipe = add(O.sponge, new THREE.CylinderGeometry(0.011, 0.011, 1, 10).translate(0, 0.5, 0), mat('#dbe6ee'), [0, 0.165, 0], 0, [1, 0.001, 1], { group: 'spongeP' });
    O.airline = add(scene, new THREE.CylinderGeometry(0.004, 0.004, 0.6, 6).translate(0, 0.3, 0), mat('#cfe3ef'), [T.x1 - 0.08, WTOP - 0.04, T.z0 + 0.08], [0, 0, 0.0], 1, { group: 'airline' });
    O.bubbles = []; for (let i = 0; i < 6; i++) O.bubbles.push(add(scene, new THREE.SphereGeometry(0.009, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [0, 0, 0], 0, 1, { group: 'bub', cast: false }));
    // Futterstelle: flache Schale, Pinzette, Würmer
    O.dish = group(scene, [0.22, GYT, -2.66]);
    { const sg = new THREE.CylinderGeometry(0.07, 0.065, 0.014, 26, 1, true); sg.translate(0, 0.007, 0); add(O.dish, sg, mat('#e9e9ef', { side: THREE.DoubleSide }), [0, 0.001, 0], 0, 1, { group: 'dish' });
      add(O.dish, new THREE.CylinderGeometry(0.065, 0.065, 0.004, 26), mat('#e9e9ef'), [0, 0.003, 0], 0, 1, { group: 'dish' }); }
    O.dWorms = []; for (let i = 0; i < 3; i++) { const g = group(O.dish, [-0.03 + i * 0.03, 0.009, (i % 2 ? 0.015 : -0.015)]); for (let k = 0; k < 5; k++) add(g, new THREE.SphereGeometry(0.005, 8, 6), mat('#c96a6a'), [k * 0.007 - 0.014, 0, 0], 0, 1, { group: 'dWorm' + i }); O.dWorms.push(g); }
    O.tweezer = group(scene, [0.0, 0, -2.66]);
    for (const s of [-1, 1]) add(O.tweezer, box(0.006, 0.32, 0.012), mat('#b9c4d0'), [s * 0.008, 0.16, 0], [0, 0, -s * 0.03], 1, { group: 'tweezer' });
    O.tWorm = group(O.tweezer, [0, -0.004, 0]); for (let k = 0; k < 6; k++) add(O.tWorm, new THREE.SphereGeometry(0.0055, 8, 6), mat('#c96a6a'), [0, -k * 0.0075, 0], 0, 1, { group: 'tWorm' });
    // freier Wurm (bewegt sich vor der Nase)
    O.fWorm = group(scene, [0, 0, 0]); for (let k = 0; k < 7; k++) add(O.fWorm, new THREE.SphereGeometry(0.0055, 8, 6), mat('#c96a6a'), [k * 0.0075 - 0.022, 0, 0], 0, 1, { group: 'fWorm' }); }

  // ================= Licht =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#e8dccb', 0.14 * PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * PI);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(2048, 2048);
  O.sun.shadow.radius = 12; O.sun.shadow.blurSamples = 12; O.sun.shadow.bias = -0.0006;
  scene.add(O.sun, O.sun.target);
  mergeStatics(statics);
  O.axo = makeAxo(); scene.add(O.axo);
  return O;
}

// ---------------- Axolotl (+z = vorne, Länge ~0,2 m, leuzistisch rosa) ----------------
const NSEG = 10;
export function makeAxo() {
  const Gp = { group: 'axo' }, body = mat('#ffc3d3'), belly = mat('#ffd6e1'), gillM = mat('#ff6f9a'), gill2 = mat('#ff8fb2'), eyeM = mat('#141418'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), finM = mat('#ffd9e4');
  const root = new THREE.Group();
  const segs = []; let parent = root;
  const LEN = [0, 0.022, 0.02, 0.019, 0.018, 0.017, 0.016, 0.015, 0.014, 0.013];
  const RAD = [0.024, 0.019, 0.019, 0.018, 0.016, 0.0135, 0.011, 0.0085, 0.006, 0.0038];
  for (let i = 0; i < NSEG; i++) { const s = new THREE.Group(); s.position.set(0, i ? 0 : 0.02, -LEN[i]); parent.add(s);
    if (i) { add(s, new THREE.SphereGeometry(1, 16, 12), body, [0, 0, 0], 0, [RAD[i], RAD[i] * 0.82, LEN[Math.min(i + 1, NSEG - 1)] * 0.85 + 0.006], Gp);
      if (i >= 4) add(s, new THREE.SphereGeometry(1, 12, 8), finM, [0, RAD[i] * 0.9, -0.002], 0, [0.0025, RAD[i] * 0.95 + 0.006 * (i < 8 ? 1 : 0.6), LEN[Math.min(i + 1, NSEG - 1)] * 0.75 + 0.004], Gp);
      if (i >= 5) add(s, new THREE.SphereGeometry(1, 12, 8), finM, [0, -RAD[i] * 0.6, -0.002], 0, [0.0022, RAD[i] * 0.55 + 0.004, LEN[Math.min(i + 1, NSEG - 1)] * 0.7 + 0.004], Gp); }
    segs.push(s); parent = s; }
  const head = segs[0];
  add(head, new THREE.SphereGeometry(1, 20, 14), body, [0, 0, 0.004], 0, [0.028, 0.017, 0.026], Gp);
  add(head, new THREE.SphereGeometry(1, 14, 10), belly, [0, -0.007, 0.006], 0, [0.024, 0.009, 0.022], Gp);
  // Augen seitlich oben, kleiner Glanzpunkt
  const eyes = [-1, 1].map(sx => { const e = new THREE.Group(); e.position.set(sx * 0.019, 0.007, 0.012); head.add(e);
    add(e, new THREE.SphereGeometry(0.0042, 12, 10), eyeM, [0, 0, 0], 0, 1, Gp); add(e, new THREE.SphereGeometry(0.0013, 8, 6), white, [sx * 0.0012, 0.0022, 0.0025], 0, 1, { ...Gp, cast: false }); return e; });
  // Mund: breites Lächeln (Bogen) + Kiefer für das Einsaugen
  const smile = new THREE.TorusGeometry(0.013, 0.0011, 6, 20, PI * 0.62); smile.rotateZ(PI + PI * 0.19); smile.rotateX(-1.0);
  add(head, smile, eyeM, [0, 0.0045, 0.022], 0, 1, { group: 'axoM', cast: false, noPass: true });
  const jaw = group(head, [0, -0.008, 0.006]); add(jaw, new THREE.SphereGeometry(1, 14, 10), belly, [0, -0.001, 0.008], 0, [0.022, 0.006, 0.019], Gp);
  // Kiemenbüschel: 3 je Seite, Stiel + Fransen
  const gills = [];
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const g = new THREE.Group(); g.position.set(sx * 0.022, 0.006 - k * 0.006, -0.008 - k * 0.002); head.add(g);
    const stem = group(g, [0, 0, 0], [0, 0, 0]);
    add(stem, new THREE.CylinderGeometry(0.0028, 0.0022, 0.03, 8).translate(0, 0.015, 0), gill2, [0, 0, 0], 0, 1, Gp);
    for (let j = 0; j < 4; j++) add(stem, new THREE.SphereGeometry(1, 8, 6), gillM, [sx * 0.003, 0.008 + j * 0.0065, -0.0015], 0, [0.0045, 0.003, 0.0055], Gp);
    g.userData = { sx, k, base: [-0.5 + k * 0.5, sx] }; gills.push(g); }
  // Beine: vorne an Segment 1, hinten an Segment 4, mit 3 Fingern
  const legs = [];
  for (const [si, sz] of [[1, 1], [4, -1]]) for (const sx of [-1, 1]) { const lg = new THREE.Group(); lg.position.set(sx * 0.016, -0.006, 0); segs[si].add(lg);
    const ug = new THREE.CylinderGeometry(0.0045, 0.004, 0.02, 8); ug.rotateZ(PI / 2); ug.translate(sx * 0.01, 0, 0); add(lg, ug, body, [0, 0, 0], 0, 1, Gp);
    const low = group(lg, [sx * 0.019, 0, 0]); const lg2 = new THREE.CylinderGeometry(0.0038, 0.0032, 0.016, 8); lg2.translate(0, -0.008, 0); add(low, lg2, body, [0, 0, 0], 0, 1, Gp);
    for (let f = -1; f <= 1; f++) add(low, new THREE.SphereGeometry(1, 8, 6), body, [sx * 0.002 + f * 0.003, -0.016, 0.004 + Math.abs(f) * -0.001], [0, f * 0.5, 0], [0.0016, 0.0014, 0.0045], Gp);
    lg.userData = { sx, sz, low }; legs.push(lg); }
  root.userData = { segs, head, eyes, jaw, legs, gills };
  return root;
}
// p: { x, y, z, rot, tf, walk, swim, look, snap, show, gillFwd, slide, pitch }
export function poseAxo(S, p) {
  const u = S.userData, tf = p.tf || 0;
  S.visible = p.show !== 0;
  S.position.set(p.x, p.y || 0, p.z); S.rotation.set(p.pitch || 0, p.rot || 0, p.roll || 0);
  const walk = p.walk || 0, swim = p.swim || 0, snap = p.snap || 0, gf = p.gillFwd || 0;
  const gait = tf * 6, sw = tf * 5;
  u.segs.forEach((s, i) => { if (!i) return; const k = i / NSEG;
    s.rotation.y = walk * Math.sin(gait - i * 0.5) * 0.16 * (0.4 + k) + swim * Math.sin(sw - i * 0.7) * 0.3 * (0.3 + k) + Math.sin(tf * 1.3 + i * 0.5) * 0.04 * (1 - walk) * (1 - swim) * k * 2; });
  u.segs[0].position.y = 0.02 + walk * Math.abs(Math.sin(gait)) * 0.002 + swim * 0.006;
  u.head.rotation.set(-snap * 0.2, (p.look || 0) + walk * Math.sin(gait + 0.5) * 0.08, 0);
  u.head.position.z = snap * 0.014;
  u.jaw.rotation.x = snap * 0.55;
  u.legs.forEach(lg => { const { sx, sz, low } = lg.userData, phase = (sx * sz > 0 ? 0 : PI);
    lg.rotation.set(0, walk * Math.sin(gait + phase) * 0.55 * sx + swim * sx * sz * -0.9, -sx * 0.2 + walk * Math.max(0, Math.sin(gait + phase + 1.2)) * 0.4 * sx + (p.slide || 0) * sx * 0.5 * Math.sin(tf * 9 + phase));
    low.rotation.set(0, 0, sx * 0.25); });
  // Kiemen: wehen sanft; bei Strömung nach vorne gedrückt
  u.gills.forEach(g => { const { sx, k, base } = g.userData, wv = Math.sin(tf * 2.2 + k * 0.9 + sx) * 0.12;
    g.rotation.set(-1.75 + base[0] * 0.5 + wv * (1 - gf) + gf * 2.6, 0, sx * (-0.55 - k * 0.12) * (1 - gf * 0.6)); g.rotation.order = 'ZXY'; });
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
