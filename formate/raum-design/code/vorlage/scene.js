import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.0;
renderer.localClippingEnabled = true;
document.body.prepend(renderer.domElement);
RectAreaLightUniformsLib.init();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(80, W / H, 0.02, 200);

// ---------- helpers ----------
const clamp = (x) => Math.max(0, Math.min(1, x));
const P = (t, a, d) => clamp((t - a) / d);
const eOut = (x) => 1 - Math.pow(1 - x, 3);
const eInOut = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eBack = (x, s = 1.7) => x <= 0 ? 0 : x >= 1 ? 1 : 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
function eBounce(x) { const n = 7.5625, d = 2.75;
  if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75;
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; }
// damped jiggle after impact: 0 at k=0, decays
const jig = (k, f = 3, d = 5) => k <= 0 || k >= 1 ? 0 : Math.sin(k * Math.PI * 2 * f) * Math.exp(-d * k);
const lerp = (a, b, k) => a + (b - a) * k;
const anims = []; const anim = (f) => anims.push(f);
const clipFloor = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)];
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function canvasTex(w, h, draw, rep = [1, 1], srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t;
}
// wood veneer: grain runs along canvas Y
function woodCanvas(g, w, h, hue, sat, light, contrast = 1) {
  g.fillStyle = `hsl(${hue},${sat}%,${light}%)`; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w * 0.9; i++) {
    const x = rnd() * w, a = (0.03 + rnd() * 0.08) * contrast, dark = rnd() < 0.7;
    g.strokeStyle = dark ? `hsla(${hue - 4},${sat + 10}%,${light - 22}%,${a})` : `hsla(${hue},${sat}%,${light + 12}%,${a})`;
    g.lineWidth = 0.6 + rnd() * 2.2; g.beginPath(); g.moveTo(x, 0);
    const wv = 2 + rnd() * 6, ph = rnd() * 6;
    for (let y = 0; y <= h; y += 16) g.lineTo(x + Math.sin(y / h * Math.PI * 2 * (1 + rnd() * 0.05) + ph) * wv, y);
    g.stroke();
  }
  for (let i = 0; i < 40; i++) { // medullary flecks
    g.fillStyle = `hsla(${hue},${sat}%,${light + 8}%,${0.08 * contrast})`;
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 1 + rnd() * 2, 6 + rnd() * 14, 0, 0, 7); g.fill(); }
}
const oakTex = canvasTex(1024, 1024, (g, w, h) => woodCanvas(g, w, h, 33, 42, 62), [1, 1]);
const birchTex = canvasTex(512, 1024, (g, w, h) => woodCanvas(g, w, h, 38, 40, 76, 0.7), [1, 1]);
const plasterBump = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 14000; i++) { const v = 100 + rnd() * 60 | 0; g.fillStyle = `rgba(${v},${v},${v},.25)`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 0.5 + rnd() * 2.2, 0, 7); g.fill(); }
}, [5, 5], false);
const weave = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 4) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, y, w, 2); }
  for (let x = 0; x < w; x += 4) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, 0, 2, h); }
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${rnd() < .5 ? 0 : 255},${rnd() < .5 ? 0 : 255},128,.08)`; g.fillRect(rnd() * w, rnd() * h, 3, 1); }
}, [18, 18], false);
const quilt = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#f5f3ee'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,115,105,.55)'; g.lineWidth = 3;
  for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + h, h); g.stroke(); g.beginPath(); g.moveTo(i * 64 + h, 0); g.lineTo(i * 64, h); g.stroke(); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * .03})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
}, [4, 2]);

// ---------- materials ----------
const TL = new THREE.TextureLoader();
const floorMap = TL.load('assets/hardwood2_diffuse.jpg'), floorRough = TL.load('assets/hardwood2_roughness.jpg'), floorBump = TL.load('assets/hardwood2_bump.jpg');
floorMap.colorSpace = THREE.SRGBColorSpace;
for (const t of [floorMap, floorRough, floorBump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 3.2); t.anisotropy = 8; }
const M = {
  wall: new THREE.MeshStandardMaterial({ color: '#ebe6de', roughness: .93, bumpMap: plasterBump, bumpScale: 0.6 }),
  accent: new THREE.MeshStandardMaterial({ color: '#a9b3a2', roughness: .93, bumpMap: plasterBump, bumpScale: 0.6 }),
  ceiling: new THREE.MeshStandardMaterial({ color: '#f3f1ec', roughness: .95 }),
  floor: new THREE.MeshStandardMaterial({ map: floorMap, roughnessMap: floorRough, bumpMap: floorBump, bumpScale: 1.2, roughness: 1, color: '#e8d9c8' }),
  white: new THREE.MeshStandardMaterial({ color: '#f4f2ee', roughness: .45 }),
  whiteMatte: new THREE.MeshStandardMaterial({ color: '#f1efea', roughness: .7 }),
  pvc: new THREE.MeshStandardMaterial({ color: '#f7f7f5', roughness: .35 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.03, metalness: 0, transparent: true, opacity: 0.12, envMapIntensity: 1.5 }),
  sill: new THREE.MeshStandardMaterial({ color: '#e9e6df', roughness: .25 }),
  steel: new THREE.MeshPhysicalMaterial({ color: '#0f1011', roughness: .6, metalness: .1, clearcoat: .25, clearcoatRoughness: .5, clippingPlanes: clipFloor }),
  steelP: new THREE.MeshPhysicalMaterial({ color: '#0f1011', roughness: .6, metalness: .1, clearcoat: .25, clearcoatRoughness: .5 }),
  zinc: new THREE.MeshStandardMaterial({ color: '#c3c7cc', metalness: 1, roughness: .32 }),
  socket: new THREE.MeshStandardMaterial({ color: '#2a2b2d', metalness: .8, roughness: .5 }),
  birch: new THREE.MeshStandardMaterial({ map: birchTex, roughness: .62 }),
  oak: new THREE.MeshStandardMaterial({ map: oakTex, roughness: .5, bumpMap: oakTex, bumpScale: 0.3 }),
  lacq: new THREE.MeshStandardMaterial({ color: '#e6e2db', roughness: .42, clippingPlanes: clipFloor }),
  lacqP: new THREE.MeshStandardMaterial({ color: '#e6e2db', roughness: .42 }),
  front: new THREE.MeshStandardMaterial({ color: '#d8d0c3', roughness: .55 }),
  brushed: new THREE.MeshStandardMaterial({ color: '#a7a9ac', metalness: 1, roughness: .28 }),
  mattress: new THREE.MeshPhysicalMaterial({ map: quilt, bumpMap: quilt, bumpScale: 1.4, roughness: .95, sheen: .4, sheenColor: '#ffffff', sheenRoughness: .8 }),
  duvet: new THREE.MeshPhysicalMaterial({ color: '#c9a78a', roughness: .95, bumpMap: weave, bumpScale: 0.5, sheen: .8, sheenColor: '#f3dcc8', sheenRoughness: .6, side: THREE.DoubleSide }),
  linen: new THREE.MeshPhysicalMaterial({ color: '#efebe4', roughness: .95, bumpMap: weave, bumpScale: 0.5, sheen: .7, sheenColor: '#ffffff', sheenRoughness: .6 }),
  cushion: new THREE.MeshPhysicalMaterial({ color: '#6f7d68', roughness: .95, bumpMap: weave, bumpScale: 0.6, sheen: 1, sheenColor: '#b9c7ae', sheenRoughness: .5 }),
  alu: new THREE.MeshStandardMaterial({ color: '#c9cbcf', metalness: 1, roughness: .35 }),
  dark: new THREE.MeshStandardMaterial({ color: '#1c1c1f', roughness: .4 }),
};
M.screen = new THREE.MeshBasicMaterial({ map: canvasTex(512, 320, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, '#f4b37a'); gr.addColorStop(.5, '#c96b7c'); gr.addColorStop(1, '#3d4f86'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(20, 20, w - 40, 14); }), toneMapped: true });
M.screen.color.setScalar(0.85);

function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = scene, r = 0) {
  const geo = r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
const B = (x0, x1, y0, y1, z0, z1, mat, r = 0, parent = scene) => box(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, parent, r);

// ---------- room 2.60 x 1.80 x 2.60, closed ----------
const RX = 1.3, RZ = 0.9, RH = 2.6, T = 0.25;
B(-RX - T, RX + T, -0.2, 0, -RZ - T, RZ + T, M.floor);
B(-RX - T, RX + T, RH, RH + 0.2, -RZ - T, RZ + T, M.ceiling);
B(-RX - T, RX + T, 0, RH, -RZ - T, -RZ, M.accent);           // back (accent paint)
B(-RX - T, -RX, 0, RH, -RZ, RZ, M.wall);                       // left
// front wall with door opening x 0.15..0.95, h 2.05
B(-RX - T, 0.15, 0, RH, RZ, RZ + T, M.wall); B(0.95, RX + T, 0, RH, RZ, RZ + T, M.wall); B(0.15, 0.95, 2.05, RH, RZ, RZ + T, M.wall);
// right wall with window opening z -0.75..0.15, y 0.85..2.2
const WZ0 = -0.75, WZ1 = 0.15, WY0 = 0.85, WY1 = 2.2;
B(RX, RX + T, 0, RH, -RZ, WZ0, M.wall); B(RX, RX + T, 0, RH, WZ1, RZ, M.wall);
B(RX, RX + T, 0, WY0, WZ0, WZ1, M.wall); B(RX, RX + T, WY1, RH, WZ0, WZ1, M.wall);
// window: frame set back in the reveal, two casements
const WFX = RX + 0.17;
{ const f = 0.065, d = 0.07;
  B(WFX - d / 2, WFX + d / 2, WY0, WY0 + f, WZ0, WZ1, M.pvc, 0.004); B(WFX - d / 2, WFX + d / 2, WY1 - f, WY1, WZ0, WZ1, M.pvc, 0.004);
  B(WFX - d / 2, WFX + d / 2, WY0, WY1, WZ0, WZ0 + f, M.pvc, 0.004); B(WFX - d / 2, WFX + d / 2, WY0, WY1, WZ1 - f, WZ1, M.pvc, 0.004);
  const zm = (WZ0 + WZ1) / 2; B(WFX - d / 2, WFX + d / 2, WY0, WY1, zm - f * .8, zm + f * .8, M.pvc, 0.004);
  for (const [a, b] of [[WZ0 + f, zm - f * .8], [zm + f * .8, WZ1 - f]]) {
    const gl = B(WFX - 0.004, WFX + 0.004, WY0 + f, WY1 - f, a, b, M.glass); gl.castShadow = false;
    box(0.03, 0.12, 0.018, M.pvc, WFX - 0.05, (WY0 + WY1) / 2, b - 0.04, scene, 0.006); // handle
  }
  // interior sill + exterior reveal
  B(RX - 0.04, WFX - d / 2, WY0 - 0.03, WY0, WZ0 - 0.03, WZ1 + 0.03, M.sill, 0.004);
}
// radiator under window
{ const g = new THREE.Group(); scene.add(g);
  for (let i = 0; i < 16; i++) box(0.07, 0.5, 0.025, M.white, RX - 0.08, 0.42, WZ0 + 0.06 + i * 0.05, g, 0.008);
  box(0.02, 0.03, 0.8, M.white, RX - 0.08, 0.69, (WZ0 + WZ1) / 2, g, 0.01); }
// door + frame (front wall)
{ const fz = RZ - 0.01;
  B(0.11, 0.15, 0, 2.09, fz - 0.02, RZ + 0.03, M.white, 0.004); B(0.95, 0.99, 0, 2.09, fz - 0.02, RZ + 0.03, M.white, 0.004); B(0.11, 0.99, 2.05, 2.09, fz - 0.02, RZ + 0.03, M.white, 0.004);
  B(0.15, 0.95, 0.008, 2.05, RZ + 0.02, RZ + 0.06, M.white, 0.004);
  const h = new THREE.Group(); h.position.set(0.85, 1.05, RZ + 0.005); scene.add(h);
  box(0.06, 0.16, 0.012, M.brushed, 0, -0.03, 0, h, 0.004); box(0.14, 0.02, 0.02, M.brushed, -0.05, 0, -0.03, h, 0.008); }
// baseboards
const bb = (x0, x1, z0, z1) => B(x0, x1, 0, 0.06, z0, z1, M.white, 0.003);
bb(-RX, RX, -RZ, -RZ + 0.012); bb(-RX, -RX + 0.012, -RZ, RZ); bb(RX - 0.012, RX, -RZ, WZ0); bb(RX - 0.012, RX, WZ1, RZ);
bb(-RX, 0.11, RZ - 0.012, RZ); bb(0.99, RX, RZ - 0.012, RZ);
// switch + socket
box(0.08, 0.08, 0.01, M.white, 1.1, 1.05, RZ - 0.005, scene, 0.006);
box(0.08, 0.08, 0.01, M.white, -0.55, 0.3, -RZ + 0.005, scene, 0.006);
// ceiling lamp
{ const l = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.05, 48), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff4e0', emissiveIntensity: 0.25, roughness: .3 }));
  l.position.set(0.3, RH - 0.025, 0.25); scene.add(l); }

// ---------- lighting ----------
const sun = new THREE.DirectionalLight('#ffe6c4', 7.0);
sun.position.set(5.5, 4.2, -2.2); sun.target.position.set(0, 0.6, -0.2); scene.add(sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.015; sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 2, far: 12 });
scene.add(sun);
const sky = new THREE.RectAreaLight('#dfe9ff', 9, WZ1 - WZ0, WY1 - WY0);
sky.position.set(RX - 0.01, (WY0 + WY1) / 2, (WZ0 + WZ1) / 2); sky.lookAt(-5, (WY0 + WY1) / 2 - 0.6, (WZ0 + WZ1) / 2); scene.add(sky);
const bounce = new THREE.RectAreaLight('#ffe2c2', 1.6, 2.4, 1.6); bounce.position.set(0, 0.02, 0); bounce.lookAt(0, 3, 0); scene.add(bounce);
scene.add(new THREE.HemisphereLight('#f4f0ea', '#8c7a68', 0.25));

// ---------- steel loft frame ----------
const PX = [-1.24, 0.62], PZ = [-0.86, 0.02], BY = 1.42, PH = 1.45;
let i = 0;
for (const x of PX) for (const z of PZ) {
  const post = box(0.06, PH, 0.06, M.steel, x, PH / 2, z, scene, 0.005);
  const foot = new THREE.Group(); foot.position.set(x, 0, z); scene.add(foot);
  box(0.12, 0.008, 0.12, M.steelP, 0, 0.004, 0, foot, 0.003);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.004, 16), M.zinc); s.position.set(a * 0.045, 0.01, b * 0.045); foot.add(s); }
  const t0 = 1.0 + i * 0.16;
  anim((t) => { const k = eBack(P(t, t0, 0.55), 1.2); post.position.y = PH / 2 - PH * (1 - k); foot.visible = t > t0 + 0.15; foot.scale.setScalar(Math.max(eBack(P(t, t0 + 0.15, 0.25)), .001)); });
  i++;
}
const beams = [
  { w: 1.92, h: .06, d: .06, x: -0.31, z: PZ[1], from: [0, 0, 1.4], t0: 2.1 },
  { w: 1.92, h: .06, d: .06, x: -0.31, z: PZ[0], from: [0, 1.1, 0], t0: 2.25 },
  { w: .06, h: .06, d: .94, x: PX[0], z: -0.42, from: [0, 1.1, 0], t0: 2.4 },
  { w: .06, h: .06, d: .94, x: PX[1], z: -0.42, from: [0.6, 0, 0], t0: 2.55 },
];
for (const b of beams) {
  const m = box(b.w, b.h, b.d, M.steelP, b.x, BY, b.z, scene, 0.005);
  anim((t) => { const k = eOut(P(t, b.t0, 0.5)); m.visible = t > b.t0;
    m.position.set(b.x + b.from[0] * (1 - k), BY + b.from[1] * (1 - k), b.z + b.from[2] * (1 - k)); });
}
// socket cap screw with real thread profile
const screwHeadGeo = new THREE.LatheGeometry([[0, 0], [0.0085, 0], [0.0088, 0.0006], [0.0088, 0.0062], [0.0078, 0.0078], [0, 0.0078]].map(p => new THREE.Vector2(...p)), 40);
const thr = []; for (let k = 0; k <= 36; k++) thr.push(new THREE.Vector2(k % 2 ? 0.0062 : 0.0052, -k * 0.0013)); thr.unshift(new THREE.Vector2(0, 0)); thr.push(new THREE.Vector2(0, -36 * 0.0013));
const threadGeo = new THREE.LatheGeometry(thr, 24);
const washerGeo = new THREE.LatheGeometry([[0.0065, 0], [0.0135, 0], [0.0135, 0.0016], [0.0065, 0.0016]].map(p => new THREE.Vector2(...p)), 40);
const hexGeo = new THREE.CylinderGeometry(0.0037, 0.0037, 0.004, 6);
function screw(pos, n, t0) {
  const g = new THREE.Group(); scene.add(g);
  const washer = new THREE.Mesh(washerGeo, M.zinc); g.add(washer);
  const head = new THREE.Group(); head.position.y = 0.0016; g.add(head);
  const hm = new THREE.Mesh(screwHeadGeo, M.zinc); hm.castShadow = true; head.add(hm);
  const hex = new THREE.Mesh(hexGeo, M.socket); hex.position.y = 0.0068; head.add(hex);
  const sh = new THREE.Mesh(threadGeo, M.zinc); head.add(sh);
  const spin = new THREE.Quaternion(), base = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
  anim((t) => {
    const k = P(t, t0, 0.5); g.visible = t > t0;
    const travel = 0.07 * (1 - eOut(k));
    g.position.copy(pos).addScaledVector(n, travel);
    head.rotation.y = -k * Math.PI * 9;
    g.quaternion.copy(base);
  });
}
const sc = [];
for (const x of PX) for (const z of PZ) {
  const nz = z > -0.4 ? 1 : -1, nx = x > 0 ? 1 : -1;
  sc.push({ pos: new THREE.Vector3(x, BY, z + nz * 0.03), n: new THREE.Vector3(0, 0, nz), fr: x > 0 && z > -0.4 });
  sc.push({ pos: new THREE.Vector3(x + nx * 0.03, BY, z), n: new THREE.Vector3(nx, 0, 0), fr: x > 0 && z > -0.4 });
}
sc.sort((a, b) => b.fr - a.fr);
sc.forEach((s, j) => screw(s.pos, s.n, j < 2 ? 3.5 + j * 0.45 : 4.55 + (j - 2) * 0.1));

// ---------- bed ----------
for (let s = 0; s < 11; s++) {
  const x = -1.17 + s * 0.172, t0 = 5.0 + s * 0.06;
  const m = box(0.07, 0.018, 0.86, M.birch, x, BY + 0.039, -0.42, scene, 0.004);
  anim((t) => { const k = P(t, t0, 0.4); m.visible = t > t0; m.position.y = BY + 0.039 + 1.0 * (1 - eBounce(k)); });
}
const MTOP = BY + 0.048, MH = 0.2, MX = -0.31, MZ = -0.445;
const mat = new THREE.Mesh(new RoundedBoxGeometry(1.86, MH, 0.8, 6, 0.06), M.mattress);
mat.castShadow = mat.receiveShadow = true; scene.add(mat);
// draped duvet: grid hanging over the front edge
function duvetGeo() {
  const g = new THREE.PlaneGeometry(1.35, 1.12, 90, 80); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, half = 0.4, top = MH / 2 + 0.025, r = 0.028;
  for (let k = 0; k < p.count; k++) {
    const x = p.getX(k), z = p.getZ(k) * 0.8 + 0.035; // shifted so the overhang is on the front (+z)
    let y = top, zz = z;
    const wr = 0.006 * Math.sin(x * 9.3 + z * 4.1) * Math.sin(z * 7.7 - x * 2.3) + 0.004 * Math.sin(x * 21.7 + z * 13.1 + 1.3) * Math.sin(z * 5.3) + 0.022 * Math.exp(-Math.pow((x + 0.5) * 6, 2)) * (0.6 + 0.4 * Math.sin(z * 9));
    if (z > half) { const d = z - half; const a = Math.min(d / (r * Math.PI / 2), 1) * Math.PI / 2;
      if (d < r * Math.PI / 2) { zz = half + Math.sin(a) * r; y = top - r + Math.cos(a) * r; }
      else { zz = half + r + 0.004 * Math.sin(x * 30); y = top - r - (d - r * Math.PI / 2); } }
    else if (z < -half) { zz = -half; y = top - (-half - z) * 0.4; }
    y += wr * (z > half ? 0.4 : 1);
    p.setXYZ(k, x, y, zz);
  }
  g.computeVertexNormals(); return g;
}
const duv = new THREE.Mesh(duvetGeo(), M.duvet); duv.castShadow = duv.receiveShadow = true; scene.add(duv);
// puffy pillows
function pillowGeo(w, h, d) {
  const g = new THREE.BoxGeometry(1, 1, 1, 24, 8, 24); const p = g.attributes.position, v = new THREE.Vector3();
  for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k).multiplyScalar(2);
    const f = (1 - Math.pow(Math.abs(v.x), 4)) * (1 - Math.pow(Math.abs(v.z), 4));
    v.y *= 0.15 + 0.85 * Math.sqrt(Math.max(f, 0)); v.x *= 1 - 0.04 * (1 - v.y * v.y); v.z *= 1 - 0.04 * (1 - v.y * v.y);
    p.setXYZ(k, v.x * w / 2, v.y * h / 2, v.z * d / 2); }
  g.computeVertexNormals(); return g;
}
const pil = new THREE.Mesh(pillowGeo(0.62, 0.16, 0.42), M.linen); pil.castShadow = pil.receiveShadow = true; scene.add(pil);
const cus = new THREE.Mesh(pillowGeo(0.42, 0.13, 0.4), M.cushion); cus.castShadow = cus.receiveShadow = true; scene.add(cus);
anim((t) => {
  const k = P(t, 5.75, 0.5); mat.visible = t > 5.75;
  mat.position.set(MX, MTOP + MH / 2 + 1.0 * (1 - eBounce(k)), MZ);
  const j = jig(P(t, 5.95, 0.9), 3, 4.5) * 0.22; mat.scale.set(1 + j * 0.25, 1 - j, 1 + j * 0.25);
  const k2 = P(t, 6.2, 0.55); duv.visible = t > 6.2;
  const j2 = jig(P(t, 6.45, 0.8), 2.5, 4) * 0.18;
  duv.position.set(MX + 0.2, MTOP + MH + 0.9 * (1 - eOut(k2)), MZ); duv.scale.set(1 + j2 * .2, 1 - j2, 1);
  duv.rotation.z = (1 - eOut(k2)) * 0.25;
  const k3 = P(t, 6.5, 0.35); pil.visible = t > 6.5; const j3 = jig(P(t, 6.75, 0.7), 3, 5) * 0.3;
  pil.position.set(-0.98, MTOP + MH + 0.07 + 0.6 * (1 - eBounce(k3)), -0.5); pil.scale.set(1 + j3 * .3, 1 - j3, 1 + j3 * .3); pil.rotation.y = 0.06;
  const k4 = P(t, 6.65, 0.35); cus.visible = t > 6.65; const j4 = jig(P(t, 6.9, 0.7), 3, 5) * 0.3;
  cus.position.set(-0.85, MTOP + MH + 0.11 + 0.6 * (1 - eBounce(k4)), -0.33); cus.rotation.set(0.35, 0.3, 0.05); cus.scale.set(1 + j4 * .3, 1 - j4, 1 + j4 * .3);
});
const railG = new THREE.Group(); scene.add(railG);
box(1.3, 0.035, 0.035, M.steelP, -0.35, BY + 0.38, PZ[1], railG, 0.004);
for (const x of [-1.0, -0.35, 0.3]) box(0.03, 0.36, 0.03, M.steelP, x, BY + 0.2, PZ[1], railG, 0.004);
anim((t) => { const k = eBack(P(t, 6.9, 0.4)); railG.visible = t > 6.9; railG.position.y = -0.4 * (1 - k); });

// ---------- wardrobe (right, under bed) ----------
const WX0 = -0.1, WX1 = 0.58, WD0 = -0.86, WD1 = -0.28, WH = 1.34, th = 0.019;
const wcx = (WX0 + WX1) / 2, wcz = (WD0 + WD1) / 2, ww = WX1 - WX0, wd = WD1 - WD0;
function riser(m, t0, h) { const y = m.position.y; anim((t) => { const k = eOut(P(t, t0, 0.5)); m.visible = t > t0; m.position.y = y - h * (1 - k); }); }
riser(box(th, WH, wd, M.lacq, WX0 + th / 2, WH / 2, wcz, scene, 0.002), 7.05, WH);
riser(box(th, WH, wd, M.lacq, WX1 - th / 2, WH / 2, wcz, scene, 0.002), 7.2, WH);
riser(box(ww, WH, 0.008, M.lacq, wcx, WH / 2, WD0 + 0.004), 7.35, WH);
function slider(m, t0, from) { const p = m.position.clone();
  anim((t) => { const k = eOut(P(t, t0, 0.45)); m.visible = t > t0; m.position.copy(p).addScaledVector(from, 1 - k); }); }
slider(box(ww, th, wd, M.lacqP, wcx, WH - th / 2, wcz, scene, 0.002), 7.55, new THREE.Vector3(0, 0, 1.2));
slider(box(ww - 2 * th, th, wd - 0.02, M.lacqP, wcx, 0.06, wcz - 0.01, scene, 0.002), 7.65, new THREE.Vector3(0, 0, 1.2));
slider(box(ww - 2 * th, th, wd - 0.03, M.lacqP, wcx, 1.08, wcz - 0.015, scene, 0.002), 7.75, new THREE.Vector3(0, 0, 1.2));
const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, ww - 2 * th, 20), M.brushed);
rod.rotation.z = Math.PI / 2; rod.position.set(wcx, 1.0, wcz); rod.castShadow = true; scene.add(rod);
slider(rod, 7.85, new THREE.Vector3(0, 0, 1.2));
// shirts: extruded silhouette + wooden hanger
const shirtShape = new THREE.Shape();
shirtShape.moveTo(-0.06, 0); shirtShape.lineTo(-0.2, -0.05); shirtShape.lineTo(-0.24, -0.22); shirtShape.lineTo(-0.17, -0.24); shirtShape.lineTo(-0.16, -0.62);
shirtShape.lineTo(0.16, -0.62); shirtShape.lineTo(0.17, -0.24); shirtShape.lineTo(0.24, -0.22); shirtShape.lineTo(0.2, -0.05); shirtShape.lineTo(0.06, 0);
shirtShape.quadraticCurveTo(0, -0.04, -0.06, 0);
const shirtGeo = new THREE.ExtrudeGeometry(shirtShape, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 3, curveSegments: 6 });
shirtGeo.translate(0, 0, -0.01); shirtGeo.rotateY(Math.PI / 2);
const shirtCols = ['#2f3f55', '#d9cfbd', '#8a3d2f', '#1f1f22', '#6c7d67', '#b9b4ac'];
shirtCols.forEach((c, j) => {
  const g = new THREE.Group(); scene.add(g);
  const sh = new THREE.Mesh(shirtGeo, new THREE.MeshPhysicalMaterial({ color: c, roughness: .95, bumpMap: weave, bumpScale: .5, sheen: .8, sheenColor: '#ffffff', sheenRoughness: .6 }));
  sh.position.y = -0.03; sh.castShadow = true; g.add(sh);
  const hb = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.36, 4, 8), M.oak); hb.rotation.x = Math.PI / 2; hb.position.y = -0.04; g.add(hb);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0025, 8, 16, Math.PI * 1.3), M.brushed); hook.rotation.y = Math.PI / 2; hook.position.y = 0.005; g.add(hook);
  const x = WX0 + 0.08 + j * 0.1, t0 = 8.0 + j * 0.07;
  g.position.set(x, 1.0, wcz);
  anim((t) => { const k = P(t, t0, 0.45); g.visible = t > t0; g.position.y = 1.0 + 0.45 * (1 - eOut(k)); g.rotation.x = jig(P(t, t0 + 0.3, 1.2), 2, 3.5) * 0.18; });
});
for (const [hx, s, t0] of [[WX0, 1, 8.5], [WX1, -1, 8.62]]) {
  const piv = new THREE.Group(); piv.position.set(hx, 0, WD1 + 0.012); scene.add(piv);
  const dw = ww / 2 - 0.003;
  box(dw, WH - 0.01, 0.019, M.front, s * dw / 2, WH / 2, 0, piv, 0.002);
  box(0.012, 0.45, 0.012, M.brushed, s * (dw - 0.04), 0.75, 0.024, piv, 0.003);
  anim((t) => { const k = P(t, t0, 0.6); piv.visible = t > t0 - 0.2; piv.scale.setScalar(Math.max(eBack(P(t, t0 - 0.2, 0.25)), .001)); piv.rotation.y = -s * (Math.PI * 0.6) * (1 - eBack(k, 1.4)); });
}

// ---------- desk (left, under bed) ----------
const DX0 = -1.3, DX1 = WX0 - 0.002, DZ0 = -0.9, DZ1 = -0.3;
oakTex.repeat.set(1, 1);
const deskMat = M.oak.clone(); deskMat.map = oakTex.clone(); deskMat.map.rotation = Math.PI / 2; deskMat.map.needsUpdate = true;
slider(box(DX1 - DX0, 0.03, DZ1 - DZ0, deskMat, (DX0 + DX1) / 2, 0.74, (DZ0 + DZ1) / 2, scene, 0.003), 9.45, new THREE.Vector3(-1.2, 0, 0));
slider(box(DX1 - DX0, 0.022, 0.22, deskMat, (DX0 + DX1) / 2, 1.12, DZ0 + 0.11, scene, 0.002), 9.6, new THREE.Vector3(-1.2, 0, 0));
const bookCols = ['#8c3b2e', '#2d3e56', '#c9a45c', '#5f6e58', '#2b2b2e', '#b56a4c', '#d7d0c2', '#4d4a63'];
for (let b = 0, x = -1.25; b < 11; b++) {
  const h = 0.17 + rnd() * 0.07, bw = 0.022 + rnd() * 0.022, lean = b === 10 ? 0.25 : 0;
  const m = box(bw, h, 0.15 + rnd() * 0.03, new THREE.MeshStandardMaterial({ color: bookCols[b % 8], roughness: .75 }), x + bw / 2, 1.131 + h / 2, DZ0 + 0.1, scene, 0.003);
  m.rotation.z = -lean; x += bw + 0.002;
  const t0 = 9.8 + b * 0.03; const y = m.position.y; anim((t) => { const k = P(t, t0, 0.35); m.visible = t > t0; m.position.y = y + 0.3 * (1 - eBounce(k)); });
}
// laptop
const lap = new THREE.Group(); scene.add(lap); lap.position.set(-0.7, 0.755, -0.55);
box(0.31, 0.012, 0.215, M.alu, 0, 0.006, 0, lap, 0.004);
const lid = new THREE.Group(); lid.position.set(0, 0.012, -0.107); lap.add(lid);
box(0.31, 0.215, 0.006, M.alu, 0, 0.107, -0.003, lid, 0.003);
box(0.29, 0.18, 0.001, M.screen, 0, 0.11, 0.0005, lid);
box(0.27, 0.001, 0.09, M.dark, 0, 0.0125, 0.015, lap);
anim((t) => { const k = eBack(P(t, 10.0, 0.35)); lap.visible = t > 10.0; lap.scale.setScalar(Math.max(k, .001)); lid.rotation.x = -(1 - eOut(P(t, 10.15, 0.5))) * 1.5 + 0.0 - 0.2; });
// desk lamp
const lamp = new THREE.Group(); scene.add(lamp); lamp.position.set(-1.12, 0.755, -0.7);
box(0.12, 0.012, 0.12, M.steelP, 0, 0.006, 0, lamp, 0.004);
const arm = box(0.012, 0.32, 0.012, M.steelP, 0.03, 0.17, 0.04, lamp); arm.rotation.x = 0.25;
const shade = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.09, 32, 1, true), M.steelP); shade.position.set(0.04, 0.33, 0.12); shade.rotation.x = -0.9; lamp.add(shade);
anim((t) => { const k = eBack(P(t, 10.1, 0.35)); lamp.visible = t > 10.1; lamp.scale.setScalar(Math.max(k, .001)); });
// chair: oak seat + black steel legs
const chair = new THREE.Group(); scene.add(chair);
box(0.42, 0.03, 0.4, M.oak, 0, 0.46, 0, chair, 0.01);
box(0.42, 0.12, 0.02, M.oak, 0, 0.78, 0.19, chair, 0.008);
for (const [lx, lz] of [[-.18, -.17], [.18, -.17], [-.18, .17], [.18, .17]]) box(0.018, 0.45, 0.018, M.steelP, lx, 0.225, lz, chair, 0.004);
for (const lx of [-.18, .18]) box(0.018, 0.32, 0.018, M.steelP, lx, 0.62, .19, chair, 0.004);
anim((t) => { const k = eOut(P(t, 10.25, 0.55)); chair.visible = t > 10.25; chair.position.set(-0.7, 0, -0.12 + 0.9 * (1 - k)); chair.rotation.y = 0.3 * (1 - k) + 0.08; });

// ---------- ladder ----------
const LX = 0.69;
const lad = new THREE.Group(); scene.add(lad);
for (const z of [-0.62, -0.22]) box(0.035, 1.82, 0.035, M.steel, LX, 0.91, z, lad, 0.004);
const rungs = [];
for (let r = 0; r < 5; r++) rungs.push(box(0.03, 0.03, 0.4, M.steelP, LX, 0.3 + r * 0.3, -0.42, scene, 0.004));
anim((t) => { const k = eOut(P(t, 11.0, 0.45)); lad.position.y = -1.82 * (1 - k); lad.visible = t > 11.0;
  rungs.forEach((m, r) => { const kk = eBack(P(t, 11.25 + r * 0.06, 0.25)); m.visible = t > 11.25 + r * 0.06; m.scale.set(1, 1, Math.max(kk, .001)); }); });

// ---------- camera (always inside the room) ----------
const TGW = [0.15, 1.0, -0.45];
const shots = [
  [0.0, 3.45, [-1.18, 2.25, 0.84], [-1.08, 2.05, 0.78], [0.3, 0.75, -0.45], 88],
  [3.45, 4.55, [0.96, 1.56, 0.4], [0.9, 1.52, 0.33], [0.62, 1.42, 0.0], 50],
  [4.55, 7.05, [-1.15, 2.35, 0.8], [-1.05, 2.3, 0.7], [-0.2, 1.4, -0.45], 80],
  [7.05, 9.4, [1.05, 1.25, 0.8], [0.95, 1.12, 0.7], [0.2, 0.72, -0.55], 72],
  [9.4, 10.95, [-0.35, 1.3, 0.82], [-0.4, 1.22, 0.75], [-0.75, 0.85, -0.55], 72],
  [10.95, 13.5, [-1.0, 2.0, 0.8], [-1.18, 2.3, 0.84], [0.25, 0.8, -0.45], 88],
];
function setCam(t) {
  const s = shots.find(s => t >= s[0] && t < s[1]) || shots[shots.length - 1];
  const k = eInOut(clamp((t - s[0]) / (s[1] - s[0])));
  camera.position.set(lerp(s[2][0], s[3][0], k), lerp(s[2][1], s[3][1], k), lerp(s[2][2], s[3][2], k));
  camera.fov = s[5]; camera.updateProjectionMatrix(); camera.lookAt(...s[4]);
}

// ---------- overlay ----------
const ticks = [[7.1, 'c0'], [9.3, 'c1'], [10.85, 'c2']].map(([t0, id]) => [t0, document.getElementById(id)]);
const $ = (id) => document.getElementById(id);
function overlay(t) {
  ticks.forEach(([t0, el]) => el.style.transform = `scale(${eBack(P(t, t0, 0.3), 2.2)})`);
  $('list').style.opacity = P(t, 1.8, 0.3);
  $('size').style.opacity = P(t, 0.2, 0.25) * (1 - P(t, 1.6, 0.25)); $('size').style.transform = `scale(${0.7 + 0.3 * eBack(P(t, 0.2, 0.35))})`;
  $('title').style.transform = `scale(${eBack(P(t, 11.8, 0.35), 2.5)}) rotate(-4deg)`;
  $('area').style.opacity = P(t, 12.15, 0.3);
}

// ---------- post ----------
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const ao = new GTAOPass(scene, camera, W, H);
ao.updateGtaoMaterial({ radius: 0.3, distanceExponent: 1.4, thickness: 1, scale: 1.2, samples: 16 });
ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
composer.addPass(ao);
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.22, 0.6, 0.97));
composer.addPass(new OutputPass());
const fin = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uT*7.13) * 43758.5453); }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; vec2 d = vUv-.5; d.x*=0.6;
      c *= mix(1.0, 0.78, smoothstep(0.18, 0.62, length(d)));
      c = mix(c, c*vec3(1.03,1.0,0.96), 0.6);
      c += (h(vUv*1000.)-.5)*0.025; gl_FragColor = vec4(c,1.); }` });
composer.addPass(fin);

// ---------- environment + assets ----------
const hdr = new RGBELoader();
const [envTex, skyTex] = await Promise.all([hdr.loadAsync('assets/lebombo_1k.hdr'), hdr.loadAsync('assets/potsdamer_platz_1k.hdr')]);
envTex.mapping = skyTex.mapping = THREE.EquirectangularReflectionMapping;
scene.environment = envTex; scene.environmentIntensity = 0.45;
scene.background = skyTex; scene.backgroundIntensity = 1.6; scene.backgroundRotation.set(0, 1.2, 0);
const gltf = new GLTFLoader();
const [plant, vase] = await Promise.all([gltf.loadAsync('assets/DiffuseTransmissionPlant.glb'), gltf.loadAsync('assets/GlassVaseFlowers.glb')]);
function prep(root, maxSize) {
  const rm = []; root.traverse(o => { if (o.isLight || o.isCamera) rm.push(o);
    if (o.isMesh) { const bb = new THREE.Box3().setFromObject(o), s = bb.getSize(new THREE.Vector3()); if (Math.max(s.x, s.y, s.z) > maxSize) rm.push(o); o.castShadow = o.receiveShadow = true; } });
  rm.forEach(o => o.parent && o.parent.remove(o)); return root;
}
const pl = prep(plant.scene, 1.5); pl.scale.setScalar(1.1); pl.position.set(1.05, 0, 0.55); scene.add(pl);
const vs = prep(vase.scene, 1.0); vs.scale.setScalar(1.6); vs.position.set(RX + 0.03, WY0, -0.45); vs.rotation.y = 1.2; scene.add(vs);
anim((t) => { const k = eBack(P(t, 11.4, 0.4)); pl.visible = t > 11.4; pl.scale.setScalar(1.1 * Math.max(k, .001)); });

window.DURATION = 13.5;
window.renderAt = (t) => {
  setCam(t); anims.forEach(f => f(t)); overlay(t);
  fin.uniforms.uT.value = t; composer.render(); return true;
};
await document.fonts.ready;
window.renderAt(0);
window.READY = true;
