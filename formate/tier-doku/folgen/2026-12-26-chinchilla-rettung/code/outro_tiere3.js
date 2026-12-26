// Outro-Tiere ab Folge 8 (Telefon-Abfrage Igel vs. Wellensittich): Igel (neu, nach Videos/01 Igel/igel.js verfeinert) + Wellensittich (aus folgen/2026-12-08-wellensittich, makeBudgie/poseBudgie).
import * as THREE from 'three';
import { mat, add as add0, group, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const PI = Math.PI;
// ---------------- Igel (+z = vorne, Boden y = 0, Länge ~0,22 m) ----------------
const spineTex = () => canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#7a5a42'; g.fillRect(0, 0, w, h); const r = rng(12);
  for (let i = 0; i < 1500; i++) { const x = r() * w, y = r() * h; g.strokeStyle = ['#4a3426', '#d9c4a2', '#5e4433', '#efe2c8', '#3a2a20'][i % 5]; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + 13); g.stroke(); } });
export function makeIgel(key = 'igel') {
  const G = { group: key }, root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const spine = new THREE.MeshLambertMaterial({ map: spineTex() }), tan = mat('#e8cba4'), tanD = mat('#d4b088'), dark = mat('#1d1c22'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const shell = add(body, new THREE.SphereGeometry(0.1, 32, 24), spine, [0, 0.075, -0.012], 0, [1.0, 0.78, 1.22], G);
  const spikeM = mat('#5a4030'), spikeL = mat('#e9dcc4'), r = rng(3);
  for (let i = 0; i < 90; i++) { const u = r() * PI * 2, v = 0.1 + r() * 1.2, n = new THREE.Vector3(Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u));
    if (n.z > 0.5 || n.y < -0.1) continue;
    const p = new THREE.Vector3(n.x * 0.1, n.y * 0.078 + 0.075, n.z * 0.122 - 0.012);
    const s = add(body, new THREE.ConeGeometry(0.008, 0.045, 5), i % 4 ? spikeM : spikeL, [p.x, p.y, p.z], 0, 1, { ...G, cast: false });
    s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(n.x, n.y * 0.8 + 0.3, n.z - 0.45).normalize()); }
  const face = new THREE.Group(); face.position.set(0, 0.06, 0.095); body.add(face);
  add(face, new THREE.SphereGeometry(0.056, 26, 18), tan, [0, 0, 0], 0, [1, 0.88, 1.1], G);
  add(face, new THREE.SphereGeometry(0.03, 18, 12), tan, [0, -0.01, 0.055], 0, [0.85, 0.75, 1.35], G);
  const nose = add(face, new THREE.SphereGeometry(0.011, 12, 10), dark, [0, -0.008, 0.094], 0, 1, G);
  const eyes = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * 0.027, 0.018, 0.04); e.rotation.y = s * 0.45; face.add(e);
    add(e, new THREE.SphereGeometry(0.011, 14, 10), dark, [0, 0, 0], 0, [1, 1.12, 0.7], G);
    add(e, new THREE.SphereGeometry(0.0035, 8, 6), white, [s * -0.002, 0.004, 0.007], 0, 1, { ...G, cast: false }); return e; });
  [-1, 1].forEach(s => add(face, new THREE.SphereGeometry(0.014, 12, 10), tanD, [s * 0.04, 0.042, -0.008], 0, [1, 1, 0.55], G));
  [-1, 1].forEach(s => add(face, new THREE.SphereGeometry(0.009, 10, 8), mat('#f0b4b0'), [s * 0.033, -0.012, 0.03], 0, [1, 0.6, 0.6], { ...G, cast: false }));
  const legs = [[-0.05, 0.06], [0.05, 0.06], [-0.05, -0.06], [0.05, -0.06]].map(([x, z]) => add(body, new THREE.SphereGeometry(0.018, 12, 10), mat('#6e5240'), [x, 0.014, z], 0, [1, 0.8, 1.3], G));
  root.userData = { body, shell, face, nose, eyes, legs };
  return root;
}
// p: { tf, walk, sniff, look, up, roll, ph }
export function poseIgel(h, p = {}) {
  const u = h.userData, tf = p.tf || 0, ph = p.ph || 0, sn = p.sniff || 0, up = p.up || 0;
  u.body.position.y = Math.abs(Math.sin((p.walk || 0) * PI * 2)) * 0.008;
  u.body.rotation.x = -up * 0.3;
  u.face.rotation.set(-up * 0.2 + Math.sin(tf * 9 + ph) * 0.05 * sn, (p.look || 0), 0);
  u.nose.scale.setScalar(1 + 0.25 * sn * Math.max(0, Math.sin(tf * 18 + ph)));
  u.shell.scale.set(1.0, 0.78 + 0.02 * Math.sin(tf * 2 + ph), 1.22);
  const blink = Math.sin(tf * 1.2 + ph * 3) > 0.987; u.eyes.forEach(e => e.scale.set(1, blink ? 0.15 : 1, 1));
}
const BIRDS_ADD = 1;
// ---------------- Wellensittich (+z = vorne, Wurzel = Füße auf der Stange, Höhe ~14 cm + Schwanz) ----------------
export const BIRDS = {
  a: { body: '#79c94a', belly: '#8ed65a', face: '#f4e04d', wing: '#f1e27a', tail: '#2f6f73', cere: '#5b7fd6', cheek: '#4d5fc0' },
  b: { body: '#5fa8e8', belly: '#74b8f0', face: '#f7f7f2', wing: '#f4f4f0', tail: '#2f4f8f', cere: '#5b7fd6', cheek: '#4d5fc0' },
};
function headTex(c) {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = c.face; g.fillRect(0, 0, w, h);
    // Wellenmuster auf Scheitel/Nacken (hinten u≈0.75, oben)
    g.strokeStyle = '#26232a'; g.lineWidth = 7; g.lineCap = 'round';
    for (let row = 0; row < 7; row++) { const y = 18 + row * 17; const ext = row < 2 ? 1 : 0.62;
      for (let x = 0; x < w; x += 34) { const u = (x / w + 0.75) % 1; const dist = Math.min(Math.abs(u - 0.25), 1 - Math.abs(u - 0.25));
        if (dist < 0.5 - 0.5 * ext + 0.13) continue; g.beginPath(); g.arc(x + 17, y, 13, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); } }
    const cx = w * 0.25;
    // Kehlpunkte + violette Wangenflecken
    g.fillStyle = '#1a1a21'; for (const dx of [-0.045, 0, 0.045]) { g.beginPath(); g.ellipse(cx + dx * w, h * 0.83, 9, 8, 0, 0, 7); g.fill(); }
    g.fillStyle = c.cheek; for (const dx of [-0.11, 0.11]) { g.beginPath(); g.ellipse(cx + dx * w, h * 0.7, 14, 16, 0, 0, 7); g.fill(); }
  });
}
function wingTex(c) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = c.wing; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#26232a'; g.lineWidth = 9; g.lineCap = 'round';
    for (let row = 0; row < 7; row++) for (let x = (row % 2) * 20; x < w + 20; x += 40) { g.beginPath(); g.arc(x, 20 + row * 36, 17, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); }
  });
}
export function makeBudgie(key) {
  const c = BIRDS[key], G = { group: 'bird' + key };
  const root = new THREE.Group();
  const tilt = new THREE.Group(); root.add(tilt);
  const body = new THREE.Group(); body.position.set(0, 0.052, 0); tilt.add(body);
  const bodyM = mat(c.body), wingM = new THREE.MeshLambertMaterial({ map: wingTex(c) });
  const torso = new THREE.Group(); body.add(torso);
  add(torso, new THREE.SphereGeometry(1, 24, 18), bodyM, [0, 0, 0], [0.3, 0, 0], [0.031, 0.05, 0.034], G);
  add(torso, new THREE.SphereGeometry(1, 20, 14), mat(c.belly), [0, -0.006, 0.01], [0.3, 0, 0], [0.027, 0.04, 0.028], G);
  // Schwanz (lang, schmal, nach hinten unten)
  const tail = new THREE.Group(); tail.position.set(0, -0.03, -0.022); tail.rotation.x = -0.75; body.add(tail);
  { const tg = new THREE.CylinderGeometry(0.011, 0.004, 0.1, 10); tg.translate(0, -0.05, 0); tg.scale(1, 1, 0.35); add(tail, tg, mat(c.tail), [0, 0, 0], 0, 1, G);
    const tg2 = new THREE.CylinderGeometry(0.005, 0.002, 0.125, 8); tg2.translate(0, -0.0625, 0); tg2.scale(1, 1, 0.4); add(tail, tg2, mat(c.tail), [0, 0, -0.002], 0, 1, G); }
  // Kopf
  const head = new THREE.Group(); head.position.set(0, 0.056, 0.016); body.add(head);
  add(head, new THREE.SphereGeometry(0.027, 26, 18), new THREE.MeshLambertMaterial({ map: headTex(c) }), [0, 0, 0], 0, 1, G);
  const beak = add(head, new THREE.ConeGeometry(0.008, 0.017, 12), mat('#e8d6a0'), [0, -0.006, 0.025], [2.45, 0, 0], 1, G);
  add(head, new THREE.SphereGeometry(1, 12, 8), mat(c.cere), [0, 0.004, 0.024], 0, [0.009, 0.005, 0.006], G);
  const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.019, 0.006, 0.014); e.rotation.y = s * 0.85; head.add(e);
    add(e, new THREE.SphereGeometry(0.0075, 14, 10), mat('#f4f1ea'), [0, 0, 0], 0, [1, 1, 0.55], G);
    add(e, new THREE.SphereGeometry(0.0055, 12, 8), mat('#16141a'), [0, 0, 0.002], 0, [1, 1, 0.6], G);
    add(e, new THREE.SphereGeometry(0.0018, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [s * 0.0012, 0.0022, 0.0055], 0, 1, { ...G, cast: false }); eyes.push(e); }
  // Flügel (Drehpunkt an der Schulter)
  const wings = [-1, 1].map(s => { const wg = new THREE.Group(); wg.position.set(s * 0.026, 0.028, -0.006); wg.rotation.x = 0.3; body.add(wg);
    const geo = new THREE.SphereGeometry(1, 18, 12); geo.translate(0, -1, 0);
    add(wg, geo, wingM, [0, 0, 0], 0, [0.009, 0.042, 0.025], G); wg.userData.s = s; return wg; });
  // Füße
  const feet = [-1, 1].map(s => { const f = new THREE.Group(); f.position.set(s * 0.012, 0.004, 0.004); tilt.add(f);
    add(f, new THREE.SphereGeometry(1, 10, 8), mat('#c9a2a8'), [0, 0, 0.004], 0, [0.005, 0.006, 0.012], G);
    add(f, new THREE.CylinderGeometry(0.003, 0.003, 0.03, 6), mat('#c9a2a8'), [0, 0.016, -0.004], 0, 1, G); return f; });
  root.userData = { tilt, body, torso, head, beak, eyes, wings, feet, tail };
  return root;
}
// p: { x, y, z, rot, tf, fly, puff, spread, peck, sing, shake, head, look, tiltH, scale, show, dusty }
export function poseBudgie(B, p) {
  const u = B.userData, tf = p.tf || 0;
  B.visible = p.show !== 0;
  B.position.set(p.x, p.y, p.z); B.rotation.set(0, p.rot || 0, 0); B.scale.setScalar(p.scale || 1);
  const fly = p.fly || 0, puff = p.puff || 0, spread = p.spread || 0, sh = p.shake || 0;
  const bob = Math.sin(tf * 5.3 + (p.ph || 0)) * 0.002;
  u.tilt.rotation.set(fly * 1.15, 0, sh * Math.sin(tf * 26) * 0.25);
  u.tilt.position.y = fly * 0.03;
  u.body.position.y = 0.052 + bob - puff * 0.004;
  u.torso.scale.set(1 + puff * 0.32, 1 + puff * 0.12, 1 + puff * 0.3);
  const peck = (p.peck || 0) * Math.max(0, Math.sin(tf * 7 + (p.ph || 0)));
  const sing = (p.sing || 0) * Math.sin(tf * 11 + (p.ph || 0));
  u.head.position.set(0, 0.056 - puff * 0.008 + sing * 0.002, 0.016 + puff * 0.004);
  u.head.rotation.set((p.head || 0) + peck * 0.9 - fly * 0.9 + sing * 0.12 + puff * 0.15, (p.look || 0) + Math.sin(tf * 1.7 + (p.ph || 0)) * 0.12 * (1 - fly), (p.tiltH || 0));
  const flap = fly > 0.01 ? Math.sin(tf * 30 + (p.ph || 0)) : 0;
  const spr = spread ? Math.sin(tf * 22 + (p.ph || 0)) : 0;
  u.wings.forEach(w => { const s = w.userData.s;
    const ang = fly * (1.45 + 0.75 * flap) + spread * (1.25 + 0.35 * spr) + sh * (0.35 + 0.25 * Math.sin(tf * 26)) + puff * 0.12;
    w.rotation.set(0.3 - fly * 0.3, 0, s * ang); });
  u.tail.rotation.x = -0.75 + fly * 0.35 + sh * Math.sin(tf * 20) * 0.15;
  u.feet.forEach(f => f.visible = fly < 0.5);
  const blink = (Math.sin(tf * 1.3 + (p.ph || 0) * 3) > 0.985) ? 1 : 0;
  u.eyes.forEach(e => e.scale.set(1, blink ? 0.15 : 1, 1));
}
