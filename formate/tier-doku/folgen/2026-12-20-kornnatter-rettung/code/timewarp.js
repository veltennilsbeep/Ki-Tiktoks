// Tier-Doku – Zeit-Abbildung und Schnittplanung (seit Folge 04 Kampffisch).
//
// Problem (Ian, 28.11.): Die Timeline wird in Roh-Zeit (Wortzeiten des ungeschnittenen Voice-overs) geschrieben,
// das Video läuft aber in Schnitt-Zeit (cutvo2 kürzt jede Pause auf 20–40 ms). Wird eine Bewegung in Roh-Zeit
// interpoliert, springt sie in jeder gekürzten Pause um bis zu 0,6 s weiter: Kamera „teleportiert“ mitten in der
// Fahrt, Fisch/Bau-Animationen ruckeln. Außerdem wurden Einstellungen in Roh-Zeit aufgeteilt und schrumpften
// nach dem Schnitt auf 0,7–0,9 s.
//
// Lösung: Keys/Cues weiter in Roh-Zeit schreiben (bequem an Wörtern ausgerichtet), aber JEDE Interpolation
// über toNew() in Schnitt-Zeit rechnen (R/U unten) und die Schnitte in Schnitt-Zeit planen (planShots).
import { smooth, clamp01 } from './engine_math.js';

// words = [[w, a, b], …] (roh), wordsCut = dieselben Wörter nach cutvo2
export function makeWarp(words, wordsCut) {
  const KN = []; words.forEach((w, i) => { KN.push([w[1], wordsCut[i][1]], [w[2], wordsCut[i][2]]); });
  KN.sort((a, b) => a[0] - b[0]);
  const toNew = t => { if (t <= KN[0][0]) return t; const L = KN[KN.length - 1]; if (t >= L[0]) return L[1] + (t - L[0]);
    let lo = 0, hi = KN.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (KN[m][0] <= t) lo = m; else hi = m; }
    const [a0, b0] = KN[lo], [a1, b1] = KN[hi]; return a1 > a0 ? b0 + (b1 - b0) * (t - a0) / (a1 - a0) : b0; };
  const toOld = (x, lo = 0, hi = 1e4) => { for (let q = 0; q < 60; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
  // Fortschritt 0..1 zwischen den Roh-Zeiten a und b, aber gleichmäßig in Schnitt-Zeit
  const U = (t, a, b) => clamp01((toNew(t) - toNew(a)) / Math.max(1e-6, toNew(b) - toNew(a)));
  const R = (t, a, b) => smooth(U(t, a, b));
  return { toNew, toOld, U, R };
}

// Schnitte in Schnitt-Zeit planen.
// main: [[tRoh, …kamera…], …] Haupteinstellungen auf Schlüsselwörtern; hard: Roh-Zeiten, die IMMER ein Schnitt sind
// (Teleports, Umgebungswechsel, Abspann). Ergebnis: [{t0, t1, mi, k}] in Roh-Zeit; mi = MAIN-Index, k = Variante.
// Jede Einstellung MIN..MAX s (Schnitt-Zeit), Schlüsselwort-Starts werden bevorzugt als Schnitt genommen.
export function planShots(main, hard, duration, toNew, toOld, { MIN = 1.0, MAX = 1.5, IDEAL = 1.25, KEY_BONUS = 0.4 } = {}) {
  const END = toNew(duration);
  const hardX = [...new Set([0, ...hard.filter(h => h > 0 && h < duration).map(toNew), END].map(x => Math.round(x * 1000) / 1000))].sort((a, b) => a - b);
  const keyX = main.map(m => toNew(m[0]));
  const cuts = [];
  for (let c = 0; c + 1 < hardX.length; c++) {
    const A = hardX[c], B = hardX[c + 1], L = B - A;
    if (L <= MAX + 0.2) { cuts.push(A); continue; }   // bis 1,7 s lieber eine Einstellung als zwei unter 0,9 s
    if (L < 2 * MIN + 0.1) { cuts.push(A, A + L / 2); continue; }   // kurzer Abschnitt zwischen zwei harten Schnitten: genau halbieren (je ≥ 0,9 s statt 1,0 + 0,8)
    const P = [{ x: A, key: 1 }, ...keyX.filter(x => x > A + 0.3 && x < B - 0.3).map(x => ({ x, key: 1 })), { x: B, key: 1 }];
    for (let x = A + MIN; x < B - 0.3; x += 0.05) P.push({ x, key: 0 });
    P.sort((a, b) => a.x - b.x);
    const best = P.map(() => Infinity), prev = P.map(() => -1); best[0] = 0;
    for (let j = 1; j < P.length; j++) for (let i = 0; i < j; i++) {
      if (best[i] === Infinity) continue;
      const d = P[j].x - P[i].x, lo = j === P.length - 1 && L < 2 * MIN ? 0.75 : MIN;
      if (d < lo - 1e-6 || d > MAX + 1e-6) continue;
      const cost = best[i] + (d - IDEAL) ** 2 - (P[j].key && j < P.length - 1 ? KEY_BONUS : 0);
      if (cost < best[j]) { best[j] = cost; prev[j] = i; }
    }
    if (best[P.length - 1] === Infinity) { const n = Math.max(1, Math.round(L / IDEAL)); for (let k = 0; k < n; k++) cuts.push(A + L * k / n); continue; }
    const chain = []; for (let j = P.length - 1; j > 0; j = prev[j]) chain.push(P[prev[j]].x); chain.reverse().forEach(x => cuts.push(x));
  }
  cuts.push(END);
  const out = []; let last = -1, k = 0;
  for (let c = 0; c + 1 < cuts.length; c++) {
    let mi = 0; for (let m = 0; m < main.length; m++) if (keyX[m] <= cuts[c] + 1e-3) mi = m;
    k = mi === last ? k + 1 : 0; last = mi;
    out.push({ t0: toOld(cuts[c], 0, duration), t1: c + 2 === cuts.length ? duration : toOld(cuts[c + 1], 0, duration), mi, k });
  }
  return out;
}
