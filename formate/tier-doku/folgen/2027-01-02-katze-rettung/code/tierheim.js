// Tier-Doku – Rettungs-Reihe: das Tierheim-Zimmer (bleibt in jeder Folge, wächst mit jedem Tier).
// Helles, cleanes Zimmer im Erdgeschoss: Eichendielen, warmweiße Wände, salbeigrüne Rückwand, großes Fenster zum Garten (+x),
// warmes Abendlicht. Bewohner: Rennmäuse (Glasgehege, hinten links), Bartagame (Holz-Terrarium, hinten rechts),
// Axolotl (Aquarium, linke Wand). Neu in dieser Folge: Frettchen-Revier in der rechten hinteren Ecke.
// Einheiten = Meter, Boden y = 0. Alles hängt an O.room (wird beim Übergang verschoben).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, canvasTex, rng } from './engine.js';
import { makeAxo, makeGerbilHQ, makeDragonHQ } from './tiere.js';
import { makeFerretHQ } from './ferret.js';
import { buildTerra, TOFF } from './terra.js';
import { buildKatz } from './katzbaum.js';
import { buildVoliere } from './voliere.js';
import { buildGehege } from './gehege.js';
import { makeRabbitHQ } from './kanin.js';
import { buildGlas } from './glas.js';
import { buildTisch } from './tisch.js';
import { makeTurtle } from './turtle.js';
import { makeDegu } from './degu.js';
import { buildHamGlas } from './hamglas.js';
import { buildChinTurm } from './chinturm.js';
import { buildMsGehege } from './msgehege.js';
import { buildIgGehege } from './igelgehege.js';
import { buildSittVol } from './sittvol.js';
import { buildRatTurm } from './ratturm.js';
import { buildGeckoTerra } from './geckoterra.js';
import { buildMausGlas } from './mausglas.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
function addS(parent, geo, material, pos, rot = [0, 0, 0], scl = 1, key = 'static', opts = {}) { const m = add(parent, geo, material, pos, rot, scl, opts); m.userData.merge = key; return m; }
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
function prismZ(w, h, d) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
function wallGeo(w, h, holes, t) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h); s.closePath();
  holes.forEach(([a, b, c, d]) => { const p = new THREE.Path(); p.moveTo(a, b); p.lineTo(a, d); p.lineTo(c, d); p.lineTo(c, b); p.closePath(); s.holes.push(p); });
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); }
const PI = Math.PI;
export const ROOM = { x0: -3.0, x1: 3.0, z0: -2.6, z1: 2.6, h: 2.8 };
export const WIN = { z0: -0.1, z1: 1.35, y0: 0.55, y1: 2.35 };
export const S0 = { x: 1.15, z: 1.62 };   // Folge 11: Landepunkt des Wellensittichs (Gang zwischen Sittich-Voliere und Kanarien-Voliere)
export const S0_IGEL = { x: -0.3, z: -0.26 };   // Folge 10: Landepunkt des Igels (Mittelgang, später im Igel-Gehege)                          // Landepunkt des Frettchens (= Platz der Box im Intro)
// Rennmaus-Gehege (hinten links) auf weißem Sideboard; zieht nach oben aufs Wandregal
export const RM = { x0: -2.3, x1: -0.9, z0: -2.52, z1: -1.94, cab: 0.55, glass: 0.42, fill: 0.2, up: 1.42 };
// Bartagame-Terrarium (hinten rechts)
export const BT = { x0: -0.05, x1: 1.45, z0: -2.55, z1: -1.85, cab: 0.6, h: 0.6 };
// Axolotl-Aquarium (linke Wand)
export const AQ = { x0: -2.95, x1: -2.45, z0: -0.95, z1: 0.45, stand: 0.68, h: 0.5 };
// Frettchen-Revier (rechte hintere Ecke)
export const FC = { x0: 1.6, x1: 2.97, z0: -2.57, z1: 1.45, fence: 0.62, door: [0.15, 0.75] };
export const TUBE = [[2.25, 0.07, -1.75], [2.78, 0.07, -2.38], [2.78, 1.42, -2.38], [1.75, 1.42, -2.38], [0.9, 1.42, -2.38], [0.05, 1.42, -2.38]];
export const PLAT = { x: -0.17, y: 1.36, z: -2.36 };
export const BOWLS = { x: 2.45, z: 1.0 };
export const HAM = { x: 2.72, z: -1.0, y: [0.42, 0.86] };
export const PIT = { x: 2.2, z: 0.15, w: 0.62, d: 0.5, h: 0.24 };

const plankTex = () => canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#e2c49a', '#d8b88c', '#e8cca4', '#dcbe94'][i % 4]; g.fillRect(0, i * h / 8, w, h / 8); g.fillStyle = 'rgba(120,80,40,0.16)'; g.fillRect(0, i * h / 8, w, 2); g.fillRect(((i * 173) % 400) + 40, i * h / 8, 2, h / 8); }
  const r = rng(5); g.strokeStyle = 'rgba(150,105,60,0.12)'; g.lineWidth = 1.5; for (let i = 0; i < 60; i++) { const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 4, w * 0.6, y - 4, w, y + 2); g.stroke(); } }, [3, 3]);
const plaster = (c) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.025)' : 'rgba(255,255,255,0.05)'; g.fillRect(r() * w, r() * h, 3, 3); } }, [3, 2]);
const beddingTex = (seed = 5) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#ead9b0'; g.fillRect(0, 0, W, H); const r = rng(seed);
  for (let i = 0; i < 900; i++) { g.fillStyle = ['#dcc48e', '#f6ead0', '#cdb27a', '#f0dfb8'][i % 4]; g.save(); g.translate(r() * W, r() * H); g.rotate(r() * PI); g.fillRect(-7, -2, 14, 4); g.restore(); } });
const sandTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#e0a868'; g.fillRect(0, 0, W, H); const r = rng(4); for (let i = 0; i < 1400; i++) { g.fillStyle = ['#d49656', '#eab97a', '#c98a4e', '#f0c48c'][i % 4]; g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 2); } });
const gridTex = (col = '#2f343c', step = 16) => canvasTex(256, 256, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = col; g.lineWidth = 3; for (let x = 2; x <= W; x += step) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 2; y <= H; y += step) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } });

export function buildWorld(scene) {
  const O = {};
  O.room = group(scene);
  const statics = group(O.room); const NC = { cast: false };
  const dark = mat('#2f343c');
  const R = O.room;

  // ================= Draußen: Garten, Hecke, Bäume, Nachbarhäuser (durchs Fenster sichtbar) =================
  const lawnT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8fbf64'; g.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,110,40,0.25)' : 'rgba(200,230,140,0.25)'; g.fillRect(r() * w, r() * h, 2, 6); } }, [60, 60]);
  add(R, new THREE.PlaneGeometry(400, 400).rotateX(-PI / 2), mat('#ffffff', { map: lawnT }), [0, -0.02, 0], 0, 1, { cast: false, group: 'lawn', noPass: true });
  addS(statics, boxB(1.2, 0.08, 6), mat('#c8bfb2'), [3.9, -0.02, 0.6], 0, 1, 'terr', NC);                       // Terrasse
  const hedgeM = mat('#4f8a44'), trunkM = mat('#7a5a3c'), crownM = [mat('#6aa050'), mat('#5f9448'), mat('#78ac5a')];
  for (let k = 0; k < 9; k++) addS(statics, boxB(2.0, 1.5, 0.9), hedgeM, [5 + k * 2.0, 0, -5.5], 0, 1, 'hedge', NC);
  for (let k = 0; k < 9; k++) addS(statics, boxB(2.0, 1.5, 0.9), hedgeM, [5 + k * 2.0, 0, 7.0], 0, 1, 'hedge', NC);
  for (let k = 0; k < 7; k++) addS(statics, boxB(0.9, 1.6, 1.8), hedgeM, [22.5, 0, -4.6 + k * 1.8], 0, 1, 'hedge', NC);
  const tree = (x, z, s, k) => { addS(statics, new THREE.CylinderGeometry(0.12 * s, 0.18 * s, 2.2 * s, 8).translate(0, 1.1 * s, 0), trunkM, [x, 0, z], 0, 1, 'trunk', NC);
    for (let l = 0; l < 3; l++) addS(statics, new THREE.SphereGeometry(1, 12, 9), crownM[(k + l) % 3], [x + (l - 1) * 0.5 * s, (2.6 + (l % 2) * 0.5) * s, z + ((l * 37) % 3 - 1) * 0.4 * s], 0, 1.05 * s, 'crown' + ((k + l) % 3), NC); };
  tree(9, -2.5, 1.4, 0); tree(13, 3.5, 1.7, 1); tree(17, -1, 1.3, 2); tree(7.5, 5, 1.1, 1);
  addS(statics, new THREE.CylinderGeometry(0.5, 0.55, 0.5, 20).translate(0, 0.25, 0), mat('#b5a898'), [7, 0, 1.2], 0, 1, 'planter', NC);
  for (let l = 0; l < 5; l++) addS(statics, new THREE.SphereGeometry(0.22, 10, 8), mat(['#e86a8a', '#f2c14e', '#c98ad8'][l % 3]), [7 + Math.cos(l) * 0.25, 0.6, 1.2 + Math.sin(l) * 0.25], 0, 1, 'flower', NC);
  // Nachbarhäuser (Satteldach) als Ring
  const houseCols = ['#f2e6d6', '#e8d8c4', '#f4efe6', '#dfe6e8', '#efe0cf'], roofM = [mat('#b8584a'), mat('#8a4a3e'), mat('#5f6672')];
  const house = (x, z, ry, k) => { const g = group(statics, [x, 0, z], [0, ry, 0]); const w = 8, d = 7, H = 5.5;
    addS(g, boxB(d, H, w), mat(houseCols[k % 5]), [0, 0, 0], 0, 1, 'house' + (k % 5), NC); addS(g, prismZ(w + 0.8, 3.2, d + 0.6).rotateY(PI / 2), roofM[k % 3], [0, H, 0], 0, 1, 'roof' + (k % 3), NC);
    for (let f = 0; f < 2; f++) for (let c = 0; c < 3; c++) addS(g, boxB(0.06, 1.1, 1.0), mat('#6f8ea8'), [-d / 2 - 0.03, 0.9 + f * 2.5, -2.6 + c * 2.6], 0, 1, 'hwin', NC); };
  for (let k = 0; k < 18; k++) { const a = -0.9 + k * 0.105, r = 32; house(Math.cos(a) * r, Math.sin(a) * r * 1.2, -a, k); }
  for (let k = 0; k < 40; k++) { const a = k / 40 * PI * 2; tree(Math.cos(a) * 60, Math.sin(a) * 60, 2.5, k % 3); }

  // ================= Zimmer =================
  const Rm = ROOM, t = 0.25;
  const floorM = mat('#ffffff', { map: plankTex() });
  add(R, new THREE.PlaneGeometry(Rm.x1 - Rm.x0 + 0.02, Rm.z1 - Rm.z0 + 0.02).rotateX(-PI / 2), floorM, [0, 0, 0], 0, 1, { cast: false, group: 'floor' });
  add(R, new THREE.PlaneGeometry(Rm.x1 - Rm.x0 + 0.02, Rm.z1 - Rm.z0 + 0.02).rotateX(PI / 2), mat('#ffffff', { map: plaster('#f6f2ea') }), [0, Rm.h, 0], 0, 1, { cast: false, group: 'ceil' });
  const wallM = mat('#ffffff', { map: plaster('#f3ece2') }), sageM = mat('#ffffff', { map: plaster('#b9c8b0') });
  const L = Rm.z1 - Rm.z0 + 2 * t, H = Rm.h + 0.02;
  { const g = wallGeo(L, H, [[WIN.z0 - Rm.z0 + t, WIN.y0, WIN.z1 - Rm.z0 + t, WIN.y1]], t); g.rotateY(-PI / 2); g.translate(Rm.x1 + t, -0.01, Rm.z0 - t); add(R, g, wallM, [0, 0, 0], 0, 1, { group: 'wallE' }); }
  { const g = wallGeo(L, H, [], t); /* Folge 2: Türöffnung zu, Tür an der Vorderwand */ g.rotateY(-PI / 2); g.translate(Rm.x0, -0.01, Rm.z0 - t); add(R, g, wallM, [0, 0, 0], 0, 1, { group: 'wallW' }); }
  add(R, boxB(Rm.x1 - Rm.x0, H, t), sageM, [0, -0.01, Rm.z0 - t / 2], 0, 1, { group: 'wallN' });
  add(R, boxB(Rm.x1 - Rm.x0, H, t), wallM, [0, -0.01, Rm.z1 + t / 2], 0, 1, { group: 'wallS' });
  for (const [z, k] of [[Rm.z0 + 0.012, 'N'], [Rm.z1 - 0.032, 'S']]) add(R, boxB(Rm.x1 - Rm.x0 - 0.02, 0.08, 0.02), mat('#f8f6f2'), [0, 0, z], 0, 1, { group: 'skirt' + k, cast: false });
  // Tür (Vorderwand)
  add(R, boxB(0.88, 2.13, 0.04), mat('#f8f6f2'), [1.8, 0, Rm.z1 - 0.02], 0, 1, { group: 'door' });   // Folge 7: 20 cm nach links (rechts steht das Hamstergehege)
    // seit Folge 2 an der Vorderwand (links steht das Schlangenhaus)
  add(R, boxB(0.12, 0.03, 0.05), mat('#c9a64a'), [1.46, 1.0, Rm.z1 - 0.05], 0, 1, { group: 'knob' });
  // Fenster: weißer Rahmen, Sprosse, Bank, helle Vorhänge (Leinen)
  { const wz = WIN.z1 - WIN.z0, wh = WIN.y1 - WIN.y0, zc = (WIN.z0 + WIN.z1) / 2, fx = Rm.x1 + 0.16, fm = mat('#fbfaf7');
    for (const [y, h] of [[WIN.y0, 0.05], [WIN.y1 - 0.05, 0.05], [WIN.y0 + wh * 0.62, 0.04]]) add(R, boxB(0.06, h, wz), fm, [fx, y, zc], 0, 1, { group: 'winF' });
    for (const z of [WIN.z0 + 0.025, zc, WIN.z1 - 0.025]) add(R, boxB(0.06, wh, 0.05), fm, [fx, WIN.y0, z], 0, 1, { group: 'winF' });
    add(R, boxB(0.34, 0.04, wz + 0.12), mat('#e8e2d8'), [Rm.x1 - 0.03, WIN.y0 - 0.04, zc], 0, 1, { group: 'winB' });
    const shine = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
    for (const [o, ww] of [[0.18, 0.06], [0.26, 0.02], [0.7, 0.05]]) add(R, new THREE.PlaneGeometry(ww, wh * 0.6), shine, [fx - 0.01, (WIN.y0 + WIN.y1) / 2, WIN.z0 + o * wz], [0, PI / 2, 0.3], 1, { group: 'winS', cast: false, noPass: true });
    const curT = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#f4ede0'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(180,160,130,0.18)'; for (let x = 0; x < w; x += 10) g.fillRect(x, 0, 3, h); });
    for (const z of [WIN.z0 - 0.22, WIN.z1 + 0.22]) add(R, new THREE.BoxGeometry(0.05, 2.3, 0.3).translate(0, -1.15, 0), mat('#ffffff', { map: curT }), [Rm.x1 - 0.08, Rm.h - 0.1, z], 0, 1, { group: 'curtain' + (z > 0 ? 'b' : 'a') });
    add(R, new THREE.CylinderGeometry(0.012, 0.012, wz + 0.9, 8), mat('#b8945a'), [Rm.x1 - 0.08, Rm.h - 0.09, zc], [PI / 2, 0, 0], 1, { group: 'rod' }); }
  // Sonnenfleck auf dem Boden (warmes Abendlicht)
  O.sunPatchM = new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0.26, depthWrite: false });
  add(R, new THREE.PlaneGeometry(1.6, 1.3).rotateX(-PI / 2), O.sunPatchM, [Rm.x1 - 1.0, 0.004, 0.75], [0, 0.0, 0], 1, { group: 'sunP', cast: false, noPass: true });
  // Teppich (rund, beige mit Rand), Sessel, Pflanzen, Bilder, Hängelampen
  { const rugT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#efe6d6'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); g.strokeStyle = '#c9b89a'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 14, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 34, 0, 7); g.stroke(); });
    add(R, new THREE.CylinderGeometry(0.85, 0.85, 0.012, 48).translate(0, 0.006, 0), [mat('#e2d6c0'), mat('#ffffff', { map: rugT }), mat('#e2d6c0')], [-0.95, 0.002, 1.0], 0, 1, { group: 'rug', cast: false }); }
  { const ax = -1.3, az = 2.12, am = mat('#c9a77c'); add(R, boxB(0.75, 0.28, 0.75), am, [ax, 0.13, az], [0, 0.25, 0], 1, { group: 'arm' });
    { const lg = group(R, [ax, 0, az], [0, 0.25, 0]); for (const [lx, lz] of [[-0.32, -0.32], [0.32, -0.32], [-0.32, 0.32], [0.32, 0.32]]) add(lg, new THREE.CylinderGeometry(0.02, 0.015, 0.13, 8).translate(0, 0.065, 0), mat('#8a6a4a'), [lx, 0, lz], 0, 1, { group: 'armL' }); }
    const back = group(R, [ax, 0, az], [0, 0.25, 0]); add(back, boxB(0.75, 0.72, 0.16), mat('#b8966c'), [0, 0.13, 0.3], 0, 1, { group: 'arm' }); for (const s of [-1, 1]) add(back, boxB(0.14, 0.5, 0.75), mat('#b8966c'), [s * 0.31, 0.13, 0], 0, 1, { group: 'arm' });
    add(back, boxB(0.34, 0.3, 0.1), mat('#7f9c74'), [0.05, 0.42, 0.18], [-0.3, 0, 0], 1, { group: 'pillow' }); }
  const plant = (x, z, s, k) => { add(R, new THREE.CylinderGeometry(0.17 * s, 0.13 * s, 0.36 * s, 18).translate(0, 0.18 * s, 0), mat(['#e9e6e0', '#c9805a', '#d8cbb4'][k % 3]), [x, 0.002, z], 0, 1, { group: 'pot' + k });
    for (let l = 0; l < 8; l++) { const a = l * 0.8; add(R, new THREE.SphereGeometry(1, 12, 8), mat(['#4f8f4a', '#5f9f55'][l % 2]), [x + Math.cos(a) * 0.16 * s, 0.52 * s + (l % 3) * 0.14 * s, z + Math.sin(a) * 0.16 * s], [0.3, a, 0.5], [0.22 * s, 0.035 * s, 0.13 * s], { group: 'leaf' + k }); } };
  // Folge 15: Pflanze vorne (−0,8/2,3) weg → Katzenklo   // Folge 12: Pflanze hinten (−0,55/−2,25) weg → Rattenturm   // Folge 3: rechts davon steht die Voliere
  // Bilder (gerahmte Tier-Zeichnungen) an der Rückwand über dem Terrarium + an der linken Wand
  const pic = (x, y, z, ry, k) => { const t = canvasTex(160, 200, (g, w, h) => { g.fillStyle = '#fbf6ec'; g.fillRect(0, 0, w, h); g.fillStyle = ['#e8a87c', '#9cc6a0', '#9cb8d8'][k]; g.beginPath(); g.ellipse(w / 2, h * 0.62, 44, 30, 0, 0, 7); g.fill(); g.beginPath(); g.arc(w / 2, h * 0.38, 26, 0, 7); g.fill(); g.fillStyle = '#2f343c'; g.fillRect(w / 2 - 12, h * 0.36, 5, 5); g.fillRect(w / 2 + 7, h * 0.36, 5, 5); });
    const p = group(R, [x, y, z], [0, ry, 0]); add(p, boxB(0.42, 0.52, 0.03), mat('#2f343c'), [0, 0, 0], 0, 1, { group: 'picF' + k, cast: false }); add(p, new THREE.PlaneGeometry(0.36, 0.46), new THREE.MeshLambertMaterial({ map: t }), [0, 0.26, 0.017], 0, 1, { group: 'pic' + k, cast: false }); };
  pic(-2.97, 1.45, 1.0, PI / 2, 1); pic(-2.97, 1.45, 0.45, PI / 2, 2); pic(0.35, 1.78, -2.585, 0, 0);
  pic(0.25, 2.24, 2.585, PI, 2); pic(1.0, 2.24, 2.585, PI, 1); pic(-1.6, 1.55, 2.585, PI, 0);   // Folge 3: Vorderwand über der Voliere
  O.lampM = new THREE.MeshLambertMaterial({ color: '#fff3c2', emissive: '#ffd98a', emissiveIntensity: 0.9 });
  for (const [x, z] of [[-0.7, 0.6], [0.9, 0.2]]) { add(R, new THREE.CylinderGeometry(0.004, 0.004, 0.9, 6), dark, [x, Rm.h - 0.45, z], 0, 1, { group: 'pl' });
    add(R, new THREE.SphereGeometry(0.2, 22, 12, 0, PI * 2, 0, PI / 2).rotateX(PI), new THREE.MeshLambertMaterial({ color: '#e8dcc4', side: THREE.DoubleSide }), [x, Rm.h - 0.88, z], 0, 1, { group: 'plS' + x, cast: false });
    add(R, new THREE.SphereGeometry(0.05, 12, 8), O.lampM, [x, Rm.h - 0.95, z], 0, 1, { group: 'plB', cast: false }); }

  // ================= Rennmaus-Gehege (hinten links) =================
  { const w = RM.x1 - RM.x0, d = RM.z1 - RM.z0, gx = (RM.x0 + RM.x1) / 2, gz = (RM.z0 + RM.z1) / 2;
    add(R, boxB(w, RM.cab, d), mat('#f8f6f2'), [gx, 0.002, gz], 0, 1, { group: 'rmCab' });
    for (const s of [-1, 1]) { add(R, boxB(w / 2 - 0.02, RM.cab - 0.08, 0.016), mat('#efebe4'), [gx + s * w / 4, 0.04, RM.z1 + 0.008], 0, 1, { group: 'rmCabD' + s }); add(R, boxB(0.012, 0.012, 0.012), mat('#c9a64a'), [gx + s * 0.06, RM.cab * 0.7, RM.z1 + 0.022], 0, 1, { group: 'rmK' + s }); }
    add(R, boxB(w + 0.02, 0.02, d + 0.02), mat('#c9a06e'), [gx, RM.cab + 0.002, gz], 0, 1, { group: 'rmTop' });
    // bewegliche Gruppe: Glasbecken mit Streu, Häuschen, Rennmäuse, Gitterdeckel, Schloss
    O.rmG = group(R, [gx, RM.cab + 0.024, gz]);
    const alu = mat('#3a3f48');
    add(O.rmG, boxB(w - 0.004, 0.014, d - 0.004), alu, [0, 0, 0], 0, 1, { group: 'rmBase' });
    for (const [px, pz, sw, sd] of [[-1, -1, 0.014, 0.014], [1, -1, 0.014, 0.014], [-1, 1, 0.014, 0.014], [1, 1, 0.014, 0.014]]) add(O.rmG, boxB(sw, RM.glass, sd), alu, [px * (w / 2 - 0.007), 0, pz * (d / 2 - 0.007)], 0, 1, { group: 'rmEdge', cast: false });
    for (const pz of [-1, 1]) add(O.rmG, boxB(w - 0.02, 0.012, 0.012), alu, [0, RM.glass - 0.012, pz * (d / 2 - 0.006)], 0, 1, { group: 'rmTopE', cast: false });
    for (const px of [-1, 1]) add(O.rmG, boxB(0.012, 0.012, d - 0.02), alu, [px * (w / 2 - 0.006), RM.glass - 0.012, 0], 0, 1, { group: 'rmTopE', cast: false });
    const shine = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
    O.rmShine = []; for (const [o, ww] of [[0.18, 0.05], [0.26, 0.018], [0.72, 0.035]]) O.rmShine.push(add(O.rmG, new THREE.PlaneGeometry(ww, RM.glass * 0.55).translate(0, RM.glass * 0.5, 0), shine, [(o - 0.5) * w, 0, d / 2 + 0.002], [0, 0, 0.35], 1, { group: 'rmS', cast: false, noPass: true }));
    const bT = beddingTex(5); bT.wrapS = bT.wrapT = THREE.RepeatWrapping; bT.repeat.set(3, 1.4);
    add(O.rmG, boxB(w - 0.03, RM.fill, d - 0.03), mat('#ffffff', { map: bT }), [0, 0.014, 0], 0, 1, { group: 'rmFill', cast: false });
    const hy = 0.014 + RM.fill;
    add(O.rmG, new THREE.SphereGeometry(1, 18, 10, 0, PI * 2, 0, PI / 2), mat('#d9b85a'), [0.42, hy, -0.12], 0, [0.12, 0.04, 0.08], { group: 'rmHay', cast: false });
    { const hm = group(O.rmG, [-0.45, hy, -0.1]); add(hm, boxB(0.2, 0.11, 0.15), mat('#c99a63'), [0, 0, 0], 0, 1, { group: 'rmHouse' }); add(hm, boxB(0.23, 0.014, 0.18), mat('#a8743f'), [0, 0.11, 0], 0, 1, { group: 'rmHouseR' }); add(hm, new THREE.CircleGeometry(0.035, 18), mat('#3a2a1a'), [0, 0.045, 0.076], 0, 1, { group: 'rmHole', cast: false }); }
    O.rmBowl = add(O.rmG, new THREE.CylinderGeometry(0.05, 0.04, 0.025, 20).translate(0, 0.0125, 0), mat('#7fb0c8'), [0.05, hy, 0.12], 0, 1, { group: 'rmBowl' });
    O.seeds = []; for (let k = 0; k < 8; k++) O.seeds.push(add(O.rmG, new THREE.SphereGeometry(1, 8, 6), mat(['#f2c14e', '#c98a3a', '#7a9f4a'][k % 3]), [0.05 + Math.cos(k * 2.1) * 0.025, hy + 0.024, 0.12 + Math.sin(k * 2.1) * 0.025], [0, k, 0], [0.008, 0.006, 0.011], { group: 'seed' + (k % 3), cast: false }));
    O.rmHy = hy; O.ger = makeGerbilHQ('a'); O.ger2 = makeGerbilHQ('b'); O.rmG.add(O.ger, O.ger2);
    // Gitterdeckel (senkt sich) + Vorhängeschloss
    const gt = gridTex(); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(w / 0.25, d / 0.25);
    O.rmLid = group(O.rmG, [0, RM.glass + 0.004, 0]);
    add(O.rmLid, new THREE.PlaneGeometry(w - 0.02, d - 0.02).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: gt, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), [0, 0.012, 0], 0, 1, { group: 'rmLidG', cast: false, noPass: true });
    for (const [px, pz, sw, sd] of [[0, -d / 2 + 0.01, w, 0.02], [0, d / 2 - 0.01, w, 0.02], [-w / 2 + 0.01, 0, 0.02, d - 0.04], [w / 2 - 0.01, 0, 0.02, d - 0.04]]) add(O.rmLid, boxB(sw, 0.018, sd), mat('#5a6270'), [px, 0, pz], 0, 1, { group: 'rmLidF' });
    O.lock = group(O.rmG, [0, RM.glass - 0.02, d / 2 + 0.02]);
    add(O.lock, boxB(0.06, 0.05, 0.022), mat('#d9b04a'), [0, -0.05, 0], 0, 1, { group: 'lockB' });
    add(O.lock, new THREE.TorusGeometry(0.02, 0.005, 8, 18, PI), mat('#c9ccd2'), [0, 0.0, 0], 0, 1, { group: 'lockS' });
    add(O.lock, new THREE.CircleGeometry(0.007, 12), dark, [0, -0.028, 0.0115], 0, 1, { group: 'lockK', cast: false, noPass: true });
    // Wandhalterungen + Regalbrett (entstehen beim Umzug)
    O.brackets = [-0.55, 0.55].map((ox, k) => add(R, new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, 0.3); s.lineTo(0.05, 0.3); s.lineTo(0.05, 0.05); s.lineTo(0.3, 0.05); s.lineTo(0.3, 0); s.closePath(); return s; })(), { depth: 0.03, bevelEnabled: false }).rotateY(-PI / 2).translate(0.015, -0.3, 0), mat('#2f343c'), [gx + ox, RM.up, RM.z0 - 0.02], 0, 1, { group: 'bracket' + k }));
    O.shelf = add(R, boxB(w + 0.08, 0.035, d + 0.06), mat('#c9a06e'), [gx, RM.up, gz + 0.0], 0, 1, { group: 'shelf' });
  }

  // ================= Bartagame-Terrarium (hinten rechts) =================
  { const w = BT.x1 - BT.x0, d = BT.z1 - BT.z0, gx = (BT.x0 + BT.x1) / 2, gz = (BT.z0 + BT.z1) / 2;
    add(R, boxB(w, BT.cab, d), mat('#3e4650'), [gx, 0.002, gz], 0, 1, { group: 'btCab' });
    for (const k of [-1, 0, 1]) add(R, boxB(w / 3 - 0.02, BT.cab - 0.1, 0.016), mat('#4a5360'), [gx + k * w / 3, 0.06, BT.z1 + 0.008], 0, 1, { group: 'btD' + k });
    const ply = canvasTex(256, 256, (g, W, Hh) => { g.fillStyle = '#ead3aa'; g.fillRect(0, 0, W, Hh); const r = rng(8); g.strokeStyle = 'rgba(180,135,80,0.16)'; g.lineWidth = 1.5; for (let i = 0; i < 26; i++) { const y = r() * Hh; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 32) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 2); g.stroke(); } }, [3, 2]);
    const pm = mat('#ffffff', { map: ply }), y0 = BT.cab + 0.004;
    add(R, boxB(w, 0.014, d), pm, [gx, y0, gz], 0, 1, { group: 'btFloor' });
    add(R, boxB(w, BT.h, 0.018), pm, [gx, y0, BT.z0 + 0.009], 0, 1, { group: 'btBack' });
    for (const s of [-1, 1]) add(R, boxB(0.018, BT.h, d - 0.018), pm, [s < 0 ? BT.x0 + 0.009 : BT.x1 - 0.009, y0, gz + 0.009], 0, 1, { group: 'btSide' + s });
    add(R, boxB(w, 0.018, d), pm, [gx, y0 + BT.h - 0.018, gz], 0, 1, { group: 'btLid' });
    add(R, boxB(w - 0.036, 0.12, 0.018), pm, [gx, y0 + 0.014, BT.z1 - 0.009], 0, 1, { group: 'btBlende' });
    add(R, boxB(w - 0.036, 0.07, 0.018), pm, [gx, y0 + BT.h - 0.088, BT.z1 - 0.009], 0, 1, { group: 'btTop' });
    const sT = sandTex(); sT.wrapS = sT.wrapT = THREE.RepeatWrapping; sT.repeat.set(3, 1.5);
    add(R, boxB(w - 0.04, 0.1, d - 0.04), [mat('#d99a5c'), mat('#d99a5c'), mat('#ffffff', { map: sT }), mat('#d99a5c'), mat('#d99a5c'), mat('#d99a5c')], [gx, y0 + 0.014, gz], 0, 1, { group: 'btSand', cast: false });
    O.btSurf = y0 + 0.114;
    add(R, new THREE.CylinderGeometry(0.14, 0.15, 0.03, 18).translate(0, 0.015, 0), mat('#9a948e'), [BT.x1 - 0.35, O.btSurf, gz - 0.05], 0, 1, { group: 'btStone' });
    for (const [x, sx, sy] of [[BT.x0 + 0.18, 0.09, 0.07], [BT.x0 + 0.3, 0.07, 0.11], [BT.x0 + 0.12, 0.06, 0.12]]) add(R, new THREE.DodecahedronGeometry(1, 1), mat('#b8906a'), [x, O.btSurf + sy * 0.4, BT.z0 + 0.12], [0.2, x * 9, 0], [sx, sy, 0.08], { group: 'btRock' });
    const alu = mat('#c9ccd2'); for (const s of [-1, 1]) add(R, boxB(0.012, BT.h - 0.2, 0.008), alu, [gx + s * (w / 2 - 0.04), y0 + 0.134, BT.z1 - 0.004], 0, 1, { group: 'btGl', cast: false });
    add(R, boxB(0.012, BT.h - 0.2, 0.008), alu, [gx, y0 + 0.134, BT.z1 - 0.004], 0, 1, { group: 'btGl', cast: false });
    O.btLampM = new THREE.MeshBasicMaterial({ color: '#ffd27a' });
    add(R, new THREE.SphereGeometry(0.035, 12, 8), O.btLampM, [BT.x1 - 0.35, y0 + BT.h - 0.06, gz - 0.05], 0, [1, 0.7, 1], { group: 'btBulb', cast: false });
    O.btCone = add(R, new THREE.ConeGeometry(0.2, BT.h - 0.18, 24, 1, true).translate(0, -(BT.h - 0.18) / 2, 0), new THREE.MeshBasicMaterial({ color: '#ffb84a', transparent: true, opacity: 0.14, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), [BT.x1 - 0.35, y0 + BT.h - 0.07, gz - 0.05], 0, 1, { group: 'btCone', cast: false, noPass: true });
    O.btSpot = new THREE.PointLight('#ffb060', 0.6, 0.9, 1.5); O.btSpot.position.set(BT.x1 - 0.35, y0 + BT.h - 0.12, gz - 0.05); R.add(O.btSpot);
    O.drag = makeDragonHQ(); O.drag.scale.setScalar(0.85); R.add(O.drag);
  }

  // ================= Axolotl-Aquarium (linke Wand) =================
  { const w = AQ.x1 - AQ.x0, d = AQ.z1 - AQ.z0, gx = (AQ.x0 + AQ.x1) / 2, gz = (AQ.z0 + AQ.z1) / 2;
    add(R, boxB(w, AQ.stand, d), mat('#5a4a3c'), [gx, 0.002, gz], 0, 1, { group: 'aqStand' });
    for (const k of [-1, 1]) add(R, boxB(0.016, AQ.stand - 0.1, d / 2 - 0.03), mat('#6a5848'), [AQ.x1 + 0.008, 0.05, gz + k * d / 4], 0, 1, { group: 'aqD' + k });
    const y0 = AQ.stand + 0.004, blk = mat('#1f2328');
    add(R, boxB(w, 0.018, d), blk, [gx, y0, gz], 0, 1, { group: 'aqBase' });
    for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(R, boxB(0.014, AQ.h, 0.014), blk, [gx + px * (w / 2 - 0.007), y0, gz + pz * (d / 2 - 0.007)], 0, 1, { group: 'aqEdge', cast: false });
    for (const px of [-1, 1]) add(R, boxB(0.014, 0.014, d), blk, [gx + px * (w / 2 - 0.007), y0 + AQ.h - 0.014, gz], 0, 1, { group: 'aqTopE', cast: false });
    // Rückwand dunkelblau (Folie), Kies, Wasser, Pflanzen, Höhle
    add(R, boxB(0.006, AQ.h - 0.02, d - 0.02), mat('#2a4a6a'), [AQ.x0 + 0.01, y0 + 0.018, gz], 0, 1, { group: 'aqBack', cast: false });
    const gravT = canvasTex(128, 128, (g, W, Hh) => { g.fillStyle = '#d9cbb0'; g.fillRect(0, 0, W, Hh); const r = rng(6); for (let i = 0; i < 500; i++) { g.fillStyle = ['#c4b494', '#eee2c8', '#a8987c'][i % 3]; g.beginPath(); g.arc(r() * W, r() * Hh, 1.5 + r() * 2, 0, 7); g.fill(); } }, [3, 1]);
    add(R, boxB(w - 0.03, 0.05, d - 0.03), mat('#ffffff', { map: gravT }), [gx, y0 + 0.018, gz], 0, 1, { group: 'aqGravel', cast: false });
    O.aqFloor = y0 + 0.068;
    O.waterM = new THREE.MeshBasicMaterial({ color: '#7fd0e8', transparent: true, opacity: 0.16, depthWrite: false });
    add(R, boxB(w - 0.03, AQ.h - 0.1, d - 0.03), O.waterM, [gx, y0 + 0.018, gz], 0, 1, { group: 'aqWater', cast: false, noPass: true });
    add(R, new THREE.PlaneGeometry(w - 0.03, d - 0.03).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#bfeaf6', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }), [gx, y0 + AQ.h - 0.08, gz], 0, 1, { group: 'aqSurf', cast: false, noPass: true });
    for (let k = 0; k < 7; k++) { const z = AQ.z0 + 0.12 + k * 0.19, hh = 0.15 + (k % 3) * 0.08; add(R, new THREE.ConeGeometry(0.035, hh, 6).translate(0, hh / 2, 0), mat(['#4f9a5a', '#6aaa5e', '#3f8a52'][k % 3]), [AQ.x0 + 0.08 + (k % 2) * 0.05, O.aqFloor, z], [0, k, 0.08 * (k % 2 ? 1 : -1)], 1, { group: 'aqPlant' + (k % 3) }); }
    add(R, new THREE.SphereGeometry(1, 16, 10, 0, PI * 2, 0, PI / 2), mat('#8a7a68'), [gx - 0.05, O.aqFloor, AQ.z0 + 0.35], 0, [0.12, 0.08, 0.1], { group: 'aqCave' });
    O.axo = makeAxo(); O.axo.scale.setScalar(1.5); R.add(O.axo);
    // fester Deckel (Glasplatte mit schwarzem Rahmen) – schiebt sich von vorne drauf
    O.aqLid = group(R, [gx, y0 + AQ.h + 0.002, gz]);
    for (const [px, pz, sw, sd] of [[0, -d / 2 + 0.012, w + 0.01, 0.024], [0, d / 2 - 0.012, w + 0.01, 0.024], [-w / 2 + 0.012, 0, 0.024, d - 0.04], [w / 2 - 0.012, 0, 0.024, d - 0.04]]) add(O.aqLid, boxB(sw, 0.016, sd), blk, [px, 0, pz], 0, 1, { group: 'aqLidF' });
    add(O.aqLid, new THREE.PlaneGeometry(w - 0.04, d - 0.04).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#dff4fb', transparent: true, opacity: 0.3, depthWrite: false }), [0, 0.012, 0], 0, 1, { group: 'aqLidG', cast: false, noPass: true });
    add(O.aqLid, boxB(0.03, 0.018, 0.1), mat('#c9ccd2'), [w / 2 - 0.05, 0.016, 0], 0, 1, { group: 'aqLidH' });
  }

  // ================= Frettchen-Revier (entsteht Stück für Stück) =================
  { // Fliesen: 0,3-m-Raster, ploppen in einer Welle vom Eck aus
    O.tiles = []; const tc = ['#e8e4dc', '#dcd6cc'];
    for (let i = 0; i < Math.round((FC.x1 - FC.x0) / 0.3); i++) for (let j = 0; j < Math.round((FC.z1 - FC.z0) / 0.3); j++) {
      const x = FC.x0 + 0.15 + i * 0.3, z = FC.z0 + 0.15 + j * 0.3; if (x > FC.x1 || z > FC.z1) continue;
      const m = add(R, boxB(0.292, 0.012, 0.292), mat(tc[(i + j) % 2]), [x, 0.004, z], 0, 1, { group: 'tile' + ((i + j) % 2), cast: false }); m.userData.d = Math.hypot(FC.x1 - x, FC.z0 - z); O.tiles.push(m); }
    const maxD = Math.max(...O.tiles.map(m => m.userData.d)); O.tiles.forEach(m => m.userData.d /= maxD);
    // Gitter rundherum: Pfosten + Gitterfelder (linke Seite x = FC.x0 mit Tür, vordere Seite z = FC.z1)
    const fgT = gridTex('#3f4a58', 20); fgT.wrapS = fgT.wrapT = THREE.RepeatWrapping;
    const fgM = (len) => { const t = fgT.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(len / 0.3, FC.fence / 0.3); return new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }); };
    const postM = mat('#c9a06e');
    O.fence = [];   // { mesh, k (Reihenfolge) }
    const seg = (x0, z0, x1, z1, k) => { const len = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0);
      const g = group(R, [(x0 + x1) / 2, 0, (z0 + z1) / 2], [0, ry, 0]);
      add(g, new THREE.PlaneGeometry(len - 0.04, FC.fence - 0.04).translate(0, FC.fence / 2 + 0.01, 0), fgM(len), [0, 0, 0], 0, 1, { group: 'fenceG', cast: false, noPass: true });
      add(g, boxB(len, 0.03, 0.03), postM, [0, FC.fence - 0.03, 0], 0, 1, { group: 'fenceT' });
      O.fence.push({ g, k }); };
    const posts = [[FC.x0, FC.z0 + 0.01], [FC.x0, -1.3], [FC.x0, FC.door[0]], [FC.x0, FC.door[1]], [FC.x0, FC.z1], [2.3, FC.z1], [FC.x1, FC.z1]];
    O.posts = posts.map(([x, z], k) => add(R, boxB(0.045, FC.fence + 0.02, 0.045), postM, [x, 0, z], 0, 1, { group: 'post' + k }));
    seg(FC.x0, FC.z0 + 0.01, FC.x0, -1.3, 0); seg(FC.x0, -1.3, FC.x0, FC.door[0], 1); seg(FC.x0, FC.door[1], FC.x0, FC.z1, 2); seg(FC.x0, FC.z1, 2.3, FC.z1, 3); seg(2.3, FC.z1, FC.x1, FC.z1, 4);
    // Tür (schwingt ein)
    O.door = group(R, [FC.x0, 0, FC.door[0]]); const dl = FC.door[1] - FC.door[0];
    add(O.door, new THREE.PlaneGeometry(dl - 0.03, FC.fence - 0.06).translate(0, FC.fence / 2, 0).rotateY(PI / 2).translate(0, 0, dl / 2), fgM(dl), [0, 0, 0], 0, 1, { group: 'doorG', cast: false, noPass: true });
    add(O.door, boxB(0.03, 0.03, dl), mat('#d9b04a'), [0, FC.fence - 0.05, dl / 2], 0, 1, { group: 'doorT' }); add(O.door, boxB(0.03, 0.03, dl), mat('#d9b04a'), [0, 0.03, dl / 2], 0, 1, { group: 'doorT' });
    add(O.door, boxB(0.03, FC.fence - 0.05, 0.03), mat('#d9b04a'), [0, 0.03, dl - 0.015], 0, 1, { group: 'doorT' });
    // Röhren: Segmente (gerade Stücke + Bögen), Eingang mit Ring, Plattform am Ende
    O.tubes = []; const tubeM = [mat('#5fb8c9'), mat('#f2a65a')];
    for (let i = 0; i < TUBE.length - 1; i++) { const a = new THREE.Vector3(...TUBE[i]), b = new THREE.Vector3(...TUBE[i + 1]); const len = a.distanceTo(b);
      const g = group(R, [a.x, a.y, a.z]); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      const m = add(g, new THREE.CylinderGeometry(0.062, 0.062, len, 24, 1, true).translate(0, len / 2, 0), new THREE.MeshLambertMaterial({ color: tubeM[i % 2].color, side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'tube' + i });
      for (let k = 1; k < Math.floor(len / 0.3); k++) add(m, new THREE.TorusGeometry(0.064, 0.006, 6, 20).rotateX(PI / 2), mat('#e9e6e0'), [0, k * len / Math.floor(len / 0.3), 0], 0, 1, { group: 'tubeR' + i, cast: false });
      const j = add(R, new THREE.SphereGeometry(0.066, 18, 12), mat('#e9e6e0'), [b.x, b.y, b.z], 0, 1, { group: 'tubeJ' + i }); O.tubes.push({ g, m, len, j }); }
    O.tubeIn = add(R, new THREE.TorusGeometry(0.066, 0.012, 8, 24), mat('#e9e6e0'), TUBE[0], [0, Math.atan2(TUBE[1][0] - TUBE[0][0], TUBE[1][2] - TUBE[0][2]), 0], 1, { group: 'tubeIn' });
    O.tubeHole = add(R, new THREE.CircleGeometry(0.06, 20), mat('#2a3038'), TUBE[0], [0, Math.atan2(TUBE[1][0] - TUBE[0][0], TUBE[1][2] - TUBE[0][2]) + PI, 0], 1, { group: 'tubeHole', cast: false });
    O.plat = group(R, [PLAT.x, PLAT.y, PLAT.z]); add(O.plat, boxB(0.36, 0.03, 0.34), mat('#c9a06e'), [0, 0, 0.03], 0, 1, { group: 'plat' });
    add(O.plat, boxB(0.36, 0.08, 0.02), mat('#c9a06e'), [0, 0.03, 0.19], 0, 1, { group: 'platR' }); add(O.plat, boxB(0.02, 0.08, 0.34), mat('#c9a06e'), [-0.17, 0.03, 0.03], 0, 1, { group: 'platR' });
    // Futterecke: Matte, zwei Keramiknäpfe, Fleischstücke, Wasser
    O.bowls = group(R, [BOWLS.x, 0, BOWLS.z]);
    add(O.bowls, boxB(0.5, 0.008, 0.32), mat('#9cc6a0'), [0, 0.016, 0], 0, 1, { group: 'bowlMat', cast: false });
    O.bowlA = []; for (const [bx, col] of [[-0.11, '#e9e6e0'], [0.11, '#5f8fc9']]) { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(new THREE.Vector2(0.07 * (0.85 + 0.15 * u), u * 0.045)); }
      const b = group(O.bowls, [bx, 0.024, 0]); add(b, new THREE.LatheGeometry(pts, 28), new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'bowl' + bx }); add(b, new THREE.CircleGeometry(0.06, 24).rotateX(-PI / 2), mat(col), [0, 0.003, 0], 0, 1, { group: 'bowl' + bx, cast: false }); O.bowlA.push(b); }
    O.meat = []; for (let k = 0; k < 5; k++) O.meat.push(add(O.bowls, new THREE.DodecahedronGeometry(1, 0), mat(['#c8504a', '#b8443e', '#d86a5a'][k % 3]), [-0.11 + Math.cos(k * 1.3) * 0.03, 0.04, Math.sin(k * 1.3) * 0.03], [k, k * 2, 0], [0.016, 0.01, 0.014], { group: 'meat' + (k % 3), cast: false }));
    O.water = add(O.bowls, new THREE.CircleGeometry(0.058, 24).rotateX(-PI / 2), mat('#9fd6ee'), [0.11, 0.058, 0], 0, 1, { group: 'water', cast: false });
    // Schlafecke: zwei Hängematten an Wandhaken übereinander
    O.hams = HAM.y.map((y, k) => { const g = group(R, [HAM.x, y + 0.09, HAM.z]); const col = ['#e0b84a', '#5fa89a'][k];
      const hg = new THREE.PlaneGeometry(0.3, 0.52, 12, 4).rotateX(-PI / 2); const pp = hg.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i) / 0.15, z = pp.getZ(i) / 0.26; pp.setY(i, -0.09 * (1 - x * x) * (1 - 0.25 * z * z)); } hg.computeVertexNormals();
      const stT = canvasTex(64, 64, (gg, w, h) => { gg.fillStyle = col; gg.fillRect(0, 0, w, h); gg.fillStyle = 'rgba(255,255,255,0.28)'; for (let x = 0; x < w; x += 16) gg.fillRect(x, 0, 6, h); });
      add(g, hg, new THREE.MeshLambertMaterial({ color: '#ffffff', map: stT, side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'ham' + k });
      for (const sz of [-1, 1]) for (const sx of [-1, 1]) { const a = new THREE.Vector3(sx * 0.15, 0, sz * 0.26), b = new THREE.Vector3(0.24, 0.3, sz * 0.3); const L2 = a.distanceTo(b);
        const rg = group(g, [a.x, a.y, a.z]); rg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); add(rg, new THREE.CylinderGeometry(0.004, 0.004, L2, 5).translate(0, L2 / 2, 0), mat('#8a6a4a'), [0, 0, 0], 0, 1, { group: 'hamR', cast: false }); }
      for (const sz of [-1, 1]) add(g, new THREE.TorusGeometry(0.02, 0.005, 6, 12), mat('#c9ccd2'), [0.24, 0.3, sz * 0.3], [0, PI / 2, 0], 1, { group: 'hook', cast: false });
      return g; });
    // Bällebad: Holzkiste, bunte Bälle
    O.pit = group(R, [PIT.x, 0, PIT.z]); const pw = PIT.w, pd = PIT.d, ph = PIT.h, wood = mat('#d9a96e');
    O.pitFloor = add(O.pit, boxB(pw, 0.014, pd), mat('#c09060'), [0, 0.016, 0], 0, 1, { group: 'pitF' });
    O.pitWalls = [[0, pd / 2 - 0.009, pw, 0.018], [0, -pd / 2 + 0.009, pw, 0.018], [-pw / 2 + 0.009, 0, 0.018, pd - 0.036], [pw / 2 - 0.009, 0, 0.018, pd - 0.036]].map(([x, z, ww, dd], k) => add(O.pit, boxB(ww, ph, dd), wood, [x, 0.016, z], 0, 1, { group: 'pitW' + k }));
    O.balls = []; { const r = rng(21), cols = ['#ff5a7a', '#ffd23a', '#4fc3f7', '#7ed957', '#b388ff', '#ff9f43'];
      for (let k = 0; k < 70; k++) { const x = (r() - 0.5) * (pw - 0.08), z = (r() - 0.5) * (pd - 0.08), y = 0.06 + Math.floor(k / 18) * 0.05 + r() * 0.02;
        const m = add(O.pit, new THREE.SphereGeometry(0.03, 12, 10), mat(cols[k % 6]), [x, y, z], 0, 1, { group: 'ball' + (k % 6), cast: false }); m.userData = { p: [x, y, z], d: r() * 0.6 }; O.balls.push(m); } }
  }

  // ================= Licht =================
  O.amb = new THREE.AmbientLight('#fff4ea', 0.66 * PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#fff6ea', '#e4dccc', 0.16 * PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#ffd9a0', 0.5 * PI);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(4096, 4096);
  O.sun.shadow.radius = 12; O.sun.shadow.blurSamples = 12; O.sun.shadow.bias = -0.0006;
  scene.add(O.sun, O.sun.target);
  mergeStatics(statics);
  O.fer = makeFerretHQ('a'); R.add(O.fer);
  // Neu in Folge 2: Kornnatter-Terrarium + Futterstation an der linken Wand vorne
  O.terra = group(R, [TOFF.x, 0, TOFF.z]); buildTerra(O.terra, O);
  // Neu in Folge 3: Zimmervoliere für den Kanarienvogel an der Vorderwand
  buildVoliere(R, O);
  // Neu in Folge 4: Bodengehege für das Zwergkaninchen mitten im Zimmer (auf dem Teppich)
  buildGehege(R, O); O.kan = makeRabbitHQ(); R.add(O.kan);
  buildGlas(R, O); O.degu = makeDegu(); scene.add(O.degu);
  // Neu in Folge 6: Schildkrötentisch (Raummitte hinten) + Winterstarre-Kühlschrank links daneben
  buildTisch(R, O); O.turt = makeTurtle(); R.add(O.turt);
  // Neu in Folge 7: Hamster-Glasgehege in der rechten vorderen Ecke (Tür ist dafür nach links gerückt)
  buildHamGlas(R, O);   // Hamster-Modell legt die Seite an (outro_tiere.js braucht document)
  buildChinTurm(R, O);   // Folge 8: Chinchilla-Kletterturm hinter dem Aquarium
  buildMsGehege(R, O);   // Folge 9: Meerschweinchen-Gehege in der Raummitte
  buildIgGehege(R, O);   // Folge 10: Igel-Gehege im Mittelgang
  buildSittVol(R, O);    // Folge 11: Sittich-Voliere rechts in der Raummitte
  buildRatTurm(R, O);    // Folge 12: Rattenturm an der Rückwand (zwischen Rennmäusen und Bartagame)
  buildGeckoTerra(R, O); // Folge 13: Leopardgecko-Wüstenhaus auf dem Rennmaus-Sideboard
  buildMausGlas(R, O);   // Folge 14: Mäusehaus hoch an der rechten Wand über dem Hamster
  buildKatz(R, O);       // Folge 15: Kratzbaum vorne links, Katzenhochweg an der linken Wand, Katzenklo vorne
  return O;
}
function mergeStatics(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map(); const toRemove = [];
  root.traverse(o => {
    if (!o.isMesh || !o.userData.merge) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    let g = o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    g = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (Array.isArray(o.material)) {
      o.geometry.groups.forEach(gr => { const part = new THREE.BufferGeometry();
        for (const k of ['position', 'normal', 'uv']) { const a = g.attributes[k]; if (!a) continue; part.setAttribute(k, new THREE.BufferAttribute(a.array.slice(gr.start * a.itemSize, (gr.start + gr.count) * a.itemSize), a.itemSize)); }
        const key = mats[gr.materialIndex].uuid + '|' + o.userData.merge; if (!buckets.has(key)) buckets.set(key, { m: mats[gr.materialIndex], gs: [], k: o.userData.merge, cast: o.castShadow }); buckets.get(key).gs.push(part); });
    } else { const key = o.material.uuid + '|' + o.userData.merge; if (!buckets.has(key)) buckets.set(key, { m: o.material, gs: [], k: o.userData.merge, cast: o.castShadow }); buckets.get(key).gs.push(g); }
    toRemove.push(o);
  });
  toRemove.forEach(o => o.parent.remove(o));
  for (const { m, gs, k, cast } of buckets.values()) {
    const merged = mergeGeometries(gs.map(g => { if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }), false);
    const mesh = new THREE.Mesh(merged, m); mesh.castShadow = cast; mesh.receiveShadow = true; mesh.userData.lineGroup = 'm_' + k; root.add(mesh);
  }
}
