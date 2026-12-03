
// =====================================================================
// SEGMENTE – Folge 5 Superfest
// =====================================================================
const W0 = SEG.start;
const slot = (k) => W0 + k * 1.5;
const icam = (pos, at, fov = 40, o = {}) => ({ pos, at, fov, near: 0.03, far: 120, ...o });
const ocam = (pos, at, fov = 44, o = {}) => ({ pos, at, fov, near: 0.3, far: 1500, ...o });
const mcam = (pos, at, fov = 40) => ({ pos, at, fov, near: 0.01, far: 60 });
const qz = new THREE.Quaternion(), qy = new THREE.Quaternion(), AX = V(0, 0, 1), AY = V(0, 1, 0), AXX = V(1, 0, 0);
// Glas fallen lassen: Zustand -> Glas-Objekt (dreht um z, rollt um eigene Achse, rollt in Richtung dir)
function applyDrop(g, st, base, { floorY = 0, roll = 0 } = {}) {
  qz.setFromAxisAngle(AX, st.rot); qy.setFromAxisAngle(AY, roll); g.quaternion.copy(qz).multiply(qy);
  g.position.set(base.x, floorY + st.y, base.z);
  // Ursprung des Glases ist die Bodenmitte -> um halbe Höhe entlang der gedrehten Achse zurückschieben
  const ax = V(0, 1, 0).applyQuaternion(g.quaternion); g.position.addScaledVector(ax, -GH / 2);
}
const tags = []; // HTML-Hinweise
function pill(txt, x, y, size = 40) { const d = document.createElement('div'); d.className = 'callout'; d.innerHTML = txt; d.style.cssText += `left:${x}px;top:${y}px;font-size:${size}px;`; OVL5.appendChild(d); d.style.opacity = 0;
  if (GREY) d.style.background = 'linear-gradient(180deg, rgba(200,208,218,.85) 0%, rgba(120,132,148,.82) 48%, rgba(90,102,118,.86) 52%, rgba(150,160,174,.84) 100%)';
  return (op, sc = 1) => { d.style.opacity = op; d.style.transform = `translate(-50%,-50%) scale(${sc})`; }; }

// ---------------- HOOK: Glas fällt in Zeitlupe, prallt auf, rollt aus – leere Kneipe ----------------
if (IS('hook')) {
  await kneipe({ people: false });
  const g = makeGlass(); scene.add(g); const base = V(KX + 0.2, 0, -2.2);
  // Zeitlupe: Simulationszeit läuft erst mit 0,3facher Geschwindigkeit, dann normal
  const sim = (t) => { const a = 2.3, b = 3.3; if (t < a) return t * 0.3; if (t < b) { const u = (t - a) / (b - a); return a * 0.3 + (t - a) * (0.3 + 0.7 * u / 2); } return a * 0.3 + (b - a) * 0.65 + (t - b); };
  const T0 = -0.05, H0 = 1.0; const tImp = Math.sqrt(2 * H0 / 9.81);
  let pos = { x: 0, z: 0 };
  ANIM.push((t) => { const s = sim(t); const st = dropState(s, T0, H0, { e: 0.45, spin: 3.5, T: 2.0 }); const tr = Math.max(0, s - T0 - tImp);
    const travel = 0.55 * (1 - Math.exp(-tr * 1.6)); pos = { x: base.x - 0.18 * Math.min(s - T0, tImp) / tImp, z: base.z + travel };
    applyDrop(g, st, V(pos.x, 0, pos.z), { roll: travel / GR }); });
  const gp = () => g.position;
  CAMS = [
    { f: (u, t) => { const p = gp(); return icam(V(p.x + 0.34, p.y + 0.06, p.z + 0.42), V(p.x, p.y, p.z), 38); } },          // Mitflug neben dem fallenden Glas
    { f: (u, t) => icam(lerpV(V(KX + 0.75, 0.07, -1.25), V(KX + 0.7, 0.08, -1.3), u), V(KX + 0.05, 0.12, -2.0), 40) },        // Bodenkamera: Aufprall, Glas springt
    { f: (u, t) => { const p = gp(); return icam(lerpV(V(p.x - 0.5, 0.18, p.z + 0.55), V(p.x - 0.4, 0.15, p.z + 0.45), u), V(p.x, 0.04, p.z), 36); } }, // Glas rollt aus
    { f: (u) => icam(lerpV(V(KX + 4.2, 1.75, 0.2), V(KX + 3.9, 1.7, 0.0), u), V(KX - 0.4, 0.7, -2.2), 50) },                      // leere Kneipe
  ];
}

// ---------------- VISION: volle Kneipe, Glas fällt vom Tresen und springt, Professor fängt; Vergleich; Bruchgeld ----------------
if (IS('vision')) {
  await kneipe({});
  // Glas auf dem Tresen, wird angestoßen, rutscht über die Kante und fällt
  const g = makeGlass({ beer: false }); scene.add(g);
  const tPush = wt('Glas') - 0.05, tFall = wt('fällt') - 0.02; const gx0 = KX - 0.25, gz0 = BAR_Z + 0.25, edgeZ = BAR_Z + 0.51;
  const prof = profSet(['look', 'cheer'], [KX - 0.95, 0, -1.35], 0.9, 0.92);
  const hand = new THREE.Vector3(); const handOf = () => { prof.look.updateMatrixWorld(true); prof.look.userData.ra.localToWorld(hand.set(0, -0.7, 0.05)); return hand; };
  const tCatch = wt('einfach') + 0.1;
  ANIM.push((t) => {
    prof.show(t < tCatch + 0.35 ? 'look' : 'cheer', t);
    if (t < tFall) { const u = sm(tPush, tFall, t); g.quaternion.identity(); g.position.set(gx0, BAR_Y + 0.002, gz0 + (edgeZ - gz0) * u); return; }
    const st = dropState(t, tFall, BAR_Y, { e: 0.5, spin: 1.5, T: 1.3, upright: false }); const tau = t - tFall;
    const p = V(gx0 - tau * 0.22, 0, edgeZ + 0.1 + tau * 0.48);
    if (t < tCatch) { applyDrop(g, st, p, { roll: tau * 8 }); }
    else { const u = sm(tCatch, tCatch + 0.3, t); const h = t > tCatch + 0.35 ? (() => { prof.cheer.updateMatrixWorld(true); return prof.cheer.userData.ra.localToWorld(V(0, -0.72, 0.05)); })() : handOf();
      const st0 = dropState(tCatch, tFall, BAR_Y, { e: 0.5, spin: 1.5, T: 1.3 }); const g0 = new THREE.Object3D(); applyDrop(g0, st0, V(gx0 - (tCatch - tFall) * 0.22, 0, edgeZ + 0.1 + (tCatch - tFall) * 0.48));
      g.position.lerpVectors(g0.position, h.clone().add(V(0, -0.02, 0)), u); g.quaternion.copy(g0.quaternion).slerp(new THREE.Quaternion(), u); }
  });
  // Gast an der Bar wippt (Anstoßen mit dem Ellbogen)
  const bump = R0 => 0;
  // Vergleich: normales Glas zerspringt, Superfest springt (am Fenster, Boden)
  const tCmp = slot(3) + 0.12; const cx = KX - 3.6, cz = -0.6, dx = 0.17;
  const thin = new THREE.Mesh(thinGeo, thinMat); thin.renderOrder = 3; scene.add(thin); const sh = shards(36);
  const sg = makeGlass(); scene.add(sg);
  const tImp = Math.sqrt(2 * 0.9 / 9.81);
  ANIM.push((t) => { const tau = t - tCmp; const y = tau < 0 ? 0.9 : Math.max(0, 0.9 - 4.905 * tau * tau);
    thin.visible = tau < tImp; thin.position.set(cx - dx, y + 0.003, cz); thin.rotation.z = Math.max(0, tau) * 1.2;
    sh.userData.at(t, tCmp + tImp, V(cx - dx, 0, cz));
    const st = dropState(t, tCmp, 0.9, { e: 0.55, spin: 0, T: 1, upright: true }); applyDrop(sg, { ...st, rot: Math.sin(Math.max(0, tau) * 9) * 0.15 * Math.exp(-Math.max(0, tau) * 2) }, V(cx + dx, 0, cz)); });
  const lN = pill('normales Glas', 300, 700, 40), lS = pill('Superfest', 790, 700, 40);
  // Bruchgeld-Zettel fliegt in den Mülleimer
  const binP = V(KX + 3.95, 0, -2.1);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.5, 28, 1, true), phys({ color: '#27b9e8', roughness: 0.12, clearcoat: 1, side: THREE.DoubleSide })), scene, [binP.x, 0.25, binP.z]);
  add(new THREE.Mesh(new THREE.CircleGeometry(0.17, 28), phys({ color: '#9aa6b0', metalness: 0.8, roughness: 0.3 })), scene, [binP.x, 0.02, binP.z], [-Math.PI / 2, 0, 0], null, false);
  const slip = add(new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.16), new THREE.MeshPhysicalMaterial({ map: signTex(['Bruchgeld', '- 2,40 M'], { w: 512, h: 256, bg: '#fffdf2', fg: '#c0392b', font: 92, sub: 60 }), roughness: 0.7, side: THREE.DoubleSide })), scene, [0, 0, 0], null, null, false);
  const tSlip = wt('Bruchgeld.') + 0.05; const s0 = V(KX + 3.3, BAR_Y + 0.012, BAR_Z + 0.25);
  ANIM.push((t) => { const u = sm(tSlip, tSlip + 0.55, t); const p = lerpV(s0, V(binP.x, 0.3, binP.z), u); p.y += Math.sin(u * Math.PI) * 0.35 * (u > 0 ? 1 : 0); slip.position.copy(p);
    slip.rotation.set(-Math.PI / 2 + u * 2.6, u * 4, u * 1.5); slip.visible = u < 0.98; });
  LABELS = (t, ci) => { const v = ci === 3 ? sm(slot(3) + 0.05, slot(3) + 0.3, t) : 0; lN(v, 0.7 + 0.3 * v); lS(v, 0.7 + 0.3 * v); };
  CAMS = [
    { f: (u) => icam(lerpV(V(KX + 2.95, 2.35, 4.3), V(KX + 2.55, 2.2, 3.8), ease(u)), V(KX - 2.4, 1.0, 0.6), 54) },                          // volle Aero-Kneipe
    { f: (u, t) => { const at = g.position.clone().add(V(0.04, 0.07, -0.02));
        const pos = t < tFall ? lerpV(V(KX + 0.05, 1.4, -2.15), V(KX + 0.02, 1.37, -2.2), u) : V(KX + 0.02, 1.37 - 0.35 * sm(tFall, tFall + 0.45, t), -2.2 + 0.25 * sm(tFall, tFall + 0.45, t)); return icam(pos, at, 38); } },                       // Glas rutscht über die Tresenkante
    { f: (u, t) => { const gp = g.position.clone(); const k = sm(tCatch - 0.2, tCatch + 0.25, t); const pp = V(KX - 0.95, 1.5, -1.35);
        return icam(lerpV(gp.clone().add(V(0.62, 0.16, 0.55)), V(KX + 0.7, 1.5, 0.55), k), lerpV(gp, V(KX - 0.85, 1.45, -1.4), k), 46); } },                             // springt weiter, Professor fängt
    { f: (u) => icam(lerpV(V(cx, 0.36, cz + 1.3), V(cx, 0.34, cz + 1.15), u), V(cx, 0.3, cz), 42) },                                        // Vergleich
    { f: (u) => icam(lerpV(V(KX + 2.45, 1.55, -0.35), V(KX + 2.55, 1.5, -0.45), u), V(KX + 3.65, 0.7, -2.3), 52) },                         // Bruchgeld in den Müll
  ];
}

// ---------------- TRICK: Salzregen-Anlage -> Ionen-Nahansicht -> Rüstungs-Test ----------------
if (IS('trick')) {
  const Hh = await halle({}); const Io = ionen({});
  ANIM.push((t) => { Hh.drum.rotation.x = t * 0.9; Hh.rain(t, 1); Hh.belt(t); });
  const tOut = wt('Natrium-Teilchen') - 0.1, tIn = wt('größere') - 0.1, tSq = wt('drängeln') - 0.1;
  ANIM.push((t) => { Io.at(t, sm(tOut + 0.45, tOut + 1.9, t), sm(tIn, tIn + 1.2, t), sm(tSq, tSq + 0.5, t)); Io.shell.opacity = 0.22 * sm(wt('spannen'), wt('spannen') + 0.5, t) * (0.8 + 0.2 * Math.sin(t * 8)); });
  // Rüstungs-Test: Glas fällt auf Stahlkante, Schimmer blitzt auf
  const ag = makeGlass({ armor: true }); scene.add(ag); const tD = slot(5) + 0.15; const top = 1.122;
  const spk = sparks(50, '#bfffd0');
  ANIM.push((t) => { const st = dropState(t, tD, 0.42, { e: 0.4, spin: 2, T: 0.9, upright: true }); applyDrop(ag, st, V(Hh.testTop, 0, -2.4), { floorY: top });
    const imp = tD + Math.sqrt(2 * 0.42 / 9.81); const fl = Math.exp(-Math.max(0, t - imp) * 4) * (t > imp ? 1 : 0); ag.userData.armor.value = 0.5 + 1.6 * fl + 0.25 * Math.sin(t * 6);
    spk.userData.at(t, V(Hh.testTop, top + 0.01, -2.4), t > imp && t < imp + 0.35, 0.3); });
  const iNa = 6 * 8 + 3, iK = 7 * 8 + 3; // vordere Plätze in der obersten Schicht
  const labNa = labels(camera, [{ text: 'Natrium', p: () => Io.slotPos(iNa).toArray(), lx: 330, ly: 640 }]); const labK = labels(camera, [{ text: 'Kalium', p: () => Io.slotPos(iK).toArray(), lx: 760, ly: 640 }]);
  LABELS = (t, ci) => { labNa.update(ci === 2, t - slot(2) - 0.1); labK.update(ci === 3, t - slot(3) - 0.35); };
  composerOpts = { cool: [-0.01, 0.0, 0.02], warm: [0.03, 0.015, -0.015] };
  CAMS = [
    { f: (u) => icam(lerpV(V(HX + 3.9, 2.3, 4.3), V(HX + 3.1, 2.0, 3.4), ease(u)), V(HX, 1.6, 0), 46) },                                  // Werkhalle: Salzregen-Anlage
    { f: (u) => icam(lerpV(V(HX + 1.0, 1.75, 1.35), V(HX + 0.85, 1.65, 1.15), u), V(HX + 0.25, 1.45, 0), 38) },                         // Salzregen auf die drehenden Gläser
    { f: (u) => mcam(lerpV(V(IX + 0.9, 0.35, 3.3), V(IX + 0.7, 0.2, 2.8), u), V(IX, -0.35, 0), 40) },                                     // Ionen: Natrium raus
    { f: (u) => mcam(lerpV(V(IX - 1.2, 0.9, 2.9), V(IX - 1.0, 0.7, 2.6), u), V(IX - 0.2, -0.2, 0), 40) },                                // Kalium rein
    { f: (u) => mcam(lerpV(V(IX + 0.6, 0.25, 3.2), V(IX + 0.45, 0.15, 2.7), u), V(IX, -0.45, 0), 42) },                                   // drängeln, Rüstung
    { f: (u) => icam(lerpV(V(HX + 4.75, 1.32, -1.75), V(HX + 4.65, 1.28, -1.85), u), V(HX + 4.1, 1.2, -2.4), 40) },                      // Rüstungs-Test
    { f: (u) => icam(lerpV(V(HX + 4.4, 1.22, -1.95), V(HX + 4.35, 1.2, -2.0), u), V(HX + 4.1, 1.2, -2.4), 34) },
  ];
}

// ---------------- LABOR 1977: Professor, Salzschmelze, Patent-Stempel ----------------
if (IS('labor')) {
  const L = await lab(); L.setCal(1977);
  const g = L.boardC.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 640); g.font = 'bold 66px Nunito, sans-serif'; g.textAlign = 'center';
  g.fillStyle = '#1a6fc0'; g.fillText('Ionenaustausch', 512, 90);
  g.fillStyle = '#3f8cff'; g.beginPath(); g.arc(300, 300, 40, 0, 7); g.fill(); g.fillStyle = '#5fd13a'; g.beginPath(); g.arc(720, 300, 70, 0, 7); g.fill();
  g.fillStyle = '#333'; g.font = 'bold 60px Nunito, sans-serif'; g.fillText('Na', 300, 420); g.fillText('K', 720, 420); g.fillText('→', 512, 320); g.font = 'bold 44px Nunito, sans-serif'; g.fillText('klein  →  groß  =  Druck', 512, 540); L.boardT.needsUpdate = true;
  const m = L.monC.getContext('2d'); const gr = m.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#2b8fe8'); gr.addColorStop(1, '#7fd4ff'); m.fillStyle = gr; m.fillRect(0, 0, 1024, 640);
  m.strokeStyle = '#ffffff'; m.lineWidth = 10; m.beginPath(); m.moveTo(430, 120); m.lineTo(440, 330); m.lineTo(460, 345); m.lineTo(470, 520); m.lineTo(554, 520); m.lineTo(564, 345); m.lineTo(584, 330); m.lineTo(594, 120); m.stroke();
  m.fillStyle = '#ffffff'; m.font = 'bold 54px Nunito, sans-serif'; m.textAlign = 'center'; m.fillText('CV-Glas', 512, 600); L.monT.needsUpdate = true;
  // Kolben mit glühender Salzschmelze, Patent-Papier, Stempel
  const tb = L.tb;
  [[0.2, -0.2], [0.55, 0.15]].forEach(([x, z]) => { add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.22, 24), phys({ color: '#e8f8ff', transparent: true, opacity: 0.35, roughness: 0, depthWrite: false })), tb, [x, 1.103, z]);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.12, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff9a2a').multiplyScalar(1.5), toneMapped: false })), tb, [x, 1.075, z]); });
  const glowL = new THREE.PointLight('#ff9a3a', 3, 3, 1.6); glowL.position.set(0.6 + 0.4, 1.4, -1.2); scene.add(glowL);
  const paper = add(new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), new THREE.MeshPhysicalMaterial({ map: signTex(['PATENT', 'Verfestigung von Glas', 'durch Ionenaustausch'], { w: 600, h: 800, bg: '#e9e4d4', fg: '#1a3a6a', font: 110, sub: 46 }), roughness: 0.9 })), tb, [-0.35, 1.006, 0.15], [-Math.PI / 2, 0, 0.1 + Math.PI], null, false);
  const stampDone = (() => { const t = canvasTex(256, 256, (c) => { c.strokeStyle = 'rgba(30,140,60,0.85)'; c.lineWidth = 14; c.beginPath(); c.arc(128, 128, 100, 0, 7); c.stroke(); c.fillStyle = 'rgba(30,140,60,0.85)'; c.font = 'bold 56px Nunito, sans-serif'; c.textAlign = 'center'; c.fillText('1977', 128, 148); });
    return add(new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })), tb, [-0.28, 1.026, 0.3], [-Math.PI / 2, 0, 0], null, false); })();
  const stamp = new THREE.Group(); tb.add(stamp); add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.05, 24), aeroGreen), stamp, [0, 0.025, 0]); add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.12, 12), woodM), stamp, [0, 0.11, 0]); add(new THREE.Mesh(sphere(0.045, 16), woodM), stamp, [0, 0.19, 0]);
  const tSt = wt('Team') + 0.15;
  ANIM.push((t) => { const d = t - tSt; const y = d < -0.4 ? 0.3 : d < 0 ? 0.3 - 0.29 * sm(-0.4, 0, d) : d < 0.25 ? 0.01 : 0.01 + 0.3 * sm(0.25, 0.6, d); stamp.position.set(-0.28, 1.03 + y, 0.3); stampDone.visible = d > 0.02; });
  const prof = profSet(['tinker', 'point', 'cheer'], [0.0, 0, -0.1], 0.35, 0.95);
  ANIM.push((t) => prof.show(t < slot(1) ? 'tinker' : t < wt('Patzig') ? 'point' : 'cheer', t));
  const spk = sparks(40); ANIM.push((t) => spk.userData.at(t, V(0.4, 1.12, -1.15), t < slot(1), 0.5));
  CAMS = [
    { f: (u) => icam(lerpV(V(3.4, 2.1, 3.6), V(2.9, 1.95, 3.0), ease(u)), V(0.2, 1.2, -1.0), 48) },                                     // Labor 1977
    { f: (u) => icam(lerpV(V(0.5, 1.75, -2.05), V(0.45, 1.7, -1.95), u), V(0.27, 1.0, -1.0), 42) },                                   // Patent + Stempel
    { f: (u) => icam(lerpV(V(1.9, 1.75, 2.6), V(1.6, 1.7, 2.3), u), V(0.1, 1.5, -0.2), 46) },                                        // Professor jubelt
  ];
}

// ---------------- WERK 1980: Startknopf -> Glaswerk außen -> Förderband ----------------
if (IS('werk')) {
  const Hh = await halle({}); aussen();
  const tS = wt('startet') + 0.1;
  Hh.beltPos = (t) => Math.max(0, t - tS) * 0.6 + 6;
  ANIM.push((t) => { const on = sm(tS, tS + 0.6, t); Hh.drum.rotation.x = Math.max(0, t - tS) * 0.9; Hh.rain(t, on); Hh.belt(t); Hh.button.material.emissiveIntensity = 0.4 + 2 * Math.exp(-Math.max(0, t - tS) * 3) * (t > tS ? 1 : 0); Hh.tunGlow.color.setScalar(0.2 + 1.3 * on).multiply(new THREE.Color('#ff9a2a')); });
  const prof = profSet(['point', 'cheer'], [HX - 3.75, 0, 3.35], 2.6, 0.92); ANIM.push((t) => prof.show(t < tS + 0.15 ? 'point' : 'cheer', t));
  CAMS = [
    { f: (u) => icam(lerpV(V(HX - 1.3, 2.3, -0.6), V(HX - 1.45, 2.25, -0.35), u), V(HX - 3.6, 1.3, 3.0), 48) },                                // Professor drückt Start
    { f: (u) => ocam(lerpV(V(EX - 4, 10, 78), V(EX - 1, 9.5, 70), ease(u)), V(EX + 34, 13, -6), 50) },                                     // Glaswerk Schwepnitz
    { f: (u) => icam(lerpV(V(HX + 2.0, 1.5, 6.9), V(HX + 2.3, 1.45, 6.7), u), V(HX + 4.6, 0.95, 5.2), 44) },                               // Förderband läuft
  ];
}

// ---------------- KNEIPEN: Lkw verteilt -> Kneipe prostet -> 100 Mio. -> 15× ----------------
if (IS('kneipen')) {
  const A = aussen(); const K = await kneipe({}); const Hh = await halle({ warehouse: true });
  const tr = truck(); ANIM.push((t) => { const z = -48 + (t - W0) * 13; tr.position.set(EX - 3.9, 0, z); tr.userData.wheels.forEach((w) => (w.rotation.x = z / 0.5)); });
  // Anstoßen
  const tC = wt('DDR') - 0.1; K.guests.forEach((d) => {});
  const clink = [drinker(0, KX - 2.85, 0.3, 0.6, 1.75, { lift: (t) => sm(tC, tC + 0.35, t) * (1 - sm(tC + 1.0, tC + 1.3, t)) }), drinker(2, KX - 2.25, 0.95, -2.5, 1.75, { lift: (t) => sm(tC, tC + 0.35, t) * (1 - sm(tC + 1.0, tC + 1.3, t)) })];
  K.guests[0].p.visible = K.guests[0].g.visible = K.guests[1].p.visible = K.guests[1].g.visible = false;
  // Zähler 0 -> 100 Mio., Türme wachsen
  const ctr = bigCounter(760); const t1 = wt('hundert') - 0.2, t2 = wt('Gläser,') + 0.2;
  ANIM.push((t) => { const k = sm(t1 - 0.6, t2, t); Hh.towers(0.08 + 0.92 * k); const n = Math.round(100 * k); ctr(`${n} Mio.`, t > t1 - 0.1 && t < slot(3) ? 1 : 0, pop(t, t1 - 0.1)); });
  // 15er-Stapel baut sich auf
  const tF = wt('fünfzehnmal') - 0.3;
  ANIM.push((t) => Hh.stack15.forEach((g, s) => { const d = t - (tF + s * 0.07); g.visible = s === 0 || d > 0; g.position.y = 0.953 + s * 0.031 + (d < 0.18 ? (0.18 - Math.max(0, d)) * 1.2 : 0); }));
  const l1 = pill('1×', 300, 860, 64), l15 = pill('15×', 790, 520, 74);
  LABELS = (t, ci) => { const v = ci >= 3 && ci <= 4 ? sm(tF + 0.9, tF + 1.2, t) : 0; l1(v, 0.6 + 0.4 * v); l15(v, 0.6 + 0.4 * v); };
  CAMS = [
    { f: (u) => ocam(lerpV(V(EX - 0.6, 1.3, 8), V(EX - 0.9, 1.4, 7), u), V(EX - 4.0, 1.8, -12), 46) },                                     // Lkw bringt Kisten
    { f: (u) => icam(lerpV(V(KX - 5.15, 2.15, 2.85), V(KX - 5.0, 2.1, 2.65), u), V(KX - 2.55, 1.15, 0.6), 44) },                          // Kneipe: Anstoßen
    { f: (u) => icam(lerpV(V(LX + 3.8, 2.7, 4.9), V(LX + 3.2, 2.5, 4.4), ease(u)), V(LX - 0.4, 0.45, -0.8), 52) },                          // Türme wachsen
    { f: (u) => icam(lerpV(V(LX + 7.5, 1.4, 5.65), V(LX + 7.5, 1.38, 5.45), u), V(LX + 7.5, 1.22, 3.1), 40) },                               // 1× vs 15×
    { f: (u) => icam(lerpV(V(LX + 8.9, 1.5, 5.4), V(LX + 8.75, 1.47, 5.25), u), V(LX + 7.5, 1.22, 3.1), 42) },
    { f: (u) => icam(lerpV(V(LX - 3.5, 2.3, 4.8), V(LX - 3.0, 2.2, 4.4), u), V(LX + 2, 1.0, -2), 52) },
  ];
}

// ---------------- BRUCH: Glas springt (grau) -> Lager staubt ein ----------------
if (IS('bruch')) {
  await kneipe({ people: false }); const Hh = await halle({ warehouse: true }); Hh.dust.visible = true;
  ANIM.push((t) => { Hh.dust.position.y = Math.sin(t * 0.3) * 0.2; Hh.dust.position.x = t * 0.05; });
  const g = makeGlass(); scene.add(g); const tD = W0 - 0.35;
  ANIM.push((t) => { const st = dropState(t, tD, 1.0, { e: 0.45, spin: 3.5, T: 1.6 }); const tau = Math.max(0, t - tD); applyDrop(g, st, V(KX + 0.2, 0, -2.0 + 0.3 * (1 - Math.exp(-tau))), { roll: tau * 3 }); });
  // Bestellbuch auf Pult
  const dk = new THREE.Group(); dk.position.set(LX + 5.5, 0, 3.6); scene.add(dk);
  add(new THREE.Mesh(rbox(1.2, 0.05, 0.7, 0.02), phys({ color: '#ffffff', roughness: 0.2, clearcoat: 1 })), dk, [0, 0.95, 0]); add(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.92, 0.6), white), dk, [0, 0.46, 0]);
  const book = signTex(['Bestellungen', ' '], { w: 800, h: 560, bg: '#fffef6', fg: '#1a3a6a', font: 70, sub: 40 });
  add(new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.32), new THREE.MeshPhysicalMaterial({ map: book, roughness: 0.8 })), dk, [0, 0.995, 0], [-Math.PI / 2, 0, 0.12], null, false);
  const ph = new THREE.Group(); ph.position.set(0.38, 0.976, -0.05); dk.add(ph); add(new THREE.Mesh(rbox(0.2, 0.06, 0.16, 0.02), phys({ color: '#e8463a', roughness: 0.3, clearcoat: 0.8 })), ph, [0, 0.03, 0]); add(new THREE.Mesh(capsule(0.025, 0.14), phys({ color: '#e8463a', roughness: 0.3, clearcoat: 0.8 })), ph, [0, 0.085, 0], [0, 0, Math.PI / 2]);
  CAMS = [
    { f: (u) => icam(lerpV(V(KX + 0.75, 0.08, -1.0), V(KX + 0.7, 0.09, -1.05), u), V(KX + 0.1, 0.12, -1.9), 40) },                          // Glas springt – Bild reißt
    { f: (u) => icam(lerpV(V(LX + 6.2, 1.55, 4.6), V(LX + 6.0, 1.5, 4.4), u), V(LX + 5.5, 0.95, 3.6), 42) },                               // leeres Bestellbuch
    { f: (u) => icam(lerpV(V(LX - 4.5, 2.2, 3.8), V(LX - 4.0, 2.1, 3.4), u), V(LX + 2, 2.0, -6.5), 52) },                                 // volle Regale verstauben
  ];
}

// ---------------- MESSE im Westen -> Ast absägen ----------------
if (IS('messe')) {
  const M = await messe(); const A = aussen();
  const tW0 = wt('stapelte') - 0.1, tW1 = wt('Wand') + 0.2; ANIM.push((t) => M.wall(sm(tW0, tW1, t)));
  const vert = person(5, MX + 2.0, -2.6, -0.7, 1.8);
  ANIM.push((t) => { vert.position.y = Math.abs(Math.sin(t * 5)) * 0.03; });
  // Besucher laufen vorbei
  [[0, -1, 1.2, 0], [2, 1, 1.1, 6], [3, -1, 1.3, 3], [6, 1, 1.0, 9], [7, -1, 1.25, 12], [1, 1, 1.15, 15]].forEach(([i, dir, v, ph], k) => {
    walker(i, dir > 0 ? [[MX - 18, 1.6 + k * 0.25], [MX + 18, 1.5 + k * 0.25]] : [[MX + 18, 2.4 + k * 0.2], [MX - 18, 2.3 + k * 0.2]], v, ph, 1.75); });
  const hd = person(4, MX + 0.6, 0.3, Math.PI, 1.8); const nein = pill('Nein danke!', 560, 700, 46); ANIM.push((t) => { const d = t - wt('winkten'); hd.rotation.y = Math.PI + (d > 0 && d < 1.2 ? Math.sin(d * 14) * 0.35 * (1 - d / 1.2) : 0); });
  const prof = profSet(['look', 'sad'], [MX - 2.6, 0, -1.6], 0.5, 0.92); ANIM.push((t) => prof.show(t < wt('Reaktion.') ? 'look' : 'sad', t));
  // Ast-Gag: Glasmensch auf dem Ast sägt zwischen sich und dem Stamm
  const sitter = person(3, EX - 30 + 2.8, 40, -Math.PI / 2, 1.15); sitter.position.y = 4.86;
  const saw = new THREE.Group(); saw.scale.setScalar(1.6); scene.add(saw); add(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.75), chrome), saw, [0, 0, 0]); add(new THREE.Mesh(rbox(0.05, 0.16, 0.14, 0.02), aeroGreen), saw, [0, 0.03, 0.43]);
  const dust = sparks(40, '#e8c890'); const tSaw0 = slot(4) - 0.1, tSaw1 = wt('auf') - 0.1;
  ANIM.push((t) => { const on = t > tSaw0 && t < tSaw1; const z = 40 + (on ? Math.sin(t * 16) * 0.22 : 0.1); saw.position.set(EX - 30 + 1.75, 4.98, z); saw.rotation.set(0.25, 0, 0);
    dust.userData.at(t, V(EX - 30 + 1.75, 4.85, 40), on, 0.35); sitter.rotation.z = !on && t > tSaw1 ? Math.sin((t - tSaw1) * 6) * 0.05 : 0; });
  LABELS = (t, ci) => nein(ci === 3 ? sm(wt('winkten') - 0.05, wt('winkten') + 0.15, t) : 0, 0.7 + 0.3 * pop(t, wt('winkten') - 0.05));
  CAMS = [
    { f: (u) => icam(lerpV(V(MX + 6.5, 3.2, 9.5), V(MX + 5.5, 2.9, 8.2), ease(u)), V(MX, 1.4, -3), 50) },                                   // graue Messehalle
    { f: (u) => icam(lerpV(V(MX + 1.5, 1.45, 0.7), V(MX + 1.3, 1.4, 0.5), u), V(MX, 1.55, -2.8), 46) },                                    // Wand aus Gläsern
    { f: (u) => icam(lerpV(V(MX - 4.6, 1.7, 2.6), V(MX - 4.3, 1.65, 2.3), u), V(MX - 0.5, 1.2, -2.2), 50) },                                // keine Reaktion, Professor sinkt
    { f: (u) => icam(lerpV(V(MX + 0.2, 1.95, -2.25), V(MX + 0.25, 1.92, -2.1), u), V(MX + 0.6, 1.2, 0.3), 54) },                               // Händler winkt ab
    { f: (u) => ocam(lerpV(V(EX - 27.4, 5.1, 45.2), V(EX - 27.6, 5.1, 44.6), u), V(EX - 28.0, 5.0, 40), 44, { near: 0.1 }) },               // sägt den Ast ab
    { f: (u) => ocam(lerpV(V(EX - 24.5, 3.0, 55), V(EX - 25, 3.2, 53), u), V(EX - 28.5, 5.2, 40), 46, { near: 0.1 }) },                        // auf dem er sitzt
  ];
}

// ---------------- ENDE: Westware in der Kneipe -> Anlage steht still ----------------
if (IS('ende')) {
  await kneipe({ people: false }); const Hh = await halle({});
  // Karton mit bunten neuen Gläsern kommt auf den Tresen, Superfest-Kiste wird weggeschoben
  const box = new THREE.Group(); scene.add(box); const cardM = phys({ color: '#c8a070', roughness: 0.8 });
  add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.3, 0.42), cardM), box, [0, 0.15, 0]);
  ['#ff5fa8', '#ffd23a', '#3fb6ff', '#ff8a3a', '#b07aff', '#5fd13a'].forEach((c, i) => { const m = new THREE.Mesh(new THREE.LatheGeometry([[0.0005, 0], [0.03, 0], [0.042, 0.13], [0.0405, 0.13], [0.028, 0.006], [0.0005, 0.005]].map(([r, y]) => new THREE.Vector2(r, y)), 32), phys({ color: c, roughness: 0.05, transparent: true, opacity: 0.7, clearcoat: 1, side: THREE.DoubleSide }));
    m.position.set(-0.2 + (i % 3) * 0.2, 0.25, -0.1 + Math.floor(i / 3) * 0.2); box.add(m); });
  const crate = new THREE.Group(); scene.add(crate); add(new THREE.Mesh(rbox(0.6, 0.22, 0.42, 0.03), crateMat), crate, [0, 0.11, 0]);
  for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) { const g = makeGlass(); g.position.set(-0.18 + a * 0.18, 0.222, -0.09 + b * 0.18); crate.add(g); }
  const tB = W0 + 0.15, tP = wt('lieber') - 0.15;
  ANIM.push((t) => { const u = sm(tB, tB + 0.6, t); box.position.set(KX + 1.2, BAR_Y + 0.002 + (1 - u) * 0.5, BAR_Z + 0.05); box.visible = t > tB - 0.01;
    const v = sm(tP, tP + 1.0, t); crate.position.set(KX + 0.2 - v * 0.75, BAR_Y + 0.002, BAR_Z + 0.08); });
  // Anlage fährt herunter
  const tR = wt('Juli') - 0.2, tStop = wt('steht') - 0.3;
  const glows = []; scene.traverse((o) => { if (o.isMesh && o.material && o.material.isMeshBasicMaterial && o.position.y > 8.9 && o.position.x > 250) glows.push(o); });
  const L1 = LOC.find((L) => L.x0 === 200).objs[0];
  ANIM.push((t) => { const on = 1 - sm(tR, tR + 1.0, t); Hh.rain(t, on); Hh.drum.rotation.x = t * 0.9 - Math.max(0, t - tR) * 0.9 + (Math.max(0, t - tR) < 1.2 ? 0.9 * (Math.max(0, t - tR) - Math.max(0, t - tR) ** 2 / 2.4) : 0.54);
    Hh.tunGlow.color.copy(new THREE.Color('#ff9a2a')).multiplyScalar(0.15 + 1.35 * on);
    glows.forEach((m, i) => { const off = t > tStop + i * 0.12; m.visible = !off; }); L1.intensity = 2.4 - 1.5 * sm(tStop, tStop + 1.2, t); });
  Hh.beltPos = (t) => { const d = t - tStop; return d < 0 ? t * 0.6 : tStop * 0.6 + (d < 0.6 ? 0.6 * (d - d * d / 1.2) : 0.18); };
  ANIM.push((t) => Hh.belt(t));
  const prof = profSet(['sad'], [HX - 7.4, 0, 6.35], Math.PI, 0.92); prof.show('sad');
  const last = makeGlass(); scene.add(last); const tL = wt('Anlage') - 0.2;
  ANIM.push((t) => { const u = sm(tL, tL + 0.6, t); last.position.set(HX - 7.45, 0.926 + (1 - u) * 0.25, 5.65 + (1 - u) * 0.35); });
  CAMS = [
    { f: (u) => icam(lerpV(V(KX + 2.1, 1.65, -1.2), V(KX + 2.0, 1.6, -1.35), u), V(KX + 1.1, 1.2, -2.95), 44) },                          // Westware kommt
    { f: (u) => icam(lerpV(V(KX - 0.1, 1.55, -1.75), V(KX - 0.15, 1.52, -1.85), u), V(KX - 0.2, 1.15, -2.95), 46) },                          // Superfest-Kiste wird weggeschoben
    { f: (u) => icam(lerpV(V(HX + 2.8, 1.9, 3.4), V(HX + 2.6, 1.85, 3.2), u), V(HX, 1.5, 0), 44) },                                     // Salzregen versiegt
    { f: (u) => icam(lerpV(V(HX + 12, 2.4, 8.2), V(HX + 11.5, 2.3, 8.0), u), V(HX + 2, 1.6, 3), 50) },                                  // Licht geht aus
    { f: (u) => icam(lerpV(V(HX - 6.4, 1.75, 3.4), V(HX - 6.55, 1.7, 3.6), u), V(HX - 7.4, 1.35, 6.1), 46) },                           // Professor, letztes Glas
  ];
}

// ---------------- HEUTE: Handy -> Ionen im Display -> Handy neben Superfest-Glas ----------------
if (IS('heute')) {
  await kneipe({}); const Io = ionen({ phone: true });
  ANIM.push((t) => { Io.at(t, 1, 1, 0.6); Io.shell.opacity = 0.2 * (0.8 + 0.2 * Math.sin(t * 8)); });
  const ph = phoneModel(); const hand = new THREE.Mesh(sphere(0.05, 24), glassMat('#3fb6ff')); hand.renderOrder = 1; scene.add(hand);
  const ph2 = phoneModel(); ph2.position.set(KX + 0.12, BAR_Y + 0.01, BAR_Z + 0.22); ph2.rotation.set(-Math.PI / 2, 0, 0.4);
  const g2 = makeGlass({ beer: true }); g2.position.set(KX - 0.08, BAR_Y + 0.002, BAR_Z + 0.2); scene.add(g2);
  ANIM.push((t) => { const u = sm(W0, wt('Ironie:') + 0.2, t); ph.position.copy(lerpV(V(KX + 1.05, 0.9, -0.25), V(KX + 0.95, 1.32, -0.05), ease(u))); ph.rotation.set(-0.2, 0.5 - 0.3 * u, 0.1); hand.position.copy(ph.position).add(V(0.0, -0.085, 0.01)); });
  const lb = pill('Handy-Display', 540, 600, 40);
  LABELS = (t, ci) => lb(ci === 1 ? sm(slot(1) + 0.1, slot(1) + 0.35, t) : 0);
  CAMS = [
    { f: (u) => icam(lerpV(V(KX + 1.4, 1.45, 0.6), V(KX + 1.35, 1.42, 0.5), u), ph.position.clone().add(V(0, 0.02, 0)), 40) },                        // Handy kommt hoch
    { f: (u) => mcam(lerpV(V(IX + 0.6, 0.3, 2.6), V(IX + 0.45, 0.2, 2.2), u), V(IX, -0.4, 0), 40) },                                     // im Display: Kalium
    { f: (u) => icam(lerpV(V(KX + 0.32, 1.33, -2.2), V(KX + 0.28, 1.31, -2.28), u), V(KX + 0.03, 1.17, -2.79), 38) },                      // Handy neben Superfest
  ];
}

// ---------------- REGAL: alte Kneipe im Osten, Gläser im Regal, Professor prostet, Glas dreht sich ----------------
if (IS('regal')) {
  const K = await kneipe({ old: true, people: false });
  drinker(1, KX - 2.85, 0.3, 0.6); drinker(5, KX - 3.3, 1.7, 2.2); drinker(6, KX - 2.3, 2.3, -2.6);
  const wirt = person(4, KX + 1.95, -3.72, 0, 1.75);
  const wg = makeGlass(); scene.add(wg); const tPut = wt('stehen') - 0.1; const slotP = V(KX + 1.25, 1.953 + 0.028, -4.25);
  ANIM.push((t) => { const u = sm(tPut, tPut + 1.0, t); const p0 = V(KX + 1.95 - 0.42, 1.05, -3.5); const p = lerpV(p0, slotP, ease(u)); p.y += Math.sin(u * Math.PI) * 0.12; wg.position.copy(p); wirt.rotation.y = Math.PI * sm(tPut - 0.4, tPut, t); });
  const prof = makeProfessor('cheer'); prof.position.set(KX - 1.6, 0, -1.6); prof.rotation.y = 0.5; prof.scale.setScalar(0.92); scene.add(prof);
  const pg = makeGlass({ beer: true }); prof.userData.ra.add(pg); pg.position.set(0, -0.82, 0.05); pg.scale.setScalar(1 / 0.92 * 1.2); pg.rotation.set(Math.PI, 0, 0);
  ANIM.push((t) => { const w = Math.sin(t * 5) * 0.12; prof.userData.ra.rotation.z = 2.3 - w; prof.userData.la.rotation.z = -0.4; });
  const rg = makeGlass(); scene.add(rg); rg.position.set(KX, BAR_Y + 0.002, BAR_Z + 0.25); ANIM.push((t) => (rg.rotation.y = t * 0.8));
  composerOpts = { cool: [-0.005, 0.0, 0.01], warm: [0.045, 0.02, -0.025], sat: 1.12 };
  CAMS = [
    { f: (u) => icam(lerpV(V(KX + 4.5, 2.0, 3.7), V(KX + 4.0, 1.9, 3.2), ease(u)), V(KX - 0.2, 1.2, -2.0), 50) },                        // alte Kneipe im Osten
    { f: (u) => icam(lerpV(V(KX - 0.1, 1.95, -2.8), V(KX, 1.93, -2.9), u), V(KX + 1.4, 1.75, -4.2), 44) },                       // Glas kommt ins Regal
    { f: (u) => icam(lerpV(V(KX - 0.45, 2.0, 1.7), V(KX - 0.55, 1.95, 1.5), u), V(KX - 1.5, 1.8, -1.6), 46) },                            // Professor prostet
    { f: (u) => icam(lerpV(V(KX + 0.36, 1.27, -2.05), V(KX + 0.33, 1.25, -2.15), u), V(KX, 1.2, -2.75), 36) },                           // Glas dreht sich
    { f: (u) => icam(lerpV(V(KX + 3.6, 1.7, 2.9), V(KX + 4.4, 1.95, 3.8), ease(u)), V(KX - 0.4, 1.3, -2.2), 52) },                       // zurück, Kneipe
    { len: 2, f: (u) => icam(lerpV(V(KX + 0.5, 1.3, -1.9), V(KX + 0.36, 1.27, -2.08), u), V(KX, 1.2, -2.75), 38) },
  ];
}
