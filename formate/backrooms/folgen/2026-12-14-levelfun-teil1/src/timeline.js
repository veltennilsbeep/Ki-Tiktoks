// Handlung, Figuren, Kamera-Shots und Wort-Untertitel – Level Fun Teil 1
import { RL } from './roulette.js';
import { cc, R, CELL } from './world.js';
const J = await (await fetch('./plan/timeline.json')).json();
export const WORDS = J.words.map(w => ({ w: w.w, s: w.s, e: w.e }));
export const INTRO = J.intro || [];
export const DUR = +(WORDS[WORDS.length - 1].e + 0.25).toFixed(2);
export function wt(word, n = 1) { let k = 0; for (const x of WORDS) if (x.w.replace(/[.,:?!]/g, '') === word && ++k === n) return x.s; throw new Error('Wort fehlt: ' + word + ' ' + n); }

const PI = Math.PI, W_ = -PI / 2, E_ = PI / 2, N_ = 0, S_ = PI;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const L3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const angLerp = (a, b, k) => { let d = b - a; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return a + d * k; };
const STRIDE = 4.6;
function kf(t, K) {
  let dist = 0;
  for (let i = 0; i < K.length - 1; i++) {
    const [t0, x0, z0, h0] = K[i], [t1, x1, z1, h1] = K[i + 1]; const d = Math.hypot(x1 - x0, z1 - z0);
    if (t < t1 || i === K.length - 2) {
      const k = cl((t - t0) / (t1 - t0)); const v = d / Math.max(0.01, t1 - t0); const moving = d > 0.01 && t >= t0 && t <= t1 && v < 8;
      const walk = moving ? cl(v / 1.4, 0.25, 1.45) * (0.75 + 0.25 * Math.sin(Math.PI * cl(k))) : 0;
      return { x: lerp(x0, x1, k), z: lerp(z0, z1, k), head: angLerp(h0, h1, cl(k * 3)), walk, phase: (dist + d * k) * STRIDE * (v > 3 ? 0.78 : 1) };
    }
    dist += d;
  }
}

// ---------------- Ereignisse ----------------
export const EV = {};
const T = (k, v) => (EV[k] = v);
T('start', RL.push1); T('kgb', wt('Kindergeburtstag')); T('cous', wt('Cousins')); T('indoor', wt('Indoorspielplatz')); T('luft1', wt('Luftballons', 1)); T('kuchen1', wt('Kuchen', 1)); T('alle', wt('alle'));
T('hinter1', wt('Hinter', 1)); T('tuer1', wt('Tür', 1)); T('war', wt('Die', 1)); T('darauf', wt('Darauf')); T('smiley', wt('Smiley')); T('machst', wt('Du', 2)); T('auf', wt('auf', 2));
T('hinter2', wt('Hinter', 2)); T('zu', wt('zu')); T('drehst1', wt('Du', 3)); T('dieTuer', wt('Die', 2)); T('weg1', wt('weg', 1)); T('musik', wt('Die', 3)); T('kinder', wt('Die', 4));
T('vor', wt('Vor')); T('partyraum', wt('Partyraum')); T('gelbe', wt('Gelbe')); T('luft2', wt('Luftballons', 2)); T('konfetti', wt('Konfetti')); T('an', wt('An'));
T('willk', wt('Willkommen')); T('iss0', wt('Iss', 1)); T('irgendwo', wt('Irgendwo')); T('platzt', wt('platzt')); T('gehst', wt('Du', 4)); T('raum', wt('Raum', 1)); T('ueberall', wt('Überall')); T('aber', wt('aber'));
T('licht', wt('Das')); T('flackert', wt('flackert')); T('am', wt('Am')); T('jemand', wt('jemand')); T('ganz', wt('Ganz')); T('runder', wt('Ein', 1)); T('dann', wt('Dann')); T('weg4', wt('weg', 4));
T('rennst', wt('Du', 5)); T('in', wt('In')); T('torte', wt('Torte')); T('davor', wt('Davor')); T('aufS', wt('Auf')); T('name', wt('Name')); T('hinter3', wt('Hinter', 3)); T('kichern', wt('Kichern'));
T('drehst2', wt('Du', 6)); T('im', wt('Im')); T('ein1', wt('Ein', 2)); T('und1', wt('Und', 1)); T('und2', wt('Und', 2)); T('pgs', wt('Die', 5)); T('einer', wt('Einer')); T('sie', wt('Sie'));
T('iss1', wt('Iss', 2)); T('iss2', wt('Iss', 3)); T('iss3', wt('Iss', 4)); T('q', wt('Nimmst')); T('oder', wt('Oder')); T('schreib', wt('Schreib')); T('end', DUR);
T('vanish', EV.weg1 - 0.05); T('slam', EV.zu + 0.05); T('pop', EV.platzt + 0.12);

// Orte
const C0 = cc(...R.start), C1 = cc(...R.invite), C2 = cc(...R.corr), CK = cc(...R.cake), CE = cc(...R.end);
export const FDZ = C0.z - CELL / 2 + 0.11;
const DOORZ = CK.x + CELL / 2; // x der Wand Kuchenraum|Gang
export const PLACES = { C0, C1, C2, CK, CE };
const INV = { x: C1.x - CELL / 2 + 0.1, z: C1.z - 2.0 };
export const CAKE = { x: CK.x - 0.6, z: CK.z }, CHAIR = { x: CAKE.x + 2.0, z: CK.z };
const DUC = { x: CHAIR.x + 0.2, z: CK.z - 0.85 };            // du im Kuchenraum (neben dem Stuhl)
export const PGP = [{ x: DOORZ + 0.15, z: CK.z }, { x: DOORZ - 0.7, z: CK.z + 2.9 }, { x: DOORZ - 0.6, z: CK.z - 2.6 }];

export function TL(t) {
  const st = { area: 'normal', du: { x: 0, z: 0, head: 0, s: {} }, pg: [], flick: 1, dark: [], dim: {}, nDoor: 0, fDoor: 0, doorGone: false };
  const du = st.du;
  const setDu = (o, s = {}) => { Object.assign(du, { x: o.x, z: o.z, head: o.head, y: o.y || 0 }); du.s = { walk: o.walk, phase: o.phase, ...s }; };
  if (t < EV.hinter2) { // ---------- normaler Spielplatz ----------
    st.area = 'normal'; st.sing = t > EV.alle - 0.1 && t < EV.hinter1 + 0.4;
    const k = kf(t, [[0, 11.2, 8.4, W_], [EV.hinter1, 11.2, 8.4, W_], [EV.hinter1 + 0.5, 11.2, 8.4, N_], [EV.darauf, 11.2, 8.4, N_], [EV.darauf + 0.01, 6.5, 18.9, N_], [EV.machst + 0.1, 6.15, 21.1, N_], [EV.hinter2, 6.1, 21.25, N_]]);
    setDu(k, { expr: t > EV.war - 0.1 && t < EV.darauf ? 'confused' : t > EV.machst ? 'worried' : 'neutral', arms: st.sing ? 'up' : t > EV.machst + 0.1 ? 'reach' : null, look: t > EV.hinter1 && t < EV.darauf ? 0.4 : 0 });
    st.nDoor = 0.85 * sm((t - EV.machst - 0.25) / 0.8);
  } else { // ---------- Level Fun ----------
    st.area = 'fun';
    // Tür: offen hinter dir, fällt zu, ist weg
    st.fDoor = t < EV.hinter2 + 0.25 ? 0.9 : 0.9 * (1 - Math.pow(cl((t - EV.hinter2 - 0.25) / (EV.slam - EV.hinter2 - 0.25)), 2.2));
    st.doorGone = t >= EV.vanish;
    let k;
    if (t < EV.am) k = kf(t, [[EV.hinter2, C0.x, FDZ + 0.4, N_], [EV.hinter2 + 0.6, C0.x, FDZ + 1.3, N_], [EV.drehst1, C0.x, FDZ + 1.4, N_], [EV.drehst1 + 0.5, C0.x, FDZ + 1.4, S_], [EV.vor, C0.x, FDZ + 1.4, S_], [EV.vor + 0.5, C0.x, FDZ + 1.4, N_],
      [EV.gelbe, C0.x, FDZ + 1.6, N_], [EV.an - 0.2, INV.x + 1.6, INV.z - 1.6, N_], [EV.an + 0.4, INV.x + 1.25, INV.z, W_], [EV.gehst + 0.2, INV.x + 1.25, INV.z, W_], [EV.gehst + 0.9, C1.x, INV.z + 1.4, N_], [EV.flackert, C2.x, C2.z - 0.6, N_], [EV.am, C2.x, C2.z - 0.5, N_]]);
    else if (t < EV.rennst + 0.1) k = kf(t, [[EV.am, C2.x, C2.z - 0.5, N_], [EV.rennst + 0.1, C2.x, C2.z - 0.5, N_]]);
    else k = kf(t, [[EV.rennst + 0.1, C2.x, C2.z - 0.5, N_], [EV.rennst + 0.5, C2.x - 1.0, C2.z, W_], [EV.rennst + 1.0, DOORZ, C2.z, W_], [EV.in - 0.05, DUC.x, DUC.z, W_], [EV.drehst2, DUC.x, DUC.z, W_], [EV.drehst2 + 0.5, DUC.x, DUC.z, E_], [EV.end, DUC.x, DUC.z, E_]]);
    const panic = t > EV.kichern - 0.2;
    setDu(k, { expr: panic ? (t > EV.einer ? 'panic' : 'scared') : t > EV.am ? 'scared' : t > EV.zu ? 'worried' : 'scared', shake: (t > EV.slam && t < EV.slam + 0.35) || (t > EV.pop && t < EV.pop + 0.4) || t > EV.iss1, arms: t > EV.pop && t < EV.pop + 0.5 ? 'up' : null,
      look: t > EV.musik && t < EV.vor ? Math.sin((t - EV.musik) * 2.4) * 0.8 : t > EV.hinter3 && t < EV.drehst2 ? 0.9 : 0 });
    du.light = t > EV.im - 0.1 && t < EV.q ? 0.9 : 1; st.allDark = t > EV.im - 0.15;
    // Flackern / Licht
    const fl = (t0, d) => t > t0 && t < t0 + d ? (Math.sin(t * 61) > 0.1 ? 1 : 0.25) * (Math.sin(t * 23) > -0.6 ? 1 : 0.4) : 1;
    st.flick = fl(EV.licht + 0.1, 1.2) * fl(EV.dann + 0.05, 0.55) * fl(EV.hinter3 + 0.15, 0.9);
    st.dim = { [R.end.join(',')]: 0.45, [R.cake.join(',')]: 0.62 };
    if (t > EV.im - 0.15) { st.dark = [R.cake.join(','), R.corr.join(','), '6,1', '6,3', '5,1', '5,3', '7,2']; }
    // Partygoer am Ende des Gangs
    if (t > EV.am - 0.3 && t < EV.weg4 + 0.1) st.pg[0] = { x: CE.x + 0.15, z: CE.z, head: S_, light: 0.2, s: { smile: 1 } };
    // Partygoers im Kuchenraum
    if (t > EV.im - 0.2) {
      const lit = (t0) => 0.012 + 0.07 * sm((t - t0) / 0.35);
      const off = sm((t - EV.einer - 0.1) / 0.9);
      const p0 = { x: lerp(PGP[0].x, DUC.x + 1.25, sm((t - EV.einer) / 1.0)), z: lerp(PGP[0].z, DUC.z + 0.25, sm((t - EV.einer) / 1.0)) };
      st.pg[0] = { ...p0, head: W_, light: lit(EV.ein1), s: { offer: off, walk: t > EV.einer && t < EV.einer + 1.0 ? 0.5 : 0, phase: t * 5, lean: -0.05 * off } };
      st.pg[1] = { ...PGP[1], head: W_, light: lit(EV.und1), s: {} };
      st.pg[2] = { ...PGP[2], head: W_, light: lit(EV.und2), s: {} };
      if (t > EV.iss1) { st.pg[1].x = lerp(PGP[1].x, PGP[1].x - 0.6, sm((t - EV.iss1) / 2)); st.pg[2].x = lerp(PGP[2].x, PGP[2].x - 0.5, sm((t - EV.iss2) / 2)); }
    }
    st.spot = t > EV.rennst ? { pos: [CAKE.x, 3.1, CAKE.z], tgt: [CAKE.x, 0, CAKE.z], k: t > EV.im - 0.15 ? 14 : 22 } : null;
    st.pop = t >= EV.pop ? t - EV.pop : -1;
  }
  return st;
}

// ---------------- Kamera ----------------
const S = [];
const shot = (t0, t1, name, fn) => S.push([t0, t1, name, fn]);
const N = { area: 'normal' }, F = { area: 'fun' };
const DUH = (st, y = 1.25) => [st.du.x, y, st.du.z];
const TB = (i, j) => { const c = cc(i, j); return c; };
shot(0, RL.push1, 'Roulette', () => ({ roulette: true }));
// Normale Welt
shot(EV.start, EV.kgb, 'Spielplatz total', (k) => ({ ...N, pos: L3([18.6, 5.0, 1.3], [18.2, 4.8, 1.8], sm(k)), tgt: [8.5, 0.9, 12], fov: 56 }));
shot(EV.kgb, EV.cous, 'Geburtstagstisch', (k) => ({ ...N, pos: L3([14.2, 1.7, 2.6], [13.8, 1.65, 3.0], sm(k)), tgt: [9.5, 1.0, 6.9], fov: 46 }));
shot(EV.cous, EV.indoor, 'Kinder am Tisch', (k) => ({ ...N, pos: L3([9.4, 1.3, 3.6], [9.45, 1.28, 3.9], sm(k)), tgt: [9.5, 1.05, 7.2], fov: 46 }));
shot(EV.indoor, EV.luft1, 'Klettergerüst + Bällebad', (k) => ({ ...N, pos: L3([4.2, 2.3, 8.6], [4.8, 2.4, 9.0], sm(k)), tgt: [12, 1.9, 16.2], fov: 56 }));
shot(EV.luft1, EV.kuchen1, 'Luftballons', (k) => ({ ...N, pos: [5.6, 1.0, 3.6], tgt: L3([6.6, 2.5, 5.3], [6.9, 2.7, 5.4], sm(k)), fov: 52 }));
shot(EV.kuchen1, EV.alle, 'Kuchen', (k) => ({ ...N, pos: L3([10.6, 1.45, 5.0], [10.4, 1.4, 5.25], sm(k)), tgt: [9.5, 1.12, 6.5], fov: 40 }));
shot(EV.alle, EV.hinter1, 'Alle singen', (k) => ({ ...N, pos: L3([9.5, 1.9, 2.1], [9.5, 1.85, 2.5], sm(k)), tgt: [9.6, 1.1, 7.2], fov: 54 }));
shot(EV.hinter1, EV.tuer1, 'Über das Bällebad', (k) => ({ ...N, pos: L3([8.0, 1.9, 10.2], [7.8, 1.85, 10.8], sm(k)), tgt: [6, 1.2, 21.8], fov: 48 }));
shot(EV.tuer1, EV.war, 'Die Tür', (k) => ({ ...N, pos: L3([7.0, 1.35, 17.0], [6.9, 1.35, 17.4], sm(k)), tgt: [6, 1.25, 22], fov: 42 }));
shot(EV.war, EV.darauf, 'Du: war die vorhin da?', (k, t, st) => ({ ...N, pos: L3([11.6, 1.55, 11.2], [11.5, 1.5, 10.9], sm(k)), tgt: DUH(st, 1.3), fov: 42 }));
shot(EV.darauf, EV.machst, 'Smiley', (k) => ({ ...N, pos: L3([6.2, 1.55, 19.7], [6.15, 1.55, 20.0], sm(k)), tgt: [6.0, 1.5, 22], fov: 40 }));
shot(EV.machst, EV.hinter2, 'Du machst sie auf', (k) => ({ ...N, pos: L3([8.6, 2.2, 16.6], [8.4, 2.15, 17.0], sm(k)), tgt: [6.0, 1.2, 22], fov: 48 }));
// Level Fun
shot(EV.hinter2, EV.drehst1, 'Tür fällt zu', (k, t) => ({ ...F, pos: L3([C0.x + 0.9, 1.55, FDZ + 4.4], [C0.x + 0.8, 1.55, FDZ + 4.1], sm(k)), tgt: [C0.x, 1.1, FDZ], fov: 50, shake: t > EV.slam && t < EV.slam + 0.3 ? 0.04 : 0 }));
shot(EV.drehst1, EV.dieTuer, 'Du drehst dich um', (k, t, st) => ({ ...F, pos: [C0.x + 2.9, 1.5, FDZ + 3.3], tgt: DUH(st, 1.15), fov: 46 }));
shot(EV.dieTuer, EV.musik, 'Tür ist weg', (k) => ({ ...F, pos: L3([C0.x - 0.5, 1.75, FDZ + 3.0], [C0.x - 0.45, 1.75, FDZ + 2.8], sm(k)), tgt: [C0.x, 1.1, FDZ], fov: 48 }));
shot(EV.musik, EV.kinder, 'Leerer Partyraum', (k) => ({ ...F, pos: L3([C0.x + 3.0, 2.7, C0.z + 3.0], [C0.x + 2.8, 2.65, C0.z + 2.8], sm(k)), tgt: [C0.x - 1.5, 0.8, FDZ + 0.5], fov: 60 }));
shot(EV.kinder, EV.vor, 'Leere Stühle', (k) => { const tb = TB(...R.start); return { ...F, pos: L3([C0.x - 0.6, 0.85, C0.z + 0.2], [C0.x - 0.4, 0.85, C0.z + 0.1], sm(k)), tgt: [C0.x + 2.2, 0.75, C0.z + 2.0], fov: 54 }; });
shot(EV.vor, EV.partyraum, 'Vor dir (über die Schulter)', (k) => ({ ...F, pos: L3([C0.x + 0.45, 1.8, FDZ + 0.35], [C0.x + 0.45, 1.8, FDZ + 0.55], sm(k)), tgt: [C0.x, 1.25, 40], fov: 50 }));
shot(EV.partyraum, EV.gelbe, 'Endlos (Teleblick)', (k) => ({ ...F, pos: L3([C0.x, 1.5, FDZ + 2.6], [C0.x, 1.5, FDZ + 3.2], sm(k)), tgt: [C0.x, 1.35, 60], fov: 30, fog: 0.04, focus: { x: C0.x, z: 20 } }));
shot(EV.gelbe, EV.luft2, 'Gelbe Tapete', (k) => ({ ...F, pos: L3([C0.x - 1.6, 1.6, C0.z + 0.2], [C0.x - 1.7, 1.6, C0.z + 0.8], sm(k)), tgt: [C0.x - CELL / 2, 1.6, C0.z + 1.6], fov: 52 }));
shot(EV.luft2, EV.konfetti, 'Ballons an der Decke', (k) => ({ ...F, pos: [C0.x + 0.6, 1.3, C0.z + 1.0], tgt: L3([C0.x + 1.8, 2.5, C0.z + 3.0], [C0.x + 2.2, 2.6, C0.z + 3.0], sm(k)), fov: 62 }));
shot(EV.konfetti, EV.an, 'Konfetti auf dem Teppich', (k, t, st) => ({ ...F, pos: L3([C0.x + 1.2, 0.3, C0.z + 3.6], [C0.x + 1.1, 0.3, C0.z + 4.0], sm(k)), tgt: [st.du.x, 0.2, st.du.z], fov: 58 }));
shot(EV.an, EV.willk, 'Einladung an der Wand', (k) => ({ ...F, pos: L3([C1.x + 2.6, 1.75, INV.z - 3.0], [C1.x + 2.3, 1.72, INV.z - 2.7], sm(k)), tgt: [INV.x + 0.4, 1.35, INV.z], fov: 50 }));
shot(EV.willk, EV.irgendwo, 'Einladung (nah)', (k) => ({ ...F, pos: L3([INV.x + 1.5, 1.55, INV.z + 0.1], [INV.x + 1.3, 1.55, INV.z + 0.05], sm(k)), tgt: [INV.x, 1.55, INV.z], fov: 40 }));
shot(EV.irgendwo, EV.gehst, 'Ballon platzt', (k, t) => ({ ...F, pos: [C1.x - 0.3, 1.25, C1.z - 0.6], tgt: [C1.x + 1.3, 2.35, C1.z + 1.6], fov: 42, shake: t > EV.pop && t < EV.pop + 0.25 ? 0.03 : 0 }));
shot(EV.gehst, EV.raum, 'Du gehst weiter', (k, t, st) => ({ ...F, pos: [C1.x + 0.5, 1.55, C1.z + 3.2], tgt: DUH(st, 1.2), fov: 48 }));
shot(EV.raum, EV.ueberall, 'Raum für Raum (seitlich)', (k, t, st) => ({ ...F, pos: [st.du.x + 2.4, 1.45, st.du.z + 0.4], tgt: [st.du.x, 1.15, st.du.z + 1.0], fov: 50 }));
shot(EV.ueberall, EV.aber, 'Gedeckte Tische', (k) => { const tb = R.corr.join(','); const c = cc(...R.corr); return { ...F, pos: L3([c.x - 1.0, 1.3, c.z - 2.6], [c.x - 0.8, 1.25, c.z - 2.2], sm(k)), tgt: [c.x + 2.1, 0.8, c.z + 1.0], fov: 52, focus: c }; });
shot(EV.aber, EV.licht, 'Kein Mensch (von oben)', (k) => ({ ...F, pos: L3([C2.x - 2.9, 2.45, C2.z + 3.0], [C2.x - 2.8, 2.42, C2.z + 2.7], sm(k)), tgt: [C2.x + 0.4, 0.6, C2.z - 2.0], fov: 60 }));
shot(EV.licht, EV.am, 'Licht flackert', (k, t, st) => ({ ...F, pos: L3([C2.x - 0.3, 1.5, C2.z + 2.8], [C2.x - 0.25, 1.48, C2.z + 2.5], sm(k)), tgt: DUH(st, 1.25), fov: 46 }));
shot(EV.am, EV.jemand, 'Am Ende des Gangs (Schulter)', (k) => ({ ...F, pos: L3([C2.x + 0.5, 1.8, C2.z - 1.9], [C2.x + 0.5, 1.8, C2.z - 1.6], sm(k)), tgt: [C2.x, 1.45, CE.z], fov: 34, fog: 0.04, focus: { x: C2.x, z: 34 } }));
shot(EV.jemand, EV.runder, 'Jemand steht da', (k) => ({ ...F, pos: [C2.x, 1.55, C2.z + 1.5], tgt: [CE.x, 1.35, CE.z], fov: L3([16], [12], sm(k))[0], fog: 0.035, focus: { x: CE.x, z: CE.z - 6 } }));
shot(EV.runder, EV.dann, 'Runder gelber Kopf', (k) => ({ ...F, pos: [C2.x + 0.1, 1.6, C2.z + 1.5], tgt: [CE.x + 0.15, 2.05, CE.z], fov: L3([6.5], [5.2], sm(k))[0], fog: 0.035, focus: { x: CE.x, z: CE.z - 6 } }));
shot(EV.dann, EV.rennst, 'Weg', (k) => ({ ...F, pos: [C2.x, 1.55, C2.z + 1.5], tgt: [CE.x, 1.35, CE.z], fov: 14, fog: 0.035, focus: { x: CE.x, z: CE.z - 6 } }));
shot(EV.rennst, EV.in, 'Du rennst rein', (k) => ({ ...F, pos: [CK.x + 0.4, 1.45, CK.z - 2.6], tgt: [DOORZ, 1.15, CK.z + 0.1], fov: 52, focus: CK }));
shot(EV.in, EV.davor, 'Riesige Torte', (k) => ({ ...F, pos: L3([CHAIR.x + 1.4, 0.95, CK.z + 2.1], [CHAIR.x + 1.2, 1.0, CK.z + 1.9], sm(k)), tgt: [CAKE.x, 1.4, CAKE.z], fov: 58, focus: CK }));
shot(EV.davor, EV.aufS, 'Stuhl', (k) => ({ ...F, pos: L3([CHAIR.x + 1.5, 1.7, CK.z + 1.7], [CHAIR.x + 1.35, 1.65, CK.z + 1.5], sm(k)), tgt: [CHAIR.x, 0.75, CHAIR.z], fov: 46, focus: CK }));
shot(EV.aufS, EV.hinter3, 'Schild: DU', (k) => ({ ...F, pos: L3([CHAIR.x + 1.1, 1.1, CHAIR.z + 0.12], [CHAIR.x + 0.95, 1.1, CHAIR.z + 0.08], sm(k)), tgt: [CHAIR.x - 0.22, 1.05, CHAIR.z], fov: 34, focus: CK }));
shot(EV.hinter3, EV.drehst2, 'Kichern hinter dir', (k, t, st) => ({ ...F, pos: L3([DUC.x - 1.3, 1.5, CK.z - 2.6], [DUC.x - 1.2, 1.48, CK.z - 2.4], sm(k)), tgt: DUH(st, 1.3), fov: 42, focus: CK }));
shot(EV.drehst2, EV.im, 'Du drehst dich um', (k, t, st) => ({ ...F, pos: [DUC.x + 0.4, 1.4, CK.z - 3.0], tgt: DUH(st, 1.2), fov: 46, focus: CK }));
shot(EV.im, EV.ein1, 'Im Dunkeln (Schulter)', (k) => ({ ...F, pos: L3([DUC.x - 2.1, 1.95, DUC.z - 1.0], [DUC.x - 1.95, 1.93, DUC.z - 0.9], sm(k)), tgt: [DOORZ, 1.35, CK.z], fov: 52, focus: CK }));
shot(EV.ein1, EV.und1, 'Erstes Lächeln', (k) => ({ ...F, pos: L3([DUC.x - 0.2, 1.6, DUC.z + 0.2], [DUC.x - 0.05, 1.62, DUC.z + 0.22], sm(k)), tgt: [PGP[0].x, 1.95, PGP[0].z], fov: 34, focus: CK, hideDu: true }));
shot(EV.und1, EV.und2, 'Zweites Lächeln', (k) => ({ ...F, pos: L3([DUC.x - 0.3, 1.55, DUC.z + 0.4], [DUC.x - 0.2, 1.57, DUC.z + 0.45], sm(k)), tgt: [PGP[1].x, 1.95, PGP[1].z], fov: 34, focus: CK, hideDu: true }));
shot(EV.und2, EV.pgs, 'Drittes Lächeln', (k) => ({ ...F, pos: L3([DUC.x - 0.5, 1.6, DUC.z + 1.2], [DUC.x - 0.4, 1.62, DUC.z + 1.15], sm(k)), tgt: [PGP[2].x, 1.95, PGP[2].z], fov: 34, focus: CK, hideDu: true }));
shot(EV.pgs, EV.einer, 'Die Partygoers (total)', (k) => ({ ...F, pos: L3([CAKE.x - 1.8, 2.6, CK.z + 2.6], [CAKE.x - 1.6, 2.55, CK.z + 2.4], sm(k)), tgt: [DOORZ - 0.8, 1.1, CK.z - 0.3], fov: 56, focus: CK }));
shot(EV.einer, EV.sie, 'Er hält dir Kuchen hin', (k) => ({ ...F, pos: L3([DUC.x - 0.3, 1.45, CK.z - 3.0], [DUC.x - 0.25, 1.45, CK.z - 2.85], sm(k)), tgt: [DUC.x + 1.0, 1.45, DUC.z + 0.2], fov: 50, focus: CK }));
shot(EV.sie, EV.iss1, 'Du (Gesicht)', (k, t, st) => ({ ...F, pos: L3([DUC.x + 1.0, 1.5, DUC.z - 1.35], [DUC.x + 0.95, 1.5, DUC.z - 1.25], sm(k)), tgt: DUH(st, 1.3), fov: 42, focus: CK }));
shot(EV.iss1, EV.iss2, 'Iss (sein Lächeln)', (k, t, st) => ({ ...F, pos: L3([DUC.x - 0.4, 1.85, DUC.z - 0.3], [DUC.x - 0.3, 1.87, DUC.z - 0.25], sm(k)), tgt: [st.pg[0].x, 2.0, st.pg[0].z], fov: 38, focus: CK }));
shot(EV.iss2, EV.iss3, 'Iss (die anderen)', (k) => ({ ...F, pos: L3([DUC.x - 0.4, 1.6, DUC.z + 1.6], [DUC.x - 0.35, 1.6, DUC.z + 1.5], sm(k)), tgt: [PGP[2].x - 0.3, 1.7, PGP[2].z], fov: 50, hideDu: true, focus: CK }));
shot(EV.iss3, EV.q, 'Iss (Push)', (k, t, st) => ({ ...F, pos: L3([DUC.x - 1.5, 1.7, DUC.z - 2.0], [DUC.x - 1.2, 1.68, DUC.z - 1.75], sm(k)), tgt: [DUC.x + 1.25, 1.55, DUC.z + 0.25], fov: 46, focus: CK }));
shot(EV.q, DUR + 1, 'Frage', (k) => ({ ...F, pos: L3([DUC.x + 1.75, 1.55, DUC.z - 1.3], [DUC.x + 1.6, 1.53, DUC.z - 1.2], sm(k)), tgt: [DUC.x - 0.2, 1.2, DUC.z + 0.2], fov: 50, focus: CK, hidePGx: [1, 2] }));
export const SHOTS = S;

// ---------------- Untertitel (1 Wort) ----------------
const Rr = '#ff3b30', G = '#3fe07a', Y = '#ffd23f';
const COL = { Kindergeburtstag: Y, Bällebad: Y, Tür: Y, Smiley: Y, zu: Rr, weg: Rr, Partyraum: Y, nie: Rr, Einladung: Y, Kuchen: Rr, niemals: Rr, platzt: Rr, flackert: Rr, jemand: Rr, gelber: Y, Kopf: Y, Torte: Y, Name: Rr, Kichern: Rr, Dunkeln: Rr, Lächeln: Y, Partygoers: Rr, Iss: Rr, Kommentare: Y };
export const CAPS = WORDS.map((x, i) => { const raw = x.w.replace(/[.,:?!]/g, ''); const nxt = WORDS[i + 1]; return { s: x.s, e: nxt ? Math.min(nxt.s, x.e + 0.3) : x.e + 0.4, t: raw.toUpperCase(), c: COL[raw] || null }; });
