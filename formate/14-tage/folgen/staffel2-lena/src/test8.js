import * as THREE from 'three';
import { initSerie, L } from './serie.js';
import { LENA_TAG1, addLena, makeCat } from './lena.js';
import { addHaare } from './haare.js';
import { glasses } from './optiker.js';
import { addKleid, addGuertel, buildBoutique, MX } from './kleid.js';
const K = await initSerie(8, { lena: true });
const { E, V, hideAll, place, person, head, cam, room, wpos } = K;
const ST = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.75, zaehne: 0, fliegen: 0, stink: 0, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0.25, schuhe: 'sneaker' };
const gg = () => { const g = glasses('rund', 0xd4a84a); return g; };
function mk(st, kl) { const d = addLena(person(st), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); d.userData.crumbs && (d.userData.crumbs.visible = false); d.userData.head.add(gg()); if (kl) addKleid(d, { art: kl }); return d; }
const DST = { ...ST, oberteil: 'tshirt', hose: 'boxer', flecken: 0 };
const lb = mk(DST, 'ball'), le = mk(DST, 'eng'), lt = mk(DST, 'tuell'), lh = mk(ST); addGuertel(lh);
const B = buildBoutique(E); const ZX = MX;
const LADEN = { skyTop: 0x4f96ee, skyHor: 0xd2eaff, fog: 0xdcecff, fogD: 0.0025, key: [0xfff4e6, 1.5, [0.3, 0.75, 0.8]], hemi: [0xfff6f0, 0x9a8a88, 0.85], fill: 0.3, rim: [0xfff0e0, 0.45], env: 0.55, clouds: true, stars: false, vig: 0.18, bloom: 0.07, exp: 0.88, sat: 1.12, con: 1.08 };
const DAY = { ...L.DAYROOM, exp: 1.04 };
const views = [
  ['ball_vorn', () => { room({ kakerlake: false, muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht: 'tag' }); place(lb, [0.15, 0, 0.35], 0.1, {}, 'grin', 0); return { c: { pos: V(0.15, 1.1, 2.9), target: V(0.15, 0.95, 0.35), fov: 46, shadow: 5 }, mode: DAY }; }],
  ['ball_nah', () => { room({ kakerlake: false, muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht: 'tag' }); const d = place(lb, [0.15, 0, 0.35], 0.3, {}, 'grin', 0); const h = head(d); return { c: { pos: V(h.x + 0.3, h.y - 0.25, h.z + 1.2), target: V(h.x, h.y - 0.35, h.z), fov: 42, shadow: 3 }, mode: DAY }; }],
  ['ball_seite', () => { room({ kakerlake: false, muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht: 'tag' }); place(lb, [0.15, 0, 0.35], -1.3, { walk: 1.0, amp: 0.4 }, 'grin', 0); return { c: { pos: V(0.0, 1.1, 2.7), target: V(0.15, 0.9, 0.35), fov: 46, shadow: 5 }, mode: DAY }; }],
  ['ball_hinten', () => { room({ kakerlake: false, muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht: 'tag' }); place(lb, [0.15, 0, 0.35], Math.PI - 0.3, {}, 'grin', 0); return { c: { pos: V(0.15, 1.3, 2.6), target: V(0.15, 1.0, 0.35), fov: 46, shadow: 5 }, mode: DAY }; }],
  ['eng', () => { room({ kakerlake: false, muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht: 'tag' }); place(le, [0.15, 0, 0.35], 0.3, {}, 'angst', 0); return { c: { pos: V(0.15, 1.1, 2.9), target: V(0.15, 0.95, 0.35), fov: 46, shadow: 5 }, mode: DAY }; }],
  ['tuell', () => { room({ kakerlake: false, muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht: 'tag' }); place(lt, [0.15, 0, 0.35], 0.3, {}, 'grin', 0); return { c: { pos: V(0.15, 1.2, 3.3), target: V(0.15, 0.95, 0.35), fov: 50, shadow: 5 }, mode: DAY }; }],
  ['guertel', () => { room({ kakerlake: false, muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht: 'tag' }); place(lh, [0.15, 0, 0.35], 0.2, {}, 'smug', 0); return { c: { pos: V(0.3, 1.2, 1.9), target: V(0.15, 1.05, 0.35), fov: 46, shadow: 4 }, mode: DAY }; }],
  ['laden1', () => { hideAll(); return { c: { pos: V(ZX + 1.0, 1.55, 1.6), target: V(ZX - 0.5, 1.1, -1.5), fov: 60, shadow: 6 }, mode: LADEN }; }],
  ['laden2', () => { hideAll(); return { c: { pos: V(ZX - 1.8, 1.5, -1.6), target: V(ZX + 1.0, 1.1, 1.0), fov: 60, shadow: 6 }, mode: LADEN }; }],
  ['top', () => { hideAll(); return { c: { pos: V(ZX + 2.0, 9.0, 0.01), target: V(ZX + 2.0, 0, 0), fov: 60, shadow: 6 }, mode: LADEN }; }],
  ['umk1', () => { hideAll(); return { c: { pos: V(ZX + 3.2, 1.45, 1.8), target: V(ZX + 5.0, 1.1, -1.2), fov: 56, shadow: 6 }, mode: LADEN }; }],
  ['umk2', () => { hideAll(); return { c: { pos: V(ZX + 3.0, 1.4, -1.6), target: V(ZX + 5.3, 1.1, -1.6), fov: 56, shadow: 6 }, mode: LADEN }; }],
  ['strasse', () => { hideAll(); return { c: { pos: V(ZX + 4.0, 1.55, 8.5), target: V(ZX + 0.3, 2.4, 2.4), fov: 58, shadow: 7 }, mode: L.STREET }; }],
];
window.VIEWS = views.map(([n]) => ({ name: n }));
window.renderView = async (q) => { hideAll(); const r = views[q][1](); const m = E.setMode('inside', r.mode); E.render(r.c, m); K.ox.clearRect(0, 0, K.W, K.H); K.ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
