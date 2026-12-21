// Staffel 2 „Lena“ – Folge 5: ZÄHNE (Verlierer Abstimmung 2). Intro (vorher): Lächeln üben, Brösel flüchtet. Timing f5/plan/timeline.json
import { initSerie, L, NEBEN, addBun } from './serie.js';
import { buildZahnarzt, ZX, gasMask, sunglasses, mouthMask, labCoat, floss, uvLamp } from './zahnarzt.js';
import { LENA_TAG1, addLena, makeCat, makePhone } from './lena.js';
import { panel, txt, rr, F } from './hud.js';
const K = await initSerie(5, { lena: true });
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

// ---------- Stand + Zustände ----------
const LENA_NEU = { ...LENA_TAG1, haarFett: 0.15, haarFein: true, haarFarbe: 0xd6a24a, haarFarbeFett: 0xc8923e, fliegen: 0.29, stink: 0.35 };   // nach Folge 2
const LENA_GLATT = { ...LENA_NEU, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.75 };   // nach Folge 4 (Zähne noch gelb + Lücke)
const LENA_WEISS = { ...LENA_GLATT, zaehne: 0, fliegen: 0, stink: 0.15 };                       // Stand nach Folge 5 (Bleaching, Lücke gefüllt, Atem frisch)
const fixHair = d => { d.userData.hairBack.scale.set(1.05, 0.78, 1.05); d.userData.hairBack.position.y = 0.04; return d; };
const lenaP = st => fixHair(addLena(person(st), { hood: false, chip: false, schuppen: false }));
const le5 = lenaP(LENA_GLATT), leW = lenaP(LENA_WEISS), leL = lenaP(LENA_WEISS);
// leL: weiße Zähne, aber Lücke noch offen (zwischen Bleaching und Füllung)
leL.userData.mouthG.add(box(0.008, 0.014, 0.005, M({ color: 0x3a1a10 }), 0.012, 0.007, 0.021));
const CLEANR = (licht = 'tag') => R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht });
const DAY = { ...L.DAYROOM, exp: 1.04 };
const ROOMSTAND = [0.15, 0, 0.35];
const stamp = (t, word, t0) => x => HUD.fixStamp(x, s, W, H, word, clamp((t - t0) / 1.0));
const tag5 = (t, t0 = 0) => x => HUD.badge(x, s, 'TAG 5', since(t, t0, 0.2), HUD.COL.gruen);
function flashback4(t) { return x => { HUD.badge(x, s, '⏪ VOR 4 TAGEN · 03:12', 1, HUD.COL.lila); x.fillStyle = 'rgba(60,40,90,0.12)'; x.fillRect(0, 0, W, H); }; }
function bubble(x, text, at, k, px = 64) { if (k <= 0) return; const e = Math.min(1, k / 0.2); x.save(); x.scale(s, s); x.translate(at[0], at[1]); x.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e); x.globalAlpha = e; x.font = F('bold', px); const w = x.measureText(text).width + 70; x.fillStyle = '#fff'; x.strokeStyle = '#1a1a24'; x.lineWidth = 6; x.beginPath(); x.roundRect(-w / 2, -60, w, 110, 40); x.fill(); x.stroke(); txt(x, text, 0, 18, { px, align: 'center', col: '#1a1a24' }); x.restore(); }
function holdUp(d, o, p = [0, -0.07, 0.04], r = [0, 0, 0]) { d.userData.arms[0].rotation.set(-1.7, 0, 0.45); d.userData.elbows[0].rotation.set(-1.3, 0, 0); d.userData.hands[0].add(o); o.position.set(...p); o.rotation.set(...r); d.updateMatrixWorld(true); return o; }
function onHead(o, d, p, r = [0, 0, 0]) { d.userData.head.add(o); o.position.set(...p); o.rotation.set(...r); o.visible = true; d.updateMatrixWorld(true); return o; }
const mouthP = d => wpos(d.userData.head, [0, 0.08, 0.16]);
const faceDir = d => wpos(d.userData.head, [0, 0.09, 1]).sub(wpos(d.userData.head, [0, 0.09, 0])).normalize();
function mouthCam(d, k, dist0, dist1, side = 0.0, up = 0.0, fov = 40) { const m = mouthP(d), n = faceDir(d); const sideV = V(0, 0, 1); const p0 = m.clone().addScaledVector(n, dist0).addScaledVector(sideV, side).add(V(0, up, 0)), p1 = m.clone().addScaledVector(n, dist1).addScaledVector(sideV, side * 0.9).add(V(0, up, 0)); return { pos: p0.lerp(p1, ease(k)), target: m.clone(), fov, shadow: 2 }; }
// Lächeln: Mund offen, Zähne zu sehen
function smile(d, o = 0.75) { d.userData.setMouthOpen(o); d.updateMatrixWorld(true); return d; }

// ---------- Zimmer: Brösel, Fliegen, Chips, Sonnenbrille ----------
// umfallende Fliegen (beim Gähnen)
const deadFlies = new THREE.Group(); E.scene.add(deadFlies); onHide.push(() => { deadFlies.visible = false; });
{ const fb = M({ color: 0x1a1a1e, roughness: 0.4 }), wm = new THREE.MeshStandardMaterial({ color: 0xd8e4f0, transparent: true, opacity: 0.55, roughness: 0.1, side: THREE.DoubleSide });
  for (let i = 0; i < 5; i++) { const f = new THREE.Group(); const b = sphere(0.016, fb, 0, 0, 0, 8); b.scale.set(1, 0.8, 1.4); f.add(b); for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.02, 10), wm); w.position.set(sx * 0.018, 0.01, -0.004); w.rotation.set(-Math.PI / 2 + 0.3, 0, sx * 0.4); f.add(w); }
    for (let l = 0; l < 3; l++) for (const sx of [-1, 1]) { const lg = box(0.002, 0.016, 0.002, fb, sx * 0.01, -0.012, -0.008 + l * 0.008); lg.rotation.z = sx * 0.5; f.add(lg); }
    f.userData.o = [[-0.28, 0.12, 0.25], [0.3, 0.2, 0.18], [-0.15, 0.32, 0.3], [0.22, 0.02, 0.32], [0.05, 0.38, 0.12]][i]; deadFlies.add(f); } }
function fliesFall(d, t, t0) { deadFlies.visible = true; const h = head(d, 0.1); deadFlies.children.forEach((f, i) => { const [ox, oy, oz] = f.userData.o; const k = clamp((t - t0 - i * 0.08) / 0.55); const y0 = h.y + oy;
  const fy = k < 1 ? y0 - (y0 - 0.02) * k * k : 0.02; f.position.set(h.x + ox + 0.05 * Math.sin(k * 3), fy, h.z + oz); f.rotation.set(k < 1 ? k * 6 : Math.PI, i, k * 3); }); }
// Brösel-Sonnenbrille
const catSG = sunglasses(); catSG.scale.setScalar(0.6); onHide.push(() => { catSG.visible = false; });
// Chip mit Zahnabdruck (zwischen den Zähnen) + Museumsglas
const chipM = M({ color: 0xe8a838, roughness: 0.6, side: THREE.DoubleSide });
const mkChip = (r = 0.012) => { const c = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 6, 0, Math.PI * 2, 0, 0.8), chipM); c.scale.set(1.2, 0.45, 0.9); c.castShadow = true; return c; };
const chipT = mkChip(0.02);
function jarTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fbf6e6'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#8a6a3a'; x.lineWidth = 6; x.strokeRect(6, 6, 244, 116); x.fillStyle = '#3a2a1a'; x.textAlign = 'center'; x.font = 'bold 34px Poppins'; x.fillText('FUNDSTÜCK', 128, 54); x.font = 'bold 26px Poppins'; x.fillText('Chip · Ostern 2026', 128, 96); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const jar = prop((() => { const g = new THREE.Group(); const gl = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false });
  g.add(cyl(0.045, 0.045, 0.11, gl, 0, 0, 0, 24)); g.add(cyl(0.048, 0.048, 0.022, M({ color: 0xd0a040, metalness: 0.6, roughness: 0.3 }), 0, 0.066, 0, 24)); g.add(cyl(0.044, 0.044, 0.006, M({ color: 0x3a2a4a, roughness: 0.6 }), 0, -0.052, 0, 24));
  const c = mkChip(0.03); c.position.set(0, -0.03, 0); c.rotation.set(0.3, 0.5, 0.2); g.add(c); const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.038), new THREE.MeshStandardMaterial({ map: jarTex(), roughness: 0.7 })); lab.position.set(0, 0.005, 0.0462); g.add(lab); return g; })());

// ---------- Zahnarztpraxis „Lächeln“ ----------
const P = buildZahnarzt(E); const PA = P.A;
const PRAXIS = { skyTop: 0x4f96ee, skyHor: 0xd2eaff, fog: 0xdcecff, fogD: 0.0025, key: [0xfff4e6, 1.5, [0.3, 0.75, 0.8]], hemi: [0xf0f6ff, 0x8a9898, 0.85], fill: 0.3, rim: [0xe0f0ff, 0.45], env: 0.55, clouds: true, stars: false, vig: 0.18, bloom: 0.07, exp: 0.84, sat: 1.12, con: 1.08 };
const UV = { ...PRAXIS, key: [0x8aa0ff, 0.9, [0.3, 0.75, 0.8]], hemi: [0x7a8cff, 0x30305a, 0.8], fill: 0.2, rim: [0x6a8aff, 0.9], env: 0.5, vig: 0.28, bloom: 0.45, exp: 1.05, sat: 1.2 };
const STREET = { ...L.STREET, exp: 0.86, bloom: 0.1 };
const doc = person({ ...NEBEN, hautfarbe: 0.6, frisur: 'buzz', oberteil: 'hemd', brille: 'keine', bauch: 0.15 }); labCoat(doc); addBun(doc, 0x1a1210);
{ const lip = doc.userData.lipU?.material; if (lip) lip.color.set(0xa84a5a); }
const mm = mouthMask(); doc.userData.head.add(mm); const gm = gasMask(); doc.userData.head.add(gm); const sg = sunglasses(); doc.userData.head.add(sg);
const fl = floss(), uv = uvLamp(); prop(fl); prop(uv); prop(chipT);
onHide.push(() => { mm.visible = gm.visible = sg.visible = false; P.uv(false); uv.userData.glow.emissiveIntensity = 0; PA.lampLight.emissiveIntensity = 1.6; if (CLOCK) CLOCK.rotation.z = 0; });
const CLOCK = P.root.children.find(o => o.geometry && o.geometry.type === 'CircleGeometry');
const camP = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => cam([ZX + p0[0], p0[1], p0[2]], [ZX + p1[0], p1[1], p1[2]], [ZX + t0[0], t0[1], t0[2]], [ZX + t1[0], t1[1], t1[2]], k, fov, shadow);
const DSEAT = [ZX + 0.02, 0, 0];
function chairPose(d, face, t, open = 0) { place(d, DSEAT, Math.PI / 2, { sit: true, seatH: 0.58, lean: -0.92 }, face, t); d.userData.head.rotation.x = -0.25; d.userData.arms.forEach((a, i) => { a.rotation.set(-0.2, 0, (i ? -1 : 1) * 0.35); d.userData.elbows[i].rotation.set(-0.9, 0, 0); }); if (open) d.userData.setMouthOpen(open); d.updateMatrixWorld(true); PA.spot.target.position.copy(head(d, 0.1)); return d; }
function docAt(p, ry, face, t, ps = { hold: true }) { return place(doc, [ZX + p[0], 0, p[2]], ry, ps, face, t); }
function reach(k = 1) { const a = doc.userData.arms[0]; a.rotation.set(-1.45 * k - 0.1, 0, 0.25); doc.userData.elbows[0].rotation.set(-0.35, 0, 0); doc.updateMatrixWorld(true); }
const docSide = [-0.48, 0, 0.62];

// ---------- Abstimmung 3: BRILLE vs MONOBRAUE ----------
const glassesP = new THREE.Group(); { const fm = M({ color: 0x1a1a1e, roughness: 0.3 }); for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 8, 24), fm); r.position.x = sx * 0.06; glassesP.add(r); } glassesP.add(box(0.03, 0.008, 0.008, fm, 0, 0.01, 0)); glassesP.position.set(0, -0.06, 0.06); }
const tweezer = new THREE.Group(); { const sm = M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.2 }); for (const s2 of [-1, 1]) { const b = box(0.008, 0.11, 0.003, sm, s2 * 0.006, 0, 0); b.rotation.z = s2 * 0.05; tweezer.add(b); } tweezer.position.set(0, -0.07, 0.05); }
const VS4 = K.voteSet(LENA_WEISS, glassesP, tweezer, ['#2f9ae0', '#8a4ad0']); addLena(VS4.L, { hood: false, chip: false, schuppen: false }); addLena(VS4.R, { hood: false, chip: false, schuppen: false }); [VS4.L, VS4.R].forEach(fixHair);
const VOPTS4 = [{ wort: 'BRILLE', zeile: 'Modell 2017. Gläser wie Flaschenböden.' }, { wort: 'MONOBRAUE', zeile: 'Eine Braue für zwei Augen.' }];

// ---------- Shots (34 Sätze) ----------
const SH = [];
// 0–2 Intro (vorher): Lächeln üben – Brösel flüchtet
SH[0] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(le5, ROOMSTAND, 0.0, {}, 'grin', t); smile(d, 0.45 + 0.3 * Math.sin(Math.min(1, k * 1.5) * Math.PI / 2)); const h = head(d); return { c: cam([h.x + 0.55, h.y - 0.2, h.z + 2.2], [h.x + 0.45, h.y - 0.15, h.z + 1.9], [h.x, h.y - 0.4, h.z], [h.x, h.y - 0.3, h.z], k, 48, 4), mode: DAY }; }];
SH[1] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(le5, ROOMSTAND, 0.0, {}, 'grin', t); smile(d, 0.3 + 0.5 * ease(clamp(k * 2))); const h = head(d); const m = mouthP(d);
  return { c: cam([h.x + 0.15, h.y - 0.05, h.z + 1.0], [h.x + 0.12, h.y - 0.06, h.z + 0.82], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 42, 2.5), mode: DAY,
    draw: x => HUD.arrowLabel(x, s, 'FÜR JONAS 💘', proj(m), [780, 1560], since(t, Wt('lächeln') - 0.1, 0.25)) }; }];
SH[2] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(le5, ROOMSTAND, 0.25, {}, 'grin', t); smile(d, 0.85); const run = clamp((k - 0.1) / 0.75); cat.visible = true; cat.scale.setScalar(1);
  const run2 = clamp((k - 0.1) / 0.75); cat.position.set(0.45 + 0.75 * run2, 0, 0.7 + 1.0 * run2); cat.rotation.set(0, Math.atan2(0.75, 1.0), 0); cat.userData.pose(run > 0 && run < 1 ? 'walk' : 'stand', t * 2.2); if (run >= 1) cat.visible = false;
  return { c: cam([-0.35, 1.05, 2.95], [-0.3, 1.03, 2.85], [0.65, 0.55, 1.0], [0.67, 0.55, 1.0], k, 70, 5), mode: DAY,
    draw: x => { if (run > 0.05 && run < 1) HUD.arrowLabel(x, s, 'FLUCHT 💨', proj(wpos(cat.userData.head)), [800, 470], 1); bubble(x, '😁', [330, 470], since(t, S(2), 0.2) * (k < 0.25 ? 1 : 0), 70); } }; }];
// 3–5 Rückblende + Problem
SH[3] = [(k, t) => { R(); const d = sitBed(t, 'smug'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 1.6, h.y + 0.08, h.z + 0.7], [h.x + 1.3, h.y + 0.05, h.z + 0.55], [h.x, h.y - 0.22, h.z], [h.x, h.y - 0.2, h.z], k, 46, 4), mode: NIGHT, draw: flashback4(t) }; },
  (k, t) => { R(); phoneOnBed(); const kk = clamp(k / 0.62); const p0 = V(-0.45, 0, -0.1), p1 = V(PH_BED.x + 0.02, PH_BED.y - 0.005, PH_BED.z + 0.02); cat.visible = true; cat.position.lerpVectors(p0, p1, ease(kk)); cat.position.y += Math.sin(kk * Math.PI) * 0.45; cat.rotation.set(0, -Math.PI / 2, 0); cat.userData.pose(kk < 1 ? 'walk' : 'stand', t);
    if (kk >= 1) { const sq = Math.max(0, 1 - (k - 0.62) / 0.15); cat.scale.set(1 + 0.1 * sq, 1 - 0.15 * sq, 1 + 0.1 * sq); } else cat.scale.setScalar(1);
    return { c: cam([-0.95, 0.95, 1.2], [-1.0, 0.92, 1.1], [-1.0, 0.55, -0.12], [-1.15, 0.6, -0.12], k, 54, 4), mode: NIGHT, draw: x => { flashback4(t)(x); if (k > 0.64) bigLabel(x, '*PLOPP* ✓ GESENDET', [540, 520], clamp((k - 0.64) / 0.12), '#ffd43b'); } }; },
  (k, t) => { R(); const d = sitBed(t, 'shock'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 0.8, h.y, h.z + 0.3], [h.x + 0.7, h.y, h.z + 0.26], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: NIGHT,
    draw: x => { dim(0.45)(x); phoneUI(x, 1, { msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊', k: clamp(k * 2.5) }], t }); flashback4(t)(x); } }; }];
SH[4] = [(k, t) => { R(); const d = lena(ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.7], [h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: flashback4(t) }; }];
SH[5] = [(k, t) => { R(); const d = lena(ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.02, h.z + 1.05], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.06, h.z], k, 42, 3), mode: NIGHT,
    draw: x => { HUD.arrowLabel(x, s, 'KAPUZE SEIT KLASSE 7', proj(wpos(d.userData.head, [0.13, 0.36, 0])), [700, 420], since(t, Wt('kapuze'), 0.25) * (t < Wt('ball') - 0.2 ? 1 : 0)); ballPanel(x, 10, clamp((t - Wt('ball') + 0.1) / 1.8), { y: 330 }); } }; }];
// 6–7 Und jetzt das, was knapp verloren hat: Zähne.
const KO5 = t => K.KOMM(t, S(6) + 0.2, 'mira.zzz', 'ZÄHNE!! die sind gelber als brösel 😭', '2.418', '· Folge 2');
const kommShot = (k, t) => { CLEANR(); pizzaG.visible = false; place(le5, ROOMSTAND, -0.15, {}, 'neutral', t); return { c: cam([0.05, 1.55, 3.2], [0.07, 1.55, 3.0], [0.12, 1.6, 0.3], [0.12, 1.6, 0.3], k, 48, 5), mode: DAY, draw: x => { KO5(t)(x); tag5(t, S(6))(x); } }; };
SH[6] = [kommShot];
SH[7] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(le5, ROOMSTAND, 0.0, {}, 'grin', t); smile(d, 0.8); return { c: mouthCam(d, k, 0.75, 0.6, 0.0, 0.02, 40), mode: DAY, draw: x => { tag5(t, S(6))(x); bigLabel(x, '🦷 ZÄHNE', [540, 430], since(t, S(7) - 0.05, 0.25), '#ffd43b'); } }; }];
// 8–10 gelb wie Paprika-Chips, Lücke, Gähnen
SH[8] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(le5, ROOMSTAND, 0.15, {}, 'grin', t); holdUp(d, bag1, [0, -0.14, 0.06], [0, Math.PI, Math.PI]); smile(d, 0.8); const m = mouthP(d); const bp = wpos(bag1); const mid = m.clone().lerp(bp, 0.5);
  return { c: cam([mid.x + 0.12, mid.y + 0.02, mid.z + 1.5], [mid.x + 0.1, mid.y + 0.02, mid.z + 1.32], [mid.x, mid.y, mid.z], [mid.x, mid.y, mid.z], k, 44, 3), mode: DAY,
    draw: x => { HUD.arrowLabel(x, s, 'ZÄHNE', proj(m), [190, 1060], since(t, Wt('gelb') - 0.1, 0.25)); HUD.arrowLabel(x, s, 'PAPRIKA', proj(bp), [790, 1560], since(t, Wt('paprika-chips') - 0.1, 0.25)); bigLabel(x, '= GLEICHE FARBE', [540, 300], since(t, Wt('paprika-chips') + 0.35, 0.25), '#ffd43b'); } }; }];
SH[9] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(le5, ROOMSTAND, 0.0, {}, 'grin', t); smile(d, 0.85); const gp = wpos(d.userData.mouthG, [0.012, 0.007, 0.024]);
  return { c: mouthCam(d, k, 0.78, 0.66, 0.0, 0.03, 40), mode: DAY, draw: x => HUD.arrowLabel(x, s, 'LÜCKE', proj(gp), [760, 470], since(t, Wt('lücke') - 0.1, 0.25)) }; }];
SH[10] = [(k, t) => { CLEANR(); pizzaG.visible = false; const t0 = Wt('gähnt') - 0.1; const yk = since(t, t0, 0.35); const d = place(le5, ROOMSTAND, 0.0, {}, yk > 0 ? 'shock' : 'neutral', t); d.userData.setMouthOpen(yk); d.userData.head.rotation.x = -0.2 * yk;
  const U = d.userData; if (yk > 0) { U.arms.forEach((a, i) => { a.rotation.set(-0.6 * yk, 0, (i ? -1 : 1) * (0.2 + 2.3 * yk)); U.elbows[i].rotation.set(-0.6 * yk, 0, 0); }); } d.updateMatrixWorld(true); fliesFall(d, t, Wt('fliegen') - 0.05); const h = head(d);
  return { c: cam([h.x + 0.35, h.y - 0.25, h.z + 1.75], [h.x + 0.3, h.y - 0.25, h.z + 1.6], [h.x, h.y - 0.55, h.z], [h.x, h.y - 0.6, h.z], k, 50, 4), mode: DAY,
    draw: x => { bubble(x, '*GÄÄÄHN*', [540, 1580], since(t, t0, 0.25), 60); HUD.arrowLabel(x, s, 'K.O. 💀', proj(V(h.x + 0.22, 0.03, h.z + 0.32)), [820, 1060], since(t, Wt('um') - 0.1, 0.25)); } }; }];
// 11–13 Verbesserung Nummer eins: Zahnarzt – Gasmaske
SH[11] = [(k, t) => { hideAll(); place(le5, [ZX + 2.6 + 1.5 * k, 0.12, 3.6 - 0.4 * k], Math.PI / 2 - 0.5 * k, { walk: t * 7, amp: 0.4 }, 'smug', t); return { c: camP([2.2, 1.5, 8.6], [2.6, 1.55, 8.2], [3.6, 2.5, 2.4], [4.0, 2.5, 2.4], k, 56, 7), mode: STREET }; }];
SH[12] = [(k, t) => { hideAll(); const d = chairPose(le5, 'angst', t); mm.visible = true; docAt(docSide, Math.PI, 'neutral', t); reach(0.6); return { c: camP([0.9, 1.8, 1.7], [0.8, 1.75, 1.55], [-0.45, 1.15, 0.3], [-0.45, 1.15, 0.3], k, 50, 4), mode: PRAXIS }; }];
SH[13] = [(k, t) => { hideAll(); const d = chairPose(le5, 'shock', t, 1); mm.visible = true; docAt(docSide, Math.PI, 'neutral', t); reach(0.75); return { c: mouthCam(d, k, 0.9, 0.75, 0.25, 0.12, 44), mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, 'EINMAL REINGESCHAUT', proj(mouthP(d)), [540, 470], since(t, Wt('rein') - 0.15, 0.25)) }; },
  (k, t) => { hideAll(); chairPose(le5, 'shock', t, 1); gm.visible = since(t, Wt('gasmaske') - 0.15, 0.1) > 0; mm.visible = !gm.visible; const b = docAt([-1.0, 0, 0.9], 0.6, 'shock', t); const h = head(b, 0.14);
    return { c: cam([h.x + 0.75, h.y + 0.0, h.z + 1.2], [h.x + 0.66, h.y + 0.0, h.z + 1.05], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 46, 3), mode: PRAXIS, draw: x => HUD.fixStamp(x, s, W, H, 'ZAHNARZT', clamp((t - Wt('gasmaske') - 0.35) / 1.0)) }; }];
// 14–18 Zahnseide, Chip von Ostern, Museum
SH[14] = [(k, t) => { hideAll(); chairPose(le5, 'angst', t, 0.8); gm.visible = true; onHead(fl, le5, [0, 0.09, 0.19]); docAt(docSide, Math.PI, 'neutral', t); reach(0.75); return { c: camP([1.9, 1.7, 2.05], [1.75, 1.65, 1.9], [-0.3, 0.95, 0.1], [-0.3, 0.95, 0.1], k, 54, 6), mode: PRAXIS }; }];
SH[15] = [(k, t) => { hideAll(); const d = chairPose(le5, 'shock', t, 1); gm.visible = true; onHead(fl, d, [0, 0.09 + 0.004 * Math.sin(t * 30), 0.19]); docAt(docSide, Math.PI, 'neutral', t); reach(0.75);
  return { c: mouthCam(d, k, 0.62, 0.5, 0.12, 0.04, 40), mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, 'ZAHNSEIDE', proj(wpos(fl, [0.12, 0, 0])), [760, 470], since(t, S(15), 0.25)) }; }];
SH[16] = [(k, t) => { hideAll(); const d = chairPose(le5, 'angst', t, 0.8); gm.visible = true; onHead(fl, d, [0, 0.09 + 0.004 * Math.sin(t * 30), 0.19]); docAt(docSide, Math.PI, 'neutral', t); reach(0.75); const sk = shake(t, S(16) + 0.1, 0.012); const c = mouthCam(d, k, 0.85, 0.7, -0.1, 0.1, 42); c.pos.add(sk); c.target = head(d, 0.14);
  return { c, mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, '1. MAL 😱', proj(head(d, 0.4)), [540, 470], since(t, Wt('allerersten'), 0.25)) }; }];
SH[17] = [(k, t) => { hideAll(); const d = chairPose(le5, 'shock', t, 1); gm.visible = true; const pull = ease(clamp(k * 1.6)); onHead(fl, d, [0, 0.09, 0.19 + 0.08 * pull]); onHead(chipT, d, [-0.025, 0.08, 0.2 + 0.08 * pull], [1.35, 0.3, 0.2 + Math.sin(t * 3) * 0.2]);
  docAt(docSide, Math.PI, 'neutral', t); reach(0.75); const fp = wpos(chipT);
  return { c: mouthCam(d, k, 0.8, 0.68, -0.06, 0.03, 40), mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, 'OSTERN 🐣', proj(fp), [300, 470], since(t, Wt('chip') - 0.1, 0.25)) }; }];
SH[18] = [(k, t) => { hideAll(); chairPose(le5, 'neutral', t); const b = docAt([-1.0, 0, 0.9], 0.6, 'grin', t); const fd = V(Math.sin(0.6), 0, Math.cos(0.6)); const h = head(b, 0.1);
  E.scene.add(jar); jar.scale.setScalar(1.8); b.userData.arms[0].rotation.set(-1.75, 0, 0.35); b.userData.elbows[0].rotation.set(-0.9, 0, 0); b.updateMatrixWorld(true); jar.position.copy(wpos(b.userData.hands[0])).add(V(0, 0.13, 0)); jar.rotation.set(0, 0.6 + 0.15 * Math.sin(t * 2), 0); jar.visible = true; const jp = wpos(jar); const mid = jp.clone().lerp(h, 0.5);
  return { c: { pos: mid.clone().addScaledVector(fd, 1.25 - 0.1 * ease(k)).add(V(0.12, 0.02, -0.08)), target: mid, fov: 46, shadow: 3 }, mode: PRAXIS,
    draw: x => { HUD.arrowLabel(x, s, 'FÜRS MUSEUM 🏛️', proj(jp), [760, 1560], since(t, Wt('museum') - 0.15, 0.25)); stamp(t, 'ZAHNSEIDE', Wt('museum') + 0.3)(x); } }; }];
// 19–24 Bleaching, blaue Lampe, Uhr, Sonnenbrille, Lücke
SH[19] = [(k, t) => { hideAll(); const d = chairPose(le5, 'angst', t); mm.visible = true; onHead(uv, d, [0, 0.09, 0.3], [0, Math.PI, Math.PI]); uv.scale.setScalar(0.75); docAt(docSide, Math.PI - 0.2, 'grin', t); reach(0.7); return { c: camP([0.9, 1.65, 1.95], [0.8, 1.6, 1.75], [-0.4, 1.05, 0.15], [-0.4, 1.05, 0.15], k, 50, 5), mode: PRAXIS }; }];
SH[20] = [(k, t) => { hideAll(); const d = chairPose(le5, 'grin', t, 0.9); mm.visible = true; onHead(uv, d, [0, 0.07, 0.3 - 0.05 * ease(k)], [0, Math.PI, Math.PI]); uv.scale.setScalar(0.75); docAt(docSide, Math.PI, 'neutral', t); reach(0.75); return { c: mouthCam(d, k, 0.85, 0.7, 0.3, 0.1, 42), mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, 'BLEACHING', proj(wpos(uv)), [760, 470], since(t, S(20) + 0.05, 0.25)) }; }];
SH[21] = [(k, t) => { hideAll(); const d = chairPose(le5, 'grin', t, 0.9); mm.visible = true; onHead(uv, d, [0, 0.07, 0.25], [0, Math.PI, Math.PI]); uv.scale.setScalar(0.75); docAt(docSide, Math.PI, 'neutral', t); reach(0.75); const on = since(t, Wt('an') - 0.1, 0.08) > 0; P.uv(on); uv.userData.glow.emissiveIntensity = on ? 3.5 : 0;
  return { c: mouthCam(d, k, 0.95, 0.8, 0.45, 0.15, 44), mode: on ? UV : PRAXIS }; }];
SH[22] = [(k, t) => { hideAll(); chairPose(le5, 'grin', t, 0.9); if (CLOCK) CLOCK.rotation.z = -k * 4; return { c: camP([-1.05, 1.95, 0.1], [-1.1, 2.0, -0.15], [-1.2, 2.2, -2.1], [-1.2, 2.25, -2.1], k, 40, 3), mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, '+10 MIN', proj(V(ZX - 1.2, 2.3, -2.0)), [540, 560], since(t, S(22), 0.25)) }; }];
SH[23] = [(k, t) => { hideAll(); const d = chairPose(leL, 'grin', t, 0.9); K.glitter(d, t, 0.06); return { c: mouthCam(d, k, 0.7, 0.55, 0.05, 0.03, 40), mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, 'WEISS ✨', proj(mouthP(d)), [300, 470], since(t, Wt('weiß') - 0.1, 0.25)) }; },
  (k, t) => { hideAll(); chairPose(leL, 'grin', t, 0.9); mm.visible = true; sg.visible = since(t, Wt('sonnenbrille') - 0.1, 0.1) > 0; const b = docAt([-1.0, 0, 0.9], 0.6, sg.visible ? 'smug' : 'shock', t, {}); const h = head(b, 0.17);
    return { c: cam([h.x + 0.7, h.y - 0.02, h.z + 1.15], [h.x + 0.62, h.y - 0.02, h.z + 1.0], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: PRAXIS }; }];
SH[24] = [(k, t) => { hideAll(); const fill = since(t, Wt('gefüllt') - 0.05, 0.1) > 0; const d = chairPose(fill ? leW : leL, 'grin', t, 0.95); const gp = wpos(d.userData.mouthG, [0.012, 0.007, 0.024]); if (fill) K.glitter(d, t, 0.06);
  return { c: mouthCam(d, k, 0.62, 0.5, 0.0, 0.03, 40), mode: PRAXIS, draw: x => { HUD.arrowLabel(x, s, fill ? 'LÜCKE ZU ✓' : 'LÜCKE', proj(gp), [760, 470], since(t, Wt('lücke', 1) - 0.1, 0.25)); stamp(t, 'BLEACHING', Wt('gefüllt') + 0.3)(x); } }; }];
// 25–27 Zu Hause: Lächeln, Brösel bleibt – mit Sonnenbrille
SH[25] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(leW, ROOMSTAND, 0.0, {}, 'grin', t); smile(d, 0.75); K.glitter(d, t, 0.06); const h = head(d); return { c: cam([h.x + 0.15, h.y - 0.05, h.z + 1.2], [h.x + 0.12, h.y - 0.06, h.z + 0.95], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: DAY,
  draw: x => HUD.arrowLabel(x, s, 'VERSUCH 2 😁', proj(mouthP(d)), [780, 1560], since(t, Wt('lächelt') - 0.1, 0.25)) }; }];
function catStay(t) { cat.visible = true; cat.scale.setScalar(1); cat.position.set(0.5, 0, 1.0); cat.rotation.set(0, -2.4, 0); cat.userData.pose('sit', t); cat.userData.head.rotation.z = 0.08 * Math.sin(t * 2); cat.updateMatrixWorld(true); }
SH[26] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(leW, ROOMSTAND, 0.5, {}, 'grin', t); smile(d, 0.7); catStay(t); const h = head(d); return { c: cam([-0.6, 1.25, 3.05], [-0.55, 1.22, 2.92], [0.45, 0.8, 0.7], [0.45, 0.82, 0.7], k, 56, 4), mode: DAY,
  draw: x => HUD.arrowLabel(x, s, 'BLEIBT ✓', proj(wpos(cat.userData.head)), [800, 1560], since(t, Wt('bleibt') - 0.1, 0.25)) }; }];
SH[27] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(leW, ROOMSTAND, 0.5, {}, 'grin', t); smile(d, 0.7); K.glitter(d, t, 0.06); catStay(t); const on = since(t, Wt('sonnenbrille', 1) - 0.15, 0.1) > 0; if (on) onHead(catSG, cat, [0, -0.1, 0.0]); const hp = wpos(cat.userData.head); const cf = V(Math.sin(-2.4), 0, Math.cos(-2.4)); const p0 = hp.clone().addScaledVector(cf, 0.75).add(V(0.12, 0.12, 0)), p1 = hp.clone().addScaledVector(cf, 0.6).add(V(0.1, 0.1, 0));
  return { c: { pos: p0.lerp(p1, ease(k)), target: hp.clone().add(V(0, 0.05, 0)), fov: 46, shadow: 3 }, mode: DAY,
    draw: x => { if (on) bubble(x, 'ZU HELL. 😎', [540, 430], since(t, Wt('sonnenbrille', 1) + 0.1, 0.25)); stamp(t, 'ZÄHNE', Wt('sonnenbrille', 1) + 0.6)(x); } }; }];
// 28 Vorher Käsezähne, nachher Zahnpasta-Werbung – Wisch + Regler 34 → 45
let vnA = null, vnB = null, VNC = null;
function vnShots() { if (vnA) return; CLEANR(); pizzaG.visible = false; const d0 = place(le5, ROOMSTAND, 0, {}, 'grin', 0); smile(d0, 0.8); const h = head(d0); VNC = { pos: V(h.x + 0.05, h.y - 0.08, h.z + 0.95), target: V(h.x, h.y - 0.12, h.z), fov: 40, shadow: 3 }; vnA = K.shot(VNC, DAY); hideAll();
  CLEANR(); pizzaG.visible = false; const d1 = place(leW, ROOMSTAND, 0, {}, 'grin', 0); smile(d1, 0.8); vnB = K.shot(VNC, DAY); hideAll(); }
SH[28] = [(k, t) => { vnShots(); CLEANR(); pizzaG.visible = false; const d = place(leW, ROOMSTAND, 0, {}, 'grin', t); smile(d, 0.8); const wk = clamp((t - Wt('nachher') + 0.15) / 0.35);
    return { c: VNC, mode: DAY, draw: x => { x.drawImage(vnA, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(vnB, 0, 0); x.restore(); x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } HUD.badge(x, s, wk < 0.5 ? 'VORHER' : 'NACHHER', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); } }; },
  (k, t) => { CLEANR(); pizzaG.visible = false; const d = place(leW, ROOMSTAND, -0.12, {}, 'grin', t); smile(d, 0.6); K.glitter(d, t, 0.1); return { c: cam([-0.05, 1.3, 3.3], [-0.05, 1.3, 3.1], [0.1, 1.3, 0.3], [0.1, 1.3, 0.3], k, 50, 5), mode: DAY, draw: x => HUD.chadMeter(x, s, 34, 45, clamp(k * 1.1), { y: 330, titel: 'STAND NACH TAG 5', links: 'HOODIE-GOBLIN', rechts: 'BALLKÖNIGIN', emos: ['🧌', '😬', '🙂', '👑'] }) }; }];
// 29 + 30 Monobraue / Brille von 2017
SH[29] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(leW, ROOMSTAND, 0.0, {}, 'grin', t); smile(d, 0.6); const h = head(d); return { c: cam([h.x, h.y + 0.02, h.z + 1.4], [h.x, h.y + 0.04, h.z + 1.1], [h.x, h.y - 0.02, h.z], [h.x, h.y, h.z], k, 40, 2), mode: DAY,
  draw: x => { HUD.arrowLabel(x, s, 'STRAHLT ✨', proj(mouthP(d)), [800, 1560], since(t, Wt('strahlenden') - 0.1, 0.25) * (t < Wt('monobraue') - 0.15 ? 1 : 0)); HUD.arrowLabel(x, s, 'MONOBRAUE', proj(wpos(d.userData.head, [0, 0.235, 0.15])), [760, 470], since(t, Wt('monobraue') - 0.1, 0.25)); } }; }];
SH[30] = [(k, t) => { CLEANR(); pizzaG.visible = false; const d = place(leW, ROOMSTAND, 0.25, {}, 'angst', t); const h = head(d); return { c: cam([h.x + 0.35, h.y + 0.02, h.z + 1.25], [h.x + 0.3, h.y + 0.02, h.z + 1.1], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 40, 2), mode: DAY,
  draw: x => { HUD.arrowLabel(x, s, 'MODELL 2017', proj(wpos(d.userData.head, [-0.06, 0.2, 0.17])), [280, 470], since(t, Wt('brille') - 0.1, 0.25)); HUD.arrowLabel(x, s, 'MONOBRAUE', proj(wpos(d.userData.head, [0, 0.235, 0.15])), [800, 1560], 1); } }; }];
// 31–33 Abstimmung BRILLE / MONOBRAUE mit Hervorhebung
const VSD = (side, a) => x => { if (a <= 0) return; x.save(); x.fillStyle = `rgba(12,12,18,${0.58 * a})`; x.fillRect(side ? W / 2 : 0, 0, W / 2, H); x.restore(); };
const voteF = (p0, p1, mode) => (k, t) => { hideAll(); [VS4.L, VS4.R].forEach((d, i) => d.userData.update(t + i)); const lift = (d, on) => { d.scale.setScalar(on ? 1.05 : 1); };
  const aL = mode === 0 ? since(t, S(31) - 0.04, 0.2) : 0, aR = mode === 1 ? since(t, S(32) - 0.04, 0.2) : 0; lift(VS4.L, mode === 0); lift(VS4.R, mode === 1); VS4.L.userData.setFace(mode === 0 ? 'grin' : 'angst'); VS4.R.userData.setFace(mode === 1 ? 'grin' : 'neutral');
  return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: L.STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS4, { t, unter: 'LENA MACHT, WAS IHR WÄHLT →' }); VSD(1, aL)(x); VSD(0, aR)(x); } }; };
SH[31] = [voteF([-300, 1.0, 8.4], [-300, 1.0, 8.0], 0)]; SH[32] = [voteF([-300, 1.0, 8.0], [-300, 1.0, 7.7], 1)]; SH[33] = [voteF([-300, 1.0, 7.7], [-300, 1.0, 7.4], 2)];

K.finish(SH, { KEY: { lena: 'pink', lächeln: 'gelb', jonas: 'blau', brösel: 'gelb', geflüchtet: 'rot', kater: 'gelb', versehen: 'rot', schwarm: 'pink', abiball: 'gelb', problem: 'rot', kapuze: 'rot', '10': 'gelb', knapp: 'gelb', verloren: 'rot', zähne: 'gelb', gelb: 'gelb', 'paprika-chips': 'rot', lücke: 'rot', gähnt: 'lila', fliegen: 'rot', verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', '3': 'gruen', zahnarzt: 'blau', gasmaske: 'gruen', zahnseide: 'blau', allerersten: 'rot', chip: 'gelb', ostern: 'gelb', museum: 'lila', bleaching: 'blau', blaue: 'blau', lampe: 'blau', minuten: 'gelb', weiß: 'gruen', sonnenbrille: 'lila', gefüllt: 'gruen', lächelt: 'gelb', bleibt: 'gruen', käsezähne: 'rot', 'zahnpasta-werbung': 'gruen', monobraue: 'lila', brille: 'gelb', '2017': 'rot', wort: 'gelb' },
  NUM: { vier: '4', zehn: '10', zweitausendsiebzehn: '2017' }, CAPY: { 3: 0.8, 31: 0.62, 32: 0.62, 33: 0.62 } });
