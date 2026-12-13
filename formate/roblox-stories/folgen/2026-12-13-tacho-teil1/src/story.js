// „Der Tacho“ Teil 1 – Staging + Kamera über die Zeit. Alle Zeiten aus plan/timeline.json.
// Hook (S0–S2): pro Einstellung eine ruhige Bewegung, harte Schnitte auf die Wörter → Rückblende (Weißblitz, Sepia, Wackeln)
// → Vergangenheit mit harten Schnitten (~1,2 s) → Rückkehr in die Gegenwart (S20) → Kommentar-Aufruf.
import * as THREE from 'three';
import { S, E, W as Wd, DUR } from './timeline.js';
import { pose } from './avatar.js';
import { isMouthOpen } from './faces.js';
import { V, O, H, OFF, HERO, HERO_RY, SALES, LIFT1, LIFT2, OMA_CAR, odoTex, devTex, diagDev, keyFob, payslip, sprayGun, phone, setSmoke } from './places.js';
import { reset, place, prop, head, fwd, rgt, dirTo, pooled, handPos, idle, event, omaBuys, shop, highway, heroPt, cockpitPt, P_RALF, P_ICH, P_FAM, P_REP } from './scenes.js';
import { ease, clamp01 } from './assets.js';

let WD; export function bindStory(w) { WD = w; }
const lerpV = (a, b, k) => a.clone().lerp(b, k);
const ang = (a, dist, h, c) => c.clone().add(V(Math.sin(a) * dist, h, Math.cos(a) * dist));
const talk = (av, t, lines, seed) => av.userData.setMouthOpen(isMouthOpen(t, lines, seed));
let SH = [];
/** Kamera senkrecht über dem Bildschirm des Geräts (lesbar): Abstand d, Versatz entlang der Bildschirm-Hochachse */
function screenCam(dev, d, dy) { const sc = dev.userData.screen; sc.updateMatrixWorld(true); const p = new THREE.Vector3(); sc.getWorldPosition(p); const n = new THREE.Vector3(); sc.getWorldDirection(n);
  const up = V(0, 1, 0).applyQuaternion(sc.getWorldQuaternion(new THREE.Quaternion())); const tg = p.clone().addScaledVector(up, dy); return { pos: tg.clone().addScaledVector(n, d), target: tg, fov: 40, up }; }
let RALF_LINES = [];
const setOdo = (cp, v) => { const m = cp.userData.odo.material; const tx = odoTex(Math.round(v)); if (m.map !== tx) { m.map = m.emissiveMap = tx; m.needsUpdate = true; } };
const setDev = (dev, mode) => { const m = dev.userData.screen.material; const tx = devTex(mode); if (m.map !== tx) { m.map = m.emissiveMap = tx; m.needsUpdate = true; } };

// ---------- Staging-Bausteine ----------
function ev(t, o = {}) { const c = event(t, o); WD.greenCar.visible = false; setOdo(WD.cockpitShow, 40112); setDev(c.dev, o.dev || 'load'); return c; }
function past() { WD.greenCar.visible = true; }
function work(t, o = {}) { past(); const c = shop(t, o); return c; }
function spray(t, gun) { const p = new THREE.Vector3(); gun.getWorldPosition(p); WD.smoke.forEach((s, i) => { const ph = ((t * 2.2 + i / WD.smoke.length) % 1); s.visible = i < 10; s.material.color.set(0xb84850);
  s.position.copy(p).add(V(0.15 + ph * 0.9, -0.05 + Math.sin(i * 2.3) * 0.1 * ph, 0.25 + ph * 0.5)); const sc = 0.12 + ph * 0.5; s.scale.set(sc, sc, 1); s.material.opacity = (1 - ph) * 0.5; }); }

function povDev(c) { const d = pooled('devPOV', () => diagDev('truth')); if (!d.parent) WD.scene.add(d); const f = fwd(c.me); d.visible = true; d.rotation.order = 'YXZ';
  d.position.copy(c.me.position).addScaledVector(f, 0.95).add(V(0, 1.02, 0)); d.rotation.set(0.55, c.me.rotation.y + Math.PI, 0); WD.povDev = d; c.dev.visible = false; return d; }
function buildPlan() {
  RALF_LINES = [[Wd(5, 'Verkauft'), E(5)], [Wd(15, 'Gekauft'), E(15)], [Wd(16, 'hat', 0), E(16) - 0.05]];
  const P = [];
  // ===== HOOK (Gegenwart) =====
  // 1) Anflug auf Ralf mit dem Schlüssel
  P.push([0, 'show', t => ev(t, { keyUp: 0.35 }), (c, k) => { const h = head(c.ralf, 0.25); const f = fwd(c.ralf), r = rgt(c.ralf);
    return { pos: lerpV(h.clone().addScaledVector(f, 5.2).addScaledVector(r, -2.2).add(V(0, 0.9, 0)), h.clone().addScaledVector(f, 1.5).addScaledVector(r, -0.55).add(V(0, -0.1, 0)), k), target: h.clone().add(V(0, -0.25 + 0.1 * k, 0)), fov: 46 - 4 * k }; }]);
  // 2) junge Familie strahlt
  P.push([Wd(0, 'Familie') - 0.04, 'show', t => ev(t, { keyUp: 0.35 }), (c, k) => ({ pos: lerpV(V(-0.75, 2.35, -1.2), V(-0.9, 2.25, -0.75), k), target: V(-1.6, 1.25, 2.35), fov: 46 })]);
  // 3) Schlüsselübergabe nah
  P.push([Wd(0, 'Schlüssel') - 0.04, 'show', t => ev(t, { keyUp: 0.1, handover: true }), (c, k) => { const m = c.ralf.position.clone().lerp(c.v.position, 0.5).setY(1.0); const sd = V(0.96, 0, -0.29); return { pos: m.clone().addScaledVector(sd, 2.9 - 0.4 * k).add(V(0, 0.55, 0)), target: m.clone().add(V(0, 0.15, 0)), fov: 50 }; }]);
  // 4) das Auto mit Schleife, Gäste klatschen
  P.push([Wd(0, 'Auto') - 0.04, 'show', t => ev(t, { clap: true, handover: true }), (c, k) => ({ pos: lerpV(V(5.6, 3.7, 5.6), V(4.9, 3.3, 4.9), k), target: V(1.3, 0.8, -1.0), fov: 50 })]);
  // 5) „Top Zustand“-Schild
  P.push([S(1) - 0.04, 'show', t => ev(t, { handover: true }), (c, k) => { const sp = WD.heroSign.localToWorld(V(0, 1.4, 0)); const f = V(Math.sin(HERO_RY), 0, Math.cos(HERO_RY));
    return { pos: sp.clone().addScaledVector(f, 1.9 - 0.6 * k).add(V(0.25, 0.05, 0)), target: sp.clone(), fov: 42 }; }]);
  // 6) Tacho zeigt 40.112 km
  P.push([Wd(1, 'vierzigtausend') - 0.05, 'show', t => ev(t, { handover: true }), (c, k) => { const cp = WD.cockpitShow;
    return { pos: cockpitPt(cp, -0.3 + 0.03 * k, 1.33 - 0.04 * k, 0.78 - 0.12 * k), target: cockpitPt(cp, -0.38, 1.08, 0.27), fov: 38 }; }]);
  // 7) Ich (grimmig)
  P.push([S(2) - 0.04, 'show', t => ev(t, { handover: true, meLook: 0.02 }), (c, k) => { const h = head(c.me, 0.25); const f = fwd(c.me), r = rgt(c.me);
    return { pos: h.clone().addScaledVector(f, 1.6 - 0.4 * k).addScaledVector(r, -0.35).add(V(0, -0.05, 0)), target: h.clone().add(V(0, -0.08, 0)), fov: 40 }; }]);
  // 8) Diagnosegerät in der Hand, Kabel zum Auto
  P.push([Wd(2, 'Diagnoseger') - 0.04, 'show', t => ev(t, { handover: true }), (c, k) => { const d = new THREE.Vector3(); c.dev.getWorldPosition(d); const f = fwd(c.me), r = rgt(c.me);
    return { pos: d.clone().addScaledVector(f, 0.75 - 0.15 * k).addScaledVector(r, 0.45).add(V(0, 0.35, 0)), target: d.clone(), fov: 40 }; }]);
  // 9) über seine Schulter: Ralf + Familie im Hintergrund
  P.push([Wd(2, 'das', 1) - 0.04, 'show', t => ev(t, { handover: true, keyUp: 0.1 }), (c, k) => ({ pos: lerpV(V(2.4, 1.98, 1.75), V(2.25, 1.95, 1.85), k), target: c.ralf.position.clone().lerp(c.v.position, 0.5).setY(1.25), fov: 40 })]);

  // ===== RÜCKBLENDE (ein Jahr vorher) =====
  // S3 Werkstatt total, langsamer Orbit
  P.push([S(3) - 0.04, 'shop', t => { const c = work(t, { meP: LIFT1.clone().add(V(0.4, 0, 2.3)), meRy: Math.PI, meFace: 'smile' }); const [l, r] = c.me.userData.arms; r.rotation.set(-2.4, 0, 0); l.rotation.set(-2.2, 0, 0); c.me.userData.head.rotation.x = -0.5; return c; },
    (c, k) => ({ pos: ang(0.55 + 0.25 * k, 9.5, 2.9, O(-1, 0, -1)), target: O(-1.5, 1.6, -1.5), fov: 56 })]);
  // S4a Ich unter der Hebebühne
  P.push([S(4) - 0.04, 'shop', t => { const c = work(t, { meP: LIFT1.clone().add(V(0.4, 0, 0.6)), meRy: Math.PI * 0.9, meFace: 'smile' }); const [l, r] = c.me.userData.arms; r.rotation.set(-2.6, 0, 0.1); l.rotation.set(-0.3, 0, 0.1); c.me.userData.head.rotation.x = -0.45; return c; },
    (c, k) => ({ pos: LIFT1.clone().add(V(3.0 - 0.3 * k, 1.2, 2.2 - 0.3 * k)), target: LIFT1.clone().add(V(0.3, 1.5, 0.6)), fov: 46 })]);
  // S4b Autohaus von außen (ohne Deko)
  P.push([Wd(4, 'Autohaus') - 0.04, 'show', t => { past(); return {}; }, (c, k) => ({ pos: lerpV(V(-6, 1.8, 25), V(-4.5, 2.2, 22.5), k), target: V(0, 4.2, 8), fov: 58 })]);
  // S5a Ralf läuft durch den Showroom
  P.push([S(5) - 0.04, 'show', t => { past(); const k = clamp01((t - S(5)) / 1.6); const p = V(-2 + 2.4 * k, 0, 1.5 - 0.8 * k); const r = place(WD.ralf, p, Math.PI * 0.62, 'smirk'); pose(r, { walk: t * 6, amp: 0.45 }); return { ralf: r }; },
    (c, k) => { const h = head(c.ralf, 0.0); const f = fwd(c.ralf); return { pos: h.clone().addScaledVector(f, 3.3).add(V(0, -0.3, 0)), target: h.clone().add(V(0, -0.45, 0)), fov: 46 }; }]);
  // S5b Ralf nah: „Verkauft wird alles“
  P.push([Wd(5, 'Regel') - 0.04, 'show', t => { past(); const r = place(WD.ralf, V(0.4, 0, 0.7), Math.PI * 0.75, 'grin'); const [l, rr] = r.userData.arms; rr.rotation.set(-1.6 - Math.max(0, Math.sin(t * 5)) * 0.15, 0, -0.2); l.rotation.set(-0.3, 0, 0.3); talk(r, t, RALF_LINES, 3); return { ralf: r }; },
    (c, k) => { const h = head(c.ralf, 0.25); const f = fwd(c.ralf); return { pos: h.clone().addScaledVector(f, 1.9 - 0.4 * k).add(V(0.3, -0.35, 0)), target: h.clone().add(V(0, -0.1, 0)), fov: 42 }; }]);
  // S6 Unfallwagen: grundierte Front
  P.push([S(6) - 0.04, 'shop', t => work(t, { meP: O(-8, 0, 5) }), (c, k) => { const cf = LIFT2.clone().add(V(0, 0, 2.2)); return { pos: cf.clone().add(V(-1.9 + 0.4 * k, 1.1, 1.6)), target: cf.clone().add(V(0, 0.6, -0.3)), fov: 44 }; }]);
  // S7 wird lackiert: Ich mit Lackierpistole
  P.push([S(7) - 0.04, 'shop', t => { const c = work(t, { meP: LIFT2.clone().add(V(-1.35, 0, 2.9)), meRy: Math.PI * 0.72, meFace: 'grim' }); const [, r] = c.me.userData.arms; r.rotation.set(-1.45, 0, -0.2); const gun = prop(r, pooled('gun', sprayGun)); spray(t, gun); return c; },
    (c, k) => ({ pos: LIFT2.clone().add(V(1.35 - 0.2 * k, 1.65, 3.4)), target: LIFT2.clone().add(V(-1.0, 1.15, 2.6)), fov: 48 })]);
  // S8 Tacho 187.453 km
  P.push([S(8) - 0.04, 'shop', t => { past(); setOdo(WD.cockpitShop, 187453); return {}; }, (c, k) => { const cp = WD.cockpitShop; return { pos: cockpitPt(cp, -0.3, 1.33 - 0.03 * k, 0.8 - 0.1 * k), target: cockpitPt(cp, -0.38, 1.08, 0.27), fov: 38 }; }]);
  // S9 wird zurückgedreht: Zahlen rollen runter
  P.push([S(9) - 0.04, 'shop', t => { past(); const k = ease(clamp01((t - S(9)) / (E(9) - S(9)))); setOdo(WD.cockpitShop, 187453 - (187453 - 40112) * k); return {}; },
    (c, k) => { const cp = WD.cockpitShop; return { pos: cockpitPt(cp, -0.34, 1.3, 0.72 - 0.08 * k), target: cockpitPt(cp, -0.38, 1.06, 0.27), fov: 34 }; }]);
  // S10a Gerät in seiner Hand am Auto
  P.push([S(10) - 0.04, 'shop', t => { const c = work(t, { meP: LIFT2.clone().add(V(-1.4, 0, 0.6)), meRy: Math.PI / 2 + 0.3, meFace: 'grim' }); const [l, r] = c.me.userData.arms; l.rotation.set(-1.0, 0, 0.3); r.rotation.set(-1.0, 0, -0.25);
      const d = prop(l, pooled('devShop', () => diagDev('load'))); d.rotation.set(Math.PI / 2 - 0.9, 0, 0.45); d.position.set(0.12, -0.7, 0.12); c.dev = d; c.me.userData.head.rotation.x = 0.35; return c; },
    (c, k) => { const d = new THREE.Vector3(); c.dev.getWorldPosition(d); const h = head(c.me, 0.1); const f = fwd(c.me), r = rgt(c.me); return { pos: d.clone().addScaledVector(f, 0.65 - 0.1 * k).addScaledVector(r, 0.7).add(V(0, 0.5, 0)), target: d.clone().add(V(0, 0.15, 0)), fov: 44 }; }]);
  // S10b sein Gesicht
  P.push([Wd(10, 'musste') - 0.04, 'shop', t => { const c = work(t, { meP: LIFT2.clone().add(V(-1.4, 0, 0.6)), meRy: Math.PI / 2 + 0.3, meFace: 'nervous' }); c.me.userData.head.rotation.x = 0.25; return c; },
    (c, k) => { const h = head(c.me, 0.25); const f = fwd(c.me); return { pos: h.clone().addScaledVector(f, 1.3 - 0.25 * k).add(V(0, -0.1, 0)), target: h.clone().add(V(0, -0.1, 0)), fov: 40 }; }]);
  // S11a Oma am Verkaufstisch, Ralf grinst
  P.push([S(11) - 0.04, 'show', t => { past(); return omaBuys(t); }, (c, k) => ({ pos: lerpV(SALES.clone().add(V(2.2, 2.35, 1.6)), SALES.clone().add(V(1.95, 2.25, 1.4)), k), target: SALES.clone().add(V(-0.5, 1.15, -0.1)), fov: 50 })]);
  // S11b das grüne Auto
  P.push([Wd(11, 'Auto') - 0.04, 'show', t => { past(); return omaBuys(t); }, (c, k) => { const g = WD.greenCar.position; return { pos: g.clone().add(V(3.2 - 0.5 * k, 1.3, 3.6)), target: g.clone().add(V(0, 0.7, 0)), fov: 46 }; }]);
  // S11c Schlüssel an Oma, Ralf grinst breit
  P.push([Wd(11, 'während') - 0.04, 'show', t => { past(); const c = omaBuys(t, { key: true, ralfFace: 'smirk' }); return c; }, (c, k) => { const h = head(c.ralf, 0.1); return { pos: h.clone().add(V(1.3, -0.1, -1.8 + 0.3 * k)), target: h.clone().add(V(0.4, -0.3, 0)), fov: 44 }; }]);
  // S12a Autobahn total: Omas Auto raucht, Verkehr
  P.push([S(12) - 0.04, 'hw', t => highway(t), (c, k) => ({ pos: lerpV(H(4.6, 2.6, -16), H(5.2, 2.3, -13.5), k), target: OMA_CAR.clone().add(V(1.2, 0.9, 1.5)), fov: 52 })]);
  // S12b Oma hinter der Leitplanke mit Handy
  P.push([Wd(12, 'Autobahn') - 0.04, 'hw', t => highway(t), (c, k) => { const h = head(c.oma, 0.2); return { pos: h.clone().add(V(-2.4, -0.15, -1.8 + 0.4 * k)), target: h.clone().add(V(0, -0.2, 0)), fov: 44 }; }]);
  // S13 Motorschaden: offene Haube, Rauch
  P.push([S(13) - 0.04, 'hw', t => highway(t), (c, k) => ({ pos: OMA_CAR.clone().add(V(3.2, 2.3 - 0.15 * k, -4.3 + 0.4 * k)), target: OMA_CAR.clone().add(V(0, 1.0, -1.4)), fov: 46 })]);
  // S14a Kennzeichen / Heck
  P.push([S(14) - 0.04, 'hw', t => highway(t), (c, k) => ({ pos: OMA_CAR.clone().add(V(-0.6, 0.85, 4.0 - 0.5 * k)), target: OMA_CAR.clone().add(V(0, 0.65, 2.1)), fov: 40 })]);
  // S14b Ich in der Werkstatt, erschrocken, Handy am Ohr
  P.push([Wd(14, 'meinen') - 0.04, 'shop', t => { const c = work(t, { meP: O(-2.5, 0, 3.5), meRy: Math.PI * 0.95, meFace: 'shocked' }); const [, r] = c.me.userData.arms; r.rotation.set(-2.7, 0, -0.55); prop(r, pooled('phMe', phone)).rotation.set(Math.PI / 2 - 0.4, 0.4, 0); return c; },
    (c, k) => { const h = head(c.me, 0.2); const f = fwd(c.me); return { pos: h.clone().addScaledVector(f, 1.5 - 0.3 * k).add(V(0.35, -0.1, 0)), target: h.clone().add(V(0, -0.1, 0)), fov: 40 }; }]);
  // S15a Ralf lacht am Verkaufstisch (über meine Schulter)
  P.push([S(15) - 0.04, 'show', t => { past(); const r = place(WD.ralf, SALES.clone().add(V(-0.75, 0, 0)), Math.PI / 2, 'grin'); r.userData.torso.rotation.x = -0.12 - Math.abs(Math.sin(t * 9)) * 0.05; r.userData.setMouthOpen(true);
      const me = place(WD.ich, SALES.clone().add(V(1.05, 0, 0.35)), -Math.PI / 2, 'angry'); return { ralf: r, me }; },
    (c, k) => ({ pos: lerpV(SALES.clone().add(V(2.3, 2.0, 1.5)), SALES.clone().add(V(2.05, 1.95, 1.3)), k), target: SALES.clone().add(V(-0.6, 1.25, -0.05)), fov: 46 })]);
  // S15b Ralf nah: „Gekauft wie gesehen“ (Schulterzucken)
  P.push([Wd(15, 'Gekauft') - 0.04, 'show', t => { past(); const r = place(WD.ralf, SALES.clone().add(V(-0.75, 0, 0)), Math.PI / 2, 'smirk'); const [l, rr] = r.userData.arms; l.rotation.set(-0.5, 0, 0.7); rr.rotation.set(-0.5, 0, -0.7); talk(r, t, RALF_LINES, 4);
      place(WD.ich, SALES.clone().add(V(1.05, 0, 0.35)), -Math.PI / 2, 'angry'); return { ralf: r }; },
    (c, k) => { const h = head(c.ralf, 0.2); return { pos: h.clone().add(V(1.7 - 0.35 * k, -0.2, 0.55)), target: h.clone().add(V(0, -0.15, 0)), fov: 42 }; }]);
  // S16a Ich weigere mich: Gerät auf die Werkbank, Arme verschränkt
  const BENCH = O(-1.2, 0, -5.4);
  const refuse = (t, face) => { const c = work(t, { meP: BENCH.clone().add(V(0.4, 0, 0.9)), meRy: Math.PI * 0.08, meFace: face }); const [l, r] = c.me.userData.arms; l.rotation.set(-1.45, 0, -0.75); r.rotation.set(-1.45, 0, 0.75); return c; };
  P.push([S(16) - 0.04, 'shop', t => { const c = refuse(t, 'angry'); const d = pooled('devBench', () => diagDev('load')); if (!d.parent) WD.scene.add(d); d.position.copy(BENCH).add(V(-0.3, 0.98, 0.3)); d.rotation.y = 0.3; d.visible = true; WD.benchDev = d; return c; },
    (c, k) => { const h = head(c.me, 0.2); const f = fwd(c.me); return { pos: h.clone().addScaledVector(f, 2.2 - 0.3 * k).add(V(-0.7, -0.3, 0)), target: h.clone().add(V(0, -0.45, 0)), fov: 46 }; }]);
  // S16b Ralf stürmt rein
  P.push([Wd(16, 'weiter') - 0.04, 'shop', t => { const c = refuse(t, 'angry'); const k = clamp01((t - Wd(16, 'weiter')) / 1.0); const p = O(3.5 - 2.2 * k, 0, 3.4 - 1.6 * k); const r = place(WD.ralf, p, dirTo(p, c.me.position), 'angry'); pose(r, { walk: t * 7, amp: 0.55 }); c.ralf = r; return c; },
    (c, k) => { const h = head(c.ralf, 0); return { pos: h.clone().add(V(-1.0, -0.4, 3.0)), target: h.clone().add(V(0, -0.35, 0)), fov: 48 }; }]);
  // S16c Ralf zeigt auf mich, brüllt – Kollegen im Hintergrund
  const yell = (t) => { const c = refuse(t, 'angry'); const p = BENCH.clone().add(V(1.6, 0, 2.6)); const r = place(WD.ralf, p, dirTo(p, c.me.position), 'angry'); const [, rr] = r.userData.arms; rr.rotation.set(-1.55, 0, -0.05); talk(r, t, RALF_LINES, 5); c.ralf = r;
    c.cols.forEach((m, i) => { m.position.copy(O(-5.5 + i * 2.2, 0, 1.6 + (i % 2) * 0.8)); m.rotation.y = dirTo(m.position, c.me.position); }); return c; };
  P.push([Wd(16, 'hat', 0) - 0.04, 'shop', t => yell(t), (c, k) => { const m = c.me.position.clone().lerp(c.ralf.position, 0.5); return { pos: m.clone().add(V(0.6 - 0.4 * k, 2.5, 4.4)), target: m.clone().add(V(-0.6, 1.2, 0)), fov: 52 }; }]);
  // S16d Kollegen schauen betreten
  P.push([Wd(16, 'Werkstatt') - 0.04, 'shop', t => yell(t), (c, k) => { const a = head(c.cols[0], 0).lerp(head(c.cols[2], 0), 0.5); return { pos: a.clone().add(V(1.6 - 0.4 * k, 0.05, -2.4)), target: a.clone().add(V(0, -0.3, 0)), fov: 50 }; }]);
  // S16e Gehaltszettel „−30 %“
  P.push([Wd(16, 'Gehalt') - 0.04, 'shop', t => { const c = yell(t); const [, rr] = c.ralf.userData.arms; rr.rotation.set(-1.35, 0, -0.05); const ps = prop(rr, pooled('slip', payslip)); ps.rotation.set(0.25, 0, 0); c.slip = ps; return c; },
    (c, k) => { const p = new THREE.Vector3(); c.slip.getWorldPosition(p); p.add(V(0, 0.0, 0)); const f = fwd(c.ralf), r = rgt(c.ralf); return { pos: p.clone().addScaledVector(f, 0.75 - 0.15 * k).addScaledVector(r, -0.35).add(V(0, 0.45, 0)), target: p.clone().addScaledVector(f, 0.12), fov: 40 }; }]);

  // ===== Die Neueröffnung (noch Rückblende) =====
  P.push([S(17) - 0.04, 'show', t => ev(t, { clap: true }), (c, k) => ({ pos: lerpV(V(4.5, 1.9, 24), V(3.2, 2.4, 21), k), target: V(0, 3.0, 6), fov: 56 })]);
  P.push([Wd(17, 'Neueröffnung') - 0.04, 'show', t => ev(t, { clap: true }), (c, k) => ({ pos: ang(-0.75 - 0.25 * k, 9.5, 3.2, HERO), target: HERO.clone().setY(1.4), fov: 54 })]);
  P.push([S(18) - 0.04, 'show', t => ev(t, { flash: (t * 3) % 1 < 0.25 }), (c, k) => { const h = head(c.fo, 0.1); const f = fwd(c.fo), r = rgt(c.fo); return { pos: h.clone().addScaledVector(f, 1.1 - 0.1 * k).addScaledVector(r, -1.3).add(V(0, 0.05, 0)), target: h.clone().addScaledVector(f, 0.3).add(V(0, -0.25, 0)), fov: 44 }; }]);
  P.push([Wd(18, 'Luftballons') - 0.04, 'show', t => ev(t, {}), (c, k) => ({ pos: V(-2.8, 1.6 + 0.6 * k, 4.4), target: V(-4.2, 2.9 + 0.4 * k, 2.2), fov: 46 })]);
  P.push([Wd(18, 'roter') - 0.04, 'show', t => ev(t, {}), (c, k) => ({ pos: V(0.15, 0.35 + 0.1 * k, 8.4 - 0.9 * k), target: V(0.4, 0.75, 0), fov: 50 })]);
  P.push([S(19) - 0.04, 'show', t => ev(t, { meFace: 'grim' }), (c, k) => { const m = c.me.position.clone(); const f = fwd(c.me); return { pos: m.clone().addScaledVector(f, 3.4 - 0.4 * k).add(V(0.6, 1.3, 0)), target: m.clone().add(V(-0.3, 1.0, 0)), fov: 48 }; }]);
  P.push([Wd(19, 'neben') - 0.04, 'show', t => { const c = ev(t, { meFace: 'grim' }); c.ralf.position.copy(P_ICH).add(V(-0.95, 0, -0.55)); c.ralf.rotation.y = dirTo(c.ralf.position, c.me.position); const [, rr] = c.ralf.userData.arms; rr.rotation.set(-1.4, 0, -0.1); c.ralf.userData.setFace('smirk'); return c; },
    (c, k) => { const m = c.me.position.clone().lerp(c.ralf.position, 0.5); return { pos: lerpV(m.clone().add(V(-1.3, 1.85, 2.2)), m.clone().add(V(-1.1, 1.8, 1.9)), k), target: m.clone().setY(1.4), fov: 46 }; }]);
  P.push([Wd(19, 'und', 1) - 0.04, 'show', t => ev(t, { meFace: 'smile', meLook: -0.02 }), (c, k) => { const h = head(c.me, 0.25); const f = fwd(c.me); return { pos: h.clone().addScaledVector(f, 1.35 - 0.25 * k).add(V(0, -0.08, 0)), target: h.clone().add(V(0, -0.08, 0)), fov: 40 }; }]);

  // ===== Zurück in der Gegenwart =====
  P.push([S(20) - 0.04, 'show', t => ev(t, { handover: true, keyUp: 0.1 }), (c, k) => { const m = c.ralf.position.clone().lerp(c.v.position, 0.5); const sd = V(0.96, 0, -0.29); return { pos: m.clone().addScaledVector(sd, 2.7 - 0.3 * k).add(V(0, 1.6, 0)), target: m.clone().setY(1.35), fov: 46 }; }]);
  P.push([Wd(20, 'Auf') - 0.04, 'show', t => ev(t, { handover: true, dev: t > Wd(20, 'Gerät') ? 'truth' : 'load' }), (c, k) => { const d = new THREE.Vector3(); c.dev.getWorldPosition(d); const f = fwd(c.me), r = rgt(c.me); return { pos: d.clone().addScaledVector(f, 0.55 - 0.1 * k).addScaledVector(r, 0.25).add(V(0, 0.42, 0)), target: d.clone(), fov: 40 }; }]);
  P.push([Wd(20, 'echte') - 0.04, 'show', t => ev(t, { handover: true, dev: 'truth' }), (c, k) => { const d = povDev(c); const f = fwd(c.me); return { pos: d.position.clone().addScaledVector(f, -(0.42 - 0.06 * k)).add(V(0, 0.42 - 0.06 * k, 0)), target: d.position.clone(), fov: 38 }; }]);
  P.push([S(21) - 0.04, 'show', t => ev(t, { handover: true, dev: 'truth' }), (c, k) => { const d = povDev(c); const f = fwd(c.me); return { pos: d.position.clone().addScaledVector(f, -(0.38 - 0.04 * k)).add(V(0, 0.38 - 0.04 * k, 0)), target: d.position.clone().addScaledVector(fwd(c.me), -0.04), fov: 38 }; }]);
  P.push([Wd(21, 'Zweihundert') + 0.85, 'show', t => ev(t, { handover: true, dev: 'truth', meLook: 0.05 }), (c, k) => { const h = head(c.me, 0.25); const f = fwd(c.me), r = rgt(c.me); return { pos: h.clone().addScaledVector(f, 1.25 - 0.25 * k).addScaledVector(r, 0.3).add(V(0, -0.15, 0)), target: h.clone().add(V(0, -0.1, 0)), fov: 40 }; }]);
  P.push([S(22) - 0.04, 'show', t => { const c = ev(t, { handover: true, dev: 'truth' }); const [pl, pr] = c.rep.userData.arms; pr.rotation.set(-1.1 + Math.sin(t * 11) * 0.06, 0, -0.1); c.rep.userData.head.rotation.x = 0.35; return c; },
    (c, k) => { const h = head(c.rep, 0); const f = fwd(c.rep), r = rgt(c.rep); return { pos: h.clone().addScaledVector(f, 1.45 - 0.2 * k).addScaledVector(r, -1.45).add(V(0, 0.2, 0)), target: h.clone().add(V(0, -0.3, 0)), fov: 42 }; }]);
  P.push([Wd(22, 'stand') - 0.04, 'show', t => { const c = ev(t, { handover: true, dev: 'truth', repLook: 0.0 }); const kk = clamp01((t - Wd(22, 'direkt')) / 0.35); c.me.userData.head.rotation.y = -0.55 * kk; c.rep.userData.head.rotation.x = 0.3; return c; },
    (c, k) => ({ pos: lerpV(V(-0.75, 2.25, 1.45), V(-0.45, 2.2, 1.55), k), target: head(c.me, -0.15).lerp(head(c.rep, -0.15), 0.5), fov: 46 })]);
  P.push([S(23) - 0.04, 'show', t => ev(t, { handover: true, dev: 'truth', vFace: 'grin' }), (c, k) => ({ pos: lerpV(V(2.4, 1.98, 1.75), V(2.25, 1.95, 1.85), k), target: c.ralf.position.clone().lerp(c.v.position, 0.5).setY(1.25), fov: 40 })]);
  P.push([Wd(23, 'ob') - 0.04, 'show', t => ev(t, { handover: true, dev: 'truth', meFace: 'grim' }), (c, k) => ({ pos: lerpV(V(-0.05, 1.6, 1.25), V(0.2, 1.62, 1.4), k), target: head(c.me, -0.2), fov: 46 })]);
  P.push([S(24) - 0.04, 'show', t => ev(t, { handover: true, ralfFace: 'smirk', dev: 'truth' }), (c, k) => { const h = head(c.ralf, 0.25); const f = fwd(c.ralf), r = rgt(c.ralf); return { pos: h.clone().addScaledVector(f, 1.6 - 0.35 * k).addScaledVector(r, 0.35).add(V(0, -0.1, 0)), target: h.clone().add(V(0, -0.1, 0)), fov: 40 }; }]);
  P.sort((a, b) => a[0] - b[0]);
  SH = P.map((s, i) => ({ t0: Math.max(0, s[0]), t1: i + 1 < P.length ? P[i + 1][0] : DUR(), mode: s[1], stage: s[2], cam: s[3], idx: i }));
}

export const SHOTS = () => SH;
export function computeStory() { buildPlan(); return SH; }
/** Effekte: Rückblende (S3) und Rückkehr (S20): Weißblitz, Sepia, Wackeln */
export function fxAt(t) {
  const fx = { flash: 0, sep: 0, shake: 0 };
  [S(3), S(20)].forEach(a => { const d = t - a; if (d > -0.22 && d < 0.5) { fx.flash = Math.max(fx.flash, d < 0 ? (d + 0.22) / 0.22 : Math.max(0, 1 - d / 0.25)); fx.sep = Math.max(fx.sep, d < 0 ? (d + 0.22) / 0.22 : Math.max(0, 1 - d / 0.5)); fx.shake = Math.max(fx.shake, d < 0.2 ? 0.8 : 0); } });
  const z = Wd(21, 'Zweihundert'); const d = t - z; if (d > 0 && d < 0.25) fx.shake = Math.max(fx.shake, 0.5);
  return fx;
}
export function frameAt(t) {
  const s = SH.find(x => t >= x.t0 && t < x.t1) || SH[SH.length - 1];
  if (WD.benchDev) WD.benchDev.visible = false; if (WD.povDev) WD.povDev.visible = false;
  reset(); const ctx = s.stage(t, clamp01((t - s.t0) / (s.t1 - s.t0))) || {};
  const k = ease(clamp01((t - s.t0) / (s.t1 - s.t0)));
  const cam = s.cam(ctx, k, t); return { ...cam, mode: s.mode, shot: s, fx: fxAt(t) };
}
