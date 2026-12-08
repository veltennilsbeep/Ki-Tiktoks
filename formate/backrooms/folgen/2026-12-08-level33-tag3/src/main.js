// Level 33 – Liminal Retail, Tag 3 (Food-Court): Renderer, Post, Laden, Frame-API.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, BrightnessContrastEffect, HueSaturationEffect, SMAAEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { materials, buildFoodcourt } from './foodcourt.js';
import { addDeko } from './deko.js';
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
scene.fog = new THREE.FogExp2(0x0c1014, 0.03);
const camera = new THREE.PerspectiveCamera(45, W / H, 0.07, 70);

const M = materials();
const fc = buildFoodcourt(M); scene.add(fc); addDeko(fc, M, fc.userData, fc.userData.lamps);
await Promise.all([loadExplorer(), loadMannequin()]);
const crew = { du: createExplorer({ id: '01' }), gruen: createExplorer({ id: '04', tape: 0x2fb84a }) };
for (const k in crew) scene.add(crew[k]);
// Köche: weiße Puppen (Renderpeople Eric umgebaut) mit Kochmütze + Schürze aus Stoff
const cooks = [];
const hatM = new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.75, normalMap: M.cloth.normalMap, envMapIntensity: 0.5 });
const apM = new THREE.MeshStandardMaterial({ color: 0xeeebe4, roughness: 0.85, normalMap: M.cloth.normalMap, side: THREE.DoubleSide });
const _hq = new THREE.Quaternion(), _hp = new THREE.Vector3();
for (let i = 0; i < 4; i++) {
  const d = createMannequin(i); scene.add(d); cooks.push(d);
  const head = d.userData.bones['head_07'];
  d.updateMatrixWorld(true); head.getWorldQuaternion(_hq); d.userData.upL = new THREE.Vector3(0, 1, 0).applyQuaternion(_hq.clone().invert());
  const hat = new THREE.Group(); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.09, 0.08, 24), hatM); band.position.y = 0.045; hat.add(band);
  const puff = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 12), hatM); puff.position.y = 0.13; puff.scale.set(1, 0.7, 1); hat.add(puff);
  hat.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(hat);
  const ap = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.62, 1, 4), apM); const pa = ap.geometry.attributes.position; for (let k = 0; k < pa.count; k++) pa.setZ(k, 0.02 * Math.cos(pa.getX(k) * 6)); ap.geometry.computeVertexNormals();
  ap.castShadow = true; ap.position.set(0, 0.84, 0.13); d.add(ap);
  d.userData.hat = hat; d.userData.apron = ap;
}
// Mütze jedem Frame auf den Kopf setzen (nach poseMannequin)
const dressCooks = (hatUp = 0.19) => { for (const d of cooks) { const head = d.userData.bones['head_07']; head.getWorldPosition(_hp); head.getWorldQuaternion(_hq); const up = d.userData.upL.clone().applyQuaternion(_hq).normalize(); d.userData.hat.position.copy(_hp).addScaledVector(up, hatUp); d.userData.hat.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up); d.userData.hat.visible = d.visible; } };
await texturesReady(); await new Promise(r => setTimeout(r, 600));

// Licht-Pool + Führungs-/Kantenlicht
const pool = []; for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xf0f6ff, 0, 9, 2); scene.add(l); pool.push(l); }
const key = new THREE.SpotLight(0xf4f8ff, 0, 18, 0.8, 0.7, 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.camera.near = 0.2; key.shadow.camera.far = 22; scene.add(key, key.target);
const rim = new THREE.SpotLight(0xd8e8ff, 0, 12, 0.7, 0.8, 1.5); rim.castShadow = true; rim.shadow.mapSize.set(1024, 1024); rim.shadow.bias = -0.0004; rim.shadow.normalBias = 0.03; scene.add(rim, rim.target);
const hemi = new THREE.HemisphereLight(0xb8c8ff, 0x1a1410, 0); scene.add(hemi);
// feste Raumlichter: Küche warm-orange, Kühlraum eisblau, Regel-Tafel
const kitL = new THREE.PointLight(0xff8a3a, 0, 9, 1.6); kitL.position.set(0, 2.2, -8.0); scene.add(kitL);
const kitL2 = new THREE.PointLight(0xffb070, 0, 7, 1.6); kitL2.position.set(0, 2.6, -5.8); scene.add(kitL2);
const coldL = new THREE.PointLight(0x8fd0ff, 0, 7, 1.5); coldL.position.set(...fc.userData.coldLight); scene.add(coldL);
const ruleL = new THREE.PointLight(0xffe2a0, 0, 5, 2); ruleL.position.set(0, 3.0, -4.2); scene.add(ruleL);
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

const ctx = { THREE, scene, camera, renderer, L: { fc }, OFF: { fc: [0, 0, 0] }, M, crew, cooks, pose, poseMannequin, pool, key, rim, hemi, neonFill, bloom, dressCooks, kitL, kitL2, coldL, ruleL };
const mod = await import(P.get('part') === 'test' ? './test.js' : './video.js');
const stage = mod.build(ctx);
window.renderFrame = (n) => { const t = n / FPS; stage.apply(t); composer.render(); return renderer.domElement.toDataURL('image/jpeg', +(P.get('q') || 0.92)); };
window.renderAt = (t) => { stage.apply(t); composer.render(); return renderer.domElement.toDataURL('image/jpeg', 0.9); };
window.DUR = stage.DUR; window.FPS = FPS; window.SHOTLIST = (stage.SHOTS || []).map(s => [s.t0, s.t1, s.name]);
window.DBG = ctx; window.APPLY = stage.apply; window.READY = true;
