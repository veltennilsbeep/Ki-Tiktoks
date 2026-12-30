// Tier-Doku Rettungs-Reihe #10 – Igel (Haupttier). Nach makeIgel aus outro_tiere3.js, erweitert:
// einrollen (roll 0..1 → Stachelkugel), zunehmen (fat 0..1 = 300 → 600 g), laufen, wühlen, fressen, schlafen.
// +z = vorne, Boden y = 0, Länge ~0,24 m (fat 0).
import * as THREE from 'three';
import { mat, add as add0, group, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const PI = Math.PI;
const spineTex = () => canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#6e5038'; g.fillRect(0, 0, w, h); const r = rng(12);
  for (let i = 0; i < 5200; i++) { const x = r() * w, y = r() * h; g.strokeStyle = ['#3e2c20', '#dcc8a6', '#563e2e', '#f0e4cc', '#2f2219', '#8a6a4e'][i % 6]; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 22); g.stroke(); } });
const faceTex = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e6c7a0'; g.fillRect(0, 0, w, h); const r = rng(5);
  for (let i = 0; i < 900; i++) { g.strokeStyle = ['#d4b088', '#f2dcbc', '#cfa67e'][i % 3]; g.lineWidth = 2; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + 2, y + 6); g.stroke(); } });
export function makeIgelHQ(key = 'igel') {
  const G = { group: key }, root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const spine = new THREE.MeshLambertMaterial({ map: spineTex() }), tan = new THREE.MeshLambertMaterial({ map: faceTex() }), tanD = mat('#c99d74'), dark = mat('#1d1c22'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  // Stachelkleid: Kugel + Stacheln (als Gruppe, damit sie beim Einrollen/Zunehmen mitgehen)
  const coat = new THREE.Group(); coat.position.set(0, 0.078, -0.012); body.add(coat);
  const shell = add(coat, new THREE.SphereGeometry(0.1, 36, 26), spine, [0, 0, 0], 0, [1.0, 0.8, 1.22], G);
  const spikeM = mat('#4e3828'), spikeL = mat('#ecdfc6'), spikeT = mat('#2e2219'), r = rng(3);
  const spikes = [];
  for (let i = 0; i < 260; i++) { const u = r() * PI * 2, v = 0.08 + r() * 1.55, n = new THREE.Vector3(Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u));
    const front = n.z > 0.55, under = n.y < -0.05; if (under && n.y < -0.45) continue;
    const p = new THREE.Vector3(n.x * 0.098, n.y * 0.079, n.z * 0.12);
    const len = 0.03 + r() * 0.02, s = add(coat, new THREE.ConeGeometry(0.0055, len, 5).translate(0, len / 2, 0), [spikeM, spikeL, spikeM, spikeT][i % 4], [p.x, p.y, p.z], 0, 1, { ...G, cast: false });
    s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(n.x, n.y * 0.8 + 0.3, n.z - 0.5).normalize());
    s.userData = { n, front: front || under, q0: s.quaternion.clone(), q1: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n.clone().normalize()) };
    if (front || under) s.visible = false; spikes.push(s); }
  // Gesicht
  const face = new THREE.Group(); face.position.set(0, 0.062, 0.098); body.add(face);
  add(face, new THREE.SphereGeometry(0.056, 28, 20), tan, [0, 0, 0], 0, [1, 0.88, 1.1], G);
  const snout = add(face, new THREE.SphereGeometry(0.03, 20, 14), tan, [0, -0.01, 0.056], 0, [0.85, 0.75, 1.4], G);
  const nose = add(face, new THREE.SphereGeometry(0.0115, 14, 10), dark, [0, -0.008, 0.097], 0, 1, G);
  const eyes = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * 0.027, 0.018, 0.04); e.rotation.y = s * 0.45; face.add(e);
    add(e, new THREE.SphereGeometry(0.0115, 16, 12), dark, [0, 0, 0], 0, [1, 1.12, 0.7], G);
    add(e, new THREE.SphereGeometry(0.0036, 8, 6), white, [s * -0.002, 0.004, 0.007], 0, 1, { ...G, cast: false }); return e; });
  const ears = [-1, 1].map(s => add(face, new THREE.SphereGeometry(0.014, 12, 10), tanD, [s * 0.04, 0.042, -0.008], 0, [1, 1, 0.55], G));
  [-1, 1].forEach(s => add(face, new THREE.SphereGeometry(0.009, 10, 8), mat('#f0b4b0'), [s * 0.033, -0.012, 0.03], 0, [1, 0.6, 0.6], { ...G, cast: false }));
  const mouth = add(face, new THREE.SphereGeometry(0.006, 10, 8), mat('#7a3a3a'), [0, -0.026, 0.07], 0, [1.4, 0.5, 0.8], { ...G, cast: false });
  // Beine (Pfoten mit Krallen-Andeutung)
  const legM = mat('#5e4434');
  const legs = [[-0.05, 0.06], [0.05, 0.06], [-0.05, -0.06], [0.05, -0.06]].map(([x, z], k) => { const L = group(body, [x, 0.03, z]);
    add(L, new THREE.SphereGeometry(0.018, 12, 10), legM, [0, -0.016, 0], 0, [1, 0.85, 1.35], G);
    for (let c = -1; c <= 1; c++) add(L, new THREE.SphereGeometry(0.0035, 6, 5), mat('#d8cfc0'), [c * 0.008, -0.028, 0.02], 0, [1, 0.8, 1.6], { ...G, cast: false });
    L.userData = { x, z, k }; return L; });
  root.userData = { body, coat, shell, spikes, face, snout, nose, eyes, ears, legs, mouth };
  return root;
}
// p: { x, y, z, rot, tf, walk, sniff, look, up, roll, fat, chew, sleep, dig, show, ph, scale }
export function poseIgelHQ(h, p = {}) {
  const u = h.userData, tf = p.tf || 0, ph = p.ph || 0, sn = p.sniff ?? 0.6, up = p.up || 0, roll = p.roll || 0, fat = p.fat || 0, walk = p.walk || 0, dig = p.dig || 0;
  h.visible = (p.show ?? 1) > 0.5;
  h.position.set(p.x || 0, p.y || 0, p.z || 0); h.rotation.set(0, p.rot || 0, 0); h.scale.setScalar(p.scale || 1);
  const step = tf * 9 + ph, gait = walk > 0 ? Math.sin(step) : 0;
  // Körper: zunehmen = breiter/höher; einrollen = Kugel, Gesicht verschwindet
  const fx = 1 + 0.3 * fat, fy = 1 + 0.22 * fat;
  u.coat.scale.set(fx * (1 - 0.03 * roll), fy * (1 + 0.14 * roll) * (1 + 0.015 * Math.sin(tf * 2 + ph) * (1 - roll)), (1 + 0.08 * fat) * (1 - 0.22 * roll));
  u.coat.position.set(0, 0.078 * fy + roll * 0.018, -0.012 + roll * 0.02);
  u.body.position.y = Math.abs(gait) * 0.006 * walk;
  u.body.rotation.x = -up * 0.3 + dig * 0.16;
  u.spikes.forEach(s => { const d = s.userData; if (d.front) s.visible = roll > 0.35; s.quaternion.copy(d.q0).slerp(d.q1, roll * 0.8 + (p.bristle || 0) * 0.5); });
  const tuck = Math.min(1, roll * 1.25);
  u.face.position.set(0, 0.062 * fy - tuck * 0.03, 0.098 + 0.012 * fat - tuck * 0.085);
  u.face.scale.setScalar(Math.max(0.001, 1 - tuck * 0.75));
  u.face.visible = tuck < 0.97;
  const digS = dig ? Math.sin(tf * 7 + ph) * 0.35 * dig : 0;
  u.face.rotation.set(-up * 0.2 + dig * 0.55 + Math.sin(tf * 9 + ph) * 0.05 * sn + (p.chew || 0) * Math.max(0, Math.sin(tf * 14)) * 0.08, (p.look || 0) + digS, 0);
  u.nose.scale.setScalar(1 + 0.25 * sn * Math.max(0, Math.sin(tf * 18 + ph)));
  u.mouth.scale.set(1.4, 0.5 + (p.chew || 0) * 0.9 * Math.max(0, Math.sin(tf * 14)), 0.8);
  const sl = p.sleep || 0, blink = Math.sin(tf * 1.2 + ph * 3) > 0.987;
  u.eyes.forEach(e => e.scale.set(1, sl > 0.5 ? 0.1 : blink ? 0.15 : 1, 1));
  u.legs.forEach((L, k) => { const d = L.userData, side = (k === 0 || k === 3) ? 1 : -1;
    L.position.set(d.x * fx * (1 - 0.4 * roll), 0.03 * (1 + 0.3 * roll) + Math.max(0, gait * side) * 0.012 * walk, d.z * (1 - 0.6 * roll) + gait * side * 0.014 * walk);
    L.visible = roll < 0.6; L.scale.setScalar(Math.max(0.001, 1 - roll * 0.6)); });
}
// Kopfposition (Weltkoordinaten) für Kamera/Overlay
export function igelHead(c) { const s = c.scale || 1, f = (0.15 + 0.012 * (c.fat || 0)) * s * (1 - 0.6 * (c.roll || 0)); return [c.x + Math.sin(c.rot || 0) * f, (c.y || 0) + (0.07 - 0.02 * (c.roll || 0) - 0.02 * (c.dig || 0)) * s, c.z + Math.cos(c.rot || 0) * f]; }
