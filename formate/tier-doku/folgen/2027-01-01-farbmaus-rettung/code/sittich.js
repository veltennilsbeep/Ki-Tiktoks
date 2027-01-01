// Tier-Doku Rettungs-Reihe #11 – Wellensittich (HQ): +z = vorne, Wurzel = Füße auf der Stange, ~17 cm inkl. Schwanz.
// 'a' = gerettet (grün/gelb, Hahn mit blauer Wachshaut), 'b' = Partnerin (himmelblau/weiß, braune Wachshaut).
import * as THREE from 'three';
import { mat, add as add0, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const PI = Math.PI;
export const SIT = {
  a: { body: '#6cc23e', belly: '#8cd85a', face: '#f6e04a', wing: '#f3e27c', bar: '#24222a', tail: '#2c6a78', cere: '#4f74d8', cheek: '#4a58c4', prim: '#3b5e34' },
  n: { body: '#8e8f96', belly: '#a2a3a8', face: '#f7df4e', wing: '#8e8f96', bar: '#24222a', tail: '#6e6f76', cere: '#c9c2b8', cheek: '#f08a3a', prim: '#5e5f66', plain: true },   // Nymphensittich (Telefon ab Folge 14)
  b: { body: '#58a6ea', belly: '#78bcf4', face: '#f8f8f2', wing: '#f2f4f2', bar: '#24222a', tail: '#2c4d92', cere: '#b58a62', cheek: '#4a58c4', prim: '#36507a' },
};
const featherTex = (base, dark, light, seed = 3, rep = 2) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  for (let row = 0; row < 16; row++) for (let x = (row % 2) * 16; x < w + 32; x += 32) { g.strokeStyle = r() < 0.5 ? dark : light; g.lineWidth = 3; g.beginPath(); g.arc(x, row * 32 + 8, 14, 0.15 * PI, 0.85 * PI); g.stroke(); } }, [rep, rep]);
// Kopf: Gesichtsmaske vorne (u≈0.25), Wellenmuster auf Scheitel/Nacken, Kehlpunkte, violette Wangenflecken
function headTex(c) {
  return canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = c.face; g.fillRect(0, 0, w, h);
    g.strokeStyle = c.bar; g.lineCap = 'round';
    if (c.plain) { const gr = g.createLinearGradient(0, h * 0.55, 0, h * 0.95); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, c.body); g.fillStyle = gr; g.fillRect(w * 0.42, h * 0.5, w * 0.66, h * 0.5);
      g.fillStyle = c.cheek; for (const dx of [-0.1, 0.1]) { g.beginPath(); g.ellipse(w * 0.25 + dx * w, h * 0.66, 30, 34, 0, 0, 7); g.fill(); } return; }
    for (let row = 0; row < 9; row++) { const y = 84 + row * 24, ext = row < 3 ? 1 : row < 6 ? 0.86 : 0.72; g.lineWidth = 9 - row * 0.4;
      for (let x = 0; x < w; x += 46) { const u = (x / w + 0.75) % 1, dist = Math.min(Math.abs(u - 0.25), 1 - Math.abs(u - 0.25));
        if (dist < 0.5 - 0.5 * ext + 0.17) continue; g.beginPath(); g.arc(x + 23, y, 18, 0.15 * PI, 0.85 * PI); g.stroke(); } }
    // Hinterkopf/Nacken unten in Körperfarbe (Übergang)
    const gr = g.createLinearGradient(0, h * 0.78, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, c.body);
    g.fillStyle = gr; g.fillRect(w * 0.45, h * 0.78, w * 0.6, h * 0.22);
    const cx = w * 0.25;
    g.fillStyle = '#1a1a21'; for (const dx of [-0.05, -0.017, 0.017, 0.05]) { g.beginPath(); g.ellipse(cx + dx * w, h * 0.86, 12, 11, 0, 0, 7); g.fill(); }
    g.fillStyle = c.cheek; for (const dx of [-0.105, 0.105]) { g.beginPath(); g.ellipse(cx + dx * w, h * 0.74, 20, 26, 0, 0, 7); g.fill(); }
  });
}
// Flügeldecken: schwarze Federn mit hellem Saum (typisches Wellenmuster)
function wingTex(c) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = c.wing; g.fillRect(0, 0, w, h);
    if (c.plain) { g.fillStyle = '#f4f4f0'; g.fillRect(0, h * 0.18, w, h * 0.3); g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 3; for (let row = 0; row < 14; row++) for (let x = (row % 2) * 24 - 24; x < w + 48; x += 48) { g.beginPath(); g.arc(x, row * 34 + 6, 19, 0.1 * PI, 0.9 * PI); g.stroke(); }
      const gr = g.createLinearGradient(0, h * 0.75, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, c.prim); g.fillStyle = gr; g.fillRect(0, h * 0.75, w, h * 0.25); return; }
    // Deckfedern: dicke schwarze Bögen (U-Form) in versetzten Reihen -> typisches Wellenmuster
    g.strokeStyle = c.bar; g.lineCap = 'round';
    for (let row = 0; row < 14; row++) { g.lineWidth = 13 + row * 0.6; for (let x = (row % 2) * 24 - 24; x < w + 48; x += 48) { g.beginPath(); g.arc(x, row * 34 + 6, 19, 0.08 * PI, 0.92 * PI); g.stroke(); } }
    const gr = g.createLinearGradient(0, h * 0.8, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, c.prim); g.fillStyle = gr; g.fillRect(0, h * 0.8, w, h * 0.2);
  });
}
export function makeSittichHQ(key = 'a') {
  const c = SIT[key], G = { group: 'sit' + key }, GW = { group: 'sitW' + key }, GL = { group: 'sitL' + key };
  const root = new THREE.Group(); const tilt = new THREE.Group(); root.add(tilt);
  const body = new THREE.Group(); body.position.set(0, 0.05, 0); tilt.add(body);
  const torso = new THREE.Group(); body.add(torso);
  add(torso, new THREE.SphereGeometry(1, 30, 22), mat('#ffffff', { map: featherTex(c.body, 'rgba(0,0,0,0.12)', 'rgba(255,255,255,0.18)', 3 + key.length, 2) }), [0, 0, 0], [0.3, 0, 0], [0.03, 0.05, 0.034], G);
  add(torso, new THREE.SphereGeometry(1, 24, 16), mat('#ffffff', { map: featherTex(c.belly, 'rgba(0,0,0,0.08)', 'rgba(255,255,255,0.22)', 5, 2) }), [0, -0.006, 0.011], [0.3, 0, 0], [0.026, 0.04, 0.027], G);
  // Schwanz: zwei lange Mittelfedern + kürzere seitliche Federn
  const tail = new THREE.Group(); tail.position.set(0, -0.032, -0.022); tail.rotation.x = -2.45; body.add(tail);
  { const tm = mat(c.tail);
    for (const s of [-1, 1]) { const tg = new THREE.BoxGeometry(0.008, 0.095, 0.0035); tg.translate(0, 0.0475, 0); add(tail, tg, tm, [s * 0.0045, 0, 0], [0, 0, s * 0.035], 1, GW); }
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const L = 0.06 - k * 0.012, tg = new THREE.BoxGeometry(0.008, L, 0.003); tg.translate(0, L / 2, 0); add(tail, tg, mat(c.prim), [s * (0.008 + k * 0.004), 0, -0.002], [0, 0, s * (0.12 + k * 0.1)], 1, GW); } }
  // Kopf
  const head = new THREE.Group(); head.position.set(0, 0.054, 0.016); head.scale.setScalar(0.88); body.add(head);
  add(head, new THREE.SphereGeometry(0.027, 30, 22), mat('#ffffff', { map: headTex(c) }), [0, 0, 0], 0, 1, G);
  // Stirn leicht vorgewölbt
  add(head, new THREE.SphereGeometry(1, 18, 12), mat(c.face), [0, 0.008, 0.012], 0, [0.018, 0.014, 0.016], G);
  // Schnabel: Oberschnabel hakenförmig nach unten, Unterschnabel klein
  const beak = new THREE.Group(); beak.position.set(0, -0.002, 0.024); head.add(beak);
  { const bg = new THREE.ConeGeometry(0.0088, 0.0125, 16); bg.rotateX(PI * 0.9); bg.translate(0, -0.0035, 0.0015); add(beak, bg, mat('#e4d29e'), [0, 0, 0], 0, [1, 1, 0.95], G); }
  const beakL = new THREE.Group(); beakL.position.set(0, -0.007, -0.003); beak.add(beakL);
  add(beakL, new THREE.SphereGeometry(1, 12, 8), mat('#d9c48e'), [0, -0.002, 0.003], 0, [0.0055, 0.004, 0.006], G);
  add(head, new THREE.SphereGeometry(1, 16, 12), mat(c.face), [0, -0.01, 0.015], 0, [0.017, 0.013, 0.013], G);
  add(head, new THREE.SphereGeometry(1, 14, 10), mat(c.cere), [0, 0.0035, 0.0245], 0, [0.0095, 0.0055, 0.0055], G);
  const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.0172, 0.0075, 0.0158); e.rotation.y = s * 0.72; head.add(e);
    add(e, new THREE.SphereGeometry(0.0072, 14, 10), mat('#f4f1ea'), [0, 0, 0], 0, [1, 1, 0.55], G);
    add(e, new THREE.SphereGeometry(0.0054, 14, 10), mat('#16141a'), [0, 0, 0.0018], 0, [1, 1, 0.6], G);
    add(e, new THREE.SphereGeometry(0.0017, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [s * 0.0012, 0.0022, 0.0052], 0, 1, { ...G, cast: false });
    const lid = add(e, new THREE.SphereGeometry(0.0075, 14, 10, 0, PI * 2, 0, PI / 2), mat(c.face), [0, 0, 0], [0, 0, 0], [1, 1, 0.58], { ...G, cast: false }); e.userData.lid = lid; eyes.push(e); }
  // Flügel: gefaltet = Oval mit Wellenmuster, ausgebreitet = Fächer aus 7 Schwungfedern
  const wTex = wingTex(c);
  const wings = [-1, 1].map(s => { const wg = new THREE.Group(); wg.position.set(s * 0.025, 0.026, -0.005); wg.rotation.x = 0.3; body.add(wg);
    const fold = new THREE.SphereGeometry(1, 20, 14); fold.translate(0, -1, 0);
    add(wg, fold, mat('#ffffff', { map: wTex }), [0, 0, 0], 0, [0.009, 0.046, 0.026], GW);
    const fan = new THREE.Group(); wg.add(fan);
    for (let k = 0; k < 7; k++) { const L = 0.062 - k * 0.004, fg = new THREE.BoxGeometry(0.004, L, 0.014); fg.translate(0, -L / 2, 0);
      add(fan, fg, mat(k < 3 ? c.prim : c.wing), [0, -0.006, -0.013 + k * 0.0068], [0.6 - k * 0.19, 0, 0], 1, GW); }
    wg.userData = { s, fan }; return wg; });
  // Füße: graues Laufbein, je 2 Zehen vorne + 2 hinten (Papagei)
  const legM = mat('#a9a0b4');
  const feet = [-1, 1].map(s => { const f = new THREE.Group(); f.position.set(s * 0.011, 0.0, 0.004); tilt.add(f);
    add(f, new THREE.CylinderGeometry(0.0024, 0.0024, 0.026, 6).translate(0, 0.013, 0), legM, [0, 0.004, -0.003], [0.15, 0, 0], 1, GL);
    for (const a of [-0.3, 0.3]) add(f, new THREE.CylinderGeometry(0.0017, 0.0013, 0.014, 5).rotateX(PI / 2).translate(0, 0, 0.007), legM, [0, 0.003, 0], [0.5, a, 0], 1, GL);
    for (const a of [-0.35, 0.35]) add(f, new THREE.CylinderGeometry(0.0017, 0.0013, 0.012, 5).rotateX(PI / 2).translate(0, 0, -0.006), legM, [0, 0.003, 0], [-0.5, a, 0], 1, GL); return f; });
  if (c.plain) { // Nymphensittich: gelbe Federhaube, längerer Schwanz, größerer Körper
    const crest = new THREE.Group(); crest.position.set(0, 0.02, 0.008); head.add(crest);
    for (let k = 0; k < 5; k++) { const L = 0.05 - Math.abs(k - 2) * 0.007, fg = new THREE.ConeGeometry(0.0042, L, 6); fg.translate(0, L / 2, 0); add(crest, fg, mat(k % 2 ? '#f2d640' : '#e9cc3a'), [(k - 2) * 0.0035, 0, -0.002 * Math.abs(k - 2)], [-0.55 - Math.abs(k - 2) * 0.08, 0, (k - 2) * 0.12], 1, G); }
    tail.scale.set(1.15, 1.9, 1); root.userData.crest = crest; }
  root.userData = { ...root.userData, tilt, body, torso, head, beak, beakL, eyes, wings, feet, tail, key };
  return root;
}
// p: { x, y, z, rot, tf, fly, puff, sleep, peck, kraul, chew, shake, look, head, tiltH, hop, show, sad, pitch, close, scale, ph }
export function poseSittich(B, p) {
  const u = B.userData, tf = p.tf || 0, ph = p.ph || 0;
  B.visible = p.show !== 0;
  const hop = (p.hop || 0) * Math.abs(Math.sin(tf * 7.5 + ph)) * 0.03;
  B.position.set(p.x, p.y + hop, p.z); B.rotation.set(0, p.rot || 0, 0); B.scale.setScalar(p.scale || 1);
  const fly = p.fly || 0, puff = p.puff || 0, sh = p.shake || 0, sleep = p.sleep || 0, kr = p.kraul || 0, sad = p.sad || 0;
  const bob = Math.sin(tf * 5.1 + ph) * 0.0015 * (1 - sleep);
  u.tilt.rotation.set(fly * 1.1 + (p.pitch || 0) + sh * 0.25 + sad * 0.12, 0, sh * Math.sin(tf * 26) * 0.2);
  u.tilt.position.y = fly * 0.03;
  u.body.position.y = 0.05 + bob - puff * 0.006 - sh * 0.01;
  u.torso.scale.set(1 + puff * 0.3, 1 + puff * 0.1, 1 + puff * 0.28);
  const peck = (p.peck || 0) * Math.max(0, Math.sin(tf * 8 + ph)), chew = (p.chew || 0) * Math.max(0, Math.sin(tf * 11 + ph));
  // Kraulen: Kopf zur Seite (zum Partner) geneigt, Schnabel knabbert sanft
  const ks = p.kside ?? 1, kw = kr * (0.5 + 0.5 * Math.sin(tf * 6 + ph));
  u.head.position.set(kr * ks * 0.006, 0.054 - puff * 0.01 - sleep * 0.008 - sad * 0.006, 0.016 + puff * 0.002 - sleep * 0.012);
  u.head.rotation.set(peck * 0.9 + chew * 0.25 + (p.chew || 0) * 0.55 - fly * 0.8 + puff * 0.15 + sleep * 0.45 + sad * 0.35 + kr * 0.35 + (p.head || 0),
    (p.look || 0) + kr * ks * 0.75 + Math.sin(tf * 1.6 + ph) * 0.16 * (1 - fly) * (1 - sleep) * (1 - kr),
    (p.tiltH || 0) + kr * ks * 0.5 + Math.sin(tf * 0.9 + ph) * 0.14 * (1 - sleep) * (1 - kr));
  u.beakL.rotation.x = 0.3 * (chew + kw * 0.8 + (p.squawk || 0) * Math.max(0, Math.sin(tf * 14)));
  const flap = fly > 0.01 ? Math.sin(tf * 34 + ph) : 0;
  u.wings.forEach(w => { const s = w.userData.s;
    const ang = fly * (1.4 + 0.8 * flap) + sh * (0.5 + 0.35 * Math.sin(tf * 28)) + puff * 0.1;
    w.rotation.set(0.3 - fly * 0.3 + sad * 0.15, 0, s * ang); w.userData.fan.visible = fly + sh > 0.25; w.userData.fan.rotation.x = -0.3 * fly; });
  u.tail.rotation.x = -2.45 + fly * 0.35 + sh * Math.sin(tf * 20) * 0.12 + Math.sin(tf * 2.7 + ph) * 0.04;
  u.feet.forEach(f => { f.visible = fly < 0.5; });
  const blink = Math.sin(tf * 1.25 + ph * 3) > 0.985 ? 1 : 0, cl = Math.max(blink, sleep, p.close || 0, kr * 0.55 * (1 - ks * 0) * (p.squint ?? 1));
  u.eyes.forEach(e => { e.userData.lid.visible = cl > 0.05; e.userData.lid.rotation.x = -PI / 2 + cl * PI / 2 - 0.2; });
}
export function sitHead(c) { return [c.x + Math.sin(c.rot || 0) * 0.02, c.y + 0.105 * (c.scale || 1) + (c.fly || 0) * 0.03, c.z + Math.cos(c.rot || 0) * 0.02]; }
