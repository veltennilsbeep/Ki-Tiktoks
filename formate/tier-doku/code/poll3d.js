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

// ---------- Bartagame (+z = vorne, Körper ~0,25 m + Schwanz) – Nils 13.12.: Abfrage-Tiere echt in 3D ----------
export function makeDragon() {
  const G = { group: 'dragon' }, skin = mat('#e3b26f'), skin2 = mat('#d39a55'), belly = mat('#f3dcb0'), spike = mat('#c98a45'), beardM = mat('#b98048'), eyeM = mat('#221d1a'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const root = new THREE.Group();
  const body = group(root, [0, 0.034, 0]);
  add(body, new THREE.SphereGeometry(1, 24, 16), skin, [0, 0, -0.03], [0, 0, 0], [0.058, 0.03, 0.085], G);   // breit und flach
  add(body, new THREE.SphereGeometry(1, 18, 12), belly, [0, -0.012, -0.03], [0, 0, 0], [0.05, 0.02, 0.075], G);
  // Rückenmuster (dunklere Flecken) + Stachelsaum an den Flanken
  for (let k = 0; k < 5; k++) add(body, new THREE.SphereGeometry(1, 10, 8), skin2, [0, 0.026, 0.03 - k * 0.028], [0, 0, 0], [0.026 - k * 0.002, 0.006, 0.011], { ...G, cast: false });
  for (const sx of [-1, 1]) for (let k = 0; k < 7; k++) { const z = 0.035 - k * 0.022; const sg = new THREE.ConeGeometry(0.0055, 0.016, 6); sg.rotateZ(-sx * PI / 2);
    add(body, sg, spike, [sx * (0.056 - Math.abs(k - 3) * 0.002), 0.004, z], [0, 0, 0], 1, G); }
  // Kopf: breit-dreieckig, Stacheln am Hinterkopf, Stachelbart unter dem Kiefer
  const neck = group(body, [0, 0.008, 0.05]); const head = group(neck, [0, 0, 0]);
  add(head, new THREE.SphereGeometry(1, 20, 14), skin, [0, 0.006, 0.026], [0, 0, 0], [0.037, 0.018, 0.04], G);
  add(head, new THREE.SphereGeometry(1, 18, 12), skin, [0, 0.002, 0.058], [0, 0, 0], [0.022, 0.013, 0.026], G);   // Schnauze
  add(head, new THREE.TorusGeometry(0.02, 0.0012, 6, 20, PI * 0.6).rotateZ(PI + PI * 0.2).rotateX(PI / 2), mat('#3a2a20'), [0, -0.004, 0.062], [0, 0, 0], [1, 1.25, 1], { group: 'dragonM', cast: false, noPass: true });
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const sg = new THREE.ConeGeometry(0.0045, 0.014, 6); sg.rotateZ(-sx * 1.0); add(head, sg, spike, [sx * 0.033, 0.012, 0.006 + k * 0.011], [0, 0, 0], 1, G); }
  const beard = group(head, [0, -0.015, 0.024]); beard.scale.setScalar(0.75);
  add(beard, new THREE.SphereGeometry(1, 14, 10), beardM, [0, 0.002, 0.0], [0, 0, 0], [0.028, 0.007, 0.022], G);
  for (let k = 0; k < 11; k++) { const a = (k / 10 - 0.5) * 3.0; const sg = new THREE.ConeGeometry(0.003, 0.009, 6); sg.translate(0, -0.0045, 0); add(beard, sg, beardM, [Math.sin(a) * 0.028, -0.002, Math.cos(a) * 0.022], [Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7], 1, G); }
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.027, 0.014, 0.038]); add(e, new THREE.SphereGeometry(0.0085, 12, 10), eyeM, [0, 0, 0], [0, 0, 0], 1, G); add(e, new THREE.SphereGeometry(0.0026, 8, 6), white, [sx * 0.002, 0.003, 0.006], [0, 0, 0], 1, { ...G, cast: false });
    add(e, new THREE.TorusGeometry(0.009, 0.0016, 6, 18), skin2, [sx * 0.001, 0, 0.0], [0, sx * 1.2, 0], 1, { group: 'dragonER', cast: false, noPass: true }); return e; });
  // Beine (gespreizt) mit Krallen
  const legs = [];
  for (const [z, fr] of [[0.035, 1], [-0.085, 0]]) for (const sx of [-1, 1]) { const lg = group(body, [sx * 0.048, -0.008, z]);
    const ug = new THREE.CylinderGeometry(0.009, 0.008, 0.03, 8); ug.rotateZ(PI / 2); ug.translate(sx * 0.015, 0, 0); add(lg, ug, skin, [0, 0, 0], [0, 0, 0], 1, G);
    const low = group(lg, [sx * 0.03, 0, 0]); const g2 = new THREE.CylinderGeometry(0.008, 0.007, 0.026, 8); g2.translate(0, -0.013, 0); add(low, g2, skin, [0, 0, 0], [0, 0, 0], 1, G);
    for (let f = -2; f <= 2; f++) add(low, new THREE.SphereGeometry(1, 8, 6), skin2, [sx * 0.002 + f * 0.004, -0.026, 0.006], [0, f * 0.3, 0], [0.0022, 0.002, 0.008], G);
    lg.rotation.z = -sx * 0.15; low.rotation.z = sx * 0.15; legs.push(lg); }
  // Schwanz: Kette, verjüngt, mit Ringen
  const tail = []; let tp = group(body, [0, -0.004, -0.11]);
  for (let i = 0; i < 12; i++) { const r = 0.016 * (1 - i / 13); const s = group(tp, [0, 0, i ? -0.022 : 0]); const cg = new THREE.CylinderGeometry(r * 0.9, r, 0.024, 10); cg.rotateX(PI / 2); cg.translate(0, 0, -0.011);
    add(s, cg, i % 2 ? skin2 : skin, [0, 0, 0], [0, 0, 0], 1, G); tail.push(s); tp = s; }
  root.userData = { body, neck, head, beard, eyes, tail, legs };
  return root;
}
export function poseDragon(S, p) {
  const u = S.userData, tf = p.tf || 0;
  u.neck.rotation.set((p.headX || 0) - (p.up || 0) * 0.35, p.headY || 0, p.headZ || 0);
  u.body.rotation.x = -(p.up || 0) * 0.18; u.body.position.y = 0.034 + (p.up || 0) * 0.014;
  u.beard.scale.set(0.75 * (1 + (p.puff || 0) * 0.35), 0.75 * (1 + (p.puff || 0) * 0.6), 0.75 * (1 + (p.puff || 0) * 0.2));
  u.tail.forEach((s, i) => { s.rotation.y = Math.sin(tf * 0.9 - i * 0.4) * 0.07 + (i < 4 ? 0.12 : 0.03); s.rotation.x = -0.02; });
  const blink = Math.sin(tf * 0.9 + 2.1) > 0.99; u.eyes.forEach(e => e.scale.set(1, blink ? 0.15 : 1, 1));
}

// ---------- Degu (+z = vorne, ~0,13 m + Pinselschwanz) ----------
export function makeDegu() {
  const G = { group: 'degu' }, fur = mat('#a07a52'), fur2 = mat('#8a6644'), belly = mat('#e9d6b4'), ear = mat('#8f7a6a'), earIn = mat('#d9a7a0'), eyeM = mat('#1e1b22'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const root = new THREE.Group();
  const body = group(root, [0, 0.045, 0]);
  add(body, new THREE.SphereGeometry(1, 22, 16), fur, [0, 0, -0.015], [0, 0, 0], [0.045, 0.043, 0.065], G);
  add(body, new THREE.SphereGeometry(1, 18, 12), belly, [0, -0.012, 0.004], [0, 0, 0], [0.034, 0.03, 0.05], G);
  const neck = group(body, [0, 0.022, 0.04]); const head = group(neck, [0, 0, 0]);
  add(head, new THREE.SphereGeometry(1, 20, 14), fur, [0, 0.006, 0.018], [0, 0, 0], [0.031, 0.029, 0.034], G);
  add(head, new THREE.SphereGeometry(1, 16, 12), fur, [0, -0.002, 0.042], [0, 0, 0], [0.019, 0.017, 0.02], G);   // Schnauze
  add(head, new THREE.SphereGeometry(1, 12, 10), belly, [0, -0.01, 0.042], [0, 0, 0], [0.014, 0.008, 0.016], G);
  const nose = add(head, new THREE.SphereGeometry(0.0045, 12, 10), mat('#5a4038'), [0, 0.002, 0.061], [0, 0, 0], 1, G);
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.02, 0.016, 0.034]); add(e, new THREE.SphereGeometry(0.0068, 12, 10), eyeM, [0, 0, 0], [0, 0, 0], 1, G); add(e, new THREE.SphereGeometry(0.0022, 8, 6), white, [sx * 0.0015, 0.0028, 0.0045], [0, 0, 0], 1, { ...G, cast: false });
    add(e, new THREE.TorusGeometry(0.0075, 0.0012, 6, 18), belly, [0, 0, 0.001], [0, sx * 0.9, 0], 1, { group: 'deguER', cast: false, noPass: true }); return e; });
  const ears = [-1, 1].map(sx => { const e = group(head, [sx * 0.022, 0.03, 0.008], [0, 0, -sx * 0.4]);
    add(e, new THREE.SphereGeometry(1, 16, 12), ear, [0, 0.011, 0], [0, 0, 0], [0.014, 0.016, 0.004], G); add(e, new THREE.SphereGeometry(1, 14, 10), earIn, [0, 0.011, 0.0025], [0, 0, 0], [0.009, 0.011, 0.002], G); return e; });
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const wg = new THREE.CylinderGeometry(0.0006, 0.0006, 0.036, 4); wg.rotateZ(PI / 2); wg.translate(sx * 0.019, 0, 0);
    add(head, wg, mat('#3a3330'), [sx * 0.008, -0.003 + k * 0.004, 0.055], [0, sx * -0.25, (k - 1) * 0.18 * sx], 1, { group: 'deguW', cast: false, noPass: true }); }
  const paws = [];
  for (const [x, z, fr] of [[-0.022, 0.04, 1], [0.022, 0.04, 1], [-0.032, -0.04, 0], [0.032, -0.04, 0]]) { const pw = group(root, [x, 0, z]);
    add(pw, new THREE.SphereGeometry(1, 10, 8), fr ? fur2 : fur, [0, 0.018, 0], [0, 0, 0], fr ? [0.007, 0.017, 0.007] : [0.017, 0.022, 0.026], G);
    add(pw, new THREE.SphereGeometry(1, 10, 8), mat('#6a5040'), [0, 0.003, 0.007], [0, 0, 0], [0.007, 0.003, 0.011], G); paws.push(pw); }
  // Schwanz mit dunkler Quaste
  const tail = []; let tp = group(body, [0, -0.02, -0.075]);
  for (let i = 0; i < 9; i++) { const r = 0.0042 * (1 - i / 14); const s = group(tp, [0, 0, i ? -0.014 : 0]); const cg = new THREE.CylinderGeometry(r * 0.9, r, 0.016, 8); cg.rotateX(PI / 2); cg.translate(0, 0, -0.007);
    add(s, cg, fur2, [0, 0, 0], [0, 0, 0], 1, G); if (i === 8) add(s, new THREE.SphereGeometry(1, 12, 8), mat('#2f2620'), [0, 0, -0.02], [0, 0, 0], [0.009, 0.009, 0.02], G); tail.push(s); tp = s; }
  root.userData = { body, neck, head, nose, eyes, ears, tail, paws };
  return root;
}
export function poseDegu(S, p) {
  const u = S.userData, tf = p.tf || 0;
  u.body.rotation.x = -(p.rear || 0) * 0.6; u.body.position.y = 0.045 + (p.rear || 0) * 0.03;
  u.paws.slice(0, 2).forEach(pw => { pw.position.y = (p.rear || 0) * 0.055 + (p.pawUp || 0) * 0.03; pw.position.z = 0.04 - (p.rear || 0) * 0.01 + (p.pawUp || 0) * 0.02; });
  u.neck.rotation.set((p.headX || 0) + (p.rear || 0) * 0.5, p.headY || 0, p.headZ || 0);
  u.nose.scale.setScalar(1 + 0.2 * Math.max(0, Math.sin(tf * 20)) * (p.sniff ?? 1));
  u.ears.forEach((e, k) => { e.rotation.x = Math.max(0, Math.sin(tf * 2.6 + k * 1.9)) ** 8 * 0.4; });
  u.tail.forEach((s, i) => { s.rotation.y = Math.sin(tf * 1.6 - i * 0.5) * 0.1; s.rotation.x = i < 2 ? 0.3 : -0.04; });
  const blink = Math.sin(tf * 1.05 + 1.3) > 0.985; u.eyes.forEach(e => e.scale.set(1, blink ? 0.15 : 1, 1));
}
// Rennmaus (Gerbil): sandfarben-goldenes Fell, weißer Bauch, große dunkle Augen, kleine runde Ohren,
// lange Hinterfüße, langer behaarter Schwanz mit dunkler Quaste. Sitzt gern aufrecht (Männchen).
const gerFur = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9a45e'; g.fillRect(0, 0, w, h); let s = 17; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 1000; i++) { g.fillStyle = r() < 0.5 ? '#c08a48' : '#ebbc78'; g.fillRect(r() * w, r() * h, 2, 5 + r() * 4); } for (let i = 0; i < 160; i++) { g.fillStyle = '#5a4030'; g.fillRect(r() * w, r() * h, 1.5, 4); } });
export function makeGerbil() {
  const G = { group: 'gerbil' }, fur = new THREE.MeshLambertMaterial({ color: '#ffffff', map: gerFur() }), fur2 = mat('#b98245'), belly = mat('#fbf6ee'), earM = mat('#c99a72'), earIn = mat('#f0bfae'), eyeM = mat('#14111a'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), pink = mat('#f0c0b4');
  const root = new THREE.Group();
  const body = group(root, [0, 0.042, 0]);
  add(body, new THREE.SphereGeometry(1, 24, 16), fur, [0, 0, -0.01], [0, 0, 0], [0.04, 0.04, 0.06], G);
  add(body, new THREE.SphereGeometry(1, 18, 12), belly, [0, -0.012, 0.006], [0, 0, 0], [0.031, 0.029, 0.047], G);
  const neck = group(body, [0, 0.022, 0.04]); const head = group(neck, [0, 0, 0]);
  add(head, new THREE.SphereGeometry(1, 22, 16), fur, [0, 0.006, 0.016], [0, 0, 0], [0.028, 0.026, 0.03], G);
  add(head, new THREE.SphereGeometry(1, 16, 12), fur, [0, -0.001, 0.036], [0, 0, 0], [0.016, 0.015, 0.018], G);   // kurze Schnauze
  add(head, new THREE.SphereGeometry(1, 12, 10), belly, [0, -0.009, 0.036], [0, 0, 0], [0.012, 0.007, 0.014], G);
  const nose = add(head, new THREE.SphereGeometry(0.0042, 12, 10), mat('#e8a0a0'), [0, 0.001, 0.053], [0, 0, 0], 1, G);
  // große, glänzende Augen mit hellem Ring
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.019, 0.013, 0.028]); add(e, new THREE.SphereGeometry(0.0085, 14, 10), eyeM, [0, 0, 0], [0, 0, 0], 1, G);
    add(e, new THREE.SphereGeometry(0.0028, 8, 6), white, [sx * 0.002, 0.0035, 0.0055], [0, 0, 0], 1, { ...G, cast: false }); add(e, new THREE.SphereGeometry(0.0013, 6, 5), white, [-sx * 0.002, -0.003, 0.0068], [0, 0, 0], 1, { ...G, cast: false });
    add(e, new THREE.TorusGeometry(0.0092, 0.0013, 6, 18), belly, [0, 0, 0.001], [0, sx * 0.9, 0], 1, { group: 'gerER', cast: false, noPass: true }); return e; });
  const ears = [-1, 1].map(sx => { const e = group(head, [sx * 0.019, 0.027, 0.004], [0, 0, -sx * 0.45]);
    add(e, new THREE.SphereGeometry(1, 16, 12), earM, [0, 0.009, 0], [0, 0, 0], [0.011, 0.012, 0.0035], G); add(e, new THREE.SphereGeometry(1, 14, 10), earIn, [0, 0.009, 0.002], [0, 0, 0], [0.007, 0.008, 0.002], G); return e; });
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const wg = new THREE.CylinderGeometry(0.0005, 0.0005, 0.034, 4); wg.rotateZ(PI / 2); wg.translate(sx * 0.018, 0, 0);
    add(head, wg, mat('#4a3a30'), [sx * 0.007, -0.002 + k * 0.0035, 0.047], [0, sx * -0.25, (k - 1) * 0.18 * sx], 1, { group: 'gerW', cast: false, noPass: true }); }
  // Vorderpfötchen (vor der Brust), lange Hinterfüße
  const paws = [];
  for (const [x, z, fr] of [[-0.016, 0.042, 1], [0.016, 0.042, 1], [-0.03, -0.03, 0], [0.03, -0.03, 0]]) { const pw = group(root, [x, 0, z]);
    add(pw, new THREE.SphereGeometry(1, 10, 8), fr ? belly : fur, [0, 0.016, 0], [0, 0, 0], fr ? [0.0055, 0.013, 0.0055] : [0.016, 0.022, 0.024], G);
    add(pw, new THREE.SphereGeometry(1, 10, 8), pink, [0, 0.003, fr ? 0.005 : 0.016], [0, 0, 0], fr ? [0.005, 0.0025, 0.007] : [0.007, 0.003, 0.02], G); paws.push(pw); }
  // langer, behaarter Schwanz mit Quaste
  const tail = []; let tp = group(body, [0, -0.02, -0.065]);
  for (let i = 0; i < 10; i++) { const r = 0.0048 * (1 - i / 16); const s = group(tp, [0, 0, i ? -0.014 : 0]); const cg = new THREE.CylinderGeometry(r * 0.92, r, 0.016, 8); cg.rotateX(PI / 2); cg.translate(0, 0, -0.007);
    add(s, cg, fur2, [0, 0, 0], [0, 0, 0], 1, G); if (i === 9) add(s, new THREE.SphereGeometry(1, 12, 8), mat('#4a3424'), [0, 0, -0.016], [0, 0, 0], [0.007, 0.007, 0.018], G); tail.push(s); tp = s; }
  root.userData = { body, neck, head, nose, eyes, ears, tail, paws };
  return root;
}
export function poseGerbil(S, p) {
  const u = S.userData, tf = p.tf || 0, rear = p.rear || 0;
  u.body.rotation.x = -rear * 0.95; u.body.position.y = 0.042 + rear * 0.035;
  u.paws.slice(0, 2).forEach((pw, k) => { pw.position.y = rear * 0.068 + Math.max(0, Math.sin(tf * 9 + k)) * 0.004 * rear; pw.position.z = 0.042 - rear * 0.012; });
  u.neck.rotation.set((p.headX || 0) + rear * 0.85, p.headY || 0, p.headZ || 0);
  u.nose.scale.setScalar(1 + 0.22 * Math.max(0, Math.sin(tf * 22)) * (p.sniff ?? 1));
  u.ears.forEach((e, k) => { e.rotation.x = Math.max(0, Math.sin(tf * 3.1 + k * 1.3)) ** 8 * 0.45; });
  u.tail.forEach((s, i) => { s.rotation.y = Math.sin(tf * 1.8 - i * 0.45) * 0.12; s.rotation.x = i < 2 ? 0.45 - rear * 0.2 : -0.05; });
  const blink = Math.sin(tf * 1.2 + 0.4) > 0.985; u.eyes.forEach(e => e.scale.set(1, blink ? 0.15 : 1, 1));
}

// ---------- Frettchen (Iltisfarben: helles Fell mit dunklem Deckhaar, dunkle Beine/Schwanz, Maske) ----------
// Wird aufrecht aus dem Karton gezeigt: Körper als Kette nach oben (+y), Kopf oben schaut nach +z.
const ferFur = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e8d6b0'; g.fillRect(0, 0, w, h); let s = 23; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 1400; i++) { g.fillStyle = r() < 0.55 ? 'rgba(110,80,50,0.55)' : 'rgba(255,245,220,0.6)'; g.fillRect(r() * w, r() * h, 2, 6 + r() * 5); } });
export function makeFerret() {
  const G = { group: 'ferret' }, fur = new THREE.MeshLambertMaterial({ color: '#ffffff', map: ferFur() }), darkF = mat('#4a3426'), cream = mat('#fbf3e2'), mask = mat('#5a4030'),
    pink = mat('#f0a8a8'), eyeM = mat('#141018'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), earIn = mat('#f2c8bc');
  const root = new THREE.Group(); const segs = []; let parent = root;
  const R = [0.036, 0.034, 0.031, 0.028, 0.025];
  for (let i = 0; i < R.length; i++) { const s = new THREE.Group(); s.position.set(0, i ? 0.042 : 0, 0); parent.add(s);
    add(s, new THREE.SphereGeometry(1, 20, 14), fur, [0, 0.02, 0], [0, 0, 0], [R[i], 0.036, R[i] * 0.92], G);
    add(s, new THREE.SphereGeometry(1, 14, 10), cream, [0, 0.02, R[i] * 0.42], [0, 0, 0], [R[i] * 0.7, 0.03, R[i] * 0.55], G);   // heller Bauch/Brust
    segs.push(s); parent = s; }
  const top = segs[segs.length - 1];
  const neck = group(top, [0, 0.04, 0.004]); const head = group(neck, [0, 0, 0]);
  add(head, new THREE.SphereGeometry(1, 22, 16), fur, [0, 0.012, 0.006], [0, 0, 0], [0.03, 0.026, 0.034], G);
  add(head, new THREE.SphereGeometry(1, 16, 12), cream, [0, 0.004, 0.034], [0, 0, 0], [0.018, 0.015, 0.022], G);          // helle Schnauze
  add(head, new THREE.SphereGeometry(1, 14, 10), cream, [0, 0.028, 0.012], [0, 0, 0], [0.014, 0.008, 0.018], { ...G, cast: false });   // helle Stirn
  for (const sx of [-1, 1]) add(head, new THREE.SphereGeometry(1, 14, 10), mask, [sx * 0.015, 0.015, 0.024], [0, sx * 0.5, 0], [0.013, 0.009, 0.012], { group: 'ferretMask', cast: false });   // Maske
  const nose = add(head, new THREE.SphereGeometry(0.0055, 12, 10), pink, [0, 0.008, 0.055], [0, 0, 0], [1.2, 0.85, 1], G);
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.016, 0.017, 0.031]); add(e, new THREE.SphereGeometry(0.0058, 12, 10), eyeM, [0, 0, 0], [0, 0, 0], 1, G);
    add(e, new THREE.SphereGeometry(0.0019, 8, 6), white, [sx * 0.0012, 0.0024, 0.004], [0, 0, 0], 1, { ...G, cast: false }); return e; });
  const ears = [-1, 1].map(sx => { const e = group(head, [sx * 0.024, 0.03, -0.004], [0, sx * 0.3, -sx * 0.4]);
    add(e, new THREE.SphereGeometry(1, 14, 10), cream, [0, 0.006, 0], [0, 0, 0], [0.011, 0.01, 0.004], G); add(e, new THREE.SphereGeometry(1, 12, 8), earIn, [0, 0.006, 0.002], [0, 0, 0], [0.007, 0.0065, 0.0025], G); return e; });
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const wg = new THREE.CylinderGeometry(0.0005, 0.0005, 0.04, 4); wg.rotateZ(PI / 2); wg.translate(sx * 0.02, 0, 0);
    add(head, wg, mat('#f8f4ec'), [sx * 0.008, 0.004 + k * 0.003, 0.048], [0, sx * -0.25, (k - 1) * 0.18 * sx], 1, { group: 'ferretW', cast: false, noPass: true }); }
  // Vorderpfoten (dunkel) hängen über den Kartonrand
  const arms = [-1, 1].map(sx => { const a = group(segs[2], [sx * 0.026, 0.03, 0.02]);
    const ag = new THREE.CylinderGeometry(0.0085, 0.008, 0.05, 10); ag.translate(0, -0.025, 0); add(a, ag, darkF, [0, 0, 0], [0, 0, 0], 1, G);
    add(a, new THREE.SphereGeometry(1, 10, 8), darkF, [0, -0.052, 0.006], [0, 0, 0], [0.009, 0.006, 0.012], G); a.userData = { sx }; return a; });
  root.userData = { segs, neck, head, nose, eyes, ears, arms };
  return root;
}
// p: { tf, rise (0..1), headY, headX, headZ, sway, up (Aufrichten beim Namen) }
export function poseFerret(S, p) {
  const u = S.userData, tf = p.tf || 0, sway = p.sway ?? 1;
  u.segs.forEach((s, i) => { if (!i) return; s.rotation.z = Math.sin(tf * 1.3 - i * 0.5) * 0.06 * sway; s.rotation.x = (i === 4 ? 0.12 : 0.02) - (p.up || 0) * 0.04; });
  u.neck.rotation.set((p.headX || 0) + 0.15, p.headY || 0, p.headZ || 0);
  u.nose.scale.setScalar(1 + 0.2 * Math.max(0, Math.sin(tf * 20)));
  u.ears.forEach((e, k) => { e.rotation.x = Math.max(0, Math.sin(tf * 2.7 + k * 1.7)) ** 8 * 0.5; });
  u.arms.forEach(a => { a.rotation.set(-1.15 + Math.sin(tf * 3 + a.userData.sx) * 0.04, 0, a.userData.sx * 0.12); });
  const blink = Math.sin(tf * 1.05 + 0.7) > 0.985; u.eyes.forEach(e => e.scale.set(1, blink ? 0.15 : 1, 1));
}

// ---------- Kornnatter (Nils-Abfrage 17.12.): liegt eingerollt, Hals richtet sich auf, Kopf pendelt, Zunge züngelt ----------
const cornTex = () => { const t = canvasTex(1024, 64, (g, W, H) => { g.fillStyle = '#f29a52'; g.fillRect(0, 0, W, H);
  for (let x = 10; x < W; x += 46) { g.fillStyle = '#1a1a21'; g.beginPath(); g.ellipse(x + 14, H / 2, 17, 20, 0, 0, 7); g.fill(); g.fillStyle = '#d8442c'; g.beginPath(); g.ellipse(x + 14, H / 2, 14, 17, 0, 0, 7); g.fill();
    g.fillStyle = '#e0602e'; g.beginPath(); g.ellipse(x + 37, 6, 5, 5, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 37, H - 6, 5, 5, 0, 0, 7); g.fill(); } });
  t.wrapS = THREE.RepeatWrapping; return t; };
export function makeCornSnake() {
  const G = { group: 'corn' }, tex = cornTex(), skin = new THREE.MeshLambertMaterial({ color: '#ffffff', map: tex }), skinH = mat('#f29a52'), belly = mat('#f6e6c8'), eyeM = mat('#1a1214'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), tongueM = mat('#d8303a');
  const root = new THREE.Group(); const R = 0.017;
  // Spirale (2,2 Windungen) von außen nach innen, Schwanzspitze außen
  const pts = []; for (let i = 0; i <= 90; i++) { const u = i / 90, a = u * PI * 2 * 2.2, r = 0.13 - u * 0.085; pts.push(new THREE.Vector3(Math.cos(a) * r, R * (0.9 + 0.9 * u * u), Math.sin(a) * r)); }
  const curve = new THREE.CatmullRomCurve3(pts); const L = curve.getLength();
  const tg = new THREE.TubeGeometry(curve, 220, R, 14, false);
  { const p = tg.attributes.position, n = 221, m = 15; for (let i = 0; i < n; i++) { const u = i / (n - 1), s = Math.min(1, 0.25 + u * 4) ; const c = curve.getPointAt(u); for (let j = 0; j < m; j++) { const k = i * m + j; p.setXYZ(k, c.x + (p.getX(k) - c.x) * s, c.y + (p.getY(k) - c.y) * s, c.z + (p.getZ(k) - c.z) * s); } } tg.computeVertexNormals(); }
  tex.repeat.set(L / 1.0, 1);
  add(root, tg, skin, [0, 0, 0], [0, 0, 0], 1, G);
  // Hals: Kette aus 9 Segmenten ab dem inneren Ende
  const end = curve.getPointAt(1), dir = curve.getTangentAt(1);
  const neckBase = group(root, [end.x, end.y, end.z]); neckBase.rotation.y = Math.atan2(dir.x, dir.z);
  const segs = []; let pp = neckBase;
  for (let i = 0; i < 9; i++) { const s = group(pp, [0, 0, i ? 0.02 : 0]); const rr = R * (1 - i * 0.025); const cg = new THREE.CylinderGeometry(rr, rr, 0.024, 14); cg.rotateX(PI / 2); cg.translate(0, 0, 0.01);
    add(s, cg, skin, [0, 0, 0], [0, 0, 0], 1, G); add(s, new THREE.SphereGeometry(rr, 12, 8), skin, [0, 0, 0], [0, 0, 0], 1, G); segs.push(s); pp = s; }
  const head = group(pp, [0, 0, 0.022]); head.scale.setScalar(1.3);
  add(head, new THREE.SphereGeometry(1, 20, 14), skinH, [0, 0.002, 0.016], [0, 0, 0], [0.019, 0.012, 0.028], G);
  add(head, new THREE.SphereGeometry(1, 14, 10), belly, [0, -0.005, 0.018], [0, 0, 0], [0.016, 0.006, 0.024], { ...G, cast: false });
  add(head, new THREE.SphereGeometry(1, 12, 8), mat('#d8442c'), [0, 0.011, 0.01], [0, 0, 0], [0.012, 0.003, 0.012], { ...G, cast: false });   // Kopfzeichnung
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.0145, 0.006, 0.026]); add(e, new THREE.SphereGeometry(0.0058, 12, 10), eyeM, [0, 0, 0], [0, 0, 0], 1, G); add(e, new THREE.SphereGeometry(0.0019, 8, 6), white, [sx * 0.001, 0.0024, 0.004], [0, 0, 0], 1, { ...G, cast: false }); return e; });
  const tongue = group(head, [0, -0.002, 0.042]);
  for (const sx of [-1, 1]) { const f = new THREE.CylinderGeometry(0.0011, 0.0013, 0.016, 5); f.rotateX(PI / 2); f.translate(0, 0, 0.008); add(tongue, f, tongueM, [sx * 0.0012, 0, 0], [0, sx * 0.35, 0], 1, { group: 'cornT', cast: false }); }
  const tb = new THREE.CylinderGeometry(0.0016, 0.0018, 0.012, 6); tb.rotateX(PI / 2); add(tongue, tb, tongueM, [0, 0, -0.004], [0, 0, 0], 1, { group: 'cornT', cast: false });
  root.userData = { segs, head, eyes, tongue, neckBase };
  return root;
}
// p: { tf, up (0..1 Aufrichten beim Namen), sway }
export function poseCornSnake(S, p) {
  const u = S.userData, tf = p.tf || 0, up = p.up || 0;
  const rise = 0.55 + 0.45 * up;
  u.segs.forEach((s, i) => { const k = i / 8;
    s.rotation.x = i < 4 ? -0.32 * rise : (i < 6 ? 0.22 * rise : 0.3 * rise);
    s.rotation.y = Math.sin(tf * 1.6 - i * 0.6) * 0.1 * (p.sway ?? 1) * (0.4 + k); });
  u.head.rotation.set(0.25 * rise - 0.12 + Math.sin(tf * 1.1) * 0.06, Math.sin(tf * 0.8) * 0.25, 0);
  const fl = Math.max(0, Math.sin(tf * 5.5)) * (Math.sin(tf * 1.3) > 0 ? 1 : 0);
  u.tongue.scale.set(1, 1, Math.max(0.001, fl)); u.tongue.visible = fl > 0.05; u.tongue.rotation.x = Math.sin(tf * 30) * 0.15;
  const blink = false; u.eyes.forEach(e => e.scale.set(1, 1, 1));
}

// ---------- Kanarienvogel (Nils-Abfrage 18.12.): sitzt auf einer Sitzstange, Kopf neigt/dreht sich, flattert beim Namen, singt ----------
export function makeCanary() {
  const G = { group: 'canary' }, y1 = mat('#ffd83a'), y2 = mat('#f2c22a'), y3 = mat('#ffe680'), beakM = mat('#f2a04a'), eyeM = mat('#141018'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), legM = mat('#e8a8a0'), wood = mat('#b07a48'), woodD = mat('#8a5a32');
  const root = new THREE.Group();
  // Ständer: Fuß, Pfosten, Sitzstange
  add(root, new THREE.CylinderGeometry(0.075, 0.085, 0.02, 24).translate(0, 0.01, 0), woodD, [0, 0, 0], [0, 0, 0], 1, { group: 'perchB' });
  add(root, new THREE.CylinderGeometry(0.008, 0.01, 0.13, 10).translate(0, 0.065, 0), wood, [0, 0.02, 0], [0, 0, 0], 1, { group: 'perchP' });
  add(root, new THREE.CylinderGeometry(0.008, 0.008, 0.16, 10), wood, [0, 0.152, 0], [0, 0, PI / 2], 1, { group: 'perchS' });
  const bird = group(root, [0, 0.16, 0]);
  const body = group(bird, [0, 0.0, 0]);
  add(body, new THREE.SphereGeometry(1, 24, 16), y1, [0, 0.04, 0], [-0.45, 0, 0], [0.034, 0.036, 0.046], G);
  add(body, new THREE.SphereGeometry(1, 18, 12), y3, [0, 0.032, 0.014], [-0.45, 0, 0], [0.026, 0.028, 0.032], G);      // helle Brust
  const wings = [-1, 1].map(sx => { const w = group(body, [sx * 0.03, 0.055, -0.004], [0, 0, 0]);
    add(w, new THREE.SphereGeometry(1, 16, 10), y2, [0, -0.012, -0.02], [-0.6, 0, 0], [0.009, 0.024, 0.04], G);
    for (let k = 0; k < 3; k++) add(w, new THREE.BoxGeometry(0.003, 0.004, 0.02), mat('#d8a820'), [sx * 0.008, -0.02 - k * 0.008, -0.04 - k * 0.004], [-0.6, 0, 0], 1, { group: 'canaryW', cast: false });
    w.userData.sx = sx; return w; });
  const tail = group(body, [0, 0.022, -0.04], [0.9, 0, 0]);
  for (const s of [-1, 0, 1]) add(tail, new THREE.BoxGeometry(0.014, 0.003, 0.05), y2, [s * 0.008, 0, -0.024], [0, s * 0.15, 0], 1, G);
  const neck = group(body, [0, 0.074, 0.012]); const head = group(neck, [0, 0, 0]);
  add(head, new THREE.SphereGeometry(0.027, 22, 16), y1, [0, 0.012, 0.004], [0, 0, 0], 1, G);
  const beakU = add(head, new THREE.ConeGeometry(0.008, 0.02, 12).rotateX(PI / 2).translate(0, 0, 0.01), beakM, [0, 0.01, 0.026], [0, 0, 0], 1, G);
  const beakL = group(head, [0, 0.006, 0.024]); add(beakL, new THREE.ConeGeometry(0.006, 0.014, 12).rotateX(PI / 2).translate(0, 0, 0.007), mat('#e08a3a'), [0, 0, 0], [0, 0, 0], 1, G);
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.019, 0.017, 0.014]); add(e, new THREE.SphereGeometry(0.0055, 12, 10), eyeM, [0, 0, 0], [0, 0, 0], 1, G);
    add(e, new THREE.SphereGeometry(0.0018, 8, 6), white, [sx * 0.0018, 0.002, 0.003], [0, 0, 0], 1, { ...G, cast: false }); return e; });
  for (const sx of [-1, 1]) { add(bird, new THREE.CylinderGeometry(0.002, 0.002, 0.018, 6).translate(0, 0.009, 0), legM, [sx * 0.012, 0.0, 0.004], [0, 0, 0], 1, { group: 'canaryL', cast: false });
    for (const a of [-0.5, 0, 0.5]) add(bird, new THREE.CylinderGeometry(0.0015, 0.0015, 0.014, 6).rotateX(PI / 2).translate(0, 0, 0.007), legM, [sx * 0.012, 0.0, 0.004], [0, a, 0], 1, { group: 'canaryL', cast: false }); }
  root.userData = { bird, body, wings, tail, neck, head, beakL, eyes };
  return root;
}
// p: { tf, up (Name genannt: flattert, hüpft), sing }
export function poseCanary(S, p) {
  const u = S.userData, tf = p.tf || 0, up = p.up || 0;
  u.bird.position.y = 0.16 + Math.max(0, Math.sin(tf * 2.3)) ** 12 * 0.02 + up * Math.abs(Math.sin(tf * 9)) * 0.012;
  u.head.rotation.set(Math.sin(tf * 0.9) * 0.1, Math.sin(tf * 0.7) * 0.6 * (1 - up * 0.6), Math.sin(tf * 1.3 + 0.5) * 0.3);
  u.wings.forEach(w => { w.rotation.z = w.userData.sx * up * (0.3 + 0.6 * Math.abs(Math.sin(tf * 22))); });
  u.tail.rotation.x = 0.9 + Math.sin(tf * 3.1) * 0.08;
  u.beakL.rotation.x = Math.max(p.sing || 0, up * 0.6) * Math.max(0, Math.sin(tf * 16)) * 0.5;
  const blink = Math.sin(tf * 1.2 + 0.3) > 0.985; u.eyes.forEach(e => e.scale.set(1, blink ? 0.15 : 1, 1));
}

// ---------- Zwergkaninchen (Nils-Abfrage 19.12.): schaut aus dem Karton, Pfoten auf dem Rand, Nase zuckt, Ohren drehen sich ----------
const bunnyFur = (base, dark) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 1400; i++) { const x = (i * 97.13) % W, y = (i * 53.71) % H; g.fillStyle = i % 3 ? dark : 'rgba(255,255,255,0.18)'; g.fillRect(x, y, 1.5, 4); } });
export function makeBunny() {
  const G = { group: 'bunny' }, furT = bunnyFur('#c89a6a', 'rgba(120,80,45,0.35)'), fur = new THREE.MeshLambertMaterial({ color: '#ffffff', map: furT }), furL = mat('#f3e8da'), pink = mat('#f2a8b2'), eyeM = mat('#1a1214'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), earIn = mat('#f0b8b8');
  const root = new THREE.Group(); const body = group(root, [0, 0, 0]);
  add(body, new THREE.SphereGeometry(1, 24, 18), fur, [0, 0.05, -0.012], [0.25, 0, 0], [0.05, 0.052, 0.058], G);
  add(body, new THREE.SphereGeometry(1, 18, 12), furL, [0, 0.042, 0.03], [0.2, 0, 0], [0.032, 0.036, 0.024], G);           // helle Brust
  const paws = [-1, 1].map(sx => { const p = group(body, [sx * 0.022, 0.03, 0.04]); add(p, new THREE.SphereGeometry(1, 12, 8), furL, [0, 0, 0.008], [0, 0, 0], [0.012, 0.01, 0.018], G); return p; });
  add(body, new THREE.SphereGeometry(0.016, 12, 10), furL, [0, 0.04, -0.07], [0, 0, 0], 1, G);                              // Stummelschwanz
  const neck = group(body, [0, 0.085, 0.022]); const head = group(neck, [0, 0, 0]);
  add(head, new THREE.SphereGeometry(1, 24, 18), fur, [0, 0.022, 0.008], [0, 0, 0], [0.035, 0.032, 0.036], G);
  add(head, new THREE.SphereGeometry(1, 16, 12), furL, [0, 0.01, 0.034], [0, 0, 0], [0.019, 0.015, 0.014], G);                 // Schnauze
  const nose = add(head, new THREE.SphereGeometry(1, 12, 8), pink, [0, 0.016, 0.047], [0, 0, 0], [0.0055, 0.004, 0.003], { ...G, cast: false });
  for (const sx of [-1, 1]) add(head, new THREE.SphereGeometry(1, 12, 8), fur, [sx * 0.022, 0.012, 0.014], [0, 0, 0], [0.016, 0.017, 0.016], G);   // Backen
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.024, 0.032, 0.024]); add(e, new THREE.SphereGeometry(0.0075, 14, 10), eyeM, [0, 0, 0], [0, 0, 0], 1, G);
    add(e, new THREE.SphereGeometry(0.0024, 8, 6), white, [sx * 0.0015, 0.003, 0.0055], [0, 0, 0], 1, { ...G, cast: false }); return e; });
  const ears = [-1, 1].map(sx => { const e = group(head, [sx * 0.014, 0.048, -0.004], [-0.15, 0, sx * 0.22]);
    add(e, new THREE.SphereGeometry(1, 16, 12), fur, [0, 0.032, 0], [0, 0, 0], [0.0115, 0.036, 0.0065], { group: 'bunnyE' + sx });
    add(e, new THREE.SphereGeometry(1, 12, 10), earIn, [0, 0.032, 0.004], [0, 0, 0], [0.007, 0.03, 0.003], { group: 'bunnyE' + sx, cast: false });
    e.userData.sx = sx; return e; });
  for (const sx of [-1, 1]) for (const a of [-0.25, 0.05, 0.3]) add(head, new THREE.CylinderGeometry(0.0004, 0.0004, 0.035, 4).rotateZ(PI / 2), mat('#f6f2ea'), [sx * 0.024, 0.012 + a * 0.01, 0.042], [0, sx * 0.3, a], 1, { group: 'bunnyW', cast: false });
  root.userData = { body, head, neck, ears, eyes, nose, paws };
  return root;
}
// p: { tf, up (Name genannt: Ohren hoch, Kopf hebt sich), peek (0 = im Karton, 1 = schaut heraus) }
export function poseBunny(S, p) {
  const u = S.userData, tf = p.tf || 0, up = p.up || 0, pk = p.peek ?? 1;
  u.body.position.y = -0.09 * (1 - pk) + up * 0.012;
  u.head.rotation.set(-0.05 - up * 0.15 + Math.sin(tf * 1.1) * 0.05, Math.sin(tf * 0.75) * 0.45 * (1 - up * 0.7), Math.sin(tf * 0.9 + 1) * 0.08);
  u.ears.forEach((e, k) => { e.rotation.x = -0.15 - up * 0.2 + Math.sin(tf * 2.1 + k * 1.7) * 0.08; e.rotation.y = Math.sin(tf * 1.4 + k) * 0.35; });
  u.nose.scale.set(0.0055 * (1 + 0.25 * Math.max(0, Math.sin(tf * 18))), 0.004, 0.003);
  u.paws.forEach((q, k) => { q.position.y = 0.03 + up * 0.01 * Math.abs(Math.sin(tf * 6 + k)); });
  const blink = Math.sin(tf * 1.0 + 1.3) > 0.985; u.eyes.forEach(e => e.scale.set(1, blink ? 0.15 : 1, 1));
}
