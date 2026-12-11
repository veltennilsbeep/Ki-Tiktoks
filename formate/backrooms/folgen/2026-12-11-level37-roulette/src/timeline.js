// Handlung, Figuren, Kamera-Shots und Wort-Untertitel – Takt aus plan/timeline.json (Untertitel ohne Voice-over).
import { RL } from './roulette.js';
const J = await (await fetch('./plan/timeline.json')).json();
export const VO_OFF = 0;
export const WORDS = J.words.map(w => ({ w: w.w, s: w.s + VO_OFF, e: w.e + VO_OFF }));
export const INTRO = J.intro || [];
export const DUR = +(WORDS[WORDS.length - 1].e + 1.4).toFixed(2);
// Startzeit des n-ten Vorkommens eines Wortes
export function wt(word, n = 1) { let k = 0; for (const x of WORDS) if (x.w.replace(/[.,:?!]/g, '') === word && ++k === n) return x.s; throw new Error('Wort fehlt: ' + word + ' ' + n); }

const PI = Math.PI, W_ = -PI / 2, E_ = PI / 2, N_ = 0, S_ = PI;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const L3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const angLerp = (a, b, k) => { let d = b - a; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return a + d * k; };

// Keyframes [t, x, z, head]. Gehen: Phase aus zurückgelegtem Weg, Ausschlag aus Geschwindigkeit
const STRIDE = 4.6; // rad pro Meter (≈ 1,35 m pro Doppelschritt)
function kf(t, K) {
  let dist = 0;
  for (let i = 0; i < K.length - 1; i++) {
    const [t0, x0, z0, h0] = K[i], [t1, x1, z1, h1] = K[i + 1]; const d = Math.hypot(x1 - x0, z1 - z0);
    if (t < t1 || i === K.length - 2) {
      const k = cl((t - t0) / (t1 - t0)); const v = d / Math.max(0.01, t1 - t0); const moving = d > 0.01 && t >= t0 && t <= t1;
      // Anlauf/Auslauf weich: Ausschlag am Segmentrand etwas kleiner
      const walk = moving ? cl(v / 1.4, 0.25, 1.45) * (0.75 + 0.25 * Math.sin(Math.PI * cl(k))) : 0;
      return { x: lerp(x0, x1, k), z: lerp(z0, z1, k), head: angLerp(h0, h1, cl(k * 3)), walk, phase: (dist + d * k) * STRIDE * (v > 3 ? 0.78 : 1) };
    }
    dist += d;
  }
}

// ---------------- Ereignisse ----------------
export const EV = {};
const T = (k, v) => (EV[k] = v);
T('start', RL.push1); T('sonntag', wt('Wie')); T('umk', wt('Du', 2)); T('aber', wt('Aber')); T('tuer1', wt('eine', 1)); T('nie', wt('Die', 1)); T('betreten', wt('Betreten')); T('gefahr', wt('Gefahr'));
T('rein', wt('Du', 3)); T('hinter1', wt('Hinter', 1)); T('zu', wt('zu')); T('dreh', wt('Du', 4)); T('dieTuer', wt('Die', 2)); T('weg', wt('weg', 1)); T('vor', wt('Vor')); T('dieEs', wt('die', 3)); T('becken', wt('Becken', 1));
T('auf', wt('Auf')); T('liegt', wt('liegt')); T('regel1', wt('Regel', 1)); T('weiter', wt('Du', 5)); T('nur', wt('Nur')); T('dann', wt('Dann')); T('pfiff1', wt('ein', 2));
T('ganz', wt('Ganz')); T('steht', wt('steht')); T('starrt', wt('Er', 1)); T('ruehr', wt('Du', 6)); T('licht', wt('Das')); T('ploetz', wt('Und', 1)); T('weg2', wt('weg', 2));
T('renn', wt('Du', 7)); T('naechste', wt('In')); T('steg', wt('Ein', 1)); T('links2', wt('links')); T('tiefes', wt('tiefes')); T('amEnde', wt('Am', 1)); T('notaus', wt('Notausgang'));
T('fast', wt('Du', 8)); T('zumachen', wt('Du', 9)); T('da', wt('Da')); T('hinter', wt('Hinter', 2)); T('pfiff3', wt('Ein', 2)); T('rand', wt('Am', 2)); T('krallen', wt('krallen')); T('haende', wt('Hände'));
T('augen', wt('Und', 2)); T('starren', wt('starren')); T('q', wt('Machst')); T('oder', wt('Oder'));
T('slam', EV.zu - 0.05); T('vanish', EV.weg - 0.1);
T('end', DUR);

const DX = 3.83, DZ = 25.45; // Tür in der Westwand der Umkleide, Laufweg z = 25.45
const PEEK = { x: -17.4, z: 104.32 };
const BMX = -47.5; // steht im Schatten zwischen den Lichtinseln
export { PEEK };
export function TL(t) {
  const st = { area: 'hall', du: { x: 0, z: 0, head: 0, s: {} }, bm: { x: -60, z: 36, head: E_, vis: false, s: {} }, blocked: false, pfiff: 0, flick: 1, door: 0, peek: null, newDoor: 0.95, doorGone: false };
  const du = st.du, bm = st.bm;
  const setDu = (o, s = {}) => { Object.assign(du, { x: o.x, z: o.z, head: o.head }); du.s = { walk: o.walk, phase: o.phase, ...s }; };
  // neue Tür: halb offen → beim Reingehen weiter auf → fällt zu → verschwindet
  st.newDoor = t < EV.rein - 0.3 ? 0.95 : t < EV.hinter1 + 0.4 ? 0.95 + 0.3 * sm((t - EV.rein + 0.3) / 0.5) : 1.25 * (1 - Math.pow(cl((t - (EV.slam - 0.32)) / 0.32), 2.2));
  st.doorGone = t >= EV.vanish;
  if (t < EV.aber) { st.area = 'normal'; setDu(kf(t, [[EV.start, 7.2, 13.4, N_], [EV.umk + 0.5, 9.4, 19.8, N_], [EV.aber, 10.3, 22.3, N_]]), { expr: 'neutral' }); }
  else if (t < EV.rein) { st.area = 'corr';
    const k = kf(t, [[EV.aber, 10.3, 22.3, N_], [EV.tuer1 - 0.1, 10.1, 24.3, N_], [EV.tuer1 + 0.35, 10.1, 24.35, W_], [EV.betreten + 0.2, 10.1, 24.35, W_], [EV.rein, 5.4, DZ, W_]]);
    setDu(k, { expr: t < EV.tuer1 ? 'neutral' : 'confused', look: t > EV.aber + 0.3 && t < EV.tuer1 ? Math.sin((t - EV.aber) * 3) * 0.5 : 0 }); }
  else if (t < EV.auf) { // durch die Tür, Tür fällt zu, verschwindet, Reveal
    const k = kf(t, [[EV.rein, 5.4, DZ, W_], [EV.hinter1 + 0.2, 2.4, DZ, W_], [EV.zu, 2.2, DZ, W_], [EV.dreh, 2.2, DZ, W_], [EV.dreh + 0.45, 2.2, DZ, E_], [EV.vor, 2.2, DZ, E_], [EV.vor + 0.45, 2.2, DZ, W_], [EV.becken + 0.4, 1.9, 25.4, W_], [EV.auf, 1.9, 25.4, W_]]);
    setDu(k, { expr: t < EV.zu ? 'worried' : t < EV.weg ? 'scared' : 'panic', shake: t > EV.zu && t < EV.zu + 0.3, arms: t > EV.weg + 0.15 && t < EV.vor ? 'wall' : null, look: t > EV.dieEs && t < EV.auf ? Math.sin((t - EV.dieEs) * 2.2) * 0.8 : 0 });
    st.area = t < EV.hinter1 ? 'corr' : 'hall'; }
  else if (t < EV.weiter) { setDu(kf(t, [[EV.auf, 1.9, 25.4, W_], [EV.auf + 0.5, 1.9, 25.35, W_ - 0.5], [EV.weiter, 1.9, 25.35, W_ - 0.5]]), { expr: 'worried' }); du.vis = t < EV.liegt; }
  else if (t < EV.pfiff1) { setDu(kf(t, [[EV.weiter, -3.2, 36, W_], [EV.pfiff1, -9.5, 36, W_]]), { expr: 'worried' });
    if (t >= EV.nur && t < EV.dann) Object.assign(bm, { x: -46, z: 31.2, head: E_, vis: true, dark: 0.16, s: { whistle: false } }); }
  else if (t < EV.renn) { // Pfiff 1: erstarren, Bademeister ganz hinten im Dunkeln, Licht flackert, weg
    setDu({ x: -9.5, z: 36, head: W_, walk: 0, phase: 0 }, { expr: 'panic', arms: 'freeze', shake: t < EV.weg2 }); st.pfiff = t < EV.weg2 + 0.2 ? 1 : 0;
    const blackout = t > EV.ploetz - 0.35 && t < EV.ploetz - 0.05;
    if (t < EV.ploetz - 0.2) Object.assign(bm, { x: BMX, z: 38.05, head: E_, vis: true, s: { whistle: true, look: 0, sil: 0.82 } });
    st.flick = blackout ? 0.03 : (t > EV.licht && t < EV.ploetz ? (Math.sin(t * 41) > 0.3 || Math.sin(t * 13.7) > 0.85 ? 0.15 : 1) : (Math.sin(t * 29) > 0.93 ? 0.55 : 1));
  }
  else if (t < EV.fast) { // Rennen in die nächste Halle
    let k;
    if (t < EV.naechste) k = kf(t, [[EV.renn, -9.8, 36, W_], [EV.naechste, -14.2, 36, W_]]);
    else if (t < EV.steg) k = kf(t, [[EV.naechste, -20, 43.5, N_], [EV.steg, -20, 49.5, N_]]);
    else if (t < EV.links2) k = kf(t, [[EV.steg, -20, 61.5, N_], [EV.links2, -20, 67.5, N_]]);
    else if (t < EV.tiefes) k = kf(t, [[EV.links2, -20, 72.5, N_], [EV.tiefes, -20, 76.0, N_]]);
    else if (t < EV.amEnde) k = kf(t, [[EV.tiefes, -20, 80.5, N_], [EV.amEnde, -20, 85.0, N_]]);
    else if (t < EV.notaus) k = kf(t, [[EV.amEnde, -20, 96.5, N_], [EV.notaus, -20, 103.2, N_]]);
    else k = kf(t, [[EV.notaus, -20, 103.2, N_], [EV.fast, -20, 105.5, N_]]);
    setDu(k, { expr: 'worried', arms: t > EV.notaus + 0.4 ? 'reach' : null }); st.area = t < EV.steg ? 'hall' : 'room2';
  }
  else { st.area = 'room2'; // Notausgang
    const k = kf(t, [[EV.fast, -20, 105.5, N_], [EV.fast + 0.9, -20, 107.6, N_], [EV.zumachen, -19.85, 108.3, N_], [EV.zumachen + 0.55, -19.85, 108.3, S_], [EV.end, -19.85, 108.3, S_]]);
    setDu(k, { expr: t < EV.da ? 'worried' : 'panic', arms: t > EV.zumachen + 0.4 ? 'reach' : null, shake: t > EV.da });
    st.door = t < EV.fast ? 0 : t < EV.zumachen + 0.6 ? sm((t - EV.fast - 0.15) / 0.6) : 1 - 0.12 * sm((t - EV.zumachen - 0.6) / 0.9);
    st.pfiff = t >= EV.da ? 1 : 0; st.flick = t > EV.pfiff3 && t < EV.rand ? (Math.sin(t * 41) > 0.2 ? 0.2 : 1) : 1;
    if (t >= EV.rand - 0.3) st.peek = { vis: true, x: PEEK.x, z: PEEK.z, s: { hands: sm((t - EV.krallen) / 0.22), rise: sm((t - EV.augen) / 0.7), look: 0.5 } };
  }
  return st;
}

// ---------------- Kamera ----------------
const S = [];
const shot = (t0, t1, name, fn) => S.push([t0, t1, name, fn]);
shot(0, RL.push1, 'Roulette', (k, t) => ({ roulette: true }));
// Normales Hallenbad
shot(EV.start, EV.sonntag, 'Hallenbad weit, Sonne', (k) => ({ pos: L3([20.6, 3.9, -1.4], [20.2, 3.7, -0.8], sm(k)), tgt: [9.0, 0.6, 14.0], fov: 52, area: 'normal' }));
shot(EV.sonntag, EV.umk, 'Seitlich übers Becken', (k, t, st) => ({ pos: [st.du.x + 4.6, 1.0, st.du.z + 1.6], tgt: [st.du.x, 1.25, st.du.z - 0.2], fov: 42, area: 'normal' }));
shot(EV.umk, EV.aber, 'Hinter dir zur Umkleide', (k, t, st) => ({ pos: [st.du.x - 1.6, 1.95, st.du.z - 3.6], tgt: [10.3, 1.4, 22], fov: 46, area: 'normal' }));
// Umkleide
shot(EV.aber, EV.tuer1, 'Umkleide weit', (k) => ({ pos: L3([4.7, 2.35, 30.2], [4.9, 2.3, 30.0], sm(k)), tgt: [11.2, 0.9, 23.4], fov: 56, area: 'corr' }));
shot(EV.tuer1, EV.nie, 'Die Tür', (k) => ({ pos: L3([11.6, 1.65, 23.3], [11.3, 1.62, 23.4], sm(k)), tgt: [3.8, 1.15, 25.6], fov: 44, area: 'corr' }));
shot(EV.nie, EV.betreten, 'Gesicht', (k) => ({ pos: L3([7.6, 1.5, 23.7], [7.75, 1.5, 23.75], sm(k)), tgt: [10.1, 1.4, 24.35], fov: 42, area: 'corr' }));
shot(EV.betreten, (EV.betreten + EV.rein) / 2, 'Tür mit Aufkleber', (k) => ({ pos: L3([7.6, 1.65, 28.3], [7.3, 1.62, 28.0], sm(k)), tgt: [4.2, 1.2, 25.7], fov: 46, area: 'corr' }));
shot((EV.betreten + EV.rein) / 2, EV.rein, 'Du gehst zur Tür', (k) => ({ pos: L3([11.9, 1.8, 25.9], [11.6, 1.8, 25.85], sm(k)), tgt: [3.8, 1.15, 25.6], fov: 46, area: 'corr' }));
shot(EV.rein, EV.hinter1, 'Rein (aus der Halle)', (k, t) => ({ pos: L3([-0.9, 1.7, 23.6], [-0.7, 1.7, 23.75], sm(k)), tgt: [3.8, 1.2, 25.6], fov: 46, area: 'hall' }));
shot(EV.hinter1, EV.zu, 'Tür fällt zu', (k) => ({ pos: [-2.3, 1.6, 23.6], tgt: [3.0, 1.3, 25.55], fov: 44, area: 'hall' }));
shot(EV.zu, EV.dreh, 'Zu', (k, t) => ({ pos: L3([1.2, 1.45, 23.6], [1.3, 1.45, 23.75], sm(k)), tgt: [3.8, 1.15, 25.65], fov: 46, area: 'hall', shake: t < EV.zu + 0.25 ? 0.05 : 0 }));
shot(EV.dreh, EV.dieTuer, 'Du drehst dich um', (k) => ({ pos: [-1.0, 1.75, 26.4], tgt: [3.8, 1.25, 25.6], fov: 46 }));
shot(EV.dieTuer, EV.vor, 'Tür weg', (k, t) => ({ pos: L3([-0.6, 1.6, 27.4], [-0.4, 1.6, 27.3], sm(k)), tgt: [3.8, 1.15, 25.65], fov: 46, shake: t > EV.vanish - 0.05 && t < EV.vanish + 0.25 ? 0.04 : 0 }));
shot(EV.vor, EV.dieEs, 'Reveal über die Schulter', (k) => ({ pos: L3([3.62, 2.05, 25.75], [3.55, 2.2, 25.75], sm(k)), tgt: [-14, -0.4, 25.3], fov: L3([68], [62], sm(k))[0] }));
shot(EV.dieEs, EV.becken, 'Endloser Steg, tief', (k) => ({ pos: L3([-12.5, 0.55, 35.6], [-13.5, 0.55, 35.6], sm(k)), tgt: [-60, 1.4, 36.4], fov: 44 }));
shot(EV.becken, EV.auf, 'Becken von oben weit', (k) => ({ pos: L3([-5.6, 5.6, 52.6], [-6.6, 5.4, 52.4], sm(k)), tgt: [-44, 0, 41], fov: 50 }));
shot(EV.auf, EV.liegt, 'Du schaust runter', (k) => ({ pos: [-0.8, 1.5, 26.9], tgt: [1.7, 1.0, 25.3], fov: 44 }));
shot(EV.liegt, EV.weiter, 'Zettel (POV)', (k, t) => ({ pos: L3([2.2, 1.6, 25.4], [1.95, 1.3, 25.3], sm((t - EV.liegt) / 1.6)), tgt: [1.2 + Math.sin(t * 0.8) * 0.03, 0, 25.02], fov: 46 }));
shot(EV.weiter, EV.nur, 'Du gehst weiter', (k, t, st) => ({ pos: [st.du.x - 4.6, 0.95, 34.5], tgt: [st.du.x - 0.4, 1.3, 36.3], fov: 42 }));
shot(EV.nur, EV.dann, 'Wasser, hinten eine Gestalt', (k) => ({ pos: L3([-12, 0.42, 30.6], [-13, 0.42, 30.6], sm(k)), tgt: [-46, 1.1, 31.2], fov: 38 }));
shot(EV.dann, EV.pfiff1, 'Von hinten', (k, t, st) => ({ pos: [st.du.x + 3.6, 2.3, 37.2], tgt: [st.du.x - 3, 1.0, 35.8], fov: 46 }));
shot(EV.pfiff1, EV.ganz, 'Pfiff: Gesicht', (k) => ({ pos: L3([-13.2, 1.52, 35.75], [-12.2, 1.5, 35.82], 1 - Math.pow(1 - cl(k * 3), 3)), tgt: [-9.5, 1.42, 36], fov: 40, shake: 0.015 }));
shot(EV.ganz, EV.steht, 'Ganz hinten', (k) => ({ pos: [-7.5, 1.75, 36.4], tgt: L3([BMX + 2, 1.6, 37.5], [BMX, 1.8, 37.8], sm(k)), fov: L3([24], [18], sm(k))[0] }));
shot(EV.steht, EV.starrt, 'Steht jemand (tele)', (k) => ({ pos: L3([BMX + 12.8, 1.15, 35.2], [BMX + 11.8, 1.15, 35.4], sm(k)), tgt: [BMX, 1.9, 38.0], fov: 22 }));
shot(EV.starrt, EV.ruehr, 'Augen', (k) => ({ pos: L3([BMX + 4.9, 2.4, 36.4], [BMX + 4.5, 2.45, 36.5], sm(k)), tgt: [BMX, 2.5, 38.0], fov: 34 }));
shot(EV.ruehr, EV.licht, 'Du rührst dich nicht', (k) => ({ pos: L3([-11.6, 1.5, 35.65], [-11.4, 1.5, 35.7], sm(k)), tgt: [-9.5, 1.45, 36], fov: 38 }));
shot(EV.licht, EV.ploetz, 'Licht flackert, weit', (k) => ({ pos: [-4.2, 2.3, 34.0], tgt: [-30, 1.2, 37.4], fov: 34 }));
shot(EV.ploetz, EV.renn, 'Er ist weg', (k) => ({ pos: [BMX + 12.8, 1.15, 35.2], tgt: [BMX, 1.9, 38.0], fov: 22 }));
shot(EV.renn, EV.naechste, 'Rennen', (k, t, st) => ({ pos: [-18.6, 1.05, 34.5], tgt: [st.du.x, 1.25, 36], fov: 42, area: 'hall' }));
shot(EV.naechste, EV.steg, 'Zum Bogen', (k, t, st) => ({ pos: [-20, 1.35, st.du.z - 3.6], tgt: [-20, 1.9, st.du.z + 8], fov: 46, area: 'hall' }));
// Raum 2
shot(EV.steg, EV.links2, 'Steg von oben weit', (k, t, st) => ({ pos: L3([-20, 5.2, 59.2], [-20, 5.0, 60.0], sm(k)), tgt: [-20, 0, 82], fov: 46, area: 'room2' }));
shot(EV.links2, EV.tiefes, 'Tief über dem Wasser', (k, t, st) => ({ pos: [-16.9, 0.6, st.du.z - 2.6], tgt: [-20.1, 1.0, st.du.z + 0.2], fov: 46, area: 'room2' }));
shot(EV.tiefes, EV.amEnde, 'Vogelperspektive', (k, t, st) => ({ pos: [-21.2, 4.6, st.du.z - 4.8], tgt: [-20, 0.2, st.du.z + 1.2], fov: 46, area: 'room2' }));
shot(EV.amEnde, EV.notaus, 'Hinten: Tür', (k, t, st) => ({ pos: [-20.3, 2.3, st.du.z - 4.6], tgt: [-20, 1.5, 108], fov: 44, area: 'room2' }));
shot(EV.notaus, EV.fast, 'Notausgang', (k) => ({ pos: L3([-20.5, 1.7, 101.6], [-20.45, 1.72, 101.9], sm(k)), tgt: [-20, 2.0, 108], fov: 46, area: 'room2' }));
shot(EV.fast, EV.zumachen, 'Aus dem Treppenhaus', (k) => ({ pos: [-19.0, 1.6, 111.2], tgt: [-20, 1.35, 107.2], fov: 50, area: 'room2' }));
shot(EV.zumachen, EV.da, 'Tür zumachen', (k) => ({ pos: L3([-21.0, 1.55, 104.9], [-20.95, 1.55, 105.2], sm(k)), tgt: [-19.9, 1.35, 108.3], fov: 44, area: 'room2' }));
shot(EV.da, EV.hinter, 'Erstarrt', (k) => ({ pos: [-20.3, 1.5, 106.2], tgt: [-19.85, 1.45, 108.3], fov: 42, area: 'room2', shake: 0.006 }));
shot(EV.hinter, EV.pfiff3, 'Hinter dir', (k) => ({ pos: L3([-19.1, 1.75, 110.3], [-19.15, 1.72, 110.1], sm(k)), tgt: [-19.9, 0.6, 100], fov: 60, area: 'room2' }));
shot(EV.pfiff3, EV.rand, 'Pfiff 3: Gesicht', (k) => ({ pos: L3([-20.6, 1.5, 105.4], [-20.5, 1.5, 106.1], 1 - Math.pow(1 - cl(k * 3), 3)), tgt: [-19.85, 1.45, 108.3], fov: 40, shake: 0.012, area: 'room2' }));
shot(EV.rand, EV.haende, 'Beckenrand', (k) => ({ pos: L3([-20.9, 1.75, 106.9], [-20.7, 1.7, 106.8], sm(k)), tgt: [PEEK.x, 0.1, PEEK.z], fov: 44, area: 'room2' }));
shot(EV.haende, EV.augen, 'Hände', (k) => ({ pos: L3([-17.95, 0.8, 106.0], [-17.9, 0.77, 105.9], sm(k)), tgt: [PEEK.x, 0.12, PEEK.z], fov: 44, area: 'room2' }));
shot(EV.augen, EV.starren, 'Augen steigen', (k) => ({ pos: L3([-17.75, 0.52, 105.85], [-17.7, 0.5, 105.78], sm(k)), tgt: [PEEK.x, 0.24, PEEK.z], fov: 42, area: 'room2' }));
shot(EV.starren, EV.q, 'Seine Sicht', (k) => ({ pos: [PEEK.x - 0.05, 0.32, PEEK.z + 0.05], tgt: [-19.85, 1.3, 108.3], fov: 40, area: 'room2', hidePeek: true }));
shot(EV.q, DUR + 1, 'Frage: du hältst die Tür', (k) => ({ pos: L3([-20.9, 1.5, 104.3], [-20.8, 1.5, 104.7], sm(k)), tgt: [-19.85, 1.4, 108.3], fov: 46, area: 'room2', hidePeek: true }));
export const SHOTS = S;

// ---------------- Untertitel (1 Wort) ----------------
const R = '#ff3b30', G = '#3fe07a', Y = '#ffd23f';
const DISP = { 'siebenunddreißig': '37', 'Backrooms-Roulette': 'BACKROOMS-ROULETTE' };
const COL = { Poolrooms: Y, '37': Y, Schwimmbad: Y, Tür: Y, Gefahr: R, weg: R, Halle: Y, rechts: R, nicht: R, weg: R, Zettel: Y, Regel: Y, eins: Y, zwei: Y, Pfiff: R, erstarre: R, tiefe: R, tiefen: R, tiefes: R, Wasser: R, Bademeister: R, flackert: Y, Notausgang: G, Hände: R, Augen: R, zu: G, stehen: Y };
export const CAPS = WORDS.map((x, i) => { const raw = x.w.replace(/[.,:?!]/g, ''); const d = DISP[raw] || raw.toUpperCase(); const nxt = WORDS[i + 1]; return { s: x.s, e: nxt ? Math.min(nxt.s, x.e + 0.3) : x.e + 0.4, t: d, c: COL[DISP[raw] || raw] || null }; });
