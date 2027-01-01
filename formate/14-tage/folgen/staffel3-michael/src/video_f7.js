// Staffel 3 „Michael, der Waldmann“ – Folge 7 (Tag 7): MALL (Gewinner Abstimmung 4, Vorlauf → Option A). Skript f7/SKRIPT.md, Timing f7/plan/timeline.json (39 Sätze, 61,0 s).
// Stand vorher (nach F6): kurzer verwuschelter Seitenscheitel, gestutzter Vollbart, weiße Zähne, Weste cremeweiß, Sackhose, barfuß.
// Ergebnis: Jeans, rot kariertes Holzfällerhemd (Fellweste in Rente), erste Schuhe (Sneaker) – Nils' Endlook bis auf den Feinschliff.
// Orte: Mall „Stadtgalerie“ (src/mall.js, x = 800: Halle mit Glasdach, Rolltreppen, Drehtür, Platz davor, Modeladen KARO & CO), Hütte (Rückblende, Problem, Farn-Hose, Plumpsklo, Feuer), Abstimmungs-Studio (x = −300).
// Hinweis: erzeugt aus src/video_f7.tpl.js (Bausteine aus video_f5.js) → python3 f7/baue_js.py
import { initSerie3 } from './serie3.js';
import { MICHAEL_TAG0 } from './figuren.js';
import { stump, fernGeo } from './huette.js';
import { keule, lederbeutel, muenze, schein } from './markt.js';
import { makeFrau, makeMann, makeKind, handtasche } from './dorfleute.js';
import { westeAus } from './fell.js';
import { buildMall, MALL_L, karoTex } from './mall.js';
const K = await initSerie3(7);
const { THREE, E, W, H, s, V, ease, clamp, HU, HL, person, prop, onHide, hideAll, place, proj, wpos, cam, S, Ws, since, head, dim, bigLabel, voteSet, VSD, STUDIO, HUD, M, box, cyl, sphere, makeMichael, makeSteffi, makeGuenther, pose } = K;

// ---------- Licht ----------
const TAG = HL.TAG, ABEND = HL.ABEND, MH = MALL_L.HALLE, ML = MALL_L.LADEN, MP = MALL_L.PLATZ;
const NACHT_IN = { ...HL.NACHT, hemi: [0x6a78c0, 0x2a2430, 1.0], exp: 1.25, fogD: 0.004, vig: 0.3 };

// ---------- Welt ----------
const MA = buildMall(E, { x: 800 }); MA.root.visible = false;
const mall = () => { HU.root.visible = false; MA.root.visible = true; };
const MW = (x, y, z) => MA.W(x, y, z), LW = MA.LW, LRY = MA.LRY;
const TP = (u) => { const p = MA.tp(u); return MW(p.x, p.y, p.z); };

// ---------- Figuren ----------
const ST5 = { ...MICHAEL_TAG0, stink: 0, fliegen: 0, dreck: 0, haarFett: 0, bauchhaare: 0, rueckenhaare: 0 };
const VST6 = { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false, haare: 'scheitel', bartKurz: 1 };
const haarFuss = (d) => { for (const f of d.userData.feet) { const hm = M({ color: 0x2a1a10 }); for (let i = 0; i < 14; i++) { const h = cyl(0.0012, 0.0012, 0.022, hm, (i % 5 - 2) * 0.018, 0.012, 0.13 + Math.floor(i / 5) * 0.03, 3); h.rotation.set(0.6 + (i % 3) * 0.3, 0, (i % 2 ? 1 : -1) * 0.4); f.add(h); } } };
// Outfit-Stufen: 0 = Stand F6, 1 = Jeans, 2 = + Karohemd (Weste aus), 3 = + Sneaker
function outfit(stufe) { const st = { ...ST5 }; if (stufe >= 1) st.hose = 'jeans'; if (stufe >= 2) { st.oberteil = 'hemd'; st.shirtFarbe = '#b8262a'; } if (stufe >= 3) st.schuhe = 'sneaker';
  const d = makeMichael(st, VST6); const U = d.userData; U.setBartGlanz?.(1); U.setStink(0); if (stufe < 3) haarFuss(d);
  if (stufe >= 2) { const kt = karoTex('#b8262a', '#241414', 8); kt.repeat.set(3, 2); U.shirtMat.map = kt; U.shirtMat.color.set(0xffffff); U.shirtMat.needsUpdate = true; westeAus(d);
    d.traverse(m => { if (!m.isMesh || !m.material?.color) return; const hx = m.material.color.getHex(); if (hx === 0xa8905a) m.visible = false; if (hx === 0xf4f7fb) { m.material = m.material.clone(); m.material.color.set(0x7a1a1c); } }); }
  return d; }
const mi = person(outfit(0)), miJ = person(outfit(1)), miH = person(outfit(2)), miS = person(outfit(3));
const MIS = [mi, miJ, miH, miS];
const miW = person(makeMichael()); miW.userData.setStink(1.4); haarFuss(miW);   // Rückblende (Tag 0)
const st = person(makeSteffi());
const gu = makeGuenther(); person(gu); gu.userData.setFace = () => {};
// Leute in der Mall
const kind = person(makeKind({ shirtFarbe: '#2a8ad8', oberteil: 'hoodie' })), mama = person(makeFrau({ shirtFarbe: '#d8b040', oberteil: 'bluse', hose: 'jeans' }, { haar: 0x6a3a1a, stil: 'offen' }));
const vk = person(makeFrau({ shirtFarbe: '#1e1e22', oberteil: 'bluse', hose: 'anzug' }, { haar: 0x2a1a12, stil: 'dutt' }));   // Verkäuferin KARO & CO
const fk = person(makeFrau({ shirtFarbe: '#c86a9a', oberteil: 'bluse', hose: 'jeans', bauch: 0.2 }, { haar: 0xc8a050, stil: 'offen' }));   // Frau vor ihm an der Kasse
const tasche = handtasche(0x2a4a8a); fk.userData.hands[0].add(tasche); tasche.position.set(0, -0.08, 0);
const p1 = person(makeMann({ shirtFarbe: '#3a6a4a', oberteil: 'hoodie', hose: 'jeans', frisur: 'mittelscheitel', haarFarbe: 0x3a2416 })), p2 = person(makeFrau({ shirtFarbe: '#5a9ad8', oberteil: 'bluse', hose: 'jeans' }, { haar: 0x2a1a12, stil: 'offen' }));
const p3 = person(makeMann({ shirtFarbe: '#5a6ad0', oberteil: 'hemd', hose: 'anzug', bauch: 0.5, haarFarbe: 0x8a8680 })), p4 = person(makeFrau({ shirtFarbe: '#3aa0a0', oberteil: 'bluse', hose: 'jeans' }, { haar: 0xb8743a, stil: 'dutt' }));
const p5 = person(makeMann({ shirtFarbe: '#e8e4dc', oberteil: 'hoodie', hose: 'jeans', haarFarbe: 0x2a1a10 })), p6 = person(makeFrau({ shirtFarbe: '#9a4a8a', oberteil: 'bluse', hose: 'anzug', bauch: 0.3 }, { haar: 0xd8d4cc, stil: 'dutt', alt: 0.9 }));
const placeK = (d, p, ry, ps = {}, face = 'neutral', t = 0) => { place(d, p, ry, ps, face, t); if (d.userData.kind) d.scale.setScalar(d.userData.scl); return d; };
// Spaziergänger in der Halle (x, Startz, Tempo, Richtung); laufen zwischen z −26 und 8 hin und her
const GEHER = [[p1, -2.6, -4, 1.1, 1], [p2, 2.2, 2, 1.0, -1], [p3, -4.6, -14, 0.9, 1], [p4, 4.6, -8, 1.05, -1], [p5, 1.6, -20, 1.2, 1], [p6, -1.9, 6, 0.8, -1]];
const geher = (t, skip = [], only = null) => { for (const [d, x, z0, v, dir] of GEHER) { if (skip.includes(d) || (only && !only.includes(d))) continue; let z = z0 + dir * v * t; const L = 34; z = ((z + 26) % L + L) % L - 26; place(d, [MA.X + x, 0, z], dir > 0 ? 0 : Math.PI, { walk: t * 6.5 + x, amp: 0.4 }, 'neutral', t); } };
const platzLeute = (t) => { place(p2, [MA.X - 9 + (t * 0.9) % 6, 0, 14.5], Math.PI / 2, { walk: t * 6.5, amp: 0.4 }, 'neutral', t); place(p3, [MA.X + 9 - (t * 0.8) % 6, 0, 15.2], -Math.PI / 2, { walk: t * 6.5 + 1, amp: 0.4 }, 'neutral', t); place(p6, [MA.X + 3.2, 0, 15.5], 0.4, {}, 'neutral', t); };

// ---------- Requisiten ----------
const M2 = (c, o = {}) => M({ color: c, ...o });
// Farn-Hose: Wedel rund um einen Gürtel aus Ranken (hängt an der Hüfte)
const farn = (() => { const g = new THREE.Group(); const fg = fernGeo(); const fm = new THREE.MeshStandardMaterial({ color: 0x4f9a3a, roughness: 0.75, side: THREE.DoubleSide }); const fm2 = fm.clone(); fm2.color.set(0x3a7a2c);
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 6, 24), M2(0x5a7a2a))).rotation.x = Math.PI / 2; const W2 = [];
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const w = new THREE.Group(); w.position.set(Math.sin(a) * 0.19, 0, Math.cos(a) * 0.16); w.rotation.y = a; g.add(w); const f = new THREE.Mesh(fg, i % 2 ? fm : fm2); f.scale.set(0.5, 0.75, 0.5); f.rotation.x = Math.PI - 0.18; f.castShadow = true; w.add(f); W2.push(w); }
  g.userData.wedel = W2; g.userData.setRest = (k) => W2.forEach((w, i) => { w.visible = i / 16 < k; }); return g; })();
E.scene.add(farn); prop(farn);
const farnAn = (d, rest = 1) => { farn.visible = true; farn.userData.setRest(rest); farn.position.copy(wpos(d.userData.torso, [0, 0.04, 0])); farn.rotation.set(0, d.rotation.y, 0); farn.scale.setScalar(1); };
const sack = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#b8a070'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 128; i += 3) { x.fillStyle = 'rgba(80,60,30,0.2)'; x.fillRect(0, i, 128, 1); x.fillRect(i, 0, 1, 128); } x.fillStyle = '#6a4a2a'; x.font = 'bold 30px Poppins'; x.textAlign = 'center'; x.fillText('KARTOFFELN', 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group(); const b = box(0.42, 0.55, 0.08, new THREE.MeshStandardMaterial({ map: t, roughness: 1 }), 0, 0, 0, 0.03); g.add(b); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
E.scene.add(sack); prop(sack);
const jeans = (() => { const g = new THREE.Group(); const jm = M2(0x2a4373, { roughness: 0.85 }); for (let k = 0; k < 2; k++) g.add(box(0.34, 0.05, 0.28, jm, 0, k * 0.052, 0, 0.012)); g.add(box(0.05, 0.002, 0.07, M2(0xc8a070), 0.1, 0.078, 0.06)); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
E.scene.add(jeans); prop(jeans);
const hemdB = (() => { const g = new THREE.Group(); const tm = new THREE.MeshStandardMaterial({ map: karoTex('#b8262a', '#241414', 8), roughness: 0.85 }); tm.map.repeat.set(1.5, 1.5); g.add(box(0.5, 0.72, 0.05, tm, 0, -0.42, 0, 0.02)); g.add(box(0.2, 0.06, 0.055, M2(0x7a1a1c), 0, -0.08, 0.002));
  const bg = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.008, 4, 12, Math.PI), M2(0x2a2a2e, { metalness: 0.6 })); bg.position.y = -0.06; g.add(bg); g.add(cyl(0.004, 0.004, 0.08, M2(0x2a2a2e, { metalness: 0.6 }), 0, 0.0, 0, 6)); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
E.scene.add(hemdB); prop(hemdB);
const westeP = (() => { const g = new THREE.Group(); const m = box(0.62, 0.06, 0.46, mi.userData.westeMat.clone(), 0, 0.03, 0, 0.025); g.add(m); const tr = M2(0xc8b89a, { roughness: 1 }); g.add(box(0.05, 0.065, 0.46, tr, -0.06, 0.035, 0, 0.02)); g.add(box(0.05, 0.065, 0.46, tr, 0.06, 0.035, 0, 0.02)); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
E.scene.add(westeP); prop(westeP);
const liege = box(1.1, 0.42, 0.55, M2(0x3a3a44, { roughness: 0.8 }), 0, 0.21, 0, 0.04); E.scene.add(liege); prop(liege);
const kl = keule(); E.scene.add(kl); prop(kl); kl.scale.setScalar(1.1);
const beutel = lederbeutel(0.5); E.scene.add(beutel); prop(beutel);
const muenzen = (() => { const g = new THREE.Group(); for (let i = 0; i < 7; i++) { const m = muenze(i % 3 ? 0xd8b040 : 0xc8ccd2); m.position.set((i % 4) * 0.03 - 0.04, 0.002 + Math.floor(i / 4) * 0.004, (i % 2) * 0.03); g.add(m); } const sc = schein('#8ab0d8', '20'); sc.position.set(0.1, 0.004, -0.02); sc.rotation.set(-Math.PI / 2, 0, 0.3); sc.scale.setScalar(1.6); g.add(sc); return g; })();
E.scene.add(muenzen); prop(muenzen);
const fphone = (() => { const g = new THREE.Group(); g.add(box(0.072, 0.15, 0.009, M2(0xe8e4e0, { roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0.008)); const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#1a1a22'; x.fillRect(0, 0, 128, 256); x.fillStyle = '#3ddc84'; x.beginPath(); x.arc(64, 118, 36, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 10; x.beginPath(); x.moveTo(46, 118); x.lineTo(60, 132); x.lineTo(84, 104); x.stroke(); x.fillStyle = '#fff'; x.font = 'bold 20px Poppins'; x.textAlign = 'center'; x.fillText('Bezahlt', 64, 190);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.136), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); sc.position.z = 0.0051; g.add(sc); return g; })();
E.scene.add(fphone); prop(fphone);
const hammer = (() => { const g = new THREE.Group(); g.add(cyl(0.016, 0.018, 0.34, M2(0xc89a5a, { roughness: 0.6 }), 0, 0, 0, 10)); g.add(box(0.15, 0.05, 0.05, M2(0x3a3e44, { metalness: 0.8, roughness: 0.3 }), 0, 0.17, 0, 0.01)); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
const besteck = (() => { const g = new THREE.Group(); const sm = M2(0xd8dce0, { metalness: 0.9, roughness: 0.2 }); g.add(box(0.016, 0.2, 0.006, sm, -0.03, 0, 0)); for (let i = 0; i < 4; i++) g.add(box(0.003, 0.05, 0.004, sm, -0.037 + i * 0.005, 0.12, 0)); g.add(box(0.016, 0.2, 0.004, sm, 0.03, 0, 0)); g.add(box(0.02, 0.08, 0.003, sm, 0.03, 0.13, 0)); return g; })();
// Handy (Rückblende, Kasse) + Kommode mit Schublade (wie Folge 0–6)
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

function phoneAus() { const x = phone.userData.x; if (phone.userData.mode === 'aus') return; phone.userData.mode = 'aus'; x.fillStyle = '#050506'; x.fillRect(0, 0, 270, 560); x.fillStyle = 'rgba(255,255,255,0.06)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(120, 0); x.lineTo(0, 200); x.fill(); phone.userData.t.needsUpdate = true; }
onHide.push(() => { HU.root.visible = true; MA.root.visible = false; HU.huehner.forEach((h, i) => { h.visible = true; h.position.copy(HUEHN0[i][0]); h.rotation.y = HUEHN0[i][1]; }); setSchub(0); schubLicht.intensity = 0; phone.userData.glow.intensity = 0; hocker.visible = false;
  HU.ziege.position.set(7.0, 0, 4.6); HU.ziege.rotation.set(0, -2.4, 0); HU.ziege.userData.head.rotation.set(0.15, 0, 0); MA.dreh.userData.setDreh(0.35); MA.setTreppe(0); phoneScreen('dating');
  for (const d of [...MIS, kind, mama, vk, fk, p1, p2, p3, p4, p5, p6]) { const U = d.userData; U.head.rotation.set(0, 0, 0); U.setMouthOpen(0); }
  gu.userData.setPose('sitz'); gu.userData.head.rotation.set(0, 0, 0); gu.userData.arme.forEach((a, i) => a.rotation.set(-0.7, 0, (i ? 1 : -1) * 0.15)); gu.userData.body.position.set(0, 0, 0); gu.userData.body.rotation.set(0, 0, 0); gu.userData.body.scale.set(1, 1, 1); });
const HUEHN0 = HU.huehner.map(h => [h.position.clone(), h.rotation.y]);
// Feuerstelle (Sitz auf dem Baumstumpf wie Folge 4/6)
const SITZ = [-4.05, 0, 3.75], SITZ_RY = 0.1; const hocker = stump(0.24, 0.42, SITZ[0], 0, SITZ[2] - 0.08); E.scene.add(hocker); prop(hocker);
const amFeuer = (d, face, t) => { hocker.visible = true; HU.setFeuer(true); return place(d, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, face, t); };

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

function kreise(x, p, t, n = 3) { if (!p) return; x.save(); x.font = `${64 * s}px "Noto Color Emoji"`; x.textAlign = 'center'; for (let i = 0; i < n; i++) { const a = t * 5 + i * 2.1; x.fillText('💫', p[0] + Math.cos(a) * 80 * s, p[1] - 30 * s + Math.sin(a) * 26 * s); } x.restore(); }
const guen = (p, ry, sc = 0.75) => { place(gu, [p.x, p.y, p.z], ry); gu.scale.setScalar(sc); gu.updateMatrixWorld(true); return gu; };

// ---------- Schnappschüsse ----------
const snap = (setup, c, mode) => { hideAll(); setup(); if (typeof c === 'function') c = c(); const m = E.setMode('day', mode); E.render(c, m); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(E.renderer.domElement, 0, 0); return cv; };
const SNAP_STEFFI = snap(() => { place(st, [-6.5, 0, 7.2], 0.3); st.userData.laecheln(0.6); }, { pos: V(-6.3, 1.62, 8.6), target: V(-6.45, 1.56, 7.2), fov: 34, shadow: 3 }, TAG);
const HOOK_P = [MA.X + 0.2, 0, 1.2];
const VNC = { pos: MW(0.55, 1.35, 4.5), target: MW(0.2, 1.05, 1.2), fov: 40, shadow: 8 };
const SNAP_VORHER = snap(() => { mall(); const d = place(mi, HOOK_P, 0.1, {}, 'neutral', 0.4); d.userData.update(1.3); }, VNC, MH);
const SNAP_NACHHER = snap(() => { mall(); const d = place(miS, HOOK_P, 0.1, {}, 'grin', 0.4); d.userData.setMouthOpen(0.4); d.userData.update(1.3); }, VNC, MH);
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
const vkAn = (t, face = 'neutral') => { const p = LW(MA.L.verk[0], 0, MA.L.verk[1]); place(vk, [p.x, 0, p.z], LRY(0), {}, face, t); vk.userData.laecheln?.(0.5); };
// 0 Das ist Michael. – Mall (helle, saubere Fliesen), Stand F6, Herzen
SH[0] = [(k, t) => { hideAll(); mall(); MA.setTreppe(t); geher(t, [p6, p1]); const d = place(mi, HOOK_P, 0.1, {}, 'grin', t); d.userData.head.rotation.set(0, 0, 0.06 * Math.sin(t * 3));
  return { c: cam(MW(0.6, 1.55, 4.9).toArray(), MW(0.45, 1.5, 4.0).toArray(), MW(0.2, 1.4, 1.2).toArray(), MW(0.2, 1.45, 1.2).toArray(), k, 42, 8), mode: MH, draw: x => { herzen(x, proj(head(d, 0.32)), t); bigLabel(x, '🧔 MICHAEL', [540, 330], since(t, 0.1, 0.2)); } }; }];
// 1 Michael geht zum ersten Mal seit fünf Jahren in eine Mall. – Totale von oben, dann Blick hoch zum Glasdach
SH[1] = [(k, t) => { hideAll(); mall(); MA.setTreppe(t); geher(t); const d = place(mi, [MA.X + 0.1, 0, 3.4 - k * 0.8], Math.PI + 0.0, { walk: t * 6.5, amp: 0.4 }, 'shock', t); d.rotation.y = 0.0 + Math.PI; d.updateMatrixWorld(true);
    return { c: cam(MW(0.5, 6.6, 10.5).toArray(), MW(0.45, 6.1, 9.6).toArray(), MW(0.1, 0.6, 0.5).toArray(), MW(0.1, 0.7, -0.5).toArray(), k, 50, 14), mode: MH, draw: x => bigLabel(x, '🏬 ERSTES MAL MALL SEIT 5 JAHREN', [540, 330], since(t, S(1) + 0.1, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 44) }; },
  (k, t) => { hideAll(); mall(); MA.setTreppe(t); geher(t); const d = place(mi, [MA.X + 0.1, 0, 2.0], 0.15, {}, 'shock', t); d.userData.head.rotation.set(-0.32, Math.sin(t * 1.2) * 0.3, 0); d.userData.setMouthOpen(0.6); d.updateMatrixWorld(true);
    return { c: cam(MW(0.9, 0.55, 3.6).toArray(), MW(0.8, 0.6, 3.3).toArray(), MW(0.1, 2.2, 1.6).toArray(), MW(0.1, 2.4, 1.6).toArray(), k, 50, 8), mode: MH, draw: x => { flash(x, [W * 0.5, H * 0.12], t, 6, 200); } }; }];
// 2 Ein Kind fragt seine Mama, ob er aus dem Zoo ausgebrochen ist.
const KIND_P = [MA.X - 0.9, 0, 4.6], MAMA_P = [MA.X - 1.5, 0, 5.0];
const kindMama = (t, face = 'neutral') => { const kd = placeK(kind, KIND_P, Math.PI - 0.45, {}, face, t); const hp = handVor(kind, 1, 0.55); place(mama, MAMA_P, Math.PI - 0.5, {}, 'neutral', t); mama.userData.head.rotation.set(0.25, 0.3, 0); return kd; };
SH[2] = [(k, t) => { hideAll(); mall(); MA.setTreppe(t); geher(t, [p6, p2]); kindMama(t, 'grin'); const d = place(mi, [MA.X + 0.3, 0, 2.0], 0.2, {}, 'neutral', t);
    return { c: cam(MW(-1.6, 1.15, 6.4).toArray(), MW(-1.45, 1.12, 6.2).toArray(), MW(0.1, 1.1, 2.2).toArray(), MW(0.15, 1.15, 2.2).toArray(), k, 44, 6), mode: MH, draw: x => HUD.arrowLabel(x, s, 'KIND 👦', proj(head(kind, 0.25)), [300, 560], since(t, Ws(2, 'kind') - 0.2, 0.25)) }; },
  (k, t) => { hideAll(); mall(); MA.setTreppe(t); geher(t, [p6, p2]); kindMama(t); const d = place(mi, [MA.X + 0.3, 0, 2.0], -0.35, {}, 'smug', t); const hp = armHoch(d, 0); d.userData.hands[0].rotation.z = Math.sin(t * 9) * 0.3; d.updateMatrixWorld(true);
    return { c: faceCam(d, k, { d0: 2.0, d1: 1.8, sx: 0.3, ty: 0.05, tdy: -0.12, fov: 40 }), mode: MH, draw: x => { bigLabel(x, '🦁 AUS DEM ZOO?!', [540, 330], since(t, Ws(2, 'zoo') - 0.2, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 62); emoRise(x, proj(head(d, 0.35)), t, '🐒', 50, 2, 160); } }; }];
// 3 Rückblende: Michael Tag 0 selbst, dann Schublade von oben mit Dating-App
const T_ALS = Ws(3, 'als') - 0.06;
SH[3] = [(k, t) => { hideAll(); HU.setInnen(true);
  if (t < T_ALS) { const u = clamp((t - S(3) + 0.04) / (T_ALS - S(3) + 0.04)); const d = place(miW, [-0.35, HU.FY, -4.2], 0.25, {}, 'neutral', t); d.userData.setStink(1.4); d.userData.head.rotation.set(0, Math.sin(t * 1.5) * 0.08, 0);
    return { c: faceCam(d, u, { d0: 2.5, d1: 2.2, sx: 0.25, ty: 0.0, tdy: -0.16, fov: 40 }), mode: NACHT_IN, draw: x => { HUD.badge(x, s, '⏪ VOR 7 TAGEN', 1, HUD.COL.lila); bigLabel(x, '🧔 MICHAEL · TAG 0', [540, 330], since(t, Ws(3, 'michael') - 0.15, 0.2), '#ffd43b'); } }; }
  const u = clamp((t - T_ALS) / (S(4) - 0.04 - T_ALS)); setSchub(0.75, 0.6, t); schubLicht.intensity = 0.2 + 0.1 * Math.sin(t * 20); schub.parent.updateMatrixWorld(true);
  phone.visible = true; phone.position.copy(wpos(schub, [0.02 + Math.sin(t * 70) * 0.003, -0.112, 0.08])); phone.rotation.set(-Math.PI / 2, 0, 0.25 + Math.sin(t * 60) * 0.02); phone.userData.glow.intensity = 0.2;
  const pc = wpos(schub, [0.02, -0.11, 0.08]);
  return { c: cam([pc.x + 0.05, pc.y + 1.05, pc.z + 0.2], [pc.x + 0.03, pc.y + 0.8, pc.z + 0.15], [pc.x - 0.02, pc.y, pc.z - 0.03], [pc.x - 0.01, pc.y, pc.z - 0.02], u, 44, 2), mode: NACHT_IN,
    draw: x => { HUD.badge(x, s, '⏪ VOR 7 TAGEN', 1, HUD.COL.lila); bigLabel(x, '📳 BRRRR', [540, 330], since(t, T_ALS + 0.1, 0.15), '#fff'); HUD.arrowLabel(x, s, 'DATING-APP 🔥', proj(pc), [760, 1560], since(t, Ws(3, 'handy') - 0.2, 0.25)); } }; }];
// 4 Ein Match mit Steffi.
SH[4] = [(k, t) => { hideAll(); HU.setInnen(true); const d = place(miW, [0.2, HU.FY, -3.8], -0.25, {}, 'shock', t); handsPhone(d); phone.userData.glow.intensity = 0.9;
  return { c: faceCam(d, k, { d0: 2.3, d1: 2.15, sx: 0.3, ty: 0.0, tdy: -0.15, fov: 40 }), mode: NACHT_IN, draw: x => { dim(0.4)(x); phoneMatch(x, since(t, S(4) - 0.05, 0.25), since(t, Ws(4, 'steffi') - 0.35, 0.6)); HUD.badge(x, s, '⏪ VOR 7 TAGEN', 1, HUD.COL.lila); } }; }];
// 5 Das Problem:
SH[5] = [(k, t) => { hideAll(); HU.setStrahlen(false); place(mi, [0, 0, 5.2], 0, {}, 'sad', t);
  return { c: cam([0.3, 1.5, 8.2], [0.9, 3.6, 10.6], [0, 1.1, 5.2], [0, 0.9, 4.8], k, 44, 10), mode: ABEND, draw: x => bigLabel(x, '⚠️ DAS PROBLEM', [540, 330], since(t, S(5), 0.2), '#ff6a6a') }; }];
// 6 seit fünf Jahren keinen Menschen / Date in sieben Tagen
SH[6] = [(k, t) => { hideAll(); const d = place(mi, [0, 0, 5.2], 0.2, {}, 'angst', t); return { c: faceCam(d, k, { d0: 2.2, d1: 1.8, sx: -0.25, ty: 0.05, tdy: -0.12, fov: 38 }), mode: ABEND, draw: x => bigLabel(x, '👥 5 JAHRE KEIN MENSCH', [540, 330], since(t, Ws(6, 'menschen') - 0.4, 0.2), '#ffd43b') }; },
  (k, t) => { hideAll(); HU.setStrahlen(false); const d = place(mi, [0, 0, 5.2], 0.2, {}, 'shock', t); d.userData.arms.forEach((a, i) => a.rotation.set(-0.3, 0, (i ? -1 : 1) * 0.5)); d.updateMatrixWorld(true);
    return { c: cam([1.3, 1.4, 8.0], [1.0, 1.4, 7.4], [0, 1.2, 5.2], [0, 1.25, 5.2], k, 42, 6), mode: ABEND, draw: x => bigLabel(x, '📅 DATE IN 7 TAGEN', [540, 330], since(t, Ws(6, 'sieben') - 0.2, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 58) }; }];
// 7–8 Ihr habt kommentiert: Mall. – Kommentar-Karte, Badge TAG 7
const KOMM = t => x => { HUD.badge(x, s, 'TAG 7', since(t, S(7), 0.2), HUD.COL.gruen); HUD.comment(x, s, W, H, 'mia.2011', 'MALL!!! ich will sehen wie er rolltreppe fährt 😭🛗', since(t, S(7) + 0.05, 0.35), { likes: '6.902', tag: '· Folge 5', y: 300 }); };
SH[7] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'neutral', t); return { c: frontCam(d, k, { y: 1.55, d0: 2.8, d1: 2.6, sx: 0.2, ch: 1.6, fov: 42 }), mode: TAG, draw: KOMM(t) }; }];
SH[8] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'shock', t); d.userData.head.rotation.set(0, Math.sin(t * 9) * 0.25, 0);
  return { c: frontCam(d, k, { y: 1.5, d0: 2.2, d1: 2.0, sx: 0.15, ch: 1.55, fov: 42 }), mode: TAG, draw: x => { KOMM(t)(x); bigLabel(x, '🏬 MALL', [540, 1150], since(t, S(8) - 0.05, 0.15), '#ffd43b', 'rgba(14,16,24,0.85)', 66); } }; }];
// 9 Erster Plan: – Hof, Michael hält die Farn-Hose hoch
const FARN_P = [-0.6, 0, 4.4];
const farnHand = (d, hoch = 0.5) => { const hp = handVor(d, 1, hoch); farn.visible = true; farn.userData.setRest(1); farn.position.copy(hp).add(V(0, -0.05, 0.02)); farn.rotation.set(0.3, d.rotation.y, 0); farn.scale.setScalar(0.8); return hp; };
SH[9] = [(k, t) => { hideAll(); const d = place(mi, FARN_P, 0.15, {}, 'smug', t); const hp = farnHand(d, 0.15); const tg = head(d, -0.35).lerp(hp, 0.3);
  return { c: cam([tg.x + 0.6, tg.y + 0.1, tg.z + 2.4], [tg.x + 0.5, tg.y + 0.08, tg.z + 2.1], tg.toArray(), tg.toArray(), k, 44, 4), mode: TAG, draw: x => bigLabel(x, '🌲 NATUR-PLAN', [540, 330], since(t, S(9), 0.2), '#ffd43b') }; }];
// 10 eine Hose aus Farnblättern. – Farn-Hose sitzt (über der Sackhose), Michael stolz
SH[10] = [(k, t) => { hideAll(); const d = place(mi, FARN_P, 0.15 + Math.sin(t * 3) * 0.15, {}, 'grin', t); d.userData.arms.forEach((a, i) => a.rotation.set(0, 0, (i ? -1 : 1) * 0.5)); d.updateMatrixWorld(true); farnAn(d, 1);
  return { c: frontCam(d, k, { y: 1.05, d0: 3.4, d1: 3.1, sx: 0.25, ch: 1.3, fov: 44 }), mode: TAG, draw: x => { HUD.arrowLabel(x, s, 'FARN-HOSE 🌿', proj(wpos(d.userData.torso, [0.15, -0.15, 0.15])), [790, 1120], since(t, Ws(10, 'farnblättern') - 0.4, 0.25)); bigLabel(x, '🌿 = 👖', [540, 330], since(t, Ws(10, 'hose') - 0.2, 0.2), '#3ddc84', 'rgba(14,16,24,0.88)', 66); } }; }];
// 11 Die Ziege frisst sie auf. – Ziege kaut an der Hose, Wedel verschwinden
const ZF = () => { const a = 0.15; return [FARN_P[0] + Math.cos(a) * 0.55 + Math.sin(a) * 0.35, 0, FARN_P[2] + Math.cos(a) * 0.35 - Math.sin(a) * 0.55]; };
SH[11] = [(k, t) => { hideAll(); const u = clamp((t - S(11) - 0.15) / (S(12) - S(11) - 0.45)); const d = place(mi, FARN_P, 0.15, {}, u > 0.5 ? 'shock' : 'angst', t); d.userData.head.rotation.set(0.45, 0.35, 0); d.updateMatrixWorld(true); farnAn(d, 1 - u);
  const z = HU.ziege; const zp = ZF(); z.position.set(zp[0] + 0.15, 0, zp[2] + 0.2); z.rotation.set(0, -2.2, 0); z.userData.head.rotation.set(0.5 + Math.sin(t * 14) * 0.12, 0, Math.sin(t * 9) * 0.1);
  return { c: cam([FARN_P[0] + 2.7, 1.25, FARN_P[2] + 2.5], [FARN_P[0] + 2.5, 1.22, FARN_P[2] + 2.3], [FARN_P[0] + 0.25, 0.95, FARN_P[2]], [FARN_P[0] + 0.25, 1.0, FARN_P[2]], k, 44, 5), mode: TAG,
    draw: x => { bigLabel(x, '🐐 MAMPF', [540, 330], since(t, Ws(11, 'ziege') - 0.1, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 66); emoRise(x, proj(wpos(z.userData.head, [0, 0.1, 0.1])), t, '🌿', 46, 3, 120); } }; }];
// 12 Also ab in die Mall. – Platz vor der Stadtgalerie, Michael läuft auf den Eingang zu
SH[12] = [(k, t) => { hideAll(); mall(); platzLeute(t); const d = place(mi, [MA.X + 0.6, 0, 19.5 - k * 2.2], Math.PI, { walk: t * 6.8, amp: 0.45 }, 'smug', t);
  return { c: cam(MW(1.4, 1.5, 24.8).toArray(), MW(1.2, 1.7, 23.6).toArray(), MW(0.4, 3.0, 10).toArray(), MW(0.4, 3.4, 10).toArray(), k, 50, 14), mode: MP, draw: x => bigLabel(x, '🏬 STADTGALERIE', [540, 330], since(t, S(12) + 0.1, 0.2), '#5ab0ff') }; }];
// 13 Die Drehtür dreht ihn dreimal im Kreis.
const DREH = (t) => { const u = clamp((t - S(13) + 0.04) / (S(14) - S(13) - 0.1)); return { u, a: ease(u) * Math.PI * 6 + 0.35 }; };
const inDreh = (t, face) => { const { u, a } = DREH(t); MA.dreh.userData.setDreh(a); const b = a + Math.PI / 4; const c0 = MW(0, 0, 10); const d = place(mi, [c0.x + Math.sin(b) * 0.82, 0, c0.z + Math.cos(b) * 0.82], b + Math.PI / 2 + 0.2, { walk: t * 9, amp: 0.5 }, face, t); d.userData.head.rotation.set(0, Math.sin(t * 7) * 0.3, 0.15 * Math.sin(t * 5)); d.updateMatrixWorld(true); return { d, u }; };
SH[13] = [(k, t) => { hideAll(); mall(); platzLeute(t); const { d, u } = inDreh(t, 'angst');
    return { c: cam(MW(2.2, 1.8, 16.2).toArray(), MW(1.9, 1.75, 15.4).toArray(), MW(0, 1.2, 10).toArray(), MW(0, 1.2, 10).toArray(), k, 44, 6), mode: MP, draw: x => { const n = Math.min(3, Math.floor(u * 3 + 0.001) + 1); bigLabel(x, `🌀 ${n}×`, [540, 330], since(t, S(13) + 0.1, 0.15), '#ffd43b', 'rgba(14,16,24,0.88)', 80); } }; },
  (k, t) => { hideAll(); mall(); platzLeute(t); const { d, u } = inDreh(t, DREH(t).u > 0.9 ? 'shock' : 'angst');
    return { c: cam(MW(-0.6, 2.2, 5.6).toArray(), MW(-0.5, 2.1, 6.0).toArray(), MW(0, 1.0, 10).toArray(), MW(0, 1.0, 10).toArray(), k, 46, 6), mode: MP, draw: x => { const n = Math.min(3, Math.floor(u * 3 + 0.001) + 1); bigLabel(x, `🌀 ${n}×`, [540, 330], 1, '#ffd43b', 'rgba(14,16,24,0.88)', 80); if (u > 0.95) kreise(x, proj(head(d, 0.3)), t); } }; }];
// 14 Die Rolltreppe nimmt er mit einem Sprung, wie ein Reh.
const TR = MA.TREPPE; const U_LAND = TR.FL + 2.6;   // Landepunkt auf der Treppe
const T_SPR = S(14) + 0.35;
const rehPose = (d, a) => { const U = d.userData; U.legs[0].rotation.x = -1.3 * a; U.legs[1].rotation.x = 0.7 * a; U.knees[0].rotation.x = 1.6 * a; U.knees[1].rotation.x = 1.2 * a; U.arms.forEach((ar, i) => ar.rotation.set(-2.6 * a, 0, (i ? -1 : 1) * 0.3)); d.updateMatrixWorld(true); };
SH[14] = [(k, t) => { hideAll(); mall(); MA.setTreppe(t); geher(t, [p5, p3]); const p0 = TP(-1.6), pl = TP(U_LAND - 0.5 * Math.max(0, t - T_SPR - 0.6)); const u = clamp((t - T_SPR) / 0.6);
    let p; if (t < T_SPR) { const kk = clamp((t - S(14)) / (T_SPR - S(14))); p = TP(-2.4 + kk * 0.8); } else p = p0.clone().lerp(pl, ease(u)).add(V(0, Math.sin(u * Math.PI) * 0.55, 0));
    const d = place(mi, [p.x, p.y, p.z], Math.PI, t < T_SPR ? { walk: t * 10, amp: 0.6 } : {}, u > 0 && u < 1 ? 'grin' : 'smug', t); if (u > 0 && u < 1) rehPose(d, Math.sin(u * Math.PI));
    return { c: cam(MW(4.8, 2.1, -5.4).toArray(), MW(4.6, 2.2, -5.8).toArray(), MW(-0.7, 1.35, -5.7).toArray(), MW(-0.7, 1.6, -6.3).toArray(), k, 56, 10), mode: MH, draw: x => { bigLabel(x, '🦌 REH-SPRUNG', [540, 330], since(t, T_SPR, 0.2), '#ffd43b'); if (u > 0 && u < 1) emoRise(x, proj(head(d, 0.2)), t, '🦌', 54, 1, 80); } }; },
  (k, t) => { hideAll(); mall(); MA.setTreppe(t); geher(t, [p5, p3]); const up = U_LAND + 0.5 * Math.max(0, t - T_SPR - 0.6); const p = TP(up); const d = place(mi, [p.x, p.y, p.z], Math.PI - 0.4, {}, 'grin', t); d.userData.setMouthOpen(0.4); d.userData.arms.forEach((a, i) => a.rotation.set(-0.2, 0, (i ? -1 : 1) * 0.35)); d.updateMatrixWorld(true);
    const hh = head(d, 0.0); return { c: cam([hh.x + 1.9, hh.y + 0.95, hh.z - 1.5], [hh.x + 1.7, hh.y + 0.9, hh.z - 1.3], hh.clone().add(V(0, -0.2, 0)).toArray(), hh.clone().add(V(0, -0.2, 0)).toArray(), k, 44, 5), mode: MH, draw: x => { bigLabel(x, '🦌 REH-SPRUNG', [540, 330], 1, '#ffd43b'); flash(x, proj(head(d, 0.1)), t, 5, 110); } }; }];
// 15 Günther fährt einfach immer weiter. – Günther sitzt auf einer Stufe, fährt hoch, runter, hoch …
const T_G = S(15);
const guTreppe = (t) => { const u = ((TR.FL + 1.2 + 0.5 * (t - T_G)) % TR.TOT + TR.TOT) % TR.TOT; const p = TP(u); guen(p, Math.PI, 0.7); gu.userData.arme.forEach((a, i) => a.rotation.set(-2.3, 0, (i ? 1 : -1) * 0.5)); gu.userData.head.rotation.set(0, Math.sin(t * 2) * 0.4, 0); return p; };
SH[15] = [(k, t) => { hideAll(); mall(); MA.setTreppe(t); geher(t, [p5, p3]); const p = guTreppe(t); const top = TP(TR.TOT - 0.3); place(mi, [top.x - 0.9, top.y, top.z - 0.9], 0.6, {}, 'neutral', t); mi.userData.head.rotation.set(0.3, 0, 0);
    return { c: cam([p.x - 1.6, p.y + 2.3, p.z + 0.9], [p.x - 1.5, p.y + 2.2, p.z + 0.8], [p.x, p.y + 0.3, p.z], [p.x, p.y + 0.3, p.z], k, 44, 5), mode: MH, draw: x => { bigLabel(x, '🦝 GÜNTHER', [540, 330], since(t, Ws(15, 'günther') - 0.2, 0.2), '#ffd43b'); HUD.arrowLabel(x, s, 'JUHUU 🎢', proj(wpos(gu.userData.head, [0, 0.12, 0])), [780, 600], since(t, Ws(15, 'weiter') - 0.3, 0.25)); } }; },
  (k, t) => { hideAll(); mall(); MA.setTreppe(t); geher(t, [p5, p3]); const p = guTreppe(t); 
    return { c: cam([p.x + 1.0, p.y + 3.0, p.z - 3.2], [p.x + 0.9, p.y + 2.9, p.z - 3.0], [p.x, p.y + 0.3, p.z], [p.x, p.y + 0.3, p.z], k, 48, 6), mode: MH, draw: x => { bigLabel(x, '🔁 NOCHMAL!', [540, 330], 1, '#ffd43b'); emoRise(x, proj(wpos(gu.userData.head, [0, 0.1, 0])), t, '🎶', 44, 2, 100); } }; }];
// 16 Seit einer Stunde. – Günther liegt entspannt auf der Stufe, Uhr
SH[16] = [(k, t) => { hideAll(); mall(); MA.setTreppe(t); geher(t, [p5]); const p = guTreppe(t); gu.userData.body.rotation.x = -0.5; gu.userData.arme.forEach((a, i) => a.rotation.set(-2.9, 0, (i ? 1 : -1) * 0.9));
  return { c: cam([p.x + 0.9, p.y + 1.7, p.z + 0.9], [p.x + 0.8, p.y + 1.6, p.z + 0.8], [p.x, p.y + 0.2, p.z], [p.x, p.y + 0.2, p.z], k, 44, 4), mode: MH, draw: x => { bigLabel(x, '⏰ SEIT 1 STUNDE', [540, 330], since(t, S(16), 0.2), '#ff8ac8'); HUD.badge(x, s, '🔁 RUNDE 118', since(t, S(16) + 0.2, 0.2), HUD.COL.gelb); emoRise(x, proj(wpos(gu.userData.head, [0, 0.12, 0])), t, '😎', 44, 1, 60); } }; }];
// 17 Verbesserung Nummer eins: – Michael betritt KARO & CO (Blick aus dem Laden)
SH[17] = [(k, t) => { hideAll(); mall(); MA.setTreppe(t); geher(t, [], [p2, p4, p6]); vkAn(t);
  const pp = LW(0.2, 0, 1.6 - k * 2.2); const d = place(mi, [pp.x, 0, pp.z], LRY(Math.PI), { walk: t * 6.5, amp: 0.4 }, 'shock', t); d.userData.head.rotation.set(-0.2, Math.sin(t * 2) * 0.4, 0); d.updateMatrixWorld(true);
  return { c: cam(LW(-0.9, 1.45, -4.6).toArray(), LW(-0.8, 1.45, -4.2).toArray(), LW(0.2, 1.2, 0.3).toArray(), LW(0.2, 1.25, 0.0).toArray(), k, 48, 6), mode: ML, draw: x => bigLabel(x, '1️⃣ VERBESSERUNG', [540, 330], since(t, S(17), 0.2), '#3ddc84') }; }];
// 18 die Hose. – an der Jeans-Wand, Jeans in der Hand, Stempel
SH[18] = [(k, t) => { hideAll(); mall(); const pp = LW(-1.3, 0, -6.2); const d = place(mi, [pp.x, 0, pp.z], LRY(0.35), {}, 'grin', t); const hp = handVor(d, 1, 0.45); jeans.visible = true; jeans.position.copy(hp).add(V(0, 0.02, 0)); jeans.rotation.set(0.2, d.rotation.y, 0);
  return { c: faceCam(d, k, { d0: 2.3, d1: 2.1, sx: 0.35, ty: -0.1, tdy: -0.2, fov: 42 }), mode: ML, draw: x => HUD.fixStamp(x, s, W, H, 'HOSE', clamp((t - S(18) + 0.05) / 1.0)) }; }];
// 19 Eine Jeans statt Kartoffelsack. – Sack fliegt über den Vorhang, dann Michael in Jeans vor dem Spiegel
SH[19] = [(k, t) => { hideAll(); mall(); const u = clamp((t - S(19) - 0.1) / 0.6); const a = LW(2.3, 2.2, -5.6), b = LW(0.9, 0.05, -4.4); sack.visible = true; sack.position.copy(a.clone().lerp(b, u)).add(V(0, Math.sin(u * Math.PI) * 0.7, 0)); sack.rotation.set(u * 5, u * 3, u * 2);
    return { c: cam(LW(-0.2, 1.5, -3.2).toArray(), LW(-0.1, 1.5, -3.4).toArray(), LW(2.1, 1.5, -5.7).toArray(), LW(2.0, 1.2, -5.5).toArray(), k, 46, 5), mode: ML, draw: x => HUD.arrowLabel(x, s, 'KARTOFFELSACK 🥔', proj(sack.position), [300, 600], since(t, S(19) + 0.2, 0.25)) }; },
  (k, t) => { hideAll(); mall(); const pp = LW(1.3, 0, -6.3); const d = place(miJ, [pp.x, 0, pp.z], LRY(0.1), {}, 'grin', t); d.userData.arms.forEach((a, i) => a.rotation.set(0, 0, (i ? -1 : 1) * 0.35)); d.updateMatrixWorld(true);
    return { c: frontCam(d, k, { y: 0.85, d0: 3.0, d1: 2.7, sx: 0.2, ch: 1.15, fov: 44 }), mode: ML, draw: x => { HUD.arrowLabel(x, s, 'JEANS 👖', proj(wpos(d.userData.legs[0], [0.02, -0.25, 0.1])), [790, 1150], since(t, Ws(19, 'jeans') - 0.1, 0.25)); flash(x, proj(wpos(d.userData.torso, [0, -0.2, 0])), t, 5, 150); } }; }];
// 20 Verbesserung Nummer zwei: – an der Hemden-Stange
SH[20] = [(k, t) => { hideAll(); mall(); const pp = LW(-1.6, 0, -4.0); const d = place(miJ, [pp.x, 0, pp.z], LRY(0.75), {}, 'neutral', t); d.userData.head.rotation.set(0, -0.5, 0);
  return { c: cam(LW(0.4, 1.55, -2.6).toArray(), LW(0.3, 1.5, -2.8).toArray(), LW(-1.9, 1.2, -4.4).toArray(), LW(-1.9, 1.2, -4.4).toArray(), k, 46, 5), mode: ML, draw: x => bigLabel(x, '2️⃣ VERBESSERUNG', [540, 330], since(t, S(20), 0.2), '#3ddc84') }; }];
// 21 das Hemd. – Karohemd auf dem Bügel hochhalten, Stempel
SH[21] = [(k, t) => { hideAll(); mall(); const pp = LW(-1.6, 0, -4.0); const d = place(miJ, [pp.x, 0, pp.z], LRY(0.5), {}, 'grin', t); const hp = handVor(d, 1, 0.75); hemdB.visible = true; hemdB.position.copy(hp).add(V(0, 0.2, 0)); hemdB.rotation.set(0, d.rotation.y, 0);
  return { c: faceCam(d, k, { d0: 2.6, d1: 2.4, sx: 0.2, ty: -0.2, tdy: -0.1, fov: 46 }), mode: ML, draw: x => HUD.fixStamp(x, s, W, H, 'HEMD', clamp((t - S(21) + 0.05) / 1.0)) }; }];
// 22 Ein rot kariertes Holzfällerhemd. – im Hemd vor dem Spiegel
SH[22] = [(k, t) => { hideAll(); mall(); const pp = LW(1.3, 0, -6.3); const d = place(miH, [pp.x, 0, pp.z], LRY(0.15 + Math.sin(t * 2.5) * 0.2), {}, 'grin', t); d.userData.arms.forEach((a, i) => a.rotation.set(-0.1, 0, (i ? -1 : 1) * 0.4)); d.updateMatrixWorld(true);
  return { c: frontCam(d, k, { y: 1.25, d0: 2.4, d1: 2.1, sx: 0.2, ch: 1.45, fov: 42 }), mode: ML, draw: x => { bigLabel(x, '🪓 HOLZFÄLLERHEMD', [540, 330], since(t, Ws(22, 'holzfällerhemd') - 0.4, 0.2), '#ff6a6a'); flash(x, proj(wpos(d.userData.torso, [0, 0.3, 0.1])), t, 6, 160); } }; }];
// 23 Die Fellweste geht in Rente. – Weste liegt auf der Bank, Günther schläft darin
SH[23] = [(k, t) => { hideAll(); mall(); const bp = LW(0.9, 0, -3.3); liege.visible = true; liege.position.copy(bp); liege.rotation.y = LRY(0); westeP.visible = true; westeP.position.copy(bp).add(V(0, 0.42, 0)); westeP.rotation.y = LRY(Math.PI / 2);
  const g = guen(bp.clone().add(V(0, 0.5, 0)), LRY(0.6), 0.6); gu.userData.setPose('vier'); gu.userData.head.rotation.set(-0.6, 0, 0.3);
  return { c: cam([bp.x + 0.5, 1.6, bp.z + 2.0], [bp.x + 0.45, 1.5, bp.z + 1.8], [bp.x, 0.55, bp.z], [bp.x, 0.55, bp.z], k, 42, 3), mode: ML, draw: x => { bigLabel(x, '👴 FELLWESTE IN RENTE', [540, 330], since(t, Ws(23, 'rente') - 0.4, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 54); emoRise(x, proj(wpos(gu.userData.head, [0, 0.15, 0])), t, '💤', 46, 2, 80); } }; }];
// 24 Verbesserung Nummer drei: – vor der Schuh-Wand (noch barfuß)
SH[24] = [(k, t) => { hideAll(); mall(); const pp = LW(-2.9, 0, -2.6); const d = place(miH, [pp.x, 0, pp.z], LRY(0.6), {}, 'neutral', t); d.userData.head.rotation.set(0.1, -0.55, 0);
  const hh = head(d, -0.25); return { c: cam(LW(-0.7, 1.55, -1.0).toArray(), LW(-0.8, 1.5, -1.2).toArray(), [hh.x, hh.y, hh.z], [hh.x, hh.y, hh.z], k, 46, 5), mode: ML, draw: x => bigLabel(x, '3️⃣ VERBESSERUNG', [540, 330], since(t, S(24), 0.2), '#3ddc84') }; }];
// 25 die Schuhe. – nackte, haarige Füße, Stempel
const fussCam = (d, k, o = {}) => { const f = wpos(d.userData.feet[0], [0.0, 0.0, 0.06]); const f2 = wpos(d.userData.feet[1], [0.0, 0.0, 0.06]); const m = f.clone().lerp(f2, 0.5); const a = d.rotation.y + (o.ang ?? 0.5); const at = (dd) => V(m.x + Math.sin(a) * dd, m.y + (o.h ?? 0.32), m.z + Math.cos(a) * dd); return { pos: at(o.d0 ?? 0.95).lerp(at(o.d1 ?? 0.85), ease(k)), target: m.clone().add(V(0, 0.08, 0)), fov: o.fov ?? 40, shadow: 2 }; };
SH[25] = [(k, t) => { hideAll(); mall(); const pp = LW(-1.4, 0, -2.4); const d = place(miH, [pp.x, 0, pp.z], LRY(0.3), {}, 'neutral', t); d.userData.feet.forEach((f, i) => f.rotation.x = Math.sin(t * 8 + i * 2) * 0.12);
  return { c: fussCam(d, k, { d0: 1.35, d1: 1.2, h: 0.5 }), mode: ML, draw: x => { HUD.fixStamp(x, s, W, H, 'SCHUHE', clamp((t - S(25) + 0.05) / 1.0)); } }; }];
// 26 Die ersten Schuhe seit fünf Jahren. – Sneaker nah, dann Michael läuft stolz
SH[26] = [(k, t) => { hideAll(); mall(); const pp = LW(-1.4, 0, -2.4); const d = place(miS, [pp.x, 0, pp.z], LRY(0.3), {}, 'grin', t);
    return { c: fussCam(d, k, { ang: 0.7, h: 0.45, d0: 1.3, d1: 1.15 }), mode: ML, draw: x => { bigLabel(x, '👟 ERSTE SCHUHE SEIT 5 JAHREN', [540, 330], since(t, S(26) + 0.1, 0.2), '#3ddc84', 'rgba(14,16,24,0.88)', 46); flash(x, proj(wpos(d.userData.feet[0], [0, 0.05, 0.08])), t, 6, 120); } }; },
  (k, t) => { hideAll(); mall(); const pp = LW(-0.6, 0, -4.6 + k * 1.4); const d = place(miS, [pp.x, 0, pp.z], LRY(0.05), { walk: t * 6, amp: 0.45 }, 'grin', t); d.userData.setMouthOpen(0.35);
    return { c: cam(LW(-0.4, 1.2, -0.9).toArray(), LW(-0.45, 1.25, -1.1).toArray(), LW(-0.6, 0.95, -4.0).toArray(), LW(-0.6, 1.0, -3.4).toArray(), k, 46, 5), mode: ML, draw: x => bigLabel(x, '👟 ERSTE SCHUHE SEIT 5 JAHREN', [540, 330], 1, '#3ddc84', 'rgba(14,16,24,0.88)', 46) }; }];
// 27 An der Kasse hält er sein Handy hin, wie die Frau vor ihm. – erst die Frau (piep), dann Michael
const KUN = LW(MA.L.kunde[0], 0, MA.L.kunde[1]); const TERM = () => { MA.terminal.updateMatrixWorld(true); return MA.terminal.getWorldPosition(V(0, 0, 0)); };
const T_FRAU = Ws(27, 'frau') - 0.5;
const kasseCam = (k, o = {}) => { const tp = TERM(); return { pos: LW(o.x0 ?? 1.05, o.y0 ?? 1.7, o.z0 ?? 0.7).lerp(LW(o.x1 ?? 1.15, o.y1 ?? 1.65, o.z1 ?? 0.45), ease(k)), target: tp.clone().add(V(0.0, o.ty ?? 0.15, 0)).lerp(LW(2.4, 1.2, -1.15), 0.5), fov: o.fov ?? 48, shadow: 4 }; };
const handZumTerminal = (d, i, ph) => { const U = d.userData; U.arms[i].rotation.set(-1.35, 0, i ? -0.1 : 0.1); U.elbows[i].rotation.set(-0.35, 0, 0); d.updateMatrixWorld(true); const hp = wpos(U.hands[i], [0, -0.1, 0.03]); ph.visible = true; ph.position.copy(hp); ph.rotation.set(-Math.PI / 2 + 0.25, d.rotation.y, 0); return hp; };
SH[27] = [(k, t) => { hideAll(); mall(); vkAn(t, 'neutral'); const d = place(fk, [KUN.x, 0, KUN.z], LRY(Math.PI), {}, 'neutral', t); fk.userData.laecheln?.(0.4); const hp = handZumTerminal(d, 1, fphone); const ok = t > S(27) + 0.55;
    const mp = LW(MA.L.kunde[0] - 0.2, 0, MA.L.kunde[1] + 1.0); place(miS, [mp.x, 0, mp.z], LRY(Math.PI - 0.2), {}, 'neutral', t); miS.userData.head.rotation.set(0.2, 0.2, 0);
    return { c: kasseCam(k), mode: ML, draw: x => { if (ok) { bigLabel(x, '✅ PIEP', [540, 330], since(t, S(27) + 0.55, 0.15), '#3ddc84'); flash(x, proj(TERM()), t, 5, 90, '#c8ffd8'); } HUD.arrowLabel(x, s, 'ZAHLT MIT HANDY 📱', proj(fphone.position), [300, 1120], since(t, S(27) + 0.1, 0.25)); } }; },
  (k, t) => { hideAll(); mall(); vkAn(t, 'neutral'); vk.userData.head.rotation.set(0.15, 0, 0); const d = place(miS, [KUN.x, 0, KUN.z], LRY(Math.PI), {}, 'smug', t); phoneAus(); const hp = handZumTerminal(d, 1, phone); phone.userData.glow.intensity = 0;
    return { c: kasseCam(k, { x0: 1.25, x1: 1.35, z0: 0.6, z1: 0.35 }), mode: ML, draw: x => bigLabel(x, '📱 = 💳 ?', [540, 330], since(t, Ws(27, 'frau') - 0.3, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 66) }; }];
// 28 Es ist aus. – Handy nah, schwarzer Bildschirm
SH[28] = [(k, t) => { hideAll(); mall(); vkAn(t, 'neutral'); const d = place(miS, [KUN.x, 0, KUN.z], LRY(Math.PI), {}, 'angst', t); phoneAus(); const hp = handZumTerminal(d, 1, phone); phone.rotation.set(-Math.PI / 2 + 0.9, d.rotation.y, 0); phone.userData.glow.intensity = 0;
  const pp = phone.position; const fw = V(Math.sin(d.rotation.y), 0, Math.cos(d.rotation.y)); return { c: { pos: pp.clone().addScaledVector(fw, -0.42).add(V(0.05, 0.22, 0)).lerp(pp.clone().addScaledVector(fw, -0.36).add(V(0.05, 0.18, 0)), ease(k)), target: pp.clone(), fov: 40, shadow: 2 }, mode: ML,
    draw: x => { bigLabel(x, '📵 AUS', [540, 330], since(t, Ws(28, 'aus') - 0.25, 0.15), '#ff6a6a', 'rgba(14,16,24,0.88)', 80); HUD.badge(x, s, '🔋 0 % SEIT 2021', since(t, S(28) + 0.2, 0.2), HUD.COL.rot); } }; }];
// 29 Zum Glück reicht sein Bargeld. – Beutel + Münzen auf der Theke, Verkäuferin lächelt
SH[29] = [(k, t) => { hideAll(); mall(); vkAn(t, 'grin'); vk.userData.laecheln?.(0.9); const d = place(miS, [KUN.x, 0, KUN.z], LRY(Math.PI), {}, 'grin', t); const tp = TERM(); beutel.visible = true; beutel.position.copy(LW(2.2, 1.05, -1.82)); muenzen.visible = true; muenzen.position.copy(LW(2.55, 1.053, -1.85)); muenzen.rotation.y = LRY(0);
  return { c: { pos: LW(1.2, 1.75, -0.9).lerp(LW(1.35, 1.7, -1.0), ease(k)), target: LW(2.4, 1.2, -2.0), fov: 44, shadow: 4 }, mode: ML, draw: x => { bigLabel(x, '💶 PASST GENAU', [540, 330], since(t, Ws(29, 'bargeld') - 0.3, 0.2), '#3ddc84'); flash(x, proj(muenzen.position), t, 6, 90); } }; }];
// 30–33 Vorher (Waldschrat) / Jetzt (Mann, der zum Date kann) – Wisch + Regler
SH[30] = [(k, t) => { hideAll(); return { c: VNC, mode: MH, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); HUD.badge(x, s, 'VORHER 🌿', 1, HUD.COL.rot); } }; }];
SH[31] = [(k, t) => { hideAll(); return { c: VNC, mode: MH, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); HUD.badge(x, s, 'VORHER 🌿', 1, HUD.COL.rot); bigLabel(x, '🌲 WALDSCHRAT', [540, 330], since(t, Ws(31, 'waldschrat') - 0.4, 0.2), '#ff6a6a'); } }; }];
const wisch = (t, lab) => x => { const wk = clamp((t - S(32) + 0.05) / 0.4); x.drawImage(SNAP_VORHER, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(SNAP_NACHHER, 0, 0); x.restore(); if (wk < 1) { x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } }
  HUD.badge(x, s, wk < 0.5 ? 'VORHER 🌿' : 'JETZT 🛍️', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); if (wk >= 1) flash(x, [W * 0.5, H * 0.4], t, 7, 220);
  if (lab) { HUD.chadMeter(x, s, 58, 69, clamp((t - S(33) + 0.1) / 1.0), { y: 330, titel: 'STAND NACH TAG 7', links: 'WALDSCHRAT', rechts: 'GENTLEMAN', emos: ['🐻', '🌲', '🙂', '🎩'] }); bigLabel(x, '💘 BEREIT FÜRS DATE?', [540, 1150], since(t, Ws(33, 'date') - 0.4, 0.2), '#ff8ac8', 'rgba(14,16,24,0.88)', 58); } };
SH[32] = [(k, t) => { hideAll(); return { c: VNC, mode: MH, draw: wisch(t, false) }; }];
SH[33] = [(k, t) => { hideAll(); return { c: VNC, mode: MH, draw: wisch(t, true) }; }];
// 34 Nur im Wald hat er immer noch ein Plumpsklo. – neue Klamotten vor dem Plumpsklo
const KL = HU.KLO, KRY = -0.4, KF = V(Math.sin(KRY), 0, Math.cos(KRY));
SH[34] = [(k, t) => { hideAll(); const mp = KL.clone().addScaledVector(KF, 1.4).add(V(1.2, 0, 0.4)); const d = place(miS, [mp.x, 0, mp.z], KRY + 0.5, {}, 'sad', t); d.userData.head.rotation.set(0, -0.5, 0);
  return { c: cam(KL.clone().addScaledVector(KF, 5.4).add(V(1.6, 1.6, 0)).toArray(), KL.clone().addScaledVector(KF, 4.9).add(V(1.5, 1.55, 0)).toArray(), KL.clone().add(V(0.6, 1.25, 0.6)).toArray(), KL.clone().add(V(0.65, 1.25, 0.65)).toArray(), k, 46, 7), mode: TAG,
    draw: x => { bigLabel(x, '🚽 IMMER NOCH PLUMPSKLO', [540, 330], since(t, Ws(34, 'plumpsklo') - 0.5, 0.2), '#ff6a6a', 'rgba(14,16,24,0.88)', 52); emoRise(x, proj(KL.clone().add(V(0, 2.3, 0))), t, '🪰', 44, 3, 120); } }; }];
// 35 Und Brathähnchen isst er mit den Händen. – am Feuer, Keule mit beiden Händen, Hühner schauen entsetzt
SH[35] = [(k, t) => { hideAll(); const d = amFeuer(miS, 'grin', t); const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-1.1, 0, (i ? -1 : 1) * 0.35); U.elbows[i].rotation.set(-1.5, (i ? 1 : -1) * 0.4, 0); }); U.head.rotation.set(0.1 + Math.sin(t * 8) * 0.05, 0, 0); d.updateMatrixWorld(true); U.setMouthOpen(0.3 + 0.3 * Math.abs(Math.sin(t * 9)));
  const a = wpos(U.hands[0], [0, -0.08, 0]), b = wpos(U.hands[1], [0, -0.08, 0]); kl.visible = true; kl.position.copy(wpos(U.head, [0.2, -0.2, 0.16])); kl.rotation.set(0.2, d.rotation.y + Math.PI / 2, 0.3);
  const hs = HU.huehner; const ctr = V(...SITZ); [[0.9, 1.1], [-0.2, 1.35], [1.3, 0.4]].forEach(([dx, dz], i) => { const h = hs[i]; h.position.set(ctr.x + dx, 0, ctr.z + dz); h.rotation.y = Math.atan2(ctr.x - h.position.x, ctr.z - h.position.z); });
  return { c: cam([ctr.x + 1.2, 1.15, ctr.z + 2.4], [ctr.x + 1.0, 1.1, ctr.z + 2.15], [ctr.x + 0.2, 0.8, ctr.z + 0.3], [ctr.x + 0.2, 0.85, ctr.z + 0.3], k, 46, 5), mode: TAG,
    draw: x => { bigLabel(x, '🍗 MIT DEN HÄNDEN', [540, 330], since(t, Ws(35, 'händen') - 0.5, 0.2), '#ff6a6a'); for (let i = 0; i < 3; i++) { const p = proj(hs[i].position.clone().add(V(0, 0.5, 0))); if (p) { x.save(); x.font = `${48 * s}px "Noto Color Emoji"`; x.textAlign = 'center'; x.fillText('😱', p[0], p[1] - Math.abs(Math.sin(t * 6 + i)) * 10 * s); x.restore(); } } } }; }];
// 36–38 Abstimmung BAUMARKT / ESSEN vor Karo ohne Welt (36: A hell, 37: B hell, 38: beide)
const vL = outfit(3), vR = outfit(3); const VS = voteSet(vL, vR, ['#e08a2a', '#2f8fe0']); [vL, vR].forEach(v => { v.userData.setBartGlanz?.(1); v.userData.setStink(0); });
VS.g.add(hammer); VS.g.add(besteck); hammer.scale.setScalar(1.6); besteck.scale.setScalar(1.8);
const VOPTS = [{ wort: 'BAUMARKT', zeile: 'Echtes Bad für die Hütte.' }, { wort: 'ESSEN', zeile: 'Tischmanieren im Restaurant.' }];
const voteF = (p0, p1, modeOf) => (k, t) => { hideAll(); HU.root.visible = false; MA.root.visible = false; VS.g.updateMatrixWorld(true); [vL, vR].forEach((d, i) => { d.userData.setStink(0); d.userData.update(t + i); }); const [mode, t0] = modeOf(t);
  const aL = mode === 1 ? since(t, t0, 0.2) : 0, aR = mode === 0 ? since(t, t0, 0.2) : 0; vL.scale.setScalar(mode === 0 ? 1.05 : 1); vR.scale.setScalar(mode === 1 ? 1.05 : 1); vL.userData.setFace(mode === 1 ? 'neutral' : 'grin'); vR.userData.setFace(mode === 0 ? 'neutral' : 'grin');
  pose(vL, {}); vL.userData.arms[0].rotation.set(-2.2, 0, 0.45); vL.userData.elbows[0].rotation.set(-0.6, 0, 0); vL.updateMatrixWorld(true); hammer.position.copy(VS.g.worldToLocal(wpos(vL.userData.hands[0], [0, -0.1, 0.03]))); hammer.rotation.set(0, 0.2, 0.3 + Math.sin(t * 6) * 0.35);
  pose(vR, {}); vR.userData.arms[1].rotation.set(-2.2, 0, -0.45); vR.userData.elbows[1].rotation.set(-0.6, 0, 0); vR.updateMatrixWorld(true); besteck.position.copy(VS.g.worldToLocal(wpos(vR.userData.hands[1], [0, -0.1, 0.03]))); besteck.rotation.set(0, -0.22, Math.sin(t * 4) * 0.15);
  return { c: cam(p0, p1, [-300, 1.1, 0], [-300, 1.1, 0], k, 33, 3), mode: STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, titel: 'ABSTIMMUNG', unter: 'MICHAEL MACHT, WAS IHR WÄHLT →' }); VSD(0, aL)(x); VSD(1, aR)(x); } }; };
SH[36] = [voteF([-300, 2.0, 8.4], [-300, 2.0, 8.1], () => [0, S(36) - 0.04])];
SH[37] = [voteF([-300, 2.0, 8.1], [-300, 2.0, 7.8], () => [1, S(37) - 0.04])];
SH[38] = [voteF([-300, 2.0, 7.8], [-300, 2.0, 7.5], () => [2, 0])];

K.finish(SH, { KEY: { michael: 'gelb', mall: 'blau', kind: 'gelb', mama: 'gelb', zoo: 'rot', ausgebrochen: 'rot', tagen: 'gelb', fünf: 'gelb', '5': 'gelb', '7': 'gelb', sieben: 'gelb', handy: 'lila', match: 'pink', steffi: 'pink', problem: 'rot', menschen: 'rot', date: 'pink',
    kommentiert: 'gelb', plan: 'gelb', erster: 'gelb', hose: 'gruen', farnblättern: 'gruen', ziege: 'gelb', frisst: 'rot', drehtür: 'blau', dreimal: 'gelb', kreis: 'gelb', rolltreppe: 'blau', sprung: 'gelb', reh: 'gelb', günther: 'gelb', weiter: 'gelb', stunde: 'pink',
    verbesserung: 'gruen', '1': 'gruen', '2': 'gruen', '3': 'gruen', jeans: 'blau', kartoffelsack: 'rot', hemd: 'gruen', holzfällerhemd: 'rot', kariertes: 'rot', fellweste: 'gelb', rente: 'gelb', schuhe: 'gruen', ersten: 'gruen', kasse: 'gelb', frau: 'gelb', aus: 'rot', bargeld: 'gruen', glück: 'gruen',
    vorher: 'rot', waldschrat: 'rot', jetzt: 'gruen', plumpsklo: 'rot', brathähnchen: 'gelb', händen: 'rot', baumarkt: 'gelb', restaurant: 'blau', essen: 'blau', wort: 'gelb' },
  NUM: { fünf: '5', sieben: '7', eins: '1', zwei: '2', drei: '3' }, CAPY: { 36: 0.33, 37: 0.33, 38: 0.33 } });
