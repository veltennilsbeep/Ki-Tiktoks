// Kamera Fototag: Shot-Liste im ~1,5-s-Takt. Jede Einstellung = genau eine ruhige Bewegung.
import * as THREE from 'three';
import { S, DUR, TL } from './timeline.js';
import { ease } from './assets.js';
import { V, SCHOOL, HALL, HOME, OMA, RISER, TOWNCAM, SCHOOLCAM } from './world.js';

let WD = null; export function bindWorld(w) { WD = w; }
const f = v => (typeof v === 'function' ? v() : v).clone();
const head = (av, dy = 0) => () => { const a = av(); a.updateMatrixWorld(true); const v = new THREE.Vector3(); a.userData.head.getWorldPosition(v); return v.add(V(0, 0.22 * a.scale.x + dy, 0)); };
const off = (p, d) => () => f(p).add(d);
const move = (p0, p1, t0, fov = 46, t1 = null) => k => { const a = f(p0), b = f(p1), x = f(t0), y = t1 ? f(t1) : x; return { pos: a.lerp(b, k), target: x.lerp(y, k), fov }; };
const orbit = (c, r, h, a0, a1, fov = 46, r1 = r, h1 = h) => k => { const cc = f(c); const a = THREE.MathUtils.degToRad(a0 + (a1 - a0) * k); const rr = r + (r1 - r) * k, hh = h + (h1 - h) * k; return { pos: cc.clone().add(V(Math.sin(a) * rr, hh, Math.cos(a) * rr)), target: cc, fov }; };
/** relativ zur Blickrichtung einer Figur: vor ihr (d), seitlich (s), Höhe (y) */
const rel = (av, d, s, y) => () => { const a = av(); const ry = a.rotation.y; const fw = V(Math.sin(ry), 0, Math.cos(ry)), sd = V(Math.cos(ry), 0, -Math.sin(ry)); return a.position.clone().addScaledVector(fw, d).addScaledVector(sd, s).add(V(0, y, 0)); };
const H = (x, y, z) => HALL.clone().add(V(x, y, z));
const SBp = (x, y, z) => SCHOOL.clone().add(V(0, 0, -3.2)).add(V(x, y, z));
const SC = (x, y, z) => SCHOOLCAM.clone().add(V(x, y, z));
const Hm = (x, y, z) => HOME.clone().add(V(x, y, z));
const O = (x, y, z) => OMA.clone().add(V(x, y, z));

function plan() {
  const ben = () => WD.ben, mama = () => WD.mama, klick = () => WD.klick, emil = () => WD.emil, anni = () => WD.anni, my = () => WD.mamaYoung;
  const A = i => () => WD.adults[i], K = i => () => WD.kids[i];
  return [
    // 0 In dieser Stadt lächelt im Oktober niemand.
    [move(rel(A(3), 1.9, 0.5, 1.75), rel(A(3), 1.45, 0.35, 1.72), head(A(3), -0.08), 42),
     move(V(4.5, 4.2, 15.5), V(3.0, 4.6, 14.0), V(-1.0, 3.5, -12), 48, V(-1.2, 5.5, -16))],
    // 1 Dann ist Fototag.
    [move(SBp(-2.8, 2.3, 9.2), SBp(-2.0, 2.1, 8.2), SBp(0, 1.3, 0), 46)],
    // 2 Herr Klick fotografiert jede Klasse.
    [move(SC(1.45, 1.75, -0.75), SC(1.25, 1.78, -0.45), head(klick, -0.08), 44),
     move(SBp(1.2, 1.0, 2.3), SBp(0.9, 1.05, 2.6), SC(0, 1.7, 0.6), 50)],
    // 3 Und wer am breitesten lächelt, verschwindet.
    [move(SBp(0.35, 1.45, 2.9), SBp(0.2, 1.42, 2.5), head(K(1), -0.05), 40),
     move(SC(0.35, 1.95, -0.55), SC(0.2, 1.9, -0.95), SBp(0, 1.25, 0.1), 48)],
    // 4 Ins Foto. (+5)
    [move(SBp(0.3, 1.25, 2.0), SBp(0.15, 0.85, 1.75), SBp(0, 0, 1.3), 46),
     move(SBp(1.1, 0.3, 3.2), SBp(0.8, 0.32, 3.0), SBp(0, 0.85, 0.2), 50)],
    null,
    // 6 Die Bilder hängen im Rathausflur.
    [move(H(12.3, 1.75, 1.3), H(10.8, 1.75, 1.3), H(3.5, 1.9, -2.0), 46),
     move(H(9.0, 1.95, 0.25), H(8.7, 1.95, -0.2), H(8.5, 1.85, -2.0), 44)],
    // 7 Manche winken noch.
    [move(H(2.85, 1.9, -0.1), H(3.15, 1.95, -0.4), H(3.5, 1.95, -2.0), 44)],
    // 8 Deshalb guckt hier jeder grimmig.
    [move(rel(A(5), 1.7, 0.3, 1.72), rel(A(5), 1.4, 0.15, 1.72), head(A(5), -0.06), 40),
     move(rel(A(8), 1.9, -0.4, 1.8), rel(A(8), 1.6, -0.2, 1.75), head(A(8), -0.06), 40)],
    // 9 Der Eiswagen macht Pause.
    [move(V(6.6, 1.55, -2.5), V(7.3, 1.6, -2.3), V(9.0, 1.55, -7.2), 46)],
    // 10 Witze sind verboten.
    [move(V(-4.0, 1.65, 1.9), V(-4.4, 1.7, 1.6), V(-7.6, 1.5, -1.3), 48)],
    // 11 Und auf Omas Geburtstagsfoto guckt sogar die Torte böse.
    [move(O(0.4, 1.6, 2.2), O(0.2, 1.45, 1.35), O(0, 1.25, -0.9), 50),
     move(O(0.9, 1.35, 1.1), O(0.6, 1.25, 0.8), O(0, 0.98, -0.35), 42)],
    // 12 Nur einer lächelt immer. (+13 Herr Klick.)
    [k => { const p = WD.klick.position.clone(); return { pos: p.clone().add(V(3.2 - 0.4 * k, 1.7, -1.6)), target: p.clone().add(V(0, 1.6, 0)), fov: 46 }; },
     k => { const p = WD.klick.position.clone(); const ry = WD.klick.rotation.y; const fw = V(Math.sin(ry), 0, Math.cos(ry)); return { pos: p.clone().addScaledVector(fw, 1.9 - 0.2 * k).add(V(0.25, 1.05, 0)), target: head(klick, -0.05)(), fov: 42 }; }],
    null,
    // 14 Und ich?
    [move(rel(ben, 1.5, 0.15, 1.45), rel(ben, 1.3, 0.1, 1.45), head(ben, -0.05), 40)],
    // 15 Ich blinzle. (+16 Auf jedem Foto.) – Blick durch Herrn Klicks Kamera
    [move(SC(0, 1.72, -0.45), SC(0, 1.7, -0.85), SBp(0, 1.25, -0.3), 52)],
    null,
    // 17 Alle nennen mich Blinzel-Ben.
    [k => { const h = head(ben)(); return { pos: h.clone().add(V(-1.0 + 0.4 * k, 0.9, 3.8 - 0.2 * k)), target: h.clone().add(V(0, -0.5, 0)), fov: 46 }; }],
    // 18 Mama hat's mir beigebracht.
    [move(Hm(-1.6, 1.5, 0.4), Hm(-1.35, 1.45, 0.2), Hm(0.6, 0.95, -0.95), 50)],
    // 19 Vor ihrem Taschenspiegel. – über Bens Schulter in den Spiegel
    [k => { const m = WD.mirror.position.clone(); const c = WD.mirrorCam.clone(); return { pos: c.lerp(m, 0.08 * k), target: m, fov: 40 - 4 * k }; }],
    // 20 Wer die Augen zu hat, zählt nicht.
    [move(rel(mama, 1.2, -0.25, 1.5), rel(mama, 1.0, -0.15, 1.5), head(mama, -0.05), 44),
     move(Hm(-1.4, 1.3, -0.9), Hm(-1.2, 1.3, -1.0), Hm(0.6, 1.05, -0.95), 50)],
    // 21 Dieses Jahr hat es Emil erwischt.
    [move(SBp(-0.55, 1.75, 4.8), SBp(-0.55, 1.7, 4.2), SBp(-0.58, 1.45, 0.95), 40)],
    // 22 Meinen besten Freund.
    [move(SBp(0.35, 1.5, 2.45), SBp(0.25, 1.5, 2.15), head(ben, -0.06), 40)],
    // 23 Er stand neben mir.
    [move(SBp(-0.85, 1.25, 2.1), SBp(-0.95, 0.95, 1.85), SBp(-1.15, 0.0, 1.3), 46)],
    // 24 Nachts schlich ich zu seinem Bild.
    [move(H(8.9, 1.35, 0.7), H(9.3, 1.35, 0.6), head(ben, -0.15), 48)],
    // 25 Mama stand schon da.
    [move(H(12.7, 1.55, -0.35), H(12.3, 1.55, -0.45), H(-1.2, 1.4, -1.1), 36)],
    // 26 Vor einem Foto von 1996.
    [move(H(1.4, 1.7, 0.55), H(1.0, 1.7, 0.45), H(-1.3, 1.7, -1.4), 52),
     move(H(-1.05, 1.55, -0.85), H(-1.2, 1.5, -1.0), H(-1.5, 1.45, -2.1), 46)],
    // 27 Darauf: Anni.
    [move(H(-1.85, 2.0, -0.6), H(-1.7, 2.0, -0.9), H(-1.5, 1.9, -2.0), 42)],
    // 28 Mamas beste Freundin.
    [move(rel(mama, 0.95, 0.2, 1.62), rel(mama, 0.8, 0.12, 1.62), head(mama, -0.08), 48)],
    // 29 Mama hatte damals geblinzelt. (Rückblende)
    [move(SBp(-0.3, 1.42, 2.6), SBp(-0.4, 1.42, 2.3), head(my, -0.06), 40)],
    // 30 Anni stand neben ihr.
    [move(SC(0.35, 1.6, -0.6), SC(0.2, 1.6, -0.95), SBp(0, 1.3, 0.95), 40)],
    // 31 Beim großen Stadtfoto stand ich ganz vorne.
    [move(V(2.6, 4.6, 17.2), V(1.6, 4.1, 16.0), V(0, 1.5, 4.6), 46),
     move(V(0.8, 1.45, 9.0), V(0.5, 1.45, 8.4), head(ben, -0.05), 40)],
    // 32 Herr Klick hob die Kamera.
    [move(V(-2.4, 1.9, 12.9), V(-2.2, 1.95, 13.2), head(klick, -0.05), 46)],
    // 33 Diesmal hab ich die Augen aufgelassen.
    [move(rel(ben, 0.75, 0, 1.53), rel(ben, 0.55, 0, 1.53), head(ben, -0.07), 38)],
    // 34 Und Mamas Spiegel hochgehalten.
    [move(V(1.9, 1.45, 7.7), V(1.65, 1.55, 7.95), V(0, 1.65, 6.3), 46),
     k => { const m = WD.mirror.position.clone(); const c = WD.mirrorCam.clone(); return { pos: c.lerp(m, 0.1 * k), target: m, fov: 34 - 3 * k }; }],
    // 35 Blitz. (+36 Herr Klick hat sich selbst fotografiert.)
    [move(V(0.9, 4.3, 4.6), V(0.7, 4.1, 5.0), V(0, 1.5, 12.0), 52),
     move(V(1.7, 1.0, 11.3), V(1.45, 0.92, 11.05), TOWNCAM.clone().add(V(0, 0.8, 0)), 50)],
    null,
    // 37 Mit dem breitesten Lächeln der Stadt.
    [move(V(0.35, 0.95, 12.95), V(0.28, 0.62, 12.8), V(0.2, 0, 12.5), 46),
     move(rel(ben, 1.7, 0.4, 1.5), rel(ben, 1.45, 0.25, 1.5), head(ben, -0.05), 40)],
    // 38 Jetzt hängt er im Flur.
    [move(H(6.55, 1.9, -0.15), H(6.2, 1.95, -0.6), H(6, 1.9, -2.0), 44)],
    // 39 Und alle anderen sind zurück. (+40 Emil.)
    [move(V(3.5, 4.4, 15.5), V(3.0, 4.0, 14.6), V(-1.5, 1.0, 7.0), 50),
     move(V(-2.6, 1.55, 9.6), V(-2.3, 1.55, 9.4), V(-0.1, 1.35, 7.0), 42)],
    null,
    // 41 Anni. (+42 Immer noch zwölf.)
    [move(rel(anni, 1.6, 0.2, 1.42), rel(anni, 1.3, 0.1, 1.42), head(anni, -0.05), 40)],
    null,
    // 43 Mama hat sie nicht mehr losgelassen.
    [orbit(V(-4.6, 1.35, 4.5), 3.0, 0.3, 20, 50, 44)],
    // 44 Und auf dem neuen Stadtfoto lachen alle.
    [move(V(-1.4, 2.6, 16.0), V(-0.9, 2.3, 14.8), V(0, 1.6, 5.2), 46),
     move(V(-6.5, 1.8, 9.2), V(-5.8, 1.8, 9.7), V(1, 1.6, 5.0), 44)],
    // 45 Ich auch. (+46 Mit offenen Augen.) – Ben nah, dann das Foto
    [move(rel(ben, 2.5, 0.25, 1.55), rel(ben, 2.15, 0.12, 1.55), head(ben, -0.12), 44),
     move(TOWNCAM.clone().add(V(0, 1.75, -0.6)), TOWNCAM.clone().add(V(0, 1.72, -0.95)), V(0, 1.55, 5.0), 46)],
    null,
  ];
}

export let SHOTS = [];
export function buildShots() {
  const P = plan(); SHOTS = [];
  const n = TL.sentences.length;
  if (P.length !== n) throw new Error(`Shot-Plan hat ${P.length} Einträge, Timeline ${n} Sätze`);
  for (let i = 0; i < n; i++) {
    if (P[i] === null) continue;
    let j2 = i + 1; while (j2 < n && P[j2] === null) j2++;
    const t0 = i === 0 ? 0 : S(i) - 0.04, t1 = j2 >= n ? DUR() : S(j2) - 0.04;
    const gens = P[i]; const cnt = Math.max(gens.length, Math.ceil((t1 - t0) / 2.0));
    // Sonderfall Schluss: Ben-Nahaufnahme bis kurz vor dem Blitz, dann Foto-Blick
    if (i === 45) { const tm = Math.min(t1 - 0.6, S(46) + 0.35); SHOTS.push({ t0, t1: tm, gen: gens[0], sent: i, idx: 0 }, { t0: tm, t1, gen: gens[1], sent: i, idx: 1 }); continue; }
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
