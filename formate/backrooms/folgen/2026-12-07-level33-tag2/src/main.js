// Level 33 – Liminal Retail, Tag 2 (Kino): Renderer, Post, Laden, Frame-API.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, BrightnessContrastEffect, HueSaturationEffect, SMAAEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { materials, buildKino, beam } from './kino.js';
import { loadExplorer, createExplorer, pose } from './explorer.js';
import { loadMannequin, createMannequin, poseMannequin } from './mannequin.js';
import { texturesReady } from './tex.js';

const P = new URLSearchParams(location.search);
const W = +P.get('w') || 540, H = +P.get('h') || 960, FPS = 30;
const AO = P.get('ao') !== '0';
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance', stencil: false });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.25;
scene.background = new THREE.Color(0x020306);
scene.fog = new THREE.FogExp2(0x0a0c14, 0.03);
const camera = new THREE.PerspectiveCamera(45, W / H, 0.07, 70);

const M = materials();
const kino = buildKino(M); scene.add(kino);
await Promise.all([loadExplorer(), loadMannequin()]);
const crew = { du: createExplorer({ id: '01' }), blau: createExplorer({ id: '02', tape: 0x2f63d8 }) };
for (const k in crew) scene.add(crew[k]);
const dolls = []; for (let i = 0; i < 36; i++) { const d = createMannequin(i); scene.add(d); dolls.push(d); }
// Taschenlampen: Körper + Lichtkegel + SpotLight
const lampMat = new THREE.MeshStandardMaterial({ color: 0x1a1b1e, metalness: 0.6, roughness: 0.4 });
const lensMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xfff2d8, emissiveIntensity: 0 });
function makeLamp(shadow) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.2, 14), lampMat); body.rotation.x = Math.PI / 2; body.position.z = -0.1; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.03, 0.07, 16), lampMat); head.rotation.x = Math.PI / 2; head.position.z = 0.02; g.add(head);
  const lm = lensMat.clone(); const lens = new THREE.Mesh(new THREE.CircleGeometry(0.036, 16), lm); lens.position.z = 0.056; g.add(lens);
  const bm = beam(6, 0.9, 0xfff0d8, 0.05); bm.position.z = 0.06; g.add(bm);
  const sp = new THREE.SpotLight(0xfff0dc, 0, 12, 0.38, 0.6, 2.0); sp.position.set(0, 0, 0.06); sp.castShadow = shadow; if (shadow) { sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.0005; sp.shadow.normalBias = 0.03; sp.shadow.camera.near = 0.1; sp.shadow.camera.far = 16; }
  g.add(sp); const tg = new THREE.Object3D(); tg.position.z = 4; g.add(tg); sp.target = tg;
  scene.add(g); g.userData = { sp, bm, lm }; g.userData.setOn = k => { sp.intensity = 9 * k; bm.visible = k > 0.01; bm.userData.mat.uniforms.k.value = 0.05 * k; lm.emissiveIntensity = 4 * k; };
  return g;
}
const lamps = { du: makeLamp(true), blau: makeLamp(false) };
await texturesReady(); await new Promise(r => setTimeout(r, 300));

// Licht-Pool + Führungs-/Kantenlicht
const pool = []; for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xf0f6ff, 0, 9, 2); scene.add(l); pool.push(l); }
const key = new THREE.SpotLight(0xf4f8ff, 0, 18, 0.8, 0.7, 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.camera.near = 0.2; key.shadow.camera.far = 22; scene.add(key, key.target);
const rim = new THREE.SpotLight(0xd8e8ff, 0, 12, 0.7, 0.8, 1.5); rim.castShadow = true; rim.shadow.mapSize.set(1024, 1024); rim.shadow.bias = -0.0004; rim.shadow.normalBias = 0.03; scene.add(rim, rim.target);
const hemi = new THREE.HemisphereLight(0xb8c8ff, 0x1a1410, 0); scene.add(hemi);
// feste Stimmungslichter: Neon-Farbflächen in der Halle
// Leinwand als Lichtquelle (kühl, wirft Schatten der Puppenköpfe), Notausgang grün, Flur hell
const scrL = new THREE.SpotLight(0xd4dcff, 0, 22, 0.95, 0.85, 1.3); scrL.position.set(0, 3.5, 0.9); scrL.target.position.set(0, 1.2, 11); scrL.castShadow = true; scrL.shadow.mapSize.set(2048, 2048); scrL.shadow.bias = -0.0005; scrL.shadow.normalBias = 0.03; scrL.shadow.camera.near = 0.3; scrL.shadow.camera.far = 20; scene.add(scrL, scrL.target);
const exitL = new THREE.PointLight(0x2cff7a, 1.6, 5, 2); exitL.position.set(2.9, 2.3, 1.7); scene.add(exitL);
const hallL = new THREE.PointLight(0xeef4ff, 0, 7, 1.6); hallL.position.set(...kino.userData.hallLight); scene.add(hallL);
const neonFill = [];

const composer = new EffectComposer(renderer, { multisampling: 0, frameBufferType: THREE.HalfFloatType });
composer.addPass(new RenderPass(scene, camera));
if (AO) { const ao = new N8AOPostPass(scene, camera, W, H); ao.configuration.aoRadius = 0.6; ao.configuration.distanceFalloff = 0.6; ao.configuration.intensity = 1.6; ao.configuration.gammaCorrection = false; ao.setQualityMode('Low'); ao.configuration.halfRes = true; composer.addPass(ao); }
const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.7, luminanceSmoothing: 0.3, intensity: 1.0, radius: 0.75 });
const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
const bc = new BrightnessContrastEffect({ brightness: -0.01, contrast: 0.16 });
const hs = new HueSaturationEffect({ saturation: 0.05 });
const vig = new VignetteEffect({ offset: 0.22, darkness: 0.68 });
composer.addPass(new EffectPass(camera, bloom)); composer.addPass(new EffectPass(camera, tone, bc, hs, vig, new SMAAEffect()));

const ctx = { THREE, scene, camera, renderer, L: { kino }, OFF: { kino: [0, 0, 0] }, M, crew, dolls, lamps, pose, poseMannequin, pool, key, rim, hemi, neonFill, bloom, scrL, exitL, hallL };
const mod = await import(P.get('part') === 'test' ? './test.js' : './video.js');
const stage = mod.build(ctx);
window.renderFrame = (n) => { const t = n / FPS; stage.apply(t); composer.render(); return renderer.domElement.toDataURL('image/jpeg', +(P.get('q') || 0.92)); };
window.renderAt = (t) => { stage.apply(t); composer.render(); return renderer.domElement.toDataURL('image/jpeg', 0.9); };
window.DUR = stage.DUR; window.FPS = FPS; window.SHOTLIST = (stage.SHOTS || []).map(s => [s.t0, s.t1, s.name]);
window.DBG = ctx; window.APPLY = stage.apply; window.READY = true;
