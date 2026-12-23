// Prüfseite Aula (F16/F17): außen + innen
import { initSerie } from './serie.js';
import { buildAula, AX, FY, AULA_L, makeFahrrad, sparschwein, limousine } from './aula.js';
const K = await initSerie(7, { lena: true }); const { E, V, hideAll } = K;
const A = buildAula(E); const w = (x, y, z) => V(AX + x, y, z);
const rad = makeFahrrad(); rad.position.set(AX + 1.5, 0.11, 8); rad.rotation.y = 0.4; E.scene.add(rad);
const C = (p, t, fov = 50) => ({ pos: w(...p), target: w(...t), fov, shadow: 8 });
const views = [
  ['aussen_strasse', () => { A.setInside(false); return { c: C([3, 1.7, 30.5], [0, 3.2, 0], 55), mode: AULA_L.NACHT }; }],
  ['aussen_eingang', () => { A.setInside(false); return { c: C([1.5, 1.6, 7.5], [0, 1.8, 0.5], 50), mode: AULA_L.NACHT }; }],
  ['aussen_hof_rad', () => { A.setInside(false); return { c: C([-2, 1.5, 11], [-6.5, 0.8, 6], 50), mode: AULA_L.NACHT }; }],
  ['aussen_rueck', () => { A.setInside(false); return { c: C([0, 1.6, 2.2], [3, 2.5, 30], 60), mode: AULA_L.NACHT }; }],
  ['innen_tuer', () => { A.setInside(true); return { c: C([0, FY + 1.7, -0.8], [0, FY + 2.0, -12], 60), mode: AULA_L.INNEN }; }],
  ['innen_buehne', () => { A.setInside(true); return { c: C([0, FY + 1.6, -6], [0, FY + 3.4, -16], 55), mode: AULA_L.INNEN }; }],
  ['innen_punsch', () => { A.setInside(true); return { c: C([-6.3, FY + 1.6, -4.0], [-8.4, FY + 1.0, -5.5], 50), mode: AULA_L.INNEN }; }],
  ['innen_saeule', () => { A.setInside(true); return { c: C([-5.5, FY + 1.6, -6.5], [5.8, FY + 1.4, -8.5], 45), mode: AULA_L.INNEN }; }],
  ['innen_seite', () => { A.setInside(true); return { c: C([8.5, FY + 1.7, -14.5], [-6, FY + 1.5, -2], 60), mode: AULA_L.INNEN }; }],
];
window.VIEWS = views.map(([n]) => ({ name: n }));
window.renderView = async (q) => { hideAll(); const r = views[q][1](); const md = E.setMode('inside', r.mode); E.render(r.c, md); K.ox.clearRect(0, 0, K.W, K.H); K.ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
