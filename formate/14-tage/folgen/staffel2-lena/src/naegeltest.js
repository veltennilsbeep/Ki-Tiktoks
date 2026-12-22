import * as THREE from 'three';
// Probebilder für Nils: Lenas Nägel in allen Zuständen (Handrücken + Halbnah)
import { initSerie, L } from './serie.js';
import { LENA_TAG1, addLena } from './lena.js';
import { addHaare } from './haare.js';
import { browsOf, cleanUp } from './lena_look.js';
import { addNails } from './naegel.js';
const K = await initSerie(7, { lena: true });
const { E, V, hideAll, place, person, wpos, room } = K;
const LN = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0, stink: 0, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.75, zaehne: 0, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0.25, naegel: 0 };
const STILE = ['angekaut', 'geschnitten', 'lack', 'verschmiert', 'gel'];
const L5 = STILE.map(st => { const d = addLena(person(LN), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); addNails(d, st); return d; });
const P = [0.15, 0, 0.35]; const DAY = { ...L.DAYROOM, exp: 1.04 };
function showHand(d, t) { const U = d.userData; U.arms[0].rotation.set(-1.2, 0, -0.3); U.elbows[0].rotation.set(-1.0, 0, 0); d.updateMatrixWorld(true);
  const h = U.hands[0]; const pq = new THREE.Quaternion(); h.parent.getWorldQuaternion(pq); const tq = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI - 0.25, 0.15, 0)); h.quaternion.copy(pq.invert().multiply(tq)); d.updateMatrixWorld(true); }
const views = [];
STILE.forEach((st, i) => { views.push([st + '_hand', () => { room({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht: 'tag', kakerlake: false }); const d = place(L5[i], P, 0, {}, 'grin', 0); showHand(d); const h = wpos(d.userData.hands[0], [0, -0.08, 0]); return { c: { pos: V(h.x + 0.02, h.y + 0.02, h.z + 0.3), target: h, fov: 34, shadow: 2 }, mode: DAY }; }]); });
views.push(['gel_halbnah', () => { room({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht: 'tag', kakerlake: false }); const d = place(L5[4], P, 0, {}, 'grin', 0); showHand(d); const h = wpos(d.userData.hands[0], [0, -0.05, 0]); return { c: { pos: V(h.x + 0.1, h.y + 0.1, h.z + 0.85), target: h.clone().add(V(-0.05, 0.1, 0)), fov: 40, shadow: 2 }, mode: DAY }; }]);
window.VIEWS = views.map(([n]) => ({ name: n }));
window.renderView = async (q) => { hideAll(); const r = views[q][1](); const m = E.setMode('inside', r.mode); E.render(r.c, m); K.ox.clearRect(0, 0, K.W, K.H); K.ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
