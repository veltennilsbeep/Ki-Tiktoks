// Prüfseite F17-Teile: Wimperntusche, Erröten, Klassenzimmer-Polaroids, Chat, Glas/Scherben
import { initSerie, L, NEBEN } from './serie.js';
import { LENA_TAG1, addLena, makeCat } from './lena.js';
import { addHaare } from './haare.js';
import { addKleid } from './kleid.js';
import { addHeels, addMakeup, contactShine } from './lena_outfit.js';
import { addNails } from './naegel.js';
import { browsOf, cleanUp } from './lena_look.js';
import { makeNoah, NOAH, addNoahHaare, freckles } from './finale_figuren.js';
import { buildWohnzimmer, setWohn, WX } from './wohnzimmer.js';
import { mascara, blush, chatUI, notifBanner, buildKlasse, punchGlass, shards } from './f17_teile.js';
const K = await initSerie(17, { lena: true }); const { E, V, hideAll, place, head, person, HUD, s, W, H, wpos } = K;
const WZ = buildWohnzimmer(E);
const GLOW = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0, stink: 0, pickel: 0, fettHaut: 0.15, blass: 0.1, augenringe: 0, zaehne: 0, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0, schuhe: 'barfuss', buckel: 0, muede: 0 };
const le = addLena(person(GLOW), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(le, { stil: 'dutt', farbe: 0xd6a24a }); browsOf(le, 'neu'); cleanUp(le); addMakeup(le); le.userData.makeupSet('schoen'); le.userData.slim(true); addNails(le, 'gel'); contactShine(le); addKleid(le, { art: 'ball' }); addHeels(le); mascara(le);
const no = makeNoah(person); blush(no);
const noS = person(NOAH); addNoahHaare(noS); freckles(noS);
const leT = addLena(person(LENA_TAG1)); leT.userData.setHood(true);
const KL = buildKlasse(E, 2000);
const WN = { ...L.NIGHT, exp: 1.25 };
const PW = [WX - 0.2, 0, 0.0];
const face = (d, dist = 0.75, side = 0) => { const h = head(d, 0.15); return { pos: V(h.x + side, h.y - 0.02, h.z + dist), target: V(h.x, h.y - 0.06, h.z), fov: 36, shadow: 2 }; };
const KLM = { ...L.SHOP, exp: 0.95, clouds: false };
const views = [
  ['mascara_voll', () => { hideAll(); setWohn(WZ, 'nacht'); const d = place(le, [PW[0], le.userData.heelLift, 0], 0, {}, 'sad', 0.4); d.userData.setMascara(1, 0.4); return { c: face(d), mode: WN }; }],
  ['mascara_halb_34', () => { hideAll(); setWohn(WZ, 'nacht'); const d = place(le, [PW[0], le.userData.heelLift, 0], 0.5, {}, 'sad', 0.4); d.userData.setMascara(0.5, 0.8); return { c: face(d, 0.8, 0.35), mode: WN }; }],
  ['lena_ganz', () => { hideAll(); setWohn(WZ, 'nacht'); const d = place(le, [PW[0], le.userData.heelLift, 0], 0, {}, 'sad', 0.4); d.userData.setMascara(1, 0.4); return { c: { pos: V(PW[0], 1.1, 2.6), target: V(PW[0], 0.95, 0), fov: 50, shadow: 3 }, mode: WN }; }],
  ['noah_rot', () => { hideAll(); setWohn(WZ, 'nacht'); const d = place(no, PW, 0, {}, 'grin', 0.4); d.userData.setBlush(1); return { c: face(d), mode: WN }; }],
  ['noah_normal', () => { hideAll(); setWohn(WZ, 'nacht'); const d = place(no, PW, 0.3, {}, 'neutral', 0.4); d.userData.setBlush(0); return { c: face(d, 0.9, 0.2), mode: WN }; }],
  ['klasse', () => { hideAll(); place(noS, [KL.seats[1].x, 0, KL.seats[1].z], Math.PI, { sit: true, seatH: 0.48 }, 'grin', 0); place(leT, [KL.seats[0].x, 0, KL.seats[0].z], Math.PI, { sit: true, seatH: 0.48 }, 'neutral', 0); return { c: { pos: V(2000, 1.3, -1.6), target: V(2000, 0.95, 0.7), fov: 48, shadow: 3 }, mode: KLM }; }],
  ['chat', () => { hideAll(); setWohn(WZ, 'nacht'); place(le, [PW[0], le.userData.heelLift, 0], 0, {}, 'sad', 0.4); return { c: { pos: V(PW[0], 1.1, 2.6), target: V(PW[0], 0.95, 0), fov: 50, shadow: 3 }, mode: WN,
    draw: x => { x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(0, 0, W, H); chatUI(x, s, 1, { msgs: [{ text: 'hey lena, ich hab gehofft, dass du kommst' }, { text: 'ich wollte dich schon die ganze zeit fragen, ob du mit mir tanzt' }, { text: '❤️❤️❤️🥔', big: true }] }); notifBanner(x, s, 1, 'noah 🥔', 'hey lena, ich hab gehofft …'); } }; }],
  ['glas', () => { hideAll(); setWohn(WZ, 'nacht'); const g = punchGlass(); g.position.set(PW[0] - 0.2, 0.0, 0.4); E.scene.add(g); const sh = shards(); sh.position.set(PW[0] + 0.15, 0, 0.4); sh.userData.set(1); E.scene.add(sh); K.onHide.push(() => { E.scene.remove(g); E.scene.remove(sh); }); return { c: { pos: V(PW[0], 0.45, 1.2), target: V(PW[0], 0.05, 0.4), fov: 40, shadow: 2 }, mode: WN }; }],
];
window.VIEWS = views.map(([n]) => ({ name: n }));
window.renderView = async (q) => { const r = views[q][1](); const md = E.setMode('inside', r.mode); E.render(r.c, md); K.ox.clearRect(0, 0, K.W, K.H); K.ox.drawImage(E.renderer.domElement, 0, 0); if (r.draw) r.draw(K.ox); };
window.ready = true;
