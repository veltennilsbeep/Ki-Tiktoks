// Backrooms Roulette – Level 37 Poolrooms (ohne Voice-over, mit SFX)
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { materials, buildWorld } from './world.js';
import { makeSprite, drawDu, drawBM, drawPeek, drawSwimmer } from './chars.js';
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
scene.background = new THREE.Color(0x0a2327); scene.fog = new THREE.FogExp2(0x0a2327, 0.025);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.07, 200);

const M = materials();
const U = buildWorld(scene, M);

// ---------- Licht: feste Anzahl, pro Bereich umgestellt (keine Shader-Neukompilierung) ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0x9fd8d2, 1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d6, 0); sun.position.set(-30, 30, 4); sun.target.position.set(12, 0, 10); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 18, bottom: -18, near: 5, far: 90 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
const pts = Array.from({ length: 6 }, () => { const l = new THREE.PointLight(0xffffff, 0, 22, 1.6); scene.add(l); return l; });
const spots = Array.from({ length: 4 }, () => { const l = new THREE.SpotLight(0xeafcff, 0, 18, 0.55, 0.75, 1.4); scene.add(l, l.target); return l; });
const CY = 0x37e6e0;
const RIGS = {
  hall: { pts: [[-18, -0.45, 30.5, CY, 26], [-27.5, -1.6, 46, CY, 30], [-10, -1.6, 46, CY, 30], [-66, -0.45, 30.5, CY, 26], [-58, -1.6, 46, CY, 30], [2.2, 2.6, 25.5, 0xcfeee8, 7]], spots: [[-8, 35.5, 170], [-24, 35.5, 170], [-32, 37, 210], [-56, 35.5, 170]] },
  room2: { pts: [[-23, -1.5, 68, CY, 30], [-17, -1.5, 77, CY, 30], [-23, -1.5, 86, CY, 30], [-17, -1.5, 95, CY, 30], [-23, -1.5, 101, CY, 26], [-20, 2.6, 107, 0x3dff7a, 6]], spots: [[-20, 72, 230], [-20, 96, 230], [-20, 105.6, 200], [-20, 84, 60]] },
  hall3: { pts: [[-26, -1.6, 116, CY, 16], [-14, -1.6, 124, CY, 16], [-26, -1.6, 133, CY, 16], [-14, -1.6, 141, CY, 16], [-20, 2.9, 150.2, 0xd8f4f0, 10], [-20, 2.4, 109.3, 0x9fe8e0, 6]], spots: [[-20, 112, 160], [-20, 133.5, 170], [-20, 150.5, 210], [-20, 125, 120]] },
  normal: { pts: [[13, 5.2, 4, 0xfff3e0, 12], [13, 5.2, 16, 0xfff3e0, 12], [6, 2.5, 20.5, 0xfff3e0, 4], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], spots: [] },
};
RIGS.corr = { pts: [RIGS.hall.pts[0], [-2, 2.6, 25.6, CY, 6], [6.5, 2.6, 25.0, 0xffe2bc, 9], [10.3, 2.6, 25.2, 0xffe2bc, 9], [7.0, 2.6, 29.2, 0xffe2bc, 8], [11.2, 2.6, 29.6, 0xffe2bc, 7]], spots: [] };
let FLICK = 1, POOLK = 1, AREA = null;
function setArea(a, k = 1) {
  const R = RIGS[a]; AREA = a;
  pts.forEach((l, i) => { const p = R.pts[i]; if (!p || !p[4]) { l.intensity = 0; return; } l.position.set(p[0], p[1], p[2]); l.color.setHex(p[3]); l.intensity = p[4] * (p[3] === CY ? POOLK : FLICK) * (a === 'normal' ? 1 : k); l.distance = a === 'normal' ? 30 : 22; });
  spots.forEach((l, i) => { const p = R.spots[i]; if (!p) { l.intensity = 0; return; } l.position.set(p[0], 6.85, p[1]); l.target.position.set(p[0], 0, p[1]); l.target.updateMatrixWorld(); l.intensity = p[2] * k * FLICK; });
  const nr = a === 'normal', dark = !nr;
  sun.intensity = nr ? 7.5 : 0; sun.castShadow = !window.NOSH; if (window.SUNI) sun.intensity = window.SUNI;
  const co = a === 'corr'; hemi.intensity = nr ? 0.42 : co ? 0.3 : 0.16 * k; hemi.color.setHex(nr ? 0xdff0ff : 0x8fb8c0); hemi.groundColor.setHex(nr ? 0xc8b89a : 0x0f4a4c);
  scene.fog.color.setHex(nr ? 0xe8eef0 : 0x0a2327); scene.fog.density = nr ? 0.004 : 0.025; scene.background.copy(scene.fog.color);
  scene.environmentIntensity = nr ? 0.3 : 0.1; renderer.toneMappingExposure = nr ? 0.85 : co ? 0.9 : 1.0;
  U.umkLight.intensity = co ? 6 : 0; U.doorLeak.intensity = co ? 5 : 0;
  U.exitLight.intensity = a === 'room2' ? 4 : 0; U.stairLight.intensity = 0;
  U.nrGroup.visible = nr || a === 'corr';
  U.beamMat.uniforms.k.value = nr ? (window.BK || 0.4) : 0;
}

// Reflexions-Cubemaps
{
  const cube = (pos, area, mats, size = 256) => { setArea(area); const rt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType }); const cc = new THREE.CubeCamera(0.1, 120, rt); cc.position.set(...pos); scene.add(cc); cc.update(renderer, scene); const env = pmrem.fromCubemap(rt.texture).texture; mats.forEach(m => m.envMap = env); };
  cube([-16, 1.2, 36], 'hall', [U.w1, U.w2, M.white, M.floor, M.pool, M.deep, M.chrome]);
  cube([-20, 1.2, 85], 'room2', [U.w3]);
  cube([13, 1.4, 10], 'normal', [M.nFloor, M.nWall, M.nPool, U.nWater], 128);
}

// ---------- Figuren ----------
const du = makeSprite(drawDu, 1.2, 2.4, 1000, 512); scene.add(du.root);
const bm = makeSprite(drawBM, 1.7, 3.4, 1004, 1024); scene.add(bm.root);
const clipY = new THREE.Plane(new THREE.Vector3(0, 1, 0), 100); bm.mat.clippingPlanes = [clipY];
const peek = makeSprite(drawPeek, 1.7, 3.4, 1004, 1024); scene.add(peek.root); peek.shadow.visible = false;
peek.mat.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.115)];
// Bademeister unter Wasser (Teil 2): dunkle Gestalt, nur unterhalb der Wasseroberfläche, nach dem Wasser gezeichnet
const uwBM = makeSprite(drawBM, 1.7 * 0.85, 3.4 * 0.85, 1004, 1024); scene.add(uwBM.root); uwBM.shadow.visible = false;
uwBM.mat.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, -1, 0), -0.13)]; uwBM.mat.transparent = true; uwBM.mat.depthWrite = false; uwBM.plane.renderOrder = 6; uwBM.mat.fog = false;
// Badegäste (nur im normalen Hallenbad)
const S = (o) => ({ skin: '#fbf8f2', hair: '#3a2a1e', shirt: '#e8584a', shirtD: '#c8443a', shorts: '#222833', towel: false, cap: null, ring: null, bare: false, longHair: false, ...o });
const NPCS = [
  { kind: 'p', st: S({ shirt: '#d93a3a', shirtD: '#b82e2e', shorts: '#1f2430', hair: '#1c1c1c' }), x: 8.3, z: 8.4, head: Math.PI / 2 + 0.3, s: { expr: 'neutral' } },
  { kind: 'p', st: S({ shirt: '#6cc0e8', shirtD: '#4ea6d0', shorts: '#3b3f52', hair: '#c98a3a', longHair: true, towel: true }), x: 21.3, z: 6.5, head: -Math.PI / 2, s: { sit: true, expr: 'neutral' } },
  { kind: 'p', st: S({ bare: true, shorts: '#e85aa0', hair: '#e0b050', ring: '#ffb020' }), x: 11.2, z: 20.3, head: Math.PI / 2, s: { expr: 'neutral' }, small: 0.7 },
  { kind: 'p', st: S({ bare: true, shorts: '#2a62c8', hair: '#5a3a26', towel: true }), walkPath: [[20.6, 19.5], [20.6, 1.0]], speed: 1.0, head: Math.PI },
  { kind: 'sw', st: S({ cap: '#e33b3b' }), lane: 10.85, z0: 2, z1: 18, speed: 1.1, off: 0 },
  { kind: 'sw', st: S({ cap: '#2a62c8' }), lane: 15.85, z0: 2, z1: 18, speed: 0.9, off: 7 },
  { kind: 'sw', st: S({ cap: '#f2c12e' }), lane: 18.35, z0: 2, z1: 18, speed: 1.3, off: 3 },
].map(n => { const sp = n.kind === 'sw' ? makeSprite(drawSwimmer, 0.6 * 1.0, 1.2, 1000, 512, 1) : makeSprite(drawDu, 1.2 * (n.small || 1), 2.4 * (n.small || 1), 1000, 512, 1); if (n.kind === 'sw') { sp.mat.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.06)]; sp.shadow.visible = false; } U.nrGroup.add(sp.root); return { ...n, sp }; });
function npcState(n, t) {
  if (n.kind === 'sw') { const L = n.z1 - n.z0, d = (t * n.speed + n.off) % (2 * L), fwd = d < L; const z = fwd ? n.z0 + d : n.z1 - (d - L); return { x: n.lane, z, y: -0.14, head: fwd ? 0 : Math.PI, s: { view: 'front', phase: t * 5 + n.off, style: n.st }, shadow: false }; }
  if (n.walkPath) { const [a, b] = n.walkPath, L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = (t * n.speed) % (2 * L), fwd = d < L, k = fwd ? d / L : 2 - d / L; return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, head: fwd ? Math.PI : 0, s: { walk: 0.8, phase: t * n.speed * 4.8, style: n.st, expr: 'neutral' } }; }
  return { x: n.x, z: n.z, head: n.head, s: { ...n.s, style: n.st, blink: (t * 0.37 + n.x) % 3 < 0.08 } };
}

const roul = await buildRoulette(renderer, scene, camera, U, setArea);

// ---------- Billboard-Ausrichtung + Ansicht ----------
const _v = new THREE.Vector3(), _r = new THREE.Vector3();
function placeSprite(sp, st, cam) {
  sp.root.position.set(st.x, st.y || 0, st.z); sp.root.visible = st.vis !== false;
  sp.plane.rotation.y = Math.atan2(cam.position.x - st.x, cam.position.z - st.z);
  const hx = Math.sin(st.head || 0), hz = Math.cos(st.head || 0); _v.set(cam.position.x - st.x, 0, cam.position.z - st.z).normalize();
  const d = hx * _v.x + hz * _v.z; _r.setFromMatrixColumn(cam.matrixWorld, 0);
  const s = { ...st.s }; if (!s.view) { s.view = d > 0.45 ? 'front' : d < -0.45 ? 'back' : 'side'; s.dir = (hx * _r.x + hz * _r.z) >= 0 ? 1 : -1; }
  sp.shadow.visible = (st.y || 0) > -0.05 && st.shadow !== false && sp.root.visible;
  return s;
}

function renderAt(t) {
  const st = TL(t);
  const s = SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];
  const k = Math.min(1, Math.max(0, (t - s[0]) / (s[1] - s[0])));
  const c = s[3](k, t, st); if (window.DBG) Object.assign(c, window.DBG);
  let img;
  FLICK = st.flick ?? 1; POOLK = 1;
  if (c.roulette) { img = roul.render(c, t); }
  else {
    setArea(c.area || st.area, c.light ?? 1);
    camera.position.set(...c.pos); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0); camera.lookAt(...c.tgt);
    const sh = (c.shake || 0); if (sh) { camera.position.x += Math.sin(t * 53) * sh * 0.6; camera.position.y += Math.sin(t * 61 + 1) * sh * 0.6; camera.rotateZ(Math.sin(t * 37) * sh * 0.3); }
    camera.updateMatrixWorld();
    du.update({ ...placeSprite(du, st.du, camera), t }); bm.update({ ...placeSprite(bm, st.bm, camera), t }); bm.mat.color.setScalar(st.bm.dark || 1);
    const pk = st.peek || { vis: false, x: 0, z: 0 }; placeSprite(peek, { ...pk, y: -1.5 + 0.0, head: 0, s: {} }, camera); peek.root.visible = !!pk.vis && !c.hidePeek; peek.shadow.visible = false; if (pk.vis) peek.update({ ...pk.s, view: 'front', t }); peek.mat.color.setScalar(0.62);
    clipY.constant = st.bm.clip ?? 100;
    if (AREA === 'normal' || AREA === 'corr') for (const n of NPCS) { const ns = npcState(n, t); const ss = placeSprite(n.sp, ns, camera); if (AREA === 'normal') n.sp.update({ ...ss, t }); }
    if (AREA === 'hall' && !st.doorGone && t < 30) U.umkLight.intensity = 6; U.blocker.visible = !!st.doorGone; U.newDoor.visible = U.doorFrame.visible = !st.doorGone; U.newDoor.rotation.y = -(st.newDoor ?? 0.95);
    U.doorPivot.rotation.y = -(st.door || 0) * 1.6;
    // Halle 3: Startblöcke (einer kippt), Schatten unter Wasser, Wellenringe, Wasser in der Rutsche
    U.blocks.forEach((b, i) => { b.rotation.x = i === (st.tipI ?? -1) ? (st.tip || 0) : 0; b.position.y = -0.1 - (i === (st.tipI ?? -1) ? (st.tipDrop || 0) : 0); });
    U.uwShadow.material.opacity = 0;
    const sh2 = st.uw || { o: 0 }; uwBM.root.visible = !!sh2.o;
    if (sh2.o) { uwBM.root.position.set(sh2.x, sh2.y, sh2.z); uwBM.plane.rotation.y = Math.atan2(camera.position.x - sh2.x, camera.position.z - sh2.z); uwBM.update({ view: 'front', t, whistle: false, look: sh2.look || 0, lean: sh2.lean || 0, sil: 0.9 });
      // stark verschwommen, nur angedeutet (wie durch tiefes Wasser gesehen)
      { const c0 = uwBM.canvas; if (!window.__uwTmp) { window.__uwTmp = document.createElement('canvas'); } const tmp = window.__uwTmp; tmp.width = c0.width; tmp.height = c0.height; const tc = tmp.getContext('2d'); tc.clearRect(0, 0, tmp.width, tmp.height); tc.filter = `blur(${Math.round(c0.width * 0.022)}px)`; tc.drawImage(c0, 0, 0); const cc = c0.getContext('2d'); cc.setTransform(1, 0, 0, 1, 0, 0); cc.clearRect(0, 0, c0.width, c0.height); cc.drawImage(tmp, 0, 0); uwBM.mat.map.needsUpdate = true; }
      uwBM.mat.opacity = Math.min(1, sh2.o * 1.25); uwBM.mat.color.setRGB(0.2, 0.38, 0.42); }
    U.ripples.forEach((r, i) => { const rp = (st.ripples || [])[i]; if (!rp) { r.material.opacity = 0; return; } r.position.x = rp.x; r.position.z = rp.z; r.scale.setScalar(rp.s); r.material.opacity = rp.o; });
    if (U.slideWater) U.slideWater.map.offset.set(0, -t * 1.6);
    U.pools.forEach((p, i) => { const n = p.wp.material.normalMap; if (n) n.offset.set(t * 0.012 * (i % 2 ? 1 : -1), t * 0.009); if (p.cm) p.cm.map.offset.set(Math.sin(t * 0.4) * 0.15, t * 0.04); });
    U.ceilCaus.map.offset.set(Math.sin(t * 0.5) * 0.2, t * 0.05); U.ball.position.y = -0.04 + Math.sin(t * 1.7) * 0.02; U.ball.rotation.y = t * 0.2;
    M.sky.color.setScalar(2.6 * FLICK);
    renderer.render(scene, camera);
    img = renderer.domElement;
  }
  const area = c.roulette ? 'roulette' : (c.area || st.area);
  octx.filter = c.roulette ? 'none' : area === 'normal' ? 'contrast(1.04) saturate(1.12)' : 'contrast(1.15) saturate(1.12)';
  octx.drawImage(img, 0, 0, W, H); octx.filter = 'none';
  bloom(c.roulette ? 0.45 : area === 'normal' ? 0.32 : 0.55);
  drawOverlay(octx, W, H, t, { ...st, area }, c);
}

window.renderFrame = (n) => { renderAt(n / FPS); return P.get('hq') ? null : out.toDataURL('image/jpeg', +(P.get('q') || 0.92)); };
window.DUR = DUR; window.FPS = FPS;
window.READY = true; window.ready = true;
