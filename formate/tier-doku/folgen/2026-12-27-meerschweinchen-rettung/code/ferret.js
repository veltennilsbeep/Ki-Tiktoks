// Tier-Doku #21 – Frettchen (Haupttier), +z = vorne. Körper ~0,32 m + Schwanz ~0,14 m.
// kind 'a' = Iltisfarben (Sable: beiger Grund, dunkle Grannen, dunkle Beine/Schwanz, Maske), 'b' = Champagner/hell (zweites Frettchen)
import * as THREE from 'three';
import { mat, add as add0, group, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const PI = Math.PI;
const furTex = (base, dark, light, seed = 7, n = 9000) => { const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? dark : light; const x = r() * w, y = r() * h; g.fillRect(x, y, 1.5, 4 + r() * 4); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; };
const E = (r = 18, s = 12) => new THREE.SphereGeometry(1, r, s);

export function makeFerretHQ(kind = 'a') {
  const A = kind === 'a';
  const G = { group: 'fer' + kind };
  const furM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: A ? furTex('#c8a77a', 'rgba(84,58,36,0.55)', 'rgba(250,236,206,0.5)', 7) : furTex('#f4ead8', 'rgba(200,175,140,0.5)', 'rgba(255,255,250,0.6)', 11) });
  const backM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: A ? furTex('#a8845a', 'rgba(64,44,28,0.6)', 'rgba(230,206,160,0.45)', 9) : furTex('#e8d8bc', 'rgba(190,160,120,0.5)', 'rgba(255,250,240,0.5)', 13) });
  const darkM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: A ? furTex('#4a3324', 'rgba(30,20,14,0.6)', 'rgba(120,90,62,0.5)', 5) : furTex('#dcc8a8', 'rgba(180,150,110,0.5)', 'rgba(250,240,220,0.5)', 15) });
  const cream = mat(A ? '#fbf4e4' : '#fffaf2'), maskM = mat(A ? '#5c4130' : '#efe2cc'), pink = mat('#f2a7ae'), pinkD = mat('#d9838e');
  const eyeM = mat(A ? '#16101a' : '#5a1620'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), toothM = mat('#fffdf6'), mouthM = mat('#c45a68'), earIn = mat('#f0c0b4');
  const root = new THREE.Group();
  const hip = group(root, [0, 0.052, -0.1]);
  const segs = []; let par = hip;
  const RX = [0.041, 0.039, 0.037, 0.035], RY = [0.038, 0.036, 0.035, 0.034];
  for (let i = 0; i < 4; i++) { const s = group(par, [0, 0, i ? 0.058 : 0]);
    add(s, E(28, 18), furM, [0, 0, 0.026], 0, [RX[i], RY[i], 0.072], G);
    if (i >= 2) add(s, E(18, 12), cream, [0, -0.013, 0.03], 0, [RX[i] * 0.66, RY[i] * 0.6, 0.06], G);   // heller Bauch
    segs.push(s); par = s; }
  const chest = segs[3];
  const neck = group(chest, [0, 0.012, 0.064]);
  add(neck, E(18, 12), furM, [0, 0, 0.004], [-0.3, 0, 0], [0.028, 0.027, 0.034], G);
    const head = group(neck, [0, 0.012, 0.03]);
  add(head, E(24, 16), furM, [0, 0.004, 0.016], 0, [0.024, 0.022, 0.042], G);
  add(head, E(18, 12), cream, [0, 0.004, 0.03], 0, [0.0205, 0.0175, 0.032], { ...G, cast: false });                 // helles Gesicht
  add(head, E(18, 12), cream, [0, -0.004, 0.052], 0, [0.0135, 0.0118, 0.026], G);                                   // Schnauze
  if (A) add(head, E(20, 12), maskM, [0, 0.0098, 0.037], 0, [0.0222, 0.0084, 0.0148], { group: 'ferMask' + kind, cast: false });
  const nose = add(head, new THREE.SphereGeometry(0.0046, 14, 10), A ? mat('#b06a6a') : pink, [0, -0.0005, 0.077], 0, [1.1, 0.8, 0.9], G);
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.0138, 0.0108, 0.0475]);
    add(e, new THREE.SphereGeometry(0.0053, 14, 10), eyeM, [0, 0, 0], 0, 1, G); add(e, new THREE.SphereGeometry(0.002, 8, 6), white, [sx * 0.0012, 0.0024, 0.0046], 0, 1, { ...G, cast: false });
    const lid = add(e, new THREE.SphereGeometry(0.0068, 14, 10, 0, PI * 2, 0, PI / 2), A ? maskM : cream, [0, 0, 0], 0, 1, G); lid.visible = false; return { e, lid }; });
  const ears = [-1, 1].map(sx => { const e = group(head, [sx * 0.0195, 0.016, 0.004], [0, sx * 0.5, -sx * 0.6]);
    add(e, E(14, 10), A ? cream : cream, [0, 0.005, 0], 0, [0.0078, 0.0072, 0.0035], G); add(e, E(12, 8), earIn, [0, 0.005, 0.0016], 0, [0.005, 0.0046, 0.002], G); return e; });
  // Maul (Gähnen zeigt Raubtierzähne)
  const jaw = group(head, [0, -0.0095, 0.04]);
  add(jaw, E(14, 10), cream, [0, -0.002, 0.018], 0, [0.013, 0.0055, 0.024], G);
  add(jaw, E(12, 8), mouthM, [0, 0.0005, 0.016], 0, [0.0095, 0.0026, 0.018], { group: 'ferMouth' + kind, cast: false });
  const teeth = []; for (const sx of [-1, 1]) { teeth.push(add(jaw, new THREE.ConeGeometry(0.002, 0.007, 6), toothM, [sx * 0.0065, 0.005, 0.03], 0, 1, { group: 'ferTooth', cast: false }));
    teeth.push(add(head, new THREE.ConeGeometry(0.0022, 0.008, 6), toothM, [sx * 0.0068, -0.0135, 0.068], [PI, 0, 0], 1, { group: 'ferTooth', cast: false })); }
  const tongue = add(jaw, E(10, 8), mat('#e37a88'), [0, 0.003, 0.03], 0, [0.007, 0.002, 0.011], { group: 'ferTongue', cast: false }); tongue.visible = false;
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) { const wg = new THREE.CylinderGeometry(0.00045, 0.00045, 0.05, 4); wg.rotateZ(PI / 2); wg.translate(sx * 0.025, 0, 0);
    add(head, wg, mat(A ? '#f4eee2' : '#ffffff'), [sx * 0.008, -0.004 + k * 0.0032, 0.064], [0, sx * -0.3, (k - 1.5) * 0.15 * sx], 1, { group: 'ferW', cast: false, noPass: true }); }
  // Beine: kurz, dunkel
  const leg = (parent, pos, sx, front) => { const l = group(parent, pos);
    const lg = new THREE.CylinderGeometry(0.0115, 0.0095, 0.036, 12); lg.translate(0, -0.018, 0); add(l, lg, darkM, [0, 0, 0], 0, 1, G);
    add(l, E(14, 10), darkM, [0, 0.002, 0], 0, [0.016, 0.016, 0.02], G);
    const paw = group(l, [0, -0.036, 0.004]); add(paw, E(12, 8), darkM, [0, 0.003, 0.006], 0, [0.0105, 0.0055, 0.015], G);
    for (let f = -1; f <= 1; f++) add(paw, E(6, 5), darkM, [f * 0.0042, 0.002, 0.018], 0, [0.0028, 0.0025, 0.004], G);
    l.userData = { sx, front, paw }; return l; };
  const fronts = [-1, 1].map(sx => leg(chest, [sx * 0.024, -0.016, 0.036], sx, 1));
  const hinds = [-1, 1].map(sx => leg(segs[0], [sx * 0.027, -0.014, 0.02], sx, 0));
  // Schwanz: buschig, dunkel
  const tail = []; let tp = group(segs[0], [0, 0.006, -0.018]);
  for (let i = 0; i < 8; i++) { const r = 0.0135 * (1 - i / 11); const s = group(tp, [0, 0, i ? -0.017 : 0]);
    add(s, E(14, 10), darkM, [0, 0, -0.009], 0, [r, r, 0.022], G); tail.push(s); tp = s; }
  root.userData = { teeth, hip, segs, neck, head, nose, eyes, ears, jaw, tongue, fronts, hinds, tail, A };
  return root;
}

// p: { x, y, z, rot, show, tf, walk, run, rear, dig, sniff, look, lookUp, headX, chew, sleep, curl, yawn, sad, pitch, roll, lie, seed, dance }
export function poseFerretHQ(S, p) {
  const u = S.userData, tf = p.tf || 0, sd = p.seed || 0;
  S.visible = p.show !== 0; if (!S.visible) return;
  S.position.set(p.x, p.y || 0, p.z); S.rotation.set(0, p.rot || 0, 0); S.rotateX(-(p.pitch || 0)); S.rotateZ(p.roll || 0);
  const walk = p.walk || 0, run = p.run || 0, rear = p.rear || 0, dig = p.dig || 0, curl = p.curl || 0, lie = p.lie || 0, dance = p.dance || 0;
  const gait = tf * (run > 0.5 ? 17 : 10) + sd;
  // Galopp: Rücken krümmt sich (Frettchen-Buckel), Körper hüpft
  const arch = Math.sin(gait) * (run * 0.22 + walk * 0.05) + dance * (0.28 + 0.12 * Math.sin(tf * 14 + sd));
  const hop = Math.max(0, Math.sin(gait)) * (run * 0.022 + walk * 0.004) + dance * Math.abs(Math.sin(tf * 7 + sd)) * 0.03;
  u.hip.position.y = 0.052 + hop - lie * 0.018 - curl * 0.02 + rear * 0.004;
  u.hip.rotation.set(-rear * 0.95 + dig * 0.12 - arch * 0.5, curl * 0.35, 0);
  const br = 1 + 0.025 * Math.sin(tf * (p.sleep ? 2.0 : 4.2) + sd);
  u.segs.forEach((s, i) => { if (!i) return; s.rotation.set(arch * (i === 1 ? 0.6 : i === 2 ? 0.2 : -0.3) + rear * (i === 3 ? 0.25 : 0.12), curl * 1.0, Math.sin(tf * 1.1 + i + sd) * 0.02 * (1 - run)); s.scale.set(br, br, 1); });
  u.segs[0].rotation.set(0, Math.sin(gait * 0.5) * 0.04 * walk, 0);
  u.neck.rotation.set(-(p.lookUp || 0) * 0.5 + rear * 0.55 - dig * 0.25 + (p.sad || 0) * 0.25 + curl * 0.35 + lie * 0.25 + (p.chew ? 0.35 : 0), curl * 0.7 + (p.look || 0) * 0.5, 0);
  u.head.rotation.set((p.headX || 0) - (p.lookUp || 0) * 0.5 + (p.chew || 0) * (0.15 + Math.sin(tf * 12) * 0.05) - (p.yawn || 0) * 0.45, (p.look || 0) * 0.5 + Math.sin(tf * 1.4 + sd) * 0.1 * (1 - walk - run) * (1 - (p.sleep || 0)), (p.headZ || 0) + dance * Math.sin(tf * 9) * 0.2);
  u.nose.scale.setScalar(1 + 0.2 * Math.max(0, Math.sin(tf * 19 + sd)) * (p.sniff ?? 1) * (1 - (p.sleep || 0)));
  u.jaw.rotation.x = (p.yawn || 0) * 0.75 + (p.chew || 0) * Math.max(0, Math.sin(tf * 14)) * 0.22;
  u.tongue.visible = (p.yawn || 0) > 0.3; u.teeth.forEach(m => m.visible = (p.yawn || 0) > 0.2);
  u.ears.forEach((e, k) => { e.rotation.x = Math.max(0, Math.sin(tf * 2.4 + k * 1.9 + sd)) ** 8 * 0.35 + (p.sad || 0) * 0.5; });
  const legSet = (l, ph) => { const { sx, front } = l.userData;
    const sw = Math.sin(gait + ph) * (walk * 0.55 + run * (front ? 1.0 : 0.85));
    const dg = front ? dig * Math.sin(tf * 21 + (sx > 0 ? 0 : PI)) * 0.9 - dig * 0.5 : 0;
    l.rotation.set(-sw + dg + (front ? -rear * 0.4 + rear * 0.9 * 0.5 : rear * 0.95) + curl * (front ? -0.9 : 0.9) + lie * (front ? -1.0 : 1.0) + dance * Math.sin(tf * 14 + sx) * 0.3, 0, sx * (lie * 0.25 + curl * 0.2));
    l.userData.paw.rotation.x = (front ? rear * 0.9 : 0) + lie * 0.6; };
  u.fronts.forEach(l => legSet(l, l.userData.sx > 0 ? 0 : 0.35));
  u.hinds.forEach(l => legSet(l, l.userData.sx > 0 ? PI : PI + 0.35));
  u.tail.forEach((s, i) => { s.rotation.y = Math.sin(tf * 1.6 - i * 0.6 + sd) * 0.07 * (1 - curl) + curl * 0.5 + (p.wag || 0) * Math.sin(tf * 9 - i * 0.5) * 0.25;
    s.rotation.x = (i === 0 ? 0.15 - rear * 0.9 + arch * 0.6 : 0.04) - lie * (i === 0 ? 0.1 : 0) + curl * 0.02; });
  const shut = Math.max(p.sleep || 0, (p.yawn || 0) > 0.5 ? 0.7 : 0, Math.sin(tf * 1.1 + sd) > 0.985 ? 1 : 0);
  u.eyes.forEach(({ lid }) => { lid.visible = shut > 0.05; lid.rotation.x = -PI / 2 + shut * PI / 2 * 0.98; });
}
