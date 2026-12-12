// Tier-Doku – Abfrage am Ende als echte 3D-Bühne im Video-Look (Nils, 13.12.: „beide Tiere richtig nachbauen wie die
// anderen Tiere, eins schaut aus dem Karton, eins bewegt den Kopf, zwei Farben mit weißem Karo-Raster“).
// Bühne liegt weit unter der Welt (y = STAGE_Y), damit nichts aus der Stadt hineinragt oder Schatten wirft.
// Wiederverwendbar: makeStage(scene, colA, colB) + beliebige zwei Tiere; Kamera fest frontal (stageCam).
import * as THREE from 'three';
import { mat, add as add0, group, box, canvasTex } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;
export const STAGE_Y = -100;
export const stageCam = { pos: [0, STAGE_Y + 0.36, 1.95], target: [0, STAGE_Y + 0.16, 0], fov: 33, dist: 1.97 };

const gridTex = (col) => { const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 7; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

export function makeStage(scene, colA, colB) {
  const S = group(scene, [0, STAGE_Y, 0]); const P = { root: S, tex: [] };
  for (const [sx, col, k] of [[-1, colA, 'A'], [1, colB, 'B']]) {
    const tw = gridTex(col); tw.repeat.set(2.5, 5); const tf = gridTex(col); tf.repeat.set(2.5, 4);
    const darker = new THREE.Color(col).multiplyScalar(0.92);
    add(S, new THREE.PlaneGeometry(1.0, 2.0), new THREE.MeshLambertMaterial({ color: '#ffffff', map: tw }), [sx * 0.5, 1.0, -0.55], [0, 0, 0], 1, { group: 'stW' + k, cast: false });
    add(S, new THREE.PlaneGeometry(1.0, 2.2).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: darker, map: tf }), [sx * 0.5, 0, 0.55], [0, 0, 0], 1, { group: 'stF' + k, cast: false });
    P.tex.push(tw, tf);
  }
  // schwarze Trennleiste in der Mitte (Wand + Boden)
  add(S, box(0.012, 2.0, 0.01), mat('#1a1a21'), [0, 1.0, -0.545], [0, 0, 0], 1, { group: 'stSep', cast: false });
  add(S, box(0.012, 0.004, 2.2), mat('#1a1a21'), [0, 0.002, 0.55], [0, 0, 0], 1, { group: 'stSep2', cast: false });
  return P;
}

// ---------- Karton (offen, Klappen außen) ----------
export function makeCarton(parent, pos) {
  const C = group(parent, pos); const cb = mat('#c99a63'), cb2 = mat('#b5864f'), tape = mat('#e6d3a6');
  const w = 0.2, d = 0.15, h = 0.13, t = 0.006;
  add(C, boxB(w, t, d), cb2, [0, 0.002, 0], [0, 0, 0], 1, { group: 'carton' });
  for (const s of [-1, 1]) { add(C, boxB(w, h, t), cb, [0, 0.002, s * (d / 2 - t / 2)], [0, 0, 0], 1, { group: 'carton' }); add(C, boxB(t, h, d - 2 * t), cb, [s * (w / 2 - t / 2), 0.002, 0], [0, 0, 0], 1, { group: 'carton' }); }
  add(C, box(0.05, 0.03, 0.002), tape, [0, h - 0.012, d / 2 + 0.002], [0, 0, 0], 1, { group: 'cartonT', cast: false });
  add(C, box(0.07, 0.035, 0.002), new THREE.MeshBasicMaterial({ map: canvasTex(128, 64, (g, W, H) => { g.fillStyle = '#c99a63'; g.fillRect(0, 0, W, H); g.strokeStyle = '#3a2a1a'; g.lineWidth = 6; g.beginPath(); g.moveTo(30, 50); g.lineTo(30, 14); g.moveTo(18, 26); g.lineTo(30, 12); g.lineTo(42, 26); g.moveTo(80, 50); g.lineTo(80, 14); g.moveTo(68, 26); g.lineTo(80, 12); g.lineTo(92, 26); g.stroke(); }) }), [0.045, 0.05, d / 2 + 0.002], [0, 0, 0], 1, { group: 'cartonP', cast: false });
  // Klappen: aufgeklappt, leicht schräg nach außen
  const flaps = [];
  for (const [px, pz, ry, fw] of [[0, -d / 2, 0, w], [0, d / 2, PI, w], [-w / 2, 0, PI / 2, d], [w / 2, 0, -PI / 2, d]]) {
    const f = group(C, [px, h + 0.002, pz], [0, ry, 0]); const fl = group(f, [0, 0, 0], [0, 0, 0]);
    add(fl, boxB(fw - 0.004, 0.07, t), cb, [0, 0, -t / 2], [0, 0, 0], 1, { group: 'cartonF' }); flaps.push(fl); }
  C.userData = { flaps, h };
  return C;
}

// ---------- Leopardgecko (+z = vorne, ~0,2 m) ----------
export function makeGecko() {
  const G = { group: 'gecko' }, body = mat('#f7d264'), belly = mat('#fbe9b8'), spot = mat('#3a3330'), eyeM = mat('#2a2522'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const root = new THREE.Group(); const segs = []; let parent = root;
  const LEN = [0, 0.03, 0.026, 0.024, 0.022, 0.02, 0.018, 0.016, 0.014];
  const RAD = [0.026, 0.022, 0.024, 0.023, 0.02, 0.019, 0.017, 0.013, 0.008];   // dicker Schwanz
  for (let i = 0; i < LEN.length; i++) { const s = new THREE.Group(); s.position.set(0, i ? 0 : 0.024, -LEN[i]); parent.add(s);
    if (i) { add(s, new THREE.SphereGeometry(1, 16, 12), body, [0, 0, 0], [0, 0, 0], [RAD[i], RAD[i] * 0.78, (LEN[Math.min(i + 1, LEN.length - 1)] || 0.012) * 0.9 + 0.008], G);
      for (let k = 0; k < (i < 5 ? 3 : 2); k++) { const a = (k - (i < 5 ? 1 : 0.5)) * 0.8; add(s, new THREE.SphereGeometry(1, 10, 8), spot, [Math.sin(a) * RAD[i] * 0.75, Math.cos(a) * RAD[i] * 0.62, (k % 2 ? 0.004 : -0.004)], [0, 0, 0], [0.006, 0.0032, 0.006], G); }
      if (i >= 5) add(s, new THREE.TorusGeometry(RAD[i] * 0.92, 0.0022, 6, 18), mat('#e8b84a'), [0, 0, 0.002], [0, 0, 0], [1, 0.8, 1], { ...G, cast: false }); }
    segs.push(s); parent = s; }
  const head = segs[0];
  add(head, new THREE.SphereGeometry(1, 20, 14), body, [0, 0, 0.006], [0, 0, 0], [0.03, 0.021, 0.034], G);
  add(head, new THREE.SphereGeometry(1, 14, 10), belly, [0, -0.008, 0.01], [0, 0, 0], [0.025, 0.01, 0.026], G);
  for (const [x, y, z] of [[0.011, 0.019, -0.006], [-0.01, 0.02, 0.003], [0.0, 0.021, 0.017], [-0.018, 0.015, -0.014], [0.019, 0.014, 0.008], [-0.006, 0.018, -0.02], [0.012, 0.016, 0.025], [-0.014, 0.014, 0.022]]) add(head, new THREE.SphereGeometry(1, 10, 8), spot, [x, y, z], [0, 0, 0], [0.007, 0.0032, 0.007], G);
  // große Augen mit Glanzpunkt + Lid (blinzeln)
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.022, 0.008, 0.016]);
    add(e, new THREE.SphereGeometry(0.0105, 16, 12), eyeM, [0, 0, 0], [0, 0, 0], 1, G); add(e, new THREE.SphereGeometry(0.0032, 8, 6), white, [sx * 0.003, 0.004, 0.007], [0, 0, 0], 1, { ...G, cast: false });
    const lid = add(e, new THREE.SphereGeometry(0.0112, 16, 12, 0, PI * 2, 0, PI / 2), body, [0, 0, 0], [0, 0, 0], [1, 1, 1], G); return { e, lid }; });
  const smile = new THREE.TorusGeometry(0.02, 0.0012, 6, 20, PI * 0.55); smile.rotateZ(PI + PI * 0.22); smile.rotateX(-1.1);
  add(head, smile, eyeM, [0, 0.002, 0.03], [0, 0, 0], 1, { group: 'geckoM', cast: false, noPass: true });
  const legs = [];
  for (const [si, sz] of [[1, 1], [4, -1]]) for (const sx of [-1, 1]) { const lg = group(segs[si], [sx * 0.02, -0.008, 0]);
    const ug = new THREE.CylinderGeometry(0.0055, 0.005, 0.022, 8); ug.rotateZ(PI / 2); ug.translate(sx * 0.011, 0, 0); add(lg, ug, body, [0, 0, 0], [0, 0, 0], 1, G);
    const low = group(lg, [sx * 0.021, 0, 0]); const g2 = new THREE.CylinderGeometry(0.005, 0.0045, 0.018, 8); g2.translate(0, -0.009, 0); add(low, g2, body, [0, 0, 0], [0, 0, 0], 1, G);
    for (let f = -2; f <= 2; f++) add(low, new THREE.SphereGeometry(1, 8, 6), body, [sx * 0.002 + f * 0.0032, -0.018, 0.004 - Math.abs(f) * 0.0012], [0, f * 0.35, 0], [0.0018, 0.0016, 0.0055], G);
    lg.userData = { sx, sz, low }; legs.push(lg); }
  root.userData = { segs, head, eyes, legs };
  return root;
}
export function poseGecko(S, p) {
  const u = S.userData, tf = p.tf || 0;
  u.segs.forEach((s, i) => { if (!i) return; s.rotation.y = Math.sin(tf * 1.6 - i * 0.6) * 0.07 * (i / 8) + (p.curl || 0) * 0.25 * (i / 8); s.rotation.x = (p.bend || 0) * (i < 4 ? 1 : 0.2); });
  u.head.rotation.set(p.headX || 0, p.headY || 0, p.headZ || 0);
  const bl = p.blink || 0; u.eyes.forEach(({ lid }) => { lid.visible = bl > 0.05; lid.rotation.x = -PI / 2 + bl * PI / 2; });
  u.legs.forEach(lg => { const { sx, sz, low } = lg.userData; lg.rotation.set(sz > 0 ? (p.armUp || 0) : 0, 0, -sx * 0.25 + (sz > 0 ? sx * (p.armUp || 0) * 0.3 : 0)); low.rotation.set(0, 0, sx * 0.3); });
}

// ---------- Ratte (+z = vorne, Körper ~0,2 m + Schwanz) ----------
export function makeRat() {
  const G = { group: 'rat' }, fur = mat('#c9ccd6'), belly = mat('#f3f4f7'), pink = mat('#f5b3c0'), eyeM = mat('#1e1b22'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const root = new THREE.Group();
  const body = group(root, [0, 0.055, 0]);
  add(body, new THREE.SphereGeometry(1, 22, 16), fur, [0, 0, -0.02], [0, 0, 0], [0.058, 0.052, 0.085], G);
  add(body, new THREE.SphereGeometry(1, 18, 12), belly, [0, -0.016, 0.0], [0, 0, 0], [0.045, 0.036, 0.07], G);
  // Kopf: hängt vorne am Körper, dreht sich
  const neck = group(body, [0, 0.022, 0.055]); const head = group(neck, [0, 0, 0]);
  add(head, new THREE.SphereGeometry(1, 20, 14), fur, [0, 0.004, 0.022], [0, 0, 0], [0.034, 0.03, 0.04], G);
  add(head, new THREE.SphereGeometry(1, 16, 12), fur, [0, -0.004, 0.052], [0, 0, 0], [0.019, 0.016, 0.026], G);   // Schnauze
  add(head, new THREE.SphereGeometry(1, 12, 10), belly, [0, -0.013, 0.05], [0, 0, 0], [0.015, 0.008, 0.02], G);
  const nose = add(head, new THREE.SphereGeometry(0.0065, 12, 10), mat('#ff7fa6'), [0, -0.001, 0.077], [0, 0, 0], 1, G);
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.019, 0.014, 0.042]); add(e, new THREE.SphereGeometry(0.0062, 12, 10), eyeM, [0, 0, 0], [0, 0, 0], 1, G); add(e, new THREE.SphereGeometry(0.002, 8, 6), white, [sx * 0.0015, 0.0025, 0.004], [0, 0, 0], 1, { ...G, cast: false }); return e; });
  const ears = [-1, 1].map(sx => { const e = group(head, [sx * 0.025, 0.03, 0.012], [0, 0, -sx * 0.35]);
    add(e, new THREE.SphereGeometry(1, 16, 12), fur, [0, 0.012, 0], [0, 0, 0], [0.019, 0.019, 0.005], G); add(e, new THREE.SphereGeometry(1, 14, 10), pink, [0, 0.012, 0.003], [0, 0, 0], [0.0135, 0.0135, 0.003], G); return e; });
  // Schnurrhaare (ohne Konturlinie, sonst zu dick)
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const wg = new THREE.CylinderGeometry(0.0007, 0.0007, 0.045, 4); wg.rotateZ(PI / 2); wg.translate(sx * 0.024, 0, 0);
    add(head, wg, mat('#ffffff'), [sx * 0.008, -0.004 + k * 0.004, 0.07], [0, sx * -0.25, (k - 1) * 0.18 * sx], 1, { group: 'ratW', cast: false, noPass: true }); }
  // Beine + Pfoten (rosa)
  const paws = [];
  for (const [x, z, fr] of [[-0.03, 0.045, 1], [0.03, 0.045, 1], [-0.042, -0.05, 0], [0.042, -0.05, 0]]) { const pw = group(root, [x, 0, z]);
    add(pw, new THREE.SphereGeometry(1, 10, 8), fr ? pink : fur, [0, 0.022, 0], [0, 0, 0], fr ? [0.008, 0.02, 0.008] : [0.02, 0.026, 0.03], G);
    add(pw, new THREE.SphereGeometry(1, 10, 8), pink, [0, 0.004, 0.008], [0, 0, 0], [0.009, 0.004, 0.014], G); paws.push(pw); }
  // Schwanz: Kette, rosa, nach hinten gebogen
  const tail = []; let tp = group(body, [0, -0.025, -0.1]);
  for (let i = 0; i < 12; i++) { const r = 0.0065 * (1 - i / 14); const s = group(tp, [0, 0, i ? -0.018 : 0]); const cg = new THREE.CylinderGeometry(r * 0.9, r, 0.02, 8); cg.rotateX(PI / 2); cg.translate(0, 0, -0.009);
    add(s, cg, pink, [0, 0, 0], [0, 0, 0], 1, G); tail.push(s); tp = s; }
  root.userData = { body, neck, head, nose, eyes, ears, tail, paws };
  return root;
}
export function poseRat(S, p) {
  const u = S.userData, tf = p.tf || 0;
  u.body.rotation.x = -(p.rear || 0) * 0.55; u.body.position.y = 0.055 + (p.rear || 0) * 0.03;
  u.paws.slice(0, 2).forEach(pw => { pw.position.y = (p.rear || 0) * 0.05; pw.position.z = 0.045 - (p.rear || 0) * 0.015; });
  u.neck.rotation.set((p.headX || 0) + (p.rear || 0) * 0.45, p.headY || 0, p.headZ || 0);
  u.nose.scale.setScalar(1 + 0.18 * Math.max(0, Math.sin(tf * 22)) * (p.sniff ?? 1));
  u.ears.forEach((e, k) => { e.rotation.x = Math.max(0, Math.sin(tf * 3 + k * 1.7)) ** 8 * 0.35; });
  u.tail.forEach((s, i) => { s.rotation.y = Math.sin(tf * 1.4 - i * 0.5) * 0.12 - (i < 3 ? 0.3 : 0.08); s.rotation.x = i < 2 ? 0.25 : -0.02; });
  const blink = Math.sin(tf * 1.1 + 0.6) > 0.985; u.eyes.forEach(e => e.scale.set(1, blink ? 0.15 : 1, 1));
}
