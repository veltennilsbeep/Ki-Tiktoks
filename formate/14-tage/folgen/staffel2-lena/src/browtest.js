// Vergleich Brauen-Höhe Lena (Nils 23.12.: Brauen liegen direkt auf den Augen → höher)
import * as THREE from 'three';
import { initSerie, L } from './serie.js';
import { LENA_TAG1, addLena } from './lena.js';
import { addHaare } from './haare.js';
import { browsOf, cleanUp } from './lena_look.js';
import { glasses } from './optiker.js';
const K = await initSerie(7, { lena: true }); const { E, V, hideAll, place, head, person, room } = K;
const ST = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0, stink: 0, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.3, zaehne: 0, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0, schuhe: 'barfuss' };
const gold = () => { const g = glasses('rund', 0xd4a84a); g.traverse(o => { if (o.isMesh && o.material && !o.material.transparent) { o.material = o.material.clone(); o.material.metalness = 0.9; o.material.roughness = 0.22; o.material.color.set(0xd8ac50); } }); return g; };
const mk = (dy, gl) => { const d = addLena(person(ST), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); window.BROW_DY = dy; browsOf(d, 'neu'); cleanUp(d); if (gl) d.userData.head.add(gold()); return d; };
const DY = [-0.004, 0.003, 0.01]; const Ls = DY.map(dy => mk(dy, true)); const Ln = DY.map(dy => mk(dy, false));
const views = [];
DY.forEach((dy, i) => { for (const [nm, arr] of [['brille', Ls], ['ohne', Ln]]) views.push([`dy${Math.round(dy * 1000) + 10}_${nm}`, () => { hideAll(); room({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht: 'tag', kakerlake: false }); const d = place(arr[i], [0.15, 0, 0.35], 0.1, {}, 'neutral', 0); const h = head(d, 0.17); const side = nm === 'ohne'; return { c: { pos: side ? V(h.x + 0.62, h.y + 0.02, h.z + 0.42) : V(h.x + 0.08, h.y, h.z + 0.75), target: V(h.x, h.y - 0.02, h.z + (side ? 0.05 : 0)), fov: 36, shadow: 2 }, mode: { ...L.DAYROOM, exp: 1.04 } }; }]); });
window.VIEWS = views.map(([n]) => ({ name: n }));
window.renderView = async (q) => { const r = views[q][1](); const m = E.setMode('inside', r.mode); E.render(r.c, m); K.ox.clearRect(0, 0, K.W, K.H); K.ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
