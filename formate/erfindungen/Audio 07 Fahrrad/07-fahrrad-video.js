// Erfindungen bauen #07 – Das Fahrrad (nacherfunden). Zack-Stil, EINE durchgehende Kamerafahrt ohne Schnitt.
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { RoundedBoxGeometry as RBG } from 'three/addons/geometries/RoundedBoxGeometry.js';
const { THREE, scene, camera, renderer, canvasTex, composer, hemi } = window.dbg;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = x => Math.min(1, Math.max(0, x)), seg = (t, a, b) => cl((t - a) / (b - a));
const eIO = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eOut = x => 1 - Math.pow(1 - x, 3), eIn = x => x * x * x;
const sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
const eBk = (x, k = 1.2) => { x = cl(x); const c3 = k + 1; return 1 + c3 * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2); };
const lerp = (a, b, u) => a + (b - a) * u;
const E = (rx = 0, ry = 0, rz = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'XYZ'));
const qFromTo = (a, b) => new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
const phys = o => new THREE.MeshPhysicalMaterial(o);
const mk = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (parent || scene).add(o); return o; };
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); (parent || scene).add(g); return g; };
const RB = (w, h, d, r = 0.004, s = 3) => new RBG(w, h, d, s, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
const UNITCYL = new THREE.CylinderGeometry(1, 1, 1, 12);
function rod(mat, r, parent) { const o = mk(UNITCYL, mat, parent); o.userData.r = r; return o; }
function setRod(o, a, b) { const d = b.clone().sub(a); const l = Math.max(1e-5, d.length()); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.copy(qFromTo(V(0, 1, 0), d)); o.scale.set(o.userData.r, l, o.userData.r); }
const W2 = (o, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return V(x, y, z).applyMatrix4(o.matrixWorld); };
function fly(t, t0, t1, from, to, k = 1.0, arc = 0.15) { const u = seg(t, t0, t1); const e = eBk(u, k); const p = from.clone().lerp(to, e); p.y += Math.sin(Math.min(1, u) * Math.PI) * arc; return p; }
let _s = 7; const rnd = () => (_s = (_s * 9301 + 49297) % 233280) / 233280;

const T = { s2: 14.5, s3: 26.9, s4: 39.35, s5: 59.35, pay: 71.0, hero: 75.0 };
window.DURATION = 79.6;

// ================================================================ BÜHNE
const BG = canvasTex(512, 910, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * 0.42, 10, w / 2, h * 0.5, h * 0.62); gr.addColorStop(0, '#86e0f6'); gr.addColorStop(0.45, '#2a9fc8'); gr.addColorStop(1, '#06324f'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.02})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } });
scene.background = BG;
const key = new THREE.SpotLight('#fff0dc', 60, 20, 0.6, 0.85, 1.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 8; key.shadow.bias = -0.0002; key.shadow.normalBias = 0.02; scene.add(key, key.target);
const rim = new THREE.SpotLight('#a8e6ff', 60, 20, 0.6, 0.9, 1.2); scene.add(rim, rim.target);
const fill = new THREE.DirectionalLight('#ffffff', 0.4); scene.add(fill, fill.target);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.22 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const bokeh = new BokehPass(scene, camera, { focus: 2.0, aperture: 0.0025, maxblur: 0.008 }); composer.insertPass(bokeh, composer.passes.length - 1);

// ================================================================ TEXTUREN
const TL = new THREE.TextureLoader();
let PH_IDS = []; try { const r = await fetch('./tex/index.txt'); if (r.ok) PH_IDS = (await r.text()).split(/\r?\n/).map(s => s.replace(/^﻿/, '').trim()).filter(Boolean); } catch (e) {}
window.PH_USED = {};
async function PH(keys, rep = [1, 1], tag = '') {
  for (const k of keys) { const id = PH_IDS.find(i => i === k) || PH_IDS.find(i => i.includes(k)); if (!id) continue;
    try { const ld = async (s, srgb) => { const t = await TL.loadAsync(`./tex/${id}_${s}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
      const o = { map: await ld('diff', true), normalMap: await ld('nor'), roughnessMap: await ld('rough') }; window.PH_USED[tag || k] = id; return o; } catch (e) {} }
  return null;
}
function heightToNormal(hc, strength = 2) { const N = hc.width, M = hc.height, hd = hc.getContext('2d').getImageData(0, 0, N, M).data; const c = document.createElement('canvas'); c.width = N; c.height = M; const g = c.getContext('2d'); const o = g.createImageData(N, M);
  const H = (x, y) => hd[(((y + M) % M) * N + ((x + N) % N)) * 4] / 255;
  for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) { const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength; const l = Math.hypot(dx, dy, 1); const i = (y * N + x) * 4; o.data[i] = (-dx / l * 0.5 + 0.5) * 255; o.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; o.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; o.data[i + 3] = 255; }
  g.putImageData(o, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function canv(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
const ctex = (c, rep = [1, 1], srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
function procMat(o) {
  const S = o.size || 512; let s = o.seed || 3; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const hc = canv(S, S, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); }); const hg = hc.getContext('2d');
  const cc = canv(S, S, (g) => { g.fillStyle = o.base; g.fillRect(0, 0, S, S);
    for (let k = 0; k < (o.spots || 4000); k++) { const x = r() * S, y = r() * S, rad = (o.spotSize || 3) * (0.4 + r()); const v = r(); g.fillStyle = v > 0.5 ? (o.light || 'rgba(255,255,255,0.06)') : (o.dark || 'rgba(0,0,0,0.07)'); g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); hg.fillStyle = v > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.22)'; hg.beginPath(); hg.arc(x, y, rad, 0, 7); hg.fill(); }
    if (o.extra) o.extra(g, S, S, hg, r); });
  return phys({ map: ctex(cc, o.rep), normalMap: (() => { const t = heightToNormal(hc, o.strength || 2.5); t.repeat.set(...(o.rep || [1, 1])); return t; })(), roughness: o.rough ?? 0.6, metalness: o.metal || 0, clearcoat: o.clear || 0, clearcoatRoughness: 0.4, color: '#ffffff' });
}
function applyPH(mat, ph, tint) { if (!ph) return mat; mat.map = ph.map; mat.normalMap = ph.normalMap; mat.roughnessMap = ph.roughnessMap; mat.roughness = 1; if (tint) mat.color.set(tint); mat.needsUpdate = true; return mat; }

// ================================================================ MATERIALIEN
const brushed = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9aa0a6'; g.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { const v = 130 + rnd() * 90; g.strokeStyle = `rgba(${v},${v},${v + 4},0.35)`; g.beginPath(); const y = rnd() * h; g.moveTo(0, y); g.lineTo(w, y + rnd() * 2 - 1); g.stroke(); } });
const chrome = phys({ color: '#e8ecf0', metalness: 1, roughness: 0.14 });
const zinc = phys({ color: '#c9d1d8', metalness: 1, roughness: 0.35, map: brushed });
const steel = phys({ color: '#8d949b', metalness: 1, roughness: 0.32, map: brushed });
const blackM = phys({ color: '#141518', roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.25 });
const brass = phys({ color: '#d6a84a', metalness: 1, roughness: 0.28 });
function woodMat(c1, c2, c3, seed, rough = 0.62) { let sd = seed; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280; const W = 1024, H = 256;
  const hc = canv(W, H, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); }); const hg = hc.getContext('2d');
  const cc = canv(W, H, g => { g.fillStyle = c1; g.fillRect(0, 0, W, H); const knots = [[r() * W, r() * H], [r() * W, r() * H]];
    for (let y = 0; y < H; y += 1) { const ph = y * 0.09 + Math.sin(y * 0.031) * 3; const ring = Math.pow(Math.abs(Math.sin(ph)), 6); for (let x = 0; x < W; x += 4) { let dy = 0; for (const [kx, ky] of knots) { const dx = x - kx, dd = y - ky; const q = Math.exp(-(dx * dx) / 900 - (dd * dd) / 260); dy += q * 18 * Math.sign(dd || 1); } const rr = Math.pow(Math.abs(Math.sin(ph + dy * 0.09 + Math.sin(x * 0.004 + y * 0.01) * 0.6)), 7); if (rr > 0.25) { g.fillStyle = `rgba(${c3},${0.18 + rr * 0.42})`; g.fillRect(x, y, 4, 1); hg.fillStyle = `rgba(0,0,0,${0.25 + rr * 0.4})`; hg.fillRect(x, y, 4, 1); } } }
    for (let k = 0; k < 1400; k++) { const x = r() * W, y = r() * H, l = 20 + r() * 120; g.strokeStyle = r() > 0.5 ? `rgba(${c3},0.12)` : `rgba(255,230,190,0.07)`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (r() - 0.5) * 1.5); g.stroke(); hg.strokeStyle = 'rgba(0,0,0,0.12)'; hg.beginPath(); hg.moveTo(x, y); hg.lineTo(x + l, y); hg.stroke(); }
    for (const [kx, ky] of knots) { const gr = g.createRadialGradient(kx, ky, 1, kx, ky, 16); gr.addColorStop(0, `rgba(${c3},0.85)`); gr.addColorStop(1, `rgba(${c3},0)`); g.fillStyle = gr; g.beginPath(); g.ellipse(kx, ky, 22, 9, 0, 0, 7); g.fill(); }
    const vg = g.createLinearGradient(0, 0, 0, H); vg.addColorStop(0, c2); vg.addColorStop(0.5, 'rgba(0,0,0,0)'); vg.addColorStop(1, c2); g.globalAlpha = 0.35; g.fillStyle = vg; g.fillRect(0, 0, W, H); g.globalAlpha = 1; });
  const mapL = ctex(cc, [1, 1]), norL = heightToNormal(hc, 2.2); const rc = canv(256, 64, g => { g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, 256, 64); for (let k = 0; k < 600; k++) { g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0.1)`; g.fillRect(r() * 256, r() * 64, 6, 1); } }); const roughL = ctex(rc, [1, 1], false);
  const L = phys({ map: mapL, normalMap: norL, roughnessMap: roughL, roughness: rough, clearcoat: 0.25, clearcoatRoughness: 0.55, color: '#ffffff' });
  const rot = t => { const c = t.clone(); c.center.set(0.5, 0.5); c.rotation = Math.PI / 2; c.needsUpdate = true; return c; };
  const C = phys({ map: rot(mapL), normalMap: rot(norL), roughnessMap: rot(roughL), roughness: rough, clearcoat: 0.25, clearcoatRoughness: 0.55, color: '#ffffff' });
  return [L, C]; }
const [woodM, woodMC] = woodMat('#7a5232', '#4a2e18', '58,32,14', 5);
const [woodDark, woodDarkC] = woodMat('#5a3a22', '#2e1c0e', '34,18,8', 11);
function scratchMaps(seed, rep = [1, 1]) { let sd = seed; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280; const S = 512;
  const hc = canv(S, S, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); for (let k = 0; k < 900; k++) { const x = r() * S, y = r() * S, a = r() * Math.PI, l = 4 + r() * 40; g.strokeStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0.35)`; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
  const rc = canv(S, S, g => { g.fillStyle = '#5a5a5a'; g.fillRect(0, 0, S, S); for (let k = 0; k < 2200; k++) { g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0.08)`; g.beginPath(); g.arc(r() * S, r() * S, 2 + r() * 10, 0, 7); g.fill(); } const h2 = hc; g.globalAlpha = 0.4; g.drawImage(h2, 0, 0); g.globalAlpha = 1; });
  const n = heightToNormal(hc, 1.2); n.repeat.set(...rep); return { normalMap: n, roughnessMap: ctex(rc, rep, false) }; }
const ironM = applyPH(procMat({ base: '#3d3a37', spots: 6000, spotSize: 1.4, strength: 2, rough: 0.6, metal: 0.7, seed: 9 }), await PH(['rusty_painted_metal'], [1, 1], 'iron'), '#5a5450'); ironM.metalness = 0.6; ironM.roughness = 0.75;
const leatherM = applyPH(procMat({ base: '#5a3320', spots: 8000, spotSize: 1, strength: 2, rough: 0.6, seed: 12 }), await PH(['brown_leather', 'leather'], [1, 1], 'leather'), '#8a5634'); leatherM.roughness = 0.7; leatherM.clearcoat = 0.25;
const rubberM = procMat({ base: '#1d1d1f', spots: 3000, spotSize: 1.4, strength: 1.2, rough: 0.92, seed: 17 });
const solidRubber = procMat({ base: '#262426', spots: 3500, spotSize: 1.6, strength: 1.6, rough: 0.8, seed: 19 });
const redPaint = procMat({ base: '#c71f26', spots: 9000, spotSize: 0.8, light: 'rgba(255,255,255,0.03)', dark: 'rgba(0,0,0,0.04)', strength: 0.5, rough: 0.32, clear: 0.9, seed: 23 });
const blackPaint = procMat({ base: '#18191c', spots: 9000, spotSize: 0.8, light: 'rgba(255,255,255,0.04)', dark: 'rgba(0,0,0,0.04)', strength: 0.6, rough: 0.3, clear: 0.9, seed: 27 });
const mustard = phys({ color: '#e2a91c', roughness: 0.4, clearcoat: 0.5 });
const tubeM = procMat({ base: '#8a3a26', spots: 5000, spotSize: 1, strength: 1, rough: 0.7, seed: 31 });
const treadTex = (() => { const hc = canv(512, 64, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 64); for (let x = 0; x < 512; x += 16) { g.fillStyle = '#e0e0e0'; g.fillRect(x, 8, 8, 20); g.fillRect(x + 8, 36, 8, 20); } }); const n = heightToNormal(hc, 3); n.repeat.set(12, 1); return n; })();
const tireM = phys({ color: '#202022', roughness: 0.85, normalMap: treadTex });
const feltM = procMat({ base: '#141416', spots: 12000, spotSize: 0.8, light: 'rgba(255,255,255,0.05)', strength: 1.2, rough: 0.95, seed: 33 });
const ALL_BIKE_MATS = [];
for (const [m, sd, rough] of [[chrome, 3, 0.2], [brass, 7, 0.34], [blackM, 13, 0.42], [mustard, 17, 0.45], [steel, 19, 0.36], [zinc, 23, 0.4]]) { const sm2 = scratchMaps(sd, [2, 2]); m.normalMap = sm2.normalMap; m.normalScale = new THREE.Vector2(0.35, 0.35); m.roughnessMap = sm2.roughnessMap; m.roughness = rough * 1.6; m.needsUpdate = true; }

function glowify(g) { const ms = []; g.traverse(o => { if (o.isMesh && o.material && o.material.emissive) { o.material = o.material.clone(); ms.push(o.material); } }); g.userData.glowM = ms; }
function setGlow(g, k) { (g.userData.glowM || []).forEach(m => { m.emissive.set('#ffd21a'); m.emissiveIntensity = k * 0.22; }); }

// Schraube/Nagel (Ursprung Kopf-Oberseite, Achse −y)
function makeScrew(len = 0.02, d = 0.004, mat = zinc) { const g = grp(); const r = d / 2;
  mk(new THREE.CylinderGeometry(r * 2.0, r * 0.95, r * 1.4, 20), mat, g, 0, -r * 0.7, 0);
  const c = mk(new THREE.BoxGeometry(r * 2.4, r * 0.6, r * 0.45), blackM, g, 0, -r * 0.2, 0);
  mk(new THREE.CylinderGeometry(r * 0.72, r * 0.72, len, 10), mat, g, 0, -r * 1.4 - len / 2, 0);
  const pts = []; const turns = len / (r * 0.9); for (let i = 0; i <= turns * 20; i++) { const a = i / 20 * Math.PI * 2; pts.push(V(Math.cos(a) * r * 0.85, -r * 1.6 - i / 20 * r * 0.9, Math.sin(a) * r * 0.85)); }
  mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.ceil(turns * 20), r * 0.22, 5), mat, g); g.traverse(o => o.castShadow = false); return g; }
function makeNail(len = 0.05, d = 0.006) { const g = grp(); const nm = phys({ color: '#4a4744', metalness: 0.8, roughness: 0.55 });
  mk(new THREE.CylinderGeometry(d * 1.3, d * 1.1, d * 0.6, 8), nm, g, 0, -d * 0.3, 0); const sh = mk(new THREE.BoxGeometry(d * 0.7, len, d * 0.7), nm, g, 0, -d * 0.6 - len / 2, 0); g.traverse(o => o.castShadow = false); return g; }
function makeNut(s = 0.012, mat = zinc) { const g = grp(); mk(new THREE.CylinderGeometry(s, s, s * 0.8, 6), mat, g); mk(new THREE.CylinderGeometry(s * 0.45, s * 0.45, s * 0.82, 12), blackM, g); g.traverse(o => o.castShadow = false); return g; }

// ---------------------------------------------------------------- Werkzeuge
const HAMMER = grp(); { mk(new THREE.CylinderGeometry(0.012, 0.014, 0.3, 12), woodMC, HAMMER, 0, -0.15, 0); const hd = mk(RB(0.11, 0.032, 0.032, 0.006), steel, HAMMER, 0.0, 0.0, 0); mk(new THREE.CylinderGeometry(0.017, 0.017, 0.02, 16), chrome, HAMMER, 0.06, 0, 0).rotation.z = Math.PI / 2; } HAMMER.visible = false;
const MALLET = grp(); { mk(new THREE.CylinderGeometry(0.01, 0.011, 0.22, 12), woodMC, MALLET, 0, -0.11, 0); mk(new THREE.CylinderGeometry(0.028, 0.028, 0.08, 16), woodDarkC, MALLET, 0, 0, 0).rotation.z = Math.PI / 2; } MALLET.visible = false;
const WRENCH = grp(); { mk(RB(0.16, 0.022, 0.006, 0.003), chrome, WRENCH, 0.08, 0, 0); const jaw = mk(new THREE.TorusGeometry(0.018, 0.007, 8, 16, 4.6), chrome, WRENCH, -0.005, 0, 0); jaw.rotation.z = 0.8; } WRENCH.visible = false;
const SPWRENCH = grp(); { mk(new THREE.TorusGeometry(0.02, 0.006, 8, 20), brass, SPWRENCH); mk(new THREE.BoxGeometry(0.01, 0.012, 0.004), brass, SPWRENCH, 0, 0.022, 0); } SPWRENCH.visible = false;
const DRILL = grp(); const DRILLBIT = grp(DRILL); { const hm = phys({ color: '#e2a91c', roughness: 0.45, clearcoat: 0.3 }); mk(new THREE.CylinderGeometry(0.0025, 0.0025, 0.05, 8), chrome, DRILLBIT, 0, 0.025, 0); mk(new THREE.CylinderGeometry(0.012, 0.016, 0.04, 16), blackM, DRILLBIT, 0, 0.065, 0); mk(RB(0.06, 0.16, 0.065, 0.014), hm, DRILL, 0, 0.165, 0); mk(RB(0.045, 0.05, 0.13, 0.012), blackM, DRILL, 0, 0.21, 0.08); mk(RB(0.07, 0.05, 0.08, 0.01), blackM, DRILL, 0, 0.25, 0.14); } DRILL.visible = false;
const HEXK = grp(); { const sh = mk(new THREE.CylinderGeometry(0.003, 0.003, 0.035, 6), steel, HEXK, 0, 0.0175, 0); const lg = mk(new THREE.CylinderGeometry(0.003, 0.003, 0.09, 6), steel, HEXK, 0.045, 0.037, 0); lg.rotation.z = Math.PI / 2; mk(new THREE.SphereGeometry(0.0034, 8, 6), steel, HEXK, 0, 0.037, 0); } HEXK.visible = false;
const PUMP = grp(); { mk(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 20), brass, PUMP, 0, 0.15, 0); const PH2 = grp(PUMP, 0, 0.3, 0); PUMP.userData.handle = PH2; mk(new THREE.CylinderGeometry(0.004, 0.004, 0.18, 8), chrome, PH2, 0, 0.0, 0); mk(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 12), woodDarkC, PH2, 0, 0.09, 0).rotation.z = Math.PI / 2; mk(new THREE.CylinderGeometry(0.03, 0.03, 0.008, 20), ironM, PUMP, 0, 0.0, 0); } PUMP.visible = false;
const PHOSE = mk(new THREE.BufferGeometry(), rubberM, scene); PHOSE.visible = false;

// ================================================================ ROOT (Fahrzeug-Position) – Strecke aus Geschwindigkeitsprofil
const ROOT = grp(); const PIV = grp(ROOT); // PIV: Kipp-Pivot (Hochrad-Sturz)
function vAt(t) {
  if (t < 10.4) return 0; if (t < 11.3) return 1.6 * sm(seg(t, 10.4, 11.3)); if (t < 12.0) return 1.6; if (t < 14.5) return 1.6 + 0.4 * sm(seg(t, 12.0, 12.6)); if (t < 15.4) return 2.0 * (1 - sm(seg(t, 14.5, 15.4)));
  if (t < 20.4) return 0; if (t < 21.2) return 1.2 * sm(seg(t, 20.4, 21.2)); if (t < 23.7) return 1.2; if (t < 26.0) return 1.2 + 0.35 * sm(seg(t, 23.7, 24.5)); if (t < 26.9) return 1.55 * (1 - sm(seg(t, 26.0, 26.9)));
  if (t < 33.4) return 0; if (t < 37.88) return 2.6 * sm(seg(t, 33.4, 34.4)); if (t < 55.5) return 0;
  if (t < 59.0) return 2.0 * sm(seg(t, 55.5, 56.3)); if (t < 59.9) return 2.0 * (1 - sm(seg(t, 59.0, 59.9)));
  if (t < 66.5) return 0; if (t < 68.6) return 1.3 * sm(seg(t, 66.5, 67.0)) * (1 - sm(seg(t, 68.0, 68.6)));
  if (t < T.pay) return 0; if (t < 74.4) return 2.8 * sm(seg(t, T.pay, 71.9)); if (t < 75.8) return 2.8 * (1 - sm(seg(t, 74.4, 75.8))); return 0;
}
const DT = 1 / 240, DTAB = [0]; for (let i = 1; i <= Math.ceil(window.DURATION / DT) + 2; i++) DTAB.push(DTAB[i - 1] + vAt((i - 0.5) * DT) * DT);
const dist = t => { const f = cl(t / window.DURATION) * (DTAB.length - 3); const i = Math.floor(t / DT); const u = t / DT - i; return lerp(DTAB[Math.max(0, i)], DTAB[Math.max(0, i) + 1] || DTAB[i], u); };
const rootX = t => dist(t);
const hatApex = () => V(dist(37.88) + 1.7, 2.3, 0.2);

// ================================================================ HUT (= du)
const HAT = grp(); { const crown = mk(new THREE.CylinderGeometry(0.075, 0.07, 0.15, 32), feltM, HAT, 0, 0.085, 0); mk(new THREE.CylinderGeometry(0.0755, 0.0755, 0.03, 32), phys({ color: '#2a1a2e', roughness: 0.35, sheen: 1, sheenColor: '#553355' }), HAT, 0, 0.025, 0); const brim = mk(new THREE.CylinderGeometry(0.12, 0.12, 0.008, 40), feltM, HAT, 0, 0.006, 0); brim.scale.z = 0.85; mk(new THREE.CylinderGeometry(0.07, 0.07, 0.002, 32), feltM, HAT, 0, 0.161, 0); }
glowify(HAT);
const SWEAT = []; for (let i = 0; i < 3; i++) { const d = mk(new THREE.SphereGeometry(0.012, 12, 10), phys({ color: '#bfe8ff', roughness: 0.05, transmission: 0.5, transparent: true, opacity: 0.9, clearcoat: 1 }), scene); d.scale.y = 1.4; d.visible = false; d.castShadow = false; SWEAT.push(d); }

// ================================================================ WHEELS
function woodWheel(R) { const W = grp(); const S = grp(W); W.userData.spin = S;
  const hub = mk(new THREE.CylinderGeometry(0.045, 0.05, 0.11, 20), woodDarkC, S); hub.rotation.x = Math.PI / 2;
  for (const z of [-0.055, 0.055]) { const b = mk(new THREE.TorusGeometry(0.047, 0.006, 8, 24), ironM, S, 0, 0, z); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const sp = mk(new THREE.CylinderGeometry(0.011, 0.015, R - 0.08, 8), woodMC, S, Math.cos(a) * (R - 0.04) / 2 + Math.cos(a) * 0.02, Math.sin(a) * (R - 0.04) / 2 + Math.sin(a) * 0.02, 0); sp.rotation.z = a - Math.PI / 2; }
  const fel = mk(new THREE.TorusGeometry(R - 0.032, 0.028, 10, 64), woodM, S); fel.scale.z = 1.25;
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; const gap = mk(new THREE.BoxGeometry(0.058, 0.004, 0.074), phys({ color: '#24160c', roughness: 0.9 }), S, Math.cos(a) * (R - 0.032), Math.sin(a) * (R - 0.032), 0); gap.rotation.z = a; gap.castShadow = false; }
  const tire = mk(new THREE.TorusGeometry(R - 0.004, 0.011, 8, 80), ironM, S); tire.scale.z = 2.9;
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; mk(new THREE.SphereGeometry(0.0055, 8, 6), ironM, S, Math.cos(a) * (R - 0.0), Math.sin(a) * (R - 0.0), 0.026).castShadow = false; }
  return W; }
function spokeWheel(R, n, o = {}) { const W = grp(); const S = grp(W); W.userData.spin = S;
  const hubL = o.hubL || 0.1; const hub = mk(new THREE.CylinderGeometry(0.018, 0.018, hubL, 16), o.hubM || chrome, S); hub.rotation.x = Math.PI / 2;
  for (const z of [-hubL / 2 + 0.008, hubL / 2 - 0.008]) { const f = mk(new THREE.CylinderGeometry(o.flange || 0.032, o.flange || 0.032, 0.004, 24), o.hubM || chrome, S, 0, 0, z); f.rotation.x = Math.PI / 2; }
  const rimR = R - (o.tireT || 0.02) - 0.006; const rimM = o.rimM || chrome;
  const rimG = mk(new THREE.TorusGeometry(rimR, 0.009, 8, 96), rimM, S); rimG.scale.z = 1.6;
  const spokes = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const zs = (i % 2 ? 1 : -1) * (hubL / 2 - 0.008); const fl = o.flange || 0.032; const A = V(Math.cos(a + 0.18) * fl, Math.sin(a + 0.18) * fl, zs), B = V(Math.cos(a) * (rimR - 0.006), Math.sin(a) * (rimR - 0.006), 0); const s = rod(steel, 0.0017, S); setRod(s, A, B); s.castShadow = false; s.userData.A = A; s.userData.B = B; const nip = mk(new THREE.CylinderGeometry(0.0032, 0.0032, 0.012, 8), brass, S); nip.position.copy(B.clone().multiplyScalar(0.985)); nip.quaternion.copy(qFromTo(V(0, 1, 0), B)); nip.castShadow = false; s.userData.nip = nip; spokes.push(s); }
  W.userData.spokes = spokes; W.userData.rimR = rimR; W.userData.rim = rimG;
  const tire = mk(new THREE.TorusGeometry(R - (o.tireT || 0.02), o.tireT || 0.02, 14, 96), o.tireM || solidRubber, S); W.userData.tire = tire;
  return W; }

// ================================================================ STUFE 1/2: LAUFMASCHINE
const DR = grp(PIV); const DRW = 0.40;
const BEAM = grp(DR); { mk(RB(1.38, 0.085, 0.07, 0.012), woodM, BEAM); for (const x of [-0.6, 0.6]) for (const z of [-0.0352, 0.0352]) mk(new THREE.BoxGeometry(0.06, 0.088, 0.003), ironM, BEAM, x, 0, z).castShadow = false; }
glowify(BEAM);
const BEAM_Y = 0.9;
const RW1 = woodWheel(DRW); RW1.position.set(-0.6, DRW, 0); DR.add(RW1);
const FW1 = woodWheel(DRW); FW1.position.set(0.62, DRW, 0); glowify(FW1);
// Hinterrad-Laschen (Eisen) + Nägel
const RPL = []; for (const z of [-0.07, 0.07]) { const p = grp(DR); const strap = mk(RB(0.045, BEAM_Y - DRW + 0.05, 0.008, 0.003), ironM, p, 0, (BEAM_Y - DRW) / 2, 0); p.position.set(-0.6, DRW, z); p.userData.z = z; RPL.push(p); }
// Laschen oben an den Balken genagelt: Laschen-Oberteil seitlich am Balken (Balken z ±0.035, Lasche wird zur Balkenseite gekröpft)
RPL.forEach(p => { const z = p.userData.z; const top = mk(RB(0.06, 0.09, 0.008, 0.003), ironM, p, 0, BEAM_Y - DRW, -Math.sign(z) * 0.03); const kink = mk(new THREE.BoxGeometry(0.045, 0.01, 0.035), ironM, p, 0, BEAM_Y - DRW - 0.05, -Math.sign(z) * 0.016); });
const NAILS1 = []; for (const [x, y] of [[-0.615, BEAM_Y + 0.02], [-0.585, BEAM_Y - 0.02]]) { const n = makeNail(0.05, 0.007); DR.add(n); n.userData.home = V(x, y, 0.047); n.rotation.x = Math.PI / 2; NAILS1.push(n); }
const AXLE1 = grp(DR); { const a = mk(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 10), ironM, AXLE1); a.rotation.x = Math.PI / 2; for (const z of [-0.09, 0.09]) { const w = mk(new THREE.CylinderGeometry(0.016, 0.016, 0.004, 16), ironM, AXLE1, 0, 0, z); w.rotation.x = Math.PI / 2; } } AXLE1.position.set(-0.6, DRW, 0);
// Vordergabel (Holz mit Eisenbeschlägen), dreht um Lenkachse x=0.62
const STEER = grp(DR, 0.62, 0, 0); const FORK1 = grp(STEER);
{ const crown = mk(RB(0.07, 0.04, 0.19, 0.01), woodDark, FORK1, 0, BEAM_Y - 0.072, 0); for (const z of [-0.075, 0.075]) { const leg = mk(RB(0.045, BEAM_Y - DRW - 0.06, 0.025, 0.008), woodDark, FORK1, 0, (BEAM_Y + DRW) / 2 - 0.05, z); mk(new THREE.BoxGeometry(0.05, 0.06, 0.028), ironM, FORK1, 0, DRW + 0.02, z); } }
glowify(FORK1);
const FW_AX = grp(STEER); FW_AX.position.set(0, DRW, 0);
const BOLT = grp(STEER); { mk(new THREE.CylinderGeometry(0.011, 0.011, 0.26, 12), ironM, BOLT, 0, -0.13, 0); mk(new THREE.CylinderGeometry(0.022, 0.02, 0.014, 6), ironM, BOLT, 0, 0, 0); } glowify(BOLT);
const WASH1 = mk(new THREE.CylinderGeometry(0.022, 0.022, 0.004, 20), ironM, STEER); const NUT1 = makeNut(0.02, ironM); STEER.add(NUT1);
const BAR1 = grp(STEER); { mk(new THREE.CylinderGeometry(0.014, 0.016, 0.22, 12), woodDarkC, BAR1, 0, 0.11, 0); const cross = mk(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 12), woodDarkC, BAR1, 0, 0.22, 0); cross.rotation.x = Math.PI / 2; for (const z of [-0.19, 0.19]) { const gp = mk(new THREE.CylinderGeometry(0.017, 0.015, 0.09, 14), woodMC, BAR1, 0, 0.22, z); gp.rotation.x = Math.PI / 2; } } BAR1.position.set(0, BEAM_Y + 0.045, 0); glowify(BAR1);
const SAD1 = grp(DR); { const cush = mk(new THREE.SphereGeometry(0.1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), leatherM, SAD1, 0, 0, 0); cush.scale.set(1.5, 0.45, 0.95); mk(RB(0.3, 0.012, 0.16, 0.004), woodDark, SAD1, 0, -0.004, 0); SAD1.userData.nails = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const nl = mk(new THREE.SphereGeometry(0.008, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), brass, SAD1, Math.cos(a) * 0.14, 0.004, Math.sin(a) * 0.09); nl.castShadow = false; SAD1.userData.nails.push(nl); } } SAD1.position.set(-0.1, BEAM_Y + 0.045, 0);
const SAD1_HAT = V(-0.1, BEAM_Y + 0.095, 0);
// Kurbeln + Pedale (Stufe 2) an der Vorderachse
const CR1 = []; for (const s of [1, -1]) { const C = grp(FW_AX); C.position.z = s * 0.1; const arm = grp(C); mk(RB(0.03, 0.15, 0.014, 0.005), ironM, arm, 0, -0.06, 0); const boss = mk(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 16), ironM, arm, 0, 0, 0); boss.rotation.x = Math.PI / 2; const wedge = mk(new THREE.BoxGeometry(0.01, 0.03, 0.01), steel, arm, 0.0, 0.03, s * 0.0); const nut = makeNut(0.012, ironM); arm.add(nut); nut.rotation.x = Math.PI / 2; nut.position.z = s * 0.014;
  const ped = grp(arm, 0, -0.13, s * 0.02); const bolt = mk(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 10), ironM, ped, 0, 0, s * 0.05); bolt.rotation.x = Math.PI / 2; const roll = mk(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 16), woodMC, ped, 0, 0, s * 0.055); roll.rotation.x = Math.PI / 2; const pin = mk(new THREE.TorusGeometry(0.007, 0.0018, 6, 12, 4.5), steel, ped, 0, 0, s * 0.108);
  glowify(arm); C.userData = { arm, wedge, nut, ped, bolt, roll, pin, s }; CR1.push(C); }
FW_AX.add(FW1); FW1.position.set(0, 0, 0);

// ================================================================ STUFE 3: HOCHRAD
const HR = grp(PIV); const HRR = 0.635; const HRF = V(0.3, HRR, 0);
const HFW = spokeWheel(HRR, 40, { hubL: 0.12, flange: 0.05, tireT: 0.018, tireM: solidRubber, rimM: blackPaint, hubM: chrome }); HFW.position.copy(HRF); HR.add(HFW);
const HRW = spokeWheel(0.2, 16, { hubL: 0.06, flange: 0.02, tireT: 0.014, tireM: solidRubber, rimM: blackPaint }); HRW.position.set(-0.78, 0.2, 0); HR.add(HRW);
const HHEAD = V(0.27, 1.34, 0);
const BB_CURVE = new THREE.CatmullRomCurve3([V(0.26, 1.36, 0), V(0.05, 1.33, 0), V(-0.3, 1.18, 0), V(-0.58, 0.85, 0), V(-0.73, 0.45, 0), V(-0.78, 0.26, 0)]);
const BBG = new THREE.TubeGeometry(BB_CURVE, 80, 0.022, 14); const HBACK = mk(BBG, blackPaint, HR); const BB_IDX = BBG.index.count; glowify(HBACK);
const HFORK = grp(HR); for (const z of [-0.07, 0.07]) { const l = rod(blackPaint, 0.013, HFORK); setRod(l, V(0.29, 1.32, z * 0.6), V(0.3, HRR, z)); } { const hd = mk(new THREE.CylinderGeometry(0.026, 0.026, 0.12, 16), brass, HFORK, 0.28, 1.36, 0); }
const HRSTAY = grp(HR); for (const z of [-0.035, 0.035]) { const l = rod(blackPaint, 0.008, HRSTAY); setRod(l, V(-0.77, 0.3, 0), V(-0.78, 0.2, z)); }
const HBAR = grp(HR, 0.3, 1.44, 0); { const b = mk(new THREE.CylinderGeometry(0.011, 0.011, 0.6, 12), blackPaint, HBAR); b.rotation.x = Math.PI / 2; for (const z of [-0.3, 0.3]) { const gp = mk(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 14), woodMC, HBAR, -0.02, 0, z); gp.rotation.x = Math.PI / 2; } mk(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 10), blackPaint, HBAR, -0.01, -0.05, 0); }
const HSAD = grp(HR, 0.08, 1.41, 0); { const sp = mk(RB(0.08, 0.012, 0.03, 0.004), steel, HSAD, 0, -0.02, 0); for (const x of [-0.05, 0.05]) { const coil = mk(new THREE.TorusGeometry(0.012, 0.003, 6, 16), steel, HSAD, x - 0.02, -0.01, 0); } const cush = mk(new THREE.SphereGeometry(0.09, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), leatherM, HSAD, -0.01, 0.0, 0); cush.scale.set(1.5, 0.4, 0.8); }
const HSAD_HAT = V(0.07, 1.455, 0);
const HSTEP = mk(RB(0.05, 0.008, 0.04, 0.003), ironM, HR, -0.62, 0.78, 0.03);
const HCR = []; for (const s of [1, -1]) { const C = grp(HR); C.position.set(HRF.x, HRF.y, s * 0.1); const arm = grp(C); mk(RB(0.026, 0.15, 0.012, 0.005), steel, arm, 0, -0.065, 0); const ped = grp(arm, 0, -0.13, s * 0.03); const r = mk(RB(0.04, 0.025, 0.08, 0.006), rubberM, ped, 0, 0, s * 0.03); C.userData = { arm, s }; HCR.push(C); }
const STONE = mk(new THREE.DodecahedronGeometry(0.06, 1), procMat({ base: '#8b8781', spots: 6000, spotSize: 1.5, strength: 2.5, rough: 0.9, seed: 41 }), scene); STONE.scale.set(1.2, 0.7, 1); STONE.visible = false; glowify(STONE);

// ================================================================ STUFE 4/5: SICHERHEITSFAHRRAD
const SB = grp(PIV); const SR = 0.35;
const P_RH = V(-0.52, SR, 0), P_BB = V(0, 0.29, 0), P_ST = V(-0.12, 0.86, 0), P_HT = V(0.42, 0.88, 0), P_HB = V(0.46, 0.72, 0), P_FH = V(0.56, SR, 0);
const TUBES = []; const addTube = (a, b, r, z = 0, del = 0) => { const o = rod(redPaint, r, SB); const A = a.clone().add(V(0, 0, z)), B = b.clone().add(V(0, 0, z)); setRod(o, A, B); o.userData.home = { p: o.position.clone(), q: o.quaternion.clone() }; o.userData.del = del; TUBES.push(o); return o; };
addTube(P_ST, P_HT, 0.016); addTube(P_HB, P_BB, 0.018); addTube(P_BB, P_ST.clone().add(V(-0.01, 0.05, 0)), 0.016); addTube(P_HB, P_HT, 0.02); addTube(P_BB, P_RH, 0.009, 0.045); addTube(P_BB, P_RH, 0.009, -0.045); addTube(P_ST, P_RH, 0.008, 0.04); addTube(P_ST, P_RH, 0.008, -0.04);
const LUGS = []; for (const [p, r] of [[P_ST, 0.022], [P_HT, 0.025], [P_HB, 0.025], [P_BB, 0.03]]) { const l = mk(new THREE.SphereGeometry(r, 16, 12), chrome, SB, p.x, p.y, p.z); l.scale.set(1.2, 1.2, 1.0); l.userData.home = l.position.clone(); LUGS.push(l); }
const BBSHELL = mk(new THREE.CylinderGeometry(0.026, 0.026, 0.075, 20), redPaint, SB, P_BB.x, P_BB.y, 0); BBSHELL.rotation.x = Math.PI / 2;
const BALLS = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const b = mk(new THREE.SphereGeometry(0.0045, 10, 8), chrome, SB, P_BB.x + Math.cos(a) * 0.017, P_BB.y + Math.sin(a) * 0.017, 0.04); b.userData.home = b.position.clone(); b.castShadow = false; BALLS.push(b); }
const SFORK = grp(SB); for (const z of [-0.045, 0.045]) { const l = rod(redPaint, 0.011, SFORK); setRod(l, P_HB.clone().add(V(0, 0, z * 0.5)), P_FH.clone().add(V(0, 0, z))); } { const cr = mk(RB(0.04, 0.025, 0.1, 0.006), redPaint, SFORK, P_HB.x, P_HB.y - 0.01, 0); }
const SRW = spokeWheel(SR, 32, { hubL: 0.11, flange: 0.03, tireT: 0.016, tireM: solidRubber, rimM: chrome }); SRW.position.copy(P_RH); SB.add(SRW);
const SFW = spokeWheel(SR, 32, { hubL: 0.09, flange: 0.03, tireT: 0.016, tireM: solidRubber, rimM: chrome }); SFW.position.copy(P_FH); SB.add(SFW);
const AXNUTS = []; for (const [w, p] of [[SRW, P_RH], [SFW, P_FH]]) for (const z of [-0.065, 0.065]) { const n = makeNut(0.009, chrome); n.rotation.x = Math.PI / 2; n.position.set(p.x, p.y, z); SB.add(n); AXNUTS.push(n); }
// Antrieb: Kettenblatt 44 Z (r 0.1), Ritzel 18 Z (r 0.041), Kette
const ZC = 0.062;
function gearGeo(r, n, th = 0.004, hole = 0) { const sh = new THREE.Shape(); for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 0.35) / n * Math.PI * 2, a2 = (i + 0.65) / n * Math.PI * 2; const ro = r + 0.007, ri = r - 0.002; if (i === 0) sh.moveTo(Math.cos(a0) * ri, Math.sin(a0) * ri); sh.lineTo(Math.cos(a1) * ro, Math.sin(a1) * ro); sh.lineTo(Math.cos(a2) * ro, Math.sin(a2) * ro); sh.lineTo(Math.cos((i + 1) / n * Math.PI * 2) * ri, Math.sin((i + 1) / n * Math.PI * 2) * ri); }
  if (hole) { const hp = new THREE.Path(); hp.absarc(0, 0, hole, 0, Math.PI * 2, true); sh.holes.push(hp); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0008, bevelSegments: 1, curveSegments: 4 }); g.translate(0, 0, -th / 2); return g; }
const CRING = grp(SB, P_BB.x, P_BB.y, ZC); { mk(gearGeo(0.1, 44, 0.004, 0.072), brass, CRING); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const sp = mk(RB(0.075, 0.016, 0.005, 0.003), steel, CRING, Math.cos(a) * 0.04, Math.sin(a) * 0.04, -0.002); sp.rotation.z = a; } } glowify(CRING);
const CR_BOLTS = []; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.0; const s = makeScrew(0.008, 0.006, chrome); s.rotation.x = Math.PI / 2; CRING.add(s); s.userData.home = V(Math.cos(a) * 0.074, Math.sin(a) * 0.074, 0.004); CR_BOLTS.push(s); }
const SPROCK = grp(SB, P_RH.x, P_RH.y, ZC); mk(gearGeo(0.041, 18, 0.004, 0.012), steel, SPROCK); glowify(SPROCK);
const CRANK4 = []; for (const s of [1, -1]) { const C = grp(SB, P_BB.x, P_BB.y, s * (ZC + 0.012)); const arm = grp(C); mk(RB(0.024, 0.17, 0.012, 0.006), chrome, arm, 0, -0.075, 0); const ped = grp(arm, 0, -0.165, s * 0.035); mk(RB(0.09, 0.02, 0.06, 0.006), rubberM, ped, 0, 0, s * 0.012); mk(RB(0.1, 0.006, 0.07, 0.002), steel, ped, 0, -0.01, s * 0.012); C.userData = { arm, s }; CRANK4.push(C); }
const BBAXLE = mk(new THREE.CylinderGeometry(0.008, 0.008, 0.146, 12), steel, SB, P_BB.x, P_BB.y, 0); BBAXLE.rotation.x = Math.PI / 2;
// Kette
const C1 = V(P_BB.x, P_BB.y, 0), C2 = V(P_RH.x, P_RH.y, 0), r1 = 0.1, r2 = 0.041;
const CH_PTS = (() => { const d = C2.clone().sub(C1); const D = d.length(), ph = Math.atan2(d.y, d.x), al = Math.acos((r1 - r2) / D); const P = []; const N = 120;
  for (let i = 0; i <= N; i++) { const a = ph + al + i / N * (2 * Math.PI - 2 * al); P.push(V(C1.x + Math.cos(a) * r1, C1.y + Math.sin(a) * r1, 0)); }
  const a1 = ph - al; for (let i = 0; i <= N / 2; i++) { const a = a1 + i / (N / 2) * 2 * al; P.push(V(C2.x + Math.cos(a) * r2, C2.y + Math.sin(a) * r2, 0)); } P.push(P[0].clone()); return P; })();
const CH_LEN = [0]; for (let i = 1; i < CH_PTS.length; i++) CH_LEN.push(CH_LEN[i - 1] + CH_PTS[i].distanceTo(CH_PTS[i - 1])); const CH_TOT = CH_LEN[CH_LEN.length - 1];
function chainAt(s) { s = ((s % CH_TOT) + CH_TOT) % CH_TOT; let lo = 0, hi = CH_LEN.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (CH_LEN[m] > s) hi = m; else lo = m; } const u = (s - CH_LEN[lo]) / Math.max(1e-6, CH_LEN[hi] - CH_LEN[lo]); const p = CH_PTS[lo].clone().lerp(CH_PTS[hi], u); const tg = CH_PTS[hi].clone().sub(CH_PTS[lo]).normalize(); return { p, tg }; }
const PITCH = 0.0127; const NLINK = Math.round(CH_TOT / PITCH); const LPITCH = CH_TOT / NLINK;
const linkGeo = (() => { const g = new THREE.BoxGeometry(LPITCH * 1.05, 0.007, 0.0016); const a = g.clone().translate(0, 0, 0.0035), b = g.clone().translate(0, 0, -0.0035); const r = new THREE.CylinderGeometry(0.0035, 0.0035, 0.006, 10).rotateX(Math.PI / 2).translate(-LPITCH / 2, 0, 0); const pin = new THREE.CylinderGeometry(0.0016, 0.0016, 0.0095, 6).rotateX(Math.PI / 2).translate(-LPITCH / 2, 0, 0);
  const geos = [a, b, r, pin]; let pos = [], nor = [], idx = [], off = 0; geos.forEach(G => { const ng = G.toNonIndexed(); pos.push(...ng.attributes.position.array); nor.push(...ng.attributes.normal.array); }); const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return out; })();
const chainM = phys({ color: '#6d737a', metalness: 1, roughness: 0.38 });
const CHAIN = new THREE.InstancedMesh(linkGeo, chainM, NLINK); CHAIN.castShadow = false; SB.add(CHAIN); CHAIN.position.z = ZC; CHAIN.frustumCulled = false; CHAIN.material = CHAIN.material.clone(); const CHAIN_G = { userData: { glowM: [CHAIN.material] } };
const CHAINTOOL = grp(); { mk(RB(0.05, 0.03, 0.03, 0.006), blackM, CHAINTOOL); const sc = mk(new THREE.CylinderGeometry(0.004, 0.004, 0.06, 8), chrome, CHAINTOOL, 0, 0.04, 0); mk(new THREE.CylinderGeometry(0.02, 0.02, 0.006, 16), chrome, CHAINTOOL, 0, 0.07, 0); } CHAINTOOL.visible = false;
function setChain(sOff, nVis, gap) { const m4 = new THREE.Matrix4(); const q = new THREE.Quaternion(); for (let i = 0; i < NLINK; i++) { const { p, tg } = chainAt(sOff + i * LPITCH); q.setFromUnitVectors(V(1, 0, 0), tg); const vis = i < nVis; let pp = p; if (!vis && gap) { pp = p.clone().add(V(0, 0, 0)); } m4.compose(pp, q, vis ? V(1, 1, 1) : V(0.0001, 0.0001, 0.0001)); CHAIN.setMatrixAt(i, m4); } CHAIN.instanceMatrix.needsUpdate = true; }
// Sattel, Sattelstütze, Lenker, Schutz-Zubehör
const SPOST = grp(SB, P_ST.x - 0.01, P_ST.y, 0); { const sp = rod(chrome, 0.011, SPOST); setRod(sp, V(0, -0.08, 0), V(-0.03, 0.12, 0)); const sad = grp(SPOST, -0.04, 0.135, 0); const cush = mk(new THREE.SphereGeometry(0.09, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), leatherM, sad); cush.scale.set(1.45, 0.42, 0.85); for (const z of [-0.03, 0.03]) { const sp2 = mk(new THREE.TorusGeometry(0.012, 0.003, 6, 14), steel, sad, 0.05, -0.012, z); sp2.rotation.y = Math.PI / 2; } SPOST.userData.sad = sad; }
const SCLAMP = makeScrew(0.03, 0.006, chrome); SB.add(SCLAMP); SCLAMP.rotation.z = Math.PI / 2;
const SSAD_HAT = () => W2(SPOST.userData.sad, 0, 0.04, 0);
const SBAR = grp(SB, P_HT.x, P_HT.y, 0); { const st = rod(chrome, 0.011, SBAR); setRod(st, V(0, -0.02, 0), V(-0.02, 0.13, 0)); const b = mk(new THREE.CylinderGeometry(0.011, 0.011, 0.52, 12), chrome, SBAR, -0.03, 0.13, 0); b.rotation.x = Math.PI / 2; for (const z of [-0.24, 0.24]) { const gp = mk(new THREE.CylinderGeometry(0.017, 0.017, 0.1, 14), woodDarkC, SBAR, -0.06, 0.13, z); gp.rotation.x = Math.PI / 2; gp.rotation.z = 0.3; } }
// Bremse, Klingel, Lampe (Stufe 5)
const BLEVER = grp(SBAR, -0.03, 0.13, 0.2); { mk(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 14), chrome, BLEVER).rotation.x = Math.PI / 2; const lv = mk(RB(0.012, 0.1, 0.008, 0.003), chrome, BLEVER, 0.03, -0.05, 0); lv.rotation.z = 0.5; } glowify(BLEVER);
const BCABLE = mk(new THREE.BufferGeometry(), blackM, SB); BCABLE.castShadow = false;
const BCAB_CURVE = new THREE.CatmullRomCurve3([V(P_HT.x - 0.02, P_HT.y + 0.12, 0.18), V(P_HT.x + 0.06, P_HT.y + 0.05, 0.1), V(P_HT.x + 0.05, P_HB.y - 0.05, 0.03), V(P_FH.x - 0.02, P_FH.y + SR - 0.02, 0.0)]);
const BCAB_G = new THREE.TubeGeometry(BCAB_CURVE, 60, 0.0028, 6); BCABLE.geometry = BCAB_G; const BCAB_IDX = BCAB_G.index.count;
const BCAL = grp(SB, P_FH.x - 0.02, P_FH.y + SR - 0.005, 0); { mk(RB(0.04, 0.02, 0.12, 0.004), chrome, BCAL); for (const z of [-0.035, 0.035]) mk(RB(0.04, 0.012, 0.01, 0.003), rubberM, BCAL, 0, -0.018, z); }
const BELL = grp(SBAR, -0.03, 0.145, -0.15); const BELLTOP = grp(BELL); { mk(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 14), chrome, BELL, 0, -0.012, 0); const dome = mk(new THREE.SphereGeometry(0.032, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), chrome, BELLTOP, 0, 0.0, 0); dome.scale.y = 0.6; const lev = mk(RB(0.03, 0.006, 0.01, 0.002), brass, BELL, 0.035, 0.0, 0); } glowify(BELL);
const LAMP = grp(SB, P_HT.x + 0.06, P_HB.y + 0.02, 0); { const body = mk(new THREE.CylinderGeometry(0.04, 0.032, 0.07, 24), brass, LAMP); body.rotation.z = Math.PI / 2; const glass = mk(new THREE.CircleGeometry(0.036, 24), new THREE.MeshPhysicalMaterial({ color: '#fff8e0', emissive: '#fff3c0', emissiveIntensity: 0, roughness: 0.05 }), LAMP, 0.0352, 0, 0); glass.rotation.y = Math.PI / 2; LAMP.userData.glass = glass; mk(RB(0.02, 0.05, 0.012, 0.004), brass, LAMP, -0.02, -0.035, 0); } glowify(LAMP);
const lampL = new THREE.SpotLight('#fff1c8', 0, 8, 0.45, 0.6, 1.5); scene.add(lampL, lampL.target);
// Luftreifen-Teile (Stufe 5)
function circleCurve(R) { const pts = []; for (let i = 0; i <= 96; i++) { const a = Math.PI / 2 - i / 96 * Math.PI * 2; pts.push(V(Math.cos(a) * R, Math.sin(a) * R, 0)); } return new THREE.CatmullRomCurve3(pts, true); }
const AIR = [SRW, SFW].map((W, k) => { const S = W.userData.spin; const rr = W.userData.rimR; const o = {};
  const bandG = new THREE.TubeGeometry(circleCurve(rr + 0.004), 96, 0.006, 6, true); o.band = mk(bandG, mustard, S); o.band.scale.z = 2.2; o.bandN = bandG.index.count;
  const tubeG = new THREE.TubeGeometry(circleCurve(rr + 0.018), 96, 0.014, 10, true); o.tube = mk(tubeG, tubeM, S); o.tubeN = tubeG.index.count;
  const tireG = new THREE.TubeGeometry(circleCurve(rr + 0.024), 120, 0.027, 16, true); o.tire = mk(tireG, tireM, S); o.tireN = tireG.index.count; o.tire.scale.z = 1.0;
  o.valve = grp(S, 0, 0, 0); o.valve.userData.k = k; { o.vin = grp(o.valve, 0, -rr + 0.01, 0); mk(new THREE.CylinderGeometry(0.0035, 0.0035, 0.05, 10), brass, o.vin, 0, 0.0, 0); o.vcap = mk(new THREE.CylinderGeometry(0.005, 0.005, 0.012, 10), blackM, o.vin, 0, -0.03, 0); o.vnut = makeNut(0.006, brass); o.vin.add(o.vnut); o.vnut.position.y = 0.0; } glowify(o.valve);
  return o; });

// ================================================================ BODEN-OBJEKTE: Fußabdrücke, Kopfsteinpflaster, Stein (Stufe 5)
const printTex = ctex(canv(128, 256, (g, w, h) => { g.fillStyle = 'rgba(60,40,25,0.85)'; g.beginPath(); g.ellipse(64, 80, 38, 62, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(64, 200, 30, 42, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; for (let y = 30; y < 240; y += 16) { g.fillRect(20, y, 90, 5); } }));
const PRINTS = []; for (let i = 0; i < 14; i++) { const p = mk(new THREE.PlaneGeometry(0.12, 0.26), new THREE.MeshBasicMaterial({ map: printTex, transparent: true, depthWrite: false, opacity: 0.8 }), scene); p.rotation.x = -Math.PI / 2; p.rotation.z = -Math.PI / 2; p.castShadow = p.receiveShadow = false; p.visible = false; PRINTS.push(p); }
const DUST = []; for (let i = 0; i < 24; i++) { const d = mk(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: '#d9c7a6', transparent: true, opacity: 0.5, depthWrite: false }), scene); d.visible = false; d.castShadow = false; DUST.push(d); }
const cobbleCanvas = (() => { const S = 512; let sd = 5; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  const hc = canv(S, S, g => { g.fillStyle = '#101010'; g.fillRect(0, 0, S, S); }); const hg = hc.getContext('2d');
  const cc = canv(S, S, g => { g.fillStyle = '#2f2a25'; g.fillRect(0, 0, S, S); for (let k = 0; k < 6000; k++) { g.fillStyle = `rgba(${r() > 0.5 ? 90 : 20},${r() > 0.5 ? 80 : 18},60,0.25)`; g.fillRect(r() * S, r() * S, 2, 2); }
    const rows = 11, rh = S / rows; for (let j = 0; j < rows; j++) { let x = -r() * 20; while (x < S + 10) { const w = 34 + r() * 22; const cx = x + w / 2, cy = j * rh + rh / 2 + (r() - 0.5) * 4; const ww = w - 5 - r() * 3, hh = rh - 5 - r() * 3; const tone = 92 + r() * 70; const warm = r() * 18;
      for (const [G, isH] of [[g, false], [hg, true]]) { G.save(); G.translate(cx, cy); G.rotate((r() - 0.5) * 0.12); G.beginPath(); G.roundRect(-ww / 2, -hh / 2, ww, hh, 9 + r() * 5);
        if (isH) { const gr = G.createRadialGradient(0, -2, 2, 0, 0, Math.max(ww, hh) * 0.62); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.65, '#d0d0d0'); gr.addColorStop(1, '#303030'); G.fillStyle = gr; G.fill(); }
        else { const gr = G.createLinearGradient(-ww / 2, -hh / 2, ww / 2, hh / 2); gr.addColorStop(0, `rgb(${tone + warm + 14},${tone + 8},${tone - 2})`); gr.addColorStop(1, `rgb(${tone + warm - 16},${tone - 20},${tone - 30})`); G.fillStyle = gr; G.fill(); for (let q = 0; q < 30; q++) { G.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 240 : 0},${r() > 0.5 ? 220 : 0},0.07)`; G.fillRect(-ww / 2 + r() * ww, -hh / 2 + r() * hh, 2 + r() * 3, 2 + r() * 3); } }
        G.restore(); }
      x += w; } } }); return { cc, hc }; })();
const cobbleMat = (rep) => phys({ map: ctex(cobbleCanvas.cc, rep), normalMap: (() => { const t = heightToNormal(cobbleCanvas.hc, 5); t.repeat.set(...rep); return t; })(), normalScale: new THREE.Vector2(1.4, 1.4), roughness: 0.78, color: '#ffffff' });
const COBP = mk(new THREE.PlaneGeometry(7, 1.2), cobbleMat([7 * 1.3, 1.2 * 1.3]), scene); COBP.rotation.x = -Math.PI / 2; COBP.visible = false; COBP.castShadow = false;
const COBX0 = 0; // gesetzt in Stufe 4
const BUMP = mk(new THREE.DodecahedronGeometry(0.05, 1), procMat({ base: '#7f7a73', spots: 6000, spotSize: 1.5, strength: 2.5, rough: 0.9, seed: 44 }), scene); BUMP.scale.set(1.3, 0.6, 1.1); BUMP.visible = false;
const LOOSE = makeScrew(0.02, 0.007, chrome); scene.add(LOOSE); LOOSE.visible = false;

// ================================================================ PAYOFF: Altstadtgasse
const HXv = { x: 0 }; const STREET = grp(); STREET.visible = false;
const plaster = await PH(['painted_plaster_wall', 'plaster'], [2, 2], 'plaster');
const facadeCols = ['#efe3c8', '#e8c9a6', '#d9e1d0', '#f1d9c9', '#e9e2cf', '#dcd2ea'];
const timberM = procMat({ base: '#4a2e1c', spots: 5000, spotSize: 1.2, strength: 1.6, rough: 0.8, seed: 51, extra: (g, w, h) => { for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(20,10,0,${0.05 + 0.08 * Math.abs(Math.sin(y * 0.13))})`; g.fillRect(0, y, w, 1); } } });
const roofM = procMat({ base: '#8f3b28', spots: 6000, spotSize: 1.4, strength: 2.4, rough: 0.85, rep: [4, 4], seed: 53, extra: (g, w, h, hg) => { for (let y = 0; y < h; y += 32) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(0, y, w, 4); hg.fillStyle = '#000'; hg.fillRect(0, y, w, 4); } } });
const glassM = phys({ color: '#20323e', roughness: 0.05, metalness: 0.3, clearcoat: 1 });
const winFrameM = procMat({ base: '#efebe2', spots: 6000, spotSize: 1, light: 'rgba(255,255,255,0.05)', dark: 'rgba(80,70,50,0.08)', strength: 1.0, rough: 0.5, seed: 71 });
const flowerM = ['#e8343e', '#f5a623', '#e75fa8'].map(c => phys({ color: c, roughness: 0.6 })); const leafM = phys({ color: '#3d7a33', roughness: 0.7 });
function house(x0, w, side, col, floors = 3, parent = STREET) { const H = grp(parent); const z = side * 4.0; const dep = 4; const h = floors * 3.0 + 0.6;
  const mat = phys({ color: col, roughness: 0.95 }); if (plaster) { mat.map = plaster.map; mat.normalMap = plaster.normalMap; mat.roughnessMap = plaster.roughnessMap; }
  const body = mk(new THREE.BoxGeometry(w, h, dep), mat, H, x0 + w / 2, h / 2, z + side * dep / 2);
  const fz = z - side * 0.02; // Fassade
  // Fachwerk: Rahmen + Streben auf oberen Etagen
  const beam = (ax, ay, bx, by, t = 0.16) => { const o = rod(timberM, t / 2, H); setRod(o, V(ax, ay, fz), V(bx, by, fz)); o.scale.x = o.scale.z = t / 2; };
  for (let f = 1; f < floors; f++) { const y0 = f * 3.0 + 0.3; beam(x0, y0, x0 + w, y0); for (let k = 0; k <= Math.round(w / 1.6); k++) { const xx = x0 + k * w / Math.round(w / 1.6); beam(xx, y0, xx, y0 + 3.0); } beam(x0 + 0.1, y0 + 0.1, x0 + w * 0.35, y0 + 2.9, 0.12); beam(x0 + w - 0.1, y0 + 0.1, x0 + w * 0.65, y0 + 2.9, 0.12); }
  beam(x0, h - 0.1, x0 + w, h - 0.1);
  // Fenster
  for (let f = 0; f < floors; f++) { const nW = Math.max(1, Math.floor(w / 1.8)); for (let k = 0; k < nW; k++) { if (f === 0 && k === 0) continue; const wx = x0 + (k + 0.5) * w / nW, wy = f * 3.0 + 1.6 + (f ? 0.3 : 0); for (const [dx, dy, ww, hh] of [[0, 0.64, 0.95, 0.08], [0, -0.64, 0.95, 0.08], [-0.44, 0, 0.08, 1.35], [0.44, 0, 0.08, 1.35]]) mk(new THREE.BoxGeometry(ww, hh, 0.1), winFrameM, H, wx + dx, wy + dy, fz - side * 0.03); const gl = mk(new THREE.PlaneGeometry(0.82, 1.22), glassM, H, wx, wy, fz); gl.rotation.y = side > 0 ? Math.PI : 0; gl.castShadow = false; for (const [dx, dy, ww, hh] of [[0, 0, 0.04, 1.22], [0, 0.15, 0.82, 0.04]]) mk(new THREE.BoxGeometry(ww, hh, 0.04), winFrameM, H, wx + dx, wy + dy, fz - side * 0.01);
      if (f > 0) { const bx = mk(RB(0.95, 0.18, 0.22, 0.02), timberM, H, wx, wy - 0.78, fz - side * 0.13); for (let q = 0; q < 7; q++) { const fl = mk(new THREE.SphereGeometry(0.06, 8, 6), (q % 2 ? leafM : flowerM[q % 3]), H, wx - 0.4 + q * 0.13, wy - 0.62 + (q % 2) * 0.03, fz - side * (0.13 + (q % 3) * 0.04)); fl.castShadow = false; } } } }
  // Tür
  mk(RB(1.0, 2.2, 0.1, 0.02), timberM, H, x0 + 0.8, 1.1, fz - side * 0.03); mk(new THREE.SphereGeometry(0.03, 10, 8), brass, H, x0 + 1.15, 1.1, fz - side * 0.1);
  // Dach
  const roof = mk(new THREE.BoxGeometry(w + 0.2, 0.2, dep * 0.75), roofM, H, x0 + w / 2, h + 1.0, z + side * dep * 0.35); roof.rotation.x = side * 0.75;
  return H; }
const streetMat = cobbleMat([60 * 1.3, 8 * 1.3]);
const STREET_FLOOR = mk(new THREE.PlaneGeometry(60, 8), streetMat, STREET, 20, 0, 0); STREET_FLOOR.rotation.x = -Math.PI / 2; STREET_FLOOR.castShadow = false;
const curbM = procMat({ base: '#9a958d', spots: 6000, spotSize: 1.2, strength: 1.5, rough: 0.9, rep: [20, 1], seed: 61 });
for (const s of [-1, 1]) { const c = mk(new THREE.BoxGeometry(60, 0.14, 0.25), curbM, STREET, 20, 0.07, s * 2.6); const sw = mk(new THREE.BoxGeometry(60, 0.12, 1.3), procMat({ base: '#b4aca0', spots: 6000, spotSize: 1, strength: 1.2, rough: 0.9, rep: [40, 1], seed: 63, extra: (g, w, h) => { for (let x = 0; x < w; x += 24) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, 0, 2, h); } } }), STREET, 20, 0.06, s * 3.35); }
{ let x = -10; let k = 0; for (const s of [-1, 1]) { x = -10 + (s > 0 ? 1.7 : 0); k = s > 0 ? 3 : 0; while (x < 50) { const w = 4.5 + ((k * 37) % 5) * 0.6; house(x, w, s, facadeCols[k % facadeCols.length], 3 + (k % 2)); x += w; k++; } } }
// Querhäuser: Straße endet vorne und hinten an Fassaden (kein Blick ins Leere)
{ const endF = grp(STREET, 36, 0, 0); endF.rotation.y = Math.PI / 2; let z = -12, k = 1; while (z < 12) { const w = 4.6 + (k % 3) * 0.5; house(z, w, 1, facadeCols[(k + 2) % facadeCols.length], 4, endF); z += w; k++; } }
{ const endB = grp(STREET, -12, 0, 0); endB.rotation.y = -Math.PI / 2; let z = -12, k = 2; while (z < 12) { const w = 4.6 + (k % 3) * 0.5; house(z, w, 1, facadeCols[(k + 1) % facadeCols.length], 3, endB); z += w; k++; } }
// Bäckerei (links, Markise) bei x≈8
const awnTex = ctex(canv(256, 64, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#f2efe6' : '#c8343a'; g.fillRect(x, 0, 32, h); } }), [3, 1]);
const AWN = mk(new THREE.PlaneGeometry(4.2, 1.4), phys({ map: awnTex, roughness: 0.8, side: THREE.DoubleSide }), STREET, 9.5, 2.8, 3.35); AWN.rotation.x = -Math.PI / 2 + 0.45; AWN.rotation.y = 0;
const SIGN = mk(new THREE.PlaneGeometry(2.2, 0.5), phys({ map: ctex(canv(512, 116, (g, w, h) => { g.fillStyle = '#2c1d12'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2d28a'; g.font = '700 70px DejaVu Serif'; g.textAlign = 'center'; g.fillText('BÄCKEREI', w / 2, 82); })), roughness: 0.6 }), STREET, 9.5, 3.6, 3.96); SIGN.rotation.y = Math.PI;
const LANTS = []; for (const x of [2, 14, 26]) { const L = grp(STREET, x, 0, 2.95); mk(new THREE.CylinderGeometry(0.05, 0.07, 3.4, 12), blackPaint, L, 0, 1.7, 0); const hd = mk(new THREE.CylinderGeometry(0.16, 0.1, 0.35, 6), blackPaint, L, 0, 3.55, 0); mk(new THREE.CylinderGeometry(0.12, 0.12, 0.25, 6), phys({ color: '#fff3c4', emissive: '#ffe9a8', emissiveIntensity: 0.3, transparent: true, opacity: 0.85 }), L, 0, 3.5, 0); LANTS.push(L); }
const FOUNT = grp(STREET, 18, 0, -2.0); FOUNT.visible = false; { mk(new THREE.CylinderGeometry(0.9, 1.0, 0.6, 24, 1, true), curbM, FOUNT, 0, 0.3, 0); mk(new THREE.CircleGeometry(0.88, 24), phys({ color: '#3b6c7a', roughness: 0.05, metalness: 0.2 }), FOUNT, 0, 0.5, 0).rotation.x = -Math.PI / 2; mk(new THREE.CylinderGeometry(0.1, 0.14, 1.4, 12), curbM, FOUNT, 0, 0.9, 0); }
// geparkte Fahrräder im Ständer
const RACK = grp(STREET, 5.5, 0, -2.95); for (let i = 0; i < 4; i++) { const r = mk(new THREE.TorusGeometry(0.35, 0.02, 8, 20, Math.PI), chrome, RACK, i * 0.6, 0.12, 0); }
const skyTex = canvasTex(512, 910, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5aa8e6'); gr.addColorStop(0.6, '#a9d6f5'); gr.addColorStop(1, '#e6f2fb'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let k = 0; k < 7; k++) { const x = rnd() * w, y = rnd() * h * 0.5; for (let j = 0; j < 10; j++) { g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(x + j * 14 - 60, y + Math.sin(j) * 8, 40, 18, 0, 0, 7); g.fill(); } } });
const sunD = new THREE.DirectionalLight('#fff2dc', 0); sunD.castShadow = true; sunD.shadow.mapSize.set(2048, 2048); sunD.shadow.camera.left = -8; sunD.shadow.camera.right = 8; sunD.shadow.camera.top = 8; sunD.shadow.camera.bottom = -8; sunD.shadow.camera.far = 40; sunD.shadow.camera.updateProjectionMatrix(); sunD.shadow.bias = -0.0004; sunD.shadow.radius = 3; scene.add(sunD, sunD.target);
const streetHemi = new THREE.HemisphereLight('#cfe6ff', '#7a6a58', 0);
scene.add(streetHemi);
// Kind auf Laufrad
const KID = grp(); KID.visible = false; { const lw = (x) => { const w = woodWheel(0.14); w.position.set(x, 0.14, 0); w.scale.set(1, 1, 0.7); KID.add(w); return w; }; KID.userData.w = [lw(-0.3), lw(0.32)];
  const fr = mk(RB(0.6, 0.05, 0.04, 0.012), phys({ color: '#4db6e8', roughness: 0.4, clearcoat: 0.6 }), KID, 0.0, 0.34, 0); const fk = rod(woodMC, 0.015, KID); setRod(fk, V(0.28, 0.34, 0), V(0.32, 0.14, 0)); const bar = mk(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 10), woodDarkC, KID, 0.3, 0.55, 0); bar.rotation.x = Math.PI / 2; const st = rod(woodDarkC, 0.012, KID); setRod(st, V(0.28, 0.34, 0), V(0.3, 0.55, 0));
  const skin = phys({ color: '#f1c3a0', roughness: 0.7 }), jacket = phys({ color: '#f2c31b', roughness: 0.75 }), pants = phys({ color: '#2f4a7a', roughness: 0.85 });
  const body = mk(new THREE.CapsuleGeometry(0.11, 0.2, 6, 14), jacket, KID, 0.02, 0.62, 0); body.rotation.z = -0.35;
  const head = mk(new THREE.SphereGeometry(0.1, 20, 16), skin, KID, 0.1, 0.84, 0); const helm = mk(new THREE.SphereGeometry(0.112, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), phys({ color: '#e8343e', roughness: 0.35, clearcoat: 0.8 }), KID, 0.09, 0.85, 0); helm.rotation.z = -0.2;
  for (const z of [-0.07, 0.07]) { const arm = rod(jacket, 0.035, KID); setRod(arm, V(0.06, 0.7, z), V(0.29, 0.56, z * 2.2)); }
  KID.userData.legs = [-0.06, 0.06].map(z => { const g = grp(KID, -0.02, 0.45, z); const th = mk(new THREE.CapsuleGeometry(0.04, 0.16, 4, 10), pants, g, 0, -0.1, 0); const sh = mk(new THREE.CapsuleGeometry(0.035, 0.14, 4, 10), pants, g, 0, -0.27, 0); const shoe = mk(RB(0.11, 0.05, 0.06, 0.02), phys({ color: '#f5f5f5', roughness: 0.6 }), g, 0.03, -0.37, 0); return g; }); }

// ================================================================ ZUSTAND PRO FRAME
let st = {};
function hide(...a) { a.forEach(o => o.visible = false); }
function showAll(g) { g.traverse(o => o.visible = true); }
const HIT = 0.25; // eine Schlag-Periode
const nailSink = (n, t0, home, hits = 3) => { const t = st.t; n.visible = t >= t0 - 0.45;
  const top = home.clone().add(V(0, 0, 0.045));
  if (t < t0) { const u = eOut(seg(t, t0 - 0.45, t0 - 0.08)); n.position.copy(top.clone().add(V(0.0, 0.16, 0.22).multiplyScalar(1 - u))); n.rotation.set(Math.PI / 2 - (1 - u) * 0.6, 0, 0); return; }
  let d = 0; for (let i = 1; i <= hits; i++) d += eOut(seg(t, t0 + i * HIT, t0 + i * HIT + 0.05)); n.rotation.set(Math.PI / 2, 0, 0); n.position.copy(home.clone().add(V(0, 0, 0.045 * (1 - d / hits)))); };
// Hammer schwingt aus dem Handgelenk (Pivot 28 cm unter dem Kopf), Aufschlag exakt auf t0 + i*HIT
function hammerAt(H, t0, hits = 3) { const t = st.t, tEnd = t0 + hits * HIT; if (t < t0 - 0.5 || t > tEnd + 0.4) return false; HAMMER.visible = true; const UP = 0.8; let a;
  if (t < t0) a = UP; else if (t >= tEnd) a = UP * eOut(seg(t, tEnd, tEnd + 0.2)); else { const i = Math.floor((t - t0) / HIT), ph = (t - t0 - i * HIT) / HIT; if (i === 0) a = ph < 0.4 ? UP : UP * (1 - eIn((ph - 0.4) / 0.6)); else a = ph < 0.45 ? UP * eOut(ph / 0.45) : UP * (1 - eIn((ph - 0.45) / 0.55)); }
  const inK = t < t0 ? 1 - eOut(seg(t, t0 - 0.5, t0 - 0.05)) : eIn(seg(t, tEnd + 0.15, tEnd + 0.4));
  const pivot = H.clone().add(V(0, -0.26, 0.072)); const head = pivot.clone().add(V(0, 0.26 * Math.cos(a), 0.26 * Math.sin(a)));
  HAMMER.position.copy(head).add(V(0.15, 0.35, 0.45).multiplyScalar(inK)); HAMMER.quaternion.copy(E(a, 0, 0)).multiply(E(0, Math.PI / 2, 0)); return true; }

function setHatOn(anchorW, bounce = 0) { HAT.position.copy(anchorW).add(V(0, bounce, 0)); HAT.rotation.set(0, 0, 0); }

function apply(t) {
  st = { t };
  ROOT.position.set(rootX(t), 0, 0); PIV.position.set(0, 0, 0); PIV.rotation.set(0, 0, 0); ground.position.x = ROOT.position.x;
  [DR, HR, SB].forEach(g => g.visible = false); [HAMMER, MALLET, WRENCH, SPWRENCH, DRILL, HEXK, PUMP, PHOSE, CHAINTOOL, STONE, COBP, BUMP, LOOSE, KID].forEach(o => o.visible = false);
  PRINTS.forEach(p => p.visible = false); DUST.forEach(d => d.visible = false); SWEAT.forEach(d => d.visible = false); STREET.visible = false; lampL.intensity = 0;
  HAT.visible = true;
  const d = dist(t);
  if (t < T.s3 + 1.4) stageDR(t, d);
  if (t >= T.s3 - 0.2 && t < T.s4 + 1.6) stageHR(t, d);
  if (t >= T.s4 + 1.45) stageSB(t, d);
}

// ---------------------------------------------------------------- STUFE 1+2: Laufmaschine
function stageDR(t, d) {
  DR.visible = true; showAll(DR); resetHome(DR_HOME);
  // Balken fliegt ein und dreht in die Waagrechte
  BEAM.position.copy(fly(t, 0.0, 1.3, V(-1.4, 1.9, -1.2), V(0, BEAM_Y, 0), 0.9, 0.2)); BEAM.quaternion.copy(E(0, 0, 0).slerp(E(0.0, 0, 0), 1)).copy(new THREE.Quaternion().slerpQuaternions(E(0.9, 1.4, 0.6), E(0, 0, 0), eBk(seg(t, 0.0, 1.3), 0.8)));
  // Räder rollen heran
  const rwIn = seg(t, 0.4, 1.8), fwIn = seg(t, 0.7, 2.1);
  const rwx = lerp(-3.2, -0.6, eOut(rwIn)), fwx = lerp(3.4, 0.62, eOut(fwIn));
  RW1.position.set(rwx, DRW, 0); FW1.parent === FW_AX && null;
  const rollR = d / DRW;
  RW1.userData.spin.rotation.z = -(rwx + 0.6) / DRW - rollR;
  // Laschen + Nägel (hinten) 2.5–4.5
  RPL.forEach((p, i) => { const t0 = 2.3 + i * 0.25; p.visible = t >= t0; const z = p.userData.z; p.position.copy(fly(t, t0, t0 + 0.5, V(-0.6, DRW + 0.4, z * 6), V(-0.6, DRW, z), 0.9, 0.05)); });
  NAILS1.forEach((n, i) => { nailSink(n, 3.0 + i * 0.95, n.userData.home, 3); });
  if (t >= 2.5 && t < 5.2) { const i = t < 3.9 ? 0 : 1; const n = NAILS1[i]; const H = W2(DR, n.userData.home.x, n.userData.home.y, n.userData.home.z); hammerAt(H, 3.0 + i * 0.95, 3); }
  AXLE1.visible = t >= 4.85; AXLE1.position.copy(fly(t, 4.85, 5.4, V(-0.6, DRW, 0.6), V(-0.6, DRW, 0), 0.9, 0.0));
  // Vorderrad wartet (frei rollend, dann Gabel senkt sich drüber)
  const fwHome = V(0.62, DRW, 0);
  // FW1 hängt in FW_AX (Gabel) – vor dem Einsetzen die Gabel unsichtbar und das Rad separat positionieren
  const forkIn = seg(t, 5.7, 6.6);
  FORK1.visible = t >= 5.7; FORK1.position.set(0, 0.9 * (1 - eBk(forkIn, 0.7)), 0);
  FW1.position.set(fwx - 0.62, 0, 0); FW1.userData.spin.rotation.z = -(fwx - 0.62) / DRW - rollR;
  // Bolzen von oben, Scheibe, Mutter von unten
  BOLT.visible = t >= 6.7; BOLT.position.set(0, BEAM_Y + 0.05 + 0.45 * (1 - eBk(seg(t, 6.7, 7.3), 0.6)), 0);
  WASH1.visible = t >= 7.2; WASH1.position.set(0, BEAM_Y - 0.1 - 0.0 + 0.2 * (1 - eBk(seg(t, 7.2, 7.5))), 0); WASH1.position.y = Math.min(WASH1.position.y, BEAM_Y - 0.1 + 0.2);
  WASH1.position.y = lerp(BEAM_Y - 0.3, BEAM_Y - 0.103, eBk(seg(t, 7.2, 7.5)));
  NUT1.visible = t >= 7.4; NUT1.position.set(0, lerp(BEAM_Y - 0.4, BEAM_Y - 0.116, eIO(seg(t, 7.4, 8.0))), 0); NUT1.rotation.y = -seg(t, 7.4, 8.0) * 14;
  // Lenker senkt sich ein
  BAR1.visible = t >= 8.0; BAR1.position.set(0, BEAM_Y + 0.045 + 0.5 * (1 - eBk(seg(t, 8.0, 8.6), 0.7)), 0);
  // Lenken links/rechts
  const steer = t >= 8.55 && t < 9.4 ? 0.45 * Math.sin(seg(t, 8.55, 9.4) * Math.PI * 2) * (1 - seg(t, 9.2, 9.4)) : 0; STEER.rotation.y = steer;
  // Sattel + Ziernägel
  SAD1.visible = t >= 9.1; SAD1.position.copy(fly(t, 9.1, 9.7, V(-0.1, BEAM_Y + 0.7, 0.5), V(-0.1, BEAM_Y + 0.045, 0), 1.0, 0.05)); SAD1.rotation.y = (1 - eBk(seg(t, 9.1, 9.7))) * 2;
  SAD1.userData.nails.forEach((n, i) => { const t0 = 9.55 + i * 0.06; n.visible = t >= t0; n.scale.setScalar(t >= t0 ? eBk(seg(t, t0, t0 + 0.12), 2) : 0.001); });
  // Kurbeln (Stufe 2)
  CR1.forEach((C, i) => { const U = C.userData; const t0 = i === 0 ? 16.5 : 18.2; C.visible = t >= t0; C.position.z = U.s * (0.1 + 0.5 * (1 - eBk(seg(t, t0, t0 + 0.5), 0.8)));
    U.wedge.visible = t >= t0 + 0.45; U.wedge.position.z = U.s * (0.0 + 0.0); U.wedge.position.y = 0.03 + 0.06 * (1 - (t < t0 + 0.6 ? 0 : t < t0 + 0.8 ? 0.5 : 1)) ; U.wedge.position.x = 0;
    U.nut.visible = t >= t0 + 0.75; U.nut.position.z = U.s * (0.014 + 0.05 * (1 - eIO(seg(t, t0 + 0.75, t0 + 1.15)))); U.nut.rotation.y = seg(t, t0 + 0.75, t0 + 1.15) * 12;
    const p0 = i === 0 ? 18.95 : 19.15; U.ped.visible = t >= p0; U.bolt.visible = t >= p0; U.roll.visible = t >= p0 + 0.35; U.pin.visible = t >= p0 + 0.7;
    U.bolt.position.z = U.s * (0.05 + 0.1 * (1 - eIO(seg(t, p0, p0 + 0.35)))); U.bolt.rotation.y = seg(t, p0, p0 + 0.35) * 10;
    U.roll.position.z = U.s * (0.055 + 0.15 * (1 - eBk(seg(t, p0 + 0.35, p0 + 0.7)))); U.pin.position.z = U.s * (0.108 + 0.06 * (1 - eBk(seg(t, p0 + 0.7, p0 + 0.95)))); });
  if (t >= 16.75 && t < 17.55) { MALLET.visible = true; const C = CR1[0]; const tgt = W2(FW_AX, 0, 0.07, 0.12); const ph = ((t - 16.95) % 0.3) / 0.3; const sw = t < 16.95 ? 1 - eOut(seg(t, 16.75, 16.95)) : t > 17.55 - 0.2 ? 1 : (ph < 0.6 ? eIO(ph / 0.6) : 1 - eIn((ph - 0.6) / 0.4)); MALLET.position.copy(tgt.clone().add(V(0, 0.12 + 0.12 * sw, 0.05))); MALLET.rotation.set(0, 0, 0); MALLET.rotation.x = -0.4 * sw; }
  if (t >= 18.45 && t < 18.95) { MALLET.visible = true; const tgt = W2(FW_AX, 0, 0.07, -0.12); const ph = ((t - 18.45) % 0.25) / 0.25; const sw = ph < 0.6 ? eIO(ph / 0.6) : 1 - eIn((ph - 0.6) / 0.4); MALLET.position.copy(tgt.clone().add(V(0, 0.12 + 0.12 * sw, -0.05))); MALLET.rotation.set(0.4 * sw, 0, 0); }
  // Kurbeldrehung = Vorderradwinkel (ab Stufe 2)
  const fwRot = FW1.userData.spin.rotation.z; CR1.forEach(C => C.userData.arm.rotation.z = fwRot);
  // Schweben in Stufe 2 (Rad hebt sich, Kurbeln werden montiert)
  const lift = 0.12 * eIO(seg(t, 15.2, 16.1)) * (1 - eIO(seg(t, 19.9, 20.4)));
  PIV.position.y = lift;
  // Hut
  const hatOn = t >= 10.0; HAT.visible = t >= 9.8 || t >= T.s3;
  if (t < T.s3) { const anc = W2(SAD1, 0, 0.05, 0); if (t < 10.25) { HAT.position.copy(fly(t, 9.8, 10.25, anc.clone().add(V(-0.2, 0.6, 0.2)), anc, 1.5, 0.05)); HAT.rotation.set(0, (1 - seg(t, 9.8, 10.25)) * 3, 0); } else { const bob = vAt(t) > 0.1 ? Math.abs(Math.sin(t * 9)) * 0.008 : 0; setHatOn(anc, bob); } }
  // Fußabdrücke + Staub (Stufe 1 rollend)
  if (t >= 10.4 && t < 16.5) { const n = PRINTS.length; for (let i = 0; i < n; i++) { const tp = 10.5 + i * (i < 6 ? 0.42 : 0.3); if (t < tp || tp > 14.5) continue; const p = PRINTS[i]; p.visible = true; const dp = dist(tp); p.position.set(dp - 0.15, 0.002, (i % 2 ? 1 : -1) * 0.16); p.material.opacity = 0.8 * (1 - seg(t, tp + 2.5, tp + 3.2)); } }
  if (t >= 10.4 && t < 15.5) DUST.forEach((dd, i) => { const tp = 10.5 + (i % 14) * 0.33; const age = t - tp; if (age < 0 || age > 0.9 || tp > 14.6) return; dd.visible = true; const dp = dist(tp); dd.position.set(dp - 0.2 - age * 0.3, 0.03 + age * 0.12, (i % 2 ? 1 : -1) * 0.18 + (i % 3 - 1) * 0.04); dd.scale.setScalar(0.6 + age * 1.8); dd.material.opacity = 0.45 * (1 - age / 0.9); });
  // Schweiß
  if (t >= 24.0 && t < 26.9) SWEAT.forEach((s, i) => { const ph = ((t - 24.0) * 1.2 + i / 3) % 1; s.visible = true; s.position.copy(HAT.position).add(V(-0.03 + i * 0.03, 0.12 - ph * 0.25, 0.08 - i * 0.07)); s.scale.setScalar(1 - ph * 0.5); });
  // Zerlegen zu Stufe 3 (26.9–28.0): Teile fliegen auseinander
  if (t >= T.s3) { const u = eIn(seg(t, T.s3, T.s3 + 1.2)); DR.children.forEach((c, i) => { const dir = V(Math.cos(i * 2.1), 0.6 + (i % 3) * 0.3, Math.sin(i * 2.1) + (i % 2 ? 0.6 : -0.6)); c.position.addScaledVector(dir, u * 3.5); c.rotation.x += u * 2 * (i % 2 ? 1 : -1); c.rotation.z += u * 1.5; }); if (t >= T.s3 + 1.25) DR.visible = false; }
}

// ---------------------------------------------------------------- STUFE 3: Hochrad
function stageHR(t, d) {
  HR.visible = true; showAll(HR); resetHome(HR_HOME);
  const t0 = T.s3;
  // Felge rollt von hinten heran (27.4–28.7)
  const inU = seg(t, 27.3, 28.7); const fx = lerp(-3.5, HRF.x, eOut(inU)); HFW.position.set(fx, HRR, 0);
  const rot = -(fx - HRF.x) / HRR - d / HRR; HFW.userData.spin.rotation.z = rot;
  // Speichen: 40 Stück 29.0–31.7, Nabe vorher
  const sp = HFW.userData.spokes; const ts = 28.95, te = 31.6; sp.forEach((s, i) => { const a = ts + i / sp.length * (te - ts); const u = eOut(seg(t, a, a + 0.18)); s.visible = u > 0; setRod(s, s.userData.A, s.userData.A.clone().lerp(s.userData.B, Math.max(0.001, u))); s.userData.nip.visible = t >= a + 0.18; s.userData.nip.rotation.y = seg(t, a + 0.18, a + 0.3) * 8; });
  const hubIn = eBk(seg(t, 28.75, 29.05)); HFW.userData.spin.children.slice(0, 3).forEach(c => c.scale.setScalar(Math.max(0.001, hubIn)));
  if (t >= 29.0 && t < 31.8) { SPWRENCH.visible = true; const k = Math.min(sp.length - 1, Math.floor((t - ts) / ((te - ts) / sp.length))); const B = W2(HFW.userData.spin, sp[k].userData.B.x * 0.97, sp[k].userData.B.y * 0.97, 0.0); SPWRENCH.position.copy(B).add(V(0, 0, 0.03)); SPWRENCH.rotation.set(0, 0, t * 20); }
  // Reifen, Rückgrat, Hinterrad, Gabel, Lenker, Sattel, Kurbeln
  const tire = HFW.userData.tire; const tu = eBk(seg(t, 31.55, 32.0), 0.8); tire.visible = t >= 31.55; tire.scale.setScalar(lerp(1.35, 1, tu));
  HFORK.visible = t >= 31.9; HFORK.position.y = 0.6 * (1 - eBk(seg(t, 31.9, 32.3), 0.7));
  HBACK.visible = t >= 32.0; BBG.setDrawRange(0, Math.floor(BB_IDX * eIO(seg(t, 32.0, 32.5)) / 3) * 3);
  HRW.visible = t >= 32.35; HRW.position.copy(fly(t, 32.35, 32.75, V(-1.6, 0.2, 0.4), V(-0.78, 0.2, 0), 0.9, 0.1)); HRW.userData.spin.rotation.z = -d / 0.2; HRSTAY.visible = t >= 32.65;
  HSTEP.visible = t >= 32.7;
  HBAR.visible = t >= 32.5; HBAR.position.set(0.3, 1.44 + 0.5 * (1 - eBk(seg(t, 32.5, 32.9), 0.7)), 0);
  HSAD.visible = t >= 32.6; HSAD.position.copy(fly(t, 32.6, 33.0, V(0.08, 2.0, 0.3), V(0.08, 1.41, 0), 1.0, 0.0));
  HCR.forEach((C, i) => { const t1 = 32.7 + i * 0.12; C.visible = t >= t1; C.position.z = C.userData.s * (0.1 + 0.6 * (1 - eBk(seg(t, t1, t1 + 0.4)))); C.userData.arm.rotation.z = HFW.userData.spin.rotation.z; });
  // Hut: schwebt in Stufe 3 Anfang, landet auf Sattel 33.0–33.4
  if (t >= T.s3 && t < 33.0) { const anc = V(ROOT.position.x + 0.07, 1.455, 0); const hover = V(ROOT.position.x - 0.1, 1.15, 0.0); HAT.position.copy(hover.clone().add(V(0, Math.sin(t * 2) * 0.02, 0))); HAT.rotation.set(0, t * 0.6, 0); }
  if (t >= 33.0 && t < 37.9) { const anc = W2(HSAD, -0.01, 0.045, 0); HAT.position.copy(fly(t, 33.0, 33.45, V(ROOT.position.x - 0.1, 1.15, 0), anc, 1.4, 0.2)); if (t >= 33.45) setHatOn(anc, vAt(t) > 0.1 ? Math.abs(Math.sin(t * 7)) * 0.006 : 0); HAT.rotation.set(0, 0, 0); }
  // Stein + Sturz
  const stoneX = dist(37.88) + HRF.x + 0.06; STONE.visible = t >= 36.4 && t < T.s4 + 1.0; STONE.position.set(stoneX, 0.03, 0.0); { const k = eBk(seg(t, 36.4, 36.75), 1.6); STONE.scale.set(1.2 * k + 1e-3, 0.7 * k + 1e-3, k + 1e-3); }
  if (t >= 37.88) { const u = seg(t, 37.88, 38.9); const ang = 1.25 * eIn(Math.min(1, u * 1.1)); PIV.position.set(HRF.x, 0, 0); PIV.rotation.z = -ang; HR.position.set(-HRF.x, 0, 0);
    // Hut fliegt im Bogen über den Lenker
    const h0 = V(ROOT.position.x + 0.07, 1.5, 0); const uu = seg(t, 37.88, 39.0); const A = hatApex(); const hp = h0.clone().lerp(A, eOut(uu)); hp.y += Math.sin(uu * Math.PI) * 0.35; HAT.position.copy(hp); HAT.rotation.set(uu * 4 * (1 - uu), 0, -uu * 7 * (1 - 0.6 * uu));
    if (t >= 38.0) DUST.forEach((dd, i) => { const age = t - 38.0 - (i % 6) * 0.05; if (age < 0 || age > 1.2) return; dd.visible = true; dd.position.set(stoneX + (i % 4 - 1.5) * 0.12 + age * 0.2 * Math.cos(i), 0.04 + age * 0.25, (i % 5 - 2) * 0.1); dd.scale.setScalar(1 + age * 2.5); dd.material.opacity = 0.5 * (1 - age / 1.2); });
  } else HR.position.set(0, 0, 0);
  // Hut in Stufe-4-Anfang: am Scheitel schweben (Kamera folgt)
  if (t >= 39.0) { HAT.position.copy(hatApex().add(V(0, Math.sin((t - 39.0) * 2) * 0.02, 0))); HAT.rotation.set(0, (t - 39.0) * 0.8, 0); }
  // Zerlegen zu Stufe 4 (39.4–40.8)
  if (t >= T.s4) { const u = eIn(seg(t, T.s4 + 0.1, T.s4 + 1.4)); HR.children.forEach((c, i) => { const dir = V(Math.cos(i * 2.3) * 0.6 + 0.3, -0.2 + (i % 3) * 0.4, Math.sin(i * 2.3) + (i % 2 ? 0.8 : -0.8)); c.position.addScaledVector(dir, u * 4); c.rotation.x += u * (i % 2 ? 2 : -2); }); STONE.position.y -= u * 2; if (t >= T.s4 + 1.45) HR.visible = false; }
}
const HR_HOME = new Map(); HR.children.forEach(c => HR_HOME.set(c, { p: c.position.clone(), r: c.rotation.clone() }));
const DR_HOME = new Map(); DR.children.forEach(c => DR_HOME.set(c, { p: c.position.clone(), r: c.rotation.clone() }));
const SB_HOME = new Map(); SB.children.forEach(c => SB_HOME.set(c, { p: c.position.clone(), r: c.rotation.clone(), q: c.quaternion.clone(), s: c.scale.clone() }));
function resetHome(M) { M.forEach((h, c) => { c.position.copy(h.p); c.rotation.copy(h.r); if (h.s) c.scale.copy(h.s); if (h.q) c.quaternion.copy(h.q); }); }

// ---------------------------------------------------------------- STUFE 4/5/Payoff: Sicherheitsfahrrad
const SB_T = { frame: 40.85, wheels: 42.0, bb: 42.7, cring: 44.35, sprock: 46.2, chain: 47.4, chainEnd: 49.6, post: 52.4, cob: 55.5 };
function spinRear(t) { const d = dist(t); let rear = -d / SR; if (t >= 50.0) rear += -eIO(seg(t, 50.0, 52.2)) * Math.PI * 2 * 44 / 18; if (t >= 60.0) rear += -(Math.min(t, 61.4) - 60.0) * 1.2; return rear; }
const VALVE_ANG = [-spinRear(65.1), dist(65.1) / SR];
function stageSB(t, d) {
  SB.visible = true; showAll(SB); resetHome(SB_HOME); PIV.position.set(0, 0, 0); PIV.rotation.set(0, 0, 0);
  // Rahmenrohre fliegen nacheinander ein
  TUBES.forEach((o, i) => { const t0 = SB_T.frame + i * 0.13; o.visible = t >= t0; const H = o.userData.home; const dir = V(Math.cos(i * 1.7) * 1.4, 0.8 + (i % 3) * 0.4, Math.sin(i * 1.7) * 1.4); o.position.copy(fly(t, t0, t0 + 0.55, H.p.clone().add(dir), H.p, 0.9, 0.1)); o.quaternion.copy(new THREE.Quaternion().slerpQuaternions(E(i, i * 0.7, 1), H.q, eBk(seg(t, t0, t0 + 0.55), 0.9))); });
  LUGS.forEach((l, i) => { const t0 = SB_T.frame + 1.0 + i * 0.08; l.visible = t >= t0; l.scale.setScalar(t >= t0 ? eBk(seg(t, t0, t0 + 0.2), 2) : 0.001); l.scale.x *= 1.2; l.scale.y *= 1.2; });
  BBSHELL.visible = t >= SB_T.frame + 0.9; BBSHELL.scale.set(1, eBk(seg(t, SB_T.frame + 0.9, SB_T.frame + 1.2)), 1);
  SFORK.visible = t >= SB_T.frame + 1.0; SFORK.position.y = 0.5 * (1 - eBk(seg(t, SB_T.frame + 1.0, SB_T.frame + 1.35), 0.7));
  // Räder links/rechts heran
  SRW.position.copy(fly(t, SB_T.wheels, SB_T.wheels + 0.55, P_RH.clone().add(V(-1.4, 0.2, 0.6)), P_RH, 0.9, 0.1)); SRW.visible = t >= SB_T.wheels;
  SFW.position.copy(fly(t, SB_T.wheels + 0.15, SB_T.wheels + 0.7, P_FH.clone().add(V(1.4, 0.2, 0.6)), P_FH, 0.9, 0.1)); SFW.visible = t >= SB_T.wheels + 0.15;
  AXNUTS.forEach((n, i) => { const t0 = SB_T.wheels + 0.6 + i * 0.07; n.visible = t >= t0; const z0 = n.position.z > 0 ? 1 : -1; n.position.z = Math.sign(SB_HOME.get(n).p.z) * (0.065 + 0.06 * (1 - eIO(seg(t, t0, t0 + 0.2)))); n.rotation.y = seg(t, t0, t0 + 0.2) * 10; });
  // Tretlager: Kugeln, Achse, Kurbeln
  BALLS.forEach((b, i) => { const t0 = SB_T.bb + i * 0.06; b.visible = t >= t0 && t < SB_T.bb + 1.2; b.position.copy(fly(t, t0, t0 + 0.25, b.userData.home.clone().add(V(0, 0.15, 0.1)), b.userData.home, 1.2, 0.02)); });
  BBAXLE.visible = t >= SB_T.bb + 0.6; BBAXLE.position.z = 0.25 * (1 - eIO(seg(t, SB_T.bb + 0.6, SB_T.bb + 0.95)));
  CRANK4.forEach((C, i) => { const t0 = SB_T.bb + 1.0 + i * 0.25; C.visible = t >= t0; C.position.z = C.userData.s * ((ZC + 0.012) + 0.35 * (1 - eBk(seg(t, t0, t0 + 0.35)))); });
  // Kettenblatt + 5 Schrauben im Stern
  CRING.visible = t >= SB_T.cring; CRING.position.z = ZC + 0.3 * (1 - eBk(seg(t, SB_T.cring, SB_T.cring + 0.4), 0.8)); CRING.rotation.z = (1 - eBk(seg(t, SB_T.cring, SB_T.cring + 0.4))) * 2;
  const star = [0, 2, 4, 1, 3]; CR_BOLTS.forEach((s, i) => { const k = star.indexOf(i); const t0 = SB_T.cring + 0.45 + k * 0.22; s.visible = t >= t0 - 0.1; s.position.copy(s.userData.home.clone().add(V(0, 0, 0.012 * (1 - eIO(seg(t, t0, t0 + 0.18)))))); s.rotation.set(Math.PI / 2, seg(t, t0, t0 + 0.18) * 12, 0); });
  if (t >= SB_T.cring + 0.35 && t < SB_T.cring + 1.65) { DRILL.visible = true; const k = Math.min(4, Math.floor((t - SB_T.cring - 0.45) / 0.22)); const s = CR_BOLTS[star[Math.max(0, k)]]; const wp = W2(CRING, s.userData.home.x, s.userData.home.y, 0.012); const inn = t < SB_T.cring + 0.45 ? 1 - eOut(seg(t, SB_T.cring + 0.35, SB_T.cring + 0.45)) : t > SB_T.cring + 1.5 ? eIn(seg(t, SB_T.cring + 1.5, SB_T.cring + 1.65)) : 0; HEXK.visible = true; DRILL.visible = false; const lt = ((t - SB_T.cring - 0.45) % 0.22) / 0.22; HEXK.position.copy(wp.clone().add(V(0, 0, 0.003 + inn * 0.4))); HEXK.quaternion.copy(qFromTo(V(0, 1, 0), V(0, 0, 1))).multiply(E(0, -(t - SB_T.cring) * 9, 0)); }
  // Ritzel
  SPROCK.visible = t >= SB_T.sprock; SPROCK.position.z = ZC + 0.25 * (1 - eBk(seg(t, SB_T.sprock, SB_T.sprock + 0.4), 0.8));
  // Antriebswinkel
  let crank = 0, rear = 0; const rd = d / SR; rear = -rd; crank = rear * 18 / 44;
  if (t >= 50.0) { const u = eIO(seg(t, 50.0, 52.2)); crank += -u * Math.PI * 2; rear += -u * Math.PI * 2 * 44 / 18; }
  if (t >= 60.0) { rear += -(Math.min(t, 61.4) - 60.0) * 1.2; }
  CRANK4.forEach(C => C.userData.arm.rotation.z = crank); CRING.rotation.z += crank; SPROCK.rotation.z = rear;
  SRW.userData.spin.rotation.z = rear; SFW.userData.spin.rotation.z = -d / SR;
  // Kette Glied für Glied (47.4–49.6), danach läuft sie mit
  const nVis = t < SB_T.chain ? 0 : Math.floor(NLINK * eIO(seg(t, SB_T.chain, SB_T.chainEnd))); CHAIN.visible = t >= SB_T.chain; setChain(-crank * r1, nVis);
  if (t >= SB_T.chainEnd - 0.1 && t < SB_T.chainEnd + 0.6) { CHAINTOOL.visible = true; const p = chainAt(-crank * r1 + (NLINK - 1) * LPITCH).p; CHAINTOOL.position.copy(W2(SB, p.x, p.y - 0.03, ZC)); CHAINTOOL.rotation.set(0, 0, 0); CHAINTOOL.children[1].position.y = 0.04 - 0.012 * eIO(seg(t, SB_T.chainEnd, SB_T.chainEnd + 0.3)); }
  // Sattelstütze, Klemmschraube, Lenker
  SPOST.visible = t >= SB_T.post; SPOST.position.set(P_ST.x - 0.01, P_ST.y + 0.4 * (1 - eBk(seg(t, SB_T.post, SB_T.post + 0.5), 0.6)), 0);
  SCLAMP.visible = t >= SB_T.post + 0.5; SCLAMP.position.set(P_ST.x - 0.035, P_ST.y + 0.02, 0.03 + 0.05 * (1 - eIO(seg(t, SB_T.post + 0.5, SB_T.post + 0.9)))); SCLAMP.rotation.set(Math.PI / 2, seg(t, SB_T.post + 0.5, SB_T.post + 0.9) * 10, 0);
  SBAR.visible = t >= SB_T.frame + 1.3; SBAR.position.set(P_HT.x, P_HT.y + 0.4 * (1 - eBk(seg(t, SB_T.frame + 1.3, SB_T.frame + 1.7), 0.7)), 0);
  // Hut: vom Scheitel (Stufe-4-Anfang) zum Sattel 53.0–53.6
  if (t >= T.s4 + 1.6) { const anc = SSAD_HAT(); const peak = hatApex().add(V(0, Math.sin((53.0 - 39.0) * 2) * 0.02, 0)); if (t < 53.0) { HAT.position.copy(hatApex().add(V(0, Math.sin((t - 39.0) * 2) * 0.02, 0))); HAT.rotation.set(0, (t - 39.0) * 0.8, 0); } else if (t < 53.7) { HAT.position.copy(fly(t, 53.0, 53.7, peak, anc, 1.2, 0.15)); HAT.rotation.set(0, (1 - seg(t, 53.0, 53.7)) * 3, 0); } else { let bob = 0; if (t >= SB_T.cob + 0.6 && t < 59.6) bob = Math.abs(Math.sin(t * 23)) * 0.05 + Math.abs(Math.sin(t * 37)) * 0.03; else if (t >= T.pay && t < 79.5) bob = Math.abs(Math.sin(t * 5)) * 0.003; setHatOn(anc, bob); } }
  // Kopfsteinpflaster + Rütteln (55.5–59.6)
  if (t >= 55.2 && t < 60.4) { COBP.visible = true; const x0 = dist(55.5); COBP.position.set(x0 + 3.0, 0.003, 0); const a = seg(t, 55.2, 55.6) * (1 - seg(t, 60.0, 60.4)); COBP.material.opacity = 1; COBP.scale.set(Math.max(0.001, a), 1, 1); }
  if (t >= SB_T.cob + 0.6 && t < 59.7) { const k = 1 - seg(t, 59.0, 59.7); PIV.position.y = (Math.abs(Math.sin(t * 31)) * 0.012 + Math.abs(Math.sin(t * 47)) * 0.008) * k; PIV.rotation.z = Math.sin(t * 29) * 0.012 * k; }
  LOOSE.visible = t >= 56.8 && t < 59.4; if (LOOSE.visible) { const u = seg(t, 56.8, 59.2); LOOSE.position.copy(W2(SB, P_HT.x - 0.06, P_HT.y + 0.0, 0.03 + 0.04 * u)); LOOSE.rotation.set(Math.PI / 2, u * 25, 0); if (u > 0.85) LOOSE.position.y -= eIn(seg(u, 0.85, 1)) * 0.8; }
  // Stufe 5: Rad hebt sich, Vollgummi ab, Luftreifen auf
  let lift5 = 0; if (t >= T.s5) lift5 = 0.14 * eIO(seg(t, 59.8, 60.6)) * (1 - eIO(seg(t, 66.1, 66.55)));
  if (t >= T.s5 + 0.3) PIV.position.y = lift5;
  [SRW, SFW].forEach((W, k) => { const solid = W.userData.tire; const A = AIR[k];
    const off = 60.6 + k * 0.25; if (t >= off) { const u = seg(t, off, off + 0.6); solid.visible = u < 1; solid.scale.setScalar(1 + 0.4 * eIn(u)); solid.position.set(0, 0, (k ? 1 : -1) * 0.8 * eIn(u) * 0 + 0.6 * eIn(u)); } else { solid.visible = true; solid.scale.setScalar(1); solid.position.set(0, 0, 0); }
    const lag = k ? 0.35 : 0; const band = seg(t, 61.2 + lag, 62.6 + lag), tube = seg(t, 63.1 + lag, 64.6 + lag), tire = seg(t, 65.0 + lag, 65.9 + lag), inf = eOut(seg(t, 66.0, 66.6));
    A.band.visible = t >= 61.2 + lag; A.band.geometry.setDrawRange(0, Math.floor(A.bandN * band / 3) * 3);
    A.tube.visible = t >= 63.1 + lag && inf < 1; A.tube.geometry.setDrawRange(0, Math.floor(A.tubeN * tube / 3) * 3);
    A.tire.visible = t >= 65.0 + lag; A.tire.geometry.setDrawRange(0, Math.floor(A.tireN * tire / 3) * 3); A.tire.scale.set(lerp(0.985, 1, inf), lerp(0.985, 1, inf), lerp(0.55, 1, inf));
    A.valve.visible = t >= 64.85; A.valve.rotation.z = VALVE_ANG[k]; A.vin.position.y = -W.userData.rimR + 0.01 + 0.08 * (1 - eBk(seg(t, 64.85, 65.25))); A.vnut.position.y = 0.012 + 0.03 * (1 - eIO(seg(t, 65.2, 65.6))); A.vnut.rotation.y = seg(t, 65.2, 65.6) * 10; });
  // Pumpe am Hinterrad-Ventil (65.9–66.6)
  if (t >= 65.6 && t < 66.9) { PUMP.visible = true; const vW = W2(AIR[0].vin, 0, -0.04, 0); const inK = 1 - eOut(seg(t, 65.6, 65.85)) + eIn(seg(t, 66.6, 66.9)); PUMP.position.copy(vW.clone().add(V(0.25 + inK * 0.4, -0.08, 0.1))); PUMP.rotation.set(0, 0, 0); const ph = ((t - 65.9) % 0.22) / 0.22; PUMP.userData.handle.position.y = 0.3 + 0.12 * (t >= 65.9 && t < 66.6 ? (ph < 0.5 ? 1 - eIO(ph * 2) : eIO((ph - 0.5) * 2)) : 1); PHOSE.visible = true; const a = PUMP.position.clone().add(V(0, 0.02, 0)), b = vW; PHOSE.geometry.dispose(); PHOSE.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, a.clone().add(V(-0.05, -0.06, 0)), b.clone().add(V(0.04, -0.05, 0)), b]), 16, 0.004, 6); }
  // Stein unter dem Rad (66.6–68.4)
  if (t >= 66.4 && t < 69.0) { BUMP.visible = true; const bx = dist(67.4) + P_FH.x; BUMP.position.set(bx, 0.015, 0); { const k = eBk(seg(t, 66.4, 66.75), 1.6) * (1 - seg(t, 68.6, 69.0)); BUMP.scale.set(1.3 * k + 1e-3, 0.6 * k + 1e-3, 1.1 * k + 1e-3); } for (const wx of [P_FH.x, P_RH.x]) { const dx = dist(t) + wx - bx; if (Math.abs(dx) < 0.09) PIV.position.y += 0.012 * Math.cos(dx / 0.09 * Math.PI / 2); } }
  // Bremse, Klingel, Licht (68.7–70.9)
  BLEVER.visible = t >= 68.75; BLEVER.position.z = 0.2 + 0.15 * (1 - eBk(seg(t, 68.75, 69.1))); BLEVER.rotation.x = (1 - eBk(seg(t, 68.75, 69.1))) * 2;
  BCABLE.visible = t >= 69.0; BCAB_G.setDrawRange(0, Math.floor(BCAB_IDX * eIO(seg(t, 69.0, 69.45)) / 3) * 3); BCAL.visible = t >= 69.1; BCAL.position.y = P_FH.y + SR - 0.005 + 0.2 * (1 - eBk(seg(t, 69.1, 69.4)));
  BELL.visible = t >= 69.65; BELL.position.y = 0.145 + 0.2 * (1 - eBk(seg(t, 69.65, 69.95))); BELL.rotation.y = (1 - eBk(seg(t, 69.65, 69.95))) * 6; BELLTOP.rotation.y = t >= 70.05 && t < 70.5 ? (t - 70.05) * 40 : 0;
  LAMP.visible = t >= 70.25; LAMP.position.set(P_HT.x + 0.06 + 0.3 * (1 - eBk(seg(t, 70.25, 70.55))), P_HB.y + 0.02, 0); const lampOn = seg(t, 70.6, 70.75); LAMP.userData.glass.material.emissiveIntensity = 2.5 * lampOn;
  lampL.intensity = 14 * lampOn * (t < T.pay + 0.6 ? 1 : 1 - seg(t, T.pay + 0.2, T.pay + 0.8)); const lw = W2(LAMP, 0.04, 0, 0); lampL.position.copy(lw); lampL.target.position.copy(lw.clone().add(V(2, -0.5, 0)));
  // Payoff: Straße + Kind
  if (t >= T.pay - 0.2) payoff(t);
}
// Sattel-Höhe etc.
function payoff(t) {
  const pin = st.flash !== undefined; STREET.visible = t >= T.pay + 0.05 && t < T.hero + 0.35; STREET.position.set(dist(T.pay) - 2, 0, 0);
  // Kind auf Laufrad
  if (false) { KID.visible = true; const kx = dist(t) + lerp(-2.0, 5.0, seg(t, 74.4, 78.9)); KID.position.set(kx, 0, -0.75); const kd = kx; KID.userData.w.forEach(w => w.userData.spin.rotation.z = -kd / 0.14); KID.userData.legs.forEach((g, i) => { g.rotation.z = Math.sin(t * 7 + i * Math.PI) * 0.5 + 0.2; }); KID.position.y = Math.abs(Math.sin(t * 7)) * 0.01; }
}

// ================================================================ GLOW (genanntes Teil leuchtet)
const GLOWS = [[BEAM, 2.5, 3.2], [FW1, 3.2, 3.8], [FORK1, 6.6, 7.2], [BOLT, 7.1, 7.7], [BAR1, 8.4, 9.2], [CR1[0].userData.arm, 17.2, 17.9], [CR1[1].userData.arm, 17.2, 17.9], [FW1, 21.8, 22.6], [HBACK, 32.3, 33.0], [STONE, 37.0, 37.8], [CRING, 45.0, 45.9], [SPROCK, 46.5, 47.3], [CHAIN_G, 48.3, 49.6], [AIR[0].valve, 64.9, 65.6], [AIR[1].valve, 64.9, 65.6], [BLEVER, 69.1, 69.7], [BELL, 69.8, 70.3], [LAMP, 70.4, 70.9]];
function glowAt(t) { const acc = new Map(); GLOWS.forEach(([g, a, b]) => { const k = Math.sin(seg(t, a, b) * Math.PI); acc.set(g, Math.max(acc.get(g) || 0, k)); }); acc.forEach((k, g) => setGlow(g, k)); }

// ================================================================ KAMERA: EINE durchgehende Fahrt (relativ zum Fahrzeug)
const K = (t, p, tg, f) => ({ t, p, tg, f });
const KEYS = [
  // STUFE 1 – Laufmaschine
  K(0.0, [-0.6, 1.4, 2.1], [-0.1, 0.95, 0], 50), K(1.4, [-1.05, 1.2, 1.75], [-0.35, 0.8, 0.05], 48),
  Object.assign(K(2.6, [-1.85, 1.2, 1.1], [-0.6, 0.86, 0.12], 44), { fixed: 1 }), Object.assign(K(3.6, [-1.6, 1.05, 0.95], [-0.6, 0.86, 0.12], 42), { fixed: 1 }), Object.assign(K(4.5, [-1.7, 1.1, 1.0], [-0.6, 0.8, 0.08], 42), { fixed: 1 }), 
  K(5.7, [0.4, 1.45, 1.6], [0.6, 0.75, 0], 46), K(6.9, [0.95, 1.2, 0.75], [0.62, 0.92, 0], 42), K(7.8, [0.82, 0.72, 0.5], [0.62, 0.82, 0], 40),
  K(8.7, [0.9, 0.55, 1.4], [0.62, 0.95, 0], 46), K(9.6, [0.4, 1.6, 1.6], [-0.1, 0.95, 0], 46),
  K(10.6, [1.3, 0.7, 2.2], [0.1, 0.65, 0], 48), K(12.0, [1.5, 0.35, 1.9], [-0.2, 0.55, 0], 46), K(13.4, [0.2, 0.9, 2.6], [0, 0.6, 0], 48),
  // STUFE 2 – Pedale (Kamera überholt und dreht zum Vorderrad)
  K(14.6, [-0.6, 1.2, 2.4], [0.2, 0.7, 0], 48), K(15.7, [1.3, 1.0, 1.6], [0.6, 0.6, 0], 46),
  K(16.6, [0.95, 0.72, 0.75], [0.62, 0.55, 0.1], 40), K(17.5, [0.75, 0.62, 0.52], [0.62, 0.52, 0.1], 36), K(18.3, [1.0, 1.3, 0.05], [0.62, 0.5, 0], 42), K(18.9, [0.85, 0.52, -0.6], [0.62, 0.45, -0.1], 38),
  K(19.6, [1.2, 0.45, -0.35], [0.62, 0.45, 0], 40),
  K(20.6, [1.6, 0.8, 1.2], [0.25, 0.5, 0], 48), K(22.4, [0.9, 0.8, 2.7], [0.4, 0.45, 0], 48), K(23.8, [2.4, 0.9, 1.2], [0.4, 0.6, 0], 44), K(25.4, [2.1, 1.0, 0.6], [0.3, 0.7, 0], 42),
  // STUFE 3 – Hochrad (nach oben wegziehen, eng an der Felge entlang, Kran hoch)
  K(26.9, [1.8, 1.5, 1.6], [0.3, 0.8, 0], 46), K(27.9, [0.7, 1.9, 2.6], [-0.3, 0.8, 0], 50), K(28.8, [0.7, 1.1, 1.6], [0.3, 0.64, 0], 46),
  K(29.8, [0.95, 0.8, 0.85], [0.3, 0.64, 0], 44), K(30.8, [-0.45, 1.0, 0.95], [0.3, 0.64, 0], 44), K(31.7, [0.7, 1.35, 0.9], [0.3, 0.8, 0], 44),
  K(32.6, [1.2, 1.1, 2.0], [-0.1, 0.8, 0], 48),
  K(33.4, [0.9, 0.25, 1.8], [0.1, 0.6, 0], 46), K(34.6, [1.2, 1.7, 2.2], [0.0, 1.3, 0], 46),
  K(35.6, [0.9, 0.9, 2.6], [0.0, 0.8, 0], 50), K(36.6, [2.0, 0.35, 1.2], [0.5, 0.25, 0], 44), K(37.6, [1.6, 0.25, 0.8], [0.4, 0.3, 0], 42),
  K(38.4, [1.9, 1.3, 1.9], [0.8, 0.9, 0], 46),
  // STUFE 4 – Hut folgen, nach unten schauen, Rahmen
  Object.assign(K(39.4, [1.7, 1.8, 2.7], [0.5, 0.7, 0], 48), { fixed: 1 }), K(40.4, [2.2, 3.1, 1.6], [0.6, 1.3, 0], 52),
  K(41.4, [0.3, 2.6, 1.4], [0.0, 0.55, 0], 50), K(42.4, [-0.3, 1.0, 1.4], [0.0, 0.45, 0], 46),
  K(43.2, [0.3, 0.55, 0.55], [0.0, 0.3, 0.02], 38), K(44.2, [0.15, 0.45, 0.4], [0.0, 0.3, 0.05], 36),
  K(45.2, [0.5, 0.6, 0.75], [-0.1, 0.33, 0.05], 40), K(46.4, [-0.25, 0.55, 0.55], [-0.5, 0.35, 0.05], 38),
  K(47.4, [-0.45, 0.45, 0.42], [-0.45, 0.35, 0.06], 36), K(48.4, [-0.1, 0.25, 0.5], [-0.15, 0.3, 0.06], 38), K(49.4, [0.25, 0.4, 0.45], [0.05, 0.3, 0.06], 38),
  K(50.4, [0.6, 1.0, 1.9], [-0.1, 0.4, 0], 46), K(51.6, [-0.9, 0.9, 1.8], [-0.2, 0.4, 0], 46),
  K(52.6, [-0.7, 1.05, 0.9], [-0.15, 0.95, 0], 42), K(53.8, [-0.3, 1.1, 1.3], [-0.1, 0.95, 0], 44), K(54.8, [0.6, 0.95, 2.2], [0, 0.75, 0], 46),
  K(55.9, [2.2, 0.8, 2.0], [0.1, 0.6, 0], 46), K(57.2, [1.6, 0.5, 1.6], [0, 0.6, 0], 44), K(58.4, [0.4, 0.9, 1.4], [0.2, 0.9, 0], 42),
  // STUFE 5 – Radhöhe, Orbit Hinterrad, Ventil, Pumpe
  K(59.5, [0.8, 0.8, 1.9], [0, 0.55, 0], 46), K(60.6, [0.2, 0.55, 1.5], [-0.3, 0.5, 0], 44),
  K(61.6, [-0.45, 0.55, 0.95], [-0.52, 0.5, 0], 42), K(62.6, [-1.2, 0.65, 0.6], [-0.52, 0.5, 0], 42), K(63.6, [-1.1, 0.7, 0.5], [-0.52, 0.5, 0], 42),
  K(64.6, [-0.2, 0.35, 0.8], [-0.52, 0.3, 0], 40), K(65.3, [-0.3, 0.3, 0.42], [-0.52, 0.12, 0], 38), K(66.2, [-0.3, 0.45, 0.9], [-0.4, 0.35, 0], 40),
  K(67.3, [0.8, 0.35, 1.6], [0.3, 0.35, 0], 44), K(68.4, [0.9, 1.2, 1.2], [0.3, 0.95, 0], 42),
  K(69.3, [1.15, 1.45, 1.05], [0.38, 0.95, 0.05], 42), K(70.2, [1.45, 1.4, -0.3], [0.4, 0.9, -0.1], 42), K(70.8, [1.7, 1.05, 0.5], [0.5, 0.8, 0], 44), Object.assign(K(71.2, [0.5, 1.6, 0.45], [2.2, 0.7, 0], 58), { fixed: 1 }),
  // PAYOFF – in Ego-Position auf den Sattel, Gasse, Kind, zurück zum Helden
  K(71.6, [-0.3, 1.5, 0.05], [3.0, 0.42, 0], 68), K(72.6, [-0.35, 1.52, 0.0], [3.0, 0.45, 0.15], 68), K(73.8, [-0.35, 1.52, 0.0], [3.0, 0.45, -0.25], 68),
  Object.assign(K(74.5, [0.5, 2.0, 0.55], [3.2, 0.6, 0], 58), { fixed: 1 }),
  K(75.3, [1.5, 1.2, 2.3], [0.0, 0.7, 0], 48), K(76.6, [-0.6, 1.0, 2.4], [0.0, 0.65, 0], 46), K(78.0, [-1.9, 1.05, 1.3], [0.0, 0.65, 0], 46), K(79.6, [-1.8, 1.0, 1.0], [0.0, 0.65, 0], 44),
];
KEYS.forEach(k => { if ((k.t > 71.3 && k.t < 77.5) || k.fixed) return; const P = V(...k.p), G = V(...k.tg); const d = P.distanceTo(G); const f = d < 0.6 ? 2.3 : d < 1.2 ? 1.6 : 1.5; k.p = G.clone().add(P.sub(G).multiplyScalar(f)).toArray(); if (k.p[1] < 0.12) k.p[1] = 0.12; });
// Orbit-Parametrisierung: Ziel, Abstand (log), Azimut (stetig), Elevation, FOV – monotone kubische Interpolation über die Zeit
const CH = { t: [], tx: [], ty: [], tz: [], ld: [], az: [], el: [], fov: [] }; let prevAz = null;
KEYS.forEach(k => { const P = V(...k.p), G = V(...k.tg); const dv = P.clone().sub(G); const dd = dv.length(); let az = Math.atan2(dv.z, dv.x); if (prevAz !== null) { while (az - prevAz > Math.PI) az -= 2 * Math.PI; while (az - prevAz < -Math.PI) az += 2 * Math.PI; } prevAz = az;
  CH.t.push(k.t); CH.tx.push(G.x); CH.ty.push(G.y); CH.tz.push(G.z); CH.ld.push(Math.log(dd)); CH.az.push(az); CH.el.push(Math.asin(dv.y / dd)); CH.fov.push(k.f); });
function mono(xs, ys) { const n = xs.length, d = [], m = new Array(n).fill(0); for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m[i] = 0; else { const w1 = 2 * (xs[i + 1] - xs[i]) + (xs[i] - xs[i - 1]), w2 = (xs[i + 1] - xs[i]) + 2 * (xs[i] - xs[i - 1]); m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); } }
  return x => { let i = 0; while (i < n - 2 && x >= xs[i + 1]) i++; const h = xs[i + 1] - xs[i]; const u = cl((x - xs[i]) / h); const h00 = 2 * u * u * u - 3 * u * u + 1, h10 = u * u * u - 2 * u * u + u, h01 = -2 * u * u * u + 3 * u * u, h11 = u * u * u - u * u; return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1]; }; }
const F = {}; ['tx', 'ty', 'tz', 'ld', 'az', 'el', 'fov'].forEach(c => F[c] = mono(CH.t, CH[c]));
function camRaw(t) { const G = V(F.tx(t), F.ty(t), F.tz(t)); const dd = Math.exp(F.ld(t)), az = F.az(t), el = F.el(t);
  const off = V(rootX(t), 0, 0); const tg = G.clone().add(off); const pos = tg.clone().add(V(Math.cos(az) * Math.cos(el) * dd, Math.sin(el) * dd, Math.sin(az) * Math.cos(el) * dd));
  pos.x += Math.sin(t * 0.9) * 0.004; pos.y += Math.sin(t * 1.3 + 1) * 0.003; if (pos.y < 0.1) pos.y = 0.1;
  if (t > 71.3 && t < 76.0) { pos.y += Math.sin(t * 9.0) * 0.003; pos.z += Math.sin(t * 4.5) * 0.002; }
  return { pos: pos.toArray(), t: tg.toArray(), fov: F.fov(t) }; }
const GW = []; for (let k = -6; k <= 6; k++) GW.push([k * 0.07, Math.exp(-0.5 * Math.pow(k * 0.07 / 0.18, 2))]);
function camAt(t) { const P = V(0, 0, 0), Tg = V(0, 0, 0); let f = 0, ws = 0; const r0 = rootX(t);
  for (const [dt, w] of GW) { const tt = Math.min(79.6, Math.max(0, t + dt)); const c = camRaw(tt); const rr = rootX(tt); P.add(V(c.pos[0] - rr, c.pos[1], c.pos[2]).multiplyScalar(w)); Tg.add(V(c.t[0] - rr, c.t[1], c.t[2]).multiplyScalar(w)); f += c.fov * w; ws += w; }
  P.multiplyScalar(1 / ws); Tg.multiplyScalar(1 / ws); P.x += r0; Tg.x += r0; return { pos: P.toArray(), t: Tg.toArray(), fov: f / ws }; }
window.ROOTX = rootX;

// ================================================================ OVERLAYS
const STAGES = [[0, 1, 'LAUFMASCHINE', '1817'], [T.s2, 2, 'PEDALE', '1867'], [T.s3, 3, 'HOCHRAD', '1871'], [T.s4, 4, 'KETTE', '1885'], [T.s5, 5, 'LUFTREIFEN', '1888']];
const proj = (p, w, h) => { const q = p.clone().project(camera); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; };
const txt = (g, s, x, y, size, col = '#fff', align = 'center') => { g.save(); g.font = `900 ${size}px "DejaVu Sans", sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineWidth = size * 0.16; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(s, x, y); g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10; g.fillText(s, x, y); g.restore(); };
function arrow(g, x0, y0, x1, y1, col, wd = 14) { const a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * wd * 1.6, y1 - Math.sin(a) * wd * 1.6); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - 0.5) * wd * 3, y1 - Math.sin(a - 0.5) * wd * 3); g.lineTo(x1 - Math.cos(a + 0.5) * wd * 3, y1 - Math.sin(a + 0.5) * wd * 3); g.fill(); g.restore(); }
function pill(g, x, y, s, a, col = '#ffd21a', size = 54) { g.save(); g.globalAlpha = a; g.font = `900 ${size}px "DejaVu Sans", sans-serif`; const w = g.measureText(s).width + 60; g.fillStyle = 'rgba(6,30,48,0.72)'; g.beginPath(); g.roundRect(x - w / 2, y - size * 0.85, w, size * 1.7, 24); g.fill(); g.restore(); g.save(); g.globalAlpha = a; txt(g, s, x, y + 2, size, col); g.restore(); }
function ruler(g, xA, yA, xB, yB, a, lab) { g.save(); g.globalAlpha = a; g.strokeStyle = '#ffd21a'; g.lineWidth = 8; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 8; g.beginPath(); g.moveTo(xA, yA); g.lineTo(xB, yB); g.stroke(); for (const [x, y] of [[xA, yA], [xB, yB]]) { g.beginPath(); g.moveTo(x, y - 26); g.lineTo(x, y + 26); g.stroke(); } g.restore(); g.save(); g.globalAlpha = a; txt(g, lab, (xA + xB) / 2, (yA + yB) / 2 - 60, 56, '#ffd21a'); g.restore(); }
function overlay(t) {
  return (g, w, h) => {
    const vg = g.createRadialGradient(w / 2, h * 0.47, h * 0.28, w / 2, h * 0.5, h * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, (t > T.pay + 0.5 && t < T.hero) ? 'rgba(0,0,0,0.18)' : 'rgba(0,0,0,0.32)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    if (t < T.pay) { let s = STAGES[0]; for (const S2 of STAGES) if (t >= S2[0]) s = S2; const pop = 1 + 0.35 * Math.max(0, 1 - (t - s[0]) / 0.35);
      g.save(); g.translate(64, 250); g.scale(pop, pop); g.font = '900 60px "DejaVu Sans", sans-serif'; g.textBaseline = 'middle'; const tx = 'STUFE ' + s[1], tw = g.measureText(tx).width; g.font = '800 32px "DejaVu Sans", sans-serif'; const sw = g.measureText(s[2] + '  ·  ' + s[3]).width;
      g.fillStyle = 'rgba(6,30,48,0.55)'; g.beginPath(); g.roundRect(-18, -44, Math.max(tw, sw) + 36, 134, 18); g.fill();
      g.font = '900 60px "DejaVu Sans", sans-serif'; g.fillStyle = '#ffd21a'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 12; g.fillText(tx, 0, 2); g.font = '800 32px "DejaVu Sans", sans-serif'; g.fillStyle = '#fff'; g.fillText(s[2], 0, 60); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillText('  ·  ' + s[3], g.measureText(s[2]).width, 60); g.restore(); }
    // Tacho
    const tacho = (t >= 10.8 && t < 15.2) ? Math.round(vAt(t) * 6.0) : (t >= 20.6 && t < 26.6) ? Math.round(vAt(t) * 9) : (t >= 33.6 && t < 37.9) ? Math.round(vAt(t) * 9.6) : (t >= 71.6 && t < 74.4) ? Math.round(vAt(t) * 6.4) : -1;
    if (tacho >= 0) { const a = 1; g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(6,30,48,0.6)'; g.beginPath(); g.roundRect(w - 330, 220, 270, 130, 22); g.fill(); g.restore(); txt(g, tacho + ' km/h', w - 195, 286, 60, '#ffffff'); }
    // Stufe 1
    if (t >= 11.6 && t < 14.4) { const a = seg(t, 11.6, 11.9) * (1 - seg(t, 14.1, 14.4)); pill(g, w / 2, 560, 'DU LÄUFST NOCH', a, '#ffd21a', 58); }
    // Stufe 2: 1 Tritt = 1 Umdrehung
    if (t >= 20.8 && t < 23.9) { const a = seg(t, 20.8, 21.1) * (1 - seg(t, 23.6, 23.9)); const x0 = dist(21.3), x1 = x0 + 2 * Math.PI * DRW; const A = proj(V(x0 + 0.62, 0.02, 0.6), w, h), B = proj(V(Math.min(x1, dist(t)) + 0.62, 0.02, 0.6), w, h); ruler(g, A[0], A[1] + 40, B[0], B[1] + 40, a, '1 TRITT = 2,5 m'); }
    // Stufe 3: 4 m pro Tritt, Sturz
    if (t >= 33.6 && t < 36.4) { const a = seg(t, 33.6, 33.9) * (1 - seg(t, 36.1, 36.4)); pill(g, w / 2, 1450, '1 TRITT = 4 m', a, '#ffd21a', 64); }
    if (t >= 34.8 && t < 36.6) { const a = seg(t, 34.8, 35.1) * (1 - seg(t, 36.3, 36.6)); const H1 = proj(V(rootX(t) - 1.0, 1.47, 0.2), w, h), H0 = proj(V(rootX(t) - 1.0, 0.0, 0.2), w, h); g.save(); g.globalAlpha = a; g.setLineDash([18, 14]); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(H0[0], H0[1]); g.lineTo(H1[0], H1[1]); g.moveTo(H1[0] - 30, H1[1]); g.lineTo(H1[0] + 220, H1[1]); g.stroke(); g.restore(); g.save(); g.globalAlpha = a; txt(g, '1,5 m', H0[0] + 20, (H0[1] + H1[1]) / 2, 54, '#fff', 'left'); g.restore(); }
    if (t >= 38.0 && t < 39.4) { const k = eBk(seg(t, 38.0, 38.2), 2); g.save(); g.translate(w / 2, 1300); g.rotate(-0.12); g.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k); g.globalAlpha = Math.min(1, k * 1.5) * (1 - seg(t, 39.1, 39.4)); txt(g, 'KOPFÜBER!', 0, 0, 110, '#ff5a3c'); g.restore(); }
    // Stufe 4: Übersetzung
    if (t >= 50.0 && t < 52.4) { const a = seg(t, 50.0, 50.3) * (1 - seg(t, 52.1, 52.4)); const rot = 44 / 18 * eIO(seg(t, 50.0, 52.2)); pill(g, w / 2, 520, '44 : 18', a, '#ffd21a', 66); pill(g, w / 2, 1440, '1 TRITT = ' + rot.toFixed(1).replace('.', ',') + ' UMDREHUNGEN', a, '#ffffff', 44); }
    if (t >= 52.6 && t < 55.3) { const a = seg(t, 52.6, 52.9) * (1 - seg(t, 55.0, 55.3)); pill(g, w / 2, 520, 'SICHERHEITSFAHRRAD', a, '#ffd21a', 52); }
    if (t >= 56.2 && t < 59.4) { const a = seg(t, 56.2, 56.5) * (1 - seg(t, 59.1, 59.4)); const H = proj(HAT.position.clone().add(V(0, 0.2, 0)), w, h); g.save(); g.globalAlpha = a; g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const yy = H[1] - 40 + i * 30; g.beginPath(); for (let j = 0; j <= 10; j++) { const xx = H[0] - 170 + j * 12; const y2 = yy + ((j + Math.floor(t * 30)) % 2 ? -10 : 10); j ? g.lineTo(xx, y2) : g.moveTo(xx, y2); } g.stroke(); g.beginPath(); for (let j = 0; j <= 10; j++) { const xx = H[0] + 50 + j * 12; const y2 = yy + ((j + Math.floor(t * 30)) % 2 ? 10 : -10); j ? g.lineTo(xx, y2) : g.moveTo(xx, y2); } g.stroke(); } g.restore(); pill(g, w / 2, 1450, 'KLAPPER-KLAPPER', a, '#ffffff', 52); }
    // Stufe 5
    if (t >= 59.6 && t < 63.0) { const a = seg(t, 59.6, 59.9) * (1 - seg(t, 62.7, 63.0)); pill(g, w / 2, 520, 'TIERARZT J. B. DUNLOP', a, '#ffd21a', 46); }
    if (t >= 66.7 && t < 68.6) { const a = seg(t, 66.7, 66.9) * (1 - seg(t, 68.3, 68.6)); const P = proj(V(dist(67.4) + P_FH.x, 0.06, 0), w, h); g.save(); g.globalAlpha = a; for (let i = -1; i <= 1; i++) { const k = (t * 3) % 1; arrow(g, P[0] + i * 70, P[1] + 10, P[0] + i * 70, P[1] - 90 - 30 * Math.sin(k * Math.PI), '#4fc3ff', 12); } g.restore(); pill(g, w / 2, 520, 'LUFT FEDERT', a, '#4fc3ff', 60); }
    // Payoff
    if (t >= 75.0 && t < 77.8) { const a = seg(t, 75.0, 75.3) * (1 - seg(t, 77.5, 77.8)); if (KID.visible) { const P = proj(KID.position.clone().add(V(0, 1.15, 0)), w, h); g.save(); g.globalAlpha = a; txt(g, 'LAUFRAD = 1817', Math.min(w - 260, Math.max(260, P[0])), Math.max(420, P[1] - 40), 56, '#ffd21a'); g.restore(); } }
    // Lichtblitz (Übergang Payoff hin und zurück)
    const fl = Math.max(Math.sin(seg(t, T.pay - 0.45, T.pay + 0.55) * Math.PI), Math.sin(seg(t, T.hero - 0.5, T.hero + 0.5) * Math.PI));
    if (fl > 0) { const gr = g.createRadialGradient(w / 2, h * 0.45, 10, w / 2, h * 0.45, h * 0.9); gr.addColorStop(0, `rgba(255,252,236,${fl})`); gr.addColorStop(1, `rgba(255,246,214,${fl * 0.85})`); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  };
}

// ================================================================ PRO FRAME
window.WARP = tau => tau < 1.8 ? tau * 2.48 / 1.8 : tau + 0.68;
const frameCfgOld = t => {
  apply(t);
  glowAt(t);
  const cam = camAt(t); const home = t >= T.pay && t < T.hero; // Straßenlicht
  scene.background = home ? skyTex : BG;
  STREET.visible = home; ground.visible = !home;
  const tg = V(...cam.t);
  key.intensity = home ? 0 : 60; rim.intensity = home ? 0 : 60; fill.intensity = home ? 0 : 0.4; hemi.intensity = home ? 0 : 0.45;
  key.position.copy(tg).add(V(-1.8, 2.6, 2.4)); key.target.position.copy(tg); rim.position.copy(tg).add(V(2.2, 1.6, -2.2)); rim.target.position.copy(tg); fill.position.copy(tg).add(V(2, 1.5, 3)); fill.target.position.copy(tg);
  sunD.intensity = home ? 3.0 : 0; streetHemi.intensity = home ? 0.9 : 0; scene.environmentIntensity = home ? 0.45 : 0.32;
  sunD.position.copy(ROOT.position).add(V(-6, 9, 5)); sunD.target.position.copy(ROOT.position);
  // Fokus auf Kameraziel
  bokeh.uniforms.focus.value = V(...cam.pos).distanceTo(tg); bokeh.uniforms.aperture.value = home ? 0.0008 : 0.0022;
  HAT.visible = false; SWEAT.forEach(d => d.visible = false);
  return { pos: cam.pos, t: cam.t, fov: cam.fov, overlay: overlay(t) };
};
window.frameCfg = tau => frameCfgOld(window.WARP(tau));
window.DURATION_OLD = window.DURATION; window.DURATION = window.DURATION - 0.68;
window.CAMDBG = camAt;
window.VIDEO_READY = true;
