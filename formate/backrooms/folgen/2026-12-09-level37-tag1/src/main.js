// Level 37 – Poolrooms, Tag 1: Renderer, Licht (Sonne durch Oberlichter), Wasser, Post, Frame-API.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, BrightnessContrastEffect, HueSaturationEffect, SMAAEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { materials, buildPool, buildWater, waterNormalTex, mergeStatic, poolTexReady, CAUS, WY } from './pool.js';
import { loadExplorer, createExplorer, pose } from './explorer.js';
import { loadMannequin, createMannequin, poseMannequin } from './mannequin.js';

const P = new URLSearchParams(location.search);
const W = +P.get('w') || 540, H = +P.get('h') || 960, FPS = 30;
const AO = P.get('ao') !== '0';
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance', stencil: false });
renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.32;
scene.background = new THREE.Color(0xdcefef);
scene.fog = new THREE.FogExp2(0xd4ecec, 0.009);
const camera = new THREE.PerspectiveCamera(45, W / H, 0.07, 90);

const M = materials();
const pool = buildPool(M); scene.add(pool); if (P.get('rays') !== '1') pool.userData.rays.forEach(r => r.visible = false); const nm = mergeStatic(pool); console.log('MERGE', nm);
const water = buildWater(36, 58, 6, 22, waterNormalTex()); scene.add(water);
await Promise.all([loadExplorer(), loadMannequin()]);
const crew = { du: createExplorer({ id: '01' }), blau: createExplorer({ id: '02', tape: 0x2a6fd6 }) };
for (const k in crew) scene.add(crew[k]);
// Die Gestalt: nur als dunkle Silhouette im Gegenlicht (Renderpeople Eric, schwarz, matt)
const shade = createMannequin(1); shade.traverse(o => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ color: 0x0a0d0e, fog: true }); o.castShadow = false; } }); shade.visible = false; scene.add(shade);
await poolTexReady(); await new Promise(r => setTimeout(r, 500));

// Sonne durch die Oberlichter (weiche Schatten), Himmels-/Wasser-Aufhellung, Figuren-Aufheller
const sun = new THREE.DirectionalLight(0xfff0d8, 7.0); sun.position.set(14, 30, 18); sun.target.position.set(4, 0, 14);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); const sc = sun.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 34; sc.bottom = -34; sc.near = 5; sc.far = 70; sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xe6f4ff, 0x6fc8c0, 0.42); scene.add(hemi);
const fill = new THREE.PointLight(0xfff6ea, 0, 6, 1.6); scene.add(fill);
const rim = new THREE.SpotLight(0xdff6ff, 0, 10, 0.7, 0.8, 1.4); scene.add(rim, rim.target);
const glowL = new THREE.PointLight(0xf4fbff, 0, 12, 1.4); scene.add(glowL);

const composer = new EffectComposer(renderer, { multisampling: 0, frameBufferType: THREE.HalfFloatType });
composer.addPass(new RenderPass(scene, camera));
if (AO) { const ao = new N8AOPostPass(scene, camera, W, H); ao.configuration.aoRadius = 0.9; ao.configuration.distanceFalloff = 0.8; ao.configuration.intensity = 1.8; ao.configuration.gammaCorrection = false; ao.setQualityMode('Low'); ao.configuration.halfRes = true; composer.addPass(ao); }
const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.82, luminanceSmoothing: 0.25, intensity: 0.9, radius: 0.8 });
const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
const bc = new BrightnessContrastEffect({ brightness: -0.01, contrast: 0.14 });
const hs = new HueSaturationEffect({ saturation: 0.12 });
const vig = new VignetteEffect({ offset: 0.28, darkness: 0.45 });
composer.addPass(new EffectPass(camera, bloom)); composer.addPass(new EffectPass(camera, tone, bc, hs, vig, new SMAAEffect()));

const ctx = { THREE, scene, camera, renderer, pool, U: pool.userData, water, M, crew, shade, pose, poseMannequin, sun, hemi, fill, rim, glowL, CAUS, WY, bloom };
const mod = await import(P.get('part') === 'test' ? './test.js' : './video.js');
const stage = mod.build(ctx);
const frame = (t) => { stage.apply(t); CAUS.t.value = t; water.material.uniforms.time.value = t; composer.render(); };
// Schutz gegen seltene Schwarzbilder (NaN im Post bei bestimmten exakten Zeitpunkten): dann 3 ms später neu rendern
const shot = (t) => { const q = +(P.get('q') || 0.92); for (const dt of [0, 0.003, -0.003, 0.007]) { frame(t + dt); const d = renderer.domElement.toDataURL('image/jpeg', q); if (d.length > 12000 * (W / 540) ** 2 || dt === 0.007) return d; } };
window.renderFrame = (n) => shot(n / FPS);
window.renderAt = (t) => shot(t);
window.DUR = stage.DUR; window.FPS = FPS; window.SHOTLIST = (stage.SHOTS || []).map(s => [s.t0, s.t1, s.name]);
window.DBG = ctx; window.APPLY = stage.apply; window.READY = true;
