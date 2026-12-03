// Zack-Stil-Bühne für „Erfindungen bauen“ (ab #04): gleiche API wie ws.js (window.dbg, renderAt, READY),
// aber ohne Werkstatt-GLB, Garage und Arme – die blendet der Zack-Stil ohnehin aus.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.32;
const camera = new THREE.PerspectiveCamera(50, W / H, 0.01, 120);
function canvasTex(w, h, draw, rep = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; }
const hemi = new THREE.HemisphereLight('#e9f6ff', '#3a3330', 0.45); scene.add(hemi);
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new OutputPass());
window.dbg = { THREE, scene, camera, renderer, RoundedBoxGeometry, canvasTex, composer, hemi, W, H };
window.GRADE = 'saturate(1.12) contrast(1.04)';
const oc = document.createElement('canvas'); oc.width = W; oc.height = H; const octx = oc.getContext('2d');
window.renderAt = (cfg) => {
  camera.fov = cfg.fov || 50; camera.updateProjectionMatrix();
  camera.position.fromArray(cfg.pos); camera.up.set(0, 1, 0);
  if (cfg.roll) camera.up.set(Math.sin(cfg.roll), Math.cos(cfg.roll), 0);
  camera.lookAt(new THREE.Vector3(...cfg.t));
  scene.updateMatrixWorld(true);
  if (cfg.post) cfg.post();
  composer.render();
  octx.filter = window.GRADE || 'none'; octx.drawImage(renderer.domElement, 0, 0); octx.filter = 'none';
  if (cfg.overlay) cfg.overlay(octx, W, H);
  return oc.toDataURL('image/jpeg', 0.92);
};
window.READY = true;
