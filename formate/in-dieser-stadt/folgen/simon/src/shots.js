// Kamera „Simon sagt“: Shot-Liste im ~1,5-s-Takt. Jede Einstellung = genau eine ruhige Bewegung, harte Schnitte.
import * as THREE from 'three';
import { S, E, W, DUR } from './timeline.js';
import { ease } from './assets.js';
import { V, PLAZA_Y, PROM_Y, FOUNT, TOWER, TOWER_H, BENCH_X, SEATS, HOME, STATION_Z } from './world.js';
import { C, P } from './story.js';

let WD = null; export function bindWorld(w) { WD = w; }
const f = v => (typeof v === 'function' ? v() : v).clone();
const head = (av, dy = 0) => () => { const a = av(); a.updateMatrixWorld(true); const v = new THREE.Vector3(); a.userData.head.getWorldPosition(v); return v.add(V(0, 0.22 * a.scale.x + dy, 0)); };
const move = (p0, p1, t0, fov = 46, t1 = null) => k => { const a = f(p0), b = f(p1), x = f(t0), y = t1 ? f(t1) : x; return { pos: a.lerp(b, k), target: x.lerp(y, k), fov }; };
const orbit = (c, r, h, a0, a1, fov = 46, r1 = r, h1 = h, ty = 0) => k => { const cc = f(c); const a = THREE.MathUtils.degToRad(a0 + (a1 - a0) * k); const rr = r + (r1 - r) * k, hh = h + (h1 - h) * k; return { pos: cc.clone().add(V(Math.sin(a) * rr, hh, Math.cos(a) * rr)), target: cc.add(V(0, ty, 0)), fov }; };
/** Kamera im lokalen Rahmen einer Figur: o = [seitlich, hoch, vorne] (vorne = Blickrichtung) */
const nl = (obj, pt, o0, o1, fov = 40) => k => { const o = obj(); const h = pt(); const ry = o.rotation.y; const v = V(...o0).lerp(V(...o1), k);
  const off = V(v.x * Math.cos(ry) + v.z * Math.sin(ry), v.y, -v.x * Math.sin(ry) + v.z * Math.cos(ry)); return { pos: h.clone().add(off), target: h, fov }; };
const add = (p, x, y, z) => p.clone().add(V(x, y, z));
const Hm = (x, y, z) => V(HOME.x + x, y, HOME.z + z);
const Y = PLAZA_Y;

function plan() {
  const ich = () => WD.ich, phil = () => WD.phil, sim = () => WD.simon, papaG = () => WD.papaG, papa = () => WD.papa, simG = () => WD.simonG;
  const simH = (dy = 0) => head(sim, dy);
  const megaPt = () => WD.megaS.position.clone();
  const seat = i => SEATS[i].clone();
  const TOP = V(0, Y + TOWER_H + 6, TOWER.z + 3.6);       // Simons Kopfhöhe ungefähr
  return [
    // S0 Hook: Totale über den Kirchplatz zum Turm (Simon klein oben) -> eingefrorener Passant
    [0, move(V(2.6, 2.4, 32), V(2.0, 3.6, 28), V(0, 12, -16), 50, V(0, 16, -18))],
    [C.freeze0 + 0.05, nl(() => WD.adults[5], head(() => WD.adults[5], -0.15), [0.9, 0.0, 1.9], [0.7, 0.05, 1.6], 40)],
    // S1 Kirchturm: Fahrt von der Uhr hoch zu Simon
    [S(1) - 0.04, move(V(3.5, Y + 12, TOWER.z + 18), V(3.0, Y + 19, TOWER.z + 17), V(0, Y + 15.5, TOWER.z + 4), 44, V(0, Y + 25, TOWER.z + 4))],
    // S2 Babygesicht (nah) -> Megafon
    [S(2) - 0.04, move(add(TOP, -2.2, 0.6, 9.5), add(TOP, -1.5, 0.4, 8.3), simH(-0.3), 40)],
    [W(2, 'goldenem') - 0.1, move(() => add(megaPt(), 2.0, 2.2, 6.5), () => add(megaPt(), 1.6, 1.9, 5.5), megaPt, 40)],
    // S3 hebt das Megafon (Untersicht) -> Leute klein und steif von oben
    [S(3) - 0.04, move(V(-6, Y + 1.6, TOWER.z + 18), V(-5, Y + 1.4, TOWER.z + 16.5), V(0, Y + 22, TOWER.z + 3), 50, V(0, Y + 24, TOWER.z + 3))],
    [W(3, 'bewegst') - 0.1, move(() => add(simH()(), 1.2, -1.2, 2.2), () => add(simH()(), 1.6, -1.4, 2.6), V(3, 0, 10), 48, V(4, 0, 9))],
    // S4 Nase-Mann zuckt, Ploff -> Bank
    [S(4) - 0.04, nl(() => WD.nase, head(() => WD.nase, -0.2), [-0.7, 0.1, 2.0], [-0.55, 0.1, 1.7], 42)],
    [W(4, 'Bank') - 0.12, move(add(seat(4), 3.4, 0.9, 2.6), add(seat(4), 3.0, 0.85, 2.0), add(seat(4), 0, 0.4, 0), 44)],
    // S5 Für immer: entlang der Bank -> S6 Oma mit Hund
    [S(5) - 0.04, move(add(seat(6), 2.2, 1.2, -2.5), add(seat(9), 2.2, 1.3, -2.5), add(seat(14), 0, 0.4, 3), 46, add(seat(18), 0, 0.4, 3))],
    [S(6) - 0.04, move(add(seat(2), 3.6, 1.0, -1.9), add(seat(2), 3.2, 0.95, -1.6), add(seat(2), 0.5, 0.1, 0), 44)],
    // S7 Simon sagt: Hüpfen (Simon mit Megafon)
    [S(7) - 0.04, move(() => add(simH()(), 5.5, -3.0, 12), () => add(simH()(), 4.4, -2.8, 10.5), simH(-1.2), 44)],
    // S8 Die ganze Stadt hüpft (Totale)
    [S(8) - 0.04, move(V(-9, 3.5, 20), V(-7.5, 3.2, 18.5), V(4, 1.5, 0), 50)],
    // S9 Sogar der Bus
    [S(9) - 0.04, move(V(4.5, 2.6, 57), V(4.0, 2.4, 55.5), () => V(WD.bus.position.x, 1.8, 42.5), 50)],
    // S10 Hochzeit: Totale vor dem Portal (Turm mit Simon dahinter) -> Pfarrer + Paar
    [S(10) - 0.04, move(V(5.5, 2.4, P.arch.z + 13), V(4.5, 2.6, P.arch.z + 11.5), V(0, 4.5, P.arch.z - 2), 50, V(0, 6.5, P.arch.z - 2))],
    [W(10, 'Sie') - 0.06, move(V(0.8, 1.8, P.arch.z + 4.6), V(0.5, 1.75, P.arch.z + 3.9), V(0, 1.45, P.arch.z - 0.2), 44)],
    // S11 Ploff, Braut allein -> Bräutigam auf der Bank
    [S(11) - 0.04, nl(() => WD.braut, head(() => WD.braut, -0.15), [0.9, 0.05, 1.8], [0.75, 0.05, 1.5], 42)],
    [W(11, 'Bräutigam') - 0.1, move(add(seat(3), 2.9, 0.75, 1.6), add(seat(3), 2.6, 0.7, 1.2), add(seat(3), 0, 0.45, 0), 42)],
    // S12 Die Bank reicht bis zum Bahnhof: langer Flug
    [S(12) - 0.04, move(add(seat(4), 2.8, 2.4, 2), add(seat(24), 3.0, 3.2, 2), V(BENCH_X, 3, STATION_Z), 46, V(BENCH_X, 5, STATION_Z + 4))],
    // S13 Ganz vorne: Papa -> S14 Seit vier Jahren
    [S(13) - 0.04, nl(papaG, head(papaG, -0.3), [0.5, 0.2, 2.6], [0.4, 0.2, 2.2], 42)],
    [S(14) - 0.04, orbit(() => add(seat(0), 0, 0.2, 0.6), 3.4, 0.6, 115, 75, 42)],
    // S15 Denkmal: Erzähler stocksteif, Taube landet
    [S(15) - 0.04, nl(ich, head(ich, 0.05), [0.9, 0.35, 2.4], [0.7, 0.3, 2.0], 42)],
    // S16 Mama tätschelt
    [S(16) - 0.04, move(add(P.ich, -0.2, 1.6, 5.0), add(P.ich, 0.1, 1.55, 4.4), add(P.ich, -0.7, 1.3, 0.4), 44)],
    // S17 Philipp zappelt
    [S(17) - 0.04, nl(phil, head(phil, -0.1), [-0.4, 0.05, 1.6], [-0.3, 0.05, 1.35], 40)],
    // S18 Simon hebt das Megafon im Hintergrund, Erzähler greift die Hände
    [S(18) - 0.04, move(add(P.ich, 1.6, 0.9, 4.2), add(P.ich, 1.2, 0.95, 3.6), add(P.ich, 0.5, 0.9, 0), 46, add(P.ich, 0.3, 2.6, -6))],
    // S19 Kinderzimmer: Gardine zu
    [S(19) - 0.04, move(Hm(1.3, 1.7, 3.3), Hm(1.6, 1.65, 3.1), Hm(1.6, 1.2, 0.3), 62)],
    // S20 Philipp ruft (auf dem Bett)
    [S(20) - 0.04, nl(phil, head(phil, -0.05), [0.35, -0.1, 1.5], [0.28, -0.1, 1.25], 40)],
    // S21 Ich sprang -> S22 Von allein
    [S(21) - 0.04, move(Hm(1.9, 1.5, 3.35), Hm(1.6, 1.5, 3.2), Hm(1.6, 1.3, 0.7), 66)],
    [S(22) - 0.04, move(Hm(1.6, 1.4, 3.2), Hm(1.4, 1.4, 2.95), Hm(1.5, 1.15, 0.6), 46)],
    // S23 Markttag (Totale) -> S24 Einfrieren (Apfel in der Luft)
    [S(23) - 0.04, move(V(-3, 6.5, 24), V(-1, 5.8, 21), V(4, 1.5, -2), 50)],
    [W(24, 'Einfrieren') - 0.06, move(V(10.6, 1.9, -1.6), V(10.3, 1.85, -2.0), V(13.6, 1.9, -4.0), 44)],
    // S25 Schluckauf (nah auf Philipp, Erzähler im Augenwinkel)
    [S(25) - 0.04, nl(phil, head(phil, -0.1), [-0.55, 0.05, 1.4], [-0.45, 0.05, 1.2], 38)],
    // S26 Hicks
    [S(26) - 0.04, nl(phil, head(phil, -0.25), [0.6, 0.1, 1.9], [0.55, 0.1, 1.7], 42)],
    // S27 Babygesicht dreht sich (extrem nah)
    [S(27) - 0.04, move(() => add(simH()(), 3.0, -0.6, 7.5), () => add(simH()(), 2.4, -0.6, 6.3), simH(-0.3), 38)],
    // S28 Philipp auf der Bank, Erzähler allein
    [S(28) - 0.04, move(add(P.ich, 2.4, 1.3, 2.8), add(P.ich, 2.0, 1.25, 2.4), V(BENCH_X, 0.9, SEATS[1].z), 44)],
    // S29 Von dort steht keiner mehr auf: Flug über die Bank
    [S(29) - 0.04, move(add(seat(1), 1.6, 1.8, -1.2), add(seat(10), 1.8, 2.2, -1.2), add(seat(6), 0, 0.3, 5), 46, add(seat(16), 0, 0.3, 5))],
    // S30 Rückblende (Sepia)
    [S(30) - 0.04, move(Hm(1.3, 1.5, 3.35), Hm(1.6, 1.5, 3.2), Hm(1.6, 1.3, 0.7), 66)],
    // S31 Erzähler entschlossen
    [S(31) - 0.04, nl(ich, head(ich, -0.1), [0.0, 0.0, 1.35], [0.0, 0.0, 1.15], 36)],
    // S32 Ruf (Untersicht), Simon zuckt, springt
    [S(32) - 0.04, nl(ich, head(ich, -0.5), [-0.9, -0.55, 1.6], [-0.75, -0.5, 1.35], 48)],
    [W(32, 'Gib') - 0.06, move(() => add(simH()(), -5.0, -2.5, 13), () => add(simH()(), -4.2, -2.6, 11.5), simH(-1), 44)],
    // S33 Simon landet und kniet -> Megafon in die Hände
    [S(33) - 0.04, move(add(P.ich, -6.5, 2.0, 8.5), add(P.ich, -5.5, 2.4, 7.5), add(P.ich, 0.6, 4.5, -8), 52)],
    [C.inHands - 0.35, nl(ich, head(ich, -0.25), [0.55, 0.15, 1.5], [0.45, 0.15, 1.25], 40)],
    // S34 Durchsage -> Welle die Bank entlang
    [S(34) - 0.04, nl(ich, head(ich, -0.1), [0.9, 0.05, 2.0], [0.75, 0.05, 1.7], 42)],
    [C.stand - 0.05, move(add(seat(2), 4.5, 2.2, -2), add(seat(12), 4.6, 2.4, -2), add(seat(8), 0, 0.8, 6), 48, add(seat(20), 0, 0.8, 6))],
    // S35 Papa steht als Erster
    [S(35) - 0.04, move(add(seat(0), 1.6, 1.4, 4.4), add(seat(0), 1.3, 1.35, 3.8), add(seat(0), 0.9, 1.1, 0.25), 44)],
    // S36 Simon, Hände hoch (Untersicht)
    [S(36) - 0.04, move(add(P.ich, -1.2, 1.2, 3.0), add(P.ich, -0.9, 1.1, 2.6), add(P.ich, 0.6, 6, -12), 54, add(P.ich, 0.6, 9, -12))],
    [C.up - 0.05, move(add(P.ich, 8, 1.0, 2), add(P.ich, 7, 1.0, 1.4), add(P.ich, 0.6, 9, -13), 50)],
    // S37 Hände runter -> Ploff
    [S(37) - 0.04, move(add(P.ich, -6, 2.5, 5), add(P.ich, -5.4, 2.7, 4.2), add(P.ich, 0.6, 7, -13), 50)],
    // S38 Party (Totale) -> Erzähler hüpft
    [S(38) - 0.04, move(V(12, 5.5, 22), V(10, 4.8, 20), V(1, 1.5, 4), 50)],
    [W(38, 'jeder') - 0.08, nl(ich, head(ich, -0.2), [0.6, 0.1, 2.2], [0.45, 0.1, 1.9], 42)],
    // S39 Außer Simon: auf der Bank
    [S(39) - 0.04, move(V(3.0, 5.2, 33), V(2.6, 4.9, 31.2), V(BENCH_X + 1.0, 4.4, 13.5), 50)],
  ];
}

export let SHOTS = [];
export function buildShots() {
  const B = plan(); SHOTS = [];
  for (let i = 0; i < B.length; i++) { const t0 = B[i][0], t1 = i + 1 < B.length ? B[i + 1][0] : DUR(); SHOTS.push({ t0, t1, gen: B[i][1], sent: i, idx: 0, reused: false }); }
  SHOTS[0].t0 = 0;
  // Einstellungen > 2,0 s automatisch teilen: zweite Hälfte als gespiegelte Variante (anderer Winkel)
  const out = [];
  for (const s of SHOTS) { const L = s.t1 - s.t0; if (L <= 2.0) { out.push(s); continue; }
    const n = Math.ceil(L / 1.6); for (let j = 0; j < n; j++) { const a = s.t0 + L * j / n, b = s.t0 + L * (j + 1) / n; const g = s.gen; const flip = j % 2 === 1;
      out.push({ t0: a, t1: b, sent: s.sent, idx: j, reused: false, gen: flip ? (k => { const r = g(1 - k * 0.5); const d = r.pos.clone().sub(r.target); const ang = 0.6; const c = Math.cos(ang), sn = Math.sin(ang); const nd = V(d.x * c - d.z * sn, d.y * 0.85, d.x * sn + d.z * c); return { pos: r.target.clone().add(nd.multiplyScalar(0.85)), target: r.target, fov: r.fov }; }) : (k => g((j + k) / n)) }); } }
  SHOTS = out;
  return SHOTS;
}
export function camAt(t) {
  const s = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  const k = ease(Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0))));
  return { ...s.gen(k), shot: s };
}
