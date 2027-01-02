// Prüfseite Hütte nach dem Umbau (Folge 9): node scripts/still.mjs renotest.html out/reno 540 960
import { createEngine } from './engine.js';
import { buildHuette, HL } from './huette.js';
import { renoHuette } from './reno.js';
import * as THREE from 'three';
const E = await createEngine(); const { W, H } = E; const V = (...a) => new THREE.Vector3(...a);
const HU = buildHuette(E); const R = renoHuette(HU, E);
const K = HU.KLO, D = HU.DUSCHE;
const VIEWS = [
  ['vorher', { pos: V(2.5, 1.7, 9), target: V(0, 1.6, -2), fov: 48 }, HL.TAG, 0],
  ['nachher', { pos: V(2.5, 1.7, 9), target: V(0, 1.6, -2), fov: 48 }, HL.TAG, 1],
  ['nachher_abend', { pos: V(2.5, 1.7, 9), target: V(0, 1.6, -2), fov: 48 }, HL.ABEND, 2],
  ['veranda', { pos: V(1.2, 1.5, 4.0), target: V(0, 1.7, 0.5), fov: 48 }, HL.TAG, 1],
  ['klo_aussen', { pos: K.clone().add(V(-1.5, 1.6, 3.6)), target: K.clone().add(V(0, 1.2, 0)), fov: 46 }, HL.TAG, 1],
  ['klo_innen', { pos: K.clone().add(V(-0.6, 1.5, 1.8)), target: K.clone().add(V(0.1, 0.6, -0.3)), fov: 50 }, HL.TAG, 3],
  ['dusche', { pos: D.clone().add(V(2.2, 1.6, 3.2)), target: D.clone().add(V(0, 1.8, 0)), fov: 50 }, HL.TAG, 4],
  ['dusche_oben', { pos: D.clone().add(V(2.0, 3.6, 2.6)), target: D.clone().add(V(0, 2.9, 0)), fov: 46 }, HL.TAG, 1],
];
const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H; document.body.prepend(out);
window.VIEWS = VIEWS.map(([name]) => ({ name }));
window.renderView = async (i) => { const v = VIEWS[i]; R.set(v[3] > 0); R.licht(v[3] === 2 ? 1 : 0); HU.kloTuer.rotation.y = v[3] === 3 ? -1.6 : 0; R.wasser(v[3] === 4, 1.3); R.strudel(v[3] === 3, 0.5); const m = E.setMode('day', v[2]); E.render({ ...v[1], shadow: 12 }, m); out.getContext('2d').drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
