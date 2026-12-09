// Level 33 – Liminal Retail, Tag 4 (Rolltreppe): Renderer, Post, Laden, Frame-API.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, BrightnessContrastEffect, HueSaturationEffect, SMAAEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { materials, buildHall, mergeStatic } from './rolltreppe.js';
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
scene.background = new THREE.Color(0x07080a);
scene.fog = new THREE.FogExp2(0x0e0d0b, 0.04);
const camera = new THREE.PerspectiveCamera(45, W / H, 0.07, 70);

const M = materials();
const hall = buildHall(M); scene.add(hall); const MS = mergeStatic(hall); console.log('MERGE', JSON.stringify(MS));
await Promise.all([loadExplorer(), loadMannequin()]);
const crew = { du: createExplorer({ id: '01' }), orange: createExplorer({ id: '05', tape: 0xff7a1a }) };
for (const k in crew) scene.add(crew[k]);
const dolls = []; for (let i = 0; i < 6; i++) { const d = createMannequin(i); scene.add(d); dolls.push(d); }
// Taschenlampe (Kollege Orange): Körper, Linse, Lichtkegel
const lamp = new THREE.Group();
{ const body = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.2, 16), new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.5, metalness: 0.6 })); body.rotation.x = Math.PI / 2; lamp.add(body);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.06, 16), new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.4, metalness: 0.7 })); head.rotation.x = Math.PI / 2; head.position.z = 0.12; lamp.add(head);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.032, 16), new THREE.MeshStandardMaterial({ color: 0, emissive: 0xfff4dc, emissiveIntensity: 6 })); lens.position.z = 0.151; lamp.add(lens);
  const sp = new THREE.SpotLight(0xfff0d8, 6, 9, 0.38, 0.6, 1.5); sp.position.z = 0.15; const tg = new THREE.Object3D(); tg.position.z = 2; lamp.add(sp, tg); sp.target = tg; lamp.userData.spot = sp;
  lamp.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
scene.add(lamp);
await texturesReady(); await new Promise(r => setTimeout(r, 600));

// Licht-Pool + Führungs-/Kantenlicht
const pool = []; for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xf0f6ff, 0, 9, 2); scene.add(l); pool.push(l); }
const key = new THREE.SpotLight(0xf4f8ff, 0, 18, 0.8, 0.7, 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.camera.near = 0.2; key.shadow.camera.far = 22; scene.add(key, key.target);
const rim = new THREE.SpotLight(0xd8e8ff, 0, 12, 0.7, 0.8, 1.5); rim.castShadow = true; rim.shadow.mapSize.set(1024, 1024); rim.shadow.bias = -0.0004; rim.shadow.normalBias = 0.03; scene.add(rim, rim.target);
const hemi = new THREE.HemisphereLight(0xb8c8ff, 0x1a1410, 0); scene.add(hemi);
const exitL = new THREE.PointLight(0x3cff7a, 0, 8, 1.6); scene.add(exitL);
const composer = new EffectComposer(renderer, { multisampling: 0, frameBufferType: THREE.HalfFloatType });
composer.addPass(new RenderPass(scene, camera));
if (AO) { const ao = new N8AOPostPass(scene, camera, W, H); ao.configuration.aoRadius = 0.6; ao.configuration.distanceFalloff = 0.6; ao.configuration.intensity = 1.6; ao.configuration.gammaCorrection = false; ao.setQualityMode('Low'); ao.configuration.halfRes = true; composer.addPass(ao); }
const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.7, luminanceSmoothing: 0.3, intensity: 1.0, radius: 0.75 });
const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
const bc = new BrightnessContrastEffect({ brightness: -0.01, contrast: 0.16 });
const hs = new HueSaturationEffect({ saturation: 0.05 });
const vig = new VignetteEffect({ offset: 0.22, darkness: 0.68 });
composer.addPass(new EffectPass(camera, bloom)); composer.addPass(new EffectPass(camera, tone, bc, hs, vig, new SMAAEffect()));

const ctx = { THREE, scene, camera, renderer, L: { fc: hall }, OFF: { fc: [0, 0, 0] }, M, crew, dolls, lamp, pose, poseMannequin, pool, key, rim, hemi, bloom, exitL };
const mod = await import(P.get('part') === 'test' ? './test.js' : './video.js');
const stage = mod.build(ctx);
window.renderFrame = (n) => { const t = n / FPS; stage.apply(t); composer.render(); return renderer.domElement.toDataURL('image/jpeg', +(P.get('q') || 0.92)); };
window.renderAt = (t) => { stage.apply(t); composer.render(); return renderer.domElement.toDataURL('image/jpeg', 0.9); };
window.DUR = stage.DUR; window.FPS = FPS; window.SHOTLIST = (stage.SHOTS || []).map(s => [s.t0, s.t1, s.name]);
window.DBG = ctx; window.APPLY = stage.apply; window.READY = true;
