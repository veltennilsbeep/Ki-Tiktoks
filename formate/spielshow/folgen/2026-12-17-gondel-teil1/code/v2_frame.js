
const ego = makeEgoArms(camera, SKINS[1], '271');
enableShadows(scene);
scene.traverse(o => { if (o.isMesh && o.geometry && o.geometry.type === 'CircleGeometry' && o.material.isMeshBasicMaterial) o.castShadow = false; });

// ================= BLICK-REGIE =================
const head = P => { P.root.updateMatrixWorld(true); return new THREE.Vector3().setFromMatrixPosition(P.head.matrixWorld); };
const gondolaPt = (G, dy = -3.6) => t => G.root.position.clone().add(V(0, dy, 0));
const fallPt = t => { G1.root.updateMatrixWorld(true); const p = new THREE.Vector3().setFromMatrixPosition(G1.cabin.matrixWorld).add(V(0, 1.2, 0)); p.y = Math.max(p.y, -9); return p; };
const LOOK = [
  [0, 0, () => V(1.8, 1.45, -4.6), 0.05],                  // Gong: Blick in die Menge
  [0.2, 0.68, () => V(-5.6, 1.5, -6.4), 0.05],             // hektisch nach rechts
  [0.95, 0.76, () => V(3.5, 1.7, -5.5), 0.05],             // nach links
  [1.78, 0.58, () => V(-3.2, 1.4, -3.4), 0.05],            // rechts vorne
  [2.45, 0.6, gondolaPt(G1), 0.18],                        // Gondel kommt aus dem Tunnel
  [7.0, 0.5, () => V(0, 1.1, 0.6), 0.1],                   // Tür geht auf
  [7.65, 0.5, () => V(0.8, -0.8, 2.6), 0.15],              // Blick in den Abgrund
  [8.3, 0.55, () => head(ROCCO), 0.05],                    // Rocco
  [9.15, 0.45, () => V(0.2, 1.2, -2.2), 0.25],             // alle rennen los
  [T.TURN_MIRA, 1.0, () => M0.clone().add(V(0, 1.52, 0)), 0.03],
  [T.GRAB - 0.25, 1.4, () => runPath.at(Math.min(runPath.L, 2.6)).add(V(0, 1.55, 0)), 0.0],
  [T.GO + 0.25, 0.5, t => { const m = mRun(t); return runPath.at(Math.min(runPath.L, m.s + 2.2)).add(V(0, 1.45, 0)); }, 0.3],
  [E1 - 0.35, 0.5, () => head(KALLE), 0.04],
  [T.G1_DEP - 0.35, 0.6, gondolaPt(G1, -4.0), 0.1],
  [T.SNAP + 0.05, 0.35, fallPt, 0.2],
  [T.ROCCO_TURN, 1.3, () => head(ROCCO), 0.04],
  [T.GONG2, 1.6, gondolaPt(G2), 0.2],
  [T.RUTH_TURN, 1.6, () => head(RUTH), 0.08],
  [T.BACK_TURN, 1.5, () => head(MIRA), 0.04],
];
const GL = [[0, 0, 0]]; { let t = 2.4; while (t < T.CARD) { const quiet = DL.some(d => d[2] !== 'ansage' && t > d[0] - 0.2 && t < d[1]); const amp = quiet ? 0.04 : 0.17 + r2() * 0.2; GL.push([t, (GL.length % 2 ? 1 : -1) * amp * (0.5 + r2() * 0.5), (r2() - 0.55) * 0.08 * (amp > 0.1 ? 1 : 0)]); t += 0.6 + r2() * 0.35; } }
function glanceAt(t) { let i = 0; while (i < GL.length - 1 && GL[i + 1][0] <= t) i++; const a = GL[Math.max(0, i - 1)], b = GL[i]; const k = smooth((t - b[0]) / 0.22); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }
function lookAt(t, camPos) {
  let i = 0; while (i < LOOK.length - 1 && LOOK[i + 1][0] <= t) i++;
  const ang = L => { const p = L[2](t); const dx = p.x - camPos.x, dz = p.z - camPos.z; return [Math.atan2(dx, dz), Math.atan2(p.y - camPos.y, Math.hypot(dx, dz)), L[3]]; };
  const [y1, p1, h1] = ang(LOOK[i]); if (i === 0) return [y1, p1, h1];
  const [y0, p0, h0] = ang(LOOK[i - 1]); const k = smooth((t - LOOK[i][0]) / LOOK[i][1]);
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
