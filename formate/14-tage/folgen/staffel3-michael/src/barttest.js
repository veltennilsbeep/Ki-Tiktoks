// Prüfseite Folge 1: wilder Bart vs. gepflegter Vollbart. node scripts/still.mjs barttest.html out/bt 540 960
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { buildHuette, HL } from './huette.js';
import { makeMichael, MICHAEL_TAG0 } from './figuren.js';
const E = await createEngine(); const H = buildHuette(E);
const out = document.createElement('canvas'); out.id = 'out'; out.width = E.W; out.height = E.H; document.body.prepend(out); const ox = out.getContext('2d');
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const wi = makeMichael(); const ge = makeMichael(MICHAEL_TAG0, { bart: 'gepflegt' }); for (const m of [wi, ge]) { m.position.set(0, 0, 4.5); E.scene.add(m); m.userData.update(1.2); }
const C = (p, t, fov = 30, shadow = 3) => ({ pos: V(...p), target: V(...t), fov, shadow });
const views = [
  ['wild_gesicht', () => { wi.visible = true; ge.visible = false; wi.rotation.y = 0.15; return C([0, 1.6, 6.15], [0, 1.5, 4.5]); }],
  ['gepflegt_gesicht', () => { wi.visible = false; ge.visible = true; ge.rotation.y = 0.15; ge.userData.setBartGlanz(0); return C([0, 1.6, 6.15], [0, 1.5, 4.5]); }],
  ['gepflegt_oel_grin', () => { wi.visible = false; ge.visible = true; ge.rotation.y = 0.35; ge.userData.setFace('grin'); ge.userData.setBartGlanz(1); return C([0, 1.6, 6.15], [0, 1.5, 4.5]); }],
  ['gepflegt_seite', () => { wi.visible = false; ge.visible = true; ge.rotation.y = Math.PI / 2; ge.userData.setFace('neutral'); return C([0, 1.6, 6.15], [0, 1.5, 4.5]); }],
  ['gepflegt_dreiviertel', () => { wi.visible = false; ge.visible = true; ge.rotation.y = -0.7; return C([0, 1.6, 6.15], [0, 1.5, 4.5]); }],
  ['gepflegt_funde', () => { wi.visible = false; ge.visible = true; ge.rotation.y = 0.1; ge.userData.bartFunde.visible = true; return C([0, 1.6, 6.0], [0, 1.5, 4.5]); }],
  ['gepflegt_ganz', () => { wi.visible = false; ge.visible = true; ge.rotation.y = 0.2; ge.userData.bartFunde.visible = false; return C([0, 1.25, 8.2], [0, 1.05, 4.5], 32, 5); }],
];
window.VIEWS = views.map(([n]) => ({ name: n }));
window.renderView = async (q) => { ge.userData.setFace('neutral'); const c = views[q][1](); [wi, ge].forEach(a => a.updateMatrixWorld(true)); const md = E.setMode('day', HL.TAG); E.render(c, md); ox.clearRect(0, 0, E.W, E.H); ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
