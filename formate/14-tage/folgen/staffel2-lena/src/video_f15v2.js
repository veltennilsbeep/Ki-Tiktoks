// Staffel 2 „Lena“ – Folge 15 v2: PARFUM + Anstecker + Generalprobe (Verlierer Abstimmung 7, Vorlauf → Restplan). Ende v2 (Nils 23.12. abends): letzte Abstimmung LIMOUSINE / FAHRRAD (Brösel im Korb). Timing f15v2/plan/timeline.json
// Intro (vorher): sprüht sich „Parfum“ auf – war das Raumspray aus dem Bad (Frühlingswiese). Parfümerie „Duftzauber“ (laeden.js, LX.parfum = 1450): Duftstreifen am Arm, 12 Proben, Kaffeebohnen, Vanille.
// Anstecker: weiße Rose (rosePin) für Papp-Jonas (jonas.js), Üben an Brösel. Generalprobe im Ballkleid vor dem Zimmerspiegel (Reflector), Brösel fällt vom Bett.
// Lenas Stand vor F15 (Stand-Kette README): Brauen 'neu', Kontaktlinsen (keine Brille), Dutt (haare.js 'dutt'), Make-up 'schoen' + slim, Gelnägel, gerade Haltung, Ballkleid + rote Heels.
import { initSerie, L, NEBEN } from './serie.js';
import { LENA_TAG1, addLena, makeCat, makePhone } from './lena.js';
import { addHaare } from './haare.js';
import { addKleid } from './kleid.js';
import { buildLaden, LX, sprayCan, flacon, scentStrip, rosePin } from './laeden.js';
import { addHeels, addMakeup, contactShine } from './lena_outfit.js';
import { addNails } from './naegel.js';
import { browsOf, cleanUp } from './lena_look.js';
import { makePappJonas } from './jonas.js';
import { makeLimo, makeFahrrad } from './limo_rad.js';
import { panel, txt, rr, F } from './hud.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
const K = await initSerie(15, { lena: true, tl: '/f15v2/plan/timeline.json' });
const { THREE, E, V, ease, clamp, person, prop, onHide, hideAll, place, proj, wpos, cam, room, S, Wt, since, head, HUD, s, W, H, M, box, sphere, cyl, Z } = K;
const R = (st = {}) => { hideAll(); room({ kakerlake: false, ...st }); };
const dim = (a) => x => { x.fillStyle = `rgba(0,0,0,${a})`; x.fillRect(0, 0, W, H); };
const NIGHT = { ...L.NIGHT, exp: 1.18, hemi: [0x8a96d8, 0x3a2a3a, 1.1] };
const ZA = Z.A || Z;

// ---------- Rückblende-Figur + Kater + Handy (wie F9) ----------
const le = addLena(person(LENA_TAG1));
const cat = makeCat(); E.scene.add(cat); onHide.push(() => { cat.visible = false; cat.rotation.set(0, 0, 0); });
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
// ---------- 2D: Handy-Chat + Abiball-Karte ----------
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
// Abiball-Karte, heute: statt „NOCH X TAGE“ steht „HEUTE ABEND“
function ballPanelHeute(x, k, o = {}) { if (k <= 0 || k >= 1) return; const a = Math.min(1, k / 0.12) * Math.min(1, (1 - k) / 0.12); const p = ease(Math.min(1, k / 0.18)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, o.y ?? 430); x.rotate(-0.035); x.scale(0.85 + 0.15 * p, 0.85 + 0.15 * p);
  x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 30; rr(x, -440, -170, 880, 340, 34); const g = x.createLinearGradient(-440, -170, 440, 170); g.addColorStop(0, '#2a1640'); g.addColorStop(1, '#5a1a4a'); x.fillStyle = g; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 6; x.strokeStyle = '#e8c86a'; rr(x, -420, -150, 840, 300, 24); x.stroke();
  txt(x, '🎓 ABIBALL 2026', 0, -78, { px: 46, align: 'center', col: '#e8c86a' }); const pul = 1 + 0.05 * Math.sin(k * 30); x.save(); x.scale(pul, pul); txt(x, 'HEUTE ABEND', 0, 58, { px: 104, align: 'center', col: '#ff8ac8', stroke: 0 }); x.restore();
  txt(x, 'Dresscode: festlich ✨', 0, 135, { px: 28, w: 'bold', align: 'center', col: '#c8b0e0' }); x.restore(); }
function bigLabel(x, text, at, k, col = '#fff', bg = 'rgba(14,16,24,0.85)', px = 54) { if (k <= 0) return; const e = Math.min(1, k / 0.2); x.save(); x.scale(s, s); x.translate(at[0], at[1]); x.scale(0.7 + 0.3 * ease(e), 0.7 + 0.3 * ease(e)); x.globalAlpha = e; x.font = F('bold', px); const w = x.measureText(text).width + 70; panel(x, -w / 2, -px + 2, w, px * 2 - 4, 30, bg); txt(x, text, 0, px * 0.37, { px, align: 'center', col }); x.restore(); }
function bubble(x, text, at, k, px = 64) { if (k <= 0) return; const e = Math.min(1, k / 0.2); x.save(); x.scale(s, s); x.translate(at[0], at[1]); x.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e); x.globalAlpha = e; x.font = F('bold', px); const w = x.measureText(text).width + 70; x.fillStyle = '#fff'; x.strokeStyle = '#1a1a24'; x.lineWidth = 6; x.beginPath(); x.roundRect(-w / 2, -60, w, 110, 40); x.fill(); x.stroke(); txt(x, text, 0, 18, { px, align: 'center', col: '#1a1a24' }); x.restore(); }
// schwebende Emojis (Duftwolke) um einen Bildpunkt
function floaters(x, p, t, list, k = 1, rad = 170) { if (!p || k <= 0) return; x.save(); x.globalAlpha = Math.min(1, k * 3); list.forEach((e, i) => { const a = i * 2.39 + t * 0.6; const r = rad * s * (0.55 + 0.45 * Math.sin(i * 1.7 + t * 0.8)); const px = p[0] + Math.cos(a) * r, py = p[1] + Math.sin(a) * r * 0.8 - ((t * 40 + i * 30) % 60) * s;
  x.font = `${Math.round(64 * s)}px "Noto Color Emoji"`; x.textAlign = 'center'; x.fillText(e, px, py); }); x.restore(); }
// Duft-/Geruchslinien (Wellen) über einem Bildpunkt
function waves(x, p, t, col = 'rgba(150,200,90,0.85)', k = 1, n = 3) { if (!p || k <= 0) return; x.save(); x.globalAlpha = Math.min(1, k * 3); x.strokeStyle = col; x.lineWidth = 9 * s; x.lineCap = 'round';
  for (let i = 0; i < n; i++) { const ox = p[0] + (i - (n - 1) / 2) * 55 * s, oy = p[1] - ((t * 60 + i * 25) % 70) * s; x.beginPath(); for (let j = 0; j <= 16; j++) { const yy = oy - j * 9 * s; const xx = ox + Math.sin(j * 0.7 + t * 5 + i) * 14 * s; if (j) x.lineTo(xx, yy); else x.moveTo(xx, yy); } x.stroke(); } x.restore(); }

// ---------- Lena heute (Stand nach F14) ----------
const LENA_NEU = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0.29, stink: 0.35 };   // nach F2
const LENA_GLATT = { ...LENA_NEU, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.75 };   // nach F4
const LENA_WEISS = { ...LENA_GLATT, zaehne: 0, fliegen: 0, stink: 0.15 };                       // nach F5
const LENA_BRILLE = { ...LENA_WEISS, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0.25 };   // nach F6/F7 (Brille ab F14 weg: Kontaktlinsen)
const LENA_BRAUEN = { ...LENA_BRILLE, schuhe: 'sneaker' };                                       // nach F7
export const LENA_GLOW = { ...LENA_BRAUEN, flecken: 0, stink: 0, augenringe: 0, buckel: 0, blass: 0.1, muede: 0 };   // nach F11 (Schlaf + Haltung)
// nach F15 = LENA_GLOW + Dutt + Make-up 'schoen' + slim + Gelnägel + Kontaktlinsen (+ Ballkleid, Heels, Parfum Vanille, Anstecker weiße Rose für Jonas)
function mkLena(o = {}) { const st = { ...LENA_GLOW, ...(o.heels ? { schuhe: 'barfuss' } : {}) }; const d = addLena(person(st), { hood: false, chip: false, schuppen: false, haare: false });
  addHaare(d, { stil: 'dutt', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); addMakeup(d); d.userData.makeupSet('schoen'); d.userData.slim(true); addNails(d, 'gel'); contactShine(d);
  if (o.kleid) { addKleid(d, { art: 'ball' }); noCuffs(d); } if (o.heels) addHeels(d); return d; }
// Hoodie-Rippbündchen (Zylinder am Unterarm, y −0,215) bleiben nach addKleid sonst an den Handgelenken
function noCuffs(d) { const U = d.userData; U.elbows.forEach((e, i) => { const skin = U.arms[i].children.find(c => c.isMesh && c.geometry?.type === 'CapsuleGeometry' && c.material !== U.shirtMat)?.material;
  e.children.forEach(c => { if (!c.isMesh) return; if (c.geometry?.type === 'CylinderGeometry') c.visible = false; else if (c.material === U.shirtMat && skin) c.material = skin; }); }); }   // Unterarm: Hoodie-Ärmel → Haut
const leH = mkLena();                            // Alltag: Hoodie, Turnschuhe
const leB = mkLena({ kleid: true, heels: true }); const LIFT = leB.userData.heelLift;   // Generalprobe
const ball = (p, ry, ps, face, t) => place(leB, [p[0], LIFT + (p[1] || 0), p[2]], ry, ps, face, t);

// ---------- Helfer ----------
const stamp = (t, word, t0) => x => HUD.fixStamp(x, s, W, H, word, clamp((t - t0) / 1.0));
const tag15 = (t, t0 = 0) => x => HUD.badge(x, s, 'TAG 15', since(t, t0, 0.2), HUD.COL.gruen);
function flashback(t) { return x => { HUD.badge(x, s, '⏪ VOR 14 TAGEN · 03:12', 1, HUD.COL.lila); x.fillStyle = 'rgba(60,40,90,0.12)'; x.fillRect(0, 0, W, H); }; }
const CLEANR = (licht = 'tag') => R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: licht === 'tag' ? 1 : 0.2, licht });
const DAY = { ...L.DAYROOM, exp: 1.04 };
const EVE = { ...L.EVENING, exp: 1.2 };
const ROOMSTAND = [0.15, 0, 0.35];
function faceCam(d, k, dist0, dist1, side = 0.0, up = 0.0, fov = 40, y = 0.15) { const m = wpos(d.userData.head, [0, y, 0.14]); const n = wpos(d.userData.head, [0, y, 1]).sub(wpos(d.userData.head, [0, y, 0])).normalize(); const sideV = V(n.z, 0, -n.x);
  const p0 = m.clone().addScaledVector(n, dist0).addScaledVector(sideV, side).add(V(0, up, 0)), p1 = m.clone().addScaledVector(n, dist1).addScaledVector(sideV, side * 0.9).add(V(0, up, 0)); return { pos: p0.lerp(p1, ease(k)), target: m.clone(), fov, shadow: 2 }; }
const catAt = (p, ry, pose = 'sit', t = 0, grumpy = false) => { cat.visible = true; cat.scale.setScalar(1); cat.position.set(...p); cat.rotation.set(0, ry, 0); cat.userData.pose(pose, t); for (const k of ['eye1', 'eye-1']) cat.userData[k] && cat.userData[k].scale.set(1, grumpy ? 0.45 : 1, 1); cat.updateMatrixWorld(true); return cat; };
function hipsHands(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(0.1, 0, (i ? -1 : 1) * 0.75); U.elbows[i].rotation.set(-1.5, (i ? 1 : -1) * 0.2, 0); }); d.updateMatrixWorld(true); }
function holdUp(d, o, p = [0, -0.07, 0.04], r = [0, 0, 0], arm = [-1.7, 0, 0.45], elb = -1.3, hand = 0) { d.userData.arms[hand].rotation.set(arm[0], arm[1], hand ? -arm[2] : arm[2]); d.userData.elbows[hand].rotation.set(elb, 0, 0); d.userData.hands[hand].add(o); o.position.set(...p); o.rotation.set(...r); o.visible = true; d.updateMatrixWorld(true); return o; }
// Requisit frei über der Faust zeigen (nicht in die Hand hängen, sonst verdeckt die Faust es – Lehre F7/F9)
function holdPose(d, arm = [-1.3, 0, 0.35], elb = -1.2, hand = 0) { d.userData.arms[hand].rotation.set(arm[0], arm[1], hand ? -arm[2] : arm[2]); d.userData.elbows[hand].rotation.set(elb, 0, 0); d.updateMatrixWorld(true); }
function freeAt(o, d, hand = 0, up = 0.03, fwd = 0.03, ry = 0) { d.updateMatrixWorld(true); const hp = wpos(d.userData.hands[hand], [0, -0.05, 0]); const a = d.rotation.y; E.scene.add(o); o.visible = true; o.position.copy(hp).add(V(Math.sin(a) * fwd, up, Math.cos(a) * fwd)); o.rotation.set(0, a + ry, 0); o.updateMatrixWorld(true); return o; }
// Sprühen an den Hals: rechte Hand mit Dose/Flakon neben dem Hals
const sprayArm = (d, o, sq = 0) => { holdPose(d, [-2.2, 0.35, 0.55], -1.75 + 0.05 * sq); return freeAt(o, d, 0, -0.04, 0.05, -0.6); };   // Dose frei an der Faust, Sprühkopf Richtung Hals
// Sprühnebel: kleine weiße Kugeln vom Sprühkopf Richtung Hals
const mistM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false });
const mist = prop((() => { const g = new THREE.Group(); for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.012 + (i % 5) * 0.004, 8, 6), mistM); m.userData.o = [Math.cos(i * 2.4), Math.sin(i * 1.7), i / 26]; g.add(m); } return g; })());
function showMist(from, to, t, k = 1) { E.scene.add(mist); mist.visible = k > 0; mist.children.forEach(m => { const [a, b, ph] = m.userData.o; const f = (t * 1.6 + ph) % 1; m.position.copy(from).lerp(to, f).add(V(a * 0.05 * f, b * 0.05 * f, 0)); m.scale.setScalar(0.5 + f * 1.4); }); mistM.opacity = 0.42 * k; }
// Raumspray-Dose mit Etikett „Frühlingswiese“
function labelTex(draw, w = 256, h = 256) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const raumspray = prop((() => { const g = sprayCan(0x6ac06a); const lt = labelTex((x, w, h) => { x.fillStyle = '#7ad07a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.font = 'bold 34px Poppins'; x.textAlign = 'center'; x.fillText('RAUMSPRAY', w / 2, 62);
  x.fillStyle = '#2a6a2a'; x.font = 'bold 26px Poppins'; x.fillText('Frühlings-', w / 2, 150); x.fillText('wiese', w / 2, 184); x.font = '40px "Noto Color Emoji"'; x.fillText('🌼🌷', w / 2, 112); x.font = 'bold 18px Poppins'; x.fillStyle = '#ffffff'; x.fillText('fürs Bad', w / 2, 230); }, 512, 256);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.0285, 0.0285, 0.12, 24, 1, true, -Math.PI * 0.9, Math.PI * 1.8), new THREE.MeshStandardMaterial({ map: lt, roughness: 0.4 })); lab.position.y = 0.085; g.add(lab); return g; })());
// Vanille-Flakon (gekauft), Proben-Flakon, Duftstreifen
const vanille = prop((() => { const g = flacon(0xf6e4bc); const lt = labelTex((x, w, h) => { x.fillStyle = '#fbf4e4'; x.fillRect(0, 0, w, h); x.fillStyle = '#a8784a'; x.font = 'italic bold 44px Poppins'; x.textAlign = 'center'; x.fillText('Vanille', w / 2, 120); x.font = 'bold 22px Poppins'; x.fillText('EAU DE PARFUM', w / 2, 170); }, 256, 256);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.045), new THREE.MeshStandardMaterial({ map: lt, roughness: 0.5 })); lab.position.set(0, 0.04, 0.0185); g.add(lab); g.scale.setScalar(1.15); return g; })());
const probe = prop(flacon(0xe0b0e8));
const stripsArm = prop((() => { const g = new THREE.Group(); for (let i = 0; i < 12; i++) { const st = scentStrip(); st.position.set(((i % 3) - 1) * 0.032, -0.03 - Math.floor(i / 3) * 0.055, 0.045 + (i % 2) * 0.004); st.rotation.set(-0.2, 0, ((i * 37) % 9 - 4) * 0.12); st.scale.set(2.6, 1.4, 1); st.children[0].material = st.children[0].material.clone(); st.children[0].material.color.set([0xff8ac8, 0xb08ae8, 0xffd43b, 0x7ad0f0][i % 4]); g.add(st); } return g; })());
const stripHand = prop(scentStrip());
// Schüssel mit Kaffeebohnen
const beans = prop((() => { const g = new THREE.Group(); const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 22, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M({ color: 0xf4f0ea, roughness: 0.3, side: THREE.DoubleSide })); g.add(bowl);
  const bm = M({ color: 0x4a2a14, roughness: 0.45 }); for (let i = 0; i < 34; i++) { const a = i * 2.39, r = 0.055 * Math.sqrt((i + 0.5) / 34); const b = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), bm); b.scale.set(1, 0.6, 1.4); b.position.set(Math.cos(a) * r, -0.012 + 0.006 * Math.sin(i), Math.sin(a) * r); b.rotation.y = a; g.add(b); } return g; })());
// weiße Rose (Anstecker)
const rose = prop((() => { const g = rosePin(); g.scale.setScalar(1.6); return g; })());
const roseCat = prop((() => { const g = rosePin(); g.scale.setScalar(2.1); return g; })());
const roseJ = prop((() => { const g = rosePin(); g.scale.setScalar(2.0); return g; })());
// Chips-Tüten fürs Zimmer
const chipsTex = labelTex((x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f0c02a'); g.addColorStop(1, '#e8962a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#d8342a'; x.font = 'bold 54px Poppins'; x.textAlign = 'center'; x.fillText('CHIPS', w / 2, 90); x.font = '80px "Noto Color Emoji"'; x.fillText('🥔', w / 2, 190); x.fillStyle = '#fff'; x.font = 'bold 26px Poppins'; x.fillText('PAPRIKA XXL', w / 2, 236); });
const chips = [0, 1, 2].map(() => prop((() => { const g = new THREE.Group(); const b = box(0.2, 0.27, 0.05, M({ map: chipsTex, roughness: 0.35, metalness: 0.3 }), 0, 0.135, 0, 0.02); g.add(b); return g; })()));
function showChips() { [[-1.55, 0.6, -0.35, -0.6, 0.15], [-1.25, 0.6, -0.95, -1.4, 0.4], [0.75, 0.0, -1.0, -1.57, 0.3]].forEach(([x, y, z, rx, ry], i) => { const c = chips[i]; E.scene.add(c); c.visible = true; c.position.set(x, y + 0.02, z); c.rotation.set(rx, ry, 0); }); }
// Papp-Jonas (aus jonas.js, gedrucktes Foto)
const pappJ = prop(makePappJonas(K, { height: 1.86 }));
function showPapp(p, ry, withRose = false) { E.scene.add(pappJ); pappJ.visible = true; pappJ.position.set(...p); pappJ.rotation.set(0, ry, 0); if (withRose) { pappJ.add(roseJ); roseJ.visible = true; roseJ.position.set(-0.13, 1.42, 0.02); roseJ.rotation.set(0, 0, 0.2); } pappJ.updateMatrixWorld(true); return pappJ; }
// Spiegel im Zimmer (rechte Wand) mit echtem Spiegelbild für die Generalprobe
const MIR = ZA.mirror; let mirGlass = null;
if (MIR) { mirGlass = new Reflector(new THREE.PlaneGeometry(0.42, 1.4), { textureWidth: 768, textureHeight: 2560, color: 0xd8dce4 }); mirGlass.position.set(0, 1.05, 0.018); MIR.add(mirGlass); mirGlass.visible = false; }
function mirrorOn(on) { if (mirGlass) mirGlass.visible = on; if (ZA.mirDrape) ZA.mirDrape.visible = !on; if (ZA.chair) ZA.chair.visible = !on; }
onHide.push(() => mirrorOn(false));
onHide.push(() => { const CH = ZA.chair; if (CH) CH.rotation.y = 0.5; });

// ---------- Parfümerie „Duftzauber“ (x = 1450) ----------
const SHOP = buildLaden(E, 'parfum', LX.parfum); const ZX = LX.parfum;
const LADEN = { ...L.SHOP, exp: 0.92 };
const STREET = { ...L.STREET, exp: 0.86 };
const camP = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => cam([ZX + p0[0], p0[1], p0[2]], [ZX + p1[0], p1[1], p1[2]], [ZX + t0[0], t0[1], t0[2]], [ZX + t1[0], t1[1], t1[2]], k, fov, shadow);
const AT = (x, y, z) => V(ZX + x, y, z);
// Verkäuferin: dunkelbrauner Dutt (offen), fliederfarbenes Shirt
const ver = person({ ...NEBEN, hautfarbe: 0.55, oberteil: 'tshirt', shirtFarbe: '#8a5aa8', brille: 'keine', bauch: 0.05, frisur: 'ohne' }); addHaare(ver, { stil: 'offen', farbe: 0x3a2418 });
{ const lip = ver.userData.lipU?.material; if (lip) lip.color.set(0xb04a6a); }
function verAt(p, ry, face, t, ps = {}) { return place(ver, [ZX + p[0], 0, p[2]], ry, ps, face, t); }
const LS = [ZX + 0.25, 0, 0.75], VS0 = [-0.55, 0, 0.95];   // Lena / Verkäuferin im Laden (vor den Vitrinen)

// ---------- Letzte Abstimmung: LIMOUSINE / FAHRRAD (v2, Nils 23.12. abends) ----------
const VS = K.voteSet(LENA_GLOW, null, null, ['#2a2a4a', '#3aa07a']);
[VS.L, VS.R].forEach((d, i) => { addLena(d, { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'dutt', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); addMakeup(d); d.userData.makeupSet('schoen'); d.userData.slim(true); contactShine(d); addKleid(d, { art: 'ball' }); noCuffs(d); });
const LIMO = makeLimo(); LIMO.scale.setScalar(0.58); LIMO.position.set(-1.65, 0, -2.9); LIMO.rotation.y = -0.9; VS.g.add(LIMO);
const RAD = makeFahrrad(); RAD.position.set(1.0, 0, -0.3); RAD.rotation.y = -1.04; VS.g.add(RAD);
VS.L.position.set(-1.0, 0, 0.35); VS.L.rotation.y = 0.35; VS.R.position.set(0.42, 0, 0.35); VS.R.rotation.y = 0.3;
const catK = makeCat(); catK.scale.setScalar(0.75); RAD.userData.korb.add(catK); catK.position.set(0, 0.05, 0); catK.rotation.y = Math.PI / 2; catK.userData.pose('sit', 0);
{ const bg = VS.g.children[0]; bg.position.set(0, 0.6, -8.0); bg.scale.setScalar(2.6); }
const VOPTS = [{ wort: 'LIMOUSINE', zeile: 'Lena fährt vor wie ein Star.' }, { wort: 'FAHRRAD', zeile: 'Mit Brösel im Korb.' }];

// ---------- Shots (32 Sätze) ----------
const SH = [];
const Ws = (i, word) => { const w = K.SN[i].words.find(w => w.w.toLowerCase().replace(/[^a-zäöüß-]/g, '') === word); return w ? w.start : K.SN[i].start; };
const NECK = d => wpos(d.userData.head, [0.07, -0.04, 0.06]);
// 0–3 Intro (vorher): Raumspray statt Parfum
SH[0] = [(k, t) => { CLEANR(); const d = place(leH, ROOMSTAND, -0.25, {}, 'smug', t); sprayArm(d, raumspray); const n = raumspray.localToWorld(V(0, 0.22, 0.02)); showMist(n, NECK(d), t, 0.8);
  return { c: cam([-0.15, 1.35, 3.1], [-0.1, 1.35, 2.85], [0.1, 1.2, 0.35], [0.1, 1.25, 0.35], k, 46, 5), mode: DAY, draw: tag15(t) }; }];
SH[1] = [(k, t) => { CLEANR(); const d = place(leH, ROOMSTAND, -0.25, {}, 'grin', t); sprayArm(d, raumspray); d.userData.head.rotation.z = -0.15; d.updateMatrixWorld(true); const n = raumspray.localToWorld(V(0, 0.22, 0.02)); showMist(n, NECK(d), t, 1);
  return { c: faceCam(d, k, 1.25, 1.05, -0.35, -0.05, 40, 0.0), mode: DAY, draw: x => { tag15(t)(x); bigLabel(x, '✨ PARFUM?', [540, 330], since(t, Wt('parfum') - 0.1, 0.25), '#ff8ac8'); } }; }];
SH[2] = [(k, t) => { CLEANR(); const d = place(leH, ROOMSTAND, -0.25, {}, 'neutral', t); holdPose(d); freeAt(raumspray, d, 0, -0.02, 0.04, 0.25); const c = raumspray.localToWorld(V(0, 0.09, 0));
  return { c: { pos: c.clone().add(V(0.12 - 0.04 * ease(k), 0.05, 0.42 - 0.08 * ease(k))), target: c.clone(), fov: 40, shadow: 2 }, mode: DAY, draw: x => { tag15(t)(x); HUD.arrowLabel(x, s, '🚽 RAUMSPRAY', proj(c), [300, 470], since(t, Wt('raumspray') - 0.1, 0.25)); HUD.arrowLabel(x, s, 'AUS DEM BAD', proj(c.clone().add(V(0, -0.04, 0))), [760, 1560], since(t, Wt('bad') - 0.15, 0.25)); } }; }];
SH[3] = [(k, t) => { CLEANR(); const d = place(leH, ROOMSTAND, 0.1, {}, 'angst', t); hipsHands(d); const sn = ease(clamp((t - S(3) - 0.5) / 0.5)); catAt([0.55, 0, 1.0 + 0.2 * sn], -0.8 + 1.2 * sn, sn > 0 && sn < 1 ? 'walk' : 'sit', t, true);
  return { c: cam([0.3, 1.25, 3.25], [0.3, 1.22, 3.0], [0.25, 0.95, 0.4], [0.25, 0.97, 0.4], k, 50, 5), mode: DAY, draw: x => { tag15(t)(x); floaters(x, proj(head(d, 0.42)), t, ['🌼', '🦋', '🌷', '🐝', '🌸', '🦋'], since(t, S(3), 0.3), 260); bigLabel(x, '🌼 FRÜHLINGSWIESE', [540, 1590], since(t, Wt('frühlingswiese') - 0.1, 0.25), '#3ddc84'); bubble(x, 'HATSCHI! 🤧', [770, 1180], since(t, S(3) + 0.9, 0.2), 48); } }; }];
// 4 Rückblende (3 Teile wie F9)
SH[4] = [(k, t) => { R(); const d = sitBed(t, 'smug'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 1.6, h.y + 0.08, h.z + 0.7], [h.x + 1.3, h.y + 0.05, h.z + 0.55], [h.x, h.y - 0.22, h.z], [h.x, h.y - 0.2, h.z], k, 46, 4), mode: NIGHT, draw: flashback(t) }; },
  (k, t) => { R(); phoneOnBed(); const kk = clamp(k / 0.62); const p0 = V(-0.45, 0, -0.1), p1 = V(PH_BED.x + 0.02, PH_BED.y - 0.005, PH_BED.z + 0.02); cat.visible = true; cat.position.lerpVectors(p0, p1, ease(kk)); cat.position.y += Math.sin(kk * Math.PI) * 0.45; cat.rotation.set(0, -Math.PI / 2, 0); cat.userData.pose(kk < 1 ? 'walk' : 'stand', t);
    if (kk >= 1) { const sq = Math.max(0, 1 - (k - 0.62) / 0.15); cat.scale.set(1 + 0.1 * sq, 1 - 0.15 * sq, 1 + 0.1 * sq); } else cat.scale.setScalar(1);
    return { c: cam([-0.95, 0.95, 1.2], [-1.0, 0.92, 1.1], [-1.0, 0.55, -0.12], [-1.15, 0.6, -0.12], k, 54, 4), mode: NIGHT, draw: x => { flashback(t)(x); if (k > 0.64) bigLabel(x, '*PLOPP* ✓ GESENDET', [540, 520], clamp((k - 0.64) / 0.12), '#ffd43b'); } }; },
  (k, t) => { R(); const d = sitBed(t, 'shock'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 0.8, h.y, h.z + 0.3], [h.x + 0.7, h.y, h.z + 0.26], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: NIGHT,
    draw: x => { dim(0.45)(x); phoneUI(x, 1, { msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊', k: clamp(k * 2.5) }], t }); flashback(t)(x); } }; }];
SH[5] = [(k, t) => { R(); const d = lena(ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.7], [h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: flashback(t) }; }];
SH[6] = [(k, t) => { R(); const d = lena(ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.02, h.z + 1.05], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.06, h.z], k, 42, 3), mode: NIGHT,
    draw: x => { HUD.arrowLabel(x, s, 'KAPUZE SEIT KLASSE 7', proj(wpos(d.userData.head, [0.13, 0.36, 0])), [700, 420], since(t, Wt('kapuze'), 0.25) * (t < Wt('ball') - 0.2 ? 1 : 0)); ballPanelHeute(x, clamp((t - Wt('ball') + 0.1) / 2.0), { y: 330 }); } }; }];
// 7–8 Und jetzt das, was knapp verloren hat: Parfum.
const KO = t => K.KOMM(t, S(7) + 0.2, 'duftwolke.mia', 'PARFUM!!! lena darf nicht nach chips riechen wenn jonas kommt 😭🌸', '2.611', '· Folge 13');
SH[7] = [(k, t) => { CLEANR(); place(leH, ROOMSTAND, -0.15, {}, 'neutral', t); return { c: cam([0.05, 1.55, 3.2], [0.07, 1.55, 3.0], [0.12, 1.6, 0.3], [0.12, 1.6, 0.3], k, 48, 5), mode: DAY, draw: x => { KO(t)(x); tag15(t, S(7))(x); } }; }];
SH[8] = [(k, t) => { CLEANR(); const d = place(leH, ROOMSTAND, 0.0, {}, 'shock', t); return { c: faceCam(d, k, 1.2, 1.0, 0.0, 0.0, 40, 0.1), mode: DAY, draw: x => { tag15(t, S(7))(x); bigLabel(x, '🌸 PARFUM', [540, 430], since(t, S(8) - 0.05, 0.25), '#ff8ac8'); } }; }];
// 9–10 Zimmer riecht nach Chips und Katze – Lena riecht es nicht mehr
SH[9] = [(k, t) => { CLEANR(); showChips(); catAt([-1.45, 0.6, -0.65], 0.6, 'lie', t);
  return { c: cam([0.35, 1.5, 1.6], [0.25, 1.45, 1.45], [-1.2, 0.6, -0.6], [-1.25, 0.62, -0.6], k, 52, 4), mode: DAY,
    draw: x => { waves(x, proj(V(-1.4, 0.95, -0.5)), t, 'rgba(150,200,90,0.85)', since(t, S(9), 0.3)); HUD.arrowLabel(x, s, 'CHIPS 🥔', proj(V(-1.25, 0.75, -0.95)), [300, 470], since(t, Wt('chips') - 0.1, 0.25)); HUD.arrowLabel(x, s, 'KATZE 🐈', proj(V(-1.45, 0.8, -0.6)), [760, 1560], since(t, Wt('katze') - 0.1, 0.25)); bigLabel(x, 'SEIT JAHREN 😷', [540, 300], since(t, Wt('jahren') - 0.1, 0.25), '#ff4d4d'); } }; }];
SH[10] = [(k, t) => { CLEANR(); showChips(); const d = place(leH, [0.15, 0, 0.1], -0.3, {}, 'smug', t); d.userData.head.rotation.x = -0.15 + 0.05 * Math.sin(t * 9); d.updateMatrixWorld(true);
  return { c: faceCam(d, k, 1.3, 1.1, 0.3, 0.0, 40, 0.05), mode: DAY, draw: x => { waves(x, proj(head(d, -0.05).add(V(-0.25, 0, 0))), t, 'rgba(150,200,90,0.7)', 1, 2); bigLabel(x, '👃 RIECHT: NIX', [540, 1590], since(t, Wt('riecht', 1) - 0.1, 0.25), '#ffd43b'); } }; }];
// 11–16 Verbesserung 1: Parfümerie
SH[11] = [(k, t) => { hideAll(); const d = place(leH, [ZX - 3.6 + 1.5 * k, 0.12, 3.9], Math.PI / 2 - 0.1, { walk: t * 7, amp: 0.45 }, 'neutral', t); const lp = d.position; return { c: { pos: AT(0.6, 1.45, 4.75), target: V(lp.x, 1.2, lp.z), fov: 46, shadow: 6 }, mode: STREET }; }];
SH[12] = [(k, t) => { hideAll(); place(leH, [ZX - 0.2 + 0.7 * k, 0.12, 3.7], Math.PI / 2 - 0.25, { walk: t * 7, amp: 0.4 }, 'smug', t); return { c: camP([2.6, 1.5, 7.6], [2.4, 1.55, 7.3], [0.3, 2.2, 2.4], [0.3, 2.25, 2.4], k, 58, 7), mode: STREET,
  draw: x => HUD.arrowLabel(x, s, 'DUFTZAUBER 🌸', proj(AT(0.0, 3.2, 2.5)), [540, 470], since(t, S(12) - 0.05, 0.25)) }; }];
// Arm mit Duftstreifen am linken Unterarm (elbows[1]), Arm vor dem Körper angewinkelt
function stripArm(d, n = 12) { const U = d.userData; U.arms[1].rotation.set(-1.0, 0, -0.35); U.elbows[1].rotation.set(-1.2, 0.4, 0); U.elbows[1].add(stripsArm); stripsArm.visible = true; stripsArm.position.set(0, -0.06, 0); stripsArm.rotation.set(0, -0.3, 0); stripsArm.children.forEach((c, i) => { c.visible = i < n; }); d.updateMatrixWorld(true); }
SH[13] = [(k, t) => { hideAll(); const d = place(leH, [ZX + 0.2, 0, 0.4], 0.35, {}, 'grin', t); holdPose(d, [-1.45, 0, 0.3], -1.0); freeAt(probe, d, 0, 0.0, 0.04, 0); holdUp(d, stripHand, [0, -0.1, 0.04], [0, 0, 0.2], [-1.2, 0, 0.35], -1.0, 1); const n = probe.localToWorld(V(0, 0.12, 0)), sp = stripHand.localToWorld(V(0, 0.03, 0)); showMist(n, sp, t, 0.9);
    verAt([-0.5, 0, 0.3], 0.9, 'smug', t);
    return { c: camP([-0.1, 1.45, 2.3], [-0.06, 1.43, 2.15], [-0.12, 1.2, 0.35], [-0.1, 1.2, 0.35], k, 58, 4), mode: LADEN, draw: x => HUD.arrowLabel(x, s, 'PROBE 1 🌸', proj(sp), [300, 470], since(t, Wt('proben') - 0.1, 0.25)) }; },
  (k, t) => { hideAll(); const d = place(leH, LS, -0.4, {}, 'shock', t); stripArm(d, Math.min(12, 3 + Math.floor(k * 12))); const a = wpos(d.userData.elbows[1], [0, -0.15, 0.04]);
    return { c: { pos: a.clone().add(V(0.15 + 0.05 * ease(k), 0.12, 0.62 - 0.08 * ease(k))), target: a.clone().add(V(0, 0.02, 0)), fov: 44, shadow: 2 }, mode: LADEN, draw: x => HUD.arrowLabel(x, s, 'DUFTSTREIFEN 📄', proj(a), [760, 470], since(t, Wt('duftstreifen') - 0.1, 0.25)) }; }];
SH[14] = [(k, t) => { hideAll(); const d = place(leH, LS, -0.3, {}, 'angst', t); stripArm(d, 12); d.rotation.z = 0.05 * Math.sin(t * 3); d.updateMatrixWorld(true); const n = Math.min(12, 6 + Math.floor(clamp((t - S(14)) / Math.max(0.3, Ws(14, 'zwölften') - S(14))) * 6));
  return { c: faceCam(d, k, 1.45, 1.2, 0.25, 0.02, 42, 0.0), mode: LADEN, draw: x => { K.counter(x, 'PROBEN', `${n}`, since(t, S(14), 0.2), 330); bigLabel(x, '👃 ❌', [540, 1590], since(t, Wt('nichts') - 0.15, 0.25), '#ff4d4d'); } }; }];
SH[15] = [(k, t) => { hideAll(); const d = place(leH, LS, -0.75, {}, 'neutral', t); const sn = 0.5 + 0.5 * Math.sin(t * 7); d.userData.head.rotation.x = 0.12 + 0.04 * sn; d.updateMatrixWorld(true);
  const o = verAt([0.25 - 0.62, 0, LS[2] + 0.42], 2.1, 'grin', t); holdUp(o, beans, [0, -0.08, 0.06], [0, 0, 0], [-1.55, 0.2, -0.1], -0.7); const b = wpos(beans);
  return { c: camP([1.1, 1.5, 2.2], [1.0, 1.48, 2.05], [0.05, 1.35, 0.95], [0.1, 1.37, 0.95], k, 54, 3), mode: LADEN, draw: x => { HUD.arrowLabel(x, s, '☕ KAFFEEBOHNEN', proj(b), [300, 1560], since(t, Wt('kaffeebohnen') - 0.15, 0.25)); bigLabel(x, 'NASE: RESET 🔄', [540, 330], since(t, Wt('nase') - 0.05, 0.25), '#3ddc84'); } }; }];
SH[16] = [(k, t) => { hideAll(); const d = place(leH, LS, -0.45, {}, 'grin', t); holdPose(d, [-1.25, 0, 0.35], -1.25); freeAt(vanille, d, 0, 0.0, 0.04, 0.2); const c = vanille.localToWorld(V(0, 0.05, 0));
    if (t < Ws(16, 'leichtes') - 0.05) return { c: faceCam(d, clamp((t - S(16)) / 0.9), 1.4, 1.25, -0.25, -0.05, 44, -0.05), mode: LADEN, draw: x => { K.glint(x, proj(c), 0.3 + t * 0.6, 44); } };
    return { c: { pos: c.clone().add(V(0.08, 0.04, 0.52 - 0.06 * ease(k))), target: c.clone(), fov: 40, shadow: 2 }, mode: LADEN, draw: x => { K.glint(x, proj(c.clone().add(V(0.03, 0.04, 0))), 0.3 + t * 0.6, 50); HUD.arrowLabel(x, s, 'VANILLE 🍦', proj(c), [760, 470], since(t, Wt('vanille') - 0.15, 0.25)); stamp(t, 'PARFUM', S(17) - 1.0)(x); } }; }];
// 17–21 Verbesserung 2: Anstecker – weiße Rose, Üben an Brösel
SH[17] = [(k, t) => { CLEANR(); showPapp([0.95, 0, 0.35], -0.55); const d = place(leH, [0.05, 0, 0.6], 0.6, {}, 'smug', t); holdUp(d, rose, [0, -0.07, 0.05], [0.3, 0, 0], [-1.3, 0, 0.3], -1.1);
  return { c: cam([0.1, 1.35, 3.4], [0.15, 1.33, 3.2], [0.45, 1.05, 0.45], [0.45, 1.05, 0.45], k, 50, 5), mode: DAY }; }];
SH[18] = [(k, t) => { CLEANR(); const pj = showPapp([0.95, 0, 0.35], -0.55, t > Ws(18, 'jonas') + 0.1); const lap = pj.localToWorld(V(-0.13, 1.42, 0.03));
  return { c: { pos: lap.clone().add(V(-0.35, 0.05, 1.25 - 0.12 * ease(k))), target: lap.clone().add(V(0.05, -0.02, 0)), fov: 40, shadow: 3 }, mode: DAY,
    draw: x => { HUD.arrowLabel(x, s, 'ANSTECKER 📌', proj(lap), [300, 470], since(t, Wt('anstecker') - 0.1, 0.25)); bigLabel(x, 'FÜR JONAS 💙', [540, 1590], since(t, Ws(18, 'jonas') - 0.1, 0.25), '#5ab0ff'); } }; }];
SH[19] = [(k, t) => { CLEANR(); const d = place(leH, [0.05, 0, 0.6], 0.1, {}, 'grin', t); holdPose(d, [-1.45, 0, 0.3], -1.25); freeAt(rose, d, 0, 0.09, 0.03, 0); const c = wpos(rose);
  return { c: { pos: c.clone().add(V(0.06, 0.03, 0.42 - 0.07 * ease(k))), target: c.clone(), fov: 40, shadow: 2 }, mode: DAY, draw: x => { K.glint(x, proj(c.clone().add(V(0.02, 0.03, 0))), 0.3 + t * 0.6, 40); bigLabel(x, '🤍 WEISSE ROSE', [540, 330], since(t, Wt('rose') - 0.15, 0.25), '#ffffff'); } }; }];
const CATB = [-1.45, 0.6, -0.35];
function pinOnCat(kk) { cat.userData.body.add(roseCat); roseCat.visible = kk > 0.6; roseCat.position.set(0, 0.155, 0.225); roseCat.rotation.set(0.5, 0, 0); }
SH[20] = [(k, t) => { CLEANR(); const d = place(leH, [-0.9, 0, -0.3], -Math.PI / 2 + 0.6, {}, 'smug', t); d.rotation.x = 0.0; const kk = ease(clamp(k * 1.3)); holdUp(d, rose, [0, -0.07, 0.05], [0.3, 0, 0], [-1.25 + 0.15 * kk, 0, 0.05], -0.45);
  if (kk > 0.6) { rose.visible = false; } catAt(CATB, Math.PI / 2, 'sit', t); pinOnCat(kk);
  return { c: cam([-0.7, 1.35, 2.2], [-0.72, 1.33, 2.05], [-1.15, 0.98, -0.33], [-1.15, 0.98, -0.33], k, 50, 4), mode: DAY, draw: x => HUD.arrowLabel(x, s, 'ÜBUNGS-JONAS 🐈', proj(V(CATB[0], 0.95, CATB[2])), [300, 470], since(t, Wt('brösel') - 0.1, 0.25)) }; }];
SH[21] = [(k, t) => { CLEANR(); catAt(CATB, Math.PI / 2 + 0.25, 'sit', t, true); pinOnCat(1); const c = wpos(cat.userData.head, [0, -0.04, 0]);
  return { c: { pos: c.clone().add(V(0.62 - 0.06 * ease(k), -0.02, 0.25)), target: c.clone().add(V(0, -0.1, 0)), fov: 42, shadow: 2 }, mode: DAY, draw: x => { bigLabel(x, '😐 HÄLT STILL', [540, 330], since(t, Wt('still') - 0.15, 0.25), '#ffd43b'); stamp(t, 'ANSTECKER', S(22) - 1.0)(x); } }; }];
// 22–26 Verbesserung 3: Generalprobe im Ballkleid
SH[22] = [(k, t) => { CLEANR(); const d = ball([0.15, 0, 0.3], -0.1, {}, 'smug', t); hipsHands(d); K.glitter(d, t, 0.1); return { c: cam([0.2, 1.3, 3.6], [0.2, 1.28, 3.35], [0.15, 0.95, 0.3], [0.15, 0.97, 0.3], k, 48, 5), mode: EVE }; }];
SH[23] = [(k, t) => { CLEANR(); const d = ball([0.15, 0, 0.3], -0.1, {}, 'grin', t); hipsHands(d); return { c: cam([0.15, 0.85, 2.9], [0.15, 1.0, 3.2], [0.15, 1.2, 0.3], [0.15, 1.25, 0.3], k, 52, 5), mode: EVE, draw: x => bigLabel(x, '🎬 GENERALPROBE', [540, 330], since(t, Wt('generalprobe') - 0.15, 0.25), '#ffd43b') }; }];
// Liste Kleid / Heels / Make-up / Gelnägel / Dutt / Parfum: drei Einstellungen mit je zwei Haken
const T24 = [
  (k, t) => { CLEANR(); const d = ball([0.15, 0, 0.3], 0.15, {}, 'smug', t); hipsHands(d); const f = wpos(d.userData.feet[0], [0, -0.08, 0.1]);
    return { c: cam([0.5, 1.2, 3.45], [0.45, 1.15, 3.3], [0.15, 0.88, 0.3], [0.15, 0.85, 0.3], k, 52, 4), mode: EVE, draw: x => { HUD.arrowLabel(x, s, '👗 KLEID ✓', proj(wpos(d.userData.torso, [0.1, -0.2, 0.2])), [300, 470], since(t, Ws(24, 'kleid') - 0.1, 0.2)); HUD.arrowLabel(x, s, '👠 HEELS ✓', proj(f), [760, 1560], since(t, Ws(24, 'heels') - 0.1, 0.2)); } }; },
  (k, t) => { CLEANR(); const d = ball([0.15, 0, 0.3], 0.1, {}, 'grin', t); const U = d.userData; U.arms[0].rotation.set(-0.85, 0, 0.12); U.elbows[0].rotation.set(-1.15, 0, 0); U.hands[0].rotation.set(0, 0, 0); d.updateMatrixWorld(true); const hp = wpos(U.hands[0], [0, -0.05, 0]);
    return { c: faceCam(d, k, 1.75, 1.6, 0.1, -0.25, 40, -0.12), mode: EVE, draw: x => { HUD.arrowLabel(x, s, '💄 MAKE-UP ✓', proj(wpos(U.head, [-0.06, 0.08, 0.15])), [300, 470], since(t, Ws(24, 'make-up') - 0.1, 0.2)); HUD.arrowLabel(x, s, '💅 GELNÄGEL ✓', proj(hp), [760, 1560], since(t, Ws(24, 'gelnägel') - 0.1, 0.2)); } }; },
  (k, t) => { CLEANR(); const d = ball([0.15, 0, 0.3], 0.5, {}, 'smug', t); sprayArm(d, vanille); const n = vanille.localToWorld(V(0, 0.12, 0.02)); showMist(n, NECK(d), t, since(t, Ws(24, 'parfum') - 0.05, 0.2));
    return { c: faceCam(d, k, -1.1, -0.95, 0.5, 0.05, 44, 0.12), mode: EVE, draw: x => { HUD.arrowLabel(x, s, '🎀 DUTT ✓', proj(wpos(d.userData.head, [0, 0.36, -0.08])), [300, 470], since(t, Ws(24, 'dutt') - 0.1, 0.2)); HUD.arrowLabel(x, s, '🌸 PARFUM ✓', proj(n), [760, 1560], since(t, Ws(24, 'parfum') - 0.1, 0.2)); } }; }];
SH[24] = [(k, t) => { const a = S(24) - 0.04, b1 = Ws(24, 'make-up') - 0.12, b2 = Ws(24, 'dutt') - 0.12, e = S(25) - 0.04; const j = t < b1 ? 0 : t < b2 ? 1 : 2; const [sa, sb] = [[a, b1], [b1, b2], [b2, e]][j]; return T24[j](clamp((t - sa) / (sb - sa)), t); }];
const MP = [0.95, 0, -0.35];   // vor dem Spiegel (rechte Wand, z −1,25)
SH[25] = [(k, t) => { CLEANR(); mirrorOn(true); const tt = clamp((t - Ws(25, 'dreht') + 0.05) / 1.1); const d = ball(MP, Math.PI / 2 + 2 * Math.PI * ease(tt), {}, 'grin', t); hipsHands(d); if (tt > 0) K.glitter(d, t, 0.1);
  return { c: cam([-0.35, 1.35, 1.75], [-0.25, 1.33, 1.6], [1.45, 1.0, -0.75], [1.45, 1.0, -0.75], k, 56, 4), mode: EVE, draw: x => bigLabel(x, 'DREHUNG 💫', [540, 1590], since(t, Ws(25, 'dreht') - 0.1, 0.2), '#ffd43b') }; }];
SH[26] = [(k, t) => { CLEANR(); const tf = Ws(26, 'vom') - 0.15; const f = ease(clamp((t - tf) / 0.45)); 
  const p0 = V(-1.2, 0.6, -0.35), p1 = V(-0.95, 0.0, -0.15); cat.visible = true; cat.scale.setScalar(1); cat.position.lerpVectors(p0, p1, f); cat.position.y = 0.6 * (1 - f) + 0.12 * Math.sin(f * Math.PI); cat.rotation.set(0, 0.7, f > 0 ? -1.6 * f : 0); cat.userData.pose(f > 0 ? 'lie' : 'sit', t); for (const kk of ['eye1', 'eye-1']) cat.userData[kk] && cat.userData[kk].scale.setScalar(f > 0 ? 1.3 : 1.4); cat.updateMatrixWorld(true);
  return { c: cam([-0.2, 1.05, 1.45], [-0.25, 1.0, 1.35], [-1.15, 0.5, -0.3], [-1.15, 0.42, -0.28], k, 50, 4), mode: EVE, draw: x => { if (f <= 0) bigLabel(x, '😻 WOW', [540, 330], since(t, S(26) + 0.1, 0.2), '#ff8ac8'); bubble(x, '*PLUMPS* 🙀', [560, 330], since(t, tf + 0.35, 0.2), 54); stamp(t, 'GENERALPROBE', S(27) - 1.0)(x); } }; }];
// 27 Vorher/Nachher (Raumspray ↔ Ballkönigin) + Regler 96 → 99
let vnA = null, vnB = null, VNC = null;
function vnShots() { if (vnA) return; CLEANR(); const d0 = place(leH, ROOMSTAND, 0, {}, 'angst', 0); sprayArm(d0, raumspray); VNC = { pos: V(0.15, 1.0, 3.7), target: V(0.15, 0.88, 0.35), fov: 44, shadow: 4 }; vnA = K.shot(VNC, DAY); hideAll();
  CLEANR(); const d = ball(ROOMSTAND, 0, {}, 'grin', 0); hipsHands(d); vnB = K.shot(VNC, EVE); hideAll(); }
SH[27] = [(k, t) => { vnShots(); CLEANR(); const d = ball(ROOMSTAND, 0, {}, 'grin', t); hipsHands(d); const wk = clamp((t - Wt('nachher') + 0.15) / 0.35);
    return { c: VNC, mode: EVE, draw: x => { x.drawImage(vnA, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(vnB, 0, 0); x.restore(); x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } HUD.badge(x, s, wk < 0.5 ? 'VORHER' : 'NACHHER', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); } }; },
  (k, t) => { CLEANR(); const d = ball(ROOMSTAND, -0.12, {}, 'grin', t); hipsHands(d); K.glitter(d, t, 0.14); return { c: cam([-0.05, 1.25, 3.8], [-0.05, 1.25, 3.6], [0.1, 0.92, 0.3], [0.1, 0.92, 0.3], k, 48, 5), mode: EVE, draw: x => HUD.chadMeter(x, s, 96, 99, clamp(k * 1.1), { y: 330, titel: 'STAND NACH TAG 15', links: 'HOODIE-GOBLIN', rechts: 'BALLKÖNIGIN', emos: ['🧌', '😬', '🙂', '👑'] }) }; }];
// 28 Heute Abend ist der Ball, und Jonas wartet vor der Aula
SH[28] = [(k, t) => { CLEANR('nacht'); const d = ball([0.2, 0, 0.4], -0.35, { phone: true }, 'grin', t); const U = d.userData; U.hands[1].add(phone); phone.visible = true; phone.position.set(0, -0.08, 0.05); phone.rotation.set(-0.4, Math.PI, 0); phone.scale.setScalar(1.5); phone.userData.glow.intensity = 0.5; d.updateMatrixWorld(true);
    const jk = since(t, Ws(28, 'jonas') - 0.2, 0.3);
    return { c: cam([-0.3, 1.5, 3.0], [-0.25, 1.48, 2.8], [0.2, 1.3, 0.4], [0.2, 1.3, 0.4], k, 46, 4), mode: NIGHT, draw: x => { bigLabel(x, '🕖 18:55', [540, 330], since(t, S(28), 0.2), '#ffd43b'); if (jk > 0) { dim(0.35 * jk)(x); phoneUI(x, jk, { uhr: '18:55', akku: '🔋 100 %', akkuCol: '#3ddc84', y: 900, sc: 0.78, msgs: [{ text: 'stehe vor der aula 😊🌹', k: jk }] }); } bigLabel(x, '🏫 JONAS WARTET VOR DER AULA', [540, 1590], since(t, Ws(28, 'wartet') - 0.05, 0.25), '#ff8ac8', 'rgba(14,16,24,0.85)', 46); } }; }];
// 29–31 Letzte Abstimmung LIMOUSINE / FAHRRAD mit Hervorhebung (29: A hell, 30: B hell, 31: beide)
const VSD = (side, a) => x => { if (a <= 0) return; x.save(); x.fillStyle = `rgba(12,12,18,${0.58 * a})`; x.fillRect(side ? W / 2 : 0, 0, W / 2, H); x.restore(); };
const voteF = (p0, p1, modeOf) => (k, t) => { hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i)); const [mode, t0] = modeOf(t);
  const aL = mode === 0 ? since(t, t0, 0.2) : 0, aR = mode === 1 ? since(t, t0, 0.2) : 0; VS.L.scale.setScalar(mode === 0 ? 1.05 : 1); VS.R.scale.setScalar(mode === 1 ? 1.05 : 1); VS.L.userData.setFace(mode === 1 ? 'neutral' : 'grin'); VS.R.userData.setFace(mode === 0 ? 'neutral' : 'grin'); catK.userData.pose('sit', t);
  return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: L.STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, titel: 'LETZTE ABSTIMMUNG', unter: 'LENA MACHT, WAS IHR WÄHLT →' }); VSD(1, aL)(x); VSD(0, aR)(x); } }; };
SH[29] = [voteF([-300, 2.5, 10.7], [-300, 2.5, 10.4], t => t < Ws(29, 'limousine') - 0.1 ? [2, 0] : [0, Ws(29, 'limousine') - 0.1])];
SH[30] = [voteF([-300, 2.5, 10.4], [-300, 2.5, 10.1], () => [1, S(30) - 0.04])];
SH[31] = [voteF([-300, 2.5, 10.1], [-300, 2.5, 9.8], () => [2, 0])];

K.finish(SH, { KEY: { lena: 'pink', lenas: 'pink', parfum: 'pink', raumspray: 'rot', bad: 'rot', frühlingswiese: 'gruen', kater: 'gelb', versehen: 'rot', schwarm: 'pink', jonas: 'blau', abiball: 'gelb', problem: 'rot', kapuze: 'rot', heute: 'gelb', abend: 'gelb', '14': 'gelb', knapp: 'gelb', verloren: 'rot',
    zimmer: 'lila', chips: 'gelb', katze: 'gelb', nicht: 'rot', verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', '3': 'gruen', parfümerie: 'pink', proben: 'gelb', duftstreifen: 'pink', '12.': 'rot', nichts: 'rot', verkäuferin: 'lila', kaffeebohnen: 'gelb', nase: 'gelb', vanille: 'gelb',
    anstecker: 'pink', weiße: 'gelb', rose: 'pink', brösel: 'gelb', still: 'gruen', generalprobe: 'gelb', kleid: 'pink', heels: 'pink', 'make-up': 'pink', gelnägel: 'pink', dutt: 'pink', spiegel: 'lila', dreht: 'gelb', staunen: 'gelb', bett: 'lila', vorher: 'rot', nachher: 'gruen', ballkönigin: 'gruen',
    ball: 'gelb', wartet: 'pink', aula: 'lila', einladung: 'gelb', limousine: 'gelb', fahrrad: 'gruen', korb: 'gruen', vorfahren: 'gelb', wort: 'gelb' },
  NUM: { vierzehn: '14', zwölften: '12.', eins: '1', zwei: '2', drei: '3' }, CAPY: { 29: 0.325, 30: 0.325, 31: 0.325 } });
