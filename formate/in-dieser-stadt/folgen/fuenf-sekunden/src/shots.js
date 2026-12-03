// Kamera Fünf-Sekunden: Shot-Liste im ~1,5-s-Takt. Jede Einstellung = genau eine ruhige Bewegung, harte Schnitte.
import * as THREE from 'three';
import { S, DUR } from './timeline.js';
import { ease } from './assets.js';
import { V, PLAZA_Y, HOLES, CELLAR } from './world.js';
import { C, P } from './story.js';

let WD = null; export function bindWorld(w) { WD = w; }
const f = v => (typeof v === 'function' ? v() : v).clone();
const head = (av, dy = 0) => () => { const a = av(); a.updateMatrixWorld(true); const v = new THREE.Vector3(); a.userData.head.getWorldPosition(v); return v.add(V(0, 0.22 * a.scale.x + dy, 0)); };
const move = (p0, p1, t0, fov = 46, t1 = null) => k => { const a = f(p0), b = f(p1), x = f(t0), y = t1 ? f(t1) : x; return { pos: a.lerp(b, k), target: x.lerp(y, k), fov }; };
const orbit = (c, r, h, a0, a1, fov = 46, r1 = r, h1 = h) => k => { const cc = f(c); const a = THREE.MathUtils.degToRad(a0 + (a1 - a0) * k); const rr = r + (r1 - r) * k, hh = h + (h1 - h) * k; return { pos: cc.clone().add(V(Math.sin(a) * rr, hh, Math.cos(a) * rr)), target: cc, fov }; };
const rel = (av, d, s, y) => () => { const a = av(); const ry = a.rotation.y; const fw = V(Math.sin(ry), 0, Math.cos(ry)), sd = V(Math.cos(ry), 0, -Math.sin(ry)); return a.position.clone().addScaledVector(fw, d).addScaledVector(sd, s).add(V(0, y, 0)); };
const K = (x, y, z) => V(CELLAR.x + x, y, CELLAR.z + z);
const add = (p, x, y, z) => p.clone().add(V(x, y, z));
/** Kamera relativ zum Kopf einer Figur (Weltachsen), ruhige Fahrt von o0 nach o1 */
const near = (av, o0, o1, fov = 44, dy = -0.05) => k => { const h = head(av, dy)(); return { pos: h.clone().add(V(...o0).lerp(V(...o1), k)), target: h, fov }; };

function plan() {
  const tim = () => WD.tim, mats = () => WD.mats, hm = () => WD.hm;
  const cage = i => WD.cages[i];
  const cageCam = (i, d, sd0, y, d1, sd1) => k => { const cg = cage(i); const c = cg.center(); const F = V(Math.sin(cg.ry), 0, Math.cos(cg.ry)), Sd = V(F.z, 0, -F.x);
    const p0 = c.clone().addScaledVector(F, d).addScaledVector(Sd, sd0).add(V(0, y, 0)), p1 = c.clone().addScaledVector(F, d1).addScaledVector(Sd, sd1).add(V(0, y, 0)); return { pos: p0.lerp(p1, k), target: c.clone().add(V(0, 1.0, 0)), fov: 46 }; };
  // [Startzeit, [Einstellungen …]]
  return [
    [0, [move(V(-1.3, 0.75, 10.0), V(-0.4, 0.7, 9.5), add(P.apple, -0.6, 0.15, 0.7), 44, add(P.apple, 0, 0.2, 0)),
         move(V(3.0, 2.6, 15.8), V(2.4, 3.4, 14.8), V(-0.6, 3.6, 0), 50, V(-0.4, 4.6, 0))]],
    [S(2) - 0.04, [orbit(add(P.apple, 0, 0.3, 0), 2.4, 0.9, -25, -5, 42), orbit(add(P.apple, 0, 0.25, 0), 2.0, 0.75, 70, 50, 42)]],
    [S(3) - 0.04, [move(V(2.0, 1.75, -11.8), V(1.4, 1.75, -12.5), V(-1.0, 1.35, -16.8), 46),
         move(V(2.5, 0.95, -13.1), V(2.2, 0.9, -13.4), V(-0.6, 0.6, -16.0), 46),
         move(V(0.2, 1.55, -12.4), V(-0.2, 1.5, -12.7), V(-0.9, 0.8, -16.4), 46)]],
    [S(5) - 0.04, [move(V(23.0, 2.4, -6.55), V(23.6, 2.3, -7.05), V(30.5, 0.9, -10.45), 46), move(V(28.0, 1.9, -7.55), V(28.4, 1.8, -7.95), V(31.0, 0.5, -11.95), 46)]],
    [C.emptyGoal, [move(V(26.2, 1.8, -11.95), V(26.6, 1.7, -11.55), V(31.4, 0.7, -10.45), 46)]],
    [C.night1, [orbit(add(HOLES.plaza, 0, 0.1, 0), 2.8, 1.2, -35, -15, 44), move(V(7.4, 0.8, 10.4), V(6.9, 0.95, 10.0), V(2.5, 3.6, -14), 48)]],
    [C.tim, [move(V(-0.4, 1.55, 11.8), V(-0.9, 1.5, 11.6), add(P.fall1, -0.3, 0.45, -0.2), 46),
             orbit(add(P.fall2, 0, 0.5, 0), 3.4, 1.0, 20, 40, 46),
             near(tim, [2.6, 0.8, -1.0], [2.4, 0.75, -0.4], 44)]],
    [C.mats, [move(V(-3.0, 1.4, 9.8), V(-3.6, 1.4, 9.4), head(mats, -0.25), 44),
              move(V(-0.6, 1.55, 9.6), V(-0.8, 1.5, 9.0), V(-0.9, 0.9, 6.2), 46),
              orbit(V(-0.9, 0.85, 6.25), 3.9, 1.3, 145, 120, 44)]],
    [C.dienstag, [move(V(3.6, 1.6, 10.6), V(3.2, 1.55, 10.9), V(-0.2, 0.9, 7.0), 46),
                  orbit(V(0.9, 0.8, 7.4), 4.0, 1.0, 205, 182, 46),
                  move(V(-2.4, 1.6, 11.8), V(-2.0, 1.5, 11.3), V(0.0, 0.6, 7.9), 46)]],
    [S(18) - 0.04, [move(V(2.4, 1.9, 11.8), V(2.1, 1.85, 11.5), V(0.0, 0.3, 9.0), 46),
                    move(V(-0.8, 3.4, 12.6), V(-0.6, 3.2, 12.2), V(-0.3, 0.2, 9.0), 46),
                    move(V(-4.0, 1.35, 9.0), V(-3.7, 1.3, 9.3), V(-1.2, 0.9, 9.7), 46)]],
    [C.night2, [move(V(2.3, 1.6, 10.4), V(1.9, 1.5, 10.0), V(0.1, 0.6, 7.3), 46), move(V(-2.2, 1.0, 8.6), V(-2.0, 0.9, 8.9), V(0.3, 0.5, 6.8), 44)]],
    [S(22) - 0.04, [move(V(0.9, 3.7, 9.0), V(0.8, 3.3, 8.7), V(0.15, 0.1, 6.5), 44),
                    orbit(V(0.15, 0.3, 6.25), 2.5, 1.2, 80, 100, 44),
                    move(V(-2.6, 0.6, 9.8), V(-2.3, 0.7, 9.4), V(0.2, 0.2, 6.6), 46)]],
    [C.cellar, [move(K(4.8, 2.2, -8.8), K(4.4, 2.0, -9.2), K(1.5, 0.9, -11.0), 48),
                move(K(-2.4, 2.3, -12.6), K(-2.1, 2.2, -11.9), K(0, 2.6, 10), 46),
                move(K(2.2, 1.5, -2.8), K(2.0, 1.5, -3.3), head(tim, -0.15), 44)]],
    [S(29) - 0.04, [cageCam(2, 2.6, 0.7, 1.5, 2.3, 0.4)]],
    [S(30) - 0.04, [cageCam(4, 2.8, -0.8, 1.5, 2.5, -0.5)]],
    [S(31) - 0.04, [cageCam(8, 2.4, 0.6, 1.4, 2.1, 0.35)]],
    [C.eyes - 0.05, [move(K(0.8, 2.0, -1.6), K(0.7, 2.1, -1.9), head(hm, 0.0), 44),
                     move(K(1.2, 1.2, -7.6), K(1.0, 1.2, -7.2), K(-0.2, 2.6, 2), 50),
                     move(K(-2.7, 1.5, -1.3), K(-2.4, 1.35, -1.7), add(P.timLie, 0, 0.35, 0), 44)]],
    [C.trip2, [move(K(5.0, 2.7, -1.8), K(4.6, 2.5, -2.3), K(0, 1.5, -5.8), 50),
               near(tim, [1.7, 0.55, 1.3], [1.5, 0.55, 1.7], 44),
               move(K(1.8, 1.0, -12.6), K(1.4, 0.95, -12.2), K(0, 1.7, -7.0), 48),
               move(K(-4.2, 5.6, -0.6), K(-3.8, 5.9, -1.0), K(0, 0.2, -6.6), 48)]],
    [S(39) - 0.04, [orbit(add(P.keys, 0, 0.5, 0), 3.4, 1.5, -95, -72, 46)]],
    [S(40) - 0.04, [k => { const cg = WD.cages[WD.CAGE.mats]; const fr = cg.front(); const F = V(Math.sin(cg.ry), 0, Math.cos(cg.ry)), Sd = V(F.z, 0, -F.x); return { pos: fr.clone().addScaledVector(F, 2.2 - 0.2 * k).addScaledVector(Sd, -1.4 + 0.2 * k).add(V(0, 1.55, 0)), target: fr.clone().addScaledVector(F, -0.4).add(V(0, 1.0, 0)), fov: 48 }; }]],
    [C.dawn, [move(V(7.8, 1.3, 9.6), V(7.3, 1.35, 9.2), V(4.6, 0.6, 4.4), 50)]],
    [C.morning, [move(V(-12.4, 1.6, 0.0), V(-12.7, 1.55, -0.2), V(-15.9, 1.0, 2.4), 46), move(V(-13.3, 2.7, 2.7), V(-13.5, 2.5, 2.5), V(-15.0, 0.2, 1.6), 46)]],
    [C.school, [move(V(11.2, 1.3, 6.0), V(11.6, 1.35, 5.6), V(15.0, 0.7, 3.6), 46), move(rel(tim, 2.0, 0.15, 1.5), rel(tim, 1.7, 0.1, 1.5), head(tim, -0.12), 42)]],
  ];
}

export let SHOTS = [];
export function buildShots() {
  const B = plan(); SHOTS = [];
  for (let i = 0; i < B.length; i++) {
    const t0 = B[i][0], t1 = i + 1 < B.length ? B[i + 1][0] : DUR(); const gens = B[i][1];
    const cnt = Math.max(gens.length, Math.ceil((t1 - t0) / 1.95));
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
