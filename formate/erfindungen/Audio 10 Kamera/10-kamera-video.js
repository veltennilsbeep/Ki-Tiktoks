// Erfindungen bauen #10 – Die Kamera (nacherfunden). Zack-Stil, EINE durchgehende Kamerafahrt ohne Schnitt.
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

// ======================================================================= #10 KAMERA – Zeiten (Wortzeiten aus Scribe)
const T = { s2: 12.85, s3: 23.5, s4: 36.0, s5: 50.6, pay: 59.6, hero: 64.2 };
window.DURATION = 67.1; // letztes Wort endet 66.88 (Nils, 05.12.: Video endet mit dem letzten Wort)
const Y0 = 0.16, BL = 0.28, BH = 0.12, BD = 0.17, FX = BL / 2, BX = -BL / 2;
const CX = 0.34; // Kerze
// ---------------------------------------------------------------- Materialien
const xrMats = [];
function xr(m) { m.transparent = true; m.opacity = 1; xrMats.push(m); return m; }
const cardM = xr(procMat({ base: '#9c6a40', spots: 6000, spotSize: 1.2, light: 'rgba(255,230,190,0.06)', dark: 'rgba(70,40,15,0.08)', strength: 1.4, rough: 0.9, seed: 201,
  extra: (g, w, h, hg) => { for (let y = 0; y < h; y += 7) { hg.fillStyle = 'rgba(255,255,255,0.12)'; hg.fillRect(0, y, w, 3); } } }));
const cardSide = xr(procMat({ base: '#9c6a40', spots: 6000, spotSize: 1.2, light: 'rgba(255,230,190,0.06)', dark: 'rgba(70,40,15,0.08)', strength: 1.4, rough: 0.9, seed: 203,
  extra: (g, w, h) => { g.fillStyle = 'rgba(40,25,10,0.55)'; g.font = 'bold 70px sans-serif'; g.fillText('GR. 42', w * 0.56, h * 0.62); g.fillStyle = 'rgba(40,25,10,0.35)'; g.fillRect(w * 0.06, h * 0.72, w * 0.4, 10); g.fillRect(w * 0.06, h * 0.78, w * 0.3, 10);
    g.strokeStyle = 'rgba(40,25,10,0.4)'; g.lineWidth = 6; g.strokeRect(w * 0.06, h * 0.2, w * 0.3, h * 0.38); g.font = 'bold 40px sans-serif'; g.fillText('↑', w * 0.18, h * 0.45); } }));
const lidM = xr(procMat({ base: '#e0662a', spots: 7000, spotSize: 1, light: 'rgba(255,255,255,0.05)', dark: 'rgba(0,0,0,0.06)', strength: 0.8, rough: 0.6, clear: 0.3, seed: 207,
  extra: (g, w, h) => { g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(0, h * 0.42, w, h * 0.1); g.fillRect(0, h * 0.56, w, h * 0.03); } }));
const paperM = new THREE.MeshStandardMaterial({ map: ctex(canv(256, 256, (g, w, h) => { g.fillStyle = '#efe6cf'; g.fillRect(0, 0, w, h); for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(${rnd() > 0.5 ? 255 : 150},${rnd() > 0.5 ? 240 : 130},200,0.06)`; g.fillRect(rnd() * w, rnd() * h, 3, 1); } })), roughness: 0.85, transparent: true, opacity: 0.96, color: '#8f8574', emissive: '#ffffff', emissiveIntensity: 0 });
const tapeM = phys({ color: '#e9e2c2', roughness: 0.5, clearcoat: 0.3, transparent: true, opacity: 0.85 });
const waxM = procMat({ base: '#f4ede0', spots: 3000, spotSize: 1.4, strength: 0.6, rough: 0.55, seed: 211, clear: 0.2 }); waxM.emissive = new THREE.Color('#ff9a40'); waxM.emissiveIntensity = 0;
const glassM = phys({ color: '#dff3ff', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.28, clearcoat: 1, side: THREE.FrontSide, depthWrite: false });
const asphaltM = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.4 });
const pewter = phys({ color: '#9aa0a4', metalness: 1, roughness: 0.38, map: brushed });
const oilM = phys({ color: '#c98a2a', roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false });
const trayM = phys({ color: '#1f2c33', roughness: 0.15, clearcoat: 1, metalness: 0.2 });
const yellowPl = procMat({ base: '#f2c218', spots: 3000, spotSize: 1, strength: 0.4, rough: 0.35, clear: 0.6, seed: 221, extra: (g, w, h) => { g.fillStyle = '#1b1b1b'; g.fillRect(0, h * 0.62, w, h * 0.16); g.fillStyle = '#d4202a'; g.font = 'bold 60px sans-serif'; g.fillText('FILM 100', w * 0.08, h * 0.45); } });
const redPl = procMat({ base: '#d42a22', spots: 4000, spotSize: 0.8, strength: 0.5, rough: 0.35, clear: 0.7, seed: 223 });
const pcbM = procMat({ base: '#1e6b3a', spots: 3000, spotSize: 0.8, strength: 0.6, rough: 0.45, clear: 0.6, seed: 227, extra: (g, w, h) => { g.strokeStyle = 'rgba(210,180,80,0.7)'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w * 0.3, y); g.lineTo(w * 0.35, y + 20); g.stroke(); } } });
const filmCv = canv(512, 128, (g, w, h) => { g.fillStyle = '#4a2a14'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { g.fillStyle = '#120a05'; g.fillRect(x + 4, 6, 8, 10); g.fillRect(x + 4, h - 16, 8, 10); } for (let x = 0; x < w; x += 128) { g.fillStyle = 'rgba(20,10,4,0.9)'; g.fillRect(x, 22, 4, h - 44); } });
const filmT = ctex(filmCv, [2, 1]); const filmM = phys({ map: filmT, roughness: 0.25, metalness: 0.3, clearcoat: 1, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0, iridescence: 0, iridescenceIOR: 1.6 });

// ---------------------------------------------------------------- Bild-Inhalte (Flamme)
function drawFlame(g, cx, cy, fh, a = 1) { // cy = Fuß der Flamme, Spitze nach oben (Canvas: y nach unten)
  g.save(); g.globalAlpha = a; g.translate(cx, cy); const gl = g.createRadialGradient(0, -fh * 0.4, 1, 0, -fh * 0.4, fh * 1.3); gl.addColorStop(0, 'rgba(255,190,90,0.55)'); gl.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = gl; g.fillRect(-fh * 1.4, -fh * 1.8, fh * 2.8, fh * 2.8);
  const w = fh * 0.32; g.beginPath(); g.moveTo(0, -fh); g.bezierCurveTo(w * 0.6, -fh * 0.55, w * 1.2, -fh * 0.2, 0, 0); g.bezierCurveTo(-w * 1.2, -fh * 0.2, -w * 0.6, -fh * 0.55, 0, -fh); const fg = g.createLinearGradient(0, 0, 0, -fh); fg.addColorStop(0, '#fff6c8'); fg.addColorStop(0.5, '#ffc24a'); fg.addColorStop(1, '#ff6a10'); g.fillStyle = fg; g.fill();
  g.beginPath(); g.ellipse(0, -fh * 0.12, w * 0.3, fh * 0.14, 0, 0, 7); g.fillStyle = 'rgba(120,160,255,0.7)'; g.fill(); g.restore(); }
function drawCandleScene(g, w, h, inv, bright = 1) { // Kerze + Flamme, Flamme in der Bildmitte
  g.save(); if (inv) { g.translate(0, h); g.scale(1, -1); } const fh = h * 0.36, fy = h / 2 + fh / 2;
  const cw = w * 0.17; const wg = g.createLinearGradient(w / 2 - cw / 2, 0, w / 2 + cw / 2, 0); wg.addColorStop(0, `rgba(120,95,70,${bright})`); wg.addColorStop(0.5, `rgba(235,215,185,${bright})`); wg.addColorStop(1, `rgba(110,85,60,${bright})`); g.fillStyle = wg; g.fillRect(w / 2 - cw / 2, fy + 2, cw, h); g.fillStyle = `rgba(20,15,10,${bright})`; g.fillRect(w / 2 - 1.5, fy - 4, 3, 7);
  drawFlame(g, w / 2, fy, fh, bright); g.restore(); }
function dynTex(w, h) { const c = canv(w, h, () => {}); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t, key: '' }; }
const PROJ = dynTex(256, 180); paperM.emissiveMap = PROJ.t;
function setProj(bright, blur) { const key = bright.toFixed(2) + '|' + blur.toFixed(1); if (key === PROJ.key) return; PROJ.key = key; const { g, c } = PROJ; g.filter = 'none'; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); if (bright > 0.005) { g.filter = blur > 0.2 ? `blur(${blur}px)` : 'none'; drawCandleScene(g, c.width, c.height, true, 1); g.filter = 'none'; } PROJ.t.needsUpdate = true; }

// ---------------------------------------------------------------- SCHUHKARTON
const BOX = grp(); const SB = BOX;
mk(new THREE.BoxGeometry(BL, 0.004, BD), cardM, SB, 0, -BH / 2 + 0.002, 0);
mk(new THREE.BoxGeometry(BL, BH, 0.004), cardSide, SB, 0, 0, BD / 2 - 0.002); mk(new THREE.BoxGeometry(BL, BH, 0.004), cardSide, SB, 0, 0, -BD / 2 + 0.002);
mk(new THREE.BoxGeometry(0.004, BH, BD), cardM, SB, FX - 0.002, 0, 0);
{ const L = grp(SB, 0, BH / 2 + 0.003, 0); mk(new THREE.BoxGeometry(BL + 0.008, 0.005, BD + 0.008), lidM, L); for (const s of [-1, 1]) { mk(new THREE.BoxGeometry(BL + 0.008, 0.028, 0.003), lidM, L, 0, -0.012, s * (BD / 2 + 0.0055)); mk(new THREE.BoxGeometry(0.003, 0.028, BD + 0.008), lidM, L, s * (BL / 2 + 0.0055), -0.012, 0); } }
const HOLE = mk(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#050505', polygonOffset: true, polygonOffsetFactor: -2 }), SB, FX + 0.0005, 0, 0); HOLE.rotation.y = Math.PI / 2; HOLE.castShadow = false;
const HOLE_EDGE = mk(new THREE.TorusGeometry(1, 0.08, 6, 40), cardM, SB, FX + 0.0006, 0, 0); HOLE_EDGE.rotation.y = Math.PI / 2; HOLE_EDGE.castShadow = false;
// Backpapier (hinten) + 2 Klebestreifen
const PAPER = mk(new THREE.PlaneGeometry(BD + 0.006, BH + 0.006), paperM, scene); PAPER.rotation.y = -Math.PI / 2; PAPER.castShadow = false;
const TAPES = [1, -1].map(s => { const o = mk(new THREE.BoxGeometry(1, 0.014, 0.0008), tapeM, scene); o.castShadow = false; return o; });
// Nadel
const NEEDLE = grp(); { const r = rod(steel, 0.0009, NEEDLE); setRod(r, V(0, 0, 0), V(0.09, 0, 0)); const tip = mk(new THREE.ConeGeometry(0.0009, 0.012, 10), steel, NEEDLE, -0.006, 0, 0); tip.rotation.z = Math.PI / 2; const eye = mk(new THREE.TorusGeometry(0.0018, 0.0005, 6, 14), steel, NEEDLE, 0.092, 0, 0); eye.scale.set(1.6, 1, 1); const b = mk(new THREE.SphereGeometry(0.004, 14, 10), redPl, NEEDLE, 0.085, 0, 0); }
// Cutter
const CUTTER = grp(); { mk(RB(0.012, 0.085, 0.008, 0.003), procMat({ base: '#f0c419', spots: 2000, spotSize: 1, strength: 0.6, rough: 0.4, clear: 0.6, seed: 231 }), CUTTER, 0, 0.05, 0); mk(RB(0.013, 0.02, 0.009, 0.002), blackM, CUTTER, 0, 0.012, 0); const bl = mk(new THREE.BoxGeometry(0.008, 0.016, 0.0008), chrome, CUTTER, 0.001, -0.004, 0); bl.rotation.z = 0.35; }
const PLUG_OUT = mk(new THREE.CylinderGeometry(0.018, 0.018, 0.004, 36), cardM, scene); // ausgeschnittene Scheibe
// Kerze
const CANDLE = grp(); const SAUCER = mk(new THREE.CylinderGeometry(0.034, 0.03, 0.006, 32), brass, CANDLE, 0, 0.003, 0);
const WAX = mk(new THREE.CylinderGeometry(0.015, 0.0155, 1, 28), waxM, CANDLE, 0, 0.5, 0); // skaliert in y
const WICK = mk(new THREE.CylinderGeometry(0.0008, 0.0008, 0.008, 6), blackM, CANDLE);
const flameGeo = new THREE.LatheGeometry(Array.from({ length: 14 }, (_, i) => { const u = i / 13; return new THREE.Vector2(Math.sin(Math.pow(u, 0.7) * Math.PI) * 0.0058 * (1 - u * 0.35), u * 0.03); }), 20);
const flameMat = new THREE.MeshBasicMaterial({ color: '#ffb540', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
const flameCore = new THREE.MeshBasicMaterial({ color: '#fff2c0', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
function makeFlame(parent) { const f = grp(parent); const o = mk(flameGeo, flameMat, f); o.castShadow = o.receiveShadow = false; const c = mk(flameGeo, flameCore, f, 0, 0.002, 0); c.scale.set(0.5, 0.6, 0.5); c.castShadow = false; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#ffae4a', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.y = 0.012; s.scale.setScalar(0.05); f.add(s); f.userData.spr = s; return f; }
const FLAME = makeFlame(CANDLE);
const flameL = new THREE.PointLight('#ffa040', 0, 0.8, 2); scene.add(flameL);
// Lichtstrahlen
const rayMat = new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
const RAYS = []; for (let i = 0; i < 16; i++) { const r = rod(rayMat, 0.0007, scene); r.castShadow = r.receiveShadow = false; r.renderOrder = 8; RAYS.push(r); }
// Lupe
const LUPE = grp(); { const gl = mk(new THREE.SphereGeometry(0.026, 32, 16), glassM, LUPE); gl.scale.set(0.16, 1, 1); gl.castShadow = false; gl.renderOrder = 7; const rim = mk(new THREE.TorusGeometry(0.026, 0.0028, 10, 48), blackM, LUPE); rim.rotation.y = Math.PI / 2; const nk = mk(new THREE.CylinderGeometry(0.003, 0.003, 0.012, 12), chrome, LUPE, 0, -0.033, 0); const hd = mk(new THREE.CylinderGeometry(0.0055, 0.006, 0.055, 18), bakelite, LUPE, 0, -0.065, 0); }
const LTAPES = [1, -1].map(() => { const o = mk(new THREE.BoxGeometry(1, 0.0008, 0.012), tapeM, scene); o.castShadow = false; return o; });
// Platte + Pinsel + Ölwanne
const PLATE = grp(); const PLATE_C = dynTex(256, 180); asphaltM.map = PLATE_C.t; asphaltM.emissiveMap = PLATE_C.t; asphaltM.emissive = new THREE.Color('#ffffff'); asphaltM.emissiveIntensity = 0;
{ mk(RB(0.16, 0.112, 0.003, 0.001), pewter, PLATE, 0, 0, -0.0016); const f = mk(new THREE.PlaneGeometry(0.156, 0.108), asphaltM, PLATE, 0, 0, 0.0002); f.castShadow = false; }
function setPlate(paint, hard, wash, glow) { const key = [paint, hard, wash].map(v => v.toFixed(2)).join('|'); if (key !== PLATE_C.key) { PLATE_C.key = key; const { g, c } = PLATE_C; const w = c.width, h = c.height; g.globalAlpha = 1; g.fillStyle = '#8c9195'; g.fillRect(0, 0, w, h); for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.06})`; g.fillRect(0, rnd() * h, w, 1); }
    const N = 6; g.fillStyle = '#2b1a0d'; for (let k = 0; k < N; k++) { const f = cl(paint * N - k); if (f <= 0) continue; const y0 = k * h / N, x0 = k % 2 ? w * (1 - f) : 0; g.globalAlpha = 1 - wash; g.fillRect(x0, y0 - 1, w * f, h / N + 2); } g.globalAlpha = 1;
    if (hard > 0) { const m = canv(w, h, (q) => { drawCandleScene(q, w, h, true, 1); }); g.save(); g.globalAlpha = hard * (paint > 0.99 ? 1 : 0); g.filter = 'grayscale(1) sepia(0.6) brightness(1.15) contrast(1.3)'; g.drawImage(m, 0, 0); g.restore(); }
    PLATE_C.t.needsUpdate = true; } asphaltM.emissiveIntensity = glow; }
const BRUSH = grp(); { const h = mk(new THREE.CylinderGeometry(0.004, 0.005, 0.09, 14), woodMC, BRUSH, 0, 0.06, 0); mk(new THREE.CylinderGeometry(0.0065, 0.0065, 0.014, 18), chrome, BRUSH, 0, 0.012, 0); const br = mk(RB(0.016, 0.016, 0.006, 0.002), phys({ color: '#2b1a0d', roughness: 0.6 }), BRUSH, 0, -0.002, 0); }
const TRAY = grp(); { mk(RB(0.2, 0.006, 0.15, 0.003), trayM, TRAY, 0, 0, 0); for (const s of [-1, 1]) { mk(RB(0.2, 0.03, 0.006, 0.002), trayM, TRAY, 0, 0.015, s * 0.075); mk(RB(0.006, 0.03, 0.15, 0.002), trayM, TRAY, s * 0.1, 0.015, 0); } const o = mk(new THREE.PlaneGeometry(0.19, 0.14), oilM, TRAY, 0, 0.022, 0); o.rotation.x = -Math.PI / 2; o.castShadow = false; o.renderOrder = 6; }
// Film
const FCAN = grp(); { mk(new THREE.CylinderGeometry(0.0125, 0.0125, 0.04, 28), yellowPl, FCAN); mk(new THREE.CylinderGeometry(0.0128, 0.0128, 0.004, 28), blackM, FCAN, 0, 0.021, 0); mk(new THREE.CylinderGeometry(0.0128, 0.0128, 0.004, 28), blackM, FCAN, 0, -0.021, 0); mk(new THREE.CylinderGeometry(0.004, 0.004, 0.008, 12), blackM, FCAN, 0, 0.026, 0); }
const FSPOOL = grp(); { mk(new THREE.CylinderGeometry(0.005, 0.005, 0.042, 16), blackM, FSPOOL); for (const s of [-1, 1]) mk(new THREE.CylinderGeometry(0.012, 0.012, 0.002, 24), blackM, FSPOOL, 0, s * 0.02, 0); }
const FSTRIP = grp(); { const g = new THREE.PlaneGeometry(1, 0.035); g.translate(0.5, 0, 0); const o = mk(g, filmM, FSTRIP); o.castShadow = false; FSTRIP.userData.m = o; }
const FLAP = grp(); { const p = mk(RB(0.004, 0.064, 0.064, 0.002), blackM, FLAP, 0, -0.032, 0); mk(new THREE.CylinderGeometry(0.0025, 0.0025, 0.04, 12), chrome, FLAP).rotation.x = Math.PI / 2; }
const HINGE = mk(RB(0.024, 0.008, 0.044, 0.002), blackM, scene);
const SPRING = mk(new THREE.BufferGeometry(), chrome, scene); SPRING.castShadow = false;
function setSpring(a, b) { SPRING.geometry.dispose(); const d = b.clone().sub(a); const L = d.length(); const n = 9; const q = qFromTo(V(0, 1, 0), d); const pts = []; for (let i = 0; i <= n * 12; i++) { const u = i / (n * 12); const an = u * n * Math.PI * 2; pts.push(V(Math.cos(an) * 0.0035, u * L, Math.sin(an) * 0.0035).applyQuaternion(q).add(a)); } SPRING.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 12, 0.0007, 5, false); }
const BTN = grp(); { mk(new THREE.CylinderGeometry(0.0095, 0.0095, 0.004, 24), chrome, BTN, 0, 0.002, 0); mk(new THREE.CylinderGeometry(0.006, 0.0065, 0.008, 24), redPl, BTN, 0, 0.007, 0).name = 'cap'; }
const KNOB = grp(); { mk(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), chrome, KNOB, 0, 0.004, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mk(new THREE.BoxGeometry(0.002, 0.008, 0.003), blackM, KNOB, Math.cos(a) * 0.011, 0.004, Math.sin(a) * 0.011).rotation.y = -a; } mk(new THREE.CylinderGeometry(0.003, 0.003, 0.01, 10), chrome, KNOB, 0, -0.003, 0); }
// Sensor-Chip + Display
const SENS = dynTex(512, 384);
const sensM = new THREE.MeshStandardMaterial({ map: SENS.t, emissiveMap: SENS.t, emissive: '#ffffff', emissiveIntensity: 0.6, roughness: 0.25, metalness: 0.3 });
function setSensor(fill, nums) { const key = fill.toFixed(2) + '|' + (nums ? 1 : 0); if (key === SENS.key) return; SENS.key = key; const { g, c } = SENS; const w = c.width, h = c.height;
  const ref = canv(32, 24, (q) => { q.fillStyle = '#000'; q.fillRect(0, 0, 32, 24); drawCandleScene(q, 32, 24, true, 1); }); const d = ref.getContext('2d').getImageData(0, 0, 32, 24).data;
  g.fillStyle = '#0d0f14'; g.fillRect(0, 0, w, h); const cw = w / 32, ch = h / 24;
  for (let y = 0; y < 24; y++) for (let x = 0; x < 32; x++) { const i = (y * 32 + x) * 4; const lum = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255; const ord = ((x * 7 + y * 13) % 32) / 32; const on = cl((fill - ord * 0.6) * 3);
    const base = 30 + ((x + y) % 2) * 8; const v = base + on * lum * 225; const col = (x + y) % 2 ? `rgb(${v * 0.55},${v},${v * 0.6})` : (y % 2 ? `rgb(${v * 0.55},${v * 0.6},${v})` : `rgb(${v},${v * 0.55},${v * 0.5})`);
    g.fillStyle = col; g.fillRect(x * cw + 1.5, y * ch + 1.5, cw - 3, ch - 3);
    if (nums && x >= 12 && x < 20 && y >= 8 && y < 16) { g.fillStyle = 'rgba(255,255,255,0.92)'; g.font = 'bold 8px sans-serif'; g.textAlign = 'center'; g.fillText(String(Math.round(on * lum * 255)), x * cw + cw / 2, y * ch + ch / 2 + 3); } }
  SENS.t.needsUpdate = true; }
const CHIP = grp(); { mk(RB(0.004, 0.07, 0.09, 0.0015), pcbM, CHIP); const s = mk(new THREE.PlaneGeometry(0.048, 0.036), sensM, CHIP, 0.0034, 0, 0); s.rotation.y = Math.PI / 2; s.castShadow = false; mk(RB(0.002, 0.042, 0.054, 0.001), blackM, CHIP, 0.0018, 0, 0);
  for (let i = 0; i < 10; i++) for (const s2 of [-1, 1]) mk(new THREE.BoxGeometry(0.003, 0.003, 0.0015), brass, CHIP, 0.001, s2 * 0.031, -0.036 + i * 0.008); }
const SCR = dynTex(480, 320); const scrM = new THREE.MeshBasicMaterial({ map: SCR.t, color: '#ffffff' });
const DISP = grp(); { mk(RB(0.01, 0.112, 0.162, 0.006), blackM, DISP); const s = mk(new THREE.PlaneGeometry(0.144, 0.096), scrM, DISP, -0.0052, 0, 0); s.rotation.y = -Math.PI / 2; s.castShadow = false; mk(new THREE.CircleGeometry(0.003, 16), new THREE.MeshBasicMaterial({ color: '#3cff7a' }), DISP, -0.0053, -0.05, 0.072).rotation.y = -Math.PI / 2; }
const DSCREWS = [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => { const s = makeScrew(0.008, 0.0028, steel); scene.add(s); s.userData.home = V(BX - 0.011, Y0 + a * 0.048, b * 0.073); return s; });
function drawCake(g, w, h, lit, sharp = 1) { g.save(); g.fillStyle = '#e8d4b8'; g.fillRect(0, 0, w, h); g.fillStyle = '#9ad8cf'; g.fillRect(0, 0, w, h * 0.55); // Wand
  for (let i = 0; i < 9; i++) { g.fillStyle = ['#ff5a7a', '#ffd23f', '#3fc1ff', '#7ee081'][i % 4]; const x = i * w / 8; g.beginPath(); g.moveTo(x - 18, h * 0.1); g.lineTo(x + 18, h * 0.1); g.lineTo(x, h * 0.22); g.fill(); }
  g.fillStyle = '#8a5a34'; g.fillRect(0, h * 0.72, w, h * 0.28); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(w / 2, h * 0.76, w * 0.3, h * 0.06, 0, 0, 7); g.fill();
  g.fillStyle = '#f39ab8'; g.fillRect(w * 0.27, h * 0.5, w * 0.46, h * 0.26); g.beginPath(); g.ellipse(w / 2, h * 0.76, w * 0.23, h * 0.04, 0, 0, 7); g.fill(); g.fillStyle = '#ffe3ee'; g.beginPath(); g.ellipse(w / 2, h * 0.5, w * 0.23, h * 0.05, 0, 0, 7); g.fill();
  for (let i = 0; i < 5; i++) { const x = w * (0.33 + i * 0.085); g.fillStyle = ['#ff5a7a', '#3fc1ff', '#ffd23f', '#7ee081', '#b48cff'][i]; g.fillRect(x - 4, h * 0.36, 8, h * 0.14); if (lit) drawFlame(g, x, h * 0.36, h * 0.09, 1); else { g.fillStyle = 'rgba(200,200,200,0.5)'; g.beginPath(); g.arc(x, h * 0.3, 6, 0, 7); g.fill(); } }
  g.restore(); }
function setScreen(mode, k) { // mode: 'off' | 'flame' | 'cake' | 'cakeOut'
  const key = mode + '|' + k.toFixed(2); if (key === SCR.key) return; SCR.key = key; const { g, c } = SCR; const w = c.width, h = c.height;
  g.fillStyle = '#05070a'; g.fillRect(0, 0, w, h);
  if (mode === 'flame') { g.globalAlpha = k; g.fillStyle = '#100a06'; g.fillRect(0, 0, w, h); drawCandleScene(g, w, h, false, 1); g.globalAlpha = 1; }
  if (mode === 'cake' || mode === 'cakeOut') { drawCake(g, w, h, mode === 'cake'); }
  if (k > 0 && mode !== 'flame' && mode !== 'off') { /* k = Blitz */ g.fillStyle = `rgba(255,255,255,${k})`; g.fillRect(0, 0, w, h); }
  if (mode !== 'off') { g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 3; const m = 18; for (const [x, y, dx, dy] of [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]]) { g.beginPath(); g.moveTo(x, y + dy * 26); g.lineTo(x, y); g.lineTo(x + dx * 26, y); g.stroke(); } }
  SCR.t.needsUpdate = true; }

// ---------------------------------------------------------------- PAYOFF: Geburtstagstisch
const PARTY = grp(); PARTY.visible = false;
const sunB = new THREE.DirectionalLight('#fff1dc', 0); sunB.position.set(-0.8, 1.6, 1.0); scene.add(sunB); const bHemi = new THREE.HemisphereLight('#fff6ea', '#8a6a4a', 0); scene.add(bHemi);
{ const [tw, twC] = woodMat('#8a5a34', '#4e2f17', '62,34,14', 41); const top = mk(new THREE.BoxGeometry(2.4, 0.04, 1.6), tw, PARTY, 0.4, 0.08, 0);
  const wallM = procMat({ base: '#9ad8cf', spots: 3000, spotSize: 1, strength: 0.5, rough: 0.9, seed: 251, rep: [3, 2], extra: (g, w, h) => { for (let y = 20; y < h; y += 60) for (let x = (y / 60 % 2) * 30 + 15; x < w; x += 60) { g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } } });
  const wall = mk(new THREE.PlaneGeometry(3, 2), wallM, PARTY, 1.1, 0.9, 0); wall.rotation.y = -Math.PI / 2; const side = mk(new THREE.PlaneGeometry(3, 2), wallM, PARTY, 0.2, 0.9, -0.85); const side2 = mk(new THREE.PlaneGeometry(3, 2), wallM, PARTY, -1.3, 0.9, 0); side2.rotation.y = Math.PI / 2;
  // Wimpelkette
  const rope = new THREE.CatmullRomCurve3([V(1.05, 0.62, -0.7), V(1.05, 0.5, -0.25), V(1.05, 0.48, 0.15), V(1.05, 0.6, 0.6)]); mk(new THREE.TubeGeometry(rope, 40, 0.003, 5), phys({ color: '#fff' }), PARTY);
  for (let i = 0; i < 14; i++) { const p = rope.getPointAt((i + 0.5) / 14); const f = mk(new THREE.BufferGeometry().setFromPoints([V(0, 0, -0.035), V(0, 0, 0.035), V(0, -0.08, 0)]), new THREE.MeshStandardMaterial({ color: ['#ff5a7a', '#ffd23f', '#3fc1ff', '#7ee081'][i % 4], side: THREE.DoubleSide, roughness: 0.7 }), PARTY, p.x - 0.01, p.y, p.z); f.geometry.computeVertexNormals(); }
  // Luftballons
  for (const [x, y, z, c] of [[0.85, 0.42, -0.55, '#ff5a7a'], [0.95, 0.55, -0.38, '#3fc1ff'], [0.9, 0.36, 0.5, '#ffd23f']]) { const b = mk(new THREE.SphereGeometry(0.07, 24, 18), phys({ color: c, roughness: 0.2, clearcoat: 1 }), PARTY, x, y, z); b.scale.y = 1.18; const s = rod(phys({ color: '#eee' }), 0.0008, PARTY); setRod(s, V(x, y - 0.08, z), V(x - 0.02, 0.1, z + 0.02)); }
  // Konfetti + Teller
  for (let i = 0; i < 70; i++) { const c = mk(new THREE.PlaneGeometry(0.008, 0.005), new THREE.MeshStandardMaterial({ color: ['#ff5a7a', '#ffd23f', '#3fc1ff', '#7ee081', '#ffffff'][i % 5], side: THREE.DoubleSide }), PARTY, -0.2 + rnd() * 1.1, 0.1012, -0.6 + rnd() * 1.2); c.rotation.set(-Math.PI / 2, 0, rnd() * 6); c.castShadow = false; }
  for (const [x, z] of [[0.5, -0.32], [0.55, 0.36]]) { mk(new THREE.CylinderGeometry(0.07, 0.06, 0.008, 32), phys({ color: '#ffffff', roughness: 0.2, clearcoat: 1 }), PARTY, x, 0.104, z); }
}
const CAKE = grp(PARTY, CX, 0.1, 0); const CAKE_FL = [];
{ mk(new THREE.CylinderGeometry(0.11, 0.1, 0.008, 40), phys({ color: '#ffffff', roughness: 0.2, clearcoat: 1 }), CAKE, 0, 0.004, 0);
  const sp = procMat({ base: '#f39ab8', spots: 5000, spotSize: 1.2, strength: 1.2, rough: 0.5, clear: 0.4, seed: 261 }); mk(new THREE.CylinderGeometry(0.085, 0.087, 0.07, 48), sp, CAKE, 0, 0.043, 0);
  mk(new THREE.CylinderGeometry(0.088, 0.088, 0.008, 48), phys({ color: '#ffe3ee', roughness: 0.35, clearcoat: 0.6 }), CAKE, 0, 0.078, 0);
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; const d = mk(new THREE.CapsuleGeometry(0.0055, 0.012 + (i % 3) * 0.006, 4, 8), phys({ color: '#ffe3ee', roughness: 0.35 }), CAKE, Math.cos(a) * 0.087, 0.066 - (i % 3) * 0.003, Math.sin(a) * 0.087); }
  for (let i = 0; i < 40; i++) { const a = rnd() * 6.28, r = rnd() * 0.075; const s = mk(new THREE.CapsuleGeometry(0.0012, 0.004, 2, 4), new THREE.MeshStandardMaterial({ color: ['#ff5a7a', '#ffd23f', '#3fc1ff', '#7ee081'][i % 4] }), CAKE, Math.cos(a) * r, 0.0835, Math.sin(a) * r); s.rotation.set(Math.PI / 2, 0, rnd() * 6); s.castShadow = false; }
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; const x = Math.cos(a) * 0.045, z = Math.sin(a) * 0.045; mk(new THREE.CylinderGeometry(0.0035, 0.0035, 0.04, 12), phys({ color: ['#ff5a7a', '#3fc1ff', '#ffd23f', '#7ee081', '#b48cff'][i], roughness: 0.4 }), CAKE, x, 0.102, z); const f = makeFlame(CAKE); f.position.set(x, 0.123, z); f.scale.setScalar(0.6); CAKE_FL.push(f); } }

// ================================================================ ZUSTAND PRO FRAME
const ALL = [BOX, PAPER, ...TAPES, NEEDLE, CUTTER, PLUG_OUT, CANDLE, LUPE, ...LTAPES, PLATE, BRUSH, TRAY, FCAN, FSPOOL, FSTRIP, FLAP, HINGE, SPRING, BTN, KNOB, CHIP, DISP, ...DSCREWS];
let curT = 0; const L = (o, v) => o.position.copy(v);
function screwIn(sc, t0, dur, home, axis, travel = 0.01, turns = 6) { const t = curT; sc.visible = t >= t0 - 0.3; if (!sc.visible) return; const ax = axis.clone().normalize();
  const qa = qFromTo(V(0, -1, 0), ax.clone().multiplyScalar(-1)); const u = seg(t, t0, t0 + dur); const pre = seg(t, t0 - 0.3, t0);
  sc.position.copy(home).addScaledVector(ax, travel * (1 - eIO(u)) + 0.05 * (1 - eOut(pre))); sc.quaternion.copy(qa).multiply(E(0, -eIO(u) * turns * Math.PI * 2, 0)); }
function smokeAt(i0, n, t, src, t0, t1, spread = 0.01, rise = 0.12, col = '#8a8a90', op = 0.3, sz = 0.03) { for (let k = 0; k < n; k++) { const s = SMOKE[i0 + k]; const per = 1.4; const ph = ((t - t0) / per + k / n) % 1; if (t < t0 || t > t1 + per) continue; const age = ph * per; const born = t - age; if (born < t0 || born > t1) continue; s.visible = true; s.material.color.set(col); s.position.copy(src).add(V(Math.sin(k * 2.3 + age * 3) * spread * (1 + age * 3), age * rise, Math.cos(k * 1.7 + age * 2) * spread * (1 + age * 3))); s.scale.setScalar(sz * (0.5 + age * 2.2)); s.material.opacity = op * Math.sin(ph * Math.PI); } }
function sparkBurst(t, t0, p, n = 10, sp = 0.2, life = 0.5) { for (let k = 0; k < n; k++) { const s = SPARKS[k % SPARKS.length]; const age = t - t0 - (k % 4) * 0.02; if (age < 0 || age > life) continue; s.visible = true; const a = k * 2.399, el = 0.3 + (k % 5) * 0.18; const v = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)).multiplyScalar(sp * (0.6 + (k % 3) * 0.25)); s.position.copy(p).addScaledVector(v, age).add(V(0, -1.2 * age * age, 0)); s.scale.setScalar(1.2 * (1 - age / life) + 0.1); } }
const qSlerp = (qa, qb, u) => qa.clone().slerp(qb, u);

// Kerze: Höhe (brennt in Stufe 3 runter) + Flammenstärke
const waxH = t => 0.07 * (1 - 0.35 * eIO(seg(t, 33.7, 35.8)));
function flameK(t) { if (t < 5.75) return 0; if (t < 21.35) return eOut(seg(t, 5.75, 6.15)) * (1 - eIn(seg(t, 20.95, 21.4))); if (t < 26.55) return 0; return eOut(seg(t, 26.55, 26.95)); }
const FLAME_TIP = () => V(CX, 0.075 + waxH(curT) + 0.015, 0);
function xray(t) { return Math.max(seg(t, 8.6, 9.0) * (1 - seg(t, 10.4, 10.8)), seg(t, 16.6, 17.0) * (1 - seg(t, 18.3, 18.7)), seg(t, 28.0, 28.4) * (1 - seg(t, 30.4, 30.8)), seg(t, 37.4, 37.9) * (1 - seg(t, 57.2, 57.8))); }
function rays(t, mode, op, grow = 1, target = null) { rayMat.opacity = op; if (op <= 0.01) return; const F = FLAME_TIP(); const pin = V(FX, Y0, 0); const back = target || V(BX + 0.003, Y0, 0);
  if (mode === 'pin') { const pairs = [[V(CX, F.y + 0.013, 0), -1], [V(CX, F.y - 0.016, 0), 1]]; let i = 0; for (const [p, s] of pairs) for (const dz of [-0.004, 0.004]) { const a = p.clone().add(V(0, 0, dz)); const b = pin.clone(); const dir = b.clone().sub(a); const c = b.clone().add(dir.clone().multiplyScalar((FX - BX) / (CX - FX))); const u = cl(grow * 1.6 - (i % 2) * 0.15); const r1 = RAYS[i * 2], r2 = RAYS[i * 2 + 1]; r1.visible = u > 0.01; setRod(r1, a, a.clone().lerp(b, cl(u * 2))); r2.visible = u > 0.5; setRod(r2, b, b.clone().lerp(c, cl(u * 2 - 1))); i++; } }
  else { const LC = V(FX + 0.012, Y0, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const q = LC.clone().add(V(0, Math.sin(a) * 0.02, Math.cos(a) * 0.02)); const u = cl(grow); const r1 = RAYS[i * 2], r2 = RAYS[i * 2 + 1]; r1.visible = u > 0.01; setRod(r1, F, F.clone().lerp(q, cl(u * 2))); r2.visible = u > 0.5; setRod(r2, q, q.clone().lerp(back, cl(u * 2 - 1))); } } }

function apply(t) {
  curT = t;
  ALL.forEach(o => o.visible = false); SMOKE.forEach(s => s.visible = false); SPARKS.forEach(s => s.visible = false); RAYS.forEach(r => r.visible = false); rayMat.opacity = 0;
  const x = xray(t); xrMats.forEach(m => { m.opacity = 1 - 0.8 * x; m.depthWrite = x < 0.05; }); paperM.emissiveIntensity = 0; flameL.intensity = 0; waxM.emissiveIntensity = 0; filmM.emissiveIntensity = 0;
  // Karton fliegt ein (0–0.6), danach fest
  BOX.visible = true; const bi = eOut(seg(t, 0, 0.6)); L(BOX, V(lerp(0.45, 0, bi), Y0 + lerp(0.18, 0, bi), lerp(-0.15, 0, bi))); BOX.rotation.set(lerp(0.6, 0, bi), lerp(-1.4, 0, bi), lerp(0.3, 0, bi));
  // Loch: Nadelstich (1.45) -> groß (14.6)
  const r = t < 1.45 ? 0 : t < 14.55 ? 0.0016 : 0.018; HOLE.scale.setScalar(Math.max(1e-4, r)); HOLE.visible = r > 0; HOLE_EDGE.scale.setScalar(Math.max(1e-4, r)); HOLE_EDGE.visible = r > 0;
  // Kerze (immer ab 4.9)
  if (t >= 4.85 && t < T.pay + 0.4) { CANDLE.visible = true; const ci = eBk(seg(t, 4.85, 5.7), 1.0); L(CANDLE, V(CX, 0.075 - 0.3 * (1 - ci), 0)); CANDLE.rotation.set(0, (1 - ci) * 2, 0);
    const wh = waxH(t); WAX.scale.y = wh; WAX.position.y = wh / 2 + 0.006; WICK.position.y = wh + 0.009; FLAME.position.y = wh + 0.006;
    const fk = flameK(t); FLAME.visible = fk > 0.01; const fl = 1 + 0.07 * Math.sin(t * 23) + 0.05 * Math.sin(t * 37 + 1); FLAME.scale.set(fk * (1 + 0.03 * Math.sin(t * 29)), fk * fl, fk); FLAME.rotation.z = 0.05 * Math.sin(t * 7);
    flameL.position.copy(V(CX, 0.075 + wh + 0.03, 0)); flameL.intensity = fk * 0.35 * fl; waxM.emissiveIntensity = fk * 0.15;
    if (t > 5.7 && t < 6.2) sparkBurst(t, 5.78, V(CX, 0.075 + wh + 0.012, 0), 8, 0.08, 0.3); if (t > 26.5 && t < 27) sparkBurst(t, 26.58, V(CX, 0.075 + wh + 0.012, 0), 8, 0.08, 0.3);
    smokeAt(0, 10, t, V(CX, 0.075 + wh + 0.02, 0), 21.35, 22.6, 0.006, 0.12, '#9a9aa2', 0.35, 0.025); }
  stage1(t); stage2(t); stage3(t); stage4(t); stage5(t);
}
// ---------------------------------------------------------------- STUFE 1
function stage1(t) {
  // Nadel: fliegt an (0.4–1.2), sticht (1.3–1.5), raus (1.55–1.75), weg (1.9–2.4)
  if (t < 2.5) { NEEDLE.visible = t >= 0.35; const tipHome = V(FX + 0.006, Y0, 0); const at = fly(t, 0.35, 1.15, V(0.5, Y0 + 0.2, 0.15), tipHome.clone().add(V(0.02, 0, 0)), 1.0, 0.03);
    const poke = bump(t, 1.28, 1.72) * 0.024; const away = eIn(seg(t, 1.9, 2.4)); L(NEEDLE, at.add(V(-poke + away * 0.3, away * 0.25, 0))); NEEDLE.rotation.set(0, 0, lerp(0.9, 0, eOut(seg(t, 0.35, 1.15))) + away * 0.8); }
  // Backpapier: fliegt ein (3.0–3.9), Klebestreifen (3.9–4.8); bleibt bis 26.0, dann weg
  if (t >= 2.95 && t < 26.8) { PAPER.visible = true; const pi = eBk(seg(t, 2.95, 3.9), 0.9); const off = eIn(seg(t, 26.0, 26.7));
    L(PAPER, V(BX - 0.0025 - 0.3 * (1 - pi) - off * 0.25, Y0 + 0.1 * (1 - pi) - off * 0.15, 0.05 * (1 - pi) + off * 0.05)); PAPER.rotation.set((1 - pi) * 0.8 + off * 1.2, -Math.PI / 2 + (1 - pi) * 0.5, off * 0.7);
    TAPES.forEach((tp, i) => { const u = eIO(seg(t, 3.95 + i * 0.4, 4.4 + i * 0.4)); tp.visible = u > 0.01 && off < 0.05; tp.scale.set(0.0001 + u * (BD + 0.02), 1, 1); tp.rotation.y = Math.PI / 2; L(tp, V(BX - 0.003, Y0 + (i ? -1 : 1) * (BH / 2 - 0.002), -(BD + 0.02) / 2 + u * (BD + 0.02) / 2)); });
    // Projektion: Stufe 1 schwach + unscharf, Stufe 2 hell + scharf, Kerze aus -> dunkel
    const fk = flameK(t); let br = 0, bl = 7; if (t < 16.8) { br = 0.75 * seg(t, 6.6, 7.6); } else { br = lerp(0.75, 2.4, eIO(seg(t, 18.4, 19.4))); bl = lerp(7, 0, eIO(seg(t, 18.4, 19.4))); }
    br *= fk * (0.94 + 0.06 * Math.sin(t * 21)); setProj(br, bl); paperM.emissiveIntensity = br; }
  // Strahlen: Lochkamera (8.8–10.5)
  if (t > 8.6 && t < 10.8) rays(t, 'pin', 0.75 * seg(t, 8.7, 9.0) * (1 - seg(t, 10.4, 10.8)), seg(t, 8.8, 9.9));
}
// ---------------------------------------------------------------- STUFE 2: Cutter + Lupe
const LUPE_HOME = V(FX + 0.012, Y0, 0);
function stage2(t) {
  if (t >= 12.9 && t < 15.6) { CUTTER.visible = true; const arr = fly(t, 12.9, 13.55, V(0.55, Y0 + 0.25, 0.2), V(FX + 0.004, Y0 + 0.018, 0), 1.0, 0.03); const cu = eIO(seg(t, 13.6, 14.55)); const a = cu * Math.PI * 2;
    const p = t < 13.6 ? arr : V(FX + 0.004, Y0 + Math.cos(a) * 0.018, Math.sin(a) * 0.018); const away = eIn(seg(t, 14.7, 15.4)); L(CUTTER, p.add(V(away * 0.3, away * 0.25, 0))); CUTTER.rotation.set(0, -Math.PI / 2, -0.9 - a * 0 + away);
    // ausgeschnittene Scheibe fällt raus
    if (t >= 14.5) { PLUG_OUT.visible = true; const f = seg(t, 14.55, 15.5); L(PLUG_OUT, V(FX + 0.002 + f * 0.08, Y0 - 1.2 * f * f * 0.25, f * 0.02)); PLUG_OUT.rotation.set(f * 3, 0, Math.PI / 2 + f * 2); } }
  if (t >= 15.2) { LUPE.visible = true; L(LUPE, fly(t, 15.25, 16.2, V(0.55, Y0 + 0.3, -0.2), LUPE_HOME, 1.0, 0.04)); LUPE.rotation.set(lerp(2.4, -Math.PI / 2, eOut(seg(t, 15.25, 16.2))), 0, 0);
    LTAPES.forEach((tp, i) => { const u = eIO(seg(t, 16.15 + i * 0.25, 16.5 + i * 0.25)); tp.visible = u > 0.01; tp.scale.set(0.0001 + u * 0.026, 1, 1); L(tp, V(FX + 0.001 + u * 0.013, Y0 + (i ? -1 : 1) * 0.0292, 0)); tp.rotation.set(0, 0, 0); }); }
  if (t > 16.6 && t < 18.8) rays(t, 'lens', 0.7 * seg(t, 16.7, 17.0) * (1 - seg(t, 18.3, 18.7)), seg(t, 16.85, 18.0));
}
// ---------------------------------------------------------------- STUFE 3: Asphaltplatte
const Q_PAINT = new THREE.Quaternion(), Q_BOX = E(0, Math.PI / 2, 0), Q_FLAT = E(-Math.PI / 2, 0, 0), Q_SHOW = E(0, 0, Math.PI);
const P_PAINT = V(0, 0.38, 0), P_BOX = V(BX + 0.004, Y0, 0), P_TRAY = V(-0.36, 0.062, 0), P_SHOW = V(-0.3, 0.24, 0);
function stage3(t) {
  if (t < 23.5 || t >= 37.2) return; PLATE.visible = true;
  const paint = eIO(seg(t, 24.25, 25.95)); const hard = eIO(seg(t, 28.3, 30.5)); const wash = eIO(seg(t, 31.4, 32.3));
  setPlate(paint, hard, wash, (t > 28.1 && t < 30.7 ? 0.35 * bump(t, 28.1, 30.7) : 0));
  let p, q; const fin = fly(t, 23.5, 24.2, V(0.3, 0.7, 0.2), P_PAINT, 1.0, 0.02);
  if (t < 26.3) { p = fin; q = Q_PAINT.clone().multiply(E(lerp(1.2, 0, eOut(seg(t, 23.5, 24.2))), 0, 0)); }
  else if (t < 30.6) { const u = eIO(seg(t, 26.3, 27.6)); const mid = V(BX - 0.12, Y0 + 0.02, 0); p = u < 0.6 ? P_PAINT.clone().lerp(mid, eIO(u / 0.6)) : mid.clone().lerp(P_BOX, eIO((u - 0.6) / 0.4)); q = qSlerp(Q_PAINT, Q_BOX, eIO(cl(u / 0.6))); }
  else if (t < 32.4) { const u = eIO(seg(t, 30.6, 31.35)); const out = P_BOX.clone().add(V(-0.1, 0.02, 0)); p = u < 0.5 ? P_BOX.clone().lerp(out, u * 2) : out.clone().lerp(P_TRAY, (u - 0.5) * 2); p.y += Math.sin(u * Math.PI) * 0.04; q = qSlerp(Q_BOX, Q_FLAT, eIO(cl(u * 1.2))); p.y += 0.003 * Math.sin(t * 6) * seg(t, 31.35, 31.6); }
  else { const u = eIO(seg(t, 32.4, 33.4)); p = P_TRAY.clone().lerp(P_SHOW, u); p.y += Math.sin(u * Math.PI) * 0.03; q = qSlerp(Q_FLAT, Q_SHOW, u); const away = eIn(seg(t, 36.1, 36.9)); p.add(V(-away * 0.3, away * 0.4, 0)); }
  L(PLATE, p); PLATE.quaternion.copy(q);
  // Pinsel malt Bahnen (24.25–25.95)
  if (t >= 23.9 && t < 26.4) { BRUSH.visible = true; const N = 6; const k = Math.min(N - 1, Math.floor(paint * N)); const f = cl(paint * N - k); const lx = (k % 2 ? 1 - f : f) * 0.15 - 0.075, ly = 0.054 - (k + 0.5) * 0.108 / N;
    const tgt = V(lx, ly, 0.008).applyQuaternion(PLATE.quaternion).add(PLATE.position); const arr = eOut(seg(t, 23.9, 24.3)), lv = eIn(seg(t, 26.0, 26.4));
    L(BRUSH, tgt.add(V(0.2 * (1 - arr) + 0.3 * lv, 0.2 * (1 - arr) + 0.2 * lv, 0.1 * (1 - arr)))); BRUSH.rotation.set(1.25, 0, (k % 2 ? 0.25 : -0.25)); }
  // Ölwanne
  if (t >= 30.2 && t < 34.4) { TRAY.visible = true; const ti = eBk(seg(t, 30.2, 30.9), 0.8), to = eIn(seg(t, 33.6, 34.3)); L(TRAY, V(-0.36, 0.035 - 0.25 * (1 - ti) - 0.3 * to, 0)); }
  // Licht auf die Platte (28.2–30.6)
  if (t > 28.0 && t < 30.8) rays(t, 'lens', 0.55 * seg(t, 28.1, 28.4) * (1 - seg(t, 30.4, 30.8)), seg(t, 28.2, 28.9), V(BX + 0.006, Y0, 0));
}
// ---------------------------------------------------------------- STUFE 4: Film + Verschluss
const FC_HOME = V(BX + 0.016, Y0, -0.064), FS_HOME = V(BX + 0.016, Y0, 0.064);
function stage4(t) {
  if (t >= 37.6 && t < 51.6) { const out = eIn(seg(t, 50.7, 51.5)); const o3 = V(-out * 0.1, out * 0.35, -out * 0.1);
    FCAN.visible = true; L(FCAN, fly(t, 37.7, 38.5, V(-0.3, Y0 + 0.3, -0.2), FC_HOME, 1.0, 0.03).add(o3)); FCAN.rotation.set(0, lerp(3, 0, eOut(seg(t, 37.7, 38.5))), lerp(1.2, 0, eOut(seg(t, 37.7, 38.5))));
    FSPOOL.visible = true; L(FSPOOL, fly(t, 37.95, 38.7, V(-0.3, Y0 + 0.3, 0.2), FS_HOME, 1.0, 0.03).add(o3)); const adv = eIO(seg(t, 47.0, 47.6)); FSPOOL.rotation.set(0, -adv * Math.PI * 2 - eIO(seg(t, 38.6, 39.3)) * 4, 0);
    const u = eIO(seg(t, 38.6, 39.35)); FSTRIP.visible = u > 0.01; L(FSTRIP, V(BX + 0.006, Y0, -0.064 + 0.012).add(o3)); FSTRIP.rotation.set(0, -Math.PI / 2, 0); FSTRIP.scale.set(0.0001 + u * 0.104, 1, 1);
    filmT.offset.x = -adv * 0.25; filmM.iridescence = 0.9 * bump(t, 39.5, 40.9); filmM.metalness = 0.3 + 0.5 * bump(t, 39.5, 40.9); filmM.emissiveIntensity = 0.9 * Math.exp(-Math.pow((t - 46.76) / 0.06, 2)); }
  // Verschluss-Klappe + Scharnier + Feder + Knopf + Rad
  if (t >= 43.3) { const hingeP = V(FX + 0.022, Y0 + 0.036, 0);
    HINGE.visible = true; L(HINGE, fly(t, 43.35, 43.95, V(0.5, Y0 + 0.25, 0.1), V(FX + 0.011, Y0 + 0.036, 0), 1.0, 0.02));
    FLAP.visible = true; L(FLAP, fly(t, 43.5, 44.3, V(0.55, Y0 + 0.3, -0.15), hingeP, 1.0, 0.03)); const snap = t < 46.72 ? 0 : t < 46.78 ? seg(t, 46.72, 46.76) : 1 - eOut(seg(t, 46.78, 46.95)); const open = Math.max(snap, eIO(seg(t, 50.9, 51.6)) * 1);
    FLAP.rotation.set(lerp(-2, 0, eOut(seg(t, 43.5, 44.3))), 0, open * 1.45);
    if (t >= 44.6) { SPRING.visible = true; FLAP.updateMatrixWorld(true); const a = V(FX - 0.004, Y0 + 0.066, 0.028); const b = V(0.002, -0.012, 0.028).applyMatrix4(FLAP.matrixWorld); const g = eOut(seg(t, 44.6, 45.2)); setSpring(a, a.clone().lerp(b, g)); }
    if (t >= 44.9) { BTN.visible = true; const press = bump(t, 45.95, 46.85) * 0.0035; L(BTN, fly(t, 44.9, 45.5, V(0.3, Y0 + 0.35, 0.15), V(FX - 0.035, Y0 + 0.066, 0.045), 1.0, 0.02)); BTN.getObjectByName('cap').position.y = 0.007 - press; }
    if (t >= 46.95) { KNOB.visible = true; L(KNOB, fly(t, 46.95, 47.0 + 0.0, V(BX + 0.016, Y0 + 0.066, 0.064), V(BX + 0.016, Y0 + 0.066, 0.064), 1.0, 0)); KNOB.rotation.y = -eIO(seg(t, 47.0, 47.6)) * Math.PI * 2; }
    if (t >= 46.7 && t < 47.0) rays(t, 'lens', 0.9 * bump(t, 46.72, 46.92), 1, V(BX + 0.007, Y0, 0)); }
}
// ---------------------------------------------------------------- STUFE 5: Bildsensor + Display
function stage5(t) {
  if (t >= 51.2) { CHIP.visible = true; L(CHIP, fly(t, 51.25, 52.1, V(-0.4, Y0 + 0.25, 0.2), V(BX + 0.006, Y0, 0), 1.0, 0.03)); CHIP.rotation.set(lerp(2.2, 0, eOut(seg(t, 51.25, 52.1))), 0, 0);
    setSensor(eIO(seg(t, 52.6, 54.6)), t > 54.9 && t < 57.2); sensM.emissiveIntensity = 0.5 + 0.4 * seg(t, 52.6, 54.6); }
  if (t >= 56.85) { DISP.visible = true; L(DISP, fly(t, 56.9, 57.75, V(-0.5, Y0 + 0.2, 0.25), V(BX - 0.006, Y0, 0), 1.0, 0.03)); DISP.rotation.set(0, lerp(-1.6, 0, eOut(seg(t, 56.9, 57.75))), 0);
    DSCREWS.forEach((sc, i) => screwIn(sc, 57.75 + i * 0.12, 0.35, sc.userData.home, V(-1, 0, 0), 0.008, 3));
    if (t < T.pay + 0.3) setScreen(t < 58.35 ? 'off' : 'flame', eOut(seg(t, 58.35, 58.8)));
    else if (t < 63.3) setScreen('cake', Math.exp(-Math.pow((t - 60.45) / 0.12, 2)) * (t > 60.3 ? 1 : 0));
    else setScreen('cakeOut', 0); }
}

// ================================================================ GLOW (genanntes Teil leuchtet kurz)
PLATE.traverse(o => { if (o.material === asphaltM) o.userData.noGlow = true; }); CHIP.traverse(o => { if (o.material === sensM) o.userData.noGlow = true; });
[NEEDLE, LUPE, PLATE, FCAN, FLAP, BTN, CHIP, DISP, CUTTER].forEach(glowify);
const GLOWS = [[NEEDLE, 0.7, 1.5], [CUTTER, 13.5, 14.5], [LUPE, 15.4, 16.5], [PLATE, 24.0, 24.9], [FCAN, 38.3, 39.3], [FLAP, 44.3, 45.3], [BTN, 45.6, 46.4], [CHIP, 51.9, 52.8], [DISP, 57.7, 58.5]];
function glowAt(t) { const acc = new Map(); GLOWS.forEach(([g, a, b]) => { const k = Math.sin(seg(t, a, b) * Math.PI); acc.set(g, Math.max(acc.get(g) || 0, k)); }); acc.forEach((k, g) => setGlow(g, k)); }

// ================================================================ KAMERA (eine durchgehende Fahrt)
const K = (t, p, tg, f, k = 2.1) => ({ t, p: p.map((v, i) => tg[i] + (v - tg[i]) * k), tg, f });
const KEYS = [
  // Stufe 1: Karton fliegt ein, Nadel-Makro, rum nach hinten, Papier + Band, Kerze steigt, Flamme, hinten schwaches Bild, Röntgen-Strahlen
  K(0.0, [0.42, 0.30, 0.52], [0.10, Y0 + 0.02, 0], 46), K(1.2, [0.34, 0.20, 0.14], [0.14, Y0, 0], 36, 1.5), K(2.3, [0.02, 0.32, 0.52], [0.0, Y0, 0], 44),
  K(3.5, [-0.44, 0.25, 0.34], [-0.13, Y0, 0], 42), K(4.6, [-0.30, 0.20, 0.10], [-0.14, Y0, 0], 36, 1.6), K(5.6, [0.18, 0.26, 0.58], [0.22, 0.12, 0], 44),
  K(6.6, [0.52, 0.22, 0.26], [0.32, 0.15, 0], 38), K(7.9, [-0.40, 0.20, 0.17], [-0.14, Y0, 0], 40), K(9.4, [0.10, 0.52, 0.64], [0.10, Y0, 0], 56, 1.25),
  K(10.8, [-0.28, 0.17, 0.09], [-0.14, Y0, 0], 34, 1.6), K(12.2, [-0.36, 0.23, 0.22], [-0.13, Y0, 0], 40),
  // Stufe 2: Cutter (Makro), Lupe fliegt ein, Band, Strahlen bündeln, hell + scharf, Kerze aus, dunkel
  K(13.1, [0.44, 0.25, 0.28], [0.14, Y0, 0], 40), K(14.2, [0.30, 0.18, 0.08], [0.14, Y0, 0], 32, 1.5), K(15.3, [0.50, 0.27, 0.40], [0.15, Y0, 0], 42), K(16.4, [0.36, 0.17, -0.18], [0.15, Y0, 0], 38),
  K(17.6, [0.10, 0.52, 0.64], [0.10, Y0, 0], 56, 1.25), K(19.0, [-0.40, 0.20, 0.16], [-0.14, Y0, 0], 40), K(19.95, [-0.27, 0.17, -0.06], [-0.14, Y0, 0], 34, 1.6), K(20.75, [0.0, 0.42, 0.30], [0.12, Y0, 0], 46, 1.5), K(21.3, [0.56, 0.22, 0.22], [0.34, 0.15, 0], 40), K(22.7, [-0.37, 0.21, 0.20], [-0.14, Y0, 0], 40),
  // Stufe 3: Platte oben, Pinsel, rein, Röntgen Belichtung, raus in Öl, Bild zeigt sich, Uhr
  K(23.9, [-0.06, 0.50, 0.46], [0.0, 0.37, 0], 44), K(25.1, [0.07, 0.40, 0.26], [0.0, 0.37, 0], 36, 1.6), K(26.4, [-0.50, 0.32, 0.30], [-0.16, Y0 + 0.04, 0], 44), K(27.5, [-0.38, 0.21, 0.09], [-0.14, Y0, 0], 38, 1.6),
  K(28.9, [0.10, 0.32, 0.42], [-0.08, Y0, 0], 44), K(30.2, [0.00, 0.22, 0.26], [-0.12, Y0, 0], 38, 1.6), K(31.3, [-0.30, 0.27, 0.36], [-0.34, 0.07, 0], 40), K(32.3, [-0.34, 0.21, 0.19], [-0.35, 0.08, 0], 36, 1.6),
  K(33.5, [-0.28, 0.26, 0.40], [-0.30, 0.23, 0], 40), K(35.1, [-0.23, 0.24, 0.30], [-0.30, 0.23, 0], 36, 1.7),
  // Stufe 4: Röntgen, Film rein, Silber, Verschluss vorne, Knopf-Makro, Klick, Film spult, warten
  K(36.5, [0.18, 0.46, 0.56], [-0.04, Y0, 0], 46), K(38.4, [-0.04, 0.36, 0.34], [-0.12, Y0, 0], 42), K(39.9, [0.02, 0.22, 0.20], [-0.13, Y0, 0], 36, 1.5), K(41.6, [-0.02, 0.26, 0.30], [-0.12, Y0, 0], 40),
  K(43.4, [0.46, 0.27, 0.32], [0.15, Y0, 0], 42), K(44.8, [0.33, 0.30, 0.13], [0.15, Y0 + 0.03, 0], 38, 1.5), K(46.0, [0.24, 0.31, 0.13], [0.11, Y0 + 0.065, 0.03], 32, 1.4), K(46.9, [0.40, 0.20, 0.20], [0.15, Y0, 0], 36),
  K(48.3, [-0.20, 0.31, 0.38], [-0.10, Y0, 0], 42), K(49.9, [0.0, 0.25, 0.22], [-0.13, Y0, 0], 38),
  // Stufe 5: Film raus, Chip rein, Makro auf Pixel (von innen), Zahlen, Display hinten, Foto
  K(51.1, [-0.08, 0.42, 0.46], [-0.10, Y0, 0], 44), K(52.6, [-0.02, Y0 + 0.03, 0.06], [-0.135, Y0, 0], 34, 1.0), K(54.2, [-0.04, Y0 + 0.035, -0.05], [-0.135, Y0, 0], 32, 1.0), K(55.9, [-0.05, Y0 + 0.01, 0.02], [-0.135, Y0, 0], 26, 1.0),
  K(57.2, [-0.46, 0.27, 0.30], [-0.14, Y0, 0], 42), K(58.7, [-0.40, 0.20, 0.10], [-0.145, Y0, 0], 36, 1.7), K(59.5, [-0.42, 0.22, 0.04], [-0.14, Y0, 0], 38),
  // Payoff: über das Display auf den Kuchen
  K(60.4, [-0.52, 0.29, 0.18], [0.08, 0.17, 0], 44), K(61.9, [-0.44, 0.25, -0.12], [0.14, 0.16, 0], 42), K(63.5, [0.06, 0.31, 0.46], [0.30, 0.16, 0], 44),
  // Held
  K(64.6, [-0.36, 0.27, 0.46], [0.0, Y0, 0], 46, 1.75), K(66.2, [0.08, 0.25, 0.56], [0.0, Y0, 0], 44, 1.75), K(67.5, [0.34, 0.23, 0.46], [0.02, Y0, 0], 42, 1.75),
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
function clockOv(g, x, y, r, ang, a, label) { g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(6,30,48,0.72)'; g.beginPath(); g.arc(x, y, r + 14, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ang / 12) * r * 0.5, y - Math.cos(ang / 12) * r * 0.5); g.stroke(); g.strokeStyle = '#ffd21a'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ang) * r * 0.8, y - Math.cos(ang) * r * 0.8); g.stroke(); g.restore(); g.save(); g.globalAlpha = a; txt(g, label, x, y + r + 60, 44, '#ffffff'); g.restore(); }
function heatArrows(g, P, a, t, n = 3, len = 120, col = '#ff8a2a', dir = -1) { g.save(); g.globalAlpha = a; for (let i = 0; i < n; i++) { const k = (t * 1.6 + i / n) % 1; const x = P[0] + (i - (n - 1) / 2) * 70; const y0 = P[1] - dir * 10 + dir * k * 30; arrow(g, x, y0, x, y0 + dir * (len - 30 * Math.sin(k * Math.PI)), col, 11); } g.restore(); }

// ================================================================ OVERLAYS (nur dezente weiße Labels + grafische Hilfen, Nils 05.12.)
const STAGES = [[0, 1, 'LOCHKAMERA', ''], [T.s2, 2, 'LINSE', 'um 1550'], [T.s3, 3, 'FOTOPLATTE', '1826'], [T.s4, 4, 'FILM + VERSCHLUSS', '1888'], [T.s5, 5, 'BILDSENSOR', '1975']];
function label(g, x, y, s, a) { g.save(); g.globalAlpha = a * 0.92; g.font = '600 40px "DejaVu Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s).width + 44; g.fillStyle = 'rgba(8,24,36,0.42)'; g.beginPath(); g.roundRect(x - w / 2, y - 32, w, 64, 32); g.fill(); g.fillStyle = '#ffffff'; g.fillText(s, x, y + 1); g.restore(); }
const fade = (t, a, b, f = 0.25) => seg(t, a, a + f) * (1 - seg(t, b - f, b));
const LABELS = [[0.75, 1.9, 'NADEL'], [3.4, 4.7, 'BACKPAPIER'], [15.5, 16.7, 'LUPE'], [24.3, 25.6, 'ASPHALT'], [30.9, 32.2, 'ÖL'], [38.5, 39.6, 'FILMROLLE'], [44.3, 45.4, 'VERSCHLUSS'], [52.1, 53.2, 'BILDSENSOR']];
function overlay(t) {
  return (g, w, h) => {
    const party = t > T.pay + 0.5 && t < T.hero - 0.2;
    const vg = g.createRadialGradient(w / 2, h * 0.47, h * 0.28, w / 2, h * 0.5, h * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, party ? 'rgba(0,0,0,0.16)' : 'rgba(0,0,0,0.32)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    if (t < T.pay - 0.3) { let s = STAGES[0]; for (const S2 of STAGES) if (t >= S2[0]) s = S2; const pop = 1 + 0.35 * Math.max(0, 1 - (t - s[0]) / 0.35);
      g.save(); g.translate(64, 250); g.scale(pop, pop); g.font = '900 60px "DejaVu Sans", sans-serif'; g.textBaseline = 'middle'; const tx = 'STUFE ' + s[1], tw = g.measureText(tx).width; g.font = '800 32px "DejaVu Sans", sans-serif'; const sw = g.measureText(s[2] + (s[3] ? '  ·  ' + s[3] : '')).width;
      g.fillStyle = 'rgba(6,30,48,0.55)'; g.beginPath(); g.roundRect(-18, -44, Math.max(tw, sw) + 36, 134, 18); g.fill();
      g.font = '900 60px "DejaVu Sans", sans-serif'; g.fillStyle = '#ffd21a'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 12; g.fillText(tx, 0, 2); g.font = '800 32px "DejaVu Sans", sans-serif'; g.fillStyle = '#fff'; g.fillText(s[2], 0, 60); if (s[3]) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillText('  ·  ' + s[3], g.measureText(s[2]).width, 60); } g.restore(); }
    for (const [a, b, s] of LABELS) { const k = fade(t, a, b); if (k > 0) label(g, w / 2, 520, s, k); }
    { const a = fade(t, 33.6, 35.9); if (a > 0) clockOv(g, w - 190, 300, 80, (t - 33.6) * 9, a, '8 STUNDEN'); }
    { const a = fade(t, 41.0, 43.2); if (a > 0) label(g, w / 2, 520, '1/100 SEKUNDE', a); }
    { const a = fade(t, 47.7, 50.5); if (a > 0) clockOv(g, w - 190, 300, 80, (t - 47.7) * 9, a, 'ENTWICKELN'); }
  };
}

// ================================================================ PRO FRAME
// Welt: 0 = Cyan-Studio, 1 = Geburtstagstisch. Übergang = Überblendung zweier Renders mit identischer Kamera
const PBG = new THREE.Color('#9ad8cf');
function setWorld(k) { const b = k > 0.5; PARTY.visible = b; scene.background = b ? PBG : BG; ground.visible = !b; CANDLE.visible = CANDLE.visible && !b;
  key.intensity = b ? 7 : 22; rim.intensity = b ? 5 : 22; fill.intensity = b ? 0.25 : 0.4; hemi.intensity = b ? 0 : 0.45;
  sunB.intensity = b ? 1.5 : 0; bHemi.intensity = b ? 0.9 : 0; scene.environmentIntensity = b ? 0.45 : 0.32; bokeh.uniforms.aperture.value = b ? 0.0012 : 0.0032; }
const worldMix = t => t < 59.65 ? 0 : t < 60.35 ? sm(seg(t, 59.65, 60.35)) : t < 63.95 ? 1 : 1 - sm(seg(t, 63.95, 64.6));
const flashL = new THREE.PointLight('#ffffff', 0, 2, 2); scene.add(flashL);
window.frameCfg = t => {
  const cam = camAt(t); const tg = V(...cam.t); camera.position.fromArray(cam.pos);
  apply(t);
  glowAt(t);
  key.position.copy(tg).add(V(-0.9, 1.3, 1.2)); key.target.position.copy(tg); rim.position.copy(tg).add(V(1.1, 0.8, -1.1)); rim.target.position.copy(tg); fill.position.copy(tg).add(V(1, 0.8, 1.5)); fill.target.position.copy(tg);
  // Payoff: Kuchenkerzen flackern, Blitz beim Knipsen, Auspusten
  const fl = 1 - eIn(seg(t, 63.3, 63.75)); CAKE_FL.forEach((f, i) => { f.visible = fl > 0.01; const k = 0.6 * fl * (1 + 0.08 * Math.sin(t * 25 + i * 1.7)); f.scale.set(0.6 * fl, k, 0.6 * fl); });
  if (t > 63.2 && t < 64.6) CAKE_FL.forEach((f, i) => smokeAt(10 + i * 3, 3, t, V(CX + f.position.x, 0.1 + 0.13, f.position.z), 63.6, 63.9, 0.004, 0.1, '#bfbfc6', 0.35, 0.018));
  flashL.position.set(FX + 0.03, Y0 + 0.08, 0); flashL.intensity = 1.5 * Math.exp(-Math.pow((t - 60.45) / 0.08, 2));
  bokeh.uniforms.focus.value = V(...cam.pos).distanceTo(tg);
  const m = worldMix(t); setWorld(m);
  return { pos: cam.pos, t: cam.t, fov: cam.fov, overlay: overlay(t), mix: m };
};
{ const W = 1080, H = 1920; const oA = document.createElement('canvas'); oA.width = W; oA.height = H; const gA = oA.getContext('2d'); const oB = document.createElement('canvas'); oB.width = W; oB.height = H; const gB = oB.getContext('2d');
  const candleVis = () => CANDLE.visible;
  const draw = (k, ctx) => { const cv = CANDLE.userData.vis; setWorld(k); if (k < 0.5) CANDLE.visible = cv; scene.updateMatrixWorld(true); composer.render(); ctx.filter = window.GRADE || 'none'; ctx.globalAlpha = 1; ctx.drawImage(renderer.domElement, 0, 0); ctx.filter = 'none'; };
  window.renderAt = (cfg) => { camera.fov = cfg.fov || 50; camera.updateProjectionMatrix(); camera.position.fromArray(cfg.pos); camera.up.set(0, 1, 0); camera.lookAt(new THREE.Vector3(...cfg.t));
    CANDLE.userData.vis = cfg.candle;
    const m = cfg.mix || 0;
    if (m <= 0.002) draw(0, gA); else if (m >= 0.998) draw(1, gA);
    else { draw(0, gA); draw(1, gB); gA.globalAlpha = m; gA.drawImage(oB, 0, 0); gA.globalAlpha = 1; }
    if (cfg.overlay) cfg.overlay(gA, W, H);
    return oA.toDataURL('image/jpeg', 0.92); }; }
{ const fc = window.frameCfg; window.frameCfg = t => { const c = fc(t); c.candle = t >= 4.85 && t < T.pay + 0.4; return c; }; }
window.CAMDBG = camAt;
window.VIDEO_READY = true;
