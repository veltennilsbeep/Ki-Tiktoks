// Staffel 2 „Lena“ – Folge 8: KLEID (Gewinner Abstimmung 4 – Vorlauf, Option A). Intro (vorher): Ball-Outfit = Hoodie mit Gürtel. Timing f8/plan/timeline.json
// Neu ab F8: Kleider (kleid.js: Ballkleid dunkelblau mit Glitzersteinen, enges Hüpf-Kleid, Tüll-Kleid, Kinderkleid mit Dino), Boutique „Glanzstück“ (MX = 550).
import { initSerie, L, NEBEN, addBun } from './serie.js';
import { glasses } from './optiker.js';
import { LENA_TAG1, addLena, makeCat, makePhone } from './lena.js';
import { addHaare } from './haare.js';
import { addKleid, addGuertel, buildBoutique, hangDress, MX } from './kleid.js';
import { panel, txt, rr, F } from './hud.js';
const K = await initSerie(8, { lena: true });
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
// ---------- Stand ----------
const LENA_NEU = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0.29, stink: 0.35 };   // nach Folge 2
const LENA_GLATT = { ...LENA_NEU, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.75 };   // nach Folge 4
const LENA_WEISS = { ...LENA_GLATT, zaehne: 0, fliegen: 0, stink: 0.15 };                       // nach Folge 5
const LENA_BRILLE = { ...LENA_WEISS, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0.25 };   // nach Folge 6 (goldene Brille als Objekt), neue Haare
const LENA_BRAUEN = { ...LENA_BRILLE, schuhe: 'sneaker' };                                       // nach Folge 7 (+ zwei Brauen, browsOf 'neu')
export const LENA_KLEID = { ...LENA_BRAUEN, oberteil: 'tshirt', hose: 'boxer', flecken: 0, stink: 0 };      // nach Folge 8 = + Ballkleid dunkelblau (addKleid art 'ball'); Alltag weiter Hoodie
function mkLena(st, brow, gl) { const d = addLena(person(st), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); browsOf(d, brow); cleanUp(d); if (gl) d.userData.head.add(goldGlasses()); return d; }
function mkDress(art) { const d = mkLena(LENA_KLEID, 'neu', true); addKleid(d, { art }); return d; }
const leH = mkLena({ ...LENA_BRAUEN, stink: 0 }, 'neu', true); const BELT = addGuertel(leH);      // Alltag (Hoodie), Gürtel nur im Intro + Vorher
const leE = mkDress('eng'), leT = mkDress('tuell'), leK = mkDress('ball');
{ const rm = new THREE.MeshStandardMaterial({ color: 0x4a2a5a, transparent: true, opacity: 0.6, roughness: 0.9, depthWrite: false }); for (const sx of [-1, 1]) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 6, 20, Math.PI), rm); c.position.set(sx * 0.06, 0.142, 0.178); c.rotation.set(0.45, 0, Math.PI); c.scale.set(1.15, 0.7, 0.5); leK.userData.head.add(c); } }
const bigEyes = (d, g) => d.userData.eyes.forEach(e => e.scale.setScalar(g));
onHide.push(() => { BELT.visible = true; leK.userData.katzenhaare.visible = false; leT.userData.rock.scale.set(1, 1, 1); });

// Kinderfoto „Einschulung“ (gelbes Kleid mit Dino, Schultüte) – einmal rendern
const kid = addLena(person({ ...LENA_TAG1, pickel: 0, fettHaut: 0, augenringe: 0, blass: 0, muede: 0, haarFett: 0, haarFein: true, haarFarbe: 0xe8c060, haarFarbeFett: 0xe8c060, frisur: 'ohne', oberteil: 'tshirt', shirtFarbe: '#f4d040', hose: 'boxer', schuhe: 'sneaker', zaehne: 0, fliegen: 0, stink: 0, flecken: 0, brille: 'keine' }), { hood: false, chip: false, schuppen: false, haare: false });
addHaare(kid, { stil: 'offen', farbe: 0xe8c060 }); browsOf(kid, 'neu'); cleanUp(kid); addKleid(kid, { art: 'kind' });
const tuete = new THREE.Group(); { const c = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.55, 24, 1, true), M({ color: 0xe84a6a, roughness: 0.5, side: THREE.DoubleSide })); c.rotation.x = Math.PI; c.position.y = 0.0; tuete.add(c);
  tuete.add(cyl(0.112, 0.112, 0.06, M({ color: 0x3a8ad8, roughness: 0.6 }), 0, 0.28, 0, 24)); for (let i = 0; i < 5; i++) tuete.add(sphere(0.02, M({ color: [0xf0c02a, 0xffffff, 0x3aa84a][i % 3] }), Math.cos(i) * 0.06, 0.1 - i * 0.08, 0.1, 8)); }
let kidSnap = null; { hideAll(); Z.root.visible = false; const d = place(kid, [60, 0, 0], 0.15, {}, 'grin', 0); d.scale.setScalar(0.62); const U = d.userData; U.arms[0].rotation.set(-1.0, 0, 0.5); U.elbows[0].rotation.set(-1.1, 0, 0); U.hands[0].add(tuete); tuete.position.set(0.02, -0.08, 0.12); tuete.rotation.set(-0.5, 0, 0.35); U.arms[1].rotation.set(0.1, 0, -0.35);
  d.updateMatrixWorld(true); kidSnap = K.shot({ pos: V(60.1, 0.86, 2.25), target: V(60.02, 0.72, 0), fov: 40, shadow: 3 }, L.PHOTO); Z.root.visible = true; hideAll(); kid.visible = false; }

// ---------- Boutique „Glanzstück“ (x = 550) ----------
const B = buildBoutique(E); const ZX = MX; const CAB = B.A.cabin; const CUR = CAB.userData.curtain;
function curtain(open) { CUR.scale.x = 1 - 0.82 * open; CUR.position.x = 0.4 * open; CUR.position.z = 0.5; CAB.updateMatrixWorld(true); }
onHide.push(() => curtain(0));
const LADEN = { skyTop: 0x4f96ee, skyHor: 0xd2eaff, fog: 0xdcecff, fogD: 0.0025, key: [0xfff4e6, 1.5, [0.3, 0.75, 0.8]], hemi: [0xfff6f0, 0x9a8a88, 0.9], fill: 0.32, rim: [0xfff0e0, 0.5], env: 0.6, clouds: true, stars: false, vig: 0.18, bloom: 0.08, exp: 0.92, sat: 1.12, con: 1.08 };
const STREET = { ...L.STREET, exp: 0.86 };
const camP = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => cam([ZX + p0[0], p0[1], p0[2]], [ZX + p1[0], p1[1], p1[2]], [ZX + t0[0], t0[1], t0[2]], [ZX + t1[0], t1[1], t1[2]], k, fov, shadow);
const AT = (x, y, z) => V(ZX + x, y, z);
// Verkäuferin: schwarzes Shirt, rotbrauner Dutt, Maßband um den Hals
const ver = person({ ...NEBEN, hautfarbe: 0.12, oberteil: 'tshirt', shirtFarbe: '#2a2230', brille: 'keine', bauch: 0.08 }); addBun(ver, 0x6a2a1a);
{ const lip = ver.userData.lipU?.material; if (lip) lip.color.set(0xb84a62); const ym = M({ color: 0xf0c830, roughness: 0.5 }); for (const sx of [-1, 1]) { const b = box(0.028, 0.3, 0.004, ym, sx * 0.075, 0.42, 0.205); b.rotation.x = -0.12; ver.userData.torso.add(b); for (let i = 0; i < 6; i++) ver.userData.torso.add(box(0.012, 0.002, 0.005, M({ color: 0x222222 }), sx * 0.075 - 0.006, 0.3 + i * 0.045, 0.208)); }
  const nk = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.007, 6, 24, Math.PI), ym); nk.rotation.x = Math.PI / 2 + 0.3; nk.position.set(0, 0.585, 0.02); ver.userData.torso.add(nk); }
const TEAR = new THREE.MeshPhysicalMaterial({ color: 0x9ad8ff, transmission: 0.3, roughness: 0.05, clearcoat: 1, emissive: 0x2a6aa0, emissiveIntensity: 0.25 });
const tears = [0, 1, 2, 3].map(i => { const t = sphere(0.009, TEAR, 0, 0, 0, 10); t.scale.set(0.8, 1.2, 0.8); ver.userData.head.add(t); t.visible = false; return t; });
function cry(t, on) { tears.forEach((tr, i) => { tr.visible = on; const s2 = i % 2 ? 1 : -1; const f = ((t * 1.3 + i * 0.5) % 1); tr.position.set(s2 * (0.06 + 0.01 * f), 0.165 - 0.12 * f, 0.172 - 0.02 * f); }); }
onHide.push(() => cry(0, false));
function verAt(p, ry, face, t, ps = {}) { return place(ver, [ZX + p[0], 0, p[2]], ry, ps, face, t); }
function holdUp(d, o, p = [0, -0.07, 0.04], r = [0, 0, 0], arm = [-1.7, 0, 0.45], elb = -1.3) { d.userData.arms[0].rotation.set(...arm); d.userData.elbows[0].rotation.set(elb, 0, 0); d.userData.hands[0].add(o); o.position.set(...p); o.rotation.set(...r); o.visible = true; d.updateMatrixWorld(true); return o; }
const tape = prop((() => { const g = new THREE.Group(); const ym = M({ color: 0xf0c830, roughness: 0.5 }); g.add(cyl(0.04, 0.04, 0.025, M({ color: 0xd83a3a, roughness: 0.4 }), 0, 0, 0, 20)); g.children[0].rotation.x = Math.PI / 2; g.add(box(0.026, 0.004, 0.32, ym, 0.0, -0.02, 0.17)); return g; })());
const tissue = prop((() => { const g = new THREE.Group(); const m = M({ color: 0xffffff, roughness: 0.9 }); for (let i = 0; i < 3; i++) { const b = box(0.09, 0.09, 0.004, m, (i - 1) * 0.01, i * 0.008, 0); b.rotation.set(i * 0.3, i * 0.4, i * 0.2); g.add(b); } return g; })());
// Kleider über dem Arm (Anprobe) + fliegender Hoodie
const pileD = prop((() => { const g = new THREE.Group(); [0xd8345a, 0xf29ac8, 0x1c2a6e].forEach((c, i) => { const d = hangDress(c, 0.6, { weit: 0.1 }); d.position.set(0, 0.0, i * 0.04); d.rotation.set(0, 0, Math.PI / 2 - 0.2); d.scale.setScalar(0.85); g.add(d); }); return g; })());
const hoodieFly = prop((() => { const g = new THREE.Group(); const hm = M({ color: 0x8a7a96, roughness: 0.95 }); g.add(box(0.5, 0.55, 0.08, hm, 0, 0, 0, 0.04)); for (const sx of [-1, 1]) { const sl = box(0.14, 0.5, 0.07, hm, sx * 0.32, -0.05, 0, 0.035); sl.rotation.z = sx * 0.5; g.add(sl); } g.add(box(0.3, 0.14, 0.02, M({ color: 0x7a6a86, roughness: 0.95 }), 0, -0.12, 0.045, 0.01)); return g; })());
// Zu Hause: Kleid am Schrank, dann auf dem Boden mit Brösel
const KMAT = leK.userData.kleidMat;
const hangK = prop(hangDress(0x1c2a6e, 1.25, { mat: KMAT, weit: 0.3 }));
const HOOK = V(-1.53, 1.9, 1.25);
const flatK = prop((() => { const g = new THREE.Group(); const d = hangDress(0x1c2a6e, 1.15, { mat: KMAT, weit: 0.34 }); d.rotation.set(-Math.PI / 2, 0, 0); d.scale.set(1, 1, 0.3); g.add(d);
  const hm = M({ color: 0xe8963a, roughness: 0.9 }); const geo = new THREE.BoxGeometry(0.0018, 0.0018, 0.02); const n = 1400; const ih = new THREE.InstancedMesh(geo, hm, n); let sd = 7; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < n; i++) { const zz = 0.15 + r() * 1.3; const w = (0.085 + 0.34 * Math.pow(Math.max(0, zz - 0.32) / 1.15, 1.2)) * 1.35 * (zz < 0.32 ? 1 : 1); const xx = (r() - 0.5) * 2 * w * 0.95;
    e.set(Math.PI / 2 + (r() - 0.5) * 0.5, r() * 6, 0); q.setFromEuler(e); mx.compose(V(xx, 0.055 + r() * 0.01, zz), q, V(1, 1, 1)); ih.setMatrixAt(i, mx); } g.add(ih); g.userData.hairs = ih; return g; })());
const FLAT = V(-0.85, 0.005, 0.55);

// ---------- 2D-Helfer ----------
const stamp = (t, word, t0) => x => HUD.fixStamp(x, s, W, H, word, clamp((t - t0) / 1.0));
const tag8 = (t, t0 = 0) => x => HUD.badge(x, s, 'TAG 8', since(t, t0, 0.2), HUD.COL.gruen);
function flashback7(t) { return x => { HUD.badge(x, s, '⏪ VOR 7 TAGEN · 03:12', 1, HUD.COL.lila); x.fillStyle = 'rgba(60,40,90,0.12)'; x.fillRect(0, 0, W, H); }; }
const CLEANR = (licht = 'tag') => R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht });
const DAY = { ...L.DAYROOM, exp: 1.04 };
const ROOMSTAND = [0.15, 0, 0.35];
function faceCam(d, k, dist0, dist1, side = 0.0, up = 0.0, fov = 40, y = 0.15) { const m = wpos(d.userData.head, [0, y, 0.14]); const n = wpos(d.userData.head, [0, y, 1]).sub(wpos(d.userData.head, [0, y, 0])).normalize(); const sideV = V(n.z, 0, -n.x);
  const p0 = m.clone().addScaledVector(n, dist0).addScaledVector(sideV, side).add(V(0, up, 0)), p1 = m.clone().addScaledVector(n, dist1).addScaledVector(sideV, side * 0.9).add(V(0, up, 0)); return { pos: p0.lerp(p1, ease(k)), target: m.clone(), fov, shadow: 2 }; }
const catAt = (p, ry, pose = 'sit', t = 0, grumpy = false) => { cat.visible = true; cat.scale.setScalar(1); cat.position.set(...p); cat.rotation.set(0, ry, 0); cat.userData.pose(pose, t); for (const k of ['eye1', 'eye-1']) cat.userData[k] && cat.userData[k].scale.set(1, grumpy ? 0.45 : 1, 1); cat.updateMatrixWorld(true); return cat; };
function hipsHands(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(0.1, 0, (i ? -1 : 1) * 0.75); U.elbows[i].rotation.set(-1.5, (i ? 1 : -1) * 0.2, 0); }); d.updateMatrixWorld(true); }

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
// 0–2 Intro (vorher): Ball-Outfit = Hoodie mit Gürtel
SH[0] = [(k, t) => { CLEANR(); const d = place(leH, ROOMSTAND, -0.1, {}, 'smug', t); hipsHands(d); return { c: cam([0.05, 1.38, 3.1], [0.08, 1.34, 2.7], [0.15, 1.05, 0.35], [0.15, 1.08, 0.35], k, 48, 5), mode: DAY, draw: tag8(t) }; }];
SH[1] = [(k, t) => { CLEANR(); const ry = -0.25 + 0.7 * ease(k); const d = place(leH, ROOMSTAND, ry, {}, 'grin', t); hipsHands(d); d.position.y = 0.02 * Math.abs(Math.sin(t * 6)); d.updateMatrixWorld(true);
  return { c: cam([1.25, 1.3, 3.1], [1.1, 1.28, 2.85], [0.15, 1.0, 0.35], [0.15, 1.02, 0.35], k, 48, 4), mode: DAY, draw: x => { tag8(t)(x); HUD.arrowLabel(x, s, 'BALL-OUTFIT ✨', proj(head(d, 0.32)), [540, 470], since(t, Wt('outfit') - 0.15, 0.25)); } }; }];
SH[2] = [(k, t) => { CLEANR(); const d = place(leH, ROOMSTAND, 0.15, {}, 'smug', t); hipsHands(d); catAt([-1.25, 0.62, 0.2], 1.35, 'sit', t, true); cat.userData.head.rotation.y = 0.3; cat.updateMatrixWorld(true);
  const bp = wpos(d.userData.torso, [0, 0.19, 0.22]); const hp = wpos(d.userData.torso, [0, 0.4, 0.22]);
  return { c: { pos: bp.clone().add(V(0.3 - 0.05 * ease(k), 0.3, 1.75 - 0.15 * ease(k))), target: bp.clone().add(V(-0.15, 0.12, 0)), fov: 46, shadow: 3 }, mode: DAY,
    draw: x => { HUD.arrowLabel(x, s, 'HOODIE 🙃', proj(hp), [300, 470], since(t, Wt('hoodie') - 0.15, 0.25)); HUD.arrowLabel(x, s, 'GÜRTEL 🤨', proj(bp), [760, 1560], since(t, Wt('gürtel') - 0.15, 0.25)); } }; }];
// 3–5 Rückblende + Problem (wie F7)
SH[3] = [(k, t) => { R(); const d = sitBed(t, 'smug'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 1.6, h.y + 0.08, h.z + 0.7], [h.x + 1.3, h.y + 0.05, h.z + 0.55], [h.x, h.y - 0.22, h.z], [h.x, h.y - 0.2, h.z], k, 46, 4), mode: NIGHT, draw: flashback7(t) }; },
  (k, t) => { R(); phoneOnBed(); const kk = clamp(k / 0.62); const p0 = V(-0.45, 0, -0.1), p1 = V(PH_BED.x + 0.02, PH_BED.y - 0.005, PH_BED.z + 0.02); cat.visible = true; cat.position.lerpVectors(p0, p1, ease(kk)); cat.position.y += Math.sin(kk * Math.PI) * 0.45; cat.rotation.set(0, -Math.PI / 2, 0); cat.userData.pose(kk < 1 ? 'walk' : 'stand', t);
    if (kk >= 1) { const sq = Math.max(0, 1 - (k - 0.62) / 0.15); cat.scale.set(1 + 0.1 * sq, 1 - 0.15 * sq, 1 + 0.1 * sq); } else cat.scale.setScalar(1);
    return { c: cam([-0.95, 0.95, 1.2], [-1.0, 0.92, 1.1], [-1.0, 0.55, -0.12], [-1.15, 0.6, -0.12], k, 54, 4), mode: NIGHT, draw: x => { flashback7(t)(x); if (k > 0.64) bigLabel(x, '*PLOPP* ✓ GESENDET', [540, 520], clamp((k - 0.64) / 0.12), '#ffd43b'); } }; },
  (k, t) => { R(); const d = sitBed(t, 'shock'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 0.8, h.y, h.z + 0.3], [h.x + 0.7, h.y, h.z + 0.26], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: NIGHT,
    draw: x => { dim(0.45)(x); phoneUI(x, 1, { msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊', k: clamp(k * 2.5) }], t }); flashback7(t)(x); } }; }];
SH[4] = [(k, t) => { R(); const d = lena(ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.7], [h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: flashback7(t) }; }];
SH[5] = [(k, t) => { R(); const d = lena(ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.02, h.z + 1.05], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.06, h.z], k, 42, 3), mode: NIGHT,
    draw: x => { HUD.arrowLabel(x, s, 'KAPUZE SEIT KLASSE 7', proj(wpos(d.userData.head, [0.13, 0.36, 0])), [700, 420], since(t, Wt('kapuze'), 0.25) * (t < Wt('ball') - 0.2 ? 1 : 0)); ballPanel(x, 7, clamp((t - Wt('ball') + 0.1) / 1.8), { y: 330 }); } }; }];
// 6–7 Ihr habt kommentiert: Kleid.
const KO = t => K.KOMM(t, S(6) + 0.2, 'mia.sunny', 'KLEID!!! bitte ein richtiges ballkleid für lena 😭👗', '3.412', '· Folge 6');
SH[6] = [(k, t) => { CLEANR(); const d = place(leH, ROOMSTAND, -0.15, {}, 'neutral', t); hipsHands(d); return { c: cam([0.05, 1.55, 3.2], [0.07, 1.55, 3.0], [0.12, 1.6, 0.3], [0.12, 1.6, 0.3], k, 48, 5), mode: DAY, draw: x => { KO(t)(x); tag8(t, S(6))(x); } }; }];
SH[7] = [(k, t) => { CLEANR(); const d = place(leH, ROOMSTAND, 0.0, {}, 'grin', t); hipsHands(d); return { c: faceCam(d, k, 1.25, 1.05, 0.0, 0.0, 40, 0.1), mode: DAY, draw: x => { tag8(t, S(6))(x); bigLabel(x, '👗 KLEID', [540, 430], since(t, S(7) - 0.05, 0.25), '#ff8ac8'); } }; }];
// 8–9 Letztes Kleid: Einschulung mit Dino (Polaroid)
const PHOTOC = { pos: V(60.1, 1.62, 2.6), target: V(60.05, 1.6, 0), fov: 40, shadow: 3 };
SH[8] = [(k, t) => { hideAll(); return { c: PHOTOC, mode: L.PHOTO, draw: x => { K.karo(x); HUD.polaroid(x, s, W, H, kidSnap, 'lena, 1. klasse 🎒', since(t, S(8) - 0.05, 0.4), { y: 800, rot: -0.06 + 0.03 * k }); } }; }];
SH[9] = [(k, t) => { hideAll(); return { c: PHOTOC, mode: L.PHOTO, draw: x => { K.karo(x); x.save(); const z = 1 + 0.12 * ease(k); x.translate(W / 2, 800 * s); x.scale(z, z); x.translate(-W / 2, -800 * s); HUD.polaroid(x, s, W, H, kidSnap, 'lena, 1. klasse 🎒', 1, { y: 800, rot: -0.03 }); x.restore();
  HUD.arrowLabel(x, s, 'DINO 🦖', [W * 0.5, 905 * s], [780, 330], since(t, Wt('dino') - 0.15, 0.25)); } }; }];
// 10–14 Verbesserung 1: ein richtiger Laden, Größe? Hoodie XXL
SH[10] = [(k, t) => { hideAll(); const d = place(leH, [ZX - 4.6 + 1.6 * k, 0.12, 3.7], Math.PI / 2 - 0.1, { walk: t * 7, amp: 0.45 }, 'neutral', t); BELT.visible = false; const lp = d.position; return { c: { pos: AT(0.5, 1.45, 4.45), target: V(lp.x, 1.2, lp.z), fov: 46, shadow: 6 }, mode: STREET }; }];
SH[11] = [(k, t) => { hideAll(); place(leH, [ZX + 1.2 + 1.0 * k, 0.12, 3.4], Math.PI / 2 - 0.15, { walk: t * 7, amp: 0.4 }, 'smug', t); BELT.visible = false; return { c: camP([4.0, 1.5, 6.4], [3.7, 1.55, 6.2], [0.6, 2.3, 2.4], [0.8, 2.3, 2.4], k, 58, 7), mode: STREET,
  draw: x => HUD.arrowLabel(x, s, 'GLANZSTÜCK 👗', proj(AT(-0.3, 3.15, 2.6)), [540, 470], since(t, Wt('laden') - 0.1, 0.25)) }; }];
const LP = [0.45, 0, 0.15], VP = [-0.15, 0, 0.5];
function shopPair(t, fl, fv) { const d = place(leH, [ZX + LP[0], 0, LP[2]], fv === null ? -1.06 : -0.45, {}, fl, t); BELT.visible = false; if (fv === null) return [d]; const o = verAt(VP, 1.4, fv, t); return [d, o]; }
SH[12] = [(k, t) => { hideAll(); const [d, o] = shopPair(t, 'neutral', 'grin'); holdUp(o, tape, [0, -0.08, 0.05], [0.3, 0, 0.2], [-1.3, 0, 0.3], -0.9);
  return { c: camP([1.3, 1.5, 2.2], [1.2, 1.48, 2.05], [0.15, 1.2, 0.33], [0.15, 1.22, 0.33], k, 54, 4), mode: LADEN, draw: x => bubble(x, 'GRÖSSE? 📏', [330, 470], since(t, Wt('größe') - 0.25, 0.25), 60) }; }];
SH[13] = [(k, t) => { hideAll(); const [d] = shopPair(t, 'smug', null); return { c: faceCam(d, k, 1.15, 1.0, 0.2, 0.0, 40, 0.1), mode: LADEN }; }];
SH[14] = [(k, t) => { hideAll(); const [d, o] = shopPair(t, 'smug', 'shock'); bigEyes(o, 1.0 + 0.25 * since(t, S(14), 0.3)); holdUp(o, tape, [0, -0.08, 0.05], [0.3, 0, 0.2], [-1.3, 0, 0.3], -0.9);
  return { c: camP([1.2, 1.5, 2.05], [1.1, 1.48, 1.95], [0.15, 1.25, 0.33], [0.15, 1.25, 0.33], k, 52, 4), mode: LADEN,
    draw: x => { bubble(x, 'HOODIE XXL 😎', [600, 470], since(t, Wt('hoodie', 1) - 0.1, 0.25), 66); stamp(t, 'LADEN', S(14) + 0.75)(x); } }; }];
// 15–18 Verbesserung 2: anprobieren (eng → hüpfen, Tüll → passt nicht durch die Tür)
const CABX = 5.3, CABZ = -1.6;   // Kabine 0 (Öffnung bei x 4,8)
SH[15] = [(k, t) => { hideAll(); curtain(1); const d = place(leH, [ZX + 4.25, 0, -1.25], -1.25, {}, 'angst', t); BELT.visible = false; const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-1.25, 0, (i ? -1 : 1) * 0.25); U.elbows[i].rotation.set(-0.6, 0, 0); }); d.updateMatrixWorld(true);
  const hp = wpos(U.hands[0]).lerp(wpos(U.hands[1]), 0.5); E.scene.add(pileD); pileD.position.copy(hp).add(V(0, 0.12, 0.0)); pileD.scale.setScalar(0.65); pileD.rotation.set(0, -1.25, 0); pileD.visible = true; const o = verAt([4.75, 0, -0.45], -2.52, 'grin', t);
  return { c: camP([2.7, 1.45, 1.1], [2.8, 1.43, 0.95], [4.5, 1.05, -0.9], [4.5, 1.05, -0.9], k, 64, 5), mode: LADEN, draw: x => HUD.arrowLabel(x, s, '× 37 👗', proj(pileD.position), [760, 470], since(t, S(15) + 0.4, 0.25)) }; }];
SH[16] = [(k, t) => { hideAll(); curtain(0); CUR.rotation.y = 0.04 * Math.sin(t * 14) * (1 - k); CAB.updateMatrixWorld(true); const fk = clamp((k - 0.25) / 0.6);
  if (fk > 0) { E.scene.add(hoodieFly); hoodieFly.visible = true; const p0 = AT(CABX, 2.0, CABZ), p1 = AT(4.1, 0.08, -0.9); hoodieFly.position.lerpVectors(p0, p1, fk); hoodieFly.position.y = 2.0 + (0.08 - 2.0) * fk + Math.sin(fk * Math.PI) * 0.6; hoodieFly.rotation.set(fk * 3.0, fk * 4, fk * 1.5); if (fk >= 1) hoodieFly.rotation.set(-Math.PI / 2, 0.4, 0); }
  return { c: camP([3.15, 1.5, 0.3], [3.2, 1.5, 0.15], [4.6, 1.3, -1.45], [4.5, 1.2, -1.4], k, 52, 5), mode: LADEN, draw: x => HUD.arrowLabel(x, s, 'TSCHÜSS HOODIE 👋', proj(fk > 0 ? hoodieFly.position : AT(CABX, 2.0, CABZ)), [300, 470], since(t, S(16) + 0.5, 0.25)) }; }];
onHide.push(() => { CUR.rotation.y = 0; });
const hop = (t) => Math.abs(Math.sin(Math.PI * (t * 2.4))) * 0.13;
SH[17] = [(k, t) => { hideAll(); curtain(1); const d = place(leE, [ZX + CABX - 0.1, 0, CABZ], -Math.PI / 2, {}, 'angst', t); const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(0, 0, (i ? -1 : 1) * 0.05); }); d.updateMatrixWorld(true);
    return { c: camP([2.85, 1.25, -0.55], [3.0, 1.24, -0.65], [5.15, 0.9, -1.6], [5.15, 0.92, -1.6], k, 46, 4), mode: LADEN, draw: x => HUD.arrowLabel(x, s, 'ENG 😬', proj(wpos(U.hips, [0, -0.15, 0.2])), [760, 470], since(t, Wt('eng') - 0.15, 0.25)) }; },
  (k, t) => { hideAll(); curtain(1); const p = AT(4.5 - 1.1 * k, 0, -1.45 + 0.6 * k); const d = place(leE, [p.x, hop(t), p.z], -Math.PI / 2 + 0.55, {}, 'angst', t); const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.3, 0, (i ? -1 : 1) * (0.5 + 0.3 * hop(t) / 0.13)); U.elbows[i].rotation.set(-0.3, 0, 0); }); U.legs.forEach(l => { l.rotation.z = 0; }); d.updateMatrixWorld(true);
    const hp = head(d, -0.2); return { c: { pos: AT(2.8, 1.3, 1.05), target: hp.clone().add(V(0, -0.4, 0)), fov: 58, shadow: 4 }, mode: LADEN,
      draw: x => { const n = Math.floor(t * 2.4); bubble(x, n % 2 ? 'HÜPF! 🐰' : 'HÜPF!', [760 - (n % 2) * 380, 470], clamp((t * 2.4 - n) * 3), 58); } }; }];
SH[18] = [(k, t) => { hideAll(); curtain(1); const d = place(leT, [ZX + CABX - 0.35, 0, CABZ], -Math.PI / 2, {}, 'grin', t); hipsHands(d); const puff = 1 + 0.06 * Math.max(0, 1 - k * 3) * Math.sin(k * 40); d.userData.rock.scale.set(puff, 1, puff); d.updateMatrixWorld(true);
    return { c: camP([2.75, 1.3, 0.2], [2.85, 1.28, 0.05], [4.9, 0.85, -1.5], [4.9, 0.87, -1.5], k, 52, 5), mode: LADEN, draw: x => HUD.arrowLabel(x, s, 'TÜLL × 1000 ☁️', proj(wpos(d.userData.hips, [0, -0.3, 0.6])), [760, 470], since(t, Wt('tüll') - 0.15, 0.25)) }; },
  (k, t) => { hideAll(); curtain(1); const push = 0.03 * Math.sin(t * 9); const d = place(leT, [ZX + 4.95 + push, 0, CABZ], -Math.PI / 2, {}, 'angst', t); const U = d.userData; U.rock.scale.set(0.5, 1, 1.45); U.arms.forEach((a, i) => { a.rotation.set(-1.4, 0, (i ? -1 : 1) * 0.55); U.elbows[i].rotation.set(-0.2, 0, 0); }); d.updateMatrixWorld(true); const sk = shake(t, S(18) + (Wt('tür') - S(18)), 0.02);
    return { c: { pos: AT(2.75, 1.4, -1.6).add(sk), target: AT(4.85, 1.0, -1.6), fov: 62, shadow: 4 }, mode: LADEN, draw: x => { HUD.arrowLabel(x, s, 'STECKT FEST 😵', proj(AT(4.8, 1.0, -1.1)), [300, 1560], since(t, Wt('tür') - 0.1, 0.25)); stamp(t, 'ANPROBE', Wt('passt') + 0.3)(x); } }; }];
// 19–22 Verbesserung 3: das richtige Kleid
SH[19] = [(k, t) => { hideAll(); curtain(0); CUR.rotation.y = 0.02 * Math.sin(t * 8); CAB.updateMatrixWorld(true); const o = verAt([3.95, 0, -0.15], 2.1, 'neutral', t); o.userData.arms.forEach((a, i) => { a.rotation.set(-0.5, 0, (i ? -1 : 1) * 0.3); o.userData.elbows[i].rotation.set(-1.6, 0, 0); }); o.updateMatrixWorld(true);
  return { c: camP([2.85, 1.45, -1.0], [2.95, 1.45, -1.05], [4.8, 1.2, -1.55], [4.8, 1.2, -1.55], k, 50, 5), mode: LADEN, draw: x => K.glint(x, proj(AT(4.8, 1.2 + 0.4 * Math.sin(t * 3), -1.6 + 0.3 * Math.cos(t * 2))), 0.4 + t * 0.4, 50) }; }];
SH[20] = [(k, t) => { hideAll(); curtain(clamp(k * 2.5)); const d = place(leK, [ZX + CABX - 0.25, 0, CABZ], -Math.PI / 2, {}, 'grin', t); K.glitter(d, t, -0.1); const hp = head(d, -0.25);
  return { c: { pos: AT(2.7 + 0.2 * ease(k), 1.2, -1.35), target: hp.clone().add(V(0, -0.38, 0)), fov: 62, shadow: 4 }, mode: LADEN, draw: x => K.glint(x, proj(wpos(d.userData.torso, [0.05, 0.4, 0.2])), 0.3 + t * 0.5, 46) }; }];
const KSTAND = [4.25, 0, -1.2];
function kleidStand(t, face = 'grin', ry = -1.15) { const d = place(leK, [ZX + KSTAND[0], 0, KSTAND[2]], ry, {}, face, t); d.userData.arms.forEach((a, i) => { a.rotation.set(0.05, 0, (i ? -1 : 1) * 0.28); }); d.updateMatrixWorld(true); return d; }
const T21 = [
  (k, t) => { hideAll(); curtain(1); const d = kleidStand(t); const f = wpos(d.userData.hips, [0, -0.8, 0.45]); return { c: { pos: AT(2.75, 0.45 + 0.6 * ease(k), -0.35), target: f.clone().lerp(head(d, -0.2), 0.3 + 0.4 * ease(k)), fov: 54, shadow: 4 }, mode: LADEN, draw: x => HUD.arrowLabel(x, s, 'LANG ✓', proj(f), [760, 1560], 1) }; },
  (k, t) => { hideAll(); curtain(1); const d = kleidStand(t, 'grin', -1.15 + 0.4 * Math.sin(k * 3)); const c = wpos(d.userData.hips, [0, 0.1, 0.25]); return { c: { pos: c.clone().add(V(-1.4, 0.2, 0.9)), target: c.clone().add(V(0, 0.05, 0)), fov: 46, shadow: 4 }, mode: LADEN, draw: x => HUD.arrowLabel(x, s, 'DUNKELBLAU ✓', proj(c), [300, 470], 1) }; },
  (k, t) => { hideAll(); curtain(1); const d = kleidStand(t); const c = wpos(d.userData.torso, [0, 0.3, 0.2]); const N = [[0.05, 0.35], [-0.08, 0.22], [0.1, 0.12], [-0.03, 0.42]];
    return { c: { pos: c.clone().add(V(-0.55 + 0.06 * ease(k), 0.05, 0.3)), target: c.clone(), fov: 40, shadow: 2 }, mode: LADEN, draw: x => { N.forEach(([a, b], i) => K.glint(x, proj(wpos(d.userData.torso, [a, b, 0.2])), 0.3 + t * 0.6 + i * 0.4, 34)); HUD.arrowLabel(x, s, 'GLITZER ✓', proj(c), [760, 470], 1); } }; }];
SH[21] = [(k, t) => { const b1 = Wt('dunkelblau') + 0.3, b2 = Wt('mit', 2) - 0.12, a = S(21) - 0.04, e = S(22) - 0.04; const j = t < b1 ? 0 : t < b2 ? 1 : 2; const [sa, sb] = [[a, b1], [b1, b2], [b2, e]][j]; return T21[j](clamp((t - sa) / (sb - sa)), t); }];
SH[22] = [(k, t) => { hideAll(); curtain(1); const o = verAt([3.45, 0, -0.2], 0.55, 'sad', t); cry(t, true); holdUp(o, tissue, [0, -0.09, 0.05], [0, 0, 0], [-2.1 + 0.08 * Math.sin(t * 7), 0, 0.3], -1.6); kleidStand(t, 'grin');
  return { c: faceCam(o, k, 1.25, 1.05, -0.15, 0.0, 40, 0.05), mode: LADEN, draw: x => { bubble(x, 'SO SCHÖÖN 😭', [760, 470], since(t, Wt('weinen') - 0.2, 0.25), 58); stamp(t, 'KLEID', Wt('weinen') + 0.3)(x); } }; }];
// 23–25 Zu Hause: Kleid an den Schrank, Brösel liegt drauf, Katzenhaare
SH[23] = [(k, t) => { CLEANR(); E.scene.add(hangK); hangK.visible = true; hangK.position.copy(HOOK).add(V(0, 0.15 * (1 - ease(clamp(k * 1.6))), 0)); hangK.rotation.set(0, Math.PI / 2, 0);
  const turn = ease(clamp((k - 0.55) / 0.35)); const d = place(leH, [-0.85, 0, 0.75], -0.94 + 1.83 * turn, {}, 'grin', t); BELT.visible = false; const U = d.userData; const up = 1 - ease(clamp((k - 0.55) / 0.3)); U.arms[1].rotation.set(-2.3 * up - 0.1, 0, -0.25); U.elbows[1].rotation.set(-0.3 * up, 0, 0); d.updateMatrixWorld(true);
  return { c: cam([0.55, 1.45, 1.85], [0.45, 1.43, 1.8], [-1.15, 1.2, 0.95], [-1.15, 1.2, 0.95], k, 56, 4), mode: DAY, draw: x => HUD.arrowLabel(x, s, '👗 SICHER?', proj(hangK.position.clone().add(V(0, -0.45, 0))), [300, 470], since(t, Wt('schrank') - 0.15, 0.25)) }; }];
SH[24] = [(k, t) => { CLEANR(); E.scene.add(flatK); flatK.visible = true; flatK.position.copy(FLAT); flatK.rotation.set(0, -0.5, 0); flatK.userData.hairs.visible = false; const cp = flatK.localToWorld(V(0, 0.08, 0.75));
  catAt([cp.x, 0.07, cp.z], -0.5 + Math.PI * 0.5, 'lie', t); cat.userData.head.rotation.set(0.15, 0.2 * Math.sin(t * 1.5), 0); cat.updateMatrixWorld(true);
  const cc = V(cp.x, 0.12, cp.z); return { c: { pos: cc.clone().add(V(1.05 - 0.1 * ease(k), 0.95, -0.35)), target: cc.clone().add(V(0.1, 0, -0.25)), fov: 50, shadow: 3 }, mode: DAY,
    draw: x => { bigLabel(x, '⏱️ 10 SEK. SPÄTER', [540, 430], since(t, S(24) - 0.05, 0.2), '#ffd43b'); bubble(x, 'PRRR 😌', [700, 1560], since(t, Wt('brösel') - 0.1, 0.25), 54); } }; }];
SH[25] = [(k, t) => { CLEANR(); E.scene.add(flatK); flatK.visible = true; flatK.position.copy(FLAT); flatK.rotation.set(0, -0.5, 0); flatK.userData.hairs.visible = true; flatK.updateMatrixWorld(true); const cp = flatK.localToWorld(V(0, 0.05, 0.7));
  catAt([cp.x - 0.55, 0, cp.z - 0.2], 1.2, 'sit', t); const c2 = flatK.localToWorld(V(0, 0.05, 0.55));
  return { c: { pos: c2.clone().add(V(0.85 - 0.08 * ease(k), 0.95 - 0.1 * ease(k), 0.1)), target: c2.clone().add(V(-0.2, 0, 0)), fov: 46, shadow: 3 }, mode: DAY,
    draw: x => { HUD.arrowLabel(x, s, 'KATZENHAARE 🧡', proj(c2), [300, 470], since(t, Wt('katzenhaaren') - 0.2, 0.25)); K.counter(x, 'HAARE', '∞', since(t, Wt('orangen') - 0.1, 0.2), 1560); } }; }];
// 26 Vorher/Nachher-Wisch + Regler 63 → 71
let vnA = null, vnB = null, VNC = null;
function vnShots() { if (vnA) return; CLEANR(); const d0 = place(leH, ROOMSTAND, 0, {}, 'neutral', 0); hipsHands(d0); VNC = { pos: V(0.15, 1.2, 3.05), target: V(0.15, 1.0, 0.35), fov: 44, shadow: 4 }; vnA = K.shot(VNC, DAY); hideAll();
  CLEANR(); place(leK, ROOMSTAND, 0, {}, 'grin', 0); vnB = K.shot(VNC, DAY); hideAll(); }
SH[26] = [(k, t) => { vnShots(); CLEANR(); place(leK, ROOMSTAND, 0, {}, 'grin', t); const wk = clamp((t - Wt('nachher') + 0.15) / 0.35);
    return { c: VNC, mode: DAY, draw: x => { x.drawImage(vnA, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(vnB, 0, 0); x.restore(); x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } HUD.badge(x, s, wk < 0.5 ? 'VORHER' : 'NACHHER', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); } }; },
  (k, t) => { CLEANR(); const d = place(leK, ROOMSTAND, -0.12, {}, 'grin', t); K.glitter(d, t, 0.14); return { c: cam([-0.05, 1.3, 3.3], [-0.05, 1.3, 3.1], [0.1, 1.15, 0.3], [0.1, 1.15, 0.3], k, 50, 5), mode: DAY, draw: x => HUD.chadMeter(x, s, 63, 71, clamp(k * 1.1), { y: 330, titel: 'STAND NACH TAG 8', links: 'HOODIE-GOBLIN', rechts: 'BALLKÖNIGIN', emos: ['🧌', '😬', '🙂', '👑'] }) }; }];
// 27–28 Überleitung: Jonas fragt nach Walzer, Augenringe
SH[27] = [(k, t) => { CLEANR(); const d = place(leK, ROOMSTAND, 0.0, {}, 'shock', t); handsUp(d); d.userData.head.rotation.x = 0.22; d.updateMatrixWorld(true); phoneInHand(d); const h = head(d);
  return { c: cam([h.x + 0.35, h.y - 0.1, h.z + 1.3], [h.x + 0.3, h.y - 0.1, h.z + 1.15], [h.x, h.y - 0.3, h.z], [h.x, h.y - 0.3, h.z], k, 44, 3), mode: DAY,
    draw: x => { dim(0.4)(x); phoneUI(x, since(t, S(27) - 0.04, 1), { uhr: '18:42', msgs: [{ me: true, text: 'kleid gekauft 👗✨', status: '✓✓ gesehen' }, { text: 'nice!! du kannst doch walzer oder? 💃', k: clamp((t - Wt('walzer') + 0.6) * 2.5) }] }); } }; }];
SH[28] = [(k, t) => { CLEANR(); const d = place(leK, ROOMSTAND, 0.1, {}, 'sad', t); const eL = wpos(d.userData.head, [-0.06, 0.138, 0.19]), eR = wpos(d.userData.head, [0.06, 0.138, 0.19]);
  return { c: faceCam(d, k, 0.85, 0.75, 0.05, 0.0, 40, 0.17), mode: DAY, draw: x => { HUD.arrowLabel(x, s, 'AUGENRINGE 🌑', proj(eR), [760, 470], since(t, Wt('augenringe') - 0.15, 0.25)); HUD.arrowLabel(x, s, 'DUNKLER ALS 👗', proj(eL), [300, 1560], since(t, Wt('dunkler') - 0.1, 0.25)); } }; }];
// 29–31 Abstimmung TANZEN / SCHLAF mit Hervorhebung
const VSD = (side, a) => x => { if (a <= 0) return; x.save(); x.fillStyle = `rgba(12,12,18,${0.58 * a})`; x.fillRect(side ? W / 2 : 0, 0, W / 2, H); x.restore(); };
const voteF = (p0, p1, mode) => (k, t) => { hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i));
  const aL = mode === 0 ? since(t, S(29) - 0.04, 0.2) : 0, aR = mode === 1 ? since(t, S(30) - 0.04, 0.2) : 0; VS.L.scale.setScalar(mode === 0 ? 1.05 : 1); VS.R.scale.setScalar(mode === 1 ? 1.05 : 1); VS.L.userData.setFace(mode === 0 ? 'grin' : 'neutral'); VS.R.userData.setFace(mode === 1 ? 'grin' : 'sad');
  return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: L.STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, unter: 'LENA MACHT, WAS IHR WÄHLT →' }); VSD(1, aL)(x); VSD(0, aR)(x); } }; };
SH[29] = [voteF([-300, 1.0, 8.4], [-300, 1.0, 8.0], 0)]; SH[30] = [voteF([-300, 1.0, 8.0], [-300, 1.0, 7.7], 1)]; SH[31] = [voteF([-300, 1.0, 7.7], [-300, 1.0, 7.4], 2)];

K.finish(SH, { KEY: { lena: 'pink', outfit: 'gelb', abiball: 'gelb', hoodie: 'rot', gürtel: 'rot', brösel: 'gelb', kater: 'gelb', versehen: 'rot', schwarm: 'pink', jonas: 'blau', problem: 'rot', kapuze: 'rot', '7': 'gelb', kommentiert: 'gelb', kleid: 'pink', einschulung: 'gelb', dino: 'gruen',
    verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', '3': 'gruen', laden: 'pink', größe: 'blau', xxl: 'rot', anprobieren: 'pink', eng: 'rot', hüpfen: 'gelb', tüll: 'pink', tür: 'rot', richtige: 'gruen', lang: 'gruen', dunkelblau: 'blau', glitzersteinen: 'gelb', weinen: 'blau',
    schrank: 'lila', '10': 'gelb', orangen: 'gelb', katzenhaaren: 'rot', vorher: 'rot', nachher: 'gruen', ballkleid: 'gruen', walzer: 'pink', augenringe: 'rot', dunkler: 'rot', 'papp-jonas': 'pink', tanzen: 'pink', schlafen: 'blau', zocken: 'rot', wort: 'gelb' },
  NUM: { sieben: '7', fünf: '5', zehn: '10' }, CAPY: { 8: 0.8, 9: 0.8, 27: 0.8, 29: 0.62, 30: 0.62, 31: 0.62 } });
