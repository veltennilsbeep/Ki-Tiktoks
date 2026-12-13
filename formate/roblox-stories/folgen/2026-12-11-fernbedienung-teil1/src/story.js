// „Die Fernbedienung“ Teil 1 – Staging + Kamera über die Zeit. Alle Zeiten aus plan/timeline.json.
// Aufbau: Hook als durchgehende Kamerafahrt (keine Schnitte) → Rückblende-Effekt → Szenen mit harten Schnitten (~1,5 s)
// → Rückkehr in die Gegenwart (Effekt) → Ende.
import * as THREE from 'three';
import { S, E, W as Wd, DUR } from './timeline.js';
import { pose } from './avatar.js';
import { isMouthOpen } from './faces.js';
import { V, O, LECTERN, TECH, MY_DESK, planTex, mailTex, pressCam } from './places.js';
import { reset, place, sit, clap, prop, head, fwd, rgt, dirTo, guests, hallBoss, hallMe, pooled } from './scenes.js';
import { remote, usbStick, coffeeTray } from './places.js';
import { ease, clamp01, smooth } from './assets.js';

let WD; export function bindStory(w) { WD = w; }
const lerpV = (a, b, k) => a.clone().lerp(b, k);
const ang = (a, dist, h, c) => c.clone().add(V(Math.sin(a) * dist, h, Math.cos(a) * dist));
const setScreen = tex => { const m = WD.myScreen.material; if (m.map !== tex) { m.map = m.emissiveMap = tex; m.needsUpdate = true; } };
const handPos = (av, i = 1, d = 0.74) => { av.updateMatrixWorld(true); return av.userData.arms[i].localToWorld(V(0, -d, 0.02)); };
const idle = (av, t, s = 1) => { av.userData.torso.rotation.z = Math.sin(t * 1.3 + av.id) * 0.015 * s; av.userData.head.rotation.y += Math.sin(t * 0.9 + av.id * 2) * 0.03 * s; };
let BOSS_LINES = [];

// ---------- Staging-Bausteine ----------
function hall(t, o = {}) {
  const c = hallBoss('grin'); const [l, r] = c.userData.arms;
  const talk = BOSS_LINES.some(([a, b]) => t >= a && t <= b);
  if (talk) { const g = Math.sin(t * 2.1); l.rotation.set(-1.5 + g * 0.25, 0, -0.5 - g * 0.15); c.userData.head.rotation.y = 0.15 + Math.sin(t * 0.8) * 0.2; c.userData.setMouthOpen(isMouthOpen(t, BOSS_LINES, 3)); }
  const me = hallMe(o.meFace || 'grim'); idle(me, t, 0.6);
  guests(!!o.clap); WD.guests.forEach((g, i) => { if (g.visible) g.userData.head.rotation.x = -0.05 + Math.sin(t * 0.7 + i) * 0.03; });
  return { boss: c, me };
}
function deskSit(av, t, face) { const a = sit(av, MY_DESK, 0, face); const [l, r] = a.userData.arms; const ty = Math.sin(t * 9) * 0.05;
  r.rotation.set(-1.0 + ty, 0, -0.12); l.rotation.set(-0.95 - ty, 0, 0.12); a.userData.torso.rotation.x = 0.22; a.userData.head.rotation.x = 0.1; return a; }
function office(t, o = {}) { // Kollegen an ihren Plätzen (Tagszenen)
  if (o.cols !== false) WD.cols.forEach((c, i) => { const p = WD.colDesks[i]; if (!p) return; const a = sit(c, p, 0, i % 2 ? 'smile' : 'grim'); const [l, r] = a.userData.arms; r.rotation.set(-1.0 + Math.sin(t * 8 + i) * 0.05, 0, -0.1); l.rotation.set(-0.95, 0, 0.1); a.userData.torso.rotation.x = 0.18; });
}

// ---------- Shots ----------
// Jede Einstellung: [t0, mode, stage(t,k) -> ctx, cam(ctx,k,t) -> {pos,target,fov}]
let SH = [];
function buildPlan() {
  BOSS_LINES = [[0.0, S(2) - 0.05], [S(15), DUR() + 1]];
  const P = [];
  // ===== HOOK: eine Bewegung pro Einstellung, harte Schnitte auf die Wörter (S0–S2) =====
  // 1) Anflug auf den Chef
  P.push([0, 'hall', t => hall(t), (c, k) => { const hb = head(c.boss, 0.3); return { pos: lerpV(V(-0.2, 1.95, -3.4), hb.clone().add(V(0.55, -0.1, 2.3)), k), target: hb.clone().add(V(0, -0.12 + 0.07 * k, 0)), fov: 46 - 4 * k }; }]);
  // 2) zurückziehen: Chef vor der Leinwand mit dem Entwurf
  P.push([Wd(0, 'bedankte') - 0.05, 'hall', t => hall(t), (c, k) => { const hb = head(c.boss, 0.3); return { pos: lerpV(hb.clone().add(V(0.75, 0.05, 2.5)), hb.clone().add(V(1.1, 0.35, 4.6)), k), target: lerpV(hb.clone().add(V(-0.15, 0.1, 0)), hb.clone().add(V(-0.35, 0.55, -1.5)), k), fov: 44 + 4 * k }; }]);
  // 3) Saal: Gäste klatschen
  P.push([Wd(0, 'die', 1) - 0.03, 'hall', t => hall(t, { clap: true }), (c, k) => ({ pos: lerpV(V(3.3, 3.1, -9.0), V(2.5, 2.8, -8.1), k), target: lerpV(V(-0.6, 0.9, 2.5), V(-1.2, 0.9, 2.5), k), fov: 54 })]);
  // 4) der Name auf dem Plan
  P.push([S(1) - 0.03, 'hall', t => hall(t), (c, k) => ({ pos: lerpV(V(-1.0, 3.2, -9.55), V(-1.25, 3.1, -10.0), k), target: NAME.clone().add(V(0.15, 0.05 * (1 - k), 0)), fov: 54 - 2 * k })]);
  // 5) Jonas
  P.push([S(2) - 0.03, 'hall', t => hall(t), (c, k) => { const hm = head(c.me, 0.3), f = fwd(c.me), r = rgt(c.me); return { pos: hm.clone().addScaledVector(f, 1.7 - 0.4 * k).addScaledVector(r, 0.35 - 0.2 * k).add(V(0, 0.05, 0)), target: hm.clone().add(V(0, -0.08, 0)), fov: 42 }; }]);
  // 6) die Fernbedienung in seiner Hand
  P.push([Wd(2, 'Beamer') - 0.05, 'hall', t => hall(t), (c, k) => { const hm = head(c.me, 0.3), hp = handPos(c.me, 1), f = fwd(c.me), r = rgt(c.me); return { pos: HOOKREM(hm, hp, f, r, k), target: lerpV(hp, hm, 0.32), fov: 42 - 4 * k }; }]);
  // ===== Rückblende (S3–S14) =====
  const officeWide = (t) => { office(t); deskSit(WD.ichB, t, 'grim'); setScreen(planTex(0)); return { me: WD.ichB }; };
  P.push([S(3) - 0.04, 'day', officeWide, (c, k) => ({ pos: lerpV(O(-7.6, 2.7, 0.2), O(-7.2, 2.5, -0.4), k), target: O(-2.6, 0.9, -4.4), fov: 54 })]);
  P.push([S(4) - 0.04, 'day', officeWide, (c, k) => { const h = head(c.me, 0.3); return { pos: h.clone().add(lerpV(V(-1.25, 0.45, 1.75), V(-1.0, 0.4, 1.4), k)), target: h.clone().add(V(0.1, -0.25, 0.3)), fov: 46 }; }]);
  P.push([Wd(4, 'Büro') - 0.05, 'day', officeWide, (c, k) => { const h = head(c.me, 0.3); return { pos: h.clone().add(lerpV(V(2.3, 0.25, 0.9), V(2.0, 0.2, 1.2), k)), target: h.clone().add(V(-0.3, -0.35, 0.4)), fov: 48 }; }]);
  P.push([Wd(4, 'hab'), 'day', officeWide, (c, k) => { WD.myScreen.updateMatrixWorld(true); const sc = WD.myScreen.localToWorld(V(-0.05, 0, 0)), n = WD.myScreen.localToWorld(V(-0.05, 0, 1)).sub(sc).normalize();
    return { pos: sc.clone().addScaledVector(n, 0.95 - 0.25 * k).add(V(0.12 - 0.2 * k, 0.04, 0)), target: sc, fov: 40 }; }]);
  P.push([Wd(4, 'Rathaus') - 0.15, 'day', officeWide, (c, k) => { const m = MY_DESK.clone().add(V(-1.9, 0.95, 0.4)); return { pos: ang(0.4 + 0.5 * k, 1.05, 0.35, m), target: m.clone().add(V(0, -0.05, 0)), fov: 42 }; }]);
  const night = (t) => { deskSit(WD.ichB, t, 'grim'); setScreen(planTex(0)); return { me: WD.ichB }; };
  P.push([S(5) - 0.04, 'night', night, (c, k) => { const h = head(c.me, 0.3); return { pos: h.clone().add(lerpV(V(-1.5, 0.15, 1.7), V(-1.15, 0.1, 1.35), k)), target: h.clone().add(V(0.2, -0.2, 0.3)), fov: 46 }; }]);
  P.push([Wd(5, 'ganz') - 0.25, 'night', night, (c, k) => ({ pos: lerpV(O(3.2, 2.2, 4.8), O(3.0, 2.9, 5.2), k), target: MY_DESK.clone().add(V(0, 0.8, 0.5)), fov: 50 })]);
  const nightMail = (t) => { const a = night(t); setScreen(mailTex(t >= Wd(6, 'Mail'))); return a; };
  P.push([S(6) - 0.04, 'night', (t) => { const a = night(t); a.me.userData.setFace('smirk'); return a; }, (c, k) => { const h = head(c.me, 0.3); return { pos: h.clone().add(lerpV(V(-1.3, 0.05, 1.75), V(-1.05, 0.05, 1.4), k)), target: h.clone().add(V(0, -0.12, 0)), fov: 44 }; }]);
  P.push([Wd(6, 'Jede') - 0.04, 'night', nightMail, (c, k) => { WD.myScreen.updateMatrixWorld(true); const sc = WD.myScreen.localToWorld(V(0, 0, 0)), n = WD.myScreen.localToWorld(V(0, 0, 1)).sub(sc).normalize();
    return { pos: sc.clone().addScaledVector(n, 0.85 - 0.2 * k).add(V(-0.1 + 0.15 * k, 0.03, 0)), target: sc, fov: 40 }; }]);
  P.push([Wd(6, 'mir') - 0.05, 'night', nightMail, (c, k) => { const h = head(c.me, 0.3); return { pos: h.clone().add(lerpV(V(-2.3, 0.7, 2.6), V(-2.0, 0.6, 2.2), k)), target: h.clone().add(V(0.2, -0.35, 0.3)), fov: 48 }; }]);
  // Chef findet den Entwurf gut
  const chefLooks = (t) => { office(t); const me = deskSit(WD.ichB, t, 'smile'); setScreen(planTex(0)); const c = place(WD.chefB, MY_DESK.clone().add(V(0.75, 0, -0.55)), 0.15, 'smirk');
    c.userData.torso.rotation.x = 0.28; const [cl, cr] = c.userData.arms; cr.rotation.set(-2.3, 0, -0.35); c.userData.head.rotation.x = 0.15 + Math.max(0, Math.sin(t * 5)) * 0.08; return { me, c }; };
  P.push([S(7) - 0.04, 'day', chefLooks, (c, k) => { const m = MY_DESK.clone().add(V(0.4, 1.4, 0.1)); return { pos: ang(Math.PI * 0.12 + 0.2 * k, 2.5, 0.2, m), target: m, fov: 46 }; }]);
  // Name gelöscht
  const del = (t) => { office(t); const c = sit(WD.chefB, MY_DESK, 0.15, 'smirk'); const [, r] = c.userData.arms; r.rotation.set(-1.0, 0, -0.05); c.userData.torso.rotation.x = 0.12;
    const me = place(WD.ichB, MY_DESK.clone().add(V(0.95, 0, -0.5)), -0.2, t > Wd(8, 'Namen') ? 'shocked' : 'grim'); setScreen(planTex(t < Wd(8, 'gelöscht') ? 1 : 2)); return { me, c }; };
  P.push([S(8) - 0.04, 'day', del, (c, k) => ({ pos: lerpV(MY_DESK.clone().add(V(2.55, 1.95, 2.6)), MY_DESK.clone().add(V(2.2, 1.75, 2.2)), k), target: MY_DESK.clone().add(V(0.45, 1.15, -0.2)), fov: 46 })]);
  P.push([Wd(8, 'Plan') - 0.1, 'day', del, (c, k) => { WD.myScreen.updateMatrixWorld(true); const sc = WD.myScreen.localToWorld(V(0.13, -0.05, 0)), n = WD.myScreen.localToWorld(V(0.13, -0.05, 1)).sub(sc).normalize();
    return { pos: sc.clone().addScaledVector(n, 0.9 - 0.25 * k).add(V(0, 0.04, 0)), target: sc, fov: 40 }; }]);
  // Termin mit der Stadt
  const meet = (t, self) => { office(t); const tb = WD.meetTable; sit(WD.bm, tb.clone().add(V(-0.7, 0, 0.95)), Math.PI, 'smile'); sit(WD.stadt, tb.clone().add(V(0.7, 0, 0.95)), Math.PI, 'smile');
    [WD.bm, WD.stadt].forEach((a, i) => { a.userData.head.rotation.x = Math.max(0, Math.sin(t * 4 + i)) * 0.1; });
    const c = place(WD.chefB, tb.clone().add(V(0.75, 0, -1.0)), -0.35, 'grin'); c.userData.setMouthOpen(isMouthOpen(t, [[S(9), E(9)]], 5)); const [cl, cr] = c.userData.arms;
    if (self) { cr.rotation.set(-1.2, 0, 0.9); cl.rotation.set(-0.3, 0, -0.1); } else cl.rotation.set(-1.25, 0, -0.45);
    return { c, tb }; };
  P.push([S(9) - 0.04, 'day', t => meet(t, false), (c, k) => ({ pos: lerpV(c.tb.clone().add(V(-0.45, 2.25, 3.1)), c.tb.clone().add(V(-0.3, 2.15, 2.6)), k), target: c.tb.clone().add(V(0.55, 1.3, -0.9)), fov: 50 })]);
  P.push([Wd(9, 'ihn') - 0.1, 'day', t => meet(t, true), (c, k) => { const h = head(c.c, 0.3); return { pos: h.clone().add(lerpV(V(-1.0, -0.1, 1.5), V(-0.75, -0.05, 1.2), k)), target: h.clone().add(V(0, -0.15, 0)), fov: 42 }; }]);
  // Kaffee bringen
  P.push([S(10) - 0.04, 'day', (t) => { office(t); const k = clamp01((t - S(10)) / 1.4); const p = O(1.6 + 1.6 * k, 0, 0.2); const me = place(WD.ichB, p, Math.PI / 2 + 0.1, 'angry');
    pose(me, { walk: t * 7, amp: 0.45 }); const [l, r] = me.userData.arms; l.rotation.set(-1.4, 0, 0.12); r.rotation.set(-1.4, 0, -0.12); const tr = pooled('tray', coffeeTray); tr.position.set(0, 0.56, 0.62); me.userData.torso.add(tr); return { me }; },
    (c, k) => { const h = head(c.me, 0.3); return { pos: h.clone().add(V(1.9, -0.1, 0.9)), target: h.clone().add(V(0, -0.3, 0)), fov: 46 }; }]);
  // Gehaltserhöhung → alle lachen
  const laughAt = Wd(11, 'gelacht');
  const raise = (t) => { office(t, { cols: false }); const me = place(WD.ichB, O(0.4, 0, -2.0), 0.05, t < laughAt ? 'nervous' : 'angry');
    const c = place(WD.chefB, O(0.5, 0, -0.35), Math.PI + 0.1, t < laughAt - 0.4 ? 'smirk' : 'grin'); const L = t >= laughAt - 0.2;
    if (L) { c.userData.setMouthOpen(true); c.userData.torso.rotation.x = -0.15 - Math.abs(Math.sin(t * 9)) * 0.05; const [cl, cr] = c.userData.arms; if (t > Wd(11, 'Ideen') - 0.1) { cr.rotation.set(-1.1, 0, 0.95); cl.rotation.set(-0.2, 0, -0.2); } else { cl.rotation.set(-1.45, 0, 0.35); cr.rotation.set(-0.3, 0, -0.5); } }
    [[-1.1, 0.2], [2.1, 0.25], [-0.2, 1.1], [1.3, 1.15], [3.0, 1.0], [-2.0, 1.05]].forEach(([x, z], i) => { const a = place(WD.cols[i], O(x, 0, z), dirTo(O(x, 0, z), O(0.4, 0, -2.0)), L ? (i % 2 ? 'grin' : 'wink') : 'smile');
      if (L) { a.userData.setMouthOpen(Math.sin(t * 8 + i) > 0); a.userData.torso.rotation.x = -0.1 - Math.abs(Math.sin(t * 8 + i)) * 0.05; if (i % 2) clap(a, t * 14 + i); } });
    return { me, c }; };
  P.push([S(11) - 0.04, 'day', raise, (c, k) => { const h = head(c.me, 0.3); return { pos: h.clone().add(lerpV(V(-0.6, 0.05, 2.1), V(-0.45, 0.05, 1.75), k)), target: h.clone().add(V(0, -0.15, 0)), fov: 44 }; }]);
  P.push([Wd(11, 'Gehaltserhöhung') - 0.04, 'day', raise, (c, k) => { const h = head(c.c, 0.3); return { pos: h.clone().add(lerpV(V(0.6, 0.0, -1.7), V(0.45, 0.02, -1.4), k)), target: h.clone().add(V(0, -0.15, 0)), fov: 44 }; }]);
  P.push([Wd(11, 'gefragt') - 0.04, 'day', raise, (c, k) => { const h = head(c.me, 0.3); return { pos: h.clone().add(lerpV(V(0.75, 0.1, 1.9), V(0.6, 0.08, 1.6), k)), target: h.clone().add(V(0, -0.15, 0)), fov: 44 }; }]);
  P.push([laughAt - 0.1, 'day', raise, (c, k) => ({ pos: lerpV(O(-0.6, 2.05, -3.9), O(-0.3, 1.95, -3.5), k), target: O(0.6, 1.25, 0.3), fov: 52 })]);
  P.push([Wd(11, 'Ideen') - 0.06, 'day', raise, (c, k) => { const h = head(c.c, 0.3); return { pos: h.clone().add(lerpV(V(-0.7, -0.1, -2.1), V(-0.5, -0.05, -1.7), k)), target: h.clone().add(V(0, -0.25, 0)), fov: 44 }; }]);
  // Jahresfeier
  P.push([S(12) - 0.04, 'hall', (t) => { const c = hall(t); return c; }, (c, k) => ({ pos: lerpV(V(-6.5, 2.2, 10.0), V(-5.6, 3.6, 9.2), k), target: V(4, 1.6, -2), fov: 56 })]);
  // Kunden, Presse, Bürgermeister
  P.push([S(13) - 0.04, 'hall', (t) => hall(t, { clap: true }), (c, k) => ({ pos: lerpV(V(5.4, 2.3, -8.2), V(5.0, 2.2, -7.8), k), target: V(3.4, 1.0, -4.0), fov: 50 })]);
  const press = (t) => { const c = hall(t); const ph = place(WD.guests[59], V(1.7, 0, -7.4), Math.PI - 0.6, 'cool'); const [l, r] = ph.userData.arms; l.rotation.set(-1.25, 0, 0.45); r.rotation.set(-1.25, 0, -0.45);
    const cam = pooled('pcam', pressCam); cam.position.set(0, -0.12, 0.3); ph.userData.head.add(cam); cam.userData.flash.material.emissiveIntensity = (t - Wd(13, 'Presse') > 0.08 && t - Wd(13, 'Presse') < 0.2) ? 8 : 0; c.ph = ph; return c; };
  P.push([Wd(13, 'Presse') - 0.04, 'hall', press, (c, k) => { const h = head(c.ph, 0.3); return { pos: h.clone().addScaledVector(fwd(c.ph), 1.45 - 0.2 * k).addScaledVector(rgt(c.ph), 0.55).add(V(0, -0.1, 0)), target: h.clone().add(V(0, -0.15, 0)), fov: 44 }; }]);
  const mayor = (t) => { const c = hall(t); const m = place(WD.bm, V(3.2, 0, -7.6), Math.PI - 0.3, 'smile'); clap(m, t * 14); c.m = m; return c; };
  P.push([Wd(13, 'Bürgermeister') - 0.04, 'hall', mayor, (c, k) => { const h = head(c.m, 0.3); return { pos: h.clone().add(lerpV(V(0.9, -0.15, -1.6), V(0.7, -0.1, -1.3), k)), target: h.clone().add(V(0, -0.25, 0)), fov: 44 }; }]);
  // Übergabe der Fernbedienung
  const hand = Wd(14, 'Hand');
  const handover = (t) => { reset(); const p0 = V(-5.4, 0, -7.9); guests(false);
    const c = place(WD.chef, p0.clone().add(V(0.5, 0, -0.1)), -Math.PI / 2 + 0.45, 'smirk'); const [, cr] = c.userData.arms; const kk = smooth(S(14), hand, t);
    cr.rotation.set(-1.2 + 0.0 * kk, 0, 0); if (t < hand) prop(cr, pooled('remoteChef', remote));
    if (t > Wd(14, 'Klick') - 0.05) c.userData.setMouthOpen(isMouthOpen(t, [[Wd(14, 'Klick'), E(14)]], 4));
    const me = place(WD.ich, p0.clone().add(V(-0.55, 0, 0.05)), Math.PI / 2 - 0.45, 'grim'); const [l] = me.userData.arms; l.rotation.set(-0.8 * kk - 0.0, 0, 0.1); if (t >= hand) prop(l, pooled('remoteMe2', remote));
    return { c, me, p0 }; };
  P.push([S(14) - 0.04, 'hall', handover, (c, k) => { const mid = c.p0.clone().add(V(0, 1.55, 0)); return { pos: mid.clone().add(lerpV(V(0.35, 0.05, 2.7), V(0.1, 0.0, 2.3), k)), target: mid.clone().add(V(0, -0.1, -0.1)), fov: 46 }; }]);
  P.push([hand - 0.25, 'hall', handover, (c, k) => { const hp = handPos(c.me, 0).lerp(handPos(c.c, 1), 0.5); return { pos: hp.clone().add(lerpV(V(0.25, 0.3, 1.25), V(0.15, 0.25, 1.0), k)), target: hp.clone().add(V(0, 0.1, 0)), fov: 42 }; }]);
  P.push([Wd(14, 'Klick') - 0.04, 'hall', handover, (c, k) => { const h = head(c.c, 0.3); return { pos: h.clone().add(lerpV(V(-0.4, -0.05, 1.45), V(-0.3, -0.03, 1.15), k)), target: h.clone().add(V(0, -0.15, 0)), fov: 42 }; }]);
  P.push([Wd(14, 'sogar') - 0.3, 'hall', handover, (c, k) => { const h = head(c.me, 0.3); return { pos: h.clone().add(lerpV(V(0.55, -0.05, 1.4), V(0.4, -0.03, 1.1), k)), target: h.clone().add(V(0, -0.15, 0)), fov: 42 }; }]);
  // ===== Gegenwart (S15–S20) =====
  const usbAt = Wd(15, 'USB');
  const present = (t, face) => { const c = hall(t, { meFace: face }); const [l] = c.me.userData.arms; const kk = smooth(Wd(15, 'Tasche'), usbAt, t);
    l.rotation.set(-0.15 - 0.95 * kk, 0, 0.1 + 0.05 * kk); if (t > Wd(15, 'steckte')) prop(l, pooled('usb', usbStick)); return c; };
  P.push([S(15) - 0.04, 'hall', t => present(t, 'grim'), (c, k) => { const d = LECTERN.clone().sub(c.me.position).setY(0).normalize(); const right = V(-d.z, 0, d.x);
    return { pos: c.me.position.clone().addScaledVector(d, -2.3 + 0.5 * k).addScaledVector(right, 0.75).add(V(0, 2.05, 0)), target: LECTERN.clone().add(V(-0.9, 1.6, 0)), fov: 50 }; }]);
  P.push([Wd(15, 'Tasche') - 0.04, 'hall', t => present(t, 'grim'), (c, k) => { const hp = handPos(c.me, 0); const f = fwd(c.me);
    return { pos: hp.clone().addScaledVector(f, 2.0 - 0.3 * k).addScaledVector(rgt(c.me), -0.3).add(V(0, 0.4, 0)), target: hp.clone().add(V(0, 0.38, 0)), fov: 44 }; }]);
  P.push([S(16) - 0.04, 'hall', t => present(t, 'smirk'), (c, k) => { const hp = handPos(c.me, 0); const f = fwd(c.me);
    return { pos: hp.clone().addScaledVector(f, 1.15 - 0.2 * k).addScaledVector(rgt(c.me), 0.25).add(V(0, 0.18, 0)), target: hp.clone().add(V(0, 0.08, 0)), fov: 40 }; }]);
  P.push([S(17) - 0.04, 'hall', t => { const c = present(t, 'smirk'); c.me.userData.arms[1].rotation.set(-0.25, 0, -0.12); return c; }, (c, k) => { const lp = WD.laptop.position.clone().add(V(0, 0.12, 0)); return { pos: lp.clone().add(lerpV(V(0.7, 1.3, 1.1), V(0.6, 1.18, 0.95), k)), target: lp.clone().add(V(0, 0.02, 0)), fov: 42 }; }]);
  P.push([Wd(17, 'direkt') - 0.2, 'hall', t => { const c = present(t, 'smirk'); c.me.userData.head.rotation.y = -0.6; c.me.userData.head.rotation.x = 0.25; return c; }, (c, k) => { const h = head(c.me, 0.3); const f = fwd(c.me);
    return { pos: h.clone().addScaledVector(f, 1.7 - 0.25 * k).addScaledVector(rgt(c.me), -0.8).add(V(0, -0.05, 0)), target: h.clone().add(V(0, -0.25, 0)), fov: 46 }; }]);
  P.push([S(18) - 0.04, 'hall', t => present(t, 'grim'), (c, k) => { const hp = handPos(c.me, 1); const f = fwd(c.me);
    return { pos: hp.clone().addScaledVector(f, 0.42 - 0.12 * k).addScaledVector(rgt(c.me), 0.18).add(V(0, 0.1, 0)), target: hp.clone().addScaledVector(f, 0.08), fov: 40 }; }]);
  P.push([Wd(18, 'jeder') - 0.04, 'hall', t => present(t, 'grim'), (c, k) => ({ pos: lerpV(V(-7.8, 3.2, 9.5), V(-7.0, 2.9, 8.0), k), target: V(-1.5, 2.6, -10.5), fov: 54 })]);
  P.push([S(19) - 0.04, 'hall', t => present(t, 'grim'), (c, k) => { const h = head(c.me, 0.3); const f = fwd(c.me);
    return { pos: h.clone().addScaledVector(f, 1.6 - 0.55 * k).addScaledVector(rgt(c.me), -0.2).add(V(0, -0.05, 0)), target: h.clone().add(V(0, -0.1, 0)), fov: 42 }; }]);
  P.push([S(20) - 0.04, 'hall', t => present(t, 'smirk'), (c, k) => { const h = head(c.boss, 0.3); return { pos: h.clone().add(lerpV(V(1.2, -0.2, 2.6), V(0.85, -0.15, 1.9), k)), target: h.clone().add(V(-0.1, 0.1, 0)), fov: 44 }; }]);
  SH = P.map((s, i) => ({ t0: s[0], t1: i + 1 < P.length ? P[i + 1][0] : DUR(), mode: s[1], stage: s[2], cam: s[3], idx: i }));
}

// ---------- Hook-Kamerafahrten: zeitbasierte Hermite-Kurve (stetige Geschwindigkeit, kein Anhalten an den Punkten) ----------
function herm(K, t, get, ts = 1) {
  const n = K.length; let i = 0; while (i < n - 2 && t >= K[i + 1][0]) i++;
  const t0 = K[i][0], t1 = K[i + 1][0], h = t1 - t0, u = clamp01((t - t0) / h);
  const P = j => get(K[Math.max(0, Math.min(n - 1, j))]);
  const tan = j => { if (j <= 0) return P(1).clone().sub(P(0)).multiplyScalar(0.6 / (K[1][0] - K[0][0]));
    if (j >= n - 1) return P(n - 1).clone().sub(P(n - 2)).multiplyScalar(0.6 / (K[n - 1][0] - K[n - 2][0]));
    return P(j + 1).clone().sub(P(j - 1)).multiplyScalar(ts / (K[j + 1][0] - K[j - 1][0])); };
  const u2 = u * u, u3 = u2 * u;
  return P(i).clone().multiplyScalar(2 * u3 - 3 * u2 + 1).add(tan(i).multiplyScalar((u3 - 2 * u2 + u) * h)).add(P(i + 1).clone().multiplyScalar(-2 * u3 + 3 * u2)).add(tan(i + 1).multiplyScalar((u3 - u2) * h));
}
function pathCam(K, t) { const p = herm(K, t, k => k[1]), q = herm(K, t, k => k[2], 0.5), f = herm(K, t, k => V(k[3], 0, 0)); return { pos: p, target: q, fov: f.x }; }
const NAME = V(-2.3, 2.15, -13.84);
let HOOKREM = (hm, hp, f, r, k) => hp.clone().addScaledVector(f, 1.75 - 0.3 * k).addScaledVector(r, 0.75 - 0.15 * k).add(V(0, 0.45 - 0.05 * k, 0));
if (typeof window !== 'undefined') window.setHookRem = fn => { HOOKREM = fn; };
// Teil A: aus dem Saal heran an den Chef, dann zurück und hoch: Chef + Entwurf auf der Leinwand im Bild
function hookA(c) { const hb = head(c.boss, 0.3);
  return [[0, V(-0.2, 1.95, -3.4), hb.clone().add(V(0, -0.15, 0)), 46], [Wd(0, 'Bühne'), hb.clone().add(V(0.55, -0.1, 2.4)), hb.clone().add(V(0, -0.05, 0)), 42],
    [Wd(0, 'bedankte'), hb.clone().add(V(0.6, 0.0, 1.75)), hb.clone(), 40], [Wd(0, 'Idee'), V(1.0, 3.1, -5.4), V(-0.7, 3.0, -12.2), 50]]; }
// Teil B: nah an den Namen, zurück zum Chef, nach links zu Jonas (kurz halten), weiter zur Fernbedienung
function hookB(c) { const hb = head(c.boss, 0.3), hm = head(c.me, 0.3), hp = handPos(c.me, 1), f = fwd(c.me), r = rgt(c.me);
  return [[Wd(0, 'Partner') - 0.1, V(-0.9, 3.3, -9.9), NAME.clone().add(V(0, 0.25, 0)), 54],
    [S(1) + 0.1, V(-1.3, 3.15, -10.55), NAME.clone(), 54],
    [S(2) - 0.05, V(-1.45, 3.12, -10.8), NAME.clone(), 52],
    [S(2) + 0.32, V(-4.1, 3.3, -10.1), hb.clone(), 48],
    [Wd(2, 'hatte') + 0.15, hb.clone().add(V(-1.3, 0.1, 1.7)), hb.clone(), 44],
    [Wd(2, 'Fernbedienung') + 0.15, lerpV(hb.clone().add(V(-1.3, 0.1, 1.7)), hm.clone().addScaledVector(f, 1.4), 0.55).add(V(0, 0.3, 0)), hm.clone().add(V(0, -0.1, 0)), 48],
    [Wd(2, 'für') + 0.05, hm.clone().addScaledVector(f, 1.4).addScaledVector(r, 0.25), hm.clone(), 42],
    [Wd(2, 'Beamer'), hm.clone().addScaledVector(f, 1.3).addScaledVector(r, 0.22).add(V(0, -0.05, 0)), hm.clone().add(V(0, -0.1, 0)), 42],
    [Wd(2, 'Beamer') + 0.35, hm.clone().addScaledVector(f, 1.5).addScaledVector(r, 0.4).add(V(0, -0.55, 0)), lerpV(hm, hp, 0.75), 42],
    [Wd(2, 'Hand'), hp.clone().addScaledVector(f, 0.4).addScaledVector(r, 0.55).add(V(0, 0.08, 0)), hp.clone(), 40],
    [S(3) + 0.05, hp.clone().addScaledVector(f, 0.32).addScaledVector(r, 0.45).add(V(0, 0.07, 0)), hp.clone(), 38]]; }

export const SHOTS = () => SH;
export function computeStory() { buildPlan(); return SH; }
/** Effekte: Rückblende (S3) und Rückkehr (S15): Weißblitz, Sepia, Wackeln */
export function fxAt(t) {
  const fx = { flash: 0, sep: 0, shake: 0, zoom: 0 };
  [[S(3), 1], [S(15), 1]].forEach(([a]) => { const d = t - a; if (d > -0.22 && d < 0.5) { fx.flash = Math.max(fx.flash, d < 0 ? (d + 0.22) / 0.22 : Math.max(0, 1 - d / 0.25)); fx.sep = Math.max(fx.sep, d < 0 ? (d + 0.22) / 0.22 : Math.max(0, 1 - d / 0.5)); fx.shake = Math.max(fx.shake, d < 0.2 ? 0.8 : 0); } });
  return fx;
}
export function frameAt(t) {
  const s = SH.find(x => t >= x.t0 && t < x.t1) || SH[SH.length - 1];
  const tr = pooled('tray', coffeeTray); if (tr.parent) tr.parent.remove(tr); const pc = pooled('pcam', pressCam); if (pc.parent) pc.parent.remove(pc);
  reset(); const ctx = s.stage(t, clamp01((t - s.t0) / (s.t1 - s.t0)));
  const k = ease(clamp01((t - s.t0) / (s.t1 - s.t0)));
  const cam = s.cam(ctx, k, t); return { ...cam, mode: s.mode, shot: s, fx: fxAt(t) };
}
