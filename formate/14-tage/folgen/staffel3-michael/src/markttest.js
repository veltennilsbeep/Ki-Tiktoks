// Prüfseite Wochenmarkt + Dorfleute: node scripts/still.mjs markttest.html out/mt 540 960
import { createEngine } from './engine.js';
import { buildMarkt, MARKT_L } from './markt.js';
import { makeMichael, MICHAEL_TAG0, makeGuenther } from './figuren.js';
import { makeFrau, makeMann, makeKind, schuerze, kochmuetze, sonnenhut, kamera, handtasche, muetze, hawaii } from './dorfleute.js';
import * as THREE from 'three';
const E = await createEngine(); const { W, H } = E; const V = (...a) => new THREE.Vector3(...a);
const MK = buildMarkt(E);
const ST3 = { ...MICHAEL_TAG0, stink: 0, fliegen: 0, dreck: 0, haarFett: 0, bauchhaare: 0, rueckenhaare: 0 };
const mi = makeMichael(ST3, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false }); E.scene.add(mi); mi.position.set(0, 0, 1.5); mi.userData.setStink(0); mi.userData.setBartGlanz?.(1);
const mf = makeFrau({ shirtFarbe: '#c86a4a', oberteil: 'bluse', hose: 'jeans', bauch: 0.35 }, { haar: 0x9a9690, stil: 'dutt', alt: 0.8 }); schuerze(mf, 0x2a7a4a); E.scene.add(mf); mf.position.set(6.8, 0, -1.3);
const oma = makeFrau({ shirtFarbe: '#8a6aa8', oberteil: 'bluse', hose: 'anzug', bauch: 0.3 }, { haar: 0xd8d4cc, stil: 'dutt', alt: 1 }); E.scene.add(oma); oma.position.set(-1.2, 0, 4.2);
const koch = makeMann({ shirtFarbe: '#f8f8f4', oberteil: 'hemd', hose: 'anzug', bauch: 0.5, haarFarbe: 0x2a1a10 }, { schnurrbart: 0x2a1a10 }); kochmuetze(koch); E.scene.add(koch); koch.position.set(1.2, 0, 4.2);
const tou = makeMann({ shirtFarbe: '#f08a2a', oberteil: 'hemd', hose: 'jeans', bauch: 0.6, haarFarbe: 0xd8b060 }); sonnenhut(tou); kamera(tou); E.scene.add(tou); tou.position.set(2.4, 0, 4.4);
const k1 = makeKind({ shirtFarbe: '#2a8ad8', oberteil: 'hoodie' }); E.scene.add(k1); k1.position.set(-0.4, 0, 3.6);
const k2 = makeKind({ shirtFarbe: '#e85a9a', oberteil: 'bluse' }, { maedchen: true }); E.scene.add(k2); k2.position.set(0.3, 0, 3.6);
const ba = makeMann({ shirtFarbe: '#f4f4f0', oberteil: 'hemd', hose: 'jeans', bauch: 0.4, frisur: 'mittelscheitel', haarFarbe: 0x6a4a2a }); muetze(ba); schuerze(ba, 0xf4ecdc); E.scene.add(ba); ba.position.set(-7.1, 0, -1.3);
const gu = makeGuenther(); E.scene.add(gu); gu.position.set(0.9, 0.86, 2.4);
for (const d of [mf, oma, koch, tou, k1, k2, ba]) d.rotation.y = 0;
const T = MARKT_L.TAG;
const VIEWS = [
  ['total_sued', { pos: V(0, 3.2, 16), target: V(0, 1.6, -4), fov: 50 }],
  ['michael_stand', { pos: V(0.4, 1.6, 6.2), target: V(0, 1.1, 2), fov: 40 }],
  ['leute', { pos: V(0.5, 1.4, 7.6), target: V(0.4, 1.0, 4), fov: 42 }],
  ['nah_frauen', { pos: V(5.8, 1.6, 1.6), target: V(6.8, 1.45, -1.3), fov: 36 }],
  ['baecker', { pos: V(-6.2, 1.5, 3.2), target: V(-7.0, 1.2, -0.5), fov: 42 }],
  ['blick_nord', { pos: V(0, 1.7, 8), target: V(0, 4, -40), fov: 50 }],
  ['blick_west', { pos: V(10, 1.7, 0), target: V(-40, 3, 0), fov: 50 }],
  ['blick_ost', { pos: V(-10, 1.7, 3), target: V(40, 3, 0), fov: 50 }],
  ['blick_sued', { pos: V(0, 1.7, -6), target: V(10, 3, 40), fov: 50 }],
  ['oben', { pos: V(-25, 22, 30), target: V(0, 0, 0), fov: 50 }],
];
const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H; document.body.prepend(out);
window.VIEWS = VIEWS.map(([name]) => ({ name }));
window.renderView = async (i) => { const m = E.setMode('day', T); for (const d of [mi, mf, oma, koch, tou, k1, k2, ba]) d.userData.update?.(1); E.render({ ...VIEWS[i][1], shadow: VIEWS[i][1].shadow ?? 14 }, m); out.getContext('2d').drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
