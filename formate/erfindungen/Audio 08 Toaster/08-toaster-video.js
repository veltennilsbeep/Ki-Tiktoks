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
const T = { s2: 14.9, s3: 33.7, s4: 47.8, s5: 56.85, pay: 74.2, hero: 77.65 };
window.DURATION = 81.8;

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
// Brot: Krume + Kruste, Bräunung per Shader (uA = Vorderseite +z, uB = Rückseite −z, uBot = von unten)
const crumbTexC = canv(512, 512, (g, w, h) => { g.fillStyle = '#f1dcae'; g.fillRect(0, 0, w, h); for (let k = 0; k < 2600; k++) { const x = rnd() * w, y = rnd() * h, r = 0.8 + rnd() * 4.5; g.fillStyle = `rgba(150,110,60,${0.18 + rnd() * 0.3})`; g.beginPath(); g.ellipse(x, y, r * (1 + rnd()), r, rnd() * 3, 0, 7); g.fill(); g.fillStyle = 'rgba(255,248,225,0.35)'; g.beginPath(); g.ellipse(x - r * 0.4, y - r * 0.4, r * 0.6, r * 0.4, 0, 0, 7); g.fill(); } });
const crumbH = canv(512, 512, (g, w, h) => { g.drawImage(crumbTexC, 0, 0); });
const crumbBase = phys({ map: ctex(crumbTexC, [4.5, 4.5]), normalMap: (() => { const t = heightToNormal(crumbH, 2); t.repeat.set(4.5, 4.5); return t; })(), roughness: 0.92, color: '#ffffff' });
const crustBase = procMat({ base: '#a6622a', spots: 6000, spotSize: 1.2, light: 'rgba(255,200,120,0.08)', dark: 'rgba(60,25,5,0.12)', strength: 1.6, rough: 0.7, seed: 61, rep: [10, 3] });
const breadShape = (() => { const s = new THREE.Shape(); const w = 0.054, b = -0.058, r = 0.008; s.moveTo(-w + r, b); s.lineTo(w - r, b); s.quadraticCurveTo(w, b, w, b + r); s.lineTo(w, 0.022); s.bezierCurveTo(w + 0.018, 0.058, 0.028, 0.072, 0, 0.062); s.bezierCurveTo(-0.028, 0.072, -w - 0.018, 0.058, -w, 0.022); s.lineTo(-w, b + r); s.quadraticCurveTo(-w, b, -w + r, b); return s; })();
const breadGeo = (() => { const g = new THREE.ExtrudeGeometry(breadShape, { depth: 0.011, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 16 }); g.translate(0, 0, -0.0055); g.computeVertexNormals(); return g; })();
function makeBread() { const U = { uA: { value: 0 }, uB: { value: 0 }, uBot: { value: 0 }, uH: { value: 0.064 } };
  const mats = [crumbBase.clone(), crustBase.clone()];
  mats.forEach(m => { m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vLP; varying vec3 vLN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLP = position; vLN = normal;');
    sh.fragmentShader = 'uniform float uA; uniform float uB; uniform float uBot; uniform float uH; varying vec3 vLP; varying vec3 vLN;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  float sd = vLN.z > 0.5 ? uA : (vLN.z < -0.5 ? uB : max(uA, uB) * 0.85);
  float yb = clamp((uH - vLP.y) / (2.0 * uH), 0.0, 1.0);
  float bb = sd + uBot * (pow(yb, 1.6) * 1.5 - 0.15);
  float lum = dot(diffuseColor.rgb, vec3(0.333));
  bb = clamp(bb + (0.8 - lum) * 0.5 * bb, 0.0, 1.0);
  vec3 cB = diffuseColor.rgb * vec3(1.12, 0.66, 0.27);
  diffuseColor.rgb = bb < 0.5 ? mix(diffuseColor.rgb, cB, bb * 2.0) : mix(cB, vec3(0.012, 0.009, 0.007), pow((bb - 0.5) * 2.0, 0.7));`); };
    m.customProgramCacheKey = () => 'bread'; });
  const g = grp(); const m = mk(breadGeo, mats, g); g.userData.U = U; g.userData.mesh = m; return g; }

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

// ================================================================ WERKZEUGE
function makePliers(gripCol) { const P = grp(); const gm = phys({ color: gripCol, roughness: 0.55, clearcoat: 0.3 }); const arms = [];
  for (const s of [1, -1]) { const A = grp(P); mk(RB(0.04, 0.008, 0.005, 0.002), chrome, A, -0.012, 0.0, 0).rotation.z = s * 0.03; const h = mk(new THREE.CylinderGeometry(0.0055, 0.0065, 0.085, 12), gm, A, 0.055, s * 0.006, 0); h.rotation.z = Math.PI / 2 + s * 0.12; arms.push(A); A.userData.s = s; }
  mk(new THREE.CylinderGeometry(0.004, 0.004, 0.012, 14), chrome, P, 0.005, 0, 0).rotation.x = Math.PI / 2; P.userData.arms = arms; P.visible = false; return P; }
function setPliers(P, open) { P.userData.arms.forEach(A => A.rotation.z = A.userData.s * open * 0.25); }
const PLIERS = makePliers('#d23a2a'), CUTTER = makePliers('#2a6fd2');
const DRIVER = grp(); { const hm = phys({ color: '#e2a91c', roughness: 0.35, clearcoat: 0.8, transmission: 0 }); mk(new THREE.CylinderGeometry(0.009, 0.011, 0.07, 16), hm, DRIVER, 0, 0.065, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; mk(new THREE.BoxGeometry(0.003, 0.06, 0.003), blackM, DRIVER, Math.cos(a) * 0.0102, 0.065, Math.sin(a) * 0.0102); } mk(new THREE.CylinderGeometry(0.0022, 0.0022, 0.03, 8), chrome, DRIVER, 0, 0.015, 0); mk(new THREE.BoxGeometry(0.0036, 0.004, 0.0008), chrome, DRIVER, 0, 0.0, 0); } DRIVER.visible = false;
const SPOOL = grp(); { mk(new THREE.CylinderGeometry(0.025, 0.025, 0.004, 24), woodMC, SPOOL, 0, 0.012, 0); mk(new THREE.CylinderGeometry(0.025, 0.025, 0.004, 24), woodMC, SPOOL, 0, -0.012, 0); const core = mk(new THREE.CylinderGeometry(0.016, 0.016, 0.022, 24), ironWire, SPOOL); SPOOL.userData.core = core; for (let i = 0; i < 6; i++) mk(new THREE.TorusGeometry(0.0165, 0.0013, 5, 24), ironWire, SPOOL, 0, -0.009 + i * 0.0036, 0).rotation.x = Math.PI / 2; } SPOOL.visible = false;
const SPOOL2 = SPOOL.clone(); scene.add(SPOOL2); SPOOL2.traverse(o => { if (o.isMesh && o.material === ironWire) o.material = nicrWire; });

// ================================================================ STUFE 1: Röstgabel, Glut
const FK = grp(); // Gabel (lokal: Zinken zeigen +x)
const HP = polyCurve([V(0.095, 0, -0.012), V(0.0, 0, -0.012), V(-0.03, 0, -0.0016), V(-0.166, 0, -0.0016), V(-0.1715, 0, 0), V(-0.166, 0, 0.0016), V(-0.03, 0, 0.0016), V(0.0, 0, 0.012), V(0.095, 0, 0.012)], 0.012);
const WH = growTube(HP, 320, 0.0016, forkWire, FK);
const BENDS = (() => { const out = []; let prev = HP.getPointAt(0).x; let minX = 1, uMin = 0; for (let i = 1; i <= 600; i++) { const u = i / 600, x = HP.getPointAt(u).x; if (prev > 0.0 && x <= 0.0) out.push(u); if (prev < 0.0 && x >= 0.0) out.push(u); if (x < minX) { minX = x; uMin = u; } prev = x; } return [out[0], uMin, out[1]]; })();
const WC = growTube(new THREE.CatmullRomCurve3(Array.from({ length: 161 }, (_, i) => { const u = i / 160; const a = u * Math.PI * 2 * 5.5; return V(-0.17 - u * 0.045, Math.cos(a) * 0.0135, Math.sin(a) * 0.0135); })), 300, 0.0016, forkWire, FK);
const HANDLE = grp(FK); { const h = mk(new THREE.CylinderGeometry(0.012, 0.0125, 0.2, 18), woodMC, HANDLE, -0.27, 0, 0); h.rotation.z = Math.PI / 2; const cap = mk(new THREE.SphereGeometry(0.0125, 16, 10), woodDarkC, HANDLE, -0.37, 0, 0); const hole = mk(new THREE.TorusGeometry(0.006, 0.002, 8, 16), ironM, HANDLE, -0.385, 0, 0); hole.rotation.y = Math.PI / 2; }
glowify(HANDLE);
const BR1 = makeBread(); // aufgespießt: Brotebene senkrecht zu den Zinken
// Glutschale
const BOWL = grp(); { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector2(0.03 + 0.11 * Math.sin(u * Math.PI / 2), 0.075 * (1 - Math.cos(u * Math.PI / 2)))); } pts.push(new THREE.Vector2(0.145, 0.078)); pts.push(new THREE.Vector2(0.137, 0.076)); for (let i = 12; i >= 0; i--) { const u = i / 12; pts.push(new THREE.Vector2(0.022 + 0.11 * Math.sin(u * Math.PI / 2), 0.008 + 0.07 * (1 - Math.cos(u * Math.PI / 2)))); }
  mk(new THREE.LatheGeometry(pts, 40), castIron, BOWL); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const l = mk(new THREE.CylinderGeometry(0.008, 0.006, 0.03, 8), castIron, BOWL, Math.cos(a) * 0.05, -0.01, Math.sin(a) * 0.05); } }
const COALM = [0, 1, 2].map(i => phys({ color: '#1a1512', roughness: 0.9, emissive: '#ff5a10', emissiveIntensity: 0, emissiveMap: ctex(canv(128, 128, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128); for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(255,${120 + rnd() * 100},40,${0.5 + rnd() * 0.5})`; g.lineWidth = 1 + rnd() * 3; g.beginPath(); g.moveTo(rnd() * 128, rnd() * 128); g.lineTo(rnd() * 128, rnd() * 128); g.stroke(); } g.globalAlpha = 0.4; g.fillStyle = '#ff7a20'; g.fillRect(0, 0, 128, 128); })) }));
const COALS = []; for (let i = 0; i < 46; i++) { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.105; const c = mk(new THREE.DodecahedronGeometry(0.014 + rnd() * 0.012, 0), COALM[i % 3], BOWL, Math.cos(a) * r, 0.05 + rnd() * 0.02 - r * 0.15, Math.sin(a) * r); c.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); c.scale.y = 0.7; c.castShadow = false; COALS.push(c); }
const ASH = mk(new THREE.CircleGeometry(0.115, 32), procMat({ base: '#6d6660', spots: 6000, spotSize: 1.4, strength: 1.5, rough: 0.95, seed: 71 }), BOWL, 0, 0.047, 0); ASH.rotation.x = -Math.PI / 2;
const coalL = new THREE.PointLight('#ff6a1a', 0, 0.8, 2); BOWL.add(coalL); coalL.position.set(0, 0.12, 0);
// Rauch, Funken
const puffTex = ctex(canv(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(0,0,0,0.04)'; g.beginPath(); g.arc(64 + (rnd() - 0.5) * 60, 64 + (rnd() - 0.5) * 60, 6 + rnd() * 14, 0, 7); g.fill(); } }));
const puff = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#5d5d62', transparent: true, opacity: 0, depthWrite: false })); s.renderOrder = 5; s.visible = false; scene.add(s); return s; };
const SMOKE = []; for (let i = 0; i < 26; i++) SMOKE.push(puff());
const SPARKS = []; for (let i = 0; i < 24; i++) { const s = mk(new THREE.SphereGeometry(0.0022, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffb347' }), scene); s.castShadow = s.receiveShadow = false; s.visible = false; SPARKS.push(s); }

// ================================================================ STUFE 2–5: Glimmerplatte mit Heizdraht
const PW = 0.16, PH = 0.12;
function makePlate() { const P = grp(); const L = grp(P);
  mk(RB(PW, PH, 0.0016, 0.004), micaM, L, 0, 0, 0); mk(RB(PW - 0.004, PH - 0.003, 0.0012, 0.003), micaM, L, 0.0015, 0.001, 0.0011); mk(RB(PW - 0.006, PH - 0.006, 0.0012, 0.003), micaM, L, -0.001, -0.0008, -0.0011);
  const chip = mk(new THREE.BoxGeometry(0.012, 0.008, 0.002), micaM, L, PW / 2 - 0.004, PH / 2 - 0.004, 0.0016); chip.rotation.z = 0.5;
  // Kerben an Ober- und Unterkante (Draht liegt darin)
  return P; }
function windCurve() { const n = 13, x0 = -0.062, x1 = 0.062, zf = 0.0032, y = PH / 2 - 0.004; const pts = [V(x0 - 0.008, -y, zf)];
  for (let i = 0; i < n; i++) { const xa = x0 + (x1 - x0) * i / n, dx = (x1 - x0) / n; pts.push(V(xa, -y, zf), V(xa + dx * 0.25, y, zf), V(xa + dx * 0.3, y + 0.0045, 0), V(xa + dx * 0.35, y, -zf), V(xa + dx * 0.75, -y, -zf), V(xa + dx * 0.8, -y - 0.0045, 0)); }
  pts.push(V(x1, -y, zf), V(x1 + 0.008, -y, zf)); return polyCurve(pts, 0.0018); }
const WINDC = windCurve();
const PLATE = makePlate(); glowify(PLATE);
const WIRE_FE = growTube(WINDC, 1400, 0.0012, ironWire, PLATE, 5); const WIRE_FE2 = growTube(WINDC, 1400, 0.0012, ironWire, PLATE, 5);
const WIRE_NI = growTube(WINDC, 1400, 0.0012, nicrWire, PLATE, 5);
const BREAK_U = 0.47;
// Klemmen (Messing) unten links/rechts auf der Vorderseite
const CLAMPS = [-1, 1].map(s => { const C = grp(PLATE, s * 0.071, -PH / 2 + 0.008, 0.0028); mk(RB(0.012, 0.012, 0.004, 0.0015), brass, C, 0, 0, 0); const sc = makeScrew(0.006, 0.0035, brass); C.add(sc); sc.rotation.x = Math.PI / 2; sc.position.z = 0.009; const ws = makeWasher(0.0035, brass); C.add(ws); ws.position.z = 0.0045; const cu = grp(C); for (let k = 0; k < 3; k++) { const st = mk(new THREE.CylinderGeometry(0.0007, 0.0007, 0.012, 5), copper, cu, 0, -0.006, 0.003 + (k - 1) * 0.0004); st.rotation.z = (k - 1) * 0.2; st.castShadow = false; } C.userData = { sc, ws, cu, s }; return C; });
CLAMPS.forEach(c => glowify(c));
// Kabel: Stecker liegt am Boden, Hauptkabel zum Verteiler, zwei Adern zu den Klemmen (jedes Frame neu gebaut)
const PLUG = grp(); { const b = mk(new THREE.CylinderGeometry(0.014, 0.016, 0.04, 20), bakelite, PLUG, 0, 0, 0); b.rotation.z = Math.PI / 2; for (let i = 0; i < 5; i++) { const r = mk(new THREE.TorusGeometry(0.0155, 0.0015, 6, 20), bakelite, PLUG, -0.012 + i * 0.006, 0, 0); r.rotation.y = Math.PI / 2; } for (const z of [-0.006, 0.006]) { const p = mk(new THREE.CylinderGeometry(0.0022, 0.0022, 0.02, 10), brass, PLUG, -0.029, 0, z); p.rotation.z = Math.PI / 2; } }
PLUG.position.set(-0.36, 0.016, 0.2); PLUG.rotation.y = -0.5;
const CAB = [0, 1, 2].map(() => { const m = mk(new THREE.BufferGeometry(), clothM, scene); m.castShadow = false; return m; });
const CU_TIPS = [0, 1].map(() => { const m = mk(new THREE.CylinderGeometry(0.0013, 0.0013, 0.008, 6), copper, scene); m.castShadow = false; return m; });
function setCable(m, pts, u, r) { m.geometry.dispose(); const c = new THREE.CatmullRomCurve3(pts); const g = new THREE.TubeGeometry(c, 48, r, 7, false); const st = 42; g.setDrawRange(0, Math.floor(g.index.count * cl(u) / st) * st); m.geometry = g; m.visible = u > 0.001; m.userData.curve = c; }
const BEADS = []; for (let i = 0; i < 8; i++) { const b = mk(new THREE.SphereGeometry(0.004, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe066' }), scene); b.castShadow = false; b.visible = false; BEADS.push(b); }

// Stufe 3: Gusseisen-Fuß, Gitter
const FOOT = grp(); { for (const s of [-1, 1]) { const post = mk(RB(0.012, 0.165, 0.016, 0.003), castIron, FOOT, s * 0.088, 0.0825, 0); const ft = mk(RB(0.026, 0.014, 0.11, 0.005), castIron, FOOT, s * 0.088, 0.007, 0); const slot = mk(new THREE.BoxGeometry(0.004, 0.13, 0.006), blackM, FOOT, s * 0.0815, 0.105, 0); for (const z of [-0.045, 0.045]) mk(new THREE.CylinderGeometry(0.006, 0.007, 0.004, 12), rubberM, FOOT, s * 0.088, -0.002, z); }
  mk(RB(0.19, 0.01, 0.016, 0.003), castIron, FOOT, 0, 0.012, 0); const plate2 = mk(RB(0.05, 0.016, 0.003, 0.001), brass, FOOT, 0, 0.012, 0.0095); }
const FOOT_SCREWS = [-1, 1].map(s => { const sc = makeScrew(0.012, 0.004, steel); FOOT.add(sc); sc.userData.home = V(s * 0.088, 0.165, 0); return sc; });
function makeGrid(m = brass) { const G = grp(); const fr = (a, b, r = 0.0018) => { const o = rod(m, r, G); setRod(o, a, b); };
  const w = 0.072, y0 = 0.035, y1 = 0.165; fr(V(-w, y0, 0), V(w, y0, 0)); fr(V(-w, y1, 0), V(w, y1, 0)); fr(V(-w, y0, 0), V(-w, y1, 0)); fr(V(w, y0, 0), V(w, y1, 0));
  for (let i = 1; i < 6; i++) fr(V(-w + i * 2 * w / 6, y0, 0), V(-w + i * 2 * w / 6, y1, 0), 0.0011); fr(V(-w, 0.1, 0), V(w, 0.1, 0), 0.0011);
  for (const [x, y] of [[-w, y0], [w, y0], [-w, y1], [w, y1]]) { const tab = mk(RB(0.01, 0.01, 0.002, 0.002), m, G, x, y, -0.001); } return G; }
const GRID = makeGrid(); glowify(GRID); // wird in Stufe 4 zur vorderen Klappe
const GRID_SCREWS = [[-0.072, 0.035], [0.072, 0.035], [0.072, 0.165], [-0.072, 0.165]].map(([x, y]) => { const sc = makeScrew(0.006, 0.0032, zinc); scene.add(sc); sc.userData.loc = V(x, y, 0.002); return sc; });
const BR2 = makeBread(), BR3 = makeBread();
// Stufe 4: Klappen mit Scharnier
function makeDoor(s) { const D = grp(); // Pivot = Scharnier (unten)
  const G = makeGrid(); D.add(G); G.position.set(0, -0.035, 0);
  const lip = mk(RB(0.15, 0.012, 0.0015, 0.0006), brass, D, 0, 0.002, 0); const knuckles = []; for (const x of [-0.06, -0.02, 0.02, 0.06]) { const k = mk(new THREE.CylinderGeometry(0.0035, 0.0035, 0.016, 12), brass, D, x, 0, -s * 0.003); k.rotation.z = Math.PI / 2; knuckles.push(k); }
  const knob = grp(D, 0, 0.135, s * 0.012); mk(new THREE.SphereGeometry(0.009, 16, 12), woodDarkC, knob, 0, 0, 0); mk(new THREE.CylinderGeometry(0.002, 0.002, 0.012, 8), brass, knob, 0, 0, -s * 0.007).rotation.x = Math.PI / 2;
  const spring = growTube(new THREE.CatmullRomCurve3(Array.from({ length: 60 }, (_, i) => { const a = i / 59 * Math.PI * 8; return V(-0.075 + i / 59 * 0.012, Math.cos(a) * 0.003, Math.sin(a) * 0.003 - s * 0.003); })), 120, 0.0006, steel, D, 4);
  D.userData = { G, knuckles, knob, lip, s, spring }; return D; }
const DOORS = [makeDoor(1), makeDoor(-1)]; DOORS.forEach(d => glowify(d));
const HINGE_Y = 0.035, HINGE_Z = 0.046;
const PINS = [0, 1].map(() => { const p = mk(new THREE.CylinderGeometry(0.0013, 0.0013, 0.17, 8), steel, scene); p.rotation.z = Math.PI / 2; p.castShadow = false; return p; });
const BR4 = makeBread();
// Stufe 5: zweite Platte, Schlitten, Feder, Hebel, Haken, Bimetall, Gehäuse
const PLATE2 = makePlate(); glowify(PLATE2); const WIRE_NI2 = growTube(WINDC, 1400, 0.0012, nicrWire, PLATE2, 5);
const JUMP = mk(new THREE.BufferGeometry(), clothM, scene); JUMP.castShadow = false;
const BR5 = makeBread();
const RODX = 0.112;
const GUIDE = mk(new THREE.CylinderGeometry(0.0028, 0.0028, 0.19, 12), chrome, scene); GUIDE.castShadow = false;
const CARR = grp(); { const blk = mk(RB(0.016, 0.026, 0.022, 0.003), steel, CARR, RODX, 0.0, 0); const arm = mk(RB(0.055, 0.004, 0.006, 0.001), steel, CARR, RODX - 0.034, -0.004, 0); for (const z of [-0.008, 0.008]) { const tr = rod(chrome, 0.0012, CARR); setRod(tr, V(-0.06, -0.004, z), V(RODX - 0.006, -0.004, z)); } for (let i = 0; i < 7; i++) { const tr = rod(chrome, 0.001, CARR); setRod(tr, V(-0.058 + i * 0.019, -0.004, -0.009), V(-0.058 + i * 0.019, -0.004, 0.009)); } const lipB = mk(RB(0.012, 0.003, 0.012, 0.001), mustard, CARR, RODX, 0.0145, 0.014); }
glowify(CARR);
const SPRING = mk(new THREE.BufferGeometry(), steel, scene); SPRING.castShadow = false;
const SPRING_G = { userData: { glowM: [] } }; SPRING.material = SPRING.material.clone(); SPRING_G.userData.glowM = [SPRING.material];
function setSpring(y0, y1, u) { SPRING.geometry.dispose(); const n = 16, pts = []; for (let i = 0; i <= n * 12; i++) { const k = i / (n * 12); const a = k * n * Math.PI * 2; pts.push(V(RODX + 0.009 + Math.cos(a) * 0.004, lerp(y0, y1, k), -0.006 + Math.sin(a) * 0.004)); } const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 12, 0.0009, 5, false); g.setDrawRange(0, Math.floor(g.index.count * cl(u) / 30) * 30); SPRING.geometry = g; SPRING.visible = u > 0.001; }
const ANCHOR = mk(RB(0.02, 0.006, 0.02, 0.002), steel, scene); ANCHOR.castShadow = false;
const LEVER = grp(); { const arm = mk(RB(0.06, 0.006, 0.008, 0.002), steel, LEVER, 0.03, 0, 0); const knob = mk(RB(0.026, 0.016, 0.03, 0.006), mustard, LEVER, 0.066, 0, 0); } glowify(LEVER);
const LEVER_SCREW = makeScrew(0.008, 0.003, zinc); scene.add(LEVER_SCREW);
const HOOK = grp(); { mk(new THREE.CylinderGeometry(0.0032, 0.0032, 0.008, 14), chrome, HOOK).rotation.x = Math.PI / 2; mk(RB(0.0035, 0.0175, 0.003, 0.001), steel, HOOK, 0, 0.00875, 0); mk(RB(0.0195, 0.0032, 0.003, 0.001), steel, HOOK, -0.0085, 0.0165, 0); mk(RB(0.006, 0.004, 0.007, 0.001), steel, HOOK, -0.015, 0.013, 0.0); mk(RB(0.0035, 0.018, 0.003, 0.001), steel, HOOK, 0, -0.009, 0); mk(RB(0.0045, 0.0045, 0.0045, 0.0012), mustard, HOOK, 0.0015, -0.0175, 0); } glowify(HOOK);
const HOOK_P = V(RODX + 0.018, 0.04, 0.018);
const BIMET = grp(); const BISEG = []; { let par = BIMET; mk(RB(0.012, 0.008, 0.012, 0.0015), steel, BIMET, 0.002, 0.0, 0); for (let i = 0; i < 4; i++) { const sgm = grp(par, 0, i === 0 ? 0.004 : 0.007, 0); mk(new THREE.BoxGeometry(0.0014, i === 0 ? 0.0074 : 0.0072, 0.008), copper, sgm, 0.0007, 0.0035, 0); mk(new THREE.BoxGeometry(0.0014, i === 0 ? 0.0071 : 0.0069, 0.0079), zinc, sgm, -0.0007, 0.0035, 0); BISEG.push(sgm); par = sgm; } } glowify(BIMET);
const BIMET_SCREW = makeScrew(0.006, 0.003, zinc); scene.add(BIMET_SCREW);
const BIMET_P = V(RODX + 0.0255, 0.004, 0.018);
const bendAt = t => { const a = Math.pow(seg(t, 69.4, 72.22), 2.5) * (t < 72.6 ? 1 : 1 - eIO(seg(t, 72.6, 73.4))); const b = (t >= 74.2 && t < 77.65) ? Math.pow(seg(t, 74.9, 76.36), 2.5) * (1 - eIO(seg(t, 76.5, 77.2))) : 0; return Math.max(a, b); };
const latchAt = t => -0.47 * cl((bendAt(t) - 0.22) / 0.78);
// Gehäuse
const HOUSE = grp(); const HPARTS = [];
const vents = (w, h) => procMat({ base: '#d9dde2', spots: 3000, spotSize: 0.8, strength: 0.5, rough: 0.2, metal: 1, seed: 81, extra: (g, W, H, hg) => { for (let i = 0; i < 9; i++) { const x = W * 0.12 + i * W * 0.085; g.fillStyle = '#15171a'; g.beginPath(); g.roundRect(x, H * 0.62, W * 0.035, H * 0.3, 8); g.fill(); hg.fillStyle = '#000'; hg.beginPath(); hg.roundRect(x, H * 0.62, W * 0.035, H * 0.3, 8); hg.fill(); } } });
const sideM = vents(); sideM.metalness = 1; sideM.roughness = 0.22;
const HX0 = -0.112, HX1 = 0.162, HCX = (HX0 + HX1) / 2, HW = HX1 - HX0, HHt = 0.19, HD = 0.13;
function hpart(geo, mat, p, from, rotFrom = [0, 0, 0], extra) { const o = mk(geo, mat, HOUSE); o.userData = { home: p, from, rf: rotFrom }; HPARTS.push(o); if (extra) extra(o); return o; }
hpart(RB(HW, 0.006, HD, 0.002), chrome, V(HCX, 0.006, 0), V(HCX, -0.3, 0.1), [0.6, 0, 0]);
hpart(RB(HW, HHt, 0.006, 0.004), redPaint, V(HCX, HHt / 2 + 0.004, HD / 2), V(HCX, 0.1, 0.55), [0.8, 0.3, 0]);
hpart(RB(HW, HHt, 0.006, 0.004), redPaint, V(HCX, HHt / 2 + 0.004, -HD / 2), V(HCX, 0.1, -0.55), [-0.8, -0.3, 0]);
hpart(RB(0.006, HHt, HD, 0.004), sideM, V(HX0, HHt / 2 + 0.004, 0), V(-0.55, 0.15, 0.05), [0, 0, 0.9], o => o.rotation.y = 0);
const RSIDE = hpart(RB(0.006, HHt, HD, 0.004), sideM, V(HX1, HHt / 2 + 0.004, 0), V(0.7, 0.15, 0.05), [0, 0, -0.9]);
const slotStrip = (z) => hpart(RB(0.15, 0.006, 0.047, 0.002), chrome, V(0, HHt + 0.004, z), V(0, 0.55, z * 6), [z > 0 ? 0.7 : -0.7, 0, 0]);
slotStrip(0.0415); slotStrip(-0.0415);
hpart(RB(0.037, 0.006, HD, 0.002), chrome, V(HX0 + 0.0185, HHt + 0.004, 0), V(-0.4, 0.5, 0), [0, 0, 0.6]);
hpart(RB(0.087, 0.006, HD, 0.002), chrome, V(HX1 - 0.0435, HHt + 0.004, 0), V(0.5, 0.5, 0), [0, 0, -0.6]);
for (const [x, z] of [[HX0 + 0.02, 0.05], [HX1 - 0.02, 0.05], [HX0 + 0.02, -0.05], [HX1 - 0.02, -0.05]]) hpart(new THREE.CylinderGeometry(0.009, 0.011, 0.006, 16), rubberM, V(x, 0.0, z), V(x, -0.25, z), [1, 0, 0]);
const DIAL = hpart(new THREE.CylinderGeometry(0.014, 0.015, 0.012, 24), mustard, V(0.125, 0.05, HD / 2 + 0.008), V(0.4, 0.05, 0.5), [0, 0, 0], o => o.rotation.x = Math.PI / 2);
const scaleTex = ctex(canv(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#f1ece2'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.fillStyle = '#222'; g.font = '700 40px DejaVu Sans'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 6; i++) { const a = -Math.PI * 0.75 + (i - 1) / 5 * Math.PI * 1.5; g.fillText(String(i), 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); } }));
const SCALE = hpart(new THREE.CircleGeometry(0.026, 32), phys({ map: scaleTex, roughness: 0.5 }), V(0.125, 0.05, HD / 2 + 0.0045), V(0.125, 0.4, 0.4), [0, 0, 0]);
const BADGE = hpart(RB(0.06, 0.016, 0.0016, 0.004), chrome, V(-0.02, 0.15, HD / 2 + 0.0045), V(-0.02, 0.5, 0.45), [0, 0, 0.5]);
const badgeTxt = hpart(new THREE.PlaneGeometry(0.056, 0.013), new THREE.MeshBasicMaterial({ map: ctex(canv(512, 116, (g, w, h) => { g.fillStyle = '#b01a20'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3e7c8'; g.font = 'italic 900 72px DejaVu Serif'; g.textAlign = 'center'; g.fillText('AUTO-POP', w / 2, 84); })), transparent: false }), V(-0.02, 0.15, HD / 2 + 0.0063), V(-0.02, 0.5, 0.46), [0, 0, 0.5]); badgeTxt.castShadow = false;
const TRAY = hpart(RB(0.06, 0.008, 0.008, 0.003), chrome, V(0.0, 0.015, HD / 2 + 0.004), V(0.0, -0.2, 0.4), [0, 0, 0]);
HOUSE.visible = false;

// ================================================================ PAYOFF: Küche am Morgen
const KITCHEN = grp(); KITCHEN.visible = false;
const counterTop = woodMat('#6a4228', '#3e2614', '40,22,10', 21)[0]; counterTop.map.repeat.set(3, 1); counterTop.normalMap.repeat.set(3, 1);
mk(RB(3.2, 0.04, 0.75, 0.006), counterTop, KITCHEN, 0, -0.02, 0.0);
mk(RB(3.2, 0.9, 0.04, 0.004), procMat({ base: '#f1efe9', spots: 2000, spotSize: 1, strength: 0.6, rough: 0.5, seed: 91, extra: (g, w, h) => { g.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 3, h); } }), KITCHEN, 0, -0.47, 0.37);
const tileC = canv(512, 512, (g, w, h) => { g.fillStyle = '#d6d1c6'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { const ox = (y % 2) * 64; g.fillStyle = ['#7fb6c2', '#86bcc7', '#78adb9'][(x + y) % 3]; g.fillRect(x * 128 + ox + 3, y * 64 + 3, 122, 58); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x * 128 + ox + 6, y * 64 + 6, 116, 10); } });
const tileH = canv(512, 512, (g, w, h) => { g.fillStyle = '#222'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { const ox = (y % 2) * 64; g.fillStyle = '#ddd'; g.fillRect(x * 128 + ox + 3, y * 64 + 3, 122, 58); } });
const tileM = phys({ map: ctex(tileC, [6, 1.6]), normalMap: (() => { const t = heightToNormal(tileH, 3); t.repeat.set(6, 1.6); return t; })(), roughness: 0.18, clearcoat: 0.8, color: '#ffffff' });
mk(new THREE.PlaneGeometry(3.2, 0.62), tileM, KITCHEN, 0, 0.31, -0.37);
const wallM = procMat({ base: '#f2e6cf', spots: 5000, spotSize: 1.5, strength: 1.0, rough: 0.9, seed: 93 });
mk(new THREE.PlaneGeometry(3.2, 1.6), wallM, KITCHEN, 0, 1.42, -0.37);
// Fenster links
const WIN = grp(KITCHEN, -0.62, 0.62, -0.365); { const sky = mk(new THREE.PlaneGeometry(0.7, 0.62), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fd0f2'); gr.addColorStop(1, '#ffe7b8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,248,220,0.9)'; g.beginPath(); g.arc(70, 190, 34, 0, 7); g.fill(); g.fillStyle = '#7aa36a'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(i * 24, 250, 30 + (i % 3) * 8, 0, 7); g.fill(); } }) }), WIN, 0, 0, -0.01); sky.castShadow = sky.receiveShadow = false;
  const fm = procMat({ base: '#f6f4ef', spots: 3000, spotSize: 1, strength: 0.6, rough: 0.4, seed: 95 }); for (const [x, y, w, h] of [[0, 0.33, 0.78, 0.05], [0, -0.33, 0.78, 0.05], [-0.37, 0, 0.05, 0.7], [0.37, 0, 0.05, 0.7], [0, 0, 0.025, 0.62], [0, 0.03, 0.7, 0.025]]) mk(new THREE.BoxGeometry(w, h, 0.04), fm, WIN, x, y, 0.0);
  mk(RB(0.84, 0.025, 0.08, 0.005), fm, WIN, 0, -0.36, 0.03);
  const pot = mk(new THREE.CylinderGeometry(0.03, 0.022, 0.05, 16), procMat({ base: '#b8603c', spots: 4000, spotSize: 1.2, strength: 1.5, rough: 0.85, seed: 97 }), WIN, 0.22, -0.32, 0.04); for (let i = 0; i < 7; i++) { const lf = mk(new THREE.SphereGeometry(0.018, 10, 8), phys({ color: '#3f8a3a', roughness: 0.6 }), WIN, 0.22 + Math.cos(i) * 0.02, -0.28 + i * 0.006, 0.04 + Math.sin(i * 2) * 0.02); lf.scale.set(1, 0.4, 1.6); lf.rotation.set(i, i * 2, 0); } }
// Kaffeemaschine rechts
const COFFEE = grp(KITCHEN, 0.36, 0, -0.2); { const bodyM = procMat({ base: '#1f2124', spots: 6000, spotSize: 0.8, strength: 0.8, rough: 0.35, clear: 0.6, seed: 101 }); mk(RB(0.2, 0.34, 0.2, 0.02), bodyM, COFFEE, 0, 0.17, -0.03); mk(RB(0.2, 0.05, 0.26, 0.015), bodyM, COFFEE, 0, 0.34, 0.0); mk(RB(0.16, 0.012, 0.12, 0.004), chrome, COFFEE, 0, 0.01, 0.07); for (let i = 0; i < 7; i++) mk(new THREE.BoxGeometry(0.004, 0.002, 0.1), blackM, COFFEE, -0.06 + i * 0.02, 0.0165, 0.07); mk(new THREE.CylinderGeometry(0.012, 0.008, 0.03, 16), chrome, COFFEE, 0, 0.3, 0.07); mk(new THREE.CylinderGeometry(0.008, 0.008, 0.004, 16), phys({ color: '#4dff7a', emissive: '#2aff5a', emissiveIntensity: 1.5 }), COFFEE, 0.07, 0.31, 0.131).rotation.x = Math.PI / 2; }
const CUPM = phys({ color: '#f4f1ea', roughness: 0.2, clearcoat: 1 });
const CUP = grp(COFFEE, 0, 0.0165, 0.07); { const pts = []; for (let i = 0; i <= 10; i++) pts.push(new THREE.Vector2(0.026 + i * 0.0012, i * 0.0065)); pts.push(new THREE.Vector2(0.036, 0.065)); for (let i = 10; i >= 0; i--) pts.push(new THREE.Vector2(0.023 + i * 0.0012, 0.004 + i * 0.006)); mk(new THREE.LatheGeometry(pts, 32), CUPM, CUP); const h = mk(new THREE.TorusGeometry(0.016, 0.004, 8, 16, Math.PI), CUPM, CUP, 0.037, 0.034, 0); h.rotation.z = -Math.PI / 2; }
const COFFEE_LIQ = mk(new THREE.CylinderGeometry(0.03, 0.025, 1, 24), phys({ color: '#3a1f10', roughness: 0.15, clearcoat: 1 }), CUP, 0, 0.004, 0); COFFEE_LIQ.castShadow = false;
const STREAM = mk(new THREE.CylinderGeometry(0.0022, 0.0022, 1, 8), phys({ color: '#3a1f10', roughness: 0.1 }), COFFEE, 0, 0.2, 0.07); STREAM.castShadow = false;
const STEAM = []; for (let i = 0; i < 12; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); KITCHEN.add(s); STEAM.push(s); }
// Teller, Butter, Messer
const PLATE_K = grp(KITCHEN, -0.3, 0, 0.1); { mk(new THREE.CylinderGeometry(0.1, 0.075, 0.014, 40), CUPM, PLATE_K, 0, 0.007, 0); mk(RB(0.05, 0.022, 0.032, 0.004), phys({ color: '#f7e08a', roughness: 0.45, clearcoat: 0.3 }), PLATE_K, 0.02, 0.025, -0.01); const kn = grp(PLATE_K, -0.03, 0.017, 0.03); kn.rotation.y = 0.5; mk(RB(0.09, 0.003, 0.016, 0.0012), chrome, kn, 0.04, 0, 0); mk(RB(0.075, 0.01, 0.014, 0.004), woodDark, kn, -0.04, 0.002, 0); }
// Wanduhr 7:02
const CLOCK = grp(KITCHEN, 0.18, 0.86, -0.36); { mk(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 40), chrome, CLOCK).rotation.x = Math.PI / 2; mk(new THREE.CircleGeometry(0.09, 40), new THREE.MeshStandardMaterial({ map: ctex(canv(256, 256, (g, w, h) => { g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, h); g.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.save(); g.translate(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); g.rotate(a); g.fillRect(-3, -10, 6, 20); g.restore(); } g.strokeStyle = '#111'; g.lineCap = 'round'; const hr = (7 + 2 / 60) / 12 * Math.PI * 2, mn = 2 / 60 * Math.PI * 2; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(hr) * 60, 128 - Math.cos(hr) * 60); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(mn) * 95, 128 - Math.cos(mn) * 95); g.stroke(); })), roughness: 0.5 }), CLOCK, 0, 0, 0.0105); }
// Oberschrank
mk(RB(1.4, 0.5, 0.35, 0.01), procMat({ base: '#e9e4d8', spots: 4000, spotSize: 1, strength: 0.8, rough: 0.5, seed: 103 }), KITCHEN, 0.9, 1.35, -0.2);
const sunK = new THREE.DirectionalLight('#ffe2b0', 0); sunK.castShadow = true; sunK.shadow.mapSize.set(2048, 2048); sunK.shadow.camera.left = -1; sunK.shadow.camera.right = 1; sunK.shadow.camera.top = 1; sunK.shadow.camera.bottom = -1; sunK.shadow.camera.far = 6; sunK.shadow.camera.updateProjectionMatrix(); sunK.shadow.bias = -0.0004; sunK.shadow.radius = 4; scene.add(sunK, sunK.target);
const kHemi = new THREE.HemisphereLight('#fff4e0', '#8a6a50', 0); scene.add(kHemi);

// ================================================================ HILFEN PRO FRAME
const ALL = [FK, BR1, BOWL, PLATE, PLUG, FOOT, GRID, BR2, BR3, DOORS[0], DOORS[1], BR4, PLATE2, BR5, GUIDE, CARR, ANCHOR, LEVER, LEVER_SCREW, HOOK, BIMET, BIMET_SCREW, HOUSE, PINS[0], PINS[1], JUMP, PLIERS, CUTTER, DRIVER, SPOOL, SPOOL2, ...CAB, ...CU_TIPS, ...GRID_SCREWS];
let curT = 0;
function setB(B, a, b, bot = 0) { B.userData.U.uA.value = a; B.userData.U.uB.value = b; B.userData.U.uBot.value = bot; }
function screwIn(sc, t0, dur, home, axis, travel = 0.012, turns = 8, q0) { // Schraube fliegt ein, setzt an, dreht sich rein
  const t = curT; sc.visible = t >= t0 - 0.3; if (!sc.visible) return; const ax = axis.clone().normalize(); const base = q0 || qFromTo(V(0, -1, 0), ax.clone().negate().multiplyScalar(-1));
  const qa = qFromTo(V(0, -1, 0), ax.clone().multiplyScalar(-1)); // Schraubenachse zeigt in -ax (Kopf außen)
  const u = seg(t, t0, t0 + dur); const pre = seg(t, t0 - 0.3, t0);
  const out = ax.clone().multiplyScalar(travel * (1 - eIO(u)) + 0.05 * (1 - eOut(pre)));
  sc.position.copy(home).add(out); sc.quaternion.copy(qa).multiply(E(0, -eIO(u) * turns * Math.PI * 2, 0)); }
function smokeAt(list, i0, n, t, src, t0, t1, spread = 0.02, rise = 0.25, col = '#4f4f55', op = 0.35) { for (let k = 0; k < n; k++) { const s = list[i0 + k]; const per = 1.6; const ph = ((t - t0) / per + k / n) % 1; if (t < t0 || t > t1 + per) { continue; } const age = ph * per; const born = t - age; if (born < t0 || born > t1) continue; s.visible = true; s.material.color.set(col); s.position.copy(src).add(V(Math.sin(k * 2.3) * spread + age * 0.02, age * rise, Math.cos(k * 1.7) * spread)); s.scale.setScalar(0.05 * (0.6 + age * 2.2)); s.material.opacity = op * Math.sin(ph * Math.PI); } }
function sparkBurst(t, t0, p, n = 12, sp = 0.25, life = 0.6, i0 = 0, dirUp = 1) { for (let k = 0; k < n; k++) { const s = SPARKS[(i0 + k) % SPARKS.length]; const age = t - t0 - (k % 4) * 0.02; if (age < 0 || age > life) continue; s.visible = true; const a = k * 2.399, el = 0.3 + (k % 5) * 0.18; const v = V(Math.cos(a) * Math.cos(el), Math.sin(el) * dirUp, Math.sin(a) * Math.cos(el)).multiplyScalar(sp * (0.6 + (k % 3) * 0.25)); s.position.copy(p).addScaledVector(v, age).add(V(0, -1.2 * age * age, 0)); s.scale.setScalar(1.2 * (1 - age / life) + 0.1); } }
function wireGlow(m, k, hot = '#ff3300') { m.emissive.set(hot); m.emissiveIntensity = k * 3.2; }

// ================================================================ ZUSTAND PRO FRAME
function apply(t) {
  curT = t;
  ALL.forEach(o => o.visible = false); SMOKE.forEach(s => s.visible = false); SPARKS.forEach(s => s.visible = false); BEADS.forEach(b => b.visible = false);
  KITCHEN.visible = false; glowL.intensity = 0; coalL.intensity = 0; SPRING.visible = false;
  wireGlow(ironWire, 0); wireGlow(nicrWire, 0); clothM.emissive.set('#000');
  if (t < T.s2 + 1.6) stage1(t);
  if (t >= T.s2 + 0.6 && t < T.s5 + 1.0) plateStage(t);
  if (t >= T.s5) stage5(t);
  if (t >= 23.75) cables(t);
}

// ---------------------------------------------------------------- STUFE 1
const FKP = V(-0.065, 0.30, 0);
function stage1(t) {
  stage1a(t); if (t >= 4.45 && t < 16.4) { FK.updateWorldMatrix(true, false); BR1.visible = true; BR1.position.copy(V(brX1(t), 0, 0).applyMatrix4(FK.matrixWorld)); BR1.quaternion.copy(FK.quaternion).multiply(E(0, Math.PI / 2, 0)); }
}
const brX1 = t => lerp(0.42, 0.065, eOut(seg(t, 4.45, 5.3)));
function stage1a(t) {
  FK.visible = true; const rot = eIO(seg(t, 3.95, 4.45)); FK.position.copy(V(0, 0.42, 0).lerp(FKP, rot)); FK.rotation.set(0, 0, Math.PI / 2 * (1 - rot)); FK.updateWorldMatrix(true, true);
  // Draht kommt aus der Rolle: Rolle fährt an der wachsenden Spitze entlang, Zange biegt an den drei Knickstellen
  const DRAW = [0.2, 1.8]; const uH = eIO(seg(t, DRAW[0], DRAW[1])); grow(WH, uH); const uC = eIO(seg(t, 2.6, 3.7)); grow(WC, uC);
  FK.updateWorldMatrix(true, false); const toW = p => p.clone().applyMatrix4(FK.matrixWorld); const dirW = d => d.clone().applyQuaternion(FK.quaternion);
  const tAt = u => { let a = DRAW[0], b = DRAW[1]; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (eIO(seg(m, DRAW[0], DRAW[1])) < u) a = m; else b = m; } return (a + b) / 2; };
  const spoolOn = (curve, u) => { const uu = Math.max(0.0005, Math.min(0.9995, u)); const lp = curve.getPointAt(uu); const tip = toW(lp); const tg = dirW(curve.getTangentAt(uu)).normalize(); tip.add(tg.multiplyScalar(0.026)); if (curve === WC.userData.curve) tip.add(dirW(V(0, lp.y, lp.z).normalize()).multiplyScalar(0.03)); return tip; };
  if (t < 4.25) { SPOOL.visible = true; let sp; const startP = spoolOn(HP, 0), endP = spoolOn(HP, 1), wrapS = spoolOn(WC.userData.curve, 0), wrapE = spoolOn(WC.userData.curve, 1);
    if (t < DRAW[0]) sp = fly(t, -0.3, DRAW[0], startP.clone().add(V(0.35, 0.25, -0.1)), startP, 0.6, 0.03);
    else if (t < DRAW[1]) sp = spoolOn(HP, uH);
    else if (t < 2.6) { const u = eIO(seg(t, 2.0, 2.55)); sp = endP.clone().lerp(wrapS, u).add(V(0, 0, 0.06 * Math.sin(u * Math.PI))); }
    else if (t < 3.7) sp = spoolOn(WC.userData.curve, uC);
    else sp = wrapE.clone().add(V(0.4, -0.1, 0.2).multiplyScalar(eIn(seg(t, 3.85, 4.25))));
    SPOOL.position.copy(sp); const arc = uH * 0.53 + uC * 0.5; SPOOL.rotation.set(0, 0, Math.PI / 2); SPOOL.rotateY(-arc / 0.017); }
  // Zange: fliegt ein, biegt nacheinander an den drei Knicken (ohne Sprünge), fliegt raus
  if (t > 0.05 && t < 2.2) { PLIERS.visible = true; PLIERS.rotation.set(-1.25, 0.35, 0.95); const tb = BENDS.map(tAt); const P = BENDS.map(u => toW(HP.getPointAt(u)));
    const jaw = V(-0.03, 0, 0).applyEuler(PLIERS.rotation); const at = p => p.clone().sub(jaw).add(V(0, 0, 0.004));
    const sq = (tt, t0) => { const a = seg(tt, t0 - 0.06, t0 + 0.04), b = seg(tt, t0 + 0.16, t0 + 0.26); return 0.35 - 0.3 * eIO(a) * (1 - eIO(b)); };
    let pos;
    if (t < tb[0] - 0.12) pos = fly(t, 0.05, tb[0] - 0.12, at(P[0]).add(V(0.25, 0.1, 0.2)), at(P[0]), 0.7, 0.02);
    else if (t < tb[0] + 0.26) pos = at(P[0]);
    else if (t < tb[1] - 0.1) pos = at(P[0]).lerp(at(P[1]), eIO(seg(t, tb[0] + 0.26, tb[1] - 0.1)));
    else if (t < tb[1] + 0.26) pos = at(P[1]);
    else if (t < tb[2] - 0.1) pos = at(P[1]).lerp(at(P[2]), eIO(seg(t, tb[1] + 0.26, tb[2] - 0.1)));
    else pos = at(P[2]).add(V(0.25, 0.1, 0.2).multiplyScalar(eIn(seg(t, tb[2] + 0.3, 2.2))));
    PLIERS.position.copy(pos); setPliers(PLIERS, Math.min(sq(t, tb[0]), sq(t, tb[1]), sq(t, tb[2]))); }
  // Seitenschneider: knipst den Draht an der Rolle ab (Ende der Gabel, dann Ende der Wicklung)
  const snip = (t0, p) => { if (t < t0 - 0.25 || t > t0 + 0.35) return; CUTTER.visible = true; CUTTER.rotation.set(-1.3, -0.5, 1.6); const jaw = V(-0.03, 0, 0).applyEuler(CUTTER.rotation); const inK = 1 - eOut(seg(t, t0 - 0.25, t0 - 0.05)) + eIn(seg(t, t0 + 0.15, t0 + 0.35)); CUTTER.position.copy(p).sub(jaw).add(V(0.18, 0.06, 0.15).multiplyScalar(inK)); setPliers(CUTTER, t < t0 ? 0.6 : 0.05 + 0.5 * seg(t, t0 + 0.1, t0 + 0.2)); };
  snip(1.9, toW(HP.getPointAt(0.995))); snip(3.75, toW(WC.userData.curve.getPointAt(0.995)));
  // Holzstiel gleitet von unten auf den Schaft, dann wird der Draht drumgewickelt
  HANDLE.visible = t >= 2.05; HANDLE.position.set(-0.3 * (1 - eOut(seg(t, 2.05, 2.55))), 0, 0); HANDLE.rotation.set(0, 0, 0);
  // Gabel bleibt still, Brot ist bei x=0
  // Glutschale kommt von unten, Glut glimmt auf
  BOWL.visible = t >= 5.4; BOWL.position.copy(fly(t, 5.4, 6.4, V(0.0, -0.35, 0.1), V(0, 0, 0), 0.8, 0)); const glow = eOut(seg(t, 6.2, 7.2)) * (1 - eIO(seg(t, 15.0, 15.8)));
  COALM.forEach((m, i) => m.emissiveIntensity = glow * (1.1 + 0.5 * Math.sin(t * (2.1 + i * 0.7) + i * 2)));
  coalL.intensity = glow * 0.9; glowL.position.set(0, 0.2, 0);
  // Bräunung von unten
  const tb = eIO(seg(t, 7.6, 10.2)) * 0.45 + eIO(seg(t, 10.3, 12.0)) * 0.55; setB(BR1, 0, 0, tb * 0.95);
  // Rauch + Funken
  if (t >= 10.3 && t < 16.0) smokeAt(SMOKE, 0, 12, t, V(0, 0.25, 0), 10.3, 15.0, 0.03, 0.22, '#45454a', 0.32);
  if (t >= 6.6 && t < 14.8) for (let k = 0; k < 10; k++) { const s = SPARKS[k]; const per = 1.3; const ph = ((t - 6.6) / per + k / 10) % 1; s.visible = true; s.position.set(Math.sin(k * 2.7) * 0.08, 0.07 + ph * 0.22, Math.cos(k * 1.9) * 0.06 + Math.sin(ph * 6 + k) * 0.01); s.scale.setScalar((1 - ph) * 1.1 * glow); }
  // Griff zittert, Funken springen zum Stiel
  if (t >= 12.9 && t < 14.9) { const k = bump(t, 12.9, 14.9); FK.position.add(V(0, Math.sin(t * 61) * 0.0025 * k, Math.sin(t * 47) * 0.002 * k)); FK.rotation.x = Math.sin(t * 53) * 0.02 * k; sparkBurst(t, 13.1, V(-0.2, 0.24, 0.0), 10, 0.2, 0.7, 12); }
  // Feuer weg: Gabel + Brot fliegen weg, Schale sinkt nach unten
  if (t >= T.s2) { const u = eIn(seg(t, 15.2, 16.1)); FK.position.add(V(-0.6, 0.5, -0.3).multiplyScalar(u)); FK.rotation.z = u * 1.5; BOWL.position.y -= 0.6 * eIn(seg(t, 15.5, 16.4)); if (t > 16.4) { FK.visible = false; BOWL.visible = false; } if (t < 15.6) smokeAt(SMOKE, 12, 10, t, V(0, 0.1, 0), 15.0, 15.5, 0.05, 0.35, '#8d8d92', 0.4); }
}

  // Kabel (Stecker am Boden)
function cables(t) {
  { PLUG.visible = t >= 23.85; PLUG.position.copy(fly(t, 23.85, 24.2, V(-0.6, 0.2, 0.35), V(-0.36, 0.016, 0.2), 0.8, 0.04));
    const plugEnd = W2(PLUG, 0.025, 0, 0); const split = W2(PLATE, 0, -PH / 2 - 0.035, 0.004); const cL = W2(CLAMPS[0], 0, -0.009, 0.003), cR = W2(CLAMPS[1], 0, -0.009, 0.003);
    const mid = plugEnd.clone().lerp(split, 0.5); mid.y = Math.min(mid.y, 0.02);
    setCable(CAB[0], [plugEnd, plugEnd.clone().add(V(0.05, -0.008, -0.02)), mid, split.clone().add(V(0, -0.02, 0.01)), split], eIO(seg(t, 23.9, 24.45)), 0.0035);
    setCable(CAB[1], [split, split.clone().lerp(cL, 0.5).add(V(0, 0, 0.006)), cL.clone().add(V(0, -0.004, 0.002)), cL], eIO(seg(t, 24.4, 24.75)), 0.0022);
    setCable(CAB[2], [split, split.clone().lerp(cR, 0.5).add(V(0, 0, 0.006)), cR.clone().add(V(0, -0.004, 0.002)), cR], eIO(seg(t, 24.45, 24.8)), 0.0022);
    // Strompfad-Perlen
    if (t >= 26.4 && t < 28.3) BEADS.forEach((b, i) => { const ph = ((t - 26.4) * 0.9 + (i % 4) * 0.25) % 1; const c0 = CAB[0].userData.curve, c1 = CAB[1 + (i % 2)].userData.curve; b.visible = true; b.position.copy(ph < 0.65 ? c0.getPointAt(ph / 0.65) : c1.getPointAt((ph - 0.65) / 0.35)); b.scale.setScalar(0.8 + 0.4 * Math.sin(t * 20 + i)); });
    if (t >= 26.4 && t < 28.6) { clothM.emissive.set('#ffb020'); clothM.emissiveIntensity = 0.25 * bump(t, 26.4, 28.6); }
  }
}
// ---------------------------------------------------------------- STUFE 2–4: Platte
const PL2 = V(0, 0.14, 0), PL3 = V(0, 0.105, 0);
function plateRotX(t) { return -Math.PI / 2 * (1 - eIO(seg(t, 38.6, 39.5))); }
function plateStage(t) {
  PLATE.visible = true;
  // Platte fliegt ein (liegend), später aufrichten, in Stufe 5 nach hinten
  let p = fly(t, 15.6, 16.6, V(0.55, 0.45, -0.35), PL2, 0.8, 0.05); p = p.lerp(PL3, eIO(seg(t, 38.6, 39.5)));
  if (t >= T.s5) p.z = lerp(0, -0.026, eIO(seg(t, 57.2, 57.8)));
  PLATE.position.copy(p); PLATE.rotation.set(plateRotX(t) + (1 - eBk(seg(t, 15.6, 16.6))) * 1.2, (1 - eBk(seg(t, 15.6, 16.6))) * 2.0, 0);
  // Eisendraht wickelt sich (Rolle folgt), bricht, wird abgewickelt
  const uFe = eIO(seg(t, 16.8, 20.3)); const unw = 1 - eIO(seg(t, 33.8, 34.6));
  if (t < 31.84) { grow(WIRE_FE, uFe); WIRE_FE2.visible = false; }
  else { grow(WIRE_FE, Math.min(BREAK_U - 0.006, unw), 0); grow(WIRE_FE2, unw, BREAK_U + 0.006); }
  if (t > 16.55 && t < 20.6) { SPOOL.visible = true; const lp = WINDC.getPointAt(Math.max(0.001, uFe)); const wp = lp.clone().applyMatrix4(PLATE.matrixWorld); const inK = 1 - eOut(seg(t, 16.55, 16.8)) + eIn(seg(t, 20.3, 20.6)); SPOOL.position.copy(wp).add(V(0, 0.03 + inK * 0.25, 0.02 + inK * 0.1)); SPOOL.rotation.set(0, 0, t * 8); }
  if (t > 33.7 && t < 34.8) { SPOOL.visible = true; const lp = WINDC.getPointAt(Math.max(0.001, unw)); const wp = lp.clone().applyMatrix4(PLATE.matrixWorld); const inK = 1 - eOut(seg(t, 33.7, 33.85)) + eIn(seg(t, 34.55, 34.8)); SPOOL.position.copy(wp).add(V(0, 0.03 + inK * 0.25, 0.02 + inK * 0.1)); SPOOL.rotation.set(0, 0, -t * 8); }
  const uNi = eIO(seg(t, 34.6, 35.75)); grow(WIRE_NI, uNi);
  if (t > 34.4 && t < 36.0) { SPOOL2.visible = true; const lp = WINDC.getPointAt(Math.max(0.001, uNi)); const wp = lp.clone().applyMatrix4(PLATE.matrixWorld); const inK = 1 - eOut(seg(t, 34.4, 34.6)) + eIn(seg(t, 35.75, 36.0)); SPOOL2.position.copy(wp).add(V(0, 0.03 + inK * 0.25, 0.02 + inK * 0.1)); SPOOL2.rotation.set(0, 0, t * 8); }
  // Klemmen
  CLAMPS.forEach((C, i) => { const t0 = 23.7 + i * 0.12; C.visible = t >= t0; C.position.z = 0.0028 + 0.08 * (1 - eBk(seg(t, t0, t0 + 0.35))); const ts = 25.0 + i * 0.25; C.userData.sc.position.z = 0.009 + 0.006 * (1 - eIO(seg(t, ts, ts + 0.4))); C.userData.sc.rotation.set(Math.PI / 2, seg(t, ts, ts + 0.4) * 30, 0); C.userData.cu.visible = t >= 24.75; C.userData.cu.scale.setScalar(Math.max(0.01, eBk(seg(t, 24.75, 24.95)))); });
  // Glühen: Eisen 27.3–31.84 (Zeitraffer flackert), Nickel-Chrom ab 36.0
  const feG = eIO(seg(t, 27.3, 29.0)) * (t < 31.84 ? 1 : 1 - eOut(seg(t, 31.84, 32.4))); const flick = t > 29.95 && t < 31.84 ? 0.75 + 0.25 * Math.sin(t * 37) * Math.sin(t * 13) : 1;
  wireGlow(ironWire, feG * flick); if (t > 29.95) { ironWire.color.set(t < 31.84 ? '#6a4a3a' : '#5a4038'); ironWire.roughness = 0.85; } else { ironWire.color.set('#4d4a47'); ironWire.roughness = 0.5; }
  const niG = eIO(seg(t, 35.9, 37.0)) * (1 - eIO(seg(t, 39.2, 39.8))) + eIO(seg(t, 41.6, 42.3)) * (1 - eIO(seg(t, 56.2, 56.8)));
  if (t < T.s5) wireGlow(nicrWire, niG);
  glowL.intensity = Math.max(feG * flick, niG) * 0.8; glowL.position.copy(W2(PLATE, 0, 0, 0.04));
  if (t >= 31.84 && t < 33.0) sparkBurst(t, 31.84, WINDC.getPointAt(BREAK_U).applyMatrix4(PLATE.matrixWorld), 14, 0.35, 0.7, 0);
  // Brot Stufe 2 (liegend über der Platte)
  if (t >= 25.9 && t < 33.6) { BR2.visible = true; let bp = fly(t, 25.9, 26.8, V(-0.3, 0.45, 0.2), V(0, 0.205, 0), 0.8, 0.04); if (t >= 32.0) bp.add(V(0.5, 0.45, -0.2).multiplyScalar(eIn(seg(t, 32.2, 33.4)))); BR2.position.copy(bp); BR2.quaternion.copy(E(-Math.PI / 2 + (t > 32.0 ? eIn(seg(t, 32.0, 33.4)) * 3 : 0), 0, (1 - eBk(seg(t, 25.9, 26.8))) * 1.5)); setB(BR2, 0, eIO(seg(t, 28.3, 31.6)) * 0.55); }
  // Stufe 3: Fuß + Schrauben, Gitter + Schrauben, Brot
  if (t >= 39.1 && t < T.s5 + 0.9) { FOOT.visible = true; FOOT.position.copy(fly(t, 39.1, 39.65, V(0, -0.35, 0.05), V(0, 0, 0), 0.8, 0)); if (t >= T.s5) FOOT.position.y -= 0.5 * eIn(seg(t, 57.0, 57.7));
    FOOT_SCREWS.forEach((sc, i) => { sc.visible = t >= 39.5 + i * 0.25; screwIn(sc, 39.75 + i * 0.25, 0.3, sc.userData.home, V(0, 1, 0), 0.012, 6); }); }
  if (t >= 40.0 && t < 47.95) { GRID.visible = true; GRID.position.copy(fly(t, 40.0, 40.45, V(0.0, 0.1, 0.35), V(0, 0, 0.045), 0.8, 0.03)); GRID.rotation.set(0, (1 - eBk(seg(t, 40.0, 40.45))) * 1.5, 0);
    GRID_SCREWS.forEach((sc, i) => { const t0 = 40.5 + i * 0.2; if (t < 47.95) screwIn(sc, t0, 0.17, sc.userData.loc.clone().add(V(0, 0, 0.045)), V(0, 0, 1), 0.01, 5); }); }
  if (t >= 40.45 && t < 41.4) { DRIVER.visible = true; const k = Math.min(3, Math.floor((t - 40.5) / 0.2)); const tgt = GRID_SCREWS[Math.max(0, k)].userData.loc.clone().add(V(0, 0, 0.048)); const inK = 1 - eOut(seg(t, 40.4, 40.5)) + eIn(seg(t, 41.25, 41.4)); DRIVER.position.copy(tgt).add(V(0, 0, inK * 0.2)); DRIVER.quaternion.copy(qFromTo(V(0, 1, 0), V(0, 0, 1))).multiply(E(0, -t * 30, 0)); }
  if (t >= 41.0 && t < 48.2) { BR3.visible = true; let bp = fly(t, 41.0, 41.6, V(0, 0.42, 0.024), V(0, 0.1, 0.024), 0.5, 0); let q = E(0, 0, 0);
    if (t >= 44.4 && t < 46.4) { const up = eOut(seg(t, 44.4, 44.9)) * (1 - eIn(seg(t, 45.8, 46.35))); bp.y += 0.13 * up; const sp = eIO(seg(t, 44.85, 45.65)); const tw = Math.sin(t * 40) * 0.08 * bump(t, 44.8, 45.8); q = E(tw, sp * Math.PI, tw * 0.5); } else if (t >= 46.4) q = E(0, Math.PI, 0);
    if (t >= 46.9 && t < 47.6) bp.x += Math.sin(t * 70) * 0.003 * bump(t, 46.9, 47.6);
    BR3.position.copy(bp); BR3.quaternion.copy(q); const b1 = eIO(seg(t, 42.0, 44.1)) * 0.55, b2 = eIO(seg(t, 46.4, 47.8)) * 0.3; setB(BR3, b2, b1); }
  // Stufe 4: Klappen
  if (t >= 47.9 && t < T.s5 + 0.8) stage4(t);
}
function doorAngle(t) { return 1.45 * eIO(seg(t, 50.3, 50.95)) * (1 - eIO(seg(t, 51.5, 52.35))); }
function stage4(t) {
  DOORS.forEach((D, i) => { const s = D.userData.s; D.visible = i === 0 || t >= 48.2; grow(D.userData.spring, eIO(seg(t, 48.3 + i * 0.3, 48.8 + i * 0.3))); const home = V(0, HINGE_Y, s * HINGE_Z);
    if (i === 0) D.position.copy(home); else D.position.copy(fly(t, 48.2, 48.75, V(0.1, 0.35, -0.4), home, 0.8, 0.04));
    let rx = s * doorAngle(t); if (i === 1) rx += (1 - eBk(seg(t, 48.2, 48.75))) * 1.2; D.rotation.set(rx, 0, 0);
    D.userData.knuckles.forEach((k, j) => { const t0 = 48.0 + j * 0.08 + i * 0.3; k.visible = t >= t0; k.scale.setScalar(Math.max(0.001, eBk(seg(t, t0, t0 + 0.15), 2))); });
    const kt = 49.15 + i * 0.25; D.userData.knob.visible = t >= kt; D.userData.knob.position.y = 0.135 + 0.08 * (1 - eIO(seg(t, kt, kt + 0.35))); D.userData.knob.rotation.y = seg(t, kt, kt + 0.35) * 25;
    if (t >= T.s5) { const u = eIn(seg(t, 56.95, 57.6)); D.position.add(V(i ? -0.5 : 0.5, 0.35, s * 0.4).multiplyScalar(u)); D.rotation.x += s * u * 2; if (u >= 1) D.visible = false; } });
  GRID.visible = false; GRID_SCREWS.forEach((sc, i) => { const u = seg(t, 47.9 + i * 0.06, 48.3 + i * 0.06); sc.visible = u < 1; const q = qFromTo(V(0, -1, 0), V(0, 0, -1)); sc.position.copy(sc.userData.loc).add(V(0, 0, 0.045 + 0.012 * eIO(seg(t, 47.9, 48.05)))).add(V(i % 2 ? 0.3 : -0.3, 0.2, 0.25).multiplyScalar(eIn(u))); sc.quaternion.copy(q).multiply(E(0, seg(t, 47.9, 48.05) * 20, 0)); });
  PINS.forEach((p, i) => { const s = i ? -1 : 1; const t0 = 48.5 + i * 0.3; p.visible = t >= t0; p.position.set(0.25 * (1 - eIO(seg(t, t0, t0 + 0.45))), HINGE_Y, s * (HINGE_Z - 0.003)); if (t >= T.s5) { const u = eIn(seg(t, 56.95, 57.6)); p.position.add(V(i ? -0.5 : 0.5, 0.35, s * 0.4).multiplyScalar(u)); if (u >= 1) p.visible = false; } });
  // Brote: reiten mit der Klappe, beim Zuklappen wenden sie sich
  [BR3, BR4].forEach((B, i) => { const s = i ? -1 : 1; const D = DOORS[i]; if (t < 48.2) return; B.visible = true;
    const restRel = V(0, 0.065, -s * 0.022); // relativ zum Scharnier
    let ang = s * doorAngle(t); const v = seg(t, 51.5, 52.35); const flip = eIO(v) * Math.PI;
    const rel = restRel.clone().applyQuaternion(E(ang, 0, 0)); let pos = V(0, HINGE_Y, s * HINGE_Z).add(rel); let q = E(ang + s * flip, i === 0 ? Math.PI : 0, 0);
    if (i === 1 && t < 48.75) { pos = fly(t, 48.2, 48.75, V(0.1, 0.4, -0.42), pos, 0.8, 0.04); }
    if (i === 0) q = E(ang + s * flip, Math.PI, 0);
    if (t >= T.s5) { const u = eIn(seg(t, 56.95, 57.6)); pos.add(V(i ? -0.55 : 0.55, 0.45, s * 0.45).multiplyScalar(u)); if (u >= 1) B.visible = false; }
    B.position.copy(pos); B.quaternion.copy(q);
    const black = eIO(seg(t, 54.0, 55.3));
    if (i === 0) setB(B, lerp(0.3 + 0.2 * seg(t, 49.0, 51.4), 1, black), lerp(0.55 + 0.1 * seg(t, 52.4, 53.4), 1, black));
    else setB(B, lerp(0.5 * eIO(seg(t, 49.0, 51.4)), 1, black), lerp(0.45 * eIO(seg(t, 52.4, 53.4)), 1, black));
  });
  if (t >= 54.4 && t < 57.6) { smokeAt(SMOKE, 0, 9, t, V(0, 0.17, 0.03), 54.4, 56.8, 0.04, 0.2, '#3f3f44', 0.42); smokeAt(SMOKE, 9, 9, t, V(0, 0.17, -0.03), 54.6, 56.8, 0.04, 0.2, '#3f3f44', 0.42); }
}

// ---------------------------------------------------------------- STUFE 5 + Payoff + Held
const C_UP = 0.095, C_DN = 0.035;
function carriageY(t) { let y = C_UP; if (t < 61.2) return null; y = lerp(0.03, C_UP, eIO(seg(t, 61.3, 62.0)));
  if (t >= 64.2) y = lerp(C_UP, C_DN, eIO(seg(t, 64.2, 64.9))); if (t >= 72.22) y = lerp(C_DN, C_UP, eOut(seg(t, 72.22, 72.37)));
  if (t >= 74.2 && t < 76.36) y = lerp(C_UP, C_DN, eIO(seg(t, 74.3, 74.75))); if (t >= 76.36 && t < T.hero) y = lerp(C_DN, C_UP, eOut(seg(t, 76.36, 76.48))); return y; }
function stage5(t) {
  const pay = t >= T.pay && t < T.hero;
  // zweite Heizplatte, Jumper
  PLATE2.visible = t >= 57.4; PLATE2.position.copy(fly(t, 57.4, 58.0, V(0.45, 0.4, 0.3), V(0, 0.105, 0.026), 0.8, 0.04)); PLATE2.rotation.set(0, (1 - eBk(seg(t, 57.4, 58.0))) * 2.5, 0); grow(WIRE_NI2, 1);
  if (t >= T.s5 + 1.0) { PLATE.visible = true; PLATE.position.set(0, 0.105, -0.026); PLATE.rotation.set(0, 0, 0); grow(WIRE_NI, 1); WIRE_FE.visible = WIRE_FE2.visible = false; CLAMPS.forEach(C => { C.visible = true; C.position.z = 0.0028; C.userData.sc.position.z = 0.009; C.userData.cu.visible = true; C.userData.cu.scale.setScalar(1); }); }
  const both = eIO(seg(t, 58.9, 59.6)) * (1 - eIO(seg(t, 61.0, 61.4))) + eIO(seg(t, 64.6, 65.2)) * (1 - eIO(seg(t, 72.2, 72.6)));
  const payHot = pay ? (t < 76.36 ? 1 : 1 - eIO(seg(t, 76.36, 76.8))) : 0;
  wireGlow(nicrWire, Math.max(both, payHot) * (pay ? 0.7 : 1)); glowL.intensity = Math.max(both, payHot) * 0.9; glowL.position.set(0, 0.11, 0.06);
  if (t >= 58.0) { JUMP.visible = true; const a = W2(CLAMPS[1], 0, -0.009, 0.003), b = W2(PLATE2, 0.071, -PH / 2 + 0.003, 0.004); JUMP.geometry.dispose(); const c = new THREE.CatmullRomCurve3([a, a.clone().lerp(b, 0.5).add(V(0.01, -0.02, 0)), b]); const g = new THREE.TubeGeometry(c, 20, 0.0018, 6); g.setDrawRange(0, Math.floor(g.index.count * eIO(seg(t, 58.0, 58.35)) / 36) * 36); JUMP.geometry = g; }
  // Klemmen/Kabel im Gehäuse verschwinden erst mit dem Lichtblitz
  const cy = carriageY(t);
  // Brot
  BR5.visible = t >= 58.15; let bp = fly(t, 58.15, 58.8, V(0, 0.45, 0), V(0, 0.105, 0), 0.5, 0); let bq = E(0, 0, 0);
  if (cy !== null) bp.y = Math.max(bp.y, cy + 0.062);
  if (t >= 72.22 && t < 73.6) { const u = seg(t, 72.22, 73.55); const yb = C_UP + 0.062; const peak = 0.33; const yy = u < 0.45 ? lerp(C_DN + 0.062, peak, eOut(u / 0.45)) : lerp(peak, yb, eIn((u - 0.45) / 0.55)); bp.y = yy; bq = E(eIO(u) * Math.PI * 2, 0, 0); }
  if (t >= 76.36 && t < T.hero) { const u = seg(t, 76.36, 77.1); bp.y = cy + 0.062 + Math.sin(u * Math.PI) * 0.05; }
  BR5.position.copy(bp); BR5.quaternion.copy(bq); const bro = eIO(seg(t, 59.2, 61.0)) * 0.35 + eIO(seg(t, 65.0, 72.2)) * 0.25; setB(BR5, bro, bro);
  // Führungsstange, Schlitten, Feder, Anker
  GUIDE.visible = t >= 61.1; GUIDE.position.set(RODX, 0.105 + 0.3 * (1 - eBk(seg(t, 61.1, 61.45), 0.7)), 0);
  ANCHOR.visible = t >= 61.3; ANCHOR.position.set(RODX + 0.004, 0.2 + 0.2 * (1 - eBk(seg(t, 61.3, 61.6))), -0.004);
  if (cy !== null) { CARR.visible = true; const slide = 1 - eOut(seg(t, 61.2, 61.55)); CARR.position.set(-0.4 * slide, cy, 0); }
  if (t >= 62.3 && cy !== null) setSpring(cy + 0.013, 0.197, eIO(seg(t, 62.3, 63.0)));
  // Hebel + Schraube
  if (t >= 63.45) { LEVER.visible = true; LEVER.position.set(RODX + 0.008 + 0.25 * (1 - eBk(seg(t, 63.45, 63.8))), (cy || C_UP), 0); }
  screwIn(LEVER_SCREW, 63.8, 0.3, V(RODX + 0.016, (cy || C_UP) + 0.004, 0), V(0, 1, 0), 0.01, 6); if (t > 64.15) LEVER_SCREW.position.y = (cy || C_UP) + 0.004 + 0.0;
  if (t >= 63.75 && t < 64.25) { DRIVER.visible = true; const inK = 1 - eOut(seg(t, 63.75, 63.85)) + eIn(seg(t, 64.1, 64.25)); DRIVER.position.set(RODX + 0.016, (cy || C_UP) + 0.006 + inK * 0.2, 0); DRIVER.quaternion.copy(E(0, -t * 30, 0)); }
  // Haken (Rastklinke): fliegt offen ein, schnappt über die Nase des Schlittens; das Bimetall drückt den unteren Arm weg
  if (t >= 64.9) { HOOK.visible = true; HOOK.position.copy(fly(t, 64.9, 65.2, HOOK_P.clone().add(V(0.12, -0.03, 0.12)), HOOK_P, 0.8, 0.02)); const inPay = t >= 74.2 && t < 77.65; const eng = eBk(seg(t, 65.22, 65.42), 1.6); const payOpen = inPay ? 1 - eBk(seg(t, 74.75, 74.9), 1.6) : 0; HOOK.rotation.set(0, 0, -0.5 * (1 - eng) - 0.5 * payOpen + latchAt(t)); }
  // Bimetall: Kupfer (rechts) dehnt sich stärker → Streifen biegt sich nach links gegen den Hakenarm
  if (t >= 66.6) { BIMET.visible = true; BIMET.position.copy(fly(t, 66.6, 67.0, BIMET_P.clone().add(V(0.15, 0.1, 0.1)), BIMET_P, 0.8, 0.02)); const bend = bendAt(t); BISEG.forEach(s2 => s2.rotation.z = bend * 0.42); }
  screwIn(BIMET_SCREW, 67.05, 0.3, BIMET_P.clone().add(V(0.002, 0.0, 0.0062)), V(0, 0, 1), 0.01, 6);
  if (t >= 67.0 && t < 67.45) { DRIVER.visible = true; const inK = 1 - eOut(seg(t, 67.0, 67.1)) + eIn(seg(t, 67.3, 67.45)); DRIVER.position.copy(BIMET_P).add(V(0.002, 0.0, 0.0065 + inK * 0.2)); DRIVER.quaternion.copy(qFromTo(V(0, 1, 0), V(0, 0, 1))).multiply(E(0, -t * 30, 0)); }
  // Gehäuse fliegt Blech für Blech zusammen (72.35–74.1)
  if (t >= 72.35) { HOUSE.visible = true; HPARTS.forEach((o, i) => { const t0 = 72.35 + i * 0.075; o.visible = t >= t0; const u = seg(t, t0, t0 + 0.42); o.position.copy(o.userData.from.clone().lerp(o.userData.home, eBk(u, 0.9))); const rf = o.userData.rf; const k = 1 - eBk(u, 0.9); o.rotation.set(rf[0] * k + (o === DIAL ? Math.PI / 2 : 0), rf[1] * k, rf[2] * k); });
    DIAL.rotation.y = 0; }
  // Kabel-Rest im Gehäuse: Hauptkabel bleibt bis zum Blitz
  // Held: Drehteller
}
// Kamera-unabhängige Rotation für den Heldenshot
function heroSpin(t) { return t >= T.hero ? (t - T.hero) * 0.35 : 0; }

// ================================================================ GLOW (genanntes Teil leuchtet)
const GLOWS = [[HANDLE, 2.3, 3.9], [PLATE, 19.6, 21.4], [PLATE, 21.5, 23.0], [CLAMPS[0], 25.0, 26.2], [CLAMPS[1], 25.0, 26.2], [GRID, 40.3, 41.6], [DOORS[0], 48.9, 49.9], [DOORS[1], 48.9, 49.9], [PLATE2, 57.4, 58.6], [CARR, 61.6, 62.6], [SPRING_G, 62.8, 63.4], [LEVER, 63.8, 64.6], [HOOK, 65.3, 66.3], [BIMET, 67.2, 68.6], [HOOK, 71.4, 72.3], [CARR, 71.9, 72.6]];
function glowAt(t) { const acc = new Map(); GLOWS.forEach(([g, a, b]) => { const k = Math.sin(seg(t, a, b) * Math.PI); acc.set(g, Math.max(acc.get(g) || 0, k)); }); acc.forEach((k, g) => setGlow(g, k)); }

// ================================================================ KAMERA (eine durchgehende Fahrt)
const K = (t, p, tg, f) => ({ t, p, tg, f });
const KEYS = [
  K(0.0, [0.20, 0.56, 0.74], [0.0, 0.44, 0], 46), K(0.9, [0.12, 0.47, 0.60], [0.0, 0.40, 0], 46), K(1.9, [-0.10, 0.45, 0.58], [0.0, 0.39, 0], 46),
  K(2.9, [-0.06, 0.29, 0.34], [0.0, 0.25, 0], 40), K(3.9, [0.22, 0.46, 0.58], [-0.03, 0.33, 0], 46), K(5.0, [0.36, 0.40, 0.42], [0.0, 0.29, 0], 42),
  K(6.3, [0.34, 0.30, 0.75], [0.0, 0.17, 0], 46), K(7.6, [0.18, 0.16, 0.62], [0.0, 0.20, 0], 44), K(9.0, [-0.25, 0.22, 0.55], [0.0, 0.21, 0], 42),
  K(10.4, [0.12, 0.24, 0.38], [0.0, 0.25, 0], 38), K(12.0, [0.24, 0.34, 0.45], [-0.02, 0.26, 0], 40), K(13.3, [-0.16, 0.42, 0.40], [-0.2, 0.30, 0], 42),
  K(14.6, [-0.08, 0.62, 0.72], [-0.05, 0.25, 0], 48),
  K(15.7, [0.22, 0.88, 0.85], [0.0, 0.18, 0], 50), K(16.8, [0.30, 0.40, 0.52], [0.0, 0.14, 0], 44), K(18.5, [-0.26, 0.36, 0.40], [0.0, 0.14, 0], 42), K(20.2, [0.16, 0.32, 0.42], [0.0, 0.14, 0], 42),
  K(21.4, [0.13, 0.18, 0.18], [0.065, 0.142, 0.05], 34), K(23.0, [0.0, 0.21, 0.22], [0.07, 0.145, 0.058], 34),
  K(24.2, [-0.34, 0.34, 0.62], [-0.2, 0.08, 0.15], 46), K(25.3, [-0.04, 0.25, 0.26], [-0.07, 0.15, 0.06], 36), K(26.3, [-0.30, 0.30, 0.50], [-0.12, 0.12, 0.12], 44),
  K(27.6, [0.05, 0.44, 0.48], [0.0, 0.17, 0], 44), K(29.2, [0.26, 0.40, 0.40], [0.0, 0.16, 0], 42), K(30.8, [0.03, 0.60, 0.20], [0.0, 0.14, 0], 44), K(31.8, [0.09, 0.38, 0.22], [0.0, 0.145, 0], 38),
  K(33.1, [0.16, 0.28, 0.38], [0.0, 0.14, 0], 40),
  K(34.3, [-0.20, 0.30, 0.34], [0.0, 0.14, 0], 40), K(35.8, [0.10, 0.42, 0.50], [0.0, 0.14, 0], 44), K(37.6, [0.30, 0.40, 0.50], [0.0, 0.14, 0], 46),
  K(39.0, [0.26, 0.06, 0.55], [0.0, 0.12, 0], 46), K(40.1, [0.34, 0.28, 0.48], [0.0, 0.10, 0], 44), K(41.0, [0.30, 0.22, 0.12], [0.07, 0.15, 0.04], 38),
  K(41.9, [0.20, 0.24, 0.45], [0.0, 0.11, 0.02], 42), K(43.5, [0.40, 0.20, 0.22], [0.0, 0.11, 0.02], 40), K(45.2, [0.10, 0.44, 0.44], [0.0, 0.18, 0.02], 44), K(46.8, [0.04, 0.22, 0.42], [0.0, 0.11, 0.02], 42),
  K(48.2, [0.34, 0.25, 0.46], [0.0, 0.10, 0], 44), K(49.4, [0.14, 0.34, 0.36], [0.0, 0.15, 0.03], 40), K(50.6, [0.46, 0.20, 0.30], [0.0, 0.08, 0], 44), K(52.2, [0.40, 0.30, -0.16], [0.0, 0.09, 0], 44),
  K(53.3, [0.30, 0.25, 0.40], [0.0, 0.10, 0], 42), K(54.6, [0.20, 0.22, 0.36], [0.0, 0.11, 0.03], 40), K(55.75, [0.12, 0.19, 0.29], [0.0, 0.11, 0.035], 38), K(56.4, [0.18, 0.24, 0.38], [0.0, 0.12, 0], 42),
  K(57.3, [0.30, 0.55, 0.60], [0.0, 0.12, 0], 48), K(58.6, [0.25, 0.30, 0.40], [0.0, 0.12, 0], 42), K(60.2, [-0.20, 0.25, 0.38], [0.0, 0.11, 0], 42),
  K(61.6, [0.30, 0.05, 0.36], [0.06, 0.07, 0], 42), K(62.8, [0.32, 0.22, 0.22], [0.1, 0.14, 0], 38), K(64.0, [0.40, 0.18, 0.18], [0.13, 0.08, 0], 38),
  K(65.4, [0.24, 0.06, 0.19], [0.115, 0.035, 0.02], 34), K(66.8, [0.28, 0.08, 0.20], [0.135, 0.04, 0.02], 34), K(69.0, [0.22, 0.11, 0.24], [0.13, 0.045, 0.02], 34), K(71.0, [0.18, 0.06, 0.20], [0.127, 0.042, 0.018], 32), K(71.9, [0.17, 0.065, 0.21], [0.125, 0.048, 0.018], 32),
  K(72.6, [0.34, 0.14, 0.48], [0.05, 0.13, 0], 42), K(73.2, [0.34, 0.30, 0.62], [0.0, 0.21, 0], 46), K(73.9, [0.40, 0.34, 0.72], [0.02, 0.12, 0], 46),
  K(74.9, [-0.10, 0.55, 0.90], [0.08, 0.12, -0.06], 54), K(75.8, [0.02, 0.55, 0.88], [0.16, 0.14, -0.1], 54), K(76.7, [-0.04, 0.52, 0.82], [0.04, 0.13, 0], 52), K(77.35, [-0.03, 0.50, 0.80], [0.04, 0.13, 0], 52),
  K(78.4, [0.55, 0.36, 0.86], [0.03, 0.11, 0], 42), K(80.0, [0.32, 0.31, 0.86], [0.03, 0.11, 0], 40), K(81.8, [0.12, 0.28, 0.80], [0.03, 0.11, 0], 40),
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

// ================================================================ OVERLAYS
const STAGES = [[0, 1, 'RÖSTGABEL', ''], [T.s2, 2, 'HEIZDRAHT', '1893'], [T.s3, 3, 'NICKEL-CHROM', '1905'], [T.s4, 4, 'WENDEKLAPPEN', '1913'], [T.s5, 5, 'AUTOMATIK', '1921']];
const proj = (p, w, h) => { const q = p.clone().project(camera); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; };
const txt = (g, s, x, y, size, col = '#fff', align = 'center') => { g.save(); g.font = `900 ${size}px "DejaVu Sans", sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineWidth = size * 0.16; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.strokeText(s, x, y); g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10; g.fillText(s, x, y); g.restore(); };
function arrow(g, x0, y0, x1, y1, col, wd = 14) { const a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * wd * 1.6, y1 - Math.sin(a) * wd * 1.6); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - 0.5) * wd * 3, y1 - Math.sin(a - 0.5) * wd * 3); g.lineTo(x1 - Math.cos(a + 0.5) * wd * 3, y1 - Math.sin(a + 0.5) * wd * 3); g.fill(); g.restore(); }
function pill(g, x, y, s, a, col = '#ffd21a', size = 54) { g.save(); g.globalAlpha = a; g.font = `900 ${size}px "DejaVu Sans", sans-serif`; const w = g.measureText(s).width + 60; g.fillStyle = 'rgba(6,30,48,0.72)'; g.beginPath(); g.roundRect(x - w / 2, y - size * 0.85, w, size * 1.7, 24); g.fill(); g.restore(); g.save(); g.globalAlpha = a; txt(g, s, x, y + 2, size, col); g.restore(); }
function clockOv(g, x, y, r, ang, a, label) { g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(6,30,48,0.72)'; g.beginPath(); g.arc(x, y, r + 14, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ang / 12) * r * 0.5, y - Math.cos(ang / 12) * r * 0.5); g.stroke(); g.strokeStyle = '#ffd21a'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ang) * r * 0.8, y - Math.cos(ang) * r * 0.8); g.stroke(); g.restore(); g.save(); g.globalAlpha = a; txt(g, label, x, y + r + 60, 48, '#ffd21a'); g.restore(); }
function heatArrows(g, P, a, t, n = 3, len = 120, col = '#ff8a2a', dir = -1) { g.save(); g.globalAlpha = a; for (let i = 0; i < n; i++) { const k = (t * 1.6 + i / n) % 1; const x = P[0] + (i - (n - 1) / 2) * 70; const y0 = P[1] - dir * 10 + dir * k * 30; arrow(g, x, y0, x, y0 + dir * (len - 30 * Math.sin(k * Math.PI)), col, 11); } g.restore(); }
function overlay(t) {
  return (g, w, h) => {
    const vg = g.createRadialGradient(w / 2, h * 0.47, h * 0.28, w / 2, h * 0.5, h * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, (t > T.pay && t < T.hero) ? 'rgba(0,0,0,0.16)' : 'rgba(0,0,0,0.32)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    if (t < T.pay - 0.3) { let s = STAGES[0]; for (const S2 of STAGES) if (t >= S2[0]) s = S2; const pop = 1 + 0.35 * Math.max(0, 1 - (t - s[0]) / 0.35);
      g.save(); g.translate(64, 250); g.scale(pop, pop); g.font = '900 60px "DejaVu Sans", sans-serif'; g.textBaseline = 'middle'; const tx = 'STUFE ' + s[1], tw = g.measureText(tx).width; g.font = '800 32px "DejaVu Sans", sans-serif'; const sw = g.measureText(s[2] + (s[3] ? '  ·  ' + s[3] : '')).width;
      g.fillStyle = 'rgba(6,30,48,0.55)'; g.beginPath(); g.roundRect(-18, -44, Math.max(tw, sw) + 36, 134, 18); g.fill();
      g.font = '900 60px "DejaVu Sans", sans-serif'; g.fillStyle = '#ffd21a'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 12; g.fillText(tx, 0, 2); g.font = '800 32px "DejaVu Sans", sans-serif'; g.fillStyle = '#fff'; g.fillText(s[2], 0, 60); if (s[3]) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillText('  ·  ' + s[3], g.measureText(s[2]).width, 60); } g.restore();
      if (t >= T.s2) { g.save(); g.font = '700 26px "DejaVu Sans", sans-serif'; g.fillStyle = 'rgba(255,255,255,0.8)'; g.shadowColor = 'rgba(0,0,0,0.8)'; g.shadowBlur = 8; g.fillText('Bitte nicht nachbauen.', 48, 410); g.restore(); } }
    // Stufe 1: Hitze von unten, heißer Griff
    if (t >= 7.6 && t < 10.3) { const a = seg(t, 7.6, 7.9) * (1 - seg(t, 10.0, 10.3)); heatArrows(g, proj(V(0, 0.09, 0), w, h), a, t, 3, 150); }
    if (t >= 13.0 && t < 14.9) { const a = seg(t, 13.0, 13.25) * (1 - seg(t, 14.6, 14.9)); const P = proj(V(-0.27, 0.30, 0), w, h); g.save(); g.globalAlpha = a * 0.55; const gr = g.createRadialGradient(P[0], P[1], 10, P[0], P[1], 170); gr.addColorStop(0, 'rgba(255,80,30,0.9)'); gr.addColorStop(1, 'rgba(255,80,30,0)'); g.fillStyle = gr; g.fillRect(P[0] - 200, P[1] - 200, 400, 400); g.restore(); pill(g, w / 2, 1380, 'HEISS!', a, '#ff6a3c', 66); }
    if (t >= 20.8 && t < 23.4) { const a = seg(t, 20.8, 21.1) * (1 - seg(t, 23.1, 23.4)); pill(g, w / 2, 520, 'GLIMMER', a, '#ffd21a', 62); }
    if (t >= 26.5 && t < 28.6) { const a = seg(t, 26.5, 26.8) * (1 - seg(t, 28.3, 28.6)); pill(g, w / 2, 520, 'STROM', a, '#ffe066', 62); }
    if (t >= 29.95 && t < 31.8) { const a = seg(t, 29.95, 30.2) * (1 - seg(t, 31.55, 31.8)); clockOv(g, w - 190, 300, 80, (t - 29.95) * 18, a, '×50'); }
    if (t >= 31.84 && t < 33.0) { const k = eBk(seg(t, 31.84, 32.0), 2); g.save(); g.translate(w / 2, 1350); g.rotate(-0.12); g.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k); g.globalAlpha = Math.min(1, k * 1.5) * (1 - seg(t, 32.7, 33.0)); txt(g, 'KNACK!', 0, 0, 120, '#ff5a3c'); g.restore(); }
    if (t >= 36.1 && t < 38.4) { const a = seg(t, 36.1, 36.4) * (1 - seg(t, 38.1, 38.4)); clockOv(g, w - 190, 300, 80, (t - 36.1) * 40, a, 'JAHRE'); }
    if (t >= 46.88 && t < 47.75) { const k = eBk(seg(t, 46.88, 47.05), 2); g.save(); g.globalAlpha = 0.35 * bump(t, 46.88, 47.6); g.fillStyle = '#ff3a1a'; g.fillRect(0, 0, w, h); g.restore(); g.save(); g.translate(w / 2, 1350); g.rotate(0.1); g.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k); g.globalAlpha = Math.min(1, k * 1.5) * (1 - seg(t, 47.5, 47.75)); txt(g, 'AUTSCH!', 0, 0, 120, '#ffd21a'); g.restore(); }
    if (t >= 53.8 && t < 56.6) { const a = seg(t, 53.8, 54.1) * (1 - seg(t, 56.3, 56.6)); clockOv(g, w - 190, 300, 80, (t - 53.8) * 30, a, 'KURZ WEG'); }
    if (t >= 41.8 && t < 44.0) { const a = seg(t, 41.8, 42.1) * (1 - seg(t, 43.7, 44.0)); pill(g, w / 2, 1450, 'NUR EINE SEITE', a, '#ffd21a', 56); }
    if (t >= 59.0 && t < 61.0) { const a = seg(t, 59.0, 59.3) * (1 - seg(t, 60.7, 61.0)); pill(g, w / 2, 1450, 'BEIDE SEITEN', a, '#ffd21a', 56); }
    if (t >= 65.4 && t < 66.4) { const a = seg(t, 65.4, 65.5) * (1 - seg(t, 66.1, 66.4)); pill(g, w / 2, 520, 'KLICK', a, '#ffffff', 64); }
    if (t >= 72.15 && t < 72.9) { const a = seg(t, 72.15, 72.25) * (1 - seg(t, 72.6, 72.9)); const P = proj(V(RODX, 0.12, 0), w, h); g.save(); g.globalAlpha = a; arrow(g, P[0] + 90, P[1] + 120, P[0] + 90, P[1] - 140, '#ffd21a', 16); g.restore(); }
    if (t >= 67.3 && t < 69.2) { const a = seg(t, 67.3, 67.6) * (1 - seg(t, 68.9, 69.2)); pill(g, w / 2, 520, 'BIMETALL', a, '#ffd21a', 62); }
    if (t >= 68.6 && t < 71.4) { const a = seg(t, 68.6, 68.9) * (1 - seg(t, 71.1, 71.4)); heatArrows(g, proj(BIMET_P.clone().add(V(0, 0.03, 0)), w, h).map((v, i) => i ? v : v + 40), a, t, 2, 110, '#ff8a2a', -1); }
    // Lichtblitz (Übergang Payoff hin und zurück)
    const fl = 0;
    if (fl > 0) { const gr = g.createRadialGradient(w / 2, h * 0.45, 10, w / 2, h * 0.45, h * 0.9); gr.addColorStop(0, `rgba(255,252,236,${fl})`); gr.addColorStop(1, `rgba(255,246,214,${fl * 0.85})`); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  };
}

// ================================================================ PRO FRAME
// Welt: 0 = Cyan-Studio, 1 = Küche. Übergang = Überblendung zweier Renders mit identischer Kamera (Toaster bleibt stehen, nur die Welt wechselt)
const KBG = new THREE.Color('#f2e6cf');
function setWorld(k) { const kit = k > 0.5; if (curT > 77.35) { const v = kit; PLUG.visible = v; CAB.forEach(c => c.visible = v); } KITCHEN.visible = kit; scene.background = kit ? KBG : BG; ground.visible = !kit;
  key.intensity = kit ? 0 : 22; rim.intensity = kit ? 0 : 22; fill.intensity = kit ? 0 : 0.4; hemi.intensity = kit ? 0 : 0.45;
  sunK.intensity = kit ? 2.2 : 0; kHemi.intensity = kit ? 0.8 : 0; scene.environmentIntensity = kit ? 0.5 : 0.32; bokeh.uniforms.aperture.value = kit ? 0.0012 : 0.0035; }
const worldMix = t => t < 73.95 ? 0 : t < 74.85 ? sm(seg(t, 73.95, 74.85)) : t < 77.35 ? 1 : 1 - sm(seg(t, 77.35, 78.25));
window.frameCfg = t => {
  apply(t);
  glowAt(t);
  const kitT = t >= 73.95 && t < 78.25;
  if (t >= T.pay) { [HOUSE, BR5, CARR, LEVER, PLATE, PLATE2, HOOK, BIMET, GUIDE, ANCHOR].forEach(o => o.visible = true); }
  ROOTSPIN.rotation.y = heroSpin(t);
  const cam = camAt(t); const tg = V(...cam.t);
  key.position.copy(tg).add(V(-0.9, 1.3, 1.2)); key.target.position.copy(tg); rim.position.copy(tg).add(V(1.1, 0.8, -1.1)); rim.target.position.copy(tg); fill.position.copy(tg).add(V(1, 0.8, 1.5)); fill.target.position.copy(tg);
  sunK.position.set(-1.4, 1.6, -0.9); sunK.target.position.set(0, 0, 0);
  if (kitT) { const pour = seg(t, 74.9, 76.4); STREAM.visible = t > 74.95 && t < 76.4; const top = 0.3, bot = 0.0165 + 0.004 + 0.05 * pour; STREAM.scale.y = Math.max(0.001, top - bot - 0.02); STREAM.position.y = (top - 0.02 + bot) / 2; COFFEE_LIQ.scale.y = Math.max(0.001, 0.05 * pour + 0.002); COFFEE_LIQ.position.y = 0.006 + COFFEE_LIQ.scale.y / 2;
    STEAM.forEach((s, i) => { const ph = ((t - 74.2) * 0.45 + i / STEAM.length) % 1; s.position.copy(W2(CUP, Math.sin(i * 2.1) * 0.01, 0.07 + ph * 0.16, Math.cos(i * 1.3) * 0.01 + Math.sin(ph * 5 + i) * 0.01)); s.scale.setScalar(0.03 * (0.6 + ph * 2)); s.material.opacity = 0.3 * Math.sin(ph * Math.PI) * seg(t, 75.0, 75.8); }); }
  bokeh.uniforms.focus.value = V(...cam.pos).distanceTo(tg);
  const m = worldMix(t); setWorld(m);
  return { pos: cam.pos, t: cam.t, fov: cam.fov, overlay: overlay(t), mix: m };
};
// eigenes renderAt mit Welt-Überblendung
{ const W = 1080, H = 1920; const oA = document.createElement('canvas'); oA.width = W; oA.height = H; const gA = oA.getContext('2d'); const oB = document.createElement('canvas'); oB.width = W; oB.height = H; const gB = oB.getContext('2d');
  const draw = (k, ctx) => { setWorld(k); scene.updateMatrixWorld(true); composer.render(); ctx.filter = window.GRADE || 'none'; ctx.globalAlpha = 1; ctx.drawImage(renderer.domElement, 0, 0); ctx.filter = 'none'; };
  window.renderAt = (cfg) => { camera.fov = cfg.fov || 50; camera.updateProjectionMatrix(); camera.position.fromArray(cfg.pos); camera.up.set(0, 1, 0); camera.lookAt(new THREE.Vector3(...cfg.t));
    const m = cfg.mix || 0;
    if (m <= 0.002) draw(0, gA); else if (m >= 0.998) draw(1, gA);
    else { draw(0, gA); draw(1, gB); gA.globalAlpha = m; gA.drawImage(oB, 0, 0); gA.globalAlpha = 1; setWorld(m); }
    if (cfg.overlay) cfg.overlay(gA, W, H);
    return oA.toDataURL('image/jpeg', 0.92); }; }
// Wurzel für die Heldendrehung: alle Toaster-Teile hängen am ROOTSPIN
const ROOTSPIN = grp(); [PLATE, PLATE2, BR5, GUIDE, CARR, SPRING, ANCHOR, LEVER, LEVER_SCREW, HOOK, BIMET, BIMET_SCREW, HOUSE, JUMP].forEach(o => ROOTSPIN.attach(o));
window.CAMDBG = camAt;
window.VIDEO_READY = true;
