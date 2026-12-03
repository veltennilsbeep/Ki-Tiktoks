// Level 5 „Terror Hotel“ – Renderer, Post, Laden, Frame-API.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, BrightnessContrastEffect, HueSaturationEffect, SMAAEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { materials, buildHall, buildRoom, buildShaft, buildBoiler } from './world.js';
import { loadExplorer, createExplorer, pose } from './explorer.js';
import { createPage, createCart } from './page.js';
import { texturesReady, textTex } from './tex.js';
import { makeStage } from './stage.js';

const P = new URLSearchParams(location.search);
const W = +P.get('w') || 540, H = +P.get('h') || 960, FPS = 30;
const PART = +P.get('part') || 1;
const AO = P.get('ao') !== '0';

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance', stencil: false });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.25;
scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.FogExp2(0x1a0d08, 0.04);
const camera = new THREE.PerspectiveCamera(45, W / H, 0.03, 140);

const M = materials();
const L = { hall: buildHall(M), room: buildRoom(M), shaft: buildShaft(M), boiler: buildBoiler(M) };
const OFF = { hall: [0, 0, 0], room: [40, 0, 0], shaft: [60, 0, 0], boiler: [100, 0, 0] };
for (const k in L) { L[k].position.set(...OFF[k]); scene.add(L[k]); }
await loadExplorer();
const crew = {
  du: createExplorer({ id: '01' }),
  blau: createExplorer({ id: '02', tape: 0x2f63d8 }),
  rot: createExplorer({ id: '03', tape: 0xd2352a }),
  gruen: createExplorer({ id: '04', tape: 0x2fa84f }),
};
for (const k in crew) scene.add(crew[k]);
const page = createPage(); scene.add(page);
const cart = createCart(); scene.add(cart);
await texturesReady();

// Licht-Pool
const pool = []; for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xffb060, 0, 9, 2); scene.add(l); pool.push(l); }
const key = new THREE.SpotLight(0xffc890, 0, 18, 0.9, 0.7, 1.6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.camera.near = 0.2; key.shadow.camera.far = 18; scene.add(key, key.target);
const rim = new THREE.DirectionalLight(0xffe0c0, 0); scene.add(rim, rim.target);
const hemi = new THREE.HemisphereLight(0xffd8b0, 0x200808, 0); scene.add(hemi);

// Post
const composer = new EffectComposer(renderer, { multisampling: 0, frameBufferType: THREE.HalfFloatType });
composer.addPass(new RenderPass(scene, camera));
let ao = null;
if (AO) { ao = new N8AOPostPass(scene, camera, W, H); ao.configuration.aoRadius = 0.7; ao.configuration.distanceFalloff = 0.6; ao.configuration.intensity = 2.0; ao.configuration.gammaCorrection = false; ao.setQualityMode('Low'); ao.configuration.halfRes = true; composer.addPass(ao); }
const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.8, luminanceSmoothing: 0.25, intensity: 0.8, radius: 0.7 });
const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
const bc = new BrightnessContrastEffect({ brightness: 0.0, contrast: 0.1 });
const hs = new HueSaturationEffect({ saturation: 0.05 });
const vig = new VignetteEffect({ offset: 0.3, darkness: 0.5 });
composer.addPass(new EffectPass(camera, bloom)); composer.addPass(new EffectPass(camera, tone, bc, hs, vig, new SMAAEffect()));

const ctx = { poseEx: pose, hsat: hs, textTexPub: textTex, THREE, scene, camera, L, OFF, crew, page, cart, pool, key, rim, hemi, M, bloom, vig, bc };
const stage = await makeStage(ctx, PART);

window.renderFrame = (n) => { const t = n / FPS; stage.apply(t); composer.render(); return renderer.domElement.toDataURL('image/jpeg', +(P.get('q') || 0.92)); };
window.renderAt = (t) => { stage.apply(t); composer.render(); return renderer.domElement.toDataURL('image/jpeg', 0.9); };
window.DUR = stage.DUR; window.FPS = FPS; window.SHOTLIST = stage.SHOTS.map(s => [s.t0, s.t1, s.name]);
window.DBG = { scene, camera, crew, page, cart }; window.READY = true;
