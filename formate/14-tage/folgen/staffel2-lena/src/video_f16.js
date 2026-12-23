// Staffel 2 „Lena“ – Folge 16: DER ABIBALL (Finale 1). Gewinner der letzten Abstimmung LIMOUSINE/FAHRRAD (Vorlauf → Limousine laut Plan, Sparschwein: 5 Cent + Knopf → doch Fahrrad).
// Danach gehört die Folge Jonas: Aula (aula.js, AX = 1700), Jonas (jonas.js v2) im Smoking erkennt sie nicht, Kinnlade + Glas fallen, „Wow“; Punsch;
// hinter der Säule die Wette (Kumpel aus finale_figuren.js lacht mit); Gläser fallen, Jonas dreht sich um. Ende: TANZEN / GEHEN. Timing f16/plan/timeline.json
// Lenas Ball-Look (README 23.12.): Ballkleid (kleid.js 'ball'), Dutt (haare.js 'dutt'), Kontaktlinsen, Make-up 'schoen' + slim, Gelnägel, rote Heels, Brauen aus lena_look.js.
import { initSerie, L, NEBEN } from './serie.js';
import { LENA_TAG1, addLena, makeCat, makePhone } from './lena.js';
import { addHaare } from './haare.js';
import { addKleid } from './kleid.js';
import { addHeels, addMakeup, contactShine } from './lena_outfit.js';
import { addNails } from './naegel.js';
import { browsOf, cleanUp } from './lena_look.js';
import { makeJonas, addSmoking } from './jonas.js';
import { makeFreund, FREUND } from './finale_figuren.js';
import { buildAula, AX, FY, AULA_L, makeFahrrad, sparschwein, scherben, muenze5, knopf, hammer, punschGlas, limousine } from './aula.js';
import { rosePin } from './laeden.js';
import { fahrrad, stretchLimo } from './fahrzeuge.js';
import { panel, txt, rr, F } from './hud.js';
const K = await initSerie(16, { lena: true });
const { THREE, E, V, ease, clamp, person, prop, onHide, hideAll, place, proj, wpos, cam, room, S, Wt, since, head, HUD, s, W, H, M, box, sphere, cyl, Z } = K;
const R = (st = {}) => { hideAll(); room({ kakerlake: false, ...st }); };
const dim = (a) => x => { x.fillStyle = `rgba(0,0,0,${a})`; x.fillRect(0, 0, W, H); };
const NIGHT = { ...L.NIGHT, exp: 1.18, hemi: [0x8a96d8, 0x3a2a3a, 1.1] };
const ZA = Z.A || Z;

// ---------- Rückblende-Figur + Kater + Handy (wie F15) ----------
const le = addLena(person(LENA_TAG1));
const cat = makeCat(); E.scene.add(cat); onHide.push(() => { cat.visible = false; cat.rotation.set(0, 0, 0); cat.scale.setScalar(1); });
const phone = makePhone(); phone.scale.setScalar(1.5); E.scene.add(phone); onHide.push(() => { phone.visible = false; phone.userData.glow.intensity = 0; });
function lena(p, ry, ps = {}, face = 'neutral', t = 0, hood = true) { le.userData.setHood(hood); return place(le, p, ry, ps, face, t); }
{ const x = phone.userData.ctx; const g = x.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#2a2440'); g.addColorStop(1, '#151320'); x.fillStyle = g; x.fillRect(0, 0, 270, 560);
  x.fillStyle = '#e86a9a'; x.beginPath(); x.roundRect(60, 300, 190, 60, 18); x.fill(); x.fillStyle = '#3a3850'; x.beginPath(); x.roundRect(20, 200, 170, 50, 18); x.fill(); x.fillStyle = '#e9e6f2'; x.fillRect(0, 0, 270, 44); phone.userData.tex.needsUpdate = true; }
const SEAT = [-1.28, 0, -0.55], PH_BED = V(-1.52, 0.635, -0.12);
function phoneOnBed() { phone.visible = true; phone.position.copy(PH_BED); phone.rotation.set(-Math.PI / 2, 0, 0.5); phone.userData.glow.intensity = 0.6; }
function phoneInHand(d) { phone.visible = true; d.updateMatrixWorld(true); const a = wpos(d.userData.hands[0]), b = wpos(d.userData.hands[1]); const m = a.clone().add(b).multiplyScalar(0.5); const hp = head(d, 0.05);
  phone.position.copy(m).add(V(0, 0.03, 0)); phone.lookAt(hp); phone.userData.glow.intensity = 0.55; }
function handsUp(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.75, 0, (i ? -1 : 1) * 0.22); U.elbows[i].rotation.set(-1.25, 0, (i ? 1 : -1) * 0.35); }); d.updateMatrixWorld(true); }
function sitBed(t, face = 'neutral', hood = true, hands = true) { const d = lena(SEAT, Math.PI / 2, { sit: true, seatH: 0.6 }, face, t, hood);
  if (hands) { handsUp(d); d.userData.head.rotation.x = 0.28; d.updateMatrixWorld(true); }
  return d; }
// ---------- 2D ----------
function phoneUI(x, k, o = {}) { if (k <= 0) return; const a = ease(Math.min(1, k / 0.25)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, o.y ?? 770 + (1 - a) * 60); const sc = (o.sc ?? 1) * (0.92 + 0.08 * a); x.scale(sc, sc);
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
  rr(x, X + 24, Y + h - 112, w - 130, 80, 40); x.fillStyle = '#2c2842'; x.fill(); txt(x, 'Nachricht …', X + 56, Y + h - 60, { px: 28, w: 'bold', col: '#77748c' });
  x.save(); x.translate(X + w - 62, Y + h - 72); x.fillStyle = '#e86a9a'; x.beginPath(); x.arc(0, 0, 40, 0, 7); x.fill(); txt(x, '➤', 2, 14, { px: 40, align: 'center', col: '#fff' }); x.restore();
  x.restore(); x.restore(); }
function ballPanelHeute(x, k, o = {}) { if (k <= 0 || k >= 1) return; const a = Math.min(1, k / 0.12) * Math.min(1, (1 - k) / 0.12); const p = ease(Math.min(1, k / 0.18)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, o.y ?? 430); x.rotate(-0.035); x.scale(0.85 + 0.15 * p, 0.85 + 0.15 * p);
  x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 30; rr(x, -440, -170, 880, 340, 34); const g = x.createLinearGradient(-440, -170, 440, 170); g.addColorStop(0, '#2a1640'); g.addColorStop(1, '#5a1a4a'); x.fillStyle = g; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 6; x.strokeStyle = '#e8c86a'; rr(x, -420, -150, 840, 300, 24); x.stroke();
  txt(x, '🎓 ABIBALL 2026', 0, -78, { px: 46, align: 'center', col: '#e8c86a' }); const pul = 1 + 0.05 * Math.sin(k * 30); x.save(); x.scale(pul, pul); txt(x, 'HEUTE ABEND', 0, 58, { px: 104, align: 'center', col: '#ff8ac8', stroke: 0 }); x.restore();
  txt(x, 'Dresscode: festlich ✨', 0, 135, { px: 28, w: 'bold', align: 'center', col: '#c8b0e0' }); x.restore(); }
function bigLabel(x, text, at, k, col = '#fff', bg = 'rgba(14,16,24,0.85)', px = 54) { if (k <= 0) return; const e = Math.min(1, k / 0.2); x.save(); x.scale(s, s); x.translate(at[0], at[1]); x.scale(0.7 + 0.3 * ease(e), 0.7 + 0.3 * ease(e)); x.globalAlpha = e; x.font = F('bold', px); const w = x.measureText(text).width + 70; panel(x, -w / 2, -px + 2, w, px * 2 - 4, 30, bg); txt(x, text, 0, px * 0.37, { px, align: 'center', col }); x.restore(); }
function bubble(x, text, at, k, px = 64, tail = null) { if (k <= 0) return; const e = Math.min(1, k / 0.2); x.save(); x.scale(s, s); x.translate(at[0], at[1]); x.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e); x.globalAlpha = e; x.font = F('bold', px); const w = x.measureText(text).width + 70; x.fillStyle = '#fff'; x.strokeStyle = '#1a1a24'; x.lineWidth = 6;
  if (tail) { x.beginPath(); x.moveTo(tail[0] * 0.25 - 26, 40); x.lineTo(tail[0], tail[1]); x.lineTo(tail[0] * 0.25 + 26, 40); x.closePath(); x.fill(); x.stroke(); }
  x.beginPath(); x.roundRect(-w / 2, -60, w, 110, 40); x.fill(); x.stroke(); if (tail) { x.beginPath(); x.moveTo(tail[0] * 0.25 - 22, 46); x.lineTo(tail[0] * 0.25 + 22, 46); x.lineWidth = 10; x.strokeStyle = '#fff'; x.stroke(); }
  txt(x, text, 0, 18, { px, align: 'center', col: '#1a1a24' }); x.restore(); }
// Comic-Knall (Stern) für KLIRR!, KRACH!
function boom(x, text, at, k, col = '#ffd43b', px = 70) { if (k <= 0 || k > 1.6) return; const e = Math.min(1, k / 0.12); const a = k < 1.2 ? 1 : 1 - (k - 1.2) / 0.4; x.save(); x.scale(s, s); x.translate(at[0], at[1]); x.rotate(-0.12); x.scale(0.5 + 0.5 * ease(e) + 0.05 * Math.sin(k * 30), 0.5 + 0.5 * ease(e)); x.globalAlpha = a;
  x.beginPath(); for (let i = 0; i < 24; i++) { const r = i % 2 ? 120 : 175; const an = i / 24 * Math.PI * 2; x.lineTo(Math.cos(an) * r * 1.35, Math.sin(an) * r * 0.75); } x.closePath(); x.fillStyle = col; x.fill(); x.lineWidth = 7; x.strokeStyle = '#1a1a24'; x.stroke();
  txt(x, text, 0, px * 0.36, { px, align: 'center', col: '#1a1a24' }); x.restore(); }
// Rote Wangen (knallrot), Träne
function blush(x, d, k) { if (k <= 0) return; for (const sx of [-1, 1]) { const p = proj(wpos(d.userData.head, [sx * 0.085, 0.06, 0.13])); const q = proj(wpos(d.userData.head, [sx * 0.085 + 0.04, 0.06, 0.13])); if (!p || !q) continue; const r = Math.hypot(q[0] - p[0], q[1] - p[1]) * 1.2;
  const g = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); g.addColorStop(0, `rgba(235,40,60,${0.55 * k})`); g.addColorStop(1, 'rgba(235,40,60,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(p[0], p[1], r, r * 0.7, 0, 0, 7); x.fill(); } }
function tear(x, d, k, side = 1) { if (k <= 0) return; const p0 = proj(wpos(d.userData.head, [side * 0.055, 0.11, 0.15])), p1 = proj(wpos(d.userData.head, [side * 0.065, 0.02, 0.16])); if (!p0 || !p1) return; const f = Math.min(1, k);
  const px = p0[0] + (p1[0] - p0[0]) * f, py = p0[1] + (p1[1] - p0[1]) * f; const r = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 0.09; x.save(); x.fillStyle = 'rgba(190,225,255,0.95)'; x.strokeStyle = 'rgba(80,140,200,0.9)'; x.lineWidth = r * 0.25;
  x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(px, py); x.lineWidth = r * 0.6; x.strokeStyle = 'rgba(200,230,255,0.6)'; x.stroke(); x.beginPath(); x.arc(px, py + r * 0.4, r, 0, 7); x.fill(); x.restore(); }
function speedLines(x, t, k = 1, dir = 1) { if (k <= 0) return; x.save(); x.globalAlpha = 0.55 * k; x.strokeStyle = '#ffffff'; x.lineWidth = 5 * s; for (let i = 0; i < 16; i++) { const y = ((i * 137) % 1920) * s; const len = (180 + (i * 53) % 220) * s; const xx = (((t * 2400 * dir + i * 311) % 1500) - 200) * s; x.beginPath(); x.moveTo(W - xx, y); x.lineTo(W - xx + len * dir, y); x.stroke(); } x.restore(); }
function sweat(x, p, t, k = 1) { if (!p || k <= 0) return; x.save(); x.font = `${Math.round(56 * s)}px "Noto Color Emoji"`; x.textAlign = 'center'; for (let i = 0; i < 3; i++) { const f = (t * 1.4 + i / 3) % 1; x.globalAlpha = k * (1 - f); x.fillText('💦', p[0] + (i - 1) * 70 * s + f * 30 * s * (i - 1), p[1] - 40 * s + f * 120 * s); } x.restore(); }
function floaters(x, p, t, list, k = 1, rad = 170) { if (!p || k <= 0) return; x.save(); x.globalAlpha = Math.min(1, k * 3); list.forEach((e, i) => { const a = i * 2.39 + t * 0.6; const r = rad * s * (0.55 + 0.45 * Math.sin(i * 1.7 + t * 0.8)); const px = p[0] + Math.cos(a) * r, py = p[1] + Math.sin(a) * r * 0.8 - ((t * 40 + i * 30) % 60) * s;
  x.font = `${Math.round(64 * s)}px "Noto Color Emoji"`; x.textAlign = 'center'; x.fillText(e, px, py); }); x.restore(); }

// ---------- Lena heute (Ball-Look) ----------
const LENA_NEU = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0.29, stink: 0.35 };
const LENA_GLATT = { ...LENA_NEU, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.75 };
const LENA_WEISS = { ...LENA_GLATT, zaehne: 0, fliegen: 0, stink: 0.15 };
const LENA_BRILLE = { ...LENA_WEISS, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0.25 };
const LENA_BRAUEN = { ...LENA_BRILLE, schuhe: 'sneaker' };
export const LENA_GLOW = { ...LENA_BRAUEN, flecken: 0, stink: 0, augenringe: 0, buckel: 0, blass: 0.1, muede: 0 };
function noCuffs(d) { const U = d.userData; U.elbows.forEach((e, i) => { const skin = U.arms[i].children.find(c => c.isMesh && c.geometry?.type === 'CapsuleGeometry' && c.material !== U.shirtMat)?.material;
  e.children.forEach(c => { if (!c.isMesh) return; if (c.geometry?.type === 'CylinderGeometry') c.visible = false; else if (c.material === U.shirtMat && skin) c.material = skin; }); }); }
function mkLena(o = {}) { const st = { ...LENA_GLOW, ...(o.st || {}), schuhe: 'barfuss' }; const d = addLena(person(st), { hood: false, chip: false, schuppen: false, haare: false });
  addHaare(d, { stil: o.stil || 'dutt', farbe: o.haar ?? 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); addMakeup(d); d.userData.makeupSet('schoen'); d.userData.slim(true); if (!o.gast) { addNails(d, 'gel'); contactShine(d); }
  addKleid(d, { art: 'ball', ...(o.farbe ? { farbe: o.farbe } : {}) }); noCuffs(d); if (!o.gast) addHeels(d); return d; }
const leB = mkLena(); const LIFT = leB.userData.heelLift || 0;
// Beim Radfahren: Beine (Hosen-Material unter dem Kleid) im Kleid-Stoff zeigen – das Kleid fällt über die Knie
const legSwap = []; { const dm = leB.userData.rock?.children.find(c => c.isMesh)?.material; leB.userData.legs.forEach(l => l.traverse(o => { if (o.isMesh && o.material?.map && dm) legSwap.push([o, o.material, dm]); })); }
const legsInDress = (on) => legSwap.forEach(([o, a, b]) => { o.material = on ? b : a; });
onHide.push(() => legsInDress(false));
const ball = (p, ry, ps, face, t) => place(leB, [p[0], LIFT + (p[1] || 0), p[2]], ry, ps, face, t);

// ---------- Aula + Figuren ----------
const A = buildAula(E);
const AW = (x, y, z) => V(AX + x, y, z);
const camA = (p0, p1, t0, t1, k, fov = 46, shadow = 6) => cam([AX + p0[0], p0[1], p0[2]], [AX + p1[0], p1[1], p1[2]], [AX + t0[0], t0[1], t0[2]], [AX + t1[0], t1[1], t1[2]], k, fov, shadow);
const OUT = { ...AULA_L.NACHT }, IN = { ...AULA_L.INNEN };
const outside = () => { hideAll(); A.setInside(false); }, inside = () => { hideAll(); A.setInside(true); };
const jo = makeJonas(person); const fr = makeFreund(person);
const BIG = 1.1;   // Nils 23.12.: die Jungs sind größer als Lena
const placeM = (d, ...a) => { const r = place(d, ...a); d.scale.setScalar(BIG); d.updateMatrixWorld(true); return r; };
const fr2 = person({ ...FREUND, frisur: 'buzz', hautfarbe: 0.55, bauch: 0.05 }); addSmoking(fr2, false, { jacket: '#2a2c34', lapel: [40, 42, 52], sleeve: 0x2a2c34, pants: 0x24262e, bow: 0x1a1a1e });
// Gäste (Hintergrund): zwei Paare auf der Tanzfläche
const g1 = person({ ...NEBEN, frisur: 'mittelscheitel', oberteil: 'hemd', shirtFarbe: '#f6f6f2', hautfarbe: 0.25 }); addSmoking(g1, false, { jacket: '#1c2744', lapel: [30, 42, 72], sleeve: 0x1e2946, pants: 0x1c2540, krawatte: 0x8a1a2a });
const g3 = person({ ...NEBEN, frisur: 'buzz', oberteil: 'hemd', shirtFarbe: '#f6f6f2', hautfarbe: 0.7 }); addSmoking(g3, false, { jacket: '#3a3a40', lapel: [60, 60, 66], sleeve: 0x3a3a40, pants: 0x2a2a30, bow: 0x1a1a1e });
const g2 = mkLena({ gast: true, haar: 0x3a2214, stil: 'offen', farbe: 0x9a1a32, st: { hautfarbe: 0.35 } });
const g4 = mkLena({ gast: true, haar: 0x1a120c, stil: 'dutt', farbe: 0x1a6a5a, st: { hautfarbe: 0.75 } });
function dancers(t) { [[g1, g2, -1.6, -8.6, 0.3], [g3, g4, 2.0, -6.2, -0.5]].forEach(([m, w, x, z, a], i) => { const sw = 0.25 * Math.sin(t * 1.6 + i * 2) + a; const r = 0.28;
    const mp = [x - Math.sin(sw) * r, FY, z - Math.cos(sw) * r], wp = [x + Math.sin(sw) * r, FY, z + Math.cos(sw) * r];
    placeM(m, [AX + mp[0], mp[1], mp[2]], sw, {}, 'grin', t); place(w, [AX + wp[0], wp[1], wp[2]], sw + Math.PI, {}, 'grin', t + 1);
    for (const d of [m, w]) { const U = d.userData; U.arms.forEach((ar, j) => { ar.rotation.set(-0.9, 0, (j ? -1 : 1) * 0.5); U.elbows[j].rotation.set(-0.9, 0, 0); }); d.updateMatrixWorld(true); } }); }
// Glas in Jonas' Hand
const glJ = prop(punschGlas(true)); const glL = [prop(punschGlas(true)), prop(punschGlas(true))]; const glF = prop(punschGlas(true));
function holdGlass(d, g, hand = 0, arm = [-0.95, 0, 0.25], elb = -1.25) { d.userData.arms[hand].rotation.set(arm[0], arm[1], hand ? -arm[2] : arm[2]); d.userData.elbows[hand].rotation.set(elb, 0, 0); d.updateMatrixWorld(true);
  const hp = wpos(d.userData.hands[hand], [0, -0.06, 0.02]); E.scene.add(g); g.visible = true; g.position.copy(hp).add(V(0, -0.045, 0)); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true); return g; }
// Scherben + Punsch-Pfütze am Boden
const shardM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, roughness: 0.02, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
function mkShards(n, seed) { const g = new THREE.Group(); let r = seed; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.TetrahedronGeometry(0.012 + rnd() * 0.014), shardM); const a = rnd() * 7; m.userData.d = V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(0.1 + rnd() * 0.35); m.userData.r = rnd() * 6; g.add(m); }
  const pud = new THREE.Mesh(new THREE.CircleGeometry(0.16, 28), new THREE.MeshPhysicalMaterial({ color: 0xb8102a, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9 })); pud.rotation.x = -Math.PI / 2; pud.position.y = 0.004; g.add(pud); g.userData.pud = pud; return g; }
const shardsJ = prop(mkShards(18, 7)), shardsL = prop(mkShards(30, 13));
function showShards(g, p, k) { E.scene.add(g); g.visible = true; g.position.copy(p); const f = ease(clamp(k)); g.children.forEach(m => { if (m === g.userData.pud) { m.scale.setScalar(0.3 + 1.2 * f); return; } m.position.copy(m.userData.d).multiplyScalar(f); m.position.y = 0.01 + Math.sin(f * Math.PI) * 0.08; m.rotation.set(m.userData.r * f, m.userData.r, 0); }); g.updateMatrixWorld(true); }
// Glas fällt von p0 bis Boden (y = yb), Rotation
function fallGlass(g, p0, yb, k, spin = 1) { E.scene.add(g); g.visible = k < 1; const f = clamp(k); g.position.set(p0.x + 0.05 * f * spin, p0.y + (yb - p0.y) * f * f, p0.z + 0.04 * f); g.rotation.set(1.6 * f * spin, 0, 1.2 * f); g.updateMatrixWorld(true); }

// ---------- Fahrrad ----------
// dasselbe Hollandrad (mint, Weidenkorb) wie in der Abstimmung LIMOUSINE/FAHRRAD in F14 v2 (fahrzeuge.js)
const bike = prop((() => { const b = fahrrad(); const U = b.userData; U.SATTEL = U.sattel.clone(); U.KORB = U.korb.clone().add(V(0, 0.01, 0)); const R0 = 0.34; U.roll = (dist) => U.wheels.forEach(w => { if (w) w.rotation.z = -dist / R0; }); return b; })());
// Fahrt: Rad bei p (Welt), Richtung h (Rad-vorne = +x lokal), Lena sitzt, Brösel im Korb
function ride(p, h, t, o = {}) { E.scene.add(bike); bike.visible = true; bike.position.copy(p); bike.rotation.set(0, h, o.roll ?? 0); bike.userData.roll(o.dist ?? t * 4); bike.updateMatrixWorld(true);
  const sp = bike.localToWorld(bike.userData.SATTEL.clone()); const ry = h + Math.PI / 2;
  const d = place(leB, [sp.x - Math.sin(ry) * 0.06, p.y, sp.z - Math.cos(ry) * 0.06], ry, { sit: true, seatH: sp.y - p.y - 0.02 }, o.face || 'grin', t); const U = d.userData;
  legsInDress(true); U.arms.forEach((a, i) => { a.rotation.set(-0.62, 0, (i ? -1 : 1) * 0.12); U.elbows[i].rotation.set(-0.5, 0, 0); });
  const ped = (o.dist ?? t * 4) * 1.6; U.legs?.forEach((l, i) => { l.rotation.x = -1.2 + 0.35 * Math.sin(ped + i * Math.PI); }); U.knees?.forEach((kn, i) => { kn.rotation.x = 1.1 + 0.3 * Math.sin(ped + i * Math.PI + 1.2); });
  d.rotation.z = o.roll ?? 0; d.updateMatrixWorld(true);
  if (o.cat !== false) { const kp = bike.localToWorld(bike.userData.KORB.clone()); cat.visible = true; cat.scale.setScalar(0.85); cat.position.copy(kp).add(V(0, 0.0, 0)); cat.rotation.set(0, ry, 0); cat.userData.pose('sit', t); for (const kk of ['eye1', 'eye-1']) cat.userData[kk] && cat.userData[kk].scale.setScalar(o.catEyes ?? 1); cat.updateMatrixWorld(true); }
  return d; }
// Schieben: Lena läuft links neben dem Rad
function push(p, h, t, o = {}) { E.scene.add(bike); bike.visible = true; bike.position.copy(p); bike.rotation.set(0, h, 0); bike.userData.roll(o.dist ?? t * 1.2); bike.updateMatrixWorld(true); const ry = h + Math.PI / 2;
  const sp = bike.localToWorld(V(-0.05, 0, -0.55)); const d = place(leB, [sp.x, p.y + LIFT, sp.z], ry, { walk: t * 6, amp: 0.4 }, o.face || 'angst', t); const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-1.0, 0, (i ? -1 : 1) * -0.35); U.elbows[i].rotation.set(-0.5, 0, 0); });
  d.rotation.x = o.lean ?? 0.18; d.updateMatrixWorld(true);
  if (o.cat !== false) { const kp = bike.localToWorld(bike.userData.KORB.clone()); cat.visible = true; cat.scale.setScalar(0.85); cat.position.copy(kp); cat.rotation.set(0, ry, 0); cat.userData.pose('sit', t); cat.updateMatrixWorld(true); }
  return d; }
const RX0 = -26, STR = 28.0;   // Fahrspur auf der Straße vor der Schule (z = 28)
const limo = prop(stretchLimo());
// Sparschwein, Hammer, Münze, Knopf
const pig = prop(sparschwein()), pigS = prop(scherben()), ham = prop(hammer()), coin = prop(muenze5()), btn = prop(knopf());
const DESK = [0.72, 0.762, -1.47]; onHide.push(() => { if (ZA.chair) ZA.chair.visible = true; });

// ---------- Abstimmung: TANZEN / GEHEN ----------
const VS = K.voteSet(LENA_GLOW, null, null, ['#e86aa8', '#3a4a8a']);
[VS.L, VS.R].forEach((d, i) => { addLena(d, { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'dutt', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); addMakeup(d); d.userData.makeupSet('schoen'); d.userData.slim(true); contactShine(d); addKleid(d, { art: 'ball' }); noCuffs(d); });
{ const r1 = rosePin(); r1.scale.setScalar(2.2); VS.L.userData.hands[0].add(r1); r1.position.set(0, -0.08, 0.05); }
const VOPTS = [{ wort: 'TANZEN', zeile: 'Lena tanzt trotzdem mit Jonas.' }, { wort: 'GEHEN', zeile: 'Lena lässt ihn stehen und geht.' }];

// ---------- Helfer ----------
const Ws = (i, word) => { const w = K.SN[i].words.find(w => w.w.toLowerCase().replace(/[^a-zäöüß-]/g, '') === word); return w ? w.start : K.SN[i].start; };
const badgeBall = (t, t0 = 0) => x => HUD.badge(x, s, '🎓 ABIBALL · HEUTE', since(t, t0, 0.2), HUD.COL.gelb);
function flashback(t) { return x => { HUD.badge(x, s, '⏪ VOR 14 TAGEN · 03:12', 1, HUD.COL.lila); x.fillStyle = 'rgba(60,40,90,0.12)'; x.fillRect(0, 0, W, H); }; }
const CLEANR = (licht = 'tag') => R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: licht === 'tag' ? 1 : 0.2, licht });
const EVE = { ...L.EVENING, exp: 1.2 };
const ROOMSTAND = [0.15, 0, 0.35];
function faceCam(d, k, dist0, dist1, side = 0.0, up = 0.0, fov = 40, y = 0.15) { const m = wpos(d.userData.head, [0, y, 0.14]); const n = wpos(d.userData.head, [0, y, 1]).sub(wpos(d.userData.head, [0, y, 0])).normalize(); const sideV = V(n.z, 0, -n.x);
  const p0 = m.clone().addScaledVector(n, dist0).addScaledVector(sideV, side).add(V(0, up, 0)), p1 = m.clone().addScaledVector(n, dist1).addScaledVector(sideV, side * 0.9).add(V(0, up, 0)); return { pos: p0.lerp(p1, ease(k)), target: m.clone(), fov, shadow: 2 }; }
const catAt = (p, ry, pose = 'sit', t = 0) => { cat.visible = true; cat.scale.setScalar(1); cat.position.set(...p); cat.rotation.set(0, ry, 0); cat.userData.pose(pose, t); cat.updateMatrixWorld(true); return cat; };
function hipsHands(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(0.1, 0, (i ? -1 : 1) * 0.75); U.elbows[i].rotation.set(-1.5, (i ? 1 : -1) * 0.2, 0); }); d.updateMatrixWorld(true); }
const breathe = (d, t, a = 0.02) => { d.userData.torso && d.userData.torso.scale.set(1 + a * Math.sin(t * 3), 1 + a * 1.5 * Math.sin(t * 3), 1 + a * Math.sin(t * 3)); };
onHide.push(() => { leB.userData.torso?.scale.set(1, 1, 1); leB.rotation.set(0, 0, 0); });
const talk = (d, t, k = 1) => d.userData.setMouthOpen(k * (0.35 + 0.35 * Math.abs(Math.sin(t * 13)) * Math.abs(Math.sin(t * 5.3))));
// Positionen in der Aula
const JT = [0, FY, 0.95];                 // Jonas vor der Tür (Podest)
const LP = [AX - 8.4 + 0.75, FY, -5.5];       // Lena am Punsch-Tisch
const LS = [AX + 4.45, FY, -7.55];             // Lena an der Säule (vorne links davon)
const JG = [6.35, FY, -8.45], F1 = [7.1, FY, -9.35], F2 = [5.85, FY, -9.55];   // Jonas + Kumpels hinter der Säule
const RY_JG_AWAY = Math.atan2(6.5 - JG[0], -9.45 - JG[2]), RY_JG_LENA = Math.atan2(LS[0] - AX - JG[0], LS[2] - JG[2]);
const aim = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
function group(t, jry = RY_JG_AWAY, faceJ = 'grin', laugh = 1) { const j = placeM(jo, [AX + JG[0], FY, JG[2]], jry, {}, faceJ, t);
  const f1 = placeM(fr, [AX + F1[0], FY, F1[2]], aim(F1, JG), {}, 'grin', t + 0.3); const f2 = placeM(fr2, [AX + F2[0], FY, F2[2]], aim(F2, JG), {}, 'grin', t + 0.7);
  if (laugh) { for (const [d, ph] of [[f1, 0], [f2, 1.3]]) { d.userData.setMouthOpen(laugh * (0.5 + 0.4 * Math.abs(Math.sin(t * 9 + ph)))); d.userData.head.rotation.x = -0.12 - 0.06 * Math.sin(t * 9 + ph); d.updateMatrixWorld(true); } }
  holdGlass(f1, glF, 0); return { j, f1, f2 }; }

// ---------- Shots (34 Sätze) ----------
const SH = [];
// 0–2 Intro: Lena im Ballkleid auf dem Fahrrad, Brösel im Korb (Straße vor der Schule)
const RP = (t, x0 = RX0, v = 3.2) => AW(x0 + (t - 0) * v, 0, STR);
SH[0] = [(k, t) => { outside(); const p = RP(t); ride(p, 0, t, { dist: p.x - AX }); return { c: { pos: V(p.x - 0.6, 1.25, STR - 4.6), target: V(p.x + 0.2, 0.95, STR), fov: 46, shadow: 5 }, mode: OUT, draw: badgeBall(t) }; }];
SH[1] = [(k, t) => { outside(); const p = RP(t); const d = ride(p, 0, t, { dist: p.x - AX }); const sk = wpos(d.userData.torso, [0, -0.45, 0.25]);
  return { c: { pos: V(p.x + 3.4 - 0.6 * ease(k), 0.75, STR - 2.3 + 0.3 * ease(k)), target: V(p.x + 0.1, 0.95, STR), fov: 44, shadow: 5 }, mode: OUT,
    draw: x => { badgeBall(t)(x); HUD.arrowLabel(x, s, '👗 BALLKLEID', proj(sk), [300, 470], since(t, Wt('ballkleid') - 0.1, 0.25)); HUD.arrowLabel(x, s, '🚲 FAHRRAD', proj(wpos(bike, [-0.45, 0.4, 0])), [760, 1560], since(t, Wt('fahrrad') - 0.1, 0.25)); } }; }];
SH[2] = [(k, t) => { outside(); const p = RP(t); ride(p, 0, t, { dist: p.x - AX }); const kp = wpos(cat.userData.head || cat, [0, 0, 0]);
  return { c: { pos: kp.clone().add(V(1.15 - 0.12 * ease(k), 0.1, -0.35)), target: kp.clone().add(V(0, 0.0, 0)), fov: 40, shadow: 2 }, mode: OUT, draw: x => { badgeBall(t)(x); HUD.arrowLabel(x, s, 'BRÖSEL 🐈', proj(kp), [300, 470], since(t, Wt('brösel') - 0.1, 0.25)); } }; }];
// 3 Rückblende (3 Teile wie F15)
SH[3] = [(k, t) => { R(); const d = sitBed(t, 'smug'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 1.6, h.y + 0.08, h.z + 0.7], [h.x + 1.3, h.y + 0.05, h.z + 0.55], [h.x, h.y - 0.22, h.z], [h.x, h.y - 0.2, h.z], k, 46, 4), mode: NIGHT, draw: flashback(t) }; },
  (k, t) => { R(); phoneOnBed(); const kk = clamp(k / 0.62); const p0 = V(-0.45, 0, -0.1), p1 = V(PH_BED.x + 0.02, PH_BED.y - 0.005, PH_BED.z + 0.02); cat.visible = true; cat.position.lerpVectors(p0, p1, ease(kk)); cat.position.y += Math.sin(kk * Math.PI) * 0.45; cat.rotation.set(0, -Math.PI / 2, 0); cat.userData.pose(kk < 1 ? 'walk' : 'stand', t);
    if (kk >= 1) { const sq = Math.max(0, 1 - (k - 0.62) / 0.15); cat.scale.set(1 + 0.1 * sq, 1 - 0.15 * sq, 1 + 0.1 * sq); } else cat.scale.setScalar(1);
    return { c: cam([-0.95, 0.95, 1.2], [-1.0, 0.92, 1.1], [-1.0, 0.55, -0.12], [-1.15, 0.6, -0.12], k, 54, 4), mode: NIGHT, draw: x => { flashback(t)(x); if (k > 0.64) bigLabel(x, '*PLOPP* ✓ GESENDET', [540, 520], clamp((k - 0.64) / 0.12), '#ffd43b'); } }; },
  (k, t) => { R(); const d = sitBed(t, 'shock'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 0.8, h.y, h.z + 0.3], [h.x + 0.7, h.y, h.z + 0.26], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: NIGHT,
    draw: x => { dim(0.45)(x); phoneUI(x, 1, { msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊', k: clamp(k * 2.5) }], t }); flashback(t)(x); } }; }];
SH[4] = [(k, t) => { R(); const d = lena(ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.7], [h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: flashback(t) }; }];
SH[5] = [(k, t) => { R(); const d = lena(ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.02, h.z + 1.05], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.06, h.z], k, 42, 3), mode: NIGHT,
  draw: x => { flashback(t)(x); HUD.arrowLabel(x, s, 'KAPUZE SEIT KLASSE 7', proj(wpos(d.userData.head, [0.13, 0.36, 0])), [700, 420], since(t, Wt('kapuze'), 0.25)); } }; }];
// 6 Und heute ist der Ball (Zimmer, Abend, im Ballkleid)
SH[6] = [(k, t) => { CLEANR('nacht'); const d = ball(ROOMSTAND, -0.15, {}, 'grin', t); hipsHands(d); K.glitter(d, t, 0.1); return { c: cam([0.05, 1.5, 3.6], [0.05, 1.5, 3.3], [0.15, 1.6, 0.3], [0.15, 1.62, 0.3], k, 52, 5), mode: EVE, draw: x => ballPanelHeute(x, clamp((t - S(6) + 0.05) / (S(7) - S(6) + 0.1)), { y: 330 }) }; }];
// 7–8 Ihr habt kommentiert: Limousine
const KO = t => K.KOMM(t, S(7) + 0.15, 'limo.queen', 'LIMOUSINE!!! 🚗✨ lena muss ankommen wie ein star', '3.884', '· Folge 15');
SH[7] = [(k, t) => { CLEANR('nacht'); ball(ROOMSTAND, -0.1, {}, 'neutral', t); return { c: cam([0.05, 1.75, 3.4], [0.07, 1.75, 3.2], [0.12, 1.95, 0.3], [0.12, 1.95, 0.3], k, 52, 5), mode: EVE, draw: x => KO(t)(x) }; }];
SH[8] = [(k, t) => { outside(); E.scene.add(limo); limo.visible = true; limo.position.copy(AW(-2 + 1.2 * k, 0, STR + 0.3)); limo.rotation.set(0, 0, 0); limo.updateMatrixWorld(true);
  const c = AW(-0.5 + 1.2 * k, 1.2, STR + 0.3); return { c: { pos: AW(4.5 - 1.2 * ease(k), 1.0, STR - 5.2), target: c, fov: 50, shadow: 8 }, mode: OUT, draw: x => { K.glint(x, proj(AW(2.2 + 1.2 * k, 1.45, STR - 0.6)), 0.3 + t * 0.6, 60); bigLabel(x, '🚗 LIMOUSINE ✨', [540, 330], since(t, S(8) - 0.05, 0.25), '#ffd43b'); HUD.arrowLabel(x, s, 'KOSTET: 389 €', proj(AW(-1 + 1.2 * k, 1.5, STR - 0.6)), [300, 1560], since(t, S(8) + 0.3, 0.25)); } }; }];
// 9–10 Sparschwein
const TSMASH = () => S(10) - 0.32;
SH[9] = [(k, t) => { CLEANR('nacht'); if (ZA.chair) ZA.chair.visible = false; const d = ball([DESK[0] - 0.05, 0, DESK[2] + 0.62], Math.PI, {}, 'smug', t); const U = d.userData; const up = clamp((t - S(9)) / 0.8), dn = clamp((t - (TSMASH() - 0.18)) / 0.18);
  U.arms[0].rotation.set(-2.6 * ease(up) + 1.7 * dn, 0, 0.25); U.elbows[0].rotation.set(-0.6 + 0.4 * dn, 0, 0); d.updateMatrixWorld(true); U.hands[0].add(ham); ham.visible = true; ham.position.set(0, -0.08, 0.05); ham.rotation.set(Math.PI / 2 * 0.0, 0, 0);
  const smashed = t >= TSMASH(); if (!smashed) { E.scene.add(pig); pig.visible = true; pig.position.set(...DESK); pig.rotation.set(0, 0.5, 0); pig.updateMatrixWorld(true); } else { E.scene.add(pigS); pigS.visible = true; pigS.position.set(DESK[0], DESK[1] + 0.12, DESK[2]); const f = clamp((t - TSMASH()) / 0.5); pigS.children.forEach(c => { c.position.copy(c.userData.dir).multiplyScalar(0.25 * f); c.position.y = c.userData.dir.y * 0.2 * f - 0.6 * f * f * 0.3; c.rotation.set(c.userData.spin * f, c.userData.spin * f * 0.5, 0); }); }
  return { c: cam([-0.75, 1.55, 0.1], [-0.65, 1.5, -0.05], [0.85, 1.1, -1.25], [0.85, 1.1, -1.25], k, 56, 4), mode: EVE, draw: x => { HUD.arrowLabel(x, s, '🐷 SPARSCHWEIN', proj(V(DESK[0], DESK[1] + 0.25, DESK[2])), [300, 470], since(t, Wt('sparschwein') - 0.1, 0.25) * (smashed ? 0 : 1)); boom(x, 'KLIRR!', [600, 1100], (t - TSMASH()) / 0.6); } }; }];
SH[10] = [(k, t) => { CLEANR('nacht'); if (ZA.chair) ZA.chair.visible = false; E.scene.add(pigS); pigS.visible = true; pigS.position.set(DESK[0], DESK[1] + 0.12, DESK[2]); pigS.children.forEach(c => { c.position.copy(c.userData.dir).multiplyScalar(0.25); c.position.multiplyScalar(0.8); c.position.y = -0.04; c.rotation.set(c.userData.spin, c.userData.spin * 0.5, 0); });
  const tc = Ws(10, 'fünf') - 0.15, tb = Ws(10, 'knopf') - 0.2; const bounce = (t0) => { const f = clamp((t - t0) / 0.7); return Math.abs(Math.sin(f * Math.PI * 2.5)) * 0.12 * (1 - f); };
  E.scene.add(coin); coin.visible = t > tc; coin.scale.setScalar(1.4); const ra = 0.042; const sc = clamp((t - tc) / 0.9); coin.position.set(DESK[0] - 0.07, DESK[1] + ra + bounce(tc), DESK[2] + 0.1); coin.rotation.set(0, 0.25 + (1 - sc) * 9, (1 - sc) * 0.4);
  E.scene.add(btn); btn.visible = t > tb; btn.scale.setScalar(1.4); const sb = clamp((t - tb) / 0.9); btn.position.set(DESK[0] + 0.07, DESK[1] + 0.037 + bounce(tb), DESK[2] + 0.12); btn.rotation.set(0, -0.25 + (1 - sb) * 7, 0);
  const c = V(DESK[0], DESK[1] + 0.05, DESK[2] + 0.1);
  return { c: { pos: c.clone().add(V(0.0, 0.16 - 0.02 * ease(k), 0.68 - 0.06 * ease(k))), target: c, fov: 40, shadow: 2 }, mode: { ...EVE, exp: 0.95 },
    draw: x => { HUD.arrowLabel(x, s, '🪙 5 CENT', proj(coin.position), [300, 470], since(t, tc + 0.1, 0.25)); HUD.arrowLabel(x, s, '🔘 1 KNOPF', proj(btn.position), [760, 1560], since(t, tb + 0.1, 0.25)); bigLabel(x, 'LIMO: 389 € ❌', [540, 330], since(t, S(11) - 0.55, 0.2), '#ff4d4d'); } }; }];
// 11–13 doch das Fahrrad: Brösel springt in den Korb, bergauf / bergab, Dutt hält
const HOUSE = AW(-17.6, 0.12, 33.2);
SH[11] = [(k, t) => { outside(); E.scene.add(bike); bike.visible = true; bike.position.copy(HOUSE); bike.rotation.set(0, 0, 0); bike.userData.roll(0); bike.updateMatrixWorld(true); const d = ball([HOUSE.x - 0.85, HOUSE.y, HOUSE.z - 0.45], Math.PI - 0.35, {}, 'smug', t); const U = d.userData; U.arms[1].rotation.set(-0.6, 0, -0.2); U.elbows[1].rotation.set(-0.4, 0, 0); d.updateMatrixWorld(true);
  const kp = bike.localToWorld(bike.userData.KORB.clone()); const j = ease(clamp((t - S(11) - 0.2) / 0.55)); const c0 = V(HOUSE.x + 1.3, HOUSE.y, HOUSE.z - 0.9); cat.visible = true; cat.scale.setScalar(0.85); cat.position.lerpVectors(c0, kp, j); cat.position.y += Math.sin(j * Math.PI) * 0.45; cat.rotation.set(0, j < 1 ? -1.2 : Math.PI / 2, 0); cat.userData.pose(j > 0 && j < 1 ? 'walk' : j >= 1 ? 'sit' : 'stand', t); cat.updateMatrixWorld(true);
  return { c: { pos: V(HOUSE.x - 0.25, 1.3, HOUSE.z - 4.4), target: V(HOUSE.x - 0.25, 0.9, HOUSE.z - 0.3), fov: 48, shadow: 5 }, mode: OUT, draw: x => bigLabel(x, '🚲 PLAN B', [540, 330], since(t, Ws(11, 'fahrrad') - 0.1, 0.25), '#3ddc84') }; }];
SH[12] = [(k, t) => { outside(); const p = AW(-36 + 1.0 * k, 0, STR); const d = push(p, 0, t, { lean: 0.22, face: 'angst' }); const hp = head(d, 0.25);
    return { c: { pos: V(p.x + 1.2, 1.1, STR - 3.4), target: V(p.x - 0.2, 0.95, STR), fov: 46, shadow: 5, roll: -0.12 }, mode: OUT, draw: x => { bigLabel(x, '⬆️ BERGAUF', [540, 330], since(t, S(12), 0.2), '#ffd43b'); sweat(x, proj(hp), t, 1); } }; },
  (k, t) => { outside(); const p = AW(-30 + 9 * k, 0, STR); ride(p, 0, t, { dist: (p.x - AX) * 1.0, face: 'shock', catEyes: 1.4 }); const kp = wpos(cat, [0, 0.3, 0]);
    return { c: { pos: V(p.x - 1.0, 1.05, STR - 3.2), target: V(p.x + 0.3, 0.95, STR), fov: 50, shadow: 5, roll: 0.12 }, mode: OUT, draw: x => { speedLines(x, t, 1, -1); bigLabel(x, '⬇️ BERGAB', [540, 330], since(t, Ws(12, 'bergab') - 0.1, 0.2), '#ff8ac8'); bubble(x, 'MIAAAU!!! 🙀', [620, 1150], since(t, Ws(12, 'kreischt') - 0.1, 0.2), 58); } }; }];
SH[13] = [(k, t) => { outside(); const p = RP(t, RX0 - 40, 3.2); const d = ride(p, 0, t, { dist: p.x - AX, face: 'smug' }); const hp = wpos(d.userData.head, [0, 0.3, -0.06]);
  return { c: { pos: hp.clone().add(V(0.55, 0.12, -0.95)), target: hp.clone().add(V(0, -0.12, 0)), fov: 40, shadow: 2 }, mode: OUT,
    draw: x => { K.glint(x, proj(hp.clone().add(V(0, 0.05, 0))), 0.3 + t * 0.6, 44); HUD.arrowLabel(x, s, '🎀 DUTT HÄLT', proj(hp), [300, 470], since(t, Ws(13, 'dutt') - 0.1, 0.25)); K.counter(x, 'HAARSPRAY', '10 SCHICHTEN', since(t, Ws(13, 'zehn') - 0.1, 0.2), 1560); } }; }];
// 14 Aula glitzert: Ankunft (außen) + innen Lichterketten
SH[14] = [(k, t) => { outside(); const z = 21 - 13.5 * ease(k); const p = AW(-1.2 - 3.5 * ease(k), 0.11, z); const h = Math.atan2(-(p.z - 6.0), (AX - 6.5) - p.x) * 0 + Math.PI / 2 + 0.35 * ease(k); ride(p, h, t, { dist: z * 1.0 });
    return { c: camA([1.6, 2.2, 19.5], [0.9, 2.0, 17.0], [0, 3.0, 2], [-1, 2.8, 2], k, 58, 10), mode: OUT, draw: x => { K.glint(x, proj(AW(-3, 3.45, 2.9)), 0.3 + t * 0.6, 50); K.glint(x, proj(AW(2.5, 3.4, 2.9)), 0.8 + t * 0.6, 40); } }; },
  (k, t) => { inside(); dancers(t); return { c: camA([0, FY + 2.0, -0.9], [0, FY + 2.2, -2.2], [0, FY + 3.0, -12], [0, FY + 3.4, -12], k, 60, 10), mode: IN, draw: x => { K.glint(x, proj(AW(-3, FY + 5.2, -5)), 0.3 + t * 0.6, 50); K.glint(x, proj(AW(3.2, FY + 5.0, -9)), 0.6 + t * 0.6, 44); bigLabel(x, '✨ LICHTERKETTEN', [540, 1590], since(t, Ws(14, 'lichterketten') - 0.1, 0.25), '#ffd43b'); } }; }];
// 15 Jonas wartet vor der Tür im Smoking
const jonasDoor = (t, face = 'neutral', ry = 0.1, glass = true) => { const d = placeM(jo, [AX + JT[0], JT[1], JT[2]], ry, {}, face, t); if (glass) holdGlass(d, glJ, 0); return d; };
SH[15] = [(k, t) => { outside(); const d = jonasDoor(t, 'neutral', 0.15 + 0.25 * Math.sin(t * 0.9)); const h = head(d, 0.1);
  return { c: camA([1.6, 1.55, 5.6], [1.2, 1.5, 4.6], [0, FY + 1.25, 0.9], [0, FY + 1.3, 0.9], k, 44, 5), mode: OUT, draw: x => { HUD.arrowLabel(x, s, 'JONAS 🏀', proj(h.clone().add(V(0, 0.15, 0))), [300, 470], since(t, Ws(15, 'jonas') - 0.1, 0.25)); HUD.arrowLabel(x, s, '🖤 SMOKING', proj(wpos(d.userData.torso, [0.05, 0.05, 0.2])), [760, 1560], since(t, Ws(15, 'smoking') - 0.1, 0.25)); } }; }];
// 16 tief durchatmen + auf ihn zugehen (roter Teppich)
const CARPET = (k) => [AX + 0.0, 0.12, 6.5 - 3.2 * k];
SH[16] = [(k, t) => { outside(); const d = ball([AX + 0.05, 0.12 - LIFT + LIFT, 7.2], Math.PI, {}, 'angst', t); breathe(d, t, 0.03); d.updateMatrixWorld(true);
    return { c: faceCam(d, k, 1.55, 1.3, 0.15, -0.1, 40, 0.0), mode: OUT, draw: x => bigLabel(x, '😮‍💨 TIEF DURCHATMEN', [540, 330], since(t, Ws(16, 'atmet') - 0.1, 0.25), '#a98bff') }; },
  (k, t) => { outside(); const p = CARPET(k); const d = ball(p, Math.PI, { walk: t * 6.5, amp: 0.35 }, 'neutral', t); jonasDoor(t, 'neutral', 0.0);
    return { c: { pos: V(p[0] + 0.55, 1.75, p[2] + 2.1), target: V(AX, FY + 1.3, 1.0), fov: 46, shadow: 5 }, mode: OUT }; }];
// Lena steht vor Jonas (unterste Stufe), Zweier-Einstellungen
const LJ = [AX + 0.15, 0.12, 2.55];
const meet = (t, jFace = 'neutral', jry = 0.0, lFace = 'neutral', glass = true) => { const l = ball(LJ, Math.PI, {}, lFace, t); const j = jonasDoor(t, jFace, jry, glass); return { l, j }; };
SH[17] = [(k, t) => { outside(); const sw = Math.sin((t - S(17)) * 4.2); const { l, j } = meet(t, 'neutral', 0.0); j.userData.head.rotation.y = 0.55 * sw; j.updateMatrixWorld(true); const h = head(j, 0.2);
  return { c: camA([0.65, 2.05, 3.9], [0.6, 2.03, 3.7], [0.0, 1.95, 0.95], [0.0, 1.95, 0.95], k, 46, 5), mode: OUT, draw: x => bubble(x, 'WO BLEIBT LENA? 🤔', [560, 420], since(t, S(17) + 0.15, 0.2), 50) }; }];
SH[18] = [(k, t) => { outside(); const { j } = meet(t, 'shock', 0.0); const o = ease(clamp((t - Ws(18, 'kinnlade') + 0.1) / 0.35)); j.userData.setMouthOpen(0.2 + 0.85 * o); j.userData.head.rotation.x = -0.06 * o; j.userData.eyes?.forEach(e => e.scale.setScalar(1 + 0.25 * o)); j.updateMatrixWorld(true);
  return { c: faceCam(j, k, 0.95, 0.72, -0.12, 0.0, 38, 0.05), mode: OUT, draw: x => bigLabel(x, '😮 KINNLADE ↓', [540, 1590], since(t, Ws(18, 'kinnlade') - 0.05, 0.25), '#ffd43b') }; }];
SH[19] = [(k, t) => { outside(); const j = placeM(jo, [AX + JT[0], JT[1], JT[2]], 0.0, {}, 'shock', t); j.userData.setMouthOpen(1); j.userData.arms[0].rotation.set(-0.95, 0, 0.25); j.userData.elbows[0].rotation.set(-1.25, 0, 0); j.updateMatrixWorld(true);
  const hp = wpos(j.userData.hands[0], [0, -0.06, 0.02]).add(V(0, -0.045, 0)); const tf = S(19) + 0.25, tl = tf + 0.42; const kk = clamp((t - tf) / (tl - tf));
  if (t < tl) fallGlass(glJ, hp, FY, kk); const floor = V(hp.x + 0.05, FY, hp.z + 0.04); if (t >= tl) showShards(shardsJ, floor, (t - tl) / 0.35);
  return { c: { pos: V(hp.x + 0.9, FY + 0.55, hp.z + 1.05), target: V(hp.x, FY + 0.45, hp.z), fov: 46, shadow: 3 }, mode: OUT, draw: x => boom(x, 'KLIRR!', [560, 1150], (t - tl) / 0.6) }; }];
SH[20] = [(k, t) => { outside(); const { j } = meet(t, 'shock', 0.0, 'neutral', false); j.userData.setMouthOpen(1); j.userData.eyes?.forEach(e => e.scale.setScalar(1.25)); j.updateMatrixWorld(true); showShards(shardsJ, V(AX + 0.25, FY, JT[2] + 0.1), 1);
  return { c: faceCam(j, k, 1.25, 1.1, 0.3, -0.05, 40, 0.02), mode: OUT }; }];
SH[21] = [(k, t) => { outside(); const { l, j } = meet(t, 'shock', 0.0, 'grin', false); j.userData.setMouthOpen(0.7); showShards(shardsJ, V(AX + 0.25, FY, JT[2] + 0.1), 1); K.glitter(l, t, 0.1); const jh = head(j, 0.12);
  return { c: { pos: jh.clone().add(V(0.35, 0.05, -0.55)), target: head(l, -0.05), fov: 44, shadow: 4 }, mode: OUT, draw: x => bubble(x, 'WOW. 😍', [600, 440], since(t, S(21) - 0.05, 0.15), 80) }; }];
// 22 knallrot + zwei Gläser Punsch
SH[22] = [(k, t) => { outside(); const { l } = meet(t, 'grin', 0.0, 'grin', false); showShards(shardsJ, V(AX + 0.25, FY, JT[2] + 0.1), 1); const bk = since(t, Ws(22, 'knallrot') - 0.25, 0.4);
    return { c: faceCam(l, k, 0.9, 0.78, -0.1, 0.0, 38, 0.05), mode: OUT, draw: x => { blush(x, l, bk); bigLabel(x, '🍅 KNALLROT', [540, 1590], since(t, Ws(22, 'knallrot') - 0.05, 0.25), '#ff4d4d'); } }; },
  (k, t) => { inside(); dancers(t); const d = ball(LP, Math.PI / 2 - 0.35, {}, 'grin', t); holdGlass(d, glL[0], 0, [-0.85, 0, 0.3], -1.1); holdGlass(d, glL[1], 1, [-0.85, 0, 0.3], -1.1);
    return { c: camA([-5.1, FY + 1.45, -4.6], [-5.35, FY + 1.42, -4.75], [-7.6, FY + 1.05, -5.4], [-7.6, FY + 1.05, -5.4], k, 50, 4), mode: IN, draw: x => bigLabel(x, '🥤 2× PUNSCH', [540, 330], since(t, Ws(22, 'punsch') - 0.15, 0.25), '#ff8ac8') }; }];
// 23–25 hinter der Säule: die Wette
const lenaCol = (t, face = 'neutral', glasses = true) => { const d = ball(LS, Math.PI / 2 + 0.25, {}, face, t); if (glasses) { holdGlass(d, glL[0], 0, [-0.85, 0, 0.3], -1.1); holdGlass(d, glL[1], 1, [-0.85, 0, 0.3], -1.1); } return d; };
SH[23] = [(k, t) => { inside(); dancers(t); const l = lenaCol(t, 'grin'); const st = Ws(23, 'lachen') - 0.2; const g = group(t, RY_JG_AWAY, 'grin', t > st ? 1 : 0.15); const tc = Ws(23, 'säule') - 0.1; if (t > tc) l.userData.setFace('neutral');
  return { c: camA([4.0, FY + 1.65, -5.0], [4.05, FY + 1.63, -5.2], [5.3, FY + 1.35, -8.3], [5.3, FY + 1.35, -8.3], k, 50, 6), mode: IN, draw: x => { HUD.arrowLabel(x, s, 'SÄULE 🏛️', proj(AW(5.2, FY + 2.6, -8)), [300, 470], since(t, tc, 0.25)); if (t > st) { bubble(x, 'HAHAHA', [760, 640], since(t, st, 0.2), 46); bubble(x, 'HAHA', [880, 860], since(t, st + 0.3, 0.2), 40); } } }; }];
SH[24] = [(k, t) => { inside(); const { j } = group(t, RY_JG_AWAY, 'smug', 0.7); talk(j, t); lenaCol(t, 'angst');
  return { c: camA([7.9, FY + 1.55, -7.3], [7.75, FY + 1.55, -7.45], [6.0, FY + 1.45, -9.0], [6.0, FY + 1.45, -9.0], k, 42, 4), mode: IN, draw: x => { if (t > Ws(24, 'wette')) bigLabel(x, '🏀 WETTE VERLOREN', [540, 330], since(t, Ws(24, 'wette') - 0.1, 0.25), '#ff4d4d'); } }; }];
SH[25] = [(k, t) => { inside(); const { j, f1 } = group(t, RY_JG_AWAY, 'smug', 1); talk(j, t, 0.6); const U = f1.userData; U.arms[1].rotation.set(-1.4, 0.3, -0.3); U.elbows[1].rotation.set(-0.2, 0, 0); f1.updateMatrixWorld(true);
    return { c: camA([7.0, FY + 1.6, -7.2], [6.9, FY + 1.6, -7.35], [6.6, FY + 1.5, -9.2], [6.6, FY + 1.5, -9.2], k, 44, 4), mode: IN, draw: x => { bigLabel(x, '🏀 BASKETBALL', [540, 330], since(t, Ws(25, 'basketball') - 0.1, 0.25), '#ffd43b'); bubble(x, 'HAHA! 🤣', [800, 600], since(t, S(25) + 0.2, 0.2), 46); } }; },
  (k, t) => { inside(); group(t, RY_JG_AWAY, 'smug', 1); const l = lenaCol(t, 'shock'); const ks = since(t, Ws(25, 'ersten') - 0.25, 0.3);
    return { c: faceCam(l, k, 0.95, 0.82, 0.2, 0.0, 40, 0.05), mode: IN, draw: x => { dim(0.4 * ks)(x); phoneUI(x, ks, { y: 880, sc: 0.62, msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊' }] }); bigLabel(x, '1. DIE FRAGT = LENA 💔', [540, 330], since(t, Ws(25, 'fragt') - 0.1, 0.25), '#ff4d4d'); } }; }];
// 26 Gläser fallen
SH[26] = [(k, t) => { inside(); group(t, RY_JG_AWAY, 'grin', 0.6); const d = ball(LS, Math.PI / 2 + 0.25, {}, 'shock', t); const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.85, 0, (i ? -1 : 1) * 0.3); U.elbows[i].rotation.set(-1.1, 0, 0); }); d.updateMatrixWorld(true);
  const tf = Ws(26, 'fallen') - 0.25, tl = tf + 0.42; const kk = clamp((t - tf) / 0.42); const ps = [0, 1].map(i => wpos(U.hands[i], [0, -0.06, 0.02]).add(V(0, -0.045, 0)));
  if (t < tf) { holdGlass(d, glL[0], 0, [-0.85, 0, 0.3], -1.1); holdGlass(d, glL[1], 1, [-0.85, 0, 0.3], -1.1); } else if (t < tl) { fallGlass(glL[0], ps[0], FY, kk, 1); fallGlass(glL[1], ps[1], FY, kk, -1); }
  const mid = ps[0].clone().add(ps[1]).multiplyScalar(0.5); if (t >= tl) showShards(shardsL, V(mid.x + 0.03, FY, mid.z + 0.03), (t - tl) / 0.35);
  return { c: { pos: V(LS[0] - 0.25, FY + 1.15, LS[2] + 2.5), target: V(LS[0] + 0.25, FY + 0.75, LS[2]), fov: 50, shadow: 4 }, mode: IN, draw: x => boom(x, 'KLIRR!!', [540, 1180], (t - tl) / 0.6, '#ff8ac8') }; }];
// 27–28 Jonas dreht sich um und sieht sie
const lenaEmpty = (t, face, ry = Math.PI / 2 + 0.25) => { const d = ball(LS, ry, {}, face, t); const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.5, 0, (i ? -1 : 1) * 0.2); U.elbows[i].rotation.set(-0.6, 0, 0); }); d.updateMatrixWorld(true); const mid = wpos(d, [0, 0, 0.35]); showShards(shardsL, V(mid.x, FY, mid.z), 1); return d; };
SH[27] = [(k, t) => { inside(); const tr = ease(clamp((t - S(27) + 0.05) / 0.75)); const { j } = group(t, RY_JG_AWAY + (RY_JG_LENA - RY_JG_AWAY + 2 * Math.PI * 0) * tr, tr > 0.5 ? 'shock' : 'grin', 0.3 * (1 - tr)); lenaEmpty(t, 'sad');
  return { c: camA([3.7, FY + 1.5, -9.9], [3.85, FY + 1.5, -9.75], [6.4, FY + 1.4, -8.7], [6.4, FY + 1.4, -8.7], k, 42, 5), mode: IN }; }];
SH[28] = [(k, t) => { inside(); const { j } = group(t, RY_JG_LENA, 'shock', 0); j.userData.setMouthOpen(0.6); lenaEmpty(t, 'sad');
  return { c: faceCam(j, k, 1.1, 0.92, 0.6, 0.0, 38, 0.05), mode: IN }; }];
// 29–30 Vierzehn Tage. Für eine Wette.
SH[29] = [(k, t) => { inside(); group(t, RY_JG_LENA, 'shock', 0); const l = lenaEmpty(t, 'sad', -0.35);
  return { c: faceCam(l, k, 1.25, 1.1, -0.12, -0.05, 36, 0.03), mode: IN, draw: x => { tear(x, l, (t - S(29) - 0.1) / 0.9, 1); bigLabel(x, '📅 14 TAGE', [540, 330], since(t, S(29), 0.25), '#ffd43b'); } }; }];
SH[30] = [(k, t) => { inside(); dancers(t); group(t, RY_JG_LENA, 'shock', 0); const l = lenaEmpty(t, 'sad', -0.35);
  return { c: camA([3.4, FY + 2.3, -4.0], [3.2, FY + 2.7, -3.5], [5.0, FY + 0.9, -8.0], [5.0, FY + 0.9, -8.0], k, 52, 7), mode: IN, draw: x => { bigLabel(x, '🏀 FÜR EINE WETTE 💔', [540, 330], since(t, S(30), 0.25), '#ff4d4d'); } }; }];
// 31–33 Abstimmung TANZEN / GEHEN mit Hervorhebung
const VSD = (side, a) => x => { if (a <= 0) return; x.save(); x.fillStyle = `rgba(12,12,18,${0.58 * a})`; x.fillRect(side ? W / 2 : 0, 0, W / 2, H); x.restore(); };
const voteF = (p0, p1, modeOf) => (k, t) => { hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i)); const [mode, t0] = modeOf(t);
  const aL = mode === 1 ? since(t, t0, 0.2) : 0, aR = mode === 0 ? since(t, t0, 0.2) : 0; VS.L.scale.setScalar(mode === 0 ? 1.05 : 1); VS.R.scale.setScalar(mode === 1 ? 1.05 : 1); VS.L.userData.setFace(mode === 1 ? 'neutral' : 'grin'); VS.R.userData.setFace(mode === 0 ? 'neutral' : 'sad');
  return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: L.STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, titel: 'WAS SOLL LENA TUN?', unter: 'LENA MACHT, WAS IHR WÄHLT →' }); VSD(0, aL)(x); VSD(1, aR)(x); } }; };
SH[31] = [voteF([-300, 1.0, 8.4], [-300, 1.0, 8.05], t => [0, S(31) - 0.04])];
SH[32] = [voteF([-300, 1.0, 8.05], [-300, 1.0, 7.75], t => [1, S(32) - 0.04])];
SH[33] = [voteF([-300, 1.0, 7.75], [-300, 1.0, 7.45], () => [2, 0])];

K.finish(SH, { KEY: { lena: 'pink', ballkleid: 'pink', fahrrad: 'gelb', abiball: 'gelb', brösel: 'gelb', kater: 'gelb', versehen: 'rot', schwarm: 'pink', jonas: 'blau', problem: 'rot', kapuze: 'rot', heute: 'gelb', ball: 'gelb', '14': 'gelb',
    limousine: 'gelb', sparschwein: 'pink', kaputt: 'rot', '5': 'gelb', cent: 'gelb', knopf: 'rot', bergauf: 'gelb', bergab: 'pink', kreischt: 'rot', dutt: 'pink', '10': 'gelb', haarspray: 'gelb', aula: 'lila', glitzert: 'gelb', lichterketten: 'gelb',
    smoking: 'blau', kinnlade: 'gelb', glas: 'rot', wow: 'pink', knallrot: 'rot', punsch: 'pink', säule: 'lila', lachen: 'rot', wette: 'rot', verloren: 'rot', basketball: 'gelb', ersten: 'rot', fragt: 'rot', gläser: 'rot', fallen: 'rot', sieht: 'rot',
    tanzen: 'pink', gehen: 'blau', wort: 'gelb' },
  NUM: { vierzehn: '14', fünf: '5', zehn: '10' }, CAPY: { 31: 0.62, 32: 0.62, 33: 0.62 } });
