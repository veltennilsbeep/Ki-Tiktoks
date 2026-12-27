import * as THREE from 'three';
import { createEngine } from './engine.js';
import { makeRabbitHQ, poseRabbitHQ } from './kanin.js';
const E = createEngine({ ss: 1, linePx: 5 }); const { scene, camera } = E; scene.background = new THREE.Color('#cfe2f0');
scene.add(new THREE.AmbientLight('#fff4ea', 0.7 * Math.PI)); const sun = new THREE.DirectionalLight('#ffd9a0', 0.5 * Math.PI); sun.position.set(3, 4, 2); scene.add(sun);
const fl = new THREE.Mesh(new THREE.PlaneGeometry(5, 5).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#e2c49a' })); scene.add(fl);
const R = makeRabbitHQ(); scene.add(R);
window.view = (p, t, fov, pose) => { poseRabbitHQ(R, { x: 0, z: 0, rot: 0, tf: 1.3, ...pose }); camera.position.set(...p); camera.fov = fov; camera.near = 0.02; camera.far = 50; camera.updateProjectionMatrix(); camera.lookAt(...t); E.render(0); return E.renderer.domElement.toDataURL('image/jpeg', 0.9); };
window.ready = true;
