// Level 33 – Liminal Retail, TAG 4: die Rolltreppe. Zeit t = absolute Videozeit (Hook ab Frame 0 in der Gefahr, kein Fahrstuhl).
// Gefahr: Hindernis/Wahl des Weges. Regel: „Lauf nie gegen die Fahrtrichtung.“ Puppen = Fahrgäste auf den Stufen.
// Standbild-Stil (Nils 08.12.): Posen frieren pro Einstellung ein (tf), aber wer auf einer Stufe steht, fährt mit den Stufen in Echtzeit mit.
import * as THREE from 'three';
import { camShot, checkShots, shotLights, ease, lerp } from './stage.js';
import { EX, SD, TAN, ZTOP, FH, setSteps, treadY, snapZ, stepY, bridgeZ, animHall } from './rolltreppe.js';
const PI = Math.PI;
const TL = await (await fetch('./plan/timeline.json')).json();
export const DUR = +(TL.dur + 0.2).toFixed(3);
const s = i => TL.sentences[i].t0;
const W = (i, k) => TL.sentences[i].words[k][1];
const HYS = +(new URLSearchParams(location.search).get("hys") ?? 1);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function build(ctx) {
  const { scene, camera, L, crew, dolls, lamp, pose, poseMannequin, M, key, rim, hemi, exitL } = ctx; const U = L.fc.userData; const A = [0, 0, 0];
  // ---------- Story-Zeiten ----------
  const RUCK = W(14, 2) - 0.05, REV = W(16, 1), E2REV = W(20, 4), RUN = s(22) + 0.15, FAST = s(25), STUM = W(27, 1) + 0.1, PULL = W(27, 4), GONE = s(29), JUMP0 = W(31, 1) - 0.15, JUMP1 = JUMP0 + 0.75, TOP = s(35), OFF = s(36);
  // ---------- Stufen-Geschwindigkeiten (m/s in z) und Wege ----------
  const V0 = 0.5 * Math.cos(PI / 6);
  const v1 = t => t < RUCK ? V0 : t < RUCK + 0.15 ? V0 * (1 - (t - RUCK) / 0.15) : t < REV ? 0 : t < REV + 0.6 ? -0.6 * (t - REV) / 0.6 : t < FAST ? -0.6 : t < STUM ? -0.6 - 1.4 * (t - FAST) / (STUM - FAST) : t < GONE ? -2.0 : t < GONE + 1.5 ? -2.0 + 1.2 * (t - GONE) / 1.5 : t < JUMP1 + 0.5 ? -0.8 : t < JUMP1 + 1.0 ? -0.8 * (1 - (t - JUMP1 - 0.5) / 0.5) : 0;
  const v2 = t => t < RUCK ? -V0 : t < RUCK + 0.15 ? -V0 * (1 - (t - RUCK) / 0.15) : t < E2REV ? 0 : t < E2REV + 0.6 ? V0 * (t - E2REV) / 0.6 : V0;
  const DT = 1 / 240, NS = Math.ceil((DUR + 1) / DT); const S1 = new Float32Array(NS + 1), S2 = new Float32Array(NS + 1);
  for (let i = 1; i <= NS; i++) { const t = (i - 0.5) * DT; S1[i] = S1[i - 1] + v1(t) * DT; S2[i] = S2[i - 1] + v2(t) * DT; }
  const s1 = t => S1[clamp(Math.round(t / DT), 0, NS)], s2 = t => S2[clamp(Math.round(t / DT), 0, NS)];
  // Basis-Positionen (z der Stufenmitte bei t=0)
  const zD0 = 15 + SD / 2, zO0 = zD0 + 2 * SD, zP0 = zD0 - 2 * SD, zP1 = zD0 - 4 * SD;
  const zE2 = [30.6 + SD / 2, 31.8 + SD / 2, 33.4 + SD / 2];
  // Orange: Versatz relativ zu den Stufen
  const STOPZ = -3 * SD; // er landet zwischen den Puppen
  const orRel = t => { if (t < RUN) return 2 * SD; const up = 1.2 * (Math.min(t, STUM) - RUN); if (t < STUM) return 2 * SD + up; const r = 2 * SD + up - 5.0 * (t - STUM); return Math.max(STOPZ, r); };
  // ---------- Posen (Keys) ----------
  const PKf = keys => t => { let a = keys[0], b = null; for (const k of keys) { if (k[0] <= t) a = k; else { b = k; break; } } if (!b) return a[1]; const u = ease((t - a[0]) / (b[0] - a[0])); const o = {}; const ks = new Set([...Object.keys(a[1]), ...Object.keys(b[1])]); for (const q of ks) o[q] = lerp(a[1][q] ?? 0, b[1][q] ?? 0, u); return o; };
  const duP = PKf([[0, { flinch: 0.7, brace: 0.4, lookYaw: 1.9, twist: 0.5 }], [1.6, { flinch: 0.5, brace: 0.4, lookYaw: 2.0, twist: 0.55 }], [s(3) + 0.5, { brace: 0.5, lookYaw: 2.1, twist: 0.6, flinch: 0.3 }], [s(4), { brace: 0.3, lookPitch: -0.35, lookYaw: 0.1 }], [s(6), { brace: 0.2, lookPitch: -0.2 }],
    [s(7), { brace: 0.2, lookYaw: -0.3 }], [s(12), { brace: 0.3, lookYaw: -1.0 }], [s(13), { brace: 0.45, lookYaw: -1.3, twist: -0.2 }], [RUCK, { brace: 0.45, lookYaw: -1.1 }], [RUCK + 0.2, { brace: 0.7, flinch: 0.8, lean: 0.12 }], [s(15), { brace: 0.6, flinch: 0.3 }],
    [REV, { brace: 0.6, lookPitch: 0.45 }], [s(17), { brace: 0.7, lookPitch: 0.3, lookYaw: 1.6, twist: 0.5 }], [s(20), { brace: 0.5, lookYaw: -1.0, twist: -0.3 }], [s(21), { brace: 0.5, lookYaw: 0.6 }], [W(21, 8), { brace: 0.5, lookYaw: -0.9, twist: -0.3 }],
    [RUN, { brace: 0.5, lookYaw: 0.4, flinch: 0.4 }], [STUM, { brace: 0.6, flinch: 0.6, lookPitch: -0.2 }], [PULL, { brace: 0.7, flinch: 0.9, lookYaw: 1.9, twist: 0.5 }], [GONE, { brace: 0.6, lookYaw: 2.0, twist: 0.5, lookPitch: 0.4 }],
    [JUMP0 - 0.1, { crouch: 0.6, brace: 0.4, lookYaw: -0.8 }], [JUMP0 + 0.25, { armsUp: 0.6, brace: 0.3, crouch: 0.3, lookYaw: -0.6, lean: 0.15 }], [JUMP1, { crouch: 0.5, brace: 0.6 }], [s(32), { brace: 0.4, lookYaw: 1.8, twist: 0.5 }],
    [s(33), { brace: 0.5, lookPitch: -0.15 }], [W(34, 2), { brace: 0.8, flinch: 0.6, lookPitch: -0.15 }], [TOP, { brace: 0.4 }], [OFF, { brace: 0.2, lookYaw: 2.2, twist: 0.6, lookPitch: 0.35 }], [DUR + 1, { brace: 0.2, lookYaw: 2.2, twist: 0.6, lookPitch: 0.35 }]]);
  const orP = PKf([[0, { reachR: 0.6, lookYaw: 1.4, twist: 0.4 }], [s(7), { reachR: 0.5, lookYaw: 0.2, lookPitch: -0.45 }], [s(8), { reachR: 0.5, reachL: 1.4, lookPitch: -0.55 }], [s(11), { reachR: 0.5, lookPitch: -0.2, lookYaw: -0.5 }], [s(13), { reachR: 0.5, brace: 0.4, lookYaw: -1.2 }],
    [RUCK + 0.2, { reachR: 0.5, brace: 0.7, flinch: 0.9 }], [REV, { reachR: 0.5, brace: 0.6, lookPitch: 0.4, lookYaw: 1.5 }], [s(20), { reachR: 0.5, brace: 0.6, lookYaw: 0.0, lookPitch: -0.3 }], [RUN - 0.01, { reachR: 0.5, brace: 0.6 }],
    [STUM, { reachR: 0.5, flinch: 0.5, lean: 0.2 }], [STUM + 0.3, { flinch: 1, brace: 0.4, armsUp: 0.9, lean: 0.4 }], [DUR + 1, { flinch: 1, brace: 0.4, armsUp: 0.9 }]]);
  const RUNPH = 0.6;
  // ---------- Puppen ----------
  const P_BOTTOM = [[-0.5, -2.2, PI * 0], [0.6, -2.9, 0.15], [-1.4, -3.4, -0.25], [1.5, -2.4, 0.3]]; // unten an der Landung, Blick die Treppe hoch (+z)
  function dollState(i, t, T0) {
    // liefert {x,z,y,ry,o(pose),vis}
    const o = { headYaw: 0, headPitch: 0.05, armL: 0.1, armR: 0.1, lean: 0 };
    if (i <= 1) { // P0/P1 auf E1 hinter dir
      const z = (i ? zP1 : zP0) + s1(T0); const x = EX[0] + (i ? 0.18 : -0.12);
      if (i === 0) { o.armR = t < s(4) ? 1.35 : 0.7; o.elbowR = 0.15; o.lean = 0.12; o.headPitch = -0.15; }
      else { o.armL = 0.6; o.headPitch = -0.1; o.headYaw = -0.25; }
      if (t >= REV) { o.armL = 1.1; o.armR = 1.1; o.armOut = 0.35; o.headPitch = -0.25; }
      if (t >= PULL) { o.lean = 0.5; o.headPitch = 0.45; o.armL = 0.9; o.armR = 0.9; }
      if (t >= GONE) { o.lean = 0.35; o.headPitch = 0.55; o.armL = 0.5; o.armR = 0.5; }
      return { x, z, y: treadY(z, s1(T0)), ry: 0, o, vis: true };
    }
    if (i <= 4) { // P2..P4 fahren auf E2 nach unten
      const k = i - 2;
      if (t >= s(18) && t < s(33) && k < 2) { const b = P_BOTTOM[k]; o.armL = t >= s(19) - 0.2 ? 1.25 : 0.3; o.armR = o.armL; o.armOut = 0.45; o.headPitch = -0.3; o.elbowL = o.elbowR = 0.15; return { x: b[0], z: b[1], y: 0, ry: b[2], o, vis: true }; }
      if (t >= s(33) && k === 2) { // eine Puppe vor dir auf E2
        const zy = youZ(T0) + 3 * SD; const turn = clamp((t - s(33)) / 1.8, 0, 1); o.headYaw = 2.6 * ease(turn); o.headPitch = 0.12; o.lean = 0.0;
        return { x: EX[1], z: zy, y: treadY(zy, s2(T0)), ry: 0, o, vis: T0 < TOP };
      }
      const z = zE2[k] + s2(T0); // fährt runter, Blick nach -z (ry = PI)
      if (t > s(13) - 0.3 && t < RUCK + 3) { o.headYaw = HYS * 1.35; o.headPitch = 0.1; }
      return { x: EX[1] + (k === 1 ? 0.15 : -0.1), z, y: treadY(z, s2(T0)), ry: PI, o, vis: t < s(33) || k === 2 };
    }
    // P5 unten
    const b = P_BOTTOM[2]; o.armL = t >= s(19) - 0.2 ? 1.2 : 0.2; o.armR = o.armL; o.armOut = 0.4; o.headPitch = -0.3;
    return { x: b[0], z: b[1], y: 0, ry: b[2], o, vis: true };
  }
  // Du: z-Weg
  function youZ(T0) {
    if (T0 < JUMP1) return zD0 + s1(T0);
    if (T0 < TOP) { const zj = snapZ(zD0 + s1(JUMP1), s2(JUMP1)); return zj + s2(T0) - s2(JUMP1); }
    if (T0 < OFF) return ZTOP - 3.2 * SD + (T0 - TOP) * V0 * 0.9; // oben angekommen (Schnitt)
    return ZTOP + 1.6;
  }
  function place(T0, t) {
    // Du
    const du = crew.du; if (t >= JUMP0 && t <= JUMP1) T0 = t; // Sprung-Einstellungen: Position zum eingefrorenen Moment
    let x = EX[0], z = youZ(T0), y;
    if (T0 < JUMP0) y = treadY(z, s1(T0));
    else if (T0 < JUMP1) { const u = (T0 - JUMP0) / (JUMP1 - JUMP0); x = lerp(EX[0], EX[1], ease(u)); y = lerp(treadY(z, s1(T0)), treadY(snapZ(z, s2(T0)), s2(T0)), u) + Math.sin(u * PI) * 0.95; }
    else if (T0 < TOP) { x = EX[1]; y = treadY(z, s2(T0)); }
    else if (T0 < OFF) { x = EX[1]; y = Math.min(ZTOP * TAN, treadY(z, s2(T0))); }
    else { x = EX[1]; y = ZTOP * TAN; }
    du.position.set(x, y, z); du.rotation.y = T0 >= OFF ? 0.25 : 0;
    pose(du, { walk: { ph: 0, amp: 0, run: 0 }, phase: 1, ...duP(t) }, t);
    // Orange
    const or = crew.orange; const r = orRel(t); const zO = zD0 + s1(T0) + r; let yo = treadY(zO, s1(T0));
    or.position.set(EX[0] + (t >= STUM ? 0.1 : 0.05), yo, zO); or.rotation.set(0, 0, 0);
    const running = t >= RUN && t < STUM;
    pose(or, { walk: running ? { ph: RUNPH * PI, amp: 1, run: 1 } : { ph: 0, amp: 0, run: 0 }, phase: 5, ...orP(t) }, t);
    if (t >= STUM) { // gestürzt: liegt bäuchlings auf den Stufen, Kopf nach unten gezogen
      const k = clamp((t - STUM) / 0.35, 0, 1); or.rotation.x = 1.25 * k; or.rotation.y = 0; or.position.y = yo + 0.25 * k;
      if (t >= PULL) { or.rotation.set(-1.35, PI, 0); or.position.y = yo + 0.3; }
    }
    or.visible = t < GONE;
    // Puppen
    dolls.forEach((d, i) => { const st = dollState(i, t, T0); d.position.set(st.x, st.y, st.z); d.rotation.y = st.ry; d.visible = st.vis; poseMannequin(d, { walk: { ph: 0, amp: 0 }, ...st.o }); });
    // Taschenlampe
    const sp = lamp.userData.spot;
    if (t < GONE) { const w = or.userData.bones.wristR; w.getWorldPosition(_v); lamp.position.copy(_v); or.getWorldQuaternion(_q); lamp.quaternion.copy(_q); lamp.rotateX(running ? 0.6 : 0.35); lamp.scale.setScalar(1); lamp.visible = or.visible; sp.intensity = 2.5; }
    else { const zl = zD0 + s1(T0) - 6 * SD; lamp.position.set(EX[0] + 0.28, Math.max(0.03, treadY(zl, s1(T0)) + 0.03), zl); lamp.rotation.set(0, PI * 0.93, 0); lamp.scale.setScalar(1.8); lamp.visible = true; sp.intensity = 4; }
  }
  const _v = new THREE.Vector3(), _q = new THREE.Quaternion();

  // ---------- Kamera ----------
  const SHOTS = [];
  const F = (t0, name, fn, fov = 46, x = {}) => SHOTS.push({ t0, name, loc: 'fc', fn, fov, ...x });
  const v = new THREE.Vector3();
  const R = n => { const o = crew[n].position; return [o.x, o.y, o.z]; };
  const Dd = i => { const o = dolls[i].position; return [o.x, o.y, o.z]; };
  const hp = n => { crew[n].userData.bones.head.getWorldPosition(v); return [v.x, v.y, v.z]; };
  const dh = i => { dolls[i].userData.bones['head_07'].getWorldPosition(v); return [v.x, v.y, v.z]; };
  const add = (a, dx = 0, dy = 0, dz = 0) => [a[0] + dx, a[1] + dy, a[2] + dz];
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  const at = (z, x = 0, h = 1.6) => [x, stepY(z) + h, z]; // Punkt über der Treppe bei z

  // 0 Hook: Gefahr ab Frame 0 – Puppe greift nach deiner Schulter
  F(0, 'Hook: Puppe greift von hinten nach dir (seitlich vorn)', k => ({ p: add(R('du'), -2.0, 2.1 - k * 0.15, 1.9 - k * 0.5), l: add(R('du'), 0.0, 1.15, -0.5) }), 50);
  F(W(0, 4), 'seitlich: Hand an deiner Schulter, Treppe ins Endlose', k => ({ p: add(R('du'), -2.05, 1.5, -0.9 + k * 0.3), l: add(R('du'), 0.1, 1.25, -0.55) }), 48);
  F(s(1), 'Tag 4: Totale von der Galerie', k => ({ p: add(R('du'), -1.25, 2.3, -4.0 + k * 0.4), l: add(R('du'), 0, 0.0, 1.6) }), 50);
  F(s(2), 'Puppen auf den Stufen (tief von unten)', k => ({ p: add(Dd(1), 0.3, 0.55, -2.4 + k * 0.3), l: add(R('du'), 0, 1.3, 0) }), 50);
  F(W(2, 3), 'Puppen-Reihe seitlich (über das Mitteldeck)', k => ({ p: add(Dd(0), 1.85, 1.75, 1.0 - k * 0.3), l: add(Dd(0), -0.2, 1.2, -0.3) }), 46);
  F(s(3), 'Direkt hinter dir: über deine Schulter auf das Puppengesicht', k => ({ p: add(R('du'), -1.1, 2.0, 0.9 - k * 0.1), l: mix(hp('du'), dh(0), 0.55) }), 46);
  F(W(3, 1) + 0.05, 'Puppengesicht frontal', k => ({ p: add(dh(0), 1.35, 0.15, 0.5 - k * 0.1), l: dh(0) }), 44);
  F(s(4), 'Über euch: Brücke mit Regel-Schild kommt näher', k => ({ p: add(R('du'), -1.3, 0.9, -2.2 + k * 0.2), l: [0, 3 * FH - 1.12, bridgeZ(3) - 0.7] }), 54);
  F(s(5), 'Regel frontal lesbar', k => ({ p: [0.05, 3 * FH - 1.6, bridgeZ(3) - 6.2 + k * 0.4], l: [0, 3 * FH - 1.12, bridgeZ(3) - 0.7] }), 44);
  F(W(5, 3), 'Fahrtrichtung: ihr fahrt unter dem Schild durch (seitlich)', k => ({ p: [-2.0, 3 * FH - 1.3, bridgeZ(3) - 5.5 + k * 0.5], l: [-0.4, 3 * FH - 1.7, bridgeZ(3) - 0.7] }), 50);
  F(s(6), 'seit Stunden nach oben: hinter euch, Treppe ins Endlose', k => ({ p: add(R('du'), -1.1, 1.2, -1.6 + k * 0.3), l: at(R('du')[2] + 14, 0.3, 0.2) }), 46);
  F(W(6, 4), 'von der Brücke: Treppe zieht nach unten in den Dunst', k => ({ p: [0.4, 4 * FH + 1.5, bridgeZ(4) + 0.2], l: add(R('du'), 0, 0.8, -3 + k * 1.2) }), 50);
  F(s(7), 'neuer Kollege mit orangem Band (von vorn)', k => ({ p: add(R('orange'), 0.65, 1.45 + k * 0.05, 2.2 - k * 0.2), l: add(R('orange'), 0, 1.2, 0) }), 46);
  F(W(7, 5), 'oranges Band am Arm (seitlich)', k => ({ p: add(R('orange'), -1.9, 1.5, 0.4 - k * 0.2), l: add(R('orange'), 0, 1.25, 0) }), 44);
  F(W(7, 8), 'er zählt: zeigt hoch zu den Stockwerken', k => ({ p: add(R('orange'), -1.1, 0.6, -1.4), l: add(R('orange'), 0, 2.4, 2.5) }), 52);
  F(s(8), 'Zwölf: Brücke 12 unten im Dunst', k => ({ p: [0.0, 2 * FH + 0.4, bridgeZ(2) + 4.0 - k * 0.3], l: [0, 2 * FH - 0.3, bridgeZ(2) + 1.1] }), 46);
  F(s(9), 'Dreizehn: Brücke 13 von unten', k => ({ p: [-3.2, 3 * FH + 1.7, bridgeZ(3) + 5.5 - k * 0.3], l: [0, 3 * FH - 0.3, bridgeZ(3) + 1.13] }), 50);
  F(s(10), 'Vierzehn: ihr fahrt auf Brücke 14 zu', k => ({ p: add(R('du'), -1.0, 0.4, -2.6 + k * 0.2), l: [0, 4 * FH - 0.9, bridgeZ(4) - 1.1] }), 60);
  F(s(11), 'Sie hört nie auf: Atrium von oben, Stockwerke endlos', k => ({ p: [1.9, 6 * FH + 2.0 - k * 0.3, R('du')[2] + 9.0], l: add(R('du'), 0, 0, -2.0) }), 54);
  F(W(11, 2), 'Treppe nach oben im Dunst (Galerie-Blick)', k => ({ p: add(R('du'), -1.1, 3.0, 3.6 - k * 0.3), l: add(R('du'), 0, 0.6, -0.8) }), 48);
  F(s(12), 'Daneben: Puppen fahren nach unten (von vorn)', k => ({ p: add(Dd(2), 0.6, 1.25, -3.0 + k * 0.3), l: add(Dd(2), 0, 1.35, 0) }), 46);
  F(W(12, 4), 'Puppen-Kolonne auf E2, ihr daneben', k => ({ p: add(Dd(2), 2.2, 2.0, 1.4 - k * 0.2), l: add(Dd(2), -0.6, 0.9, -1.2) }), 50);
  F(s(13), 'sie fahren an euch vorbei (von hinten oben)', k => ({ p: add(R('du'), 0.0, 2.6, -2.8 + k * 0.2), l: add(R('du'), 0.5, 1.1, 1.4) }), 50);
  F(W(13, 4), 'Köpfe drehen sich mit (Puppe im Vorbeifahren)', k => ({ p: add(dh(3), -1.2, 0.15, -0.5), l: dh(3) }), 46);
  F(W(13, 7), 'drehen die Köpfe: über deine Schulter auf die Puppen', k => ({ p: add(dh(3), -1.2, 0.25, -0.9), l: dh(3) }), 50);
  F(s(14), 'Dann ein Ruck (Totale, Wackler)', k => ({ p: add(R('du'), -3.4, 1.6, 2.6), l: add(R('du'), 0.2, 1.0, -0.3) }), 50, { shake: 0.05, shakeAt: RUCK, shakeDur: 0.35 });
  F(s(15), 'Stufen stehen: alle stehen still (seitlich)', k => ({ p: add(R('du'), 0.75, 2.6, -2.2), l: add(R('du'), 0, 1.0, 1.0) }), 50);
  F(W(15, 2), 'alle stehen still (von unten)', k => ({ p: add(R('du'), 0.35, 0.4, -3.2 + k * 0.2), l: add(R('du'), 0, 0.9, 0.6) }), 50);
  F(s(16), 'Und fährt rückwärts: Stufen laufen nach unten', k => ({ p: add(R('du'), -1.75, 0.9, -1.0), l: add(R('du'), -0.1, 0.25, -1.8) }), 48);
  F(W(16, 2), 'du drehst dich um (frontal)', k => ({ p: add(R('du'), 2.0, 2.2, 1.8 - k * 0.1), l: add(R('du'), 0, 1.3, 0) }), 46);
  F(s(17), 'Nach unten: Blick die Treppe runter in den Dunst', k => ({ p: add(R('du'), 0.9, 2.8, 0.2), l: at(R('du')[2] - 12, -0.6, 0.0) }), 50);
  F(s(18), 'Unten: Puppen steigen aus (an der Landung)', k => ({ p: [1.2, 1.1, -7.3 + k * 0.3], l: [-0.5, 0.0, -2.4] }), 50);
  F(W(18, 3), 'Puppen an der Landung (seitlich)', k => ({ p: [2.3, 1.4, 0.8 - k * 0.2], l: [0, 0.9, -2.8] }), 50);
  F(s(19), 'warten mit offenen Armen (hinter ihnen, Treppe hoch)', k => ({ p: [0.2, 1.75, -7.2 + k * 0.4], l: [0, 2.8, 6.0] }), 50);
  F(W(19, 2), 'offene Arme frontal (von der Treppe)', k => ({ p: [0.25, 2.3, 1.8 - k * 0.2], l: [0, 1.3, -2.8] }), 48);
  F(s(20), 'Die Treppe daneben fährt jetzt nach oben', k => ({ p: add(R('du'), 2.0, 1.9, 1.6 - k * 0.2), l: add(R('du'), 1.0, 0.4, -0.5) }), 48);
  F(W(20, 4), 'du schaust rüber (über das Mitteldeck)', k => ({ p: add(hp('du'), 1.6, 0.4, 0.6 - k * 0.1), l: hp('du') }), 46);
  // Frage
  F(s(21), 'Frage: ihr beide, Puppen hinter euch', k => ({ p: add(R('du'), -1.1, 2.4, 2.6 - k * 0.3), l: add(R('du'), 0, 1.0, -0.4) }), 52);
  F(W(21, 4), 'A: Treppe hoch – gegen die Fahrtrichtung', k => ({ p: add(R('du'), -0.65, 1.85, 0.4 + k * 0.4), l: at(R('du')[2] + 10, 0.3, -1.6) }), 48);
  F(W(21, 6), 'B: über das Geländer auf E2', k => ({ p: add(R('du'), 2.2, 1.9, -1.0), l: add(R('du'), 1.4, 0.6, 1.6) }), 50);
  F(W(21, 10), 'B: die andere Rolltreppe fährt hoch', k => ({ p: add(R('du'), 1.6, 1.3, -2.6 + k * 0.3), l: add(R('du'), 1.4, 0.3, 3.0) }), 48);
  F(W(21, 13), 'Frage: von unten zwischen den Puppen', k => ({ p: add(Dd(1), 0.4, 1.5, -1.6), l: add(R('du'), 0, 0.7, 0) }), 50);
  // Auflösung
  F(s(22), 'Kollege rennt los (von oben vorn)', k => ({ p: add(R('orange'), 0.6, 2.4, 3.0 - k * 0.3), l: add(R('orange'), 0, 1.0, 0) }), 48);
  F(s(23), 'Nach oben: von hinten', k => ({ p: add(R('orange'), -1.1, 1.9, -2.4 + k * 0.3), l: add(R('orange'), 0, 1.0, 0.8) }), 48);
  F(s(24), 'Gegen die Fahrtrichtung: seitlich, Regel-Schild', k => ({ p: add(R('orange'), -2.1, 0.9, -1.2 + k * 0.3), l: add(R('orange'), 0, 1.3, 0.8) }), 52);
  F(s(25), 'Stufen werden schneller (Stufen nah, seitlich)', k => ({ p: add(R('orange'), 0.75, 2.3, -2.4), l: add(R('orange'), 0, 0.5, 0.5) }), 48);
  F(s(26), 'Immer schneller: Totale von der Galerie', k => ({ p: add(R('orange'), -0.6, 2.0, -2.8 + k * 0.2), l: add(R('orange'), 0, 1.0, 0.8) }), 50);
  F(s(27), 'Er stolpert (seitlich)', k => ({ p: add(R('orange'), -1.1, 2.6, 1.8), l: add(R('orange'), 0, 0.6, 0) }), 48, { shake: 0.035, shakeAt: STUM, shakeDur: 0.3 });
  F(PULL, 'Treppe zieht ihn nach unten – an dir vorbei', k => ({ p: add(R('du'), 1.4, 3.0, 2.6), l: add(R('orange'), 0, 0.3, 0) }), 50);
  F(s(28), 'Zu den Puppen: sie beugen sich über ihn', k => ({ p: add(Dd(0), -1.1, 2.8, 3.0), l: add(Dd(0), 0, 0.6, 0.0) }), 50);
  F(s(29), 'Dann ist es still: du von hinten, Puppen unten', k => ({ p: add(R('du'), -0.3, 1.9, 2.4 - k * 0.2), l: add(R('du'), 0, 0.5, -2.2) }), 50);
  F(s(30), 'Taschenlampe leuchtet zwischen den Füßen', k => ({ p: [lamp.position.x + 0.2, lamp.position.y + 0.8, lamp.position.z - 1.4 + k * 0.1], l: [lamp.position.x, lamp.position.y + 0.25, lamp.position.z + 0.3] }), 48);
  F(W(30, 3), 'Lampe: Kegel auf den Stufen (von oben)', k => ({ p: [lamp.position.x + 0.25, lamp.position.y + 1.4, lamp.position.z - 2.2], l: [lamp.position.x, lamp.position.y + 0.6, lamp.position.z + 0.8] }), 46);
  F(W(30, 6), 'Puppen über der Lampe, du darüber (weit)', k => ({ p: add(Dd(1), -1.1, 2.0, -1.8 + k * 0.2), l: add(Dd(0), 0, 0.8, 0.5) }), 48);
  F(s(31), 'Du springst (frontal, mitten im Sprung)', k => ({ p: add(R('du'), 0.0, 1.4, 3.2 - k * 0.3), l: add(R('du'), 0, 0.9, 0) }), 52, { tf: JUMP0 + 0.35 });
  F(W(31, 3), 'über das Geländer (seitlich von E2-Seite)', k => ({ p: add(R('du'), 1.1, 2.0, 2.4), l: add(R('du'), 0, 0.9, 0) }), 50, { tf: JUMP0 + 0.45 });
  F(s(32), 'Die andere Treppe trägt dich hoch (E1 unten mit Puppen)', k => ({ p: add(R('du'), 1.25, 2.2, -1.6 + k * 0.2), l: add(R('du'), -0.5, 0.6, 0.6) }), 52);
  F(W(32, 3), 'Puppen unten bleiben zurück (von dir aus)', k => ({ p: add(hp('du'), 0.5, 0.6, 1.4), l: add(Dd(0), 0, 1.0, 0) }), 50);
  F(s(33), 'Eine Puppe vor dir (über deine Schulter)', k => ({ p: add(hp('du'), -0.8, -0.1, -1.2 + k * 0.1), l: add(dh(4), -0.3, 0.2, 0) }), 60, { lk: 0.65 });
  F(W(33, 4), 'sie dreht langsam den Kopf (frontal)', k => ({ p: add(dh(4), 0.85, 0.25, -1.45), l: dh(4) }), 44, { tf: W(33, 6) + 0.2 });
  F(s(34), 'Aber du rennst nicht zurück (du, frontal)', k => ({ p: add(hp('du'), -0.9, 0.5, 2.0 - k * 0.1), l: add(hp('du'), 0, -0.3, 0) }), 46);
  F(W(34, 2), 'du bleibst stehen (seitlich weit)', k => ({ p: add(R('du'), 1.25, 2.6, -2.6 + k * 0.2), l: add(R('du'), 0, 1.0, 0.6) }), 50);
  F(TOP, 'Zum ersten Mal: Ende der Treppe, Ausgang oben', k => ({ p: [1.9, ZTOP * TAN + 2.4, ZTOP + 3.5 - k * 0.3], l: add(R('du'), 0, 1.0, 0) }), 52);
  F(W(35, 4), 'oben: du steigst von der Treppe', k => ({ p: [-1.6, ZTOP * TAN + 1.7, ZTOP + 3.0], l: add(R('du'), 0, 0.5, 0) }), 48);
  F(s(36), 'Kommentiere: du stehst oben, schaust zurück', k => ({ p: add(R('du'), 1.2, 1.6, 2.4 - k * 0.2), l: add(R('du'), 0, 1.25, 0) }), 46);
  F(W(36, 2), 'vom Ausgang: du vor der endlosen Treppe', k => ({ p: [0.4, ZTOP * TAN + 1.8, ZTOP + 7.0 - k * 0.4], l: add(R('du'), 0, 0.9, -2.0) }), 50);
  F(s(37), 'Folge für Tag 5: Blick die Treppe hinab, Puppen fahren hoch', k => ({ p: add(R('du'), -0.5, 2.5, 1.8 - k * 0.2), l: at(ZTOP - 10, 0.8, 0.2) }), 50);
  SHOTS.forEach((x, i) => { x.t1 = i < SHOTS.length - 1 ? SHOTS[i + 1].t0 : DUR; });

  function apply(t) {
    const sh = SHOTS.find(x => t >= x.t0 && t < x.t1) || SHOTS[SHOTS.length - 1];
    const T0 = t; const tf = sh.tf ?? (sh.t0 + (sh.t1 - sh.t0) * 0.5);
    // Licht-Anker pro Einstellung (deterministisch: Kameraziel zur Shot-Mitte), damit der Lampen-Pool in einer Einstellung nicht umspringt
    if (!sh._anchor) { const tm = (sh.t0 + sh.t1) / 2; setSteps(U, 0, s1(tm)); setSteps(U, 1, s2(tm)); place(tm, tf); sh._anchor = camShot(camera, sh, tm, A).slice(); }
    // Stufen in Echtzeit
    setSteps(U, 0, s1(T0)); setSteps(U, 1, s2(T0));
    place(T0, tf);
    animHall(U, T0);
    const ll = camShot(camera, sh, T0, A);
    { const c = camera.position; let moved = false;
      if (Math.abs(c.x) < 1.55 && c.z > -0.5 && c.z < ZTOP + 0.5) { const m = stepY(c.z) + (Math.abs(c.x) < 0.35 ? 1.25 : 0.9); if (c.y < m) { c.y = m; moved = true; } }
      if (Math.abs(c.x) > 2.12) { const j = Math.floor((c.y + 0.5) / FH); const lo = j * FH + 0.25, hi = (j + 1) * FH - 0.75; if (c.y < lo || c.y > hi) { c.y = clamp(c.y, lo, hi); moved = true; } }
      for (let j = 1; j <= 7; j++) { const bz = bridgeZ(j), zs = bz - 0.7, ys = j * FH - 1.12;
        if (Math.abs(c.x) < 1.35 && Math.abs(c.z - zs) < 0.3 && Math.abs(c.y - ys) < 0.75) { c.z = c.z < zs ? zs - 0.3 : zs + 0.3; moved = true; }
        if (Math.abs(c.x) < 2.4 && c.z > bz - 1.2 && c.z < bz + 1.2 && c.y > j * FH - 0.65 && c.y < j * FH + 1.4) { c.y = j * FH - 0.9; moved = true; } }
      if (moved) { camera.lookAt(ll[0], ll[1], ll[2]); camera.updateProjectionMatrix(); sh._moved = (sh._moved || 0) + 1; } }
    for (const n of ['du', 'orange']) { const ex = crew[n]; if (!ex.visible) continue; if (camera.position.distanceTo(ex.position.clone().setY(ex.position.y + 1.0)) < 0.6) ex.visible = false; }
    U.globes.forEach(g => { g.visible = g.position.distanceTo(camera.position) > 4.0; g.userData.cable.visible = g.visible; });
    // Licht
    const side = (SHOTS.indexOf(sh) % 2) ? 1 : -1;
    shotLights(ctx, 'fc', sh._anchor, { lamp: 7, key: 13, rim: 12, hemi: 0.12, fog: 0.034, col: 0xffdcb4, keySide: side, k: sh.lk ?? 1 });
    scene.fog.color.setHex(0x0e0c0a);
    exitL.position.set(0, ZTOP * TAN + 2.6, ZTOP + 5.6); exitL.intensity = T0 >= TOP ? 4 : 0;
    // Regel-Schilder: leuchten; beim Ruck flackern sie
    { let k = 1; const u = T0 - RUCK; if (u > 0 && u < 0.5) k = [0.2, 1, 0.1, 0.7, 0, 1, 0.5, 1, 1, 1][Math.floor(u * 20)] ?? 1; U.ruleMat.emissiveIntensity = 2.0 * k; M.strip.emissiveIntensity = 2.6 * k; }
    scene.environmentIntensity = 0.16;
  }
  const chk = checkShots(SHOTS, DUR); console.log('SHOTCHECK', JSON.stringify(chk));
  return { DUR, SHOTS, apply };
}
