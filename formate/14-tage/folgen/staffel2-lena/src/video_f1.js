// Staffel 2 „Lena“ – Folge 1 (Vorstellung). Hook: Brösel schickt die Abiball-Einladung an Jonas ab. Timing f1/plan/timeline.json
import { initSerie, L } from './serie.js';
import { LENA_TAG1, addLena, makeCat, makePhone } from './lena.js';
import { panel, txt, rr, F } from './hud.js';
const K = await initSerie(1, { lena: true });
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

// ---------- Abstimmung ----------
const shampoo = new THREE.Group(); { const bm = M({ color: 0x5ac0e8, roughness: 0.25 }); shampoo.add(cyl(0.045, 0.05, 0.2, bm, 0, -0.02, 0, 16), cyl(0.02, 0.025, 0.04, M({ color: 0xffffff }), 0, 0.1, 0, 10)); shampoo.add(box(0.07, 0.08, 0.003, M({ color: 0xffffff }), 0, -0.02, 0.05)); shampoo.position.set(0, -0.06, 0.05); }
const sack = new THREE.Group(); { const bm = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.25, metalness: 0.1 }); const bb = sphere(0.17, bm, 0, -0.22, 0, 20); bb.scale.set(1, 1.25, 0.95); sack.add(bb, cyl(0.02, 0.05, 0.08, bm, 0, -0.02, 0, 10)); }
const VS = K.voteSet(LENA_TAG1, shampoo, sack, ['#3a8ae0', '#d0823a']); addLena(VS.L, { hood: false }); addLena(VS.R);
const voteCat = makeCat(); VS.g.add(voteCat); voteCat.position.set(0.95, 0, 0.45); voteCat.rotation.y = -0.5; voteCat.userData.pose('sit');
const VOPTS = [{ wort: 'HAARE', zeile: '11 Tage nicht gewaschen. Man kann damit frittieren.' }, { wort: 'ZIMMER', zeile: 'Pizza aus dem März. Sie ist flauschig.' }];

// ---------- Shots ----------
const SH = [];
const ROOMSTAND = [0.15, 0, 0.35];
// 0 Das ist Lena. – Bettkante, Handy-Licht im Gesicht
SH[0] = [(k, t) => { R(); const d = sitBed(t, 'neutral'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 1.75, h.y + 0.1, h.z + 0.75], [h.x + 1.45, h.y + 0.05, h.z + 0.6], [h.x, h.y - 0.25, h.z], [h.x, h.y - 0.22, h.z], k, 46, 4), mode: NIGHT, draw: uhr(t) }; }];
// 1 Und Lena hat gerade aus Versehen ihren Schwarm Jonas zum Abiball eingeladen.
const T1 = () => Wt('versehen') - 0.05, T2 = () => Wt('jonas'), T3 = () => Wt('eingeladen');
SH[1] = [(k, t) => { R(); const d = sitBed(t, 'smug'); phoneInHand(d); const h = head(d); const full = 'gehst du mit mir zum abiball? 👉👈'; const n = Math.floor(clamp((t - S(1)) / 1.1) * full.length);
    return { c: cam([h.x + 1.0, h.y + 0.02, h.z + 0.42], [h.x + 0.95, h.y + 0.0, h.z + 0.38], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.1, h.z], k, 46, 3), mode: NIGHT, draw: x => { dim(0.45)(x); phoneUI(x, since(t, S(1) - 0.05, 0.3), { draft: full.slice(0, n), caret: true, t }); } }; },
  (k, t) => { R(); phoneOnBed(); // Brösel springt aufs Handy (Lena ist kurz weg)
    const kk = clamp(k / 0.62); const p0 = V(-0.45, 0, -0.1), p1 = V(PH_BED.x + 0.02, PH_BED.y - 0.005, PH_BED.z + 0.02); cat.visible = true; cat.position.lerpVectors(p0, p1, ease(kk)); cat.position.y += Math.sin(kk * Math.PI) * 0.45 + (kk >= 1 ? 0 : 0) ; cat.rotation.set(0, -Math.PI / 2, 0);
    cat.userData.pose(kk < 1 ? 'walk' : 'stand', t); if (kk >= 1) { const sq = Math.max(0, 1 - (k - 0.62) / 0.15); cat.scale.set(1 + 0.1 * sq, 1 - 0.15 * sq, 1 + 0.1 * sq); } else cat.scale.setScalar(1);
    const sh = k > 0.62 ? shake(t, S(1) + 0.0 + (T2() - S(1)), 0.0) : V(0, 0, 0);
    return { c: cam([-0.95, 0.95, 1.2], [-1.0, 0.92, 1.1], [-1.0, 0.55, -0.12], [-1.15, 0.6, -0.12], k, 54, 4), mode: NIGHT, draw: x => { if (k > 0.64) bigLabel(x, '*PLOPP* ✓ GESENDET', [540, 520], clamp((k - 0.64) / 0.12), '#ffd43b'); } }; },
  (k, t) => { R(); const d = sitBed(t, 'shock'); phoneInHand(d); const h = head(d); const sh = shake(t, T3() - 0.1, 0.03);
    return { c: cam([h.x + 0.9 + sh.x, h.y + 0.0 + sh.y, h.z + 0.35], [h.x + 0.8, h.y, h.z + 0.3], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: NIGHT, draw: x => { dim(0.45)(x); phoneUI(x, 1, { msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓ gesendet', k: clamp(k * 3) }], t }); bigLabel(x, 'ABSENDER: BRÖSEL 🐾', [540, 190], since(t, S(1) + (Wt('eingeladen') - S(1)) * 0.6, 0.25), '#ffd43b'); } }; }];
// 2 Und er hat Ja gesagt.
SH[2] = [(k, t) => { R(); const d = sitBed(t, k < 0.55 ? 'angst' : 'shock'); phoneInHand(d); const h = head(d); const tR = Wt('ja') - 0.15;
  return { c: cam([h.x + 0.8, h.y, h.z + 0.3], [h.x + 0.7, h.y, h.z + 0.26], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: NIGHT, draw: x => { dim(0.45)(x); phoneUI(x, 1, { msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊', k: since(t, tR, 0.35) }], typing: t < tR, t }); } }; }];
// 3 Der Ball ist in vierzehn Tagen.
SH[3] = [(k, t) => { R(); const d = lena(ROOMSTAND, -0.25, { armsUp: false }, 'angst', t); return { c: cam([0.0, 1.45, 3.5], [0.02, 1.45, 3.15], [0.12, 1.55, 0.3], [0.12, 1.55, 0.3], k, 50, 5), mode: NIGHT, draw: x => ballPanel(x, 14, clamp((t - S(3) + 0.05) / 1.7), { y: 300 }) }; }];
// 4 Und Jonas hat Lena noch nie ohne Kapuze gesehen. – Push-in aufs Kapuzengesicht
SH[4] = [(k, t) => { R(); const d = lena(ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.9], [h.x, h.y - 0.03, h.z + 1.05], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.06, h.z], k, 42, 3), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'KAPUZE SEIT KLASSE 7', proj(wpos(d.userData.head, [0.13, 0.36, 0])), [700, 420], since(t, Wt('kapuze'), 0.25)) }; }];
// 5 Schuld ist Brösel. – Kater sitzt auf dem Bett
SH[5] = [(k, t) => { R(); phoneOnBed(); cat.visible = true; cat.scale.setScalar(1); cat.position.set(-1.45, 0.62, -0.32); cat.rotation.set(0, 1.1, 0); cat.userData.pose('sit', t); const hp = wpos(cat.userData.head);
  return { c: cam([hp.x + 0.75, hp.y + 0.12, hp.z + 0.45], [hp.x + 0.62, hp.y + 0.1, hp.z + 0.36], [hp.x, hp.y - 0.08, hp.z], [hp.x, hp.y - 0.06, hp.z], k, 40, 2), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'TÄTER', proj(hp.clone().add(V(0, 0.12, 0))), [760, 520], since(t, Wt('brösel'), 0.25)) }; }];
// 6 Er wollte nur auf das warme Handy. – Kater liegt auf dem Handy
SH[6] = [(k, t) => { R(); phoneOnBed(); cat.visible = true; cat.scale.setScalar(1); cat.position.set(PH_BED.x, 0.64, PH_BED.z); cat.rotation.set(0, 0.9, 0); cat.userData.pose('lie', t); cat.userData.head.rotation.x = 0.25 + Math.sin(t * 2) * 0.03; const hp = wpos(cat.userData.head);
  return { c: cam([hp.x + 0.55, hp.y + 0.3, hp.z + 0.55], [hp.x + 0.5, hp.y + 0.26, hp.z + 0.48], [hp.x - 0.05, hp.y - 0.1, hp.z - 0.05], [hp.x - 0.05, hp.y - 0.1, hp.z - 0.05], k, 42, 2), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, '38 °C 😌', proj(V(PH_BED.x, PH_BED.y + 0.02, PH_BED.z)), [300, 560], since(t, Wt('warme'), 0.25)) }; }];
// 7 Lena ist achtzehn und hat gerade ihr Abi bestanden. – mit Zeugnis
SH[7] = [(k, t) => { R(); const d = lena(ROOMSTAND, -0.2, { hold: true }, 'grin', t); const U = d.userData; U.arms[0].rotation.set(-2.3, 0, 0.55); U.elbows[0].rotation.set(-1.1, 0, 0); d.updateMatrixWorld(true);
  U.hands[0].add(paper); paper.position.set(0.0, -0.1, 0.05); paper.rotation.set(0.9, 0.3, 0.0); const h = head(d);
  return { c: cam([h.x + 0.05, h.y - 0.1, h.z + 1.8], [h.x + 0.07, h.y - 0.1, h.z + 1.55], [h.x + 0.16, h.y - 0.1, h.z], [h.x + 0.16, h.y - 0.08, h.z], k, 46, 4), mode: NIGHT, draw: x => { HUD.badge(x, s, '18 JAHRE', since(t, Wt('achtzehn'), 0.2), HUD.COL.gelb); HUD.arrowLabel(x, s, 'ABI ✓', proj(wpos(paper, [0, 0.12, 0])), [780, 560], since(t, Wt('bestanden'), 0.25)); } }; }];
// 8 Seitdem verlässt sie ihr Zimmer nur noch für Chips. – kommt mit Chips zur Tür rein
SH[8] = [(k, t) => { R(); const d = lena([1.62 - k * 0.35, 0, 1.0], -Math.PI / 2 - 0.25, { walk: t * 7, amp: 0.35 }, 'smug', t); const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-1.0, 0, (i ? -1 : 1) * 0.15); U.elbows[i].rotation.set(-1.3, 0, (i ? 1 : -1) * 0.5); }); d.updateMatrixWorld(true);
  const c = wpos(U.torso, [0, 0.32, 0.26]); [bag1, bag2, bag3].forEach((b, i) => { E.scene.add(b); b.position.copy(c).add(V(0.02, (i - 1) * 0.12 + 0.05, (i - 1) * 0.05)); b.rotation.set(0.2, -Math.PI / 2 + (i - 1) * 0.3, (i - 1) * 0.25); });
  return { c: cam([-0.7, 1.45, -0.6], [-0.55, 1.42, -0.5], [1.4, 1.05, 1.0], [1.25, 1.05, 0.95], k, 50, 5), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'AUSFLUG NR. 4 HEUTE', proj(c.clone().add(V(0, 0.25, 0))), [420, 520], since(t, Wt('chips'), 0.25)) }; }];
// 9 Ihre Haare hat sie seit elf Tagen nicht gewaschen. – Kapuze runter, Haare nah
SH[9] = [(k, t) => { R(); const d = lena(ROOMSTAND, 0.55, {}, 'neutral', t, false); const h = head(d, 0.22); const fly = d.userData.fx.userData.flies[1];
  return { c: cam([h.x + 0.5, h.y + 0.15, h.z + 1.05], [h.x + 0.42, h.y + 0.12, h.z + 0.9], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: x => { HUD.arrowLabel(x, s, '11 TAGE', proj(h.clone().add(V(-0.08, 0.1, 0.02))), [300, 470], since(t, Wt('elf'), 0.25)); HUD.arrowLabel(x, s, 'UNTERMIETER', proj(wpos(fly)), [780, 620], since(t, Wt('gewaschen') - 0.1, 0.25)); } }; }];
// 10 Den Hoodie trägt sie seit Ostern. – Hoodie mit Flecken
SH[10] = [(k, t) => { R(); const d = lena(ROOMSTAND, -0.1, {}, 'smug', t); const tp = wpos(d.userData.torso, [0, 0.25, 0.2]);
  return { c: cam([tp.x - 0.2, tp.y + 0.3, tp.z + 1.9], [tp.x - 0.15, tp.y + 0.28, tp.z + 1.65], [tp.x, tp.y + 0.12, tp.z], [tp.x, tp.y + 0.12, tp.z], k, 46, 4), mode: NIGHT,
    draw: x => { HUD.arrowLabel(x, s, 'SEIT OSTERN 🐣', proj(wpos(d.userData.torso, [-0.14, 0.42, 0.18])), [300, 480], since(t, Wt('ostern') - 0.1, 0.25)); HUD.arrowLabel(x, s, 'KETCHUP (MAI)', proj(wpos(d.userData.torso, [0.06, 0.15, 0.2])), [780, 640], since(t, Wt('ostern') + 0.35, 0.25)); } }; }];
// 11 Unter ihrem Bett liegt eine Pizza aus dem März. – tiefe Kamera
SH[11] = [(k, t) => { R(); return { c: cam([-0.05, 0.75, -0.05], [-0.2, 0.62, -0.2], [PIZ.x - 0.1, 0.12, PIZ.z - 0.1], [PIZ.x - 0.1, 0.1, PIZ.z - 0.1], k, 48, 3), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'MÄRZ', proj(PIZ.clone().add(V(0, 0.2, -0.15))), [760, 470], since(t, Wt('märz') - 0.1, 0.25)) }; }];
// 12 Sie ist inzwischen flauschig. – Schimmel ganz nah
SH[12] = [(k, t) => { R(); return { c: cam([PIZ.x + 0.42, 0.42, PIZ.z + 0.38], [PIZ.x + 0.33, 0.34, PIZ.z + 0.3], [PIZ.x, 0.05, PIZ.z], [PIZ.x, 0.05, PIZ.z], k, 40, 1.5), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'HAUSTIER NR. 2', proj(PIZ.clone().add(V(0, 0.05, 0))), [540, 470], since(t, Wt('flauschig') - 0.05, 0.25)) }; }];
// 13 Dann schreibt Jonas: – Handy vibriert
SH[13] = [(k, t) => { R(); const d = sitBed(t, 'angst'); phoneInHand(d); const h = head(d); const sh = shake(t, S(13) + 0.1, 0.02);
  return { c: cam([h.x + 1.0 + sh.x, h.y + 0.02 + sh.y, h.z + 0.4], [h.x + 0.9, h.y, h.z + 0.36], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.1, h.z], k, 46, 3), mode: NIGHT, draw: x => { dim(0.4)(x); phoneUI(x, since(t, S(13), 0.3), { uhr: '14:07', msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈' }, { text: 'klar 😊' }], typing: true, t }); } }; }];
// 14 + 15 Nachricht von Jonas
const MJ = (t) => [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈' }, { text: 'klar 😊' }, { text: 'welche farbe hat dein kleid?', k: since(t, S(14) - 0.05, 0.35) }, { text: 'dann pass ich meine krawatte an 😊', k: since(t, S(15) - 0.05, 0.35) }];
SH[14] = [(k, t) => { R(); const d = sitBed(t, 'shock'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 0.9, h.y, h.z + 0.36], [h.x + 0.85, h.y, h.z + 0.33], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.1, h.z], k, 46, 3), mode: NIGHT, draw: x => { dim(0.45)(x); phoneUI(x, 1, { uhr: '14:07', msgs: MJ(t), t }); } }; }];
SH[15] = [(k, t) => { R(); const d = sitBed(t, 'angst'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 0.85, h.y, h.z + 0.33], [h.x + 0.8, h.y, h.z + 0.3], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.1, h.z], k, 46, 3), mode: NIGHT, draw: x => { dim(0.45)(x); phoneUI(x, 1, { uhr: '14:07', msgs: MJ(t), t }); } }; }];
// 16 Lena hat kein Kleid. – vor dem offenen Schrank
SH[16] = [(k, t) => { R(); const d = lena([-1.15, 0, 0.45], 1.0, {}, 'angst', t); const h = head(d);
  return { c: cam([h.x + 1.5, h.y + 0.05, h.z + 0.9], [h.x + 1.3, h.y + 0.03, h.z + 0.78], [h.x - 0.05, h.y - 0.2, h.z + 0.1], [h.x - 0.05, h.y - 0.2, h.z + 0.1], k, 48, 4), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'KLEIDER: 0', proj(V(-1.85, 1.95, 1.25)), [300, 470], since(t, Wt('kleid', 1) - 0.1, 0.25)) }; }];
// 17 Lena hat sieben Hoodies. – Schrank innen
SH[17] = [(k, t) => { R(); return { c: cam([0.75, 1.3, 1.3], [0.55, 1.28, 1.28], [WDP.x, 1.3, WDP.z], [WDP.x, 1.3, WDP.z], k, 52, 4), mode: NIGHT, draw: x => bigLabel(x, '7 × HOODIE', [540, 470], since(t, Wt('sieben'), 0.25), '#ffd43b') }; }];
// 18 + 19 Stand heute: komplett ballunfähig. – Regler
const MET = { titel: 'STAND HEUTE', links: 'HOODIE-GOBLIN', rechts: 'BALLKÖNIGIN', emos: ['🧌', '😬', '🙂', '👑'] };
const standFront = (k, t, a, b) => { R(); lena(ROOMSTAND, -0.12, {}, 'neutral', t); return { c: cam(a[0], b[0], a[1], b[1], k, 50, 5), mode: NIGHT, draw: x => HUD.chadMeter(x, s, 0, 0, clamp((t - S(18)) / 1.6), { y: 330, ...MET }) }; };
SH[18] = [(k, t) => standFront(k, t, [[-0.05, 1.25, 3.4], [0.1, 1.25, 0.3]], [[-0.05, 1.25, 3.2], [0.1, 1.25, 0.3]])];
SH[19] = [(k, t) => standFront(k, t, [[0.25, 1.4, 2.7], [0.12, 1.3, 0.3]], [[0.25, 1.4, 2.5], [0.12, 1.3, 0.3]])];
// 20 Lena hat vierzehn Tage.
SH[20] = [(k, t) => { R(); lena(ROOMSTAND, -0.12, {}, 'angst', t); return { c: cam([0.4, 1.6, 2.8], [0.35, 1.6, 2.6], [0.12, 1.62, 0.3], [0.12, 1.62, 0.3], k, 46, 4), mode: NIGHT, draw: x => ballPanel(x, 14, clamp((t - S(20) + 0.05) / 1.5), { y: 330 }) }; }];
// 21 Und ihr entscheidet, was sie verbessert. – Blick in die Kamera
SH[21] = [(k, t) => { R(); const d = lena(ROOMSTAND, 0.0, {}, 'grin', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.9], [h.x, h.y - 0.02, h.z + 1.15], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: NIGHT }; }];
// 22 + 23 Abstimmung
Object.assign(SH, K.voteShots(VS, VOPTS, 22, 23, { unter: 'LENA MACHT, WAS IHR WÄHLT →' }));
{ const v22 = SH[22][0], v23 = SH[23][0]; const wrapV = f => (k, t) => { const r = f(k, t); voteCat.userData.pose('sit', t); [VS.L, VS.R].forEach(d => d.userData.setHood && 0); VS.L.userData.setHood(false); VS.R.userData.setHood(true); return r; }; SH[22] = [wrapV(v22)]; SH[23] = [wrapV(v23)]; }

K.finish(SH, { KEY: { lena: 'pink', versehen: 'rot', schwarm: 'pink', jonas: 'blau', abiball: 'gelb', ja: 'gruen', '14': 'gelb', kapuze: 'rot', brösel: 'gelb', handy: 'gelb', '18': 'gelb', abi: 'gruen', chips: 'gelb', haare: 'rot', '11': 'rot', hoodie: 'lila', ostern: 'rot', pizza: 'gelb', märz: 'rot', flauschig: 'gruen', kleid: 'pink', krawatte: 'blau', kein: 'rot', '7': 'lila', hoodies: 'lila', komplett: 'rot', ballunfähig: 'rot', ihr: 'gruen', verbessert: 'gruen', zimmer: 'gelb', wort: 'gelb' },
  NUM: { achtzehn: '18', elf: '11', sieben: '7' }, CAPY: { 1: 0.8, 2: 0.8, 13: 0.8, 14: 0.8, 15: 0.8, 22: 0.62, 23: 0.62 } });
