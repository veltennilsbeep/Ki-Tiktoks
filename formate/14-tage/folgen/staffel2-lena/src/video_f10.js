// Staffel 2 „Lena“ – Folge 10: TANZEN (Gewinner Abstimmung 5). Intro (vorher): Walzer mit dem Staubsauger, der Staubsauger führt. Timing f10/plan/timeline.json
// Neu in F10: Wohnzimmer (wohnzimmer.js, WX = −200, Nacht/Morgen), Tanzschule „Taktgefühl“ (laeden.js, LX.tanz = 850) mit Tanzlehrer, lebensgroßer Papp-Jonas, Staubsauger-Walzer.
import { initSerie, L, NEBEN, addBun } from './serie.js';
import { glasses } from './optiker.js';
import { LENA_TAG1, addLena, makeCat, makePhone } from './lena.js';
import { addHaare } from './haare.js';
import { addKleid } from './kleid.js';
import { buildLaden, LX, vacuum, carton, makeupBag, polish } from './laeden.js';
import { addHeels } from './lena_outfit.js';
import { buildWohnzimmer, setWohn, WX } from './wohnzimmer.js';
import { panel, txt, rr, F } from './hud.js';
const K = await initSerie(10, { lena: true });
const { THREE, E, V, ease, clamp, person, prop, onHide, hideAll, place, proj, wpos, cam, room, S, Wt, since, head, shake, HUD, s, W, H, M, box, sphere, cyl, Z, rng } = K;
const R = (st = {}) => { hideAll(); room({ kakerlake: false, ...st }); };
const dim = (a) => x => { x.fillStyle = `rgba(0,0,0,${a})`; x.fillRect(0, 0, W, H); };
const NIGHT = { ...L.NIGHT, exp: 1.18, hemi: [0x8a96d8, 0x3a2a3a, 1.1] };

// ---------- Figuren + Requisiten (Rückblende wie F7) ----------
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
function sitBed(t, face = 'neutral', hood = true, hands = true) { const d = lena(SEAT, Math.PI / 2, { sit: true, seatH: 0.6 }, face, t, hood);
  if (hands) { handsUp(d); d.userData.head.rotation.x = 0.28; d.updateMatrixWorld(true); }
  return d; }
// ---------- 2D: Handy-Chat + Abiball-Karte (wie F7) ----------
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


// ---------- Lenas Brauen (Kopf-Koordinaten wie daniel.js) ----------
const SK = (x, y) => 0.16 * Math.sqrt(Math.max(0.02, 1 - (x / 0.16) ** 2 - ((y - 0.16) / 0.1696) ** 2));   // Schädel-Vorderseite z(x, y)
const BM = new THREE.MeshStandardMaterial({ color: 0x4a2e18, roughness: 0.85 });
function taperTube(pts, r0, rf, seg = 40, rad = 10) { const cur = new THREE.CatmullRomCurve3(pts); const g = new THREE.TubeGeometry(cur, seg, r0, rad, false); const pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) { const sI = Math.floor(i / (rad + 1)) / seg; const c = cur.getPoint(sI); const v = V(pa.getX(i), pa.getY(i), pa.getZ(i)); v.sub(c).multiplyScalar(rf(sI)).add(c); pa.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, BM); m.castShadow = false; return m; }
function browsOf(d, mode) { const U = d.userData, Hd = U.head; U.brows.forEach(b => b.children.forEach(c => { c.visible = false; }));
  Hd.children.forEach(c => { if (c.isMesh && Math.abs(c.position.y - 0.232) < 0.002 && Math.abs(c.position.x) < 0.001 && Math.abs(c.position.z - 0.152) < 0.002) c.visible = false; });
  const g = new THREE.Group(); Hd.add(g); let sd = 7; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  if (mode === 'mono') { // ein buschiger Balken quer über die Stirn, in der Mitte nur leicht abgesenkt
    const pts = []; for (let i = 0; i <= 14; i++) { const x = -0.104 + i * 0.208 / 14; const y = 0.236 - 0.004 * Math.exp(-((x / 0.03) ** 2)) + 0.003 * Math.cos(x * 30); pts.push(V(x, y, SK(x, y) + 0.011)); }
    const bar = taperTube(pts, 0.0105, u => 0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.02)), 60); bar.scale.set(1, 1, 1); g.add(bar);
    for (let i = 0; i < 140; i++) { const x = -0.1 + r() * 0.2; const y = 0.236 + (r() - 0.5) * 0.016; const h = box(0.0016, 0.011 + r() * 0.008, 0.0016, BM, x, y, SK(x, y) + 0.016 + r() * 0.004); h.rotation.set((r() - 0.5) * 0.8, 0, (r() - 0.5) * 1.6 + (x > 0 ? -0.3 : 0.3)); h.castShadow = false; g.add(h); }
  } else { // zwei sauber geschwungene Brauen, innen etwas kräftiger, außen spitz
    for (const sx of [-1, 1]) { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; const x = sx * (0.024 + u * 0.082); const y = 0.229 + 0.014 * Math.sin(Math.min(1, u / 0.72) * Math.PI / 2) - 0.012 * Math.max(0, (u - 0.72) / 0.28) ** 1.5; pts.push(V(x, y, SK(x, y) + 0.01)); }
      const b = taperTube(pts, 0.0088, u => (0.75 + 0.25 * Math.sin(Math.min(1, u * 2.2) * Math.PI / 2)) * (1 - 0.8 * Math.max(0, (u - 0.6) / 0.4) ** 1.3), 40); b.scale.set(1, 0.8, 1); g.add(b); } }
  U.myBrows = g; return g; }
// Ketchup im Mundwinkel + Krümel (aus addLena, Tag-1-Ekel) bei der gepflegten Lena ausblenden
function cleanUp(d) { const U = d.userData; U.crumbs && (U.crumbs.visible = false); U.head.children.forEach(c => { if (!c.isMesh) return; const p = c.position; if ((Math.abs(p.x - 0.042) < 0.001 && Math.abs(p.y - 0.078) < 0.001) || (p.z > 0.15 && p.y > 0.015 && p.y < 0.045 && c.geometry?.parameters?.width < 0.01)) c.visible = false; }); }
const goldGlasses = () => { const g = glasses('rund', 0xd4a84a); g.traverse(o => { if (o.isMesh && o.material && !o.material.transparent) { o.material = o.material.clone(); o.material.metalness = 0.9; o.material.roughness = 0.22; o.material.color.set(0xd8ac50); } }); return g; };
// ---------- Stand ----------
const LENA_NEU = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0.29, stink: 0.35 };   // nach Folge 2
const LENA_GLATT = { ...LENA_NEU, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.75 };   // nach Folge 4
const LENA_WEISS = { ...LENA_GLATT, zaehne: 0, fliegen: 0, stink: 0.15 };                       // nach Folge 5
const LENA_BRILLE = { ...LENA_WEISS, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0.25 };   // nach Folge 6 (goldene Brille als Objekt), neue Haare
const LENA_BRAUEN = { ...LENA_BRILLE, schuhe: 'sneaker' };                                       // nach Folge 7 (+ zwei Brauen)
const LENA_KLEID = { ...LENA_BRAUEN, oberteil: 'tshirt', hose: 'boxer', flecken: 0, stink: 0 };   // nach Folge 8 (+ Ballkleid)
const LENA_HEELS = { ...LENA_BRAUEN, flecken: 0, stink: 0, schuhe: 'barfuss' };          // nach Folge 9 = + rote Heels (addHeels, lena_outfit.js), kann darin laufen
function mkLena(st, gl = true) { const d = addLena(person(st), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); if (gl) d.userData.head.add(goldGlasses()); return d; }
const leS = mkLena({ ...LENA_BRAUEN, flecken: 0, stink: 0 });           // Alltag: Hoodie + Turnschuhe mit Loch
const leHe = addHeels(mkLena(LENA_HEELS)); const LIFT = leHe.userData.heelLift;   // mit roten Heels
// Loch im rechten Turnschuh: großer Zeh schaut raus
{ const f = leS.userData.feet[1]; let skin = null; leS.userData.hands[0].traverse(o => { if (!skin && o.isMesh) skin = o.material; });
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.026, 20), M({ color: 0x1a1414, roughness: 1 })); hole.position.set(0.024, 0.012, 0.172); hole.rotation.x = -0.5; f.add(hole);
  const toe = sphere(0.021, skin, 0.024, 0.012, 0.178, 14); toe.scale.set(1, 0.85, 0.9); f.add(toe); const nail = box(0.018, 0.004, 0.014, M({ color: 0xf0e0d0, roughness: 0.4 }), 0.024, 0.03, 0.186, 0.002); nail.rotation.x = -0.4; f.add(nail); }

// ---------- 2D-Helfer ----------
const stamp = (t, word, t0) => x => HUD.fixStamp(x, s, W, H, word, clamp((t - t0) / 1.0));
const tag10 = (t, t0 = 0) => x => HUD.badge(x, s, 'TAG 10', since(t, t0, 0.2), HUD.COL.gruen);
function flashback9(t) { return x => { HUD.badge(x, s, '⏪ VOR 9 TAGEN · 03:12', 1, HUD.COL.lila); x.fillStyle = 'rgba(60,40,90,0.12)'; x.fillRect(0, 0, W, H); }; }
const CLEANR = (licht = 'tag') => R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: licht === 'tag' ? 1 : 0.2, licht });
const DAY = { ...L.DAYROOM, exp: 1.04 };
const ROOMSTAND = [0.15, 0, 0.35];
function faceCam(d, k, dist0, dist1, side = 0.0, up = 0.0, fov = 40, y = 0.15) { const m = wpos(d.userData.head, [0, y, 0.14]); const n = wpos(d.userData.head, [0, y, 1]).sub(wpos(d.userData.head, [0, y, 0])).normalize(); const sideV = V(n.z, 0, -n.x);
  const p0 = m.clone().addScaledVector(n, dist0).addScaledVector(sideV, side).add(V(0, up, 0)), p1 = m.clone().addScaledVector(n, dist1).addScaledVector(sideV, side * 0.9).add(V(0, up, 0)); return { pos: p0.lerp(p1, ease(k)), target: m.clone(), fov, shadow: 2 }; }
const catAt = (p, ry, pose = 'sit', t = 0, grumpy = false) => { cat.visible = true; cat.scale.setScalar(1); cat.position.set(...p); cat.rotation.set(0, ry, 0); cat.userData.pose(pose, t); for (const k of ['eye1', 'eye-1']) cat.userData[k] && cat.userData[k].scale.set(1, grumpy ? 0.45 : 1, 1); cat.updateMatrixWorld(true); return cat; };
function hipsHands(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(0.1, 0, (i ? -1 : 1) * 0.75); U.elbows[i].rotation.set(-1.5, (i ? 1 : -1) * 0.2, 0); }); d.updateMatrixWorld(true); }
// Balance: Arme seitlich raus, Körper wackelt um die Füße
function armsOut(d, a = 1, t = 0) { const U = d.userData; U.arms.forEach((ar, i) => { const sg = i ? -1 : 1; ar.rotation.set(-0.15, 0, sg * (0.25 + 1.0 * a + 0.25 * a * Math.sin(t * 9 + i * 2))); U.elbows[i].rotation.set(-0.25 * a, 0, 0); }); d.updateMatrixWorld(true); }
function wobble(d, t, amp = 0.06, f = 6.5) { d.rotation.z = amp * Math.sin(t * f) + amp * 0.4 * Math.sin(t * f * 2.3 + 1); d.rotation.x = amp * 0.5 * Math.sin(t * f * 0.7 + 2); d.updateMatrixWorld(true); }
const heels = (p, ry, ps, face, t) => place(leHe, [p[0], LIFT + (p[1] || 0), p[2]], ry, ps, face, t);
function holdUp(d, o, p = [0, -0.07, 0.04], r = [0, 0, 0], arm = [-1.7, 0, 0.45], elb = -1.3, hand = 0) { d.userData.arms[hand].rotation.set(arm[0], arm[1], hand ? -arm[2] : arm[2]); d.userData.elbows[hand].rotation.set(elb, 0, 0); d.userData.hands[hand].add(o); o.position.set(...p); o.rotation.set(...r); o.visible = true; d.updateMatrixWorld(true); return o; }

// ---------- Papp-Jonas, lebensgroß: Umzugskarton als Körper, Foto-Kopf mit Klebeband, Anzug mit Edding ----------
function pappTex() { const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const x = c.getContext('2d'); x.clearRect(0, 0, 512, 1024);
  const card = '#c89a62'; x.fillStyle = card; x.beginPath(); // Umriss: Kopf, Schultern, Arme dran, Beine
  x.moveTo(196, 250); x.lineTo(150, 262); x.lineTo(92, 300); x.lineTo(70, 560); x.lineTo(108, 566); x.lineTo(130, 380); x.lineTo(150, 600); x.lineTo(160, 990); x.lineTo(246, 990); x.lineTo(256, 650);
  x.lineTo(266, 990); x.lineTo(352, 990); x.lineTo(362, 600); x.lineTo(382, 380); x.lineTo(404, 566); x.lineTo(442, 560); x.lineTo(420, 300); x.lineTo(362, 262); x.lineTo(316, 250); x.closePath(); x.fill();
  const r = rng(12); for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(90,60,30,${r() * 0.08})`; x.fillRect(r() * 512, 240 + r() * 760, 3, 1); }
  x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(120,80,40,0.25)'; for (let i = 0; i < 6; i++) x.fillRect(0, 330 + i * 120, 512, 3); x.fillStyle = 'rgba(40,40,60,0.55)'; x.font = 'bold 38px Poppins'; x.textAlign = 'center'; x.save(); x.translate(256, 900); x.rotate(-0.05); x.fillText('↑ OBEN ↑', 0, 0); x.restore(); x.restore();
  // Edding-Anzug
  x.strokeStyle = '#1a1a22'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(206, 262); x.lineTo(246, 420); x.lineTo(256, 640); x.moveTo(306, 262); x.lineTo(266, 420); x.lineTo(256, 640); x.stroke();
  x.fillStyle = '#c83a4a'; x.beginPath(); x.moveTo(256, 280); x.lineTo(240, 300); x.lineTo(256, 420); x.lineTo(272, 300); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#1a1a22'; for (const y of [470, 530]) { x.beginPath(); x.arc(256, y, 8, 0, 7); x.fill(); }
  // Foto-Kopf (Ausdruck, schief aufgeklebt)
  x.save(); x.translate(256, 150); x.rotate(0.06); x.fillStyle = '#ffffff'; x.fillRect(-100, -120, 200, 236); const g = x.createLinearGradient(0, -110, 0, 108); g.addColorStop(0, '#9ac8f0'); g.addColorStop(1, '#e8f0f8'); x.fillStyle = g; x.fillRect(-90, -110, 180, 216);
  x.fillStyle = '#2a6ad0'; x.fillRect(-80, 70, 160, 40); x.fillStyle = '#f0c8a0'; x.fillRect(-18, 40, 36, 40); x.beginPath(); x.ellipse(0, -5, 58, 68, 0, 0, 7); x.fill();
  x.fillStyle = '#3a2a1a'; x.beginPath(); x.ellipse(0, -48, 64, 36, 0, Math.PI, 0); x.fill(); x.beginPath(); x.ellipse(-30, -55, 40, 22, -0.4, 0, 7); x.fill(); x.beginPath(); x.ellipse(28, -60, 42, 20, 0.3, 0, 7); x.fill();
  x.fillStyle = '#222'; x.beginPath(); x.arc(-22, -6, 6, 0, 7); x.arc(22, -6, 6, 0, 7); x.fill(); x.strokeStyle = '#5a3a2a'; x.lineWidth = 4; x.beginPath(); x.moveTo(-32, -22); x.lineTo(-12, -24); x.moveTo(12, -24); x.lineTo(32, -22); x.stroke();
  x.strokeStyle = '#a04a3a'; x.lineWidth = 5; x.beginPath(); x.arc(0, 18, 22, 0.25, Math.PI - 0.25); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(0, 26, 14, 5, 0, 0, Math.PI); x.fill();
  x.fillStyle = 'rgba(240,230,190,0.8)'; for (const [tx, ty, a] of [[-95, -110, -0.7], [95, -110, 0.7], [-95, 110, 0.7], [95, 110, -0.7]]) { x.save(); x.translate(tx, ty); x.rotate(a); x.fillRect(-28, -9, 56, 18); x.restore(); } x.restore();
  x.fillStyle = '#e8743a'; x.font = 'bold 46px Poppins'; x.textAlign = 'center'; x.save(); x.translate(256, 330); x.rotate(-0.04); x.fillStyle = '#1a1a22'; x.fillText('JONAS', 0, 0); x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const PAPP_TEX = pappTex();
function makePapp() { const g = new THREE.Group(); const body = new THREE.Group(); g.add(body); g.userData.body = body;
  const mat = new THREE.MeshStandardMaterial({ map: PAPP_TEX, transparent: false, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.8), mat); pl.position.y = 0.9; pl.castShadow = true; body.add(pl); mat.side = THREE.FrontSide;
  const bm = new THREE.MeshStandardMaterial({ color: 0xb48650, alphaMap: PAPP_TEX, alphaTest: 0.5, roughness: 0.95, side: THREE.BackSide }); { const c2 = document.createElement('canvas'); c2.width = 512; c2.height = 1024; const x2 = c2.getContext('2d'); x2.drawImage(PAPP_TEX.image, 0, 0); x2.globalCompositeOperation = 'source-in'; x2.fillStyle = '#fff'; x2.fillRect(0, 0, 512, 1024); bm.alphaMap = new THREE.CanvasTexture(c2); }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.8), bm); back.position.y = 0.9; back.position.z = -0.004; body.add(back);
  const backM = new THREE.MeshStandardMaterial({ color: 0xb08050, roughness: 0.95, alphaMap: null }); const strut = box(0.05, 0.9, 0.012, backM, 0, 0.45, -0.18); strut.rotation.x = -0.38; body.add(strut);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
const papp = makePapp(); E.scene.add(papp); prop(papp);
const pappAt = (p, ry, tilt = 0, grow = 1) => { E.scene.add(papp); papp.visible = true; papp.position.set(...p); papp.rotation.set(0, ry, 0); papp.userData.body.rotation.x = tilt; papp.scale.set(1, Math.max(0.001, grow), 1); papp.updateMatrixWorld(true); return papp; };
const vac = vacuum(); prop(vac);
const kart = carton(0.7, 0.5, 0.55, true); prop(kart);
// Foto (Ausdruck) für Satz 10
const photoP = (() => { const c = document.createElement('canvas'); c.width = 200; c.height = 236; const x = c.getContext('2d'); x.drawImage(PAPP_TEX.image, 156, 30, 200, 236, 0, 0, 200, 236); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.2), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.6 })); return m; })(); prop(photoP);
const scissorsP = (() => { const g = new THREE.Group(); const red = M({ color: 0xe84a5a, roughness: 0.4 }), st = M({ color: 0xd0d4da, metalness: 0.9, roughness: 0.2 }); for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.006, 8, 16), red); r.position.set(sx * 0.02, -0.03, 0); g.add(r); const b = box(0.008, 0.09, 0.003, st, sx * 0.006, 0.04, 0); b.rotation.z = -sx * 0.12; g.add(b); } return g; })(); prop(scissorsP);

// ---------- Tanzpaar: Haltung + Walzer-Kreis ----------
// Tanzhaltung: arms[0] gestreckt seitlich hoch (Hand des Partners), arms[1] nach vorn zur Schulter/Taille des Partners
function holdPose(d, lead = false) { const U = d.userData; U.arms[0].rotation.set(-0.95, 0, 0.6); U.elbows[0].rotation.set(-1.25, 0, 0.2); U.arms[1].rotation.set(-0.85, 0, -0.3); U.elbows[1].rotation.set(lead ? -1.0 : -0.8, 0, 0); d.updateMatrixWorld(true); }
const WA3 = (t, o = 0) => Math.PI / 2 + 0.2 + o + 0.22 * Math.sin(t * 2.4);   // Paar-Achse schräg zur Kamera: Lena 3/4 von vorn
// Kreis um c mit Radius r, Winkel a: gibt Position für Partner (0/1) und Blickrichtung zum anderen
function waltz(c, r, a, i) { const s2 = i ? -1 : 1; const p = [c[0] + s2 * r * Math.sin(a), c[1], c[2] + s2 * r * Math.cos(a)]; const ry = Math.atan2(-s2 * Math.sin(a), -s2 * Math.cos(a)); return { p, ry }; }
const stepBob = (t, f = 3) => Math.abs(Math.sin(t * Math.PI * f / 2)) * 0.03;   // 1-2-3 Wippen

// ---------- Staubsauger-Walzer (Intro, Zimmer) ----------
function vacWaltz(t, k, fast = 0) { CLEANR(); const c = [0.15, 0, 0.45]; const a = WA3(t, 0.15); const L0 = waltz(c, 0.28, a, 0);
  const d = place(leS, L0.p, L0.ry, { walk: t * 4, amp: 0.18 + 0.25 * fast }, fast > 0.3 ? 'shock' : 'smug', t); const U = d.userData; U.arms[0].rotation.set(-0.75, 0, 0.12); U.elbows[0].rotation.set(-0.45, 0, 0); U.arms[1].rotation.set(-0.9, 0, -0.5); U.elbows[1].rotation.set(-1.1, 0, 0);
  d.rotation.x = 0.16 * fast; d.position.y = stepBob(t); d.updateMatrixWorld(true);
  const hp = wpos(U.hands[0]); const vr = L0.ry + Math.PI / 2; E.scene.add(vac); vac.visible = true; vac.rotation.set(0, vr, 0); const off = V(0, 0.98, 0.05).applyAxisAngle(V(0, 1, 0), vr); vac.position.set(hp.x - off.x, 0, hp.z - off.z); vac.updateMatrixWorld(true); return d; }

// ---------- Tanzschule „Taktgefühl“ (x = 850) + Tanzlehrer ----------
const TANZ = buildLaden(E, 'tanz', LX.tanz); const TX = LX.tanz;
const SAAL = { ...L.SHOP, exp: 0.95, bloom: 0.12 };
const STREET = { ...L.STREET, exp: 0.86 };
const camT = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => cam([TX + p0[0], p0[1], p0[2]], [TX + p1[0], p1[1], p1[2]], [TX + t0[0], t0[1], t0[2]], [TX + t1[0], t1[1], t1[2]], k, fov, shadow);
const AT = (x, y, z) => V(TX + x, y, z);
const leh = person({ ...NEBEN, hautfarbe: 0.25, oberteil: 'tshirt', shirtFarbe: '#5a1a2a', hose: 'jeans', bauch: 0.05, frisur: 'mittelscheitel', schuhe: 'sneaker' });
{ const hm = M({ color: 0x8a8a8a, roughness: 0.6 }); const mo = box(0.07, 0.014, 0.02, hm, 0, 0.055, 0.165, 0.006); leh.userData.head.add(mo); }   // grauer Schnurrbart
function lehAt(p, ry, face, t, ps = {}) { return place(leh, [TX + p[0], 0, p[2]], ry, ps, face, t); }
const SC = [0.0, 0, 0.4];   // Mitte der Tanzfläche (lokal)
function tanzPaar(t, a0, faceL = 'angst', faceT = 'neutral', r = 0.33) { const a = WA3(t, a0); const c = [TX + SC[0], 0, SC[2]]; const A0 = waltz(c, r, a, 0), B0 = waltz(c, r, a, 1);
  const dl = heels([A0.p[0], stepBob(t), A0.p[2]], A0.ry, { walk: t * 4.5, amp: 0.14 }, faceL, t); holdPose(dl);
  const dt = place(leh, [B0.p[0], stepBob(t + 0.3), B0.p[2]], B0.ry, { walk: t * 4.5 + 1, amp: 0.14 }, faceT, t); holdPose(dt, true); return { dl, dt }; }

// ---------- Wohnzimmer (x = −200) ----------
const WZ = buildWohnzimmer(E);
const WNACHT = { ...L.NIGHT, exp: 1.25, hemi: [0x8a86b8, 0x4a3a32, 1.05], key: [0xffd8b0, 0.35, [0.4, 0.9, 0.4]], fill: 0.3, bloom: 0.28, vig: 0.26 };
const WMORGEN = { ...L.DAYROOM, skyTop: 0xf8d8b0, skyHor: 0xffe8d0, key: [0xffe8c8, 1.2, [0.1, 0.6, -0.8]], hemi: [0xfff2e4, 0xc8a888, 1.1], exp: 1.02, bloom: 0.2, vig: 0.16, clouds: false };
const camW = (p0, p1, t0, t1, k, fov = 56, shadow = 4) => cam([WX + p0[0], p0[1], p0[2]], [WX + p1[0], p1[1], p1[2]], [WX + t0[0], t0[1], t0[2]], [WX + t1[0], t1[1], t1[2]], k, fov, shadow);
const WA = (x, y, z) => V(WX + x, y, z);
const WC = [WX - 0.2, 0, 0.1];
function wohnPaar(t, a0, face = 'smug', r = 0.27) { const a = WA3(t, a0); const A0 = waltz(WC, r, a, 0), B0 = waltz(WC, r, a, 1); const d = heels([A0.p[0], stepBob(t), A0.p[2]], A0.ry, { walk: t * 4.5, amp: 0.14 }, face, t); holdPose(d);
  pappAt([B0.p[0], 0.02 + stepBob(t + 0.3), B0.p[2]], B0.ry - 0.75); return d; }
const notes = (t, k) => x => { if (k <= 0) return; x.save(); x.scale(s, s); for (let i = 0; i < 6; i++) { const f = (t * 0.35 + i / 6) % 1; x.globalAlpha = Math.sin(f * Math.PI) * Math.min(1, k * 3); x.fillStyle = ['#ffd43b', '#ff8ac8', '#7ad0ff'][i % 3]; x.font = 'bold 70px "Noto Color Emoji", Poppins'; x.fillText(i % 2 ? '♪' : '♫', 820 + Math.sin(f * 6 + i) * 60, 1150 - f * 520); } x.restore(); };

// ---------- Abstimmung 6: MAKE-UP vs NÄGEL ----------
const bagP = new THREE.Group(); { const b = makeupBag(); b.scale.setScalar(0.7); bagP.add(b); bagP.position.set(0, -0.12, 0.08); }
const polP = new THREE.Group(); { const p = polish(0xe84a7a); p.scale.setScalar(2.0); polP.add(p); polP.position.set(0, -0.1, 0.08); }
const VS = K.voteSet(LENA_KLEID, bagP, polP, ['#d04a8a', '#8a4ad0']); [VS.L, VS.R].forEach(d => { addLena(d, { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); d.userData.head.add(goldGlasses()); addKleid(d, { art: 'ball' }); });
const VOPTS = [{ wort: 'MAKE-UP', zeile: 'Erst Clown, dann Glamour?' }, { wort: 'NÄGEL', zeile: 'Angekaut → Nagelstudio.' }];

// ---------- Shots (25 Sätze) ----------
const SH = [];
const Ws = (i, word, k = 0) => { let c = 0; for (const w of K.SN[i].words) if (w.w.toLowerCase().replace(/[^a-zäöüß-]/g, '') === word) { if (c === k) return w.start; c++; } return K.SN[i].start; };
// 0–3 Intro (vorher): Walzer mit dem Staubsauger, der Staubsauger führt
SH[0] = [(k, t) => { vacWaltz(t, k); catAt([1.05, 0, 1.15], -0.9, 'sit', t, true); return { c: cam([0.1, 1.3, 3.6], [0.1, 1.28, 3.4], [0.15, 0.82, 0.45], [0.15, 0.84, 0.45], k, 56, 5), mode: DAY, draw: tag10(t) }; }];
SH[1] = [(k, t) => { const d = vacWaltz(t, k); return { c: cam([-0.75, 1.3, 2.9], [-0.7, 1.28, 2.75], [0.2, 0.9, 0.45], [0.2, 0.9, 0.45], k, 50, 4), mode: DAY, draw: x => { tag10(t)(x); bigLabel(x, '💃 WALZER', [540, 430], since(t, Wt('walzer') - 0.1, 0.25), '#ff8ac8'); } }; }];
SH[2] = [(k, t) => { const d = vacWaltz(t, k); const vp = wpos(vac, [0, 0.2, -0.25]); return { c: cam([0.8, 1.05, 3.1], [0.75, 1.03, 2.95], [0.1, 0.65, 0.45], [0.1, 0.67, 0.45], k, 52, 4), mode: DAY,
  draw: x => { tag10(t)(x); HUD.arrowLabel(x, s, 'STAUBSAUGER', proj(vp), [760, 1560], since(t, Wt('staubsauger') - 0.1, 0.25)); } }; }];
SH[3] = [(k, t) => { const go = ease(clamp((t - Wt('führt') + 0.25) / 0.6)); CLEANR(); const c0 = V(0.15, 0, 0.45); const vz = c0.z + 1.2 * go - 0.3 * (1 - go);
  E.scene.add(vac); vac.visible = true; vac.position.set(0.15 + 0.15 * go, 0, vz + 0.35); vac.rotation.set(0, 0, 0); vac.updateMatrixWorld(true);
  const d = place(leS, [0.15 + 0.1 * go, 0, vz - 0.2], 0, { walk: t * 9, amp: 0.2 + 0.4 * go }, go > 0.2 ? 'shock' : 'smug', t); const U = d.userData; U.arms.forEach((a2, i) => { a2.rotation.set(-1.25, 0, (i ? -1 : 1) * 0.12); U.elbows[i].rotation.set(-0.15, 0, 0); }); d.rotation.x = 0.3 * go; d.updateMatrixWorld(true);
  const jump = Math.max(0, Math.sin(clamp((t - Wt('führt') - 0.05) / 0.5) * Math.PI)) * 0.4; catAt([0.85, jump, 1.25], -0.9, jump > 0.02 ? 'stand' : 'sit', t, true);
  return { c: cam([0.9, 1.3, 3.75], [0.95, 1.25, 3.7], [0.2, 0.8, 0.6], [0.25, 0.75, 1.0], k, 60, 5), mode: DAY, draw: x => { tag10(t)(x); bigLabel(x, 'ER FÜHRT 😳', [540, 430], since(t, Wt('führt') - 0.05, 0.2), '#ffd43b'); bubble(x, 'MIAU?! 🙀', [800, 700], since(t, Wt('führt') + 0.15, 0.2), 52); } }; }];
// 4–5 Rückblende + Problem (wie F9)
SH[4] = [(k, t) => { R(); const d = sitBed(t, 'smug'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 1.6, h.y + 0.08, h.z + 0.7], [h.x + 1.3, h.y + 0.05, h.z + 0.55], [h.x, h.y - 0.22, h.z], [h.x, h.y - 0.2, h.z], k, 46, 4), mode: NIGHT, draw: flashback9(t) }; },
  (k, t) => { R(); phoneOnBed(); const kk = clamp(k / 0.62); const p0 = V(-0.45, 0, -0.1), p1 = V(PH_BED.x + 0.02, PH_BED.y - 0.005, PH_BED.z + 0.02); cat.visible = true; cat.position.lerpVectors(p0, p1, ease(kk)); cat.position.y += Math.sin(kk * Math.PI) * 0.45; cat.rotation.set(0, -Math.PI / 2, 0); cat.userData.pose(kk < 1 ? 'walk' : 'stand', t);
    if (kk >= 1) { const sq = Math.max(0, 1 - (k - 0.62) / 0.15); cat.scale.set(1 + 0.1 * sq, 1 - 0.15 * sq, 1 + 0.1 * sq); } else cat.scale.setScalar(1);
    return { c: cam([-0.95, 0.95, 1.2], [-1.0, 0.92, 1.1], [-1.0, 0.55, -0.12], [-1.15, 0.6, -0.12], k, 54, 4), mode: NIGHT, draw: x => { flashback9(t)(x); if (k > 0.64) bigLabel(x, '*PLOPP* ✓ GESENDET', [540, 520], clamp((k - 0.64) / 0.12), '#ffd43b'); } }; },
  (k, t) => { R(); const d = sitBed(t, 'shock'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 0.8, h.y, h.z + 0.3], [h.x + 0.7, h.y, h.z + 0.26], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: NIGHT,
    draw: x => { dim(0.45)(x); phoneUI(x, 1, { msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊', k: clamp(k * 2.5) }], t }); flashback9(t)(x); } }; }];
SH[5] = [(k, t) => { R(); const d = lena(ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.7], [h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT,
    draw: x => { HUD.arrowLabel(x, s, 'KAPUZE SEIT KLASSE 7', proj(wpos(d.userData.head, [0.13, 0.36, 0])), [700, 420], since(t, Wt('kapuze'), 0.25) * (t < Wt('ball') - 0.2 ? 1 : 0)); ballPanel(x, 5, clamp((t - Wt('ball') + 0.1) / 1.8), { y: 330 }); } }; }];
// 6 Ihr habt kommentiert: Tanzen.
const KO = t => K.KOMM(t, S(6) + 0.2, 'tanzmaus_04', 'TANZEN!!! jonas soll umfallen vor staunen 😍💃', '3.118', '· Folge 8');
SH[6] = [(k, t) => { CLEANR(); place(leS, ROOMSTAND, -0.15, {}, 'neutral', t); return { c: cam([0.05, 1.55, 3.2], [0.07, 1.55, 3.0], [0.12, 1.6, 0.3], [0.12, 1.6, 0.3], k, 48, 5), mode: DAY, draw: x => { KO(t)(x); tag10(t, S(6))(x); } }; }];
// 7–8 Siegestanz aus dem Lieblingsspiel – nur, wenn keiner guckt (Brösel guckt)
function victory(d, t, amp = 1) { const U = d.userData; const ph = Math.sin(t * 9); U.arms[0].rotation.set(-2.6 + 0.5 * ph * amp, 0, 0.35); U.elbows[0].rotation.set(-0.6 - 0.5 * Math.max(0, ph) * amp, 0, 0); U.arms[1].rotation.set(-2.6 - 0.5 * ph * amp, 0, -0.35); U.elbows[1].rotation.set(-0.6 - 0.5 * Math.max(0, -ph) * amp, 0, 0);
  d.rotation.z = 0.1 * ph * amp; d.position.y += 0.03 * Math.abs(ph) * amp; d.updateMatrixWorld(true); }
const NROOM = () => R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 0, licht: 'nacht' });
const VPOS = [0.55, 0, -0.3];
SH[7] = [(k, t) => { NROOM(); const d = place(leS, VPOS, -0.25, {}, 'grin', t); victory(d, t);
  return { c: cam([0.0, 1.3, 2.0], [0.05, 1.28, 1.85], [0.55, 1.05, -0.4], [0.55, 1.05, -0.4], k, 54, 4), mode: NIGHT, draw: x => { bigLabel(x, '🏆 SIEGESTANZ', [540, 430], since(t, Wt('siegestanz') - 0.15, 0.25), '#ffd43b'); HUD.arrowLabel(x, s, 'GEWONNEN 🎮', proj(V(1.05, 1.05, -1.75)), [300, 1560], since(t, Wt('lieblingsspiel') - 0.2, 0.25)); } }; }];
SH[8] = [(k, t) => { NROOM(); const fr = Wt('keiner') - 0.15; const stop = t > fr; const d = place(leS, VPOS, stop ? 0.9 : -0.25, {}, stop ? 'shock' : 'grin', t); victory(d, stop ? 0.17 : t, stop ? 1 : 1); catAt([-1.35, 0.6, 0.15], 1.3, 'sit', t, true);
    return { c: cam([0.0, 1.3, 2.0], [0.0, 1.3, 1.95], [0.4, 1.05, -0.3], [0.3, 1.05, -0.2], k, 56, 4), mode: NIGHT, draw: x => { if (stop) bubble(x, '…', [700, 420], since(t, fr + 0.05, 0.2), 70); } }; },
  (k, t) => { NROOM(); place(leS, VPOS, 0.9, {}, 'shock', t); const c = catAt([-1.35, 0.6, 0.15], 1.3, 'sit', t, true); const h = wpos(c.userData.head);
    return { c: { pos: h.clone().add(V(0.95 - 0.08 * ease(k), 0.08, 0.25)), target: h.clone().add(V(0, -0.06, 0)), fov: 40, shadow: 2 }, mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'BRÖSEL GUCKT 👀', proj(h), [540, 470], 1) }; }];
// 9–11 Verbesserung 1: Tanzpartner – Papp-Jonas aus Foto + Umzugskarton, ein bisschen steif
const CRAFT = [-0.15, 0, 0.55];
SH[9] = [(k, t) => { CLEANR(); const d = place(leS, CRAFT, 0.35, {}, 'smug', t); hipsHands(d); E.scene.add(kart); kart.visible = true; kart.position.set(0.45, 0, 0.75); kart.rotation.set(0, -0.3, 0); kart.updateMatrixWorld(true);
  return { c: cam([0.25, 1.4, 3.3], [0.22, 1.38, 3.1], [0.15, 0.85, 0.6], [0.15, 0.85, 0.6], k, 50, 5), mode: DAY, draw: x => bigLabel(x, '🕺 TANZPARTNER', [540, 430], since(t, Wt('tanzpartner') - 0.15, 0.25), '#ff8ac8') }; }];
SH[10] = [(k, t) => { CLEANR(); const d = place(leS, CRAFT, 0.35, {}, 'grin', t); holdUp(d, photoP, [0, -0.06, 0.06], [0.2, 0, 0], [-1.5, 0, 0.25], -0.9); holdUp(d, scissorsP, [0, -0.05, 0.05], [0.3, 0, 0.4], [-1.2, 0, 0.3], -1.0, 1);
    E.scene.add(kart); kart.visible = true; kart.position.set(0.45, 0, 0.75); kart.rotation.set(0, -0.3, 0); kart.updateMatrixWorld(true);
    return { c: cam([0.55, 1.4, 2.9], [0.5, 1.38, 2.75], [0.05, 1.0, 0.6], [0.1, 0.95, 0.65], k, 48, 4), mode: DAY,
      draw: x => { HUD.arrowLabel(x, s, 'FOTO 📸', proj(wpos(photoP)), [300, 470], since(t, Wt('foto') - 0.15, 0.25)); HUD.arrowLabel(x, s, 'UMZUGSKARTON 📦', proj(V(0.45, 0.45, 0.75)), [760, 1560], since(t, Wt('umzugskarton') - 0.15, 0.25)); } }; },
  (k, t) => { CLEANR(); const g = ease(clamp(k * 1.6)); pappAt([0.65, 0, 0.5], -0.35, 0, g); const d = place(leS, [-0.1, 0, 0.6], 0.6, {}, 'grin', t); hipsHands(d); if (g >= 1) K.glitter(d, t, -0.3);
    return { c: cam([0.15, 1.3, 3.4], [0.2, 1.28, 3.25], [0.3, 0.95, 0.5], [0.3, 0.95, 0.5], k, 50, 5), mode: DAY, draw: x => bigLabel(x, 'PAPP-JONAS ✨', [540, 1560], since(t, Wt('papp-jonas') + 0.3, 0.25), '#7ad0ff') }; }];
SH[11] = [(k, t) => { CLEANR(); const tf = Ws(11, 'steif') - 0.25; const f = clamp((t - tf) / 0.55); const pp = pappAt([0.6, 0, 0.45], -0.45, 0); pp.userData.body.rotation.set(0, 0, -1.5 * f * f); pp.updateMatrixWorld(true);
  const d = place(leS, [0.05, 0, 0.6], 0.75, {}, f > 0.7 ? 'shock' : 'smug', t); holdPose(d);
  return { c: cam([0.15, 1.35, 3.4], [0.25, 1.3, 3.3], [0.45, 0.85, 0.5], [0.6, 0.65, 0.5], k, 60, 5), mode: DAY, draw: x => { bigLabel(x, f > 0.9 ? '*KLATSCH* 📦' : 'STEIF 📦', [540, 430], since(t, tf + 0.1, 0.2), '#ffd43b'); stamp(t, 'TANZPARTNER', S(12) - 1.0)(x); } }; }];
// 12–15 Verbesserung 2: Tanzschule – Tanzlehrer zählt, Lena „autsch“, sieben Mal auf den Fuß
SH[12] = [(k, t) => { hideAll(); heels([TX - 0.9 + 0.8 * k, 0.12, 3.5], Math.PI / 2 - 0.25, { walk: t * 6, amp: 0.35 }, 'smug', t); return { c: camT([2.6, 1.5, 7.6], [2.4, 1.55, 7.3], [0.3, 2.2, 2.4], [0.3, 2.25, 2.4], k, 58, 7), mode: STREET,
  draw: x => { bigLabel(x, '💃 TANZSCHULE', [540, 1560], since(t, Wt('tanzschule') - 0.15, 0.25), '#ffd43b'); } }; }];
SH[13] = [(k, t) => { hideAll(); const { dl, dt } = tanzPaar(t, 0, 'angst', 'smug');
  const n = ['eins', 'zwei', 'drei'].filter(w => t > Ws(13, w) - 0.05).length; const hT = head(dt, 0.25);
  return { c: camT([-0.1, 1.55, 2.32], [-0.08, 1.53, 2.25], [0.0, 1.1, 0.35], [0.0, 1.1, 0.35], k, 62, 5), mode: SAAL,
    draw: x => { if (n) bubble(x, ['', 'EINS …', 'EINS, ZWEI …', 'EINS, ZWEI, DREI! 🎵'][n], [540, 330], since(t, Ws(13, ['eins', 'zwei', 'drei'][n - 1]) - 0.05, 0.15), 56); HUD.arrowLabel(x, s, 'TANZLEHRER', proj(hT), [800, 560], since(t, Ws(13, 'tanzlehrer') - 0.1, 0.25) * (n < 1 ? 1 : 0)); } }; }];
SH[14] = [(k, t) => { hideAll(); const ta = Ws(14, 'autsch') - 0.1; const ouch = t > ta; const { dl, dt } = tanzPaar(t, 0, ouch ? 'shock' : 'angst', ouch ? 'angst' : 'neutral');
    if (ouch) { dt.userData.head.rotation.z = 0.15; dt.updateMatrixWorld(true); }
    const n = ['eins', 'zwei'].filter(w => t > Ws(14, w) - 0.05).length; const hl = head(dl, 0.12); const f = V(Math.sin(dl.rotation.y), 0, Math.cos(dl.rotation.y)); const nv = V(f.z, 0, -f.x); if (nv.z < 0) nv.negate();
    return { c: { pos: hl.clone().addScaledVector(f, (0.75 - 0.05 * ease(k))).addScaledVector(nv, 1.05).add(V(0, 0.1, 0)), target: hl.clone().add(V(0, -0.12, 0)), fov: 40, shadow: 4 }, mode: SAAL,
      draw: x => { if (n && !ouch) bubble(x, n === 1 ? 'EINS …' : 'EINS, ZWEI …', [540, 330], 1, 56); if (ouch) bubble(x, 'AUTSCH! 😖', [540, 330], since(t, ta, 0.15), 64); } }; }];
SH[15] = [(k, t) => { hideAll(); const a = WA3(0); const c = [TX + SC[0], 0, SC[2]]; const A0 = waltz(c, 0.2, a, 0), B0 = waltz(c, 0.2, a, 1); const kk = clamp((t - S(15)) / Math.max(0.6, S(16) - S(15) - 0.6)); const n = Math.min(7, 1 + Math.floor(kk * 7)); const ph = (kk * 7) % 1;
  const dl = heels([A0.p[0], 0, A0.p[2]], A0.ry, {}, 'angst', t); holdPose(dl); const U = dl.userData; U.legs[1].rotation.x = -0.35 * Math.max(0, Math.sin(ph * Math.PI)); U.knees[1].rotation.x = 0.5 * Math.max(0, Math.sin(ph * Math.PI)); dl.updateMatrixWorld(true);
  const dt = place(leh, [B0.p[0], 0, B0.p[2]], B0.ry, {}, 'angst', t); holdPose(dt, true); const f = wpos(dt.userData.feet[0], [0, 0, 0.08]); const fl = wpos(dl.userData.feet[1]);
  const fm = f.clone().lerp(fl, 0.5); return { c: { pos: fm.clone().add(V(0.05, 0.6, 0.8)), target: fm.clone().add(V(0, 0.05, 0)), fov: 42, shadow: 2 }, mode: SAAL, draw: x => { K.counter(x, '👠 AUF DEN FUSS', `${n} ×`, since(t, S(15), 0.2), 430); if (ph < 0.25) bigLabel(x, 'AUA!', [760, 1100], 1 - ph * 4, '#ff4d4d', 'rgba(14,16,24,0.7)', 44); stamp(t, 'TANZSCHULE', S(16) - 1.0)(x); } }; }];
// 16–19 Verbesserung 3: üben, bis es sitzt – eine Nacht im Wohnzimmer, am Morgen die Drehung, Brösel dreht sich mit
SH[16] = [(k, t) => { hideAll(); setWohn(WZ, 'nacht'); const d = wohnPaar(t, 0, 'angst'); return { c: camW([-0.3, 1.5, 1.88], [-0.28, 1.48, 1.8], [-0.2, 0.95, 0.05], [-0.2, 0.95, 0.05], k, 64, 4), mode: WNACHT, draw: x => { bigLabel(x, '🔁 ÜBEN', [540, 430], since(t, Wt('üben') - 0.15, 0.25), '#ffd43b'); notes(t, 1)(x); } }; }];
SH[17] = [(k, t) => { hideAll(); setWohn(WZ, 'nacht'); const kk = clamp((t - S(17)) / (S(18) - S(17))); const d = wohnPaar(t * 1.6, 0.2, kk > 0.6 ? 'smug' : 'angst'); const hh = 22 + Math.floor(8 * ease(kk)); const mm = Math.floor((8 * ease(kk) % 1) * 60);
  return { c: camW([0.6, 1.95, 1.85], [0.55, 1.92, 1.8], [-0.25, 0.8, 0.0], [-0.25, 0.8, 0.0], k, 64, 4), mode: WNACHT,
    draw: x => { K.counter(x, '🌙 DIE GANZE NACHT', `${String(hh % 24).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, since(t, S(17), 0.2), 430); notes(t, 1)(x); HUD.arrowLabel(x, s, 'MUSIK 🎶', proj(WA(2.05, 0.75, 1.4)), [760, 1560], since(t, Wt('musik') - 0.15, 0.25)); } }; }];
SH[18] = [(k, t) => { hideAll(); setWohn(WZ, 'morgen'); const tt = clamp((t - Wt('dreht') + 0.1) / 1.0); const d = heels([WC[0], 0, WC[2]], 0.2 + 2 * Math.PI * ease(tt), {}, 'grin', t); const U = d.userData; U.arms[0].rotation.set(-2.7, 0, 0.3); U.elbows[0].rotation.set(-0.4, 0, 0); U.arms[1].rotation.set(-0.3, 0, -0.9); d.updateMatrixWorld(true); if (tt > 0.3) K.glitter(d, t, 0.1);
  pappAt([WX - 1.3, 0.02, -0.8], 0.6); return { c: camW([0.3, 1.35, 1.92], [0.28, 1.33, 1.88], [-0.2, 0.95, 0.1], [-0.2, 0.95, 0.1], k, 72, 4), mode: WMORGEN, draw: x => { K.counter(x, '☀️ AM MORGEN', '06:12', since(t, S(18), 0.2), 430); bigLabel(x, 'OHNE UMFALLEN ✓', [540, 1580], since(t, Wt('umzufallen') - 0.1, 0.2), '#3ddc84'); } }; }];
SH[19] = [(k, t) => { hideAll(); setWohn(WZ, 'morgen'); heels([WC[0] - 0.2, 0, WC[2] - 1.1], 0.5, {}, 'grin', t); const sp = ease(clamp((t - S(19) - 0.2) / 0.4)); const c = catAt([WX + 0.35, 0, 0.55], (t - S(19)) * 11 * sp, 'walk', t); const h = wpos(c.userData.head);
  return { c: { pos: WA(0.35, 0.95, 1.9), target: WA(0.3, 0.4, 0.5), fov: 60, shadow: 3 }, mode: WMORGEN, draw: x => { HUD.arrowLabel(x, s, 'BEGEISTERT 🌀', proj(V(WX + 0.35, 0.35, 0.55)), [760, 470], since(t, Wt('begeisterung') - 0.15, 0.25)); stamp(t, 'ÜBEN', S(20) - 1.0)(x); } }; }];
// 20 Vorher/Nachher-Wisch + Regler 77 → 83
let vnA = null, vnB = null; const VNC = { pos: V(0.2, 1.35, 3.35), target: V(0.15, 0.88, 0.45), fov: 52, shadow: 5 }; const VNT = { pos: AT(-0.1, 1.3, 2.32), target: AT(0.0, 1.05, 0.3), fov: 68, shadow: 5 };
function vnShots() { if (vnA) return; vacWaltz(0.6, 0); vnA = K.shot(VNC, DAY); hideAll(); tanzPaar(0.6, 0.9, 'grin', 'grin'); hideAll(); const c = [TX + SC[0], 0, SC[2]]; const A0 = waltz(c, 0.22, WA3(0), 0), B0 = waltz(c, 0.22, WA3(0), 1); const d = heels([TX + 0.2, 0, 0.35], -0.35, {}, 'grin', 0); elegant(d, 0); pappAt([TX - 0.45, 0.02, 0.3], 0.45); vnB = K.shot(VNT, SAAL); hideAll(); }
SH[20] = [(k, t) => { vnShots(); hideAll(); const wk = clamp((t - Wt('nachher') + 0.15) / 0.35);
    return { c: VNT, mode: SAAL, draw: x => { x.drawImage(vnA, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(vnB, 0, 0); x.restore(); x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } HUD.badge(x, s, wk < 0.5 ? 'VORHER' : 'NACHHER', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); } }; },
  (k, t) => { hideAll(); const d = heels([TX + 0.2, 0, 0.35], -0.35 + 0.25 * Math.sin(t * 2.2), {}, 'grin', t); elegant(d, t); pappAt([TX - 0.45, 0.02, 0.3], 0.45); K.glitter(d, t, 0.14);
    return { c: camT([-0.1, 1.3, 2.32], [-0.08, 1.3, 2.25], [0.0, 1.22, 0.3], [0.0, 1.22, 0.3], k, 68, 5), mode: SAAL, draw: x => HUD.chadMeter(x, s, 77, 83, clamp(k * 1.1), { y: 330, titel: 'STAND NACH TAG 10', links: 'HOODIE-GOBLIN', rechts: 'BALLKÖNIGIN', emos: ['🧌', '😬', '🙂', '👑'] }) }; }];
// 21 Überleitung: im Spiegel – blass, Wimpern unsichtbar
const MIR = [1.55, 0, 0.62];
function elegant(d, t) { const U = d.userData; U.arms[0].rotation.set(-2.6 + 0.1 * Math.sin(t * 2), 0, 0.35); U.elbows[0].rotation.set(-0.5, 0, 0); U.arms[1].rotation.set(-0.35, 0, -0.85); U.elbows[1].rotation.set(-0.3, 0, 0); d.updateMatrixWorld(true); }
const mirrorFrame = x => { x.save(); x.strokeStyle = '#d8b060'; x.lineWidth = 34 * s; x.strokeRect(17 * s, 17 * s, W - 34 * s, H - 34 * s); x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 4 * s; x.strokeRect(40 * s, 40 * s, W - 80 * s, H - 80 * s); const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(200,220,255,0.08)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); };
SH[21] = [(k, t) => { hideAll(); setWohn(WZ, 'morgen'); const tt = clamp((t - S(21)) / 0.7); const d = heels([WX + MIR[0], 0, MIR[2]], Math.PI / 2 + 0.12 + 2 * Math.PI * (1 - ease(tt)) * 0.5, {}, tt < 1 ? 'grin' : 'angst', t);
    return { c: camW([0.75, 1.5, 1.9], [0.8, 1.48, 1.85], [2.0, 1.15, 0.45], [2.0, 1.17, 0.45], k, 56, 4), mode: WMORGEN, draw: x => HUD.arrowLabel(x, s, 'SPIEGEL 🪞', proj(WA(2.32, 1.6, 0.4)), [760, 470], since(t, Wt('spiegel') - 0.15, 0.25)) }; },
  (k, t) => { hideAll(); setWohn(WZ, 'morgen'); const d = heels([WX + MIR[0], 0, MIR[2]], -Math.PI / 2 + 0.35, {}, 'angst', t);
    return { c: faceCam(d, k, 0.95, 0.85, 0.1, 0.0, 40, 0.12), mode: WMORGEN, draw: x => { mirrorFrame(x); HUD.arrowLabel(x, s, 'BLASS 👻', proj(wpos(d.userData.head, [0.07, 0.07, 0.15])), [300, 470], since(t, Wt('blass') - 0.15, 0.25)); HUD.arrowLabel(x, s, 'WIMPERN? 🔍', proj(wpos(d.userData.head, [-0.045, 0.14, 0.16])), [760, 1560], since(t, Wt('wimpern') - 0.15, 0.25)); } }; }];
// 22–24 Abstimmung MAKE-UP / NÄGEL mit Hervorhebung (wie F9)
const VSD = (side, a) => x => { if (a <= 0) return; x.save(); x.fillStyle = `rgba(12,12,18,${0.58 * a})`; x.fillRect(side ? W / 2 : 0, 0, W / 2, H); x.restore(); };
const voteF = (p0, p1, mode) => (k, t) => { hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i));
  const aL = mode === 0 ? since(t, S(22) - 0.04, 0.2) : 0, aR = mode === 1 ? since(t, S(23) - 0.04, 0.2) : 0; VS.L.scale.setScalar(mode === 0 ? 1.05 : 1); VS.R.scale.setScalar(mode === 1 ? 1.05 : 1); VS.L.userData.setFace(mode === 0 ? 'grin' : 'neutral'); VS.R.userData.setFace(mode === 1 ? 'grin' : 'sad');
  return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: L.STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, unter: 'LENA MACHT, WAS IHR WÄHLT →' }); VSD(1, aL)(x); VSD(0, aR)(x); } }; };
SH[22] = [voteF([-300, 1.0, 8.4], [-300, 1.0, 8.0], 0)]; SH[23] = [voteF([-300, 1.0, 8.0], [-300, 1.0, 7.7], 1)]; SH[24] = [voteF([-300, 1.0, 7.7], [-300, 1.0, 7.4], 2)];

K.finish(SH, { KEY: { lena: 'pink', walzer: 'pink', staubsauger: 'rot', führt: 'gelb', brösel: 'gelb', kater: 'gelb', versehen: 'rot', schwarm: 'pink', jonas: 'blau', abiball: 'gelb', problem: 'rot', kapuze: 'rot', '9': 'gelb', '5': 'gelb', tanzen: 'pink',
    siegestanz: 'gelb', lieblingsspiel: 'blau', keiner: 'rot', verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', '3': 'gruen', tanzpartner: 'pink', 'papp-jonas': 'pink', foto: 'blau', umzugskarton: 'gelb', steif: 'rot', tanzschule: 'pink', tanzlehrer: 'blau', autsch: 'rot', '7': 'rot', fuß: 'rot',
    üben: 'gelb', nacht: 'lila', wohnzimmer: 'blau', musik: 'pink', morgen: 'gelb', umzufallen: 'gruen', schwanz: 'gelb', vorher: 'rot', nachher: 'gruen', tanzfläche: 'gruen', spiegel: 'blau', blass: 'rot', wimpern: 'rot', unsichtbar: 'rot', 'make-up': 'pink', nägel: 'lila', wort: 'gelb' },
  NUM: { neun: '9', fünf: '5', sieben: '7' }, CAPY: { 22: 0.62, 23: 0.62, 24: 0.62 } });
