// Prüfseite Figuren Staffel 3: node scripts/still.mjs figurentest.html out/fig 540 960
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { buildHuette, HL } from './huette.js';
import { makeMichael, MICHAEL_BUERO, makeSteffi, makeGuenther, pose } from './figuren.js';
const E = await createEngine(); const H = buildHuette(E);
const out = document.createElement('canvas'); out.id = 'out'; out.width = E.W; out.height = E.H; document.body.prepend(out); const ox = out.getContext('2d');
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mi = makeMichael(); mi.position.set(0, 0, 4.5); E.scene.add(mi); mi.userData.update(1.2);
const bu = makeMichael(MICHAEL_BUERO, { buero: true }); bu.position.set(0, 0, 4.5); E.scene.add(bu);
const st = makeSteffi(); st.position.set(0, 0, 4.5); E.scene.add(st); 
const gu = makeGuenther(); gu.position.set(0, 0, 4.5); E.scene.add(gu);
const all = [mi, bu, st, gu]; const only = (...o) => all.forEach(a => a.visible = o.includes(a));
const C = (p, t, fov = 35, shadow = 5) => ({ pos: V(...p), target: V(...t), fov, shadow });
const views = [
  ['michael_vorne', () => { only(mi); mi.rotation.y = 0; return C([0, 1.25, 8.2], [0, 1.05, 4.5], 32); }],
  ['michael_dreiviertel', () => { only(mi); mi.rotation.y = 0.6; return C([0, 1.4, 6.6], [0, 1.25, 4.5], 34); }],
  ['michael_seite', () => { only(mi); mi.rotation.y = Math.PI / 2; return C([0, 1.25, 8.2], [0, 1.05, 4.5], 32); }],
  ['michael_hinten', () => { only(mi); mi.rotation.y = Math.PI; return C([0, 1.25, 8.2], [0, 1.05, 4.5], 32); }],
  ['michael_gesicht', () => { only(mi); mi.rotation.y = 0.15; mi.userData.setFace('grin'); return C([0, 1.62, 5.75], [0, 1.52, 4.5], 30, 3); }],
  ['buero', () => { only(bu); bu.rotation.y = 0.3; return C([0, 1.3, 7.6], [0, 1.1, 4.5], 32); }],
  ['steffi_vorne', () => { only(st); st.rotation.y = 0.2; return C([0, 1.25, 8.0], [0, 1.05, 4.5], 32); }],
  ['steffi_gesicht', () => { only(st); st.rotation.y = 0.25; return C([0, 1.62, 5.7], [0, 1.55, 4.5], 30, 3); }],
  ['guenther', () => { only(gu); gu.rotation.y = 0.35; gu.userData.setPose('sitz'); return C([0, 0.5, 5.9], [0, 0.32, 4.5], 34, 3); }],
  ['guenther_seite', () => { only(gu); gu.rotation.y = 1.9; return C([0, 0.55, 5.9], [0, 0.3, 4.5], 34, 3); }],
  ['gruppe', () => { only(mi, st, gu); mi.rotation.y = 0.35; st.position.set(1.0, 0, 4.4); st.rotation.y = -0.4; gu.position.set(-0.55, 0, 4.9); gu.rotation.y = 0.3; const c = C([0.2, 1.3, 9.3], [0.2, 0.95, 4.5], 34, 6); return c; }],
];
window.VIEWS = views.map(([n]) => ({ name: n }));
window.renderView = async (q) => { mi.userData.setFace('neutral'); st.position.set(0, 0, 4.5); gu.position.set(0, 0, 4.5); const c = views[q][1](); all.forEach(a => a.updateMatrixWorld(true)); const md = E.setMode('day', HL.TAG); E.render(c, md); ox.clearRect(0, 0, E.W, E.H); ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
