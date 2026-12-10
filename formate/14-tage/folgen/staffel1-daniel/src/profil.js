// Profilbild: Daniel frontal in die Kamera (quadratisch)
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { createDaniel, pose, TAG1, GEPFLEGT } from './daniel.js';
import { buildZimmer } from './zimmer.js';

const E = await createEngine(); const { W, H } = E;
const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H; document.body.appendChild(out); const ox = out.getContext('2d');
const V = (...a) => new THREE.Vector3(...a);
const NIGHT = { skyTop: 0x0a1028, skyHor: 0x1a2448, fog: 0x0a1028, fogD: 0.0, key: [0x9ab4ff, 0.45, [0.3, 0.9, 0.5]], hemi: [0x7a8ed0, 0x3a2a3a, 1.0], fill: 0.18, rim: [0x8ab0ff, 0.6], env: 0.35, clouds: false, stars: false, vig: 0.3, bloom: 0.32, exp: 1.12, sat: 1.18, con: 1.06 };
const PROFIL = { ...NIGHT, key: [0xc8d6ff, 0.9, [0.0, 0.7, 0.9]], fill: 0.35, exp: 1.18, vig: 0.22 };
const DAYROOM = { skyTop: 0x3f86e8, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.0015, key: [0xfff1dc, 1.8, [-0.1, 0.8, 0.8]], hemi: [0xf2f6ff, 0xc8b49a, 1.15], fill: 0.45, rim: [0xfff0d0, 0.4], env: 0.8, clouds: true, stars: false, vig: 0.14, bloom: 0.16, exp: 1.0, sat: 1.15, con: 1.05 };
const Z = buildZimmer(E);
const d = createDaniel(TAG1); E.scene.add(d);
const P = [0.15, 0, 0.35];
function shot(face, mode, room, dist = 1.25, dy = -0.08, fov = 40, t = 1.3) {
  Z.set({ muell: 1, schimmel: 1, rollladen: 0, kakerlake: true, licht: 'nacht', bettAlt: 1, ...room });
  d.position.set(...P); d.rotation.set(0, 0, 0); d.userData.setFace(face); pose(d, {}); d.userData.update(t); d.updateMatrixWorld(true);
  const h = d.userData.head.localToWorld(V(0, 0.17, 0));
  return { c: { pos: V(h.x, h.y + 0.02, h.z + dist), target: V(h.x, h.y + dy, h.z), fov, shadow: 3 }, mode };
}
window.VIEWS = [[0.2, 0.0, 1.45], [0.2, -0.03, 1.6]].map(([t, dy, dist]) => ({ name: 'profil_' + dist, f: () => shot('grin', PROFIL, {}, dist, dy, 40, t) }));
window.renderView = async (i) => { const { c, mode } = window.VIEWS[i].f(); const m = E.setMode('inside', mode); E.render(c, m); ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
