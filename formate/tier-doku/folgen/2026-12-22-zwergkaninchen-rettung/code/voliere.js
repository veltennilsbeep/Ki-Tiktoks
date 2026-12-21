// Tier-Doku Rettungs-Reihe #3 – Kanarienvogel: Zimmervoliere an der Vorderwand (Raum-Koordinaten des Tierheims),
// kleiner Käfig (Start), Badehaus an der Tür, Futterhaus mit Glaswänden, Nachtrollo, Kanarienvogel-Modell (HQ).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;

// Voliere: Vorderseite (zum Raum) bei z0, Rückseite an der Wand bei z1
export const V = { x0: -0.1, x1: 1.35, z0: 1.9, z1: 2.5, yb: 0.36, y0: 0.44, y1: 2.12 };
export const VC = { x: (V.x0 + V.x1) / 2, z: (V.z0 + V.z1) / 2 };
export const VDOOR = { x0: 0.12, x1: 0.46, y0: 0.66, y1: 1.08 };              // Tür in der Vorderseite (öffnet nach links außen)
export const BATH = { x: (VDOOR.x0 + VDOOR.x1) / 2, y: VDOOR.y0 - 0.005, z: V.z0 - 0.13, w: 0.32, d: 0.24, h: 0.24 };   // Badehaus außen vor der Tür
export const BOWL = { x: 1.02, z: 2.1 };                                     // Körnernapf / Futterhaus auf dem Wannenboden
export const SPROUT = { x: 0.7, z: 2.06 };                                   // Keimfutter-Schale
export const CAGE = { x: 0.3, z: 0.95, r: 0.15, h: 0.3 };                    // kleiner Käfig am Landeplatz
// Plastikstangen (y, z) und Naturäste ([a], [b], r)
export const PERCH = [{ y: 0.98, z: 2.2 }, { y: 1.5, z: 2.28 }];
export const BRANCH = [
  [[V.x0 + 0.03, 0.82, V.z1 - 0.1], [V.x1 - 0.03, 1.12, V.z0 + 0.12], 0.02],
  [[V.x0 + 0.03, 1.42, V.z0 + 0.1], [V.x1 - 0.03, 1.26, V.z1 - 0.12], 0.014],
  [[V.x0 + 0.2, 1.78, V.z1 - 0.08], [V.x1 - 0.25, 1.7, V.z0 + 0.1], 0.011],
];
export const brAt = (k, u) => { const [a, b, r] = BRANCH[k]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + r * 0.95, a[2] + (b[2] - a[2]) * u]; };
export const brYaw = k => { const [a, b] = BRANCH[k]; return Math.atan2(b[0] - a[0], b[2] - a[2]); };

const barkTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#8a6136'; g.fillRect(0, 0, W, H); const r = rng(9);
  for (let i = 0; i < 900; i++) { g.fillStyle = ['#6e4a26', '#9c7044', '#7a5430', '#a47a4c'][i % 4]; g.fillRect(r() * W, r() * H, 2 + r() * 4, 14 + r() * 40); } }, [1, 3]);
const fabricTex = () => canvasTex(1024, 1024, (g, W, H) => { g.fillStyle = '#2b3b66'; g.fillRect(0, 0, W, H); const r = rng(14);
  g.fillStyle = 'rgba(255,255,255,0.05)'; for (let x = 0; x < W; x += 8) g.fillRect(x, 0, 2, H);
  for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H, s = 10 + r() * 14; g.fillStyle = i % 3 ? '#f4d46a' : '#e9eefc'; g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? s * 0.42 : s, a = -PI / 2 + k * PI / 5; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
  g.fillStyle = '#f4ead0'; g.beginPath(); g.arc(W * 0.7, H * 0.22, 46, 0, 7); g.fill(); g.fillStyle = '#2b3b66'; g.beginPath(); g.arc(W * 0.7 + 22, H * 0.22 - 10, 42, 0, 7); g.fill(); }, [1, 1]);
const meshTex = () => canvasTex(256, 256, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = 'rgba(52,56,64,0.95)'; g.lineWidth = 5; for (let x = 2; x <= W; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 2; y <= H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } });
const sandTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#ead7ae'; g.fillRect(0, 0, W, H); const r = rng(6); for (let i = 0; i < 5000; i++) { g.fillStyle = ['#dcc69a', '#f2e2be', '#cfb888', '#e6d0a2'][i % 4]; g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 2); } }, [3, 1.2]);
const glassM = () => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide });

export function buildVoliere(R, O) {
  const { x0, x1, z0, z1, yb, y0, y1 } = V, cx = VC.x, cz = VC.z, w = x1 - x0, d = z1 - z0, H = y1 - y0;
  const frameM = mat('#f4f1ea'), barM = mat('#7c828c'), woodM = mat('#c99a63'), woodD = mat('#a8794a');
  O.vo = {};
  // --- Unterbau + Bodenwanne (Holzkommode mit Rollen, Wanne mit Sand)
  O.vo.base = group(R, [cx, 0, cz]);
  add(O.vo.base, boxB(w, yb - 0.06, d), woodM, [0, 0.06, 0], 0, 1, { group: 'voCab' });
  for (const s of [-1, 0, 1]) add(O.vo.base, boxB(w / 3 - 0.03, yb - 0.12, 0.014), woodD, [s * w / 3, 0.09, -d / 2 - 0.006], 0, 1, { group: 'voCabD' + s });
  for (const s of [-1, 0, 1]) add(O.vo.base, boxB(0.08, 0.016, 0.016), mat('#d8c08a'), [s * w / 3, yb - 0.1, -d / 2 - 0.02], 0, 1, { group: 'voCabK' + s });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(O.vo.base, new THREE.CylinderGeometry(0.03, 0.03, 0.06, 14).translate(0, 0.03, 0), mat('#5a5f68'), [sx * (w / 2 - 0.05), 0, sz * (d / 2 - 0.06)], 0, 1, { group: 'voFoot' });
  O.vo.tray = group(R, [cx, yb, cz]);
  add(O.vo.tray, boxB(w + 0.03, y0 - yb, d + 0.03), mat('#7fc3d8'), [0, 0, 0], 0, 1, { group: 'voTray' });
  add(O.vo.tray, boxB(w - 0.02, 0.006, d - 0.02), mat('#ffffff', { map: sandTex() }), [0, y0 - yb - 0.004, 0], 0, 1, { group: 'voSand', cast: false });
  // --- Eckpfosten + Gitterwände (Stäbe als Geometrie, 4,5 cm Raster), je Wand eigene Gruppe (fahren nacheinander hoch)
  const SP = 0.045;
  O.vo.posts = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => add(R, boxB(0.03, H, 0.03), frameM, [x, y0, z], 0, 1, { group: 'voPost' }));
  const panel = (len, axis, holeX) => { const gs = []; const n = Math.round(len / SP);
    for (let i = 1; i < n; i++) { const s = -len / 2 + i * len / n; const xw = axis === 'x' ? s : 0;
      if (holeX && axis === 'x' && xw + cx > holeX[0] - 0.005 && xw + cx < holeX[1] + 0.005) { for (const [a, b] of [[0, VDOOR.y0 - y0], [VDOOR.y1 - y0, H]]) { const g = new THREE.CylinderGeometry(0.0035, 0.0035, b - a, 6); g.translate(xw, (a + b) / 2, 0); gs.push(g); } continue; }
      const g = new THREE.CylinderGeometry(0.0035, 0.0035, H - 0.01, 6); g.translate(axis === 'x' ? s : 0, H / 2, axis === 'x' ? 0 : s); gs.push(g); }
    for (const y of [0.012, H * 0.5, H - 0.014]) { const g = new THREE.BoxGeometry(axis === 'x' ? len : 0.016, 0.016, axis === 'x' ? 0.016 : len); g.translate(0, y, 0); gs.push(g); }
    if (holeX) for (const y of [VDOOR.y0 - y0, VDOOR.y1 - y0]) { const g = new THREE.BoxGeometry(holeX[1] - holeX[0] + 0.02, 0.016, 0.016); g.translate((holeX[0] + holeX[1]) / 2 - cx, y, 0); gs.push(g); }
    return mergeGeometries(gs.map(g => g.toNonIndexed())); };
  O.vo.walls = [[panel(w, 'x'), [cx, y0, z1 - 0.004]], [panel(d, 'z'), [x0, y0, cz]], [panel(d, 'z'), [x1, y0, cz]], [panel(w, 'x', [VDOOR.x0, VDOOR.x1]), [cx, y0, z0]]]
    .map(([g, p], k) => add(R, g, barM, p, 0, 1, { group: 'voWall' + k, noPass: true }));
  // --- feines Gitter (Drahtgeflecht, außen vor den Stäben; noPass -> keine Linien), Schiebt sich von oben herunter
  const mT = meshTex(); mT.wrapS = mT.wrapT = THREE.RepeatWrapping; mT.anisotropy = 8;
  const meshM = (rx, ry) => { const t = mT.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }); };
  const fine = 0.012; // Maschenweite 1,2 cm
  O.vo.fine = [];
  { const mk = (W2, pos, ry) => { const g = new THREE.PlaneGeometry(W2, H - 0.02); g.translate(0, -(H - 0.02) / 2, 0); const m = add(R, g, meshM(W2 / (fine * 8), (H - 0.02) / (fine * 8)), [pos[0], y1 - 0.01, pos[2]], [0, ry, 0], 1, { group: 'voFine', cast: false, noPass: true }); O.vo.fine.push(m); return m; };
    // Vorderseite in 2 Stücken links/rechts der Tür + Stück über/unter der Tür entfällt (Tür hat eigenes Geflecht)
    mk(VDOOR.x0 - x0 - 0.012, [(x0 + VDOOR.x0) / 2, 0, z0 - 0.012], 0); mk(x1 - VDOOR.x1 - 0.012, [(VDOOR.x1 + x1) / 2, 0, z0 - 0.012], 0);
    mk(d - 0.02, [x0 - 0.012, 0, cz], PI / 2); mk(d - 0.02, [x1 + 0.012, 0, cz], PI / 2); }
  O.vo.fineTop = []; // Stücke über und unter der Tür
  for (const [ya, yb2] of [[y0 + 0.01, VDOOR.y0], [VDOOR.y1, y1 - 0.01]]) { const W2 = VDOOR.x1 - VDOOR.x0 + 0.012, Hh = yb2 - ya; const g = new THREE.PlaneGeometry(W2, Hh); g.translate(0, -Hh / 2, 0);
    O.vo.fineTop.push(add(R, g, meshM(W2 / (fine * 8), Hh / (fine * 8)), [(VDOOR.x0 + VDOOR.x1) / 2, yb2, z0 - 0.012], 0, 1, { group: 'voFine', cast: false, noPass: true })); }
  // --- Dach (senkt sich): Rahmen + Querstäbe
  O.vo.roof = group(R, [cx, y1, cz]);
  { const gs = []; const bx = (a, b, c, x, y, z) => { const g = new THREE.BoxGeometry(a, b, c); g.translate(x, y, z); gs.push(g.toNonIndexed()); };
    bx(w + 0.05, 0.032, 0.032, 0, 0.016, -d / 2); bx(w + 0.05, 0.032, 0.032, 0, 0.018, d / 2); bx(0.032, 0.032, d - 0.032, -w / 2, 0.02, 0); bx(0.032, 0.032, d - 0.032, w / 2, 0.022, 0);
    for (let i = 1; i < 32; i++) { const g = new THREE.CylinderGeometry(0.0035, 0.0035, d, 6).rotateX(PI / 2); g.translate(-w / 2 + i * w / 32, 0.024, 0); gs.push(g.toNonIndexed()); }
    add(O.vo.roof, mergeGeometries(gs), frameM, [0, 0, 0], 0, 1, { group: 'voRoof' }); }
  // --- Tür (Scharnier links) mit Riegel + Schloss
  O.vo.door = group(R, [VDOOR.x0, VDOOR.y0, z0 - 0.002]);
  { const dw = VDOOR.x1 - VDOOR.x0, dh = VDOOR.y1 - VDOOR.y0, gs = [];
    const bx = (a, b, c, x, y, z) => { const g = new THREE.BoxGeometry(a, b, c); g.translate(x, y, z); gs.push(g.toNonIndexed()); };
    bx(dw, 0.016, 0.016, dw / 2, 0.008, 0); bx(dw, 0.016, 0.016, dw / 2, dh - 0.008, 0); bx(0.016, dh, 0.016, 0.008, dh / 2, 0); bx(0.016, dh, 0.016, dw - 0.008, dh / 2, 0);
    for (let i = 1; i < 8; i++) { const g = new THREE.CylinderGeometry(0.0035, 0.0035, dh - 0.02, 6); g.translate(i * dw / 8, dh / 2, 0); gs.push(g.toNonIndexed()); }
    add(O.vo.door, mergeGeometries(gs), frameM, [0, 0, 0], 0, 1, { group: 'voDoor' });
    const g2 = new THREE.PlaneGeometry(dw - 0.02, dh - 0.02); O.vo.doorFine = add(O.vo.door, g2, meshM((dw - 0.02) / (fine * 8), (dh - 0.02) / (fine * 8)), [dw / 2, dh / 2, -0.012], 0, 1, { group: 'voFine', cast: false, noPass: true });
    // Vorhängeschloss (Bügel + Körper) am Türrand rechts
    O.vo.lock = group(R, [VDOOR.x1 + 0.006, (VDOOR.y0 + VDOOR.y1) / 2, z0 - 0.03]);
    add(O.vo.lock, boxB(0.05, 0.045, 0.02), mat('#d9a93a'), [0, -0.045, 0], 0, 1, { group: 'voLock' });
    add(O.vo.lock, new THREE.TorusGeometry(0.016, 0.004, 8, 18, PI), mat('#b8bec6'), [0, 0, 0], 0, 1, { group: 'voLockB' });
    add(O.vo.lock, new THREE.CircleGeometry(0.006, 12), mat('#3a2f20'), [0, -0.024, 0.0105], 0, 1, { group: 'voLockK', cast: false });
    O.vo.latch = add(R, boxB(0.05, 0.012, 0.012), mat('#b8bec6'), [VDOOR.x1 - 0.02, (VDOOR.y0 + VDOOR.y1) / 2 - 0.006, z0 - 0.02], 0, 1, { group: 'voLatch' }); }
  // --- Plastikstangen (glatt, hellblau)
  O.vo.perch = PERCH.map((p, k) => add(R, new THREE.CylinderGeometry(0.009, 0.009, w - 0.04, 14), mat('#8fc9e6'), [cx, p.y, p.z], [0, 0, PI / 2], 1, { group: 'voPerch' + k }));
  // --- Naturäste (verschieden dick, mit Seitenzweigen; wachsen vom Ansatz aus)
  const bT = barkTex(); bT.wrapS = bT.wrapT = THREE.RepeatWrapping;
  O.vo.branches = BRANCH.map(([a, b, r], k) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
    const g = group(R, a); g.lookAt(B); const inner = group(g); const geo = new THREE.CylinderGeometry(r * 0.75, r, L, 12); geo.rotateX(PI / 2); geo.translate(0, 0, L / 2);
    const bm = mat('#ffffff', { map: bT }); add(inner, geo, bm, [0, 0, 0], 0, 1, { group: 'voBr' + k });
    for (const [u, rx, rz, l2] of [[0.35, 0.8, 0.6, 0.16], [0.66, -0.9, -0.4, 0.12]]) { const tw = new THREE.CylinderGeometry(r * 0.35, r * 0.55, l2, 8); tw.translate(0, l2 / 2, 0);
      add(inner, tw, bm, [0, 0, L * u], [rx, 0, rz], 1, { group: 'voBr' + k });
      const lf = new THREE.SphereGeometry(1, 10, 6); add(inner, lf, mat(k % 2 ? '#7cbf52' : '#8fcd5e'), [Math.sin(rz) * -l2 * 0.9, Math.cos(rx) * l2 * 0.9, L * u + Math.sin(rx) * l2 * 0.9], [rx, 0, rz], [0.022, 0.006, 0.013], { group: 'voLeaf' + k }); }
    g.userData.L = L; g.userData.inner = inner; return g; });
  // --- Körnernapf (offen) + Körnerschalen (Partikel)
  O.vo.bowl = group(R, [BOWL.x, y0, BOWL.z]);
  add(O.vo.bowl, new THREE.CylinderGeometry(0.06, 0.048, 0.04, 22, 1, true).translate(0, 0.02, 0), mat('#f2c14e', { side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'voBowl' });
  add(O.vo.bowl, new THREE.CylinderGeometry(0.048, 0.048, 0.005, 22), mat('#e0ad3a'), [0, 0.0025, 0], 0, 1, { group: 'voBowl' });
  { const st = canvasTex(256, 256, (g, W2, H2) => { g.fillStyle = '#c9a060'; g.fillRect(0, 0, W2, H2); const r = rng(3); for (let i = 0; i < 900; i++) { g.fillStyle = ['#3a2c22', '#e8d6a8', '#a07c48', '#f2e6c4', '#6a5038'][i % 5]; g.beginPath(); g.ellipse(r() * W2, r() * H2, 4, 2.2, r() * 3, 0, 7); g.fill(); } });
    add(O.vo.bowl, new THREE.CylinderGeometry(0.055, 0.055, 0.008, 22), mat('#ffffff', { map: st }), [0, 0.028, 0], 0, 1, { group: 'voSeeds', cast: false }); }
  O.vo.husks = []; { const r = rng(21); for (let k = 0; k < 26; k++) { const m = add(R, new THREE.SphereGeometry(1, 8, 6), mat(k % 3 ? '#e8d6a8' : '#bfa070'), [0, -50, 0], [0, 0, 0], [0.011, 0.004, 0.007], { group: 'husk', cast: false, noPass: true });
    m.userData = { a: -PI / 2 - 0.7 + r() * 1.4, v: 0.6 + r() * 0.5, up: 0.5 + r() * 0.6, d: r() * 0.9, land: [0.3 + r() * 0.9, 1.5 + r() * 0.3] }; O.vo.husks.push(m); } }
  // --- Futterhaus mit Glaswänden (Sockel, 4 Scheiben mit Rahmen, Dach mit Giebel), Öffnung vorne
  O.vo.fh = group(R, [BOWL.x, y0, BOWL.z]);
  { const fw = 0.26, fd = 0.22, fh = 0.2;
    O.vo.fhBase = add(O.vo.fh, boxB(fw, 0.02, fd), mat('#e6d6b8'), [0, 0, 0], 0, 1, { group: 'fhBase' });
    O.vo.fhWalls = [[fw, 0, -fd / 2, 0], [fd, -fw / 2, 0, PI / 2], [fd, fw / 2, 0, PI / 2], [fw, 0, fd / 2, 0]].map(([L, x, z, ry], k) => { const g = group(O.vo.fh, [x, 0.02, z], [0, ry, 0]);
      const hh = k === 0 ? fh - 0.08 : fh; const yO = k === 0 ? 0.08 : 0;
      add(g, new THREE.PlaneGeometry(L - 0.012, hh).translate(0, yO + hh / 2, 0), glassM(), [0, 0, 0], 0, 1, { group: 'fhG', cast: false, noPass: true });
      for (const sx of [-1, 1]) add(g, boxB(0.012, fh, 0.012), mat('#c9a06e'), [sx * (L / 2 - 0.006), 0, 0], 0, 1, { group: 'fhF' + k });
      add(g, boxB(L, 0.012, 0.012), mat('#c9a06e'), [0, fh - 0.012, 0], 0, 1, { group: 'fhF' + k }); if (k === 0) add(g, boxB(L, 0.012, 0.012), mat('#c9a06e'), [0, yO, 0], 0, 1, { group: 'fhF' + k });
      // Glanzstreifen
      add(g, new THREE.PlaneGeometry(0.018, hh * 0.7).translate(0, yO + hh / 2, 0.001), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }), [-L * 0.2, 0, 0], [0, 0, 0.35], 1, { group: 'fhS', cast: false, noPass: true });
      return g; });
    O.vo.fhRoof = group(O.vo.fh, [0, 0.02 + fh, 0]);
    for (const s of [-1, 1]) add(O.vo.fhRoof, boxB(fw / 2 + 0.05, 0.014, fd + 0.05), mat('#d2694a'), [s * fw / 4, 0.04, 0], [0, 0, -s * 0.5], 1, { group: 'fhRoof' });
    add(O.vo.fhRoof, new THREE.CylinderGeometry(0.009, 0.009, fd + 0.06, 10).rotateX(PI / 2), mat('#b8573c'), [0, 0.1, 0], 0, 1, { group: 'fhRoofR' }); }
  // --- Keimfutter (Schale mit grünen Sprossen)
  O.vo.sprout = group(R, [SPROUT.x, y0, SPROUT.z]);
  add(O.vo.sprout, new THREE.CylinderGeometry(0.055, 0.045, 0.03, 22).translate(0, 0.015, 0), mat('#f4f1ea'), [0, 0, 0], 0, 1, { group: 'spBowl' });
  { const r = rng(5); for (let k = 0; k < 34; k++) { const a = r() * PI * 2, rr = Math.sqrt(r()) * 0.042, h = 0.012 + r() * 0.022; const g = new THREE.CylinderGeometry(0.0012, 0.0016, h, 4).translate(0, h / 2, 0);
    add(O.vo.sprout, g, mat(k % 2 ? '#a6d86a' : '#c2e68a'), [Math.cos(a) * rr, 0.028, Math.sin(a) * rr], [(r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5], 1, { group: 'spr', cast: false });
    if (k % 2) add(O.vo.sprout, new THREE.SphereGeometry(0.003, 6, 4), mat('#e8dcb0'), [Math.cos(a) * rr, 0.028 + h, Math.sin(a) * rr], 0, 1, { group: 'spr', cast: false }); } }
  // --- Badehaus (hängt außen in der Türöffnung): Wanne, Wasser, klare Wände, Dach
  O.vo.bath = group(R, [BATH.x, BATH.y, BATH.z]);
  { const { w: bw, d: bd, h: bh } = BATH;
    O.vo.bathTub = add(O.vo.bath, boxB(bw, 0.035, bd), mat('#f2f2ee'), [0, 0, 0], 0, 1, { group: 'bTub' });
    O.vo.bathW = add(O.vo.bath, boxB(bw - 0.02, 0.022, bd - 0.02), new THREE.MeshLambertMaterial({ color: '#7fc8ee', emissive: '#4a98c8', emissiveIntensity: 0.25 }), [0, 0.012, 0], 0, 1, { group: 'bWater', cast: false });
    O.vo.bathWalls = [[bw, 0, -bd / 2 + 0.003, 0], [bd, -bw / 2 + 0.003, 0, PI / 2], [bd, bw / 2 - 0.003, 0, PI / 2]].map(([L, x, z, ry], k) => { const g = group(O.vo.bath, [x, 0.035, z], [0, ry, 0]);
      add(g, new THREE.PlaneGeometry(L - 0.01, bh).translate(0, bh / 2, 0), glassM(), [0, 0, 0], 0, 1, { group: 'bG', cast: false, noPass: true });
      for (const sx of [-1, 1]) add(g, boxB(0.01, bh, 0.01), mat('#f4f1ea'), [sx * (L / 2 - 0.005), 0, 0], 0, 1, { group: 'bF' + k });
      add(g, new THREE.PlaneGeometry(0.016, bh * 0.7).translate(0, bh / 2, 0.001), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }), [-L * 0.25, 0, 0], [0, 0, 0.35], 1, { group: 'bS', cast: false, noPass: true }); return g; });
    O.vo.bathRoof = add(O.vo.bath, boxB(bw + 0.03, 0.014, bd + 0.03), mat('#f4f1ea'), [0, 0.035 + bh, 0], 0, 1, { group: 'bRoof' });
    for (const s of [-1, 1]) add(O.vo.bath, boxB(0.012, 0.06, 0.03), mat('#b8bec6'), [s * (bw / 2 - 0.03), 0.035 + bh - 0.01, bd / 2 + 0.008], 0, 1, { group: 'bHook' }); }
  O.vo.drops = []; for (let k = 0; k < 18; k++) { const m = add(R, new THREE.SphereGeometry(0.0045, 8, 6), mat('#bfe6fa'), [0, -50, 0], 0, 1, { group: 'drop', cast: false, noPass: true }); m.userData.k = k; O.vo.drops.push(m); }
  // --- Nachtrollo: Rollenkasten oben vorne, Stoff vorne + Seiten + Dach (fährt von oben herunter)
  O.vo.rollBox = add(R, new THREE.CylinderGeometry(0.035, 0.035, w + 0.1, 18).rotateZ(PI / 2), mat('#f4f1ea'), [cx, y1 + 0.075, z0 - 0.03], 0, 1, { group: 'rollBox' });
  const fT = fabricTex(); fT.wrapS = fT.wrapT = THREE.RepeatWrapping;
  const fab = (rx) => { const t = fT.clone(); t.needsUpdate = true; t.repeat.set(rx, 1.6); return new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }); };
  const HR = y1 + 0.06 - yb + 0.01;
  O.vo.cloth = [];
  { const front = new THREE.PlaneGeometry(w + 0.08, HR); front.translate(0, -HR / 2, 0); O.vo.cloth.push(add(R, front, fab(1.4), [cx, y1 + 0.06, z0 - 0.045], 0, 1, { group: 'cloth' }));
    for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(d + 0.06, HR); g.translate(0, -HR / 2, 0); O.vo.cloth.push(add(R, g, fab(0.6), [s > 0 ? x1 + 0.04 : x0 - 0.04, y1 + 0.06, cz - 0.01], [0, PI / 2, 0], 1, { group: 'clothS' + s })); }
    const top = new THREE.PlaneGeometry(w + 0.08, d + 0.08).rotateX(-PI / 2); O.vo.clothTop = add(R, top, fab(1.4), [cx, y1 + 0.065, cz - 0.01], 0, 1, { group: 'clothT' }); }
  // --- kleiner Käfig (rund, Kuppel) am Landeplatz
  O.cage = group(R, [CAGE.x, 0, CAGE.z]);
  { const gs = []; const n = 18; for (let i = 0; i < n; i++) { const a = i / n * PI * 2; const g = new THREE.CylinderGeometry(0.0025, 0.0025, CAGE.h, 5); g.translate(Math.cos(a) * CAGE.r, CAGE.h / 2 + 0.03, Math.sin(a) * CAGE.r); gs.push(g.toNonIndexed());
    }
    for (let i = 0; i < n / 2; i++) { const a = i / (n / 2) * PI; const t = new THREE.TorusGeometry(CAGE.r, 0.003, 5, 24, PI); t.rotateY(a); t.translate(0, CAGE.h + 0.03, 0); gs.push(t.toNonIndexed()); }
    for (const y of [0.03, 0.03 + CAGE.h * 0.5, 0.03 + CAGE.h]) { const t = new THREE.TorusGeometry(CAGE.r, 0.004, 6, 40).rotateX(PI / 2); t.translate(0, y, 0); gs.push(t.toNonIndexed()); }
    add(O.cage, mergeGeometries(gs), mat('#e9e4da'), [0, 0, 0], 0, 1, { group: 'cage' });
    add(O.cage, new THREE.CylinderGeometry(CAGE.r + 0.012, CAGE.r + 0.012, 0.035, 32).translate(0, 0.0175, 0), mat('#e25a5a'), [0, 0, 0], 0, 1, { group: 'cageB' });
    add(O.cage, new THREE.TorusGeometry(0.025, 0.004, 6, 16), mat('#e9e4da'), [0, CAGE.h + 0.03 + CAGE.r + 0.022, 0], 0, 1, { group: 'cageR' });
    add(O.cage, new THREE.CylinderGeometry(0.006, 0.006, CAGE.r * 2 - 0.01, 10), mat('#8fc9e6'), [0, 0.1, 0], [0, 0, PI / 2], 1, { group: 'cageP' }); }
  O.canary = makeCanaryHQ(); R.add(O.canary);
}

// ---------------- Kanarienvogel (Wurzel = Füße auf der Stange, +z vorne, ~13 cm) ----------------
const featherTex = (base, dark, light, seed = 3, rep = 1) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  for (let row = 0; row < 16; row++) for (let x = (row % 2) * 16; x < w + 32; x += 32) { g.strokeStyle = r() < 0.5 ? dark : light; g.lineWidth = 3; g.beginPath(); g.arc(x, row * 32 + 8, 14, 0.15 * PI, 0.85 * PI); g.stroke(); } }, [rep, rep]);
const wingTex = () => canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#f2c82e'; g.fillRect(0, 0, w, h);
  for (let row = 0; row < 5; row++) for (let x = (row % 2) * 30; x < w + 60; x += 60) { g.fillStyle = row > 2 ? '#d9a91c' : '#ffd84a'; g.strokeStyle = '#b8901a'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, row * 105 + 60, 28, 62, 0, 0, 7); g.fill(); g.stroke(); } });
export function makeCanaryHQ() {
  const G = { group: 'canary' }, GW = { group: 'canaryW' };
  const root = new THREE.Group(); const tilt = new THREE.Group(); root.add(tilt);
  const body = new THREE.Group(); body.position.set(0, 0.05, 0); tilt.add(body);
  const bodyM = mat('#ffffff', { map: featherTex('#ffd62e', 'rgba(220,160,20,0.35)', 'rgba(255,245,170,0.45)', 3, 2) });
  const torso = new THREE.Group(); body.add(torso);
  add(torso, new THREE.SphereGeometry(1, 28, 20), bodyM, [0, 0, 0], [0.35, 0, 0], [0.032, 0.047, 0.036], G);
  add(torso, new THREE.SphereGeometry(1, 22, 16), mat('#ffffff', { map: featherTex('#ffe56a', 'rgba(230,180,40,0.3)', 'rgba(255,255,210,0.5)', 5, 2) }), [0, -0.006, 0.011], [0.35, 0, 0], [0.028, 0.038, 0.029], G);
  // Schwanz: kurz, leicht gegabelt
  const tail = new THREE.Group(); tail.position.set(0, -0.03, -0.024); tail.rotation.x = 1.05; body.add(tail);
  for (const s of [-1, 1]) { const tg = new THREE.BoxGeometry(0.014, 0.06, 0.004); tg.translate(0, -0.03, 0); add(tail, tg, mat('#e8b820'), [s * 0.006, 0, 0], [0, 0, s * 0.12], 1, GW); }
  // Kopf
  const head = new THREE.Group(); head.position.set(0, 0.05, 0.017); body.add(head);
  add(head, new THREE.SphereGeometry(0.025, 28, 20), mat('#ffffff', { map: featherTex('#ffdc3a', 'rgba(220,170,30,0.25)', 'rgba(255,250,200,0.5)', 7, 1) }), [0, 0, 0], 0, 1, G);
  const beak = new THREE.Group(); beak.position.set(0, -0.004, 0.022); head.add(beak);
  add(beak, new THREE.ConeGeometry(0.0085, 0.017, 14).rotateX(PI / 2).translate(0, 0.002, 0.0085), mat('#f0b890'), [0, 0, 0], 0, 1, G);
  const beakL = new THREE.Group(); beakL.position.set(0, -0.001, 0.002); beak.add(beakL);
  add(beakL, new THREE.ConeGeometry(0.007, 0.013, 12).rotateX(PI / 2).translate(0, -0.002, 0.0065), mat('#e0a07a'), [0, 0, 0], 0, 1, G);
  const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.0176, 0.006, 0.0118); e.rotation.y = s * 0.9; head.add(e);
    add(e, new THREE.SphereGeometry(0.0058, 14, 10), mat('#14121a'), [0, 0, 0], 0, [1, 1, 0.6], G);
    add(e, new THREE.SphereGeometry(0.0016, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [s * 0.001, 0.0021, 0.0034], 0, 1, { ...G, cast: false });
    const lid = add(e, new THREE.SphereGeometry(0.0064, 14, 10, 0, PI * 2, 0, PI / 2), mat('#f2c82e'), [0, 0, 0], [0, 0, 0], [1, 1, 0.66], { ...G, cast: false }); e.userData.lid = lid; eyes.push(e); }
  // Kehle (bläht sich beim Singen)
  const throat = add(body, new THREE.SphereGeometry(1, 16, 12), mat('#ffe56a'), [0, 0.036, 0.024], 0, [0.016, 0.014, 0.012], G);
  // Flügel: Schulter-Gelenk, gefaltet = Oval am Körper, ausgebreitet = Fächer aus 6 Schwungfedern
  const wTex = wingTex();
  const wings = [-1, 1].map(s => { const wg = new THREE.Group(); wg.position.set(s * 0.0235, 0.024, -0.004); wg.rotation.x = 0.35; body.add(wg);
    const fold = new THREE.SphereGeometry(1, 18, 12); fold.translate(0, -1, 0);
    add(wg, fold, mat('#ffffff', { map: wTex }), [0, 0, 0], 0, [0.009, 0.042, 0.025], GW);
    const fan = new THREE.Group(); wg.add(fan);
    for (let k = 0; k < 6; k++) { const fg = new THREE.BoxGeometry(0.004, 0.055 - k * 0.004, 0.014); fg.translate(0, -(0.055 - k * 0.004) / 2, 0);
      add(fan, fg, mat(k < 3 ? '#e8b41e' : '#f6cc34'), [0, -0.006, -0.012 + k * 0.007], [0.55 - k * 0.2, 0, 0], 1, GW); }
    wg.userData = { s, fan }; return wg; });
  // Füße: Laufbein + 3 Zehen vorne, 1 hinten
  const legM = mat('#e9b0a6');
  const feet = [-1, 1].map(s => { const f = new THREE.Group(); f.position.set(s * 0.011, 0.0, 0.004); tilt.add(f);
    add(f, new THREE.CylinderGeometry(0.0022, 0.0022, 0.028, 6).translate(0, 0.014, 0), legM, [0, 0.004, -0.003], [0.15, 0, 0], 1, { group: 'canaryL' });
    for (const a of [-0.45, 0, 0.45]) add(f, new THREE.CylinderGeometry(0.0016, 0.0013, 0.016, 5).rotateX(PI / 2).translate(0, 0, 0.008), legM, [0, 0.003, 0], [0.5, a, 0], 1, { group: 'canaryL' });
    add(f, new THREE.CylinderGeometry(0.0016, 0.0013, 0.012, 5).rotateX(PI / 2).translate(0, 0, -0.006), legM, [0, 0.003, 0], [-0.5, 0, 0], 1, { group: 'canaryL' }); return f; });
  root.userData = { tilt, body, torso, head, beak, beakL, eyes, wings, feet, tail, throat };
  return root;
}
// p: { x, y, z, rot, tf, fly, puff, sleep, peck, sing, shake, look, tiltH, hop, show, bump }
export function poseCanary(B, p) {
  const u = B.userData, tf = p.tf || 0;
  B.visible = p.show !== 0;
  const hop = (p.hop || 0) * Math.abs(Math.sin(tf * 7.5)) * 0.03;
  B.position.set(p.x, p.y + hop, p.z); B.rotation.set(0, p.rot || 0, 0); B.scale.setScalar(p.scale || 1);
  const fly = p.fly || 0, puff = p.puff || 0, sh = p.shake || 0, sleep = p.sleep || 0, sing = p.sing || 0;
  const bob = Math.sin(tf * 5.1) * 0.0015;
  u.tilt.rotation.set(fly * 1.1 + (p.pitch || 0) + sh * 0.25, 0, sh * Math.sin(tf * 26) * 0.2);
  u.tilt.position.y = fly * 0.03;
  u.body.position.y = 0.05 + bob - puff * 0.006 - sh * 0.01;
  u.torso.scale.set(1 + puff * 0.32, 1 + puff * 0.1, 1 + puff * 0.3);
  const peck = (p.peck || 0) * Math.max(0, Math.sin(tf * 8));
  const sg = sing * Math.max(0, Math.sin(tf * 13));
  u.head.position.set(0, 0.05 - puff * 0.01 - sleep * 0.008, 0.017 + puff * 0.002 - sleep * 0.012);
  u.head.rotation.set(peck * 1.0 - fly * 0.8 - sing * 0.35 + puff * 0.15 + sleep * 0.4 + (p.head || 0), (p.look || 0) + Math.sin(tf * 1.6) * 0.18 * (1 - fly) * (1 - sleep), (p.tiltH || 0) + Math.sin(tf * 0.9) * 0.15 * (1 - sleep) * (1 - sing));
  u.beakL.rotation.x = sg * 0.55;
  u.throat.scale.set(0.016 * (1 + sg * 0.35), 0.014 * (1 + sg * 0.3), 0.012 * (1 + sg * 0.4));
  const flap = fly > 0.01 ? Math.sin(tf * 34) : 0, bump = (p.bump || 0) * Math.abs(Math.sin(tf * 18));
  u.wings.forEach(w => { const s = w.userData.s;
    const ang = fly * (1.4 + 0.8 * flap) + sh * (0.5 + 0.35 * Math.sin(tf * 28)) + puff * 0.1 + bump * 0.9;
    w.rotation.set(0.35 - fly * 0.35, 0, s * ang); w.userData.fan.visible = fly + sh + bump > 0.25; w.userData.fan.rotation.x = -0.3 * (fly + bump); });
  u.tail.rotation.x = 1.05 + fly * 0.4 + sh * Math.sin(tf * 20) * 0.15 + Math.sin(tf * 2.7) * 0.05;
  u.feet.forEach(f => { f.visible = fly < 0.5; });
  const blink = Math.sin(tf * 1.25 + (p.ph || 0) * 3) > 0.985 ? 1 : 0, cl = Math.max(blink, sleep, p.close || 0);
  u.eyes.forEach(e => { e.userData.lid.visible = cl > 0.05; e.userData.lid.rotation.x = -PI / 2 + cl * PI / 2 - 0.2; });
}
