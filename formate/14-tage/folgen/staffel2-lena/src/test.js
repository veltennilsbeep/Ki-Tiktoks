import * as THREE from 'three';
import { initSerie, L } from './serie.js';
import { LENA_TAG1, addLena, makeCat } from './lena.js';
const K = await initSerie(1, { lena: true });
const { E, V, hideAll, place, person, head, cam, room, S } = K;
const le = addLena(person(LENA_TAG1)); const cat = makeCat(); E.scene.add(cat);
const views = [
  ['ganz', () => { room({ kakerlake: false }); le.userData.setHood(true); place(le, [0.15, 0, 0.35], -0.2, {}, 'neutral', 0); return { c: { pos: V(0.0, 1.1, 3.2), target: V(0.12, 1.0, 0.3), fov: 50, shadow: 5 }, mode: L.NIGHT }; }],
  ['nah_auf', () => { room({ kakerlake: false }); le.userData.setHood(true); const d = place(le, [0.15, 0, 0.35], -0.2, {}, 'angst', 0); const h = head(d); return { c: { pos: V(h.x - 0.2, h.y, h.z + 1.2), target: V(h.x, h.y - 0.08, h.z), fov: 42, shadow: 3 }, mode: L.NIGHT }; }],
  ['nah_ab', () => { room({ kakerlake: false }); le.userData.setHood(false); const d = place(le, [0.15, 0, 0.35], 0.3, {}, 'grin', 0); const h = head(d); return { c: { pos: V(h.x + 0.2, h.y, h.z + 1.2), target: V(h.x, h.y - 0.08, h.z), fov: 42, shadow: 3 }, mode: L.NIGHT }; }],
  ['ruecken', () => { room({ kakerlake: false }); le.userData.setHood(false); place(le, [0.15, 0, 0.35], Math.PI - 0.4, {}, 'neutral', 0); return { c: { pos: V(0.0, 1.3, 2.4), target: V(0.12, 1.1, 0.3), fov: 46, shadow: 4 }, mode: L.NIGHT }; }],
  ['kater', () => { room({ kakerlake: false }); cat.visible = true; cat.position.set(0.1, 0, 0.6); cat.rotation.y = 0.5; cat.userData.pose('sit'); return { c: { pos: V(0.4, 0.45, 1.5), target: V(0.1, 0.22, 0.6), fov: 40, shadow: 3 }, mode: L.NIGHT }; }],
  ['zimmer', () => { room({ kakerlake: false }); return { c: { pos: V(0.55, 1.75, 1.9), target: V(-0.75, 0.75, -1.3), fov: 64, shadow: 6 }, mode: L.NIGHT }; }],
  ['koerper', () => { room({ kakerlake: false }); le.userData.setHood(false); place(le, [0.15, 0, 0.35], 0.35, {}, 'neutral', 0); return { c: { pos: V(0.5, 1.2, 1.7), target: V(0.15, 0.95, 0.35), fov: 46, shadow: 4 }, mode: L.NIGHT }; }],
  ['seite', () => { room({ kakerlake: false }); le.userData.setHood(true); place(le, [0.15, 0, 0.35], -1.2, {}, 'neutral', 0); return { c: { pos: V(0.0, 1.35, 2.0), target: V(0.15, 1.1, 0.35), fov: 46, shadow: 4 }, mode: L.NIGHT }; }],
  ['zimmer_tag', () => { room({ kakerlake: false }); return { c: { pos: V(1.6, 1.6, 1.7), target: V(-0.6, 1.2, -1.6), fov: 60, shadow: 6 }, mode: L.NIGHT }; }],
];
window.VIEWS = views.map(([n]) => ({ name: n }));
window.renderView = async (q) => { hideAll(); cat.visible = false; const r = views[q][1](); const m = E.setMode('inside', r.mode); E.render(r.c, m); K.ox.clearRect(0, 0, K.W, K.H); K.ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
