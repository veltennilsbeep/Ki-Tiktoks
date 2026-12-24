// Staffel 2 „Lena“ – Folge 9: HIGH HEELS (Verlierer Abstimmung 4). Intro (vorher): läuft zum ersten Mal in Heels, zwei Meter in drei Minuten. Timing f9/plan/timeline.json
// Neu ab F9: Pumps (lena_outfit.js addHeels v3 / pumpShoe), Schuhladen „Absatzliebe“ (laeden.js, LX.schuhe = 650), Flur der Wohnung (flur.js, FX = −100), Kreppband-Laufsteg im Zimmer.
import { initSerie, L, NEBEN, addBun } from './serie.js';
import { glasses } from './optiker.js';
import { LENA_TAG1, addLena, makeCat, makePhone } from './lena.js';
import { addHaare } from './haare.js';
import { addKleid } from './kleid.js';
import { buildLaden, LX, heelShoe } from './laeden.js';
import { addHeels } from './lena_outfit.js';
import { buildFlur, FX } from './flur.js';
import { panel, txt, rr, F } from './hud.js';
import { browsOf } from './lena_look.js';   // Nils 23.12.: höhere Brauen (README) – gilt ab F9
const K = await initSerie(9, { lena: true });
const { THREE, E, V, ease, clamp, person, prop, onHide, hideAll, place, proj, wpos, cam, room, S, Wt, since, head, shake, HUD, s, W, H, M, box, sphere, cyl, Z } = K;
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
function browsOfAlt(d, mode) { const U = d.userData, Hd = U.head; U.brows.forEach(b => b.children.forEach(c => { c.visible = false; }));
  Hd.children.forEach(c => { if (c.isMesh && Math.abs(c.position.y - 0.232) < 0.002 && Math.abs(c.position.x) < 0.001 && Math.abs(c.position.z - 0.152) < 0.002) c.visible = false; });
  const g = new THREE.Group(); Hd.add(g); let sd = 7; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  if (mode === 'mono') { // ein buschiger Balken quer über die Stirn, in der Mitte nur leicht abgesenkt
    const pts = []; for (let i = 0; i <= 14; i++) { const x = -0.104 + i * 0.208 / 14; const y = 0.236 - 0.004 * Math.exp(-((x / 0.03) ** 2)) + 0.003 * Math.cos(x * 30); pts.push(V(x, y, SK(x, y) + 0.011)); }
    const bar = taperTube(pts, 0.0105, u => 0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.02)), 60); bar.scale.set(1, 1, 1); g.add(bar);
    for (let i = 0; i < 140; i++) { const x = -0.1 + r() * 0.2; const y = 0.236 + (r() - 0.5) * 0.016; const h = box(0.0016, 0.011 + r() * 0.008, 0.0016, BM, x, y, SK(x, y) + 0.016 + r() * 0.004); h.rotation.set((r() - 0.5) * 0.8, 0, (r() - 0.5) * 1.6 + (x > 0 ? -0.3 : 0.3)); h.castShadow = false; g.add(h); }
  } else { // zwei sauber geschwungene Brauen, innen etwas kräftiger, außen spitz
    for (const sx of [-1, 1]) { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; const x = sx * (0.024 + u * 0.082); const y = 0.236 + 0.014 * Math.sin(Math.min(1, u / 0.72) * Math.PI / 2) - 0.012 * Math.max(0, (u - 0.72) / 0.28) ** 1.5; pts.push(V(x, y, SK(x, y) + 0.012)); }
      const b = taperTube(pts, 0.0088, u => (0.75 + 0.25 * Math.sin(Math.min(1, u * 2.2) * Math.PI / 2)) * (1 - 0.8 * Math.max(0, (u - 0.6) / 0.4) ** 1.3), 40); g.add(b); } }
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
export const LENA_HEELS = { ...LENA_BRAUEN, flecken: 0, stink: 0, schuhe: 'barfuss' };          // nach Folge 9 = + rote Heels (addHeels, lena_outfit.js), kann darin laufen
function mkLena(st, gl = true) { const d = addLena(person(st), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); if (gl) d.userData.head.add(goldGlasses()); return d; }
const leS = mkLena({ ...LENA_BRAUEN, flecken: 0, stink: 0 });           // Alltag: Hoodie + Turnschuhe mit Loch
const leHe = addHeels(mkLena(LENA_HEELS)); const LIFT = leHe.userData.heelLift;   // mit roten Heels
// Loch im rechten Turnschuh: großer Zeh schaut raus
{ const f = leS.userData.feet[1]; let skin = null; leS.userData.hands[0].traverse(o => { if (!skin && o.isMesh) skin = o.material; });
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.026, 20), M({ color: 0x1a1414, roughness: 1 })); hole.position.set(0.024, 0.012, 0.172); hole.rotation.x = -0.5; f.add(hole);
  const toe = sphere(0.021, skin, 0.024, 0.012, 0.178, 14); toe.scale.set(1, 0.85, 0.9); f.add(toe); const nail = box(0.018, 0.004, 0.014, M({ color: 0xf0e0d0, roughness: 0.4 }), 0.024, 0.03, 0.186, 0.002); nail.rotation.x = -0.4; f.add(nail); }

// ---------- 2D-Helfer ----------
const stamp = (t, word, t0) => x => HUD.fixStamp(x, s, W, H, word, clamp((t - t0) / 1.0));
const tag9 = (t, t0 = 0) => x => HUD.badge(x, s, 'TAG 9', since(t, t0, 0.2), HUD.COL.gruen);
function flashback8(t) { return x => { HUD.badge(x, s, '⏪ VOR 8 TAGEN · 03:12', 1, HUD.COL.lila); x.fillStyle = 'rgba(60,40,90,0.12)'; x.fillRect(0, 0, W, H); }; }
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

// ---------- Schuhladen „Absatzliebe“ (x = 650) ----------
const SHOPA = buildLaden(E, 'schuhe', LX.schuhe); const ZX = LX.schuhe;
const LADEN = { ...L.SHOP, exp: 0.92 };
const STREET = { ...L.STREET, exp: 0.86 };
const camP = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => cam([ZX + p0[0], p0[1], p0[2]], [ZX + p1[0], p1[1], p1[2]], [ZX + t0[0], t0[1], t0[2]], [ZX + t1[0], t1[1], t1[2]], k, fov, shadow);
const AT = (x, y, z) => V(ZX + x, y, z);
// Verkäuferin: schwarzer Dutt, weinrotes Shirt, Brille auf dem Kopf
const ver = person({ ...NEBEN, hautfarbe: 0.35, oberteil: 'tshirt', shirtFarbe: '#7a1e34', brille: 'keine', bauch: 0.05, frisur: 'ohne' }); addHaare(ver, { stil: 'offen', farbe: 0x2a1a14 });
{ const lip = ver.userData.lipU?.material; if (lip) lip.color.set(0xa83a52); }
function verAt(p, ry, face, t, ps = {}) { return place(ver, [ZX + p[0], 0, p[2]], ry, ps, face, t); }
const heelInHand = prop(heelShoe(0xc81e2a));
// ---------- Flur ----------
const FLUR = buildFlur(E);
const FLURL = { ...L.BATH, key: [0xfff0dc, 0.7, [0.2, 0.9, 0.3]], hemi: [0xfff4e8, 0xb89a80, 0.95], fill: 0.3, exp: 1.05, bloom: 0.1, vig: 0.2 };
const FA = (x, y, z) => V(FX + x, y, z);
const camF = (p0, p1, t0, t1, k, fov = 50, shadow = 4) => cam([FX + p0[0], p0[1], p0[2]], [FX + p1[0], p1[1], p1[2]], [FX + t0[0], t0[1], t0[2]], [FX + t1[0], t1[1], t1[2]], k, fov, shadow);
// ---------- Laufsteg aus Kreppband im Zimmer (x 0,15, z −1,1 … 1,5) ----------
const TZ0 = -1.1, TZ1 = 1.5, TXX = 0.15;
const tapeM = M({ color: 0xe8d8a8, roughness: 0.85 });
const tapeLine = prop((() => { const g = new THREE.Group(); const L2 = TZ1 - TZ0; const m = box(0.05, 0.003, L2, tapeM, 0, 0, L2 / 2); g.add(m); for (let i = 0; i < 9; i++) { const b = box(0.05, 0.0032, 0.004, M({ color: 0xd8c898, roughness: 0.9 }), 0, 0, 0.1 + i * L2 / 9.2); g.add(b); }
  const st = box(0.22, 0.003, 0.05, tapeM, 0, 0, 0.0); g.add(st); const en = box(0.22, 0.003, 0.05, tapeM, 0, 0, L2); g.add(en); return g; })());
function showTape(k = 1) { E.scene.add(tapeLine); tapeLine.visible = true; tapeLine.position.set(TXX, 0.003, TZ0); tapeLine.scale.set(1, 1, Math.max(0.001, k)); tapeLine.updateMatrixWorld(true); }
const tapeRoll = prop((() => { const g = new THREE.Group(); const r = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.02, 10, 24), tapeM); g.add(r); g.add(cyl(0.03, 0.03, 0.04, M({ color: 0xb08a5a, roughness: 0.8 }), 0, 0, 0, 16)); g.children[1].rotation.x = Math.PI / 2; return g; })());
// ---------- Papp-Jonas im Zimmer (Überleitung) ----------
const pappRoom = new THREE.Group(); { const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.16 * 3.2, 0.32 * 3.2), new THREE.MeshStandardMaterial({ map: jonasTex(), transparent: true, alphaTest: 0.1, side: THREE.DoubleSide, roughness: 0.9 })); pl.position.y = 0.32 * 1.6; pappRoom.add(pl); pappRoom.add(box(0.05, 0.4, 0.3, M({ color: 0xb08050 }), 0, 0.2, -0.12)); }
prop(pappRoom);
onHide.push(() => { const CH = (Z.A || Z).chair; if (CH) CH.rotation.y = 0.5; });

// ---------- Abstimmung 5: TANZEN vs SCHLAF ----------
function jonasTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'); x.clearRect(0, 0, 256, 512);
  x.fillStyle = '#c8a070'; x.beginPath(); x.roundRect(20, 20, 216, 472, 20); x.fill(); x.fillStyle = '#f0c8a0'; x.beginPath(); x.arc(128, 110, 58, 0, 7); x.fill(); x.fillStyle = '#3a2a1a'; x.beginPath(); x.arc(128, 92, 60, Math.PI * 1.05, Math.PI * 1.95); x.fill();
  x.fillStyle = '#222'; x.beginPath(); x.arc(108, 112, 6, 0, 7); x.arc(148, 112, 6, 0, 7); x.fill(); x.strokeStyle = '#222'; x.lineWidth = 5; x.beginPath(); x.arc(128, 128, 20, 0.2, Math.PI - 0.2); x.stroke();
  x.fillStyle = '#2a6ad0'; x.fillRect(64, 172, 128, 170); x.fillStyle = '#fff'; x.font = 'bold 54px Poppins'; x.textAlign = 'center'; x.fillText('23', 128, 270); x.fillStyle = '#2a2a3a'; x.fillRect(74, 342, 46, 130); x.fillRect(136, 342, 46, 130);
  x.fillStyle = '#e8743a'; x.beginPath(); x.arc(205, 300, 30, 0, 7); x.fill(); x.font = 'bold 30px Poppins'; x.fillStyle = '#1a1a24'; x.fillText('JONAS', 128, 500); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const pappJ = new THREE.Group(); { const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.32), new THREE.MeshStandardMaterial({ map: jonasTex(), transparent: true, alphaTest: 0.1, side: THREE.DoubleSide, roughness: 0.9 })); pl.position.set(0, 0.06, 0.02); pappJ.add(pl); pappJ.add(box(0.012, 0.16, 0.006, M({ color: 0xb08050 }), 0, -0.12, 0.012)); pappJ.position.set(0, -0.02, 0.08); pappJ.scale.setScalar(1.7); }
const pillowP = new THREE.Group(); { const pm = M({ color: 0xf4f0ff, roughness: 0.95 }); const p = box(0.2, 0.13, 0.07, pm, 0, 0, 0, 0.03); pillowP.add(p); const mask = box(0.12, 0.035, 0.012, M({ color: 0x2a2a5a, roughness: 0.6 }), 0, 0.02, 0.04, 0.006); pillowP.add(mask); pillowP.add(box(0.11, 0.006, 0.004, M({ color: 0xd8b050 }), 0, 0.03, 0.047)); pillowP.position.set(0, -0.08, 0.08); pillowP.rotation.y = 0.4; }
const VS = K.voteSet(LENA_KLEID, null, pillowP, ['#7a4ad0', '#2a3a8a']); [VS.L, VS.R].forEach(d => { addLena(d, { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); d.userData.head.add(goldGlasses()); addKleid(d, { art: 'ball' }); });
pappJ.scale.setScalar(2.8); pappJ.position.set(-0.86, 0.5, 0.2); pappJ.rotation.y = 0.35; VS.g.add(pappJ);
const VOPTS = [{ wort: 'TANZEN', zeile: 'Walzer üben mit Papp-Jonas.' }, { wort: 'SCHLAF', zeile: 'Gaming-Entzug gegen Augenringe.' }];
// ---------- Shots (32 Sätze) ----------
const SH = [];
const Ws = (i, word) => { const w = K.SN[i].words.find(w => w.w.toLowerCase().replace(/[^a-zäöüß-]/g, '') === word); return w ? w.start : K.SN[i].start; };
const ROOMCAM = (k) => cam([0.35, 1.25, 3.2], [0.3, 1.22, 2.95], [0.05, 0.95, 0.3], [0.05, 0.95, 0.3], k, 50, 5);
// 0–2 Intro (vorher): läuft zum ersten Mal in Heels – zwei Meter in drei Minuten
SH[0] = [(k, t) => { CLEANR(); const d = heels([-0.35 + 0.12 * k, 0, 0.35], 0.35, {}, 'angst', t); armsOut(d, 1, t); wobble(d, t, 0.07); catAt([1.0, 0, 1.1], -0.9, 'sit', t, true);
  return { c: cam([0.2, 1.3, 3.25], [0.15, 1.28, 3.0], [-0.2, 0.95, 0.35], [-0.15, 0.95, 0.35], k, 50, 5), mode: DAY, draw: tag9(t) }; }];
SH[1] = [(k, t) => { CLEANR(); const d = heels([-0.23 + 0.06 * k, 0, 0.35], 0.35, {}, 'angst', t); armsOut(d, 1, t); wobble(d, t, 0.05); const f = wpos(d.userData.feet[1], [0, -0.1, 0.05]); const fm = f.clone().lerp(wpos(d.userData.feet[0], [0, -0.1, 0.05]), 0.5);
  return { c: { pos: fm.clone().add(V(0.45 - 0.05 * ease(k), 0.32, 1.3 - 0.1 * ease(k))), target: fm.clone().add(V(0, 0.1, 0)), fov: 44, shadow: 2 }, mode: DAY,
    draw: x => { tag9(t)(x); HUD.arrowLabel(x, s, 'HIGH HEELS 👠', proj(f), [760, 470], since(t, Wt('heels') - 0.15, 0.25)); } }; },
  (k, t) => { CLEANR(); const d = heels([-0.17, 0, 0.35], 0.35, {}, 'angst', t); armsOut(d, 1, t); wobble(d, t, 0.05); return { c: faceCam(d, k, 1.35, 1.15, 0.1, 0.0, 40, 0.05), mode: DAY, draw: x => { tag9(t)(x); bigLabel(x, '👠 10 CM', [540, 300], 1, '#ff8ac8'); } }; }];
SH[2] = [(k, t) => { CLEANR(); const d = heels([0.1, 0, -0.9 + 1.0 * k], 0.1, { walk: t * 2.2, amp: 0.12 }, 'angst', t); armsOut(d, 1, t); wobble(d, t, 0.06); catAt([0.75, 0, 0.75], -0.7, 'lie', t, true);
  const sec = Math.round(180 * ease(clamp((t - S(2)) / Math.max(0.5, S(3) - S(2) - 0.3)))); const mm = Math.floor(sec / 60), ss = String(sec % 60).padStart(2, '0');
  return { c: cam([0.75, 1.25, 3.5], [0.7, 1.22, 3.35], [0.0, 0.85, -0.3], [0.0, 0.85, -0.2], k, 52, 5), mode: DAY,
    draw: x => { K.counter(x, '⏱️ 2 METER', `${mm}:${ss} MIN`, since(t, S(2), 0.2), 300); HUD.arrowLabel(x, s, 'GÄHN 🥱', proj(V(0.75, 0.25, 0.75)), [760, 1560], since(t, Wt('minuten') - 0.1, 0.25)); } }; }];
// 3–5 Rückblende + Problem (wie F8)
SH[3] = [(k, t) => { R(); const d = sitBed(t, 'smug'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 1.6, h.y + 0.08, h.z + 0.7], [h.x + 1.3, h.y + 0.05, h.z + 0.55], [h.x, h.y - 0.22, h.z], [h.x, h.y - 0.2, h.z], k, 46, 4), mode: NIGHT, draw: flashback8(t) }; },
  (k, t) => { R(); phoneOnBed(); const kk = clamp(k / 0.62); const p0 = V(-0.45, 0, -0.1), p1 = V(PH_BED.x + 0.02, PH_BED.y - 0.005, PH_BED.z + 0.02); cat.visible = true; cat.position.lerpVectors(p0, p1, ease(kk)); cat.position.y += Math.sin(kk * Math.PI) * 0.45; cat.rotation.set(0, -Math.PI / 2, 0); cat.userData.pose(kk < 1 ? 'walk' : 'stand', t);
    if (kk >= 1) { const sq = Math.max(0, 1 - (k - 0.62) / 0.15); cat.scale.set(1 + 0.1 * sq, 1 - 0.15 * sq, 1 + 0.1 * sq); } else cat.scale.setScalar(1);
    return { c: cam([-0.95, 0.95, 1.2], [-1.0, 0.92, 1.1], [-1.0, 0.55, -0.12], [-1.15, 0.6, -0.12], k, 54, 4), mode: NIGHT, draw: x => { flashback8(t)(x); if (k > 0.64) bigLabel(x, '*PLOPP* ✓ GESENDET', [540, 520], clamp((k - 0.64) / 0.12), '#ffd43b'); } }; },
  (k, t) => { R(); const d = sitBed(t, 'shock'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 0.8, h.y, h.z + 0.3], [h.x + 0.7, h.y, h.z + 0.26], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: NIGHT,
    draw: x => { dim(0.45)(x); phoneUI(x, 1, { msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊', k: clamp(k * 2.5) }], t }); flashback8(t)(x); } }; }];
SH[4] = [(k, t) => { R(); const d = lena(ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.7], [h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: flashback8(t) }; }];
SH[5] = [(k, t) => { R(); const d = lena(ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.02, h.z + 1.05], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.06, h.z], k, 42, 3), mode: NIGHT,
    draw: x => { HUD.arrowLabel(x, s, 'KAPUZE SEIT KLASSE 7', proj(wpos(d.userData.head, [0.13, 0.36, 0])), [700, 420], since(t, Wt('kapuze'), 0.25) * (t < Wt('ball') - 0.2 ? 1 : 0)); ballPanel(x, 6, clamp((t - Wt('ball') + 0.1) / 1.8), { y: 330 }); } }; }];
// 6–7 Und jetzt das, was knapp verloren hat: High Heels.
const KO = t => K.KOMM(t, S(6) + 0.2, 'jule.xo', 'HEELS!!! ich will lena in absätzen laufen sehen 😭👠', '2.904', '· Folge 7');
SH[6] = [(k, t) => { CLEANR(); place(leS, ROOMSTAND, -0.15, {}, 'neutral', t); return { c: cam([0.05, 1.55, 3.2], [0.07, 1.55, 3.0], [0.12, 1.6, 0.3], [0.12, 1.6, 0.3], k, 48, 5), mode: DAY, draw: x => { KO(t)(x); tag9(t, S(6))(x); } }; }];
SH[7] = [(k, t) => { CLEANR(); const d = place(leS, ROOMSTAND, 0.0, {}, 'shock', t); return { c: faceCam(d, k, 1.2, 1.0, 0.0, 0.0, 40, 0.1), mode: DAY, draw: x => { tag9(t, S(6))(x); bigLabel(x, '👠 HIGH HEELS', [540, 430], since(t, S(7) - 0.05, 0.25), '#ff8ac8'); } }; }];
// 8–10 Genau ein Paar Schuhe: Turnschuhe mit Loch, stolpert über Brösel
SH[8] = [(k, t) => { CLEANR(); const d = place(leS, [0.15, 0, 0.6], 0.1, {}, 'smug', t); hipsHands(d); return { c: cam([0.3, 1.2, 3.2], [0.28, 1.15, 3.0], [0.15, 0.85, 0.6], [0.15, 0.82, 0.6], k, 50, 5), mode: DAY,
  draw: x => K.counter(x, 'SCHUHE', '1 PAAR', since(t, Wt('paar') - 0.15, 0.2), 470) }; }];
SH[9] = [(k, t) => { CLEANR(); const d = place(leS, [0.15, 0, 0.6], 0.1, {}, 'smug', t); const f = wpos(d.userData.feet[1], [0.024, 0.0, 0.17]); const f0 = wpos(d.userData.feet[0], [0, 0, 0.1]);
  return { c: { pos: f.clone().lerp(f0, 0.5).add(V(0.35, 0.45 - 0.03 * ease(k), 1.4 - 0.1 * ease(k))), target: f.clone().lerp(f0, 0.5).add(V(0, 0.06, 0)), fov: 42, shadow: 2 }, mode: DAY,
    draw: x => { HUD.arrowLabel(x, s, 'TURNSCHUHE', proj(f0), [300, 470], since(t, S(9), 0.25)); HUD.arrowLabel(x, s, 'LOCH 🕳️', proj(f), [760, 1560], since(t, Wt('loch') - 0.15, 0.25)); } }; }];
SH[10] = [(k, t) => { CLEANR(); const tt = Wt('stolpert') + 0.1; const fall = ease(clamp((t - tt) / 0.35)); const x0 = -0.9 + 1.0 * Math.min(k, 0.55) / 0.55;
  const d = place(leS, [x0 + 0.15 * fall, 0, 0.6], Math.PI / 2, { walk: t * 7 * (1 - fall), amp: 0.4 * (1 - fall) }, fall > 0.2 ? 'shock' : 'neutral', t); d.rotation.order = 'YXZ'; d.rotation.set(0.28 * fall, Math.PI / 2, 0); if (fall > 0) armsOut(d, 0.9 * fall + 0.1, t); d.updateMatrixWorld(true);
  const jump = Math.max(0, Math.sin(clamp((t - tt) / 0.5) * Math.PI)) * 0.35; catAt([0.6, jump, 0.62], 0, jump > 0.02 ? 'stand' : 'lie', t, fall > 0.1);
  return { c: cam([0.2, 1.15, 3.7], [0.3, 1.1, 3.55], [0.0, 0.85, 0.6], [0.35, 0.75, 0.6], k, 52, 4), mode: DAY, draw: x => bubble(x, 'MIAAAU! 🙀', [700, 470], since(t, tt + 0.05, 0.2), 60) }; }];
// 11–14 Verbesserung 1: Schuhe kaufen – Absatzliebe, rote Heels 10 cm, „Stelzen?“
SH[11] = [(k, t) => { hideAll(); const d = place(leS, [ZX - 3.6 + 1.5 * k, 0.12, 3.9], Math.PI / 2 - 0.1, { walk: t * 7, amp: 0.45 }, 'neutral', t); const lp = d.position; return { c: { pos: AT(0.6, 1.45, 4.75), target: V(lp.x, 1.2, lp.z), fov: 46, shadow: 6 }, mode: STREET }; }];
SH[12] = [(k, t) => { hideAll(); place(leS, [ZX - 0.2 + 0.7 * k, 0.12, 3.7], Math.PI / 2 - 0.25, { walk: t * 7, amp: 0.4 }, 'smug', t); return { c: camP([2.6, 1.5, 7.6], [2.4, 1.55, 7.3], [0.3, 2.2, 2.4], [0.3, 2.25, 2.4], k, 58, 7), mode: STREET,
  draw: x => HUD.arrowLabel(x, s, 'ABSATZLIEBE 👠', proj(AT(0.3, 3.0, 2.5)), [540, 470], since(t, Wt('schuhe', 1) - 0.1, 0.25)) }; }];
const POD = [0.2, 0, -0.6];
SH[13] = [(k, t) => { hideAll(); const b = Wt('zehn'); const d = place(leS, [ZX + 0.3, 0, 0.35], Math.PI - 0.1, {}, t < Ws(13, 'heels') ? 'neutral' : 'shock', t); if (t > Ws(13, 'heels')) d.userData.eyes.forEach(e => e.scale.setScalar(1.2));
    if (t < b - 0.05) return { c: camP([0.6, 1.0, -1.95], [0.55, 1.0, -1.85], [0.28, 0.9, 0.35], [0.28, 0.92, 0.35], clamp((t - S(13)) / (b - S(13))), 58, 4), mode: LADEN, draw: x => { K.glint(x, proj(AT(0.2, 0.63, -0.6)), 0.3 + t * 0.6, 50); HUD.arrowLabel(x, s, 'ROTE HEELS ❤️', proj(AT(0.2, 0.62, -0.6)), [760, 1560], since(t, Wt('rote') - 0.1, 0.25)); } };
    const kk = clamp((t - b) / Math.max(0.4, S(14) - b)); return { c: camP([1.05, 1.0, 0.45], [0.95, 0.97, 0.35], [0.2, 0.66, -0.6], [0.2, 0.66, -0.6], kk, 40, 2), mode: LADEN, draw: x => { K.glint(x, proj(AT(0.15, 0.66, -0.62)), 0.3 + t * 0.6, 44); HUD.arrowLabel(x, s, '10 ZENTIMETER 😳', proj(AT(0.12, 0.6, -0.58)), [300, 470], 1); } }; }];
SH[14] = [(k, t) => { if (t > Ws(14, 'ob') - 0.05) return SH14b(clamp((t - Ws(14, 'ob')) / (S(15) - Ws(14, 'ob'))), t); hideAll(); const d = place(leS, [ZX + 0.5, 0, 0.15], -0.5, {}, 'grin', t); holdUp(d, heelInHand, [0, -0.07, 0.06], [0.3, 1.4, 0.2], [-0.9, 0, 0.3], -0.9); const o = verAt([-0.15, 0, 0.5], 1.6, t > Wt('stelzen') ? 'smug' : 'neutral', t);
  return { c: camP([1.6, 1.45, 2.8], [1.5, 1.43, 2.65], [0.2, 1.15, 0.3], [0.2, 1.17, 0.3], k, 54, 4), mode: LADEN, draw: x => { bubble(x, 'SCHON MAL AUF STELZEN? 🤨', [540, 300], since(t, Wt('stelzen') - 0.4, 0.25), 52); stamp(t, 'SCHUHE', S(15) - 1.0)(x); } }; }];
function SH14b(k, t) { hideAll(); const o = verAt([-0.15, 0, 0.5], 1.6, 'smug', t);
  o.userData.head.rotation.z = 0.12 * ease(clamp(k * 3)); o.updateMatrixWorld(true);
  return { c: faceCam(o, k, 1.55, 1.35, 0.35, 0.0, 40, 0.0), mode: LADEN, draw: x => { bubble(x, 'SCHON MAL AUF STELZEN? 🤨', [540, 300], since(t, Wt('stelzen') - 0.4, 0.25), 52); stamp(t, 'SCHUHE', S(15) - 1.0)(x); } }; }
// 15–18 Verbesserung 2: Gleichgewicht im Flur – hält sich fest, Brösel läuft weg
SH[15] = [(k, t) => { hideAll(); const d = heels([FX, 0, 2.0 - 0.15 * k], Math.PI, { walk: t * 2.5, amp: 0.1 }, 'angst', t); armsOut(d, 1, t); wobble(d, t, 0.06);
  return { c: camF([0.3, 1.4, -0.9], [0.28, 1.38, -0.7], [0.0, 1.0, 1.9], [0.0, 1.0, 1.8], k, 52, 5), mode: FLURL }; }];
SH[16] = [(k, t) => { hideAll(); const d = heels([FX, 0, 1.75], Math.PI, {}, 'angst', t); armsOut(d, 1, t); wobble(d, t, 0.09, 5); const h = head(d, 0.0);
  return { c: { pos: h.clone().add(V(0.25, -0.1, -2.3 + 0.15 * ease(k))), target: h.clone().add(V(0, -0.45, 0)), fov: 52, shadow: 3 }, mode: FLURL, draw: x => bigLabel(x, '⚖️ GLEICHGEWICHT', [540, 1580], since(t, S(16) - 0.05, 0.25), '#ffd43b') }; }];
const T17 = [
  (k, t) => { hideAll(); const d = heels([FX - 0.36, 0, 1.05 - 0.15 * k], Math.PI, {}, 'angst', t); wobble(d, t, 0.04); const U = d.userData; U.arms[0].rotation.set(-1.3, 0, -0.2); U.elbows[0].rotation.set(-0.5, 0, 0); U.arms[1].rotation.set(-0.2, 0, -0.9); d.updateMatrixWorld(true);
    return { c: camF([0.45, 1.4, -1.35], [0.42, 1.38, -1.2], [-0.3, 1.05, 1.0], [-0.3, 1.05, 1.0], k, 56, 4), mode: FLURL, draw: x => HUD.arrowLabel(x, s, 'JACKEN ✓', proj(FA(-0.6, 1.4, 0.95)), [300, 470], 1) }; },
  (k, t) => { hideAll(); const d = heels([FX + 0.2, 0, -0.1 - 0.15 * k], Math.PI - 0.2, {}, 'angst', t); wobble(d, t, 0.035); const U = d.userData; U.arms[1].rotation.set(-0.5, 0, -0.55); U.elbows[1].rotation.set(-0.2, 0, 0); U.arms[0].rotation.set(-0.3, 0, 1.0); d.updateMatrixWorld(true);
    return { c: camF([-0.5, 1.35, -2.55], [-0.48, 1.33, -2.4], [0.2, 0.95, -0.25], [0.2, 0.95, -0.3], k, 56, 4), mode: FLURL, draw: x => HUD.arrowLabel(x, s, 'KOMMODE ✓', proj(FA(0.55, 0.82, -0.5)), [760, 1560], 1) }; },
  (k, t) => { hideAll(); const d = heels([FX - 0.3, 0, -1.25 - 0.1 * k], Math.PI + 0.35, {}, 'angst', t); wobble(d, t, 0.04); const U = d.userData; U.arms.forEach((a2, i) => { a2.rotation.set(-0.75, 0, (i ? -1 : 1) * 0.25); U.elbows[i].rotation.set(-0.35, 0, 0); }); d.rotation.x = 0.12; d.updateMatrixWorld(true);
    return { c: camF([0.42, 1.3, -2.95], [0.4, 1.28, -2.85], [-0.3, 0.85, -1.4], [-0.3, 0.85, -1.4], k, 58, 4), mode: FLURL, draw: x => HUD.arrowLabel(x, s, 'HEIZUNG ✓', proj(FA(-0.66, 0.75, -1.75)), [300, 1560], 1) }; }];
SH[17] = [(k, t) => { const b1 = Wt('fest') - 0.1, a = S(17) - 0.04, e = S(18) - 0.04; const j = t < b1 ? 0 : 1; const [sa, sb] = [[a, b1], [b1, e]][j]; return T17[j](clamp((t - sa) / (sb - sa)), t); }];
SH[18] = [(k, t) => { hideAll(); const tw = S(18) + 0.1; const go = ease(clamp((t - tw) / 0.9)); const tip = ease(clamp((t - tw - 0.15) / 0.6));
  const d = heels([FX + 0.05, 0, -0.55], Math.PI, {}, tip > 0.3 ? 'shock' : 'angst', t); const U = d.userData; U.arms[0].rotation.set(-0.9, 0, 0.2 + 0.4 * tip); U.elbows[0].rotation.set(-0.2, 0, 0); U.arms[1].rotation.set(-0.3, 0, -1.2 * tip - 0.1); d.rotation.z = 0.28 * tip + 0.04 * Math.sin(t * 8); d.rotation.x = 0.1 * tip; d.updateMatrixWorld(true);
  catAt([FX - 0.2, 0, -0.85 - 1.2 * go], Math.PI, go > 0.01 && go < 0.99 ? 'walk' : 'sit', t); if (go < 0.01) cat.rotation.y = 0;
  return { c: camF([0.4, 1.3, -2.95], [0.38, 1.28, -2.85], [-0.05, 0.9, -0.75], [-0.1, 0.85, -1.0], k, 64, 4), mode: FLURL,
    draw: x => { bubble(x, 'BRÖSEL, NEIN! 😱', [540, 470], since(t, tw + 0.2, 0.25), 56); stamp(t, 'GLEICHGEWICHT', S(19) - 1.0)(x); } }; }];
// 19–25 Verbesserung 3: Laufsteg aus Kreppband
SH[19] = [(k, t) => { CLEANR(); showTape(1); E.scene.add(tapeRoll); tapeRoll.visible = true; tapeRoll.position.set(TXX + 0.18, 0.065, TZ1 + 0.05); tapeRoll.rotation.set(0, 0.4, 0); const d = heels([TXX, 0, TZ0], 0, {}, 'smug', t); hipsHands(d);
  return { c: cam([0.9, 1.6, 3.2], [0.85, 1.58, 3.0], [0.1, 0.5, 0.2], [0.1, 0.52, 0.2], k, 54, 5), mode: DAY }; }];
SH[20] = [(k, t) => { CLEANR(); showTape(1); const d = heels([TXX, 0, TZ0], 0, {}, 'smug', t); hipsHands(d);
  return { c: cam([TXX + 0.04, 0.35, 2.9], [TXX + 0.04, 0.4, 2.7], [TXX, 0.55, TZ0], [TXX, 0.7, TZ0], k, 46, 4), mode: DAY, draw: x => bigLabel(x, '✨ LAUFSTEG ✨', [540, 430], since(t, Wt('laufsteg') - 0.1, 0.25), '#ff8ac8') }; }];
SH[21] = [(k, t) => { const b = Ws(21, 'läuft') - 0.1; CLEANR();
    if (t < b) { const kk = clamp((t - S(21)) / (b - S(21))); showTape(ease(kk)); E.scene.add(tapeRoll); tapeRoll.visible = true; const z = TZ0 + (TZ1 - TZ0) * ease(kk); tapeRoll.position.set(TXX, 0.065, z); tapeRoll.rotation.set(-z * 7, Math.PI / 2, 0);
      return { c: cam([TXX + 0.7, 0.75, z + 0.6], [TXX + 0.7, 0.75, z + 0.6], [TXX, 0.0, z - 0.2], [TXX, 0.0, z - 0.2], kk, 50, 3), mode: DAY, draw: x => HUD.arrowLabel(x, s, 'KREPPBAND', proj(V(TXX, 0.02, z - 0.35)), [300, 470], 1) }; }
    const kk = clamp((t - b) / (S(22) - b)); showTape(1); const d = heels([TXX, 0, TZ0 + 0.3 * kk], 0, { walk: t * 3, amp: 0.15 }, 'neutral', t); armsOut(d, 0.6, t); wobble(d, t, 0.03);
    return { c: cam([TXX + 0.5, 1.2, 2.6], [TXX + 0.45, 1.2, 2.45], [TXX, 0.6, TZ0 + 0.3], [TXX, 0.62, TZ0 + 0.4], kk, 48, 4), mode: DAY }; }];
const walkLine = (t, z0, z1, k, amp) => heels([TXX, 0, z0 + (z1 - z0) * k], 0, { walk: t * (amp > 0.2 ? 5 : 3), amp }, amp > 0.2 ? 'smug' : 'angst', t);
SH[22] = [(k, t) => { CLEANR(); showTape(1); const d = walkLine(t, -0.8, -0.4, k, 0.15); armsOut(d, 1, t); wobble(d, t, 0.09, 7); const h = head(d, 0.0);
  return { c: { pos: V(TXX + 0.4, 1.3, h.z + 3.3), target: V(TXX, 0.95, h.z), fov: 48, shadow: 4 }, mode: DAY, draw: x => bigLabel(x, 'WACKELIG 😵‍💫', [540, 1580], since(t, S(22), 0.2), '#ff4d4d') }; }];
SH[23] = [(k, t) => { CLEANR(); showTape(1); const d = walkLine(t, -0.35, 0.45, k, 0.35); hipsHands(d); const h = head(d, 0.0);
  return { c: { pos: V(TXX - 0.4, 1.3, h.z + 3.3), target: V(TXX, 0.95, h.z), fov: 48, shadow: 4 }, mode: DAY, draw: x => bigLabel(x, 'GERADE ✓', [540, 1580], since(t, S(23), 0.2), '#3ddc84') }; }];
SH[24] = [(k, t) => { CLEANR(); showTape(1); const tt = clamp((t - Wt('drehung') + 0.1) / 0.8); const z = 0.5 + 0.7 * Math.min(1, k / 0.45); const d = heels([TXX, 0, z], 2 * Math.PI * ease(tt), tt > 0 && tt < 1 ? {} : { walk: t * 5, amp: tt >= 1 ? 0 : 0.35 }, 'grin', t); hipsHands(d); if (tt > 0) K.glitter(d, t, 0.1);
  return { c: cam([TXX + 1.5, 1.3, 3.7], [TXX + 1.4, 1.28, 3.55], [TXX, 0.9, 1.0], [TXX, 0.9, 1.05], k, 48, 4), mode: DAY, draw: x => bigLabel(x, 'DREHUNG 💫', [540, 1580], since(t, Wt('drehung') - 0.1, 0.2), '#ffd43b') }; }];
SH[25] = [(k, t) => { CLEANR(); showTape(1); const z = 1.2 - 1.6 * k; const d = heels([TXX, 0, z], Math.PI, { walk: t * 5, amp: 0.35 }, 'smug', t); hipsHands(d); const cz = z + 0.75; catAt([TXX, 0, cz], Math.PI, 'walk', t); cat.position.x += 0.02 * Math.sin(t * 5); cat.updateMatrixWorld(true);
  return { c: { pos: V(TXX + 0.8, 1.15, cz + 2.0), target: V(TXX, 0.6, cz - 0.6), fov: 54, shadow: 4 }, mode: DAY, draw: x => { HUD.arrowLabel(x, s, 'COPYCAT 🐾', proj(V(TXX, 0.35, cz)), [760, 1560], since(t, Ws(25, 'brösel') - 0.1, 0.25)); stamp(t, 'LAUFSTEG', S(26) - 1.0)(x); } }; }];
// 26 Vorher/Nachher-Wisch + Regler 71 → 77
let vnA = null, vnB = null, VNC = null;
function vnShots() { if (vnA) return; CLEANR(); place(leS, ROOMSTAND, 0, {}, 'neutral', 0); VNC = { pos: V(0.15, 1.0, 3.7), target: V(0.15, 0.88, 0.35), fov: 44, shadow: 4 }; vnA = K.shot(VNC, DAY); hideAll();
  CLEANR(); const d = heels(ROOMSTAND, 0, {}, 'grin', 0); hipsHands(d); vnB = K.shot(VNC, DAY); hideAll(); }
SH[26] = [(k, t) => { vnShots(); CLEANR(); const d = heels(ROOMSTAND, 0, {}, 'grin', t); hipsHands(d); const wk = clamp((t - Wt('nachher') + 0.15) / 0.35);
    return { c: VNC, mode: DAY, draw: x => { x.drawImage(vnA, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(vnB, 0, 0); x.restore(); x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } HUD.badge(x, s, wk < 0.5 ? 'VORHER' : 'NACHHER', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); } }; },
  (k, t) => { CLEANR(); const d = heels(ROOMSTAND, -0.12, {}, 'grin', t); hipsHands(d); K.glitter(d, t, 0.14); return { c: cam([-0.05, 1.25, 3.8], [-0.05, 1.25, 3.6], [0.1, 0.92, 0.3], [0.1, 0.92, 0.3], k, 48, 5), mode: DAY, draw: x => HUD.chadMeter(x, s, 71, 77, clamp(k * 1.1), { y: 330, titel: 'STAND NACH TAG 9', links: 'HOODIE-GOBLIN', rechts: 'BALLKÖNIGIN', emos: ['🧌', '😬', '🙂', '👑'] }) }; }];
// 27–28 Überleitung: kann nicht tanzen, zockt bis vier
SH[27] = [(k, t) => { CLEANR(); E.scene.add(pappRoom); pappRoom.visible = true; pappRoom.position.set(0.75, 0, 0.25); pappRoom.rotation.y = -0.6; const tt = Wt('tanzen') - 0.1; const sp = ease(clamp((t - tt) / 0.5));
  const d = heels([0.15, 0, 0.45], 0.6 + 2.2 * sp, {}, sp > 0.6 ? 'shock' : 'grin', t); armsOut(d, 0.4 + 0.6 * sp, t); d.rotation.order = 'YXZ'; d.rotation.set(0.0, 0.6 + 2.2 * sp, -0.3 * sp); d.updateMatrixWorld(true);
  return { c: cam([-0.3, 1.3, 3.6], [-0.25, 1.28, 3.45], [0.4, 0.9, 0.35], [0.4, 0.9, 0.35], k, 50, 5), mode: DAY, draw: x => { HUD.arrowLabel(x, s, 'GEHEN ✓', proj(head(d, 0.2)), [300, 470], since(t, Wt('gehen') - 0.15, 0.25)); HUD.arrowLabel(x, s, 'TANZEN ❌', proj(V(0.75, 1.0, 0.25)), [760, 1560], since(t, tt, 0.25)); } }; }];
SH[28] = [(k, t) => { R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 0, licht: 'nacht' }); const CH = (Z.A || Z).chair; if (CH) { CH.rotation.y = 0.5 + Math.PI; } const d = place(leS, [1.0, 0, -0.78], Math.PI + 0.5, { sit: true, seatH: 0.5, typing: true }, 'smug', t); d.userData.arms.forEach((a, i) => { a.rotation.x += 0.06 * Math.sin(t * 22 + i); }); d.updateMatrixWorld(true); const h = head(d, 0.05);
  return { c: { pos: V(0.15 + 0.05 * ease(k), 1.75, 0.85 - 0.1 * ease(k)), target: V(1.15, 1.0, -1.5), fov: 50, shadow: 3 }, mode: NIGHT, draw: x => { bigLabel(x, '🕓 04:00', [540, 430], since(t, Wt('vier') - 0.15, 0.2), '#ffd43b'); HUD.arrowLabel(x, s, 'NOCH EINE RUNDE 🎮', proj(V(0.92, 1.05, -1.8)), [300, 1560], since(t, Wt('zockt') - 0.1, 0.25)); } }; }];
// 29–31 Abstimmung TANZEN / SCHLAF mit Hervorhebung (wie F8)
const VSD = (side, a) => x => { if (a <= 0) return; x.save(); x.fillStyle = `rgba(12,12,18,${0.58 * a})`; x.fillRect(side ? W / 2 : 0, 0, W / 2, H); x.restore(); };
const voteF = (p0, p1, mode) => (k, t) => { hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i));
  const aL = mode === 0 ? since(t, S(29) - 0.04, 0.2) : 0, aR = mode === 1 ? since(t, S(30) - 0.04, 0.2) : 0; VS.L.scale.setScalar(mode === 0 ? 1.05 : 1); VS.R.scale.setScalar(mode === 1 ? 1.05 : 1); VS.L.userData.setFace(mode === 0 ? 'grin' : 'neutral'); VS.R.userData.setFace(mode === 1 ? 'grin' : 'sad');
  return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: L.STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, unter: 'LENA MACHT, WAS IHR WÄHLT →' }); VSD(1, aL)(x); VSD(0, aR)(x); } }; };
SH[29] = [voteF([-300, 1.0, 8.4], [-300, 1.0, 8.0], 0)]; SH[30] = [voteF([-300, 1.0, 8.0], [-300, 1.0, 7.7], 1)]; SH[31] = [voteF([-300, 1.0, 7.7], [-300, 1.0, 7.4], 2)];

K.finish(SH, { KEY: { lena: 'pink', high: 'pink', heels: 'pink', meter: 'gelb', minuten: 'rot', brösel: 'gelb', kater: 'gelb', versehen: 'rot', schwarm: 'pink', jonas: 'blau', abiball: 'gelb', problem: 'rot', kapuze: 'rot', '8': 'gelb', '6': 'gelb', knapp: 'gelb', verloren: 'rot',
    schuhe: 'gelb', turnschuhe: 'blau', loch: 'rot', stolpert: 'rot', verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', '3': 'gruen', schuhladen: 'pink', rote: 'rot', '10': 'gelb', stelzen: 'rot', gleichgewicht: 'gelb', flur: 'lila', fest: 'blau', weg: 'rot',
    laufsteg: 'pink', kreppband: 'gelb', linie: 'gelb', wackelig: 'rot', drehung: 'gelb', schritt: 'gelb', vorher: 'rot', nachher: 'gruen', stil: 'gruen', tanzen: 'pink', zockt: 'rot', '4': 'rot', 'papp-jonas': 'pink', schlafen: 'blau', zocken: 'rot', wort: 'gelb' },
  NUM: { acht: '8', sechs: '6', zehn: '10', vier: '4', zwei: '2', drei: '3' }, CAPY: { 9: 0.8, 29: 0.62, 30: 0.62, 31: 0.62 } });
