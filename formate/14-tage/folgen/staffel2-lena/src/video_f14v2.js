// F14 v2 (Nils 23.12. abends): Ende = Spaß-Abstimmung LIMOUSINE / FAHRRAD (Brösel im Korb), Timing f14v2/plan/timeline.json, Brauen aus lena_look.js.
// Staffel 2 „Lena“ – Folge 14: FRISUR (Gewinner Abstimmung 7). Intro (vorher): Hochsteckfrisur-Versuch, 18 Haarklammern in den Haaren und eine in Brösel. Timing f14/plan/timeline.json
// Neu in F14: Kontaktlinsen beim Optiker (optiker.js, OX = 450) – goldene Brille kommt in die Schreibtisch-Schublade; Dutt (haare.js stil 'dutt', von Nils freigegeben), Haarspray-Wolke, Brösel niest; Walzer-Drehung mit Papp-Jonas (jonas.js).
// Lenas Stand zu Beginn (Stand-Kette README): Alltag Hoodie, Brauen 'neu', Augenringe 0 + gerade Haltung (F11), Make-up 'schoen' + slim (F12), Gelnägel (F13), goldene Brille, offene Haare.
// Stand nach F14: keine Brille mehr (Kontaktlinsen, contactShine) + Dutt mit pinker Schleife.
import { initSerie, L, NEBEN, addBun } from './serie.js';
import { glasses, buildOptiker, OX } from './optiker.js';
import { LENA_TAG1, addLena, makeCat, makePhone } from './lena.js';
import { addHaare } from './haare.js';
import { addKleid } from './kleid.js';
import { hairClip, sprayCan } from './laeden.js';
import { addMakeup, contactShine } from './lena_outfit.js';
import { addNails } from './naegel.js';
import { browsOf, cleanUp } from './lena_look.js';
import { makePappJonas } from './jonas.js';
import { comb } from './friseur.js';
import { stretchLimo, fahrrad } from './fahrzeuge.js';
import { panel, txt, rr, F } from './hud.js';
const K = await initSerie(14, { lena: true, tl: '/f14v2/plan/timeline.json' });
const { THREE, E, V, ease, clamp, person, prop, onHide, hideAll, place, proj, wpos, cam, room, S, Wt, since, head, shake, HUD, s, W, H, M, box, sphere, cyl, Z, rng } = K;
const R = (st = {}) => { hideAll(); room({ kakerlake: false, ...st }); };
const dim = (a) => x => { x.fillStyle = `rgba(0,0,0,${a})`; x.fillRect(0, 0, W, H); };
const NIGHT = { ...L.NIGHT, exp: 1.18, hemi: [0x8a96d8, 0x3a2a3a, 1.1] };

// ---------- Rückblende (Tag 1) ----------
const le = addLena(person(LENA_TAG1));
const cat = makeCat(); E.scene.add(cat); onHide.push(() => { cat.visible = false; });
const phone = makePhone(); phone.scale.setScalar(1.5); E.scene.add(phone); onHide.push(() => { phone.visible = false; phone.userData.glow.intensity = 0; });
function lena(p, ry, ps = {}, face = 'neutral', t = 0, hood = true) { le.userData.setHood(hood); return place(le, p, ry, ps, face, t); }
{ const x = phone.userData.ctx; const g = x.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#2a2440'); g.addColorStop(1, '#151320'); x.fillStyle = g; x.fillRect(0, 0, 270, 560);
  x.fillStyle = '#e86a9a'; x.beginPath(); x.roundRect(60, 300, 190, 60, 18); x.fill(); x.fillStyle = '#3a3850'; x.beginPath(); x.roundRect(20, 200, 170, 50, 18); x.fill(); x.fillStyle = '#e9e6f2'; x.fillRect(0, 0, 270, 44); phone.userData.tex.needsUpdate = true; }
const SEAT = [-1.28, 0, -0.55], PH_BED = V(-1.52, 0.635, -0.12);
function phoneOnBed() { phone.visible = true; phone.position.copy(PH_BED); phone.rotation.set(-Math.PI / 2, 0, 0.5); phone.userData.glow.intensity = 0.6; }
function phoneInHand(d) { phone.visible = true; d.updateMatrixWorld(true); const a = wpos(d.userData.hands[0]), b = wpos(d.userData.hands[1]); const m = a.clone().add(b).multiplyScalar(0.5); const hp = head(d, 0.05);
  phone.position.copy(m).add(V(0, 0.03, 0)); phone.lookAt(hp); phone.userData.glow.intensity = 0.55; }
function handsUp(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.75, 0, (i ? -1 : 1) * 0.22); U.elbows[i].rotation.set(-1.25, 0, (i ? 1 : -1) * 0.35); }); d.updateMatrixWorld(true); }
function sitBedD(d, t, face = 'neutral', hands = true) { place(d, SEAT, Math.PI / 2, { sit: true, seatH: 0.6 }, face, t); if (hands) { handsUp(d); d.userData.head.rotation.x = 0.28; d.updateMatrixWorld(true); } return d; }
const sitBed = (t, face = 'neutral', hood = true, hands = true) => { le.userData.setHood(hood); return sitBedD(le, t, face, hands); };
// ---------- 2D: Handy-Chat + Abiball-Karte ----------
function phoneUI(x, k, o = {}) { if (k <= 0) return; const a = ease(Math.min(1, k / 0.25)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, o.y ?? 770 + (1 - a) * 60); const sc = 0.92 + 0.08 * a; x.scale(sc, sc);
  const w = 640, h = 1000, X = -w / 2, Y = -h / 2; x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 40; rr(x, X - 18, Y - 18, w + 36, h + 36, 70); x.fillStyle = '#121218'; x.fill(); x.shadowColor = 'transparent';
  rr(x, X, Y, w, h, 54); const g = x.createLinearGradient(0, Y, 0, Y + h); g.addColorStop(0, '#231f35'); g.addColorStop(1, '#16141f'); x.fillStyle = g; x.fill(); x.save(); rr(x, X, Y, w, h, 54); x.clip();
  txt(x, o.uhr ?? '03:12', X + 60, Y + 52, { px: 28, col: '#e9e6f2' }); txt(x, o.akku ?? '🔋 4 %', X + w - 60, Y + 52, { px: 26, align: 'right', col: o.akkuCol ?? '#ff6a6a' });
  x.fillStyle = '#2c2842'; x.fillRect(X, Y + 74, w, 112); x.fillStyle = '#5ab0ff'; x.beginPath(); x.arc(X + 90, Y + 130, 36, 0, 7); x.fill(); txt(x, 'J', X + 90, Y + 143, { px: 38, align: 'center', col: '#fff' });
  txt(x, 'jonas 🏀', X + 145, Y + 125, { px: 36, col: '#fff' }); txt(x, 'online', X + 145, Y + 162, { px: 24, w: 'bold', col: '#8a88a0' }); txt(x, '‹', X + 32, Y + 145, { px: 54, col: '#c8c4dc' });
  let yb = Y + h - 150; const msgs = (o.msgs || []).slice().reverse();
  for (const m of msgs) { const mk = m.k ?? 1; if (mk <= 0) continue; x.font = F('bold', 34); const lines = []; let cur = ''; for (const wd of m.text.split(' ')) { const tt = cur ? cur + ' ' + wd : wd; if (x.measureText(tt).width > 400) { lines.push(cur); cur = wd; } else cur = tt; } lines.push(cur);
    const bw = Math.max(...lines.map(l => x.measureText(l).width)) + 56, bh = lines.length * 46 + 40 + (m.me ? 26 : 0); const bx = m.me ? X + w - 30 - bw : X + 30; const pop = mk < 1 ? 0.6 + 0.4 * ease(mk / 0.6) + 0.06 * Math.sin(mk * 12) * (1 - mk) : 1;
    x.save(); x.translate(bx + (m.me ? bw : 0), yb); x.scale(pop, pop); x.globalAlpha = Math.min(1, mk * 3); rr(x, m.me ? -bw : 0, -bh, bw, bh, 30); x.fillStyle = m.me ? '#e86a9a' : '#3a3654'; x.fill();
    lines.forEach((l, j) => txt(x, l, (m.me ? -bw : 0) + 28, -bh + 56 + j * 46, { px: 34, col: '#fff' })); if (m.me) txt(x, m.status ?? '✓✓ gesehen', -24, -16, { px: 20, w: 'bold', align: 'right', col: '#bfe8ff' }); x.restore(); yb -= bh + 24; }
  rr(x, X + 24, Y + h - 112, w - 130, 80, 40); x.fillStyle = '#2c2842'; x.fill(); txt(x, o.tippt ?? 'Nachricht …', X + 56, Y + h - 60, { px: 28, w: 'bold', col: o.tippt ? '#e9e6f2' : '#77748c' });
  x.save(); x.translate(X + w - 62, Y + h - 72); x.fillStyle = '#e86a9a'; x.beginPath(); x.arc(0, 0, 40, 0, 7); x.fill(); txt(x, '➤', 2, 14, { px: 40, align: 'center', col: '#fff' }); x.restore();
  x.restore(); x.restore(); }
// Abiball-Karte: „MORGEN!“ statt Tage-Zähler (der Ball ist morgen)
function ballPanel(x, k, o = {}) { if (k <= 0 || k >= 1) return; const a = Math.min(1, k / 0.12) * Math.min(1, (1 - k) / 0.12); const p = ease(Math.min(1, k / 0.18)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, o.y ?? 430); x.rotate(-0.035); x.scale(0.85 + 0.15 * p, 0.85 + 0.15 * p);
  x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 30; rr(x, -440, -170, 880, 340, 34); const g = x.createLinearGradient(-440, -170, 440, 170); g.addColorStop(0, '#2a1640'); g.addColorStop(1, '#5a1a4a'); x.fillStyle = g; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 6; x.strokeStyle = '#e8c86a'; rr(x, -420, -150, 840, 300, 24); x.stroke();
  txt(x, '🎓 ABIBALL 2026', 0, -78, { px: 46, align: 'center', col: '#e8c86a' });
  const pul = 1 + 0.05 * Math.sin(k * 30); x.save(); x.translate(0, 60); x.scale(pul, pul); txt(x, 'MORGEN!', 0, 0, { px: 130, align: 'center', col: '#ff8ac8', stroke: 0 }); x.restore();
  txt(x, 'Dresscode: festlich ✨', 0, 135, { px: 28, w: 'bold', align: 'center', col: '#c8b0e0' }); x.restore(); }
function bigLabel(x, text, at, k, col = '#fff', bg = 'rgba(14,16,24,0.85)', px = 54) { if (k <= 0) return; const e = Math.min(1, k / 0.2); x.save(); x.scale(s, s); x.translate(at[0], at[1]); x.scale(0.7 + 0.3 * ease(e), 0.7 + 0.3 * ease(e)); x.globalAlpha = e; x.font = F('bold', px); const w = x.measureText(text).width + 70; panel(x, -w / 2, -px + 2, w, px * 2 - 4, 30, bg); txt(x, text, 0, px * 0.37, { px, align: 'center', col }); x.restore(); }
function bubble(x, text, at, k, px = 64) { if (k <= 0) return; const e = Math.min(1, k / 0.2); x.save(); x.scale(s, s); x.translate(at[0], at[1]); x.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e); x.globalAlpha = e; x.font = F('bold', px); const w = x.measureText(text).width + 70; x.fillStyle = '#fff'; x.strokeStyle = '#1a1a24'; x.lineWidth = 6; x.beginPath(); x.roundRect(-w / 2, -60, w, 110, 40); x.fill(); x.stroke(); txt(x, text, 0, 18, { px, align: 'center', col: '#1a1a24' }); x.restore(); }
const blurFx = (x, px) => { if (px <= 0.3) return; const c = blurFx.c || (blurFx.c = document.createElement('canvas')); c.width = W; c.height = H; const y = c.getContext('2d'); y.clearRect(0, 0, W, H); y.filter = `blur(${px * s}px)`; y.drawImage(x.canvas, 0, 0); x.clearRect(0, 0, W, H); x.drawImage(c, 0, 0); };

// ---------- Lenas Stand ----------
const goldGlasses = () => { const g = glasses('rund', 0xd4a84a); g.traverse(o => { if (o.isMesh && o.material && !o.material.transparent) { o.material = o.material.clone(); o.material.metalness = 0.9; o.material.roughness = 0.22; o.material.color.set(0xd8ac50); } }); return g; };
const LENA_NEU = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0.29, stink: 0.35 };   // nach Folge 2
const LENA_GLATT = { ...LENA_NEU, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.75 };   // nach Folge 4
const LENA_WEISS = { ...LENA_GLATT, zaehne: 0, fliegen: 0, stink: 0.15 };                       // nach Folge 5
const LENA_BRILLE = { ...LENA_WEISS, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0.25 };   // nach Folge 6
const LENA_BRAUEN = { ...LENA_BRILLE, schuhe: 'sneaker' };                                       // nach Folge 7
const LENA_ALLTAG = { ...LENA_BRAUEN, flecken: 0, stink: 0, augenringe: 0, buckel: 0, muede: 0 };   // nach F8–F13 (Hoodie Alltag, ausgeschlafen, gerade Haltung)
export const LENA_FRISUR = { ...LENA_ALLTAG };   // nach Folge 14 = + Kontaktlinsen (keine Brille, contactShine) + Dutt (addHaare stil 'dutt') – Make-up 'schoen' + slim (F12), Gelnägel (F13) bleiben
function mkLena(st, o = {}) { const d = addLena(person(st), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: o.stil ?? 'offen', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d);
  addMakeup(d); d.userData.makeupSet('schoen'); d.userData.slim(true); addNails(d, 'gel');
  if (o.brille !== false) { const g = goldGlasses(); d.userData.head.add(g); d.userData.gl = g; } else contactShine(d); return d; }
const leC = mkLena(LENA_ALLTAG);                       // Intro: Hochsteckfrisur-Chaos (18 Klammern)
const leO = mkLena(LENA_ALLTAG);                       // offene Haare + goldene Brille (Probleme, Optiker)
const leL = mkLena(LENA_ALLTAG, { brille: false });    // Kontaktlinsen, noch offene Haare
const leD = mkLena(LENA_FRISUR, { stil: 'dutt', brille: false });   // Endstand: Dutt + Kontaktlinsen
const GL0 = leO.userData.gl.position.clone(), GR0 = leO.userData.gl.rotation.clone();
onHide.push(() => { leO.userData.gl.position.copy(GL0); leO.userData.gl.rotation.copy(GR0); leO.userData.gl.visible = true; [leC, leO, leL, leD].forEach(d => { d.userData.haare.rotation.set(0, 0, 0); d.userData.eyes.forEach(e => e.scale.set(1, 1, 1)); }); });

// Hochsteckfrisur-Versuch: schiefer Knubbel oben + 18 Haarklammern kreuz und quer
const HC = V(0, 0.165, -0.008);
const clipM = M({ color: 0x222226, roughness: 0.35, metalness: 0.6 });
function clipAt(parent, p, n, rot, sc = 1.3) { const c = hairClip(); c.traverse(o => { if (o.isMesh) o.material = clipM; }); c.scale.setScalar(sc); const tz = V(0, 1, 0).cross(n); if (tz.lengthSq() < 1e-4) tz.set(1, 0, 0); tz.normalize().applyAxisAngle(n, rot);
  const xA = V().crossVectors(n, tz).normalize(); const mtx = new THREE.Matrix4().makeBasis(xA, n, tz); c.quaternion.setFromRotationMatrix(mtx); c.rotateX(-0.25); c.position.copy(p); parent.add(c); return c; }
{ const Hd = leC.userData.head; const hm = leC.userData.haare.children[0].material; const r = rng(141); const G = new THREE.Group(); Hd.add(G);
  for (const [x, y, z, rr2] of [[0.05, 0.345, -0.02, 0.07], [0.1, 0.32, -0.07, 0.055], [-0.02, 0.33, -0.09, 0.05], [0.12, 0.27, 0.01, 0.04]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(rr2, 20, 14), hm); b.position.set(x, y, z); b.scale.set(1, 0.75 + r() * 0.3, 0.9); b.rotation.set(r(), r(), r()); b.castShadow = true; G.add(b); }
  // abstehende Strähnen
  for (let i = 0; i < 7; i++) { const a = r() * Math.PI * 2; const st = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.06 + r() * 0.04, 4, 8), hm); const p = V(0.04 + Math.cos(a) * 0.06, 0.34 + r() * 0.04, -0.05 + Math.sin(a) * 0.05); st.position.copy(p); st.rotation.set(Math.cos(a) * 1.1, 0, -Math.sin(a) * 1.1 + 0.4); G.add(st); }
  let n = 0; while (n < 18) { const th = Math.acos(1 - r() * 1.3), ph = r() * Math.PI * 2; const dir = V(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)); if (dir.z > 0.45 && dir.y < 0.7) continue; if (dir.y < 0.05) continue;
    const p = HC.clone().add(V(dir.x * 0.188, dir.y * 0.2, dir.z * 0.192)); clipAt(G, p, dir, r() * Math.PI * 2); n++; }
  leC.userData.clips = G; }
// Klammer in Brösels Fell (am Ohr)
const catClip = (() => { const c = hairClip(0xff5aa0); c.scale.setScalar(2.4); c.position.set(0.055, 0.1, 0.0); c.rotation.set(0.3, 0.4, 1.1); cat.userData.head.add(c); return c; })();
onHide.push(() => { catClip.visible = false; });

// ---------- Helfer ----------
const stamp = (t, word, t0) => x => HUD.fixStamp(x, s, W, H, word, clamp((t - t0) / 1.0));
const tag14 = (t, t0 = 0) => x => HUD.badge(x, s, 'TAG 14', since(t, t0, 0.2), HUD.COL.gruen);
function flashback13(t) { return x => { HUD.badge(x, s, '⏪ VOR 13 TAGEN · 03:12', 1, HUD.COL.lila); x.fillStyle = 'rgba(60,40,90,0.12)'; x.fillRect(0, 0, W, H); }; }
const CLEANR = (licht = 'tag') => R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: licht === 'tag' ? 1 : 0.2, licht });
const DAY = { ...L.DAYROOM, exp: 1.04 };
const EVE = { ...L.EVENING, exp: 1.2 };
const ROOMSTAND = [0.15, 0, 0.35];
const MIRP = [1.55, 0, -1.1];   // vor dem Spiegel (Spiegel an der rechten Wand, x 2,18 / z −1,25)
function faceCam(d, k, dist0, dist1, side = 0.0, up = 0.0, fov = 40, y = 0.15) { const m = wpos(d.userData.head, [0, y, 0.14]); const n = wpos(d.userData.head, [0, y, 1]).sub(wpos(d.userData.head, [0, y, 0])).normalize(); const sideV = V(n.z, 0, -n.x);
  const p0 = m.clone().addScaledVector(n, dist0).addScaledVector(sideV, side).add(V(0, up, 0)), p1 = m.clone().addScaledVector(n, dist1).addScaledVector(sideV, side * 0.9).add(V(0, up, 0)); return { pos: p0.lerp(p1, ease(k)), target: m.clone(), fov, shadow: 2 }; }
const catAt = (p, ry, pose = 'sit', t = 0, grumpy = false) => { cat.visible = true; cat.scale.setScalar(1); cat.position.set(...p); cat.rotation.set(0, ry, 0); cat.userData.pose(pose, t); for (const k of ['eye1', 'eye-1']) cat.userData[k] && cat.userData[k].scale.set(1, grumpy ? 0.45 : 1, 1); cat.updateMatrixWorld(true); return cat; };
function hipsHands(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(0.1, 0, (i ? -1 : 1) * 0.75); U.elbows[i].rotation.set(-1.5, (i ? 1 : -1) * 0.2, 0); }); d.updateMatrixWorld(true); }
function holdUp(d, o, p = [0, -0.07, 0.04], r = [0, 0, 0], arm = [-1.7, 0, 0.45], elb = -1.3, hand = 0) { d.userData.arms[hand].rotation.set(arm[0], arm[1], hand ? -arm[2] : arm[2]); d.userData.elbows[hand].rotation.set(elb, 0, 0); d.userData.hands[hand].add(o); o.position.set(...p); o.rotation.set(...r); o.visible = true; d.updateMatrixWorld(true); return o; }
// Hände am Hinterkopf (Haare machen)
function handsToHead(d, t, w = 0) { const U = d.userData; U.arms.forEach((a, i) => { const sg = i ? -1 : 1; a.rotation.set(-2.55 + 0.12 * Math.sin(t * 7 + i * 2) * w, 0, sg * (0.55 + 0.1 * Math.sin(t * 5 + i) * w)); U.elbows[i].rotation.set(-1.9, 0, 0); }); d.updateMatrixWorld(true); }
const blink = (d, t, t0, dur = 0.22) => { const u = (t - t0) / dur; const sy = u > 0 && u < 1 ? Math.max(0.08, Math.abs(Math.cos(u * Math.PI))) : 1; d.userData.eyes.forEach(e => e.scale.set(1, sy, 1)); };
// Walzer (wie F10)
function holdPose(d) { const U = d.userData; U.arms[0].rotation.set(-0.95, 0, 0.6); U.elbows[0].rotation.set(-1.25, 0, 0.2); U.arms[1].rotation.set(-0.85, 0, -0.3); U.elbows[1].rotation.set(-0.8, 0, 0); d.updateMatrixWorld(true); }
const stepBob = (t, f = 3) => Math.abs(Math.sin(t * Math.PI * f / 2)) * 0.03;
const papp = makePappJonas(K, { height: 1.82 }); prop(papp);
const pappAt = (p, ry, tilt = 0) => { E.scene.add(papp); papp.visible = true; papp.position.set(...p); papp.rotation.set(0, ry, 0); papp.userData.body.rotation.x = tilt; papp.updateMatrixWorld(true); return papp; };
// Drehung im Zimmer: Lena dreht sich unter dem Arm von Papp-Jonas (Papp-Jonas steht, Lena dreht sich vor ihm)
const SPINP = [0.25, 0, 0.55], PAPPP = [0.75, 0, 0.15];

// ---------- Schreibtisch-Schublade (unter der Tischplatte, links) ----------
const DESK = Z.A.desk; const drawer = new THREE.Group(); { const wM = M({ color: 0xf2eeea, roughness: 0.5 }), inM = M({ color: 0xe0d8d0, roughness: 0.8 });
  const car = new THREE.Group(); car.position.set(-0.38, 0, 0); DESK.add(car);   // Korpus unter der Platte (lokal desk), Front bei z ≈ +0,30
  car.add(box(0.5, 0.012, 0.56, wM, 0, 0.6, 0.0)); car.add(box(0.012, 0.13, 0.56, wM, -0.25, 0.665, 0)); car.add(box(0.012, 0.13, 0.56, wM, 0.25, 0.665, 0)); car.add(box(0.5, 0.13, 0.012, wM, 0, 0.665, -0.28));
  drawer.position.set(0, 0, 0); car.add(drawer); const tray = new THREE.Group(); drawer.add(tray);
  tray.add(box(0.46, 0.008, 0.5, inM, 0, 0.612, 0.0)); for (const sx of [-1, 1]) tray.add(box(0.008, 0.09, 0.5, wM, sx * 0.226, 0.655, 0)); tray.add(box(0.46, 0.09, 0.008, wM, 0, 0.655, -0.246));
  tray.add(box(0.49, 0.125, 0.02, wM, 0, 0.664, 0.27, 0.006)); const knob = box(0.12, 0.016, 0.022, M({ color: 0xd8ac50, metalness: 0.85, roughness: 0.25 }), 0, 0.67, 0.292, 0.006); tray.add(knob);
  // Inhalt: Stifte, Zettel, Gummibärchen-Tüte, Ladekabel
  const r = rng(77); for (let i = 0; i < 5; i++) { const p = cyl(0.005, 0.005, 0.14, M({ color: [0xe86a9a, 0x5ab0ff, 0xffd43b, 0x3ddc84, 0x222222][i] }), -0.14 + i * 0.018, 0.622, -0.12 + r() * 0.04, 8); p.rotation.set(Math.PI / 2, 0, 0.2 * (r() - 0.5)); tray.add(p); }
  tray.add(box(0.08, 0.002, 0.08, M({ color: 0xfff27a, roughness: 0.9 }), 0.12, 0.618, -0.13)); const bag = box(0.09, 0.02, 0.12, M({ color: 0xe8443a, roughness: 0.6 }), 0.15, 0.627, 0.05, 0.01); bag.rotation.y = 0.4; tray.add(bag);
  const cab = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.004, 6, 24), M({ color: 0xf6f6f6, roughness: 0.4 })); cab.rotation.x = Math.PI / 2; cab.position.set(-0.05, 0.62, 0.1); tray.add(cab);
  drawer.userData.tray = tray; }
const setDrawer = (o) => { drawer.position.z = 0.3 * o; DESK.updateMatrixWorld(true); };
onHide.push(() => setDrawer(0));
const glDr = new THREE.Group(); { const g = goldGlasses(); g.position.set(0, -0.19, -0.13); glDr.add(g); } prop(glDr);
const drawerWorld = (l) => { DESK.updateMatrixWorld(true); return drawer.localToWorld(V(...l)); };

// ---------- Optiker „Optik Scharfblick“ (x = 450) ----------
const P = buildOptiker(E); const PA = P.A; const ZX = OX;
const SHOP = { ...L.SHOP };
const camP = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => cam([ZX + p0[0], p0[1], p0[2]], [ZX + p1[0], p1[1], p1[2]], [ZX + t0[0], t0[1], t0[2]], [ZX + t1[0], t1[1], t1[2]], k, fov, shadow);
const SEATO = [ZX + 0.4, 0, 1.3];
onHide.push(() => { PA.phoropter && (PA.phoropter.visible = true); });
const opt = person({ ...NEBEN, hautfarbe: 0.35, oberteil: 'tshirt', shirtFarbe: '#1f8a82', haarFarbe: 0xd8b060, haarFarbeFett: 0xd8b060, brille: 'keine', bauch: 0.12 }); addBun(opt, 0xd8b060);
{ const hm = M({ color: 0xd8b060, roughness: 0.7 }); const tail = cyl(0.035, 0.02, 0.22, hm, 0, 0.18, -0.2, 12); tail.rotation.x = 0.35; opt.userData.head.add(tail); const lip = opt.userData.lipU?.material; if (lip) lip.color.set(0xb85a6a); }
const lens = prop((() => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.SphereGeometry(0.03, 24, 10, 0, Math.PI * 2, 0, 0.75), new THREE.MeshPhysicalMaterial({ color: 0x8ad0ff, transparent: true, opacity: 0.7, roughness: 0.05, clearcoat: 1, emissive: 0x2a6a9a, emissiveIntensity: 0.35, side: THREE.DoubleSide })); c.rotation.x = Math.PI / 2; c.scale.set(1, 0.35, 1); g.add(c); return g; })());
const lensCase = prop((() => { const g = new THREE.Group(); const w = M({ color: 0xffffff, roughness: 0.3 }), b = M({ color: 0x5ab0ff, roughness: 0.3 }); g.add(cyl(0.022, 0.022, 0.018, w, -0.026, 0, 0, 20), cyl(0.022, 0.022, 0.018, b, 0.026, 0, 0, 20), box(0.03, 0.014, 0.02, w, 0, 0, 0)); txtLR(g); return g;
  function txtLR(gg) { for (const [x, l] of [[-0.026, 'L'], [0.026, 'R']]) { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const y = c.getContext('2d'); y.fillStyle = '#1a1a24'; y.font = 'bold 48px Poppins'; y.textAlign = 'center'; y.fillText(l, 32, 48); const t = new THREE.CanvasTexture(c); const m = new THREE.Mesh(new THREE.CircleGeometry(0.016, 20), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.0095, 0); gg.add(m); } } })());

// ---------- Haarspray + Wolke ----------
const spray = prop(sprayCan(0xe86aa0));
const mist = new THREE.Group(); E.scene.add(mist); onHide.push(() => { mist.visible = false; }); { const r = rng(9); const mm = new THREE.MeshBasicMaterial({ color: 0xfafcff, transparent: true, opacity: 0.18, depthWrite: false });
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + r() * 0.07, 12, 8), mm); m.userData.o = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1, r()]; mist.add(m); } mist.visible = false; }
function mistAt(c, k, spread = 0.45) { mist.visible = k > 0.01; mist.position.copy(c); mist.children.forEach(m => { const [a, b, cc, ph] = m.userData.o; const f = clamp(k * (0.6 + 0.6 * ph)); m.position.set(a * spread * f, b * spread * 0.7 * f, cc * spread * f); m.scale.setScalar(0.3 + 1.3 * f); }); mist.children[0].material.opacity = 0.09 * Math.min(1, k * 3); }

// ---------- Abstimmung (letzte Vorbereitung): LIMOUSINE / FAHRRAD ----------
// lokale Koordinaten der Abstimmungs-Bühne (x = −300): links Lena + kleine weiße Stretch-Limo, rechts Lena mit Hollandrad, Brösel im Korb
const LIMO_SC = 0.34, LIMO_P = [-1.0, 0, -0.75], LIMO_RY = -2.6, LENA_LP = [-0.33, 0, 0.45], LENA_LRY = 0.15;
const BIKE_SC = 0.8, BIKE_P = [1.0, 0, 0.35], BIKE_RY = -0.75, LENA_RP = [0.62, 0, -0.25], LENA_RRY = -0.6, CAT_SC = 0.9, CAT_RY = -0.35;
const VS = K.voteSet(LENA_FRISUR, null, null, ['#c89a3a', '#3aa08a']); [VS.L, VS.R].forEach(d => { addLena(d, { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'dutt', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); addMakeup(d); d.userData.makeupSet('schoen'); d.userData.slim(true); contactShine(d); addKleid(d, { art: 'ball' }); noCuffs(d); addNails(d, 'gel'); });
// wie F15: Unterarm-Ärmel des Hoodies → Haut (sonst lila Stulpen am Ballkleid)
function noCuffs(d) { const U = d.userData; U.elbows.forEach((e, i) => { const skin = U.arms[i].children.find(c => c.isMesh && c.geometry?.type === 'CapsuleGeometry' && c.material !== U.shirtMat)?.material;
  e.children.forEach(c => { if (!c.isMesh) return; if (c.geometry?.type === 'CylinderGeometry') c.visible = false; else if (c.material === U.shirtMat && skin) c.material = skin; }); }); }
VS.g.children[0].scale.set(1.7, 1.7, 1);
const limo = stretchLimo(); limo.scale.setScalar(LIMO_SC); VS.g.add(limo);
const bike = fahrrad(); bike.scale.setScalar(BIKE_SC); VS.g.add(bike);
function voteProps() { limo.position.set(...LIMO_P); limo.rotation.set(0, LIMO_RY, 0); bike.position.set(...BIKE_P); bike.rotation.set(0, BIKE_RY, 0); VS.g.updateMatrixWorld(true);
  VS.L.position.set(...LENA_LP); VS.L.rotation.y = LENA_LRY; VS.R.position.set(...LENA_RP); VS.R.rotation.y = LENA_RRY; { const U = VS.L.userData; U.arms.forEach((a, i) => { a.rotation.set(i ? -0.35 : 0.05, 0, (i ? -1 : 1) * (i ? 0.6 : 0.12)); U.elbows[i].rotation.set(i ? -0.3 : -0.15, 0, 0); }); } { const U = VS.R.userData; U.arms.forEach((a, i) => { a.rotation.set(i ? 0.05 : -0.3, 0, (i ? -1 : 1) * (i ? 0.12 : 0.4)); U.elbows[i].rotation.set(i ? -0.15 : -0.5, 0, 0); }); } VS.g.updateMatrixWorld(true);
  const kp = bike.localToWorld(bike.userData.korb.clone()); cat.visible = true; cat.scale.setScalar(CAT_SC); cat.position.copy(kp).add(V(0, 0.01, 0)); cat.rotation.set(0, CAT_RY, 0); cat.userData.pose('sit', 0); for (const k of ['eye1', 'eye-1']) cat.userData[k] && cat.userData[k].scale.set(1, 1, 1); cat.updateMatrixWorld(true); }
const VOPTS = [{ wort: 'LIMOUSINE', zeile: 'Ganz groß vorfahren ✨' }, { wort: 'FAHRRAD', zeile: 'Brösel fährt im Korb mit 🐱' }];

const FC13 = [1.3, 0.75];
// ---------- Shots (31 Sätze) ----------
const SH = [];
const Ws = (i, word, k = 0) => { let c = 0; for (const w of K.SN[i].words) if (w.w.toLowerCase().replace(/[^a-zäöüß-]/g, '') === word) { if (c === k) return w.start; c++; } return K.SN[i].start; };
const mirrorLook = (d, t, w = 1) => { handsToHead(d, t, w); };
// 0–3 Intro (vorher): Hochsteckfrisur-Versuch vor dem Spiegel
SH[0] = [(k, t) => { CLEANR(); const d = place(leC, ROOMSTAND, 0.15, {}, 'angst', t); mirrorLook(d, t); catAt([0.8, 0, 0.95], -0.5, 'sit', t, true); catClip.visible = true;
  return { c: cam([0.0, 1.5, 2.6], [0.02, 1.5, 2.35], [0.15, 1.3, 0.35], [0.15, 1.33, 0.35], k, 46, 4), mode: DAY, draw: tag14(t) }; }];
SH[1] = [(k, t) => { CLEANR(); const d = place(leC, ROOMSTAND, 0.15, {}, 'angst', t); mirrorLook(d, t, 0.5); const h = head(d, 0.22); const sideV = wpos(d.userData.head, [-1, 0.22, -0.6]).sub(h).normalize();
  return { c: { pos: h.clone().addScaledVector(sideV, 1.15 - 0.1 * ease(k)).add(V(0, 0.15, 0)), target: h.clone().add(V(0, -0.02, 0)), fov: 40, shadow: 2 }, mode: DAY,
    draw: x => { tag14(t)(x); HUD.arrowLabel(x, s, 'HOCHSTECKFRISUR? 🤔', proj(wpos(d.userData.head, [0.06, 0.36, -0.05])), [540, 420], since(t, Ws(1, 'hochsteckfrisur') - 0.15, 0.25)); } }; }];
SH[2] = [(k, t) => { CLEANR(); const d = place(leC, ROOMSTAND, 0.15, {}, 'shock', t); const h = head(d, 0.2); const back = wpos(d.userData.head, [0, 0.25, -1]).sub(wpos(d.userData.head, [0, 0.25, 0])).normalize();
  const n = Math.min(18, Math.floor(18 * ease(clamp((t - S(2) - 0.2) / 1.4))));
  return { c: { pos: h.clone().addScaledVector(back, 1.05 - 0.1 * ease(k)).add(V(0.15, 0.2, 0)), target: h.clone().add(V(0, 0.02, 0)), fov: 42, shadow: 2 }, mode: DAY,
    draw: x => { K.counter(x, '📎 HAARKLAMMERN', String(n), since(t, S(2) + 0.1, 0.2), 1540); } }; }];
SH[3] = [(k, t) => { CLEANR(); const d = place(leC, ROOMSTAND, 0.15, {}, 'shock', t); const c = catAt([0.8, 0, 0.95], -0.5 + 0.25 * ease(k), 'sit', t, true); catClip.visible = true; const ch = wpos(c.userData.head);
  return { c: { pos: ch.clone().add(V(-0.25, 0.25, 1.05)), target: ch.clone().add(V(0.02, -0.06, 0)), fov: 42, shadow: 2 }, mode: DAY,
    draw: x => { HUD.arrowLabel(x, s, 'KLAMMER Nr. 19 📎', proj(wpos(catClip)), [760, 480], since(t, Ws(3, 'brösel') - 0.1, 0.25)); bubble(x, 'MIAU. 😾', [320, 1560], since(t, Ws(3, 'brösel') + 0.3, 0.2), 58); } }; }];
// 4 Rückblende (wie F9)
SH[4] = [(k, t) => { R(); const d = sitBed(t, 'smug'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 1.6, h.y + 0.08, h.z + 0.7], [h.x + 1.3, h.y + 0.05, h.z + 0.55], [h.x, h.y - 0.22, h.z], [h.x, h.y - 0.2, h.z], k, 46, 4), mode: NIGHT, draw: flashback13(t) }; },
  (k, t) => { R(); phoneOnBed(); const kk = clamp(k / 0.62); const p0 = V(-0.45, 0, -0.1), p1 = V(PH_BED.x + 0.02, PH_BED.y - 0.005, PH_BED.z + 0.02); cat.visible = true; cat.position.lerpVectors(p0, p1, ease(kk)); cat.position.y += Math.sin(kk * Math.PI) * 0.45; cat.rotation.set(0, -Math.PI / 2, 0); cat.userData.pose(kk < 1 ? 'walk' : 'stand', t);
    if (kk >= 1) { const sq = Math.max(0, 1 - (k - 0.62) / 0.15); cat.scale.set(1 + 0.1 * sq, 1 - 0.15 * sq, 1 + 0.1 * sq); } else cat.scale.setScalar(1);
    return { c: cam([-0.95, 0.95, 1.2], [-1.0, 0.92, 1.1], [-1.0, 0.55, -0.12], [-1.15, 0.6, -0.12], k, 54, 4), mode: NIGHT, draw: x => { flashback13(t)(x); if (k > 0.64) bigLabel(x, '*PLOPP* ✓ GESENDET', [540, 520], clamp((k - 0.64) / 0.12), '#ffd43b'); } }; },
  (k, t) => { R(); const d = sitBed(t, 'shock'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 0.8, h.y, h.z + 0.3], [h.x + 0.7, h.y, h.z + 0.26], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: NIGHT,
    draw: x => { dim(0.45)(x); phoneUI(x, 1, { msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊', k: clamp(k * 2.5) }], t }); flashback13(t)(x); } }; }];
SH[5] = [(k, t) => { R(); const d = lena(ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.7], [h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: flashback13(t) }; }];
SH[6] = [(k, t) => { R(); const d = lena(ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.02, h.z + 1.05], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.06, h.z], k, 42, 3), mode: NIGHT,
    draw: x => { HUD.arrowLabel(x, s, 'KAPUZE SEIT KLASSE 7', proj(wpos(d.userData.head, [0.13, 0.36, 0])), [700, 420], since(t, Ws(6, 'kapuze'), 0.25) * (t < Ws(6, 'ball') - 0.2 ? 1 : 0)); ballPanel(x, clamp((t - Ws(6, 'ball') + 0.1) / 2.2), { y: 330 }); } }; }];
// 7–8 Ihr habt kommentiert: Frisur.
const KO = t => K.KOMM(t, S(7) + 0.2, 'lara.lnx', 'FRISUR!! und bitte ohne brille tanzen 🙏💇‍♀️', '3.417', '· Folge 12');
SH[7] = [(k, t) => { CLEANR(); place(leO, ROOMSTAND, -0.15, {}, 'neutral', t); return { c: cam([0.05, 1.55, 3.2], [0.07, 1.55, 3.0], [0.12, 1.6, 0.3], [0.12, 1.6, 0.3], k, 48, 5), mode: DAY, draw: x => { KO(t)(x); tag14(t, S(7))(x); } }; }];
SH[8] = [(k, t) => { CLEANR(); const d = place(leO, ROOMSTAND, 0.0, {}, 'grin', t); return { c: faceCam(d, k, 1.2, 1.0, 0.0, 0.0, 40, 0.12), mode: DAY, draw: x => { tag14(t, S(7))(x); bigLabel(x, '💇‍♀️ FRISUR', [540, 430], since(t, S(8) - 0.05, 0.25), '#ff8ac8'); } }; }];
// 9–10 Probleme: offene Haare fliegen beim Drehen ins Gesicht, Brille rutscht
function spinLena(d, t, t0, dur, face, turns = 1) { const u = clamp((t - t0) / dur); const ang = turns * Math.PI * 2 * ease(u); return { u, ang }; }
SH[9] = [(k, t) => { CLEANR(); const tf = Ws(9, 'tanzen') - 0.1; const u = clamp((t - tf) / 1.1); const ry = -0.3 + Math.PI * 2 * ease(u);
    const d = place(leO, SPINP, ry, {}, u > 0.35 ? 'angst' : 'grin', t); holdPose(d); const sw = Math.sin(u * Math.PI) * 0.9; d.userData.haare.rotation.set(0.1 * sw, -sw, 0.25 * sw); d.updateMatrixWorld(true); pappAt(PAPPP, -0.9);
    return { c: cam([-0.6, 1.4, 3.1], [-0.5, 1.38, 2.9], [0.4, 1.05, 0.4], [0.35, 1.1, 0.45], k, 48, 5), mode: DAY,
      draw: x => { HUD.arrowLabel(x, s, 'OFFEN SEIT DEM FRISEUR', proj(wpos(d.userData.head, [0.12, 0.25, -0.05])), [300, 430], since(t, Ws(9, 'offen') - 0.2, 0.25) * (t < tf ? 1 : 0)); bigLabel(x, 'HAARE IM GESICHT 🙈', [540, 1580], since(t, Ws(9, 'gesicht') - 0.15, 0.2), '#ff4d4d'); } }; }];
SH[10] = [(k, t) => { CLEANR(); const tr = Ws(10, 'rutscht') - 0.05; const u = clamp((t - tr) / 1.3); const d = place(leO, SPINP, -0.3 + 0.5 * Math.sin(t * 6) * (1 - u), {}, u > 0.25 ? 'shock' : 'neutral', t); holdPose(d);
    const g = d.userData.gl; g.position.copy(GL0).add(V(0, -0.018 * ease(clamp(u / 0.7)), 0.008 * ease(u))); g.rotation.set(GR0.x + 0.18 * ease(clamp(u / 0.7)), GR0.y, GR0.z + 0.12 * ease(u)); d.updateMatrixWorld(true);
    return { c: faceCam(d, k, 0.95, 0.75, 0.15, -0.02, 40, 0.16), mode: DAY, draw: x => { HUD.arrowLabel(x, s, 'RUTSCHT 👓', proj(wpos(g)), [760, 470], since(t, tr + 0.25, 0.25)); } }; }];
// 11–15 Verbesserung 1: Kontaktlinsen beim Optiker
SH[11] = [(k, t) => { hideAll(); PA.phoropter && (PA.phoropter.visible = false); const d = place(leO, SEATO, Math.PI, { sit: true, seatH: 0.55 }, 'neutral', t); place(opt, [ZX + 1.0, 0, 0.75], -0.83, {}, 'grin', t);
  return { c: camP([-0.4, 1.45, -0.2], [-0.33, 1.43, -0.08], [0.6, 1.0, 1.15], [0.6, 1.0, 1.15], k, 52, 5), mode: SHOP, draw: x => bigLabel(x, '👁️ OPTIK SCHARFBLICK', [540, 430], since(t, S(11) + 0.1, 0.25), '#5ab0ff') }; }];
SH[12] = [(k, t) => { hideAll(); PA.phoropter && (PA.phoropter.visible = false); place(leO, SEATO, Math.PI, { sit: true, seatH: 0.55 }, 'neutral', t); const o = place(opt, [ZX + 1.0, 0, 0.75], -0.83, {}, 'grin', t); o.userData.arms[0].rotation.set(-1.45, 0, 0.25); o.userData.elbows[0].rotation.set(-1.0, 0, 0); o.updateMatrixWorld(true);
  const hp = wpos(o.userData.hands[0], [0, -0.1, 0.0]); E.scene.add(lens); lens.visible = true; lens.scale.setScalar(1.3); lens.position.copy(hp).add(V(0, 0.02, 0)); lens.rotation.set(0, 0, 0);
  return { c: { pos: hp.clone().add(V(-0.32 + 0.04 * ease(k), 0.1, 0.3)), target: hp.clone().add(V(0, 0.0, 0)), fov: 40, shadow: 2 }, mode: SHOP,
    draw: x => { K.glint(x, proj(wpos(lens)), 0.5 + t * 0.4, 36); bigLabel(x, '🔵 KONTAKTLINSEN', [540, 430], since(t, S(12) - 0.05, 0.25), '#5ab0ff'); } }; }];
SH[13] = [(k, t) => { hideAll(); const d = place(leO, SEATO, Math.PI, { sit: true, seatH: 0.55 }, 'neutral', t); d.userData.gl.visible = false; d.userData.head.rotation.x = -0.12; d.updateMatrixWorld(true);
  PA.phoropter && (PA.phoropter.visible = false); const o = place(opt, [SEATO[0] + 0.3, 0, SEATO[2] - 0.45], -0.6, {}, 'smug', t); o.rotation.x = 0.08; o.userData.arms[0].rotation.set(-1.55, 0.2, 0.55); o.userData.elbows[0].rotation.set(-0.75, 0, 0); o.updateMatrixWorld(true);
  const t0 = S(13) + 0.25; const sec = clamp((t - t0) / 2.0) * 2; const eye = wpos(d.userData.head, [0.06, 0.185, 0.2]); const hp = wpos(o.userData.hands[0], [0, -0.07, 0.03]);
  E.scene.add(lens); lens.visible = sec < 1.9; lens.scale.setScalar(1.7); lens.position.copy(hp.lerp(eye, ease(clamp(sec / 1.6)))); lens.lookAt(eye.clone().add(V(0, 0, 1)));
  if (sec > 1.6) blink(d, t, t0 + 1.65, 0.25);
  const oh = head(o, 0.18); const mid = eye.clone().lerp(oh, 0.5); const fc = faceCam(d, 0, FC13[0], FC13[0], FC13[1], 0.03, 40, 0.16); fc.target = eye.clone().lerp(oh, 0.12); return { c: fc, mode: SHOP,
    draw: x => { K.counter(x, '⏱️ STOPPUHR', `0:0${Math.floor(sec)},${String(Math.floor((sec % 1) * 10))} s`, since(t, t0 - 0.1, 0.2), 1520); if (sec >= 2) bigLabel(x, 'SITZT ✓', [540, 420], clamp((t - t0 - 2) / 0.2), '#3ddc84'); } }; }];
SH[14] = [(k, t) => { hideAll(); const d = place(leL, SEATO, Math.PI, { sit: true, seatH: 0.55 }, t < Ws(14, 'scharf') - 0.1 ? 'neutral' : 'grin', t); const tb = Ws(14, 'blinzelt'); blink(d, t, tb, 0.18); blink(d, t, tb + 0.35, 0.18); if (t > tb && t < tb + 0.55) blink(d, t, t > tb + 0.3 ? tb + 0.35 : tb, 0.18);
  const sharp = clamp((t - Ws(14, 'scharf') + 0.3) / 0.5); const blurPx = 14 * (1 - sharp);
  PA.phoropter && (PA.phoropter.visible = false); return { c: faceCam(d, k, 1.05, 0.9, 0.05, 0.0, 40, 0.14), mode: SHOP, draw: x => { blurFx(x, blurPx); if (sharp > 0.5) { K.glint(x, proj(wpos(d.userData.head, [0.06, 0.19, 0.19])), 0.5 + t * 0.5, 34); K.glint(x, proj(wpos(d.userData.head, [-0.06, 0.19, 0.19])), 0.7 + t * 0.5, 30); }
    bigLabel(x, 'SCHARF ✨', [540, 1580], since(t, Ws(14, 'scharf') - 0.05, 0.25), '#3ddc84'); } }; }];
SH[15] = [(k, t) => { CLEANR(); Z.A.chair.visible = false; const op = ease(clamp((t - S(15) + 0.1) / 0.35)), cl = ease(clamp((t - S(16) + 0.55) / 0.35)); setDrawer(op * (1 - cl * 0.92));
    const inP = drawerWorld([0.02, 0.632, 0.17]); const down = ease(clamp((t - S(15) - 0.45) / 0.7)); E.scene.add(glDr); glDr.visible = true; glDr.position.copy(inP).add(V(0, 0.35 * (1 - down), 0.12 * (1 - down))); glDr.rotation.set(-Math.PI / 2 * down * 0.95, 0.3 * down, 0); glDr.scale.setScalar(1);
    const top = drawerWorld([0, 0.63, 0.15]);
    return { c: { pos: top.clone().add(V(0.18, 0.5 - 0.04 * ease(k), 0.55)), target: top.clone().add(V(0, 0.0, 0.0)), fov: 46, shadow: 2 }, mode: DAY,
      draw: x => { HUD.arrowLabel(x, s, 'GOLDENE BRILLE', proj(wpos(glDr)), [300, 470], since(t, Ws(15, 'goldene') - 0.1, 0.25) * (cl < 0.5 ? 1 : 0)); bigLabel(x, 'TSCHÜSS, BRILLE 👋', [540, 1580], since(t, Ws(15, 'schublade') - 0.1, 0.25), '#ffd43b'); stamp(t, 'LINSEN', S(16) - 1.0)(x); } }; }];
onHide.push(() => { Z.A.chair && (Z.A.chair.visible = true); });
// 16–19 Verbesserung 2: der Dutt
const combP = prop((() => { const c = comb(); c.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.set(0xe86a9a); } }); return c; })());
SH[16] = [(k, t) => { CLEANR(); const d = place(leL, MIRP, Math.PI / 2, {}, 'smug', t); holdUp(d, combP, [0, -0.08, 0.04], [0, 0, Math.PI / 2], [-1.6, 0, 0.35], -1.1, 1);
  return { c: cam([0.35, 1.4, 1.15], [0.45, 1.4, 1.0], [1.6, 1.3, -1.05], [1.6, 1.32, -1.05], k, 46, 4), mode: DAY }; }];
SH[17] = [(k, t) => { CLEANR(); const d = place(leD, MIRP, Math.PI / 2 - 0.35, {}, 'grin', t); K.glitter(d, t, 0.32);
  const h = head(d, 0.22); const bk = wpos(d.userData.head, [0, 0.22, -1]).sub(wpos(d.userData.head, [0, 0.22, 0])).normalize();
  return { c: { pos: h.clone().addScaledVector(bk, 0.85 - 0.08 * ease(k)).add(V(-0.2, 0.15, 0.25)), target: h.clone().add(V(0, 0.03, 0)), fov: 40, shadow: 2 }, mode: DAY, draw: x => bigLabel(x, '🎀 DER DUTT', [540, 430], since(t, S(17) - 0.05, 0.25), '#ff8ac8') }; }];
SH[18] = [(k, t) => { CLEANR(); const tk = Ws(18, 'knoten') - 0.35; const dutt = t >= tk; const d = place(dutt ? leD : leL, MIRP, Math.PI / 2 + 0.2, {}, dutt ? 'grin' : 'smug', t);
    if (!dutt) { const U = d.userData; U.arms[1].rotation.set(-2.6, 0, -0.45 - 0.25 * Math.sin(t * 6)); U.elbows[1].rotation.set(-1.7 + 0.25 * Math.sin(t * 6), 0, 0); U.hands[1].add(combP); combP.position.set(0, -0.08, 0.03); combP.rotation.set(Math.PI / 2, 0, 0); combP.visible = true; d.updateMatrixWorld(true); }
    else { handsToHead(d, t, clamp(1 - (t - tk) / 0.6)); if (t - tk < 0.5) K.glitter(d, t, 0.32); }
    const h = head(d, 0.2); const bk = wpos(d.userData.head, [0.55, 0.2, -1]).sub(wpos(d.userData.head, [0, 0.2, 0])).normalize();
    return { c: { pos: h.clone().addScaledVector(bk, 1.2).add(V(0, 0.2, 0)), target: h.clone().add(V(0, -0.02, 0)), fov: 42, shadow: 2 }, mode: DAY,
      draw: x => { bigLabel(x, 'GLATT NACH HINTEN ⬅️', [540, 1580], since(t, Ws(18, 'glatt') - 0.05, 0.25) * (dutt ? 0 : 1), '#5ab0ff'); bigLabel(x, 'KNOTEN 🌀', [540, 1580], since(t, tk + 0.1, 0.25), '#ffd43b'); } }; }];
SH[19] = [(k, t) => { CLEANR(); const d = place(leD, ROOMSTAND, 0.1, {}, 'grin', t);
  return { c: faceCam(d, k, 1.15, 1.0, 0.0, 0.02, 40, 0.12), mode: DAY, draw: x => { HUD.arrowLabel(x, s, 'STRÄHNE ✓', proj(wpos(d.userData.head, [0.175, 0.05, 0.07])), [800, 1560], since(t, Ws(19, 'zwei') - 0.1, 0.25)); HUD.arrowLabel(x, s, 'STRÄHNE ✓', proj(wpos(d.userData.head, [-0.175, 0.05, 0.07])), [280, 1560], since(t, Ws(19, 'lockere') - 0.1, 0.25)); stamp(t, 'DUTT', S(20) - 0.8)(x); } }; }];
// 20–22 Verbesserung 3: Haarspray, Brösel niest dreimal
const sprayHand = (d) => holdUp(d, spray, [0, -0.09, 0.03], [0.3, 0, 0], [-2.5, 0, 0.55], -1.3, 1);
SH[20] = [(k, t) => { CLEANR(); const d = place(leD, ROOMSTAND, 0.1, {}, 'smug', t); sprayHand(d); catAt([0.75, 0, 0.75], -0.6, 'sit', t);
  return { c: cam([-0.3, 1.35, 3.0], [-0.25, 1.33, 2.8], [0.25, 1.0, 0.4], [0.25, 1.05, 0.4], k, 48, 5), mode: DAY }; }];
SH[21] = [(k, t) => { CLEANR(); const d = place(leD, ROOMSTAND, 0.1, {}, 'grin', t); sprayHand(d); const h = head(d, 0.25); mistAt(h.clone().add(V(0, 0.2, -0.05)), ease(clamp((t - S(21)) / 0.6)), 0.3);
  return { c: faceCam(d, k, 1.7, 1.5, 0.25, 0.1, 44, 0.15), mode: DAY, draw: x => bigLabel(x, '💨 HAARSPRAY', [540, 430], since(t, S(21) - 0.05, 0.25), '#ff8ac8') }; }];
const SNEEZE = () => { const a = Ws(22, 'brösel'), b = S(23) - 0.15; return [0, 1, 2].map(i => a + 0.05 + i * (b - a - 0.25) / 3); };
SH[22] = [(k, t) => { CLEANR(); const d = place(leD, ROOMSTAND, 0.25, {}, 'shock', t); sprayHand(d); const h = head(d, 0.25); mistAt(h.clone().add(V(0.3, -0.5, 0.25)), 1, 0.7);
  const sn = SNEEZE(); let cnt = 0, jerk = 0; sn.forEach(ts => { if (t >= ts) cnt++; const u = (t - ts) / 0.3; if (u > 0 && u < 1) jerk = Math.sin(u * Math.PI); });
  const c = catAt([0.7, 0, 0.75], -0.7, 'sit', t, jerk > 0.1); c.userData.head.rotation.x = 0.5 - 0.6 * jerk; c.userData.body.position.z = -0.03 * jerk; c.updateMatrixWorld(true); const ch = wpos(c.userData.head);
  return { c: { pos: ch.clone().add(V(0.0, 0.32, 1.1)), target: ch.clone().add(V(-0.08, 0.06, 0)), fov: 46, shadow: 3 }, mode: DAY,
    draw: x => { if (cnt > 0) bubble(x, 'HATSCHI! 🤧', [700, 470], since(t, sn[cnt - 1], 0.15), 56); K.counter(x, '🐱 NIESER', `${cnt}×`, since(t, Ws(22, 'dreimal') - 0.2, 0.2), 1540); stamp(t, 'HAARSPRAY', S(23) - 1.0)(x); } }; }];
// 23–24 Test: Walzer-Drehung mit Papp-Jonas – der Dutt hält (zehnmal)
SH[23] = [(k, t) => { CLEANR(); const tw = Ws(23, 'walzer-drehung') - 0.15; const u = clamp((t - tw) / 1.1); const d = place(leD, SPINP, -0.3 + Math.PI * 2 * ease(u), {}, 'grin', t); holdPose(d); d.position.y = stepBob(t); d.updateMatrixWorld(true); pappAt(PAPPP, -0.9);
  if (u > 0.9) K.glitter(d, t, 0.3);
  return { c: cam([-0.6, 1.4, 3.1], [-0.5, 1.38, 2.9], [0.4, 1.05, 0.4], [0.35, 1.1, 0.45], k, 48, 5), mode: DAY, draw: x => bigLabel(x, 'DUTT HÄLT ✓', [540, 1580], since(t, tw + 1.1, 0.2), '#3ddc84') }; }];
SH[24] = [(k, t) => { CLEANR(); const a = S(24) - 0.04, b = S(25) - 0.3; const kk = clamp((t - a) / (b - a)); const turns = 10 * ease(kk); const d = place(leD, SPINP, -0.3 + Math.PI * 2 * turns, {}, kk > 0.7 ? 'shock' : 'grin', t); holdPose(d); d.rotation.z = 0.06 * Math.sin(t * 9) * kk; d.updateMatrixWorld(true); pappAt(PAPPP, -0.9);
  catAt([0.95, 0, 1.05], -0.9 + Math.sin(t * 8) * 0.6 * kk, 'sit', t);
  return { c: cam([-0.15, 1.45, 2.6], [-0.1, 1.45, 2.5], [0.3, 1.1, 0.5], [0.3, 1.1, 0.5], k, 46, 4), mode: DAY, draw: x => { K.counter(x, '💫 DREHUNGEN', `${Math.min(10, Math.floor(turns + 0.0001))} / 10`, since(t, S(24) + 0.05, 0.2), 1540); if (kk >= 1) bigLabel(x, 'SITZT. 💅', [540, 430], 1, '#ff8ac8'); } }; }];
// 25 Vorher/Nachher-Wisch, 26 Regler + „Morgen ist der Ball“
let vnA = null, vnB = null, VNC = null;
function vnShots() { if (vnA) return; CLEANR(); place(leC, ROOMSTAND, 0, {}, 'angst', 0); VNC = { pos: V(0.15, 1.45, 2.45), target: V(0.15, 1.38, 0.35), fov: 40, shadow: 3 }; vnA = K.shot(VNC, DAY); hideAll();
  CLEANR(); place(leD, ROOMSTAND, 0, {}, 'grin', 0); vnB = K.shot(VNC, DAY); hideAll(); }
SH[25] = [(k, t) => { vnShots(); CLEANR(); place(leD, ROOMSTAND, 0, {}, 'grin', t); const wk = clamp((t - Ws(25, 'nachher') + 0.15) / 0.35);
  return { c: VNC, mode: DAY, draw: x => { x.drawImage(vnA, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(vnB, 0, 0); x.restore(); x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } HUD.badge(x, s, wk < 0.5 ? 'VORHER' : 'NACHHER', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); } }; }];
SH[26] = [(k, t) => { CLEANR(); const d = place(leD, ROOMSTAND, -0.12, {}, 'grin', t); hipsHands(d); K.glitter(d, t, 0.14);
  return { c: cam([-0.05, 1.42, 3.4], [-0.05, 1.42, 3.2], [0.1, 1.3, 0.3], [0.1, 1.3, 0.3], k, 48, 5), mode: DAY, draw: x => { HUD.chadMeter(x, s, 94, 97, clamp(k * 1.1), { y: 330, titel: 'STAND NACH TAG 14', links: 'HOODIE-GOBLIN', rechts: 'BALLKÖNIGIN', emos: ['🧌', '😬', '🙂', '👑'] }); bigLabel(x, '🎓 MORGEN: ABIBALL', [540, 1580], since(t, S(26) + 0.1, 0.25), '#ffd43b'); } }; }];
// 27 Letzte Frage: Lena auf dem Bett, Jonas fragt, wie sie morgen kommt – sie tippt „🚗 oder 🚲 …?“
SH[27] = [(k, t) => { R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 0.2, licht: 'lampe' }); const d = sitBedD(leD, t, k > 0.6 ? 'grin' : 'smug'); phoneInHand(d); const h = head(d);
  return { c: cam([h.x + 1.0, h.y + 0.05, h.z + 0.55], [h.x + 0.85, h.y + 0.04, h.z + 0.45], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.1, h.z], k, 44, 3), mode: EVE,
    draw: x => { if (k > 0.25) { dim(0.4)(x); const tx = 'limo oder fahrrad? 🚗🚲'; const n = Math.floor(tx.length * clamp((k - 0.45) / 0.45)); phoneUI(x, clamp((k - 0.25) / 0.2), { uhr: '22:47', akku: '🔋 81 %', akkuCol: '#3ddc84', msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊' }, { text: 'wie kommst du morgen hin? 🙂', k: clamp((k - 0.3) / 0.15) }], tippt: n > 0 ? tx.slice(0, n) + '|' : null }); } } }; }];
// 28–30 Abstimmung LIMOUSINE / FAHRRAD mit Hervorhebung: Satz 28 LIMOUSINE hell (FAHRRAD dunkel), Satz 29 FAHRRAD hell, Satz 30 beide hell
const VSD = (side, a) => x => { if (a <= 0) return; x.save(); x.fillStyle = `rgba(12,12,18,${0.6 * a})`; x.fillRect(side ? W / 2 : 0, 0, W / 2, H); x.restore(); };
const voteF = (p0, p1, mode) => (k, t) => {  hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i)); voteProps();
  const aR = mode === 0 ? since(t, S(28) + 0.1, 0.2) : mode === 1 ? 1 - since(t, S(29) - 0.04, 0.15) : 0;
  const aL = mode === 1 ? since(t, S(29) - 0.04, 0.2) : mode === 2 ? 1 - since(t, S(30) - 0.04, 0.15) : 0;
  VS.L.scale.setScalar(mode === 0 ? 1.04 : 1); VS.R.scale.setScalar(mode === 1 ? 1.04 : 1); VS.L.userData.setFace(mode !== 1 ? 'grin' : 'neutral'); VS.R.userData.setFace(mode !== 0 ? 'grin' : 'neutral');
  if (mode === 1) { const j = Math.max(0, Math.sin((t - S(29)) * 9)) * 0.06 * (1 - clamp((t - S(29)) / 1.2)); cat.position.y += j; cat.updateMatrixWorld(true); }
  return { c: cam(p0, p1, [-300, 0.72, 0], [-300, 0.72, 0], k, 33, 3), mode: L.STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, titel: 'LETZTE FRAGE VOR DEM BALL', unter: 'LENA MACHT, WAS IHR WÄHLT →' }); VSD(1, aR)(x); VSD(0, aL)(x);
    if (mode === 1) bigLabel(x, '🐱 BRÖSEL IM KORB', [810, 660], since(t, Ws(29, 'korb') - 0.2, 0.2), '#3ddc84', 'rgba(14,16,24,0.85)', 34); } }; };
SH[28] = [voteF([-300, 0.8, 12.6], [-300, 0.8, 12.1], 0)];
SH[29] = [voteF([-300, 0.8, 12.1], [-300, 0.8, 11.7], 1)];
SH[30] = [voteF([-300, 0.8, 11.7], [-300, 0.8, 11.3], 2)];

K.finish(SH, { KEY: { lena: 'pink', hochsteckfrisur: 'pink', '18': 'gelb', haarklammern: 'rot', brösel: 'gelb', kater: 'gelb', versehen: 'rot', schwarm: 'pink', jonas: 'blau', abiball: 'gelb', problem: 'rot', kapuze: 'rot', '13': 'gelb', morgen: 'gelb', kommentiert: 'gelb', frisur: 'pink',
    offen: 'rot', tanzen: 'pink', gesicht: 'rot', brille: 'rot', rutscht: 'rot', drehung: 'gelb', verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', '3': 'gruen', kontaktlinsen: 'blau', optikerin: 'blau', sekunden: 'gelb', blinzelt: 'blau', scharf: 'gruen', goldene: 'gelb', schublade: 'gelb',
    dutt: 'pink', glatt: 'blau', knoten: 'gelb', strähnen: 'pink', haarspray: 'pink', niest: 'rot', dreimal: 'gelb', 'walzer-drehung': 'pink', '10': 'gelb', vorher: 'rot', 'haarklammer-chaos': 'rot', nachher: 'gruen', ballfrisur: 'gruen', ball: 'gelb', letzte: 'gelb', frage: 'gelb', versehen2: 'rot', limousine: 'gelb', vorfahren: 'gelb', fahrrad: 'gruen', korb: 'gruen', wort: 'gelb' },
  NUM: { achtzehn: '18', dreizehn: '13', zwei: '2', zehnmal: '10×', dreimal: '3×' }, CAPY: { 2: 0.72, 22: 0.72, 24: 0.72, 28: 0.665, 29: 0.665, 30: 0.665 } });
