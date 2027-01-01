// Prüfseite Mall (Folge 7): node scripts/still.mjs malltest.html out/mall 540 960
import { createEngine } from './engine.js';
import { buildMall, MALL_L } from './mall.js';
import { makeMichael, MICHAEL_TAG0 } from './figuren.js';
import * as THREE from 'three';
const E = await createEngine(); const { W, H } = E; const V = (...a) => new THREE.Vector3(...a);
const MA = buildMall(E); const X = MA.X; const P = (x, y, z) => V(X + x, y, z);
const ST = { ...MICHAEL_TAG0, stink: 0, fliegen: 0, dreck: 0, haarFett: 0, bauchhaare: 0, rueckenhaare: 0 };
const mi = makeMichael(ST, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false, haare: 'scheitel', bartKurz: 1 }); E.scene.add(mi); mi.position.copy(P(0, 0, 2)); mi.userData.setStink(0);
MA.setTreppe(1.3); MA.dreh.userData.setDreh(0.4);
const VIEWS = [
  ['halle_total', { pos: P(0, 1.7, 9), target: P(0, 3, -20), fov: 50 }, MALL_L.HALLE],
  ['halle_oben', { pos: P(-5, 6.4, 8), target: P(1, 3, -18), fov: 55 }, MALL_L.HALLE],
  ['michael_halle', { pos: P(0.4, 1.6, 5.2), target: P(0, 1.2, 2), fov: 40 }, MALL_L.HALLE],
  ['zum_eingang', { pos: P(0, 1.7, -8), target: P(0, 2.5, 20), fov: 50 }, MALL_L.HALLE],
  ['rolltreppe', { pos: P(3, 1.8, -2.5), target: P(-0.7, 2.2, -9), fov: 46 }, MALL_L.HALLE],
  ['dach', { pos: P(0, 1.6, 0), target: P(0, 12, -10), fov: 60 }, MALL_L.HALLE],
  ['aussen', { pos: P(0, 1.8, 22), target: P(0, 4, 8), fov: 50 }, MALL_L.PLATZ],
  ['aussen_gegen', { pos: P(0, 1.8, 14), target: P(0, 4, 40), fov: 50 }, MALL_L.PLATZ],
  ['drehtuer', { pos: P(1.5, 1.7, 14), target: P(0, 1.3, 10), fov: 44 }, MALL_L.PLATZ],
  ['laden', { pos: MA.LW(0.5, 1.6, -0.5), target: MA.LW(-1.5, 1.2, -7), fov: 50 }, MALL_L.LADEN],
  ['laden_kasse', { pos: MA.LW(0.2, 1.6, -1.0), target: MA.LW(2.4, 1.2, -2.2), fov: 50 }, MALL_L.LADEN],
  ['laden_raus', { pos: MA.LW(-1, 1.6, -6), target: MA.LW(1, 1.5, 3), fov: 50 }, MALL_L.LADEN],
  ['laden_schuhe', { pos: MA.LW(-0.5, 1.5, -2.0), target: MA.LW(-3.9, 1.0, -2.4), fov: 46 }, MALL_L.LADEN],
  ['laden_spiegel', { pos: MA.LW(0.2, 1.6, -3.5), target: MA.LW(1.6, 1.2, -7.5), fov: 46 }, MALL_L.LADEN],
  ['vogel', { pos: P(-30, 40, 50), target: P(0, 0, 0), fov: 50 }, MALL_L.PLATZ],
];
const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H; document.body.prepend(out);
window.VIEWS = VIEWS.map(([name]) => ({ name }));
window.renderView = async (i) => { const m = E.setMode('day', VIEWS[i][2]); mi.userData.update?.(1); E.render({ ...VIEWS[i][1], shadow: 18 }, m); out.getContext('2d').drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
