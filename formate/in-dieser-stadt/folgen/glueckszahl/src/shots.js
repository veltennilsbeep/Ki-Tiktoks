// Kamera Glückszahl: Shot-Liste im ~1,5-s-Takt. Jede Einstellung = genau eine ruhige Bewegung, harte Schnitte.
import * as THREE from 'three';
import { S, DUR } from './timeline.js';
import { ease } from './assets.js';
import { V, Z0, KITCHEN, HOSP, PUDDLE, PLAZA_Y } from './world.js';
import { C, P, wheelState } from './story.js';

let WD = null; export function bindWorld(w) { WD = w; }
const f = v => (typeof v === 'function' ? v() : v).clone();
const head = (av, dy = 0) => () => { const a = av(); a.updateMatrixWorld(true); const v = new THREE.Vector3(); a.userData.head.getWorldPosition(v); return v.add(V(0, 0.22 * a.scale.x + dy, 0)); };
const move = (p0, p1, t0, fov = 46, t1 = null) => k => { const a = f(p0), b = f(p1), x = f(t0), y = t1 ? f(t1) : x; return { pos: a.lerp(b, k), target: x.lerp(y, k), fov }; };
const orbit = (c, r, h, a0, a1, fov = 46, r1 = r, h1 = h) => k => { const cc = f(c); const a = THREE.MathUtils.degToRad(a0 + (a1 - a0) * k); const rr = r + (r1 - r) * k, hh = h + (h1 - h) * k; return { pos: cc.clone().add(V(Math.sin(a) * rr, hh, Math.cos(a) * rr)), target: cc, fov }; };
/** Kamera relativ zum Kopf einer Figur (Weltachsen), ruhige Fahrt von o0 nach o1; dy hebt den Blickpunkt (z. B. Richtung Glückszahl) */
const near = (av, o0, o1, fov = 44, dy = 0) => k => { const h = head(av, dy)(); return { pos: h.clone().add(V(...o0).lerp(V(...o1), k)), target: h, fov }; };
const K = (x, y, z) => V(KITCHEN.x + x, y, KITCHEN.z + z);
const H = (x, y, z) => V(HOSP.x + x, y, HOSP.z + z);
const add = (p, x, y, z) => p.clone().add(V(x, y, z));
// Kamera folgt dem Rad (Zeitpunkt aus dem Shot)
let CUR_T = 0;
const wheelCam = (o0, o1, dy = 0, fov = 46) => k => { const w = wheelState(CUR_T).pos; return { pos: w.clone().add(V(...o0).lerp(V(...o1), k)), target: w.clone().add(V(0, dy, 0)), fov }; };

function plan() {
  const nils = () => WD.nils, oma = () => WD.oma, kev = () => WD.kevin, oj = () => WD.omaJung, A = i => () => WD.adults[i];
  const floor1 = add(P.nilsT, 0.75, 0.2, 0.15);
  return [
    // S0–S2
    [0, move(V(-2.6, 0.55, 9.6), V(-2.2, 1.7, 8.9), V(0.5, 1.3, 2.0), 46, V(0.5, 2.6, 0.5))],
    [1.35, move(V(-7.5, 9.0, 19.5), V(-6.0, 9.8, 18.6), V(6, 3.5, -12), 50)],
    [S(1) - 0.04, move(V(7.4, 1.1, -11.6), V(7.9, 1.3, -12.3), V(10.2, 4.6, -17.0), 48, V(10.2, 2.2, -16.8))],
    [S(2) - 0.04, move(V(7.6, 1.7, -8.3), V(7.3, 1.65, -8.6), V(4.6, 1.5, -11.5), 44)],
    // S3 Bäckerei
    [S(3) - 0.04, move(V(0.6, 2.3, -9.4), V(-0.4, 2.1, -10.4), V(-4.4, 1.4, -17.2), 46)],
    [S(3) + 1.2, move(V(-7.6, 2.3, -13.0), V(-7.3, 2.2, -13.3), V(-4.3, 1.3, -16.9), 44)],
    // S4–S5 Kevin
    [S(4) - 0.04, near(kev, [1.8, 0.2, 2.8], [1.1, 0.3, 2.6], 46, 0.3)],
    [S(4) + 1.25, near(kev, [-1.0, 0.45, 1.6], [-0.75, 0.6, 1.35], 40, 0.6)],
    [S(5) - 0.04, move(V(5.8, 1.2, 9.4), V(5.3, 1.1, 9.8), add(PUDDLE, -0.3, 0.6, 0), 46)],
    // S6–S7 Nils
    [S(6) - 0.04, near(nils, [0.35, 0.05, 1.85], [0.22, 0.12, 1.5], 42, 0.42)],
    // S8–S9 Brot, Brötchen
    [S(8) - 0.04, move(V(-1.3, 1.6, -13.4), V(-1.6, 1.55, -13.8), V(-3.2, 1.1, -16.4), 44)],
    [C.drop + 0.6, move(V(-1.6, 0.45, -14.6), V(-1.8, 0.42, -14.9), floor1, 44)],
    [S(9) - 0.04, move(V(-7.8, 1.8, -13.6), V(-7.3, 1.8, -14.0), V(-4.2, 1.3, -16.8), 46)],
    // S10–S12 Oma
    [S(10) - 0.04, move(V(4.8, 1.6, 7.9), V(5.5, 1.55, 7.4), V(6.6, 1.2, 2.6), 46)],
    [S(11) - 0.04, near(oma, [0.6, -0.2, 2.3], [0.5, -0.05, 2.05], 40, 0.45)],
    [S(12) - 0.04, orbit(V(7, 1.2, 3.6), 8.6, 3.2, -28, -50, 48)],
    // S13–S16 Küche
    [S(13) - 0.04, move(K(2.1, 1.45, 2.4), K(1.85, 1.35, 2.15), K(0.8, 0.55, 0.6), 46)],
    [S(15) - 0.04, move(K(-0.1, 1.65, -1.7), K(-0.35, 1.6, -1.55), K(-0.35, 1.05, 1.3), 48)],
    [S(15) + 1.1, move(K(0.95, 1.35, -0.95), K(0.75, 1.35, -0.8), K(-0.35, 1.0, 1.4), 46)],
    [S(16) - 0.04, move(K(-0.3, 1.7, -0.45), K(-0.35, 1.55, -0.3), K(-0.45, 0.85, 0.85), 44)],
    // S17–S19 Stadtfest
    [S(17) - 0.04, move(V(0.5, 5.2, 12.5), V(-0.6, 5.6, 11.8), V(-11, 2.6, -2), 48)],
    [S(17) + 1.2, move(V(-9.0, 3.1, 3.6), V(-9.4, 3.0, 3.3), V(-11.6, 2.3, -1.0), 46)],
    [S(18) - 0.04, move(V(-11.3, 3.45, 2.3), V(-11.5, 3.6, 2.0), V(-12, 3.6, -1.0), 40)],
    [S(19) + 0.2, near(kev, [0.8, 0.35, 1.9], [0.65, 0.5, 1.6], 40, 0.55)],
    // S20–S22 Rad reißt los, rollt
    [S(20) - 0.04, move(V(-8.0, 3.4, 2.6), V(-8.4, 3.5, 2.3), V(-11.8, 2.1, -0.8), 46)],
    [S(21) - 0.04, wheelCam([5.6, -1.0, 3.6], [5.0, -1.0, 3.4], 0.0, 46)],
    [S(21) + 0.9, near(oma, [-1.45, 0.15, 1.25], [-1.25, 0.2, 1.05], 42, 0.2)],
    // S23–S27 Erkenntnis (Zeitlupe)
    [S(23) - 0.04, near(nils, [-0.65, 0.1, 1.55], [-0.45, 0.15, 1.35], 40, 0.25)],
    [S(24) - 0.04, near(oma, [-0.6, -0.2, 2.4], [-0.5, -0.1, 2.15], 40, 0.45)],
    [S(25) - 0.04, move(K(-0.55, 1.75, 1.45), K(-0.5, 1.6, 1.3), K(-0.45, 0.82, 0.75), 44)],
    [C.memEnd, wheelCam([2.4, -1.05, 4.0], [2.1, -1.0, 3.8], 0.3, 48)],
    [S(26) - 0.04, near(nils, [-0.25, 0.0, 1.55], [-0.15, 0.05, 1.35], 40, 0.25)],
    [S(27) - 0.04, near(nils, [0.32, 0.72, 1.35], [0.25, 0.78, 1.12], 36, 0.95)],
    // S28–S29 Sprung, Gully, Flug, Brunnen
    [S(28) - 0.04, move(V(2.7, 1.4, 8.7), V(2.1, 1.4, 8.2), V(1.8, 1.0, 0.2), 46)],
    [S(29) - 0.04, move(V(0.6, 0.38, 2.7), V(0.35, 0.38, 2.45), V(-1.0, 0.45, Z0), 46)],
    [C.hit + 0.3, move(V(5.3, 0.6, 2.9), V(5.05, 0.7, 2.5), V(0.8, 3.6, -1.0), 54, V(3.5, 4.0, -1))],
    [C.hit + 1.4, move(V(4.0, 2.5, 11.6), V(4.5, 2.6, 11.1), V(4.6, 1.6, -1), 48)],
    // S30–S33 Hundert, Oma weint
    [S(30) - 0.04, near(nils, [0.95, 0.4, 1.45], [0.82, 0.5, 1.25], 40, 0.7)],
    [S(32) - 0.04, orbit(V(1.6, 1.2, Z0), 6.6, 2.6, 22, 42, 48)],
    [S(33) - 0.04, near(oma, [0.1, 0.1, 2.2], [-0.05, 0.15, 1.95], 44, -0.1)],
    // S34–S35 Rückblende
    [S(34) - 0.04, move(H(2.3, 1.6, 2.7), H(2.05, 1.55, 2.35), H(-0.3, 1.0, -0.2), 44)],
    [S(34) + 1.1, near(oj, [1.3, 0.2, 2.0], [1.15, 0.3, 1.8], 42, 0.5)],
    [S(35) - 0.04, move(H(0.95, 1.95, 0.95), H(0.85, 1.9, 0.8), H(0.1, 0.98, -0.4), 36)],
    // S36 Dach
    [S(36) - 0.04, move(V(-15.0, 4.4, 3.2), V(-15.8, 4.7, 2.8), V(-24.4, 5.4, 4.4), 46)],
    // S37–S38 Kevin, Marmeladenseite
    [S(37) - 0.04, near(kev, [1.25, 0.1, 1.55], [1.05, 0.15, 1.35], 42, 0.2)],
    [S(38) + 0.35, move(V(-1.3, 1.6, -13.4), V(-1.6, 1.55, -13.8), V(-3.2, 1.1, -16.4), 44)],
    [C.land2 + 0.3, move(V(0.2, 1.55, -12.4), V(-0.2, 1.55, -12.8), V(-2.0, 1.25, -16.0), 44)],
  ];
}

export let SHOTS = [];
export function buildShots() {
  const B = plan(); SHOTS = [];
  for (let i = 0; i < B.length; i++) { const t0 = B[i][0], t1 = i + 1 < B.length ? B[i + 1][0] : DUR(); SHOTS.push({ t0, t1, gen: B[i][1], sent: i, idx: 0, reused: false }); }
  return SHOTS;
}
export function camAt(t) {
  CUR_T = t;
  const s = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  const k = ease(Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0))));
  const r = s.gen(k);
  return { ...r, shot: s };
}
