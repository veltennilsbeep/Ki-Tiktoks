// Prüfseite Finale-Figuren: Noah, Jonas' Kumpel, Brösel + Mieze
import { initSerie, L } from './serie.js';
import { makeJonas } from './jonas.js';
import { makeNoah, makeFreund, makeMieze } from './finale_figuren.js';
import { makeCat } from './lena.js';
import { buildWohnzimmer, setWohn, WX } from './wohnzimmer.js';
import { buildLaden, LX } from './laeden.js';
const K = await initSerie(7, { lena: true }); const { E, V, hideAll, place, head } = K;
const WZ = buildWohnzimmer(E); const TX = LX.tanz; buildLaden(E, 'tanz', TX);
const noah = makeNoah(K.person), fr = makeFreund(K.person), jo = makeJonas(K.person);
const b = makeCat(), m = makeMieze(makeCat); E.scene.add(b, m); K.onHide.push(() => { b.visible = m.visible = false; });
const WM = { ...L.DAYROOM, skyTop: 0xf8d8b0, skyHor: 0xffe8d0, key: [0xffe8c8, 1.2, [0.1, 0.6, -0.8]], hemi: [0xfff2e4, 0xc8a888, 1.1], exp: 1.02, bloom: 0.2, vig: 0.16, clouds: false };
const PW = [WX - 0.2, 0, 0.0]; const CW = { pos: V(WX - 0.15, 1.05, 1.92), target: V(WX - 0.2, 0.92, 0.0), fov: 62, shadow: 4 };
const one = (d, ry, face) => { hideAll(); setWohn(WZ, 'morgen'); return place(d, PW, ry, {}, face, 0.3); };
const kopf = (d, ry, face, side = 0) => { const x = one(d, ry, face); const h = head(x, 0.15); return { c: { pos: V(h.x + side, h.y - 0.02, h.z + 1.0), target: V(h.x, h.y - 0.08, h.z), fov: 36, shadow: 2 }, mode: WM }; };
const views = [
  ['noah_vorne', () => { one(noah, 0.05, 'neutral'); return { c: CW, mode: WM }; }],
  ['noah_kopf', () => kopf(noah, 0.0, 'grin')],
  ['noah_kopf34', () => kopf(noah, 0.55, 'neutral', 0.1)],
  ['freund_vorne', () => { one(fr, 0.05, 'smug'); return { c: CW, mode: WM }; }],
  ['freund_kopf', () => kopf(fr, 0.0, 'smug')],
  ['freund_kopf34', () => kopf(fr, -0.55, 'grin', -0.1)],
  ['drei', () => { hideAll(); setWohn(WZ, 'morgen'); place(fr, [WX - 0.85, 0, -0.1], 0.35, {}, 'smug', 0); place(jo, [WX - 0.2, 0, -0.25], 0.05, {}, 'smug', 0); place(noah, [WX + 0.45, 0, -0.1], -0.3, {}, 'neutral', 0); return { c: { pos: V(WX - 0.2, 1.1, 1.95), target: V(WX - 0.2, 0.95, -0.2), fov: 70, shadow: 4 }, mode: WM }; }],
  ['katzen', () => { hideAll(); b.visible = m.visible = true; for (const [c, x, ry] of [[b, -0.12, 0.5], [m, 0.12, -0.5]]) { c.position.set(TX + x, 0.12, 3.6); c.rotation.set(0, ry, 0); c.userData.pose('sit', 0); } m.scale.setScalar(0.92); return { c: { pos: V(TX + 0.1, 0.75, 5.6), target: V(TX, 0.35, 3.6), fov: 32, shadow: 3 }, mode: { ...L.STREET, exp: 0.95 } }; }],
  ['katzen_nah', () => { hideAll(); b.visible = m.visible = true; for (const [c, x, ry] of [[b, -0.14, 0.5], [m, 0.14, -0.5]]) { c.position.set(TX + x, 0.12, 3.6); c.rotation.set(0, ry, 0); c.userData.pose('sit', 0); } m.scale.setScalar(0.92); return { c: { pos: V(TX, 0.45, 4.45), target: V(TX, 0.3, 3.6), fov: 34, shadow: 2 }, mode: { ...L.STREET, exp: 0.95 } }; }],
];
window.VIEWS = views.map(([n]) => ({ name: n }));
window.renderView = async (q) => { const r = views[q][1](); const md = E.setMode('inside', r.mode); E.render(r.c, md); K.ox.clearRect(0, 0, K.W, K.H); K.ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
