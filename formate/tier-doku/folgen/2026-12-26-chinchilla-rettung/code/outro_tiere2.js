// Outro-Tiere für die Telefon-Abfrage ab Folge 6: Chinchilla (aus folgen/2026-12-10-chinchilla, makeChin/poseChin) + Meerschweinchen (aus Videos/02 Meerschweinchen, buildGuineaPig/poseGuineaPig).
import * as THREE from 'three';
import { mat, add as add0, group, box, rng } from './engine.js';
import { canvasTex } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const RR = rng(4711);

export function makeChin(fur, furD, key) {
  const Gp = { group: key };
  const fm = mat(fur), fd = mat(furD), belly = mat('#efece6'), dark = mat('#1a1a21'), pink = mat('#e9b4b8'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const root = new THREE.Group();
  const body = new THREE.Group(); body.position.set(0, 0.09, 0); root.add(body);
  add(body, new THREE.SphereGeometry(1, 26, 18), fm, [0, 0, -0.01], 0, [0.088, 0.085, 0.112], Gp);
  add(body, new THREE.SphereGeometry(1, 20, 14), fd, [0, 0.035, -0.03], 0, [0.07, 0.05, 0.085], Gp);       // dunkler Rücken
  add(body, new THREE.SphereGeometry(1, 20, 14), belly, [0, -0.025, 0.04], 0, [0.066, 0.058, 0.07], Gp);
  const head = new THREE.Group(); head.position.set(0, 0.055, 0.085); body.add(head);
  add(head, new THREE.SphereGeometry(0.066, 24, 18), fm, [0, 0, 0], 0, [1, 0.95, 1.05], Gp);
  const muzzle = new THREE.Group(); muzzle.position.set(0, -0.022, 0.05); head.add(muzzle);
  add(muzzle, new THREE.SphereGeometry(1, 16, 12), belly, [0, 0, 0], 0, [0.036, 0.028, 0.026], Gp);
  const nose = add(muzzle, new THREE.SphereGeometry(1, 12, 8), pink, [0, 0.012, 0.024], 0, [0.01, 0.007, 0.006], Gp);
  const teeth = group(muzzle, [0, -0.026, 0.016]);
  for (const s of [-1, 1]) add(teeth, boxB(0.007, 0.016, 0.004), mat('#f0a040'), [s * 0.0042, -0.012, 0], 0, 1, Gp);
  const whisk = group(muzzle, [0, 0.002, 0.012]);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const g = new THREE.BoxGeometry(0.085, 0.0018, 0.0018); g.translate(s * 0.05, 0, 0); add(whisk, g, new THREE.MeshBasicMaterial({ color: '#4a505c' }), [s * 0.012, 0, 0], [0, s * (0.25 - k * 0.12), s * (0.12 - k * 0.12)], 1, { group: key + 'w', cast: false, noPass: true }); }
  const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.036, 0.012, 0.04); e.rotation.y = s * 0.5; head.add(e);
    add(e, new THREE.SphereGeometry(0.019, 16, 12), dark, [0, 0, 0], 0, [1, 1.08, 0.75], Gp);
    add(e, new THREE.SphereGeometry(0.006, 8, 6), white, [s * -0.004, 0.008, 0.012], 0, 1, { ...Gp, cast: false });
    add(e, new THREE.SphereGeometry(0.0028, 8, 6), white, [s * 0.005, -0.006, 0.013], 0, 1, { ...Gp, cast: false }); eyes.push(e); }
  const ears = [-1, 1].map(s => { const eg = new THREE.Group(); eg.position.set(s * 0.034, 0.05, -0.01); eg.rotation.set(-0.15, 0, s * -0.38); head.add(eg);
    const geo = new THREE.SphereGeometry(1, 18, 12); geo.translate(0, 1, 0);
    add(eg, geo, fm, [0, 0, 0], 0, [0.034, 0.042, 0.011], Gp);
    add(eg, geo, pink, [0, 0.004, 0.006], 0, [0.025, 0.033, 0.007], Gp); eg.userData.s = s; return eg; });
  const paws = [-1, 1].map(s => add(body, new THREE.SphereGeometry(1, 10, 8), belly, [s * 0.028, -0.07, 0.085], 0, [0.014, 0.018, 0.016], Gp));
  const feet = [-1, 1].map(s => add(body, new THREE.SphereGeometry(1, 12, 8), fm, [s * 0.05, -0.078, -0.03], 0, [0.024, 0.014, 0.05], Gp));
  // buschiger Schwanz: Kette aus Kugeln, nach oben gebogen
  const tail = new THREE.Group(); tail.position.set(0, -0.03, -0.11); body.add(tail);
  const tailParts = []; { let p = tail; for (let k = 0; k < 5; k++) { const seg = group(p, k ? [0, 0.028, 0] : [0, 0, 0], [k ? -0.35 : -0.9, 0, 0]); add(seg, new THREE.SphereGeometry(1, 12, 10), k > 2 ? fd : fm, [0, 0.014, 0], 0, [0.024 - k * 0.0015, 0.026, 0.022 - k * 0.0015], Gp); tailParts.push(seg); p = seg; } }
  root.userData = { body, head, muzzle, nose, teeth, whisk, eyes, ears, paws, feet, tail, tailParts };
  return root;
}
// p: { x, y, z, rot, tf, walk, hop, sitUp, roll, lie, sleep, chew, look, earsDown, sniff, show, ph, flat }
export function poseChin(C, p, camDist = 1) {
  const u = C.userData, tf = p.tf || 0, ph = p.ph || 0;
  C.visible = p.show !== 0;
  C.position.set(p.x, p.y || 0, p.z); C.rotation.set(0, p.rot || 0, 0);
  const walk = p.walk || 0, sit = p.sitUp || 0, roll = p.roll || 0, lie = p.lie || 0, sleep = p.sleep || 0, chew = p.chew || 0, sniff = p.sniff || 0, air = p.air || 0;
  const gait = tf * 11 + ph;
  const hopY = walk * Math.abs(Math.sin(gait)) * 0.035;
  u.body.position.y = 0.09 + hopY - lie * 0.025 + sit * 0.03;
  u.body.position.z = -sit * 0.02;
  u.body.rotation.set(-sit * 0.55 - walk * Math.sin(gait * 2) * 0.08 - air * 0.25, 0, roll * Math.sin(tf * 4 + ph) * 0.85);
  u.body.scale.set(1 + lie * 0.08, 1 - lie * 0.18 + 0.02 * Math.sin(tf * 2.2 + ph), 1 + lie * 0.06);
  u.head.rotation.set(sit * 0.45 + sleep * 0.25 - sniff * 0.08 + Math.sin(tf * 1.6 + ph) * 0.03, (p.look || 0) + Math.sin(tf * 1.1 + ph) * 0.06 * (1 - sleep), 0);
  u.nose.scale.set(0.01 * (1 + 0.25 * (0.3 + sniff) * Math.max(0, Math.sin(tf * 20 + ph))), 0.007, 0.006);
  u.whisk.visible = camDist < 1.4; u.whisk.rotation.x = Math.sin(tf * 18 + ph) * 0.06 * (0.3 + sniff);
  u.teeth.visible = chew > 0.3 || (p.teeth || 0) > 0.3; u.teeth.scale.y = 1 + (p.teeth || 0) * 0.8;
  u.muzzle.position.y = -0.022 + chew * Math.max(0, Math.sin(tf * 16)) * 0.004;
  const ed = p.earsDown || 0;
  u.ears.forEach(e => e.rotation.set(-0.15 - ed * 0.9 - walk * 0.15, 0, e.userData.s * (-0.38 - ed * 0.25) + Math.sin(tf * 3 + ph + e.userData.s) * 0.05));
  u.paws.forEach((pw, i) => { pw.position.set((i ? 1 : -1) * 0.028, -0.07 + sit * 0.04 + chew * 0.03, 0.085 + sit * 0.01); });
  u.tailParts.forEach((s, k) => { s.rotation.x = (k ? -0.35 : -0.9) - walk * 0.1 * Math.sin(gait) + lie * (k ? 0.2 : 0.6) + sleep * 0.1; s.rotation.z = Math.sin(tf * 2 + ph + k) * 0.05; });
  const blink = sleep > 0.5 || (Math.sin(tf * 1.1 + ph * 3) > 0.988);
  u.eyes.forEach(e => e.scale.set(1, blink ? 0.12 : 1, 1));
}

function furTex(kind) {
  return canvasTex(512, 256, (g, w, h) => {
    if (kind === 'tri') {
      g.fillStyle = '#fbf7f0'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#d98a3e'; [[90, 70, 90, 70], [300, 160, 110, 80], [430, 60, 70, 60], [200, 40, 60, 40]].forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0.3, 0, 7); g.fill(); });
      g.fillStyle = '#4a3528'; [[170, 150, 60, 50], [470, 180, 60, 60], [20, 160, 40, 50]].forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, -0.4, 0, 7); g.fill(); });
    } else {
      g.fillStyle = '#ecd2a2'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#fbf7f0'; [[250, 200, 160, 50], [60, 180, 60, 40]].forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); });
      g.fillStyle = '#d9b47a'; [[380, 80, 70, 50]].forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); });
    }
    for (let i = 0; i < 1600; i++) { const x = RR() * w, y = RR() * h; g.strokeStyle = 'rgba(80,50,30,0.10)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 7); g.stroke(); }
  });
}
export function buildGuineaPig(kind) {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const G = { group: 'ms_' + kind };
  const fur = new THREE.MeshLambertMaterial({ map: furTex(kind) });
  const headC = kind === 'tri' ? '#d98a3e' : '#ecd2a2';
  root.userData.torso = add(body, new THREE.SphereGeometry(1, 32, 24), fur, [0, 0.056, -0.015], [0, 0, 0], [0.056, 0.052, 0.105], G);
  const head = group(body, [0, 0.062, 0.06]); root.userData.head = head;
  const headM = mat(headC);
  add(head, new THREE.SphereGeometry(1, 28, 20), headM, [0, 0.006, 0.035], 0, [0.044, 0.043, 0.052], G);
  if (kind === 'tri') add(head, new THREE.SphereGeometry(1, 20, 14), mat('#fbf7f0'), [0, 0.014, 0.07], 0, [0.016, 0.024, 0.02], G);   // white blaze
  const earM = mat(kind === 'tri' ? '#9c5a3a' : '#c9a07a');
  for (const sx of [-1, 1]) add(head, new THREE.SphereGeometry(1, 14, 10), earM, [sx * 0.03, 0.042, 0.02], [0.3, sx * 0.4, sx * 0.5], [0.017, 0.013, 0.006], G);
  const eyeM = mat('#1f1c22'), hiM = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (const sx of [-1, 1]) { add(head, new THREE.SphereGeometry(0.0095, 14, 10), eyeM, [sx * 0.034, 0.02, 0.064], 0, 1, G); add(head, new THREE.SphereGeometry(0.0032, 8, 6), hiM, [sx * 0.037, 0.025, 0.071], 0, 1, { ...G, cast: false }); }
  add(head, new THREE.SphereGeometry(0.008, 12, 8), mat('#e8a0a8'), [0, 0.004, 0.087], 0, [1.2, 0.8, 0.8], G);
  root.userData.teeth = [];
  for (const sx of [-1, 1]) { const tth = add(head, box(0.008, 0.014, 0.004), mat('#fff6d8'), [sx * 0.0045, -0.015, 0.084], 0, 1, G); tth.geometry.translate(0, -0.007, 0); tth.position.y = -0.008; root.userData.teeth.push(tth); }
  root.userData.feet = [];
  const footM = mat('#e9b8a8');
  [[-0.032, 0.05], [0.032, 0.05], [-0.034, -0.065], [0.034, -0.065]].forEach(([x, z]) => root.userData.feet.push(add(body, new THREE.SphereGeometry(0.012, 10, 8), footM, [x, 0.01, z], 0, [1, 0.6, 1.3], G)));
  return root;
}
export function poseGuineaPig(o, s) {
  const b = o.children[0], hd = o.userData.head, t = s.tm || 0;
  const w = s.walk || 0, run = s.run ? 1 : 0;
  const bob = w ? Math.abs(Math.sin(w * (run ? 11 : 8))) * (run ? 0.014 : 0.006) : 0;
  const pop = s.pop || 0;                 // popcorn jump 0..1
  const jump = Math.sin(Math.PI * Math.min(1, Math.max(0, pop))) * 0.09;
  b.position.y = bob + jump;
  b.rotation.z = pop > 0 && pop < 1 ? Math.sin(pop * Math.PI * 2) * 0.35 : 0;
  const flat = s.flat || 0;
  b.scale.set(1 + 0.18 * flat, 1 - 0.28 * flat, 1 + 0.1 * flat);
  o.userData.feet.forEach((f, i) => { f.position.y = 0.01 + (w ? Math.max(0, Math.sin(w * (run ? 11 : 8) + i * Math.PI / 2)) * 0.008 : 0); });
  const look = s.look || 0, sq = s.squeak || 0, chew = s.chew ? Math.sin(t * 22) * 0.06 : 0, sniff = s.sniff ? Math.sin(t * 13) * 0.05 : 0;
  hd.rotation.set(-0.35 * sq + chew + sniff + 0.25 * flat, look, 0);
  o.userData.teeth.forEach(tt => { tt.visible = (s.teeth || 0) > 0; tt.scale.y = Math.max(0.01, s.teeth || 0); });
}

