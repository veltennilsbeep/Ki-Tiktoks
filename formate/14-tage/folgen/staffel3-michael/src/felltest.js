import { initSerie3 } from './serie3.js';
import { MICHAEL_TAG0 } from './figuren.js';
import { fellMichael, makeEichhorn, westeAus } from './fell.js';
const K = await initSerie3(4); const { V, HL, person, hideAll, place, cam, makeMichael, wpos, E } = K;
const ST = { ...MICHAEL_TAG0, stink: 0, fliegen: 0, dreck: 0, haarFett: 0, oberteil: 'nackt', bauchhaare: 0, rueckenhaare: 0 };
const mi = person(makeMichael(ST, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false })); westeAus(mi); mi.userData.setStink(0); const F = fellMichael(mi);
const mc = person(makeMichael({ ...ST, bauchhaare: 0, rueckenhaare: 0 }, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false })); westeAus(mc); mc.userData.setStink(0);
const ei = person(makeEichhorn());
const P = [-0.6, 0, 4.4];
const views = [
  ['vorn', () => { place(mi, P, 0.1); F.all(1); }, cam([-0.4, 1.3, 7.0], [-0.4, 1.3, 7.0], [-0.6, 1.1, 4.4], [-0.6, 1.1, 4.4], 0, 40, 4)],
  ['hinten', () => { place(mi, P, 0.1 + Math.PI); F.all(1); }, cam([-0.4, 1.3, 7.0], [-0.4, 1.3, 7.0], [-0.6, 1.1, 4.4], [-0.6, 1.1, 4.4], 0, 40, 4)],
  ['seite_eich', () => { place(mi, P, 0.9); F.all(1); const sh = wpos(mi.userData.arms[0], [0, 0.07, 0]); place(ei, [sh.x, sh.y, sh.z], 0.9); }, cam([0.6, 1.6, 6.2], [0.6, 1.6, 6.2], [-0.6, 1.35, 4.4], [-0.6, 1.35, 4.4], 0, 36, 3)],
  ['halb', () => { place(mi, P, 0.1); F.set('armL', 0.4); F.set('front', 0.5); F.set('armR', 1); F.set('back', 1); }, cam([-0.4, 1.3, 6.6], [-0.4, 1.3, 6.6], [-0.6, 1.1, 4.4], [-0.6, 1.1, 4.4], 0, 40, 4)],
  ['sauber', () => { place(mc, P, 0.1); }, cam([-0.4, 1.3, 7.0], [-0.4, 1.3, 7.0], [-0.6, 1.1, 4.4], [-0.6, 1.1, 4.4], 0, 40, 4)],
  ['eich_nah', () => { place(ei, [-0.6, 0, 4.4], 0.3); }, cam([-0.5, 0.2, 4.9], [-0.5, 0.2, 4.9], [-0.6, 0.1, 4.4], [-0.6, 0.1, 4.4], 0, 36, 2)],
];
window.VIEWS = views.map(v => ({ name: v[0] }));
window.renderView = async (q) => { hideAll(); views[q][1](); const m = E.setMode('day', HL.TAG); E.render(views[q][2], m); const ox = document.getElementById('out').getContext('2d'); ox.drawImage(E.renderer.domElement, 0, 0); };
window.ready = true;
