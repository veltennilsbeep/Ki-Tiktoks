// Staffel 2 „Lena“ – Folge 2: HAARE (waschen, Friseur, föhnen). Neues Intro „Das ist Lena …“ + Rückblende gestern. Timing f2/plan/timeline.json
import { initSerie, L, NEBEN, addBun, apron } from './serie.js';
import { buildFriseur, SX, scissors, comb, cape, hairPile, bottle } from './friseur.js';
import { LENA_TAG1, addLena, makeCat, makePhone } from './lena.js';
import { panel, txt, rr, F } from './hud.js';
const K = await initSerie(2, { lena: true });
const { THREE, E, V, ease, clamp, person, prop, onHide, hideAll, place, proj, wpos, cam, room, S, Wt, since, head, shake, HUD, s, W, H, M, box, sphere, cyl, Z } = K;
const R = (st = {}) => { hideAll(); room({ kakerlake: false, ...st }); };
const dim = (a) => x => { x.fillStyle = `rgba(0,0,0,${a})`; x.fillRect(0, 0, W, H); };
const NIGHT = { ...L.NIGHT, exp: 1.18, hemi: [0x8a96d8, 0x3a2a3a, 1.1] };

// ---------- Figuren + Requisiten ----------
const le = addLena(person(LENA_TAG1));
const cat = makeCat(); E.scene.add(cat); onHide.push(() => { cat.visible = false; });
const phone = makePhone(); phone.scale.setScalar(1.5); E.scene.add(phone); onHide.push(() => { phone.visible = false; phone.userData.glow.intensity = 0; });
function lena(p, ry, ps = {}, face = 'neutral', t = 0, hood = true) { le.userData.setHood(hood); return place(le, p, ry, ps, face, t); }
// Handy-Bildschirm (3D): dunkler Chat mit leuchtender Fläche
{ const x = phone.userData.ctx; const g = x.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#2a2440'); g.addColorStop(1, '#151320'); x.fillStyle = g; x.fillRect(0, 0, 270, 560);
  x.fillStyle = '#e86a9a'; x.beginPath(); x.roundRect(60, 300, 190, 60, 18); x.fill(); x.fillStyle = '#3a3850'; x.beginPath(); x.roundRect(20, 200, 170, 50, 18); x.fill(); x.fillStyle = '#e9e6f2'; x.fillRect(0, 0, 270, 44); phone.userData.tex.needsUpdate = true; }
// Bett: Sitzplatz an der Bettkante, Handy auf der Decke
const SEAT = [-1.28, 0, -0.55], PH_BED = V(-1.52, 0.635, -0.12);
function phoneOnBed() { phone.visible = true; phone.position.copy(PH_BED); phone.rotation.set(-Math.PI / 2, 0, 0.5); phone.userData.glow.intensity = 0.6; }
function phoneInHand(d) { phone.visible = true; d.updateMatrixWorld(true); const a = wpos(d.userData.hands[0]), b = wpos(d.userData.hands[1]); const m = a.clone().add(b).multiplyScalar(0.5); const hp = head(d, 0.05);
  phone.position.copy(m).add(V(0, 0.03, 0)); phone.lookAt(hp); phone.userData.glow.intensity = 0.55; }
function sitBed(t, face = 'neutral', hood = true, hands = true) { const d = lena(SEAT, Math.PI / 2, { sit: true, seatH: 0.6 }, face, t, hood);
  if (hands) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.75, 0, (i ? -1 : 1) * 0.22); U.elbows[i].rotation.set(-1.25, 0, (i ? 1 : -1) * 0.35); }); U.head.rotation.x = 0.28; d.updateMatrixWorld(true); }
  return d; }
// Chipstüten, Zeugnis, Shampoo, Müllsack
function chipsTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#f0c02a'); g.addColorStop(1, '#e8382a'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.fillStyle = '#fff'; x.font = 'bold 46px Poppins'; x.textAlign = 'center'; x.fillText('KNUSPA', 128, 110); x.font = 'bold 26px Poppins'; x.fillText('PAPRIKA XXL', 128, 150); x.fillStyle = '#f8d870'; x.beginPath(); x.ellipse(128, 205, 40, 24, 0.2, 0, 7); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const chipsM = new THREE.MeshStandardMaterial({ map: chipsTex(), roughness: 0.25, metalness: 0.35 });
const chipsBag = () => { const g = new THREE.Group(); const b = box(0.22, 0.3, 0.07, chipsM, 0, 0, 0, 0.03); g.add(b); g.add(box(0.22, 0.03, 0.02, chipsM, 0, 0.16, 0)); g.add(box(0.22, 0.03, 0.02, chipsM, 0, -0.16, 0)); return g; };
const bag1 = prop(chipsBag()), bag2 = prop(chipsBag()), bag3 = prop(chipsBag());
function paperTex() { const c = document.createElement('canvas'); c.width = 420; c.height = 600; const x = c.getContext('2d'); x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, 420, 600); x.strokeStyle = '#2a4a8a'; x.lineWidth = 8; x.strokeRect(14, 14, 392, 572);
  x.fillStyle = '#1a2a5a'; x.textAlign = 'center'; x.font = 'bold 30px Poppins'; x.fillText('ZEUGNIS', 210, 90); x.font = '18px Poppins'; x.fillText('der allgemeinen Hochschulreife', 210, 122); x.fillStyle = '#555'; for (let i = 0; i < 9; i++) x.fillRect(50, 170 + i * 32, 230 + (i % 3) * 30, 8);
  x.fillStyle = '#c02a2a'; x.font = 'bold 34px Poppins'; x.fillText('BESTANDEN ✓', 210, 500); const gg = x.createRadialGradient(330, 420, 0, 330, 420, 40); gg.addColorStop(0, 'rgba(220,150,40,0.6)'); gg.addColorStop(1, 'rgba(220,150,40,0)'); x.fillStyle = gg; x.fillRect(280, 370, 100, 100);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const paper = prop(new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.3), new THREE.MeshStandardMaterial({ map: paperTex(), roughness: 0.8, side: THREE.DoubleSide })));
// Pizza aus dem März (offen, flauschig) vor dem Bett
const pizzaG = new THREE.Group(); E.scene.add(pizzaG); pizzaG.position.set(-1.0, 0, -0.95); pizzaG.rotation.y = 0.35; onHide.push(() => { });
{ const cb = M({ color: 0xc8ac84, roughness: 0.9 }); pizzaG.add(box(0.42, 0.04, 0.42, cb, 0, 0.02, 0)); const lid = new THREE.Group(); lid.position.set(0, 0.04, -0.21); lid.rotation.x = -1.95; pizzaG.add(lid); lid.add(box(0.42, 0.006, 0.42, cb, 0, 0, 0.21));
  const pc = document.createElement('canvas'); pc.width = 256; pc.height = 256; const x = pc.getContext('2d'); x.fillStyle = '#c8ac84'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#d8a050'; x.beginPath(); x.arc(128, 128, 112, 0, 7); x.fill(); x.fillStyle = '#b8582a'; x.beginPath(); x.arc(128, 128, 96, -0.2, Math.PI * 1.45); x.lineTo(128, 128); x.fill();
  x.fillStyle = '#e8d8a0'; for (let i = 0; i < 40; i++) { const a = Math.random() * 4.6 - 0.2, d = Math.random() * 85; x.beginPath(); x.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 6, 0, 7); x.fill(); } x.fillStyle = '#7a1a1a'; for (let i = 0; i < 9; i++) { const a = i * 0.5, d = 30 + (i % 3) * 22; x.beginPath(); x.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 11, 0, 7); x.fill(); }
  const pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.8 })); pm.rotation.x = -Math.PI / 2; pm.position.y = 0.042; pizzaG.add(pm);
  // Schimmel-Flausch: weiße/grüne/graue Puschel
  const fz = [M({ color: 0xf2f6ee, roughness: 1 }), M({ color: 0xa8c890, roughness: 1 }), M({ color: 0xc8ccc8, roughness: 1 }), M({ color: 0x6a9a68, roughness: 1 })]; let sd = 7; const rr2 = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < 420; i++) { const a = rr2() * Math.PI * 2, d = Math.sqrt(rr2()) * 0.17; const sz = 0.003 + rr2() * 0.006; const m = sphere(sz, fz[i % 4], Math.cos(a) * d, 0.045 + sz * 0.6, Math.sin(a) * d, 8); m.scale.y = 0.8 + rr2() * 0.8; pizzaG.add(m); }
  for (let i = 0; i < 160; i++) { const a = rr2() * Math.PI * 2, d = Math.sqrt(rr2()) * 0.15; const h = 0.008 + rr2() * 0.016; const f = cyl(0.0012, 0.0008, h, fz[0], Math.cos(a) * d, 0.05 + h / 2, Math.sin(a) * d, 3); f.rotation.set((rr2() - 0.5) * 0.8, 0, (rr2() - 0.5) * 0.8); pizzaG.add(f); }
  const lt = document.createElement('canvas'); lt.width = 256; lt.height = 256; const y = lt.getContext('2d'); y.fillStyle = '#c8ac84'; y.fillRect(0, 0, 256, 256); y.fillStyle = '#c0392b'; y.font = 'bold 40px Poppins'; y.textAlign = 'center'; y.fillText('PIZZA', 128, 110); y.fillText('BLITZ', 128, 152); y.font = 'bold 24px Poppins'; y.fillStyle = '#333'; y.fillText('Lieferung: 14.03.', 128, 210);
  const ltx = new THREE.CanvasTexture(lt); ltx.colorSpace = THREE.SRGBColorSpace; const lm = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshStandardMaterial({ map: ltx, roughness: 0.9 })); lm.rotation.x = Math.PI / 2; lm.position.set(0, -0.004, 0.21); lid.add(lm);
  pizzaG.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
const PIZ = V(-1.0, 0.06, -0.95);
// Offener Kleiderschrank (ersetzt den geschlossenen) mit 7 Hoodies
Z.root.children.forEach(g => { if (g.isGroup && Math.abs(g.position.x - (-Z.RW + 0.33)) < 0.01 && Math.abs(g.position.z - (Z.RD - 0.75)) < 0.01) g.visible = false; });
const WD = new THREE.Group(); WD.position.set(-Z.RW + 0.33, 0, Z.RD - 0.75); Z.root.add(WD);
{ const wm = M({ color: 0xe8e0d0, roughness: 0.6 }), inner = M({ color: 0xd8cfbe, roughness: 0.8 });
  WD.add(box(0.04, 2.0, 1.2, inner, -0.28, 1.0, 0), box(0.6, 0.04, 1.2, wm, 0, 1.98, 0), box(0.6, 0.06, 1.2, wm, 0, 0.03, 0), box(0.6, 2.0, 0.03, wm, 0, 1.0, -0.6), box(0.6, 2.0, 0.03, wm, 0, 1.0, 0.6));
  for (const sz of [-1, 1]) { const dr = new THREE.Group(); dr.position.set(0.3, 0, sz * 0.6); dr.rotation.y = sz * 1.6; WD.add(dr); dr.add(box(0.03, 1.96, 0.6, wm, 0, 1.0, -sz * 0.3)); dr.add(box(0.03, 0.15, 0.02, M({ color: 0xaaaaaa, metalness: 0.7 }), 0.03, 1.05, -sz * 0.55)); }
  WD.add(cyl(0.012, 0.012, 1.14, M({ color: 0xb8b8c0, metalness: 0.8, roughness: 0.3 }), 0, 1.7, 0)).children.at(-1).rotation.x = Math.PI / 2;
  const HC = ['#8a7a96', '#2a2a30', '#9a9aa4', '#5a4a6a', '#3a4a5a', '#7a6a7a', '#4a4a52'];
  HC.forEach((c, i) => { const h = new THREE.Group(); h.position.set(0.02, 1.7, -0.48 + i * 0.16); h.rotation.y = Math.PI / 2 + (i % 2 ? 0.08 : -0.06); WD.add(h); const cm = M({ color: c, roughness: 0.95 });
    h.add(cyl(0.004, 0.004, 0.05, M({ color: 0xb8b8c0, metalness: 0.8 }), 0, 0.0, 0, 6)); const hg = box(0.34, 0.012, 0.012, M({ color: 0x8a6a4a }), 0, -0.04, 0); h.add(hg);
    h.add(box(0.36, 0.56, 0.11, cm, 0, -0.33, 0, 0.04)); for (const sx of [-1, 1]) { const sl = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.42, 4, 10), cm); sl.position.set(sx * 0.2, -0.32, 0); sl.rotation.z = sx * 0.12; h.add(sl); }
    h.add(box(0.22, 0.1, 0.02, M({ color: new THREE.Color(c).multiplyScalar(0.85), roughness: 0.95 }), 0, -0.46, 0.06, 0.02)); const hd = sphere(0.1, cm, 0, -0.08, -0.06, 12); hd.scale.set(1.1, 0.7, 0.6); h.add(hd); });
  WD.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
const WDP = V(-Z.RW + 0.33, 1.35, Z.RD - 0.75);

// ---------- 2D: Handy-Chat (frei erfundene Oberfläche, keine Marke) ----------
function phoneUI(x, k, o = {}) { if (k <= 0) return; const a = ease(Math.min(1, k / 0.25)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, 770 + (1 - a) * 60); const sc = 0.92 + 0.08 * a; x.scale(sc, sc);
  const w = 640, h = 1000, X = -w / 2, Y = -h / 2; x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 40; rr(x, X - 18, Y - 18, w + 36, h + 36, 70); x.fillStyle = '#121218'; x.fill(); x.shadowColor = 'transparent';
  rr(x, X, Y, w, h, 54); const g = x.createLinearGradient(0, Y, 0, Y + h); g.addColorStop(0, '#231f35'); g.addColorStop(1, '#16141f'); x.fillStyle = g; x.fill(); x.save(); rr(x, X, Y, w, h, 54); x.clip();
  // Statusleiste + Kopf
  txt(x, o.uhr ?? '03:12', X + 60, Y + 52, { px: 28, col: '#e9e6f2' }); txt(x, '🔋 4 %', X + w - 60, Y + 52, { px: 26, align: 'right', col: '#ff6a6a' });
  x.fillStyle = '#2c2842'; x.fillRect(X, Y + 74, w, 112); x.fillStyle = '#5ab0ff'; x.beginPath(); x.arc(X + 90, Y + 130, 36, 0, 7); x.fill(); txt(x, 'J', X + 90, Y + 143, { px: 38, align: 'center', col: '#fff' });
  txt(x, 'jonas 🏀', X + 145, Y + 125, { px: 36, col: '#fff' }); txt(x, o.typing ? 'schreibt …' : 'online', X + 145, Y + 162, { px: 24, w: 'bold', col: o.typing ? '#7ad0ff' : '#8a88a0' }); txt(x, '‹', X + 32, Y + 145, { px: 54, col: '#c8c4dc' });
  // Nachrichten (von unten nach oben)
  let yb = Y + h - 150; const msgs = (o.msgs || []).slice().reverse();
  if (o.typing) { const bw = 120, bh = 70; rr(x, X + 30, yb - bh, bw, bh, 30); x.fillStyle = '#3a3654'; x.fill(); for (let i = 0; i < 3; i++) { x.fillStyle = `rgba(220,215,240,${0.4 + 0.6 * Math.abs(Math.sin((o.t ?? 0) * 6 + i))})`; x.beginPath(); x.arc(X + 65 + i * 26, yb - bh / 2, 9, 0, 7); x.fill(); } yb -= bh + 24; }
  for (const m of msgs) { const mk = m.k ?? 1; if (mk <= 0) continue; x.font = F('bold', 34); const lines = []; let cur = ''; for (const wd of m.text.split(' ')) { const tt = cur ? cur + ' ' + wd : wd; if (x.measureText(tt).width > 400) { lines.push(cur); cur = wd; } else cur = tt; } lines.push(cur);
    const bw = Math.max(...lines.map(l => x.measureText(l).width)) + 56, bh = lines.length * 46 + 40 + (m.me ? 26 : 0); const bx = m.me ? X + w - 30 - bw : X + 30; const pop = mk < 1 ? 0.6 + 0.4 * ease(mk / 0.6) + 0.06 * Math.sin(mk * 12) * (1 - mk) : 1;
    x.save(); x.translate(bx + (m.me ? bw : 0), yb); x.scale(pop, pop); x.globalAlpha = Math.min(1, mk * 3); rr(x, m.me ? -bw : 0, -bh, bw, bh, 30); x.fillStyle = m.me ? '#e86a9a' : '#3a3654'; x.fill();
    lines.forEach((l, j) => txt(x, l, (m.me ? -bw : 0) + 28, -bh + 56 + j * 46, { px: 34, col: '#fff' })); if (m.me) txt(x, m.status ?? '✓✓ gesehen', -24, -16, { px: 20, w: 'bold', align: 'right', col: m.status === '✓ gesendet' ? '#ffe0ec' : '#bfe8ff' }); x.restore(); yb -= bh + 24; }
  // Eingabe
  rr(x, X + 24, Y + h - 112, w - 130, 80, 40); x.fillStyle = '#2c2842'; x.fill(); const dr = o.draft ?? ''; txt(x, dr || 'Nachricht …', X + 56, Y + h - 60, { px: dr ? 30 : 28, w: 'bold', col: dr ? '#fff' : '#77748c' });
  if (o.caret && Math.floor((o.t ?? 0) * 3) % 2 === 0) { x.font = F('bold', 30); const cw = x.measureText(dr).width; x.fillStyle = '#e86a9a'; x.fillRect(X + 60 + cw, Y + h - 90, 4, 40); }
  const sb = o.press ? 1 - 0.25 * Math.sin(Math.min(1, o.press) * Math.PI) : 1; x.save(); x.translate(X + w - 62, Y + h - 72); x.scale(sb, sb); x.fillStyle = '#e86a9a'; x.beginPath(); x.arc(0, 0, 40, 0, 7); x.fill(); txt(x, '➤', 2, 14, { px: 40, align: 'center', col: '#fff' }); x.restore();
  if (o.paw) { x.save(); x.translate(X + w - 90 + (1 - o.paw) * 120, Y + h - 60 + (1 - o.paw) * 260); x.rotate(-0.4); x.fillStyle = '#e8963a'; x.beginPath(); x.ellipse(0, 0, 90, 70, 0, 0, 7); x.fill(); x.fillStyle = '#f6c8c8'; x.beginPath(); x.ellipse(0, 10, 34, 26, 0, 0, 7); x.fill(); for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(-48 + i * 32, -38, 14, 16, 0, 0, 7); x.fill(); } x.restore(); }
  x.restore(); x.restore(); }
// Abiball-Karte (statt Zug-Ticket)
function ballPanel(x, tage, k, o = {}) { if (k <= 0 || k >= 1) return; const a = Math.min(1, k / 0.12) * Math.min(1, (1 - k) / 0.12); const p = ease(Math.min(1, k / 0.18)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, o.y ?? 430); x.rotate(-0.035); x.scale(0.85 + 0.15 * p, 0.85 + 0.15 * p);
  x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 30; rr(x, -440, -170, 880, 340, 34); const g = x.createLinearGradient(-440, -170, 440, 170); g.addColorStop(0, '#2a1640'); g.addColorStop(1, '#5a1a4a'); x.fillStyle = g; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 6; x.strokeStyle = '#e8c86a'; rr(x, -420, -150, 840, 300, 24); x.stroke();
  txt(x, '🎓 ABIBALL 2026', 0, -78, { px: 46, align: 'center', col: '#e8c86a' }); txt(x, 'NOCH', -250, 52, { px: 48, align: 'center', col: '#fff' });
  const shown = Math.round(tage); txt(x, String(shown), 30, 80, { px: 150, align: 'center', col: '#ff8ac8', stroke: 0 }); txt(x, 'TAGE', 270, 52, { px: 48, align: 'center', col: '#fff' }); txt(x, 'Dresscode: festlich ✨', 0, 135, { px: 28, w: 'bold', align: 'center', col: '#c8b0e0' }); x.restore(); }
// kleine Uhr oben
const uhr = (t, txtU = '03:12') => x => HUD.badge(x, s, '🌙 ' + txtU, since(t, 0, 0.2), HUD.COL.lila);
function bigLabel(x, text, at, k, col = '#fff', bg = 'rgba(14,16,24,0.85)') { if (k <= 0) return; const e = Math.min(1, k / 0.2); x.save(); x.scale(s, s); x.translate(at[0], at[1]); x.scale(0.7 + 0.3 * ease(e), 0.7 + 0.3 * ease(e)); x.globalAlpha = e; x.font = F('bold', 54); const w = x.measureText(text).width + 70; panel(x, -w / 2, -52, w, 104, 30, bg); txt(x, text, 0, 20, { px: 54, align: 'center', col }); x.restore(); }


// ---------- Folge 2: Zustände, Salon, Requisiten ----------
const shampoo = new THREE.Group(); { const bm = M({ color: 0x5ac0e8, roughness: 0.25 }); shampoo.add(cyl(0.045, 0.05, 0.2, bm, 0, -0.02, 0, 16), cyl(0.02, 0.025, 0.04, M({ color: 0xffffff }), 0, 0.1, 0, 10)); shampoo.add(box(0.07, 0.08, 0.003, M({ color: 0xffffff }), 0, -0.02, 0.05)); }
prop(shampoo);
const LENA_WET = { ...LENA_TAG1, haarFett: 1, haarFarbe: 0x7a5a32, haarFarbeFett: 0x5a4226 };
const LENA_NEU = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0.29, stink: 0.35 };   // Stand nach Folge 2
const leWet = addLena(person(LENA_WET), { hood: false, chip: false, schuppen: false });
const leCut = addLena(person(LENA_WET), { hood: false, chip: false, schuppen: false }); leCut.userData.hairBack.scale.set(1, 0.72, 1); leCut.userData.hairBack.position.y = 0.05;
const leNeu = addLena(person(LENA_NEU), { hood: false, chip: false, schuppen: false }); leNeu.userData.hairBack.scale.set(1.05, 0.78, 1.05); leNeu.userData.hairBack.position.y = 0.04;
const FR = buildFriseur(E); const FA = FR.A; onHide.push(() => { FA.stream.visible = false; FR.flyBirds(0, 0); FA.door.rotation.y = 0; });
// Friseurin
const fris = person({ ...NEBEN, hautfarbe: 0.25, frisur: 'buzz', shirtFarbe: '#2a2a32', bauch: 0.2 }); addBun(fris, 0x2a1a14); apron(fris, 0x1e3a30);
{ const lip = fris.userData.lipU?.material; if (lip) lip.color.set(0xb84a5a); }
const sc = prop(scissors());
const capeA = cape(0x3a2a48); E.scene.add(capeA); onHide.push(() => { capeA.visible = false; });
const pile = hairPile(5); FR.root.add(pile); pile.position.set(-0.9, 0, -0.8); pile.scale.setScalar(0.8); pile.traverse(o => { if (o.isMesh && o.material?.color) o.material = o.material.clone(), o.material.color?.set(0x7a5a32); });
// fallende Strähnen (blond-braun)
const falls = new THREE.Group(); E.scene.add(falls); onHide.push(() => { falls.visible = false; });
{ const hm = M({ color: 0x8a6a3a, roughness: 0.5 }); let sd = 9; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V((r() - 0.5) * 0.05, -0.06, (r() - 0.5) * 0.04), V((r() - 0.5) * 0.08, -0.12 - r() * 0.06, (r() - 0.5) * 0.06)]), 5, 0.004, 4), hm); m.userData.o = [(r() - 0.5) * 0.36, r(), (r() - 0.5) * 0.3, r() * 6]; falls.add(m); } }
// Schaum
const foam = new THREE.Group(); E.scene.add(foam); onHide.push(() => { foam.visible = false; });
{ const fm = M({ color: 0xffffff, roughness: 0.6 }); let sd = 3; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; for (let i = 0; i < 30; i++) foam.add(sphere(0.025 + r() * 0.03, fm, (r() - 0.5) * 0.3, r() * 0.12, (r() - 0.5) * 0.28, 10)); }
// leere Shampooflaschen am Waschplatz
const empties = new THREE.Group(); E.scene.add(empties); onHide.push(() => { empties.visible = false; });
for (let i = 0; i < 3; i++) { const b = bottle([0x5ac0e8, 0xe86a9a, 0x8ad05a][i], 0.2, 0.04); b.rotation.z = i === 2 ? Math.PI / 2 : 0; b.position.set((i - 1) * 0.13, i === 2 ? 0.04 : 0, i === 2 ? 0.08 : 0); empties.add(b); }
// Haargummi (2019) + Spielzeugmaus
const scrunchie = prop((() => { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.016, 10, 22), M({ color: 0xe86ab0, roughness: 0.95 })); g.add(t); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.add(sphere(0.012, M({ color: 0x7a5a32, roughness: 0.4 }), Math.cos(a) * 0.035, Math.sin(a) * 0.035, 0.012, 6)); } return g; })());
const mouse = prop((() => { const g = new THREE.Group(); const gm = M({ color: 0x9a9aa4, roughness: 0.95 }); const b = sphere(0.04, gm, 0, 0, 0, 14); b.scale.set(0.8, 0.7, 1.3); g.add(b); g.add(sphere(0.02, M({ color: 0xe88a96 }), 0, 0.02, 0.05, 8)); for (const s of [-1, 1]) g.add(sphere(0.015, M({ color: 0xe8a0b0 }), s * 0.02, 0.03, 0.03, 8));
  g.add(tube([V(0, 0, -0.05), V(0.02, -0.01, -0.09), V(-0.01, -0.02, -0.13)], 0.003, M({ color: 0x6a6a72 }), 10)); return g; })());
function tube(pts, r, m, seg = 16) { return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 6, false), m); }
// Föhn
const dryer = prop((() => { const g = new THREE.Group(); const pm = M({ color: 0xe86a9a, roughness: 0.35 }); const body = cyl(0.045, 0.05, 0.2, pm, 0, 0, 0, 18); body.rotation.x = Math.PI / 2; body.position.z = 0.06; g.add(body); const noz = cyl(0.03, 0.045, 0.06, M({ color: 0x2a2a30 }), 0, 0, 0.18, 14); noz.rotation.x = Math.PI / 2; g.add(noz);
  g.add(box(0.035, 0.14, 0.04, pm, 0, -0.08, 0.0, 0.012)); return g; })());
// Ventilator + Handy auf Stativ (Shampoo-Werbung)
const fan = new THREE.Group(); E.scene.add(fan); onHide.push(() => { fan.visible = false; });
{ const wm = M({ color: 0xf4f4f0, roughness: 0.4 }); fan.add(cyl(0.14, 0.16, 0.03, wm, 0, 0.015, 0, 20), cyl(0.015, 0.015, 1.0, wm, 0, 0.5, 0, 8)); const head2 = new THREE.Group(); head2.position.y = 1.05; fan.add(head2); const grill = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.008, 6, 32), wm); head2.add(grill); head2.add(cyl(0.05, 0.06, 0.1, wm, 0, 0, -0.06, 14)).children.at(-1).rotation.x = Math.PI / 2;
  const blades = new THREE.Group(); head2.add(blades); fan.userData.blades = blades; for (let i = 0; i < 3; i++) { const b = box(0.06, 0.15, 0.005, M({ color: 0x8ac8e8, roughness: 0.3, transparent: true, opacity: 0.8 }), 0, 0.08, 0); const p = new THREE.Group(); p.rotation.z = i * 2.09; p.add(b); blades.add(p); } }
const tripod = new THREE.Group(); E.scene.add(tripod); onHide.push(() => { tripod.visible = false; });
{ const tm = M({ color: 0x1a1a1e, roughness: 0.4 }); for (let i = 0; i < 3; i++) { const l = cyl(0.008, 0.008, 1.25, tm, Math.cos(i * 2.09) * 0.14, 0.6, Math.sin(i * 2.09) * 0.14, 6); l.rotation.set(Math.sin(i * 2.09) * 0.22, 0, -Math.cos(i * 2.09) * 0.22); tripod.add(l); }
  const ph2 = makePhone(); ph2.scale.setScalar(1.4); ph2.position.set(0, 1.32, 0); tripod.add(ph2); const x = ph2.userData.ctx; x.fillStyle = '#e86a9a'; x.fillRect(0, 0, 270, 560); x.fillStyle = '#fff'; x.font = 'bold 40px Poppins'; x.fillText('● REC', 60, 280); ph2.userData.tex.needsUpdate = true; }
// Hautpflege + Zahnbürste für die Abstimmung
const tubeP = new THREE.Group(); { const m = M({ color: 0x8ad0e8, roughness: 0.3 }); const b = cyl(0.03, 0.04, 0.16, m, 0, 0, 0, 14); b.scale.z = 0.55; tubeP.add(b); tubeP.add(cyl(0.02, 0.02, 0.03, M({ color: 0xffffff }), 0, 0.095, 0, 10)); tubeP.position.set(0, -0.06, 0.05); }
const brush = new THREE.Group(); { brush.add(box(0.02, 0.2, 0.015, M({ color: 0x3a8ae0, roughness: 0.3 }), 0, 0, 0, 0.006)); brush.add(box(0.022, 0.04, 0.02, M({ color: 0xffffff }), 0, 0.1, 0.012)); brush.position.set(0, -0.05, 0.05); }
const VS = K.voteSet(LENA_NEU, tubeP, brush, ['#e0702f', '#2f9ae0']); addLena(VS.L, { hood: false, chip: false, schuppen: false }); addLena(VS.R, { hood: false, chip: false, schuppen: false });
[VS.L, VS.R].forEach(d => { d.userData.hairBack.scale.set(1.05, 0.78, 1.05); d.userData.hairBack.position.y = 0.04; });
VS.L.userData.setFace('angst'); VS.R.userData.setFace('grin');
const VOPTS = [{ wort: 'PICKEL', zeile: 'Mehr Pickel als Tage bis zum Ball.' }, { wort: 'ZÄHNE', zeile: 'Gelb wie die Chips-Tüte.' }];

// ---------- Helfer ----------
const SALON = { skyTop: 0x4f96ee, skyHor: 0xd2eaff, fog: 0xdcecff, fogD: 0.0025, key: [0xfff0d8, 2.2, [0.35, 0.75, 0.75]], hemi: [0xf4f0e8, 0xb89a7a, 1.2], fill: 0.35, rim: [0xffe6c0, 0.5], env: 0.85, clouds: true, stars: false, vig: 0.15, bloom: 0.2, exp: 1.02, sat: 1.12, con: 1.05 };
const DAY = { ...L.DAYROOM, exp: 1.04 };
const RD = (st = {}) => R({ rollladen: 1, licht: 'tag', ...st });
const camS = K.camAt(SX);
const CH = FA.stations[0]; const SEATP = [SX + CH, 0, -1.2];
function sitA(d, face, t) { lena0(d); place(d, SEATP, 0, { sit: true, seatH: 0.56 }, face, t); d.userData.arms.forEach((a, i) => { a.rotation.set(-0.5, 0, (i ? -1 : 1) * 0.35); d.userData.elbows[i].rotation.set(-0.9, 0, 0); }); d.updateMatrixWorld(true); capeA.visible = true; capeA.position.copy(head(d, -0.05)).add(V(0, -0.02, 0)); return d; }
function lena0(d) { d.userData.setHood?.(false); }
const washW = (l) => wpos(FA.wash, l);
function washPose(d, face, t) { lena0(d); const p = washW([0, 0, 0.36]); place(d, [p.x, 0, p.z], -Math.PI / 2, { sit: true, seatH: 0.56, lean: -0.95 }, face, t); d.userData.head.rotation.x = -0.35; d.userData.arms.forEach((a, i) => { a.rotation.set(-0.3, 0, (i ? -1 : 1) * 0.3); d.userData.elbows[i].rotation.set(-0.5, 0, 0); }); d.updateMatrixWorld(true); return d; }
function frisAt(p, ry, face, t, ps = { hold: true }) { return place(fris, p, ry, ps, face, t); }
const stamp = (t, word, t0) => x => HUD.fixStamp(x, s, W, H, word, clamp((t - t0) / 1.0));
const tag2 = (t, t0 = 0) => x => HUD.badge(x, s, 'TAG 2', since(t, t0, 0.2), HUD.COL.gruen);
const flashback = (t) => x => { HUD.badge(x, s, '⏪ GESTERN · 03:12', 1, HUD.COL.lila); x.fillStyle = 'rgba(60,40,90,0.12)'; x.fillRect(0, 0, W, H); };
function hairWind(d, t, amp = 1) { const U = d.userData; U.hairBack.rotation.x = -0.35 * amp - 0.12 * Math.sin(t * 9) * amp; U.hairBack.rotation.z = 0.06 * Math.sin(t * 7) * amp; U.head.rotation.z = 0.05 * Math.sin(t * 3) * amp; }
function snapPair(c, mode, drawA, drawB) { const a = K.shot(c, mode); return a; }

// ---------- Shots ----------
const SH = [];
const ROOMSTAND = [0.15, 0, 0.35];
const neuShoot = (t) => { RD(); const d = place(leNeu, ROOMSTAND, -0.15, { present: true }, 'grin', t); hairWind(d, t, 1); d.userData.hands[0].add(shampoo); shampoo.position.set(0, -0.06, 0.05); shampoo.rotation.set(-0.3, 0, 0.2);
  fan.visible = true; fan.position.set(-0.5, 0, 0.85); fan.rotation.y = 2.4; fan.userData.blades.rotation.z = t * 30; tripod.visible = true; tripod.position.set(0.7, 0, 1.15); tripod.rotation.y = Math.PI + 0.45;
  cat.visible = true; cat.scale.setScalar(1); cat.position.set(-1.45, 0.62, -0.6); cat.rotation.set(0, 1.2, 0); cat.userData.pose('sit', t); return d; };
// 0 Das ist Lena. – neue Lena, Ventilator, Handy auf Stativ
SH[0] = [(k, t) => { const d = neuShoot(t); const h = head(d); return { c: cam([h.x - 0.75, h.y - 0.05, h.z + 3.0], [h.x - 0.6, h.y - 0.05, h.z + 2.6], [h.x - 0.1, h.y - 0.4, h.z], [h.x - 0.1, h.y - 0.35, h.z], k, 50, 5), mode: DAY, draw: x => { K.glitter && 0; } }; }];
// 1 Sie dreht gerade ihre erste Shampoo-Werbung. – nah, Glitzer, REC
SH[1] = [(k, t) => { const d = neuShoot(t); const h = head(d); K.glitter(d, t, 0.15); const tt = t - S(1);
  return { c: cam([h.x + 0.35, h.y + 0.02, h.z + 1.15], [h.x + 0.25, h.y + 0.02, h.z + 1.0], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: DAY,
    draw: x => { x.save(); x.scale(s, s); x.fillStyle = 'rgba(0,0,0,0.0)'; txt(x, '● REC  00:0' + Math.min(9, Math.floor(tt + 3)), 70, 120, { px: 44, col: '#ff4d4d', stroke: 8 }); x.lineWidth = 6; x.strokeStyle = 'rgba(255,255,255,0.85)'; for (const [a, b, c2, d2] of [[50, 170, 1, 1], [1030, 170, -1, 1], [50, 1750, 1, -1], [1030, 1750, -1, -1]]) { x.beginPath(); x.moveTo(a, b + d2 * 80); x.lineTo(a, b); x.lineTo(a + c2 * 80, b); x.stroke(); } x.restore(); HUD.arrowLabel(x, s, 'BRÖSEL: REGISSEUR', null, [0, 0], 0); } }; }];
// 2 Und das war Lena gestern, als ihr Kater … eingeladen hat. – Rückblende (3 Teile wie F1)
SH[2] = [(k, t) => { R(); const d = sitBed(t, 'smug'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 1.6, h.y + 0.08, h.z + 0.7], [h.x + 1.3, h.y + 0.05, h.z + 0.55], [h.x, h.y - 0.22, h.z], [h.x, h.y - 0.2, h.z], k, 46, 4), mode: NIGHT, draw: flashback(t) }; },
  (k, t) => { R(); phoneOnBed(); const kk = clamp(k / 0.62); const p0 = V(-0.45, 0, -0.1), p1 = V(PH_BED.x + 0.02, PH_BED.y - 0.005, PH_BED.z + 0.02); cat.visible = true; cat.position.lerpVectors(p0, p1, ease(kk)); cat.position.y += Math.sin(kk * Math.PI) * 0.45; cat.rotation.set(0, -Math.PI / 2, 0); cat.userData.pose(kk < 1 ? 'walk' : 'stand', t);
    if (kk >= 1) { const sq = Math.max(0, 1 - (k - 0.62) / 0.15); cat.scale.set(1 + 0.1 * sq, 1 - 0.15 * sq, 1 + 0.1 * sq); } else cat.scale.setScalar(1);
    return { c: cam([-0.95, 0.95, 1.2], [-1.0, 0.92, 1.1], [-1.0, 0.55, -0.12], [-1.15, 0.6, -0.12], k, 54, 4), mode: NIGHT, draw: x => { flashback(t)(x); if (k > 0.64) bigLabel(x, '*PLOPP* ✓ GESENDET', [540, 520], clamp((k - 0.64) / 0.12), '#ffd43b'); } }; },
  (k, t) => { R(); const d = sitBed(t, 'shock'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 0.8, h.y, h.z + 0.3], [h.x + 0.7, h.y, h.z + 0.26], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: NIGHT,
    draw: x => { dim(0.45)(x); phoneUI(x, 1, { msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊', k: clamp(k * 2.5) }], t }); flashback(t)(x); } }; }];
// 3 Das Problem: – Kapuzengesicht
SH[3] = [(k, t) => { R(); const d = lena(ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.7], [h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: flashback(t) }; }];
// 4 Jonas hat sie noch nie ohne Kapuze gesehen, und der Ball ist in dreizehn Tagen.
SH[4] = [(k, t) => { R(); const d = lena(ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.02, h.z + 1.05], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.06, h.z], k, 42, 3), mode: NIGHT,
    draw: x => { HUD.arrowLabel(x, s, 'KAPUZE SEIT KLASSE 7', proj(wpos(d.userData.head, [0.13, 0.36, 0])), [700, 420], since(t, Wt('kapuze'), 0.25) * (t < Wt('ball') - 0.2 ? 1 : 0)); ballPanel(x, 13, clamp((t - Wt('ball') + 0.1) / 1.8), { y: 330 }); } }; }];
// 5 + 6 Ihr habt kommentiert: Haare. – Tag 2, Kommentar-Karte
const KO = t => K.KOMM(t, S(5) + 0.2, 'lilly.mp4', 'HAARE!!! die kann man ja auswringen 😭🍟', '2.413', '· Folge 1');
const kommShot = (k, t) => { RD(); const d = lena(ROOMSTAND, -0.15, {}, 'neutral', t, false); const h = head(d); return { c: cam([0.05, 1.55, 3.2], [0.07, 1.55, 3.0], [0.12, 1.6, 0.3], [0.12, 1.6, 0.3], k, 48, 5), mode: DAY, draw: x => { KO(t)(x); tag2(t, S(5))(x); } }; };
SH[5] = [kommShot]; SH[6] = [kommShot];
// 7 Elf Tage …, Spliss …, Chip … – Haare nah, drei Labels
SH[7] = [(k, t) => { RD(); const d = lena(ROOMSTAND, 0.55, {}, 'neutral', t, false); const h = head(d, 0.22);
  return { c: cam([h.x + 0.5, h.y + 0.12, h.z + 1.0], [h.x + 0.42, h.y + 0.1, h.z + 0.86], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.1, h.z], k, 42, 3), mode: DAY,
    draw: x => { HUD.arrowLabel(x, s, '11 TAGE', proj(h.clone().add(V(-0.06, 0.1, 0.02))), [300, 430], since(t, Wt('elf'), 0.25)); HUD.arrowLabel(x, s, 'SPLISS', proj(wpos(d.userData.head, [-0.17, 0.06, -0.02])), [260, 640], since(t, Wt('spliss'), 0.25)); HUD.arrowLabel(x, s, 'CHIP (DI.) 🥔', proj(wpos(d.userData.chip)), [780, 560], since(t, Wt('chip'), 0.25)); } }; }];
// 8 Verbesserung Nummer eins: – Lena geht zum Salon
SH[8] = [(k, t) => { hideAll(); FA.door.rotation.y = -1.1 * ease(clamp(k * 1.5 - 0.3)); const d = lena([SX - 1.8 + 1.5 * k, 0.12, 3.0 - 0.3 * k], Math.PI / 2 - 0.4 * k, { walk: t * 7, amp: 0.4 }, 'smug', t, true); return { c: camS([1.6, 1.5, 6.2], [1.4, 1.5, 6.0], [-0.3, 1.5, 2.3], [-0.2, 1.5, 2.3], k, 46, 6), mode: L.STREET }; }];
// 9 waschen. – Waschplatz weit
SH[9] = [(k, t) => { hideAll(); FR.setWater(1); const d = washPose(leWet, 'angst', t); FA.stream.visible = true; const h = head(d); const f = frisAt([h.x + 0.15, 0, h.z + 0.6], Math.PI, 'neutral', t, {}); f.userData.arms.forEach((a, i) => { a.rotation.set(-1.25, 0, (i ? -1 : 1) * 0.15); f.userData.elbows[i].rotation.set(-0.7, 0, 0); }); f.updateMatrixWorld(true);
  return { c: cam([h.x - 1.35, h.y + 1.0, h.z - 1.15], [h.x - 1.2, h.y + 0.95, h.z - 1.02], [h.x - 0.1, h.y + 0.05, h.z + 0.2], [h.x - 0.1, h.y + 0.05, h.z + 0.2], k, 52, 4), mode: SALON }; }];
// 10 Nach der ersten Runde ist das Wasser braun. – Wasser nah
const washClose = (dirt, lab, wordT) => (k, t) => { hideAll(); FR.setWater(dirt); const d = washPose(leWet, 'angst', t); FA.stream.visible = true; foam.visible = dirt > 0.3; foam.position.copy(head(d, 0.2)); foam.children.forEach((b, i) => b.position.y = (i % 6) * 0.02 + Math.sin(t * 6 + i) * 0.01);
  const wp = wpos(FA.water); const h = head(d); foam.children[0].material.color.set(new THREE.Color(0xffffff).lerp(new THREE.Color(0x8a6a3a), dirt * 0.85)); foam.visible = true; return { c: cam([wp.x - 0.22, wp.y + 1.3, wp.z + 0.02], [wp.x - 0.2, wp.y + 1.18, wp.z + 0.02], [wp.x - 0.02, wp.y + 0.05, wp.z], [wp.x - 0.02, wp.y + 0.05, wp.z], k, 42, 3), mode: SALON, draw: x => HUD.arrowLabel(x, s, lab, proj(head(d, 0.3)), [540, 470], since(t, wordT(), 0.25)) }; };
SH[10] = [washClose(1, 'RUNDE 1: BRAUN 🤢', () => Wt('braun') - 0.1)];
// 11 Nach der dritten Flasche Shampoo quietschen die Haare. – leere Flaschen + Zähler, Stempel WASCHEN
SH[11] = [washClose(0.35, 'RUNDE 3', () => Wt('dritten')), (k, t) => { hideAll(); empties.visible = true; const ep = V(SX + 1.1, 0.95, -1.95); empties.position.copy(ep); empties.rotation.y = 0;
    return { c: cam([SX + 1.8, 1.7, -1.15], [SX + 1.72, 1.65, -1.22], [ep.x, ep.y + 0.08, ep.z], [ep.x, ep.y + 0.08, ep.z], k, 42, 3), mode: SALON,
      draw: x => { K.counter(x, 'SHAMPOO', '3 FLASCHEN', since(t, Wt('shampoo') - 0.2, 0.3), 470); bigLabel(x, '*quietsch*', [760, 720], since(t, Wt('quietschen'), 0.2), '#fff'); stamp(t, 'WASCHEN', Wt('haare', 1) - 0.2)(x); } }; }];
// 12 + 13 Verbesserung Nummer zwei: Friseur. – Stuhl, Umhang, Schere
const cutWide = (k, t, d0, face = 'neutral') => { hideAll(); const d = sitA(d0, face, t); const f = frisAt([SX + CH + 0.3, 0, -1.68], -0.15, 'grin', t, {}); f.userData.hands[0].add(sc); sc.position.set(0, -0.06, 0.03); sc.rotation.set(-1.0, 0, 0); f.userData.arms[0].rotation.set(-1.45 + 0.1 * Math.sin(t * 14), 0, -0.25); f.userData.elbows[0].rotation.set(-0.5, 0, 0); f.userData.arms[1].rotation.set(-1.3, 0, 0.45); f.userData.elbows[1].rotation.set(-0.6, 0, 0); f.updateMatrixWorld(true);
  const h = head(d); return { d, f, h }; };
SH[12] = [(k, t) => { const { h } = cutWide(k, t, leWet); return { c: cam([h.x + 0.35, h.y + 0.1, h.z + 2.3], [h.x + 0.3, h.y + 0.1, h.z + 2.05], [h.x + 0.12, h.y - 0.05, h.z - 0.2], [h.x + 0.12, h.y - 0.05, h.z - 0.2], k, 48, 4), mode: SALON }; }];
SH[13] = [(k, t) => { const { h } = cutWide(k, t, leWet); return { c: cam([h.x + 0.25, h.y + 0.1, h.z + 1.75], [h.x + 0.22, h.y + 0.1, h.z + 1.6], [h.x + 0.1, h.y + 0.02, h.z - 0.2], [h.x + 0.1, h.y + 0.02, h.z - 0.2], k, 46, 4), mode: SALON }; }];
// 14 Die Friseurin findet einen Haargummi … und Brösels Spielzeugmaus.
const findShot = (obj, label, wordT) => (k, t) => { const { d, f, h } = cutWide(k, t, leWet, 'angst'); f.userData.hands[0].remove(sc); f.userData.arms[1].rotation.set(0.05, 0, 0.16); f.userData.elbows[1].rotation.set(-0.2, 0, 0); f.userData.arms[0].rotation.set(-2.35, 0, -0.75); f.userData.elbows[0].rotation.set(-0.35, 0, 0); f.setFace?.('shock'); f.userData.setFace('shock'); f.updateMatrixWorld(true); f.userData.hands[0].add(obj); obj.position.set(0, -0.09, 0.05); obj.rotation.set(0, 0, 0); obj.scale.setScalar(1.4);
  const op = wpos(obj); return { c: cam([h.x + 0.3, h.y + 0.25, h.z + 1.85], [h.x + 0.27, h.y + 0.25, h.z + 1.7], [h.x + 0.15, h.y + 0.2, h.z - 0.3], [h.x + 0.15, h.y + 0.2, h.z - 0.3], k, 48, 3), mode: SALON, draw: x => HUD.arrowLabel(x, s, label, proj(op), [760, 420], since(t, wordT(), 0.25)) }; };
SH[14] = [findShot(scrunchie, 'HAARGUMMI VON 2019', () => Wt('haargummi') - 0.05), findShot(mouse, 'BRÖSELS MAUS 🐭', () => Wt('spielzeugmaus') - 0.1)];
// 15 Fünfzehn Zentimeter müssen ab. – fallende Strähnen, Stempel SCHNITT
SH[15] = [(k, t) => { const { d, h } = cutWide(k, t, leCut, 'angst'); falls.visible = true; const hp = head(d, 0.05); falls.children.forEach(m => { const [ox, oy, oz, ph] = m.userData.o; const f = ((t - S(15)) * 0.9 + oy) % 1; m.position.set(hp.x + ox, hp.y - f * 0.9, hp.z + oz); m.rotation.set(ph + t, ph, 0); });
  return { c: cam([h.x + 0.25, h.y + 0.05, h.z + 1.8], [h.x + 0.22, h.y + 0.05, h.z + 1.6], [h.x + 0.1, h.y - 0.05, h.z - 0.2], [h.x + 0.1, h.y - 0.05, h.z - 0.2], k, 46, 3), mode: SALON, draw: x => { K.counter(x, 'SPLISS', '−15 CM', since(t, Wt('zentimeter') - 0.2, 0.3), 470); stamp(t, 'SCHNITT', Wt('ab') + 0.05)(x); } }; }];
// 16 + 17 Verbesserung Nummer drei: föhnen. – Föhn
const dryShot = (d0, face, cfg) => (k, t) => { hideAll(); const d = sitA(d0, face, t); capeA.visible = true; hairWind(d, t, 0.8); const f = frisAt([SX + CH + 0.35, 0, -1.68], -0.2, 'grin', t, {}); f.userData.hands[0].add(dryer); dryer.position.set(0, -0.06, 0.0); dryer.rotation.set(Math.PI / 2 + 0.4, 0, 0.3); f.userData.arms[0].rotation.set(-2.0 + 0.08 * Math.sin(t * 5), 0, -0.3); f.userData.elbows[0].rotation.set(-0.7, 0, 0); f.userData.arms[1].rotation.set(-1.4, 0, 0.5); f.userData.elbows[1].rotation.set(-0.5, 0, 0); f.updateMatrixWorld(true);
  const h = head(d); return { c: cam(...cfg(h), k, 46, 3), mode: SALON }; };
SH[16] = [dryShot(leCut, 'neutral', h => [[h.x + 0.35, h.y + 0.1, h.z + 2.3], [h.x + 0.3, h.y + 0.1, h.z + 2.05], [h.x + 0.12, h.y - 0.0, h.z - 0.2], [h.x + 0.12, h.y, h.z - 0.2]])];
SH[17] = [dryShot(leCut, 'smug', h => [[h.x + 0.25, h.y + 0.1, h.z + 1.75], [h.x + 0.22, h.y + 0.1, h.z + 1.6], [h.x + 0.1, h.y + 0.05, h.z - 0.2], [h.x + 0.1, h.y + 0.05, h.z - 0.2]])];
// 18 Und plötzlich merkt Lena: – Gesicht nah  / 19 Sie ist eigentlich blond. – Glitzer, BLOND?!, Stempel FÖHNEN
SH[18] = [(k, t) => { hideAll(); const d = sitA(leNeu, 'shock', t); capeA.visible = true; const h = head(d); return { c: cam([h.x, h.y + 0.0, h.z + 1.25], [h.x, h.y, h.z + 1.05], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: SALON }; }];
SH[19] = [(k, t) => { hideAll(); const d = sitA(leNeu, 'grin', t); capeA.visible = true; hairWind(d, t, 0.35); K.glitter(d, t, 0.2); const h = head(d); return { c: cam([h.x + 0.15, h.y + 0.05, h.z + 1.15], [h.x + 0.12, h.y + 0.05, h.z + 1.0], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 42, 3), mode: SALON,
    draw: x => { HUD.arrowLabel(x, s, 'BLOND?!', proj(head(d, 0.34)), [760, 430], since(t, Wt('blond'), 0.25)); stamp(t, 'FÖHNEN', Wt('blond') + 0.3)(x); } }; }];
// 20 Vorher Frittierfett, nachher Shampoo-Werbung. – Wisch vorher/nachher, dann Regler 0 → 12
const VN_C = () => ({ pos: V(0.12, 1.55, 2.25), target: V(0.12, 1.48, 0.35), fov: 44, shadow: 3 });
let vnA = null, vnB = null;
function vnShots() { if (vnA) return; RD(); lena(ROOMSTAND, 0, {}, 'angst', 0, false); vnA = K.shot(VN_C(), DAY); hideAll(); RD(); const d = place(leNeu, ROOMSTAND, 0, {}, 'grin', 0); hairWind(d, 0.4, 0.4); vnB = K.shot(VN_C(), DAY); hideAll(); }
SH[20] = [(k, t) => { vnShots(); RD(); const d = place(leNeu, ROOMSTAND, 0, {}, 'grin', t); const wk = clamp((t - Wt('nachher') + 0.15) / 0.35);
    return { c: VN_C(), mode: DAY, draw: x => { x.drawImage(vnA, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(vnB, 0, 0); x.restore(); x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); }
      HUD.badge(x, s, wk < 0.5 ? 'VORHER' : 'NACHHER', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); if (wk >= 1) K.glitter && 0; } }; },
  (k, t) => { RD(); const d = place(leNeu, ROOMSTAND, -0.12, {}, 'grin', t); hairWind(d, t, 0.25); return { c: cam([-0.05, 1.3, 3.3], [-0.05, 1.3, 3.1], [0.1, 1.3, 0.3], [0.1, 1.3, 0.3], k, 50, 5), mode: DAY, draw: x => HUD.chadMeter(x, s, 0, 12, clamp(k * 1.1), { y: 330, titel: 'STAND NACH TAG 2', links: 'HOODIE-GOBLIN', rechts: 'BALLKÖNIGIN', emos: ['🧌', '😬', '🙂', '👑'] }) }; }];
// 21 Nur leider sieht man … jetzt alles andere. – Gesicht nah, Pickel + Zähne
SH[21] = [(k, t) => { RD(); const d = place(leNeu, ROOMSTAND, 0.0, {}, 'grin', t); const h = head(d);
  return { c: cam([h.x, h.y - 0.02, h.z + 1.3], [h.x, h.y - 0.02, h.z + 1.05], [h.x, h.y - 0.06, h.z], [h.x, h.y - 0.06, h.z], k, 42, 3), mode: DAY,
    draw: x => { HUD.arrowLabel(x, s, 'PICKEL: 47', proj(wpos(d.userData.head, [-0.11, 0.1, 0.13])), [250, 450], since(t, Wt('alles') - 0.2, 0.25)); HUD.arrowLabel(x, s, 'GELB', proj(wpos(d.userData.head, [0, 0.085, 0.16])), [800, 1540], since(t, Wt('andere') - 0.05, 0.25)); } }; }];
// 22–24 Abstimmung mit Hervorhebung (wie Tims Haus): erst links hell + rechts grau, dann umgekehrt, dann beide
const VSD = (side, a) => x => { if (a <= 0) return; x.save(); x.fillStyle = `rgba(12,12,18,${0.58 * a})`; x.fillRect(side ? W / 2 : 0, 0, W / 2, H); x.restore(); };
const voteF = (p0, p1, mode) => (k, t) => { hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i)); const lift = (d, on) => { d.scale.setScalar(on ? 1.05 : 1); };
  const aL = mode === 0 ? since(t, S(22) - 0.04, 0.2) : 0, aR = mode === 1 ? since(t, S(23) - 0.04, 0.2) : 0; lift(VS.L, mode === 0); lift(VS.R, mode === 1); VS.L.userData.setFace(mode === 0 ? 'grin' : 'angst'); VS.R.userData.setFace(mode === 1 ? 'grin' : 'neutral');
  return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: L.STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, unter: 'LENA MACHT, WAS IHR WÄHLT →' }); VSD(1, aL)(x); VSD(0, aR)(x); } }; };
SH[22] = [voteF([-300, 1.0, 8.4], [-300, 1.0, 8.0], 0)]; SH[23] = [voteF([-300, 1.0, 8.0], [-300, 1.0, 7.7], 1)]; SH[24] = [voteF([-300, 1.0, 7.7], [-300, 1.0, 7.4], 2)];

K.finish(SH, { KEY: { lena: 'pink', 'shampoo-werbung': 'gelb', gestern: 'lila', kater: 'gelb', versehen: 'rot', schwarm: 'pink', jonas: 'blau', abiball: 'gelb', problem: 'rot', kapuze: 'rot', '13': 'gelb', kommentiert: 'gelb', haare: 'gelb', '11': 'rot', spliss: 'rot', chip: 'rot', verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', '3': 'gruen', waschen: 'blau', braun: 'rot', shampoo: 'blau', quietschen: 'gruen', friseur: 'gruen', haargummi: 'pink', '2019': 'rot', spielzeugmaus: 'gelb', '15': 'rot', föhnen: 'blau', blond: 'gelb', frittierfett: 'rot', pickel: 'rot', gelben: 'gelb', zähne: 'gelb', wort: 'gelb' },
  NUM: { elf: '11', dreizehn: '13', zweitausendneunzehn: '2019', fünfzehn: '15' }, CAPY: { 2: 0.8, 22: 0.62, 23: 0.62, 24: 0.62 } });

// Testansichten Wasser
window.TESTW = (n) => { hideAll(); FR.setWater(1); const d = washPose(leWet, 'angst', 0); FA.stream.visible = true; foam.visible = true; foam.position.copy(head(d, 0.2)); const wp = wpos(FA.water); const offs = [[-0.55, 0.65, 0], [-0.4, 0.8, 0.25], [-0.3, 0.9, -0.3], [-0.7, 0.5, 0.4], [-0.2, 1.0, 0.0], [-0.6, 0.7, -0.35]]; const o = offs[n];
  const m = E.setMode('inside', SALON); E.render({ pos: V(wp.x + o[0], wp.y + o[1], wp.z + o[2]), target: wp, fov: 46, shadow: 3 }, m); K.ox.clearRect(0, 0, W, H); K.ox.drawImage(E.renderer.domElement, 0, 0); };
