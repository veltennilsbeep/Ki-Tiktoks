// Vergleichsbilder Lenas Haare: alt (lang) / neu offen / Dutt – vorne, Seite, hinten, halbnah
import * as THREE from 'three';
import { initSerie, L } from './serie.js';
import { LENA_TAG1, addLena } from './lena.js';
import { addHaare } from './haare.js';
const K = await initSerie(6, { lena: true });
const { E, V, hideAll, place, person, head, room } = K;
const LN = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0, stink: 0, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.75, zaehne: 0, brille: 'keine' };
const alt = addLena(person(LN), { hood: false, chip: false, schuppen: false }); alt.userData.hairBack.scale.set(1.05, 0.78, 1.05); alt.userData.hairBack.position.y = 0.04;
const neu = addLena(person({ ...LN, frisur: 'ohne' }), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(neu, { stil: 'offen', farbe: 0xd6a24a });
const dutt = addLena(person({ ...LN, frisur: 'ohne' }), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(dutt, { stil: 'dutt', farbe: 0xd6a24a }); if (location.search.includes('dbg')) dutt.userData.haare.children.forEach((m, i) => { if (i === 0) m.material = new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.DoubleSide }); else m.visible = false; });
const P = [0.15, 0, 0.35]; const DAY = { ...L.DAYROOM, exp: 1.04 };
const shot = (d, ry, dist, side, up = 0, fov = 34) => () => { room({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht: 'tag', kakerlake: false }); const x = place(d, P, ry, {}, 'neutral', 0); const h = head(x, 0.16); return { c: { pos: V(h.x + side, h.y + up, h.z + dist), target: V(h.x, h.y - 0.02 - up * 0.3, h.z), fov, shadow: 2 }, mode: DAY }; };
const views = [];
for (const [n, d] of [['alt', alt], ['neu', neu], ['dutt', dutt]]) views.push([n + '_vorne', shot(d, 0, 1.05, 0)], [n + '_seite', shot(d, Math.PI / 2, 1.0, 0)], [n + '_hinten', shot(d, Math.PI, 1.0, 0, 0.05)], [n + '_dreiv', shot(d, 0.6, 1.15, 0.1, 0.06)], [n + '_halbnah', shot(d, 0.25, 1.9, 0.1, -0.2, 40)], [n + '_dreiv_hinten', shot(d, 2.4, 1.1, 0.0, 0.08)]);
window.VIEWS = views.map(([n]) => ({ name: n }));
window.renderView = async (q) => { hideAll(); const r = views[q][1](); const m = E.setMode('inside', r.mode); E.render(r.c, m); K.ox.clearRect(0, 0, K.W, K.H); K.ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
