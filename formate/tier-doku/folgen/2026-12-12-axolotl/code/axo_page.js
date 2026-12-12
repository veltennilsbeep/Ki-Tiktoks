import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildWorld, poseAxo, TANK, CAB, FY, TB, WTOP, GYT, DESK, ROOM } from './axolotl.js';
import { makeStage, makeCarton, makeGecko, poseGecko, makeRat, poseRat, stageCam, STAGE_Y } from './poll3d.js';
import { stateAt, DURATION, SHOTS, focusPos, END_T, POLL_T, toNew, headPos, sandH } from './axo_timeline.js';

const P = new URLSearchParams(location.search);
// render_hq.mjs übergibt ?w=&h= (1620x2880 = 1,5x), Vorschau/Standbilder ?ss=
const QW = parseInt(P.get('w') || '0'), QH = parseInt(P.get('h') || '0');
const SS = QW ? QW / OUT_W : parseFloat(P.get('ss') || '1');
const E = createEngine({ ss: SS, linePx: 5 });
const { scene, camera } = E;
camera.far = 900; camera.near = 0.01;
const O = buildWorld(scene);
// Abfrage-Bühne (Nils 13.12.): links Leopardgecko schaut aus dem Karton, rechts Ratte bewegt den Kopf
const PL = makeStage(scene, '#ff9f43', '#7f9be6');
PL.carton = makeCarton(PL.root, [-0.13, 0.001, 0.12]); PL.carton.scale.setScalar(1.0);
PL.gWrap = new THREE.Group(); PL.carton.add(PL.gWrap); PL.gecko = makeGecko(); PL.gWrap.add(PL.gecko);
PL.rWrap = new THREE.Group(); PL.rWrap.position.set(0.125, 0.001, 0.1); PL.rWrap.rotation.y = -0.35; PL.root.add(PL.rWrap); PL.rat = makeRat(); PL.rWrap.add(PL.rat);
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const LDIR = new THREE.Vector3(30, 52, -18).normalize(), LU = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), LDIR).normalize(), LV = new THREE.Vector3().crossVectors(LDIR, LU).normalize();
const SKY = new THREE.Color('#bfe0f0'), SKYHOT = new THREE.Color('#cfe6f2');
scene.background = SKY.clone();

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], sub: '', time: 0 }; }
const sy = (m, k) => { m.visible = k > 0.02; m.scale.y = Math.max(0.001, smooth(k)); };
const T = TANK, tx = (T.x0 + T.x1) / 2, tz = (T.z0 + T.z1) / 2;
const inTank = p => p[0] > T.x0 && p[0] < T.x1 && p[2] > T.z0 && p[2] < T.z1 && p[1] > T.y && p[1] < T.y + T.h + 0.05;
const BOXP = [DESK.x - 0.2, FY + DESK.h, DESK.z - 0.05];
const PEB0 = [[0.06, 0.03], [0.09, -0.04], [0.12, 0.0], [0.07, -0.07], [0.1, 0.06], [0.13, -0.03]];   // relativ zur Box-Mitte (x, z)

export function apply(s) {
  const tf = s.tf, cp = s.cam.pos, a = s.a;
  // Einzug
  O.tbox.visible = !!s.tbox; O.tboxLid.visible = s.tboxLid < 0.98; O.tboxLid.position.set(-0.7 * smooth(s.tboxLid), 0.184 + 0.6 * smooth(s.tboxLid), -0.3 * smooth(s.tboxLid)); O.tboxLid.rotation.z = 0.9 * smooth(s.tboxLid);
  O.kies.visible = s.kies > 0.02; O.kies.scale.setScalar(pop(s.kies));
  const hp = headPos(a);
  O.pebbles.forEach((m, k) => { m.visible = !!s.peb && s.pebIn[k] < 0.97; const [px, pz] = PEB0[k]; const p0 = [BOXP[0] + px, FY + DESK.h + 0.022 + 0.008, BOXP[2] + pz]; const u = smooth(s.pebIn[k]);
    m.position.set(lerp(p0[0], hp[0], u), lerp(p0[1], hp[1] - 0.008, u) + Math.sin(u * Math.PI) * 0.01, lerp(p0[2], hp[2], u)); m.scale.setScalar(1 - 0.5 * u); });
  // Unterschrank
  O.cBase.visible = s.cBase > 0.02; O.cBase.scale.set(pop(s.cBase), 1, pop(s.cBase));
  O.cSides.forEach((m, k) => sy(m, s.cSides[k])); sy(O.cMid, s.cMid); sy(O.cBack, s.cBack); sy(O.cShelf, s.cShelf);
  O.cTop.visible = s.cTop > 0.02; O.cTop.userData.y0 ??= O.cTop.position.y; O.cTop.position.y = O.cTop.userData.y0 + (1 - smooth(s.cTop)) * 0.3;
  O.cDoors.forEach(g => { g.visible = s.cDoors > 0.02; g.scale.y = Math.max(0.001, smooth(s.cDoors)); g.rotation.y = g.userData.s * -1.9 * smooth(clamp01(s.cOpen)); });
  // Becken
  O.tBase.visible = s.tBase > 0.02; O.tBase.scale.set(pop(s.tBase), 1, pop(s.tBase)); O.tFloor.visible = O.tBase.visible; O.tFloor.scale.copy(O.tBase.scale);
  O.tEdges.forEach((m, k) => sy(m, s.tEdges[k]));
  const camIn = inTank(cp);
  O.tShine.forEach((g, k) => { const e = s.tEdges[Math.min(3, k + 1)]; g.visible = !camIn && e > 0.5 && (s.cam.dist || 1) > 0.5; g.scale.y = Math.max(0.001, smooth(e)); });
  O.tTopRim.forEach(m => { m.visible = s.tTop > 0.02; m.scale.x = m.scale.z = Math.max(0.001, smooth(s.tTop)); });
  const lvl = s.water * 0.4;
  O.water.visible = lvl > 0.004 && !camIn; O.water.scale.y = Math.max(0.001, lvl);
  O.surf.visible = lvl > 0.01; O.surf.position.y = TB + lvl + 0.001;
  O.hose.visible = s.hose > 0.02; O.hose.scale.y = Math.max(0.001, smooth(s.hose)); O.pour.visible = !!s.pour; O.pour.scale.y = Math.max(0.01, T.y + T.h + 0.25 - (TB + lvl));
  O.sand.visible = s.sand > 0.01; O.sand.scale.y = Math.max(0.001, sandH(s.time));
  O.sandPour.visible = !!s.sandPour; O.sandPour.scale.y = Math.max(0.01, T.y + T.h + 0.2 - (TB + sandH(s.time)));
  // Kühlung
  O.fans.forEach((g, k) => { g.visible = s.fans[k] > 0.02; g.scale.setScalar(pop(s.fans[k])); g.userData.rot.rotation.z = s.fanSpin ? tf * 9 + k : 0; });
  O.chiller.visible = s.chiller > 0.02; O.chiller.position.z = CAB.z0 + 0.2 + (1 - smooth(s.chiller)) * 0.55;
  O.chHoses.forEach((g, k) => { g.visible = s.chHoses[k] > 0.02; g.scale.y = Math.max(0.001, smooth(s.chHoses[k]) * (T.y + T.h + 0.03 - (FY + 0.31))); g.userData.top.visible = s.chHoses[k] > 0.98; });
  // Schatten
  O.beamM.opacity = 0.32 * s.beam; O.beam.visible = s.beam > 0.01;
  O.stones.forEach((m, k) => { const u = s.stones[k]; m.visible = u > 0.03; const [sx, sy2, sz] = m.userData.s, c = pop(u); m.scale.set(sx * c, sy2 * c, sz * c); });
  O.tube.visible = s.tube > 0.02; O.tube.scale.setScalar(pop(s.tube));
  O.plants.forEach((g, k) => { g.visible = s.plants[k] > 0.03 && lvl > 0.3; g.scale.setScalar(pop(s.plants[k])); g.position.y = TB + lvl + 0.002; g.rotation.y = Math.sin(tf * 0.4 + k) * 0.3; });
  // Strömung + Schwammfilter
  O.strong.visible = s.strong > 0.02; O.strong.scale.setScalar(pop(s.strong));
  O.jet.forEach((m, k) => { m.visible = s.jet > 0.1; const u = (tf * 1.6 + k / O.jet.length) % 1; m.position.set(T.x1 - 0.1 - u * 0.85, WTOP - 0.1 - Math.sin(u * 3 + k) * 0.03 - (k % 3) * 0.04, T.z0 + 0.1 + (k % 4) * 0.06 + u * 0.05); m.scale.setScalar(0.8 + (k % 3) * 0.4); });
  O.sponge.visible = s.sponge > 0.02; O.sponge.scale.set(pop(s.sponge), 1, pop(s.sponge)); O.sponge.position.y = TB + sandH(s.time);
  O.spongeBody.scale.y = Math.max(0.001, 0.15 * smooth(s.spongeBody)); O.spongePipe.scale.y = Math.max(0.001, (WTOP - 0.04 - (TB + 0.03 + 0.165)) * smooth(s.spongePipe));
  O.airline.visible = s.airline > 0.02; O.airline.scale.y = Math.max(0.001, smooth(s.airline));
  O.bubbles.forEach((m, k) => { m.visible = !!s.bubbles; const u = (tf * 0.35 + k / O.bubbles.length) % 1; m.position.set(T.x1 - 0.08 - 0.022 + Math.sin(u * 9 + k) * 0.004, GYT + 0.19 + u * (WTOP - GYT - 0.2), T.z0 + 0.09); });
  // Futter
  O.fWorm.visible = !!s.fWorm; if (s.fWorm) { const fx = Math.sin(a.rot), fz = Math.cos(a.rot); O.fWorm.position.set(a.x + fx * 0.06, a.y + 0.012, a.z + fz * 0.06); O.fWorm.rotation.y = a.rot + Math.PI / 2; O.fWorm.children.forEach((c, k) => { c.position.z = Math.sin(tf * 9 + k * 0.8) * 0.005; }); }
  O.dish.visible = s.dish > 0.02; O.dish.scale.setScalar(pop(s.dish)); O.dish.position.y = TB + sandH(s.time) + 0.001;
  O.dWorms.forEach((g, k) => { g.visible = s.dWorms > 0.1; g.children.forEach((c, j) => { c.position.z = Math.sin(tf * 6 + j + k * 2) * 0.003; }); });
  O.tweezer.visible = s.tweezer > 0.01; if (O.tweezer.visible) { const fx = Math.sin(a.rot), fz = Math.cos(a.rot); O.tweezer.position.set(a.x + fx * 0.05, a.y + 0.02 + (1 - smooth(s.tweezer)) * 0.45, a.z + fz * 0.05); O.tWorm.visible = !!s.tWorm; O.tWorm.children.forEach((c, k) => { c.position.x = Math.sin(tf * 8 + k) * 0.003 * k / 6; }); }
  // Axolotl
  poseAxo(O.axo, a);
  // Abfrage-Bühne
  PL.root.visible = !!s.poll;
  if (s.poll) { const T0 = s.pollT, rise = easeOutBack(clamp01((T0 - 0.15) / 0.5)), pa = s.pollA || 0, pb = s.pollB || 0;
    PL.tex.forEach((x, i) => { x.offset.set(tf * 0.04, tf * 0.03); });
    PL.carton.userData.flaps.forEach((f, k) => { f.rotation.x = -(1.9 + 0.08 * Math.sin(tf * 2 + k)) * clamp01(T0 / 0.25); });
    PL.gWrap.position.set(0, 0.02 + 0.165 * rise, 0.02); PL.gWrap.rotation.set(-1.38, 0, 0); PL.gWrap.scale.setScalar(1.6 * (1 + 0.1 * pa));
    poseGecko(PL.gecko, { tf, headX: 1.25, headY: Math.sin(tf * 1.3) * 0.28 * clamp01(T0 - 0.8), headZ: Math.sin(tf * 0.9) * 0.08, blink: Math.max(0, Math.sin(tf * 1.7 + 1)) > 0.985 ? 1 : 0, armUp: 0.9 * rise });
    PL.rWrap.scale.setScalar(1.5 * (1 + 0.1 * pb));
    poseRat(PL.rat, { tf, headY: Math.sin(tf * 1.6) * 0.55, headX: Math.sin(tf * 2.3) * 0.08, headZ: Math.sin(tf * 1.1) * 0.1, rear: pb > 0.05 ? smooth(pb) : 0.25 * Math.max(0, Math.sin(tf * 0.8)) });
  }
  // Thermometer
  O.thermBar.scale.y = 0.06 + (s.temp - 10) / 20 * 0.3;
  // Licht: Sonne folgt dem Ziel (Schattenkarte)
  const ct = s.cam.target, cd = s.cam.dist || 1;
  const half = [0.3, 0.6, 1, 1.6, 3, 4.5, 6, 9, 13, 20, 30, 45, 70].find(h => h >= cd * 1.1) || 70;
  { const texel = 2 * half / 2048, d = LDIR, aa = LU, b = LV;
    const pu = Math.round((ct[0] * aa.x + ct[1] * aa.y + ct[2] * aa.z) / texel) * texel, pv = Math.round((ct[0] * b.x + ct[1] * b.y + ct[2] * b.z) / texel) * texel;
    const pd = ct[0] * d.x + ct[1] * d.y + ct[2] * d.z;
    const c = new THREE.Vector3().addScaledVector(aa, pu).addScaledVector(b, pv).addScaledVector(d, pd);
    O.sun.position.copy(c).addScaledVector(d, 120); O.sun.target.position.copy(c); }
  Object.assign(O.sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 40, far: 220 }); O.sun.shadow.camera.updateProjectionMatrix();
  const inside = cp[0] > -2.9 && cp[0] < 2.9 && cp[2] > -3.25 && cp[2] < 3.25 && cp[1] > FY - 0.5 && cp[1] < FY + 3.0;
  O.sun.intensity = inside ? 0.0 : 0.42 * Math.PI; O.amb.intensity = (inside ? 0.86 : 0.62) * Math.PI;
  O.shell.visible = !inside;
  const under = camIn && cp[1] < TB + lvl - 0.003 && lvl > 0.05;
  const G = E.post.uniforms.grade.value, GA = E.post.uniforms.gradeAdd.value;
  if (under) { G.set(0.9, 1.0, 1.04); GA.set(0.0, 0.025, 0.045); }                       // unter Wasser: leicht türkis, Farben bleiben kräftig
  else if (s.hot) { G.set(1.05, 1.0, 0.93); GA.set(0.03, 0.012, -0.012); }                // Sommerhitze unterm Dach: warm
  else { G.set(1.01, 1.0, 0.98); GA.set(0.008, 0.004, -0.002); }
  if (s.beam > 0) { GA.x += 0.03 * s.beam; GA.y += 0.03 * s.beam; GA.z += 0.01 * s.beam; }
  scene.background.copy(s.hot ? SKYHOT : SKY);
  camera.position.set(...cp); camera.fov = s.cam.fov;
  camera.near = cd < 0.6 ? 0.004 : cd < 3 ? 0.02 : cd > 12 ? 0.5 : 0.1; camera.far = cd > 12 ? 900 : 500; camera.updateProjectionMatrix(); camera.lookAt(...s.cam.target);
}
function PI_(x) { return clamp01(x) * Math.PI; }

// ---------- 2D overlay ----------
function project(v) { const p = new THREE.Vector3(...v).project(camera); return [(p.x * 0.5 + 0.5) * OUT_W, (1 - (p.y * 0.5 + 0.5)) * OUT_H, p.z]; }
function outlined(g, text, x, y, size, fill, stroke, weight = 800) {
  g.font = `${weight} ${size}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = size * 0.22; g.strokeStyle = stroke; g.strokeText(text, x, y);
  g.fillStyle = fill; g.fillText(text, x, y);
}
function plusButton(g, x, y, k, t) {
  const r = 62 * easeOutBack(k) * (1 + 0.05 * Math.sin(t * 6)); if (r <= 0) return;
  g.save(); g.fillStyle = '#fe2c55'; g.strokeStyle = '#1a1a21'; g.lineWidth = 12;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = r * 0.2;
  g.beginPath(); g.moveTo(x - r * 0.45, y); g.lineTo(x + r * 0.45, y); g.moveTo(x, y - r * 0.45); g.lineTo(x, y + r * 0.45); g.stroke(); g.restore();
}
const INK = '#1a1a21';
function blob(g, x, y, rx, ry, fill, rot = 0, lw = 9) { g.save(); g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); }
// Leopardgecko (eigene, einfache Zeichnung): gelb mit Punkten, dicker Schwanz, große Augen – schaut nach rechts zur Mitte
function drawGecko(g, x, y, s, tf) {
  g.save(); g.translate(x, y); g.scale(-s, s); const w = Math.sin(tf * 2.4) * 0.05;
  g.save(); g.rotate(w); blob(g, 150, 50, 110, 46, '#f7d264', -0.15); for (const [sx, sy] of [[120, 40], [170, 55], [215, 62]]) blob(g, sx, sy, 10, 9, '#3a3330', 0, 4); g.restore();
  for (const [lx, ly] of [[-90, 92], [-20, 100], [60, 98], [110, 92]]) blob(g, lx, ly, 22, 32, '#f2c14e', -0.3);
  blob(g, 10, 40, 125, 62, '#f7d264');
  for (const [sx, sy] of [[-40, 20], [0, 45], [40, 15], [70, 45], [-70, 50], [20, 5]]) blob(g, sx, sy, 11, 10, '#3a3330', 0, 4);
  blob(g, -130, -5, 88, 70, '#f7d264');
  for (const ex of [-170, -100]) { blob(g, ex, -25, 24, 26, '#2f2a28', 0, 5); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex - 6, -33, 7, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(-135, 10, 42, 0.3, Math.PI - 0.3); g.stroke();
  for (const [sx, sy] of [[-120, -55], [-150, -48]]) blob(g, sx, sy, 8, 7, '#3a3330', 0, 3);
  g.restore();
}
// Ratte (eigene, einfache Zeichnung): grau-weiß, große runde Ohren, rosa Nase, langer Schwanz – schaut nach links zur Mitte
function drawRat(g, x, y, s, tf) {
  g.save(); g.translate(x, y); g.scale(s, s); const w = Math.sin(tf * 2.0) * 0.08;
  // Schwanz
  g.save(); g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 22; g.beginPath(); g.moveTo(120, 60); g.quadraticCurveTo(220, 40 + w * 200, 250, -40 + w * 150); g.stroke();
  g.strokeStyle = '#f5b3c0'; g.lineWidth = 12; g.stroke(); g.restore();
  for (const [lx, ly] of [[-70, 98], [-10, 104], [60, 100], [100, 94]]) blob(g, lx, ly, 20, 26, '#f5b3c0', 0.2, 7);
  blob(g, 20, 40, 125, 72, '#c9ccd6');                       // Körper
  blob(g, 10, 62, 90, 42, '#f2f3f6', 0, 0.01);                // Bauch
  blob(g, -105, -20, 40, 44, '#c9ccd6'); blob(g, -105, -20, 24, 28, '#f5b3c0', 0, 4);   // Ohr hinten
  blob(g, -120, 15, 82, 62, '#c9ccd6', -0.25);              // Kopf
  blob(g, -60, -40, 44, 48, '#c9ccd6'); blob(g, -60, -40, 27, 31, '#f5b3c0', 0, 4);    // Ohr vorne
  blob(g, -192, 32, 13, 11, '#ff7fa6', 0, 5);                // Nase
  blob(g, -130, -2, 15, 17, INK, 0, 4); g.fillStyle = '#fff'; g.beginPath(); g.arc(-135, -8, 5, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 4; for (const dy of [-8, 4, 16]) { g.beginPath(); g.moveTo(-185, 36); g.lineTo(-250, 36 + dy * 1.6); g.stroke(); }
  g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(-168, 46, 16, 0.4, Math.PI - 0.6); g.stroke();
  g.restore();
}
function drawPoll(g, s) {
  const tf = s.tf, Tq = s.pollT, pa = s.pollA, pb = s.pollB, W2 = OUT_W / 2, INK2 = INK;
  const q = clamp01((Tq - 0.05) / 0.3), qs = 0.84 + 0.16 * easeOutBack(q);
  g.save(); g.globalAlpha = q; outlined(g, 'Welches Tier', W2, 215, 100 * qs, '#ffffff', INK2); outlined(g, 'als nächstes?', W2, 335, 100 * qs, '#ffc531', INK2); g.restore();
  const n = clamp01((Tq - 0.3) / 0.3), ns = 0.84 + 0.16 * easeOutBack(n);
  g.save(); g.globalAlpha = n;
  outlined(g, 'LEOPARD-', W2 * 0.5, 560, 70 * ns * (1 + 0.1 * pa), '#ffffff', INK2); outlined(g, 'GECKO', W2 * 0.5, 640, 70 * ns * (1 + 0.1 * pa), '#ffffff', INK2);
  outlined(g, 'RATTE', W2 * 1.5, 600, 84 * ns * (1 + 0.1 * pb), '#ffffff', INK2); g.restore();
  const o = clamp01((Tq - 0.6) / 0.3); if (o > 0) { g.save(); g.globalAlpha = o; g.fillStyle = '#ffffff'; g.strokeStyle = INK2; g.lineWidth = 12; g.beginPath(); g.arc(W2, 600, 66 * easeOutBack(o), 0, 7); g.fill(); g.stroke(); outlined(g, 'oder', W2, 600, 48, INK2, '#ffffff'); g.restore(); }
  if (s.pollC > 0) { const c = easeOutBack(s.pollC), x = W2, y = 1620; g.save(); g.translate(x, y); g.scale(c, c);
    g.fillStyle = '#ffffff'; g.strokeStyle = INK2; g.lineWidth = 12; g.beginPath(); g.roundRect(-380, -80, 760, 160, 50); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-60, 78); g.lineTo(-110, 150); g.lineTo(10, 78); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(-58, 66, 66, 14);
    g.font = '800 64px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK2; g.fillText('Schreib es mir!', 0, 2); g.restore(); }
}
function redX(g, p, k, r0 = 140) { if (p[2] >= 1) return; const r = r0 * easeOutBack(k);
  g.save(); g.lineCap = 'round'; for (const [w, c] of [[44, INK], [26, '#ff4b4b']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0] - r, p[1] - r); g.lineTo(p[0] + r, p[1] + r); g.moveTo(p[0] + r, p[1] - r); g.lineTo(p[0] - r, p[1] + r); g.stroke(); } g.restore(); }
export function drawOverlay(g, s) {
  const tf = s.tf;
  if (s.poll) drawPoll(g, s);
  if (s.noKies > 0) redX(g, project([DESK.x + 0.25, FY + DESK.h + 0.14, DESK.z - 0.12]), s.noKies, 120);
  if (s.thermLab > 0) { const p = project([0.85, FY + 1.25, ROOM.z0 + 0.03]); if (p[2] < 1) { g.globalAlpha = s.thermLab; outlined(g, Math.round(s.temp) + ' °C', p[0] + 170, p[1] - 40, 84, s.temp > 22 ? '#ff6b5e' : '#7fd0ff', INK); g.globalAlpha = 1; } }
  if (s.title > 0) {
    const u = s.titleK ?? 1, k = 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u);
    g.save(); g.globalAlpha = s.title; g.translate(OUT_W / 2, 380); g.scale(k, k); g.translate(-OUT_W / 2, -380);
    outlined(g, 'Dein Axolotl braucht', OUT_W / 2, 250, 66, '#ffffff', INK);
    outlined(g, 'KEINEN', OUT_W / 2, 385, 160, '#ff4b4b', INK);
    outlined(g, 'Kies', OUT_W / 2, 535, 120, '#ffc531', INK);
    g.restore(); g.globalAlpha = 1;
  }
  s.labels.forEach(L => {
    const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc2 = L.scale ?? 1;
    outlined(g, L.text, x, y, 64 * sc2, L.color || '#ffc531', INK);
    if (L.sub) outlined(g, L.sub, x, y + 64 * sc2, 42 * sc2, L.color || '#ffc531', INK, 700);
    g.globalAlpha = 1;
  });
  if (s.endCard > 0) {
    g.globalAlpha = s.endCard; const k = 0.9 + 0.1 * s.endCard;
    [['Folg mir', '#ffffff'], ['für mehr', '#ffffff'], ['glitschige Bewohner', '#ffc531']].forEach(([txt, cc], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.11 + i * 112 * k, (i === 2 ? 80 : 100) * k, cc, INK));
    g.globalAlpha = 1;
    plusButton(g, OUT_W / 2, OUT_H * 0.11 + 3 * 112 + 30, clamp01((s.tf - toNew(END_T) - 0.28) / 0.45), s.tf);
  }
  if (s.sub) {   // Untertitel: subtiles Aufploppen (Nils 09.12.)
    const u = s.subU, sc3 = 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u), rot = 1.0 * Math.exp(-11 * u) * Math.sin(19 * u) * Math.PI / 180;
    g.save(); g.globalAlpha = Math.min(1, u / 0.07); g.translate(OUT_W / 2, OUT_H * 0.7); g.rotate(rot); g.scale(sc3, sc3);
    outlined(g, s.sub, 0, 0, 72, '#ffffff', INK); g.restore(); g.globalAlpha = 1;
  }
}

// Ausgabe-Canvas: bei ?w=&h= in voller Render-Größe (render_hq.mjs liest das erste <canvas> im Dokument)
const OW = QW || OUT_W, OH = QH || OUT_H, OS = OW / OUT_W;
const out = document.createElement('canvas'); out.width = OW; out.height = OH; document.body.appendChild(out);
const og = out.getContext('2d'); og.imageSmoothingEnabled = true; og.imageSmoothingQuality = 'high';
export function compose(s, frame = 0) {
  apply(s); E.render(frame);
  og.setTransform(1, 0, 0, 1, 0, 0); og.drawImage(E.renderer.domElement, 0, 0, OW, OH);
  og.setTransform(OS, 0, 0, OS, 0, 0); drawOverlay(og, s); og.setTransform(1, 0, 0, 1, 0, 0);
}
export function renderState(s, frame = 0, type = 'image/png', q) { compose(s, frame); return out.toDataURL(type, q); }
const words = await (await fetch('words.json')).json();
const words2 = await (await fetch('words_cut.json')).json();
const KN = []; words.forEach((w, i) => { KN.push([words2[i][1], w[1]], [words2[i][2], w[2]]); });
KN.sort((a, b) => a[0] - b[0]);
const TAIL = DURATION - words[words.length - 1][2];
const NEW_DURATION = Math.round((words2[words2.length - 1][2] + TAIL) * 1000) / 1000;
export function toOld(t) {
  if (t <= KN[0][0]) return t * KN[0][1] / Math.max(1e-6, KN[0][0]);
  const last = KN[KN.length - 1]; if (t >= last[0]) return last[1] + (t - last[0]);
  let lo = 0, hi = KN.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (KN[m][0] <= t) lo = m; else hi = m; }
  const [a0, b0] = KN[lo], [a1, b1] = KN[hi]; return a1 > a0 ? b0 + (b1 - b0) * (t - a0) / (a1 - a0) : b0;
}
export function frameAt(t, frame, type = 'image/jpeg', q = 0.92) { return renderState(stateAt(toOld(t), baseState(), words), frame, type, q); }
function oldAt(t) { return renderState(stateAt(t, baseState(), words), 0, 'image/jpeg', 0.9); }
window.TD = { baseState, renderState, apply, O, E, frameAt, oldAt, DURATION: NEW_DURATION, OLD_DURATION: DURATION, toOld, stateAt, words, SHOTS, focusPos };
window.NFRAMES = Math.round(NEW_DURATION * 30);
window.renderFrame = n => compose(stateAt(toOld(Math.min(n, window.NFRAMES - 1) / 30), baseState(), words), n);
await document.fonts.load('800 80px Poppins'); await document.fonts.load('700 80px Poppins');
window.__ready = true; window.ready = true;
