// Staffel 2 „Lena“ – Folge 11: SCHLAF + HALTUNG (Verlierer Abstimmung 5). Intro (vorher): wacht um 16:30 auf, Rücken krumm wie eine Banane. Timing f11/plan/timeline.json
// Ort: nur Lenas Zimmer (zimmer.js). Neu in F11: Gamingstuhl-Schlaf mit Brösel auf dem Kopf, Handy-Gefängnis (phoneJail), richtiges Kissen, Körbchen vs. Karton,
// Zettel am Spiegel, Vorbeigehen + Aufrichten. Lenas Stand nach F11: buckel 0 (gerade Haltung), augenringe 0 (LENA_GERADE).
import { initSerie, L } from './serie.js';
import { glasses } from './optiker.js';
import { LENA_TAG1, addLena, makeCat, makePhone } from './lena.js';
import { addHaare } from './haare.js';
import { addKleid } from './kleid.js';
import { phoneJail, catBed, carton, makeupBag, polish } from './laeden.js';
import { addNails } from './naegel.js';
import { browsOf, cleanUp } from './lena_look.js';
import { panel, txt, rr, F } from './hud.js';
const K = await initSerie(11, { lena: true });
const { THREE, E, V, ease, clamp, person, prop, onHide, hideAll, place, proj, wpos, cam, room, S, Wt, since, head, HUD, s, W, H, M, box, sphere, cyl, Z, rng } = K;
const R = (st = {}) => { hideAll(); room({ kakerlake: false, ...st }); chairHome(); };
const dim = (a) => x => { x.fillStyle = `rgba(0,0,0,${a})`; x.fillRect(0, 0, W, H); };
const NIGHT = { ...L.NIGHT, exp: 1.18, hemi: [0x8a96d8, 0x3a2a3a, 1.1] };
const DAY = { ...L.DAYROOM, exp: 1.04 };
const NACHM = { ...L.DAYROOM, key: [0xffd8a8, 1.4, [-0.2, 0.6, -0.7]], hemi: [0xfff0e0, 0xc8a88a, 1.1], exp: 1.02, bloom: 0.2 };   // 16:30, warmes Nachmittagslicht
const ZOCK = { ...L.NIGHT, exp: 1.22, hemi: [0x8a96d8, 0x3a2a3a, 1.15], fill: 0.24 };

// ---------- Zimmer-Anpassungen: Stuhl (Heimstellung / am Schreibtisch), Wäsche vom Stuhl, Spiegel an der rechten Wand in der Mitte ----------
const CH = Z.A.chair; const CH0 = { p: CH.position.clone(), ry: CH.rotation.y }; const laundry = CH.children.filter(c => c.isGroup);
function chairHome(free = false) { CH.position.copy(CH0.p); CH.rotation.y = CH0.ry; laundry.forEach(l => { l.visible = !free; }); CH.updateMatrixWorld(true); }
function chairAside() { CH.position.set(1.85, 0, -0.35); CH.rotation.y = -0.9; laundry.forEach(l => { l.visible = true; }); CH.updateMatrixWorld(true); }
function chairDesk() { CH.position.set(1.15, 0, -0.78); CH.rotation.y = Math.PI; laundry.forEach(l => { l.visible = false; }); CH.updateMatrixWorld(true); }
Z.A.mirror.position.set(Z.RW - 0.02, 0, 0.22); Z.A.mirDrape.visible = false;   // Hoodie hängt nicht mehr über dem Spiegel (sie will sich jetzt sehen)
const MIRP = V(Z.RW - 0.02, 0, 0.22);
// Zettel am Spiegel (gelb, Handschrift)
const NOTE_TEX = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#ffe866'; x.fillRect(0, 0, 256, 256); x.fillStyle = 'rgba(0,0,0,0.06)'; x.fillRect(0, 0, 256, 34);
  x.fillStyle = '#2a3a8a'; x.font = 'bold 34px "Comic Relief", Poppins'; x.textAlign = 'left'; ['Schultern', '  runter ↓', 'Kopf hoch ↑', 'Kapuze', '  unten!'].forEach((l, i) => x.fillText(l, 18, 72 + i * 40));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const note = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.17), new THREE.MeshStandardMaterial({ map: NOTE_TEX, roughness: 0.8 })); note.position.set(Z.RW - 0.045, 1.48, 0.3); note.rotation.set(0, -Math.PI / 2, 0.05); Z.root.add(note); note.visible = false;
const tape = box(0.06, 0.018, 0.002, M({ color: 0xf4f0e0, roughness: 0.5, transparent: true, opacity: 0.8 }), 0, 0.085, 0.001); note.add(tape);

// ---------- Figuren ----------
const le = addLena(person(LENA_TAG1));   // Rückblende Tag 1
const cat = makeCat(); E.scene.add(cat); onHide.push(() => { cat.visible = false; cat.scale.setScalar(1); });
const phone = makePhone(); phone.scale.setScalar(1.5); E.scene.add(phone); onHide.push(() => { phone.visible = false; phone.userData.glow.intensity = 0; phone.scale.setScalar(1.5); });
function lena(p, ry, ps = {}, face = 'neutral', t = 0, hood = true) { le.userData.setHood(hood); return place(le, p, ry, ps, face, t); }
{ const x = phone.userData.ctx; const g = x.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#2a2440'); g.addColorStop(1, '#151320'); x.fillStyle = g; x.fillRect(0, 0, 270, 560);
  x.fillStyle = '#e86a9a'; x.beginPath(); x.roundRect(60, 300, 190, 60, 18); x.fill(); x.fillStyle = '#3a3850'; x.beginPath(); x.roundRect(20, 200, 170, 50, 18); x.fill(); x.fillStyle = '#e9e6f2'; x.fillRect(0, 0, 270, 44); phone.userData.tex.needsUpdate = true; }
const SEAT = [-1.28, 0, -0.55], PH_BED = V(-1.52, 0.635, -0.12);
function phoneOnBed() { phone.visible = true; phone.position.copy(PH_BED); phone.rotation.set(-Math.PI / 2, 0, 0.5); phone.userData.glow.intensity = 0.6; }
function phoneInHand(d) { phone.visible = true; d.updateMatrixWorld(true); const a = wpos(d.userData.hands[0]), b = wpos(d.userData.hands[1]); const m = a.clone().add(b).multiplyScalar(0.5); const hp = head(d, 0.05);
  phone.position.copy(m).add(V(0, 0.03, 0)); phone.lookAt(hp); phone.userData.glow.intensity = 0.55; }
function handsUp(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.75, 0, (i ? -1 : 1) * 0.22); U.elbows[i].rotation.set(-1.25, 0, (i ? 1 : -1) * 0.35); }); d.updateMatrixWorld(true); }
function sitBed(t, face = 'neutral', hood = true, hands = true) { const d = lena(SEAT, Math.PI / 2, { sit: true, seatH: 0.6 }, face, t, hood);
  if (hands) { handsUp(d); d.userData.head.rotation.x = 0.28; d.updateMatrixWorld(true); } return d; }

const goldGlasses = () => { const g = glasses('rund', 0xd4a84a); g.traverse(o => { if (o.isMesh && o.material && !o.material.transparent) { o.material = o.material.clone(); o.material.metalness = 0.9; o.material.roughness = 0.22; o.material.color.set(0xd8ac50); } }); return g; };
// ---------- Stand ----------
const LENA_NEU = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0.29, stink: 0.35 };   // nach Folge 2
const LENA_GLATT = { ...LENA_NEU, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.75 };   // nach Folge 4
const LENA_WEISS = { ...LENA_GLATT, zaehne: 0, fliegen: 0, stink: 0.15 };                       // nach Folge 5
const LENA_BRILLE = { ...LENA_WEISS, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0.25 };   // nach Folge 6 (goldene Brille als Objekt), neue Haare
const LENA_BRAUEN = { ...LENA_BRILLE, schuhe: 'sneaker' };                                       // nach Folge 7 (+ zwei Brauen)
const LENA_KLEID = { ...LENA_BRAUEN, oberteil: 'tshirt', hose: 'boxer', flecken: 0, stink: 0 };   // nach Folge 8 (+ Ballkleid); F9 rote Heels, F10 kann Walzer
const LENA_ALLTAG = { ...LENA_BRAUEN, flecken: 0, stink: 0, schuhe: 'barfuss' };                 // zu Hause: Hoodie, barfuß
export const LENA_GERADE = { ...LENA_ALLTAG, buckel: 0, augenringe: 0, muede: 0.15 };            // nach Folge 11: gerade Haltung, ausgeschlafen
function mkLena(st) { const d = addLena(person(st), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); d.userData.head.add(goldGlasses()); return d; }
function ringe(d, op = 0.6) { const rm = new THREE.MeshStandardMaterial({ color: 0x4a2a5a, transparent: true, opacity: op, roughness: 0.9, depthWrite: false }); for (const sx of [-1, 1]) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 6, 20, Math.PI), rm); c.position.set(sx * 0.06, 0.142, 0.178); c.rotation.set(0.45, 0, Math.PI); c.scale.set(1.15, 0.7, 0.5); d.userData.head.add(c); } }
const leB = mkLena(LENA_ALLTAG); ringe(leB, 0.62);                    // „Banane“: krumm, Augenringe
const leG = mkLena(LENA_GERADE); addNails(leG, 'angekaut');            // gerade + ausgeschlafen (Nägel angekaut, für Satz 28)
// Banane übertreiben: Oberkörper rund nach vorn, Kopf hängt vor
function banana(d, a = 1) { const U = d.userData; U.torso.rotation.x += 0.32 * a; U.head.rotation.x -= 0.12 * a; U.arms.forEach((ar, i) => { ar.rotation.x += 0.25 * a; ar.rotation.z = (i ? -1 : 1) * 0.08; }); d.updateMatrixWorld(true); }
function tall(d) { const U = d.userData; U.torso.rotation.x = -0.03; U.head.rotation.x = -0.06; U.arms.forEach((ar, i) => { ar.rotation.x = 0.02; ar.rotation.z = (i ? -1 : 1) * 0.12; }); d.updateMatrixWorld(true); }
function closeEyes(d) { d.userData.lids?.forEach(l => l.rotation.set(0.1, 0, 0)); }
function stretch(d, k) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-2.9 * k, 0, (i ? -1 : 1) * (0.3 + 0.2 * k)); U.elbows[i].rotation.set(-0.3 * k, 0, 0); }); d.updateMatrixWorld(true); }

// ---------- Requisiten ----------
const jail = phoneJail(); jail.scale.setScalar(1.25); prop(jail); const JS = jail.userData.screen;
function jailText(txt0, col = '#3aff8a') { const { c, x, tex } = JS; x.fillStyle = '#0a1a10'; x.fillRect(0, 0, 128, 48); x.fillStyle = col; x.font = 'bold 30px monospace'; x.textAlign = 'center'; x.fillText(txt0, 64, 35); tex.needsUpdate = true; }
const JAILP = V(0.78, 0.76, -1.38);
function jailOnDesk() { E.scene.add(jail); jail.visible = true; jail.position.copy(JAILP); jail.rotation.set(0, 0.25, 0); jail.updateMatrixWorld(true); }
const kissen = (() => { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0xf6f2fa, roughness: 0.95 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 18), m); b.scale.set(1.45, 0.42, 1.0); b.castShadow = true; g.add(b);
  const piping = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.008, 6, 48), M({ color: 0xc8b8e8, roughness: 0.8 })); piping.rotation.x = Math.PI / 2; piping.scale.set(1.45, 1.0, 1); g.add(piping); return g; })(); prop(kissen);
const korb = catBed(); prop(korb); const kart = carton(0.5, 0.3, 0.4, true); prop(kart);
const KORBP = [0.05, 0, 0.35], KARTP = [0.85, 0, 0.55];
function korbKarton() { E.scene.add(korb); korb.visible = true; korb.position.set(...KORBP); korb.updateMatrixWorld(true); E.scene.add(kart); kart.visible = true; kart.position.set(...KARTP); kart.rotation.set(0, 0.4, 0); kart.updateMatrixWorld(true); }
const catAt = (p, ry, pose = 'sit', t = 0, grumpy = false) => { cat.visible = true; cat.scale.setScalar(1); cat.position.set(...p); cat.rotation.set(0, ry, 0); cat.userData.pose(pose, t); for (const k of ['eye1', 'eye-1']) cat.userData[k] && cat.userData[k].scale.set(1, grumpy ? 0.45 : 1, 1); cat.updateMatrixWorld(true); return cat; };
const catSleep = () => { for (const k of ['eye1', 'eye-1']) cat.userData[k] && cat.userData[k].scale.set(1, 0.12, 1); };

// ---------- 2D ----------
function phoneUI(x, k, o = {}) { if (k <= 0) return; const a = ease(Math.min(1, k / 0.25)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, 770 + (1 - a) * 60); const sc = 0.92 + 0.08 * a; x.scale(sc, sc);
  const w = 640, h = 1000, X = -w / 2, Y = -h / 2; x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 40; rr(x, X - 18, Y - 18, w + 36, h + 36, 70); x.fillStyle = '#121218'; x.fill(); x.shadowColor = 'transparent';
  rr(x, X, Y, w, h, 54); const g = x.createLinearGradient(0, Y, 0, Y + h); g.addColorStop(0, '#231f35'); g.addColorStop(1, '#16141f'); x.fillStyle = g; x.fill(); x.save(); rr(x, X, Y, w, h, 54); x.clip();
  txt(x, o.uhr ?? '03:12', X + 60, Y + 52, { px: 28, col: '#e9e6f2' }); txt(x, '🔋 4 %', X + w - 60, Y + 52, { px: 26, align: 'right', col: '#ff6a6a' });
  x.fillStyle = '#2c2842'; x.fillRect(X, Y + 74, w, 112); x.fillStyle = '#5ab0ff'; x.beginPath(); x.arc(X + 90, Y + 130, 36, 0, 7); x.fill(); txt(x, 'J', X + 90, Y + 143, { px: 38, align: 'center', col: '#fff' });
  txt(x, 'jonas 🏀', X + 145, Y + 125, { px: 36, col: '#fff' }); txt(x, 'online', X + 145, Y + 162, { px: 24, w: 'bold', col: '#8a88a0' }); txt(x, '‹', X + 32, Y + 145, { px: 54, col: '#c8c4dc' });
  let yb = Y + h - 150; const msgs = (o.msgs || []).slice().reverse();
  for (const m of msgs) { const mk = m.k ?? 1; if (mk <= 0) continue; x.font = F('bold', 34); const lines = []; let cur = ''; for (const wd of m.text.split(' ')) { const tt = cur ? cur + ' ' + wd : wd; if (x.measureText(tt).width > 400) { lines.push(cur); cur = wd; } else cur = tt; } lines.push(cur);
    const bw = Math.max(...lines.map(l => x.measureText(l).width)) + 56, bh = lines.length * 46 + 40 + (m.me ? 26 : 0); const bx = m.me ? X + w - 30 - bw : X + 30; const pop = mk < 1 ? 0.6 + 0.4 * ease(mk / 0.6) + 0.06 * Math.sin(mk * 12) * (1 - mk) : 1;
    x.save(); x.translate(bx + (m.me ? bw : 0), yb); x.scale(pop, pop); x.globalAlpha = Math.min(1, mk * 3); rr(x, m.me ? -bw : 0, -bh, bw, bh, 30); x.fillStyle = m.me ? '#e86a9a' : '#3a3654'; x.fill();
    lines.forEach((l, j) => txt(x, l, (m.me ? -bw : 0) + 28, -bh + 56 + j * 46, { px: 34, col: '#fff' })); if (m.me) txt(x, m.status ?? '✓✓ gesehen', -24, -16, { px: 20, w: 'bold', align: 'right', col: '#bfe8ff' }); x.restore(); yb -= bh + 24; }
  rr(x, X + 24, Y + h - 112, w - 130, 80, 40); x.fillStyle = '#2c2842'; x.fill(); txt(x, 'Nachricht …', X + 56, Y + h - 60, { px: 28, w: 'bold', col: '#77748c' });
  x.save(); x.translate(X + w - 62, Y + h - 72); x.fillStyle = '#e86a9a'; x.beginPath(); x.arc(0, 0, 40, 0, 7); x.fill(); txt(x, '➤', 2, 14, { px: 40, align: 'center', col: '#fff' }); x.restore();
  x.restore(); x.restore(); }
function ballPanel(x, tage, k, o = {}) { if (k <= 0 || k >= 1) return; const a = Math.min(1, k / 0.12) * Math.min(1, (1 - k) / 0.12); const p = ease(Math.min(1, k / 0.18)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, o.y ?? 430); x.rotate(-0.035); x.scale(0.85 + 0.15 * p, 0.85 + 0.15 * p);
  x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 30; rr(x, -440, -170, 880, 340, 34); const g = x.createLinearGradient(-440, -170, 440, 170); g.addColorStop(0, '#2a1640'); g.addColorStop(1, '#5a1a4a'); x.fillStyle = g; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 6; x.strokeStyle = '#e8c86a'; rr(x, -420, -150, 840, 300, 24); x.stroke();
  txt(x, '🎓 ABIBALL 2026', 0, -78, { px: 46, align: 'center', col: '#e8c86a' }); txt(x, 'NOCH', -250, 52, { px: 48, align: 'center', col: '#fff' });
  txt(x, String(Math.round(tage)), 30, 80, { px: 150, align: 'center', col: '#ff8ac8', stroke: 0 }); txt(x, 'TAGE', 270, 52, { px: 48, align: 'center', col: '#fff' }); txt(x, 'Dresscode: festlich ✨', 0, 135, { px: 28, w: 'bold', align: 'center', col: '#c8b0e0' }); x.restore(); }
function bigLabel(x, text, at, k, col = '#fff', bg = 'rgba(14,16,24,0.85)', px = 54) { if (k <= 0) return; const e = Math.min(1, k / 0.2); x.save(); x.scale(s, s); x.translate(at[0], at[1]); x.scale(0.7 + 0.3 * ease(e), 0.7 + 0.3 * ease(e)); x.globalAlpha = e; x.font = F('bold', px); const w = x.measureText(text).width + 70; panel(x, -w / 2, -px + 2, w, px * 2 - 4, 30, bg); txt(x, text, 0, px * 0.37, { px, align: 'center', col }); x.restore(); }
function bubble(x, text, at, k, px = 64) { if (k <= 0) return; const e = Math.min(1, k / 0.2); x.save(); x.scale(s, s); x.translate(at[0], at[1]); x.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e); x.globalAlpha = e; x.font = F('bold', px); const w = x.measureText(text).width + 70; x.fillStyle = '#fff'; x.strokeStyle = '#1a1a24'; x.lineWidth = 6; x.beginPath(); x.roundRect(-w / 2, -60, w, 110, 40); x.fill(); x.stroke(); txt(x, text, 0, 18, { px, align: 'center', col: '#1a1a24' }); x.restore(); }
// schwebende „Zzz“ über einem Punkt
const zzz = (p, t, k = 1) => x => { if (k <= 0) return; const q = proj(p); x.save(); x.scale(s, s); for (let i = 0; i < 3; i++) { const f = (t * 0.45 + i / 3) % 1; x.globalAlpha = Math.sin(f * Math.PI) * Math.min(1, k * 3); x.font = F('bold', 44 + i * 10); x.fillStyle = '#e8e4ff'; x.strokeStyle = '#2a2448'; x.lineWidth = 6; const X = q[0] + 30 + f * 90 + i * 10, Y = q[1] - 30 - f * 160; x.strokeText('Z', X, Y); x.fillText('Z', X, Y); } x.restore(); };
// gebogene Rücken-Linie (Banane) bzw. gerade Linie entlang der Wirbelsäule
function spine(x, d, k, bent = true) { if (k <= 0) return; d.updateMatrixWorld(true); const U = d.userData; const pts = [wpos(U.hips, [0, 0.05, -0.16]), wpos(U.torso, [0, 0.25, -0.2]), wpos(U.torso, [0, 0.5, -0.17]), wpos(U.head, [0, 0.08, -0.15])].map(p => proj(p));
  x.save(); x.scale(s, s); x.globalAlpha = Math.min(1, k * 3); x.lineCap = 'round'; x.lineWidth = 14; x.strokeStyle = bent ? '#ffd43b' : '#3ddc84'; x.setLineDash([2, 22]); x.beginPath(); const n = Math.max(2, Math.ceil(pts.length * clamp(k * 1.5)));
  x.moveTo(pts[0][0] / s, pts[0][1] / s); for (let i = 1; i < n; i++) x.lineTo(pts[i][0] / s, pts[i][1] / s); x.stroke(); x.restore(); }
const stamp = (t, word, t0) => x => HUD.fixStamp(x, s, W, H, word, clamp((t - t0) / 1.0));
const tag11 = (t, t0 = 0) => x => HUD.badge(x, s, 'TAG 11', since(t, t0, 0.2), HUD.COL.gruen);
function flashback10(t) { return x => { HUD.badge(x, s, '⏪ VOR 10 TAGEN · 03:12', 1, HUD.COL.lila); x.fillStyle = 'rgba(60,40,90,0.12)'; x.fillRect(0, 0, W, H); }; }
const CLEANR = (licht = 'tag', roll = 1) => R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: licht === 'tag' ? roll : 0.2, licht });
const LAMPR = () => R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 0, licht: 'lampe' });
const NROOM = () => R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 0, licht: 'nacht' });
const ROOMSTAND = [0.15, 0, 0.35];
function faceCam(d, k, dist0, dist1, side = 0.0, up = 0.0, fov = 40, y = 0.15) { const m = wpos(d.userData.head, [0, y, 0.14]); const n = wpos(d.userData.head, [0, y, 1]).sub(wpos(d.userData.head, [0, y, 0])).normalize(); const sideV = V(n.z, 0, -n.x);
  const p0 = m.clone().addScaledVector(n, dist0).addScaledVector(sideV, side).add(V(0, up, 0)), p1 = m.clone().addScaledVector(n, dist1).addScaledVector(sideV, side * 0.9).add(V(0, up, 0)); return { pos: p0.lerp(p1, ease(k)), target: m.clone(), fov, shadow: 2 }; }
function holdUp(d, o, p = [0, -0.07, 0.04], r = [0, 0, 0], arm = [-1.7, 0, 0.45], elb = -1.3, hand = 0) { d.userData.arms[hand].rotation.set(arm[0], arm[1], hand ? -arm[2] : arm[2]); d.userData.elbows[hand].rotation.set(elb, 0, 0); d.userData.hands[hand].add(o); o.position.set(...p); o.rotation.set(...r); o.visible = true; d.updateMatrixWorld(true); return o; }
const Ws = (i, word, k = 0) => { let c = 0; for (const w of K.SN[i].words) if (w.w.toLowerCase().replace(/[^a-zäöüß-]/g, '') === word) { if (c === k) return w.start; c++; } return K.SN[i].start; };

// ---------- Posen im Zimmer ----------
const SIDE = [0.2, 0, 0.3];   // Profil-Platz (Blick nach +x), Kamera von +z
function sideCam(k, d = 3.5, fov = 46) { const a = 0.62; return cam([0.2 + d * Math.sin(a), 1.2, 0.3 + d * Math.cos(a)], [0.2 + (d - 0.15) * Math.sin(a), 1.19, 0.3 + (d - 0.15) * Math.cos(a)], [0.3, 1.0, 0.3], [0.3, 1.0, 0.3], k, fov, 5); }
// zusammengerollt im Gamingstuhl (Heimstellung, schaut zur Kamera): Knie an der Brust, Kopf zur Seite, Brösel auf dem Kopf
function curled(t, d = leB) { chairHome(true); const ry = CH0.ry; const sp = CH0.p.clone().add(V(Math.sin(ry), 0, Math.cos(ry)).multiplyScalar(0.02)); const dd = place(d, [sp.x, 0, sp.z], ry, { sit: true, seatH: 0.56 }, 'neutral', t); const U = dd.userData;
  U.legs.forEach((l, i) => { l.rotation.set(-2.25, 0, (i ? -1 : 1) * 0.12); U.knees[i].rotation.x = 2.35; }); U.torso.rotation.x = 0.5; U.head.rotation.set(0.25, 0, 0.42);
  U.arms.forEach((a, i) => { a.rotation.set(-1.05, 0, (i ? -1 : 1) * 0.12); U.elbows[i].rotation.set(-1.25, 0, (i ? 1 : -1) * 0.5); }); closeEyes(dd); dd.position.y += 0.04 * Math.sin(t * 1.3) * 0.2; dd.updateMatrixWorld(true); return dd; }
function catOnHead(d, t) { d.updateMatrixWorld(true); const hp = wpos(d.userData.head, [0.02, 0.33, -0.02]); const c = catAt([hp.x, hp.y - 0.06, hp.z], CH0.ry + 1.3, 'lie', t); catSleep(); c.rotation.z = 0.35; c.updateMatrixWorld(true); return c; }
// am Schreibtisch zocken (Stuhl gedreht zum Monitor)
function zock(t, d = leB, face = 'grin') { chairDesk(); const dd = place(d, [1.15, 0, -0.74], Math.PI, { sit: true, seatH: 0.56, typing: true }, face, t); dd.userData.torso.rotation.x += 0.08; dd.userData.head.rotation.x = -0.25; dd.userData.arms.forEach((a, i) => { a.rotation.x = -1.05 + 0.04 * Math.sin(t * 17 + i * 2); }); dd.updateMatrixWorld(true); return dd; }
// im Bett liegen (Kopf am Kissen)
function inBed(t, d = leG, face = 'smug') { const dd = place(d, [-1.68, 0.64, -0.02], 0, { lie: true }, face, t); dd.rotation.x = -Math.PI / 2 + 0.12; closeEyes(dd); dd.updateMatrixWorld(true); return dd; }
function pillowOnBed() { E.scene.add(kissen); kissen.visible = true; kissen.position.set(-1.68, 0.67, -1.62); kissen.rotation.set(0, 0, 0); kissen.scale.setScalar(1); kissen.updateMatrixWorld(true); }
function hug(d, sc = 1) { const U = d.userData; U.torso.add(kissen); kissen.visible = true; kissen.position.set(0, 0.3, 0.27); kissen.rotation.set(Math.PI / 2 - 0.15, 0, 0); kissen.scale.setScalar(sc * 0.85); U.arms.forEach((a, i) => { a.rotation.set(-1.0, 0, (i ? -1 : 1) * 0.35); U.elbows[i].rotation.set(-1.0, (i ? 1 : -1) * 0.6, 0); }); d.updateMatrixWorld(true); }
function hipsHands(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(0.1, 0, (i ? -1 : 1) * 0.75); U.elbows[i].rotation.set(-1.5, (i ? 1 : -1) * 0.2, 0); }); d.updateMatrixWorld(true); }

// ---------- Abstimmung 6: MAKE-UP vs NÄGEL (wie F10) ----------
const bagP = new THREE.Group(); { const b = makeupBag(); b.scale.setScalar(0.7); bagP.add(b); bagP.position.set(0, -0.12, 0.08); }
const polP = new THREE.Group(); { const p = polish(0xe84a7a); p.scale.setScalar(2.0); polP.add(p); polP.position.set(0, -0.1, 0.08); }
const VS = K.voteSet({ ...LENA_KLEID, buckel: 0, augenringe: 0, muede: 0.15 }, bagP, polP, ['#d04a8a', '#8a4ad0']); [VS.L, VS.R].forEach(d => { addLena(d, { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); d.userData.head.add(goldGlasses()); addKleid(d, { art: 'ball' }); });
const VOPTS = [{ wort: 'MAKE-UP', zeile: 'Erst Clown, dann Glamour?' }, { wort: 'NÄGEL', zeile: 'Angekaut → Nagelstudio.' }];

const mirrorFrame = x => { x.save(); x.strokeStyle = '#f2eeea'; x.lineWidth = 34 * s; x.strokeRect(17 * s, 17 * s, W - 34 * s, H - 34 * s); x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 4 * s; x.strokeRect(40 * s, 40 * s, W - 80 * s, H - 80 * s); const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(200,220,255,0.08)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); };
// ---------- Shots (32 Sätze) ----------
const SH = [];
// 0–3 Intro (vorher): Gamingstuhl, Brösel auf dem Kopf, aufwachen um 16:30, Rücken krumm wie eine Banane
SH[0] = [(k, t) => { CLEANR('tag', 0.55); const d = curled(t); catOnHead(d, t); const h = head(d); return { c: cam([1.75, 1.35, 1.6], [1.68, 1.32, 1.45], [h.x - 0.1, h.y - 0.25, h.z], [h.x - 0.1, h.y - 0.25, h.z], k, 50, 4), mode: NACHM, draw: x => { tag11(t)(x); zzz(V(h.x, h.y + 0.2, h.z), t)(x); } }; }];
SH[1] = [(k, t) => { CLEANR('tag', 0.55); const wake = Wt('aufgewacht') - 0.1; const up = t > wake; const d = curled(t); const U = d.userData; if (up) { d.userData.setFace('shock'); U.head.rotation.set(0.05, 0, 0.1); }
  const jump = up ? Math.max(0, Math.sin(clamp((t - wake) / 0.45) * Math.PI)) * 0.35 : 0; const hp = wpos(U.head, [0.02, 0.33, -0.02]); const c = catAt([hp.x + (up ? 0.25 * clamp((t - wake) / 0.45) : 0), hp.y - 0.06 + jump, hp.z + (up ? 0.2 * clamp((t - wake) / 0.45) : 0)], CH0.ry + 1.3, up ? 'stand' : 'lie', t, up); if (!up) catSleep();
  const h = head(d); return { c: cam([h.x + 0.75, h.y + 0.05, h.z + 1.55], [h.x + 0.7, h.y + 0.04, h.z + 1.42], [h.x, h.y + 0.02, h.z], [h.x, h.y + 0.04, h.z], k, 46, 3), mode: NACHM, draw: x => { tag11(t)(x); if (up) bubble(x, 'MIAU! 🙀', [800, 480], since(t, wake + 0.1, 0.2), 52); } }; }];
SH[2] = [(k, t) => { CLEANR('tag', 0.55); chairHome(true); const st = ease(clamp(k * 1.4)); const d = place(leB, [0.55, 0, -0.05], 0.35, {}, 'angst', t); stretch(d, st * (1 - 0.6 * clamp((k - 0.7) / 0.3))); banana(d, 0.7);
  return { c: cam([0.15, 1.35, 2.6], [0.18, 1.33, 2.45], [0.5, 1.15, -0.05], [0.5, 1.15, -0.05], k, 48, 5), mode: NACHM, draw: x => { tag11(t)(x); K.counter(x, '⏰ AUFGEWACHT', '16:30', since(t, Ws(2, 'halb') - 0.15, 0.2), 430); bigLabel(x, 'NACHMITTAGS 🫠', [540, 1580], since(t, Ws(2, 'nachmittag') - 0.15, 0.2), '#ffd43b'); } }; }];
SH[3] = [(k, t) => { CLEANR('tag', 0.55); chairHome(true); const d = place(leB, SIDE, Math.PI / 2, { walk: t * 3, amp: 0.12 }, 'angst', t); banana(d, 1.1); d.position.x += 0.12 * k; d.updateMatrixWorld(true);
  return { c: sideCam(k), mode: NACHM, draw: x => { tag11(t)(x); spine(x, d, since(t, Ws(3, 'krumm') - 0.1, 0.4)); bigLabel(x, '🍌 BANANE', [540, 430], since(t, Ws(3, 'banane') - 0.1, 0.2), '#ffd43b'); } }; }];
// 4 Rückblende (wie F10)
SH[4] = [(k, t) => { R(); const d = sitBed(t, 'smug'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 1.6, h.y + 0.08, h.z + 0.7], [h.x + 1.3, h.y + 0.05, h.z + 0.55], [h.x, h.y - 0.22, h.z], [h.x, h.y - 0.2, h.z], k, 46, 4), mode: NIGHT, draw: flashback10(t) }; },
  (k, t) => { R(); phoneOnBed(); const kk = clamp(k / 0.62); const p0 = V(-0.45, 0, -0.1), p1 = V(PH_BED.x + 0.02, PH_BED.y - 0.005, PH_BED.z + 0.02); cat.visible = true; cat.position.lerpVectors(p0, p1, ease(kk)); cat.position.y += Math.sin(kk * Math.PI) * 0.45; cat.rotation.set(0, -Math.PI / 2, 0); cat.userData.pose(kk < 1 ? 'walk' : 'stand', t);
    if (kk >= 1) { const sq = Math.max(0, 1 - (k - 0.62) / 0.15); cat.scale.set(1 + 0.1 * sq, 1 - 0.15 * sq, 1 + 0.1 * sq); } else cat.scale.setScalar(1);
    return { c: cam([-0.95, 0.95, 1.2], [-1.0, 0.92, 1.1], [-1.0, 0.55, -0.12], [-1.15, 0.6, -0.12], k, 54, 4), mode: NIGHT, draw: x => { flashback10(t)(x); if (k > 0.64) bigLabel(x, '*PLOPP* ✓ GESENDET', [540, 520], clamp((k - 0.64) / 0.12), '#ffd43b'); } }; },
  (k, t) => { R(); const d = sitBed(t, 'shock'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 0.8, h.y, h.z + 0.3], [h.x + 0.7, h.y, h.z + 0.26], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: NIGHT,
    draw: x => { dim(0.45)(x); phoneUI(x, 1, { msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊', k: clamp(k * 2.5) }], t }); flashback10(t)(x); } }; }];
// 5–6 Das Problem: Kapuze, Ball in 4 Tagen
const probShot = (k, t) => { R(); const d = lena(ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { d, c: cam([h.x, h.y - 0.05, h.z + 1.7], [h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3) }; };
SH[5] = [(k, t) => { const { c } = probShot(k * 0.3, t); return { c, mode: NIGHT, draw: x => bigLabel(x, '⚠️ PROBLEM', [540, 430], since(t, S(5), 0.2), '#ff4d4d') }; }];
SH[6] = [(k, t) => { const { d, c } = probShot(0.3 + 0.7 * k, t); return { c, mode: NIGHT,
  draw: x => { HUD.arrowLabel(x, s, 'KAPUZE SEIT KLASSE 7', proj(wpos(d.userData.head, [0.13, 0.36, 0])), [700, 420], since(t, Wt('kapuze'), 0.25) * (t < Wt('ball') - 0.2 ? 1 : 0)); ballPanel(x, 4, clamp((t - Wt('ball') + 0.1) / 1.9), { y: 330 }); } }; }];
// 7–8 Und jetzt das, was knapp verloren hat: Schlaf.
const KO = t => K.KOMM(t, S(7) + 0.2, 'schlafmuetze.lu', 'SCHLAF!! ihre augenringe haben schon eigene augenringe 😭💤', '2.906', '· Folge 9');
SH[7] = [(k, t) => { CLEANR(); const d = place(leB, ROOMSTAND, -0.15, {}, 'neutral', t); banana(d, 0.6); return { c: cam([0.05, 1.55, 3.2], [0.07, 1.55, 3.0], [0.12, 1.5, 0.3], [0.12, 1.5, 0.3], k, 48, 5), mode: DAY, draw: x => { KO(t)(x); tag11(t, S(7))(x); } }; }];
SH[8] = [(k, t) => { CLEANR(); const d = place(leB, ROOMSTAND, -0.15, {}, 'angst', t); banana(d, 0.6); const h = head(d); return { c: cam([h.x + 0.1, h.y - 0.05, h.z + 1.65], [h.x + 0.1, h.y - 0.05, h.z + 1.45], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.1, h.z], k, 42, 3), mode: DAY,
  draw: x => { tag11(t)(x); bigLabel(x, '💤 SCHLAF', [540, 430], since(t, S(8) - 0.05, 0.2), '#a98bff'); HUD.arrowLabel(x, s, 'AUGENRINGE 🌑', proj(wpos(d.userData.head, [0.06, 0.14, 0.18])), [760, 1580], since(t, S(8) + 0.15, 0.25)); } }; }];
// 9–11 Problem: zockt bis vier, schläft zusammengerollt im Gamingstuhl, Brösel auf dem Kopf → Rücken rund
SH[9] = [(k, t) => { NROOM(); const d = zock(t); const kk = clamp((t - S(9)) / (S(10) - S(9))); const hh = 23 + Math.floor(5 * ease(kk)); const mm = Math.floor((5 * ease(kk) % 1) * 60);
  return { c: cam([1.6, 1.62, 0.05], [1.58, 1.6, -0.02], [1.1, 1.1, -1.65], [1.1, 1.1, -1.65], k, 54, 4), mode: ZOCK, draw: x => { K.counter(x, '🎮 ZOCKEN', `${String(hh % 24).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, since(t, S(9), 0.2), 430); bigLabel(x, 'BIS 4 UHR 🌙', [540, 1580], since(t, Ws(9, 'vier') - 0.15, 0.2), '#ff8ac8'); } }; }];
SH[10] = [(k, t) => { NROOM(); const d = curled(t); const h = head(d); return { c: cam([1.85, 1.45, 1.75], [1.78, 1.42, 1.6], [h.x - 0.1, h.y - 0.3, h.z], [h.x - 0.1, h.y - 0.3, h.z], k, 50, 4), mode: ZOCK, draw: x => { zzz(V(h.x, h.y + 0.1, h.z), t)(x); bigLabel(x, '🌀 ZUSAMMENGEROLLT', [540, 430], since(t, Ws(10, 'zusammengerollt') - 0.15, 0.2), '#ffd43b'); } }; },
  (k, t) => { NROOM(); const d = curled(t); const c = catOnHead(d, t); const h = wpos(c.userData.head); return { c: cam([h.x + 0.8, h.y + 0.05, h.z + 1.35], [h.x + 0.75, h.y + 0.04, h.z + 1.25], [h.x - 0.05, h.y - 0.22, h.z], [h.x - 0.05, h.y - 0.22, h.z], k, 46, 3), mode: ZOCK,
    draw: x => { zzz(V(h.x, h.y + 0.05, h.z), t + 0.4)(x); HUD.arrowLabel(x, s, 'BRÖSEL 😼', proj(h), [300, 470], since(t, Ws(10, 'brösel') - 0.1, 0.25)); HUD.arrowLabel(x, s, 'LENAS KOPF', proj(head(d, 0.1)), [760, 1580], since(t, Ws(10, 'kopf') - 0.1, 0.25)); } }; }];
SH[11] = [(k, t) => { CLEANR('tag', 0.8); chairHome(true); const d = place(leB, SIDE, Math.PI / 2, {}, 'sad', t); banana(d, 1.15);
  return { c: sideCam(k), mode: DAY, draw: x => { K.counter(x, '☀️ MORGENS', '07:00', since(t, S(11), 0.2), 430); spine(x, d, since(t, Ws(11, 'rücken') - 0.15, 0.4)); bigLabel(x, 'RUND 🍌', [540, 1580], since(t, Ws(11, 'rund') - 0.1, 0.2), '#ffd43b'); } }; }];
// 12–15 Verbesserung 1: Handy-Gefängnis
SH[12] = [(k, t) => { LAMPR(); jailOnDesk(); jailText('BEREIT'); const d = place(leB, [0.55, 0, -0.55], -0.4, {}, 'smug', t); hipsHands(d);
  return { c: cam([-0.2, 1.6, 1.8], [-0.15, 1.58, 1.65], [0.6, 1.2, -0.8], [0.6, 1.2, -0.8], k, 52, 5), mode: NIGHT, draw: x => bigLabel(x, 'VERBESSERUNG 1', [540, 430], since(t, S(12), 0.2), '#ffd43b') }; }];
SH[13] = [(k, t) => { LAMPR(); chairAside(); jailOnDesk(); jailText('BEREIT'); const p = wpos(jail, [0, 0.12, 0]); return { c: cam([p.x - 0.3, p.y + 0.12, p.z + 0.95], [p.x - 0.25, p.y + 0.1, p.z + 0.8], [p.x, p.y - 0.04, p.z], [p.x, p.y - 0.04, p.z], k, 46, 3), mode: NIGHT,
  draw: x => bigLabel(x, '⛓️ HANDY-GEFÄNGNIS', [540, 430], since(t, Ws(13, 'handy-gefängnis') - 0.15, 0.2), '#ff8ac8') }; }];
SH[14] = [(k, t) => { LAMPR(); chairAside(); jailOnDesk(); const drop = clamp((t - Ws(14, 'box') + 0.3) / 0.45); const locked = t > Ws(14, 'zeitschloss') - 0.1; jailText(locked ? '🔒 08:00' : '22:00', locked ? '#ff5a5a' : '#3aff8a');
  phone.visible = true; phone.scale.setScalar(1.25); const jp = wpos(jail); phone.position.set(jp.x, jp.y + 0.5 - 0.38 * ease(drop), jp.z); phone.rotation.set(0, 0.25, 0.1 * (1 - drop)); phone.userData.glow.intensity = 0.3; phone.updateMatrixWorld(true);
  const p = wpos(jail, [0, 0.14, 0]); return { c: cam([p.x - 0.15, p.y + 0.12, p.z + 0.85], [p.x - 0.12, p.y + 0.1, p.z + 0.75], [p.x, p.y + 0.06, p.z], [p.x, p.y + 0.06, p.z], k, 50, 3), mode: NIGHT,
    draw: x => { K.counter(x, '🕙 ABENDS', '22:00', since(t, Ws(14, 'zehn') - 0.15, 0.2), 430); HUD.arrowLabel(x, s, 'ZEITSCHLOSS 🔒', proj(wpos(jail, [0, 0.22, 0.07])), [760, 1580], since(t, Ws(14, 'zeitschloss') - 0.1, 0.25)); } }; }];
SH[15] = [(k, t) => { LAMPR(); chairAside(); E.scene.add(jail); jail.visible = true; jail.position.set(-0.22, 0.004, -0.42); jail.rotation.set(0, Math.PI / 2 - 0.35, 0); jail.updateMatrixWorld(true);
  jailText('🔒 07:' + String(59 - Math.floor(clamp((t - S(15)) / 1.8) * 59)).padStart(2, '0'), '#ff5a5a'); phone.visible = true; phone.scale.setScalar(1.25); const jp = wpos(jail); phone.position.set(jp.x, jp.y + 0.12, jp.z); phone.rotation.set(0, Math.PI / 2 - 0.35, 0); phone.userData.glow.intensity = 0.25; phone.updateMatrixWorld(true);
  const d = place(leB, SEAT, Math.PI / 2, { sit: true, seatH: 0.6 }, 'angst', t); const U = d.userData; U.torso.rotation.x += 0.3; U.head.rotation.set(0.05, 0, 0); U.arms.forEach((a, i) => { a.rotation.set(-0.7, 0, (i ? -1 : 1) * 0.15); U.elbows[i].rotation.set(-1.2, 0, 0); }); d.updateMatrixWorld(true);
  const h = head(d); const kk = clamp((t - S(15)) / (S(16) - S(15))); const mm = Math.floor(60 * ease(kk));
  return { c: cam([1.4, 1.0, -0.38], [1.3, 0.99, -0.39], [h.x + 0.45, 0.72, h.z], [h.x + 0.45, 0.74, h.z], k, 54, 4), mode: NIGHT, draw: x => { K.counter(x, '👀 STARRT', `22:${String(Math.min(59, mm)).padStart(2, '0')}`, since(t, S(15), 0.2), 250); stamp(t, 'HANDY-GEFÄNGNIS', S(16) - 1.0)(x); } }; }];
// 16–19 Verbesserung 2: richtiges Kissen + Körbchen für Brösel (der lieber im Karton schläft)
SH[16] = [(k, t) => { CLEANR(); const d = place(leB, [0.1, 0, 0.3], 0.2, {}, 'grin', t); hug(d, 1);
  return { c: cam([0.3, 1.6, 3.0], [0.27, 1.58, 2.85], [0.1, 1.3, 0.3], [0.1, 1.3, 0.3], k, 48, 5), mode: DAY, draw: x => bigLabel(x, 'VERBESSERUNG 2', [540, 430], since(t, S(16), 0.2), '#ffd43b') }; }];
SH[17] = [(k, t) => { CLEANR(); const d = place(leB, [0.1, 0, 0.3], 0.2, {}, 'grin', t); hug(d, 1 + 0.04 * Math.sin(t * 9)); const kp = wpos(kissen);
    return { c: cam([kp.x + 0.25, kp.y + 0.55, kp.z + 1.9], [kp.x + 0.22, kp.y + 0.53, kp.z + 1.75], [kp.x, kp.y + 0.22, kp.z], [kp.x, kp.y + 0.22, kp.z], k, 46, 3), mode: DAY, draw: x => bigLabel(x, '☁️ RICHTIGES KISSEN', [540, 430], since(t, Ws(17, 'kissen') - 0.15, 0.2), '#7ad0ff') }; }];
SH[18] = [(k, t) => { CLEANR(); korbKarton(); const d = place(leB, [-0.55, 0, 0.6], 0.9, {}, 'grin', t); hipsHands(d); const kp = V(...KORBP).add(V(0, 0.1, 0));
  return { c: cam([-0.1, 1.3, 3.1], [-0.08, 1.28, 2.95], [-0.25, 0.75, 0.45], [-0.25, 0.75, 0.45], k, 56, 4), mode: DAY, draw: x => HUD.arrowLabel(x, s, 'KÖRBCHEN 🐾', proj(kp), [760, 1580], since(t, Ws(18, 'körbchen') - 0.15, 0.25)) }; }];
SH[19] = [(k, t) => { CLEANR(); korbKarton(); const kk = clamp(k * 1.15); const a = V(-0.7, 0, 0.0), b = V(0.6, 0, 0.6); const p = a.clone().lerp(b, ease(kk)); catAt([p.x, 0, p.z], Math.atan2(b.x - a.x, b.z - a.z), kk < 1 ? 'walk' : 'stand', t, true);
    return { c: cam([0.1, 1.05, 2.4], [0.12, 1.02, 2.3], [0.1, 0.2, 0.35], [0.25, 0.2, 0.4], k, 50, 3), mode: DAY, draw: x => HUD.arrowLabel(x, s, 'IGNORIERT ❌', proj(V(...KORBP).add(V(0, 0.12, 0))), [300, 1580], since(t, Ws(19, 'ignoriert') - 0.1, 0.25)) }; },
  (k, t) => { CLEANR(); korbKarton(); const kp = V(...KARTP); const c = catAt([kp.x, 0.02, kp.z], 0.4 + Math.PI, 'lie', t); catSleep(); const h = wpos(c.userData.head);
    return { c: cam([kp.x - 0.35, 0.75, kp.z + 0.85], [kp.x - 0.32, 0.72, kp.z + 0.78], [kp.x, 0.2, kp.z], [kp.x, 0.2, kp.z], k, 46, 3), mode: DAY, draw: x => { HUD.arrowLabel(x, s, 'KARTON 📦', proj(V(kp.x + 0.2, 0.3, kp.z)), [760, 470], since(t, Ws(19, 'karton') - 0.1, 0.25)); zzz(h, t)(x); stamp(t, 'KISSEN', S(20) - 1.0)(x); } }; }];
// 20–24 Verbesserung 3: aufrecht stehen – Zettel am Spiegel, jedes Mal aufrichten
SH[20] = [(k, t) => { CLEANR(); const d = place(leB, SIDE, Math.PI / 2, {}, 'neutral', t); banana(d, 1.0 - 0.6 * ease(clamp((k - 0.3) / 0.6))); return { c: sideCam(k), mode: DAY, draw: x => bigLabel(x, 'VERBESSERUNG 3', [540, 430], since(t, S(20), 0.2), '#ffd43b') }; }];
SH[21] = [(k, t) => { CLEANR(); const d = place(leG, SIDE, Math.PI / 2, {}, 'smug', t); tall(d); return { c: sideCam(k), mode: DAY, draw: x => { spine(x, d, since(t, S(21) + 0.1, 0.4), false); bigLabel(x, '📏 AUFRECHT STEHEN', [540, 430], since(t, Ws(21, 'aufrecht') - 0.15, 0.2), '#3ddc84'); } }; }];
const MSTAND = [Z.RW - 1.4, 0, 0.26];
function mirCam(d, k, back = 0.0) { const h = head(d, 0.12); return { pos: V(Z.RW - 0.08 - back, h.y + 0.12, h.z + 0.02 + 0.02 * k), target: V(h.x, h.y - 0.12, h.z), fov: 58, shadow: 3 }; }
SH[22] = [(k, t) => { CLEANR(); note.visible = false; const d = place(leB, MSTAND, Math.PI / 2, {}, 'smug', t); banana(d, 0.4); const U = d.userData; U.arms[0].rotation.set(-1.6, 0, 0.2); U.elbows[0].rotation.set(-0.3, 0, 0); d.updateMatrixWorld(true);
    return { c: mirCam(d, k), mode: DAY, draw: x => { mirrorFrame(x); bigLabel(x, 'SPIEGEL 🪞', [540, 430], since(t, Ws(22, 'spiegel') - 0.15, 0.2), '#7ad0ff'); } }; },
  (k, t) => { CLEANR(); note.visible = true; const stick = ease(clamp((t - Ws(22, 'zettel') + 0.1) / 0.5)); note.scale.setScalar(Math.max(0.001, stick)); const d = place(leB, [Z.RW - 0.75, 0, 0.75], Math.PI / 2 + 0.75, {}, 'smug', t); banana(d, 0.4);
    return { c: cam([0.95, 1.4, 2.6], [0.97, 1.39, 2.5], [Z.RW - 0.45, 1.25, 0.3], [Z.RW - 0.45, 1.3, 0.3], k, 50, 4), mode: DAY, draw: x => HUD.arrowLabel(x, s, 'ZETTEL 📝', proj(wpos(note)), [760, 470], since(t, Ws(22, 'zettel') - 0.1, 0.25)) }; }];
function noteCard(x, t) { const ws = [['schultern', 'Schultern runter ↓'], ['kopf', 'Kopf hoch ↑'], ['kapuze', 'Kapuze unten ✓']]; const k0 = since(t, S(23) - 0.05, 0.25); if (k0 <= 0) return; x.save(); x.scale(s, s); x.globalAlpha = Math.min(1, k0 * 3); x.translate(540, 390); x.rotate(-0.04); const sc = (0.85 + 0.15 * ease(k0)) * 0.78; x.scale(sc, sc);
  x.shadowColor = 'rgba(0,0,0,0.45)'; x.shadowBlur = 26; x.fillStyle = '#ffe866'; x.fillRect(-330, -230, 660, 460); x.shadowColor = 'transparent'; x.fillStyle = 'rgba(240,235,215,0.85)'; x.fillRect(-90, -255, 180, 46);
  ws.forEach(([w, l], i) => { const a = since(t, Ws(23, w) - 0.1, 0.2); if (a <= 0) return; x.globalAlpha = a; txt(x, l, -280, -110 + i * 120, { px: 62, col: '#2a3a8a' }); }); x.restore(); }
SH[23] = [(k, t) => { CLEANR(); const d = place(leB, MSTAND, Math.PI / 2, {}, 'neutral', t); banana(d, 0.8 * (1 - ease(clamp((t - S(23)) / (S(24) - S(23)))))); return { c: mirCam(d, k), mode: DAY, draw: x => { mirrorFrame(x); dim(0.25)(x); noteCard(x, t); } }; }];
// Vorbeigehen am Spiegel: krumm → beim Spiegel kurzer Blick, richtet sich auf (zweimal, hin und zurück)
function passBy(k, t, dir) { CLEANR(); note.visible = true; note.scale.setScalar(1); const z0 = -0.6, z1 = 1.15; const z = z0 + (z1 - z0) * k; const past = z > 0.15;
  const d = place(past ? leG : leB, [Z.RW - 0.7, 0, z], 0, { walk: t * 7.5, amp: 0.35 }, past ? 'smug' : 'neutral', t); if (past) tall(d); else banana(d, 1.0); d.userData.head.rotation.y = 0.7 * Math.max(0, 1 - Math.abs(z - 0.22) / 0.4); d.updateMatrixWorld(true); if (past) K.glitter(d, t, 0.1); return { d, past }; }
SH[24] = [(k, t) => { const { past } = passBy(k, t, 1); return { c: cam([0.95, 1.35, 2.6], [0.97, 1.34, 2.5], [Z.RW - 0.65, 1.0, -0.1], [Z.RW - 0.65, 1.0, 0.0], k, 56, 5), mode: DAY, draw: x => { K.counter(x, '🪞 VORBEIGEHEN', '× 1', 1, 430); if (past) bigLabel(x, '✓ AUFGERICHTET', [540, 1580], 1, '#3ddc84'); } }; },
  (k, t) => { const { past } = passBy(k, t, 2); return { c: cam([0.75, 1.3, 2.55], [0.77, 1.29, 2.45], [Z.RW - 0.65, 1.0, -0.05], [Z.RW - 0.65, 1.0, 0.05], k, 58, 5), mode: DAY, draw: x => { K.counter(x, '🪞 VORBEIGEHEN', '× 2', 1, 430); if (past) bigLabel(x, '✓ AUFGERICHTET', [540, 1580], 1, '#3ddc84'); } }; }];
// 25 Nach drei Nächten: Augenringe weg, Rücken gerade
SH[25] = [(k, t) => { NROOM(); pillowOnBed(); korbKarton(); const n = Math.min(3, 1 + Math.floor(k * 3)); const d = inBed(t, leG, 'smug'); const kp = V(...KARTP); catAt([kp.x, 0.02, kp.z], 0.4 + Math.PI, 'lie', t); catSleep(); const h = head(d);
    return { c: cam([-0.35, 1.85, 1.0], [-0.4, 1.82, 0.9], [-1.65, 0.6, -1.05], [-1.65, 0.6, -1.1], k, 56, 4), mode: ZOCK, draw: x => { K.counter(x, '🌙 NACHT', `${n} / 3`, 1, 430); zzz(V(h.x + 0.1, h.y + 0.1, h.z), t)(x); } }; },
  (k, t) => { CLEANR(); const d = place(leG, ROOMSTAND, 0.0, {}, 'grin', t); tall(d); return { c: faceCam(d, k, 1.35, 1.2, 0.05, -0.02, 40, 0.12), mode: DAY, draw: x => HUD.arrowLabel(x, s, 'AUGENRINGE WEG ✓', proj(wpos(d.userData.head, [0.06, 0.14, 0.18])), [760, 1580], since(t, Ws(25, 'augenringe') - 0.15, 0.25)) }; },
  (k, t) => { CLEANR(); const d = place(leG, SIDE, Math.PI / 2, {}, 'smug', t); tall(d); return { c: sideCam(k), mode: DAY, draw: x => { spine(x, d, since(t, Ws(25, 'rücken') - 0.15, 0.4), false); bigLabel(x, 'GERADE ✓', [540, 430], since(t, Ws(25, 'gerade') - 0.1, 0.2), '#3ddc84'); stamp(t, 'HALTUNG', S(26) - 1.0)(x); } }; }];
// 26 Vorher/Nachher-Wisch (Profil) + Regler 83 → 87
let vnA = null, vnB = null; const VNC = { pos: V(0.2 + 3.4 * Math.sin(0.62), 1.2, 0.3 + 3.4 * Math.cos(0.62)), target: V(0.3, 1.0, 0.3), fov: 46, shadow: 5 };
function vnShots() { if (vnA) return; CLEANR(); let d = place(leB, SIDE, Math.PI / 2, {}, 'sad', 0); banana(d, 1.15); vnA = K.shot(VNC, DAY); hideAll(); CLEANR(); d = place(leG, SIDE, Math.PI / 2, {}, 'grin', 0); tall(d); vnB = K.shot(VNC, DAY); hideAll(); }
SH[26] = [(k, t) => { vnShots(); CLEANR(); const wk = clamp((t - Wt('nachher') + 0.15) / 0.35);
    return { c: VNC, mode: DAY, draw: x => { x.drawImage(vnA, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(vnB, 0, 0); x.restore(); x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } HUD.badge(x, s, wk < 0.5 ? 'VORHER 🍌' : 'NACHHER 👑', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); } }; },
  (k, t) => { CLEANR(); const d = place(leG, ROOMSTAND, -0.3 + 0.25 * Math.sin(t * 2.2), {}, 'grin', t); tall(d); hipsHands(d); K.glitter(d, t, 0.14);
    return { c: cam([0.1, 1.4, 3.4], [0.12, 1.4, 3.25], [0.15, 1.3, 0.35], [0.15, 1.3, 0.35], k, 50, 5), mode: DAY, draw: x => HUD.chadMeter(x, s, 83, 87, clamp(k * 1.1), { y: 330, titel: 'STAND NACH TAG 11', links: 'HOODIE-GOBLIN', rechts: 'BALLKÖNIGIN', emos: ['🧌', '😬', '🙂', '👑'] }) }; }];
// 27–28 Überleitung: blass im Spiegel, Nägel abgekaut
SH[27] = [(k, t) => { CLEANR(); const d = place(leG, MSTAND, Math.PI / 2, {}, 'grin', t); tall(d); hipsHands(d);
    return { c: mirCam(d, k, 0.0), mode: DAY, draw: x => { mirrorFrame(x); bigLabel(x, 'AUSGESCHLAFEN ✓', [540, 430], since(t, Ws(27, 'ausgeschlafen') - 0.15, 0.2), '#3ddc84'); } }; },
  (k, t) => { CLEANR(); const d = place(leG, ROOMSTAND, 0.0, {}, 'angst', t); tall(d); return { c: faceCam(d, k, 1.3, 1.18, 0.08, -0.02, 40, 0.1), mode: DAY, draw: x => { mirrorFrame(x); HUD.arrowLabel(x, s, 'BLASS 👻', proj(wpos(d.userData.head, [0.07, 0.07, 0.15])), [300, 470], since(t, Ws(27, 'blass') - 0.15, 0.25)); } }; }];
SH[28] = [(k, t) => { CLEANR(); const d = place(leG, ROOMSTAND, 0.0, {}, 'angst', t); tall(d); const U = d.userData; U.arms[0].rotation.set(-1.45, 0.0, 0.35); U.elbows[0].rotation.set(-1.35, 0, 0); d.updateMatrixWorld(true);
  const hp = wpos(U.hands[0], [0, -0.09, 0]); const n = wpos(U.hands[0], [0, -0.09, -1]).sub(hp).normalize(); const p0 = hp.clone().addScaledVector(n, 0.42).add(V(0.02, 0.06, 0)), p1 = hp.clone().addScaledVector(n, 0.34).add(V(0.02, 0.05, 0));
  return { c: { pos: p0.lerp(p1, ease(k)), target: hp, fov: 40, shadow: 2 }, mode: DAY, draw: x => { HUD.arrowLabel(x, s, 'ABGEKAUT 😬', proj(hp), [540, 470], since(t, Ws(28, 'abgekaut') - 0.15, 0.25)); } }; }];
// 29–31 Abstimmung MAKE-UP / NÄGEL mit Hervorhebung
const VSD = (side, a) => x => { if (a <= 0) return; x.save(); x.fillStyle = `rgba(12,12,18,${0.58 * a})`; x.fillRect(side ? W / 2 : 0, 0, W / 2, H); x.restore(); };
const voteF = (p0, p1, mode) => (k, t) => { hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i));
  const aL = mode === 0 ? since(t, S(29) - 0.04, 0.2) : 0, aR = mode === 1 ? since(t, S(30) - 0.04, 0.2) : 0; VS.L.scale.setScalar(mode === 0 ? 1.05 : 1); VS.R.scale.setScalar(mode === 1 ? 1.05 : 1); VS.L.userData.setFace(mode === 0 ? 'grin' : 'neutral'); VS.R.userData.setFace(mode === 1 ? 'grin' : 'sad');
  return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: L.STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, unter: 'LENA MACHT, WAS IHR WÄHLT →' }); VSD(1, aL)(x); VSD(0, aR)(x); } }; };
SH[29] = [voteF([-300, 1.0, 8.4], [-300, 1.0, 8.0], 0)]; SH[30] = [voteF([-300, 1.0, 8.0], [-300, 1.0, 7.7], 1)]; SH[31] = [voteF([-300, 1.0, 7.7], [-300, 1.0, 7.4], 2)];

K.finish(SH, { KEY: { lena: 'pink', aufgewacht: 'gelb', halb: 'gelb', nachmittag: 'gelb', krumm: 'rot', banane: 'gelb', kater: 'gelb', versehen: 'rot', schwarm: 'pink', jonas: 'blau', abiball: 'gelb', problem: 'rot', kapuze: 'rot', '10': 'gelb', '4': 'gelb', schlaf: 'lila',
    zockt: 'rot', nacht: 'lila', zusammengerollt: 'gelb', gamingstuhl: 'pink', brösel: 'gelb', kopf: 'gelb', rund: 'rot', verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', '3': 'gruen', 'handy-gefängnis': 'pink', zeitschloss: 'rot', box: 'blau', stunde: 'rot',
    kissen: 'blau', körbchen: 'pink', ignoriert: 'rot', karton: 'gelb', aufrecht: 'gruen', zettel: 'gelb', spiegel: 'blau', schultern: 'gruen', hoch: 'gruen', unten: 'gruen', augenringe: 'gruen', gerade: 'gruen', vorher: 'rot', nachher: 'gruen', 'ballkönigin-haltung': 'gruen',
    ausgeschlafen: 'gruen', blass: 'rot', nägel: 'lila', abgekaut: 'rot', 'make-up': 'pink', wort: 'gelb' },
  NUM: { zehn: '10', vier: '4', drei: '3' }, CAPY: { 29: 0.62, 30: 0.62, 31: 0.62 } });
