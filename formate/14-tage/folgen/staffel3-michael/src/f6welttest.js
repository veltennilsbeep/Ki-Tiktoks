// Prüfseite Folge 6 Welten: node scripts/still.mjs f6welttest.html out/w6 540 960
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { buildMarkt, MARKT_L } from './markt.js';
import { buildLandstrasse, LAND_L } from './bus.js';
import { buildSalon } from './salon.js';
import { makeMichael, MICHAEL_TAG0 } from './figuren.js';
const E = await createEngine(); const V = (...a) => new THREE.Vector3(...a);
const out = document.createElement('canvas'); out.id = 'out'; out.width = E.W; out.height = E.H; document.body.prepend(out); const ox = out.getContext('2d');
const MK = buildMarkt(E); const SA = buildSalon(E, MK); const LS = buildLandstrasse(E, { x: 400 });
const ST = { ...MICHAEL_TAG0, stink: 0, fliegen: 0, dreck: 0, haarFett: 0, bauchhaare: 0, rueckenhaare: 0 };
const mi = makeMichael(ST, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false }); E.scene.add(mi); mi.userData.setStink(0);
const X = LS.X; const C = (p, t, fov = 44, shadow = 8) => ({ pos: V(...p), target: V(...t), fov, shadow });
const bus = LS.bus;
const views = [
  ['land_total', () => { LS.root.visible = true; MK.root.visible = false; bus.position.set(1.6, 0, -2); mi.position.set(X + 4.6, 0.12, 0.5); mi.rotation.y = -Math.PI / 2; return [C([X + 7.5, 2.0, 12], [X + 2, 1.4, -2], 46, 14), LAND_L.TAG]; }],
  ['land_haltestelle', () => { LS.root.visible = true; MK.root.visible = false; bus.position.set(1.6, 0, -40); mi.position.set(X + 4.8, 0.12, 0.2); mi.rotation.y = -1.3; return [C([X + 1.5, 1.6, 4.5], [X + 5.2, 1.2, 0], 44, 8), LAND_L.TAG]; }],
  ['bus_front', () => { LS.root.visible = true; MK.root.visible = false; bus.position.set(1.6, 0, -6); bus.userData.setTuer(1); return [C([X - 1.5, 1.5, -18], [X + 1.6, 1.5, -6], 44, 12), LAND_L.TAG]; }],
  ['bus_tuer', () => { LS.root.visible = true; MK.root.visible = false; bus.position.set(1.6, 0, 0); bus.userData.setTuer(1); mi.position.set(X + 3.05, 0.55 + 0.0, -4.55); mi.rotation.y = -Math.PI / 2; return [C([X + 5.6, 1.6, -3.0], [X + 2.4, 1.5, -4.6], 42, 6), LAND_L.TAG]; }],
  ['bus_innen', () => { LS.root.visible = true; MK.root.visible = false; bus.position.set(1.6, 0, 0); bus.userData.setTuer(1); mi.position.set(X + 2.7, 1.0, -4.55); mi.rotation.y = -Math.PI / 2; return [C([X + 1.0, 2.0, -1.8], [X + 1.6, 1.6, -5.0], 50, 6), LAND_L.TAG]; }],
  ['salon_aussen', () => { LS.root.visible = false; MK.root.visible = true; const p = SA.W(0, 0, 4.5); mi.position.copy(p); mi.rotation.y = 0; return [C([SA.W(0, 0, 11).x + 1.5, 1.8, SA.W(0, 0, 11).z], [SA.W(0, 1.6, 0).x, 1.6, SA.W(0, 0, 0).z], 46, 10), MARKT_L.TAG]; }],
  ['salon_innen_gesicht', () => { LS.root.visible = false; MK.root.visible = true; const p = SA.W(0.6, 0.0, -0.4); mi.position.copy(p); mi.position.y = 0.1; mi.rotation.y = SA.RY(Math.PI / 2); const c = SA.W(2.5, 1.55, -0.3), t = SA.W(0.6, 1.35, -0.4); return [C(c.toArray(), t.toArray(), 40, 4), { ...MARKT_L.TAG, hemi: [0xfff4ea, 0x9a8a78, 1.2], exp: 1.1 }]; }],
  ['salon_innen_total', () => { LS.root.visible = false; MK.root.visible = true; const p = SA.W(0.6, 0.0, -0.4); mi.position.copy(p); mi.position.y = 0.1; mi.rotation.y = SA.RY(Math.PI / 2); const c = SA.W(-2.2, 1.9, 2.2), t = SA.W(0.8, 1.1, -0.8); return [C(c.toArray(), t.toArray(), 52, 6), { ...MARKT_L.TAG, hemi: [0xfff4ea, 0x9a8a78, 1.2], exp: 1.1 }]; }],
  ['salon_blick_raus', () => { LS.root.visible = false; MK.root.visible = true; mi.position.set(0, -50, 0); const c = SA.W(0.5, 1.6, -2.0), t = SA.W(0, 1.5, 3); return [C(c.toArray(), t.toArray(), 50, 6), { ...MARKT_L.TAG, hemi: [0xfff4ea, 0x9a8a78, 1.2], exp: 1.1 }]; }],
];
window.VIEWS = views.map(([n]) => ({ name: n }));
window.renderView = async (q) => { const [c, mode] = views[q][1](); E.scene.updateMatrixWorld(true); const md = E.setMode('day', mode); E.render(c, md); ox.clearRect(0, 0, E.W, E.H); ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
