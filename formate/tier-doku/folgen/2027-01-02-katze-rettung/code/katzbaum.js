// Tier-Doku Rettungs-Reihe #15 – Katze: Kratzbaum bis fast unter die Decke (vorne links zwischen Schlangenhaus und Sessel),
// Katzenhochweg (Wandbretter an der linken Wand + Hängebrücke + Aussichtsbrett mit Napf), Katzenklo mit Deckel (vorne, neben dem Sessel).
// Raum-Koordinaten. Ab Folge 16 alles fertig (KB_FERTIG).
import * as THREE from 'three';
import { mat, add as add0, group, canvasTex, rng, smooth, easeOutBack, clamp01 } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;

export const KB = { x0: -2.24, x1: -1.8, z0: 2.04, z1: 2.52, top: 2.62 };
KB.cx = (KB.x0 + KB.x1) / 2; KB.cz = (KB.z0 + KB.z1) / 2;
export const POSTS = [{ x: -2.13, z: 2.4 }, { x: -1.9, z: 2.16 }];
export const PR = 0.055, SR = 0.066;                   // Pfosten-Radius (Holz), Sisal-Radius
export const CAVE = { x: KB.cx, z: KB.cz, w: 0.36, d: 0.34, h: 0.3, y: 0.05 };   // Höhle auf dem Sockel, Loch nach +x
// Plattformen (Oberkante y); k=3 reicht bis zur Wand (Anschluss an den Hochweg)
export const PLATS = [
  { x: -2.03, z: 2.3, r: 0.2, y: 0.6, round: true },
  { x: -1.98, z: 2.2, w: 0.4, d: 0.36, y: 1.08 },
  { x: -2.1, z: 2.34, r: 0.19, y: 1.55, round: true },
  { x0: -2.72, x1: -1.82, z0: 2.08, z1: 2.5, y: 2.0 },
];
export const HAMK = { x: (POSTS[0].x + POSTS[1].x) / 2, z: (POSTS[0].z + POSTS[1].z) / 2, y: 2.42, r: 0.17 };    // Hängematte oben zwischen den Pfosten
// Wandbretter an der linken Wand (x = -3,0), Tiefe 0,28
export const WB = { x0: -3.0, x1: -2.72 };
export const BOARDS = [{ z0: 2.08, z1: 2.5, y: 2.0 }, { z0: 1.44, z1: 1.93, y: 2.12 }, { z0: 0.84, z1: 1.32, y: 2.24 }, { z0: -0.18, z1: 0.34, y: 2.24 }];
export const BRIDGE = { z0: 0.34, z1: 0.84, y: 2.24, sag: 0.045, n: 9 };
export const NAPF = { x: -2.84, z: 0.12, y: 2.24 };            // Napf oben auf dem Aussichtsbrett
export const NAPF0 = { x: 1.78, z: 2.05 };                      // Napf vorher auf dem Boden (vorne rechts, neben der Tür)
export const KLO = { x: -0.55, z: 2.27, w: 0.46, d: 0.38, h: 0.38 };   // Katzenklo, Eingang nach -z (ins Zimmer)
export const WY = BRIDGE.y;
// Steg-Höhe auf dem Hochweg (für die Katze): z -> y
export function walkY(z) {
  for (const b of BOARDS) if (z >= b.z0 - 0.01 && z <= b.z1 + 0.01) return b.y + 0.035;
  if (z > BRIDGE.z0 && z < BRIDGE.z1) { const u = (z - BRIDGE.z0) / (BRIDGE.z1 - BRIDGE.z0); return BRIDGE.y + 0.02 - BRIDGE.sag * Math.sin(u * PI); }
  return BOARDS[0].y + 0.035;
}
export const KB_FERTIG = { base: 1, cave: 1, posts: [1, 1], sisal: [1, 1], plats: [1, 1, 1, 1], hamk: 1, topP: 1, boards: [1, 1, 1, 1], bridge: 1, napf: 1, napf0: 0, klo: { tray: 1, litter: 1, hood: 1, flap: 0 }, scr: 1, fill: 1 };
export const KB_LEER = { base: 0, cave: 0, posts: [0, 0], sisal: [0, 0], plats: [0, 0, 0, 0], hamk: 0, topP: 0, boards: [0, 0, 0, 0], bridge: 0, napf: 0, napf0: 0, klo: { tray: 0, litter: 0, hood: 0, flap: 0 }, scr: 0, fill: 0 };

const woodTex = (c1 = '#e3c08e', seed = 3) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); const r = rng(seed);
  g.strokeStyle = 'rgba(150,100,55,0.22)'; g.lineWidth = 1.5; for (let i = 0; i < 30; i++) { const y = r() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 5, W * 0.7, y - 5, W, y + 2); g.stroke(); } });
const plushTex = (c = '#d9cfc2', seed = 5) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); const r = rng(seed);
  for (let i = 0; i < 1800; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(90,70,50,0.1)'; g.fillRect(r() * W, r() * H, 2, 2); } }, [2, 2]);
const sisalTex = () => canvasTex(128, 256, (g, W, H) => { g.fillStyle = '#cfae76'; g.fillRect(0, 0, W, H); const r = rng(9);
  for (let y = 0; y < H; y += 8) { g.fillStyle = y % 16 ? '#b8965e' : '#dcbd86'; g.fillRect(0, y, W, 5); g.fillStyle = 'rgba(120,90,50,0.35)'; g.fillRect(0, y + 5, W, 1.5); }
  for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(255,240,200,0.3)'; g.fillRect(r() * W, r() * H, 4, 1); } }, [3, 18]);
const litterTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#e6dccb'; g.fillRect(0, 0, W, H); const r = rng(33);
  for (let i = 0; i < 2200; i++) { g.fillStyle = ['#d5c8b2', '#f4ede0', '#c9baa0', '#ffffff'][i % 4]; g.beginPath(); g.arc(r() * W, r() * H, 1 + r() * 2.2, 0, 7); g.fill(); } });

export function buildKatz(R, O) {
  const D = O.kb = {};
  const woodL = mat('#ffffff', { map: woodTex('#e6c99a', 21) }), woodD = mat('#ffffff', { map: woodTex('#b88a58', 22) });
  const plush = mat('#ffffff', { map: plushTex('#cfc3b3', 7) }), plush2 = mat('#ffffff', { map: plushTex('#9fb3a8', 8) });
  const sisal = mat('#ffffff', { map: sisalTex() }), metal = mat('#3a3f48');
  // --- Sockel -------------------------------------------------------------------------------------------------------------
  D.base = group(R, [KB.cx, 0, KB.cz]); add(D.base, boxB(KB.x1 - KB.x0, 0.05, KB.z1 - KB.z0), plush, [0, 0.002, 0], 0, 1, { group: 'kbBase' });
  add(D.base, boxB(KB.x1 - KB.x0 + 0.01, 0.012, KB.z1 - KB.z0 + 0.01), woodD, [0, 0.0, 0], 0, 1, { group: 'kbBaseW', cast: false });
  // --- Höhle (Plüsch-Würfel mit rundem Eingang nach +x) ----------------------------------------------------------------------
  { const c = CAVE; D.cave = group(R, [c.x, c.y, c.z]); const wt = 0.025;
    add(D.cave, boxB(c.w, wt, c.d), plush2, [0, 0, 0], 0, 1, { group: 'kbCave' }); add(D.cave, boxB(c.w, wt, c.d), plush2, [0, c.h - wt, 0], 0, 1, { group: 'kbCave' });
    add(D.cave, boxB(wt, c.h, c.d), plush2, [-c.w / 2 + wt / 2, 0, 0], 0, 1, { group: 'kbCave' });
    for (const s of [-1, 1]) add(D.cave, boxB(c.w, c.h, wt), plush2, [0, 0, s * (c.d / 2 - wt / 2)], 0, 1, { group: 'kbCave' });
    const sh = new THREE.Shape(); sh.moveTo(-c.d / 2, 0); sh.lineTo(c.d / 2, 0); sh.lineTo(c.d / 2, c.h); sh.lineTo(-c.d / 2, c.h); sh.closePath();
    const hp = new THREE.Path(); hp.absarc(0, c.h * 0.48, 0.095, 0, PI * 2, true); sh.holes.push(hp);
    add(D.cave, new THREE.ExtrudeGeometry(sh, { depth: wt, bevelEnabled: false, curveSegments: 28 }).rotateY(PI / 2), plush2, [c.w / 2 - wt, 0, 0], 0, 1, { group: 'kbCaveF' });
    add(D.cave, new THREE.PlaneGeometry(c.d - 0.06, c.w - 0.06).rotateX(-PI / 2), mat('#6f8a7e'), [0, wt + 0.001, 0], 0, 1, { group: 'kbCaveIn', cast: false }); }
  // --- Pfosten (Holz) + Sisal-Hülle (wächst von unten) -----------------------------------------------------------------------
  const PH = KB.top - 0.05;
  D.posts = POSTS.map((p, k) => { const g = group(R, [p.x, 0.05, p.z]); add(g, new THREE.CylinderGeometry(PR, PR, PH, 20).translate(0, PH / 2, 0), woodL, [0, 0, 0], 0, 1, { group: 'kbPost' + k }); return g; });
  D.sisal = POSTS.map((p, k) => { const g = group(R, [p.x, 0.05, p.z]); add(g, new THREE.CylinderGeometry(SR, SR, PH - 0.02, 24, 1, true).translate(0, (PH - 0.02) / 2, 0), sisal, [0, 0.01, 0], [0, k * 1.3, 0], 1, { group: 'kbSis' + k }); return g; });
  // --- Plattformen (Plüsch auf Holz) ---------------------------------------------------------------------------------------
  D.plats = PLATS.map((p, k) => { let g;
    if (p.round) { g = group(R, [p.x, p.y, p.z]); add(g, new THREE.CylinderGeometry(p.r, p.r, 0.03, 36).translate(0, -0.03, 0), woodD, [0, 0, 0], 0, 1, { group: 'kbPl' + k });
      add(g, new THREE.CylinderGeometry(p.r - 0.008, p.r - 0.008, 0.012, 36).translate(0, -0.004, 0), plush, [0, 0, 0], 0, 1, { group: 'kbPlP' + k, cast: false }); }
    else if (p.w) { g = group(R, [p.x, p.y, p.z]); add(g, boxB(p.w, 0.03, p.d).translate(0, -0.042, 0), woodD, [0, 0, 0], 0, 1, { group: 'kbPl' + k });
      add(g, boxB(p.w - 0.02, 0.012, p.d - 0.02).translate(0, -0.012, 0), plush, [0, 0, 0], 0, 1, { group: 'kbPlP' + k, cast: false }); }
    else { const w = p.x1 - p.x0, d = p.z1 - p.z0; g = group(R, [(p.x0 + p.x1) / 2, p.y, (p.z0 + p.z1) / 2]); add(g, boxB(w, 0.03, d).translate(0, -0.042, 0), woodD, [0, 0, 0], 0, 1, { group: 'kbPl' + k });
      add(g, boxB(w - 0.02, 0.012, d - 0.02).translate(0, -0.012, 0), plush, [0, 0, 0], 0, 1, { group: 'kbPlP' + k, cast: false }); }
    g.userData.y0 = p.y; return g; });
  // --- Deckenplatte oben (Pfosten enden knapp unter der Decke) ------------------------------------------------------------
  D.topP = group(R, [KB.cx - 0.01, KB.top, KB.cz]); add(D.topP, boxB(0.42, 0.03, 0.42), woodD, [0, 0, 0], [0, 0.78, 0], 1, { group: 'kbTop' });
  // --- Hängematte: Stoffschale zwischen zwei Querstangen ---------------------------------------------------------------------
  { const a = Math.atan2(POSTS[1].z - POSTS[0].z, POSTS[1].x - POSTS[0].x), L = Math.hypot(POSTS[1].x - POSTS[0].x, POSTS[1].z - POSTS[0].z) - 0.1;
    D.hamk = group(R, [HAMK.x, HAMK.y, HAMK.z], [0, -a, 0]);
    for (const s of [-1, 1]) add(D.hamk, new THREE.CylinderGeometry(0.008, 0.008, 0.34, 8).rotateX(PI / 2), metal, [s * (L / 2 + 0.02), 0.0, 0], 0, 1, { group: 'kbHbar' });
    const cloth = new THREE.CylinderGeometry(HAMK.r, HAMK.r, L, 28, 1, true, PI, PI).rotateZ(PI / 2);   // Halbschale, offen nach oben
    add(D.hamk, cloth, new THREE.MeshLambertMaterial({ color: '#c96a5a', side: THREE.DoubleSide }), [0, 0.0, 0], 0, [1, 0.62, 1], { group: 'kbHam' });
    const rim = new THREE.MeshLambertMaterial({ color: '#f3e7d6' });
    for (const s of [-1, 1]) add(D.hamk, new THREE.BoxGeometry(L, 0.012, 0.012), rim, [0, 0, s * HAMK.r], 0, 1, { group: 'kbHamR' }); }
  // --- Wandbretter + Konsolen ------------------------------------------------------------------------------------------------
  D.boards = BOARDS.map((b, k) => { const d = b.z1 - b.z0, g = group(R, [(WB.x0 + WB.x1) / 2, b.y, (b.z0 + b.z1) / 2]);
    add(g, boxB(WB.x1 - WB.x0, 0.032, d).translate(0, -0.044, 0), woodD, [0, 0, 0], 0, 1, { group: 'kbB' + k });
    add(g, boxB(WB.x1 - WB.x0 - 0.02, 0.012, d - 0.02).translate(0, -0.012, 0), plush, [0, 0, 0], 0, 1, { group: 'kbBP' + k, cast: false });
    for (const s of [-1, 1]) { const bg = group(g, [-(WB.x1 - WB.x0) / 2 + 0.006, -0.044, s * (d / 2 - 0.06)]);
      add(bg, new THREE.BoxGeometry(0.2, 0.012, 0.022).translate(0.1, -0.006, 0), metal, [0, 0, 0], 0, 1, { group: 'kbBr' + k });
      add(bg, new THREE.BoxGeometry(0.012, 0.18, 0.022).translate(0, -0.09, 0), metal, [0, 0, 0], 0, 1, { group: 'kbBr' + k });
      add(bg, new THREE.BoxGeometry(0.012, 0.24, 0.02).translate(0, -0.12, 0), metal, [0.0, -0.005, 0], [0, 0, 0.78], 1, { group: 'kbBr' + k }); }
    g.userData.x0 = g.position.x; return g; });
  // --- Hängebrücke: Holzlatten an zwei Seilen ----------------------------------------------------------------------------------
  { const B = BRIDGE, bx = (WB.x0 + WB.x1) / 2, w = WB.x1 - WB.x0 - 0.02; D.slats = [];
    for (let i = 0; i < B.n; i++) { const u = (i + 0.5) / B.n, z = B.z0 + (B.z1 - B.z0) * u, y = B.y - 0.02 - B.sag * Math.sin(u * PI);
      D.slats.push(add(R, boxB(w, 0.018, 0.045), woodL, [bx, y, z], [0.0, 0, 0], 1, { group: 'kbSlat' + (i % 2) })); }
    const ropeM = mat('#e9d7b0'); D.ropes = [];
    for (const xo of [WB.x0 + 0.03, WB.x1 - 0.015]) { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(new THREE.Vector3(xo, B.y + 0.1 - (B.sag + 0.02) * Math.sin(u * PI), B.z0 + (B.z1 - B.z0) * u)); }
      D.ropes.push(add(R, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.006, 6, false), ropeM, [0, 0, 0], 0, 1, { group: 'kbRope' }));
      for (let i = 0; i <= 4; i++) { const u = i / 4, z = B.z0 + (B.z1 - B.z0) * u, y0 = B.y - 0.02 - B.sag * Math.sin(u * PI), y1 = B.y + 0.1 - (B.sag + 0.02) * Math.sin(u * PI);
        D.ropes.push(add(R, new THREE.CylinderGeometry(0.004, 0.004, y1 - y0, 6).translate(0, (y1 - y0) / 2, 0), ropeM, [xo, y0, z], 0, 1, { group: 'kbRope' })); } } }
  // --- Napf (zwei Schalen: Futter + Wasser) ------------------------------------------------------------------------------------
  const mkBowl = (col, fill) => { const g = new THREE.Group(); add(g, new THREE.CylinderGeometry(0.065, 0.05, 0.04, 28).translate(0, 0.02, 0), mat(col), [0, 0, 0], 0, 1, { group: 'kbBowl' + col });
    add(g, new THREE.CylinderGeometry(0.056, 0.056, 0.004, 28), mat(fill), [0, 0.034, 0], 0, 1, { group: 'kbBowlF' + col, cast: false }); return g; };
  D.napf = group(R, [NAPF.x, NAPF.y - 0.0, NAPF.z]); { const a = mkBowl('#e2574c', '#9a5a32'); a.position.z = 0.07; D.napf.add(a); const b = mkBowl('#4f8fd0', '#bfe3f7'); b.position.z = -0.08; D.napf.add(b); }
  // Futterbröckchen
  { const r = rng(14); for (let i = 0; i < 9; i++) add(D.napf.children[0], new THREE.SphereGeometry(0.009, 6, 5), mat('#7a4424'), [(r() - 0.5) * 0.07, 0.039, (r() - 0.5) * 0.07], 0, [1, 0.7, 1], { group: 'kbKib', cast: false }); }
  D.napf0 = group(R, [NAPF0.x, 0.004, NAPF0.z]); { const a = mkBowl('#e2574c', '#9a5a32'); D.napf0.add(a); const r = rng(15); for (let i = 0; i < 9; i++) add(a, new THREE.SphereGeometry(0.009, 6, 5), mat('#7a4424'), [(r() - 0.5) * 0.07, 0.039, (r() - 0.5) * 0.07], 0, [1, 0.7, 1], { group: 'kbKib0', cast: false }); }
  // --- Katzenklo -------------------------------------------------------------------------------------------------------------
  { const k = KLO; D.klo = {}; const tray = mat('#5d8f9a'), hood = mat('#f1ece3'), flapM = new THREE.MeshLambertMaterial({ color: '#cfe6ee', transparent: true, opacity: 0.55, side: THREE.DoubleSide });
    D.klo.tray = group(R, [k.x, 0.004, k.z]); const th = 0.12, wt = 0.016;
    add(D.klo.tray, boxB(k.w, wt, k.d), tray, [0, 0, 0], 0, 1, { group: 'kloT' });
    for (const s of [-1, 1]) { add(D.klo.tray, boxB(k.w, th, wt), tray, [0, 0, s * (k.d / 2 - wt / 2)], 0, 1, { group: 'kloT' }); add(D.klo.tray, boxB(wt, th, k.d), tray, [s * (k.w / 2 - wt / 2), 0, 0], 0, 1, { group: 'kloT' }); }
    D.klo.litter = add(D.klo.tray, boxB(k.w - 2 * wt - 0.002, 1, k.d - 2 * wt - 0.002), mat('#ffffff', { map: litterTex() }), [0, wt, 0], 0, [1, 0.07, 1], { group: 'kloL', cast: false });
    D.klo.hood = group(R, [k.x, 0.004 + th - 0.01, k.z]); const hh = k.h - th + 0.01, R0 = k.w / 2;
    // Haube: Rückwand-Bogen + Tonnendach, Front mit rundem Eingang
    const arch = (hole) => { const s = new THREE.Shape(); const hw = k.w / 2 + 0.01, wallH = hh - R0 * 0.55; s.moveTo(-hw, 0); s.lineTo(hw, 0); s.lineTo(hw, wallH); s.absellipse(0, wallH, hw, R0 * 0.55, 0, PI, false); s.lineTo(-hw, 0);
      if (hole) { const p = new THREE.Path(); p.absarc(0, 0.13, 0.095, 0, PI * 2, true); s.holes.push(p); } return s; };
    add(D.klo.hood, new THREE.ExtrudeGeometry(arch(true), { depth: 0.014, bevelEnabled: false, curveSegments: 28 }), hood, [0, 0, -k.d / 2 - 0.006], 0, 1, { group: 'kloH' });
    add(D.klo.hood, new THREE.ExtrudeGeometry(arch(false), { depth: 0.014, bevelEnabled: false, curveSegments: 28 }), hood, [0, 0, k.d / 2 - 0.008], 0, 1, { group: 'kloH' });
    { const hw = k.w / 2 + 0.01, wallH = hh - R0 * 0.55; for (const s of [-1, 1]) add(D.klo.hood, boxB(0.014, wallH, k.d + 0.004), hood, [s * (hw - 0.007), 0, 0.001], 0, 1, { group: 'kloH' });
      add(D.klo.hood, new THREE.CylinderGeometry(1, 1, k.d + 0.004, 32, 1, true, -PI / 2, PI).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: '#f1ece3', side: THREE.DoubleSide }), [0, wallH, 0.001], 0, [hw, R0 * 0.55, 1], { group: 'kloH' });
      // Griff oben + Lüftungsschlitze
      add(D.klo.hood, new THREE.TorusGeometry(0.05, 0.01, 8, 18, PI), mat('#5d8f9a'), [0, wallH + R0 * 0.55, 0], [0, PI / 2, 0], 1, { group: 'kloG' }); }
    // Klappe (hängt oben am Eingang, schwingt)
    D.klo.flap = group(R, [k.x, 0.004 + th - 0.01 + 0.13 + 0.095, k.z - k.d / 2 - 0.012]);
    add(D.klo.flap, new THREE.CircleGeometry(0.095, 28).translate(0, -0.095, 0), flapM, [0, 0, 0], 0, 1, { group: 'kloF', cast: false });
    add(D.klo.flap, new THREE.CylinderGeometry(0.006, 0.006, 0.07, 8).rotateZ(PI / 2), mat('#5d8f9a'), [0, 0, 0], 0, 1, { group: 'kloFa' });
    // Schaufel neben dem Klo
    D.klo.scoop = group(R, [k.x + k.w / 2 + 0.06, 0.004, k.z - 0.05], [0, 0.4, 0]);
    add(D.klo.scoop, boxB(0.07, 0.012, 0.09), mat('#5d8f9a'), [0, 0, 0], 0, 1, { group: 'kloS' }); add(D.klo.scoop, boxB(0.02, 0.012, 0.11), mat('#5d8f9a'), [0, 0.004, 0.1], 0, 1, { group: 'kloS' }); }
  // --- Kratzspuren am Sessel (linke Armlehne) --------------------------------------------------------------------------------
  { const ax = -1.3, az = 2.12, ra = 0.25; D.scr = group(R, [ax, 0, az], [0, ra, 0]);
    for (let i = 0; i < 4; i++) add(D.scr, new THREE.BoxGeometry(0.004, 0.13, 0.008), mat('#6e5234'), [-0.381, 0.35 + (i % 2) * 0.02, -0.16 + i * 0.022], [0.15, 0, 0], 1, { group: 'scr', cast: false }); }
  return D;
}

const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const sy = (m, k) => { m.visible = k > 0.02; m.scale.y = Math.max(0.001, smooth(k)); };
const popS = (m, k) => { m.visible = k > 0.02; const c = pop(k); m.scale.set(c, c, c); };
export function applyKatz(O, g) {
  const D = O.kb;
  D.base.visible = g.base > 0.02; D.base.scale.set(pop(g.base), 1, pop(g.base));
  popS(D.cave, g.cave);
  D.posts.forEach((m, k) => sy(m, g.posts[k]));
  D.sisal.forEach((m, k) => sy(m, g.sisal[k]));
  D.plats.forEach((m, k) => { const u = g.plats[k]; m.visible = u > 0.02; const c = pop(u); m.scale.set(c, 1, c); m.position.y = m.userData.y0 + (1 - smooth(u)) * 0.12; });
  D.topP.visible = g.topP > 0.02; D.topP.position.y = KB.top + (1 - smooth(g.topP)) * 0.15; D.topP.scale.setScalar(pop(g.topP));
  popS(D.hamk, g.hamk);
  D.boards.forEach((m, k) => { const u = g.boards[k]; m.visible = u > 0.02; m.position.x = m.userData.x0 + (1 - easeOutBack(u)) * 0.3; m.scale.set(Math.max(0.001, smooth(u)), 1, 1); });
  const nb = D.slats.length; D.slats.forEach((m, i) => { const u = clamp01(g.bridge * (nb + 2) - i); m.visible = u > 0.02; m.scale.set(1, 1, pop(u)); });
  D.ropes.forEach(m => m.visible = g.bridge > 0.98);
  D.napf.visible = g.napf > 0.02; D.napf.scale.setScalar(pop(g.napf));
  D.napf0.visible = (g.napf0Pos ? 1 : g.napf0) > 0.02; if (g.napf0Pos) { D.napf0.position.set(...g.napf0Pos); D.napf0.rotation.set(g.napf0Rot || 0, 0, (g.napf0Rot || 0) * 0.5); } else { D.napf0.position.set(NAPF0.x, 0.004, NAPF0.z); D.napf0.rotation.set(0, 0, 0); }
  D.napf0.children[0].children.slice(2).forEach(m => m.visible = (g.fill ?? 1) > 0.5);
  const K = g.klo; D.klo.tray.visible = K.tray > 0.02; D.klo.tray.scale.set(pop(K.tray), 1, pop(K.tray));
  D.klo.litter.visible = K.litter > 0.02; D.klo.litter.scale.y = Math.max(0.001, 0.07 * smooth(K.litter));
  D.klo.hood.visible = K.hood > 0.02; D.klo.hood.position.y = 0.114 + (1 - smooth(K.hood)) * 0.5;
  D.klo.flap.visible = K.hood > 0.98; D.klo.flap.rotation.x = K.flap || 0;
  D.klo.scoop.visible = K.hood > 0.98;
  D.scr.visible = g.scr > 0.5;
}
