// Handlung, Figuren, Kamera-Shots und Wort-Untertitel – Level Fun Teil 2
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
T('start', RL.push1); T('du1', wt('Du', 1)); T('schlaegst', wt('schlägst')); T('weg', wt('weg')); T('und', wt('Und')); T('rennst1', wt('rennst', 1)); T('durch', wt('Durch')); T('tuer', wt('Tür', 1)); T('hinter', wt('Hinter'));
T('schritte', wt('Schritte')); T('ueberall', wt('Überall')); T('platzen', wt('platzen')); T('rutschst', wt('Du', 2)); T('gang', wt('Ein', 1)); T('eins', wt('Eins')); T('vorbei1', wt('Du', 3));
T('dann', wt('Dann', 1)); T('riesiges', wt('riesiges')); T('springst', wt('Du', 4)); T('tauchst', wt('tauchst')); T('stille', wt('Stille')); T('ueber', wt('Über', 1)); T('einer1', wt('Einer', 2));
T('er', wt('Er')); T('direkt', wt('Direkt')); T('steckt', wt('steckt')); T('ganz', wt('Ganz')); T('ihr', wt('Ihr')); T('immer', wt('immer')); T('der', wt('Der')); T('kletterst', wt('Du', 5));
T('raum', wt('Ein', 2)); T('bis', wt('bis')); T('schiebst', wt('Du', 6)); T('langsam', wt('langsam')); T('einer2', wt('Einer', 3)); T('platzt', wt('platzt')); T('dann2', wt('Dann', 2)); T('einer3', wt('einer'));
T('sie', wt('Sie')); T('rennst2', wt('Du', 7)); T('am', wt('Am')); T('zwei', wt('zwei')); T('ueber2', wt('Über', 2)); T('mit', wt('mit', 1)); T('rechte', wt('Die', 1)); T('kein', wt('Kein'));
T('dahinter', wt('Dahinter')); T('dunkel', wt('Dunkelheit')); T('kichern2', wt('Das')); T('q', wt('Welche')); T('smileyQ', wt('Die', 2)); T('oder', wt('Oder')); T('schreib', wt('Schreib')); T('end', DUR);
T('vanish', -99); T('slam', -99); T('pop', -99); T('iss0', -99); T('willk', -99); T('irgendwo', -99);

// Orte
const CK = cc(...R.cake), G1 = cc(...R.gifts1), G2 = cc(...R.gifts2), PT = cc(...R.pit), BR = cc(...R.balloons), EX = cc(...R.exit);
const DOORZ = CK.x + CELL / 2;
const CAKE = { x: CK.x - 0.6, z: CK.z }, CHAIR = { x: CAKE.x + 2.0, z: CK.z };
const DUC = { x: CHAIR.x + 0.2, z: CK.z - 0.85 };
const PIT = { x0: PT.x - 2.8, x1: PT.x + 2.8, z0: PT.z - 2.6, z1: PT.z + 2.6, top: 0.68 };
const XW = EX.x - CELL / 2 + 0.11; const DL = EX.z + 0.95, DR = EX.z - 0.95;
const WIG = { x: G2.x - 1.0, z: G2.z + 0.6 };
const DIVE = { x: PT.x + 0.4, z: PT.z - 0.6 };            // wo du untertauchst
const NOTE = { x: DIVE.x + 0.42, y: PIT.top + 0.03, z: DIVE.z + 0.05 };
const POP1 = { x: BR.x + 1.5, y: 1.7, z: BR.z + 0.5 }, POP2 = { x: BR.x + 0.6, y: 2.1, z: BR.z - 0.4 };
export function TL(t) {
  const st = { area: 'fun', du: { x: 0, z: 0, head: 0, s: {} }, pg: [], flick: 1, dark: [], dim: {}, nDoor: 0, fDoor: 0, doorGone: true, pop: -1 };
  const du = st.du;
  const setDu = (o, s = {}) => { Object.assign(du, { x: o.x, z: o.z, head: o.head, y: o.y || 0 }); du.s = { walk: o.walk, phase: o.phase, ...s }; };
  // ---------- Du ----------
  let k, y = 0;
  if (t < EV.springst + 0.1) {
    k = kf(t, [[0, DUC.x, DUC.z, E_], [EV.und, DUC.x, DUC.z, E_], [EV.und + 0.25, DUC.x, DUC.z + 0.4, N_], [EV.rennst1 + 0.6, DUC.x - 0.2, CK.z + 2.2, N_], [EV.tuer - 0.15, CK.x, CK.z + CELL / 2 + 0.2, N_],
      [EV.hinter + 0.4, G1.x, G1.z - 1.2, N_], [EV.platzen, G1.x + 0.1, G1.z + 2.9, N_], [EV.rutschst + 0.1, G1.x + 0.2, G2.z - 3.4, N_], [EV.gang + 0.1, G2.x + 0.15, G2.z - 2.4, N_], [EV.eins, G2.x + 0.1, G2.z - 0.9, N_], [EV.vorbei1 + 0.05, G2.x + 0.05, G2.z - 0.5, N_],
      [EV.dann + 0.2, G2.x, G2.z + 3.0, N_], [EV.dann + 0.55, PT.x, PIT.z0 - 0.75, N_], [EV.springst + 0.1, PT.x, PIT.z0 - 0.75, N_]]);
  } else if (t < EV.kletterst) {
    const u = cl((t - EV.springst - 0.1) / (EV.tauchst - EV.springst - 0.15)), e = sm(u);
    k = { x: lerp(PT.x, DIVE.x, e), z: lerp(PIT.z0 - 0.75, DIVE.z, e), head: N_, walk: 0, phase: 0 };
    y = Math.sin(PI * u) * 0.85 + lerp(0, -0.35, sm((u - 0.5) / 0.5)) - 0.7 * sm((t - EV.tauchst) / 0.45);
    if (t > EV.tauchst + 0.5) y = lerp(-1.05, -0.86, sm((t - EV.direkt + 0.3) / 0.5)) - 0.5 * sm((t - EV.der - 0.2) / 0.5);
    if (t > EV.direkt - 0.4) k.head = S_;
    if (t > EV.der + 0.6) { const u2 = sm((t - EV.der - 0.6) / 0.8); k.x = lerp(DIVE.x, PIT.x0 + 0.45, u2); k.z = lerp(DIVE.z, PT.z, u2); k.head = W_; }
  } else {
    if (t < EV.raum) { const u = cl((t - EV.kletterst) / (EV.raum - EV.kletterst)); k = { x: lerp(PIT.x0 + 0.45, PIT.x0 - 0.75, sm(u)), z: PT.z, head: W_, walk: 0.5 * Math.sin(PI * u), phase: u * 6 }; y = lerp(-1.4, 0, sm(u * 1.4)) + Math.sin(PI * u) * 0.35; }
    else k = kf(t, [[EV.raum, PIT.x0 - 0.75, PT.z, W_], [EV.schiebst, BR.x + 2.4, BR.z, W_], [EV.platzt, BR.x + 0.9, BR.z, W_], [EV.sie + 0.2, BR.x - 0.3, BR.z, W_], [EV.rennst2 + 0.1, BR.x - 0.4, BR.z, W_],
      [EV.am, BR.x - 3.2, BR.z, W_], [EV.zwei, EX.x - 0.5, EX.z, W_], [EV.kichern2, EX.x - 0.6, EX.z, W_], [EV.kichern2 + 0.5, EX.x - 0.6, EX.z, E_], [EV.q, EX.x - 0.6, EX.z, E_], [EV.q + 0.4, EX.x - 0.6, EX.z, W_], [EV.end, EX.x - 0.6, EX.z, W_]]);
  }
  const fear = t > EV.sie ? 'panic' : t > EV.ueber ? 'scared' : t < EV.tuer ? 'panic' : 'scared';
  setDu({ ...k, y }, { expr: fear, arms: t > EV.schlaegst && t < EV.weg + 0.35 ? 'reach' : (t > EV.rutschst && t < EV.gang) ? 'up' : (t > EV.schiebst && t < EV.platzt) ? 'reach' : null,
    shake: (t > EV.weg - 0.05 && t < EV.weg + 0.3) || (t > EV.platzt && t < EV.platzt + 0.4) || (t > EV.einer3 && t < EV.einer3 + 0.4) || t > EV.kichern2,
    look: t > EV.ueber2 && t < EV.rechte ? -0.9 : t > EV.rechte && t < EV.kichern2 ? 0.9 : 0 });
  if (t > EV.rutschst && t < EV.gang) du.s.walk = 0.2;
  du.shadow = y > -0.05;
  du.light = t < EV.tuer ? 0.9 : 1;
  // ---------- Licht ----------
  st.allDark = t < EV.tuer - 0.1; st.dimAll = t >= EV.tuer - 0.1 ? 0.16 : null;
  st.dim = { [R.exit.join(',')]: 0.85, [R.balloons.join(',')]: 0.85, [R.cake.join(',')]: 0.05 };
  const fl = (t0, d) => t > t0 && t < t0 + d ? (Math.sin(t * 61) > 0.1 ? 1 : 0.3) : 1;
  st.flick = fl(EV.sie - 0.05, 0.6) * fl(EV.kichern2, 0.8);
  st.spot = t < EV.tuer ? { pos: [CAKE.x, 3.1, CAKE.z], tgt: [CAKE.x, 0, CAKE.z], k: 14 } : null;
  // ---------- Partygoers ----------
  const D = 0.07;
  if (t < EV.ueberall) {
    const off = t < EV.weg ? 1 : 0;
    if (t < EV.hinter - 0.2) {
      st.pg[0] = { x: DUC.x + 1.25, z: DUC.z + 0.25, head: W_, light: 0.08, s: { offer: off, lean: t > EV.weg && t < EV.weg + 0.4 ? 0.15 : 0 } };
      st.pg[1] = { x: DOORZ - 1.3, z: CK.z + 2.9, head: W_, light: 0.08, s: {} };
      st.pg[2] = { x: DOORZ - 1.1, z: CK.z - 2.6, head: W_, light: 0.08, s: {} };
    } else { // sie folgen dir (an der Tür zum Kuchenraum)
      const u = sm((t - EV.hinter + 0.2) / 1.8);
      st.pg[0] = { x: CK.x + 0.1, z: lerp(CK.z + 2.2, CK.z + CELL / 2 + 0.4, u), head: N_, light: 0.12, s: { walk: 0.8, phase: t * 5 } };
      st.pg[1] = { x: CK.x - 0.7, z: lerp(CK.z + 1.5, CK.z + 2.8, u), head: N_, light: 0.1, s: { walk: 0.8, phase: t * 5 + 2 } };
    }
  }
  if (t > EV.ueber - 0.4 && t < EV.kletterst) { // laufen am Bällebad vorbei, einer bleibt stehen und schnuppert
    const zz = PIT.z0 - 0.45;
    const u0 = cl((t - EV.ueber + 0.4) / (EV.einer1 + 0.3 - EV.ueber + 0.4)), u1 = cl((t - EV.der - 0.1) / 1.6);
    st.pg[0] = { x: t < EV.der ? lerp(PT.x + 3.2, DIVE.x + 0.3, sm(u0)) : lerp(DIVE.x + 0.3, PIT.x1 + 0.4, sm(u1)), z: zz, head: t < EV.der ? W_ : E_, light: 0.26,
      s: { walk: (t < EV.einer1 + 0.3 || (t > EV.der + 0.1 && u1 < 1)) ? 0.8 : 0, phase: t * 5, lean: t > EV.er && t < EV.der ? -0.32 * sm((t - EV.er) / 0.4) : 0 } };
    const u2 = cl((t - EV.ueber + 0.2) / 2.6);
    st.pg[1] = { x: lerp(PT.x + 3.2, PT.x - 2.9, u2), z: zz - 0.05, head: W_, light: 0.24, s: { walk: 0.8, phase: t * 5 + 1 } };
    st.pg[2] = { x: lerp(PT.x + 4.4, PT.x - 1.9, cl((t - EV.ueber) / 2.8)), z: zz + 0.02, head: W_, light: 0.24, s: { walk: 0.8, phase: t * 5 + 3 } };
    if (t > EV.einer1 + 1.6) { st.pg[1] = null; st.pg[2] = null; }
  }
  if (t > EV.sie - 0.1 && t < EV.am) { st.pg[0] = { x: PIT.x0 - 0.5, z: BR.z + 0.1, head: W_, light: 0.2, s: {} }; st.pg[1] = { x: PIT.x0 - 0.2, z: BR.z - 0.7, head: W_, light: 0.17, s: {} }; }
  if (t > EV.kichern2 - 0.2 && t < EV.q) { const u = sm((t - EV.kichern2 + 0.2) / 1.6); st.pg[0] = { x: lerp(BR.x + 1.0, BR.x - 1.2, u), z: BR.z + 0.05, head: W_, light: 0.18, s: { walk: 0.8, phase: t * 5 } }; st.pg[1] = { x: lerp(BR.x + 2.0, BR.x - 0.3, u), z: BR.z - 0.3, head: W_, light: 0.15, s: { walk: 0.8, phase: t * 5 + 2 } }; }
  if (st.dimAll) st.pg.forEach(p => { if (p) p.light *= 0.55; });
  // ---------- Dinge ----------
  st.pops = [];
  const P = (t0, p) => { const u = t - t0; if (u >= 0 && u < 1.6) st.pops.push({ ...p, u }); };
  P(EV.platzen + 0.05, { x: G1.x + 0.8, y: 2.9, z: G1.z + 2.2 }); P(EV.platzen + 0.3, { x: G1.x - 1.0, y: 2.85, z: G1.z + 3.2 }); P(EV.platzen + 0.55, { x: G1.x + 0.3, y: 2.9, z: G2.z - 2.6 });
  P(EV.platzt + 0.05, POP1); P(EV.einer3 + 0.02, POP2);
  st.wiggle = t > EV.eins - 0.1 && t < EV.vorbei1 + 0.8 ? 1 : 0;
  st.note = t > EV.direkt - 0.5 && t < EV.kletterst ? { p: [NOTE.x, NOTE.y, NOTE.z], r: [-1.25, 0.1, 0.35 + Math.PI] } : null;
  st.greyOpen = -0.55;
  return st;
}

// ---------------- Kamera ----------------
const S = [];
const shot = (t0, t1, name, fn) => S.push([t0, t1, name, fn]);
const F = { area: 'fun' };
const DUH = (st, y = 1.25) => [st.du.x, (st.du.y || 0) + y, st.du.z];
shot(0, RL.push1, 'Roulette', () => ({ roulette: true }));
shot(EV.start, EV.du1, 'Er hält dir Kuchen hin', (k) => ({ ...F, pos: L3([DUC.x - 0.3, 1.45, CK.z - 3.0], [DUC.x - 0.25, 1.45, CK.z - 2.85], sm(k)), tgt: [DUC.x + 1.0, 1.45, DUC.z + 0.2], fov: 50, focus: CK }));
shot(EV.du1, EV.und, 'Du schlägst ihn weg', (k, t) => ({ ...F, pos: L3([DUC.x - 0.5, 1.5, DUC.z - 1.9], [DUC.x - 0.45, 1.5, DUC.z - 1.75], sm(k)), tgt: [DUC.x + 0.6, 1.35, DUC.z + 0.1], fov: 50, focus: CK, shake: t > EV.weg - 0.05 && t < EV.weg + 0.25 ? 0.03 : 0 }));
shot(EV.und, EV.durch, 'Du rennst', (k, t, st) => ({ ...F, pos: [CK.x + 1.2, 2.3, CK.z - 3.0], tgt: DUH(st, 1.0), fov: 54, focus: CK }));
shot(EV.durch, EV.hinter, 'Durch die nächste Tür', (k) => ({ ...F, pos: L3([G1.x + 0.6, 1.6, G1.z + 0.8], [G1.x + 0.55, 1.6, G1.z + 0.6], sm(k)), tgt: [CK.x, 1.15, CK.z + CELL / 2], fov: 50, focus: G1 }));
shot(EV.hinter, EV.schritte, 'Hinter dir: Kichern', (k, t, st) => ({ ...F, pos: L3([G1.x - 0.3, 1.5, G1.z + 2.6], [G1.x - 0.25, 1.5, G1.z + 2.3], sm(k)), tgt: [G1.x, 1.3, CK.z + 2.5], fov: 50, focus: G1 }));
shot(EV.schritte, EV.ueberall, 'Schritte', (k) => ({ ...F, pos: [G1.x + 1.0, 0.55, G1.z + 0.6], tgt: [CK.x, 0.6, CK.z + CELL / 2], fov: 50, focus: G1 }));
shot(EV.ueberall, EV.rutschst, 'Ballons platzen', (k) => ({ ...F, pos: L3([G1.x + 0.4, 1.3, G1.z - 0.2], [G1.x + 0.35, 1.3, G1.z + 0.1], sm(k)), tgt: [G1.x, 2.7, G1.z + 3.0], fov: 64, focus: G1 }));
shot(EV.rutschst, EV.gang, 'Rutschen über Konfetti', (k, t, st) => ({ ...F, pos: [G1.x - 0.1, 0.5, G2.z - 1.2], tgt: DUH(st, 0.7), fov: 56, focus: G1 }));
shot(EV.gang, EV.eins, 'Gang voller Geschenke', (k) => ({ ...F, pos: L3([G2.x + 0.3, 2.3, G1.z + 0.8], [G2.x + 0.3, 2.25, G1.z + 1.2], sm(k)), tgt: [G2.x, 1.0, G2.z + 4], fov: 52, focus: G2 }));
shot(EV.eins, EV.vorbei1, 'Ein Geschenk wackelt', (k) => ({ ...F, pos: L3([WIG.x + 1.15, 0.95, WIG.z - 1.3], [WIG.x + 1.05, 0.9, WIG.z - 1.15], sm(k)), tgt: [WIG.x, 0.35, WIG.z], fov: 44, focus: G2 }));
shot(EV.vorbei1, EV.dann, 'Du rennst vorbei', (k, t, st) => ({ ...F, pos: [WIG.x - 0.6, 0.75, WIG.z + 1.2], tgt: DUH(st, 1.0), fov: 54, focus: G2 }));
shot(EV.dann, EV.riesiges, 'Am Bällebad', (k) => ({ ...F, pos: L3([PT.x + 0.7, 1.95, PIT.z0 - 3.2], [PT.x + 0.65, 1.92, PIT.z0 - 2.9], sm(k)), tgt: [PT.x, 0.45, PT.z + 0.3], fov: 54, focus: PT }));
shot(EV.riesiges, EV.springst, 'Riesiges Bällebad', (k) => ({ ...F, pos: L3([PIT.x1 + 0.4, 2.85, PIT.z0 - 0.5], [PIT.x1 + 0.35, 2.8, PIT.z0 - 0.3], sm(k)), tgt: [PT.x - 1.0, 0.3, PT.z + 1.2], fov: 62, focus: PT }));
shot(EV.springst, EV.tauchst, 'Du springst rein', (k, t, st) => ({ ...F, pos: [PT.x + 2.4, 1.25, PIT.z0 + 1.1], tgt: [PT.x - 0.1, 0.95, PIT.z0 + 0.1], fov: 56, focus: PT }));
shot(EV.tauchst, EV.stille, 'Untertauchen', (k) => ({ ...F, pos: L3([DIVE.x + 1.4, 1.25, DIVE.z - 1.6], [DIVE.x + 1.3, 1.2, DIVE.z - 1.45], sm(k)), tgt: [DIVE.x, 0.5, DIVE.z], fov: 48, focus: PT }));
shot(EV.stille, EV.ueber, 'Stille (von oben)', (k) => ({ ...F, pos: L3([PT.x + 0.2, 2.95, PT.z - 1.4], [PT.x + 0.2, 2.95, PT.z - 1.2], sm(k)), tgt: [PT.x, 0, PT.z + 0.2], fov: 62, focus: PT }));
shot(EV.ueber, EV.einer1, 'Über dir laufen sie vorbei', (k) => ({ ...F, pos: [DIVE.x + 0.1, 0.78, DIVE.z + 0.3], tgt: [DIVE.x - 0.2, 1.35, PIT.z0 - 0.5], fov: 62, focus: PT, hideDu: true }));
shot(EV.einer1, EV.er, 'Einer bleibt stehen', (k) => ({ ...F, pos: L3([PIT.x0 + 0.5, 1.35, PIT.z0 + 0.5], [PIT.x0 + 0.6, 1.33, PIT.z0 + 0.55], sm(k)), tgt: [DIVE.x + 0.3, 1.5, PIT.z0 - 0.45], fov: 50, focus: PT }));
shot(EV.er, EV.direkt, 'Er schnuppert', (k) => ({ ...F, pos: L3([DIVE.x + 1.1, 0.95, DIVE.z + 0.7], [DIVE.x + 1.05, 0.95, DIVE.z + 0.65], sm(k)), tgt: [DIVE.x + 0.3, 1.75, PIT.z0 - 0.3], fov: 50, focus: PT, hideDu: true }));
shot(EV.direkt, EV.steckt, 'Dein Gesicht zwischen den Bällen', (k, t, st) => ({ ...F, pos: L3([DIVE.x + 0.15, 0.92, DIVE.z - 1.35], [DIVE.x + 0.15, 0.9, DIVE.z - 1.2], sm(k)), tgt: [DIVE.x + 0.15, 0.62, DIVE.z], fov: 42, focus: PT }));
shot(EV.steckt, EV.ganz, 'Zettel', (k) => ({ ...F, pos: L3([NOTE.x + 0.3, 1.25, NOTE.z - 1.0], [NOTE.x + 0.25, 1.2, NOTE.z - 0.85], sm(k)), tgt: [NOTE.x, NOTE.y, NOTE.z], fov: 42, focus: PT }));
shot(EV.ganz, EV.ihr, 'Zettel (zerknittert)', (k) => ({ ...F, pos: L3([NOTE.x + 0.08, 0.98, NOTE.z - 0.32], [NOTE.x + 0.06, 0.95, NOTE.z - 0.28], sm(k)), tgt: [NOTE.x, NOTE.y, NOTE.z + 0.02], fov: 40, focus: PT, hideDu: true }));
shot(EV.ihr, EV.der, 'Zettel (Text)', (k) => ({ ...F, pos: [NOTE.x + 0.06, 0.95, NOTE.z - 0.28], tgt: [NOTE.x, NOTE.y, NOTE.z + 0.02], fov: 40, focus: PT, hideDu: true }));
shot(EV.der, EV.kletterst, 'Er geht weiter', (k) => ({ ...F, pos: [PIT.x0 + 0.6, 0.95, PT.z + 0.4], tgt: L3([DIVE.x + 0.3, 1.5, PIT.z0 - 0.45], [PIT.x1, 1.5, PIT.z0 - 0.45], sm(k)), fov: 50, focus: PT, hideDu: true }));
shot(EV.kletterst, EV.raum, 'Du kletterst raus', (k, t, st) => ({ ...F, pos: [PIT.x0 + 1.3, 1.6, PT.z - 1.9], tgt: [PIT.x0 - 0.2, 0.9, PT.z], fov: 52, focus: PT }));
shot(EV.raum, EV.bis, 'Raum voller Luftballons', (k) => ({ ...F, pos: L3([PIT.x0 + 1.5, 1.9, BR.z + 0.2], [PIT.x0 + 1.3, 1.88, BR.z + 0.18], sm(k)), tgt: [BR.x - 2, 1.4, BR.z], fov: 54, focus: BR }));
shot(EV.bis, EV.schiebst, 'Bis unter die Decke', (k) => ({ ...F, pos: [BR.x + 3.2, 1.1, BR.z], tgt: L3([BR.x + 1.5, 2.8, BR.z + 0.4], [BR.x + 1.3, 3.0, BR.z + 0.5], sm(k)), fov: 64, focus: BR, hideDu: true }));
shot(EV.schiebst, EV.langsam, 'Du schiebst dich durch', (k, t, st) => ({ ...F, pos: [BR.x - 1.4, 1.5, BR.z], tgt: DUH(st, 1.2), fov: 52, focus: BR }));
shot(EV.langsam, EV.einer2, 'Ganz langsam (Schulter)', (k, t, st) => ({ ...F, pos: [st.du.x + 2.1, 1.95, BR.z + 0.12], tgt: [BR.x - 3.5, 1.2, BR.z], fov: 52, focus: BR }));
shot(EV.einer2, EV.dann2, 'Einer platzt', (k, t, st) => ({ ...F, pos: [BR.x - 1.6, 1.5, BR.z], tgt: [POP1.x, 1.55, POP1.z - 0.2], fov: 50, focus: BR, shake: t > EV.platzt + 0.05 && t < EV.platzt + 0.3 ? 0.03 : 0 }));
shot(EV.dann2, EV.sie, 'Noch einer', (k, t) => ({ ...F, pos: [BR.x - 2.3, 1.05, BR.z + 0.05], tgt: [POP2.x, POP2.y - 0.3, POP2.z], fov: 54, focus: BR, shake: t > EV.einer3 + 0.02 && t < EV.einer3 + 0.3 ? 0.03 : 0 }));
shot(EV.sie, EV.rennst2, 'Sie haben dich gehört', (k, t, st) => ({ ...F, pos: [BR.x - 2.7, 1.75, BR.z - 0.35], tgt: [PIT.x0 - 0.4, 1.55, BR.z + 0.12], fov: 40, focus: BR }));
shot(EV.rennst2, EV.am, 'Du rennst', (k, t, st) => ({ ...F, pos: [EX.x - 1.4, 1.6, EX.z + 2.4], tgt: [EX.x + CELL / 2, 1.2, EX.z], fov: 54, focus: EX }));
shot(EV.am, EV.zwei, 'Ende des Gangs (Schulter)', (k) => ({ ...F, pos: L3([EX.x + 1.9, 1.85, EX.z - 0.4], [EX.x + 1.7, 1.83, EX.z - 0.35], sm(k)), tgt: [XW, 1.3, EX.z], fov: 54, focus: EX }));
shot(EV.zwei, EV.ueber2, 'Zwei Türen', (k) => ({ ...F, pos: L3([XW + 5.3, 1.6, EX.z], [XW + 5.0, 1.6, EX.z], sm(k)), tgt: [XW, 1.35, EX.z], fov: 56, focus: EX, hideDu: true }));
shot(EV.ueber2, EV.mit, 'Ausgang leuchtet', (k) => ({ ...F, pos: L3([XW + 2.0, 1.95, DL], [XW + 1.8, 1.95, DL], sm(k)), tgt: [XW, 2.25, DL], fov: 46, focus: EX, hideDu: true }));
shot(EV.mit, EV.rechte, 'Smiley', (k) => ({ ...F, pos: L3([XW + 1.15, 1.6, DL + 0.1], [XW + 1.0, 1.6, DL + 0.08], sm(k)), tgt: [XW, 1.55, DL], fov: 42, focus: EX, hideDu: true }));
shot(EV.rechte, EV.kein, 'Die graue Tür', (k) => ({ ...F, pos: L3([XW + 2.7, 1.5, DR - 0.5], [XW + 2.5, 1.5, DR - 0.45], sm(k)), tgt: [XW, 1.15, DR], fov: 48, focus: EX, hideDu: true }));
shot(EV.kein, EV.dahinter, 'Kein Schild', (k) => ({ ...F, pos: [XW + 2.3, 1.75, DR - 1.3], tgt: [XW, 1.6, DR], fov: 50, focus: EX, hideDu: true }));
shot(EV.dahinter, EV.dunkel, 'Dahinter', (k) => ({ ...F, pos: L3([XW + 1.75, 1.3, DR - 1.6], [XW + 1.6, 1.28, DR - 1.45], sm(k)), tgt: [XW, 1.1, DR - 0.05], fov: 46, focus: EX, hideDu: true }));
shot(EV.dunkel, EV.kichern2, 'Nur Dunkelheit', (k) => ({ ...F, pos: L3([XW + 1.4, 1.25, DR - 1.25], [XW + 1.15, 1.2, DR - 1.0], sm(k)), tgt: [XW, 1.05, DR + 0.05], fov: 44, focus: EX, hideDu: true }));
shot(EV.kichern2, EV.q, 'Das Kichern kommt näher', (k, t, st) => ({ ...F, pos: [EX.x - 1.6, 1.55, EX.z - 0.9], tgt: [BR.x, 1.6, BR.z], fov: 42, focus: EX }));
shot(EV.q, DUR + 1, 'Frage', (k) => ({ ...F, pos: L3([EX.x + 2.3, 2.25, EX.z], [EX.x + 2.0, 2.2, EX.z], sm(k)), tgt: [XW, 1.35, EX.z], fov: 56, focus: EX, hidePG: true }));
export const SHOTS = S;

// ---------------- Untertitel (1 Wort) ----------------
const Rr = '#ff3b30', G = '#3fe07a', Y = '#ffd23f';
const COL = { Kuchen: Rr, weg: Rr, rennst: Rr, Kichern: Rr, platzen: Rr, Geschenke: Y, wackelt: Rr, Bällebad: Y, Stille: Rr, schnuppert: Rr, Zettel: Y, Lächeln: Y, lügt: Rr, immer: Rr, Luftballons: Y, platzt: Rr, gehört: Rr, Türen: Y, Ausgang: G, Smiley: Y, grau: Y, graue: Y, Dunkelheit: Rr, näher: Rr, Kommentare: Y };
export const CAPS = WORDS.map((x, i) => { const raw = x.w.replace(/[.,:?!]/g, ''); const nxt = WORDS[i + 1]; return { s: x.s, e: nxt ? Math.min(nxt.s, x.e + 0.3) : x.e + 0.4, t: raw.toUpperCase(), c: COL[raw] || null }; });
