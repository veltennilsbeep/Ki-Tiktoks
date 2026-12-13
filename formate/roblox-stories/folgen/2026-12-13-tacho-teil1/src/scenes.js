// „Der Tacho“: Staging-Helfer + Prüf-Standbilder
import * as THREE from 'three';
import { pose } from './avatar.js';
import { V, O, H, OFF, HWO, HERO, HERO_RY, SALES, LIFT1, LIFT2, OMA_CAR, handProp, diagDev, keyFob, champagne, notepad, phone, pressCam, cable, setTraffic, setSmoke, setBlink } from './places.js';

export const dirTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
let W; export function bindScenes(w) { W = w; }
const props = []; const POOL = {}; export const pooled = (k, f) => POOL[k] || (POOL[k] = f());
export function reset() {
  W.all.forEach(a => { a.visible = false; a.position.set(0, 0, 0); a.rotation.set(0, 0, 0); a.userData.torso.rotation.set(0, 0, 0); a.userData.head.rotation.set(0, 0, 0); pose(a, {}); a.userData.arms.forEach(r => r.rotation.set(0, 0, 0)); a.userData.setMouthOpen(false); });
  props.forEach(p => p.parent && p.parent.remove(p)); props.length = 0;
  W.deco.visible = false; W.heroCar.visible = true;
  W.traffic.forEach(c => c.visible = false); W.smoke.forEach(s => s.visible = false);
}
export function place(av, p, ry, face) { av.visible = true; av.position.copy(p); av.rotation.y = ry; if (face) av.userData.setFace(face); pose(av, {}); return av; }
export function prop(arm, obj) { props.push(handProp(arm, obj)); return obj; }
export function addTemp(obj, scene) { scene.add(obj); props.push(obj); return obj; }
export const head = (av, dy = 0.3) => { av.updateMatrixWorld(true); const v = new THREE.Vector3(); av.userData.head.getWorldPosition(v); return v.add(V(0, dy, 0)); };
/** Kamera im Cockpit: lokale Punkte (Fahrersicht) in Weltkoordinaten */
export const cockpitPt = (cp, x, y, z) => { cp.updateMatrixWorld(true); return cp.localToWorld(V(x, y, z)); };
export const fwd = av => V(Math.sin(av.rotation.y), 0, Math.cos(av.rotation.y));
export const rgt = av => V(-Math.cos(av.rotation.y), 0, Math.sin(av.rotation.y));
export const handPos = (av, i = 1, d = 0.74) => { av.updateMatrixWorld(true); return av.userData.arms[i].localToWorld(V(0, -d, 0.02)); };
export const idle = (av, t, s = 1) => { av.userData.torso.rotation.z = Math.sin(t * 1.3 + av.id) * 0.015 * s; av.userData.head.rotation.y += Math.sin(t * 0.9 + av.id * 2) * 0.03 * s; };
const clap = (av, ph) => { const [l, r] = av.userData.arms; const k = 0.3 + 0.12 * Math.sin(ph); l.rotation.set(-1.1, 0, k); r.rotation.set(-1.1, 0, -k); };

// Lokales Koordinatensystem des Neuwagens
const heroF = V(Math.sin(HERO_RY), 0, Math.cos(HERO_RY)), heroR = V(Math.cos(HERO_RY), 0, -Math.sin(HERO_RY));
export const heroPt = (x, z) => HERO.clone().addScaledVector(heroR, x).addScaledVector(heroF, z);
// Gegenwart: Neueröffnung im Showroom
export const P_RALF = heroPt(-2.3, 2.9), P_FAM = heroPt(-1.3, 4.4), P_ICH = heroPt(1.35, 2.85), P_REP = heroPt(2.25, 3.4);
export function event(t, o = {}) {
  W.deco.visible = true;
  const ralf = place(W.ralf, P_RALF, dirTo(P_RALF, P_FAM) + 0.25, o.ralfFace || 'grin');
  const fam = P_FAM; const v = place(W.vater, fam.clone().add(V(-0.45, 0, 0.3)), dirTo(fam, P_RALF) - 0.1, o.vFace || 'grin'); const mu = place(W.mutter, fam.clone().add(V(0.75, 0, 0.55)), dirTo(fam, P_RALF) - 0.3, 'smile');
  const ki = place(W.kind, fam.clone().add(V(0.2, 0, 1.05)), dirTo(fam, HERO) , 'grin');
  const [rl, rr] = ralf.userData.arms; rr.rotation.set(-1.25 - (o.keyUp || 0), 0, -0.12); prop(rr, pooled('fob', keyFob)); rl.rotation.set(-0.2, 0, 0.1);
  if (o.handover) { const rf = V(Math.sin(ralf.rotation.y), 0, Math.cos(ralf.rotation.y)); v.position.copy(P_RALF).addScaledVector(rf, 1.15).add(V(0.1, 0, 0)); v.rotation.y = dirTo(v.position, P_RALF); const [vl, vr] = v.userData.arms; vr.rotation.set(-1.15, 0, 0.1); }
  const me = place(W.ich, P_ICH, dirTo(P_ICH, P_RALF) + 0.35, o.meFace || 'grim'); const [ml, mr] = me.userData.arms; ml.rotation.set(-1.0, 0, 0.32); mr.rotation.set(-1.0, 0, -0.25);
  const dev = prop(ml, pooled('devMe' + (o.dev || 'load'), () => diagDev(o.dev || 'load'))); dev.visible = true; dev.rotation.set(Math.PI / 2 - 0.9, 0, 0.45); dev.position.set(0.12, -0.7, 0.12);
  me.userData.torso.rotation.x = 0.06; me.userData.head.rotation.x = o.meLook ?? 0.1; idle(me, t, 0.5);
  const rep = place(W.rep, P_REP, dirTo(P_REP, P_RALF) - 0.15, 'smile'); const [pl, pr] = rep.userData.arms; pl.rotation.set(-1.0, 0, 0.2); pr.rotation.set(-1.1, 0, -0.1); prop(pl, pooled('pad', notepad)); idle(rep, t, 0.5);
  if (o.repLook) rep.userData.head.rotation.y = o.repLook;
  const fo = place(W.foto, heroPt(-3.6, 5.6), dirTo(heroPt(-3.6, 5.6), P_RALF), 'smile'); const [fl, fr] = fo.userData.arms; fl.rotation.set(-1.45, 0, 0.35); fr.rotation.set(-1.45, 0, -0.3); const cam = prop(fr, pooled('pc', pressCam)); cam.position.set(-0.1, -0.68, 0.18);
  cam.userData.flash.material.emissiveIntensity = o.flash ? 8 : 0;
  // Kabel vom Gerät zum Auto
  if (!POOL.cab) { me.updateMatrixWorld(true); const a = new THREE.Vector3(); dev.getWorldPosition(a); POOL.cab = cable(a.clone().add(V(0, -0.02, 0)), heroPt(0.6, 2.2).setY(0.55), 0.35); W.deco.add(POOL.cab); }
  // Gäste im Halbkreis, Sektglas, teils klatschen
  const centre = heroPt(-0.6, 2.8); W.guests.forEach((g, i) => { if (i >= 16) return; const a = -1.2 + (i / 15) * 2.6 + (i % 2) * 0.08; const r = 5.4 + (i % 3) * 0.9; const p = centre.clone().add(V(Math.sin(a + 0.25) * r, 0, Math.cos(a + 0.25) * r));
    if (p.z > 8.4) p.z = 8.4 - (i % 3) * 0.6; if (p.z > 2.2 && Math.abs(p.x) < 1.8) p.x = Math.sign(p.x || 1) * (1.9 + (i % 2) * 0.4); place(g, p, dirTo(p, centre) + (i % 4 - 1.5) * 0.12); if (o.clap && i % 3 !== 1) clap(g, t * 14 + i * 1.7); else if (i % 2) { const [, gr] = g.userData.arms; gr.rotation.set(-1.0, 0, -0.1); prop(gr, pooled('ch' + i, champagne)); }
    g.userData.head.rotation.x = Math.sin(t * 0.7 + i) * 0.04; });
  return { ralf, me, v, mu, ki, rep, fo, dev };
}
// Vergangenheit: Showroom ohne Deko (Oma kauft), Werkstatt, Autobahn
export function omaBuys(t, o = {}) {
  const ralf = place(W.ralf, SALES.clone().add(V(-0.75, 0, 0)), Math.PI / 2, o.ralfFace || 'grin'); ralf.position.y = -0.0; const [rl, rr] = ralf.userData.arms; rr.rotation.set(-1.2, 0, 0.0);
  if (o.key) prop(rr, pooled('fob2', keyFob));
  const oma = place(W.oma, SALES.clone().add(V(0.95, 0, 0.2)), -Math.PI / 2, o.omaFace || 'smile'); const [ol, or] = oma.userData.arms; or.rotation.set(-1.15, 0, 0.0);
  return { ralf, oma };
}
export function shop(t, o = {}) {
  const me = place(W.ich, o.meP || LIFT2.clone().add(V(-1.0, 0, 2.6)), o.meRy ?? Math.PI * 0.85, o.meFace || 'grim');
  const cols = W.cols.map((c, i) => place(c, (o.colP || [O(-5.5, 0, 2.5), O(-3.2, 0, 3.4), O(0.2, 0, 4.2)])[i], 0, ['smile', 'nervous', 'scared'][i]));
  return { me, cols };
}
export function highway(t, o = {}) {
  W.traffic.forEach(c => c.visible = true); setTraffic(t); setSmoke(t, o.smoke !== false); setBlink(t, true);
  const oma = place(W.oma, H(12.9, 0.0, 1.6), -Math.PI / 2 + 0.35, o.omaFace || 'nervous'); oma.position.y = 0.42; const [ol, or] = oma.userData.arms; or.rotation.set(-1.9, 0, -0.35); prop(or, pooled('ph', phone)).rotation.set(Math.PI / 2 - 1.2, 0, 0);
  oma.userData.head.rotation.y = 0.3; return { oma };
}

export const SCENES = {
  cast() { const p = V(-3, 0, 1); [W.ich, W.ralf, W.oma, W.vater, W.mutter, W.kind, W.rep, W.foto].forEach((a, i) => place(a, p.clone().add(V((i - 3.5) * 1.3, 0, 0)), 0));
    return { mode: 'show', pos: p.clone().add(V(0, 1.4, 7.0)), target: p.clone().add(V(0, 1.0, 0)), fov: 52 }; },
  show_wide() { event(0, { clap: true }); return { mode: 'show', pos: V(-9.5, 2.6, 7.5), target: V(2, 1.2, -2), fov: 56 }; },
  show_back() { event(0, { clap: false }); return { mode: 'show', pos: V(-4, 2.0, -6.5), target: V(2, 1.3, 6), fov: 56 }; },
  show_hero() { const e = event(0, {}); return { mode: 'show', pos: heroPt(-4.5, 7.5).setY(2.0), target: HERO.clone().setY(1.0), fov: 50 }; },
  show_ralf() { const e = event(0, {}); const h = head(e.ralf); return { mode: 'show', pos: h.clone().add(V(1.6, -0.3, 2.4)), target: h.clone().add(V(0, -0.2, 0)), fov: 44 }; },
  show_out() { event(0, {}); return { mode: 'show', pos: V(4, 2.2, 24), target: V(0, 3, 0), fov: 58 }; },
  hero_dbg() { W.deco.visible = true; return { mode: 'show', pos: heroPt(3.5, 6.5).setY(1.8), target: HERO.clone().setY(0.8), fov: 50 }; },
  shop_wide() { shop(0); return { mode: 'shop', pos: O(7, 2.6, 6), target: O(-2, 1.4, -3), fov: 58 }; },
  shop_back() { shop(0); return { mode: 'shop', pos: O(-2, 2.0, -5.5), target: O(0, 1.4, 8), fov: 58 }; },
  cockpit() { const cp = W.cockpitShop; return { mode: 'shop', pos: cockpitPt(cp, -0.32, 1.33, 0.76), target: cockpitPt(cp, -0.38, 1.1, 0.27), fov: 38 }; },
  hw_wide() { highway(3); return { mode: 'hw', pos: H(5, 2.4, -14), target: H(10, 1.0, 2), fov: 52 }; },
  hw_back() { highway(3); return { mode: 'hw', pos: H(11, 1.6, 9), target: H(9, 1.0, -6), fov: 52 }; },
};
export function stage(name) { reset(); return SCENES[name](); }
