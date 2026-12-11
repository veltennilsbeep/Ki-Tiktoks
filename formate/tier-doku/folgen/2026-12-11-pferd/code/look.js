import * as THREE from 'three';
import { createEngine } from './engine.js';
import { buildWorld, poseHorse } from './pferd.js';
const P = new URLSearchParams(location.search);
const E = createEngine({ ss: parseFloat(P.get('ss') || '1'), linePx: 5 });
const { scene, camera } = E; camera.far = 400;
const O = buildWorld(scene);
const LDIR = new THREE.Vector3(-22, 52, -44).normalize();
window.shot = (pos, tgt, fov, A, B, setup) => {
  poseHorse(O.hA, { tf: 1, ...A }); poseHorse(O.hB, { tf: 1, show: 0, ...B });
  if (setup) new Function('O', setup)(O);
  const half = 40; O.sun.position.set(tgt[0] + LDIR.x * 90, tgt[1] + LDIR.y * 90, tgt[2] + LDIR.z * 90); O.sun.target.position.set(...tgt);
  Object.assign(O.sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 30, far: 160 }); O.sun.shadow.camera.updateProjectionMatrix();
  camera.position.set(...pos); camera.fov = fov; camera.near = 0.05; camera.updateProjectionMatrix(); camera.lookAt(...tgt);
  E.render(0); return E.renderer.domElement.toDataURL('image/jpeg', 0.9);
};
window.O = O; window.__ready = true;
import { BLOCKS } from './pferd.js';
window.BL = BLOCKS;
