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



// ======================================================================= #14 MIKROWELLE – Zeiten (Scribe-Wortzeiten, Pausen auf 0,1 s gekürzt, atempo 1,05)
const T = { s1: 0.25, s2: 18.54, s3: 30.8, s4: 42.65, pay: 54.55, hero: 58.4 };
window.DURATION = 60.92;
const win = (t, a, b, f = 0.3) => seg(t, a, a + f) * (1 - seg(t, b - f, b));
let CAMP = V(0, 0.3, 0.6);
function sparkBurst(t, t0, p, n = 10, sp = 0.2, life = 0.5) { for (let k = 0; k < n; k++) { const s = SPARKS[k % SPARKS.length]; const age = t - t0 - (k % 4) * 0.02; if (age < 0 || age > life) continue; s.visible = true; const a = k * 2.399, el = 0.3 + (k % 5) * 0.18; const v = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)).multiplyScalar(sp * (0.6 + (k % 3) * 0.25)); s.position.copy(p).addScaledVector(v, age).add(V(0, -1.2 * age * age, 0)); s.scale.setScalar(1.2 * (1 - age / life) + 0.1); } }
const STEAM = []; for (let i = 0; i < 20; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.renderOrder = 8; s.visible = false; scene.add(s); STEAM.push(s); }
function steamAt(t, src, k, n = 12, per = 1.4, rise = 0.09, size = 0.03) { if (k < 0.02) return; for (let i = 0; i < n; i++) { const s = STEAM[i]; const ph = ((t / per + i / n) % 1); s.visible = true; s.position.copy(src).add(V(Math.sin(i * 2.3 + ph * 3) * 0.02 * (0.3 + ph), rise * ph, Math.cos(i * 1.7) * 0.015 * (0.3 + ph))); s.scale.setScalar(size * (0.4 + ph * 1.4)); s.material.opacity = 0.35 * k * Math.sin(ph * Math.PI); } }

const plugM = procMat({ base: '#202124', spots: 2000, spotSize: 0.8, strength: 0.5, rough: 0.5, seed: 521 });
// ---------------------------------------------------------------- Materialien
const copperM = phys({ color: '#e08a5a', metalness: 0.8, roughness: 0.3, emissive: '#000000' }); { const s2 = scratchMaps(601, [2, 2]); copperM.normalMap = s2.normalMap; copperM.normalScale = new THREE.Vector2(0.3, 0.3); copperM.roughnessMap = s2.roughnessMap; copperM.roughness = 0.42; }
const finM = phys({ color: '#e4e9ee', metalness: 0.55, roughness: 0.32, map: brushed }); { const s2 = scratchMaps(603, [1, 1]); finM.normalMap = s2.normalMap; finM.normalScale = new THREE.Vector2(0.2, 0.2); }
const ceramicM = procMat({ base: '#eeeae2', spots: 3000, spotSize: 0.8, strength: 0.5, rough: 0.3, clear: 0.8, seed: 605 });
const antM = phys({ color: '#c9d1d8', metalness: 1, roughness: 0.25, emissive: '#000000' });
const boxM = phys({ color: '#f2f4f6', metalness: 0.55, roughness: 0.35, map: brushed, transparent: true, side: THREE.DoubleSide }); { const s2 = scratchMaps(607, [3, 3]); boxM.normalMap = s2.normalMap; boxM.normalScale = new THREE.Vector2(0.25, 0.25); boxM.roughnessMap = s2.roughnessMap; boxM.roughness = 0.4; }
const innerM = procMat({ base: '#e8e2d2', spots: 4000, spotSize: 1, strength: 0.6, rough: 0.55, seed: 609 }); innerM.transparent = true; innerM.emissive = new THREE.Color('#000000');
const panelM = procMat({ base: '#2a2d33', spots: 6000, spotSize: 0.9, strength: 0.8, rough: 0.45, clear: 0.3, seed: 611 }); panelM.transparent = true;
const doorFrM = procMat({ base: '#1d1f23', spots: 6000, spotSize: 0.9, strength: 0.8, rough: 0.4, clear: 0.4, seed: 613 }); doorFrM.transparent = true;
const glassM = phys({ color: '#9fb8c4', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.22, depthWrite: false, clearcoat: 1 });
const meshTex = ctex(canv(256, 256, (g, w, h) => { g.fillStyle = 'rgba(30,32,36,1)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc(x * 32 + 16 + (y % 2) * 16, y * 32 + 16, 11, 0, 7); g.fill(); } }), [14, 10]);
const lochM = new THREE.MeshStandardMaterial({ map: meshTex, transparent: true, alphaTest: 0.02, metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide, color: '#ffffff' });
const choc = procMat({ base: '#4a2716', spots: 3000, spotSize: 1, light: 'rgba(255,200,150,0.05)', dark: 'rgba(0,0,0,0.12)', strength: 1, rough: 0.35, clear: 0.6, seed: 615, extra: (g, w, h, hg) => { for (let x = 0; x <= w; x += w / 4) { hg.fillStyle = '#000'; hg.fillRect(x - 3, 0, 6, h); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - 2, 0, 4, h); } } });
const wrapM = procMat({ base: '#c8202a', spots: 5000, spotSize: 1, strength: 3, rough: 0.35, metal: 0.6, seed: 617, extra: (g, w, h) => { g.fillStyle = '#ffd21a'; g.font = '900 70px DejaVu Sans'; g.fillText('CHOCO', 60, h / 2 + 25); } });
const magRed = procMat({ base: '#c51f24', spots: 7000, spotSize: 0.8, strength: 0.6, rough: 0.3, clear: 0.9, seed: 619 });
const plateM = procMat({ base: '#f6f4ef', spots: 2000, spotSize: 0.8, strength: 0.4, rough: 0.2, clear: 1, seed: 621 });
const pastaM = procMat({ base: '#e9c56a', spots: 5000, spotSize: 1.2, strength: 1.4, rough: 0.6, seed: 623 });
const sauceM = procMat({ base: '#a8291a', spots: 6000, spotSize: 1.4, light: 'rgba(255,120,60,0.1)', strength: 1.6, rough: 0.45, clear: 0.4, seed: 625 });
const cheeseM = procMat({ base: '#e8a640', spots: 7000, spotSize: 2.2, light: 'rgba(255,230,150,0.2)', dark: 'rgba(120,50,10,0.25)', strength: 2.2, rough: 0.5, clear: 0.5, seed: 627 }); cheeseM.emissive = new THREE.Color('#000000');
const motorM = phys({ color: '#7d858d', metalness: 0.9, roughness: 0.35, map: brushed });
const yellowM = procMat({ base: '#e2a91c', spots: 3000, spotSize: 0.8, strength: 0.5, rough: 0.4, clear: 0.6, seed: 629 });
const glassPlateM = phys({ color: '#cfe8ef', roughness: 0.05, transparent: true, opacity: 0.45, depthWrite: false, clearcoat: 1 });
const ringTex = ctex(canv(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 96, 128, 128, 126); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }));
const RINGS = []; for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, color: '#fff2a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); s.renderOrder = 9; s.visible = false; scene.add(s); RINGS.push(s); }
const glowTex = ctex(canv(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }));
const HOT = []; for (let i = 0; i < 12; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ff4a12', transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.renderOrder = 9; s.visible = false; scene.add(s); HOT.push(s); }
const rayM = new THREE.MeshBasicMaterial({ color: '#ffe46a', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });

// ---------------------------------------------------------------- RADAR-RÖHRE (Magnetron), lokaler Ursprung = Fuß
const MAG = grp(); const MAGB = grp(MAG);
{ mk(new THREE.CylinderGeometry(0.021, 0.021, 0.06, 36), copperM, MAGB, 0, 0.07, 0); // Anodenblock
  mk(new THREE.CylinderGeometry(0.014, 0.016, 0.04, 28), ceramicM, MAGB, 0, 0.02, 0); // Keramik-Fuß
  for (const y of [0.008, 0.02, 0.032]) mk(new THREE.TorusGeometry(0.0155, 0.0015, 6, 28), ceramicM, MAGB, 0, y, 0).rotation.x = Math.PI / 2;
  mk(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 16), antM, MAGB, 0, 0.002, 0);
  mk(RB(0.06, 0.003, 0.06, 0.003), steel, MAGB, 0, 0.104, 0); mk(new THREE.CylinderGeometry(0.01, 0.01, 0.005, 20), copperM, MAGB, 0, 0.1018, 0); // Flansch
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mk(new THREE.CylinderGeometry(0.002, 0.002, 0.0035, 10), steel, MAGB, x * 0.022, 0.104, z * 0.022); }
const ANT = grp(MAGB, 0, 0.1055, 0); { mk(new THREE.CylinderGeometry(0.008, 0.009, 0.012, 20), antM, ANT, 0, 0.006, 0); mk(new THREE.SphereGeometry(0.0085, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), antM, ANT, 0, 0.012, 0); }
const FINS = []; for (let i = 0; i < 6; i++) { const sh = new THREE.Shape(); sh.moveTo(-0.037, -0.037); sh.lineTo(0.037, -0.037); sh.lineTo(0.037, 0.037); sh.lineTo(-0.037, 0.037); sh.lineTo(-0.037, -0.037); const hole = new THREE.Path(); hole.absarc(0, 0, 0.0212, 0, Math.PI * 2, true); sh.holes.push(hole); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.0016, bevelEnabled: false, curveSegments: 24 }); g.rotateX(-Math.PI / 2); const o = mk(g, finM, MAG); FINS.push({ o, y: 0.052 + i * 0.0062 }); }
const MAGNETS = [-1, 1].map(s => { const g = grp(MAG); const L = 0.042, th = 0.012;
  for (const y of [0.045, 0.095]) { mk(RB(L, th, th, 0.002), magRed, g, s * (0.022 + L / 2 + 0.0005), y, 0); mk(RB(0.008, th + 0.0006, th + 0.0006, 0.0015), steel, g, s * (0.022 + 0.004), y, 0); }
  mk(RB(th, 0.05 + th, th, 0.003), magRed, g, s * (0.022 + L - th / 2 + 0.0005), 0.07, 0);
  mk(new THREE.CylinderGeometry(0.0062, 0.0062, 0.003, 16), zinc, g, s * (0.022 + L + 0.002), 0.07, 0).rotation.z = Math.PI / 2; // Gewindebuchse
  return { g, s }; });
const MSCREWS = [-1, 1].map((s, i) => { const sc = makeScrew(0.01, 0.0036, chrome); MAG.add(sc); return { sc, s, t0: 1.38 + i * 0.4, home: V(s * (0.022 + 0.042 + 0.0035), 0.07, 0), ax: V(s, 0, 0) }; });
const MCABLE_C = polyCurve([V(0.012, 0.006, 0.0), V(0.04, 0.004, 0.02), V(0.1, 0.004, 0.0), V(0.16, 0.004, -0.06), V(0.2, 0.004, -0.06)], 0.03); const MCABLE = growTube(MCABLE_C, 110, 0.0026, clothM, MAG, 6);
const MPLUG = grp(MAG); { mk(RB(0.03, 0.016, 0.016, 0.004), plugM, MPLUG); for (const s of [-1, 1]) { const p = rod(chrome, 0.0018, MPLUG); setRod(p, V(0.014, 0, s * 0.0045), V(0.03, 0, s * 0.0045)); } }

// ---------------------------------------------------------------- SCHOKORIEGEL
const CHOC = grp(); const CW = 0.1, CH = 0.011, CD = 0.034;
const chocGeo = new THREE.BoxGeometry(CW, CH, CD, 24, 3, 8); chocGeo.translate(0, CH / 2, 0); chocGeo.userData.orig = chocGeo.attributes.position.array.slice();
const CBAR = mk(chocGeo, choc, CHOC);
const CWRAP = mk(new THREE.BoxGeometry(0.042, CH + 0.002, CD + 0.002), wrapM, CHOC, -0.032, CH / 2, 0);
const PUDDLE = mk(new THREE.CylinderGeometry(1, 1, 0.0015, 40), phys({ color: '#3d1e10', roughness: 0.15, clearcoat: 1 }), CHOC, 0.01, 0.0008, 0); PUDDLE.castShadow = false;
function setMelt(m) { const p = chocGeo.attributes.position, o = chocGeo.userData.orig; for (let i = 0; i < p.count; i++) { const x = o[i * 3], y = o[i * 3 + 1], z = o[i * 3 + 2]; const r = Math.max(0, (x + 0.01) / 0.06); const mm = cl(m * 1.3 * (0.4 + 0.6 * Math.min(1, r))); const sag = 1 - 0.7 * mm; const zz = z * (1 + 0.6 * mm * (y / CH)); p.setXYZ(i, x + 0.004 * mm * Math.sin(z * 90), y * sag, zz + 0.006 * mm * Math.sign(z) * (1 - y / CH)); } p.needsUpdate = true; chocGeo.computeVertexNormals(); }
const MOLS = []; for (let i = 0; i < 9; i++) { const g = grp(); const oM = phys({ color: '#e0322b', roughness: 0.3, clearcoat: 0.8, emissive: '#000000' }); const hM = phys({ color: '#f4f4f4', roughness: 0.3, clearcoat: 0.8, emissive: '#000000' }); mk(new THREE.SphereGeometry(0.0042, 16, 10), oM, g); for (const s of [-1, 1]) mk(new THREE.SphereGeometry(0.0027, 14, 8), hM, g, s * 0.0037, 0.0028, 0); MOLS.push({ g, oM, hM, p: V(0.012 + ((i * 37) % 9 - 4) * 0.0085, 0.012 + (i % 3) * 0.007, ((i * 5) % 7 - 3) * 0.0075), ph: i * 1.7 }); }

// ---------------------------------------------------------------- KASTEN (Garraum innen x −0,16…0,10, y 0,04…0,22, z −0,13…0,13)
const CX0 = -0.16, CX1 = 0.10, CY0 = 0.04, CY1 = 0.22, CZ0 = -0.13, CZ1 = 0.13, WT = 0.004, PX1 = 0.172;
const BOX = grp(); const PARTS = {};
function wallPart(name, w, h, d, x, y, z, mat = boxM) { const g = grp(BOX); mk(RB(w, h, d, 0.0015), mat, g, 0, 0, 0); PARTS[name] = { g, home: V(x, y, z) }; return g; }
{ const fl = wallPart('floor', CX1 - CX0 + 2 * WT, WT, CZ1 - CZ0 + WT, (CX0 + CX1) / 2, CY0 - WT / 2, (CZ0 + CZ1) / 2 - WT / 2);
  mk(new THREE.CylinderGeometry(0.008, 0.008, 0.0012, 24), steel, fl, 0.03, WT / 2 + 0.0006, 0.0); // Loch-Rand für die Welle
  for (const [x, z] of [[CX0 + 0.02, CZ0 + 0.02], [PX1 - 0.02, CZ0 + 0.02], [CX0 + 0.02, CZ1 - 0.02], [PX1 - 0.02, CZ1 - 0.02]]) mk(new THREE.CylinderGeometry(0.009, 0.011, CY0 - WT, 18), rubberM, fl, x - (CX0 + CX1) / 2, -(CY0 - WT) / 2 - WT / 2, z);
  wallPart('back', CX1 - CX0 + 2 * WT, CY1 - CY0 + 2 * WT, WT, (CX0 + CX1) / 2, (CY0 + CY1) / 2, CZ0 - WT / 2);
  const lw = wallPart('left', WT, CY1 - CY0 + 2 * WT, CZ1 - CZ0 + WT, CX0 - WT / 2, (CY0 + CY1) / 2, (CZ0 + CZ1) / 2 - WT / 2);
  for (let k = 0; k < 6; k++) mk(RB(0.0012, 0.004, 0.05, 0.0005), panelM, lw, -WT / 2 - 0.0005, 0.03 + (k - 2.5) * 0.009, -0.04); // Lüftungsschlitze
  wallPart('right', WT, CY1 - CY0 + 2 * WT, CZ1 - CZ0 + WT, CX1 + WT / 2, (CY0 + CY1) / 2, (CZ0 + CZ1) / 2 - WT / 2);
  const tp = wallPart('top', PX1 - CX0 + WT, WT, CZ1 - CZ0 + WT, (CX0 + PX1) / 2, CY1 + WT / 2, (CZ0 + CZ1) / 2 - WT / 2);
  // Bedienteil rechts: Gehäuse + Front mit Drehknopf
  const pn = wallPart('panel', PX1 - CX1 - WT, CY1 - CY0 + 2 * WT, CZ1 - CZ0 + WT, (CX1 + WT + PX1) / 2, (CY0 + CY1) / 2, (CZ0 + CZ1) / 2 - WT / 2, boxM);
  const fr = mk(RB(PX1 - CX1 - WT - 0.002, CY1 - CY0 + 2 * WT - 0.002, 0.004, 0.002), panelM, pn, 0, 0, (CZ1 - CZ0) / 2 + 0.003);
  for (let k = 0; k < 5; k++) mk(RB(0.04, 0.0025, 0.002, 0.0008), panelM, pn, 0, -0.07 + k * 0.006, (CZ1 - CZ0) / 2 + 0.0055); }
// Innenauskleidung (hell, wird bei Licht warm)
const INNER = grp(BOX); { const a = 0.0006; const mkI = (w, h, d, x, y, z) => { const o = mk(new THREE.BoxGeometry(w, h, d), innerM, INNER, x, y, z); o.castShadow = false; }; mkI(CX1 - CX0, 0.0008, CZ1 - CZ0, (CX0 + CX1) / 2, CY0 + a, 0); mkI(CX1 - CX0, CY1 - CY0, 0.0008, (CX0 + CX1) / 2, (CY0 + CY1) / 2, CZ0 + a); mkI(0.0008, CY1 - CY0, CZ1 - CZ0, CX0 + a, (CY0 + CY1) / 2, 0); mkI(0.0008, CY1 - CY0, CZ1 - CZ0, CX1 - a, (CY0 + CY1) / 2, 0); mkI(CX1 - CX0, 0.0008, CZ1 - CZ0, (CX0 + CX1) / 2, CY1 - a, 0); }
const camLight = new THREE.PointLight('#ffd89a', 0, 0.5, 1.5); camLight.position.set(-0.03, CY1 - 0.03, 0.0); BOX.add(camLight);
// Drehknopf (Zeitschaltuhr)
const KNOB = grp(BOX); { const kc = canv(256, 256, (g, w, h) => { g.fillStyle = '#f1efe9'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = '#222'; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; g.lineWidth = k % 4 ? 3 : 7; g.beginPath(); g.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.lineTo(128 + Math.sin(a) * (k % 4 ? 112 : 120), 128 - Math.cos(a) * (k % 4 ? 112 : 120)); g.stroke(); } g.fillStyle = '#c51f24'; g.beginPath(); g.moveTo(128, 30); g.lineTo(118, 60); g.lineTo(138, 60); g.fill(); });
  const face = mk(new THREE.CylinderGeometry(0.019, 0.02, 0.008, 40), [phys({ color: '#e9e6df', roughness: 0.35, clearcoat: 0.6 }), phys({ map: ctex(kc), roughness: 0.35, clearcoat: 0.6, color: '#ffffff' }), phys({ color: '#e9e6df' })], KNOB); face.rotation.x = Math.PI / 2;
  mk(RB(0.006, 0.03, 0.008, 0.002), phys({ color: '#d9d5cc', roughness: 0.4 }), KNOB, 0, 0, 0.007); }
const KNOBP = V((CX1 + WT + PX1) / 2, 0.165, CZ1 + 0.008);
// Tür: Scharnier an der linken Kante
const DOOR = grp(BOX); const DW = CX1 - CX0 + 2 * WT, DH = CY1 - CY0 + 2 * WT, DOORP = V(CX0 - WT, (CY0 + CY1) / 2, CZ1 + 0.004);
{ const b = 0.022, th = 0.01; for (const [w, h, x, y] of [[DW, b, DW / 2, DH / 2 - b / 2], [DW, b, DW / 2, -DH / 2 + b / 2], [b, DH - 2 * b, b / 2, 0], [b * 1.8, DH - 2 * b, DW - b * 0.9, 0]]) { const o = mk(RB(w, h, th, 0.003), doorFrM, DOOR, x, y, th / 2); o.renderOrder = 3; }
  const hd = mk(RB(0.008, DH * 0.6, 0.012, 0.003), doorFrM, DOOR, DW - 0.012, 0, th + 0.006); hd.renderOrder = 3;
  for (const y of [DH / 2 - 0.03, -DH / 2 + 0.03]) mk(new THREE.CylinderGeometry(0.004, 0.004, 0.026, 14), steel, DOOR, -0.001, y, 0.004); }
const DGLASS = mk(new THREE.PlaneGeometry(DW - 0.022 - 0.04, DH - 0.044), glassM, DOOR, 0.022 + (DW - 0.022 - 0.04) / 2, 0, 0.0095); DGLASS.renderOrder = 7; DGLASS.castShadow = false;
const DLOCH = mk(new THREE.PlaneGeometry(DW - 0.022 - 0.04, DH - 0.044), lochM, DOOR, 0.022 + (DW - 0.022 - 0.04) / 2, 0, 0.003); DLOCH.renderOrder = 6; DLOCH.castShadow = false;
const HSCREWS = [DH / 2 - 0.03, -DH / 2 + 0.03].map((y, i) => { const s = makeScrew(0.008, 0.003, chrome); BOX.add(s); return { s, home: V(CX0 - WT - 0.0005, (CY0 + CY1) / 2 + y, CZ1 - 0.006), ax: V(-1, 0, 0), t0: 31.5 + i * 0.36 }; });
// Teller mit Lasagne
const FOOD = grp(); { mk(new THREE.CylinderGeometry(0.062, 0.05, 0.008, 44), plateM, FOOD, 0, 0.004, 0); mk(new THREE.TorusGeometry(0.061, 0.0025, 8, 44), plateM, FOOD, 0, 0.0075, 0).rotation.x = Math.PI / 2;
  let y = 0.008; for (const [m, h] of [[pastaM, 0.004], [sauceM, 0.006], [pastaM, 0.004], [sauceM, 0.006], [pastaM, 0.004]]) { mk(RB(0.075, h, 0.052, 0.0015), m, FOOD, 0, y + h / 2, 0); y += h; }
  mk(RB(0.077, 0.006, 0.054, 0.0028), cheeseM, FOOD, 0, y + 0.003, 0); }
const FOODTOP = 0.008 + 0.024 + 0.006;
const heatTex = (uni) => ctex(canv(256, 192, (g, w, h) => { if (uni) { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.6); gr.addColorStop(0, '#ff8a1a'); gr.addColorStop(1, '#f25c1a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); return; } g.fillStyle = '#1a4cff'; g.fillRect(0, 0, w, h);
  for (const [x, y, r, c] of [[60, 60, 70, '#ff2a1a'], [200, 140, 64, '#ff3a1a'], [190, 40, 34, '#ffb21a'], [70, 160, 30, '#ffd01a']]) { const gr = g.createRadialGradient(x, y, 4, x, y, r); gr.addColorStop(0, '#fff0a0'); gr.addColorStop(0.3, c); gr.addColorStop(1, 'rgba(26,76,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }), [1, 1], true);
const HEAT1 = mk(new THREE.PlaneGeometry(0.077, 0.054), new THREE.MeshBasicMaterial({ map: heatTex(false), transparent: true, opacity: 0, depthWrite: false }), FOOD, 0, FOODTOP + 0.0006, 0); HEAT1.rotation.x = -Math.PI / 2; HEAT1.renderOrder = 5; HEAT1.castShadow = false;
const HEAT2 = mk(new THREE.PlaneGeometry(0.077, 0.054), new THREE.MeshBasicMaterial({ map: heatTex(true), transparent: true, opacity: 0, depthWrite: false }), FOOD, 0, FOODTOP + 0.0009, 0); HEAT2.rotation.x = -Math.PI / 2; HEAT2.renderOrder = 6; HEAT2.castShadow = false;
// Drehteller-Antrieb
const MOTOR = grp(); { mk(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 32), motorM, MOTOR, 0, 0.0, 0); mk(RB(0.05, 0.004, 0.028, 0.0015), motorM, MOTOR, 0, 0.011, 0); mk(RB(0.02, 0.012, 0.004, 0.001), yellowM, MOTOR, 0, 0.0, 0.0185);
  for (const s of [-1, 1]) { const w = rod(copper, 0.0012, MOTOR); setRod(w, V(s * 0.006, -0.008, 0.017), V(s * 0.03, -0.012, 0.05)); } }
const SHAFT = rod(steel, 0.0022, scene); const COUP = grp(); { mk(new THREE.CylinderGeometry(0.005, 0.005, 0.004, 16), panelM, COUP); for (let k = 0; k < 3; k++) { const o = mk(RB(0.018, 0.003, 0.004, 0.001), panelM, COUP, 0, 0, 0); o.geometry.translate(0.009, 0, 0); o.rotation.y = k * Math.PI * 2 / 3; } }
const MSCR = [-1, 1].map((s, i) => { const sc = makeScrew(0.006, 0.0026, zinc); scene.add(sc); return { sc, t0: 47.5 + i * 0.36, s }; });
const ROLLER = grp(); { mk(new THREE.TorusGeometry(0.05, 0.0018, 8, 40), panelM, ROLLER).rotation.x = Math.PI / 2; for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3; const wh = mk(new THREE.CylinderGeometry(0.006, 0.006, 0.005, 18), panelM, ROLLER, Math.cos(a) * 0.05, 0.001, Math.sin(a) * 0.05); wh.rotation.set(Math.PI / 2, 0, 0); wh.rotation.y = -a; const sp = rod(panelM, 0.0015, ROLLER); setRod(sp, V(0, 0, 0), V(Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05)); } mk(new THREE.CylinderGeometry(0.008, 0.008, 0.004, 16), panelM, ROLLER); }
const TPLATE = grp(); { const o = mk(new THREE.CylinderGeometry(0.105, 0.1, 0.005, 56), glassPlateM, TPLATE); o.renderOrder = 4; o.castShadow = false; const r = mk(new THREE.TorusGeometry(0.104, 0.003, 8, 56), glassPlateM, TPLATE, 0, 0.003, 0); r.rotation.x = Math.PI / 2; r.renderOrder = 4; }
const TC = V(-0.03, 0, 0); // Drehteller-Mitte (x, z)
const RAY_PTS = [[V(-0.03, CY1 - 0.02, 0), V(-0.15, 0.1, -0.06), V(-0.02, CY0 + 0.005, -0.12), V(0.09, 0.15, -0.02), V(-0.03, 0.07, 0.02)], [V(-0.03, CY1 - 0.02, 0), V(0.095, 0.12, 0.06), V(-0.05, CY1 - 0.005, 0.1), V(-0.155, 0.08, 0.02), V(-0.04, 0.075, -0.01)], [V(-0.03, CY1 - 0.02, 0), V(-0.12, CY1 - 0.005, -0.12), V(-0.155, 0.13, 0.05), V(-0.01, 0.08, 0.005)]];
const RAYS = RAY_PTS.map(p => { const c = polyCurve(p, 0.002); const m = growTube(c, 200, 0.0016, rayM, BOX, 6); m.renderOrder = 9; return m; });

// ---------------------------------------------------------------- PAYOFF: Büroküche in der Mittagspause
const ROOM = grp(); ROOM.visible = false;
const sunR = new THREE.DirectionalLight('#fff4e0', 0); sunR.position.set(0.8, 1.6, 0.6); scene.add(sunR, sunR.target); const rHemi = new THREE.HemisphereLight('#f2f6ff', '#6a5a48', 0); scene.add(rHemi); const winL = new THREE.PointLight('#dfeaff', 0, 3, 1.4); winL.position.set(0.25, 0.55, -0.3); scene.add(winL);
{ const top = procMat({ base: '#d8d2c6', spots: 9000, spotSize: 1, light: 'rgba(255,255,255,0.1)', dark: 'rgba(60,50,40,0.12)', strength: 1, rough: 0.35, clear: 0.5, seed: 701, rep: [3, 1] }); mk(RB(3.2, 0.03, 0.62, 0.005), top, ROOM, 0, -0.015, -0.04);
  const cab = procMat({ base: '#f1f0ec', spots: 3000, spotSize: 0.8, strength: 0.4, rough: 0.45, seed: 703 }); for (let i = -4; i <= 4; i++) { mk(RB(0.39, 0.7, 0.02, 0.004), cab, ROOM, i * 0.4, -0.39, 0.265); mk(RB(0.12, 0.012, 0.014, 0.005), steel, ROOM, i * 0.4, -0.08, 0.282); }
  const tiles = ctex(canv(512, 512, (g, w, h) => { g.fillStyle = '#c9cdd0'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = -1; x < 9; x++) { const xx = x * 64 + (y % 2) * 32; g.fillStyle = `rgb(${236 + (x * 7 + y * 3) % 12},${238 + (x * 5 + y) % 10},${240})`; g.fillRect(xx + 2, y * 32 + 2, 60, 28); } }), [6, 2]);
  const tileN = heightToNormal(canv(512, 512, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#000'; for (let y = 0; y < 16; y++) { g.fillRect(0, y * 32, 512, 2); for (let x = -1; x < 9; x++) g.fillRect(x * 64 + (y % 2) * 32, y * 32, 2, 32); } }), 3); tileN.repeat.set(6, 2);
  mk(new THREE.PlaneGeometry(3.2, 0.55), phys({ map: tiles, normalMap: tileN, roughness: 0.25, clearcoat: 0.6, color: '#ffffff' }), ROOM, 0, 0.275, -0.35);
  const wallM = procMat({ base: '#dfe6e8', spots: 6000, spotSize: 1.4, strength: 1, rough: 0.9, seed: 705, rep: [4, 2] }); mk(new THREE.PlaneGeometry(3.4, 2.4), wallM, ROOM, 0, 1.15, -0.352); const lw = mk(new THREE.PlaneGeometry(3, 3.2), wallM, ROOM, -1.6, 0.6, 1.0); lw.rotation.y = Math.PI / 2; const rw = mk(new THREE.PlaneGeometry(3, 3.2), wallM, ROOM, 1.6, 0.6, 1.0); rw.rotation.y = -Math.PI / 2;
  const fl = mk(new THREE.PlaneGeometry(4, 4), procMat({ base: '#8a8f94', spots: 9000, spotSize: 1.2, strength: 1.5, rough: 0.8, seed: 707, rep: [6, 6] }), ROOM, 0, -0.75, 0.8); fl.rotation.x = -Math.PI / 2;
  // Hängeschränke
  for (let i = -3; i <= 3; i++) { if (i === 0 || i === 1) continue; mk(RB(0.39, 0.5, 0.3, 0.004), cab, ROOM, i * 0.4, 0.85, -0.2); mk(RB(0.012, 0.1, 0.014, 0.004), steel, ROOM, i * 0.4 + 0.15, 0.68, -0.045); }
  // Fenster mit Stadt am Mittag
  const wc = canv(400, 320, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5fa8e8'); gr.addColorStop(1, '#bfe0f6'); g.fillStyle = gr; g.fillRect(0, 0, w, h); let s = 11; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(r() * w, 20 + r() * 70, 40 + r() * 30, 12, 0, 0, 7); g.fill(); }
    for (let L = 0; L < 2; L++) { let x = -10; while (x < w) { const bw = 40 + r() * 60, bh = (L ? 170 : 110) + r() * 120; const y = h - bh + (L ? 60 : 0); const cols = L ? ['#8a96a6', '#a8a090', '#7d8a9a'] : ['#b9c3cf', '#c9c0b0', '#a9b4c2']; g.fillStyle = cols[Math.floor(r() * 3)]; g.fillRect(x, y, bw, h); for (let yy = y + 10; yy < h - 6; yy += 16) for (let xx = x + 5; xx < x + bw - 7; xx += 12) { g.fillStyle = r() > 0.5 ? 'rgba(40,70,110,0.75)' : 'rgba(200,225,245,0.8)'; g.fillRect(xx, yy, 7, 10); } x += bw + 3; } }
    g.fillStyle = '#5a8a4a'; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(k * 32 + r() * 10, h - 6, 16 + r() * 8, 0, 7); g.fill(); } });
  const wnd = mk(new THREE.PlaneGeometry(0.72, 0.5), new THREE.MeshBasicMaterial({ map: ctex(wc) }), ROOM, 0.2, 0.84, -0.349); wnd.castShadow = false; const frw = phys({ color: '#f6f6f4', roughness: 0.5 }); for (const [x, y, w, h] of [[0.2, 1.1, 0.78, 0.04], [0.2, 0.58, 0.78, 0.04], [-0.17, 0.84, 0.04, 0.56], [0.57, 0.84, 0.04, 0.56], [0.2, 0.84, 0.025, 0.5]]) mk(RB(w, h, 0.03, 0.004), frw, ROOM, x, y, -0.335);
  // Kaffeemaschine rechts
  const cm = grp(ROOM, 0.42, 0, -0.18); mk(RB(0.16, 0.3, 0.2, 0.02), blackM, cm, 0, 0.15, 0); mk(RB(0.12, 0.02, 0.1, 0.006), steel, cm, 0, 0.02, 0.08); mk(RB(0.06, 0.04, 0.003, 0.004), new THREE.MeshBasicMaterial({ color: '#7fd0ff' }), cm, 0, 0.24, 0.1015); mk(new THREE.CylinderGeometry(0.008, 0.008, 0.03, 12), steel, cm, 0, 0.11, 0.09);
  const mugM = procMat({ base: '#2f6fb0', spots: 3000, spotSize: 0.8, strength: 0.5, rough: 0.3, clear: 0.9, seed: 709 }); mugM.side = THREE.DoubleSide; for (const [x, z, c] of [[0.42, -0.07, mugM], [0.6, 0.05, redPaint]]) { const mug = grp(ROOM, x, 0, z); mk(new THREE.CylinderGeometry(0.036, 0.032, 0.09, 28, 1, true), c, mug, 0, 0.045, 0); mk(new THREE.CylinderGeometry(0.032, 0.032, 0.004, 28), c, mug, 0, 0.002, 0); mk(new THREE.TorusGeometry(0.02, 0.006, 8, 18, Math.PI * 1.2), c, mug, 0.04, 0.05, 0).rotation.z = -Math.PI * 0.6; }
  // Pflanze, Spüle, Wasserhahn, Kühlschrank links
  const pot = grp(ROOM, -0.4, 0, -0.2); mk(new THREE.CylinderGeometry(0.05, 0.04, 0.09, 24), redPaint, pot, 0, 0.045, 0); const leafM = procMat({ base: '#3f8a3a', spots: 3000, spotSize: 1, strength: 1, rough: 0.5, seed: 711 }); for (let k = 0; k < 9; k++) { const l = mk(new THREE.SphereGeometry(0.03, 10, 6), leafM, pot, Math.cos(k * 2.4) * 0.03, 0.12 + (k % 3) * 0.03, Math.sin(k * 2.4) * 0.03); l.scale.set(0.5, 1.4, 0.25); l.rotation.set(Math.cos(k) * 0.6, k, Math.sin(k) * 0.6); }
  mk(RB(0.4, 0.004, 0.3, 0.02), steel, ROOM, -0.8, 0.002, -0.05); const fau = rod(chrome, 0.008, ROOM); setRod(fau, V(-0.8, 0, -0.2), V(-0.8, 0.22, -0.2)); const fa2 = rod(chrome, 0.007, ROOM); setRod(fa2, V(-0.8, 0.22, -0.2), V(-0.8, 0.2, -0.08));
  mk(RB(0.6, 1.8, 0.6, 0.02), phys({ color: '#e6e8ea', metalness: 0.3, roughness: 0.35, map: brushed }), ROOM, -1.3, 0.15, -0.05);
  for (let k = 0; k < 3; k++) mk(RB(0.2, 0.14, 0.002, 0.002), phys({ color: ['#ffe066', '#9be38a', '#ff9db0'][k], roughness: 0.9 }), ROOM, -1.0 + k * 0.03, 0.75 - k * 0.12, 0.252);
  const plt = mk(new THREE.PlaneGeometry(0.7, 0.04), new THREE.MeshBasicMaterial({ color: '#ffffff' }), ROOM, 0, 1.55, -0.34); }

ground.position.y = 0;
// ================================================================ ZUSTAND PRO FRAME
let curT = 0; const L = (o, v) => o.position.copy(v);
function screwIn(sc, t0, dur, home, axis, travel = 0.01, turns = 6) { const t = curT; sc.visible = t >= t0 - 0.3; if (!sc.visible) return; const ax = axis.clone().normalize();
  const qa = qFromTo(V(0, -1, 0), ax.clone().multiplyScalar(-1)); const u = seg(t, t0, t0 + dur); const pre = seg(t, t0 - 0.3, t0);
  sc.position.copy(home).addScaledVector(ax, travel * (1 - eIO(u)) + 0.05 * (1 - eOut(pre))); sc.quaternion.copy(qa).multiply(E(0, -eIO(u) * turns * Math.PI * 2, 0)); }
const MAGTOP = V(-0.03, CY1 + WT + 0.1055, 0), MAGHOV = V(0.0, 0.42, 0.0);
function magPose(t) { if (t < 18.6) return { p: fly(t, 0, 0.55, V(0.12, 0.35, 0.05), V(0, 0, 0), 0.6, 0.0), q: E(0, (1 - eOut(seg(t, 0, 0.55))) * 1.2, 0) };
  if (t < 20.6) { const u = eIO(seg(t, 18.6, 19.5)); return { p: V(0, 0, 0).lerp(MAGHOV, u), q: E(Math.PI * u, 0, 0) }; }
  const u = eIO(seg(t, 20.7, 21.4)); return { p: MAGHOV.clone().lerp(MAGTOP, u), q: E(Math.PI, 0, 0) }; }
const xrayBox = t => Math.max(win(t, 22.1, 27.4, 0.35), win(t, 38.4, 53.4, 0.4), win(t, 46.0, 50.6, 0.3));
const lightOn = t => (t > 36.8 && t < 57.49) ? sm(seg(t, 36.8, 37.1)) : 0;
const spinSpeed = t => sm(seg(t, 50.6, 51.1)) * (1 - sm(seg(t, 57.49, 57.9))) * (t > 54.4 && t < 58.4 ? 0.7 : 1.35) * (t > 50.6 && t < 58.4 ? 1 : 0);
function spinAng(t) { if (t < 50.6) return 0; let a = 0; const tt = Math.min(t, 58.4); for (let x = 50.6; x < tt; x += 0.01) a += spinSpeed(x) * 0.01; return a; }
const doorAng = t => { if (t < 33.4) return -1.75; if (t < 57.55) return -1.75 * (1 - eIO(seg(t, 33.4, 33.9))); if (t < 58.45) return -0.32 * eOut(seg(t, 57.55, 57.8)); return -0.32 * (1 - eIO(seg(t, 58.5, 58.95))); };

function apply(t) {
  curT = t; SMOKE.forEach(s => s.visible = false); STEAM.forEach(s => s.visible = false); SPARKS.forEach(s => s.visible = false); RINGS.forEach(s => s.visible = false); HOT.forEach(s => s.visible = false);
  // ---- Röhre
  const mp = magPose(t); L(MAG, mp.p); MAG.quaternion.copy(mp.q);
  MAGNETS.forEach((m, i) => { const t0 = 0.55 + i * 0.3; m.g.visible = t > t0; m.g.position.set(m.s * 0.14 * (1 - eOut(seg(t, t0, t0 + 0.45))), 0.06 * Math.sin(seg(t, t0, t0 + 0.45) * Math.PI), 0); m.g.rotation.set(0, 0, m.s * (1 - eOut(seg(t, t0, t0 + 0.45))) * 0.8); });
  MSCREWS.forEach(s => screwIn(s.sc, s.t0, 0.38, s.home, s.ax, 0.008, 5));
  FINS.forEach((f, i) => { const t0 = 2.7 + i * 0.16; f.o.visible = t > t0; f.o.position.set(0, f.y + 0.09 * (1 - eOut(seg(t, t0, t0 + 0.3))), 0); f.o.rotation.y = (1 - eOut(seg(t, t0, t0 + 0.3))) * 0.9; });
  const cg = eIO(seg(t, 3.9, 4.5)); grow(MCABLE, t < 18.6 ? cg : 0); MPLUG.visible = t > 4.35 && t < 18.6; L(MPLUG, MCABLE_C.getPointAt(1).add(V(0.03 * (1 - eOut(seg(t, 4.35, 4.65))), 0.05 * (1 - eOut(seg(t, 4.35, 4.65))), 0))); MPLUG.rotation.y = Math.atan2(-(MCABLE_C.getTangentAt(0.99).z), MCABLE_C.getTangentAt(0.99).x) * 0 ;
  const on = t > 4.69 && t < 18.6 ? sm(seg(t, 4.69, 5.0)) : (t > 22.1 && t < 27.3) || (t > 35.8 && t < 57.49) ? 1 : 0;
  antM.emissive.setRGB(0.9 * on, 0.75 * on, 0.25 * on); antM.emissiveIntensity = 0.6; copperM.emissive.setRGB(0.12 * on, 0.04 * on, 0);
  // Wellen-Ringe Stufe 1 (5,0–18,5): aus der Antenne in alle Richtungen
  MAG.updateMatrixWorld(true);
  if (t > 4.9 && t < 18.7) { const ap = W2(ANT, 0, 0.01, 0); const big = sm(seg(t, 15.3, 16.2)); const k0 = sm(seg(t, 4.9, 5.4)) * (1 - sm(seg(t, 18.2, 18.6)));
    for (let i = 0; i < 8; i++) { const per = 1.1; const ph = ((t - 4.9) / per + i / 8) % 1; if ((t - 4.9) < ph * per) continue; const s = RINGS[i]; s.visible = true; s.position.copy(ap); s.scale.setScalar(0.02 + ph * (0.22 + 0.6 * big)); s.material.opacity = 0.75 * k0 * Math.pow(1 - ph, 1.2) * Math.min(1, ph * 6); } }
  // ---- Schokoriegel
  CHOC.visible = t > 8.2 && t < 19.3; if (CHOC.visible) { const away = eIn(seg(t, 18.55, 19.2)); L(CHOC, fly(t, 8.2, 8.75, V(-0.1, 0.25, 0.25), V(0.0, 0, 0.115), 0.6, 0.02).add(V(-0.3 * away, 0.25 * away, 0.15 * away))); CHOC.rotation.set(away * 1.2, (1 - eOut(seg(t, 8.2, 8.75))) * 1.4, 0);
    const m = eIO(seg(t, 9.85, 11.5)); setMelt(m); PUDDLE.visible = m > 0.05; PUDDLE.scale.set(0.012 + 0.05 * m, 1, 0.01 + 0.03 * m); CWRAP.position.y = CH / 2 - 0.002 * m; }
  // Wasser-Teilchen zappeln (11,6–15,3)
  MOLS.forEach((ml, i) => { const k = win(t, 11.6 + i * 0.05, 15.4, 0.3); ml.g.visible = k > 0.02 && CHOC.visible; if (!ml.g.visible) return; const z = sm(seg(t, 12.0, 14.0)); const heat = sm(seg(t, 14.0, 15.0)); const p = W2(CHOC, ml.p.x, ml.p.y, ml.p.z); L(ml.g, p.add(V(0, 0.01 * (1 - eOut(seg(t, 11.6 + i * 0.05, 12.0 + i * 0.05))), 0)));
    const w = Math.sin(t * (10 + 26 * z) + ml.ph) * (0.25 + 1.1 * z); ml.g.rotation.set(ml.ph + w * 0.6, ml.ph * 2 + w, w * 0.5); ml.g.scale.setScalar(k); ml.oM.emissive.setRGB(0.9 * heat, 0.3 * heat, 0); ml.hM.emissive.setRGB(0.6 * heat, 0.25 * heat, 0); });
  // ---- Kasten
  BOX.visible = t > 18.95; const xb = xrayBox(t); boxM.opacity = 1 - 0.78 * xb; boxM.depthWrite = xb < 0.05; innerM.opacity = 1 - 0.85 * xb; innerM.depthWrite = xb < 0.05; panelM.opacity = 1 - 0.7 * xb; panelM.depthWrite = xb < 0.05; doorFrM.opacity = 1 - 0.7 * xb; doorFrM.depthWrite = xb < 0.05; lochM.opacity = 1 - 0.8 * xb; glassM.opacity = 0.22 * (1 - 0.85 * xb);
  const PT = { floor: [19.0, V(0, -0.25, 0.1)], back: [19.3, V(0, 0.1, -0.35)], left: [19.55, V(-0.35, 0.05, 0)], right: [19.8, V(0.3, 0.1, 0.05)], top: [20.05, V(0, 0.35, 0)], panel: [20.3, V(0.3, -0.05, 0.15)] };
  for (const k in PARTS) { const P = PARTS[k], [t0, off] = PT[k]; P.g.visible = t > t0; L(P.g, fly(t, t0, t0 + 0.42, P.home.clone().add(off), P.home, 0.5, 0.0)); P.g.rotation.set((1 - eOut(seg(t, t0, t0 + 0.42))) * 0.6, 0, 0); }
  INNER.visible = t > 20.5; innerM.emissive.setRGB(0.35 * lightOn(t), 0.28 * lightOn(t), 0.12 * lightOn(t)); camLight.intensity = 0.35 * lightOn(t);
  KNOB.visible = t > 20.55; L(KNOB, fly(t, 20.55, 20.95, KNOBP.clone().add(V(0.05, 0.05, 0.12)), KNOBP, 0.6, 0)); KNOB.rotation.z = -(1 - eOut(seg(t, 20.55, 20.95))) * 3 + (t > 54.4 ? -2.2 + 2.2 * seg(t, 54.6, 57.49) : 0);
  // Röhren-Schrauben auf dem Flansch (21,5 / 21,85)
  [[-1, -1], [1, 1]].forEach(([x, z], i) => { if (!MAG.userData['sc' + i]) { MAG.userData['sc' + i] = makeScrew(0.008, 0.003, chrome); scene.add(MAG.userData['sc' + i]); } const sc = MAG.userData['sc' + i]; screwIn(sc, 21.5 + i * 0.35, 0.36, V(MAGTOP.x + x * 0.022, CY1 + WT + 0.0032, z * 0.022), V(0, 1, 0), 0.008, 4); if (t < 21.2) sc.visible = false; });
  // Strahlen im Kasten (22,3–27,3)
  grow(RAYS[0], eIO(seg(t, 22.35, 23.6)) * (1 - seg(t, 27.1, 27.35))); grow(RAYS[1], eIO(seg(t, 23.4, 24.6)) * (1 - seg(t, 27.1, 27.35))); grow(RAYS[2], eIO(seg(t, 25.6, 26.6)) * (1 - seg(t, 27.1, 27.35)));
  RAYS.forEach(r => { if (t < 22.3 || t > 27.35) r.visible = false; });
  // Wellen laufen vorne raus (27,4–30,7)
  if (t > 27.3 && t < 30.9) { const k0 = win(t, 27.4, 30.8, 0.3); for (let i = 0; i < 6; i++) { const ph = ((t - 27.3) / 1.0 + i / 6) % 1; if (t - 27.3 < ph) continue; const s = RINGS[8 + i]; s.visible = true; s.position.set(-0.03, 0.13, CZ1 + 0.02 + ph * 0.35); s.scale.setScalar(0.05 + ph * 0.3); s.material.opacity = 0.7 * k0 * (1 - ph); } }
  // Wellen bleiben drin (35,8–37,0)
  if (t > 35.7 && t < 37.2) { const k0 = win(t, 35.8, 37.1, 0.25); for (let i = 0; i < 5; i++) { const ph = ((t - 35.7) / 0.8 + i / 5) % 1; const s = RINGS[8 + i]; s.visible = true; s.position.set(-0.03, 0.15, -0.02); s.scale.setScalar(0.03 + ph * 0.2); s.material.opacity = 0.6 * k0 * (1 - ph); } }
  // ---- Tür (30,85–34,0)
  DOOR.visible = t > 30.85; L(DOOR, fly(t, 30.85, 31.35, DOORP.clone().add(V(-0.25, 0.1, 0.3)), DOORP, 0.5, 0)); DOOR.rotation.set(0, doorAng(t), 0);
  HSCREWS.forEach(s => screwIn(s.s, s.t0, 0.32, s.home, s.ax, 0.008, 4)); HSCREWS.forEach(s => { if (t < 31.2) s.s.visible = false; });
  DGLASS.visible = t > 32.0; DGLASS.position.y = 0.2 * (1 - eOut(seg(t, 32.0, 32.4))); DLOCH.visible = t > 32.5; DLOCH.position.y = 0.2 * (1 - eOut(seg(t, 32.5, 33.15)));
  // ---- Essen
  FOOD.visible = t > 24.7; const lift = eIO(seg(t, 45.9, 46.4)) * (1 - eIO(seg(t, 50.0, 50.5))); const plateY = t < 50.0 ? CY0 + 0.0008 : CY0 + 0.0008 + 0.012 * eIO(seg(t, 50.0, 50.5));
  L(FOOD, fly(t, 24.7, 25.4, V(TC.x, CY0 + 0.03, 0.45), V(TC.x, CY0 + 0.0008, 0), 0.4, 0.02).add(V(0, 0.085 * lift + (plateY - CY0 - 0.0008), 0))); const ang = spinAng(t); FOOD.rotation.set(0, 0.25 + ang, 0);
  const warm = win(t, 26.6, 27.6, 0.3); cheeseM.emissive.setRGB(0.25 * warm, 0.08 * warm, 0);
  HEAT1.material.opacity = 0.92 * win(t, 38.7, 53.3, 0.35) * (1 - sm(seg(t, 51.0, 53.0))); HEAT2.material.opacity = 0.92 * sm(seg(t, 51.0, 53.0)) * win(t, 38.7, 53.3, 0.35);
  if (t > 26.6 && t < 27.8) steamAt(t, W2(FOOD, 0, FOODTOP, 0), win(t, 26.6, 27.7, 0.3), 8, 1.1, 0.06, 0.02);
  if (t > 57.6 && t < 58.4) steamAt(t, W2(FOOD, 0, FOODTOP, 0), win(t, 57.6, 58.4, 0.2), 10, 1.1, 0.12, 0.025);
  // Heiße Punkte (stehende Wellen) 42,8–45,9 und 50,7–53,3
  { const k0 = Math.max(win(t, 42.8, 46.1, 0.4), 0.55 * win(t, 50.7, 53.3, 0.3)); if (k0 > 0.02) { let i = 0; for (const x of [-0.12, -0.03, 0.06]) for (const y of [0.075, 0.17]) for (const z of [-0.06, 0.05]) { const s = HOT[i++]; s.visible = true; s.position.set(x + (z > 0 ? 0.02 : 0), y, z); const p = 0.75 + 0.25 * Math.sin(t * 6 + i); s.scale.setScalar(0.085 * p * sm(seg(t, 42.8 + i * 0.04, 43.2 + i * 0.04)) + (t > 50 ? 0.05 : 0)); s.material.opacity = 0.85 * k0; } } }
  // ---- Motor, Welle, Rollenring, Glasteller
  MOTOR.visible = t > 46.35; L(MOTOR, fly(t, 46.35, 46.95, V(TC.x - 0.25, -0.05, 0.25), V(TC.x, CY0 - WT - 0.017, 0), 0.5, 0.0));
  { const sh = eIO(seg(t, 47.05, 47.4)); SHAFT.visible = t > 47.05; setRod(SHAFT, V(TC.x, CY0 - WT - 0.008, 0), V(TC.x, CY0 - WT - 0.006 + 0.018 * sh, 0)); }
  MSCR.forEach(s => screwIn(s.sc, s.t0, 0.32, V(TC.x + s.s * 0.02, CY0 - WT - 0.0068, 0), V(0, -1, 0), 0.008, 4)); MSCR.forEach(s => { if (t < 47.2) s.sc.visible = false; });
  COUP.visible = t > 48.05; L(COUP, fly(t, 48.05, 48.4, V(TC.x, CY0 + 0.12, 0), V(TC.x, CY0 + 0.004, 0), 0.4, 0)); COUP.rotation.y = ang;
  ROLLER.visible = t > 48.65; L(ROLLER, fly(t, 48.65, 49.1, V(TC.x, CY0 + 0.14, 0.05), V(TC.x, CY0 + 0.0065, 0), 0.4, 0)); ROLLER.rotation.y = ang * 0.5;
  TPLATE.visible = t > 49.25; L(TPLATE, fly(t, 49.25, 49.8, V(TC.x, CY0 + 0.16, 0.12), V(TC.x, CY0 + 0.0115, 0), 0.4, 0)); TPLATE.rotation.y = ang;
  if (t > 46.3 && t < 48.3) SHAFT.visible = SHAFT.visible && true;
  // Payoff/Held: Licht aus bei PLING
}

// ================================================================ KAMERA (eine durchgehende Fahrt)
const R2D = Math.PI / 180;
const DS = 1.7; const KD = (t, tg, az, el, d0, f, d = d0 * DS) => ({ t, tg, p: [tg[0] + d * Math.sin(az * R2D) * Math.cos(el * R2D), tg[1] + d * Math.sin(el * R2D), tg[2] + d * Math.cos(az * R2D) * Math.cos(el * R2D)], f });
const KEYS = [
  // Stufe 1: Röhre bauen, Schokolade
  KD(0.0, [0, 0.07, 0], 20, 14, 0.2, 42), KD(1.3, [0, 0.07, 0], -12, 10, 0.22, 42), KD(2.4, [0.01, 0.075, 0], 35, 22, 0.2, 40), KD(3.6, [0, 0.07, 0], 10, 30, 0.19, 40), KD(4.6, [0.03, 0.05, 0], 40, 18, 0.24, 42),
  KD(6.0, [0, 0.1, 0], 15, 10, 0.25, 42), KD(7.6, [0, 0.06, 0.05], 25, 26, 0.3, 42), KD(9.0, [0, 0.04, 0.07], 10, 28, 0.26, 42), KD(10.6, [0.005, 0.012, 0.11], -20, 16, 0.21, 40),
  KD(12.2, [0.012, 0.02, 0.115], 15, 24, 0.13, 38), KD(14.0, [0.012, 0.02, 0.115], -10, 20, 0.1, 38), KD(15.4, [0.0, 0.05, 0.06], 15, 20, 0.22, 42), KD(17.3, [0, 0.1, 0.02], 30, 22, 0.55, 46), KD(18.5, [0, 0.14, 0], 10, 18, 0.62, 46),
  // Stufe 2: Kasten
  KD(19.6, [-0.02, 0.17, 0], -25, 18, 0.62, 46), KD(20.9, [-0.02, 0.25, 0], 20, 24, 0.52, 44), KD(21.7, [-0.03, 0.25, 0], 35, 34, 0.34, 42), KD(23.0, [-0.03, 0.13, 0], -20, 26, 0.5, 42), KD(24.4, [-0.03, 0.13, 0], 15, 18, 0.48, 42),
  KD(25.6, [-0.03, 0.1, 0.03], 5, 22, 0.44, 42), KD(26.8, [-0.03, 0.11, 0.0], 28, 26, 0.42, 42), KD(28.2, [-0.03, 0.13, 0.08], 8, 6, 0.55, 44), KD(29.8, [-0.02, 0.13, 0.12], -15, 10, 0.62, 46),
  // Stufe 3: Tür
  KD(31.0, [-0.08, 0.13, 0.1], -40, 14, 0.42, 42), KD(31.8, [-0.13, 0.13, 0.12], -60, 8, 0.36, 42), KD(32.8, [-0.06, 0.13, 0.13], -20, 12, 0.4, 42), KD(33.9, [-0.03, 0.13, 0.14], 8, 6, 0.36, 42),
  KD(35.0, [-0.05, 0.12, 0.14], 4, 4, 0.09, 34), KD(36.4, [-0.02, 0.13, 0.12], -10, 8, 0.36, 42), KD(37.8, [0.0, 0.12, 0.1], 10, 10, 0.46, 44), KD(39.3, [-0.03, 0.07, 0.04], 15, 36, 0.36, 40), KD(41.2, [-0.03, 0.07, 0.04], -15, 34, 0.33, 40),
  // Stufe 4: heiße Punkte, Motor, Teller
  KD(43.0, [-0.03, 0.13, 0], 30, 24, 0.5, 42), KD(44.8, [-0.03, 0.13, 0], -25, 20, 0.48, 42), KD(46.3, [-0.03, 0.07, 0.02], 10, 10, 0.42, 42), KD(47.6, [-0.03, 0.022, 0.02], 15, 5, 0.22, 40),
  KD(48.9, [-0.03, 0.07, 0], -10, 30, 0.34, 40), KD(50.3, [-0.03, 0.07, 0], 20, 40, 0.3, 40), KD(52.0, [-0.03, 0.08, 0], -15, 48, 0.28, 40), KD(53.6, [-0.02, 0.12, 0.05], 5, 14, 0.5, 44),
  // Payoff Büroküche
  KD(54.8, [0.0, 0.14, 0.05], 18, 10, 0.62, 46), KD(56.3, [0.0, 0.12, 0.08], -8, 8, 0.52, 44), KD(57.6, [0.0, 0.12, 0.1], 6, 10, 0.5, 44), KD(58.4, [0.0, 0.13, 0.04], 15, 12, 0.56, 44),
  // Held
  KD(59.5, [0.005, 0.135, 0], -16, 12, 0.63, 44), KD(61.0, [0.005, 0.135, 0], 12, 12, 0.61, 44),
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
function camRaw(t) { const c = CAM_ALL(t); const pos = c.pos.clone(); pos.x += Math.sin(t * 0.9) * 0.002; pos.y += Math.sin(t * 1.3 + 1) * 0.0015; if (pos.y < 0.012) pos.y = 0.012; return { pos, tg: c.tg, fov: c.fov }; }
const GW = []; for (let k = -6; k <= 6; k++) GW.push([k * 0.06, Math.exp(-0.5 * Math.pow(k * 0.06 / 0.16, 2))]);
function camAt(t) { const P = V(0, 0, 0), Tg = V(0, 0, 0); let f = 0, ws = 0; const lo = 0, hi = window.DURATION;
  for (const [dt, w] of GW) { const tt = Math.min(hi, Math.max(lo, t + dt)); const c = camRaw(tt); P.addScaledVector(c.pos, w); Tg.addScaledVector(c.tg, w); f += c.fov * w; ws += w; }
  return { pos: P.multiplyScalar(1 / ws).toArray(), t: Tg.multiplyScalar(1 / ws).toArray(), fov: f / ws }; }

// ================================================================ OVERLAYS (nur dezente weiße Labels)
function label(g, x, y, s, a) { g.save(); g.globalAlpha = a * 0.92; g.font = '600 40px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s).width + 44; g.fillStyle = 'rgba(8,24,36,0.42)'; g.beginPath(); g.roundRect(x - w / 2, y - 32, w, 64, 32); g.fill(); g.fillStyle = '#ffffff'; g.fillText(s, x, y + 1); g.restore(); }
const fade = (t, a, b, f = 0.25) => seg(t, a, a + f) * (1 - seg(t, b - f, b));
const STAGES = [[T.s1, 1, 'RADAR-RÖHRE', '1945'], [T.s2, 2, 'METALLKASTEN', '1947'], [T.s3, 3, 'TÜR MIT LOCHBLECH', '1955'], [T.s4, 4, 'DREHTELLER', '1970er']];
const LABELS = [[0.8, 2.3, 'MAGNETE'], [2.8, 4.0, 'KÜHLRIPPEN'], [5.2, 7.6, 'BITTE NICHT NACHBAUEN'], [11.7, 15.2, 'WASSER-TEILCHEN'], [34.1, 35.8, 'LOCH 1 mm  ·  WELLE 12 cm'], [38.8, 42.5, 'WÄRMEBILD']];
function overlay(t) {
  return (g, w, h) => {
    const room = t > T.pay - 0.2 && t < T.hero - 0.3;
    const vg = g.createRadialGradient(w / 2, h * 0.47, h * 0.28, w / 2, h * 0.5, h * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, room ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.32)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    if (t > T.s1 - 0.1 && t < T.pay - 0.3) { let s = STAGES[0]; for (const S2 of STAGES) if (t >= S2[0]) s = S2; const pop = 1 + 0.35 * Math.max(0, 1 - (t - s[0]) / 0.35); const fin = seg(t, T.s1 - 0.1, T.s1 + 0.15);
      g.save(); g.globalAlpha = fin; g.translate(64, 250); g.scale(pop, pop); g.font = '900 60px "DejaVu Sans", sans-serif'; g.textBaseline = 'middle'; const tx = 'STUFE ' + s[1], tw = g.measureText(tx).width; g.font = '800 32px "DejaVu Sans", sans-serif'; const sw = g.measureText(s[2] + (s[3] ? '  ·  ' + s[3] : '')).width;
      g.fillStyle = 'rgba(6,30,48,0.55)'; g.beginPath(); g.roundRect(-18, -44, Math.max(tw, sw) + 36, 134, 18); g.fill();
      g.font = '900 60px "DejaVu Sans", sans-serif'; g.fillStyle = '#ffd21a'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 12; g.fillText(tx, 0, 2); g.font = '800 32px "DejaVu Sans", sans-serif'; g.fillStyle = '#fff'; g.fillText(s[2], 0, 60); if (s[3]) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillText('  ·  ' + s[3], g.measureText(s[2]).width, 60); } g.restore(); }
    for (const [a, b, s] of LABELS) { const k = fade(t, a, b); if (k > 0) label(g, w / 2, 520, s, k); }
  };
}

// ================================================================ PRO FRAME
// Welt: 0 = Cyan-Studio, 1 = Büroküche mittags (Überblendung zweier Renders mit identischer Kamera)
const ROOMBG = new THREE.Color('#cfd8de');
function setWorld(k) { const b = k > 0.5; ROOM.visible = b; scene.background = b ? ROOMBG : BG; ground.visible = !b;
  key.intensity = b ? 14 : 22; rim.intensity = b ? 8 : 22; fill.intensity = b ? 0.3 : 0.4; hemi.intensity = b ? 0.25 : 0.45; key.color.set(b ? '#fff6ea' : '#fff0dc'); rim.color.set(b ? '#dfeaff' : '#a8e6ff');
  sunR.intensity = b ? 1.2 : 0; rHemi.intensity = b ? 0.6 : 0; winL.intensity = b ? 0.6 : 0; scene.environmentIntensity = b ? 0.35 : 0.32; bokeh.uniforms.aperture.value = b ? 0.002 : 0.0028; }
const worldMix = t => t < 54.3 ? 0 : t < 54.9 ? sm(seg(t, 54.3, 54.9)) : t < 58.2 ? 1 : 1 - sm(seg(t, 58.2, 58.8));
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
