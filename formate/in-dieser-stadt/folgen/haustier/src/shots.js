// Kamera Haustier: Shot-Liste im ~1,5-s-Takt. Jede Einstellung = genau eine ruhige Bewegung, harte Schnitte.
import * as THREE from 'three';
import { S, E, W, DUR } from './timeline.js';
import { ease } from './assets.js';
import { V, PLAZA_Y, STALL, ARCH, YARD_Y, KY, GHOST, LOS, TRUCK, CANDY, WURST, GATE, HOME } from './world.js';
import { C, P } from './story.js';

let WD = null; export function bindWorld(w) { WD = w; }
const f = v => (typeof v === 'function' ? v() : v).clone();
const head = (av, dy = 0) => () => { const a = av(); a.updateMatrixWorld(true); const v = new THREE.Vector3(); a.userData.head.getWorldPosition(v); return v.add(V(0, 0.22 * a.scale.x + dy, 0)); };
const headA = (an, dy = 0) => () => { const a = an(); a.updateMatrixWorld(true); const v = new THREE.Vector3(); a.userData.head.getWorldPosition(v); return v.add(V(0, dy, 0)); };
const move = (p0, p1, t0, fov = 46, t1 = null) => k => { const a = f(p0), b = f(p1), x = f(t0), y = t1 ? f(t1) : x; return { pos: a.lerp(b, k), target: x.lerp(y, k), fov }; };
const orbit = (c, r, h, a0, a1, fov = 46, r1 = r, h1 = h, ty = 0) => k => { const cc = f(c); const a = THREE.MathUtils.degToRad(a0 + (a1 - a0) * k); const rr = r + (r1 - r) * k, hh = h + (h1 - h) * k; return { pos: cc.clone().add(V(Math.sin(a) * rr, hh, Math.cos(a) * rr)), target: cc.add(V(0, ty, 0)), fov }; };
/** Kamera relativ zu einem Punkt (Figur/Tier), Weltachsen, ruhige Fahrt von o0 nach o1 */
const near = (pt, o0, o1, fov = 44) => k => { const h = pt(); return { pos: h.clone().add(V(...o0).lerp(V(...o1), k)), target: h, fov }; };
/** Kamera im lokalen Rahmen einer Figur/eines Tiers: o = [seitlich, hoch, vorne] (vorne = Blickrichtung) */
const nl = (obj, pt, o0, o1, fov = 40) => k => { const o = obj(); const h = pt(); const ry = o.rotation.y; const v = V(...o0).lerp(V(...o1), k);
  const off = V(v.x * Math.cos(ry) + v.z * Math.sin(ry), v.y, -v.x * Math.sin(ry) + v.z * Math.cos(ry)); return { pos: h.clone().add(off), target: h, fov }; };
const Hm = (x, y, z) => V(HOME.x + x, y, HOME.z + z);
const add = (p, x, y, z) => p.clone().add(V(x, y, z));

function plan() {
  const leo = () => WD.leo, mila = () => WD.mila, dMan = () => WD.dMan, dog = () => WD.dogLeo, ham = () => WD.hamster, br = () => WD.braeut, pCat = () => WD.pCat;
  const tailPt = () => { const d = WD.dogLeo; d.updateMatrixWorld(true); return d.userData.tail.localToWorld(V(0, 0, -0.2)); };
  const dogH = (dy = 0) => headA(dog, dy), hamH = (dy = 0) => headA(ham, dy);
  return [
    // S0 Hook: Platz mit Kirche -> Katze mit Halsband auf der Bank
    [0, move(V(-1.2, 0.8, 13.6), V(-2.6, 1.5, 12.2), V(-1.5, 1.2, 4), 48, V(-3, 3.6, -8))],
    [W(0, 'weint') - 0.05, nl(pCat, headA(pCat, -0.05), [-0.5, 0.25, 1.5], [-0.35, 0.2, 1.2], 40)],
    // S1 Träne
    [S(1) - 0.04, nl(dMan, head(dMan, -0.05), [-0.45, 0.05, 1.55], [-0.35, 0.05, 1.3], 36)],
    // S2 Dackel + Kind -> zurück
    [S(2) - 0.04, nl(() => WD.dackel, headA(() => WD.dackel, -0.05), [-1.5, 0.45, 0.2], [-1.3, 0.4, 0.35], 42)],
    [C.puffBack - 0.25, move(V(4.1, 1.55, 1.9), V(4.0, 1.5, 2.2), V(3.55, 1.2, 4.75), 44)],
    // S3 Gemüsestand: von der Seite, dann hinter die Theke
    [S(3) - 0.04, move(V(-15.4, 1.85, -8.2), V(-15.8, 1.8, -7.8), V(-19.6, 1.2, -4.0), 50)],
    [C.flap - 0.12, move(V(-21.45, 1.35, -1.8), V(-21.4, 1.25, -2.1), V(-20.2, 0.75, -4.0), 50)],
    // S4 Hochzeit
    [S(4) - 0.04, move(V(0.9, 1.9, -4.2), V(0.5, 1.8, -5.0), V(0, 1.2, ARCH.z), 46)],
    [W(4, 'sagte') - 0.05, move(V(-1.6, 0.75, ARCH.z + 1.7), V(-1.45, 0.7, ARCH.z + 1.5), add(P.braut, 0, 0.3, 0), 40, add(P.braut, 0.2, 0.6, 0))],
    [C.ja - 0.35, nl(br, head(br, -0.1), [0.55, 0.0, 1.7], [0.45, 0.05, 1.45], 40)],
    // S5–S9 Wohnzimmer
    [S(5) - 0.04, nl(leo, head(leo, -0.1), [0.25, 0.05, 1.6], [0.2, 0.05, 1.35], 38)],
    [S(6) - 0.04, move(Hm(1.2, 1.3, -0.6), Hm(1.0, 1.25, -0.2), Hm(-2.0, 0.9, 1.6), 46)],
    [S(7) - 0.04, move(Hm(-3.1, 1.75, 3.7), Hm(-2.8, 1.7, 3.4), Hm(-1.6, 1.15, -4.3), 44)],
    [C.tvTear - 0.2, nl(leo, head(leo, -0.05), [-0.5, 0.02, 1.35], [-0.4, 0.02, 1.15], 36)],
    [S(8) + 0.45, nl(dog, dogH(-0.1), [1.0, 0.45, 2.3], [0.8, 0.4, 2.0], 46)],
    [C.bello + 0.45, move(Hm(3.2, 1.25, -1.6), Hm(4.6, 1.25, -1.6), Hm(3.3, 0.35, -4.3), 46, Hm(4.9, 0.35, -4.3))],
    // S10 Schulhof (Heulsuse): vom Schultor her, Kinder im Halbkreis
    [S(10) + 0.4, nl(dog, dogH(0.1), [0.9, 1.8, 3.4], [0.7, 1.6, 3.0], 46)],
    // S11–S13 Mila
    [S(11) - 0.04, move(Hm(0.9, 1.0, -1.9), Hm(0.7, 0.95, -1.6), Hm(-0.9, 0.45, 0.4), 44)],
    [S(12) - 0.04, nl(mila, head(mila, -0.05), [0.35, 0.05, 1.3], [0.28, 0.05, 1.1], 38)],
    [S(13) - 0.04, nl(dog, dogH(0.02), [-0.3, 0.12, 1.1], [-0.25, 0.1, 0.95], 40)],
    // S14 Fahrrad
    [S(14) - 0.04, move(V(-1.2, 1.0, 12.6), V(-1.6, 0.95, 12.9), add(P.bikeSpot, -0.3, 0.45, 0), 42)],
    // S15 Wedeln, Mila lacht
    [S(15) - 0.04, nl(dog, tailPt, [-1.6, 0.6, -1.3], [-1.4, 0.55, -1.1], 44)],
    [W(15, 'wenn') - 0.1, nl(mila, head(mila, -0.1), [-0.4, 0.05, 1.4], [-0.32, 0.05, 1.2], 40)],
    // S16 Kirmes Totale
    [S(16) - 0.04, move(V(-46.5, 9.5, 9.0), V(-47.5, 8.0, 8.0), V(-70, 3.0, -4), 50)],
    // S17–S19 Geisterbahn
    [S(17) - 0.04, move(V(-67.0, 1.8, -3.0), V(-66.6, 1.75, -3.3), V(-64.4, 0.9, -8.0), 46)],
    [S(18) - 0.04, nl(mila, head(mila, -0.1), [-0.9, 0.3, 1.4], [-0.75, 0.28, 1.2], 42)],
    [S(19) - 0.04, move(V(-57.4, 1.3, -5.6), V(-57.8, 1.25, -5.9), V(-60.2, 0.8, -9.2), 46)],
    [E(19) - 0.55, nl(leo, head(leo, -0.1), [0.4, 0.05, 1.6], [0.32, 0.05, 1.35], 38)],
    // S20 Suche
    [S(20) - 0.04, nl(() => WD.papa, head(() => WD.papa, -0.3), [0.9, 0.2, 2.6], [0.75, 0.2, 2.25], 44)],
    // S21 Haargummi
    [S(21) - 0.04, move(add(P.tie, 0.65, 0.4, 0.55), add(P.tie, 0.5, 0.33, 0.42), add(P.tie, 0, 0.03, 0), 42)],
    [W(21, 'Haargummi') - 0.25, nl(leo, head(leo, -0.1), [-0.5, -0.5, 1.4], [-0.42, -0.45, 1.2], 42)],
    // S22 Pfotenspuren
    [S(22) - 0.04, move(V(-65.6, 1.4, -4.6), V(-66.0, 1.35, -3.6), V(-64.0, 0.05, -3.2), 44, V(-65.0, 0.05, -1.9))],
    [W(22, 'Pfotenspuren') - 0.1, nl(leo, head(leo, -0.1), [0.2, -0.5, 1.35], [0.15, -0.45, 1.15], 38)],
    // S23 Mitternacht
    [S(23) - 0.04, move(V(-53.0, 8.0, 2.0), V(-52.4, 8.2, 1.6), V(-46, 8.4, 0), 36)],
    [W(23, 'Kirmes') - 0.1, move(V(-58.5, 2.8, 2.6), V(-59.5, 2.9, 3.0), V(-70, 1.6, -2), 48)],
    // S24–S25 Leo weint, Hund
    [S(24) - 0.04, nl(leo, head(leo, -0.05), [0.1, 0.0, 1.3], [0.08, 0.0, 1.1], 36)],
    [W(24, 'wollte') - 0.06, nl(leo, head(leo, -0.05), [-0.75, 0.05, 1.15], [-0.65, 0.05, 1.0], 36)],
    [S(25) - 0.04, move(V(-60.5, 1.5, -6.3), V(-60.7, 1.45, -6.0), V(-63.5, 0.95, -5.0), 48)],
    // S26–S29 Hundenase
    [S(26) - 0.04, nl(dog, dogH(0.05), [0.6, 0.25, 1.6], [0.5, 0.22, 1.35], 44)],
    [W(26, 'allem') - 0.1, nl(dog, dogH(0.05), [-1.9, 0.35, 0.8], [-1.7, 0.35, 0.9], 44)],
    [S(27) - 0.04, move(V(-70.4, 0.6, -2.6), V(-70.9, 0.65, -2.9), V(CANDY.x, 1.6, CANDY.z), 46)],
    [S(28) - 0.04, nl(dog, dogH(0.03), [-0.4, 0.1, 1.25], [-0.32, 0.1, 1.05], 40)],
    [S(29) - 0.04, nl(dog, dogH(0.05), [0.5, 0.45, -1.6], [0.4, 0.4, -1.35], 46)],
    // S30 zur Losbude
    [S(30) - 0.04, nl(dog, dogH(0.05), [-0.7, 0.3, 1.8], [-0.55, 0.3, 1.55], 46)],
    [W(30, 'zur') - 0.1, move(V(-71.2, 0.55, 0.6), V(-71.6, 0.55, 0.9), V(-73.4, 0.4, 5.0), 46)],
    // S31 Teddys, Hamster
    [S(31) - 0.04, move(V(-71.4, 1.6, 2.0), V(-71.8, 1.55, 2.4), add(P.pile, 0, 0.5, 0), 46)],
    [C.push + 0.2, nl(ham, hamH(0.0), [0.3, 0.85, 1.0], [0.25, 0.75, 0.85], 42)],
    // S32 Lastwagen, Uhr
    [S(32) - 0.04, move(V(-71.6, 2.0, 0.8), V(-72.2, 2.1, 1.1), V(-78, 1.6, 7.6), 50)],
    [W(32, 'Lastwagen') - 0.25, move(V(-52.6, 8.1, 1.4), V(-52.2, 8.2, 1.2), V(-46, 8.4, 0), 34)],
    // S33–S36
    [S(33) - 0.04, move(V(-69.2, 1.1, 1.0), V(-68.9, 1.05, 1.5), V(-71.6, 0.5, 4.4), 46, V(-71.2, 0.45, 3.4))],
    [S(34) - 0.04, nl(dog, tailPt, [1.5, 0.55, -1.3], [1.3, 0.5, -1.1], 44)],
    [S(35) - 0.04, nl(ham, hamH(0.0), [1.0, 0.3, 0.45], [0.85, 0.28, 0.4], 38)],
    [S(36) - 0.04, nl(dog, dogH(0.03), [0.35, 0.1, 1.2], [0.28, 0.1, 1.0], 40)],
    // S37–S38 Puff, Umarmung
    [S(37) - 0.04, move(V(-68.4, 1.4, 4.8), V(-68.6, 1.45, 5.0), V(-71.0, 0.9, 3.0), 48)],
    [S(38) - 0.04, orbit(V(-70.8, 1.0, 3.1), 3.6, 0.7, -40, -10, 42)],
    // S39 Eltern
    [S(39) - 0.04, move(V(-73.6, 1.7, 0.2), V(-73.2, 1.65, -0.1), V(-69.0, 0.9, 1.6), 48)],
    [C.puffEl - 0.3, move(V(-70.6, 1.35, 4.9), V(-70.3, 1.3, 4.6), V(-69.1, 0.6, 1.2), 46)],
    // S40–S41 Schulhof
    [S(40) - 0.04, move(V(6.4, 2.1, 27.8), V(5.6, 1.95, 27.6), add(P.yard, 0.3, 0.8, 0.4), 46)],
    [W(40, 'keiner') - 0.15, nl(leo, head(leo, -0.15), [0.45, 0.0, 1.6], [0.35, 0.0, 1.35], 40)],
    [S(41) - 0.04, move(V(0.6, 1.2, 25.0), V(1.1, 1.15, 25.3), V(5.2, 0.85, 26.6), 44)],
    [C.wink - 0.55, nl(leo, head(leo, -0.1), [0.0, 0.0, 1.5], [0.0, 0.0, 1.25], 38)],
  ];
}

export let SHOTS = [];
export function buildShots() {
  const B = plan(); SHOTS = [];
  for (let i = 0; i < B.length; i++) { const t0 = B[i][0], t1 = i + 1 < B.length ? B[i + 1][0] : DUR(); SHOTS.push({ t0, t1, gen: B[i][1], sent: i, idx: 0, reused: false }); }
  SHOTS[0].t0 = 0;
  return SHOTS;
}
export function camAt(t) {
  const s = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  const k = ease(Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0))));
  return { ...s.gen(k), shot: s };
}
