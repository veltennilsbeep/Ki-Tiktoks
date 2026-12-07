// Erfindungen bauen #12 – Der Staubsauger (nacherfunden). Zack-Stil, EINE durchgehende Kamerafahrt ohne Schnitt.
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

// ======================================================================= #12 STAUBSAUGER – Zeiten (Scribe-Wortzeiten, Pausen auf 0,1 s gekürzt, atempo 1,05)
const T = { s2: 10.73, s3: 23.58, s4: 41.22, pay: 56.68, hero: 60.15 };
window.DURATION = 62.55;
const CT = 0.006; // Teppich-Oberkante
const win = (t, a, b, f = 0.3) => seg(t, a, a + f) * (1 - seg(t, b - f, b));
let CAMP = V(0, 0.3, 0.6);
function sparkBurst(t, t0, p, n = 10, sp = 0.2, life = 0.5) { for (let k = 0; k < n; k++) { const s = SPARKS[k % SPARKS.length]; const age = t - t0 - (k % 4) * 0.02; if (age < 0 || age > life) continue; s.visible = true; const a = k * 2.399, el = 0.3 + (k % 5) * 0.18; const v = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)).multiplyScalar(sp * (0.6 + (k % 3) * 0.25)); s.position.copy(p).addScaledVector(v, age).add(V(0, -1.2 * age * age, 0)); s.scale.setScalar(1.2 * (1 - age / life) + 0.1); } }
function puffs(pool, i0, n, t, src, t0, t1, vel, spread, col, op, sz, per = 1.2) { for (let k = 0; k < n; k++) { const s = pool[i0 + k]; const ph = (((t - t0) / per + k / n) % 1 + 1) % 1; const age = ph * per; const born = t - age; if (t < t0 || born < t0 || born > t1) continue; s.visible = true; s.material.color.set(col);
  s.position.copy(src).add(V(Math.sin(k * 2.3) * spread, Math.cos(k * 1.9) * spread * 0.5, Math.cos(k * 1.7) * spread)).addScaledVector(vel, age).add(V(Math.sin(k * 2.3 + age * 3) * spread * age * 3, 0, Math.cos(k * 1.7 + age * 2) * spread * age * 3)); s.scale.setScalar(sz * (0.5 + age * 2.0)); s.material.opacity = op * Math.sin(ph * Math.PI); } }
function uvScale(g, k) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k, uv.getY(i) * k); return g; }

// ---------------------------------------------------------------- Materialien
const [pineM, pineC] = woodMat('#b8864f', '#7a5129', '92,56,24', 71);
const leatherM = procMat({ base: '#6b3f22', spots: 9000, spotSize: 1.3, light: 'rgba(255,210,160,0.08)', dark: 'rgba(20,8,2,0.18)', strength: 2.4, rough: 0.7, seed: 401, rep: [3, 1] }); leatherM.side = THREE.DoubleSide; leatherM.clearcoat = 0.2;
const carpetM = procMat({ base: '#5e1518', spots: 26000, spotSize: 1.1, light: 'rgba(255,200,170,0.10)', dark: 'rgba(0,0,0,0.18)', strength: 4, rough: 0.98, seed: 403,
  extra: (g, w, h) => { g.strokeStyle = 'rgba(236,206,150,0.85)'; g.lineWidth = 14; g.strokeRect(26, 26, w - 52, h - 52); g.strokeStyle = 'rgba(30,50,90,0.8)'; g.lineWidth = 9; g.strokeRect(52, 52, w - 104, h - 104);
    g.fillStyle = 'rgba(236,206,150,0.55)'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const x = 100 + i * (w - 200) / 5, y = 100 + j * (h - 200) / 5; g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 14, y); g.lineTo(x, y + 14); g.lineTo(x - 14, y); g.fill(); } } });
const dustM = procMat({ base: '#5f574d', spots: 9000, spotSize: 1.5, light: 'rgba(255,255,255,0.12)', dark: 'rgba(40,30,20,0.25)', strength: 3, rough: 1, seed: 407 });
const dustB = new THREE.MeshStandardMaterial({ color: '#5a5248', roughness: 1 });
const hankyM = procMat({ base: '#f4f4ef', spots: 3000, spotSize: 1, strength: 1.4, rough: 0.9, seed: 409, extra: (g, w, h) => { g.fillStyle = 'rgba(61,111,208,0.35)'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 22, h); for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 22); } }); hankyM.side = THREE.DoubleSide;
const stringM = phys({ color: '#d8c59a', roughness: 0.9 });
const tinX = procMat({ base: '#b9c0c6', spots: 2000, spotSize: 0.8, strength: 0.6, rough: 0.35, metal: 0.9, seed: 411, rep: [1, 1], extra: (g, w, h) => { for (let k = 0; k < 9; k++) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, h * (0.08 + k * 0.105), w, 5); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, h * (0.08 + k * 0.105) + 5, w, 3); } } });
tinX.transparent = true; tinX.side = THREE.DoubleSide;
const tinLid = procMat({ base: '#aeb5bb', spots: 2000, spotSize: 0.8, strength: 0.6, rough: 0.3, metal: 0.9, seed: 413 }); tinLid.transparent = true;
const motorM = procMat({ base: '#2f6a8a', spots: 8000, spotSize: 0.9, light: 'rgba(255,255,255,0.04)', dark: 'rgba(0,0,0,0.08)', strength: 0.7, rough: 0.35, clear: 0.8, seed: 361 });
const pillowM = procMat({ base: '#f2efe6', spots: 4000, spotSize: 1, strength: 1.6, rough: 0.92, seed: 417, extra: (g, w, h) => { g.fillStyle = 'rgba(70,120,200,0.55)'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 18, h); } }); pillowM.side = THREE.DoubleSide;
const cupBack = phys({ color: '#dff3ff', roughness: 0.06, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.BackSide, clearcoat: 1 });
const cupFront = phys({ color: '#e8f7ff', roughness: 0.04, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.FrontSide, clearcoat: 1 });
const greyPl = procMat({ base: '#4b5056', spots: 3000, spotSize: 0.8, strength: 0.5, rough: 0.4, clear: 0.6, seed: 421 });
const yellowPl = procMat({ base: '#f2b705', spots: 3000, spotSize: 0.8, strength: 0.5, rough: 0.35, clear: 0.7, seed: 423 });
const chipM = procMat({ base: '#f0b93a', spots: 2500, spotSize: 1.2, light: 'rgba(255,240,170,0.2)', dark: 'rgba(150,80,10,0.25)', strength: 2, rough: 0.55, seed: 427 }); chipM.side = THREE.DoubleSide;
const plugM = procMat({ base: '#202124', spots: 2000, spotSize: 0.8, strength: 0.5, rough: 0.5, seed: 429 });
const hoseM = (() => { const S = 128; const hc = canv(S, S, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); for (let x = 0; x < S; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, '#303030'); gr.addColorStop(0.5, '#e0e0e0'); gr.addColorStop(1, '#303030'); g.fillStyle = gr; g.fillRect(x, 0, 16, S); } });
  const n = heightToNormal(hc, 3); n.repeat.set(40, 1); const cc = canv(S, S, g => { g.fillStyle = '#2b2d31'; g.fillRect(0, 0, S, S); for (let x = 0; x < S; x += 16) { g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(x + 6, 0, 4, S); } });
  return phys({ map: ctex(cc, [40, 1]), normalMap: n, normalScale: new THREE.Vector2(1, 1), roughness: 0.55, clearcoat: 0.4, color: '#ffffff' }); })();

// ---------------------------------------------------------------- TEPPICH + STAUB
const CARPET = mk(RB(0.5, CT - 0.001, 0.38, 0.002), carpetM, scene, 0.03, CT / 2 + 0.0005, 0.03); CARPET.castShadow = false;
const FRINGE = []; for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const r = rod(stringM, 0.0011, scene); const z = -0.155 + i * 0.37 / 25; const x = 0.03 + s * 0.25; setRod(r, V(x, 0.002, z), V(x + s * 0.014, 0.0012, z)); r.castShadow = false; FRINGE.push(r); }
const P1 = V(0.18, CT, 0.0), P2 = V(0.17, CT, 0.13);
function makePile(seed) { const g = grp(); const m = mk(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), dustM, g); m.scale.set(0.03, 0.011, 0.024); m.castShadow = false;
  const gr = []; let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 26; i++) { const o = mk(new THREE.BoxGeometry(0.0035, 0.002, 0.003), dustB, g); const a = r() * 6.28, d = 0.02 + r() * 0.03; o.position.set(Math.cos(a) * d, 0.001, Math.sin(a) * d * 0.8); o.rotation.set(r(), r() * 3, r()); o.castShadow = false; gr.push(o); } g.userData.mound = m; g.userData.gr = gr; return g; }
const PILE1 = makePile(3), PILE2 = makePile(9); PILE1.position.copy(P1); PILE2.position.copy(P2);
function setPile(g, k) { g.visible = k > 0.01; const m = g.userData.mound; m.scale.set(0.03 * (0.4 + 0.6 * k), 0.011 * k + 0.0001, 0.024 * (0.4 + 0.6 * k)); g.userData.gr.forEach((o, i) => o.visible = i / g.userData.gr.length < k); }
const GRAINS = []; for (let i = 0; i < 60; i++) { const o = mk(new THREE.BoxGeometry(0.003, 0.002, 0.0026), dustB, scene); o.castShadow = false; GRAINS.push(o); }
const DUSTP = []; for (let i = 0; i < 30; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#8f877b', transparent: true, opacity: 0, depthWrite: false })); s.renderOrder = 7; s.visible = false; scene.add(s); DUSTP.push(s); }
const AIRP = []; for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); s.renderOrder = 7; s.visible = false; scene.add(s); AIRP.push(s); }

// ---------------------------------------------------------------- STUFE 1: BLASEBALG
const CX0 = -0.005, RX = 0.1, RZ = 0.065;
const taper = x => x > -0.02 ? 1 - 0.6 * Math.pow((x + 0.02) / 0.115, 1.4) : 1;
const NO = 44; const OUTL = []; for (let i = 0; i < NO; i++) { const a = i / NO * Math.PI * 2; const x = CX0 + RX * Math.cos(a); OUTL.push([x, RZ * Math.sin(a) * taper(x)]); }
function boardGeo() { const sh = new THREE.Shape(); OUTL.forEach(([x, z], i) => i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)); sh.closePath();
  const hp = [[-0.098, 0.016], [-0.165, 0.014], [-0.172, 0.0], [-0.165, -0.014], [-0.098, -0.016]]; const s2 = new THREE.Shape(); hp.forEach(([x, y], i) => i ? s2.lineTo(x, y) : s2.moveTo(x, y)); s2.closePath();
  const g1 = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 4 }); const g2 = new THREE.ExtrudeGeometry(s2, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2 });
  [g1, g2].forEach(g => { g.rotateX(-Math.PI / 2); uvScale(g, 5); }); g2.translate(0, 0.001, 0); return [g1, g2]; }
const BEL = grp(); const BEL_HOME = V(-0.07, CT + 0.012 + 0.0015, 0.0);
const [bg1, bg2] = boardGeo(); const BOTB = grp(BEL); mk(bg1, pineM, BOTB, 0, -0.012, 0); mk(bg2, pineM, BOTB, 0, -0.012, 0);
const HX = 0.095, HY = 0.009; const TOPP = grp(BEL, HX, HY, 0); const TOPB = grp(TOPP, -HX, 0, 0); mk(bg1, pineM, TOPB); mk(bg2, pineM, TOPB);
// Ventil-Loch + Lederklappe (auf dem oberen Brett)
{ const hole = mk(new THREE.CylinderGeometry(0.011, 0.011, 0.0006, 24), new THREE.MeshStandardMaterial({ color: '#120a05', roughness: 1 }), TOPB, -0.05, 0.0138, 0); hole.castShadow = false; }
const FLAPH = grp(TOPB, -0.066, 0.0138, 0); const FLAP = mk(new THREE.CylinderGeometry(0.016, 0.016, 0.0022, 24), leatherM, FLAPH, 0.016, 0.0011, 0);
for (const z of [-0.008, 0.008]) mk(new THREE.CylinderGeometry(0.0022, 0.0022, 0.0012, 12), brass, FLAPH, -0.003, 0.0012, z);
// Leder-Balg (dynamische Geometrie)
const LM = 6, LN = NO + 1; const lgeo = new THREE.BufferGeometry(); const lpos = new Float32Array(LN * (LM + 1) * 3); const luv = new Float32Array(LN * (LM + 1) * 2);
for (let i = 0; i < LN; i++) for (let j = 0; j <= LM; j++) { const k = i * (LM + 1) + j; luv[k * 2] = i / NO * 6; luv[k * 2 + 1] = j / LM; }
const lidx = []; for (let i = 0; i < NO; i++) for (let j = 0; j < LM; j++) { const a = i * (LM + 1) + j, b = (i + 1) * (LM + 1) + j; lidx.push(a, b, a + 1, b, b + 1, a + 1); }
lgeo.setAttribute('position', new THREE.BufferAttribute(lpos, 3)); lgeo.setAttribute('uv', new THREE.BufferAttribute(luv, 2)); lgeo.setIndex(lidx);
const LEATHER = mk(lgeo, leatherM, BEL); LEATHER.castShadow = false; LEATHER.frustumCulled = false;
function setLeather(ang, grow = 1) { const c = Math.cos(ang), s = Math.sin(ang);
  for (let i = 0; i < LN; i++) { const [ox, oz] = OUTL[i % NO]; const x = CX0 + (ox - CX0) * 0.95, z = oz * 0.95; const nx = (ox - CX0) / RX, nz = oz / RZ; const nl = Math.hypot(nx, nz) || 1;
    const dx = x - HX; const tx = HX + dx * c, ty = HY - dx * s - 0.0005; const gap = Math.max(0.001, ty - 0.0005);
    for (let j = 0; j <= LM; j++) { const u = j / LM; const bx = lerp(x, tx, u), by = lerp(0.0005, ty, u); const bulge = (j % 2 ? 0.32 : 0.04) * gap * (0.4 + 0.6 * Math.min(1, gap / 0.03)) + 0.12 * gap * Math.sin(u * Math.PI);
      const k = (i * (LM + 1) + j) * 3; lpos[k] = bx + nx / nl * bulge; lpos[k + 1] = by; lpos[k + 2] = z + nz / nl * bulge; } }
  lgeo.attributes.position.needsUpdate = true; lgeo.computeVertexNormals(); lgeo.setDrawRange(0, Math.floor(NO * cl(grow)) * LM * 6); LEATHER.visible = grow > 0.01; }
// Messing-Nägel auf dem oberen Brett
const TACK_I = [5, 11, 17, 27, 33, 39]; const TACKS = TACK_I.map(i => { const [ox, oz] = OUTL[i]; const p = V(CX0 + (ox - CX0) * 0.9, 0.0135, oz * 0.86); const g = grp(TOPB); mk(new THREE.SphereGeometry(0.0032, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), brass, g); const sh = rod(steel, 0.0008, g); setRod(sh, V(0, 0, 0), V(0, -0.009, 0)); g.traverse(o => o.castShadow = false); return { g, p, o: V(ox - CX0, 0, oz).normalize() }; });
const HIT = [1.45, 1.74, 2.03, 2.32, 2.61, 2.9];
// Hammer (Ursprung = Handgelenk, Stiel entlang +x, Kopf senkrecht, Schlagfläche unten bei (HL,0,0))
const HL = 0.15; const HAMMER = grp();
{ const hd = grp(HAMMER, HL, 0, 0); mk(new THREE.CylinderGeometry(0.0095, 0.0095, 0.03, 20), steel, hd, 0, 0.017, 0); mk(new THREE.CylinderGeometry(0.0105, 0.0105, 0.004, 20), chrome, hd, 0, 0.002, 0);
  mk(RB(0.02, 0.016, 0.018, 0.003), steel, hd, 0, 0.03, 0); for (const s of [-1, 1]) { const c = mk(RB(0.006, 0.036, 0.006, 0.002), steel, hd, 0.0, 0.05, s * 0.005); c.rotation.x = s * 0.1; }
  const hdl = rod(pineC, 0.0055, HAMMER); setRod(hdl, V(-0.03, 0.017, 0), V(HL - 0.008, 0.017, 0)); const gr = rod(rubberM, 0.0068, HAMMER); setRod(gr, V(-0.035, 0.017, 0), V(0.04, 0.017, 0)); }
// Messingdüse (Achse +x)
const NOZ = grp(); { const c = mk(new THREE.CylinderGeometry(0.0045, 0.012, 0.062, 28), brass, NOZ, 0, 0.031, 0); const th = mk(new THREE.CylinderGeometry(0.0128, 0.0128, 0.012, 28), brass, NOZ, 0, 0.004, 0); for (let i = 0; i < 4; i++) mk(new THREE.TorusGeometry(0.0128, 0.0009, 6, 28), brass, NOZ, 0, 0.0005 + i * 0.0025, 0).rotation.x = Math.PI / 2; mk(new THREE.TorusGeometry(0.0048, 0.0011, 8, 20), brass, NOZ, 0, 0.0615, 0).rotation.x = Math.PI / 2; }
const NOZ_ROT = E(0, 0, -Math.PI / 2 - 0.08); const NOZ_LOCAL = V(0.083, 0.0045, 0); // im BEL-System
const nozTip = () => W2(NOZ, 0, 0.064, 0), nozAxis = () => V(0, 1, 0).applyQuaternion(NOZ.getWorldQuaternion(new THREE.Quaternion()));
// Taschentuch-Kappe + Schnur
const HANKY = grp(); { const pr = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pr.push(new THREE.Vector2(0.0058 + u * 0.007 + Math.pow(u, 3) * 0.006, 0.006 - u * 0.03)); } const lg = new THREE.LatheGeometry(pr, 40); const p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x); const w = Math.max(0, -y - 0.006) * 0.35 * Math.sin(a * 7); p.setXYZ(i, x * (1 + w * 10), y + Math.abs(Math.sin(a * 2)) * Math.max(0, -y - 0.012) * 0.4, z * (1 + w * 10)); } lg.computeVertexNormals();
  const cap = mk(lg, hankyM, HANKY); cap.castShadow = false; const top = mk(new THREE.SphereGeometry(0.006, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), hankyM, HANKY, 0, 0.006, 0); }
const STRING = mk(new THREE.TorusGeometry(0.0075, 0.0011, 6, 28), stringM, scene); STRING.castShadow = false;
// Bodendüse
const FNOZ = grp(); { mk(RB(0.026, 0.014, 0.07, 0.004), greyPl, FNOZ, 0, 0.007, 0); mk(RB(0.004, 0.003, 0.064, 0.001), rubberM, FNOZ, 0.012, 0.0015, 0); mk(RB(0.004, 0.003, 0.064, 0.001), rubberM, FNOZ, -0.012, 0.0015, 0);
  for (let i = 0; i < 10; i++) { const b = mk(new THREE.BoxGeometry(0.0015, 0.004, 0.0015), new THREE.MeshStandardMaterial({ color: '#d9b860', roughness: 0.8 }), FNOZ, -0.009, -0.0005, -0.03 + i * 0.0066); b.castShadow = false; }
  const nk = mk(new THREE.CylinderGeometry(0.0085, 0.009, 0.026, 20), greyPl, FNOZ, -0.004, 0.022, 0); nk.rotation.z = 0.5; mk(new THREE.TorusGeometry(0.009, 0.0014, 6, 20), yellowPl, FNOZ, -0.0095, 0.032, 0).rotation.set(Math.PI / 2, 0.5, 0); }
const fnozNeck = () => W2(FNOZ, -0.011, 0.034, 0), fnozDir = () => V(-Math.sin(0.5), Math.cos(0.5), 0).applyQuaternion(FNOZ.quaternion);

// ---------------------------------------------------------------- Schlauch (dynamisch)
const HOSE = mk(new THREE.BufferGeometry(), hoseM, scene); HOSE.castShadow = true;
function setHose(A, dA, B, dB, u0 = 0, u1 = 1) { const d = A.distanceTo(B); const c = new THREE.CubicBezierCurve3(A, A.clone().addScaledVector(dA, d * 0.45).add(V(0, 0.02, 0)), B.clone().addScaledVector(dB, d * 0.5), B);
  const pts = []; for (let i = 0; i <= 40; i++) { const u = lerp(u0, u1, i / 40); const p = c.getPoint(u); if (p.y < CT + 0.0072) p.y = CT + 0.0072; pts.push(p); }
  HOSE.geometry.dispose(); HOSE.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.0068, 10, false); HOSE.visible = u1 - u0 > 0.01; }

// ---------------------------------------------------------------- STUFE 3: Dose + Motor + Lüfterrad + Kissenbezug
const CC = V(-0.07, CT, -0.02), CR = 0.055, CH = 0.13; const CAN = grp(); const INL_A = Math.PI * 0.3;
{ const side = mk(new THREE.CylinderGeometry(CR, CR, CH, 40, 1, true), tinX, CAN, 0, CH / 2, 0); side.castShadow = true; mk(new THREE.CylinderGeometry(CR, CR, 0.003, 40), tinLid, CAN, 0, 0.0015, 0);
  for (const y of [0.002, CH - 0.002]) mk(new THREE.TorusGeometry(CR, 0.0022, 8, 40), tinLid, CAN, 0, y, 0).rotation.x = Math.PI / 2;
  const st = grp(CAN, Math.sin(INL_A) * CR, 0.035, Math.cos(INL_A) * CR); st.rotation.y = INL_A; const s1 = mk(new THREE.CylinderGeometry(0.0085, 0.0085, 0.026, 20), tinLid, st, 0, 0, 0.012); s1.rotation.x = Math.PI / 2; mk(new THREE.TorusGeometry(0.0088, 0.0015, 6, 20), brass, st, 0, 0, 0.022);
  for (let i = 0; i < 6; i++) { const v = mk(RB(0.003, 0.03, 0.004, 0.001), blackM, CAN, 0, 0.09, 0); const a = Math.PI + 0.25 * (i - 2.5); v.position.set(Math.sin(a) * (CR + 0.0005), 0.095, Math.cos(a) * (CR + 0.0005)); v.rotation.y = a; } }
const canInlet = () => W2(CAN, Math.sin(INL_A) * (CR + 0.026), 0.035, Math.cos(INL_A) * (CR + 0.026)), canInDir = () => V(Math.sin(INL_A), 0, Math.cos(INL_A));
const MOTOR = grp(); { const b = mk(new THREE.CylinderGeometry(0.026, 0.026, 0.05, 28), motorM, MOTOR, 0, 0.031, 0); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; mk(new THREE.BoxGeometry(0.003, 0.04, 0.004), motorM, MOTOR, Math.cos(a) * 0.027, 0.031, Math.sin(a) * 0.027).rotation.y = -a; }
  mk(RB(0.078, 0.004, 0.03, 0.0015), castIron, MOTOR, 0, 0.004, 0); mk(new THREE.CylinderGeometry(0.02, 0.02, 0.006, 24), castIron, MOTOR, 0, 0.058, 0); const sh = rod(chrome, 0.0022, MOTOR); setRod(sh, V(0, 0.06, 0), V(0, 0.098, 0)); }
const MSCREWS = [-0.031, 0.031].map(x => { const s = makeScrew(0.008, 0.003, zinc); scene.add(s); return { s, x }; });
const FAN = grp(); { mk(new THREE.CylinderGeometry(0.009, 0.009, 0.01, 20), steel, FAN); mk(new THREE.CylinderGeometry(0.043, 0.043, 0.0015, 36), steel, FAN, 0, -0.005, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const g = grp(FAN, 0, 0, 0); g.rotation.y = a; const bl = mk(RB(0.03, 0.012, 0.0016, 0.0006), steel, g, 0.026, 0.001, 0); bl.rotation.y = 0.5; } }
const NUT = mk(new THREE.CylinderGeometry(0.0045, 0.0045, 0.004, 6), zinc, scene);
const LID = grp(); { mk(new THREE.CylinderGeometry(CR + 0.002, CR + 0.002, 0.004, 40), tinLid, LID, 0, 0.002, 0); mk(new THREE.TorusGeometry(CR + 0.002, 0.002, 8, 40), tinLid, LID, 0, 0.003, 0).rotation.x = Math.PI / 2; mk(new THREE.CylinderGeometry(0.012, 0.012, 0.022, 24), tinLid, LID, 0, 0.015, 0); mk(new THREE.TorusGeometry(0.012, 0.0015, 6, 24), brass, LID, 0, 0.026, 0).rotation.x = Math.PI / 2; }
const CABLE_C = polyCurve([V(CC.x - CR + 0.002, CT + 0.02, CC.z - 0.01), V(CC.x - CR - 0.03, CT + 0.008, CC.z - 0.01), V(-0.2, CT + 0.0035, 0.05), V(-0.21, CT + 0.0035, 0.12)], 0.02); const CABLE = growTube(CABLE_C, 120, 0.0026, clothM, scene, 6);
const PLUG = grp(); { mk(RB(0.016, 0.03, 0.016, 0.004), plugM, PLUG); for (const s of [-1, 1]) { const p = rod(chrome, 0.0018, PLUG); setRod(p, V(s * 0.0045, 0.014, 0), V(s * 0.0045, 0.03, 0)); } }
const PILLOW = grp(); { const g = new THREE.SphereGeometry(1, 32, 20); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const pinch = y < -0.6 ? (1 - (-(y) - 0.6) / 0.4 * 0.85) : 1; p.setXYZ(i, x * pinch * (1 + 0.04 * Math.sin(y * 9 + x * 4)), y, z * pinch * 0.7); } g.computeVertexNormals(); const m = mk(g, pillowM, PILLOW, 0, 1, 0); PILLOW.userData.m = m; }
const PTIE = mk(new THREE.TorusGeometry(0.0128, 0.0018, 6, 24), stringM, scene); PTIE.castShadow = false;

// ---------------------------------------------------------------- STUFE 4: Zyklon-Becher
const ZY0 = CT + CH + 0.004, ZH = 0.13, ZR = 0.05, ZIN_A = Math.PI * 0.32; const CUP = grp();
{ const b = mk(new THREE.CylinderGeometry(ZR, ZR, ZH, 48, 1, true), cupBack, CUP, 0, ZH / 2, 0); b.renderOrder = 2; b.castShadow = false; const f = mk(new THREE.CylinderGeometry(ZR, ZR, ZH, 48, 1, true), cupFront, CUP, 0, ZH / 2, 0); f.renderOrder = 9; f.castShadow = false;
  mk(new THREE.CylinderGeometry(ZR + 0.003, ZR + 0.003, 0.008, 48), greyPl, CUP, 0, 0.004, 0); mk(new THREE.CylinderGeometry(ZR + 0.003, ZR + 0.003, 0.012, 48), greyPl, CUP, 0, ZH - 0.002, 0); mk(new THREE.TorusGeometry(ZR + 0.003, 0.0016, 6, 48), yellowPl, CUP, 0, ZH - 0.008, 0).rotation.x = Math.PI / 2;
  const vt = mk(new THREE.CylinderGeometry(0.013, 0.013, ZH - 0.02, 24, 1, true), cupFront, CUP, 0, ZH / 2, 0); vt.renderOrder = 9;
  const st = grp(CUP, Math.sin(ZIN_A) * ZR, ZH - 0.03, Math.cos(ZIN_A) * ZR); st.rotation.y = ZIN_A + Math.PI / 2; const s1 = mk(new THREE.CylinderGeometry(0.0085, 0.0085, 0.03, 20), yellowPl, st, 0, 0, 0.012); s1.rotation.x = Math.PI / 2; }
const cupInlet = () => W2(CUP, Math.sin(ZIN_A) * ZR + Math.sin(ZIN_A + Math.PI / 2) * 0.027, ZH - 0.03, Math.cos(ZIN_A) * ZR + Math.cos(ZIN_A + Math.PI / 2) * 0.027), cupInDir = () => V(Math.sin(ZIN_A + Math.PI / 2), 0, Math.cos(ZIN_A + Math.PI / 2));
const DLAYER = mk(new THREE.CylinderGeometry(ZR - 0.003, ZR - 0.003, 1, 40), dustM, CUP, 0, 0, 0); DLAYER.castShadow = false;
const CLAYER = mk(new THREE.CylinderGeometry(ZR - 0.004, ZR - 0.004, 1, 40), chipM, CUP, 0, 0, 0); CLAYER.castShadow = false;
const BEADS = []; for (let i = 0; i < 70; i++) { const o = mk(new THREE.BoxGeometry(0.0034, 0.0022, 0.003), new THREE.MeshBasicMaterial({ color: '#9b948a' }), scene); o.castShadow = false; o.renderOrder = 5; BEADS.push(o); }
const SWIRL = []; for (let i = 0; i < 4; i++) { const tr = mk(new THREE.TorusGeometry(1, 0.06, 6, 64, Math.PI * 1.3), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), scene); tr.castShadow = false; tr.renderOrder = 6; SWIRL.push(tr); }
// Prototypen-Wand
const PROTO_N = 7 * 10; const PROTO = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.04, 0.034, 0.11, 20), phys({ color: '#ffffff', roughness: 0.25, clearcoat: 0.8, transparent: true, opacity: 0.85 }), PROTO_N); scene.add(PROTO); PROTO.castShadow = true;
const PROTO_P = []; { const cols = ['#f2b705', '#c7cdd3', '#7fb8e6', '#e0603a', '#9ccf6a', '#b98be0']; let s = 5; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let row = 0; row < 7; row++) for (let c = 0; c < 10; c++) { const x = -0.62 + c * 0.13 + (row % 2) * 0.065, z = -0.28 - row * 0.16; PROTO_P.push({ p: V(x, 0, z), d: Math.hypot(x + 0.07, z) + r() * 0.15, h: 0.8 + r() * 0.5 }); PROTO.setColorAt(PROTO_P.length - 1, new THREE.Color(cols[Math.floor(r() * cols.length)])); } }
const _m4 = new THREE.Matrix4();

// ---------------------------------------------------------------- PAYOFF: Wohnzimmer am Filmabend
const ROOM = grp(); ROOM.visible = false;
const lampL = new THREE.PointLight('#ffb36b', 0, 3, 1.6); lampL.position.set(-0.55, 0.9, -0.35); scene.add(lampL); const tvL = new THREE.PointLight('#7fb4ff', 0, 3, 1.6); tvL.position.set(0.7, 0.35, 0.4); scene.add(tvL); const rHemi = new THREE.HemisphereLight('#ffd2a0', '#3a2a1c', 0); scene.add(rHemi);
{ const [fl] = woodMat('#8a5a34', '#4e301a', '60,34,16', 431); fl.map.repeat.set(6, 6); fl.normalMap.repeat.set(6, 6); fl.roughnessMap.repeat.set(6, 6); const floor = mk(new THREE.PlaneGeometry(4, 4), fl, ROOM, 0, -0.0005, 0); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  const sofaM = procMat({ base: '#3f6f73', spots: 20000, spotSize: 1, light: 'rgba(255,255,255,0.07)', dark: 'rgba(0,0,0,0.16)', strength: 3, rough: 0.95, seed: 433, rep: [3, 3] });
  const so = grp(ROOM, -0.05, 0, -0.62); mk(RB(1.7, 0.24, 0.8, 0.05), sofaM, so, 0, 0.17, 0); for (const x of [-0.42, 0.42]) mk(RB(0.82, 0.14, 0.7, 0.06), sofaM, so, x, 0.35, 0.04); mk(RB(1.7, 0.5, 0.2, 0.07), sofaM, so, 0, 0.55, -0.3); for (const s of [-1, 1]) mk(RB(0.18, 0.42, 0.8, 0.07), sofaM, so, s * 0.86, 0.33, 0);
  for (const [x, z] of [[-0.78, 0.32], [0.78, 0.32], [-0.78, -0.32], [0.78, -0.32]]) mk(new THREE.CylinderGeometry(0.02, 0.015, 0.05, 10), woodDark, so, x, 0.025, z);
  const cush = procMat({ base: '#e8b04a', spots: 9000, spotSize: 1, strength: 2, rough: 0.95, seed: 435 }); const c1 = mk(RB(0.36, 0.34, 0.12, 0.06), cush, so, -0.5, 0.56, -0.12); c1.rotation.set(-0.25, 0.2, 0.1);
  const bowl = grp(ROOM, 0.32, 0.42, -0.5); mk(new THREE.SphereGeometry(0.09, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), phys({ color: '#e8e4dc', roughness: 0.3, clearcoat: 0.8, side: THREE.DoubleSide }), bowl, 0, 0.09, 0);
  for (let i = 0; i < 14; i++) { const ch = mk(new THREE.SphereGeometry(0.028, 10, 6, 0, Math.PI * 2, 0, 0.6), chipM, bowl, (rnd() - 0.5) * 0.09, 0.075 + rnd() * 0.02, (rnd() - 0.5) * 0.09); ch.rotation.set(rnd() * 2, rnd() * 3, rnd()); }
  const wallM = procMat({ base: '#d9cbb6', spots: 6000, spotSize: 1.4, strength: 1, rough: 0.9, seed: 437, rep: [4, 2] }); mk(new THREE.PlaneGeometry(5, 2.6), wallM, ROOM, 0, 1.3, -1.1);
  const wc = canv(256, 320, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#24305e'); gr.addColorStop(0.6, '#c0667a'); gr.addColorStop(1, '#f2a25c'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1430'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 20) g.lineTo(x, h - 50 - ((x * 13) % 70)); g.lineTo(w, h); g.fill(); g.fillStyle = 'rgba(255,220,140,0.9)'; for (let k = 0; k < 30; k++) g.fillRect(rnd() * w, h - 30 - rnd() * 60, 3, 4); });
  const wnd = mk(new THREE.PlaneGeometry(0.62, 0.82), new THREE.MeshBasicMaterial({ map: ctex(wc) }), ROOM, 0.75, 1.25, -1.095); wnd.castShadow = false; const fr = phys({ color: '#f2f2f0', roughness: 0.5 }); for (const [x, y, w, h] of [[0.75, 1.67, 0.68, 0.04], [0.75, 0.83, 0.68, 0.04], [0.42, 1.25, 0.04, 0.88], [1.08, 1.25, 0.04, 0.88], [0.75, 1.25, 0.025, 0.82]]) mk(RB(w, h, 0.04, 0.004), fr, ROOM, x, y, -1.08);
  const pic = canv(256, 192, (g, w, h) => { g.fillStyle = '#2a4a6a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8c46a'; g.beginPath(); g.arc(70, 60, 26, 0, 7); g.fill(); g.fillStyle = '#3f7a5a'; g.beginPath(); g.moveTo(0, h); g.lineTo(90, 90); g.lineTo(170, 150); g.lineTo(220, 100); g.lineTo(w, h); g.fill(); }); mk(RB(0.5, 0.38, 0.02, 0.004), woodDark, ROOM, -0.55, 1.35, -1.09); mk(new THREE.PlaneGeometry(0.44, 0.32), new THREE.MeshStandardMaterial({ map: ctex(pic), roughness: 0.6 }), ROOM, -0.55, 1.35, -1.078);
  const lamp = grp(ROOM, -0.62, 0, -0.32); mk(new THREE.CylinderGeometry(0.1, 0.12, 0.02, 24), blackM, lamp, 0, 0.01, 0); const pole = rod(brass, 0.008, lamp); setRod(pole, V(0, 0.02, 0), V(0, 0.95, 0)); const shade = mk(new THREE.CylinderGeometry(0.1, 0.16, 0.18, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#f6e3c0', emissive: '#ffc27a', emissiveIntensity: 0.9, side: THREE.DoubleSide, roughness: 0.8 }), lamp, 0, 0.98, 0); shade.castShadow = false;
  const plantPot = grp(ROOM, 0.62, 0, -0.42); mk(new THREE.CylinderGeometry(0.1, 0.08, 0.2, 20), procMat({ base: '#c4643a', spots: 3000, spotSize: 1, strength: 1.5, rough: 0.8, seed: 439 }), plantPot, 0, 0.1, 0); const leafM = phys({ color: '#3f8a3a', roughness: 0.5, side: THREE.DoubleSide }); for (let i = 0; i < 14; i++) { const lf = mk(new THREE.SphereGeometry(0.06, 10, 6), leafM, plantPot, 0, 0.3 + rnd() * 0.25, 0); lf.scale.set(0.35, 0.08, 1.4); lf.rotation.set(0.6 + rnd() * 0.5, i * 2.4, 0); lf.position.set(Math.sin(i * 2.4) * 0.07, 0.28 + rnd() * 0.3, Math.cos(i * 2.4) * 0.07); } }
const CHIPS = []; { let s = 17; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 16; i++) { const R = 0.019 + r() * 0.007; const g = new THREE.SphereGeometry(R, 12, 6, 0, Math.PI * 2, 0, 0.5 + r() * 0.25); g.translate(0, -R, 0); g.scale(1, 1, 0.8); const m = mk(g, chipM, scene); m.castShadow = false; const u = i / 15; const x = lerp(0.12, 0.27, u) + (r() - 0.5) * 0.03; const z = 0.12 + (r() - 0.5) * 0.08 + Math.sin(u * 5) * 0.02; CHIPS.push({ m, p: V(x, CT + 0.0005, z), r: [Math.PI + (r() - 0.5) * 0.4, r() * 6, (r() - 0.5) * 0.4] }); } }

ground.position.y = 0;
// ================================================================ ZUSTAND PRO FRAME
const ALL = [BEL, HAMMER, NOZ, HANKY, STRING, FNOZ, HOSE, CAN, MOTOR, FAN, NUT, LID, CABLE, PLUG, PILLOW, PTIE, CUP, DLAYER, CLAYER, PROTO, PILE1, PILE2, ...BEADS, ...SWIRL, ...GRAINS, ...MSCREWS.map(m => m.s), ...CHIPS.map(c => c.m)];
let curT = 0; const L = (o, v) => o.position.copy(v);
function screwIn(sc, t0, dur, home, axis, travel = 0.01, turns = 6) { const t = curT; sc.visible = t >= t0 - 0.3; if (!sc.visible) return; const ax = axis.clone().normalize();
  const qa = qFromTo(V(0, -1, 0), ax.clone().multiplyScalar(-1)); const u = seg(t, t0, t0 + dur); const pre = seg(t, t0 - 0.3, t0);
  sc.position.copy(home).addScaledVector(ax, travel * (1 - eIO(u)) + 0.05 * (1 - eOut(pre))); sc.quaternion.copy(qa).multiply(E(0, -eIO(u) * turns * Math.PI * 2, 0)); }
// Balg-Öffnung (Winkel des oberen Bretts)
function pumpPh(t) { const f = x => x < 21.0 ? 0 : x < 23.4 ? lerp(1.3, 3.2, sm(seg(x, 21.0, 23.0))) : 0; let s = 0; const dt = 1 / 60; for (let x = 21.0; x < Math.min(t, 23.4); x += dt) s += f(x) * dt; return s; }
function belAng(t) {
  if (t < 3.3) return 0.0; if (t < 5.5) return 0.3 * eIO(seg(t, 3.35, 4.3)); if (t < 13.1) return lerp(0.3, 0.035, eOut(seg(t, 5.55, 5.95)));
  if (t < 21.0) return lerp(0.035, 0.3, eIO(seg(t, 13.15, 14.3))) - 0.12 * bump(t, 16.0, 16.4) * 0; // Saugen = Aufziehen
  if (t < 23.5) { const ph = pumpPh(t); return 0.17 + 0.13 * Math.cos(ph * Math.PI * 2) * (1 - 0.3 * seg(t, 23.0, 23.4)); }
  return 0.17 + 0.13 * Math.cos(pumpPh(23.4) * Math.PI * 2); }
// Motor-Drehzahl (U/s) für das Lüfterrad
const fanSpeed = t => { let s = 0; if (t > 28.6 && t < 41.9) s = 9 * sm(seg(t, 28.6, 29.2)) * (1 - 0.55 * sm(seg(t, 38.4, 40.6))) * (1 - sm(seg(t, 41.4, 41.9))); if (t > 45.9) s = 9 * sm(seg(t, 45.9, 46.5)); return s; };
const REV = []; { let s = 0; const dt = 1 / 120; for (let i = 0; i <= 64 * 120; i++) { REV.push(s); s += fanSpeed(i * dt) * dt; } }
const rev = t => { const x = Math.max(0, t) * 120; const i = Math.min(REV.length - 2, Math.floor(x)); return lerp(REV[i], REV[i + 1], x - i); };
const suction = t => { if (t < 28.7) return 0; if (t < 41.5) return 1 - 0.8 * eIO(seg(t, 38.3, 40.7)); if (t < 45.9) return 0.2 * (1 - seg(t, 41.5, 42)); return eIO(seg(t, 46.0, 46.8)); };
const pile2 = t => 1 - 0.12 * eIO(seg(t, 21.3, 23.2)) - 0.38 * eIO(seg(t, 31.0, 37.8)) - 0.5 * eIO(seg(t, 46.4, 49.0));

function apply(t) {
  curT = t; ALL.forEach(o => o.visible = false); SMOKE.forEach(s => s.visible = false); DUSTP.forEach(s => s.visible = false); AIRP.forEach(s => s.visible = false); SPARKS.forEach(s => s.visible = false);
  stage1(t); stage2(t); stage3(t); stage4(t); payoff(t); hoseAt(t);
}
// ---------------------------------------------------------------- STUFE 1 + 2 (Blasebalg)
function stage1(t) {
  if (t < 24.9) { BEL.visible = true; const away = eIn(seg(t, 24.0, 24.85)); L(BEL, BEL_HOME.clone().add(V(-0.25 * away, 0.35 * away, -0.25 * away))); BEL.rotation.set(-0.6 * away, 0.8 * away, 0.5 * away);
    // Bretter fliegen ab Bild 1 ein
    const bIn = seg(t, -0.3, 0.38), tIn = seg(t, 0.05, 0.7); BOTB.position.copy(V(0.18, -0.12, 0.2).multiplyScalar(1 - eOut(bIn))); BOTB.rotation.set((1 - eOut(bIn)) * 0.9, (1 - eOut(bIn)) * 0.6, 0);
    const ang = belAng(t); TOPP.position.set(HX, HY, 0).add(V(-0.15, 0.2, 0.12).multiplyScalar(1 - eOut(tIn))); TOPP.rotation.set((1 - eOut(tIn)) * -0.8, (1 - eOut(tIn)) * 0.5, -ang - (1 - eOut(tIn)) * 0.4);
    BOTB.visible = t > -0.3; TOPP.visible = t > 0.05;
    setLeather(ang, eIO(seg(t, 0.55, 1.35)));
    // Lederklappe dreht um (11.4–12.6)
    FLAPH.rotation.z = Math.PI * eIO(seg(t, 11.45, 12.4)); FLAP.position.y = 0.0011 + 0.004 * bump(t, 11.45, 12.4);
    TACKS.forEach((k, i) => { const h = HIT[i]; k.g.visible = t > h - 0.45; const arr = eOut(seg(t, h - 0.45, h - 0.2)), sink = eOut(seg(t, h - 0.02, h + 0.03)); k.g.position.copy(k.p).add(V(0, 0.0045 * (1 - sink) + 0.05 * (1 - arr), 0)).addScaledVector(k.o, 0.06 * (1 - arr)); }); }
  // Hammer (senkrechte Schläge)
  if (t > 0.9 && t < 3.6) { HAMMER.visible = true; BEL.updateMatrixWorld(true); const tackW = i => W2(TOPB, TACKS[i].p.x, TACKS[i].p.y, TACKS[i].p.z); const outW = i => TACKS[i].o.clone();
    const pivOf = i => tackW(i).addScaledVector(outW(i), HL), yawOf = i => Math.atan2(outW(i).z, -outW(i).x);
    let piv, yaw, a; if (t < HIT[0]) { const u = eOut(seg(t, 0.9, 1.25)); piv = pivOf(0).add(V(0.15, 0.2, 0.2).multiplyScalar(1 - u)); yaw = yawOf(0); a = t < 1.22 ? 0.7 : 0.7 * (1 - eIn(seg(t, 1.22, HIT[0]))); }
    else if (t > HIT[5]) { const u = eIn(seg(t, HIT[5] + 0.08, 3.55)); piv = pivOf(5).add(V(0.1, 0.3, 0.2).multiplyScalar(u)); yaw = yawOf(5); a = 0.6 * sm(seg(t, HIT[5], HIT[5] + 0.2)); }
    else { let i = 0; while (i < 4 && t >= HIT[i + 1]) i++; const u = seg(t, HIT[i], HIT[i + 1]); const mv = eIO(seg(t, HIT[i] + 0.04, HIT[i + 1] - 0.08)); piv = pivOf(i).lerp(pivOf(i + 1), mv); let y0 = yawOf(i), y1 = yawOf(i + 1); while (y1 - y0 > Math.PI) y1 -= 2 * Math.PI; while (y1 - y0 < -Math.PI) y1 += 2 * Math.PI; yaw = lerp(y0, y1, mv);
      a = u < 0.45 ? 0.7 * sm(u / 0.45) : 0.7 * (1 - eIn((u - 0.45) / 0.55)); }
    L(HAMMER, piv); HAMMER.rotation.set(0, yaw, a);
    HIT.forEach((h, i) => { if (Math.abs(t - h) < 0.12) sparkBurst(t, h, tackW(i).add(V(0, 0.004, 0)), 6, 0.1, 0.22); }); }
  // Düse schraubt sich ein (3.0–4.4)
  if (t > 2.95 && t < 24.9) { NOZ.visible = true; BEL.updateMatrixWorld(true); const u = seg(t, 3.0, 3.6), sc = seg(t, 3.6, 4.4); const loc = NOZ_LOCAL.clone().add(V(0.12 * (1 - eOut(u)) + 0.012 * (1 - eIO(sc)), 0.06 * (1 - eOut(u)), 0));
    const q = NOZ_ROT.clone().multiply(E(0, -eIO(sc) * Math.PI * 6, 0)); const m = new THREE.Matrix4().compose(loc, q, V(1, 1, 1)); m.premultiply(BEL.matrixWorld); m.decompose(NOZ.position, NOZ.quaternion, NOZ.scale); }
  // Staubhaufen 1: wird weggepustet (6.0–7.4), Staub fliegt in die Kamera (8.9–10.4)
  const blown = eIO(seg(t, 6.15, 7.2)); if (t < 8) setPile(PILE1, 1 - blown);
  if (t > 5.6 && t < 7.4) { BEL.updateMatrixWorld(true); const tip = nozTip(); puffs(AIRP, 0, 10, t, tip, 5.6, 6.6, nozAxis().multiplyScalar(0.12), 0.004, '#ffffff', 0.35, 0.012, 0.8); }
  if (t > 6.1 && t < 10.9) DUSTP.forEach((s, k) => { const st = 6.15 + (k % 10) * 0.06; const age = t - st; if (age < 0) return; s.visible = true;
      const cloud = P1.clone().add(V(0.06 + Math.sin(k * 2.1) * 0.03, 0.05 + (k % 5) * 0.012, Math.cos(k * 1.7) * 0.04)); const p0 = P1.clone().add(V(Math.sin(k) * 0.01, 0.004, Math.cos(k) * 0.01)); let p = p0.clone().lerp(cloud, eOut(cl(age / 1.4)));
      const fl = eIn(seg(t, 8.9 + (k % 6) * 0.08, 10.5)); const tgt = CAMP.clone().add(V(Math.sin(k * 3.1) * 0.05, Math.cos(k * 2.3) * 0.05, Math.sin(k * 1.3) * 0.05)); p.lerp(tgt, fl * 0.72);
      s.position.copy(p); s.scale.setScalar(0.03 + 0.05 * eOut(cl(age / 1.5)) + 0.06 * fl); s.material.opacity = 0.36 * cl(age / 0.3) * (1 - seg(t, 10.3, 10.9)); });
  if (t > 6.2 && t < 9.5) GRAINS.slice(0, 24).forEach((g, k) => { const age = t - 6.2 - (k % 8) * 0.05; if (age < 0) return; g.visible = true; const v = V(0.25 + (k % 5) * 0.05, 0.25 + (k % 3) * 0.08, Math.sin(k * 2.7) * 0.12); g.position.copy(P1).addScaledVector(v, age).add(V(0, -0.45 * age * age, 0)); if (g.position.y < CT + 0.001) g.position.y = CT + 0.001; g.rotation.set(k + t * 5, k, t * 3); });
}
function stage2(t) {
  // Taschentuch (16.3–17.4) + Schnur (17.4–18.1) bis Blasebalg weg
  if (t > 16.25 && t < 24.9) { BEL.updateMatrixWorld(true); const tip = nozTip(), ax = nozAxis(); const u = seg(t, 16.3, 17.2); HANKY.visible = true; const home = tip.clone().addScaledVector(ax, 0.0); const from = home.clone().add(V(0.1, 0.12, 0.12));
    L(HANKY, fly(t, 16.3, 17.2, from, home, 0.7, 0.03)); HANKY.quaternion.copy(qFromTo(V(0, 1, 0), ax)).multiply(E(0, (1 - eOut(u)) * 2, 0)); const sq = 1 + 0.6 * (1 - eOut(u)); HANKY.scale.set(sq, 1 / sq, sq);
    const dirt = sm(seg(t, 21.3, 23.4)); HANKY.children.forEach(c => { if (c.material && c.material.color) c.material.color.setRGB(1 - 0.35 * dirt, 1 - 0.37 * dirt, 1 - 0.4 * dirt); });
    if (t > 17.35) { STRING.visible = true; const v = eOut(seg(t, 17.35, 17.95)); STRING.position.copy(tip).addScaledVector(ax, -0.012); STRING.quaternion.copy(qFromTo(V(0, 0, 1), ax)); const s = lerp(2.4, 1.0, v); STRING.scale.set(s, s, 1); } }
  // Bodendüse fliegt an Haufen 2
  if (t > 19.3) { FNOZ.visible = true; const home = fnozHome(t); L(FNOZ, fly(t, 19.3, 19.85, home.clone().add(V(0.15, 0.15, 0.15)), home, 0.8, 0.02)); FNOZ.rotation.set(0, fnozYaw(t) + (1 - eOut(seg(t, 19.3, 19.85))) * 1.5, 0); }
  if (t < 56.0) setPile(PILE2, pile2(t));
  // Staub wird in die Bodendüse gezogen (beim Pumpen schwach, mit Motor stark)
  const flow = Math.max(t > 21.0 && t < 23.4 ? 0.35 * Math.max(0, Math.sin(pumpPh(t) * Math.PI * 2)) : 0, t > 30.6 && t < 41.3 ? suction(t) : 0, t > 46.2 && t < 49.2 ? suction(t) : 0);
  if (flow > 0.02) { const mouth = W2(FNOZ, 0, 0.002, 0); GRAINS.slice(24).forEach((g, k) => { const ph = (t * (1.2 + 1.8 * flow) + k / 36) % 1; if (ph > flow * 1.2) return; g.visible = true; const a = k * 2.4; const start = P2.clone().add(V(Math.cos(a) * 0.035, 0.002, Math.sin(a) * 0.03)); g.position.copy(start).lerp(mouth, eIn(ph)); g.position.y += Math.sin(ph * Math.PI) * 0.006; g.rotation.set(k + t * 9, k, t * 7); }); }
}
const fnozHome = t => { if (t < T.pay + 0.4) return P2.clone().add(V(-0.03, 0, 0)); const u = seg(t, 57.2, 59.7); const path = [V(0.14, CT, 0.13), V(0.3, CT, 0.11), V(0.27, CT, 0.17), V(0.1, CT, 0.17)]; const f = eIO(u) * (path.length - 1), i = Math.min(path.length - 2, Math.floor(f)); return path[i].clone().lerp(path[i + 1], sm(f - i)); };
const fnozYaw = t => 0.15 * Math.sin(seg(t, 57.2, 59.7) * Math.PI * 2);
// ---------------------------------------------------------------- STUFE 3
function stage3(t) {
  if (t > 24.95) { CAN.visible = true; const u = seg(t, 24.95, 25.6); L(CAN, fly(t, 24.95, 25.6, CC.clone().add(V(-0.1, 0.35, -0.1)), CC, 0.9, 0.03)); CAN.rotation.set((1 - eOut(u)) * 0.9, (1 - eOut(u)) * 1.4, 0);
    const xr = Math.max(win(t, 25.55, 28.1, 0.3), win(t, 28.7, 31.3, 0.35)) * (t < 42.6 ? 1 : 0); tinX.opacity = 1 - 0.72 * xr; tinX.depthWrite = xr < 0.05; tinLid.opacity = 1 - 0.6 * win(t, 28.7, 31.3, 0.35); tinLid.depthWrite = tinLid.opacity > 0.95; }
  if (t > 25.75) { MOTOR.visible = true; L(MOTOR, fly(t, 25.75, 26.35, CC.clone().add(V(0, 0.25, 0)), CC.clone().add(V(0, 0.003, 0)), 0.6, 0.0)); MOTOR.rotation.set(0, (1 - eOut(seg(t, 25.75, 26.35))) * 2, 0); }
  MSCREWS.forEach((m, i) => screwIn(m.s, 26.45 + i * 0.32, 0.3, CC.clone().add(V(m.x, 0.008 + 0.0035, 0)), V(0, 1, 0), 0.008, 4));
  if (t > 26.75) { FAN.visible = true; const home = CC.clone().add(V(0, 0.094, 0)); L(FAN, fly(t, 26.75, 27.3, home.clone().add(V(0, 0.2, 0)), home, 0.5, 0.0)); FAN.rotation.set(0, -rev(t) * Math.PI * 2 + (1 - eOut(seg(t, 26.75, 27.3))) * 3, 0); }
  if (t > 27.15) { NUT.visible = true; const u = seg(t, 27.35, 27.7); NUT.position.copy(CC).add(V(0, 0.101 + 0.012 * (1 - eIO(u)) + 0.06 * (1 - eOut(seg(t, 27.15, 27.35))), 0)); NUT.rotation.set(0, -eIO(u) * 12 - rev(t) * Math.PI * 2, 0); }
  if (t > 27.7) { LID.visible = true; L(LID, fly(t, 27.7, 28.2, CC.clone().add(V(0.05, CH + 0.2, 0.05)), CC.clone().add(V(0, CH, 0)), 0.7, 0.02)); LID.rotation.set((1 - eOut(seg(t, 27.7, 28.2))) * 0.8, 0, 0); }
  if (t > 27.95) { CABLE.visible = true; grow(CABLE, eIO(seg(t, 27.95, 28.5))); PLUG.visible = t > 28.35; L(PLUG, CABLE_C.getPointAt(1).add(V(0, 0.0, 0.0)).add(V(0, 0.15 * (1 - eOut(seg(t, 28.35, 28.6))), 0))); PLUG.quaternion.copy(qFromTo(V(0, -1, 0), CABLE_C.getTangentAt(0.999))); }
  // Kissenbezug (32.0–32.7 anfliegen, aufblasen, voll + grau, 41.8–42.5 weg)
  if (t > 31.95 && t < 42.6) { PILLOW.visible = PTIE.visible = true; const away = eIn(seg(t, 41.75, 42.5)); const base = CC.clone().add(V(0, CH + 0.024, 0)); const inf = 0.25 + 0.75 * eOut(seg(t, 32.75, 33.6)) + 0.18 * eIO(seg(t, 37.0, 40.5)); const flap = Math.sin(t * 23) * 0.015 * suction(t) * seg(t, 32.8, 33.2);
    const sx = 0.045 * (0.75 + 0.25 * inf) * (1 + flap), sy = 0.07 * (0.5 + 0.5 * inf), sz = 0.045 * (0.6 + 0.4 * inf);
    const pos = fly(t, 31.95, 32.7, base.clone().add(V(0.15, 0.2, 0.1)), base, 0.8, 0.02).add(V(0.25 * away, 0.35 * away, 0)); L(PILLOW, pos); PILLOW.scale.set(sx, sy, sz); PILLOW.rotation.set(0, 0.4, (1 - eOut(seg(t, 31.95, 32.7))) * 0.6 + away * 0.9);
    const g = 1 - 0.5 * eIO(seg(t, 34.0, 40.6)); pillowM.color.setRGB(g, g * 0.98, g * 0.94);
    PTIE.position.copy(base).add(V(0.25 * away, 0.35 * away - 0.005, 0)); PTIE.rotation.x = Math.PI / 2; const ts = lerp(1.8, 1.0, eOut(seg(t, 32.55, 32.95))); PTIE.scale.set(ts, ts, 1); }
}
// ---------------------------------------------------------------- STUFE 4
function stage4(t) {
  if (t > 42.85) { CUP.visible = true; const home = CC.clone().add(V(0, CH + 0.004, 0)); const u = seg(t, 42.85, 43.75); L(CUP, fly(t, 42.85, 43.75, home.clone().add(V(-0.05, 0.3, 0.1)), home, 0.6, 0.02)); CUP.rotation.set((1 - eOut(u)) * -0.7, (1 - eOut(u)) * 1.8, 0);
    const dl = 0.004 + 0.022 * eIO(seg(t, 47.4, 52.0)); DLAYER.visible = t > 47.3; DLAYER.scale.set(1, dl, 1); DLAYER.position.y = 0.008 + dl / 2;
    const cl2 = 0.012 * eIO(seg(t, 57.6, 59.8)); CLAYER.visible = t > 57.6 && cl2 > 0.0005; CLAYER.scale.set(1, cl2 + 0.0001, 1); CLAYER.position.y = 0.008 + dl + cl2 / 2;
    // Wirbel: Staub kreist an der Wand und sinkt; Wirbel-Ringe
    const sv = t > 46.1 ? suction(t) : 0; if (sv > 0.02) { CUP.updateMatrixWorld(true); const C0 = W2(CUP, 0, 0, 0); const rv = rev(t);
      BEADS.forEach((b, k) => { const life = 1.1; const ph = ((t - 46.1) / life + k / BEADS.length) % 1; const isChip = t > 57.4 && k % 3 === 0; const isDust = t < 49.6 || (k % 4 === 0 && t < 56.5); if (!isChip && !isDust) return; b.visible = true;
        const a = k * 0.9 + ph * 7 + rv * 0.15; const r = (ZR - 0.006) * (1 - 0.1 * ph); const y = lerp(ZH - 0.035, 0.012 + dl + 0.004, ph * ph); b.position.copy(C0).add(V(Math.sin(a) * r, y, Math.cos(a) * r)); b.material.color.set(isChip && t > 57.4 ? '#f0b93a' : '#9b948a'); b.scale.setScalar(isChip ? 1.6 : 1); b.rotation.set(a, k, a * 2); });
      SWIRL.forEach((s, i) => { s.visible = true; const y = ZH * (0.25 + i * 0.18); s.position.copy(C0).add(V(0, y, 0)); s.scale.setScalar(ZR * (0.8 - i * 0.04)); s.rotation.set(Math.PI / 2, 0, -rv * Math.PI * 2 * 0.25 - i * 1.3); s.material.opacity = 0.2 * sv * win(t, 46.1, 60.6, 0.4); }); } }
  // Prototypen-Wand (52.9–56.6)
  const pv = win(t, 52.8, 56.7, 0.3); if (pv > 0.01) { PROTO.visible = true; PROTO_P.forEach((q, i) => { const g = eBk(seg(t, 52.9 + q.d * 1.1, 53.3 + q.d * 1.1), 1.4) * (1 - eIn(seg(t, 56.1 + q.d * 0.2, 56.6 + q.d * 0.2))); const s = Math.max(0.001, g); _m4.compose(q.p.clone().add(V(0, 0.055 * q.h * s, 0)), E(0, i, 0), V(s, q.h * s, s)); PROTO.setMatrixAt(i, _m4); }); PROTO.instanceMatrix.needsUpdate = true; }
}
// ---------------------------------------------------------------- PAYOFF: Chips weggesaugt
function payoff(t) {
  if (t > 56.2) CHIPS.forEach((c, i) => { const mouth = W2(FNOZ, 0, 0.003, 0); const sucked = c.sucked ?? null; let ts = 99; { // Zeitpunkt, an dem die Düse vorbeikommt
        for (let x = 57.2; x < 59.7; x += 0.02) { const p = fnozHome(x); if (Math.hypot(p.x - c.p.x, p.z - c.p.z) < 0.045) { ts = x; break; } } }
      const u = seg(t, ts, ts + 0.22); if (u >= 1) return; c.m.visible = true; const p = c.p.clone().lerp(mouth, eIn(u)); p.y += Math.sin(u * Math.PI) * 0.01; c.m.position.copy(p); c.m.rotation.set(c.r[0] + u * 6, c.r[1] + u * 4, c.r[2]); c.m.scale.setScalar(1 - 0.6 * u); });
}
// ---------------------------------------------------------------- Schlauch-Verlauf
function hoseAt(t) {
  if (t < 19.55) return; BEL.updateMatrixWorld(true); FNOZ.updateMatrixWorld(true); CAN.updateMatrixWorld(true); CUP.updateMatrixWorld(true);
  const B = fnozNeck(), dB = fnozDir(); let A, dA;
  const rest = V(0.0, CT + 0.008, 0.07), restD = V(-1, 0, 0.3).normalize();
  if (t < 24.0) { A = nozTip().addScaledVector(nozAxis(), -0.012); dA = nozAxis(); }
  else if (t < 28.15) { const u = eIO(seg(t, 24.0, 24.5)); A = V(0.06, CT + 0.03, 0.02).lerp(rest, u); dA = V(1, 0, 0).lerp(restD, u).normalize(); }
  else if (t < 44.9) { const u = eIO(seg(t, 28.15, 28.7)); A = rest.clone().lerp(canInlet(), u); dA = restD.clone().lerp(canInDir(), u).normalize(); A.y += Math.sin(u * Math.PI) * 0.04; }
  else { const u = eIO(seg(t, 44.9, 45.7)); A = canInlet().lerp(cupInlet(), u); dA = canInDir().lerp(cupInDir(), u).normalize(); A.add(V(0, Math.sin(u * Math.PI) * 0.03, 0.04 * Math.sin(u * Math.PI))); }
  setHose(A, dA, B, dB, 0, eIO(seg(t, 19.55, 20.55)));
}

// ================================================================ GLOW (genanntes Teil leuchtet kurz)
[NOZ, MOTOR, FAN].forEach(glowify);
const GLOWS = [[NOZ, 3.9, 4.9], [MOTOR, 25.6, 26.6], [FAN, 26.8, 27.8]];
function glowAt(t) { GLOWS.forEach(([g, a, b]) => setGlow(g, Math.sin(seg(t, a, b) * Math.PI))); }

// ================================================================ KAMERA (eine durchgehende Fahrt)
const R2D = Math.PI / 180;
const DS = 1.7; const KD = (t, tg, az, el, d0, f, d = d0 * DS) => ({ t, tg, p: [tg[0] + d * Math.sin(az * R2D) * Math.cos(el * R2D), tg[1] + d * Math.sin(el * R2D), tg[2] + d * Math.cos(az * R2D) * Math.cos(el * R2D)], f });
const KEYS = [
  // Stufe 1
  KD(0.0, [-0.06, 0.03, 0.0], 38, 38, 0.44, 42), KD(1.2, [-0.06, 0.035, 0.0], 12, 30, 0.38, 40), KD(2.2, [-0.07, 0.04, 0.0], -22, 36, 0.36, 40), KD(3.1, [-0.04, 0.04, 0.0], -42, 28, 0.38, 40),
  KD(4.2, [0.05, 0.03, 0.0], 62, 14, 0.3, 38), KD(5.5, [0.0, 0.04, 0.0], 22, 20, 0.46, 42), KD(7.0, [0.1, 0.04, 0.0], 42, 16, 0.42, 42), KD(8.6, [0.17, 0.07, 0.02], 78, 10, 0.44, 44), KD(10.1, [0.16, 0.07, 0.0], 92, 8, 0.42, 44),
  // Stufe 2
  KD(11.3, [-0.1, 0.04, 0.0], -10, 42, 0.3, 40), KD(12.6, [-0.11, 0.04, 0.0], -45, 36, 0.26, 38), KD(14.0, [0.0, 0.04, 0.0], 28, 22, 0.46, 42), KD(15.6, [0.06, 0.03, 0.0], 55, 12, 0.36, 40),
  KD(17.0, [0.09, 0.02, 0.0], 72, 14, 0.24, 36), KD(18.4, [0.07, 0.03, 0.03], 40, 22, 0.3, 38), KD(19.9, [0.07, 0.03, 0.07], 28, 34, 0.48, 42), KD(21.5, [0.03, 0.04, 0.05], -8, 26, 0.5, 42), KD(23.0, [0.03, 0.05, 0.05], 18, 30, 0.54, 44),
  // Stufe 3
  KD(24.4, [-0.04, 0.09, 0.0], 0, 26, 0.6, 44), KD(25.5, [-0.07, 0.07, -0.02], 30, 25, 0.45, 42), KD(26.6, [-0.07, 0.07, -0.02], 15, 58, 0.32, 40), KD(27.6, [-0.07, 0.1, -0.02], -20, 52, 0.3, 40),
  KD(28.6, [-0.04, 0.08, 0.0], 35, 22, 0.5, 42), KD(30.0, [-0.07, 0.09, -0.02], 5, 14, 0.38, 40), KD(31.4, [0.05, 0.04, 0.07], 48, 22, 0.45, 42), KD(32.7, [-0.07, 0.19, -0.02], 20, 18, 0.45, 42),
  KD(34.5, [-0.02, 0.15, 0.03], -15, 16, 0.62, 44), KD(36.4, [0.0, 0.12, 0.04], 25, 20, 0.62, 44), KD(38.4, [-0.07, 0.2, -0.02], -5, 10, 0.42, 40), KD(40.4, [-0.04, 0.15, 0.02], 25, 15, 0.56, 44),
  // Stufe 4
  KD(42.0, [-0.07, 0.22, -0.02], 10, 12, 0.56, 44), KD(43.6, [-0.07, 0.2, -0.02], 35, 20, 0.46, 42), KD(45.2, [-0.03, 0.18, 0.02], 55, 18, 0.46, 42), KD(47.0, [-0.07, 0.21, -0.02], 20, 10, 0.32, 38),
  KD(48.8, [-0.07, 0.2, -0.02], -15, 15, 0.3, 38), KD(50.6, [-0.07, 0.17, -0.02], 10, 6, 0.28, 36), KD(52.2, [-0.02, 0.15, 0.02], 30, 20, 0.6, 44), KD(54.2, [-0.12, 0.16, -0.35], 22, 20, 1.25, 46), KD(56.0, [-0.05, 0.12, -0.1], 15, 18, 0.9, 46),
  // Payoff
  KD(57.3, [0.1, 0.07, 0.08], 35, 20, 0.46, 44), KD(58.6, [0.19, 0.04, 0.13], 55, 22, 0.32, 42), KD(59.7, [0.06, 0.09, 0.07], 20, 18, 0.48, 44),
  // Held
  KD(60.9, [-0.03, 0.13, 0.02], -20, 15, 0.7, 44), KD(62.6, [-0.03, 0.13, 0.02], 14, 12, 0.66, 44),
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
const STAGES = [[0, 1, 'BLASEBALG', 'uralt'], [T.s2, 2, 'HANDSAUGER', '1869'], [T.s3, 3, 'MOTOR + BEUTEL', '1907'], [T.s4, 4, 'ZYKLON', '1993']];
const LABELS = [[0.9, 2.1, 'LEDER'], [3.8, 5.0, 'MESSINGDÜSE'], [11.6, 12.9, 'LEDERKLAPPE'], [16.5, 17.9, 'TASCHENTUCH'], [19.9, 21.1, 'SCHLAUCH'], [25.6, 26.7, 'ELEKTROMOTOR'], [26.8, 27.9, 'LÜFTERRAD'], [32.4, 33.9, 'KISSENBEZUG'], [43.5, 44.9, 'ZYKLON-BECHER'], [54.3, 56.3, '5127 PROTOTYPEN']];
function meter(g, x, y, v, a) { g.save(); g.globalAlpha = a; const W = 300, H = 34; g.fillStyle = 'rgba(8,24,36,0.5)'; g.beginPath(); g.roundRect(x - 24, y - 70, W + 48, H + 100, 26); g.fill();
  g.font = '700 34px "DejaVu Sans", sans-serif'; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText('SAUGKRAFT', x, y - 36);
  g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.roundRect(x, y, W, H, 17); g.fill(); const k = cl(v); const col = `rgb(${Math.round(lerp(255, 80, k))},${Math.round(lerp(90, 210, k))},${Math.round(lerp(60, 120, k))})`; g.fillStyle = col; g.beginPath(); g.roundRect(x, y, Math.max(H, W * k), H, 17); g.fill(); g.restore(); }
function arrowsTo(g, A, B, a, t, n, col) { g.save(); for (let i = 0; i < n; i++) { const k = (t * 1.3 + i / n) % 1; const x0 = lerp(A[0], B[0], k * 0.6), y0 = lerp(A[1], B[1], k * 0.6), x1 = lerp(A[0], B[0], k * 0.6 + 0.35), y1 = lerp(A[1], B[1], k * 0.6 + 0.35); g.globalAlpha = a * Math.sin(k * Math.PI); arrow(g, x0, y0, x1, y1, col, 10); } g.restore(); }
const SPECK = canv(1080, 1920, (g, w, h) => { let s = 77; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let k = 0; k < 900; k++) { const x = r() * w, y = r() * h, rr = 2 + r() * 14; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(120,110,95,0.75)'); gr.addColorStop(1, 'rgba(120,110,95,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); } g.fillStyle = 'rgba(140,128,110,0.25)'; g.fillRect(0, 0, w, h); });
function overlay(t) {
  return (g, w, h) => {
    const room = t > T.pay + 0.2 && t < T.hero - 0.3;
    const vg = g.createRadialGradient(w / 2, h * 0.47, h * 0.28, w / 2, h * 0.5, h * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, room ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.32)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    // Staub im Gesicht (9.9–10.9)
    { const a = sm(seg(t, 9.85, 10.15)) * (1 - sm(seg(t, 10.45, 11.0))); if (a > 0) { g.save(); g.globalAlpha = a * 0.6; g.drawImage(SPECK, 0, 0); g.restore(); } }
    if (t < T.pay - 0.3) { let s = STAGES[0]; for (const S2 of STAGES) if (t >= S2[0]) s = S2; const pop = 1 + 0.35 * Math.max(0, 1 - (t - s[0]) / 0.35);
      g.save(); g.translate(64, 250); g.scale(pop, pop); g.font = '900 60px "DejaVu Sans", sans-serif'; g.textBaseline = 'middle'; const tx = 'STUFE ' + s[1], tw = g.measureText(tx).width; g.font = '800 32px "DejaVu Sans", sans-serif'; const sw = g.measureText(s[2] + (s[3] ? '  ·  ' + s[3] : '')).width;
      g.fillStyle = 'rgba(6,30,48,0.55)'; g.beginPath(); g.roundRect(-18, -44, Math.max(tw, sw) + 36, 134, 18); g.fill();
      g.font = '900 60px "DejaVu Sans", sans-serif'; g.fillStyle = '#ffd21a'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 12; g.fillText(tx, 0, 2); g.font = '800 32px "DejaVu Sans", sans-serif'; g.fillStyle = '#fff'; g.fillText(s[2], 0, 60); if (s[3]) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillText('  ·  ' + s[3], g.measureText(s[2]).width, 60); } g.restore(); }
    for (const [a, b, s] of LABELS) { const k = fade(t, a, b); if (k > 0) label(g, w / 2, 520, s, k); }
    { const a = fade(t, 21.6, 23.5); if (a > 0) clockOv(g, w - 180, 330, 76, (t - 21.6) * 9, a, '1 STUNDE'); }
    { const a = Math.max(fade(t, 38.0, 41.3, 0.35), fade(t, 51.4, 53.0, 0.35)); if (a > 0) meter(g, w - 380, 330, suction(t), a); }
    // Luftpfeile
    { const a = fade(t, 13.3, 15.9, 0.3); if (a > 0) { const B = proj(nozTip(), w, h), A = proj(nozTip().add(V(0.09, 0.03, 0.03)), w, h); arrowsTo(g, A, B, a * 0.9, t, 3, '#7fd4ff'); } }
    { const a = fade(t, 29.0, 30.6, 0.3); if (a > 0) { const P = proj(CC.clone().add(V(0, CH + 0.03, 0)), w, h); flowArrows(g, P, a * 0.85, t, 3, 90, '#ffffff', -1); } }
    { const a = fade(t, 30.5, 31.9, 0.3); if (a > 0) { const B = proj(W2(FNOZ, 0, 0.004, 0), w, h), A = proj(P2.clone().add(V(0.07, 0.01, 0.06)), w, h); arrowsTo(g, A, B, a * 0.9, t, 3, '#7fd4ff'); } }
  };
}

// ================================================================ PRO FRAME
// Welt: 0 = Cyan-Studio, 1 = Wohnzimmer am Filmabend (Überblendung zweier Renders mit identischer Kamera)
const ROOMBG = new THREE.Color('#1a120c');
function setWorld(k) { const b = k > 0.5; ROOM.visible = b; scene.background = b ? ROOMBG : BG; ground.visible = !b; FRINGE.forEach(f => f.visible = true);
  key.intensity = b ? 10 : 22; rim.intensity = b ? 9 : 22; fill.intensity = b ? 0.12 : 0.4; hemi.intensity = b ? 0.1 : 0.45; key.color.set(b ? '#ffcf96' : '#fff0dc'); rim.color.set(b ? '#8fb6ff' : '#a8e6ff');
  lampL.intensity = b ? 1.6 : 0; tvL.intensity = b ? 0.7 : 0; rHemi.intensity = b ? 0.35 : 0; scene.environmentIntensity = b ? 0.18 : 0.32; bokeh.uniforms.aperture.value = b ? 0.0022 : 0.0032; if (b) PROTO.visible = false; }
const worldMix = t => t < 56.35 ? 0 : t < 56.95 ? sm(seg(t, 56.35, 56.95)) : t < 59.85 ? 1 : 1 - sm(seg(t, 59.85, 60.5));
window.frameCfg = t => {
  const cam = camAt(t); const tg = V(...cam.t); camera.position.fromArray(cam.pos); CAMP = V(...cam.pos);
  camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.lookAt(tg); camera.updateMatrixWorld(true);
  apply(t); glowAt(t);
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
