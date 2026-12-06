// Level 33 – Liminal Retail, Tag 1: Renderer, Post, Laden, Frame-API.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, BrightnessContrastEffect, HueSaturationEffect, SMAAEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { materials, buildMall } from './world.js';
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
scene.fog = new THREE.FogExp2(0x0a0c14, 0.028);
const camera = new THREE.PerspectiveCamera(45, W / H, 0.07, 70);

const M = materials();
const mall = await buildMall(M); scene.add(mall);
await Promise.all([loadExplorer(), loadMannequin()]);
const crew = { du: createExplorer({ id: '01' }), blau: createExplorer({ id: '02', tape: 0x2f63d8 }), rot: createExplorer({ id: '03', tape: 0xd2352a }) };
for (const k in crew) scene.add(crew[k]);
const dolls = []; for (let i = 0; i < 30; i++) { const d = createMannequin(i); scene.add(d); dolls.push(d); }
// „Helm“ = Gasmaske von Rot (Klon nur mit Maske/Kopf-Material)
const helm = createExplorer({ id: '03' }); helm.userData.num.visible = false; scene.add(helm); helm.visible = false;
await texturesReady(); await new Promise(r => setTimeout(r, 300));

// Licht-Pool + Führungs-/Kantenlicht
const pool = []; for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xf0f6ff, 0, 9, 2); scene.add(l); pool.push(l); }
const key = new THREE.SpotLight(0xf4f8ff, 0, 18, 0.8, 0.7, 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.camera.near = 0.2; key.shadow.camera.far = 22; scene.add(key, key.target);
const rim = new THREE.SpotLight(0xd8e8ff, 0, 12, 0.7, 0.8, 1.5); rim.castShadow = true; rim.shadow.mapSize.set(1024, 1024); rim.shadow.bias = -0.0004; rim.shadow.normalBias = 0.03; scene.add(rim, rim.target);
const hemi = new THREE.HemisphereLight(0xb8c8ff, 0x1a1410, 0); scene.add(hemi);
// feste Stimmungslichter: Neon-Farbflächen in der Halle
const neonFill = [[-6.5, 3.6, -10, 0xff4fb8], [6.5, 3.6, -10, 0x3fe6ff], [-6.5, 3.6, 8, 0xff4fb8], [7.6, 3.4, 10, 0xff4fb8], [6.5, 3.6, 22, 0x9d6bff], [0, 3.0, -22.5, 0x2cff7a]].map(([x, y, z, c]) => { const l = new THREE.PointLight(c, 3.5, 9, 2); l.position.set(x, y, z); scene.add(l); return l; });

const composer = new EffectComposer(renderer, { multisampling: 0, frameBufferType: THREE.HalfFloatType });
composer.addPass(new RenderPass(scene, camera));
if (AO) { const ao = new N8AOPostPass(scene, camera, W, H); ao.configuration.aoRadius = 0.6; ao.configuration.distanceFalloff = 0.6; ao.configuration.intensity = 1.6; ao.configuration.gammaCorrection = false; ao.setQualityMode('Low'); ao.configuration.halfRes = true; composer.addPass(ao); }
const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.7, luminanceSmoothing: 0.3, intensity: 1.0, radius: 0.75 });
const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
const bc = new BrightnessContrastEffect({ brightness: -0.01, contrast: 0.16 });
const hs = new HueSaturationEffect({ saturation: 0.05 });
const vig = new VignetteEffect({ offset: 0.22, darkness: 0.68 });
composer.addPass(new EffectPass(camera, bloom)); composer.addPass(new EffectPass(camera, tone, bc, hs, vig, new SMAAEffect()));

const ctx = { THREE, scene, camera, renderer, L: { mall }, OFF: { mall: [0, 0, 0] }, M, crew, dolls, helm, pose, poseMannequin, pool, key, rim, hemi, neonFill, bloom };
const mod = await import(P.get('part') === 'test' ? './test.js' : './video.js');
const stage = mod.build(ctx);
window.renderFrame = (n) => { const t = n / FPS; stage.apply(t); composer.render(); return renderer.domElement.toDataURL('image/jpeg', +(P.get('q') || 0.92)); };
window.renderAt = (t) => { stage.apply(t); composer.render(); return renderer.domElement.toDataURL('image/jpeg', 0.9); };
window.DUR = stage.DUR; window.FPS = FPS; window.SHOTLIST = (stage.SHOTS || []).map(s => [s.t0, s.t1, s.name]);
window.DBG = ctx; window.APPLY = stage.apply; window.READY = true;
