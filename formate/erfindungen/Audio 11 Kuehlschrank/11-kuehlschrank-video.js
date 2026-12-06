// Erfindungen bauen #11 – Der Kühlschrank (nacherfunden). Zack-Stil, EINE durchgehende Kamerafahrt ohne Schnitt.
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { RoundedBoxGeometry as RBG } from 'three/addons/geometries/RoundedBoxGeometry.js';
const { THREE, scene, camera, renderer, canvasTex, composer, hemi } = window.dbg;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = x => Math.min(1, Math.max(0, x)), seg = (t, a, b) => cl((t - a) / (b - a));
const eIO = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eOut = x => 1 - Math.pow(1 - x, 3), eIn = x => x * x * x;
const sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
const eBk = (x, k = 1.2) => { x = cl(x); const c3 = k + 1; return 1 + c3 * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2); };
const lerp = (a, b, u) => a + (b - a) * u;
const bump = (t, a, b) => Math.sin(seg(t, a, b) * Math.PI);
const E = (rx = 0, ry = 0, rz = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'XYZ'));
const qFromTo = (a, b) => new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
const phys = o => new THREE.MeshPhysicalMaterial(o);
const mk = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (parent || scene).add(o); return o; };
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); if (parent !== null) (parent || scene).add(g); return g; };
const RB = (w, h, d, r = 0.004, s = 3) => new RBG(w, h, d, s, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
const UNITCYL = new THREE.CylinderGeometry(1, 1, 1, 12);
function rod(mat, r, parent) { const o = mk(UNITCYL, mat, parent); o.userData.r = r; return o; }
function setRod(o, a, b) { const d = b.clone().sub(a); const l = Math.max(1e-5, d.length()); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.copy(qFromTo(V(0, 1, 0), d)); o.scale.set(o.userData.r, l, o.userData.r); }
const W2 = (o, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return V(x, y, z).applyMatrix4(o.matrixWorld); };
function fly(t, t0, t1, from, to, k = 1.0, arc = 0.06) { const u = seg(t, t0, t1); const e = eBk(u, k); const p = from.clone().lerp(to, e); p.y += Math.sin(Math.min(1, u) * Math.PI) * arc; return p; }
let _s = 7; const rnd = () => (_s = (_s * 9301 + 49297) % 233280) / 233280;
// ================================================================ BÜHNE
const BG = canvasTex(512, 910, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * 0.42, 10, w / 2, h * 0.5, h * 0.62); gr.addColorStop(0, '#86e0f6'); gr.addColorStop(0.45, '#2a9fc8'); gr.addColorStop(1, '#06324f'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.02})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } });
scene.background = BG;
const key = new THREE.SpotLight('#fff0dc', 22, 8, 0.7, 0.85, 1.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 8; key.shadow.bias = -0.0002; key.shadow.normalBias = 0.01; key.shadow.camera.near = 0.2; scene.add(key, key.target);
const rim = new THREE.SpotLight('#a8e6ff', 22, 8, 0.7, 0.9, 1.2); scene.add(rim, rim.target);
const fill = new THREE.DirectionalLight('#ffffff', 0.4); scene.add(fill, fill.target);
const glowL = new THREE.PointLight('#ff7a2a', 0, 0.9, 2); scene.add(glowL);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.22 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const bokeh = new BokehPass(scene, camera, { focus: 0.5, aperture: 0.002, maxblur: 0.008 }); composer.insertPass(bokeh, composer.passes.length - 1);

// ================================================================ TEXTUREN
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
  const m = phys({ map: ctex(cc, o.rep), normalMap: (() => { const t = heightToNormal(hc, o.strength || 2.5); t.repeat.set(...(o.rep || [1, 1])); return t; })(), roughness: o.rough ?? 0.6, metalness: o.metal || 0, clearcoat: o.clear || 0, clearcoatRoughness: 0.4, color: '#ffffff' });
  m.userData.cc = cc; return m;
}
function woodMat(c1, c2, c3, seed, rough = 0.62) { let sd = seed; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280; const W = 1024, H = 256;
  const hc = canv(W, H, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); }); const hg = hc.getContext('2d');
  const cc = canv(W, H, g => { g.fillStyle = c1; g.fillRect(0, 0, W, H); const knots = [[r() * W, r() * H], [r() * W, r() * H]];
    for (let y = 0; y < H; y += 1) { const ph = y * 0.09 + Math.sin(y * 0.031) * 3; for (let x = 0; x < W; x += 4) { let dy = 0; for (const [kx, ky] of knots) { const dx = x - kx, dd = y - ky; const q = Math.exp(-(dx * dx) / 900 - (dd * dd) / 260); dy += q * 18 * Math.sign(dd || 1); } const rr = Math.pow(Math.abs(Math.sin(ph + dy * 0.09 + Math.sin(x * 0.004 + y * 0.01) * 0.6)), 7); if (rr > 0.25) { g.fillStyle = `rgba(${c3},${0.18 + rr * 0.42})`; g.fillRect(x, y, 4, 1); hg.fillStyle = `rgba(0,0,0,${0.25 + rr * 0.4})`; hg.fillRect(x, y, 4, 1); } } }
    for (let k = 0; k < 1400; k++) { const x = r() * W, y = r() * H, l = 20 + r() * 120; g.strokeStyle = r() > 0.5 ? `rgba(${c3},0.12)` : `rgba(255,230,190,0.07)`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (r() - 0.5) * 1.5); g.stroke(); hg.strokeStyle = 'rgba(0,0,0,0.12)'; hg.beginPath(); hg.moveTo(x, y); hg.lineTo(x + l, y); hg.stroke(); }
    for (const [kx, ky] of knots) { const gr = g.createRadialGradient(kx, ky, 1, kx, ky, 16); gr.addColorStop(0, `rgba(${c3},0.85)`); gr.addColorStop(1, `rgba(${c3},0)`); g.fillStyle = gr; g.beginPath(); g.ellipse(kx, ky, 22, 9, 0, 0, 7); g.fill(); }
    const vg = g.createLinearGradient(0, 0, 0, H); vg.addColorStop(0, c2); vg.addColorStop(0.5, 'rgba(0,0,0,0)'); vg.addColorStop(1, c2); g.globalAlpha = 0.35; g.fillStyle = vg; g.fillRect(0, 0, W, H); g.globalAlpha = 1; });
  const mapL = ctex(cc, [1, 1]), norL = heightToNormal(hc, 2.2); const rc = canv(256, 64, g => { g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, 256, 64); for (let k = 0; k < 600; k++) { g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0.1)`; g.fillRect(r() * 256, r() * 64, 6, 1); } }); const roughL = ctex(rc, [1, 1], false);
  const L = phys({ map: mapL, normalMap: norL, roughnessMap: roughL, roughness: rough, clearcoat: 0.25, clearcoatRoughness: 0.55, color: '#ffffff' });
  const rot = t => { const c = t.clone(); c.center.set(0.5, 0.5); c.rotation = Math.PI / 2; c.needsUpdate = true; return c; };
  const C = phys({ map: rot(mapL), normalMap: rot(norL), roughnessMap: rot(roughL), roughness: rough, clearcoat: 0.25, clearcoatRoughness: 0.55, color: '#ffffff' });
  return [L, C]; }
function scratchMaps(seed, rep = [1, 1]) { let sd = seed; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280; const S = 512;
  const hc = canv(S, S, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); for (let k = 0; k < 900; k++) { const x = r() * S, y = r() * S, a = r() * Math.PI, l = 4 + r() * 40; g.strokeStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0.35)`; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
  const rc = canv(S, S, g => { g.fillStyle = '#5a5a5a'; g.fillRect(0, 0, S, S); for (let k = 0; k < 2200; k++) { g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0.08)`; g.beginPath(); g.arc(r() * S, r() * S, 2 + r() * 10, 0, 7); g.fill(); } g.globalAlpha = 0.4; g.drawImage(hc, 0, 0); g.globalAlpha = 1; });
  const n = heightToNormal(hc, 1.2); n.repeat.set(...rep); return { normalMap: n, roughnessMap: ctex(rc, rep, false) }; }

// ================================================================ MATERIALIEN
const brushed = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9aa0a6'; g.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { const v = 130 + rnd() * 90; g.strokeStyle = `rgba(${v},${v},${v + 4},0.35)`; g.beginPath(); const y = rnd() * h; g.moveTo(0, y); g.lineTo(w, y + rnd() * 2 - 1); g.stroke(); } });
const chrome = phys({ color: '#e8ecf0', metalness: 1, roughness: 0.14 });
const zinc = phys({ color: '#c9d1d8', metalness: 1, roughness: 0.35, map: brushed });
const steel = phys({ color: '#8d949b', metalness: 1, roughness: 0.32, map: brushed });
const blackM = phys({ color: '#141518', roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.25 });
const brass = phys({ color: '#d6a84a', metalness: 1, roughness: 0.28 });
const copper = phys({ color: '#d9774a', metalness: 1, roughness: 0.3 });
const mustard = phys({ color: '#e2a91c', roughness: 0.4, clearcoat: 0.5 });
for (const [m, sd, rough] of [[chrome, 3, 0.2], [brass, 7, 0.34], [blackM, 13, 0.42], [mustard, 17, 0.45], [steel, 19, 0.36], [zinc, 23, 0.4], [copper, 29, 0.36]]) { const s2 = scratchMaps(sd, [2, 2]); m.normalMap = s2.normalMap; m.normalScale = new THREE.Vector2(0.35, 0.35); m.roughnessMap = s2.roughnessMap; m.roughness = rough * 1.6; m.needsUpdate = true; }
const [woodM, woodMC] = woodMat('#7a5232', '#4a2e18', '58,32,14', 5);
const [woodDark, woodDarkC] = woodMat('#5a3a22', '#2e1c0e', '34,18,8', 11);
const ironM = procMat({ base: '#3d3a37', spots: 6000, spotSize: 1.4, strength: 2, rough: 0.7, metal: 0.6, seed: 9, extra: (g, w, h) => { for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(120,60,25,${0.05 + rnd() * 0.12})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 6 + rnd() * 30, 0, 7); g.fill(); } } });
const castIron = procMat({ base: '#2a2826', spots: 9000, spotSize: 1.6, strength: 3, rough: 0.8, metal: 0.5, seed: 33 });
const redPaint = procMat({ base: '#c71f26', spots: 9000, spotSize: 0.8, light: 'rgba(255,255,255,0.03)', dark: 'rgba(0,0,0,0.04)', strength: 0.5, rough: 0.3, clear: 0.9, seed: 23 });
const bakelite = procMat({ base: '#3a2216', spots: 7000, spotSize: 1.2, light: 'rgba(255,200,150,0.05)', dark: 'rgba(0,0,0,0.1)', strength: 0.6, rough: 0.25, clear: 1, seed: 41 });
const rubberM = procMat({ base: '#1d1d1f', spots: 3000, spotSize: 1.4, strength: 1.2, rough: 0.92, seed: 17 });
// Draht: Eisen (dunkel) und Nickel-Chrom (silbrig) – mit Glühen über emissive
const ironWire = phys({ color: '#4d4a47', metalness: 0.85, roughness: 0.5, emissive: '#000000' });
const nicrWire = phys({ color: '#c8ccd2', metalness: 1, roughness: 0.26, emissive: '#000000' });
const forkWire = phys({ color: '#5a5754', metalness: 0.85, roughness: 0.42 });
// Glimmer: geschichtet, bernstein, schimmernd
const micaM = procMat({ base: '#5e4426', spots: 6000, spotSize: 2.4, light: 'rgba(255,225,170,0.16)', dark: 'rgba(30,15,5,0.18)', strength: 1.8, rough: 0.22, metal: 0.45, clear: 1, seed: 51,
  extra: (g, w, h, hg, r) => { for (let k = 0; k < 160; k++) { const x = r() * w, y = r() * h; g.strokeStyle = `rgba(255,225,170,${0.12 + r() * 0.2})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) g.lineTo(x + (r() - 0.5) * 80, y + (r() - 0.5) * 80); g.stroke(); hg.strokeStyle = 'rgba(255,255,255,0.25)'; hg.beginPath(); hg.moveTo(x, y); hg.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 60); hg.stroke(); } } });
micaM.iridescence = 0.7; micaM.iridescenceIOR = 1.5; micaM.map.repeat.set(3, 3); micaM.normalMap.repeat.set(3, 3);
// Stoffkabel (geflochten)
const clothM = (() => { const S = 256; const hc = canv(S, S, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); for (let y = -S; y < 2 * S; y += 16) { g.strokeStyle = '#d0d0d0'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, y); g.lineTo(S, y + S * 0.5); g.stroke(); g.strokeStyle = '#303030'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y + 8); g.lineTo(S, y + 8 + S * 0.5); g.stroke(); } });
  const cc = canv(S, S, g => { g.fillStyle = '#7a2a1c'; g.fillRect(0, 0, S, S); for (let y = -S; y < 2 * S; y += 32) { g.strokeStyle = '#c9a05a'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, y); g.lineTo(S, y + S * 0.5); g.stroke(); } for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(${rnd() > 0.5 ? 255 : 0},${rnd() > 0.5 ? 220 : 0},150,0.06)`; g.fillRect(rnd() * S, rnd() * S, 2, 2); } });
  const n = heightToNormal(hc, 1.2); n.repeat.set(14, 1); return phys({ map: ctex(cc, [14, 1]), normalMap: n, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.85, color: '#ffffff', emissive: '#000000' }); })();
function glowify(g) { const ms = []; g.traverse(o => { if (o.isMesh && o.material && o.material.emissive && !o.userData.noGlow) { o.material = o.material.clone(); ms.push(o.material); } }); g.userData.glowM = ms; }
function setGlow(g, k) { (g.userData.glowM || []).forEach(m => { m.emissive.set('#ffd21a'); m.emissiveIntensity = k * 0.22; }); }
function makeScrew(len = 0.012, d = 0.003, mat = zinc) { const g = grp(null); const r = d / 2;
  mk(new THREE.CylinderGeometry(r * 2.0, r * 0.95, r * 1.4, 20), mat, g, 0, -r * 0.7, 0);
  mk(new THREE.BoxGeometry(r * 2.4, r * 0.6, r * 0.45), blackM, g, 0, -r * 0.2, 0); mk(new THREE.BoxGeometry(r * 0.45, r * 0.6, r * 2.4), blackM, g, 0, -r * 0.2, 0);
  mk(new THREE.CylinderGeometry(r * 0.72, r * 0.72, len, 10), mat, g, 0, -r * 1.4 - len / 2, 0);
  const pts = []; const turns = len / (r * 0.9); for (let i = 0; i <= turns * 16; i++) { const a = i / 16 * Math.PI * 2; pts.push(V(Math.cos(a) * r * 0.85, -r * 1.6 - i / 16 * r * 0.9, Math.sin(a) * r * 0.85)); }
  mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.ceil(turns * 16), r * 0.22, 4), mat, g); g.traverse(o => o.castShadow = false); return g; }
function makeWasher(r = 0.004, mat = zinc) { const o = mk(new THREE.TorusGeometry(r, r * 0.32, 6, 18), mat, null); o.scale.z = 0.5; o.castShadow = false; return o; }
// Tube, die per drawRange wächst
function growTube(curve, segs, r, mat, parent, rad = 6) { const g = new THREE.TubeGeometry(curve, segs, r, rad, false); const m = mk(g, mat, parent); m.userData.N = g.index.count; m.userData.step = rad * 6; m.userData.curve = curve; m.castShadow = false; return m; }
function grow(m, u, u0 = 0) { const st = m.userData.step, N = m.userData.N; const a = Math.floor(N * cl(u0) / st) * st, b = Math.floor(N * cl(u) / st) * st; m.geometry.setDrawRange(a, Math.max(0, b - a)); m.visible = b > a; }
function polyCurve(pts, rad = 0.002) { // Polylinie mit abgerundeten Ecken -> dichte Punkte -> CatmullRom
  const out = []; for (let i = 0; i < pts.length; i++) { const p = pts[i]; if (i === 0 || i === pts.length - 1) { out.push(p.clone()); continue; } const a = pts[i - 1], c = pts[i + 1]; const da = a.clone().sub(p), dc = c.clone().sub(p); const ra = Math.min(rad, da.length() * 0.45), rc = Math.min(rad, dc.length() * 0.45); const A = p.clone().add(da.normalize().multiplyScalar(ra)), C = p.clone().add(dc.normalize().multiplyScalar(rc)); for (let k = 0; k <= 4; k++) { const u = k / 4; const q = A.clone().multiplyScalar((1 - u) * (1 - u)).add(p.clone().multiplyScalar(2 * u * (1 - u))).add(C.clone().multiplyScalar(u * u)); out.push(q); } }
  const dense = []; for (let i = 0; i < out.length - 1; i++) { const a = out[i], b = out[i + 1]; const n = Math.max(1, Math.ceil(a.distanceTo(b) / 0.003)); for (let k = 0; k < n; k++) dense.push(a.clone().lerp(b, k / n)); } dense.push(out[out.length - 1]);
  return new THREE.CatmullRomCurve3(dense, false, 'catmullrom', 0.1); }

// Rauch, Funken
const puffTex = ctex(canv(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(0,0,0,0.04)'; g.beginPath(); g.arc(64 + (rnd() - 0.5) * 60, 64 + (rnd() - 0.5) * 60, 6 + rnd() * 14, 0, 7); g.fill(); } }));
const puff = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#5d5d62', transparent: true, opacity: 0, depthWrite: false })); s.renderOrder = 5; s.visible = false; scene.add(s); return s; };
const SMOKE = []; for (let i = 0; i < 26; i++) SMOKE.push(puff());
const SPARKS = []; for (let i = 0; i < 24; i++) { const s = mk(new THREE.SphereGeometry(0.0022, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffb347' }), scene); s.castShadow = s.receiveShadow = false; s.visible = false; SPARKS.push(s); }

// ======================================================================= #11 KÜHLSCHRANK – Zeiten (Wortzeiten aus Scribe)
const T = { s2: 12.6, s3: 28.64, s4: 43.84, s5: 52.48, pay: 57.55, hero: 60.65 };
window.DURATION = 63.6; // letztes Wort endet 63.44 (Video endet mit dem letzten Wort)
const W = 0.24, H = 0.34, D = 0.22, TH = 0.012, YB = 0.12, YC = YB + H / 2;
const IX = W / 2 - TH, IY0 = YB + TH, IY1 = YB + H - TH, IZ0 = -D / 2 + TH, ZF = D / 2;
const INS = 0.016, LX = IX - INS, LY0 = IY0 + INS, LY1 = IY1 - INS, LZ0 = IZ0 + INS;
const CY = LY1 - 0.012; // Höhe der Kupferschlange
const MORE_SMOKE = []; for (let i = 0; i < 40; i++) MORE_SMOKE.push(puff());
const COLD = []; for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#bfe8ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); s.renderOrder = 7; s.visible = false; scene.add(s); COLD.push(s); }
function sparkBurst(t, t0, p, n = 10, sp = 0.2, life = 0.5) { for (let k = 0; k < n; k++) { const s = SPARKS[k % SPARKS.length]; const age = t - t0 - (k % 4) * 0.02; if (age < 0 || age > life) continue; s.visible = true; const a = k * 2.399, el = 0.3 + (k % 5) * 0.18; const v = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)).multiplyScalar(sp * (0.6 + (k % 3) * 0.25)); s.position.copy(p).addScaledVector(v, age).add(V(0, -1.2 * age * age, 0)); s.scale.setScalar(1.2 * (1 - age / life) + 0.1); } }
const win = (t, a, b, f = 0.3) => seg(t, a, a + f) * (1 - seg(t, b - f, b));
function integ(f, t) { let s = 0; const dt = 1 / 120; for (let x = 0; x < t; x += dt) s += f(x) * dt; return s; }

// ---------------------------------------------------------------- Materialien
const [pineM, pineC] = woodMat('#b8864f', '#7a5129', '92,56,24', 71);
const [pineM2] = woodMat('#ad7d48', '#6e4723', '86,50,20', 83);
const sawM = procMat({ base: '#d9b47a', spots: 14000, spotSize: 1.6, light: 'rgba(255,240,200,0.18)', dark: 'rgba(110,70,30,0.22)', strength: 3, rough: 0.95, seed: 301 });
const bagM = procMat({ base: '#b48a58', spots: 5000, spotSize: 1.4, strength: 1.2, rough: 0.9, seed: 303, extra: (g, w, h) => { g.fillStyle = 'rgba(60,35,15,0.8)'; g.font = 'bold 64px sans-serif'; g.save(); g.translate(w * 0.5, h * 0.5); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.fillText('SÄGEMEHL', 0, 20); g.restore(); } });
const linerM = phys({ color: '#e2e6ea', metalness: 0.35, roughness: 0.42, map: brushed, side: THREE.DoubleSide }); { const s2 = scratchMaps(311, [2, 2]); linerM.normalMap = s2.normalMap; linerM.normalScale = new THREE.Vector2(0.3, 0.3); linerM.roughnessMap = s2.roughnessMap; }
const iceM = procMat({ base: '#a9dcff', spots: 1500, spotSize: 2.5, light: 'rgba(255,255,255,0.35)', dark: 'rgba(40,120,190,0.15)', strength: 2.2, rough: 0.05, clear: 1, seed: 313 }); iceM.transparent = true; iceM.opacity = 0.55; iceM.emissive = new THREE.Color('#3fa0e0'); iceM.emissiveIntensity = 0.28; iceM.metalness = 0.1; iceM.depthWrite = false;
const waterM = phys({ color: '#5aa8dc', roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.45, clearcoat: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const glassM2 = phys({ color: '#eef8ff', roughness: 0.05, transparent: true, opacity: 0.32, clearcoat: 1, depthWrite: false });
const milkM = phys({ color: '#fbfbf6', roughness: 0.35, clearcoat: 0.3 });
const greenGlass = phys({ color: '#3fae5a', roughness: 0.06, transparent: true, opacity: 0.62, clearcoat: 1, depthWrite: false });
const limoM = phys({ color: '#ffb52e', roughness: 0.2, emissive: '#ff9a10', emissiveIntensity: 0.15 });
const copperX = phys({ color: '#d9774a', metalness: 1, roughness: 0.3, transparent: true, opacity: 1, emissive: '#000000' }); { const s2 = scratchMaps(321, [6, 1]); copperX.normalMap = s2.normalMap; copperX.normalScale = new THREE.Vector2(0.3, 0.3); copperX.roughnessMap = s2.roughnessMap; copperX.roughness = 0.45; }
const condX = phys({ color: '#26282c', metalness: 0.6, roughness: 0.45, transparent: true, opacity: 1, emissive: '#000000' });
const liqM = new THREE.MeshBasicMaterial({ color: '#3fb6ff', transparent: true, opacity: 0.95 });
const beadM = new THREE.MeshBasicMaterial({ color: '#ffffff' });
const bluePaint = procMat({ base: '#2d6fd6', spots: 6000, spotSize: 0.8, strength: 0.5, rough: 0.35, clear: 0.8, seed: 331, extra: (g, w, h) => { g.fillStyle = '#f4f4f4'; g.fillRect(0, h * 0.36, w, h * 0.3); g.fillStyle = '#1b2a44'; for (const x0 of [0.02, 0.52]) { g.font = 'bold 34px sans-serif'; g.fillText('KÄLTEMITTEL', w * x0, h * 0.5); g.font = 'bold 30px sans-serif'; g.fillText('SIEDET −26 °C', w * (x0 + 0.02), h * 0.61); } } });
const whitePl = procMat({ base: '#ecebe6', spots: 3000, spotSize: 1, strength: 0.4, rough: 0.4, clear: 0.5, seed: 341 });
const sealM = procMat({ base: '#5b5f63', spots: 3000, spotSize: 1, strength: 1, rough: 0.85, seed: 351 });
const magM = phys({ color: '#2a2c30', metalness: 0.5, roughness: 0.5, emissive: '#000000' });
const motorM = procMat({ base: '#2f6a8a', spots: 8000, spotSize: 0.9, light: 'rgba(255,255,255,0.04)', dark: 'rgba(0,0,0,0.08)', strength: 0.7, rough: 0.35, clear: 0.8, seed: 361 });
const redPl = procMat({ base: '#d42a22', spots: 4000, spotSize: 0.8, strength: 0.5, rough: 0.35, clear: 0.7, seed: 223 });
const hotM = castIron.clone(); hotM.emissive = new THREE.Color('#ff3a08'); hotM.emissiveIntensity = 0;

// ---------------------------------------------------------------- KISTE (Bretter)
const BOT = mk(RB(2 * IX, TH, D, 0.002), pineM, scene); const LEFT = mk(RB(TH, H, D, 0.002), pineC, scene); const RIGHT = mk(RB(TH, H, D, 0.002), pineC, scene);
const BACK = mk(RB(2 * IX, H - 2 * TH, TH, 0.002), pineM2, scene); const TOP = mk(RB(2 * IX, TH, D, 0.002), pineM, scene);
const HOME = { BOT: V(0, YB + TH / 2, 0), LEFT: V(-W / 2 + TH / 2, YC, 0), RIGHT: V(W / 2 - TH / 2, YC, 0), BACK: V(0, YC, -D / 2 + TH / 2), TOP: V(0, YB + H - TH / 2, 0) };
// Nägel
function makeNail() { const g = grp(null); mk(new THREE.CylinderGeometry(0.0028, 0.0028, 0.0012, 16), steel, g, 0, -0.0006, 0); mk(new THREE.CylinderGeometry(0.0011, 0.0011, 0.026, 8), steel, g, 0, -0.0132, 0); mk(new THREE.ConeGeometry(0.0011, 0.004, 8), steel, g, 0, -0.0282, 0).rotation.x = Math.PI; g.traverse(o => o.castShadow = false); scene.add(g); return g; }
const NAILS = [
  { p: V(-W / 2 - 0.0006, YB + TH / 2, 0.065), d: V(1, 0, 0), h: 0.70 }, { p: V(-W / 2 - 0.0006, YB + TH / 2, -0.04), d: V(1, 0, 0), h: 0.98 }, { p: V(-W / 2 - 0.0006, 0.31, -D / 2 + TH / 2), d: V(1, 0, 0), h: 1.30 },
  { p: V(W / 2 + 0.0006, 0.31, -D / 2 + TH / 2), d: V(-1, 0, 0), h: 1.92 }, { p: V(W / 2 + 0.0006, YB + TH / 2, -0.04), d: V(-1, 0, 0), h: 2.20 }, { p: V(W / 2 + 0.0006, YB + TH / 2, 0.065), d: V(-1, 0, 0), h: 2.48 }];
NAILS.forEach(n => n.o = makeNail());
// Hammer (Ursprung = Handgelenk-Pivot, Kopf bei z = -HL, Schlagfläche +x)
const HL = 0.17; const HAMMER = grp();
{ const hd = grp(HAMMER, 0, HL, 0); const f = mk(new THREE.CylinderGeometry(0.0105, 0.0105, 0.032, 20), steel, hd, 0.014, 0, 0); f.rotation.z = Math.PI / 2; mk(new THREE.CylinderGeometry(0.0118, 0.0118, 0.004, 20), chrome, hd, 0.031, 0, 0).rotation.z = Math.PI / 2;
  mk(RB(0.02, 0.022, 0.02, 0.003), steel, hd, -0.004, 0, 0); for (const s of [-1, 1]) { const c = mk(RB(0.04, 0.007, 0.006, 0.002), steel, hd, -0.03, 0, s * 0.005); c.rotation.z = 0.0; c.rotation.y = s * 0.12; }
  const hdl = rod(pineC, 0.006, HAMMER); setRod(hdl, V(0, HL - 0.01, 0), V(0, -0.03, 0)); const gr = rod(rubberM, 0.0072, HAMMER); setRod(gr, V(0, 0.05, 0), V(0, -0.035, 0)); }
function hamPivot(n) { const head = n.p.clone().addScaledVector(n.d, -0.0006 - 0.031); return head.add(V(0, -HL, 0)); }

// Blech-Innenwand (offen nach vorne) + Blende vorne
const LINER = grp(); { const th = 0.0015, w = 2 * LX, h = LY1 - LY0, d = ZF - LZ0 - 0.006, zc = (ZF + LZ0) / 2 - 0.003;
  mk(new THREE.BoxGeometry(w, h, th), linerM, LINER, 0, 0, LZ0 - zc); for (const s of [-1, 1]) { mk(new THREE.BoxGeometry(th, h, d), linerM, LINER, s * LX, 0, 0); mk(new THREE.BoxGeometry(w, th, d), linerM, LINER, 0, s * h / 2, 0); }
  const fz = ZF - 0.0012 - zc; for (const s of [-1, 1]) { mk(new THREE.BoxGeometry(INS, IY1 - IY0, 0.002), linerM, LINER, s * (LX + INS / 2), 0, fz); mk(new THREE.BoxGeometry(2 * IX, INS, 0.002), linerM, LINER, 0, s * (h / 2 + INS / 2), fz); }
  LINER.userData.home = V(0, (LY0 + LY1) / 2, zc); }
// Sägemehl in den Spalten (wächst in y)
const sawGeo = (w, d) => { const g = new THREE.BoxGeometry(w, 1, d); g.translate(0, 0.5, 0); return g; };
const SAW = [mk(sawGeo(INS - 0.002, ZF - IZ0 - 0.004), sawM, scene, -(LX + INS / 2), IY0, (ZF + IZ0) / 2 - 0.002), mk(sawGeo(INS - 0.002, ZF - IZ0 - 0.004), sawM, scene, LX + INS / 2, IY0, (ZF + IZ0) / 2 - 0.002), mk(sawGeo(2 * LX, INS - 0.002), sawM, scene, 0, IY0, (LZ0 + IZ0) / 2)];
SAW.forEach(s => s.castShadow = false);
const SACK = grp(); { const b = mk(RB(0.09, 0.13, 0.05, 0.012), bagM, SACK, 0, 0.065, 0); const top = mk(RB(0.07, 0.02, 0.012, 0.004), bagM, SACK, 0, 0.003, 0); }
const GRAINS = []; for (let i = 0; i < 60; i++) { const o = mk(new THREE.BoxGeometry(0.0045, 0.0026, 0.0038), sawM, scene); o.castShadow = false; GRAINS.push(o); }
// Gitterrost + Eis + Milch + Tropfen + Pfütze
const SHELF_Y = 0.335; const SHELF = grp(); { for (let i = 0; i < 9; i++) { const r = rod(chrome, 0.0012, SHELF); setRod(r, V(-0.084 + i * 0.021, 0, LZ0 + 0.003), V(-0.084 + i * 0.021, 0, ZF - 0.008)); } for (const z of [LZ0 + 0.006, 0.0, ZF - 0.012]) { const r = rod(chrome, 0.0014, SHELF); setRod(r, V(-LX + 0.001, 0, z), V(LX - 0.001, 0, z)); } }
const ICE = mk(RB(0.1, 0.07, 0.095, 0.008), iceM, scene); ICE.renderOrder = 4; ICE.castShadow = false;
const MILK = grp(); { const pr = []; for (let i = 0; i <= 16; i++) { const u = i / 16; const y = u * 0.11; let r = 0.024; if (y > 0.07) r = 0.024 - (y - 0.07) / 0.03 * 0.012; if (y > 0.1) r = 0.012; pr.push(new THREE.Vector2(r, y)); } const gl = mk(new THREE.LatheGeometry(pr, 28), glassM2, MILK); gl.renderOrder = 5; gl.castShadow = false;
  mk(new THREE.CylinderGeometry(0.0225, 0.0225, 0.068, 28), milkM, MILK, 0, 0.035, 0); mk(new THREE.CylinderGeometry(0.0126, 0.0126, 0.006, 20), phys({ color: '#3a7bd5', metalness: 0.8, roughness: 0.3 }), MILK, 0, 0.112, 0);
  const lab = mk(new THREE.CylinderGeometry(0.0243, 0.0243, 0.028, 28, 1, true), procMat({ base: '#ffffff', spots: 500, strength: 0.2, rough: 0.6, seed: 371, extra: (g, w, h) => { g.fillStyle = '#2f6fd6'; g.fillRect(0, 0, w, h * 0.25); g.fillRect(0, h * 0.75, w, h * 0.25); g.fillStyle = '#2f6fd6'; g.font = 'bold 84px sans-serif'; g.fillText('MILCH', w * 0.04, h * 0.64); g.fillText('MILCH', w * 0.54, h * 0.64); } }), MILK, 0, 0.04, 0); lab.castShadow = false; }
const DROPS = []; for (let i = 0; i < 10; i++) { const o = mk(new THREE.SphereGeometry(0.0022, 8, 6), waterM, scene); o.scale.y = 1.4; o.castShadow = false; DROPS.push(o); }
const PUDDLE = mk(new THREE.CircleGeometry(1, 40), waterM, scene); PUDDLE.rotation.x = -Math.PI / 2; PUDDLE.castShadow = false;

// ---------------------------------------------------------------- STUFE 2: Kupferschlange
const XS = [-0.075, -0.045, -0.015, 0.015, 0.045, 0.075], ZB = LZ0 + 0.012, ZFR = ZF - 0.026;
const coilPts = []; XS.forEach((x, i) => { const a = i % 2 ? ZFR : ZB, b = i % 2 ? ZB : ZFR; coilPts.push(V(x, CY, a), V(x, CY, b)); });
const COIL_C = polyCurve(coilPts, 0.0135);
const COIL = growTube(COIL_C, 500, 0.0032, copperX, scene, 10); const COIL_L = growTube(COIL_C, 500, 0.0021, liqM, scene, 6); COIL_L.renderOrder = 3;
const STUB_IN_C = polyCurve([V(XS[0], CY, ZB), V(XS[0], CY, ZB - 0.004), V(XS[0], CY, -0.16)]), STUB_OUT_C = polyCurve([V(XS[5], CY, ZB), V(XS[5], CY, ZB - 0.004), V(XS[5], CY, -0.16)]);
const STUB_IN = growTube(STUB_IN_C, 30, 0.0032, copperX, scene, 10), STUB_OUT = growTube(STUB_OUT_C, 30, 0.0032, copperX, scene, 10); const STUB_IN_L = growTube(STUB_IN_C, 30, 0.0021, liqM, scene, 6);
const ROLL = grp(); { for (let i = 0; i < 4; i++) { const o = mk(new THREE.TorusGeometry(0.016, 0.0032, 8, 32), copperX, ROLL, 0, 0, -0.0075 + i * 0.005); } }
const CLAMPS = [XS[0], XS[2], XS[4]].map(x => { const g = grp(); const u = mk(new THREE.TorusGeometry(0.0043, 0.0009, 6, 16, Math.PI), zinc, g); u.rotation.z = Math.PI; mk(new THREE.BoxGeometry(0.011, 0.0012, 0.008), zinc, g, 0.0098, 0.0115 - 0.012 + 0.0043 + 0.002, 0); return { g, x, s: makeScrew(0.007, 0.0024, zinc) }; });
CLAMPS.forEach(c => scene.add(c.s));
const BOTTLE = grp(); { mk(new THREE.CylinderGeometry(0.03, 0.03, 0.11, 28), bluePaint, BOTTLE, 0, 0.055, 0); mk(new THREE.SphereGeometry(0.03, 24, 12, 0, 7, 0, Math.PI / 2), bluePaint, BOTTLE, 0, 0.11, 0); mk(new THREE.CylinderGeometry(0.007, 0.009, 0.02, 14), brass, BOTTLE, 0, 0.148, 0); const k = mk(new THREE.CylinderGeometry(0.012, 0.012, 0.004, 16), redPl, BOTTLE, 0, 0.158, 0); }
const BOTTLE_HOME = V(-0.2, 0.29, -0.14);
const HOSE_C = polyCurve([V(-0.2, 0.452, -0.14), V(-0.19, 0.48, -0.15), V(-0.12, 0.46, -0.175), V(XS[0], CY, -0.175), V(XS[0], CY, -0.16)], 0.014); const HOSE = growTube(HOSE_C, 40, 0.0035, rubberM, scene, 8);
const BUBBLES = []; for (let i = 0; i < 18; i++) { const o = mk(new THREE.SphereGeometry(0.0016, 8, 6), beadM, scene); o.castShadow = false; o.renderOrder = 6; BUBBLES.push(o); }

// ---------------------------------------------------------------- STUFE 3: Pumpe + Rohrgitter + Kapillare
const PB = V(0.0, 0.17, -0.215); const PUMP = grp(); const HOT = [];
{ mk(RB(0.064, 0.04, 0.05, 0.004), castIron, PUMP, 0, 0, 0); const cyl = mk(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 24), hotM, PUMP, 0, 0.05, 0); cyl.userData.noGlow = true; HOT.push(cyl);
  for (let i = 0; i < 5; i++) { const f = mk(new THREE.CylinderGeometry(0.026, 0.026, 0.003, 24), hotM, PUMP, 0, 0.03 + i * 0.01, 0); f.userData.noGlow = true; }
  const hd = mk(RB(0.05, 0.014, 0.05, 0.003), hotM, PUMP, 0, 0.087, 0); hd.userData.noGlow = true; for (const s of [-1, 1]) mk(new THREE.CylinderGeometry(0.0045, 0.0045, 0.012, 12), brass, PUMP, s * 0.014, 0.099, 0);
  for (const [x, z] of [[-0.02, -0.018], [0.02, -0.018], [-0.02, 0.018], [0.02, 0.018]]) mk(new THREE.CylinderGeometry(0.0028, 0.0028, 0.004, 6), zinc, PUMP, x, 0.096, z);
  const sh = rod(chrome, 0.0035, PUMP); setRod(sh, V(-0.034, -0.005, 0), V(0.08, -0.005, 0)); }
const FW = grp(); { const rim = mk(new THREE.TorusGeometry(0.04, 0.0045, 10, 40), castIron, FW); rim.rotation.y = Math.PI / 2; const hub = mk(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 16), castIron, FW); hub.rotation.z = Math.PI / 2; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const r = rod(castIron, 0.0028, FW); setRod(r, V(0, 0, 0), V(0, Math.cos(a) * 0.038, Math.sin(a) * 0.038)); } mk(new THREE.CylinderGeometry(0.0035, 0.0035, 0.01, 10), chrome, FW, 0.006, 0.032, 0).rotation.z = Math.PI / 2; }
const FW_HOME = PB.clone().add(V(0.075, -0.005, 0));
const CRANK = grp(); { const r = rod(pineC, 0.0055, CRANK); setRod(r, V(0, 0, 0), V(0.042, 0, 0)); mk(new THREE.SphereGeometry(0.0065, 12, 10), pineC, CRANK, 0.042, 0, 0); }
const PIN = V(0.075, PB.y + 0.1, PB.z), POUT = V(-0.014, PB.y + 0.1, PB.z); PIN.x = 0.014;
const SUCT_C = polyCurve([V(XS[5], CY, -0.16), V(XS[5], CY, -0.19), V(0.06, 0.33, -0.215), V(PIN.x, 0.30, -0.215), V(PIN.x, PIN.y + 0.004, -0.215)], 0.015); const SUCT = growTube(SUCT_C, 60, 0.0032, copperX, scene, 10);
const ROWS = [0.16, 0.20, 0.24, 0.28, 0.32, 0.36], ZC = -0.13;
const condPts = [V(POUT.x, POUT.y + 0.004, -0.215), V(POUT.x, 0.30, -0.215), V(-0.07, 0.24, -0.185), V(-0.108, 0.16, -0.15), V(-0.095, ROWS[0], ZC)];
ROWS.forEach((y, i) => { const a = i % 2 ? 0.095 : -0.095, b = i % 2 ? -0.095 : 0.095; if (i) condPts.push(V(a, y, ZC)); condPts.push(V(b, y, ZC)); });
const COND_C = polyCurve(condPts, 0.018); const COND = growTube(COND_C, 500, 0.0026, condX, scene, 8);
const WIRES = []; for (let i = 0; i < 9; i++) { const r = rod(steel, 0.0008, scene); r.castShadow = false; WIRES.push([r, -0.08 + i * 0.02]); }
const BRACK = [[-0.1, 0.17], [0.1, 0.17], [-0.1, 0.35], [0.1, 0.35]].map(([x, y]) => mk(new THREE.BoxGeometry(0.008, 0.008, 0.022), zinc, scene, x, y, -0.121));
const CAP_C = polyCurve([V(-0.095, ROWS[5], ZC), V(-0.112, 0.385, -0.138), V(-0.095, 0.412, -0.152), V(XS[0], CY, -0.16)], 0.012); const CAP = growTube(CAP_C, 60, 0.0016, copperX, scene, 8);
// Kreislauf-Perlen: Schlange -> Saugleitung -> Pumpe -> Gitter -> Kapillare
const LOOP = []; { const add = (c, n, c0, c1) => { for (let i = 0; i < n; i++) LOOP.push({ p: c.getPointAt(i / n), c: new THREE.Color(c0).lerp(new THREE.Color(c1), i / n) }); };
  add(COIL_C, 120, '#5ac8ff', '#9fe0ff'); add(SUCT_C, 20, '#9fe0ff', '#ffb070'); add(COND_C, 140, '#ff6a2a', '#5ac8ff'); add(CAP_C, 20, '#5ac8ff', '#5ac8ff'); }
const BEADS = []; for (let i = 0; i < 46; i++) { const o = mk(new THREE.SphereGeometry(0.0021, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff' }), scene); o.castShadow = false; o.renderOrder = 6; BEADS.push(o); }

// ---------------------------------------------------------------- STUFE 4: Motor + Riemen + Thermostat
const MO = V(-0.01, 0.15, -0.315); const MOTOR = grp(); const PULLEY = grp();
{ const b = mk(new THREE.CylinderGeometry(0.03, 0.03, 0.075, 28), motorM, MOTOR); b.rotation.z = Math.PI / 2; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const f = mk(new THREE.BoxGeometry(0.06, 0.004, 0.004), motorM, MOTOR, 0, Math.cos(a) * 0.031, Math.sin(a) * 0.031); f.rotation.x = a; }
  for (const s of [-1, 1]) { const c = mk(new THREE.CylinderGeometry(0.031, 0.031, 0.006, 28), castIron, MOTOR, s * 0.04, 0, 0); c.rotation.z = Math.PI / 2; }
  mk(RB(0.03, 0.016, 0.024, 0.003), castIron, MOTOR, 0, 0.036, 0); mk(RB(0.07, 0.006, 0.05, 0.002), castIron, MOTOR, 0, -0.033, 0); const sh = rod(chrome, 0.003, MOTOR); setRod(sh, V(0.04, 0, 0), V(0.088, 0, 0));
  const pl = mk(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 24), steel, PULLEY); pl.rotation.z = Math.PI / 2; mk(new THREE.BoxGeometry(0.011, 0.006, 0.004), redPl, PULLEY, 0.002, 0.009, 0); }
const PUL_HOME = MO.clone().add(V(0.085, 0, 0));
function hull(P) { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = []; for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of P.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); }
const BELT_X = FW_HOME.x; const beltPts = (() => { const P = []; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2; P.push([FW_HOME.z + Math.cos(a) * 0.0445, FW_HOME.y + Math.sin(a) * 0.0445]); P.push([PUL_HOME.z + Math.cos(a) * 0.0165, PUL_HOME.y + Math.sin(a) * 0.0165]); } const h = hull(P); const out = []; for (let i = 0; i <= h.length; i++) { const p = h[i % h.length]; out.push(V(BELT_X, p[1], p[0])); } return out; })();
const BELT = growTube(new THREE.CatmullRomCurve3(beltPts, false, 'catmullrom', 0.1), 200, 0.0028, rubberM, scene, 6);
const TSTAT = grp(); { mk(RB(0.012, 0.05, 0.036, 0.003), whitePl, TSTAT); const k = grp(TSTAT, -0.008, 0.006, 0); const kn = mk(new THREE.CylinderGeometry(0.009, 0.01, 0.006, 24), blackM, k); kn.rotation.z = Math.PI / 2; mk(new THREE.BoxGeometry(0.002, 0.008, 0.0016), whitePl, k, -0.0032, 0.004, 0); TSTAT.userData.knob = k;
  const sc = canv(128, 64, (g) => { g.fillStyle = '#ecebe6'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#1b5fd0'; g.font = 'bold 22px sans-serif'; g.fillText('1  2  3  4  5', 8, 56); }); const p = mk(new THREE.PlaneGeometry(0.03, 0.012), new THREE.MeshStandardMaterial({ map: ctex(sc), roughness: 0.6 }), TSTAT, -0.0062, -0.016, 0); p.rotation.y = -Math.PI / 2; }
const TS_HOME = V(LX - 0.0068, 0.25, 0.04);
const CABLE_C = polyCurve([V(LX - 0.004, 0.225, 0.04), V(LX - 0.004, LY0 + 0.004, 0.04), V(LX - 0.004, LY0 + 0.004, LZ0 + 0.004), V(0.085, LY0 + 0.004, -0.13), V(0.04, 0.2, -0.29), V(MO.x, MO.y + 0.045, MO.z)], 0.015); const CABLE = growTube(CABLE_C, 200, 0.0022, clothM, scene, 6);

// ---------------------------------------------------------------- TÜR + DICHTUNG + LICHT
const DOOR = grp(); const DOOR_HOME = V(-W / 2, YC, ZF + 0.0015);
{ mk(RB(W, H, TH, 0.002), pineM, DOOR, W / 2, 0, TH / 2); for (const y of [-0.11, 0.11]) { const b = mk(new THREE.CylinderGeometry(0.0042, 0.0042, 0.036, 14), brass, DOOR, -0.001, y, TH * 0.4); mk(new THREE.BoxGeometry(0.018, 0.034, 0.0015), brass, DOOR, 0.01, y, TH + 0.0008); }
  for (const y of [-0.05, 0.05]) { const s = rod(brass, 0.003, DOOR); setRod(s, V(W - 0.022, y, TH), V(W - 0.022, y, TH + 0.016)); } const hb = rod(brass, 0.0045, DOOR); setRod(hb, V(W - 0.022, -0.065, TH + 0.016), V(W - 0.022, 0.065, TH + 0.016)); }
const rectPath = (ins, z) => polyCurve([V(ins, H / 2 - ins, z), V(W - ins, H / 2 - ins, z), V(W - ins, -H / 2 + ins, z), V(ins, -H / 2 + ins, z), V(ins, H / 2 - ins - 0.0001, z)], 0.012);
const SEAL = growTube(rectPath(0.0105, -0.0035), 400, 0.0042, sealM, DOOR, 8); const MAG = growTube(rectPath(0.0105, -0.0096), 400, 0.0018, magM, DOOR, 6);
const BULB = mk(new THREE.SphereGeometry(0.008, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff6e0', emissive: '#fff1c8', emissiveIntensity: 0 }), scene, LX - 0.012, LY1 - 0.04, ZF - 0.03);
const lampL = new THREE.PointLight('#ffeccc', 0, 1.6, 1.6); scene.add(lampL);
// Limo
const LIMO = grp(); { const pr = []; for (let i = 0; i <= 18; i++) { const u = i / 18; const y = u * 0.13; let r = 0.021; if (y > 0.075) r = 0.021 - (y - 0.075) / 0.04 * 0.0115; if (y > 0.115) r = 0.0095; pr.push(new THREE.Vector2(r, y)); } const gl = mk(new THREE.LatheGeometry(pr, 28), greenGlass, LIMO); gl.renderOrder = 5; gl.castShadow = false;
  mk(new THREE.CylinderGeometry(0.0195, 0.0195, 0.07, 24), limoM, LIMO, 0, 0.036, 0); mk(new THREE.CylinderGeometry(0.0105, 0.0105, 0.008, 18), redPl, LIMO, 0, 0.133, 0);
  const lab = mk(new THREE.CylinderGeometry(0.0213, 0.0213, 0.032, 28, 1, true), procMat({ base: '#ffd23f', spots: 500, strength: 0.2, rough: 0.5, seed: 381, extra: (g, w, h) => { g.fillStyle = '#e8402a'; g.font = 'bold 96px sans-serif'; g.fillText('LIMO', w * 0.06, h * 0.68); g.fillText('LIMO', w * 0.56, h * 0.68); } }), LIMO, 0, 0.045, 0); lab.castShadow = false;
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, y = 0.01 + rnd() * 0.07; const d = mk(new THREE.SphereGeometry(0.0012 + rnd() * 0.0012, 6, 5), waterM, LIMO, Math.cos(a) * 0.0215, y, Math.sin(a) * 0.0215); d.castShadow = false; } }

// ---------------------------------------------------------------- PAYOFF: Küche um Mitternacht
const KITCHEN = grp(); KITCHEN.visible = false;
const moon = new THREE.DirectionalLight('#8fb0ff', 0); moon.position.set(0.9, 1.2, 0.6); scene.add(moon); const kHemi = new THREE.HemisphereLight('#3a4f80', '#1a1410', 0); scene.add(kHemi);
{ const stone = procMat({ base: '#3c3f44', spots: 9000, spotSize: 1.2, light: 'rgba(255,255,255,0.08)', dark: 'rgba(0,0,0,0.2)', strength: 1, rough: 0.35, clear: 0.6, seed: 391, rep: [3, 1] });
  mk(RB(2.6, 0.04, 0.95, 0.006), stone, KITCHEN, 0.2, YB - 0.02, -0.08);
  const cab = procMat({ base: '#5f7fa0', spots: 4000, spotSize: 1, strength: 0.5, rough: 0.5, clear: 0.3, seed: 393 }); mk(RB(2.6, 0.8, 0.9, 0.004), cab, KITCHEN, 0.2, YB - 0.44, -0.1);
  for (let i = -3; i <= 4; i++) { mk(RB(0.004, 0.76, 0.004, 0.001), blackM, KITCHEN, i * 0.32 + 0.04, YB - 0.44, 0.352); const hb = rod(chrome, 0.004, KITCHEN); setRod(hb, V(i * 0.32 + 0.13, YB - 0.08, 0.362), V(i * 0.32 + 0.23, YB - 0.08, 0.362)); }
  const tiles = procMat({ base: '#e9ecef', spots: 2000, spotSize: 1, strength: 0.6, rough: 0.25, clear: 0.6, seed: 395, rep: [8, 4], extra: (g, w, h, hg) => { g.fillStyle = '#9aa3ab'; hg.fillStyle = 'rgba(0,0,0,0.7)'; for (let k = 0; k <= 4; k++) { g.fillRect(0, k * h / 4 - 3, w, 6); hg.fillRect(0, k * h / 4 - 3, w, 6); g.fillRect(k * w / 4 - 3, 0, 6, h); hg.fillRect(k * w / 4 - 3, 0, 6, h); } } });
  const wall = mk(new THREE.PlaneGeometry(3, 1.6), tiles, KITCHEN, 0.2, 0.9, -0.5); const sideW = mk(new THREE.PlaneGeometry(1.4, 1.6), tiles, KITCHEN, -0.75, 0.9, 0.1); sideW.rotation.y = Math.PI / 2;
  const wood = woodMat('#6a4a30', '#3a2414', '40,24,12', 397)[0]; mk(RB(1.2, 0.42, 0.34, 0.006), wood, KITCHEN, -0.2, 1.05, -0.33); for (let i = 0; i < 3; i++) mk(RB(0.004, 0.4, 0.004, 0.001), blackM, KITCHEN, -0.6 + i * 0.4, 1.05, -0.158);
  // Fenster mit Mond
  const wc = canv(256, 320, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1a3e'); gr.addColorStop(1, '#1f3466'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.6})`; g.fillRect(rnd() * w, rnd() * h * 0.7, 2, 2); } const mg = g.createRadialGradient(170, 80, 4, 170, 80, 60); mg.addColorStop(0, 'rgba(255,250,225,1)'); mg.addColorStop(0.35, 'rgba(255,250,225,1)'); mg.addColorStop(0.4, 'rgba(200,215,255,0.35)'); mg.addColorStop(1, 'rgba(200,215,255,0)'); g.fillStyle = mg; g.fillRect(100, 10, 140, 140); g.fillStyle = '#081024'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, h - 40 - ((x * 7) % 50)); g.lineTo(w, h); g.fill(); });
  const wnd = mk(new THREE.PlaneGeometry(0.42, 0.52), new THREE.MeshBasicMaterial({ map: ctex(wc) }), KITCHEN, 0.62, 0.58, -0.495); wnd.castShadow = false;
  const fr = phys({ color: '#f2f2f0', roughness: 0.5 }); for (const [x, y, w, h] of [[0.62, 0.85, 0.46, 0.03], [0.62, 0.31, 0.46, 0.03], [0.4, 0.58, 0.03, 0.56], [0.84, 0.58, 0.03, 0.56], [0.62, 0.58, 0.016, 0.52]]) mk(RB(w, h, 0.03, 0.003), fr, KITCHEN, x, y, -0.485);
  // Wanduhr 12:00
  const cc = canv(256, 256, (g, w) => { g.fillStyle = '#fafafa'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 10; g.stroke(); g.fillStyle = '#222'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.save(); g.translate(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.rotate(a); g.fillRect(-4, -12, 8, 24); g.restore(); } g.fillRect(122, 40, 12, 92); g.fillRect(124, 22, 8, 110); g.fillStyle = '#d4202a'; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill(); });
  const clk = mk(new THREE.CircleGeometry(0.075, 40), new THREE.MeshStandardMaterial({ map: ctex(cc), roughness: 0.5, emissive: '#ffffff', emissiveMap: ctex(cc), emissiveIntensity: 0.12 }), KITCHEN, -0.38, 0.62, -0.49); clk.castShadow = false;
  // Toaster (Gruß an #08) + Wasserkocher
  const ts = grp(KITCHEN, 0.48, YB, -0.3); mk(RB(0.2, 0.13, 0.11, 0.025), chrome, ts, 0, 0.065, 0); for (const z of [-0.022, 0.022]) mk(RB(0.13, 0.004, 0.012, 0.002), blackM, ts, 0, 0.131, z); mk(RB(0.012, 0.02, 0.012, 0.003), blackM, ts, 0.106, 0.09, 0);
  const kt = grp(KITCHEN, -0.42, YB, -0.3); mk(new THREE.CylinderGeometry(0.06, 0.07, 0.16, 28), redPaint, kt, 0, 0.08, 0); const h2 = mk(new THREE.TorusGeometry(0.045, 0.01, 8, 20, Math.PI), blackM, kt, -0.07, 0.11, 0); h2.rotation.z = -Math.PI / 2; }
const MIST = []; for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#dff4ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); s.renderOrder = 7; s.visible = false; scene.add(s); MIST.push(s); }

ground.position.y = -0.12;
// ================================================================ ZUSTAND PRO FRAME
const ALL = [BOT, LEFT, RIGHT, BACK, TOP, HAMMER, LINER, ...SAW, SACK, ...GRAINS, SHELF, ICE, MILK, ...DROPS, PUDDLE, COIL, COIL_L, STUB_IN, STUB_OUT, STUB_IN_L, ROLL, ...CLAMPS.map(c => c.g), ...CLAMPS.map(c => c.s), BOTTLE, HOSE, ...BUBBLES,
  PUMP, FW, CRANK, SUCT, COND, ...WIRES.map(w => w[0]), ...BRACK, CAP, ...BEADS, MOTOR, PULLEY, BELT, TSTAT, CABLE, DOOR, BULB, LIMO, ...NAILS.map(n => n.o), ...MIST];
let curT = 0; const L = (o, v) => o.position.copy(v);
function screwIn(sc, t0, dur, home, axis, travel = 0.01, turns = 6) { const t = curT; sc.visible = t >= t0 - 0.3; if (!sc.visible) return; const ax = axis.clone().normalize();
  const qa = qFromTo(V(0, -1, 0), ax.clone().multiplyScalar(-1)); const u = seg(t, t0, t0 + dur); const pre = seg(t, t0 - 0.3, t0);
  sc.position.copy(home).addScaledVector(ax, travel * (1 - eIO(u)) + 0.05 * (1 - eOut(pre))); sc.quaternion.copy(qa).multiply(E(0, -eIO(u) * turns * Math.PI * 2, 0)); }
function puffs(pool, i0, n, t, src, t0, t1, vel, spread, col, op, sz, per = 1.2) { for (let k = 0; k < n; k++) { const s = pool[i0 + k]; const ph = (((t - t0) / per + k / n) % 1 + 1) % 1; const age = ph * per; const born = t - age; if (t < t0 || born < t0 || born > t1) continue; s.visible = true; s.material.color.set(col);
  s.position.copy(src).add(V(Math.sin(k * 2.3) * spread, Math.cos(k * 1.9) * spread * 0.5, Math.cos(k * 1.7) * spread)).addScaledVector(vel, age).add(V(Math.sin(k * 2.3 + age * 3) * spread * age * 3, 0, Math.cos(k * 1.7 + age * 2) * spread * age * 3)); s.scale.setScalar(sz * (0.5 + age * 2.0)); s.material.opacity = op * Math.sin(ph * Math.PI); } }

// Schwungrad-Drehzahl (U/s) und Motor
const fwSpeed = t => { let s = 0; if (t > 30.5 && t < 43.95) s = 1.5 * sm(seg(t, 30.5, 30.9)) * (1 - sm(seg(t, 43.55, 43.95))); if (t > 45.8 && t < 48.45) s = 1.4 * sm(seg(t, 45.8, 46.3)) * (1 - sm(seg(t, 48.0, 48.45))); if (t > 50.9 && t < 57.2) s = 1.4 * sm(seg(t, 50.9, 51.4)) * (1 - sm(seg(t, 56.7, 57.2))); return s; };
const REV = []; { let s = 0; const dt = 1 / 120; for (let i = 0; i <= 64 * 120; i++) { REV.push(s); s += fwSpeed(i * dt) * dt; } }
const rev = t => { const x = Math.max(0, t) * 120; const i = Math.min(REV.length - 2, Math.floor(x)); return lerp(REV[i], REV[i + 1], x - i); };
const loopPh = t => rev(t) * 0.22;
const pipeX = t => Math.max(win(t, 17.7, 25.3, 0.35), win(t, 37.2, 43.2, 0.4));
const doorAng = t => { if (t < 48.9) return 1.2; if (t < 52.35) { const sw = eIn(seg(t, 49.55, 50.1)); const bn = Math.sin(seg(t, 50.1, 50.6) * Math.PI) * 0.06; return lerp(1.2, 0.0, sw) + (t > 50.1 ? 0.13 * eOut(seg(t, 50.1, 50.35)) + bn : 0); }
  if (t < 55.55) return lerp(0.13, 1.3, eIO(seg(t, 52.35, 53.0))); if (t < T.pay) return 1.3 * (1 - eIn(seg(t, 55.55, 56.35)));
  if (t < 60.2) return 1.45 * eIO(seg(t, 58.35, 58.95)); return 1.45 * (1 - eIO(seg(t, 60.2, 60.85))); };
const temp = t => { let v = 20; v -= 14 * eIO(seg(t, 22.3, 24.8)); v += 12 * eIO(seg(t, 25.4, 28.4)); v -= 14 * eIO(seg(t, 37.6, 41.4)); v += 3 * eIO(seg(t, 46.0, 46.3)) - 3 * eIO(seg(t, 47.4, 48.0)); v += 10 * eIO(seg(t, 50.4, 52.2)); v -= 10 * eIO(seg(t, 56.4, 57.3)); return v; };

function apply(t) {
  curT = t;
  ALL.forEach(o => o.visible = false); SMOKE.forEach(s => s.visible = false); COLD.forEach(s => s.visible = false); MIST.forEach(s => s.visible = false); MORE_SMOKE.forEach(s => s.visible = false); SPARKS.forEach(s => s.visible = false);
  const px = pipeX(t); [copperX, condX].forEach(m => { m.opacity = 1 - 0.68 * px; m.depthWrite = px < 0.05; }); copperX.emissive.set('#ff8a3a'); copperX.emissiveIntensity = 0.08 * bump(t, 14.5, 15.6);
  stage1(t); stage2(t); stage3(t); stage4(t); stage5(t); payoff(t);
}
// ---------------------------------------------------------------- STUFE 1
function stage1(t) {
  const bd = (o, home, t0, t1, from, r) => { o.visible = t >= t0; if (!o.visible) return; const u = seg(t, t0, t1); L(o, fly(t, t0, t1, home.clone().add(from), home, 0.8, 0.04)); const k = 1 - eOut(u); o.rotation.set(r[0] * k, r[1] * k, r[2] * k); };
  bd(BOT, HOME.BOT, -0.35, 0.32, V(0.25, -0.15, 0.25), [0.9, 0.6, 0.3]); bd(LEFT, HOME.LEFT, -0.3, 0.42, V(-0.35, 0.2, 0.15), [0.3, -0.8, 0.6]);
  bd(BACK, HOME.BACK, 0.62, 1.12, V(0.05, 0.3, -0.35), [-0.9, 0.3, 0]); bd(RIGHT, HOME.RIGHT, 1.25, 1.72, V(0.35, 0.22, 0.12), [0.3, 0.8, -0.6]);
  bd(TOP, HOME.TOP, 4.85, 5.35, V(0.0, 0.35, 0.12), [0.7, 0.4, 0]);
  // Nägel
  NAILS.forEach(n => { const o = n.o; o.visible = t >= n.h - 0.45; if (!o.visible) return; const arr = eOut(seg(t, n.h - 0.45, n.h - 0.2)); const sink = eOut(seg(t, n.h - 0.02, n.h + 0.03));
    const pre = n.p.clone().addScaledVector(n.d, -0.02 * (1 - sink)); o.position.copy(pre).addScaledVector(n.d, -0.12 * (1 - arr)).add(V(0, 0.06 * (1 - arr), 0)); o.quaternion.copy(qFromTo(V(0, -1, 0), n.d)); });
  // Hammer (links: Schlagfläche +x; rechts: um z gedreht -> -x; Stiel immer nach hinten)
  if (t > 0.1 && t < 3.1) { HAMMER.visible = true; const hits = NAILS.map(n => n.h); const rzOf = i => NAILS[i].d.x > 0 ? 0 : Math.PI; let piv, rz, a;
    if (t < hits[0]) { const u = seg(t, 0.12, 0.55); piv = hamPivot(NAILS[0]).add(V(-0.25, 0.2, 0.15).multiplyScalar(1 - eOut(u))); rz = 0; a = t < 0.45 ? 0.75 : 0.75 * (1 - eIn(seg(t, 0.45, hits[0]))); }
    else if (t > hits[5]) { const u = eIn(seg(t, hits[5] + 0.08, 3.05)); piv = hamPivot(NAILS[5]).add(V(0.3, 0.25, 0.1).multiplyScalar(u)); rz = Math.PI; a = 0.6 * sm(seg(t, hits[5], hits[5] + 0.2)); }
    else { let i = 0; while (i < 4 && t >= hits[i + 1]) i++; const u = seg(t, hits[i], hits[i + 1]); const s0 = rzOf(i), s1 = rzOf(i + 1); const mv = eIO(seg(t, hits[i] + 0.06, hits[i + 1] - 0.1));
      piv = hamPivot(NAILS[i]).lerp(hamPivot(NAILS[i + 1]), mv); rz = lerp(s0, s1, mv); a = u < 0.45 ? 0.75 * sm(u / 0.45) : 0.75 * (1 - eIn((u - 0.45) / 0.55));
      if (s0 !== s1) { piv.y += Math.sin(mv * Math.PI) * 0.12; piv.z += Math.sin(mv * Math.PI) * 0.2; } }
    L(HAMMER, piv); HAMMER.rotation.set(0, rz, a);
    NAILS.forEach(n => { if (Math.abs(t - n.h) < 0.12) sparkBurst(t, n.h, n.p.clone().addScaledVector(n.d, -0.002), 6, 0.12, 0.25); }); }
  // Blech-Innenwand (3.0–3.55), Sägemehl (3.6–4.9)
  if (t >= 2.95) { LINER.visible = true; const u = seg(t, 2.95, 3.55); L(LINER, LINER.userData.home.clone().add(V(0, 0.35 * (1 - eOut(u)), 0))); LINER.rotation.set(0, (1 - eOut(u)) * 0.6, 0); }
  const lvl = lerp(0.0001, IY1 - IY0, eIO(seg(t, 3.65, 4.85))); SAW.forEach(s => { s.visible = t > 3.62; s.scale.y = lvl; });
  if (t > 3.3 && t < 5.2) { SACK.visible = true; const u = seg(t, 3.65, 4.85); const path = [V(-(LX + INS / 2), 0, 0.07), V(-(LX + INS / 2), 0, -0.07), V(0, 0, (LZ0 + IZ0) / 2), V(LX + INS / 2, 0, -0.07), V(LX + INS / 2, 0, 0.07)];
    const f = u * (path.length - 1), i = Math.min(path.length - 2, Math.floor(f)); const mouth = path[i].clone().lerp(path[i + 1], f - i); mouth.y = IY1 + 0.1;
    const arr = eOut(seg(t, 3.3, 3.65)), lv = eIn(seg(t, 4.85, 5.2)); const sp = mouth.clone().add(V(-0.2 * (1 - arr) + 0.25 * lv, 0.2 * (1 - arr) + 0.2 * lv, 0.1 * (1 - arr)));
    L(SACK, sp); SACK.rotation.set(0, 0.4, lerp(-0.6, 0.55, eOut(seg(t, 3.3, 3.7))) - lv * 0.8);
    if (t > 3.62 && t < 4.95) GRAINS.forEach((g, k) => { const ph = (t * 2.4 + k / GRAINS.length) % 1; const yTop = sp.y - 0.008, yBot = IY0 + lvl; g.visible = true; g.position.set(sp.x + Math.sin(k * 2.1) * 0.005, lerp(yTop, yBot, ph * ph), sp.z + Math.cos(k * 1.3) * 0.004); g.rotation.set(k + t * 7, k * 2, t * 5); }); }
  // Rost + Eis + Milch
  if (t >= 5.15) { SHELF.visible = true; const u = seg(t, 5.15, 5.6); L(SHELF, V(0, SHELF_Y, 0).add(V(0, 0, 0.35 * (1 - eOut(u))))); }
  const melt = eIO(seg(t, 9.2, 12.3)); const s = 1 - 0.82 * melt;
  if (t >= 5.45 && t < 13.75) { ICE.visible = true; const home = V(0, SHELF_Y + 0.0025 + 0.035 * s, 0.0); const out = eIn(seg(t, 13.1, 13.7)); L(ICE, fly(t, 5.45, 6.2, home.clone().add(V(0.25, 0.25, 0.35)), home, 0.9, 0.03).add(V(0.3 * out, 0.25 * out, 0.3 * out)));
    ICE.rotation.set((1 - eOut(seg(t, 5.45, 6.2))) * 1.4 + out * 2, (1 - eOut(seg(t, 5.45, 6.2))) * 0.8, 0); ICE.scale.set(0.55 + 0.45 * s, s, 0.55 + 0.45 * s); }
  if (t >= 6.3) { MILK.visible = true; L(MILK, fly(t, 6.3, 6.95, V(-0.035, LY0 + 0.25, 0.35), V(-0.035, LY0, 0.03), 0.9, 0.03)); MILK.rotation.set((1 - eOut(seg(t, 6.3, 6.95))) * 1.2, 0, 0); }
  if (t > 9.4 && t < 12.6) DROPS.forEach((d, k) => { const per = 0.55, ph = ((t - 9.4) / per + k / DROPS.length) % 1; const x = Math.sin(k * 3.3) * 0.04, z = Math.cos(k * 2.1) * 0.035; const yTop = SHELF_Y, yBot = LY0 + 0.002; d.visible = true; d.position.set(x, lerp(yTop, yBot, ph * ph), z); });
  const pud = eOut(seg(t, 9.9, 12.4)) * (1 - eIO(seg(t, 13.1, 13.8))); if (pud > 0.01) { PUDDLE.visible = true; PUDDLE.scale.set(0.11 * pud + 0.0001, 0.08 * pud + 0.0001, 1); L(PUDDLE, V(0.02, -0.1185, ZF + 0.03)); }
  if (t > 9.9 && t < 12.6) { const d = DROPS[0]; } // Tropfen am Rand
  if (t > 9.9 && t < 12.5) for (let k = 0; k < 3; k++) { const d = DROPS[7 + k]; const ph = ((t - 9.9) / 0.5 + k / 3) % 1; d.visible = true; d.position.set(0.02 + (k - 1) * 0.03, lerp(IY0, -0.116, ph * ph), ZF + 0.004); }
  // Kalte Luft sinkt (Nebel) 6.9–8.9
  puffs(COLD, 0, 14, t, V(0, SHELF_Y - 0.01, 0.01), 6.75, 8.6, V(0, -0.11, 0.012), 0.025, '#bfe8ff', 0.22, 0.02, 1.3);
}
// ---------------------------------------------------------------- STUFE 2
function stage2(t) {
  if (t >= 14.1) { const u = seg(t, 14.3, 16.0); COIL.visible = true; grow(COIL, eIO(u)); if (t < 16.3) { ROLL.visible = true; const e = eIO(u); const p = COIL_C.getPointAt(Math.max(0.001, e)); const tg = COIL_C.getTangentAt(Math.max(0.001, e)); const ax = tg.clone().cross(V(0, 1, 0)).normalize();
      const arr = eOut(seg(t, 14.1, 14.35)), lv = eIn(seg(t, 16.0, 16.3)); L(ROLL, p.add(V(0, -0.0195, 0)).add(V(0.2 * (1 - arr) + 0.25 * lv, -0.15 * (1 - arr) - 0.2 * lv, 0.25 * (1 - arr) + 0.2 * lv))); ROLL.quaternion.copy(qFromTo(V(0, 0, 1), ax)).multiply(E(0, 0, -e * 40)); } }
  CLAMPS.forEach((c, i) => { const t0 = 16.15 + i * 0.42; c.g.visible = t >= t0 - 0.35; if (c.g.visible) { const arr = eOut(seg(t, t0 - 0.35, t0)); L(c.g, V(c.x, CY, 0).add(V(0, -0.08 * (1 - arr), 0.1 * (1 - arr)))); c.g.rotation.set(0, 0, 0); }
    screwIn(c.s, t0 + 0.02, 0.32, V(c.x + 0.0098, LY1 - 0.0025, 0), V(0, -1, 0), 0.008, 4); });
  if (t >= 17.05) { STUB_IN.visible = STUB_OUT.visible = true; const u = eIO(seg(t, 17.05, 17.45)); grow(STUB_IN, u); grow(STUB_OUT, u); }
  // Flasche + Schlauch (bis 29.3)
  if (t >= 17.1 && t < 29.4) { BOTTLE.visible = true; const away = eIn(seg(t, 28.75, 29.35)); L(BOTTLE, fly(t, 17.1, 17.6, BOTTLE_HOME.clone().add(V(-0.25, 0.25, -0.2)), BOTTLE_HOME, 0.9, 0.03).add(V(-0.3 * away, 0.3 * away, -0.15 * away))); BOTTLE.rotation.set((1 - eOut(seg(t, 17.1, 17.6))) * 1.2 + away, 0, 0);
    HOSE.visible = true; grow(HOSE, eIO(seg(t, 17.55, 17.85)) * (1 - eIO(seg(t, 28.6, 28.85)))); }
  // Flüssigkeit läuft ein (17.85–19.4), kocht (20–24.8), verschwindet (26.9–28.4)
  const fillIn = eIO(seg(t, 17.85, 18.1)), fill = eIO(seg(t, 18.1, 19.45)); const boil = eIO(seg(t, 20.0, 21.0)); const gone = eIO(seg(t, 26.9, 28.3));
  if (t > 17.85 && t < 28.5) { STUB_IN_L.visible = true; grow(STUB_IN_L, fillIn * (1 - gone)); COIL_L.visible = fill > 0.01; grow(COIL_L, fill * (1 - 0.55 * boil) * (1 - gone)); }
  if (t > 20.0 && t < 28.6) BUBBLES.forEach((b, k) => { const ph = (t * 0.32 + k / BUBBLES.length) % 1; const u0 = 0.45 * (1 - gone) ; const u = u0 * 0 + ph; if (gone > 0.95) return; b.visible = true; const p = COIL_C.getPointAt(Math.min(0.999, 0.4 + ph * 0.6)); b.position.copy(p).add(V(0, 0, 0)); b.scale.setScalar((0.6 + ph * 0.9) * boil * (1 - gone)); });
  // Gas zischt hinten raus (25–28.5)
  puffs(MORE_SMOKE, 0, 14, t, V(XS[5], CY, -0.165), 24.95, 28.0, V(0.01, 0.03, -0.12), 0.006, '#e8f4ff', 0.42 * (1 - 0.7 * gone), 0.014, 0.9);
}
// ---------------------------------------------------------------- STUFE 3
function stage3(t) {
  if (t >= 28.85) { PUMP.visible = true; const u = seg(t, 28.85, 29.6); L(PUMP, fly(t, 28.85, 29.6, PB.clone().add(V(0.15, 0.3, -0.25)), PB, 0.9, 0.04)); PUMP.rotation.set((1 - eOut(u)) * -1.0, (1 - eOut(u)) * 1.2, 0);
    FW.visible = true; L(FW, fly(t, 28.85, 29.6, FW_HOME.clone().add(V(0.15, 0.3, -0.25)), FW_HOME, 0.9, 0.04)); const ang = rev(t) * Math.PI * 2; FW.rotation.set(-ang + (1 - eOut(u)) * -1.0, 0, 0);
    hotM.emissiveIntensity = 0.6 * bump(t, 31.9, 34.2) + 0.07 * win(t, 34.0, 43.9, 0.6) + 0.05 * win(t, 46.0, 48.4, 0.3);
    if (t < 44.6) { CRANK.visible = true; FW.updateMatrixWorld(true); const pinW = V(0.011, 0.032, 0).applyMatrix4(FW.matrixWorld); const ap = seg(t, 29.55, 29.95); const off = eIn(seg(t, 43.95, 44.5)); L(CRANK, pinW.add(V(0.12 * (1 - eOut(ap)) + 0.2 * off, 0.1 * (1 - eOut(ap)) + 0.25 * off, 0.05 * off))); CRANK.rotation.set(0, 0, off * 2); } }
  if (t >= 29.65) { SUCT.visible = true; grow(SUCT, eIO(seg(t, 29.65, 30.45))); }
  if (t >= 33.25) { COND.visible = true; grow(COND, eIO(seg(t, 33.25, 35.4))); WIRES.forEach(([r, x], i) => { const u = eOut(seg(t, 34.6 + i * 0.07, 35.0 + i * 0.07)); r.visible = u > 0.01; setRod(r, V(x, 0.148, -0.1265), V(x, 0.148 + 0.224 * u + 0.0001, -0.1265)); });
    BRACK.forEach((b, i) => { b.visible = t > 33.5 + i * 0.12; b.scale.setScalar(Math.max(0.001, eOut(seg(t, 33.5 + i * 0.12, 33.8 + i * 0.12)))); }); condX.emissive.set('#ff4a10'); condX.emissiveIntensity = 0.5 * Math.max(win(t, 35.6, 36.8, 0.3), win(t, 37.8, 42.2, 0.5)); }
  if (t >= 36.55) { CAP.visible = true; grow(CAP, eIO(seg(t, 36.55, 37.25))); }
  // Kreislauf-Perlen (bei durchsichtigen Rohren)
  const bv = win(t, 37.3, 43.2, 0.4); if (bv > 0.02) { const ph = loopPh(t); BEADS.forEach((b, k) => { const f = ((k / BEADS.length + ph) % 1 + 1) % 1; const L0 = LOOP[Math.floor(f * LOOP.length) % LOOP.length]; b.visible = true; b.position.copy(L0.p); b.material.color.copy(L0.c); b.scale.setScalar(bv); }); }
}
// ---------------------------------------------------------------- STUFE 4
function stage4(t) {
  if (t >= 44.35) { MOTOR.visible = true; const u = seg(t, 44.35, 45.1); L(MOTOR, fly(t, 44.35, 45.1, MO.clone().add(V(-0.3, 0.25, -0.1)), MO, 0.9, 0.04)); MOTOR.rotation.set((1 - eOut(u)) * 1.5, 0, 0);
    PULLEY.visible = true; L(PULLEY, fly(t, 44.35, 45.1, PUL_HOME.clone().add(V(-0.3, 0.25, -0.1)), PUL_HOME, 0.9, 0.04)); PULLEY.rotation.set(-rev(t) * Math.PI * 2 * 3.1, 0, 0); }
  if (t >= 45.25) { BELT.visible = true; grow(BELT, eIO(seg(t, 45.25, 45.85))); }
  if (t >= 46.45) { TSTAT.visible = true; L(TSTAT, fly(t, 46.45, 46.95, TS_HOME.clone().add(V(-0.1, 0.05, 0.3)), TS_HOME, 0.9, 0.02)); TSTAT.rotation.set(0, (1 - eOut(seg(t, 46.45, 46.95))) * 1.5, 0); TSTAT.userData.knob.rotation.x = -eIO(seg(t, 47.0, 47.35)) * 2.2; }
  if (t >= 47.15) { CABLE.visible = true; grow(CABLE, eIO(seg(t, 47.15, 47.95))); }
  // Tür
  if (t >= 48.9) { DOOR.visible = true; const u = seg(t, 48.9, 49.5); L(DOOR, fly(t, 48.9, 49.5, DOOR_HOME.clone().add(V(-0.3, 0.2, 0.3)), DOOR_HOME, 0.9, 0.03)); DOOR.rotation.set(0, -doorAng(t) - (1 - eOut(u)) * 0.8, 0); }
  // Kälte haut ab: Nebel aus dem Spalt (50.35–52.4)
  puffs(MIST, 0, 16, t, V(W / 2 - 0.01, YC - 0.05, ZF + 0.01), 50.35, 52.3, V(0.06, -0.07, 0.07), 0.03, '#cfeeff', 0.22, 0.02, 1.4);
}
// ---------------------------------------------------------------- STUFE 5
function stage5(t) {
  if (t >= 52.95) { SEAL.visible = true; grow(SEAL, eIO(seg(t, 52.95, 54.0))); }
  if (t >= 54.0) { MAG.visible = true; grow(MAG, eIO(seg(t, 54.0, 54.9))); magM.emissive.set('#ffd21a'); magM.emissiveIntensity = 0.35 * bump(t, 54.2, 55.4); }
}
// ---------------------------------------------------------------- PAYOFF
function payoff(t) {
  const lit = t > 58.3 && t < 60.9 ? sm(seg(t, 58.35, 58.6)) * (1 - sm(seg(t, 60.5, 60.85))) : 0; BULB.visible = t >= T.pay; BULB.material.emissiveIntensity = 2.2 * lit; lampL.intensity = 1.1 * lit; lampL.position.set(0, LY1 - 0.05, ZF + 0.02);
  if (t >= T.pay) { LIMO.visible = true; const u = seg(t, 59.25, 60.15); const a = V(0.04, LY0, 0.02), b = V(0.17, YB, 0.16); const p = a.clone().lerp(b, eIO(u)); p.y += Math.sin(u * Math.PI) * 0.035; L(LIMO, p); LIMO.rotation.set(0, -0.5 * eIO(u), 0); }
  if (t > 58.5 && t < 61.2) puffs(MIST, 0, 26, t, V(0.0, LY0 + 0.01, ZF + 0.01), 58.55, 60.4, V(0.0, -0.06, 0.09), 0.05, '#cfeeff', 0.22, 0.022, 1.5);
}

// ================================================================ GLOW (genanntes Teil leuchtet kurz)
[SACK, ICE, MILK, BOTTLE, PUMP, MOTOR, TSTAT, LIMO].forEach(g => g.traverse(o => { if (o.material === iceM || o.material === glassM2 || o.material === greenGlass || o.material === waterM || o.material === limoM) o.userData.noGlow = true; }));
[SACK, BOTTLE, PUMP, MOTOR, TSTAT].forEach(glowify);
const GLOWS = [[SACK, 3.5, 4.5], [BOTTLE, 17.4, 18.4], [PUMP, 29.4, 30.4], [MOTOR, 44.9, 45.9], [TSTAT, 46.8, 47.7]];
function glowAt(t) { GLOWS.forEach(([g, a, b]) => setGlow(g, Math.sin(seg(t, a, b) * Math.PI))); }

// ================================================================ KAMERA (eine durchgehende Fahrt)
const R2D = Math.PI / 180;
const DS = 1.22; const KD = (t, tg, az, el, d0, f, d = d0 * DS) => ({ t, tg, p: [tg[0] + d * Math.sin(az * R2D) * Math.cos(el * R2D), tg[1] + d * Math.sin(el * R2D), tg[2] + d * Math.cos(az * R2D) * Math.cos(el * R2D)], f });
const KEYS = [
  // Stufe 1
  KD(0.0, [-0.06, 0.25, 0.0], -24, 16, 0.8, 44), KD(1.1, [-0.17, 0.2, 0.0], -18, 8, 0.6, 40), KD(2.2, [0.17, 0.21, -0.02], 20, 8, 0.6, 40),
  KD(3.2, [0.0, 0.33, 0.0], 10, 50, 0.7, 42), KD(3.9, [-0.08, 0.42, -0.02], -40, 58, 0.42, 40), KD(4.5, [0.0, 0.42, -0.06], 0, 66, 0.42, 40), KD(5.1, [0.06, 0.38, -0.02], 30, 40, 0.6, 42), KD(5.9, [0.0, 0.32, 0.02], -18, 14, 0.72, 42),
  KD(6.8, [0.0, 0.33, 0.04], 12, 10, 0.5, 40), KD(8.0, [0.0, 0.25, 0.04], 24, 6, 0.55, 42), KD(9.6, [0.0, 0.33, 0.05], -14, 12, 0.44, 38),
  KD(11.1, [0.0, 0.22, 0.08], -30, 28, 0.78, 44), KD(12.4, [0.0, 0.27, 0.03], -10, 18, 0.8, 44),
  // Stufe 2
  KD(13.3, [0.02, 0.33, 0.05], 20, 14, 0.62, 42), KD(14.6, [0.0, 0.40, 0.04], 10, -8, 0.44, 42), KD(16.0, [0.0, 0.41, 0.0], -10, -12, 0.36, 40), KD(16.9, [0.02, 0.41, 0.0], 14, -10, 0.36, 40),
  KD(18.0, [-0.08, 0.38, -0.06], -38, 16, 0.66, 42), KD(19.2, [0.0, 0.40, 0.0], -14, 2, 0.48, 42), KD(20.6, [0.0, 0.41, 0.02], 14, -10, 0.36, 38),
  KD(22.0, [0.0, 0.31, 0.04], 24, 8, 0.64, 42), KD(23.8, [0.0, 0.32, 0.03], -8, 14, 0.72, 44), KD(25.3, [0.07, 0.39, -0.17], 140, 18, 0.5, 42),
  KD(27.0, [0.03, 0.36, -0.15], 122, 28, 0.66, 44), KD(28.4, [0.0, 0.30, -0.13], 158, 26, 0.82, 44),
  // Stufe 3
  KD(29.8, [0.02, 0.24, -0.19], 138, 22, 0.52, 42), KD(31.2, [0.04, 0.20, -0.2], 108, 14, 0.4, 40), KD(32.6, [0.0, 0.25, -0.2], 158, 10, 0.36, 38),
  KD(34.2, [0.0, 0.27, -0.14], 180, 18, 0.66, 44), KD(35.8, [0.0, 0.27, -0.13], 202, 8, 0.52, 42), KD(37.2, [-0.05, 0.36, -0.12], 230, 25, 0.56, 42),
  KD(38.6, [0.0, 0.28, -0.12], 182, 14, 0.66, 44), KD(40.2, [0.0, 0.29, -0.08], 152, 20, 0.72, 46), KD(41.8, [0.0, 0.27, 0.0], 108, 18, 0.86, 44), KD(43.2, [0.06, 0.18, -0.18], 118, 20, 0.47, 40),
  // Stufe 4
  KD(44.5, [0.0, 0.18, -0.25], 98, 26, 0.58, 42), KD(45.9, [0.07, 0.17, -0.25], 80, 12, 0.42, 40), KD(46.55, [0.05, 0.24, -0.02], 52, 16, 0.78, 44), KD(47.3, [0.06, 0.25, 0.04], -30, 8, 0.42, 38),
  KD(48.4, [0.0, 0.25, 0.0], 48, 20, 0.78, 44), KD(49.8, [0.0, 0.28, 0.05], 26, 16, 0.82, 44), KD(51.2, [0.07, 0.25, 0.12], 50, 10, 0.48, 40),
  // Stufe 5
  KD(52.6, [0.0, 0.28, 0.12], 66, 18, 0.72, 44), KD(53.8, [-0.06, 0.29, 0.21], 92, 12, 0.5, 42), KD(55.0, [-0.08, 0.30, 0.2], 72, 30, 0.44, 40), KD(56.2, [0.0, 0.28, 0.06], 32, 15, 0.76, 44), KD(57.3, [0.0, 0.28, 0.05], 6, 10, 0.86, 44),
  // Payoff
  KD(58.3, [0.0, 0.27, 0.08], -12, 6, 0.78, 44), KD(59.5, [0.04, 0.24, 0.16], -4, 5, 0.54, 42), KD(60.5, [0.06, 0.25, 0.18], 6, 7, 0.5, 42),
  // Held
  KD(61.4, [0.03, 0.28, 0.0], -30, 15, 0.8, 44), KD(62.6, [0.03, 0.28, 0.0], -4, 13, 0.76, 44), KD(63.9, [0.03, 0.28, 0.0], 22, 11, 0.74, 44),
];
function mono(xs, ys) { const n = xs.length, d = [], m = new Array(n).fill(0); for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m[i] = 0; else { const w1 = 2 * (xs[i + 1] - xs[i]) + (xs[i] - xs[i - 1]), w2 = (xs[i + 1] - xs[i]) + 2 * (xs[i] - xs[i - 1]); m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); } }
  return x => { let i = 0; while (i < n - 2 && x >= xs[i + 1]) i++; const h = xs[i + 1] - xs[i]; const u = cl((x - xs[i]) / h); const h00 = 2 * u * u * u - 3 * u * u + 1, h10 = u * u * u - 2 * u * u + u, h01 = -2 * u * u * u + 3 * u * u, h11 = u * u * u - u * u; return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1]; }; }
function buildCam(keys) { const CH = { t: [], tx: [], ty: [], tz: [], ld: [], az: [], el: [], fov: [] }; let prevAz = null;
  keys.forEach(k => { const P = V(...k.p), G = V(...k.tg); const dv = P.clone().sub(G); const dd = dv.length(); let az = Math.atan2(dv.z, dv.x); if (prevAz !== null) { while (az - prevAz > Math.PI) az -= 2 * Math.PI; while (az - prevAz < -Math.PI) az += 2 * Math.PI; } prevAz = az;
    CH.t.push(k.t); CH.tx.push(G.x); CH.ty.push(G.y); CH.tz.push(G.z); CH.ld.push(Math.log(dd)); CH.az.push(az); CH.el.push(Math.asin(dv.y / dd)); CH.fov.push(k.f); });
  const F = {}; ['tx', 'ty', 'tz', 'ld', 'az', 'el', 'fov'].forEach(c => F[c] = mono(CH.t, CH[c]));
  return t => { const G = V(F.tx(t), F.ty(t), F.tz(t)); const dd = Math.exp(F.ld(t)), az = F.az(t), el = F.el(t); return { pos: G.clone().add(V(Math.cos(az) * Math.cos(el) * dd, Math.sin(el) * dd, Math.sin(az) * Math.cos(el) * dd)), tg: G, fov: F.fov(t) }; }; }
const CAM_ALL = buildCam(KEYS);
function camRaw(t) { const c = CAM_ALL(t); const pos = c.pos.clone(); pos.x += Math.sin(t * 0.9) * 0.002; pos.y += Math.sin(t * 1.3 + 1) * 0.0015; if (pos.y < 0.02) pos.y = 0.02; return { pos, tg: c.tg, fov: c.fov }; }
const GW = []; for (let k = -6; k <= 6; k++) GW.push([k * 0.06, Math.exp(-0.5 * Math.pow(k * 0.06 / 0.16, 2))]);
function camAt(t) { const P = V(0, 0, 0), Tg = V(0, 0, 0); let f = 0, ws = 0; const lo = 0, hi = 63.6;
  for (const [dt, w] of GW) { const tt = Math.min(hi, Math.max(lo, t + dt)); const c = camRaw(tt); P.addScaledVector(c.pos, w); Tg.addScaledVector(c.tg, w); f += c.fov * w; ws += w; }
  return { pos: P.multiplyScalar(1 / ws).toArray(), t: Tg.multiplyScalar(1 / ws).toArray(), fov: f / ws }; }

// ================================================================ OVERLAYS (nur dezente weiße Labels + grafische Hilfen)
const proj = (p, w, h) => { const q = p.clone().project(camera); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h, q.z]; };
const txt = (g, s, x, y, size, col = '#fff', align = 'center') => { g.save(); g.font = `900 ${size}px "DejaVu Sans", sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineWidth = size * 0.16; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(s, x, y); g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10; g.fillText(s, x, y); g.restore(); };
function arrow(g, x0, y0, x1, y1, col, wd = 14) { const a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * wd * 1.6, y1 - Math.sin(a) * wd * 1.6); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - 0.5) * wd * 3, y1 - Math.sin(a - 0.5) * wd * 3); g.lineTo(x1 - Math.cos(a + 0.5) * wd * 3, y1 - Math.sin(a + 0.5) * wd * 3); g.fill(); g.restore(); }
function flowArrows(g, P, a, t, n, len, col, dir) { g.save(); g.globalAlpha = a; for (let i = 0; i < n; i++) { const k = (t * 1.4 + i / n) % 1; const x = P[0] + (i - (n - 1) / 2) * 64; const y0 = P[1] + dir * k * 40; g.globalAlpha = a * Math.sin(k * Math.PI); arrow(g, x, y0, x, y0 + dir * len, col, 10); } g.restore(); }
function clockOv(g, x, y, r, ang, a, label) { g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(6,30,48,0.6)'; g.beginPath(); g.arc(x, y, r + 14, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ang / 12) * r * 0.5, y - Math.cos(ang / 12) * r * 0.5); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ang) * r * 0.8, y - Math.cos(ang) * r * 0.8); g.stroke(); g.restore(); g.save(); g.globalAlpha = a; txt(g, label, x, y + r + 56, 42, '#ffffff'); g.restore(); }
function thermo(g, x, y, v, a) { g.save(); g.globalAlpha = a; const hh = 230; g.fillStyle = 'rgba(8,24,36,0.5)'; g.beginPath(); g.roundRect(x - 62, y - 30, 124, hh + 130, 40); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.roundRect(x - 13, y, 26, hh, 13); g.fill(); g.beginPath(); g.arc(x, y + hh + 10, 24, 0, 7); g.fill();
  const k = cl((v - 2) / 20); const col = `rgb(${Math.round(lerp(60, 255, k))},${Math.round(lerp(170, 90, k))},${Math.round(lerp(255, 50, k))})`; g.fillStyle = col; const fh = (hh - 16) * k + 10; g.beginPath(); g.roundRect(x - 7, y + hh - fh, 14, fh + 8, 7); g.fill(); g.beginPath(); g.arc(x, y + hh + 10, 17, 0, 7); g.fill();
  g.font = '700 38px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(Math.round(v) + ' °C', x, y + hh + 82); g.restore(); }
const STAGES = [[0, 1, 'EISKASTEN', 'um 1800'], [T.s2, 2, 'VERDAMPFER', '1755'], [T.s3, 3, 'KOMPRESSOR', '1834'], [T.s4, 4, 'ELEKTROMOTOR', '1913'], [T.s5, 5, 'MAGNET-DICHTUNG', '1950er']];
function label(g, x, y, s, a) { g.save(); g.globalAlpha = a * 0.92; g.font = '600 40px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s).width + 44; g.fillStyle = 'rgba(8,24,36,0.42)'; g.beginPath(); g.roundRect(x - w / 2, y - 32, w, 64, 32); g.fill(); g.fillStyle = '#ffffff'; g.fillText(s, x, y + 1); g.restore(); }
const fade = (t, a, b, f = 0.25) => seg(t, a, a + f) * (1 - seg(t, b - f, b));
const LABELS = [[3.5, 4.8, 'SÄGEMEHL'], [5.7, 6.9, 'EISBLOCK'], [14.6, 15.9, 'KUPFERROHR'], [19.6, 22.0, 'KOCHT BEI −26 °C'], [29.9, 31.0, 'PUMPE'], [33.9, 35.3, 'ROHRGITTER'], [45.0, 46.2, 'ELEKTROMOTOR'], [46.6, 47.9, 'THERMOSTAT'], [54.0, 55.3, 'MAGNETBAND']];
function overlay(t) {
  return (g, w, h) => {
    const night = t > T.pay + 0.5 && t < T.hero - 0.1;
    const vg = g.createRadialGradient(w / 2, h * 0.47, h * 0.28, w / 2, h * 0.5, h * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, night ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.32)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    if (t < T.pay - 0.3) { let s = STAGES[0]; for (const S2 of STAGES) if (t >= S2[0]) s = S2; const pop = 1 + 0.35 * Math.max(0, 1 - (t - s[0]) / 0.35);
      g.save(); g.translate(64, 250); g.scale(pop, pop); g.font = '900 60px "DejaVu Sans", sans-serif'; g.textBaseline = 'middle'; const tx = 'STUFE ' + s[1], tw = g.measureText(tx).width; g.font = '800 32px "DejaVu Sans", sans-serif'; const sw = g.measureText(s[2] + (s[3] ? '  ·  ' + s[3] : '')).width;
      g.fillStyle = 'rgba(6,30,48,0.55)'; g.beginPath(); g.roundRect(-18, -44, Math.max(tw, sw) + 36, 134, 18); g.fill();
      g.font = '900 60px "DejaVu Sans", sans-serif'; g.fillStyle = '#ffd21a'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 12; g.fillText(tx, 0, 2); g.font = '800 32px "DejaVu Sans", sans-serif'; g.fillStyle = '#fff'; g.fillText(s[2], 0, 60); if (s[3]) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillText('  ·  ' + s[3], g.measureText(s[2]).width, 60); } g.restore(); }
    for (const [a, b, s] of LABELS) { const k = fade(t, a, b); if (k > 0) label(g, w / 2, 520, s, k); }
    { const a = fade(t, 10.4, 12.5); if (a > 0) clockOv(g, w - 180, 330, 76, (t - 10.4) * 9, a, '1 TAG'); }
    { const a = Math.max(fade(t, 21.9, 28.6, 0.35), fade(t, 37.3, 43.6, 0.35), fade(t, 47.1, 52.3, 0.35), fade(t, 56.3, 57.4, 0.3)); if (a > 0) thermo(g, w - 150, 330, temp(t), a); }
    // Pfeile: Kälte sinkt (blau), Wärme ins Rohr / aus Pumpe / hinten raus (orange)
    { const a = fade(t, 6.95, 8.9, 0.3); if (a > 0) { const P = proj(V(0, 0.29, 0.06), w, h); flowArrows(g, P, a * 0.85, t, 3, 90, '#7fd4ff', 1); } }
    { const a = fade(t, 22.3, 24.9, 0.3); if (a > 0) { const P = proj(V(0, 0.27, 0.05), w, h); flowArrows(g, P, a * 0.85, t, 3, 90, '#ff9a3a', -1); } }
    { const a = fade(t, 32.0, 33.7, 0.3); if (a > 0) { const P = proj(V(0, 0.29, -0.215), w, h); flowArrows(g, P, a * 0.85, t, 2, 80, '#ff8a2a', -1); } }
    { const a = Math.max(fade(t, 35.7, 36.8, 0.3), fade(t, 38.0, 42.2, 0.4)); if (a > 0) { const P = proj(V(0, 0.33, -0.14), w, h); flowArrows(g, P, a * 0.85, t, 3, 100, '#ff8a2a', -1); } }
  };
}

// ================================================================ PRO FRAME
// Welt: 0 = Cyan-Studio, 1 = Küche bei Nacht (Überblendung zweier Renders mit identischer Kamera)
const KBG = new THREE.Color('#05080f');
function setWorld(k) { const b = k > 0.5; KITCHEN.visible = b; scene.background = b ? KBG : BG; ground.visible = !b;
  key.intensity = b ? 3.5 : 22; rim.intensity = b ? 3 : 22; fill.intensity = b ? 0.05 : 0.4; hemi.intensity = b ? 0 : 0.45; key.color.set(b ? '#9db8ff' : '#fff0dc');
  moon.intensity = b ? 0.9 : 0; kHemi.intensity = b ? 0.35 : 0; scene.environmentIntensity = b ? 0.12 : 0.32; bokeh.uniforms.aperture.value = b ? 0.0016 : 0.0032; }
const worldMix = t => t < 57.5 ? 0 : t < 58.1 ? sm(seg(t, 57.5, 58.1)) : t < 60.55 ? 1 : 1 - sm(seg(t, 60.55, 61.2));
window.frameCfg = t => {
  const cam = camAt(t); const tg = V(...cam.t); camera.position.fromArray(cam.pos);
  apply(t); glowAt(t);
  key.position.copy(tg).add(V(-0.9, 1.3, 1.2)); key.target.position.copy(tg); rim.position.copy(tg).add(V(1.1, 0.8, -1.1)); rim.target.position.copy(tg); fill.position.copy(tg).add(V(1, 0.8, 1.5)); fill.target.position.copy(tg);
  bokeh.uniforms.focus.value = V(...cam.pos).distanceTo(tg);
  const m = worldMix(t); setWorld(m);
  return { pos: cam.pos, t: cam.t, fov: cam.fov, overlay: overlay(t), mix: m };
};
{ const W2c = 1080, H2c = 1920; const oA = document.createElement('canvas'); oA.width = W2c; oA.height = H2c; const gA = oA.getContext('2d'); const oB = document.createElement('canvas'); oB.width = W2c; oB.height = H2c; const gB = oB.getContext('2d');
  const draw = (k, ctx) => { setWorld(k); scene.updateMatrixWorld(true); composer.render(); ctx.filter = window.GRADE || 'none'; ctx.globalAlpha = 1; ctx.drawImage(renderer.domElement, 0, 0); ctx.filter = 'none'; };
  window.renderAt = (cfg) => { camera.fov = cfg.fov || 50; camera.updateProjectionMatrix(); camera.position.fromArray(cfg.pos); camera.up.set(0, 1, 0); camera.lookAt(new THREE.Vector3(...cfg.t));
    const m = cfg.mix || 0;
    if (m <= 0.002) draw(0, gA); else if (m >= 0.998) draw(1, gA);
    else { draw(0, gA); draw(1, gB); gA.globalAlpha = m; gA.drawImage(oB, 0, 0); gA.globalAlpha = 1; }
    if (cfg.overlay) cfg.overlay(gA, W2c, H2c);
    return oA.toDataURL('image/jpeg', 0.92); }; }
// v2 (Nils 06.12.): Sprechpause zwischen „vier“ und „Bretter“ (7 Frames) aus der Stimme geschnitten -> Nagel-Sequenz in den ersten 3 s weich gestaucht
const WARP_D = 7 / 30, WARP_T = 3.0; window.WARP = t => t + WARP_D * sm(t / WARP_T);
{ const fc = window.frameCfg; window.frameCfg = t => fc(window.WARP(t)); }
window.DURATION = 63.6 - WARP_D;
window.CAMDBG = camAt;
window.VIDEO_READY = true;
