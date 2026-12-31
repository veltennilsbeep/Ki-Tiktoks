// Outro-Tiere ab Folge 12 (Telefon: Katze vs. Farbmaus): makeCat/poseCat aus folgen/2026-12-06-katze/code/katze.js (rot getigert),
// makeMouseHQ/poseMouse = Farbmaus (weiß mit braunen Flecken, große runde Ohren, große Augen) auf Basis der Ratte (outro_tiere4.js)
import * as THREE from 'three';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
import { makeRatHQ, poseRat } from './outro_tiere4.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const PI = Math.PI;
const CO = '#eea25a', CS = '#cf7a36', CW = '#fbf3e6';
// Kugel-UV: vorne (+z) liegt bei u = 0,25, oben bei v = 1
function bodyTex() {
  return canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = CO; g.fillRect(0, 0, w, h);
    // Bauch weiß (unten), Brust weiß (vorne unten)
    const gr = g.createLinearGradient(0, h * 0.6, 0, h); gr.addColorStop(0, 'rgba(251,243,230,0)'); gr.addColorStop(0.4, CW); gr.addColorStop(1, CW); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = CW; g.beginPath(); g.ellipse(w * 0.25, h * 0.66, w * 0.07, h * 0.22, 0, 0, 7); g.fill();
    // Tigerstreifen: quer über den Rücken (ringsum, aber nicht auf Brust/Bauch)
    g.fillStyle = CS;
    for (let i = 0; i < 22; i++) { const x = (i + 0.5) * w / 22; if (Math.abs(x - w * 0.25) < w * 0.07) continue;
      g.beginPath(); g.moveTo(x - 9, 0); g.bezierCurveTo(x + 14, h * 0.18, x - 10, h * 0.36, x + 4, h * 0.56); g.lineTo(x + 11, h * 0.53); g.bezierCurveTo(x - 2, h * 0.36, x + 22, h * 0.18, x + 6, 0); g.closePath(); g.fill(); }
    g.fillStyle = '#c8722f'; g.fillRect(0, 0, w, h * 0.06);   // dunkler Rückenstreifen
  });
}
function headTex() {
  return canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = CO; g.fillRect(0, 0, w, h);
    const cx = w * 0.25;
    // Schnauze + Kinn weiß
    g.fillStyle = CW;
    g.beginPath(); g.ellipse(cx, h * 0.66, w * 0.06, h * 0.12, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx - w * 0.032, h * 0.6, w * 0.04, h * 0.075, 0.3, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx + w * 0.032, h * 0.6, w * 0.04, h * 0.075, -0.3, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx, h * 0.8, w * 0.045, h * 0.12, 0, 0, 7); g.fill();
    // Mund (ω) unter der Nase
    g.strokeStyle = '#8a4a2a'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, h * 0.6); g.lineTo(cx, h * 0.645); g.stroke();
    g.beginPath(); g.arc(cx - 12, h * 0.645, 12, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(cx + 12, h * 0.645, 12, 0, Math.PI); g.stroke();
    // "M" auf der Stirn + Streifen über den Kopf
    g.fillStyle = CS;
    for (const dx of [-36, -12, 12, 36]) { g.beginPath(); g.ellipse(cx + dx, h * 0.24 + Math.abs(dx) * 0.25, 7, h * 0.12, dx * 0.006, 0, 7); g.fill(); }
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(cx + s * (w * 0.11 + k * 22), h * (0.5 + k * 0.03), 26, 6, s * 0.3, 0, 7); g.fill(); }  // Wangenstreifen
    for (let i = 0; i < 9; i++) { const x = cx + w * 0.5 + (i - 4) * 34; g.beginPath(); g.ellipse(((x % w) + w) % w, h * 0.3, 9, h * 0.2, 0, 0, 7); g.fill(); } // Hinterkopf
  });
}
const ringTex = (dark) => canvasTex(64, 64, (g, w, h) => { g.fillStyle = dark ? CS : CO; g.fillRect(0, 0, w, h); });
export function makeCat() {
  const root = new THREE.Group(), G = { group: 'cat' };
  root.rotation.order = 'YXZ';
  const fur = new THREE.MeshLambertMaterial({ color: '#ffffff', map: bodyTex() }), headM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: headTex() });
  const orange = mat(CO), white = mat(CW), dark = mat(CS);
  const hip = new THREE.Group(); hip.position.set(0, 0.17, -0.12); root.add(hip);
  const body = new THREE.Group(); hip.add(body);
  // Rumpf: ein langes Ellipsoid, vorne etwas höher (Brust)
  add(body, new THREE.SphereGeometry(1, 32, 22), fur, [0, 0.035, 0.12], [-0.06, 0, 0], [0.078, 0.085, 0.2], G);
  // Hals
  add(body, new THREE.SphereGeometry(1, 20, 14), orange, [0, 0.085, 0.27], [0.6, 0, 0], [0.05, 0.065, 0.055], G);
  const head = new THREE.Group(); head.position.set(0, 0.13, 0.33); body.add(head);
  add(head, new THREE.SphereGeometry(1, 32, 24), headM, [0, 0, 0], 0, [0.068, 0.06, 0.064], G);
  add(head, new THREE.SphereGeometry(0.009, 12, 8), mat('#e88a96'), [0, -0.012, 0.064], 0, [1.25, 0.7, 0.7], G);   // Nase
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.028, 0.01, 0.052); e.rotation.set(0, s * 0.35, s * -0.12); head.add(e);
    add(e, new THREE.SphereGeometry(0.0155, 16, 12), mat('#a6d46a'), [0, 0, 0], 0, [1.25, 0.95, 0.45], G);
    add(e, new THREE.SphereGeometry(0.01, 10, 8), mat('#1f1c22'), [0, 0, 0.004], 0, [0.32, 1.35, 0.5], G);
    add(e, new THREE.SphereGeometry(0.0035, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [s * 0.004, 0.005, 0.008], 0, 1, { ...G, cast: false });
    eyes.push(e);
  }
  const ears = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.04, 0.045, -0.008); e.rotation.z = -s * 0.32; head.add(e);
    add(e, new THREE.ConeGeometry(0.03, 0.062, 3), orange, [0, 0.028, 0], [0, s * 0.35, 0], [1, 1, 0.55], G);
    add(e, new THREE.ConeGeometry(0.019, 0.042, 3), mat('#f2b8b0'), [0, 0.022, 0.006], [0, s * 0.35, 0], [1, 1, 0.35], G);
    ears.push(e);
  }
  // Schnurrhaare (ohne Outline-Pass)
  const wm = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const w = add(head, new THREE.CylinderGeometry(0.0012, 0.0008, 0.07, 4), wm, [s * 0.045, -0.018 + k * 0.006, 0.05], [0, 0, s * (Math.PI / 2 - 0.12 + k * 0.12)], 1, { cast: false, receive: false, noPass: true });
    w.position.x = s * 0.06;
  }
  // Schwanz: 11 Segmente, geringelt, Spitze dunkel
  const tail = []; let par = new THREE.Group(); par.position.set(0, 0.05, -0.06); body.add(par); const tailRoot = par;
  for (let k = 0; k < 11; k++) { const seg = new THREE.Group(); seg.position.set(0, 0, k ? -0.034 : 0); par.add(seg);
    const r = 0.0165 - k * 0.0006, m = k % 2 || k > 8 ? dark : orange;
    add(seg, new THREE.CylinderGeometry(r, r + 0.0006, 0.036, 10), m, [0, 0, -0.017], [Math.PI / 2, 0, 0], 1, G);
    add(seg, new THREE.SphereGeometry(r, 10, 8), m, [0, 0, -0.034], 0, 1, G);
    tail.push(seg); par = seg; }
  // Vorderbeine: kräftiger Oberarm, schlanker Unterarm, Pfote
  const mkFront = (x) => { const l = new THREE.Group(); l.position.set(x, 0.0, 0.25); body.add(l);
    add(l, new THREE.SphereGeometry(1, 14, 10), orange, [0, -0.03, 0], 0, [0.03, 0.06, 0.04], G);
    add(l, new THREE.CylinderGeometry(0.02, 0.017, 0.17, 12).translate(0, -0.085, 0), orange, [0, 0, 0], 0, 1, G);
    add(l, new THREE.SphereGeometry(1, 12, 8), white, [0, -0.17, 0.01], 0, [0.022, 0.014, 0.03], G);
    l.userData = { len: 0.17 }; return l; };
  const front = [-1, 1].map(s => mkFront(s * 0.042));
  // Hinterbeine: Oberschenkel (dick) → Knie, Unterschenkel nach hinten → Sprunggelenk, Mittelfuß nach vorne
  const mkHind = (x) => { const l = new THREE.Group(); l.position.set(x, 0, 0); hip.add(l);
    add(l, new THREE.SphereGeometry(1, 16, 12), fur, [0, -0.025, 0.02], 0, [0.042, 0.07, 0.068], G);
    const shin = new THREE.Group(); shin.position.set(0, -0.06, 0.03); l.add(shin);
    add(shin, new THREE.CylinderGeometry(0.019, 0.015, 0.075, 10).translate(0, -0.0375, 0), orange, [0, 0, 0], 0, 1, G);
    const hock = new THREE.Group(); hock.position.set(0, -0.075, 0); shin.add(hock);
    add(hock, new THREE.CylinderGeometry(0.014, 0.014, 0.05, 10).translate(0, -0.025, 0), orange, [0, 0, 0], 0, 1, G);
    add(hock, new THREE.SphereGeometry(1, 12, 8), white, [0, -0.05, 0.012], 0, [0.021, 0.013, 0.03], G);
    l.userData = { shin, hock }; return l; };
  const hind = [-1, 1].map(s => mkHind(s * 0.048));
  root.userData = { hip, body, head, eyes, ears, tail, tailRoot, front, hind };
  return root;
}
// p: { x, y, z, rot, walk (Phase), amp, run, sit, up, lie, scratch, paw, hang, crouch, head, look, eyes(0 offen..1 zu), tailUp, tailWrap, pitch, tf }
export function poseCat(C, p) {
  const u = C.userData, tf = p.tf || 0;
  C.visible = p.visible !== false;
  const sit = p.sit || 0, up = p.up || 0, lie = p.lie || 0, hang = p.hang || 0, crouch = p.crouch || 0, run = p.run || 0;
  const amp = p.amp || 0, ph = p.walk || 0;
  C.position.set(p.x, p.y || 0, p.z);
  C.rotation.set(-hang * 1.5 + (p.pitch || 0), p.rot || 0, 0);
  const hipY = 0.165 - 0.1 * sit - 0.02 * up - 0.11 * lie - 0.05 * crouch + Math.abs(Math.sin(ph)) * 0.01 * amp * (1 + run);
  u.hip.position.set(0, hipY, -0.12 - 0.02 * sit);
  const bodyPitch = -0.8 * sit - 1.2 * up + 0.08 * crouch + Math.sin(ph * 2) * 0.03 * amp * run;
  u.body.rotation.set(bodyPitch, 0, Math.sin(ph) * 0.03 * amp);
  u.body.scale.set(1 + 0.15 * lie, 1 - 0.15 * lie, 1 - 0.18 * lie - 0.1 * sit + 0.06 * run * amp);
  u.head.rotation.set((p.head || 0) - bodyPitch * (1 - 0.3 * up) * 0.85 + 0.35 * lie + 0.25 * hang, (p.look || 0) + 0.5 * lie, 0.25 * lie);
  const ez = Math.max(p.eyes || 0, lie > 0.5 && p.sleep ? 1 : 0);
  u.eyes.forEach(e => e.scale.set(1, Math.max(0.08, 1 - 0.92 * ez), 1));
  u.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.x = (p.earsBack || 0) * -0.8 + Math.sin(tf * 3 + i) * 0.03; e.rotation.z = -s * (0.32 + 0.4 * (p.earsBack || 0)); });
  // Vorderbeine
  const shoulderY = hipY + Math.sin(-bodyPitch) * 0.25 * (1 - 0.1 * sit);
  u.front.forEach((l, i) => {
    const s = i ? 1 : -1, sw = Math.sin(ph + (i ? Math.PI : 0)) * (0.45 + 0.35 * run) * amp;
    let rx = -bodyPitch + sw, scl = 1;
    if (sit > 0 || crouch > 0) { const need = Math.max(0.08, shoulderY) / l.userData.len; scl = 1 + (Math.min(1.45, need) - 1) * Math.max(sit, crouch); }
    if (up > 0) rx = rx * (1 - up) + up * (-0.15 - 1.25 * (p.scratch ? (0.5 + 0.5 * Math.sin(tf * 14 + i * Math.PI)) * 0.35 + 0.65 : 1));
    if (p.paw && i === 1) rx = rx * (1 - p.paw) + p.paw * (-1.6 + Math.sin(tf * 9) * 0.25);
    if (hang) rx = rx * (1 - hang) + hang * (-0.75 + s * 0.08 + Math.sin(tf * 2 + i) * 0.05);
    if (lie) { rx = rx * (1 - lie) + lie * -1.45; scl = scl * (1 - lie) + lie * 0.75; }
    l.rotation.set(rx, 0, s * 0.06 * hang);
    l.scale.set(1, scl, 1);
  });
  // Hinterbeine: Stehen = Knie nach vorne, Sprunggelenk nach hinten; Sitzen = alles zusammengefaltet
  u.hind.forEach((l, i) => {
    const s = i ? 1 : -1, sw = Math.sin(ph + (i ? 0 : Math.PI)) * (0.4 + 0.35 * run) * amp;
    let thigh = sw + 0.1, shin = 0.55, hock = -0.6;
    const fold = Math.max(sit, lie);
    thigh = thigh * (1 - fold) + fold * -0.9; shin = shin * (1 - fold) + fold * 2.2; hock = hock * (1 - fold) + fold * -1.3;
    thigh += crouch * -0.3; shin += crouch * 0.6; hock -= crouch * 0.3;
    if (up) { thigh = thigh * (1 - up) + up * 0.9; }
    if (hang) { thigh = thigh * (1 - hang) + hang * 0.35; shin = shin * (1 - hang) + hang * 0.6; hock = hock * (1 - hang) + hang * -0.4; }
    l.rotation.set(thigh, 0, 0); l.userData.shin.rotation.x = shin; l.userData.hock.rotation.x = hock;
  });
  const tu = p.tailUp ?? 0.6, wrap = Math.max(p.tailWrap || 0, lie);
  u.tailRoot.rotation.set(0.4 + tu * 0.9 - 0.4 * wrap - 0.9 * hang - up * 0.3, 0, 0);
  u.tail.forEach((sg, k) => { if (!k) return; const sway = Math.sin(tf * 2.2 - k * 0.6) * 0.1 * (1 - wrap);
    sg.rotation.set(-tu * 0.08 + (k > 6 ? -tu * 0.2 : 0) + (1 - tu) * 0.03 + hang * 0.04, sway + wrap * 0.34, 0); });
}


// Farbmaus: weiß mit brauner Kappe, große Ohren/Augen
export const makeMouseHQ = () => makeRatHQ('m');
export const poseMouse = poseRat;
