// Prüfseite: Daniel im Studio (Figur-Iterationen)
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { createDaniel, pose, TAG1, GEPFLEGT } from './daniel.js';

const E = await createEngine();
const out = document.createElement('canvas'); out.id = 'out'; out.width = E.W; out.height = E.H; document.body.appendChild(out); const ox = out.getContext('2d');
const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ color: 0x9aa0b0, roughness: 0.9 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; E.scene.add(floor);
const back = new THREE.Mesh(new THREE.PlaneGeometry(20, 10), new THREE.MeshStandardMaterial({ color: 0x6f7c99, roughness: 0.9 })); back.position.set(0, 5, -2); back.receiveShadow = true; E.scene.add(back);
const d1 = createDaniel(TAG1); E.scene.add(d1); const d2 = createDaniel(GEPFLEGT); E.scene.add(d2);
const STUDIO = { skyTop: 0x4fa3f0, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.0, key: [0xfff1dc, 2.6, [-0.5, 0.8, 0.8]], hemi: [0xeaf2ff, 0x9a8a78, 1.1], fill: 0.5, rim: [0xcfe0ff, 0.8], env: 0.8, clouds: false, stars: false, vig: 0.12, bloom: 0.1, exp: 1.0, sat: 1.12, con: 1.05 };
const V = (a) => new THREE.Vector3(...a);
const shot = (pos, tgt, fov = 40) => ({ pos: V(pos), target: V(tgt), fov, shadow: 4 });
function only(d, x = 0, ry = 0, face = 'neutral', ps = {}) { [d1, d2].forEach(o => o.visible = false); d.visible = true; d.position.set(x, 0, 0); d.rotation.y = ry; d.userData.setFace(face); pose(d, ps); d.userData.update(1.3); }
window.VIEWS = [
  { name: 'tag1_front', f() { only(d1); return shot([0, 1.1, 3.3], [0, 1.0, 0], 42); } },
  { name: 'tag1_quarter', f() { only(d1, 0, -0.6); return shot([0, 1.1, 3.3], [0, 1.0, 0], 42); } },
  { name: 'tag1_side', f() { only(d1, 0, -Math.PI / 2); return shot([0, 1.1, 3.3], [0, 1.0, 0], 42); } },
  { name: 'tag1_back', f() { d1.userData.apply({ oberteil: 'nackt' }); only(d1, 0, Math.PI); return shot([0, 1.1, 3.3], [0, 1.0, 0], 42); } },
  { name: 'tag1_face', f() { d1.userData.apply({ oberteil: 'gameshirt' }); only(d1, 0, 0, 'grin'); return shot([0.15, 1.75, 1.15], [0, 1.7, 0], 36); } },
  { name: 'tag1_face_q', f() { only(d1, 0, -0.5, 'neutral'); return shot([0, 1.75, 1.15], [0, 1.7, 0], 36); } },
  { name: 'tag14_front', f() { only(d2, 0, 0, 'grin'); return shot([0, 1.1, 3.3], [0, 1.0, 0], 42); } },
  { name: 'tag14_face', f() { only(d2, 0, -0.3, 'smug'); return shot([0, 1.75, 1.15], [0, 1.7, 0], 36); } },
];
window.renderView = async (i) => { const c = window.VIEWS[i].f(); const m = E.setMode('inside', STUDIO); E.render(c, m); ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
