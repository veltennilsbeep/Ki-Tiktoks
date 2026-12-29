// Prüfseite Folge 2: Zähne (gelb/Lücke, grau, weiß) am gepflegten Michael. node scripts/still.mjs zahntest.html out/zt 540 960
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { buildHuette, HL } from './huette.js';
import { makeMichael, MICHAEL_TAG0 } from './figuren.js';
const E = await createEngine(); const H = buildHuette(E);
const out = document.createElement('canvas'); out.id = 'out'; out.width = E.W; out.height = E.H; document.body.prepend(out); const ox = out.getContext('2d');
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ge = makeMichael(MICHAEL_TAG0, { bart: 'gepflegt', zaehne: 'gelb' }); ge.position.set(0, 0, 4.5); E.scene.add(ge); ge.userData.update(1.2);
const C = (p, t, fov = 30, shadow = 3) => ({ pos: V(...p), target: V(...t), fov, shadow });
ge.updateMatrixWorld(true); const MP = ge.userData.head.localToWorld(V(0, 0.085, 0.15)); const MC = (d, sx) => C([MP.x + sx, MP.y + 0.03, MP.z + d], [MP.x, MP.y + 0.02, MP.z], 30, 2);
const views = [
  ['grin', () => { ge.userData.setFace('grin'); ge.userData.setZahnFarbe('gelb'); return MC(0.6, 0.0); }],
  ['grin_open', () => { ge.userData.setFace('grin'); ge.userData.setMouthOpen(1); return MC(0.45, 0.1); }],
  ['grau', () => { ge.userData.setFace('grin'); ge.userData.setMouthOpen(1); ge.userData.setZahnFarbe('grau'); return MC(0.45, -0.1); }],
  ['weiss', () => { ge.userData.setFace('grin'); ge.userData.setMouthOpen(1); ge.userData.setZahnFarbe('weiss'); ge.userData.setZahnLuecke(true); return MC(0.5, 0.15); }],
  ['halb', () => { ge.userData.setFace('grin'); return C([0.3, 1.55, 6.4], [0, 1.5, 4.5], 34); }],
];
window.VIEWS = views.map(([n]) => ({ name: n }));
window.renderView = async (q) => { ge.userData.setFace('neutral'); ge.userData.setMouthOpen(0); const c = views[q][1](); ge.updateMatrixWorld(true); const md = E.setMode('day', HL.TAG); E.render(c, md); ox.clearRect(0, 0, E.W, E.H); ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
