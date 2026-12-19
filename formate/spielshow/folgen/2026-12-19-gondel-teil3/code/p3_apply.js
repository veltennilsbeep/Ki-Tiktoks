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
  placeG2(tc); placeG3(tc);
  // Warnlampe blinkt durchgehend; beim Riss flackert das Innenlicht
  const wOn = Math.sin(tc * 9) > -0.2; warnMat.emissiveIntensity = wOn ? 2.2 : 0.05; warnLight.intensity = wOn ? 5 : 0;
  cabLight.intensity = 1.1 * (tc > T.SNAP && tc < T.SNAP + 0.9 ? (Math.sin(tc * 61) > 0.1 ? 1 : 0.15) : 1);
  leverG.userData.h.rotation.x = -1.1;

  GUARD_POS.forEach(([x, z], k) => { const p = V(x, 0, z); setPerson(guards[k], p, yawTo(p, V(x * 0.3, 0, 4)), { v: 0, t: tc + k, seed: k * 3, look: noise(tc, 0.3, k) * 0.45 }); });

  // ---------- Ich (Kamera) ----------
  let camPos, me = { v: 0, ph: 0, a: 0 };
  if (tc < T.FALLB) { const u = clamp01(tc / T.YANK); camPos = cab(J_KNEEL.x, 0.88 - 0.05 * u + 0.12 * smooth((tc - T.SNAP) / 0.2), J_KNEEL.z - 0.1 + 0.08 * u); }
  else if (tc < T.UP) {   // nach hinten auf den Boden gekippt, dann aufgesetzt
    const k = s5((tc - T.FALLB) / 0.5); const A = cab(J_KNEEL.x, 0.95, J_KNEEL.z), B = cab(J_FLOOR.x, 0.42, J_FLOOR.z + 0.15), C = cab(J_FLOOR.x, 0.82, J_FLOOR.z);
    camPos = A.clone().lerp(B, k).lerp(C, smooth((tc - 1.5) / 0.8)); }
  else if (tc < T.PIN) { const k = smooth((tc - T.UP) / 0.9); const st = stepState(J_FLOOR, J_MID, T.UP + 0.3, 0.9, tc); camPos = cab(st.pos.x, lerp(0.82, 1.56, k), st.pos.z); me = { v: st.v, ph: st.ph, a: 0 }; }
  else if (tc < T.LUNGE) { const st = stepState(J_MID, J_PIN, T.PIN, 0.6, tc); camPos = cab(st.pos.x, 1.56 - 0.1 * smooth((tc - T.PIN) / 0.5), st.pos.z); me = { v: st.v * 0.5, ph: st.ph, a: 0 }; }
  else { const st = stepState(J_PIN, J_LUNGE, T.LUNGE, 1.0, tc); camPos = cab(st.pos.x, 1.46 + 0.08 * smooth((tc - T.LUNGE) / 0.6), st.pos.z); me = { v: st.v, ph: st.ph, a: 0.8 }; }
  const [ly, lp0] = lookAt(tc, camPos);
  let yaw = ly + noise(tc, 0.45, 2) * 0.008, pitch = THREE.MathUtils.clamp(lp0 + noise(tc, 0.6, 8) * 0.006, -1.25, 0.95);
  let jolt = 0; for (const [tj, , amp] of JOLTS) if (tc > tj) { const u = tc - tj; jolt += amp * 0.06 * Math.exp(-u * 4.5) * Math.sin(u * 30); }
  if (tc > T.PIN + 0.55 && tc < T.PIN + 1.3) { const u = tc - T.PIN - 0.55; jolt += 0.05 * Math.exp(-u * 6) * Math.sin(u * 26); }
  const bob = egoBob(me.v, me.ph, me.a, tc);
  camPos.add(V(0, bob.up, 0)).addScaledVector(rightOf(yaw), bob.side);
  const pinned = pulse(tc, T.PIN + 0.5, T.JOLT2 + 0.2, 0.3, 0.3);
  const roll = bob.roll + jolt * 0.4 + G2.body.rotation.z * 0.6 + 0.06 * pinned + 0.25 * pulse(tc, T.FALLB, 1.9, 0.3, 0.6);
  camera.position.copy(camPos);
  camera.rotation.set(pitch - bob.pitch + jolt, yaw + Math.PI, roll);
  camera.fov = 72 + bob.fovAdd; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  const toCam = w => camera.worldToLocal(w.clone());

  // ---------- Ego-Arme ----------
  const SL = V(-0.22, -0.32, 0.05), SR = V(0.22, -0.32, 0.05);
  if (tc < T.FALLB + 0.25) {   // rechte Hand hält Timos Handgelenk, linke am Türrahmen
    TIMO.root.updateMatrixWorld(true); const wr = wpos(TIMO.arm[1].hand);
    egoArm(ego[1], true, SR, toCam(wr.add(V(0, 0.03, 0.02))), V(0.5, -1, 0).normalize(), 0.98, 0);
    egoArm(ego[-1], true, SL, toCam(cab(-0.46, 0.55, -1.25)), V(-0.6, -1, 0).normalize(), 0.95, 0);
  } else if (tc < 1.9) {   // fängt sich mit den Händen am Boden ab
    for (const s of [-1, 1]) egoArm(ego[s], true, s < 0 ? SL : SR, toCam(cab(J_FLOOR.x + s * 0.32, 0.02, J_FLOOR.z + 0.05)), V(s * 0.6, -1, 0).normalize(), 0.95, 0);
  } else if (tc > T.PIN && tc < T.JOLT2 + 0.3) {   // stemmt sich gegen Bulles Arm
    BULLE.root.updateMatrixWorld(true); const k = pulse(tc, T.PIN + 0.2, T.JOLT2 + 0.2, 0.3, 0.25);
    for (const s of [-1, 1]) { const el = toCam(wpos(BULLE.arm[s].el)); egoArm(ego[s], k > 0.02, s < 0 ? SL : SR, V(s * 0.25, -0.62, -0.25).lerp(el, k), V(s * 0.6, -1, 0).normalize(), 0.95, 0); }
  } else if (tc > T.LUNGE + 0.5) {   // Hände gehen an Roccos Brust
    ROCCO.root.updateMatrixWorld(true); const k = smooth((tc - T.HANDS + 0.6) / 0.9), r = 0.5 * smooth((tc - T.LUNGE - 0.5) / 0.6);
    const ch = wpos(ROCCO.spine).add(V(0, 0.3, 0));
    for (const s of [-1, 1]) { const tgt = toCam(ch.clone().addScaledVector(rightOf(yaw), s * 0.13)); egoArm(ego[s], true, s < 0 ? SL : SR, V(s * 0.25, -0.55, -0.3).lerp(tgt, Math.max(r * 0.4, k)), V(s * 0.5, -1, 0).normalize(), 0.75 + 0.25 * k, 0); }
  } else { egoArm(ego[-1], false); egoArm(ego[1], false); }

  // ---------- Timo ----------
  { const P = TIMO;
    if (tc < T.YANK + 0.55) {   // hängt, wird bei Riss + Ruck über die Kante gerissen
      const hangW = cab(HANG_X, -1.76, -1.5); const u = s5((tc - T.YANK) / 0.55);
      const inW = cab(0.95, 0.0, -0.95);
      P.root.position.copy(hangW.clone().lerp(inW, u).add(V(0, 0.55 * Math.sin(Math.PI * u) + 0.04 * Math.sin(tc * 5), 0)));
      P.root.rotation.set(-1.2 * Math.sin(Math.PI * u) * 0.6 + G2.body.rotation.x, 0, 0.1 * (1 - u), 'YXZ'); P.root.visible = true;
      poseLoco(P, { v: 0, t: tc, seed: 11, brow: 1, look: -0.5, mouth: 0.6 });
      P.head.rotation.x = -1.05 * (1 - u);
      for (const sd of [-1, 1]) { const L = P.leg[sd]; L.hip.rotation.x = -0.15 + 0.25 * Math.sin(tc * 2.4 + sd); L.kn.rotation.x = 0.35; }
      P.root.updateMatrixWorld(true);
      const hR = cab(J_KNEEL.x + 0.02, 0.06 + 0.25 * smooth(tc / T.SNAP), -1.36); reachArm(P, 1, wpos(P.arm[1].sh).add(V(0, -0.5, 0)).lerp(hR, 1 - u), V(0, 0, 1));
      reachArm(P, -1, wpos(P.arm[-1].sh).add(V(0, -0.5, 0)).lerp(cab(HANG_X - 0.2, 0.03, -1.27), (1 - u) * (tc < T.SNAP ? 1 : 0)), V(0, 0, 1));
    } else {   // liegt, rappelt sich an die Wand, sitzt keuchend
      const sitK = smooth((tc - 1.4) / 1.2); const lp = L2(0.95 + (TF.x - 0.95) * sitK, -0.95 + (TF.z + 0.95) * sitK);
      const y = yawTo(lp, tc < 8 ? J_FLOOR : J_MID) + (tc < 1.6 ? 0.6 : 0);
      setPersonC(P, lp, y, { v: 0, t: tc, seed: 11, brow: 1, look: 0.15, mouth: talking('timo', tc) + (tc < VO.timo_danke + 0.9 ? 0.4 * Math.abs(Math.sin(tc * 7)) : 0) });
      sitPose(P, 1);
      if (tc > T.PIN) handsToHead(P, pulse(tc, T.PIN + 0.3, T.CARD, 0.4, 0.3) * 0.8, y);
    }
  }

  // ---------- Mira ----------
  { let lp, yaw2, st = { v: 0, a: 0, ph: 0 };
    if (tc < T.OUT) { const s = legs(miraLegs, tc); lp = s.pos; st = s;
      const tgt = tc < T.SNAP + 0.3 ? L2(HANG_X, -1.4) : tc < VO.mira_raus - 0.2 ? (tc < T.UP ? TF : R3) : tc < T.RGRAB ? J_MID : R_MIRA;
      yaw2 = yawTo(lp, tgt) + (tc > T.DRAG ? 0.5 * Math.sin(tc * 8) : 0); }
    else { lp = M_DOOR.clone(); yaw2 = yawTo(lp, L2(-0.2, 0.5)); }
    const out = smooth((tc - T.OUT) / 0.5);
    if (tc < T.OUT) setPersonC(MIRA, lp, yaw2, { ...st, t: tc, seed: 1, brow: 0.95, look: tc > T.RGRAB ? 0.5 * Math.sin(tc * 6) : 0, mouth: talking('mira', tc) + (tc > T.RGRAB ? 0.5 : 0), lean: tc > T.DRAG ? -0.2 : 0 });
    else {   // halb draußen: Füße auf der Kante, Oberkörper über dem Abgrund, eine Hand am Türrahmen
      setPersonC(MIRA, lp.clone().add(V(0, 0, -0.12 * out)), yaw2, { v: 0, t: tc, seed: 1, brow: 1, look: 0.3 * Math.sin(tc * 3), mouth: talking('mira', tc) + 0.45 });
      MIRA.root.rotation.set(-0.72 * out + G2.body.rotation.x + 0.06 * Math.sin(tc * 2.3), yaw2, G2.body.rotation.z, 'YXZ');
      MIRA.root.updateMatrixWorld(true);
      reachArm(MIRA, 1, cab(-0.72, 1.25, -1.26), V(0, -1, 0));                  // hält sich am rechten Türpfosten
      const free = tc > T.RTURN ? camera.localToWorld(V(-0.25, -0.05, -1.1)) : wpos(ROCCO.arm[-1].el);
      reachArm(MIRA, -1, wpos(MIRA.arm[-1].sh).add(V(0, -0.5, 0)).lerp(free, 0.9), V(0, -1, 0));
    }
    if (tc > VO.mira_raus - 0.1 && tc < VO.mira_raus + 2.9) gesture(MIRA, pulse(tc, VO.mira_raus, VO.mira_raus + 2.8, 0.25, 0.35), yaw2, tc, 1);
    if (tc > T.SNAP && tc < 3.5) handToMouth(MIRA, pulse(tc, T.SNAP + 0.2, 3.2, 0.25, 0.4), yaw2);
  }

  // ---------- Rocco ----------
  { const s = legs(roccoLegs, tc); const lp = s.pos; let yaw2;
    const tgt = tc < T.UP ? TF : tc < 8.2 ? J_MID : tc < 9.3 ? B3 : tc < T.RGO ? (tc < VO.rocco_bulle + 1 ? J_MID : B3) : tc < T.DRAG ? M3B : tc < T.RTURN ? L2(-0.25, -1.6) : J_PIN.clone().lerp(J_LUNGE, smooth((tc - T.LUNGE) / 1.0));
    yaw2 = yawTo(lp, tgt);
    if (tc > T.RTURN) yaw2 = lerpAng(yawTo(lp, L2(-0.25, -1.6)), yawTo(lp, J_LUNGE), smooth((tc - T.RTURN) / 0.6));
    const grin = (tc > 6.5 && tc < 17) || (tc > VO.rocco_suesse && tc < T.RTURN + 0.4);
    setPersonC(ROCCO, lp, yaw2, { ...s, t: tc, seed: 8, brow: tc > T.RTURN + 0.4 ? 0.85 : grin ? 0.1 : 0.4, mouth: talking('rocco', tc) + (grin ? 0.35 : 0) + (tc > T.RTURN + 0.4 ? 0.45 : 0) });
    ROCCO.root.updateMatrixWorld(true); MIRA.root.updateMatrixWorld(true);
    // packt Mira, zerrt sie, drückt sie raus, löst ihre Finger
    const gk = pulse(tc, T.RGRAB - 0.15, T.RTURN, 0.25, 0.4);
    if (gk > 0.01) { const tgtL = tc < T.OUT ? wpos(MIRA.arm[-1].el) : cab(-0.68, 1.22, -1.22); const tgtR = tc < T.OUT ? wpos(MIRA.spine).add(V(0, 0.25, 0)) : wpos(MIRA.arm[-1].el);
      reachArm(ROCCO, 1, wpos(ROCCO.arm[1].sh).add(V(0, -0.55, 0)).lerp(tgtL, gk), V(0, -1, 0));
      reachArm(ROCCO, -1, wpos(ROCCO.arm[-1].sh).add(V(0, -0.55, 0)).lerp(tgtR, gk), V(0, -1, 0)); }
    // hebt die Hände leicht, als Julian vor ihm steht
    const hk = pulse(tc, T.RTURN + 0.5, 60, 0.4, 0.3); if (hk > 0.01) for (const sd of [-1, 1]) reachArm(ROCCO, sd, wpos(ROCCO.arm[sd].sh).add(V(0, -0.55, 0)).lerp(wpos(ROCCO.arm[sd].sh).addScaledVector(fwdOf(yaw2), 0.3).add(V(0, -0.2, 0)), hk), V(0, -1, 0));
    if (tc > VO.rocco_bulle && tc < VO.rocco_bulle + 2.2) point(ROCCO, pulse(tc, VO.rocco_bulle + 0.9, VO.rocco_bulle + 2.0, 0.2, 0.3), yaw2, camera.position.clone().add(V(0, -0.7, 0)));
  }

  // ---------- Bulle ----------
  { const s = legs(bulleLegs, tc); const lp = s.pos; const tgt = tc < 8.2 ? J_MID : tc < 9.3 ? R3 : tc < T.JOLT2 ? J_MID.clone().lerp(J_PIN, smooth((tc - T.PIN) / 0.6)) : J_LUNGE;
    const yaw2 = yawTo(lp, tgt);
    setPersonC(BULLE, lp, yaw2, { ...s, t: tc, seed: 5, brow: -0.45, look: 0, mouth: 0.33 });
    const gk = pulse(tc, T.PIN, T.JOLT2 + 0.05, 0.3, 0.2);
    if (gk > 0.01) { BULLE.root.updateMatrixWorld(true); for (const sd of [-1, 1]) reachArm(BULLE, sd, wpos(BULLE.arm[sd].sh).add(V(0, -0.55, 0)).lerp(camera.localToWorld(V(sd * 0.12, -0.32, -0.1)), gk), V(0, -1, 0).addScaledVector(rightOf(yaw2), -sd * 0.7).normalize()); }
    else if (tc < T.BGO) crossArms(BULLE, yaw2);
    kneelPose(BULLE, smooth((tc - T.JOLT2 - 0.1) / 0.35));   // rutscht weg, landet auf einem Knie
  }

  // ---------- Gondel 3: Kalle und Oma Ruth an der vorderen Scheibe ----------
  { const k3 = V(-0.42, 0, 0.72), r3 = V(0.42, 0, 0.78);
    for (const [P, lp, sd] of [[KALLE, k3, 3], [RUTH, r3, 7]]) { const w = cab3(lp.x, 0, lp.z); P.root.position.copy(w); P.root.rotation.set(G3.body.rotation.x, 0, 0, 'YXZ'); poseLoco(P, { v: 0, t: tc, seed: sd, brow: 1, look: 0.2, mouth: talking(P === KALLE ? 'kalle' : 'ruth', tc) }); P.root.visible = true; P.root.updateMatrixWorld(true);
      const hit = P === KALLE ? pulse(tc, T.G3STOP - 0.5, T.CARD, 0.3, 0.3) : pulse(tc, VO.ruth_hilf - 0.3, T.CARD, 0.3, 0.3);
      for (const s of [-1, 1]) { const ph = Math.max(0, Math.sin(tc * 7 + s * 1.6)); const g = cab3(lp.x + s * 0.18, 1.45 + 0.05 * ph, 1.22 - 0.12 * ph); if (hit > 0.01) reachArm(P, s, wpos(P.arm[s].sh).add(V(0, -0.5, 0)).lerp(g, hit), V(0, -1, 0)); } }
  }

  // ---------- Bahnsteig ----------
  const G2w = G2.root.position.clone().setY(0);
  const shock = t0 => pulse(tc, t0, t0 + 2.2, 0.25, 0.6);
  for (const c of crowd) {
    let p = c.pos.clone(); let st = { v: 0, a: 0, ph: 0 };
    if (c.step) { const jj = jostle(c, tc, 0, 0.1); p.add(jj.off); st = { v: jj.v, a: 0, ph: jj.ph }; }
    const y = yawTo(p, G2w) + noise(tc, 0.6, c.seed) * 0.18;
    setPerson(c.P, p, y, { ...st, t: tc, seed: c.seed, look: 0.12 + noise(tc, 0.9, c.seed) * 0.15, brow: 0.8, mouth: (tc > T.SNAP && tc < T.SNAP + 1.6) || (tc > T.OUT && tc < T.OUT + 1.4) ? 0.8 : 0 });
    const k = Math.max(shock(T.SNAP + c.react), shock(T.OUT + c.react), shock(T.JOLT2 + c.react));
    if (c.hands === 'head') handsToHead(c.P, k, y); else handToMouth(c.P, k, y);
  }
}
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
window.TIMES = { ...T, VO, END };
window.traceAt = t => { window.__tc = Math.min(t, T.CARD); applyFrame(t); applyFrame(t); const q = camera.quaternion; return [camera.position.x, camera.position.y, camera.position.z, q.x, q.y, q.z, q.w]; };
window.dbgAt = t => { window.traceAt(t); const f = v => v.toArray().map(x => x.toFixed(2)).join(','); return `cam ${f(camera.position)} | mira ${f(MIRA.root.position)} | rocco ${f(ROCCO.root.position)} | timo ${f(TIMO.root.position)}`; };
window.nearAt = t => [];
window.voicePan = () => { const SPK = { mira: MIRA, rocco: ROCCO, timo: TIMO, kalle: KALLE, ruth: RUTH }; return window.VOICE_LINES.map(l => { if (l.who === 'ansage') return { k: l.k, pan: 0, dist: 0 }; const m = (l.a + l.b) / 2; window.traceAt(m); const hp = wpos(SPK[l.who].head); const q = camera.worldToLocal(hp.clone()); const d = q.length(); return { k: l.k, pan: Math.max(-1, Math.min(1, q.x / Math.max(0.6, Math.hypot(q.x, q.z)))), behind: q.z > 0, dist: +d.toFixed(2) }; }); };
window.debugView = (t, p, l) => { window.__tc = Math.min(t, T.CARD); applyFrame(t); applyFrame(t); camera.position.set(...p); camera.lookAt(...l); camera.updateMatrixWorld(true); composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); return out.toDataURL('image/jpeg', 0.9); };
window.__glLost = () => renderer.getContext().isContextLost();
window.VIDEO_READY = true;
