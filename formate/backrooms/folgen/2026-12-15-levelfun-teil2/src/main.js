// Backrooms Roulette – Level Fun =) (Partygoers)
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { materials, buildWorld, cc, CELL, NI, NJ, FH } from './world.js';
import { makeSprite, drawDu, drawPG } from './chars.js';
import { buildRoulette } from './roulette.js';
import { TL, SHOTS, DUR } from './timeline.js';
import { drawOverlay, preloadFonts } from './overlay.js';

const P = new URLSearchParams(location.search);
const W = +P.get('w') || 540, H = +P.get('h') || 960, FPS = 30;
await preloadFonts();

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const out = document.createElement('canvas'); out.width = W; out.height = H; const octx = out.getContext('2d'); document.body.prepend(out); out.style.display = 'none';
const bl = document.createElement('canvas'); bl.width = W / 4; bl.height = H / 4; const bctx = bl.getContext('2d');
function bloom(k) { bctx.filter = 'brightness(0.5) contrast(7)'; bctx.drawImage(out, 0, 0, bl.width, bl.height); bctx.filter = 'none';
  octx.save(); octx.globalCompositeOperation = 'screen'; octx.globalAlpha = k; octx.filter = `blur(${W / 90}px)`; octx.drawImage(bl, 0, 0, W, H); octx.restore(); }

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.background = new THREE.Color(0x1a1408); scene.fog = new THREE.FogExp2(0x1a1408, 0.05);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.07, 200);

const M = materials();
const U = buildWorld(scene, M); window.U = U;

// ---------- Licht: feste Anzahl, pro Bereich umgestellt ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0x9f8f6a, 1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d6, 0); sun.position.set(40, 26, 14); sun.target.position.set(10, 0, 11); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 5, far: 90 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
const pts = Array.from({ length: 7 }, () => { const l = new THREE.PointLight(0xffffff, 0, 12, 1.6); scene.add(l); return l; });
const spot = new THREE.SpotLight(0xffe8c0, 0, 9, 0.5, 0.6, 1.3); scene.add(spot, spot.target);
const WARM = 0xffd98a;
let FLICK = 1, AREA = null;
// dunkle Zellen (Licht aus): Set von 'i,j'
let DARK = new Set(), DIM = {};
function setArea(a, k = 1, focus = null, opt = {}) {
  AREA = a; const nr = a === 'normal';
  U.nrGroup.visible = nr || opt.both; U.funGroup.visible = !nr || opt.both;
  if (nr) {
    const P = [[5, 5.6, 6, 0xfff3e0, 10], [14, 5.6, 6, 0xfff3e0, 10], [5, 5.6, 16, 0xfff3e0, 10], [14, 5.6, 16, 0xfff3e0, 10], [9.5, 2.2, 6.5, 0xffc070, 1.2], [6, 2.4, 20.5, 0xfff3e0, 4], [0, 0, 0, 0, 0]];
    pts.forEach((l, i) => { const p = P[i]; l.position.set(p[0], p[1], p[2]); l.color.setHex(p[3]); l.intensity = p[4]; l.distance = 16; });
    sun.intensity = 5.5; sun.castShadow = true; spot.intensity = 0;
    hemi.intensity = 0.65; hemi.color.setHex(0xeef6ff); hemi.groundColor.setHex(0xd8c8a8);
    scene.fog.color.setHex(0xf0f2f4); scene.fog.density = 0.003; scene.background.copy(scene.fog.color);
    scene.environmentIntensity = 0.35; renderer.toneMappingExposure = 0.9;
  } else {
    sun.intensity = 0; sun.castShadow = false;
    const f = focus || { x: -35, z: 4 };
    // Lichter in die nächsten Zellen um den Fokus
    const cells = []; for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) { const c = cc(i, j); cells.push({ i, j, c, d: Math.hypot(c.x - f.x, c.z - f.z) }); }
    cells.sort((a, b) => a.d - b.d);
    pts.forEach((l, n) => { const q = cells[n]; const key = q.i + ',' + q.j; const dark = DARK.has(key); const dim = DIM[key] ?? 1;
      l.position.set(q.c.x, FH - 0.5, q.c.z); l.color.setHex(WARM); l.distance = 11; l.intensity = dark || opt.allDark ? 0 : 9 * k * FLICK * dim * (opt.dimAll ?? 1); });
    for (const key in U.panelMats) { const d = DARK.has(key) || opt.allDark ? 0.03 : (DIM[key] ?? 1) * (opt.dimAll ? Math.max(0.12, opt.dimAll) : 1); U.panelMats[key].color.setRGB(1.35 * d * FLICK, 1.25 * d * FLICK, 0.95 * d * FLICK); }
    hemi.intensity = (opt.allDark || opt.dimAll ? 0.05 : 0.1) * k; hemi.color.setHex(0xffe6a8); hemi.groundColor.setHex(0x3a1010);
    scene.fog.color.setHex(0x1e1608); scene.fog.density = opt.fog ?? 0.06; scene.background.copy(scene.fog.color);
    scene.environmentIntensity = 0.12; renderer.toneMappingExposure = 1.05;
    if (opt.spot) { spot.position.set(...opt.spot.pos); spot.target.position.set(...opt.spot.tgt); spot.target.updateMatrixWorld(); spot.intensity = opt.spot.k; } else spot.intensity = 0;
  }
}

// ---------- Figuren ----------
const du = makeSprite(drawDu, 1.2, 2.4, 1000, 512); scene.add(du.root);
const DU_STYLE = { skin: '#fbf8f2', hair: '#4a2f1e', shirt: '#f2c12e', shirtD: '#d9a51c', shorts: '#27396b', towel: false, cap: null, ring: null, bare: false, longHair: false };
const PG = Array.from({ length: 6 }, () => { const s = makeSprite(drawPG, 1.25, 2.5, 1004, 1024); scene.add(s.root); s.shadow.visible = false; return s; });
// Kinder auf dem Geburtstag
const K = (o) => ({ skin: '#fbf8f2', hair: '#3a2a1e', shirt: '#e8584a', shirtD: '#c8443a', shorts: '#222833', towel: false, cap: null, ring: null, bare: false, longHair: false, ...o });
const KIDS = [
  { st: K({ shirt: '#3a8fe0', shirtD: '#2a72c0', hair: '#c98a3a' }), x: 8.0, z: 5.55, head: 0 },
  { st: K({ shirt: '#e870b8', shirtD: '#c8559a', longHair: true, hair: '#6a3a1e' }), x: 9.2, z: 5.5, head: 0 },
  { st: K({ shirt: '#43b85a', shirtD: '#33964a' }), x: 10.6, z: 5.55, head: 0 },
  { st: K({ shirt: '#ff9a2e', shirtD: '#e07a18', hair: '#e0b050' }), x: 8.6, z: 7.5, head: Math.PI },
  { st: K({ shirt: '#b05ae0', shirtD: '#9040c0', longHair: true, hair: '#1c1c1c' }), x: 10.2, z: 7.55, head: Math.PI },
  { st: K({ shirt: '#e0414b', shirtD: '#c02e38' }), walk: [[4, 16.2], [8, 16.2]], y: 0.22, speed: 0.8, head: Math.PI / 2 },   // im Bällebad
  { st: K({ shirt: '#3fb0ff', shirtD: '#2a90d8', hair: '#5a3a26' }), x: 15.2, z: 15.5, y: 2.28, head: -Math.PI / 2 },          // auf dem Gerüst
  { st: K({ shirt: '#f2f2f2', shirtD: '#d0d0d0', hair: '#2a1a10' }), walk: [[13, 3], [13, 10]], speed: 1.2, head: 0 },
  { st: K({ shirt: '#5ad0c0', shirtD: '#3ab0a0', longHair: true, hair: '#d08a3a' }), x: 6.5, z: 16.5, y: 0.22, head: -0.6 },
].map(n => { const sp = makeSprite(drawDu, 1.2 * 0.72, 2.4 * 0.72, 1000, 512, 1); U.nrGroup.add(sp.root); return { ...n, sp }; });
function kidState(n, t, sing) {
  if (n.walk) { const [a, b] = n.walk, L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = (t * n.speed) % (2 * L), fwd = d < L, k = fwd ? d / L : 2 - d / L; const hd = Math.atan2(b[0] - a[0], b[1] - a[1]); return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, y: n.y || 0, head: fwd ? hd : hd + Math.PI, s: { walk: 0.8, phase: t * n.speed * 4.8, style: n.st, expr: 'neutral' } }; }
  return { x: n.x, z: n.z, y: n.y || 0, head: n.head, s: { style: n.st, arms: sing ? 'up' : null, blink: (t * 0.37 + n.x) % 3 < 0.08, expr: 'neutral' } };
}

const roul = await buildRoulette(renderer, scene, camera, U, setArea);

// ---------- Billboard-Ausrichtung ----------
const _v = new THREE.Vector3(), _r = new THREE.Vector3();
function placeSprite(sp, st, cam) {
  sp.root.position.set(st.x, st.y || 0, st.z); sp.root.visible = st.vis !== false;
  sp.plane.rotation.y = Math.atan2(cam.position.x - st.x, cam.position.z - st.z);
  const hx = Math.sin(st.head || 0), hz = Math.cos(st.head || 0); _v.set(cam.position.x - st.x, 0, cam.position.z - st.z).normalize();
  const d = hx * _v.x + hz * _v.z; _r.setFromMatrixColumn(cam.matrixWorld, 0);
  const s = { ...st.s }; if (!s.view) { s.view = d > 0.45 ? 'front' : d < -0.45 ? 'back' : 'side'; s.dir = (hx * _r.x + hz * _r.z) >= 0 ? 1 : -1; }
  sp.shadow.visible = st.shadow !== false && sp.root.visible;
  return s;
}

function renderAt(t) {
  const st = TL(t);
  const s = SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
  const k = Math.min(1, Math.max(0, (t - s[0]) / (s[1] - s[0])));
  const c = s[3](k, t, st); if (window.DBG) Object.assign(c, window.DBG);
  let img;
  FLICK = st.flick ?? 1; DARK = new Set(st.dark || []); DIM = st.dim || {};
  if (c.roulette) { img = roul.render(c, t); }
  else {
    const area = c.area || st.area;
    setArea(area, c.light ?? 1, c.focus || { x: st.du.x, z: st.du.z }, { spot: c.spot || st.spot, fog: c.fog, both: c.both, allDark: st.allDark, dimAll: st.dimAll });
    camera.position.set(...c.pos); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0); camera.lookAt(...c.tgt);
    const sh = (c.shake || 0); if (sh) { camera.position.x += Math.sin(t * 53) * sh * 0.6; camera.position.y += Math.sin(t * 61 + 1) * sh * 0.6; camera.rotateZ(Math.sin(t * 37) * sh * 0.3); }
    camera.updateMatrixWorld();
    du.update({ ...placeSprite(du, { ...st.du, s: { style: DU_STYLE, ...st.du.s } }, camera), t }); du.mat.color.setScalar(st.du.light ?? 1); if (c.hideDu) { du.root.visible = false; }
    PG.forEach((p, i) => { const q = (st.pg || [])[i]; if (!q || c.hidePG || (c.hidePGx && c.hidePGx.includes(i))) { p.root.visible = false; return; } const ss = placeSprite(p, { ...q, shadow: false }, camera); p.update({ ...ss, view: 'front', t, seed: i * 1.7 }); p.mat.color.setScalar(q.light ?? 0.25); });
    if (area === 'normal') for (const n of KIDS) { const ns = kidState(n, t, st.sing); const ss = placeSprite(n.sp, ns, camera); n.sp.update({ ...ss, t }); }
    // Türen
    U.nDoor.rotation.y = Math.PI + (st.nDoor || 0) * 1.6; U.nDoorDark.visible = (st.nDoor || 0) > 0.02;
    const fd = st.fDoor ?? 0; U.fDoor.visible = U.fDoorFrame.visible = !st.doorGone; U.fDoor.rotation.y = -fd * 1.6; U.fDoorLight.visible = !st.doorGone && fd > 0.02;
    U.flames.forEach((f, i) => { f.scale.set(1, 1.6 + Math.sin(t * 23 + i * 2) * 0.25, 1); });
    U.bigFlames.forEach((f, i) => { f.scale.set(1, 1.6 + Math.sin(t * 19 + i * 2) * 0.25, 1); });
    // platzender Ballon + Konfetti
    const pu = st.pop ?? -1; U.popBal.visible = pu < 0; U.confetti.forEach(q => { q.m.visible = pu >= 0 && pu < 1.6; if (!q.m.visible) return; const tt = pu; q.m.position.set(U.POP.x + q.v[0] * tt * 0.6, U.POP.y + q.v[1] * tt * 0.6 - 1.4 * tt * tt, U.POP.z + q.v[2] * tt * 0.6); q.m.rotation.set(q.rs * tt, q.rs * tt * 0.7, 0); });
    (U.confSets || []).forEach((L, n) => { const q = (st.pops || [])[n]; L.forEach(c2 => { c2.m.visible = !!q && q.u >= 0 && q.u < 1.6; if (!c2.m.visible) return; const tt = q.u; c2.m.position.set(q.x + c2.v[0] * tt * 0.6, q.y + c2.v[1] * tt * 0.6 - 1.4 * tt * tt, q.z + c2.v[2] * tt * 0.6); c2.m.rotation.set(c2.rs * tt, c2.rs * tt * 0.7, 0); }); });
    if (U.greyDoor) U.greyDoor.rotation.y = st.greyOpen || 0;
    U.wiggle.rotation.z = st.wiggle ? Math.sin(t * 30) * 0.06 * st.wiggle : 0; U.wiggleLid.position.y = U.WIGGLE.s * 0.87 + (st.wiggle ? Math.abs(Math.sin(t * 15)) * 0.05 * st.wiggle : 0);
    if (st.note) { U.pitNote.visible = true; U.pitNote.position.set(...st.note.p); U.pitNote.rotation.set(...st.note.r); } else U.pitNote.visible = false;
    renderer.render(scene, camera);
    img = renderer.domElement;
  }
  const area = c.roulette ? 'roulette' : (c.area || st.area);
  octx.filter = c.roulette ? 'none' : area === 'normal' ? 'contrast(1.04) saturate(1.15)' : 'contrast(1.12) saturate(1.08)';
  octx.drawImage(img, 0, 0, W, H); octx.filter = 'none';
  bloom(c.roulette ? 0.45 : area === 'normal' ? 0.28 : 0.5);
  drawOverlay(octx, W, H, t, { ...st, area }, c);
}

window.renderFrame = (n) => { renderAt(n / FPS); return P.get('hq') ? null : out.toDataURL('image/jpeg', +(P.get('q') || 0.92)); };
window.DUR = DUR; window.FPS = FPS;
window.READY = true; window.ready = true;
