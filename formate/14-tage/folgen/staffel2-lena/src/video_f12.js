// Staffel 2 „Lena“ – Folge 12: MAKE-UP (Gewinner Abstimmung 6, Vorlauf → wie im Restplan). Intro (vorher): erstes Make-up nach Tutorial in 2×-Tempo → Clown. Timing f12/plan/timeline.json
// Neu ab F12: Drogerie „Röschen“ (laeden.js, LX.drogerie = 1050), Make-up (lena_outfit.js addMakeup: 'clown' | 'schoen' + U.slim(true) = schmaleres Gesicht, dezent – Nils 23.12.).
// Stand nach F12: LENA_MAKEUP = Stand nach F11 (Augenringe 0, gerade Haltung) + Make-up 'schoen' + slim (dauerhaft ab F12).
import { initSerie, L, NEBEN } from './serie.js';
import { glasses } from './optiker.js';
import { LENA_TAG1, addLena, makeCat, makePhone } from './lena.js';
import { addHaare } from './haare.js';
import { addKleid } from './kleid.js';
import { buildLaden, LX, makeupBag, hairClip, flacon } from './laeden.js';
import { addMakeup } from './lena_outfit.js';
import { panel, txt, rr, F } from './hud.js';
const K = await initSerie(12, { lena: true });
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
function faceCam(d, k, dist0, dist1, side = 0.0, up = 0.0, fov = 40, y = 0.15) { const m = wpos(d.userData.head, [0, y, 0.14]); const n = wpos(d.userData.head, [0, y, 1]).sub(wpos(d.userData.head, [0, y, 0])).normalize(); const sideV = V(n.z, 0, -n.x);
  const p0 = m.clone().addScaledVector(n, dist0).addScaledVector(sideV, side).add(V(0, up, 0)), p1 = m.clone().addScaledVector(n, dist1).addScaledVector(sideV, side * 0.9).add(V(0, up, 0)); return { pos: p0.lerp(p1, ease(k)), target: m.clone(), fov, shadow: 2 }; }
const catAt = (p, ry, pose = 'sit', t = 0, grumpy = false) => { cat.visible = true; cat.scale.setScalar(1); cat.position.set(...p); cat.rotation.set(0, ry, 0); cat.userData.pose(pose, t); for (const k of ['eye1', 'eye-1']) cat.userData[k] && cat.userData[k].scale.set(1, grumpy ? 0.45 : 1, 1); cat.updateMatrixWorld(true); return cat; };
function hipsHands(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(0.1, 0, (i ? -1 : 1) * 0.75); U.elbows[i].rotation.set(-1.5, (i ? 1 : -1) * 0.2, 0); }); d.updateMatrixWorld(true); }
function holdUp(d, o, p = [0, -0.07, 0.04], r = [0, 0, 0], arm = [-1.7, 0, 0.45], elb = -1.3, hand = 0) { d.userData.arms[hand].rotation.set(arm[0], arm[1], hand ? -arm[2] : arm[2]); d.userData.elbows[hand].rotation.set(elb, 0, 0); d.userData.hands[hand].add(o); o.position.set(...p); o.rotation.set(...r); o.visible = true; d.updateMatrixWorld(true); return o; }
// ---------- Stand ----------
function mkLena(st, gl = true) { const d = addLena(person(st), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); if (gl) d.userData.head.add(goldGlasses()); return d; }
const LENA_NEU = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0.29, stink: 0.35 };   // nach Folge 2
const LENA_GLATT = { ...LENA_NEU, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.75 };   // nach Folge 4
const LENA_WEISS = { ...LENA_GLATT, zaehne: 0, fliegen: 0, stink: 0.15 };                       // nach Folge 5
const LENA_BRILLE = { ...LENA_WEISS, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0.25 };   // nach Folge 6 (goldene Brille als Objekt), neue Haare
const LENA_BRAUEN = { ...LENA_BRILLE, schuhe: 'sneaker' };                                       // nach Folge 7 (+ zwei Brauen)
const LENA_KLEID = { ...LENA_BRAUEN, oberteil: 'tshirt', hose: 'boxer', flecken: 0, stink: 0 };   // nach Folge 8 (+ Ballkleid)
const LENA_SCHLAF = { ...LENA_BRAUEN, flecken: 0, stink: 0, augenringe: 0, buckel: 0, muede: 0.15 };           // nach Folge 11 (Heels F9, Walzer F10, ausgeschlafen + gerade F11), Alltag Hoodie
export const LENA_MAKEUP = { ...LENA_SCHLAF, blass: 0.2 };                                       // nach Folge 12 = + addMakeup 'schoen' + U.slim(true) (Grundierung: weniger blass)
const leC = mkLena(LENA_SCHLAF); addMakeup(leC); leC.userData.makeupSet('clown');                 // Clown (Opazität regelbar)
const leK = mkLena({ ...LENA_SCHLAF, blass: 0.22 }); addMakeup(leK); leK.userData.makeupSet(null);  // abgeschminkt → Kontur
const leM = mkLena(LENA_MAKEUP); addMakeup(leM); leM.userData.makeupSet('schoen'); leM.userData.slim(true);   // fertig geschminkt
const leM0 = mkLena(LENA_MAKEUP); addMakeup(leM0); leM0.userData.makeupSet('schoen'); leM0.userData.mkSchoen.userData.lash0.visible = false; leM0.userData.mkSchoen.userData.lash1.visible = false; leM0.userData.slim(true);
{ const lip = leM0.userData.lipU?.material, lipL = leM0.userData.lipL?.material; lip && lip.color.set(0xd88a80); lipL && lipL.color.set(0xd88a80); }   // Kontur fertig, noch ohne Tusche/Lippenstift
// Clown: Deckkraft 0…1 (Abschminken in drei Durchgängen)
leC.userData.mkClown.traverse(o => { if (o.material) o.material.userData.op0 = o.material.opacity; });
function clownA(a) { const G = leC.userData.mkClown; G.visible = a > 0.01; G.traverse(o => { if (o.material) o.material.opacity = o.material.userData.op0 * a; }); }
// Kontur frisch aufgetragen (kräftig, für die Erklärung): dunkel unter den Wangenknochen, hell auf der Stirn
const kontur = (() => { const H = leK.userData.head; const g = new THREE.Group(); H.add(g); const mk = (col, op, r, x, y, sx, sy, rz = 0) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: op, roughness: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); const p = V(x, y, SK(x, y) + 0.013); m.position.copy(p); m.lookAt(p.clone().add(p.clone().sub(V(0, 0.16, 0)).normalize())); m.scale.set(sx, sy, 1); m.rotation.z += rz; m.userData.op0 = op; g.add(m); return m; };
  const dark = [-1, 1].map(sx => mk(0x6a3828, 0.8, 0.045, sx * 0.112, 0.103, 1.75, 0.36, sx * -0.5)); const light = [mk(0xfffaf4, 0.7, 0.035, 0, 0.275, 1.7, 0.75), ...[-1, 1].map(sx => mk(0xfffaf4, 0.55, 0.022, sx * 0.07, 0.158, 1.3, 0.6))];
  g.userData = { dark, light }; return g; })();
function konturA(d, l) { kontur.userData.dark.forEach(m => { m.visible = d > 0.01; m.material.opacity = m.userData.op0 * d; m.scale.x = 1.75 * (0.3 + 0.7 * Math.min(1, d * 1.5)); }); kontur.userData.light.forEach(m => { m.visible = l > 0.01; m.material.opacity = m.userData.op0 * l; }); }
leK.userData.mkSchoen.visible = false;
function konturSet(mode) { const U = leK.userData; if (mode === 'fertig') { U.mkSchoen.visible = true; U.mkSchoen.userData.lash0.visible = false; U.mkSchoen.userData.lash1.visible = false; U.slim(true); } else { U.mkSchoen.visible = false; U.slim(false); } }
const blink = (d, a) => { d.userData.lids.forEach(l => { l.rotation.x = l.rotation.x + (1.3 - l.rotation.x) * a; }); d.updateMatrixWorld(true); };

// ---------- Requisiten ----------
const bag = prop(makeupBag()); E.scene.add(bag); bag.visible = false;
const balm = prop((() => { const g = new THREE.Group(); g.add(cyl(0.011, 0.011, 0.07, M({ color: 0x3a7ad0, roughness: 0.45 }), 0, 0, 0, 14)); g.add(cyl(0.0115, 0.0115, 0.025, M({ color: 0xf4f4f0, roughness: 0.4 }), 0, 0.046, 0, 14)); g.add(box(0.016, 0.03, 0.001, M({ color: 0xfafaf0 }), 0, -0.005, 0.011)); return g; })());
const nip = prop((() => { const g = new THREE.Group(); const m = M({ color: 0x5aa04a, roughness: 0.9 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 10), m); b.scale.set(1, 0.55, 0.75); b.position.y = 0.032; g.add(b); g.add(cyl(0.012, 0.03, 0.03, m, 0, 0.07, 0, 10)); for (let i = 0; i < 5; i++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), M({ color: 0x3a8a2a })); lf.scale.set(1.6, 0.3, 0.9); lf.position.set(-0.07 + i * 0.03, 0.005, 0.05 + (i % 2) * 0.02); lf.rotation.y = i; g.add(lf); } return g; })()); E.scene.add(nip); nip.visible = false;
E.scene.add(bag);
function brushP() { const g = new THREE.Group(); g.add(cyl(0.008, 0.006, 0.16, M({ color: 0x1a1a1e, roughness: 0.3 }), 0, -0.08, 0, 10)); g.add(cyl(0.011, 0.009, 0.03, M({ color: 0xd8b060, metalness: 0.85, roughness: 0.25 }), 0, 0.012, 0, 12)); const br = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), M({ color: 0x8a5a44, roughness: 1 })); br.scale.set(1, 1.35, 1); br.position.y = 0.05; g.add(br); return g; }
const brushK = prop(brushP()), brushL = prop(brushP()), brushHand = prop(brushP());
const mascara = prop((() => { const g = new THREE.Group(); g.add(cyl(0.006, 0.006, 0.09, M({ color: 0x1a1a1e, roughness: 0.3 }), 0, -0.05, 0, 10)); g.add(cyl(0.002, 0.002, 0.03, M({ color: 0x888888, metalness: 0.7 }), 0, 0.01, 0, 6)); g.add(cyl(0.0055, 0.0055, 0.022, M({ color: 0x0a0a0a, roughness: 1 }), 0, 0.034, 0, 10)); return g; })());
const lipstick = prop((() => { const g = new THREE.Group(); g.add(cyl(0.01, 0.01, 0.05, M({ color: 0xd8b060, metalness: 0.85, roughness: 0.25 }), 0, -0.025, 0, 14)); const t = cyl(0.0075, 0.0075, 0.022, M({ color: 0xc8506a, roughness: 0.35 }), 0, 0.01, 0, 14); g.add(t); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M({ color: 0xc8506a, roughness: 0.35 })); tip.position.y = 0.021; tip.scale.y = 1.4; g.add(tip); return g; })());
// Abschminktuch: weiß (sauber) / Regenbogen (nach dem dritten Durchgang)
function tissueTex(rb) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(0,0,0,0.05)'; for (let i = 0; i < 256; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke(); }
  if (rb) { const cols = ['#e83a5a', '#ff8a3a', '#f0c82a', '#3a7aff', '#7a5ad8', '#ff3a8a']; cols.forEach((col, i) => { x.globalAlpha = 0.75; x.strokeStyle = col; x.lineCap = 'round'; x.lineWidth = 26 + (i % 2) * 8; x.beginPath(); x.moveTo(30, 40 + i * 34); x.bezierCurveTo(90, 20 + i * 36, 160, 70 + i * 30, 228, 46 + i * 34); x.stroke(); }); x.globalAlpha = 1; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function tissue(rb) { const g = new THREE.PlaneGeometry(0.12, 0.12, 8, 8); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.012 * Math.sin(p.getX(i) * 30) * Math.cos(p.getY(i) * 24)); g.computeVertexNormals(); return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tissueTex(rb), roughness: 0.95, side: THREE.DoubleSide })); }
const tisW = prop(tissue(false)), tisR = prop(tissue(true)), tisR2 = prop(tissue(true));
// Puderdose (Kontur-Palette) in der Hand der Beraterin
const palette = prop((() => { const g = new THREE.Group(); g.add(box(0.12, 0.012, 0.08, M({ color: 0x1a1a1e, roughness: 0.3 }), 0, 0, 0, 0.004)); [[0x8a5a44, -0.03], [0xf4e0c8, 0.03]].forEach(([c, x2]) => g.add(cyl(0.022, 0.022, 0.006, M({ color: c, roughness: 0.9 }), x2, 0.008, 0, 18))); return g; })());
// Kopf-gebundene Werkzeuge (am Gesicht, damit nichts daneben schwebt): Pinsel an Wange/Stirn, Tusche am Auge, Lippenstift am Mund, Tuch über dem Gesicht
function brushAt(d, o, px, py, dx, dy, dz = 0.03) { const n = Math.hypot(dx, dy); dx /= n; dy /= n; const rz = Math.atan2(-dx, dy); onHead(d, o, px - 0.05 * dx, py - 0.05 * dy, 0, 0.1, 0, rz); o.position.z = SK(px, py) + 0.035 + dz; d.updateMatrixWorld(true); return o; }
function onHead(d, o, x2, y2, dz, rx = 0, ry = 0, rz = 0) { d.userData.head.add(o); o.visible = true; o.position.set(x2, y2, SK(x2, y2) + dz); o.rotation.set(rx, ry, rz); d.updateMatrixWorld(true); return o; }
onHide.push(() => { [brushK, brushL, brushHand, mascara, lipstick, tisW, tisR, tisR2, palette, balm, nip, bag].forEach(o => { o.visible = false; }); if (kontur) konturA(0, 0); });

// ---------- 2D-Helfer ----------
const stamp = (t, word, t0) => x => HUD.fixStamp(x, s, W, H, word, clamp((t - t0) / 1.0));
const tag12 = (t, t0 = 0) => x => HUD.badge(x, s, 'TAG 12', since(t, t0, 0.2), HUD.COL.gruen);
function flashback11(t) { return x => { HUD.badge(x, s, '⏪ VOR 11 TAGEN · 03:12', 1, HUD.COL.lila); x.fillStyle = 'rgba(60,40,90,0.12)'; x.fillRect(0, 0, W, H); }; }
const CLEANR = (licht = 'tag') => R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: licht === 'tag' ? 1 : 0.2, licht });
const DAY = { ...L.DAYROOM, exp: 1.04 };
const ROOMSTAND = [0.15, 0, 0.35];
// Tutorial auf dem Handy in 2×-Tempo
function tutUI(x, k, t) { if (k <= 0) return; const a = ease(Math.min(1, k / 0.2)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, 760 + (1 - a) * 60); x.rotate(-0.03);
  const w = 600, h = 860, X = -w / 2, Y = -h / 2; x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 40; rr(x, X - 16, Y - 16, w + 32, h + 32, 64); x.fillStyle = '#121218'; x.fill(); x.shadowColor = 'transparent';
  rr(x, X, Y, w, h, 50); x.fillStyle = '#1a1820'; x.fill(); x.save(); rr(x, X, Y, w, h, 50); x.clip();
  const vy = Y + 90, vh = 520; const g = x.createLinearGradient(0, vy, 0, vy + vh); g.addColorStop(0, '#f8d8e0'); g.addColorStop(1, '#e8b0c0'); x.fillStyle = g; x.fillRect(X, vy, w, vh);
  const ph = (t * 9) % 1; x.save(); x.translate(0, vy + vh * 0.55); x.rotate(Math.sin(t * 20) * 0.08); x.fillStyle = '#f2c8a8'; x.beginPath(); x.arc(0, 0, 120, 0, 7); x.fill(); x.fillStyle = '#6a3a2a'; x.beginPath(); x.arc(0, -40, 128, Math.PI, 0); x.fill();
  x.fillStyle = '#2a1a1a'; x.beginPath(); x.arc(-42, 0, 10, 0, 7); x.arc(42, 0, 10, 0, 7); x.fill(); x.fillStyle = '#d8406a'; x.beginPath(); x.ellipse(0, 55, 30, 12, 0, 0, 7); x.fill();
  x.fillStyle = '#c87a6a'; x.globalAlpha = 0.6; x.beginPath(); x.ellipse(-70, 35, 24, 12, 0, 0, 7); x.ellipse(70, 35, 24, 12, 0, 0, 7); x.fill(); x.globalAlpha = 1;
  x.save(); x.translate(-150 + 300 * ph, -60 + 80 * Math.sin(ph * 12)); x.rotate(-0.6 + ph); x.fillStyle = '#1a1a1e'; x.fillRect(-8, 0, 16, 140); x.fillStyle = '#8a5a44'; x.beginPath(); x.ellipse(0, -10, 22, 30, 0, 0, 7); x.fill(); x.restore(); x.restore();
  for (let i = 0; i < 6; i++) { x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 6; const yy = vy + 60 + i * 80; x.beginPath(); x.moveTo(X + 20 + ((t * 900 + i * 130) % w), yy); x.lineTo(X + 80 + ((t * 900 + i * 130) % w), yy); x.stroke(); }
  txt(x, 'GLAM LOOK IN 60 SEK 💄', 0, Y + 58, { px: 34, align: 'center', col: '#fff' });
  x.fillStyle = '#3a3846'; x.fillRect(X + 30, vy + vh + 40, w - 60, 10); x.fillStyle = '#ff3a5a'; x.fillRect(X + 30, vy + vh + 40, (w - 60) * ((t * 0.35) % 1), 10);
  txt(x, '▶▶', X + 60, vy + vh + 120, { px: 56, col: '#fff' }); rr(x, X + w - 230, vy + vh + 72, 190, 74, 24); x.fillStyle = '#ff3a5a'; x.fill(); txt(x, '2× ⏩', X + w - 135, vy + vh + 124, { px: 44, align: 'center', col: '#fff' });
  txt(x, 'beautyqueen_mel · 2,4 Mio. Aufrufe', X + 40, vy + vh + 200, { px: 24, w: 'bold', col: '#a8a4b8' });
  x.restore(); x.restore(); }
// Kontur-Vergleich nebeneinander (Satz 20)
let cmpA = null, cmpB = null;

// ---------- Drogerie „Röschen“ (x = 1050) ----------
const DRG = buildLaden(E, 'drogerie', LX.drogerie); const ZX = LX.drogerie;
const LADEN = { ...L.SHOP, exp: 0.9 };
const STREET = { ...L.STREET, exp: 0.86 };
const camP = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => cam([ZX + p0[0], p0[1], p0[2]], [ZX + p1[0], p1[1], p1[2]], [ZX + t0[0], t0[1], t0[2]], [ZX + t1[0], t1[1], t1[2]], k, fov, shadow);
const AT = (x, y, z) => V(ZX + x, y, z);
// Beraterin: dunkle offene Haare, Shirt in Röschen-Rot, dezent geschminkt
const ber = person({ ...NEBEN, hautfarbe: 0.28, oberteil: 'tshirt', shirtFarbe: '#d8406a', brille: 'keine', bauch: 0.05, frisur: 'ohne' }); addHaare(ber, { stil: 'offen', farbe: 0x3a2418 }); addMakeup(ber); ber.userData.makeupSet('schoen');
const HOCK = [1.0, 0, -0.2];   // Hocker (A.hocker), Lena sitzt mit Blick nach +z
function lenaSeat(d, face, t, ry = 0) { const p = place(d, [ZX + HOCK[0], 0, HOCK[2]], ry, { sit: true, seatH: 0.66 }, face, t); const U = p.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.35, 0, (i ? -1 : 1) * 0.12); U.elbows[i].rotation.set(-1.1, 0, 0); }); p.updateMatrixWorld(true); return p; }
function berAt(face, t, reach = 0, p = [0.55, 0, -0.62], ry = 0.85) { const d = place(ber, [ZX + p[0], 0, p[2]], ry, {}, face, t); const U = d.userData; U.arms[1].rotation.set(-0.3, 0, -0.12); U.elbows[1].rotation.set(-0.3, 0, 0); U.arms[0].rotation.set(-0.4 - 0.9 * reach, 0.25 * reach, 0.15); U.elbows[0].rotation.set(-0.5 + 0.25 * reach, 0, 0); d.updateMatrixWorld(true); return d; }
const DUO = (k, dz = 0) => camP([1.15, 1.3, 2.1 + dz * 0.5], [1.1, 1.28, 2.0 + dz * 0.5], [0.8, 0.98, -0.35], [0.8, 1.0, -0.35], k, 58, 4);

// ---------- Abstimmung 7: FRISUR vs PARFUM ----------
const clipP = new THREE.Group(); { const c = hairClip(0xe86aa0); c.scale.setScalar(2.6); c.rotation.set(0, 0, 0.4); clipP.add(c); const c2 = hairClip(0xd8b060); c2.scale.setScalar(2.6); c2.position.set(0.04, 0.03, 0); c2.rotation.set(0, 0, -0.3); clipP.add(c2); clipP.position.set(0, -0.06, 0.08); }
const flP = new THREE.Group(); { const f = flacon(0xf2b0d0); f.scale.setScalar(1.6); flP.add(f); flP.position.set(0, -0.1, 0.08); }
const VS = K.voteSet({ ...LENA_KLEID, augenringe: 0, buckel: 0, blass: 0.2 }, clipP, flP, ['#d04a8a', '#8a4ad0']); [VS.L, VS.R].forEach(d => { addLena(d, { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); d.userData.head.add(goldGlasses()); addKleid(d, { art: 'ball' }); addMakeup(d); d.userData.makeupSet('schoen'); d.userData.slim(true); });
const VOPTS = [{ wort: 'FRISUR', zeile: 'Ball-Frisur machen lassen.' }, { wort: 'PARFUM', zeile: 'Den perfekten Duft finden.' }];

// ---------- Shots (31 Sätze) ----------
const SH = [];
const Ws = (i, word) => { const w = K.SN[i].words.find(w => w.w.toLowerCase().replace(/[^a-zäöüß-]/g, '') === word); return w ? w.start : K.SN[i].start; };
const BAGP = V(-1.52, 0.64, -0.05), NIPP = V(-1.47, 0.62, -0.48);
// 0–3 Intro (vorher): erstes Make-up → Clown
SH[0] = [(k, t) => { CLEANR(); clownA(1); const d = place(leC, ROOMSTAND, -0.1, {}, 'grin', t); hipsHands(d); catAt([1.0, 0, 1.0], -0.9, 'sit', t);
  return { c: cam([0.25, 1.3, 3.2], [0.2, 1.3, 2.85], [0.12, 1.1, 0.35], [0.12, 1.2, 0.35], k, 48, 5), mode: DAY, draw: tag12(t) }; }];
SH[1] = [(k, t) => { CLEANR(); clownA(1); const d = place(leC, ROOMSTAND, 0.25, {}, 'smug', t); holdUp(d, brushHand, [0, -0.06, 0.05], [0, 0, 0.3], [-1.9, 0, 0.35], -1.25); E.scene.add(bag); bag.visible = true; bag.position.copy(BAGP); bag.rotation.set(0, 0.4, 0);
  const h = head(d, 0.0); return { c: { pos: h.clone().add(V(0.6 + 0.05 * ease(k), -0.05, 1.95 - 0.15 * ease(k))), target: h.clone().add(V(0.12, -0.12, 0)), fov: 42, shadow: 3 }, mode: DAY,
    draw: x => { tag12(t)(x); HUD.arrowLabel(x, s, 'ZUM ERSTEN MAL 💄', proj(wpos(d.userData.head, [0.14, 0.2, 0.1])), [760, 470], since(t, Wt('ersten') - 0.15, 0.25)); } }; }];
SH[2] = [(k, t) => { CLEANR(); clownA(1); const d = place(leC, ROOMSTAND, 0.0, {}, 'neutral', t); phoneInHand(d); const h = head(d, 0.0);
  return { c: cam([h.x + 0.6, h.y + 0.1, h.z + 1.3], [h.x + 0.5, h.y + 0.08, h.z + 1.15], [h.x, h.y - 0.25, h.z], [h.x, h.y - 0.22, h.z], k, 44, 3), mode: DAY,
    draw: x => { dim(0.4)(x); tutUI(x, since(t, S(2) - 0.04, 0.25), t); tag12(t)(x); } }; }];
SH[3] = [(k, t) => { CLEANR(); clownA(1); const d = place(leC, ROOMSTAND, 0.0, {}, 'grin', t); return { c: faceCam(d, k, 1.25, 1.02, 0.0, 0.0, 40, 0.12), mode: DAY, draw: x => { tag12(t)(x); bigLabel(x, '🤡 CLOWN', [540, 330], since(t, Wt('clown') - 0.15, 0.25), '#ff4d4d'); } }; },
  (k, t) => { CLEANR(); clownA(1); place(leC, ROOMSTAND, -0.3, {}, 'grin', t); const c = catAt([1.0, 0, 1.0], -0.9, 'sit', t, false); c.userData.eye1 && c.userData.eye1.scale.set(1.3, 1.3, 1); c.userData['eye-1'] && c.userData['eye-1'].scale.set(1.3, 1.3, 1); const cp = wpos(c, [0, 0.3, 0]);
    return { c: { pos: cp.clone().add(V(-0.75, 0.15, 0.9)), target: cp.clone().add(V(-0.1, -0.02, 0)), fov: 44, shadow: 3 }, mode: DAY, draw: x => { tag12(t)(x); HUD.arrowLabel(x, s, 'BRÖSEL 😳', proj(cp), [300, 470], since(t, S(3) + 0.6, 0.2)); } }; }];
// 4–6 Rückblende + Problem (wie F9)
SH[4] = [(k, t) => { R(); const d = sitBed(t, 'smug'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 1.6, h.y + 0.08, h.z + 0.7], [h.x + 1.3, h.y + 0.05, h.z + 0.55], [h.x, h.y - 0.22, h.z], [h.x, h.y - 0.2, h.z], k, 46, 4), mode: NIGHT, draw: flashback11(t) }; },
  (k, t) => { R(); phoneOnBed(); const kk = clamp(k / 0.62); const p0 = V(-0.45, 0, -0.1), p1 = V(PH_BED.x + 0.02, PH_BED.y - 0.005, PH_BED.z + 0.02); cat.visible = true; cat.position.lerpVectors(p0, p1, ease(kk)); cat.position.y += Math.sin(kk * Math.PI) * 0.45; cat.rotation.set(0, -Math.PI / 2, 0); cat.userData.pose(kk < 1 ? 'walk' : 'stand', t);
    if (kk >= 1) { const sq = Math.max(0, 1 - (k - 0.62) / 0.15); cat.scale.set(1 + 0.1 * sq, 1 - 0.15 * sq, 1 + 0.1 * sq); } else cat.scale.setScalar(1);
    return { c: cam([-0.95, 0.95, 1.2], [-1.0, 0.92, 1.1], [-1.0, 0.55, -0.12], [-1.15, 0.6, -0.12], k, 54, 4), mode: NIGHT, draw: x => { flashback11(t)(x); if (k > 0.64) bigLabel(x, '*PLOPP* ✓ GESENDET', [540, 520], clamp((k - 0.64) / 0.12), '#ffd43b'); } }; },
  (k, t) => { R(); const d = sitBed(t, 'shock'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 0.8, h.y, h.z + 0.3], [h.x + 0.7, h.y, h.z + 0.26], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: NIGHT,
    draw: x => { dim(0.45)(x); phoneUI(x, 1, { msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊', k: clamp(k * 2.5) }], t }); flashback11(t)(x); } }; }];
SH[5] = [(k, t) => { R(); const d = lena(ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.7], [h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: flashback11(t) }; }];
SH[6] = [(k, t) => { R(); const d = lena(ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.02, h.z + 1.05], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.06, h.z], k, 42, 3), mode: NIGHT,
    draw: x => { HUD.arrowLabel(x, s, 'KAPUZE SEIT KLASSE 7', proj(wpos(d.userData.head, [0.13, 0.36, 0])), [700, 420], since(t, Wt('kapuze'), 0.25) * (t < Wt('ball') - 0.2 ? 1 : 0)); ballPanel(x, 3, clamp((t - Wt('ball') + 0.1) / 1.8), { y: 330 }); } }; }];
// 7–8 Ihr habt kommentiert: Make-up
const KO = t => K.KOMM(t, S(7) + 0.15, 'pia.lernt', 'MAKE-UP!!! aber bitte nicht wie ein clown 😭💄', '3.871', '· Folge 11');
SH[7] = [(k, t) => { CLEANR(); clownA(1); place(leC, ROOMSTAND, -0.15, {}, 'neutral', t); return { c: cam([0.05, 1.55, 3.2], [0.07, 1.55, 3.0], [0.12, 1.6, 0.3], [0.12, 1.6, 0.3], k, 48, 5), mode: DAY, draw: x => { KO(t)(x); tag12(t, S(7))(x); } }; }];
SH[8] = [(k, t) => { CLEANR(); clownA(1); const d = place(leC, ROOMSTAND, 0.0, {}, 'shock', t); return { c: faceCam(d, k, 1.25, 1.05, 0.0, 0.0, 40, 0.1), mode: DAY, draw: x => { tag12(t, S(7))(x); bigLabel(x, '💄 MAKE-UP', [540, 330], since(t, S(8) - 0.05, 0.25), '#ff8ac8'); } }; }];
// 9–10 Schminktasche: Lippenpflegestift von 2019 + Brösels Katzenminze
const SEAT2 = [-1.28, 0, -0.45];
SH[9] = [(k, t) => { CLEANR(); clownA(1); const d = place(leC, SEAT2, Math.PI / 2, { sit: true, seatH: 0.6 }, t > Wt('lippenpflegestift') ? 'smug' : 'neutral', t); holdUp(d, balm, [0, -0.06, 0.05], [0.4, 0, 0.3], [-1.15, 0, 0.05], -1.55, 1); E.scene.add(bag); bag.visible = true; bag.position.set(-1.5, 0.63, 0.12); bag.rotation.set(0, 0.6, 0); balm.scale.setScalar(1.6);
  const bp = wpos(balm); const h = head(d, 0.0); return { c: cam([h.x + 1.95, h.y + 0.1, h.z + 0.95], [h.x + 1.7, h.y + 0.08, h.z + 0.82], [h.x + 0.1, h.y - 0.12, h.z + 0.25], [h.x + 0.1, h.y - 0.1, h.z + 0.25], k, 46, 4), mode: DAY,
    draw: x => { HUD.arrowLabel(x, s, 'SCHMINKTASCHE 👛', proj(V(-1.5, 0.7, 0.12)), [300, 1560], since(t, Wt('schminktasche') - 0.1, 0.25)); HUD.arrowLabel(x, s, 'LIPPENPFLEGE · 2019 📅', proj(bp), [700, 430], since(t, Wt('lippenpflegestift') - 0.05, 0.25)); } }; }];
SH[10] = [(k, t) => { CLEANR(); E.scene.add(bag); bag.visible = true; bag.position.set(-1.42, 0.63, -0.62); bag.rotation.set(0, 0.6, 0); E.scene.add(nip); nip.visible = true; nip.position.copy(NIPP); nip.rotation.set(0, 0.3, 0); const c = catAt([-1.7, 0.6, -0.08], Math.PI, 'stand', t); c.userData.body.rotation.x = 0.25 + 0.05 * Math.sin(t * 14); c.updateMatrixWorld(true);
  return { c: { pos: V(-0.3 - 0.05 * ease(k), 1.05, -0.2), target: V(-1.68, 0.72, -0.3), fov: 42, shadow: 3 }, mode: DAY, draw: x => { HUD.arrowLabel(x, s, 'KATZENMINZE 🌿', proj(V(-1.47, 0.68, -0.48)), [700, 470], since(t, Wt('katzenminze') - 0.15, 0.25)); bubble(x, 'SCHNUFF 😻', [330, 1560], since(t, Wt('katzenminze') + 0.2, 0.2), 52); } }; }];
// 11–15 Verbesserung 1: Beratung in der Drogerie, Abschminken in drei Durchgängen, Regenbogen-Tuch
SH[11] = [(k, t) => { hideAll(); clownA(1); const d = place(leC, [ZX - 3.6 + 1.5 * k, 0.12, 3.9], Math.PI / 2 - 0.1, { walk: t * 7, amp: 0.45 }, 'smug', t); const lp = d.position; return { c: { pos: AT(0.6, 1.45, 4.75), target: V(lp.x, 1.25, lp.z), fov: 46, shadow: 6 }, mode: STREET }; }];
SH[12] = [(k, t) => { hideAll(); clownA(1); place(leC, [ZX - 0.6 + 0.6 * k, 0.12, 3.6], Math.PI / 2 - 0.35, { walk: t * 7, amp: 0.4 }, 'smug', t); return { c: camP([2.2, 1.05, 4.6], [2.0, 1.08, 4.4], [-0.9, 2.3, 2.4], [-0.9, 2.35, 2.4], k, 62, 7), mode: STREET,
  draw: x => HUD.arrowLabel(x, s, 'DROGERIE RÖSCHEN 🌹', proj(AT(-1.4, 3.25, 2.5)), [540, 470], since(t, Ws(12, 'drogerie') - 0.15, 0.25)) }; },
  (k, t) => { hideAll(); clownA(1); lenaSeat(leC, 'grin', t); const o = berAt('shock', t, 0); o.userData.eyes.forEach(e => e.scale.setScalar(1.15)); return { c: DUO(k), mode: LADEN, draw: x => bubble(x, 'OH… OKAY. 😳', [540, 400], since(t, S(12) + (S(13) - S(12)) * 0.55, 0.2), 56) }; }];
const PASS = () => { const a = S(13) + 0.15, b = S(14) + (S(15) - S(14)) * 0.55; return [a, b]; };
function wipeState(t) { const [a, b] = PASS(); const u = clamp((t - a) / (b - a)) * 3; const n = Math.min(3, Math.floor(u)); const f = u - n; return { n, f: n >= 3 ? 1 : f, alpha: 1 - (n + (n < 3 ? ease(clamp((f - 0.6) / 0.4)) : 0)) / 3 }; }
function wiping(t, faceCamOn) { const w = wipeState(t); clownA(Math.max(0, w.alpha)); const d = lenaSeat(leC, w.n >= 3 ? 'grin' : 'angst', t); if (w.n < 3) { const ang = w.f * Math.PI; onHead(d, tisW, -0.09 + 0.18 * w.f, 0.17 + 0.04 * Math.sin(ang * 2), 0.08, 0, 0, 0.3 * Math.sin(ang)); } const o = berAt('neutral', t, w.n < 3 ? 1 : 0.2); return { d, o, w }; }
SH[13] = [(k, t) => { hideAll(); const { w } = wiping(t); return { c: DUO(k, -0.2), mode: LADEN, draw: x => K.counter(x, 'DURCHGANG', `${Math.min(3, w.n + 1)} / 3`, since(t, S(13) + 0.1, 0.2), 470) }; },
  (k, t) => { hideAll(); const { d, w } = wiping(t); return { c: faceCam(d, k, 1.15, 1.0, 0.25, 0.02, 40, 0.12), mode: LADEN, draw: x => K.counter(x, 'DURCHGANG', `${Math.min(3, w.n + 1)} / 3`, 1, 470) }; }];
SH[14] = [(k, t) => { hideAll(); const { d, w } = wiping(t); return { c: faceCam(d, k, 1.1, 0.95, -0.1, 0.02, 40, 0.12), mode: LADEN, draw: x => { K.counter(x, 'DURCHGANG', `${Math.min(3, w.n + 1)} / 3`, 1, 470); if (w.n >= 3) { HUD.arrowLabel(x, s, 'DA IST SIE WIEDER 🙂', proj(wpos(d.userData.head, [-0.12, 0.25, 0.1])), [300, 1560], since(t, PASS()[1], 0.25)); K.glint(x, proj(wpos(d.userData.head, [0.08, 0.2, 0.16])), t * 0.8, 40); } } }; }];
SH[15] = [(k, t) => { hideAll(); clownA(0); const o = berAt('smug', t, 0); const U = o.userData; U.arms[0].rotation.set(-1.75, 0, 0.35); U.elbows[0].rotation.set(-0.4, 0, 0); o.updateMatrixWorld(true); U.hands[0].add(tisR); tisR.visible = true; tisR.position.set(0, -0.1, 0.03); tisR.rotation.set(-0.2, 0.35, 0); o.updateMatrixWorld(true);
  const tp = wpos(tisR); const oh = head(o, 0.05); const fw = V(Math.sin(0.85), 0, Math.cos(0.85)); const base = AT(0.55, 0, -0.62); const mid = base.clone().addScaledVector(fw, 0.3).add(V(0, 1.38, 0)); return { c: { pos: mid.clone().addScaledVector(fw, 1.0 - 0.1 * ease(k)).add(V(0.12, 0.06, 0)), target: tp.clone().lerp(mid, 0.35), fov: 44, shadow: 3 }, mode: LADEN,
    draw: x => { HUD.arrowLabel(x, s, 'REGENBOGEN 🌈', proj(tp), [700, 1560], since(t, Ws(15, 'regenbogen') - 0.15, 0.25)); stamp(t, 'ABSCHMINKEN', S(16) - 1.0)(x); } }; }];
// 16–20 Verbesserung 2: Konturieren → Wangenknochen, Gesicht schmaler
const K18 = () => { const a = S(18), m = Ws(18, 'heller') - 0.05, b = S(19) - 0.04; return { a, m, b }; };
SH[16] = [(k, t) => { hideAll(); konturA(0, 0); konturSet(); const d = lenaSeat(leK, 'neutral', t); const o = berAt('smug', t, 0.3); const U = o.userData; U.hands[0].add(brushHand); brushHand.visible = true; brushHand.position.set(0, -0.06, 0.04); brushHand.rotation.set(0.3, 0, 0.2); U.hands[1].add(palette); palette.visible = true; palette.position.set(0, -0.06, 0.05); U.arms[1].rotation.set(-1.0, 0, -0.2); U.elbows[1].rotation.set(-0.9, 0, 0); o.updateMatrixWorld(true);
  return { c: DUO(k, 0.1), mode: LADEN }; }];
SH[17] = [(k, t) => { hideAll(); konturA(0.15 * k, 0); konturSet(); const d = lenaSeat(leK, 'neutral', t); brushAt(d, brushK, -0.115, 0.105, 0.85, 0.5); return { c: faceCam(d, k, 1.2, 1.05, 0.15, 0.02, 40, 0.12), mode: LADEN, draw: x => bigLabel(x, '✨ KONTURIEREN', [540, 330], since(t, S(17) - 0.05, 0.25), '#ff8ac8') }; }];
SH[18] = [(k, t) => { hideAll(); konturSet(); const { a, m, b } = K18(); const kd = clamp((t - a) / (m - a)), kl = clamp((t - m) / (b - m)); konturA(0.15 + 0.85 * ease(kd), ease(kl)); const d = lenaSeat(leK, 'neutral', t);
  if (t < m) { const sx = kd < 0.5 ? -1 : 1; brushAt(d, brushK, sx * (0.112 + 0.012 * Math.sin(t * 9)), 0.105 + 0.008 * Math.cos(t * 9), -sx * 0.85, 0.5); } else brushAt(d, brushL, 0.025 * Math.sin(t * 8), 0.275, 0.25, -1, 0.04);
  return { c: faceCam(d, (t - a) / (b - a), 1.05, 0.95, 0.0, 0.02, 40, 0.13), mode: LADEN, draw: x => { HUD.arrowLabel(x, s, 'DUNKEL ⬇', proj(wpos(d.userData.head, [0.115, 0.1, 0.12])), [780, 1580], since(t, Ws(18, 'dunkler') - 0.05, 0.2)); HUD.arrowLabel(x, s, 'HELL ⬆', proj(wpos(d.userData.head, [0, 0.28, 0.14])), [300, 330], since(t, m, 0.2)); } }; }];
SH[19] = [(k, t) => { hideAll(); konturA(0.45, 0.35); konturSet('fertig'); const d = lenaSeat(leK, 'smug', t); const cl = wpos(d.userData.head, [-0.11, 0.115, 0.13]), cr = wpos(d.userData.head, [0.11, 0.115, 0.13]);
  return { c: faceCam(d, k, 1.1, 0.98, 0.1, 0.02, 40, 0.13), mode: LADEN, draw: x => { K.glint(x, proj(cl), t * 0.7, 34); K.glint(x, proj(cr), t * 0.7 + 0.5, 34); bigLabel(x, 'WANGENKNOCHEN ✨', [540, 1580], since(t, Ws(19, 'wangenknochen') - 0.15, 0.25), '#ffd43b'); } }; }];
function cmpShots() { if (cmpA) return; const c = { pos: AT(HOCK[0], 1.0 + 0.04, HOCK[2] + 1.15), target: AT(HOCK[0], 0.98, HOCK[2]), fov: 34, shadow: 3 };
  hideAll(); konturA(0, 0); konturSet(); lenaSeat(leK, 'neutral', 0); { const h = head(leK, 0.12); c.pos = h.clone().add(V(0, 0.0, 1.3)); c.target = h.clone(); } cmpA = K.shot(c, LADEN); hideAll(); konturA(0.45, 0.35); konturSet('fertig'); lenaSeat(leK, 'smug', 0); cmpB = K.shot(c, LADEN); hideAll(); konturA(0, 0); konturSet(); }
SH[20] = [(k, t) => { cmpShots(); hideAll(); konturA(0.45, 0.35); konturSet('fertig'); const d = lenaSeat(leK, 'smug', t); const h = head(d, 0.12);
  return { c: { pos: h.clone().add(V(0, 0, 1.3)), target: h.clone(), fov: 34, shadow: 3 }, mode: LADEN, draw: x => { const sp = ease(clamp((t - S(20) - 0.05) / 0.35)); x.fillStyle = '#14121a'; x.fillRect(0, 0, W, H);
    const hw = W / 2; x.drawImage(cmpA, 0, 0, hw, H, 0, 0, hw, H); x.drawImage(cmpB, hw, 0, hw, H, hw, 0, hw, H); x.fillStyle = '#fff'; x.fillRect(hw - 5 * s, 0, 10 * s, H);
    bigLabel(x, 'VORHER', [270, 300], sp, '#ff6a6a', 'rgba(14,16,24,0.85)', 44); bigLabel(x, 'KONTUR', [810, 300], sp, '#3ddc84', 'rgba(14,16,24,0.85)', 44); bigLabel(x, '↔ SCHMALER', [540, 1580], since(t, Ws(20, 'schmaler') - 0.15, 0.25), '#ffd43b'); stamp(t, 'KONTUR', S(21) - 1.0)(x); } }; }];
// 21–23 Verbesserung 3: Wimperntusche + Lippenstift, Lena blinzelt
SH[21] = [(k, t) => { hideAll(); const d = lenaSeat(leM0, 'neutral', t); const o = berAt('smug', t, 0.5); const U = o.userData; U.hands[0].add(mascara); mascara.visible = true; mascara.position.set(0, -0.06, 0.04); mascara.rotation.set(0.2, 0, 0.3); o.updateMatrixWorld(true);
  return { c: DUO(k, -0.1), mode: LADEN }; }];
SH[22] = [(k, t) => { hideAll(); const d = lenaSeat(leM0, 'neutral', t); onHead(d, mascara, 0.075 + 0.006 * Math.sin(t * 18), 0.205, 0.075, 0.3, 0, -1.25); const h = wpos(d.userData.head, [0.056, 0.19, 0.12]);
    return { c: { pos: h.clone().add(V(0.3, 0.03, 0.78)), target: h.clone(), fov: 36, shadow: 2 }, mode: LADEN, draw: x => bigLabel(x, 'WIMPERNTUSCHE', [540, 330], since(t, S(22) - 0.05, 0.25), '#ff8ac8') }; },
  (k, t) => { hideAll(); const d = lenaSeat(leM, 'neutral', t); onHead(d, lipstick, 0.025 - 0.05 * k, 0.075, 0.045, 0, 0, Math.PI / 2 + 0.2); const h = wpos(d.userData.head, [0, 0.09, 0.15]);
    return { c: { pos: h.clone().add(V(-0.22, 0.04, 0.6)), target: h.clone(), fov: 36, shadow: 2 }, mode: LADEN, draw: x => bigLabel(x, 'LIPPENSTIFT 💋', [540, 330], since(t, Ws(22, 'lippenstift') - 0.1, 0.25), '#ff8ac8') }; }];
SH[23] = [(k, t) => { hideAll(); const d = lenaSeat(leM, t > Ws(23, 'wimpern') ? 'smug' : 'neutral', t); const tb = Ws(23, 'blinzelt'); const bl = Math.max(0, Math.sin(clamp((t - tb) / 0.28) * Math.PI)) + Math.max(0, Math.sin(clamp((t - tb - 0.55) / 0.26) * Math.PI)); blink(d, Math.min(1, bl));
  return { c: faceCam(d, k, 1.05, 0.9, 0.12, 0.02, 40, 0.15), mode: LADEN, draw: x => { HUD.arrowLabel(x, s, 'WIMPERN 👀', proj(wpos(d.userData.head, [0.07, 0.235, 0.13])), [760, 430], since(t, Ws(23, 'wimpern') - 0.1, 0.25)); stamp(t, 'MAKE-UP', S(24) - 1.0)(x); } }; }];
// 24–25 Zu Hause: Brösel faucht, riecht, legt sich auf den Schoß
SH[24] = [(k, t) => { CLEANR(); const tf = Ws(24, 'faucht') - 0.1; const fa = since(t, tf, 0.15); const d = place(leM, [0.25 - 0.25 * Math.min(1, k * 2), 0, 0.3], -Math.PI / 2 + 1.0, k < 0.5 ? { walk: t * 6, amp: 0.35 } : {}, fa > 0 ? 'shock' : 'grin', t);
  const c = catAt([-0.85, 0, 0.55], Math.PI / 2 - 0.7, 'stand', t, true); c.userData.body.position.y = 0.04 * fa; c.userData.body.scale.set(1, 1 + 0.12 * fa, 1); c.userData.body.rotation.x = -0.12 * fa; c.position.x -= 0.04 * fa; c.updateMatrixWorld(true);
  return { c: cam([-0.45, 1.2, 3.3], [-0.45, 1.17, 3.1], [-0.35, 0.85, 0.35], [-0.35, 0.83, 0.35], k, 50, 4), mode: DAY, draw: x => bubble(x, 'FAUCH! 😾', [330, 900], fa, 58) }; }];
const SEATB = [-1.28, 0, -0.35];
SH[25] = [(k, t) => { CLEANR(); const d = place(leM, SEATB, Math.PI / 2, { sit: true, seatH: 0.6 }, 'angst', t); const U = d.userData; U.arms[0].rotation.set(-1.0, 0, 0.1); U.elbows[0].rotation.set(-0.4, 0, 0); d.updateMatrixWorld(true); const hp = wpos(U.hands[0]);
    const c = catAt([hp.x + 0.38, 0, hp.z], -Math.PI / 2, 'stand', t); c.userData.head && (c.userData.head.rotation.x = 0.25 + 0.08 * Math.sin(t * 16)); c.updateMatrixWorld(true);
    return { c: { pos: V(hp.x + 1.7, 1.4, hp.z + 1.5), target: V(hp.x - 0.1, 0.92, hp.z), fov: 46, shadow: 3 }, mode: DAY, draw: x => bubble(x, '*SCHNUPPER* 👃', [700, 470], since(t, Ws(25, 'riecht') - 0.05, 0.2), 52) }; },
  (k, t) => { CLEANR(); const d = place(leM, SEATB, Math.PI / 2, { sit: true, seatH: 0.6 }, 'grin', t); const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.55, 0, (i ? -1 : 1) * 0.1); U.elbows[i].rotation.set(-0.9, 0, 0); }); d.updateMatrixWorld(true);
    const lap = wpos(d, [0, 0.66, 0.27]); const c = catAt([lap.x, lap.y - 0.06, lap.z + 0.02], 0.15, 'lie', t); c.scale.setScalar(0.85); c.userData.eye1 && c.userData.eye1.scale.set(1, 0.2, 1); c.userData['eye-1'] && c.userData['eye-1'].scale.set(1, 0.2, 1); c.updateMatrixWorld(true); const h = head(d, 0.0);
    return { c: { pos: V(lap.x + 1.4, 1.3, lap.z + 1.25), target: V(lap.x - 0.05, 1.0, lap.z - 0.05), fov: 44, shadow: 3 }, mode: DAY, draw: x => HUD.arrowLabel(x, s, 'SCHNURR 💕', proj(V(lap.x, lap.y + 0.12, lap.z)), [760, 1560], since(t, Ws(25, 'schoß') - 0.4, 0.25)) }; }];
// 26 Vorher/Nachher-Wisch + Regler
let vnA = null, vnB = null, VNC = null;
function vnShots() { if (vnA) return; CLEANR(); clownA(1); place(leC, ROOMSTAND, 0, {}, 'grin', 0); VNC = { pos: V(0.15, 1.55, 1.65), target: V(0.15, 1.47, 0.35), fov: 40, shadow: 3 }; vnA = K.shot(VNC, DAY); hideAll();
  CLEANR(); place(leM, ROOMSTAND, 0, {}, 'smug', 0); vnB = K.shot(VNC, DAY); hideAll(); }
SH[26] = [(k, t) => { vnShots(); CLEANR(); place(leM, ROOMSTAND, 0, {}, 'smug', t); const wk = clamp((t - Ws(26, 'nachher') + 0.15) / 0.35);
    return { c: VNC, mode: DAY, draw: x => { x.drawImage(vnA, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(vnB, 0, 0); x.restore(); x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } HUD.badge(x, s, wk < 0.5 ? 'VORHER 🤡' : 'NACHHER 💄', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); } }; },
  (k, t) => { CLEANR(); const d = place(leM, ROOMSTAND, -0.12, {}, 'grin', t); hipsHands(d); K.glitter(d, t, 0.14); return { c: cam([-0.05, 1.25, 3.4], [-0.05, 1.25, 3.2], [0.1, 1.02, 0.3], [0.1, 1.02, 0.3], k, 48, 5), mode: DAY, draw: x => HUD.chadMeter(x, s, 87, 92, clamp(k * 1.1), { y: 330, titel: 'STAND NACH TAG 12', links: 'HOODIE-GOBLIN', rechts: 'BALLKÖNIGIN', emos: ['🧌', '😬', '🙂', '👑'] }) }; }];
// 27 Überleitung: finale Vorbereitungen für den Ball
SH[27] = [(k, t) => { CLEANR(); const d = place(leM, [0.2, 0, 0.5], 0.35, {}, 'smug', t); hipsHands(d); catAt([0.85, 0, 0.9], -0.7, 'sit', t);
  return { c: cam([0.9, 1.35, 3.1], [0.8, 1.33, 2.9], [0.25, 1.1, 0.5], [0.25, 1.12, 0.5], k, 48, 5), mode: DAY, draw: x => { ballPanel(x, 3, clamp((t - S(27) + 0.1) / Math.max(1.2, S(28) - S(27) + 0.05)), { y: 1060 }); bigLabel(x, '🎓 FINALE VORBEREITUNG', [540, 1580], since(t, Ws(27, 'finalen') - 0.1, 0.25), '#ffd43b', 'rgba(14,16,24,0.85)', 46); } }; }];
// 28–30 Abstimmung FRISUR / PARFUM mit Hervorhebung (wie F9)
const VSD = (side, a) => x => { if (a <= 0) return; x.save(); x.fillStyle = `rgba(12,12,18,${0.58 * a})`; x.fillRect(side ? W / 2 : 0, 0, W / 2, H); x.restore(); };
const voteF = (p0, p1, mode) => (k, t) => { hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i));
  const aL = mode === 0 ? since(t, S(28) - 0.04, 0.2) : 0, aR = mode === 1 ? since(t, S(29) - 0.04, 0.2) : 0; VS.L.scale.setScalar(mode === 0 ? 1.05 : 1); VS.R.scale.setScalar(mode === 1 ? 1.05 : 1); VS.L.userData.setFace(mode === 0 ? 'grin' : 'neutral'); VS.R.userData.setFace(mode === 1 ? 'grin' : 'sad');
  return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: L.STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, unter: 'LENA MACHT, WAS IHR WÄHLT →' }); VSD(1, aL)(x); VSD(0, aR)(x); } }; };
SH[28] = [voteF([-300, 1.0, 8.4], [-300, 1.0, 8.0], 0)]; SH[29] = [voteF([-300, 1.0, 8.0], [-300, 1.0, 7.7], 1)]; SH[30] = [voteF([-300, 1.0, 7.7], [-300, 1.0, 7.4], 2)];

K.finish(SH, { KEY: { lena: 'pink', clown: 'rot', 'make-up': 'pink', tutorial: 'blau', doppelter: 'gelb', geschwindigkeit: 'gelb', geschminkt: 'pink', brösel: 'gelb', kater: 'gelb', versehen: 'rot', schwarm: 'pink', jonas: 'blau', abiball: 'gelb', problem: 'rot', kapuze: 'rot', '11': 'gelb',
    kommentiert: 'gelb', schminktasche: 'pink', lippenpflegestift: 'blau', '2019': 'gelb', brösels: 'gelb', katzenminze: 'gruen', verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', drogerie: 'pink', beraterin: 'blau', durchgängen: 'gelb', tuch: 'blau', vorschein: 'gruen', regenbogen: 'gelb',
    konturieren: 'pink', dunkler: 'rot', heller: 'gelb', wangenknochen: 'gelb', schmaler: 'gruen', wimperntusche: 'pink', lippenstift: 'pink', blinzelt: 'blau', wimpern: 'gruen', faucht: 'rot', schoß: 'pink', vorher: 'rot', nachher: 'gruen', model: 'gruen', finalen: 'gelb', ball: 'gelb', haare: 'pink', parfum: 'lila', wort: 'gelb' },
  NUM: { elf: '11', drei: '3', zweitausendneunzehn: '2019' }, CAPY: { 20: 0.62, 28: 0.62, 29: 0.62, 30: 0.62 } });
