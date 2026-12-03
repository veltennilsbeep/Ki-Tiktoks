// Erfindungen bauen #05 – Die unsterbliche Pflanze (Zack-Stil: Cyan-Verlauf, schwebende Teile, keine Hände, eine Kamerafahrt pro Stufe)
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { RoundedBoxGeometry as RBG } from 'three/addons/geometries/RoundedBoxGeometry.js';
const { THREE, scene, camera, renderer, canvasTex, composer, hemi } = window.dbg;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = x => Math.min(1, Math.max(0, x)), seg = (t, a, b) => cl((t - a) / (b - a));
const eIO = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eOut = x => 1 - Math.pow(1 - x, 3), eIn = x => x * x * x;
const sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
const eBk = (x, k = 1.2) => { x = cl(x); const c3 = k + 1; return 1 + c3 * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2); };
const L = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const lerp = (a, b, u) => a + (b - a) * u;
const D2R = Math.PI / 180;
let sd = 7; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
const E = (rx = 0, ry = 0, rz = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));
const qFromTo = (a, b) => new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
const phys = o => new THREE.MeshPhysicalMaterial(o);
const mk = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (parent || scene).add(o); return o; };
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); (parent || scene).add(g); return g; };
const RB = (w, h, d, r = 0.004, s = 3) => new RBG(w, h, d, s, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
const UNITCYL = new THREE.CylinderGeometry(1, 1, 1, 10);
function rod(mat, r, parent) { const o = mk(UNITCYL, mat, parent); o.userData.r = r; return o; }
function setRod(o, a, b) { const d = b.clone().sub(a); const l = Math.max(1e-5, d.length()); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.copy(qFromTo(V(0, 1, 0), d)); o.scale.set(o.userData.r, l, o.userData.r); }
const W2 = (o, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return V(x, y, z).applyMatrix4(o.matrixWorld); };
const reparent = (o, p) => { if (o.parent !== p) p.add(o); };
// Flug ins Bild: Bogen mit Überschwinger
function fly(t, t0, t1, from, to, k = 1.0, arc = 0.15) { const u = seg(t, t0, t1); const e = eBk(u, k); const p = from.clone().lerp(to, e); p.y += Math.sin(Math.min(1, u) * Math.PI) * arc; return p; }
const qfly = (t, t0, t1, qa, qb, k = 1.0) => qa.clone().slerp(qb, cl(eBk(seg(t, t0, t1), k)));

const T = { s2: 12.55, s3: 28.1, s4: 41.9, s5: 52.85, pay: 60.62, end: 71.75 };
window.DURATION = 76.2;

// ================================================================ BÜHNE
const BG = canvasTex(512, 910, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * 0.42, 10, w / 2, h * 0.5, h * 0.62); gr.addColorStop(0, '#86e0f6'); gr.addColorStop(0.45, '#2a9fc8'); gr.addColorStop(1, '#06324f'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.02})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } });
scene.background = BG;
const key = new THREE.SpotLight('#fff0dc', 30, 12, 0.55, 0.85, 1.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 8; key.shadow.bias = -0.0002; key.shadow.normalBias = 0.015; scene.add(key, key.target);
const rim = new THREE.SpotLight('#a8e6ff', 34, 12, 0.6, 0.9, 1.2); scene.add(rim, rim.target);
const fill = new THREE.DirectionalLight('#ffffff', 0.35); fill.position.set(2, 1.5, 3); scene.add(fill);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.2 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const bokeh = new BokehPass(scene, camera, { focus: 1.0, aperture: 0.004, maxblur: 0.01 }); composer.insertPass(bokeh, composer.passes.length - 1);

// ================================================================ MATERIALIEN
const brushed = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9aa0a6'; g.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { const v = 130 + rnd() * 90; g.strokeStyle = `rgba(${v},${v},${v + 4},0.35)`; g.beginPath(); const y = rnd() * h; g.moveTo(0, y); g.lineTo(w, y + rnd() * 2 - 1); g.stroke(); } });
const chrome = phys({ color: '#e8ecf0', metalness: 1, roughness: 0.12 });
const zinc = phys({ color: '#c9d1d8', metalness: 1, roughness: 0.35, map: brushed });
const alu = phys({ color: '#c3c8ce', metalness: 0.9, roughness: 0.32, map: brushed });
const aluDark = phys({ color: '#8a9097', metalness: 0.9, roughness: 0.4, map: brushed });
const darkSteel = phys({ color: '#4a4f56', metalness: 1, roughness: 0.38 });
const blackM = phys({ color: '#141518', roughness: 0.45, clearcoat: 0.2 });
const matteBlack = phys({ color: '#1a1b1e', roughness: 0.85 });
const rubber = phys({ color: '#1b1c1f', roughness: 0.85 });
const redPl = phys({ color: '#d3242b', roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3 });
const redIn = phys({ color: '#b81d24', roughness: 0.55 });
const whitePl = phys({ color: '#f2f2ee', roughness: 0.4, clearcoat: 0.4 });
const greyIn = phys({ color: '#d9dcdf', roughness: 0.6 });
const mustard = phys({ color: '#e2a91c', roughness: 0.45, clearcoat: 0.3 });
const frostM = phys({ color: '#eaf6ff', roughness: 0.9, transparent: true, opacity: 0.85 });
const dropM = phys({ color: '#d9f2ff', roughness: 0.04, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.78 });
const glowY = c => { const m = c.clone(); return m; };

// Schraube (Ursprung Kopf-Oberseite, Achse −y)
function makeScrew(len = 0.02, d = 0.0035, mat = zinc) {
  const g = grp(); const r = d / 2;
  mk(new THREE.CylinderGeometry(r * 2.0, r * 0.95, r * 1.4, 24), mat, g, 0, -r * 0.7, 0);
  for (const a of [0, Math.PI / 2]) { const c = mk(new THREE.BoxGeometry(r * 2.4, r * 0.6, r * 0.45), blackM, g, 0, -r * 0.2, 0); c.rotation.y = a; }
  mk(new THREE.CylinderGeometry(r * 0.72, r * 0.72, len, 12), mat, g, 0, -r * 1.4 - len / 2, 0);
  const pts = []; const turns = len / (r * 0.9); for (let i = 0; i <= turns * 24; i++) { const a = i / 24 * Math.PI * 2; pts.push(V(Math.cos(a) * r * 0.85, -r * 1.6 - i / 24 * r * 0.9, Math.sin(a) * r * 0.85)); }
  mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.ceil(turns * 24), r * 0.22, 5), mat, g);
  g.traverse(o => o.castShadow = false); return g;
}
function glowify(g) { const ms = []; g.traverse(o => { if (o.isMesh && o.material && o.material.emissive) { o.material = o.material.clone(); ms.push(o.material); } }); g.userData.glowM = ms; }
function setGlow(g, k) { (g.userData.glowM || []).forEach(m => { m.emissive.set('#ffd21a'); m.emissiveIntensity = k * 0.7; }); }

const DRILL = grp(); const DRILLBIT = grp(DRILL);
{ const y = phys({ color: '#f2b705', roughness: 0.35, clearcoat: 0.5 }), k = phys({ color: '#1d1e21', roughness: 0.55 });
  mk(new THREE.CylinderGeometry(0.0032, 0.0032, 0.05, 6), chrome, DRILLBIT, 0, 0.025, 0); for (const a of [0, Math.PI / 2]) { const c = mk(new THREE.BoxGeometry(0.0055, 0.008, 0.0012), chrome, DRILLBIT, 0, 0.004, 0); c.rotation.y = a; }
  mk(new THREE.CylinderGeometry(0.011, 0.014, 0.04, 20), k, DRILL, 0, 0.07, 0);
  mk(new THREE.CylinderGeometry(0.026, 0.024, 0.1, 28), y, DRILL, 0, 0.14, 0); mk(new THREE.CylinderGeometry(0.027, 0.027, 0.012, 28), k, DRILL, 0, 0.1, 0);
  mk(RB(0.036, 0.04, 0.12, 0.012), k, DRILL, 0, 0.16, -0.075); mk(RB(0.06, 0.07, 0.07, 0.012), y, DRILL, 0, 0.16, -0.15); mk(RB(0.01, 0.018, 0.014, 0.003), phys({ color: '#d42020', roughness: 0.4 }), DRILL, 0, 0.13, -0.035); }
DRILL.visible = false;
const SUN = grp(); mk(new THREE.SphereGeometry(0.06, 32, 20), new THREE.MeshBasicMaterial({ color: '#fff3b0', toneMapped: false }), SUN).castShadow = false;
{ const st = canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,240,170,0.95)'); gr.addColorStop(0.35, 'rgba(255,200,80,0.45)'); gr.addColorStop(1, 'rgba(255,180,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false, toneMapped: false })); sp.scale.set(0.5, 0.5, 1); SUN.add(sp); }
const sunL = new THREE.SpotLight('#fff1c4', 0, 6, 0.5, 0.6, 1.2); sunL.castShadow = true; sunL.shadow.mapSize.set(1024, 1024); sunL.shadow.radius = 4; sunL.shadow.bias = -0.0003; scene.add(sunL, sunL.target);
SUN.visible = false;

// ================================================================ TEXTUREN: Poly Haven (wenn geladen) + prozedurale Maps mit echter Normalmap
const TL = new THREE.TextureLoader();
let PH_IDS = []; try { const r = await fetch('./tex/index.txt'); if (r.ok) PH_IDS = (await r.text()).split(/\r?\n/).map(s => s.replace(/^﻿/, '').trim()).filter(Boolean); } catch (e) {}
window.PH_USED = {};
async function PH(keys, rep = [1, 1], tag = '') {
  for (const k of keys) { const id = PH_IDS.find(i => i === k) || PH_IDS.find(i => i.includes(k)); if (!id) continue;
    try { const ld = async (s, srgb) => { const t = await TL.loadAsync(`./tex/${id}_${s}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
      const o = { map: await ld('diff', true), normalMap: await ld('nor'), roughnessMap: await ld('rough') }; window.PH_USED[tag || k] = id; return o; } catch (e) {} }
  return null;
}
// Höhenfeld (Canvas) → Normalmap
function heightToNormal(hc, strength = 2) { const N = hc.width, M = hc.height, hd = hc.getContext('2d').getImageData(0, 0, N, M).data; const c = document.createElement('canvas'); c.width = N; c.height = M; const g = c.getContext('2d'); const o = g.createImageData(N, M);
  const H = (x, y) => hd[(((y + M) % M) * N + ((x + N) % N)) * 4] / 255;
  for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) { const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength; const l = Math.hypot(dx, dy, 1); const i = (y * N + x) * 4; o.data[i] = (-dx / l * 0.5 + 0.5) * 255; o.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; o.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; o.data[i + 3] = 255; }
  g.putImageData(o, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function canv(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
const ctex = (c, rep = [1, 1], srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
// Prozedurales Material: Farbe mit Flecken/Poren + Normal aus derselben Höhe
function procMat(o) { // o: base, vary, spots, spotSize, size, strength, rough, rep, extra(g,w,h,hg)
  const S = o.size || 512; let s = o.seed || 3; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const hc = canv(S, S, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); });
  const hg = hc.getContext('2d');
  const cc = canv(S, S, (g) => { g.fillStyle = o.base; g.fillRect(0, 0, S, S);
    for (let k = 0; k < (o.spots || 4000); k++) { const x = r() * S, y = r() * S, rad = (o.spotSize || 3) * (0.4 + r()); const v = r(); g.fillStyle = v > 0.5 ? (o.light || 'rgba(255,255,255,0.06)') : (o.dark || 'rgba(0,0,0,0.07)'); g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); hg.fillStyle = v > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.22)'; hg.beginPath(); hg.arc(x, y, rad, 0, 7); hg.fill(); }
    if (o.extra) o.extra(g, S, S, hg, r); });
  return phys({ map: ctex(cc, o.rep), normalMap: (() => { const t = heightToNormal(hc, o.strength || 2.5); t.repeat.set(...(o.rep || [1, 1])); return t; })(), roughness: o.rough ?? 0.6, metalness: o.metal || 0, clearcoat: o.clear || 0, clearcoatRoughness: 0.4, color: '#ffffff' });
}
function applyPH(mat, ph, tint) { if (!ph) return mat; mat.map = ph.map; mat.normalMap = ph.normalMap; mat.roughnessMap = ph.roughnessMap; mat.roughness = 1; if (tint) mat.color.set(tint); mat.needsUpdate = true; return mat; }

// Materialien der Hauptobjekte
const terraM = procMat({ base: '#b8603a', spots: 9000, spotSize: 1.6, light: 'rgba(255,210,170,0.10)', dark: 'rgba(60,20,10,0.10)', strength: 3, rough: 0.92, rep: [3, 1], seed: 5,
  extra: (g, w, h, hg, r) => { for (let k = 0; k < 40; k++) { const y = r() * h; g.fillStyle = `rgba(120,50,25,${0.05 + r() * 0.06})`; g.fillRect(0, y, w, 2 + r() * 6); } } });
const limeM = phys({ map: ctex(canv(512, 128, (g, w, h) => { for (let x = 0; x < w; x += 2) { const a = Math.max(0, Math.sin(x * 0.05) * 0.5 + Math.sin(x * 0.17) * 0.3 + 0.2); const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, `rgba(245,240,228,${0.85 * a})`); gr.addColorStop(0.6, `rgba(245,240,228,${0.3 * a})`); gr.addColorStop(1, 'rgba(245,240,228,0)'); g.fillStyle = gr; g.fillRect(x, 0, 2, h); } }), [2, 1]), transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const soilM = procMat({ base: '#3a2618', spots: 12000, spotSize: 2.2, light: 'rgba(160,110,70,0.25)', dark: 'rgba(0,0,0,0.25)', strength: 4, rough: 1, rep: [1, 1], seed: 9 });
applyPH(soilM, await PH(['farm_soil'], [0.5, 0.5], 'soil'), '#6b5040');
const mustGrain = procMat({ base: '#e0a51e', spots: 14000, spotSize: 1.1, light: 'rgba(255,240,180,0.05)', dark: 'rgba(90,60,0,0.06)', strength: 1.6, rough: 0.55, clear: 0.25, rep: [2, 2], seed: 11 });
const greyGrain = procMat({ base: '#5c6066', spots: 12000, spotSize: 1.1, strength: 1.4, rough: 0.6, rep: [2, 2], seed: 13 });
const rubberT = procMat({ base: '#1c1d20', spots: 3000, spotSize: 1.5, strength: 1.2, rough: 0.9, rep: [1, 1], seed: 17,
  extra: (g, w, h, hg) => { for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(x, 0, 12, h); hg.fillStyle = '#202020'; hg.fillRect(x, 0, 12, h); hg.fillStyle = '#404040'; hg.fillRect(x + 4, 0, 4, h); } } });
rubberT.map.repeat.set(10, 1); rubberT.normalMap.repeat.set(10, 1);
const braidTex = (dark) => { const hc = canv(256, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let y = -32; y < h + 32; y += 16) for (let x = 0; x < w; x += 32) { for (const sx of [0, 16]) { const gr = g.createLinearGradient(x + sx, y, x + sx + 16, y + 16); gr.addColorStop(0, '#222'); gr.addColorStop(0.5, '#fff'); gr.addColorStop(1, '#222'); g.fillStyle = gr; g.save(); g.translate(x + sx + 8, y + 8 + (sx ? 8 : 0)); g.rotate(sx ? -0.6 : 0.6); g.fillRect(-10, -5, 20, 10); g.restore(); } } });
  const cc = canv(256, 256, (g, w, h) => { g.drawImage(hc, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = dark ? '#6c7f9a' : '#efe6d2'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; for (let k = 0; k < 600; k++) { g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(Math.random() * w, Math.random() * h, 1, 3); } });
  return phys({ map: ctex(cc, [1, 18]), normalMap: (() => { const t = heightToNormal(hc, 3); t.repeat.set(1, 18); return t; })(), roughness: 0.95, sheen: 0.6, sheenColor: '#ffffff' }); };
const wickM = braidTex(false), wickWetM = braidTex(true);
const fabricM = procMat({ base: '#5b6f86', spots: 8000, spotSize: 1, strength: 1.5, rough: 0.95, rep: [6, 6], seed: 21, extra: (g, w, h, hg) => { for (let i = 0; i < w; i += 4) { hg.fillStyle = i % 8 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)'; hg.fillRect(i, 0, 2, h); hg.fillRect(0, i, w, 2); } } });
applyPH(fabricM, await PH(['cotton_jersey'], [3, 3], 'fabric'), '#7f95b0');

// ================================================================ MONSTERA (Blätter mit Adern, Schlitzen, Löchern)
function leafCanvases(seed, burnt) {
  let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const S = 512; const shape = (g) => { g.beginPath(); g.moveTo(256, 480); g.bezierCurveTo(150, 500, 30, 420, 28, 270); g.bezierCurveTo(26, 130, 150, 30, 256, 16); g.bezierCurveTo(362, 30, 486, 130, 484, 270); g.bezierCurveTo(482, 420, 362, 500, 256, 480); g.closePath(); };
  const cut = (g) => { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; // Schlitze von außen Richtung Mittelrippe
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 110 + i * 85 + r() * 20; const ex = 256 + side * 250, ix = 256 + side * (34 + r() * 30); g.beginPath(); g.moveTo(ex, y - 8 - r() * 6); g.quadraticCurveTo((ex + ix) / 2, y - 12, ix, y + 6); g.lineTo(ix, y + 12); g.quadraticCurveTo((ex + ix) / 2, y + 14, ex, y + 22 + r() * 6); g.fill(); }
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) { const y = 150 + i * 95 + r() * 20; g.beginPath(); g.ellipse(256 + side * (70 + r() * 25), y, 9 + r() * 5, 20 + r() * 6, side * 0.5, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'source-over'; };
  const col = canv(S, S, (g) => { shape(g); g.save(); g.clip(); const gr = g.createLinearGradient(0, 480, 0, 16); gr.addColorStop(0, '#174d20'); gr.addColorStop(0.5, '#1d6428'); gr.addColorStop(1, '#23742f'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
    for (let k = 0; k < 2500; k++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.035)'; g.fillRect(r() * S, r() * S, 2, 2); }
    g.strokeStyle = 'rgba(150,200,120,0.55)'; g.lineWidth = 7; g.beginPath(); g.moveTo(256, 480); g.lineTo(256, 30); g.stroke();
    g.lineWidth = 2.5; g.strokeStyle = 'rgba(140,190,110,0.4)'; for (const side of [-1, 1]) for (let i = 0; i < 9; i++) { const y0 = 440 - i * 46; g.beginPath(); g.moveTo(256, y0); g.quadraticCurveTo(256 + side * 120, y0 - 40, 256 + side * 235, y0 - 95); g.stroke(); }
    if (burnt) { for (let k = 0; k < 9; k++) { const x = 256 + (r() - 0.5) * 360, y = 80 + r() * 330, rr = 18 + r() * 40; const gb = g.createRadialGradient(x, y, 2, x, y, rr); gb.addColorStop(0, 'rgba(110,70,25,0.95)'); gb.addColorStop(0.6, 'rgba(170,130,50,0.75)'); gb.addColorStop(1, 'rgba(200,190,80,0)'); g.fillStyle = gb; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); } }
    g.restore(); g.strokeStyle = 'rgba(160,210,130,0.6)'; g.lineWidth = 3; shape(g); g.stroke(); cut(g); });
  if (burnt) return { col };
  s = seed; const hgt = canv(S, S, (g) => { g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); g.strokeStyle = '#d0d0d0'; g.lineWidth = 9; g.beginPath(); g.moveTo(256, 480); g.lineTo(256, 30); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#b0b0b0'; for (const side of [-1, 1]) for (let i = 0; i < 9; i++) { const y0 = 440 - i * 46; g.beginPath(); g.moveTo(256, y0); g.quadraticCurveTo(256 + side * 120, y0 - 40, 256 + side * 235, y0 - 95); g.stroke(); } for (let k = 0; k < 3000; k++) { g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(Math.random() * S, Math.random() * S, 3, 3); } });
  return { col, hgt };
}
const LEAF_GEO = (() => { const g = new THREE.PlaneGeometry(1, 1, 14, 14); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -0.18 * x * x * 4 * 0.5 - 0.12 * (y + 0.5) * (y + 0.5)); } g.translate(0, 0.5, 0); g.computeVertexNormals(); return g; })();
const LEAF_MATS = [], BURN_MATS = [];
for (let i = 0; i < 3; i++) { const lc = leafCanvases(31 + i * 17, false), bc = leafCanvases(31 + i * 17, true); const n = heightToNormal(lc.hgt, 2.2);
  LEAF_MATS.push(phys({ map: ctex(lc.col), normalMap: n, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4, sheen: 0.15, sheenColor: '#9fd080' }));
  BURN_MATS.push(new THREE.MeshStandardMaterial({ map: ctex(bc.col), transparent: true, opacity: 0, alphaTest: 0.02, side: THREE.DoubleSide, roughness: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); }
const stemM = phys({ map: ctex(canv(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4d8a3a'); gr.addColorStop(1, '#2e6328'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(0, y, w, 1); } }), [1, 1]), roughness: 0.5, clearcoat: 0.2 });
const plasticLeafM = phys({ color: '#2f9a3a', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, alphaTest: 0.5, side: THREE.DoubleSide });
const dustTex = ctex(canv(256, 256, (g, w, h) => { for (let k = 0; k < 5000; k++) { g.fillStyle = `rgba(235,230,220,${0.25 + Math.random() * 0.5})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } }), [2, 2]);
// Blatt-Layout: [Winkel um Stamm, Neigung, Stiellänge, Größe]
const LEAF_LAYOUT = [[0, 0.55, 0.3, 0.2], [1.3, 0.7, 0.24, 0.17], [2.5, 0.5, 0.33, 0.21], [3.7, 0.75, 0.22, 0.16], [4.9, 0.6, 0.28, 0.19], [0.65, 0.25, 0.36, 0.18], [3.1, 0.3, 0.38, 0.2], [5.6, 0.4, 0.3, 0.17]];
function makeMonstera(plastic) {
  const P = grp(); P.userData.leaves = []; P.userData.burn = []; P.userData.dust = [];
  LEAF_LAYOUT.forEach(([a, tilt, len, size], i) => {
    const piv = grp(P); piv.rotation.y = a; // dreht um den Stamm
    const tip = V(0, len * 0.85 * Math.cos(tilt * 0.6), len * 0.85 * Math.sin(tilt * 0.6) + 0.02);
    const curve = new THREE.QuadraticBezierCurve3(V(0, 0, 0), V(0, len * 0.6, 0.02), tip);
    const stem = mk(new THREE.TubeGeometry(curve, 16, 0.0045, 8), plastic ? plasticLeafM : stemM, piv); stem.castShadow = true;
    const lp = grp(piv, tip.x, tip.y, tip.z); lp.rotation.x = -Math.PI / 2 + 0.35 + tilt * 0.9; lp.rotation.z = (i % 2 ? 0.15 : -0.15);
    const leafG = LEAF_GEO;
    const leaf = mk(leafG, plastic ? (() => { const m = plasticLeafM.clone(); m.alphaMap = null; m.map = LEAF_MATS[i % 3].map; m.color.set('#46c050'); return m; })() : LEAF_MATS[i % 3], lp); leaf.scale.set(size * 1.35, size * 1.45, size * 1.35);
    if (!plastic) { const b = mk(leafG, BURN_MATS[i % 3], lp); b.scale.copy(leaf.scale); b.castShadow = false; b.renderOrder = 2; P.userData.burn.push(b); }
    else { const d = mk(leafG, new THREE.MeshStandardMaterial({ map: dustTex, alphaMap: LEAF_MATS[i % 3].map, transparent: true, opacity: 0, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }), lp); d.scale.copy(leaf.scale); d.castShadow = false; P.userData.dust.push(d); }
    P.userData.leaves.push({ piv, lp, base: lp.rotation.x, a, tilt });
  });
  // Luftwurzel + Knoten am Stamm
  if (!plastic) { for (let k = 0; k < 3; k++) mk(new THREE.TorusGeometry(0.006, 0.0018, 6, 12), stemM, P, 0, 0.02 + k * 0.025, 0).rotation.x = Math.PI / 2; }
  else { const seam = mk(new THREE.BoxGeometry(0.0012, 0.25, 0.0012), phys({ color: '#7fd08a', roughness: 0.2 }), P, 0.0046, 0.12, 0); }
  return P;
}
function setDroop(P, k, lean = 0, leanDir = 0) { P.userData.leaves.forEach((L, i) => { L.lp.rotation.x = L.base + k * 0.9; }); P.rotation.set(0, 0, 0); if (lean) { P.rotation.z = lean * Math.cos(leanDir); P.rotation.x = lean * Math.sin(leanDir); } }

// ================================================================ TOPF + ERDE
function makePot(plastic) {
  const G = grp();
  const prof = [[0.0, 0.0], [0.066, 0.0], [0.07, 0.004], [0.088, 0.14], [0.094, 0.142], [0.099, 0.15], [0.099, 0.168], [0.094, 0.174], [0.088, 0.172], [0.084, 0.165], [0.08, 0.02], [0.0, 0.02]].map(([r, y]) => new THREE.Vector2(r, y));
  const body = mk(new THREE.LatheGeometry(prof, 64), plastic ? phys({ color: '#f2f2ee', roughness: 0.35, clearcoat: 0.6 }) : terraM, G);
  if (!plastic) { const lime = mk(new THREE.LatheGeometry([[0.0703, 0.006], [0.0745, 0.06]].map(([r, y]) => new THREE.Vector2(r, y)), 64), limeM, G); lime.castShadow = false; }
  const soil = mk(new THREE.CircleGeometry(0.085, 48), plastic ? phys({ color: '#2b2b2b', roughness: 0.9 }) : soilM, G, 0, 0.152, 0); soil.rotation.x = -Math.PI / 2;
  if (!plastic) { const pm = procMat({ base: '#8d8a84', spots: 800, spotSize: 2, strength: 2, rough: 0.8, seed: 41 }); for (let k = 0; k < 14; k++) { const a = k * 2.4, rr = 0.02 + (k % 5) * 0.013; const st = mk(new THREE.DodecahedronGeometry(0.004 + (k % 3) * 0.0016, 0), pm, G, Math.cos(a) * rr, 0.153, Math.sin(a) * rr); st.scale.y = 0.55; st.rotation.set(k, k * 2, 0); } }
  // Abflussloch (unten sichtbar)
  const hole = mk(new THREE.CircleGeometry(0.012, 24), phys({ color: '#120c08', roughness: 1 }), G, 0, -0.0008, 0); hole.rotation.x = Math.PI / 2; hole.castShadow = false;
  G.userData.soil = soil;
  return G;
}

// ================================================================ WASSERTANK (milchig, Skala, Stutzen)
const TANK_H = 0.115, TANK_R = 0.102;
const TANK = grp();
const tankM = phys({ color: '#e3f1fa', roughness: 0.25, transparent: true, opacity: 0.26, clearcoat: 1, clearcoatRoughness: 0.15, depthWrite: false, side: THREE.FrontSide });
const tankBody = mk(new THREE.LatheGeometry([[0.0, 0.0], [TANK_R - 0.006, 0.0], [TANK_R, 0.006], [TANK_R, TANK_H - 0.004], [TANK_R - 0.004, TANK_H]].map(([r, y]) => new THREE.Vector2(r, y)), 64), tankM, TANK); tankBody.renderOrder = 6; tankBody.castShadow = false;
const tankTop = mk(new THREE.RingGeometry(0.072, TANK_R - 0.002, 64), phys({ color: '#dfe6ea', roughness: 0.4, side: THREE.DoubleSide }), TANK, 0, TANK_H, 0); tankTop.rotation.x = -Math.PI / 2;
const seat = mk(new THREE.LatheGeometry([[0.068, TANK_H], [0.074, TANK_H + 0.006], [0.076, TANK_H + 0.006]].map(([r, y]) => new THREE.Vector2(r, y)), 64), phys({ color: '#cfd8de', roughness: 0.4 }), TANK);
// Skala vorne
{ const sc = ctex(canv(128, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(40,70,100,0.85)'; g.fillStyle = 'rgba(40,70,100,0.85)'; g.font = '700 22px DejaVu Sans'; for (let i = 0; i <= 10; i++) { const y = 230 - i * 21; g.lineWidth = i % 5 ? 3 : 5; g.beginPath(); g.moveTo(10, y); g.lineTo(i % 5 ? 40 : 60, y); g.stroke(); if (i % 5 === 0) g.fillText(['MIN', '', 'MAX'][i / 5] || '', 66, y + 8); } }));
  const sg = new THREE.CylinderGeometry(TANK_R + 0.0008, TANK_R + 0.0008, TANK_H * 0.85, 24, 1, true, -0.25, 0.5); const s = mk(sg, new THREE.MeshStandardMaterial({ map: sc, transparent: true, depthWrite: false, roughness: 0.5 }), TANK, 0, TANK_H * 0.48, 0); s.castShadow = false; s.renderOrder = 7; }
// Gussnaht
mk(new THREE.BoxGeometry(0.0008, TANK_H, 0.0015), phys({ color: '#ffffff', roughness: 0.3, transparent: true, opacity: 0.6 }), TANK, TANK_R, TANK_H / 2, 0).castShadow = false;
// Einfüllstutzen + Deckel (hinten rechts)
const NECK = grp(TANK, 0.07, TANK_H, -0.055);
mk(new THREE.CylinderGeometry(0.014, 0.016, 0.03, 24), phys({ color: '#dfe6ea', roughness: 0.4 }), NECK, 0, 0.015, 0);
const CAP = grp(NECK, 0, 0.03, 0); mk(new THREE.CylinderGeometry(0.017, 0.017, 0.012, 24), phys({ color: '#d93a2b', roughness: 0.45, clearcoat: 0.4 }), CAP, 0, 0.006, 0); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; mk(new THREE.BoxGeometry(0.002, 0.01, 0.002), phys({ color: '#b52a1e', roughness: 0.5 }), CAP, Math.cos(a) * 0.017, 0.006, Math.sin(a) * 0.017).castShadow = false; }
// Wasser innen
const WATER = mk(new THREE.CylinderGeometry(TANK_R - 0.008, TANK_R - 0.008, 1, 48), phys({ color: '#2b95dd', roughness: 0.1, transparent: true, opacity: 0.72, depthWrite: false, clearcoat: 1 }), TANK, 0, 0, 0); WATER.castShadow = false; WATER.renderOrder = 5;
function setWater(level) { const h = Math.max(0.001, level * (TANK_H - 0.012)); WATER.scale.y = h; WATER.position.y = 0.004 + h / 2; WATER.visible = level > 0.01; }

// ================================================================ DOCHT (Baumwolle, geflochten) + Wasser im Docht
const WICK_CURVE = new THREE.CatmullRomCurve3([V(0.01, 0.25, 0.0), V(0.0, 0.19, 0.01), V(0, 0.13, 0), V(0, 0.115, 0), V(0.0, 0.07, 0.005), V(0.02, 0.025, 0.02), V(0.05, 0.012, 0.0), V(0.02, 0.01, -0.04), V(-0.03, 0.012, -0.03)]);
// Koordinaten relativ zur Tank-Unterkante; oberer Teil steckt in der Erde (Pot sitzt bei y = TANK_H + 0.006)
const WICK_GEO = new THREE.TubeGeometry(WICK_CURVE, 120, 0.0042, 10);
const WICK = mk(WICK_GEO, wickM, TANK); WICK.castShadow = false;
const WICKW = mk(new THREE.TubeGeometry(WICK_CURVE, 120, 0.0047, 10), phys({ color: '#3aa7e6', roughness: 0.15, transparent: true, opacity: 0.5, depthWrite: false, clearcoat: 1 }), TANK); WICKW.castShadow = false; WICKW.renderOrder = 8;
const WICK_IDX = WICK_GEO.index.count;
function setWick(show, wet) { // show/wet 0..1 (von oben nach unten bzw. von unten nach oben)
  WICK.visible = show > 0; WICK.geometry.setDrawRange(0, Math.floor(WICK_IDX * show / 6) * 6);
  WICKW.visible = wet > 0; const n = Math.floor(WICK_IDX * wet / 6) * 6; WICKW.geometry.setDrawRange(WICK_IDX - n, n); }
const BEADS = []; for (let i = 0; i < 14; i++) { const b = mk(new THREE.SphereGeometry(0.0016, 10, 8), phys({ color: '#9fdcff', roughness: 0.05, transparent: true, opacity: 0.85, clearcoat: 1 }), TANK); b.castShadow = false; b.visible = false; BEADS.push(b); }

// ================================================================ FAHRWERK (senfgelb, genarbt) + Räder + Stützrolle
const CHH = 0.055; // Oberkante Fahrwerk
const CH = grp();
const deck = mk(RB(0.2, 0.026, 0.2, 0.01), mustGrain, CH, 0, 0.034, 0);
mk(RB(0.21, 0.006, 0.21, 0.003), greyGrain, CH, 0, 0.05, 0); // Gummiauflage
for (const s of [-1, 1]) mk(RB(0.02, 0.05, 0.08, 0.004), mustGrain, CH, s * 0.105, 0.035, 0); // Halter
const BAT = grp(CH, 0, 0.034, -0.07); mk(RB(0.09, 0.022, 0.05, 0.004), greyGrain, BAT, 0, -0.004, 0); for (const x of [-0.035, 0.035]) { const sc = makeScrew(0.01, 0.003); reparent(sc, BAT); sc.position.set(x, 0.008, 0); }
const SWITCH = mk(RB(0.012, 0.008, 0.02, 0.002), blackM, CH, -0.05, 0.05, 0.08);
const DECK_SCREWS = []; for (const [x, z] of [[-0.08, 0.08], [0.08, 0.08], [-0.08, -0.08], [0.08, -0.08]]) { const sc = makeScrew(0.012, 0.0035); reparent(sc, CH); sc.position.set(x, 0.0535, z); DECK_SCREWS.push(sc); }
// Motoren
for (const s of [-1, 1]) { const m = mk(new THREE.CylinderGeometry(0.014, 0.014, 0.045, 24), darkSteel, CH, s * 0.07, 0.04, 0); m.rotation.z = Math.PI / 2; mk(RB(0.03, 0.026, 0.03, 0.004), phys({ color: '#d7d9db', roughness: 0.5 }), CH, s * 0.098, 0.04, 0); }
// Räder: Reifen mit Profil + Felge mit Speichen
function makeWheel() { const W = grp(); const SP = grp(W); W.userData.spin = SP;
  const tire = mk(new THREE.LatheGeometry([[0.028, -0.012], [0.036, -0.012], [0.04, -0.008], [0.04, 0.008], [0.036, 0.012], [0.028, 0.012]].map(([r, y]) => new THREE.Vector2(r, y)), 48), rubberT, SP); tire.rotation.z = Math.PI / 2;
  const rimM = phys({ color: '#f2b705', roughness: 0.35, clearcoat: 0.6 });
  const rim = mk(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 32, 1, true), rimM, SP); rim.rotation.z = Math.PI / 2;
  for (let i = 0; i < 5; i++) { const sp = mk(new THREE.BoxGeometry(0.004, 0.05, 0.006), rimM, SP, 0.006, 0, 0); sp.rotation.x = i / 5 * Math.PI; }
  const hub = mk(new THREE.CylinderGeometry(0.009, 0.009, 0.024, 20), darkSteel, SP); hub.rotation.z = Math.PI / 2;
  const sc = makeScrew(0.006, 0.004); reparent(sc, SP); sc.position.set(0.013, 0, 0); sc.quaternion.copy(qFromTo(V(0, -1, 0), V(-1, 0, 0)));
  return W; }
const WHEELS = [-1, 1].map(s => { const w = makeWheel(); reparent(w, CH); w.position.set(s * 0.13, 0.04, 0); if (s < 0) w.rotation.y = Math.PI; w.userData.home = w.position.clone(); w.userData.side = s; return w; });
const CASTER = grp(CH, 0, 0.02, -0.085); mk(new THREE.CylinderGeometry(0.006, 0.006, 0.016, 12), chrome, CASTER, 0, 0.01, 0); const casW = mk(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 20), rubberT, CASTER, 0, -0.008, 0); casW.rotation.z = Math.PI / 2;
// Lichtsensoren (Platine + Fotowiderstand)
const pcbTex = ctex(canv(128, 96, (g, w, h) => { g.fillStyle = '#1e6b3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b65a'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(8, 12 + i * 14); g.lineTo(40 + i * 8, 12 + i * 14); g.lineTo(60 + i * 8, 40); g.stroke(); } g.fillStyle = '#c0c0c0'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(110, 14 + i * 16, 4, 0, 7); g.fill(); } g.fillStyle = '#fff'; g.font = '700 12px DejaVu Sans'; g.fillText('LDR', 82, 90); }));
const ldrTex = ctex(canv(64, 64, (g, w, h) => { g.fillStyle = '#e4782a'; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); g.strokeStyle = '#7a2a0a'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 6; i++) { const y = 14 + i * 7; g.moveTo(12, y); g.lineTo(52, y); } g.stroke(); }));
function makeSensor() { const S = grp(); mk(RB(0.034, 0.024, 0.003, 0.001), phys({ map: pcbTex, roughness: 0.5 }), S); const l = mk(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 20), [phys({ color: '#d4692a', roughness: 0.4 }), phys({ map: ldrTex, roughness: 0.3, clearcoat: 1 }), phys({ color: '#d4692a' })], S, 0, 0.002, 0.003); l.rotation.x = Math.PI / 2; for (const x of [-0.012, 0.012]) mk(new THREE.CylinderGeometry(0.0012, 0.0012, 0.001, 8), chrome, S, x, -0.009, 0.002).rotation.x = Math.PI / 2; glowify(S); return S; }
glowify(CH);
const SENS = [-1, 1].map(s => { const S = makeSensor(); reparent(S, CH); S.userData.home = { p: V(s * 0.045, 0.04, 0.103), q: E(0, s * 0.35, 0) }; return S; });
const CAB = []; for (const s of [-1, 1]) { const c = mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(s * 0.045, 0.03, 0.1), V(s * 0.06, 0.02, 0.08), V(s * 0.07, 0.03, 0.02)]), 20, 0.0012, 6), phys({ color: s < 0 ? '#d42020' : '#1a1a1a', roughness: 0.5 }), CH); c.castShadow = false; CAB.push(c); }
// Temperaturfühler
const PROBE = grp(); mk(new THREE.CylinderGeometry(0.0022, 0.0018, 0.09, 12), chrome, PROBE, 0, -0.045, 0); mk(new THREE.ConeGeometry(0.0018, 0.006, 12), chrome, PROBE, 0, -0.093, 0).rotation.x = Math.PI;
mk(new THREE.CylinderGeometry(0.006, 0.006, 0.026, 16), blackM, PROBE, 0, 0.013, 0); const PLED = mk(new THREE.SphereGeometry(0.0035, 12, 10), new THREE.MeshBasicMaterial({ color: '#2a8a3a' }), PROBE, 0, 0.03, 0);
glowify(PROBE);
const PCAB = mk(new THREE.BufferGeometry(), phys({ color: '#1a1a1a', roughness: 0.5 }), scene); PCAB.visible = false;
// Trichter mit Feuchte-Kontakten
const FUN = grp(); { const om = phys({ color: '#f07a1a', roughness: 0.4, clearcoat: 0.5, side: THREE.DoubleSide }); mk(new THREE.LatheGeometry([[0.012, 0.0], [0.012, 0.03], [0.016, 0.036], [0.06, 0.09], [0.064, 0.094]].map(([r, y]) => new THREE.Vector2(r, y)), 48), om, FUN); for (const a of [0.4, 2.0]) { const st = mk(new THREE.BoxGeometry(0.003, 0.05, 0.0012), chrome, FUN, Math.cos(a) * 0.04, 0.065, Math.sin(a) * 0.04); st.rotation.y = -a; st.rotation.z = 0.6 * (a > 1 ? -1 : 1); } FUN.userData.wire = mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.05, 0.06, 0), V(0.07, 0.02, 0.01), V(0.08, -0.06, 0.04)]), 16, 0.0012, 6), phys({ color: '#1a1a1a' }), FUN); }
glowify(FUN);

// ================================================================ BAUGRUPPE: Fahrwerk + Tank + Topf + Pflanze
const ROOT = grp();
reparent(CH, ROOT); reparent(TANK, ROOT);
const POT = makePot(false); reparent(POT, ROOT);
const PLANT = makeMonstera(false); reparent(PLANT, POT); PLANT.position.y = 0.152;
reparent(PROBE, PLANT); PROBE.visible = false; reparent(FUN, TANK); FUN.visible = false;
// Plastikpflanze mit Preisschild
const PLP = grp(); const PLP_POT = makePot(true); reparent(PLP_POT, PLP); const PLP_PL = makeMonstera(true); reparent(PLP_PL, PLP_POT); PLP_PL.position.y = 0.152;
const TAG = grp(PLP_POT, 0.092, 0.165, 0.05); TAG.rotation.y = 0.75; { const tt = ctex(canv(128, 72, (g, w, h) => { g.fillStyle = '#fff7e8'; g.beginPath(); g.roundRect(0, 0, w, h, 8); g.fill(); g.fillStyle = '#d93a2b'; g.font = '900 34px DejaVu Sans'; g.textAlign = 'center'; g.fillText('4,99 €', w / 2, 46); g.fillStyle = '#333'; g.beginPath(); g.arc(14, 14, 5, 0, 7); g.fill(); }));
  const card = mk(new THREE.PlaneGeometry(0.05, 0.028), new THREE.MeshStandardMaterial({ map: tt, side: THREE.DoubleSide, roughness: 0.7 }), TAG, 0.0, -0.03, 0.0); TAG.userData.card = card; mk(new THREE.CylinderGeometry(0.0005, 0.0005, 0.025, 4), phys({ color: '#ddd' }), TAG, -0.018, -0.012, 0); }
// verstaubte Zink-Gießkanne
const CAN = grp(); { const zn = procMat({ base: '#a9b0b5', spots: 6000, spotSize: 1.2, strength: 1.3, rough: 0.5, metal: 0.8, seed: 51, extra: (g, w, h) => { for (let y = 0; y < h; y += 26) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, y, w, 2); } } });
  mk(new THREE.LatheGeometry([[0, 0], [0.07, 0], [0.072, 0.004], [0.062, 0.16], [0.06, 0.165], [0.0, 0.165]].map(([r, y]) => new THREE.Vector2(r, y)), 40), zn, CAN);
  mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.05, 0.03, 0), V(0.13, 0.12, 0), V(0.18, 0.2, 0)]), 16, 0.008, 10), zn, CAN); mk(new THREE.CylinderGeometry(0.018, 0.01, 0.02, 20), zn, CAN, 0.185, 0.21, 0).rotation.z = -0.8;
  mk(new THREE.TorusGeometry(0.06, 0.007, 10, 24, Math.PI), zn, CAN, -0.03, 0.17, 0).rotation.z = 0.4;
  const d = mk(new THREE.LatheGeometry([[0.0725, 0.004], [0.063, 0.16]].map(([r, y]) => new THREE.Vector2(r, y)), 40), new THREE.MeshStandardMaterial({ map: dustTex, transparent: true, depthWrite: false, opacity: 0.7, roughness: 1 }), CAN); d.castShadow = false;
  for (let k = 0; k < 5; k++) mk(new THREE.CylinderGeometry(0.0003, 0.0003, 0.08, 3), phys({ color: '#e8e8e8', transparent: true, opacity: 0.5 }), CAN, -0.05 + k * 0.01, 0.2, 0.02).rotation.z = 1.2 + k * 0.1; }
CAN.visible = false;
// Balkontür-Ausschnitt für Stufe 5 (weißer Rahmen, unteres Paneel mit Klappe)
const DOOR = grp(); const frameM = phys({ color: '#f3f3f0', roughness: 0.35, clearcoat: 0.4 });
const glassM = phys({ color: '#dff2ff', roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.FrontSide });
function makeDoorLeaf(parent, w, h, withFlap) { const g = grp(parent);
  mk(RB(w, 0.06, 0.06, 0.008), frameM, g, 0, 0.03, 0); mk(RB(w, 0.06, 0.06, 0.008), frameM, g, 0, h - 0.03, 0); mk(RB(0.06, h, 0.06, 0.008), frameM, g, -w / 2 + 0.03, h / 2, 0); mk(RB(0.06, h, 0.06, 0.008), frameM, g, w / 2 - 0.03, h / 2, 0);
  const ph = 0.5; const panel = grp(g); mk(RB(w - 0.1, 0.05, 0.05, 0.006), frameM, g, 0, ph, 0);
  const gl = mk(new THREE.PlaneGeometry(w - 0.1, h - ph - 0.08), glassM, g, 0, ph + (h - ph - 0.08) / 2 + 0.02, 0.0); gl.castShadow = false; gl.renderOrder = 9; const gl2 = gl.clone(); gl2.rotation.y = Math.PI; g.add(gl2);
  // Paneel mit Öffnung (Shape mit Loch)
  const sh = new THREE.Shape(); const pw = w - 0.1, pH = ph - 0.06; sh.moveTo(-pw / 2, 0); sh.lineTo(pw / 2, 0); sh.lineTo(pw / 2, pH); sh.lineTo(-pw / 2, pH); sh.lineTo(-pw / 2, 0);
  if (withFlap) { const hp = new THREE.Path(); hp.moveTo(-0.17, 0.03); hp.lineTo(0.17, 0.03); hp.lineTo(0.17, 0.38); hp.lineTo(-0.17, 0.38); hp.lineTo(-0.17, 0.03); sh.holes.push(hp); }
  const pm = procMat({ base: '#ecebe6', spots: 5000, spotSize: 1, strength: 0.8, rough: 0.45, seed: 61 });
  const pg = mk(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }), pm, g, 0, 0.06, -0.015);
  g.userData = { panel: pg };
  return g; }
const DLEAF = makeDoorLeaf(DOOR, 0.9, 1.1, true);
const PLUGP = mk(new THREE.BoxGeometry(0.34, 0.35, 0.03), procMat({ base: '#ecebe6', spots: 5000, spotSize: 1, strength: 0.8, rough: 0.45, seed: 61 }), DOOR, 0, 0.06 + 0.205, 0);
function makeFlap() { const F = grp(); const fm = phys({ color: '#6b7178', roughness: 0.45, clearcoat: 0.3 });
  mk(RB(0.4, 0.035, 0.062, 0.006), fm, F, 0, 0.0175, 0); mk(RB(0.4, 0.035, 0.062, 0.006), fm, F, 0, 0.405, 0); mk(RB(0.035, 0.43, 0.062, 0.006), fm, F, -0.1825, 0.215, 0); mk(RB(0.035, 0.43, 0.062, 0.006), fm, F, 0.1825, 0.215, 0);
  const H = grp(F, 0, 0.39, 0); const fl = mk(new THREE.BoxGeometry(0.33, 0.36, 0.004), phys({ color: '#cfe0ea', roughness: 0.15, transparent: true, opacity: 0.55, depthWrite: false }), H, 0, -0.18, 0); fl.castShadow = false; mk(new THREE.BoxGeometry(0.31, 0.012, 0.008), blackM, H, 0, -0.355, 0);
  const sc = []; for (const [x, y] of [[-0.18, 0.02], [0.18, 0.02], [-0.18, 0.41], [0.18, 0.41]]) { const s = makeScrew(0.02, 0.0035); reparent(s, F); s.position.set(x, y, 0.026); s.quaternion.copy(qFromTo(V(0, -1, 0), V(0, 0, -1))); sc.push(s); }
  F.userData = { hinge: H, screws: sc }; glowify(F); return F; }
const FLAP = makeFlap(); reparent(FLAP, DOOR); FLAP.position.set(0, 0.06 + 0.02, 0);
DOOR.visible = false;
// Regen (instanziert)
const RAIN_N = 260; const rainI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0012, 0.05, 0.0012), new THREE.MeshBasicMaterial({ color: '#cfeaff', transparent: true, opacity: 0.55, depthWrite: false }), RAIN_N); rainI.castShadow = false; scene.add(rainI); rainI.visible = false;
const RAIN = []; for (let i = 0; i < RAIN_N; i++) RAIN.push({ x: Math.random(), y: Math.random(), z: Math.random(), s: 0.8 + Math.random() * 0.4 });
function setRain(t, box, k) { rainI.visible = k > 0; if (!rainI.visible) return; const m4 = new THREE.Matrix4(); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0, 0.12)); RAIN.forEach((r, i) => { const y = ((r.y - t * 1.6 * r.s) % 1 + 1) % 1; const p = V(box[0] + r.x * (box[1] - box[0]), box[2] + y * (box[3] - box[2]), box[4] + r.z * (box[5] - box[4])); m4.compose(p, q, V(1, i < RAIN_N * k ? 1 : 0, 1)); rainI.setMatrixAt(i, m4); }); rainI.instanceMatrix.needsUpdate = true; }
const DRIPS = []; for (let i = 0; i < 10; i++) { const d = mk(new THREE.SphereGeometry(0.0035, 10, 8), dropM, scene); d.castShadow = false; d.visible = false; d.scale.set(1, 1.4, 1); DRIPS.push(d); }
// Lichtkegel auf dem Boden (Sonnenfleck) – additiv
const poolTex = ctex(canv(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,236,170,0.9)'); gr.addColorStop(0.6, 'rgba(255,220,140,0.45)'); gr.addColorStop(1, 'rgba(255,210,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
const LPOOL = mk(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), scene); LPOOL.rotation.x = -Math.PI / 2; LPOOL.castShadow = LPOOL.receiveShadow = false; LPOOL.visible = false;
// Fensterlicht von der Seite (Stufe 2, dunkle Ecke)
const winL = new THREE.SpotLight('#ffe9c4', 0, 4, 0.35, 0.7, 1.2); winL.castShadow = true; winL.shadow.mapSize.set(1024, 1024); winL.shadow.radius = 4; scene.add(winL, winL.target);

// ================================================================ WOHNUNG + BALKON (Payoff, x = 40)
const HOME = grp(scene, 40, 0, 0); HOME.visible = false;
const woodM = procMat({ base: '#9b6c43', spots: 6000, spotSize: 1, strength: 1.6, rough: 0.55, clear: 0.2, rep: [3, 3], seed: 71,
  extra: (g, w, h, hg, r) => { for (let y = 0; y < h; y += 64) { const c = 120 + r() * 40; g.fillStyle = `rgba(${c},${c * 0.7},${c * 0.45},0.35)`; g.fillRect(0, y, w, 62); g.fillStyle = 'rgba(40,25,10,0.6)'; g.fillRect(0, y, w, 2); hg.fillStyle = '#404040'; hg.fillRect(0, y, w, 2); const x = r() * w; g.fillRect(x, y, 2, 64); hg.fillRect(x, y, 2, 64); for (let k = 0; k < 18; k++) { g.strokeStyle = 'rgba(70,40,15,0.18)'; g.lineWidth = 1.5; g.beginPath(); const yy = y + r() * 60; g.moveTo(0, yy); g.bezierCurveTo(w * 0.3, yy + r() * 6 - 3, w * 0.6, yy + r() * 6 - 3, w, yy + r() * 4 - 2); g.stroke(); } } } });
applyPH(woodM, await PH(['wood_floor'], [3, 2], 'wood'));
const plasterM = procMat({ base: '#ece8e1', spots: 9000, spotSize: 1.6, strength: 1.2, rough: 0.95, rep: [4, 2], seed: 73 });

const facadeM = procMat({ base: '#d9cdb8', spots: 9000, spotSize: 1.6, strength: 1.2, rough: 0.95, rep: [6, 3], seed: 75 });
applyPH(facadeM, await PH(['painted_plaster_wall'], [8, 3], 'facade'), '#e6d8c0');
const wpcM = procMat({ base: '#6d6259', spots: 5000, spotSize: 1, strength: 2, rough: 0.8, rep: [2, 2], seed: 77, extra: (g, w, h, hg) => { for (let x = 0; x < w; x += 40) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, 0, 3, h); hg.fillStyle = '#303030'; hg.fillRect(x, 0, 3, h); for (let k = 0; k < 6; k++) { hg.fillStyle = 'rgba(0,0,0,0.15)'; hg.fillRect(x + 6 + k * 5, 0, 2, h); } } } });
const concM = procMat({ base: '#a9a6a0', spots: 9000, spotSize: 1.5, strength: 1.4, rough: 0.9, rep: [3, 1], seed: 79 });
applyPH(concM, await PH(['brushed_concrete'], [3, 1], 'concrete'));
applyPH(wpcM, await PH(['grey_oak_veneer_01'], [3, 1], 'wpc'), '#a39686');
const hbox = (w, h, d, x, y, z, m, p = HOME) => mk(new THREE.BoxGeometry(w, h, d), m, p, x, y, z);
// Boden, Decke, Wände
{ const fl = mk(new THREE.PlaneGeometry(7, 5), woodM, HOME, 0, 0, 2.5); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  const ce = mk(new THREE.PlaneGeometry(7, 5), plasterM, HOME, 0, 2.6, 2.5); ce.rotation.x = Math.PI / 2;
  hbox(0.1, 2.6, 5, -3.55, 1.3, 2.5, plasterM); hbox(0.1, 2.6, 5, 3.55, 1.3, 2.5, plasterM); hbox(7, 2.6, 0.1, 0, 1.3, 5.05, plasterM);
  // Rückwand z=0 mit Türöffnung x -0.4..1.4 (h 2.2) und Fenster x -3.0..-1.6 (y 0.9..2.2)
  const wd = 0.24; hbox(0.6, 2.6, wd, -3.3, 1.3, 0, plasterM); hbox(1.2, 2.6, wd, -1.0, 1.3, 0, plasterM); hbox(1.4, 0.9, wd, -2.3, 0.45, 0, plasterM); hbox(1.4, 0.4, wd, -2.3, 2.4, 0, plasterM);
  hbox(1.8, 0.4, wd, 0.5, 2.4, 0, plasterM); hbox(2.1, 2.6, wd, 2.45, 1.3, 0, plasterM);
  // Fußleisten
  const sk = phys({ color: '#f4f2ee', roughness: 0.4 }); hbox(7, 0.07, 0.015, 0, 0.035, 0.13, sk); hbox(0.015, 0.07, 5, -3.49, 0.035, 2.5, sk); hbox(0.015, 0.07, 5, 3.49, 0.035, 2.5, sk);
  // Fensterbank + Fenster
  hbox(1.5, 0.04, 0.32, -2.3, 0.9, 0.12, phys({ color: '#f2f0ea', roughness: 0.3, clearcoat: 0.5 }));
  const wf = grp(HOME, -2.3, 0.9, 0); for (const [w, h, x, y] of [[1.4, 0.06, 0, 0.03], [1.4, 0.06, 0, 1.27], [0.06, 1.3, -0.67, 0.65], [0.06, 1.3, 0.67, 0.65], [0.05, 1.3, 0, 0.65]]) mk(RB(w, h, 0.07, 0.008), frameM, wf, x, y, 0); const wg = mk(new THREE.PlaneGeometry(1.3, 1.2), glassM, wf, 0, 0.65, 0); wg.castShadow = false; const wg2 = wg.clone(); wg2.rotation.y = Math.PI; wf.add(wg2);
  // Balkontür: fester Flügel links (Glas) + Flügel rechts mit Paneel + Hundeklappe
  const df = grp(HOME, 0.5, 0, 0); for (const [w, h, x, y] of [[1.8, 0.06, 0, 2.17], [0.06, 2.2, -0.87, 1.1], [0.06, 2.2, 0.87, 1.1], [0.06, 2.2, 0.0, 1.1]]) mk(RB(w, h, 0.08, 0.008), frameM, df, x, y, 0);
  const lg = mk(new THREE.PlaneGeometry(0.8, 2.1), glassM, df, -0.44, 1.1, 0); lg.castShadow = false; const lg2 = lg.clone(); lg2.rotation.y = Math.PI; df.add(lg2);
  const rl = makeDoorLeaf(df, 0.86, 2.14, true); rl.position.set(0.44, 0.0, 0.0);
  const fl2 = makeFlap(); reparent(fl2, rl); fl2.position.set(0, 0.08, 0); HOME.userData.flap = fl2;
  // Sofa (Stoff), Teppich, Beistelltisch, Lampe, Bild
  const so = grp(HOME, 0.6, 0, 3.9); hbox(2.0, 0.42, 0.85, 0, 0.21, 0, fabricM, so); hbox(2.0, 0.5, 0.2, 0, 0.62, 0.33, fabricM, so); for (const x of [-0.95, 0.95]) hbox(0.18, 0.62, 0.85, x, 0.31, 0, fabricM, so); for (const x of [-0.45, 0.45]) mk(RB(0.88, 0.12, 0.7, 0.04), fabricM, so, x, 0.48, -0.05);
  const rug = mk(new THREE.PlaneGeometry(2.4, 1.6), procMat({ base: '#c9b79c', spots: 8000, spotSize: 1, strength: 1.2, rough: 1, rep: [3, 2], seed: 81, extra: (g, w, h) => { g.strokeStyle = 'rgba(120,80,50,0.4)'; g.lineWidth = 8; g.strokeRect(20, 20, w - 40, h - 40); } }), HOME, 0.6, 0.004, 2.7); rug.rotation.x = -Math.PI / 2; rug.castShadow = false;
  const tbl = grp(HOME, 2.1, 0, 3.6); mk(new THREE.CylinderGeometry(0.25, 0.25, 0.03, 32), woodM, tbl, 0, 0.5, 0); mk(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 12), blackM, tbl, 0, 0.25, 0);
  const lamp = grp(HOME, -1.6, 0, 3.8); mk(new THREE.CylinderGeometry(0.015, 0.015, 1.5, 10), blackM, lamp, 0, 0.75, 0); mk(new THREE.CylinderGeometry(0.12, 0.2, 0.25, 24, 1, true), phys({ color: '#f1e6d0', roughness: 0.8, side: THREE.DoubleSide }), lamp, 0, 1.55, 0);
  const art = ctex(canv(256, 320, (g, w, h) => { g.fillStyle = '#f4efe6'; g.fillRect(0, 0, w, h); g.fillStyle = '#e07a3a'; g.beginPath(); g.arc(128, 130, 70, 0, 7); g.fill(); g.fillStyle = '#2a6f6a'; g.fillRect(40, 210, 176, 60); })); mk(new THREE.PlaneGeometry(0.5, 0.62), new THREE.MeshStandardMaterial({ map: art, roughness: 0.6 }), HOME, -3.49, 1.5, 2.6).rotation.y = Math.PI / 2; }
// Balkone (dein Balkon x −1.5…1.5, Nachbar x 1.5…4.5), z 0…−1.6
{ const bf = mk(new THREE.PlaneGeometry(6, 1.6), wpcM, HOME, 1.5, 0.005, -0.8); bf.rotation.x = -Math.PI / 2; bf.castShadow = false;
  hbox(6.2, 0.18, 1.7, 1.5, -0.09, -0.85, concM); hbox(6.2, 0.18, 1.7, 1.5, 2.78, -0.85, concM); // Platte + Balkon darüber
  // Außenwand mit Nachbartür
  hbox(6, 0.4, 0.24, 1.5, 2.9, 0, facadeM);
  const nd = grp(HOME, 3.4, 0, -0.13); mk(RB(1.0, 2.2, 0.05, 0.01), frameM, nd, 0, 1.1, 0); const ng = mk(new THREE.PlaneGeometry(0.86, 1.6), phys({ color: '#486070', roughness: 0.05, metalness: 0.3 }), nd, 0, 1.3, 0.03); ng.castShadow = false;
  // Geländer: Pfosten, Handlauf, Glas
  const rm = phys({ color: '#3c4046', roughness: 0.35, metalness: 0.8 }); for (let x = -1.5; x <= 4.51; x += 1.0) hbox(0.04, 1.0, 0.04, x, 0.5, -1.6, rm); hbox(6.04, 0.04, 0.06, 1.5, 1.0, -1.6, rm); hbox(6.0, 0.03, 0.03, 1.5, 0.08, -1.6, rm);
  const rg = mk(new THREE.PlaneGeometry(6, 0.85), phys({ color: '#d8eef7', roughness: 0.15, transparent: true, opacity: 0.25, depthWrite: false }), HOME, 1.5, 0.52, -1.6); rg.castShadow = false;
  // Trennwand Milchglas, Spalt zum Geländer (0,35 m)
  const pt = grp(HOME, 1.5, 0, 0); hbox(0.05, 2.0, 0.05, 0, 1.0, -0.06, rm, pt); hbox(0.05, 2.0, 0.05, 0, 1.0, -1.22, rm, pt); hbox(0.05, 0.05, 1.2, 0, 2.0, -0.64, rm, pt); hbox(0.05, 0.05, 1.2, 0, 0.05, -0.64, rm, pt);
  const pgm = phys({ color: '#eef4f6', roughness: 0.6, transparent: true, opacity: 0.82 }); const pg = hbox(0.02, 1.9, 1.12, 0, 1.02, -0.64, pgm, pt); pg.castShadow = true;
  // Nachbar: Liegestuhl, Tischchen, Kräuter
  const ch = grp(HOME, 2.85, 0, -0.85); ch.rotation.y = -0.4; const st = ctex(canv(64, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f2c40f' : '#ffffff'; g.fillRect(0, i * 32, w, 32); } }));
  const cm = phys({ map: st, roughness: 0.9, side: THREE.DoubleSide }); const s1 = mk(new THREE.PlaneGeometry(0.5, 0.9), cm, ch, 0, 0.3, 0.05); s1.rotation.x = -1.2; const s2 = mk(new THREE.PlaneGeometry(0.5, 0.6), cm, ch, 0, 0.55, -0.42); s2.rotation.x = -0.35; const wdm = phys({ color: '#a8774c', roughness: 0.6 }); for (const x of [-0.26, 0.26]) { const a = mk(new THREE.BoxGeometry(0.03, 0.03, 1.1), wdm, ch, x, 0.3, -0.05); a.rotation.x = -0.35; }
  for (let i = 0; i < 3; i++) { const hp = makePot(false); reparent(hp, HOME); hp.position.set(4.2 - i * 0.28, 0, -1.4); hp.scale.setScalar(0.8); for (let k = 0; k < 9; k++) mk(new THREE.SphereGeometry(0.03, 8, 6), phys({ color: ['#3f8a34', '#5aa83a', '#2f6e2a'][k % 3], roughness: 0.8 }), hp, Math.cos(k) * 0.04, 0.2 + (k % 3) * 0.03, Math.sin(k) * 0.04); }
  // Gegenüber: Fassade mit Fenstern
  const fw = mk(new THREE.PlaneGeometry(40, 14), facadeM.clone(), HOME, 1.5, 6, -14); for (let r = 0; r < 4; r++) for (let c = -6; c <= 8; c++) { const w = mk(new THREE.PlaneGeometry(1.1, 1.4), phys({ color: '#3a4a58', roughness: 0.1, metalness: 0.4 }), HOME, c * 2.6, 1.6 + r * 3, -13.95); w.castShadow = false; mk(new THREE.PlaneGeometry(1.25, 0.12), frameM, HOME, c * 2.6, 0.85 + r * 3, -13.94).castShadow = false; }
  const gr = mk(new THREE.PlaneGeometry(40, 14), procMat({ base: '#5a8a3e', spots: 9000, spotSize: 2, strength: 1.5, rough: 1, rep: [8, 3], seed: 83 }), HOME, 1.5, -3, -7); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
  for (const [x, z] of [[-4, -9], [0, -10], [5, -8.5], [9, -10]]) { const tr = grp(HOME, x, -3, z); mk(new THREE.CylinderGeometry(0.2, 0.3, 5, 10), phys({ color: '#6b4a2b', roughness: 0.9 }), tr, 0, 2.5, 0); mk(new THREE.IcosahedronGeometry(2.2, 1), phys({ color: '#3f8a34', roughness: 0.9, flatShading: true }), tr, 0, 5.8, 0); } }
// Schatten auf deinem Balkon, Sonne beim Nachbarn (Lesbarkeit)
{ const sh = mk(new THREE.PlaneGeometry(2.95, 1.56), new THREE.MeshBasicMaterial({ color: '#1a2230', transparent: true, opacity: 0.38, depthWrite: false }), HOME, -0.02, 0.009, -0.8); sh.rotation.x = -Math.PI / 2; sh.castShadow = sh.receiveShadow = false;
  const sp = mk(new THREE.PlaneGeometry(2.95, 1.56), new THREE.MeshBasicMaterial({ map: poolTex, color: '#ffd89a', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), HOME, 3.0, 0.009, -0.8); sp.rotation.x = -Math.PI / 2; sp.scale.set(1.3, 1.3, 1); sp.castShadow = sp.receiveShadow = false; }
// Plastikpflanze auf der Fensterbank (Payoff-Kopie)
const PLP2 = grp(HOME, -2.3, 0.92, 0.14); { const p = makePot(true); reparent(p, PLP2); const m = makeMonstera(true); reparent(m, p); m.position.y = 0.152; m.userData.dust.forEach(d => d.material.opacity = 0.7); }
const skyTex = ctex(canv(512, 910, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3d93e6'); gr.addColorStop(0.6, '#8fd0f5'); gr.addColorStop(1, '#d9f1ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let k = 0; k < 7; k++) { g.fillStyle = 'rgba(255,255,255,0.75)'; const x = Math.random() * w, y = 60 + Math.random() * 300; for (let j = 0; j < 5; j++) { g.beginPath(); g.ellipse(x + j * 24, y + Math.sin(j) * 8, 40, 20, 0, 0, 7); g.fill(); } } }));
const homeSun = new THREE.DirectionalLight('#fff0d0', 0); homeSun.castShadow = true; homeSun.shadow.mapSize.set(2048, 2048); homeSun.shadow.radius = 3; homeSun.shadow.bias = -0.0004; Object.assign(homeSun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 40 }); homeSun.shadow.camera.updateProjectionMatrix(); scene.add(homeSun, homeSun.target);
const homeHemi = new THREE.HemisphereLight('#dfefff', '#8a7a66', 0); scene.add(homeHemi);
const roomFill = new THREE.PointLight('#fff2e0', 0, 8, 1.4); roomFill.position.set(40.5, 2.3, 2.5); scene.add(roomFill);

// ================================================================ ZUSTAND PRO ZEIT
const OPEN_DUST = []; for (let i = 0; i < 40; i++) { const d = mk(new THREE.SphereGeometry(0.0012, 6, 4), new THREE.MeshBasicMaterial({ color: '#e8e2d6', transparent: true, opacity: 0.8 }), scene); d.castShadow = false; d.visible = false; d.userData = { x: (Math.random() - 0.5) * 0.4, z: (Math.random() - 0.5) * 0.3, o: Math.random() }; OPEN_DUST.push(d); }
const st = {};
const fwd = yaw => V(Math.sin(yaw), 0, Math.cos(yaw));
function trackAt(tr, t) { if (t <= tr[0][0]) return { x: tr[0][1], z: tr[0][2], y: tr[0][3] }; for (let i = 0; i < tr.length - 1; i++) { const a = tr[i], b = tr[i + 1]; if (t <= b[0]) { const u = sm((t - a[0]) / (b[0] - a[0])); return { x: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u), y: lerp(a[3], b[3], u) }; } } const l = tr[tr.length - 1]; return { x: l[1], z: l[2], y: l[3] }; }
function trackDist(tr, t) { const t0 = tr[0][0]; if (t <= t0) return 0; let s = 0, p = trackAt(tr, t0); const n = 40; for (let i = 1; i <= n; i++) { const q = trackAt(tr, t0 + (t - t0) * i / n); const d = V(q.x - p.x, 0, q.z - p.z); s += d.dot(fwd(q.y)); p = q; } return s; }
function setWheels(s) { WHEELS.forEach(w => { w.userData.spin.rotation.x = w.userData.side * s / 0.04; }); }
function placeRoot(p, base = V(0, 0, 0)) { ROOT.position.set(base.x + p.x, base.y, base.z + p.z); ROOT.rotation.set(0, p.y, 0); }
// Spuren (x, z, yaw)
const TR3 = [[36.9, 0, 0, 0], [37.6, -0.05, 0.05, -0.5], [38.8, -0.38, 0.12, -1.3]];
const TR4 = [[45.7, -0.38, 0.12, -1.3], [47.2, -0.1, 0.12, -1.3], [47.9, -0.3, 0.12, -1.3], [48.6, -0.12, 0.12, -1.3], [49.3, -0.32, 0.12, -1.3], [50.1, -0.12, 0.12, -1.3]];
const TR5 = [[56.0, 0, 0, 0], [56.6, 0, -0.02, Math.PI], [57.0, 0, -0.22, Math.PI], [58.0, 0, -0.22, Math.PI], [59.4, 0, -0.95, Math.PI]];
const HX = 40;
const TRP = [[60.62, HX + 0.4, 2.3, -2.2], [62.3, HX - 0.95, 1.25, -2.0], [62.6, HX - 0.95, 1.25, -2.0], [63.4, HX + 0.2, 0.7, Math.PI * 0.85], [64.2, HX + 0.94, 0.25, Math.PI], [65.1, HX + 0.94, -0.6, Math.PI], [65.9, HX + 1.15, -1.25, Math.PI * 0.7], [66.6, HX + 1.5, -1.43, Math.PI * 0.5], [67.3, HX + 1.85, -1.38, Math.PI * 0.4], [68.4, HX + 2.35, -1.1, Math.PI * 0.85]];
const HOME_IN = t => t >= T.pay && t < T.end;

function apply(t) {
  // Grundzustand
  [PLP, CAN, DOOR, MON_DUMMY].forEach(o => o && (o.visible = false)); ROOT.visible = true; HOME.visible = false; ground.visible = true;
  OPEN_DUST.forEach(d => d.visible = false); rainI.visible = false; DRIPS.forEach(d => d.visible = false); BEADS.forEach(b => b.visible = false); LPOOL.visible = false; DRILL.visible = false;
  Object.assign(st, { sun: 0, sunPos: V(-0.75, 0.75, 0.35), win: 0, therm: null, clock: null, xray: 0, bars: 0, air: 0, rainK: 0, spark: 0 });
  ROOT.position.set(0, 0, 0); ROOT.rotation.set(0, 0, 0); ROOT.scale.setScalar(1);
  CH.visible = true; CH.position.set(0, 0, 0); CH.rotation.set(0, 0, 0); WHEELS.forEach(w => { w.position.copy(w.userData.home); w.visible = true; }); SENS.forEach(s => { s.visible = true; s.position.copy(s.userData.home.p); s.quaternion.copy(s.userData.home.q); }); CAB.forEach(c => c.visible = true); DECK_SCREWS.forEach(s => s.position.y = 0.0535);
  TANK.visible = true; TANK.position.set(0, CHH, 0); TANK.rotation.set(0, 0, 0); setWater(0.9); setWick(1, 1);
  POT.position.set(0, CHH + TANK_H + 0.006, 0); POT.rotation.set(0, 0, 0);
  PROBE.visible = t >= 42.9; PROBE.position.set(0.035, 0.085, 0.025); PROBE.rotation.set(0, 0, 0.05); PLED.material.color.set('#2a8a3a'); PCAB.visible = t >= 42.9;
  FUN.visible = t >= 53.8; FUN.position.set(0.07, TANK_H + 0.042, -0.055); FUN.rotation.set(0, 0, 0);
  PLANT.scale.set(1, 1, 1); setDroop(PLANT, 0); PLANT.userData.burn.forEach(b => b.material.opacity = 0); POT.userData.soil.material.color.set('#ffffff');
  const flapH = HOME.userData.flap.userData.hinge; flapH.rotation.x = 0; FLAP.userData.hinge.rotation.x = 0;
  let lean = 0;

  // ---------------------------------------------------------- STUFE 1 Plastikpflanze
  if (t < T.s2) {
    ROOT.visible = false; PLP.visible = true;
    PLP.position.copy(fly(t, 0, 1.0, V(0.8, 0.9, -0.4), V(0, 0, 0), 1.1, 0.25)); PLP.quaternion.copy(qfly(t, 0, 1.0, E(0.5, 2.0, 0.3), E(0, -0.3, 0)));
    TAG.rotation.z = Math.sin(t * 5) * 0.25 * Math.exp(-Math.max(0, t - 1.0) * 1.2) + Math.sin(t * 1.3) * 0.05;
    const dust = seg(t, 5.4, 7.0); PLP_PL.userData.dust.forEach(d => d.material.opacity = 0.85 * dust);
    if (t > 5.3 && t < 7.4) OPEN_DUST.forEach((d, i) => { d.visible = true; const y = 0.75 - ((t - 5.3) * 0.25 + d.userData.o) % 1 * 0.6; d.position.set(d.userData.x, y, d.userData.z); });
    if (t >= 5.4 && t < 7.2) st.clock = { h: 24 * 30 * seg(t, 5.5, 7.0) / 24, a: seg(t, 5.4, 5.6) * (1 - seg(t, 7.0, 7.2)), lab: 'MONATE' };
    if (t >= 10.6) { const u = seg(t, 10.6, 12.3); PLP.rotation.x = -eIn(seg(t, 10.6, 11.1)) * 1.2; PLP.position.add(V(0.4 * eIn(u), 0.8 * eIn(u), -1.2 * eIn(u))); PLP.rotation.z = u * 3; }
    return;
  }
  // ---------------------------------------------------------- STUFE 2 Docht
  if (t < T.s3) {
    CH.visible = false; TANK.position.y = 0;
    const tankIn = t >= 16.2; TANK.visible = tankIn; if (tankIn) { TANK.position.copy(fly(t, 16.2, 16.9, V(-0.6, 0.0, 0.4), V(0, 0, 0), 0.8, 0.12)); TANK.rotation.y = (1 - eBk(seg(t, 16.2, 16.9))) * 1.5; }
    const potY = t < 16.0 ? 0 : t < 16.9 ? 0.25 * eOut(seg(t, 16.0, 16.4)) : lerp(0.25, TANK_H + 0.006, eBk(seg(t, 16.9, 17.5), 0.6));
    POT.position.y = potY; if (t < 13.6) { POT.position.copy(fly(t, 12.6, 13.5, V(0.7, 0.8, -0.3), V(0, 0, 0), 1.0, 0.2)); POT.rotation.y = (1 - eBk(seg(t, 12.6, 13.5))) * -2; }
    setWater(0.9); setWick(t < 18.2 ? (t < 17.5 ? 0 : 0) : seg(t, 18.2, 20.4), 0);
    // Gießkanne verstaubt daneben
    CAN.visible = t >= 13.0 && t < 16.4; if (CAN.visible) { CAN.position.copy(fly(t, 13.0, 13.7, V(0.9, 0.5, 0.2), V(0.28, 0, 0.08), 1, 0.1)); CAN.rotation.set(0, -2.4 + (1 - eBk(seg(t, 13.0, 13.7))) * 1.5, 0); if (t > 15.8) CAN.position.add(V(1.2 * eIn(seg(t, 15.8, 16.4)), 0.2 * eIn(seg(t, 15.8, 16.4)), 0)); }
    let droop = 1 - eIO(seg(t, 22.0, 24.0));
    st.xray = seg(t, 20.5, 20.9) * (1 - seg(t, 24.4, 24.8));
    const wet = seg(t, 20.9, 22.6); setWick(t < 18.2 ? 0 : seg(t, 18.2, 20.4), wet);
    POT.userData.soil.material.color.set('#ffffff').lerp(new THREE.Color('#6a5a52'), seg(t, 21.6, 23.2) * 0.8);
    if (t >= 22.6 && t < 24.6) BEADS.forEach((b, i) => { b.visible = true; const u = ((t - 22.6) * 0.35 + i / BEADS.length) % 1; const p = WICK_CURVE.getPoint(0.55 - u * 0.5); b.position.copy(p).add(V(0.0045, 0, 0.0)); });
    // dunkle Ecke: Licht nur von links, Pflanze wächst schief
    st.win = seg(t, 24.8, 25.4); lean = 0.38 * eIO(seg(t, 25.6, 27.6));
    setDroop(PLANT, droop * 0.9, lean, 0);
    if (t >= 27.0) ROOT.rotation.z = 0.05 * Math.sin(seg(t, 27.0, 27.8) * Math.PI) ;
    return;
  }
  // ---------------------------------------------------------- STUFE 3 Fahrwerk + Lichtsensoren
  if (t < T.s4) {
    st.win = 1 - seg(t, 30.2, 30.8);
    const lift = eIO(seg(t, 30.3, 31.3)) * (1 - eBk(seg(t, 33.9, 34.4), 0.6));
    const onCh = t >= 33.9; TANK.position.y = (onCh ? lerp(CHH + 0.15, CHH, eBk(seg(t, 33.9, 34.4), 0.6)) : 0.15 * eIO(seg(t, 30.3, 31.3)));
    POT.position.y = TANK.position.y + TANK_H + 0.006;
    CH.visible = t >= 31.5; CH.position.copy(fly(t, 31.5, 32.3, V(0.0, -0.3, 0.9), V(0, onCh ? 0 : 0, 0), 0.9, 0.0)); CH.rotation.y = (1 - eBk(seg(t, 31.5, 32.3))) * 2.0;
    WHEELS.forEach((w, i) => { const t0 = 32.2 + i * 0.3; w.visible = t >= t0; w.position.copy(fly(t, t0, t0 + 0.55, w.userData.home.clone().add(V(w.userData.side * 0.5, 0.25, 0.2)), w.userData.home, 1.0, 0.05)); });
    DECK_SCREWS.forEach((s, i) => { const t0 = 33.0 + i * 0.22; s.visible = t >= t0 - 0.12; s.position.y = 0.0535 + 0.018 * (1 - eIO(seg(t, t0, t0 + 0.2))); s.rotation.y = -seg(t, t0, t0 + 0.2) * 12; });
    if (t >= 32.8 && t < 34.0) { DRILL.visible = true; const k = Math.min(3, Math.max(0, Math.floor((t - 32.9) / 0.22))); const s = DECK_SCREWS[k]; const wp = W2(CH, s.position.x, 0.0535, s.position.z); const inn = t < 33.0 ? 1 - eOut(seg(t, 32.8, 33.0)) : t > 33.8 ? eIn(seg(t, 33.8, 34.0)) : 0; const back = 0.018 * (1 - eIO(seg((t - 33.0) % 0.22, 0, 0.2))); DRILL.position.copy(wp.clone().add(V(0, 0.002 + back + inn * 0.5, 0))); DRILL.quaternion.identity(); DRILLBIT.rotation.y = t * 40; }
    SENS.forEach((s, i) => { const t0 = 34.4 + i * 0.3; s.visible = t >= t0; const H = s.userData.home; s.position.copy(fly(t, t0, t0 + 0.6, H.p.clone().add(V(i ? 0.25 : -0.25, 0.2, 0.3)), H.p, 0.9, 0.04)); s.quaternion.copy(qfly(t, t0, t0 + 0.6, E(1.2, i ? 2 : -2, 0), H.q, 0.9)); });
    CAB.forEach(c => c.visible = t >= 35.3);
    // Fahrt zur Sonne
    st.sun = seg(t, 36.3, 36.9); st.sunPos = V(-0.8, 0.75, 0.3); st.bars = t >= 36.5 && t < 39.0 ? seg(t, 36.5, 36.8) * (1 - seg(t, 38.7, 39.0)) : 0;
    const p = trackAt(TR3, t); placeRoot(p); setWheels(trackDist(TR3, t));
    lean = 0.38 * (1 - eIO(seg(t, 37.2, 39.0)));
    setDroop(PLANT, 0, lean, 0);
    const burn = eOut(seg(t, 39.4, 41.6)); PLANT.userData.burn.forEach(b => b.material.opacity = 0.95 * burn); if (t > 39.0) st.sun = 1 + 0.4 * seg(t, 39.2, 39.8);
    LPOOL.visible = st.sun > 0; LPOOL.position.set(-0.42, 0.003, 0.12); LPOOL.material.opacity = 0.6 * Math.min(1, st.sun);
    return;
  }
  PLANT.userData.burn.forEach(b => b.material.opacity = 0.95);
  // ---------------------------------------------------------- STUFE 4 Temperaturfühler
  if (t < T.s5) {
    st.sun = 1.2; st.sunPos = V(-0.85, 0.75, 0.3);
    const p = t < 45.7 ? { x: -0.38, z: 0.12, y: -1.3 } : trackAt(TR4, t); placeRoot(p); setWheels(-0.0 + trackDist(TR4, t));
    PROBE.visible = t >= 42.0; if (PROBE.visible) { const H = V(0.035, 0.085, 0.025); PROBE.position.copy(fly(t, 42.0, 42.9, H.clone().add(V(0.15, 0.35, 0.2)), H, 0.7, 0.03)); PROBE.rotation.set((1 - eBk(seg(t, 42.0, 42.9))) * 1.5, 0, 0.05); }
    PCAB.visible = t >= 42.9;
    if (t >= 44.4 && t < 47.5) st.therm = { k: 0.25 + 0.6 * seg(t, 44.5, 45.4), a: seg(t, 44.4, 44.7) * (1 - seg(t, 47.2, 47.5)), lab: Math.round(lerp(22, 33, seg(t, 44.5, 45.4))) + ' °C' };
    PLED.material.color.set(t >= 45.2 && t < 47.0 ? '#ff2a1a' : '#2a8a3a');
    // Sonnenkegel wandert (Zeitraffer), Pflanze pendelt
    LPOOL.visible = true; const lx = t < 47.4 ? -0.42 : -0.42 + 0.22 * Math.sin((t - 47.4) * 2.2); LPOOL.position.set(lx, 0.003, 0.12); st.sunPos = V(lx - 0.4, 0.75, 0.3);
    if (t >= 47.4 && t < 50.4) st.clock = { h: 12 * seg(t, 47.5, 50.3), a: seg(t, 47.4, 47.6) * (1 - seg(t, 50.2, 50.4)), lab: 'STD' };
    if (t >= 50.5) { const u = seg(t, 50.6, 52.4); st.clock = { h: 14 * 24 * u / 24, a: seg(t, 50.5, 50.7) * (1 - seg(t, 52.6, 52.85)), lab: 'TAGE', big: '+2 WOCHEN' }; setWater(0.9 * (1 - u)); setWick(1, 1 - u); setDroop(PLANT, 0.7 * eIO(seg(t, 51.6, 52.6))); st.xray = seg(t, 50.5, 50.8) * (1 - seg(t, 52.5, 52.85)); }
    return;
  }
  PLANT.userData.burn.forEach(b => b.material.opacity = 0.35);
  // ---------------------------------------------------------- STUFE 5 Trichter + Hundeklappe + Regen
  if (t < T.pay) {
    setWater(0.05); setWick(1, 0.1); setDroop(PLANT, 0.5 * (1 - eIO(seg(t, 59.6, 60.5))));
    FUN.visible = t >= 53.0; const FH = V(0.07, TANK_H + 0.042, -0.055); FUN.position.copy(fly(t, 53.0, 53.8, FH.clone().add(V(0.25, 0.35, 0.2)), FH, 1.0, 0.04)); FUN.rotation.set((1 - eBk(seg(t, 53.0, 53.8))) * 1.8, 0, 0);
    DOOR.visible = t >= 54.6; DOOR.position.copy(fly(t, 54.6, 55.2, V(0, 1.2, -1.0), V(0, 0, -0.45), 0.8, 0)); DOOR.rotation.set(0, 0, 0);
    // Ecken bohren, Stück fällt raus, Klappe rastet ein
    if (t >= 55.0 && t < 55.6) { DRILL.visible = true; const k = Math.min(3, Math.floor((t - 55.0) / 0.15)); const cx = [-0.16, 0.16, 0.16, -0.16][k], cy = [0.42, 0.42, 0.11, 0.11][k]; DRILL.position.set(cx, cy, -0.45 + 0.02 + 0.01 * (1 - eIO(seg((t - 55.0) % 0.15, 0, 0.12)))); DRILL.quaternion.copy(qFromTo(V(0, -1, 0), V(0, 0, -1))); DRILLBIT.rotation.y = t * 40; }
    PLUGP.visible = t < 56.1; if (t >= 55.6) { const u = seg(t, 55.6, 56.1); PLUGP.position.set(0, 0.265 - 0.3 * eIn(u), -0.12 * u); PLUGP.rotation.x = -u * 1.4; } else { PLUGP.position.set(0, 0.265, 0); PLUGP.rotation.set(0, 0, 0); }
    FLAP.visible = t >= 55.9; FLAP.position.copy(fly(t, 55.9, 56.4, V(0, 0.08, 0.4), V(0, 0.08, 0), 0.9, 0.05)); FLAP.userData.screws.forEach((s, i) => { const t0 = 56.35 + i * 0.08; s.position.z = 0.026 + 0.02 * (1 - eIO(seg(t, t0, t0 + 0.1))); });
    // Pflanze dreht zur Tür, wartet, Windböe drückt die Klappe auf, Tropfen fliegen in den Trichter
    const p = t < 56.0 ? { x: 0, z: 0, y: 0 } : trackAt(TR5, t); placeRoot(p); setWheels(trackDist(TR5, t));
    st.rainK = seg(t, 56.6, 57.0); setRain(t, [-0.7, 0.7, 0.0, 1.3, -1.5, -0.5], st.rainK);
    const gust = Math.sin(seg(t, 57.0, 57.8) * Math.PI) * 0.6; const pass = ROOT.position.z < -0.3 && ROOT.position.z > -0.75 ? Math.sin(seg(ROOT.position.z, -0.3, -0.75) * Math.PI) * 1.3 : 0; FLAP.userData.hinge.rotation.x = -Math.max(gust, pass);
    if (t >= 57.05 && t < 57.7) DRIPS.forEach((d, i) => { const u = seg(t, 57.05 + i * 0.04, 57.45 + i * 0.04); d.visible = u > 0 && u < 1; const a = V((i - 5) * 0.012, 0.3, -0.45), b = W2(TANK, 0.07 + (i - 5) * 0.004, TANK_H + 0.09, -0.055); d.position.copy(a.clone().lerp(b, u)).add(V(0, Math.sin(u * Math.PI) * 0.05, 0)); });
    st.spark = t >= 57.55 && t < 58.1 ? 1 - seg(t, 57.55, 58.1) : 0;
    if (ROOT.position.z < -0.35 && ROOT.position.z > -0.7) PLANT.scale.set(0.65, 1, 0.9);
    if (t >= 59.4) { st.xray = seg(t, 59.4, 59.7); setWater(lerp(0.05, 1, eIO(seg(t, 59.6, 60.5)))); setWick(1, seg(t, 59.8, 60.5)); DRIPS.forEach((d, i) => { const u = ((t - 59.4) * 2 + i / 10) % 1; d.visible = true; const b = W2(TANK, 0.07, TANK_H + 0.1 - u * 0.06, -0.055); d.position.copy(b); }); }
    return;
  }
  // ---------------------------------------------------------- PAYOFF Wohnung + Balkon / Held
  setDroop(PLANT, 0); PLANT.userData.burn.forEach(b => b.material.opacity = 0);
  if (t < T.end) {
    HOME.visible = true; ground.visible = false;
    const p = trackAt(TRP, t); placeRoot(p); setWheels(trackDist(TRP, t));
    const lz = ROOT.position.z, lx = ROOT.position.x - HX; if (Math.abs(lz) < 0.3 && Math.abs(lx - 0.94) < 0.3) { flapH.rotation.x = -Math.sin(seg(lz, 0.3, -0.3) * Math.PI) * 1.3; PLANT.scale.set(0.65, 1, 0.9); }
    if (lx > 1.25 && lx < 1.75 && lz < -1.2) PLANT.scale.set(0.6, 0.95, 0.85);
    return;
  }
  ROOT.position.set(0, 0, 0); ROOT.rotation.set(0, (t - T.end) * 0.35 - 0.6, 0);
}
const MON_DUMMY = null;

// ================================================================ KAMERA: eine Fahrt pro Stufe (zentripetale Catmull-Rom)
const K = (t, p, tg, f) => ({ t, p, tg, f });
const PATHS = [
  [0, T.s2, [K(0, [0.5, 0.6, 1.35], [0, 0.3, 0], 48), K(1.5, [0.28, 0.42, 0.85], [0.04, 0.27, 0], 44), K(2.9, [0.22, 0.26, 0.42], [0.085, 0.14, 0.04], 38), K(4.3, [0.14, 0.2, 0.34], [0.085, 0.13, 0.04], 34), K(5.6, [-0.38, 0.62, 0.85], [0, 0.34, 0], 44), K(7.1, [-0.2, 0.42, 0.42], [0, 0.32, 0], 38), K(8.5, [0.32, 0.62, 1.1], [0, 0.32, 0], 46), K(10.3, [0.0, 0.62, 1.25], [0, 0.3, 0], 48), K(12.55, [0.15, 0.72, 1.45], [0, 0.32, -0.15], 50)]],
  [T.s2, T.s3, [K(12.55, [0.15, 0.72, 1.45], [0, 0.32, -0.15], 50), K(13.9, [0.48, 0.62, 1.15], [0.1, 0.3, 0], 46), K(15.3, [-0.3, 0.55, 1.0], [0.05, 0.25, 0], 46), K(16.6, [0.4, 0.4, 0.9], [0, 0.2, 0], 44), K(17.9, [0.28, 0.16, 0.5], [0, 0.13, 0], 40), K(19.4, [0.2, 0.05, 0.36], [0, 0.08, 0], 40), K(20.9, [0.48, 0.38, 0.75], [0, 0.2, 0], 44), K(22.6, [0.13, 0.1, 0.27], [0, 0.07, 0.01], 34), K(24.2, [0.17, 0.17, 0.32], [0, 0.13, 0], 36), K(25.6, [0.52, 0.62, 1.15], [0, 0.3, 0], 48), K(27.0, [-0.22, 0.58, 1.18], [-0.05, 0.3, 0], 48), K(28.1, [0.2, 0.62, 1.22], [0, 0.3, 0], 48)]],
  [T.s3, T.s4, [K(28.1, [0.2, 0.62, 1.22], [0, 0.3, 0], 48), K(29.6, [0.42, 0.76, 1.02], [0, 0.4, 0], 46), K(31.0, [0.52, 0.36, 0.95], [0, 0.16, 0], 46), K(32.4, [0.58, 0.2, 0.58], [0.05, 0.08, 0], 42), K(33.4, [0.22, 0.16, 0.26], [0.08, 0.05, 0.08], 34), K(34.3, [0.38, 0.32, 0.4], [0, 0.1, 0.02], 42), K(35.3, [0.09, 0.16, 0.36], [0, 0.07, 0.1], 34), K(36.6, [0.05, 1.15, 0.95], [-0.15, 0.1, 0], 50), K(38.4, [-0.1, 1.1, 1.0], [-0.3, 0.15, 0.05], 50), K(39.8, [-0.18, 0.62, 0.6], [-0.38, 0.42, 0.12], 40), K(41.9, [-0.05, 0.68, 0.75], [-0.36, 0.36, 0.12], 44)]],
  [T.s4, T.s5, [K(41.9, [-0.05, 0.68, 0.75], [-0.36, 0.36, 0.12], 44), K(43.0, [-0.22, 0.58, 0.52], [-0.38, 0.35, 0.12], 40), K(44.6, [0.22, 0.62, 1.05], [-0.25, 0.25, 0.1], 46), K(46.4, [0.32, 0.58, 1.08], [-0.15, 0.25, 0.1], 46), K(48.0, [-0.65, 0.82, 1.12], [-0.2, 0.2, 0.1], 48), K(49.6, [0.38, 0.82, 1.08], [-0.2, 0.2, 0.1], 48), K(51.2, [0.12, 0.32, 0.58], [-0.12, 0.1, 0.12], 40), K(52.85, [0.1, 0.36, 0.62], [-0.12, 0.12, 0.12], 42)]],
  [T.s5, 59.4, [K(52.85, [0.42, 0.58, 0.95], [0, 0.32, 0], 46), K(53.9, [0.28, 0.42, 0.28], [0.07, 0.26, -0.05], 38), K(55.0, [0.62, 0.72, 1.25], [0, 0.36, -0.3], 50), K(56.2, [0.72, 0.48, 0.55], [0, 0.26, -0.45], 46), K(57.2, [0.12, 0.44, 0.15], [-0.07, 0.27, -0.17], 38), K(58.2, [0.15, 0.62, 0.65], [0, 0.26, -0.5], 46), K(59.4, [0.08, 0.62, 0.3], [0, 0.22, -0.85], 48)]],
  [59.4, T.pay, [K(59.4, [0.55, 0.4, -1.45], [0, 0.15, -0.95], 44), K(60.62, [0.35, 0.34, -1.3], [0, 0.13, -0.95], 40)]],
];
PATHS.forEach(P => { const ks = P[2]; P.cp = new THREE.CatmullRomCurve3(ks.map(k => V(...k.p)), false, 'centripetal'); P.ct = new THREE.CatmullRomCurve3(ks.map(k => V(...k.tg)), false, 'centripetal'); });
function pathCam(P, t) { const ks = P[2]; let i = 0; while (i < ks.length - 2 && t >= ks[i + 1].t) i++; const a = ks[i], b = ks[i + 1] || a; let u = cl((t - a.t) / Math.max(1e-3, b.t - a.t)); u = u * u * (3 - 2 * u) * 0.5 + u * 0.5; const g = (i + u) / (ks.length - 1); return { pos: P.cp.getPoint(g).toArray(), t: P.ct.getPoint(g).toArray(), fov: lerp(a.f, b.f, u) }; }
const SH = []; const Cm = (p, t, fov) => ({ p, t, fov }); const shot = (t0, t1, A, B, o = {}) => SH.push({ t0, t1, A, B, o });
const X = (x, y, z) => [HX + x, y, z];
shot(T.pay, 62.4, Cm(X(0.6, 1.05, 3.45), X(-0.6, 0.25, 1.4), 58), Cm(X(0.55, 1.05, 3.35), X(-0.9, 0.2, 1.3), 56), { ego: 1 });
shot(62.4, 65.1, Cm(X(0.1, 1.05, 3.3), X(0.4, 0.4, 0.6), 56), Cm(X(0.15, 1.05, 3.2), X(0.85, 0.35, -0.3), 54), { ego: 1 });
shot(65.1, 68.7, Cm(X(0.1, 2.0, -3.1), X(1.6, 0.3, -0.9), 52), Cm(X(0.45, 1.95, -3.15), X(2.0, 0.3, -0.95), 50));
shot(68.7, T.end, Cm(X(-1.3, 1.3, 1.55), X(-2.3, 1.05, 0.15), 50), Cm(X(-1.5, 1.25, 1.35), X(-2.3, 1.08, 0.15), 46), { ego: 1 });
shot(T.end, 76.5, Cm([0.7, 0.78, 1.55], [0, 0.32, 0], 46), Cm([0.45, 0.64, 1.25], [0, 0.32, 0], 44));
function camAt(t) {
  const P = PATHS.find(([a, b]) => t >= a && t < b);
  if (P) { const c = pathCam(P, t); c.pos[0] += Math.sin(t * 0.9) * 0.003; c.pos[1] += Math.sin(t * 1.3 + 1) * 0.002; c.home = false; c.o = {}; return c; }
  const s = SH.find(x => t >= x.t0 && t < x.t1) || SH[SH.length - 1]; const u = cl((t - s.t0) / (s.t1 - s.t0)); const e = s.o.ego ? sm(u) * 0.5 + u * 0.5 : eOut(u);
  const c = { pos: L(s.A.p, s.B.p, e), t: L(s.A.t, s.B.t, e), fov: lerp(s.A.fov, s.B.fov, e), home: HOME_IN(t), o: s.o }; if (s.o.ego) { c.pos[1] += Math.sin(t * 2.1) * 0.006; c.pos[0] += Math.sin(t * 1.4) * 0.005; } return c;
}

// ================================================================ OVERLAYS
const STAGES = [[0, 1, 'PLASTIK'], [T.s2, 2, 'DOCHT'], [T.s3, 3, 'LICHTSENSOREN'], [T.s4, 4, 'SCHATTEN'], [T.s5, 5, 'REGEN']];
const proj = (p, w, h) => { const q = p.clone().project(camera); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; };
const txt = (g, s, x, y, size, col = '#fff', align = 'center') => { g.save(); g.font = `900 ${size}px "DejaVu Sans", sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineWidth = size * 0.16; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(s, x, y); g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10; g.fillText(s, x, y); g.restore(); };
function arrow(g, x0, y0, x1, y1, col, wd = 14) { const a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * wd * 1.6, y1 - Math.sin(a) * wd * 1.6); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - 0.5) * wd * 3, y1 - Math.sin(a - 0.5) * wd * 3); g.lineTo(x1 - Math.cos(a + 0.5) * wd * 3, y1 - Math.sin(a + 0.5) * wd * 3); g.fill(); g.restore(); }
function thermo(g, x, y, k, a, lab) { g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(6,30,48,0.6)'; g.beginPath(); g.roundRect(x - 50, y - 210, 100, 290, 30); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - 16, y - 190, 32, 200, 16); g.fill(); g.beginPath(); g.arc(x, y + 30, 32, 0, 7); g.fill(); const col = k > 0.6 ? '#ff3b30' : k > 0.35 ? '#ff9f0a' : '#30a8ff'; g.fillStyle = col; g.beginPath(); g.arc(x, y + 30, 24, 0, 7); g.fill(); const hh = 180 * cl(k); g.fillRect(x - 9, y + 10 - hh, 18, hh + 10); g.restore(); if (lab) { g.save(); g.globalAlpha = a; txt(g, lab, x, y + 120, 46, col); g.restore(); } }
function clock(g, x, y, h, a, lab) { g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(x, y, 90, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#1b1c20'; g.stroke(); for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283; g.lineWidth = 5; g.beginPath(); g.moveTo(x + Math.cos(an) * 70, y + Math.sin(an) * 70); g.lineTo(x + Math.cos(an) * 80, y + Math.sin(an) * 80); g.stroke(); } const ma = h * 6.283 * 4 - Math.PI / 2, ha = h / 12 * 6.283 * 4 - Math.PI / 2; g.lineCap = 'round'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ma) * 64, y + Math.sin(ma) * 64); g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ha) * 42, y + Math.sin(ha) * 42); g.stroke(); g.restore(); }
function bubble(g, x, y, s, a) { g.save(); g.globalAlpha = a; g.fillStyle = '#ffffff'; g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 12; g.font = '800 44px "DejaVu Sans", sans-serif'; const w = g.measureText(s).width + 50; g.beginPath(); g.roundRect(x - w / 2, y - 42, w, 84, 30); g.fill(); g.beginPath(); g.moveTo(x - 10, y + 40); g.lineTo(x + 18, y + 40); g.lineTo(x - 18, y + 72); g.fill(); g.shadowBlur = 0; g.fillStyle = '#1b1c20'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 2); g.restore(); }
function overlay(t, cam) {
  return (g, w, h) => {
    const vg = g.createRadialGradient(w / 2, h * 0.47, h * 0.28, w / 2, h * 0.5, h * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, cam.home ? 'rgba(0,0,0,0.18)' : 'rgba(0,0,0,0.32)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    if (t < T.pay) { let s = STAGES[0]; for (const S2 of STAGES) if (t >= S2[0]) s = S2; const pop = 1 + 0.35 * Math.max(0, 1 - (t - s[0]) / 0.35);
      g.save(); g.translate(64, 250); g.scale(pop, pop); g.font = '900 60px "DejaVu Sans", sans-serif'; g.textBaseline = 'middle'; const tx = 'STUFE ' + s[1], tw = g.measureText(tx).width; g.font = '800 32px "DejaVu Sans", sans-serif'; const sw = g.measureText(s[2]).width;
      g.fillStyle = 'rgba(6,30,48,0.55)'; g.beginPath(); g.roundRect(-18, -44, Math.max(tw, sw) + 36, 134, 18); g.fill();
      g.font = '900 60px "DejaVu Sans", sans-serif'; g.fillStyle = '#ffd21a'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 12; g.fillText(tx, 0, 2); g.font = '800 32px "DejaVu Sans", sans-serif'; g.fillStyle = '#fff'; g.fillText(s[2], 0, 60); g.restore(); }
    // Stufe 1
    if (t >= 4.25 && t < 5.4) { const k = eBk(seg(t, 4.25, 4.45), 2); g.save(); g.translate(w / 2, 1150); g.rotate(-0.18); g.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k); g.globalAlpha = Math.min(1, k * 1.5); g.strokeStyle = '#d93a2b'; g.lineWidth = 12; g.strokeRect(-260, -70, 520, 140); txt(g, 'STIRBT NIE', 0, 4, 96, '#d93a2b'); g.restore(); }
    if (t >= 7.1 && t < 8.3) { const k = seg(t, 7.1, 7.4); const [x, y] = proj(W2(PLP, 0, 0.5, 0), w, h); g.save(); g.globalAlpha = k; g.strokeStyle = '#ffffff'; g.lineWidth = 8; for (let i = -1; i <= 1; i++) { g.beginPath(); for (let j = 0; j <= 20; j++) { const yy = y - j * 10 - 40; const xx = x + i * 50 + Math.sin(j * 0.6 + t * 6) * 14; j ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } if (t > 7.6) { g.strokeStyle = '#d93a2b'; g.lineWidth = 16; g.beginPath(); g.moveTo(x - 110, y - 250); g.lineTo(x + 110, y - 40); g.stroke(); } g.restore(); }
    if (t >= 8.4 && t < 10.5) { [[0.22, 560, 8.4], [0.72, 720, 8.9], [0.3, 1250, 9.4]].forEach(([fx, y, t0]) => { if (t >= t0) bubble(g, w * fx, y, 'Ist die echt?', eBk(seg(t, t0, t0 + 0.2))); }); }
    if (st.clock && st.clock.a > 0) { clock(g, w / 2, 560, st.clock.h, st.clock.a); g.save(); g.globalAlpha = st.clock.a; txt(g, st.clock.big || ('+' + Math.max(1, Math.round(st.clock.h * (st.clock.lab === 'STD' ? 1 : 1))) + ' ' + st.clock.lab), w / 2, 700, 50, '#ffd21a'); g.restore(); }
    if (st.therm && st.therm.a > 0) thermo(g, w - 160, 760, st.therm.k, st.therm.a, st.therm.lab);
    // Stufe 2
    if (t >= 22.7 && t < 24.6) txt(g, 'KAPILLARWIRKUNG', w / 2, 560, 64, '#4fc3ff');
    if (st.win > 0.3 && t < 28.1 && t > 25.0) { const [x, y] = proj(W2(POT, 0, 0.4, 0), w, h); g.save(); g.globalAlpha = seg(t, 25.0, 25.3); for (let i = 0; i < 3; i++) arrow(g, x + 140, y - 120 + i * 60, x - 120 - ((t * 120) % 60), y - 160 + i * 60, '#ffd21a', 10); g.restore(); txt(g, 'LICHT', w / 2, 560, 64, '#ffd21a'); }
    // Stufe 3
    if (t >= 28.2 && t < 30.1) { const [x, y] = proj(W2(POT, 0, 0.45, 0), w, h); const k = (t * 1.5) % 1; g.save(); g.globalAlpha = seg(t, 28.2, 28.5); for (let i = -1; i <= 1; i++) arrow(g, x + 40 + i * 20, y + i * 60, x - 120 - 80 * k, y - 40 + i * 50, '#ffd21a', 11); g.restore(); txt(g, 'PHOTOTROPISMUS', w / 2, 560, 56, '#ffd21a'); }
    if (st.bars > 0) { g.save(); g.globalAlpha = st.bars; const lv = 0.95, rv = 0.35 + 0.5 * seg(t, 37.6, 38.6); [['L', lv, w / 2 - 150], ['R', rv, w / 2 + 40]].forEach(([n, v, x]) => { g.fillStyle = 'rgba(6,30,48,0.6)'; g.beginPath(); g.roundRect(x, 470, 110, 260, 18); g.fill(); g.fillStyle = '#ffd21a'; g.fillRect(x + 25, 700 - 210 * v, 60, 210 * v); txt(g, n, x + 55, 770, 50); }); g.restore(); }
    if (t >= 40.0 && t < 41.9) txt(g, 'SONNENBRAND', w / 2, 560, 70, '#ff7a3c');
    // Stufe 5
    if (st.spark > 0) { const [x, y] = proj(W2(TANK, 0.07, TANK_H + 0.1, -0.055), w, h); g.save(); g.globalAlpha = st.spark; g.strokeStyle = '#ffd21a'; g.lineWidth = 8; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; g.beginPath(); g.moveTo(x + Math.cos(a) * 40, y + Math.sin(a) * 40); g.lineTo(x + Math.cos(a) * 90, y + Math.sin(a) * 90); g.stroke(); } g.restore(); txt(g, 'NASS!', w / 2, 560, 90, '#4fc3ff'); }
    // Payoff
    if (t >= 66.4 && t < 68.7) { const [x, y] = proj(V(HX + 2.85, 0.9, -0.85), w, h); g.save(); g.globalAlpha = seg(t, 66.4, 66.7); txt(g, 'SÜDBALKON', Math.min(w - 230, Math.max(230, x)), Math.max(420, y - 120), 62, '#ffd21a'); g.restore(); }
  };
}

// ================================================================ PRO FRAME
const terraMats = [terraM, tankM];
window.frameCfg = t => {
  apply(t);
  // Röntgen: Topf/Erde halbtransparent
  const xr = st.xray || 0; terraM.transparent = xr > 0; terraM.opacity = 1 - 0.7 * xr; terraM.depthWrite = xr < 0.5; terraM.needsUpdate = true; soilM.transparent = xr > 0; soilM.opacity = 1 - 0.6 * xr; soilM.needsUpdate = true;
  // Kabel des Fühlers
  if (PCAB.visible && PROBE.visible) { const a = W2(PROBE, 0, 0.026, 0), b = W2(CH, 0.07, 0.05, -0.05); const m = a.clone().lerp(b, 0.5).add(V(0, -0.03, 0)); PCAB.geometry.dispose(); PCAB.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, a.clone().add(V(0, 0.015, 0)), m, b]), 20, 0.0014, 6); }
  glowAt(t);
  const cam = camAt(t); const home = cam.home;
  scene.background = home ? skyTex : BG;
  const tg = V(...cam.t), cp = V(...cam.pos);
  key.intensity = home ? 0 : 30 * (1 - 0.65 * st.win); rim.intensity = home ? 0 : 34; fill.intensity = home ? 0 : 0.35; key.position.copy(tg).add(V(-1.2, 1.7, 1.5)); key.target.position.copy(tg); rim.position.copy(tg).add(V(1.4, 1.0, -1.3)); rim.target.position.copy(tg);
  hemi.intensity = home ? 0 : 0.45 * (1 - 0.5 * st.win);
  winL.intensity = home ? 0 : 26 * st.win; winL.position.set(-1.2, 0.9, 0.2); winL.target.position.set(0, 0.3, 0);
  homeSun.intensity = home ? 3.2 : 0; homeHemi.intensity = home ? 0.55 : 0; roomFill.intensity = home ? 1.4 : 0; scene.environmentIntensity = home ? 0.35 : 0.32;
  homeSun.position.set(HX + 0.5 + 7.0, 3.0, -2.0); homeSun.target.position.set(HX + 0.5, 0, 0.3);
  if (st.sun > 0 && !home) { SUN.visible = true; const e = eOut(Math.min(1, st.sun)); SUN.position.copy(st.sunPos.clone().add(V(-0.5 * (1 - e), 0.4 * (1 - e), 0))); SUN.scale.setScalar(e * (1 + 0.25 * Math.max(0, st.sun - 1))); sunL.intensity = 16 * st.sun; sunL.position.copy(SUN.position); sunL.target.position.copy(ROOT.position).add(V(0, 0.3, 0)); }
  else { SUN.visible = false; sunL.intensity = 0; }
  const fd = cp.distanceTo(tg); bokeh.uniforms.focus.value = fd; bokeh.uniforms.aperture.value = home ? 0.0008 : (fd < 0.7 ? 0.005 : 0.0025); bokeh.uniforms.maxblur.value = 0.01;
  if (window.CAMOVR) return { pos: window.CAMOVR.pos, t: window.CAMOVR.t, fov: window.CAMOVR.fov || 50, overlay: overlay(t, cam) };
  return { pos: cam.pos, t: cam.t, fov: cam.fov, overlay: overlay(t, cam) };
};
const GLOWS = [[CH, 31.6, 32.4], [SENS[0], 35.0, 35.9], [SENS[1], 35.2, 36.1], [PROBE, 42.4, 43.4], [FUN, 53.3, 54.2], [FLAP, 56.0, 56.8], [FUN, 57.5, 58.0]];
function glowAt(t) { [CH, ...SENS, PROBE, FUN, FLAP].forEach(o => setGlow(o, 0)); for (const [o, a, b] of GLOWS) if (t >= a && t < b) setGlow(o, Math.sin(seg(t, a, b) * Math.PI)); }
window.VIDEO_READY = true;
