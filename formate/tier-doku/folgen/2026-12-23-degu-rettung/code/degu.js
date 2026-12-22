// Tier-Doku Rettungs-Reihe #5 – Degu (HQ-Modell), +z = vorne, Boden y = 0. Körper ~0,15 m lang (ohne Schwanz), Schwanz ~0,11 m mit schwarzer Pinselspitze.
// Farbe: graubraun gesprenkelt (Agouti), heller Bauch, große runde Ohren (fast nackt, rosa-grau), orange Nagezähne, heller Augenring.
import * as THREE from 'three';
import { mat, add as add0, group, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const PI = Math.PI;
const E = (r = 24, s = 16) => new THREE.SphereGeometry(1, r, s);
const furTex = (base, dark, light, seed = 7, n = 9000) => { const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? dark : light; const x = r() * w, y = r() * h; g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.5); g.fillRect(0, 0, 1.6, 3 + r() * 4); g.restore(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; };

export function makeDegu() {
  const G = { group: 'degu' };
  const furM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: furTex('#a58a68', 'rgba(70,52,34,0.55)', 'rgba(222,200,160,0.5)', 17, 11000) });
  const backM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: furTex('#8d7354', 'rgba(55,40,26,0.55)', 'rgba(200,175,135,0.45)', 19, 11000) });
  const belly = new THREE.MeshLambertMaterial({ color: '#ffffff', map: furTex('#e9dcc0', 'rgba(200,180,140,0.45)', 'rgba(255,250,236,0.6)', 23) });
  const earM = mat('#b89a8c'), earIn = mat('#d9aaa4'), eyeM = mat('#141012'), hi = new THREE.MeshBasicMaterial({ color: '#ffffff' }), tooth = mat('#f0a43a'), ring = mat('#efe3c8');
  const pinkM = mat('#c98f88'), tailM = mat('#6e5a46'), tuft = mat('#231c18'), pawM = mat('#d8b8a4');
  const root = new THREE.Group();
  const body = group(root, [0, 0, 0]);
  const torso = group(body, [0, 0.05, -0.01]);
  add(torso, E(32, 22), furM, [0, 0, 0], 0, [0.042, 0.04, 0.07], G);
  add(torso, E(24, 16), backM, [0, 0.019, -0.005], 0, [0.034, 0.025, 0.06], { ...G, cast: false });
  add(torso, E(20, 14), belly, [0, -0.018, 0.01], 0, [0.03, 0.022, 0.05], { ...G, cast: false });
  for (const sx of [-1, 1]) add(torso, E(20, 14), furM, [sx * 0.024, -0.01, -0.03], 0, [0.022, 0.03, 0.036], G);   // Keulen
  // Schwanz: Segmentkette, Pinselspitze
  const tail = group(torso, [0, -0.005, -0.066], [0.35, 0, 0]); const segs = [];
  { let p = tail; for (let k = 0; k < 6; k++) { const s = group(p, [0, 0, k ? -0.018 : 0]); add(s, new THREE.CylinderGeometry(0.0042 - k * 0.0004, 0.0048 - k * 0.0004, 0.02, 8).rotateX(PI / 2), tailM, [0, 0, -0.009], 0, 1, { group: 'deguT', cast: k < 3 }); segs.push(s); p = s; }
    add(p, E(12, 8), tuft, [0, 0, -0.03], 0, [0.007, 0.007, 0.018], { group: 'deguT' }); }
  const chest = group(torso, [0, 0.0, 0.05]);
  add(chest, E(20, 14), belly, [0, -0.008, 0.0], 0, [0.024, 0.03, 0.022], G);
  const neck = group(chest, [0, 0.024, 0.008]);
  const head = group(neck, [0, 0.014, 0.022]);
  add(head, E(32, 22), furM, [0, 0, 0], 0, [0.031, 0.029, 0.034], G);
  add(head, E(20, 14), furM, [0, -0.006, 0.026], 0, [0.019, 0.017, 0.02], G);                                       // Schnauze
  add(head, E(16, 12), belly, [0, -0.014, 0.03], 0, [0.014, 0.009, 0.014], { ...G, cast: false });                    // Kinn
  const nose = add(head, E(12, 8), pinkM, [0, -0.002, 0.0455], 0, [0.0048, 0.0035, 0.003], { ...G, cast: false });
  const teeth = []; for (const sx of [-1, 1]) teeth.push(add(head, new THREE.BoxGeometry(0.0034, 0.008, 0.002), tooth, [sx * 0.0021, -0.0185, 0.04], [-0.12, 0, 0], 1, { group: 'deguTt', cast: false }));
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.019, 0.007, 0.019], [0, sx * 0.6, 0]);
    add(e, new THREE.SphereGeometry(0.0104, 14, 10), ring, [0, 0, -0.001], 0, [1, 1, 0.6], { ...G, cast: false });
    add(e, new THREE.SphereGeometry(0.0088, 16, 12), eyeM, [0, 0, 0.0015], 0, [1, 1.05, 0.85], G);
    add(e, new THREE.SphereGeometry(0.0027, 8, 6), hi, [sx * -0.0015, 0.0032, 0.0085], 0, 1, { ...G, cast: false });
    const lid = add(e, new THREE.SphereGeometry(0.0098, 14, 10, 0, PI * 2, 0, PI / 2), furM, [0, 0, 0.0015], 0, [1, 1.05, 0.9], G); lid.visible = false; return { e, lid }; });
  const ears = [-1, 1].map(sx => { const e = group(head, [sx * 0.019, 0.022, -0.006], [-0.15, sx * 0.35, sx * 0.45]);
    add(e, new THREE.CylinderGeometry(0.0145, 0.012, 0.004, 20).rotateX(PI / 2), earM, [0, 0.014, 0], 0, [1, 1.15, 1], { group: 'deguE' + sx });
    add(e, new THREE.CylinderGeometry(0.0115, 0.009, 0.002, 18).rotateX(PI / 2), earIn, [0, 0.014, 0.002], 0, [1, 1.15, 1], { group: 'deguE' + sx, cast: false });
    e.userData.sx = sx; return e; });
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const wg = new THREE.CylinderGeometry(0.0003, 0.0003, 0.034, 4); wg.rotateZ(PI / 2); wg.translate(sx * 0.017, 0, 0);
    add(head, wg, mat('#2a2420'), [sx * 0.008, -0.006 + k * 0.0025, 0.037], [0, sx * -0.35, (k - 1) * 0.18 * sx], 1, { group: 'deguW', cast: false, noPass: true }); }
  // Kräuter-Stängel im Maul
  const herb = group(head, [0, -0.02, 0.046]);
  add(herb, new THREE.CylinderGeometry(0.0009, 0.0009, 0.05, 4).rotateZ(PI / 2 + 0.2), mat('#6f9a3c'), [0, 0, 0], 0, 1, { group: 'deguH', cast: false });
  for (let k = 0; k < 3; k++) add(herb, E(8, 6), mat(['#5f9a3a', '#78b04a', '#4f8a32'][k]), [0.018 - k * 0.012, 0.004 * (k % 2 ? 1 : -1), 0], [0, 0, k], [0.006, 0.0025, 0.004], { group: 'deguH', cast: false });
  herb.visible = false;
  // Beine: vorne kleine Händchen, hinten längere Füße
  const fronts = [-1, 1].map(sx => { const l = group(chest, [sx * 0.014, -0.02, 0.008]);
    add(l, E(12, 8), belly, [0, -0.008, 0], 0, [0.007, 0.013, 0.0075], G);
    const paw = add(l, E(10, 8), pawM, [0, -0.019, 0.004], 0, [0.0065, 0.004, 0.009], G); l.userData = { sx, paw }; return l; });
  const hinds = [-1, 1].map(sx => { const l = group(torso, [sx * 0.025, -0.035, -0.024]);
    add(l, E(12, 8), pawM, [0, -0.011, 0.013], 0, [0.0075, 0.0045, 0.022], G); l.userData = { sx }; return l; });
  root.userData = { body, torso, chest, neck, head, nose, teeth, eyes, ears, herb, fronts, hinds, tail, segs };
  return root;
}

// p: { x, y, z, rot, show, tf, walk, run (Laufrad: schnelle Beine, Körper fest), sniff, chew, herb, dig, rear (Männchen machen), alert, roll (wälzt sich 0..1),
//      lookUp, look, flat, groom, shake, scared, seed }
export function poseDegu(S, p) {
  const u = S.userData, tf = p.tf || 0, sd = p.seed || 0;
  S.visible = p.show !== 0; if (!S.visible) return;
  S.position.set(p.x, p.y || 0, p.z); S.rotation.set(0, p.rot || 0, 0);
  const walk = Math.max(p.walk || 0, p.run || 0), run = p.run || 0, rear = p.rear || 0, alert = p.alert || 0, dig = p.dig || 0, roll = p.roll || 0, flat = p.flat || 0, scared = p.scared || 0;
  const sp = run ? 7 : 3.4, ph = (tf * sp + sd) % 1, bob = walk * Math.abs(Math.sin(PI * ph * 2));
  // Wälzen: Körper kippt auf die Seite hin und her (Rücken in den Sand)
  const rl = roll * (0.9 + 0.6 * Math.sin(tf * 5.5 + sd));
  u.body.rotation.set(-rear * 0.95 - alert * 0.12 + dig * (0.1 + 0.04 * Math.sin(tf * 20)) + walk * Math.sin(PI * ph * 2) * 0.06, 0, rl);
  u.body.position.set(0, bob * 0.008 + rear * 0.014 - flat * 0.012 + roll * 0.01 - scared * 0.006, rear * -0.012);
  const br = 1 + 0.025 * Math.sin(tf * (scared ? 14 : 4) + sd);
  u.torso.scale.set(br * (1 + flat * 0.12 - scared * 0.05), br * (1 - flat * 0.22 + scared * 0.06), 1 + flat * 0.12 - scared * 0.1);
  u.neck.rotation.set(rear * 0.85 + alert * 0.15 - (p.lookUp || 0) * 0.4 - dig * 0.15 + (p.groom || 0) * 0.45 + scared * 0.25, (p.look || 0) * 0.7 + Math.sin(tf * 1.1 + sd) * 0.15 * (1 - walk), Math.sin(tf * 0.8 + sd) * 0.06);
  const chew = p.chew || 0;
  u.head.rotation.set(chew * Math.sin(tf * 24) * 0.04 + (p.groom || 0) * Math.sin(tf * 9) * 0.12, Math.sin(tf * 1.7 + sd) * 0.08 * (1 - walk) + (p.shake || 0) * Math.sin(tf * 40) * 0.5, (p.shake || 0) * Math.sin(tf * 40 + 1) * 0.3);
  u.nose.scale.set(0.0048, 0.0035 * (1 + 0.4 * Math.max(0, Math.sin(tf * 22 + sd)) * (p.sniff ?? 0.6)), 0.003);
  u.teeth.forEach(t => { t.visible = true; t.scale.y = 1 + chew * 0.15 * Math.max(0, Math.sin(tf * 24)); });
  u.herb.visible = (p.herb || 0) > 0.5; u.herb.rotation.z = Math.sin(tf * 24) * 0.1;
  u.ears.forEach((e, k) => { const tw = Math.max(0, Math.sin(tf * 2.4 + k * 1.7 + sd)) ** 10 * 0.3; const back = Math.max(scared * 0.9, roll * 0.6);
    e.rotation.set(-0.15 - back * 0.9 + tw + alert * 0.15, e.userData.sx * (0.35 - alert * 0.15), e.userData.sx * (0.45 + back * 0.4)); });
  u.fronts.forEach(l => { const sx = l.userData.sx; const gait = walk * Math.sin(PI * ph * 2 + (sx > 0 ? 0 : PI)) * 0.8; const dg = dig * Math.sin(tf * 26 + (sx > 0 ? 0 : PI)) * 0.9;
    l.rotation.set(gait + dg - dig * 0.3 - rear * 0.6 + (p.groom || 0) * -1.2 + chew * (p.herb ? -0.9 : 0) + roll * Math.sin(tf * 6 + sx) * 0.8, 0, sx * roll * 0.4); });
  u.hinds.forEach(l => { const sx = l.userData.sx; l.rotation.set(walk * Math.sin(PI * ph * 2 + (sx > 0 ? PI : 0)) * 0.9 + rear * 0.9 + flat * 0.8 - roll * Math.sin(tf * 6 + sx) * 0.7, 0, 0); });
  // Schwanz: wedelt leicht, beim Männchen liegt er am Boden, beim Laufrad gerade nach hinten
  u.segs.forEach((s, k) => { s.rotation.set((k ? 0.12 : 0) + rear * (k ? -0.05 : 0.8) - run * (k ? 0.08 : 0.25) + (k ? 0.03 : 0) * Math.sin(tf * 2 + k), Math.sin(tf * 2.2 + k * 0.6 + sd) * 0.12 * (1 - run) + (p.shake || 0) * Math.sin(tf * 30 + k) * 0.2, 0); });
  const shut = Math.max(p.sleep || 0, Math.sin(tf * 0.9 + sd + 2) > 0.988 ? 1 : 0, p.squint || 0, roll * 0.7);
  u.eyes.forEach(({ lid }) => { lid.visible = shut > 0.05; lid.rotation.x = -PI / 2 + shut * PI / 2 * 0.98; });
}
