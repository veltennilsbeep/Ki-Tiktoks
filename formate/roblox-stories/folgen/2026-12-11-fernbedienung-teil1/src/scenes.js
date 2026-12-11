// Standbilder der Schlüsselszenen (Teil 1). Jede Szene: Figuren stellen, Licht-Modus, Kamera.
import * as THREE from 'three';
import { pose } from './avatar.js';
import { V, O, OFF, LECTERN, TECH, MY_DESK, STAGE_Y, handProp, remote, usbStick, coffeeTray, planTex } from './places.js';

export const dirTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
let W;
const props = []; const POOL = {}; export const pooled = (k, f) => POOL[k] || (POOL[k] = f());
export function reset() {
  W.all.forEach(a => { a.visible = false; a.position.set(0, 0, 0); a.rotation.set(0, 0, 0); a.userData.torso.rotation.set(0, 0, 0); a.userData.head.rotation.set(0, 0, 0); pose(a, {}); a.userData.arms.forEach(r => r.rotation.set(0, 0, 0)); a.userData.setMouthOpen(false); });
  props.forEach(p => p.parent && p.parent.remove(p)); props.length = 0;
}
export function place(av, p, ry, face) { av.visible = true; av.position.copy(p); av.rotation.y = ry; if (face) av.userData.setFace(face); pose(av, {}); return av; }
export function sit(av, p, ry, face) { place(av, p, ry, face); av.position.y = p.y - 0.035; av.userData.legs.forEach(l => l.rotation.x = -1.57); return av; }
export function clap(av, ph) { const [l, r] = av.userData.arms; const k = 0.3 + 0.12 * Math.sin(ph); l.rotation.set(-1.1, 0, k); r.rotation.set(-1.1, 0, -k); }
export function prop(arm, obj) { props.push(handProp(arm, obj)); return obj; }
export const head = (av, dy = 0.22) => { av.updateMatrixWorld(true); const v = new THREE.Vector3(); av.userData.head.getWorldPosition(v); return v.add(V(0, dy, 0)); };
/** Kamera relativ zu einem Punkt: Winkel um y (0 = von +z), Abstand, Höhe */
export const fwd = av => V(Math.sin(av.rotation.y), 0, Math.cos(av.rotation.y));
export const rgt = av => V(-Math.cos(av.rotation.y), 0, Math.sin(av.rotation.y)); // rechte Seite der Figur (aus ihrer Sicht)
const camAround = (c, ang, dist, h, fov = 44, tdy = 0) => ({ pos: c.clone().add(V(Math.sin(ang) * dist, h, Math.cos(ang) * dist)), target: c.clone().add(V(0, tdy, 0)), fov });

// Gäste im Saal: sitzen hinter ihren Tischen, Blick zur Bühne, klatschen
export function guests(clapping = true) {
  let gi = 0; const stage = V(0, 0, -11);
  W.seats.filter(st => st.back > -0.6).forEach((st, i) => { if (gi >= W.guests.length - 2) return;
    const g = sit(W.guests[gi++], st.p, st.ry); const look = dirTo(st.p, stage) - st.ry; g.userData.head.rotation.y = Math.atan2(Math.sin(look), Math.cos(look)) * 0.8; g.userData.torso.rotation.y = 0;
    if (clapping) clap(g, i * 1.7); });
  [[-1.8, 10.2], [1.8, 10.3]].forEach(([x, z], i) => { const g = place(W.guests[gi++], V(x, 0, z), dirTo(V(x, 0, z), stage)); if (clapping) clap(g, i * 2.1); });
}
export function hallBoss(face = 'grin') {
  const c = place(W.chef, LECTERN.clone().add(V(0, 0, -0.55)), 0, face);
  const [l, r] = c.userData.arms; r.rotation.set(-0.5, 0, 0.05); l.rotation.set(-1.75, 0, -0.55); c.userData.head.rotation.y = 0.15; return c;
}
export function hallMe(face = 'grim') {
  const p = TECH.clone().add(V(0.05, 0, 0.62)); const me = place(W.ich, p, dirTo(p, LECTERN) - 0.2, face);
  const [, r] = me.userData.arms; r.rotation.set(-0.75, 0, -0.08); prop(r, pooled('remoteMe', remote));
  return me;
}

export const SCENES = {
  // Prüfbilder Figuren
  cast() { const p = V(-3, 0, 2); place(W.ich, p.clone().add(V(-0.8, 0, 0)), 0.25, 'grim'); place(W.chef, p.clone().add(V(0.8, 0, 0)), -0.25, 'smirk');
    return { mode: 'hall', pos: p.clone().add(V(0, 1.2, 4.2)), target: p.clone().add(V(0, 1.0, 0)), fov: 42 }; },
  head_ich() { const p = V(-3, 0, 2); place(W.ich, p, 0.45, 'grim'); return { mode: 'hall', pos: p.clone().add(V(0, 1.85, 1.35)), target: p.clone().add(V(0, 1.68, 0)), fov: 34 }; },
  head_ich_b() { const p = V(-3, 0, 2); place(W.ich, p, Math.PI - 0.7, 'grim'); return { mode: 'hall', pos: p.clone().add(V(0, 2.05, 1.35)), target: p.clone().add(V(0, 1.68, 0)), fov: 34 }; },
  head_chef() { const p = V(-3, 0, 2); place(W.chef, p, -0.45, 'smirk'); return { mode: 'hall', pos: p.clone().add(V(0, 1.85, 1.35)), target: p.clone().add(V(0, 1.68, 0)), fov: 34 }; },
  head_chef_b() { const p = V(-3, 0, 2); place(W.chef, p, Math.PI + 0.7, 'smirk'); return { mode: 'hall', pos: p.clone().add(V(0, 2.05, 1.35)), target: p.clone().add(V(0, 1.68, 0)), fov: 34 }; },
  // Prüfbilder Licht
  hall_sun() { guests(true); hallBoss(); return { mode: 'hall', pos: V(-6, 2.4, 9.5), target: V(4, 1.6, -2), fov: 55 }; },
  hall_floor() { guests(true); return { mode: 'hall', pos: V(-2, 5.5, 6), target: V(6, 0, -2), fov: 60 }; },
  office_sun() { return { mode: 'day', pos: O(-6.5, 1.7, 4.5), target: O(0, 1.0, -4.5), fov: 55 }; },
  // 1 Hook: über Jonas' Schulter auf Bühne, Chef am Pult, Leinwand mit falschem Namen
  hook_wide() { hallBoss('grin'); const me = hallMe('grim'); guests(true);
    const d = LECTERN.clone().sub(me.position).setY(0).normalize(); const right = V(-d.z, 0, d.x);
    return { mode: 'hall', pos: me.position.clone().addScaledVector(d, -2.3).addScaledVector(right, 0.75).add(V(0, 2.05, 0)), target: LECTERN.clone().add(V(-0.9, 1.6, 0)), fov: 50 }; },
  // 2 Hook: Chef nah am Pult, Leinwand im Rücken
  hook_boss() { const c = hallBoss('grin'); c.userData.setMouthOpen(true); hallMe(); guests(true);
    const h = head(c, 0.05); return { mode: 'hall', pos: h.clone().add(V(0.9, -0.45, 2.6)), target: h.clone().add(V(-0.35, 0.35, 0)), fov: 44 }; },
  // 2b Hook: Gegenschuss über die Schulter des Chefs in den klatschenden Saal
  applause() { const c = hallBoss('grin'); hallMe(); guests(true);
    return { mode: 'hall', pos: LECTERN.clone().add(V(0.6, 1.95, -1.25)), target: V(-1.8, 0.7, 2.5), fov: 52 }; },
  // 3 Hook: Jonas nah, Fernbedienung in der Hand
  hook_me() { hallBoss(); const me = hallMe('grim'); guests(true);
    const h = head(me, 0.22); return { mode: 'hall', pos: h.clone().addScaledVector(fwd(me), 2.4).addScaledVector(rgt(me), -0.5).add(V(0, -0.05, 0)), target: h.clone().add(V(0, -0.3, 0)), fov: 42 }; },
  // 4 Rückblende: Jonas zeichnet nachts allein
  night_draw() { const me = sit(W.ichB, MY_DESK, 0, 'grim'); const [l, r] = me.userData.arms; r.rotation.set(-1.0, 0, -0.1); l.rotation.set(-0.85, 0, 0.15); me.userData.torso.rotation.x = 0.28; me.userData.head.rotation.x = 0.12;
    W.myScreen.material.map = W.myScreen.material.emissiveMap = planTex(false);
    const h = head(me, 0); return { mode: 'night', pos: h.clone().add(V(-1.6, 0.25, 1.85)), target: h.clone().add(V(0.25, -0.15, 0.2)), fov: 46 }; },
  // 5 Chef löscht den Namen, Jonas steht schockiert hinter ihm
  delete_name() { const c = sit(W.chefB, MY_DESK, 0.15, 'smirk'); const [, r] = c.userData.arms; r.rotation.set(-1.0, 0, -0.05); c.userData.torso.rotation.x = 0.1;
    const me = place(W.ichB, MY_DESK.clone().add(V(0.9, 0, -0.5)), -0.2, 'shocked');
    W.myScreen.material.map = W.myScreen.material.emissiveMap = planTex(true); W.myScreen.material.needsUpdate = true;
    return { mode: 'day', pos: MY_DESK.clone().add(V(2.45, 1.95, 2.55)), target: MY_DESK.clone().add(V(0.45, 1.15, -0.2)), fov: 48 }; },
  // 5b Einschub: Monitor, Name wird gelöscht
  screen() { const c = sit(W.chefB, MY_DESK, 0.15, 'smirk'); const [, r] = c.userData.arms; r.rotation.set(-1.0, 0, -0.05);
    W.myScreen.material.map = W.myScreen.material.emissiveMap = planTex(true); W.myScreen.material.needsUpdate = true;
    W.myScreen.updateMatrixWorld(true); const sc = W.myScreen.localToWorld(V(0.13, -0.05, 0)); const nrm = W.myScreen.localToWorld(V(0.13, -0.05, 1)).sub(sc).normalize();
    return { mode: 'day', pos: sc.clone().addScaledVector(nrm, 0.86).add(V(0, 0.05, 0)), target: sc, fov: 40 }; },
  // 6 Termin mit der Stadt im Glasraum: Chef präsentiert, Jonas bringt Kaffee
  meeting() { const t = W.meetTable;
    sit(W.bm, t.clone().add(V(-0.7, 0, 0.95)), Math.PI, 'smile'); sit(W.stadt, t.clone().add(V(0.7, 0, 0.95)), Math.PI, 'smile');
    const c = place(W.chefB, t.clone().add(V(0.75, 0, -1.0)), -0.35, 'grin'); c.userData.setMouthOpen(true); const [cl] = c.userData.arms; cl.rotation.set(-1.25, 0, -0.45);
    const me = place(W.ichB, t.clone().add(V(-0.85, 0, -1.1)), 0.25, 'angry'); me.userData.head.rotation.y = -0.45; const [l, r] = me.userData.arms; l.rotation.set(-1.4, 0, 0.12); r.rotation.set(-1.4, 0, -0.12);
    const tr = pooled('tray', coffeeTray); tr.position.set(0, 0.56, 0.62); me.userData.torso.add(tr); props.push(tr);
    return { mode: 'day', pos: t.clone().add(V(0.25, 3.3, 2.35)), target: t.clone().add(V(0, 0.9, -0.9)), fov: 56 }; },
  // 7 Chef lacht Jonas vor dem Team aus (über Jonas' Schulter)
  laugh() { const me = place(W.ichB, O(0.4, 0, -2.0), 0.05, 'angry');
    const c = place(W.chefB, O(0.5, 0, -0.35), Math.PI + 0.1, 'grin'); c.userData.setMouthOpen(true); c.userData.torso.rotation.x = -0.15; const [cl, cr] = c.userData.arms; cl.rotation.set(-1.45, 0, 0.35); cr.rotation.set(-0.3, 0, -0.5);
    [[-1.1, 0.2], [2.1, 0.25], [-0.2, 1.1], [1.3, 1.15], [3.0, 1.0], [-2.0, 1.05]].forEach(([x, z], i) => { const a = place(W.cols[i], O(x, 0, z), dirTo(O(x, 0, z), O(0.4, 0, -2.0)), i % 2 ? 'grin' : 'wink'); a.userData.setMouthOpen(i % 3 === 0); a.userData.torso.rotation.x = -0.1; if (i % 2) clap(a, i); });
    return { mode: 'day', pos: O(-0.5, 2.05, -3.9), target: O(0.6, 1.25, 0.3), fov: 50 }; },
  // 8 Vor der Feier: Chef drückt Jonas die Fernbedienung in die Hand
  handover() { const p0 = V(-5.4, 0, -7.9);
    const c = place(W.chef, p0.clone().add(V(0.5, 0, -0.1)), -Math.PI / 2 + 0.45, 'smirk'); c.userData.setMouthOpen(true); const [, cr] = c.userData.arms; cr.rotation.set(-1.2, 0, 0.0); prop(cr, pooled('remoteChef', remote));
    const me = place(W.ich, p0.clone().add(V(-0.55, 0, 0.05)), Math.PI / 2 - 0.45, 'grim'); const [l] = me.userData.arms; l.rotation.set(-0.8, 0, 0.1);
    guests(false);
    const mid = p0.clone().add(V(0, 1.55, 0)); return { mode: 'hall', pos: mid.clone().add(V(0.1, 0.05, 2.6)), target: mid.clone().add(V(0, -0.1, -0.1)), fov: 46 }; },
  // 9 USB-Stick in der Hand, Laptop daneben
  usb() { hallBoss(); const me = hallMe('grim'); const [l] = me.userData.arms; l.rotation.set(-1.0, 0, 0.1); prop(l, pooled('usb', usbStick)); guests(true);
    const hp = me.position.clone().addScaledVector(fwd(me), 0.62).addScaledVector(rgt(me), 0.54).add(V(0, 1.0, 0));
    return { mode: 'hall', pos: hp.clone().addScaledVector(fwd(me), 0.75).addScaledVector(rgt(me), 0.1).add(V(0, -0.05, 0)), target: hp.clone().addScaledVector(rgt(me), -0.3).add(V(0, 0.3, 0)), fov: 46 }; },
};
export function bindScenes(w) { W = w; }
export function stage(name) { reset(); return SCENES[name](); }
