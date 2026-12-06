import * as THREE from 'three';
import { createEngine } from './engine.js';
import { buildWorld, poseCat } from './katze.js';
const E = createEngine({ ss: 1, linePx: 5 }); const { scene, camera } = E; camera.far = 300; camera.near = 0.05;
const O = buildWorld(scene);
window.V = (pos, tgt, fov, pose) => { poseCat(O.cat, pose || { x: 0.5, z: 1, rot: 0.6, tf: 0 }); camera.position.set(...pos); camera.fov = fov || 44; camera.updateProjectionMatrix(); camera.lookAt(...tgt);
  O.sun.position.set(tgt[0] + 30, tgt[1] + 60, tgt[2] + 38); O.sun.target.position.set(...tgt); Object.assign(O.sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 30, far: 130 }); O.sun.shadow.camera.updateProjectionMatrix();
  E.render(0); return E.renderer.domElement.toDataURL('image/jpeg', 0.85); };
window.O = O; window.__ready = true;
