// Kamera: Shot-Liste im ~1,5-s-Takt. Jede Einstellung = genau eine ruhige Bewegung.
// Pro Satz eine Liste von Shot-Generatoren; der Satz wird in n = ceil(dauer/1.7) gleich lange Einstellungen geteilt.
import * as THREE from 'three';
import { S, E, DUR, TL } from './timeline.js';
import { C } from './story.js';
import { sq } from './board.js';
import { ease } from './assets.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PT = () => sq('d6').add(V(0, 58.72, 0));   // Bauernstadt-Mitte (Plattform)
const L = (x, y, z) => PT().add(V(x, y, z));     // lokale Stadtkoordinate -> Welt
let WD = null; export function bindWorld(w) { WD = w; }
const KT = () => { const v = new THREE.Vector3(); WD.knight.userData.anchor.getWorldPosition(v); return v; };
const QT = () => { const v = new THREE.Vector3(); WD.queen.userData.anchor.getWorldPosition(v); return v; };
const heldHead = () => { const v = new THREE.Vector3(); WD.held.userData.head.getWorldPosition(v); return v.add(V(0, 0.22, 0)); };
const niaHead = () => { const v = new THREE.Vector3(); WD.nia.userData.head.getWorldPosition(v); return v.add(V(0, 0.22, 0)); };

// ---- Bewegungs-Bausteine (k = 0..1 innerhalb der Einstellung, schon ge-eased) ----
/** Orbit um Zentrum c (Funktion oder Vektor), Radius r, Höhe h über c, Winkel a0->a1 (Grad, 0 = +z) */
const orbit = (c, r, h, a0, a1, fov = 46, tgtOff = V(0, 0, 0), r1 = r, h1 = h) => k => { const cc = typeof c === 'function' ? c() : c.clone(); const a = THREE.MathUtils.degToRad(a0 + (a1 - a0) * k); const rr = r + (r1 - r) * k, hh = h + (h1 - h) * k; return { pos: cc.clone().add(V(Math.sin(a) * rr, hh, Math.cos(a) * rr)), target: cc.clone().add(tgtOff), fov }; };
/** Fahrt von p0 nach p1 mit Blick auf target (Funktionen erlaubt) */
const move = (p0, p1, tgt, fov = 46, tgt1 = null) => k => { const f = v => typeof v === 'function' ? v() : v.clone(); const a = f(p0), b = f(p1); const t0 = f(tgt), t1 = tgt1 ? f(tgt1) : t0; return { pos: a.lerp(b, k), target: t0.lerp(t1, k), fov }; };
/** Push-in: von pos Richtung target um d Meter */
const push = (pos, tgt, d, fov = 46) => k => { const f = v => typeof v === 'function' ? v() : v.clone(); const p = f(pos), t = f(tgt); const dir = t.clone().sub(p).normalize(); return { pos: p.add(dir.multiplyScalar(d * k)), target: t, fov }; };

// ---- Shots pro Satz ----
function plan() {
  const MID = () => V((sq('d6').x + sq('e7').x) / 2, 0, (sq('d6').z + sq('e7').z) / 2);
  const KX = i => () => { const v = new THREE.Vector3(); WD.kExtras[i].userData.head.getWorldPosition(v); return v.add(V(0, 0.2, 0)); };
  const BOARD = L(0, 1.03, -7.0);
  return [
    // 0 In dieser Stadt lebt jede Familie auf einer Schachfigur.
    [orbit(L(0, 3, 0), 25, 14, -28, -8, 44, V(0, 0, 0), 21, 10),
     orbit(V(0, 40, 0), 560, 320, 205, 222, 40)],
    // 1 Wenn sich eine Figur bewegt, bebt die ganze Stadt.
    [orbit(() => WD.pieces.R.position.clone().add(V(0, 60, 0)), 210, 110, 125, 105, 42),
     orbit(() => WD.pieces.R.position.clone().add(V(0, 66, 0)), 38, 15, 60, 38, 46)],
    // 2 Wird sie geschlagen, verschwindet die ganze Stadt mit ihr.
    [move(() => sq('h4').add(V(150, 95, 70)), () => sq('h4').add(V(135, 88, 55)), () => sq('h4').add(V(0, 72, 0)), 44),
     move(() => sq('h4').add(V(190, 25, 130)), () => sq('h4').add(V(180, 35, 115)), () => WD.pieces.bB.position.clone().add(V(0, 70, 0)), 46)],
    // 3 Wir lebten auf einem schwarzen Bauern.
    [move(L(70, 55, 90), L(36, 30, 46), L(0, 3, 0), 40)],
    // 4 Direkt neben uns stand die Stadt des schwarzen Springers.
    [move(L(-11.0, 8.7, 1.4), L(-11.7, 8.5, 1.1), () => KT().add(V(0, -4, 0)), 44),
     orbit(() => KT().add(V(0, -16, 0)), 80, -4, 300, 325, 46)],
    // 5 Jedes Mal, wenn der Springer einen L-förmigen Zug machte, bebten unsere Häuser.
    [move(L(-17.0, 8.35, 0.9), L(-16.9, 8.3, 0.3), () => heldHead().add(V(0, -0.1, 0)), 40),
     orbit(V(-30, 75, -60), 250, 25, -12, 6, 44),
     move(L(3.0, 1.8, 10.6), L(2.6, 2.0, 9.6), L(-2, 2.2, 1), 48)],
    // 6 Die Leute nannten ihn rücksichtslos.
    [move(L(-7.4, 1.6, 4.2), L(-7.0, 1.7, 3.2), L(1, 1.7, 2.2), 46),
     move(L(5.2, 1.7, 2.6), L(4.6, 1.7, 1.8), L(-6, 3.4, 1.2), 46)],
    // 7 Dann rückte die weiße Dame immer näher.
    [orbit(() => QT().add(V(0, -45, 0)), 170, 25, 200, 178, 44),
     move(L(-3.5, 1.6, -1.0), L(-3.0, 1.7, -0.2), () => QT().add(V(0, -6, 0)), 50)],
    // 8 Sie stand diagonal zu unserem Bauern.
    [orbit(() => MID().add(V(0, 30, 0)), 150, 250, 215, 200, 42),
     move(L(-13.0, 8.3, -1.5), L(-13.3, 8.25, -1.2), () => heldHead().add(V(0, -0.1, 0)), 40)],
    // 9 Noch ein Zug und sie konnte uns schlagen.
    [move(L(9.0, 1.2, -1.0), L(9.5, 1.3, -1.6), () => QT().add(V(0, -2, 0)), 52),
     move(L(-1.5, 1.7, -1.6), L(-1.0, 1.7, -1.2), L(1, 1.3, 4), 48)],
    // 10 Alle wollten fliehen.
    [move(L(2.2, 1.6, 1.8), L(1.6, 1.6, 1.0), L(0, 1.3, -3.4), 50)],
    // 11 Aber ich sah mir das alte Schachbrett im Rathaus an.
    [move(L(-3.6, 2.3, -9.3), L(-3.2, 2.2, -9.5), () => heldHead().add(V(0, -0.2, 0)), 50),
     move(L(0.55, 2.55, -5.3), L(0.45, 2.4, -5.6), BOARD, 44)],
    // 12 Bei jedem Zug der Dame war der Springer nur ein Feld näher an sie herangesprungen.
    [move(L(-0.4, 2.45, -5.5), L(-0.3, 2.3, -5.8), BOARD, 40),
     move(L(0.7, 1.8, -7.75), L(0.5, 1.8, -7.7), () => heldHead(), 40),
     move(L(1.5, 1.65, -7.3), L(1.35, 1.6, -6.9), BOARD, 42)],
    // 13 Die Dame war jedes Mal zurückgewichen.
    [move(L(-1.4, 1.75, -6.4), L(-1.3, 1.75, -6.9), BOARD, 44),
     move(L(1.1, 1.6, -4.9), L(0.9, 1.6, -4.6), () => niaHead(), 44)],
    // 14 Da verstand ich: Der Springer war nicht planlos herumgesprungen.
    [move(L(0.45, 1.8, -7.6), L(0.3, 1.78, -7.3), () => heldHead(), 34),
     move(L(-0.35, 2.3, -5.9), L(-0.3, 2.15, -6.1), L(-0.2, 1.03, -7.0), 40)],
    // 15 Er hatte die Dame die ganze Zeit von uns ferngehalten.
    [move(L(-2.0, 1.25, -6.1), L(-2.4, 1.25, -6.4), L(-6, 2.2, -6.4), 46),
     move(L(-7.0, 2.0, -5.4), L(-7.0, 2.0, -6.6), () => heldHead().add(V(0, -0.15, 0)), 40)],
    // 16 Jetzt stand sie direkt vor unserem Bauern.
    [move(L(9.0, 1.1, -0.6), L(9.6, 1.2, -1.4), () => QT().add(V(0, -12, 0)), 54),
     orbit(() => MID().add(V(0, 40, 0)), 160, 15, 32, 55, 46)],
    // 17 Alle rannten in die Keller.
    [move(L(1.4, 4.4, 3.4), L(1.8, 3.9, 4.2), L(4.2, 0.2, 7.9), 50)],
    // 18 Ich blieb am Fenster und sah, wie der Springer zum letzten Mal sprang.
    [move(L(2.6, 2.0, -7.5), L(2.6, 2.0, -8.2), L(3.0, 3.2, -16), 46),
     orbit(V(sq('d6').x + 10, 95, sq('d6').z - 30), 230, 40, 118, 138, 44)],
    // 19 genau auf das Feld der Dame.
    [move(() => sq('e7').add(V(-150, 45, 150)), () => sq('e7').add(V(-130, 55, 130)), () => sq('e7').add(V(0, 85, 0)), 46)],
    // 20 Die weiße Dame verschwand.
    [move(() => sq('e7').add(V(80, 40, 100)), () => sq('e7').add(V(72, 55, 90)), () => QT().add(V(0, -30, 0)), 50)],
    // 21 Ihre Stadt auch.
    [move(() => QT().add(V(50, 12, 50)), () => QT().add(V(44, 16, 40)), () => QT().add(V(0, 2, 0)), 46)],
    // 22 Als die Menschen aus dem Keller kamen, stand unsere Stadt noch.
    [move(L(-2.4, 1.4, 4.8), L(-2.6, 1.3, 5.4), L(-4.4, 0.9, 7.5), 48),
     orbit(L(0, 2, 0), 44, 24, 30, 55, 44, V(0, 0, 0), 40, 20)],
    // 23 Und auf dem Feld neben uns sah ich die Lichter des Springers.
    [move(L(9.4, 2.1, -0.6), L(9.9, 2.2, -1.1), () => KT().add(V(0, -2, 0)), 42),
     orbit(() => KT().add(V(0, 2, 0)), 34, 7, 200, 225, 46)],
    // 24 Seine Häuser waren genauso beschädigt wie unsere.
    [orbit(() => KT().add(V(0, 1, 0)), 17, 5, 232, 255, 50),
     move(L(2.2, 9.2, 0.8), L(1.6, 8.8, 1.5), L(-8.3, 6.6, 10.9), 50)],
    // 25 Monatelang hatten wir sie für rücksichtslos gehalten.
    [move(L(14.4, 2.0, -4.6), L(14.7, 1.95, -4.2), () => heldHead().add(V(0, -0.1, 0)), 40),
     move(() => KX(0)().add(V(-5, 1.0, 4)), () => KX(0)().add(V(-4.4, 0.8, 3.0)), KX(0), 44)],
    // 26 Dabei hatten sie bei jedem Erdbeben versucht, uns zu beschützen.
    [move(L(9.4, 2.3, -1.6), L(9.0, 2.5, -1.0), () => KT().add(V(0, -4, 0)), 46),
     orbit(() => MID().add(V(0, 60, 0)), 70, 15, 125, 150, 46, V(0, 0, 0), 150, 70),
     move(() => MID().add(V(125, 120, 140)), () => MID().add(V(160, 160, 180)), () => MID().add(V(0, 62, 0)), 44)],
  ];
}

export let SHOTS = [];
export function buildShots() {
  const P = plan(); SHOTS = [];
  const n = TL.sentences.length;
  for (let i = 0; i < n; i++) {
    const t0 = i === 0 ? 0 : S(i) - 0.04;            // Schnitt leicht vor dem Satzanfang
    const t1 = i === n - 1 ? DUR() : S(i + 1) - 0.04;
    const gens = P[i]; const cnt = Math.max(1, Math.ceil((t1 - t0) / 1.75));
    for (let j = 0; j < cnt; j++) SHOTS.push({ t0: t0 + (t1 - t0) * j / cnt, t1: t0 + (t1 - t0) * (j + 1) / cnt, gen: gens[j % gens.length], sent: i, idx: j, reused: j >= gens.length });
  }
  return SHOTS;
}
export function camAt(t) {
  let s = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  const k = ease(Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0))));
  const r = s.gen(s.reused ? 1 - k : k);   // wiederverwendete Einstellung läuft rückwärts (anderer Bewegungsverlauf)
  return { ...r, shot: s };
}
