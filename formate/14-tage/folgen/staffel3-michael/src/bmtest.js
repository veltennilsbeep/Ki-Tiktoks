// Prüfseite Baumarkt (Folge 9): node scripts/still.mjs bmtest.html out/bm 540 960
import { createEngine } from './engine.js';
import { buildBaumarkt, BAUM_L, einkaufswagen } from './baumarkt.js';
import { makeMichael, MICHAEL_TAG0 } from './figuren.js';
import * as THREE from 'three';
const E = await createEngine(); const { W, H } = E; const V = (...a) => new THREE.Vector3(...a);
const BM = buildBaumarkt(E); const P = (x, y, z) => BM.W(x, y, z);
const ST = { ...MICHAEL_TAG0, stink: 0, fliegen: 0, dreck: 0, haarFett: 0, bauchhaare: 0, rueckenhaare: 0 };
const mi = makeMichael(ST, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false, haare: 'scheitel', bartKurz: 1 }); E.scene.add(mi); mi.position.copy(P(-9.5, 0, -5)); mi.rotation.y = -Math.PI / 2; mi.userData.setStink(0);
const wg = einkaufswagen(); wg.position.copy(P(0, 0, 4)); E.scene.add(wg);
const HL = BAUM_L.HALLE;
const VIEWS = [
  ['total', { pos: P(0, 1.7, 7.5), target: P(0, 3, -20), fov: 50 }, HL],
  ['eingang_von_innen', { pos: P(0.5, 1.6, -2), target: P(0, 1.8, 12), fov: 48 }, HL],
  ['sanitaer', { pos: P(-12.6, 1.5, -3.2), target: P(-9.5, 1.3, -5), fov: 46 }, HL],
  ['sanitaer2', { pos: P(-8, 1.6, -5.5), target: P(-13.5, 0.8, -5), fov: 50 }, HL],
  ['farben', { pos: P(9, 1.6, -3), target: P(14, 1.6, -4), fov: 50 }, HL],
  ['gang', { pos: P(6.5, 1.6, -11), target: P(6.5, 2, -30), fov: 50 }, HL],
  ['kassen', { pos: P(-3, 1.8, 0), target: P(-7, 1.2, 6), fov: 50 }, HL],
  ['aussen', { pos: P(0, 1.8, 20), target: P(0, 4, 8), fov: 55 }, HL],
  ['dach', { pos: P(0, 1.6, -5), target: P(0, 9, -15), fov: 60 }, HL],
];
const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H; document.body.prepend(out);
window.VIEWS = VIEWS.map(([name]) => ({ name }));
window.renderView = async (i) => { const m = E.setMode('day', VIEWS[i][2]); mi.userData.update?.(1); E.render({ ...VIEWS[i][1], shadow: 18 }, m); out.getContext('2d').drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
