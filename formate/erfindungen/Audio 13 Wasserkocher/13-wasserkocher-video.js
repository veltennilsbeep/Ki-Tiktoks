// Erfindungen bauen #13 – Der Wasserkocher (nacherfunden). Zack-Stil, EINE durchgehende Kamerafahrt ohne Schnitt.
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


// ======================================================================= #13 WASSERKOCHER – Zeiten (Scribe-Wortzeiten, Pausen auf 0,1 s gekürzt, atempo 1,05)
const T = { s1: 4.86, s2: 14.61, s3: 25.76, s4: 40.01, pay: 54.95, hero: 58.75 };
window.DURATION = 60.44;
const win = (t, a, b, f = 0.3) => seg(t, a, a + f) * (1 - seg(t, b - f, b));
let CAMP = V(0, 0.3, 0.6);
function sparkBurst(t, t0, p, n = 10, sp = 0.2, life = 0.5) { for (let k = 0; k < n; k++) { const s = SPARKS[k % SPARKS.length]; const age = t - t0 - (k % 4) * 0.02; if (age < 0 || age > life) continue; s.visible = true; const a = k * 2.399, el = 0.3 + (k % 5) * 0.18; const v = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)).multiplyScalar(sp * (0.6 + (k % 3) * 0.25)); s.position.copy(p).addScaledVector(v, age).add(V(0, -1.2 * age * age, 0)); s.scale.setScalar(1.2 * (1 - age / life) + 0.1); } }
// Partikel-Strom: n Sprites aus Quelle src, Geschwindigkeit vel, aktiv t0..t1 (zustandslos)
function puffs(pool, i0, n, t, src, t0, t1, vel, spread, col, op, sz, per = 1.2) { for (let k = 0; k < n; k++) { const s = pool[i0 + k]; const ph = (((t - t0) / per + k / n) % 1 + 1) % 1; const age = ph * per; const born = t - age; if (t < t0 || born < t0 || born > t1) continue; s.visible = true; s.material.color.set(col);
  s.position.copy(src).add(V(Math.sin(k * 2.3) * spread, Math.cos(k * 1.9) * spread * 0.5, Math.cos(k * 1.7) * spread)).addScaledVector(vel, age).add(V(Math.sin(k * 2.3 + age * 3) * spread * age * 3, 0, Math.cos(k * 1.7 + age * 2) * spread * age * 3)); s.scale.setScalar(sz * (0.5 + age * 2.0)); s.material.opacity = op * Math.sin(ph * Math.PI); } }
function uvScale(g, k) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k, uv.getY(i) * k); return g; }
const STEAM = []; for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.renderOrder = 8; s.visible = false; scene.add(s); STEAM.push(s); }
const FLAMES = []; for (let i = 0; i < 18; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#ff8a2a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); s.renderOrder = 6; s.visible = false; scene.add(s); FLAMES.push(s); }
const fireL = new THREE.PointLight('#ff7a2a', 0, 0.8, 1.6); scene.add(fireL);

// ---------------------------------------------------------------- Materialien
const stoneM = procMat({ base: '#7d7770', spots: 9000, spotSize: 1.6, light: 'rgba(255,255,255,0.10)', dark: 'rgba(20,15,10,0.22)', strength: 3.5, rough: 0.92, seed: 501 });
const potM = procMat({ base: '#b4bac0', spots: 3000, spotSize: 0.9, strength: 0.7, rough: 0.38, metal: 0.85, seed: 503, extra: (g, w, h) => { for (let k = 0; k < 7; k++) { g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(0, h * (0.1 + k * 0.13), w, 3); } } });
const waterM = phys({ color: '#5fb6e8', roughness: 0.06, transparent: true, opacity: 0.62, depthWrite: false, clearcoat: 1 });
const waterTop = phys({ color: '#8fd0f2', roughness: 0.05, transparent: true, opacity: 0.75, depthWrite: false, clearcoat: 1 });
const [twigM, twigC] = woodMat('#6e5236', '#3d2a18', '40,26,12', 509);
const copperT = phys({ color: '#d9774a', metalness: 1, roughness: 0.3, transparent: true, emissive: '#000000' });
{ const s2 = scratchMaps(511, [3, 3]); copperT.normalMap = s2.normalMap; copperT.normalScale = new THREE.Vector2(0.3, 0.3); copperT.roughnessMap = s2.roughnessMap; copperT.roughness = 0.45; }
const nicrHot = phys({ color: '#c8ccd2', metalness: 1, roughness: 0.26, emissive: '#000000' });
const chromeK = phys({ color: '#e6eaee', metalness: 1, roughness: 0.16, transparent: true, emissive: '#000000' });
{ const s2 = scratchMaps(513, [2, 2]); chromeK.normalMap = s2.normalMap; chromeK.normalScale = new THREE.Vector2(0.25, 0.25); chromeK.roughnessMap = s2.roughnessMap; chromeK.roughness = 0.28; }
const bakeK = procMat({ base: '#1c1512', spots: 7000, spotSize: 1.1, light: 'rgba(255,200,150,0.05)', dark: 'rgba(0,0,0,0.1)', strength: 0.6, rough: 0.28, clear: 1, seed: 517 }); bakeK.transparent = true;
const footM = procMat({ base: '#221a16', spots: 7000, spotSize: 1.1, light: 'rgba(255,200,150,0.05)', dark: 'rgba(0,0,0,0.1)', strength: 0.6, rough: 0.5, clear: 0.25, seed: 519 }); footM.transparent = true;
const copperS = phys({ color: '#d9774a', metalness: 1, roughness: 0.32, emissive: '#000000' });
const steelS = phys({ color: '#d4dade', metalness: 0.85, roughness: 0.32, map: brushed });
const lampM = new THREE.MeshStandardMaterial({ color: '#5a2a10', emissive: '#ff8a1a', emissiveIntensity: 0, roughness: 0.3 });
const stringM = phys({ color: '#d8c59a', roughness: 0.9 });
const plugM = procMat({ base: '#202124', spots: 2000, spotSize: 0.8, strength: 0.5, rough: 0.5, seed: 521 });

// ---------------------------------------------------------------- STUFE 1: Steine, Topf, Äste, Feuer
const STONES = []; { let s = 3; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 3; i++) { const g = new THREE.DodecahedronGeometry(0.026, 1); const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k); const f = 1 + 0.12 * Math.sin(x * 90 + i) * Math.cos(z * 70 + i * 2); p.setXYZ(k, x * f * 1.15, y * f * 0.85, z * f); } g.computeVertexNormals(); const a = Math.PI / 2 + i * Math.PI * 2 / 3; const o = mk(g, stoneM, scene); STONES.push({ o, p: V(Math.cos(a) * 0.052, 0.022, Math.sin(a) * 0.052), r: [r() * 3, r() * 3, r() * 3], a }); } }
const POTH = 0.045; // Topfboden auf den Steinen
const POT = grp(); const PR = 0.066, PH = 0.085;
{ const side = mk(new THREE.CylinderGeometry(PR, PR * 0.97, PH, 44, 1, true), potM, POT, 0, PH / 2, 0); potM.side = THREE.DoubleSide; mk(new THREE.CylinderGeometry(PR * 0.97, PR * 0.97, 0.003, 44), potM, POT, 0, 0.0015, 0);
  mk(new THREE.TorusGeometry(PR + 0.001, 0.0022, 8, 44), potM, POT, 0, PH, 0).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const h = mk(new THREE.TorusGeometry(0.018, 0.0018, 6, 18, Math.PI), steel, POT, s * (PR + 0.002), PH - 0.012, 0); h.rotation.set(0, s > 0 ? 0 : Math.PI, -Math.PI / 2 * s + Math.PI / 2); h.rotation.set(Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2); h.position.x = s * (PR + 0.0); for (const z of [-0.018, 0.018]) mk(new THREE.CylinderGeometry(0.003, 0.003, 0.004, 10), steel, POT, s * (PR + 0.001), PH - 0.012, z).rotation.z = Math.PI / 2; } }
const PWATER = mk(new THREE.CylinderGeometry(PR - 0.003, PR - 0.003, 1, 40), waterM, scene); PWATER.renderOrder = 3; PWATER.castShadow = false;
const PWTOP = mk(new THREE.CircleGeometry(PR - 0.003, 40), waterTop, scene); PWTOP.rotation.x = -Math.PI / 2; PWTOP.renderOrder = 4; PWTOP.castShadow = false;
const POUR = mk(new THREE.CylinderGeometry(0.006, 0.008, 1, 14, 1, true), waterTop, scene); POUR.renderOrder = 4; POUR.castShadow = false;
const STICKS = []; for (let i = 0; i < 4; i++) { const a = 0.3 + i * Math.PI / 2 + (i % 2) * 0.25; const o = rod(twigC, 0.0065, scene); const knot = rod(twigC, 0.004, scene); STICKS.push({ o, knot, a, y: 0.007 + (i % 2) * 0.008 }); }
const BUBS = []; for (let i = 0; i < 40; i++) { const o = mk(new THREE.SphereGeometry(0.0028, 8, 6), phys({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.6, depthWrite: false }), scene); o.castShadow = false; o.renderOrder = 4; BUBS.push(o); }
const potSoot = t => eIO(seg(t, 13.1, 14.6));

// ---------------------------------------------------------------- STUFE 2: Tauchsieder (Kupferrohr gebogen, Heizdraht, Holzgriff, Kabel)
// lokale Form: Schenkel bei x=±0,012 von y=0,07 runter auf 0,012, flache Spirale (r 0,032, 1,25 Windungen) auf y≈0
const HEAT_PTS = (() => { const P = [V(-0.012, 0.07, 0), V(-0.012, 0.016, 0)]; const n = 40; for (let i = 0; i <= n; i++) { const u = i / n; const a = Math.PI + u * Math.PI * 2 * 1.25; const r = 0.022 + 0.012 * Math.sin(u * Math.PI); P.push(V(Math.cos(a) * r * (u < 0.08 ? u / 0.08 * 0.5 + 0.5 : 1), 0.004 - 0.004 * u, Math.sin(a) * r)); } P.push(V(0.012, 0.012, 0)); P.push(V(0.012, 0.07, 0)); return polyCurve(P, 0.008); })();
const HN = 140; const HLEN = HEAT_PTS.getLength(); const HSAMP = []; for (let i = 0; i <= HN; i++) { const u = i / HN; HSAMP.push({ p: HEAT_PTS.getPointAt(u), tg: HEAT_PTS.getTangentAt(u) }); }
const HEATER = grp(); const ROD = mk(new THREE.BufferGeometry(), copperT, HEATER); ROD.castShadow = true;
function setRodBend(b) { const sb = cl(b) * HN; const ib = Math.floor(sb); const pts = []; for (let i = 0; i <= HN; i++) { if (i <= ib) pts.push(HSAMP[i].p.clone()); else { const base = HSAMP[ib]; pts.push(base.p.clone().addScaledVector(base.tg, (i - ib) / HN * HLEN)); } }
  ROD.geometry.dispose(); ROD.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, 0.0042, 10, false); }
const WIRE = growTube(HEAT_PTS, 260, 0.0016, nicrHot, HEATER, 6);
const SPOOL = grp(); { mk(new THREE.CylinderGeometry(0.009, 0.009, 0.016, 24), nicrWire, SPOOL).rotation.x = Math.PI / 2; for (const z of [-0.0095, 0.0095]) mk(new THREE.CylinderGeometry(0.015, 0.015, 0.003, 28), woodM, SPOOL, 0, 0, z).rotation.x = Math.PI / 2; mk(new THREE.CylinderGeometry(0.003, 0.003, 0.026, 10), steel, SPOOL).rotation.x = Math.PI / 2; }
const GRIP = grp(HEATER, 0, 0.07, 0); { mk(RB(0.05, 0.045, 0.026, 0.008), woodDarkC, GRIP, 0, 0.022, 0); for (const x of [-0.012, 0.012]) mk(new THREE.CylinderGeometry(0.0062, 0.0062, 0.006, 16), brass, GRIP, x, -0.001, 0); mk(new THREE.CylinderGeometry(0.004, 0.005, 0.012, 12), rubberM, GRIP, 0, 0.05, 0); }
const HCABLE_C = polyCurve([V(0, 0.126, 0), V(0, 0.16, 0), V(0.03, 0.2, -0.02), V(0.09, 0.2, -0.05), V(0.14, 0.12, -0.05)], 0.03); const HCABLE = growTube(HCABLE_C, 120, 0.0026, clothM, HEATER, 6);
const HPLUG = grp(HEATER); { mk(RB(0.016, 0.03, 0.016, 0.004), plugM, HPLUG); for (const s of [-1, 1]) { const p = rod(chrome, 0.0018, HPLUG); setRod(p, V(s * 0.0045, -0.014, 0), V(s * 0.0045, -0.03, 0)); } }
const HB = V(0.16, 0.36, 0); // Biege-Ort in der Luft

// ---------------------------------------------------------------- STUFE 3+4: Kanne
const KET = grp(); const KB = 0.072; // Boden der Kanne (Oberkante Fuß)
const FOOT = grp(KET); { mk(new THREE.CylinderGeometry(0.071, 0.074, KB - 0.006, 44), footM, FOOT, 0, (KB - 0.006) / 2 + 0.006, 0); mk(new THREE.CylinderGeometry(0.075, 0.075, 0.006, 44), rubberM, FOOT, 0, 0.003, 0);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; const r = mk(RB(0.004, 0.04, 0.006, 0.0015), footM, FOOT, Math.cos(a) * 0.0725, 0.038, Math.sin(a) * 0.0725); r.rotation.y = -a; } }
const BODY = grp(KET); { const pr = []; pr.push(new THREE.Vector2(0.0001, KB)); pr.push(new THREE.Vector2(0.068, KB)); for (let i = 0; i <= 20; i++) { const u = i / 20; pr.push(new THREE.Vector2(0.069 - 0.012 * u * u, KB + 0.004 + u * 0.165)); } pr.push(new THREE.Vector2(0.052, 0.245)); pr.push(new THREE.Vector2(0.046, 0.247));
  const lg = new THREE.LatheGeometry(pr, 56); const m = mk(lg, chromeK, BODY); m.renderOrder = 2;
  for (const y of [KB + 0.012, 0.236]) mk(new THREE.TorusGeometry(y > 0.2 ? 0.0575 : 0.0695, 0.0016, 8, 56), chromeK, BODY, 0, y, 0).rotation.x = Math.PI / 2;
  const sp = mk(new THREE.CylinderGeometry(0.0075, 0.015, 0.11, 24, 1, true), chromeK, BODY, 0, 0, 0); chromeK.side = THREE.DoubleSide; const d = V(0.5, 1, 0).normalize(); sp.quaternion.copy(qFromTo(V(0, 1, 0), d)); sp.position.set(0.06, 0.12, 0).addScaledVector(d, 0.055);
  mk(new THREE.TorusGeometry(0.0078, 0.0014, 8, 20), chromeK, BODY, 0, 0, 0).position.set(0.06, 0.12, 0).addScaledVector(d, 0.11); BODY.children[BODY.children.length - 1].quaternion.copy(qFromTo(V(0, 0, 1), d)); }
const SPOUT = V(0.06, 0.12, 0).addScaledVector(V(0.5, 1, 0).normalize(), 0.115);
const KWATER = mk(new THREE.CylinderGeometry(0.064, 0.064, 1, 40), waterM, KET); KWATER.renderOrder = 3; KWATER.castShadow = false;
const LID = grp(KET); { mk(new THREE.CylinderGeometry(0.05, 0.052, 0.006, 44), chromeK, LID, 0, 0.003, 0); mk(new THREE.SphereGeometry(0.05, 40, 8, 0, Math.PI * 2, 0, 0.35), chromeK, LID, 0, -0.04, 0); mk(new THREE.CylinderGeometry(0.008, 0.012, 0.016, 20), bakeK, LID, 0, 0.018, 0); mk(new THREE.SphereGeometry(0.012, 20, 10), bakeK, LID, 0, 0.028, 0).scale.y = 0.6; }
const HANDLE = grp(KET); const HCURVE = new THREE.CatmullRomCurve3([V(-0.064, 0.214, 0), V(-0.1, 0.214, 0), V(-0.124, 0.192, 0), V(-0.126, 0.13, 0), V(-0.115, 0.104, 0), V(-0.064, 0.1, 0)]);
{ mk(new THREE.TubeGeometry(HCURVE, 64, 0.0115, 14, false), bakeK, HANDLE).renderOrder = 2; for (const y of [0.214, 0.1]) mk(RB(0.02, 0.022, 0.028, 0.005), bakeK, HANDLE, -0.068, y, 0); }
const HSCREWS = [{ p: V(-0.07, 0.225, 0), ax: V(0, 1, 0), t0: 31.45 }, { p: V(-0.07, 0.089, 0), ax: V(0, -1, 0), t0: 31.95 }].map(o => { const s = makeScrew(0.012, 0.0032, chrome); KET.add(s); return { ...o, s }; });
// Schalterkasten unter dem Griff
const BOX = grp(KET); const BX0 = -0.078, BX1 = -0.128, BY0 = 0.03, BY1 = 0.076, BZ = 0.022;
{ const w = BX0 - BX1, h = BY1 - BY0; const fr = mk(RB(w, h, 0.003, 0.001), footM, BOX, (BX0 + BX1) / 2, (BY0 + BY1) / 2, BZ - 0.0015); fr.renderOrder = 2; const bk = mk(RB(w, h, 0.003, 0.001), footM, BOX, (BX0 + BX1) / 2, (BY0 + BY1) / 2, -BZ + 0.0015);
  mk(RB(w, 0.003, 2 * BZ, 0.001), footM, BOX, (BX0 + BX1) / 2, BY0 + 0.0015, 0); const tp = mk(RB(w, 0.003, 2 * BZ, 0.001), footM, BOX, (BX0 + BX1) / 2, BY1 - 0.0015, 0); tp.renderOrder = 2;
  const sd = mk(RB(0.003, h, 2 * BZ, 0.001), footM, BOX, BX1 + 0.0015, (BY0 + BY1) / 2, 0); sd.renderOrder = 2; }
const LAMP = mk(new THREE.SphereGeometry(0.0042, 16, 10), lampM, BOX, -0.09, 0.04, BZ + 0.001); LAMP.scale.z = 0.5;
const ARM = grp(BOX, -0.1, 0.06, 0); { mk(RB(0.046, 0.004, 0.012, 0.0012), plugM, ARM, -0.023, 0, 0); mk(RB(0.014, 0.011, 0.02, 0.004), plugM, ARM, -0.044, 0.003, 0); mk(new THREE.CylinderGeometry(0.0025, 0.0025, 0.016, 12), steel, ARM).rotation.x = Math.PI / 2; }
// Bimetall-Streifen (Kupfer unten, Stahl oben), fest bei x=-0,084, frei bis x=-0,12
const SX0 = -0.084, SX1 = -0.121, SY = 0.049;
function stripGeo(th) { const g = new THREE.BoxGeometry(SX0 - SX1, th, 0.014, 24, 1, 1); g.translate((SX0 + SX1) / 2, 0, 0); g.userData.orig = g.attributes.position.array.slice(); return g; }
const STRIP = grp(KET); const SCU = mk(stripGeo(0.0019), copperS, STRIP); const SST = mk(stripGeo(0.0019), steelS, STRIP);
const RIVETS = [-0.0045, 0.0045].map(z => { const g = grp(KET); mk(new THREE.SphereGeometry(0.0025, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), brass, g); mk(new THREE.CylinderGeometry(0.0012, 0.0012, 0.008, 8), brass, g, 0, -0.004, 0); return { g, z }; });
const stripLift = (k, x) => k * Math.pow((SX0 - x) / (SX0 - SX1), 2); // Hebung am Ort x bei Biegung k (m an der Spitze)
function setStrip(k) { for (const [m, y] of [[SCU, SY - 0.00095], [SST, SY + 0.00095]]) { const p = m.geometry.attributes.position, o = m.geometry.userData.orig; for (let i = 0; i < p.count; i++) { const x = o[i * 3]; p.setXYZ(i, x, o[i * 3 + 1] + y + stripLift(k, x), o[i * 3 + 2]); } p.needsUpdate = true; m.geometry.computeVertexNormals(); } }
// Dampf-Röhrchen
const TUBE_C = polyCurve([V(-0.03, 0.238, 0), V(-0.062, 0.232, 0), V(-0.094, 0.221, 0), V(-0.117, 0.196, 0), V(-0.119, 0.13, 0), V(-0.112, 0.094, 0), V(-0.098, 0.08, 0), V(-0.09, 0.068, 0), V(-0.09, 0.057, 0)], 0.008);
const copperTb = copperS.clone(); const STUBE = growTube(TUBE_C, 160, 0.0026, copperTb, KET, 8);
const KCABLE_C = polyCurve([V(0.0, 0.02, -0.074), V(0.0, 0.012, -0.11), V(0.06, 0.004, -0.2), V(0.18, 0.004, -0.26)], 0.03); const KCABLE = growTube(KCABLE_C, 100, 0.0028, clothM, KET, 6);
const KPLUG = grp(KET); { mk(RB(0.016, 0.03, 0.016, 0.004), plugM, KPLUG); for (const s of [-1, 1]) { const p = rod(chrome, 0.0018, KPLUG); setRod(p, V(s * 0.0045, 0.014, 0), V(s * 0.0045, 0.03, 0)); } }

// ---------------------------------------------------------------- PAYOFF: Schreibtisch am Winterabend
const ROOM = grp(); ROOM.visible = false;
const lampR = new THREE.PointLight('#ffb36b', 0, 3, 1.4); lampR.position.set(-0.45, 0.55, -0.2); scene.add(lampR); const winL = new THREE.PointLight('#8fb0ff', 0, 3, 1.6); winL.position.set(0.3, 0.6, -0.5); scene.add(winL); const rHemi = new THREE.HemisphereLight('#ffd2a0', '#3a2a1c', 0); scene.add(rHemi);
{ const [dk] = woodMat('#9a6a40', '#5a3a20', '70,40,18', 531); dk.map.repeat.set(3, 3); dk.normalMap.repeat.set(3, 3); dk.roughnessMap.repeat.set(3, 3); const desk = mk(new THREE.BoxGeometry(2.2, 0.04, 1.0), dk, ROOM, 0, -0.0205, -0.1); desk.receiveShadow = true;
  const wallM = procMat({ base: '#4d5a6e', spots: 6000, spotSize: 1.4, strength: 1, rough: 0.9, seed: 533, rep: [4, 2] }); mk(new THREE.PlaneGeometry(4, 2.6), wallM, ROOM, 0, 0.6, -0.6); const lw = mk(new THREE.PlaneGeometry(3, 2.6), wallM, ROOM, -1.1, 0.6, 0.4); lw.rotation.y = Math.PI / 2; const rw = mk(new THREE.PlaneGeometry(3, 2.6), wallM, ROOM, 1.1, 0.6, 0.4); rw.rotation.y = -Math.PI / 2;
  const fl = mk(new THREE.PlaneGeometry(4, 4), procMat({ base: '#3a2a20', spots: 9000, spotSize: 1.2, strength: 2, rough: 0.95, seed: 535 }), ROOM, 0, -0.75, 0.4); fl.rotation.x = -Math.PI / 2;
  // Fenster: verschneite Stadt nachts
  const wc = canv(320, 400, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0d1838'); gr.addColorStop(0.7, '#27396b'); gr.addColorStop(1, '#3a4a78'); g.fillStyle = gr; g.fillRect(0, 0, w, h); let s = 9; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let L = 0; L < 2; L++) { let x = -10; while (x < w) { const bw = 40 + r() * 50, bh = (L ? 150 : 100) + r() * 110; const y = h - bh + (L ? 40 : 0); g.fillStyle = L ? '#141a30' : '#1d2442'; g.fillRect(x, y, bw, h); g.fillStyle = '#e8eef8'; g.beginPath(); g.moveTo(x - 3, y + 2); g.lineTo(x + bw / 2, y - 18 - r() * 10); g.lineTo(x + bw + 3, y + 2); g.fill(); for (let yy = y + 14; yy < h - 10; yy += 18) for (let xx = x + 6; xx < x + bw - 8; xx += 13) if (r() > 0.55) { g.fillStyle = r() > 0.3 ? 'rgba(255,200,110,0.95)' : 'rgba(255,240,200,0.8)'; g.fillRect(xx, yy, 6, 8); } x += bw + 4; } }
    g.fillStyle = '#eef3fb'; g.fillRect(0, h - 22, w, 22); for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.5})`; g.beginPath(); g.arc(r() * w, r() * h, 0.8 + r() * 1.8, 0, 7); g.fill(); } });
  const wnd = mk(new THREE.PlaneGeometry(0.8, 1.0), new THREE.MeshBasicMaterial({ map: ctex(wc) }), ROOM, 0.2, 0.62, -0.595); wnd.castShadow = false; const fr = phys({ color: '#f2f2f0', roughness: 0.5 }); for (const [x, y, w, h] of [[0.2, 1.14, 0.86, 0.05], [0.2, 0.1, 0.86, 0.05], [-0.22, 0.62, 0.05, 1.08], [0.62, 0.62, 0.05, 1.08], [0.2, 0.62, 0.03, 1.0], [0.2, 0.62, 0.8, 0.03]]) mk(RB(w, h, 0.04, 0.004), fr, ROOM, x, y, -0.58);
  const curtM = procMat({ base: '#8a3a2a', spots: 8000, spotSize: 1, strength: 2, rough: 0.95, seed: 537, extra: (g, w, h) => { for (let x = 0; x < w; x += 24) { const gr = g.createLinearGradient(x, 0, x + 24, 0); gr.addColorStop(0, 'rgba(0,0,0,0.25)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.08)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = gr; g.fillRect(x, 0, 24, h); } } }); for (const x of [-0.38, 0.78]) mk(RB(0.22, 1.3, 0.03, 0.01), curtM, ROOM, x, 0.55, -0.55);
  // Schreibtischlampe, Bücher, Tasse
  const lamp = grp(ROOM, -0.45, 0, -0.25); mk(new THREE.CylinderGeometry(0.06, 0.07, 0.015, 24), blackM, lamp, 0, 0.0075, 0); const a1 = rod(blackM, 0.005, lamp); setRod(a1, V(0, 0.01, 0), V(0.05, 0.3, 0.02)); const a2 = rod(blackM, 0.005, lamp); setRod(a2, V(0.05, 0.3, 0.02), V(0.17, 0.36, 0.08)); const sh = mk(new THREE.ConeGeometry(0.07, 0.09, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#2c3e50', side: THREE.DoubleSide, roughness: 0.5 }), lamp, 0.19, 0.33, 0.09); sh.rotation.z = 0.5; const bulb = mk(new THREE.SphereGeometry(0.025, 16, 10), new THREE.MeshBasicMaterial({ color: '#fff2d0' }), lamp, 0.2, 0.3, 0.09); bulb.castShadow = false;
  const bcols = ['#2f5d8a', '#b8432f', '#e2a91c', '#3f7a5a', '#6a4a8a']; for (let i = 0; i < 5; i++) { const bk = procMat({ base: bcols[i], spots: 2000, spotSize: 1, strength: 1, rough: 0.7, seed: 540 + i }); const b = mk(RB(0.2 - i * 0.012, 0.03, 0.14, 0.004), bk, ROOM, -0.4 + (i % 2) * 0.01, 0.015 + i * 0.031, 0.12); b.rotation.y = 0.1 * (i - 2); mk(RB(0.19 - i * 0.012, 0.024, 0.135, 0.002), phys({ color: '#f1ead8', roughness: 0.9 }), ROOM, -0.4 + (i % 2) * 0.01 + 0.006, 0.015 + i * 0.031, 0.12).rotation.y = 0.1 * (i - 2); }
  const mugM = procMat({ base: '#d94f3a', spots: 3000, spotSize: 0.8, strength: 0.5, rough: 0.3, clear: 0.9, seed: 547 }); mugM.side = THREE.DoubleSide; const mug = grp(ROOM, 0.18, 0, 0.08); mk(new THREE.CylinderGeometry(0.038, 0.034, 0.095, 32, 1, true), mugM, mug, 0, 0.0475, 0); mk(new THREE.CylinderGeometry(0.034, 0.034, 0.004, 32), mugM, mug, 0, 0.002, 0); const hd = mk(new THREE.TorusGeometry(0.022, 0.006, 8, 20, Math.PI * 1.2), mugM, mug, 0.042, 0.05, 0); hd.rotation.z = -Math.PI * 0.6;
  const tea = mk(new THREE.CircleGeometry(0.035, 28), phys({ color: '#8a4a12', roughness: 0.1, clearcoat: 1 }), mug, 0, 0.08, 0); tea.rotation.x = -Math.PI / 2; const str = rod(stringM, 0.0007, mug); setRod(str, V(0.0, 0.08, 0.01), V(0.036, 0.098, 0.012)); mk(RB(0.02, 0.026, 0.003, 0.001), phys({ color: '#f2e6c8', roughness: 0.9 }), mug, 0.045, 0.085, 0.012);
  const note = mk(RB(0.07, 0.002, 0.07, 0.001), phys({ color: '#ffe066', roughness: 0.9 }), ROOM, -0.17, 0.001, 0.18); note.rotation.y = 0.3; const pen = rod(blueish = phys({ color: '#2a5fb0', roughness: 0.4 }), 0.004, ROOM); setRod(pen, V(-0.22, 0.004, 0.25), V(-0.1, 0.004, 0.29)); }
var blueish;
const MUGP = V(0.18, 0.095, 0.08);

ground.position.y = 0;
// ================================================================ ZUSTAND PRO FRAME
const ALL = [POT, PWATER, PWTOP, POUR, HEATER, SPOOL, KET, ...STONES.map(s => s.o), ...STICKS.map(s => s.o), ...STICKS.map(s => s.knot), ...BUBS];
let curT = 0; const L = (o, v) => o.position.copy(v);
function screwIn(sc, t0, dur, home, axis, travel = 0.01, turns = 6) { const t = curT; sc.visible = t >= t0 - 0.3; if (!sc.visible) return; const ax = axis.clone().normalize();
  const qa = qFromTo(V(0, -1, 0), ax.clone().multiplyScalar(-1)); const u = seg(t, t0, t0 + dur); const pre = seg(t, t0 - 0.3, t0);
  sc.position.copy(home).addScaledVector(ax, travel * (1 - eIO(u)) + 0.05 * (1 - eOut(pre))); sc.quaternion.copy(qa).multiply(E(0, -eIO(u) * turns * Math.PI * 2, 0)); }

function apply(t) {
  curT = t; ALL.forEach(o => o.visible = false); SMOKE.forEach(s => s.visible = false); STEAM.forEach(s => s.visible = false); FLAMES.forEach(s => s.visible = false); SPARKS.forEach(s => s.visible = false); fireL.intensity = 0;
  stage1(t); stage2(t); kettle(t);
}
// ---------------------------------------------------------------- STUFE 1
const fireK = t => sm(seg(t, 9.2, 10.0)) * (1 - sm(seg(t, 15.1, 15.6)));
const potY = t => t < 15.45 ? POTH : lerp(POTH, 0, eIO(seg(t, 15.45, 16.0)));
const potWater = t => 0.006 + 0.052 * eIO(seg(t, 6.1, 7.3)) - 0.004 * eIO(seg(t, 11.2, 14.0));
function boilBubbles(t, C, R, y0, y1, k, n = 40, i0 = 0) { if (k <= 0.02) return; for (let i = 0; i < n; i++) { const b = BUBS[(i0 + i) % BUBS.length]; const per = 0.7 + (i % 5) * 0.12; const ph = ((t / per + i * 0.137) % 1); if ((i / n) > k) continue; b.visible = true; const a = i * 2.4, r = R * (0.25 + 0.7 * ((i * 7) % 10) / 10); b.position.copy(C).add(V(Math.cos(a) * r + Math.sin(ph * 9 + i) * 0.002, lerp(y0, y1, ph), Math.sin(a) * r)); b.scale.setScalar(0.6 + ph * 0.9); } }
function stage1(t) {
  if (t < 4.6 || t > 26.95) return;
  // Steine fliegen einzeln ein (4,95 / 5,25 / 5,55), fliegen bei "Feuer weg" raus
  STONES.forEach((s, i) => { const t0 = 4.95 + i * 0.3; if (t < t0 || t > 16.0) return; s.o.visible = true; const away = eIn(seg(t, 15.35 + i * 0.05, 15.95)); const out = V(Math.cos(s.a), 0, Math.sin(s.a));
    L(s.o, fly(t, t0, t0 + 0.42, s.p.clone().add(V(0, 0.22, 0)).addScaledVector(out, 0.12), s.p, 0.6, 0.0).addScaledVector(out, 0.35 * away).add(V(0, 0.2 * away, 0))); s.o.rotation.set(s.r[0] + (1 - eOut(seg(t, t0, t0 + 0.42))) * 2 + away * 3, s.r[1], s.r[2]); });
  // Topf landet (5,6–6,1), Wasser läuft ein (6,1–7,3)
  if (t > 5.55 && t < 26.9) { POT.visible = true; const away = eIn(seg(t, 26.2, 26.85)); const home = V(0, potY(t), 0); L(POT, fly(t, 5.55, 6.1, home.clone().add(V(-0.12, 0.25, 0.08)), home, 0.7, 0.02).add(V(-0.45 * away, 0.3 * away, -0.2 * away))); POT.rotation.set((1 - eOut(seg(t, 5.55, 6.1))) * 0.7 + away * 0.8, 0, away * 0.5);
    const soot = potSoot(t); potM.color.setRGB(1 - 0.82 * soot, 1 - 0.83 * soot, 1 - 0.84 * soot);
    if (away < 0.02) { const wl = potWater(t); const by = POT.position.y + 0.003; PWATER.visible = PWTOP.visible = true; PWATER.scale.set(1, wl, 1); PWATER.position.set(0, by + wl / 2, 0); const sl = 0.002 * Math.sin(t * 7) * (t > 23.5 && t < 25.5 ? 1 : 0.2); PWTOP.position.set(0, by + wl, 0); PWTOP.rotation.set(-Math.PI / 2 + sl * 4, 0, 0);
      const pr = win(t, 6.0, 7.35, 0.15); if (pr > 0.02) { POUR.visible = true; const top = 0.35, bot = by + wl; POUR.scale.set(pr, top - bot, pr); POUR.position.set(0.01, (top + bot) / 2, 0.0); }
      // Kochen: Feuer (10,8–15,2), Tauchsieder (22,7–25,8)
      const boil = Math.max(sm(seg(t, 10.6, 11.4)) * (1 - sm(seg(t, 15.0, 15.6))), sm(seg(t, 22.7, 23.4)));
      boilBubbles(t, V(0, by, 0), PR - 0.012, 0.004, wl, boil, 34);
      puffs(STEAM, 0, 12, t, V(0, by + wl + 0.01, 0), 10.9, 15.3, V(0, 0.07, 0), 0.02, '#ffffff', 0.32, 0.03, 1.6);
      puffs(STEAM, 0, 12, t, V(0, by + wl + 0.01, 0), 22.9, 26.0, V(0, 0.07, 0), 0.02, '#ffffff', 0.32, 0.03, 1.6); } }
  // Äste schieben sich drunter (7,8–9,0), Feuer (9,2–15,4), Ruß-Rauch (13,0–15,2)
  STICKS.forEach((s, i) => { const t0 = 7.8 + i * 0.28; if (t < t0 || t > 15.8) return; s.o.visible = s.knot.visible = true; const away = eIn(seg(t, 15.05 + i * 0.06, 15.7)); const d = V(Math.cos(s.a), 0, Math.sin(s.a)); const slide = 0.12 * (1 - eOut(seg(t, t0, t0 + 0.4)));
    const char = sm(seg(t, 10.0, 14.5)); twigC.color.setRGB(1 - 0.6 * char, 1 - 0.65 * char, 1 - 0.7 * char);
    const A = d.clone().multiplyScalar(-0.03 + slide).add(V(0, s.y, 0)), B = d.clone().multiplyScalar(0.11 + slide).add(V(0, s.y + 0.004, 0)); const off = d.clone().multiplyScalar(0.25 * away).add(V(0, 0.15 * away, 0)); setRod(s.o, A.add(off), B.add(off)); const m = A.clone().lerp(B, 0.6); setRod(s.knot, m, m.clone().add(V(-d.z * 0.022, 0.008, d.x * 0.022))); });
  const fk = fireK(t); if (fk > 0.01) { fireL.intensity = 1.6 * fk * (0.85 + 0.15 * Math.sin(t * 23)); fireL.position.set(0, 0.03, 0.02);
    FLAMES.forEach((f, k) => { const per = 0.45 + (k % 4) * 0.08; const ph = ((t / per + k * 0.21) % 1); f.visible = true; const a = k * 2.1, r = 0.028 * (1 - ph) * ((k % 3) / 3 + 0.4); f.position.set(Math.cos(a) * r, 0.012 + ph * 0.035, Math.sin(a) * r); f.scale.setScalar(fk * (0.03 - ph * 0.018) * (k % 2 ? 1 : 0.7)); f.material.color.set(ph < 0.35 ? '#ffd27a' : '#ff6a1a'); f.material.opacity = fk * 0.85 * Math.sin(Math.min(1, ph * 1.3) * Math.PI); }); }
  if (t > 12.9 && t < 15.8) puffs(SMOKE, 0, 14, t, V(0, 0.05, 0), 13.0, 15.3, V(0, 0.08, 0), 0.05, '#2b2b2e', 0.4 * (1 - seg(t, 15.0, 15.6)), 0.035, 1.3);
}
// ---------------------------------------------------------------- STUFE 2 (Tauchsieder) – bis 28,0 als Heizschlaufe weiter genutzt
const heatGlow = t => Math.max(sm(seg(t, 21.0, 21.8)) * (1 - sm(seg(t, 22.4, 23.0))) * 1.0, 0.25 * sm(seg(t, 22.4, 23.0)) * (1 - sm(seg(t, 25.8, 26.4))), 0.2 * sm(seg(t, 33.2, 34.0)) * (1 - seg(t, 38.6, 38.7)), sm(seg(t, 38.6, 39.2)) * 1.4 * (1 - sm(seg(t, 39.8, 40.4))), 0.15 * sm(seg(t, 48.5, 49.0)) * (1 - sm(seg(t, 52.7, 53.4))), 0.15 * win(t, 54.9, 57.6, 0.2));
function heaterPose(t) { // Position + Drehung der Heizschlaufe (lokaler Ursprung = Spiralmitte)
  const tilt = t > 23.6 && t < 26.2 ? 0.42 * eIO(seg(t, 23.7, 24.6)) + 0.04 * Math.sin((t - 23.7) * 9) * seg(t, 23.7, 24.0) * (1 - seg(t, 24.4, 24.8)) - 0.42 * eIO(seg(t, 25.4, 26.1)) : 0;
  let p, q;
  if (t < 21.8) { p = fly(t, 15.7, 16.3, HB.clone().add(V(0.2, 0.25, 0.1)), HB, 0.6, 0.0); q = E(0, 0, 0); }
  else if (t < 27.0) { const dip = eIO(seg(t, 21.8, 22.6)); const dipP = V(0, 0.022, 0); p = HB.clone().lerp(dipP, dip); p.y += Math.sin(dip * Math.PI) * 0.03; p.x += 0.025 * Math.sin(tilt); q = E(0, 0, -tilt); }
  else { const u = eIO(seg(t, 27.1, 28.1)); p = V(0, 0.022, 0).lerp(V(0, KB + 0.012, 0), u); p.y += Math.sin(u * Math.PI) * 0.09; q = E(Math.PI * u, 0, 0); }
  return { p, q }; }
function stage2(t) {
  if (t < 15.7) return;
  const ps = heaterPose(t); if (t < 28.1) { HEATER.visible = true; HEATER.position.copy(ps.p); HEATER.quaternion.copy(ps.q); } else return; // ab 28,1 übernimmt die Kanne (kettle()) – gleiche Pose
  setRodBend(eIO(seg(t, 16.3, 18.0)));
  const xr = win(t, 18.05, 21.0, 0.3); copperT.opacity = 1 - 0.5 * xr; copperT.depthWrite = xr < 0.05;
  grow(WIRE, eIO(seg(t, 18.2, 19.5)));
  if (t > 17.9 && t < 20.0) { SPOOL.visible = true; HEATER.updateMatrixWorld(true); const u = eIO(seg(t, 18.2, 19.5)); const tip = HEAT_PTS.getPointAt(Math.max(0.001, u)); const start = W2(HEATER, -0.012, 0.07, 0).add(V(0, 0.022, 0)); const tipW = W2(HEATER, tip.x, tip.y, tip.z);
    // Spule fährt kurz an die Spitze mit, dann zurück: Draht kommt aus der Spule
    const arr = eOut(seg(t, 17.9, 18.2)), lv = eIn(seg(t, 19.55, 19.95)); L(SPOOL, start.clone().lerp(tipW.clone().add(V(0, 0.022, 0)), 0.0).add(V(0.0, 0.12 * (1 - arr) + 0.2 * lv, 0.1 * (1 - arr)))); SPOOL.rotation.set(0, 0, -u * 30); }
  const g = heatGlow(t); nicrHot.emissive.setRGB(1.0 * g, 0.35 * g * g, 0.05 * g); nicrHot.emissiveIntensity = 2.2; copperT.emissive.setRGB(0.6 * g, 0.13 * g, 0);
  // Holzgriff + Kabel (19,5–20,3), fliegen bei "Topf weg" ab
  const off = eIn(seg(t, 26.9, 27.35)); GRIP.visible = t > 19.45 && off < 0.99; GRIP.position.set(0, 0.07 + 0.12 * (1 - eOut(seg(t, 19.45, 19.85))) + 0.3 * off, 0.08 * off); GRIP.rotation.set(0, (1 - eOut(seg(t, 19.45, 19.85))) * 2, 0);
  const cg = eIO(seg(t, 19.75, 20.3)) * (1 - off); grow(HCABLE, cg); HCABLE.position.set(0, 0.3 * off, 0.08 * off); HPLUG.visible = t > 20.1 && off < 0.99; HPLUG.position.copy(HCABLE_C.getPointAt(1)).add(V(0, 0.08 * (1 - eOut(seg(t, 20.1, 20.35))) + 0.3 * off, 0.08 * off)); HPLUG.quaternion.copy(qFromTo(V(0, 1, 0), HCABLE_C.getTangentAt(0.999).negate()));
  if (t > 22.7 && t < 26.0) puffs(SMOKE, 14, 8, t, W2(HEATER, 0, 0.09, 0), 23.7, 24.9, V(0.03, 0.04, 0.02), 0.012, '#d8eef8', 0.3, 0.02, 0.6);
}
// ---------------------------------------------------------------- KANNE (Haken 0–4,7 fertig; Bau ab 27,2; Payoff + Held)
const leverAng = t => { // 0 = AN, -0,38 = AUS (Knauf oben)
  if (t < 4.8) return t < 2.27 ? 0 : -0.38 * eOut(seg(t, 2.27, 2.34));
  if (t < 33.0) return -0.38; if (t < 40.3) return -0.38 * (1 - eOut(seg(t, 33.0, 33.08))) - 0.38 * eIO(seg(t, 39.95, 40.3));
  if (t < 48.4) return -0.38; if (t < 52.7) { const on = -0.38 * (1 - eOut(seg(t, 48.4, 48.48))); const lift = stripLift(stripK(t), -0.117) - 0.0071; return Math.min(on, lift > 0 ? -Math.atan2(lift, 0.017) : 0); }
  if (t < 54.9) return Math.min(-0.38 * eOut(seg(t, 52.7, 52.77)), -Math.atan2(Math.max(0, stripLift(stripK(t), -0.117) - 0.0071), 0.017));
  if (t < 57.55) return -0.38 * (1 - eOut(seg(t, 54.95, 55.03))); return -0.38 * eOut(seg(t, 57.55, 57.62)); };
const lampOn = t => leverAng(t) > -0.1 && !(t > 39.6 && t < 40.4);
const stripK = t => { if (t < 46.5) return 0; if (t < 50.4) return 0.0045 * eIO(seg(t, 46.6, 47.6)) * (1 - eIO(seg(t, 48.0, 48.5))); if (t < 54.9) return 0.012 * eIO(seg(t, 50.45, 52.75)) * (1 - eIO(seg(t, 53.6, 54.6))); if (t < 59) return 0.012 * eIO(seg(t, 56.6, 57.55)) * (1 - eIO(seg(t, 57.9, 58.6))); return 0; };
const kettleWater = t => t < 30 ? 0.12 * eIO(seg(t, 29.0, 29.85)) : t < 40.2 ? 0.12 - 0.112 * eIO(seg(t, 36.4, 38.7)) : 0.12;
function kettle(t) {
  const hook = t < 4.75, built = t > 27.2;
  if (!hook && !built) return; KET.visible = true;
  // Ganze Kanne: Haken fliegt nach oben weg (3,9–4,7)
  if (hook) { const up = eIn(seg(t, 3.85, 4.7)); KET.position.set(0.1 * up, 0.55 * up, -0.1 * up); KET.rotation.set(0.3 * up, 1.6 * up, 0.2 * up); } else { KET.position.set(0, 0, 0); KET.rotation.set(0, 0, 0); }
  const vis = (o, a) => { o.visible = hook || t > a; return o.visible; };
  // Fuß + Boden (27,3–28,0)
  if (vis(FOOT, 27.3)) { L(FOOT, hook ? V(0, 0, 0) : fly(t, 27.3, 27.95, V(-0.1, -0.15, 0.25), V(0, 0, 0), 0.5, 0.0)); }
  footM.opacity = 1 - 0.6 * (hook ? 0 : win(t, 27.9, 29.0, 0.25)); footM.depthWrite = footM.opacity > 0.97;
  // Heizschlaufe in der Kanne (Pose wie heaterPose ab 28,1)
  if (!hook && t >= 28.1) { HEATER.visible = true; const ps = heaterPose(t); HEATER.position.copy(ps.p); HEATER.quaternion.copy(ps.q); setRodBend(1); grow(WIRE, 1); GRIP.visible = false; HCABLE.visible = false; HPLUG.visible = false; copperT.opacity = 1; copperT.depthWrite = true;
    const g = heatGlow(t); nicrHot.emissive.setRGB(1.0 * g, 0.35 * g * g, 0.05 * g); copperT.emissive.setRGB(0.6 * g, 0.14 * g, 0); }
  // Körper senkt sich über die Schlaufe (28,35–29,15)
  if (vis(BODY, 28.3)) { L(BODY, hook ? V(0, 0, 0) : V(0, 0.32 * (1 - eOut(seg(t, 28.3, 29.15))), 0)); BODY.rotation.set(0, hook ? 0 : (1 - eOut(seg(t, 28.3, 29.15))) * 1.2, 0); }
  const xb = hook ? 0 : Math.max(win(t, 28.25, 30.2, 0.3) * 0.8, win(t, 36.2, 40.1, 0.35)); chromeK.opacity = 1 - 0.72 * xb; chromeK.depthWrite = xb < 0.05;
  const heat = hook ? 0 : sm(seg(t, 33.2, 34.4)) * (1 - sm(seg(t, 39.8, 40.4))); chromeK.emissive.setRGB(0.07 * heat, 0.012 * heat, 0);
  // Wasser in der Kanne (nur sichtbar bei Röntgen)
  { const wl = kettleWater(t); KWATER.visible = !hook && t > 29.0 && (xb > 0.05) && wl > 0.003; KWATER.scale.set(1, wl, 1); KWATER.position.set(0, KB + 0.003 + wl / 2, 0); }
  { const pr = hook ? 0 : win(t, 28.95, 29.85, 0.12); if (pr > 0.02) { POUR.visible = true; const top = 0.5, bot = KB + 0.003 + kettleWater(t); POUR.scale.set(pr, top - bot, pr); POUR.position.set(0.0, (top + bot) / 2, 0.0); }
    const bk = hook ? 0 : sm(seg(t, 36.2, 36.6)) * (1 - sm(seg(t, 38.5, 38.8))); if (bk > 0.02 && xb > 0.1) boilBubbles(t, V(0, KB + 0.003, 0), 0.05, 0.004, kettleWater(t), bk, 34); }
  if (vis(LID, 29.85)) { L(LID, hook ? V(0, 0.244, 0) : fly(t, 29.85, 30.4, V(0.06, 0.45, 0.06), V(0, 0.244, 0), 0.8, 0.02)); LID.rotation.set(hook ? 0 : (1 - eOut(seg(t, 29.85, 30.4))) * 1.0, 0, 0); }
  if (vis(HANDLE, 30.7)) { L(HANDLE, hook ? V(0, 0, 0) : fly(t, 30.7, 31.3, V(-0.25, 0.1, 0.1), V(0, 0, 0), 0.6, 0.03)); HANDLE.rotation.set(0, hook ? 0 : (1 - eOut(seg(t, 30.7, 31.3))) * -1.2, 0); }
  const xh = hook ? 0 : win(t, 40.45, 53.6, 0.35); bakeK.opacity = 1 - 0.75 * xh; bakeK.depthWrite = xh < 0.05;
  HSCREWS.forEach(s => { if (hook) { s.s.visible = true; s.s.position.copy(s.p); s.s.quaternion.copy(qFromTo(V(0, -1, 0), s.ax.clone().negate())); } else screwIn(s.s, s.t0, 0.42, s.p, s.ax, 0.01, 5); });
  // Schalterkasten, Hebel, Lampe, Kabel (32,25–33,0)
  if (vis(BOX, 32.25)) { L(BOX, hook ? V(0, 0, 0) : fly(t, 32.25, 32.7, V(-0.15, -0.05, 0.2), V(0, 0, 0), 0.5, 0.02)); }
  const xbox = hook ? 0 : Math.max(win(t, 42.7, 54.0, 0.35), win(t, 57.0, 57.9, 0.2) * 0); footM.opacity = Math.min(footM.opacity, 1 - 0.7 * xbox); footM.depthWrite = footM.opacity > 0.97;
  ARM.rotation.z = leverAng(t); lampM.emissiveIntensity = lampOn(t) && (hook || t > 33.0) ? 3 : 0;
  if (hook || t > 32.4) { const cg = hook ? 1 : eIO(seg(t, 32.4, 32.95)); grow(KCABLE, cg); KPLUG.visible = cg > 0.97; L(KPLUG, KCABLE_C.getPointAt(1)); KPLUG.quaternion.copy(qFromTo(V(0, -1, 0), KCABLE_C.getTangentAt(0.999))); } else { KCABLE.visible = false; KPLUG.visible = false; }
  // Dampf-Röhrchen wächst (40,6–42,5)
  if (hook || t > 40.5) grow(STUBE, hook ? 1 : eIO(seg(t, 40.6, 42.5))); else STUBE.visible = false;
  // Bimetall: Kupfer (43,7–44,35), Stahl (44,6–45,1), Nieten (45,6 / 45,9)
  STRIP.visible = hook || t > 43.6; SCU.visible = hook || t > 43.6; SST.visible = hook || t > 44.55;
  SCU.position.set(0, hook ? 0 : 0.09 * (1 - eOut(seg(t, 43.6, 44.3))), hook ? 0 : 0.05 * (1 - eOut(seg(t, 43.6, 44.3)))); SST.position.set(0, hook ? 0 : 0.09 * (1 - eOut(seg(t, 44.55, 45.1))), hook ? 0 : -0.05 * (1 - eOut(seg(t, 44.55, 45.1))));
  setStrip(stripK(t)); const hg = hook ? 0 : 0.8 * win(t, 46.6, 48.3, 0.3) + 0.6 * win(t, 50.0, 52.9, 0.3); copperS.emissive.setRGB(0.5 * hg, 0.1 * hg, 0);
  RIVETS.forEach((r, i) => { const h = 45.6 + i * 0.3; r.g.visible = hook || t > h - 0.35; const u = eOut(seg(t, h - 0.35, h)); r.g.position.set(SX0 - 0.004, SY + 0.0019 + (hook ? 0 : 0.05 * (1 - u)), r.z); r.g.scale.set(1, hook ? 0.8 : 1 - 0.2 * eOut(seg(t, h, h + 0.08)), 1); if (!hook && Math.abs(t - h) < 0.15) sparkBurst(t, h, W2(KET, SX0 - 0.004, SY + 0.003, r.z), 5, 0.06, 0.18); });
  // Dampf: aus der Tülle (Haken, Stufe 3 Kochen, Payoff) und durchs Röhrchen (48,7–50,6)
  const sp = W2(KET, SPOUT.x, SPOUT.y, SPOUT.z); const steamK = hook ? 1 - seg(t, 2.3, 3.4) : t > 33.4 && t < 40.3 ? sm(seg(t, 33.6, 35.0)) * (1 - sm(seg(t, 38.4, 39.4))) : t > 49.0 && t < 55.5 ? win(t, 49.0, 53.2, 0.4) : t > 55.2 && t < 58.4 ? win(t, 55.3, 57.8, 0.3) : 0;
  if (steamK > 0.02) STEAM.forEach((s, k) => { if (k >= 18) return; const per = 1.3; const ph = ((t / per + k / 18) % 1); s.visible = true; s.material.color.set('#ffffff'); s.position.copy(sp).add(V(0.03 * ph + Math.sin(k * 2.3 + ph * 4) * 0.012 * ph, 0.12 * ph, Math.cos(k * 1.7) * 0.012 * ph)); s.scale.setScalar(0.012 + 0.05 * ph); s.material.opacity = 0.42 * steamK * Math.sin(ph * Math.PI); });
  if (!hook && t > 48.72 && t < 53.4) STEAM.slice(18).forEach((s, k) => { const ph = ((t - 48.7) / 1.1 + k / 8) % 1; if (t - 48.7 < ph * 1.1) return; s.visible = true; const p = TUBE_C.getPointAt(ph); s.position.copy(W2(KET, p.x, p.y, p.z)).add(V(0, 0, 0.004)); s.scale.setScalar(0.012); s.material.opacity = 0.75 * win(t, 48.7, 53.2, 0.3) * Math.sin(ph * Math.PI); });
  // Stufe 3 durchgeglüht: Funken + Rauch (39,2–40,2)
  if (!hook && t > 39.1 && t < 40.6) { sparkBurst(t, 39.35, W2(KET, 0.02, KB + 0.02, 0.02), 14, 0.18, 0.5); puffs(SMOKE, 0, 10, t, V(0, KB + 0.04, 0), 39.3, 40.2, V(0, 0.12, 0), 0.02, '#2b2b2e', 0.45, 0.03, 0.9); }
}

// ================================================================ GLOW (genanntes Teil leuchtet kurz)
function glowAt(t) { }

// ================================================================ KAMERA (eine durchgehende Fahrt)
const R2D = Math.PI / 180;
const DS = 1.7; const KD = (t, tg, az, el, d0, f, d = d0 * DS) => ({ t, tg, p: [tg[0] + d * Math.sin(az * R2D) * Math.cos(el * R2D), tg[1] + d * Math.sin(el * R2D), tg[2] + d * Math.cos(az * R2D) * Math.cos(el * R2D)], f });
const KEYS = [
  // Haken
  KD(0.0, [-0.035, 0.15, 0], 25, 12, 0.44, 42), KD(1.2, [-0.06, 0.1, 0], -10, 10, 0.28, 40), KD(2.25, [-0.11, 0.066, 0.0], -22, 8, 0.15, 36), KD(3.3, [-0.03, 0.13, 0], 5, 14, 0.38, 42), KD(4.4, [0.0, 0.17, 0], 22, 8, 0.48, 44),
  // Stufe 1
  KD(5.5, [0, 0.05, 0], 35, 30, 0.36, 42), KD(6.9, [0, 0.07, 0], 15, 42, 0.3, 40), KD(8.5, [0, 0.03, 0], -20, 12, 0.32, 40), KD(10.0, [0, 0.04, 0], 8, 6, 0.28, 38), KD(11.5, [0, 0.07, 0], 30, 35, 0.3, 40), KD(13.3, [0, 0.06, 0], 62, 14, 0.34, 42), KD(14.7, [0.02, 0.07, 0], 40, 20, 0.42, 42),
  // Stufe 2
  KD(15.9, [0.1, 0.16, 0], 22, 12, 0.52, 44), KD(17.2, [0.16, 0.33, 0], 35, 10, 0.3, 42), KD(18.7, [0.148, 0.42, 0], 12, 8, 0.26, 40), KD(19.9, [0.16, 0.39, 0], -18, 10, 0.32, 42), KD(21.1, [0.16, 0.36, 0], 15, 16, 0.28, 40),
  KD(22.6, [0.03, 0.08, 0], 30, 24, 0.36, 42), KD(24.2, [0.03, 0.07, 0], 58, 14, 0.3, 40), KD(25.6, [0.01, 0.08, 0], 22, 20, 0.42, 42),
  // Stufe 3
  KD(26.9, [0, 0.09, 0], -5, 18, 0.44, 42), KD(28.0, [0, 0.07, 0], 30, 30, 0.32, 40), KD(29.3, [0, 0.14, 0], 15, 15, 0.46, 42), KD(30.4, [0, 0.2, 0], 40, 35, 0.34, 40), KD(31.7, [-0.08, 0.16, 0], -40, 15, 0.32, 40),
  KD(32.9, [-0.095, 0.065, 0.0], -15, 10, 0.24, 38), KD(34.5, [0.02, 0.15, 0], 25, 12, 0.46, 42), KD(36.3, [0, 0.14, 0], 5, 8, 0.44, 42), KD(38.0, [0, 0.11, 0], -20, 14, 0.34, 40), KD(39.5, [0, 0.095, 0], 10, 20, 0.27, 38),
  // Stufe 4
  KD(40.7, [-0.06, 0.2, 0], -30, 18, 0.34, 40), KD(42.1, [-0.1, 0.13, 0], -60, 8, 0.3, 40), KD(43.5, [-0.1, 0.058, 0.0], -18, 12, 0.17, 34), KD(45.1, [-0.1, 0.055, 0], 10, 20, 0.15, 32), KD(46.9, [-0.1, 0.055, 0], -4, 6, 0.145, 32),
  KD(48.6, [-0.1, 0.12, 0], -35, 10, 0.32, 40), KD(50.3, [-0.105, 0.058, 0], 2, 5, 0.155, 32), KD(52.0, [-0.11, 0.06, 0], 14, 6, 0.145, 30), KD(53.4, [-0.06, 0.1, 0], 0, 10, 0.3, 40), KD(54.6, [0.02, 0.14, 0], 25, 14, 0.46, 42),
  // Payoff
  KD(55.9, [0.06, 0.12, 0.03], 30, 14, 0.5, 44), KD(57.3, [-0.09, 0.075, 0], -15, 10, 0.24, 40), KD(58.3, [0.02, 0.13, 0], 15, 14, 0.46, 44),
  // Held
  KD(59.3, [0, 0.13, 0], -18, 12, 0.46, 44), KD(60.5, [0, 0.13, 0], 12, 12, 0.44, 44),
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
function camAt(t) { const P = V(0, 0, 0), Tg = V(0, 0, 0); let f = 0, ws = 0; const lo = 0, hi = window.DURATION;
  for (const [dt, w] of GW) { const tt = Math.min(hi, Math.max(lo, t + dt)); const c = camRaw(tt); P.addScaledVector(c.pos, w); Tg.addScaledVector(c.tg, w); f += c.fov * w; ws += w; }
  return { pos: P.multiplyScalar(1 / ws).toArray(), t: Tg.multiplyScalar(1 / ws).toArray(), fov: f / ws }; }

// ================================================================ OVERLAYS (nur dezente weiße Labels + grafische Hilfen)
const proj = (p, w, h) => { const q = p.clone().project(camera); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h, q.z]; };
const txt = (g, s, x, y, size, col = '#fff', align = 'center') => { g.save(); g.font = `900 ${size}px "DejaVu Sans", sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineWidth = size * 0.16; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(s, x, y); g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10; g.fillText(s, x, y); g.restore(); };
function arrow(g, x0, y0, x1, y1, col, wd = 14) { const a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * wd * 1.6, y1 - Math.sin(a) * wd * 1.6); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - 0.5) * wd * 3, y1 - Math.sin(a - 0.5) * wd * 3); g.lineTo(x1 - Math.cos(a + 0.5) * wd * 3, y1 - Math.sin(a + 0.5) * wd * 3); g.fill(); g.restore(); }
function flowArrows(g, P, a, t, n, len, col, dir) { g.save(); g.globalAlpha = a; for (let i = 0; i < n; i++) { const k = (t * 1.4 + i / n) % 1; const x = P[0] + (i - (n - 1) / 2) * 64; const y0 = P[1] + dir * k * 40; g.globalAlpha = a * Math.sin(k * Math.PI); arrow(g, x, y0, x, y0 + dir * len, col, 10); } g.restore(); }
function clockOv(g, x, y, r, ang, a, label) { g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(6,30,48,0.6)'; g.beginPath(); g.arc(x, y, r + 14, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ang / 12) * r * 0.5, y - Math.cos(ang / 12) * r * 0.5); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ang) * r * 0.8, y - Math.cos(ang) * r * 0.8); g.stroke(); g.restore(); g.save(); g.globalAlpha = a; txt(g, label, x, y + r + 56, 42, '#ffffff'); g.restore(); }
function label(g, x, y, s, a) { g.save(); g.globalAlpha = a * 0.92; g.font = '600 40px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s).width + 44; g.fillStyle = 'rgba(8,24,36,0.42)'; g.beginPath(); g.roundRect(x - w / 2, y - 32, w, 64, 32); g.fill(); g.fillStyle = '#ffffff'; g.fillText(s, x, y + 1); g.restore(); }
const fade = (t, a, b, f = 0.25) => seg(t, a, a + f) * (1 - seg(t, b - f, b));

// ================================================================ OVERLAYS (nur dezente weiße Labels + grafische Hilfen)
const STAGES = [[T.s1, 1, 'TOPF + FEUER', 'uralt'], [T.s2, 2, 'TAUCHSIEDER', '1890er'], [T.s3, 3, 'ELEKTRO-KANNE', '1922'], [T.s4, 4, 'BIMETALL-SCHALTER', '1955']];
const LABELS = [[16.5, 17.9, 'KUPFERROHR'], [18.4, 19.7, 'HEIZDRAHT'], [31.3, 32.7, 'BAKELIT'], [41.0, 42.5, 'DAMPFRÖHRCHEN'], [44.2, 46.2, 'KUPFER + STAHL']];
function dblArrow(g, x0, x1, y, col, a) { g.save(); g.globalAlpha = a; arrow(g, (x0 + x1) / 2, y, x0, y, col, 9); arrow(g, (x0 + x1) / 2, y, x1, y, col, 9); g.restore(); }
function overlay(t) {
  return (g, w, h) => {
    const room = t > T.pay - 0.2 && t < T.hero - 0.3;
    const vg = g.createRadialGradient(w / 2, h * 0.47, h * 0.28, w / 2, h * 0.5, h * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, room ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.32)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    if (t > T.s1 - 0.1 && t < T.pay - 0.3) { let s = STAGES[0]; for (const S2 of STAGES) if (t >= S2[0]) s = S2; const pop = 1 + 0.35 * Math.max(0, 1 - (t - s[0]) / 0.35); const fin = seg(t, T.s1 - 0.1, T.s1 + 0.15);
      g.save(); g.globalAlpha = fin; g.translate(64, 250); g.scale(pop, pop); g.font = '900 60px "DejaVu Sans", sans-serif'; g.textBaseline = 'middle'; const tx = 'STUFE ' + s[1], tw = g.measureText(tx).width; g.font = '800 32px "DejaVu Sans", sans-serif'; const sw = g.measureText(s[2] + (s[3] ? '  ·  ' + s[3] : '')).width;
      g.fillStyle = 'rgba(6,30,48,0.55)'; g.beginPath(); g.roundRect(-18, -44, Math.max(tw, sw) + 36, 134, 18); g.fill();
      g.font = '900 60px "DejaVu Sans", sans-serif'; g.fillStyle = '#ffd21a'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 12; g.fillText(tx, 0, 2); g.font = '800 32px "DejaVu Sans", sans-serif'; g.fillStyle = '#fff'; g.fillText(s[2], 0, 60); if (s[3]) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillText('  ·  ' + s[3], g.measureText(s[2]).width, 60); } g.restore(); }
    for (const [a, b, s] of LABELS) { const k = fade(t, a, b); if (k > 0) label(g, w / 2, 520, s, k); }
    { const a = fade(t, 11.4, 13.0); if (a > 0) clockOv(g, w - 180, 330, 76, (t - 11.4) * 7, a, '20 MIN'); }
    { const a = fade(t, 36.3, 39.0); if (a > 0) clockOv(g, w - 180, 330, 76, (t - 36.3) * 9, a, '1 STUNDE'); }
    // Strom fließt (20,0–21,3): Pfeile entlang des Kabels zum Griff
    { const a = fade(t, 20.0, 21.4, 0.25); if (a > 0) { HEATER.updateMatrixWorld(true); const pA = HCABLE_C.getPointAt(0.85), pB = HCABLE_C.getPointAt(0.15); arrowsTo(g, proj(W2(HEATER, pA.x, pA.y, pA.z), w, h), proj(W2(HEATER, pB.x, pB.y, pB.z), w, h), a * 0.9, t, 3, '#ffd21a'); } }
    // Kupfer dehnt sich stärker aus (46,6–48,4): langer Pfeil am Kupfer, kurzer am Stahl
    { const a = fade(t, 46.6, 48.4, 0.25); if (a > 0) { KET.updateMatrixWorld(true); const k = stripK(t); const yC = SY - 0.0045 + stripLift(k, -0.1), yS = SY + 0.0055 + stripLift(k, -0.1);
        const c0 = proj(W2(KET, SX0 - 0.002, yC, 0.008), w, h), c1 = proj(W2(KET, SX1 - 0.002, yC, 0.008), w, h), s0 = proj(W2(KET, SX0 - 0.008, yS, 0.008), w, h), s1 = proj(W2(KET, SX1 + 0.006, yS, 0.008), w, h);
        const grow = eOut(seg(t, 46.7, 47.6)); const ext = (c1[0] - c0[0]) * 0.18 * grow; dblArrow(g, c0[0] + ext, c1[0] - ext, c0[1] + 34, '#ff9a4a', a); dblArrow(g, s0[0], s1[0], s0[1] - 34, '#e8eef4', a * 0.9); } }
  };
}
function arrowsTo(g, A, B, a, t, n, col) { g.save(); for (let i = 0; i < n; i++) { const k = (t * 1.3 + i / n) % 1; const x0 = lerp(A[0], B[0], k * 0.6), y0 = lerp(A[1], B[1], k * 0.6), x1 = lerp(A[0], B[0], k * 0.6 + 0.35), y1 = lerp(A[1], B[1], k * 0.6 + 0.35); g.globalAlpha = a * Math.sin(k * Math.PI); arrow(g, x0, y0, x1, y1, col, 10); } g.restore(); }

// ================================================================ PRO FRAME
// Welt: 0 = Cyan-Studio, 1 = Schreibtisch am Winterabend (Überblendung zweier Renders mit identischer Kamera)
const ROOMBG = new THREE.Color('#141826');
function setWorld(k) { const b = k > 0.5; ROOM.visible = b; scene.background = b ? ROOMBG : BG; ground.visible = !b;
  key.intensity = b ? 11 : 22; rim.intensity = b ? 10 : 22; fill.intensity = b ? 0.14 : 0.4; hemi.intensity = b ? 0.12 : 0.45; key.color.set(b ? '#ffcf96' : '#fff0dc'); rim.color.set(b ? '#9fbcff' : '#a8e6ff');
  lampR.intensity = b ? 1.6 : 0; winL.intensity = b ? 0.8 : 0; rHemi.intensity = b ? 0.35 : 0; scene.environmentIntensity = b ? 0.2 : 0.32; bokeh.uniforms.aperture.value = b ? 0.0022 : 0.0032; }
const worldMix = t => t < 54.55 ? 0 : t < 55.15 ? sm(seg(t, 54.55, 55.15)) : t < 58.25 ? 1 : 1 - sm(seg(t, 58.25, 58.85));
window.frameCfg = t => {
  const cam = camAt(t); const tg = V(...cam.t); camera.position.fromArray(cam.pos); CAMP = V(...cam.pos);
  camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.lookAt(tg); camera.updateMatrixWorld(true);
  apply(t);
  key.position.copy(tg).add(V(-0.9, 1.3, 1.2)); key.target.position.copy(tg); rim.position.copy(tg).add(V(1.1, 0.8, -1.1)); rim.target.position.copy(tg); fill.position.copy(tg).add(V(1, 0.8, 1.5)); fill.target.position.copy(tg);
  bokeh.uniforms.focus.value = V(...cam.pos).distanceTo(tg);
  const m = worldMix(t); setWorld(m);
  return { pos: cam.pos, t: cam.t, fov: cam.fov, overlay: overlay(t), mix: m };
};
{ const W2c = 1080, H2c = 1920; const oA = document.createElement('canvas'); oA.width = W2c; oA.height = H2c; const gA = oA.getContext('2d'); const oB = document.createElement('canvas'); oB.width = W2c; oB.height = H2c; const gB = oB.getContext('2d');
  const draw = (k, ctx) => { setWorld(k); scene.updateMatrixWorld(true); composer.render(); ctx.filter = window.GRADE || 'none'; ctx.globalAlpha = 1; ctx.drawImage(renderer.domElement, 0, 0); ctx.filter = 'none'; };
  window.renderAt = (cfg) => { camera.fov = cfg.fov || 50; camera.updateProjectionMatrix(); camera.position.fromArray(cfg.pos); camera.up.set(0, 1, 0); camera.lookAt(new THREE.Vector3(...cfg.t)); camera.updateMatrixWorld(true);
    const m = cfg.mix || 0;
    if (m <= 0.002) draw(0, gA); else if (m >= 0.998) draw(1, gA);
    else { draw(0, gA); draw(1, gB); gA.globalAlpha = m; gA.drawImage(oB, 0, 0); gA.globalAlpha = 1; }
    if (cfg.overlay) cfg.overlay(gA, W2c, H2c);
    return oA.toDataURL('image/jpeg', 0.92); }; }
window.CAMDBG = camAt;
window.VIDEO_READY = true;
