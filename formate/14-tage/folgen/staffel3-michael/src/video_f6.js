// Staffel 3 „Michael, der Waldmann“ – Folge 6 (Tag 6): FRISEUR (Verlierer Abstimmung 3, Vorlauf → Option B). Skript f6/SKRIPT.md, Timing f6/plan/timeline.json (38 Sätze, 62,1 s).
// Stand vorher (nach F5): gepflegter Vollbart, weiße Zähne mit Lücke, sauber, Weste cremeweiß, Arme/Brust/Rücken rasiert, Sackhose, 60 €. Haare lang/wild (sauber).
// Ergebnis: kurzer, verwuschelter Seitenscheitel (makeMichael … haare: 'scheitel'), Bart etwas kürzer (bartKurz: 1).
// Orte: saubere helle Ecke in der Hütte (Hook, Nils 31.12.), Hütte (Rückblende nachts, Problem abends, Feuerstelle), Landstraße mit Bushaltestelle + Linienbus (src/bus.js, x = 400),
//       Dorfplatz (src/markt.js) mit neuem „Salon Mia“ (src/salon.js), Abstimmungs-Studio (x = −300, ohne Welt).
// Hinweis: erzeugt aus src/video_f6.tpl.js (Bausteine aus video_f5.js), nicht direkt bearbeiten → python3 f6/baue_js.py
import { initSerie3 } from './serie3.js';
import { MICHAEL_TAG0, MICHAEL_BUERO } from './figuren.js';
import { stump } from './huette.js';
import { buildMarkt, MARKT_L, schein, korb } from './markt.js';
import { makeFrau, makeMann, schuerze, muetze } from './dorfleute.js';
import { buildLandstrasse, LAND_L } from './bus.js';
import { buildSalon } from './salon.js';
const K = await initSerie3(6);
const { THREE, E, W, H, s, V, ease, clamp, HU, HL, person, prop, onHide, hideAll, place, proj, wpos, cam, S, Ws, since, head, dim, bigLabel, voteSet, VSD, STUDIO, HUD, M, box, cyl, sphere, makeMichael, makeSteffi, makeGuenther, pose } = K;

// ---------- Licht ----------
const TAG = HL.TAG, ABEND = HL.ABEND, MT = MARKT_L.TAG, LT = LAND_L.TAG;
const NACHT_IN = { ...HL.NACHT, hemi: [0x6a78c0, 0x2a2430, 1.0], exp: 1.25, fogD: 0.004, vig: 0.3 };
const ECKE_L = { ...HL.INNEN, exp: 1.18, hemi: [0xfff4e6, 0x9a7a58, 1.15], fill: 0.5, vig: 0.18, sat: 1.05 };
const ECKE_M = { ...ECKE_L, key: [0xffd8a8, 2.6, [0.6, 0.45, 0.6]], hemi: [0xfff0e0, 0x9a7a58, 1.2], exp: 1.22, bloom: 0.16 };   // nächster Morgen: warmes Morgenlicht
const SALON_L = { ...MARKT_L.TAG, hemi: [0xfff4ea, 0x9a8a78, 1.25], exp: 1.1, fill: 0.4, vig: 0.14 };
const BUS_L = { ...LAND_L.TAG, hemi: [0xeef2f4, 0x6a6a5a, 1.2], exp: 1.08 };

// ---------- Welt ----------
const MK = buildMarkt(E); MK.root.visible = false; const SA = buildSalon(E, MK); const LS = buildLandstrasse(E, { x: 400 }); const bus = LS.bus, BU = bus.userData, LX = LS.X;
const markt = () => { HU.root.visible = false; LS.root.visible = false; MK.root.visible = true; };
const land = () => { HU.root.visible = false; MK.root.visible = false; LS.root.visible = true; };
const BW = (x, y, z) => { bus.updateMatrixWorld(true); return bus.localToWorld(V(x, y, z)); };
const LW = (x, y, z) => V(LX + x, y, z);
const SW = SA.W;

// ---------- Figuren ----------
const ST5 = { ...MICHAEL_TAG0, stink: 0, fliegen: 0, dreck: 0, haarFett: 0, bauchhaare: 0, rueckenhaare: 0 };
const mi = person(makeMichael(ST5, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false }));   // Stand nach Folge 5 (Haare noch wild)
const miW = person(makeMichael());   // Rückblende (Tag 0)
const bue = person(makeMichael(MICHAEL_BUERO, { buero: true }));   // Büro-Michael (Foto „wie im Büro“)
const st = person(makeSteffi());
const gu = makeGuenther(); person(gu); gu.userData.setFace = () => {};
for (const m of [mi, miW]) { m.userData.setBartGlanz?.(1); m.userData.setStink(0); for (const f of m.userData.feet) { const hm = M({ color: 0x2a1a10 }); for (let i = 0; i < 14; i++) { const h = cyl(0.0012, 0.0012, 0.022, hm, (i % 5 - 2) * 0.018, 0.012, 0.13 + Math.floor(i / 5) * 0.03, 3); h.rotation.set(0.6 + (i % 3) * 0.3, 0, (i % 2 ? 1 : -1) * 0.4); f.add(h); } } }
miW.userData.setStink(1.4); miW.userData.setBartGlanz = undefined;
const mia = person(makeFrau({ shirtFarbe: '#2a2a30', oberteil: 'bluse', hose: 'jeans', bauch: 0.15 }, { haar: 0x9a3a2a, stil: 'dutt', alt: 0 })); schuerze(mia, 0x1e1e22);   // Friseurin Mia
const fahrer = person(makeMann({ shirtFarbe: '#a8c8e8', oberteil: 'hemd', hose: 'anzug', bauch: 0.55, frisur: 'mittelscheitel', haarFarbe: 0x5a5048 }, { schnurrbart: 0x5a5048 }));    // Busfahrer (ohne Mütze: Haare stachen durch)
const p1 = person(makeMann({ shirtFarbe: '#3a6a4a', oberteil: 'hoodie', hose: 'jeans', frisur: 'mittelscheitel', haarFarbe: 0x3a2416 })), p2 = person(makeFrau({ shirtFarbe: '#d8b040', oberteil: 'bluse', hose: 'jeans' }, { haar: 0x2a1a12, stil: 'offen' }));
const p3 = person(makeMann({ shirtFarbe: '#5a6ad0', oberteil: 'hemd', hose: 'anzug', bauch: 0.5, haarFarbe: 0x8a8680 })), p4 = person(makeFrau({ shirtFarbe: '#3aa0a0', oberteil: 'bluse', hose: 'jeans' }, { haar: 0xb8743a, stil: 'dutt' }));
const BGP = [[p3, [-12.0, 0, 6.4], -Math.PI / 2], [p4, [12.0, 0, 5.6], Math.PI / 2], [p1, [-1.6, 0, 2.0], 2.4], [p2, [4.8, 0, 4.2], -2.2]];
const hintergrund = (t, skip = []) => { for (const [d, p, ry] of BGP) if (!skip.includes(d)) place(d, p, ry + Math.sin(t * 0.7 + p[0]) * 0.2, {}, 'neutral', t); };
// Friseur-Umhang (rosa, weiße Streifen) über Michael im Stuhl
const umhang = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#f6f2ee' : '#d86a8a'; x.fillRect(i * 16, 0, 16, 64); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1);
  const g = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.42, 0.74, 28, 1, true), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, side: THREE.DoubleSide })); g.castShadow = true; return g; })();
mi.userData.torso.add(umhang); umhang.position.set(0, 0.24, 0.04); umhang.visible = false;
const setUmhang = (on) => { umhang.visible = on; mi.userData.arms.forEach(a => a.visible = !on); };

// ---------- Requisiten ----------
const M2 = (c, o = {}) => M({ color: c, ...o });
// Fischgräten-Kamm: Wirbelsäule + Gräten, Kopf und Schwanz
const graete = (() => { const g = new THREE.Group(); const bm = M2(0xf2ece0, { roughness: 0.4 }); const sp = cyl(0.005, 0.005, 0.26, bm, 0, 0, 0, 6); sp.rotation.z = Math.PI / 2; g.add(sp);
  for (let i = 0; i < 13; i++) { const x = -0.1 + i * 0.016; for (const sy of [1, -1]) { const r = cyl(0.0018, 0.0012, 0.05 - Math.abs(i - 6) * 0.002, bm, x, sy * 0.025, 0, 4); r.rotation.z = sy * 0.25; g.add(r); } }
  const kopf = sphere(0.025, bm, -0.135, 0, 0, 10); kopf.scale.set(1.3, 0.9, 0.6); g.add(kopf); g.add(sphere(0.006, M2(0x1a1a1a), -0.145, 0.008, 0.013, 6));
  const sw = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.04, 3), bm); sw.rotation.z = -Math.PI / 2; sw.scale.z = 0.3; sw.position.x = 0.15; g.add(sw); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
E.scene.add(graete); prop(graete);
const eierKorb = korb(0, 1); { for (let i = 0; i < 9; i++) { const e = sphere(0.03, M2(i % 3 ? 0xf4ead8 : 0xc89a6a, { roughness: 0.55 }), Math.cos(i * 2.4) * 0.09 * Math.sqrt(i / 9), 0.14 + (i % 3) * 0.012, Math.sin(i * 2.4) * 0.09 * Math.sqrt(i / 9), 12); e.scale.y = 1.3; eierKorb.add(e); } } E.scene.add(eierKorb); prop(eierKorb); eierKorb.scale.setScalar(0.8);
const zehner = schein('#d8a878', '10'); E.scene.add(zehner); prop(zehner); zehner.scale.setScalar(1.6);
const ticket = box(0.055, 0.09, 0.002, M2(0xffffff, { roughness: 0.7 })); E.scene.add(ticket); prop(ticket);
const zapfen = (() => { const g = new THREE.Group(); const zm = M2(0x7a5032, { roughness: 0.8 }); const c = sphere(0.03, zm, 0, 0, 0, 10); c.scale.set(1, 1.7, 1); g.add(c); for (let i = 0; i < 22; i++) { const sc = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.022, 4), zm); const a = i * 2.4, y = -0.04 + (i / 22) * 0.08; sc.position.set(Math.cos(a) * 0.026, y, Math.sin(a) * 0.026); sc.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); g.add(sc); } g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
E.scene.add(zapfen); prop(zapfen);
const kronkorken = (() => { const g = new THREE.Group(); [[0xc8242a, -0.022], [0x2a8a3a, 0.022]].forEach(([c, x]) => { const k = cyl(0.016, 0.017, 0.006, M2(c, { metalness: 0.7, roughness: 0.3 }), x, 0, 0, 21); k.rotation.x = Math.PI / 2; g.add(k); const r = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0022, 4, 21), M2(0xd8d8d8, { metalness: 0.9, roughness: 0.25 })); r.position.set(x, 0, 0.003); g.add(r); }); return g; })();
E.scene.add(kronkorken); prop(kronkorken);
const schere = (() => { const g = new THREE.Group(); const st2 = M2(0xd8dce0, { metalness: 0.9, roughness: 0.2 }), gr = M2(0x1e1e22, { roughness: 0.4 }); for (const sy of [1, -1]) { const b = box(0.13, 0.008, 0.003, st2, 0.065, 0, 0); b.rotation.z = sy * 0.12; g.add(b); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.005, 6, 16), gr); ring.position.set(-0.025, sy * 0.022, 0); g.add(ring); } g.userData.blades = g.children.filter((_, i) => i % 2 === 0); return g; })();
E.scene.add(schere); prop(schere);
const setSchere = (t, on = true) => schere.userData.blades.forEach((b, i) => b.rotation.z = (i ? -1 : 1) * (on ? 0.05 + Math.abs(Math.sin(t * 14)) * 0.22 : 0.12));
const kamm = box(0.15, 0.03, 0.004, M2(0x1e1e22, { roughness: 0.35 })); E.scene.add(kamm); prop(kamm);
const trimmer = (() => { const g = new THREE.Group(); g.add(box(0.04, 0.15, 0.03, M2(0x2a2a30, { roughness: 0.35 }), 0, 0, 0, 0.012)); g.add(box(0.042, 0.02, 0.01, M2(0xd8dce0, { metalness: 0.9, roughness: 0.2 }), 0, 0.08, 0)); g.add(sphere(0.004, M2(0x3ddc84, { emissive: 0x3ddc84, emissiveIntensity: 1 }), 0, -0.02, 0.016, 6)); return g; })();
E.scene.add(trimmer); prop(trimmer);
const foehn = (() => { const g = new THREE.Group(); const fm = M2(0xe86a9a, { roughness: 0.35 }); const b = cyl(0.045, 0.05, 0.19, fm, 0, 0, 0, 18); b.rotation.x = Math.PI / 2; g.add(b); g.add(box(0.045, 0.14, 0.05, fm, 0, -0.09, 0.06, 0.015)); const d2 = cyl(0.03, 0.045, 0.04, M2(0x2a2a30), 0, 0, -0.11, 16); d2.rotation.x = Math.PI / 2; g.add(d2); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
E.scene.add(foehn); prop(foehn);
// Handy (Rückblende) + Kommode mit Schublade (wie Folge 0–5)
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

onHide.push(() => { HU.root.visible = true; MK.root.visible = false; LS.root.visible = false; HU.huehner.forEach(h => h.visible = true); setSchub(0); schubLicht.intensity = 0; phone.userData.glow.intensity = 0; ECKE.visible = false; ECKE.userData.lampe.intensity = 0; hocker.visible = false;
  for (const d of [mi, mia, fahrer, p1, p2, p3, p4]) { const U = d.userData; U.head.rotation.set(0, 0, 0); U.setMouthOpen(0); }
  mi.userData.setFrisur('wild'); mi.userData.setRanke(0); mi.userData.setBartKurz(0); setUmhang(false); SA.haufen(0);
  gu.userData.setPose('sitz'); gu.userData.head.rotation.set(0, 0, 0); gu.userData.arme.forEach((a, i) => a.rotation.set(-0.7, 0, (i ? 1 : -1) * 0.15)); gu.userData.body.position.set(0, 0, 0); gu.userData.body.rotation.set(0, 0, 0); gu.userData.body.scale.set(1, 1, 1);
  BU.setTuer(0); bus.position.set(LS.SPUR, 0, 0); BU.setRaeder(0); });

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
// Feuerstelle (Sitz auf dem Baumstumpf wie Folge 4)
const SITZ = [-4.05, 0, 3.75], SITZ_RY = 0.1; const hocker = stump(0.24, 0.42, SITZ[0], 0, SITZ[2] - 0.08); E.scene.add(hocker); prop(hocker);
const amFeuer = (face, t) => { hocker.visible = true; HU.setFeuer(true); return place(mi, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, face, t); };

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

function wind(x, p, t, dir = 1, n = 7) { if (!p) return; x.save(); x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineCap = 'round'; x.lineWidth = 7 * s; for (let i = 0; i < n; i++) { const f = (t * 2.2 + i / n) % 1; const y = p[1] + (i - n / 2) * 26 * s; const x0 = p[0] + dir * (40 + f * 220) * s; x.globalAlpha = Math.sin(f * Math.PI); x.beginPath(); x.moveTo(x0, y); x.quadraticCurveTo(x0 + dir * 40 * s, y - 14 * s, x0 + dir * 90 * s, y); x.stroke(); } x.restore(); }
// Hände an den Kopf (Haare zusammenbinden)
const haendeKopf = (d, t, w = 0) => { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-2.5 + Math.sin(t * 6 + i) * 0.08 * w, 0, (i ? -1 : 1) * 0.55); U.elbows[i].rotation.set(-1.75, 0, 0); }); d.updateMatrixWorld(true); };

// ---------- Salon: Michael im Stuhl, Mia dahinter ----------
const STUHL_W = () => SW(0.6, 0, -0.4); const MI_RY = SA.RY(Math.PI / 2);
const imStuhl = (face, t, frisur = 'wild', bart = 0) => { markt(); const p = STUHL_W(); const d = place(mi, [p.x, 0.0, p.z], MI_RY, { sit: true, seatH: 0.62 }, face, t); d.userData.setFrisur(frisur); d.userData.setBartKurz(bart); setUmhang(true); d.updateMatrixWorld(true); return d; };
// Mia steht hinter Michael (lokal x kleiner, leicht zur Kamera versetzt), schaut auf seinen Kopf
const miaBei = (face, t, o = {}) => { const p = SW(o.lx ?? 0.05, 0, o.lz ?? -0.95); const h = head(mi, 0.1); const ry = Math.atan2(h.x - p.x, h.z - p.z); const d = place(mia, [p.x, 0, p.z], ry + (o.dry ?? 0), {}, face, t); mia.userData.laecheln?.(o.lach ?? 0.4); return d; };
const miaHand = (i, hoch = 0.5, fwd = 0.06) => handVor(mia, i, hoch);
// Kamera im Salon: von der Spiegelseite auf Michaels Gesicht (Mia im Hintergrund), Abstand d
const salonCam = (k, o = {}) => { const a = SW(o.x0 ?? 2.45, o.y0 ?? 1.5, o.z0 ?? -0.15), b = SW(o.x1 ?? 2.2, o.y1 ?? 1.48, o.z1 ?? -0.2); const tg = head(mi, o.ty ?? -0.02); tg.y += o.tdy ?? 0; return { pos: a.lerp(b, ease(k)), target: tg, fov: o.fov ?? 38, shadow: 4 }; };

// ---------- Schnappschüsse ----------
const snap = (setup, c, mode) => { hideAll(); setup(); if (typeof c === 'function') c = c(); const m = E.setMode('day', mode); E.render(c, m); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(E.renderer.domElement, 0, 0); return cv; };
const SNAP_STEFFI = snap(() => { place(st, [-6.5, 0, 7.2], 0.3); st.userData.laecheln(0.6); }, { pos: V(-6.3, 1.62, 8.6), target: V(-6.45, 1.56, 7.2), fov: 34, shadow: 3 }, TAG);
const SNAP_BUERO = snap(() => { HU.root.visible = false; const d = place(bue, [-300, 0, 0.3], 0.15, {}, 'neutral', 0.5); }, { pos: V(-299.85, 1.62, 1.75), target: V(-299.98, 1.55, 0.3), fov: 30, shadow: 3 }, STUDIO);
const VNC = eckeCam(1, { y: 1.15, d0: 2.6, d1: 2.6, sx: 0.1, fov: 40 });
const SNAP_VORHER = snap(() => { const d = inEcke(mi, 'neutral', 0.4); d.userData.setRanke(1, 1); d.userData.update(1.3); }, VNC, ECKE_L);
const SNAP_NACHHER = snap(() => { const d = imStuhl('grin', 0.4, 'scheitel', 1); setUmhang(false); d.userData.setMouthOpen(0.5); d.userData.update(1.3); }, () => salonCam(1, { x0: 2.55, x1: 2.55, z0: -0.1, z1: -0.1, y0: 1.5, y1: 1.5, ty: 0.0, tdy: -0.12, fov: 40 }), SALON_L);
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
// 0 Das ist Michael. – helle Ecke, wilde Haare, Herzen
SH[0] = [(k, t) => { hideAll(); const d = inEcke(mi, 'grin', t); d.userData.head.rotation.set(0, 0, 0.08 * Math.sin(t * 3));
  return { c: eckeCam(k, { y: 1.2, d0: 3.3, d1: 2.6, sx: 0.1 }), mode: ECKE_L, draw: x => { herzen(x, proj(head(d, 0.32)), t); bigLabel(x, '🧔 MICHAEL', [540, 330], since(t, 0.1, 0.2)); } }; }];
// 1 Michael bindet seine Haare mit einer Ranke zusammen. – Hände am Kopf, dann Ranke sitzt
const T_RANKE = Ws(1, 'ranke') - 0.1;
SH[1] = [(k, t) => { hideAll(); const d = inEcke(mi, 'smug', t); haendeKopf(d, t, 1); d.userData.setRanke(t > T_RANKE - 0.5 ? 1 : 0, 0);
    return { c: eckeCam(k, { y: 1.3, d0: 2.4, d1: 2.2, sx: -0.35, fov: 40 }), mode: ECKE_L, draw: x => herzen(x, proj(head(d, 0.32)), t, 4) }; },
  (k, t) => { hideAll(); const d = inEcke(mi, 'grin', t); d.userData.setRanke(1, 0); d.rotation.y = ECKE_RY + 0.45; d.updateMatrixWorld(true);
    return { c: eckeCam(k, { y: 1.48, d0: 1.75, d1: 1.6, sx: 0.25, fov: 36 }), mode: ECKE_L, draw: x => { HUD.arrowLabel(x, s, 'RANKE 🌿', proj(head(d, 0.2)), [780, 560], since(t, T_RANKE, 0.25)); herzen(x, proj(head(d, 0.34)), t, 4); } }; }];
// 2 Am nächsten Morgen blüht die Ranke. – Morgenlicht, Blüten wachsen
SH[2] = [(k, t) => { hideAll(); const d = inEcke(mi, 'grin', t); d.rotation.y = ECKE_RY + 0.3; d.updateMatrixWorld(true); const bl = clamp((t - Ws(2, 'blüht') + 0.35) / 0.9); d.userData.setRanke(1, bl); ECKE.userData.lampe.intensity = 1.4;
  return { c: eckeCam(k, { y: 1.5, d0: 1.85, d1: 1.55, sx: 0.2, fov: 36 }), mode: ECKE_M, draw: x => { HUD.badge(x, s, '☀️ NÄCHSTER MORGEN', since(t, S(2), 0.2), HUD.COL.gelb); if (bl > 0.3) { flash(x, proj(head(d, 0.2)), t, 7, 170, '#ffe8f4'); emoRise(x, proj(head(d, 0.3)), t, '🐝', 48, 2, 200); } bigLabel(x, '🌸 BLÜHT!', [540, 330], since(t, Ws(2, 'blüht') - 0.1, 0.2), '#ff8ac8'); herzen(x, proj(head(d, 0.36)), t, 4); } }; }];
// 3 Rückblende: Michael Tag 0 selbst, dann Schublade von oben mit Dating-App
const T_ALS = Ws(3, 'als') - 0.06;
SH[3] = [(k, t) => { hideAll(); HU.setInnen(true);
  if (t < T_ALS) { const u = clamp((t - S(3) + 0.04) / (T_ALS - S(3) + 0.04)); const d = place(miW, [-0.35, HU.FY, -4.2], 0.25, {}, 'neutral', t); d.userData.setStink(1.4); d.userData.head.rotation.set(0, Math.sin(t * 1.5) * 0.08, 0);
    return { c: faceCam(d, u, { d0: 2.5, d1: 2.2, sx: 0.25, ty: 0.0, tdy: -0.16, fov: 40 }), mode: NACHT_IN, draw: x => { HUD.badge(x, s, '⏪ VOR 6 TAGEN', 1, HUD.COL.lila); bigLabel(x, '🧔 MICHAEL · TAG 0', [540, 330], since(t, Ws(3, 'michael') - 0.15, 0.2), '#ffd43b'); } }; }
  const u = clamp((t - T_ALS) / (S(4) - 0.04 - T_ALS)); setSchub(0.75, 0.6, t); schubLicht.intensity = 0.2 + 0.1 * Math.sin(t * 20); schub.parent.updateMatrixWorld(true);
  phone.visible = true; phone.position.copy(wpos(schub, [0.02 + Math.sin(t * 70) * 0.003, -0.112, 0.08])); phone.rotation.set(-Math.PI / 2, 0, 0.25 + Math.sin(t * 60) * 0.02); phone.userData.glow.intensity = 0.2;
  const pc = wpos(schub, [0.02, -0.11, 0.08]);
  return { c: cam([pc.x + 0.05, pc.y + 1.05, pc.z + 0.2], [pc.x + 0.03, pc.y + 0.8, pc.z + 0.15], [pc.x - 0.02, pc.y, pc.z - 0.03], [pc.x - 0.01, pc.y, pc.z - 0.02], u, 44, 2), mode: NACHT_IN,
    draw: x => { HUD.badge(x, s, '⏪ VOR 6 TAGEN', 1, HUD.COL.lila); bigLabel(x, '📳 BRRRR', [540, 330], since(t, T_ALS + 0.1, 0.15), '#fff'); HUD.arrowLabel(x, s, 'DATING-APP 🔥', proj(pc), [760, 1560], since(t, Ws(3, 'handy') - 0.2, 0.25)); } }; }];
// 4 Ein Match mit Steffi.
SH[4] = [(k, t) => { hideAll(); HU.setInnen(true); const d = place(miW, [0.2, HU.FY, -3.8], -0.25, {}, 'shock', t); handsPhone(d); phone.userData.glow.intensity = 0.9;
  return { c: faceCam(d, k, { d0: 2.3, d1: 2.15, sx: 0.3, ty: 0.0, tdy: -0.15, fov: 40 }), mode: NACHT_IN, draw: x => { dim(0.4)(x); phoneMatch(x, since(t, S(4) - 0.05, 0.25), since(t, Ws(4, 'steffi') - 0.35, 0.6)); HUD.badge(x, s, '⏪ VOR 6 TAGEN', 1, HUD.COL.lila); } }; }];
// 5 Das Problem:
SH[5] = [(k, t) => { hideAll(); HU.setStrahlen(false); place(mi, [0, 0, 5.2], 0, {}, 'sad', t);
  return { c: cam([0.3, 1.5, 8.2], [0.9, 3.6, 10.6], [0, 1.1, 5.2], [0, 0.9, 4.8], k, 44, 10), mode: ABEND, draw: x => bigLabel(x, '⚠️ DAS PROBLEM', [540, 330], since(t, S(5), 0.2), '#ff6a6a') }; }];
// 6 seit fünf Jahren keinen Menschen / Date in acht Tagen
SH[6] = [(k, t) => { hideAll(); const d = place(mi, [0, 0, 5.2], 0.2, {}, 'angst', t); return { c: faceCam(d, k, { d0: 2.2, d1: 1.8, sx: -0.25, ty: 0.05, tdy: -0.12, fov: 38 }), mode: ABEND, draw: x => bigLabel(x, '👥 5 JAHRE KEIN MENSCH', [540, 330], since(t, Ws(6, 'menschen') - 0.4, 0.2), '#ffd43b') }; },
  (k, t) => { hideAll(); HU.setStrahlen(false); const d = place(mi, [0, 0, 5.2], 0.2, {}, 'shock', t); d.userData.arms.forEach((a, i) => a.rotation.set(-0.3, 0, (i ? -1 : 1) * 0.5)); d.updateMatrixWorld(true);
    return { c: cam([1.3, 1.4, 8.0], [1.0, 1.4, 7.4], [0, 1.2, 5.2], [0, 1.25, 5.2], k, 42, 6), mode: ABEND, draw: x => bigLabel(x, '📅 DATE IN 8 TAGEN', [540, 330], since(t, Ws(6, 'acht') - 0.2, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 58) }; }];
// 7–8 Und jetzt das, was knapp verloren hat: Friseur. – Kommentar-Karte, Badge TAG 6
const KOMM = t => x => { HUD.badge(x, s, 'TAG 6', since(t, S(7), 0.2), HUD.COL.gruen); HUD.comment(x, s, W, H, 'lukas.2012', 'FRISEUR!! der sieht aus wie ein wischmopp 😭💇', since(t, S(7) + 0.05, 0.35), { likes: '4.318', tag: '· Folge 4', y: 300 }); };
SH[7] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'neutral', t); return { c: frontCam(d, k, { y: 1.55, d0: 2.8, d1: 2.6, sx: 0.2, ch: 1.6, fov: 42 }), mode: TAG, draw: KOMM(t) }; }];
SH[8] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'shock', t); d.userData.head.rotation.set(0, Math.sin(t * 9) * 0.25, 0);
  return { c: frontCam(d, k, { y: 1.5, d0: 2.2, d1: 2.0, sx: 0.15, ch: 1.55, fov: 42 }), mode: TAG, draw: x => { KOMM(t)(x); bigLabel(x, '💇 FRISEUR', [540, 1150], since(t, S(8) - 0.05, 0.15), '#ffd43b', 'rgba(14,16,24,0.85)', 66); } }; }];
// 9 Erster Plan: – Feuerstelle, Michael hält eine Fischgräte hoch
const QG = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.0, 0.3, 1.05)); const graeteStuck = (d) => { graete.visible = true; graete.position.copy(wpos(d.userData.head, [-0.2, 0.36, 0.03])); d.userData.head.getWorldQuaternion(graete.quaternion); graete.quaternion.multiply(QG); graete.scale.setScalar(1.5); };
const graeteHand = (d, hoch = 0.35, i = 1) => { const hp = handVor(d, i, hoch); graete.visible = true; graete.scale.setScalar(1.3); graete.position.copy(hp).add(V(0, 0.1, 0.04)); graete.rotation.set(0, d.rotation.y, 0.35); return hp; };
SH[9] = [(k, t) => { hideAll(); const d = amFeuer('smug', t); const hp = graeteHand(d, 0.7); const tg = head(d, -0.1).lerp(hp, 0.5);
  return { c: cam([tg.x + 0.5, tg.y + 0.15, tg.z + 2.3], [tg.x + 0.42, tg.y + 0.12, tg.z + 2.05], tg.toArray(), tg.toArray(), k, 44, 4), mode: TAG, draw: x => bigLabel(x, '🌲 NATUR-PLAN', [540, 330], since(t, S(9), 0.2), '#ffd43b') }; }];
// 10 ein Kamm aus einer Fischgräte. – Gräte nah
SH[10] = [(k, t) => { hideAll(); const d = amFeuer('grin', t); const hp = graeteHand(d, 0.55); graete.rotation.set(0, d.rotation.y, 0.1 + Math.sin(t * 2) * 0.05);
  return { c: cam([hp.x + 0.15, hp.y + 0.12, hp.z + 0.75], [hp.x + 0.12, hp.y + 0.1, hp.z + 0.62], [hp.x, hp.y + 0.05, hp.z], [hp.x, hp.y + 0.05, hp.z], k, 40, 2), mode: TAG,
    draw: x => { HUD.arrowLabel(x, s, 'FISCHGRÄTE 🐟', proj(graete.position), [300, 560], since(t, Ws(10, 'fischgräte') - 0.35, 0.25)); bigLabel(x, '🐟 = 💇 KAMM', [540, 330], since(t, Ws(10, 'kamm') - 0.15, 0.2), '#ffd43b'); } }; }];
// 11 Der Kamm bleibt stecken. – Gräte steckt seitlich im Haar, Michael zieht
SH[11] = [(k, t) => { hideAll(); const d = amFeuer('angst', t); const U = d.userData; U.head.rotation.set(0, 0, -0.18 - 0.08 * Math.abs(Math.sin(t * 10))); U.arms[1].rotation.set(-2.4, 0, -0.75); U.elbows[1].rotation.set(-1.2 + Math.sin(t * 14) * 0.08, 0, 0); d.updateMatrixWorld(true);
  graeteStuck(d);
  return { c: faceCam(d, k, { d0: 2.2, d1: 2.0, sx: 0.35, ty: 0.12, tdy: -0.08, fov: 40 }), mode: TAG, draw: x => { bigLabel(x, '🔒 STECKT FEST', [540, 330], since(t, Ws(11, 'stecken') - 0.2, 0.2), '#ff6a6a'); HUD.arrowLabel(x, s, 'KAMM 🐟', proj(graete.position), [820, 600], since(t, S(11) + 0.1, 0.2)); } }; }];
// 12 Also fährt er zum ersten Mal seit fünf Jahren Bus. – Landstraße, Bus kommt, hält
const MI_STOP = [3.75, 0.12, -0.3];
const stopMichael = (face, t) => { const d = place(mi, [LX + MI_STOP[0], MI_STOP[1], MI_STOP[2]], -Math.PI / 2 - 0.55, {}, face, t); d.userData.setFrisur('wild'); const hp = handVor(d, 0, 0.0); eierKorb.visible = true; eierKorb.position.copy(hp).add(V(0, -0.2, 0)); eierKorb.rotation.set(0, 0, 0); graeteStuck(d); return d; };
const T_HALT = S(12) + (S(13) - S(12)) * 0.62;
SH[12] = [(k, t) => { hideAll(); land(); const u = clamp((t - S(12) + 0.2) / (T_HALT - S(12) + 0.2)); const bz = 4.3 + (1 - ease(Math.min(1, u * 1.05))) * 34; bus.position.set(LS.SPUR, 0, bz); BU.setRaeder(bz); stopMichael('grin', t);
    return { c: cam(LW(2.7, 1.5, -5.6).toArray(), LW(2.8, 1.5, -5.1).toArray(), LW(3.2, 1.45, 3).toArray(), LW(3.4, 1.45, 1.5).toArray(), k, 46, 10), mode: LT, draw: x => bigLabel(x, '🚌 ERSTE BUSFAHRT SEIT 5 JAHREN', [540, 330], since(t, Ws(12, 'bus') - 0.4, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 46) }; },
  (k, t) => { hideAll(); land(); bus.position.set(LS.SPUR, 0, 4.3); const tu = clamp((t - T_HALT) / 0.5); BU.setTuer(tu); const d = stopMichael('shock', t); d.userData.head.rotation.set(-0.1, 0, 0);
    return { c: cam(LW(2.95, 1.6, -3.4).toArray(), LW(3.0, 1.6, -3.1).toArray(), LW(3.6, 1.5, -0.2).toArray(), LW(3.6, 1.5, -0.2).toArray(), k, 44, 6), mode: LT, draw: x => { bigLabel(x, '🚌 ZISCH!', [540, 330], since(t, T_HALT + 0.1, 0.2), '#fff'); } }; }];
// 13 Er will mit Eiern bezahlen. – in der Tür, Eierkorb zum Fahrer
const FAHRER_W = () => BW(BU.FAHRER_P.x, BU.FLOOR, BU.FAHRER_P.z);
const imBus = (face, t, fface = 'neutral', dry = 0) => { land(); bus.position.set(LS.SPUR, 0, 4.3); BU.setTuer(1); const fp = FAHRER_W(); place(fahrer, [fp.x, fp.y, fp.z], Math.PI - 0.45, { sit: true, seatH: 0.5 }, fface, t);
  const tp = BW(BU.TUER_P.x + 0.05, BU.TUER_P.y, BU.TUER_P.z); const d = place(mi, [tp.x, tp.y, tp.z], -Math.PI / 2 - 0.35 + dry, {}, face, t); d.userData.setFrisur('wild'); graeteStuck(d); return d; };
SH[13] = [(k, t) => { hideAll(); const d = imBus('smug', t, 'neutral', 0.85); const hp = handVor(d, 1, 0.3); eierKorb.visible = true; eierKorb.position.copy(hp).add(V(0, -0.12, 0)); eierKorb.rotation.set(0, 0, 0);
  const a = BW(-1.05, 2.0, -3.2), b = BW(-1.0, 1.98, -3.35), tg = BW(0.6, 1.75, -4.55); return { c: cam(a.toArray(), b.toArray(), tg.toArray(), tg.toArray(), k, 52, 5), mode: BUS_L,
    draw: x => { HUD.arrowLabel(x, s, 'EIER 🥚', proj(eierKorb.position.clone().add(V(0, 0.15, 0))), [760, 1160], since(t, Ws(13, 'eiern') - 0.3, 0.25)); bigLabel(x, '🥚 = 🎫 ?', [540, 330], since(t, Ws(13, 'bezahlen') - 0.3, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 64); } }; }];
// 14 Der Busfahrer schaut ihn nur an. – Fahrer nah, regungslos
SH[14] = [(k, t) => { hideAll(); imBus('smug', t, 'neutral'); fahrer.userData.head.rotation.set(0, 0.35, 0); const h = head(fahrer, 0.05); const a = BW(0.5, 1.75, -5.35), b = BW(0.42, 1.73, -5.25);
  return { c: cam(a.toArray(), b.toArray(), [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 36, 3), mode: BUS_L, draw: x => { HUD.arrowLabel(x, s, 'BUSFAHRER 🚌', proj(head(fahrer, 0.3)), [780, 560], since(t, Ws(14, 'busfahrer') - 0.2, 0.25)); bigLabel(x, '😐 …', [540, 330], since(t, Ws(14, 'schaut') - 0.1, 0.2), '#fff'); } }; }];
// 15 Zum Glück hat er jetzt sechzig Euro. – Zehner hinhalten, Ticket
SH[15] = [(k, t) => { hideAll(); const d = imBus('grin', t, 'neutral'); const hp = handVor(d, 0, 0.5); zehner.visible = true; zehner.position.copy(hp).add(V(0, 0.03, 0)); zehner.rotation.set(0, d.rotation.y, 0.2); const hl = handVor(d, 1, 0.0); eierKorb.visible = true; eierKorb.position.copy(hl).add(V(0, -0.2, 0));
    const a = BW(-1.0, 1.85, -5.3), b = BW(-0.95, 1.84, -5.2), tg = BW(0.6, 1.7, -4.5); zehner.lookAt(a); zehner.rotateX(Math.PI / 2); return { c: cam(a.toArray(), b.toArray(), tg.toArray(), tg.toArray(), k, 54, 5), mode: BUS_L,
      draw: x => { bigLabel(x, '💶 60 € VON GESTERN', [540, 330], since(t, Ws(15, 'sechzig') - 0.3, 0.2), '#3ddc84', 'rgba(14,16,24,0.88)', 54); flash(x, proj(zehner.position), t, 5, 80); } }; },
  (k, t) => { hideAll(); const d = imBus('grin', t, 'neutral'); const u = clamp((t - (S(15) + (S(16) - S(15)) * 0.5)) / 0.5); const kp = BW(-0.1, BU.FLOOR + 1.12, -4.5); ticket.visible = true; ticket.position.copy(kp).add(V(0, 0.02 + u * 0.06, 0.0)); ticket.rotation.set(-0.3, Math.PI, 0);
    const c0 = kp.clone().add(V(0.4, 0.14, -0.38)); return { c: cam(c0.toArray(), c0.clone().add(V(-0.06, -0.01, 0.05)).toArray(), kp.toArray(), kp.toArray(), k, 40, 2), mode: BUS_L, draw: x => { HUD.arrowLabel(x, s, 'TICKET 🎫', proj(ticket.position), [300, 600], since(t, S(15) + (S(16) - S(15)) * 0.5, 0.25)); } }; }];
// 16 Im Salon findet Friseurin Mia in seinen Haaren einen Tannenzapfen, zwei Kronkorken und Günther.
const T_ZAP = Ws(16, 'tannenzapfen'), T_KRON = Ws(16, 'kronkorken'), T_GUE = Ws(16, 'günther');
const inHaar = (o, lp) => { o.visible = true; o.position.copy(wpos(mi.userData.head, lp)); };
SH[16] = [(k, t) => { hideAll(); markt(); hintergrund(t); const p = SW(0.3, 0, 4.6 - k * 0.9); const d = place(mi, [p.x, 0, p.z], SA.RY(Math.PI), { walk: t * 7, amp: 0.45 }, 'smug', t); d.userData.setFrisur('wild');
    const c0 = SW(-1.8, 1.55, 8.8), c1 = SW(-1.6, 1.6, 8.3), tg = SW(0.1, 1.75, 2.0); return { c: cam(c0.toArray(), c1.toArray(), tg.toArray(), tg.toArray(), k, 46, 8), mode: MT, draw: x => bigLabel(x, '💈 SALON MIA', [540, 330], since(t, S(16), 0.2), '#ff8ac8') }; },
  (k, t) => { hideAll(); const d = imStuhl('neutral', t); miaBei('neutral', t); const hp = miaHand(1, 0.9); kamm.visible = true; kamm.position.copy(wpos(d.userData.head, [-0.05, 0.3, -0.12])); kamm.rotation.set(0, d.rotation.y, 0.4);
    const zu = clamp((t - T_ZAP + 0.3) / 0.35); if (zu > 0) { zapfen.visible = true; zapfen.position.copy(wpos(d.userData.head, [0, 0.3, -0.12]).lerp(wpos(d.userData.head, [-0.05, 0.55, -0.15]), ease(zu))); }
    return { c: salonCam(k, { x0: 2.5, x1: 2.3, y0: 1.65, y1: 1.62, ty: 0.12, fov: 40 }), mode: SALON_L, draw: x => { HUD.arrowLabel(x, s, 'FRISEURIN MIA ✂️', proj(head(mia, 0.3)), [300, 560], since(t, Ws(16, 'friseurin') - 0.2, 0.25)); if (zu > 0.5) bigLabel(x, '🌲 TANNENZAPFEN', [540, 1150], since(t, T_ZAP, 0.2), '#ffd43b'); } }; },
  (k, t) => { hideAll(); const d = imStuhl('shock', t); miaBei('shock', t, { lach: 0 }); const ku = clamp((t - T_KRON + 0.3) / 0.35); kronkorken.visible = true; const kp = wpos(d.userData.head, [-0.02, 0.32, -0.1]).lerp(wpos(d.userData.head, [-0.05, 0.52, -0.05]), ease(ku)); kronkorken.position.copy(kp); kronkorken.lookAt(SW(2.4, 1.6, -0.2));
    return { c: salonCam(k, { x0: 2.35, x1: 2.2, y0: 1.8, y1: 1.8, z0: 0.15, z1: 0.1, ty: 0.25, fov: 38 }), mode: SALON_L, draw: x => { bigLabel(x, '🍺 2 KRONKORKEN', [540, 330], since(t, T_KRON - 0.1, 0.2), '#ffd43b'); flash(x, proj(kp), t, 5, 60); } }; },
  (k, t) => { hideAll(); const d = imStuhl('shock', t); miaBei('shock', t, { lach: 0 }); mia.userData.setMouthOpen(0.6); const gu0 = clamp((t - T_GUE + 0.25) / 0.4); const hp = wpos(d.userData.head, [0, 0.2 + 0.12 * ease(gu0), -0.04]);
    place(gu, [hp.x, hp.y, hp.z], d.rotation.y); gu.scale.setScalar(0.55); gu.userData.head.rotation.set(0, Math.sin(t * 4) * 0.3, 0); gu.userData.arme.forEach((a, i) => a.rotation.set(-2.3, 0, (i ? 1 : -1) * 0.5));
    return { c: salonCam(k, { x0: 2.35, x1: 2.2, y0: 1.85, y1: 1.85, ty: 0.32, fov: 40 }), mode: SALON_L, draw: x => { bigLabel(x, '🦝 GÜNTHER?!', [540, 330], since(t, T_GUE - 0.05, 0.2), '#ffd43b', 'rgba(14,16,24,0.9)', 66); HUD.arrowLabel(x, s, 'BLINDER PASSAGIER 🚌', proj(wpos(gu.userData.head, [0, 0.1, 0])), [760, 1150], since(t, T_GUE + 0.3, 0.25)); } }; }];
// 17 Verbesserung Nummer eins: – Mia mit Schere
const schereHand = (t, hoch = 0.9, on = true) => { const hp = miaHand(1, hoch); schere.visible = true; schere.position.copy(hp).add(V(0, 0.02, 0)); schere.lookAt(head(mi, 0.1)); schere.rotateY(Math.PI / 2); setSchere(t, on); return hp; };
SH[17] = [(k, t) => { hideAll(); imStuhl('neutral', t); miaBei('grin', t, { lach: 1 }); schereHand(t, 1.1, false);
  const c0 = SW(-2.1, 1.95, 2.1), c1 = SW(-1.8, 1.85, 1.8), tg = SW(0.7, 1.15, -0.6); return { c: cam(c0.toArray(), c1.toArray(), tg.toArray(), tg.toArray(), k, 50, 6), mode: SALON_L, draw: x => bigLabel(x, '1️⃣ VERBESSERUNG', [540, 330], since(t, S(17), 0.2), '#3ddc84') }; }];
// 18 die Länge. – Stempel
SH[18] = [(k, t) => { hideAll(); imStuhl('angst', t); miaBei('grin', t); schereHand(t, 0.8);
  return { c: salonCam(k, { x0: 2.0, x1: 1.9, y0: 1.5, y1: 1.5, z0: 0.6, z1: 0.55, ty: -0.05, fov: 42 }), mode: SALON_L, draw: x => HUD.fixStamp(x, s, W, H, 'LÄNGE', clamp((t - S(18) + 0.05) / 1.0)) }; }];
// 19 Mia schneidet vierzig Zentimeter ab. – Schnipp, Haare fallen, danach kurz
const T_AB = Ws(19, 'ab');
SH[19] = [(k, t) => { hideAll(); const u = clamp((t - S(19)) / (T_AB - S(19) + 0.2)); const d = imStuhl(u < 0.85 ? 'angst' : 'shock', t, u < 0.85 ? 'wild' : 'kurz'); miaBei('grin', t); schereHand(t, 0.75); SA.haufen(u);
    return { c: salonCam(k, { x0: 1.5, x1: 1.4, y0: 1.75, y1: 1.72, z0: 1.75, z1: 1.6, ty: 0.0, tdy: -0.25, fov: 46 }), mode: SALON_L, draw: x => { if (u > 0.85) flash(x, proj(head(d, 0.1)), t, 6, 150); bigLabel(x, '✂️ −40 CM', [540, 330], since(t, Ws(19, 'vierzig') - 0.2, 0.2), '#ff6a6a', 'rgba(14,16,24,0.9)', 70); } }; }];
// 20 Verbesserung Nummer zwei: – Mia mit Kamm, Haare kurz
SH[20] = [(k, t) => { hideAll(); const d = imStuhl('grin', t, 'kurz'); SA.haufen(1); miaBei('grin', t); const hp = miaHand(1, 1.0); kamm.visible = true; kamm.position.copy(wpos(d.userData.head, [0.04, 0.34, 0.02])); kamm.rotation.set(0, d.rotation.y, 0.1);
  const hh = head(d, 0.1); const c0 = SW(1.25, 2.35, 0.75), c1 = SW(1.15, 2.3, 0.65); return { c: cam(c0.toArray(), c1.toArray(), hh.toArray(), hh.toArray(), k, 44, 3), mode: SALON_L, draw: x => bigLabel(x, '2️⃣ VERBESSERUNG', [540, 330], since(t, S(20), 0.2), '#3ddc84') }; }];
// 21 der Scheitel. – Stempel, Scheitel entsteht
SH[21] = [(k, t) => { hideAll(); const sc = t > S(21) + 0.3; const d = imStuhl('grin', t, sc ? 'scheitel' : 'kurz'); SA.haufen(1); miaBei('grin', t); kamm.visible = true; const kk = clamp((t - S(21)) / 0.4); kamm.position.copy(wpos(d.userData.head, [-0.07, 0.34, 0.14 - kk * 0.26])); kamm.rotation.set(Math.PI / 2, d.rotation.y, 0);
  return { c: faceCam(d, k, { d0: 1.6, d1: 1.5, sx: 0.0, ty: 0.15, tdy: -0.02, fov: 36, ang: 0.15 }), mode: SALON_L, draw: x => { if (sc) flash(x, proj(head(d, 0.25)), t, 5, 110); HUD.fixStamp(x, s, W, H, 'SCHEITEL', clamp((t - S(21) + 0.05) / 1.0)); } }; }];
// 22 Seitenscheitel wie im Büro. – Foto Büro-Michael neben dem neuen Scheitel
SH[22] = [(k, t) => { hideAll(); const d = imStuhl('smug', t, 'scheitel'); SA.haufen(1);
  return { c: faceCam(d, k, { d0: 1.75, d1: 1.6, sx: -0.15, ty: 0.08, tdy: -0.05, fov: 38, ang: 0.1 }), mode: SALON_L, draw: x => { HUD.polaroid(x, s, W, H, SNAP_BUERO, 'BÜRO 2021 🏢', since(t, Ws(22, 'büro') - 0.5, 0.35), { x: 760, y: 560, rot: 0.08 }); } }; }];
// 23 Nur lockerer. – Mia wuschelt durch, Michael grinst
SH[23] = [(k, t) => { hideAll(); const d = imStuhl('grin', t, 'scheitel'); SA.haufen(1); d.userData.setMouthOpen(0.4); miaBei('grin', t, { lach: 1 }); const hp = miaHand(1, 1.05); mia.userData.elbows[1].rotation.z = Math.sin(t * 12) * 0.15; mia.updateMatrixWorld(true);
  return { c: salonCam(k, { x0: 2.15, x1: 2.0, y0: 1.7, y1: 1.7, ty: 0.12, fov: 38 }), mode: SALON_L, draw: x => { bigLabel(x, '〰️ LOCKER', [540, 330], since(t, Ws(23, 'lockerer') - 0.2, 0.2), '#3ddc84'); flash(x, proj(head(d, 0.3)), t, 6, 130); } }; }];
// 24 Verbesserung Nummer drei: – Trimmer
const trimmerHand = (t, an = false) => { trimmer.visible = true; const hb = wpos(mi.userData.head, [0.07 + (an ? Math.sin(t * 20) * 0.012 : 0), -0.03, 0.2]); trimmer.position.copy(hb); trimmer.lookAt(head(mi, 0.0)); trimmer.rotateX(Math.PI / 2); return hb; };
SH[24] = [(k, t) => { hideAll(); imStuhl('neutral', t, 'scheitel'); SA.haufen(1); miaBei('grin', t); const hp = miaHand(1, 0.9); trimmer.visible = true; trimmer.position.copy(hp).add(V(0, 0.05, 0)); trimmer.rotation.set(0, 0, 0.2);
  return { c: salonCam(k, { x0: 2.2, x1: 2.05, y0: 1.25, y1: 1.3, z0: 1.3, z1: 1.2, ty: 0.0, fov: 44 }), mode: SALON_L, draw: x => bigLabel(x, '3️⃣ VERBESSERUNG', [540, 330], since(t, S(24), 0.2), '#3ddc84') }; }];
// 25 der Bart. – Stempel
SH[25] = [(k, t) => { hideAll(); const d = imStuhl('neutral', t, 'scheitel'); SA.haufen(1); miaBei('neutral', t); trimmerHand(t, true);
  return { c: faceCam(d, k, { d0: 1.9, d1: 1.75, sx: 0.1, ty: -0.05, tdy: -0.06, fov: 36, ang: 0.05 }), mode: SALON_L, draw: x => HUD.fixStamp(x, s, W, H, 'BART', clamp((t - S(25) + 0.05) / 1.0)) }; }];
// 26 Mia stutzt ihn passend zur Frisur. – Bart wird kürzer
SH[26] = [(k, t) => { hideAll(); const u = clamp((t - S(26)) / (S(27) - S(26) - 0.3)); const d = imStuhl('neutral', t, 'scheitel', ease(u)); SA.haufen(1); miaBei('grin', t); trimmerHand(t, true); const hh = head(d, -0.05);
  const c0 = SW(1.45, 1.5, 0.95), c1 = SW(1.4, 1.5, 0.85); return { c: cam(c0.toArray(), c1.toArray(), hh.toArray(), hh.toArray(), k, 38, 3), mode: SALON_L, draw: x => bigLabel(x, '🧔 PASSEND GESTUTZT', [540, 330], since(t, Ws(26, 'stutzt') - 0.2, 0.2), '#3ddc84') }; },
  (k, t) => { hideAll(); const u = clamp((t - S(26)) / (S(27) - S(26) - 0.3)); const d = imStuhl('neutral', t, 'scheitel', ease(u)); SA.haufen(1); miaBei('grin', t); if (u < 0.95) trimmerHand(t, true);
  return { c: salonCam(k, { x0: 2.0, x1: 1.9, y0: 1.58, y1: 1.58, z0: -0.2, z1: -0.25, ty: 0.0, fov: 36 }), mode: SALON_L, draw: x => { bigLabel(x, '🧔 PASSEND GESTUTZT', [540, 330], since(t, Ws(26, 'stutzt') - 0.2, 0.2), '#3ddc84'); if (u > 0.9) flash(x, proj(head(d, -0.05)), t, 6, 120); } }; }];
// 27 Günther will auch geföhnt werden. – Günther auf der Ablage, Mia mit Föhn
const GU_ABL = () => SW(2.2, 0.91, -1.1);
const guFoehn = (t, dick) => { const p = GU_ABL(); place(gu, [p.x, p.y, p.z], SA.RY(-Math.PI / 2) + 0.9); gu.scale.setScalar(0.85); gu.userData.body.scale.set(1 + 0.75 * dick, 1 + 0.45 * dick, 1 + 0.75 * dick); gu.userData.head.rotation.set(-0.15, Math.sin(t * 2) * 0.1, 0); gu.userData.arme.forEach((a, i) => a.rotation.set(-1.2, 0, (i ? 1 : -1) * (0.3 + dick * 0.5))); gu.updateMatrixWorld(true); return p; };
SH[27] = [(k, t) => { hideAll(); imStuhl('grin', t, 'scheitel', 1); SA.haufen(1); setUmhang(false); const gp = guFoehn(t, 0); const mp = SW(1.4, 0, -1.55); place(mia, [mp.x, 0, mp.z], Math.atan2(gp.x - mp.x, gp.z - mp.z), {}, 'grin', t); const hp = handVor(mia, 1, 0.55); foehn.visible = true; foehn.position.copy(hp).add(V(0, 0.08, 0)); foehn.lookAt(gp.clone().add(V(0, 0.25, 0))); foehn.rotateY(Math.PI);
  const c0 = SW(0.4, 1.6, 0.6), c1 = SW(0.55, 1.58, 0.45); const tq = gp.clone().lerp(foehn.position, 0.4).add(V(0, 0.1, 0)); return { c: cam(c0.toArray(), c1.toArray(), tq.toArray(), tq.toArray(), k, 46, 3), mode: SALON_L,
    draw: x => { wind(x, proj(foehn.position), t, proj(gp)?.[0] > proj(foehn.position)?.[0] ? 1 : -1); bigLabel(x, '🦝 AUCH FÖHNEN!', [540, 330], since(t, Ws(27, 'geföhnt') - 0.3, 0.2), '#ffd43b'); } }; }];
// 28 Jetzt ist er doppelt so dick. – Günther plustert auf
SH[28] = [(k, t) => { hideAll(); imStuhl('grin', t, 'scheitel', 1); SA.haufen(1); setUmhang(false); const dk = ease(clamp((t - S(28) + 0.1) / 0.5)); const gp = guFoehn(t, dk); gu.scale.setScalar(0.85 + Math.sin(t * 18) * 0.01 * dk);
  return { c: cam(SW(0.45, 1.6, 0.15).toArray(), SW(0.6, 1.58, 0.0).toArray(), gp.clone().add(V(0, 0.22, 0)).toArray(), gp.clone().add(V(0, 0.22, 0)).toArray(), k, 40, 2), mode: SALON_L,
    draw: x => { bigLabel(x, '🦝 × 2 FLAUSCHIG', [540, 330], since(t, Ws(28, 'doppelt') - 0.2, 0.2), '#ff8ac8', 'rgba(14,16,24,0.88)', 60); if (dk > 0.5) flash(x, proj(gp.clone().add(V(0, 0.25, 0))), t, 6, 150); } }; }];
// 29–32 Vorher (Höhlenmensch) / Jetzt (Mann mit Date) – Wisch + Regler
SH[29] = [(k, t) => { hideAll(); return { c: VNC, mode: ECKE_L, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); HUD.badge(x, s, 'VORHER 🌿', 1, HUD.COL.rot); } }; }];
SH[30] = [(k, t) => { hideAll(); return { c: VNC, mode: ECKE_L, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); HUD.badge(x, s, 'VORHER 🌿', 1, HUD.COL.rot); bigLabel(x, '🦣 HÖHLENMENSCH', [540, 330], since(t, Ws(30, 'höhlenmensch') - 0.4, 0.2), '#ff6a6a'); } }; }];
const wisch = (t, lab) => x => { const wk = clamp((t - S(31) + 0.05) / 0.4); x.drawImage(SNAP_VORHER, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(SNAP_NACHHER, 0, 0); x.restore(); if (wk < 1) { x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } }
  HUD.badge(x, s, wk < 0.5 ? 'VORHER 🌿' : 'JETZT 💇', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); if (wk >= 1) flash(x, [W * 0.5, H * 0.4], t, 7, 220);
  if (lab) { HUD.chadMeter(x, s, 49, 58, clamp((t - S(32) + 0.1) / 1.0), { y: 330, titel: 'STAND NACH TAG 6', links: 'WALDSCHRAT', rechts: 'GENTLEMAN', emos: ['🐻', '🌲', '🙂', '🎩'] }); bigLabel(x, '💘 MANN MIT DATE', [540, 1150], since(t, Ws(32, 'date') - 0.4, 0.2), '#ff8ac8', 'rgba(14,16,24,0.88)', 62); } };
SH[31] = [(k, t) => { hideAll(); return { c: VNC, mode: SALON_L, draw: wisch(t, false) }; }];
SH[32] = [(k, t) => { hideAll(); return { c: VNC, mode: SALON_L, draw: wisch(t, true) }; }];
// 33 Nur trägt Michael immer noch eine Hose aus einem Kartoffelsack. – vor dem Salon, ganze Figur, Pfeil auf die Hose
SH[33] = [(k, t) => { hideAll(); markt(); hintergrund(t); const p = SW(0.9, 0, 3.6); const d = place(mi, [p.x, 0, p.z], SA.RY(0) + 0.35, {}, 'sad', t); d.userData.setFrisur('scheitel'); d.userData.setBartKurz(1); d.userData.head.rotation.set(0.35, 0, 0);
  const hp = wpos(d.userData.legs[0], [0.02, -0.25, 0.1]); return { c: frontCam(d, k, { y: 0.95, d0: 3.6, d1: 3.3, sx: 0.3, ch: 1.25, fov: 44 }), mode: MT,
    draw: x => { HUD.arrowLabel(x, s, 'KARTOFFELSACK 🥔', proj(hp), [780, 1180], since(t, Ws(33, 'hose') - 0.2, 0.25)); bigLabel(x, '👖 HOSE?!', [540, 330], since(t, Ws(33, 'kartoffelsack') - 0.4, 0.2), '#ff6a6a'); } }; }];
// 34 Und Steffi wartet seit sechs Tagen auf eine Antwort. – Handy, Chat mit Steffi (ungelesen)
function steffiChat(x, k) { if (k <= 0) return; const a = ease(Math.min(1, k / 0.25)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, 780 + (1 - a) * 60);
  const PW = 560, PH = 880; x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 40; x.fillStyle = '#16161c'; x.beginPath(); x.roundRect(-PW / 2, -PH / 2, PW, PH, 64); x.fill(); x.shadowColor = 'transparent';
  x.save(); x.beginPath(); x.roundRect(-PW / 2 + 16, -PH / 2 + 16, PW - 32, PH - 32, 50); x.clip(); const X0 = -PW / 2 + 16, Y0 = -PH / 2 + 16, SW2 = PW - 32; x.fillStyle = '#f4eef2'; x.fillRect(X0, Y0, SW2, PH - 32);
  const g = x.createLinearGradient(0, Y0, 0, Y0 + 150); g.addColorStop(0, '#ff6a8a'); g.addColorStop(1, '#c8508a'); x.fillStyle = g; x.fillRect(X0, Y0, SW2, 150);
  x.save(); x.beginPath(); x.arc(X0 + 80, Y0 + 92, 40, 0, 7); x.clip(); x.drawImage(SNAP_STEFFI, SNAP_STEFFI.width * 0.3, SNAP_STEFFI.height * 0.2, SNAP_STEFFI.width * 0.4, SNAP_STEFFI.width * 0.4, X0 + 40, Y0 + 52, 80, 80); x.restore();
  HUD.txt(x, 'Steffi 🌲', X0 + 140, Y0 + 88, { px: 38 }); HUD.txt(x, 'Flammy · Match', X0 + 140, Y0 + 124, { px: 24, w: 'bold', col: '#ffe0ea' });
  const bub = (t, y, w) => { x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(X0 + 30, y, w, 88, 28); x.fill(); HUD.txt(x, t, X0 + 56, y + 56, { px: 30, w: 'bold', col: '#222' }); };
  bub('Hallo Michael 😊', Y0 + 200, 330); bub('Freu mich auf unser Date!', Y0 + 310, 440); bub('Alles gut bei dir? 🙈', Y0 + 420, 380);
  HUD.txt(x, 'vor 6 Tagen · keine Antwort', 0, Y0 + 560, { px: 26, w: 'bold', col: '#9a8a94', align: 'center' });
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(X0 + 24, Y0 + PH - 32 - 96, SW2 - 48, 70, 35); x.fill(); HUD.txt(x, 'Nachricht …', X0 + 56, Y0 + PH - 32 - 50, { px: 28, w: 'bold', col: '#b8b0b4' });
  x.restore(); x.restore(); }

SH[34] = [(k, t) => { hideAll(); markt(); hintergrund(t); const p = SW(0.9, 0, 3.6); const d = place(mi, [p.x, 0, p.z], SA.RY(0) + 0.2, {}, 'angst', t); d.userData.setFrisur('scheitel'); d.userData.setBartKurz(1); handsPhone(d); phone.userData.glow.intensity = 0; phoneScreen('chat');
  return { c: faceCam(d, k, { d0: 2.3, d1: 2.15, sx: 0.3, ty: 0.0, tdy: -0.15, fov: 40 }), mode: MT, draw: x => { dim(0.35)(x); steffiChat(x, since(t, S(34) - 0.05, 0.25)); bigLabel(x, '💬 6 TAGE KEINE ANTWORT', [540, 250], since(t, Ws(34, 'tagen') - 0.3, 0.2), '#ff8ac8', 'rgba(14,16,24,0.88)', 50); } }; }];
// 35–37 Abstimmung MALL / HANDY vor Karo ohne Welt (35: A hell, 36: B hell, 37: beide)
const VST = { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false, haare: 'scheitel', bartKurz: 1 };
const vL = makeMichael(ST5, VST), vR = makeMichael(ST5, VST); const VS = voteSet(vL, vR, ['#e0484a', '#2f8fe0']); [vL, vR].forEach(v => { v.userData.setBartGlanz(1); v.userData.setStink(0); });
const tuete = (() => { const g = new THREE.Group(); const pm = M({ color: 0xe8483a, roughness: 0.6 }); g.add(box(0.24, 0.28, 0.1, pm, 0, -0.2, 0, 0.01)); const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.007, 6, 16, Math.PI), M({ color: 0xf4f4f0 })); h.position.y = -0.06; g.add(h); g.add(box(0.16, 0.08, 0.002, M({ color: 0xffffff }), 0, -0.18, 0.051)); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
VS.g.add(tuete); const vphone = phone.clone(true); vphone.scale.setScalar(2.2); VS.g.add(vphone);
const VOPTS = [{ wort: 'MALL', zeile: 'Erstes Mal in die Stadt.' }, { wort: 'HANDY', zeile: 'Steffi endlich schreiben.' }];
const voteF = (p0, p1, modeOf) => (k, t) => { hideAll(); HU.root.visible = false; MK.root.visible = false; LS.root.visible = false; VS.g.updateMatrixWorld(true); [vL, vR].forEach((d, i) => { d.userData.setStink(0); d.userData.update(t + i); }); const [mode, t0] = modeOf(t);
  const aL = mode === 1 ? since(t, t0, 0.2) : 0, aR = mode === 0 ? since(t, t0, 0.2) : 0; vL.scale.setScalar(mode === 0 ? 1.05 : 1); vR.scale.setScalar(mode === 1 ? 1.05 : 1); vL.userData.setFace(mode === 1 ? 'neutral' : 'grin'); vR.userData.setFace(mode === 0 ? 'neutral' : 'grin');
  pose(vL, {}); vL.userData.arms[0].rotation.set(-1.25, 0, 0.3); vL.userData.elbows[0].rotation.set(-0.5, 0, 0); vL.updateMatrixWorld(true); tuete.position.copy(VS.g.worldToLocal(wpos(vL.userData.hands[0], [0, -0.08, 0.04]))); tuete.rotation.set(0, 0.2, Math.sin(t * 3) * 0.1); vphone.visible = true; tuete.visible = true;
  pose(vR, {}); vR.userData.arms[1].rotation.set(-2.2, 0, -0.45); vR.userData.elbows[1].rotation.set(-0.6, 0, 0); vR.updateMatrixWorld(true); vphone.position.copy(VS.g.worldToLocal(wpos(vR.userData.hands[1], [0, -0.1, 0.03]))); vphone.rotation.set(0, -0.22, Math.sin(t * 8) * 0.15);
  return { c: cam(p0, p1, [-300, 1.1, 0], [-300, 1.1, 0], k, 33, 3), mode: STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, titel: 'ABSTIMMUNG', unter: 'MICHAEL MACHT, WAS IHR WÄHLT →' }); VSD(0, aL)(x); VSD(1, aR)(x); } }; };
SH[35] = [voteF([-300, 2.0, 8.4], [-300, 2.0, 8.1], () => [0, S(35) - 0.04])];
SH[36] = [voteF([-300, 2.0, 8.1], [-300, 2.0, 7.8], () => [1, S(36) - 0.04])];
SH[37] = [voteF([-300, 2.0, 7.8], [-300, 2.0, 7.5], () => [2, 0])];

K.finish(SH, { KEY: { michael: 'gelb', ranke: 'gruen', haare: 'gelb', morgen: 'gelb', blüht: 'pink', tagen: 'gelb', fünf: 'gelb', '5': 'gelb', '6': 'gelb', sechs: 'gelb', handy: 'lila', match: 'pink', steffi: 'pink', problem: 'rot', menschen: 'rot', date: 'pink', '8': 'gelb', acht: 'gelb',
    verloren: 'rot', friseur: 'gruen', plan: 'gelb', erster: 'gelb', kamm: 'gelb', fischgräte: 'gelb', stecken: 'rot', bus: 'blau', eiern: 'gelb', bezahlen: 'gelb', busfahrer: 'gelb', '60': 'gruen', sechzig: 'gruen', euro: 'gruen', salon: 'pink', mia: 'pink', friseurin: 'pink', tannenzapfen: 'gelb', '2': 'gruen', kronkorken: 'gelb', günther: 'gelb',
    verbesserung: 'gruen', '1': 'gruen', '3': 'gruen', länge: 'gruen', '40': 'rot', vierzig: 'rot', zentimeter: 'rot', scheitel: 'gruen', seitenscheitel: 'gruen', büro: 'blau', lockerer: 'gruen', bart: 'gruen', stutzt: 'gruen', geföhnt: 'pink', doppelt: 'pink', dick: 'pink',
    vorher: 'rot', höhlenmensch: 'rot', jetzt: 'gruen', hose: 'rot', kartoffelsack: 'rot', antwort: 'pink', mall: 'rot', schreiben: 'blau', wort: 'gelb' },
  NUM: { acht: '8', fünf: '5', sechs: '6', sechzig: '60', vierzig: '40', eins: '1', zwei: '2', drei: '3' }, CAPY: { 35: 0.33, 36: 0.33, 37: 0.33 } });
