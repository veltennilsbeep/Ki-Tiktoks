// Level Fun – Renderer, Post, Laden, Frame-API.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, BrightnessContrastEffect, HueSaturationEffect, SMAAEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { materials, buildParty, buildRooms, buildPit, noteTex, balloon, setDoors } from './world.js';
import { loadExplorer, createExplorer, pose } from './explorer.js';
import { loadPartygoer, createPartygoer, posePG, makeHat } from './partygoer.js';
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
scene.environmentIntensity = 0.35;
scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.FogExp2(0x2a1420, 0.03);
const camera = new THREE.PerspectiveCamera(45, W / H, 0.07, 70);

const M = materials();
const L = { party: buildParty(M), rooms: buildRooms(M), pit: buildPit(M) };
const OFF = { party: [0, 0, 0], rooms: [40, 0, 0], pit: [80, 0, 0] };
for (const k in L) { L[k].position.set(...OFF[k]); scene.add(L[k]); }
await Promise.all([loadExplorer(), loadPartygoer()]);
const crew = {
  du: createExplorer({ id: '01' }),
  blau: createExplorer({ id: '02', tape: 0x2f63d8 }),
  rot: createExplorer({ id: '03', tape: 0xd2352a }),
  suit: createExplorer({ id: '07' }),
};
for (const k in crew) scene.add(crew[k]);
// Leerer Anzug: Partyhut + Zettel auf der Brust
{
  const s = crew.suit; const hat = makeHat(3); hat.scale.setScalar(s.userData.bs * 1.25); hat.position.set(0.02 * s.userData.bs, 0.31 * s.userData.bs, -0.02 * s.userData.bs); hat.rotation.z = 0.35; s.userData.bones.head.add(hat);
  const note = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.25), new THREE.MeshStandardMaterial({ map: noteTex(), roughness: 0.85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
  note.scale.setScalar(s.userData.bs); note.position.set(0, 0.06 * s.userData.bs, 0.21 * s.userData.bs); note.rotation.x = -0.12; s.userData.bones.chest.add(note); s.userData.note = note;
  s.userData.num.visible = false;
}
const pgs = [0, 1, 2, 3, 4, 5].map(i => createPartygoer({ hat: i, balloon: i === 4 }));
pgs.forEach(p => scene.add(p));
// Partyhut für Blau (wird übergeben), Ballons für Verschwinden
const giftHat = makeHat(0); scene.add(giftHat);
const blueBalloon = balloon(0x2f63d8, 1.2); scene.add(blueBalloon);
const redBalloon = balloon(0xd2352a, 1.2); scene.add(redBalloon);
const balloonIn = balloon(0xf2c21a, 1.0); scene.add(balloonIn); // Ankunft: Ballon schwebt in die Kabine
// Funkgerät
const radio = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.035), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5 })); radio.add(b); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 8), new THREE.MeshStandardMaterial({ color: 0x111111 })); a.position.set(0.02, 0.13, 0); radio.add(a); const l = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.004), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff2a10, emissiveIntensity: 3 })); l.position.set(-0.02, 0.06, 0.019); radio.add(l); radio.traverse(o => o.castShadow = true); } scene.add(radio);
await texturesReady();

// Licht-Pool
const pool = []; for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xfff0f0, 0, 9, 2); scene.add(l); pool.push(l); }
const key = new THREE.SpotLight(0xfff2ee, 0, 18, 0.8, 0.7, 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.camera.near = 0.2; key.shadow.camera.far = 18; scene.add(key, key.target);
const rim = new THREE.SpotLight(0xd8e8ff, 0, 12, 0.7, 0.8, 1.5); rim.castShadow = true; rim.shadow.mapSize.set(1024, 1024); rim.shadow.bias = -0.0004; rim.shadow.normalBias = 0.03; scene.add(rim, rim.target);
const hemi = new THREE.HemisphereLight(0xffe8f0, 0x40203a, 0); scene.add(hemi);

// Post
const composer = new EffectComposer(renderer, { multisampling: 0, frameBufferType: THREE.HalfFloatType });
composer.addPass(new RenderPass(scene, camera));
if (AO) { const ao = new N8AOPostPass(scene, camera, W, H); ao.configuration.aoRadius = 0.6; ao.configuration.distanceFalloff = 0.6; ao.configuration.intensity = 1.8; ao.configuration.gammaCorrection = false; ao.setQualityMode('Low'); ao.configuration.halfRes = true; composer.addPass(ao); }
const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.72, luminanceSmoothing: 0.3, intensity: 0.95, radius: 0.75 });
const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
const bc = new BrightnessContrastEffect({ brightness: -0.03, contrast: 0.2 });
const hs = new HueSaturationEffect({ saturation: 0.1 });
const vig = new VignetteEffect({ offset: 0.18, darkness: 0.78 });
composer.addPass(new EffectPass(camera, bloom)); composer.addPass(new EffectPass(camera, tone, bc, hs, vig, new SMAAEffect()));

const ctx = { THREE, scene, camera, renderer, L, OFF, M, crew, pgs, pose, posePG, giftHat, blueBalloon, redBalloon, balloonIn, radio, pool, key, rim, hemi, bloom, vig, bc, hs, setDoors, textTex };
const mod = await import(PART === 'test' ? './test.js' : PART === '1' ? './p1.js' : './p2.js');
const stage = mod.build(ctx);

window.renderFrame = (n) => { const t = n / FPS; stage.apply(t); composer.render(); return renderer.domElement.toDataURL('image/jpeg', +(P.get('q') || 0.92)); };
window.renderAt = (t) => { stage.apply(t); composer.render(); return renderer.domElement.toDataURL('image/jpeg', 0.9); };
window.DUR = stage.DUR; window.FPS = FPS; window.SHOTLIST = (stage.SHOTS || []).map(s => [s.t0, s.t1, s.name]);
window.DBG = ctx; window.READY = true;
