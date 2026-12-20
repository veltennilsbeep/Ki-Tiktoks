// Staffel 2 „Lena“ – Folge 4: HAUT/PICKEL (Gewinner Abstimmung 2). Intro (vorher): Pflaster auf den Pickeln, Pflaster leer. Timing f4/plan/timeline.json (63 s)
import { initSerie, L, NEBEN, addBun, apron, MAMA, addMama } from './serie.js';
import { buildFriseur, SX, scissors, comb, cape, hairPile, bottle } from './friseur.js';
import { buildHautarzt, HX, calculator, brush as maskBrush, maskBowl } from './hautarzt.js';
import { labCoat } from './zahnarzt.js';
import { LENA_TAG1, addLena, makeCat, makePhone } from './lena.js';
import { panel, txt, rr, F } from './hud.js';
const K = await initSerie(4, { lena: true });
const { THREE, E, V, ease, clamp, person, prop, onHide, hideAll, place, proj, wpos, cam, room, S, Wt, since, head, shake, HUD, s, W, H, M, box, sphere, cyl, Z } = K;
const R = (st = {}) => { hideAll(); room({ kakerlake: false, ...st }); try { MUGS.visible = (st.muell ?? 1) > 0.5; } catch (e) {} };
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

// ---------- Folge 4: Hautpraxis, Ärztin, Maske ----------
const LENA_GLATT = { ...LENA_NEU, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.75 };   // Stand nach Folge 4
const le4 = addLena(person(LENA_NEU), { hood: false, chip: false, schuppen: false });
const leG = addLena(person(LENA_GLATT), { hood: false, chip: false, schuppen: false });
[le4, leG].forEach(d => { d.userData.hairBack.scale.set(1.05, 0.78, 1.05); d.userData.hairBack.position.y = 0.04; });
const P = buildHautarzt(E); const PA = P.A; const ZX = HX;
const PRAXIS = { skyTop: 0x4f96ee, skyHor: 0xd2eaff, fog: 0xdcecff, fogD: 0.0025, key: [0xfff4e6, 1.5, [0.3, 0.75, 0.8]], hemi: [0xfff6f0, 0x9a8a88, 0.85], fill: 0.3, rim: [0xfff0e0, 0.45], env: 0.55, clouds: true, stars: false, vig: 0.18, bloom: 0.07, exp: 0.88, sat: 1.12, con: 1.08 };
const derm = person({ ...NEBEN, hautfarbe: 0.45, frisur: 'buzz', oberteil: 'hemd', brille: 'neu', bauch: 0.1 }); labCoat(derm); addBun(derm, 0x1a1210);
const calc = prop(calculator()), mbr = prop(maskBrush()), bowl = prop(maskBowl());
// grüne Maske für Lena (Schale übers Gesicht, wie Daniel F6)
function addMask(d) { const mm = new THREE.MeshStandardMaterial({ color: 0x6aa84a, roughness: 0.95, transparent: true, opacity: 1 }); const g = new THREE.Group(); d.userData.head.add(g); const sh = new THREE.Mesh(new THREE.SphereGeometry(0.1655, 40, 24, Math.PI / 2 - 1.15, 2.3, Math.PI * 0.27, Math.PI * 0.5), mm); sh.scale.set(1, 1.06, 1); sh.position.y = 0.16; g.add(sh);
  const nose = sphere(0.036, mm, 0, 0.14, 0.167, 14); nose.scale.set(1.05, 0.95, 1.1); g.add(nose); let sd = 5; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; for (let i = 0; i < 24; i++) { const a = (r() - 0.5) * 2, yy = (r() - 0.3) * 0.9; const dd = V(Math.sin(a), yy, Math.cos(a)).normalize(); const p = dd.clone().multiplyScalar(0.168); p.y = p.y * 1.06 + 0.16; if (p.z < 0.06) continue; g.add(sphere(0.006 + r() * 0.005, mm, p.x, p.y, p.z, 8)); }
  g.userData.mat = mm; g.visible = false; return g; }
const mask4 = addMask(le4), maskG = addMask(leG);
// Abstimmung 3: BRILLE vs MONOBRAUE
const glassesP = new THREE.Group(); { const fm = M({ color: 0x1a1a1e, roughness: 0.3 }); for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 8, 24), fm); r.position.x = sx * 0.06; glassesP.add(r); } glassesP.add(box(0.03, 0.008, 0.008, fm, 0, 0.01, 0)); glassesP.position.set(0, -0.06, 0.06); }
const tweezer = new THREE.Group(); { const sm = M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.2 }); for (const s2 of [-1, 1]) { const b = box(0.008, 0.11, 0.003, sm, s2 * 0.006, 0, 0); b.rotation.z = s2 * 0.05; tweezer.add(b); } tweezer.position.set(0, -0.07, 0.05); }
const VS4 = K.voteSet(LENA_GLATT, glassesP, tweezer, ['#2f9ae0', '#8a4ad0']); addLena(VS4.L, { hood: false, chip: false, schuppen: false }); addLena(VS4.R, { hood: false, chip: false, schuppen: false });
[VS4.L, VS4.R].forEach(d => { d.userData.hairBack.scale.set(1.05, 0.78, 1.05); d.userData.hairBack.position.y = 0.04; });
const VOPTS4 = [{ wort: 'BRILLE', zeile: 'Modell 2017. Gläser wie Flaschenböden.' }, { wort: 'MONOBRAUE', zeile: 'Eine Braue für zwei Augen.' }];
const camP = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => cam([ZX + p0[0], p0[1], p0[2]], [ZX + p1[0], p1[1], p1[2]], [ZX + t0[0], t0[1], t0[2]], [ZX + t1[0], t1[1], t1[2]], k, fov, shadow);
const SEAT4 = [ZX + 0.02, 0, 0];
function chairPose(d, face, t) { place(d, SEAT4, Math.PI / 2, { sit: true, seatH: 0.58, lean: -0.92 }, face, t); d.userData.head.rotation.x = -0.25; d.userData.arms.forEach((a, i) => { a.rotation.set(-0.2, 0, (i ? -1 : 1) * 0.35); d.userData.elbows[i].rotation.set(-0.9, 0, 0); }); d.updateMatrixWorld(true); PA.spot && PA.spot.target.position.copy(head(d, 0.1)); return d; }
function dermAt(p, ry, face, t, ps = { hold: true }) { return place(derm, [ZX + p[0], 0, p[2]], ry, ps, face, t); }
function reach(k = 1) { const a = derm.userData.arms[0]; a.rotation.set(-1.45 * k - 0.1, 0, 0.25); derm.userData.elbows[0].rotation.set(-0.35, 0, 0); derm.updateMatrixWorld(true); }
function holdUp(d, o, p = [0, -0.07, 0.04], r = [0, 0, 0]) { d.userData.arms[0].rotation.set(-1.7, 0, 0.45); d.userData.elbows[0].rotation.set(-1.3, 0, 0); d.userData.hands[0].add(o); o.position.set(...p); o.rotation.set(...r); d.updateMatrixWorld(true); return o; }
const dermSide = [-0.48, 0, 0.62];
onHide.push(() => { mask4.visible = false; maskG.visible = false; });
const tag4 = (t, t0 = 0) => x => HUD.badge(x, s, 'TAG 4', since(t, t0, 0.2), HUD.COL.gruen);
function flashback3(t) { return x => { HUD.badge(x, s, '⏪ VOR 3 TAGEN · 03:12', 1, HUD.COL.lila); x.fillStyle = 'rgba(60,40,90,0.12)'; x.fillRect(0, 0, W, H); }; }
function bubble(x, text, at, k, px = 64) { if (k <= 0) return; const e = Math.min(1, k / 0.2); x.save(); x.scale(s, s); x.translate(at[0], at[1]); x.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e); x.globalAlpha = e; x.font = F('bold', px); const w = x.measureText(text).width + 70; x.fillStyle = '#fff'; x.strokeStyle = '#1a1a24'; x.lineWidth = 6; x.beginPath(); x.roundRect(-w / 2, -60, w, 110, 40); x.fill(); x.stroke(); txt(x, text, 0, 18, { px, align: 'center', col: '#1a1a24' }); x.restore(); }
const CLEANR = (licht = 'tag') => R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht });


// ---------- Folge 4 (neu, 63 s): Pflaster, Gustav, Creme, Tränen, Trauerfeier ----------
const HC = V(0, 0.16, 0), HR = 0.168;   // Gesichtskugel im Kopf (wie die Maske)
const onFace = (dir, r = HR) => { const d = V(...dir).normalize(); return HC.clone().addScaledVector(d, r); };
// Pflaster auf den Pickeln (nur Intro)
function addPlasters(d) { const g = new THREE.Group(); d.userData.head.add(g); const pm = M({ color: 0xc8925a, roughness: 0.75 }), pad = M({ color: 0xfaf4ea, roughness: 0.9 }); let sd = 21; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const spots = [[-0.6, -0.3, 0.75], [0.62, -0.28, 0.74], [-0.3, 0.55, 0.78], [0.25, 0.6, 0.76], [0.02, -0.62, 0.78], [-0.75, 0.05, 0.62], [0.78, 0.08, 0.6], [-0.42, -0.55, 0.7], [0.45, -0.52, 0.7], [0.05, 0.78, 0.62], [-0.62, 0.42, 0.62], [0.6, 0.4, 0.66], [-0.2, -0.82, 0.55], [0.3, -0.8, 0.55], [-0.85, -0.25, 0.45], [0.85, -0.22, 0.45], [0.0, 0.45, 0.9], [-0.15, 0.25, 0.95]];
  spots.forEach((sp, i) => { const p = onFace(sp, HR + 0.003); const pl = new THREE.Group(); pl.position.copy(p); pl.lookAt(p.clone().add(V(...sp).normalize())); pl.rotateZ((r() - 0.5) * 2.4); pl.add(box(0.064, 0.022, 0.004, pm, 0, 0, 0.002, 0.008)); pl.add(box(0.02, 0.016, 0.0045, pad, 0, 0, 0.0028)); for (const dx of [-0.022, 0.022]) for (const dy of [-0.005, 0.005]) pl.add(box(0.003, 0.003, 0.0046, M({ color: 0xa87444 }), dx, dy, 0.0028)); pl.userData.i = i; g.add(pl); });
  g.visible = false; return g; }
const plast4 = addPlasters(le4); onHide.push(() => { plast4.visible = false; });
// Gustav: der größte Pickel (Wange links)
function addGustav(d) { const g = new THREE.Group(); d.userData.head.add(g); const p = onFace([-0.56, -0.31, 0.78], HR - 0.004); g.position.copy(p); g.lookAt(p.clone().add(V(-0.56, -0.31, 0.78).normalize()));
  const b = sphere(0.019, M({ color: 0xd8464a, roughness: 0.45 }), 0, 0, 0.004, 16); b.scale.set(1, 1, 0.8); g.add(b); g.add(sphere(0.008, M({ color: 0xf6e08a, roughness: 0.3 }), 0, 0.002, 0.018, 10)); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 8, 20), M({ color: 0xe87a7a, roughness: 0.7 })); ring.position.z = -0.002; g.add(ring); return g; }
const gustav = addGustav(le4);
const GUS = d => { d.updateMatrixWorld(true); return d === le4 ? wpos(gustav) : wpos(d.userData.head, gustav.position.toArray()); };
// Pflasterschachtel (leer)
function boxTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#f4f2ee'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#d83a3a'; x.fillRect(0, 0, 256, 42); x.fillStyle = '#fff'; x.font = 'bold 30px Poppins'; x.textAlign = 'center'; x.fillText('PFLASTER', 128, 32); x.fillStyle = '#333'; x.font = 'bold 26px Poppins'; x.fillText('20 Stück', 128, 90); x.fillStyle = '#e2b88e'; x.fillRect(70, 110, 116, 28); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const pbox = prop((() => { const g = new THREE.Group(); const fm = new THREE.MeshStandardMaterial({ map: boxTex(), roughness: 0.6 }), wm = M({ color: 0xf4f2ee, roughness: 0.6 }); g.add(box(0.15, 0.09, 0.035, wm, 0, 0, 0, 0.004)); const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.146, 0.086), fm); fr.position.z = 0.0185; g.add(fr); const bk = fr.clone(); bk.position.z = -0.0185; bk.rotation.y = Math.PI; g.add(bk); const lid = box(0.15, 0.003, 0.035, wm, 0, 0.06, -0.02); lid.rotation.x = -0.9; g.add(lid); return g; })());
// Creme-Tube der Ärztin
const creme = prop((() => { const g = new THREE.Group(); const m = M({ color: 0xf4f4f0, roughness: 0.3 }); const b = cyl(0.028, 0.034, 0.15, m, 0, 0, 0, 16); b.scale.z = 0.5; g.add(b); g.add(cyl(0.016, 0.016, 0.03, M({ color: 0x3a8ae0 }), 0, 0.09, 0, 10)); g.add(box(0.05, 0.06, 0.002, M({ color: 0x3a8ae0, roughness: 0.4 }), 0, -0.01, 0.018)); return g; })());
// Tränen
const tears = new THREE.Group(); E.scene.add(tears); onHide.push(() => { tears.visible = false; }); { const tm = new THREE.MeshStandardMaterial({ color: 0x8ad0ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.85 }); for (let i = 0; i < 6; i++) { const m = sphere(0.007, tm, 0, 0, 0, 10); m.scale.y = 1.4; tears.add(m); } }
function cry(d, t) { tears.visible = true; tears.children.forEach((m, i) => { const side = i % 2 ? 1 : -1; const f = ((t * 1.3 + i * 0.37) % 1); m.position.copy(wpos(d.userData.head, [side * 0.065, 0.17 - f * 0.13, 0.158 - f * 0.01])); m.visible = true; }); }
// Grab: Streichholzschachtel-Sarg, Kerze, Foto
const GRAVE = new THREE.Group(); E.scene.add(GRAVE); GRAVE.position.set(0.18, 0, 0.92); onHide.push(() => { GRAVE.visible = false; flame.intensity = 0; });
const flame = new THREE.PointLight(0xffa040, 0, 1.4, 1.6); GRAVE.add(flame); flame.position.set(0.1, 0.13, 0);
let flameM;
{ const wood = M({ color: 0x8a5a32, roughness: 0.7 }); GRAVE.add(box(0.16, 0.045, 0.07, wood, -0.04, 0.0225, 0, 0.01), box(0.17, 0.01, 0.08, M({ color: 0x6a4224, roughness: 0.7 }), -0.04, 0.05, 0, 0.004));
  GRAVE.add(box(0.012, 0.05, 0.006, M({ color: 0xf4f2ee }), -0.04, 0.08, 0.0), box(0.035, 0.012, 0.006, M({ color: 0xf4f2ee }), -0.04, 0.09, 0.0));
  GRAVE.add(cyl(0.014, 0.014, 0.09, M({ color: 0xfff6e8, roughness: 0.6 }), 0.1, 0.045, 0, 12)); flameM = new THREE.MeshBasicMaterial({ color: 0xffc060 }); const fl = sphere(0.009, flameM, 0.1, 0.1, 0, 10); fl.scale.y = 1.8; GRAVE.add(fl); GRAVE.userData.fl = fl;
  const pc = document.createElement('canvas'); pc.width = 160; pc.height = 200; const x = pc.getContext('2d'); x.fillStyle = '#2a2a2e'; x.fillRect(0, 0, 160, 200); x.fillStyle = '#f2d8c8'; x.fillRect(12, 12, 136, 136); x.fillStyle = '#d8464a'; x.beginPath(); x.arc(80, 80, 30, 0, 7); x.fill(); x.fillStyle = '#f6e08a'; x.beginPath(); x.arc(80, 72, 11, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 26px Poppins'; x.textAlign = 'center'; x.fillText('GUSTAV', 80, 184);
  const ptx = new THREE.CanvasTexture(pc); ptx.colorSpace = THREE.SRGBColorSpace; const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.1), new THREE.MeshStandardMaterial({ map: ptx, roughness: 0.5 })); ph.position.set(-0.17, 0.05, -0.01); ph.rotation.x = -0.2; GRAVE.add(ph);
  for (let i = 0; i < 4; i++) { const fl2 = new THREE.Group(); fl2.position.set(0.02 + i * 0.03, 0.005, 0.07); fl2.add(cyl(0.002, 0.002, 0.05, M({ color: 0x4a8a3a }), 0, 0.025, 0, 4)); fl2.add(sphere(0.01, M({ color: [0xf0c02a, 0xe86a9a, 0xffffff, 0xe86a9a][i] }), 0, 0.05, 0, 8)); fl2.rotation.x = 1.2; GRAVE.add(fl2); }
  GRAVE.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
function grave(t) { GRAVE.visible = true; flame.intensity = 0.6 + 0.15 * Math.sin(t * 13); GRAVE.userData.fl.scale.set(1, 1.8 + 0.25 * Math.sin(t * 17), 1); }
const G0 = () => wpos(GRAVE, [0, 0.06, 0]);

// ---------- Shots (35 Sätze) ----------
const SH = [];
const ROOMSTAND = [0.15, 0, 0.35];
// 0–2 Intro (vorher): Pflaster auf den Pickeln – die Packung ist leer
function plasterLena(t, face = 'angst', stick = true) { CLEANR(); pizzaG.visible = false; const d = place(le4, ROOMSTAND, 0.0, {}, face, t); plast4.visible = true; gustav.visible = true; const U = d.userData;
  if (stick) { const w = Math.sin(t * 5); U.arms[0].rotation.set(-2.25, 0, 0.55); U.elbows[0].rotation.set(-1.75 + 0.12 * w, 0, 0); } d.updateMatrixWorld(true); return d; }
SH[0] = [(k, t) => { const d = plasterLena(t); const h = head(d); return { c: cam([h.x + 0.5, h.y - 0.25, h.z + 2.3], [h.x + 0.4, h.y - 0.2, h.z + 2.0], [h.x, h.y - 0.45, h.z], [h.x, h.y - 0.3, h.z], k, 48, 4), mode: DAY }; }];
SH[1] = [(k, t) => { const d = plasterLena(t); const h = head(d); return { c: cam([h.x + 0.18, h.y + 0.02, h.z + 0.95], [h.x + 0.15, h.y + 0.02, h.z + 0.8], [h.x, h.y - 0.03, h.z], [h.x, h.y - 0.03, h.z], k, 42, 2.5), mode: DAY,
    draw: x => HUD.arrowLabel(x, s, 'PFLASTER × 20', proj(wpos(d.userData.head, [0.1, 0.12, 0.14])), [790, 430], since(t, Wt('pflastern') - 0.1, 0.25)) }; }];
SH[2] = [(k, t) => { const d = plasterLena(t, k < 0.5 ? 'neutral' : 'shock', false); pbox.scale.setScalar(1.7); holdUp(d, pbox, [0, -0.13, 0.09], [Math.PI + 0.2, 0, 0]); pbox.visible = true; const h = head(d); const bp = wpos(pbox); const mid = h.clone().lerp(bp, 0.45);
  return { c: cam([mid.x + 0.1, mid.y - 0.12, mid.z + 1.75], [mid.x + 0.08, mid.y - 0.12, mid.z + 1.55], [mid.x, mid.y - 0.18, mid.z], [mid.x, mid.y - 0.18, mid.z], k, 48, 3), mode: DAY,
    draw: x => { K.counter(x, 'PICKEL', '20 / 47', since(t, Wt('zwanzig') - 0.1, 0.2), 380); HUD.arrowLabel(x, s, 'LEER 😭', proj(bp), [780, 620], since(t, Wt('ausgegangen') - 0.15, 0.25)); } }; }];
// 3–5 Rückblende + Problem
SH[3] = [(k, t) => { R(); const d = sitBed(t, 'smug'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 1.6, h.y + 0.08, h.z + 0.7], [h.x + 1.3, h.y + 0.05, h.z + 0.55], [h.x, h.y - 0.22, h.z], [h.x, h.y - 0.2, h.z], k, 46, 4), mode: NIGHT, draw: flashback3(t) }; },
  (k, t) => { R(); phoneOnBed(); const kk = clamp(k / 0.62); const p0 = V(-0.45, 0, -0.1), p1 = V(PH_BED.x + 0.02, PH_BED.y - 0.005, PH_BED.z + 0.02); cat.visible = true; cat.position.lerpVectors(p0, p1, ease(kk)); cat.position.y += Math.sin(kk * Math.PI) * 0.45; cat.rotation.set(0, -Math.PI / 2, 0); cat.userData.pose(kk < 1 ? 'walk' : 'stand', t);
    if (kk >= 1) { const sq = Math.max(0, 1 - (k - 0.62) / 0.15); cat.scale.set(1 + 0.1 * sq, 1 - 0.15 * sq, 1 + 0.1 * sq); } else cat.scale.setScalar(1);
    return { c: cam([-0.95, 0.95, 1.2], [-1.0, 0.92, 1.1], [-1.0, 0.55, -0.12], [-1.15, 0.6, -0.12], k, 54, 4), mode: NIGHT, draw: x => { flashback3(t)(x); if (k > 0.64) bigLabel(x, '*PLOPP* ✓ GESENDET', [540, 520], clamp((k - 0.64) / 0.12), '#ffd43b'); } }; },
  (k, t) => { R(); const d = sitBed(t, 'shock'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 0.8, h.y, h.z + 0.3], [h.x + 0.7, h.y, h.z + 0.26], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: NIGHT,
    draw: x => { dim(0.45)(x); phoneUI(x, 1, { msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊', k: clamp(k * 2.5) }], t }); flashback3(t)(x); } }; }];
SH[4] = [(k, t) => { R(); const d = lena(ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.7], [h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: flashback3(t) }; }];
SH[5] = [(k, t) => { R(); const d = lena(ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.02, h.z + 1.05], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.06, h.z], k, 42, 3), mode: NIGHT,
    draw: x => { HUD.arrowLabel(x, s, 'KAPUZE SEIT KLASSE 7', proj(wpos(d.userData.head, [0.13, 0.36, 0])), [700, 420], since(t, Wt('kapuze'), 0.25) * (t < Wt('ball') - 0.2 ? 1 : 0)); ballPanel(x, 11, clamp((t - Wt('ball') + 0.1) / 1.8), { y: 330 }); } }; }];
// 6–8 Ihr habt kommentiert: Pickel. – Karte, dann Gesicht nah + Zähler 47
const KO4 = t => K.KOMM(t, S(6) + 0.2, 'jule.ks', 'PICKEL!! man kann da sternbilder reinmalen 😭', '3.102', '· Folge 2');
const kommShot = (k, t) => { CLEANR(); pizzaG.visible = false; place(le4, ROOMSTAND, -0.15, {}, 'neutral', t); return { c: cam([0.05, 1.55, 3.2], [0.07, 1.55, 3.0], [0.12, 1.6, 0.3], [0.12, 1.6, 0.3], k, 48, 5), mode: DAY, draw: x => { KO4(t)(x); tag4(t, S(6))(x); } }; };
SH[6] = [kommShot]; SH[7] = [kommShot];
SH[8] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(le4, ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); const n = Math.floor(clamp((t - S(8)) / 0.9) * 47);
  return { c: cam([h.x + 0.1, h.y - 0.02, h.z + 1.2], [h.x + 0.08, h.y - 0.02, h.z + 1.0], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: DAY, draw: x => { K.counter(x, 'PICKEL', String(n), since(t, S(8), 0.2), 430); HUD.arrowLabel(x, s, 'STAMMGAST SEIT 2021', proj(wpos(d.userData.head, [0.11, 0.1, 0.13])), [800, 1560], since(t, Wt('stammgäste') - 0.1, 0.25)); } }; }];
// 9–11 Gustav
const gusShot = (zoom, fov) => (k, t) => { CLEANR(); pizzaG.visible = false; const d = place(le4, ROOMSTAND, 0.35, {}, 'neutral', t); const g = GUS(d); const h = head(d);
  return { c: cam([g.x - 0.15, g.y + 0.04, g.z + zoom], [g.x - 0.12, g.y + 0.04, g.z + zoom * 0.82], [g.x + 0.02, g.y + 0.01, g.z - 0.05], [g.x + 0.02, g.y + 0.01, g.z - 0.05], k, fov, 2), mode: DAY, g, d }; };
SH[9] = [(k, t) => { const r = gusShot(0.75, 42)(k, t); return { ...r, draw: x => bigLabel(x, 'DER GRÖSSTE 👑', [540, 420], since(t, Wt('größte') - 0.1, 0.25), '#ffd43b') }; }];
SH[10] = [(k, t) => { const r = gusShot(0.42, 40)(k, t); return { ...r, draw: x => HUD.arrowLabel(x, s, 'GUSTAV', proj(r.g), [760, 420], since(t, S(10) - 0.05, 0.25)) }; }];
SH[11] = [(k, t) => { CLEANR('lampe'); pizzaG.visible = false; const d = place(le4, ROOMSTAND, 0.35, {}, 'neutral', t); const g = GUS(d); const sh = proj(g);
  return { c: cam([g.x - 0.12, g.y + 0.05, g.z + 0.6], [g.x - 0.1, g.y + 0.05, g.z + 0.52], [g.x + 0.02, g.y + 0.01, g.z - 0.05], [g.x + 0.02, g.y + 0.01, g.z - 0.05], k, 40, 2), mode: L.EVENING,
    draw: x => { const a = since(t, Wt('schatten') - 0.2, 0.4); if (a > 0) { x.save(); x.globalAlpha = 0.35 * a; x.fillStyle = '#2a1018'; x.beginPath(); x.ellipse(sh[0] * s + 70 * s, sh[1] * s + 35 * s, 85 * s * a, 34 * s, 0.35, 0, 7); x.fill(); x.restore(); }
      HUD.arrowLabel(x, s, 'SCHATTEN 🌑', [sh[0] + 110, sh[1] + 40], [780, 1560], since(t, Wt('schatten') - 0.1, 0.25)); HUD.arrowLabel(x, s, 'GUSTAV', sh, [300, 420], 1); } }; }];
// 12–16 Hautärztin, Taschenrechner, Creme, Finger weg
SH[12] = [(k, t) => { hideAll(); place(le4, [ZX + 2.6 + 1.5 * k, 0.12, 3.6 - 0.4 * k], Math.PI / 2 - 0.5 * k, { walk: t * 7, amp: 0.4 }, 'smug', t); return { c: camP([1.4, 1.55, 9.0], [1.8, 1.6, 8.6], [2.3, 2.6, 2.4], [2.7, 2.6, 2.4], k, 58, 7), mode: { ...L.STREET, exp: 0.82, bloom: 0.08 } }; }];
SH[13] = [(k, t) => { hideAll(); chairPose(le4, 'angst', t); dermAt(dermSide, Math.PI, 'neutral', t); reach(0.6); return { c: camP([1.55, 1.55, 1.05], [1.4, 1.52, 0.95], [-0.35, 1.05, 0.25], [-0.35, 1.05, 0.25], k, 52, 5), mode: PRAXIS }; }];
SH[14] = [(k, t) => { hideAll(); chairPose(le4, 'angst', t); dermAt(dermSide, Math.PI, 'neutral', t); reach(0.6); const n = Math.floor(clamp((t - Wt('zählt')) / 1.0) * 47);
    return { c: camP([1.55, 1.55, 1.05], [1.4, 1.52, 0.95], [-0.35, 1.05, 0.25], [-0.35, 1.05, 0.25], k, 52, 5), mode: PRAXIS, draw: x => K.counter(x, 'NACHGEZÄHLT', String(n), since(t, Wt('zählt'), 0.2), 470) }; },
  (k, t) => { hideAll(); chairPose(le4, 'angst', t); const b = dermAt([-1.0, 0, 0.9], 0.6, 'shock', t, {}); calc.scale.setScalar(1.8); holdUp(b, calc, [0, -0.1, 0.06], [0.2, Math.PI, 0]); const cp = wpos(calc); const h = head(b, 0.1); const fd = V(Math.sin(0.6), 0, Math.cos(0.6)); const mid = cp.clone().lerp(h, 0.5);
    return { c: { pos: mid.clone().addScaledVector(fd, 1.5 - 0.12 * ease(k)).add(V(0.12, 0.03, -0.1)), target: mid, fov: 46, shadow: 3 }, mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, '47 + RÜCKEN = ERROR', proj(cp), [760, 520], since(t, Wt('taschenrechner'), 0.25)) }; }];
const dermFront = (t, face) => { hideAll(); chairPose(le4, 'neutral', t); const b = dermAt([-1.0, 0, 0.9], 0.6, face, t, {}); return b; };
SH[15] = [(k, t) => { const b = dermFront(t, 'grin'); creme.scale.setScalar(1.6); holdUp(b, creme, [0, -0.1, 0.06], [0, 0, 0]); const cp = wpos(creme); const h = head(b, 0.1); const fd = V(Math.sin(0.6), 0, Math.cos(0.6)); const mid = cp.clone().lerp(h, 0.5);
  return { c: { pos: mid.clone().addScaledVector(fd, 1.45 - 0.12 * ease(k)).add(V(0.1, 0.03, -0.08)), target: mid, fov: 46, shadow: 3 }, mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, 'CREME · 2× TÄGLICH', proj(cp), [760, 520], since(t, Wt('creme') - 0.1, 0.25)) }; }];
SH[16] = [(k, t) => { const b = dermFront(t, 'angst'); const U = b.userData; U.arms[0].rotation.set(-2.5, 0, 0.3); U.elbows[0].rotation.set(-0.3, 0, 0); U.head.rotation.x = 0.1; b.updateMatrixWorld(true); const h = head(b, 0.0); const fd = V(Math.sin(0.6), 0, Math.cos(0.6));
  return { c: { pos: h.clone().addScaledVector(fd, 1.55 - 0.12 * ease(k)).add(V(0.0, -0.02, 0)), target: h.clone().add(V(0, -0.02, 0)), fov: 46, shadow: 3 }, mode: PRAXIS, draw: x => { bubble(x, 'FINGER WEG! ☝️', [540, 430], since(t, S(16) - 0.05, 0.25)); stamp(t, 'HAUTÄRZTIN', S(16) + 0.4)(x); } }; }];
// 17–21 keine Chips mehr, geweint, Brösel bekommt die letzte Tüte
SH[17] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(le4, ROOMSTAND, 0.3, {}, 'sad', t); holdUp(d, bag1, [0, -0.14, 0.06], [0, 0, 0]); const h = head(d); return { c: cam([h.x + 0.45, h.y - 0.05, h.z + 1.75], [h.x + 0.4, h.y - 0.05, h.z + 1.55], [h.x + 0.1, h.y - 0.2, h.z], [h.x + 0.1, h.y - 0.2, h.z], k, 46, 4), mode: DAY }; }];
SH[18] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(le4, ROOMSTAND, 0.3, {}, 'sad', t); holdUp(d, bag1, [0, -0.14, 0.06], [0, 0, 0]); const h = head(d); const bp = wpos(bag1);
  return { c: cam([h.x + 0.4, h.y - 0.05, h.z + 1.45], [h.x + 0.35, h.y - 0.05, h.z + 1.3], [h.x + 0.1, h.y - 0.15, h.z], [h.x + 0.1, h.y - 0.15, h.z], k, 44, 3), mode: DAY, draw: x => { HUD.arrowLabel(x, s, 'LETZTE TÜTE 🥲', proj(bp), [780, 470], since(t, Wt('chips'), 0.25)); bigLabel(x, '🚫 CHIPS', [540, 300], since(t, Wt('keine'), 0.25), '#ff4d4d'); } }; }];
SH[19] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(le4, ROOMSTAND, 0.1, {}, 'sad', t); holdUp(d, bag1, [0, -0.14, 0.06], [0, 0, 0]); d.userData.head.rotation.z = 0.05 * Math.sin(t * 6); d.updateMatrixWorld(true); cry(d, t); const h = head(d);
  return { c: cam([h.x + 0.12, h.y + 0.0, h.z + 0.85], [h.x + 0.1, h.y, h.z + 0.72], [h.x, h.y - 0.04, h.z], [h.x, h.y - 0.04, h.z], k, 42, 2.5), mode: DAY, draw: x => bubble(x, '*schnief* 🥲', [540, 420], since(t, Wt('geweint') - 0.15, 0.25)) }; }];
const catBag = (k, t, happy) => { CLEANR(); pizzaG.visible = false; cat.visible = true; cat.scale.setScalar(1); cat.position.set(0.2, 0, 0.9); cat.rotation.set(0, 0.4, 0); cat.userData.pose('lie', t); E.scene.add(bag2); bag2.position.set(0.32, 0.06, 1.08); bag2.rotation.set(-Math.PI / 2 + 0.2, 0, 0.6); const hp = wpos(cat.userData.head); if (happy) cat.userData.head.rotation.z = 0.2 * Math.sin(t * 8);
  return { c: cam([hp.x + 0.45, hp.y + 0.35, hp.z + 0.8], [hp.x + 0.38, hp.y + 0.3, hp.z + 0.68], [hp.x + 0.05, hp.y - 0.05, hp.z], [hp.x + 0.05, hp.y - 0.05, hp.z], k, 46, 3), hp }; };
SH[20] = [(k, t) => { const r = catBag(k, t, false); return { c: r.c, mode: DAY, draw: x => HUD.arrowLabel(x, s, 'NEUER BESITZER', proj(wpos(bag2)), [760, 470], since(t, Wt('tüte') - 0.1, 0.25)) }; }];
SH[21] = [(k, t) => { const r = catBag(k, t, true); return { c: r.c, mode: DAY, draw: x => { bubble(x, 'MIAU!! 😻', [540, 430], since(t, Wt('begeistert') - 0.1, 0.25)); stamp(t, 'KEINE CHIPS', Wt('begeistert') + 0.3)(x); } }; }];
// 22–25 Verbesserung Nummer drei: die grüne Maske. Jeden Abend, zehn Minuten. Brösel: Frosch?
SH[22] = [(k, t) => { hideAll(); chairPose(le4, 'angst', t); const b = dermAt(dermSide, Math.PI, 'grin', t); reach(0.7); b.userData.hands[0].add(mbr); mbr.position.set(0, -0.05, 0.04); mbr.rotation.set(1.2, 0, 0); b.userData.hands[1].add(bowl); bowl.position.set(0, -0.06, 0.05);
  return { c: camP([-2.0, 1.55, -1.2], [-1.9, 1.55, -1.1], [-0.35, 1.15, 0.35], [-0.35, 1.15, 0.35], k, 54, 6), mode: PRAXIS }; }];
SH[23] = [(k, t) => { hideAll(); const d = chairPose(le4, 'neutral', t); const mk = since(t, S(23) + 0.05, 0.6); mask4.visible = mk > 0; mask4.userData.mat.opacity = Math.min(1, mk * 1.5); dermAt(dermSide, Math.PI, 'neutral', t); reach(0.8); derm.userData.hands[0].add(mbr); mbr.position.set(0, -0.05, 0.04); mbr.rotation.set(1.2, 0, 0); const h = head(d);
  return { c: cam([h.x + 1.0, h.y + 0.45, h.z + 0.15], [h.x + 0.9, h.y + 0.42, h.z + 0.13], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 42, 3), mode: PRAXIS }; }];
SH[24] = [(k, t) => { CLEANR('lampe'); pizzaG.visible = false; const d = place(leG, ROOMSTAND, 0.0, {}, 'smug', t); maskG.visible = true; maskG.userData.mat.opacity = 1; const h = head(d); const n = Math.min(10, Math.floor(clamp((t - S(24)) / 1.1) * 10));
  return { c: cam([h.x, h.y - 0.02, h.z + 1.35], [h.x, h.y - 0.02, h.z + 1.15], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: L.EVENING, draw: x => K.counter(x, 'JEDEN ABEND', n + ' MIN', since(t, S(24), 0.2), 430) }; }];
function maskRoom(t, d0 = leG) { CLEANR(); pizzaG.visible = false; const d = place(d0, ROOMSTAND, 0.5, {}, 'smug', t); const mg = d0 === leG ? maskG : mask4; mg.visible = true; cat.visible = true; cat.scale.setScalar(1); cat.position.set(0.75, 0, 0.95); cat.rotation.set(0, -2.4, 0); cat.userData.pose('sit', t); cat.userData.head.rotation.z = 0.25 * Math.sin(t * 2.5); return d; }
SH[25] = [(k, t) => { const d = maskRoom(t); const h = head(d); return { c: cam([h.x + 1.3, h.y - 0.35, h.z + 1.6], [h.x + 1.15, h.y - 0.35, h.z + 1.4], [h.x + 0.2, h.y - 0.6, h.z + 0.2], [h.x + 0.2, h.y - 0.55, h.z + 0.2], k, 50, 4), mode: DAY, draw: x => bubble(x, '🐸 ?', [540, 430], since(t, Wt('frosch') - 0.1, 0.25)) }; },
  (k, t) => { const d = maskRoom(t); const hp = wpos(cat.userData.head); const h = head(d); return { c: cam([hp.x + 0.3, hp.y + 0.12, hp.z + 0.6], [hp.x + 0.26, hp.y + 0.12, hp.z + 0.53], [h.x, h.y - 0.55, h.z], [h.x, h.y - 0.5, h.z], k, 56, 3), mode: DAY, draw: x => { bubble(x, 'QUAK? 🐸', [600, 430], since(t, Wt('quakt') - 0.15, 0.25)); stamp(t, 'MASKE', Wt('quakt') + 0.35)(x); } }; }];
// 26–28 Gustav ist weg, Trauerfeier, Brösel mochte ihn nie
SH[26] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(leG, ROOMSTAND, 0.35, {}, 'grin', t); const g = GUS(d); const h = head(d); return { c: cam([h.x + 0.3, h.y + 0.0, h.z + 1.05], [h.x + 0.26, h.y, h.z + 0.9], [h.x, h.y - 0.04, h.z], [h.x, h.y - 0.04, h.z], k, 42, 2), mode: DAY,
    draw: x => { K.counter(x, 'NACH 3 TAGEN', 'GUSTAV: WEG', since(t, S(26), 0.2), 420); HUD.arrowLabel(x, s, 'HIER WAR GUSTAV 🕊️', proj(g), [760, 1580], since(t, Wt('weg', 1) - 0.1, 0.25)); } }; }];
const mourn = (t, face = 'sad') => { CLEANR('lampe'); pizzaG.visible = false; grave(t); const d = place(leG, [0.18, 0, 0.2], 0, { sit: true, seatH: 0.16 }, face, t); const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.75, 0, (i ? -1 : 1) * -0.2); U.elbows[i].rotation.set(-1.0, 0, 0); }); U.head.rotation.x = 0.3; d.updateMatrixWorld(true); return d; };
SH[27] = [(k, t) => { const d = mourn(t); const g = G0(); return { c: cam([g.x + 0.8, 0.95, g.z + 0.65], [g.x + 0.72, 0.92, g.z + 0.55], [g.x - 0.05, 0.42, g.z - 0.35], [g.x - 0.05, 0.45, g.z - 0.35], k, 58, 3), mode: L.EVENING,
    draw: x => HUD.arrowLabel(x, s, 'R.I.P. GUSTAV · 2021–2026', proj(g), [540, 430], since(t, Wt('trauerfeier') - 0.15, 0.25)) }; }];
SH[28] = [(k, t) => { mourn(t); cat.visible = true; cat.scale.setScalar(1); cat.position.set(0.45, 0, 0.98); cat.rotation.set(0, Math.PI * 0.5 + (k > 0.35 ? Math.PI * 0.8 : 0), 0); cat.userData.pose('sit', t); cat.userData.tail.rotation.x = -0.3 + 0.2 * Math.sin(t * 4); const hp = wpos(cat.userData.head);
  return { c: cam([hp.x + 0.15, hp.y + 0.3, hp.z + 1.15], [hp.x + 0.12, hp.y + 0.27, hp.z + 1.02], [hp.x - 0.2, hp.y - 0.15, hp.z - 0.05], [hp.x - 0.2, hp.y - 0.15, hp.z - 0.05], k, 54, 3), mode: L.EVENING, draw: x => bubble(x, 'PFF. 😼', [540, 430], since(t, Wt('gemocht') - 0.2, 0.25)) }; }];
// 29 Vorher Streuselkuchen, nachher glatte Haut. – Wisch + Regler 22 → 34
const VN_C = () => ({ pos: V(0.12, 1.55, 1.8), target: V(0.12, 1.5, 0.35), fov: 40, shadow: 3 });
let vnA = null, vnB = null;
function vnShots() { if (vnA) return; CLEANR(); pizzaG.visible = false; place(le4, ROOMSTAND, 0, {}, 'neutral', 0); vnA = K.shot(VN_C(), DAY); hideAll(); CLEANR(); pizzaG.visible = false; place(leG, ROOMSTAND, 0, {}, 'grin', 0); vnB = K.shot(VN_C(), DAY); hideAll(); }
SH[29] = [(k, t) => { vnShots(); CLEANR(); pizzaG.visible = false; place(leG, ROOMSTAND, 0, {}, 'grin', t); const wk = clamp((t - Wt('nachher') + 0.15) / 0.35);
    return { c: VN_C(), mode: DAY, draw: x => { x.drawImage(vnA, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(vnB, 0, 0); x.restore(); x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } HUD.badge(x, s, wk < 0.5 ? 'VORHER' : 'NACHHER', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); } }; },
  (k, t) => { CLEANR(); pizzaG.visible = false; const d = place(leG, ROOMSTAND, -0.12, {}, 'grin', t); K.glitter(d, t, 0.1); return { c: cam([-0.05, 1.3, 3.3], [-0.05, 1.3, 3.1], [0.1, 1.3, 0.3], [0.1, 1.3, 0.3], k, 50, 5), mode: DAY, draw: x => HUD.chadMeter(x, s, 22, 34, clamp(k * 1.1), { y: 330, titel: 'STAND NACH TAG 4', links: 'HOODIE-GOBLIN', rechts: 'BALLKÖNIGIN', emos: ['🧌', '😬', '🙂', '👑'] }) }; }];
// 30 + 31 Augen / Brille von 2017
SH[30] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(leG, ROOMSTAND, 0.0, {}, 'neutral', t); const h = head(d); return { c: cam([h.x, h.y + 0.02, h.z + 1.4], [h.x, h.y + 0.02, h.z + 1.15], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 40, 2), mode: DAY, draw: x => HUD.arrowLabel(x, s, 'AUGEN 👀', proj(wpos(d.userData.head, [0.06, 0.19, 0.16])), [760, 470], since(t, Wt('augen') - 0.1, 0.25)) }; }];
SH[31] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(leG, ROOMSTAND, 0.25, {}, 'angst', t); const h = head(d); return { c: cam([h.x + 0.35, h.y + 0.02, h.z + 1.25], [h.x + 0.3, h.y + 0.02, h.z + 1.1], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 40, 2), mode: DAY,
    draw: x => { HUD.arrowLabel(x, s, 'MODELL 2017', proj(wpos(d.userData.head, [-0.06, 0.2, 0.17])), [280, 470], since(t, Wt('brille') - 0.1, 0.25)); HUD.arrowLabel(x, s, 'MONOBRAUE', proj(wpos(d.userData.head, [0, 0.235, 0.15])), [800, 1560], since(t, Wt('zweitausendsiebzehn'), 0.25)); } }; }];
// 32–34 Abstimmung BRILLE / MONOBRAUE mit Hervorhebung
const VSD = (side, a) => x => { if (a <= 0) return; x.save(); x.fillStyle = `rgba(12,12,18,${0.58 * a})`; x.fillRect(side ? W / 2 : 0, 0, W / 2, H); x.restore(); };
const voteF = (p0, p1, mode) => (k, t) => { hideAll(); [VS4.L, VS4.R].forEach((d, i) => d.userData.update(t + i)); const lift = (d, on) => { d.scale.setScalar(on ? 1.05 : 1); };
  const aL = mode === 0 ? since(t, S(32) - 0.04, 0.2) : 0, aR = mode === 1 ? since(t, S(33) - 0.04, 0.2) : 0; lift(VS4.L, mode === 0); lift(VS4.R, mode === 1); VS4.L.userData.setFace(mode === 0 ? 'grin' : 'angst'); VS4.R.userData.setFace(mode === 1 ? 'grin' : 'neutral');
  return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: L.STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS4, { t, unter: 'LENA MACHT, WAS IHR WÄHLT →' }); VSD(1, aL)(x); VSD(0, aR)(x); } }; };
VS.g.visible = false;
SH[32] = [voteF([-300, 1.0, 8.4], [-300, 1.0, 8.0], 0)]; SH[33] = [voteF([-300, 1.0, 8.0], [-300, 1.0, 7.7], 1)]; SH[34] = [voteF([-300, 1.0, 7.7], [-300, 1.0, 7.4], 2)];

K.finish(SH, { KEY: { lena: 'pink', pickel: 'rot', pflastern: 'gelb', pflaster: 'gelb', '20': 'rot', ausgegangen: 'rot', kater: 'gelb', versehen: 'rot', schwarm: 'pink', jonas: 'blau', abiball: 'gelb', problem: 'rot', kapuze: 'rot', '11': 'gelb', kommentiert: 'gelb', '47': 'rot', stammgäste: 'rot', größte: 'gelb', namen: 'gelb', gustav: 'rot', schatten: 'lila', verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', '3': 'gruen', hautärztin: 'blau', taschenrechner: 'gelb', creme: 'blau', finger: 'rot', weg: 'rot', keine: 'rot', chips: 'gelb', geweint: 'blau', tüte: 'gelb', begeistert: 'gruen', grüne: 'gruen', maske: 'gruen', abend: 'lila', '10': 'gelb', brösel: 'gelb', frosch: 'gruen', quakt: 'gruen', trauerfeier: 'lila', gemocht: 'rot', streuselkuchen: 'rot', glatte: 'gruen', haut: 'gruen', augen: 'blau', brille: 'gelb', '2017': 'rot', monobraue: 'lila', wort: 'gelb' },
  NUM: { zwanzig: '20', elf: '11', siebenundvierzig: '47', zehn: '10', drei: '3', zweitausendsiebzehn: '2017' }, CAPY: { 3: 0.8, 32: 0.62, 33: 0.62, 34: 0.62 } });
