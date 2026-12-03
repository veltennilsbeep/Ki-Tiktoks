// Erfindungen bauen #04 – Der Kühlbox-Laptop (Zack-Stil: Cyan-Verlauf, schwebende Teile, keine Hände, eine Kamerafahrt pro Stufe)
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { RoundedBoxGeometry as RBG } from 'three/addons/geometries/RoundedBoxGeometry.js';
const { THREE, scene, camera, renderer, canvasTex, composer, hemi } = window.dbg;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = x => Math.min(1, Math.max(0, x)), seg = (t, a, b) => cl((t - a) / (b - a));
const eIO = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eOut = x => 1 - Math.pow(1 - x, 3), eIn = x => x * x * x;
const sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
const eBk = (x, k = 1.2) => { x = cl(x); const c3 = k + 1; return 1 + c3 * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2); };
const L = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const lerp = (a, b, u) => a + (b - a) * u;
const D2R = Math.PI / 180;
let sd = 7; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
const E = (rx = 0, ry = 0, rz = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));
const qFromTo = (a, b) => new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
const phys = o => new THREE.MeshPhysicalMaterial(o);
const mk = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (parent || scene).add(o); return o; };
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); (parent || scene).add(g); return g; };
const RB = (w, h, d, r = 0.004, s = 3) => new RBG(w, h, d, s, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
const UNITCYL = new THREE.CylinderGeometry(1, 1, 1, 10);
function rod(mat, r, parent) { const o = mk(UNITCYL, mat, parent); o.userData.r = r; return o; }
function setRod(o, a, b) { const d = b.clone().sub(a); const l = Math.max(1e-5, d.length()); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.copy(qFromTo(V(0, 1, 0), d)); o.scale.set(o.userData.r, l, o.userData.r); }
const W2 = (o, x = 0, y = 0, z = 0) => { o.updateMatrixWorld(true); return V(x, y, z).applyMatrix4(o.matrixWorld); };
const reparent = (o, p) => { if (o.parent !== p) p.add(o); };
// Flug ins Bild: Bogen mit Überschwinger
function fly(t, t0, t1, from, to, k = 1.0, arc = 0.15) { const u = seg(t, t0, t1); const e = eBk(u, k); const p = from.clone().lerp(to, e); p.y += Math.sin(Math.min(1, u) * Math.PI) * arc; return p; }
const qfly = (t, t0, t1, qa, qb, k = 1.0) => qa.clone().slerp(qb, cl(eBk(seg(t, t0, t1), k)));

const T = { s2: 12.8, s3: 29.0, s4: 42.9, s5: 54.4, pay: 69.4, end: 79.6 };
window.DURATION = 84.4;

// ================================================================ BÜHNE
const BG = canvasTex(512, 910, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * 0.42, 10, w / 2, h * 0.5, h * 0.62); gr.addColorStop(0, '#86e0f6'); gr.addColorStop(0.45, '#2a9fc8'); gr.addColorStop(1, '#06324f'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.02})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } });
scene.background = BG;
const key = new THREE.SpotLight('#fff0dc', 30, 12, 0.55, 0.85, 1.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 8; key.shadow.bias = -0.0002; key.shadow.normalBias = 0.015; scene.add(key, key.target);
const rim = new THREE.SpotLight('#a8e6ff', 34, 12, 0.6, 0.9, 1.2); scene.add(rim, rim.target);
const fill = new THREE.DirectionalLight('#ffffff', 0.35); fill.position.set(2, 1.5, 3); scene.add(fill);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.2 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const bokeh = new BokehPass(scene, camera, { focus: 1.0, aperture: 0.004, maxblur: 0.01 }); composer.insertPass(bokeh, composer.passes.length - 1);

// ================================================================ MATERIALIEN
const brushed = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9aa0a6'; g.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { const v = 130 + rnd() * 90; g.strokeStyle = `rgba(${v},${v},${v + 4},0.35)`; g.beginPath(); const y = rnd() * h; g.moveTo(0, y); g.lineTo(w, y + rnd() * 2 - 1); g.stroke(); } });
const chrome = phys({ color: '#e8ecf0', metalness: 1, roughness: 0.12 });
const zinc = phys({ color: '#c9d1d8', metalness: 1, roughness: 0.35, map: brushed });
const alu = phys({ color: '#c3c8ce', metalness: 0.9, roughness: 0.32, map: brushed });
const aluDark = phys({ color: '#8a9097', metalness: 0.9, roughness: 0.4, map: brushed });
const darkSteel = phys({ color: '#4a4f56', metalness: 1, roughness: 0.38 });
const blackM = phys({ color: '#141518', roughness: 0.45, clearcoat: 0.2 });
const matteBlack = phys({ color: '#1a1b1e', roughness: 0.85 });
const rubber = phys({ color: '#1b1c1f', roughness: 0.85 });
const redPl = phys({ color: '#d3242b', roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3 });
const redIn = phys({ color: '#b81d24', roughness: 0.55 });
const whitePl = phys({ color: '#f2f2ee', roughness: 0.4, clearcoat: 0.4 });
const greyIn = phys({ color: '#d9dcdf', roughness: 0.6 });
const mustard = phys({ color: '#e2a91c', roughness: 0.45, clearcoat: 0.3 });
const frostM = phys({ color: '#eaf6ff', roughness: 0.9, transparent: true, opacity: 0.85 });
const dropM = phys({ color: '#d9f2ff', roughness: 0.04, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.78 });
const glowY = c => { const m = c.clone(); return m; };

// Schraube (Ursprung Kopf-Oberseite, Achse −y)
function makeScrew(len = 0.02, d = 0.0035, mat = zinc) {
  const g = grp(); const r = d / 2;
  mk(new THREE.CylinderGeometry(r * 2.0, r * 0.95, r * 1.4, 24), mat, g, 0, -r * 0.7, 0);
  for (const a of [0, Math.PI / 2]) { const c = mk(new THREE.BoxGeometry(r * 2.4, r * 0.6, r * 0.45), blackM, g, 0, -r * 0.2, 0); c.rotation.y = a; }
  mk(new THREE.CylinderGeometry(r * 0.72, r * 0.72, len, 12), mat, g, 0, -r * 1.4 - len / 2, 0);
  const pts = []; const turns = len / (r * 0.9); for (let i = 0; i <= turns * 24; i++) { const a = i / 24 * Math.PI * 2; pts.push(V(Math.cos(a) * r * 0.85, -r * 1.6 - i / 24 * r * 0.9, Math.sin(a) * r * 0.85)); }
  mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.ceil(turns * 24), r * 0.22, 5), mat, g);
  g.traverse(o => o.castShadow = false); return g;
}
function glowify(g) { const ms = []; g.traverse(o => { if (o.isMesh && o.material && o.material.emissive) { o.material = o.material.clone(); ms.push(o.material); } }); g.userData.glowM = ms; }
function setGlow(g, k) { (g.userData.glowM || []).forEach(m => { m.emissive.set('#ffd21a'); m.emissiveIntensity = k * 0.7; }); }

// ================================================================ LAPTOP (Ursprung = Scharnierlinie hinten oben, vorne +z, Deckel klappt um x)
const LAP = grp(); const LAPB = grp(LAP); const LAPS = grp(LAP);
const KBD_TEX = canvasTex(1024, 720, (g, w, h) => {
  g.fillStyle = '#b9bec4'; g.fillRect(0, 0, w, h);
  const rows = [14, 14, 13, 12, 11]; const kw = 62, kh = 54, gap = 7; let y = 40;
  for (let r = 0; r < 5; r++) { let x = 40 + r * 8; for (let k = 0; k < rows[r]; k++) { const ww = (r === 4 && k === 5) ? kw * 3 + gap * 2 : kw; g.fillStyle = '#1b1c20'; g.beginPath(); g.roundRect(x, y, ww, kh, 8); g.fill(); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 4, y + 4, ww - 8, 3); x += ww + gap; if (r === 4 && k === 5) k += 2; } y += kh + gap; }
  g.fillStyle = '#aeb3b9'; g.beginPath(); g.roundRect(w / 2 - 190, 400, 380, 270, 18); g.fill(); g.strokeStyle = '#9aa0a6'; g.lineWidth = 3; g.stroke();
}); KBD_TEX.wrapS = KBD_TEX.wrapT = THREE.ClampToEdgeWrapping;
const BASE = mk(RB(0.30, 0.016, 0.21, 0.006), alu, LAPB, 0, -0.017, 0.105);
const KBD = mk(new THREE.PlaneGeometry(0.29, 0.20), phys({ map: KBD_TEX, roughness: 0.5, metalness: 0.2 }), LAPB, 0, -0.0082, 0.106); KBD.rotation.x = -Math.PI / 2; KBD.castShadow = false;
KBD.material.polygonOffset = true; KBD.material.polygonOffsetFactor = -2;
// Unterseite: Füße + Lüftungsschlitze
const VENTS = grp(LAPB, 0, -0.0252, 0.07);
{ const vm = phys({ color: '#2a2d31', roughness: 0.7 }); for (let i = 0; i < 14; i++) { const s = mk(new THREE.BoxGeometry(0.004, 0.0012, 0.07), vm, VENTS, -0.07 + i * 0.0105, 0, 0); s.castShadow = false; }
  for (const [x, z] of [[-0.13, 0.02], [0.13, 0.02], [-0.13, 0.19], [0.13, 0.19]]) mk(new THREE.CylinderGeometry(0.006, 0.006, 0.002, 14), rubber, LAPB, x, -0.0255, z); }
glowify(VENTS);
const SCR = mk(RB(0.30, 0.008, 0.20, 0.005), alu, LAPS, 0, -0.0045, 0.101);
const BEZEL = mk(new THREE.PlaneGeometry(0.296, 0.196), blackM, LAPS, 0, -0.0087, 0.101); BEZEL.rotation.x = Math.PI / 2; BEZEL.castShadow = false;
function screenTex(kind) { return canvasTex(512, 340, (g, w, h) => {
  if (kind === 'desk') { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2b6fd6'); gr.addColorStop(1, '#7fd4ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(60, 40, 392, 250); g.fillStyle = '#2b6fd6'; g.fillRect(60, 40, 392, 26); g.fillStyle = '#c6ccd4'; for (let i = 0; i < 9; i++) g.fillRect(84, 90 + i * 21, i === 8 ? 140 : 300 + (i % 3) * 40, 9); g.fillStyle = '#1e1f22'; g.fillRect(0, h - 22, w, 22); }
  if (kind === 'hot') { g.fillStyle = '#b3120f'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd21a'; g.beginPath(); g.moveTo(w / 2, 60); g.lineTo(w / 2 + 80, 200); g.lineTo(w / 2 - 80, 200); g.fill(); g.fillStyle = '#111'; g.font = '900 100px DejaVu Sans'; g.textAlign = 'center'; g.fillText('!', w / 2, 192); g.fillStyle = '#fff'; g.font = '900 46px DejaVu Sans'; g.fillText('ÜBERHITZT', w / 2, 270); }
  if (kind === 'glare') { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#e8f2f8'); gr.addColorStop(1, '#9fb4c2'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(40,50,60,0.55)'; g.beginPath(); g.ellipse(w * 0.52, h * 0.5, 70, 92, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(w * 0.52, h * 1.02, 160, 120, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(10,12,14,0.85)'; g.fillRect(w * 0.52 - 62, h * 0.43, 54, 26); g.fillRect(w * 0.52 + 8, h * 0.43, 54, 26); g.fillRect(w * 0.52 - 10, h * 0.45, 20, 6); for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.moveTo(40 + k * 90, 0); g.lineTo(90 + k * 90, 0); g.lineTo(k * 90 - 40, h); g.lineTo(k * 90 - 90, h); g.fill(); } }
}); }
const TEX = { desk: screenTex('desk'), hot: screenTex('hot'), glare: screenTex('glare'), off: null };
const DISP = mk(new THREE.PlaneGeometry(0.276, 0.17), new THREE.MeshBasicMaterial({ map: TEX.desk, toneMapped: false, color: '#ffffff' }), LAPS, 0, -0.0089, 0.1); DISP.rotation.x = Math.PI / 2; DISP.castShadow = false;
DISP.material.polygonOffset = true; DISP.material.polygonOffsetFactor = -2;
let dispKind = 'desk';
function setDisp(kind, bright = 1) { if (kind === 'off') { DISP.material.map = null; DISP.material.color.set('#0b0c0e'); } else { DISP.material.map = TEX[kind]; DISP.material.color.setScalar(bright); } DISP.material.needsUpdate = dispKind !== kind; dispKind = kind; }
// Klett-Streifen auf der Display-Rückseite (lokal LAPS, Außenseite +y)
const velM = phys({ color: '#18191b', roughness: 0.95 });
const VEL_S = []; for (const [x, z] of [[-0.1, 0.05], [0.1, 0.05], [-0.1, 0.16], [0.1, 0.16]]) { const v = mk(RB(0.05, 0.003, 0.02, 0.001), velM, LAPS, x, 0.0015, z); v.visible = false; VEL_S.push(v); }

// ================================================================ KÜHLBOX (Ursprung Boden-Mitte, vorne +z). Innen x ±0.225, z ±0.145, Boden y 0.03
const BOX = grp();
const BW = 0.50, BD = 0.34, BH = 0.341, WT = 0.025;
mk(RB(BW, 0.03, BD, 0.012), redPl, BOX, 0, 0.015, 0);
mk(RB(BW, BH - 0.02, WT, 0.008), redPl, BOX, 0, (BH - 0.02) / 2 + 0.01, BD / 2 - WT / 2);
for (const s of [-1, 1]) mk(RB(WT, BH - 0.02, BD, 0.008), redPl, BOX, s * (BW / 2 - WT / 2), (BH - 0.02) / 2 + 0.01, 0);
// Rückwand mit Loch (zu Beginn steckt ein Stopfen drin)
const HOLE = { x: 0, y: 0.16, r: 0.045 };
{ const sh = new THREE.Shape(); sh.moveTo(-BW / 2 + WT, 0.01); sh.lineTo(BW / 2 - WT, 0.01); sh.lineTo(BW / 2 - WT, BH - 0.01); sh.lineTo(-BW / 2 + WT, BH - 0.01); sh.lineTo(-BW / 2 + WT, 0.01); const hp = new THREE.Path(); hp.absarc(HOLE.x, HOLE.y, HOLE.r, 0, Math.PI * 2, true); sh.holes.push(hp);
  const bw = mk(new THREE.ExtrudeGeometry(sh, { depth: WT, bevelEnabled: false, curveSegments: 40 }), redPl, BOX, 0, 0, -BD / 2); }
const PLUG = mk(new THREE.CylinderGeometry(HOLE.r, HOLE.r, WT, 40), redPl, BOX, HOLE.x, HOLE.y, -BD / 2 + WT / 2); PLUG.rotation.x = Math.PI / 2;
// Innenschale hell, weißer Rand, Griffe
mk(new THREE.BoxGeometry(BW - 2 * WT - 0.002, 0.002, BD - 2 * WT - 0.002), greyIn, BOX, 0, 0.031, 0);
for (const s of [-1, 1]) { mk(RB(BW + 0.004, 0.018, 0.02, 0.006), whitePl, BOX, 0, BH - 0.012, s * (BD / 2 - 0.008)); mk(RB(0.02, 0.0192, BD + 0.004, 0.006), whitePl, BOX, s * (BW / 2 - 0.008), BH - 0.0114, 0); }
for (const s of [-1, 1]) { const h = grp(BOX, s * (BW / 2 + 0.012), 0.26, 0); mk(RB(0.024, 0.026, 0.14, 0.008), whitePl, h); mk(RB(0.016, 0.06, 0.02, 0.006), whitePl, h, -s * 0.006, -0.03, 0.06); mk(RB(0.016, 0.06, 0.02, 0.006), whitePl, h, -s * 0.006, -0.03, -0.06); }
// Logo-Schild vorne
{ const lt = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#f2f2ee'; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill(); g.fillStyle = '#d3242b'; g.font = '900 40px DejaVu Sans'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('COOL·BOX', w / 2, h / 2 + 2); });
  const lp = mk(new THREE.PlaneGeometry(0.16, 0.04), new THREE.MeshStandardMaterial({ map: lt, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }), BOX, 0, 0.2, BD / 2 + 0.0015); lp.castShadow = false; }
// Auflageleisten für das Gitter (vorne/hinten innen)
for (const s of [-1, 1]) mk(new THREE.BoxGeometry(0.30, 0.012, 0.012), greyIn, BOX, 0, 0.306, s * (BD / 2 - WT - 0.006));
// Deckel (Scharnier = Laptop-Scharnier)
const PIV = V(0, 0.341, -0.143);
const LID = grp(BOX, PIV.x, PIV.y, PIV.z);
mk(RB(0.52, 0.042, 0.362, 0.014), whitePl, LID, 0, 0.033, 0.149);
mk(RB(0.47, 0.006, 0.31, 0.004), greyIn, LID, 0, 0.009, 0.15);
mk(RB(0.30, 0.01, 0.05, 0.004), whitePl, LID, 0, 0.058, 0.15);
for (const x of [-0.17, 0.17]) { const h = mk(new THREE.CylinderGeometry(0.009, 0.009, 0.06, 16), aluDark, BOX, x, 0.345, -0.172); h.rotation.z = Math.PI / 2; }
const VEL_L = []; for (const [x, z] of [[-0.1, 0.05], [0.1, 0.05], [-0.1, 0.16], [0.1, 0.16]]) { const v = mk(RB(0.05, 0.003, 0.02, 0.001), velM, LID, x, 0.0045, z); v.visible = false; VEL_L.push(v); }
// Kühlakkus
const AKKUS = [-0.08, 0.08].map(x => { const g = grp(BOX, x, 0.0475, 0); const b = mk(RB(0.14, 0.035, 0.26, 0.01), mustard, g); const fr = mk(RB(0.142, 0.037, 0.262, 0.01), frostM, g); fr.castShadow = false; const lab = mk(new THREE.PlaneGeometry(0.08, 0.12), new THREE.MeshStandardMaterial({ color: '#2a7fd8', roughness: 0.6 }), g, 0, 0.0186, 0); lab.rotation.x = -Math.PI / 2; lab.castShadow = false; g.userData = { b, fr, home: V(x, 0.0475, 0) }; return g; });
// Gitter (Lochblech) auf den Leisten
const GRID_TEX = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#ccd3da'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; for (let y = 8; y < h; y += 16) for (let x = 8 + ((y / 16) % 2) * 8; x < w; x += 16) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } }, [3, 3]);
const GRID = grp(BOX, 0, 0.314, 0);
{ const gm = new THREE.MeshStandardMaterial({ map: GRID_TEX, alphaTest: 0.5, metalness: 0.9, roughness: 0.35, side: THREE.DoubleSide }); const p = mk(new THREE.PlaneGeometry(0.30, 0.288), gm, GRID); p.rotation.x = -Math.PI / 2; for (const s of [-1, 1]) { mk(new THREE.BoxGeometry(0.30, 0.004, 0.006), zinc, GRID, 0, -0.001, s * 0.144); mk(new THREE.BoxGeometry(0.006, 0.004, 0.288), zinc, GRID, s * 0.15, -0.001, 0); } }
GRID.userData.home = GRID.position.clone();
// Sonnenblende: 3 schwarze Platten am Deckel (lokal LID: Innenseite = −y)
const PLATES = [];
{ const P1 = grp(LID); mk(RB(0.008, 0.19, 0.36, 0.003), matteBlack, P1, 0, 0, 0); PLATES.push(P1);
  const P2 = grp(LID); mk(RB(0.008, 0.19, 0.36, 0.003), matteBlack, P2, 0, 0, 0); PLATES.push(P2);
  const P3 = grp(LID); mk(RB(0.536, 0.19, 0.008, 0.003), matteBlack, P3, 0, 0, 0); PLATES.push(P3); }
const PL_HOME = [{ p: V(-0.264, -0.045, 0.149), q: E() }, { p: V(0.264, -0.045, 0.149), q: E() }, { p: V(0, -0.045, 0.334), q: E() }];
const PL_SCREWS = []; // je Platte 2 Schrauben (Achse senkrecht zur Platte)
for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) { const s = makeScrew(0.018, 0.004); reparent(s, LID); s.visible = false; PL_SCREWS.push({ s, i, k }); }
function plateScrewPose(i, k, depth) { // depth 0 = eingeschraubt, >0 = Abstand
  if (i < 2) { const sx = i === 0 ? -1 : 1; return { p: V(sx * (0.268 + depth), 0.033, 0.03 + k * 0.24), q: qFromTo(V(0, -1, 0), V(-sx, 0, 0)) }; }
  return { p: V(-0.16 + k * 0.32, 0.033, 0.338 + depth), q: qFromTo(V(0, -1, 0), V(0, 0, -1)) };
}
glowify(PLATES[0]); glowify(PLATES[1]); glowify(PLATES[2]);
// Silikagel-Päckchen
const SG_TEX = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9c9c4'; for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 2, 12), g.fillRect(x, h - 12, 2, 12); g.fillStyle = '#1b1b1b'; g.font = '900 34px DejaVu Sans'; g.textAlign = 'center'; g.fillText('SILICA GEL', w / 2, 62); g.font = '800 24px DejaVu Sans'; g.fillStyle = '#d3242b'; g.fillText('DO NOT EAT', w / 2, 100); g.font = '700 18px DejaVu Sans'; g.fillStyle = '#555'; g.fillText('THROW AWAY', w / 2, 128); });
function makeSG() { const g = grp(); const pg = new RBG(0.045, 0.008, 0.03, 3, 0.003); const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const k = (1 - Math.pow(x / 0.0225, 2)) * (1 - Math.pow(z / 0.015, 2)); p.setY(i, p.getY(i) * (0.4 + 0.8 * Math.max(0, k))); } pg.computeVertexNormals(); const m = mk(pg, phys({ color: '#ffffff', roughness: 0.7, sheen: 0.4 }), g); const lab = mk(new THREE.PlaneGeometry(0.043, 0.028), new THREE.MeshStandardMaterial({ map: SG_TEX, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 }), g, 0, 0.0042, 0); lab.rotation.x = -Math.PI / 2; lab.castShadow = false; glowify(g); return g; }
const SG_SPOTS = [V(-0.19, 0.318, 0.11), V(0.19, 0.318, 0.11), V(-0.19, 0.318, -0.1), V(0.19, 0.318, -0.1), V(-0.1, 0.318, 0.11), V(0.1, 0.318, 0.11)];
const SG = SG_SPOTS.map(() => { const g = makeSG(); reparent(g, BOX); g.visible = false; return g; });
// Ecken-Ablage: Silikagel-Päckchen links/rechts sitzen auf kleinen Haltewinkeln in den Seitenspalten
for (const s of [-1, 1]) for (const z of [-0.1, 0.11]) mk(new THREE.BoxGeometry(0.07, 0.004, 0.05), greyIn, BOX, s * 0.19, 0.314, z);
// Peltier-Modul mit Kühlkörper + Lüfter (Ursprung = Plättchen-Mitte, kalte Seite −z lokal → ins Innere)
const PELT = grp();
const PEL_TILE = grp(PELT);
const ceramic = phys({ color: '#f4f2ec', roughness: 0.5 });
mk(new THREE.BoxGeometry(0.04, 0.04, 0.0012), ceramic, PEL_TILE, 0, 0, -0.0036);
mk(new THREE.BoxGeometry(0.04, 0.04, 0.0012), ceramic, PEL_TILE, 0, 0, 0.0036);
for (let i = 0; i < 6; i++) for (let k = 0; k < 6; k++) mk(new THREE.BoxGeometry(0.0038, 0.0038, 0.006), phys({ color: (i + k) % 2 ? '#2f5fb0' : '#b8bec6', metalness: 0.6, roughness: 0.4 }), PEL_TILE, -0.016 + i * 0.0064, -0.016 + k * 0.0064, 0).castShadow = false;
const PEL_COLD = mk(new THREE.PlaneGeometry(0.04, 0.04), new THREE.MeshStandardMaterial({ color: '#1f8fff', transparent: true, opacity: 0, emissive: '#1f8fff', emissiveIntensity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), PEL_TILE, 0, 0, -0.0043); PEL_COLD.rotation.y = Math.PI; PEL_COLD.castShadow = false;
const PEL_HOT = mk(new THREE.PlaneGeometry(0.04, 0.04), new THREE.MeshStandardMaterial({ color: '#ff3a00', transparent: true, opacity: 0, emissive: '#ff3a00', emissiveIntensity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), PEL_TILE, 0, 0, 0.0043); PEL_HOT.castShadow = false;
const WIRE_R = rod(phys({ color: '#d42020', roughness: 0.5 }), 0.0012, PEL_TILE), WIRE_B = rod(blackM, 0.0012, PEL_TILE);
setRod(WIRE_R, V(0.02, -0.012, 0), V(0.06, -0.03, 0)); setRod(WIRE_B, V(0.02, -0.018, 0), V(0.06, -0.036, 0));
// Kühlkörper außen (+z) mit Rippen und Lüfter
const HS = grp(PELT, 0, 0, 0.0035);
mk(new THREE.BoxGeometry(0.1, 0.1, 0.006), alu, HS, 0, 0, 0.003);
for (let i = 0; i < 11; i++) mk(new THREE.BoxGeometry(0.0024, 0.1, 0.03), alu, HS, -0.045 + i * 0.009, 0, 0.021);
const FAN = grp(HS, 0, 0, 0.05);
mk(RB(0.1, 0.1, 0.022, 0.006), blackM, FAN);
const ROTOR = grp(FAN, 0, 0, 0.0); mk(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 24), matteBlack, ROTOR).rotation.x = Math.PI / 2;
for (let i = 0; i < 7; i++) { const b = mk(new THREE.BoxGeometry(0.034, 0.002, 0.016), matteBlack, ROTOR, 0, 0, 0); b.position.set(Math.cos(i / 7 * 6.283) * 0.03, Math.sin(i / 7 * 6.283) * 0.03, 0); b.rotation.z = i / 7 * 6.283; b.rotation.x = 0.5; }
{ const ring = mk(new THREE.TorusGeometry(0.047, 0.003, 8, 40), matteBlack, FAN, 0, 0, 0.0115); }
// Innen: kalte Platte (Kühlfinger) – sitzt innen am Loch
const COLDP = grp(PELT, 0, 0, -0.028); mk(new THREE.BoxGeometry(0.07, 0.07, 0.006), alu, COLDP); for (let i = 0; i < 6; i++) mk(new THREE.BoxGeometry(0.0022, 0.07, 0.016), alu, COLDP, -0.03 + i * 0.012, 0, -0.011);
const COLD_FROST = mk(new THREE.BoxGeometry(0.072, 0.072, 0.02), frostM, COLDP, 0, 0, -0.008); COLD_FROST.castShadow = false;
const PEL_SLEEVE = mk(new THREE.CylinderGeometry(HOLE.r - 0.001, HOLE.r - 0.001, 0.028, 32), matteBlack, PELT, 0, 0, -0.014); PEL_SLEEVE.rotation.x = Math.PI / 2;
glowify(PEL_TILE); glowify(HS);
// Lochsäge (Ursprung = Sägekranz vorne, Achse −z lokal = Bohrrichtung)
const HSAW = grp();
{ const y = phys({ color: '#f2b705', roughness: 0.35, clearcoat: 0.5 }), k = phys({ color: '#1d1e21', roughness: 0.55 });
  const crown = grp(HSAW); HSAW.userData.crown = crown;
  const cyl = mk(new THREE.CylinderGeometry(HOLE.r, HOLE.r, 0.035, 40, 1, true), phys({ color: '#3a3d42', metalness: 0.9, roughness: 0.35, side: THREE.DoubleSide }), crown, 0, 0, 0.0175); cyl.rotation.x = Math.PI / 2;
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; const tth = mk(new THREE.ConeGeometry(0.0025, 0.005, 4), chrome, crown, Math.cos(a) * HOLE.r, Math.sin(a) * HOLE.r, -0.002); tth.rotation.x = -Math.PI / 2; }
  mk(new THREE.CylinderGeometry(0.003, 0.003, 0.05, 8), chrome, crown, 0, 0, 0.0).rotation.x = Math.PI / 2;
  const body = grp(HSAW, 0, 0, 0.06); mk(new THREE.CylinderGeometry(0.026, 0.024, 0.1, 28), y, body).rotation.x = Math.PI / 2; mk(new THREE.CylinderGeometry(0.014, 0.011, 0.04, 20), k, body, 0, 0, -0.06).rotation.x = Math.PI / 2;
  mk(RB(0.036, 0.12, 0.04, 0.012), k, body, 0, -0.075, 0.02); mk(RB(0.06, 0.07, 0.07, 0.012), y, body, 0, -0.15, 0.02); }
HSAW.visible = false;
// Akkuschrauber (Ursprung = Bitspitze, Bit zeigt −y)
const DRILL = grp(); const DRILLBIT = grp(DRILL);
{ const y = phys({ color: '#f2b705', roughness: 0.35, clearcoat: 0.5 }), k = phys({ color: '#1d1e21', roughness: 0.55 });
  mk(new THREE.CylinderGeometry(0.0032, 0.0032, 0.05, 6), chrome, DRILLBIT, 0, 0.025, 0); for (const a of [0, Math.PI / 2]) { const c = mk(new THREE.BoxGeometry(0.0055, 0.008, 0.0012), chrome, DRILLBIT, 0, 0.004, 0); c.rotation.y = a; }
  mk(new THREE.CylinderGeometry(0.011, 0.014, 0.04, 20), k, DRILL, 0, 0.07, 0);
  mk(new THREE.CylinderGeometry(0.026, 0.024, 0.1, 28), y, DRILL, 0, 0.14, 0); mk(new THREE.CylinderGeometry(0.027, 0.027, 0.012, 28), k, DRILL, 0, 0.1, 0);
  mk(RB(0.036, 0.04, 0.12, 0.012), k, DRILL, 0, 0.16, -0.075); mk(RB(0.06, 0.07, 0.07, 0.012), y, DRILL, 0, 0.16, -0.15); mk(RB(0.01, 0.018, 0.014, 0.003), phys({ color: '#d42020', roughness: 0.4 }), DRILL, 0, 0.13, -0.035); }
DRILL.visible = false;
// Powerbank + Kabel + LED
const PB = grp(); mk(RB(0.07, 0.15, 0.022, 0.008), blackM, PB); { const st = mk(new THREE.BoxGeometry(0.05, 0.004, 0.001), new THREE.MeshBasicMaterial({ color: '#4ade80' }), PB, 0, 0.05, 0.0115); st.castShadow = false; PB.userData.led = st; } mk(new THREE.BoxGeometry(0.012, 0.006, 0.004), darkSteel, PB, 0, 0.077, 0); glowify(PB);
const CABLE = mk(new THREE.BufferGeometry(), phys({ color: '#18191b', roughness: 0.6 }), BOX); CABLE.visible = false;
const BOXLED = mk(new THREE.CylinderGeometry(0.004, 0.004, 0.003, 16), new THREE.MeshBasicMaterial({ color: '#163a1f' }), BOX, 0.18, 0.3, BD / 2 + 0.001); BOXLED.rotation.x = Math.PI / 2;
// Dosen (neutral, ohne Marken)
function makeCan(col) { const g = grp(); const tx = canvasTex(256, 128, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(w * 0.3, h / 2, 26, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0, h * 0.78, w, 6); c.fillRect(0, h * 0.18, w, 4); });
  const body = mk(new THREE.CylinderGeometry(0.033, 0.033, 0.11, 32), phys({ map: tx, metalness: 0.6, roughness: 0.25, clearcoat: 1 }), g, 0, 0.061, 0);
  mk(new THREE.CylinderGeometry(0.029, 0.033, 0.008, 32), alu, g, 0, 0.12, 0); mk(new THREE.CylinderGeometry(0.03, 0.03, 0.002, 32), aluDark, g, 0, 0.124, 0); mk(new THREE.CylinderGeometry(0.033, 0.029, 0.006, 32), alu, g, 0, 0.003, 0);
  mk(RB(0.012, 0.002, 0.022, 0.001), chrome, g, 0, 0.126, 0.006); return g; }
const CAN_COLS = ['#1aa6a0', '#f07a1a', '#f2c40f', '#2a6fdb', '#d3242b', '#7a3fd1', '#3aa856', '#1aa6a0', '#f07a1a', '#f2c40f'];
const CANS = CAN_COLS.map(c => { const g = makeCan(c); g.visible = false; return g; });
// Kondenstropfen (instanziert, lokal BOX)
const DROP_N = 70; const dropI = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), dropM, DROP_N); dropI.castShadow = false; BOX.add(dropI); dropI.visible = false;
const DROPS = []; for (let i = 0; i < DROP_N; i++) { const onKbd = i < 40; DROPS.push({ p: onKbd ? V(-0.13 + rnd() * 0.26, 0.3245, -0.135 + rnd() * 0.19) : V(-0.14 + rnd() * 0.28, 0.3155, 0.08 + rnd() * 0.06), r: 0.0028 + rnd() * 0.003, d: rnd() * 0.5 }); }
const FALLDROP = mk(new THREE.SphereGeometry(0.004, 16, 10), dropM, BOX); FALLDROP.visible = false; FALLDROP.scale.set(1, 1.4, 1);
// Sonne (schwebt, Lichtquelle)
const SUN = grp(); mk(new THREE.SphereGeometry(0.06, 32, 20), new THREE.MeshBasicMaterial({ color: '#fff3b0', toneMapped: false }), SUN).castShadow = false;
{ const st = canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,240,170,0.95)'); gr.addColorStop(0.35, 'rgba(255,200,80,0.45)'); gr.addColorStop(1, 'rgba(255,180,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false, toneMapped: false })); sp.scale.set(0.5, 0.5, 1); SUN.add(sp); }
const sunL = new THREE.SpotLight('#fff1c4', 0, 6, 0.5, 0.6, 1.2); sunL.castShadow = true; sunL.shadow.mapSize.set(1024, 1024); sunL.shadow.radius = 4; sunL.shadow.bias = -0.0003; scene.add(sunL, sunL.target);
SUN.visible = false;
// Fotografen-Monitor mit Sonnenblende (Demo)
const MON = grp(); { mk(RB(0.2, 0.13, 0.02, 0.006), blackM, MON); const mp = mk(new THREE.PlaneGeometry(0.18, 0.11), new THREE.MeshBasicMaterial({ map: TEX.desk, toneMapped: false }), MON, 0, 0, 0.0105); mp.castShadow = false; MON.userData.scr = mp;
  const hoodL = grp(MON, -0.1, 0, 0.01), hoodR = grp(MON, 0.1, 0, 0.01), hoodT = grp(MON, 0, 0.065, 0.01);
  mk(new THREE.BoxGeometry(0.004, 0.13, 0.1), matteBlack, hoodL, 0, 0, 0.05); mk(new THREE.BoxGeometry(0.004, 0.13, 0.1), matteBlack, hoodR, 0, 0, 0.05); mk(new THREE.BoxGeometry(0.2, 0.004, 0.1), matteBlack, hoodT, 0, 0, 0.05);
  MON.userData.hood = [hoodL, hoodR, hoodT]; mk(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 12), darkSteel, MON, 0, -0.1, -0.01); }
MON.visible = false;
// Gefrierbeutel (Kissen, transparent) + Zipper
const BAG = grp();
const BAG_G = new RBG(0.36, 0.26, 0.32, 8, 0.03); const BAG_P0 = BAG_G.attributes.position.array.slice();
const bagM = phys({ color: '#eaf6ff', roughness: 0.12, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.FrontSide, clearcoat: 1 });
const BAGM = mk(BAG_G, bagM, BAG); BAGM.castShadow = false; BAGM.renderOrder = 5;
const BAG_EDGE = mk(new THREE.BoxGeometry(0.37, 0.01, 0.012), phys({ color: '#ffffff', roughness: 0.3, transparent: true, opacity: 0.5, depthWrite: false }), BAG, 0, 0.13, 0.0); BAG_EDGE.castShadow = false;
const ZIP_A = mk(new THREE.BoxGeometry(0.37, 0.006, 0.004), phys({ color: '#2a6fdb', roughness: 0.4 }), BAG, 0, 0.128, 0.0045), ZIP_B = mk(new THREE.BoxGeometry(0.37, 0.006, 0.004), phys({ color: '#e8452a', roughness: 0.4 }), BAG, 0, 0.128, -0.0045);
const ZIP_SL = mk(RB(0.02, 0.016, 0.018, 0.004), phys({ color: '#f5f5f5', roughness: 0.3 }), BAG, -0.18, 0.13, 0);
function setBag(inflate, wob) { const p = BAG_G.attributes.position; for (let i = 0; i < p.count; i++) { const x = BAG_P0[i * 3], y = BAG_P0[i * 3 + 1], z = BAG_P0[i * 3 + 2]; const r = Math.hypot(x / 0.18, y / 0.13, z / 0.16) || 1; const k = 1 + inflate * (1 / r - 1) * 0.55 + inflate * 0.1; const w = 1 + wob * Math.sin(x * 40 + z * 30); p.setXYZ(i, x * k * w, y * k * (1 + inflate * 0.25), z * k * w); } p.needsUpdate = true; BAG_G.computeVertexNormals(); }
BAG.visible = false;
// Dampf/Partikel (Sprites)
const puffTex = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const STEAM = []; for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { a: rnd(), b: rnd(), c: rnd() }; scene.add(s); STEAM.push(s); }
// Schuhkarton
const SHOE = grp(); { const cb = phys({ color: '#c98f52', roughness: 0.85 }); mk(RB(0.22, 0.09, 0.13, 0.004), cb, SHOE, 0, 0.045, 0); const lidS = grp(SHOE, 0, 0.09, -0.065); mk(RB(0.226, 0.02, 0.136, 0.004), phys({ color: '#e8562a', roughness: 0.8 }), lidS, 0, 0.006, 0.065); SHOE.userData.lid = lidS; }
SHOE.visible = false;
const SG_DEMO = makeSG(); SG_DEMO.visible = false;
const BEADS = grp(); { const bm = phys({ color: '#e9f3ff', roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.9 }); for (let i = 0; i < 40; i++) mk(new THREE.SphereGeometry(0.0022, 10, 8), bm, BEADS, (rnd() - 0.5) * 0.034, (rnd() - 0.5) * 0.004, (rnd() - 0.5) * 0.02).castShadow = false; } BEADS.visible = false;
const VAPOR = []; for (let i = 0; i < 18; i++) { const m = mk(new THREE.SphereGeometry(0.0016, 10, 8), dropM, scene); m.castShadow = false; m.userData = { a: rnd() * 6.283, b: rnd(), c: rnd() }; m.visible = false; VAPOR.push(m); }

// ================================================================ FREIBAD (Payoff, x = 40), rundum geschlossen
const POOL = grp(scene, 40, 0, 0); POOL.visible = false;
{ const grassT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#5aa83a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 14000; k++) { const v = rnd(); g.fillStyle = `rgba(${v > 0.5 ? 120 : 40},${v > 0.5 ? 190 : 110},${v > 0.5 ? 70 : 30},0.35)`; g.fillRect(rnd() * w, rnd() * h, 1.5, 4); } }, [14, 14]);
  const gr = mk(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: grassT, roughness: 0.95 }), POOL, 0, 0, -6); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
  // Becken
  const tileT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f2f4f2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9cfd2'; g.lineWidth = 2; for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, [20, 2]);
  const deck = mk(new THREE.BoxGeometry(14, 0.06, 1.2), new THREE.MeshStandardMaterial({ map: tileT, roughness: 0.7 }), POOL, 0, 0.03, -5.4);
  const deck2 = mk(new THREE.BoxGeometry(14, 0.06, 1.2), new THREE.MeshStandardMaterial({ map: tileT, roughness: 0.7 }), POOL, 0, 0.03, -14.6);
  const waterT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#1fa5d8'; g.fillRect(0, 0, w, h); for (let k = 0; k < 300; k++) { g.strokeStyle = `rgba(255,255,255,${0.15 + rnd() * 0.25})`; g.lineWidth = 2 + rnd() * 3; g.beginPath(); const x = rnd() * w, y = rnd() * h; g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 10, x + 40 + rnd() * 30, y + rnd() * 6); g.stroke(); } g.fillStyle = 'rgba(10,60,120,0.5)'; for (let i = 1; i < 6; i++) g.fillRect(i * w / 6 - 3, 0, 6, h); }, [3, 2]);
  const wat = mk(new THREE.PlaneGeometry(14, 8), new THREE.MeshStandardMaterial({ map: waterT, roughness: 0.08, metalness: 0.1, emissive: '#0a5c86', emissiveIntensity: 0.25 }), POOL, 0, -0.04, -10); wat.rotation.x = -Math.PI / 2; wat.castShadow = false; POOL.userData.water = waterT;
  for (const x of [-7.1, 7.1]) mk(new THREE.BoxGeometry(0.2, 0.06, 10.4), new THREE.MeshStandardMaterial({ map: tileT, roughness: 0.7 }), POOL, x, 0.03, -10);
  // Startblöcke
  for (let i = 0; i < 6; i++) { const b = grp(POOL, -5 + i * 2, 0, -5.6); mk(RB(0.5, 0.7, 0.6, 0.03), whitePl, b, 0, 0.35, 0); mk(new THREE.BoxGeometry(0.52, 0.04, 0.62), phys({ color: i % 2 ? '#2a6fdb' : '#d3242b', roughness: 0.5 }), b, 0, 0.72, 0); const nt = canvasTex(64, 64, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#111'; g.font = '900 48px DejaVu Sans'; g.textAlign = 'center'; g.fillText(String(i + 1), 32, 50); }); const np = mk(new THREE.PlaneGeometry(0.25, 0.25), new THREE.MeshBasicMaterial({ map: nt }), b, 0, 0.42, 0.302); np.castShadow = false; }
  // Sprungturm
  { const tw = grp(POOL, 3.5, 0, -15.6); const cm = phys({ color: '#e8e4dc', roughness: 0.8 }); mk(new THREE.BoxGeometry(0.6, 5.2, 0.6), cm, tw, -0.9, 2.6, 0); mk(new THREE.BoxGeometry(0.6, 5.2, 0.6), cm, tw, 0.9, 2.6, 0); mk(new THREE.BoxGeometry(2.6, 0.2, 2.2), cm, tw, 0, 5.2, 0.6); mk(new THREE.BoxGeometry(1.8, 0.12, 2.6), phys({ color: '#2a6fdb', roughness: 0.4 }), tw, 0, 3.0, 1.3); const rl = phys({ color: '#c0c4c8', metalness: 0.9, roughness: 0.3 }); for (const x of [-1.25, 1.25]) mk(new THREE.BoxGeometry(0.05, 1.0, 2.2), rl, tw, x, 5.8, 0.6); }
  // Hecke rundum + Umkleide + Bäume
  const hedgeT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2f6e2a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 6000; k++) { const v = rnd(); g.fillStyle = `rgba(${v > 0.5 ? 90 : 20},${v > 0.5 ? 150 : 70},${v > 0.5 ? 60 : 20},0.5)`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 2 + rnd() * 3, 0, 7); g.fill(); } }, [8, 1]);
  const hm = new THREE.MeshStandardMaterial({ map: hedgeT, roughness: 0.95 });
  mk(new THREE.BoxGeometry(34, 2.4, 1), hm, POOL, 0, 1.2, -21); mk(new THREE.BoxGeometry(34, 2.4, 1), hm, POOL, 0, 1.2, 9); mk(new THREE.BoxGeometry(1, 2.4, 30), hm, POOL, -16, 1.2, -6); mk(new THREE.BoxGeometry(1, 2.4, 30), hm, POOL, 16, 1.2, -6);
  { const ub = grp(POOL, -10, 0, -18); mk(new THREE.BoxGeometry(6, 3, 3), phys({ color: '#f1e7d0', roughness: 0.8 }), ub, 0, 1.5, 0); mk(new THREE.BoxGeometry(6.6, 0.2, 3.6), phys({ color: '#d3242b', roughness: 0.6 }), ub, 0, 3.1, 0); for (let i = 0; i < 4; i++) mk(new THREE.BoxGeometry(0.9, 2.0, 0.05), phys({ color: ['#2a6fdb', '#f2c40f', '#3aa856', '#e8562a'][i], roughness: 0.5 }), ub, -2.1 + i * 1.4, 1.0, 1.53); }
  for (const [x, z, s] of [[-13, -19, 1.2], [-6, -20, 1.0], [8, -20, 1.3], [13, -17, 1.1], [-14, -8, 1.0], [14, -6, 1.2], [12, 6, 1.0], [-12, 6, 1.1]]) { const tr = grp(POOL, x, 0, z); mk(new THREE.CylinderGeometry(0.18, 0.25, 3 * s, 10), phys({ color: '#6b4a2b', roughness: 0.9 }), tr, 0, 1.5 * s, 0); mk(new THREE.IcosahedronGeometry(2.0 * s, 1), phys({ color: '#3f8a34', roughness: 0.9, flatShading: true }), tr, 0, 3.8 * s, 0); }
  // Sonnenschirme + Handtücher
  const towel = (x, z, ry, c1, c2) => { const tt = canvasTex(128, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? c1 : c2; g.fillRect(0, i * h / 8, w, h / 8); } }); const o = mk(new THREE.BoxGeometry(0.9, 0.008, 1.8), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.95 }), POOL, x, 0.004, z); o.rotation.y = ry; return o; };
  POOL.userData.towel = towel(0.15, 0.25, 0, '#f2c40f', '#2a6fdb'); towel(-2.2, -0.5, 0.2, '#d3242b', '#ffffff'); towel(2.6, -1.2, -0.15, '#3aa856', '#ffffff'); towel(-4.5, -2.5, 0.1, '#e8562a', '#f2f2ee');
  const umb = (x, z, c) => { const u = grp(POOL, x, 0, z); mk(new THREE.CylinderGeometry(0.025, 0.025, 2.3, 8), whitePl, u, 0, 1.15, 0); const cn = mk(new THREE.ConeGeometry(1.2, 0.45, 12, 1, true), phys({ color: c, roughness: 0.6, side: THREE.DoubleSide }), u, 0, 2.2, 0); };
  umb(-2.8, -1.3, '#d3242b'); umb(3.4, -2.4, '#2a6fdb'); umb(-6.5, -3.5, '#f2c40f'); umb(7, -3, '#3aa856');
  // Badelatschen + Sonnenbrille neben dem Handtuch
  for (const s of [-1, 1]) { const f = mk(RB(0.1, 0.02, 0.27, 0.01), phys({ color: '#2a6fdb', roughness: 0.6 }), POOL, -0.48 + s * 0.06, 0.01, 0.95); f.rotation.y = 0.2 * s; }
}
const skyTex = canvasTex(512, 910, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3d93e6'); gr.addColorStop(0.6, '#8fd0f5'); gr.addColorStop(1, '#d9f1ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let k = 0; k < 7; k++) { g.fillStyle = 'rgba(255,255,255,0.75)'; const x = rnd() * w, y = 60 + rnd() * 300; for (let j = 0; j < 5; j++) { g.beginPath(); g.ellipse(x + j * 24, y + Math.sin(j) * 8, 40, 20, 0, 0, 7); g.fill(); } } });
const poolSun = new THREE.DirectionalLight('#fff2d6', 0); poolSun.castShadow = true; poolSun.shadow.mapSize.set(2048, 2048); poolSun.shadow.radius = 4; poolSun.shadow.bias = -0.0004; Object.assign(poolSun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 30 }); poolSun.shadow.camera.updateProjectionMatrix(); scene.add(poolSun, poolSun.target);
const poolHemi = new THREE.HemisphereLight('#cfe8ff', '#4f7a3a', 0); scene.add(poolHemi);
// Freunde-Schatten (weiche dunkle Flecken auf Handtuch/Box)
const shT = canvasTex(256, 512, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); });
const FSH = [0, 1].map(() => { const g = grp(); const im = new THREE.MeshBasicMaterial({ colorWrite: false }); const b = mk(new THREE.CapsuleGeometry(0.2, 1.1, 6, 12), im, g, 0, 0.85, 0); b.receiveShadow = false; const hd = mk(new THREE.SphereGeometry(0.12, 16, 12), im, g, 0, 1.62, 0); hd.receiveShadow = false; for (const s of [-1, 1]) { const a = mk(new THREE.CapsuleGeometry(0.06, 0.6, 4, 8), im, g, s * 0.27, 1.05, 0); a.receiveShadow = false; a.rotation.z = s * 0.15; } g.visible = false; return g; });

// ================================================================ ZUSTAND PRO ZEIT
const BOXP = V(0, 0, 0);
const LAP_FLOOR = V(0, 0.025, -0.1); // Laptop liegt im Nichts auf dem Schattenboden
const LAP_IN = PIV.clone(); // im Kasten: Scharnier = Deckelscharnier
const OPEN = 108 * D2R, LAPOPEN = 108 * D2R, LIDWIDE = 122 * D2R;
function hideAll() { [BAG, MON, SHOE, SG_DEMO, BEADS, HSAW, DRILL, SUN].forEach(o => o.visible = false); VAPOR.forEach(v => v.visible = false); STEAM.forEach(s => s.material.opacity = 0); CANS.forEach(c => c.visible = false); dropI.visible = false; FALLDROP.visible = false; FSH.forEach(f => f.visible = false); }
const GLOWS = []; // [obj, t0, t1]
function glowAt(t) { const objs = [VENTS, ...PLATES, PEL_TILE, HS, PB, ...SG, SG_DEMO]; objs.forEach(o => setGlow(o, 0)); for (const [o, a, b] of GLOWS) if (t >= a && t < b) setGlow(o, Math.sin(seg(t, a, b) * Math.PI)); }
GLOWS.push([VENTS, 14.1, 15.5], [PLATES[0], 33.4, 34.3], [PLATES[1], 33.6, 34.5], [PLATES[2], 33.8, 34.7], [SG_DEMO, 45.5, 46.5], [PEL_TILE, 56.2, 57.4], [HS, 61.6, 62.9], [PB, 63.8, 64.6]);
for (const s of SG) GLOWS.push([s, 50.0, 51.0]);
function laptopToBox() { reparent(LAP, BOX); LAP.position.copy(LAP_IN); LAP.quaternion.identity(); LAP.scale.setScalar(1); }
function setXray(k) { redPl.transparent = k > 0; redPl.opacity = 1 - 0.78 * k; redPl.depthWrite = k < 0.5; redPl.needsUpdate = true; }
const st = { hot: 0, steam: 0, cold: 0, warm: 0, clock: null, therm: null, sun: 0 };

function apply(t) {
  hideAll(); BOX.visible = false; LAP.visible = true; POOL.visible = false; ground.visible = true;
  Object.assign(st, { hot: 0, therm: null, clock: null, sun: 0, wind: 0 });
  LAP.scale.setScalar(1); LAPB.position.set(0, 0, 0); LAPB.rotation.set(0, 0, 0);
  VEL_S.forEach(v => v.visible = false); VEL_L.forEach(v => v.visible = false);
  PLATES.forEach(p => p.visible = false); PL_SCREWS.forEach(o => o.s.visible = false); SG.forEach(s => s.visible = false);
  PELT.visible = false; PB.visible = false; CABLE.visible = false; PLUG.visible = true; BOXLED.material.color.set('#163a1f');
  AKKUS.forEach(a => { a.visible = true; a.position.copy(a.userData.home); a.quaternion.identity(); a.userData.fr.visible = true; a.userData.fr.material.opacity = 0.85; a.userData.b.material.color.set('#e2a91c'); a.scale.set(1, 1, 1); });
  GRID.position.copy(GRID.userData.home); GRID.visible = true;
  ROTOR.rotation.z = 0; PEL_COLD.material.opacity = 0; PEL_HOT.material.opacity = 0; COLD_FROST.material.opacity = 0;
  reparent(LAP, scene); setDisp('desk');
  BOX.position.copy(BOXP); BOX.quaternion.identity(); LID.rotation.x = -OPEN; LAPS.rotation.x = -LAPOPEN;

  // ---------------------------------------------------------- STUFE 1 Gefrierbeutel
  if (t < T.s2) {
    LAP.position.copy(fly(t, 0.0, 1.1, V(0.9, 0.55, -0.4), LAP_FLOOR, 0.9, 0.25)); LAP.quaternion.copy(qfly(t, 0.0, 1.1, E(0.6, 2.2, 0.4), E(0, 0, 0), 1.0));
    LAPS.rotation.x = -lerp(0, LAPOPEN, eBk(seg(t, 0.7, 1.5)));
    setDisp(t < 1.2 ? 'off' : 'desk', cl((t - 1.2) / 0.3));
    BAG.visible = t >= 1.3 && t < 12.6;
    const bc = V(0, 0.115, -0.02);
    // Beutel fliegt flach ein und stülpt sich über (Skalierung y 0.05 → 1)
    const bin = eBk(seg(t, 1.3, 2.3), 0.8); BAG.position.copy(V(-0.6, 0.6, 0.3).lerp(bc, bin)); BAG.rotation.set(0, (1 - bin) * 1.2, (1 - bin) * 0.6); BAG.scale.set(1, lerp(0.05, 1, eBk(seg(t, 1.9, 2.5))), 1);
    const zipU = eIO(seg(t, 2.4, 3.3)); ZIP_SL.position.x = lerp(-0.18, 0.18, zipU);
    const infl = eOut(seg(t, 6.3, 9.2)) * (t < 11.25 ? 1 : 1 - eOut(seg(t, 11.25, 11.7)));
    setBag(infl, t > 8.5 && t < 11.25 ? 0.015 * Math.sin(t * 30) : 0);
    bagM.opacity = 0.28 + infl * 0.12; ZIP_A.position.y = ZIP_B.position.y = 0.128 + infl * 0.03; ZIP_SL.position.y = 0.13 + infl * 0.03; BAG_EDGE.position.y = 0.13 + infl * 0.03;
    st.hot = seg(t, 8.4, 10.6); if (t > 9.0) setDisp('hot', 1);
    st.therm = t >= 8.4 && t < 11.3 ? { k: st.hot, a: seg(t, 8.4, 8.7) * (1 - seg(t, 11.0, 11.3)) } : null;
    // Dampf im Beutel
    STEAM.forEach((s, i) => { const u = s.userData; const k = seg(t, 7.4 + u.a, 8.6 + u.a) * (1 - seg(t, 11.25, 11.6)); s.material.opacity = 0.35 * k; const ph = (t * 0.25 + u.b) % 1; s.position.set(bc.x + (u.a - 0.5) * 0.28 * (1 + infl * 0.3), 0.04 + ph * 0.2 * (1 + infl * 0.4), bc.z + (u.c - 0.5) * 0.24); s.scale.setScalar(0.06 + ph * 0.07); });
    // Tüte weg: Zipper platzt, Beutel fliegt nach rechts oben raus
    if (t >= 11.25) { const u = seg(t, 11.3, 12.6); const e = eIn(u); BAG.position.copy(bc.clone().add(V(0.9 * e, 0.9 * e + Math.sin(u * 3) * 0.05, -0.3 * e))); BAG.rotation.set(u * 4, u * 3, u * 6); BAG.scale.set(1 - 0.5 * e, 1 - 0.7 * e, 1 - 0.5 * e); }
    if (t >= 11.3) { STEAM.forEach((s, i) => { const u = s.userData; const k = 1 - seg(t, 11.3, 12.4); s.material.opacity = 0.45 * k; s.position.set((u.a - 0.5) * 0.5, 0.15 + seg(t, 11.3, 12.4) * (0.4 + u.b * 0.3), (u.c - 0.5) * 0.3); s.scale.setScalar(0.1 + seg(t, 11.3, 12.4) * 0.2); }); if (t > 11.6) setDisp('desk', 1); }
    return;
  }
  // ---------------------------------------------------------- STUFE 2 Kühlbox
  if (t < T.s3) {
    // 12.8–15.6: Laptop kippt hoch, Unterseite mit Ansaugschlitzen zeigt zur Kamera
    const tilt = eBk(seg(t, 12.9, 13.9), 1.0) * (1 - eIO(seg(t, 15.5, 16.2)));
    const lp = LAP_FLOOR.clone().add(V(0, 0.28 * tilt, 0.05 * tilt)); LAP.position.copy(lp); LAP.quaternion.copy(E(-1.25 * tilt, 0, 0));
    LAPS.rotation.x = -lerp(LAPOPEN, 15 * D2R, eIO(seg(t, 12.9, 13.6)));
    st.air = t >= 13.9 && t < 15.6 ? seg(t, 13.9, 14.2) * (1 - seg(t, 15.3, 15.6)) : 0;
    // Laptop schwebt zur Seite, Box fliegt ein
    if (t >= 15.5) { const aside = V(0.62, 0.45, 0.05); LAP.position.copy(LAP_FLOOR.clone().lerp(aside, eIO(seg(t, 15.5, 16.3)))); LAP.quaternion.copy(E(0, -0.5 * eIO(seg(t, 15.5, 16.3)), 0.15 * eIO(seg(t, 15.5, 16.3)))); LAPS.rotation.x = -lerp(15 * D2R, LAPOPEN, eIO(seg(t, 15.8, 16.5))); }
    BOX.visible = t >= 15.8; BOX.position.copy(fly(t, 15.8, 16.7, V(-1.2, 0.9, -0.5), BOXP, 1.2, 0.2)); BOX.quaternion.copy(qfly(t, 15.8, 16.7, E(0.4, -1.4, 0.3), E(), 1.0));
    LID.rotation.x = -lerp(0, LIDWIDE, eBk(seg(t, 16.5, 17.1)));
    AKKUS.forEach((a, i) => { const t0 = 16.6 + i * 0.35; a.visible = t >= t0; a.position.copy(fly(t, t0, t0 + 0.7, a.userData.home.clone().add(V(i ? 0.4 : -0.4, 0.75, 0.3)), a.userData.home, 0.8, 0.1)); a.quaternion.copy(qfly(t, t0, t0 + 0.7, E(0.8, i ? 1 : -1, 0.5), E(), 0.8)); });
    GRID.visible = t >= 18.2; GRID.position.copy(fly(t, 18.2, 19.0, GRID.userData.home.clone().add(V(0, 0.5, 0.15)), GRID.userData.home, 0.6, 0.0)); GRID.rotation.set(0.6 * (1 - eBk(seg(t, 18.2, 19.0), 0.6)), 0, 0);
    if (t >= 19.2) { // Laptop drauf
      const u = seg(t, 19.2, 20.1); const aside = V(0.62, 0.45, 0.05); reparent(LAP, BOX); LAP.position.copy(fly(t, 19.2, 20.1, aside, LAP_IN, 0.7, 0.18)); LAP.quaternion.copy(qfly(t, 19.2, 20.1, E(0, -0.5, 0.15), E(), 0.7));
      LAPS.rotation.x = -LAPOPEN;
    }
    // Klett: 4 Streifen fliegen an die Display-Rückseite, Deckel schließt auf Display
    if (t >= 20.3) {
      // Display kippt kurz nach vorn, Klett fliegt an die Deckel-Innenseite, Display klappt zurück, Deckel drückt drauf
      const fwd = eIO(seg(t, 20.2, 20.6)) * (1 - eIO(seg(t, 21.9, 22.35))); LAPS.rotation.x = -lerp(LAPOPEN, 62 * D2R, fwd);
      VEL_L.forEach((v, i) => { const t0 = 20.55 + i * 0.22; v.visible = t >= t0; const home = V([-0.1, 0.1][i % 2], 0.0045, [0.05, 0.16][i >> 1]); v.position.copy(fly(t, t0, t0 + 0.5, home.clone().add(V(0.3 * (i % 2 ? 1 : -1), -0.3, 0.2)), home, 0.6, 0.0)); v.rotation.set((1 - eBk(seg(t, t0, t0 + 0.5))) * 2, 0, 0); });
      const press = eIO(seg(t, 22.3, 22.9)); LID.rotation.x = -lerp(LIDWIDE, LAPOPEN, press); VEL_S.forEach(v => v.visible = t >= 22.3);
      if (t >= 22.9) LAPS.rotation.x = LID.rotation.x;
    }
    if (t >= 23.4) { // Box auf, Laptop auf
      const c = eIO(seg(t, 23.4, 24.0)), o = eBk(seg(t, 24.4, 25.3), 0.8); const a = LAPOPEN * (1 - c) + OPEN * o * (c > 0.99 ? 1 : 0); LID.rotation.x = -(c < 1 ? LAPOPEN * (1 - c) : OPEN * o); LAPS.rotation.x = LID.rotation.x;
      setDisp(t < 24.5 ? 'off' : 'desk', cl((t - 24.5) / 0.3));
    }
    if (t >= 25.7) { st.sun = seg(t, 25.7, 26.6); const g = seg(t, 26.3, 26.9); setDisp(g > 0.5 ? 'glare' : 'desk', 1); }
    return;
  }
  // ab hier: Box steht, Laptop drin, Deckel offen, Display am Deckel
  BOX.visible = true; laptopToBox(); LID.rotation.x = -OPEN; LAPS.rotation.x = LID.rotation.x; VEL_S.forEach(v => v.visible = true); VEL_L.forEach(v => v.visible = true);
  const platesOn = t >= 33.0;
  // ---------------------------------------------------------- STUFE 3 Sonnenblende + Kondenswasser
  if (t < T.s4) {
    st.sun = 1 - seg(t, 41.0, 41.8) * 0;
    setDisp(t < 35.3 ? 'glare' : 'desk', 1);
    MON.visible = t >= 29.1 && t < 33.0;
    if (MON.visible) { const mp = V(-0.55, 0.55, 0.2); MON.position.copy(fly(t, 29.1, 29.9, V(-1.3, 1.0, 0.0), mp, 1.0, 0.1)); if (t > 32.3) MON.position.add(V(-1.6 * eIn(seg(t, 32.3, 33.0)), 0.3 * eIn(seg(t, 32.3, 33.0)), 0)); MON.rotation.set(0, 0.45 + (1 - eBk(seg(t, 29.1, 29.9))) * 1.5, 0); const h = eBk(seg(t, 30.6, 31.3)); const [hl, hr, ht] = MON.userData.hood; hl.rotation.y = (1 - h) * -1.5; hr.rotation.y = (1 - h) * 1.5; ht.rotation.x = (1 - h) * 1.5; MON.userData.scr.material.map = h > 0.6 ? TEX.desk : TEX.glare; }
    // Platten fliegen an den Deckel, Schrauber dreht Schrauben ein
    PLATES.forEach((p, i) => { const t0 = 33.0 + i * 0.25; p.visible = t >= t0; const H = PL_HOME[i]; const from = H.p.clone().add(i === 0 ? V(-0.35, -0.2, 0.1) : i === 1 ? V(0.35, -0.2, 0.1) : V(0, -0.25, 0.3)); p.position.copy(fly(t, t0, t0 + 0.6, from, H.p, 0.9, 0.04)); p.quaternion.copy(qfly(t, t0, t0 + 0.6, E(i === 2 ? 1.0 : 0, i === 2 ? 0 : (i ? 1.2 : -1.2), 0), H.q, 0.9)); });
    PL_SCREWS.forEach((o, n) => { const t0 = 33.7 + n * 0.22; if (t < t0 - 0.15) return; o.s.visible = true; const dep = 0.02 * (1 - eIO(seg(t, t0, t0 + 0.2))); const P = plateScrewPose(o.i, o.k, dep); o.s.position.copy(P.p); o.s.quaternion.copy(P.q).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -seg(t, t0, t0 + 0.2) * 12)); });
    if (t >= 33.4 && t < 35.4) { DRILL.visible = true; const n = cl(Math.floor((t - 33.7) / 0.22)); const k = Math.min(5, Math.max(0, Math.floor((t - 33.55) / 0.22))); const o = PL_SCREWS[k]; const P = plateScrewPose(o.i, o.k, 0.0); const wp = W2(LID, P.p.x, P.p.y, P.p.z); const ax = V(0, -1, 0).applyQuaternion(P.q).applyQuaternion(LID.getWorldQuaternion(new THREE.Quaternion())); const inn = t < 33.7 ? 1 - eOut(seg(t, 33.4, 33.7)) : t > 35.0 ? eIn(seg(t, 35.0, 35.4)) : 0; const back = 0.018 + 0.02 * (1 - eIO(seg((t - 33.7) % 0.22, 0, 0.2))) * (t > 33.7 ? 1 : 0); DRILL.position.copy(wp.clone().addScaledVector(ax, -back - inn * 0.6).add(V(0, inn * 0.3, 0))); DRILL.quaternion.copy(qFromTo(V(0, -1, 0), ax)); DRILLBIT.rotation.y = t * 40; }
    // Kondenswasser
    st.warm = t >= 37.3 && t < 39.8 ? seg(t, 37.3, 37.6) * (1 - seg(t, 39.5, 39.8)) : 0;
    if (t >= 38.6) { dropI.visible = true; const g = seg(t, 38.6, 40.4); const m4 = new THREE.Matrix4(); DROPS.forEach((d, i) => { const r = d.r * eOut(cl(g * 1.6 - d.d)); m4.compose(d.p, new THREE.Quaternion(), V(r, r * 0.6, r)); dropI.setMatrixAt(i, m4); }); dropI.instanceMatrix.needsUpdate = true; }
    if (t >= 40.9) { FALLDROP.visible = true; const u = seg(t, 41.1, 41.6); const top = W2(LID, 0, -0.0095, 0.19).applyMatrix4(BOX.matrixWorld.clone().invert()); const tgt = V(0.0, 0.326, 0.03); FALLDROP.position.copy(top.clone().lerp(tgt, eIn(u))); FALLDROP.scale.setScalar(t < 41.1 ? seg(t, 40.9, 41.1) : u >= 1 ? 1.6 * (1 - seg(t, 41.6, 41.9)) : 1); if (u >= 1) FALLDROP.scale.set(2.2, 0.3, 2.2); }
    return;
  }
  PLATES.forEach((p, i) => { p.visible = true; p.position.copy(PL_HOME[i].p); p.quaternion.copy(PL_HOME[i].q); }); PL_SCREWS.forEach(o => { o.s.visible = true; const P = plateScrewPose(o.i, o.k, 0); o.s.position.copy(P.p); o.s.quaternion.copy(P.q); });
  setDisp('desk', 1); st.sun = 0;
  // ---------------------------------------------------------- STUFE 4 Silikagel
  if (t < T.s5) {
    dropI.visible = t < 51.4; if (dropI.visible) { const g = 1 - seg(t, 49.8, 51.3); const m4 = new THREE.Matrix4(); DROPS.forEach((d, i) => { const r = d.r * cl(g * 1.3 - d.d * 0.3); m4.compose(d.p, new THREE.Quaternion(), V(r, r * 0.6, r)); dropI.setMatrixAt(i, m4); }); dropI.instanceMatrix.needsUpdate = true; }
    SHOE.visible = t >= 42.9 && t < 46.0; const sp = V(0.42, 0.42, 0.25);
    if (SHOE.visible) { SHOE.position.copy(fly(t, 42.9, 43.6, V(1.2, 1.0, 0), sp, 1, 0.1)); if (t > 45.4) SHOE.position.add(V(1.4 * eIn(seg(t, 45.4, 46.0)), 0, 0)); SHOE.rotation.set(0.25, -0.5 + (1 - eBk(seg(t, 42.9, 43.6))) * 2, 0); SHOE.userData.lid.rotation.x = -1.9 * eBk(seg(t, 43.6, 44.0)); }
    SG_DEMO.visible = t >= 43.9 && t < 48.6;
    if (SG_DEMO.visible) { const p0 = W2(SHOE, 0, 0.06, 0); const hop = V(0.28, 0.58, 0.32); SG_DEMO.position.copy(t < 44.0 ? p0 : fly(t, 44.0, 44.8, p0, hop, 0.8, 0.12)); SG_DEMO.rotation.set(0.9 + t * 0.6 * (t < 45.4 ? 1 : 0), t * 0.8 * (t < 45.4 ? 1 : 0.2), 0.3); SG_DEMO.scale.setScalar(1 + 0.6 * eIO(seg(t, 45.3, 45.8)));
      // Röntgen: Hülle transparent, Perlen ziehen Wassertröpfchen an
      const xr = seg(t, 45.5, 45.9) * (1 - seg(t, 48.1, 48.4)); SG_DEMO.traverse(o => { if (o.isMesh) { o.material.transparent = true; o.material.opacity = 1 - 0.75 * xr; o.material.depthWrite = xr < 0.5; } });
      BEADS.visible = xr > 0.05; BEADS.position.copy(SG_DEMO.position); BEADS.quaternion.copy(SG_DEMO.quaternion); BEADS.scale.copy(SG_DEMO.scale);
      VAPOR.forEach(v => { const u = v.userData; v.visible = xr > 0.3; const k = ((t - 46.4) * 0.6 + u.b) % 1; const r = 0.09 * (1 - eIn(Math.max(0, k))) + 0.004; v.position.copy(SG_DEMO.position).add(V(Math.cos(u.a) * r, (u.c - 0.5) * 0.06 * (1 - k), Math.sin(u.a) * r)); v.scale.setScalar(1 - k * 0.6); }); }
    // Päckchen fliegen in die Ecken (Kamera von hinten)
    SG.forEach((s, i) => { const t0 = 48.5 + i * 0.22; s.visible = t >= t0; s.position.copy(fly(t, t0, t0 + 0.5, SG_SPOTS[i].clone().add(V((i % 2 ? 0.3 : -0.3), 0.35, -0.2)), SG_SPOTS[i], 0.8, 0.06)); s.rotation.set((1 - eBk(seg(t, t0, t0 + 0.5))) * 3, i * 0.4 - 1, 0); s.scale.set(1, 1 - 0.2 * eOut(seg(t, t0 + 0.4, t0 + 0.55)) + 0.2 * eOut(seg(t, t0 + 0.55, t0 + 0.75)), 1); });
    // Akkus werden warm
    if (t >= 51.7) { const w = seg(t, 52.0, 53.9); AKKUS.forEach(a => { a.userData.fr.material.opacity = 0.85 * (1 - w); a.userData.b.material.color.set('#e2a91c').lerp(new THREE.Color('#9a6a12'), w * 0.5); a.scale.set(1 + 0.03 * w, 1 - 0.18 * w, 1 + 0.02 * w); a.position.y = a.userData.home.y - 0.003 * w; }); st.clock = { h: w * 1, a: seg(t, 51.7, 52.0) * (1 - seg(t, 54.1, 54.4)) }; st.therm = { k: 0.15 + w * 0.6, a: seg(t, 52.6, 52.9) * (1 - seg(t, 54.1, 54.4)) }; }
    return;
  }
  SG.forEach((s, i) => { s.visible = true; s.position.copy(SG_SPOTS[i]); s.rotation.set(0, i * 0.4 - 1, 0); });
  AKKUS.forEach(a => { a.userData.fr.material.opacity = 0; a.userData.b.material.color.set('#b98418'); a.scale.set(1.03, 0.82, 1.02); a.position.y = a.userData.home.y - 0.003; });
  // ---------------------------------------------------------- STUFE 5 Peltier
  if (t < T.pay) {
    // Laptop + Gitter heben kurz an, Akkus fliegen raus
    const lift = eIO(seg(t, 54.5, 55.0)) * (1 - eIO(seg(t, 56.0, 56.5))); LAP.position.y += lift * 0.22; GRID.position.y += lift * 0.22; LID.rotation.x = -OPEN; SG.forEach((s, i) => s.position.y += lift * 0.22);
    AKKUS.forEach((a, i) => { const t0 = 55.0 + i * 0.25; const u = eIn(seg(t, t0, t0 + 0.6)); a.position.add(V((i ? 1 : -1) * 0.9 * u, 0.6 * u + Math.sin(u * 3) * 0.1, 0.2 * u)); a.rotation.set(u * 2, u * (i ? 2 : -2), 0); a.visible = u < 0.98; });
    // Peltier-Plättchen schwebt groß vor der Kamera (Weltlage), dann eingebaut
    PELT.visible = t >= 55.9;
    const show = V(-0.6, 0.6, 0.38);
    const inst = { p: V(HOLE.x, HOLE.y, -BD / 2 + WT), q: E(0, Math.PI, 0) }; // Kühlkörper zeigt nach außen (−z Welt)
    HS.visible = t >= 61.5; COLDP.visible = PEL_SLEEVE.visible = t >= 61.5;
    if (t < 61.5) { reparent(PELT, scene); PELT.position.copy(fly(t, 55.9, 56.7, V(-0.8, 1.0, 0.2), show, 1.0, 0.1)); PELT.quaternion.copy(E(0.3, 0.55 + 0.15 * (t - 56) + Math.PI * eIO(seg(t, 58.9, 59.7)), 0)); PELT.scale.setScalar(2.4);
      const on = seg(t, 57.5, 58.0); PEL_COLD.material.opacity = 0.85 * seg(t, 58.6, 59.2); PEL_COLD.material.emissiveIntensity = seg(t, 58.6, 59.4) * 0.45; PEL_HOT.material.opacity = 0.85 * seg(t, 58.6, 59.2); PEL_HOT.material.emissiveIntensity = seg(t, 58.6, 59.4) * 0.7; st.pelOn = on;
      if (t > 59.9) { PELT.position.add(V(0, 0, -1.2 * eIn(seg(t, 59.9, 60.4)))); PELT.scale.setScalar(2.4 * (1 - 0.5 * seg(t, 59.9, 60.4))); }
      if (t > 60.4) PELT.visible = false; }
    else { reparent(PELT, BOX); PELT.scale.setScalar(1); const from = inst.p.clone().add(V(0, 0.05, -0.45)); PELT.position.copy(fly(t, 61.5, 62.2, from, inst.p, 1.1, 0.06)); PELT.quaternion.copy(qfly(t, 61.5, 62.2, E(0.4, Math.PI + 0.8, 0), inst.q, 1.0)); PEL_HOT.material.opacity = 0; PEL_COLD.material.opacity = 0; ROTOR.rotation.z = t >= 63.9 ? (t - 63.9) * 35 : 0; COLD_FROST.material.opacity = 0.85 * seg(t, 64.8, 66.5); }
    // Lochsäge
    HSAW.visible = t >= 60.1 && t < 61.5; if (HSAW.visible) { const hp = W2(BOX, HOLE.x, HOLE.y, -BD / 2); const inn = t < 60.4 ? 1 - eOut(seg(t, 60.1, 60.4)) : t > 61.1 ? eIn(seg(t, 61.1, 61.5)) : 0; const d = 0.025 * (1 - seg(t, 60.4, 60.95)); HSAW.position.copy(hp.clone().add(V(0, inn * 0.3, -0.03 - d - inn * 0.6))); HSAW.quaternion.copy(E(0, Math.PI, 0)); HSAW.userData.crown.rotation.z = t * 30; }
    PLUG.visible = t < 60.95 || t < 61.6; if (t >= 60.95) { const u = seg(t, 60.95, 61.6); PLUG.position.set(HOLE.x, HOLE.y - 0.25 * eIn(u), -BD / 2 + WT / 2 - 0.06 * u); PLUG.rotation.set(Math.PI / 2 + u * 2, 0, u); } else { PLUG.position.set(HOLE.x, HOLE.y, -BD / 2 + WT / 2); PLUG.rotation.set(Math.PI / 2, 0, 0); }
    // Powerbank
    PB.visible = t >= 63.2; if (PB.visible) { const home = V(BW / 2 + 0.018, 0.1, -0.06); reparent(PB, BOX); PB.position.copy(fly(t, 63.2, 63.8, home.clone().add(V(0.4, 0.3, 0.2)), home, 0.9, 0.05)); PB.quaternion.copy(qfly(t, 63.2, 63.8, E(0.6, 1.0, 0.4), E(0, Math.PI / 2, 0), 0.9));
      const plug = seg(t, 63.8, 64.2); if (plug > 0) { CABLE.visible = true; const a = V(BW / 2 + 0.018, 0.177, -0.06), b = V(0.12, 0.2, -BD / 2 - 0.06), m = a.clone().lerp(b, 0.5).add(V(0.06, 0.05, -0.04)); const pts = [a, a.clone().add(V(0, 0.02, 0)), m, b.clone().add(V(0.02, 0, -0.02)), b]; const c = new THREE.CatmullRomCurve3(pts); const n = Math.max(2, Math.round(30 * plug)); const sp2 = c.getPoints(30).slice(0, n + 1); CABLE.geometry.dispose(); CABLE.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp2), 24, 0.0025, 6); } }
    BOXLED.material.color.set(t >= 64.2 ? '#3dff6e' : '#163a1f');
    if (t >= 64.6 && t < 67.3) { st.clock = { h: 3 * seg(t, 64.8, 67.0), a: seg(t, 64.6, 64.9) * (1 - seg(t, 67.0, 67.3)) }; st.therm = { k: 0.12, a: seg(t, 64.7, 65.0) * (1 - seg(t, 67.0, 67.3)) }; st.coldIn = 1; }
    AKKUS.forEach(a => { if (t >= 56.0) a.visible = false; });
    // Dose fällt in den Seitenspalt
    const can = CANS[0]; can.visible = t >= 67.4; if (can.visible) { reparent(can, BOX); const home = V(0.188, 0.031, 0.0); can.position.copy(fly(t, 67.4, 68.3, home.clone().add(V(0.2, 0.6, 0.3)), home, 0.7, 0.05)); can.rotation.set((1 - eBk(seg(t, 67.4, 68.3))) * 1.5, t * 0.5 * (1 - seg(t, 67.4, 68.3)), 0); }
    return;
  }
  // ---------------------------------------------------------- PAYOFF Freibad + Heldenshot
  AKKUS.forEach(a => a.visible = false); PLUG.visible = false; PELT.visible = true; HS.visible = COLDP.visible = PEL_SLEEVE.visible = true; reparent(PELT, BOX); PELT.scale.setScalar(1); PELT.position.set(HOLE.x, HOLE.y, -BD / 2 + WT); PELT.quaternion.copy(E(0, Math.PI, 0)); ROTOR.rotation.z = t * 35; COLD_FROST.material.opacity = 0.85;
  PB.visible = true; reparent(PB, BOX); PB.position.set(BW / 2 + 0.018, 0.1, -0.06); PB.quaternion.copy(E(0, Math.PI / 2, 0)); BOXLED.material.color.set('#3dff6e');
  { const a = V(BW / 2 + 0.018, 0.177, -0.06), b = V(0.12, 0.2, -BD / 2 - 0.06), m = a.clone().lerp(b, 0.5).add(V(0.06, 0.05, -0.04)); if (!CABLE.userData.done) { CABLE.geometry.dispose(); CABLE.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, a.clone().add(V(0, 0.02, 0)), m, b.clone().add(V(0.02, 0, -0.02)), b]), 24, 0.0025, 6); CABLE.userData.done = true; } CABLE.visible = true; }
  const CAN_SLOTS = [V(0.188, 0.031, 0.0), V(-0.1, 0.318, 0.108), V(0.0, 0.318, 0.108), V(0.1, 0.318, 0.108), V(0.188, 0.031, -0.08), V(-0.188, 0.031, 0.0), V(-0.11, 0.318, -0.07), V(0.0, 0.318, -0.07), V(0.11, 0.318, -0.07), V(0.0, 0.318, 0.02)];
  if (t < T.end) {
    POOL.visible = true; ground.visible = false; BOX.position.set(40.15, 0.008, 0.0); BOX.rotation.set(0, 0, 0);
    // Freunde-Schatten
    FSH.forEach((f, i) => { const k = eOut(seg(t, 72.3 + i * 0.4, 73.5 + i * 0.4)); f.visible = t >= 72.3; f.position.set(40.15 + (i ? 0.75 : 0.35), 0, lerp(2.9, 1.75 + i * 0.15, k)); });
    // Dosen fallen in die Box (Freunde stellen ihre Getränke rein), Laptop wird rausgehoben
    const drops = [[75.0, 0], [75.3, 1], [76.15, 2], [76.45, 3], [76.75, 4], [76.95, 5], [77.75, 6], [77.95, 7], [78.15, 8], [78.35, 9]];
    CANS.forEach((c, i) => { reparent(c, BOX); const [t0] = drops[i]; c.visible = i === 0 || t >= t0; if (i === 0) { c.position.copy(CAN_SLOTS[0]); c.rotation.set(0, 0, 0); return; } c.position.copy(fly(t, t0, t0 + 0.35, CAN_SLOTS[i].clone().add(V(0, 0.9, 0.05)), CAN_SLOTS[i], 0.5, 0)); c.rotation.set(0, i, 0); });
    const out = eIO(seg(t, 77.0, 77.7)); if (out > 0) { reparent(LAP, scene); const inBox = W2(BOX, LAP_IN.x, LAP_IN.y, LAP_IN.z); const towel = V(40.55, 0.025, 0.55); LAP.position.copy(inBox.clone().lerp(towel, out).add(V(0, Math.sin(out * Math.PI) * 0.35, 0))); LAP.quaternion.copy(E(0, -0.6 * out, 0)); LAPS.rotation.x = -LAPOPEN; VEL_S.forEach(v => v.visible = true); }
    setDisp(out > 0.5 ? 'glare' : 'desk', 1);
    return;
  }
  // Held: schwebt im Cyan-Verlauf, voll mit Dosen, Laptop liegt daneben in der Sonne
  BOX.position.set(0, 0, 0); BOX.rotation.set(0, (t - T.end) * 0.18 - 0.35, 0);
  CANS.forEach((c, i) => { reparent(c, BOX); c.visible = true; c.position.copy(CAN_SLOTS[i]); c.rotation.set(0, i, 0); });
  reparent(LAP, scene); LAP.position.set(0.5, 0.025, 0.42); LAP.quaternion.copy(E(0, -0.7, 0)); LAPS.rotation.x = -LAPOPEN; setDisp('glare', 1);
  const last = CANS[9]; if (t >= 82.2) { last.position.copy(fly(t, 82.2, 82.65, CAN_SLOTS[9].clone().add(V(0, 0.6, 0)), CAN_SLOTS[9], 0.5, 0)); }
}

// ================================================================ KAMERA: eine Fahrt pro Stufe (zentripetale Catmull-Rom)
const K = (t, p, tg, f) => ({ t, p, tg, f });
const PATHS = [
  // Stufe 1: Laptop landet, Beutel, Zipper (Makro), seitlich, zurück, raus
  [0, T.s2, [K(0.0, [0.55, 0.62, 1.15], [0.1, 0.12, -0.1], 46), K(1.3, [0.35, 0.42, 0.75], [0, 0.1, -0.1], 46), K(2.4, [-0.22, 0.4, 0.58], [-0.05, 0.2, 0.0], 42), K(3.3, [0.2, 0.38, 0.55], [0.08, 0.2, 0.0], 42), K(4.6, [0.5, 0.45, 0.85], [0, 0.12, -0.05], 46), K(6.1, [0.6, 0.36, -0.3], [0, 0.14, -0.1], 46), K(7.6, [0.2, 0.42, 0.85], [0, 0.14, -0.05], 46), K(9.0, [-0.3, 0.38, 0.7], [0, 0.15, -0.05], 44), K(10.4, [-0.1, 0.3, 0.55], [0, 0.15, 0], 42), K(11.3, [0.15, 0.55, 1.05], [0.1, 0.2, 0], 48), K(12.8, [0.25, 0.75, 1.35], [0.25, 0.35, 0], 50)]],
  // Stufe 2
  [T.s2, T.s3, [K(12.8, [0.3, 0.5, 1.0], [0, 0.2, -0.05], 46), K(14.0, [0.05, 0.3, 0.72], [0, 0.26, -0.05], 42), K(15.4, [-0.1, 0.32, 0.65], [0, 0.26, -0.05], 42), K(16.4, [0.25, 0.85, 1.55], [0.1, 0.25, 0], 50), K(17.4, [-0.15, 0.98, 0.62], [0, 0.1, -0.02], 46), K(18.6, [0.15, 0.75, 0.7], [0, 0.28, 0], 44), K(19.9, [0.45, 0.72, 0.95], [0.1, 0.32, -0.05], 46), K(21.2, [0.12, 0.85, 0.5], [0, 0.55, -0.26], 44), K(22.6, [-0.12, 0.82, 0.55], [0, 0.52, -0.24], 44), K(23.6, [-0.3, 0.7, 1.1], [0, 0.3, 0], 48), K(25.0, [0.35, 0.6, 1.0], [0, 0.32, -0.05], 48), K(26.4, [0.1, 0.85, 1.15], [0, 0.5, -0.1], 50), K(27.6, [0.1, 0.62, 0.55], [0, 0.48, -0.2], 42), K(29.0, [0.03, 0.58, 0.46], [0, 0.48, -0.2], 40)]],
  // Stufe 3
  [T.s3, T.s4, [K(29.0, [-0.25, 0.7, 1.4], [-0.25, 0.45, 0], 50), K(30.6, [-0.45, 0.65, 0.85], [-0.5, 0.55, 0.2], 44), K(32.0, [-0.3, 0.6, 0.9], [-0.45, 0.55, 0.2], 44), K(33.2, [0.0, 0.75, 1.25], [0, 0.45, -0.1], 48), K(34.0, [0.78, 0.72, 0.3], [0.22, 0.5, -0.14], 42), K(34.8, [0.72, 0.76, 0.18], [0.22, 0.52, -0.16], 42), K(35.6, [0.42, 0.72, 0.85], [0, 0.48, -0.15], 46), K(37.1, [-0.25, 0.7, 0.9], [0, 0.45, -0.15], 46), K(38.5, [0.25, 0.55, 0.5], [0, 0.34, -0.05], 44), K(39.9, [0.12, 0.42, 0.32], [0, 0.33, -0.03], 40), K(41.2, [-0.05, 0.42, 0.22], [0, 0.33, 0.0], 38), K(42.9, [0.0, 0.48, 0.3], [0, 0.34, 0.0], 40)]],
  // Stufe 4 (mit Rückansicht beim Einkleben)
  [T.s4, T.s5, [K(42.9, [0.55, 0.75, 1.2], [0.3, 0.38, 0.1], 48), K(44.3, [0.8, 0.78, 1.3], [0.33, 0.45, 0.22], 44), K(45.6, [0.33, 0.62, 0.55], [0.29, 0.58, 0.32], 40), K(46.8, [0.25, 0.63, 0.5], [0.28, 0.58, 0.32], 38), K(48.3, [0.78, 1.05, 0.3], [0, 0.3, 0.02], 46), K(49.6, [0.62, 1.1, 0.5], [0, 0.3, 0.02], 46), K(50.7, [0.05, 0.45, 0.35], [0, 0.33, 0], 40), K(51.8, [0.35, 0.75, 0.9], [0, 0.15, 0], 46), K(53.1, [0.15, 0.38, 0.75], [0, 0.08, 0], 44), K(54.4, [-0.15, 0.45, 0.8], [0, 0.1, 0], 46)]],
  // Stufe 5 (Rückansicht für Lochsäge / Modul)
  [T.s5, 60.05, [K(54.4, [0.3, 0.75, 1.3], [0, 0.3, 0], 50), K(55.6, [-0.1, 0.8, 1.15], [-0.2, 0.35, 0.1], 48), K(56.6, [-0.35, 0.72, 0.9], [-0.55, 0.6, 0.38], 42), K(57.6, [-0.38, 0.72, 0.78], [-0.6, 0.6, 0.38], 40), K(58.8, [-0.92, 0.7, 0.72], [-0.6, 0.6, 0.38], 40), K(60.05, [-0.8, 0.8, 0.95], [-0.5, 0.58, 0.3], 44)]],
  [60.05, T.pay, [K(60.05, [0.65, 0.5, -1.05], [0, 0.18, -0.17], 46), K(61.3, [0.32, 0.32, -0.75], [0, 0.16, -0.17], 42), K(62.3, [-0.3, 0.32, -0.66], [0, 0.17, -0.2], 42), K(62.9, [0.15, 0.32, -0.74], [0, 0.16, -0.2], 42), K(63.6, [0.62, 0.42, -0.4], [0.24, 0.15, -0.06], 44), K(64.5, [0.55, 0.35, 0.3], [0.24, 0.15, -0.06], 42), K(65.6, [0.1, 0.8, 1.1], [0, 0.25, 0], 48), K(66.9, [-0.25, 0.75, 0.95], [0, 0.25, 0], 46), K(68.2, [0.35, 0.55, 0.45], [0.18, 0.15, 0.0], 42), K(69.4, [0.3, 0.6, 0.55], [0.15, 0.18, 0.0], 44)]],
];
PATHS.forEach(P => { const ks = P[2]; P.cp = new THREE.CatmullRomCurve3(ks.map(k => V(...k.p)), false, 'centripetal'); P.ct = new THREE.CatmullRomCurve3(ks.map(k => V(...k.tg)), false, 'centripetal'); });
function pathCam(P, t) { const ks = P[2]; let i = 0; while (i < ks.length - 2 && t >= ks[i + 1].t) i++; const a = ks[i], b = ks[i + 1] || a; let u = cl((t - a.t) / Math.max(1e-3, b.t - a.t)); u = u * u * (3 - 2 * u) * 0.5 + u * 0.5; const g = (i + u) / (ks.length - 1); return { pos: P.cp.getPoint(g).toArray(), t: P.ct.getPoint(g).toArray(), fov: lerp(a.f, b.f, u) }; }
const SH = []; const Cm = (p, t, fov) => ({ p, t, fov });
const shot = (t0, t1, A, B, o = {}) => SH.push({ t0, t1, A, B, o });
const X = (x, y, z) => [40 + x, y, z];
// Payoff (Ego im Sitzen auf dem Handtuch, Kamera bei z ≈ 0.95)
shot(T.pay, 71.0, Cm(X(0.05, 0.72, 1.15), X(0.15, 0.25, -0.2), 58), Cm(X(0.05, 0.7, 1.0), X(0.15, 0.3, -0.4), 56), { ego: 1 });
shot(71.0, 72.2, Cm(X(0.1, 0.75, 1.0), X(0.1, 0.9, -8), 64), Cm(X(0.05, 0.74, 0.98), X(-0.6, 1.2, -8), 64), { ego: 1 });
shot(72.2, 74.9, Cm(X(0.6, 0.6, 1.3), X(0.15, 0.2, 0.2), 54), Cm(X(0.45, 0.65, 1.35), X(0.15, 0.2, 0.25), 54));
shot(74.9, 77.8, Cm(X(0.15, 0.95, 0.55), X(0.15, 0.1, -0.02), 52), Cm(X(0.15, 1.0, 0.6), X(0.15, 0.1, -0.02), 54), { ego: 1 });
shot(77.8, T.end, Cm(X(-0.5, 0.9, 1.7), X(0.3, 0.15, 0.25), 52), Cm(X(-0.3, 0.95, 1.8), X(0.35, 0.15, 0.25), 52));
shot(T.end, 84.5, Cm([-0.9, 0.9, 1.8], [0.27, 0.18, 0.14], 46), Cm([-0.5, 0.72, 1.5], [0.27, 0.18, 0.14], 44));
function camAt(t) {
  const P = PATHS.find(([a, b]) => t >= a && t < b);
  if (P) { const c = pathCam(P, t); c.pos[0] += Math.sin(t * 0.9) * 0.003; c.pos[1] += Math.sin(t * 1.3 + 1) * 0.002; c.pool = false; c.o = {}; return c; }
  const s = SH.find(x => t >= x.t0 && t < x.t1) || SH[SH.length - 1]; const u = cl((t - s.t0) / (s.t1 - s.t0)); const e = s.o.ego ? sm(u) * 0.5 + u * 0.5 : eOut(u);
  const c = { pos: L(s.A.p, s.B.p, e), t: L(s.A.t, s.B.t, e), fov: lerp(s.A.fov, s.B.fov, e), pool: t < T.end, o: s.o }; if (s.o.ego) { c.pos[1] += Math.sin(t * 2.1) * 0.006; c.pos[0] += Math.sin(t * 1.4) * 0.005; } return c;
}

// ================================================================ OVERLAYS
const STAGES = [[0, 1, 'GEFRIERBEUTEL'], [T.s2, 2, 'KÜHLBOX'], [T.s3, 3, 'SONNENBLENDE'], [T.s4, 4, 'SILIKAGEL'], [T.s5, 5, 'PELTIER']];
const proj = (p, w, h) => { const q = p.clone().project(camera); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; };
const txt = (g, s, x, y, size, col = '#fff', align = 'center') => { g.save(); g.font = `900 ${size}px "DejaVu Sans", sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineWidth = size * 0.16; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(s, x, y); g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10; g.fillText(s, x, y); g.restore(); };
function arrow(g, x0, y0, x1, y1, col, wd = 14) { const a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * wd * 1.6, y1 - Math.sin(a) * wd * 1.6); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - 0.5) * wd * 3, y1 - Math.sin(a - 0.5) * wd * 3); g.lineTo(x1 - Math.cos(a + 0.5) * wd * 3, y1 - Math.sin(a + 0.5) * wd * 3); g.fill(); g.restore(); }
function thermo(g, x, y, k, a) { g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(6,30,48,0.6)'; g.beginPath(); g.roundRect(x - 50, y - 210, 100, 290, 30); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - 16, y - 190, 32, 200, 16); g.fill(); g.beginPath(); g.arc(x, y + 30, 32, 0, 7); g.fill(); const col = k > 0.6 ? '#ff3b30' : k > 0.35 ? '#ff9f0a' : '#30a8ff'; g.fillStyle = col; g.beginPath(); g.arc(x, y + 30, 24, 0, 7); g.fill(); const hh = 180 * cl(k); g.fillRect(x - 9, y + 10 - hh, 18, hh + 10); g.restore(); }
function clock(g, x, y, h, a) { g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(x, y, 90, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#1b1c20'; g.stroke(); for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283; g.lineWidth = 5; g.beginPath(); g.moveTo(x + Math.cos(an) * 70, y + Math.sin(an) * 70); g.lineTo(x + Math.cos(an) * 80, y + Math.sin(an) * 80); g.stroke(); } const ma = h * 6.283 - Math.PI / 2, ha = h / 12 * 6.283 + 1.5 * 6.283 / 12 - Math.PI / 2; g.lineCap = 'round'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ma) * 64, y + Math.sin(ma) * 64); g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ha) * 42, y + Math.sin(ha) * 42); g.stroke(); g.restore(); txt(g, '+' + Math.max(1, Math.round(h)) + ' STD', x, y + 130, 46, '#ffd21a'); }
function overlay(t, cam) {
  return (g, w, h) => {
    const vg = g.createRadialGradient(w / 2, h * 0.47, h * 0.28, w / 2, h * 0.5, h * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, cam.pool ? 'rgba(0,0,0,0.18)' : 'rgba(0,0,0,0.32)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    if (t < T.pay) { let s = STAGES[0]; for (const S2 of STAGES) if (t >= S2[0]) s = S2; const pop = 1 + 0.35 * Math.max(0, 1 - (t - s[0]) / 0.35);
      g.save(); g.translate(64, 250); g.scale(pop, pop); g.font = '900 60px "DejaVu Sans", sans-serif'; g.textBaseline = 'middle'; const tx = 'STUFE ' + s[1], tw = g.measureText(tx).width; g.font = '800 32px "DejaVu Sans", sans-serif'; const sw = g.measureText(s[2]).width;
      g.fillStyle = 'rgba(6,30,48,0.55)'; g.beginPath(); g.roundRect(-18, -44, Math.max(tw, sw) + 36, 134, 18); g.fill();
      g.font = '900 60px "DejaVu Sans", sans-serif'; g.fillStyle = '#ffd21a'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 12; g.fillText(tx, 0, 2); g.font = '800 32px "DejaVu Sans", sans-serif'; g.fillStyle = '#fff'; g.fillText(s[2], 0, 60); g.restore(); }
    // Stufe 1: Lüfter pustet (rote Pfeile hinten raus), HEISS, Bitte nicht nachbauen
    if (t >= 6.4 && t < 9.4) { const a = W2(LAP, 0, -0.01, 0.0); const [x0, y0] = proj(a, w, h); const k = (t * 2.2) % 1; for (let i = -1; i <= 1; i++) arrow(g, x0 + i * 60, y0 + 20, x0 + i * 70 + i * 40 * k, y0 - 80 - 120 * k, '#ff5a3c', 12); txt(g, 'LÜFTER', x0, y0 - 260, 52); }
    if (t >= 9.2 && t < 11.3) { const k = eOut(seg(t, 9.2, 9.45)); g.save(); g.globalAlpha = k; txt(g, 'HEISS!', w / 2, 560, 120, '#ff3b30'); g.restore(); }
    if (t >= 6.0 && t < 12.6) txt(g, 'Bitte nicht nachbauen.', w / 2, 1430, 34, 'rgba(255,255,255,0.9)');
    if (st.therm && st.therm.a > 0) thermo(g, w - 160, 700, st.therm.k, st.therm.a);
    if (st.clock && st.clock.a > 0) { g.save(); g.globalAlpha = st.clock.a; clock(g, w / 2, 560, st.clock.h, 1); g.restore(); }
    // Stufe 2: Luft von unten (blaue Pfeile in die Schlitze)
    if (st.air > 0) { const v = W2(VENTS, 0, 0, 0); const n = V(0, -1, 0).applyQuaternion(LAP.quaternion); const [x1, y1] = proj(v, w, h), [x0, y0] = proj(v.clone().addScaledVector(n, 0.2), w, h); const k = (t * 2) % 1; g.save(); g.globalAlpha = st.air; for (let i = -1; i <= 1; i++) arrow(g, x0 + i * 90, y0, lerp(x0, x1, 0.3 + 0.6 * k) + i * 60, lerp(y0, y1, 0.3 + 0.6 * k), '#4fc3ff', 14); g.restore(); txt(g, 'LUFT REIN', w / 2, 560, 58); }
    if (t >= 25.9 && t < 29.0) { const k = eOut(seg(t, 26.7, 27.0)); g.save(); g.globalAlpha = k; txt(g, 'NUR SPIEGELUNG', w / 2, 560, 64, '#ffd21a'); g.restore(); }
    if (t >= 29.3 && t < 32.6) txt(g, 'MONITOR-SONNENBLENDE', w / 2, 560, 52, '#ffd21a');
    if (st.warm > 0) { const c = W2(BOX, 0, 0.36, 0.3); const [x0, y0] = proj(c.clone().add(V(0, 0.15, 0.2)), w, h), [x1, y1] = proj(c, w, h); const k = (t * 2) % 1; g.save(); g.globalAlpha = st.warm; for (let i = -1; i <= 1; i++) arrow(g, x0 + i * 120, y0 - 40, lerp(x0, x1, 0.3 + 0.6 * k) + i * 70, lerp(y0, y1, 0.3 + 0.6 * k), '#ff7a3c', 14); g.restore(); txt(g, 'WARME LUFT', w / 2, 560, 58); }
    if (t >= 41.6 && t < 42.9) { const k = eOut(seg(t, 41.6, 41.8)); g.save(); g.globalAlpha = k; txt(g, 'PLITSCH!', w / 2, 560, 100, '#4fc3ff'); g.restore(); }
    if (t >= 45.6 && t < 48.3) txt(g, 'SILIKAGEL', w / 2, 560, 70, '#ffd21a');
    if (t >= 57.6 && t < 59.9) { txt(g, 'STROM AN', w / 2, 560, 64, '#ffd21a'); if (t >= 58.7) { const c = PELT.position.clone(); const q = PELT.quaternion; const pc = c.clone().add(V(0, 0, -0.06).applyQuaternion(q)), ph = c.clone().add(V(0, 0, 0.06).applyQuaternion(q)); const [a1, b1] = proj(pc, w, h), [a2, b2] = proj(ph, w, h); txt(g, 'KALT', a1, b1 + 120, 58, '#4fc3ff'); txt(g, 'HEISS', a2, b2 - 120, 58, '#ff5a3c'); } }
    if (t >= 62.2 && t < 63.6) { const hp = W2(BOX, HOLE.x, HOLE.y + 0.02, -BD / 2 - 0.1); const [x0, y0] = proj(hp, w, h), [x1, y1] = proj(hp.clone().add(V(0, 0.05, -0.2)), w, h); const k = (t * 2) % 1; for (let i = -1; i <= 1; i++) arrow(g, x0 + i * 60, y0, lerp(x0, x1, 0.3 + 0.6 * k) + i * 60, lerp(y0, y1, 0.3 + 0.6 * k), '#ff5a3c', 12); txt(g, 'WÄRME RAUS', w / 2, 560, 56, '#ff7a3c'); }
    if (st.coldIn && t >= 64.6 && t < 67.3) { const c = W2(BOX, 0, 0.17, 0); const [x0, y0] = proj(c, w, h); txt(g, 'KALT', x0, y0 + 260, 64, '#4fc3ff'); }
  };
}

// ================================================================ PRO FRAME
window.frameCfg = t => {
  st.air = 0; st.warm = 0; st.coldIn = 0; st.pelOn = 0;
  apply(t);
  setXray(t >= 51.9 && t < 54.4 ? seg(t, 51.9, 52.3) * (1 - seg(t, 54.0, 54.3)) : t >= 64.7 && t < 67.3 ? seg(t, 64.7, 65.0) * (1 - seg(t, 67.0, 67.3)) : 0);
  glowAt(t);
  const cam = camAt(t);
  const pool = cam.pool;
  scene.background = pool ? skyTex : BG;
  const tg = V(...cam.t), cp = V(...cam.pos);
  key.intensity = pool ? 0 : 30; rim.intensity = pool ? 0 : 34; fill.intensity = pool ? 0 : 0.35; key.position.copy(tg).add(V(-1.2, 1.7, 1.5)); key.target.position.copy(tg); rim.position.copy(tg).add(V(1.4, 1.0, -1.3)); rim.target.position.copy(tg);
  hemi.intensity = pool ? 0 : 0.45; poolSun.intensity = pool ? 4.0 : 0; poolHemi.intensity = pool ? 0.55 : 0; scene.environmentIntensity = pool ? 0.3 : 0.32;
  poolSun.position.set(40.15 + 1.5, 3, 4.5); poolSun.target.position.set(40.15, 0, 0);
  // Sonne (Stufe 2/3) – schwebt links oben über der Box
  if (st.sun > 0 && !pool) { SUN.visible = true; const sp = V(-0.45, 1.0, 0.75).lerp(V(-0.15, 0.85, 0.6), eOut(st.sun)); SUN.position.copy(sp.clone().add(V(-0.5 * (1 - eOut(st.sun)), 0.4 * (1 - eOut(st.sun)), 0))); SUN.scale.setScalar(eOut(st.sun)); sunL.intensity = 18 * st.sun; sunL.position.copy(SUN.position); sunL.target.position.set(0, 0.45, -0.18); }
  else { sunL.intensity = 0; }
  const fd = cp.distanceTo(tg); bokeh.uniforms.focus.value = fd; bokeh.uniforms.aperture.value = pool ? 0.0006 : (fd < 0.7 ? 0.005 : 0.0025); bokeh.uniforms.maxblur.value = 0.01;
  if (pool) { const wt = POOL.userData.water; wt.offset.set(t * 0.01, t * 0.006); }
  if (window.CAMOVR) return { pos: window.CAMOVR.pos, t: window.CAMOVR.t, fov: 50, overlay: overlay(t, cam) };
  return { pos: cam.pos, t: cam.t, fov: cam.fov, overlay: overlay(t, cam) };
};
window.VIDEO_READY = true;
