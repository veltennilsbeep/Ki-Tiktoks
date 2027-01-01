// Outro-Tiere ab Folge 10 (Telefon: Ratte vs. Leopardgecko): makeRatHQ/poseRat aus folgen/2026-12-15-ratte/code/ratte.js, makeLeo/poseLeo aus folgen/2026-12-13-leopardgecko/code/gecko.js
import * as THREE from 'three';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const PI = Math.PI;
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const furTex = (base, dark, light, seed = 7) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  for (let i = 0; i < 1100; i++) { g.fillStyle = r() < 0.5 ? dark : light; const x = r() * w, y = r() * h; g.fillRect(x, y, 2, 5 + r() * 4); } });

// ---------------- Ratte (Haupttier, +z = vorne, Körper ~0,2 m + Schwanz ~0,19 m) ----------------
// a = Agouti (graubraun, heller Bauch), b = „Husky“-Weiß mit grauer Kappe
export function makeRatHQ(kind = 'a') {
  const Gp = { group: 'rat' + kind };
  const A = kind === 'a';
  const ft = kind === 'm3' ? furTex('#c99a6a', '#b0824f', '#dcb084', 17) : furTex(A ? '#a08a74' : '#f3f1ee', A ? '#857160' : '#e2ded8', A ? '#b9a28a' : '#ffffff', A ? 7 : 11);
  const M = kind[0] === 'm';   // m = weiß/braune Kappe, m2 = weiß/schwarze Kappe, m3 = ganz zimtbraun
  const hoodT = A ? ft : kind === 'm2' ? furTex('#4a4650', '#3a3640', '#5c5862', 19) : kind === 'm3' ? furTex('#b8875a', '#a0744a', '#c99a6a', 21) : M ? furTex('#c08a5a', '#a8744a', '#d49e6c', 13) : furTex('#8f8c94', '#7a7780', '#a6a3aa', 13);
  const fur = new THREE.MeshLambertMaterial({ color: '#ffffff', map: ft }), hood = new THREE.MeshLambertMaterial({ color: '#ffffff', map: hoodT });
  const belly = mat(A ? '#efe6da' : kind === 'm3' ? '#f4e6d2' : '#ffffff'), pink = mat('#f4b2bd'), pinkD = mat('#e597a6'), eyeM = mat('#15121a'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), teeth = mat('#f2b45a');
  const root = new THREE.Group();
  const body = group(root, [0, 0.05, 0]);
  add(body, new THREE.SphereGeometry(1, 28, 18), fur, [0, 0, -0.02], 0, [0.052, 0.046, 0.095], Gp);
  add(body, new THREE.SphereGeometry(1, 22, 14), A ? fur : hood, [0, 0.012, -0.005], 0, [0.04, 0.036, 0.07], Gp);   // Rückenstreifen/Kappe
  add(body, new THREE.SphereGeometry(1, 18, 12), belly, [0, -0.016, 0.0], 0, [0.04, 0.03, 0.075], Gp);
  const neck = group(body, [0, 0.02, 0.07]); const head = group(neck, [0, 0, 0]);
  add(head, new THREE.SphereGeometry(1, 22, 16), hood, [0, 0.004, 0.018], 0, [0.033, 0.029, 0.04], Gp);
  add(head, new THREE.SphereGeometry(1, 18, 12), hood, [0, -0.004, 0.05], 0, [0.02, 0.017, 0.03], Gp);          // Schnauze
  add(head, new THREE.SphereGeometry(1, 12, 10), belly, [0, -0.013, 0.05], 0, [0.014, 0.007, 0.022], Gp);
  const nose = add(head, new THREE.SphereGeometry(0.0058, 12, 10), mat('#ff8fae'), [0, -0.0015, 0.0795], 0, 1, Gp);
  const jaw = group(head, [0, -0.013, 0.069]);
  for (const sx of [-1, 1]) add(jaw, boxB(0.0026, 0.007, 0.002), teeth, [sx * 0.0015, -0.006, 0.002], 0, 1, { group: 'ratT', cast: false, noPass: true });
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.0195, 0.012, 0.04]);
    add(e, new THREE.SphereGeometry(0.0068, 14, 10), eyeM, [0, 0, 0], 0, 1, Gp); add(e, new THREE.SphereGeometry(0.0022, 8, 6), white, [sx * 0.0015, 0.0028, 0.0045], 0, 1, { ...Gp, cast: false });
    const lid = add(e, new THREE.SphereGeometry(0.0073, 14, 10, 0, PI * 2, 0, PI / 2), hood, [0, 0, 0], 0, 1, Gp); lid.visible = false; return { e, lid }; });
  const ears = [-1, 1].map(sx => { const e = group(head, [sx * 0.024, 0.028, 0.01], [0, 0, -sx * 0.35]);
    add(e, new THREE.SphereGeometry(1, 16, 12), pinkD, [0, 0.014, 0], 0, [0.018, 0.019, 0.0045], Gp); add(e, new THREE.SphereGeometry(1, 14, 10), pink, [0, 0.014, 0.0025], 0, [0.0135, 0.0145, 0.0025], Gp); return e; });
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) { const wg = new THREE.CylinderGeometry(0.0005, 0.0005, 0.05, 4); wg.rotateZ(PI / 2); wg.translate(sx * 0.025, 0, 0);
    add(head, wg, mat(A ? '#3a3330' : '#f8f8f8'), [sx * 0.008, -0.006 + k * 0.0035, 0.07], [0, sx * -0.3, (k - 1.5) * 0.16 * sx], 1, { group: 'ratW', cast: false, noPass: true }); }
  const fronts = [-1, 1].map(sx => { const pw = group(body, [sx * 0.022, -0.022, 0.06]);
    add(pw, new THREE.SphereGeometry(1, 10, 8), fur, [0, -0.008, 0], 0, [0.008, 0.016, 0.008], Gp);
    const hand = group(pw, [0, -0.024, 0.003]); add(hand, new THREE.SphereGeometry(1, 8, 6), pink, [0, 0, 0.003], 0, [0.0055, 0.0025, 0.007], Gp);
    for (let f = -1; f <= 1; f++) add(hand, new THREE.SphereGeometry(1, 6, 5), pink, [f * 0.0028, 0, 0.009], 0, [0.0015, 0.0013, 0.0035], Gp);
    pw.userData = { sx, hand }; return pw; });
  const hinds = [-1, 1].map(sx => { const lg = group(body, [sx * 0.034, -0.012, -0.06]);
    add(lg, new THREE.SphereGeometry(1, 12, 10), fur, [0, -0.006, 0], 0, [0.018, 0.024, 0.03], Gp);
    const foot = group(lg, [0, -0.034, 0.006]); add(foot, new THREE.SphereGeometry(1, 10, 8), pink, [0, 0.002, 0.012], 0, [0.008, 0.0035, 0.02], Gp);
    lg.userData = { sx, foot }; return lg; });
  const tail = []; let tp = group(body, [0, -0.02, -0.11]);
  for (let i = 0; i < 12; i++) { const r = 0.0062 * (1 - i / 14); const s = group(tp, [0, 0, i ? -0.016 : 0]); const cg = new THREE.CylinderGeometry(r * 0.92, r, 0.018, 8); cg.rotateX(PI / 2); cg.translate(0, 0, -0.008);
    add(s, cg, pinkD, [0, 0, 0], 0, 1, Gp); tail.push(s); tp = s; }
  root.userData = { body, neck, head, nose, jaw, eyes, ears, fronts, hinds, tail };
  if (M) { ears.forEach(e => { e.scale.set(1.4, 1.35, 1.1); e.position.y += 0.004; }); eyes.forEach(({ e }) => e.scale.setScalar(1.45)); head.scale.set(1.05, 1.05, 0.86); tail.forEach(s => s.scale.set(0.8, 0.8, 0.85)); }
  return root;
}
// p: { x, y, z, rot, show, tf, walk, run, rear, dig, sniff, look, lookUp, chew, sad, sleep, curl, groom, climb, lie, headX, pitch, roll, seed }
export function poseRat(S, p) {
  const u = S.userData, tf = p.tf || 0;
  S.visible = p.show !== 0; if (!S.visible) return;
  S.position.set(p.x, p.y || 0, p.z); S.rotation.set(0, p.rot || 0, 0);
  const climb = p.climb || 0; S.rotateX(-(p.pitch || 0) - climb * 1.35);
  const walk = p.walk || 0, run = p.run || 0, rear = p.rear || 0, dig = p.dig || 0, curl = p.curl || 0, lie = p.lie || 0;
  const gait = tf * (run > 0.5 ? 20 : 10), hop = Math.abs(Math.sin(gait)) * (walk * 0.008 + run * 0.012 + climb * 0.004);
  S.rotateZ(p.roll || 0);
  u.body.position.y = 0.05 + rear * 0.034 + hop - (p.sad || 0) * 0.004 - curl * 0.012 - lie * 0.008;
  u.body.rotation.set(-rear * 0.62 + dig * 0.25 + Math.sin(gait) * 0.07 * (walk + run + climb), curl * 0.5, 0);
  const breath = 1 + 0.025 * Math.sin(tf * (p.sleep ? 2.2 : 4.5));
  u.body.scale.set(breath, breath, 1 - curl * 0.12);
  u.neck.rotation.set((p.headX || 0) + rear * 0.52 - dig * 0.3 - (p.lookUp || 0) + (p.sad || 0) * 0.35 + (p.chew || 0) * 0.12 + curl * 0.5 + lie * 0.2, (p.look || 0) + Math.sin(tf * 1.3 + (p.seed || 0)) * 0.08 * (1 - walk - run) + curl * 0.6, p.headZ || 0);
  u.nose.scale.setScalar(1 + 0.22 * Math.max(0, Math.sin(tf * 21 + (p.seed || 0))) * (p.sniff ?? 1) * (1 - (p.sleep || 0)));
  u.jaw.position.y = -0.013 - (p.chew || 0) * Math.max(0, Math.sin(tf * 17)) * 0.0035;
  u.ears.forEach((e, k) => { e.rotation.x = Math.max(0, Math.sin(tf * 2.6 + k * 1.9 + (p.seed || 0))) ** 8 * 0.4 + (p.sad || 0) * 0.8; e.rotation.z = -(k ? 1 : -1) * (0.35 + (p.sad || 0) * 0.5 + curl * 0.3); });
  u.fronts.forEach(pw => { const { sx } = pw.userData;
    const sw = Math.sin(gait + (sx > 0 ? 0 : PI)) * (walk * 0.6 + run * 0.9 + climb * 0.8) + dig * Math.sin(tf * 22 + (sx > 0 ? 0 : PI)) * 0.9 + (p.groom || 0) * (0.9 + Math.sin(tf * 13 + sx) * 0.3);
    pw.rotation.set(-sw * 0.7 - rear * 0.9 - (p.chew || 0) * 0.5 * rear - climb * 0.6 + curl * 0.6, 0, 0); pw.position.y = -0.022 + rear * 0.012; });
  u.hinds.forEach(lg => { lg.rotation.set(Math.sin(gait + PI / 2 + (lg.userData.sx > 0 ? 0 : PI)) * (walk * 0.5 + run * 0.9 + climb * 0.6) + rear * 0.6 - dig * 0.2 + curl * 0.5, 0, 0); });
  u.tail.forEach((s, i) => { s.rotation.y = Math.sin(tf * 1.5 - i * 0.5 + (p.seed || 0)) * 0.1 * (1 - curl) + Math.sin(gait - i * 0.6) * 0.07 * (walk + run) + curl * 0.38 * (i < 10 ? 1 : 0.5);
    s.rotation.x = i < 2 ? 0.28 - rear * 0.35 - lie * 0.2 : (i < 6 ? -0.03 : -0.02) + climb * 0.04 + lie * 0.06; });
  const shut = Math.max(p.sleep || 0, Math.sin(tf * 1.05 + (p.seed || 0)) > 0.985 ? 1 : 0);
  u.eyes.forEach(({ lid }) => { lid.visible = shut > 0.05; lid.rotation.x = -PI / 2 + shut * PI / 2 * 0.98; });
}
const NSEG = 10;
export function makeLeo() {
  const Gp = { group: 'leo' }, body = mat('#f7d264'), body2 = mat('#f2c14e'), belly = mat('#fbefd0'), spot = mat('#3a3330'), eyeM = mat('#2a2522'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), tongueM = mat('#ff8fa8');
  const root = new THREE.Group(); const segs = []; let parent = root;
  const LEN = [0, 0.028, 0.025, 0.024, 0.022, 0.02, 0.018, 0.016, 0.015, 0.013];
  const RAD = [0.024, 0.02, 0.022, 0.021, 0.019, 0.019, 0.017, 0.014, 0.01, 0.006];   // dicker Schwanz (Fettspeicher)
  for (let i = 0; i < NSEG; i++) { const s = new THREE.Group(); s.position.set(0, i ? 0 : 0.022, -LEN[i]); parent.add(s);
    if (i) { const tail = i >= 5; add(s, new THREE.SphereGeometry(1, 16, 12), tail && i % 2 ? mat('#f6f0de') : body, [0, 0, 0], 0, [RAD[i], RAD[i] * 0.74, (LEN[Math.min(i + 1, NSEG - 1)] || 0.012) * 0.9 + 0.008], Gp);
      if (!tail) { add(s, new THREE.SphereGeometry(1, 12, 8), belly, [0, -RAD[i] * 0.35, 0], 0, [RAD[i] * 0.85, RAD[i] * 0.45, LEN[Math.min(i + 1, NSEG - 1)] * 0.8 + 0.006], Gp);
        for (let k = 0; k < 4; k++) { const a = (k - 1.5) * 0.62; add(s, new THREE.SphereGeometry(1, 8, 6), spot, [Math.sin(a) * RAD[i] * 0.8, Math.cos(a) * RAD[i] * 0.62, (k % 2 ? 0.005 : -0.004)], 0, [0.0045, 0.0026, 0.0045], { ...Gp, cast: false }); } }
      else { for (let k = 0; k < 3; k++) { const a = (k - 1) * 0.8; add(s, new THREE.SphereGeometry(1, 8, 6), spot, [Math.sin(a) * RAD[i] * 0.8, Math.cos(a) * RAD[i] * 0.62, 0.002], 0, [0.0036, 0.0022, 0.0036], { ...Gp, cast: false }); } } }
    segs.push(s); parent = s; }
  const head = segs[0];
  add(head, new THREE.SphereGeometry(1, 22, 16), body, [0, 0.002, 0.008], 0, [0.027, 0.018, 0.033], Gp);
  for (const [x, y, z] of [[0.011, 0.018, -0.006], [-0.01, 0.019, 0.003], [0.0, 0.02, 0.016], [-0.017, 0.014, -0.012], [0.018, 0.014, 0.006], [-0.006, 0.017, -0.018], [0.01, 0.016, 0.024], [-0.013, 0.014, 0.022]]) add(head, new THREE.SphereGeometry(1, 8, 6), spot, [x, y, z], 0, [0.0045, 0.0026, 0.0045], { ...Gp, cast: false });
  const jaw = group(head, [0, -0.004, 0.0]);
  add(jaw, new THREE.SphereGeometry(1, 16, 10), belly, [0, -0.004, 0.014], 0, [0.022, 0.009, 0.026], Gp);
  const tongue = add(jaw, new THREE.SphereGeometry(1, 10, 6), tongueM, [0, -0.001, 0.036], 0, [0.006, 0.003, 0.008], { group: 'leoT', cast: false });
  const smile = new THREE.TorusGeometry(0.019, 0.0011, 6, 20, PI * 0.55); smile.rotateZ(PI + PI * 0.22); smile.rotateX(-1.15);
  add(head, smile, eyeM, [0, 0.003, 0.027], 0, 1, { group: 'leoM', cast: false, noPass: true });
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.02, 0.009, 0.016]);
    add(e, new THREE.SphereGeometry(0.0095, 16, 12), eyeM, [0, 0, 0], 0, 1, Gp); add(e, new THREE.SphereGeometry(0.003, 8, 6), white, [sx * 0.003, 0.0038, 0.006], 0, 1, { ...Gp, cast: false });
    const lid = add(e, new THREE.SphereGeometry(0.0102, 16, 12, 0, PI * 2, 0, PI / 2), body, [0, 0, 0], 0, 1, Gp); lid.visible = false; return { e, lid }; });
  const legs = [];
  for (const [si, sz] of [[1, 1], [4, -1]]) for (const sx of [-1, 1]) { const lg = group(segs[si], [sx * 0.018, -0.006, 0]);
    const ug = new THREE.CylinderGeometry(0.0055, 0.005, 0.022, 8); ug.rotateZ(PI / 2); ug.translate(sx * 0.011, 0, 0); add(lg, ug, body2, [0, 0, 0], 0, 1, Gp);
    const low = group(lg, [sx * 0.021, 0, 0]); const g2 = new THREE.CylinderGeometry(0.005, 0.0045, 0.018, 8); g2.translate(0, -0.009, 0); add(low, g2, body2, [0, 0, 0], 0, 1, Gp);
    for (let f = -2; f <= 2; f++) add(low, new THREE.SphereGeometry(1, 8, 6), body2, [sx * 0.002 + f * 0.0032, -0.018, 0.004 - Math.abs(f) * 0.0012], [0, f * 0.35, 0], [0.0018, 0.0016, 0.0055], Gp);
    lg.userData = { sx, sz, low }; legs.push(lg); }
  root.userData = { segs, head, eyes, jaw, tongue, legs };
  return root;
}
// p: { x, y, z, rot, pitch, tf, walk, snap, look, lookUp, sleep, blink, slip, lick, show, curl }
export function poseLeo(S, p) {
  const u = S.userData, tf = p.tf || 0;
  S.visible = p.show !== 0;
  S.position.set(p.x, p.y || 0, p.z); S.rotation.set(0, p.rot || 0, 0); S.rotateX(-(p.pitch || 0));
  const walk = p.walk || 0, snap = p.snap || 0, slip = p.slip || 0, gait = tf * 7;
  u.segs.forEach((s, i) => { if (!i) return; const k = i / NSEG;
    s.rotation.y = walk * Math.sin(gait - i * 0.55) * 0.13 * (0.4 + k) + Math.sin(tf * 1.2 + i * 0.5) * 0.03 * (1 - walk) * k * 2 + (p.curl || 0) * 0.22 * (i >= 4 ? 1 : 0) + slip * Math.sin(tf * 11 - i) * 0.12 * k;
    s.rotation.x = (p.pitch || 0) * 0.0; });
  u.segs[0].position.y = 0.022 + walk * Math.abs(Math.sin(gait)) * 0.0015 - (p.sleep || 0) * 0.006;
  u.head.rotation.set(-snap * 0.25 - (p.lookUp || 0) + (p.sleep || 0) * 0.12, (p.look || 0) + walk * Math.sin(gait + 0.5) * 0.07, 0);
  u.head.position.z = snap * 0.012;
  u.jaw.rotation.x = snap * 0.45 + (p.lick || 0) * 0.2;
  u.tongue.visible = (p.lick || 0) > 0.05; u.tongue.position.z = 0.03 + (p.lick || 0) * 0.012;
  const shut = Math.max(p.sleep || 0, p.blink || 0); u.eyes.forEach(({ lid }) => { lid.visible = shut > 0.05; lid.rotation.x = -PI / 2 + shut * PI / 2 * 0.98; });
  u.legs.forEach(lg => { const { sx, sz, low } = lg.userData, phase = (sx * sz > 0 ? 0 : PI);
    lg.rotation.set(0, walk * Math.sin(gait + phase) * 0.6 * sx + slip * Math.sin(tf * 13 + phase) * 0.6 * sx, -sx * 0.22 + walk * Math.max(0, Math.sin(gait + phase + 1.2)) * 0.4 * sx + slip * sx * 0.45);
    low.rotation.set(0, 0, sx * 0.28 - slip * sx * 0.25 + (p.sleep || 0) * sx * 0.25); });
}
