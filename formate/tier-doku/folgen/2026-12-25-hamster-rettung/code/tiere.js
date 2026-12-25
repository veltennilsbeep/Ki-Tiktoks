// Tiere aus früheren Folgen (Axolotl, Rennmaus, Bartagame) für das Tierheim-Zimmer
import * as THREE from 'three';
import { mat, add as add0, group, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;
export const furTex = (base, dark, light, seed = 7) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  for (let i = 0; i < 1200; i++) { g.fillStyle = r() < 0.5 ? dark : light; const x = r() * w, y = r() * h; g.fillRect(x, y, 2, 5 + r() * 4); } });
export const scaleTex = (base, dark, light, seed = 7) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++) { const cx = x * 12 + (y % 2) * 6, cy = y * 12; g.fillStyle = r() < 0.18 ? dark : r() < 0.4 ? light : base; g.beginPath(); g.ellipse(cx, cy, 5, 4.2, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(80,45,15,0.35)'; g.lineWidth = 1; g.stroke(); } });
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

export function makeGerbilHQ(kind = 'a') {
  const Gp = { group: 'ger' + kind };
  const A = kind === 'a';
  const ft = furTex(A ? '#c08a4e' : '#ead2a6', A ? '#9a6a38' : '#d6b888', A ? '#d8a868' : '#f6e6c6', A ? 7 : 11);
  const fur = new THREE.MeshLambertMaterial({ color: '#ffffff', map: ft });
  const belly = mat(A ? '#fbf6ee' : '#fffbf4'), earM = mat(A ? '#b07a48' : '#dcbc90'), earIn = mat('#f2c4b4'), pink = mat('#f2c2b6'), eyeM = mat('#14111a'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), teeth = mat('#f2c06a');
  const root = new THREE.Group();
  const body = group(root, [0, 0.036, 0]);
  add(body, new THREE.SphereGeometry(1, 28, 18), fur, [0, 0, -0.008], 0, [0.031, 0.031, 0.052], Gp);
  add(body, new THREE.SphereGeometry(1, 18, 12), belly, [0, -0.011, 0.004], 0, [0.025, 0.022, 0.042], Gp);
  const neck = group(body, [0, 0.016, 0.036]); const head = group(neck, [0, 0, 0]);
  add(head, new THREE.SphereGeometry(1, 22, 16), fur, [0, 0.004, 0.014], 0, [0.022, 0.021, 0.025], Gp);
  add(head, new THREE.SphereGeometry(1, 16, 12), fur, [0, -0.002, 0.03], 0, [0.0125, 0.012, 0.016], Gp);           // kurze Schnauze
  add(head, new THREE.SphereGeometry(1, 12, 10), belly, [0, -0.009, 0.03], 0, [0.01, 0.006, 0.013], Gp);
  const nose = add(head, new THREE.SphereGeometry(0.0034, 12, 10), mat('#e89c9c'), [0, 0.0005, 0.0455], 0, 1, Gp);
  const jaw = group(head, [0, -0.009, 0.041]);
  for (const sx of [-1, 1]) add(jaw, boxB(0.0018, 0.005, 0.0015), teeth, [sx * 0.001, -0.0045, 0.001], 0, 1, { group: 'gerT', cast: false, noPass: true });
  // große dunkle Augen mit Glanz + heller Augenring, Lider zum Blinzeln/Schlafen
  const ring = mat(A ? '#f4e2c6' : '#fff4e2');
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.0155, 0.009, 0.022]);
    add(e, new THREE.SphereGeometry(0.0068, 16, 12), eyeM, [0, 0, 0], 0, 1, Gp);
    add(e, new THREE.SphereGeometry(0.0022, 8, 6), white, [sx * 0.0016, 0.0028, 0.0046], 0, 1, { ...Gp, cast: false });
    add(e, new THREE.SphereGeometry(0.001, 6, 5), white, [-sx * 0.0016, -0.0022, 0.0055], 0, 1, { ...Gp, cast: false });
    add(e, new THREE.TorusGeometry(0.0072, 0.0011, 6, 18), ring, [0, 0, 0.0008], [0, sx * 0.9, 0], 1, { group: 'gerER', cast: false, noPass: true });
    const lid = add(e, new THREE.SphereGeometry(0.0073, 14, 10, 0, PI * 2, 0, PI / 2), fur, [0, 0, 0], 0, 1, Gp); lid.visible = false; return { e, lid }; });
  const ears = [-1, 1].map(sx => { const e = group(head, [sx * 0.0155, 0.021, 0.004], [0, 0, -sx * 0.5]);
    add(e, new THREE.SphereGeometry(1, 16, 12), earM, [0, 0.0075, 0], 0, [0.0088, 0.0095, 0.003], Gp); add(e, new THREE.SphereGeometry(1, 14, 10), earIn, [0, 0.0075, 0.0017], 0, [0.0058, 0.0065, 0.0018], Gp); return e; });
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const wg = new THREE.CylinderGeometry(0.00055, 0.00055, 0.03, 4); wg.rotateZ(PI / 2); wg.translate(sx * 0.016, 0, 0);
    add(head, wg, mat('#4a3a30'), [sx * 0.006, -0.002 + k * 0.003, 0.04], [0, sx * -0.25, (k - 1) * 0.18 * sx], 1, { group: 'gerW', cast: false, noPass: true }); }
  const fronts = [-1, 1].map(sx => { const pw = group(body, [sx * 0.014, -0.014, 0.034]);
    add(pw, new THREE.SphereGeometry(1, 10, 8), belly, [0, -0.006, 0], 0, [0.0055, 0.012, 0.0055], Gp);
    const hand = group(pw, [0, -0.017, 0.002]); add(hand, new THREE.SphereGeometry(1, 8, 6), pink, [0, 0, 0.002], 0, [0.004, 0.002, 0.005], Gp);
    pw.userData = { sx, hand }; return pw; });
  const hinds = [-1, 1].map(sx => { const lg = group(body, [sx * 0.022, -0.008, -0.03]);
    add(lg, new THREE.SphereGeometry(1, 12, 10), fur, [0, -0.004, 0], 0, [0.013, 0.018, 0.022], Gp);
    const foot = group(lg, [0, -0.026, 0.006]); add(foot, new THREE.SphereGeometry(1, 10, 8), belly, [0, 0.002, 0.012], 0, [0.0055, 0.003, 0.018], Gp);
    lg.userData = { sx, foot }; return lg; });
  // langer, behaarter Schwanz mit dunkler Quaste
  const tail = []; let tp = group(body, [0, -0.012, -0.056]); const tailM = mat(A ? '#a8743e' : '#d6b888');
  for (let i = 0; i < 10; i++) { const r = 0.0042 * (1 - i / 18); const s = group(tp, [0, 0, i ? -0.0105 : 0]); const cg = new THREE.CylinderGeometry(r * 0.94, r, 0.012, 8); cg.rotateX(PI / 2); cg.translate(0, 0, -0.005);
    add(s, cg, tailM, [0, 0, 0], 0, 1, Gp); if (i === 9) add(s, new THREE.SphereGeometry(1, 12, 8), mat(A ? '#3a2a1c' : '#8a6a4a'), [0, 0, -0.012], 0, [0.0055, 0.0055, 0.015], Gp); tail.push(s); tp = s; }
  root.userData = { body, neck, head, nose, jaw, eyes, ears, fronts, hinds, tail };
  return root;
}
// p: { x, y, z, rot, show, tf, walk, rear, dig, sniff, look, lookUp, chew, sad, sleep, curl, groom, roll, headX, pitch, seed }

export function poseGerbil(S, p) {
  const u = S.userData, tf = p.tf || 0;
  S.visible = p.show !== 0; if (!S.visible) return;
  S.position.set(p.x, p.y || 0, p.z); S.rotation.set(0, p.rot || 0, 0);
  S.rotateX(-(p.pitch || 0));
  const walk = p.walk || 0, rear = p.rear || 0, dig = p.dig || 0, curl = p.curl || 0, roll = p.roll || 0;
  const gait = tf * 12, hop = Math.abs(Math.sin(gait)) * walk * 0.009;
  // Wälzen im Sand: Körper rollt auf die Seite und zurück
  const rl = roll * Math.sin(tf * 6.5) * 1.25;
  S.rotateZ(rl);
  u.body.position.y = 0.036 + rear * 0.03 + hop - (p.sad || 0) * 0.003 - curl * 0.01 + Math.abs(rl) * 0.008;
  u.body.rotation.set(-rear * 0.95 + dig * 0.28 + Math.sin(gait) * 0.07 * walk, curl * 0.5, 0);
  const breath = 1 + 0.03 * Math.sin(tf * (p.sleep ? 2.2 : 5));
  u.body.scale.set(breath, breath, 1 - curl * 0.14);
  u.neck.rotation.set((p.headX || 0) + rear * 0.85 - dig * 0.35 - (p.lookUp || 0) + (p.sad || 0) * 0.4 + (p.chew || 0) * 0.1 + curl * 0.6 + (p.groom || 0) * 0.5, (p.look || 0) + Math.sin(tf * 1.4 + (p.seed || 0)) * 0.1 * (1 - walk) + curl * 0.6, p.headZ || 0);
  u.nose.scale.setScalar(1 + 0.25 * Math.max(0, Math.sin(tf * 22 + (p.seed || 0))) * (p.sniff ?? 1) * (1 - (p.sleep || 0)));
  u.jaw.position.y = -0.009 - (p.chew || 0) * Math.max(0, Math.sin(tf * 18)) * 0.0025;
  u.ears.forEach((e, k) => { e.rotation.x = Math.max(0, Math.sin(tf * 3.1 + k * 1.3 + (p.seed || 0))) ** 8 * 0.45 + (p.sad || 0) * 0.6; e.rotation.z = -(k ? 1 : -1) * (0.5 + (p.sad || 0) * 0.4 + curl * 0.3); });
  u.fronts.forEach(pw => { const { sx } = pw.userData;
    const sw = Math.sin(gait + (sx > 0 ? 0 : PI)) * walk * 0.7 + dig * Math.sin(tf * 24 + (sx > 0 ? 0 : PI)) * 1.0 + (p.groom || 0) * (1.0 + Math.sin(tf * 14 + sx) * 0.35);
    pw.rotation.set(-sw * 0.7 - rear * 1.0 - (p.chew || 0) * 0.6 * rear + curl * 0.6, 0, 0); pw.position.y = -0.014 + rear * 0.01; });
  u.hinds.forEach(lg => { lg.rotation.set(Math.sin(gait + PI / 2 + (lg.userData.sx > 0 ? 0 : PI)) * walk * 0.55 + rear * 0.7 - dig * 0.15 + curl * 0.5 + dig * Math.sin(tf * 20 + lg.userData.sx) * 0.25, 0, 0); });
  u.tail.forEach((s, i) => { s.rotation.y = Math.sin(tf * 1.7 - i * 0.45 + (p.seed || 0)) * 0.1 * (1 - curl) + Math.sin(gait - i * 0.6) * 0.06 * walk + curl * 0.42;
    s.rotation.x = i < 2 ? 0.1 - rear * 0.35 - (p.dig || 0) * 0.3 : (i < 5 ? -0.06 : -0.02) - (p.dig || 0) * 0.03; });
  const shut = Math.max(p.sleep || 0, Math.sin(tf * 1.1 + (p.seed || 0)) > 0.985 ? 1 : 0);
  u.eyes.forEach(({ lid }) => { lid.visible = shut > 0.05; lid.rotation.x = -PI / 2 + shut * PI / 2 * 0.98; });
}

export function makeDragonHQ() {
  const G = { group: 'drag' };
  const skinT = scaleTex('#e2ad68', '#c48a48', '#f0c88a', 7); skinT.wrapS = skinT.wrapT = THREE.RepeatWrapping; skinT.repeat.set(2.2, 1.6); const skin = new THREE.MeshLambertMaterial({ color: '#ffffff', map: skinT });
  const skinT2 = scaleTex('#d49a58', '#b47a3c', '#e8b878', 9); skinT2.wrapS = skinT2.wrapT = THREE.RepeatWrapping; skinT2.repeat.set(1, 3); const skin2 = new THREE.MeshLambertMaterial({ color: '#ffffff', map: skinT2 });
  const belly = mat('#f4dcae'), spike = mat('#c98a45'), spikeL = mat('#e8b878'), beardM = mat('#a87040'), eyeM = mat('#1e1916'), irisM = mat('#c87a2a'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), claw = mat('#4a3a2a'), tongueM = mat('#f08a8a'), mouthM = mat('#3a2a20');
  const root = new THREE.Group();
  const body = group(root, [0, 0.036, 0]);
  add(body, new THREE.SphereGeometry(1, 30, 20), skin, [0, 0, -0.03], [0, 0, 0], [0.058, 0.031, 0.088], G);
  add(body, new THREE.SphereGeometry(1, 20, 14), belly, [0, -0.013, -0.03], [0, 0, 0], [0.05, 0.02, 0.078], G);
  // Rückenmuster: dunklere Sättel + helle Mittelreihe
  for (let k = 0; k < 5; k++) for (const sx of [-1, 1]) add(body, new THREE.SphereGeometry(1, 10, 8), mat('#c08040'), [sx * 0.021, 0.027, 0.03 - k * 0.028], [0, sx * 0.3, 0], [0.013, 0.0045, 0.009], { group: 'dragP', cast: false, noPass: true });
  for (let k = 0; k < 7; k++) add(body, new THREE.ConeGeometry(0.0035, 0.008, 5), spikeL, [0, 0.03 - k * 0.0005, 0.04 - k * 0.022], [0, 0, 0], 1, { ...G, cast: false });
  for (const sx of [-1, 1]) for (let k = 0; k < 9; k++) { const z = 0.045 - k * 0.019; const sg = new THREE.ConeGeometry(0.005, 0.016, 6); sg.rotateZ(-sx * PI / 2);
    add(body, sg, spike, [sx * (0.057 - Math.abs(k - 4) * 0.002), 0.006, z], [0, 0, 0], 1, G); }
  // Kopf
  const neck = group(body, [0, 0.008, 0.052]); const head = group(neck, [0, 0, 0]);
  add(head, new THREE.SphereGeometry(1, 24, 16), skin, [0, 0.006, 0.026], [0, 0, 0], [0.037, 0.019, 0.04], G);
  add(head, new THREE.SphereGeometry(1, 20, 14), skin, [0, 0.002, 0.058], [0, 0, 0], [0.023, 0.014, 0.027], G);
  add(head, new THREE.SphereGeometry(1, 16, 10), belly, [0, -0.006, 0.05], [0, 0, 0], [0.021, 0.007, 0.024], { ...G, cast: false });
  const jaw = group(head, [0, -0.004, 0.03]);
  add(jaw, new THREE.SphereGeometry(1, 18, 12), belly, [0, -0.004, 0.022], [0, 0, 0], [0.024, 0.008, 0.03], G);
  add(head, new THREE.TorusGeometry(0.021, 0.0011, 6, 22, PI * 0.62).rotateZ(PI + PI * 0.19).rotateX(PI / 2), mouthM, [0, -0.003, 0.058], [0, 0, 0], [1, 1.3, 1], { group: 'dragM', cast: false, noPass: true });
  const tongue = group(head, [0, -0.004, 0.08]); add(tongue, new THREE.CylinderGeometry(0.005, 0.006, 0.03, 10).rotateX(PI / 2).translate(0, 0, 0.015), tongueM, [0, 0, 0], 0, 1, { group: 'dragTg', cast: false }); add(tongue, new THREE.SphereGeometry(0.0072, 10, 8), tongueM, [0, 0, 0.031], 0, 1, { group: 'dragTg', cast: false }); tongue.scale.set(1, 1, 0.001); tongue.visible = false;
  for (const sx of [-1, 1]) add(head, new THREE.SphereGeometry(0.0017, 6, 5), mouthM, [sx * 0.006, 0.008, 0.083], 0, 1, { group: 'dragN', cast: false, noPass: true });
  // Stacheln am Hinterkopf + seitlich, Ohröffnung
  for (const sx of [-1, 1]) { for (let k = 0; k < 4; k++) { const sg = new THREE.ConeGeometry(0.0045, 0.015, 6); sg.rotateZ(-sx * 1.0); add(head, sg, spike, [sx * (0.033 + (k === 3 ? 0.004 : 0)), 0.012 - k * 0.003, 0.0 + k * 0.011], [0, 0, 0], 1, G); }
    add(head, new THREE.SphereGeometry(1, 10, 8), mat('#9a6a3a'), [sx * 0.035, 0.004, 0.006], [0, sx * 0.4, 0], [0.002, 0.006, 0.005], { group: 'dragEar', cast: false, noPass: true }); }
  const beard = group(head, [0, -0.016, 0.026]);
  add(beard, new THREE.SphereGeometry(1, 16, 12), beardM, [0, 0.002, 0.0], [0, 0, 0], [0.03, 0.008, 0.024], G);
  for (let k = 0; k < 13; k++) { const a = (k / 12 - 0.5) * 3.0; const sg = new THREE.ConeGeometry(0.0032, 0.011, 6); sg.translate(0, -0.0055, 0); add(beard, sg, k % 2 ? beardM : spike, [Math.sin(a) * 0.03, -0.002, Math.cos(a) * 0.024], [Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7], 1, G); }
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.027, 0.014, 0.04]);
    add(e, new THREE.SphereGeometry(0.0088, 14, 10), irisM, [0, 0, 0], [0, 0, 0], 1, G);
    add(e, new THREE.SphereGeometry(0.0058, 12, 10), eyeM, [sx * 0.0035, 0.0005, 0.0045], [0, 0, 0], 1, { ...G, cast: false });
    add(e, new THREE.SphereGeometry(0.0022, 8, 6), white, [sx * 0.004, 0.003, 0.0085], [0, 0, 0], 1, { ...G, cast: false });
    add(e, new THREE.TorusGeometry(0.0094, 0.0017, 6, 18), mat('#c08a50'), [sx * 0.001, 0, 0.0], [0, sx * 1.2, 0], 1, { group: 'dragER', cast: false, noPass: true });
    const lid = add(e, new THREE.SphereGeometry(0.0095, 14, 10, 0, PI * 2, 0, PI / 2), skin, [0, 0, 0], 0, 1, G); lid.visible = false; return { e, lid }; });
  // Beine (gespreizt: Oberarm schräg nach außen-unten, Ellbogen, Unterarm senkrecht, flache Hand mit 5 Zehen + Krallen)
  const legs = [];
  for (const [z, fr] of [[0.04, 1], [-0.088, 0]]) for (const sx of [-1, 1]) { const lg = group(body, [sx * 0.044, -0.006, z]);
    const L1 = fr ? 0.032 : 0.036, a1 = 0.42;
    const ug = new THREE.CylinderGeometry(fr ? 0.0095 : 0.012, 0.0085, L1, 10); ug.rotateZ(PI / 2); ug.translate(sx * L1 / 2, 0, 0); ug.rotateZ(-sx * a1); add(lg, ug, skin, [0, 0, 0], [0, 0, 0], 1, G);
    add(lg, new THREE.SphereGeometry(fr ? 0.0105 : 0.013, 10, 8), skin, [0, 0, 0], [0, 0, 0], 1, G);
    const ex = sx * L1 * Math.cos(a1), ey = -L1 * Math.sin(a1);
    const low = group(lg, [ex, ey, 0]); add(low, new THREE.SphereGeometry(0.0088, 10, 8), skin, [0, 0, 0], [0, 0, 0], 1, G);
    const g2 = new THREE.CylinderGeometry(0.0082, 0.0068, 0.016, 10); g2.translate(0, -0.008, 0); add(low, g2, skin, [0, 0, 0], [0, 0, 0], 1, G);
    const foot = group(low, [0, -0.016, 0.002]);
    add(foot, new THREE.SphereGeometry(1, 10, 6), skin, [sx * 0.002, 0.001, 0.003], [0, 0, 0], [0.008, 0.003, 0.008], G);
    for (let f = -2; f <= 2; f++) { const a = f * 0.38 + sx * 0.25; add(foot, new THREE.SphereGeometry(1, 8, 6), skin, [Math.sin(a) * 0.01, 0.0005, 0.004 + Math.cos(a) * 0.01], [0, a, 0], [0.0022, 0.0018, 0.0085], G);
      add(foot, new THREE.ConeGeometry(0.0011, 0.004, 5).rotateX(PI / 2), claw, [Math.sin(a) * 0.019, 0.0, 0.004 + Math.cos(a) * 0.019], [0, a, 0], 1, { group: 'dragC', cast: false }); }
    lg.userData = { sx, fr, low, foot }; legs.push(lg); }
  // Schwanz: 14 Segmente, Bänderung
  const tail = []; let tp = group(body, [0, -0.004, -0.112]);
  for (let i = 0; i < 14; i++) { const r = 0.017 * (1 - i / 15); const s = group(tp, [0, 0, i ? -0.019 : 0]); const cg = new THREE.CylinderGeometry(r * 0.9, r, 0.021, 10); cg.rotateX(PI / 2); cg.translate(0, 0, -0.0095);
    add(s, cg, i % 3 === 2 ? mat('#c08040') : skin2, [0, 0, 0], [0, 0, 0], 1, G); add(s, new THREE.SphereGeometry(r * 0.97, 10, 8), i % 3 === 2 ? mat('#c08040') : skin2, [0, 0, 0], [0, 0, 0], 1, G); tail.push(s); tp = s; }
  add(tp, new THREE.SphereGeometry(0.0016, 8, 6), skin2, [0, 0, -0.0195], [0, 0, 0], 1, G);
  root.userData = { body, neck, head, jaw, beard, eyes, tail, legs, tongue };
  return root;
}
// p: { x, y, z, rot, pitch, show, tf, walk, up (Vorderbeine hoch), bob (Kopfnicken), headX, headY, look, lookUp, puff, flat (sonnen),
//      dig, tongue (0..1), sleepy (Lider halb), sad, seed }

export function poseDragon(S, p) {
  const u = S.userData, tf = p.tf || 0;
  S.visible = p.show !== 0; if (!S.visible) return;
  S.position.set(p.x, p.y || 0, p.z); S.rotation.set(0, p.rot || 0, 0); S.rotateX(-(p.pitch || 0));
  const walk = p.walk || 0, up = p.up || 0, flat = p.flat || 0, dig = p.dig || 0;
  const gait = tf * 9;
  u.body.position.y = 0.036 + up * 0.016 - flat * 0.012 + Math.abs(Math.sin(gait)) * 0.003 * walk;
  u.body.rotation.set(-up * 0.32 + dig * 0.12, Math.sin(gait) * 0.12 * walk, 0);
  u.body.scale.set(1 + flat * 0.14, 1 - flat * 0.18, 1);
  const bob = (p.bob || 0) * Math.max(0, Math.sin(tf * 9)) * (Math.sin(tf * 1.3) > -0.2 ? 1 : 0);
  u.neck.rotation.set((p.headX || 0) - up * 0.2 - (p.lookUp || 0) + bob * 0.25 + (p.sad || 0) * 0.25, (p.look || 0) + (p.headY || 0) + Math.sin(tf * 0.9 + (p.seed || 0)) * 0.08 * (1 - walk), 0);
  u.beard.scale.set(1 + (p.puff || 0) * 0.35, 1 + (p.puff || 0) * 0.8, 1 + (p.puff || 0) * 0.25);
  u.beard.rotation.x = -(p.puff || 0) * 0.35;
  u.jaw.rotation.x = (p.tongue || 0) > 0.05 ? 0.22 : 0;
  u.tongue.visible = (p.tongue || 0) > 0.02; u.tongue.scale.set(1, 1, Math.max(0.001, p.tongue || 0) * 1.6);
  u.legs.forEach(lg => { const { sx, fr, low } = lg.userData; const ph = gait + (fr ? 0 : PI) + (sx > 0 ? 0 : PI);
    const sw = Math.sin(ph) * walk * 0.55, lift = Math.max(0, Math.cos(ph)) * walk * 0.35;
    const dg = fr ? dig * Math.sin(tf * 22 + (sx > 0 ? 0 : PI)) : 0;
    lg.rotation.set(0, sw * (fr ? 1 : -1) * sx + dg * 0.5 * sx, sx * (lift + (fr ? up * 0.7 + dig * 0.25 : 0) - flat * 0.28 + Math.max(0, dg) * 0.3));
    low.rotation.set(fr ? -up * 0.6 : 0, 0, -sx * (lift * 0.6 + (fr ? up * 0.6 : 0) - flat * 0.28)); });
  u.tail.forEach((s, i) => { s.rotation.y = (p.curl || 0) * (i < 2 ? 0.05 : 0.2) + Math.sin(tf * 0.9 - i * 0.4 + (p.seed || 0)) * 0.05 + Math.sin(gait - i * 0.5) * 0.12 * walk + (i < 4 ? 0.05 : 0.02); s.rotation.x = i < 2 ? up * 0.18 - (p.tailUp || 0) * 0.1 : 0.0; });
  const shut = Math.max(p.sleepy ? 0.55 * p.sleepy : 0, Math.sin(tf * 0.9 + 2.1 + (p.seed || 0)) > 0.985 ? 1 : 0);
  u.eyes.forEach(({ lid }) => { lid.visible = shut > 0.05; lid.rotation.x = -PI / 2 + shut * PI / 2 * 0.98; });
}
// ---------------- Heimchen (~2,2 cm) ----------------
