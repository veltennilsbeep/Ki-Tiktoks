// Staffel 2 „Lena“ – Folge 6: BRILLE (Gewinner Abstimmung 3, Vorlauf → Option A). Intro (vorher): sagt dem Kissen gute Nacht statt Brösel. Timing f6/plan/timeline.json
import { initSerie, L, NEBEN, addBun } from './serie.js';
import { buildOptiker, OX, glasses, lensDisc, tapeOnArm } from './optiker.js';
import { LENA_TAG1, addLena, makeCat, makePhone } from './lena.js';
import { panel, txt, rr, F } from './hud.js';
const K = await initSerie(6, { lena: true });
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
const LENA_GLATT = { ...LENA_NEU, pickel: 0, fettHaut: 0.15, blass: 0.35, augenringe: 0.75 };   // nach Folge 4
const LENA_WEISS = { ...LENA_GLATT, zaehne: 0, fliegen: 0, stink: 0.15 };                       // nach Folge 5 (alte Brille 'alt')
const LENA_OHNE = { ...LENA_WEISS, brille: 'keine' };                                            // Brille ab (Bett, Kontaktlinsen, Anprobe)
// Stand nach Folge 6 = LENA_OHNE + goldene, dünne, runde Brille (goldGlasses() am Kopf, siehe unten)
const fixHair = d => { d.userData.hairBack.scale.set(1.05, 0.78, 1.05); d.userData.hairBack.position.y = 0.04; return d; };
const lenaP = st => fixHair(addLena(person(st), { hood: false, chip: false, schuppen: false }));
const leO = lenaP(LENA_WEISS), leK = lenaP(LENA_OHNE), leN = lenaP(LENA_OHNE);
// alte Brille: Flaschenboden-Gläser + Klebeband am Bügel
const TAPE = [0.122, 0.19, 0.15];
function thickLenses(d) { const lm = new THREE.MeshPhysicalMaterial({ color: 0xe4eed4, roughness: 0.04, transparent: true, opacity: 0.32, clearcoat: 1, depthWrite: false });
  for (const sx of [-1, 1]) { const l = cyl(0.047, 0.047, 0.03, lm, sx * 0.06, 0.185, 0.178, 32); l.rotation.x = Math.PI / 2; d.userData.head.add(l); const ed = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.004, 6, 32), new THREE.MeshStandardMaterial({ color: 0xc8d8b0, transparent: true, opacity: 0.6, roughness: 0.1 })); ed.position.set(sx * 0.06, 0.185, 0.194); d.userData.head.add(ed); }
  const tp = tapeOnArm(1); tp.position.set(...TAPE); tp.scale.setScalar(1.2); d.userData.head.add(tp); }
thickLenses(leO);
const bigEyes = (d, g) => d.userData.eyes.forEach(e => e.scale.setScalar(g));
// neue Brille: dünn, rund, gold (Kopf-Koordinaten wie daniel.js: Augen bei ±0,06 / 0,185 / 0,178)
function goldGlasses() { const g = glasses('rund', 0xd4a84a); g.traverse(o => { if (o.isMesh && o.material && !o.material.transparent) { o.material = o.material.clone(); o.material.metalness = 0.9; o.material.roughness = 0.22; o.material.color.set(0xd8ac50); } }); return g; }
const gNeu = goldGlasses(); leN.userData.head.add(gNeu);
// Optikerin: Kittel, blonder Dutt + Zopf, Ohrringe; Augenklappe (nach dem Linsen-Treffer)
const opt = person({ ...NEBEN, hautfarbe: 0.35, oberteil: 'tshirt', shirtFarbe: '#1f8a82', haarFarbe: 0xd8b060, haarFarbeFett: 0xd8b060, brille: 'keine', bauch: 0.12 }); addBun(opt, 0xd8b060);
{ const hm = M({ color: 0xd8b060, roughness: 0.7 }); const tail = cyl(0.035, 0.02, 0.22, hm, 0, 0.18, -0.2, 12); tail.rotation.x = 0.35; opt.userData.head.add(tail); const lip = opt.userData.lipU?.material; if (lip) lip.color.set(0xb85a6a); }
const patch = new THREE.Group(); { const pm = M({ color: 0x111114, roughness: 0.5 }); const pd = new THREE.Mesh(new THREE.CircleGeometry(0.042, 24), pm); pd.position.set(-0.06, 0.185, 0.186); pd.scale.y = 0.85; patch.add(pd);
  const st = new THREE.Mesh(new THREE.TorusGeometry(0.163, 0.0045, 6, 48), pm); st.position.set(0, 0.2, -0.005); st.rotation.set(Math.PI / 2 - 0.05, 0.0, -0.32); st.scale.set(1, 1.02, 1); patch.add(st); }
opt.userData.head.add(patch); onHide.push(() => { patch.visible = false; });
// Kontaktlinse (leicht blau, damit man sie sieht)
const lens = prop((() => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.SphereGeometry(0.03, 24, 10, 0, Math.PI * 2, 0, 0.75), new THREE.MeshPhysicalMaterial({ color: 0x8ad0ff, transparent: true, opacity: 0.7, roughness: 0.05, clearcoat: 1, emissive: 0x2a6a9a, emissiveIntensity: 0.35, side: THREE.DoubleSide })); c.rotation.x = Math.PI / 2; c.scale.set(1, 0.35, 1); g.add(c); return g; })());
// Probe-Gestelle (wie Staffel 1 F7)
const gStern = prop(glasses('stern')), gSki = prop(glasses('ski')), gMono = prop(glasses('monokel'));
// Kissen, das wie Brösel aussieht (orange, getigert, zwei Zipfel)
function cushTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#e8963a'; x.fillRect(0, 0, 256, 128); for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(170,80,20,0.55)'; x.fillRect(i * 32 + 8, 0, 12, 128); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const cush = new THREE.Group(); E.scene.add(cush); { const cm = M({ map: cushTex(), roughness: 0.95 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 28, 16), cm); b.scale.set(1.25, 0.55, 1.0); b.castShadow = true; b.receiveShadow = true; cush.add(b);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const z = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.07, 8), cm); z.position.set(sx * 0.19, 0, sz * 0.13); z.rotation.set(sz * 1.3, 0, -sx * 1.3); cush.add(z); } }
const CUSH = V(-1.42, 0.69, -1.0); cush.position.copy(CUSH); cush.rotation.y = 0.3;
// Bett-Pose: Lena sitzt an der Bettkante (Blick +x), dreht sich zum Kissen und streichelt es
const SEATB = [-1.3, 0, -0.45];
const PETARM = +(new URLSearchParams(location.search).get('arm') ?? 0);
function bedPet(d, t, face, pet = 1) { place(d, SEATB, Math.PI - 0.25, { sit: true, seatH: 0.62 }, face, t); const U = d.userData; U.head.rotation.set(0.35, 0.1, 0); const i = PETARM, sg = i ? -1 : 1;
  U.arms[i].rotation.set(-0.95 - 0.12 * Math.sin(t * 7) * pet, 0, sg * 0.12); U.elbows[i].rotation.set(-0.25, 0, 0); d.updateMatrixWorld(true); return d; }
const blurFx = (x, px) => { if (px <= 0.3) return; const c = blurFx.c || (blurFx.c = document.createElement('canvas')); c.width = W; c.height = H; const y = c.getContext('2d'); y.filter = `blur(${px * s}px)`; y.drawImage(x.canvas, 0, 0); x.drawImage(c, 0, 0); };
function faceCam(d, k, dist0, dist1, side = 0.0, up = 0.0, fov = 40, y = 0.15) { const m = wpos(d.userData.head, [0, y, 0.14]); const n = wpos(d.userData.head, [0, y, 1]).sub(wpos(d.userData.head, [0, y, 0])).normalize(); const sideV = V(n.z, 0, -n.x);
  const p0 = m.clone().addScaledVector(n, dist0).addScaledVector(sideV, side).add(V(0, up, 0)), p1 = m.clone().addScaledVector(n, dist1).addScaledVector(sideV, side * 0.9).add(V(0, up, 0)); return { pos: p0.lerp(p1, ease(k)), target: m.clone(), fov, shadow: 2 }; }
function wave(d, t, i = 1) { const a = d.userData.arms[i]; a.rotation.set(-0.3, 0, (i ? -1 : 1) * 2.5); d.userData.elbows[i].rotation.set(-0.3 - 0.5 * (0.5 + 0.5 * Math.sin(t * 16)), 0, 0); d.updateMatrixWorld(true); }
function onHead(o, d, p, r = [0, 0, 0]) { d.userData.head.add(o); o.position.set(...p); o.rotation.set(...r); o.visible = true; d.updateMatrixWorld(true); return o; }
const stamp = (t, word, t0) => x => HUD.fixStamp(x, s, W, H, word, clamp((t - t0) / 1.0));
const tag6 = (t, t0 = 0) => x => HUD.badge(x, s, 'TAG 6', since(t, t0, 0.2), HUD.COL.gruen);
function flashback5(t) { return x => { HUD.badge(x, s, '⏪ VOR 5 TAGEN · 03:12', 1, HUD.COL.lila); x.fillStyle = 'rgba(60,40,90,0.12)'; x.fillRect(0, 0, W, H); }; }
function bubble(x, text, at, k, px = 64) { if (k <= 0) return; const e = Math.min(1, k / 0.2); x.save(); x.scale(s, s); x.translate(at[0], at[1]); x.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e); x.globalAlpha = e; x.font = F('bold', px); const w = x.measureText(text).width + 70; x.fillStyle = '#fff'; x.strokeStyle = '#1a1a24'; x.lineWidth = 6; x.beginPath(); x.roundRect(-w / 2, -60, w, 110, 40); x.fill(); x.stroke(); txt(x, text, 0, 18, { px, align: 'center', col: '#1a1a24' }); x.restore(); }
const CLEANR = (licht = 'tag') => R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht });
const NIGHTR = () => R({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 0, licht: 'lampe' });
const DAY = { ...L.DAYROOM, exp: 1.04 };
const EVE = { ...L.EVENING, exp: 1.2 };
const ROOMSTAND = [0.15, 0, 0.35];

// ---------- Optiker „Optik Scharfblick“ (x = 450) ----------
const P = buildOptiker(E); const PA = P.A; const ZX = OX;
const SHOP = { ...L.SHOP }; const STREET = { ...L.STREET, exp: 0.9 };
const camP = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => cam([ZX + p0[0], p0[1], p0[2]], [ZX + p1[0], p1[1], p1[2]], [ZX + t0[0], t0[1], t0[2]], [ZX + t1[0], t1[1], t1[2]], k, fov, shadow);
onHide.push(() => { PA.phoropter && (PA.phoropter.visible = true); });
const TRY = [ZX + 0.75, 0, -0.65];      // vor dem Spiegel/Theke (Anprobe, Linsen)
const OPTN = [ZX + 1.55, 0, -0.95];     // Optikerin daneben

// ---------- Abstimmung 4: KLEID vs HEELS ----------
const dressP = new THREE.Group(); { const dm = M({ color: 0xe0407a, roughness: 0.5, metalness: 0.1 }); const pts = []; for (let i = 0; i <= 10; i++) { const k = i / 10; pts.push(new THREE.Vector2(0.03 + 0.05 * Math.pow(k, 1.6) + (k < 0.25 ? 0.012 * Math.sin(k * 12) : 0), -k * 0.26)); }
  const skirt = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), dm); skirt.material.side = THREE.DoubleSide; dressP.add(skirt); dressP.add(box(0.004, 0.06, 0.004, M({ color: 0xc8ccd2, metalness: 0.8 }), 0, 0.03, 0)); const hk = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0025, 6, 16, Math.PI), M({ color: 0xc8ccd2, metalness: 0.8 })); hk.position.y = 0.065; dressP.add(hk);
  for (const sx of [-1, 1]) { const st = box(0.008, 0.03, 0.004, dm, sx * 0.02, 0.01, 0); dressP.add(st); } dressP.position.set(0, -0.02, 0.07); }
const heelP = new THREE.Group(); { const hm = M({ color: 0xc81e2a, roughness: 0.3, metalness: 0.15 }); const sole = box(0.05, 0.01, 0.16, hm, 0, 0.0, 0); sole.rotation.x = -0.55; heelP.add(sole); heelP.add(box(0.012, 0.09, 0.012, hm, 0, -0.04, -0.07)); heelP.add(box(0.052, 0.035, 0.05, hm, 0, 0.04, 0.05, 0.012)); heelP.position.set(0, -0.07, 0.06); heelP.rotation.y = 0.6; }
const VS5 = K.voteSet(LENA_OHNE, dressP, heelP, ['#e0407a', '#c81e2a']); addLena(VS5.L, { hood: false, chip: false, schuppen: false }); addLena(VS5.R, { hood: false, chip: false, schuppen: false }); [VS5.L, VS5.R].forEach(d => { fixHair(d); d.userData.head.add(goldGlasses()); });
const VOPTS5 = [{ wort: 'KLEID', zeile: 'Shoppen gehen – mit Brösel im Nacken.' }, { wort: 'HEELS', zeile: 'Laufen lernen auf zehn Zentimetern.' }];

// ---------- Shots (34 Sätze) ----------
const SH = [];
const catAt = (p, ry, pose = 'sit', t = 0, grumpy = false) => { cat.visible = true; cat.scale.setScalar(1); cat.position.set(...p); cat.rotation.set(0, ry, 0); cat.userData.pose(pose, t); for (const k of ['eye1', 'eye-1']) cat.userData[k].scale.set(1, grumpy ? 0.45 : 1, 1); cat.updateMatrixWorld(true); return cat; };
const CATFLOOR = [-0.72, 0, -1.3], CATRY = -0.6;
function intro(t, face = 'grin', pet = 1) { NIGHTR(); cush.visible = true; cush.position.copy(CUSH); const d = bedPet(leK, t, face, pet); catAt(CATFLOOR, CATRY, 'sit', t, true); return d; }
// 0–3 Intro (vorher): gute Nacht zum Kissen
const WIDEB = k => cam([1.0, 1.62, -1.82], [0.85, 1.58, -1.78], [-1.3, 0.78, -0.75], [-1.32, 0.78, -0.75], k, 56, 5);
SH[0] = [(k, t) => { intro(t); return { c: WIDEB(k), mode: EVE }; }];
SH[1] = [(k, t) => { const d = intro(t); const h = head(d); const cp = cush.position.clone(); const mid = h.clone().lerp(cp, 0.5);
  return { c: cam([mid.x + 1.55, mid.y + 0.4, mid.z - 0.35], [mid.x + 1.4, mid.y + 0.37, mid.z - 0.3], [mid.x, mid.y - 0.05, mid.z], [mid.x, mid.y - 0.05, mid.z], k, 46, 3), mode: EVE,
    draw: x => bubble(x, 'Gute Nacht, Brösel 💤', [540, 430], since(t, Wt('gute') - 0.15, 0.25), 54) }; }];
SH[2] = [(k, t) => { intro(t, 'grin', 0.6); const cp = cush.position.clone(); const bl = 16 * (1 - ease(clamp((t - Wt('kissen') + 0.35) / 0.4)));
  return { c: cam([cp.x + 0.6, cp.y + 0.42, cp.z - 0.32], [cp.x + 0.52, cp.y + 0.38, cp.z - 0.28], [cp.x, cp.y, cp.z], [cp.x, cp.y, cp.z], k, 44, 2), mode: EVE,
    draw: x => { blurFx(x, bl); HUD.arrowLabel(x, s, 'KISSEN 🛋️', proj(cp), [760, 470], since(t, Wt('kissen') - 0.05, 0.25)); } }; }];
SH[3] = [(k, t) => { intro(t, 'neutral', 0.3); catAt(CATFLOOR, 0.5, 'sit', t, true); const hp = wpos(cat.userData.head); const cf = V(Math.sin(0.5), 0, Math.cos(0.5));
  return { c: { pos: hp.clone().addScaledVector(cf, 0.8 - 0.12 * ease(k)).add(V(0.0, 0.12, 0)), target: hp.clone().add(V(0, 0.02, 0)), fov: 46, shadow: 3 }, mode: EVE,
    draw: x => { HUD.arrowLabel(x, s, 'DER ECHTE 🐱', proj(hp.clone().add(V(0, 0.1, 0))), [300, 470], since(t, Wt('echte') - 0.1, 0.25)); HUD.arrowLabel(x, s, 'BELEIDIGT 😾', proj(hp), [780, 1560], since(t, Wt('beleidigt') - 0.1, 0.25)); } }; }];
// 4–6 Rückblende + Problem (wie F5)
SH[4] = [(k, t) => { R(); const d = sitBed(t, 'smug'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 1.6, h.y + 0.08, h.z + 0.7], [h.x + 1.3, h.y + 0.05, h.z + 0.55], [h.x, h.y - 0.22, h.z], [h.x, h.y - 0.2, h.z], k, 46, 4), mode: NIGHT, draw: flashback5(t) }; },
  (k, t) => { R(); phoneOnBed(); const kk = clamp(k / 0.62); const p0 = V(-0.45, 0, -0.1), p1 = V(PH_BED.x + 0.02, PH_BED.y - 0.005, PH_BED.z + 0.02); cat.visible = true; cat.position.lerpVectors(p0, p1, ease(kk)); cat.position.y += Math.sin(kk * Math.PI) * 0.45; cat.rotation.set(0, -Math.PI / 2, 0); cat.userData.pose(kk < 1 ? 'walk' : 'stand', t);
    if (kk >= 1) { const sq = Math.max(0, 1 - (k - 0.62) / 0.15); cat.scale.set(1 + 0.1 * sq, 1 - 0.15 * sq, 1 + 0.1 * sq); } else cat.scale.setScalar(1);
    return { c: cam([-0.95, 0.95, 1.2], [-1.0, 0.92, 1.1], [-1.0, 0.55, -0.12], [-1.15, 0.6, -0.12], k, 54, 4), mode: NIGHT, draw: x => { flashback5(t)(x); if (k > 0.64) bigLabel(x, '*PLOPP* ✓ GESENDET', [540, 520], clamp((k - 0.64) / 0.12), '#ffd43b'); } }; },
  (k, t) => { R(); const d = sitBed(t, 'shock'); phoneInHand(d); const h = head(d); return { c: cam([h.x + 0.8, h.y, h.z + 0.3], [h.x + 0.7, h.y, h.z + 0.26], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: NIGHT,
    draw: x => { dim(0.45)(x); phoneUI(x, 1, { msgs: [{ me: true, text: 'gehst du mit mir zum abiball? 👉👈', status: '✓✓ gesehen' }, { text: 'klar 😊', k: clamp(k * 2.5) }], t }); flashback5(t)(x); } }; }];
SH[5] = [(k, t) => { R(); const d = lena(ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.7], [h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: flashback5(t) }; }];
SH[6] = [(k, t) => { R(); const d = lena(ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.04, h.z + 1.45], [h.x, h.y - 0.02, h.z + 1.05], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.06, h.z], k, 42, 3), mode: NIGHT,
    draw: x => { HUD.arrowLabel(x, s, 'KAPUZE SEIT KLASSE 7', proj(wpos(d.userData.head, [0.13, 0.36, 0])), [700, 420], since(t, Wt('kapuze'), 0.25) * (t < Wt('ball') - 0.2 ? 1 : 0)); ballPanel(x, 9, clamp((t - Wt('ball') + 0.1) / 1.8), { y: 330 }); } }; }];
// 7–8 Ihr habt kommentiert: Brille.
const KO6 = t => K.KOMM(t, S(7) + 0.2, 'jule.mp4', 'BRILLE!! die gläser sind dicker als mein handy 😭', '3.105', '· Folge 5');
SH[7] = [(k, t) => { CLEANR(); place(leO, ROOMSTAND, -0.15, {}, 'neutral', t); bigEyes(leO, 1.3); return { c: cam([0.05, 1.55, 3.2], [0.07, 1.55, 3.0], [0.12, 1.6, 0.3], [0.12, 1.6, 0.3], k, 48, 5), mode: DAY, draw: x => { KO6(t)(x); tag6(t, S(7))(x); } }; }];
SH[8] = [(k, t) => { CLEANR(); const d = place(leO, ROOMSTAND, 0.0, {}, 'grin', t); bigEyes(d, 1.3); return { c: faceCam(d, k, 0.95, 0.78, 0.0, 0.02, 40, 0.17), mode: DAY, draw: x => { tag6(t, S(7))(x); bigLabel(x, '👓 BRILLE', [540, 430], since(t, S(8) - 0.05, 0.25), '#ffd43b'); } }; }];
// 9–11 Modell 2017, Flaschenböden, Klebeband
SH[9] = [(k, t) => { CLEANR(); const d = place(leO, ROOMSTAND, 0.3, {}, 'smug', t); bigEyes(d, 1.3); return { c: faceCam(d, k, 1.05, 0.92, 0.15, 0.02, 42, 0.16), mode: DAY,
  draw: x => HUD.arrowLabel(x, s, 'MODELL 2017', proj(wpos(d.userData.head, [-0.06, 0.24, 0.19])), [300, 470], since(t, Wt('zweitausendsiebzehn') - 0.15, 0.25)) }; }];
SH[10] = [(k, t) => { CLEANR(); const d = place(leO, ROOMSTAND, 0.9, {}, 'neutral', t); bigEyes(d, 1.38); const lp = wpos(d.userData.head, [0.06, 0.185, 0.2]);
  return { c: faceCam(d, k, 0.72, 0.62, 0.42, 0.03, 40, 0.18), mode: DAY, draw: x => HUD.arrowLabel(x, s, 'FLASCHENBODEN 🍾', proj(lp), [700, 1560], since(t, Wt('flaschenböden') - 0.15, 0.25)) }; }];
SH[11] = [(k, t) => { CLEANR(); const d = place(leO, ROOMSTAND, 0.0, {}, 'angst', t); bigEyes(d, 1.3); const tp = wpos(d.userData.head, TAPE);
  return { c: faceCam(d, k, 0.62, 0.52, 0.32, 0.03, 40, 0.18), mode: DAY, draw: x => HUD.arrowLabel(x, s, 'KLEBEBAND', proj(tp), [760, 470], since(t, Wt('klebeband') - 0.15, 0.25)) }; }];
// 12–15 Verbesserung Nummer eins: Sehtest – Garderobenständer
SH[12] = [(k, t) => { hideAll(); place(leO, [ZX - 5.2 + 1.8 * k, 0.12, 3.7], Math.PI / 2 - 0.25, { walk: t * 7, amp: 0.45 }, 'neutral', t); return { c: camP([-4.4, 1.45, 7.6], [-2.8, 1.45, 7.3], [-4.6, 1.9, 2.8], [-3.0, 1.9, 2.8], k, 52, 8), mode: STREET }; }];
SH[13] = [(k, t) => { hideAll(); place(leO, [ZX + 2.6 + 1.5 * k, 0.12, 3.6 - 0.4 * k], Math.PI / 2 - 0.5 * k, { walk: t * 7, amp: 0.4 }, 'smug', t); return { c: camP([1.4, 1.55, 9.0], [1.8, 1.6, 8.6], [2.3, 2.6, 2.4], [2.7, 2.6, 2.4], k, 58, 7), mode: STREET,
  draw: x => HUD.arrowLabel(x, s, 'SEHTEST 👁️', proj(V(ZX + 0.0, 3.15, 2.6)), [540, 470], since(t, Wt('sehtest') - 0.1, 0.25)) }; }];
const SEATO = [ZX + 0.4, 0, 1.3];
SH[14] = [(k, t) => { hideAll(); const d = place(leO, SEATO, Math.PI, { sit: true, seatH: 0.55 }, 'angst', t); bigEyes(d, 1.3); place(opt, [ZX + 1.2, 0, 0.35], -1.9, {}, 'neutral', t);
    return { c: camP([0.95, 1.5, 2.15], [0.9, 1.48, 2.05], [0.35, 1.3, -1.5], [0.35, 1.32, -1.5], k, 48, 5), mode: SHOP }; },
  (k, t) => { hideAll(); const ch = wpos(PA.chart); return { c: { pos: ch.clone().add(V(0.04, 0.02, 1.3 - 0.15 * ease(k))), target: ch.clone(), fov: 44, shadow: 2 }, mode: SHOP,
    draw: x => { blurFx(x, 11); HUD.arrowLabel(x, s, 'LIES VOR 👀', proj(wpos(PA.chart, [0.12, 0.3, 0])), [760, 420], 1); } }; }];
const DW = [ZX + 1.3, 0, 1.2], DWR = 0.88, OPTW = [0.3, 0, 0.3];
SH[15] = [(k, t) => { hideAll(); const d = place(leO, DW, DWR, {}, 'grin', t); bigEyes(d, 1.3); wave(d, t); if (PA.phoropter) PA.phoropter.visible = false; place(opt, [ZX + OPTW[0], 0, OPTW[2]], 0.9, {}, 'shock', t); const cs = wpos(PA.coat, [0, 1.65, 0.1]);
    return { c: camP([-0.4, 1.6, -1.95], [-0.3, 1.6, -1.85], [1.2, 1.15, 1.0], [1.2, 1.15, 1.0], k, 54, 5), mode: SHOP,
      draw: x => { HUD.arrowLabel(x, s, 'HALLO? 👋', proj(cs), [760, 480], since(t, Wt('garderobenständer') - 0.15, 0.25)); bubble(x, 'E … F … P?', [300, 1560], since(t, S(15) + 0.1, 0.25), 54); stamp(t, 'SEHTEST', Wt('garderobenständer') + 0.45)(x); } }; }];
// 16–20 Kontaktlinsen
const OPTT = [ZX + 1.45, 0, -2.0];
const lensAt = o => { o.userData.arms[0].rotation.set(-1.5, 0, 0.3); o.userData.elbows[0].rotation.set(-0.9, 0, 0); o.updateMatrixWorld(true); E.scene.add(lens); lens.visible = true; lens.scale.setScalar(1.4); lens.rotation.set(0, 0, 0); lens.position.copy(head(o, 0.02)).add(V(0.13, -0.06, 0.32)); return wpos(lens); };
SH[16] = [(k, t) => { hideAll(); const o = place(opt, OPTT, 0, {}, 'grin', t); lensAt(o); place(leK, [ZX + 0.3, 0, -1.1], Math.PI / 2, {}, 'neutral', t);
  return { c: camP([0.6, 1.55, 0.45], [0.68, 1.55, 0.3], [1.45, 1.35, -1.9], [1.45, 1.35, -1.9], k, 50, 5), mode: SHOP }; }];
SH[17] = [(k, t) => { hideAll(); const o = place(opt, OPTT, 0, {}, 'grin', t); const lp = lensAt(o);
  return { c: { pos: lp.clone().add(V(-0.06 + 0.03 * ease(k), 0.1, 0.7 - 0.1 * ease(k))), target: lp.clone().add(V(-0.05, 0.08, -0.15)), fov: 42, shadow: 2 }, mode: SHOP,
    draw: x => { K.glint(x, proj(lp.clone().add(V(0.01, 0.02, 0.02))), 0.5 + t * 0.4, 40); HUD.arrowLabel(x, s, 'KONTAKTLINSE', proj(lp), [760, 480], since(t, Wt('kontaktlinsen') - 0.1, 0.25)); } }; }];
const poke = (d, t, k = 1) => { const U = d.userData; U.arms[0].rotation.set(-2.2 * k, 0, 0.55 * k); U.elbows[0].rotation.set(-1.75 * k, 0, 0); d.updateMatrixWorld(true); };
SH[18] = [(k, t) => { hideAll(); const d = place(leK, TRY, 0.55, {}, 'angst', t); poke(d, t); bigEyes(d, 1.0 + 0.15 * Math.abs(Math.sin(t * 5))); place(opt, OPTN, -1.15, {}, 'neutral', t); const n = 1 + Math.floor(clamp(k) * 46);
  return { c: faceCam(d, k, 1.15, 1.0, 0.12, 0.05, 44, 0.12), mode: SHOP, draw: x => { HUD.arrowLabel(x, s, '+20 MIN ⏱️', proj(wpos(d.userData.head, [0.06, 0.3, 0.15])), [760, 470], since(t, Wt('minuten') - 0.15, 0.25)); K.counter(x, 'VERSUCH', String(n), since(t, S(18) + 0.1, 0.2), 1540); } }; }];
const L3P = (a, b, k) => a.clone().lerp(b, ease(k));
const T19 = [
  (k, t) => { hideAll(); const d = place(leK, TRY, 0.55, {}, 'shock', t); poke(d, t, 0.7); onHead(lens, d, [0.0, 0.135, 0.212], [Math.PI / 2 - 0.3, 0, 0]); lens.scale.setScalar(0.8); return { c: faceCam(d, k, 0.72, 0.64, -0.08, 0.0, 40, 0.13), mode: SHOP, draw: x => HUD.arrowLabel(x, s, 'NASE ✗', proj(wpos(lens)), [760, 470], since(t, Wt('nase') - 0.1, 0.2)) }; },
  (k, t) => { hideAll(); const d = place(leK, TRY, 0.55, {}, 'angst', t); poke(d, t, 0.7); onHead(lens, d, [0.088, 0.1, 0.168], [Math.PI / 2 - 0.2, 0.5, 0]); lens.scale.setScalar(0.8); return { c: faceCam(d, k, 0.72, 0.64, 0.12, 0.0, 40, 0.12), mode: SHOP, draw: x => HUD.arrowLabel(x, s, 'WANGE ✗', proj(wpos(lens)), [760, 1560], 1) }; },
  (k, t) => { hideAll(); const d = place(leK, TRY, 0.55, {}, 'shock', t); poke(d, t, 0.8); const o = place(opt, OPTN, -1.15, {}, k > 0.55 ? 'shock' : 'neutral', t); const a = wpos(d.userData.head, [0.06, 0.2, 0.26]), b = wpos(o.userData.head, [-0.06, 0.185, 0.19]);
    const fk = clamp((k - 0.1) / 0.45); E.scene.add(lens); lens.visible = true; lens.scale.setScalar(0.9); lens.position.copy(L3P(a, b, fk)).add(V(0, Math.sin(fk * Math.PI) * 0.25, 0)); lens.rotation.set(fk * 9, fk * 5, 0);
    const mid = a.clone().lerp(b, 0.5); const sk = shake(t, Wt('optikerin') + 0.05, 0.02);
    return { c: { pos: mid.clone().add(V(-0.2, 0.05, 1.55)).add(sk), target: mid.clone().add(V(0, -0.08, 0)), fov: 46, shadow: 3 }, mode: SHOP, draw: x => { if (fk >= 1) HUD.arrowLabel(x, s, 'TREFFER 🎯', proj(b), [760, 470], clamp((k - 0.56) / 0.12)); } }; }];
SH[19] = [(k, t) => { const b1 = Wt('wange') - 0.25, b2 = Wt('ende') - 0.2, a = S(19) - 0.04, e = S(20) - 0.04; const j = t < b1 ? 0 : t < b2 ? 1 : 2; const [sa, sb] = [[a, b1], [b1, b2], [b2, e]][j]; return T19[j](clamp((t - sa) / (sb - sa)), t); }];
SH[20] = [(k, t) => { hideAll(); const o = place(opt, OPTN, -1.15, {}, 'angst', t); patch.visible = true;
  return { c: faceCam(o, k, 1.05, 0.92, 0.1, 0.03, 42, 0.14), mode: SHOP, draw: x => HUD.arrowLabel(x, s, 'AUGENKLAPPE 🏴‍☠️', proj(wpos(o.userData.head, [-0.06, 0.2, 0.19])), [760, 470], since(t, Wt('augenklappe') - 0.2, 0.25)) }; }];
// 21–25 Neue Brille
SH[21] = [(k, t) => { hideAll(); place(leK, [ZX - 1.75, 0, -0.1], -Math.PI / 2 + 0.35, {}, 'neutral', t); return { c: camP([0.3, 1.6, 1.6], [0.15, 1.58, 1.45], [-2.1, 1.25, -0.4], [-2.1, 1.25, -0.4], k, 52, 6), mode: SHOP }; }];
SH[22] = [(k, t) => { hideAll(); return { c: camP([-1.4, 1.5, 0.7], [-1.45, 1.48, 0.4], [-2.6, 1.3, -0.4], [-2.6, 1.3, -0.6], k, 46, 3), mode: SHOP, draw: x => bigLabel(x, '👓 NEUE BRILLE', [540, 430], since(t, S(22), 0.25), '#ffd43b') }; }];
const onFace = (d, g) => { d.userData.head.add(g); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.visible = true; };
const tryShot = (g, lab, word, face) => (k, t) => { hideAll(); const d = place(leK, TRY, 0.55, {}, face, t); onFace(d, g); const c = faceCam(d, k, 0.95, 0.88, 0.08, 0.02, 40, 0.16);
  return { c, mode: SHOP, draw: x => HUD.arrowLabel(x, s, lab, proj(wpos(d.userData.head, [0.06, 0.24, 0.18])), [760, 480], since(t, Wt(word) - 0.05, 0.2)) }; };
const T23 = [tryShot(gStern, 'STERNCHEN ⭐', 'sternchen', 'grin'), tryShot(gSki, 'SKI 🎿', 'ski', 'grin'), tryShot(gMono, 'MONOKEL 🧐', 'monokel', 'smug')];
SH[23] = [(k, t) => { const b1 = Wt('ski') - 0.06, b2 = Wt('monokel') - 0.06, a = S(23) - 0.04, e = S(24) - 0.04; const j = t < b1 ? 0 : t < b2 ? 1 : 2; const [sa, sb] = [[a, b1], [b1, b2], [b2, e]][j]; return T23[j](clamp((t - sa) / (sb - sa)), t); }];
SH[24] = [(k, t) => { hideAll(); const d = place(leN, TRY, 0.55, {}, 'smug', t); K.glitter(d, t, 0.16);
  return { c: faceCam(d, k, 1.25, 1.1, -0.2, 0.04, 42, 0.14), mode: SHOP, draw: x => HUD.arrowLabel(x, s, 'DIE RICHTIGE ✓', proj(head(d, 0.38)), [300, 470], since(t, Wt('richtige') - 0.15, 0.25)) }; }];
SH[25] = [(k, t) => { hideAll(); const d = place(leN, TRY, 0.55, {}, 'grin', t); K.glitter(d, t, 0.16); const gp = wpos(d.userData.head, [0.06, 0.2, 0.19]);
  return { c: faceCam(d, k, 0.9, 0.78, 0.08, 0.02, 40, 0.16), mode: SHOP, draw: x => { K.glint(x, proj(gp), 0.4 + t * 0.4, 42);
    [['DÜNN ✓', 'dünn', 430], ['RUND ✓', 'rund', 560], ['GOLD ✓', 'golden', 690]].forEach(([lb, w, y]) => HUD.arrowLabel(x, s, lb, proj(gp), [800, y], since(t, Wt(w) - 0.1, 0.2))); stamp(t, 'BRILLE', Wt('golden') + 0.35)(x); } }; }];
// 26–27 Zu Hause: gute Nacht zum echten Brösel
const CATBED = [-1.5, 0.62, -1.17];
function outro(t, pet = 1) { NIGHTR(); cush.visible = true; cush.position.set(-1.7, 0.69, -1.72); const d = bedPet(leN, t, 'grin', pet); catAt(CATBED, 0.15, 'sit', t, false); return d; }
SH[26] = [(k, t) => { outro(t); return { c: WIDEB(k), mode: EVE, draw: x => bubble(x, 'Gute Nacht 💤', [540, 430], since(t, Wt('gute', 1) - 0.15, 0.25), 56) }; }];
SH[27] = [(k, t) => { const d = outro(t); const h = head(d); const hp = wpos(cat.userData.head); const mid = h.clone().lerp(hp, 0.5);
  return { c: cam([mid.x + 1.45, mid.y + 0.3, mid.z - 0.75], [mid.x + 1.3, mid.y + 0.28, mid.z - 0.68], [mid.x, mid.y - 0.03, mid.z], [mid.x, mid.y - 0.03, mid.z], k, 46, 3), mode: EVE,
    draw: x => { HUD.arrowLabel(x, s, 'ECHT ✓ 🐱', proj(hp.clone().add(V(0, 0.08, 0))), [780, 470], since(t, Wt('echten') - 0.15, 0.25)); bubble(x, 'MRRRAU ❤️', [300, 1560], since(t, Wt('brösel', 2) + 0.05, 0.25), 54); } }; }];
// 28 Vorher Flaschenböden, nachher Bücherwurm mit Stil – Wisch + Regler 45 → 55
let vnA = null, vnB = null, VNC = null;
function vnShots() { if (vnA) return; CLEANR(); const d0 = place(leO, ROOMSTAND, 0, {}, 'neutral', 0); bigEyes(d0, 1.3); const h = head(d0); VNC = { pos: V(h.x + 0.04, h.y - 0.02, h.z + 1.0), target: V(h.x, h.y - 0.05, h.z), fov: 40, shadow: 3 }; vnA = K.shot(VNC, DAY); hideAll();
  CLEANR(); place(leN, ROOMSTAND, 0, {}, 'grin', 0); vnB = K.shot(VNC, DAY); hideAll(); }
SH[28] = [(k, t) => { vnShots(); CLEANR(); place(leN, ROOMSTAND, 0, {}, 'grin', t); const wk = clamp((t - Wt('nachher') + 0.15) / 0.35);
    return { c: VNC, mode: DAY, draw: x => { x.drawImage(vnA, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(vnB, 0, 0); x.restore(); x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } HUD.badge(x, s, wk < 0.5 ? 'VORHER' : 'NACHHER', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); } }; },
  (k, t) => { CLEANR(); const d = place(leN, ROOMSTAND, -0.12, {}, 'grin', t); K.glitter(d, t, 0.14); return { c: cam([-0.05, 1.3, 3.3], [-0.05, 1.3, 3.1], [0.1, 1.3, 0.3], [0.1, 1.3, 0.3], k, 50, 5), mode: DAY, draw: x => HUD.chadMeter(x, s, 45, 55, clamp(k * 1.1), { y: 330, titel: 'STAND NACH TAG 6', links: 'HOODIE-GOBLIN', rechts: 'BALLKÖNIGIN', emos: ['🧌', '😬', '🙂', '👑'] }) }; }];
// 29–30 Scharf: der Schrank – sieben Hoodies, kein Kleid
SH[29] = [(k, t) => { CLEANR(); const bl = 14 * (1 - ease(since(t, Wt('scharf') - 0.1, 0.45))); return { c: cam([0.3, 1.58, 0.0], [0.15, 1.56, 0.15], [WDP.x, 1.3, WDP.z], [WDP.x, 1.3, WDP.z], k, 52, 4), mode: DAY,
  draw: x => { blurFx(x, bl); HUD.arrowLabel(x, s, 'SCHARF ✓', [540 * s, 760 * s], [540, 470], since(t, Wt('scharf') + 0.15, 0.25)); } }; }];
SH[30] = [(k, t) => { CLEANR(); return { c: cam([0.15, 1.55, 1.45], [0.0, 1.52, 1.4], [WDP.x, 1.2, WDP.z], [WDP.x, 1.2, WDP.z], k, 56, 4), mode: DAY,
  draw: x => { K.counter(x, 'HOODIES', '7', since(t, Wt('hoodies') - 0.15, 0.2), 380); K.counter(x, 'KLEIDER', '0', since(t, Wt('kleid') - 0.15, 0.2), 1560); } }; }];
// 31–33 Abstimmung KLEID / HEELS mit Hervorhebung
const VSD = (side, a) => x => { if (a <= 0) return; x.save(); x.fillStyle = `rgba(12,12,18,${0.58 * a})`; x.fillRect(side ? W / 2 : 0, 0, W / 2, H); x.restore(); };
const voteF = (p0, p1, mode) => (k, t) => { hideAll(); [VS5.L, VS5.R].forEach((d, i) => d.userData.update(t + i)); const lift = (d, on) => { d.scale.setScalar(on ? 1.05 : 1); };
  const aL = mode === 0 ? since(t, S(31) - 0.04, 0.2) : 0, aR = mode === 1 ? since(t, S(32) - 0.04, 0.2) : 0; lift(VS5.L, mode === 0); lift(VS5.R, mode === 1); VS5.L.userData.setFace(mode === 0 ? 'grin' : 'angst'); VS5.R.userData.setFace(mode === 1 ? 'grin' : 'neutral');
  return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: L.STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS5, { t, unter: 'LENA MACHT, WAS IHR WÄHLT →' }); VSD(1, aL)(x); VSD(0, aR)(x); } }; };
SH[31] = [voteF([-300, 1.0, 8.4], [-300, 1.0, 8.0], 0)]; SH[32] = [voteF([-300, 1.0, 8.0], [-300, 1.0, 7.7], 1)]; SH[33] = [voteF([-300, 1.0, 7.7], [-300, 1.0, 7.4], 2)];

K.finish(SH, { KEY: { lena: 'pink', brösel: 'gelb', nacht: 'lila', kissen: 'rot', beleidigt: 'rot', jonas: 'blau', kater: 'gelb', versehen: 'rot', schwarm: 'pink', abiball: 'gelb', problem: 'rot', kapuze: 'rot', '9': 'gelb', kommentiert: 'gelb', brille: 'gelb', '2017': 'rot', flaschenböden: 'rot', klebeband: 'rot', verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', '3': 'gruen', sehtest: 'blau', optiker: 'blau', buchstaben: 'blau', garderobenständer: 'lila', kontaktlinsen: 'blau', '20': 'gelb', nase: 'rot', wange: 'rot', optikerin: 'rot', augenklappe: 'lila', sternchen: 'pink', ski: 'blau', monokel: 'gelb', richtige: 'gruen', dünn: 'gruen', rund: 'gruen', golden: 'gelb', echten: 'gruen', 'bücherwurm': 'gruen', scharf: 'gruen', '7': 'rot', hoodies: 'rot', kleid: 'pink', heels: 'rot', wort: 'gelb' },
  NUM: { fünf: '5', neun: '9', zweitausendsiebzehn: '2017', zwanzig: '20', sieben: '7' }, CAPY: { 4: 0.8, 31: 0.62, 32: 0.62, 33: 0.62 } });
