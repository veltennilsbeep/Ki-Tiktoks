// Staffel 2 „Lena“ – Folge 17: DAS FINALE (Staffelende). Gewinner aus F16: GEHEN (Vorlauf, Nils' Plan). Keine Abstimmung am Ende. Timing f17/plan/timeline.json
// Aula + Schulhof bei Nacht aus src/aula.js (Lauf F16, AX = 1700). Noah / Jonas' Kumpel / Mieze aus finale_figuren.js, Jonas v2 aus jonas.js.
// Eigene Teile (f17_teile.js): Wimperntusche + Tränen, Erröten (Noah knallrot), Handy-Chat mit Noah, Mathe-Klassenzimmer (nur Polaroids), Punsch-Glas + Scherben.
// Lenas Ball-Look (README): Ballkleid 'ball', Dutt, Kontaktlinsen, Make-up 'schoen' + slim, Gelnägel, rote Heels, Brauen aus lena_look.js.
import { initSerie, L, NEBEN } from './serie.js';
import { LENA_TAG1, addLena, makeCat, makePhone } from './lena.js';
import { addHaare } from './haare.js';
import { addKleid } from './kleid.js';
import { addHeels, addMakeup, contactShine } from './lena_outfit.js';
import { addNails } from './naegel.js';
import { browsOf, cleanUp } from './lena_look.js';
import { makeJonas, addSmoking } from './jonas.js';
import { makeNoah, makeFreund, makeMieze, NOAH, addNoahHaare, freckles } from './finale_figuren.js';
import { buildAula, AX, FY, AULA_L, makeFahrrad, punschGlas } from './aula.js';
import { fahrrad } from './fahrzeuge.js';
import { mascara, blush, chatUI, notifBanner, buildKlasse, shards } from './f17_teile.js';
import { panel, txt, rr, F } from './hud.js';
const K = await initSerie(17, { lena: true });
const { THREE, E, V, ease, clamp, person, prop, onHide, hideAll, place, proj, wpos, cam, room, S, Wt, since, head, HUD, s, W, H, M, box, sphere, cyl } = K;
const R = (st = {}) => { hideAll(); room({ kakerlake: false, ...st }); };
const dim = (a) => x => { x.fillStyle = `rgba(0,0,0,${a})`; x.fillRect(0, 0, W, H); };
const NIGHT = { ...L.NIGHT, exp: 1.18, hemi: [0x8a96d8, 0x3a2a3a, 1.1] };

// ---------- Aula ----------
const A = buildAula(E); const w = (x, y, z) => V(AX + x, y, z);
const OUT = { ...AULA_L.NACHT }, IN = { ...AULA_L.INNEN };
const camA = (p0, p1, t0, t1, k, fov = 46, shadow = 6) => cam([AX + p0[0], p0[1], p0[2]], [AX + p1[0], p1[1], p1[2]], [AX + t0[0], t0[1], t0[2]], [AX + t1[0], t1[1], t1[2]], k, fov, shadow);
const out = () => { hideAll(); A.setInside(false); }, inn = () => { hideAll(); A.setInside(true); };
// Mond (Schlussbild + Hof-Totalen)
{ const moon = new THREE.Mesh(new THREE.SphereGeometry(3.2, 32, 20), new THREE.MeshBasicMaterial({ color: 0xfff4d8, toneMapped: false })); moon.position.set(AX - 9, 30, -70); E.scene.add(moon);
  const hc = document.createElement('canvas'); hc.width = hc.height = 128; const hx = hc.getContext('2d'); const rg = hx.createRadialGradient(64, 64, 10, 64, 64, 64); rg.addColorStop(0, 'rgba(255,240,200,0.5)'); rg.addColorStop(1, 'rgba(255,240,200,0)'); hx.fillStyle = rg; hx.fillRect(0, 0, 128, 128);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), depthWrite: false, transparent: true })); halo.scale.set(22, 22, 1); halo.position.copy(moon.position); E.scene.add(halo); }

// ---------- Lena heute (Ball-Look) + Wimperntusche ----------
const LENA_GLOW = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0, stink: 0, pickel: 0, fettHaut: 0.15, blass: 0.1, augenringe: 0, zaehne: 0, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0, buckel: 0, muede: 0, schuhe: 'barfuss' };
function noCuffs(d) { const U = d.userData; U.elbows.forEach((e, i) => { const skin = U.arms[i].children.find(c => c.isMesh && c.geometry?.type === 'CapsuleGeometry' && c.material !== U.shirtMat)?.material;
  e.children.forEach(c => { if (!c.isMesh) return; if (c.geometry?.type === 'CylinderGeometry') c.visible = false; else if (c.material === U.shirtMat && skin) c.material = skin; }); }); }
const leB = addLena(person(LENA_GLOW), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(leB, { stil: 'dutt', farbe: 0xd6a24a }); browsOf(leB, 'neu'); cleanUp(leB); addMakeup(leB); leB.userData.makeupSet('schoen'); leB.userData.slim(true); addNails(leB, 'gel'); contactShine(leB);
addKleid(leB, { art: 'ball' }); noCuffs(leB); addHeels(leB); mascara(leB); const LIFT = leB.userData.heelLift;
const GY = 0.11, CY = 0.125;   // Schulhof / roter Teppich
function lena(p, ry, ps = {}, face = 'neutral', t = 0, m = 0) { const d = place(leB, [AX + p[0], (p[1] ?? 0) + LIFT, p[2]], ry, ps, face, t); d.userData.setMascara(m, t, m > 0.1); return d; }
// Rückblende-Lena (Tag 1, Hoodie) + Kater + Handy
const le = addLena(person(LENA_TAG1));
const cat = makeCat(); E.scene.add(cat); onHide.push(() => { cat.visible = false; cat.rotation.set(0, 0, 0); cat.scale.setScalar(1); });
const mieze = makeMieze(makeCat); E.scene.add(mieze); onHide.push(() => { mieze.visible = false; });
const phone = makePhone(); phone.scale.setScalar(1.5); E.scene.add(phone); onHide.push(() => { phone.visible = false; phone.userData.glow.intensity = 0; });
{ const x = phone.userData.ctx; const g = x.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#2a2440'); g.addColorStop(1, '#151320'); x.fillStyle = g; x.fillRect(0, 0, 270, 560);
  x.fillStyle = 'rgba(30,28,44,0.95)'; x.beginPath(); x.roundRect(14, 60, 242, 70, 16); x.fill(); x.fillStyle = '#6ac06a'; x.beginPath(); x.arc(44, 95, 18, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 20px Poppins'; x.fillText('noah', 72, 90); x.font = 'bold 14px Poppins'; x.fillStyle = '#c8c4dc'; x.fillText('hey lena, ich hab …', 72, 112);
  x.fillStyle = '#e9e6f2'; x.font = 'bold 54px Poppins'; x.textAlign = 'center'; x.fillText('21:47', 135, 230); x.textAlign = 'left'; phone.userData.tex.needsUpdate = true; }
function phoneInHand(d, buzz = 0, t = 0) { phone.visible = true; d.updateMatrixWorld(true); const a = wpos(d.userData.hands[0]), b = wpos(d.userData.hands[1]); const m = a.clone().add(b).multiplyScalar(0.5); const hp = head(d, 0.05);
  phone.position.copy(m).add(V(0, 0.03, 0)); phone.lookAt(hp); if (buzz) phone.rotateZ(Math.sin(t * 70) * 0.08 * buzz); phone.userData.glow.intensity = 0.55; }
function phonePose(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.75, 0, (i ? -1 : 1) * 0.22); U.elbows[i].rotation.set(-1.25, 0, (i ? 1 : -1) * 0.35); }); U.head.rotation.x = 0.3; d.updateMatrixWorld(true); }

// ---------- Noah, Jonas, Kumpels, Gäste ----------
const noah = makeNoah(person); blush(noah); onHide.push(() => noah.userData.setBlush(0));
// Nils 23.12.: Noah größer als Lena (auch mit Heels) → Skalierung aus den Kopfhöhen
let NS = 1; { place(leB, [0, LIFT, 0], 0, {}, 'neutral', 0); place(noah, [0, 0, 0], 0, {}, 'neutral', 0); const hl = head(leB, 0.36).y, hn = head(noah, 0.36).y; NS = (hl + 0.07) / hn; hideAll(); console.log('Noah-Skalierung', NS.toFixed(3), hl.toFixed(3), hn.toFixed(3)); }
const BIG = 1.1;   // wie F16 (Nils 23.12.: die Jungs sind größer als Lena)
const placeB = (d, ...a) => { place(d, ...a); d.scale.setScalar(BIG); d.updateMatrixWorld(true); return d; };
const placeN = (...a) => { const d = place(noah, ...a); d.scale.setScalar(NS); d.updateMatrixWorld(true); return d; };
const jonas = makeJonas(person); const fr1 = makeFreund(person);
const fr2 = person({ ...NEBEN, frisur: 'buzz', oberteil: 'hemd', shirtFarbe: '#f6f6f2', hautfarbe: 0.45, bauch: 0.05 }); addSmoking(fr2, false, { jacket: '#2a2a30', lapel: [40, 40, 48], sleeve: 0x2a2a30, pants: 0x24242a, bow: 0x1a3a8a });
const noahPhone = makePhone(); noahPhone.scale.setScalar(1.4); { const x = noahPhone.userData.ctx; x.fillStyle = '#231f35'; x.fillRect(0, 0, 270, 560); x.fillStyle = '#e86a9a'; x.beginPath(); x.roundRect(30, 300, 210, 60, 18); x.fill(); x.fillStyle = '#3a3654'; x.beginPath(); x.roundRect(30, 200, 180, 70, 18); x.fill(); noahPhone.userData.tex.needsUpdate = true; } prop(noahPhone);
// Gäste: 4 Mädchen (Kleider), 4 Jungs (Anzüge)
const GIRL = [[0xc8345a, 0x3a2418, 'eng'], [0x2a9a8a, 0xe8c070, 'ball'], [0xf29ac8, 0x6a3a1c, 'tuell'], [0x7a3ab0, 0x1a1210, 'eng']], BOY = [['#3a2a5a', 0x8a1a2a, 'buzz', 0.3], ['#1a1a20', 0x1a1a1a, 'mittelscheitel', 0.6], ['#5a3a22', 0xc8a03a, 'buzz', 0.1], ['#26405a', 0xe8e8e8, 'mittelscheitel', 0.75]];
const guests = [];
GIRL.forEach(([kc, hc, art], i) => { const d = person({ ...NEBEN, frisur: 'ohne', oberteil: 'tshirt', hautfarbe: [0.15, 0.6, 0.05, 0.35][i], bauch: 0.05, schuhe: 'barfuss' }); addHaare(d, { stil: i % 2 ? 'dutt' : 'offen', farbe: hc }); addKleid(d, { art, farbe: kc }); guests.push(d); });
BOY.forEach(([jc, bow, fris, hf], i) => { const d = person({ ...NEBEN, frisur: fris, oberteil: 'hemd', shirtFarbe: '#f6f6f2', hautfarbe: hf, bauch: 0.08 }); addSmoking(d, false, { jacket: jc, lapel: [40, 40, 50], sleeve: new THREE.Color(jc).getHex(), pants: 0x22222a, bow }); guests.push(d); });
// Ring um die Tanzfläche (Mitte A.TANZ = (0, FY, −7,5)), alle schauen zur Mitte
const TZ = A.TANZ.z; const RING = [[-3.1, -5.2], [-2.0, -4.3], [2.2, -4.4], [3.2, -5.4], [-3.4, -9.4], [-1.6, -10.5], [1.9, -10.4], [3.4, -9.0]];
function guestsAt(t, look = [0, TZ], clap = 0) { guests.forEach((d, i) => { const [x, z] = RING[i]; const ry = Math.atan2(look[0] - x, look[1] - z); (i >= 4 ? placeB : place)(d, [AX + x, FY, z], ry, clap > 0 && i % 2 ? { present: true } : {}, ['grin', 'shock', 'smug', 'grin'][i % 4], t + i * 0.3); }); }

// ---------- Fahrrad am Ständer (Brösel im Korb) ----------
const bike = fahrrad(); E.scene.add(bike); bike.rotation.y = -Math.PI / 2; bike.position.set(AX - 5.8, GY, 6.0); bike.updateMatrixWorld(true);   // dasselbe mintfarbene Hollandrad wie F14 v2/F16
const KORB = bike.localToWorld(bike.userData.korb.clone().add(V(0, 0.01, 0)));
function catInKorb(t, pose = 'sit', ry = 0.3, eyes = 1) { cat.visible = true; cat.scale.setScalar(0.85); cat.position.copy(KORB); cat.rotation.set(0, ry, 0); cat.userData.pose(pose, t); for (const k of ['eye1', 'eye-1']) cat.userData[k] && cat.userData[k].scale.set(1, eyes, 1); cat.updateMatrixWorld(true); return cat; }
const CATH = () => wpos(cat.userData.head);

// ---------- Mathe-Klassenzimmer → drei Polaroids ----------
const KL = buildKlasse(E, 2000); const noS = person({ ...NOAH, shirtFarbe: '#e8eef8' }); addNoahHaare(noS); freckles(noS);
const KLM = { ...L.SHOP, exp: 0.95, clouds: false, bloom: 0.1 };
const chipsTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#f0c02a'); g.addColorStop(1, '#e8962a'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.fillStyle = '#d8342a'; x.font = 'bold 54px Poppins'; x.textAlign = 'center'; x.fillText('CHIPS', 128, 90); x.font = '80px "Noto Color Emoji"'; x.fillText('🥔', 128, 190); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const chipsBag = () => { const g = new THREE.Group(); g.add(box(0.2, 0.27, 0.05, M({ map: chipsTex, roughness: 0.35, metalness: 0.3 }), 0, 0, 0, 0.02)); return g; };
const POL = []; {
  const sit = (d, i, ry, face) => place(d, [KL.seats[i].x, 0, KL.seats[i].z], ry, { sit: true, seatH: 0.48 }, face, 0.4);
  const C = { pos: V(2000.05, 1.3, -1.9), target: V(2000, 1.12, 0.7), fov: 30, shadow: 3 };
  hideAll(); le.userData.setHood(true); sit(le, 0, Math.PI, 'neutral'); sit(noS, 1, Math.PI, 'grin'); POL.push(K.shot(C, KLM));
  hideAll(); sit(le, 0, Math.PI + 0.45, 'grin'); const n = sit(noS, 1, Math.PI - 0.55, 'grin'); n.userData.arms[1].rotation.set(-1.25, 0, -0.55); n.userData.elbows[1].rotation.set(-0.5, 0, 0); n.updateMatrixWorld(true);
  const cb = chipsBag(); E.scene.add(cb); cb.position.copy(wpos(n.userData.hands[1])).add(V(0, 0.05, 0)); cb.rotation.set(0, Math.PI + 0.3, 0.3); POL.push(K.shot(C, KLM)); E.scene.remove(cb);
  hideAll(); sit(le, 0, Math.PI, 'smug'); const n2 = sit(noS, 1, Math.PI - 0.7, 'grin'); n2.userData.head.rotation.y = -0.35; n2.updateMatrixWorld(true); POL.push(K.shot({ pos: V(2000.15, 1.3, -1.6), target: V(2000, 1.15, 0.7), fov: 28, shadow: 3 }, KLM)); hideAll(); }
function hearts(x, cx, cy, k, sc = 1) { if (k <= 0) return; x.save(); x.scale(s, s); x.font = `${Math.round(64 * sc)}px "Noto Color Emoji"`; x.textAlign = 'center'; for (let i = 0; i < 5; i++) { const a = i * 1.26 + k * 2, r = 150 * sc; x.globalAlpha = Math.min(1, k * 3) * (0.6 + 0.4 * Math.sin(k * 6 + i)); x.fillText('❤️', cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.6 - k * 40); } x.restore(); }

// ---------- 2D-Helfer ----------
function bigLabel(x, text, at, k, col = '#fff', bg = 'rgba(14,16,24,0.85)', px = 54) { if (k <= 0) return; const e = Math.min(1, k / 0.2); x.save(); x.scale(s, s); x.translate(at[0], at[1]); x.scale(0.7 + 0.3 * ease(e), 0.7 + 0.3 * ease(e)); x.globalAlpha = e; x.font = F('bold', px); const ww = x.measureText(text).width + 70; panel(x, -ww / 2, -px + 2, ww, px * 2 - 4, 30, bg); txt(x, text, 0, px * 0.37, { px, align: 'center', col }); x.restore(); }
function bubble(x, text, at, k, px = 64) { if (k <= 0) return; const e = Math.min(1, k / 0.2); x.save(); x.scale(s, s); x.translate(at[0], at[1]); x.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e); x.globalAlpha = e; x.font = F('bold', px); const ww = x.measureText(text).width + 70; x.fillStyle = '#fff'; x.strokeStyle = '#1a1a24'; x.lineWidth = 6; x.beginPath(); x.roundRect(-ww / 2, -60, ww, 110, 40); x.fill(); x.stroke(); txt(x, text, 0, 18, { px, align: 'center', col: '#1a1a24' }); x.restore(); }
function floaters(x, p, t, list, k = 1, rad = 170) { if (!p || k <= 0) return; x.save(); x.globalAlpha = Math.min(1, k * 3); list.forEach((e, i) => { const a = i * 2.39 + t * 0.6; const r = rad * s * (0.55 + 0.45 * Math.sin(i * 1.7 + t * 0.8)); const px = p[0] + Math.cos(a) * r, py = p[1] + Math.sin(a) * r * 0.8 - ((t * 40 + i * 30) % 60) * s;
  x.font = `${Math.round(64 * s)}px "Noto Color Emoji"`; x.textAlign = 'center'; x.fillText(e, px, py); }); x.restore(); }
const fin = (t, t0 = 0) => x => HUD.badge(x, s, '🎓 FINALE', since(t, t0, 0.2), HUD.COL.pink);
function flashV(t) { return x => { HUD.badge(x, s, '⏪ VOR 5 MINUTEN', 1, HUD.COL.lila); x.fillStyle = 'rgba(60,40,90,0.16)'; x.fillRect(0, 0, W, H); }; }
function flashM(t) { return x => { HUD.badge(x, s, '⏪ MATHE · KLASSE 10–12', 1, HUD.COL.lila); }; }
function faceCam(d, k, dist0, dist1, side = 0.0, up = 0.0, fov = 40, y = 0.15) { const m = wpos(d.userData.head, [0, y, 0.14]); const n = wpos(d.userData.head, [0, y, 1]).sub(wpos(d.userData.head, [0, y, 0])).normalize(); const sideV = V(n.z, 0, -n.x);
  const p0 = m.clone().addScaledVector(n, dist0).addScaledVector(sideV, side).add(V(0, up, 0)), p1 = m.clone().addScaledVector(n, dist1).addScaledVector(sideV, side * 0.9).add(V(0, up, 0)); return { pos: p0.lerp(p1, ease(k)), target: m.clone(), fov, shadow: 2 }; }
function hipsHands(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(0.1, 0, (i ? -1 : 1) * 0.75); U.elbows[i].rotation.set(-1.5, (i ? 1 : -1) * 0.2, 0); }); d.updateMatrixWorld(true); }
function wipeTears(d) { const U = d.userData; U.arms[0].rotation.set(-2.3, 0.2, 0.55); U.elbows[0].rotation.set(-2.05, 0, 0); d.updateMatrixWorld(true); }

// ---------- Walzer (wie F10) ----------
function holdPose(d, lead = false) { const U = d.userData; U.arms[0].rotation.set(-0.95, 0, 0.6); U.elbows[0].rotation.set(-1.25, 0, 0.2); U.arms[1].rotation.set(-0.85, 0, -0.3); U.elbows[1].rotation.set(lead ? -1.0 : -0.8, 0, 0); d.updateMatrixWorld(true); }
const WA3 = (t, o = 0) => Math.PI / 2 + 0.2 + o + 0.22 * Math.sin(t * 2.4);
function waltz(c, r, a, i) { const s2 = i ? -1 : 1; const p = [c[0] + s2 * r * Math.sin(a), c[1], c[2] + s2 * r * Math.cos(a)]; const ry = Math.atan2(-s2 * Math.sin(a), -s2 * Math.cos(a)); return { p, ry }; }
const stepBob = (t, f = 3) => Math.abs(Math.sin(t * Math.PI * f / 2)) * 0.03;
function tanzPaar(t, a0 = 0, faceL = 'grin', faceN = 'grin', r = 0.33, c = [0, TZ], spin = 0) { const a = WA3(t, a0) + spin; const C = [c[0], 0, c[1]]; const A0 = waltz(C, r, a, 0), B0 = waltz(C, r, a, 1);
  const dl = lena([A0.p[0], FY + stepBob(t), A0.p[2]], A0.ry, { walk: t * 4.5, amp: 0.14 }, faceL, t, 0.35); holdPose(dl);
  const dn = placeN([AX + B0.p[0], FY + stepBob(t + 0.3), B0.p[2]], B0.ry, { walk: t * 4.5 + 1, amp: 0.14 }, faceN, t); holdPose(dn, true); return { dl, dn }; }

// ---------- Jonas mit Glas ----------
const glas = prop(punschGlas(true)); const scherb = prop(shards(16, 7));
const JP = [3.6, -3.6], JRY = Math.atan2(0 - 3.6, TZ + 3.6);   // Jonas am Rand der Tanzfläche, schaut zur Mitte
function jonasAt(t, face = 'smug', glassK = -1) { const d = placeB(jonas, [AX + JP[0], FY, JP[1]], JRY, {}, face, t); const U = d.userData; U.arms[0].rotation.set(-1.2, 0, 0.3); U.elbows[0].rotation.set(-0.9, 0, 0); d.updateMatrixWorld(true);
  const hp = wpos(U.hands[0], [0, -0.05, 0.02]); E.scene.add(glas); glas.visible = true; glas.rotation.set(0, 0, 0);
  if (glassK < 0) { glas.position.copy(hp).add(V(0, 0.0, 0)); }
  else { const f = clamp(glassK); const yy = hp.y - (hp.y - FY) * f * f; glas.position.set(hp.x + 0.05 * f, yy, hp.z + 0.08 * f); glas.rotation.set(1.4 * f, 0, 0.9 * f); glas.visible = f < 1; }
  const bk = [-Math.sin(JRY), -Math.cos(JRY)], sd = [Math.cos(JRY), -Math.sin(JRY)]; placeB(fr1, [AX + JP[0] + bk[0] * 0.65 + sd[0] * 0.55, FY, JP[1] + bk[1] * 0.65 + sd[1] * 0.55], JRY, {}, 'shock', t + 1); placeB(fr2, [AX + JP[0] + bk[0] * 0.7 - sd[0] * 0.55, FY, JP[1] + bk[1] * 0.7 - sd[1] * 0.55], JRY, {}, 'shock', t + 2); return d; }
const FLOORJ = () => wpos(jonas.userData.hands[0]);

// ---------- Vorher/Nachher ----------
let vnA = null, vnB = null;
function vnShots() { if (vnA) return; R(); const d0 = place(le, [0.15, 0, 0.35], 0, {}, 'angst', 0); le.userData.setHood(true); vnA = K.shot({ pos: V(0.15, 1.0, 3.7), target: V(0.15, 0.88, 0.35), fov: 44, shadow: 4 }, NIGHT); hideAll();
  inn(); tanzPaar(0.8, 0.0, 'grin', 'grin'); guestsAt(0.8); vnB = K.shot({ pos: w(0.6, FY + 1.25, TZ + 4.2), target: w(0, FY + 0.95, TZ), fov: 44, shadow: 6 }, IN); hideAll(); }

// ---------- Shots (35 Sätze) ----------
const SH = [];
const Ws = (i, word, k = 0) => { let c = 0; for (const ww of K.SN[i].words) if (ww.w.toLowerCase().replace(/[^a-zäöüß-]/g, '') === word) { if (c === k) return ww.start; c++; } return K.SN[i].start; };
const LV = [0.25, CY, 3.4];   // Lena vor der Aula (roter Teppich)
// 0–2: Lena weinend vor der Aula
SH[0] = [(k, t) => { out(); const d = lena(LV, -0.15, {}, 'sad', t, 0.35 + 0.15 * k); d.userData.head.rotation.x = 0.18; d.updateMatrixWorld(true); catInKorb(t);
  return { c: camA([0.2, 1.45, 6.6], [0.22, 1.45, 6.1], [0.15, 1.5, 2.6], [0.18, 1.5, 2.6], k, 46, 6), mode: OUT, draw: fin(t) }; }];
SH[1] = [(k, t) => { out(); const d = lena(LV, -0.1, {}, 'sad', t, 0.5 + 0.1 * k); catInKorb(t);
  return { c: camA([1.6, 1.0, 9.2], [1.4, 1.05, 8.6], [0.1, 1.9, 1.5], [0.1, 1.85, 1.5], k, 54, 7), mode: OUT, draw: x => { fin(t)(x); HUD.arrowLabel(x, s, '👗 BALLKLEID', proj(wpos(d.userData.torso, [0.12, -0.1, 0.2])), [760, 1560], since(t, Wt('ballkleid') - 0.1, 0.25)); HUD.arrowLabel(x, s, '🏫 AULA', proj(w(0, 3.9, 2.0)), [300, 470], since(t, Wt('aula') - 0.1, 0.25)); } }; }];
SH[2] = [(k, t) => { out(); const d = lena(LV, 0.0, {}, 'sad', t, 0.7 + 0.1 * k); d.userData.head.rotation.x = 0.12 + 0.04 * Math.sin(t * 9); d.updateMatrixWorld(true);
  return { c: faceCam(d, k, 0.95, 0.8, 0.1, 0.0, 40, 0.12), mode: OUT, draw: fin(t) }; }];
// 3–4: Ihr habt kommentiert: Gehen.
const KO = t => K.KOMM(t, S(3) + 0.1, 'broesel.fanclub', 'GEHEN!!! der hat sie nicht verdient 😤 lena ist zu gut für ihn', '6.204', '· Folge 16');
SH[3] = [(k, t) => { out(); lena(LV, 0.2, {}, 'sad', t, 0.8); return { c: camA([0.0, 1.55, 6.0], [0.05, 1.55, 5.7], [0.25, 1.6, 2.6], [0.25, 1.6, 2.6], k, 46, 6), mode: OUT, draw: x => { KO(t)(x); fin(t)(x); } }; }];
SH[4] = [(k, t) => { out(); const d = lena(LV, 0.2 + 0.6 * ease(k), {}, 'angst', t, 0.8); return { c: faceCam(d, k, 1.25, 1.1, -0.2, 0.0, 42, 0.1), mode: OUT, draw: x => { fin(t)(x); bigLabel(x, '🚪 GEHEN', [540, 400], since(t, S(4) - 0.05, 0.25), '#ff4d4d'); } }; }];
// 5: Rückblick: hinter der Säule – Jonas lacht mit den Kumpels über die Wette
SH[5] = [(k, t) => { inn(); const H0 = A.HINTER; placeB(jonas, [AX + H0.x, FY, H0.z], -0.75, { present: true }, 'grin', t); placeB(fr1, [AX + H0.x + 0.95, FY, H0.z - 0.25], -1.25, {}, 'grin', t + 1); placeB(fr2, [AX + H0.x + 0.55, FY, H0.z - 0.95], -0.6, {}, 'grin', t + 2);
  [jonas, fr1, fr2].forEach((d, i) => { d.userData.head.rotation.x = -0.15 + 0.06 * Math.sin(t * 14 + i); d.updateMatrixWorld(true); });
  return { c: camA([5.0, FY + 1.55, -6.2], [5.15, FY + 1.55, -6.5], [7.05, FY + 1.5, -9.0], [7.05, FY + 1.5, -9.0], k, 46, 4), mode: IN, draw: x => { flashV(t)(x); bigLabel(x, '🏀 NUR WEGEN EINER WETTE', [540, 1590], since(t, Ws(5, 'wette') - 0.1, 0.25), '#ff4d4d'); bubble(x, 'HAHAHA 😂', [700, 420], since(t, S(5) + 0.2, 0.2), 50); } }; }];
// 6: Lena läuft raus auf den Schulhof
SH[6] = [(k, t) => { out(); const p = [0.0 - 1.9 * k, GY, 3.0 + 1.6 * k]; const d = lena(p, -0.9, { walk: t * 7, amp: 0.4 }, 'sad', t, 0.85); catInKorb(t, 'sit', 0.9);
  return { c: camA([-2.2, 1.6, 10.5], [-2.4, 1.6, 10.2], [-0.8, 1.1, 3.8], [-1.6, 1.1, 4.4], k, 50, 7), mode: OUT, draw: x => HUD.arrowLabel(x, s, 'SCHULHOF 🌙', proj(w(-4, 0.4, 8)), [300, 1560], since(t, Wt('schulhof') - 0.1, 0.25)) }; }];
// 7: Wimperntusche läuft
SH[7] = [(k, t) => { out(); const d = lena([-2.2, GY, 4.8], -0.6, {}, 'sad', t, 0.9 + 0.1 * k); const eye = wpos(d.userData.eyes[1], [0, -0.06, 0.03]);
  return { c: faceCam(d, k, 0.85, 0.7, -0.15, 0.0, 38, 0.1), mode: OUT, draw: x => { HUD.arrowLabel(x, s, '🖤 WIMPERNTUSCHE', proj(eye), [300, 470], since(t, Wt('wimperntusche') - 0.1, 0.25)); bigLabel(x, 'WASSERFEST? NÖ.', [540, 1590], since(t, Wt('gleich') - 0.1, 0.25), '#ffd43b'); } }; }];
// 8: Brösel im Fahrradkorb schaut sie an
SH[8] = [(k, t) => { out(); lena([-4.6, GY, 6.9], -2.2, {}, 'sad', t, 1); catInKorb(t, 'sit', 0.65); const c = CATH();
  return { c: { pos: c.clone().add(V(0.55 - 0.08 * ease(k), 0.05, 0.75 - 0.1 * ease(k))), target: c.clone().add(V(0, -0.08, 0)), fov: 42, shadow: 3 }, mode: OUT, draw: x => HUD.arrowLabel(x, s, 'BRÖSEL 🐈', proj(c.clone().add(V(0, 0.1, 0))), [760, 470], since(t, Wt('brösel') - 0.1, 0.25)) }; }];
// 9–10: Handy vibriert – Nachricht von Noah
const LH = [-4.7, GY, 6.8], LHRY = -2.4;
SH[9] = [(k, t) => { out(); const d = lena(LH, LHRY, { phone: true }, 'shock', t, 1); phonePose(d); phoneInHand(d, 1, t); const pp = wpos(phone);
  return { c: { pos: pp.clone().add(V(0.55, 0.35, -0.3)), target: pp.clone(), fov: 44, shadow: 2 }, mode: OUT, draw: x => { bigLabel(x, '📳 BRRR', [540, 1590], since(t, Wt('vibriert') - 0.1, 0.2), '#ffd43b'); } }; }];
SH[10] = [(k, t) => { out(); const d = lena(LH, LHRY, {}, 'shock', t, 1); phonePose(d); phoneInHand(d, 0, t);
  return { c: faceCam(d, k, 1.1, 0.95, 0.35, 0.0, 42, 0.05), mode: OUT, draw: x => { dim(0.2)(x); notifBanner(x, s, since(t, S(10) - 0.05, 0.3), 'noah 🥔', 'hey lena, ich hab gehofft …'); bigLabel(x, 'NOAH?! 🤔', [540, 1590], since(t, Ws(10, 'noah') - 0.05, 0.25), '#3ddc84'); } }; }];
// 11–13: Mathe-Polaroids
const POLC = ['mathe, 3 jahre 📐', 'halbe chips 🥔', 'auch mit kapuze ❤️'];
for (let i = 0; i < 3; i++) SH[11 + i] = [(k, t) => { hideAll(); return { c: { pos: V(2000, 1.1, -0.8), target: V(2000, 1.0, 0.7), fov: 44, shadow: 3 }, mode: KLM, draw: x => { K.karo(x);
    for (let j = 0; j <= i; j++) HUD.polaroid(x, s, W, H, POL[j], POLC[j], j < i ? 1 : since(t, S(11 + i) - 0.05, 0.4), { y: 840 + (j - i) * 24, x: 540 + (j - i) * 30, rot: [-0.06, 0.05, -0.03][j] });
    flashM(t)(x); if (i === 2) hearts(x, 540, 640, since(t, Ws(13, 'kapuze') - 0.1, 0.5)); if (i === 0) bigLabel(x, '🧑 NOAH', [540, 1460], since(t, S(11), 0.25), '#3ddc84'); } }; }];
// 14–17: Er schreibt … (Chat)
const MSG = () => [{ text: 'hey lena, ich hab gehofft, dass du kommst', k: 1 }];
function chatShot(i, msgs) { return (k, t) => { out(); const d = lena(LH, LHRY, {}, i < 17 ? 'neutral' : 'grin', t, 1); phonePose(d); phoneInHand(d, 0, t);
  return { c: camA([-5.85, 1.75, 5.5], [-5.78, 1.73, 5.58], [-4.7, 1.42, 6.8], [-4.7, 1.42, 6.8], k, 46, 4), mode: OUT, draw: x => { dim(0.45)(x); chatUI(x, s, 1, { msgs: msgs(t), y: 1090, sc: 0.72 }); } }; }; }
SH[14] = [chatShot(14, t => [])];
SH[15] = [chatShot(15, t => [{ text: 'hey lena, ich hab gehofft, dass du kommst', k: since(t, S(15) - 0.05, 0.5) }])];
SH[16] = [chatShot(16, t => [{ text: 'hey lena, ich hab gehofft, dass du kommst' }, { text: 'ich wollte dich schon die ganze zeit fragen, ob du mit mir tanzt', k: since(t, S(16) - 0.05, 0.5) }])];
SH[17] = [chatShot(17, t => [{ text: 'hey lena, ich hab gehofft, dass du kommst' }, { text: 'ich wollte dich schon die ganze zeit fragen, ob du mit mir tanzt' }, { text: '❤️❤️❤️🥔', big: true, k: since(t, Ws(17, 'drei') - 0.1, 0.5) }])];
// 18–19: Brösel miaut: Na los.
SH[18] = [(k, t) => { out(); catInKorb(t, 'sit', 0.25); const hd = cat.userData.head; hd.rotation.x = 0.35 - 0.25 * Math.max(0, Math.sin((t - S(18)) * 6)); cat.updateMatrixWorld(true); const c = CATH();
  return { c: { pos: c.clone().add(V(0.25, 0.02, 0.55 - 0.06 * ease(k))), target: c.clone().add(V(0, -0.04, 0)), fov: 40, shadow: 2 }, mode: OUT, draw: x => bubble(x, 'MIAU! 😼', [540, 420], since(t, Wt('miaut') - 0.05, 0.2), 64) }; }];
SH[19] = [(k, t) => { out(); catInKorb(t, 'sit', 0.25); cat.userData.head.rotation.set(0.2, 0.25, 0.15); cat.updateMatrixWorld(true); const c = CATH();
  return { c: { pos: c.clone().add(V(0.2, 0.0, 0.42)), target: c.clone().add(V(0, -0.03, 0)), fov: 40, shadow: 2 }, mode: OUT, draw: x => bubble(x, 'NA LOS! 👉', [540, 420], since(t, S(19) - 0.05, 0.2), 70) }; }];
// 20: Lena schaut hoch
SH[20] = [(k, t) => { out(); const d = lena(LH, LHRY + 0.5 * ease(k), {}, 'shock', t, 1); phonePose(d); d.userData.head.rotation.x = 0.3 - 0.45 * ease(clamp(k * 1.6)); d.updateMatrixWorld(true); phoneInHand(d, 0, t);
  return { c: faceCam(d, 0, 1.05, 1.05, 0.3, -0.05, 42, 0.05), mode: OUT }; }];
// 21–22: Noah an der Wand mit Handy, wird knallrot
const NP = [4.8, GY, 0.95];
function noahWand(t, face = 'neutral', redK = 0) { const d = placeN([AX + NP[0], NP[1], NP[2]], -0.45, { phone: true }, face, t); d.rotation.x = -0.05; d.updateMatrixWorld(true); const U = d.userData; U.hands[1].add(noahPhone); noahPhone.visible = true; noahPhone.position.set(0, -0.08, 0.05); noahPhone.rotation.set(-0.4, Math.PI, 0); noahPhone.userData.glow.intensity = 0.45; d.updateMatrixWorld(true); U.setBlush(redK); return d; }
SH[21] = [(k, t) => { out(); const d = noahWand(t, 'neutral'); lena([-1.2, GY, 7.6], -2.6, {}, 'shock', t, 1);
  return { c: camA([5.7, 1.6, 6.1], [5.65, 1.6, 5.8], [4.75, 1.25, 1.0], [4.75, 1.3, 1.0], k, 44, 6), mode: OUT, draw: x => { HUD.arrowLabel(x, s, 'NOAH 📱', proj(head(d, 0.3)), [760, 470], since(t, Ws(21, 'noah') - 0.1, 0.25)); } }; }];
SH[22] = [(k, t) => { out(); const rk = ease(clamp((t - S(22) - 0.25) / 0.6)); const d = noahWand(t, rk > 0.3 ? 'grin' : 'neutral', rk); d.userData.head.rotation.x = 0.15 * rk; d.updateMatrixWorld(true);
  return { c: faceCam(d, k, 1.0, 0.85, 0.15, 0.0, 40, 0.1), mode: OUT, draw: x => bigLabel(x, '🍅 KNALLROT', [540, 1590], since(t, Wt('knallrot') - 0.05, 0.25), '#ff4d4d') }; }];
// 23–25: Lena geht zu ihm: „Ich hab deine Nachricht gelesen. Und ja.“
SH[23] = [(k, t) => { out(); noahWand(t, 'shock', 0.8); const p = [1.2 + 2.3 * k, GY, 3.6 - 1.5 * k]; lena(p, 0.95 - 0.35 * k + Math.PI, { walk: t * 6, amp: 0.35 }, 'neutral', t, 1);
  return { c: camA([2.0, 1.55, 6.6], [2.4, 1.55, 6.2], [3.2, 1.2, 2.4], [4.0, 1.2, 1.6], k, 50, 6), mode: OUT }; }];
const LN = [4.15, GY, 1.75];
SH[24] = [(k, t) => { out(); noahWand(t, 'shock', 0.85); const d = lena(LN, Math.PI - 0.9, {}, 'grin', t, 1);
  return { c: faceCam(d, k, 1.05, 0.9, -0.3, 0.0, 42, 0.08), mode: OUT, draw: x => bigLabel(x, '💬 GELESEN', [540, 1590], since(t, Ws(24, 'gelesen') - 0.1, 0.25), '#5ab0ff') }; }];
SH[25] = [(k, t) => { out(); const d0 = noahWand(t, 'grin', 0.9); const d = lena(LN, Math.PI - 0.9, {}, 'grin', t, 1); K.glitter(d, t, 0.1);
  return { c: camA([6.6, 1.5, 3.3], [6.4, 1.5, 3.1], [4.45, 1.3, 1.3], [4.45, 1.32, 1.3], k, 54, 5), mode: OUT, draw: x => { bigLabel(x, 'JA ❤️', [540, 400], since(t, Ws(25, 'ja') - 0.05, 0.25), '#ff8ac8', 'rgba(14,16,24,0.85)', 80); hearts(x, 540, 700, since(t, Ws(25, 'ja'), 0.6), 1.1); } }; }];
// 26: Walzer mitten in der Aula, alle schauen zu (2 Einstellungen)
SH[26] = [(k, t) => { inn(); const { dl } = tanzPaar(t, 0); guestsAt(t); K.glitter(dl, t, 0.1);
    return { c: camA([0.2, FY + 2.6, TZ + 6.6], [0.0, FY + 2.3, TZ + 5.8], [0, FY + 0.9, TZ], [0, FY + 0.95, TZ], k, 50, 8), mode: IN, draw: x => bigLabel(x, '💃 WALZER', [540, 1590], since(t, Wt('walzer') - 0.1, 0.25), '#ff8ac8') }; },
  (k, t) => { inn(); tanzPaar(t, 0); guestsAt(t); const g = guests[1];
    return { c: camA([-1.0, FY + 1.75, TZ + 4.6], [-0.8, FY + 1.75, TZ + 4.3], [0, FY + 1.0, TZ], [0, FY + 1.0, TZ], k, 50, 6), mode: IN, draw: x => bigLabel(x, '👀 ALLE SCHAUEN ZU', [540, 400], since(t, Ws(26, 'alle') - 0.1, 0.25), '#ffd43b') }; }];
// 27: kein einziger Tritt auf den Fuß (Füße)
SH[27] = [(k, t) => { inn(); const { dl, dn } = tanzPaar(t, 0.3); guestsAt(t); const f = dl.position.clone().add(dn.position).multiplyScalar(0.5); f.y = FY + 0.12;
  return { c: camA([1.3, FY + 0.5, TZ + 2.7 - 0.2 * ease(k)], [1.3, FY + 0.5, TZ + 2.5], [0, FY + 0.45, TZ], [0, FY + 0.45, TZ], k, 54, 5), mode: IN, draw: x => { K.counter(x, 'TRITTE AUF FÜSSE', '0', since(t, Wt('kein') - 0.1, 0.2), 330); HUD.arrowLabel(x, s, '👠 SITZT', proj(f), [300, 1560], since(t, Wt('fuß') - 0.15, 0.25)); } }; }];
// 28–29: Jonas schaut zu – und lässt sein zweites Glas fallen
SH[28] = [(k, t) => { inn(); tanzPaar(t, 0); guestsAt(t); const d = jonasAt(t, 'neutral');
  return { c: faceCam(d, k, 1.25, 1.05, -0.2, 0.0, 42, 0.1), mode: IN }; }];
SH[29] = [(k, t) => { inn(); tanzPaar(t, 0); guestsAt(t); const d = jonasAt(t, 'shock'); d.userData.setMouthOpen(1); return { c: faceCam(d, k, 1.2, 1.1, 0.2, 0.0, 42, 0.1), mode: IN }; },
  (k, t) => { inn(); const tf = Ws(29, 'glas') - 0.2; const gk = clamp((t - tf) / 0.45); const d = jonasAt(t, 'shock', gk); d.userData.setMouthOpen(1); const hp = FLOORJ(); const fp = V(hp.x + 0.05, FY, hp.z + 0.08);
    E.scene.add(scherb); scherb.visible = gk >= 1; scherb.position.copy(fp); scherb.userData.set(clamp((t - tf - 0.45) / 0.35));
    const fw = V(Math.sin(JRY), 0, Math.cos(JRY)); return { c: { pos: fp.clone().addScaledVector(fw, 2.6).add(V(0, 0.9, 0)).addScaledVector(V(fw.z, 0, -fw.x), 0.3), target: fp.clone().add(V(0, 0.75, 0)), fov: 54, shadow: 3 }, mode: IN, draw: x => { bigLabel(x, '💥 GLAS NR. 2', [540, 1590], since(t, tf + 0.45, 0.2), '#ff4d4d'); if (gk >= 1) bubble(x, '*KLIRR*', [700, 420], since(t, tf + 0.45, 0.2), 54); } }; }];
// 30: Vor vierzehn Tagen hat Lena noch im Hoodie gelebt (Vorher/Nachher-Wisch)
SH[30] = [(k, t) => { vnShots(); inn(); tanzPaar(t, 0); guestsAt(t); const wk = clamp((t - Ws(30, 'im') + 0.1) / 0.5);
  return { c: { pos: w(0.6, FY + 1.25, TZ + 4.2), target: w(0, FY + 0.95, TZ), fov: 44, shadow: 6 }, mode: IN, draw: x => { x.drawImage(vnA, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(vnB, 0, 0); x.restore(); x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); }
    HUD.badge(x, s, wk < 0.5 ? 'TAG 1' : 'HEUTE', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); } }; }];
// 31: schönster Abend ihres Lebens + Regler
SH[31] = [(k, t) => { inn(); const { dl } = tanzPaar(t, 0, 'grin', 'grin', 0.33, [0, TZ], 0.6 * k); guestsAt(t, [0, TZ], 1); K.glitter(dl, t, 0.14);
  return { c: camA([1.8, FY + 1.5, TZ + 3.6], [1.2, FY + 1.6, TZ + 3.0], [0, FY + 1.25, TZ], [0, FY + 1.3, TZ], k, 46, 5), mode: IN, draw: x => HUD.chadMeter(x, s, 99, 100, clamp(k * 1.2), { y: 330, titel: 'STAND NACH 14 TAGEN', links: 'HOODIE-GOBLIN', rechts: 'BALLKÖNIGIN', emos: ['🧌', '😬', '🙂', '👑'] }) }; }];
// 32–34: Und Brösel? – Begleitung gefunden: die Katze vom Hausmeister (Vordach)
SH[32] = [(k, t) => { out(); const k0 = bike.userData.KORB; const c = KORB.clone();
  return { c: { pos: c.clone().add(V(0.6, 0.35, 1.1 - 0.15 * ease(k))), target: c.clone().add(V(0, -0.05, 0)), fov: 42, shadow: 3 }, mode: OUT, draw: x => bigLabel(x, 'LEER? 🤔', [540, 400], since(t, S(32) + 0.1, 0.2), '#ffd43b') }; }];
const VD = A.VORDACH;
function catsRoof(t, lean = 0) { for (const [c, dx, ry] of [[cat, -0.2, 0.3], [mieze, 0.2, -0.3]]) { c.visible = true; c.position.set(AX + 2.72 + dx * 0.85, VD.y, 2.5); c.rotation.set(0, ry, 0); c.userData.pose('sit', t); c.userData.head.rotation.z = (c === cat ? -1 : 1) * 0.18 * lean; c.updateMatrixWorld(true); } mieze.scale.setScalar(0.88); cat.scale.setScalar(0.95); }
SH[33] = [(k, t) => { out(); catsRoof(t, 0);
  return { c: camA([3.9, 1.7, 7.6], [3.8, 2.3, 7.2], [1.8, 1.4, 1.5], [2.72, 3.75, 2.5], k, 46, 6), mode: OUT, draw: x => HUD.arrowLabel(x, s, 'BRÖSEL 🐈', proj(w(2.55, VD.y + 0.42, 2.5)), [300, 470], since(t, Ws(33, 'begleitung') - 0.2, 0.25)) }; }];
SH[34] = [(k, t) => { out(); catsRoof(t, ease(clamp(k * 1.5))); const m = w(2.72, VD.y + 0.28, 2.5);
  return { c: { pos: m.clone().add(V(0.15, 0.02, 1.6 - 0.25 * ease(k))), target: m.clone(), fov: 40, shadow: 3 }, mode: OUT,
    draw: x => { HUD.arrowLabel(x, s, 'MIEZE 🎀', proj(m.clone().add(V(0.22, 0.2, 0))), [760, 470], since(t, Ws(34, 'katze') - 0.1, 0.25)); floaters(x, proj(m.clone().add(V(0, 0.25, 0))), t, ['❤️', '💕', '❤️', '✨', '💕'], since(t, Ws(34, 'hausmeister') - 0.2, 0.3), 200); } }; }];

K.finish(SH, { KEY: { lena: 'pink', ballkleid: 'pink', aula: 'lila', weint: 'blau', kommentiert: 'gelb', gehen: 'rot', jonas: 'blau', wette: 'rot', schulhof: 'lila', wimperntusche: 'lila', brösel: 'gelb', fahrradkorb: 'gelb', handy: 'gelb', vibriert: 'gelb', noah: 'gruen', mathe: 'lila', chips: 'gelb', einzige: 'gruen', kapuze: 'rot',
    tanzt: 'pink', herzen: 'pink', 'chips-emoji': 'gelb', miaut: 'gelb', los: 'gruen', wand: 'lila', knallrot: 'rot', gelesen: 'blau', ja: 'gruen', walzer: 'pink', alle: 'gelb', kein: 'gruen', einziges: 'gruen', fuß: 'gruen', zweites: 'rot', glas: 'rot', fallen: 'rot', '14': 'gelb', hoodie: 'rot', schönsten: 'pink', abend: 'pink', lebens: 'pink', begleitung: 'pink', katze: 'pink', hausmeister: 'gelb' },
  NUM: { vierzehn: '14', drei: '3' }, CAPY: { 14: 0.8, 15: 0.8, 16: 0.8, 17: 0.8 } });
