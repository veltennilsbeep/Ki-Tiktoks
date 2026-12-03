import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: false });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.0;
renderer.localClippingEnabled = true;
document.body.prepend(renderer.domElement);
RectAreaLightUniformsLib.init();
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(80, W / H, 0.03, 60);

// ================= words / timing =================
const WORDS = await (await fetch('words.json')).json();
const clean = (s) => s.replace(/[.,:!?]/g, '');
function Wd(text, n = 1) { let c = 0; for (const w of WORDS) if (clean(w.text) === text && ++c === n) return w; throw new Error('word ' + text + ' ' + n); }
const S = (text, n = 1) => Wd(text, n).start;
const END = WORDS[WORDS.length - 1].end + 1.8;

// ================= helpers =================
const clamp = (x) => Math.max(0, Math.min(1, x));
const P = (t, a, d) => clamp((t - a) / d);
const eOut = (x) => 1 - Math.pow(1 - x, 3);
const eIn = (x) => x * x * x;
const eInOut = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eSoft = (x) => 1 - Math.pow(1 - x, 5); // soft-close
const eBack = (x, s = 1.7) => x <= 0 ? 0 : x >= 1 ? 1 : 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
function eBounce(x) { const n = 7.5625, d = 2.75;
  if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75;
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; }
const jig = (k, f = 3, d = 5) => k <= 0 || k >= 1 ? 0 : Math.sin(k * Math.PI * 2 * f) * Math.exp(-d * k);
const lerp = (a, b, k) => a + (b - a) * k;
const anims = []; const anim = (f) => anims.push(f);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clipAt = (y) => [new THREE.Plane(new THREE.Vector3(0, 1, 0), -y)];

// ================= procedural textures =================
function canvasTex(w, h, draw, rep = [1, 1], srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t;
}
function noise(g, w, h, n, a, sz = 2) { for (let i = 0; i < n; i++) { const v = rnd() * 255 | 0; g.fillStyle = `rgba(${v},${v},${v},${a})`; g.fillRect(rnd() * w, rnd() * h, sz, sz); } }
function woodCanvas(g, w, h, hue, sat, light, contrast = 1, rings = 0) {
  g.fillStyle = `hsl(${hue},${sat}%,${light}%)`; g.fillRect(0, 0, w, h);
  for (let b = 0; b < 6; b++) { g.fillStyle = `hsla(${hue},${sat}%,${light + (rnd() - .5) * 8}%,0.35)`; g.fillRect(rnd() * w, 0, 30 + rnd() * 120, h); }
  for (let i = 0; i < w * 1.1; i++) {
    const x = rnd() * w, a = (0.03 + rnd() * 0.08) * contrast, dark = rnd() < 0.7;
    g.strokeStyle = dark ? `hsla(${hue - 4},${sat + 10}%,${light - 24}%,${a})` : `hsla(${hue},${sat}%,${light + 12}%,${a})`;
    g.lineWidth = 0.5 + rnd() * 2; g.beginPath(); g.moveTo(x, 0);
    const wv = 2 + rnd() * 7, ph = rnd() * 6, f = 1 + rnd();
    for (let y = 0; y <= h; y += 12) g.lineTo(x + Math.sin(y / h * Math.PI * 2 * f + ph) * wv, y);
    g.stroke();
  }
  for (let r = 0; r < rings; r++) { const cx = rnd() * w, cy = rnd() * h; for (let k = 1; k < 14; k++) { g.strokeStyle = `hsla(${hue - 6},${sat + 10}%,${light - 25}%,0.06)`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy, k * 5, k * 26, 0, 0, 7); g.stroke(); } }
  noise(g, w, h, w * h / 60, 0.04, 1);
}
const birchTex = canvasTex(1024, 1024, (g, w, h) => woodCanvas(g, w, h, 36, 40, 72, 1.5, 4), [1.6, 1.6]);
const oakTex = canvasTex(1024, 1024, (g, w, h) => woodCanvas(g, w, h, 31, 42, 56, 1.1, 3));
const walnutTex = canvasTex(1024, 1024, (g, w, h) => woodCanvas(g, w, h, 24, 32, 34, 1.2, 2));
const galvTex = canvasTex(1024, 1024, (g, w, h) => { // galvanized spangle
  g.fillStyle = '#9da2a7'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const cx = rnd() * w, cy = rnd() * h, r = 10 + rnd() * 45, v = 135 + rnd() * 70 | 0;
    g.fillStyle = `rgba(${v},${v + 3},${v + 6},0.55)`; g.beginPath(); const n = 5 + (rnd() * 4 | 0);
    for (let k = 0; k < n; k++) { const a = k / n * 6.283 + rnd() * .5, rr = r * (0.6 + rnd() * .5); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); }
  for (let i = 0; i < 300; i++) { g.strokeStyle = `rgba(255,255,255,${rnd() * .06})`; g.lineWidth = 1; g.beginPath(); const x = rnd() * w; g.moveTo(x, 0); g.lineTo(x + rnd() * 20 - 10, h); g.stroke(); }
  noise(g, w, h, 40000, 0.06, 1);
}, [1, 1]);
const lacqTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#ebe7e0'; g.fillRect(0, 0, w, h); noise(g, w, h, 20000, 0.025, 1); });
const sageLacq = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#7f907b'; g.fillRect(0, 0, w, h); noise(g, w, h, 20000, 0.03, 1); });
const plasterBump = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 16000; i++) { const v = 95 + rnd() * 70 | 0; g.fillStyle = `rgba(${v},${v},${v},.25)`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 0.5 + rnd() * 2.4, 0, 7); g.fill(); } }, [5, 5], false);
const plasterCol = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#ece7df'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { const r = 60 + rnd() * 200; const gr = g.createRadialGradient(rnd() * w, rnd() * h, 0, rnd() * w, rnd() * h, r); g.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '190,180,165'},0.06)`; g.beginPath(); g.arc(rnd() * w, rnd() * h, r, 0, 7); g.fill(); }
  noise(g, w, h, 60000, 0.03, 1); }, [2, 2]);
const weave = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 4) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, y, w, 2); }
  for (let x = 0; x < w; x += 4) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, 0, 2, h); } noise(g, w, h, 4000, 0.1, 2); }, [20, 20], false);
const knit = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 6) { g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(x + 3, y + 4, 2.4, 3.8, (y / 8) % 2 ? .4 : -.4, 0, 7); g.fill(); } }, [14, 14], false);
const quilt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#f5f3ee'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,115,105,.5)'; g.lineWidth = 3;
  for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + h, h); g.stroke(); g.beginPath(); g.moveTo(i * 64 + h, 0); g.lineTo(i * 64, h); g.stroke(); }
  noise(g, w, h, 20000, 0.03, 1); }, [4, 2]);
const rubberTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2b2c2e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26000; i++) { const v = 25 + rnd() * 45 | 0; const c = rnd() < .04 ? `rgb(${v + 60},${v + 20},${v})` : `rgb(${v},${v},${v + 2})`; g.fillStyle = c; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3); } }, [2, 2]);
const rugTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#c9bca9'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#8f7c66'; g.lineWidth = 26; g.strokeRect(50, 50, w - 100, h - 100); g.lineWidth = 6; g.strokeRect(110, 110, w - 220, h - 220);
  for (let i = 0; i < 18; i++) { g.strokeStyle = 'rgba(143,124,102,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(140 + i * 42, 140); g.lineTo(140 + i * 42 + 40, h - 140); g.stroke(); }
  noise(g, w, h, 90000, 0.08, 2); });
const labelTex = (txt, w = 512, h = 128, col = '#d62828') => canvasTex(w, h, (g) => { g.clearRect(0, 0, w, h); g.fillStyle = col; g.font = `800 ${h * 0.7}px P, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); });

// ================= materials =================
const TL = new THREE.TextureLoader();
let MAN = {}; try { MAN = await (await fetch('tex/manifest.json')).json(); } catch (e) { MAN = {}; }
const texLoads = [];
function ld(url, srgb, rep) { const t = TL.load(url); texLoads.push(new Promise(r => { const iv = setInterval(() => { if (t.image) { clearInterval(iv); r(); } }, 50); setTimeout(() => { clearInterval(iv); r(); }, 20000); }));
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t; }
function pbrMaps(slot, idx = 0, rep = [1, 1]) { const list = MAN[slot]; if (!list || !list.length) return null; const e = list[idx % list.length];
  const o = {}; if (e.diff) o.map = ld('tex/' + slot + '/' + e.diff, true, rep); if (e.nor) { o.normalMap = ld('tex/' + slot + '/' + e.nor, false, rep); } if (e.rough) { o.roughnessMap = ld('tex/' + slot + '/' + e.rough, false, rep); o.roughness = 1; } return o; }
const floorMap = TL.load('assets/hardwood2_diffuse.jpg'), floorRough = TL.load('assets/hardwood2_roughness.jpg'), floorBump = TL.load('assets/hardwood2_bump.jpg');
floorMap.colorSpace = THREE.SRGBColorSpace;
for (const t of [floorMap, floorRough, floorBump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.6, 3.4); t.anisotropy = 8; }
const physWood = (map, opts = {}) => new THREE.MeshPhysicalMaterial({ map, bumpMap: map, bumpScale: 0.35, roughness: .55, clearcoat: 0, clearcoatRoughness: .4, ...opts });
const PW = (slot, idx, rep, fallback, opts = {}) => { const m = pbrMaps(slot, idx, rep); return m ? new THREE.MeshPhysicalMaterial({ ...m, clearcoat: 0, clearcoatRoughness: .4, normalScale: new THREE.Vector2(0.8, 0.8), ...opts }) : fallback; };
const M = {
  wall: new THREE.MeshStandardMaterial({ map: plasterCol, roughness: .93, bumpMap: plasterBump, bumpScale: 0.7 }),
  accent: new THREE.MeshStandardMaterial({ map: plasterCol, color: '#b9c2b2', roughness: .93, bumpMap: plasterBump, bumpScale: 0.7 }),
  ceiling: new THREE.MeshStandardMaterial({ map: plasterCol, roughness: .95 }),
  floor: new THREE.MeshStandardMaterial({ map: floorMap, roughnessMap: floorRough, bumpMap: floorBump, bumpScale: 1.2, roughness: 1, color: '#d9c7b2' }),
  white: new THREE.MeshStandardMaterial({ map: lacqTex, roughness: .45 }),
  pvc: new THREE.MeshStandardMaterial({ color: '#f7f7f5', roughness: .35 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.03, transparent: true, opacity: 0.12, envMapIntensity: 1.5 }),
  sill: new THREE.MeshStandardMaterial({ color: '#e9e6df', roughness: .25 }),
  galv: new THREE.MeshStandardMaterial({ map: galvTex, metalness: .85, roughness: .42, roughnessMap: galvTex }),
  zinc: new THREE.MeshStandardMaterial({ color: '#c3c7cc', metalness: 1, roughness: .3 }),
  socket: new THREE.MeshStandardMaterial({ color: '#2a2b2d', metalness: .8, roughness: .5 }),
  birch: physWood(birchTex), oak: physWood(oakTex, { roughness: .45 }), walnut: physWood(walnutTex, { roughness: .45 }),
  lacq: new THREE.MeshStandardMaterial({ map: lacqTex, roughness: .4, bumpMap: lacqTex, bumpScale: 0.1 }),
  sage: new THREE.MeshStandardMaterial({ map: sageLacq, roughness: .5 }),
  brushed: new THREE.MeshStandardMaterial({ color: '#a7a9ac', metalness: 1, roughness: .28 }),
  black: new THREE.MeshStandardMaterial({ color: '#1e1f21', roughness: .45, metalness: .3 }),
  mattress: new THREE.MeshPhysicalMaterial({ map: quilt, bumpMap: quilt, bumpScale: 1.4, roughness: .95, sheen: .4, sheenColor: '#ffffff', sheenRoughness: .8 }),
  dark: new THREE.MeshStandardMaterial({ color: '#1c1c1f', roughness: .4 }),
  rubber: new THREE.MeshStandardMaterial({ map: rubberTex, roughness: .95, bumpMap: rubberTex, bumpScale: 1 }),
  rug: new THREE.MeshStandardMaterial({ map: rugTex, roughness: 1, bumpMap: weave, bumpScale: 1.5 }),
  chrome: new THREE.MeshStandardMaterial({ color: '#e6e8ea', metalness: 1, roughness: .12 }),
  drumWrap: new THREE.MeshPhysicalMaterial({ color: '#6e1717', roughness: .25, clearcoat: 1, clearcoatRoughness: .08 }),
  drumHead: new THREE.MeshStandardMaterial({ color: '#f1efe8', roughness: .6 }),
  cymbal: new THREE.MeshStandardMaterial({ color: '#c89a46', metalness: 1, roughness: .3, side: THREE.DoubleSide }),
};
M.birch = PW('holz_hell', 0, [1, 1], M.birch); M.oak = PW('holz_hell', 1, [1, 1], M.oak); M.walnut = PW('holz_dunkel', 0, [1, 1], M.walnut);
{ const f = pbrMaps('boden', 0, [3, 3]); if (f) M.floor = new THREE.MeshStandardMaterial({ ...f }); }
{ const w = pbrMaps('putz', 0, [2, 2]); if (w) { M.wall = new THREE.MeshStandardMaterial({ ...w, color: '#fffaf2' }); M.accent = new THREE.MeshStandardMaterial({ ...pbrMaps('putz', 0, [2, 2]), color: '#c9d3bf' }); M.ceiling = new THREE.MeshStandardMaterial({ ...pbrMaps('putz', 0, [2, 2]), color: '#f6f3ee' }); } }
{ const r = pbrMaps('teppich', 0, [2, 2]); if (r) M.rug = new THREE.MeshStandardMaterial({ ...r }); }
{ const g = pbrMaps('metall', 0, [1, 4]); if (g) M.galv = new THREE.MeshStandardMaterial({ ...g, metalness: .9, color: '#c9ccd0' }); }
const fabricMaps = []; for (let i = 0; i < 8; i++) { const f = pbrMaps('stoff', i, [3, 3]); if (f) fabricMaps.push(f); }
let fabI = 0;
const fabric = (c, map = weave, side = THREE.FrontSide) => { if (fabricMaps.length) { const f = fabricMaps[(fabI++) % fabricMaps.length];
    return new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.15), map: f.map, normalMap: f.normalMap, roughness: .95, sheen: .8, sheenColor: '#ffffff', sheenRoughness: .6, side }); }
  return new THREE.MeshPhysicalMaterial({ color: c, roughness: .95, bumpMap: map, bumpScale: .6, sheen: .8, sheenColor: '#ffffff', sheenRoughness: .6, side }); };
M.screen = new THREE.MeshBasicMaterial({ map: canvasTex(512, 300, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, '#1d2b5c'); gr.addColorStop(.5, '#6a2f8f'); gr.addColorStop(1, '#13a3b5'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h - 40, w, 40); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(20 + i * 30, h - 30, 20, 20); }
  g.fillStyle = '#fff'; g.font = 'bold 54px sans-serif'; g.fillText('LEVEL 12', 40, 120); }) });
M.screen2 = new THREE.MeshBasicMaterial({ map: canvasTex(512, 300, (g, w, h) => { g.fillStyle = '#f4f4f6'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b4c8c'; g.fillRect(0, 0, w, 30);
  for (let i = 0; i < 9; i++) { g.fillStyle = '#9aa3b2'; g.fillRect(30, 60 + i * 24, 200 + rnd() * 220, 10); } }) });

function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = scene, r = 0) {
  const geo = r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
const B = (x0, x1, y0, y1, z0, z1, mat, r = 0, parent = scene) => box(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, parent, r);
const grp = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const withClip = (mat, y) => { const m = mat.clone(); m.clippingPlanes = clipAt(y); return m; };

// generic animations (objects stay invisible until their own start -> no hidden coplanar faces)
function rise(m, t0, dur = 0.6, h, ease = eOut) { const y = m.position.y; h = h ?? 2 * y; anim((t) => { const k = ease(P(t, t0, dur)); m.visible = t > t0; m.position.y = y - (h + 0.01) * (1 - k); }); }
function slide(m, t0, from, dur = 0.5, ease = eOut) { const p = m.position.clone(); anim((t) => { const k = ease(P(t, t0, dur)); m.visible = t > t0; m.position.copy(p).addScaledVector(from, 1 - k); }); }
function pop(m, t0, dur = 0.35) { const s = m.scale.clone(); anim((t) => { const k = Math.max(eBack(P(t, t0, dur)), .001); m.visible = t > t0; m.scale.copy(s).multiplyScalar(k); }); }
function drop(m, t0, h = 0.8, dur = 0.45, jg = 0) { const y = m.position.y, s = m.scale.clone();
  anim((t) => { const k = P(t, t0, dur); m.visible = t > t0; m.position.y = y + h * (1 - eBounce(k));
    if (jg) { const j = jig(P(t, t0 + dur * 0.45, 0.9), 3, 4.5) * jg; m.scale.set(s.x * (1 + j * .25), s.y * (1 - j), s.z * (1 + j * .25)); } }); }
function openClose(g, t0, dir, dist, hold = 0.9, ease = eOut) { const p = g.position.clone();
  anim((t) => { const o = ease(P(t, t0, 0.4)) * (1 - eInOut(P(t, t0 + 0.4 + hold, 0.4))); g.position.copy(p).addScaledVector(dir, dist * o); }); }
const after = (m, t0) => anim((t) => { m.visible = t > t0; });

// real drawer: front + handle + 4 walls + bottom. Opens along local +z by default (front at +z).
function makeDrawer(w, h, d, frontMat, boxMat = M.birch) {
  const g = new THREE.Group(); const th = 0.012;
  box(w, h, 0.019, frontMat, 0, 0, d / 2 + 0.0095, g, 0.002);
  const hd = box(Math.min(0.16, w * 0.5), 0.012, 0.016, M.brushed, 0, h * 0.25, d / 2 + 0.03, g, 0.004);
  const ih = h - 0.04;
  box(w - 0.03, th, d - 0.01, boxMat, 0, -ih / 2 + th / 2, 0, g); // bottom
  box(th, ih, d - 0.01, boxMat, -(w - 0.03) / 2 + th / 2, 0, 0, g); box(th, ih, d - 0.01, boxMat, (w - 0.03) / 2 - th / 2, 0, 0, g);
  box(w - 0.03 - 2 * th, ih, th, boxMat, 0, 0, -d / 2 + 0.005 + th / 2, g);
  g.userData.floorY = -ih / 2 + th; g.userData.inner = [w - 0.03 - 2 * th, d - 0.03];
  return g;
}

// ================= props: clothes, shoes, towels =================
function sneaker(col) { const g = new THREE.Group();
  box(0.095, 0.028, 0.27, M.lacq, 0, 0.014, 0, g, 0.012);
  const up = box(0.088, 0.075, 0.19, fabric(col), 0, 0.063, -0.03, g, 0.03);
  const toe = new THREE.Mesh(new THREE.SphereGeometry(0.046, 20, 14), fabric(col)); toe.scale.set(0.95, 0.62, 1.1); toe.position.set(0, 0.04, 0.075); toe.castShadow = true; g.add(toe);
  for (let i = 0; i < 4; i++) box(0.05, 0.004, 0.006, M.lacq, 0, 0.1 - i * 0.008, 0.02 + i * 0.02, g);
  const col2 = box(0.07, 0.03, 0.05, M.lacq, 0, 0.1, -0.11, g, 0.012); return g; }
function foldedShirt(col, w = 0.22, d = 0.26) { const g = new THREE.Group(); const m = fabric(col);
  box(w, 0.024, d, m, 0, 0.012, 0, g, 0.006); box(w * 0.94, 0.01, d * 0.5, m, 0, 0.029, -d * 0.2, g, 0.004);
  box(w * 0.3, 0.006, 0.05, m, 0, 0.037, -d * 0.38, g, 0.003); return g; }
function rolled(col, r = 0.035, l = 0.09) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 14), fabric(col, knit)); m.rotation.z = Math.PI / 2; m.castShadow = true; return m; }
function towel(col, w = 0.3) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, w, 24), fabric(col, knit)); m.rotation.z = Math.PI / 2; m.castShadow = true; return m; }
// hanging top on a hanger: torso + sleeves + collar, hanger hook on top; hangs in local -y, faces +x/-x (rod along z)
function hangShirt(col, len = 0.62, kind = 'shirt') { const g = new THREE.Group(); const m = fabric(col, kind === 'knit' ? knit : weave);
  const hb = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.36, 4, 8), M.oak); hb.rotation.x = Math.PI / 2; hb.position.y = -0.03; g.add(hb);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0022, 8, 16, Math.PI * 1.3), M.brushed); hook.rotation.y = Math.PI / 2; hook.position.y = 0.0; g.add(hook);
  const torso = new THREE.Mesh(new RoundedBoxGeometry(0.028, len, 0.4, 2, 0.009), m); torso.position.y = -0.04 - len / 2; torso.castShadow = true; g.add(torso);
  const sh = new THREE.Mesh(new RoundedBoxGeometry(0.034, 0.08, 0.46, 2, 0.012), m); sh.position.y = -0.09; sh.castShadow = true; g.add(sh);
  torso.rotation.x = (rnd() - 0.5) * 0.06;
  const col1 = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 8, 20), m); col1.rotation.z = Math.PI / 2; col1.scale.set(1, 1, 0.6); col1.position.y = -0.045; g.add(col1);
  if (kind === 'jacket') { const zip = box(0.004, len * 0.9, 0.006, M.brushed, 0.027, -0.04 - len / 2, 0, g); const hood = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), m); hood.scale.set(0.5, 0.8, 1.1); hood.position.set(-0.02, -0.08, 0); g.add(hood); }
  return g; }

// ================= ROOM 3.60 x 2.80 x 2.60 =================
const X0 = -1.8, X1 = 1.8, Z0 = -1.4, Z1 = 1.4, RH = 2.6, T = 0.25;
B(X0 - T, X1 + T, -0.2, 0, Z0 - T, Z1 + T, M.floor);
B(X0 - T, X1 + T, RH, RH + 0.2, Z0 - T, Z1 + T, M.ceiling);
B(X0 - T, X1 + T, 0, RH, Z0 - T, Z0, M.wall);
B(X0 - T, X0, 0, RH, Z0, Z1, M.accent);
// front wall with door x 1.0..1.75
const DX0 = 0.95, DX1 = 1.72;
B(X0 - T, DX0, 0, RH, Z1, Z1 + T, M.wall); B(DX1, X1 + T, 0, RH, Z1, Z1 + T, M.wall); B(DX0, DX1, 2.05, RH, Z1, Z1 + T, M.wall);
B(DX0 - 0.04, DX0, 0.001, 2.09, Z1 - 0.012, Z1 + 0.03, M.white, 0.003); B(DX1, DX1 + 0.04, 0.001, 2.09, Z1 - 0.012, Z1 + 0.03, M.white, 0.003); B(DX0 - 0.04, DX1 + 0.04, 2.05, 2.09, Z1 - 0.012, Z1 + 0.03, M.white, 0.003);
B(DX0, DX1, 0.006, 2.05, Z1 + 0.02, Z1 + 0.06, M.white, 0.004);
{ const h = grp(DX0 + 0.09, 1.05, Z1 + 0.015); box(0.06, 0.16, 0.012, M.brushed, 0, -0.03, 0, h, 0.004); box(0.14, 0.02, 0.02, M.brushed, 0.05, 0, -0.025, h, 0.008); }
// right wall with window z -0.35..0.65, y 1.0..2.2
const WZ0 = -0.35, WZ1 = 0.65, WY0 = 1.0, WY1 = 2.2;
B(X1, X1 + T, 0, RH, Z0, WZ0, M.wall); B(X1, X1 + T, 0, WY0, WZ0, WZ1, M.wall); B(X1, X1 + T, WY1, RH, WZ0, WZ1, M.wall); B(X1, X1 + T, 0, RH, WZ1, Z1, M.wall);
const WFX = X1 + 0.17;
{ const f = 0.065, d = 0.07, zm = (WZ0 + WZ1) / 2;
  B(WFX - d / 2, WFX + d / 2, WY0, WY0 + f, WZ0, WZ1, M.pvc, 0.004); B(WFX - d / 2, WFX + d / 2, WY1 - f, WY1, WZ0, WZ1, M.pvc, 0.004);
  B(WFX - d / 2, WFX + d / 2, WY0 + f, WY1 - f, WZ0, WZ0 + f, M.pvc, 0.004); B(WFX - d / 2, WFX + d / 2, WY0 + f, WY1 - f, WZ1 - f, WZ1, M.pvc, 0.004);
  B(WFX - d / 2 + 0.002, WFX + d / 2 - 0.002, WY0 + f, WY1 - f, zm - f * .8, zm + f * .8, M.pvc, 0.004);
  for (const [a, b] of [[WZ0 + f, zm - f * .8], [zm + f * .8, WZ1 - f]]) { const gl = B(WFX - 0.004, WFX + 0.004, WY0 + f, WY1 - f, a, b, M.glass); gl.castShadow = false; }
  B(X1 - 0.03, WFX - d / 2 - 0.001, WY0 - 0.03, WY0 - 0.001, WZ0 - 0.03, WZ1 + 0.03, M.sill, 0.004); }
// baseboards (1 mm off the wall), switch, ceiling lamp
const bb = (x0, x1, z0, z1) => B(x0, x1, 0.001, 0.06, z0, z1, M.white, 0.003);
bb(X0 + 0.001, X1 - 0.001, Z0 + 0.001, Z0 + 0.013); bb(X0 + 0.001, X0 + 0.013, Z0 + 0.013, Z1 - 0.001); bb(X0 + 0.013, DX0 - 0.05, Z1 - 0.013, Z1 - 0.001);
box(0.01, 0.08, 0.08, M.white, X1 - 0.006, 1.05, 1.1, scene, 0.006);
const ceilLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.05, 48), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff4e0', emissiveIntensity: 0.25, roughness: .3 }));
ceilLamp.position.set(0.25, RH - 0.026, 0.0); scene.add(ceilLamp);

// ================= lights =================
const sun = new THREE.DirectionalLight('#ffe6c4', 7.5);
sun.position.set(6.5, 5.0, 0.6); sun.target.position.set(0.0, 0.4, -0.1); scene.add(sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.015; sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 2, far: 14 });
scene.add(sun);
const sky = new THREE.RectAreaLight('#dfe9ff', 9, WZ1 - WZ0, WY1 - WY0);
sky.position.set(X1 - 0.01, (WY0 + WY1) / 2, (WZ0 + WZ1) / 2); sky.lookAt(-5, (WY0 + WY1) / 2 - 0.6, (WZ0 + WZ1) / 2); scene.add(sky);
const bounce = new THREE.RectAreaLight('#ffe2c2', 1.5, 3.2, 2.4); bounce.position.set(0, 0.02, 0); bounce.lookAt(0, 3, 0); scene.add(bounce);
const fillL = new THREE.RectAreaLight('#fff3e6', 1.4, 2.4, 1.6); fillL.position.set(0.2, RH - 0.03, 0.4); fillL.lookAt(0.2, 0, 0.4); scene.add(fillL);
const underFill = new THREE.RectAreaLight('#fff1e0', 0.0, 3.0, 0.6); underFill.position.set(-0.4, 1.36, -0.9); underFill.lookAt(-0.4, 0, -0.9); scene.add(underFill);
scene.add(new THREE.HemisphereLight('#f4f0ea', '#8c7a68', 0.3));

// ================= times =================
const tZim = S('Zimmer'), tBen = S('Ben'), tMia = S('Mia'), tQm = S('zehn'), tB = S('Betten'), tSch = S('Schrank'), tDr = S('Schlagzeug'), tZT = S('Zockertisch'), tAll = S('alles');
const tVerw = S('verwandeln'), tGer = S('Gerüst'), tVier = S('Vierkantstahl'), tMilli = S('Millimeter'), tDirekt = S('direkt'), tGeschr = S('geschraubt'), tLinke = S('linke'), tQuer = S('quer'), tRueck = S('Rückwand');
const tOben = S('Oben'), tPlatten = S('Platten'), tBirke = S('Birken-Multiplex'), tOel = S('Öko-Öl'), tEtage = S('Etage'), tKilo = S('vierhundert');
const tLinks = S('Links'), tLatt = S('Lattenrost'), tMat = S('Kaltschaummatratze'), tDecke = S('Decke'), tKiss = S('Kissen');
const tHinten = S('Hinten'), tBBett = S('Bett', 2), tDazw = S('Dazwischen'), tFenster = S('Fenster'), tQuatsch = S('quatschen');
const tTreppe = S('Treppe'), tStufe = S('Stufe'), tSchuhe = S('Schuhe'), tSocken = S('Socken'), tUnter = S('Unterwäsche'), tShirts = S('T-Shirts'), tSeite = S('Seite'), tAuszug = S('Auszug'), tJacken = S('Jacken');
const tUnterE = S('Unter'), tStau = S('Stauraum'), tHinten2 = S('Hinten', 2), tKS = S('Kleiderschränke'), tFMia = S('Mia', 2), tFBen = S('Ben', 2), tStange = S('Kleiderstange'), tFaech = S('Fächern'), tSoft = S('Soft-Close-Türen');
const tZockt = S('zockt'), tTisch = S('Tisch'), tLang = S('lang'), tMon = S('Monitor'), tPC = S('PC'), tReg = S('Regale'), tLED = S('LED-Streifen'), tDaneben = S('daneben'), tSchreib = S('Schreibtisch'), tHA = S('Hausaufgaben');
const tSpielt = S('spielt'), tMitte = S('Mitte'), tPodest = S('Podest'), tSchubl = S('Schubladen'), tBW = S('Bettwäsche'), tHand = S('Handtücher'), tPlatte = S('Platte'), tSchluckt = S('schluckt');
const tBass = S('Bassdrum'), tSnare = S('Snare'), tToms = S('Toms'), tBecken = S('Becken'), tBensS = S('Schlagzeug', 3);
const tSchluss = S('Schluss'), tTepp = S('Teppich'), tLampe = S('Lampe'), tPfl = S('Pflanzen'), tFolg = S('Folg');

// ================= floor dimensions (intro) =================
const red = new THREE.MeshBasicMaterial({ color: '#e02424', transparent: true });
const dimG = grp(0, 0, 0); const dimParts = [];
function dimLine(a, b) { const v = b.clone().sub(a), L = v.length(); const g = grp(0, 0, 0, dimG); g.position.copy(a).add(b).multiplyScalar(0.5);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(L, 0.004, 0.025), red); g.add(bar); g.rotation.y = -Math.atan2(v.z, v.x);
  for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.004, 0.2), red); t.position.x = s * L / 2; g.add(t); } dimParts.push(g); return g; }
function floorLabel(txt, x, z, w, ry = 0, col = '#e02424') { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ map: labelTex(txt, 512, 128, col), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.rotation.z = ry; m.position.set(x, 0.008, z); dimG.add(m); return m; }
const dl1 = dimLine(V(X0 + 0.05, 0.004, Z1 - 0.25), V(X1 - 0.05, 0.004, Z1 - 0.25));
const dl2 = dimLine(V(X0 + 0.25, 0.004, Z0 + 0.05), V(X0 + 0.25, 0.004, Z1 - 0.05));
const lab1 = floorLabel('3,60 m', 0, Z1 - 0.55, 1.3);
const lab2 = floorLabel('2,80 m', X0 + 0.55, 0, 1.3, Math.PI / 2);
const circle = new THREE.Mesh(new THREE.RingGeometry(0.52, 0.6, 64), red); circle.rotation.x = -Math.PI / 2; circle.position.set(0.1, 0.006, 0); dimG.add(circle);
const lab3 = floorLabel('10 m²', 0.1, 0.0, 0.95);
anim((t) => { const k = eOut(P(t, tQm - 0.2, 0.6)), out = 1 - P(t, tB - 0.15, 0.3); dimG.visible = k > 0 && out > 0;
  dl1.scale.x = Math.max(k, .001); dl2.scale.x = Math.max(eOut(P(t, tQm, 0.6)), .001); red.opacity = out;
  for (const l of [lab1, lab2]) l.material.opacity = P(t, tQm + 0.2, 0.3) * out;
  circle.scale.setScalar(Math.max(eBack(P(t, tQm + 0.35, 0.4)), .001)); lab3.material.opacity = P(t, tQm + 0.45, 0.3) * out; lab3.scale.setScalar(0.7 + 0.3 * eBack(P(t, tQm + 0.45, 0.4))); });

// ================= drum kit =================
function drumKit(parent) {
  const k = {};
  const shell = (r, h) => { const g = new THREE.Group();
    const s = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, true), M.drumWrap); s.castShadow = s.receiveShadow = true; g.add(s);
    for (const y of [-h / 2, h / 2]) { const hd = new THREE.Mesh(new THREE.CircleGeometry(r * 0.985, 48), M.drumHead); hd.position.y = y * 1.002; hd.rotation.x = y > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(hd);
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(r + 0.002, 0.008, 8, 48), M.chrome); hoop.position.y = y; hoop.rotation.x = Math.PI / 2; g.add(hoop); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const lug = box(0.012, h * 0.5, 0.02, M.chrome, Math.cos(a) * (r + 0.008), 0, Math.sin(a) * (r + 0.008), g); lug.rotation.y = -a; }
    return g; };
  const stand = (h, pg) => { box(0.016, h, 0.016, M.chrome, 0, h / 2, 0, pg, 0.004);
    for (let i = 0; i < 3; i++) { const l = box(0.012, 0.012, 0.28, M.chrome, Math.cos(i * 2.09) * 0.11, 0.05, Math.sin(i * 2.09) * 0.11, pg); l.rotation.y = -i * 2.09 + Math.PI / 2; l.rotation.x = 0.35; } };
  const cym = (r) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, 0.03, 48, 1, true), M.cymbal); c.castShadow = true; return c; };
  const bd = shell(0.24, 0.36); bd.rotation.x = Math.PI / 2; bd.position.y = 0.25; const bassG = new THREE.Group(); bassG.add(bd); parent.add(bassG); k.bass = bassG;
  const snG = new THREE.Group(); parent.add(snG); stand(0.5, snG); const sn = shell(0.17, 0.13); sn.position.y = 0.58; snG.add(sn); snG.position.set(0.24, 0, -0.32); k.snare = snG;
  const t1 = shell(0.12, 0.11); t1.position.set(-0.13, 0.62, 0.02); t1.rotation.x = -0.35; const t2 = shell(0.13, 0.12); t2.position.set(0.13, 0.62, 0.02); t2.rotation.x = -0.35;
  parent.add(t1, t2); k.toms = [t1, t2];
  k.cyms = []; for (const [x, z, h, r] of [[0.45, -0.32, 0.95, 0.18], [-0.38, 0.05, 1.3, 0.22], [0.36, 0.15, 1.25, 0.24]]) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); stand(h, g); const c = cym(r); c.position.y = h + 0.02; c.rotation.x = 0.15; g.add(c);
    if (r === 0.18) { const c2 = cym(r); c2.position.y = h - 0.02; c2.rotation.x = Math.PI; g.add(c2); } k.cyms.push({ g, c }); }
  const throne = new THREE.Group(); parent.add(throne); throne.position.set(0, 0, -0.62);
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 32), M.black); seat.position.y = 0.5; seat.castShadow = true; throne.add(seat); stand(0.46, throne);
  k.throne = throne; return k;
}

// ================= PROBLEM ACT =================
const probObjs = [];
function probBed(x0, x1, z0, z1, t0, duv) { const g = grp((x0 + x1) / 2, 0.001, (z0 + z1) / 2); const w = x1 - x0, d = z1 - z0;
  box(w, 0.3, d, M.oak, 0, 0.15, 0, g, 0.01); box(w - 0.04, 0.18, d - 0.04, M.mattress, 0, 0.392, 0, g, 0.05);
  const dv = box(w > d ? w * 0.65 : w - 0.02, 0.06, w > d ? d - 0.02 : d * 0.65, fabric(duv), w > d ? w * 0.16 : 0, 0.5, w > d ? 0 : d * 0.16, g, 0.03);
  drop(g, t0, 1.2, 0.5, 0.25); probObjs.push(g); return g; }
probBed(-1.75, -0.85, -1.35, 0.65, tB - 0.05, '#9fb0c4');
probBed(-0.75, 1.25, -1.35, -0.45, tB + 0.25, '#b8a48c');
{ const g = grp(-1.25, 0.001, 1.08); box(1.0, 2.0, 0.58, M.lacq, 0, 1.0, 0, g, 0.004); box(0.012, 0.4, 0.012, M.brushed, -0.03, 1.1, 0.3, g); box(0.012, 0.4, 0.012, M.brushed, 0.03, 1.1, 0.3, g);
  drop(g, tSch - 0.05, 0.6, 0.45, 0.1); probObjs.push(g); }
{ const g = grp(0.95, 0.001, 0.75); g.rotation.y = Math.PI * 0.85; drumKit(g); pop(g, tDr - 0.05, 0.4); probObjs.push(g); }
const pDesk = grp(0.0, 0.001, -0.05);
{ box(1.2, 0.03, 0.6, M.oak, 0, 0.74, 0, pDesk, 0.004); for (const [x, z] of [[-.56, -.26], [.56, -.26], [-.56, .26], [.56, .26]]) box(0.04, 0.72, 0.04, M.black, x, 0.36, z, pDesk, 0.004);
  box(0.6, 0.35, 0.03, M.dark, 0, 1.0, -0.2, pDesk, 0.005); }
anim((t) => { const k = P(t, tZT - 0.15, 0.5); pDesk.visible = t > tZT - 0.15; pDesk.position.y = 0.001 + 1.4 * (1 - eBounce(k)) + 0.2 * eOut(P(t, tZT + 0.3, 0.3));
  pDesk.rotation.x = -0.35 * eBack(P(t, tZT + 0.25, 0.45)) + jig(P(t, tZT + 0.55, 1.0), 3, 4) * 0.05; pDesk.position.z = -0.05 - 0.2 * eOut(P(t, tZT + 0.25, 0.45)); });
probObjs.push(pDesk);
probObjs.forEach((g, i) => { const t0 = tAll - 0.3 + i * 0.1; const p0 = g.position.clone();
  anim((t) => { const k = P(t, t0, 0.5); if (k <= 0) return; g.position.y = p0.y + eIn(k) * 3.2; g.rotation.y += 0; if (k >= 1) g.visible = false; }); });
const tX = tZT + 0.5;

// ================= STEEL SCAFFOLD (galvanized, L-shape) =================
const PY = 1.42, DECK = PY + 0.0195; // beam top / deck top
const LX = -0.87, BZ = -0.52;          // open edges: left wing edge x, back wing edge z
const posts = [[LX, 1.37], [LX, 0.45], [LX, BZ], [0.24, BZ], [1.29, BZ], [-1.77, 1.37], [-1.77, -1.37], [1.77, -1.37], [1.77, BZ]];
const postT = (i) => tVerw - 0.2 + i * 0.17;
posts.forEach(([x, z], i) => {
  const post = box(0.04, PY, 0.04, M.galv, x, PY / 2, z, scene, 0.002);
  const foot = grp(x, 0.0015, z); box(0.1, 0.006, 0.1, M.galv, 0, 0.003, 0, foot, 0.002);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.004, 12), M.zinc); s.position.set(a * 0.035, 0.008, b * 0.035); foot.add(s); }
  post.material = withClip(M.galv, 0.0); const t0 = postT(i);
  anim((t) => { const k = eBack(P(t, t0, 0.6), 1.1); post.visible = t > t0; post.position.y = PY / 2 - (PY + 0.01) * (1 - k); foot.visible = t > t0 + 0.15; foot.scale.setScalar(Math.max(eBack(P(t, t0 + 0.15, 0.3)), .001)); });
});
// beams (36 mm so they never share faces with the 40 mm posts); cross beams 3 mm lower than edge beams
const BW = 0.036;
function beam(x0, x1, z0, z1, y, from, t0, dur = 0.55) { const alongZ = Math.abs(z1 - z0) > Math.abs(x1 - x0);
  const m = box(alongZ ? BW : Math.abs(x1 - x0), BW, alongZ ? Math.abs(z1 - z0) : BW, M.galv, (x0 + x1) / 2, y - BW / 2, (z0 + z1) / 2, scene, 0.002); slide(m, t0, from, dur); return m; }
const tb = (i) => tVier - 0.2 + i * 0.22;
// left wing: wall ledger + open edge + cross beams
beam(-1.77, -1.77, -1.37, 1.37, PY, V(0, 1.2, 0), tLinke - 0.2, 0.7);
beam(LX, LX, BZ, 1.37, PY, V(0, 0, 2.5), tb(0));
for (const [i, z] of [[1, 1.37], [2, 0.45], [3, -0.04], [4, BZ]]) beam(-1.75, LX - 0.02, z, z, PY - 0.003, V(0, 1.0, 0), tLinke + 0.1 + i * 0.12);
// back wing: wall ledger + open edge + cross beams
beam(-1.77, 1.77, -1.37, -1.37, PY, V(2.5, 0, 0), tQuer - 0.2, 0.7);
beam(LX, 1.77, BZ, BZ, PY, V(2.5, 0, 0), tb(1));
for (const [i, x] of [[0, -1.3], [1, LX], [2, -0.3], [3, 0.24], [4, 0.76], [5, 1.29], [6, 1.77]]) beam(x, x, -1.35, BZ - 0.02, PY - 0.003, V(0, 1.0, 0), tQuer + 0.05 + i * 0.1);
// wall brackets with screws INTO THE WALL (left wall ledger + back wall ledger)
const screwHeadGeo = new THREE.LatheGeometry([[0, 0], [0.0085, 0], [0.0088, 0.0006], [0.0088, 0.0062], [0.0078, 0.0078], [0, 0.0078]].map(p => new THREE.Vector2(...p)), 40);
const thr = [new THREE.Vector2(0, 0)]; for (let k = 0; k <= 46; k++) thr.push(new THREE.Vector2(k % 2 ? 0.0062 : 0.0052, -k * 0.0013)); thr.push(new THREE.Vector2(0, -46 * 0.0013));
const threadGeo = new THREE.LatheGeometry(thr, 24);
const washerGeo = new THREE.LatheGeometry([[0.0065, 0], [0.0135, 0], [0.0135, 0.0016], [0.0065, 0.0016]].map(p => new THREE.Vector2(...p)), 40);
const hexGeo = new THREE.CylinderGeometry(0.0037, 0.0037, 0.004, 6);
function screw(pos, n, t0, dur = 0.6) { const g = grp(); bracketGroups.push(g); g.add(new THREE.Mesh(washerGeo, M.zinc)); const head = grp(0, 0.0016, 0, g);
  const hm = new THREE.Mesh(screwHeadGeo, M.zinc); hm.castShadow = true; head.add(hm); const hex = new THREE.Mesh(hexGeo, M.socket); hex.position.y = 0.0068; head.add(hex); head.add(new THREE.Mesh(threadGeo, M.zinc));
  g.quaternion.setFromUnitVectors(V(0, 1, 0), n);
  anim((t) => { const k = P(t, t0, dur); g.visible = t > t0; g.position.copy(pos).addScaledVector(n, 0.075 * (1 - eOut(k))); head.rotation.y = -k * Math.PI * 10; }); }
const brackets = []; const bracketGroups = [];
for (const z of [-0.9, 0.0, 0.9]) brackets.push({ p: V(-1.8 + 0.0015, PY - 0.08, z), n: V(1, 0, 0), along: 'z' });
for (const x of [-0.9, 0.0, 0.9]) brackets.push({ p: V(x, PY - 0.08, -1.4 + 0.0015), n: V(0, 0, 1), along: 'x' });
brackets.forEach((b, i) => { const g = grp(b.p.x, b.p.y, b.p.z); bracketGroups.push(g); const pl = b.along === 'z' ? box(0.003, 0.12, 0.09, M.galv, 0.0015, 0, 0, g) : box(0.09, 0.12, 0.003, M.galv, 0, 0, 0.0015, g);
  const t0 = i === 1 ? tDirekt - 0.35 : tGeschr + 0.1 + i * 0.12; pop(g, t0, 0.3);
  for (const dy of [-0.035, 0.035]) screw(b.p.clone().add(V(0, dy, 0)).addScaledVector(b.n, 0.003), b.n, t0 + 0.25 + (dy > 0 ? 0.35 : 0), i === 1 ? 0.8 : 0.5); });

// ================= DECK + FASCIA (birch multiplex) =================
const deckPanels = [];
// left wing: 3 panels along z; back wing: 4 panels along x (corner belongs to left wing)
[[-1.79, LX + 0.02, 0.5, 1.39], [-1.79, LX + 0.02, -0.45, 0.5], [-1.79, LX + 0.02, -1.39, -0.45]].forEach(([x0, x1, z0, z1]) => deckPanels.push([x0, x1, z0, z1]));
[[LX + 0.02, -0.2, -1.39, BZ - 0.02], [-0.2, 0.5, -1.39, BZ - 0.02], [0.5, 1.15, -1.39, BZ - 0.02], [1.15, 1.79, -1.39, BZ - 0.02]].forEach(p => deckPanels.push(p));
deckPanels.forEach(([x0, x1, z0, z1], i) => { const m = B(x0 + 0.001, x1 - 0.001, PY + 0.001, DECK, z0 + 0.001, z1 - 0.001, M.birch, 0.002);
  drop(m, tBirke - 0.6 + i * 0.28, 0.7, 0.45); });
// fascia along both open edges (2 mm in front of the beams)
const fasL = B(LX + 0.02, LX + 0.038, PY - 0.12, DECK + 0.002, BZ - 0.02, 1.39, M.birch, 0.002); slide(fasL, tBirke + 1.4, V(0, 0, 2.5), 0.7);
const fasB = B(LX + 0.02, 1.79, PY - 0.12, DECK + 0.002, BZ + 0.02, BZ + 0.038, M.birch, 0.002); slide(fasB, tBirke + 1.8, V(2.5, 0, 0), 0.7);
// front end panel of the left wing (closes the cave at the front wall side) – a slatted panel with a round opening look
const endPanel = B(-1.79, LX + 0.02, 1.0, PY - 0.17, 1.385, 1.398, M.birch, 0.002); slide(endPanel, tBirke + 2.1, V(0, 1.2, 0), 0.6);
posts.forEach(([x, z], i) => { const c = B(x - 0.032, x + 0.032, 0.0015, PY - 0.04, z - 0.032, z + 0.032, M.birch, 0.003); const t0 = tPlatten + 0.2 + i * 0.12; const y = c.position.y;
  anim((t) => { const k = eOut(P(t, t0, 0.5)); c.visible = t > t0; c.position.y = y + 1.6 * (1 - k); }); });
[[-1.79, LX + 0.02, -1.39, 1.39], [LX + 0.02, 1.79, -1.39, BZ - 0.02]].forEach(([x0, x1, z0, z1], i) => { const m = B(x0 + 0.001, x1 - 0.001, PY - 0.054, PY - 0.04, z0 + 0.001, z1 - 0.001, M.birch, 0.002); slide(m, tBirke + 0.9 + i * 0.4, i ? V(2.6, 0, 0) : V(0, 0, 2.8), 0.7); });
anim((t) => { if (t >= tBirke + 0.9) for (const b of bracketGroups) b.visible = false; });
// oil sheen sweep over all birch
anim((t) => { const k = P(t, tOel - 0.1, 1.0); M.birch.clearcoat = 0.5 * k; M.birch.color.setScalar(1 - 0.1 * k); });
// 400 kg test weight
const weight = grp(-0.3, DECK + 0.001, -0.95);
{ const wm = new THREE.MeshStandardMaterial({ color: '#2a2b2e', metalness: .7, roughness: .5 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.26, 6), wm); body.position.y = 0.13; body.castShadow = true; weight.add(body);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 10, 24, Math.PI), wm); handle.position.y = 0.26; weight.add(handle);
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.07), new THREE.MeshBasicMaterial({ map: labelTex('400 kg', 512, 160, '#ffffff'), transparent: true })); lbl.position.set(0, 0.13, 0.2); lbl.rotation.x = 0; weight.add(lbl); }
anim((t) => { const k = P(t, tKilo - 0.2, 0.45); weight.visible = t > tKilo - 0.2 && t < tLinks - 0.1; weight.position.y = DECK + 0.001 + 1.0 * (1 - eBounce(k)); weight.scale.setScalar(1 - eIn(P(t, tLinks - 0.45, 0.35)) * 0.999); });
anim((t) => { const k = jig(P(t, tKilo + 0.1, 0.9), 3, 5); for (const p of deckPanels) {} });

// ================= MIA'S BED (left wing, upper) =================
const MBZ0 = -0.45, MBZ1 = 1.36, MBX = (-1.79 + LX) / 2;
for (let s = 0; s < 9; s++) { const z = MBZ0 + 0.1 + s * 0.2; const m = box(0.86, 0.018, 0.07, M.birch, MBX, DECK + 0.03, z, scene, 0.004);
  box(0.03, 0.02, 0.06, M.dark, -0.4, -0.0195, 0, m); box(0.03, 0.02, 0.06, M.dark, 0.4, -0.0195, 0, m); drop(m, tLatt - 0.3 + s * 0.06, 0.7, 0.4); }
const MH = 0.18, MTOP = DECK + 0.04;
function mattress(len, x, z, rotY, t0) { const m = new THREE.Mesh(new RoundedBoxGeometry(0.86, MH, len, 6, 0.06), M.mattress); m.castShadow = m.receiveShadow = true; m.position.set(x, MTOP + MH / 2, z); m.rotation.y = rotY; scene.add(m); drop(m, t0, 1.0, 0.5, 0.22); return m; }
mattress(1.78, MBX, (MBZ0 + MBZ1) / 2, 0, tMat - 0.1);
function duvetGeo(len, wid) { const g = new THREE.PlaneGeometry(len, wid, 90, 60); g.rotateX(-Math.PI / 2); const p = g.attributes.position, half = 0.42, top = MH / 2 + 0.025, r = 0.03;
  for (let k = 0; k < p.count; k++) { const a = p.getX(k), b = p.getZ(k) * 0.82 + 0.06; let y = top, bb2 = b;
    const wr = 0.009 * Math.sin(a * 9.3 + b * 4.1) * Math.sin(b * 7.7 - a * 2.3) + 0.005 * Math.sin(a * 21.7 + b * 13.1) * Math.sin(b * 5.3) + 0.025 * Math.exp(-Math.pow((a + 0.3) * 6, 2)) * (0.6 + 0.4 * Math.sin(b * 9)) + 0.012 * Math.exp(-Math.pow((a - 0.25) * 9, 2));
    if (b > half) { const d = b - half, q = Math.min(d / (r * Math.PI / 2), 1) * Math.PI / 2;
      if (d < r * Math.PI / 2) { bb2 = half + Math.sin(q) * r; y = top - r + Math.cos(q) * r; } else { bb2 = half + r; y = top - r - (d - r * Math.PI / 2); } }
    else if (b < -half) { bb2 = -half; y = top - (-half - b) * 0.4; }
    y += wr * (b > half ? 0.4 : 1); p.setXYZ(k, a, y, bb2); }
  g.computeVertexNormals(); return g; }
function pillowGeo(w, h, d) { const g = new THREE.BoxGeometry(1, 1, 1, 24, 8, 24); const p = g.attributes.position, v = new THREE.Vector3();
  for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k).multiplyScalar(2); const f = (1 - Math.pow(Math.abs(v.x), 4)) * (1 - Math.pow(Math.abs(v.z), 4));
    v.y *= 0.15 + 0.85 * Math.sqrt(Math.max(f, 0)); v.y += 0.06 * Math.sin(v.x * 5) * (1 - Math.abs(v.z)); p.setXYZ(k, v.x * w / 2, v.y * h / 2, v.z * d / 2); } g.computeVertexNormals(); return g; }
function bedding(x, z, rotY, len, col, t0, pilX, pilZ, pilRot, cushCol) {
  const dG = grp(x, MTOP + MH / 2, z); dG.rotation.y = rotY; const d = new THREE.Mesh(duvetGeo(len, 1.0), fabric(col, weave, THREE.DoubleSide)); d.castShadow = d.receiveShadow = true; dG.add(d); drop(dG, t0, 0.8, 0.55, 0.18);
  const p = new THREE.Mesh(pillowGeo(0.6, 0.15, 0.4), fabric('#f1ede6')); p.castShadow = true; p.position.set(pilX, MTOP + MH + 0.06, pilZ); p.rotation.y = pilRot; scene.add(p); drop(p, t0 + 0.35, 0.6, 0.4, 0.3);
  const c = new THREE.Mesh(pillowGeo(0.42, 0.12, 0.4), fabric(cushCol, knit)); c.castShadow = true; c.position.set(pilX + 0.04, MTOP + MH + 0.12, pilZ + 0.0); c.rotation.set(0.3, pilRot + 0.3, 0.05); scene.add(c); drop(c, t0 + 0.55, 0.6, 0.4, 0.3);
}
bedding(MBX, (MBZ0 + MBZ1) / 2 + 0.2, -Math.PI / 2, 1.35, '#9fb0c4', tDecke - 0.1, MBX, MBZ0 + 0.3, Math.PI / 2, '#d3a47c');
// rails (left wing edge)
function parapet(x0, x1, z0, z1, h, t0) { const g = grp(); const pm2 = withClip(M.birch, DECK + 0.002);
  const wall = B(x0, x1, DECK + 0.0025, DECK + h, z0, z1, pm2, 0.002, g); rise(wall, t0, 0.7, h + 0.02);
  const alongZ = (z1 - z0) > (x1 - x0); const cap = alongZ ? B(x0 - 0.015, x1 + 0.015, DECK + h, DECK + h + 0.025, z0, z1, M.walnut, 0.004) : B(x0, x1, DECK + h, DECK + h + 0.025, z0 - 0.015, z1 + 0.015, M.walnut, 0.004);
  drop(cap, t0 + 0.5, 0.3, 0.35); return g; }
parapet(LX + 0.02, LX + 0.038, BZ - 0.02, 1.39, 0.55, tEtage - 0.4);
{ const track = B(LX + 0.03, LX + 0.07, RH - 0.03, RH - 0.002, BZ, 1.39, M.black, 0.004); pop(track, tKiss + 0.3, 0.3);
  const ch = RH - 0.04 - (DECK + 0.58); const cg = new THREE.PlaneGeometry(1.0, ch, 60, 1); const p = cg.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, 0.035 * Math.sin(p.getX(k) * 40)); cg.computeVertexNormals();
  const cur = new THREE.Mesh(cg, fabric('#d9cdbb', weave, THREE.DoubleSide)); cur.castShadow = true; const cgp = grp(LX + 0.05, (RH - 0.04 + DECK + 0.58) / 2, 0); cur.rotation.y = Math.PI / 2; cgp.add(cur);
  anim((t) => { const k = eOut(P(t, tKiss + 0.4, 0.9)); cgp.visible = t > tKiss + 0.4; cgp.scale.z = Math.max(k, 0.02); cgp.position.z = 1.39 - 0.5 * k; }); }
// ================= BEN'S BED (back wing, upper, head in the corner) =================
const BBX0 = -1.75, BBX1 = 0.22, BBZ = (-1.39 + BZ) / 2;
for (let s = 0; s < 10; s++) { const x = BBX0 + 0.1 + s * 0.2; const m = box(0.07, 0.018, 0.8, M.birch, x, DECK + 0.03, BBZ, scene, 0.004); drop(m, tHinten - 0.15 + s * 0.04, 0.6, 0.35); }
mattress(1.95, (BBX0 + BBX1) / 2, BBZ, Math.PI / 2, tBBett - 0.5);
bedding((BBX0 + BBX1) / 2 + 0.25, BBZ, Math.PI, 1.45, '#b8a48c', tBBett - 0.1, BBX0 + 0.3, BBZ, 0, '#5d6f8a');
parapet(LX + 0.038, 1.27, BZ + 0.02, BZ + 0.038, 0.55, tEtage - 0.1);
// partition wall between the beds with a small window (rises out of the deck)
const PZ = -0.43; const pm = withClip(M.birch, DECK);
const partG = grp();
{ const x0 = -1.79, x1 = LX + 0.02, y0 = DECK, y1 = RH - 0.002, wx0 = -1.5, wx1 = -1.16, wy0 = DECK + 0.34, wy1 = DECK + 0.68;
  const parts = [[x0, wx0, y0, y1], [wx1, x1, y0, y1], [wx0, wx1, y0, wy0], [wx0, wx1, wy1, y1]];
  parts.forEach(([a, b, c, d], i) => { const m = B(a, b, c, d, PZ - 0.012, PZ + 0.012, pm, 0.002, partG); rise(m, tDazw - 0.15 + i * 0.12, 0.7, d - DECK + 0.02); });
  const fr = grp((wx0 + wx1) / 2, (wy0 + wy1) / 2, PZ);
  for (const [w, h, x, y] of [[0.4, 0.035, 0, 0.18], [0.4, 0.035, 0, -0.18], [0.035, 0.38, 0.19, 0], [0.035, 0.38, -0.19, 0]]) box(w, h, 0.04, M.oak, x, y, 0, fr, 0.004);
  const cross = box(0.02, 0.33, 0.03, M.oak, 0, 0, 0, fr, 0.003); const cross2 = box(0.33, 0.02, 0.03, M.oak, 0, 0, 0, fr, 0.003);
  pop(fr, tFenster - 0.1, 0.4);
  const lampW = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#ffd08a', emissiveIntensity: 1.2 })); lampW.position.set(-1.05, DECK + 0.6, PZ + 0.05); scene.add(lampW); pop(lampW, tQuatsch - 0.2, 0.3); }
// bedside shelves (Ablage) with phone + small lamp
function bedside(x, y, z, dz, t0) { const g = grp(x, y, z); box(0.36, 0.022, 0.16, M.walnut, 0, 0, dz * 0.08, g, 0.003);
  const ph = box(0.075, 0.009, 0.15, M.dark, -0.08, 0.016, dz * 0.08, g, 0.006); const scr = box(0.068, 0.001, 0.14, M.screen2, -0.08, 0.0215, dz * 0.08, g); ph.rotation.y = 0.2; scr.rotation.y = 0.2;
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.1, 24), M.lacq); lb.position.set(0.1, 0.06, dz * 0.08); lb.castShadow = true; g.add(lb);
  const lg = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#ffcf8a', emissiveIntensity: 0.9 })); lg.position.set(0.1, 0.14, dz * 0.08); g.add(lg);
  pop(g, t0, 0.4); return g; }
bedside(-1.35, DECK + 0.33, PZ + 0.013, 1, tQuatsch - 0.35);
bedside(-1.35, DECK + 0.45, -1.399, 1, tQuatsch - 0.15);
// upper storage on the back wing right part: crates
for (const [x, c, t0] of [[0.45, '#c9a87a', tBBett + 0.7], [0.78, '#8fa0b0', tBBett + 0.85]]) { const cr = grp(x, DECK + 0.001, -1.12);
  box(0.3, 0.22, 0.4, M.oak, 0, 0.11, 0, cr, 0.006); box(0.26, 0.05, 0.36, fabric(c), 0, 0.2, 0, cr, 0.02); drop(cr, t0, 0.5, 0.4, 0.15); }

// ================= STAIRS (right wall) with real drawers =================
const SX0 = 1.3, SX1 = 1.785, rise7 = DECK / 7, SW = 0.25;
const stairDrawers = [];
for (let i = 0; i < 6; i++) {
  const z1 = 1.0 - SW * i, z0 = z1 - SW, h = rise7 * (i + 1);
  const t0 = tTreppe - 0.5 + i * 0.22;
  // carcass: two side walls + back + top (tread); the drawer slides in the upper part
  const g = grp(0, 0, 0); const cm = withClip(M.birch, 0);
  B(SX0, SX1, 0.001, h - 0.2, z0 + 0.002, z1 - 0.002, cm, 0.002, g);         // lower solid block
  B(SX0, SX1, h - 0.2, h - 0.01, z0 + 0.002, z0 + 0.014, cm, 0.001, g); B(SX0, SX1, h - 0.2, h - 0.01, z1 - 0.014, z1 - 0.002, cm, 0.001, g);
  B(SX1 - 0.012, SX1 - 0.001, h - 0.2, h - 0.01, z0 + 0.014, z1 - 0.014, cm, 0, g);
  g.children.forEach(m => rise(m, t0, 0.5, h + 0.02));
  const tread = B(SX0 - 0.015, SX1, h - 0.01, h + 0.012, z0, z1, M.oak, 0.003); drop(tread, t0 + 0.4, 0.4, 0.35);
  if (i <= 3) { const dr = makeDrawer(SW - 0.032, 0.17, 0.44, M.walnut); dr.rotation.y = -Math.PI / 2; dr.position.set(SX0 + 0.235 - 0.02, h - 0.105, (z0 + z1) / 2); scene.add(dr); after(dr, t0 + 0.45); stairDrawers.push({ dr, i }); }
}
const sOpen = [tSchuhe - 0.2, tSocken - 0.15, tUnter - 0.1, tShirts - 0.1];
stairDrawers.forEach(({ dr, i }) => { const fy = dr.userData.floorY; const it = grp(0, fy, 0, dr);
  if (i === 0) { const a = sneaker('#e8e4dc'); a.position.set(-0.045, 0, 0); a.scale.setScalar(0.75); const b = sneaker('#e8e4dc'); b.position.set(0.045, 0, 0.01); b.scale.setScalar(0.75); it.add(a, b); }
  if (i === 1) for (let k = 0; k < 6; k++) { const r = rolled(['#d94f4f', '#f0e6cf', '#3d5a80', '#2a2a2a', '#9ac0a0', '#e7c35a'][k], 0.028, 0.06); r.position.set(-0.05 + (k % 2) * 0.1, 0.03, -0.14 + Math.floor(k / 2) * 0.12); it.add(r); }
  if (i === 2) for (let k = 0; k < 3; k++) { const f = foldedShirt(['#efe9df', '#c7b8d8', '#2a2a2a'][k], 0.16, 0.14); f.position.set(0, k * 0.03, -0.08 + (k % 2) * 0.16); it.add(f); }
  if (i === 3) for (let k = 0; k < 3; k++) { const f = foldedShirt(['#ffffff', '#5b7aa6', '#e07a5f'][k], 0.17, 0.3); f.position.set(0, k * 0.034, 0); it.add(f); }
  it.children.forEach((m, j) => { const y = m.position.y, t1 = sOpen[i] + 0.3 + j * 0.05; anim((t) => { const k = P(t, t1, 0.3); m.visible = t > t1; m.position.y = y + 0.3 * (1 - eBounce(k)); }); });
  openClose(dr, sOpen[i], V(-1, 0, 0), 0.34, 0.8); });
// tall pull-out for jackets in the side of steps 4-5 (z -0.5..0)
const pullH = rise7 * 5 - 0.03;
const pull = grp(SX0 + 0.235, 0.002, -0.25); pull.rotation.y = -Math.PI / 2;
box(0.48, pullH, 0.019, M.walnut, 0, pullH / 2, 0.235, pull, 0.002); box(0.012, 0.35, 0.015, M.brushed, 0, pullH * 0.6, 0.255, pull, 0.004);
box(0.46, 0.018, 0.45, M.birch, 0, 0.03, 0, pull, 0.002); box(0.018, pullH - 0.04, 0.02, M.birch, 0, pullH / 2, -0.215, pull, 0.002);
const prod = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.44, 16), M.brushed); prod.rotation.x = Math.PI / 2; prod.position.set(0, pullH - 0.06, 0); pull.add(prod);
after(pull, tTreppe + 0.9);
[['#3a4a5e', 'jacket'], ['#7a3b2e', 'jacket'], ['#556b3d', 'jacket'], ['#c9b79c', 'jacket']].forEach(([c, k], j) => {
  const h = hangShirt(c, Math.min(0.62, pullH - 0.2), k); h.rotation.y = Math.PI / 2; h.position.set(0, pullH - 0.06, -0.15 + j * 0.1); pull.add(h);
  const y = h.position.y, t1 = tJacken - 0.25 + j * 0.12; anim((t) => { const kk = P(t, t1, 0.4); h.visible = t > t1; h.position.y = y + 0.5 * (1 - eOut(kk)); h.rotation.z = jig(P(t, t1 + 0.3, 1.2), 2, 3.5) * 0.22; }); });
openClose(pull, tAuszug - 0.35, V(-1, 0, 0), 0.46, 1.4);
// open shelf cubby under the landing (x 1.3..1.78, z -1.38..-0.52)
{ const g = grp(); const cm = withClip(M.oak, 0); const x0 = 1.31, x1 = 1.785, z0 = -1.385, z1 = BZ - 0.02;
  [[x0, x1, 0.001, 0.02], [x0, x1, 0.44, 0.46], [x0, x1, 0.9, 0.92], [x0, x1, PY - 0.06, PY - 0.04]].forEach(([a, b, c, d]) => B(a, b, c, d, z0, z1, cm, 0.002, g));
  B(x0, x0 + 0.018, 0.001, PY - 0.04, z0, z1, cm, 0.002, g);
  g.children.forEach((m, i) => rise(m, tStau - 0.2 + i * 0.05, 0.5, PY + 0.05));
  for (const [y, c] of [[0.021, '#cdb38b'], [0.461, '#9aa8b7'], [0.921, '#b88a6a']]) { const bx = box(0.38, 0.3, 0.7, fabric(c, knit), 1.55, y + 0.152, (z0 + z1) / 2, scene, 0.03); pop(bx, tStau + 0.4 + y, 0.35); } }

// ================= WARDROBES under the back wing =================
function wardrobe(x0, x1, z0, z1, frontMat, t0, tClothes, tDoors, shirtCols, folded) {
  const w = x1 - x0, d = z1 - z0, h = PY - 0.045, cm = withClip(M.oak, 0);
  const sides = [B(x0, x0 + 0.019, 0.001, h, z0, z1, cm, 0.002), B(x1 - 0.019, x1, 0.001, h, z0, z1, cm, 0.002), B(x0 + 0.019, x1 - 0.019, 0.001, h, z0, z0 + 0.008, cm, 0)];
  sides.forEach((m, i) => rise(m, t0 + i * 0.12, 0.55, h + 0.02));
  const top = B(x0 + 0.019, x1 - 0.019, h - 0.019, h, z0 + 0.008, z1, M.oak, 0.002); slide(top, t0 + 0.4, V(0, 0, 1.5), 0.45);
  const bot = B(x0 + 0.019, x1 - 0.019, 0.06, 0.079, z0 + 0.008, z1, M.oak, 0.002); slide(bot, t0 + 0.5, V(0, 0, 1.5), 0.45);
  // left part: shelves with folded clothes, right part: rod with hanging shirts
  const mid = x0 + w * 0.38; const div = B(mid - 0.009, mid + 0.009, 0.079, h - 0.019, z0 + 0.008, z1 - 0.01, M.oak, 0.002); slide(div, t0 + 0.6, V(0, 0, 1.5), 0.45);
  for (const [k, y] of [[0, 0.42], [1, 0.78], [2, 1.08]]) { const sh = B(x0 + 0.019, mid - 0.009, y, y + 0.018, z0 + 0.008, z1 - 0.012, M.oak, 0.002); slide(sh, tFaech - 0.3 + k * 0.12, V(0, 0, 1.2), 0.4);
    for (let n = 0; n < 3; n++) { const f = foldedShirt(folded[(k + n) % folded.length], (mid - x0) * 0.7, Math.min(d * 0.6, 0.3)); f.position.set((x0 + mid) / 2, (k === 0 ? 0.079 : y + 0.018) + n * 0.03 + (k === 0 ? 0.25 : 0), (z0 + z1) / 2); scene.add(f);
      if (k === 0) f.position.y = y + 0.018 + n * 0.03; drop(f, tFaech + 0.1 + k * 0.12 + n * 0.06, 0.25, 0.3); } }
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, x1 - mid - 0.03, 20), M.brushed); rod.rotation.z = Math.PI / 2; rod.position.set((mid + x1) / 2, h - 0.1, (z0 + z1) / 2); scene.add(rod); slide(rod, tStange - 0.35, V(0, 0, 1.2), 0.4);
  const n = Math.max(3, Math.floor((x1 - mid) / 0.085)); for (let k = 0; k < n; k++) { const s = hangShirt(shirtCols[k % shirtCols.length], 0.6, k % 3 === 2 ? 'knit' : 'shirt'); s.position.set(mid + 0.05 + k * ((x1 - mid - 0.1) / Math.max(n - 1, 1)), h - 0.1, (z0 + z1) / 2); scene.add(s);
    const y = s.position.y, t1 = tStange - 0.05 + k * 0.07; anim((t) => { const kk = P(t, t1, 0.4); s.visible = t > t1; s.position.y = y + 0.45 * (1 - eOut(kk)); s.rotation.x = jig(P(t, t1 + 0.3, 1.3), 2, 3.5) * 0.2; }); }
  // two doors, soft close
  for (const [hx, sgn, ww] of [[x0 + 0.002, 1, (w - 0.006) / 2], [x1 - 0.002, -1, (w - 0.006) / 2]]) { const piv = grp(hx, 0, z1 + 0.004);
    box(ww, h - 0.004, 0.019, frontMat, sgn * ww / 2, h / 2, 0.0095, piv, 0.002); box(0.012, 0.4, 0.014, M.brushed, sgn * (ww - 0.04), h * 0.55, 0.026, piv, 0.004);
    anim((t) => { piv.visible = t > tDoors - 0.25; piv.scale.setScalar(Math.max(eBack(P(t, tDoors - 0.25, 0.25)), .001)); piv.rotation.y = -sgn * (Math.PI * 0.62) * (1 - eSoft(P(t, tDoors + (sgn > 0 ? 0 : 0.15), 1.2))); }); }
}
wardrobe(-1.785, LX + 0.02, -1.385, PZ - 0.03, M.sage, tHinten2 - 0.3, 0, tSoft - 0.1, ['#e7ddd0', '#c9a0a8', '#7d8fa6', '#2e2e33'], ['#f2ece3', '#e9b8b0', '#8a9fb3']);
wardrobe(LX + 0.04, 0.22, -1.385, -0.86, M.walnut, tKS - 0.05, 0, tSoft + 0.25, ['#2f3d55', '#d9cbb3', '#a34a3c', '#4b5d48'], ['#3c4b63', '#b7aa93', '#1f2023']);

// ================= MIA'S GAMING DESK (left wall, under her bed) =================
const GX0 = -1.785, GX1 = -1.22, GZ0 = -0.1, GZ1 = 1.37, GY = 0.74;
const gdesk = B(GX0, GX1, GY - 0.03, GY, GZ0, GZ1, M.oak, 0.003); slide(gdesk, tTisch - 0.15, V(0, 0, 2.6), 0.9);
for (const z of [GZ0 + 0.3, GZ1 - 0.06]) { const leg = B(GX1 - 0.06, GX1 - 0.025, 0.002, GY - 0.03, z - 0.02, z + 0.02, M.galv, 0.002); rise(leg, tLang - 0.1, 0.4, GY); }
const mon = grp(-1.62, GY + 0.001, 0.75); mon.rotation.y = Math.PI / 2;
box(0.7, 0.4, 0.025, M.dark, 0, 0.34, 0, mon, 0.006); box(0.67, 0.37, 0.002, M.screen, 0, 0.34, 0.0135, mon);
box(0.04, 0.16, 0.04, M.dark, 0, 0.08, -0.03, mon); box(0.24, 0.012, 0.18, M.dark, 0, 0.006, -0.02, mon, 0.004); pop(mon, tMon - 0.1, 0.4);
const kb = box(0.14, 0.015, 0.44, new THREE.MeshStandardMaterial({ color: '#222326', roughness: .5 }), -1.38, GY + 0.0085, 0.75, scene, 0.004); pop(kb, tMon + 0.25, 0.3);
const mouse = box(0.06, 0.022, 0.1, M.dark, -1.38, GY + 0.012, 0.42, scene, 0.008); pop(mouse, tMon + 0.35, 0.3);
const pc = grp(-1.52, 0.002, 1.12); box(0.42, 0.46, 0.21, M.dark, 0, 0.23, 0, pc, 0.008);
const pcGlass = box(0.36, 0.38, 0.004, new THREE.MeshStandardMaterial({ color: '#0d0f14', emissive: '#6b3cff', emissiveIntensity: 0, roughness: .1 }), 0, 0.24, -0.108, pc); pc.rotation.y = Math.PI / 2; pop(pc, tPC - 0.1, 0.4);
const hs = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 12, 32, Math.PI), M.dark); hs.position.set(-1.6, GY + 0.08, 1.15); hs.rotation.set(0, Math.PI / 2, 0); scene.add(hs); pop(hs, tPC + 0.3, 0.3);
// wall shelves above the desk (under the deck) with stuff
for (const [k, y] of [[0, 1.08], [1, 1.28]]) { const sh = B(GX0 + 0.001, GX0 + 0.25, y, y + 0.018, 0.1, 1.33, M.birch, 0.002); slide(sh, tReg - 0.2 + k * 0.15, V(0, 0, 1.4), 0.45);
  for (let n = 0; n < 6; n++) { const z = 0.2 + n * 0.19; const it = n % 3 === 0 ? box(0.14, 0.14, 0.12, fabric(['#c26f5a', '#7d93a8', '#d8c3a5'][n % 3], knit), -1.69, y + 0.088, z, scene, 0.02) : box(0.16, 0.16, 0.03, new THREE.MeshStandardMaterial({ color: ['#2d3e56', '#8c3b2e', '#c9a45c', '#5f6e58'][n % 4], roughness: .7 }), -1.69, y + 0.099, z, scene, 0.003);
    pop(it, tReg + 0.15 + k * 0.15 + n * 0.04, 0.3); } }
const ledMat = new THREE.MeshBasicMaterial({ color: '#000000' });
const led = B(LX - 0.06, LX - 0.045, PY - 0.07, PY - 0.058, GZ0, GZ1, ledMat); led.castShadow = false; after(led, tLED - 0.1);
const ledLight = new THREE.RectAreaLight('#8a4dff', 0, 0.6, 1.8); ledLight.position.set(-1.4, PY - 0.08, 0.5); ledLight.lookAt(-1.4, 0, 0.5); scene.add(ledLight);
anim((t) => { const k = P(t, tLED - 0.05, 0.8); const hue = (0.75 + t * 0.04) % 1; ledMat.color.setHSL(hue, 1, 0.55 * clamp(k * 1.5)); ledLight.color.setHSL(hue, 0.9, 0.6); ledLight.intensity = 0.6 * k;
  pcGlass.material.emissiveIntensity = 1.2 * P(t, tPC + 0.1, 0.6); underFill.intensity = 1.2 * P(t, tStau - 0.5, 1.0); });
function chairG(x, z, ry, seatMat) { const c = grp(x, 0.002, z); c.rotation.y = ry;
  box(0.44, 0.04, 0.42, seatMat, 0, 0.46, 0, c, 0.012); box(0.44, 0.22, 0.03, seatMat, 0, 0.8, 0.2, c, 0.01);
  for (const [lx, lz] of [[-.19, -.18], [.19, -.18], [-.19, .18], [.19, .18]]) box(0.02, 0.45, 0.02, M.black, lx, 0.225, lz, c, 0.004);
  for (const lx of [-.19, .19]) box(0.02, 0.36, 0.02, M.black, lx, 0.64, .2, c, 0.004); return c; }
const chairMia = chairG(-0.98, 0.75, Math.PI / 2, fabric('#3a3f4a', knit)); slide(chairMia, tLED + 0.3, V(1.2, 0, 0.2), 0.6);

// ================= BEN'S DESK (under the back wing) =================
const bdesk = B(0.24, 1.29, GY - 0.03, GY, -1.385, -0.86, M.walnut, 0.003); slide(bdesk, tSchreib - 0.3, V(0, 0, 1.6), 0.7);
for (let b = 0, x = 0.3; b < 8; b++) { const h = 0.2 + rnd() * 0.06, bw = 0.025 + rnd() * 0.02;
  const m = box(bw, h, 0.16, new THREE.MeshStandardMaterial({ color: ['#8c3b2e', '#2d3e56', '#c9a45c', '#5f6e58', '#2b2b2e', '#b56a4c', '#4d4a63', '#d7d0c2'][b], roughness: .75 }), x + bw / 2, GY + 0.001 + h / 2, -1.28, scene, 0.003);
  x += bw + 0.003; drop(m, tHA - 0.2 + b * 0.04, 0.3, 0.3); }
const lap = grp(0.82, GY + 0.001, -1.1); box(0.32, 0.014, 0.22, M.zinc, 0, 0.007, 0, lap, 0.005); const lid = grp(0, 0.014, -0.11, lap); box(0.32, 0.22, 0.006, M.zinc, 0, 0.11, -0.003, lid, 0.004); box(0.29, 0.18, 0.001, M.screen2, 0, 0.115, 0.0008, lid);
lid.rotation.x = -0.25; pop(lap, tHA - 0.05, 0.35);
const dl = grp(1.18, GY + 0.001, -1.25); box(0.1, 0.012, 0.1, M.black, 0, 0.006, 0, dl, 0.004); const arm = box(0.012, 0.3, 0.012, M.black, 0, 0.16, 0.03, dl); arm.rotation.x = 0.3;
const shd = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.08, 32, 1, true), M.black); shd.position.set(0, 0.3, 0.1); shd.rotation.x = -0.9; shd.material = M.black.clone(); shd.material.side = THREE.DoubleSide; dl.add(shd); pop(dl, tHA + 0.15, 0.35);
const chairBen = chairG(0.75, -0.62, Math.PI, fabric('#6b4c3b', knit)); slide(chairBen, tHA + 0.3, V(0, 0, 1.0), 0.6);
// pinboard on the back wall above Ben's desk
const pin = B(0.35, 1.2, 0.95, 1.3, -1.399, -1.385, M.oak, 0.003); pop(pin, tHA + 0.4, 0.3);
for (let n = 0; n < 5; n++) { const p = box(0.1, 0.12, 0.002, new THREE.MeshStandardMaterial({ color: ['#fff6c2', '#ffffff', '#cfe6ff', '#ffd6d6', '#d8f5d0'][n], roughness: .9 }), 0.45 + n * 0.16, 1.12 + (n % 2) * 0.05, -1.383, scene); p.rotation.z = (rnd() - .5) * 0.2; pop(p, tHA + 0.5 + n * 0.05, 0.25); }

// ================= PODIUM with drawers + drums =================
const QX0 = -0.5, QX1 = 0.95, QZ0 = 0.42, QZ1 = 1.38, QH = 0.32;
{ const g = grp(); const cm = withClip(M.birch, 0);
  B(QX0, QX0 + 0.019, 0.001, QH - 0.019, QZ0, QZ1, cm, 0.002, g); B(QX1 - 0.019, QX1, 0.001, QH - 0.019, QZ0, QZ1, cm, 0.002, g); B(QX0 + 0.019, QX1 - 0.019, 0.001, QH - 0.019, QZ1 - 0.019, QZ1, cm, 0.002, g);
  for (const x of [QX0 + 0.49, QX0 + 0.96]) B(x - 0.009, x + 0.009, 0.001, QH - 0.019, QZ0 + 0.01, QZ1 - 0.019, cm, 0.002, g);
  g.children.forEach((m, i) => rise(m, tPodest - 0.3 + i * 0.1, 0.5, QH + 0.02)); }
const qtop = B(QX0, QX1, QH - 0.019, QH, QZ0, QZ1, M.birch, 0.002); drop(qtop, tPodest + 0.35, 0.6, 0.4);
const podDr = [];
for (let i = 0; i < 3; i++) { const w = 0.47, x = QX0 + 0.02 + w * (i + 0.5) + i * 0.0;
  const dr = makeDrawer(w - 0.02, QH - 0.05, 0.85, M.sage); dr.rotation.y = Math.PI; dr.position.set(x, (QH - 0.019) / 2 + 0.004, QZ0 + 0.44); scene.add(dr);
  slide(dr, tSchubl - 0.25 + i * 0.12, V(0, 0, -0.9), 0.45); podDr.push(dr); }
// contents: bedding (folded stacks) and towels (rolled)
[[0, tBW - 0.25, 'bed'], [1, tHand - 0.3, 'towel'], [2, tHand - 0.1, 'towel']].forEach(([i, t0, kind]) => { const dr = podDr[i]; const it = grp(0, dr.userData.floorY, 0, dr);
  if (kind === 'bed') for (let n = 0; n < 4; n++) { const f = box(0.38, 0.05, 0.3, fabric(['#efe7da', '#c8d3de', '#e9d2c4', '#f6f3ee'][n]), 0, 0.025 + n * 0.052, -0.18 + (n % 2) * 0.36, it, 0.02); }
  else for (let n = 0; n < 6; n++) { const r = towel(i === 1 ? ['#f2efe9', '#9bb3a7'][n % 2] : ['#d8b4a0', '#f2efe9'][n % 2], 0.32); r.position.set(0, 0.055 + Math.floor(n / 3) * 0.1, -0.25 + (n % 3) * 0.13); it.add(r); }
  it.children.forEach((m, j) => { const y = m.position.y, t1 = t0 + 0.35 + j * 0.05; anim((t) => { const k = P(t, t1, 0.3); m.visible = t > t1; m.position.y = y + 0.3 * (1 - eBounce(k)); }); });
  openClose(dr, t0, V(0, 0, -1), 0.5, 1.0); });
const plate = new THREE.Mesh(new RoundedBoxGeometry(1.36, 0.02, 0.9, 2, 0.008), M.rubber); plate.receiveShadow = true; plate.position.set((QX0 + QX1) / 2, QH + 0.011, (QZ0 + QZ1) / 2); scene.add(plate);
anim((t) => { const k = eOut(P(t, tPlatte - 0.1, 0.8)); plate.visible = t > tPlatte - 0.1; plate.scale.set(Math.max(k, .001), 1, 1); plate.position.x = (QX0 + QX1) / 2 - 0.68 * (1 - k); });
const KX = 0.22, KZ = 0.82, KY = QH + 0.022;
const kitG = grp(KX, KY, KZ); kitG.rotation.y = Math.PI; const kit = drumKit(kitG); kit.throne.position.z = -0.42;
drop(kit.bass, tBass - 0.1, 0.8, 0.5, 0.15); drop(kit.snare, tSnare - 0.1, 0.7, 0.45, 0.12);
kit.toms.forEach((m, i) => drop(m, tToms - 0.15 + i * 0.18, 0.6, 0.45, 0.15));
kit.cyms.forEach(({ g, c }, i) => { const t0 = tBecken - 0.3 + i * 0.18; pop(g, t0, 0.35); anim((t) => { c.rotation.z = jig(P(t, t0 + 0.2, 2.2), 3, 2.5) * 0.18; }); });
pop(kit.throne, tBass - 0.35, 0.35);

// ================= DECO =================
const rug = new THREE.Mesh(new RoundedBoxGeometry(1.9, 0.008, 0.8, 2, 0.003), M.rug); rug.receiveShadow = true; rug.position.set(0.2, 0.006, -0.06); scene.add(rug);
anim((t) => { const k = eOut(P(t, tTepp - 0.2, 0.7)); rug.visible = t > tTepp - 0.2; rug.scale.set(Math.max(k, .001), 1, 1); rug.position.x = 0.2 - 0.95 * (1 - k); });
const pend = grp(0.2, RH, 0.0);
{ const cord = box(0.006, 0.55, 0.006, M.black, 0, -0.275, 0, pend); const sh = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#efe6d6', roughness: .9, side: THREE.DoubleSide, emissive: '#ffd9a0', emissiveIntensity: 0.6 }));
  sh.position.y = -0.55 - 0.0; sh.scale.y = 0.8; sh.rotation.x = Math.PI; pend.add(sh); sh.position.y = -0.55 + 0.135; }
const pendLight = new THREE.PointLight('#ffcf94', 0, 3.5, 2); pendLight.position.set(0.2, RH - 0.75, 0.0); scene.add(pendLight);
anim((t) => { const k = P(t, tLampe - 0.15, 0.6); pend.visible = t > tLampe - 0.15; pend.position.y = RH + 0.7 * (1 - eBounce(k)); pend.rotation.z = jig(P(t, tLampe + 0.4, 2), 1.5, 2.5) * 0.12; pendLight.intensity = 1.0 * P(t, tLampe + 0.3, 0.4); ceilLamp.visible = t < tLampe - 0.15; });

// ================= assets: HDRI, plants, characters =================
const hdr = new RGBELoader();
const [envTex, skyTex] = await Promise.all([hdr.loadAsync('assets/lebombo_1k.hdr'), hdr.loadAsync('assets/potsdamer_platz_1k.hdr')]);
envTex.mapping = skyTex.mapping = THREE.EquirectangularReflectionMapping;
scene.environment = envTex; scene.environmentIntensity = 0.45; scene.background = skyTex; scene.backgroundIntensity = 1.6; scene.backgroundRotation.set(0, 1.0, 0);
const gltf = new GLTFLoader();
const plantSrc = (await gltf.loadAsync('assets/DiffuseTransmissionPlant.glb')).scene;
{ const rm = []; plantSrc.traverse(o => { if (o.isLight || o.isCamera) rm.push(o); if (o.isMesh) { const s = new THREE.Box3().setFromObject(o).getSize(V()); if (Math.max(s.x, s.y, s.z) > 1.5) rm.push(o); o.castShadow = o.receiveShadow = true; } });
  rm.forEach(o => o.parent && o.parent.remove(o)); }
const p1 = plantSrc.clone(); p1.position.set(1.08, 0.002, 0.3); p1.scale.setScalar(1.1); scene.add(p1); pop(p1, tPfl - 0.2, 0.45);
const p2 = plantSrc.clone(); p2.position.set(1.05, DECK + 0.001, -1.05); p2.scale.setScalar(0.7); scene.add(p2); pop(p2, tPfl + 0.05, 0.45);

const fbx = new FBXLoader();
const norm = (n) => n.replace(/mixamorig\d*/, 'mixamorig');
async function loadChar(file) { const ch = await fbx.loadAsync('chars/' + file + '.fbx'); ch.traverse(o => { if (o.isBone) o.name = norm(o.name); });
  for (let i = 0; i < 80; i++) { let miss = 0; ch.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if (m.map && !m.map.image) miss++; }); }); if (!miss) break; await new Promise(r => setTimeout(r, 250)); }
  ch.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
    const ms = [].concat(o.material).map(m => { if (m.map) m.map.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: m.map, normalMap: m.normalMap, alphaTest: m.transparent ? 0.4 : 0, roughness: 0.75, side: THREE.DoubleSide }); });
    o.material = ms.length === 1 ? ms[0] : ms; } });
  ch.scale.setScalar(0.01); scene.add(ch); return ch; }
async function loadClip(name) { const a = await fbx.loadAsync('chars/a_' + name + '.fbx'); const c = a.animations[0]; c.tracks.forEach(t => t.name = norm(t.name)); return c; }
const [ben, mia] = await Promise.all([loadChar('c4'), loadChar('c3')]);
const clipNames = ['NeutralIdle', 'HappyIdle', 'PlayingDrums', 'SittingTalking', 'BreathingIdle'];
const clips = {}; (await Promise.all(clipNames.map(loadClip))).forEach((c, i) => clips[clipNames[i]] = c);
function setupChar(ch, segs) { const mixer = new THREE.AnimationMixer(ch); const acts = {};
  for (const s of segs) if (!acts[s.clip]) acts[s.clip] = mixer.clipAction(clips[s.clip]);
  return (t) => { const s = segs.find(s => t >= s.t0 && t < s.t1); ch.visible = !!s; if (!s) return;
    for (const k in acts) acts[k].stop(); acts[s.clip].reset().play(); mixer.setTime((t - s.t0 + (s.off || 0)) % clips[s.clip].duration);
    ch.position.set(...s.pos); ch.rotation.y = s.ry; const sc = s.shrink ? 0.01 * Math.max(1 - eIn(P(t, s.shrink, 0.35)), 0.001) : 0.01; ch.scale.setScalar(sc); }; }
const benAt = setupChar(ben, [
  { t0: 0, t1: tQm + 0.6, clip: 'HappyIdle', pos: [0.45, 0.002, 0.25], ry: 0.25, shrink: tQm + 0.2 },
  { t0: tBensS - 0.45, t1: END + 1, clip: 'PlayingDrums', pos: [KX, KY, KZ + 0.42], ry: Math.PI },
]);
const miaAt = setupChar(mia, [
  { t0: 0, t1: tQm + 0.6, clip: 'NeutralIdle', pos: [-0.35, 0.002, 0.1], ry: 0.55, off: 1.0, shrink: tQm + 0.3 },
  { t0: tFolg - 0.5, t1: END + 1, clip: 'SittingTalking', pos: [-1.03, 0.002, 0.75], ry: -Math.PI / 2 },
]);

// ================= camera: every shot moves =================
const C = (t0, a, b, tg, fov, tg2) => ({ t0, a, b, tg, tg2: tg2 || tg, fov });
const shots = [
  C(0, [1.55, 1.6, 1.25], [1.0, 1.75, 0.9], [-0.5, 1.0, -0.6], 80, [-0.1, 0.9, -0.3]),               // fast push in
  C(tBen - 0.12, [1.25, 1.7, 1.15], [1.05, 1.66, 0.95], [0.45, 1.6, 0.25], 45),                       // Ben close
  C(tMia - 0.1, [0.35, 1.62, 1.1], [0.15, 1.58, 0.9], [-0.35, 1.5, 0.1], 45),                         // Mia close
  C(tQm - 0.45, [1.2, 2.42, 1.25], [-0.2, 2.42, 1.3], [0.1, 0.0, -0.2], 88, [0.0, 0.0, -0.1]),         // crane up + orbit over the floor dims
  C(tB - 0.15, [-1.2, 2.2, 1.2], [-0.6, 2.05, 1.25], [0.2, 0.4, -0.6], 84),                            // beds drop
  C(tSch - 0.1, [1.5, 1.4, -0.4], [1.45, 1.6, 0.2], [-1.1, 0.8, 1.0], 80),                             // wardrobe
  C(tDr - 0.05, [-0.6, 1.3, -0.3], [-0.3, 1.5, -0.1], [1.0, 0.6, 0.8], 72),                            // drums
  C(tZT - 0.25, [1.3, 1.5, 1.2], [1.1, 1.35, 1.0], [-0.1, 0.5, -0.3], 72),                             // desk fails
  C(tAll - 0.35, [1.55, 1.8, 1.25], [1.3, 2.3, 1.1], [-0.4, 1.4, -0.5], 86),                           // all out
  C(tVerw - 0.3, [1.5, 2.3, 1.25], [0.9, 2.2, 1.2], [-0.6, 0.6, -0.7], 86, [-0.9, 0.7, -0.4]),           // posts rise everywhere
  C(tVier - 0.2, [0.9, 1.2, 0.9], [0.3, 1.25, 0.95], [-0.9, 1.4, -0.3], 74),                           // beams fly
  C(tDirekt - 0.45, [-1.42, 1.45, 0.3], [-1.5, 1.4, 0.22], [-1.8, 1.34, 0.0], 42),                // screw into wall close-up
  C(tGeschr - 0.05, [-0.2, 1.55, 0.3], [-0.35, 1.5, 0.1], [-1.8, 1.3, -0.3], 70),
  C(tLinke - 0.3, [-0.3, 1.9, 1.25], [-0.5, 1.85, -0.2], [-1.6, 1.3, 0.3], 76, [-1.6, 1.3, -0.9]),     // pan along left wall
  C(tQuer - 0.3, [-1.2, 1.9, 0.6], [1.1, 1.9, 0.5], [-0.8, 1.3, -1.3], 76, [1.3, 1.3, -1.3]),          // pan along back wall
  C(tOben - 0.2, [1.3, 2.4, 1.2], [1.0, 2.42, 0.9], [-0.7, 1.4, -0.6], 84),                            // deck panels
  C(tBirke + 0.6, [-0.4, 2.0, 0.9], [-0.55, 1.95, 0.75], [-1.3, 1.3, 0.3], 70),
  C(tEtage - 0.4, [1.5, 1.7, 1.25], [1.3, 1.85, 1.2], [-0.6, 1.2, -0.6], 86),                          // second floor + 400 kg
  C(tLinks - 0.2, [-0.25, 2.42, 1.15], [-0.4, 2.42, 0.95], [-1.3, 1.5, 0.3], 78),                      // Mia bed
  C(tHinten - 0.2, [0.9, 2.4, 0.2], [0.75, 2.42, 0.0], [-0.6, 1.5, -1.0], 78),                         // Ben bed
  C(tDazw - 0.25, [-0.3, 2.3, 0.6], [-0.45, 2.25, 0.45], [-1.3, 1.9, -0.43], 64),                      // partition with window
  C(tTreppe - 0.45, [0.2, 1.5, 1.2], [0.4, 1.6, 1.15], [1.55, 0.6, 0.0], 78),                          // stairs
  C(tSchuhe - 0.4, [0.78, 0.78, 1.18], [0.82, 0.74, 1.12], [1.2, 0.1, 0.875], 56),
  C(tSocken - 0.2, [0.78, 0.98, 0.95], [0.82, 0.95, 0.9], [1.2, 0.31, 0.625], 56),
  C(tUnter - 0.2, [0.78, 1.18, 0.7], [0.82, 1.15, 0.65], [1.2, 0.51, 0.375], 56),
  C(tShirts - 0.2, [0.78, 1.38, 0.45], [0.82, 1.35, 0.4], [1.2, 0.72, 0.125], 56),
  C(tSeite - 0.3, [0.4, 1.3, 0.55], [0.45, 1.25, 0.5], [1.05, 0.6, -0.3], 66),
  C(tUnterE - 0.3, [1.1, 1.0, 0.9], [0.9, 0.95, 0.8], [-0.5, 0.7, -1.0], 82),                         // storage everywhere
  C(tHinten2 - 0.2, [0.0, 1.0, 0.3], [-0.2, 0.98, 0.25], [-0.9, 0.7, -1.2], 76),                       // wardrobes
  C(tStange - 0.3, [-0.3, 0.95, -0.1], [-0.25, 0.92, -0.2], [-0.2, 0.9, -1.3], 66),
  C(tSoft - 0.3, [0.2, 0.95, 0.4], [0.1, 0.9, 0.35], [-0.8, 0.7, -1.0], 76),
  C(tZockt - 0.25, [-0.3, 1.1, 0.4], [-0.45, 1.05, 0.55], [-1.6, 0.8, 0.9], 72),                       // gaming desk
  C(tMon - 0.3, [-0.85, 1.05, 0.45], [-0.9, 1.0, 0.5], [-1.7, 0.95, 0.8], 58),
  C(tReg - 0.3, [-0.7, 1.3, 0.2], [-0.75, 1.25, 0.25], [-1.75, 1.1, 0.8], 66),
  C(tDaneben - 0.3, [0.5, 1.2, 0.3], [0.6, 1.15, 0.2], [0.75, 0.75, -1.3], 70),                        // Ben desk
  C(tSpielt - 0.3, [-0.6, 1.6, -0.3], [-0.4, 1.7, -0.35], [0.3, 0.2, 0.9], 78),                        // podium
  C(tSchubl - 0.3, [0.2, 0.7, -0.35], [0.3, 0.72, -0.3], [0.2, 0.15, 0.6], 66),
  C(tPlatte - 0.3, [-0.7, 1.4, -0.2], [-0.6, 1.5, -0.25], [0.3, 0.3, 0.9], 72),
  C(tBass - 0.4, [0.2, 1.35, -0.35], [0.25, 1.3, -0.25], [0.22, 0.75, 0.85], 66),
  C(tBensS - 0.4, [-0.3, 1.45, -0.2], [-0.2, 1.4, -0.15], [0.22, 0.95, 1.0], 68),
  C(tSchluss - 0.25, [1.45, 2.2, -0.3], [1.4, 2.2, 0.2], [-0.4, 0.6, 0.4], 84),
  C(tFolg - 0.3, [1.55, 2.3, 1.25], [1.25, 2.1, 1.25], [-0.6, 0.9, -0.6], 88, [-0.4, 0.8, -0.4]),
];
function setCam(t) { let i = 0; while (i + 1 < shots.length && t >= shots[i + 1].t0) i++;
  const s = shots[i], t1 = i + 1 < shots.length ? shots[i + 1].t0 : END; const k = eInOut(clamp((t - s.t0) / (t1 - s.t0)));
  camera.position.set(lerp(s.a[0], s.b[0], k), lerp(s.a[1], s.b[1], k), lerp(s.a[2], s.b[2], k)); camera.fov = s.fov; camera.updateProjectionMatrix();
  camera.lookAt(lerp(s.tg[0], s.tg2[0], k), lerp(s.tg[1], s.tg2[1], k), lerp(s.tg[2], s.tg2[2], k)); }

// ================= overlay =================
const $ = (id) => document.getElementById(id);
const ticks = [[S('hin'), 'c0'], [tBBett, 'c1'], [tSoft + 0.8, 'c2'], [tLED, 'c3'], [tHA, 'c4'], [tBensS, 'c5']];
const labels = [[tMilli - 1.0, tMilli + 0.5, '40 × 40 mm'], [tKilo, tKilo + 1.2, '400 kg'], [tFenster, tFenster + 1.2, 'Fenster'], [tPlatte + 0.3, tPlatte + 1.6, 'Gummigranulat']];
function overlay(t) {
  ticks.forEach(([t0, id]) => $(id).style.transform = `scale(${eBack(P(t, t0, 0.3), 2.2)})`);
  const lo = P(t, tVerw, 0.4); $('list').style.opacity = lo; $('list').style.transform = `scale(${0.9 + 0.1 * lo})`;
  $('x').style.transform = `scale(${eBack(P(t, tX, 0.3), 2.5) * (1 - P(t, tAll - 0.4, 0.2))})`;
  const L = labels.find(([a, b]) => t >= a && t < b); const el = $('label');
  if (L) { el.textContent = L[2]; el.style.opacity = P(t, L[0], 0.2) * (1 - P(t, L[1] - 0.2, 0.2)); el.style.transform = `scale(${0.8 + 0.2 * eBack(P(t, L[0], 0.3))})`; } else el.style.opacity = 0;
  let cw = null; for (let i = 0; i < WORDS.length; i++) { const nx = i + 1 < WORDS.length ? WORDS[i + 1].start : WORDS[i].end + 0.3; if (t >= WORDS[i].start - 0.04 && t < Math.max(nx - 0.04, WORDS[i].end)) { cw = WORDS[i]; break; } }
  $('sub').textContent = cw ? cw.text.replace(/[.,:]/g, '') : '';
}

// ================= post =================
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const ao = new GTAOPass(scene, camera, W, H); ao.updateGtaoMaterial({ radius: 0.3, distanceExponent: 1.4, thickness: 1, scale: 1.2, samples: 12 });
ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 }); composer.addPass(ao);
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.22, 0.6, 0.97));
composer.addPass(new OutputPass());
const fin = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uT*7.13) * 43758.5453); }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; vec2 d = vUv-.5; d.x*=0.6;
      c *= mix(1.0, 0.8, smoothstep(0.2, 0.62, length(d))); c = mix(c, c*vec3(1.03,1.0,0.96), 0.6);
      c += (h(vUv*1000.)-.5)*0.022; gl_FragColor = vec4(c,1.); }` });
composer.addPass(fin);

window.DURATION = END;
window.renderAt = (t) => { setCam(t); anims.forEach(f => f(t)); benAt(t); miaAt(t); overlay(t); fin.uniforms.uT.value = t; composer.render(); return true; };
await document.fonts.ready;
await Promise.all(texLoads);
window.renderAt(0);
window.READY = true;
