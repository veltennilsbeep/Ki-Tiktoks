// Staffel 3 „Michael, der Waldmann“ – Folge 8 (Tag 8): HANDY (Verlierer Abstimmung 4, Vorlauf → Option B). Skript f8/SKRIPT.md, Timing f8/plan/timeline.json (42 Sätze, 62,4 s).
// Stand vorher (nach F7): rot kariertes Holzfällerhemd, Jeans, Sneaker, kurzer Seitenscheitel, gestutzter Vollbart, weiße Zähne, Handy-Akku leer seit 2021.
// Ergebnis: Handy geladen (Solar-Powerbank, bezahlt mit 20 Eiern), kann schreiben, erstes Selfie an Steffi verschickt – Steffi: „Süßer Waschbär 😍 Und du auch“.
// Orte: helle Ecke in der Hütte (Hook), Hütte innen (Tisch mit Kartoffel-Akku), Hof/Feuerstelle (Tippen, Selfies), Dorfplatz (src/markt.js) mit Technik-Stand, Abstimmungs-Studio (x = −300).
// Hinweis: erzeugt aus src/video_f8.tpl.js (Bausteine aus video_f5.js + Ecke aus video_f6.tpl.js) → python3 f8/baue_js.py
import { initSerie3 } from './serie3.js';
import { MICHAEL_TAG0 } from './figuren.js';
import { stump } from './huette.js';
import { buildMarkt, MARKT_L, keule, kartoffel, korb, schildTex, stand, stripes } from './markt.js';
import { makeMann } from './dorfleute.js';
import { westeAus } from './fell.js';
import { karoTex } from './mall.js';
const K = await initSerie3(8);
const { THREE, E, W, H, s, V, ease, clamp, HU, HL, person, prop, onHide, hideAll, place, proj, wpos, cam, S, Ws, since, head, dim, bigLabel, voteSet, VSD, STUDIO, HUD, M, box, cyl, sphere, makeMichael, makeSteffi, makeGuenther, pose } = K;

// ---------- Licht ----------
const TAG = HL.TAG, ABEND = HL.ABEND, MT = MARKT_L.TAG;
const NACHT_IN = { ...HL.NACHT, hemi: [0x6a78c0, 0x2a2430, 1.0], exp: 1.25, fogD: 0.004, vig: 0.3 };
const ECKE_L = { ...HL.INNEN, exp: 1.18, hemi: [0xfff4e6, 0x9a7a58, 1.15], fill: 0.5, vig: 0.18, sat: 1.05 };
const INNEN_L = { ...HL.INNEN, exp: 1.22, hemi: [0xfff0dc, 0x8a6a48, 1.2], fill: 0.5, vig: 0.2 };

// ---------- Welt ----------
const MK = buildMarkt(E); MK.root.visible = false; MK.stand.michael.visible = false;
const markt = () => { HU.root.visible = false; MK.root.visible = true; };
const MW = (x, y, z) => MK.W(x, y, z);
// Technik-Stand am Platz (dort, wo in Folge 5 Michaels Wald-Waren standen)
const TECH = (() => { const g = stand(2.6, stripes('#2a6ad0', '#f4ecdc'), (g, top) => {
    const dk = M({ color: 0x24262c, roughness: 0.4, metalness: 0.3 }); for (let i = 0; i < 6; i++) { const b = box(0.09, 0.02, 0.16, dk, -1.0 + i * 0.16, top + 0.04, -0.25); g.add(b); const p = box(0.08, 0.002, 0.14, M({ color: 0x1a3a7a, roughness: 0.2, metalness: 0.6 }), -1.0 + i * 0.16, top + 0.051, -0.25); g.add(p); }
    for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 6, 20), M({ color: i % 2 ? 0xf4f4f0 : 0x2a2a2e, roughness: 0.5 })); r.rotation.x = Math.PI / 2; r.position.set(0.15 + i * 0.17, top + 0.04, -0.3); g.add(r); }
    for (let i = 0; i < 4; i++) { const h = box(0.075, 0.15, 0.01, M({ color: [0x1a1a22, 0xe8e4e0, 0x3a5a8a, 0x1a1a22][i], roughness: 0.3, metalness: 0.4 }), 0.35 + i * 0.2, top + 0.1, 0.15); h.rotation.x = -0.35; g.add(h); }
    for (let i = 0; i < 3; i++) { const sc = schildTex(['15 €', '5 €', '29 €'][i], { w: 256, h: 128, bg: '#f4ecdc', fg: '#1a3a7a', size: 60 }); const sp = box(0.2, 0.1, 0.01, new THREE.MeshStandardMaterial({ map: sc }), -0.6 + i * 0.75, top + 0.16, 0.35); sp.rotation.x = -0.4; g.add(sp); } },
  { ruecken: true, schild: schildTex('HANDY & TECHNIK', { bg: '#e8eef8', fg: '#1a3a7a', holz: true, size: 120 }) });
  g.position.set(0, 0, 2.2); MK.root.add(g); return g; })();
const TOP = TECH.userData.top;
const TL = (x, y, z) => MW(x, y, 2.2 + z);   // lokal am Stand: Front nach +z

// ---------- Figuren ----------
const ST5 = { ...MICHAEL_TAG0, stink: 0, fliegen: 0, dreck: 0, haarFett: 0, bauchhaare: 0, rueckenhaare: 0 };
const VST6 = { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false, haare: 'scheitel', bartKurz: 1 };
// Outfit wie nach Folge 7: Jeans, rot kariertes Holzfällerhemd (Weste in Rente), Sneaker
function outfit() { const st = { ...ST5, hose: 'jeans', oberteil: 'hemd', shirtFarbe: '#b8262a', schuhe: 'sneaker' };
  const d = makeMichael(st, VST6); const U = d.userData; U.setBartGlanz?.(1); U.setStink(0);
  const kt = karoTex('#b8262a', '#241414', 8); kt.repeat.set(3, 2); U.shirtMat.map = kt; U.shirtMat.color.set(0xffffff); U.shirtMat.needsUpdate = true; westeAus(d);
  d.traverse(m => { if (!m.isMesh || !m.material?.color) return; const hx = m.material.color.getHex(); if (hx === 0xa8905a) m.visible = false; if (hx === 0xf4f7fb) { m.material = m.material.clone(); m.material.color.set(0x7a1a1c); } });
  return d; }
const mi = person(outfit());
const haarFuss = (d) => { for (const f of d.userData.feet) { const hm = M({ color: 0x2a1a10 }); for (let i = 0; i < 14; i++) { const h = cyl(0.0012, 0.0012, 0.022, hm, (i % 5 - 2) * 0.018, 0.012, 0.13 + Math.floor(i / 5) * 0.03, 3); h.rotation.set(0.6 + (i % 3) * 0.3, 0, (i % 2 ? 1 : -1) * 0.4); f.add(h); } } };
const miW = person(makeMichael()); miW.userData.setStink(1.4); haarFuss(miW);   // Rückblende (Tag 0)
const st = person(makeSteffi());
const gu = makeGuenther(); person(gu); gu.userData.setFace = () => {};
const vk = person(makeMann({ shirtFarbe: '#2a5ab0', oberteil: 'hoodie', hose: 'jeans', frisur: 'mittelscheitel', haarFarbe: 0x3a2416, bauch: 0.3 }));   // Verkäufer Technik-Stand
const p1 = person(makeMann({ shirtFarbe: '#3a6a4a', oberteil: 'hoodie', hose: 'jeans', haarFarbe: 0x8a8680 }));

// ---------- Requisiten ----------
const M2 = (c, o = {}) => M({ color: c, ...o });
// Kartoffel-Akku: 8 Kartoffeln auf einem Brett, je ein Kupfer- und ein Zinknagel, Drähte von Kartoffel zu Kartoffel, letzter Draht zum Handy
const AKKU = (() => { const g = new THREE.Group(); const br = box(0.62, 0.025, 0.32, M2(0xb88a58, { roughness: 0.8 }), 0, 0.0125, 0); g.add(br);
  const cu = M2(0xd07a3a, { metalness: 0.9, roughness: 0.3 }), zn = M2(0xb8bcc4, { metalness: 0.9, roughness: 0.3 }), dr = M2(0xc8342a, { roughness: 0.5 }); const K8 = [], N = [];
  for (let i = 0; i < 8; i++) { const row = Math.floor(i / 4), c = row ? 3 - (i % 4) : i % 4; const x = -0.22 + c * 0.13, z = -0.07 + row * 0.14; const k = kartoffel(); k.position.set(x, 0.06, z); k.rotation.y = i * 1.7; k.scale.setScalar(1.15); g.add(k);
    const a = cyl(0.0035, 0.0035, 0.07, cu, x - 0.022, 0.1, z, 6), b = cyl(0.0035, 0.0035, 0.07, zn, x + 0.022, 0.1, z, 6); a.rotation.z = 0.2; b.rotation.z = -0.2; g.add(a, b); K8.push([k, a, b]); N.push([V(x - 0.03, 0.135, z), V(x + 0.03, 0.135, z)]); }
  const wires = []; for (let i = 0; i < 7; i++) { const p0 = N[i][1], p1 = N[i + 1][0]; const mid = p0.clone().lerp(p1, 0.5).add(V(0, 0.05, 0)); const tg = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p0, mid, p1), 12, 0.0025, 5, false); const w = new THREE.Mesh(tg, i % 2 ? dr : M2(0x2a2a2e)); g.add(w); wires.push(w); }
  const end = N[0][0], ph = V(0.44, 0.02, -0.02); const tl = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CubicBezierCurve3(end, end.clone().add(V(-0.05, 0.06, -0.1)), ph.clone().add(V(-0.1, 0.05, -0.1)), ph), 20, 0.0025, 5, false), dr); g.add(tl);
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  g.userData.setRest = (n) => K8.forEach((q, i) => { const on = i < n; q.forEach(o => o.visible = on); if (i < 7) wires[i].visible = i < n - 1; }); g.userData.PH = ph; return g; })();
E.scene.add(AKKU); prop(AKKU);
const TISCH = V(-1.4, HU.FY + 0.8, -2.4);
// Solar-Powerbank (dunkles Gehäuse, Solarzelle oben, grüne LED)
const PB = (() => { const g = new THREE.Group(); g.add(box(0.085, 0.022, 0.16, M2(0x2a2d34, { roughness: 0.45, metalness: 0.3 }), 0, 0, 0, 0.008));
  const c = document.createElement('canvas'); c.width = 128; c.height = 240; const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 128, 240); gr.addColorStop(0, '#1e3c8a'); gr.addColorStop(1, '#0e1e4a'); x.fillStyle = gr; x.fillRect(0, 0, 128, 240);
  x.strokeStyle = 'rgba(180,210,255,0.55)'; x.lineWidth = 2; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 240); x.stroke(); } for (let j = 1; j < 6; j++) { x.beginPath(); x.moveTo(0, j * 40); x.lineTo(128, j * 40); x.stroke(); } x.fillStyle = 'rgba(255,255,255,0.18)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(70, 0); x.lineTo(0, 110); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const pn = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.145), new THREE.MeshStandardMaterial({ map: t, roughness: 0.15, metalness: 0.5 })); pn.rotation.x = -Math.PI / 2; pn.position.y = 0.0115; g.add(pn);
  const led = sphere(0.004, new THREE.MeshBasicMaterial({ color: 0x3ddc84 }), 0.03, 0.006, 0.08, 8); g.add(led); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
E.scene.add(PB); prop(PB);
const kabel = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CubicBezierCurve3(V(0, 0, 0), V(0, -0.06, 0.05), V(0.1, -0.06, 0.08), V(0.12, 0, 0.1)), 20, 0.003, 5, false), M2(0xf4f4f0, { roughness: 0.5 })); E.scene.add(kabel); prop(kabel);
const eierKorb = korb(0, 1); { for (let i = 0; i < 20; i++) { const r = 0.1 * Math.sqrt((i + 0.5) / 20), a = i * 2.4; const e = sphere(0.028, M2(i % 3 ? 0xf4ead8 : 0xc89a6a, { roughness: 0.55 }), Math.cos(a) * r, 0.13 + (i % 4) * 0.012 + (i > 12 ? 0.03 : 0), Math.sin(a) * r, 12); e.scale.y = 1.3; eierKorb.add(e); } } E.scene.add(eierKorb); prop(eierKorb);
const kl = keule(); E.scene.add(kl); prop(kl); kl.scale.setScalar(1.1);
const hammer = (() => { const g = new THREE.Group(); g.add(cyl(0.016, 0.018, 0.34, M2(0xc89a5a, { roughness: 0.6 }), 0, 0, 0, 10)); g.add(box(0.15, 0.05, 0.05, M2(0x3a3e44, { metalness: 0.8, roughness: 0.3 }), 0, 0.17, 0, 0.01)); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
const besteck = (() => { const g = new THREE.Group(); const sm = M2(0xd8dce0, { metalness: 0.9, roughness: 0.2 }); g.add(box(0.016, 0.2, 0.006, sm, -0.03, 0, 0)); for (let i = 0; i < 4; i++) g.add(box(0.003, 0.05, 0.004, sm, -0.037 + i * 0.005, 0.12, 0)); g.add(box(0.016, 0.2, 0.004, sm, 0.03, 0, 0)); g.add(box(0.02, 0.08, 0.003, sm, 0.03, 0.13, 0)); return g; })();
// Handy (Rückblende, alle Handy-Szenen) + Kommode mit Schublade (wie Folge 0–7)
const phone = (() => { const g = new THREE.Group(); const c = document.createElement('canvas'); c.width = 270; c.height = 560; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  g.add(box(0.075, 0.155, 0.01, M({ color: 0x1a1a22, roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0.008)); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.142), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scr.position.z = 0.0056; g.add(scr);
  const glow = new THREE.PointLight(0xb8d0ff, 0, 1.4, 2); glow.position.set(0, 0, 0.12); g.add(glow); g.userData = { c, x: c.getContext('2d'), t, glow }; return g; })();
E.scene.add(phone); prop(phone);
function phoneScreen(mode) { const x = phone.userData.x; if (phone.userData.mode === mode) return; phone.userData.mode = mode;
  if (mode === 'dating') { x.fillStyle = '#120d16'; x.fillRect(0, 0, 270, 560); x.fillStyle = '#fff'; x.font = 'bold 26px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('09:41', 135, 40);
    const g = x.createLinearGradient(60, 160, 210, 330); g.addColorStop(0, '#ff8a3d'); g.addColorStop(1, '#ff2d6f'); x.fillStyle = g; x.beginPath(); x.roundRect(60, 165, 150, 150, 36); x.fill();
    x.fillStyle = '#ffd23d'; for (const [fx, fh] of [[105, 46], [135, 62], [165, 46]]) { x.beginPath(); x.moveTo(fx - 14, 236); x.quadraticCurveTo(fx - 16, 236 - fh * 0.6, fx, 236 - fh); x.quadraticCurveTo(fx + 16, 236 - fh * 0.6, fx + 14, 236); x.fill(); }
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(135, 292); x.bezierCurveTo(85, 258, 92, 214, 118, 214); x.bezierCurveTo(128, 214, 133, 221, 135, 228); x.bezierCurveTo(137, 221, 142, 214, 152, 214); x.bezierCurveTo(178, 214, 185, 258, 135, 292); x.fill();
    x.font = 'bold 30px Poppins'; x.fillText('Flammy', 135, 360); x.fillStyle = '#ff5a7a'; x.beginPath(); x.roundRect(40, 400, 190, 70, 20); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 24px Poppins'; x.fillText('1 neues Match 🔥', 135, 435); }
  if (mode === 'chat') { x.fillStyle = '#f4eef2'; x.fillRect(0, 0, 270, 560); x.fillStyle = '#ff6a8a'; x.fillRect(0, 0, 270, 90); x.fillStyle = '#fff'; x.font = 'bold 26px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Steffi', 135, 55);
    x.textAlign = 'left'; for (let i = 0; i < 3; i++) { x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(16, 120 + i * 80, 200 - i * 20, 56, 18); x.fill(); x.fillStyle = '#c8c0c4'; x.fillRect(32, 140 + i * 80, 150 - i * 30, 14); } }
  phone.userData.t.needsUpdate = true; }
phoneScreen('dating');
const KOM = V(-0.7, HU.FY, -5.82); const schub = new THREE.Group();
{ const km = M({ color: 0x6a4a2e, roughness: 0.8 }); const g = new THREE.Group(); g.position.copy(KOM); E.scene.add(g); g.add(box(0.9, 0.78, 0.45, km, 0, 0.39, 0)); g.add(box(0.94, 0.04, 0.48, M({ color: 0x5a3c22 }), 0, 0.8, 0));
  g.add(box(0.84, 0.3, 0.02, M({ color: 0x5a3c22 }), 0, 0.2, 0.226)); g.add(sphere(0.022, M({ color: 0x2a2a2a, metalness: 0.6 }), 0, 0.2, 0.245, 10));
  schub.position.set(0, 0.58, 0); g.add(schub); schub.add(box(0.84, 0.3, 0.02, M({ color: 0x5a3c22 }), 0, 0, 0.226), sphere(0.022, M({ color: 0x2a2a2a, metalness: 0.6 }), 0, 0, 0.245, 10)); schub.add(box(0.8, 0.02, 0.42, km, 0, -0.13, 0.02)); for (const sx of [-0.4, 0.4]) schub.add(box(0.02, 0.24, 0.42, km, sx, -0.02, 0.02)); schub.add(box(0.8, 0.24, 0.02, km, 0, -0.02, -0.19));
  g.add(cyl(0.06, 0.05, 0.12, M({ color: 0xc8b890, roughness: 0.6 }), 0.3, 0.86, -0.05, 12)); g.add(sphere(0.05, M({ color: 0xe8e0c8 }), -0.25, 0.85, 0, 10)); }
{ const kr = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 18), M({ color: 0x8a1e24, roughness: 0.5 })); kr.rotation.x = Math.PI / 2; kr.scale.z = 0.4; kr.position.set(0.24, -0.112, -0.05); schub.add(kr);
  for (let i = 0; i < 3; i++) { const vk = box(0.085, 0.002, 0.05, M({ color: 0xb8b2a6 }), 0.25, -0.118 + i * 0.002, 0.1); vk.rotation.y = i * 0.2; schub.add(vk); }
  const st2 = cyl(0.006, 0.006, 0.14, M({ color: 0x2a3a8a, roughness: 0.4 }), -0.25, -0.112, 0.08, 8); st2.rotation.set(Math.PI / 2, 0, 0.4); schub.add(st2); for (let i = 0; i < 2; i++) schub.add(box(0.03, 0.004, 0.012, M({ color: 0xb8a878, metalness: 0.7, roughness: 0.3 }), -0.2 + i * 0.03, -0.116, -0.1)); }
const schubLicht = new THREE.PointLight(0xb8d0ff, 0, 1.5, 2); schubLicht.position.set(0, 0.1, 0.1); schub.add(schubLicht);
function setSchub(open, shake = 0, t = 0) { schub.position.z = open * 0.34; schub.position.x = shake ? Math.sin(t * 90) * 0.006 * shake : 0; schub.rotation.z = shake ? Math.sin(t * 70) * 0.012 * shake : 0; }

function phoneSet(mode, n = 0) { const x = phone.userData.x; const key = mode + ':' + n; if (phone.userData.mode === key) return; phone.userData.mode = key; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (mode === 'aus') { x.fillStyle = '#050506'; x.fillRect(0, 0, 270, 560); x.fillStyle = 'rgba(255,255,255,0.06)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(120, 0); x.lineTo(0, 200); x.fill(); }
  if (mode === 'leer') { x.fillStyle = '#050506'; x.fillRect(0, 0, 270, 560); x.strokeStyle = '#ff3b30'; x.lineWidth = 10; x.strokeRect(75, 235, 110, 60); x.fillStyle = '#ff3b30'; x.fillRect(185, 250, 14, 30); x.fillRect(84, 244, 14, 42); x.font = 'bold 34px Poppins'; x.fillText('0 %', 135, 350); }
  if (mode === 'an') { const g = x.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#3a7ad8'); g.addColorStop(1, '#8a4ad8'); x.fillStyle = g; x.fillRect(0, 0, 270, 560); x.fillStyle = '#fff'; x.font = 'bold 46px Poppins'; x.fillText('09:41', 135, 150); x.font = 'bold 26px Poppins'; x.fillText('🔋 1 %', 135, 210); x.font = 'bold 22px Poppins'; x.fillText(n > 0 ? String(n) : '', 135, 420); }
  if (mode === 'laden') { x.fillStyle = '#0c1016'; x.fillRect(0, 0, 270, 560); x.strokeStyle = '#3ddc84'; x.lineWidth = 10; x.strokeRect(75, 235, 110, 60); x.fillStyle = '#3ddc84'; x.fillRect(185, 250, 14, 30); x.fillRect(84, 244, 92 * n, 42); x.font = 'bold 34px Poppins'; x.fillStyle = '#fff'; x.fillText('⚡ ' + Math.round(n * 100) + ' %', 135, 350); }
  if (mode === 'kamera') { x.fillStyle = '#2a3a2a'; x.fillRect(0, 0, 270, 560); x.fillStyle = '#fff'; x.beginPath(); x.arc(135, 500, 30, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.strokeRect(20, 60, 230, 380); }
  phone.userData.t.needsUpdate = true; }
onHide.push(() => { HU.root.visible = true; MK.root.visible = false; HU.huehner.forEach((h, i) => { h.visible = true; h.position.copy(HUEHN0[i][0]); h.rotation.y = HUEHN0[i][1]; }); setSchub(0); schubLicht.intensity = 0; phone.userData.glow.intensity = 0; hocker.visible = false; ECKE.visible = false; ECKE.userData.lampe.intensity = 0;
  phoneScreen('dating'); AKKU.userData.setRest(8); phone.scale.setScalar(1);
  for (const d of [mi, vk, p1]) { const U = d.userData; U.head.rotation.set(0, 0, 0); U.setMouthOpen(0); }
  gu.userData.setPose('sitz'); gu.userData.head.rotation.set(0, 0, 0); gu.userData.arme.forEach((a, i) => a.rotation.set(-0.7, 0, (i ? 1 : -1) * 0.15)); gu.userData.body.position.set(0, 0, 0); gu.userData.body.rotation.set(0, 0, 0); gu.userData.body.scale.set(1, 1, 1); });
const HUEHN0 = HU.huehner.map(h => [h.position.clone(), h.rotation.y]);
// ---------- Saubere Ecke in der Hütte (Hook vor hellem, ordentlichem Hintergrund – Nils 31.12.) ----------
const ECKE = (() => { const g = new THREE.Group(); const FYh = HU.FY; g.position.set(3.28, FYh, -2.45); E.scene.add(g);
  const kc = document.createElement('canvas'); kc.width = 512; kc.height = 512; { const x = kc.getContext('2d'); x.fillStyle = '#efe7da'; x.fillRect(0, 0, 512, 512); let sd = 5; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '180,160,130' : '255,255,250'},${0.05 + r() * 0.06})`; const w = 8 + r() * 40; x.fillRect(r() * 512, r() * 512, w, w * 0.4); } }
  const kt = new THREE.CanvasTexture(kc); kt.colorSpace = THREE.SRGBColorSpace; kt.wrapS = kt.wrapT = THREE.RepeatWrapping; kt.repeat.set(2, 2);
  const wand = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.3), new THREE.MeshStandardMaterial({ map: kt, roughness: 0.95 })); wand.rotation.y = -Math.PI / 2; wand.position.set(0, 1.15, 0); wand.receiveShadow = true; g.add(wand);
  const leiste = M({ color: 0xb8865a, roughness: 0.6 }); g.add(box(0.03, 0.08, 2.9, leiste, -0.015, 0.04, 0)); g.add(box(0.03, 0.05, 2.9, leiste, -0.015, 2.28, 0));
  const tc = document.createElement('canvas'); tc.width = 256; tc.height = 128; { const x = tc.getContext('2d'); const cols = ['#c9584a', '#f1e3c8', '#3d6a8a', '#f1e3c8']; for (let i = 0; i < 16; i++) { x.fillStyle = cols[i % 4]; x.fillRect(i * 16, 0, 16, 128); } x.strokeStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 128; i += 4) { x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); } }
  const tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.SRGBColorSpace; const tep = box(1.5, 0.012, 2.2, new THREE.MeshStandardMaterial({ map: tt, roughness: 1 }), -0.95, 0.008, 0, 0.004); g.add(tep);
  const holzH = M({ color: 0xc49a6a, roughness: 0.55 }); for (const y of [1.35, 1.75]) g.add(box(0.26, 0.035, 1.0, holzH, -0.14, y, -0.75));
  const tuch = [0xf4f0e6, 0x9cc0d8, 0xe8c8a0]; for (let i = 0; i < 3; i++) g.add(box(0.2, 0.05, 0.3, M({ color: tuch[i], roughness: 0.9 }), -0.14, 1.395 + i * 0.05, -1.0));
  const buch = [0x8a3a3a, 0x2f5a7a, 0x3a6a3a, 0xc8a040, 0x6a4a8a]; for (let i = 0; i < 5; i++) { const b = box(0.18, 0.22 - (i % 2) * 0.03, 0.04, M({ color: buch[i], roughness: 0.6 }), -0.14, 1.88 - (i % 2) * 0.015, -0.55 + i * 0.05); g.add(b); }
  const vase = cyl(0.05, 0.04, 0.16, new THREE.MeshStandardMaterial({ color: 0xbfe0e8, roughness: 0.1, transparent: true, opacity: 0.7 }), -0.14, 1.45, -0.5, 14); g.add(vase);
  for (let i = 0; i < 5; i++) { const st2 = cyl(0.004, 0.004, 0.2, M({ color: 0x4a7a3a }), -0.14 + Math.cos(i * 1.3) * 0.02, 1.6, -0.5 + Math.sin(i * 1.3) * 0.02, 4); g.add(st2); g.add(sphere(0.022, M({ color: [0xf0c040, 0xf6f2ea, 0xe86a8a][i % 3], roughness: 0.6 }), -0.14 + Math.cos(i * 1.3) * 0.04, 1.72, -0.5 + Math.sin(i * 1.3) * 0.04, 8)); }
  const sp = new THREE.Mesh(new THREE.CircleGeometry(0.24, 32), new THREE.MeshStandardMaterial({ color: 0xcfe0ea, metalness: 0.9, roughness: 0.08 })); sp.rotation.y = -Math.PI / 2; sp.position.set(-0.02, 1.62, 0.55); g.add(sp);
  const rr = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.02, 8, 32), holzH); rr.rotation.y = -Math.PI / 2; rr.position.copy(sp.position); g.add(rr);
  const bc = document.createElement('canvas'); bc.width = 128; bc.height = 160; { const x = bc.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, '#bfe0f0'); gr.addColorStop(1, '#f6efe0'); x.fillStyle = gr; x.fillRect(0, 0, 128, 160); x.fillStyle = '#5a8a5a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(10 + i * 20, 130); x.lineTo(20 + i * 20, 60 + (i % 3) * 12); x.lineTo(30 + i * 20, 130); x.fill(); } }
  const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; const bild = box(0.02, 0.4, 0.32, [holzH, holzH, holzH, holzH, holzH, holzH], -0.02, 1.25, 1.0); g.add(bild); const bp = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.34), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.8 })); bp.rotation.y = -Math.PI / 2; bp.position.set(-0.035, 1.25, 1.0); g.add(bp);
  const tp = cyl(0.14, 0.11, 0.26, M({ color: 0xd8c8b0, roughness: 0.7 }), -0.3, 0.13, 1.15, 16); g.add(tp); for (let i = 0; i < 9; i++) { const bl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), M({ color: 0x4a8a4a, roughness: 0.6 })); bl.scale.set(0.45, 1.3, 0.2); bl.position.set(-0.3 + Math.cos(i * 0.7) * 0.07, 0.42 + (i % 3) * 0.07, 1.15 + Math.sin(i * 0.7) * 0.07); bl.rotation.set(Math.sin(i) * 0.4, i * 0.7, Math.cos(i) * 0.4); g.add(bl); }
  const lampe = new THREE.PointLight(0xffe2b8, 0, 4.5, 1.6); lampe.position.set(-1.3, 2.0, 0.2); g.add(lampe); g.userData.lampe = lampe;
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); wand.castShadow = false; g.visible = false; return g; })();
prop(ECKE);
const ECKE_P = [2.45, HU.FY, -2.4], ECKE_RY = -Math.PI / 2;
const inEcke = (d, face, t, ps = {}) => { HU.setInnen(true); ECKE.visible = true; ECKE.userData.lampe.intensity = 2.4; return place(d, ECKE_P, ECKE_RY, ps, face, t); };
const eckeCam = (k, o = {}) => { const b = V(...ECKE_P); const y = HU.FY + (o.y ?? 1.25), dd0 = o.d0 ?? 3.0, dd1 = o.d1 ?? 2.6, sx = o.sx ?? 0.15; const at = (dd) => V(b.x - dd, HU.FY + (o.ch ?? (o.y ?? 1.25) + 0.15), b.z - sx); return { pos: at(dd0).lerp(at(dd1), ease(k)), target: V(b.x, y, b.z), fov: o.fov ?? 42, shadow: 4 }; };

// Feuerstelle (Sitz auf dem Baumstumpf wie Folge 4/6/7)
const SITZ = [-4.05, 0, 3.75], SITZ_RY = 0.1; const hocker = stump(0.24, 0.42, SITZ[0], 0, SITZ[2] - 0.08); E.scene.add(hocker); prop(hocker);
const amFeuer = (d, face, t, feuer = true) => { hocker.visible = true; HU.setFeuer(feuer); return place(d, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, face, t); };

// ---------- Hilfsfunktionen ----------
function faceCam(d, k, o = {}) { const ty = o.ty ?? 0.1, d0 = o.d0 ?? 1.9, d1 = o.d1 ?? 1.55, sx = o.sx ?? 0.25, dy = o.dy ?? 0.04; const tg = head(d, ty); const a = d.rotation.y + (o.ang ?? 0);
  const at = (dist) => V(tg.x + Math.sin(a) * dist + Math.cos(a) * sx, tg.y + dy, tg.z + Math.cos(a) * dist - Math.sin(a) * sx);
  const p = at(d0).lerp(at(d1), ease(k)); return { pos: p, target: tg.clone().add(V(0, o.tdy ?? -0.06, 0)), fov: o.fov ?? 34, shadow: 3 }; }
function frontCam(d, k, o = {}) { const a = d.rotation.y + (o.ang ?? 0); const b = d.position; const y = o.y ?? 1.1, d0 = o.d0 ?? 3.2, d1 = o.d1 ?? 2.8, sx = o.sx ?? 0.2, ch = o.ch ?? y + 0.15;
  const at = (dist) => V(b.x + Math.sin(a) * dist + Math.cos(a) * sx, ch, b.z + Math.cos(a) * dist - Math.sin(a) * sx); return { pos: at(d0).lerp(at(d1), ease(k)), target: V(b.x + (o.tx ?? 0), y, b.z), fov: o.fov ?? 42, shadow: o.shadow ?? 4 }; }
const VNP = [-0.6, 0, 4.4];
const handVor = (d, i = 0, hoch = 0) => { const U = d.userData; U.arms[i].rotation.set(-1.15 - hoch, 0, i ? -0.25 : 0.25); U.elbows[i].rotation.set(-0.5 + hoch * 0.3, i ? 0.3 : -0.3, 0); d.updateMatrixWorld(true); return wpos(U.hands[i], [0, -0.1, 0.05]); };
const armHoch = (d, i = 1) => { const U = d.userData; U.arms[i].rotation.set(-2.7, 0, i ? -0.35 : 0.35); U.elbows[i].rotation.set(-0.3, 0, 0); d.updateMatrixWorld(true); return wpos(U.hands[i], [0, -0.1, 0]); };
function flash(x, p, t, n = 6, r = 120, col = '#fff6d8') { if (!p) return; x.save(); for (let i = 0; i < n; i++) { const f = (t * 0.9 + i / n) % 1; const a = i * 2.4 + t * 0.4; const rr2 = r * (0.5 + 0.5 * ((i * 37) % 10) / 10) * s; const X = p[0] + Math.cos(a) * rr2, Y = p[1] + Math.sin(a) * rr2 * 0.9 - f * 30 * s; const sz = Math.sin(f * Math.PI) * 22 * s;
    x.globalAlpha = Math.sin(f * Math.PI); x.fillStyle = col; x.beginPath(); x.moveTo(X, Y - sz); x.quadraticCurveTo(X, Y, X + sz, Y); x.quadraticCurveTo(X, Y, X, Y + sz); x.quadraticCurveTo(X, Y, X - sz, Y); x.quadraticCurveTo(X, Y, X, Y - sz); x.fill(); } x.restore(); }
function emoRise(x, p, t, e = '🕸️', px = 60, n = 1, spread = 0) { if (!p) return; x.save(); x.font = `${px * s}px "Noto Color Emoji"`; x.textAlign = 'center'; for (let i = 0; i < n; i++) { const f = (t * 0.8 + i / n) % 1; x.globalAlpha = 1 - f; x.fillText(e, p[0] + (i - (n - 1) / 2) * spread * s + Math.sin(t * 3 + i) * 8 * s, p[1] - f * 160 * s); } x.restore(); }
function emoRain(x, t, t0, e = '🥚', n = 18) { if (t < t0) return; x.save(); x.font = `${70 * s}px "Noto Color Emoji"`; x.textAlign = 'center'; for (let i = 0; i < n; i++) { const st0 = t0 + (i % 6) * 0.12 + Math.floor(i / 6) * 0.05; const f = (t - st0) / 1.3; if (f < 0) continue; const X = ((i * 397) % 1000) / 1000 * W, Y = -80 * s + f * (H + 160 * s) * (0.7 + ((i * 7) % 5) * 0.08);
    x.save(); x.translate(X, Y); x.rotate(f * 3 + i); x.fillText(e, 0, 0); x.restore(); } x.restore(); }
function shout(x, p, t, t0) { if (!p || t < t0) return; x.save(); x.strokeStyle = '#ffffff'; x.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.32; const f = ((t - t0) * 3 + i * 0.13) % 1; const r0 = (90 + f * 160) * s, r1 = r0 + 50 * s; x.globalAlpha = 1 - f; x.lineWidth = 9 * s; x.beginPath(); x.moveTo(p[0] + Math.cos(a) * r0, p[1] + Math.sin(a) * r0); x.lineTo(p[0] + Math.cos(a) * r1, p[1] + Math.sin(a) * r1); x.stroke(); } x.restore(); }
// Herzen über dem Kopf (er denkt an Steffi) – Hook-Widerspruch (Nils 31.12. mittags)
function herzen(x, p, t, n = 6) { if (!p) return; x.save(); for (let i = 0; i < n; i++) { const f = (t * 0.55 + i / n) % 1; const X = p[0] + (i % 2 ? 1 : -1) * (120 + (i % 3) * 35) * s + Math.sin(i * 2.3 + t * 2) * 18 * s, Y = p[1] + 60 * s - f * 170 * s; const sz = (44 + (i % 3) * 14) * s * (0.7 + 0.3 * Math.sin(f * Math.PI));
    x.globalAlpha = Math.min(1, Math.sin(f * Math.PI) * 1.4); x.fillStyle = ['#ff4d6d', '#ff8ac8', '#ff2d55'][i % 3]; x.strokeStyle = 'rgba(40,10,20,0.55)'; x.lineWidth = 3 * s; x.beginPath(); x.moveTo(X, Y + sz * 0.35); x.bezierCurveTo(X - sz, Y - sz * 0.35, X - sz * 0.45, Y - sz, X, Y - sz * 0.45); x.bezierCurveTo(X + sz * 0.45, Y - sz, X + sz, Y - sz * 0.35, X, Y + sz * 0.35); x.fill(); x.stroke(); } x.restore(); }

const guen = (p, ry, sc = 0.75) => { place(gu, [p.x, p.y, p.z], ry); gu.scale.setScalar(sc); gu.updateMatrixWorld(true); return gu; };
const fwd = (d, dd = 1) => V(Math.sin(d.rotation.y) * dd, 0, Math.cos(d.rotation.y) * dd);
const rgt = (d, dd = 1) => V(Math.cos(d.rotation.y) * dd, 0, -Math.sin(d.rotation.y) * dd);
// Handy verkehrt herum ans Ohr (rechte Hand, Lautsprecher unten, Display zeigt nach außen)
const amOhr = (d, i = 1) => { const U = d.userData; U.arms[i].rotation.set(-1.75, 0, i ? -0.7 : 0.7); U.elbows[i].rotation.set(-2.1, i ? 0.35 : -0.35, 0); d.updateMatrixWorld(true);
  phone.visible = true; const sd = i ? 1 : -1; const c = wpos(U.head, [0, -0.01, 0]); const pp = wpos(U.head, [sd * -0.21, -0.02, 0.02]).lerp(wpos(U.hands[i], [0, -0.1, 0.02]), 0.45); phone.position.copy(pp); phone.up.set(0, 1, 0); const out = pp.clone().sub(c).normalize().multiplyScalar(0.55).add(fwd(d, 0.85)); phone.lookAt(pp.clone().add(out)); phone.rotateZ(Math.PI + 0.1); phoneSet('leer'); phone.userData.glow.intensity = 0.25; return phone.position; };
// Selfie: Handy mit ausgestrecktem Arm vor dem Gesicht, Display zu ihm
const selfieArm = (d, i = 1, hoch = 0.35) => { const U = d.userData; U.arms[i].rotation.set(-1.45 - hoch, 0, i ? 0.22 : -0.22); U.elbows[i].rotation.set(-0.15, 0, 0); d.updateMatrixWorld(true);
  const hp = wpos(U.hands[i], [0, -0.1, 0.03]); phone.visible = true; phone.position.copy(hp); phone.lookAt(head(d, 0.0)); phone.rotateY(Math.PI); return hp; };
// Handy flach in beiden Händen (Tippen)
const zweiHand = (d, face) => { handsPhone(d); return phone.position; };

// ---------- 2D-Handy (Display groß im Bild) ----------
function handyUI(x, k, inner, o = {}) { if (k <= 0) return; const a = ease(Math.min(1, k)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(o.cx ?? 540, (o.cy ?? 770) + (1 - a) * 60); const sc = (o.sc ?? 1) * (0.92 + 0.08 * a); x.scale(sc, sc);
  const PW = 520, PH = 920; x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 40; x.fillStyle = '#16161c'; x.beginPath(); x.roundRect(-PW / 2, -PH / 2, PW, PH, 64); x.fill(); x.shadowColor = 'transparent';
  x.save(); x.beginPath(); x.roundRect(-PW / 2 + 16, -PH / 2 + 16, PW - 32, PH - 32, 50); x.clip(); const X0 = -PW / 2 + 16, Y0 = -PH / 2 + 16, SW = PW - 32, SH2 = PH - 32; inner(x, X0, Y0, SW, SH2); x.restore();
  x.fillStyle = '#16161c'; x.beginPath(); x.roundRect(-60, -PH / 2 + 26, 120, 30, 15); x.fill(); x.restore(); }
const T2 = (x, t, X, Y, px, col = '#fff', al = 'center', w = 'bold') => HUD.txt(x, t, X, Y, { px, col, align: al, w });
function chatKopf(x, X0, Y0, SW) { x.fillStyle = '#ff6a8a'; x.fillRect(X0, Y0, SW, 120); x.save(); x.beginPath(); x.arc(X0 + 70, Y0 + 72, 34, 0, 7); x.clip(); x.drawImage(SNAP_STEFFI, SNAP_STEFFI.width * 0.3, SNAP_STEFFI.height * 0.2, SNAP_STEFFI.width * 0.4, SNAP_STEFFI.width * 0.4, X0 + 36, Y0 + 38, 68, 68); x.restore(); T2(x, 'Steffi 🌲', X0 + 124, Y0 + 84, 34, '#fff', 'left'); }
function bubble(x, X, Y, w, h, me) { x.fillStyle = me ? '#ff8aa8' : '#ffffff'; x.beginPath(); x.roundRect(X, Y, w, h, 26); x.fill(); }
// Tippen: Text erscheint Buchstabe für Buchstabe, Tastatur unten, Zeigefinger
function uiTippen(n, t) { return (x, X0, Y0, SW, SH2) => { x.fillStyle = '#f4eef2'; x.fillRect(X0, Y0, SW, SH2); chatKopf(x, X0, Y0, SW);
  const txt = 'Hallo Steffi'.slice(0, n); const ky = Y0 + SH2 - 330; x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(X0 + 20, ky - 96, SW - 40, 76, 38); x.fill(); T2(x, txt + ((t * 2) % 1 < 0.5 ? '|' : ''), X0 + 52, ky - 46, 36, '#222', 'left');
  x.fillStyle = '#d8d4dc'; x.fillRect(X0, ky, SW, 330); const R = ['QWERTZUIOP', 'ASDFGHJKL', 'YXCVBNM']; R.forEach((r, j) => { const kw = (SW - 24) / 10; const ox = X0 + 12 + (10 - r.length) * kw / 2; for (let i = 0; i < r.length; i++) { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(ox + i * kw + 3, ky + 16 + j * 74, kw - 6, 62, 10); x.fill(); T2(x, r[i], ox + i * kw + kw / 2, ky + 58 + j * 74, 26, '#333'); } });
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(X0 + 110, ky + 240, SW - 220, 60, 10); x.fill();
  const c = 'HALLO STEFFI'[Math.min(11, n)] || 'H'; let fx = X0 + SW / 2, fy = ky + 120; R.forEach((r, j) => { const i = r.indexOf(c); if (i >= 0) { const kw = (SW - 24) / 10; fx = X0 + 12 + (10 - r.length) * kw / 2 + i * kw + kw / 2; fy = ky + 48 + j * 74; } });
  x.save(); x.font = '150px "Noto Color Emoji"'; x.textAlign = 'center'; x.fillText('👆', fx + 10, fy + 120 - Math.abs(Math.sin(t * 7)) * 22); x.restore(); }; }
// Kamera/Foto: Bild bildschirmfüllend, Auslöser unten
function uiFoto(img, o = {}) { return (x, X0, Y0, SW, SH2) => { x.fillStyle = '#000'; x.fillRect(X0, Y0, SW, SH2); const ih = SH2 - 170; const sw = img.width * (o.z ?? 0.62), sh = sw * ih / SW; x.drawImage(img, (img.width - sw) / 2 + (o.dx ?? 0) * img.width, (o.y ?? 0.1) * img.height, sw, sh, X0, Y0 + 30, SW, ih);
  x.fillStyle = '#fff'; x.beginPath(); x.arc(0, Y0 + SH2 - 70, 44, 0, 7); x.fill(); x.strokeStyle = '#000'; x.lineWidth = 6; x.beginPath(); x.arc(0, Y0 + SH2 - 70, 36, 0, 7); x.stroke(); if (o.n) T2(x, o.n, X0 + SW - 30, Y0 + SH2 - 60, 30, '#ffd43b', 'right'); }; }
// Galerie: viele Günther-Selfies, Zähler
function uiGalerie(n, t) { return (x, X0, Y0, SW, SH2) => { x.fillStyle = '#111'; x.fillRect(X0, Y0, SW, SH2); T2(x, 'Fotos', X0 + 30, Y0 + 80, 36, '#fff', 'left'); const c = 4, tw = (SW - 10) / c; const vis = Math.min(n, 28);
  for (let i = 0; i < vis; i++) { const X = X0 + 5 + (i % c) * tw, Y = Y0 + 110 + Math.floor(i / c) * tw; const img = GSELF[i % GSELF.length]; const sw = img.width * 0.55; x.drawImage(img, (img.width - sw) / 2, img.height * 0.12, sw, sw, X + 2, Y + 2, tw - 4, tw - 4); }
  x.fillStyle = 'rgba(14,16,24,0.85)'; x.beginPath(); x.roundRect(X0 + 40, Y0 + SH2 - 130, SW - 80, 90, 45); x.fill(); T2(x, '📸 ' + n + ' FOTOS', 0, Y0 + SH2 - 72, 44, '#ffd43b'); }; }
// Chat mit Steffi: gesendetes Selfie, dann ihre Antworten
function uiChat(stufe, t, t1, t2) { return (x, X0, Y0, SW, SH2) => { x.fillStyle = '#f4eef2'; x.fillRect(X0, Y0, SW, SH2); chatKopf(x, X0, Y0, SW);
  const bw = 270, bh = 330, bx = X0 + SW - bw - 24, by = Y0 + 150; bubble(x, bx - 8, by - 8, bw + 16, bh + 56, true); x.save(); x.beginPath(); x.roundRect(bx, by, bw, bh, 20); x.clip(); const img = SNAP_GUEN; const sw = img.width * 0.9, sh = sw * bh / bw; x.drawImage(img, (img.width - sw) / 2, img.height * 0.08, sw, sh, bx, by, bw, bh); x.restore();
  T2(x, stufe >= 1 ? '✓✓' : '✓', bx + bw - 10, by + bh + 34, 24, stufe >= 1 ? '#2a7ad8' : '#fff', 'right');
  if (stufe >= 1) { const a = clamp((t - t1) / 0.2); x.save(); x.globalAlpha *= a; bubble(x, X0 + 20, by + bh + 76, 440, 96, false); T2(x, 'Süßer Waschbär 😍', X0 + 44, by + bh + 138, 40, '#222', 'left'); x.restore(); }
  if (stufe >= 2) { const a = clamp((t - t2) / 0.2); x.save(); x.globalAlpha *= a; bubble(x, X0 + 20, by + bh + 190, 360, 96, false); T2(x, 'Und du auch 😊', X0 + 44, by + bh + 252, 40, '#222', 'left'); x.restore(); }
  if (stufe === 0.5) { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(X0 + 24, by + bh + 80, 140, 70, 35); x.fill(); for (let i = 0; i < 3; i++) { x.fillStyle = '#a0a2ab'; x.beginPath(); x.arc(X0 + 64 + i * 30, by + bh + 115 - Math.max(0, Math.sin(t * 9 - i)) * 8, 9, 0, 7); x.fill(); } } }; }
function blitz(x, t, t0, d = 0.25) { const u = (t - t0) / d; if (u < 0 || u > 1) return; x.save(); x.fillStyle = `rgba(255,255,255,${(1 - u) * 0.9})`; x.fillRect(0, 0, W, H); x.restore(); }
function countdown(x, t, t0, n = 3, px = 200) { const i = Math.floor((t - t0)); if (t < t0 || i >= n) return; const f = (t - t0) % 1; x.save(); x.scale(s, s); x.globalAlpha = 1 - f * 0.6; HUD.txt(x, String(n - i), 540, 900 + f * 20, { px: px * (1 + 0.15 * (1 - f)), align: 'center', col: '#ffd43b' }); x.restore(); }

// ---------- Schnappschüsse ----------
const snap = (setup, c, mode) => { hideAll(); setup(); if (typeof c === 'function') c = c(); const m = E.setMode('day', mode); E.render(c, m); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(E.renderer.domElement, 0, 0); return cv; };
const SNAP_STEFFI = snap(() => { place(st, [-6.5, 0, 7.2], 0.3); st.userData.laecheln(0.6); }, { pos: V(-6.3, 1.62, 8.6), target: V(-6.45, 1.56, 7.2), fov: 34, shadow: 3 }, TAG);
// Selfie-Ort: Michael sitzt am Feuer, Günther auf dem Hackklotz dahinter
const HK = HU.HACKKLOTZ;
const selfieCam = (d, o = {}) => { const h = head(d, o.ty ?? 0.02); const f = fwd(d, o.d ?? 0.62); return { pos: h.clone().add(f).add(rgt(d, o.sx ?? 0.12)).add(V(0, o.dy ?? 0.12, 0)), target: h.clone().add(V(0, o.tdy ?? -0.02, 0)), fov: o.fov ?? 58, shadow: 3 }; };
const SOCKEL = stump(0.2, 0.8, SITZ[0] + 0.34, 0, SITZ[2] - 0.55); E.scene.add(SOCKEL); prop(SOCKEL);
const guKlotz = (sc = 0.72) => { SOCKEL.visible = true; const g = guen(V(SITZ[0] + 0.34, 0.82, SITZ[2] - 0.55), 0.2, sc); return g; };
const NASE_IMG = (() => { const c = document.createElement('canvas'); c.width = 540; c.height = 960; const x = c.getContext('2d'); const g = x.createRadialGradient(270, 420, 60, 270, 480, 640); g.addColorStop(0, '#f2b89a'); g.addColorStop(0.6, '#e09a7c'); g.addColorStop(1, '#a8644a'); x.fillStyle = g; x.fillRect(0, 0, 540, 960);
  x.fillStyle = 'rgba(255,240,230,0.35)'; x.beginPath(); x.ellipse(200, 250, 160, 90, -0.3, 0, 7); x.fill(); const h = x.createRadialGradient(290, 560, 10, 290, 560, 190); h.addColorStop(0, '#1a0806'); h.addColorStop(0.7, '#3a1410'); h.addColorStop(1, 'rgba(120,50,40,0)'); x.fillStyle = h; x.beginPath(); x.ellipse(290, 560, 170, 230, 0.15, 0, 7); x.fill();
  x.strokeStyle = '#2a1a10'; x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (i - 13) * 0.11; const r0 = 150 + (i % 3) * 12; x.lineWidth = 3 + (i % 2); x.beginPath(); x.moveTo(290 + Math.cos(a) * r0 * 0.75, 560 + Math.sin(a) * r0); x.quadraticCurveTo(290 + Math.cos(a) * 90, 560 + Math.sin(a) * 140, 290 + Math.cos(a + 0.3) * 60, 560 + Math.sin(a) * 60); x.stroke(); }
  x.fillStyle = '#4a2a18'; for (let i = 0; i < 90; i++) { x.fillRect(((i * 137) % 540), 820 + ((i * 53) % 140), 3, 14); } return c; })();
const SNAP_NASE = snap(() => { const d = amFeuer(mi, 'neutral', 0.3, false); d.userData.head.rotation.set(-0.35, 0, 0); d.updateMatrixWorld(true); },
  () => { const h = head(mi, -0.04); return { pos: h.clone().add(fwd(mi, 0.16)).add(V(0, -0.1, 0)), target: h.clone().add(fwd(mi, 0.08)).add(V(0, 0.02, 0)), fov: 52, shadow: 2 }; }, TAG);
const SNAP_GUEN = snap(() => { const d = amFeuer(mi, 'grin', 0.3, false); d.userData.setMouthOpen(0.3); guKlotz(); gu.userData.head.rotation.set(0.1, -0.5, 0); gu.userData.arme[0].rotation.set(-2.6, 0, -0.5); }, () => { const c = selfieCam(mi, { fov: 64, sx: 0.18, d: 0.7 }); c.target.lerp(wpos(gu.userData.head, [0, 0, 0]), 0.4); return c; }, TAG);
const GSELF = [0, 1, 2].map(i => snap(() => { const g = guKlotz(0.8); gu.userData.head.rotation.set(0.15 - i * 0.1, [0.1, -0.35, 0.35][i], [0, 0.2, -0.2][i]); gu.userData.arme[1].rotation.set(-2.4, 0, 0.3); gu.userData.arme[0].rotation.set(i === 1 ? -2.8 : -0.7, 0, -0.4); },
  () => { const h = wpos(gu.userData.head, [0, 0.0, 0]); return { pos: h.clone().add(V(Math.sin(0.35) * 0.5, 0.18, Math.cos(0.35) * 0.5)), target: h.clone().add(V(0, -0.03, 0)), fov: 46 + i * 4, shadow: 2 }; }, TAG));
const VNC = eckeCam(1, { y: 1.15, d0: 2.6, d1: 2.6, sx: 0.1, fov: 40 });
const SNAP_VORHER = snap(() => { const d = inEcke(mi, 'neutral', 0.4); amOhr(d); d.userData.head.rotation.set(0, 0, 0.1); d.userData.update(1.3); }, VNC, ECKE_L);
const SNAP_NACHHER = snap(() => { const d = inEcke(mi, 'grin', 0.4); d.userData.setMouthOpen(0.35); phoneScreen('chat'); handsPhone(d); phone.userData.glow.intensity = 0.8; d.userData.head.rotation.set(0.25, 0, 0); d.userData.update(1.3); }, VNC, ECKE_L);
function photo(x, img, X, Y, w, h, r = 20) { x.save(); x.beginPath(); x.roundRect(X, Y, w, h, r); x.clip(); const sw = img.width * 0.62, sh = sw * h / w; x.drawImage(img, (img.width - sw) / 2, img.height * 0.1, sw, sh, X, Y, w, h); x.restore(); }
function phoneMatch(x, k, mk) { if (k <= 0) return; const a = ease(Math.min(1, k / 0.25)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, 800 + (1 - a) * 60); x.scale(0.92 + 0.08 * a, 0.92 + 0.08 * a);
  const PW = 600, PH = 1060; x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 40; x.fillStyle = '#16161c'; x.beginPath(); x.roundRect(-PW / 2, -PH / 2, PW, PH, 70); x.fill(); x.shadowColor = 'transparent';
  x.save(); x.beginPath(); x.roundRect(-PW / 2 + 18, -PH / 2 + 18, PW - 36, PH - 36, 56); x.clip(); const X0 = -PW / 2 + 18, Y0 = -PH / 2 + 18, SW = PW - 36, SH2 = PH - 36;
  const T = (t, X, Y, px, col = '#fff', al = 'center', w = 'bold') => HUD.txt(x, t, X, Y, { px, col, align: al, w });
  const g = x.createLinearGradient(0, Y0, 0, Y0 + SH2); g.addColorStop(0, '#ff6a8a'); g.addColorStop(1, '#7a3ad0'); x.fillStyle = g; x.fillRect(X0, Y0, SW, SH2);
  T('09:41', X0 + 60, Y0 + 52, 28, '#fff', 'left'); T('🔋 3 %', X0 + SW - 40, Y0 + 52, 26, '#fff', 'right');
  x.save(); x.globalAlpha *= Math.min(1, mk * 3); T("It's a Match!", 0, -390, 64, '#fff'); x.restore(); const sc2 = 0.6 + 0.4 * ease(Math.min(1, mk * 2)); x.save(); x.scale(sc2, sc2); photo(x, SNAP_STEFFI, -210, -330, 420, 520, 30); x.restore(); T('Steffi, 38', 0, 260, 54); T('mag: Wald, Federn, Sterne 🌲🪶✨', 0, 314, 28, '#ffe8f0', 'center', '600');
  x.restore(); x.restore(); }
function handsPhone(d) { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.75, 0, (i ? -1 : 1) * 0.22); U.elbows[i].rotation.set(-1.25, 0, (i ? 1 : -1) * 0.35); }); d.updateMatrixWorld(true); const a = wpos(U.hands[0], [0, -0.05, 0]), b = wpos(U.hands[1], [0, -0.05, 0]); const m = a.clone().add(b).multiplyScalar(0.5); phone.visible = true; phone.position.copy(m).add(V(0, 0.02, 0)); phone.lookAt(head(d, 0.05)); return m; }

const SH = [];
// 0 Das ist Michael. – helle Ecke, Herzen
SH[0] = [(k, t) => { hideAll(); const d = inEcke(mi, 'grin', t); d.userData.head.rotation.set(0, 0, 0.08 * Math.sin(t * 3));
  return { c: eckeCam(k, { y: 1.2, d0: 3.3, d1: 2.6, sx: 0.1 }), mode: ECKE_L, draw: x => { herzen(x, proj(head(d, 0.32)), t); bigLabel(x, '🧔 MICHAEL', [540, 330], since(t, 0.1, 0.2)); } }; }];
// 1 Michael will Steffi zum ersten Mal anrufen. – Handy aus der Tasche, Herzen, Label
SH[1] = [(k, t) => { hideAll(); const d = inEcke(mi, 'smug', t); handsPhone(d); phoneSet('leer'); phone.userData.glow.intensity = 0.3; d.userData.head.rotation.set(0.3, 0, 0);
    return { c: eckeCam(k, { y: 1.35, d0: 2.3, d1: 2.0, sx: 0.05, fov: 40 }), mode: ECKE_L, draw: x => { herzen(x, proj(head(d, 0.32)), t, 4); bigLabel(x, '📞 STEFFI ANRUFEN', [540, 330], since(t, Ws(1, 'anrufen') - 0.5, 0.2), '#ff8ac8'); } }; }];
// 2 Er hält das Handy verkehrt herum ans Ohr. – Nahaufnahme Kopf + Handy, Pfeil
SH[2] = [(k, t) => { hideAll(); const d = inEcke(mi, 'smug', t); const pp = amOhr(d); d.userData.setMouthOpen(t > Ws(2, 'ohr') ? 0.4 * Math.abs(Math.sin(t * 8)) : 0);
    return { c: eckeCam(k, { y: 1.45, d0: 2.05, d1: 1.85, sx: 0.0, fov: 40 }), mode: ECKE_L, draw: x => { HUD.arrowLabel(x, s, 'VERKEHRT HERUM 🙃', proj(pp), [740, 560], since(t, Ws(2, 'verkehrt') - 0.2, 0.25)); if (t > Ws(2, 'ohr') - 0.1) bigLabel(x, '„HALLO?!“', [540, 330], since(t, Ws(2, 'ohr') - 0.1, 0.2), '#fff'); herzen(x, proj(head(d, 0.34)), t, 3); } }; }];
// 3 Rückblende: Michael Tag 0 selbst, dann Schublade von oben mit Dating-App
const T_ALS = Ws(3, 'als') - 0.06;
SH[3] = [(k, t) => { hideAll(); HU.setInnen(true);
  if (t < T_ALS) { const u = clamp((t - S(3) + 0.04) / (T_ALS - S(3) + 0.04)); const d = place(miW, [-0.35, HU.FY, -4.2], 0.25, {}, 'neutral', t); d.userData.setStink(1.4); d.userData.head.rotation.set(0, Math.sin(t * 1.5) * 0.08, 0);
    return { c: faceCam(d, u, { d0: 2.5, d1: 2.2, sx: 0.25, ty: 0.0, tdy: -0.16, fov: 40 }), mode: NACHT_IN, draw: x => { HUD.badge(x, s, '⏪ VOR 8 TAGEN', 1, HUD.COL.lila); bigLabel(x, '🧔 MICHAEL · TAG 0', [540, 330], since(t, Ws(3, 'michael') - 0.15, 0.2), '#ffd43b'); } }; }
  const u = clamp((t - T_ALS) / (S(4) - 0.04 - T_ALS)); setSchub(0.75, 0.6, t); schubLicht.intensity = 0.2 + 0.1 * Math.sin(t * 20); schub.parent.updateMatrixWorld(true);
  phone.visible = true; phone.position.copy(wpos(schub, [0.02 + Math.sin(t * 70) * 0.003, -0.112, 0.08])); phone.rotation.set(-Math.PI / 2, 0, 0.25 + Math.sin(t * 60) * 0.02); phone.userData.glow.intensity = 0.2;
  const pc = wpos(schub, [0.02, -0.11, 0.08]);
  return { c: cam([pc.x + 0.05, pc.y + 1.05, pc.z + 0.2], [pc.x + 0.03, pc.y + 0.8, pc.z + 0.15], [pc.x - 0.02, pc.y, pc.z - 0.03], [pc.x - 0.01, pc.y, pc.z - 0.02], u, 44, 2), mode: NACHT_IN,
    draw: x => { HUD.badge(x, s, '⏪ VOR 8 TAGEN', 1, HUD.COL.lila); bigLabel(x, '📳 BRRRR', [540, 330], since(t, T_ALS + 0.1, 0.15), '#fff'); HUD.arrowLabel(x, s, 'DATING-APP 🔥', proj(pc), [760, 1560], since(t, Ws(3, 'handy') - 0.2, 0.25)); } }; }];
// 4 Ein Match mit Steffi.
SH[4] = [(k, t) => { hideAll(); HU.setInnen(true); const d = place(miW, [0.2, HU.FY, -3.8], -0.25, {}, 'shock', t); handsPhone(d); phone.userData.glow.intensity = 0.9;
  return { c: faceCam(d, k, { d0: 2.3, d1: 2.15, sx: 0.3, ty: 0.0, tdy: -0.15, fov: 40 }), mode: NACHT_IN, draw: x => { dim(0.4)(x); phoneMatch(x, since(t, S(4) - 0.05, 0.25), since(t, Ws(4, 'steffi') - 0.35, 0.6)); HUD.badge(x, s, '⏪ VOR 8 TAGEN', 1, HUD.COL.lila); } }; }];
// 5 Das Problem:
SH[5] = [(k, t) => { hideAll(); HU.setStrahlen(false); place(mi, [0, 0, 5.2], 0, {}, 'sad', t);
  return { c: cam([0.3, 1.5, 8.2], [0.9, 3.6, 10.6], [0, 1.1, 5.2], [0, 0.9, 4.8], k, 44, 10), mode: ABEND, draw: x => bigLabel(x, '⚠️ DAS PROBLEM', [540, 330], since(t, S(5), 0.2), '#ff6a6a') }; }];
// 6 seit fünf Jahren keinen Menschen / Date in sieben Tagen
SH[6] = [(k, t) => { hideAll(); const d = place(mi, [0, 0, 5.2], 0.2, {}, 'angst', t); return { c: faceCam(d, k, { d0: 2.2, d1: 1.8, sx: -0.25, ty: 0.05, tdy: -0.12, fov: 38 }), mode: ABEND, draw: x => bigLabel(x, '👥 5 JAHRE KEIN MENSCH', [540, 330], since(t, Ws(6, 'menschen') - 0.4, 0.2), '#ffd43b') }; },
  (k, t) => { hideAll(); HU.setStrahlen(false); const d = place(mi, [0, 0, 5.2], 0.2, {}, 'shock', t); d.userData.arms.forEach((a, i) => a.rotation.set(-0.3, 0, (i ? -1 : 1) * 0.5)); d.updateMatrixWorld(true);
    return { c: cam([1.3, 1.4, 8.0], [1.0, 1.4, 7.4], [0, 1.2, 5.2], [0, 1.25, 5.2], k, 42, 6), mode: ABEND, draw: x => bigLabel(x, '📅 DATE IN 6 TAGEN', [540, 330], since(t, Ws(6, 'sechs') - 0.2, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 58) }; }];
// 7–8 Und jetzt das, was knapp verloren hat: Handy. – Kommentar-Karte, Badge TAG 8
const KOMM = t => x => { HUD.badge(x, s, 'TAG 8', since(t, S(7), 0.2), HUD.COL.gruen); HUD.comment(x, s, W, H, 'emma.2012', 'HANDY!! er soll steffi endlich schreiben 😭📱', since(t, S(7) + 0.05, 0.35), { likes: '5.207', tag: '· Folge 6', y: 300 }); };
SH[7] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'neutral', t); return { c: frontCam(d, k, { y: 1.55, d0: 2.8, d1: 2.6, sx: 0.2, ch: 1.6, fov: 42 }), mode: TAG, draw: KOMM(t) }; }];
SH[8] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'shock', t); d.userData.head.rotation.set(0, Math.sin(t * 9) * 0.25, 0);
  return { c: frontCam(d, k, { y: 1.5, d0: 2.2, d1: 2.0, sx: 0.15, ch: 1.55, fov: 42 }), mode: TAG, draw: x => { KOMM(t)(x); bigLabel(x, '📱 HANDY', [540, 1240], since(t, S(8) - 0.05, 0.15), '#ffd43b', 'rgba(14,16,24,0.85)', 66); } }; }];
// 9 Der Akku ist leer, und in der Hütte gibt es keinen Strom. – Display „0 %“ nah, dann Hütte innen (nur Laterne)
const MI_TISCH = [-1.4, HU.FY, -3.2];
SH[9] = [(k, t) => { hideAll(); HU.setInnen(true); const d = place(mi, MI_TISCH, 0, {}, 'angst', t); const hp = handVor(d, 1, 0.55); phoneSet('leer'); phone.visible = true; phone.position.copy(hp).add(V(0, 0.05, 0)); phone.rotation.set(-0.2, d.rotation.y, 0); phone.userData.glow.intensity = 0.3;
    const pp = phone.position; return { c: { pos: pp.clone().add(V(0.08, 0.06, 0.42)).lerp(pp.clone().add(V(0.06, 0.05, 0.34)), ease(k)), target: pp.clone(), fov: 40, shadow: 2 }, mode: INNEN_L,
      draw: x => { bigLabel(x, '🪫 AKKU LEER', [540, 330], since(t, Ws(9, 'leer') - 0.35, 0.2), '#ff6a6a', 'rgba(14,16,24,0.88)', 66); } }; },
  (k, t) => { hideAll(); HU.setInnen(true); const d = place(mi, [0.6, HU.FY, -2.2], 0.9 + Math.sin(t * 1.5) * 0.4, {}, 'shock', t); d.userData.head.rotation.set(0, Math.sin(t * 2.2) * 0.35, 0); d.updateMatrixWorld(true);
    return { c: cam([2.2, 2.05, -0.95], [2.1, 2.0, -1.1], [0.6, 1.75, -2.2], [0.6, 1.78, -2.2], k, 52, 6), mode: INNEN_L, draw: x => { bigLabel(x, '🔌 KEIN STROM', [540, 330], since(t, Ws(9, 'strom') - 0.45, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 62); } }; }];
// 10 Erster Plan: – Michael am Tisch, Korb Kartoffeln
const akkuAuf = (n = 8) => { AKKU.visible = true; AKKU.position.copy(TISCH).add(V(0, 0.0, 0.05)); AKKU.rotation.set(0, 0, 0); AKKU.userData.setRest(n); };
const handyAmAkku = (mode, n = 0) => { phoneSet(mode, n); phone.visible = true; const p = AKKU.localToWorld(AKKU.userData.PH.clone()); phone.position.copy(p).add(V(0.0, 0.006, 0)); phone.rotation.set(-Math.PI / 2, 0, 0.15); return phone.position; };
const tischCam = (k, o = {}) => { const c = TISCH.clone(); return { pos: V(c.x + (o.x0 ?? 0.25), c.y + (o.y0 ?? 0.55), c.z + (o.z0 ?? 1.2)).lerp(V(c.x + (o.x1 ?? 0.2), c.y + (o.y1 ?? 0.5), c.z + (o.z1 ?? 1.05)), ease(k)), target: V(c.x + (o.tx ?? 0.05), c.y + (o.ty ?? 0.05), c.z + (o.tz ?? 0)), fov: o.fov ?? 46, shadow: 3 }; };
SH[10] = [(k, t) => { hideAll(); HU.setInnen(true); akkuAuf(8); handyAmAkku('aus'); const d = place(mi, MI_TISCH, 0, {}, 'smug', t); const hp = handVor(d, 0, 0.2);
  return { c: tischCam(k, { y0: 0.95, z0: 1.6, y1: 0.9, z1: 1.42, ty: 0.5, tz: -0.4, fov: 52 }), mode: INNEN_L, draw: x => bigLabel(x, '🌲 NATUR-PLAN', [540, 330], since(t, S(10), 0.2), '#ffd43b') }; }];
// 11 ein Akku aus Kartoffeln. – Brett mit Kartoffeln, Nägeln, Drähten nah
SH[11] = [(k, t) => { hideAll(); HU.setInnen(true); akkuAuf(8); const pp = handyAmAkku('aus'); const d = place(mi, MI_TISCH, 0, {}, 'grin', t);
  return { c: tischCam(k, { x0: -0.45, y0: 0.38, z0: 0.62, x1: -0.35, y1: 0.32, z1: 0.52, tx: 0.08, ty: 0.02, fov: 44 }), mode: INNEN_L, draw: x => { bigLabel(x, '🥔🔋 KARTOFFEL-AKKU', [540, 330], since(t, Ws(11, 'kartoffeln') - 0.4, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 58); HUD.arrowLabel(x, s, 'NÄGEL + DRAHT', proj(wpos(AKKU, [-0.1, 0.13, 0.07])), [300, 1120], since(t, S(11) + 0.2, 0.25)); } }; }];
// 12 Das Handy geht an. – Display leuchtet, Michael jubelt
SH[12] = [(k, t) => { hideAll(); HU.setInnen(true); akkuAuf(8); const pp = handyAmAkku('an'); phone.userData.glow.intensity = 0.9; const d = place(mi, MI_TISCH, 0, {}, 'shock', t); d.userData.arms.forEach((a, i) => a.rotation.set(-2.6, 0, (i ? -1 : 1) * 0.35)); d.updateMatrixWorld(true);
  return { c: tischCam(k, { x0: 0.35, y0: 0.85, z0: 1.55, x1: 0.3, y1: 0.8, z1: 1.4, ty: 0.55, tz: -0.45, fov: 56 }), mode: INNEN_L, draw: x => { bigLabel(x, '✅ ES GEHT AN!', [540, 330], since(t, Ws(12, 'an') - 0.3, 0.15), '#3ddc84'); flash(x, proj(pp), t, 6, 110, '#c8e8ff'); } }; }];
// 13 Für drei Sekunden. – Countdown auf dem Display, dann schwarz
const T3 = S(13) - 0.1;
SH[13] = [(k, t) => { hideAll(); HU.setInnen(true); akkuAuf(8); const n = 3 - Math.floor((t - T3) / 0.32); const aus = n <= 0; const pp = handyAmAkku(aus ? 'aus' : 'an', Math.max(1, n)); phone.userData.glow.intensity = aus ? 0 : 0.8; const d = place(mi, MI_TISCH, 0, {}, aus ? 'sad' : 'shock', t);
  return { c: tischCam(k, { x0: 0.18, y0: 0.36, z0: 0.42, x1: 0.16, y1: 0.32, z1: 0.36, tx: 0.42, ty: 0.0, tz: -0.02, fov: 40 }), mode: INNEN_L, draw: x => { bigLabel(x, aus ? '📵 AUS' : `⏱ ${Math.max(1, n)} SEK`, [540, 330], since(t, S(13) - 0.05, 0.12), aus ? '#ff6a6a' : '#ffd43b', 'rgba(14,16,24,0.88)', 70); } }; }];
// 14 Dann isst Günther den Akku auf. – Günther auf dem Tisch, Kartoffeln verschwinden
const T_ISS = S(14) + 0.1, T_ISS1 = S(15) - 0.2;
SH[14] = [(k, t) => { hideAll(); HU.setInnen(true); const u = clamp((t - T_ISS) / (T_ISS1 - T_ISS)); akkuAuf(Math.round(8 * (1 - u))); handyAmAkku('aus'); const gp = AKKU.localToWorld(V(0.42 - 0.35 * u, 0.025, -0.02)); guen(gp, -Math.PI / 2 + 0.5, 0.58); gu.userData.head.rotation.set(0.55 + Math.sin(t * 14) * 0.12, 0, Math.sin(t * 9) * 0.1); gu.userData.arme.forEach((a, i) => a.rotation.set(-1.4 + Math.sin(t * 12 + i) * 0.3, 0, (i ? 1 : -1) * 0.3));
    const d = place(mi, MI_TISCH, 0, {}, 'angst', t); d.userData.head.rotation.set(0.35, 0, 0);
    return { c: tischCam(k, { x0: 0.45, y0: 0.72, z0: 1.55, x1: 0.4, y1: 0.68, z1: 1.42, tx: 0.1, ty: 0.4, tz: -0.4, fov: 54 }), mode: INNEN_L,
      draw: x => { bigLabel(x, '🦝 MAMPF', [540, 330], since(t, Ws(14, 'günther') - 0.2, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 66); emoRise(x, proj(wpos(gu.userData.head, [0, 0.1, 0.1])), t, '🥔', 46, 3, 110); } }; }];
// 15 Verbesserung Nummer eins: – Dorfplatz, Michael geht zum Technik-Stand
const MI_STAND = () => TL(0.15, 0, 1.35);
const vkAn = (t, face = 'neutral') => { const p = TL(-0.1, 0, -0.95); place(vk, [p.x, 0, p.z], 0, {}, face, t); vk.userData.laecheln?.(0.5); };
SH[15] = [(k, t) => { hideAll(); markt(); vkAn(t); place(p1, [MW(-6 + (t * 0.9) % 5, 0, 6.5).x, 0, 6.5], Math.PI / 2, { walk: t * 6.5, amp: 0.4 }, 'neutral', t); const m = MI_STAND(); const d = place(mi, [m.x + 0.75, 0, m.z + 2.4 - k * 1.9], Math.PI - 0.15, { walk: t * 6.5, amp: 0.4 }, 'smug', t);
  return { c: cam(TL(1.2, 1.75, 8.2).toArray(), TL(1.0, 1.7, 7.4).toArray(), TL(0.1, 1.45, 0.6).toArray(), TL(0.1, 1.5, 0.6).toArray(), k, 44, 8), mode: MT, draw: x => { bigLabel(x, '1️⃣ VERBESSERUNG', [540, 330], since(t, S(15), 0.2), '#3ddc84'); } }; }];
// 16 der Strom. – Stempel über den Powerbanks
SH[16] = [(k, t) => { hideAll(); markt(); vkAn(t, 'grin'); const hp = handVor(vk, 1, 0.7); PB.visible = true; PB.position.copy(hp).add(V(0, 0.05, 0.02)); PB.rotation.set(1.2, 0, 0.1); const m = TL(-0.5, 0, 1.2); place(mi, [m.x, 0, m.z], 1.35, {}, 'shock', t); mi.userData.head.rotation.set(0, 0.5, 0);
  return { c: cam(TL(0.7, 1.68, 3.9).toArray(), TL(0.6, 1.65, 3.7).toArray(), TL(-0.24, 1.4, 0.82).toArray(), TL(-0.24, 1.4, 0.82).toArray(), k, 46, 4), mode: MT, draw: x => HUD.fixStamp(x, s, W, H, 'STROM', clamp((t - S(16) + 0.05) / 1.0)) }; }];
// 17 Eine Powerbank mit Solarzelle. – Michael hält sie in die Sonne
SH[17] = [(k, t) => { hideAll(); markt(); vkAn(t, 'grin'); const m = MI_STAND(); const d = place(mi, [m.x, 0, m.z], Math.PI - 0.5, {}, 'grin', t); const hp = armHoch(d, 1); PB.visible = true; PB.position.copy(hp).add(V(0, 0.04, 0)); PB.rotation.set(0.3, d.rotation.y, 0.2);
  return { c: faceCam(d, k, { d0: 2.2, d1: 2.0, sx: -0.4, ty: 0.15, tdy: 0.05, fov: 44 }), mode: MT, draw: x => { bigLabel(x, '☀️🔋 SOLAR-POWERBANK', [540, 330], since(t, Ws(17, 'powerbank') - 0.3, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 54); flash(x, proj(PB.position), t, 7, 140); } }; }];
// 18 Bezahlt mit zwanzig Eiern. – Eierkorb auf die Theke, Verkäufer staunt
SH[18] = [(k, t) => { hideAll(); markt(); vkAn(t, 'shock'); vk.userData.head.rotation.set(0.3, 0, 0); const m = MI_STAND(); const mm = TL(-0.5, 0, 1.2); const d = place(mi, [mm.x, 0, mm.z], 1.6, {}, 'smug', t); eierKorb.visible = true; eierKorb.position.copy(TL(0.1, TOP + 0.03, 0.2)); eierKorb.scale.setScalar(1.2);
  return { c: cam(TL(0.55, 1.62, 3.55).toArray(), TL(0.5, 1.6, 3.35).toArray(), TL(-0.24, 1.3, 0.82).toArray(), TL(-0.24, 1.3, 0.82).toArray(), k, 46, 4), mode: MT, draw: x => { bigLabel(x, '🥚 × 20', [540, 330], since(t, Ws(18, 'zwanzig') - 0.2, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 80); HUD.arrowLabel(x, s, 'BEZAHLT 🥚', proj(eierKorb.position.clone().add(V(0, 0.2, 0))), [300, 1120], since(t, S(18) + 0.1, 0.25)); } }; }];
// 19 Verbesserung Nummer zwei: – Feuerstelle, Handy hängt an der Powerbank (Laden)
const pbAnHand = (d) => { const U = d.userData; const a = wpos(U.hands[0], [0, -0.05, 0]); PB.visible = true; PB.position.copy(a).add(V(0, -0.08, 0.06)); PB.rotation.set(0, d.rotation.y, 0); };
SH[19] = [(k, t) => { hideAll(); const d = amFeuer(mi, 'grin', t, false); handsPhone(d); phoneSet('laden', clamp(0.2 + (t - S(19)) * 0.5)); phone.userData.glow.intensity = 0.5; PB.visible = true; PB.position.copy(V(SITZ[0] + 0.35, 0.44, SITZ[2] + 0.12)); PB.rotation.set(0, 0.4, 0);
  return { c: cam([SITZ[0] + 1.6, 1.35, SITZ[2] + 2.3], [SITZ[0] + 1.4, 1.3, SITZ[2] + 2.0], [SITZ[0], 0.9, SITZ[2]], [SITZ[0], 0.95, SITZ[2]], k, 44, 5), mode: TAG, draw: x => { bigLabel(x, '2️⃣ VERBESSERUNG', [540, 330], since(t, S(19), 0.2), '#3ddc84'); HUD.badge(x, s, '⚡ AKKU LÄDT', since(t, S(19) + 0.2, 0.2), HUD.COL.gruen); } }; }];
// 20 das Schreiben. – Stempel, Handy nah
SH[20] = [(k, t) => { hideAll(); const d = amFeuer(mi, 'neutral', t, false); handsPhone(d); phoneScreen('chat'); phone.userData.glow.intensity = 0.6; d.userData.head.rotation.set(0.4, 0, 0);
  return { c: faceCam(d, k, { d0: 2.4, d1: 2.2, sx: 0.3, ty: 0.0, tdy: -0.3, fov: 42 }), mode: TAG, draw: x => HUD.fixStamp(x, s, W, H, 'SCHREIBEN', clamp((t - S(20) + 0.05) / 1.0)) }; }];
// 21 Michael tippt mit einem Finger. – großes Display, Zeigefinger
const T_TIPP = S(21) - 0.04, T_TIPP1 = S(23) - 0.3;
const tippN = t => Math.min(12, Math.floor(clamp((t - T_TIPP) / (T_TIPP1 - T_TIPP)) * 12.99));
SH[21] = [(k, t) => { hideAll(); const d = amFeuer(mi, 'angst', t, false); handsPhone(d); phoneScreen('chat'); phone.userData.glow.intensity = 0.6; d.userData.head.rotation.set(0.45, 0, 0);
  return { c: faceCam(d, k, { d0: 1.7, d1: 1.6, sx: -0.35, ty: -0.15, tdy: -0.15, fov: 42 }), mode: TAG, draw: x => { dim(0.35)(x); handyUI(x, since(t, S(21) - 0.05, 0.2), uiTippen(tippN(t), t)); bigLabel(x, '☝️ EIN FINGER', [540, 190], since(t, Ws(21, 'finger') - 0.4, 0.2), '#ffd43b'); } }; }];
// 22 Für „Hallo Steffi“ braucht er zehn Minuten. – Display, Uhr läuft, Hühner schlafen ein
SH[22] = [(k, t) => { hideAll(); const d = amFeuer(mi, 'angst', t, false); handsPhone(d); phoneScreen('chat'); phone.userData.glow.intensity = 0.6;
    return { c: cam([SITZ[0] + 1.1, 1.2, SITZ[2] + 1.7], [SITZ[0] + 1.0, 1.15, SITZ[2] + 1.55], [SITZ[0], 0.95, SITZ[2]], [SITZ[0], 0.95, SITZ[2]], k, 44, 5), mode: TAG,
      draw: x => { dim(0.35)(x); handyUI(x, 1, uiTippen(tippN(t), t)); const m = Math.min(10, Math.floor(clamp((t - S(22)) / (S(23) - S(22) - 0.3)) * 10.99)); bigLabel(x, `⏱ ${m} MIN`, [540, 190], since(t, S(22), 0.15), '#ff8ac8', 'rgba(14,16,24,0.88)', 66); } }; }];
// 23 Verbesserung Nummer drei: – Selfie-Arm, Michael grinst
SH[23] = [(k, t) => { hideAll(); const d = amFeuer(mi, 'grin', t, false); selfieArm(d, 1, 0.35); phoneSet('kamera'); phone.userData.glow.intensity = 0.4;
  return { c: cam([SITZ[0] + 1.5, 1.45, SITZ[2] + 2.2], [SITZ[0] + 1.3, 1.4, SITZ[2] + 1.95], [SITZ[0] + 0.1, 1.05, SITZ[2] + 0.2], [SITZ[0] + 0.1, 1.1, SITZ[2] + 0.2], k, 44, 5), mode: TAG, draw: x => bigLabel(x, '3️⃣ VERBESSERUNG', [540, 330], since(t, S(23), 0.2), '#3ddc84') }; }];
// 24 das Selfie. – Stempel
SH[24] = [(k, t) => { hideAll(); const d = amFeuer(mi, 'grin', t, false); d.userData.setMouthOpen(0.35); selfieArm(d, 1, 0.35); phoneSet('kamera');
  return { c: faceCam(d, k, { d0: 1.6, d1: 1.45, sx: -0.3, ty: 0.0, fov: 40 }), mode: TAG, draw: x => HUD.fixStamp(x, s, W, H, 'SELFIE', clamp((t - S(24) + 0.05) / 1.0)) }; }];
// 25 Erstes Foto: – Handy viel zu nah am Gesicht, Blitz
SH[25] = [(k, t) => { hideAll(); const d = amFeuer(mi, 'smug', t, false); const U = d.userData; U.arms[1].rotation.set(-2.2, 0, 0.5); U.elbows[1].rotation.set(-1.6, 0, 0); d.updateMatrixWorld(true); phone.visible = true; phone.position.copy(head(d, -0.05)).add(fwd(d, 0.12)).add(V(0, -0.1, 0)); phone.lookAt(head(d, -0.04)); phone.rotateY(Math.PI); phoneSet('kamera'); U.head.rotation.set(-0.35, 0, 0);
  return { c: faceCam(d, k, { d0: 2.0, d1: 1.85, sx: 0.55, ty: 0.02, tdy: -0.12, fov: 42 }), mode: TAG, draw: x => { bigLabel(x, '📸 FOTO 1', [540, 330], since(t, S(25), 0.15), '#fff'); blitz(x, t, S(26) - 0.15); } }; }];
// 26 nur ein Nasenloch. – Foto auf dem Display
SH[26] = [(k, t) => { hideAll(); const d = amFeuer(mi, 'shock', t, false); return { c: faceCam(d, 1, { d0: 1.6, d1: 1.6, sx: 0.3, fov: 40 }), mode: TAG, draw: x => { dim(0.45)(x); handyUI(x, since(t, S(26) - 0.1, 0.15), uiFoto(NASE_IMG, { z: 1.0, y: 0.0 })); bigLabel(x, '👃 NASENLOCH', [540, 190], since(t, Ws(26, 'nasenloch') - 0.35, 0.15), '#ff6a6a'); } }; }];
// 27 Zweites Foto: – Günther klettert auf den Hackklotz hinter ihm
SH[27] = [(k, t) => { hideAll(); const d = amFeuer(mi, 'grin', t, false); d.userData.setMouthOpen(0.3); selfieArm(d, 1, 0.35); phoneSet('kamera'); const g = guKlotz(); gu.userData.head.rotation.set(0.1, -0.5 + Math.sin(t * 4) * 0.1, 0); gu.userData.arme[0].rotation.set(-2.6, 0, -0.5);
  return { c: cam([SITZ[0] + 0.5, 1.45, SITZ[2] + 2.3], [SITZ[0] + 0.45, 1.42, SITZ[2] + 2.1], [SITZ[0] + 0.15, 1.05, SITZ[2] - 0.2], [SITZ[0] + 0.15, 1.08, SITZ[2] - 0.2], k, 48, 6), mode: TAG, draw: x => { bigLabel(x, '📸 FOTO 2', [540, 330], since(t, S(27), 0.15), '#fff'); blitz(x, t, S(28) - 0.15); HUD.arrowLabel(x, s, 'GÜNTHER 🦝', proj(wpos(gu.userData.head, [0, 0.12, 0])), [780, 600], since(t, S(27) + 0.25, 0.25)); } }; }];
// 28 Günther im Hintergrund. – Foto: Michael grinst, Günther hinten
SH[28] = [(k, t) => { hideAll(); const d = amFeuer(mi, 'angst', t, false); guKlotz(); return { c: faceCam(d, 1, { d0: 1.6, d1: 1.6, sx: -0.3, fov: 40 }), mode: TAG, draw: x => { dim(0.45)(x); handyUI(x, since(t, S(28) - 0.1, 0.15), uiFoto(SNAP_GUEN, { z: 0.92, y: 0.0 })); bigLabel(x, '🦝 FOTOBOMBE', [540, 190], since(t, Ws(28, 'hintergrund') - 0.4, 0.15), '#ffd43b'); } }; }];
// 29 Dann klaut Günther das Handy und macht dreihundert Selfies von sich. – Günther schnappt es, posiert, Galerie zählt hoch
const T_KLAU = Ws(29, 'handy') + 0.1, T_300 = Ws(29, 'macht') - 0.1;
SH[29] = [(k, t) => { hideAll(); const d = amFeuer(mi, 'shock', t, false); const u = clamp((t - S(29) - 0.1) / 0.6); const hp = handVor(d, 1, 0.45 - u * 0.2); const g = guKlotz(); const ga = wpos(gu.userData.arme[1], [0, -0.12, 0.04]);
    phone.visible = true; phone.position.copy(hp.clone().lerp(ga, ease(u))); phone.rotation.set(-0.5, 0.4 + u * 2, 0); phoneSet('kamera'); gu.userData.arme[1].rotation.set(-1.8 + u * 0.6, 0, 0.3); gu.userData.head.rotation.set(0.2, -0.4, 0);
    return { c: cam([SITZ[0] + 1.0, 1.5, SITZ[2] + 1.9], [SITZ[0] + 0.9, 1.45, SITZ[2] + 1.7], [SITZ[0] + 0.2, 1.1, SITZ[2] - 0.25], [SITZ[0] + 0.2, 1.1, SITZ[2] - 0.25], k, 46, 5), mode: TAG, draw: x => { bigLabel(x, '🦝 GEKLAUT!', [540, 330], since(t, T_KLAU - 0.3, 0.15), '#ff6a6a'); } }; },
  (k, t) => { hideAll(); const g = guKlotz(0.8); const U = gu.userData; U.arme[1].rotation.set(-2.5, 0, 0.35); U.arme[0].rotation.set(-2.8 + Math.sin(t * 6) * 0.2, 0, -0.5); U.head.rotation.set(0.1, Math.sin(t * 5) * 0.4, Math.sin(t * 4) * 0.2); g.updateMatrixWorld(true);
    phone.visible = true; phone.position.copy(wpos(U.arme[1], [0, -0.16, 0.05])); phone.lookAt(wpos(U.head, [0, 0, 0])); phone.rotateY(Math.PI); phoneSet('kamera'); const hp = wpos(U.head, [0, 0, 0]);
    const n = Math.max(1, Math.round(300 * Math.pow(clamp((t - T_300) / (S(30) - 0.2 - T_300)), 1.6)));
    return { c: { pos: hp.clone().add(V(Math.sin(0.35) * 0.9 + 0.2, 0.25, Math.cos(0.35) * 0.9)), target: hp.clone().add(V(0, -0.1, 0)), fov: 44, shadow: 3 }, mode: TAG,
      draw: x => { if (((t * 6) % 1) < 0.18) { x.save(); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(0, 0, W, H); x.restore(); } handyUI(x, since(t, T_300, 0.2), uiGalerie(n, t), { sc: 0.62, cx: 760, cy: 800 }); bigLabel(x, '🤳 ' + n + ' SELFIES', [540, 330], since(t, T_300, 0.15), '#ffd43b', 'rgba(14,16,24,0.88)', 66); } }; }];
// 30 Michael schickt trotzdem eins. – Chat: Bild gesendet
SH[30] = [(k, t) => { hideAll(); const d = amFeuer(mi, 'smug', t, false); handsPhone(d); phoneScreen('chat'); phone.userData.glow.intensity = 0.6;
  return { c: faceCam(d, k, { d0: 1.8, d1: 1.65, sx: 0.35, ty: -0.1, fov: 42 }), mode: TAG, draw: x => { dim(0.35)(x); handyUI(x, since(t, S(30) - 0.05, 0.2), uiChat(t > Ws(30, 'eins') ? 0.5 : 0, t)); bigLabel(x, '📤 GESENDET', [540, 190], since(t, Ws(30, 'eins') - 0.2, 0.15), '#3ddc84'); } }; }];
// 31 Süßer Waschbär. – Steffis Antwort
SH[31] = [(k, t) => { hideAll(); const d = amFeuer(mi, 'shock', t, false); handsPhone(d); phoneScreen('chat'); phone.userData.glow.intensity = 0.6;
  return { c: faceCam(d, k, { d0: 1.6, d1: 1.5, sx: -0.3, ty: -0.05, fov: 40 }), mode: TAG, draw: x => { dim(0.35)(x); handyUI(x, 1, uiChat(1, t, S(31) - 0.1)); bigLabel(x, '💬 STEFFI', [540, 190], since(t, S(31) - 0.1, 0.15), '#ff8ac8'); } }; }];
// 32 Und du auch. – zweite Antwort, Michael strahlt, Herzen
SH[32] = [(k, t) => { hideAll(); const d = amFeuer(mi, 'grin', t, false); d.userData.setMouthOpen(0.4); handsPhone(d); phoneScreen('chat'); phone.userData.glow.intensity = 0.6; d.userData.head.rotation.set(-0.1, 0, 0.1 * Math.sin(t * 4));
    return { c: faceCam(d, k, { d0: 1.5, d1: 1.3, sx: 0.25, ty: 0.05, fov: 40 }), mode: TAG, draw: x => { herzen(x, proj(head(d, 0.32)), t, 7); handyUI(x, 1, uiChat(2, t, -9, S(32) - 0.1), { sc: 0.62, cx: 790, cy: 800 }); bigLabel(x, '😊 „UND DU AUCH“', [540, 330], since(t, S(32) - 0.05, 0.2), '#ff8ac8'); } }; }];
// 33–36 Vorher (verkehrt herum) / Jetzt (schreibt mit Steffi) – Wisch + Regler
SH[33] = [(k, t) => { hideAll(); return { c: VNC, mode: ECKE_L, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); HUD.badge(x, s, 'VORHER 🙃', 1, HUD.COL.rot); } }; }];
SH[34] = [(k, t) => { hideAll(); return { c: VNC, mode: ECKE_L, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); HUD.badge(x, s, 'VORHER 🙃', 1, HUD.COL.rot); bigLabel(x, '🙃 VERKEHRT HERUM', [540, 1130], since(t, Ws(34, 'verkehrt') - 0.3, 0.2), '#ff6a6a'); } }; }];
const wisch = (t, lab) => x => { const wk = clamp((t - S(35) + 0.05) / 0.4); x.drawImage(SNAP_VORHER, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(SNAP_NACHHER, 0, 0); x.restore(); if (wk < 1) { x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } }
  HUD.badge(x, s, wk < 0.5 ? 'VORHER 🙃' : 'JETZT 💬', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); if (wk >= 1) flash(x, [W * 0.5, H * 0.4], t, 7, 220);
  if (lab) { HUD.chadMeter(x, s, 69, 76, clamp((t - S(36) + 0.1) / 1.0), { y: 330, titel: 'STAND NACH TAG 8', links: 'WALDSCHRAT', rechts: 'GENTLEMAN', emos: ['🐻', '🌲', '🙂', '🎩'] }); bigLabel(x, '💬 SCHREIBT MIT STEFFI', [540, 1150], since(t, Ws(36, 'steffi') - 0.4, 0.2), '#ff8ac8', 'rgba(14,16,24,0.88)', 54); } };
SH[35] = [(k, t) => { hideAll(); return { c: VNC, mode: ECKE_L, draw: wisch(t, false) }; }];
SH[36] = [(k, t) => { hideAll(); return { c: VNC, mode: ECKE_L, draw: wisch(t, true) }; }];
// 34 Nur im Wald hat er immer noch ein Plumpsklo. – neue Klamotten vor dem Plumpsklo
const KL = HU.KLO, KRY = -0.4, KF = V(Math.sin(KRY), 0, Math.cos(KRY));
SH[37] = [(k, t) => { hideAll(); const mp = KL.clone().addScaledVector(KF, 1.4).add(V(1.2, 0, 0.4)); const d = place(mi, [mp.x, 0, mp.z], KRY + 0.5, {}, 'sad', t); d.userData.head.rotation.set(0, -0.5, 0);
  return { c: cam(KL.clone().addScaledVector(KF, 5.4).add(V(1.6, 1.6, 0)).toArray(), KL.clone().addScaledVector(KF, 4.9).add(V(1.5, 1.55, 0)).toArray(), KL.clone().add(V(0.6, 1.25, 0.6)).toArray(), KL.clone().add(V(0.65, 1.25, 0.65)).toArray(), k, 46, 7), mode: TAG,
    draw: x => { bigLabel(x, '🚽 IMMER NOCH PLUMPSKLO', [540, 330], since(t, Ws(37, 'plumpsklo') - 0.5, 0.2), '#ff6a6a', 'rgba(14,16,24,0.88)', 52); emoRise(x, proj(KL.clone().add(V(0, 2.3, 0))), t, '🪰', 44, 3, 120); } }; }];
// 35 Und Brathähnchen isst er mit den Händen. – am Feuer, Keule mit beiden Händen, Hühner schauen entsetzt
SH[38] = [(k, t) => { hideAll(); const d = amFeuer(mi, 'grin', t); const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-1.1, 0, (i ? -1 : 1) * 0.35); U.elbows[i].rotation.set(-1.5, (i ? 1 : -1) * 0.4, 0); }); U.head.rotation.set(0.1 + Math.sin(t * 8) * 0.05, 0, 0); d.updateMatrixWorld(true); U.setMouthOpen(0.3 + 0.3 * Math.abs(Math.sin(t * 9)));
  const a = wpos(U.hands[0], [0, -0.08, 0]), b = wpos(U.hands[1], [0, -0.08, 0]); kl.visible = true; kl.position.copy(wpos(U.head, [0.2, -0.2, 0.16])); kl.rotation.set(0.2, d.rotation.y + Math.PI / 2, 0.3);
  const hs = HU.huehner; const ctr = V(...SITZ); [[0.9, 1.1], [-0.2, 1.35], [1.3, 0.4]].forEach(([dx, dz], i) => { const h = hs[i]; h.position.set(ctr.x + dx, 0, ctr.z + dz); h.rotation.y = Math.atan2(ctr.x - h.position.x, ctr.z - h.position.z); });
  return { c: cam([ctr.x + 1.2, 1.15, ctr.z + 2.4], [ctr.x + 1.0, 1.1, ctr.z + 2.15], [ctr.x + 0.2, 0.8, ctr.z + 0.3], [ctr.x + 0.2, 0.85, ctr.z + 0.3], k, 46, 5), mode: TAG,
    draw: x => { bigLabel(x, '🍗 MIT DEN HÄNDEN', [540, 330], since(t, Ws(38, 'händen') - 0.5, 0.2), '#ff6a6a'); for (let i = 0; i < 3; i++) { const p = proj(hs[i].position.clone().add(V(0, 0.5, 0))); if (p) { x.save(); x.font = `${48 * s}px "Noto Color Emoji"`; x.textAlign = 'center'; x.fillText('😱', p[0], p[1] - Math.abs(Math.sin(t * 6 + i)) * 10 * s); x.restore(); } } } }; }];
// 36–38 Abstimmung BAUMARKT / ESSEN vor Karo ohne Welt (36: A hell, 37: B hell, 38: beide)
const vL = outfit(), vR = outfit(); const VS = voteSet(vL, vR, ['#e08a2a', '#2f8fe0']); [vL, vR].forEach(v => { v.userData.setBartGlanz?.(1); v.userData.setStink(0); });
VS.g.add(hammer); VS.g.add(besteck); hammer.scale.setScalar(1.6); besteck.scale.setScalar(1.8);
const VOPTS = [{ wort: 'BAUMARKT', zeile: 'Echtes Bad für die Hütte.' }, { wort: 'ESSEN', zeile: 'Tischmanieren im Restaurant.' }];
const voteF = (p0, p1, modeOf) => (k, t) => { hideAll(); HU.root.visible = false; MK.root.visible = false; VS.g.updateMatrixWorld(true); [vL, vR].forEach((d, i) => { d.userData.setStink(0); d.userData.update(t + i); }); const [mode, t0] = modeOf(t);
  const aL = mode === 1 ? since(t, t0, 0.2) : 0, aR = mode === 0 ? since(t, t0, 0.2) : 0; vL.scale.setScalar(mode === 0 ? 1.05 : 1); vR.scale.setScalar(mode === 1 ? 1.05 : 1); vL.userData.setFace(mode === 1 ? 'neutral' : 'grin'); vR.userData.setFace(mode === 0 ? 'neutral' : 'grin');
  pose(vL, {}); vL.userData.arms[0].rotation.set(-2.2, 0, 0.45); vL.userData.elbows[0].rotation.set(-0.6, 0, 0); vL.updateMatrixWorld(true); hammer.position.copy(VS.g.worldToLocal(wpos(vL.userData.hands[0], [0, -0.1, 0.03]))); hammer.rotation.set(0, 0.2, 0.3 + Math.sin(t * 6) * 0.35);
  pose(vR, {}); vR.userData.arms[1].rotation.set(-2.2, 0, -0.45); vR.userData.elbows[1].rotation.set(-0.6, 0, 0); vR.updateMatrixWorld(true); besteck.position.copy(VS.g.worldToLocal(wpos(vR.userData.hands[1], [0, -0.1, 0.03]))); besteck.rotation.set(0, -0.22, Math.sin(t * 4) * 0.15);
  return { c: cam(p0, p1, [-300, 1.1, 0], [-300, 1.1, 0], k, 33, 3), mode: STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, titel: 'ABSTIMMUNG', unter: 'MICHAEL MACHT, WAS IHR WÄHLT →' }); VSD(0, aL)(x); VSD(1, aR)(x); } }; };
SH[39] = [voteF([-300, 2.0, 8.4], [-300, 2.0, 8.1], () => [0, S(39) - 0.04])];
SH[40] = [voteF([-300, 2.0, 8.1], [-300, 2.0, 7.8], () => [1, S(40) - 0.04])];
SH[41] = [voteF([-300, 2.0, 7.8], [-300, 2.0, 7.5], () => [2, 0])];


K.finish(SH, { KEY: { michael: 'gelb', steffi: 'pink', anrufen: 'pink', handy: 'lila', verkehrt: 'rot', herum: 'rot', ohr: 'rot', tagen: 'gelb', fünf: 'gelb', '5': 'gelb', '8': 'gelb', acht: 'gelb', '6': 'gelb', sechs: 'gelb', match: 'pink', problem: 'rot', menschen: 'rot', date: 'pink',
    knapp: 'gelb', verloren: 'rot', akku: 'gelb', leer: 'rot', hütte: 'gelb', strom: 'gruen', plan: 'gelb', erster: 'gelb', kartoffeln: 'gelb', an: 'gruen', drei: 'gelb', '3': 'gelb', sekunden: 'rot', günther: 'gelb', isst: 'rot',
    verbesserung: 'gruen', '1': 'gruen', '2': 'gruen', powerbank: 'blau', solarzelle: 'blau', zwanzig: 'gelb', '20': 'gelb', eiern: 'gelb', schreiben: 'gruen', finger: 'gelb', hallo: 'pink', zehn: 'rot', '10': 'rot', minuten: 'rot',
    selfie: 'gruen', foto: 'gelb', nasenloch: 'rot', hintergrund: 'gelb', klaut: 'rot', dreihundert: 'gelb', '300': 'gelb', selfies: 'gelb', schickt: 'gruen', süßer: 'pink', waschbär: 'pink', du: 'pink',
    vorher: 'rot', jetzt: 'gruen', schreibt: 'gruen', plumpsklo: 'rot', brathähnchen: 'gelb', händen: 'rot', baumarkt: 'gelb', restaurant: 'blau', essen: 'blau', wort: 'gelb' },
  NUM: { fünf: '5', sechs: '6', acht: '8', eins: '1', zwei: '2', drei: '3', zehn: '10', zwanzig: '20', dreihundert: '300' }, CAPY: { 39: 0.33, 40: 0.33, 41: 0.33 } });
