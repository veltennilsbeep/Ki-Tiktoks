// Kamera: Shot-Liste im ~1,5-s-Takt. Jede Einstellung = genau eine ruhige Bewegung.
import * as THREE from 'three';
import { S, DUR, TL } from './timeline.js';
import { ease } from './assets.js';
import { V, ROOM, TIN, TOWER, CLOCK } from './world.js';

let WD = null; export function bindWorld(w) { WD = w; }
const f = v => (typeof v === 'function' ? v() : v).clone();
const head = (av, dy = 0.15) => () => { const v = new THREE.Vector3(); av().updateMatrixWorld(true); av().userData.head.getWorldPosition(v); return v.add(V(0, 0.22 + dy, 0)); };
const bat = (av) => () => { const v = new THREE.Vector3(); av().updateMatrixWorld(true); av().userData.bat.getWorldPosition(v); return v; };
const off = (p, d) => () => f(p).add(d);
/** Fahrt p0 -> p1, Blick t0 -> t1 */
const move = (p0, p1, t0, fov = 46, t1 = null) => k => { const a = f(p0), b = f(p1), x = f(t0), y = t1 ? f(t1) : x; return { pos: a.lerp(b, k), target: x.lerp(y, k), fov }; };
/** Orbit um c, Radius r, Höhe h, Winkel (Grad, 0 = +z) */
const orbit = (c, r, h, a0, a1, fov = 46, r1 = r, h1 = h, tOff = V(0, 0, 0)) => k => { const cc = f(c); const a = THREE.MathUtils.degToRad(a0 + (a1 - a0) * k); const rr = r + (r1 - r) * k, hh = h + (h1 - h) * k; return { pos: cc.clone().add(V(Math.sin(a) * rr, hh, Math.cos(a) * rr)), target: cc.clone().add(tOff), fov }; };
/** relativ zur Blickrichtung einer Figur: vor ihr (d), seitlich (s), Höhe (y) */
const rel = (av, d, s, y) => () => { const a = av(); const ry = a.rotation.y; const fw = V(Math.sin(ry), 0, Math.cos(ry)), sd = V(Math.cos(ry), 0, -Math.sin(ry)); return a.position.clone().addScaledVector(fw, d).addScaledVector(sd, s).add(V(0, y, 0)); };

function plan() {
  const finn = () => WD.finn, mama = () => WD.mama, bernd = () => WD.bernd, morgen = () => WD.morgen, fb = () => WD.finnBed, ex0 = () => WD.extras[0], witz = () => WD.witz;
  const R = (x, y, z) => ROOM.clone().add(V(x, y, z));
  const T = (x, y, z) => TIN.clone().add(V(x, y, z));
  const md = () => WD.morgenDoor;
  const seat = i => WD.seats[i];
  return [
    // 0 In dieser Stadt hat jeder einen Akku über dem Kopf.
    [move(off(() => WD.extras[0].position, V(0.7, 1.7, 2.6)), off(() => WD.extras[0].position, V(0.45, 2.1, 1.9)), head(ex0, 0.1), 46, bat(ex0)),
     orbit(V(0, 1.4, 1), 15, 4.2, 18, 2, 44)],
    // 1 Jeden Morgen wachen alle mit hundert Prozent auf.
    [move(off(md, V(-5.2, 1.6, 2.0)), off(md, V(-4.6, 1.6, 1.4)), off(md, V(-0.6, 1.3, 0)), 44),
     move(off(md, V(-2.8, 1.2, -2.3)), off(md, V(-2.6, 1.4, -1.8)), head(morgen, 0.1), 42)],
    // 2 Und jedes Mal, wenn du lachst, kostet das ein Prozent.
    [move(off(md, V(-4.4, 1.7, -0.6)), off(md, V(-3.8, 1.7, -0.3)), head(morgen, -0.2), 44),
     move(off(md, V(-4.2, 2.3, 1.2)), off(md, V(-3.8, 2.3, 1.0)), off(() => WD.morgen.position, V(0, 1.95, 0)), 42)],
    // 3 Deshalb sind Witze hier teuer.
    [move(V(-8.8, 4.2, 0.8), V(-8.5, 4.0, 0.0), V(-8, 1.6, -8.5), 44)],
    // 4 Ein Flachwitz kostet ein Prozent.
    [move(V(-5.6, 1.5, -6.3), V(-5.9, 1.55, -6.8), head(() => WD.komiker, -0.1), 44),
     move(V(-9.4, 2.2, -8.0), V(-8.6, 2.2, -8.1), V(-8, 1.9, -4.4), 50)],
    // 5 Ein richtig guter fünf.
    [move(V(-3.0, 1.5, -4.0), V(-3.3, 1.6, -4.6), V(-8, 1.4, -4.4), 44),
     move(V(-8.3, 1.7, -7.7), V(-7.8, 1.7, -7.5), V(-8, 1.6, -4.6), 52)],
    // 6 Onkel Bernd ist letzte Woche bei einer Comedyshow auf null gefallen.
    [move(V(-6.8, 1.55, -7.4), V(-7.0, 1.5, -7.05), head(bernd, -0.25), 44),
     move(V(-5.0, 1.8, -7.6), V(-5.3, 1.7, -7.3), V(-7.0, 0.9, -5.0), 48)],
    // 7 Seitdem schläft er am Brunnen.
    [move(V(1.7, 1.5, 7.6), V(2.2, 1.45, 7.0), V(3.9, 1.0, 4.2), 44),
     move(V(3.0, 1.9, 6.9), V(3.2, 1.85, 6.5), head(bernd, 0.3), 44)],
    // 8 Ich wache jeden Morgen mit einem Prozent auf.
    [move(rel(finn, 2.6, 0.3, 1.75), rel(finn, 2.2, 0.2, 1.75), head(finn, 0.05), 44),
     orbit(() => WD.finn.position.clone().add(V(0, 1.2, 0)), 6.0, 1.3, 40, 25, 44)],
    // 9 Seit meiner Geburt.
    [move(rel(finn, 2.0, -0.6, 2.2), rel(finn, 1.8, -0.4, 2.25), off(() => WD.finn.position, V(0, 2.15, 0)), 40)],
    // 10 Ich hab noch nie gelacht.
    [move(V(-2.6, 1.9, 11.0), V(-3.0, 1.85, 10.5), V(-5.0, 1.4, 6.6), 46)],
    // 11 Nur Mama hat immer hundert.
    [move(V(-4.6, 1.7, 10.0), V(-5.0, 1.7, 9.5), V(-6.1, 1.5, 5.9), 46)],
    // 12 Sie lacht für uns beide.
    [move(V(-4.0, 2.2, 8.2), V(-4.3, 2.2, 7.9), V(-6.1, 2.1, 5.95), 42)],
    // 13 Doch eines Nachts wache ich auf.
    [move(R(0.55, 2.45, -0.55), R(0.65, 2.3, -0.75), R(1.25, 0.8, -1.55), 46),
     move(R(2.05, 1.95, 1.0), R(1.95, 1.9, 0.7), R(0.9, 0.95, -1.0), 64)],
    // 14 Mama sitzt an meinem Bett.
    [move(R(-1.7, 1.6, 1.4), R(-1.5, 1.55, 1.1), R(0.5, 1.4, -0.75), 56)],
    // 15 Ein Kabel geht aus ihrem Rücken.
    [move(R(1.0, 2.5, 1.6), R(1.3, 2.45, 1.3), R(0.75, 1.0, -0.8), 60, R(1.2, 0.95, -1.05))],
    // 16 In meinen.
    [move(R(1.35, 1.55, 0.75), R(1.32, 1.55, 0.45), head(fb, -0.2), 44)],
    // 17 Ihre hundert Prozent?
    [move(R(1.7, 2.1, 0.55), R(1.4, 2.32, -0.15), off(() => WD.mama.position, V(0, 2.2, 0)), 50, bat(mama))],
    // 18 Ein Aufkleber. (läuft im Shot von Satz 17 weiter)
    null,
    // 19 Darunter: zwei.
    [move(R(1.7, 1.75, -1.5), R(1.65, 1.75, -1.3), off(() => WD.mama.position, V(0, 1.75, 0)), 56)],
    // 20 Sie hat mir jede Nacht ihren Strom gegeben.
    [move(R(0.35, 1.75, 0.75), R(0.45, 1.75, 0.55), head(fb, -0.1), 50),
     move(R(-1.6, 2.1, 1.6), R(-1.3, 2.0, 1.2), R(0.9, 0.9, -0.9), 46)],
    // 21 Aber warum sind wir so leer?
    [move(R(-1.9, 0.55, 2.0), R(-1.75, 0.6, 1.8), head(finn, -0.2), 46),
     move(R(-0.55, 2.7, 1.55), R(-0.6, 2.6, 1.45), R(-0.9, 0, 1.1), 46)],
    // 22 Ich bin dem Kabel unter unserem Haus gefolgt.
    [move(R(-0.35, 2.6, 1.7), R(-0.4, 2.4, 1.6), R(-0.9, -0.6, 1.1), 50),
     move(V(5.4, 0.35, -12.6), V(5.5, 0.45, -13.6), () => WD.finn.position.clone().add(V(0, 1.0, 0)), 50)],
    // 23 Bis zum Kirchturm.
    [move(V(6.3, 1.6, -15.5), V(6.3, 5.0, -16.5), V(6.0, 8, -33), 48, V(6, 16, -33))],
    // 24 Der Kirchturm hat ein Auge.
    [move(V(5.0, 2.6, -20.5), V(5.3, 2.8, -21.8), CLOCK, 36)],
    // 25 Und tausend Kabel.
    [move(V(6.6, 11.5, -18.5), V(6.0, 10.5, -20.5), V(6, 1.5, -33.5), 54)],
    // 26 In jedes Haus der Stadt.
    [move(V(-6, 13, -4), V(-4, 13.5, -6), V(4, 9, -22), 50)],
    // 27 Jedes Lachen fließt zu ihm.
    [move(V(4.8, 1.75, -24.0), V(5.2, 1.9, -24.5), CLOCK, 42)],
    // 28 Wer ihm zu nah kommt, wird leergesaugt.
    [move(V(3.4, 1.4, -30.6), V(3.7, 1.45, -30.9), V(5.9, 1.1, -27.6), 54),
     move(V(7.6, 1.8, -25.6), V(7.4, 1.8, -25.9), () => WD.finn.position.clone().add(V(0, 1.6, -0.3)), 44)],
    // 29 Aber bei mir gibt es nichts zu holen.
    [move(V(6.5, 1.55, -29.4), V(6.45, 1.55, -29.2), head(finn, -0.2), 38),
     move(V(7.8, 1.8, -23.9), V(7.5, 1.8, -24.3), V(6, 1.3, -28.5), 50)],
    // 30 Also bin ich hochgestiegen.
    [k => { const p = WD.finn.position.clone(); const c = TIN.clone().setY(p.y); const d = c.clone().sub(p).setY(0).normalize(); return { pos: p.clone().addScaledVector(d, 2.0).add(V(0, 1.8 + 0.3 * k, 0)), target: p.clone().add(V(0, 1.2, 0)), fov: 56 }; }],
    // 31 Und hab den Stecker gezogen.
    [move(T(3.0, 11.7, -1.6), T(2.9, 11.6, -1.1), T(0, 11.1, -1.7), 60)],
    // 32 Am nächsten Morgen hatte jeder fünfzig Prozent.
    [orbit(V(0, 1.5, 4), 14, 4.5, 8, 24, 44, 13, 4),
     move(V(5.0, 1.4, 6.6), V(4.7, 1.4, 6.2), head(bernd, -0.1), 42)],
    // 33 Auch Mama.
    [move(V(-1.2, 2.2, 8.4), V(-1.4, 2.2, 7.9), V(-1.75, 2.05, 5.25), 44)],
    // 34 Auch ich. (zusammen mit 33)
    null,
    // 35 Und zum ersten Mal in meinem Leben hab ich gelacht.
    [move(rel(finn, 2.4, -0.3, 1.7), rel(finn, 2.0, -0.2, 1.7), head(finn, 0), 44),
     orbit(V(-1.7, 1.2, 5.3), 5.0, 0.9, 15, 35, 44)],
    // 36 Neunundvierzig.
    [move(rel(finn, 1.8, -0.2, 2.2), rel(finn, 1.6, -0.1, 2.25), off(() => WD.finn.position, V(0, 2.1, 0)), 40)],
    // 37 Hat sich gelohnt.
    [move(V(-0.2, 1.7, 8.4), V(-0.6, 1.9, 9.6), V(-1.7, 1.5, 5.2), 46),
     move(V(-1.5, 2.6, 10.5), V(-1.6, 4.4, 14.0), V(-1.6, 1.8, 3), 46, V(1, 6, -10))],
  ];
}

export let SHOTS = [];
export function buildShots() {
  const P = plan(); SHOTS = [];
  const n = TL.sentences.length;
  for (let i = 0; i < n; i++) {
    if (P[i] === null) continue;                       // Satz wird mit dem vorigen Shot zusammengefasst
    let j2 = i + 1; while (j2 < n && P[j2] === null) j2++;
    const t0 = i === 0 ? 0 : S(i) - 0.04, t1 = j2 >= n ? DUR() : S(j2) - 0.04;
    const gens = P[i]; const FORCE = { 22: 2 };  // Satz 22: Ortswechsel Zimmer -> Gasse braucht genau 2 Einstellungen
    const cnt = FORCE[i] ?? Math.min(gens.length + 1, Math.max(1, Math.ceil((t1 - t0) / 1.8)));
    for (let j = 0; j < cnt; j++) SHOTS.push({ t0: t0 + (t1 - t0) * j / cnt, t1: t0 + (t1 - t0) * (j + 1) / cnt, gen: gens[j % gens.length], sent: i, idx: j, reused: j >= gens.length });
  }
  return SHOTS;
}
export function camAt(t) {
  const s = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  const k = ease(Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0))));
  const r = s.gen(s.reused ? 1 - k : k);
  return { ...r, shot: s };
}
