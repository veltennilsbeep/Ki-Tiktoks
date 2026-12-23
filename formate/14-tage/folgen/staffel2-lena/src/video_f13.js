// Staffel 2 „Lena“ – Folge 13: NÄGEL (Verlierer Abstimmung 6, Vorlauf → wie im Restplan). Intro (vorher): will ihre Nägel zeigen – keine mehr da. Timing f13/plan/timeline.json
// Neu in F13: Nägel (naegel.js: angekaut/geschnitten/lack/verschmiert/gel), Nagelstudio „Glitzerhand“ (laeden.js, LX.nagel = 1250), Nagelschere, UV-Lampe am Schreibtisch, Brösel mit pinken Pfoten.
import { initSerie, L, NEBEN } from './serie.js';
import { glasses } from './optiker.js';
import { LENA_TAG1, addLena, makeCat, makePhone } from './lena.js';
import { addHaare } from './haare.js';
import { addKleid, hangDress } from './kleid.js';
import { buildLaden, LX, polish, uvLamp, nailFile, hairClip, flacon } from './laeden.js';
import { addMakeup } from './lena_outfit.js';
import { addNails } from './naegel.js';
import { browsOf, cleanUp } from './lena_look.js';
import { panel, txt, rr, F } from './hud.js';
const K = await initSerie(13, { lena: true });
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

function faceCam(d, k, dist0, dist1, side = 0.0, up = 0.0, fov = 40, y = 0.15) { const m = wpos(d.userData.head, [0, y, 0.14]); const n = wpos(d.userData.head, [0, y, 1]).sub(wpos(d.userData.head, [0, y, 0])).normalize(); const sideV = V(n.z, 0, -n.x);
  const p0 = m.clone().addScaledVector(n, dist0).addScaledVector(sideV, side).add(V(0, up, 0)), p1 = m.clone().addScaledVector(n, dist1).addScaledVector(sideV, side * 0.9).add(V(0, up, 0)); return { pos: p0.lerp(p1, ease(k)), target: m.clone(), fov, shadow: 2 }; }
const catAt = (p, ry, pose = "sit", t = 0, grumpy = false, c = cat) => { c.visible = true; c.scale.setScalar(1); c.position.set(...p); c.rotation.set(0, ry, 0); c.userData.pose(pose, t); for (const k of ['eye1', 'eye-1']) c.userData[k] && c.userData[k].scale.set(1, grumpy ? 0.45 : 1, 1); c.updateMatrixWorld(true); return c; };
function hipsHands(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(0.1, 0, (i ? -1 : 1) * 0.75); U.elbows[i].rotation.set(-1.5, (i ? 1 : -1) * 0.2, 0); }); d.updateMatrixWorld(true); }
// Balance: Arme seitlich raus, Körper wackelt um die Füße
function armsOut(d, a = 1, t = 0) { const U = d.userData; U.arms.forEach((ar, i) => { const sg = i ? -1 : 1; ar.rotation.set(-0.15, 0, sg * (0.25 + 1.0 * a + 0.25 * a * Math.sin(t * 9 + i * 2))); U.elbows[i].rotation.set(-0.25 * a, 0, 0); }); d.updateMatrixWorld(true); }
function wobble(d, t, amp = 0.06, f = 6.5) { d.rotation.z = amp * Math.sin(t * f) + amp * 0.4 * Math.sin(t * f * 2.3 + 1); d.rotation.x = amp * 0.5 * Math.sin(t * f * 0.7 + 2); d.updateMatrixWorld(true); }
function holdUp(d, o, p = [0, -0.07, 0.04], r = [0, 0, 0], arm = [-1.7, 0, 0.45], elb = -1.3, hand = 0) { d.userData.arms[hand].rotation.set(arm[0], arm[1], hand ? -arm[2] : arm[2]); d.userData.elbows[hand].rotation.set(elb, 0, 0); d.userData.hands[hand].add(o); o.position.set(...p); o.rotation.set(...r); o.visible = true; d.updateMatrixWorld(true); return o; }


// ---------- Stand (Kette laut README: F11 Augenringe 0 + gerade Haltung, F12 Make-up 'schoen' + slim, F13 Gelnägel) ----------
const LENA_NEU = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0.29, stink: 0.35 };
const LENA_GLATT = { ...LENA_NEU, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.75 };
const LENA_WEISS = { ...LENA_GLATT, zaehne: 0, fliegen: 0, stink: 0.15 };
const LENA_BRILLE = { ...LENA_WEISS, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0.25 };
const LENA_BRAUEN = { ...LENA_BRILLE, schuhe: 'sneaker' };
const LENA_SCHLAF = { ...LENA_BRAUEN, flecken: 0, stink: 0, augenringe: 0, buckel: 0, blass: 0.2, naegel: 0 };   // nach F11
export const LENA_NAEGEL = { ...LENA_SCHLAF };   // nach F13 = + Make-up 'schoen' + slim (F12) + Gelnägel (naegel.js 'gel')
const goldGlasses = () => { const g = glasses('rund', 0xd4a84a); g.traverse(o => { if (o.isMesh && o.material && !o.material.transparent) { o.material = o.material.clone(); o.material.metalness = 0.9; o.material.roughness = 0.22; o.material.color.set(0xd8ac50); } }); return g; };
const PINK = 0xe8306a;
function smearFingers(d) { let q = 11; const rr2 = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; const m = new THREE.MeshPhysicalMaterial({ color: PINK, roughness: 0.2, clearcoat: 0.8 });
  d.userData.hands.forEach(h => h.children.filter(c => c.isMesh && c.geometry?.type === 'CapsuleGeometry').forEach(f => { const n = 1 + Math.floor(rr2() * 2.2);
    for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.0032 + rr2() * 0.0022, 10, 8), m); b.position.set((rr2() - 0.5) * 0.009, -0.034 - rr2() * 0.012, -0.0104); b.scale.set(0.7 + rr2() * 0.5, 1.4 + rr2() * 1.2, 0.08); b.rotation.z = (rr2() - 0.5) * 1.2; f.add(b); } })); }
function mkLena(nails) { const d = addLena(person(LENA_NAEGEL), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); d.userData.head.add(goldGlasses());
  addMakeup(d); d.userData.makeupSet('schoen'); d.userData.slim(true); addNails(d, nails); if (nails === 'lack') smearFingers(d); d.userData.nailTips = d.userData.nails.filter(m => m.geometry?.type === 'BufferGeometry'); return d; }
const leA = mkLena('angekaut'), leG = mkLena('geschnitten'), leL = mkLena('lack'), leV = mkLena('verschmiert'), leN = mkLena('gel');
const cat2 = makeCat(); E.scene.add(cat2); onHide.push(() => { cat2.visible = false; });   // Brösel mit pinken Pfoten
{ const pm = new THREE.MeshPhysicalMaterial({ color: PINK, roughness: 0.25, clearcoat: 0.7 }); cat2.userData.legs.forEach(l => { const p = l.children[1]; if (p) p.material = pm; }); }

function sitAt(d, t, face = 'neutral') { place(d, SEAT, Math.PI / 2, { sit: true, seatH: 0.6 }, face, t); handsUp(d); d.userData.head.rotation.x = 0.28; d.updateMatrixWorld(true); return d; }
// ---------- Hände zeigen ----------
function showHand(d, hand = 0, tilt = 0, ax = -0.85) { const U = d.userData; const sg = hand ? -1 : 1; U.arms[hand].rotation.set(ax, 0, sg * -0.3); U.elbows[hand].rotation.set(-1.05, 0, 0); d.updateMatrixWorld(true);
  const h = U.hands[hand]; const pq = new THREE.Quaternion(); h.parent.getWorldQuaternion(pq); const tq = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI - 0.25, d.rotation.y + sg * 0.15 + tilt, 0, 'YXZ'));
  const tq2 = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), d.rotation.y).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI - 0.25, sg * 0.15 + tilt, 0)));
  h.quaternion.copy(pq.invert().multiply(tq2)); d.updateMatrixWorld(true); }
const handC = (d) => wpos(d.userData.hands[0], [0, -0.105, 0]);
function handCam(d, k, dist = 0.33, side = 0.02, up = 0.02, fov = 34) { const h = handC(d); const n = V(Math.sin(d.rotation.y), 0, Math.cos(d.rotation.y)); const sv = V(n.z, 0, -n.x);
  return { pos: h.clone().addScaledVector(n, dist - 0.03 * ease(k)).addScaledVector(sv, side).add(V(0, up, 0)), target: h, fov, shadow: 2 }; }
const tip = (d, i) => wpos(d.userData.nailTips[i]);
// Nagelschere: zwei Klingen am Gelenk, Griffe als Ringe; open(0..1)
const scissors = prop((() => { const g = new THREE.Group(); const st = M({ color: 0xd8dce2, metalness: 0.95, roughness: 0.18 }), pk = M({ color: 0xe86aa0, roughness: 0.4 }); g.userData.bl = [];
  for (const sx of [-1, 1]) { const b = new THREE.Group(); g.add(b); const bl = box(0.006, 0.05, 0.002, st, 0, 0.026, 0, 0.001); bl.rotation.z = sx * 0.04; b.add(bl); const sh = box(0.005, 0.035, 0.003, st, 0, -0.018, 0); b.add(sh);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.003, 8, 18), pk); ring.position.set(sx * 0.01, -0.045, 0); b.add(ring); g.userData.bl.push(b); }
  g.add(sphere(0.003, st, 0, 0, 0.002, 8)); g.userData.open = (a) => { g.userData.bl.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * 0.28 * a; }); }; return g; })());
const bottle = prop(polish(PINK)); bottle.scale.setScalar(1.6);
const brushP = prop((() => { const g = new THREE.Group(); g.add(cyl(0.0022, 0.0022, 0.05, M({ color: 0x111111 }), 0, 0.025, 0, 6)); g.add(box(0.005, 0.009, 0.002, new THREE.MeshPhysicalMaterial({ color: PINK, roughness: 0.15, clearcoat: 1 }), 0, -0.002, 0, 0.001)); return g; })());
const uvL = prop((() => { const g = new THREE.Group(); const w = M({ color: 0xfaf8f6, roughness: 0.35 }); g.add(box(0.36, 0.016, 0.24, w, 0, 0.13, 0, 0.008)); for (const sx of [-1, 1]) g.add(box(0.016, 0.13, 0.24, w, sx * 0.172, 0.065, 0, 0.006));
  g.add(box(0.33, 0.006, 0.2, new THREE.MeshStandardMaterial({ color: 0xc8a0ff, emissive: 0xa060ff, emissiveIntensity: 2.2 }), 0, 0.12, 0)); g.add(box(0.34, 0.008, 0.24, M({ color: 0xf2c6d4, roughness: 0.8 }), 0, 0.004, 0));
  const btn = box(0.04, 0.008, 0.03, M({ color: 0xe86aa0 }), 0.1, 0.14, 0.06); g.add(btn); const lbl = box(0.08, 0.002, 0.02, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x8ad0ff, emissiveIntensity: 1 }), -0.06, 0.139, 0.07); g.add(lbl); return g; })()); const uvGlow = new THREE.PointLight(0xb070ff, 0, 0.9, 2); uvL.add(uvGlow); uvGlow.position.set(0, 0.04, 0);
const file = prop(nailFile());
const pawPrints = prop((() => { const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color: PINK, roughness: 0.2, clearcoat: 0.8, polygonOffset: true, polygonOffsetFactor: -2 });
  for (let i = 0; i < 6; i++) { const p = new THREE.Group(); p.position.set((i % 2 ? 0.05 : -0.05), 0, i * 0.11); g.add(p); const pad = new THREE.Mesh(new THREE.CircleGeometry(0.018, 16), m); pad.rotation.x = -Math.PI / 2; p.add(pad);
    for (let j = 0; j < 4; j++) { const t2 = new THREE.Mesh(new THREE.CircleGeometry(0.007, 10), m); t2.rotation.x = -Math.PI / 2; t2.position.set(-0.018 + j * 0.012, 0, 0.022 + (j % 3 ? 0.004 : 0)); p.add(t2); } } return g; })());

// ---------- Schreibtisch (Stuhl wie F9 SH28) ----------
const DRY = Math.PI + 0.5, DESK = [1.0 + 0.2 * Math.sin(DRY), 0, -0.78 + 0.2 * Math.cos(DRY)];
function atDesk(d, t, face = 'neutral') { const CH = (Z.A || Z).chair; if (CH) CH.rotation.y = 0.5 + Math.PI; const x = place(d, DESK, DRY, { sit: true, seatH: 0.5, typing: true }, face, t); return x; }
onHide.push(() => { const CH = (Z.A || Z).chair; if (CH) CH.rotation.y = 0.5; });
function deskCam(d, k, dist = 0.85, up = 0.4, fwd = 0.1, tUp = 0.12, fov = 48) { const m = handsMid(d); const n = V(Math.sin(DRY), 0, Math.cos(DRY)); const sv = V(-n.z, 0, n.x);   // Seite zum Zimmer hin
  return { pos: m.clone().addScaledVector(sv, dist - 0.06 * ease(k)).addScaledVector(n, fwd).add(V(0, up, 0)), target: m.clone().add(V(0, tUp, 0)), fov, shadow: 3 }; }
const handsMid = d => { const a = wpos(d.userData.hands[0], [0, -0.06, 0]), b = wpos(d.userData.hands[1], [0, -0.06, 0]); return a.add(b).multiplyScalar(0.5); };

// ---------- Nagelstudio „Glitzerhand“ (x = 1250) ----------
const NS = buildLaden(E, 'nagel', LX.nagel); const NX = LX.nagel;
const LADEN = { ...L.SHOP, exp: 0.92 };
const STREET = { ...L.STREET, exp: 0.86 };
const NA = (x, y, z) => V(NX + x, y, z);
const camN = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => cam([NX + p0[0], p0[1], p0[2]], [NX + p1[0], p1[1], p1[2]], [NX + t0[0], t0[1], t0[2]], [NX + t1[0], t1[1], t1[2]], k, fov, shadow);
const TX = -0.9, TZ = -0.5;   // Tisch 1 (lokal)
const des = person({ ...NEBEN, hautfarbe: 0.5, oberteil: 'tshirt', shirtFarbe: '#2a2a3a', brille: 'keine', bauch: 0.05, frisur: 'ohne' }); addHaare(des, { stil: 'offen', farbe: 0x1a1210 });
{ const lip = des.userData.lipU?.material; if (lip) lip.color.set(0xc83a6a); }
function desAt(t, face = 'smug') { const d = place(des, [NX + TX, 0, TZ - 0.62], 0, { sit: true, seatH: 0.54 }, face, t); const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-1.15, 0, (i ? -1 : 1) * 0.15); U.elbows[i].rotation.set(-0.5, 0, 0); }); d.updateMatrixWorld(true); return d; }
function clientAt(d, t, face = 'neutral') { const x = place(d, [NX + TX, 0, TZ + 0.62], Math.PI, { sit: true, seatH: 0.54 }, face, t); const U = x.userData; U.arms.forEach((a, i) => { a.rotation.set(-1.15, 0, (i ? -1 : 1) * 0.15); U.elbows[i].rotation.set(-0.5, 0, 0); }); x.updateMatrixWorld(true); return x; }

// ---------- 2D-Helfer ----------
const stamp = (t, word, t0) => x => HUD.fixStamp(x, s, W, H, word, clamp((t - t0) / 1.0));
const tag13 = (t, t0 = 0) => x => HUD.badge(x, s, 'TAG 13', since(t, t0, 0.2), HUD.COL.gruen);
function flashback12(t) { return x => { HUD.badge(x, s, '⏪ VOR 12 TAGEN · 03:12', 1, HUD.COL.lila); x.fillStyle = 'rgba(60,40,90,0.12)'; x.fillRect(0, 0, W, H); }; }
const CLEANR = (licht = 'tag') => R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: licht === 'tag' ? 1 : 0.2, licht });
const DAY = { ...L.DAYROOM, exp: 1.04 };
const ROOMSTAND = [0.15, 0, 0.35];
const norm = w => w.toLowerCase().replace(/[^a-zäöüßé-]/g, '');
const Ws = (i, word) => { const w = K.SN[i].words.find(w => norm(w.w) === word); return w ? w.start : K.SN[i].start; };
const counterY = (x, a, b, k, y) => K.counter(x, a, b, k, y);

// ---------- Abstimmung 7: FRISUR vs PARFUM ----------
const clipP = new THREE.Group(); { const c = hairClip(0xe86aa0); c.scale.setScalar(3.2); c.rotation.set(0.3, 0, 0.5); clipP.add(c); const bow = new THREE.Group(); const bm = M({ color: 0xff6aa8, roughness: 0.5 }); for (const sx of [-1, 1]) { const l = sphere(0.04, bm, sx * 0.045, 0, 0, 12); l.scale.set(1.2, 0.8, 0.5); bow.add(l); } bow.add(sphere(0.018, bm, 0, 0, 0.01, 10)); bow.position.set(0, 0.07, 0); clipP.add(bow); clipP.position.set(0, -0.08, 0.08); }
const flacP = new THREE.Group(); { const f = flacon(0xf2b8d6); f.scale.setScalar(2.2); flacP.add(f); flacP.position.set(0, -0.1, 0.08); }
const VS = K.voteSet(LENA_NAEGEL, clipP, flacP, ['#d0508a', '#8a5aa8']); [VS.L, VS.R].forEach(d => { addLena(d, { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); d.userData.head.add(goldGlasses()); addMakeup(d); d.userData.makeupSet('schoen'); d.userData.slim(true); addKleid(d, { art: 'ball' }); addNails(d, 'gel'); });
const VOPTS = [{ wort: 'FRISUR', zeile: 'Haare für den Ball machen.' }, { wort: 'PARFUM', zeile: 'Den perfekten Duft finden.' }];
const dress = prop(hangDress(0x1e2a6a));

// ---------- Shots (33 Sätze) ----------
const SH = [];
// 0–3 Intro (vorher): will Nägel zeigen – keine mehr da – beim Zocken abgekaut
SH[0] = [(k, t) => { CLEANR(); const d = place(leA, ROOMSTAND, -0.1, {}, 'smug', t); hipsHands(d); K.glitter(d, t, 0.1);
  return { c: cam([0.25, 1.3, 3.3], [0.22, 1.28, 2.95], [0.12, 1.0, 0.35], [0.12, 1.05, 0.35], k, 48, 5), mode: DAY, draw: tag13(t) }; }];
SH[1] = [(k, t) => { CLEANR(); const d = place(leA, ROOMSTAND, 0, {}, 'grin', t); showHand(d, 0, 0, -1.3); const h = handC(d);
  return { c: { pos: h.clone().add(V(0.1 - 0.03 * ease(k), 0.1, 1.15 - 0.12 * ease(k))), target: h.clone().add(V(-0.05, 0.1, 0)), fov: 42, shadow: 3 }, mode: DAY, draw: x => { tag13(t)(x); bigLabel(x, '💅 TADAAA!', [540, 330], since(t, Ws(1, 'zeigen') - 0.1, 0.25), '#ff8ac8'); } }; }];
SH[2] = [(k, t) => { CLEANR(); const d = place(leA, ROOMSTAND, 0, {}, 'shock', t); showHand(d);
  return { c: handCam(d, k, 0.3, 0.02, 0.02), mode: DAY, draw: x => { tag13(t)(x); HUD.arrowLabel(x, s, 'NÄGEL? 🔍', proj(tip(d, 1)), [760, 470], since(t, S(2) + 0.1, 0.25)); bigLabel(x, '0 MM', [540, 1580], since(t, Ws(2, 'da') - 0.2, 0.2), '#ff4d4d'); } }; }];
SH[3] = [(k, t) => { R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 0, licht: 'nacht' }); const d = atDesk(leA, t, 'angst'); const U = d.userData; U.arms[1].rotation.set(-1.42, 0.24, 0.71); U.elbows[1].rotation.set(-1.76, -0.71, 0); U.arms[1].rotation.x += 0.04 * Math.sin(t * 18); d.updateMatrixWorld(true);
  const h = head(d, 0.05); const h0 = head(d, 0.0); return { c: { pos: V(0.02 + 0.08 * ease(k), 1.47, -1.72 + 0.1 * ease(k)), target: h0, fov: 46, shadow: 3 }, mode: NIGHT, draw: x => { HUD.arrowLabel(x, s, 'KNABBER 😬', proj(wpos(U.hands[1], [0, -0.08, 0])), [300, 470], since(t, Ws(3, 'abgekaut') - 0.25, 0.25)); bigLabel(x, '🎮 NOCH EINE RUNDE', [540, 1580], since(t, Ws(3, 'zocken') - 0.15, 0.2), '#ffd43b', undefined, 46); } }; }];
// 4–6 Rückblende + Problem (wie F9)
SH[4] = [(k, t) => { R(); const d = sitBed(t, 'smug'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 1.6, h.y + 0.08, h.z + 0.7], [h.x + 1.3, h.y + 0.05, h.z + 0.55], [h.x, h.y - 0.22, h.z], [h.x, h.y - 0.2, h.z], k, 46, 4), mode: NIGHT, draw: flashback12(t) }; },
  (k, t) => { R(); phoneOnBed(); const kk = clamp(k / 0.62); const p0 = V(-0.45, 0, -0.1), p1 = V(PH_BED.x + 0.02, PH_BED.y - 0.005, PH_BED.z + 0.02); cat.visible = true; cat.position.lerpVectors(p0, p1, ease(kk)); cat.position.y += Math.sin(kk * Math.PI) * 0.45; cat.rotation.set(0, -Math.PI / 2, 0); cat.userData.pose(kk < 1 ? 'walk' : 'stand', t);
    if (kk >= 1) { const sq = Math.max(0, 1 - (k - 0.62) / 0.15); cat.scale.set(1 + 0.1 * sq, 1 - 0.15 * sq, 1 + 0.1 * sq); } else cat.scale.setScalar(1);
    return { c: cam([-0.95, 0.95, 1.2], [-1.0, 0.92, 1.1], [-1.0, 0.55, -0.12], [-1.15, 0.6, -0.12], k, 54, 4), mode: NIGHT, draw: x => { flashback12(t)(x); if (k > 0.64) bigLabel(x, '*PLOPP* ✓ GESENDET', [540, 520], clamp((k - 0.64) / 0.12), '#ffd43b'); } }; },
  (k, t) => { R(); const d = sitBed(t, 'shock'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 0.8, h.y, h.z + 0.3], [h.x + 0.7, h.y, h.z + 0.26], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: NIGHT,
    draw: x => { dim(0.45)(x); phoneUI(x, 1, { msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊', k: clamp(k * 2.5) }], t }); flashback12(t)(x); } }; }];
SH[5] = [(k, t) => { R(); const d = lena(ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.7], [h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: flashback12(t) }; }];
SH[6] = [(k, t) => { R(); const d = lena(ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.02, h.z + 1.05], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.06, h.z], k, 42, 3), mode: NIGHT,
    draw: x => { HUD.arrowLabel(x, s, 'KAPUZE SEIT KLASSE 7', proj(wpos(d.userData.head, [0.13, 0.36, 0])), [700, 420], since(t, Ws(6, 'kapuze'), 0.25) * (t < Ws(6, 'ball') - 0.2 ? 1 : 0)); ballPanel(x, 2, clamp((t - Ws(6, 'ball') + 0.1) / 1.8), { y: 330 }); } }; }];
// 7–9 Und jetzt das, was knapp verloren hat: Nägel.
const KO = t => K.KOMM(t, S(7) + 0.2, 'mia.nails', 'NÄGEL!! ich seh nur noch fingerkuppen 😭💅', '2.417', '· Folge 11');
SH[7] = [(k, t) => { CLEANR(); place(leA, ROOMSTAND, -0.15, {}, 'neutral', t); return { c: cam([0.05, 1.55, 3.2], [0.07, 1.55, 3.0], [0.12, 1.6, 0.3], [0.12, 1.6, 0.3], k, 48, 5), mode: DAY, draw: x => { KO(t)(x); tag13(t, S(7))(x); } }; }];
SH[8] = [(k, t) => { CLEANR(); const d = place(leA, ROOMSTAND, 0.0, {}, 'shock', t); return { c: faceCam(d, k, 1.2, 1.0, 0.0, 0.0, 40, 0.1), mode: DAY, draw: x => { tag13(t, S(7))(x); bigLabel(x, '💅 NÄGEL', [540, 430], since(t, S(8) - 0.05, 0.25), '#ff8ac8'); } }; }];
SH[9] = [(k, t) => { CLEANR(); const d = place(leA, ROOMSTAND, 0, {}, 'sad', t); showHand(d);
  return { c: handCam(d, k, 0.27, -0.03, 0.03), mode: DAY, draw: x => { HUD.arrowLabel(x, s, 'KURZ', proj(tip(d, 3)), [300, 470], since(t, Ws(9, 'kurz') - 0.1, 0.25)); HUD.arrowLabel(x, s, 'ZACKIG ⚡', proj(tip(d, 0)), [780, 470], since(t, Ws(9, 'zackig') - 0.1, 0.25));
    HUD.arrowLabel(x, s, 'SCHWARZE RÄNDER 🖤', proj(tip(d, 1)), [540, 1560], since(t, Ws(9, 'schwarze') - 0.1, 0.25)); } }; }];
// 10–13 Verbesserung 1: selber schneiden – Nagelschere – Brösel flüchtet unters Bett
SH[10] = [(k, t) => { CLEANR(); const d = sitAt(leA, t, 'smug'); holdUp(d, scissors, [0, -0.07, 0.03], [0, 0, 0.3], [-1.9, 0, 0.4], -0.8, 1); scissors.scale.setScalar(2.4); scissors.userData.open(0.5 + 0.5 * Math.sin(t * 9));
  const h = head(d); return { c: cam([h.x + 1.5, h.y - 0.05, h.z + 0.65], [h.x + 1.3, h.y - 0.05, h.z + 0.55], [h.x, h.y - 0.2, h.z], [h.x, h.y - 0.2, h.z], k, 46, 4), mode: DAY, draw: x => bigLabel(x, 'VERBESSERUNG #1 ✂️', [540, 400], since(t, S(10) + 0.05, 0.25), '#ffd43b') }; }];
function scissorAt(d, f, a) { E.scene.add(scissors); scissors.visible = true; scissors.scale.setScalar(0.6); const p = tip(d, f); const h = handC(d); scissors.position.copy(p).add(V(0.0, 0.035, 0.04)); scissors.rotation.set(0.2, d.rotation.y, 0.6); scissors.userData.open(a); scissors.updateMatrixWorld(true); }
SH[11] = [(k, t) => { CLEANR(); const d = place(leA, ROOMSTAND, 0, {}, 'angst', t); showHand(d); scissorAt(d, 1, 0.5 + 0.5 * Math.cos(t * 7));
  return { c: handCam(d, k, 0.3, 0.04, 0.03), mode: DAY, draw: x => bigLabel(x, 'SELBER ✂️', [540, 400], since(t, Ws(11, 'selber') - 0.05, 0.2), '#ffd43b') }; }];
SH[12] = [(k, t) => { CLEANR(); const d = place(leA, ROOMSTAND, 0, {}, 'angst', t); showHand(d); scissorAt(d, 2, 0.6); K.glint;
  return { c: handCam(d, k, 0.3, 0.07, 0.02, 34), mode: DAY, draw: x => { K.glint(x, proj(wpos(scissors, [0, 0.04, 0])), 0.3 + t * 0.6, 44); HUD.arrowLabel(x, s, 'NAGELSCHERE ✂️', proj(wpos(scissors, [0, 0.03, 0])), [760, 1560], since(t, Ws(12, 'nagelschere') - 0.15, 0.25)); } }; }];
SH[13] = [(k, t) => { CLEANR(); const tk = Ws(13, 'knackt') - 0.05; const tb = Ws(13, 'bett') - 0.2; const run = ease(clamp((t - tk - 0.1) / Math.max(0.6, tb + 0.4 - tk)));
  const snip = [tk, tk + 0.5, tk + 1.0].some(a => t > a && t < a + 0.12); const d = sitAt(leA, t, snip ? 'shock' : 'angst'); holdUp(d, scissors, [0, -0.07, 0.03], [0, 0, 0.3], [-1.3, 0, 0.3], -1.2, 1); scissors.scale.setScalar(2.0); scissors.userData.open(snip ? 0 : 0.7);
  const c = catAt([-0.25 - 0.95 * run, 0, 0.35 + 0.3 * run], run > 0 && run < 1 ? -Math.PI / 2 - 0.3 : 0.6, run > 0 && run < 1 ? 'walk' : (run >= 1 ? 'lie' : 'sit'), t * 2.2, run > 0); if (run >= 1) c.visible = false;
  return { c: cam([0.7, 1.15, 2.3], [0.62, 1.12, 2.15], [-0.75, 0.6, 0.0], [-0.8, 0.55, 0.05], k, 54, 4), mode: DAY,
    draw: x => { [tk, tk + 0.5, tk + 1.0].forEach((a, i) => bubble(x, 'KNACK! 💥', [[320, 380], [700, 460], [440, 560]][i], since(t, a, 0.15) * (t < a + 0.8 ? 1 : 0), 60)); HUD.arrowLabel(x, s, 'BRÖSEL 🙀', proj(V(-1.0, 0.3, 0.75)), [760, 1560], since(t, tb, 0.25)); stamp(t, 'SCHNEIDEN', S(14) - 1.0)(x); } }; }];
// 14–21 Verbesserung 2: selber lackieren – Pink – halb auf den Fingern – UV-Lampe – Brösel springt drauf – verschmiert – pinke Pfoten
function deskProps(d, withBottle = true) { const m = handsMid(d); if (withBottle) { E.scene.add(bottle); bottle.visible = true; bottle.position.copy(m).add(V(0.17, -0.03, 0.06)); bottle.position.y = 0.76; bottle.rotation.set(0, 0, 0); bottle.updateMatrixWorld(true); } return m; }
SH[14] = [(k, t) => { CLEANR(); const d = atDesk(leG, t, 'smug'); deskProps(d); const m = handsMid(d);
  return { c: { pos: V(-0.08 + 0.06 * ease(k), 1.55, -1.85 + 0.08 * ease(k)), target: m.clone().add(V(0, 0.3, 0)), fov: 52, shadow: 3 }, mode: DAY, draw: x => bigLabel(x, 'VERBESSERUNG #2 💅', [540, 400], since(t, S(14) + 0.05, 0.25), '#ffd43b') }; }];
function brushAt(d, f, k) { E.scene.add(brushP); brushP.visible = true; const p = tip(d, f); brushP.position.copy(p).add(V(0.005 * Math.sin(k * 20), 0.03, 0.012)); brushP.rotation.set(0.5, 0, -0.3); brushP.scale.setScalar(0.8); brushP.updateMatrixWorld(true); }
SH[15] = [(k, t) => { CLEANR(); const d = place(leL, ROOMSTAND, 0, {}, 'neutral', t); showHand(d); brushAt(d, 1, t);
  return { c: handCam(d, k, 0.28, 0.03, 0.03), mode: DAY, draw: x => bigLabel(x, 'SELBER 🖌️', [540, 400], since(t, Ws(15, 'selber') - 0.05, 0.2), '#ffd43b') }; }];
SH[16] = [(k, t) => { CLEANR(); E.scene.add(bottle); bottle.visible = true; bottle.position.set(0.15, 0.002, 1.2); bottle.rotation.set(0, 0.3 + 0.4 * k, 0); bottle.scale.setScalar(2.2); bottle.updateMatrixWorld(true); const p = V(0.15, 0.07, 1.2);
  return { c: { pos: p.clone().add(V(0.05, 0.05, 0.32 - 0.04 * ease(k))), target: p, fov: 40, shadow: 2 }, mode: DAY, draw: x => { K.glint(x, proj(V(0.17, 0.1, 1.24)), 0.3 + t * 0.6, 50); bigLabel(x, 'PINK 💗', [540, 420], since(t, S(16) - 0.05, 0.2), '#ff8ac8', undefined, 70); } }; }];
SH[17] = [(k, t) => { CLEANR(); const d = place(leL, ROOMSTAND, 0, {}, 'sad', t); showHand(d);
  return { c: handCam(d, k, 0.29, -0.02, 0.0), mode: DAY, draw: x => { HUD.arrowLabel(x, s, '50 % NAGEL', proj(tip(d, 2)), [760, 470], since(t, Ws(17, 'nagel') - 0.15, 0.25)); HUD.arrowLabel(x, s, '50 % FINGER', proj(wpos(d.userData.nailTips[1].parent, [0, -0.03, -0.01])), [300, 1560], since(t, Ws(17, 'fingern') - 0.2, 0.25)); } }; }];
window.uvOn = uvOn; function uvArms(d) { const U = d.userData; U.arms.forEach((ar, i) => { const sg = i ? -1 : 1; ar.rotation.set(-0.6, sg * -0.99, sg * 0.27); U.elbows[i].rotation.set(-1.02, sg * 0.44, 0); }); d.updateMatrixWorld(true); }
function uvOn(d, glow = 1) { uvArms(d); const m = handsMid(d); E.scene.add(uvL); uvL.visible = true; uvL.position.set(m.x, 0.765, m.z); uvL.rotation.set(0, DRY, 0); uvL.scale.setScalar(1.0); uvGlow.intensity = 0.45 * glow; uvL.updateMatrixWorld(true); return m; }
SH[18] = [(k, t) => { CLEANR(); const d = atDesk(leL, t, 'smug'); const m = uvOn(d); deskProps(d);
  return { c: { pos: V(-0.08 + 0.06 * ease(k), 1.55, -1.85 + 0.08 * ease(k)), target: m.clone().add(V(0, 0.3, 0)), fov: 52, shadow: 3 }, mode: DAY, draw: x => HUD.arrowLabel(x, s, 'UV-LAMPE 💜', proj(m.clone().add(V(0, 0.12, 0))), [760, 1560], since(t, Ws(18, 'uv-lampe') - 0.15, 0.25)) }; }];
SH[19] = [(k, t) => { CLEANR(); const tj = Ws(19, 'springt') - 0.1; const j = ease(clamp((t - tj) / 0.45)); const d = atDesk(leL, t, j > 0.5 ? 'shock' : 'neutral'); const m = uvOn(d); deskProps(d);
  const p0 = V(m.x - 0.75, 0, m.z - 0.1), p1 = V(m.x, 0.91, m.z); const cp = p0.clone().lerp(p1, j); cp.y += Math.sin(j * Math.PI) * 0.35; const c = catAt([cp.x, cp.y, cp.z], Math.PI / 2, j > 0 && j < 1 ? 'walk' : (j >= 1 ? 'stand' : 'sit'), t, false);
  if (j >= 1) { const sq = Math.max(0, 1 - (t - tj - 0.45) / 0.2); c.scale.set(1 + 0.12 * sq, 1 - 0.18 * sq, 1 + 0.12 * sq); c.updateMatrixWorld(true); }
  return { c: { pos: V(-0.35, 1.6, -1.75), target: m.clone().add(V(-0.1, 0.25, 0)), fov: 56, shadow: 3 }, mode: DAY, draw: x => { bubble(x, 'SPIEL?! 😺', [540, 420], since(t, Ws(19, 'spiel') - 0.1, 0.2) * (t < tj ? 1 : 0), 60); bubble(x, 'PLATSCH! 💥', [540, 420], since(t, tj + 0.4, 0.15), 60); } }; }];
SH[20] = [(k, t) => { CLEANR(); const d = place(leV, ROOMSTAND, 0, {}, 'shock', t); showHand(d);
  return { c: handCam(d, k, 0.3, 0.0, 0.02), mode: DAY, draw: x => counterY(x, 'VERSCHMIERT', '10 / 10', since(t, Ws(20, 'zehn') - 0.1, 0.2), 470) }; }];
SH[21] = [(k, t) => { CLEANR(); E.scene.add(pawPrints); pawPrints.visible = true; pawPrints.position.set(0.62, 0.004, 0.05); pawPrints.rotation.y = 0.25; pawPrints.updateMatrixWorld(true);
  const c = catAt([0.78 + 0.05 * k, 0, 0.72 + 0.22 * k], 0.25, 'walk', t, false, cat2); const p = V(0.85, 0.08, 1.12);
  return { c: { pos: V(0.95, 0.5, 2.05 - 0.05 * ease(k)), target: V(0.78, 0.12, 0.75), fov: 44, shadow: 2 }, mode: DAY, draw: x => { HUD.arrowLabel(x, s, 'PINKE PFOTEN 🐾', proj(wpos(c.userData.legs[0], [0, -0.1, 0])), [300, 470], since(t, Ws(21, 'pfoten') - 0.25, 0.25)); stamp(t, 'LACKIEREN', S(22) - 1.0)(x); } }; }];
// 22–27 Verbesserung 3: das Nagelstudio
SH[22] = [(k, t) => { hideAll(); const d = place(leV, [NX - 3.6 + 1.5 * k, 0.12, 3.9], Math.PI / 2 - 0.1, { walk: t * 7, amp: 0.45 }, 'neutral', t); const lp = d.position;
  return { c: { pos: NA(0.6, 1.45, 4.75), target: V(lp.x, 1.2, lp.z), fov: 46, shadow: 6 }, mode: STREET, draw: x => bigLabel(x, 'VERBESSERUNG #3 ✨', [540, 400], since(t, S(22) + 0.05, 0.25), '#ffd43b') }; }];
SH[23] = [(k, t) => { hideAll(); place(leV, [NX - 0.2 + 0.7 * k, 0.12, 3.7], Math.PI / 2 - 0.25, { walk: t * 7, amp: 0.4 }, 'grin', t); return { c: camN([2.6, 1.5, 7.6], [2.4, 1.55, 7.3], [0.3, 2.2, 2.4], [0.3, 2.25, 2.4], k, 58, 7), mode: STREET,
  draw: x => HUD.arrowLabel(x, s, 'GLITZERHAND 💅', proj(NA(0.3, 3.0, 2.5)), [540, 470], since(t, Ws(23, 'nagelstudio') - 0.15, 0.25)) }; }];
function fileAt(d, f, t) { E.scene.add(file); file.visible = true; const p = tip(d, f); file.position.copy(p).add(V(0.012 * Math.sin(t * 22), 0.012, 0.012)); file.rotation.set(0.4, d.rotation.y, 1.4); file.scale.setScalar(0.5); file.updateMatrixWorld(true); }
const T24 = [
  (k, t) => { hideAll(); const d = clientAt(leV, t, 'neutral'); const o = desAt(t, 'smug'); const fh = wpos(o.userData.hands[0]); E.scene.add(file); file.visible = true; file.position.copy(fh).add(V(0.02 * Math.sin(t * 20), 0.03, 0.08)); file.rotation.set(1.2, 0, 0.3); file.scale.setScalar(1.4); file.updateMatrixWorld(true);
    return { c: camN([1.75, 1.6, 1.0], [1.6, 1.58, 0.9], [TX, 0.85, TZ], [TX, 0.85, TZ], k, 48, 4), mode: LADEN, draw: x => HUD.arrowLabel(x, s, 'FEILT', proj(file.position), [760, 470], 1) }; },
  (k, t) => { hideAll(); const d = place(leG, [NX + 1.0, 0, 1.2], 0.2, {}, 'neutral', t); showHand(d); fileAt(d, 2, t);
    return { c: handCam(d, k, 0.3, 0.03, 0.02), mode: LADEN, draw: x => HUD.arrowLabel(x, s, 'FORMT', proj(tip(d, 2)), [300, 470], 1) }; },
  (k, t) => { hideAll(); const d = place(leN, [NX + 1.0, 0, 1.2], 0.2, {}, 'grin', t); showHand(d);
    return { c: handCam(d, k, 0.32, 0.0, 0.02), mode: LADEN, draw: x => { K.glint(x, proj(tip(d, 2)), 0.3 + t * 0.6, 40); HUD.arrowLabel(x, s, 'GELNÄGEL ✨', proj(tip(d, 1)), [760, 470], 1); } }; }];
SH[24] = [(k, t) => { const b1 = Ws(24, 'formt') - 0.1, b2 = Ws(24, 'gelnägel') - 0.15, a = S(24) - 0.04, e = S(25) - 0.04; const j = t < b1 ? 0 : t < b2 ? 1 : 2; const [sa, sb] = [[a, b1], [b1, b2], [b2, e]][j]; return T24[j](clamp((t - sa) / (sb - sa)), t); }];
SH[25] = [(k, t) => { hideAll(); const d = place(leN, [NX + 1.0, 0, 1.2], 0.2, {}, 'grin', t); showHand(d);
  return { c: handCam(d, k, 0.26, -0.02, 0.02, 34), mode: LADEN, draw: x => { HUD.arrowLabel(x, s, 'ROSÉ 🌸', proj(tip(d, 3)), [300, 470], since(t, S(25) - 0.05, 0.25)); HUD.arrowLabel(x, s, 'GLITZER ✨', proj(tip(d, 0)), [780, 1560], since(t, Ws(25, 'glitzer') - 0.15, 0.25));
    HUD.arrowLabel(x, s, 'HERZ ♥', proj(tip(d, 2)), [700, 400], since(t, Ws(25, 'herz') - 0.2, 0.25)); K.glint(x, proj(tip(d, 2)), 0.3 + t * 0.6, 36); } }; }];
function typePhone(d, t) { phoneInHand(d); phone.position.y += 0.0; const U = d.userData; U.hands.forEach((h, i) => { h.rotation.x += 0.12 * Math.max(0, Math.sin(t * 16 + i * 1.6)); }); d.updateMatrixWorld(true); phone.userData.glow.intensity = 0.3; }
{ const x = phone.userData.ctx; }
SH[26] = [(k, t) => { CLEANR(); const d = sitAt(leN, t, 'grin'); typePhone(d, t); catAt([-0.55, 0, 0.35], -1.9, 'sit', t, false); const m = handsMid(d);
  return { c: { pos: m.clone().add(V(0.95 - 0.06 * ease(k), 0.3, 0.45)), target: m.clone().add(V(-0.05, 0.12, 0)), fov: 42, shadow: 3 }, mode: DAY, draw: x => HUD.arrowLabel(x, s, 'LANGE NÄGEL 💅', proj(m), [760, 1560], since(t, Ws(26, 'langen') - 0.15, 0.25)) }; }];
SH[27] = [(k, t) => { CLEANR(); const d = sitAt(leN, t, 'grin'); typePhone(d, t); const c = catAt([-0.55, 0, 0.35], -1.9, 'sit', t, false); c.userData.head.rotation.z = 0.35 * Math.sin(t * 6); c.updateMatrixWorld(true); const h = head(d);
  return { c: cam([h.x + 1.5, h.y - 0.1, h.z + 0.9], [h.x + 1.35, h.y - 0.1, h.z + 0.8], [h.x + 0.3, h.y - 0.45, h.z + 0.25], [h.x + 0.3, h.y - 0.45, h.z + 0.25], k, 50, 4), mode: DAY,
    draw: x => { ['TOCK', 'TOCK', 'TOCK 🐦'].forEach((w, i) => bubble(x, w, [[300, 420], [560, 360], [800, 470]][i], since(t, Ws(27, 'klingt') + i * 0.25, 0.15), 54)); stamp(t, 'NAGELSTUDIO', S(28) - 1.0)(x); } }; }];
// 28 Vorher/Nachher-Wisch (Hand) + Regler 91 → 94
let vnA = null, vnB = null, VNC = null;
function vnShots() { if (vnA) return; CLEANR(); let d = place(leA, ROOMSTAND, 0, {}, 'neutral', 0); showHand(d); VNC = handCam(d, 1, 0.34, 0.0, 0.02, 36); vnA = K.shot(VNC, DAY); hideAll();
  CLEANR(); d = place(leN, ROOMSTAND, 0, {}, 'grin', 0); showHand(d); vnB = K.shot(VNC, DAY); hideAll(); }
SH[28] = [(k, t) => { vnShots(); CLEANR(); const d = place(leN, ROOMSTAND, 0, {}, 'grin', t); showHand(d); const wk = clamp((t - Ws(28, 'nachher') + 0.15) / 0.35);
    return { c: VNC, mode: DAY, draw: x => { x.drawImage(vnA, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(vnB, 0, 0); x.restore(); x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } HUD.badge(x, s, wk < 0.5 ? 'VORHER' : 'NACHHER', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); } }; },
  (k, t) => { CLEANR(); const d = place(leN, ROOMSTAND, -0.12, {}, 'grin', t); hipsHands(d); K.glitter(d, t, 0.14); return { c: cam([-0.05, 1.25, 3.8], [-0.05, 1.25, 3.6], [0.1, 0.92, 0.3], [0.1, 0.92, 0.3], k, 48, 5), mode: DAY, draw: x => HUD.chadMeter(x, s, 91, 94, clamp(k * 1.1), { y: 330, titel: 'STAND NACH TAG 13', links: 'HOODIE-GOBLIN', rechts: 'BALLKÖNIGIN', emos: ['🧌', '😬', '🙂', '👑'] }) }; }];
// 29 Überleitung: finale Vorbereitungen (Ballkleid am Schrank, noch 2 Tage)
SH[29] = [(k, t) => { CLEANR(); E.scene.add(dress); dress.visible = true; dress.position.set(0.95, 1.75, 0.05); dress.rotation.set(0, -0.5, 0); dress.updateMatrixWorld(true); const d = place(leN, [0.25, 0, 0.55], 0.9, {}, 'grin', t); hipsHands(d);
  return { c: cam([0.0, 1.35, 3.6], [0.02, 1.33, 3.4], [0.55, 1.05, 0.3], [0.55, 1.05, 0.3], k, 50, 5), mode: DAY, draw: x => { bigLabel(x, 'FINALE VORBEREITUNGEN 🎀', [540, 1580], since(t, Ws(29, 'finalen') - 0.15, 0.25), '#ffd43b', undefined, 46); ballPanel(x, 2, clamp((t - Ws(29, 'ball') + 0.05) / 1.4), { y: 330 }); } }; }];
// 30–32 Abstimmung FRISUR / PARFUM mit Hervorhebung
const VSD = (side, a) => x => { if (a <= 0) return; x.save(); x.fillStyle = `rgba(12,12,18,${0.58 * a})`; x.fillRect(side ? W / 2 : 0, 0, W / 2, H); x.restore(); };
const voteF = (p0, p1, mode) => (k, t) => { hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i));
  const aL = mode === 0 ? since(t, S(30) - 0.04, 0.2) : 0, aR = mode === 1 ? since(t, S(31) - 0.04, 0.2) : 0; VS.L.scale.setScalar(mode === 0 ? 1.05 : 1); VS.R.scale.setScalar(mode === 1 ? 1.05 : 1); VS.L.userData.setFace(mode === 0 ? 'grin' : 'neutral'); VS.R.userData.setFace(mode === 1 ? 'grin' : 'neutral');
  return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: L.STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, titel: 'FINALE VORBEREITUNGEN', unter: 'LENA MACHT, WAS IHR WÄHLT →' }); VSD(1, aL)(x); VSD(0, aR)(x); } }; };
SH[30] = [voteF([-300, 1.0, 8.4], [-300, 1.0, 8.0], 0)]; SH[31] = [voteF([-300, 1.0, 8.0], [-300, 1.0, 7.7], 1)]; SH[32] = [voteF([-300, 1.0, 7.7], [-300, 1.0, 7.4], 2)];

K.finish(SH, { KEY: { lena: 'pink', nägel: 'pink', zeigen: 'gelb', keine: 'rot', zocken: 'rot', abgekaut: 'rot', kater: 'gelb', versehen: 'rot', schwarm: 'pink', jonas: 'blau', abiball: 'gelb', problem: 'rot', kapuze: 'rot', '12': 'gelb', '2': 'gelb', knapp: 'gelb', verloren: 'rot',
    kurz: 'rot', zackig: 'rot', schwarze: 'rot', 'chips-essen': 'gelb', verbesserung: 'gelb', '1': 'gruen', '3': 'gruen', schneiden: 'gelb', nagelschere: 'blau', knackt: 'rot', brösel: 'gelb', bett: 'lila', lackieren: 'pink', pink: 'pink', hälfte: 'gelb', fingern: 'rot', 'uv-lampe': 'lila', spiel: 'gelb', springt: 'rot', '10': 'rot', verschmiert: 'rot', pinke: 'pink', pfoten: 'pink',
    nagelstudio: 'pink', feilt: 'blau', formt: 'blau', gelnägel: 'pink', rosé: 'pink', glitzer: 'gelb', herz: 'pink', handy: 'blau', specht: 'gelb', vorher: 'rot', nachher: 'gruen', ball: 'gelb', haare: 'pink', parfum: 'lila', wort: 'gelb' },
  NUM: { zwölf: '12', zwei: '2', zehn: '10', eins: '1', drei: '3' }, CAPY: { 30: 0.62, 31: 0.62, 32: 0.62 } });
// Debug-Zugang für Prüfskripte (ohne Einfluss auf den Render)
window.DBG = { K, V, leA, leL, leN, leV, leG, cat, cat2, uvL, atDesk, handsMid, deskCam, sitAt, showHand, handCam, faceCam, CLEANR, R, DAY, NIGHT, wpos, head, place, hideAll, E,
  shot: async (fn) => { const r = fn(); const m = E.setMode('inside', r.mode); E.render(r.c, m); K.ox.clearRect(0, 0, W, H); K.ox.drawImage(E.renderer.domElement, 0, 0); if (r.draw) r.draw(K.ox); } };
