// Tier-Doku Rettungs-Reihe #9 – Meerschweinchen (HQ-Modell), +z = vorne, Boden y = 0. Körper ~0,25 m lang, ~0,13 m hoch.
// kind 'tri' = dreifarbig (weiß / rotbraun / schwarz, weiße Blesse) = das gerettete; 'gold' = creme-gold mit weißem Latz = das zweite.
// Kein Hals, kein Schwanz, runde Blütenblatt-Ohren, große Knopfaugen seitlich, gespaltene Oberlippe, Schnurrhaare.
import * as THREE from 'three';
import { mat, add as add0, group, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const PI = Math.PI;
const E = (r = 24, s = 16) => new THREE.SphereGeometry(1, r, s);

// Fell: Grundfarbe + große Flecken (Kugel-UV: u = rundherum, v = oben→unten) + feine Haarstriche
function furTex(kind, part, seed) {
  return canvasTex(512, 256, (g, w, h) => {
    const r = rng(seed);
    const P = kind === 'tri'
      ? { base: '#fbf6ee', spots: [['#c9783a', [[0.62, 0.3, 0.13, 0.24], [0.12, 0.34, 0.1, 0.22]]], ['#2e2622', [[0.37, 0.28, 0.1, 0.22], [0.86, 0.3, 0.07, 0.16]]]], stroke: ['rgba(120,80,50,0.16)', 'rgba(255,255,255,0.35)'] }
      : { base: '#f1d39c', spots: [['#fffaf0', [[0.25, 0.85, 0.3, 0.18], [0.75, 0.85, 0.3, 0.18]]], ['#e0b674', [[0.5, 0.15, 0.5, 0.18]]]], stroke: ['rgba(150,100,50,0.18)', 'rgba(255,248,230,0.4)'] };
    let base = P.base, spots = P.spots;
    if (part === 'head') spots = kind === 'tri' ? [['#c9783a', [[0.2, 0.4, 0.22, 0.4], [0.62, 0.4, 0.22, 0.4]]], ['#2e2622', [[0.42, 0.25, 0.06, 0.2]]]] : [['#fffaf0', [[0.5, 0.95, 0.5, 0.25]]]];
    if (part === 'belly') { base = kind === 'tri' ? '#fbf6ee' : '#fdf3e2'; spots = []; }
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (const [c, list] of spots) { g.fillStyle = c; for (const [x, y, rx, ry] of list) for (const dx of [-1, 0, 1]) { g.beginPath();
      // ausgefranster Rand
      for (let i = 0; i <= 40; i++) { const a = i / 40 * PI * 2, k = 1 + 0.08 * Math.sin(a * 5 + seed) + 0.05 * Math.sin(a * 11 + seed * 2); g.lineTo((x + dx) * w + Math.cos(a) * rx * w * k, y * h + Math.sin(a) * ry * h * k); }
      g.closePath(); g.fill(); } }
    for (let i = 0; i < 7000; i++) { g.fillStyle = r() < 0.5 ? P.stroke[0] : P.stroke[1]; const x = r() * w, y = r() * h; g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.6 + PI / 2); g.fillRect(0, 0, 1.4, 3 + r() * 4); g.restore(); }
  });
}

export function makeGuineaHQ(kind = 'tri', gid = 'ms') {
  const G = { group: gid };
  const furB = new THREE.MeshLambertMaterial({ color: '#ffffff', map: furTex(kind, 'body', kind === 'tri' ? 3 : 8) });
  const furH = new THREE.MeshLambertMaterial({ color: '#ffffff', map: furTex(kind, 'head', kind === 'tri' ? 5 : 9) });
  const belly = new THREE.MeshLambertMaterial({ color: '#ffffff', map: furTex(kind, 'belly', 6) });
  const white = mat(kind === 'tri' ? '#fffaf3' : '#fff6e6'), pink = mat('#eca0a6'), earM = mat(kind === 'tri' ? '#8a5236' : '#c99a64'), earIn = mat('#e7aaa6');
  const eyeM = mat('#17121a'), hi = new THREE.MeshBasicMaterial({ color: '#ffffff' }), foot = mat('#e9b0a2'), tooth = mat('#fffbee');
  const root = new THREE.Group();
  const body = group(root);                                   // springt (Popcorn) als Ganzes
  const torso = group(body, [0, 0.066, -0.01]);
  add(torso, E(36, 24), furB, [0, 0, 0], 0, [0.066, 0.061, 0.112], G);            // langer Körper
  add(torso, E(24, 16), furB, [0, -0.004, -0.06], 0, [0.064, 0.058, 0.06], G);     // runder Po
  add(torso, E(20, 14), belly, [0, -0.03, 0.01], 0, [0.05, 0.03, 0.09], { ...G, cast: false });   // Bauch
  // Kopf: sitzt ohne Hals vorne am Körper
  const head = group(torso, [0, 0.008, 0.085]);
  add(head, E(32, 22), furH, [0, 0.004, 0.012], 0, [0.047, 0.047, 0.055], G);
  for (const sx of [-1, 1]) add(head, E(18, 12), furH, [sx * 0.026, -0.016, 0.03], 0, [0.026, 0.028, 0.03], G);   // Backen
  add(head, E(18, 12), white, [0, -0.014, 0.052], 0, [0.024, 0.02, 0.018], G);                  // Schnauze
  if (kind === 'tri') add(head, E(14, 10), white, [0, 0.022, 0.05], [-0.5, 0, 0], [0.011, 0.024, 0.008], { ...G, cast: false });  // Blesse
  const nose = add(head, E(12, 8), pink, [0, -0.003, 0.068], 0, [0.0075, 0.0055, 0.004], { ...G, cast: false });
  add(head, new THREE.BoxGeometry(0.0012, 0.009, 0.002), mat('#b5707a'), [0, -0.012, 0.0685], 0, 1, { group: gid + 'L', cast: false, noPass: true });   // gespaltene Lippe
  const mouth = add(head, E(10, 8), mat('#b86a6e'), [0, -0.022, 0.06], 0, [0.006, 0.003, 0.004], { group: gid + 'M', cast: false });
  const teeth = []; for (const sx of [-1, 1]) teeth.push(add(head, new THREE.BoxGeometry(0.0048, 0.008, 0.0025), tooth, [sx * 0.0029, -0.022, 0.064], [-0.1, 0, 0], 1, { group: gid + 'T', cast: false }));
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.033, 0.014, 0.034], [0, sx * 0.75, 0]);
    add(e, new THREE.SphereGeometry(0.0118, 18, 12), eyeM, [0, 0, 0], 0, [1, 1, 0.85], G);
    add(e, new THREE.SphereGeometry(0.0036, 8, 6), hi, [sx * -0.002, 0.0045, 0.008], 0, 1, { ...G, cast: false });
    add(e, new THREE.SphereGeometry(0.0018, 6, 4), hi, [sx * 0.003, -0.003, 0.009], 0, 1, { ...G, cast: false });
    const lid = add(e, new THREE.SphereGeometry(0.0128, 14, 10, 0, PI * 2, 0, PI / 2), furH, [0, 0, 0], 0, [1, 1, 0.9], G); lid.visible = false; return { e, lid }; });
  // Blütenblatt-Ohren, hängen leicht nach außen
  const ears = [-1, 1].map(sx => { const e = group(head, [sx * 0.03, 0.036, 0.0], [0, 0, sx * -0.9]);
    add(e, E(16, 10), earM, [0, 0.012, 0], [0.3, 0, 0], [0.012, 0.016, 0.0045], { group: gid + 'E' + sx });
    add(e, E(12, 8), earIn, [0, 0.012, 0.0028], [0.3, 0, 0], [0.008, 0.011, 0.002], { group: gid + 'E' + sx, cast: false }); e.userData.sx = sx; return e; });
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const wg = new THREE.CylinderGeometry(0.0004, 0.0004, 0.045, 4); wg.rotateZ(PI / 2); wg.translate(sx * 0.0225, 0, 0);
    add(head, wg, mat('#f4efe6'), [sx * 0.012, -0.01 + k * 0.003, 0.058], [0, sx * -0.4, (k - 1) * 0.2 * sx], 1, { group: gid + 'W', cast: false, noPass: true }); }
  // Futter im Maul: Paprika-Streifen (rot) – sichtbar beim Fressen
  const food = group(head, [0, -0.026, 0.074]);
  add(food, new THREE.BoxGeometry(0.03, 0.006, 0.012), mat('#e0352b'), [0.006, 0, 0.006], [0, 0.4, 0.1], 1, { group: gid + 'F', cast: false });
  add(food, new THREE.BoxGeometry(0.03, 0.0062, 0.004), mat('#f4c9a0'), [0.006, 0, 0.0005], [0, 0.4, 0.1], 1, { group: gid + 'F', cast: false, noPass: true });
  food.visible = false;
  // Füße (vorne 2, hinten 2), kleine Zehen
  const feet = [[-0.027, 0.056], [0.027, 0.056], [-0.032, -0.058], [0.032, -0.058]].map(([x, z], i) => { const f = group(body, [x, 0.008, z]);
    add(f, E(12, 8), foot, [0, 0, 0], 0, [0.011, 0.0065, i < 2 ? 0.014 : 0.02], G);
    for (let k = -1; k <= 1; k++) add(f, E(8, 6), foot, [k * 0.0055, -0.001, (i < 2 ? 0.012 : 0.018)], 0, [0.0032, 0.0028, 0.004], { ...G, cast: false });
    return f; });
  root.userData = { body, torso, head, nose, mouth, teeth, eyes, ears, food, feet, kind };
  return root;
}

// s: x,y,z,rot, tf (Schnitt-Zeit), seed, walk, run, pop (0..1 Popcorn-Sprung), look, lookUp, chew, food, sniff, squeak, sad, sleep, flat, show, squint, peek
export function poseGuineaHQ(o, s) {
  const U = o.userData, tf = s.tf || 0, sd = s.seed || 0;
  o.visible = (s.show ?? 1) > 0.5; if (!o.visible) return;
  o.position.set(s.x || 0, s.y || 0, s.z || 0); o.rotation.order = 'YXZ'; o.rotation.set(s.pitch || 0, s.rot || 0, 0);
  const w = s.walk || 0, run = s.run || 0, gait = tf * (run ? 13 : 9) + sd * 3;
  const pop = s.pop || 0, ph = pop > 0 && pop < 1 ? pop : 0;
  const jump = Math.sin(PI * ph) * 0.1;
  const bob = (w + run) > 0 ? Math.abs(Math.sin(gait)) * (run ? 0.012 : 0.005) : 0;
  const breathe = Math.sin(tf * 3.1 + sd) * 0.003;
  U.body.position.y = bob + jump;
  U.body.rotation.set(-Math.sin(PI * ph) * 0.15, Math.sin(ph * PI * 2) * 0.5, Math.sin(ph * PI * 2) * 0.3);
  const flat = s.flat || 0, sad = s.sad || 0;
  U.torso.scale.set(1 + 0.12 * flat + breathe * 2, 1 - 0.22 * flat - 0.06 * sad + breathe * 3, 1 + 0.08 * flat);
  U.torso.position.y = 0.066 - 0.012 * flat - 0.004 * sad;
  U.feet.forEach((f, i) => { f.position.y = 0.008 + ((w + run) > 0 ? Math.max(0, Math.sin(gait + i * PI / 2)) * 0.01 : 0) + (ph ? 0.004 : 0); });
  const look = s.look || 0, up = s.lookUp || 0, sq = s.squeak || 0, chewOn = s.chew || 0;
  const chew = chewOn ? Math.sin(tf * 20 + sd) * 0.05 * chewOn : 0, sniff = (s.sniff ?? 0.5) * Math.sin(tf * 14 + sd) * 0.03;
  U.head.rotation.set(-0.3 * sq - 0.35 * up + 0.28 * sad + 0.12 * flat + chew * 0.5 + sniff * 0.3, look * 0.7, look * 0.08);
  U.nose.scale.set(0.0075 * (1 + Math.abs(sniff) * 4), 0.0055, 0.004);
  const mo = Math.max(sq * (0.6 + 0.4 * Math.abs(Math.sin(tf * 16))), chewOn ? Math.abs(Math.sin(tf * 20 + sd)) * 0.6 : 0);
  U.mouth.scale.set(0.006, 0.003 + 0.006 * mo, 0.004);
  U.teeth.forEach(t => { t.visible = mo > 0.3; });
  U.food.visible = !!s.food && chewOn > 0.3;
  U.ears.forEach(e => { e.rotation.z = e.userData.sx * (-0.9 - 0.35 * sad + 0.15 * up) + Math.sin(tf * 2 + sd + e.userData.sx) * 0.03; e.rotation.x = -0.2 * sq; });
  // Blinzeln, Augen zu im Schlaf
  const bl = ((tf + sd * 1.7) % 3.7) < 0.12 ? 1 : 0;
  const shut = Math.max(s.sleep || 0, bl, (s.squint || 0) * 0.6, sad * 0.35);
  U.eyes.forEach(({ lid }) => { lid.visible = shut > 0.05; lid.rotation.x = -PI / 2 + shut * PI / 2 * 0.98; });
}
