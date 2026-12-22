// Staffel 2 „Lena“ – Folge 7: MONOBRAUE (Verlierer Abstimmung 3). Intro (vorher): will Augenbrauen zupfen – hat nur eine. Timing f7/plan/timeline.json
// Neu ab F7: Lenas neue Haare (haare.js, stil 'offen'), eigene Brauen (Monobraue als buschiger Balken / zwei geschwungene Brauen).
import { initSerie, L, NEBEN, addBun } from './serie.js';
import { buildHautarzt, HX } from './hautarzt.js';
import { signTex } from './friseur.js';
import { glasses } from './optiker.js';
import { LENA_TAG1, addLena, makeCat, makePhone } from './lena.js';
import { addHaare } from './haare.js';
import { panel, txt, rr, F } from './hud.js';
const K = await initSerie(7, { lena: true });
const { THREE, E, V, ease, clamp, person, prop, onHide, hideAll, place, proj, wpos, cam, room, S, Wt, since, head, shake, HUD, s, W, H, M, box, sphere, cyl, Z } = K;
const R = (st = {}) => { hideAll(); room({ kakerlake: false, ...st }); };
const dim = (a) => x => { x.fillStyle = `rgba(0,0,0,${a})`; x.fillRect(0, 0, W, H); };
const NIGHT = { ...L.NIGHT, exp: 1.18, hemi: [0x8a96d8, 0x3a2a3a, 1.1] };

// ---------- Figuren + Requisiten (Rückblende wie F6) ----------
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
function sitBed(t, face = 'neutral', hood = true, hands = true) { const d = lena(SEAT, Math.PI / 2, { sit: true, seatH: 0.6 }, face, t, hood);
  if (hands) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.75, 0, (i ? -1 : 1) * 0.22); U.elbows[i].rotation.set(-1.25, 0, (i ? 1 : -1) * 0.35); }); U.head.rotation.x = 0.28; d.updateMatrixWorld(true); }
  return d; }
// ---------- 2D: Handy-Chat + Abiball-Karte (wie F6) ----------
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
  } else if (mode === 'kahl') { // direkt nach dem Wachs (nur die Mitte): zwei buschige Hälften bleiben, Mitte gerötet
    for (const sx of [-1, 1]) { const pts = []; for (let i = 0; i <= 8; i++) { const x = sx * (0.04 + i * 0.064 / 8); const y = 0.236 + 0.003 * Math.cos(x * 30); pts.push(V(x, y, SK(x, y) + 0.011)); }
      g.add(taperTube(pts, 0.0105, u => 0.7 + 0.3 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)), 40));
      for (let i = 0; i < 55; i++) { const x = sx * (0.042 + r() * 0.06); const y = 0.236 + (r() - 0.5) * 0.016; const h = box(0.0016, 0.011 + r() * 0.008, 0.0016, BM, x, y, SK(x, y) + 0.016 + r() * 0.004); h.rotation.set((r() - 0.5) * 0.8, 0, (r() - 0.5) * 1.6 - sx * 0.3); h.castShadow = false; g.add(h); } }
    const pts = []; for (let i = 0; i <= 14; i++) { const x = -0.036 + i * 0.072 / 14; pts.push(V(x, 0.236, SK(x, 0.236) + 0.004)); } const red = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.013, 10, false), new THREE.MeshStandardMaterial({ color: 0xf07a7a, roughness: 0.6, transparent: true, opacity: 0.55 })); red.scale.set(1, 1, 1); g.add(red);
  } else { // zwei sauber geschwungene Brauen, innen etwas kräftiger, außen spitz
    for (const sx of [-1, 1]) { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; const x = sx * (0.024 + u * 0.082); const y = 0.226 + 0.014 * Math.sin(Math.min(1, u / 0.72) * Math.PI / 2) - 0.012 * Math.max(0, (u - 0.72) / 0.28) ** 1.5; pts.push(V(x, y, SK(x, y) + 0.016)); }
      const b = taperTube(pts, 0.0076, u => (0.75 + 0.25 * Math.sin(Math.min(1, u * 2.2) * Math.PI / 2)) * (1 - 0.8 * Math.max(0, (u - 0.6) / 0.4) ** 1.3), 40); b.scale.set(1, 0.85, 1); g.add(b); } }
  U.myBrows = g; return g; }
// Ketchup im Mundwinkel + Krümel (aus addLena, Tag-1-Ekel) bei der gepflegten Lena ausblenden
function cleanUp(d) { const U = d.userData; U.crumbs && (U.crumbs.visible = false); U.head.children.forEach(c => { if (!c.isMesh) return; const p = c.position; if ((Math.abs(p.x - 0.042) < 0.001 && Math.abs(p.y - 0.078) < 0.001) || (p.z > 0.15 && p.y > 0.015 && p.y < 0.045 && c.geometry?.parameters?.width < 0.01)) c.visible = false; }); }
const goldGlasses = () => { const g = glasses('rund', 0xd4a84a); g.traverse(o => { if (o.isMesh && o.material && !o.material.transparent) { o.material = o.material.clone(); o.material.metalness = 0.9; o.material.roughness = 0.22; o.material.color.set(0xd8ac50); } }); return g; };
// ---------- Stand ----------
const LENA_NEU = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0.29, stink: 0.35 };   // nach Folge 2
const LENA_GLATT = { ...LENA_NEU, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.75 };   // nach Folge 4
const LENA_WEISS = { ...LENA_GLATT, zaehne: 0, fliegen: 0, stink: 0.15 };                       // nach Folge 5
const LENA_BRILLE = { ...LENA_WEISS, brille: 'keine', frisur: 'ohne', monobraue: 0, flecken: 0.25 };            // nach Folge 6 (goldene Brille kommt als Objekt), neue Haare
export const LENA_BRAUEN = { ...LENA_BRILLE, schuhe: 'sneaker' };                                // nach Folge 7 = + zwei Brauen (browsOf 'neu')
function mkLena(st, brow, gl) { const d = addLena(person(st), { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); browsOf(d, brow); cleanUp(d); if (gl) d.userData.head.add(goldGlasses()); return d; }
const leM = mkLena(LENA_BRILLE, 'mono', true);      // vorher (zu Hause, mit Brille)
const leMK = mkLena(LENA_BRILLE, 'mono', false);    // im Studio (Brille ab)
const leNK = mkLena(LENA_BRILLE, 'neu', false);
const leBK = mkLena(LENA_BRILLE, 'kahl', false);   // direkt nach dem Ratsch     // im Studio nach dem Zupfen
const leN = mkLena(LENA_BRAUEN, 'neu', true);       // nachher
// Loch im linken Turnschuh (großer Zeh mit Socke schaut raus)
{ const f = leN.userData.feet[0]; const hole = new THREE.Mesh(new THREE.CircleGeometry(0.03, 20), M({ color: 0x141414, roughness: 0.9 })); hole.position.set(0.028, 0.035, 0.15); hole.rotation.x = -0.9; f.add(hole);
  const toe = sphere(0.024, M({ color: 0xd9d6cc, roughness: 0.95 }), 0.028, 0.04, 0.152, 14); toe.scale.set(1, 0.7, 1); f.add(toe);
  const frayM = M({ color: 0xeaeaea, roughness: 0.9 }); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const fr = box(0.003, 0.003, 0.009, frayM, 0.028 + Math.cos(a) * 0.026, 0.035 + Math.sin(a) * 0.018, 0.15 + Math.sin(a) * 0.012); fr.rotation.set(-0.9, 0, a); f.add(fr); } }
const bigEyes = (d, g) => d.userData.eyes.forEach(e => e.scale.setScalar(g));

// ---------- Requisiten ----------
const tweez = () => { const g = new THREE.Group(); const sm = M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.2 }); for (const s2 of [-1, 1]) { const b = box(0.007, 0.1, 0.0025, sm, s2 * 0.005, 0, 0); b.rotation.z = s2 * 0.05; g.add(b); } g.add(box(0.012, 0.012, 0.003, sm, 0, -0.05, 0)); return g; };
const twL = prop(tweez()), twK = prop(tweez());
function lupe(rg = 0.045) { const g = new THREE.Group(); const fm = M({ color: 0x2a2a30, roughness: 0.35, metalness: 0.4 }); const ring = new THREE.Mesh(new THREE.TorusGeometry(rg, rg * 0.12, 10, 40), fm); g.add(ring);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(rg, 32), new THREE.MeshPhysicalMaterial({ color: 0xdff0ff, transparent: true, opacity: 0.22, roughness: 0.02, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })); g.add(gl);
  const hd = cyl(rg * 0.16, rg * 0.2, rg * 2.4, M({ color: 0x8a4a2a, roughness: 0.5 }), 0, -rg * 2.3, 0, 12); g.add(hd); return g; }
const lupeS = prop(lupe(0.045)), lupeXL = prop(lupe(0.2));
const waxPot = prop((() => { const g = new THREE.Group(); g.add(cyl(0.07, 0.065, 0.09, M({ color: 0xf4f0ea, roughness: 0.3 }), 0, 0.045, 0, 24)); const w = cyl(0.064, 0.064, 0.01, new THREE.MeshPhysicalMaterial({ color: 0xe8a838, roughness: 0.15, clearcoat: 1, emissive: 0x4a2a00, emissiveIntensity: 0.3 }), 0, 0.085, 0, 24); g.add(w);
  const sp = box(0.018, 0.18, 0.004, M({ color: 0xd8b888, roughness: 0.6 }), 0.02, 0.15, 0); sp.rotation.z = -0.3; g.add(sp); g.add(sphere(0.012, new THREE.MeshPhysicalMaterial({ color: 0xe8a838, roughness: 0.15, clearcoat: 1 }), 0.042, 0.075, 0, 10)); return g; })());
// Wachs auf der Stirn (folgt der Braue) + Stoffstreifen
const WAXM = new THREE.MeshPhysicalMaterial({ color: 0xe0a030, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.88, emissive: 0x3a2000, emissiveIntensity: 0.25 });
function waxOn(d) { const pts = []; for (let i = 0; i <= 8; i++) { const x = -0.042 + i * 0.084 / 8; const y = 0.236; pts.push(V(x, y, SK(x, y) + 0.012)); } const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.016, 12, false), WAXM); w.scale.y = 1; d.userData.head.add(w);
  const cloth = new THREE.Group(); d.userData.head.add(cloth); const cm = M({ color: 0xf6f2ea, roughness: 0.9 }); for (let i = 0; i < 5; i++) { const x = -0.05 + (i + 0.5) * 0.1 / 5; const y = 0.237; const z = SK(x, y) + 0.03; const b = box(0.0205, 0.046, 0.002, cm, x, y, z); b.rotation.y = Math.atan2(x, z) * 0.95; cloth.add(b); }
  cloth.add(box(0.03, 0.05, 0.003, M({ color: 0x6ac0f0, roughness: 0.5 }), 0.064, 0.237, SK(0.06, 0.237) + 0.032)); cloth.children.at(-1).rotation.y = 0.45;
  return { w, cloth }; }
const WX = waxOn(leMK); onHide.push(() => { WX.w.visible = false; WX.cloth.visible = false; });
// abgezogener Streifen mit der kompletten „Raupe“
function stripWithBrow() { const g = new THREE.Group(); g.add(box(0.13, 0.06, 0.003, M({ color: 0xf6f2ea, roughness: 0.9 }), 0, 0, 0)); g.add(box(0.11, 0.03, 0.002, WAXM, 0, 0, 0.002));
  const pts = []; for (let i = 0; i <= 10; i++) { const x = -0.045 + i * 0.09 / 10; pts.push(V(x, -0.004 * Math.exp(-((x / 0.03) ** 2)) + 0.003 * Math.cos(x * 30), 0.006)); } g.add(taperTube(pts, 0.0105, u => 0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.02)), 60));
  let sd = 5; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; for (let i = 0; i < 70; i++) { const h = box(0.0016, 0.012 + r() * 0.008, 0.0016, BM, -0.045 + r() * 0.09, (r() - 0.5) * 0.016, 0.01); h.rotation.set(0, 0, (r() - 0.5) * 1.6); g.add(h); }
  return g; }
const strip = prop(stripWithBrow());
// Kosmetikerin: rosa Kittel-Shirt, dunkler Dutt
const kos = person({ ...NEBEN, hautfarbe: 0.25, oberteil: 'tshirt', shirtFarbe: '#e86a9a', brille: 'keine', bauch: 0.1 }); addBun(kos, 0x2a1a14);
{ const lip = kos.userData.lipU?.material; if (lip) lip.color.set(0xb84a62); }
// Katze im Wäscheberg: Wäsche-Haufen (zu Hause, sauber gefaltet war gestern)
const pile = new THREE.Group(); E.scene.add(pile); onHide.push(() => { pile.visible = false; }); { const cols = [0x8a7a96, 0xd8d0c0, 0x3a4a6a, 0xe8a0b8, 0x5a5a62, 0xf4f0e6, 0x6a8a6a]; let sd = 9; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < 22; i++) { const a = r() * 7, d = r() * 0.3; const b = box(0.3 + r() * 0.15, 0.05 + r() * 0.03, 0.22 + r() * 0.1, M({ color: cols[i % 7], roughness: 1 }), Math.cos(a) * d, 0.04 + (0.3 - d) * 0.7 * r() + i * 0.004, Math.sin(a) * d, 0.025); b.rotation.set((r() - 0.5) * 0.6, r() * 3, (r() - 0.5) * 0.6); b.castShadow = true; b.receiveShadow = true; pile.add(b); }
  const sock = box(0.05, 0.03, 0.16, M({ color: 0xffffff, roughness: 1 }), 0.12, 0.3, 0.05, 0.012); sock.rotation.set(0.2, 0.6, 0.4); pile.add(sock); }
const PILE = V(1.25, 0, 0.75); pile.position.copy(PILE);

const stamp = (t, word, t0) => x => HUD.fixStamp(x, s, W, H, word, clamp((t - t0) / 1.0));
const tag7 = (t, t0 = 0) => x => HUD.badge(x, s, 'TAG 7', since(t, t0, 0.2), HUD.COL.gruen);
function flashback6(t) { return x => { HUD.badge(x, s, '⏪ VOR 6 TAGEN · 03:12', 1, HUD.COL.lila); x.fillStyle = 'rgba(60,40,90,0.12)'; x.fillRect(0, 0, W, H); }; }
const CLEANR = (licht = 'tag') => R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht });
const DAY = { ...L.DAYROOM, exp: 1.04 };
const ROOMSTAND = [0.15, 0, 0.35];
function faceCam(d, k, dist0, dist1, side = 0.0, up = 0.0, fov = 40, y = 0.15) { const m = wpos(d.userData.head, [0, y, 0.14]); const n = wpos(d.userData.head, [0, y, 1]).sub(wpos(d.userData.head, [0, y, 0])).normalize(); const sideV = V(n.z, 0, -n.x);
  const p0 = m.clone().addScaledVector(n, dist0).addScaledVector(sideV, side).add(V(0, up, 0)), p1 = m.clone().addScaledVector(n, dist1).addScaledVector(sideV, side * 0.9).add(V(0, up, 0)); return { pos: p0.lerp(p1, ease(k)), target: m.clone(), fov, shadow: 2 }; }
const BROW = d => wpos(d.userData.head, [0, 0.236, 0.16]);
const catAt = (p, ry, pose = 'sit', t = 0, grumpy = false) => { cat.visible = true; cat.scale.setScalar(1); cat.position.set(...p); cat.rotation.set(0, ry, 0); cat.userData.pose(pose, t); for (const k of ['eye1', 'eye-1']) cat.userData[k] && cat.userData[k].scale.set(1, grumpy ? 0.45 : 1, 1); cat.updateMatrixWorld(true); return cat; };
// Hand mit Pinzette an der Braue (rechter Arm)
function pluck(d, t, o, k = 1) { const U = d.userData; U.arms[0].rotation.set(-2.35 * k, 0, -0.1 * k); U.elbows[0].rotation.set(-1.45 * k + 0.08 * Math.sin(t * 9), 0, 0); d.updateMatrixWorld(true); U.head.add(o); o.position.set(0.085, 0.275 + 0.006 * Math.sin(t * 9), SK(0.08, 0.24) + 0.06); o.rotation.set(-0.5, 0.3, 0.55); o.visible = true; d.updateMatrixWorld(true); }

// ---------- Kosmetikstudio (Hautarzt-Gebäude als „Kosmetik Glanzpunkt“, x = 350) ----------
const P = buildHautarzt(E); const PA = P.A; const ZX = HX;
PA.sign.material = M({ map: signTex('KOSMETIK GLANZPUNKT', '#c8527a', '#ffffff', 1024, 150, 82) });
P.root.traverse(o => { if (o.isMesh && o.material?.map?.image && o.geometry?.parameters?.width === 0.6 && o.geometry?.parameters?.height === 0.4) o.material = M({ map: signTex('KOSMETIK', '#ffffff', '#c8527a', 512, 200, 80) }); });
P.root.children.forEach(g => { if (g.isGroup && g.children.some(c => c.isMesh && Math.abs(c.position.x + 0.3) < 0.01 && Math.abs(c.position.y - (2.8 - 0.45)) < 0.01)) g.visible = false; });
const PRAXIS = { skyTop: 0x4f96ee, skyHor: 0xd2eaff, fog: 0xdcecff, fogD: 0.0025, key: [0xfff4e6, 1.5, [0.3, 0.75, 0.8]], hemi: [0xfff6f0, 0x9a8a88, 0.85], fill: 0.3, rim: [0xfff0e0, 0.45], env: 0.55, clouds: true, stars: false, vig: 0.18, bloom: 0.07, exp: 0.88, sat: 1.12, con: 1.08 };
const STREET = { ...L.STREET, exp: 0.9 };
const camP = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => cam([ZX + p0[0], p0[1], p0[2]], [ZX + p1[0], p1[1], p1[2]], [ZX + t0[0], t0[1], t0[2]], [ZX + t1[0], t1[1], t1[2]], k, fov, shadow);
const SEAT4 = [ZX + 0.02, 0, 0];
function chairPose(d, face, t, grip = 0) { place(d, SEAT4, Math.PI / 2, { sit: true, seatH: 0.58, lean: -0.92 }, face, t); d.userData.head.rotation.x = -0.25;
  d.userData.arms.forEach((a, i) => { a.rotation.set(-0.2 + 0.25 * grip, 0, (i ? -1 : 1) * (0.35 + 0.25 * grip)); d.userData.elbows[i].rotation.set(-0.9 + 0.5 * grip, 0, 0); }); d.updateMatrixWorld(true); PA.spot && PA.spot.target.position.copy(head(d, 0.1)); return d; }
function kosAt(p, ry, face, t, ps = { hold: true }) { return place(kos, [ZX + p[0], 0, p[2]], ry, ps, face, t); }
function holdUp(d, o, p = [0, -0.07, 0.04], r = [0, 0, 0], arm = [-1.7, 0, 0.45], elb = -1.3) { d.userData.arms[0].rotation.set(...arm); d.userData.elbows[0].rotation.set(elb, 0, 0); d.userData.hands[0].add(o); o.position.set(...p); o.rotation.set(...r); o.visible = true; d.updateMatrixWorld(true); return o; }
const KSIDE = [-0.48, 0, 0.62];
// Rekord-Wand: gerahmte Wachsstreifen an der linken Wand
function frameTex(name, cm, gold) { const c = document.createElement('canvas'); c.width = 512; c.height = 360; const x = c.getContext('2d'); x.fillStyle = gold ? '#fff8e6' : '#f6f2ea'; x.fillRect(0, 0, 512, 360);
  x.fillStyle = '#f0e8d8'; x.fillRect(46, 110, 420, 80); x.fillStyle = 'rgba(224,160,48,0.8)'; x.fillRect(60, 125, 392, 50); x.strokeStyle = '#3a2416'; x.lineCap = 'round';
  for (let i = 0; i < (gold ? 220 : 120); i++) { const u = gold ? 80 + Math.random() * 352 : 120 + Math.random() * 270; x.lineWidth = 2 + Math.random() * 2; x.beginPath(); x.moveTo(u, 150 + (Math.random() - 0.5) * 22); x.lineTo(u + (Math.random() - 0.5) * 10, 150 + (Math.random() - 0.5) * 26); x.stroke(); }
  x.fillStyle = '#3a2416'; x.font = 'bold 46px Poppins'; x.textAlign = 'center'; x.fillText(name, 256, 268); x.font = 'bold 38px Poppins'; x.fillStyle = gold ? '#c8527a' : '#7a6a5a'; x.fillText(cm, 256, 320);
  if (gold) { x.fillStyle = '#d4a020'; x.font = 'bold 40px Poppins'; x.fillText('🏆 REKORD', 256, 66); } else { x.fillStyle = '#9a8a7a'; x.font = 'bold 32px Poppins'; x.fillText('Rekord', 256, 62); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const WALLF = []; { const RWk = 2.6; const fr = [['Herr Kaiser', '14 cm', -1.95, 1.95, false], ['Oma Gerda', '12 cm', -1.45, 1.6, false], ['B. (2019)', '15 cm', -1.95, 1.45, false]];
  for (const [n, cm, z, y, g] of fr) { const f = new THREE.Group(); f.position.set(ZX - RWk + 0.03, y, z); f.rotation.y = Math.PI / 2; E.scene.add(f); f.add(box(0.36, 0.27, 0.025, M({ color: 0x3a2a1a, roughness: 0.5 }), 0, 0, 0)); const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.225), new THREE.MeshStandardMaterial({ map: frameTex(n, cm, false), roughness: 0.7 })); pl.position.z = 0.014; f.add(pl); }
  const f = new THREE.Group(); f.position.set(ZX - RWk + 0.03, 1.72, -1.15); f.rotation.y = Math.PI / 2; E.scene.add(f); f.visible = false; WALLF.push(f); onHide.push(() => { f.visible = false; });
  f.add(box(0.5, 0.37, 0.035, M({ color: 0xd4a84a, metalness: 0.8, roughness: 0.3 }), 0, 0, 0)); const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.31), new THREE.MeshStandardMaterial({ map: frameTex('LENA', 'dickste Mitte', true), roughness: 0.7 })); pl.position.z = 0.019; f.add(pl); }
const LENAF = WALLF[0];

// ---------- Abstimmung 4: KLEID vs HEELS (wie F6) ----------
const dressP = new THREE.Group(); { const dm = M({ color: 0xe0407a, roughness: 0.5, metalness: 0.1 }); const pts = []; for (let i = 0; i <= 10; i++) { const k = i / 10; pts.push(new THREE.Vector2(0.03 + 0.05 * Math.pow(k, 1.6) + (k < 0.25 ? 0.012 * Math.sin(k * 12) : 0), -k * 0.26)); }
  const skirt = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), dm); skirt.material.side = THREE.DoubleSide; dressP.add(skirt); dressP.add(box(0.004, 0.06, 0.004, M({ color: 0xc8ccd2, metalness: 0.8 }), 0, 0.03, 0)); const hk = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0025, 6, 16, Math.PI), M({ color: 0xc8ccd2, metalness: 0.8 })); hk.position.y = 0.065; dressP.add(hk);
  for (const sx of [-1, 1]) dressP.add(box(0.008, 0.03, 0.004, dm, sx * 0.02, 0.01, 0)); dressP.position.set(0, -0.02, 0.07); }
const heelP = new THREE.Group(); { const hm = M({ color: 0xc81e2a, roughness: 0.3, metalness: 0.15 }); const sole = box(0.05, 0.01, 0.16, hm, 0, 0.0, 0); sole.rotation.x = -0.55; heelP.add(sole); heelP.add(box(0.012, 0.09, 0.012, hm, 0, -0.04, -0.07)); heelP.add(box(0.052, 0.035, 0.05, hm, 0, 0.04, 0.05, 0.012)); heelP.position.set(0, -0.07, 0.06); heelP.rotation.y = 0.6; }
const VS = K.voteSet(LENA_BRAUEN, dressP, heelP, ['#e0407a', '#c81e2a']); [VS.L, VS.R].forEach(d => { addLena(d, { hood: false, chip: false, schuppen: false, haare: false }); addHaare(d, { stil: 'offen', farbe: 0xd6a24a }); browsOf(d, 'neu'); cleanUp(d); d.userData.head.add(goldGlasses()); });
const VOPTS = [{ wort: 'KLEID', zeile: 'Shoppen gehen – mit Brösel im Nacken.' }, { wort: 'HEELS', zeile: 'Laufen lernen auf zehn Zentimetern.' }];

// ---------- Shots (33 Sätze) ----------
const SH = [];
// 0–2 Intro (vorher): will Augenbrauen zupfen – hat nur eine. Lena am Spiegel (rechte Wand, x = RW)
const hmir = prop((() => { const g = new THREE.Group(); g.add(cyl(0.07, 0.07, 0.012, M({ color: 0xe86a9a, roughness: 0.4 }), 0, 0, 0, 28)); g.children[0].rotation.x = Math.PI / 2; const gl = cyl(0.06, 0.06, 0.004, new THREE.MeshStandardMaterial({ color: 0xd8e4f0, metalness: 0.95, roughness: 0.06 }), 0, 0, 0.007, 28); gl.rotation.x = Math.PI / 2; g.add(gl); g.add(box(0.025, 0.1, 0.012, M({ color: 0xe86a9a, roughness: 0.4 }), 0, -0.11, 0, 0.005)); return g; })());
function atMirror(t, face = 'smug', k = 1) { CLEANR(); const d = place(leM, ROOMSTAND, -0.1, {}, face, t); pluck(d, t, twL, k); const U = d.userData; U.arms[1].rotation.set(-1.25, 0, -0.35); U.elbows[1].rotation.set(-1.35, 0, 0); d.updateMatrixWorld(true); U.hands[1].add(hmir); hmir.position.set(0, -0.12, 0.05); hmir.rotation.set(-1.0, 0.5, 0); hmir.visible = true; d.updateMatrixWorld(true); return d; }
SH[0] = [(k, t) => { const d = atMirror(t, 'smug', 0.9); const h = head(d); return { c: cam([h.x - 0.1, 1.5, h.z + 2.3], [h.x - 0.08, 1.5, h.z + 1.95], [h.x, 1.32, h.z], [h.x, 1.35, h.z], k, 48, 4), mode: DAY, draw: tag7(t) }; }];
SH[1] = [(k, t) => { const d = atMirror(t, 'smug'); return { c: faceCam(d, k, 1.15, 1.0, -0.2, 0.03, 40, 0.12), mode: DAY,
  draw: x => { tag7(t)(x); HUD.arrowLabel(x, s, 'PINZETTE ✓', proj(wpos(twL)), [300, 470], since(t, Wt('zupfen') - 0.2, 0.25)); } }; }];
SH[2] = [(k, t) => { const d = atMirror(t, k > 0.35 ? 'angst' : 'smug', 0.75); const b = BROW(d);
  return { c: faceCam(d, k, 0.85, 0.75, -0.05, 0.02, 40, 0.2), mode: DAY, draw: x => { HUD.arrowLabel(x, s, 'NUR EINE 🐛', proj(b), [760, 470], since(t, Wt('eine') - 0.15, 0.25)); K.counter(x, 'AUGENBRAUEN', '1', since(t, Wt('eine'), 0.2), 1560); } }; }];
// 3–5 Rückblende + Problem (wie F6)
SH[3] = [(k, t) => { R(); const d = sitBed(t, 'smug'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 1.6, h.y + 0.08, h.z + 0.7], [h.x + 1.3, h.y + 0.05, h.z + 0.55], [h.x, h.y - 0.22, h.z], [h.x, h.y - 0.2, h.z], k, 46, 4), mode: NIGHT, draw: flashback6(t) }; },
  (k, t) => { R(); phoneOnBed(); const kk = clamp(k / 0.62); const p0 = V(-0.45, 0, -0.1), p1 = V(PH_BED.x + 0.02, PH_BED.y - 0.005, PH_BED.z + 0.02); cat.visible = true; cat.position.lerpVectors(p0, p1, ease(kk)); cat.position.y += Math.sin(kk * Math.PI) * 0.45; cat.rotation.set(0, -Math.PI / 2, 0); cat.userData.pose(kk < 1 ? 'walk' : 'stand', t);
    if (kk >= 1) { const sq = Math.max(0, 1 - (k - 0.62) / 0.15); cat.scale.set(1 + 0.1 * sq, 1 - 0.15 * sq, 1 + 0.1 * sq); } else cat.scale.setScalar(1);
    return { c: cam([-0.95, 0.95, 1.2], [-1.0, 0.92, 1.1], [-1.0, 0.55, -0.12], [-1.15, 0.6, -0.12], k, 54, 4), mode: NIGHT, draw: x => { flashback6(t)(x); if (k > 0.64) bigLabel(x, '*PLOPP* ✓ GESENDET', [540, 520], clamp((k - 0.64) / 0.12), '#ffd43b'); } }; },
  (k, t) => { R(); const d = sitBed(t, 'shock'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 0.8, h.y, h.z + 0.3], [h.x + 0.7, h.y, h.z + 0.26], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: NIGHT,
    draw: x => { dim(0.45)(x); phoneUI(x, 1, { msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊', k: clamp(k * 2.5) }], t }); flashback6(t)(x); } }; }];
SH[4] = [(k, t) => { R(); const d = lena(ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.7], [h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: flashback6(t) }; }];
SH[5] = [(k, t) => { R(); const d = lena(ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.02, h.z + 1.05], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.06, h.z], k, 42, 3), mode: NIGHT,
    draw: x => { HUD.arrowLabel(x, s, 'KAPUZE SEIT KLASSE 7', proj(wpos(d.userData.head, [0.13, 0.36, 0])), [700, 420], since(t, Wt('kapuze'), 0.25) * (t < Wt('ball') - 0.2 ? 1 : 0)); ballPanel(x, 8, clamp((t - Wt('ball') + 0.1) / 1.8), { y: 330 }); } }; }];
// 6–7 Und jetzt das, was knapp verloren hat: Monobraue.
const KO = t => K.KOMM(t, S(6) + 0.2, 'tami.lol', 'MONOBRAUE!! die geht ja von ohr zu ohr 😭', '2.871', '· Folge 4');
SH[6] = [(k, t) => { CLEANR(); place(leM, ROOMSTAND, -0.15, {}, 'neutral', t); return { c: cam([0.05, 1.55, 3.2], [0.07, 1.55, 3.0], [0.12, 1.6, 0.3], [0.12, 1.6, 0.3], k, 48, 5), mode: DAY, draw: x => { KO(t)(x); tag7(t, S(6))(x); } }; }];
SH[7] = [(k, t) => { CLEANR(); const d = place(leM, ROOMSTAND, 0.0, {}, 'grin', t); return { c: faceCam(d, k, 1.15, 0.95, 0.0, 0.02, 40, 0.16), mode: DAY, draw: x => { tag7(t, S(6))(x); bigLabel(x, '🐛 MONOBRAUE', [540, 430], since(t, S(7) - 0.05, 0.25), '#ffd43b'); } }; }];
// 8–10 Quer über die Stirn, Balken mit Gläsern, Brösel: Raupe
function ruler(x, a, b, k, label) { if (!a || !b || k <= 0) return; const e = ease(k); x.save(); x.strokeStyle = '#ffd43b'; x.lineWidth = 7 * s; x.lineCap = 'round'; const bx = a[0] + (b[0] - a[0]) * e, by = a[1] + (b[1] - a[1]) * e;
  x.beginPath(); x.moveTo(a[0], a[1] - 70 * s); x.lineTo(bx, by - 70 * s); x.stroke(); for (const p of [a, [bx, by]]) { x.beginPath(); x.moveTo(p[0], p[1] - 92 * s); x.lineTo(p[0], p[1] - 48 * s); x.stroke(); }
  if (k > 0.8) { x.globalAlpha = clamp((k - 0.8) / 0.2); x.font = F('bold', 62 * s); x.textAlign = 'center'; x.lineWidth = 10 * s; x.strokeStyle = '#1a1a24'; x.strokeText(label, (a[0] + b[0]) / 2, a[1] - 110 * s); x.fillStyle = '#ffd43b'; x.fillText(label, (a[0] + b[0]) / 2, a[1] - 110 * s); } x.restore(); }
SH[8] = [(k, t) => { CLEANR(); const d = place(leM, ROOMSTAND, 0.0, {}, 'neutral', t); const a = wpos(d.userData.head, [-0.105, 0.236, SK(0.1, 0.236) + 0.01]), b = wpos(d.userData.head, [0.105, 0.236, SK(0.1, 0.236) + 0.01]);
  return { c: faceCam(d, k, 0.9, 0.82, 0.0, 0.02, 40, 0.2), mode: DAY, draw: x => ruler(x, proj(a), proj(b), since(t, Wt('quer') - 0.1, 1.2), '21 CM 😱') }; }];
SH[9] = [(k, t) => { CLEANR(); const d = place(leM, ROOMSTAND, 0.25, {}, 'smug', t); return { c: faceCam(d, k, 1.05, 0.95, 0.15, 0.02, 40, 0.17), mode: DAY,
  draw: x => { HUD.arrowLabel(x, s, 'BALKEN 🚧', proj(BROW(d)), [760, 470], since(t, Wt('balken') - 0.15, 0.25)); HUD.arrowLabel(x, s, 'GLÄSER 👓', proj(wpos(d.userData.head, [0.06, 0.185, 0.19])), [300, 1560], since(t, Wt('gläsern') - 0.15, 0.25)); } }; }];
const BEDSIT = [-1.28, 0, -0.35];
function bedLena(t, face) { CLEANR(); const d = place(leM, BEDSIT, Math.PI / 2, { sit: true, seatH: 0.6 }, face, t); d.userData.head.rotation.set(0.05, -0.55, 0); d.updateMatrixWorld(true); return d; }
SH[10] = [(k, t) => { const d = bedLena(t, 'neutral'); catAt([-1.45, 0.62, 0.12], Math.PI * 0.9, 'sit', t); cat.userData.head.rotation.x = -0.1; cat.updateMatrixWorld(true); const h = head(d);
    return { c: cam([0.7, 1.25, 1.5], [0.6, 1.22, 1.4], [-1.3, 0.95, -0.1], [-1.3, 0.95, -0.1], k, 50, 4), mode: DAY }; },
  (k, t) => { const d = bedLena(t, 'angst'); const jump = Math.sin(clamp(k * 1.6) * Math.PI); catAt([-1.42, 0.62 + 0.18 * jump, 0.05 - 0.12 * ease(k)], Math.PI * 0.95, jump > 0.2 ? 'stand' : 'sit', t); cat.userData.head.rotation.x = -0.6; cat.updateMatrixWorld(true);
    const hp = wpos(cat.userData.head); const b = BROW(d); const mid = hp.clone().lerp(b, 0.5);
    return { c: cam([mid.x + 1.35, mid.y + 0.15, mid.z + 1.25], [mid.x + 1.25, mid.y + 0.15, mid.z + 1.15], [mid.x, mid.y - 0.05, mid.z], [mid.x, mid.y - 0.05, mid.z], k, 46, 3), mode: DAY,
      draw: x => { HUD.arrowLabel(x, s, 'RAUPE?! 🐛', proj(b), [300, 470], since(t, Wt('raupe') - 0.15, 0.25)); bubble(x, 'MIAU! 🐾', [760, 1560], since(t, Wt('spielen') - 0.25, 0.25), 54); } }; }];
// 11–12 Verbesserung Nummer eins: Kosmetikstudio
SH[11] = [(k, t) => { hideAll(); place(leM, [ZX - 5.2 + 1.8 * k, 0.12, 3.7], Math.PI / 2 - 0.25, { walk: t * 7, amp: 0.45 }, 'neutral', t); return { c: camP([-4.4, 1.45, 7.6], [-2.8, 1.45, 7.3], [-4.6, 1.9, 2.8], [-3.0, 1.9, 2.8], k, 52, 8), mode: STREET }; }];
SH[12] = [(k, t) => { hideAll(); place(leM, [ZX - 0.6 + 1.3 * k, 0.12, 3.5], Math.PI / 2 - 0.3, { walk: t * 7, amp: 0.4 }, 'smug', t); return { c: camP([0.4, 1.55, 9.0], [0.7, 1.6, 8.6], [0.3, 2.5, 2.4], [0.5, 2.5, 2.4], k, 58, 7), mode: STREET,
  draw: x => HUD.arrowLabel(x, s, 'KOSMETIKSTUDIO 💅', proj(V(ZX + 0.0, 3.15, 2.6)), [540, 470], since(t, Wt('kosmetikstudio') - 0.1, 0.25)) }; }];
// 13–14 Lupe, größere Lupe
SH[13] = [(k, t) => { hideAll(); const d = chairPose(leMK, 'neutral', t); const o = kosAt(KSIDE, Math.PI * 0.82, 'neutral', t); const b = BROW(d); holdUp(o, lupeS, [0, -0.07, 0.04], [0, 0, 0], [-1.55, 0, 0.35], -1.1); lupeS.position.set(0, -0.06 - 0.045 * 2.3, 0.03); lupeS.rotation.set(0, 0, Math.PI);
    const lp = wpos(lupeS); return { c: { pos: b.clone().lerp(lp, 0.5).add(V(0.45, 0.42, 0.62 - 0.08 * ease(k))), target: b.clone().lerp(lp, 0.5), fov: 44, shadow: 3 }, mode: PRAXIS,
      draw: x => HUD.arrowLabel(x, s, 'LUPE 🔍', proj(lp), [760, 470], since(t, Wt('lupe') - 0.2, 0.25)) }; }];
SH[14] = [(k, t) => { hideAll(); const d = chairPose(leMK, 'angst', t); const o = kosAt(KSIDE, Math.PI * 0.82, 'smug', t); holdUp(o, lupeXL, [0, -0.07, 0.04], [0, 0, 0], [-1.65, 0, 0.3], -0.6); lupeXL.position.set(0, -0.06 - 0.2 * 2.3, 0.04); lupeXL.rotation.set(0, 0, Math.PI); const lp = wpos(lupeXL); const b = BROW(d);
    return { c: { pos: lp.clone().lerp(b, 0.4).add(V(0.85, 0.5, 1.25 - 0.12 * ease(k))), target: lp.clone().lerp(b, 0.4).add(V(0, -0.05, 0)), fov: 46, shadow: 3 }, mode: PRAXIS,
      draw: x => HUD.arrowLabel(x, s, 'XXL 🔍', proj(lp), [300, 470], since(t, Wt('größere') - 0.15, 0.25)) }; }];
// 15–21 Wachs: drauf, festkrallen, 3-2-1, Ratsch, Raupe, Rekord-Wand
const WAXP = V(ZX - 0.35, 0.905, -1.95);
function potOnCounter(t, face) { E.scene.add(waxPot); waxPot.position.copy(WAXP); waxPot.rotation.set(0, 0.4, 0); waxPot.visible = true; const o = kosAt([0.15, 0, -1.45], Math.PI - 0.35, face, t); o.userData.arms[0].rotation.set(-0.9, 0, 0.1); o.userData.elbows[0].rotation.set(-0.7 + 0.1 * Math.sin(t * 6), 0, 0); o.updateMatrixWorld(true); return waxPot.position.clone(); }
SH[15] = [(k, t) => { hideAll(); const wp = potOnCounter(t, 'grin');
  return { c: { pos: wp.clone().add(V(-0.35 + 0.1 * ease(k), 0.55, 1.35)), target: wp.clone().add(V(0.15, 0.3, 0)), fov: 46, shadow: 4 }, mode: PRAXIS }; }];
SH[16] = [(k, t) => { hideAll(); const wp = potOnCounter(t, 'smug').add(V(0, 0.08, 0));
  return { c: { pos: wp.clone().add(V(-0.1, 0.22, 0.5 - 0.06 * ease(k))), target: wp.clone(), fov: 42, shadow: 2 }, mode: PRAXIS, draw: x => { K.glint(x, proj(wp.clone().add(V(0, 0.09, 0))), 0.4 + t * 0.4, 40); bigLabel(x, '🍯 WACHS', [540, 430], since(t, S(16) - 0.05, 0.25), '#ffd43b'); } }; }];
const waxFace = (d) => { WX.w.visible = true; WX.cloth.visible = false; };
SH[17] = [(k, t) => { hideAll(); const d = chairPose(leMK, 'angst', t); WX.w.visible = true; WX.cloth.visible = k > 0.5; const o = kosAt(KSIDE, Math.PI * 0.82, 'grin', t);
    return { c: faceCam(d, k, 0.95, 0.85, 0.25, 0.0, 40, 0.18), mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, 'WARM 🔥', proj(BROW(d)), [760, 470], since(t, Wt('warme') - 0.1, 0.25)) }; },
  (k, t) => { hideAll(); const d = chairPose(leMK, 'angst', t, 1); d.userData.head.rotation.z = 0.04 * Math.sin(t * 30); WX.w.visible = true; WX.cloth.visible = true; d.updateMatrixWorld(true); const hp = wpos(d.userData.hands[1]); const hc = head(d, 0);
    return { c: { pos: hc.clone().add(V(0.9, 0.55, 1.45)), target: hc.clone().add(V(0.25, -0.2, 0.1)), fov: 46, shadow: 3 }, mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, 'KRALL 😬', proj(hp), [760, 1560], since(t, Wt('krallt') - 0.1, 0.25)) }; }];
function countN(x, n, k) { if (k <= 0) return; const e = clamp(k / 0.15); x.save(); x.scale(s, s); x.translate(540, 470); const sc = 1.25 - 0.25 * ease(e); x.scale(sc, sc); x.globalAlpha = e; x.font = F('bold', 210); x.textAlign = 'center'; x.lineWidth = 16; x.strokeStyle = '#1a1a24'; x.strokeText(n, 0, 70); x.fillStyle = n === '1' ? '#ff4d4d' : '#ffd43b'; x.fillText(n, 0, 70); x.restore(); }
SH[18] = [(k, t) => { hideAll(); const d = chairPose(leMK, 'angst', t, 1); WX.w.visible = true; WX.cloth.visible = true; kosAt(KSIDE, Math.PI * 0.82, 'smug', t);
  bigEyes(d, 1.0 + 0.15 * clamp((t - S(18)) / 1.2));
  return { c: faceCam(d, k, 0.95, 0.78, 0.12, 0.0, 40, 0.17), mode: PRAXIS, draw: x => { const w3 = Wt('drei', 0), w2 = Wt('zwei', 1), w1 = Wt('eins', 1); const n = t >= w1 - 0.05 ? '1' : t >= w2 - 0.05 ? '2' : '3'; const t0 = n === '1' ? w1 : n === '2' ? w2 : w3; countN(x, n, since(t, t0 - 0.05, 0.6)); } }; }];
SH[19] = [(k, t) => { hideAll(); const d = chairPose(leBK, 'shock', t, 1); const o = kosAt(KSIDE, Math.PI * 0.82, 'grin', t); holdUp(o, strip, [0, -0.08, 0.06], [0.2, 0.3, 0.2], [-2.2, 0, 0.5], -0.4); const sk = shake(t, S(19), 0.03); const b = BROW(d);
  return { c: { pos: b.clone().add(V(0.7, 0.5, -0.8)).add(sk), target: b.clone().add(V(-0.05, 0.12, 0.2)), fov: 50, shadow: 3 }, mode: PRAXIS, draw: x => { bigLabel(x, 'RATSCH! 💥', [540, 430], since(t, S(19) - 0.02, 0.2), '#ff4d4d', 'rgba(255,255,255,0.92)', 78); } }; }];
SH[20] = [(k, t) => { hideAll(); const o = kosAt([0.1, 0, 0.2], 0, 'shock', t); o.userData.arms[0].rotation.set(-1.45, 0, 0.25); o.userData.elbows[0].rotation.set(-0.3, 0, 0); o.updateMatrixWorld(true); const hp = wpos(o.userData.hands[0]);
  E.scene.add(strip); strip.position.copy(hp).add(V(0.0, 0.08, 0.08)); strip.rotation.set(0, 0, -0.08 + 0.03 * Math.sin(t * 5)); strip.visible = true; const sp = strip.position.clone();
  return { c: { pos: sp.clone().add(V(0.06, 0.08, 0.85 - 0.1 * ease(k))), target: sp.clone().add(V(0, 0.02, 0)), fov: 40, shadow: 2 }, mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, 'RAUPEN-MITTE 🐛', proj(sp), [540, 1560], since(t, Wt('raupe', 1) - 0.15, 0.25)) }; }];
SH[21] = [(k, t) => { hideAll(); const lf = LENAF; lf.visible = true; const hang = ease(clamp((t - S(21)) / 0.9)); lf.position.y = 1.72 + 0.2 * (1 - hang); const o = kosAt([-1.95, 0, -0.75], -Math.PI / 2 + 0.25, 'smug', t); o.userData.arms[0].rotation.set(-1.9 * (1 - hang * 0.7), 0, 0.3); o.updateMatrixWorld(true); const fp = wpos(lf);
  return { c: camP([-0.6, 1.62, -1.25], [-0.72, 1.63, -1.32], [-2.6, 1.6, -1.25], [-2.6, 1.62, -1.28], k, 52, 4), mode: PRAXIS,
    draw: x => { HUD.arrowLabel(x, s, 'NEUER REKORD 🏆', proj(fp), [540, 470], since(t, Wt('wand') - 0.2, 0.25)); stamp(t, 'WACHS', Wt('rekorde') + 0.25)(x); } }; }];
// 22–24 Zupfen + formen, Ergebnis
SH[22] = [(k, t) => { hideAll(); const o = kosAt([0.35, 0, 0.55], -0.4, 'smug', t); holdUp(o, twK, [0, -0.08, 0.04], [0, 0, 0.3], [-1.6, 0, 0.35], -1.0); const tp = wpos(twK);
  return { c: { pos: tp.clone().add(V(-0.25, 0.12, 0.85 - 0.08 * ease(k))), target: tp.clone().add(V(0, -0.04, 0)), fov: 44, shadow: 3 }, mode: PRAXIS, draw: x => K.glint(x, proj(tp.clone().add(V(0, 0.04, 0))), 0.4 + t * 0.4, 36) }; }];
SH[23] = [(k, t) => { hideAll(); const d = chairPose(k < 0.55 ? leBK : leNK, 'neutral', t); const o = kosAt(KSIDE, Math.PI * 0.82, 'neutral', t); const b = wpos(d.userData.head, [0.07, 0.24, 0.15]); holdUp(o, twK, [0, -0.08, 0.04], [0, 0, 0.3], [-1.7, 0, 0.4], -1.1);
  twK.parent.remove(twK); E.scene.add(twK); twK.position.copy(b).add(V(0.02, 0.06 + 0.01 * Math.sin(t * 14), 0.04)); twK.rotation.set(0.5, 0.2, 1.2); twK.visible = true;
  return { c: faceCam(d, k, 0.95, 0.85, 0.22, 0.0, 40, 0.18), mode: PRAXIS, draw: x => { HUD.arrowLabel(x, s, 'ZUPF ✓', proj(b), [760, 470], since(t, Wt('zupfen', 1) - 0.1, 0.25)); HUD.arrowLabel(x, s, 'FORM ✓', proj(wpos(d.userData.head, [-0.07, 0.24, 0.15])), [300, 1560], since(t, Wt('formen') - 0.1, 0.25)); } }; }];
SH[24] = [(k, t) => { hideAll(); const d = chairPose(leNK, 'grin', t); d.userData.head.rotation.x = 0.05; d.updateMatrixWorld(true); const L1 = wpos(d.userData.head, [-0.065, 0.226, SK(0.065, 0.226) + 0.016]), R1 = wpos(d.userData.head, [0.065, 0.226, SK(0.065, 0.226) + 0.016]), M1 = wpos(d.userData.head, [0, 0.232, SK(0, 0.232) + 0.01]);
  return { c: faceCam(d, k, 0.92, 0.82, 0.0, 0.0, 40, 0.18), mode: PRAXIS, draw: x => { HUD.arrowLabel(x, s, 'ZWEI ✓', proj(L1), [300, 430], since(t, Wt('zwei', 2) - 0.1, 0.2)); HUD.arrowLabel(x, s, 'GESCHWUNGEN ✓', proj(R1), [780, 560], since(t, Wt('geschwungen') - 0.1, 0.2));
    HUD.arrowLabel(x, s, 'STIRN ✓', proj(M1), [540, 1560], since(t, Wt('stirn', 1) - 0.1, 0.2)); stamp(t, 'BRAUEN', Wt('stirn', 1) + 0.35)(x); } }; }];
// 25–26 Zu Hause: Brösel sucht seine Raupe (unter dem Bett, im Wäscheberg, in der Kapuze)
SH[25] = [(k, t) => { CLEANR(); place(leN, [1.25, 0, -0.1], -0.9, {}, 'grin', t); catAt([-0.3 + 0.5 * k, 0, 0.9 - 0.2 * k], 1.9, 'walk', t); cat.userData.head.rotation.x = 0.35 + 0.1 * Math.sin(t * 6); cat.updateMatrixWorld(true); const hp = wpos(cat.userData.head);
  return { c: cam([0.9, 0.75, 2.3], [0.8, 0.72, 2.15], [0.0, 0.5, 0.6], [0.15, 0.5, 0.6], k, 52, 4), mode: DAY, draw: x => HUD.arrowLabel(x, s, 'WO IST SIE? 🐛', proj(hp), [540, 470], since(t, Wt('sucht') - 0.1, 0.25)) }; }];
const T26 = [
  (k, t) => { CLEANR(); catAt([-0.82, 0, -0.75], Math.PI * 1.5, 'lie', t); cat.userData.head.rotation.x = 0.2; cat.position.x += 0.06 * Math.sin(t * 3); cat.updateMatrixWorld(true); const hp = wpos(cat.userData.head);
    return { c: cam([0.0, 0.3, 0.1], [-0.05, 0.3, 0.0], [-0.95, 0.18, -0.8], [-0.95, 0.18, -0.8], k, 48, 3), mode: DAY, draw: x => HUD.arrowLabel(x, s, 'UNTERM BETT ✗', proj(hp), [540, 470], since(t, Wt('bett') - 0.15, 0.2)) }; },
  (k, t) => { CLEANR(); pile.visible = true; catAt([PILE.x - 0.02, 0.12 + 0.05 * Math.sin(t * 4), PILE.z + 0.02], 0.6, 'lie', t); cat.updateMatrixWorld(true); const hp = wpos(cat.userData.head);
    return { c: cam([PILE.x + 0.5, 0.75, PILE.z + 1.1], [PILE.x + 0.45, 0.72, PILE.z + 1.0], [PILE.x, 0.25, PILE.z], [PILE.x, 0.25, PILE.z], k, 46, 3), mode: DAY, draw: x => HUD.arrowLabel(x, s, 'WÄSCHEBERG ✗', proj(hp), [300, 470], 1) }; },
  (k, t) => { CLEANR(); const d = place(leN, ROOMSTAND, Math.PI - 0.3, {}, 'shock', t); const hp0 = wpos(d.userData.torso, [0, 0.5, -0.2]); cat.visible = true; cat.scale.setScalar(0.62); cat.position.copy(hp0).add(V(0, -0.05, 0)); cat.rotation.set(0, -0.3, 0); cat.userData.pose('sit', t); cat.scale.setScalar(0.62); cat.updateMatrixWorld(true); const cp = wpos(cat.userData.head);
    return { c: { pos: cp.clone().add(V(0.6, 0.3, 0.95)), target: cp.clone().add(V(0, -0.12, 0)), fov: 44, shadow: 3 }, mode: DAY, draw: x => HUD.arrowLabel(x, s, 'KAPUZE ✓ 🐱', proj(cp), [760, 470], since(t, Wt('kapuze', 1) - 0.1, 0.2)) }; }];
SH[26] = [(k, t) => { const b1 = Wt('wäscheberg') - 0.25, b2 = Wt('sogar') - 0.1, a = S(26) - 0.04, e = S(27) - 0.04; const j = t < b1 ? 0 : t < b2 ? 1 : 2; const [sa, sb] = [[a, b1], [b1, b2], [b2, e]][j]; return T26[j](clamp((t - sa) / (sb - sa)), t); }];
// 27 Vorher/Nachher-Wisch + Regler 55 → 63
let vnA = null, vnB = null, VNC = null;
function vnShots() { if (vnA) return; CLEANR(); const d0 = place(leM, ROOMSTAND, 0, {}, 'neutral', 0); const h = head(d0); VNC = { pos: V(h.x + 0.04, h.y - 0.02, h.z + 1.0), target: V(h.x, h.y - 0.02, h.z), fov: 40, shadow: 3 }; vnA = K.shot(VNC, DAY); hideAll();
  CLEANR(); place(leN, ROOMSTAND, 0, {}, 'grin', 0); vnB = K.shot(VNC, DAY); hideAll(); }
SH[27] = [(k, t) => { vnShots(); CLEANR(); place(leN, ROOMSTAND, 0, {}, 'grin', t); const wk = clamp((t - Wt('nachher') + 0.15) / 0.35);
    return { c: VNC, mode: DAY, draw: x => { x.drawImage(vnA, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(vnB, 0, 0); x.restore(); x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } HUD.badge(x, s, wk < 0.5 ? 'VORHER' : 'NACHHER', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); } }; },
  (k, t) => { CLEANR(); const d = place(leN, ROOMSTAND, -0.12, {}, 'grin', t); K.glitter(d, t, 0.14); return { c: cam([-0.05, 1.3, 3.3], [-0.05, 1.3, 3.1], [0.1, 1.3, 0.3], [0.1, 1.3, 0.3], k, 50, 5), mode: DAY, draw: x => HUD.chadMeter(x, s, 55, 63, clamp(k * 1.1), { y: 330, titel: 'STAND NACH TAG 7', links: 'HOODIE-GOBLIN', rechts: 'BALLKÖNIGIN', emos: ['🧌', '😬', '🙂', '👑'] }) }; }];
// 28–29 Überleitung: Hoodie passt nicht mehr, Turnschuhe mit Loch
SH[28] = [(k, t) => { CLEANR(); const d = place(leN, ROOMSTAND, 0.1, {}, 'sad', t); d.userData.head.rotation.x = 0.25; d.updateMatrixWorld(true); const h = head(d);
  return { c: cam([h.x + 0.25, 1.4, h.z + 2.3], [h.x + 0.2, 1.38, h.z + 2.0], [h.x, 1.15, h.z], [h.x, 1.17, h.z], k, 48, 4), mode: DAY,
    draw: x => { HUD.arrowLabel(x, s, 'HOODIE ✗', proj(wpos(d.userData.torso, [0, 0.3, 0.2])), [760, 1560], since(t, Wt('hoodie') - 0.15, 0.25)); HUD.arrowLabel(x, s, 'GESICHT ✓', proj(head(d)), [300, 470], since(t, Wt('gesicht') - 0.15, 0.25)); } }; }];
SH[29] = [(k, t) => { CLEANR(); const d = place(leN, ROOMSTAND, -0.3, {}, 'sad', t); const f = wpos(d.userData.feet[0], [0.028, 0.035, 0.15]);
  return { c: { pos: f.clone().add(V(0.15, 0.38, 0.75 - 0.08 * ease(k))), target: f.clone().add(V(-0.05, 0.05, -0.05)), fov: 44, shadow: 3 }, mode: DAY,
    draw: x => { HUD.arrowLabel(x, s, 'LOCH 🕳️', proj(f), [760, 470], since(t, Wt('loch') - 0.15, 0.25)); K.counter(x, 'SCHUHE', '1 PAAR', since(t, Wt('einzigen') - 0.1, 0.2), 1560); } }; }];
// 30–32 Abstimmung KLEID / HEELS mit Hervorhebung
const VSD = (side, a) => x => { if (a <= 0) return; x.save(); x.fillStyle = `rgba(12,12,18,${0.58 * a})`; x.fillRect(side ? W / 2 : 0, 0, W / 2, H); x.restore(); };
const voteF = (p0, p1, mode) => (k, t) => { hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i));
  const aL = mode === 0 ? since(t, S(30) - 0.04, 0.2) : 0, aR = mode === 1 ? since(t, S(31) - 0.04, 0.2) : 0; VS.L.scale.setScalar(mode === 0 ? 1.05 : 1); VS.R.scale.setScalar(mode === 1 ? 1.05 : 1); VS.L.userData.setFace(mode === 0 ? 'grin' : 'angst'); VS.R.userData.setFace(mode === 1 ? 'grin' : 'neutral');
  return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: L.STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, unter: 'LENA MACHT, WAS IHR WÄHLT →' }); VSD(1, aL)(x); VSD(0, aR)(x); } }; };
SH[30] = [voteF([-300, 1.0, 8.4], [-300, 1.0, 8.0], 0)]; SH[31] = [voteF([-300, 1.0, 8.0], [-300, 1.0, 7.7], 1)]; SH[32] = [voteF([-300, 1.0, 7.7], [-300, 1.0, 7.4], 2)];

K.finish(SH, { KEY: { lena: 'pink', augenbrauen: 'gelb', zupfen: 'blau', eine: 'rot', brösel: 'gelb', kater: 'gelb', versehen: 'rot', schwarm: 'pink', jonas: 'blau', abiball: 'gelb', problem: 'rot', kapuze: 'rot', '8': 'gelb', knapp: 'gelb', verloren: 'rot', monobraue: 'gelb', stirn: 'rot', balken: 'rot', gläsern: 'blau', raupe: 'gruen', spielen: 'gelb',
    verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', '3': 'gruen', kosmetikstudio: 'pink', lupe: 'blau', größere: 'rot', wachs: 'gelb', warme: 'gelb', krallt: 'rot', 'ratsch': 'rot', komplette: 'gruen', rekorde: 'gelb', formen: 'gruen', geschwungen: 'gruen', bett: 'lila', wäscheberg: 'lila', vorher: 'rot', nachher: 'gruen', abstand: 'gruen', hoodie: 'rot', turnschuhe: 'rot', loch: 'rot', kleid: 'pink', heels: 'rot', wort: 'gelb' },
  NUM: { sechs: '6', acht: '8' }, CAPY: { 3: 0.8, 30: 0.62, 31: 0.62, 32: 0.62 } });
