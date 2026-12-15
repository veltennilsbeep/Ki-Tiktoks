// Tier-Doku #18 – Ratte: Timeline (Zeiten = Roh-Voice-over words.json; Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { FY, G, TB, TF, TOP, GI, E1, E2, E3, ROPE, DIG, GNAW, DOOR, RUG, RAMPE, BRIDGE, TUBE, TUNNEL, HOUSE, BOX, RY } from './ratte.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const POLL_T = 72.261;                // „Welches Tier soll als nächstes einziehen?“
export const END_T = 78.042;                 // „Folg mir …“
export const DURATION = 79.97 + 0.27;
export const EVE_T = 50.921;                 // „Aber abends …“ – ab hier Abend
export const OUTSIDE = [50.921, 52.051];     // Außen-Totale: Marktplatz in der Dämmerung
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const PI = Math.PI;
const E1Y = E1.y + 0.018, E2Y = E2.y + 0.018, E3Y = E3.y + 0.018;
const BY = RY + 0.017;                                   // Boden in der Transportbox
const bx = l => [BOX.x + 0.94 * l, BOX.z - 0.343 * l];  // Box-lokales x → Welt (Box um +0,35 rad gedreht)
const BOXROT = 1.92;                                     // Blickrichtung aus der Boxtür
const HAMY = E1.y - 0.03 - 0.06 - 0.08 + 0.004;          // tiefster Punkt der Hängematte 1
const SOILY = TF + 0.082;                                 // Erde in der Buddelkiste
const RAMP = { z0: G.z1 + 0.012, y0: DOOR.y0 - 0.004 + 0.014, z1: G.z1 + 0.012 + 0.5, y1: RY };
const rampY = z => lerp(RAMP.y0, RAMP.y1, clamp01((z - RAMP.z0) / (RAMP.z1 - RAMP.z0)));
const brY = z => RY + 0.034 + Math.sin(clamp01((z - (BRIDGE.z - BRIDGE.len / 2)) / BRIDGE.len) * PI) * 0.12;
const tubeP = u => [TUBE.x + 0.878 * u, TUBE.z + 0.479 * u];

// ---------------- Ratten ----------------
const K = (t, x, y, z, o = {}) => ({ t, x, y, z, ...o });
const A1 = [
  // Einzug: in der Transportbox, Tür klappt auf, läuft auf den Teppich
  K(0, ...[bx(-0.02)[0]], BY, bx(-0.02)[1], { rot: BOXROT, sniff: 1 }), K(0.5, bx(0.0)[0], BY, bx(0.0)[1], { rot: BOXROT, look: 0.2 }),
  K(1.3, 0.5, RY, -0.21, { rot: BOXROT, walk: 1 }), K(1.95, 0.52, RY, -0.22, { rot: BOXROT + 0.3, look: -0.2 }),
  // Hook: allein auf dem Teppich, schaut sich um, Männchen
  K(1.997, 0.55, RY, -0.24, { tp: true, rot: 2.7, look: 0.3 }), K(2.9, 0.55, RY, -0.24, { rot: 2.75, look: -0.3 }), K(3.4, 0.55, RY, -0.24, { rot: 2.8, rear: 0.9, sniff: 1 }), K(4.2, 0.55, RY, -0.24, { rot: 2.8, rear: 0.9, look: 0.2 }),
  // „Ratten leben in Gruppen“: Männchen, schnuppert
  K(4.284, 0.6, RY, -0.3, { tp: true, rot: 0.6, rear: 1, sniff: 1 }), K(6.2, 0.6, RY, -0.3, { rot: 0.65, rear: 1, look: 0.3 }),
  // einsam und krank: geduckt, Ohren hängen
  K(6.304, 0.6, RY, -0.28, { tp: true, rot: 2.2, sad: 1 }), K(8.6, 0.6, RY, -0.28, { rot: 2.1, sad: 1, look: -0.1 }),
  // Schwester kommt: schaut zur Box
  K(8.696, 0.62, RY, -0.33, { tp: true, rot: -0.9, look: 0.1 }), K(10.85, 0.62, RY, -0.33, { rot: -0.6, sniff: 1, look: 0.25 }),
  // zu zweit mutiger: laufen gemeinsam los
  K(10.925, 0.5, RY, -0.18, { tp: true, rot: -2.3, walk: 1 }), K(12.6, 0.12, RY, -0.55, { rot: -2.3, walk: 1 }),
  // viel Platz (Totale): sitzen auf dem Teppich
  K(12.725, -0.3, RY, -0.7, { tp: true, rot: -2.6, look: 0.2 }), K(14.7, -0.3, RY, -0.7, { rot: -2.5, look: -0.2, sniff: 1 }),
  // klettern gern nach oben: am Regal hoch
  K(14.745, 1.0, FY + 0.03, -1.86, { tp: true, rot: PI, climb: 1 }), K(16.35, 1.0, FY + 0.33, -1.86, { rot: PI, climb: 1 }),
  // „Also baust du ihnen ein hohes Gehege“: schauen zur leeren Rückwand
  K(16.44, -0.7, RY, -1.15, { tp: true, rot: PI + 0.15, rear: 0.9, lookUp: 0.3 }), K(18.6, -0.7, RY, -1.15, { rot: PI + 0.1, rear: 0.9, lookUp: 0.35 }),
  // weg während des Baus
  K(18.692, 0, -50, 0, { tp: true, show: 0 }), K(23.0, 0, -50, 0, { show: 0 }),
  // „Das ist das Gehege“: oben auf Etage 1
  K(23.069, -1.05, E1Y, -1.98, { tp: true, rot: 0.3, look: 0.2 }), K(24.95, -1.05, E1Y, -1.98, { rot: 0.4, look: -0.2, sniff: 1 }),
  // langweilig: liegt platt auf Etage 2
  K(25.019, -0.55, E2Y, -2.02, { tp: true, rot: 0.5, sad: 1, lie: 1 }), K(27.7, -0.55, E2Y, -2.02, { rot: 0.45, sad: 1, lie: 1, look: -0.1 }),
  // Hängematten-Bau: schaut von Etage 2 zu
  K(27.748, -0.68, E2Y, -1.9, { tp: true, rot: -1.2, look: 0.2, lookUp: -0.2 }), K(30.05, -0.68, E2Y, -1.9, { rot: -1.3, look: -0.1 }),
  // Kletterseil-Bau: sitzt unten, schaut hoch
  K(30.117, -0.75, TF, -1.92, { tp: true, rot: -0.9, rear: 0.7, lookUp: 0.4 }), K(32.3, -0.75, TF, -1.92, { rot: -0.85, rear: 0.7, lookUp: 0.35 }),
  // „Das sind die Hängematten“: liegt in der Hängematte
  K(32.392, -1.04, HAMY, -1.98, { tp: true, rot: 0.25, lie: 1, curl: 0.3 }), K(33.6, -1.04, HAMY, -1.98, { rot: 0.3, lie: 1, curl: 0.3, look: 0.2 }),
  // Zähne wachsen: Nahaufnahme, nagt
  K(33.681, -1.1, TF, -2.12, { tp: true, rot: 0, rear: 0.55, chew: 1 }), K(36.7, -1.1, TF, -2.12, { rot: 0.05, rear: 0.55, chew: 1 }),
  // Äste + Klötze kommen: schaut zu
  K(36.746, -0.8, TF, -1.95, { tp: true, rot: 1.5, look: 0.1 }), K(39.3, -0.8, TF, -1.95, { rot: 1.4, sniff: 1 }),
  // Nage-Ecke: am Ast
  K(39.393, GNAW.x - 0.17, TF, GNAW.z - 0.02, { tp: true, rot: 1.3, chew: 1, headX: 0.15 }), K(40.65, GNAW.x - 0.17, TF, GNAW.z - 0.02, { rot: 1.35, chew: 1, headX: 0.12 }),
  // graben gern: kratzt im Streu (wo später die Kiste steht)
  K(40.705, -1.06, TF, -2.02, { tp: true, rot: 0.4, dig: 1 }), K(43.9, -1.06, TF, -2.02, { rot: 0.45, dig: 1 }),
  // Kiste entsteht: daneben
  K(43.944, -0.72, TF, -1.92, { tp: true, rot: -1.4, look: 0.1 }), K(48.45, -0.72, TF, -1.92, { rot: -1.5, look: -0.15, sniff: 1 }),
  // „Das ist die Buddelkiste“: buddelt drin
  K(48.53, -1.08, SOILY, -2.03, { tp: true, rot: 0.3, dig: 1 }), K(50.85, -1.08, SOILY, -2.03, { rot: 0.35, dig: 1 }),
  // Abend: weg während der Außen-Totale
  K(50.921, 0, -50, 0, { tp: true, show: 0 }),
  // wollen raus: an der Tür, Männchen
  K(52.051, -0.66, TF, -1.76, { tp: true, rot: 0.1, rear: 1, sniff: 1 }), K(53.65, -0.66, TF, -1.76, { rot: 0.15, rear: 1, look: 0.2 }),
  // Auslauf entsteht: schaut aus der offenen Tür
  K(53.719, -0.65, TF, -1.79, { tp: true, rot: 0, look: 0.1, sniff: 1 }), K(57.4, -0.65, TF, -1.79, { rot: 0, look: -0.2, sniff: 1 }),
  // Brücke/Röhre/Tunnel: läuft die Rampe runter
  K(57.539, RAMPE.x, rampY(-1.6), -1.6, { tp: true, rot: 0, walk: 1, pitch: 0.27 }), K(59.5, RAMPE.x, rampY(-1.2), -1.2, { rot: 0, walk: 1, pitch: 0.27 }),
  // „Das ist der Auslauf“: über die Brücke
  K(59.826, BRIDGE.x, brY(-0.86), -0.86, { tp: true, rot: 0, walk: 1 }), K(60.5, BRIDGE.x, brY(-0.7), -0.7, { rot: 0, walk: 1, pitch: 0.3 }), K(61.0, BRIDGE.x, brY(-0.55), -0.55, { rot: 0, walk: 1 }), K(61.6, BRIDGE.x, brY(-0.4), -0.4, { rot: 0, walk: 1, pitch: -0.3 }),
  // Kuscheln: oben auf Etage 3, müde
  K(61.66, -0.5, E3Y, -2.05, { tp: true, rot: -0.4, sleep: 0.3, sad: 0.3 }), K(64.2, -0.5, E3Y, -2.05, { rot: -0.45, sleep: 0.2, sad: 0.3 }),
  // Haus-Bau: schauen zu
  K(64.238, -1.16, E3Y, -2.0, { tp: true, rot: 1.3, look: 0.1 }), K(68.0, -1.16, E3Y, -2.0, { rot: 1.4, look: -0.1, sniff: 1 }),
  // schlafen dicht aneinander im Haus
  K(68.081, HOUSE.x - 0.045, E3Y + 0.025, HOUSE.z - 0.01, { tp: true, rot: 0.9, curl: 1, sleep: 1 }), K(70.0, HOUSE.x - 0.045, E3Y + 0.025, HOUSE.z - 0.01, { rot: 0.9, curl: 1, sleep: 1 }),
  // „Das ist das Kuschelhaus“: schaut verschlafen aus dem Eingang
  K(70.066, HOUSE.x, E3Y + 0.015, HOUSE.z + 0.05, { tp: true, rot: 0, sleep: 0.4, sniff: 0.5 }), K(72.2, HOUSE.x, E3Y + 0.015, HOUSE.z + 0.05, { rot: 0.05, sleep: 0.3, look: 0.15 }),
  K(POLL_T, 0, -50, 0, { tp: true, show: 0 }),
  // Abspann: beide Köpfe nebeneinander vor dem Haus
  K(END_T, -0.07, RY, 0.76, { tp: true, rot: 0.2, look: -0.1 }), K(DURATION, -0.07, RY, 0.76, { rot: 0.15, look: 0.12, lookUp: 0.08 }),
];
const A2 = [
  K(0, 0, -50, 0, { show: 0 }), K(8.6, 0, -50, 0, { show: 0 }),
  // Schwester kommt aus der Box
  K(8.696, bx(-0.04)[0], BY, bx(-0.04)[1], { tp: true, rot: BOXROT, sniff: 1 }), K(9.3, bx(-0.02)[0], BY, bx(-0.02)[1], { rot: BOXROT, look: 0.2 }), K(10.4, 0.44, RY, -0.12, { rot: BOXROT + 0.3, walk: 1 }), K(10.85, 0.45, RY, -0.13, { rot: BOXROT + 0.6, sniff: 1 }),
  K(10.925, 0.62, RY, -0.08, { tp: true, rot: -2.3, walk: 1 }), K(12.6, 0.26, RY, -0.43, { rot: -2.35, walk: 1 }),
  K(12.725, -0.12, RY, -0.6, { tp: true, rot: -2.2, sniff: 1 }), K(14.7, -0.12, RY, -0.6, { rot: -2.3, look: 0.2 }),
  K(14.745, 0.82, RY - 0.012, -1.72, { tp: true, rot: PI - 0.3, rear: 1, lookUp: 0.5 }), K(16.35, 0.82, RY - 0.012, -1.72, { rot: PI - 0.25, rear: 1, lookUp: 0.55 }),
  K(16.44, -0.95, RY, -1.08, { tp: true, rot: PI - 0.2, lookUp: 0.3 }), K(18.6, -0.95, RY, -1.08, { rot: PI - 0.25, rear: 0.5, lookUp: 0.35 }),
  K(18.692, 0, -50, 0, { tp: true, show: 0 }), K(23.0, 0, -50, 0, { show: 0 }),
  K(23.069, -0.6, TF, -1.95, { tp: true, rot: -0.6, sniff: 1 }), K(24.95, -0.6, TF, -1.95, { rot: -0.5, look: 0.2 }),
  K(25.019, -1.05, E1Y, -2.0, { tp: true, rot: 0.9, sad: 1 }), K(27.7, -1.05, E1Y, -2.0, { rot: 0.85, sad: 1, look: 0.1 }),
  K(27.748, -1.18, TF, -1.9, { tp: true, rot: 0.9, rear: 0.8, lookUp: 0.5 }), K(30.05, -1.18, TF, -1.9, { rot: 0.95, rear: 0.8, lookUp: 0.45 }),
  // klettert am Seil hoch
  K(30.117, -1.2, TF, -2.05, { tp: true, rot: 0.6, look: 0.2 }), K(31.0, -1.2, TF, -2.05, { rot: 0.6 }),
  K(31.06, ROPE.x, TF + 0.02, ROPE.z - 0.04, { tp: true, rot: 0, climb: 1 }), K(32.35, ROPE.x, TF + 0.3, ROPE.z - 0.04, { rot: 0, climb: 1 }),
  K(32.392, -0.55, E2Y, -2.05, { tp: true, rot: -0.4, look: 0.2 }), K(33.6, -0.55, E2Y, -2.05, { rot: -0.5, look: -0.1 }),
  K(33.681, 0, -50, 0, { tp: true, show: 0 }), K(36.7, 0, -50, 0, { show: 0 }),
  K(36.746, -0.98, TF, -2.05, { tp: true, rot: 1.2, look: -0.1 }), K(39.3, -0.98, TF, -2.05, { rot: 1.1, sniff: 1 }),
  K(39.393, GNAW.x + 0.05, TF, GNAW.z - 0.06, { tp: true, rot: 0.1, rear: 0.4, chew: 1, headX: 0.2 }), K(40.65, GNAW.x + 0.05, TF, GNAW.z - 0.06, { rot: 0.15, rear: 0.4, chew: 1, headX: 0.18 }),
  K(40.705, -0.7, TF, -1.9, { tp: true, rot: -1.0, sniff: 1 }), K(43.9, -0.78, TF, -1.94, { rot: -1.2, sniff: 1, walk: 0.3 }),
  K(43.944, -0.6, TF, -2.08, { tp: true, rot: -1.6, look: 0.1 }), K(48.45, -0.6, TF, -2.08, { rot: -1.55, look: -0.1 }),
  K(48.53, DIG.x1 + 0.08, TF, -1.98, { tp: true, rot: -1.4, rear: 0.6, look: 0.1 }), K(50.85, DIG.x1 + 0.08, TF, -1.98, { rot: -1.35, rear: 0.6, look: -0.1 }),
  K(50.921, 0, -50, 0, { tp: true, show: 0 }),
  K(52.051, -0.5, TF, -1.96, { tp: true, rot: -0.3, rear: 0.7, sniff: 1 }), K(53.65, -0.5, TF, -1.96, { rot: -0.35, rear: 0.7, look: -0.2 }),
  K(53.719, -0.55, TF, -1.9, { tp: true, rot: -0.3, look: -0.1 }), K(57.4, -0.55, TF, -1.9, { rot: -0.25, look: 0.1 }),
  K(57.539, -0.72, TF, -1.82, { tp: true, rot: 0.2, sniff: 1 }), K(59.5, -0.72, TF, -1.82, { rot: 0.25, look: 0.2 }),
  // kommt aus der Röhre
  K(59.826, ...[tubeP(-0.05)[0]], RY + 0.001, tubeP(-0.05)[1], { tp: true, rot: 1.07, walk: 1 }), K(61.0, tubeP(0.3)[0], RY + 0.001, tubeP(0.3)[1], { rot: 1.07, walk: 1 }), K(61.6, tubeP(0.36)[0], RY, tubeP(0.36)[1], { rot: 1.3, sniff: 1 }),
  K(61.66, -0.38, E3Y, -2.1, { tp: true, rot: -0.9, sleep: 0.4 }), K(64.2, -0.38, E3Y, -2.1, { rot: -0.95, sleep: 0.3 }),
  K(64.238, -1.2, E3Y, -2.16, { tp: true, rot: 1.6, look: -0.1 }), K(68.0, -1.2, E3Y, -2.16, { rot: 1.5, look: 0.1 }),
  K(68.081, HOUSE.x + 0.05, E3Y + 0.025, HOUSE.z - 0.03, { tp: true, rot: -2.2, curl: 1, sleep: 1 }), K(70.0, HOUSE.x + 0.05, E3Y + 0.025, HOUSE.z - 0.03, { rot: -2.2, curl: 1, sleep: 1 }),
  K(70.066, HOUSE.x + 0.06, E3Y + 0.025, HOUSE.z - 0.04, { tp: true, rot: -2.2, curl: 1, sleep: 1 }), K(72.2, HOUSE.x + 0.06, E3Y + 0.025, HOUSE.z - 0.04, { rot: -2.2, curl: 1, sleep: 1 }),
  K(POLL_T, 0, -50, 0, { tp: true, show: 0 }),
  K(END_T, 0.08, RY, 0.79, { tp: true, rot: -0.25, look: 0.12 }), K(DURATION, 0.08, RY, 0.79, { rot: -0.12, look: -0.1 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'chew', 'sad', 'sleep', 'curl', 'groom', 'climb', 'lie', 'show', 'headX', 'pitch'];
const DEF = { show: 1, sniff: 0.35 };
function animAt(A, t, seed) {
  let i = A.findIndex(k => k.t > t); if (i < 0) i = A.length;
  const a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t), seed };
  let x, y, z, rot;
  if (i >= A.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); x = a.x; y = a.y; z = a.z; rot = a.rot || 0; }
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk || a.climb) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(a.y, b.y, lu); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); }
  // Rampe/Brücke: Höhe folgt dem Weg
  if (a.t >= 57.5 && a.t < 59.6 && out.show) y = rampY(z);
  if (a.t >= 59.8 && a.t < 61.65 && seed === 0) { y = brY(z); out.pitch = -Math.cos(clamp01((z - (BRIDGE.z - BRIDGE.len / 2)) / BRIDGE.len) * PI) * 0.55; }
  return { ...out, x, y, z, rot };
}
export const ratAt = t => animAt(A1, t, 0);
export const rat2At = t => animAt(A2, t, 2.1);
export function headPos(c) { const up = c.rear || 0, cl = c.climb || 0; return [c.x + Math.sin(c.rot) * (0.1 - up * 0.04 - cl * 0.08), c.y + 0.07 + up * 0.06 + cl * 0.1, c.z + Math.cos(c.rot) * (0.1 - up * 0.04 - cl * 0.08)]; }
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  const a = f[0] === 'b' ? rat2At(t) : ratAt(t);
  if (f.length > 1 && f[1] === 'h') return headPos(a);
  return [a.x, a.y + 0.05 + (a.climb || 0) * 0.06, a.z];
}

// ---------------- Kamera (feste Positionen; was im Gehege passiert, wird IM Gehege gefilmt) ----------------
// [t, ziel, [x,y,z], fov];  IN(x, y) = Innenkamera an der Frontseite des Geheges (absolute Höhe y)
const IN = (x, y) => [x, y, 'IN'];
const GC = [(G.x0 + G.x1) / 2, 0, (G.z0 + G.z1) / 2];
const MAIN = [
  // Einzug
  [0.0, [BOX.x + 0.05, RY + 0.1, BOX.z], [1.2, FY + 0.75, 0.75], 44], [0.55, 'ah', [0.95, RY + 0.16, -0.05], 42],
  [1.3, 'ah', [0.95, RY + 0.12, -0.62], 44],
  // Hook
  [1.997, 'ah', [0.12, RY + 0.12, -0.6], 42], [2.967, 'ah', [0.95, RY + 0.2, -0.4], 44],
  [4.284, 'ah', [0.9, RY + 0.18, 0.12], 42], [5.294, 'ah', [0.35, RY + 0.12, 0.08], 44],
  [6.304, 'ah', [0.2, RY + 0.08, -0.55], 42], [7.117, 'a', [1.05, RY + 0.35, -0.65], 48],
  [8.696, [BOX.x + 0.1, RY + 0.08, BOX.z - 0.05], [0.85, RY + 0.2, 0.32], 46], [9.65, 'bh', [0.95, RY + 0.13, -0.08], 44],
  [10.925, 'a', [0.95, RY + 0.32, 0.3], 50], [11.633, 'bh', [-0.15, RY + 0.12, -0.25], 46],
  // viel Platz: Totale aus der Ecke
  [12.725, [-0.2, FY + 0.5, -0.6], [2.25, FY + 2.15, 1.95], 62], [13.885, 'a', [0.6, FY + 0.6, 0.4], 46],
  // klettern: von der Seite
  [14.745, 'a', [1.5, FY + 0.32, -1.45], 46], [15.406, 'bh', [0.45, FY + 0.22, -1.35], 48],
  // hohes Gehege: hinter den Ratten auf die leere Rückwand, dann ihre Gesichter
  [16.44, [-0.85, FY + 0.3, -1.45], [0.15, RY + 0.3, -0.75], 58], [17.405, 'ah', [-0.62, RY + 0.16, -1.62], 46],
  // Bau
  [18.692, [-0.8, FY + 0.3, -1.97], [0.15, FY + 0.9, -0.85], 52], [19.075, [-0.8, FY + 0.3, -1.97], [-1.85, FY + 0.75, -0.95], 52],
  [19.853, [-0.8, FY + 0.85, -1.97], [0.35, FY + 1.3, -0.6], 54], [20.65, [-0.8, FY + 0.95, -1.97], [-1.9, FY + 1.6, -0.7], 54],
  [21.467, [-0.8, E1.y, -2.0], IN(-0.6, E1.y + 0.1), 66], [22.14, [-0.8, E3.y - 0.05, -2.0], IN(-1.2, E2.y + 0.1), 66],
  // Das ist das Gehege
  [23.069, [-0.8, FY + 0.95, -1.97], [0.55, FY + 1.35, -0.4], 52], [23.824, 'ah', IN(-1.2, E1Y + 0.12), 50],
  // langweilig
  [25.019, 'ah', IN(-1.15, E2Y + 0.12), 48], [26.204, 'bh', IN(-0.62, E1Y + 0.1), 46],
  // Hängematten
  [27.748, [-1.03, E1.y - 0.12, -1.98], IN(-0.62, E1.y - 0.06), 58], [28.561, [-1.03, E1.y - 0.12, -1.98], IN(-0.68, E1.y - 0.24), 64],
  [29.292, [-0.57, E2.y - 0.12, -1.98], IN(-1.15, E2.y - 0.08), 58],
  [30.117, [ROPE.x, TB + 0.85, ROPE.z], IN(-1.2, TB + 0.35), 64],
  [31.06, 'b', IN(-0.75, TF + 0.25), 56],
  [32.392, 'a', IN(-0.58, E1.y - 0.06), 56], [32.822, 'ah', IN(-1.2, E1.y - 0.1), 46],
  // Zähne
  [33.681, 'ah', IN(-1.1, TF + 0.11), 40], [34.853, 'ah', IN(-1.25, TF + 0.07), 44], [35.631, 'ah', IN(-0.98, TF + 0.09), 42],
  // Nage-Ecke
  [36.746, 'ah', IN(-0.58, TF + 0.12), 50], [37.559, [GNAW.x, TF + 0.08, GNAW.z], IN(-0.62, TF + 0.12), 54], [38.046, [GNAW.x + 0.03, TF + 0.05, GNAW.z + 0.08], IN(-0.7, TF + 0.14), 52],
  [39.393, [GNAW.x - 0.06, TF + 0.08, GNAW.z], IN(-0.62, TF + 0.16), 60], [40.0, 'bh', IN(-0.55, TF + 0.1), 48],
  // graben
  [40.705, 'a', IN(-0.85, TF + 0.16), 58], [41.97, 'ah', IN(-1.22, TF + 0.07), 46], [42.98, 'b', IN(-0.6, TF + 0.14), 52],
  // Buddelkiste
  [43.944, [(DIG.x0 + DIG.x1) / 2, TF + 0.05, (DIG.z0 + DIG.z1) / 2], IN(-0.75, TF + 0.25), 56], [44.652, [(DIG.x0 + DIG.x1) / 2, TF + 0.04, (DIG.z0 + DIG.z1) / 2], IN(-1.2, TF + 0.2), 54],
  [45.801, [(DIG.x0 + DIG.x1) / 2, TF + 0.06, (DIG.z0 + DIG.z1) / 2], IN(-0.85, TF + 0.3), 52],
  [46.904, [(DIG.x0 + DIG.x1) / 2, TF + 0.07, (DIG.z0 + DIG.z1) / 2], IN(-1.12, TF + 0.22), 50], [47.694, [(DIG.x0 + DIG.x1) / 2, TF + 0.07, (DIG.z0 + DIG.z1) / 2], IN(-0.8, TF + 0.2), 50],
  [48.53, [(DIG.x0 + DIG.x1) / 2, TF + 0.1, (DIG.z0 + DIG.z1) / 2], IN(-0.72, TF + 0.3), 58], [49.099, 'ah', IN(-1.0, SOILY + 0.1), 46],
  // Abend: Außen-Totale über den Marktplatz
  [OUTSIDE[0], [3.0, 4.6, -0.5], [24, 10, 12], 60],
  // wollen raus
  [52.051, 'ah', IN(-0.95, TF + 0.2), 50],
  // Auslauf: Tür geht auf, Rampe, Brücke, Röhre, Tunnel
  [53.719, [(DOOR.x0 + DOOR.x1) / 2, DOOR.y0 + 0.08, G.z1], [-0.3, FY + 0.55, -0.85], 50], [54.845, [0.0, RY + 0.05, -0.4], [0.95, FY + 1.05, 0.65], 56],
  [56.018, [RAMPE.x, (DOOR.y0 + RY) / 2, -1.42], [-0.15, FY + 0.45, -1.0], 52], [56.842, [RAMPE.x, (DOOR.y0 + RY) / 2, -1.42], [-1.25, FY + 0.5, -0.95], 52],
  [57.539, [0.08, RY + 0.05, -0.15], [1.1, FY + 1.3, 0.85], 58], [58.398, [0.15, RY + 0.05, -0.05], [-0.95, FY + 1.0, 0.75], 58], [58.886, [TUNNEL.x + 0.1, RY + 0.05, TUNNEL.z - 0.2], [0.55, FY + 0.6, 1.25], 54],
  [59.826, 'a', [0.6, FY + 0.38, -0.85], 46], [60.43, 'bh', [1.05, RY + 0.16, 0.45], 44], [60.9, [-0.05, RY + 0.15, -0.55], [1.15, FY + 1.1, 0.85], 54],
  // Kuschelhaus
  [61.66, 'ah', IN(-0.85, E3Y + 0.1), 54], [62.75, 'bh', IN(-0.62, E3Y + 0.08), 52],
  [64.238, [HOUSE.x, E3Y + 0.06, HOUSE.z], IN(-0.5, E3Y + 0.17), 60], [65.201, [HOUSE.x, E3Y + 0.07, HOUSE.z], IN(-1.1, E3Y + 0.19), 62],
  [66.293, [HOUSE.x, E3Y + 0.16, HOUSE.z], IN(-0.52, E3Y + 0.21), 58],
  [68.081, [HOUSE.x, E3Y + 0.05, HOUSE.z], IN(HOUSE.x, E3Y + 0.07), 44], [69.022, [HOUSE.x, E3Y + 0.05, HOUSE.z - 0.02], IN(HOUSE.x - 0.07, E3Y + 0.06), 40],
  [70.066, [HOUSE.x, E3Y + 0.08, HOUSE.z], IN(-0.5, E3Y + 0.15), 58], [70.67, 'ah', IN(-0.6, E3Y + 0.1), 46],
  [POLL_T, [0, -100 + 0.16, 0], [0, -100 + 0.36, 1.95], 33],
  // Abspann: beide vor dem Tunnel auf dem Teppich
  [END_T, [0.0, RY + 0.08, 0.78], [0.02, RY + 0.13, 1.4], 42], [79.0, "bh", [0.38, RY + 0.1, 1.22], 40],
];
export const SHOTS = [];
export const HARD = [...new Set([...A1.filter(k => k.tp).map(k => k.t), ...A2.filter(k => k.tp).map(k => k.t), OUTSIDE[0], OUTSIDE[1], POLL_T, END_T])].filter(h => h > 0).sort((a, b) => a - b);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
MAIN.sort((a, b) => a[0] - b[0]);
const PLAN = planShots(MAIN, HARD, DURATION, toNew, toOldT);
PLAN[0].t0 = 0;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
const IX = [GI.x0 + 0.02, GI.x1 - 0.02], IZ = [GI.z0 + 0.04, GI.z1 - 0.012];
export const inGeh = p => p[0] > GI.x0 && p[0] < GI.x1 && p[2] > GI.z0 && p[2] < GI.z1 + 0.003 && p[1] > TB && p[1] < TOP;
for (const p of PLAN) {
  const [, focus, pos0, fov] = MAIN[p.mi];
  const isIn = pos0[2] === 'IN';
  const f0 = focusPos(focus, p.t0 + 0.001);
  let fx;
  if (isIn) { const xo = p.k % 2 ? (pos0[0] > f0[0] ? -0.06 : 0.06) : 0; fx = [Math.max(IX[0], Math.min(IX[1], pos0[0] + xo)), pos0[1] + (p.k % 2 ? 0.025 : 0), GI.z1 - 0.018]; }
  else { const off = p.k % 2 ? 0.1 : 0; fx = pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  SHOTS.push({ t0: p.t0, t1: p.t1, focus, fixed: fx, fov, isIn, k: p.k });
}
export function camAt(t) {
  let s = t < SHOTS[0].t1 ? SHOTS[0] : SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1));
  const ft = focusPos(s.focus, t);
  const base = s.fixed;
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], L = Math.hypot(...d0) || 1, sc = Math.min(1, dist / 3) * 0.12 * (s.isIn ? 0.25 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u - side * d0[1] / L * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u + side * d0[0] / L * sc * u];
  if (s.isIn) pos = [Math.max(IX[0], Math.min(IX[1], pos[0])), Math.min(TOP - 0.03, Math.max(TF + 0.03, pos[1])), Math.max(IZ[0], Math.min(IZ[1], pos[2]))];
  return { pos, target: ft, fov: s.fov, dist, inT: s.isIn };
}

// ---------------- Untertitel ----------------
export function wordAt(t, words) {
  for (let i = 0; i < words.length; i++) {
    const [w, a, b] = words[i]; const next = words[i + 1];
    const end = next ? Math.min(next[1], Math.max(b, a + 0.2) + 0.08) : b + 0.3;
    if (t >= a - 0.02 && t < end) return [w.replace(/[.,:?!…]/g, ''), a - 0.02];
  }
  return ['', 0];
}

export function stateAt(t, s, words) {
  s.time = t; s.tf = toNew(t);
  // Einzug
  s.boxDoor = R(t, 0.1, 0.5); s.box = t < 16.44 ? 1 : 0;
  // Gehege: Gestell, Wanne, Streu, Gitter, Etagen, Rampen, Dach
  s.frame = R(t, 18.75, 19.1); s.tub = R(t, 19.08, 19.5); s.litter = R(t, 19.45, 19.75);
  s.grid = [0, 1, 2, 3].map(k => R(t, 20.25 + k * 0.17, 20.6 + k * 0.17));
  s.etas = [R(t, 21.47, 21.75), R(t, 21.72, 22.0), R(t, 22.14, 22.45)]; s.ramps = [R(t, 21.7, 21.95), R(t, 21.95, 22.2), R(t, 22.4, 22.65)];
  s.roof = R(t, 22.5, 22.85);
  s.door = t >= 53.9 ? R(t, 54.0, 54.6) : 0;
  // Hängematten + Seil
  s.ham = [[R(t, 28.2, 28.45), R(t, 28.5, 29.0)], [R(t, 29.25, 29.45), R(t, 29.45, 29.9)]];
  s.rope = R(t, 30.3, 31.0);
  // Nage-Ecke
  s.branches = [R(t, 37.56, 37.8), R(t, 37.75, 38.0)]; s.blocks = [R(t, 38.05, 38.25), R(t, 38.2, 38.4), R(t, 38.4, 38.65)];
  // Buddelkiste
  s.digWalls = [0, 1, 2, 3].map(k => R(t, 44.65 + k * 0.1, 44.95 + k * 0.1)); s.soil = R(t, 46.09, 46.55);
  s.food = [0, 1, 2, 3, 4, 5, 6].map(k => R(t, 47.3 + k * 0.07, 47.5 + k * 0.07)); s.foodSink = R(t, 47.85, 48.3);
  s.dirt = t >= 48.53 && t < 50.9 ? 1 : 0;
  // Auslauf
  s.rampe = R(t, 56.49, 57.0); s.bridge = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => R(t, 57.83 + k * 0.045, 58.0 + k * 0.045)); s.tube = R(t, 58.4, 58.75); s.tunnel = R(t, 59.06, 59.4);
  // Kuschelhaus
  s.hFloor = R(t, 64.59, 64.85); s.hWalls = [0, 1, 2, 3].map(k => R(t, 65.56 + k * 0.1, 65.85 + k * 0.1)); s.hRoof = R(t, 67.07, 67.45);
  // Ratten + Kamera
  s.a = ratAt(t); s.b = rat2At(t);
  s.cam = camAt(t);
  if (t >= POLL_T && t < END_T) s.cam = { pos: [0, -100 + 0.36, 1.95], target: [0, -100 + 0.16, 0], fov: 33, dist: 1.97 };
  s.outside = t >= OUTSIDE[0] && t < OUTSIDE[1] ? 1 : 0;
  s.eve = t >= EVE_T ? 1 : 0;
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', F = [540, 640];
  lab(4.284, 6.2, { text: 'Gruppentiere', screen: F, color: GRN, scale: 1.1 });
  lab(6.304, 8.6, { text: 'einsam', sub: '& krank', screen: F, color: RED, scale: 1.25 });
  lab(9.0, 10.85, { text: 'Schwester', sub: 'zieht mit ein', screen: F, color: GRN, scale: 1.15 });
  lab(10.925, 12.6, { text: 'zu zweit', sub: 'mutiger', screen: F, color: ORA, scale: 1.2 });
  lab(13.15, 14.65, { text: 'viel Platz', screen: F, color: BLUE, scale: 1.25 });
  lab(14.745, 16.35, { text: 'klettern', sub: 'gern nach oben', screen: F, color: GRN, scale: 1.15 });
  lab(17.3, 18.6, { text: 'hohes Gehege', sub: '1 m × 60 cm × 1,6 m', screen: F, color: GRN, scale: 1.05 });
  lab(18.75, 19.8, { text: 'Bodenwanne', screen: F, color: BLUE, scale: 1.15 });
  lab(20.1, 21.1, { text: 'Gitter', screen: F, scale: 1.3 });
  lab(21.3, 22.95, { text: '3 Etagen', screen: F, color: ORA, scale: 1.3 });
  lab(25.15, 27.6, { text: 'glatte Bretter', sub: 'langweilig', screen: F, color: RED, scale: 1.05 });
  lab(28.3, 30.0, { text: 'Hängematten', screen: F, color: ORA, scale: 1.1 });
  lab(30.3, 32.25, { text: 'Kletterseil', screen: F, color: GRN, scale: 1.15 });
  lab(34.0, 36.65, { text: 'Zähne wachsen', sub: 'ein Leben lang', screen: F, color: RED, scale: 1.05 });
  lab(37.4, 38.0, { text: 'Äste', screen: F, scale: 1.3 });
  lab(38.0, 39.3, { text: 'Holzklötze', sub: 'zum Nagen', screen: F, color: ORA, scale: 1.15 });
  lab(41.1, 42.5, { text: 'graben gern', screen: F, color: ORA, scale: 1.15 });
  lab(42.55, 43.85, { text: 'Futter suchen', screen: F, color: GRN, scale: 1.1 });
  lab(46.0, 46.85, { text: 'Erde', screen: F, scale: 1.3 });
  lab(47.0, 48.45, { text: 'Futter', sub: 'versteckt', screen: F, color: GRN, scale: 1.2 });
  lab(52.051, 53.65, { text: 'wollen raus', screen: F, color: BLUE, scale: 1.15 });
  lab(54.4, 55.95, { text: 'Auslauf', sub: 'auf dem Teppich', screen: F, color: GRN, scale: 1.15 });
  lab(56.3, 57.45, { text: 'Rampe', screen: F, scale: 1.3 });
  lab(57.75, 58.35, { text: 'Brücke', screen: F, color: ORA, scale: 1.3 });
  lab(58.38, 58.95, { text: 'Röhre', screen: F, color: GRN, scale: 1.3 });
  lab(58.98, 59.75, { text: 'Tunnel', screen: F, color: ORA, scale: 1.3 });
  lab(64.5, 65.15, { text: 'Boden', screen: F, scale: 1.3 });
  lab(65.4, 66.25, { text: 'Wände', screen: F, scale: 1.3 });
  lab(66.6, 68.0, { text: 'weiches Dach', screen: F, color: ORA, scale: 1.15 });
  lab(68.3, 69.95, { text: 'schlafen', sub: 'dicht aneinander', screen: F, color: BLUE, scale: 1.15 });
  [[23.069, 24.95, 'Gehege'], [32.392, 33.6, 'Hängematten'], [39.393, 40.65, 'Nage-Ecke'], [48.53, 50.85, 'Buddelkiste'], [59.826, 61.6, 'Auslauf'], [70.066, 72.2, 'Kuschelhaus']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 430], scale: n.length > 10 ? 1.05 : 1.2 }));
  s.labels = Lb.filter(l => l.text);
  // Titel (Nils 10.12.): erst beim Hook-Satz
  s.title = UD(t, 1.997, 2.17, 3.95, 4.2); s.titleK = U(t, 1.997, 2.33);
  // Abfrage: links Bartagame, rechts Rennmaus
  s.poll = t >= POLL_T && t < END_T ? 1 : 0;
  s.pollA = UD(t, 74.66, 74.81, 75.2, 75.35); s.pollB = UD(t, 75.52, 75.67, 76.0, 76.15); s.pollC = R(t, 76.4, 76.7);
  s.pollT = toNew(t) - toNew(POLL_T);
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.3) : 0;
  const [w, wt] = words && !s.endCard && !s.poll ? wordAt(t, words) : ['', 0];
  s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
