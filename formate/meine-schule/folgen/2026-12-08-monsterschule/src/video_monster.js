// Video „Meine Schule – Monsterschule“ (B4 Perspektivwechsel) – Staging + Kamera pro Einstellung, Timing aus monster/plan/timeline.json
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { build, S, BENCH, TREE, CLASS, HOME, DESKS, HOME_SEATS } from './world_monster.js';
import { pose } from './avatar.js';
import { faceTex } from './faces.js';

const E = await createEngine();
const TL = await (await fetch('/monster/plan/timeline.json?' + Date.now())).json();
const W = build(E); const R = W.R;
const { ich, tilo, fang, mama, papa, kids, mia, zack, kai, lilli, frank, parents, ghost } = R;
const [mumMom, zomDad, devMom] = parents;

// ---------- Helfer ----------
const V = (a) => new THREE.Vector3(...a);
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const mv = (p0, p1, t0, t1, fov = 46, o = {}) => k => { const e = ease(k); return { pos: V(p0).lerp(V(p1 || p0), e), target: V(t0).lerp(V(t1 || t0), e), fov: Array.isArray(fov) ? fov[0] + (fov[1] - fov[0]) * e : fov, ...(typeof o === 'function' ? o(k) : o) }; };
const dyn = (f) => k => f(k);
const wp = (o) => o.getWorldPosition(new THREE.Vector3());
const sc = a => a.userData.sc;
function place(a, p, ry = 0, ps = {}, face) { a.visible = true; a.rotation.order = 'YXZ'; a.position.set(p[0], p[1] ?? 0, p[2]); a.rotation.set(0, ry, 0); pose(a, ps); if (face) a.userData.setFace(face); return a; }
const look = (p, q) => Math.atan2(q[0] - p[0], q[2] - p[2]);
const headW = a => { a.updateMatrixWorld(true); return wp(a.userData.head).add(V([0, 0.2 * sc(a), 0])); };
const talk = (a, t, on = true) => a.userData.setMouthOpen(on && Math.sin(t * 22) > -0.2);
const lerp3 = (p, q, k) => [p[0] + (q[0] - p[0]) * k, (p[1] ?? 0) + ((q[1] ?? 0) - (p[1] ?? 0)) * k, p[2] + (q[2] - p[2]) * k];
function walk(a, p0, p1, k, face, speed = 9, amp = 0.6) { return place(a, lerp3(p0, p1, k), look(p0, p1), { walk: k * speed, amp }, face); }
function run(a, p0, p1, k, face, speed = 22) { place(a, lerp3(p0, p1, k), look(p0, p1), { walk: k * speed, amp: 1.0 }, face); a.userData.torso.rotation.x = 0.3; return a; }
const armsUp = (a, v = 1) => a.userData.arms.forEach((m, i) => { m.rotation.x = -2.9 * v; m.rotation.z = (i ? 0.25 : -0.25) * v; });
const scream = (a, t, i = 0) => { a.userData.setFace('shocked'); armsUp(a, 0.95 + 0.05 * Math.sin(t * 20 + i)); a.userData.arms.forEach((m, j) => m.rotation.z = (j ? 0.5 : -0.5)); a.userData.setMouthOpen(true); };
const faceCam = (a, d = 1.0, side = 0.35, up = 0.05, fov = 44, o = {}) => dyn(k => { const h = headW(a); const ry = a.rotation.y; const fw = V([Math.sin(ry), 0, Math.cos(ry)]), rt = V([Math.cos(ry), 0, -Math.sin(ry)]);
  return { pos: h.clone().addScaledVector(fw, d - 0.08 * k).addScaledVector(rt, side).add(V([0, up, 0])), target: h.clone().add(V([0, -0.04, 0])), fov, shadow: 6, ...o }; });
const sitAt = (a, p, ry, face, ps = {}, seatH = 0.47) => place(a, [p[0], p[1] + seatH - 1.5 * S * sc(a), p[2]], ry, { sit: true, ...ps }, face);
// Klassenzimmer: Weltkoordinaten aus lokalen
const C = (x, y, z) => [CLASS[0] + x, CLASS[1] + y, CLASS[2] + z];
const seatP = (d, side) => C(DESKS[d][0] + side * 0.42, 0, DESKS[d][1] + 0.62);
const seat = (a, d, side, face, ps = { desk: true }) => sitAt(a, seatP(d, side), Math.PI, face, ps);
const HM = (x, y, z) => [HOME[0] + x, HOME[1] + y, HOME[2] + z];
// Sitzordnung: Desk-Index (0..8: Reihe vorn 0-2, Mitte 3-5, hinten 6-8; Spalten x = -4, 0, 4)
function classKids(face = 'smile', o = {}) {
  seat(mia, 1, -1, o.mia || face); seat(zack, 1, 1, o.zack || face); seat(kai, 3, -1, o.kai || face); seat(lilli, 3, 1, o.lilli || face); seat(frank, 5, -1, o.frank || face);
  ghost.visible = true; const g = seatP(5, 1); ghost.position.set(g[0], 0.25 + 0.05 * Math.sin(o.t || 0), g[2]); ghost.rotation.y = Math.PI; ghost.userData.faceM.map = W_face(o.ghost || 'smile');
}
const W_face = (k) => faceTex(k);
const ICH_OLD = 4, TILO_D = 8;                 // Ich zuerst allein vorn-mitte (Desk 4, links), Tilo allein hinten rechts (Desk 8, rechts)
const tiloAlone = (face = 'sad', t = 0) => { seat(tilo, TILO_D, 1, face); R.setTufts(C(DESKS[TILO_D][0] - 0.3, 0, DESKS[TILO_D][1] + 0.6), t, 0, 1.3); };
function parentsWall(face = 'smile') { [[mumMom, 0.2], [zomDad, 1.5], [devMom, 2.8]].forEach(([a, z]) => place(a, C(-6.0, 0, z), Math.PI / 2 - 0.3, {}, face)); }
const TFAN = [C(3.3, 0, 2.55)];                // Tilo steht schützend vor mir
// Schulhof
const YARD = [[-6, 0, 10], [7, 0, 9], [-3, 0, 20], [9, 0, 18], [-9, 0, 6], [4, 0, 22]];
function yardMonsters(t, face = 'smile', skip = []) { kids.forEach((a, i) => { if (skip.includes(i)) return; const [x, y, z] = YARD[i]; place(a, [x + Math.sin(t * 0.7 + i) * 0.7, 0, z], i * 1.3 + 0.4, { walk: t * 5 * (i % 2), amp: 0.35 }, face); });
  if (!skip.includes('ghost')) { ghost.visible = true; ghost.position.set(-4 + Math.sin(t * 0.6) * 1.2, 0.5 + 0.15 * Math.sin(t * 2), 17); ghost.rotation.y = 0.5; } }
const pointAt = (a, side = 1, lift = 1.5) => { a.userData.arms[side].rotation.set(-lift, 0, side ? 0.1 : -0.1); };
const handToFace = (a, side = 0) => { a.userData.arms[side].rotation.set(-2.6, 0, side ? -0.55 : 0.55); };
function teethPos(e) { const h = headW(fang); const ry = fang.rotation.y; const fw = V([Math.sin(ry), 0, Math.cos(ry)]), rt = V([Math.cos(ry), 0, -Math.sin(ry)]); const mouth = h.clone().addScaledVector(fw, 0.27).add(V([0, -0.13, 0])); const chest = h.clone().addScaledVector(fw, 0.5).addScaledVector(rt, -0.18).add(V([0, -0.55, 0])); return mouth.lerp(chest, e); }
function sniff(a, t) { a.userData.setFace('sleep'); a.userData.torso.rotation.x = 0.55; a.userData.head.rotation.x = -0.35 + 0.08 * Math.sin(t * 14); a.userData.arms.forEach((m, i) => m.rotation.set(0.5, 0, i ? -0.15 : 0.15)); }

// ---------- Licht ----------
// Licht-Konzept Spukschloss (Nils 08.12.: düsterer, cinematischer, gruseliger): Monster-„Tag“ = ewige Dämmerung mit lila Nebel und tiefer Gegenlicht-Sonne,
// Fenster/Kürbisse/Fackeln als warme Quellen; Sonnenmoment = goldener Durchbruch; drinnen Kerzenlicht + Trank-Grün; Elternabend = Mondnacht; Zuhause bei den Menschen = warm und hell (Kontrast).
const DAY = { skyTop: 0x1e1838, skyHor: 0xc8785a, fog: 0x5a4a78, fogD: 0.011, key: [0xffa86a, 2.0, [0.35, 0.32, -0.85]], hemi: [0x8a7ac0, 0x2a2232, 0.85], fill: 0.45, rim: [0xffb070, 1.1], rimDir: [0.2, 0.4, -1], env: 0.35, clouds: false, stars: false, sat: 1.18, con: 1.14, vig: 0.3, bloom: 0.38, exp: 1.0 };
const SUN = { ...DAY, skyHor: 0xffb070, fog: 0x8a6a7a, fogD: 0.008, key: [0xffd090, 3.2, [-0.3, 0.6, 0.7]], hemi: [0xb89ad0, 0x3a2a30, 1.0], bloom: 0.5, exp: 1.05 };
const INSIDE = { ...DAY, key: [0xffc890, 0.7, [-0.4, 0.8, 0.5]], hemi: [0xc8a8d8, 0x4a3428, 0.75], fill: 0.35, rim: [0xff9a50, 0.4], env: 0.3, fogD: 0.0008, sat: 1.18, vig: 0.32, bloom: 0.35, exp: 1.08 };
const EVE = { ...INSIDE, key: [0x9ab0ff, 0.6, [-0.8, 0.5, 0.2]], hemi: [0x8a90d0, 0x3a2a28, 0.65], vig: 0.36 };
const RAIN = { ...DAY, skyTop: 0x1a2030, skyHor: 0x4a5a6a, fog: 0x3a4658, fogD: 0.016, key: [0xb8c8e0, 1.3, [-0.4, 0.85, 0.5]], hemi: [0x8a98b0, 0x2a2a30, 0.95], rim: [0x9ab8ff, 0.6], sat: 1.05, con: 1.12, vig: 0.34, bloom: 0.3, exp: 1.02 };
const DUSK = { ...DAY, skyTop: 0x0c1030, skyHor: 0x3a3a7a, fog: 0x2a2a4a, fogD: 0.012, key: [0x9ab0ff, 1.3, [0.3, 0.6, -0.8]], hemi: [0x6a70b0, 0x1a1a24, 0.8], rim: [0xa8c0ff, 1.0], stars: true, bloom: 0.45 };
const HOMEL = { ...INSIDE, key: [0xfff0d8, 1.3, [-0.4, 0.8, 0.5]], hemi: [0xfff4e4, 0xd8c0a0, 1.55], fill: 0.4, rim: [0xffd8a0, 0.4], env: 0.8, sat: 1.15, vig: 0.18, bloom: 0.2, exp: 1.0 };

// ---------- Shot-Plan ----------
const PL = [
  // 0 Ich bin der einzige Mensch an einer Monsterschule.
  [{ o: DAY, s(k, t) { yardMonsters(t); walk(ich, [-1, 0, 16], [-1, 0, 18], k, 'smile', 6); walk(tilo, [6, 0, 12], [5, 0, 13], k, 'smile', 6); }, c: mv([0.3, 7.4, 55], [0.2, 6.8, 47], [0, 9.4, 18], [0, 8.6, 10], 54, { shadow: 45 }) },
   { o: DAY, s(k, t) { yardMonsters(t, 'smile', [4]); walk(ich, [0, 0, 19.5], [0, 0, 21.0], k, 'smile', 8); place(frank, [-1.6, 0, 17.5], 0.3, { walk: t * 5, amp: 0.3 }, 'smile'); place(kai, [1.8, 0, 17.8], -0.3, { walk: t * 5, amp: 0.3 }, 'smile'); place(mia, [-2.8, 0, 15.5], 0.2, { walk: t * 4, amp: 0.3 }, 'smile'); }, c: mv([1.6, 1.5, 25.2], [1.3, 1.45, 24.6], [0, 1.2, 19.5], [0, 1.25, 20.5], 50, { shadow: 12 }) }],
  // 1 Und keiner darf es wissen.
  [{ o: DAY, s(k, t) { yardMonsters(t); place(ich, [0, 0, 21], 0.2, {}, 'nervous'); ich.userData.head.rotation.y = 0.35 * Math.sin(t * 3); }, c: faceCam(ich, 1.6, 0.3, 0.25, 46) }],
  // 2 Meine Hörner sind aus Pappe.
  [{ o: DAY, s(k, t) { yardMonsters(t); place(ich, [0, 0, 21], 0.2, {}, 'grin'); }, c: dyn(k => { const h = headW(ich); return { pos: h.clone().add(V([0.35, 0.55 - 0.05 * k, 0.95 - 0.08 * k])), target: h.clone().add(V([0.05, 0.3, 0])), fov: 40, shadow: 4 }; }) }],
  // 3 Und wenn die Sonne scheint, tu ich so, als würde sie brennen.
  [{ o: SUN, s(k, t) { yardMonsters(t, 'smile', [0, 2]); place(ich, [2, 0, 14], 0.3, {}, 'shocked'); ich.userData.arms[1].rotation.set(-2.7, 0, -0.9); ich.userData.arms[0].rotation.set(-0.4, 0, -0.9); ich.userData.torso.rotation.z = 0.12 * Math.sin(t * 9); ich.userData.legs[0].rotation.x = 0.3 * Math.sin(t * 9); place(mia, [0.4, 0, 15.6], 0.9, {}, 'grin'); place(kai, [3.8, 0, 15.8], -0.8, {}, 'grin'); },
     c: mv([3.4, 1.6, 18.6], [3.2, 1.55, 18.0], [2, 1.25, 14], null, 50, { shadow: 12 }) },
   { o: SUN, s(k, t) { yardMonsters(t, 'smile', [0, 2, 'ghost']); run(ich, [2, 0, 14], [TREE[0] + 1.2, 0, TREE[2] + 0.5], Math.min(1, k * 1.2), 'scared'); handToFace(ich, 1); place(mia, [4.2, 0, 15.2], -1.6, {}, 'shocked'); place(kai, [3.6, 0, 16.6], -2.2, {}, 'shocked'); },
     c: dyn(k => { const p = lerp3([2, 0, 14], [TREE[0] + 1.2, 0, TREE[2] + 0.5], Math.min(1, k * 1.2)); return { pos: V([p[0] - 2.5, 1.6, p[2] + 4.5]), target: V([p[0], 1.0, p[2]]), fov: 50, shadow: 14 }; }) }],
  // 4 Denn hier lernt man in der ersten Stunde:
  [{ o: INSIDE, s(k, t) { classKids('smile'); seat(ich, ICH_OLD, -1, 'smile'); tiloAlone('smile', t); place(fang, C(-1.6, 0, -4.4), -0.25, {}, 'grin'); pointAt(fang, 1, 2.0); talk(fang, t); },
     c: mv(C(4.5, 2.7, 4.8), C(4.0, 2.5, 4.2), C(-1, 1.4, -3.5), null, 56, { shadow: 14 }) }],
  // 5 Menschen sind das Gruseligste, was es gibt.
  [{ o: INSIDE, s(k, t) { classKids('smile'); place(fang, C(1.6, 0, -4.7), -0.6, {}, 'grin'); pointAt(fang, 1, 1.7); talk(fang, t); }, c: mv(C(-2.4, 1.8, -0.4), C(-2.5, 1.85, -0.9), C(-2.4, 2.0, -5.4), null, 46, { shadow: 8 }) },
   { o: INSIDE, s(k, t) { classKids('scared', { t, ghost: 'scared' }); seat(ich, ICH_OLD, -1, 'nervous'); [mia, zack, kai, lilli].forEach(a => { a.userData.arms.forEach((m, j) => m.rotation.set(-2.3, 0, j ? -0.6 : 0.6)); }); },
     c: mv(C(-3.2, 2.3, -4.9), C(-3.0, 2.2, -4.7), C(0.2, 0.8, 1.0), null, 60, { shadow: 10 }) }],
  // 6 Nur unser Lehrer, Herr Fangmann, ein Vampir, schnüffelt jeden Tag an jedem Tisch.
  [{ o: INSIDE, s(k, t) { classKids('smile'); place(fang, C(-1.0, 0, -3.6), 0.2, {}, 'grin'); fang.userData.arms[1].rotation.set(-0.3, 0, 0.7); }, c: faceCam(fang, 1.8, 0.4, -0.2, 46) },
   { o: INSIDE, s(k, t) { classKids('nervous'); place(fang, C(-0.6 + 0.4 * k, 0, -2.75), 0.15, {}); sniff(fang, t); }, c: mv(C(1.9, 1.5, -0.9), C(1.8, 1.45, -1.1), C(-0.3, 1.1, -2.6), null, 50, { shadow: 8 }) },
   { o: INSIDE, s(k, t) { classKids('nervous'); place(fang, C(-3.6 + 0.4 * k, 0, -0.15), 0.2, {}); sniff(fang, t); }, c: mv(C(-1.5, 1.5, 1.4), C(-1.6, 1.45, 1.2), C(-3.4, 1.1, -0.15), null, 50, { shadow: 8 }) }],
  // 7 Und jeden Tag kommt er meinem näher.
  [{ o: INSIDE, s(k, t) { classKids('nervous'); seat(ich, ICH_OLD, -1, 'nervous'); const fp = lerp3(C(-2.4, 0, 2.3), C(-1.5, 0, 1.9), ease(k)); place(fang, fp, look(fp, seatP(ICH_OLD, -1)), {}); sniff(fang, t); }, c: mv(C(-0.3, 1.4, -0.5), C(-0.35, 1.35, -0.3), C(-0.9, 1.05, 1.5), null, 50, { shadow: 6 }) }],
  // 8 Dann kam der Regen.
  [{ o: RAIN, s(k, t) { place(ich, [0, 0, 8], Math.PI - 0.3, {}, 'nervous'); armsUp(ich, 0.55); place(tilo, [2.5, 0, 0.3], -0.5, {}, 'smile'); R.setRain(V([2, 0, 7]), t, true, 16); }, c: mv([3.6, 2.0, 13.2], [3.3, 1.9, 12.6], [0.6, 1.2, 6.5], null, 50, { shadow: 16 }) }],
  // 9 Meine Hörner wurden weich.
  [{ o: RAIN, s(k, t) { place(ich, [0, 0, 8], Math.PI - 0.3, {}, 'shocked'); R.setHorns(ease(k) * 0.85); R.setRain(V([0, 0, 8]), t, true, 6); }, c: dyn(k => { const h = headW(ich); return { pos: h.clone().add(V([-0.15, 0.55, -1.0 + 0.06 * k])), target: h.clone().add(V([0, 0.3, 0])), fov: 42, shadow: 4 }; }) }],
  // 10 Und einer hat es gesehen:
  [{ o: RAIN, s(k, t) { R.setHorns(0.85); place(ich, [0, 0, 8], Math.PI - 0.3 + 0.6 * ease(k), {}, 'nervous'); place(tilo, [2.5, 0, 0.3], -0.6, {}, 'shocked'); R.setRain(V([1, 0, 7]), t, true, 10); }, c: mv([-1.2, 1.45, 10.4], [-1.0, 1.4, 10.0], [1.2, 1.2, 4], [2.2, 1.2, 1.5], 48, { shadow: 10 }) }],
  // 11 Tilo.
  [{ o: RAIN, s(k, t) { place(tilo, [2.5, 0, 0.3], -0.6, {}, 'shocked'); R.setRain(V([2, 0, 2]), t, true, 8); }, c: faceCam(tilo, 1.1, 0.2, 0.05, 42) }],
  // 12 Der Werwolf.
  [{ o: RAIN, s(k, t) { place(tilo, [2.5, 0, 0.3], -0.6, {}, 'grin'); R.setRain(V([2, 0, 2.5]), t, true, 10); }, c: mv([0.9, 1.0, 3.2], [1.1, 0.95, 2.8], [2.5, 1.2, 0.3], null, 46, { shadow: 10 }) }],
  // 13 Neben dem sitzt keiner, weil er überall haart.
  [{ o: INSIDE, s(k, t) { classKids('smile', { kai: 'sleep', lilli: 'sleep', frank: 'grim' }); seat(ich, ICH_OLD, -1, 'smile'); tiloAlone('sad', t); [lilli, frank].forEach(a => handToFace(a, 1)); ghost.visible = false; }, c: mv(C(6.4, 2.6, 1.4), C(6.2, 2.5, 1.7), C(4.0, 0.8, 3.6), null, 56, { shadow: 12 }) },
   { o: INSIDE, s(k, t) { tiloAlone('sad', t); seat(tilo, TILO_D, 1, 'sad', {}); tilo.userData.head.rotation.x = 0.2; }, c: mv(C(3.1, 2.1, 1.5), C(3.2, 2.05, 1.7), C(4.0, 1.0, 3.8), null, 56, { shadow: 6 }) }],
  // 14 Ich dachte, jetzt ist alles vorbei.
  [{ o: RAIN, s(k, t) { R.setHorns(0.85); place(ich, [0, 0, 8], 0.6, {}, 'cry'); ich.userData.head.rotation.x = 0.25; R.setRain(V([0, 0, 8]), t, true, 6); }, c: faceCam(ich, 1.2, -0.3, 0.0, 44) },
   { o: RAIN, s(k, t) { R.setHorns(0.85); place(ich, [0, 0, 8], 0.6, {}, 'sad'); walk(tilo, [3, 0, 3], [1.4, 0, 6.6], k, 'smile', 7); R.setRain(V([0.5, 0, 7]), t, true, 10); }, c: mv([-2.6, 1.4, 11], [-2.4, 1.35, 10.6], [1.0, 1.1, 6.0], null, 50, { shadow: 10 }) }],
  // 15 Aber Tilo hat mir die Hörner wieder festgeklebt.
  [{ o: DAY, s(k, t) { place(ich, [-4.2, 0, 1.6], Math.PI / 2, {}, 'sad'); R.setHorns(0.85 * (1 - ease(k)), k > 0.5); place(tilo, [-3.05, 0, 1.6], -Math.PI / 2, {}, 'smile'); tilo.userData.arms.forEach((m, i) => m.rotation.set(-2.2, 0, i ? 0.35 : -0.35)); },
     c: mv([-4.0, 1.5, 5.5], [-3.9, 1.5, 5.2], [-3.65, 1.3, 1.6], null, 48, { shadow: 6 }) },
   { o: DAY, s(k, t) { place(ich, [-4.2, 0, 1.6], Math.PI / 2, {}, 'shocked'); R.setHorns(0, true); place(tilo, [-3.05, 0, 1.6], -Math.PI / 2, {}, 'grin'); tilo.userData.arms[1].rotation.set(-2.4, 0, 0.3); }, c: faceCam(ich, 1.15, 0.45, 0.15, 44) }],
  // 16 Mit Kaugummi.
  [{ o: DAY, s(k, t) { place(ich, [-4.2, 0, 1.6], Math.PI / 2, {}, 'shocked'); R.setHorns(0, true); }, c: dyn(k => { const h = headW(ich); return { pos: h.clone().add(V([0.75, 0.55 + 0.04 * k, 0.25])), target: h.clone().add(V([0, 0.38, 0.05])), fov: 40, shadow: 3 }; }) }],
  // 17 Und keinem was gesagt.
  [{ o: DAY, s(k, t) { place(ich, [-4.2, 0, 1.6], Math.PI / 2 + 0.3, {}, 'grin'); R.setHorns(0, true); place(tilo, [-3.05, 0, 1.6], -Math.PI / 2 - 0.3, {}, 'smile'); tilo.userData.arms[1].rotation.set(-2.7, 0, -0.55); tilo.userData.head.rotation.z = 0.1; yardMonsters(t, 'smile', [0, 1]); }, c: faceCam(tilo, 1.5, -0.35, 0.05, 46) }],
  // 18 Seitdem sitze ich neben ihm.
  [{ o: INSIDE, s(k, t) { classKids('smile'); seat(ich, TILO_D, -1, 'grin'); R.setHorns(0, true); seat(tilo, TILO_D, 1, 'grin'); R.setTufts(C(4.0, 0, 4.0), t, 0, 1.0); ich.userData.head.rotation.y = -0.4; tilo.userData.head.rotation.y = 0.4; talk(tilo, t); },
     c: mv(C(4.0, 1.25, 1.6), C(4.0, 1.2, 1.9), C(4.0, 0.95, 3.8), null, 48, { shadow: 6 }) }],
  // 19 Dann hing ein Zettel an der Tür:
  [{ o: INSIDE, s(k, t) { classKids('smile'); seat(ich, TILO_D, -1, 'nervous'); seat(tilo, TILO_D, 1, 'smile'); R.setHorns(0, true); ich.userData.head.rotation.y = -1.2; }, c: mv(C(2.8, 1.7, 2.0), C(3.4, 1.65, 2.6), C(7.0, 1.5, 4.0), null, 50, { shadow: 8 }) }],
  // 20 Elternabend.
  [{ o: INSIDE, s(k, t) {}, c: mv(C(5.7, 1.55, 4.05), C(6.15, 1.52, 4.05), C(7.1, 1.5, 4.05), null, 44, { shadow: 4 }) }],
  // 21 Alle Eltern müssen kommen.
  [{ o: DUSK, s(k, t) { [[mumMom, mia, -5], [zomDad, zack, 0], [devMom, lilli, 5]].forEach(([p, c, x], i) => { walk(p, [x, 0, 24], [x * 0.6, 0, 8], 0.3 + 0.4 * k, 'smile', 8); walk(c, [x + 0.9, 0, 24.3], [x * 0.6 + 0.9, 0, 8.3], 0.3 + 0.4 * k, 'grin', 9); }); },
     c: mv([1.2, 1.7, 29.5], [1.0, 1.65, 28.0], [0, 3.5, 2], [0, 3.2, 0], 52, { shadow: 20 }) }],
  // 22 Meine Eltern haben keine Hörner.
  [{ o: DUSK, s(k, t) { place(mama, [-0.8, 0, 12], 0.1, { wave: true }, 'grin'); place(papa, [0.8, 0, 12], -0.1, {}, 'grin'); armsUp(papa, 0.4); place(ich, [0, 0, 11.4], 0, {}, 'nervous'); R.setHorns(0, true); },
     c: mv([0.3, 1.9, 16.8], [0.2, 1.9, 16.2], [0, 1.6, 12], null, 50, { shadow: 8 }) }],
  // 23 Am Abend ging die Tür auf.
  [{ o: EVE, s(k, t) { R.doorLeaf.rotation.y = -1.4 * ease(k); classKids('smile'); seat(ich, TILO_D, -1, 'nervous'); seat(tilo, TILO_D, 1, 'smile'); R.setHorns(0, true); parentsWall('smile'); [ich, tilo].forEach(a => a.userData.head.rotation.y = -1.0); place(fang, C(-1, 0, -4), 0.4, {}, 'smile'); },
     c: mv(C(-2.0, 2.2, -1.5), C(-1.5, 2.1, -1.0), C(5.5, 1.3, 3.8), null, 52, { shadow: 12 }) }],
  // 24 Mama und Papa kamen rein.
  [{ o: EVE, s(k, t) { R.doorLeaf.rotation.y = -1.4; walk(mama, C(9.0, 0, 3.75), C(6.0, 0, 3.75), 0.2 + 0.8 * k, 'grin', 7); walk(papa, C(9.6, 0, 4.3), C(6.4, 0, 4.3), 0.1 + 0.8 * k, 'grin', 7); seat(tilo, TILO_D, 1, 'smile'); tilo.userData.head.rotation.y = -1.0; },
     c: mv(C(2.4, 1.6, 2.2), C(2.7, 1.6, 2.5), C(6.5, 1.5, 4.0), null, 50, { shadow: 8 }) }],
  // 25 Und winkten.
  [{ o: EVE, s(k, t) { R.doorLeaf.rotation.y = -1.4; place(mama, C(6.0, 0, 3.75), -Math.PI / 2 - 0.3, { wave: true }, 'grin'); mama.userData.arms[1].rotation.z = 2.6 + 0.3 * Math.sin(t * 14); place(papa, C(6.4, 0, 4.4), -Math.PI / 2 - 0.4, { wave: true }, 'grin'); papa.userData.arms[1].rotation.z = 2.6 + 0.3 * Math.sin(t * 14 + 1); },
     c: mv(C(3.4, 1.65, 3.2), C(3.6, 1.65, 3.3), C(6.2, 1.7, 4.0), null, 46, { shadow: 6 }) }],
  // 26 Die ganze Klasse hat geschrien.
  [{ o: EVE, s(k, t) { classKids('shocked', { t, ghost: 'shocked' }); [mia, zack, kai, lilli, frank].forEach((a, i) => { scream(a, t, i); a.position.y += 0.15; }); parentsWall('shocked'); parents.forEach((a, i) => scream(a, t, i + 5)); seat(tilo, TILO_D, 1, 'shocked'); seat(ich, TILO_D, -1, 'nervous'); R.setHorns(0, true); place(fang, C(-1, 0, -4), 0.4, {}, 'shocked'); ghost.position.y += 0.6 * ease(k); },
     c: mv(C(1.6, 2.1, -4.9), C(1.4, 2.25, -4.7), C(-1.4, 0.9, 1.5), null, 60, { shadow: 14, shake: 0.6 }) }],
  // 27 Die Mumie hat sich dreimal extra eingewickelt.
  [{ o: EVE, s(k, t) { classKids('shocked', { t, ghost: 'shocked' }); mia.rotation.y = Math.PI + t * 9; mia.userData.setFace('scared'); R.wrapRings.visible = true; R.wrapRings.children.forEach((m, i) => { const on = k * 3 > i; m.visible = on; const p = seatP(1, -1); m.position.set(p[0], 0.85 + i * 0.32, p[2]); m.position.y = 0.75 + i * 0.3; m.scale.set(0.72 - i * 0.08, 1, 0.55 - i * 0.04); m.rotation.y = t * 9; }); },
     c: mv(C(-1.3, 1.4, -3.4), C(-1.2, 1.35, -3.2), C(-0.42, 0.9, -1.38), null, 48, { shadow: 6 }) },
   { o: EVE, s(k, t) { parentsWall('shocked'); mumMom.rotation.y += t * 9; R.wrapRings.visible = true; R.wrapRings.children.forEach((m, i) => { const p = mumMom.position; m.position.set(p.x, 0.95 + i * 0.42, p.z); m.scale.set(0.9, 1.2, 0.7); m.rotation.y = t * 9; }); zomDad.userData.arms.forEach(m => m.rotation.set(-2.6, 0, 0)); devMom.userData.setFace('scared'); },
     c: mv(C(-3.8, 1.7, -1.8), C(-3.9, 1.65, -1.6), C(-6.0, 1.3, 0.6), null, 52, { shadow: 8 }) }],
  // 28 Der Zombie ist unter den Tisch gekrochen.
  [{ o: EVE, s(k, t) { classKids('shocked', { t, ghost: 'shocked' }); const p0 = seatP(1, 1); const e = ease(Math.min(1, k * 1.4)); place(zack, [p0[0], 0, p0[2] - 0.55 * e], Math.PI, { sit: true }, 'scared'); zack.position.y = 0.47 - 1.5 * S * sc(zack) - 0.25 * e; zack.userData.torso.rotation.x = 0.9 * e; armsUp(zack, 0.4); zack.userData.head.rotation.x = -0.5 * e; },
     c: mv(C(1.7, 0.75, -4.7), C(1.6, 0.7, -4.5), C(0.42, 0.45, -1.9), null, 48, { shadow: 6 }) }],
  // 29 Herr Fangmann kam auf mich zu.
  [{ o: EVE, s(k, t) { seat(ich, TILO_D, -1, 'scared'); seat(tilo, TILO_D, 1, 'shocked'); R.setHorns(0, true); walk(fang, C(0.6, 0, -2.6), C(2.6, 0, 1.0), k * 0.6, 'grim', 4, 0.35); },
     c: mv(C(2.6, 1.35, 5.1), C(2.65, 1.3, 4.9), C(1.8, 1.5, -0.6), null, 50, { shadow: 10 }) }],
  // 30 Ganz langsam.
  [{ o: EVE, s(k, t) { walk(fang, C(0.6, 0, -2.6), C(2.6, 0, 1.0), 0.6 + 0.25 * k, 'grim', 4, 0.35); }, c: dyn(k => { fang.updateMatrixWorld(true); const h = headW(fang); return { pos: h.clone().add(V([0.5, -0.65, 1.3])), target: h.clone().add(V([0, -0.15, 0])), fov: 46, shadow: 6 }; }) }],
  // 31 Da hat sich Tilo vor mich gestellt.
  [{ o: EVE, s(k, t) { seat(ich, TILO_D, -1, 'scared'); R.setHorns(0, true); place(fang, C(2.3, 0, 0.6), Math.PI * 0.2, {}, 'grim'); const e = ease(Math.min(1, k * 1.5)); place(tilo, lerp3(seatP(TILO_D, 1), TFAN[0], e), Math.PI - 0.5 * e, {}, 'grim'); tilo.userData.arms.forEach((m, i) => m.rotation.set(-0.2 * e, 0, (i ? 1.1 : -1.1) * e)); if (e < 0.3) { tilo.position.y = 0.47 - 1.5 * S * sc(tilo) * (1 - e * 3.3); } },
     c: mv(C(5.2, 1.5, 0.4), C(5.0, 1.45, 0.7), C(3.0, 1.0, 2.4), null, 52, { shadow: 8 }) }],
  // 32 Und geknurrt.
  [{ o: EVE, s(k, t) { place(tilo, TFAN[0], Math.PI - 0.5, {}, 'grim'); tilo.userData.setMouthOpen(true); tilo.userData.arms.forEach((m, i) => m.rotation.set(-0.6, 0, i ? 1.2 : -1.2)); tilo.userData.torso.rotation.x = 0.15; }, c: faceCam(tilo, 1.0, -0.2, 0.0, 44, { shake: 0.5 }) }],
  // 33 Herr Fangmann hat gelächelt.
  [{ o: EVE, s(k, t) { place(fang, C(2.3, 0, 0.6), Math.PI * 0.2, {}, k > 0.25 ? 'grin' : 'grim'); place(tilo, TFAN[0], Math.PI - 0.5, {}, 'grim'); }, c: faceCam(fang, 1.2, 0.25, 0.0, 44) }],
  // 34 Und seine Zähne rausgenommen.
  [{ o: EVE, s(k, t) { place(fang, C(2.3, 0, 0.6), Math.PI * 0.2, {}, 'grin'); const e = ease(Math.min(1, Math.max(0, (k - 0.3) / 0.7))); fang.userData.arms[1].rotation.set(-2.45 + 1.1 * e, 0, -0.35); if (k > 0.35) { fang.userData.mod = ''; fang.userData.setFace('smile'); }
      R.teeth.visible = k > 0.28; R.teeth.position.copy(teethPos(e)); R.teeth.rotation.set(0, fang.rotation.y, 0); },
     c: faceCam(fang, 1.8, -0.35, -0.35, 50) }],
  // 35 Aus Plastik.
  [{ o: EVE, s(k, t) { fang.userData.mod = ''; place(fang, C(2.3, 0, 0.6), Math.PI * 0.2, {}, 'smile'); fang.userData.arms[1].rotation.set(-1.35, 0, -0.35); R.teeth.visible = true; R.teeth.position.copy(teethPos(1)); R.teeth.rotation.set(0.2, fang.rotation.y + 0.35 * Math.sin(t * 3), 0); R.teeth.scale.setScalar(2.0); },
     c: dyn(k => { const p = teethPos(1); const ry = fang.rotation.y; return { pos: p.clone().add(V([0.1, 0.22, 0.7 - 0.06 * k]).applyAxisAngle(V([0, 1, 0]), ry)), target: p.clone().add(V([0, -0.03, 0])), fov: 40, shadow: 2 }; }) }],
  // 36 „Ich bin auch einer.
  [{ o: EVE, s(k, t) { fang.userData.mod = ''; place(fang, C(2.9, 0, 1.6), Math.PI * 0.15, {}, 'tearsmile'); talk(fang, t); fang.userData.torso.rotation.x = 0.25; place(tilo, C(3.9, 0, 2.4), Math.PI - 0.7, {}, 'shocked'); }, c: faceCam(fang, 1.15, -0.2, 0.0, 44) }],
  // 37 Seit dreißig Jahren.“
  [{ o: EVE, s(k, t) { fang.userData.mod = ''; place(fang, C(2.9, 0, 1.6), Math.PI * 0.15, {}, 'tearsmile'); talk(fang, t); fang.userData.torso.rotation.x = 0.25; seat(ich, TILO_D, -1, 'shocked', {}); R.setHorns(0, true); ich.userData.head.rotation.x = -0.2; place(tilo, C(3.9, 0, 2.4), Math.PI - 0.7, {}, 'shocked'); },
     c: mv(C(1.4, 1.6, 4.6), C(1.5, 1.55, 4.3), C(3.1, 1.15, 2.4), null, 48, { shadow: 6 }) }],
  // 38 Er hat nicht geschnüffelt, um mich zu verraten.
  [{ o: EVE, s(k, t) { fang.userData.mod = ''; place(fang, C(3.1, 0, 2.3), Math.PI * 0.1, {}, 'tearsmile'); fang.userData.torso.rotation.x = 0.35; fang.userData.arms[1].rotation.set(-1.1, 0, -0.15); seat(ich, TILO_D, -1, 'tearsmile', {}); R.setHorns(0, true); ich.userData.head.rotation.x = -0.25; place(tilo, C(4.3, 0, 2.6), Math.PI - 0.5, {}, 'smile'); },
     c: mv(C(3.1, 1.75, 5.1), C(3.15, 1.7, 4.9), C(3.1, 1.25, 2.3), null, 48, { shadow: 6 }) }],
  // 39 Er hat mich gesucht.
  [{ o: EVE, s(k, t) { fang.userData.mod = ''; place(fang, C(3.1, 0, 2.3), Math.PI * 0.1, {}, 'tearsmile'); fang.userData.torso.rotation.x = 0.35; fang.userData.arms[1].rotation.set(-1.1, 0, -0.15); seat(ich, TILO_D, -1, 'grin', {}); R.setHorns(0, true); place(tilo, C(4.3, 0, 2.6), Math.PI - 0.5, {}, 'grin'); place(mama, C(5.2, 0, 3.2), -Math.PI / 2 - 0.5, {}, 'tearsmile'); place(papa, C(5.8, 0, 3.9), -Math.PI / 2 - 0.6, {}, 'grin'); },
     c: mv(C(6.0, 2.2, -0.4), C(6.2, 2.3, -0.7), C(3.8, 1.0, 3.0), null, 56, { shadow: 10 }) }],
  // 40 Und Tilo?
  [{ o: HOMEL, s(k, t) { const [x, z, ry] = HOME_SEATS[0]; sitAt(tilo, HM(x, 0, z), ry, 'grin', { desk: true }); talk(tilo, t, false); }, c: dyn(k => { const h = headW(tilo); return { pos: h.clone().add(V([1.15 - 0.08 * k, 0.05, 0.4])), target: h.clone().add(V([0, -0.05, 0])), fov: 44, shadow: 4 }; }) }],
  // 41 Der sitzt jetzt jeden Sonntag bei uns am Tisch.
  [{ o: HOMEL, s(k, t) { const seats = [[tilo, 0], [papa, 1], [ich, 2], [mama, 3]]; seats.forEach(([a, i]) => { const [x, z, ry] = HOME_SEATS[i]; sitAt(a, HM(x, 0, z), ry, 'grin', { desk: true }); }); talk(papa, t); R.setTufts(HM(-1.3, 0, 0), t, 0, 0.8); },
     c: mv(HM(2.6, 2.3, 2.9), HM(2.3, 2.15, 2.6), HM(0, 0.8, 0), null, 52, { shadow: 8 }) },
   { o: HOMEL, s(k, t) { const seats = [[tilo, 0], [papa, 1], [ich, 2], [mama, 3]]; seats.forEach(([a, i]) => { const [x, z, ry] = HOME_SEATS[i]; sitAt(a, HM(x, 0, z), ry, 'grin', { desk: true }); }); talk(tilo, t); tilo.userData.arms[1].rotation.set(-1.6, 0, 0.2); },
     c: mv(HM(0.45, 1.75, 0.5), HM(0.35, 1.72, 0.45), HM(-1.5, 1.05, 0.0), null, 48, { shadow: 6 }) }],
  // 42 Mama hat ihm eine Bürste geschenkt.
  [{ o: HOMEL, s(k, t) { const [x, z, ry] = HOME_SEATS[0]; sitAt(tilo, HM(x, 0, z), ry, 'sleep'); tilo.userData.setMouthOpen(true); place(mama, HM(-2.35, 0, 0.05), Math.PI / 2, {}, 'grin'); const a = mama.userData.arms[1]; a.rotation.set(-2.3 + 0.25 * Math.sin(t * 10), 0, -0.35); mama.updateMatrixWorld(true);
      R.brush.visible = true; const q = a.getWorldQuaternion(new THREE.Quaternion()); R.brush.position.copy(wp(a).add(V([0, -0.62, 0]).applyQuaternion(q))); R.brush.quaternion.copy(q); R.brush.rotateX(Math.PI); R.setTufts(HM(-1.55, 1.1, 0), t, 1, 0.9); place(ich, HM(0, 0.47 - 1.5 * S * 0.85, 0.95), Math.PI, { sit: true }, 'grin'); armsUp(ich, 0.2); },
     c: mv(HM(0.6, 1.7, -1.3), HM(0.45, 1.65, -1.15), HM(-1.8, 1.2, 0.0), null, 50, { shadow: 6 }) }],
];

// ---------- Zeiten ----------
const sents = TL.sentences; if (sents.length !== PL.length) throw new Error(`Sätze ${sents.length} != Plan ${PL.length}`);
export const SHOTS = [];
PL.forEach((list, i) => { const a = i === 0 ? 0 : sents[i].start - 0.04, b = i + 1 < sents.length ? sents[i + 1].start - 0.04 : TL.duration;
  list.forEach((sh, j) => SHOTS.push({ ...sh, t0: a + (b - a) * j / list.length, t1: a + (b - a) * (j + 1) / list.length, sent: i, idx: j })); });
window.SHOTS_INFO = () => SHOTS.map(s => [s.t0, s.t1, s.sent, s.idx]);
window.renderFrame = (n) => {
  const t = n / 30; let sh = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  const k = Math.min(1, Math.max(0, (t - sh.t0) / (sh.t1 - sh.t0)));
  fang.userData.mod = '+fangs'; W.reset(); R.teeth.scale.setScalar(1);
  sh.s?.(k, t);
  const c = sh.c(k);
  R.cullRain(c.pos);
  const m = E.setMode('day', sh.o || DAY);
  if (c.shake) { const a = c.shake; c.target = c.target.clone().add(new THREE.Vector3(Math.sin(t * 83) * 0.05 * a, Math.sin(t * 71) * 0.05 * a, 0)); }
  R.setBats(t); E.render(c, m); return [sh.sent, sh.idx];
};
window.R = R; window.ready = true;
