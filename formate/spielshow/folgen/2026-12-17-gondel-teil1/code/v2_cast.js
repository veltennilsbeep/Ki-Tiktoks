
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
