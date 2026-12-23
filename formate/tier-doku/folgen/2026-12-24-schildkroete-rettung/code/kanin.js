// Tier-Doku Rettungs-Reihe #4 – Zwergkaninchen (HQ-Modell), +z = vorne, Boden y = 0. Körper ~0,24 m lang, ~0,2 m hoch (sitzend, ohne Ohren).
// Farbe: karamell (Rücken dunkler), cremefarbener Bauch, weiße Blume, kurze Stehohren (Zwergkaninchen).
import * as THREE from 'three';
import { mat, add as add0, group, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const PI = Math.PI;
const E = (r = 24, s = 16) => new THREE.SphereGeometry(1, r, s);
const furTex = (base, dark, light, seed = 7, n = 9000) => { const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? dark : light; const x = r() * w, y = r() * h; g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.5); g.fillRect(0, 0, 1.6, 3 + r() * 4); g.restore(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; };

export function makeRabbitHQ() {
  const G = { group: 'kan' };
  const furM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: furTex('#d49a5e', 'rgba(140,86,40,0.45)', 'rgba(255,226,180,0.45)', 7) });
  const backM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: furTex('#bf8348', 'rgba(110,66,30,0.5)', 'rgba(240,200,150,0.4)', 9) });
  const cream = new THREE.MeshLambertMaterial({ color: '#ffffff', map: furTex('#f7ead6', 'rgba(220,190,150,0.45)', 'rgba(255,255,250,0.6)', 11) });
  const white = mat('#fffaf2'), pink = mat('#f2a7ae'), earIn = mat('#f3bcbc'), eyeM = mat('#1c1416'), hi = new THREE.MeshBasicMaterial({ color: '#ffffff' }), tooth = mat('#fffbee');
  const root = new THREE.Group();
  const body = group(root, [0, 0, 0]);               // springt/streckt sich als Ganzes
  const torso = group(body, [0, 0.075, -0.02]);
  add(torso, E(32, 22), furM, [0, 0, 0], 0, [0.066, 0.063, 0.082], G);
  add(torso, E(24, 16), backM, [0, 0.028, -0.01], 0, [0.052, 0.038, 0.068], { ...G, cast: false });     // dunklerer Rücken
  add(torso, E(20, 14), cream, [0, -0.026, 0.018], 0, [0.042, 0.034, 0.055], { ...G, cast: false });     // Bauch
  for (const sx of [-1, 1]) add(torso, E(20, 14), furM, [sx * 0.038, -0.014, -0.036], 0, [0.035, 0.046, 0.052], G);   // Keulen
  add(torso, E(16, 12), white, [0, 0.014, -0.082], 0, [0.022, 0.022, 0.018], G);                        // Blume (Schwanz)
  const chest = group(torso, [0, 0.0, 0.058]);
  add(chest, E(20, 14), cream, [0, -0.012, 0.0], 0, [0.036, 0.044, 0.032], G);
  // Kopf: groß und rund (Kindchenschema)
  const neck = group(chest, [0, 0.04, 0.01]);
  const head = group(neck, [0, 0.02, 0.022]);
  add(head, E(32, 22), furM, [0, 0.0, 0.0], 0, [0.053, 0.049, 0.052], G);
  for (const sx of [-1, 1]) add(head, E(18, 12), furM, [sx * 0.026, -0.014, 0.022], 0, [0.026, 0.026, 0.028], G);   // Backen
  add(head, E(18, 12), cream, [0, -0.016, 0.04], 0, [0.024, 0.019, 0.018], G);                         // Schnauze
  const nose = add(head, E(12, 8), pink, [0, -0.004, 0.0535], 0, [0.0075, 0.005, 0.004], { ...G, cast: false });
  const teeth = []; for (const sx of [-1, 1]) teeth.push(add(head, new THREE.BoxGeometry(0.0055, 0.01, 0.003), tooth, [sx * 0.0034, -0.031, 0.05], [-0.15, 0, 0], 1, { group: 'kanT', cast: false }));
  const mouth = add(head, E(10, 8), mat('#c97a7a'), [0, -0.027, 0.047], 0, [0.007, 0.0025, 0.004], { group: 'kanM', cast: false });
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.031, 0.011, 0.035], [0, sx * 0.5, 0]);
    add(e, new THREE.SphereGeometry(0.0125, 16, 12), eyeM, [0, 0, 0], 0, [1, 1.08, 0.8], G);
    add(e, new THREE.SphereGeometry(0.0038, 8, 6), hi, [sx * -0.002, 0.0045, 0.0085], 0, 1, { ...G, cast: false });
    const lid = add(e, new THREE.SphereGeometry(0.0138, 14, 10, 0, PI * 2, 0, PI / 2), furM, [0, 0, 0], 0, [1, 1.08, 0.85], G); lid.visible = false; return { e, lid }; });
  const ears = [-1, 1].map(sx => { const e = group(head, [sx * 0.018, 0.04, -0.01], [-0.12, 0, sx * 0.2]);
    add(e, E(18, 12), furM, [0, 0.038, 0], 0, [0.016, 0.042, 0.008], { group: 'kanE' + sx });
    add(e, E(14, 10), earIn, [0, 0.036, 0.0055], 0, [0.0095, 0.032, 0.003], { group: 'kanE' + sx, cast: false });
    add(e, E(12, 8), backM, [0, 0.074, 0], 0, [0.012, 0.008, 0.0075], { group: 'kanE' + sx, cast: false });   // dunkle Ohrspitze
    e.userData.sx = sx; return e; });
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const wg = new THREE.CylinderGeometry(0.00045, 0.00045, 0.05, 4); wg.rotateZ(PI / 2); wg.translate(sx * 0.025, 0, 0);
    add(head, wg, mat('#f6f2ea'), [sx * 0.012, -0.012 + k * 0.003, 0.046], [0, sx * -0.35, (k - 1) * 0.18 * sx], 1, { group: 'kanW', cast: false, noPass: true }); }
  // Heu-Halm im Maul (beim Kauen)
  const hay = group(head, [0, -0.03, 0.057]);
  for (let k = 0; k < 3; k++) add(hay, new THREE.CylinderGeometry(0.0012, 0.0012, 0.07, 4).rotateZ(PI / 2 + (k - 1) * 0.25), mat(['#d9c26a', '#c9b45a', '#e6d07a'][k]), [0.01 * (k - 1), 0, 0.004 * k], 0, 1, { group: 'kanHay', cast: false });
  hay.visible = false;
  // Vorderpfoten + Hinterläufe
  const fronts = [-1, 1].map(sx => { const l = group(chest, [sx * 0.022, -0.035, 0.01]);
    add(l, E(14, 10), cream, [0, -0.014, 0], 0, [0.0125, 0.022, 0.013], G);
    const paw = add(l, E(12, 8), white, [0, -0.031, 0.007], 0, [0.012, 0.0075, 0.016], G); l.userData = { sx, paw }; return l; });
  const hinds = [-1, 1].map(sx => { const l = group(torso, [sx * 0.04, -0.053, -0.03]);
    add(l, E(14, 10), white, [0, -0.012, 0.016], 0, [0.014, 0.0075, 0.034], G); l.userData = { sx }; return l; });
  root.userData = { body, torso, chest, neck, head, nose, teeth, mouth, eyes, ears, hay, fronts, hinds };
  return root;
}

// p: { x, y, z, rot, show, tf, hop (0..1: hoppelt), sniff, chew, hay, dig, alert (Ohren hoch, aufrecht), earsBack, flat (lang ausgestreckt),
//      startle (Schreck-Sprung 0..1), lookUp, look, headX, teeth (0..1 Zähne lang), pant, sleep, groom, seed }
export function poseRabbitHQ(S, p) {
  const u = S.userData, tf = p.tf || 0, sd = p.seed || 0;
  S.visible = p.show !== 0; if (!S.visible) return;
  S.position.set(p.x, p.y || 0, p.z); S.rotation.set(0, p.rot || 0, 0);
  const hop = p.hop || 0, flat = p.flat || 0, alert = p.alert || 0, dig = p.dig || 0, st = p.startle || 0;
  const ph = (tf * 2.6 + sd) % 1, hp = hop * Math.sin(PI * ph);                     // Hoppel-Zyklus
  const jump = Math.sin(PI * Math.min(1, st)) * 0.12;
  u.body.position.y = hp * 0.06 + jump - flat * 0.03 + alert * 0.012;
  u.body.position.z = flat * 0.02;
  u.body.rotation.x = -hop * Math.cos(PI * ph) * 0.3 - alert * 0.28 + dig * (0.18 + 0.05 * Math.sin(tf * 18)) + flat * 0.05;
  const br = 1 + 0.02 * Math.sin(tf * (p.pant ? 9 : 3.2) + sd) + (p.pant ? 0.02 * Math.sin(tf * 18) : 0);
  u.torso.scale.set((1 + flat * 0.16) * br, (1 - flat * 0.3) * br, 1 + flat * 0.38 + hp * 0.15);
  u.torso.position.y = 0.075 - flat * 0.02;
  u.neck.rotation.set(alert * 0.35 - (p.lookUp || 0) * 0.45 + dig * 0.4 + flat * 0.15 + (p.sleep || 0) * 0.2, (p.look || 0) * 0.6 + Math.sin(tf * 0.9 + sd) * 0.12 * (1 - hop) * (1 - (p.sleep || 0)), 0);
  u.neck.position.z = 0.01 + flat * 0.03;
  const chew = p.chew || 0;
  u.head.rotation.set((p.headX || 0) + chew * Math.sin(tf * 22) * 0.04 + (p.groom || 0) * (0.3 + Math.sin(tf * 7) * 0.08), Math.sin(tf * 1.3 + sd) * 0.06 * (1 - hop), Math.sin(tf * 0.7 + sd) * 0.04);
  u.head.scale.set(1, 1 - chew * 0.03 * Math.max(0, Math.sin(tf * 22)), 1);
  u.nose.scale.set(0.0075, 0.005 * (1 + 0.35 * Math.max(0, Math.sin(tf * 20 + sd)) * (p.sniff ?? 0.6)), 0.004);
  const tk = p.teeth || 0; u.teeth.forEach(t => { t.visible = tk > 0.02 || chew > 0.3; t.scale.y = 1 + tk * 0.9; t.position.y = -0.031 - tk * 0.005; });
  u.hay.visible = (p.hay || 0) > 0.5; u.hay.rotation.z = Math.sin(tf * 22) * 0.08;
  const back = Math.max(p.earsBack || 0, flat * 0.75, (p.sleep || 0) * 0.6);
  u.ears.forEach((e, k) => { const tw = Math.max(0, Math.sin(tf * 2.2 + k * 1.9 + sd)) ** 10 * 0.25;
    e.rotation.set(-0.12 - back * 1.25 + alert * 0.12 + tw, (Math.sin(tf * 1.1 + k + sd) * 0.15) * (1 - back) + alert * e.userData.sx * -0.15, e.userData.sx * (0.2 - alert * 0.12 + back * 0.1)); });
  u.fronts.forEach((l, k) => { const sx = l.userData.sx; const dg = dig * Math.sin(tf * 24 + (sx > 0 ? 0 : PI)) * 0.9;
    l.rotation.set(-hop * Math.sin(PI * ph * 2) * 0.5 + dg - dig * 0.4 + alert * 0.35 - flat * 1.2 + (p.groom || 0) * -1.1, 0, 0);
    l.position.z = 0.012 + flat * 0.02; });
  u.hinds.forEach(l => { l.rotation.set(hop * Math.cos(PI * ph) * 0.6 + flat * 1.1 + st * 0.5, 0, l.userData.sx * flat * 0.2); l.position.z = -0.04 - flat * 0.03; });
  const shut = Math.max(p.sleep || 0, Math.sin(tf * 0.9 + sd + 2) > 0.988 ? 1 : 0, (p.squint || 0));
  u.eyes.forEach(({ lid }) => { lid.visible = shut > 0.05; lid.rotation.x = -PI / 2 + shut * PI / 2 * 0.98; });
}
