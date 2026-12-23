// Prüfseite Jonas (Nils 23.12.): Figur vorne/¾/Seite/hinten/Kopf + Papp-Jonas im Wohnzimmer
import { initSerie, L } from './serie.js';
import { makeJonas, makePappJonas } from './jonas.js';
import { buildLaden, LX } from './laeden.js';
import { buildWohnzimmer, setWohn, WX } from './wohnzimmer.js';
const K = await initSerie(7, { lena: true });
const { E, V, hideAll, place, head } = K;
const TX = LX.tanz; buildLaden(E, 'tanz', TX); const WZ = buildWohnzimmer(E);
const j = makeJonas(K.person); const papp = makePappJonas(K); E.scene.add(papp); papp.visible = false; const pappK = papp, pappG = papp;
const SAAL = { ...L.SHOP, exp: 0.95, bloom: 0.12 }; const WMORGEN = { ...L.DAYROOM, skyTop: 0xf8d8b0, skyHor: 0xffe8d0, key: [0xffe8c8, 1.2, [0.1, 0.6, -0.8]], hemi: [0xfff2e4, 0xc8a888, 1.1], exp: 1.02, bloom: 0.2, vig: 0.16, clouds: false };
const P = [TX, 0, 0.2]; const PW = [WX - 0.2, 0, 0.0];
const views = [];
const J = (ry, face = 'smug', ps = {}) => { hideAll(); pappK.visible = pappG.visible = false; return place(j, P, ry, ps, face, 0.3); };
const JW = (ry) => { hideAll(); setWohn(WZ, 'morgen'); pappK.visible = pappG.visible = false; return place(j, PW, ry, {}, 'smug', 0.3); };
const CW = { pos: V(WX - 0.15, 1.05, 1.92), target: V(WX - 0.2, 0.92, 0.0), fov: 62, shadow: 4 };
views.push(['jonas_vorne', () => { JW(0.05); return { c: CW, mode: WMORGEN }; }]);
views.push(['jonas_dreiviertel', () => { JW(0.6); return { c: CW, mode: WMORGEN }; }]);
views.push(['jonas_seite', () => { JW(Math.PI / 2); return { c: CW, mode: WMORGEN }; }]);
views.push(['jonas_hinten', () => { JW(Math.PI); return { c: CW, mode: WMORGEN }; }]);
views.push(['jonas_kopf', () => { const d = J(0.0); const h = head(d, 0.15); return { c: { pos: V(h.x, h.y - 0.02, h.z + 1.05), target: V(h.x, h.y - 0.08, h.z), fov: 36, shadow: 2 }, mode: SAAL }; }]);
views.push(['jonas_kopf_34', () => { const d = J(0.55); const h = head(d, 0.15); return { c: { pos: V(h.x + 0.1, h.y - 0.02, h.z + 1.05), target: V(h.x, h.y - 0.08, h.z), fov: 36, shadow: 2 }, mode: SAAL }; }]);
views.push(['papp_wohnzimmer', () => { hideAll(); setWohn(WZ, 'morgen'); papp.visible = true; papp.position.set(WX - 0.3, 0, -0.3); papp.rotation.set(0, 0.15, 0); return { c: { pos: V(WX - 0.1, 1.1, 1.9), target: V(WX - 0.3, 0.95, -0.3), fov: 60, shadow: 4 }, mode: WMORGEN }; }]);
views.push(['papp_nah', () => { hideAll(); setWohn(WZ, 'morgen'); papp.visible = true; papp.position.set(WX - 0.3, 0, -0.3); papp.rotation.set(0, 0.15, 0); return { c: { pos: V(WX - 0.2, 1.55, 0.7), target: V(WX - 0.3, 1.45, -0.3), fov: 40, shadow: 3 }, mode: WMORGEN }; }]);
views.push(['papp_schraeg', () => { hideAll(); setWohn(WZ, 'morgen'); papp.visible = true; papp.position.set(WX - 0.3, 0, -0.3); papp.rotation.set(0, 1.0, 0); return { c: { pos: V(WX + 0.4, 1.2, 1.8), target: V(WX - 0.3, 0.95, -0.3), fov: 58, shadow: 4 }, mode: WMORGEN }; }]);
for (const f of ['smug', 'neutral', 'sad']) views.push(['kopf_' + f, () => { const d = J(0.0, f); const h = head(d, 0.15); return { c: { pos: V(h.x, h.y - 0.02, h.z + 1.05), target: V(h.x, h.y - 0.08, h.z), fov: 36, shadow: 2 }, mode: SAAL }; }]);
for (const [nm, pp] of [['K', () => pappK], ['G', () => pappG]]) {
  views.push(['papp' + nm + '_wz', () => { hideAll(); setWohn(WZ, 'morgen'); pappK.visible = pappG.visible = false; const q = pp(); q.visible = true; q.position.set(WX - 0.3, 0, -0.3); q.rotation.set(0, 0.15, 0); return { c: { pos: V(WX - 0.1, 1.1, 1.9), target: V(WX - 0.3, 0.95, -0.3), fov: 60, shadow: 4 }, mode: WMORGEN }; }]);
  views.push(['papp' + nm + '_nah', () => { hideAll(); setWohn(WZ, 'morgen'); pappK.visible = pappG.visible = false; const q = pp(); q.visible = true; q.position.set(WX - 0.3, 0, -0.3); q.rotation.set(0, 0.15, 0); return { c: { pos: V(WX - 0.22, 1.5, 0.75), target: V(WX - 0.3, 1.35, -0.3), fov: 44, shadow: 3 }, mode: WMORGEN }; }]); }
views.push(['haare_hinten', () => { const d = JW(Math.PI); const h = head(d, 0.15); return { c: { pos: V(h.x, h.y + 0.05, h.z - 0.9), target: V(h.x, h.y - 0.05, h.z), fov: 36, shadow: 2 }, mode: WMORGEN }; }]);
views.push(['haare_seite', () => { const d = JW(Math.PI / 2); const h = head(d, 0.15); return { c: { pos: V(h.x, h.y + 0.02, h.z + 0.9), target: V(h.x, h.y - 0.06, h.z), fov: 36, shadow: 2 }, mode: WMORGEN }; }]);
views.push(['fliege', () => { const d = JW(0.2); const h = head(d, -0.15); return { c: { pos: V(h.x + 0.05, h.y + 0.05, h.z + 0.55), target: V(h.x, h.y, h.z), fov: 36, shadow: 2 }, mode: WMORGEN }; }]);
window.VIEWS = views.map(([n]) => ({ name: n }));
window.renderView = async (q) => { const r = views[q][1](); const m = E.setMode('inside', r.mode); E.render(r.c, m); K.ox.clearRect(0, 0, K.W, K.H); K.ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
