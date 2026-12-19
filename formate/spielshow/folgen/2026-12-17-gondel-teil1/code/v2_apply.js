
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
