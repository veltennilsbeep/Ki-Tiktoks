// Vergleichsbilder für Nils: Lenas End-Look mit Dutt (ohne Brille = Kontaktlinsen), vorne / ¾ / Seite / hinten / halbnah
import { initSerie, L } from './serie.js';
import { LENA_TAG1, addLena } from './lena.js';
import { addHaare } from './haare.js';
import { browsOf, cleanUp } from './lena_look.js';
const K = await initSerie(7, { lena: true });
const { E, V, hideAll, place, person, head, room } = K;
const LN = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0, stink: 0, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.75, zaehne: 0, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0.25 };
const d = addLena(person(LN), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'dutt', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d);
const P = [0.15, 0, 0.35]; const DAY = { ...L.DAYROOM, exp: 1.04 };
const shot = (ry, dist, side, up = 0, fov = 34) => () => { room({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht: 'tag', kakerlake: false }); const x = place(d, P, ry, {}, 'grin', 0); const h = head(x, 0.16); return { c: { pos: V(h.x + side, h.y + up, h.z + dist), target: V(h.x, h.y - 0.02 - up * 0.3, h.z), fov, shadow: 2 }, mode: DAY }; };
const views = [['vorne', shot(0, 1.05, 0)], ['dreiv', shot(0.6, 1.15, 0.1, 0.06)], ['seite', shot(Math.PI / 2, 1.0, 0)], ['hinten', shot(Math.PI, 1.0, 0, 0.05)], ['dreiv_hinten', shot(2.4, 1.1, 0, 0.08)], ['halbnah', shot(0.25, 1.9, 0.1, -0.2, 40)]];
window.VIEWS = views.map(([n]) => ({ name: n }));
window.renderView = async (q) => { hideAll(); const r = views[q][1](); const m = E.setMode('inside', r.mode); E.render(r.c, m); K.ox.clearRect(0, 0, K.W, K.H); K.ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
