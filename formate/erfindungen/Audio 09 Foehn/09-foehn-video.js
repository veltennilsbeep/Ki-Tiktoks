// Erfindungen bauen #08 – Der Toaster (nacherfunden). Zack-Stil, EINE durchgehende Kamerafahrt ohne Schnitt.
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

// ======================================================================= #09 FÖHN – Zeiten (Wortzeiten aus Scribe)
const T = { s2: 11.0, s3: 25.5, s4: 38.9, s5: 50.1, pay: 58.65, hero: 63.4 };
window.DURATION = 67.6;
const Y0 = 0.2;                    // Achshöhe des Föhns, Blasrichtung +x
const ROOT = grp(null); scene.add(ROOT); // alle Föhn-Teile (für Payoff-Drehung + Heldenshot)
const P0 = V(0, Y0, 0);

// ---------------------------------------------------------------- Materialien
const cardM = procMat({ base: '#c4935a', spots: 5000, spotSize: 1.2, light: 'rgba(255,230,190,0.06)', dark: 'rgba(80,50,20,0.08)', strength: 1.2, rough: 0.92, seed: 111,
  extra: (g, w, h, hg) => { for (let x = 0; x < w; x += 9) { g.fillStyle = 'rgba(90,60,25,0.10)'; g.fillRect(x, 0, 3, h); hg.fillStyle = 'rgba(255,255,255,0.35)'; hg.fillRect(x, 0, 4, h); } g.fillStyle = 'rgba(60,40,20,0.35)'; g.font = 'bold 60px sans-serif'; g.fillText('↑ OBEN', 40, 120); } });
const tapeM = phys({ color: '#d9cfae', roughness: 0.55, clearcoat: 0.2, transparent: true, opacity: 0.92 });
const redPl = procMat({ base: '#d42a22', spots: 4000, spotSize: 0.8, strength: 0.5, rough: 0.35, clear: 0.7, seed: 121 });
const wireRed = phys({ color: '#c0231d', roughness: 0.45, clearcoat: 0.4 }), wireBlk = phys({ color: '#1b1c1f', roughness: 0.45, clearcoat: 0.4 });
const whitePl = procMat({ base: '#f1efe9', spots: 2500, spotSize: 1, strength: 0.4, rough: 0.35, clear: 0.6, seed: 123 });
const hairM = phys({ color: '#5a3a22', roughness: 0.5, sheen: 1, sheenColor: '#c08a5a' });
const tubeM = phys({ color: '#e6eaee', metalness: 0.7, roughness: 0.34, map: brushed, emissive: '#000000', transparent: true, opacity: 1 });
{ const s2 = scratchMaps(131, [2, 1]); tubeM.normalMap = s2.normalMap; tubeM.normalScale = new THREE.Vector2(0.3, 0.3); tubeM.roughnessMap = s2.roughnessMap; }
const heatMapC = canv(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#000'); gr.addColorStop(0.55, '#3a0e00'); gr.addColorStop(1, '#ff5a10'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
tubeM.emissiveMap = ctex(heatMapC, [1, 1]); tubeM.emissiveIntensity = 0;
const towelM = procMat({ base: '#3f9e98', spots: 9000, spotSize: 1.3, light: 'rgba(255,255,255,0.08)', dark: 'rgba(0,0,0,0.12)', strength: 3, rough: 0.98, seed: 141,
  extra: (g, w, h) => { g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(0, h * 0.82, w, h * 0.05); g.fillRect(0, h * 0.9, w, h * 0.02); } });
towelM.side = THREE.DoubleSide;
const biCu = phys({ color: '#d9774a', metalness: 1, roughness: 0.3, emissive: '#000' }), biSt = phys({ color: '#c9d1d8', metalness: 1, roughness: 0.3, emissive: '#000' });

// ---------------------------------------------------------------- STUFE 1: Pappfächer
const FAN = grp(); const NP = 12, PWID = 0.013, PH1 = 0.12;
const PANELS = []; for (let i = 0; i < NP; i++) { const p = mk(new THREE.BoxGeometry(PWID, PH1, 0.0012), cardM, FAN); PANELS.push(p); }
const STICK = grp(FAN); { const s = mk(new THREE.CylinderGeometry(0.0055, 0.006, 0.22, 14), woodMC, STICK, 0, -0.11, 0); s.rotation.y = 0.3; }
glowify(STICK);
const TAPE = growTube(new THREE.CatmullRomCurve3(Array.from({ length: 81 }, (_, i) => { const u = i / 80; const a = u * Math.PI * 2 * 7; return V(Math.cos(a) * 0.0068, -0.002 - u * 0.028, Math.sin(a) * 0.0068); })), 320, 0.0026, tapeM, FAN, 4);
function foldFan(t) { // Ziehharmonika: Knicke falten nacheinander
  let x = 0; const pos = [];
  for (let i = 0; i < NP; i++) { const k = eIO(seg(t, 0.25 + i * 0.16, 0.65 + i * 0.16)); const a = (i % 2 ? -1 : 1) * 1.15 * k; const dx = Math.cos(a) * PWID, dz = Math.sin(a) * PWID; pos.push([x + dx / 2, dz / 2, a]); x += dx; }
  const w = x; PANELS.forEach((p, i) => { p.position.set(pos[i][0] - w / 2, 0.06, pos[i][1] - (i % 2 ? 0 : 0) + (i % 2 ? 0.0 : 0)); p.rotation.set(0, -pos[i][2], 0); });
  // Zickzack: z-Versatz der Paneele so, dass Kanten aneinander liegen
  let z = 0; PANELS.forEach((p, i) => { const a = pos[i][2]; p.position.z = z + Math.sin(a) * PWID / 2; z += Math.sin(a) * PWID; }); PANELS.forEach(p => p.position.z -= z / 2);
}

// ---------------------------------------------------------------- STUFE 2: Motor + Propeller + Kabel + Steckdose
const MOTOR = grp(ROOT); { const can = mk(new THREE.CylinderGeometry(0.028, 0.028, 0.06, 32), steel, MOTOR); can.rotation.z = Math.PI / 2;
  const band = mk(new THREE.CylinderGeometry(0.0285, 0.0285, 0.022, 32), procMat({ base: '#2a5fa8', spots: 2000, spotSize: 0.8, strength: 0.4, rough: 0.4, clear: 0.6, seed: 151, extra: (g, w, h) => { g.fillStyle = '#fff'; g.font = 'bold 70px sans-serif'; g.fillText('MOTOR 230V', 30, 300); } }), MOTOR); band.rotation.z = Math.PI / 2;
  const fc = mk(new THREE.CylinderGeometry(0.024, 0.028, 0.006, 32), steel, MOTOR, 0.033, 0, 0); fc.rotation.z = Math.PI / 2;
  const boss = mk(new THREE.CylinderGeometry(0.008, 0.009, 0.006, 20), brass, MOTOR, 0.038, 0, 0); boss.rotation.z = Math.PI / 2;
  const sh = mk(new THREE.CylinderGeometry(0.0025, 0.0025, 0.034, 12), chrome, MOTOR, 0.05, 0, 0); sh.rotation.z = Math.PI / 2;
  const bc = mk(new THREE.CylinderGeometry(0.0285, 0.026, 0.008, 32), blackM, MOTOR, -0.034, 0, 0); bc.rotation.z = Math.PI / 2;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const v = mk(new THREE.BoxGeometry(0.012, 0.0025, 0.004), blackM, MOTOR, 0.022, Math.cos(a) * 0.0272, Math.sin(a) * 0.0272); v.rotation.x = -a; }
  for (const z of [-0.009, 0.009]) { const tab = mk(new THREE.BoxGeometry(0.01, 0.006, 0.0012), brass, MOTOR, -0.042, 0, z); tab.rotation.y = Math.PI / 2; const sc = makeScrew(0.004, 0.0025, brass); MOTOR.add(sc); sc.position.set(-0.043, 0.004, z); } }
glowify(MOTOR);
const PROP = grp(ROOT); { mk(new THREE.CylinderGeometry(0.008, 0.007, 0.014, 20), redPl, PROP).rotation.z = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const B = grp(PROP); B.rotation.x = i / 4 * Math.PI * 2; const bl = mk(RB(0.004, 0.034, 0.016, 0.0015), redPl, B, 0, 0.022, 0); bl.rotation.y = 0.55; } }
glowify(PROP);
const NUT = makeScrew(0.002, 0.004, chrome); ROOT.add(NUT);
const SOCKET = grp(); { mk(RB(0.06, 0.06, 0.03, 0.008), whitePl, SOCKET); const f = mk(new THREE.CylinderGeometry(0.022, 0.022, 0.006, 32), whitePl, SOCKET, 0, 0, 0.016); f.rotation.x = Math.PI / 2; for (const x of [-0.009, 0.009]) { const h = mk(new THREE.CylinderGeometry(0.0028, 0.0028, 0.004, 10), blackM, SOCKET, x, 0, 0.019); h.rotation.x = Math.PI / 2; } }
SOCKET.position.set(-0.36, 0.06, -0.12); SOCKET.rotation.y = 0.4;
const PLUG = grp(); { const b = mk(new THREE.CylinderGeometry(0.014, 0.016, 0.04, 20), blackM, PLUG); b.rotation.x = Math.PI / 2; for (const x of [-0.009, 0.009]) { const p = mk(new THREE.CylinderGeometry(0.002, 0.002, 0.018, 10), brass, PLUG, x, 0, 0.028); p.rotation.x = Math.PI / 2; } }
const CABS = [wireRed, wireBlk, wireBlk].map(m => { const o = mk(new THREE.BufferGeometry(), m, scene); o.castShadow = false; return o; });
function setCable(m, pts, u, r) { m.geometry.dispose(); const c = new THREE.CatmullRomCurve3(pts); const g = new THREE.TubeGeometry(c, 48, r, 7, false); const st = 42; g.setDrawRange(0, Math.floor(g.index.count * cl(u) / st) * st); m.geometry = g; m.visible = u > 0.001; m.userData.curve = c; }
const BEADS = []; for (let i = 0; i < 10; i++) { const b = mk(new THREE.SphereGeometry(0.0032, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe066' }), scene); b.castShadow = false; b.visible = false; BEADS.push(b); }

// ---------------------------------------------------------------- STUFE 3: Glimmerkreuz + Heizdraht + Haare
const CROSS = grp(ROOT); const CL = 0.075, CW = 0.05;
const micaPlate = (rx) => { const g = grp(CROSS); g.rotation.x = rx; mk(RB(CL, CW, 0.0016, 0.003), micaM, g); for (let i = 0; i < 10; i++) for (const s of [-1, 1]) mk(new THREE.BoxGeometry(0.002, 0.004, 0.003), blackM, g, -CL / 2 + 0.006 + i * 0.007, s * CW / 2, 0); return g; };
const MICA_A = micaPlate(0), MICA_B = micaPlate(Math.PI / 2);
glowify(CROSS);
const COILC = new THREE.CatmullRomCurve3(Array.from({ length: 401 }, (_, i) => { const u = i / 400; const a = u * Math.PI * 2 * 16; const r = 0.0235 + 0.0012 * Math.cos(a * 4); return V(-CL / 2 + 0.003 + u * (CL - 0.006), Math.cos(a) * r, Math.sin(a) * r); }));
const COIL = growTube(COILC, 1600, 0.0011, nicrWire, CROSS, 5);
const SPOOL = grp(); { mk(new THREE.CylinderGeometry(0.022, 0.022, 0.004, 24), woodMC, SPOOL, 0, 0.011, 0); mk(new THREE.CylinderGeometry(0.022, 0.022, 0.004, 24), woodMC, SPOOL, 0, -0.011, 0); mk(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 24), nicrWire, SPOOL); for (let i = 0; i < 5; i++) mk(new THREE.TorusGeometry(0.0145, 0.0012, 5, 24), nicrWire, SPOOL, 0, -0.008 + i * 0.004, 0).rotation.x = Math.PI / 2; }
const HAIRS = [0, 1, 2, 3, 4, 5].map(() => { const o = mk(new THREE.BufferGeometry(), hairM, ROOT); o.castShadow = false; return o; });

// ---------------------------------------------------------------- STUFE 4: Blechrohr, Gitter, Griff, Schalter, Handtuch
const TUBE = grp(ROOT); const TR = 0.042, TL = 0.2, TX = 0.02;
{ const c = mk(new THREE.CylinderGeometry(TR, TR, TL, 48, 1, true), tubeM, TUBE); c.rotation.z = Math.PI / 2; c.material.side = THREE.DoubleSide; c.userData.noGlow = true;
  for (const s of [-1, 1]) { const ring = mk(new THREE.TorusGeometry(TR, 0.0022, 8, 48), chrome, TUBE, s * TL / 2, 0, 0); ring.rotation.y = Math.PI / 2; }
  const seam = mk(new THREE.BoxGeometry(TL, 0.0025, 0.004), steel, TUBE, 0, TR + 0.0005, 0);
  for (let i = 0; i < 9; i++) mk(new THREE.SphereGeometry(0.0016, 8, 6), chrome, TUBE, -TL / 2 + 0.01 + i * 0.0225, TR + 0.002, 0.004); }
TUBE.userData.home = V(TX, 0, 0);
glowify(TUBE);
const RGRID = grp(ROOT); { for (const r of [TR - 0.002, 0.03, 0.018, 0.007]) { const o = mk(new THREE.TorusGeometry(r, 0.0013, 6, 40), chrome, RGRID); o.rotation.y = Math.PI / 2; } for (let i = 0; i < 8; i++) { const o = rod(chrome, 0.0011, RGRID); const a = i / 8 * Math.PI * 2; setRod(o, V(0, 0, 0), V(0, Math.cos(a) * (TR - 0.002), Math.sin(a) * (TR - 0.002))); } }
const GX = TX - TL / 2 - 0.002; RGRID.userData.home = V(GX, 0, 0);
glowify(RGRID);
const GRID_SCREWS = [0, 1, 2].map(i => { const sc = makeScrew(0.006, 0.003, steel); ROOT.add(sc); const a = Math.PI / 2 + i * Math.PI * 2 / 3; sc.userData.home = V(GX - 0.002, Math.cos(a) * (TR + 0.004), Math.sin(a) * (TR + 0.004)); return sc; });
const HANDLE = grp(ROOT); { const h = mk(RB(0.032, 0.13, 0.03, 0.012), bakelite, HANDLE, 0, -0.065, 0); for (let i = 0; i < 6; i++) mk(RB(0.034, 0.003, 0.031, 0.001), blackM, HANDLE, -0.001, -0.07 - i * 0.008, 0);
  const foot = mk(new THREE.CylinderGeometry(0.008, 0.01, 0.012, 16), rubberM, HANDLE, 0, -0.134, 0); }
HANDLE.rotation.z = 0.18; HANDLE.userData.home = V(-0.015, -TR + 0.004, 0);
glowify(HANDLE);
const HANDLE_SCREWS = [-1, 1].map(s => { const sc = makeScrew(0.008, 0.003, steel); ROOT.add(sc); sc.userData.home = V(-0.015, -TR - 0.002, s * 0.009); return sc; });
const SWITCH = grp(ROOT); { mk(RB(0.012, 0.02, 0.006, 0.002), blackM, SWITCH); mk(RB(0.009, 0.009, 0.006, 0.003), mustard, SWITCH, 0, 0, 0.004).name = 'knob'; }
glowify(SWITCH);
const TOWEL = mk(new THREE.PlaneGeometry(0.2, 0.26, 16, 20), towelM, ROOT); TOWEL.castShadow = true; TOWEL.frustumCulled = false; const TOW0 = TOWEL.geometry.attributes.position.array.slice();
function drapeTowel(drop, sway) { const p = TOWEL.geometry.attributes.position; const fx = TX + TL / 2 + 0.006;
  for (let i = 0; i < p.count; i++) { const u = TOW0[i * 3] / 0.2, v = TOW0[i * 3 + 1] / 0.26; // u -0.5..0.5 (z), v -0.5..0.5 (y)
    const z = u * 0.2; const y = v * 0.26 * 0.85; const bend = Math.max(0, Math.abs(z) - 0.035); const over = Math.max(0, y - 0.03);
    p.setXYZ(i, fx + bend * 0.5 * (1 - Math.min(1, over * 6)) + Math.sin(v * 6 + sway) * 0.004 - over * 0.6, Y0 - 0.03 + y + drop, z * (1 - over * 1.5) + Math.sin(u * 9 + v * 4) * 0.002); }
  p.needsUpdate = true; TOWEL.geometry.computeVertexNormals(); }

// ---------------------------------------------------------------- STUFE 5: Bimetall-Thermoschalter (im Rohr, über dem Kreuz)
const BIMET = grp(ROOT); const BSEG = 8, BL = 0.036;
const BI_SEGS = []; { const clamp = mk(RB(0.008, 0.006, 0.01, 0.0015), brass, BIMET, -0.004, 0, 0); for (let i = 0; i < BSEG; i++) { const s = grp(i ? BI_SEGS[i - 1] : BIMET); s.position.x = i ? BL / BSEG : 0; mk(new THREE.BoxGeometry(BL / BSEG + 0.0003, 0.0012, 0.006), biCu, s, BL / BSEG / 2, 0.0006, 0).userData.noGlow = true; mk(new THREE.BoxGeometry(BL / BSEG + 0.0003, 0.0012, 0.006), biSt, s, BL / BSEG / 2, -0.0006, 0).userData.noGlow = true; BI_SEGS.push(s); }
  const tip = mk(new THREE.SphereGeometry(0.0018, 10, 8), chrome, BI_SEGS[BSEG - 1], BL / BSEG, -0.0016, 0); }
const CONTACT = grp(ROOT); { mk(RB(0.004, 0.012, 0.008, 0.001), brass, CONTACT, 0, -0.006, 0); mk(new THREE.SphereGeometry(0.0019, 10, 8), chrome, CONTACT, 0, 0.0006, 0); }
glowify(BIMET);
const BIMET_SCREW = makeScrew(0.006, 0.003, brass); ROOT.add(BIMET_SCREW);
const BX = 0.04, BY = 0.031; // Klemme sitzt über dem Kreuz, Spitze berührt den Kontakt bei x = BX + BL
function bendBimet(k) { BI_SEGS.forEach((s, i) => s.rotation.z = (i ? 1 : 0.5) * k * 0.05); }

// ---------------------------------------------------------------- Luftstrom (Streifen)
const STREAKS = []; for (let i = 0; i < 30; i++) { const m = new THREE.MeshBasicMaterial({ color: '#cfefff', transparent: true, opacity: 0, depthWrite: false }); const s = mk(new THREE.PlaneGeometry(1, 0.0018), m, scene); s.castShadow = s.receiveShadow = false; s.renderOrder = 6; s.visible = false; s.userData = { ph: rnd(), r: Math.sqrt(rnd()), a: rnd() * Math.PI * 2, l: 0.04 + rnd() * 0.05 }; STREAKS.push(s); }
const COLD = new THREE.Color('#bfe9ff'), HOT = new THREE.Color('#ffb25a');
function airflow(t, origin, dir, { n = 30, rad = 0.035, len = 0.4, speed = 1.0, op = 0.55, heat = 0, spread = 0.25 } = {}) { const d = dir.clone().normalize(); const up = Math.abs(d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0); const s1 = V(0, 0, 0).crossVectors(d, up).normalize(), s2 = V(0, 0, 0).crossVectors(d, s1).normalize();
  for (let i = 0; i < Math.min(n, STREAKS.length); i++) { const s = STREAKS[i], u = s.userData; const ph = (u.ph + t * speed) % 1; const r = rad * u.r * (1 + ph * spread * 4);
    const p = origin.clone().addScaledVector(d, ph * len).addScaledVector(s1, Math.cos(u.a + ph * 2) * r).addScaledVector(s2, Math.sin(u.a + ph * 2) * r);
    s.visible = true; s.position.copy(p); s.quaternion.copy(qFromTo(V(1, 0, 0), d)); s.lookAt && 0; s.scale.set(u.l * (0.6 + speed * 0.5), 1, 1);
    // Streifen zur Kamera drehen (Billboard um die Strömungsachse)
    const toCam = camera.position.clone().sub(p); const n2 = toCam.sub(d.clone().multiplyScalar(toCam.dot(d))).normalize(); const ax = V(0, 0, 0).crossVectors(n2, d).normalize(); const m4 = new THREE.Matrix4().makeBasis(d, ax.negate(), n2); s.quaternion.setFromRotationMatrix(m4);
    s.material.opacity = op * Math.sin(ph * Math.PI); s.material.color.copy(COLD).lerp(HOT, cl(heat * (ph > 0.12 ? 1 : ph / 0.12))); } }

// ---------------------------------------------------------------- PAYOFF: Bad am Morgen (beschlagener Spiegel)
const BATH = grp(); BATH.visible = false;
const btC = canv(512, 512, (g, w, h) => { g.fillStyle = '#cfd6d8'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = ['#f3f5f4', '#eef1f0', '#f6f7f6'][(x + y) % 3]; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122); } });
const btH = canv(512, 512, (g, w, h) => { g.fillStyle = '#222'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = '#ddd'; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122); } });
const bathTile = phys({ map: ctex(btC, [8, 5]), normalMap: (() => { const t = heightToNormal(btH, 3); t.repeat.set(8, 5); return t; })(), roughness: 0.15, clearcoat: 0.8, color: '#ffffff' });
mk(new THREE.PlaneGeometry(2.4, 1.6), bathTile, BATH, 0, 0.5, -0.5);
const floorTile = phys({ map: ctex(btC, [10, 10]), roughness: 0.3, clearcoat: 0.5, color: '#9aa6ad' }); const fl = mk(new THREE.PlaneGeometry(2.4, 2.4), floorTile, BATH, 0, -0.32, 0.6); fl.rotation.x = -Math.PI / 2;
mk(new THREE.PlaneGeometry(2.4, 2.4), bathTile, BATH, -1.0, 0.5, 0.5).rotation.y = Math.PI / 2;
mk(new THREE.PlaneGeometry(2.4, 2.4), bathTile, BATH, 1.0, 0.5, 0.5).rotation.y = -Math.PI / 2;
const MIRROR = grp(BATH, 0, 0.27, -0.49); { mk(RB(0.74, 0.54, 0.02, 0.01), chrome, MIRROR, 0, 0, -0.005); mk(new THREE.PlaneGeometry(0.7, 0.5), new THREE.MeshStandardMaterial({ map: canvasTex(512, 366, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#8fb0c2'); gr.addColorStop(0.5, '#5f7f92'); gr.addColorStop(1, '#3f5868'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(210,225,232,0.55)'; g.lineWidth = 5; for (let x = 20; x < w; x += 90) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 30; y < h; y += 90) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } const wg = g.createRadialGradient(w * 0.2, h * 0.25, 5, w * 0.2, h * 0.25, 160); wg.addColorStop(0, 'rgba(255,250,235,0.95)'); wg.addColorStop(1, 'rgba(255,250,235,0)'); g.fillStyle = wg; g.fillRect(0, 0, w, h); }), roughness: 0.15, metalness: 0.1, emissive: '#ffffff', emissiveIntensity: 0.05 }), MIRROR, 0, 0, 0.0065); }
const FOG_C = document.createElement('canvas'); FOG_C.width = 512; FOG_C.height = 366; const FOG_T = new THREE.CanvasTexture(FOG_C); FOG_T.colorSpace = THREE.SRGBColorSpace;
const FOG_BASE = canv(512, 366, (g, w, h) => { g.fillStyle = 'rgba(240,243,245,0.95)'; g.fillRect(0, 0, w, h); for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.25})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 3, 0, 7); g.fill(); } for (let k = 0; k < 30; k++) { const x = rnd() * w; g.fillStyle = 'rgba(160,175,185,0.25)'; g.fillRect(x, rnd() * h * 0.5, 2, 30 + rnd() * 120); } });
const FOG = mk(new THREE.PlaneGeometry(0.7, 0.5), new THREE.MeshStandardMaterial({ map: FOG_T, transparent: true, roughness: 0.9, depthWrite: false }), MIRROR, 0, 0, 0.009); FOG.castShadow = false;
let fogR = -1; function setFog(r) { if (Math.abs(r - fogR) < 0.002) return; fogR = r; const g = FOG_C.getContext('2d'); g.clearRect(0, 0, 512, 366); g.globalCompositeOperation = 'source-over'; g.drawImage(FOG_BASE, 0, 0); if (r > 0) { g.globalCompositeOperation = 'destination-out'; const cx = 256, cy = 366 * (0.5 - (Y0 - 0.27) / 0.5); const gr = g.createRadialGradient(cx, cy, r * 512 * 0.6, cx, cy, r * 512 + 30); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 366); } g.globalCompositeOperation = 'source-over'; FOG_T.needsUpdate = true; }
setFog(0);
const SINK = grp(BATH, 0, -0.1, -0.3); { mk(RB(0.6, 0.12, 0.38, 0.04), whitePl, SINK); mk(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 16), chrome, SINK, 0, 0.12, -0.14); const sp = mk(new THREE.CylinderGeometry(0.01, 0.01, 0.1, 16), chrome, SINK, 0, 0.18, -0.1); sp.rotation.x = Math.PI / 2;
  const cup = mk(new THREE.CylinderGeometry(0.028, 0.024, 0.09, 20), phys({ color: '#7fc4d8', roughness: 0.2, clearcoat: 1 }), SINK, -0.22, 0.105, -0.08); for (const [c, dx] of [['#e44', -0.008], ['#3a7', 0.009]]) { const b = mk(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 8), phys({ color: c, roughness: 0.3, clearcoat: 1 }), SINK, -0.22 + dx, 0.17, -0.08); b.rotation.z = dx * 8; } }
const RAIL = grp(BATH, 0.62, 0.25, -0.47); { const r = mk(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 12), chrome, RAIL); r.rotation.z = Math.PI / 2; mk(RB(0.3, 0.32, 0.02, 0.01), towelM, RAIL, 0, -0.15, 0.02); }
const STEAM = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); BATH.add(s); STEAM.push(s); }
const sunB = new THREE.DirectionalLight('#fff1dc', 0); sunB.position.set(-0.8, 1.6, 1.0); scene.add(sunB); const bHemi = new THREE.HemisphereLight('#eef6ff', '#8a8f94', 0); scene.add(bHemi);

// ================================================================ ZUSTAND PRO FRAME
const ALL = [FAN, MOTOR, PROP, NUT, SOCKET, PLUG, CROSS, SPOOL, TUBE, RGRID, HANDLE, SWITCH, TOWEL, BIMET, CONTACT, BIMET_SCREW, ...GRID_SCREWS, ...HANDLE_SCREWS, ...CABS, ...HAIRS];
let curT = 0; const L = (o, v) => o.position.copy(v);
function screwIn(sc, t0, dur, home, axis, travel = 0.01, turns = 6) { const t = curT; sc.visible = t >= t0 - 0.3; if (!sc.visible) return; const ax = axis.clone().normalize();
  const qa = qFromTo(V(0, -1, 0), ax.clone().multiplyScalar(-1)); const u = seg(t, t0, t0 + dur); const pre = seg(t, t0 - 0.3, t0);
  sc.position.copy(home).addScaledVector(ax, travel * (1 - eIO(u)) + 0.05 * (1 - eOut(pre))); sc.quaternion.copy(qa).multiply(E(0, -eIO(u) * turns * Math.PI * 2, 0)); }
function smokeAt(i0, n, t, src, t0, t1, spread = 0.02, rise = 0.25, col = '#5d5d62', op = 0.35) { for (let k = 0; k < n; k++) { const s = SMOKE[i0 + k]; const per = 1.6; const ph = ((t - t0) / per + k / n) % 1; if (t < t0 || t > t1 + per) continue; const age = ph * per; const born = t - age; if (born < t0 || born > t1) continue; s.visible = true; s.material.color.set(col); s.position.copy(src).add(V(Math.sin(k * 2.3) * spread + age * 0.02, age * rise, Math.cos(k * 1.7) * spread)); s.scale.setScalar(0.05 * (0.6 + age * 2.2)); s.material.opacity = op * Math.sin(ph * Math.PI); } }
function sparkBurst(t, t0, p, n = 10, sp = 0.2, life = 0.5) { for (let k = 0; k < n; k++) { const s = SPARKS[k % SPARKS.length]; const age = t - t0 - (k % 4) * 0.02; if (age < 0 || age > life) continue; s.visible = true; const a = k * 2.399, el = 0.3 + (k % 5) * 0.18; const v = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)).multiplyScalar(sp * (0.6 + (k % 3) * 0.25)); s.position.copy(p).addScaledVector(v, age).add(V(0, -1.2 * age * age, 0)); s.scale.setScalar(1.2 * (1 - age / life) + 0.1); } }
function wireGlow(m, k, hot = '#ff3300') { m.emissive.set(hot); m.emissiveIntensity = k * 2.2; }
const R2W = (v) => v.clone().applyMatrix4(ROOT.matrixWorld);

// Propeller-Drehzahl (Umdrehungen integriert, zustandslos über analytische Abschnitte)
function propAngle(t) { // Hochlauf ab 19.3, Haare bremsen 37.8–38.5, Neustart 38.9
  const ramp = (a, b, v) => { if (t <= a) return 0; const d = Math.min(t, b) - a; return v * d * d / (2 * (b - a)) + (t > b ? v * (t - b) : 0); };
  let ang = 0; if (t < 37.9) ang = ramp(19.3, 20.3, 60); else { ang = ramp(19.3, 20.3, 60) - (t - 37.9 > 0 ? 0 : 0); const base = 60 * (37.9 - 20.3) + 30; const d = Math.min(t, 38.5) - 37.9; ang = base + 60 * d - 50 * d * d; if (t >= 38.5) ang = base + 60 * 0.6 - 50 * 0.36; }
  if (t >= 40.4) { ang += ramp(40.4, 41.4, 60) * 1; }
  return ang; }
const motorOn = t => (t >= 19.3 && t < 38.5) || t >= 40.4;

function apply(t) {
  curT = t;
  ALL.forEach(o => o.visible = false); SMOKE.forEach(s => s.visible = false); SPARKS.forEach(s => s.visible = false); BEADS.forEach(b => b.visible = false); STREAKS.forEach(s => s.visible = false);
  SPOOL.visible = false; wireGlow(nicrWire, 0); tubeM.emissiveIntensity = 0; biCu.emissiveIntensity = 0; biSt.emissiveIntensity = 0;
  ROOT.position.set(0, 0, 0); ROOT.rotation.set(0, payRot(t), 0); ROOT.updateMatrixWorld(true);
  if (t < T.s2 + 1.5) stage1(t);
  if (t >= 11.8) stage2(t);
  if (t >= T.s3) stage3(t);
  if (t >= T.s4) stage4(t);
  if (t >= T.s5) stage5(t);
}

// ---------------------------------------------------------------- STUFE 1
function stage1(t) { FAN.visible = true; foldFan(t);
  // Pappe gleitet flach ein (0–0.3), Stab fliegt ein (2.9–3.6), Klebeband wickelt sich (3.5–4.4)
  const inK = eOut(seg(t, 0, 0.35)); const stickK = eBk(seg(t, 2.85, 3.6), 1.1);
  STICK.visible = t >= 2.6; STICK.position.set(lerp(0.32, 0, stickK), lerp(-0.25, 0, stickK) + 0.015, 0); STICK.rotation.set(0, 0, lerp(-0.8, 0, stickK));
  grow(TAPE, eIO(seg(t, 3.5, 4.45)));
  // Wedeln 4.6–9.2 kräftig, dann müde bis 10.9; Arm tot: kippt weg
  const amp = 0.55 * seg(t, 4.55, 4.9) * (1 - 0.75 * seg(t, 9.0, 10.6)); const fq = lerp(2.6, 1.1, seg(t, 8.8, 10.6));
  const wag = t > 4.55 ? amp * Math.sin((t - 4.55) * fq * Math.PI * 2) : 0; const droop = 0.9 * eIO(seg(t, 10.0, 10.9));
  const away = eIn(seg(t, 11.55, 12.35));
  FAN.position.set(lerp(0, -0.5, away), Y0 - 0.06 + lerp(0.06, 0, inK) + away * 0.45, 0); FAN.rotation.set(0, wag + away * 4, -droop * 0.6 + away * 1.2);
  if (t > 4.7 && t < 10.9) airflow(t, V(0.0, Y0 + 0.01, 0.03), V(0.25, 0, 1), { n: 14, rad: 0.05, len: 0.32, speed: 0.9, op: 0.5 * (1 - 0.7 * seg(t, 9.0, 10.6)) });
}
// ---------------------------------------------------------------- STUFE 2 (Motor bleibt bis zum Schluss)
const M_HOME = V(-0.03, Y0, 0), PROP_HOME = V(-0.03 + 0.056, Y0, 0);
function stage2(t) { MOTOR.visible = true; PROP.visible = true;
  L(MOTOR, fly(t, 11.85, 12.8, V(-0.38, Y0 + 0.16, 0.06), M_HOME, 1.1, 0.05)); MOTOR.rotation.set(lerp(1.5, 0, eOut(seg(t, 11.85, 12.8))), 0, 0);
  // Propeller: fliegt vor die Welle (13.3–14.1), schiebt sich drauf (14.2–14.8)
  const pf = fly(t, 13.25, 14.1, V(0.5, Y0 + 0.2, -0.1), PROP_HOME.clone().add(V(0.035, 0, 0)), 1.0, 0.04); const push = eIO(seg(t, 14.2, 14.8)); L(PROP, pf.add(V(-0.035 * push, 0, 0)));
  PROP.rotation.set(motorOn(t) ? propAngle(t) * 0.6 : lerp(2.5, 0, eOut(seg(t, 13.25, 14.1))), 0, 0);
  NUT.visible = t > 14.6; screwIn(NUT, 14.9, 0.6, PROP_HOME.clone().add(V(0.0105, 0, 0)), V(1, 0, 0), 0.012, 5);
  // Kabel: wachsen vom Stecker zu den Klemmen (15.9–17.3), Stecker in die Dose (18.2–18.9)
  const tm = [-1, 1].map(s => R2W(V(-0.046, 0.0, s * 0.009).add(M_HOME)));
  const plugIn = eIO(seg(t, 18.15, 18.9)); const sock = SOCKET.position.clone();
  SOCKET.visible = t >= 17.2; const sIn = eBk(seg(t, 17.2, 17.9), 1); SOCKET.position.y = lerp(-0.2, 0.06, sIn) ; SOCKET.updateMatrixWorld(true);
  const plugFace = V(0, 0, 0.05).applyQuaternion(SOCKET.quaternion); const plugP = SOCKET.position.clone().add(plugFace.multiplyScalar(1 - plugIn * 0.45).add(V(0, 0, 0)));
  const plugTarget = SOCKET.position.clone().add(V(0, 0, 0.022 + 0.02 * (1 - plugIn)).applyQuaternion(SOCKET.quaternion).sub(SOCKET.position).add(SOCKET.position));
  if (t >= 15.7) { PLUG.visible = true; const pr = t < 18.15 ? V(-0.22, 0.016, 0.12) : V(-0.22, 0.016, 0.12).lerp(plugTarget, plugIn); L(PLUG, pr); PLUG.quaternion.copy(SOCKET.quaternion).multiply(E(Math.PI, 0, 0));
    const tail = W2(PLUG, 0, 0, -0.022); const u = eIO(seg(t, 15.9, 17.2));
    for (let k = 0; k < 2; k++) { const end = tm[k]; const pts = [end, end.clone().add(V(-0.03, -0.02, 0)), V(lerp(end.x, tail.x, 0.5) - 0.03, 0.012, lerp(end.z, tail.z, 0.5) + 0.03 * (k ? 1 : -1)), tail]; setCable(CABS[k], pts.reverse(), u, 0.0022); }
    if (t >= 18.9 && t < 19.8) { const c = CABS[0].userData.curve; BEADS.forEach((b, i) => { const f = ((t - 18.9) * 1.6 + i / BEADS.length) % 1; b.visible = true; b.position.copy(c.getPointAt(f)); }); } }
  // Wind (kalt)
  if (t >= 19.8 && t < 38.0 && t < 25.5 + 0.1) airflow(t, PROP_HOME.clone().add(V(0.01, 0, 0)), V(1, 0, 0), { n: 26, rad: 0.032, len: 0.42, speed: 1.4, op: 0.6 });
}
// ---------------------------------------------------------------- STUFE 3
const CROSS_HOME = V(0.075, Y0, 0);
function stage3(t) { CROSS.visible = true;
  // Kreuz baut sich: Platte A fliegt ein (25.5–26.2), Platte B steckt sich quer rein (26.2–26.9); Draht wickelt (26.9–29.4) – Kreuz steht dafür oben, dann vor den Propeller (29.9–30.9)
  const pre = V(0.08, Y0 + 0.17, 0.0); const at = fly(t, 25.5, 26.2, V(0.5, Y0 + 0.4, 0.2), pre, 1.0, 0.04);
  const mv = eIO(seg(t, 29.9, 30.9)); L(CROSS, at.clone().lerp(CROSS_HOME, mv)); CROSS.rotation.set((1 - mv) * (t * 0.8 % (Math.PI * 2)) * 0 + (1 - mv) * 0.3, 0, 0);
  MICA_B.visible = t >= 26.0; MICA_B.position.set(0, 0, lerp(0.12, 0, eOut(seg(t, 26.1, 26.8))));
  const wu = eIO(seg(t, 26.9, 29.5)); grow(COIL, wu);
  if (t >= 26.6 && t < 29.9) { SPOOL.visible = true; CROSS.updateWorldMatrix(true, true); const tip = COILC.getPointAt(Math.max(0.001, wu)); const tw = tip.clone().applyMatrix4(CROSS.matrixWorld); const sp = tw.clone().add(V(0.0, 0.05, 0.05)); const fin = seg(t, 29.4, 29.9), arr = 1 - eOut(seg(t, 26.6, 26.95)); L(SPOOL, sp.add(V(0.2 * arr + 0.3 * fin, 0.15 * arr + 0.2 * fin, 0))); SPOOL.rotation.set(0.6, t * 9, 0.3); }
  // Strom + Glühen (31.6–), Luft wird heiß (33.6–)
  const hot = seg(t, 32.0, 33.3); const glowOn = t < T.s5 ? hot : bimGlow(t);
  wireGlow(nicrWire, glowOn * 0.7 * (0.85 + 0.15 * Math.sin(t * 13)), glowOn > 0.6 ? '#ff3a00' : '#ff1a00');
  if (t >= 31.5 && t < 32.4) { const c = CABS[1].userData.curve; if (c) BEADS.forEach((b, i) => { const f = ((t - 31.5) * 1.8 + i / BEADS.length) % 1; b.visible = true; b.position.copy(c.getPointAt(f)); }); }
  if (t >= 25.5 && t < 37.9) airflow(t, PROP_HOME.clone().add(V(0.01, 0, 0)), V(1, 0, 0), { n: 28, rad: 0.03, len: 0.45, speed: 1.4, op: 0.6, heat: seg(t, 33.4, 34.6) });
  // Haare werden hinten eingesaugt (35.9–38.5), danach weg (38.9–39.4)
  if (t >= 35.9 && t < 39.5) { const su = eIO(seg(t, 35.9, 37.8)); const gone = eIn(seg(t, 38.9, 39.5));
    HAIRS.forEach((h, k) => { const pts = []; const y0 = (k - 2.5) * 0.012, z0 = (k % 3 - 1) * 0.015; for (let i = 0; i <= 14; i++) { const f = i / 14; const reach = su * 1.15 - f * 0.45; const x = -0.32 + 0.33 * cl(reach); const wrap = cl((reach - 0.85) * 3);
        let p = V(x + (1 - cl(reach)) * (-0.05 * f), Y0 + y0 * (1 - cl(reach)) + Math.sin(f * 7 + k + t * 3) * 0.006 * (1 - wrap), z0 * (1 - cl(reach)) + Math.cos(f * 5 + k) * 0.005);
        if (wrap > 0) { const a = wrap * 9 + k; p = V(PROP_HOME.x - 0.006 + wrap * 0.004, Y0 + Math.cos(a) * 0.0045, Math.sin(a) * 0.0045).lerp(p, 1 - wrap); }
        pts.push(p.add(V(-gone * 0.4, gone * 0.3, 0))); } setCable(h, pts, 1, 0.0009); h.visible = gone < 0.99; }); }
}
function bimGlow(t) { // Stufe 5: Draht glüht, Bimetall unterbricht 55.4–57.6
  if (t < 53.3) return 0.75; if (t < 55.4) return lerp(0.75, 1, seg(t, 53.3, 54.4)); if (t < 57.6) return 1 - eOut(seg(t, 55.4, 56.3)) * 0.95; return 0.05 + 0.75 * eOut(seg(t, 57.6, 58.4)); }
// ---------------------------------------------------------------- STUFE 4
function stage4(t) {
  // Rohr schiebt sich von vorne über alles (38.95–40.4)
  TUBE.visible = true; const tu = eIO(seg(t, 38.95, 40.4)); L(TUBE, V(TX + lerp(0.55, 0, tu), Y0, 0));
  RGRID.visible = t >= 41.0; L(RGRID, fly(t, 41.0, 41.7, V(GX - 0.35, Y0 + 0.1, 0.1), V(GX, Y0, 0), 1.0, 0.03)); RGRID.rotation.set(lerp(2, 0, eOut(seg(t, 41.0, 41.7))), 0, 0);
  GRID_SCREWS.forEach((sc, i) => screwIn(sc, 41.75 + i * 0.28, 0.45, sc.userData.home.clone().add(V(0, Y0, 0)), V(-1, 0, 0), 0.008, 4));
  HANDLE.visible = t >= 42.9; const hh = HANDLE.userData.home.clone().add(V(0, Y0, 0)); L(HANDLE, fly(t, 42.9, 43.7, hh.clone().add(V(0.05, -0.35, 0.05)), hh, 1.1, 0.0));
  HANDLE_SCREWS.forEach((sc, i) => screwIn(sc, 43.7 + i * 0.25, 0.4, sc.userData.home.clone().add(V(0, Y0, 0)), V(0, 1, 0), 0.008, 4));
  SWITCH.visible = t >= 44.15; const swH = W2(HANDLE, 0.016, -0.03, 0); L(SWITCH, swH.clone().add(V(lerp(0.1, 0, eOut(seg(t, 44.15, 44.7))), 0, 0))); SWITCH.rotation.set(0, Math.PI / 2, -0.18);
  SWITCH.getObjectByName('knob').position.y = t >= 44.95 ? -0.004 : 0.004;
  // Handtuch fällt davor (45.6–46.5), Hitze staut sich (47.0–49.9), fliegt weg (49.9–50.4)
  if (t >= 45.5 && t < 50.6) { TOWEL.visible = true; const drop = lerp(0.5, 0, eOut(seg(t, 45.5, 46.5))) + eIn(seg(t, 49.9, 50.5)) * 0.6; drapeTowel(drop, t * 2); TOWEL.position.set(0, 0, 0); smokeAt(0, 10, t, V(TX + TL / 2 + 0.02, Y0 + 0.12, 0), 47.6, 49.9, 0.03, 0.2, '#6a6a70', 0.32); }
  const stau = seg(t, 46.9, 49.4) * (1 - eOut(seg(t, 50.0, 51.2))); tubeM.emissive.set('#ffffff'); tubeM.emissiveIntensity = stau * 1.6 * (0.9 + 0.1 * Math.sin(t * 9));
  if (t >= 46.6 && t < 50.0) { const w = 1 - seg(t, 46.6, 47.3) * 0.85; airflow(t, PROP_HOME.clone().add(V(0.01, 0, 0)), V(1, 0, 0), { n: 20, rad: 0.03, len: 0.2 * w + 0.05, speed: 1.0, op: 0.5, heat: 1 }); }
  else if (t >= 40.6 && t < 50.0 || t >= 50.0) { if (!(t >= 55.4 && t < 57.7)) airflow(t, V(TX + TL / 2 - 0.02, Y0, 0).applyMatrix4(ROOT.matrixWorld), V(1, 0, 0).applyQuaternion(ROOT.quaternion), { n: 26, rad: 0.032, len: 0.45, speed: 1.4, op: 0.6, heat: t < 55.4 || t > 58.0 ? 1 : 0 }); }
}
// ---------------------------------------------------------------- STUFE 5 (Röntgen: Rohr halb durchsichtig)
function stage5(t) {
  const xr = seg(t, 50.0, 50.6) * (1 - seg(t, 58.3, 58.9)); tubeM.opacity = 1 - 0.78 * xr; tubeM.depthWrite = xr < 0.05;
  BIMET.visible = true; CONTACT.visible = true; const home = V(BX, Y0 + BY, 0); L(BIMET, fly(t, 50.15, 50.95, home.clone().add(V(-0.25, 0.25, 0.1)), home, 1.0, 0.02)); BIMET.rotation.set(0, 0, 0);
  L(CONTACT, V(BX + BL + 0.0015, Y0 + BY - 0.0045, 0)); CONTACT.visible = t >= 50.6;
  screwIn(BIMET_SCREW, 51.0, 0.5, home.clone().add(V(-0.004, 0.004, 0)), V(0, 1, 0), 0.008, 4);
  const hotK = t < 54.4 ? 0 : t < 56.6 ? eIO(seg(t, 54.4, 55.4)) : 1 - eIO(seg(t, 56.6, 57.6)); bendBimet(hotK);
  const heat = t < 53.4 ? 0 : t < 55.4 ? seg(t, 53.4, 54.4) : 1 - seg(t, 55.6, 57.0); biCu.emissive.set('#ff3a10'); biCu.emissiveIntensity = heat * 0.8; biSt.emissive.set('#ff3a10'); biSt.emissiveIntensity = heat * 0.8;
  const tip = W2(BI_SEGS[BSEG - 1], BL / BSEG, -0.0016, 0); sparkBurst(t, 55.42, tip, 8, 0.12, 0.35); sparkBurst(t, 57.6, tip, 8, 0.12, 0.35);
}

// ---------------------------------------------------------------- Payoff-Drehung (Düse zeigt auf den Spiegel) + Heldenshot
function payRot(t) { const a = eIO(seg(t, 58.7, 59.6)) * (1 - eIO(seg(t, 63.0, 63.9))); return a * Math.PI / 2 + (t >= T.hero ? (t - T.hero) * 0.32 : 0) - (t >= T.hero ? 0 : 0); }

// ================================================================ GLOW (genanntes Teil leuchtet)
const GLOWS = [[STICK, 3.4, 4.4], [PROP, 13.3, 14.2], [MOTOR, 14.7, 15.8], [CROSS, 28.6, 29.7], [TUBE, 39.4, 40.4], [RGRID, 41.9, 42.8], [HANDLE, 43.7, 44.6], [SWITCH, 44.2, 45.0], [BIMET, 50.7, 52.3]];
function glowAt(t) { const acc = new Map(); GLOWS.forEach(([g, a, b]) => { const k = Math.sin(seg(t, a, b) * Math.PI); acc.set(g, Math.max(acc.get(g) || 0, k)); }); acc.forEach((k, g) => setGlow(g, k)); }

// ================================================================ KAMERA (eine durchgehende Fahrt)
const K = (t, p, tg, f) => { const k = (t < 11.5 || t > 58.6) ? 1.0 : f <= 33 ? 1.15 : 1.45; return { t, p: p.map((v, i) => tg[i] + (v - tg[i]) * k), tg, f }; };
const KEYS = [
  // Stufe 1: Pappe faltet sich (nah, seitlich), Stab + Band, Wedeln (Orbit), müde, weg
  K(0.0, [0.12, Y0 + 0.17, 0.36], [0.0, Y0 + 0.03, 0], 44), K(1.4, [-0.12, Y0 + 0.14, 0.32], [0.0, Y0 + 0.03, 0], 42), K(2.8, [0.06, Y0 + 0.05, 0.34], [0.0, Y0 + 0.01, 0], 46),
  K(3.9, [0.10, Y0 - 0.06, 0.18], [0.0, Y0 - 0.06, 0], 38), K(5.0, [0.30, Y0 + 0.10, 0.42], [0.0, Y0 + 0.0, 0], 46), K(6.6, [-0.16, Y0 + 0.14, 0.52], [0.02, Y0 + 0.02, 0.05], 46),
  K(8.0, [0.22, Y0 + 0.06, 0.40], [0.0, Y0 + 0.02, 0], 44), K(9.6, [0.10, Y0 + 0.02, 0.30], [0.0, Y0, 0], 42), K(10.8, [0.0, Y0 + 0.10, 0.42], [-0.02, Y0 - 0.02, 0], 44),
  // Stufe 2: Motor fliegt ein, Propeller drauf (Makro), Kabel, Stecker, läuft
  K(12.2, [0.18, Y0 + 0.16, 0.48], [-0.05, Y0, 0], 46), K(13.3, [0.26, Y0 + 0.06, 0.30], [0.0, Y0, 0], 42), K(14.5, [0.17, Y0 + 0.06, 0.2], [0.0, Y0, 0], 38), K(15.5, [0.08, Y0 + 0.11, 0.25], [-0.01, Y0, 0], 40),
  K(16.4, [-0.02, Y0 + 0.04, 0.30], [-0.09, Y0 - 0.05, 0], 46), K(17.6, [-0.12, Y0 + 0.02, 0.36], [-0.22, 0.07, -0.04], 46), K(18.7, [-0.18, 0.13, 0.22], [-0.33, 0.06, -0.10], 40),
  K(19.6, [0.12, Y0 + 0.10, 0.36], [0.0, Y0, 0], 44), K(21.2, [0.30, Y0 + 0.04, 0.22], [0.08, Y0, 0], 44), K(23.0, [0.46, Y0 + 0.10, 0.10], [0.05, Y0, 0], 42), K(24.6, [0.24, Y0 + 0.18, 0.34], [0.03, Y0, 0], 44),
  // Stufe 3: Kreuz oben bauen, Draht wickelt, rein, glüht, heiß, Haare von hinten
  K(25.8, [0.30, Y0 + 0.30, 0.34], [0.08, Y0 + 0.16, 0], 44), K(27.2, [0.2, Y0 + 0.26, 0.24], [0.08, Y0 + 0.17, 0], 38), K(28.6, [-0.04, Y0 + 0.27, 0.24], [0.08, Y0 + 0.17, 0], 38), K(29.6, [0.20, Y0 + 0.28, 0.22], [0.08, Y0 + 0.14, 0], 40),
  K(30.9, [0.26, Y0 + 0.12, 0.30], [0.06, Y0, 0], 42), K(32.4, [0.18, Y0 + 0.05, 0.16], [0.10, Y0, 0], 36), K(34.0, [0.42, Y0 + 0.06, 0.20], [0.16, Y0, 0], 42), K(35.4, [0.20, Y0 + 0.14, 0.40], [0.04, Y0, 0], 46),
  K(36.6, [-0.34, Y0 + 0.10, 0.30], [-0.08, Y0, 0], 44), K(37.9, [-0.16, Y0 + 0.05, 0.14], [-0.03, Y0, 0], 38), K(38.6, [-0.20, Y0 + 0.10, 0.26], [-0.02, Y0, 0], 42),
  // Stufe 4: Rohr drüber (Seitenfahrt), Gitter hinten (Makro), Griff von unten, Schalter, Handtuch, Hitzestau
  K(39.6, [0.20, Y0 + 0.12, 0.42], [0.05, Y0, 0], 46), K(40.8, [-0.22, Y0 + 0.06, 0.32], [-0.04, Y0, 0], 44), K(41.9, [-0.24, Y0 + 0.03, 0.10], [-0.08, Y0, 0], 38), K(42.8, [-0.16, Y0 - 0.06, 0.32], [-0.02, Y0 - 0.06, 0], 44),
  K(43.9, [0.10, Y0 - 0.12, 0.24], [-0.01, Y0 - 0.07, 0], 40), K(44.8, [0.16, Y0 - 0.03, 0.14], [0.0, Y0 - 0.06, 0], 36), K(45.8, [0.42, Y0 + 0.12, 0.40], [0.08, Y0, 0], 46),
  K(47.4, [0.38, Y0 + 0.04, 0.24], [0.10, Y0, 0], 42), K(48.8, [0.18, Y0 + 0.10, 0.30], [0.06, Y0 + 0.01, 0], 42), K(50.0, [0.10, Y0 + 0.16, 0.36], [0.0, Y0, 0], 44),
  // Stufe 5: Röntgen, Bimetall-Makro, biegt, Kontakt auf, zu
  K(51.0, [0.0, Y0 + 0.14, 0.26], [0.05, Y0 + 0.03, 0], 40), K(52.2, [0.06, Y0 + 0.07, 0.12], [0.056, Y0 + 0.032, 0], 32), K(53.8, [0.02, Y0 + 0.05, 0.11], [0.06, Y0 + 0.03, 0], 32),
  K(55.4, [0.08, Y0 + 0.045, 0.10], [0.066, Y0 + 0.03, 0], 30), K(57.0, [0.04, Y0 + 0.06, 0.11], [0.064, Y0 + 0.03, 0], 31), K(58.3, [0.14, Y0 + 0.10, 0.30], [0.02, Y0 + 0.01, 0], 42),
  // Payoff: Bad – über die Schulter auf den Spiegel
  K(59.4, [0.42, Y0 + 0.22, 0.42], [0.0, Y0 + 0.02, -0.25], 52), K(61.0, [0.40, Y0 + 0.18, 0.30], [0.0, Y0 + 0.03, -0.3], 52), K(62.6, [0.30, Y0 + 0.22, 0.40], [-0.02, Y0 + 0.03, -0.28], 54),
  // Held
  K(63.6, [0.32, Y0 + 0.08, 0.44], [0.0, Y0 - 0.04, 0], 42), K(65.6, [0.22, Y0 + 0.04, 0.46], [0.0, Y0 - 0.04, 0], 40), K(67.6, [0.12, Y0 + 0.02, 0.42], [0.0, Y0 - 0.04, 0], 40),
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
function camRaw(t) { const c = CAM_ALL(t);
  const pos = c.pos.clone(); pos.x += Math.sin(t * 0.9) * 0.002; pos.y += Math.sin(t * 1.3 + 1) * 0.0015; if (t >= T.pay && t < T.hero) pos.y += Math.sin(t * 3.0) * 0.002; if (pos.y < 0.02) pos.y = 0.02;
  return { pos, tg: c.tg, fov: c.fov }; }
const GW = []; for (let k = -6; k <= 6; k++) GW.push([k * 0.06, Math.exp(-0.5 * Math.pow(k * 0.06 / 0.16, 2))]);
function camAt(t) { const P = V(0, 0, 0), Tg = V(0, 0, 0); let f = 0, ws = 0; const lo = 0, hi = window.DURATION;
  for (const [dt, w] of GW) { const tt = Math.min(hi, Math.max(lo, t + dt)); const c = camRaw(tt); P.addScaledVector(c.pos, w); Tg.addScaledVector(c.tg, w); f += c.fov * w; ws += w; }
  return { pos: P.multiplyScalar(1 / ws).toArray(), t: Tg.multiplyScalar(1 / ws).toArray(), fov: f / ws }; }

const proj = (p, w, h) => { const q = p.clone().project(camera); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; };
const txt = (g, s, x, y, size, col = '#fff', align = 'center') => { g.save(); g.font = `900 ${size}px "DejaVu Sans", sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineWidth = size * 0.16; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(s, x, y); g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10; g.fillText(s, x, y); g.restore(); };
function arrow(g, x0, y0, x1, y1, col, wd = 14) { const a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * wd * 1.6, y1 - Math.sin(a) * wd * 1.6); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - 0.5) * wd * 3, y1 - Math.sin(a - 0.5) * wd * 3); g.lineTo(x1 - Math.cos(a + 0.5) * wd * 3, y1 - Math.sin(a + 0.5) * wd * 3); g.fill(); g.restore(); }
function pill(g, x, y, s, a, col = '#ffd21a', size = 54) { g.save(); g.globalAlpha = a; g.font = `900 ${size}px "DejaVu Sans", sans-serif`; const w = g.measureText(s).width + 60; g.fillStyle = 'rgba(6,30,48,0.72)'; g.beginPath(); g.roundRect(x - w / 2, y - size * 0.85, w, size * 1.7, 24); g.fill(); g.restore(); g.save(); g.globalAlpha = a; txt(g, s, x, y + 2, size, col); g.restore(); }
function clockOv(g, x, y, r, ang, a, label) { g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(6,30,48,0.72)'; g.beginPath(); g.arc(x, y, r + 14, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ang / 12) * r * 0.5, y - Math.cos(ang / 12) * r * 0.5); g.stroke(); g.strokeStyle = '#ffd21a'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ang) * r * 0.8, y - Math.cos(ang) * r * 0.8); g.stroke(); g.restore(); g.save(); g.globalAlpha = a; txt(g, label, x, y + r + 60, 48, '#ffd21a'); g.restore(); }
function heatArrows(g, P, a, t, n = 3, len = 120, col = '#ff8a2a', dir = -1) { g.save(); g.globalAlpha = a; for (let i = 0; i < n; i++) { const k = (t * 1.6 + i / n) % 1; const x = P[0] + (i - (n - 1) / 2) * 70; const y0 = P[1] - dir * 10 + dir * k * 30; arrow(g, x, y0, x, y0 + dir * (len - 30 * Math.sin(k * Math.PI)), col, 11); } g.restore(); }

// ================================================================ OVERLAYS
const STAGES = [[0, 1, 'PAPPFÄCHER', ''], [T.s2, 2, 'MOTOR + PROPELLER', '1882'], [T.s3, 3, 'HEIZDRAHT', '1920'], [T.s4, 4, 'GEHÄUSE + GRIFF', ''], [T.s5, 5, 'ÜBERHITZUNGSSCHUTZ', '']];
function snow(g, x, y, r, a) { g.save(); g.globalAlpha = a; g.strokeStyle = '#bfe9ff'; g.lineWidth = 9; g.lineCap = 'round'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 8; for (let i = 0; i < 3; i++) { const an = i * Math.PI / 3; g.beginPath(); g.moveTo(x - Math.cos(an) * r, y - Math.sin(an) * r); g.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); g.stroke(); } g.restore(); }
function bang(g, s, t, t0, t1, col, rot = -0.1, y = 1350) { if (t < t0 || t >= t1) return; const k = eBk(seg(t, t0, t0 + 0.16), 2); g.save(); g.translate(1080 / 2, y); g.rotate(rot); g.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k); g.globalAlpha = Math.min(1, k * 1.5) * (1 - seg(t, t1 - 0.25, t1)); txt(g, s, 0, 0, 120, col); g.restore(); }
const fade = (t, a, b, f = 0.25) => seg(t, a, a + f) * (1 - seg(t, b - f, b));
function overlay(t) {
  return (g, w, h) => {
    const bath = t > T.pay + 0.4 && t < T.hero - 0.2;
    const vg = g.createRadialGradient(w / 2, h * 0.47, h * 0.28, w / 2, h * 0.5, h * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, bath ? 'rgba(0,0,0,0.16)' : 'rgba(0,0,0,0.32)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    if (t < T.pay - 0.3) { let s = STAGES[0]; for (const S2 of STAGES) if (t >= S2[0]) s = S2; const pop = 1 + 0.35 * Math.max(0, 1 - (t - s[0]) / 0.35);
      g.save(); g.translate(64, 250); g.scale(pop, pop); g.font = '900 60px "DejaVu Sans", sans-serif'; g.textBaseline = 'middle'; const tx = 'STUFE ' + s[1], tw = g.measureText(tx).width; g.font = '800 32px "DejaVu Sans", sans-serif'; const sw = g.measureText(s[2] + (s[3] ? '  ·  ' + s[3] : '')).width;
      g.fillStyle = 'rgba(6,30,48,0.55)'; g.beginPath(); g.roundRect(-18, -44, Math.max(tw, sw) + 36, 134, 18); g.fill();
      g.font = '900 60px "DejaVu Sans", sans-serif'; g.fillStyle = '#ffd21a'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 12; g.fillText(tx, 0, 2); g.font = '800 32px "DejaVu Sans", sans-serif'; g.fillStyle = '#fff'; g.fillText(s[2], 0, 60); if (s[3]) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillText('  ·  ' + s[3], g.measureText(s[2]).width, 60); } g.restore();
      if (t >= T.s2) { g.save(); g.font = '700 26px "DejaVu Sans", sans-serif'; g.fillStyle = 'rgba(255,255,255,0.8)'; g.shadowColor = 'rgba(0,0,0,0.8)'; g.shadowBlur = 8; g.fillText('Bitte nicht nachbauen.', 48, 410); g.restore(); } }
    // Stufe 1
    { const a = fade(t, 7.75, 9.0); if (a > 0) { pill(g, w / 2, 1450, 'KALT', a, '#bfe9ff', 64); snow(g, w / 2 - 150, 1452, 34, a); snow(g, w / 2 + 150, 1452, 34, a); } }
    { const a = fade(t, 9.15, 10.95); if (a > 0) clockOv(g, w - 190, 300, 80, (t - 9.15) * 6, a, '1 MIN'); }
    bang(g, 'ARM TOT.', t, 10.0, 11.0, '#ffd21a', -0.08);
    // Stufe 2
    { const a = fade(t, 14.7, 15.9); if (a > 0) pill(g, w / 2, 520, 'ELEKTROMOTOR', a, '#ffd21a', 58); }
    { const a = fade(t, 18.9, 20.2); if (a > 0) pill(g, w / 2, 520, 'STROM', a, '#ffe066', 62); }
    { const a = fade(t, 24.4, 25.5); if (a > 0) { pill(g, w / 2, 1450, 'EISKALT', a, '#bfe9ff', 64); snow(g, w / 2 - 195, 1452, 34, a); snow(g, w / 2 + 195, 1452, 34, a); } }
    // Stufe 3
    { const a = fade(t, 26.6, 27.6); if (a > 0) pill(g, w / 2, 520, 'NICKEL-CHROM', a, '#ffd21a', 58); }
    { const a = fade(t, 29.2, 30.4); if (a > 0) pill(g, w / 2, 520, 'GLIMMER', a, '#ffd21a', 62); }
    { const a = fade(t, 33.7, 35.9); if (a > 0) { pill(g, w / 2, 1450, 'HEISS', a, '#ff8a2a', 64); } }
    bang(g, 'ZIEP!', t, 37.7, 38.7, '#ff5a3c', 0.1);
    // Stufe 4
    { const a = fade(t, 41.95, 42.9); if (a > 0) pill(g, w / 2, 520, 'GITTER', a, '#ffd21a', 62); }
    { const a = fade(t, 44.25, 45.2); if (a > 0) pill(g, w / 2, 520, 'SCHALTER', a, '#ffd21a', 62); }
    if (t >= 47.0 && t < 50.1) { const a = fade(t, 47.0, 50.1); g.save(); g.globalAlpha = 0.1 * a * (0.8 + 0.2 * Math.sin(t * 10)); g.fillStyle = '#ff3a1a'; g.fillRect(0, 0, w, h); g.restore(); pill(g, w / 2, 1450, 'HITZESTAU!', a, '#ff6a3c', 64); }
    // Stufe 5
    { const a = fade(t, 51.5, 52.8); if (a > 0) pill(g, w / 2, 520, 'BIMETALL', a, '#ffd21a', 62); }
    { const a = fade(t, 53.4, 55.4); if (a > 0) heatArrows(g, proj(V(0.058, Y0 + 0.0, 0), w, h), a, t, 2, 110, '#ff8a2a', -1); }
    { const a = fade(t, 55.45, 57.0); if (a > 0) pill(g, w / 2, 1450, 'STROM AUS', a, '#ffffff', 60); }
    { const a = fade(t, 57.6, 58.6); if (a > 0) pill(g, w / 2, 1450, 'WIEDER AN', a, '#ffe066', 60); }
  };
}

// ================================================================ PRO FRAME
// Welt: 0 = Cyan-Studio, 1 = Bad. Übergang = Überblendung zweier Renders mit identischer Kamera
const BBG = new THREE.Color('#dfe6e8');
function setWorld(k) { const b = k > 0.5; BATH.visible = b; scene.background = b ? BBG : BG; ground.visible = !b; [SOCKET, PLUG, ...CABS].forEach(o => { if (b) o.visible = false; });
  key.intensity = b ? 6 : 22; rim.intensity = b ? 4 : 22; fill.intensity = b ? 0.2 : 0.4; hemi.intensity = b ? 0 : 0.45;
  sunB.intensity = b ? 1.6 : 0; bHemi.intensity = b ? 0.9 : 0; scene.environmentIntensity = b ? 0.5 : 0.32; bokeh.uniforms.aperture.value = b ? 0.0012 : 0.0035; }
const worldMix = t => t < 58.75 ? 0 : t < 59.6 ? sm(seg(t, 58.75, 59.6)) : t < 63.0 ? 1 : 1 - sm(seg(t, 63.0, 63.85));
window.frameCfg = t => {
  const cam = camAt(t); const tg = V(...cam.t); camera.position.fromArray(cam.pos);
  apply(t);
  glowAt(t);
  key.position.copy(tg).add(V(-0.9, 1.3, 1.2)); key.target.position.copy(tg); rim.position.copy(tg).add(V(1.1, 0.8, -1.1)); rim.target.position.copy(tg); fill.position.copy(tg).add(V(1, 0.8, 1.5)); fill.target.position.copy(tg);
  if (t > 58.6 && t < 64) { setFog(0.36 * eOut(seg(t, 59.7, 62.2)));
    STEAM.forEach((s, i) => { const ph = ((t - 58) * 0.25 + i / STEAM.length) % 1; s.position.set(-0.3 + (i / STEAM.length) * 0.6, 0.1 + ph * 0.5, -0.38); s.scale.setScalar(0.12 * (0.6 + ph)); s.material.opacity = 0.18 * Math.sin(ph * Math.PI) * (1 - seg(t, 59.8, 61.5)); });
    if (t > 59.4 && t < 63.1) airflow(t, V(TX + TL / 2, Y0, 0).applyMatrix4(ROOT.matrixWorld), V(1, 0, 0).applyQuaternion(ROOT.quaternion), { n: 26, rad: 0.032, len: 0.42, speed: 1.4, op: 0.5, heat: 1 }); }
  bokeh.uniforms.focus.value = V(...cam.pos).distanceTo(tg);
  const m = worldMix(t); setWorld(m);
  return { pos: cam.pos, t: cam.t, fov: cam.fov, overlay: overlay(t), mix: m };
};
{ const W = 1080, H = 1920; const oA = document.createElement('canvas'); oA.width = W; oA.height = H; const gA = oA.getContext('2d'); const oB = document.createElement('canvas'); oB.width = W; oB.height = H; const gB = oB.getContext('2d');
  const draw = (k, ctx) => { setWorld(k); scene.updateMatrixWorld(true); composer.render(); ctx.filter = window.GRADE || 'none'; ctx.globalAlpha = 1; ctx.drawImage(renderer.domElement, 0, 0); ctx.filter = 'none'; };
  window.renderAt = (cfg) => { camera.fov = cfg.fov || 50; camera.updateProjectionMatrix(); camera.position.fromArray(cfg.pos); camera.up.set(0, 1, 0); camera.lookAt(new THREE.Vector3(...cfg.t));
    const m = cfg.mix || 0;
    if (m <= 0.002) draw(0, gA); else if (m >= 0.998) draw(1, gA);
    else { draw(0, gA); draw(1, gB); gA.globalAlpha = m; gA.drawImage(oB, 0, 0); gA.globalAlpha = 1; setWorld(m); }
    if (cfg.overlay) cfg.overlay(gA, W, H);
    return oA.toDataURL('image/jpeg', 0.92); }; }
window.CAMDBG = camAt;
window.VIDEO_READY = true;
