// Prüfseite F12: Lena ohne Make-up / Clown / schön + Kontur (slim) – vorne, ¾, halbnah
import { initSerie, L } from './serie.js';
import { LENA_TAG1, addLena } from './lena.js';
import { addHaare } from './haare.js';
import { browsOf, cleanUp } from './lena_look.js';
import { glasses } from './optiker.js';
import { addMakeup } from './lena_outfit.js';
const K = await initSerie(12, { lena: true });
const { E, V, hideAll, place, person, head, room } = K;
const LN = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0, stink: 0, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0, zaehne: 0, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0, schuhe: 'sneaker', buckel: 0 };
const gold = () => { const g = glasses('rund', 0xd4a84a); g.traverse(o => { if (o.isMesh && o.material && !o.material.transparent) { o.material = o.material.clone(); o.material.metalness = 0.9; o.material.roughness = 0.22; o.material.color.set(0xd8ac50); } }); return g; };
const mk = (st = LN) => { const d = addLena(person(st), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); d.userData.head.add(gold()); addMakeup(d); return d; };
const A = mk(), B = mk(), C = mk({ ...LN, blass: 0.1 }); B.userData.makeupSet('clown'); C.userData.makeupSet('schoen'); C.userData.slim(true);
const P = [0.15, 0, 0.35]; const DAY = { ...L.DAYROOM, exp: 1.04 };
const views = [];
for (const [n, d] of [['ohne', A], ['clown', B], ['schoen', C]]) for (const [vn, ry, dist, y] of [['vorne', 0, 0.95, 0.16], ['dreiv', 0.6, 0.95, 0.16], ['halbnah', 0.15, 1.9, 0.0]])
  views.push([n + '_' + vn, () => { hideAll(); room({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht: 'tag', kakerlake: false }); const x = place(d, P, ry, {}, 'grin', 0); const h = head(x, y); return { c: { pos: V(h.x, h.y, h.z + dist), target: V(h.x, h.y - 0.02, h.z), fov: 36, shadow: 2 }, mode: DAY }; }]);
window.VIEWS = views.map(([n]) => ({ name: n }));
window.renderView = async (q) => { const r = views[q][1](); const m = E.setMode('inside', r.mode); E.render(r.c, m); K.ox.clearRect(0, 0, K.W, K.H); K.ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
