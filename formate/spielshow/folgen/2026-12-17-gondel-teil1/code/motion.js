// Bewegungs-System: realistische Fortbewegung + Ego-Kamera. Alles vorberechnet (zustandslos abrufbar).
import { THREE } from './world.js';

export const smooth = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
export const DT = 1 / 240;
// Schrittlänge pro vollem Zyklus (2 Schritte) abhängig vom Tempo – echte Werte: Gehen 1,4 m/s ≈ 1,5 m, Sprint 6 m/s ≈ 3,3 m
export const strideLen = v => 1.1 + 0.37 * v;

// Weg (Weltpunkte) -> Kurve mit Bogenlänge
export function makePath(pts) { const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); c.arcLengthDivisions = 600; const L = c.getLength(); return { c, L, at: s => c.getPointAt(Math.min(1, Math.max(0, s / L))), tan: s => c.getTangentAt(Math.min(1, Math.max(0, s / L))) }; }

// Lauf simulieren: Start bei tStart, beschleunigen (acc), Höchsttempo vmax, Bremsen (dec) auf Zieltempo an Wegmarken, Stopp am Ende.
// marks: [{s, v}] – an Stelle s höchstens Tempo v (z. B. Türschwelle 1,3 m/s)
export function simulate(path, o) {
  const { tStart, tEnd, acc = 3.2, vmax = 5.5, dec = 4.2, marks = [], s0 = 0 } = o;
  const n = Math.ceil((tEnd - tStart) / DT) + 2;
  const S = new Float32Array(n), Vv = new Float32Array(n), A = new Float32Array(n), PH = new Float32Array(n);
  let s = s0, v = o.v0 || 0, ph = o.ph0 || 0;
  const allMarks = [...marks, { s: path.L, v: 0 }];
  for (let i = 0; i < n; i++) {
    // Zieltempo: nie schneller, als man bis zur nächsten Marke abbremsen kann
    let vt = vmax;
    for (const m of allMarks) if (m.s >= s) vt = Math.min(vt, Math.sqrt(m.v * m.v + 2 * dec * Math.max(0, m.s - s)));
    // weiches Anlaufen: Beschleunigung baut sich auf (Ruck-Begrenzung), am Anfang langsam
    const tt = i * DT; const ramp = o.v0 ? 1 : smooth(tt / (o.rampT ?? 0.15));
    let a = vt > v ? Math.min(acc * (0.5 + 0.5 * ramp) * (1 - 0.45 * v / vmax), (vt - v) / DT) : Math.max(-dec * 1.3, (vt - v) / DT);
    v = Math.max(0, v + a * DT);
    s = Math.min(path.L, s + v * DT);
    if (v < 0.02 && path.L - s < 0.03) { v = 0; a = 0; }
    ph += 2 * Math.PI * v / strideLen(v) * DT;
    S[i] = s; Vv[i] = v; A[i] = a; PH[i] = ph;
  }
  const get = (t) => { const i = Math.max(0, Math.min(n - 1, Math.round((t - tStart) / DT))); if (t < tStart) return { s: s0, v: 0, a: 0, ph: o.ph0 || 0, moving: false }; return { s: S[i], v: Vv[i], a: A[i], ph: PH[i], moving: Vv[i] > 0.05 }; };
  // Blickrichtung (Gier) mit begrenzter Drehgeschwindigkeit
  const Y = new Float32Array(n); let yaw = null;
  for (let i = 0; i < n; i++) { const tg = path.tan(Math.min(path.L - 0.05, S[i] + 0.4)); const want = Math.atan2(tg.x, tg.z); if (yaw === null) yaw = o.yaw0 ?? want; let d = want - yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const maxR = (o.turnRate || 5) * DT; if (Vv[i] > 0.15) yaw += Math.max(-maxR, Math.min(maxR, d * DT * 7)); Y[i] = yaw; }
  get.yaw = t => { const i = Math.max(0, Math.min(n - 1, Math.round((t - tStart) / DT))); return t < tStart ? (o.yaw0 ?? Y[0]) : Y[i]; };
  get.path = path; get.stopTime = (() => { for (let i = 0; i < n; i++) if (S[i] >= path.L - 0.02 && Vv[i] < 0.05) return tStart + i * DT; return tEnd; })();
  return get;
}

// Körperhaltung aus Tempo/Phase. v in m/s, a in m/s², ph = Schrittphase (rad), idle = Zeit für Atmen/Gewicht
export function poseLoco(P, st) {
  const v = st.v || 0, ph = st.ph || 0, a = st.a || 0, tI = st.t || 0, seed = st.seed || 0;
  const r = smooth((v - 1.6) / 3.2);           // 0 = Gehen, 1 = Rennen
  const w = smooth(v / 0.8);                  // 0 = Stehen, 1 = in Bewegung
  const Ah = (0.32 + 0.5 * r) * w;            // Hüftschwung
  const Kmax = (0.55 + 1.05 * r) * w;         // Knie in der Schwungphase
  const Aa = (0.28 + 0.62 * r) * w;           // Armschwung
  for (const s of [-1, 1]) {
    const psi = ph + (s > 0 ? 0 : Math.PI);
    const L = P.leg[s], Ar = P.arm[s];
    L.hip.rotation.set(-Ah * Math.sin(psi) - 0.12 * r * w, 0, s * 0.02);
    const swing = Math.max(0, Math.cos(psi));
    L.kn.rotation.x = 0.06 + Kmax * Math.pow(swing, 1.3) + 0.12 * w * Math.max(0, -Math.cos(psi)) * r;
    L.ft.rotation.x = -0.25 * w * Math.sin(psi) * (1 - r * 0.4) - 0.1 * r * swing;
    Ar.sh.rotation.set(Aa * Math.sin(psi) + 0.05 * r, 0, s * (0.07 + 0.05 * r));
    Ar.el.rotation.x = -(0.18 + 1.25 * r * w) - 0.25 * w * Math.max(0, -Math.sin(psi));
  }
  // Becken: Auf/Ab zweimal pro Zyklus, beim Rennen Flugphase
  const bobWalk = -0.022 * Math.cos(2 * ph), bobRun = 0.045 * Math.abs(Math.sin(ph)) - 0.03;
  const breathe = Math.sin(tI * 1.7 + seed) * 0.004;
  const shift = (1 - w) * Math.sin(tI * 0.45 + seed * 3) * 0.018;   // Gewichtsverlagerung im Stehen
  P.pelvis.position.set(shift, 0.95 + w * ((1 - r) * bobWalk + r * bobRun) - 0.03 * r + breathe, 0);
  P.pelvis.rotation.set(0, -0.1 * w * Math.sin(ph) * (0.5 + r * 0.5), 0.04 * w * Math.sin(ph) * (1 - r) + (1 - w) * shift * 1.2);
  // Oberkörper: Vorlage beim Rennen + beim Beschleunigen, zurück beim Bremsen; gegen das Becken verdreht
  const lean = 0.03 + 0.22 * r * w + THREE.MathUtils.clamp(a * 0.035, -0.18, 0.15) * w;
  P.spine.rotation.set(lean + breathe * 2 + (st.lean || 0), 0.16 * w * Math.sin(ph) * (0.4 + r * 0.6) + (st.twist || 0), -P.pelvis.rotation.z * 0.8);
  // Kopf stabilisiert den Blick
  P.head.rotation.set(-lean * 0.75 + (st.nod || 0), (st.look || 0) - P.spine.rotation.y * 0.8, 0);
  if (!w) for (const s of [-1, 1]) { P.arm[s].sh.rotation.x += Math.sin(tI * 0.9 + seed + s) * 0.03; P.arm[s].el.rotation.x -= 0.05; }
  if (P.mouth) { const m = st.mouth ?? 0; P.mouth.scale.y = 0.006 + m * 0.022; P.mouth.position.y = -0.048 - m * 0.008; P.lip.visible = m < 0.3; }
  if (P.brows && st.brow != null) for (const [i, b] of P.brows.entries()) { const s = i ? 1 : -1; b.rotation.z = s * (-0.12 + st.brow * 0.35); b.position.y = 0.078 + st.brow * 0.004; }
  if (P.eyes) for (const E of P.eyes) { E.iris.position.x = (st.eyeX ?? 0) * 0.007; E.iris.position.y = -0.002 + (st.eyeY ?? 0) * 0.006; }
}

// Ego-Kamera-Offsets aus Tempo/Phase: Kopfbewegung eines echten Läufers
export function egoBob(v, ph, a, t) {
  const r = smooth((v - 1.6) / 3.2), w = smooth(v / 0.8);
  const step = Math.cos(2 * ph);                       // ein Ausschlag pro Schritt
  const up = w * (-(0.014 + 0.022 * r) * step);        // auf/ab
  const side = w * (0.012 + 0.018 * r) * Math.sin(ph); // links/rechts pro Zyklus
  const roll = w * (0.008 + 0.018 * r) * Math.sin(ph); // leichtes Kippen
  const pitch = w * (0.02 + 0.05 * r) + THREE.MathUtils.clamp(a * 0.012, -0.05, 0.04) + w * 0.01 * step; // nach vorne beim Rennen, Nicken beim Bremsen
  const shake = r * 0.006 * (Math.sin(t * 37) * 0.6 + Math.sin(t * 53 + 1) * 0.4); // feines Zittern nur im Sprint
  const idle = (1 - w) * 0.006 * Math.sin(t * 1.6);   // Atmen im Stehen
  return { up: up + idle, side, roll: roll + shake * 0.5, pitch: pitch + shake, fovAdd: 5 * r * w };
}
