// Outro-Tiere für die Telefon-Abfrage (Folge 4): Hamster (aus folgen/2026-12-07-hamster) + Landschildkröte (aus Videos/05 Schildkroete)
import * as THREE from 'three';
import { mat, add as add0, group, box, canvasTex, rng, clamp01 } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const TS = 1.0;
const HG = '#e9a560', HC = '#fbf0dc', HD = '#c98742';
function hamTex() {   // Kugel-UV: vorne (+z) bei u = 0,25; oben v = 1
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = HG; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, h * 0.45, 0, h); gr.addColorStop(0, 'rgba(251,240,220,0)'); gr.addColorStop(0.35, HC); gr.addColorStop(1, HC); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(201,135,66,0.55)'; g.fillRect(0, 0, w, h * 0.12);
  });
}
function headTexH() {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = HG; g.fillRect(0, 0, w, h);
    const cx = w * 0.25;
    g.fillStyle = HC; g.beginPath(); g.ellipse(cx, h * 0.68, w * 0.12, h * 0.3, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx, h * 0.98, w * 0.5, h * 0.12, 0, 0, 7); g.fill();
    g.fillStyle = HD; g.beginPath(); g.ellipse(cx, h * 0.3, w * 0.025, h * 0.12, 0, 0, 7); g.fill();
    g.strokeStyle = '#8a4a2a'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, h * 0.6); g.lineTo(cx, h * 0.655); g.stroke();
    g.beginPath(); g.arc(cx - 8, h * 0.655, 8, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(cx + 8, h * 0.655, 8, 0, Math.PI); g.stroke();
  });
}
export function makeHamster() {
  const root = new THREE.Group(), G = { group: 'ham' };
  const fur = new THREE.MeshLambertMaterial({ color: '#ffffff', map: hamTex() }), headM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: headTexH() });
  const gold = mat(HG), cream = mat(HC), pink = mat('#f0a8a8');
  const body = new THREE.Group(); body.position.set(0, 0.05, 0); root.add(body);
  const rear = new THREE.Group(); body.add(rear); const front = new THREE.Group(); body.add(front);
  add(rear, new THREE.SphereGeometry(1, 28, 20), fur, [0, 0.0, -0.028], 0, [0.056, 0.05, 0.062], G);
  add(front, new THREE.SphereGeometry(1, 28, 20), fur, [0, 0.004, 0.022], 0, [0.05, 0.046, 0.055], G);
  const head = new THREE.Group(); head.position.set(0, 0.022, 0.062); front.add(head);
  add(head, new THREE.SphereGeometry(1, 28, 20), headM, [0, 0, 0], 0, [0.043, 0.04, 0.044], G);
  add(head, new THREE.SphereGeometry(0.0085, 12, 8), mat('#e57f8f'), [0, -0.004, 0.044], 0, [1.2, 0.8, 0.8], G);
  const cheeks = [-1, 1].map(s => add(head, new THREE.SphereGeometry(1, 18, 14), cream, [s * 0.026, -0.013, 0.018], 0, [0.02, 0.018, 0.022], G));
  const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.025, 0.012, 0.031); e.rotation.y = s * 0.55; head.add(e);
    add(e, new THREE.SphereGeometry(0.0105, 14, 10), mat('#16141a'), [0, 0, 0], 0, [1, 1.05, 0.6], G);
    add(e, new THREE.SphereGeometry(0.0032, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [s * 0.002, 0.004, 0.006], 0, 1, { ...G, cast: false }); eyes.push(e); }
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.027, 0.036, -0.006); e.rotation.set(-0.2, 0, -s * 0.35); head.add(e);
    add(e, new THREE.SphereGeometry(1, 16, 12), gold, [0, 0.008, 0], 0, [0.014, 0.016, 0.006], G);
    add(e, new THREE.SphereGeometry(1, 16, 12), mat('#f2b8b0'), [0, 0.008, 0.004], 0, [0.009, 0.011, 0.003], G); }
  const wm = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) add(head, new THREE.CylinderGeometry(0.0007, 0.0005, 0.04, 4), wm, [s * 0.03, -0.006 + k * 0.005, 0.036], [0, 0, s * (Math.PI / 2 - 0.1 + k * 0.2)], 1, { cast: false, receive: false, noPass: true });
  const legs = [];
  const leg = (par, x, z, f) => { const l = new THREE.Group(); l.position.set(x, -0.02, z); par.add(l);
    add(l, new THREE.SphereGeometry(1, 12, 8), cream, [0, -0.014, 0], 0, [0.012, 0.02, 0.013], G);
    add(l, new THREE.SphereGeometry(1, 10, 8), pink, [0, -0.03, 0.006], 0, [0.011, 0.005, 0.014], G); l.userData.front = f; legs.push(l); return l; };
  leg(front, -0.026, 0.045, 1); leg(front, 0.026, 0.045, 1); leg(rear, -0.034, -0.045, 0); leg(rear, 0.034, -0.045, 0);
  add(rear, new THREE.SphereGeometry(0.009, 10, 8), mat(HD), [0, 0.006, -0.088], 0, 1, G);
  root.userData = { body, rear, front, head, cheeks, eyes, legs };
  return root;
}
// p: { x, y, z, rot, tf, run(0..1), walk(Phase), up, sleep, cheeks, bend, roll, dig, head, look, peek, show, scale }
export function poseHamster(H, p) {
  const u = H.userData, tf = p.tf || 0;
  H.visible = p.show !== 0;
  H.position.set(p.x, p.y || 0, p.z);
  H.rotation.set(0, p.rot || 0, (p.roll || 0) * Math.sin(tf * 4.5) * 0.6);
  H.scale.setScalar(p.scale || 1);
  const run = p.run || 0, up = p.up || 0, sl = p.sleep || 0, ph = p.walk || 0, bend = p.bend || 0;
  u.body.position.y = 0.05 + Math.abs(Math.sin(ph)) * 0.008 * run + up * 0.035 - sl * 0.012;
  u.body.rotation.set(-up * 1.15, 0, 0);
  u.body.scale.set(1 + sl * 0.12, 1 - sl * 0.12, 1 - sl * 0.18 + Math.sin(ph * 2) * 0.04 * run);
  u.rear.rotation.x = bend * 0.5 + up * 0.25; u.front.rotation.x = -bend * 0.5;
  u.rear.position.y = bend * 0.012; u.front.position.y = bend * 0.006;
  u.head.rotation.set((p.head || 0) + up * 0.95 - bend * 0.2 + sl * 0.5 + Math.sin(tf * 9) * 0.03 * (p.sniff || 0), (p.look || 0) + sl * 0.3, 0);
  const ch = p.cheeks || 0; u.cheeks.forEach(c => c.scale.set(0.02 + 0.026 * ch, 0.018 + 0.02 * ch, 0.022 + 0.02 * ch));
  const ez = Math.max(sl > 0.5 ? 1 : 0, p.blink || 0);
  u.eyes.forEach(e => e.scale.set(1, Math.max(0.1, 1 - 0.9 * ez), 1));
  u.legs.forEach((l, i) => { const sw = Math.sin(ph + (i % 2 ? Math.PI : 0) + (l.userData.front ? 0 : Math.PI / 2)) * 0.9 * run;
    let rx = sw; if (l.userData.front && up) rx = rx * (1 - up) + up * (-0.6 + Math.sin(tf * 16 + i * 2) * 0.5 * (p.scratch || 0));
    if (l.userData.front && p.dig) rx += Math.sin(tf * 22 + i * 2) * 0.7 * p.dig;
    l.rotation.set(rx - sl * 0.6, 0, 0); l.visible = sl < 0.7; });
}

// ---------- tortoise (Griechische Landschildkröte), +z forward, shell length ~0.2 m ----------
const shellTex = canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#7a5530'; g.fillRect(0, 0, w, h);
  const cell = (x, y, cw, chh, base) => {
    g.fillStyle = base; g.beginPath(); g.roundRect(x + 7, y + 7, cw - 14, chh - 14, 18); g.fill();
    g.fillStyle = 'rgba(120,80,40,0.55)'; g.beginPath(); g.ellipse(x + cw * 0.5, y + chh * 0.42, cw * 0.18, chh * 0.2, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,240,200,0.35)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x + 16, y + 16, cw - 32, chh - 32, 12); g.stroke();
  };
  // rings from the top (v=1, canvas y=0) to the rim (canvas y=h)
  cell(0, 0, w, 110, '#e3bd68');
  const rows = [[110, 300, 6, '#e8c271'], [300, 440, 11, '#dcb460'], [440, 512, 22, '#cfa556']];
  rows.forEach(([y0, y1, n, c], ri) => { for (let i = 0; i < n; i++) cell(i * w / n + (ri % 2 ? w / n / 2 : 0), y0, w / n, y1 - y0, c); cell(-w / n / 2, y0, w / n, y1 - y0, c); });
});
export function buildTortoise() {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const G = { group: 'turtle' };
  const skin = mat('#c3b487'), skinD = mat('#9d8f65'), dark = mat('#262428');
  root.userData.shell = add(body, new THREE.SphereGeometry(0.1, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ map: shellTex }), [0, 0.038, 0], [0, 0, 0], [0.8, 0.9, 1.0], G);
  add(body, new THREE.CylinderGeometry(0.1, 0.095, 0.014, 40), mat('#a67c45'), [0, 0.036, 0], [0, 0, 0], [0.81, 1, 1.01], G);   // marginal rim
  add(body, new THREE.CylinderGeometry(0.092, 0.088, 0.016, 32), mat('#eadbaa'), [0, 0.026, 0], [0, 0, 0], [0.78, 1, 0.95], G);  // plastron
  // shell humps (pyramiding) – grow only in the "too much protein" moment
  root.userData.humps = [];
  [[0, 0], [0, 0.05], [0, -0.05], [0.042, 0.025], [-0.042, 0.025], [0.042, -0.03], [-0.042, -0.03]].forEach(([x, z]) => {
    const q = Math.max(0, 1 - (x / 0.08) ** 2 - (z / 0.1) ** 2), y = 0.038 + 0.09 * Math.sqrt(q);
    const n = new THREE.Vector3(x / 0.0064, (y - 0.038) / 0.0081, z / 0.01).normalize();
    const hm = add(body, new THREE.ConeGeometry(0.025, 0.034, 6), mat('#d4a656'), [x, y - 0.004, z], [0, 0, 0], 1, G);
    hm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); hm.visible = false; root.userData.humps.push(hm);
  });
  // head on a neck pivot
  const neck = group(body, [0, 0.045, 0.085]); root.userData.neck = neck;
  add(neck, new THREE.CylinderGeometry(0.017, 0.02, 0.05, 12), skin, [0, 0.005, 0.02], [Math.PI / 2 - 0.35, 0, 0], 1, G);
  const head = group(neck, [0, 0.016, 0.048]); root.userData.head = head;
  add(head, new THREE.SphereGeometry(0.024, 18, 14), skin, [0, 0, 0], [0, 0, 0], [0.9, 0.82, 1.25], G);
  add(head, new THREE.SphereGeometry(0.014, 12, 10), skinD, [0, -0.006, 0.022], [0, 0, 0], [1, 0.7, 0.9], G);   // beak
  root.userData.jaw = add(head, new THREE.SphereGeometry(0.012, 10, 8), skinD, [0, -0.013, 0.016], [0, 0, 0], [1, 0.5, 1.1], G);
  for (const sx of [-1, 1]) {
    add(head, new THREE.SphereGeometry(0.0065, 10, 8), dark, [sx * 0.015, 0.006, 0.015], [0, 0, 0], 1, G);
    add(head, new THREE.SphereGeometry(0.0022, 6, 5), mat('#ffffff'), [sx * 0.017, 0.009, 0.0195], [0, 0, 0], 1, G);
  }
  // elephant legs with claws
  root.userData.legs = [];
  [[-0.058, 0.06], [0.058, 0.06], [-0.055, -0.06], [0.055, -0.06]].forEach(([x, z], i) => {
    const p = group(body, [x, 0.04, z]);
    add(p, new THREE.CylinderGeometry(0.019, 0.017, 0.04, 10), skin, [x > 0 ? 0.006 : -0.006, -0.02, 0], [0, 0, x > 0 ? 0.25 : -0.25], 1, G);
    for (let k = -1; k <= 1; k++) add(p, new THREE.SphereGeometry(0.0045, 6, 5), mat('#e8dcc0'), [(x > 0 ? 0.012 : -0.012) + k * 0.007, -0.039, 0.012], [0, 0, 0], 1, G);
    root.userData.legs.push(p);
  });
  add(body, new THREE.ConeGeometry(0.009, 0.03, 8), skin, [0, 0.03, -0.1], [-Math.PI / 2 - 0.4, 0, 0], 1, G);
  root.userData.body = body;
  root.scale.setScalar(TS);
  return root;
}
// walk: phase; retract 0..1 (head/legs in); chew 0..1; humps 0..1; look: head yaw; nod: head pitch
export function poseTortoise(o, { walk = 0, amp = 0, retract = 0, chew = 0, humps = 0, look = 0, nod = 0, tf = 0, idle = 1 } = {}) {
  const u = o.userData, r = clamp01(retract);
  const breathe = Math.sin(tf * 2.1) * 0.0015 * idle * (1 - r);
  u.body.position.y = Math.abs(Math.sin(walk * Math.PI * 2)) * 0.005 * amp + breathe - r * 0.012;
  u.body.rotation.z = Math.sin(walk * Math.PI * 2) * 0.03 * amp;
  u.neck.position.z = 0.085 - r * 0.045; u.neck.scale.setScalar(1 - r * 0.45);
  u.neck.rotation.y = look; u.neck.rotation.x = nod + Math.sin(walk * Math.PI * 4) * 0.06 * amp;
  u.head.rotation.x = chew > 0 ? Math.sin(tf * 9) * 0.12 * chew : 0;
  u.jaw.position.y = -0.013 - Math.max(0, Math.sin(tf * 9)) * 0.006 * chew;
  u.legs.forEach((l, i) => {
    const ph = walk * Math.PI * 2 + ((i === 0 || i === 3) ? 0 : Math.PI);
    l.rotation.x = Math.sin(ph) * 0.45 * (1 - r) * amp;
    l.position.y = 0.04 + Math.max(0, Math.cos(ph)) * 0.008 * (1 - r) * amp + r * 0.008;
    l.scale.setScalar(1 - r * 0.5);
  });
  u.humps.forEach((h, i) => { const k = clamp01(humps * 1.4 - i * 0.06); h.visible = k > 0.01; h.scale.set(1, Math.max(0.01, k), 1); });
}

