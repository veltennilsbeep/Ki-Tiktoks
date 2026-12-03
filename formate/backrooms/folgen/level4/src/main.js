// Level 4 – Abandoned Office: Renderer, Post, Laden, Frame-API.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, BrightnessContrastEffect, HueSaturationEffect, SMAAEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { materials, buildOffice, buildPit, setDoors, stampCard, setClock } from './world.js';
import { loadExplorer, createExplorer, pose } from './explorer.js';
import { loadSuitman, createSuitman, poseSuit } from './suitman.js';
import { texturesReady, textTex } from './tex.js';

const P = new URLSearchParams(location.search);
const W = +P.get('w') || 540, H = +P.get('h') || 960, FPS = 30;
const PART = P.get('part') || '1';
const AO = P.get('ao') !== '0';

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance', stencil: false });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.3;
scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.FogExp2(0x0c0f12, 0.03);
const camera = new THREE.PerspectiveCamera(45, W / H, 0.07, 70);

const M = materials();
const L = { office: buildOffice(M), pit: buildPit(M) };
const OFF = { office: [0, 0, 0], pit: [60, 0, 0] };
for (const k in L) { L[k].position.set(...OFF[k]); scene.add(L[k]); }
await Promise.all([loadExplorer(), loadSuitman()]);
const crew = { du: createExplorer({ id: '01' }), blau: createExplorer({ id: '02', tape: 0x2f63d8 }), rot: createExplorer({ id: '03', tape: 0xd2352a }) };
for (const k in crew) scene.add(crew[k]);
const man = createSuitman(); scene.add(man);
const manMirror = createSuitman(); scene.add(manMirror); manMirror.visible = false;
// Kameras (Blitz) für du + rot
function makeCam() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.06), new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.5 })); g.add(b); const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.05, 20), new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.2, metalness: 0.5 })); lens.rotation.x = Math.PI / 2; lens.position.z = 0.05; g.add(lens); const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.02), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0 })); fl.position.set(0.035, 0.03, 0.031); g.add(fl); g.userData.fl = fl; g.traverse(o => o.castShadow = true); return g; }
const cams = { du: makeCam(), rot: makeCam() }; scene.add(cams.du, cams.rot);
const cards = { blau: stampCard('#2f63d8'), rot: stampCard('#d2352a') }; scene.add(cards.blau, cards.rot);
await texturesReady();
await new Promise(r => setTimeout(r, 300));

// Licht-Pool
const pool = []; for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xf0f6ff, 0, 9, 2); scene.add(l); pool.push(l); }
const key = new THREE.SpotLight(0xf4f8ff, 0, 18, 0.8, 0.7, 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.camera.near = 0.2; key.shadow.camera.far = 18; scene.add(key, key.target);
const rim = new THREE.SpotLight(0xd8e8ff, 0, 12, 0.7, 0.8, 1.5); rim.castShadow = true; rim.shadow.mapSize.set(1024, 1024); rim.shadow.bias = -0.0004; rim.shadow.normalBias = 0.03; scene.add(rim, rim.target);
const hemi = new THREE.HemisphereLight(0xeef4ff, 0x20242a, 0); scene.add(hemi);
const flash = new THREE.PointLight(0xffffff, 0, 14, 1.6); flash.castShadow = true; flash.shadow.mapSize.set(1024, 1024); flash.shadow.bias = -0.0005; scene.add(flash);
const day = new THREE.SpotLight(0xe8f2ff, 0, 10, 0.9, 0.6, 1.2); scene.add(day, day.target);

// Post
const composer = new EffectComposer(renderer, { multisampling: 0, frameBufferType: THREE.HalfFloatType });
composer.addPass(new RenderPass(scene, camera));
if (AO) { const ao = new N8AOPostPass(scene, camera, W, H); ao.configuration.aoRadius = 0.6; ao.configuration.distanceFalloff = 0.6; ao.configuration.intensity = 1.8; ao.configuration.gammaCorrection = false; ao.setQualityMode('Low'); ao.configuration.halfRes = true; composer.addPass(ao); }
const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.75, luminanceSmoothing: 0.3, intensity: 0.85, radius: 0.75 });
const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
const bc = new BrightnessContrastEffect({ brightness: -0.02, contrast: 0.18 });
const hs = new HueSaturationEffect({ saturation: -0.05 });
const vig = new VignetteEffect({ offset: 0.2, darkness: 0.72 });
composer.addPass(new EffectPass(camera, bloom)); composer.addPass(new EffectPass(camera, tone, bc, hs, vig, new SMAAEffect()));

const ctx = { THREE, scene, camera, renderer, L, OFF, M, crew, man, manMirror, pose, poseSuit, cams, cards, pool, key, rim, hemi, flash, day, bloom, vig, bc, hs, setDoors, setClock, textTex };
const mod = await import(PART === 'test' ? './test.js' : PART === '1' ? './p1.js' : './p2.js');
const stage = mod.build(ctx);
window.renderFrame = (n) => { const t = n / FPS; stage.apply(t); composer.render(); return renderer.domElement.toDataURL('image/jpeg', +(P.get('q') || 0.92)); };
window.renderAt = (t) => { stage.apply(t); composer.render(); return renderer.domElement.toDataURL('image/jpeg', 0.9); };
window.DUR = stage.DUR; window.FPS = FPS; window.SHOTLIST = (stage.SHOTS || []).map(s => [s.t0, s.t1, s.name]);
window.DBG = ctx; window.READY = true;
