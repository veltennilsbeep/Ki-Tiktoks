// Backrooms-Roulette: Reihe von Vitrinen, jede ein Fenster in ein Level. Kamera fährt seitlich und bremst ab.
import * as THREE from 'three';
import * as T from './tex.js';
import { box } from './geo.js';
import { makeSprite, drawBM } from './chars.js';
import { LEVELS, renderThumbs } from './levels.js';

export const RL = { spin0: -0.35, spin1: 3.55, back1: 4.15, sel: 4.15, zoom0: 4.55, zoom1: 5.3, rise0: 5.25, rise1: 6.25, push0: 7.05, push1: 7.75, sp: 1.95, over: 0.45 };
const ORDER = [...LEVELS, ...LEVELS, ...LEVELS, ...LEVELS.slice(0, 6)];
export const TARGET = 2 * LEVELS.length + LEVELS.findIndex(l => l.id === 'L37');
const START = 1;
// Position (in Vitrinen) über die Zeit: schnell anlaufen, abbremsen, fast bis zur nächsten kriechen, zurückfallen
const easeOut = (u) => 1 - Math.pow(1 - u, 2.7);
export function slotPos(t) {
  if (t <= RL.spin0) return START;
  if (t < RL.spin1) { const u = (t - RL.spin0) / (RL.spin1 - RL.spin0); return START + (TARGET + RL.over - START) * easeOut(u); }
  const u = Math.min(1, (t - RL.spin1) / (RL.back1 - RL.spin1)); const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; return TARGET + RL.over * (1 - e) - Math.sin(Math.min(1, u) * Math.PI) * 0.0;
}
// Ticks: jedes Mal, wenn eine Vitrinen-Grenze die Mitte passiert
export const TICKS = (() => { const r = []; let prev = slotPos(0); for (let t = 0.002; t < RL.back1 + 0.1; t += 0.002) { const p = slotPos(t); const a = Math.floor(prev - 0.5), b = Math.floor(p - 0.5); if (a !== b) r.push([t, Math.sign(p - prev)]); prev = p; } return r; })();
// Zeiger: bei jedem Level kurz zusammenziehen (Enden gehen aufeinander zu) und zurückfedern
export function pointerSquash(t) { let a = 0; for (const [ti] of TICKS) { const u = t - ti; if (u < 0 || u > 0.4) continue; a += Math.exp(-u * 15) * (0.75 + 0.25 * Math.cos(u * 40)); } return Math.min(1.2, a); }
export function pointerAngle(t) { let a = 0; for (const [ti, d] of TICKS) { const u = t - ti; if (u < 0 || u > 0.6) continue; a += -d * 0.16 * Math.exp(-u * 9) * Math.sin(u * 46 + 0.3); } return Math.max(-0.22, Math.min(0.22, a)); }

export async function buildRoulette(renderer, mainScene, mainCam, U, setArea) {
  const thumbs = renderThumbs(renderer, mainScene, setArea);
  const s = new THREE.Scene(); s.background = new THREE.Color(0x07080a); s.fog = new THREE.Fog(0x07080a, 28, 46);
  s.environment = mainScene.environment; s.environmentIntensity = 0.25;
  const cam = new THREE.PerspectiveCamera(18, mainCam.aspect, 0.5, 80);
  const metal = new THREE.MeshStandardMaterial({ color: 0x2a2d31, metalness: 0.8, roughness: 0.38 });
  const metalD = new THREE.MeshStandardMaterial({ color: 0x15171a, metalness: 0.7, roughness: 0.5 });
  const plateT = T.textTex(256, 256, (c, w, h) => { c.fillStyle = '#2b2e33'; c.fillRect(0, 0, w, h); c.fillStyle = '#3c4047'; for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? 16 : 0; x < w; x += 32) { c.save(); c.translate(x + 8, y + 8); c.rotate(((x + y) / 32) % 2 ? 0.7 : -0.7); c.fillRect(-9, -2.5, 18, 5); c.restore(); } });
  plateT.wrapS = plateT.wrapT = THREE.RepeatWrapping; plateT.repeat.set(60, 30);
  const floor = new THREE.MeshStandardMaterial({ map: plateT, color: 0xd8dce2, roughness: 0.45, metalness: 0.15 });
  const wall = new THREE.MeshStandardMaterial({ map: T.tiles({ n: 2, base: [40, 42, 46], grout: [20, 21, 24], seed: 30 }).map, roughness: 0.7 });
  const n = ORDER.length, L = (n + 6) * RL.sp;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(L, 60), floor); fl.rotation.x = -Math.PI / 2; fl.position.set(L / 2 - 2 * RL.sp, 0, 28.8); s.add(fl);
  const wl = new THREE.Mesh(new THREE.PlaneGeometry(L, 8), wall); wl.position.set(L / 2 - 2 * RL.sp, 4, -1.2); s.add(wl);
  // Warnstreifen am Boden vor den Vitrinen
  const haz = T.textTex(256, 32, (c, w, h) => { c.fillStyle = '#e8c547'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; for (let x = -32; x < w; x += 32) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 16, 0); c.lineTo(x + 32, 0); c.lineTo(x + 16, h); c.fill(); } }); haz.wrapS = THREE.RepeatWrapping; haz.repeat.set(L / 1.2, 1);
  const hz = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.14), new THREE.MeshStandardMaterial({ map: haz, roughness: 0.6 })); hz.rotation.x = -Math.PI / 2; hz.position.set(L / 2 - 2 * RL.sp, 0.005, 0.95); s.add(hz);
  // ---- Labor-Kulisse über den Vitrinen ----
  const X0w = L / 2 - 2 * RL.sp;
  const upper = new THREE.Mesh(new THREE.PlaneGeometry(L, 4.7), new THREE.MeshStandardMaterial({ map: (() => { const t2 = T.textTex(512, 256, (c, w, h) => { c.fillStyle = '#26292d'; c.fillRect(0, 0, w, h); c.strokeStyle = '#15171a'; c.lineWidth = 6; for (let x = 0; x <= w; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); c.fillStyle = '#3a3e44'; for (let x = 10; x < w; x += 128) for (let y = 10; y < h; y += 128) for (const [dx, dy] of [[0, 0], [108, 0], [0, 108], [108, 108]]) { c.beginPath(); c.arc(x + dx, y + dy, 3, 0, 7); c.fill(); } }); t2.wrapS = THREE.RepeatWrapping; t2.repeat.set(L / 4, 1); return t2; })(), roughness: 0.6, metalness: 0.3 }));
  upper.position.set(X0w, 3.3 + 2.35, -1.18); s.add(upper);
  const hzB = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.16), new THREE.MeshStandardMaterial({ map: (() => { const t3 = haz.clone(); t3.needsUpdate = true; t3.wrapS = THREE.RepeatWrapping; t3.repeat.set(L / 1.2, 1); return t3; })(), roughness: 0.6 })); hzB.position.set(X0w, 3.62, -1.16); s.add(hzB);
  const pipeM = new THREE.MeshStandardMaterial({ color: 0x4a4f55, metalness: 0.85, roughness: 0.35 }), pipeY = new THREE.MeshStandardMaterial({ color: 0x8a6a1e, metalness: 0.6, roughness: 0.45 });
  for (const [py, r, m] of [[4.08, 0.08, pipeM], [4.32, 0.055, pipeY], [5.25, 0.08, pipeM]]) { const pp = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 16), m); pp.rotation.z = Math.PI / 2; pp.position.set(X0w, py, -1.04); s.add(pp);
    for (let x = -2 * RL.sp; x < L - 2 * RL.sp; x += 2.9) { const fl2 = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.45, r * 1.45, 0.06, 16), metalD); fl2.rotation.z = Math.PI / 2; fl2.position.set(x, py, -1.04); s.add(fl2); } }
  const signTxt = ['EINDÄMMUNG', 'SEKTOR B', 'NICHT BETRETEN', 'LEVEL-ARCHIV', 'ZUTRITT NUR MIT FREIGABE'];
  const signTex = signTxt.map(txt => T.textTex(512, 128, (c, w, h) => { c.fillStyle = '#111316'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8c547'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#e8c547'; c.font = `${txt.length > 14 ? 40 : 58}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⚠  ' + txt, w / 2, h / 2 + 3); }));
  const leds = [];
  for (let i = -2; i < n + 4; i++) { const x = i * RL.sp;
    if (i % 3 === 0) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.375), new THREE.MeshBasicMaterial({ map: signTex[((i / 3) % 5 + 5) % 5], color: new THREE.Color(0.75, 0.75, 0.75) })); sg.position.set(x + RL.sp / 2, 4.78, -1.14); s.add(sg); }
    else { const vent = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshStandardMaterial({ map: T.textTex(128, 64, (c, w, h) => { c.fillStyle = '#1b1d20'; c.fillRect(0, 0, w, h); c.fillStyle = '#0a0b0c'; for (let y = 8; y < h - 4; y += 8) c.fillRect(8, y, w - 16, 4); }), roughness: 0.7, metalness: 0.4 })); vent.position.set(x + RL.sp / 2, 4.78, -1.15); s.add(vent); }
    // Status-LEDs (grün/gelb) unter den Rohren
    const lm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), fog: false }); const led = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.03), lm); led.position.set(x - 0.45, 3.8, -1.13); s.add(led); leds.push({ m: lm, ph: (i * 1.73) % 6.28, k: i % 4 === 1 ? 'y' : 'g' });
    const box2 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.08), metalD); box2.position.set(x - 0.45, 3.8, -1.16); s.add(box2);
    // Kabel durchhängend zwischen den Rohren
    const cab = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.012, 6, 24, Math.PI), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 })); cab.rotation.z = Math.PI; cab.position.set(x + 0.4, 4.5, -1.08); s.add(cab);
  }
  // Alarm-Rundumleuchten über der ganzen Reihe (laufen von Anfang an)
  const beacons = []; const glowT = T.textTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  for (let i = -2; i < n + 4; i += 2) { const bx = (i + 0.5) * RL.sp;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 16), metalD); base.position.set(bx, 3.79, -1.0); s.add(base);
    const bm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.02, 0.02), fog: false }); const bulb2 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), bm); bulb2.position.set(bx, 3.88, -1.0); s.add(bulb2);
    const wg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.3), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0, 0, 0), fog: false })); wg.position.set(bx, 3.9, -1.17); s.add(wg);
    const fg = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 6.5), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0, 0, 0) })); fg.rotation.x = -Math.PI / 2; fg.position.set(bx, 0.01, 2.8); s.add(fg);
    beacons.push({ bx, bm, wg, fg, ph: i * 0.9 }); }
  const ringMat = []; const plates = []; const groups = []; const wins = []; const glows = [];
  ORDER.forEach((lv, i) => {
    const x = i * RL.sp, g = new THREE.Group(); g.position.x = x; s.add(g); groups.push(g);
    const W = 1.5, H = 2.35, y0 = 0.32;
    // Rahmen
    box(g, 0.14, H + 0.14, 0.5, -W / 2 - 0.07, y0 + H / 2, 0, metal); box(g, 0.14, H + 0.14, 0.5, W / 2 + 0.07, y0 + H / 2, 0, metal);
    box(g, W + 0.28, 0.14, 0.5, 0, y0 + H + 0.07, 0, metal); box(g, W + 0.28, 0.1, 0.5, 0, y0 - 0.05, 0, metal);
    box(g, W + 0.5, 0.06, 0.6, 0, y0 + H + 0.17, 0, metalD);
    // Fenster ins Level (leicht zurückgesetzt) + Innenschatten
    const win = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: thumbs[lv.id], fog: false })); win.position.set(0, y0 + H / 2, -0.2); g.add(win); wins.push(win.material);
    // Schein AUSSEN um den Rahmen (hinter der Vitrine, Mitte wird vom Rahmen verdeckt)
    const gf = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.4, H + 1.4), new THREE.MeshBasicMaterial({ map: T.textTex(128, 160, (c, w, h) => { const m = 22; for (let k = 0; k < 22; k++) { c.strokeStyle = `rgba(255,255,255,${0.06 * (1 - k / 22)})`; c.lineWidth = 2; c.strokeRect(m - k, m - k, w - 2 * (m - k), h - 2 * (m - k)); } c.fillStyle = 'rgba(255,255,255,0.0)'; }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0, 0, 0), fog: false })); gf.position.set(0, y0 + H / 2, -0.32); g.add(gf); glows.push(gf.material);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: T.textTex(64, 128, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, h * 0.62); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.75)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, fog: false })); sh.position.set(0, y0 + H / 2, -0.19); g.add(sh);
    // Glas-Reflex
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: T.textTex(64, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,0.07)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.03)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, fog: false })); gl.position.set(0, y0 + H / 2, 0.2); g.add(gl);
    // Namensschild
    const pt = T.textTex(512, 150, (c, w, h) => { c.fillStyle = '#0b0c0e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8c547'; c.lineWidth = 7; c.strokeRect(5, 5, w - 10, h - 10); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = '84px Anton'; c.fillText(lv.num === 'FUN' ? 'LEVEL FUN' : 'LEVEL ' + lv.num, w / 2, 58); c.fillStyle = '#e8c547'; c.font = '30px Mont8'; c.fillText(lv.name, w / 2, 118); });
    const pm = new THREE.MeshBasicMaterial({ map: pt, fog: false, color: new THREE.Color(1.15, 1.15, 1.15) }); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.475), pm); p.position.set(0, y0 + H + 0.5, 0.05); g.add(p); plates.push(pm);
    // Sockel + Leuchtring
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.92, 0.2, 48), metalD); ped.position.set(0, 0.1, 0.05); g.add(ped);
    const rm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.5, 0.5) }); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.018, 8, 64), rm); ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.2, 0.05); g.add(ring); ringMat.push(rm);
    // Lichtkegel von oben (auf dem Boden)
    const lc = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), new THREE.MeshBasicMaterial({ map: T.blob(), transparent: true, depthWrite: false, color: 0x000000 })); lc.rotation.x = -Math.PI / 2; lc.position.set(0, 0.006, 0.6); g.add(lc);
    const spot = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.04), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 2.3, 1.8) })); spot.position.set(0, y0 + H + 0.11, 0.26); g.add(spot);
  });
  const key = new THREE.DirectionalLight(0xfff0dc, 2.2); key.position.set(0, 6, 8); key.target.position.set(0, 1, 0); s.add(key, key.target);
  s.add(new THREE.HemisphereLight(0x8890a0, 0x050505, 0.35));
  // Lichtstrahl von oben auf die gewählte Vitrine
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 9), new THREE.MeshBasicMaterial({ map: T.textTex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); const v = c.getImageData(0, 0, w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) v.data[(y * w + x) * 4 + 3] *= Math.pow(1 - y / h, 0.6); c.putImageData(v, 0, 0); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0, 0, 0), fog: false }));
  beam.position.set(TARGET * RL.sp, 5.0, 0.35); s.add(beam);
  // Entität: steigt auf einer Plattform aus dem Boden der Vitrine, als Silhouette
  const y0 = 0.32, Hc = 2.35;
  const ESC = 0.5; const ent = makeSprite(drawBM, 1.7 * ESC, 3.4 * ESC, 1004, 1024, 1); ent.shadow.visible = false; s.add(ent.root);
  const clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(y0 + 0.01)); ent.mat.clippingPlanes = [clip];
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.2, 40), metalD); plat.material = metalD.clone(); plat.material.clippingPlanes = [clip]; s.add(plat);
  const platGlow = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.01, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.55, 0.6), fog: false, clippingPlanes: [clip] })); platGlow.rotation.x = Math.PI / 2; s.add(platGlow);
  const uplight = new THREE.PointLight(0x9fd8e0, 0, 2.5, 2); s.add(uplight);
  // Alarm: zwei rote Rundumleuchten oben, Lichtkegel wandern über Wand/Decke
  const X0 = TARGET * RL.sp; const alarm = [];
  for (const dx of [-0.98, 0.98]) { const sp = new THREE.SpotLight(0xff1a10, 0, 14, 0.42, 0.6, 1.2); sp.position.set(X0 + dx, 3.4, -0.95); s.add(sp, sp.target);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.02, 0.02), fog: false })); bulb.position.set(X0 + dx, 3.4, -0.95); s.add(bulb);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.7, 3.0, 32, 1, true), new THREE.MeshBasicMaterial({ map: T.textTex(64, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0.0)'); g.addColorStop(0.85, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0.9)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, color: new THREE.Color(0, 0, 0), fog: false }));
    cone.geometry.translate(0, -1.5, 0); cone.position.set(X0 + dx, 3.4, -0.95); s.add(cone);
    alarm.push({ sp, bulb, cone, dx }); }
  const alarmRed = new THREE.PointLight(0xff2010, 0, 9, 1.5); alarmRed.position.set(X0, 3.2, -1.0); s.add(alarmRed);
  const cl = (x) => Math.max(0, Math.min(1, x)); const sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
  const spring = (u) => u <= 0 ? 0 : 1 - Math.exp(-u * 7) * Math.cos(u * 18);

  const acc = document.createElement('canvas'); acc.width = renderer.domElement.width; acc.height = renderer.domElement.height; const actx = acc.getContext('2d');
  const camX = (t) => slotPos(t) * RL.sp;
  function setT(t) {
    const X = TARGET * RL.sp, x = camX(t);
    const zk = sm((t - RL.zoom0) / (RL.zoom1 - RL.zoom0)), pk = cl((t - RL.push0) / (RL.push1 - RL.push0)), pe = pk * pk * pk;
    const eyeY = y0 + 0.28 + 3.4 * 0.5 * 0.83;
    let cz = 24 - zk * 11.2, cy = 1.9 + zk * 0.2, ty = 1.62 + zk * 0.53;
    cz = cz - pe * (cz - 1.4); cy = cy + (eyeY - cy) * sm(pk * 1.4); ty = ty + (eyeY - ty) * sm(pk * 1.4);
    let shake = t > RL.sel && t < RL.sel + 0.3 ? (1 - (t - RL.sel) / 0.3) * 0.05 : 0; shake += t > RL.rise1 - 0.1 && t < RL.rise1 + 0.25 ? 0.03 : 0;
    cam.position.set(x + Math.sin(t * 61) * shake, cy + Math.sin(t * 53) * shake, cz); cam.fov = 18; cam.updateProjectionMatrix(); cam.lookAt(x, ty, -0.2); cam.updateMatrixWorld();
    key.position.set(x - 1.5, 6, 8); key.target.position.set(x, 1, 0); key.target.updateMatrixWorld();
    const sel = t >= RL.sel, su = t - RL.sel;
    ringMat.forEach((m, i) => { const on = sel && i === TARGET; const p = on ? 1.4 + Math.sin(su * 14) * 0.5 : 1; const dim = sel && !on ? 0.3 : 1; m.color.setRGB(on ? 3.4 * p : 1.8 * dim, on ? 0.3 : 1.5 * dim, on ? 0.22 : 0.5 * dim); });
    plates.forEach((m, i) => { const on = sel && i === TARGET; const f = on ? (su < 0.5 && Math.floor(su * 10) % 2 === 0 ? 2.4 : 1.3) : sel ? 0.35 : 1.15; m.color.setRGB(f, on ? f : f, on ? f : f); });
    wins.forEach((m, i) => { const on = i === TARGET; const d = sel ? (on ? 1 - 0.68 * sm((t - RL.rise0) / 0.6) : 0.25) : 1; m.color.setScalar(d); });
    groups.forEach((g, i) => { const on = sel && i === TARGET; const k = on ? spring(su) : 0; g.position.z = k * 0.35; g.scale.setScalar(1 + k * 0.05); });
    glows.forEach((m, i) => { const on = sel && i === TARGET; const v = on ? (0.9 + 0.3 * Math.sin(su * 10)) * Math.min(1, su * 5) : 0; m.color.setRGB(v * 3.2, v * 0.25, v * 0.15); });
    const bk = sel ? Math.max(0, 1 - su / 0.9) * 1.6 + 0.35 * sm(su) : 0; beam.material.color.setRGB(bk, bk * 0.95, bk * 0.85);
    // Entität: Podest fährt in der Vitrine hoch, Entität dunkel (nur Augen leuchten)
    const ru = sm((t - RL.rise0) / (RL.rise1 - RL.rise0)); const show = t > RL.rise0 - 0.05;
    const PH = 0.2, topY = y0 + 0.08 + PH; const baseY = topY - (1 - ru) * (PH + 1.8); const ez = groups[TARGET].position.z - 0.02;
    ent.root.visible = show; plat.visible = show; platGlow.visible = show;
    ent.root.position.set(X, baseY, ez); ent.plane.rotation.y = Math.atan2(cam.position.x - X, cam.position.z - ez);
    if (show) { ent.update({ view: 'front', t, whistle: false, look: 0, sil: 0.88 }); ent.mat.color.setScalar(1); }
    plat.position.set(X, baseY - PH / 2, ez); platGlow.position.set(X, baseY - 0.01, ez); platGlow.material.color.setScalar(0.5 * ru);
    uplight.position.set(X, baseY + 0.15, ez + 0.4); uplight.intensity = show ? 1.2 * ru : 0;
    // Alarm läuft ab der Auswahl
    const ak = 1;
    alarm.forEach((a, i) => { const ang = t * 5.2 + i * Math.PI; const dir = new THREE.Vector3(Math.cos(ang), Math.sin(ang) * 0.7 + 0.15, -0.45).normalize();
      a.sp.intensity = 260 * ak; a.sp.target.position.set(X0 + a.dx + dir.x * 6, 3.4 + dir.y * 6, -0.95 + dir.z * 6); a.sp.target.updateMatrixWorld();
      a.cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); const fl = 0.5 + 0.5 * Math.max(0, Math.cos(ang - Math.atan2(cam.position.z + 0.95, cam.position.x - X0 - a.dx)));
      a.cone.material.color.setRGB(0.16 * ak * (0.4 + fl), 0.008 * ak, 0.004 * ak); a.bulb.visible = ak > 0; a.bulb.material.color.setRGB(ak ? 3 + 3 * fl : 0.25, ak ? 0.15 : 0.02, ak ? 0.1 : 0.02); });
    alarmRed.intensity = ak * (2.2 + 1.6 * Math.max(0, Math.sin(t * 10.4))); alarmRed.position.set(x, 3.6, -0.9);
    beacons.forEach(b => { const ang = t * 5.2 + b.ph; const f = Math.max(0, Math.cos(ang)), f2 = Math.pow(f, 3);
      b.bm.color.setRGB(0.6 + 4 * f2, 0.03 + 0.2 * f2, 0.02); b.wg.material.color.setRGB(0.15 + 0.85 * f2, 0.01, 0.005);
      b.wg.position.x = b.bx + Math.sin(ang) * 0.9; b.wg.scale.set(0.7 + 0.6 * f, 1, 1); b.fg.material.color.setRGB(0.05 + 0.4 * f2, 0.004, 0.002); b.fg.position.x = b.bx + Math.sin(ang) * 1.2; });
    leds.forEach(l => { const on = Math.sin(t * (l.k === 'y' ? 3.1 : 1.7) + l.ph) > 0.2; const v = on ? 2.2 : 0.15; l.m.color.setRGB(l.k === 'y' ? v : 0.1 * v, l.k === 'y' ? v * 0.7 : v, 0.05 * v); });
  }
  return {
    camX, render(c, t) {
      const speed = Math.abs(camX(t + 0.01) - camX(t)) * 100; const K = speed > 6 ? 5 : speed > 2 ? 3 : 1;
      actx.globalAlpha = 1; actx.clearRect(0, 0, acc.width, acc.height);
      for (let i = 0; i < K; i++) { setT(t + (K > 1 ? (i / K - 0.5) * 0.5 / 30 : 0)); renderer.render(s, cam); actx.globalAlpha = 1 / (i + 1); actx.drawImage(renderer.domElement, 0, 0); }
      actx.globalAlpha = 1; return acc;
    },
  };
}
