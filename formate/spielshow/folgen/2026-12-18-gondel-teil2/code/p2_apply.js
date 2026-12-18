
// ================= POSEN =================
// Knien (k = 1 kniet): Becken runter, Oberschenkel nach vorn, Unterschenkel flach nach hinten
function kneelPose(P, k) { if (k < 0.001) return; P.pelvis.position.y = lerp(P.pelvis.position.y, 0.52, k); P.spine.rotation.x = lerp(P.spine.rotation.x, 0.3, k);
  for (const s of [-1, 1]) { const L = P.leg[s]; L.hip.rotation.x = lerp(L.hip.rotation.x, s < 0 ? -0.35 : -1.2, k); L.kn.rotation.x = lerp(L.kn.rotation.x, s < 0 ? 1.75 : 1.35, k); L.ft.rotation.x = lerp(L.ft.rotation.x, 0.2, k); } }
// Ducken in der Ecke: Knie leicht gebeugt, Schultern hoch
function cowerPose(P, k) { if (k < 0.001) return; P.pelvis.position.y = lerp(P.pelvis.position.y, 0.84, k); P.spine.rotation.x = lerp(P.spine.rotation.x, 0.22, k);
  for (const s of [-1, 1]) { const L = P.leg[s]; L.hip.rotation.x = lerp(L.hip.rotation.x, -0.35, k); L.kn.rotation.x = lerp(L.kn.rotation.x, 0.65, k); L.ft.rotation.x = lerp(L.ft.rotation.x, -0.25, k); } }

// ================= FRAME =================
export function applyFrame(t) {
  const tc = Math.min(t, T.CARD);
  placeG2(tc);
  const floorY = cabFloorY();
  // Warnlampe
  const wOn = tc > T.SAG + 0.1 && Math.sin((tc - T.SAG) * 9) > -0.2; warnMat.emissiveIntensity = wOn ? 2.2 : 0.05; warnLight.intensity = wOn ? 5 : 0;
  leverG.userData.h.rotation.x = -1.1 * smooth((tc - T.LEVER + 0.1) / 0.2);

  // Wachen
  GUARD_POS.forEach(([x, z], k) => { const p = V(x, 0, z); setPerson(guards[k], p, yawTo(p, V(x * 0.3, 0, 4)), { v: 0, t: tc + k, seed: k * 3, look: noise(tc, 0.3, k) * 0.45 }); });

  // ---------- Ich (Kamera) ----------
  let camPos, me = { v: 0, ph: 0, a: 0 }, bobOn = 1, kneelH = 0;
  const RUN0 = V(-0.15, 0, -2.25), EDGE = V(-0.08, 0, -0.06);
  if (tc < T.JUMP) {   // Sprint zur Kante
    const u = tc / T.JUMP; const p = RUN0.clone().lerp(EDGE, u * (0.82 + 0.18 * u)); me = { v: 3.3, ph: tc * 11.5, a: 1.5 };
    camPos = V(p.x, 1.6, p.z);
  } else if (tc < T.CATCH) {   // Flug: Bogen von der Kante zur Kabinenkante
    const u = (tc - T.JUMP) / (T.CATCH - T.JUMP); const A = V(EDGE.x, 1.6, EDGE.z), B = cab(J_HANG.x, 0.34, J_HANG.z);
    camPos = A.clone().lerp(B, s5(u)).add(V(0, 0.28 * Math.sin(Math.PI * u), 0)); bobOn = 0;
  } else if (tc < T.PULL0) {   // hängt mit dem Oberkörper auf dem Boden, Beine baumeln
    const u = tc - T.CATCH; camPos = cab(J_HANG.x + 0.02 * Math.sin(u * 3.1), 0.34 - 0.09 * Math.exp(-u * 4) * Math.cos(u * 9) - 0.03 * Math.sin(u * 2.2), J_HANG.z + 0.02 * Math.sin(u * 2.5)); bobOn = 0;
  } else if (tc < T.PULL1) {   // reingezogen: über die Kante aufs Knie, dann hoch
    const u = (tc - T.PULL0) / (T.PULL1 - T.PULL0); const A = cab(J_HANG.x, 0.34, J_HANG.z), M = cab(-0.08, 0.95, -0.95), B = cab(J_IN.x, 1.56, J_IN.z);
    camPos = u < 0.5 ? A.clone().lerp(M, s5(u / 0.5)) : M.clone().lerp(B, s5((u - 0.5) / 0.5)); bobOn = 0;
  } else {
    // drin: stehen – gegen die Tür gedrückt – zurück – an der Tür knien
    let lp, h = 1.56;
    if (tc < T.BPUSH) lp = J_IN.clone();
    else if (tc < T.BREL) { const st = stepState(J_IN, J_DOOR, T.BPUSH, 0.75, tc); lp = st.pos; me = { v: st.v, ph: st.ph, a: 0 }; h = 1.56 - 0.12 * smooth((tc - T.BPUSH) / 0.6); }
    else if (tc < T.KNEEL) { const st = stepState(J_DOOR, J_BACK, T.BREL, 0.6, tc); lp = st.pos; me = { v: st.v, ph: st.ph, a: 0 }; h = 1.44 + 0.12 * smooth((tc - T.BREL) / 0.5); }
    else { const st = stepState(J_BACK, J_KNEEL, T.KNEEL, 0.75, tc); lp = st.pos; me = { v: st.v * 0.6, ph: st.ph, a: 0 }; kneelH = smooth((tc - T.KNEEL - 0.25) / 0.7); h = lerp(1.56, 0.88, kneelH); }
    camPos = cab(lp.x, h, lp.z);
  }
  const [ly, lp0] = lookAt(tc, camPos);
  let yaw = ly + noise(tc, 0.45, 2) * 0.008, pitch = THREE.MathUtils.clamp(lp0 + noise(tc, 0.6, 8) * 0.006, -1.25, 0.75);
  let jolt = 0; for (const [tj, , amp] of JOLTS) if (tc > tj) { const u = tc - tj; jolt += amp * 0.06 * Math.exp(-u * 5) * Math.sin(u * 30); }
  if (tc > T.CATCH && tc < T.CATCH + 0.6) { const u = tc - T.CATCH; jolt += 0.07 * Math.exp(-u * 7) * Math.sin(u * 32); }
  if (tc > T.BPUSH && tc < T.BPUSH + 0.6) { const u = tc - T.BPUSH; jolt += 0.05 * Math.exp(-u * 6) * Math.sin(u * 25); }
  const bob = egoBob(me.v * bobOn, me.ph, me.a, tc);
  const right = rightOf(yaw);
  camPos.add(V(0, bob.up, 0)).addScaledVector(right, bob.side);
  // gegen die Tür gedrückt: Oberkörper hängt leicht nach hinten raus
  const lean = pulse(tc, T.BPUSH + 0.3, T.BREL, 0.5, 0.4); camPos.addScaledVector(fwdOf(yaw), -0.22 * lean);
  const over = Math.max(0.5 * pulse(tc, VO.timo_hoch + 0.6, T.BOOT + 0.1, 0.6, 0.45), smooth((tc - T.REACH) / 1.1)); if (over > 0.001) camPos.add(cab(J_KNEEL.x, 0, -1.3).sub(cab(J_KNEEL.x, 0, J_KNEEL.z)).setY(0).normalize().multiplyScalar(0.16 * over)).add(V(0, -0.14 * over, 0));
  const roll = bob.roll + jolt * 0.4 + 0.05 * lean * Math.sin(tc * 2.1) + G2.body.rotation.z * 0.6;
  camera.position.copy(camPos);
  camera.rotation.set(pitch - bob.pitch + jolt + 0.08 * lean, yaw + Math.PI, roll);
  camera.fov = 72 + bob.fovAdd + 4 * pulse(tc, T.JUMP, T.CATCH + 0.2, 0.15, 0.3); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  const toCam = w => camera.worldToLocal(w.clone());

  // ---------- Ego-Arme ----------
  const SL = V(-0.22, -0.32, 0.05), SR = V(0.22, -0.32, 0.05);
  if (tc < T.JUMP) { for (const s of [-1, 1]) { const sw = Math.sin(me.ph + (s > 0 ? Math.PI : 0)); egoArm(ego[s], true, s < 0 ? SL : SR, V(s * 0.24, -0.42 + 0.1 * Math.max(0, sw), -0.32 - 0.24 * sw), V(0, -1, 0), 0.85, 0); } }
  else if (tc < T.PULL1 + 0.1) {   // Hände auf dem Kabinenboden (links: Mira hält das Handgelenk)
    const k = smooth((tc - T.JUMP) / 0.25);
    for (const s of [-1, 1]) { const hw = cab(J_HANG.x + s * 0.3, 0.03, -1.22 + (s < 0 ? 0.12 : 0)); let hl = toCam(hw); if (tc > T.PULL0) hl.lerp(V(s * 0.25, -0.45, -0.35), smooth((tc - T.PULL0 - 0.3) / 0.5));
      egoArm(ego[s], true, s < 0 ? SL : SR, V(s * 0.24, -0.15, -0.5).lerp(hl, k), V(s * 0.6, -1, 0.2).normalize(), 0.9, 0); } }
  else if (tc > T.BGRAB && tc < T.BREL + 0.25) {   // an Bulles Unterarmen festkrallen
    BULLE.root.updateMatrixWorld(true); const k = pulse(tc, T.BGRAB, T.BREL, 0.3, 0.25);
    for (const s of [-1, 1]) { const el = toCam(wpos(BULLE.arm[s].el)); egoArm(ego[s], k > 0.02, s < 0 ? SL : SR, V(s * 0.25, -0.62, -0.25).lerp(el, k), V(s * 0.6, -1, 0).normalize(), 0.95, 0); } }
  else if (tc > T.KNEEL + 0.4) {   // kniet: links am Türrahmen, rechts Richtung Timo
    const kL = smooth((tc - T.KNEEL - 0.5) / 0.5);
    egoArm(ego[-1], true, SL, V(-0.25, -0.62, -0.25).lerp(toCam(cab(-0.66, 0.55, -1.25)), kL), V(-0.6, -1, 0).normalize(), 0.95, 0);
    const reachK = Math.max(0.55 * pulse(tc, VO.timo_hoch + 0.6, T.BOOT + 0.1, 0.6, 0.45), smooth((tc - T.REACH) / 1.1));
    const tgt = cab(HANG_X + 0.02, 0.02 - 0.06 * smooth((tc - T.REACH) / 1.1), -1.4);
    egoArm(ego[1], reachK > 0.02, SR, V(0.25, -0.6, -0.25).lerp(toCam(tgt), reachK), V(0.5, -1, 0).normalize(), 0.3 + 0.4 * reachK, 0);
  } else { egoArm(ego[-1], false); egoArm(ego[1], false); }

  // ---------- Mira ----------
  { let lp, yaw2, st = { v: 0, a: 0, ph: 0 }, kn = 0, look = 0;
    if (tc < T.PULL0 - 0.1) { lp = M_DOOR.clone(); yaw2 = Math.PI; kn = smooth((tc - 0.35) / 0.5) * (1 - smooth((tc - T.PULL0) / 0.5)); look = 0.35; }
    else { const s = legs(miraLegs, tc); lp = s.pos; st = s; kn = (1 - smooth((tc - T.PULL0) / 0.5));
      const tgt = tc < T.BGRAB ? J_IN : tc < T.BREL + 0.4 ? B_PUSH : tc < VO.mira_seil - 0.4 ? TM0.clone().lerp(L2(HANG_X, -1.4), smooth((tc - T.PUSH) / 0.6)) : J_KNEEL;
      yaw2 = s.moving ? Math.atan2(s.pos.x - M_IN.x, s.pos.z - M_IN.z) * 0 + yawTo(lp, tgt) : yawTo(lp, tgt); }
    setPersonC(MIRA, lp, yaw2, { ...st, t: tc, seed: 1, brow: 0.95, look, mouth: talking('mira', tc) });
    kneelPose(MIRA, kn);
    if (kn > 0.05) { // beide Hände um Julians linkes Handgelenk
      const wr = cab(J_HANG.x - 0.3, 0.06, -1.15); const pull = smooth((tc - T.PULL0) / 0.6); wr.lerp(cab(-0.2, 0.75, -0.75), pull);
      for (const s of [-1, 1]) reachArm(MIRA, s, wpos(MIRA.arm[s].sh).add(V(0, -0.5, 0)).lerp(wr.clone().add(V(s * 0.04, 0, 0)), smooth((tc - 0.75) / 0.35)), V(0, -1, 0)); }
    if (tc > T.BGRAB + 1.0 && tc < T.BREL + 0.3) { const k = pulse(tc, T.BGRAB + 1.1, T.BREL + 0.1, 0.3, 0.3); BULLE.root.updateMatrixWorld(true); const e = wpos(BULLE.arm[-1].el); for (const s of [-1, 1]) reachArm(MIRA, s, wpos(MIRA.arm[s].sh).add(V(0, -0.5, 0)).lerp(e.clone().add(V(0, s * 0.05, 0)), k), V(0, -1, 0)); }
    if (tc > T.PUSH - 0.1 && tc < VO.mira_seil - 0.3) handToMouth(MIRA, pulse(tc, T.PUSH, VO.mira_seil - 0.5, 0.25, 0.4), yaw2);
    if (tc > VO.mira_seil - 0.3) gesture(MIRA, pulse(tc, VO.mira_seil - 0.1, VO.mira_seil + 2.6, 0.3, 0.4), yaw2, tc, 2);
    if (tc > VO.mira_fuenf - 0.2 && tc < VO.mira_fuenf + 3.5) gesture(MIRA, pulse(tc, VO.mira_fuenf, VO.mira_fuenf + 3.3, 0.25, 0.35), yaw2, tc, 1);
  }

  // ---------- Rocco ----------
  { const s = legs(roccoLegs, tc); const lp = s.pos; let yaw2;
    const tgt = tc < 4.4 ? J_IN : tc < T.LEVER - 0.8 ? (tc < VO.timo_leicht + 1 ? TM0 : J_IN) : tc < T.LEVER + 0.5 ? L2(1.6, 0.55) : tc < T.RGO - 0.3 ? J_IN : tc < T.PUSH ? TIMO_LP() : tc < T.BOOT - 0.5 ? L2(HANG_X, -1.4) : tc < VO.rocco_lass + 2.9 ? J_KNEEL : L2(HANG_X, -1.4);
    yaw2 = s.moving ? lerpAng(s.yawM ?? yawTo(lp, tgt), yawTo(lp, tgt), 0.5) : yawTo(lp, tgt);
    const grin = (tc > 3.9 && tc < 6) || (tc > VO.rocco_neue && tc < 17.5) || (tc > VO.rocco_dann && tc < T.HANG + 1.5) || tc > VO.rocco_lass;
    setPersonC(ROCCO, lp, yaw2, { ...s, t: tc, seed: 8, brow: grin ? 0.1 : 0.4, mouth: talking('rocco', tc) + (grin ? 0.35 : 0) });
    ROCCO.root.updateMatrixWorld(true);
    // Not-Hebel
    const lk = pulse(tc, T.LEVER - 0.25, T.LEVER + 0.35, 0.25, 0.3); if (lk > 0.01) reachArm(ROCCO, -1, wpos(ROCCO.arm[-1].sh).add(V(0, -0.55, 0)).lerp(cab(CAB.CW / 2 - 0.24, 1.3, 0.55), lk), V(0, -1, 0));
    // Timo packen und zur Tür zerren
    const gk = pulse(tc, T.RGRAB - 0.15, T.PUSH + 0.15, 0.25, 0.25); if (gk > 0.01) { TIMO.root.updateMatrixWorld(true); const c = wpos(TIMO.spine).add(V(0, 0.28, 0)); for (const sd of [-1, 1]) reachArm(ROCCO, sd, wpos(ROCCO.arm[sd].sh).add(V(0, -0.55, 0)).lerp(c.clone().addScaledVector(rightOf(yaw2), -sd * 0.1), gk), V(0, -1, 0).addScaledVector(rightOf(yaw2), -sd * 0.6).normalize()); }
    // Stoß: Arme schnellen nach vorn
    const pk = pulse(tc, T.PUSH - 0.05, T.PUSH + 0.45, 0.08, 0.35); if (pk > 0.01) for (const sd of [-1, 1]) reachArm(ROCCO, sd, wpos(ROCCO.arm[sd].sh).add(V(0, -0.55, 0)).lerp(wpos(ROCCO.arm[sd].sh).addScaledVector(fwdOf(yaw2), 0.58).add(V(0, -0.05, 0)), pk), V(0, -1, 0));
    // Stiefel neben Timos Fingern
    const bk = pulse(tc, T.BOOT, 60, 0.5, 0.3); if (bk > 0.01) { const L = ROCCO.leg[-1]; L.hip.rotation.x = lerp(L.hip.rotation.x, -0.62, bk); L.kn.rotation.x = lerp(L.kn.rotation.x, 0.55, bk); L.ft.rotation.x = lerp(L.ft.rotation.x, 0.15, bk); ROCCO.spine.rotation.x += -0.06 * bk; }
    // knackt mit den Fingern, als Timo fleht
    const cr = pulse(tc, VO.timo_bitte + 0.6, T.RGO - 0.1, 0.3, 0.3); if (cr > 0.01) { const c = wpos(ROCCO.spine).add(V(0, 0.2, 0)).addScaledVector(fwdOf(yaw2), 0.3); for (const sd of [-1, 1]) reachArm(ROCCO, sd, wpos(ROCCO.arm[sd].sh).add(V(0, -0.6, 0)).lerp(c.clone().addScaledVector(rightOf(yaw2), -sd * 0.03), cr), V(0, -1, 0).addScaledVector(rightOf(yaw2), -sd).normalize()); }
    if (tc > VO.rocco_lass && tc < VO.rocco_lass + 3) point(ROCCO, pulse(tc, VO.rocco_lass + 1.3, VO.rocco_lass + 2.9, 0.25, 0.3), yaw2, camera.position);
  }

  // ---------- Bulle ----------
  { const s = legs(bulleLegs, tc); const lp = s.pos; const tgt = tc < T.BGRAB - 0.6 ? (tc < T.SAG ? J_IN : L2(0.3, 0.2)) : tc < T.BREL + 0.3 ? J_IN.clone().lerp(J_DOOR, smooth((tc - T.BPUSH) / 0.75)) : tc < T.PUSH ? TM0 : L2(HANG_X, -1.3);
    const yaw2 = yawTo(lp, tgt);
    setPersonC(BULLE, lp, yaw2, { ...s, t: tc, seed: 5, brow: -0.45, look: 0, mouth: 0.33 });
    const gk = pulse(tc, T.BGRAB, T.BREL, 0.3, 0.3);
    if (gk > 0.01) { BULLE.root.updateMatrixWorld(true); for (const sd of [-1, 1]) reachArm(BULLE, sd, wpos(BULLE.arm[sd].sh).add(V(0, -0.55, 0)).lerp(camera.localToWorld(V(sd * 0.11, -0.3, -0.12)), gk), V(0, -1, 0).addScaledVector(rightOf(yaw2), -sd * 0.7).normalize()); }
    else if (tc < T.BGRAB - 0.6 || tc > T.BREL + 1.0) crossArms(BULLE, yaw2);
  }

  // ---------- Timo ----------
  { const P = TIMO; let lp, yaw2, st = { v: 0, a: 0, ph: 0 };
    if (tc < T.PUSH) {
      const s = legs(timoLegs, tc); lp = s.pos; st = s;
      const tgt = tc < VO.timo_leicht - 0.3 ? (tc < T.SAG ? L2(0.5, 0.3) : J_IN) : tc < VO.timo_leicht + 3.9 ? J_IN : tc < T.RGO ? (tc < T.BREL ? J_DOOR : J_IN) : tc < T.DRAG ? R_TIMO : L2(-0.4, -1.3);
      yaw2 = yawTo(lp, tgt) + (tc > T.DRAG ? 0.4 * Math.sin(tc * 9) : 0);
      setPersonC(P, lp, yaw2, { ...st, t: tc, seed: 11, brow: 1, look: 0.2 * Math.sin(tc * 5), mouth: talking('timo', tc) + (tc > T.RGRAB ? 0.6 : 0), lean: tc > T.DRAG ? -0.2 : 0 });
      cowerPose(P, smooth((tc - T.SAG) / 0.5) * (1 - smooth((tc - T.RGRAB) / 0.3)) * (1 - 0.6 * pulse(tc, VO.timo_leicht, VO.timo_leicht + 3.7, 0.4, 0.4)));
      if (tc > T.SAG && tc < T.RGRAB) { const kk = pulse(tc, T.SAG + 0.2, T.RGRAB, 0.4, 0.2) * (1 - 0.5 * pulse(tc, VO.timo_leicht, VO.timo_leicht + 3.6, 0.3, 0.3)); handsToHead(P, kk, yaw2); }
      if (tc > VO.timo_bitte && tc < VO.timo_bitte + 4) gesture(P, pulse(tc, VO.timo_bitte + 0.05, VO.timo_bitte + 3.8, 0.2, 0.3), yaw2, tc, 4);
      if (tc > T.RGRAB) { P.root.updateMatrixWorld(true); const r = wpos(ROCCO.head).add(V(0, -0.3, 0)); for (const sd of [-1, 1]) reach(P, smooth((tc - T.RGRAB) / 0.3), yaw2, r, sd); }
    } else {
      // rausgestoßen: kippt rückwärts aus der Tür, fängt sich an der Kante, hängt
      const f = tc - T.PUSH; const out = cab(HANG_X, 0, -1.3);
      const standW = cab(TM_DOOR.x, 0, TM_DOOR.z), hangW = cab(HANG_X, -1.76, -1.5);
      const slip = tc > T.SLIP ? 0.03 * smooth((tc - T.SLIP) / 0.12) : 0;
      if (f < 0.5) { const u = s5(f / 0.5); P.root.position.copy(standW.clone().lerp(hangW, u).add(V(0, 0.35 * Math.sin(Math.PI * u) - 0.1, 0))); P.root.rotation.set(-0.9 * Math.sin(Math.PI * u) * 0.8, 0, 0.2 * Math.sin(Math.PI * u), 'YXZ'); }
      else { const u = f - 0.5; P.root.position.copy(hangW).add(V(0, -0.06 * Math.exp(-u * 3) * Math.cos(u * 9) - slip, 0)); P.root.rotation.set(0.12 * Math.sin(u * 1.9) * Math.exp(-u * 0.1) + G2.body.rotation.x, 0, 0.06 * Math.sin(u * 1.3) + (tc > T.SLIP ? 0.1 * smooth((tc - T.SLIP) / 0.3) : 0), 'YXZ'); }
      P.root.visible = true; poseLoco(P, { v: 0, t: tc, seed: 11, brow: 1, look: -0.5, mouth: talking('timo', tc) + 0.5 });
      // Beine baumeln
      for (const sd of [-1, 1]) { const L = P.leg[sd]; L.hip.rotation.x = -0.15 + 0.25 * Math.sin(tc * 2.4 + sd); L.kn.rotation.x = 0.35 + 0.2 * Math.sin(tc * 2.9 + sd * 2); }
      P.head.rotation.x = -1.05; P.head.rotation.y = 0;
      // Hände an der Kante (links rutscht bei SLIP ab und greift nach oben ins Leere)
      P.root.updateMatrixWorld(true);
      for (const sd of [-1, 1]) { let h = cab(HANG_X + sd * 0.2, 0.03, -1.27); if (sd > 0 && tc > T.SLIP) h = cab(HANG_X + 0.08 + 0.05 * Math.sin(tc * 6), -0.12 + 0.05 * Math.sin(tc * 8), -1.48); const k = smooth((f - 0.25) / 0.25); reachArm(P, sd, wpos(P.arm[sd].sh).add(V(0, -0.5, 0)).lerp(h, k), V(0, 0, 1)); }
    }
  }

  // ---------- Bahnsteig: Kalle, Ruth, Menge ----------
  const G2w = G2.root.position.clone().setY(0);
  const shock = t0 => pulse(tc, t0, t0 + 2.2, 0.25, 0.6);
  { const y = yawTo(KALLE_P, G2w); setPerson(KALLE, KALLE_P, y, { v: 0, t: tc, seed: 3, brow: 0.9, look: 0.15 }); handsToHead(KALLE, Math.max(shock(T.SAG + 0.2), shock(T.PUSH + 0.2), shock(T.SLIP + 0.2)), y); }
  { const y = yawTo(RUTH_P, G2w); setPerson(RUTH, RUTH_P, y, { v: 0, t: tc, seed: 7, brow: 1, look: 0.2 }); handToMouth(RUTH, Math.max(shock(T.SAG + 0.3), shock(T.PUSH + 0.3), shock(T.SLIP + 0.3)), y); }
  for (const c of crowd) {
    let p = c.pos.clone(); let st = { v: 0, a: 0, ph: 0 };
    if (c.step) { const jj = jostle(c, tc, 0, 0.1); p.add(jj.off); st = { v: jj.v, a: 0, ph: jj.ph }; }
    const y = yawTo(p, G2w) + noise(tc, 0.6, c.seed) * 0.18;
    setPerson(c.P, p, y, { ...st, t: tc, seed: c.seed, look: 0.12 + noise(tc, 0.9, c.seed) * 0.15, brow: 0.8, mouth: (tc > T.PUSH && tc < T.PUSH + 1.4) || (tc > T.SLIP && tc < T.SLIP + 1.2) ? 0.8 : 0 });
    const k = Math.max(shock(T.SAG + c.react), shock(T.PUSH + c.react), shock(T.SLIP + c.react));
    if (c.hands === 'head') handsToHead(c.P, k, y); else handToMouth(c.P, k, y);
  }
}
const TIMO_LP = () => legs(timoLegs, Math.min(window.__tc ?? 0, T.PUSH)).pos;

const out = document.createElement('canvas'); out.width = W * SS; out.height = H * SS; const octx = out.getContext('2d'); octx.setTransform(SS, 0, 0, SS, 0, 0);
function drawFrame(t) {
  window.__tc = Math.min(t, T.CARD);
  applyFrame(t); applyFrame(t);   // 2× damit Blickziele die aktuellen Positionen haben
  composer.render();
  octx.filter = 'contrast(1.12) saturate(0.88)'; octx.drawImage(renderer.domElement, 0, 0, W, H); octx.filter = 'none';
  const vg = octx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  if (t < T.CARD) { overlay(octx, t); nameTags(octx, t); frozen = null; } else endCard(octx, t);
}
window.renderAt = async (t, q = 0.92) => { drawFrame(t); return out.toDataURL('image/jpeg', q); };
window.renderPNG = async t => { drawFrame(t); return out.toDataURL('image/png'); };
window.TIMES = { ...T, VO, END, S_STOP };
window.traceAt = t => { window.__tc = Math.min(t, T.CARD); applyFrame(t); applyFrame(t); const q = camera.quaternion; return [camera.position.x, camera.position.y, camera.position.z, q.x, q.y, q.z, q.w]; };
window.dbgAt = t => { window.traceAt(t); const f = v => v.toArray().map(x => x.toFixed(2)).join(','); return `cam ${f(camera.position)} | mira ${f(MIRA.root.position)} | rocco ${f(ROCCO.root.position)} | timo ${f(TIMO.root.position)}`; };
window.nearAt = t => [];
window.voicePan = () => { const SPK = { mira: MIRA, rocco: ROCCO, timo: TIMO }; return window.VOICE_LINES.map(l => { if (l.who === 'ansage') return { k: l.k, pan: 0, dist: 0 }; const m = (l.a + l.b) / 2; window.traceAt(m); const hp = wpos(SPK[l.who].head); const q = camera.worldToLocal(hp.clone()); const d = q.length(); return { k: l.k, pan: Math.max(-1, Math.min(1, q.x / Math.max(0.6, Math.hypot(q.x, q.z)))), behind: q.z > 0, dist: +d.toFixed(2) }; }); };
window.debugView = (t, p, l) => { window.__tc = Math.min(t, T.CARD); applyFrame(t); applyFrame(t); camera.position.set(...p); camera.lookAt(...l); camera.updateMatrixWorld(true); composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); return out.toDataURL('image/jpeg', 0.9); };
window.__glLost = () => renderer.getContext().isContextLost();
window.VIDEO_READY = true;
