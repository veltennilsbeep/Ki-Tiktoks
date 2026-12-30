// Staffel 3 „Michael, der Waldmann“ – Folge 0: Vorstellung (Nils 29.12.). Skript f0/SKRIPT.md, Timing f0/plan/timeline.json (39 Sätze, 77,7 s).
// Orte: Michaels Grundstück (huette.js), Büro-Rückblende in Sepia (x = 200), Hütte innen mit Kommode + Handy, Abstimmungs-Studio (x = −300).
import { initSerie3 } from './serie3.js';
import { MICHAEL_BUERO, MICHAEL_TAG0 } from './figuren.js';
import { axe } from './huette.js';
const K = await initSerie3(0);
const { THREE, E, W, H, s, V, ease, clamp, HU, HL, person, prop, onHide, hideAll, place, proj, wpos, cam, S, Ws, since, head, dim, bigLabel, voteSet, VSD, STUDIO, HUD, M, box, cyl, sphere, makeMichael, makeSteffi, makeGuenther, pose } = K;

// ---------- Licht ----------
const TAG = HL.TAG, ABEND = HL.ABEND;
const NACHT_IN = { ...HL.NACHT, hemi: [0x6a78c0, 0x2a2430, 1.0], exp: 1.25, fogD: 0.004, vig: 0.3 };
const INNEN = { ...HL.INNEN, exp: 1.08 };
const SEPIA = { ...HL.TAG, sep: 1, vig: 0.3 };
const BUERO_L = { skyTop: 0xb8c8d8, skyHor: 0xe0e8f0, fog: 0xdfe6ee, fogD: 0.0, key: [0xffffff, 1.4, [0.4, 0.8, 0.6]], hemi: [0xf4f8ff, 0xb0a898, 1.2], fill: 0.45, rim: [0xffffff, 0.3], env: 0.7, clouds: false, stars: false, vig: 0.32, bloom: 0.1, exp: 1.0, sat: 1.0, con: 1.04, sep: 1 };

// ---------- Figuren ----------
const mi = person(makeMichael()); const bu = person(makeMichael(MICHAEL_BUERO, { buero: true })); const st = person(makeSteffi());
const gu = makeGuenther(); person(gu); gu.userData.setFace = () => {};
const gu2 = makeGuenther(); person(gu2); gu2.userData.setFace = () => {};   // Mini-Günther auf der Schulter
// Zunge für Günther (Handy ablecken)
const zunge = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.03, 4, 8), M({ color: 0xe8708a, roughness: 0.4 })); zunge.rotation.x = Math.PI / 2 - 0.4; zunge.position.set(0, -0.075, 0.14); zunge.visible = false; gu.userData.head.add(zunge);
// Requisiten: Axt in Michaels Hand, Zahnputz-Stock, Rucksack (Rückblende), Handy (3D)
const axt = axe(); axt.position.set(0, -0.7, 0.02); axt.visible = false; mi.userData.hands[0].add(axt);
const stock = cyl(0.008, 0.01, 0.26, M({ color: 0x6a4a30, roughness: 0.9 })); stock.visible = false; E.scene.add(stock); prop(stock);
for (let i = 0; i < 9; i++) { const n = new THREE.Mesh(new THREE.ConeGeometry(0.004, 0.03, 4), M({ color: 0x3a6a2a })); n.position.set(Math.cos(i) * 0.008, 0.12 + (i % 3) * 0.006, Math.sin(i) * 0.008); n.rotation.set(Math.cos(i * 2) * 0.9, 0, Math.sin(i * 2) * 0.9); stock.add(n); }
const ruck = new THREE.Group(); { const rm = M({ color: 0x4a5a3a, roughness: 0.85 }); ruck.add(box(0.36, 0.5, 0.2, rm, 0, 0, 0, 0.05), box(0.3, 0.16, 0.06, M({ color: 0x3a4a2e }), 0, -0.08, 0.12, 0.02)); ruck.add(cyl(0.07, 0.07, 0.38, M({ color: 0x8a3a2a }), 0, 0.28, 0, 12)).children.at(-1).rotation.z = Math.PI / 2; ruck.position.set(0, 0.34, -0.25); bu.userData.torso.add(ruck); ruck.visible = false; }
const phone = (() => { const g = new THREE.Group(); const c = document.createElement('canvas'); c.width = 270; c.height = 560; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  g.add(box(0.075, 0.155, 0.01, M({ color: 0x1a1a22, roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0.008)); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.142), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scr.position.z = 0.0056; g.add(scr);
  const glow = new THREE.PointLight(0xb8d0ff, 0, 1.4, 2); glow.position.set(0, 0, 0.12); g.add(glow); g.userData = { c, x: c.getContext('2d'), t, glow }; return g; })();
E.scene.add(phone); prop(phone);
function phoneScreen(mode) { const x = phone.userData.x; if (mode === 'aus') { x.fillStyle = '#0a0a0e'; x.fillRect(0, 0, 270, 560); const g = x.createLinearGradient(0, 0, 270, 560); g.addColorStop(0, 'rgba(255,255,255,0.12)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 270, 560); }
  else { const g = x.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#ff6a8a'); g.addColorStop(1, '#7a3ad0'); x.fillStyle = g; x.fillRect(0, 0, 270, 560); x.font = '120px "Noto Color Emoji"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('💚', 135, 250); x.fillStyle = '#fff'; x.font = 'bold 34px Poppins'; x.fillText('1 Nachricht', 135, 380); }
  phone.userData.t.needsUpdate = true; }
// Haarige Zehen
for (const f of mi.userData.feet) { const hm = M({ color: 0x2a1a10 }); for (let i = 0; i < 14; i++) { const h = cyl(0.0012, 0.0012, 0.022, hm, (i % 5 - 2) * 0.018, 0.012, 0.13 + Math.floor(i / 5) * 0.03, 3); h.rotation.set(0.6 + (i % 3) * 0.3, 0, (i % 2 ? 1 : -1) * 0.4); f.add(h); } }

// ---------- Büro (Rückblende, x = 200) ----------
const BX = 200; const buero = new THREE.Group(); buero.position.set(BX, 0, 0); E.scene.add(buero);
{ const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const tep = cv(256, 256, x => { x.fillStyle = '#6a7078'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},0.06)`; x.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); } }); tep.wrapS = tep.wrapT = THREE.RepeatWrapping; tep.repeat.set(4, 4);
  buero.add(box(8, 0.02, 8, M({ map: tep, roughness: 1 }), 0, 0, 0)); const wm = M({ color: 0xd8d4ca, roughness: 0.95 });
  buero.add(box(8, 3, 0.1, wm, 0, 1.5, -2.2), box(0.1, 3, 8, wm, -3, 1.5, 0), box(0.1, 3, 8, wm, 3, 1.5, 0), box(8, 0.05, 8, M({ color: 0xeeeeea }), 0, 3, 0));
  const city = cv(1024, 512, x => { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#aab8c8'); g.addColorStop(1, '#d8dde4'); x.fillStyle = g; x.fillRect(0, 0, 1024, 512); for (let i = 0; i < 26; i++) { const w = 40 + Math.random() * 70, h = 120 + Math.random() * 300, X = i * 42 - 20; x.fillStyle = `rgb(${110 + Math.random() * 40},${118 + Math.random() * 40},${130 + Math.random() * 40})`; x.fillRect(X, 512 - h, w, h); x.fillStyle = 'rgba(255,255,230,0.5)'; for (let yy = 512 - h + 10; yy < 500; yy += 18) for (let xx = X + 6; xx < X + w - 8; xx += 14) if (Math.random() < 0.5) x.fillRect(xx, yy, 7, 9); } });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: city, toneMapped: false })); win.position.set(0.6, 1.7, -2.14); buero.add(win); for (const xx of [-1.0, 0.6, 2.2]) buero.add(box(0.06, 1.7, 0.06, M({ color: 0x8a8a8a }), xx, 1.7, -2.12)); buero.add(box(3.3, 0.06, 0.08, M({ color: 0x8a8a8a }), 0.6, 0.88, -2.1), box(3.3, 0.06, 0.08, M({ color: 0x8a8a8a }), 0.6, 2.52, -2.1));
  for (const xx of [-1.5, 1.5]) for (const zz of [-1, 1]) buero.add(box(1.2, 0.04, 0.3, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.8 }), xx, 2.97, zz));
  const dm = M({ color: 0xb8a888, roughness: 0.6 }); buero.add(box(1.6, 0.05, 0.8, dm, 0, 0.74, -0.6)); for (const sx of [-0.75, 0.75]) buero.add(box(0.05, 0.72, 0.74, M({ color: 0x5a5a5e }), sx, 0.36, -0.6));
  const scr = cv(512, 320, x => { x.fillStyle = '#f4f6f8'; x.fillRect(0, 0, 512, 320); x.strokeStyle = '#c8ccd0'; for (let i = 0; i < 512; i += 40) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 320); x.stroke(); } for (let j = 0; j < 320; j += 20) { x.beginPath(); x.moveTo(0, j); x.lineTo(512, j); x.stroke(); } x.fillStyle = '#2a6ad0'; x.fillRect(0, 0, 512, 26); x.fillStyle = '#333'; x.font = '14px Poppins'; for (let j = 1; j < 16; j++) for (let i = 0; i < 12; i++) x.fillText(String((i * 37 + j * 91) % 997), i * 40 + 4, j * 20 + 40); });
  buero.add(box(0.62, 0.4, 0.04, M({ color: 0x1a1a1e }), 0, 1.04, -0.85)); const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.36), new THREE.MeshBasicMaterial({ map: scr, toneMapped: false })); sm.position.set(0, 1.04, -0.829); buero.add(sm); buero.add(box(0.06, 0.25, 0.06, M({ color: 0x1a1a1e }), 0, 0.85, -0.87), box(0.42, 0.02, 0.15, M({ color: 0x2a2a2e }), 0, 0.775, -0.45));
  const pm = M({ color: 0xf4f2ec, roughness: 0.9 }); for (const [xx, zz, h] of [[-0.55, -0.7, 1.4], [0.6, -0.72, 1.9], [-0.25, -0.4, 0.7], [0.45, -0.38, 1.1], [-1.3, -1.4, 2.2], [1.4, -1.5, 2.6]]) { const n = Math.round(h / 0.1); for (let k = 0; k < n; k++) { const p = box(0.32, 0.1, 0.24, pm, xx + Math.sin(k * 1.7) * 0.02, 0.77 + k * 0.1 + 0.05, zz + Math.cos(k * 1.3) * 0.015); p.rotation.y = Math.sin(k * 2.3) * 0.08; buero.add(p); } }
  const tasse = cyl(0.04, 0.035, 0.1, M({ color: 0xf0f0f0 }), 0.35, 0.82, -0.35, 14); buero.add(tasse); buero.add(box(0.4, 0.7, 0.4, M({ color: 0x3a3a3e }), -2.2, 0.35, -1.6)); const pl = sphere(0.25, M({ color: 0x6a6a3a }), -2.2, 0.95, -1.6, 10); pl.scale.y = 0.6; buero.add(pl);
  const chair = new THREE.Group(); chair.position.set(0, 0, 0.0); buero.add(chair); chair.add(box(0.5, 0.08, 0.5, M({ color: 0x2a2a2e }), 0, 0.48, 0), box(0.5, 0.6, 0.08, M({ color: 0x2a2a2e }), 0, 0.85, 0.25), cyl(0.03, 0.03, 0.44, M({ color: 0x5a5a5e }), 0, 0.24, 0, 8)); }
// ---------- Kommode mit Schublade (Hütte innen, hinten links neben dem Bett) ----------
const KOM = V(-0.7, HU.FY, -5.82); const schub = new THREE.Group();
{ const km = M({ color: 0x6a4a2e, roughness: 0.8 }); const g = new THREE.Group(); g.position.copy(KOM); E.scene.add(g); g.add(box(0.9, 0.78, 0.45, km, 0, 0.39, 0)); g.add(box(0.94, 0.04, 0.48, M({ color: 0x5a3c22 }), 0, 0.8, 0));
  g.add(box(0.84, 0.3, 0.02, M({ color: 0x5a3c22 }), 0, 0.2, 0.226)); g.add(sphere(0.022, M({ color: 0x2a2a2a, metalness: 0.6 }), 0, 0.2, 0.245, 10));
  schub.position.set(0, 0.58, 0); g.add(schub); schub.add(box(0.84, 0.3, 0.02, M({ color: 0x5a3c22 }), 0, 0, 0.226), sphere(0.022, M({ color: 0x2a2a2a, metalness: 0.6 }), 0, 0, 0.245, 10)); schub.add(box(0.8, 0.02, 0.42, km, 0, -0.13, 0.02)); for (const sx of [-0.4, 0.4]) schub.add(box(0.02, 0.24, 0.42, km, sx, -0.02, 0.02)); schub.add(box(0.8, 0.24, 0.02, km, 0, -0.02, -0.19));
  g.add(cyl(0.06, 0.05, 0.12, M({ color: 0xc8b890, roughness: 0.6 }), 0.3, 0.86, -0.05, 12)); g.add(sphere(0.05, M({ color: 0xe8e0c8 }), -0.25, 0.85, 0, 10));   // Kerze/Steinchen
  HU.kommode = g; }
const schubLicht = new THREE.PointLight(0xb8d0ff, 0, 1.5, 2); schubLicht.position.set(0, 0.1, 0.1); schub.add(schubLicht);
function setSchub(open, shake = 0, t = 0) { schub.position.z = open * 0.32; schub.position.x = shake ? Math.sin(t * 90) * 0.006 * shake : 0; schub.rotation.z = shake ? Math.sin(t * 70) * 0.012 * shake : 0; }
onHide.push(() => { HU.root.visible = true; HU.axt.visible = true; setSchub(0); schubLicht.intensity = 0; HU.ziege.position.set(7.0, 0, 4.6); HU.ziege.rotation.set(0, -2.4, 0); HU.ziege.userData.head.rotation.set(0, 0, 0); axt.visible = false; ruck.visible = false; zunge.visible = false; gu.userData.setPose('sitz'); gu.userData.head.rotation.set(0, 0, 0); gu.userData.arme.forEach((a, i) => a.rotation.set(-0.7, 0, (i ? 1 : -1) * 0.15)); mi.userData.setStink(1); phone.userData.glow.intensity = 0; });

// ---------- Schnappschüsse für die Handy-Oberfläche ----------
const snap = (setup, c, mode) => { hideAll(); setup(); const m = E.setMode('day', mode); E.render(c, m); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(E.renderer.domElement, 0, 0); return cv; };
const SNAP_MICHAEL = snap(() => place(bu, [BX, 0, 0.9], 0, {}, 'grin'), { pos: V(BX, 1.62, 2.4), target: V(BX, 1.58, 0.9), fov: 34, shadow: 3 }, { ...BUERO_L, sep: 0 });
const SNAP_STEFFI = snap(() => { place(st, [-6.5, 0, 7.2], 0.3); st.userData.laecheln(0.6); }, { pos: V(-6.3, 1.62, 8.6), target: V(-6.45, 1.56, 7.2), fov: 34, shadow: 3 }, TAG);

// ---------- Handy-Oberfläche (2D) ----------
function photo(x, img, X, Y, w, h, r = 20) { x.save(); x.beginPath(); x.roundRect(X, Y, w, h, r); x.clip(); const sw = img.width * 0.62, sh = sw * h / w; x.drawImage(img, (img.width - sw) / 2, img.height * 0.1, sw, sh, X, Y, w, h); x.restore(); }
function phoneUI(x, k, view, o = {}) { if (k <= 0) return; const a = ease(Math.min(1, k / 0.25)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, (o.y ?? 800) + (1 - a) * 60); const sc = (o.sc ?? 1) * (0.92 + 0.08 * a); x.scale(sc, sc);
  const PW = 600, PH = 1060; x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 40; x.fillStyle = '#16161c'; x.beginPath(); x.roundRect(-PW / 2, -PH / 2, PW, PH, 70); x.fill(); x.shadowColor = 'transparent';
  x.save(); x.beginPath(); x.roundRect(-PW / 2 + 18, -PH / 2 + 18, PW - 36, PH - 36, 56); x.clip(); const X0 = -PW / 2 + 18, Y0 = -PH / 2 + 18, SW = PW - 36, SH = PH - 36;
  const T = (t, X, Y, px, col = '#fff', al = 'center', w = 'bold') => HUD.txt(x, t, X, Y, { px, col, align: al, w });
  if (view === 'app' || view === 'profil' || view === 'match') { const g = x.createLinearGradient(0, Y0, 0, Y0 + SH); g.addColorStop(0, '#ff6a8a'); g.addColorStop(1, '#7a3ad0'); x.fillStyle = g; x.fillRect(X0, Y0, SW, SH); }
  else { x.fillStyle = '#f2f0f5'; x.fillRect(X0, Y0, SW, SH); }
  T('09:41', X0 + 60, Y0 + 52, 28, view === 'chat' ? '#222' : '#fff', 'left'); T('🔋 3 %', X0 + SW - 40, Y0 + 52, 26, view === 'chat' ? '#d22' : '#fff', 'right');
  if (view === 'app') { HUD.emo(x, '💚', 0, -170, 170); T('Herzklopfen', 0, 0, 66); T('Willkommen zurück, Michael!', 0, 70, 30, '#ffe8f0', 'center', '600'); x.fillStyle = 'rgba(255,255,255,0.2)'; x.beginPath(); x.roundRect(-200, 150, 400, 80, 40); x.fill(); T('zuletzt aktiv: 2021', 0, 202, 30, '#fff'); }
  if (view === 'profil') { photo(x, SNAP_MICHAEL, -210, -400, 420, 520, 30); T('Michael, 37', 0, 190, 54); T('Büro · mag: Excel, Kaffee', 0, 245, 28, '#ffe8f0', 'center', '600'); x.fillStyle = 'rgba(0,0,0,0.3)'; x.beginPath(); x.roundRect(-240, 290, 480, 74, 37); x.fill(); T('⚠ inaktiv seit 5 Jahren', 0, 340, 32, '#ffd43b'); }
  if (view === 'match') { const kk = o.mk ?? 1; x.save(); x.globalAlpha *= Math.min(1, kk * 3); T("It's a Match!", 0, -390, 64, '#fff'); x.restore(); const sc2 = 0.6 + 0.4 * ease(Math.min(1, kk * 2)); x.save(); x.scale(sc2, sc2); photo(x, SNAP_STEFFI, -210, -330, 420, 520, 30); x.restore(); T('Steffi, 38', 0, 260, 54); T('mag: Wald, Federn, Sterne 🌲🪶✨', 0, 314, 28, '#ffe8f0', 'center', '600'); }
  if (view === 'chat') { x.fillStyle = '#fff'; x.fillRect(X0, Y0 + 70, SW, 110); x.save(); x.beginPath(); x.arc(X0 + 80, Y0 + 125, 38, 0, 7); x.clip(); x.drawImage(SNAP_STEFFI, SNAP_STEFFI.width * 0.3, SNAP_STEFFI.height * 0.12, SNAP_STEFFI.width * 0.4, SNAP_STEFFI.width * 0.4, X0 + 42, Y0 + 87, 76, 76); x.restore(); T('Steffi', X0 + 140, Y0 + 120, 34, '#222', 'left'); T('online', X0 + 140, Y0 + 156, 24, '#3a9a5a', 'left', '600');
    let y = Y0 + 230; const msgs = o.msgs || []; const vis = msgs.filter(m => (m.k ?? 1) > 0); const ov = Math.max(0, vis.length * 74 + 230 - SH + 40); y -= ov;
    vis.forEach(m => { const kk = Math.min(1, (m.k ?? 1) * 3); x.save(); x.globalAlpha *= kk; x.font = `bold ${m.big ? 90 : 32}px Poppins, "Noto Color Emoji"`; const tw = x.measureText(m.text).width; const bw = tw + 48, bh = m.big ? 120 : 62; const bx = m.me ? X0 + SW - 30 - bw : X0 + 30;
      x.fillStyle = m.me ? '#3a9a5a' : '#ffffff'; x.beginPath(); x.roundRect(bx, y, bw, bh, 28); x.fill(); x.fillStyle = m.me ? '#fff' : '#222'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(m.text, bx + 24, y + bh / 2 + 2); x.restore(); y += bh + 12; }); }
  if (view === 'aus') { x.fillStyle = '#060608'; x.fillRect(X0, Y0, SW, SH); }
  x.restore(); x.restore(); }

// ---------- Hilfsposen ----------
const MP = [-0.6, 0, 4.4];   // Michael im Hof
function michael(p, ry, ps = {}, face = 'neutral', t = 0) { return place(mi, p, ry, ps, face, t); }
function handsPhone(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.75, 0, (i ? -1 : 1) * 0.22); U.elbows[i].rotation.set(-1.25, 0, (i ? 1 : -1) * 0.35); }); d.updateMatrixWorld(true); const a = wpos(U.hands[0], [0, -0.05, 0]), b = wpos(U.hands[1], [0, -0.05, 0]); const m = a.clone().add(b).multiplyScalar(0.5); phone.visible = true; phone.position.copy(m).add(V(0, 0.02, 0)); phone.lookAt(head(d, 0.05)); return m; }
function onShoulder(g, d, sc = 0.48, side = 1) { g.visible = true; d.updateMatrixWorld(true); const p = wpos(d.userData.torso, [side * 0.27, 0.6, 0.05]); g.position.copy(p); g.rotation.set(0, d.rotation.y, 0); g.scale.setScalar(sc); g.userData.setPose('sitz'); g.updateMatrixWorld(true); }
function chop(d, k) { const U = d.userData; const sw = Math.sin(k * Math.PI * 2.0); const up = sw > 0 ? sw : 0; U.arms.forEach((a, i) => { a.rotation.set(-0.9 - up * 1.7, 0, (i ? -1 : 1) * 0.12); U.elbows[i].rotation.set(-0.3 - up * 0.4, 0, 0); }); d.updateMatrixWorld(true); }
// Gesichtskamera: Abstand/Seite relativ zur Blickrichtung der Figur
function faceCam(d, k, o = {}) { const ty = o.ty ?? 0.1, d0 = o.d0 ?? 1.9, d1 = o.d1 ?? 1.55, sx = o.sx ?? 0.25, dy = o.dy ?? 0.04; const tg = head(d, ty); const a = d.rotation.y + (o.ang ?? 0);
  const at = (dist) => V(tg.x + Math.sin(a) * dist + Math.cos(a) * sx, tg.y + dy, tg.z + Math.cos(a) * dist - Math.sin(a) * sx);
  const p = at(d0).lerp(at(d1), ease(k)); return { pos: p, target: tg.clone().add(V(0, o.tdy ?? -0.06, 0)), fov: o.fov ?? 34, shadow: 3 }; }
const SH = [];

// 0 Das ist Michael. – Holz hacken, Günther auf der Schulter
SH[0] = [(k, t) => { hideAll(); HU.axt.visible = false; const d = michael([-2.8, 0, 1.35], 0.15, {}, 'smug', t); axt.visible = true; chop(d, k * 0.9 + 0.1); onShoulder(gu2, d, 0.42, -1);
  return { c: cam([-2.0, 1.45, 4.6], [-2.3, 1.5, 3.7], [-2.8, 1.25, 1.4], [-2.8, 1.35, 1.4], k, 42, 5), mode: TAG, draw: x => bigLabel(x, '🪓 MICHAEL', [540, 330], since(t, 0.25, 0.25)) }; }];
// 1 lebt seit fünf Jahren allein im Wald – Drohne über dem Wald
SH[1] = [(k, t) => { hideAll(); HU.axt.visible = false; const d = michael([-2.8, 0, 1.35], 0.15, {}, 'neutral', t); axt.visible = true; chop(d, 0.6 + k * 0.4);
  return { c: cam([4.5, 22, 27], [2.5, 13, 15], [0, 0, -2], [-1, 0.5, 0], k, 50, 30), mode: TAG, draw: x => bigLabel(x, '🌲 SEIT 5 JAHREN ALLEIN', [540, 330], since(t, Ws(1, 'fünf') - 0.1, 0.25)) }; }];
// 2 Vor fünf Jahren … keine Lust mehr auf seinen Job – Büro (Sepia)
// 2 Rückblende (Nils 30.12.): erst von vorne bei der Arbeit (zwei Einstellungen), dann kurz von hinten
const buero2 = (t) => { const d = place(bu, [BX, 0, -0.05], Math.PI, { sit: true, seatH: 0.52, typing: true }, 'sad', t); const U = d.userData; U.elbows.forEach((e, i) => { e.rotation.x = -0.9 - 0.12 * Math.max(0, Math.sin(t * 18 + i * 1.7)); }); d.updateMatrixWorld(true); return d; };
const lbl2 = t => x => bigLabel(x, '⏪ VOR 5 JAHREN', [540, 330], since(t, S(2), 0.2), '#f4e4c0');
SH[2] = [(k, t) => { hideAll(); const d = buero2(t); const h = head(d, 0.12); return { c: cam([h.x + 0.04, h.y + 0.18, h.z - 1.25], [h.x + 0.03, h.y + 0.16, h.z - 1.1], [h.x, h.y - 0.04, h.z], [h.x, h.y - 0.03, h.z], k, 34, 3), mode: BUERO_L, draw: lbl2(t) }; },
  (k, t) => { hideAll(); buero2(t); return { c: cam([BX + 1.2, 1.5, 1.6], [BX + 1.0, 1.47, 1.35], [BX, 1.1, -0.4], [BX, 1.15, -0.4], k, 46, 5), mode: BUERO_L, draw: lbl2(t) }; }];
// 3 gekündigt / Handy in die Schublade / in den Wald gezogen
SH[3] = [(k, t) => { hideAll(); place(bu, [BX, 0, 0.5], 0.0, { armsUp: true }, 'grin', t);
    return { c: cam([BX + 0.3, 1.4, 3.2], [BX + 0.2, 1.4, 2.9], [BX, 1.3, 0.3], [BX, 1.35, 0.3], k, 46, 5), mode: BUERO_L, draw: x => HUD.fixStamp(x, s, W, H, 'GEKÜNDIGT', since(t, Ws(3, 'gekündigt') - 0.1, 0.9)) }; },
  (k, t) => { hideAll(); HU.setInnen(true); setSchub(1 - ease(clamp((k - 0.55) / 0.4))); phone.visible = true; phoneScreen('aus'); const p = wpos(schub, [0.05, 0.3 - 0.4 * ease(Math.min(1, k / 0.5)), 0.04]); phone.position.copy(p); phone.rotation.set(-Math.PI / 2, 0, 0.4);
    return { c: cam([KOM.x + 0.05, KOM.y + 1.55, KOM.z + 0.95], [KOM.x + 0.04, KOM.y + 1.45, KOM.z + 0.88], [KOM.x, KOM.y + 0.5, KOM.z + 0.34], [KOM.x, KOM.y + 0.5, KOM.z + 0.3], k, 44, 3), mode: { ...INNEN, sep: 1 } }; },
  (k, t) => { hideAll(); ruck.visible = true; const z = 21 + k * 2.2; place(bu, [HU.pathX(z), 0, z], 0, { walk: t * 7, amp: 0.5 }, 'grin', t);
    return { c: cam([HU.pathX(19) + 0.4, 1.6, 18.0], [HU.pathX(19.6) + 0.3, 1.6, 18.8], [HU.pathX(24), 1.1, 24], [HU.pathX(26), 1.1, 26], k, 50, 8), mode: SEPIA }; }];
// 4 Nie wieder arbeiten. – Schaukelstuhl auf der Veranda
SH[4] = [(k, t) => { hideAll(); const d = michael([-2.3, HU.FY + 0.02, 0.2], 0.35, { sit: true, seatH: 0.5 }, 'smug', t); const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-2.7, 0, (i ? -1 : 1) * 0.75); U.elbows[i].rotation.set(-2.1, 0, 0); }); d.rotation.x = -0.1 + Math.sin(t * 2.2) * 0.04; d.updateMatrixWorld(true);
  gu.visible = true; place(gu, [-1.6, HU.FY + 0.02, 0.45], 0.2); return { c: cam([-0.55, 1.75, 2.9], [-0.7, 1.72, 2.6], [-2.2, 1.15, 0.2], [-2.2, 1.15, 0.2], k, 44, 5), mode: TAG, draw: x => bigLabel(x, '😎 NIE WIEDER ARBEITEN', [540, 330], since(t, S(4), 0.2)) }; }];
// 5–8 Hütte, Zaun, Dusche, Klo
SH[5] = [(k, t) => { hideAll(); return { c: cam([4.5, 2.2, 8.5], [3.2, 2.0, 7.6], [0, 1.6, -3], [0, 1.8, -3], k, 50, 14), mode: TAG, draw: x => bigLabel(x, '🏠 HÜTTE', [540, 330], since(t, Ws(5, 'hütte') - 0.1, 0.2)) }; }];
SH[6] = [(k, t) => { hideAll(); return { c: cam([1.5, 1.65, 14.3], [1.3, 1.6, 13.9], [-1.2, 0.9, 11], [-1.6, 0.9, 11], k, 46, 8), mode: TAG, draw: x => bigLabel(x, '🪵 ZAUN', [540, 330], since(t, S(6), 0.2)) }; }];
SH[7] = [(k, t) => { hideAll(); return { c: cam([-5.5, 1.7, -2.9], [-5.8, 1.8, -3.3], [-8.6, 1.7, -6.9], [-8.6, 1.9, -6.9], k, 52, 7), mode: TAG, draw: x => bigLabel(x, '🚿 REGENFASS-DUSCHE', [540, 330], since(t, S(7), 0.2)) }; }];
SH[8] = [(k, t) => { hideAll(); const kd = V(8.8 - 0.39 * 0.6, 1.8, -7.6 + 0.92 * 0.6); const KL = { ...TAG, key: [0xffd8a8, 3.4, [-0.45, 0.5, 0.75]], hemi: [0xc8d4ec, 0x5a4a30, 1.2], exp: 1.35, fill: 0.3 }; return { c: cam([kd.x - 0.9, 1.7, kd.z + 2.6], [kd.x - 0.25, 1.75, kd.z + 1.0], [8.75, 1.4, -7.4], [kd.x, 1.82, kd.z - 0.2], k, 46, 5), mode: KL, draw: x => bigLabel(x, '❤️ KLO', [540, 330], since(t, Ws(8, 'herz') - 0.1, 0.2)) }; }];
// 9 Ziege, vier Hühner, Mitbewohner – Gehege, dann Schwenk zu Günthers Stamm
SH[9] = [(k, t) => { hideAll(); HU.ziege.userData.head.rotation.set(Math.sin(t * 3) * 0.15, Math.sin(t * 1.7) * 0.3, 0); HU.huehner.forEach((h, i) => { h.userData.head.rotation.x = Math.max(0, Math.sin(t * 5 + i)) * 0.6; });
    return { c: cam([3.2, 1.6, 9.8], [3.4, 1.5, 9.3], [7.0, 0.6, 4.6], [6.8, 0.6, 4.6], k, 44, 6), mode: TAG, draw: x => { bigLabel(x, '🐐 1 ZIEGE', [540, 300], since(t, Ws(9, 'ziege') - 0.1, 0.2)); bigLabel(x, '🐔 4 HÜHNER', [540, 420], since(t, Ws(9, 'hühner') - 0.25, 0.2)); } }; },
  (k, t) => { hideAll(); return { c: cam([-3.8, 1.3, 4.6], [-4.2, 1.1, 4.0], [-5.4, 0.5, 1.6], [-5.4, 0.45, 1.6], k, 42, 5), mode: TAG, draw: x => bigLabel(x, '❓ MITBEWOHNER', [540, 330], since(t, Ws(9, 'mitbewohner') - 0.1, 0.2)) }; }];
// 10 Günther. – schaut aus seinem Stamm
SH[10] = [(k, t) => { hideAll(); const up = ease(Math.min(1, k / 0.6)); place(gu, [-5.33, 0.13 - 0.25 * (1 - up), 1.6], 0.12); gu.userData.head.rotation.set(-0.1, Math.sin(t * 3) * 0.25, 0);
  return { c: cam([-5.1, 0.75, 3.1], [-5.15, 0.7, 2.8], [-5.35, 0.55, 1.7], [-5.35, 0.6, 1.7], k, 40, 3), mode: TAG, draw: x => bigLabel(x, '🦝 GÜNTHER', [540, 330], since(t, S(10), 0.15), '#ffd43b') }; }];
// 11 Günther ist ein Waschbär.
SH[11] = [(k, t) => { hideAll(); place(gu, [-1.5, 0, 3.4], 0.3 + Math.sin(t * 1.5) * 0.1); gu.userData.head.rotation.set(0, Math.sin(t * 2.4) * 0.3, Math.sin(t * 1.7) * 0.1); gu.userData.arme.forEach((a, i) => a.rotation.set(-1.1 - Math.sin(t * 6 + i) * 0.2, 0, (i ? 1 : -1) * 0.2));
  return { c: cam([-1.0, 0.55, 4.8], [-1.05, 0.52, 4.5], [-1.5, 0.36, 3.4], [-1.5, 0.37, 3.4], k, 38, 3), mode: TAG, draw: x => bigLabel(x, '🦝 WASCHBÄR', [540, 330], since(t, Ws(11, 'waschbär') - 0.1, 0.2)) }; }];
// 12 Er hat nie gefragt, ob er einziehen darf. – Günther im Bett, Michael auf dem Boden (Nacht)
SH[12] = [(k, t) => { hideAll(); HU.setInnen(true); const b = HU.INNEN.bett; place(gu, [b.x, b.y - 0.02, b.z - 0.25], 0); gu.userData.setPose('vier'); gu.rotation.set(0, Math.PI / 2, 0); gu.updateMatrixWorld(true);
  const d = michael([-0.95, HU.FY + 0.13, -2.75], 0, { lie: true }, 'sad', t); d.rotation.set(-Math.PI / 2, 0, 0); d.updateMatrixWorld(true); mi.userData.setStink(0.4);
  return { c: cam([0.6, HU.FY + 1.9, -1.4], [0.4, HU.FY + 1.8, -1.6], [-1.7, HU.FY + 0.3, -4.4], [-1.7, HU.FY + 0.35, -4.4], k, 50, 6), mode: NACHT_IN, draw: x => bigLabel(x, '💤 MICHAEL SCHLÄFT AUF DEM BODEN', [540, 330], since(t, Ws(12, 'gefragt') - 0.1, 0.25), '#cfe0ff', 'rgba(14,16,24,0.85)', 44) }; }];
// 13 Fünf Jahre Wald haben Spuren hinterlassen. – Ganzkörper, Schub nach vorn
SH[13] = [(k, t) => { hideAll(); michael(MP, 0.1, {}, 'neutral', t); return { c: cam([MP[0] + 0.2, 1.2, MP[2] + 5.2], [MP[0] + 0.1, 1.2, MP[2] + 3.4], [MP[0], 1.0, MP[2]], [MP[0], 1.05, MP[2]], k, 40, 5), mode: TAG }; }];
// 14 Bart + Nüsse – Mini-Günther stopft eine Nuss in den Bart
SH[14] = [(k, t) => { hideAll(); const d = michael(MP, 0.1, {}, 'neutral', t); onShoulder(gu2, d, 0.42, -1); gu2.rotation.y = d.rotation.y - 0.9; const ar = gu2.userData.arme[1]; ar.rotation.set(-1.6 + Math.sin(k * Math.PI) * 0.6, 0, 0.5); const hp = head(d, -0.02);
  return { c: faceCam(d, k, { d0: 2.0, d1: 1.7, sx: 0.35, ty: 0.0, tdy: -0.12 }), mode: TAG, draw: x => HUD.arrowLabel(x, s, 'BART 🌰', proj(wpos(d.userData.head, [0, -0.2, 0.2])), [760, 620], since(t, Ws(14, 'bart') - 0.05, 0.25)) }; }];
// 15 Zähne mit einem Stock
SH[15] = [(k, t) => { hideAll(); const d = michael(MP, 0.1, { drink: true }, 'grin', t); const U = d.userData; U.arms[1].rotation.set(-1.85, 0, -0.62); U.elbows[1].rotation.set(-1.9, 0.2, 0); d.updateMatrixWorld(true); const mp = wpos(U.head, [0.02, 0.085, 0.2]);
  stock.visible = true; stock.position.copy(mp); stock.rotation.set(0, d.rotation.y, Math.PI / 2 + Math.sin(t * 14) * 0.15); stock.position.x += Math.sin(t * 14) * 0.02; const hp = head(d, 0.0);
  return { c: faceCam(d, k, { d0: 1.6, d1: 1.35, sx: 0.2 }), mode: TAG, draw: x => HUD.arrowLabel(x, s, 'ZAHNBÜRSTE 🌿', proj(mp), [300, 560], since(t, Ws(15, 'stock') - 0.1, 0.25)) }; }];
// 16 Haare an Stellen … – haarige Zehen, dann Arm
SH[16] = [(k, t) => { hideAll(); const d = michael(MP, 0.1, {}, 'neutral', t); const f = wpos(d.userData.feet[0], [0, 0, 0.1]);
    return { c: cam([f.x + 0.5, 0.32, f.z + 0.75], [f.x + 0.35, 0.26, f.z + 0.6], [f.x - 0.1, 0.05, f.z], [f.x - 0.1, 0.05, f.z], k, 40, 2), mode: TAG, draw: x => HUD.arrowLabel(x, s, 'ZEHEN-HAARE 🤢', proj(f), [700, 560], since(t, Ws(16, 'haare') - 0.1, 0.25)) }; },
  (k, t) => { hideAll(); const d = michael(MP, 0.1, {}, 'neutral', t); const U = d.userData; U.arms[0].rotation.set(-1.2, 0, 0.5); U.elbows[0].rotation.set(-0.4, 0, 0); d.updateMatrixWorld(true); const a = wpos(U.elbows[0], [0, -0.1, 0]);
    return { c: cam([a.x + 0.55, a.y + 0.1, a.z + 0.6], [a.x + 0.45, a.y + 0.08, a.z + 0.5], [a.x, a.y, a.z], [a.x, a.y, a.z], k, 40, 2), mode: TAG, draw: x => HUD.arrowLabel(x, s, 'ARM-FELL', proj(a), [320, 560], since(t, Ws(16, 'sehen') - 0.2, 0.25)) }; }];
// 17 Und er riecht nach Ziege. – Ziege dreht sich weg
SH[17] = [(k, t) => { hideAll(); const d = michael([5.45, 0, 6.1], Math.PI / 2 - 0.35, {}, 'grin', t); mi.userData.setStink(1.8); const z = HU.ziege; const tk = ease(clamp((k - 0.2) / 0.6)); z.position.set(6.25 + tk * 0.5, 0, 6.1 - tk * 0.5); z.rotation.set(0, -Math.PI / 2 + tk * Math.PI * 0.9, 0); z.userData.head.rotation.set(0.3 * tk, -0.6 * (1 - tk), 0);
  return { c: cam([6.1, 1.45, 8.9], [6.1, 1.4, 8.7], [6.0, 0.8, 6.0], [6.1, 0.8, 5.95], k, 46, 4), mode: TAG, draw: x => HUD.arrowLabel(x, s, 'STINKT 🤢', proj(wpos(d.userData.torso, [0, 0.4, 0])), [300, 560], since(t, Ws(17, 'riecht') - 0.1, 0.25)) }; }];
// 18 Doch heute passiert etwas … – Abend, Hütte ruhig
SH[18] = [(k, t) => { hideAll(); HU.setInnen(true); HU.setStrahlen(false); return { c: cam([2.5, 1.6, 10.5], [2.0, 1.6, 9.0], [0, 1.6, -3], [0, 1.6, -3], k, 46, 14), mode: ABEND }; }];
// 19 Die Schublade klingelt. – Schublade wackelt und leuchtet, dann drehen beide den Kopf
SH[19] = [(k, t) => { hideAll(); HU.setInnen(true); setSchub(0, 1, t); schubLicht.intensity = 0.6 + 0.4 * Math.sin(t * 20);
    return { c: cam([KOM.x + 0.4, KOM.y + 1.2, KOM.z + 1.6], [KOM.x + 0.3, KOM.y + 1.1, KOM.z + 1.3], [KOM.x, KOM.y + 0.55, KOM.z + 0.2], [KOM.x, KOM.y + 0.58, KOM.z + 0.2], k, 44, 3), mode: NACHT_IN, draw: x => bigLabel(x, '📳 BRRRR', [540, 600], since(t, S(19), 0.15) * (Math.sin(t * 30) > -0.3 ? 1 : 0.85), '#fff') }; },
  (k, t) => { hideAll(); HU.setInnen(true); setSchub(0, 1, t); schubLicht.intensity = 0.8; const tk = ease(Math.min(1, k / 0.35)); const d = michael([0.4, HU.FY, -3.4], 0.6 - 2.6 * tk, {}, 'shock', t); d.userData.head.rotation.y = -0.3 * tk; d.updateMatrixWorld(true); onShoulder(gu2, d, 0.42, 1); gu2.userData.head.rotation.y = -0.6 * tk;
    return { c: cam([-0.9, HU.FY + 1.6, -5.2], [-0.8, HU.FY + 1.6, -5.0], [0.4, HU.FY + 1.35, -3.4], [0.4, HU.FY + 1.38, -3.4], k, 44, 4), mode: NACHT_IN }; }];
// 20 weiß nicht mehr, wie man ein Handy entsperrt – hält es verkehrt herum
SH[20] = [(k, t) => { hideAll(); HU.setInnen(true); const d = michael([0.2, HU.FY, -3.8], -0.25, {}, 'angst', t); handsPhone(d); phone.rotateZ(Math.PI + Math.sin(t * 2) * 0.3); phoneScreen('aus'); const hp = head(d, -0.05);
  return { c: faceCam(d, k, { d0: 2.2, d1: 1.9, sx: 0.4, ty: -0.05, tdy: -0.2, fov: 38 }), mode: NACHT_IN, draw: x => bigLabel(x, '🔒 ???', [540, 330], since(t, Ws(20, 'entsperrt') - 0.2, 0.2), '#fff') }; }];
// 21 Er pustet drauf.
SH[21] = [(k, t) => { hideAll(); HU.setInnen(true); const d = michael([0.2, HU.FY, -3.8], -0.25, {}, 'shock', t); handsPhone(d); phoneScreen('aus'); d.userData.setMouthOpen(0.8); const hp = head(d, 0.02);
  return { c: faceCam(d, k, { d0: 1.7, d1: 1.45, sx: -0.45, ty: 0.05, tdy: -0.1 }), mode: NACHT_IN, draw: x => { const p = proj(wpos(d.userData.head, [0, 0.07, 0.2])); if (p) { x.save(); x.strokeStyle = 'rgba(220,235,255,0.85)'; x.lineWidth = 6 * s; x.lineCap = 'round'; for (let i = 0; i < 3; i++) { const ph = (t * 2 + i * 0.33) % 1; x.globalAlpha = 1 - ph; x.beginPath(); x.arc(p[0] - 30 * s, p[1] + (60 + ph * 160) * s, (20 + ph * 40) * s, 0.4, 2.6); x.stroke(); } x.restore(); } } }; }];
// 22 Dann leckt Günther dran. – Günther (seitlich) leckt das Display, Bildschirm geht an
SH[22] = [(k, t) => { hideAll(); HU.setInnen(true); const d = michael([0.2, HU.FY, -3.8], -0.25, {}, 'shock', t); handsPhone(d); const on = k > 0.55; phoneScreen(on ? 'an' : 'aus'); phone.userData.glow.intensity = on ? 0.8 : 0;
  const pp = phone.position.clone(); const a = d.rotation.y; const side = V(Math.cos(a), 0, -Math.sin(a)); const gp = pp.clone().addScaledVector(side, 0.2); place(gu, [gp.x, pp.y - 0.53, gp.z], a - Math.PI / 2); gu.userData.arme.forEach(ar => ar.rotation.set(-1.9, 0, 0)); zunge.visible = !on; zunge.position.z = 0.14 + Math.max(0, Math.sin(t * 18)) * 0.02; gu.userData.head.rotation.x = 0.05;
  const cp = pp.clone().addScaledVector(side, -0.62).addScaledVector(V(Math.sin(a), 0, Math.cos(a)), 0.4).add(V(0, 0.04, 0));
  return { c: { pos: cp, target: pp.clone().addScaledVector(side, 0.12).add(V(0, -0.02, 0)), fov: 40, shadow: 3 }, mode: NACHT_IN, draw: x => bigLabel(x, on ? '✨ AN!' : '👅 SCHLECK', [540, 330], since(t, Ws(22, 'leckt') - 0.05, 0.15), on ? '#3ddc84' : '#ff8ac8') }; }];
// 23–26 Handy-Oberfläche: App, Profil von vor 5 Jahren, vergessen (Gesicht), Match mit Steffi
const PH = (view, o = {}) => (k, t) => { hideAll(); HU.setInnen(true); const d = michael([0.2, HU.FY, -3.8], -0.25, {}, o.face || 'shock', t); handsPhone(d); phoneScreen('an'); phone.userData.glow.intensity = 0.8; const hp = head(d, 0.0);
  return { c: faceCam(d, k, { d0: 2.3, d1: 2.15, sx: 0.3, ty: 0.0, tdy: -0.15, fov: 40 }), mode: NACHT_IN, draw: x => { dim(0.4)(x); phoneUI(x, o.k0 !== undefined ? since(t, o.k0, 0.25) : 1, view, typeof o.o === 'function' ? o.o(t, k) : (o.o || {})); } }; };
SH[23] = [PH('app')];
SH[24] = [PH('profil')];
SH[25] = [(k, t) => { hideAll(); HU.setInnen(true); const d = michael([0.2, HU.FY, -3.8], -0.25, {}, 'shock', t); handsPhone(d); phoneScreen('an'); phone.userData.glow.intensity = 0.9; const hp = head(d, 0.0);
  return { c: faceCam(d, k, { d0: 1.9, d1: 1.65, sx: 0.15, ty: 0.12, tdy: -0.04 }), mode: NACHT_IN, draw: x => bigLabel(x, '🤦 KOMPLETT VERGESSEN', [540, 330], since(t, S(25), 0.2), '#ff4d4d') }; }];
SH[26] = [PH('match', { o: (t) => ({ mk: since(t, Ws(26, 'steffi') - 0.4, 0.6) }) })];
// 27–29 Chat: Steffis Nachrichten
const STEFFI_MSGS = (t) => [{ text: 'Hey Michael 😊', k: since(t, S(27) - 0.05, 0.2) }, { text: 'Hast du Lust auf ein Date?', k: since(t, S(28) - 0.05, 0.2) }, { text: 'In 14 Tagen? 🌲', k: since(t, S(29) - 0.05, 0.2) }];
SH[27] = [PH('chat', { o: t => ({ msgs: STEFFI_MSGS(t) }), face: 'neutral' })];
SH[28] = [PH('chat', { o: t => ({ msgs: STEFFI_MSGS(t) }), face: 'shock' })];
SH[29] = [PH('chat', { o: t => ({ msgs: STEFFI_MSGS(t) }), face: 'grin' })];
// 30 Michael will Ja schreiben. – grinst, Krallen nähern sich dem Display
SH[30] = [(k, t) => { hideAll(); HU.setInnen(true); const d = michael([0.2, HU.FY, -3.8], -0.25, {}, 'grin', t); handsPhone(d); phoneScreen('an'); phone.userData.glow.intensity = 0.8; const hp = head(d, -0.05);
  return { c: faceCam(d, k, { d0: 2.3, d1: 2.0, sx: -0.35, ty: 0.05, tdy: -0.16, fov: 38 }), mode: NACHT_IN, draw: x => bigLabel(x, '👍 JA!', [540, 330], since(t, Ws(30, 'ja') - 0.05, 0.15), '#3ddc84') }; }];
// 31 Fingernägel – Krallen auf dem Display, dann die Ja-Flut
const JA = (t) => { const out = STEFFI_MSGS(1e9).map(m => ({ ...m, k: 1 })); const t0 = Ws(31, 'zwölfmal') - 0.6; for (let i = 0; i < 12; i++) out.push({ me: true, text: i % 3 === 2 ? 'jaaaa' : 'ja', k: since(t, t0 + i * 0.12, 0.08) }); return out; };
SH[31] = [(k, t) => { hideAll(); HU.setInnen(true); const d = michael([0.2, HU.FY, -3.8], -0.25, {}, 'grin', t); const m = handsPhone(d); phoneScreen('an'); phone.userData.glow.intensity = 0.8; const U = d.userData; U.elbows[1].rotation.x = -1.25 - 0.25 * Math.max(0, Math.sin(t * 16)); d.updateMatrixWorld(true);
    return { c: cam([m.x + 0.3, m.y + 0.18, m.z + 0.32], [m.x + 0.24, m.y + 0.15, m.z + 0.27], [m.x, m.y, m.z], [m.x, m.y, m.z], k, 40, 2), mode: NACHT_IN, draw: x => HUD.arrowLabel(x, s, 'KRALLEN 💅', proj(wpos(U.hands[0], [0, -0.14, 0.02])), [760, 560], since(t, Ws(31, 'fingernägel') - 0.1, 0.25)) }; },
  PH('chat', { o: t => ({ msgs: JA(t) }), face: 'shock' })];
// 32 Und ein Eichhörnchen.
SH[32] = [PH('chat', { o: t => ({ msgs: [...JA(1e9), { me: true, text: '🐿️', big: true, k: since(t, S(32) + 0.25, 0.15) }, { text: 'Haha okay 😄 Dann in 14 Tagen!', k: since(t, Ws(32, 'eichhörnchen') + 0.5, 0.2) }] }), face: 'shock' })];
// 33 Das Date ist in vierzehn Tagen. – 14 TAGE
SH[33] = [(k, t) => { hideAll(); HU.setInnen(true); const d = michael([0.2, HU.FY, -3.8], -0.25, {}, 'angst', t); handsPhone(d); phoneScreen('an'); phone.userData.glow.intensity = 0.8; const hp = head(d, 0.0);
  return { c: faceCam(d, k, { d0: 2.3, d1: 1.85, sx: 0.3, ty: 0.12, tdy: -0.05 }), mode: NACHT_IN, draw: x => bigLabel(x, '📅 DATE IN 14 TAGEN', [540, 330], since(t, Ws(33, 'vierzehn') - 0.15, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 58) }; }];
// 34 seit fünf Jahren keinen Menschen gesehen – allein im Hof (Abend), Kamera zieht hoch + Regler
SH[34] = [(k, t) => { hideAll(); HU.setStrahlen(false); HU.setInnen(true); const d = michael([0, 0, 5.2], 0, {}, 'sad', t); onShoulder(gu2, d, 0.42, -1);
  return { c: cam([0.3, 1.5, 8.2], [1.5, 7.5, 14.5], [0, 1.1, 5.2], [0, 0.6, 4.2], k, 44, 14), mode: ABEND, draw: x => HUD.chadMeter(x, s, 0, 3, since(t, S(34) + 0.4, 2.4), { titel: 'STAND HEUTE', links: 'WALDSCHRAT', rechts: 'GENTLEMAN', emos: ['🦨', '🌲', '🙂', '🎩'], y: 560 }) }; }];
// 35 Ihr entscheidet … – Michael schaut in die Kamera
SH[35] = [(k, t) => { hideAll(); const d = michael(MP, 0.0, {}, 'grin', t); onShoulder(gu2, d, 0.42, -1); const hp = head(d, 0.0);
  return { c: faceCam(d, k, { d0: 2.6, d1: 2.15, sx: 0.0, ty: 0.1, tdy: -0.12, fov: 38 }), mode: TAG, draw: x => bigLabel(x, '🗳️ IHR ENTSCHEIDET', [540, 330], since(t, S(35), 0.2)) }; }];
// 36–38 Abstimmung BART / ZÄHNE mit Hervorhebung (36: A hell, 37: B hell, 38: beide)
const vL = makeMichael(), vR = makeMichael(); const VS = voteSet(vL, vR, ['#6a4a2a', '#2a7a9a']);
const guV = makeGuenther(); VS.g.add(guV); guV.userData.setFace = () => {};
const stockV = stock.clone(); stockV.visible = true; stockV.position.set(0.0, 0.085, 0.2); stockV.rotation.set(0, 0, Math.PI / 2); stockV.scale.setScalar(1.6); vR.userData.head.add(stockV);
const VOPTS = [{ wort: 'BART', zeile: 'Günther muss ausziehen.' }, { wort: 'ZÄHNE', zeile: 'Tschüss, Stock.' }];
const voteF = (p0, p1, modeOf) => (k, t) => { hideAll(); HU.root.visible = false; VS.g.updateMatrixWorld(true); [vL, vR].forEach((d, i) => { d.userData.update(t + i); }); const [mode, t0] = modeOf(t);
  const aL = mode === 1 ? since(t, t0, 0.2) : 0, aR = mode === 0 ? since(t, t0, 0.2) : 0; vL.scale.setScalar(mode === 0 ? 1.05 : 1); vR.scale.setScalar(mode === 1 ? 1.05 : 1); vL.userData.setFace(mode === 1 ? 'neutral' : 'grin'); vR.userData.setFace(mode === 0 ? 'neutral' : 'grin');
  pose(vR, { drink: true }); vR.userData.arms[1].rotation.set(-1.85, 0, -0.62); vR.userData.elbows[1].rotation.set(-1.9, 0.2, 0); vR.updateMatrixWorld(true); stockV.rotation.set(0, 0, Math.PI / 2 + Math.sin(t * 14) * 0.15); stockV.position.x = Math.sin(t * 14) * 0.02;
  guV.position.set(-1.05, 0, 0.75); guV.rotation.y = 0.5; guV.scale.setScalar(1.15); guV.userData.head.rotation.set(-0.25, -0.3, 0); guV.visible = true;
  return { c: cam(p0, p1, [-300, 1.1, 0], [-300, 1.1, 0], k, 33, 3), mode: STUDIO, noCap: false, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, titel: 'ABSTIMMUNG', unter: 'MICHAEL MACHT, WAS IHR WÄHLT →' }); VSD(0, aL)(x); VSD(1, aR)(x); } }; };
SH[36] = [voteF([-300, 2.0, 8.4], [-300, 2.0, 8.1], t => t < Ws(36, 'bart') - 0.1 ? [2, 0] : [0, Ws(36, 'bart') - 0.1])];
SH[37] = [voteF([-300, 2.0, 8.1], [-300, 2.0, 7.8], () => [1, S(37) - 0.04])];
SH[38] = [voteF([-300, 2.0, 7.8], [-300, 2.0, 7.5], () => [2, 0])];

K.finish(SH, { KEY: { michael: 'gelb', wald: 'gruen', fünf: 'gelb', '5': 'gelb', job: 'rot', gekündigt: 'rot', schublade: 'lila', arbeiten: 'rot', hütte: 'gelb', zaun: 'gelb', dusche: 'blau', regenfass: 'blau', klo: 'gelb', herz: 'rot', ziege: 'gelb', '4': 'gelb', hühner: 'gelb', mitbewohner: 'lila',
    günther: 'gelb', waschbär: 'gelb', spuren: 'rot', bart: 'rot', nüsse: 'gelb', zähne: 'rot', stock: 'rot', haare: 'rot', riecht: 'rot', heute: 'gelb', klingelt: 'gelb', handy: 'lila', pustet: 'blau', leckt: 'pink', 'dating-app': 'pink', vergessen: 'rot', steffi: 'pink', date: 'pink', '14': 'gelb', tagen: 'gelb',
    ja: 'gruen', fingernägel: 'rot', '12-mal': 'rot', eichhörnchen: 'gelb', menschen: 'rot', entscheidet: 'gruen', wort: 'gelb' },
  NUM: { vierzehn: '14', fünf: '5', vier: '4', zwölfmal: '12-mal' }, CAPY: { 36: 0.33, 37: 0.33, 38: 0.33 } });
