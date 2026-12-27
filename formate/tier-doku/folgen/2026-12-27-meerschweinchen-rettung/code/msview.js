import * as THREE from 'three';
import { createEngine } from './engine.js';
import { makeGuineaHQ, poseGuineaHQ } from './meersch.js';
const E = createEngine({ ss: 1, linePx: 5 }); const { scene, camera } = E; scene.background = new THREE.Color('#cfe2f0');
scene.add(new THREE.AmbientLight('#fff4ea', 0.7 * Math.PI)); const sun = new THREE.DirectionalLight('#ffd9a0', 0.5 * Math.PI); sun.position.set(3, 4, 2); scene.add(sun);
const fl = new THREE.Mesh(new THREE.PlaneGeometry(5, 5).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#e2c49a' })); scene.add(fl);
const A = makeGuineaHQ('tri', 'msA'); scene.add(A); const B = makeGuineaHQ('gold', 'msB'); scene.add(B);
window.view = (p, t, fov, pose, pose2) => { poseGuineaHQ(A, { x: -0.09, z: 0, rot: 0.3, tf: 1.3, ...pose }); poseGuineaHQ(B, { x: 0.12, z: -0.05, rot: -0.4, tf: 1.7, seed: 1, ...(pose2 || {}) }); camera.position.set(...p); camera.fov = fov; camera.near = 0.02; camera.far = 50; camera.updateProjectionMatrix(); camera.lookAt(...t); E.render(0); return E.renderer.domElement.toDataURL('image/jpeg', 0.9); };
window.ready = true;
