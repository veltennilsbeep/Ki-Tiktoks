// Spiel 1 „Die Gondel“ – Teil 1. EINE durchgehende Einstellung aus Julians Sicht.
import { THREE, scene, camera, renderer, composer, W, H, HALL, DOCK, CABLE_Y, CAB, rnd, enableShadows, makeGondola, cableY, cableWhip, envTex } from './world.js';
import { makePerson, reachArm, makeEgoArms, egoArm, SKINS, HAIRC } from './people.js';
import { smooth, makePath, simulate, poseLoco, egoBob } from './motion.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = x => Math.max(0, Math.min(1, x));
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const lerpAng = (a, b, k) => a + angDiff(a, b) * k;
const noise = (t, f, s) => Math.sin(t * f + s) * 0.6 + Math.sin(t * f * 2.13 + s * 1.7) * 0.3 + Math.sin(t * f * 4.7 + s * 0.3) * 0.1;
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const r2 = (() => { let s = 777; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const DOOR_Z = DOCK.z - CAB.CD / 2 - 0.08;   // Türschwelle der angedockten Gondel
const inCab = p => p.z > DOOR_Z - 0.05 && p.z < DOCK.z + CAB.CD / 2 && Math.abs(p.x) < CAB.CW / 2;
const groundY = p => inCab(p) ? CAB.FLOOR : 0;
const slotW = (lx, lz) => V(lx, 0, DOCK.z + lz);   // Platz in der angedockten Kabine (Welt)

// ================= ZEITPLAN (Sprechzeiten vorläufig, werden an die Stimmen angepasst) =================
const T = {
  GONG1: 3.35,
  G1_IN0: 3.9, G1_IN1: 10.0, G1_OPEN: 10.6,
  TURN_MIRA: 13.9, BOARD0: 14.6,
  GRAB: 18.8, GO: 19.9,
  G1_CLOSE: 23.3, G1_DEP: 24.4, LURCH: 27.7, SNAP: 28.8,
  ROCCO_TURN: 31.0, GONG2: 33.7,
  G2_IN0: 34.0, G2_IN1: 39.4, G2_OPEN: 39.9,
  RUTH_TURN: 40.5, BACK_TURN: 43.0, STEP: 43.8, KALLE_ASIDE: 24.45,
  CARD: 46.95,
};
const VO = { ansage1: 3.5, mira1: 15.22, kalle: 21.84, rocco: 31.04, ansage2: 34.0, ruth: 40.76, mira2: 44.24 }; // Startzeit der Sprachdatei
const DL = [ // [start, ende, sprecher, zeile1, zeile2 (gelb)] – aus den ElevenLabs-Wortzeiten
  [3.66, 5.94, 'ansage', 'Spiel eins:', 'Die Gondel.'],
  [6.3, 8.66, 'ansage', 'Jede Gondel bringt euch auf die', 'andere Seite.'],
  [8.94, 11.5, 'ansage', 'Wie viele Gondeln kommen,', 'wissen nur wir.'],
  [11.58, 13.66, 'ansage', 'Wer zurückbleibt,', 'scheidet aus.'],
  [15.3, 17.82, 'mira', 'Julian! Wir müssen die', 'erste Gondel kriegen!'],
  [17.86, 19.86, 'mira', 'Wenn keine mehr kommt,', "war's das mit uns!"],
  [22.0, 24.4, 'kalle', 'Warte, Kleiner. Die ist', 'zu voll.'],
  [32.0, 33.6, 'rocco', 'Danke fürs', 'Testen.'],
  [34.16, 36.65, 'ansage', 'Zwölf Spieler –', 'ausgeschieden.'],
  [41.0, 43.48, 'ruth', 'Schätzchen,', 'wartet auf mich!'],
  [44.4, 46.72, 'mira', 'Julian, jetzt', 'oder nie!'],
];
const VOTE_VO = [T.CARD + 0.2, T.CARD + 7.0];
const END = VOTE_VO[1] + 0.3;
window.DURATION = END;
const TAGS = [ // Namensschilder beim ersten Auftritt [start, ende, figur, name, nummer]
  [10.7, 12.9, 'rocco', 'ROCCO', '017'], [15.5, 17.6, 'mira', 'MIRA', '342'], [22.0, 24.0, 'kalle', 'KALLE', '205'], [41.5, 43.3, 'ruth', 'OMA RUTH', '402'],
];

// ================= ORTE =================
const ME0 = V(-2.6, 0, -8.2), RUN_END = V(-0.45, 0, -2.75), ME2 = V(-0.35, 0, -1.75);
const M0 = V(-3.85, 0, -8.45);
const K0 = V(-1.15, 0, -5.4), K1 = V(-0.25, 0, -1.3), K2 = V(-2.25, 0, -1.15);
const R0 = V(-4.7, 0, -6.3), R1 = V(-2.95, 0, -3.85), B0 = V(-5.4, 0, -7.1), B1 = V(-3.85, 0, -4.7);
const RUTH0 = V(-3.3, 0, -9.9), RUTH1 = V(-2.05, 0, -5.5);
const GUARD0 = V(-2.55, 0, -6.95);

// ================= GONDELN =================
const G1 = makeGondola(0xff4a4f, '1');
const G2 = makeGondola(0x3db8ff, '2');
const railX = (t, t0, t1) => 12.6 * (1 - smooth(clamp01((t - t0) / (t1 - t0))));
// Abfahrt Gondel 1: Weg entlang des Seils
const DEP_ACC = 0.62, DEP_V = 1.55;
const depS = t => { const u = Math.max(0, t - T.G1_DEP); const tA = DEP_V / DEP_ACC; return u < tA ? 0.5 * DEP_ACC * u * u : 0.5 * DEP_ACC * tA * tA + DEP_V * (u - tA); };
function placeGondola(G, t, which) {
  const b = G.body, root = G.root; b.rotation.set(0, 0, 0); b.position.set(0, 0, 0); G.trolley.visible = true; G.arm.visible = true;
  if (which === 1) {
    if (t < T.G1_DEP) {
      const x = railX(t, T.G1_IN0, T.G1_IN1); root.position.set(x, CABLE_Y, DOCK.z);
      const ts = t - T.G1_IN1; b.rotation.z = ts > 0 ? 0.07 * Math.exp(-ts * 1.1) * Math.sin(ts * 3.1) : -0.03 * Math.sin(Math.PI * clamp01((t - T.G1_IN0) / (T.G1_IN1 - T.G1_IN0)));
    } else {
      const s = Math.min(depS(t), depS(T.SNAP)); const z = DOCK.z + s; const zc = Math.max(z, 2.25);
      const extra = 0.25 * smooth(s / 3);  // Übergewicht: hängt durch
      root.position.set(0, (z <= 2.25 ? CABLE_Y : cableY(zc)) - extra, z);
      const u = t - T.G1_DEP; b.rotation.x = -0.05 * smooth(u / 0.8) * Math.exp(-u * 0.5) + 0.025 * Math.sin(u * 2.6) * smooth(u / 1.2);
      b.rotation.z = 0.018 * Math.sin(u * 1.9 + 1);
      if (t > T.LURCH) { const l = t - T.LURCH; const drop = 0.45 * smooth(l / 0.12); root.position.y -= drop; b.rotation.x += 0.16 * Math.exp(-l * 1.6) * Math.sin(l * 5.2); b.rotation.z += 0.09 * Math.exp(-l * 1.3) * Math.sin(l * 4.4 + 0.5); }
      if (t > T.SNAP) { // Gehänge reißt: Kabine fällt, Laufwerk bleibt am Seil
        const f = t - T.SNAP; G.arm.visible = f < 0.05;
        b.position.set(0.3 * f, -0.5 * 9.0 * f * f, 0.8 * f);
        b.rotation.x = 0.16 * Math.sin(f * 5) * Math.exp(-f) + 0.55 * f * f; b.rotation.z = -0.35 * f * f - 0.12 * f;
        G.trolley.position.y = 0.25 * Math.exp(-f * 2) * Math.sin(f * 14);
      }
    }
    G.setDoor(t < T.G1_OPEN ? 0 : t < T.G1_CLOSE ? smooth((t - T.G1_OPEN) / 0.7) : 1 - smooth((t - T.G1_CLOSE) / 0.6));
    G.root.visible = !(t > T.SNAP + 3.2);
  } else {
    const x = railX(t, T.G2_IN0, T.G2_IN1); root.position.set(x, CABLE_Y, DOCK.z);
    const ts = t - T.G2_IN1; b.rotation.z = ts > 0 ? 0.07 * Math.exp(-ts * 1.1) * Math.sin(ts * 3.1) : -0.03 * Math.sin(Math.PI * clamp01((t - T.G2_IN0) / (T.G2_IN1 - T.G2_IN0)));
    G.setDoor(t < T.G2_OPEN ? 0 : smooth((t - T.G2_OPEN) / 0.7));
    G.root.visible = t > T.G2_IN0 - 0.5;
  }
}

// ================= FIGUREN =================
const nums = new Set(['271', '342', '017', '078', '205', '402']);
const uniqNum = () => { let n; do { n = String(Math.floor(rnd() * 455) + 1).padStart(3, '0'); } while (nums.has(n)); nums.add(n); return n; };
const MIRA = makePerson({ num: '342', skin: SKINS[4], hair: 'bun', hairC: 0xb48cff, female: true, freckles: true });
const KALLE = makePerson({ num: '205', skin: SKINS[0], hair: 'curly', hairC: 0xc2562a, beard: true, plaster: true, belly: true, bulk: 1.22, height: 1.1 });
const ROCCO = makePerson({ num: '017', skin: SKINS[1], hair: 'bald', hairC: 0x1a1210, beard: true, scar: true, goldTooth: true, chain: 'gold', neckTattoo: true, bulk: 1.18, height: 1.09 });
const BULLE = makePerson({ num: '078', skin: SKINS[2], hair: 'mohawk', hairC: 0x111111, bulk: 1.3, height: 1.11 });
const RUTH = makePerson({ num: '402', skin: SKINS[4], hair: 'perm', hairC: 0xf0efea, female: true, glasses: true, chain: 'pearl', height: 0.95 });
const JULIAN = makePerson({ num: '271', skin: SKINS[1], hair: 'short', hairC: HAIRC[2] }); // nur im Spiegelhelm sichtbar
for (const P of [MIRA, KALLE, ROCCO, BULLE, RUTH, JULIAN]) scene.add(P.root);
JULIAN.root.traverse(o => o.layers.set(1));
const guards = []; for (let k = 0; k < 7; k++) { const G = makePerson({ type: 'guard' }); scene.add(G.root); guards.push(G); }
const GUARD_POS = [[-10.2, -4.5], [10.2, -4.5], [-10.2, -11], [10.2, -11], [-4.5, -14.3], [4.5, -14.3]];

// Menge: 12 steigen in Gondel 1, der Rest drängt an die Kante
const SLOTS = []; for (const lz of [0.75, 0.05, -0.65]) for (const lx of [-1.0, -0.33, 0.33, 1.0]) SLOTS.push([lx + (r2() - 0.5) * 0.08, lz + (r2() - 0.5) * 0.08]);
const crowd = [];
const startSpots = [];
const occupied = [ME0, M0, K0, R0, B0, RUTH0, GUARD0];
for (let i = 0; i < 26; i++) {
  let st; for (let tries = 0; tries < 200; tries++) { st = V(-7.5 + r2() * 15, 0, -11.5 + r2() * 8.2); if (occupied.every(o => o.distanceTo(st) > 1.0) && startSpots.every(o => o.distanceTo(st) > 0.85)) break; }
  startSpots.push(st);
}
// die vorderen (näher an der Kante) steigen ein
const order = startSpots.map((p, i) => [p.z + Math.abs(p.x) * 0.25, i]).sort((a, b) => b[0] - a[0]).map(a => a[1]);
order.forEach((idx, rank) => {
  const st = startSpots[idx]; const fem = r2() < 0.45;
  const hair = fem ? ['bun', 'long', 'bob', 'short'][rank % 4] : ['short', 'buzz', 'quiff', 'short', 'buzz'][rank % 5];
  const P = makePerson({ num: uniqNum(), skin: SKINS[Math.floor(r2() * SKINS.length)], hair, hairC: HAIRC[Math.floor(r2() * HAIRC.length)], female: fem, beard: !fem && r2() < 0.2 });
  scene.add(P.root);
  const board = rank < 12;
  let pts, sim, slot = null, edge = null;
  if (board) {
    slot = SLOTS[rank]; const sw = slotW(slot[0], slot[1]);
    const doorX = THREE.MathUtils.clamp(st.x * 0.12, -0.45, 0.45);
    pts = [st, V(st.x * 0.55 + doorX * 0.45, 0, (st.z - 1.2) * 0.5), V(doorX, 0, -0.55), V(doorX, 0, DOOR_Z + 0.25), sw];
    const path = makePath(pts);
    const t0 = T.BOARD0 + rank * 0.42 + r2() * 0.25;
    sim = simulate(path, { tStart: t0, tEnd: 60, acc: 4.6 + r2(), vmax: 4.2 + r2() * 1.2, dec: 4.4, marks: [{ s: path.L - 1.9, v: 1.4 }], ph0: r2() * 6, yaw0: Math.PI * (r2() - 0.5) * 0.5 });
  } else {
    const k = rank - 12; const side = k % 2 ? 1 : -1;
    edge = V(side * (2.0 + (k >> 1) * 0.95 + r2() * 0.4), 0, -1.0 - r2() * 1.3 - ((k >> 1) % 2) * 0.9);
    if (side < 0 && edge.x > -2.6) edge.x -= 0.9;   // Platz vor Julian frei lassen
    pts = [st, st.clone().lerp(edge, 0.5).add(V((r2() - 0.5) * 0.6, 0, 0)), edge];
    const path = makePath(pts);
    sim = simulate(path, { tStart: T.BOARD0 + 0.2 + r2() * 1.2, tEnd: 60, acc: 4.2 + r2(), vmax: 3.6 + r2() * 1.4, dec: 4.4, ph0: r2() * 6 });
  }
  crowd.push({ P, st, sim, slot, edge, board, seed: r2() * 10, face: r2() * 6.283, back: V((r2() - 0.5) * 0.4, 0, -0.7 - r2() * 0.5) });
});
const ego = makeEgoArms(camera, SKINS[1], '271');
// Spiegelhelm des Wächters vor mir: echte Spiegelung (Würfelkamera)
const cubeRT = new THREE.WebGLCubeRenderTarget(256, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
const cubeCam = new THREE.CubeCamera(0.05, 40, cubeRT); scene.add(cubeCam); cubeCam.children.forEach(c => c.layers.enable(1));
const mirrorMat = new THREE.MeshStandardMaterial({ color: 0x9aa0aa, metalness: 1, roughness: 0.04, envMap: cubeRT.texture, envMapIntensity: 1.25 });
guards[6].head.traverse(o => { if (o.isMesh && o.material.metalness === 1) { o.material = mirrorMat; guards[6].visor = o; } });
enableShadows(scene);
scene.traverse(o => { if (o.isMesh && o.geometry && o.geometry.type === 'CircleGeometry' && o.material.isMeshBasicMaterial) o.castShadow = false; });

// ================= MEINE WEGE =================
const runPath = makePath([ME0, ME0.clone().lerp(RUN_END, 0.45).add(V(0.25, 0, 0)), RUN_END]);
const mRun = simulate(runPath, { tStart: T.GO, tEnd: 60, acc: 5.2, vmax: 4.4, dec: 4.6 });
const E1 = mRun.stopTime;
function stepState(A, B, t0, dur, t) {
  const k = smooth((t - t0) / dur), d = A.distanceTo(B);
  const v = (smooth((t + 1 / 60 - t0) / dur) - smooth((t - 1 / 60 - t0) / dur)) * d * 30;
  return { pos: A.clone().lerp(B, k), v, a: 0, ph: k * d * 2 * Math.PI, moving: v > 0.05 };
}
function meState(t) {
  if (t < T.GO) return { pos: ME0.clone(), v: 0, a: 0, ph: 0 };
  if (t > T.SNAP + 0.05 && t < T.SNAP + 3.2) { // nach vorn an die Kante stürzen, runterschauen, wieder zurück
    const EP = V(-0.4, 0, -0.95); const ph0 = mRun(E1).ph;
    if (t < T.SNAP + 2.1) { const st = stepState(RUN_END, EP, T.SNAP + 0.05, 0.6, t); return { pos: st.pos, v: st.v, a: 0, ph: ph0 + st.ph }; }
    const st = stepState(EP, RUN_END, T.SNAP + 2.1, 1.0, t); return { pos: st.pos, v: st.v, a: 0, ph: ph0 + 1.85 / 3.3 * 2 * Math.PI + st.ph }; }
  if (t < T.STEP) { const m = mRun(t); return { pos: runPath.at(m.s), v: m.v, a: m.a, ph: m.ph }; }
  const st = stepState(RUN_END, ME2, T.STEP, 0.9, t); return { pos: st.pos, v: st.v, a: 0, ph: mRun(E1).ph + st.ph };
}

// ================= NEBENFIGUREN-WEGE =================
const kPath = makePath([K0, K0.clone().lerp(K1, 0.5).add(V(-0.2, 0, 0)), K1]);
const kSim = simulate(kPath, { tStart: T.BOARD0 + 0.6, tEnd: 60, acc: 4.2, vmax: 3.8, dec: 4.0, ph0: 1 });
const rPath = makePath([R0, R0.clone().lerp(R1, 0.5).add(V(0.2, 0, 0)), R1]);
const rSim = simulate(rPath, { tStart: 16.2, tEnd: 60, acc: 2.4, vmax: 1.35, dec: 2.5, ph0: 0.3 });
const bPath = makePath([B0, B1]);
const bSim = simulate(bPath, { tStart: 16.5, tEnd: 60, acc: 2.4, vmax: 1.3, dec: 2.5, ph0: 2 });
// Gondel 2: Rocco + Bulle drängen zur Tür und steigen ein
const R_IN = slotW(0.7, 0.55), B_IN = slotW(-0.75, 0.6);
const r2Path = makePath([R1, V(-1.3, 0, -1.95), V(0.35, 0, -0.45), V(0.35, 0, DOOR_Z + 0.3), R_IN]);
const r2Sim = simulate(r2Path, { tStart: 36.9, tEnd: 60, acc: 3.4, vmax: 2.4, dec: 3.2, marks: [{ s: r2Path.L - 1.35, v: 0.0 }], ph0: 1 });
const RWAIT = r2Sim.stopTime;   // wartet vor der geschlossenen Tür
const r3Path = makePath([r2Path.at(r2Path.L - 1.35), V(0.35, 0, DOOR_Z + 0.3), R_IN]);
const r3Sim = simulate(r3Path, { tStart: T.G2_OPEN + 0.45, tEnd: 60, acc: 2.8, vmax: 1.5, dec: 3, ph0: 2 });
const b2Path = makePath([B1, V(-1.9, 0, -2.3), V(-0.3, 0, -0.6), V(-0.3, 0, DOOR_Z + 0.3), B_IN]);
const b2Sim = simulate(b2Path, { tStart: 37.2, tEnd: 60, acc: 3.4, vmax: 2.4, dec: 3.2, marks: [{ s: b2Path.L - 1.3, v: 0.0 }], ph0: 0.5 });
const b3Path = makePath([b2Path.at(b2Path.L - 1.3), V(-0.3, 0, DOOR_Z + 0.3), B_IN]);
const b3Sim = simulate(b3Path, { tStart: T.G2_OPEN + 0.85, tEnd: 60, acc: 2.8, vmax: 1.5, dec: 3, ph0: 1 });
const ruthPath = makePath([RUTH0, RUTH0.clone().lerp(RUTH1, 0.5).add(V(-0.3, 0, 0)), RUTH1]);
const ruthSim = simulate(ruthPath, { tStart: 38.4, tEnd: 60, acc: 1.4, vmax: 0.95, dec: 1.6, ph0: 0 });
const guardPath = makePath([GUARD0, V(-1.0, 0, -7.6), V(3.8, 0, -9.6)]);
const guardSim = simulate(guardPath, { tStart: 3.05, tEnd: 60, acc: 2.2, vmax: 1.4, dec: 2, ph0: 0 });

// Mira: rechts neben mir → beim Griff nach vorne links → läuft vorne links → lässt los → steigt in Gondel 2
const GAP = 0.72, LEAD = 0.15;
const dir0 = runPath.tan(0.1); const left0 = V(dir0.z, 0, -dir0.x);
const M_LEAD0 = runPath.at(GAP).addScaledVector(left0, 0.34);
const dirE = runPath.tan(runPath.L - 0.05), leftE = V(dirE.z, 0, -dirE.x);
const M_END = RUN_END.clone().addScaledVector(dirE, 0.05).addScaledVector(leftE, 0.72);
const M_IN = V(0.12, 0, DOOR_Z + 0.45);
const mPath2 = makePath([M_END, V(0.05, 0, -0.75), V(0.1, 0, DOOR_Z + 0.05), M_IN]);
const mSim2 = simulate(mPath2, { tStart: 41.4, tEnd: 60, acc: 3.6, vmax: 2.0, dec: 3.4, ph0: 0.5 });
function miraState(t) {
  if (t < T.GRAB - 0.1) return { pos: M0.clone(), v: 0, a: 0, ph: 0, phase: 'idle' };
  if (t < T.GO - LEAD) { const st = stepState(M0, M_LEAD0, T.GRAB - 0.1, T.GO - LEAD - T.GRAB + 0.1, t); return { ...st, phase: 'step' }; }
  if (t < E1 + 0.2) { const m = mRun(t + LEAD); const s = Math.min(m.s, mRun(t).s + 0.22) + GAP; const tg = runPath.tan(Math.min(s, runPath.L)); const k = smooth((t - (E1 - 0.7)) / 0.9);
    const p = (s <= runPath.L ? runPath.at(s) : RUN_END.clone().addScaledVector(dirE, s - runPath.L)); const lf = V(tg.z, 0, -tg.x); p.addScaledVector(lf, 0.34);
    return { pos: p.lerp(M_END, k * 0.9), yaw: Math.atan2(tg.x, tg.z), v: m.v, a: m.a, ph: m.ph + 1.2, phase: 'run' }; }
  if (t < 41.4) return { pos: M_END.clone(), v: 0, a: 0, ph: 0, phase: 'stand' };
  const m = mSim2(t); return { pos: mPath2.at(m.s), yaw: mSim2.yaw(t), v: m.v, a: m.a, ph: m.ph, phase: 'door' };
}

// ================= BLICK-REGIE =================
// Ziele: Funktionen t → Weltpunkt. Übergänge mit Smoothstep, Dauer ≥ Winkel/2.2 rad/s.
const head = P => { P.root.updateMatrixWorld(true); return new THREE.Vector3().setFromMatrixPosition(P.head.matrixWorld); };
const gondolaPt = (G, dy = -3.6) => t => { return G.root.position.clone().add(V(0, dy, 0)); };
const fallPt = t => { G1.root.updateMatrixWorld(true); const p = new THREE.Vector3().setFromMatrixPosition(G1.cabin.matrixWorld).add(V(0, 1.2, 0)); if (t > T.SNAP + 1.1) p.y = Math.max(p.y, -5.5); return p; };
const LOOK = [
  [0, 0, () => V(-2.6, 0.75, -7.75), 0.0],                 // Hände
  [1.25, 0.55, () => head(guards[6]), 0.0],                // Wächter vor mir
  [3.45, 0.75, gondolaPt(G1), 0.35],                        // Gondel kommt aus dem Tunnel
  [8.6, 0.7, () => V(0.6, -0.4, 1.6), 0.5],                  // Abgrund
  [10.4, 0.65, () => head(ROCCO), 0.15],                   // Rocco grinst
  [12.25, 0.6, gondolaPt(G1, -4.2), 0.3],                  // offene Tür
  [T.TURN_MIRA, 1.5, () => M0.clone().add(V(0, 1.52, 0)), 0.05],              // Mira rechts
  [T.GRAB - 0.25, 1.75, () => runPath.at(Math.min(runPath.L, 2.6)).add(V(0, 1.55, 0)), 0.0],
  [T.GO + 0.25, 0.5, t => { const m = mRun(t); return runPath.at(Math.min(runPath.L, m.s + 2.2)).add(V(0, 1.45, 0)); }, 0.35],
  [E1 - 0.35, 0.5, () => head(KALLE), 0.05],               // Kalle stoppt mich
  [24.05, 0.6, gondolaPt(G1, -4.0), 0.12],                 // Gondel fährt ab
  [T.SNAP + 0.05, 0.35, fallPt, 0.25],                     // fällt
  [T.ROCCO_TURN, 1.3, () => head(ROCCO), 0.05],            // Rocco klatscht
  [33.9, 1.95, gondolaPt(G2), 0.25],                        // Gondel 2 kommt
  [T.RUTH_TURN, 1.6, () => head(RUTH), 0.12],              // Oma Ruth hinten
  [T.BACK_TURN, 1.5, () => head(MIRA), 0.05],              // Mira in der Tür
];
// hektische Seitenblicke
const GL = [[0, 0, 0]]; { let t = 3.6; while (t < T.CARD) { const amp = (t > 22 && t < 24) || (t > 31.5 && t < 33.4) || (t > 44.2) || (t > 15.2 && t < 19.2) ? 0.04 : 0.17 + r2() * 0.2; GL.push([t, (GL.length % 2 ? 1 : -1) * amp * (0.5 + r2() * 0.5), (r2() - 0.55) * 0.08 * (amp > 0.1 ? 1 : 0)]); t += 0.6 + r2() * 0.35; } }
function glanceAt(t) { let i = 0; while (i < GL.length - 1 && GL[i + 1][0] <= t) i++; const a = GL[Math.max(0, i - 1)], b = GL[i]; const k = smooth((t - b[0]) / 0.22); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }
function lookAt(t, camPos) {
  let i = 0; while (i < LOOK.length - 1 && LOOK[i + 1][0] <= t) i++;
  const ang = (L) => { const p = L[2](t); const dx = p.x - camPos.x, dz = p.z - camPos.z; return [Math.atan2(dx, dz), Math.atan2(p.y - camPos.y, Math.hypot(dx, dz)), L[3]]; };
  const [y1, p1, h1] = ang(LOOK[i]);
  if (i === 0) return [y1, p1, h1];
  const [y0, p0, h0] = ang(LOOK[i - 1]);
  const k = smooth((t - LOOK[i][0]) / LOOK[i][1]);
  return [lerpAng(y0, y1, k), lerp(p0, p1, k), lerp(h0, h1, k)];
}

// ================= LICHT AN DER KAMERA =================
camera.rotation.order = 'YXZ';
const eyeLight = new THREE.PointLight(0xffe8d0, 2.6, 8, 2); eyeLight.position.set(0.3, 0.35, 0.2); camera.add(eyeLight);
function setPerson(P, pos, yaw, st) { P.root.position.set(pos.x, groundY(pos), pos.z); P.root.rotation.set(0, yaw, 0); poseLoco(P, st); P.root.visible = true; }
const talking = (who, t) => DL.some(d => d[2] === who && t > d[0] + 0.05 && t < d[1] - 0.12) ? Math.abs(Math.sin(t * 13)) * 0.9 : 0;
const panicArms = (P, t, k, seed) => { for (const s of [-1, 1]) { P.arm[s].sh.rotation.x = lerp(P.arm[s].sh.rotation.x, -2.5 + 0.3 * Math.sin(t * 7 + seed + s), k); P.arm[s].sh.rotation.z = lerp(P.arm[s].sh.rotation.z, s * 0.35, k); P.arm[s].el.rotation.x = lerp(P.arm[s].el.rotation.x, -0.7, k); } };

// ================= OVERLAY =================
const popS = u => 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u);
const NAME = { ansage: null, mira: 'MIRA', kalle: 'KALLE', rocco: 'ROCCO', ruth: 'OMA RUTH' };
function overlay(ctx, t) {
  // Kicker
  if (t < 2.4) { ctx.save(); ctx.globalAlpha = 1 - smooth((t - 2.0) / 0.4); ctx.font = '900 44px Anton'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.fillStyle = '#ffd93b'; ctx.strokeStyle = '#000'; ctx.lineWidth = 9; ctx.strokeText('SPIEL 1 · TEIL 1', W / 2, 250); ctx.fillText('SPIEL 1 · TEIL 1', W / 2, 250); ctx.restore(); }
  // Anzeige oben: wie viele Gondeln? (niemand weiß es)
  if (t > 5.6) {
    const txt = t < T.SNAP + 0.3 ? 'GONDELN ÜBRIG:  ?' : 'GONDELN ÜBRIG:  ?';
    const red = t > T.SNAP && t < T.SNAP + 2.5 ? Math.abs(Math.sin((t - T.SNAP) * 7)) : 0;
    ctx.save(); ctx.globalAlpha = smooth((t - 5.6) / 0.3); ctx.font = '900 50px Montserrat'; const w = ctx.measureText(txt).width + 80; const x = (W - w) / 2, y = 190;
    ctx.fillStyle = red > 0.5 ? 'rgba(225,30,40,0.94)' : 'rgba(255,255,255,0.93)'; ctx.strokeStyle = red > 0.5 ? '#ffd0d0' : '#2a2440'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(x, y, w, 88, 44); ctx.fill(); ctx.stroke();
    ctx.fillStyle = red > 0.5 ? '#fff' : '#2a2440'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + 47); ctx.restore();
  }
  // Untertitel (ruhiger Pop)
  for (const [a, b, who, s1, s2] of DL) if (t >= a && t < b) {
    const u = t - a; const sc = popS(u); const al = Math.min(1, u / 0.07) * (1 - smooth((t - b + 0.08) / 0.08));
    ctx.save(); ctx.globalAlpha = al; ctx.translate(W / 2, 1390); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '900 76px Montserrat';
    let w1 = ctx.measureText(s1).width, w2 = ctx.measureText(s2).width; const two = w1 + w2 + 20 > 940;
    if (two && Math.max(w1, w2) > 960) { const f = 960 / Math.max(w1, w2); ctx.scale(f, f); }
    const lines = two ? [[s1, '#ffffff', -50], [s2, '#ffc61a', 50]] : [[s1 + ' ' + s2, null, 0]];
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 14;
    for (const [s, c, dy] of lines) {
      if (c) { ctx.lineWidth = 15; ctx.strokeStyle = '#000'; ctx.strokeText(s, 0, dy); ctx.shadowBlur = 0; ctx.fillStyle = c; ctx.fillText(s, 0, dy); ctx.shadowBlur = 14; }
      else { const wa = ctx.measureText(s1 + ' ').width, wb = ctx.measureText(s2).width; let x = -(wa + wb) / 2; for (const [ss, cc] of [[s1 + ' ', '#ffffff'], [s2, '#ffc61a']]) { const ww = ctx.measureText(ss).width; ctx.lineWidth = 15; ctx.strokeStyle = '#000'; ctx.strokeText(ss, x + ww / 2, 0); ctx.shadowBlur = 0; ctx.fillStyle = cc; ctx.fillText(ss, x + ww / 2, 0); ctx.shadowBlur = 14; x += ww; } }
    }
    // Sprecher-Label klein darüber
    if (who === 'ansage') { ctx.shadowBlur = 0; ctx.font = '800 30px Montserrat'; ctx.fillStyle = 'rgba(255,217,59,0.95)'; ctx.fillText('🔔  DURCHSAGE', 0, two ? -125 : -78); }
    ctx.restore();
  }
}
const nameTagPos = { mira: () => head(MIRA), kalle: () => head(KALLE), rocco: () => head(ROCCO), ruth: () => head(RUTH) };
function nameTags(ctx, t) {
  for (const [a, b, who, nm, nr] of TAGS) if (t >= a && t < b) {
    const p = nameTagPos[who]().add(V(0, 0.42, 0)); const q = p.clone().project(camera); if (q.z > 1) continue;
    const x = (q.x * 0.5 + 0.5) * W, y = (-q.y * 0.5 + 0.5) * H; if (x < 80 || x > W - 80 || y < 300 || y > H - 400) continue;
    const u = t - a; const al = Math.min(1, u / 0.12) * (1 - smooth((t - b + 0.25) / 0.25)); const sc = popS(u);
    ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 46px Anton'; const w = ctx.measureText(nm).width; ctx.font = '800 30px Montserrat'; const w2 = ctx.measureText(nr).width; const tw = w + w2 + 70;
    ctx.fillStyle = 'rgba(20,18,30,0.82)'; ctx.beginPath(); ctx.roundRect(-tw / 2, -36, tw, 72, 36); ctx.fill(); ctx.strokeStyle = who === 'rocco' ? '#ff4a3d' : '#ffd93b'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 46px Anton'; ctx.fillText(nm, -tw / 2 + 25 + w / 2, 2); ctx.fillStyle = who === 'rocco' ? '#ff8a80' : '#ffd93b'; ctx.font = '800 30px Montserrat'; ctx.fillText(nr, tw / 2 - 25 - w2 / 2, 3);
    ctx.beginPath(); ctx.moveTo(-12, 36); ctx.lineTo(12, 36); ctx.lineTo(0, 52); ctx.closePath(); ctx.fillStyle = 'rgba(20,18,30,0.82)'; ctx.fill();
    ctx.restore();
  }
}
const VOTE = window.VOTE || { kicker: 'Deine Entscheidung', title: ['Würdest du', 'eher …'], A: ['Sofort einsteigen', 'mit Mira – sicherer Platz'], B: ['Auf Oma Ruth warten', 'vielleicht kommt keine mehr'] };
let frozen = null;
function endCard(ctx, t) {
  const T_CARD = T.CARD; const k = smooth((t - T_CARD) / 0.3);
  if (!frozen) { frozen = document.createElement('canvas'); frozen.width = W; frozen.height = H; frozen.getContext('2d').drawImage(ctx.canvas, 0, 0); }
  ctx.save();
  ctx.filter = `blur(${10 * k}px) brightness(${1 - 0.55 * k}) saturate(${1 - 0.4 * k})`; ctx.drawImage(frozen, 0, 0); ctx.filter = 'none';
  ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = '700 38px Montserrat'; ctx.fillStyle = 'rgba(210,210,215,0.85)'; ctx.fillText(VOTE.kicker, W / 2, 360);
  ctx.font = '900 118px Anton'; ctx.lineWidth = 16; ctx.strokeStyle = '#000';
  [[VOTE.title[0], 470, '#ffffff'], [VOTE.title[1], 590, '#ffc61a']].forEach(([s, y, c]) => { ctx.strokeText(s, W / 2, y); ctx.fillStyle = c; ctx.fillText(s, W / 2, y); });
  const cards = [['A', VOTE.A, ['#ff4a3d', '#d4001a'], '#ffffff'], ['B', VOTE.B, ['#7fe3ff', '#3a7bff'], '#04163a']];
  cards.forEach(([L, [t1, t2], [c1, c2], ink], i) => {
    const kk = smooth((t - T_CARD - 0.2 - i * 0.15) / 0.35);
    const x = 70 + (1 - kk) * (i ? 300 : -300), y = 720 + i * 300, w = W - 140, h = 240;
    ctx.save(); ctx.globalAlpha = k * kk;
    ctx.shadowColor = c2; ctx.shadowBlur = 44;
    const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, 40); ctx.fill(); ctx.shadowBlur = 0;
    const sh = (t * 0.6 + i * 0.5) % 2.2 - 0.6; const gg = ctx.createLinearGradient(x + sh * w - 120, y, x + sh * w + 120, y + h); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,0.28)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 40); ctx.clip(); ctx.fillStyle = gg; ctx.fillRect(x, y, w, h); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(x, y, w, h, 40); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.roundRect(x + 30, y + 30, 180, 180, 30); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 150px Anton'; ctx.fillText(L, x + 120, y + 124);
    ctx.textAlign = 'left'; ctx.fillStyle = ink; let fs = 64; ctx.font = `900 ${fs}px Anton`;
    while (ctx.measureText(t1.toUpperCase()).width > w - 280 && fs > 40) { fs -= 2; ctx.font = `900 ${fs}px Anton`; }
    ctx.fillText(t1.toUpperCase(), x + 245, y + 95);
    ctx.font = '800 40px Montserrat'; ctx.globalAlpha = k * kk * 0.92; ctx.fillText(t2, x + 245, y + 165);
    ctx.restore();
  });
  const ko = smooth((t - T_CARD - 0.5) / 0.25); ctx.save(); ctx.globalAlpha = k * ko; ctx.translate(W / 2, 990); ctx.scale(0.6 + 0.4 * ko, 0.6 + 0.4 * ko);
  ctx.fillStyle = '#111'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 64, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = '900 32px Montserrat'; ctx.fillText('ODER', 0, 2); ctx.restore();
  ctx.globalAlpha = k * smooth((t - T_CARD - 0.8) / 0.3); ctx.font = '700 40px Montserrat'; ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillText('Schreib es in die Kommentare.', W / 2, 1335);
  ctx.restore();
}

// ================= FRAME =================
export function applyFrame(t, pre = false) {
  const tc = Math.min(t, T.CARD);
  placeGondola(G1, tc, 1); placeGondola(G2, tc, 2);
  if (tc > T.SNAP) cableWhip(0.9 * Math.exp(-(tc - T.SNAP) * 1.1), tc, G1.root.position.z); else if (t > 0 && window.__whip) { cableWhip(0, 0, 0); }
  window.__whip = tc > T.SNAP;

  // Wächter am Rand + der vor mir
  GUARD_POS.forEach(([x, z], k) => { const p = V(x, 0, z); setPerson(guards[k], p, yawTo(p, V(0, 0, -4)), { v: 0, t: tc, seed: k * 3, look: noise(tc, 0.35, k) * 0.5 }); });
  { const s = guardSim(tc); const p = guardPath.at(s.s); let y = s.moving ? guardSim.yaw(tc) : yawTo(p, ME0); if (tc < 3.05) y = yawTo(p, ME0); setPerson(guards[6], p, y, { v: s.v, a: s.a, ph: s.ph, t: tc, seed: 5, nod: tc < 3.0 ? 0.12 : 0, look: tc < 3.0 ? -0.08 : 0 }); }

  // --- Ich ---
  const me = meState(tc);
  const camPos0 = V(me.pos.x, 1.62, me.pos.z);
  const [ly, lp, hect] = lookAt(tc, camPos0);
  const [gy, gp] = glanceAt(tc);
  const runK = tc > T.GO && tc < E1 ? 1 : 0;
  let yaw = ly + gy * hect / 0.3 * 0.6 + noise(tc, 0.7, 2) * 0.012;
  let pitch = lp + gp * hect + noise(tc, 1.1, 8) * 0.01;
  
  pitch = THREE.MathUtils.clamp(pitch, -1.05, 0.6);
  // Erschrecken beim Ruck und beim Absturz: Kamera zuckt zurück
  const jolt = (tc > T.LURCH ? 0.05 * Math.exp(-(tc - T.LURCH) * 5) * Math.sin((tc - T.LURCH) * 30) : 0) + (tc > T.SNAP ? 0.07 * Math.exp(-(tc - T.SNAP) * 4) * Math.sin((tc - T.SNAP) * 26) : 0);
  const bob = egoBob(me.v, me.ph, me.a, tc);
  const right = V(-Math.cos(yaw), 0, Math.sin(yaw));
  const fwd = V(Math.sin(yaw), 0, Math.cos(yaw));
  const recoil = tc > T.SNAP ? -0.12 * smooth((tc - T.SNAP) / 0.35) * (1 - smooth((tc - T.SNAP - 2.2) / 1.2)) : 0;
  const camPos = camPos0.clone().add(V(0, bob.up, 0)).addScaledVector(right, bob.side).addScaledVector(fwd, recoil);
  camera.position.copy(camPos);
  camera.rotation.set(pitch - bob.pitch + jolt, yaw + Math.PI, bob.roll + jolt * 0.4);
  camera.fov = 72 + bob.fovAdd; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);

  // Julian (Spiegelbild): steht genau, wo ich stehe
  setPerson(JULIAN, me.pos, yaw, { v: 0, t: tc, seed: 4, nod: -0.4 * (tc < 1.4 ? 1 : 0) });
  for (const s of [-1, 1]) { JULIAN.arm[s].sh.rotation.x = tc < 2.8 ? -0.9 : JULIAN.arm[s].sh.rotation.x; JULIAN.arm[s].el.rotation.x = tc < 2.8 ? -1.3 : JULIAN.arm[s].el.rotation.x; }

  // --- Mira ---
  const ms = miraState(tc);
  let myaw, mlook = 0;
  if (ms.phase === 'idle') { myaw = tc < T.TURN_MIRA ? yawTo(M0, V(0.3, 0, 1.6)) + noise(tc, 0.6, 1) * 0.3 : lerpAng(yawTo(M0, V(0.3, 0, 1.6)), yawTo(M0, camPos), smooth((tc - T.TURN_MIRA - 0.3) / 0.7)); mlook = tc < T.TURN_MIRA ? noise(tc, 1.8, 3) * 0.5 : 0; }
  else if (ms.phase === 'step') { myaw = lerpAng(yawTo(M0, camPos), Math.atan2(dir0.x, dir0.z), smooth((tc - T.GRAB) / 0.5)); }
  else if (ms.phase === 'run') { myaw = ms.yaw; mlook = 0.5 + noise(tc, 1.6, 2) * 0.2; if (tc > E1 - 0.3) { myaw = lerpAng(ms.yaw, yawTo(ms.pos, G1.root.position), smooth((tc - E1 + 0.3) / 0.6)); mlook = 0.4 * (1 - smooth((tc - E1) / 0.5)); } }
  else if (ms.phase === 'stand') { myaw = yawTo(ms.pos, tc < T.SNAP + 2.5 ? G1.root.position.clone().setY(0) : tc < T.ROCCO_TURN + 2.5 ? ROCCO.root.position : G2.root.position); if (tc > 33.0 && tc < 36) myaw = lerpAng(myaw, yawTo(ms.pos, camPos), 0.7 * (1 - smooth((tc - 35.2) / 0.8))); mlook = noise(tc, 1.2, 5) * 0.25; }
  else { myaw = ms.v > 0.25 ? ms.yaw : lerpAng(mSim2.yaw(tc), yawTo(ms.pos, camPos), smooth((tc - mSim2.stopTime + 0.25) / 0.6)); }
  setPerson(MIRA, ms.pos, myaw, { v: ms.v, a: ms.a, ph: ms.ph, t: tc, seed: 1, brow: 0.95, look: mlook, mouth: talking('mira', tc) });
  // Hand halten: ihre rechte Hand in meiner linken (Griff → bis nach dem Absturz)
  const HOLD0 = T.GRAB + 0.25, HOLD1 = 33.0;
  const grabK = smooth((tc - HOLD0) / 0.35) * (1 - smooth((tc - HOLD1) / 0.35));
  const w = smooth(me.v / 0.8), rr = smooth((me.v - 1.6) / 3.2);
  if (grabK > 0.01) {
    MIRA.root.updateMatrixWorld(true);
    const sR = new THREE.Vector3().setFromMatrixPosition(MIRA.arm[-1].sh.matrixWorld);
    const myShW = camera.localToWorld(V(-0.22, -0.32, 0.05));
    const meet = sR.clone().lerp(myShW, 0.46).add(V(0, -0.16, 0));
    const herRight = V(-Math.cos(myaw), 0, Math.sin(myaw));
    reachArm(MIRA, -1, sR.clone().add(V(0, -0.55, 0)).lerp(meet.clone().add(V(0, 0.02, 0)), grabK), V(0, -1, 0).addScaledVector(herRight, 0.6).normalize());
    const meetC = camera.worldToLocal(meet.clone());
    meetC.z = Math.min(meetC.z, -0.3); meetC.y = Math.max(meetC.y, -0.62);
    egoArm(ego[-1], true, V(-0.22, -0.32, 0.05), V(-0.25, -0.75, -0.3).lerp(meetC, grabK), V(-0.5, -1, 0.1).normalize(), 0.75, -0.4);
  } else if (tc < 2.9) { // Anfang: Hände hochnehmen und ansehen
    const up = smooth(tc / 0.4) * (1 - smooth((tc - 2.35) / 0.5));
    for (const s of [-1, 1]) egoArm(ego[s], up > 0.02, V(s * 0.22, -0.32, 0.05), V(s * 0.24, -0.95, -0.2).lerp(V(s * 0.13, -0.13 + 0.01 * Math.sin(tc * 2 + s), -0.5), up), V(s * 0.6, -1, 0.2).normalize(), 0.35 + 0.15 * Math.sin(tc * 1.3 + s), s * 0.9);
  } else if (ms.phase === 'door' && tc > mSim2.stopTime + 0.2) { // Mira streckt mir die Hand hin, ich greife zu
    const k2 = smooth((tc - mSim2.stopTime - 0.2) / 0.5);
    MIRA.root.updateMatrixWorld(true); reachArm(MIRA, -1, new THREE.Vector3().setFromMatrixPosition(MIRA.arm[-1].sh.matrixWorld).add(V(0, -0.55, 0)).lerp(camera.localToWorld(V(-0.05, -0.28, -0.75)), k2), V(0, -1, 0));
    const kk = smooth((tc - 44.9) / 0.5); egoArm(ego[-1], kk > 0.02, V(-0.22, -0.32, 0.05), V(-0.25, -0.9, -0.25).lerp(V(-0.08, -0.3, -0.58), kk), V(-0.5, -1, 0.1).normalize(), 0.5, -0.2);
  } else if (w > 0.05) { const sw = Math.sin(me.ph); egoArm(ego[-1], true, V(-0.22, -0.32, 0.05), V(-0.2 - 0.04 * rr, -0.5 + 0.1 * rr * Math.max(0, sw) - (1 - w) * 0.3, -0.3 - 0.2 * sw * (0.4 + rr)), V(0, -1, 0), 0.85, 0); }
  else egoArm(ego[-1], false);
  if (tc >= 2.9 || grabK > 0.01) { if (w > 0.05) { const sw = Math.sin(me.ph + Math.PI); egoArm(ego[1], true, V(0.22, -0.32, 0.05), V(0.2 + 0.04 * rr, -0.5 + 0.1 * rr * Math.max(0, sw) - (1 - w) * 0.3, -0.3 - 0.2 * sw * (0.4 + rr)), V(0, -1, 0), 0.85, 0); } else egoArm(ego[1], false); }

  // --- Kalle: läuft zur Tür, dreht sich zu mir, hält den Arm vor mich, tritt zur Seite ---
  { let p, y, st = { v: 0, a: 0, ph: 0 };
    if (tc < T.KALLE_ASIDE) { const s = kSim(tc); p = kPath.at(s.s); st = s; y = s.moving ? kSim.yaw(tc) : yawTo(p, G1.root.position); if (tc < T.BOARD0 + 0.6) y = yawTo(p, V(0.5, 0, 1.6)) + noise(tc, 0.5, 7) * 0.3; if (tc > E1 - 0.9) y = lerpAng(y, yawTo(p, camPos), smooth((tc - E1 + 0.9) / 0.6)); }
    else { const ss = stepState(K1, K2, T.KALLE_ASIDE, 1.0, tc); p = ss.pos; st = ss; y = ss.moving ? yawTo(K1, K2) : yawTo(p, tc < T.SNAP + 3 ? G1.root.position : tc < 37 ? ROCCO.root.position : G2.root.position); if (tc > T.KALLE_ASIDE + 1.0 && tc < T.KALLE_ASIDE + 2.0) y = lerpAng(yawTo(K1, K2), y, smooth((tc - T.KALLE_ASIDE - 0.8) / 0.6)); }
    setPerson(KALLE, p, y, { ...st, t: tc, seed: 3, brow: 0.8, mouth: talking('kalle', tc), look: tc > 24.9 && tc < T.SNAP ? 0.2 : 0 });
    const armK = smooth((tc - (E1 - 0.6)) / 0.4) * (1 - smooth((tc - T.KALLE_ASIDE - 0.05) / 0.4));
    if (armK > 0.01) { KALLE.root.updateMatrixWorld(true); const sh = new THREE.Vector3().setFromMatrixPosition(KALLE.arm[1].sh.matrixWorld); reachArm(KALLE, 1, sh.clone().add(V(0, -0.6, 0)).lerp(camera.localToWorld(V(0.05, -0.38, -0.62)), armK * 0.85), V(0, -1, 0)); }
    if (tc > T.SNAP && tc < T.SNAP + 2.5) panicArms(KALLE, tc, 0.0, 3);
  }

  // --- Rocco + Bulle ---
  { let p, y, st;
    if (tc < 36.9) { const s = rSim(tc); p = rPath.at(s.s); st = s; y = s.moving ? rSim.yaw(tc) : yawTo(p, tc < 23 ? G1.root.position : tc < T.ROCCO_TURN - 0.2 ? G1.root.position : camPos); if (tc < 16.2) y = lerpAng(yawTo(p, V(0, 0, 1.5)), yawTo(p, camPos), tc > 10.1 && tc < 13.2 ? smooth((tc - 10.1) / 0.5) * (1 - smooth((tc - 12.7) / 0.5)) : 0); if (tc > T.ROCCO_TURN - 0.4 && tc < 36.9) y = lerpAng(yawTo(p, G1.root.position), yawTo(p, camPos), smooth((tc - T.ROCCO_TURN + 0.4) / 0.5)); }
    else if (tc < T.G2_OPEN + 0.45) { const s = r2Sim(tc); p = r2Path.at(s.s); st = s; y = s.moving ? r2Sim.yaw(tc) : yawTo(p, G2.root.position.clone().setY(0)); }
    else { const s = r3Sim(tc); p = r3Path.at(s.s); st = s; y = s.moving ? r3Sim.yaw(tc) : lerpAng(r3Sim.yaw(tc), yawTo(p, camPos), smooth((tc - r3Sim.stopTime) / 0.6)); }
    const grin = (tc > 10.5 && tc < 12.8) || (tc > T.ROCCO_TURN && tc < 34.2) || tc > 42.5;
    setPerson(ROCCO, p, y, { ...st, t: tc, seed: 8, brow: grin ? 0.1 : 0.4, mouth: talking('rocco', tc) + (grin ? 0.35 : 0), eyeX: 0 });
    // Klatschen
    const clapK = smooth((tc - T.ROCCO_TURN + 0.1) / 0.3) * (1 - smooth((tc - 33.9) / 0.3));
    if (clapK > 0.01) { ROCCO.root.updateMatrixWorld(true); const c = new THREE.Vector3().setFromMatrixPosition(ROCCO.spine.matrixWorld).add(V(0, 0.1, 0)).addScaledVector(V(Math.sin(y), 0, Math.cos(y)), 0.4); const gap = 0.06 + 0.12 * Math.abs(Math.sin(tc * 6.5)); const rgt = V(-Math.cos(y), 0, Math.sin(y)); for (const s of [-1, 1]) { const sh = new THREE.Vector3().setFromMatrixPosition(ROCCO.arm[s].sh.matrixWorld); reachArm(ROCCO, s, sh.clone().add(V(0, -0.6, 0)).lerp(c.clone().addScaledVector(rgt, -s * gap), clapK), V(0, -1, 0).addScaledVector(rgt, -s * 0.8).normalize()); } }
    if (tc > 10.7 && tc < 12.8) { const k = smooth((tc - 10.8) / 0.3) * (1 - smooth((tc - 12.4) / 0.3)); ROCCO.root.updateMatrixWorld(true); const c = new THREE.Vector3().setFromMatrixPosition(ROCCO.spine.matrixWorld).add(V(0, 0.3, 0)).addScaledVector(V(Math.sin(y), 0, Math.cos(y)), 0.3); for (const s of [-1, 1]) { const sh = new THREE.Vector3().setFromMatrixPosition(ROCCO.arm[s].sh.matrixWorld); reachArm(ROCCO, s, sh.clone().add(V(0, -0.6, 0)).lerp(c, k), V(0, -1, 0)); } } // Fingerknacken
  }
  { let p, y, st;
    if (tc < 37.2) { const s = bSim(tc); p = bPath.at(s.s); st = s; y = s.moving ? bSim.yaw(tc) : yawTo(p, tc < T.SNAP + 2 ? G1.root.position : camPos); if (tc < 16.5) y = yawTo(p, V(0, 0, 1.5)) + noise(tc, 0.4, 3) * 0.2; }
    else if (tc < T.G2_OPEN + 0.85) { const s = b2Sim(tc); p = b2Path.at(s.s); st = s; y = s.moving ? b2Sim.yaw(tc) : yawTo(p, G2.root.position.clone().setY(0)); }
    else { const s = b3Sim(tc); p = b3Path.at(s.s); st = s; y = s.moving ? b3Sim.yaw(tc) : lerpAng(b3Sim.yaw(tc), yawTo(p, camPos), smooth((tc - b3Sim.stopTime) / 0.6)); }
    setPerson(BULLE, p, y, { ...st, t: tc, seed: 9, brow: 0.2, look: 0 }); }

  // --- Oma Ruth ---
  { const s = ruthSim(tc); const p = ruthPath.at(s.s); let y = s.moving ? ruthSim.yaw(tc) : yawTo(p, tc < 39 ? G1.root.position.clone().setY(0) : camPos);
    setPerson(RUTH, p, y, { v: s.v * 1.5, a: 0, ph: s.ph, t: tc, seed: 11, brow: 1, lean: 0.22, mouth: talking('ruth', tc), look: 0 });
    if (tc > 40.9) { const k = smooth((tc - 40.9) / 0.4); RUTH.root.updateMatrixWorld(true); const sh = new THREE.Vector3().setFromMatrixPosition(RUTH.arm[1].sh.matrixWorld); reachArm(RUTH, 1, sh.clone().add(V(0, -0.55, 0)).lerp(sh.clone().add(V(0, 0.1, 0)).addScaledVector(V(Math.sin(y), 0, Math.cos(y)), 0.5), k), V(0, -1, 0)); } }

  // --- Menge ---
  for (const c of crowd) {
    const s = c.sim(tc); let p, y;
    if (c.board && tc >= T.G1_DEP) { // in der Kabine
      if (c.P.root.parent !== G1.cabin) G1.cabin.add(c.P.root);
      const ly = Math.PI + (c.seed - 5) * 0.12;
      c.P.root.position.set(c.slot[0], CAB.FLOOR, c.slot[1]); c.P.root.rotation.set(0, ly, 0); c.P.root.visible = true;
      poseLoco(c.P, { v: 0, t: tc, seed: c.seed, brow: 1, look: noise(tc, 1.5, c.seed) * 0.6 });
      if (tc > T.LURCH) panicArms(c.P, tc, smooth((tc - T.LURCH) / 0.25), c.seed);
      continue;
    }
    if (c.P.root.parent !== scene) scene.add(c.P.root);
    if (!s.moving && s.s < 0.01) { p = c.st; y = yawTo(p, V(0, 0, 1.5)) + noise(tc, 0.3, c.seed) * 0.4; }
    else { p = c.sim.path.at(s.s); y = s.moving ? c.sim.yaw(tc) : yawTo(p, c.board ? V(0, 0, -4) : G1.root.position.clone().setY(0)); }
    let st = { v: s.v, a: s.a, ph: s.ph };
    if (!c.board && tc > T.SNAP + 0.1) { const bs = stepState(c.edge, c.edge.clone().add(c.back), T.SNAP + 0.15 + c.seed * 0.03, 0.7, tc); p = bs.pos; st = bs; y = yawTo(p, V(c.edge.x * 0.3, 0, 6)); }
    if (p.distanceTo(camPos.clone().setY(0)) < 0.55) { c.P.root.visible = false; continue; }
    setPerson(c.P, p, y, { ...st, t: tc, seed: c.seed, look: s.moving ? noise(tc, 1.4, c.seed) * 0.3 : noise(tc, 0.8, c.seed) * 0.6, brow: 0.8, mouth: tc > T.SNAP && tc < T.SNAP + 2 ? 0.8 : 0 });
    if (!c.board && tc > T.SNAP && tc < T.SNAP + 3.5) { const k = smooth((tc - T.SNAP) / 0.3) * (1 - smooth((tc - T.SNAP - 2.6) / 0.8)); for (const sd of [-1, 1]) { c.P.arm[sd].sh.rotation.x = lerp(c.P.arm[sd].sh.rotation.x, -1.9, k); c.P.arm[sd].el.rotation.x = lerp(c.P.arm[sd].el.rotation.x, -2.0, k); } }
  }

  // Spiegelhelm aktualisieren (nur solange er im Bild ist)
  if (tc < 3.6 && !pre) {
    guards[6].root.updateMatrixWorld(true); cubeCam.position.setFromMatrixPosition(guards[6].visor.matrixWorld);
    ego[-1].g.visible = ego[1].g.visible = false; const ev = [ego[-1].g.visible, ego[1].g.visible];
    guards[6].visor.visible = false; JULIAN.root.visible = true; cubeCam.update(renderer, scene); guards[6].visor.visible = true;
  }
  JULIAN.root.visible = tc < 3.6;
}

// Ego-Hände wieder sichtbar machen nach dem Würfel-Render: egoArm setzt visible bei jedem Frame neu → nach applyFrame erneut setzen
const out = document.createElement('canvas'); out.width = W; out.height = H; const octx = out.getContext('2d');
window.renderAt = async (t, q = 0.92) => {
  applyFrame(t, true); applyFrame(t);
  // Hände nach dem Würfel-Render wiederherstellen
  if (t < 3.6) { applyHands(t); }
  composer.render();
  octx.filter = 'contrast(1.12) saturate(0.88)'; octx.drawImage(renderer.domElement, 0, 0, W, H); octx.filter = 'none';
  const vg = octx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  if (t < 0.35) { octx.fillStyle = `rgba(0,0,0,${1 - smooth(t / 0.35)})`; octx.fillRect(0, 0, W, H); }
  if (t < T.CARD) { overlay(octx, t); nameTags(octx, t); frozen = null; } else endCard(octx, t);
  return out.toDataURL('image/jpeg', q);
};
function applyHands(t) { const up = smooth(t / 0.4) * (1 - smooth((t - 2.35) / 0.5)); for (const s of [-1, 1]) egoArm(ego[s], up > 0.02, V(s * 0.22, -0.32, 0.05), V(s * 0.24, -0.95, -0.2).lerp(V(s * 0.13, -0.13 + 0.01 * Math.sin(t * 2 + s), -0.5), up), V(s * 0.6, -1, 0.2).normalize(), 0.35 + 0.15 * Math.sin(t * 1.3 + s), s * 0.9); }
window.TIMES = { VO, VOTE_VO, DL: DL.map(d => [d[0], d[1], d[2]]), ...T, E1, RWAIT, END, mira2Stop: mSim2.stopTime, ruthStop: ruthSim.stopTime, r3Stop: r3Sim.stopTime, b3Stop: b3Sim.stopTime, kStop: kSim.stopTime, boardLast: Math.max(...crowd.filter(c => c.board).map(c => c.sim.stopTime)) };
window.traceAt = t => { applyFrame(t, true); applyFrame(t); const q = camera.quaternion; return [camera.position.x, camera.position.y, camera.position.z, q.x, q.y, q.z, q.w]; };
window.VIDEO_READY = true;
window.dbgAt = t => { window.traceAt(t); const f = v => v.toArray().map(x => x.toFixed(2)).join(','); return `cam ${f(camera.position)} | mira ${f(MIRA.root.position)} | rocco ${f(ROCCO.root.position)} | ruth ${f(RUTH.root.position)} | kalle ${f(KALLE.root.position)}`; };
