// Spiel 1 „Die Gondel“ – Teil 1 (Fassung 2: schnelles Pacing). EINE durchgehende Einstellung aus Julians Sicht.
import { THREE, scene, camera, renderer, composer, W, H, SS, DOCK, CABLE_Y, CAB, rnd, enableShadows, makeGondola, cableY, cableWhip } from './world.js';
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
const DOOR_Z = DOCK.z - CAB.CD / 2 - 0.08;
const inCab = p => p.z > DOOR_Z - 0.05 && p.z < DOCK.z + CAB.CD / 2 && Math.abs(p.x) < CAB.CW / 2;
const groundY = p => inCab(p) ? CAB.FLOOR : 0;
const slotW = (lx, lz) => V(lx, 0, DOCK.z + lz);
const pulse = (t, a, b, fi = 0.3, fo = 0.3) => smooth((t - a) / fi) * (1 - smooth((t - b) / fo));

// ================= ZEITPLAN =================
const T = {
  GONG1: 0.0, G1_IN0: 0.9, G1_IN1: 6.6, G1_OPEN: 7.1, RUSH: 8.9,
  TURN_MIRA: 9.85, GRAB: 12.7, GO: 13.5,
  G1_CLOSE: 17.9, G1_DEP: 18.6, LURCH: 21.1, SNAP: 22.0,
  ROCCO_TURN: 28.6, GONG2: 31.3, G2_IN0: 30.8, G2_IN1: 34.9, G2_OPEN: 35.3, RB_GO: 32.7,
  VRUN: 32.9, KICK: 35.55, R_TO_MIRA: 36.05, GRAB2: 37.6, PULL: 38.05,
  RUTH_GO: 37.4, RUTH_TURN: 40.3, BACK_TURN: 43.7, STEP: 44.5,
  CARD: 47.7, KALLE_ASIDE: 18.7,
};
T.IMPACT = T.SNAP + 2.6; T.VFALL = T.KICK + 0.42; T.VIMPACT = T.VFALL + 2.3;
const VO = { ansage1: 0.35, mira1: 10.55, kalle: 15.85, mira3: 25.3, rocco: 28.5, ansage2: 31.55, omg: T.KICK + 0.5, rocco2: 37.0, mira4: 37.8, ruth2: 40.4, mira2: 45.0, frage2: T.CARD + 0.2 };
const END = VO.frage2 + 6.64 + 0.3;
window.DURATION = END;
// Untertitel: 2–4 Wörter, Zeiten aus den ElevenLabs-Wortzeiten (relativ zur Datei). *Wort* = gelb
const WORDS = {
  ansage1: [['Spiel eins:', 0.161, 1.201], ['Die *Gondel.*', 1.441, 2.441], ['Jede Gondel bringt euch', 2.801, 3.841], ['auf die andere *Seite.*', 3.921, 5.161], ['Wie viele *Gondeln* kommen,', 5.441, 6.721], ['wissen nur *wir.*', 6.828, 8.001], ['Wer zurückbleibt,', 8.081, 9.121], ['*scheidet aus.*', 9.201, 10.161]],
  mira1: [['*Julian!*', 0.08, 0.68], ['Wir müssen die', 0.88, 1.36], ['*erste Gondel* kriegen!', 1.44, 2.6], ['Wenn keine mehr kommt,', 2.64, 3.48], ["war's das mit *uns!*", 3.52, 4.64]],
  kalle: [['Warte, Kleiner.', 0.16, 1.12], ['Die ist *zu voll.*', 1.36, 2.56]],
  mira3: [['*Julian...*', 0.24, 1.2], ['das hätten wir', 1.52, 2.32], ['*sein können.*', 2.44, 3.2]],
  rocco: [['Danke fürs *Testen.*', 0.96, 2.56]],
  ansage2: [['*Zwölf* Spieler –', 0.161, 1.487], ['*ausgeschieden.*', 1.527, 2.647]],
  omg: [['*Oh mein Gott!*', 0.16, 1.52]],
  rocco2: [['Du kommst mit,', 0.08, 1.08], ['*Süße.*', 1.2, 2.0]],
  mira4: [['*Lass mich los!*', 0.16, 1.48], ['*Julian!*', 1.68, 2.72]],
  ruth2: [['*Schätzchen,*', 0.24, 1.0], ['wartet auf mich!', 1.2, 2.2], ['Ich muss *mitkommen!*', 2.4, 3.76]],
  mira2: [['*Julian,*', 0.16, 0.8], ['jetzt oder *nie!*', 0.96, 2.48]],
};
const WHO = { ansage1: 'ansage', ansage2: 'ansage', mira1: 'mira', mira2: 'mira', mira3: 'mira', mira4: 'mira', kalle: 'kalle', rocco: 'rocco', rocco2: 'rocco', ruth2: 'ruth', omg: 'crowd' };
const CAPS = []; for (const [k, ws] of Object.entries(WORDS)) ws.forEach(([txt, a, b], i) => { const st = VO[k] + a - 0.04; const nx = ws[i + 1] ? VO[k] + ws[i + 1][1] - 0.04 : VO[k] + b + 0.3; CAPS.push([st, Math.min(nx, VO[k] + b + 0.45), WHO[k], txt]); });
const DL = Object.entries(WORDS).map(([k, ws]) => [VO[k] + ws[0][1], VO[k] + ws[ws.length - 1][2], WHO[k], k]);
window.VOICE_LINES = DL.map(d => ({ k: d[3], who: d[2], a: d[0], b: d[1] }));
const TAGS = [[8.45, 10.0, 'rocco', 'ROCCO', '017'], [10.9, 12.6, 'mira', 'MIRA', '342'], [16.0, 18.0, 'kalle', 'KALLE', '205'], [41.8, 43.6, 'ruth', 'OMA RUTH', '402']];
window.VOTE = { kicker: 'Deine Entscheidung', title: ['Würdest du', 'eher …'], A: ['Mira hinterher', 'in die Gondel springen'], B: ['Bei Oma Ruth bleiben', 'auf die nächste warten'], popA: 0.9, popB: 3.26 };

// ================= ORTE =================
const ME0 = V(-2.6, 0, -8.2), RUN_END = V(-0.45, 0, -2.75), ME2 = V(-0.35, 0, -1.75);
const M0 = V(-3.6, 0, -7.35);
const K0 = V(-4.1, 0, -5.3), K1 = V(-0.25, 0, -1.3), K2 = V(-2.25, 0, -1.15);
const R0 = V(1.6, 0, -6.0), R1 = V(2.6, 0, -2.1), B0 = V(2.5, 0, -6.7), B1 = V(3.4, 0, -2.8);
const RUTH0 = V(-3.3, 0, -9.9), RUTH1 = V(-2.05, 0, -5.5);

// ================= GONDELN =================
const G1 = makeGondola(0xff4a4f, '1');
const G2 = makeGondola(0x3db8ff, '2');
const railX = (t, t0, t1) => 12.6 * (1 - smooth(clamp01((t - t0) / (t1 - t0))));
const DEP_ACC = 1.0, DEP_V = 2.0;
const depS = t => { const u = Math.max(0, t - T.G1_DEP); const tA = DEP_V / DEP_ACC; return u < tA ? 0.5 * DEP_ACC * u * u : 0.5 * DEP_ACC * tA * tA + DEP_V * (u - tA); };
const signMat = G => G.sign.material[5];
function placeGondola(G, t, which) {
  const b = G.body, root = G.root; b.rotation.set(0, 0, 0); b.position.set(0, 0, 0); G.trolley.visible = true; G.arm.visible = true; G.trolley.position.set(0, 0, 0);
  if (which === 1) {
    signMat(G).emissiveIntensity = 0.55;
    if (t < T.G1_DEP) {
      root.position.set(railX(t, T.G1_IN0, T.G1_IN1), CABLE_Y, DOCK.z);
      const ts = t - T.G1_IN1; b.rotation.z = ts > 0 ? 0.07 * Math.exp(-ts * 1.1) * Math.sin(ts * 3.1) : -0.03 * Math.sin(Math.PI * clamp01((t - T.G1_IN0) / (T.G1_IN1 - T.G1_IN0)));
      if (t > T.G1_CLOSE) { const u = t - T.G1_CLOSE; b.rotation.x = 0.02 * Math.sin(u * 7) * Math.exp(-u); }   // Gedränge innen
    } else {
      const s = Math.min(depS(t), depS(T.SNAP)); const z = DOCK.z + s; const zc = Math.max(z, 2.25);
      const extra = 0.3 * smooth(s / 3);
      root.position.set(0, (z <= 2.25 ? CABLE_Y : cableY(zc)) - extra, z);
      const u = t - T.G1_DEP; b.rotation.x = -0.06 * smooth(u / 0.6) * Math.exp(-u * 0.6) + 0.03 * Math.sin(u * 2.8) * smooth(u / 1.0);
      b.rotation.z = 0.022 * Math.sin(u * 2.1 + 1);
      if (t > T.LURCH) { const l = t - T.LURCH; root.position.y -= 0.45 * smooth(l / 0.12); b.rotation.x += 0.17 * Math.exp(-l * 1.6) * Math.sin(l * 5.2); b.rotation.z += 0.1 * Math.exp(-l * 1.3) * Math.sin(l * 4.4 + 0.5); }
      if (t > T.SNAP) {   // Gehänge reißt: erst kippt eine Seite weg, dann freier Fall mit Schwung nach vorn, die Kabine dreht sich langsam
        const f = t - T.SNAP; G.arm.visible = f < 0.04;
        b.position.set(0.22 * f, -0.5 * 9.81 * f * f, 1.4 * f);
        b.rotation.x = 0.55 * (1 - Math.exp(-2.6 * f)) + 0.42 * f; b.rotation.z = -0.32 * f - 0.06 * Math.sin(f * 4) * Math.exp(-f);
        G.trolley.position.y = 0.22 * Math.exp(-f * 2.2) * Math.sin(f * 14);
        const dark = clamp01(1 - f / 1.1); signMat(G).emissiveIntensity = 0.55 * dark;
      }
    }
    G.setDoor(t < T.G1_OPEN ? 0 : t < T.G1_CLOSE ? smooth((t - T.G1_OPEN) / 0.6) : 1 - smooth((t - T.G1_CLOSE) / 0.55));
    G.root.visible = t < T.SNAP + 2.7;
    G.body.visible = t < T.SNAP + 2.7;
  } else {
    root.position.set(railX(t, T.G2_IN0, T.G2_IN1), CABLE_Y, DOCK.z);
    const ts = t - T.G2_IN1; b.rotation.z = ts > 0 ? 0.07 * Math.exp(-ts * 1.1) * Math.sin(ts * 3.1) : -0.03 * Math.sin(Math.PI * clamp01((t - T.G2_IN0) / (T.G2_IN1 - T.G2_IN0)));
    G.setDoor(t < T.G2_OPEN ? 0 : smooth((t - T.G2_OPEN) / 0.6));
    G.root.visible = t > T.G2_IN0 - 0.5;
  }
}

// ================= FIGUREN =================
const nums = new Set(['271', '342', '017', '078', '205', '402']);
const uniqNum = () => { let n; do { n = String(Math.floor(rnd() * 455) + 1).padStart(3, '0'); } while (nums.has(n)); nums.add(n); return n; };
const MIRA = makePerson({ num: '342', skin: SKINS[4], hair: 'bun', hairC: 0xe2c17a, female: true, freckles: true, scrunchie: 0x8a2be2 });
const KALLE = makePerson({ num: '205', skin: SKINS[0], hair: 'curly', hairC: 0xc2562a, beard: 'curly', plaster: true, belly: true, bulk: 1.22, height: 1.1 });
const ROCCO = makePerson({ num: '017', skin: SKINS[1], hair: 'bald', hairC: 0x1a1210, beard: true, scar: true, goldTooth: true, chain: 'gold', neckTattoo: true, bulk: 1.18, height: 1.09 });
const BULLE = makePerson({ num: '078', skin: SKINS[2], hair: 'mohawk', hairC: 0x111111, bulk: 1.3, height: 1.11 });
const RUTH = makePerson({ num: '402', skin: SKINS[4], hair: 'perm', hairC: 0xf0efea, female: true, glasses: true, chain: 'pearl', height: 0.95 });
for (const P of [MIRA, KALLE, ROCCO, BULLE, RUTH]) scene.add(P.root);
// rote Wachen an den Wänden und an der Station
const GUARD_POS = [[-10.1, -12.5], [-10.1, -8.8], [-10.1, -5.0], [-10.1, -1.6], [10.1, -12.5], [10.1, -8.8], [10.1, -5.0], [10.1, -1.6], [-5, -14.3], [0, -14.3], [5, -14.3], [-5.4, -0.7], [5.4, -0.7]];
const guards = GUARD_POS.map(() => { const G = makePerson({ type: 'guard' }); scene.add(G.root); return G; });

// ================= MEINE WEGE =================
const runPath = makePath([ME0, ME0.clone().lerp(RUN_END, 0.45).add(V(0.25, 0, 0)), RUN_END]);
const mRun = simulate(runPath, { tStart: T.GO, tEnd: 60, acc: 5.2, vmax: 4.4, dec: 4.6 });
const E1 = mRun.stopTime;
function stepState(A, B, t0, dur, t) {
  const k = smooth((t - t0) / dur), d = A.distanceTo(B);
  const v = (smooth((t + 1 / 60 - t0) / dur) - smooth((t - 1 / 60 - t0) / dur)) * d * 30;
  return { pos: A.clone().lerp(B, k), v, a: 0, ph: k * d * 2 * Math.PI / 1.5, moving: v > 0.05 };
}
const EDGE_P = V(-0.4, 0, -0.95);
function meState(t) {
  if (t < T.GO) return { pos: ME0.clone(), v: 0, a: 0, ph: 0 };
  if (t > T.SNAP + 0.05 && t < T.SNAP + 3.1) { const ph0 = mRun(E1).ph;
    if (t < T.SNAP + 2.1) { const st = stepState(RUN_END, EDGE_P, T.SNAP + 0.05, 0.6, t); return { pos: st.pos, v: st.v, a: 0, ph: ph0 + st.ph }; }
    const st = stepState(EDGE_P, RUN_END, T.SNAP + 2.1, 1.0, t); return { pos: st.pos, v: st.v, a: 0, ph: ph0 + 3.5 + st.ph }; }
  if (t < T.STEP) { const m = mRun(t); return { pos: runPath.at(m.s), v: m.v, a: m.a, ph: m.ph }; }
  const st = stepState(RUN_END, ME2, T.STEP, 0.9, t); return { pos: st.pos, v: st.v, a: 0, ph: mRun(E1).ph + st.ph };
}

// ================= NEBENFIGUREN-WEGE =================
const kPath = makePath([K0, K0.clone().lerp(K1, 0.5).add(V(-0.2, 0, 0)), K1]);
const kSim = simulate(kPath, { tStart: T.RUSH + 0.7, tEnd: 60, acc: 4.2, vmax: 3.8, dec: 4.0, ph0: 1 });
const rPath = makePath([R0, R0.clone().lerp(R1, 0.5).add(V(0.25, 0, 0)), R1]);
const rSim = simulate(rPath, { tStart: 11.0, tEnd: 60, acc: 2.4, vmax: 1.4, dec: 2.5, ph0: 0.3 });
const bPath = makePath([B0, B0.clone().lerp(B1, 0.5).add(V(0.2, 0, 0)), B1]);
const bSim = simulate(bPath, { tStart: 11.3, tEnd: 60, acc: 2.4, vmax: 1.35, dec: 2.5, ph0: 2 });
const R_IN = slotW(0.7, 0.55), B_IN = slotW(-0.75, 0.6);
const RWAIT = V(0.45, 0, -0.35), BWAIT = V(-0.45, 0, -0.45);
// Rocco: geht an die Kante (RK), tritt den Spieler in den Abgrund, holt sich Mira, zieht sie in Gondel 2
const RK = V(2.25, 0, -1.4), VS0 = V(4.9, 0, -3.4), VS = V(2.3, 0, -0.62);
const r2Path = makePath([R1, R1.clone().lerp(RK, 0.5).add(V(0.15, 0, 0)), RK]); const r2Sim = simulate(r2Path, { tStart: T.RB_GO, tEnd: 80, acc: 2.6, vmax: 1.3, dec: 2.6, ph0: 1 });
const b2Path = makePath([B1, V(2.2, 0, -1.9), V(0.6, 0, -0.9), BWAIT]); const b2Sim = simulate(b2Path, { tStart: T.RB_GO + 0.25, tEnd: 80, acc: 3.4, vmax: 2.6, dec: 3.2, ph0: 0.5 });
const b3Path = makePath([BWAIT, V(-0.35, 0, DOOR_Z + 0.3), B_IN]); const b3Sim = simulate(b3Path, { tStart: T.G2_OPEN + 0.8, tEnd: 80, acc: 2.8, vmax: 1.6, dec: 3, ph0: 1 });
// Opfer: rennt zur Tür, wird von Rocco getreten
const VICTIM = makePerson({ num: '118', skin: SKINS[2], hair: 'quiff', hairC: HAIRC[1] }); scene.add(VICTIM.root);
const vPath = makePath([VS0, VS0.clone().lerp(VS, 0.5).add(V(0.2, 0, 0.3)), VS]); const vSim = simulate(vPath, { tStart: T.VRUN, tEnd: 80, acc: 5, vmax: 3.6, dec: 4.4, ph0: 0.7 });
const ruthPath = makePath([RUTH0, RUTH0.clone().lerp(RUTH1, 0.5).add(V(-0.3, 0, 0)), RUTH1]);
const ruthSim = simulate(ruthPath, { tStart: T.RUTH_GO, tEnd: 60, acc: 1.4, vmax: 0.95, dec: 1.6, ph0: 0 });

// Mira: vorne rechts → beim Griff nach vorne links → läuft vorne links → lässt beim Absturz los → steigt in Gondel 2
const GAP = 0.72, LEAD = 0.15;
const dir0 = runPath.tan(0.1); const left0 = V(dir0.z, 0, -dir0.x);
const M_LEAD0 = runPath.at(GAP).addScaledVector(left0, 0.34);
const dirE = runPath.tan(runPath.L - 0.05), leftE = V(dirE.z, 0, -dirE.x);
const M_END = RUN_END.clone().addScaledVector(dirE, 0.05).addScaledVector(leftE, 0.72);
const M_IN = V(0.12, 0, DOOR_Z + 0.45);
const RG = M_END.clone().add(V(0.42, 0, 0.62));            // Rocco vor Mira
const RIN2 = V(0.5, 0, DOOR_Z + 1.15);                       // Rocco in der Kabine, hält Mira fest
const r3Path = makePath([RK, RK.clone().lerp(RG, 0.5).add(V(0.25, 0, 0.1)), RG]); const r3Sim = simulate(r3Path, { tStart: T.R_TO_MIRA, tEnd: 80, acc: 3.4, vmax: 2.8, dec: 3.2, ph0: 2 });
const r4Path = makePath([RG, V(0.45, 0, -0.9), V(0.45, 0, DOOR_Z + 0.2), RIN2]); const r4Sim = simulate(r4Path, { tStart: T.PULL, tEnd: 80, acc: 2.4, vmax: 1.5, dec: 2.6, ph0: 0.4 });
const mPath2 = makePath([M_END, V(0.12, 0, -0.95), V(0.12, 0, DOOR_Z + 0.05), M_IN]);
const mSim2 = simulate(mPath2, { tStart: T.PULL + 0.25, tEnd: 80, acc: 2.2, vmax: 1.45, dec: 2.8, ph0: 0.5 });
function miraState(t) {
  if (t < T.GRAB - 0.1) return { pos: M0.clone(), v: 0, a: 0, ph: 0, phase: 'idle' };
  if (t < T.GO - LEAD) { const st = stepState(M0, M_LEAD0, T.GRAB - 0.1, T.GO - LEAD - T.GRAB + 0.1, t); return { ...st, phase: 'step' }; }
  if (t < E1 + 0.2) { const m = mRun(t + LEAD); const s = Math.min(m.s, mRun(t).s + 0.22) + GAP; const tg = runPath.tan(Math.min(s, runPath.L)); const k = smooth((t - (E1 - 0.7)) / 0.9);
    const p = (s <= runPath.L ? runPath.at(s) : RUN_END.clone().addScaledVector(dirE, s - runPath.L)); const lf = V(tg.z, 0, -tg.x); p.addScaledVector(lf, 0.34);
    return { pos: p.lerp(M_END, k * 0.9), yaw: Math.atan2(tg.x, tg.z), v: m.v, a: m.a, ph: m.ph + 1.2, phase: 'run' }; }
  if (t < T.PULL + 0.25) return { pos: M_END.clone(), v: 0, a: 0, ph: 0, phase: 'stand' };
  const m = mSim2(t); return { pos: mPath2.at(m.s), yaw: mSim2.yaw(t), v: m.v, a: m.a, ph: m.ph, phase: 'door' };
}

// ================= STATISTEN (≈ 46, jeder mit eigenem Verhalten) =================
const AVOID_SEG = [[ME0, RUN_END, 1.15], [RUN_END, K1, 0.9], [K0, K1, 0.8], [RUTH0, RUTH1, 0.9], [R0, R1, 0.85], [B0, B1, 0.85], [M0, M_LEAD0, 0.9], [RUN_END, EDGE_P, 0.9], [B1, BWAIT, 0.7], [RUN_END, RUTH1, 0.8], [VS0, VS, 0.9], [R1, RK, 0.8], [RK, VS, 0.9], [RK, M_END, 0.9]];
const segDist = (p, a, b) => { const ab = b.clone().sub(a), t = THREE.MathUtils.clamp(p.clone().sub(a).dot(ab) / ab.lengthSq(), 0, 1); return p.distanceTo(a.clone().addScaledVector(ab, t)); };
const freeSpot = (p, r = 0) => AVOID_SEG.every(([a, b, d]) => segDist(p, a, b) > d + r) && Math.abs(p.x) < 9.4 && p.z > -13.6;
const crowd = [], spots = [];
const START_AVOID = [[ME0, 1.1], [M0, 0.9], [K0, 0.9], [R0, 0.9], [B0, 0.9], [RUTH0, 0.9], [M_LEAD0, 0.8], [VS0, 1.0]];
const VIEW_G = ME0.clone().add(V(0, 0, 1.75).sub(ME0).setY(0).setLength(5.0));
const freeStart = p => START_AVOID.every(([q, d]) => q.distanceTo(p) > d) && segDist(p, ME0, VIEW_G) > 0.8 && Math.abs(p.x) < 9.4 && p.z > -13.6 && p.z < -2.4;
const okSpot = (p, d = 0.62) => freeStart(p) && spots.every(q => q.distanceTo(p) > d);
function addStat(home, kind, extra = {}) {
  const fem = r2() < 0.45;
  const hair = fem ? ['bun', 'long', 'bob', 'short', 'curly'][Math.floor(r2() * 5)] : ['short', 'buzz', 'quiff', 'short', 'buzz', 'bald', 'curly'][Math.floor(r2() * 7)];
  const beard = !fem && r2() < 0.22 ? (r2() < 0.4 ? 'curly' : true) : false;
  const P = makePerson({ num: uniqNum(), skin: SKINS[Math.floor(r2() * SKINS.length)], hair, hairC: HAIRC[Math.floor(r2() * HAIRC.length)], female: fem, beard, height: 0.94 + r2() * 0.12, bulk: r2() < 0.25 ? 1.08 + r2() * 0.12 : undefined });
  scene.add(P.root); spots.push(home);
  const c = { P, home, kind, seed: r2() * 10, ...extra }; crowd.push(c); return c;
}
// Gruppen, die sich unterhalten
for (let g = 0; g < 15; g++) { let cen; for (let k = 0; k < 300; k++) { cen = V(-8.4 + r2() * 16.8, 0, (k % 3 ? -9.0 : -12.0) + r2() * (k % 3 ? 6.0 : 3.5)); if (freeStart(cen) && spots.every(q => q.distanceTo(cen) > 1.5)) break; }
  const n = 2 + Math.floor(r2() * 3), a0 = r2() * 6.28, gs = r2() * 10;
  for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2 + (r2() - 0.5) * 0.4; const p = cen.clone().add(V(Math.sin(a) * 0.62, 0, Math.cos(a) * 0.62)); if (!okSpot(p, 0.5)) continue; addStat(p, 'group', { cen, gi: i, gn: n, gs }); } }
// Sitzende (einzeln oder zu zweit)
for (let k = 0; k < 7; k++) { let p; for (let j = 0; j < 300; j++) { p = V(-8.8 + r2() * 17.6, 0, -10.5 + r2() * 7.5); if (okSpot(p, 0.9)) break; } const c = addStat(p, 'sit', { face: r2() * 6.28, standT: k < 3 ? 0.4 + r2() * 1.2 : 2.5 + r2() * 5.0 }); if (r2() < 0.4) { const q = p.clone().add(V(0.6, 0, 0.1)); if (okSpot(q, 0.5)) addStat(q, 'sit', { face: c.face + 0.4, standT: c.standT + 0.5 + r2() }); } }
// Hin-und-her-Laufende (nervös)
for (let k = 0; k < 5; k++) { let p; for (let j = 0; j < 300; j++) { p = V(-8 + r2() * 16, 0, -10 + r2() * 6.5); if (okSpot(p, 1.0)) break; } const ang = r2() * 6.28; const q = p.clone().add(V(Math.sin(ang) * 1.5, 0, Math.cos(ang) * 1.5)); if (!freeStart(q)) continue; addStat(p, 'pace', { A: p, B: q, period: 4.2 + r2() * 2.5, pph: r2() }); }
// Einzelne: Arme verschränkt, schauen sich um
for (let k = 0; k < 8; k++) { let p; for (let j = 0; j < 300; j++) { p = V(-9 + r2() * 18, 0, -11 + r2() * 8.5); if (okSpot(p, 0.7)) break; } addStat(p, 'lone', { face: yawTo(p, V(0, 0, 0)) + (r2() - 0.5) * 1.2, crossed: r2() < 0.5 }); }

// ---- Ansturm: Persönlichkeit, Ziel, Weg ----
const DOORPT = V(0, 0, -0.35);
for (const c of crowd) {
  const u = r2(); c.pers = u < 0.28 ? 'sprint' : u < 0.72 ? 'normal' : 'hesitant';
  const base = T.RUSH + (c.pers === 'sprint' ? r2() * 0.35 : c.pers === 'normal' ? 0.3 + r2() * 0.8 : 1.0 + r2() * 1.4);
  c.t0 = c.kind === 'sit' ? Math.max(base, c.standT + 0.9) : base;
  c.vmax = c.pers === 'sprint' ? 5.4 + r2() * 0.9 : c.pers === 'normal' ? 4.0 + r2() * 1.1 : 2.8 + r2() * 0.9;
  c.est = c.t0 + c.home.distanceTo(DOORPT) / c.vmax;
}
const byArrival = [...crowd].sort((a, b) => a.est - b.est);
const SLOTS = []; for (const lz of [0.75, 0.05, -0.65]) for (const lx of [-1.0, -0.33, 0.33, 1.0]) SLOTS.push([lx + (r2() - 0.5) * 0.08, lz + (r2() - 0.5) * 0.08]);
// Ziele am Rand für alle anderen (Gedränge vor der Kante, Spur für Julian, Kalle, Rocco frei)
const FRONT = []; for (let k = 0; k < 400 && FRONT.length < 48; k++) { const p = V(-6.5 + r2() * 13, 0, -0.55 - r2() * 3.6); if (Math.abs(p.x) < 1.25 && p.z > -1.1) continue; if (p.x > -1.8 && p.x < 1.2 && p.z > -2.5) continue; if (segDist(p, RUN_END, R1) < 0.75 || segDist(p, RUN_END, RUTH1) < 1.0 || segDist(p, RUN_END, VS) < 0.9 || segDist(p, VS0, VS) < 0.9 || p.distanceTo(VS) < 1.4) continue; if (freeSpot(p, 0.1) && p.distanceTo(K2) > 0.9 && FRONT.every(q => q.distanceTo(p) > 0.62)) FRONT.push(p); }
FRONT.sort((a, b) => a.distanceTo(DOORPT) - b.distanceTo(DOORPT));
let doorFree = T.RUSH + 1.2, fi = 0, pushers = 0;
byArrival.forEach((c, rank) => {
  const st = c.home; let pts, marks = [];
  if (rank < 12) {   // steigen ein (wer zuerst da ist)
    c.board = true; c.slot = SLOTS[rank]; const sw = slotW(c.slot[0], c.slot[1]);
    const dx = THREE.MathUtils.clamp(st.x * 0.1, -0.45, 0.45);
    pts = [st, V(st.x * 0.55 + dx * 0.45, 0, Math.min(st.z * 0.5 - 0.6, -2.0)), V(dx, 0, -0.75), V(dx, 0, DOOR_Z + 0.25), sw];
    marks = [{ s: 0, v: 99 }];
  } else if (pushers < 3 && c.pers !== 'hesitant') {   // kommen zu spät, drängeln an der Tür
    pushers++; c.pusher = true; c.target = [V(-0.55, 0, -0.32), V(0.55, 0, -0.35), V(0.0, 0, -0.75)][pushers - 1];
    pts = [st, st.clone().lerp(c.target, 0.55).add(V((r2() - 0.5) * 0.8, 0, 0)), c.target];
  } else if (c.pers === 'hesitant' && r2() < 0.6) {   // zögern, bleiben auf halbem Weg stehen
    let p; for (let j = 0; j < 200; j++) { p = st.clone().lerp(V(st.x * 0.6, 0, -1.5), 0.35 + r2() * 0.3).add(V((r2() - 0.5) * 1.2, 0, 0)); if (freeSpot(p, 0.1) && !(p.x > -1.9 && p.x < 1.3 && p.z > -2.6) && segDist(p, RUN_END, RUTH1) > 1.0 && spots.every(q => q === st || q.distanceTo(p) > 0.6)) break; }
    c.target = p; spots.push(p); pts = [st, st.clone().lerp(p, 0.5).add(V((r2() - 0.5) * 0.4, 0, 0)), p];
  } else { c.target = FRONT[fi++ % FRONT.length]; pts = [st, st.clone().lerp(c.target, 0.5).add(V((r2() - 0.5) * 0.9, 0, 0)), c.target]; }
  // Weg darf Julians Spur nicht kreuzen, solange er läuft: Wegpunkte, die in die Spur fallen, zur Seite schieben
  pts = pts.map((p, i) => { if (i === 0 || i === pts.length - 1 || c.board) return p; if (segDist(p, ME0, RUN_END) < 1.0) { const q = p.clone(); q.x += p.x > -1.4 ? 1.2 : -1.2; return q; } return p; });
  c.path = makePath(pts);
  let t0 = c.t0;
  const mk = () => simulate(c.path, { tStart: t0, tEnd: 60, acc: c.pers === 'sprint' ? 5.6 : 4.2 + r2() * 0.8, vmax: c.vmax, dec: 4.4, ph0: c.seed, marks: c.board ? [{ s: c.path.L - 1.9, v: 1.3 }] : c.pers === 'hesitant' ? [{ s: c.path.L * 0.45, v: 0.7 }] : [] });
  c.sim = mk();
  if (c.board) { // Tür ist ein Nadelöhr: einer nach dem anderen
    const doorS = c.path.L - 1.25; const tDoor = s => { for (let t = t0; t < 60; t += 1 / 60) if (c.sim(t).s >= s) return t; return 60; };
    let td = tDoor(doorS); if (td < doorFree) { t0 += doorFree - td; c.sim = mk(); td = tDoor(doorS); } doorFree = td + 0.32;
  }
  c.arrive = c.sim.stopTime;
  c.back = V((r2() - 0.5) * 0.5, 0, -0.6 - r2() * 0.7);
  if (c.target) { const blocked = q => (q.x > -1.9 && q.x < 1.3 && q.z > -2.6) || segDist(q, RUN_END, RUTH1) < 1.1 || segDist(q, RUN_END, R1) < 0.8 || segDist(q, RUN_END, VS) < 0.9 || q.distanceTo(VS) < 1.2;
    if (blocked(c.target.clone().add(c.back))) { const sx = c.target.x > -0.3 ? 1 : -1; c.back = V(sx * (0.9 + r2() * 0.5), 0, -0.2 - r2() * 0.3); }
    if (c.pusher) { c.pushBack = V(c.target.x > 0 ? 1.9 : -1.9, 0, -0.75); c.back = V(Math.sign(c.pushBack.x) * 0.6, 0, -0.3); } }
});
window.BOARD_LAST = Math.max(...crowd.filter(c => c.board).map(c => c.arrive));

const ego = makeEgoArms(camera, SKINS[1], '271');
enableShadows(scene);
scene.traverse(o => { if (o.isMesh && o.geometry && o.geometry.type === 'CircleGeometry' && o.material.isMeshBasicMaterial) o.castShadow = false; });

// ================= BLICK-REGIE =================
const head = P => { P.root.updateMatrixWorld(true); return new THREE.Vector3().setFromMatrixPosition(P.head.matrixWorld); };
const gondolaPt = (G, dy = -3.6) => t => G.root.position.clone().add(V(0, dy, 0));
const fallPt = t => { G1.root.updateMatrixWorld(true); const p = new THREE.Vector3().setFromMatrixPosition(G1.cabin.matrixWorld).add(V(0, 1.2, 0)); p.y = Math.max(p.y, -9); return p; };
const victimPt = () => { VICTIM.root.updateMatrixWorld(true); const p = wpos(VICTIM.head); p.y = Math.max(p.y, -6); return p; };
const LOOK = [   // ruhiger Kopf; von Bild 1 an eine leichte Bewegung nach links
  [0, 0, t => V(0.3 + 1.5 * t, 1.55, -1.0 - 0.5 * t), 0],
  [0.6, 1.2, () => V(4.6, 1.7, -5.0), 0],
  [2.0, 1.6, () => V(-5.0, 1.6, -4.2), 0],
  [3.7, 1.45, gondolaPt(G1), 0],
  [7.0, 0.6, () => V(0, 1.1, 0.6), 0],
  [7.7, 0.6, () => V(0.8, -0.8, 2.6), 0],
  [8.35, 0.6, () => head(ROCCO), 0],
  [9.15, 0.55, () => V(0.2, 1.2, -2.2), 0],
  [T.TURN_MIRA, 0.85, () => M0.clone().add(V(0, 1.52, 0)), 0],
  [T.GRAB - 0.25, 1.4, () => runPath.at(Math.min(runPath.L, 2.6)).add(V(0, 1.55, 0)), 0],
  [T.GO + 0.25, 0.5, t => { const m = mRun(t); return runPath.at(Math.min(runPath.L, m.s + 2.2)).add(V(0, 1.45, 0)); }, 0],
  [E1 - 0.45, 0.8, () => head(KALLE), 0],
  [T.G1_DEP - 0.35, 0.7, gondolaPt(G1, -4.0), 0],
  [T.SNAP + 0.05, 0.35, fallPt, 0],
  [VO.mira3 - 0.35, 1.35, () => head(MIRA), 0],              // Mira: „Das hätten wir sein können.“
  [T.ROCCO_TURN - 0.1, 0.9, () => head(ROCCO), 0],           // Rocco klatscht
  [T.GONG2, 1.6, gondolaPt(G2), 0],
  [T.KICK - 0.65, 0.6, () => wpos(VICTIM.head).lerp(wpos(ROCCO.head), 0.5), 0],   // Rocco und der Spieler an der Kante
  [T.KICK + 0.1, 0.8, () => V(2.5, -0.6, 1.0), 0],                       // er fällt
  [T.R_TO_MIRA + 0.55, 0.9, () => wpos(ROCCO.head).lerp(wpos(MIRA.head), 0.5), 0],   // Rocco packt Mira
  [T.PULL + 0.4, 0.9, () => head(MIRA), 0],
  [T.RUTH_TURN, 1.6, () => head(RUTH), 0],                   // Ruth ruft von hinten
  [T.BACK_TURN, 1.5, () => head(MIRA), 0],
];
function glanceAt(t) { return [0, 0]; }
function lookAt(t, camPos) {
  let i = 0; while (i < LOOK.length - 1 && LOOK[i + 1][0] <= t) i++;
  const ang = L => { const p = L[2](t); const dx = p.x - camPos.x, dz = p.z - camPos.z; return [Math.atan2(dx, dz), Math.atan2(p.y - camPos.y, Math.hypot(dx, dz)), L[3]]; };
  const [y1, p1, h1] = ang(LOOK[i]); if (i === 0) return [y1, p1, h1];
  const [y0, p0, h0] = ang(LOOK[i - 1]); const u = clamp01((t - LOOK[i][0]) / LOOK[i][1]); const k = u * u * u * (u * (6 * u - 15) + 10);
  return [lerpAng(y0, y1, k), lerp(p0, p1, k), lerp(h0, h1, k)];
}

// ================= HILFEN FÜR KÖRPER =================
camera.rotation.order = 'YXZ';
const eyeLight = new THREE.PointLight(0xffe8d0, 2.6, 8, 2); eyeLight.position.set(0.3, 0.35, 0.2); camera.add(eyeLight);
function setPerson(P, pos, yaw, st) { P.root.position.set(pos.x, groundY(pos), pos.z); P.root.rotation.set(0, yaw, 0); poseLoco(P, st); P.root.visible = true; }
const talking = (who, t) => DL.some(d => d[2] === who && t > d[0] - 0.02 && t < d[1] - 0.08) ? Math.abs(Math.sin(t * 13)) * 0.9 : 0;
const wpos = o => new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
const fwdOf = y => V(Math.sin(y), 0, Math.cos(y)), rightOf = y => V(-Math.cos(y), 0, Math.sin(y));
// Hände an den Kopf (Schock)
function handsToHead(P, k, yaw) { if (k < 0.01) return; P.root.updateMatrixWorld(true); const h = wpos(P.head); for (const s of [-1, 1]) { const out = rightOf(yaw).multiplyScalar(-s); const sh = wpos(P.arm[s].sh); reachArm(P, s, sh.clone().add(V(0, -0.55, 0)).lerp(h.clone().addScaledVector(out, 0.12).add(V(0, 0.02, 0)).addScaledVector(fwdOf(yaw), 0.03), k), out.clone().add(V(0, -0.3, 0)).normalize()); } }
// Hand vor den Mund
function handToMouth(P, k, yaw) { if (k < 0.01) return; P.root.updateMatrixWorld(true); const h = wpos(P.head).addScaledVector(fwdOf(yaw), 0.13).add(V(0, -0.06, 0)); const sh = wpos(P.arm[-1].sh); reachArm(P, -1, sh.clone().add(V(0, -0.55, 0)).lerp(h, k), rightOf(yaw).add(V(0, -1, 0)).normalize()); }
// mit dem Arm zeigen
function point(P, k, yaw, tgt) { if (k < 0.01) return; P.root.updateMatrixWorld(true); const sh = wpos(P.arm[-1].sh); const d = tgt.clone().sub(sh).normalize(); reachArm(P, -1, sh.clone().add(V(0, -0.55, 0)).lerp(sh.clone().addScaledVector(d, 0.6), k), V(0, -1, 0)); }
// nach etwas greifen (Tür)
function reach(P, k, yaw, tgt, s = -1) { if (k < 0.01) return; P.root.updateMatrixWorld(true); const sh = wpos(P.arm[s].sh); const d = tgt.clone().sub(sh); if (d.length() > 0.58) d.setLength(0.58); reachArm(P, s, sh.clone().add(V(0, -0.55, 0)).lerp(sh.clone().add(d), k), V(0, -1, 0).addScaledVector(rightOf(yaw), -s * 0.6).normalize()); }
// beim Reden gestikulieren
function gesture(P, k, yaw, t, seed) { if (k < 0.01) return; P.root.updateMatrixWorld(true); const sp = wpos(P.spine); const f = fwdOf(yaw), r = rightOf(yaw); const s = Math.sin(t * 2.3 + seed) > 0 ? -1 : 1;
  const tgt = sp.clone().add(V(0, 0.22 + 0.05 * Math.sin(t * 5.1 + seed), 0)).addScaledVector(f, 0.33 + 0.05 * Math.sin(t * 3.7)).addScaledVector(r, -s * (0.16 + 0.05 * Math.sin(t * 4.3 + seed))); const sh = wpos(P.arm[s].sh); reachArm(P, s, sh.clone().add(V(0, -0.55, 0)).lerp(tgt, k), V(0, -1, 0).addScaledVector(r, -s * 0.7).normalize()); }
// Arme verschränken
function crossArms(P, yaw) { P.root.updateMatrixWorld(true); const sp = wpos(P.spine); const f = fwdOf(yaw), r = rightOf(yaw); for (const s of [-1, 1]) { const tgt = sp.clone().add(V(0, 0.2 + s * 0.02, 0)).addScaledVector(f, 0.2).addScaledVector(r, s * 0.13); reachArm(P, s, tgt, V(0, -1, 0).addScaledVector(r, -s * 0.8).normalize()); } }
// Sitzen (Knie angezogen, Arme um die Knie) – k = 1 sitzend
function sitPose(P, k) { if (k < 0.001) return; P.pelvis.position.y = lerp(P.pelvis.position.y, 0.17, k); P.spine.rotation.x = lerp(P.spine.rotation.x, 0.32, k); P.head.rotation.x = lerp(P.head.rotation.x, -0.25, k);
  for (const s of [-1, 1]) { const L = P.leg[s]; L.hip.rotation.x = lerp(L.hip.rotation.x, -1.35, k); L.hip.rotation.z = lerp(L.hip.rotation.z, s * 0.18, k); L.kn.rotation.x = lerp(L.kn.rotation.x, 2.05, k); L.ft.rotation.x = lerp(L.ft.rotation.x, -0.5, k);
    const A = P.arm[s]; A.sh.rotation.x = lerp(A.sh.rotation.x, -0.75, k); A.sh.rotation.z = lerp(A.sh.rotation.z, s * 0.25, k); A.el.rotation.x = lerp(A.el.rotation.x, -1.0, k); } }
// kleine Schritte im Gedränge (echte Schritte statt Rutschen)
function jostle(c, t, t0, amp = 0.16) { const per = 1.3 + (c.seed % 1) * 0.8; const n = Math.floor(Math.max(0, t - t0) / per); const u = Math.max(0, t - t0) / per - n; const off = i => i < 0 ? V(0, 0, 0) : V(Math.sin(i * 7.1 + c.seed * 3) * amp, 0, Math.cos(i * 5.3 + c.seed) * amp * 0.7);
  const A = off(n - 1), B = off(n); const k = smooth(u / 0.45); const v = (smooth((u + 0.02) / 0.45) - smooth((u - 0.02) / 0.45)) / (0.04 * per) * A.distanceTo(B); return { off: A.clone().lerp(B, k), v, ph: (n + k) * 2.4 }; }

// ================= OVERLAY =================
const popS = u => 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u);
function overlay(ctx, t) {
  if (t < 2.4) { ctx.save(); ctx.globalAlpha = smooth(t / 0.25) * (1 - smooth((t - 2.0) / 0.4)); ctx.font = '900 46px Anton'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.fillStyle = '#ffd93b'; ctx.strokeStyle = '#000'; ctx.lineWidth = 9; ctx.strokeText('SPIEL 1 · TEIL 1', W / 2, 250); ctx.fillText('SPIEL 1 · TEIL 1', W / 2, 250); ctx.restore(); }
  if (t > 2.6) {
    const txt = 'GONDELN ÜBRIG:  ?'; const red = t > T.SNAP && t < T.SNAP + 2.5 && Math.abs(Math.sin((t - T.SNAP) * 7)) > 0.5;
    ctx.save(); ctx.globalAlpha = smooth((t - 2.6) / 0.3); ctx.font = '900 50px Montserrat'; const w = ctx.measureText(txt).width + 80; const x = (W - w) / 2, y = 190;
    ctx.fillStyle = red ? 'rgba(225,30,40,0.94)' : 'rgba(255,255,255,0.93)'; ctx.strokeStyle = red ? '#ffd0d0' : '#2a2440'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(x, y, w, 88, 44); ctx.fill(); ctx.stroke();
    ctx.fillStyle = red ? '#fff' : '#2a2440'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + 47); ctx.restore();
  }
  for (const [a, b, who, txt] of CAPS) if (t >= a && t < b) {
    const u = t - a; const sc = popS(u); const al = Math.min(1, u / 0.07) * (1 - smooth((t - b + 0.06) / 0.06));
    ctx.save(); ctx.globalAlpha = al; ctx.translate(W / 2, 1390); ctx.scale(sc, sc); ctx.rotate(1.0 * Math.exp(-11 * u) * Math.sin(19 * u) * Math.PI / 180);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = '900 92px Montserrat';
    const parts = txt.split(/(\*[^*]+\*)/).filter(Boolean).map(p => p.startsWith('*') ? [p.slice(1, -1), '#ffc61a'] : [p, '#ffffff']);
    const tw = parts.reduce((s, [p]) => s + ctx.measureText(p).width, 0); if (tw > 960) { const f = 960 / tw; ctx.scale(f, f); }
    let x = -tw / 2;
    for (const [p, c] of parts) { ctx.lineWidth = 17; ctx.strokeStyle = '#000'; ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14; ctx.strokeText(p, x, 0); ctx.shadowBlur = 0; ctx.fillStyle = c; ctx.fillText(p, x, 0); x += ctx.measureText(p).width; }
    if (who === 'ansage') { ctx.textAlign = 'center'; ctx.font = '800 32px Montserrat'; ctx.fillStyle = 'rgba(255,217,59,0.95)'; ctx.strokeStyle = '#000'; ctx.lineWidth = 7; ctx.strokeText('DURCHSAGE', 0, -88); ctx.fillText('DURCHSAGE', 0, -88); }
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
  if (!frozen) { frozen = document.createElement('canvas'); frozen.width = ctx.canvas.width; frozen.height = ctx.canvas.height; frozen.getContext('2d').drawImage(ctx.canvas, 0, 0); }
  ctx.save();
  ctx.filter = `blur(${10 * SS * k}px) brightness(${1 - 0.55 * k}) saturate(${1 - 0.4 * k})`; ctx.drawImage(frozen, 0, 0, W, H); ctx.filter = 'none';
  ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = '700 38px Montserrat'; ctx.fillStyle = 'rgba(210,210,215,0.85)'; ctx.fillText(VOTE.kicker, W / 2, 360);
  ctx.font = '900 118px Anton'; ctx.lineWidth = 16; ctx.strokeStyle = '#000';
  [[VOTE.title[0], 470, '#ffffff'], [VOTE.title[1], 590, '#ffc61a']].forEach(([s, y, c]) => { ctx.strokeText(s, W / 2, y); ctx.fillStyle = c; ctx.fillText(s, W / 2, y); });
  const cards = [['A', VOTE.A, ['#ff4a3d', '#d4001a'], '#ffffff'], ['B', VOTE.B, ['#7fe3ff', '#3a7bff'], '#04163a']];
  cards.forEach(([L, [t1, t2], [c1, c2], ink], i) => {
    const kk = smooth((t - T_CARD - 0.2 - i * 0.15) / 0.35);
    const x = 70 + (1 - kk) * (i ? 300 : -300), y = 720 + i * 300, w = W - 140, h = 240;
    // erst abgedunkelt; wenn die Frage die Option nennt: Klick + Aufploppen
    const tp = T_CARD + 0.2 + (i ? (VOTE.popB ?? 3.2) : (VOTE.popA ?? 0.9)); const u = Math.max(0, t - tp), on = t >= tp ? Math.min(1, u / 0.12) : 0;
    const sc = t >= tp ? 1 - 0.07 * Math.exp(-11 * u) * Math.cos(16 * u) : 0.95;
    ctx.save(); ctx.globalAlpha = k * kk;
    ctx.translate(x + w / 2, y + h / 2); ctx.scale(sc, sc); ctx.translate(-(x + w / 2), -(y + h / 2));
    ctx.filter = `brightness(${0.42 + 0.58 * on}) saturate(${0.25 + 0.75 * on})`;
    ctx.shadowColor = c2; ctx.shadowBlur = 8 + 36 * on;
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
export function applyFrame(t) {
  const tc = Math.min(t, T.CARD);
  placeGondola(G1, tc, 1); placeGondola(G2, tc, 2);
  if (tc > T.SNAP) cableWhip(0.9 * Math.exp(-(tc - T.SNAP) * 1.1), tc, DOCK.z + depS(T.SNAP)); else if (window.__whip) cableWhip(0, 0, 0);
  window.__whip = tc > T.SNAP;
  const G1pos = G1.root.position.clone().setY(0), G2pos = G2.root.position.clone().setY(0), PIT = V(0, 0, 6);

  // Wachen: stehen still, Kopf dreht sich langsam, Gewicht verlagert sich
  GUARD_POS.forEach(([x, z], k) => { const p = V(x, 0, z); setPerson(guards[k], p, yawTo(p, V(x * 0.3, 0, -5)), { v: 0, t: tc + k, seed: k * 3, look: noise(tc, 0.3, k) * 0.45 }); });

  // --- Ich ---
  const me = meState(tc);
  const camPos0 = V(me.pos.x, 1.62, me.pos.z);
  const [ly, lp, hect] = lookAt(tc, camPos0);
  const [gy, gp] = glanceAt(tc);
  let yaw = ly + noise(tc, 0.45, 2) * 0.008;
  let pitch = THREE.MathUtils.clamp(lp + noise(tc, 0.6, 8) * 0.006, -1.05, 0.6);
  const jolt = (tc > T.LURCH ? 0.05 * Math.exp(-(tc - T.LURCH) * 5) * Math.sin((tc - T.LURCH) * 30) : 0) + (tc > T.SNAP ? 0.07 * Math.exp(-(tc - T.SNAP) * 4) * Math.sin((tc - T.SNAP) * 26) : 0) + (tc > T.IMPACT ? 0.025 * Math.exp(-(tc - T.IMPACT) * 6) * Math.sin((tc - T.IMPACT) * 40) : 0);
  const bob = egoBob(me.v, me.ph, me.a, tc);
  // beim Umschauen am Anfang kleine Tritte auf der Stelle
  const shuffle = 0;
  const right = rightOf(yaw);
  const camPos = camPos0.clone().add(V(0, bob.up - shuffle, 0)).addScaledVector(right, bob.side);
  camera.position.copy(camPos);
  camera.rotation.set(pitch - bob.pitch + jolt, yaw + Math.PI, bob.roll + jolt * 0.4);
  camera.fov = 72 + bob.fovAdd; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);

  // --- Mira ---
  const ms = miraState(tc); let myaw, mlook = 0;
  if (ms.phase === 'idle') { const toG = yawTo(M0, tc < 6.8 ? G1pos : V(0.3, 0, 1.6)); myaw = tc < T.TURN_MIRA ? lerpAng(yawTo(M0, V(-6, 0, -9)), toG, smooth((tc - 1.2) / 0.8)) + noise(tc, 0.7, 1) * 0.2 : lerpAng(toG, yawTo(M0, camPos), smooth((tc - T.TURN_MIRA + 0.1) / 0.5)); mlook = tc < T.TURN_MIRA ? noise(tc, 1.8, 3) * 0.5 : 0; }
  else if (ms.phase === 'step') myaw = lerpAng(yawTo(M0, camPos), Math.atan2(dir0.x, dir0.z), smooth((tc - T.GRAB) / 0.5));
  else if (ms.phase === 'run') { myaw = ms.yaw; mlook = 0.5 + noise(tc, 1.6, 2) * 0.2; if (tc > E1 - 0.3) { myaw = lerpAng(ms.yaw, yawTo(ms.pos, G1pos), smooth((tc - E1 + 0.3) / 0.6)); mlook = 0.4 * (1 - smooth((tc - E1) / 0.5)); } }
  else if (ms.phase === 'stand') { myaw = yawTo(ms.pos, tc < T.SNAP + 2.6 ? (tc > T.SNAP ? PIT : G1pos) : tc < VO.mira3 - 0.2 ? KALLE.root.position : tc < VO.mira3 + 3.3 ? camPos : tc < T.GONG2 ? ROCCO.root.position : tc < T.KICK - 0.3 ? G2pos : tc < T.R_TO_MIRA + 0.3 ? VS : ROCCO.root.position); mlook = tc > T.GRAB2 ? 0.6 * Math.sin(tc * 6) : noise(tc, 1.2, 5) * 0.25; }
  else { myaw = ms.v > 0.25 ? ms.yaw : lerpAng(mSim2.yaw(tc), yawTo(ms.pos, camPos), smooth((tc - mSim2.stopTime + 0.25) / 0.6)); if (ms.v > 0.25) mlook = -0.9; }
  setPerson(MIRA, ms.pos, myaw, { v: ms.v, a: ms.a, ph: ms.ph, t: tc, seed: 1, brow: 0.95, look: mlook, mouth: talking('mira', tc), lean: tc > T.GRAB2 && tc < T.PULL + 0.4 ? -0.18 : 0 });
  if (ms.phase === 'stand' && tc < T.GRAB2) { handToMouth(MIRA, Math.max(pulse(tc, T.SNAP + 0.25, T.SNAP + 2.4, 0.3, 0.5), pulse(tc, T.KICK + 0.2, T.KICK + 1.8, 0.25, 0.5)), myaw); }
  const HOLD0 = T.GRAB + 0.25, HOLD1 = T.SNAP + 0.1;
  const grabK = smooth((tc - HOLD0) / 0.35) * (1 - smooth((tc - HOLD1) / 0.3));
  const w = smooth(me.v / 0.8), rr = smooth((me.v - 1.6) / 3.2);
  if (grabK > 0.01) {
    MIRA.root.updateMatrixWorld(true);
    const sR = wpos(MIRA.arm[-1].sh); const myShW = camera.localToWorld(V(-0.22, -0.32, 0.05));
    const meet = sR.clone().lerp(myShW, 0.46).add(V(0, -0.16, 0));
    reachArm(MIRA, -1, sR.clone().add(V(0, -0.55, 0)).lerp(meet.clone().add(V(0, 0.02, 0)), grabK), V(0, -1, 0).addScaledVector(rightOf(myaw), 0.6).normalize());
    const meetC = camera.worldToLocal(meet.clone()); meetC.z = Math.min(meetC.z, -0.3); meetC.y = Math.max(meetC.y, -0.62);
    egoArm(ego[-1], true, V(-0.22, -0.32, 0.05), V(-0.25, -0.75, -0.3).lerp(meetC, grabK), V(-0.5, -1, 0.1).normalize(), 0.75, -0.4);
  } else if (ms.phase === 'door' && tc > mSim2.stopTime + 0.2) {
    const k2 = smooth((tc - mSim2.stopTime - 0.2) / 0.5); MIRA.root.updateMatrixWorld(true);
    reachArm(MIRA, -1, wpos(MIRA.arm[-1].sh).add(V(0, -0.55, 0)).lerp(camera.localToWorld(V(-0.05, -0.28, -0.75)), k2), V(0, -1, 0));
    const kk = smooth((tc - (VO.mira2 + 0.9)) / 0.5); egoArm(ego[-1], kk > 0.02, V(-0.22, -0.32, 0.05), V(-0.25, -0.9, -0.25).lerp(V(-0.08, -0.3, -0.58), kk), V(-0.5, -1, 0.1).normalize(), 0.5, -0.2);
  } else if (w > 0.05) { const sw = Math.sin(me.ph); egoArm(ego[-1], true, V(-0.22, -0.32, 0.05), V(-0.2 - 0.04 * rr, -0.5 + 0.1 * rr * Math.max(0, sw) - (1 - w) * 0.3, -0.3 - 0.2 * sw * (0.4 + rr)), V(0, -1, 0), 0.85, 0); }
  else egoArm(ego[-1], false);
  if (w > 0.05) { const sw = Math.sin(me.ph + Math.PI); egoArm(ego[1], true, V(0.22, -0.32, 0.05), V(0.2 + 0.04 * rr, -0.5 + 0.1 * rr * Math.max(0, sw) - (1 - w) * 0.3, -0.3 - 0.2 * sw * (0.4 + rr)), V(0, -1, 0), 0.85, 0); } else egoArm(ego[1], false);

  // --- Kalle ---
  { let p, y, st = { v: 0, a: 0, ph: 0 };
    if (tc < T.KALLE_ASIDE) { const s = kSim(tc); p = kPath.at(s.s); st = s; y = s.moving ? kSim.yaw(tc) : yawTo(p, G1pos); if (tc < T.RUSH + 0.7) y = lerpAng(yawTo(p, V(-4, 0, -7)), yawTo(p, G1pos), smooth((tc - 2.2) / 0.8)); if (tc > E1 - 0.9) y = lerpAng(y, yawTo(p, camPos), smooth((tc - E1 + 0.9) / 0.6)); }
    else { const ss = stepState(K1, K2, T.KALLE_ASIDE, 1.0, tc); p = ss.pos; st = ss; y = ss.moving ? yawTo(K1, K2) : yawTo(p, tc < T.SNAP + 3 ? (tc > T.SNAP ? PIT : G1pos) : tc < T.GONG2 ? ROCCO.root.position : G2pos); if (tc > T.KALLE_ASIDE + 1.0 && tc < T.KALLE_ASIDE + 1.8) y = lerpAng(yawTo(K1, K2), y, smooth((tc - T.KALLE_ASIDE - 0.8) / 0.6)); }
    if (tc > T.KICK - 0.2 && tc < T.R_TO_MIRA + 1) y = yawTo(p, VS);
    setPerson(KALLE, p, y, { ...st, t: tc, seed: 3, brow: 0.8, mouth: talking('kalle', tc) });
    const armK = smooth((tc - (E1 - 0.6)) / 0.4) * (1 - smooth((tc - T.KALLE_ASIDE - 0.05) / 0.4));
    if (armK > 0.01) { KALLE.root.updateMatrixWorld(true); const sh = wpos(KALLE.arm[1].sh); reachArm(KALLE, 1, sh.clone().add(V(0, -0.6, 0)).lerp(camera.localToWorld(V(0.05, -0.38, -0.62)), armK * 0.85), V(0, -1, 0).addScaledVector(rightOf(y), -0.6).normalize()); }
    handsToHead(KALLE, Math.max(pulse(tc, T.SNAP + 0.2, T.SNAP + 2.3, 0.3, 0.6), pulse(tc, T.KICK + 0.2, T.KICK + 1.9, 0.3, 0.5)), y);
  }
  // --- Rocco ---
  { let p, y, st;
    if (tc < T.RB_GO) { const s = rSim(tc); p = rPath.at(s.s); st = s; y = s.moving ? rSim.yaw(tc) : yawTo(p, G1pos);
      if (tc < 11.0) y = lerpAng(yawTo(p, G1pos), yawTo(p, camPos), pulse(tc, 8.2, 10.3, 0.5, 0.5));
      if (tc > T.SNAP && tc < T.ROCCO_TURN - 0.4) y = yawTo(p, PIT);
      if (tc >= T.ROCCO_TURN - 0.4) y = lerpAng(yawTo(p, PIT), yawTo(p, camPos), smooth((tc - T.ROCCO_TURN + 0.4) / 0.5)); }
    else if (tc < T.R_TO_MIRA) { const s = r2Sim(tc); p = r2Path.at(s.s); st = s; y = s.moving ? r2Sim.yaw(tc) : lerpAng(yawTo(p, G2pos), yawTo(p, VS), smooth((tc - (T.KICK - 0.9)) / 0.4)); }
    else if (tc < T.PULL) { const s = r3Sim(tc); p = r3Path.at(s.s); st = s; y = s.moving ? r3Sim.yaw(tc) : yawTo(p, M_END); }
    else { const s = r4Sim(tc); p = r4Path.at(s.s); st = s; y = s.moving ? r4Sim.yaw(tc) : lerpAng(r4Sim.yaw(tc), yawTo(p, camPos), smooth((tc - r4Sim.stopTime) / 0.6)); }
    const grin = (tc > 8.4 && tc < 10.2) || (tc > T.ROCCO_TURN && tc < T.ROCCO_TURN + 3) || (tc > T.KICK + 0.5 && tc < T.R_TO_MIRA + 0.2) || tc > T.PULL + 2.5;
    setPerson(ROCCO, p, y, { ...st, t: tc, seed: 8, brow: grin ? 0.1 : 0.4, mouth: talking('rocco', tc) + (grin ? 0.35 : 0) });
    ROCCO.root.updateMatrixWorld(true); const f = fwdOf(y), r = rightOf(y);
    // Fingerknacken: Hände vor der Brust ineinander
    const kn = pulse(tc, 8.45, 9.9, 0.3, 0.3); if (kn > 0.01) { const c = wpos(ROCCO.spine).add(V(0, 0.2, 0)).addScaledVector(f, 0.3); for (const s of [-1, 1]) reachArm(ROCCO, s, wpos(ROCCO.arm[s].sh).add(V(0, -0.6, 0)).lerp(c.clone().addScaledVector(r, -s * 0.03), kn), V(0, -1, 0).addScaledVector(r, -s).normalize()); }
    // langsames, höhnisches Klatschen
    // Tritt: Ausholen, Bein nach vorn, zurück
    const u = tc - T.KICK; if (u > -0.36 && u < 0.62) { const L = ROCCO.leg[-1]; let ang, kn2;
      if (u < -0.15) { const k = smooth((u + 0.36) / 0.21); ang = 0.4 * k; kn2 = 1.15 * k; } else if (u < 0.03) { const k = smooth((u + 0.15) / 0.18); ang = 0.4 - 1.95 * k; kn2 = 1.15 * (1 - k) + 0.05; } else if (u < 0.2) { ang = -1.55; kn2 = 0.05; } else { const k = smooth((u - 0.2) / 0.42); ang = -1.55 * (1 - k); kn2 = 0.05 * (1 - k); }
      L.hip.rotation.x = ang; L.kn.rotation.x = kn2; ROCCO.spine.rotation.x += -0.3 * Math.min(1, Math.abs(ang)); for (const sd of [-1, 1]) { ROCCO.arm[sd].sh.rotation.z = sd * 0.5 * Math.min(1, Math.abs(ang)); } }
    const cl = pulse(tc, T.ROCCO_TURN + 0.2, VO.rocco + 2.7, 0.35, 0.35); if (cl > 0.01) { const gap = 0.05 + 0.11 * Math.pow(Math.abs(Math.sin((tc - T.ROCCO_TURN) * 3.4)), 0.7); const c = wpos(ROCCO.spine).add(V(0, 0.24, 0)).addScaledVector(f, 0.4); for (const s of [-1, 1]) reachArm(ROCCO, s, wpos(ROCCO.arm[s].sh).add(V(0, -0.6, 0)).lerp(c.clone().addScaledVector(r, -s * gap), cl), V(0, -0.6, 0).addScaledVector(r, -s).normalize()); }
  }
  // --- Bulle ---
  { let p, y, st;
    if (tc < T.RB_GO + 0.25) { const s = bSim(tc); p = bPath.at(s.s); st = s; y = s.moving ? bSim.yaw(tc) : yawTo(p, tc > T.SNAP ? (tc > T.ROCCO_TURN ? camPos : PIT) : G1pos); if (tc < 11.3) y = yawTo(p, G1pos) + noise(tc, 0.4, 3) * 0.2; }
    else if (tc < T.G2_OPEN + 0.8) { const s = b2Sim(tc); p = b2Path.at(s.s); st = s; y = s.moving ? b2Sim.yaw(tc) : yawTo(p, G2pos); }
    else { const s = b3Sim(tc); p = b3Path.at(s.s); st = s; y = s.moving ? b3Sim.yaw(tc) : lerpAng(b3Sim.yaw(tc), yawTo(p, camPos), smooth((tc - b3Sim.stopTime) / 0.6)); }
    setPerson(BULLE, p, y, { ...st, t: tc, seed: 9, brow: 0.2 });
    if (tc > T.RB_GO + 0.25 && tc < T.G2_OPEN + 1.0) crossArms(BULLE, y); }
  // --- Opfer: rennt zur Tür, wird getreten, stürzt rückwärts in den Abgrund ---
  { const P = VICTIM; const s = vSim(tc); let p, y, st = { v: s.v, a: s.a, ph: s.ph };
    if (tc < T.KICK) { p = vPath.at(s.s); y = s.moving ? vSim.yaw(tc) : lerpAng(yawTo(p, V(0, 0, -0.35)), yawTo(p, RK), smooth((tc - (T.KICK - 0.6)) / 0.35)); if (s.s < 0.01 && !s.moving) { y = yawTo(p, G1pos) + noise(tc, 0.5, 4) * 0.3; const jj = jostle({ seed: 4.4 }, tc, 0, 0.05); p = p.clone().add(jj.off); st = { v: jj.v, a: 0, ph: jj.ph }; } }
    else { const VE = V(2.36, 0, 0.42); const s2 = stepState(VS, VE, T.KICK, 0.42, tc); p = s2.pos; y = yawTo(VS, RK); st = { v: s2.v, a: 0, ph: s2.ph }; }
    setPerson(P, p, y, { ...st, t: tc, seed: 4, brow: tc > T.KICK - 0.4 ? 1 : 0.5, mouth: tc > T.KICK ? 0.95 : 0 });
    if (tc > T.KICK) { const f = tc - T.KICK, g = Math.max(0, tc - T.VFALL); P.root.rotation.order = 'YXZ'; P.root.rotation.x = -(0.55 * smooth(f / 0.42) + 1.6 * g + 1.2 * g * g); P.root.position.y = -0.5 * 9.81 * g * g; P.root.position.add(fwdOf(y).multiplyScalar(-1.1 * g));
      for (const sd of [-1, 1]) { P.arm[sd].sh.rotation.x = -2.3 + 0.4 * Math.sin(tc * 9 + sd); P.arm[sd].sh.rotation.z = sd * 0.6; } P.root.visible = tc < T.VIMPACT - 0.25; }
  }
  // --- Rocco hält Mira am Handgelenk (seine rechte, ihre linke Hand) ---
  { const hk = smooth((tc - T.GRAB2) / 0.3); if (hk > 0.01) { ROCCO.root.updateMatrixWorld(true); MIRA.root.updateMatrixWorld(true); const a1 = wpos(ROCCO.arm[-1].sh), a2 = wpos(MIRA.arm[1].sh); const meet = a1.clone().lerp(a2, 0.55).add(V(0, -0.12, 0));
    reachArm(ROCCO, -1, a1.clone().add(V(0, -0.55, 0)).lerp(meet, hk), V(0, -1, 0)); reachArm(MIRA, 1, a2.clone().add(V(0, -0.55, 0)).lerp(meet.clone().add(V(0, 0.02, 0)), hk), V(0, -1, 0)); } }
  // --- Oma Ruth ---
  { const s = ruthSim(tc); const p = ruthPath.at(s.s); const y = s.moving ? ruthSim.yaw(tc) : yawTo(p, tc < T.RUTH_GO ? G1pos : camPos);
    setPerson(RUTH, p, y, { v: s.v * 1.5, a: 0, ph: s.ph, t: tc, seed: 11, brow: 1, lean: 0.22, mouth: talking('ruth', tc) });
    if (tc < T.RUTH_GO) handToMouth(RUTH, pulse(tc, T.SNAP + 0.3, T.SNAP + 3.5, 0.3, 0.6), y);
    reach(RUTH, smooth((tc - VO.ruth2) / 0.4), y, camPos.clone().setY(1.3), 1); }

  // --- Statisten ---
  for (const c of crowd) {
    const P = c.P;
    if (c.board && tc >= T.G1_DEP) {   // in der Kabine, fallen mit
      if (P.root.parent !== G1.cabin) G1.cabin.add(P.root);
      const ly2 = Math.PI + (c.seed - 5) * 0.12; P.root.position.set(c.slot[0], CAB.FLOOR, c.slot[1]); P.root.rotation.set(0, ly2, 0); P.root.visible = G1.body.visible;
      poseLoco(P, { v: 0, t: tc, seed: c.seed, brow: 1, look: noise(tc, 1.5, c.seed) * 0.6, mouth: tc > T.LURCH ? 0.9 : 0 });
      if (tc > T.LURCH) { const k = smooth((tc - T.LURCH) / 0.25); for (const s of [-1, 1]) { P.arm[s].sh.rotation.x = lerp(P.arm[s].sh.rotation.x, -2.5 + 0.3 * Math.sin(tc * 7 + c.seed + s), k); P.arm[s].sh.rotation.z = lerp(P.arm[s].sh.rotation.z, s * 0.35, k); P.arm[s].el.rotation.x = lerp(P.arm[s].el.rotation.x, -0.7, k); } }
      continue;
    }
    if (P.root.parent !== scene) scene.add(P.root);
    const s = c.sim(tc); let p, y, st = { v: s.v, a: s.a, ph: s.ph }, mouth = 0, look = 0, brow = 0.7, after = null;
    const started = s.s > 0.01 || s.moving;
    if (!started) {   // ---- vor dem Ansturm: normales Verhalten ----
      p = c.home.clone(); const toG = yawTo(p, G1pos); const notice = smooth((tc - (1.0 + (c.seed % 1) * 3.0)) / 0.8);  // jeder bemerkt die Durchsage/Gondel zu seiner Zeit
      if (c.kind === 'group') { const toC = yawTo(p, c.cen); y = lerpAng(toC, toG, notice * (c.gi === 0 ? 0.9 : 0.6)); const spk = Math.floor(tc * 0.55 + c.gs) % c.gn; const isSpk = spk === c.gi; mouth = isSpk ? Math.abs(Math.sin(tc * 11 + c.seed)) * 0.7 * (1 - 0.6 * notice) : 0; look = isSpk ? 0 : noise(tc, 0.8, c.seed) * 0.3;
        after = () => { gesture(P, isSpk ? 0.85 * (1 - 0.5 * notice) : 0, y, tc, c.seed); if (c.gi === 0) point(P, pulse(tc, 3.0 + (c.seed % 1), 6.2 + (c.seed % 1), 0.4, 0.5), y, G1.root.position.clone().add(V(0, -3.5, 0))); }; }
      else if (c.kind === 'sit') { y = c.face + notice * angDiff(c.face, toG) * 0.5; const sk = 1 - smooth((tc - c.standT) / 0.85); look = noise(tc, 0.6, c.seed) * 0.4; after = () => sitPose(P, sk); st = { v: 0, a: 0, ph: 0 }; }
      else if (c.kind === 'pace') { const per = c.period, u = (tc / per + c.pph) * 2; const n = Math.floor(u), fr = u - n; const e = smooth(fr); const [A, B] = n % 2 ? [c.B, c.A] : [c.A, c.B];
        p = A.clone().lerp(B, e); const v = (smooth(fr + 0.01) - smooth(fr - 0.01)) / 0.02 * 2 / per * A.distanceTo(B); st = { v, a: 0, ph: (n + e) * A.distanceTo(B) * 2 * Math.PI / 1.5 }; y = v > 0.15 ? yawTo(A, B) : lerpAng(yawTo(A, B), yawTo(B, A), smooth((fr - 0.85) / 0.15)); look = noise(tc, 1.2, c.seed) * 0.4; }
      else { y = lerpAng(c.face, toG, notice * 0.8); look = noise(tc, 1.0, c.seed) * 0.5; if (c.crossed) after = () => crossArms(P, y); }
      if (c.kind !== 'pace') { const jj = jostle(c, tc, 0, 0.05); p.add(jj.off); if (c.kind !== 'sit') st = { v: jj.v, a: 0, ph: jj.ph }; }
      brow = 0.3 + notice * 0.6;
    } else {   // ---- Ansturm ----
      p = c.path.at(s.s); y = s.moving ? c.sim.yaw(tc) : yawTo(p, G1pos); brow = 1;
      if (!s.moving && tc > c.arrive) {   // angekommen: drängeln, recken, nach dem Absturz zurückweichen
        const jj = jostle(c, tc, c.arrive, c.pusher ? 0.12 : 0.18); p = p.clone().add(jj.off); st = { v: jj.v, a: 0, ph: jj.ph };
        if (c.pusher && tc > T.G1_CLOSE) { const bs = stepState(c.path.at(c.path.L), c.pushBack, T.G1_CLOSE + 0.1, 1.0, tc); p = bs.pos.add(jj.off); if (bs.moving) st = bs; }
        if (tc > T.SNAP + 0.15) { const bs = stepState(V(0, 0, 0), c.back, T.SNAP + 0.15 + (c.seed % 1) * 0.3, 0.75, tc); p.add(bs.pos); if (bs.moving) st = bs; }
        y = yawTo(p, tc > T.SNAP ? PIT : G1pos) + noise(tc, 0.9, c.seed) * 0.25; if (tc > T.GONG2 + 0.5 + (c.seed % 1)) y = lerpAng(y, yawTo(p, G2pos), 0.8); if (tc > T.KICK + 0.1 + (c.seed % 1) * 0.3 && tc < T.R_TO_MIRA + 1.5) y = yawTo(p, VS);
        mouth = (tc > T.SNAP && tc < T.SNAP + 1.6) || (tc > T.KICK && tc < T.KICK + 1.2) ? 0.8 : (Math.sin(tc * 1.3 + c.seed * 5) > 0.75 ? Math.abs(Math.sin(tc * 12)) * 0.6 : 0);
        const sh = Math.max(pulse(tc, T.SNAP + 0.1 + (c.seed % 1) * 0.3, T.SNAP + 2.2 + (c.seed % 1) * 1.5, 0.3, 0.6), pulse(tc, T.KICK + 0.15 + (c.seed % 1) * 0.3, T.KICK + 2.0 + (c.seed % 1), 0.25, 0.6));
        const kind = Math.floor(c.seed * 3) % 3;
        after = () => { if (kind === 0) handsToHead(P, sh, y); else if (kind === 1) handToMouth(P, sh, y); else point(P, sh * 0.9, y, V(0, -2, 5));
          if (c.pusher && tc < T.G1_CLOSE + 0.2) reach(P, pulse(tc, c.arrive, T.G1_CLOSE, 0.25, 0.2), y, V(c.path.at(c.path.L).x * 0.5, 1.2, DOOR_Z + 0.5), (c.seed % 1) < 0.5 ? -1 : 1);
          else if (tc < T.G1_CLOSE && tc > T.G1_OPEN && (c.seed % 1) < 0.3) reach(P, 0.7 * pulse(tc, c.arrive, T.G1_CLOSE, 0.3, 0.3), y, V(0, 1.4, DOOR_Z + 0.6)); };
      } else after = () => { if (c.pers === 'hesitant' && s.v < 1.0) handToMouth(P, 0.6, y); };
      look = s.moving ? noise(tc, 1.4, c.seed) * 0.3 : noise(tc, 0.8, c.seed) * 0.5;
    }
    if (p.distanceTo(camPos.clone().setY(0)) < 0.55) { P.root.visible = false; continue; }
    setPerson(P, p, y, { ...st, t: tc, seed: c.seed, look, brow, mouth });
    if (after) after();
  }
}

const out = document.createElement('canvas'); out.width = W * SS; out.height = H * SS; const octx = out.getContext('2d'); octx.setTransform(SS, 0, 0, SS, 0, 0);
window.renderAt = async (t, q = 0.92) => {
  applyFrame(t); applyFrame(t);   // 2× damit Blickziele die aktuellen Positionen haben
  composer.render();
  octx.filter = 'contrast(1.12) saturate(0.88)'; octx.drawImage(renderer.domElement, 0, 0, W, H); octx.filter = 'none';
  const vg = octx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  if (t < T.CARD) { overlay(octx, t); nameTags(octx, t); frozen = null; } else endCard(octx, t);
  return out.toDataURL('image/jpeg', q);
};
window.renderPNG = async t => { await window.renderAt(t); return out.toDataURL('image/png'); };
window.__glLost = () => renderer.getContext().isContextLost();
window.TIMES = { ...T, VO, END, E1, BOARD_LAST: window.BOARD_LAST, mira2Stop: mSim2.stopTime, ruthStop: ruthSim.stopTime, r3Stop: r3Sim.stopTime, r4Stop: r4Sim.stopTime, vStop: vSim.stopTime, b3Stop: b3Sim.stopTime, kStop: kSim.stopTime, crowd: crowd.length };
window.traceAt = t => { applyFrame(t); applyFrame(t); const q = camera.quaternion; return [camera.position.x, camera.position.y, camera.position.z, q.x, q.y, q.z, q.w]; };
window.dbgAt = t => { window.traceAt(t); const f = v => v.toArray().map(x => x.toFixed(2)).join(','); return `cam ${f(camera.position)} | mira ${f(MIRA.root.position)} | rocco ${f(ROCCO.root.position)} | ruth ${f(RUTH.root.position)}`; };
window.voicePan = () => { const SPK = { mira: MIRA, kalle: KALLE, rocco: ROCCO, ruth: RUTH }; return window.VOICE_LINES.map(l => { if (l.who === 'ansage') return { k: l.k, pan: 0, dist: 0 }; const m = (l.a + l.b) / 2; window.traceAt(m); const hp = l.who === 'crowd' ? V(3.6, 1.5, -2.3) : wpos(SPK[l.who].head); const q = camera.worldToLocal(hp.clone()); const d = q.length(); return { k: l.k, pan: Math.max(-1, Math.min(1, q.x / Math.max(0.6, Math.hypot(q.x, q.z)))) , behind: q.z > 0, dist: +d.toFixed(2) }; }); };
window.VIDEO_READY = true;
window.debugView = (t, p, l, hide) => { applyFrame(t); applyFrame(t); const hid = []; if (hide) { const f = new Function('o', 'return ' + hide); scene.traverse(o => { if (o.isMesh && o.visible && f(o)) { o.visible = false; hid.push(o); } }); } camera.position.set(...p); camera.lookAt(...l); camera.updateMatrixWorld(true); composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); hid.forEach(o => o.visible = true); return out.toDataURL('image/jpeg', 0.9); };
window.debugHit = (t, p, l) => { applyFrame(t); applyFrame(t); const rc = new THREE.Raycaster(new THREE.Vector3(...p), new THREE.Vector3(...l).sub(new THREE.Vector3(...p)).normalize()); return rc.intersectObjects(scene.children, true).slice(0, 6).map(h => [h.object.type, h.object.geometry.type, h.object.material.color ? h.object.material.color.getHexString() : '', h.object.material.opacity, h.distance.toFixed(2), h.object.getWorldPosition(new THREE.Vector3()).toArray().map(x => x.toFixed(1)).join(','), h.object.geometry.parameters ? JSON.stringify(h.object.geometry.parameters).slice(0, 80) : ''].join(' | ')); };
window.debugFind = (t, p, l, px, py) => { applyFrame(t); applyFrame(t); camera.position.set(...p); camera.lookAt(...l); camera.updateMatrixWorld(true);
  const gl = renderer.getContext(); const read = () => { renderer.setRenderTarget(null); renderer.render(scene, camera); const b = new Uint8Array(4); gl.readPixels(px, py, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return b[0] + b[1] + b[2]; };
  renderer.setSize(108, 192, false); const base = read(); const res = [base]; const list = []; scene.traverse(o => { if (o.isMesh && o.visible) list.push(o); });
  for (const o of list) { o.visible = false; const v = read(); o.visible = true; if (Math.abs(v - base) > 20) res.push([o.geometry.type, o.material.type, o.material.color && o.material.color.getHexString(), o.name, o.parent && o.parent.type, o.getWorldPosition(new THREE.Vector3()).toArray().map(x => x.toFixed(2)).join(','), JSON.stringify(o.geometry.parameters || {}).slice(0, 90), v].join(' | ')); }
  renderer.setSize(W, H, false); return res; };
