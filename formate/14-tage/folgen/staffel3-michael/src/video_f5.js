// Staffel 3 „Michael, der Waldmann“ – Folge 5 (Tag 5): GELD (Gewinner Abstimmung 3, Vorlauf → Option A). Skript f5/SKRIPT.md, Timing f5/plan/timeline.json (41 Sätze, 62,0 s).
// Stand vorher (nach F4): gepflegter Vollbart, weiße Zähne mit Lücke, sauber, Weste cremeweiß, Arme/Brust/Rücken rasiert, Sackhose. Ergebnis: 60 € im Lederbeutel.
// Orte: Wochenmarkt im Dorf (src/markt.js, neu), Hütte (Rückblende innen nachts, Problem abends, Hof), Abstimmungs-Studio (x = −300, ohne Welt).
import { initSerie3 } from './serie3.js';
import { MICHAEL_TAG0 } from './figuren.js';
import { stump, carvedRaccoon } from './huette.js';
import { buildMarkt, MARKT_L, kartoffel, broetchen, korb, honigglas, keule, schein, muenze as coin, socken, lederbeutel } from './markt.js';
import { makeFrau, makeMann, makeKind, schuerze, kochmuetze, sonnenhut, kamera, handtasche, muetze } from './dorfleute.js';
const K = await initSerie3(5);
const { THREE, E, W, H, s, V, ease, clamp, HU, HL, person, prop, onHide, hideAll, place, proj, wpos, cam, S, Ws, since, head, dim, bigLabel, voteSet, VSD, STUDIO, HUD, M, box, cyl, sphere, makeMichael, makeSteffi, makeGuenther, pose } = K;

// ---------- Licht ----------
const TAG = HL.TAG, ABEND = HL.ABEND, MT = MARKT_L.TAG;
const NACHT_IN = { ...HL.NACHT, hemi: [0x6a78c0, 0x2a2430, 1.0], exp: 1.25, fogD: 0.004, vig: 0.3 };

// ---------- Welt ----------
const MK = buildMarkt(E); MK.root.visible = false;
const markt = () => { HU.root.visible = false; MK.root.visible = true; };
const SW = (st, x, y, z) => { st.updateMatrixWorld(true); return st.localToWorld(V(x, y, z)); };
const STM = MK.stand.michael, STB = MK.stand.baecker, STG = MK.stand.gemuese, TOP = STM.userData.top;

// ---------- Figuren ----------
const ST4 = { ...MICHAEL_TAG0, stink: 0, fliegen: 0, dreck: 0, haarFett: 0, bauchhaare: 0, rueckenhaare: 0 };
const mi = person(makeMichael(ST4, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false }));   // Stand nach Folge 4
const miW = person(makeMichael());   // Rückblende (Tag 0)
const st = person(makeSteffi());
const gu = makeGuenther(); person(gu); gu.userData.setFace = () => {};
for (const m of [mi, miW]) { m.userData.setBartGlanz?.(1); m.userData.setStink(0); for (const f of m.userData.feet) { const hm = M({ color: 0x2a1a10 }); for (let i = 0; i < 14; i++) { const h = cyl(0.0012, 0.0012, 0.022, hm, (i % 5 - 2) * 0.018, 0.012, 0.13 + Math.floor(i / 5) * 0.03, 3); h.rotation.set(0.6 + (i % 3) * 0.3, 0, (i % 2 ? 1 : -1) * 0.4); f.add(h); } } }
miW.userData.setStink(1.4); miW.userData.setBartGlanz = undefined;
// Dorfleute
const mf = person(makeFrau({ shirtFarbe: '#c86a4a', oberteil: 'bluse', hose: 'jeans', bauch: 0.35 }, { haar: 0x9a9690, stil: 'dutt', alt: 0.8 })); schuerze(mf, 0x2a7a4a);   // Marktfrau (Gemüse)
const ba = person(makeMann({ shirtFarbe: '#f4f4f0', oberteil: 'hemd', hose: 'jeans', bauch: 0.4, frisur: 'mittelscheitel', haarFarbe: 0x6a4a2a })); muetze(ba); schuerze(ba, 0xf4ecdc);   // Bäcker
const oma = person(makeFrau({ shirtFarbe: '#8a6aa8', oberteil: 'bluse', hose: 'anzug', bauch: 0.3 }, { haar: 0xd8d4cc, stil: 'dutt', alt: 1 })); const tasche = handtasche(0x8a2a3a); oma.userData.hands[0].add(tasche); tasche.position.set(0, -0.06, 0.02);
const koch = person(makeMann({ shirtFarbe: '#f8f8f4', oberteil: 'hemd', hose: 'anzug', bauch: 0.5, haarFarbe: 0x2a1a10 }, { schnurrbart: 0x2a1a10 })); kochmuetze(koch);
const tou = person(makeMann({ shirtFarbe: '#f08a2a', oberteil: 'hemd', hose: 'jeans', bauch: 0.6, haarFarbe: 0xd8b060 })); sonnenhut(tou); kamera(tou);
const k1 = person(makeKind({ shirtFarbe: '#2a8ad8', oberteil: 'hoodie' })), k2 = person(makeKind({ shirtFarbe: '#e85a9a', oberteil: 'bluse' }, { maedchen: true }));
const p1 = person(makeMann({ shirtFarbe: '#3a6a4a', oberteil: 'hoodie', hose: 'jeans', frisur: 'mittelscheitel', haarFarbe: 0x3a2416 })), p2 = person(makeFrau({ shirtFarbe: '#d8b040', oberteil: 'bluse', hose: 'jeans' }, { haar: 0x2a1a12, stil: 'offen' }));
const p3 = person(makeMann({ shirtFarbe: '#5a6ad0', oberteil: 'hemd', hose: 'anzug', bauch: 0.5, haarFarbe: 0x8a8680 })), p4 = person(makeFrau({ shirtFarbe: '#3aa0a0', oberteil: 'bluse', hose: 'jeans' }, { haar: 0xb8743a, stil: 'dutt' }));
const LEUTE = [mf, ba, oma, koch, tou, k1, k2, p1, p2, p3, p4];
const placeK = (d, p, ry, ps = {}, face = 'neutral', t = 0) => { place(d, p, ry, ps, face, t); if (d.userData.kind) d.scale.setScalar(d.userData.scl); return d; };
// Hintergrund-Passanten an festen Orten (stehen an anderen Ständen, schlendern) – nur auf dem Markt
const BG = [[p3, [-12.0, 0, 6.4], -Math.PI / 2], [p4, [12.0, 0, 5.6], Math.PI / 2], [p1, [-4.6, 0, -9.2], Math.PI], [p2, [5.4, 0, -9.3], Math.PI]];
const hintergrund = (t, skip = []) => { for (const [d, p, ry] of BG) if (!skip.includes(d)) placeK(d, p, ry + Math.sin(t * 0.7 + p[0]) * 0.2, {}, 'neutral', t);
  if (!skip.includes(ba)) { const b = SW(STB, 0, 0, -0.75); place(ba, [b.x, 0, b.z], 0.18, {}, 'neutral', t); }
  if (!skip.includes(mf)) { const b = SW(STG, 0, 0, -0.75); place(mf, [b.x, 0, b.z], -0.18, {}, 'neutral', t); } };
const walkTo = (d, a, b, k, t, face = 'neutral', amp = 0.55, speed = 9) => { const p = V(...a).lerp(V(...b), clamp(k)); const ry = Math.atan2(b[0] - a[0], b[2] - a[2]); return placeK(d, [p.x, 0, p.z], ry, { walk: t * speed, amp }, face, t); };

// ---------- Requisiten ----------
const kart = kartoffel(); E.scene.add(kart); prop(kart); kart.scale.setScalar(1.4);
const broet = broetchen(); E.scene.add(broet); prop(broet); broet.scale.setScalar(1.3);
const beutel = lederbeutel(0); E.scene.add(beutel); prop(beutel); beutel.scale.setScalar(1.3);
const sock = socken(); E.scene.add(sock); prop(sock);
const fuenfer = schein('#9ab0c8', '5'); E.scene.add(fuenfer); prop(fuenfer); fuenfer.scale.setScalar(1.6);
const scheine = new THREE.Group(); E.scene.add(scheine); prop(scheine); [['#d8a878', '10'], ['#9ab0c8', '5'], ['#c86a5a', '20'], ['#d8a878', '10'], ['#9ab0c8', '5'], ['#5a9a6a', '10']].forEach(([c, w], i) => { const sc = schein(c, w); sc.rotation.set(Math.PI / 2, 0, (i - 2.5) * 0.18); sc.position.set((i - 2.5) * 0.02, 0.06, 0); scheine.add(sc); }); scheine.scale.setScalar(1.4);
const figurH = carvedRaccoon(); figurH.scale.setScalar(1.6); E.scene.add(figurH); prop(figurH);
const figK1 = carvedRaccoon(), figK2 = carvedRaccoon(); [figK1, figK2].forEach(f => { f.scale.setScalar(1.25); E.scene.add(f); prop(f); });
const korbH = korb(22, 1); E.scene.add(korbH); prop(korbH);   // Korb in der Hand (Michael / Koch)
const glaeser = new THREE.Group(); for (let i = 0; i < 3; i++) { const h = honigglas(); h.position.set((i - 1) * 0.085, 0, 0); glaeser.add(h); } E.scene.add(glaeser); prop(glaeser);
const keuleH = keule(); E.scene.add(keuleH); prop(keuleH);
// Waren-Auslage an der Hütte (Satz 9–10): Baumstumpf mit Korb, Honig, Keule, Holz-Günthern
const AUSL = [-0.6, 0, 5.35]; const auslage = new THREE.Group(); auslage.position.set(...AUSL); E.scene.add(auslage); prop(auslage);
{ const tisch = stump(0.42, 0.5, 0, 0, 0); auslage.add(tisch); const tisch2 = stump(0.34, 0.42, 0.75, 0, 0.1); auslage.add(tisch2); const k = korb(20, 1); k.position.set(-0.12, 0.5, -0.05); auslage.add(k);
  for (let i = 0; i < 3; i++) { const h = honigglas(); h.position.set(0.2 + (i % 2) * 0.09, 0.5, 0.12 + i * 0.05); auslage.add(h); } const kl = keule(); kl.position.set(0.75, 0.5, 0.1); kl.rotation.y = 0.6; auslage.add(kl);
  for (let i = 0; i < 3; i++) { const f = carvedRaccoon(); f.scale.setScalar(1.3); f.position.set(-0.3 + i * 0.12, 0.5, 0.25); f.rotation.y = (i - 1) * 0.4; auslage.add(f); } }
// Einkaufstüte (Abstimmung MALL)
const tuete = (() => { const g = new THREE.Group(); const pm = M({ color: 0xe8483a, roughness: 0.6 }); g.add(box(0.24, 0.28, 0.1, pm, 0, -0.2, 0, 0.01)); const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.007, 6, 16, Math.PI), M({ color: 0xf4f4f0 })); h.position.y = -0.06; g.add(h); g.add(box(0.16, 0.08, 0.002, M({ color: 0xffffff }), 0, -0.18, 0.051)); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
const kisteG = box(0.5, 0.42, 0.4, M({ color: 0xc8a070, roughness: 0.8 }), 0, 0.21, 0); E.scene.add(kisteG); prop(kisteG);
// Handy (Rückblende) + Kommode mit Schublade (wie Folge 0–4)
// Handy (Rückblende) + Kommode mit Schublade (wie Folge 0–3)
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

onHide.push(() => { HU.root.visible = true; MK.root.visible = false; HU.huehner.forEach(h => h.visible = true); setSchub(0); schubLicht.intensity = 0; phone.userData.glow.intensity = 0;
  for (const d of [mi, ...LEUTE]) { const U = d.userData; U.head.rotation.set(0, 0, 0); U.setMouthOpen(0); }
  gu.userData.setPose('sitz'); gu.userData.head.rotation.set(0, 0, 0); gu.userData.arme.forEach((a, i) => a.rotation.set(-0.7, 0, (i ? 1 : -1) * 0.15)); gu.userData.body.position.set(0, 0, 0); gu.userData.body.rotation.set(0, 0, 0);
  STM.userData.honig.visible = true; STM.userData.figuren.visible = true; STM.userData.korb.visible = true; STM.userData.keule.visible = true; STM.userData.figuren.children.forEach(f => f.visible = true); beutel.userData.setVoll(0); korbH.userData.setVoll(1); });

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
// Geld-Zähler oben rechts (Verkäufe ab Satz 20)
const GELD = [[0, 0], [Ws(20, 'honig') + 0.1, 24], [Ws(24, 'lieben') - 0.2, 39], [Ws(27, 'korb') - 0.1, 55], [Ws(29, 'euro') - 0.2, 60]];
const geldAt = t => { let v = 0, t0 = -9; for (const [tt, g] of GELD) if (t >= tt) { v = g; t0 = tt; } return [v, t0]; };
function geldZaehler(x, t) { const [v, t0] = geldAt(t); if (t < GELD[1][0] - 0.2) return; const pop = 1 + 0.25 * Math.max(0, 1 - (t - t0) / 0.3); x.save(); x.scale(s, s); x.translate(880, 205); x.scale(pop, pop); HUD.panel(x, -150, -52, 300, 104, 26, 'rgba(14,16,24,0.86)'); HUD.txt(x, `💶 ${v} €`, 0, 20, { px: 52, align: 'center', col: '#3ddc84' }); x.restore(); }
const STEH = SW(STM, 0, 0, -0.95);   // Michael hinter seinem Stand
const KUNDE = (dx = 0) => SW(STM, dx, 0, 1.25);   // Kunde vor dem Stand
const vorStand = (d, face, t, dx = 0) => placeK(d, [KUNDE(dx).x, 0, KUNDE(dx).z], Math.PI, {}, face, t);
const amStand = (face, t, ps = {}) => place(mi, [STEH.x, 0, STEH.z], 0, ps, face, t);
const standCam = (k, o = {}) => { const c = SW(STM, o.x ?? 0.15, 0, 0); return cam([c.x + (o.sx ?? 0.25), o.y ?? 1.55, c.z + (o.d ?? 3.6)], [c.x + (o.sx ?? 0.25) * 0.9, (o.y ?? 1.55) - 0.03, c.z + (o.d ?? 3.6) - 0.3], [c.x, o.ty ?? 1.2, c.z - 0.3], [c.x, o.ty ?? 1.2, c.z - 0.3], k, o.fov ?? 42, 6); };

// ---------- Schnappschüsse ----------
const snap = (setup, c, mode) => { hideAll(); setup(); const m = E.setMode('day', mode); E.render(c, m); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(E.renderer.domElement, 0, 0); return cv; };
const SNAP_STEFFI = snap(() => { place(st, [-6.5, 0, 7.2], 0.3); st.userData.laecheln(0.6); }, { pos: V(-6.3, 1.62, 8.6), target: V(-6.45, 1.56, 7.2), fov: 34, shadow: 3 }, TAG);
const BK = SW(STB, 0, 0, 1.05); const BK_RY = Math.PI + 0.18;   // Michael als Kunde am Bäckerstand
const VNC = (() => ({ pos: V(BK.x - 0.85, 1.55, BK.z + 2.3), target: V(BK.x - 0.05, 1.32, BK.z), fov: 38, shadow: 4 }))();
const NNC = (() => ({ pos: V(STEH.x + 0.25, 1.55, STEH.z + 3.05), target: V(STEH.x, 1.32, STEH.z), fov: 38, shadow: 4 }))();
const SNAP_VORHER = snap(() => { markt(); hintergrund(0.5); const d = place(mi, [BK.x, 0, BK.z], BK_RY + Math.PI, {}, 'sad', 0.4); const hp = handVor(d, 1); kart.visible = true; kart.position.copy(hp).add(V(0, 0.03, 0)); }, VNC, MT);
const SNAP_NACHHER = snap(() => { markt(); hintergrund(0.5); const d = amStand('grin', 0.4); d.userData.setMouthOpen(0.5); const hp = handVor(d, 1, 0.35); scheine.visible = true; scheine.position.copy(hp).add(V(0, 0.04, 0.02)); const hl = handVor(d, 0); beutel.visible = true; beutel.userData.setVoll(1); beutel.position.copy(hl).add(V(0, -0.02, 0)); STM.userData.honig.visible = false; STM.userData.korb.visible = false; STM.userData.figuren.children.forEach((f, i) => f.visible = i > 2); }, NNC, MT);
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
// 0 Das ist Michael. – Markt, Michael schlendert zum Bäckerstand
SH[0] = [(k, t) => { hideAll(); markt(); hintergrund(t); const d = place(mi, [BK.x - 0.6 + k * 0.3, 0, BK.z + 0.9 - k * 0.3], BK_RY + Math.PI * 0.85, { walk: t * 7, amp: 0.4 }, 'smug', t);
  return { c: frontCam(d, k, { y: 1.15, d0: 3.6, d1: 3.2, sx: 0.4, fov: 44, ang: -0.2 }), mode: MT, draw: x => { herzen(x, proj(head(d, 0.28)), t); bigLabel(x, '🧔 MICHAEL', [540, 330], since(t, 0.15, 0.25)); } }; }];
// 1 Michael will beim Bäcker ein Brötchen kaufen. – am Stand, zeigt auf die Brötchen
SH[1] = [(k, t) => { hideAll(); markt(); hintergrund(t, [ba]); const d = place(mi, [BK.x, 0, BK.z], BK_RY, {}, 'grin', t); const hp = handVor(d, 1, 0.1); const b = SW(STB, 0, 0, -0.75); place(ba, [b.x, 0, b.z], 0.18, {}, 'neutral', t); ba.userData.laecheln?.();
  const bp = SW(STB, -0.2, TOP + 0.12, 0.1); return { c: (() => { const c0 = SW(STB, 0.55, 1.85, -2.5), c1 = SW(STB, 0.5, 1.82, -2.3), tg = SW(STB, 0.1, 1.45, 0.9); return cam(c0.toArray(), c1.toArray(), tg.toArray(), tg.toArray(), k, 44, 4); })(), mode: MT,
    draw: x => { herzen(x, proj(head(d, 0.28)), t, 4); bigLabel(x, '🥖 BRÖTCHEN', [540, 330], since(t, Ws(1, 'brötchen') - 0.3, 0.2), '#ffd43b'); HUD.arrowLabel(x, s, 'BÄCKER 🧑‍🍳', proj(head(ba, 0.2)), [780, 560], since(t, Ws(1, 'bäcker') - 0.2, 0.25)); } }; }];
// 2 Er bezahlt mit einer Kartoffel. – Kartoffel auf die Theke, Bäcker schockiert
SH[2] = [(k, t) => { hideAll(); markt(); hintergrund(t, [ba]); const d = place(mi, [BK.x, 0, BK.z], BK_RY, {}, 'smug', t); const u = since(t, Ws(2, 'kartoffel') - 0.5, 0.4); const hp = handVor(d, 1, 0.05); kart.visible = true; kart.position.copy(hp.clone().lerp(SW(STB, 0.1, TOP + 0.06, 0.3), ease(u)));
  const b = SW(STB, 0, 0, -0.75); place(ba, [b.x, 0, b.z], 0.18, {}, u > 0.6 ? 'shock' : 'neutral', t); ba.userData.setMouthOpen(u > 0.6 ? 0.7 : 0); ba.userData.head.rotation.set(u > 0.6 ? 0.25 : 0, 0, 0);
  const kp = SW(STB, 0.1, TOP + 0.06, 0.3); return { c: (() => { const c0 = SW(STB, -1.25, 2.05, 2.7), c1 = SW(STB, -1.18, 2.02, 2.5), tg = SW(STB, 0.1, 1.25, -0.45); return cam(c0.toArray(), c1.toArray(), tg.toArray(), tg.toArray(), k, 44, 4); })(), mode: MT,
    draw: x => { HUD.arrowLabel(x, s, 'KARTOFFEL 🥔', proj(kart.position), [300, 1150], since(t, Ws(2, 'kartoffel') - 0.2, 0.25)); bigLabel(x, '🥔 = 💶 ?', [540, 330], since(t, Ws(2, 'kartoffel'), 0.2), '#ff6a6a', 'rgba(14,16,24,0.88)', 64); } }; }];
// 3 Rückblende: Michael Tag 0 selbst, dann Schublade von oben mit Dating-App
const T_ALS = Ws(3, 'als') - 0.06;
SH[3] = [(k, t) => { hideAll(); HU.setInnen(true);
  if (t < T_ALS) { const u = clamp((t - S(3) + 0.04) / (T_ALS - S(3) + 0.04)); const d = place(miW, [-0.35, HU.FY, -4.2], 0.25, {}, 'neutral', t); d.userData.setStink(1.4); d.userData.head.rotation.set(0, Math.sin(t * 1.5) * 0.08, 0);
    return { c: faceCam(d, u, { d0: 2.5, d1: 2.2, sx: 0.25, ty: 0.0, tdy: -0.16, fov: 40 }), mode: NACHT_IN, draw: x => { HUD.badge(x, s, '⏪ VOR 5 TAGEN', 1, HUD.COL.lila); bigLabel(x, '🧔 MICHAEL · TAG 0', [540, 330], since(t, Ws(3, 'michael') - 0.15, 0.2), '#ffd43b'); } }; }
  const u = clamp((t - T_ALS) / (S(4) - 0.04 - T_ALS)); setSchub(0.75, 0.6, t); schubLicht.intensity = 0.2 + 0.1 * Math.sin(t * 20); schub.parent.updateMatrixWorld(true);
  phone.visible = true; phone.position.copy(wpos(schub, [0.02 + Math.sin(t * 70) * 0.003, -0.112, 0.08])); phone.rotation.set(-Math.PI / 2, 0, 0.25 + Math.sin(t * 60) * 0.02); phone.userData.glow.intensity = 0.2;
  const pc = wpos(schub, [0.02, -0.11, 0.08]);
  return { c: cam([pc.x + 0.05, pc.y + 1.05, pc.z + 0.2], [pc.x + 0.03, pc.y + 0.8, pc.z + 0.15], [pc.x - 0.02, pc.y, pc.z - 0.03], [pc.x - 0.01, pc.y, pc.z - 0.02], u, 44, 2), mode: NACHT_IN,
    draw: x => { HUD.badge(x, s, '⏪ VOR 5 TAGEN', 1, HUD.COL.lila); bigLabel(x, '📳 BRRRR', [540, 330], since(t, T_ALS + 0.1, 0.15), '#fff'); HUD.arrowLabel(x, s, 'DATING-APP 🔥', proj(pc), [760, 1560], since(t, Ws(3, 'handy') - 0.2, 0.25)); } }; }];
// 4 Ein Match mit Steffi.
SH[4] = [(k, t) => { hideAll(); HU.setInnen(true); const d = place(miW, [0.2, HU.FY, -3.8], -0.25, {}, 'shock', t); handsPhone(d); phone.userData.glow.intensity = 0.9;
  return { c: faceCam(d, k, { d0: 2.3, d1: 2.15, sx: 0.3, ty: 0.0, tdy: -0.15, fov: 40 }), mode: NACHT_IN, draw: x => { dim(0.4)(x); phoneMatch(x, since(t, S(4) - 0.05, 0.25), since(t, Ws(4, 'steffi') - 0.35, 0.6)); HUD.badge(x, s, '⏪ VOR 5 TAGEN', 1, HUD.COL.lila); } }; }];
// 5 Das Problem:
SH[5] = [(k, t) => { hideAll(); HU.setStrahlen(false); place(mi, [0, 0, 5.2], 0, {}, 'sad', t);
  return { c: cam([0.3, 1.5, 8.2], [0.9, 3.6, 10.6], [0, 1.1, 5.2], [0, 0.9, 4.8], k, 44, 10), mode: ABEND, draw: x => bigLabel(x, '⚠️ DAS PROBLEM', [540, 330], since(t, S(5), 0.2), '#ff6a6a') }; }];
// 6 seit fünf Jahren keinen Menschen / Date in neun Tagen
SH[6] = [(k, t) => { hideAll(); const d = place(mi, [0, 0, 5.2], 0.2, {}, 'angst', t); return { c: faceCam(d, k, { d0: 2.2, d1: 1.8, sx: -0.25, ty: 0.05, tdy: -0.12, fov: 38 }), mode: ABEND, draw: x => bigLabel(x, '👥 5 JAHRE KEIN MENSCH', [540, 330], since(t, Ws(6, 'menschen') - 0.4, 0.2), '#ffd43b') }; },
  (k, t) => { hideAll(); HU.setStrahlen(false); const d = place(mi, [0, 0, 5.2], 0.2, {}, 'shock', t); d.userData.arms.forEach((a, i) => a.rotation.set(-0.3, 0, (i ? -1 : 1) * 0.5)); d.updateMatrixWorld(true);
    return { c: cam([1.3, 1.4, 8.0], [1.0, 1.4, 7.4], [0, 1.2, 5.2], [0, 1.25, 5.2], k, 42, 6), mode: ABEND, draw: x => bigLabel(x, '📅 DATE IN 9 TAGEN', [540, 330], since(t, Ws(6, 'neun') - 0.2, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 58) }; }];
// 7–8 Ihr habt kommentiert: Geld. – Kommentar-Karte, Badge TAG 5, leerer Lederbeutel
const KOMM = t => x => { HUD.badge(x, s, 'TAG 5', since(t, S(7), 0.2), HUD.COL.gruen); HUD.comment(x, s, W, H, 'jonas.k_2011', 'GELD!! ohne geld kein friseur, kein anzug, nix 😂💸', since(t, S(7) + 0.05, 0.35), { likes: '5.214', tag: '· Folge 3', y: 300 }); };
SH[7] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'neutral', t); return { c: frontCam(d, k, { y: 1.55, d0: 2.8, d1: 2.6, sx: 0.2, ch: 1.6, fov: 42 }), mode: TAG, draw: KOMM(t) }; }];
SH[8] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'sad', t); const hp = handVor(d, 0); beutel.visible = true; beutel.position.copy(hp).add(V(0, -0.02, 0)); beutel.rotation.set(0.2, 0, Math.sin(t * 9) * 0.25);
  return { c: frontCam(d, k, { y: 1.3, d0: 2.3, d1: 2.15, sx: 0.15, ch: 1.5, fov: 42 }), mode: TAG, draw: x => { KOMM(t)(x); emoRise(x, proj(beutel.position.clone().add(V(0, 0.15, 0))), t, '🕸️', 56); bigLabel(x, '💶 GELD', [540, 1150], since(t, S(8) - 0.05, 0.15), '#ffd43b', 'rgba(14,16,24,0.85)', 66); } }; }];
// 9 Erster Plan: – Auslage an der Hütte
SH[9] = [(k, t) => { hideAll(); auslage.visible = true; const d = place(mi, [AUSL[0] + 0.2, 0, AUSL[2] - 0.75], 0.05, { present: true }, 'smug', t);
  return { c: cam([AUSL[0] + 0.9, 1.5, AUSL[2] + 2.6], [AUSL[0] + 0.8, 1.45, AUSL[2] + 2.4], [AUSL[0] + 0.15, 0.95, AUSL[2] - 0.2], [AUSL[0] + 0.15, 0.95, AUSL[2] - 0.2], k, 44, 4), mode: TAG, draw: x => bigLabel(x, '🌲 NATUR-PLAN', [540, 330], since(t, S(9), 0.2), '#ffd43b') }; }];
// 10 verkaufen, was der Wald hergibt. – Waren nah, Labels
SH[10] = [(k, t) => { hideAll(); auslage.visible = true; const d = place(mi, [AUSL[0] + 0.2, 0, AUSL[2] - 0.75], 0.05, { present: true }, 'grin', t); auslage.updateMatrixWorld(true); const A = (x, y, z) => auslage.localToWorld(V(x, y, z));
  const c0 = A(0.2, 0.55, 0.1); return { c: cam([c0.x + 0.35, c0.y + 0.75, c0.z + 1.55], [c0.x + 0.3, c0.y + 0.7, c0.z + 1.4], [c0.x, c0.y + 0.05, c0.z - 0.1], [c0.x, c0.y + 0.05, c0.z - 0.1], k, 44, 3), mode: TAG,
    draw: x => { const L = [['PILZE 🍄', A(-0.12, 0.65, -0.05), [250, 560]], ['HONIG 🍯', A(0.25, 0.62, 0.15), [560, 470]], ['WILD 🍖', A(0.75, 0.6, 0.1), [850, 600]], ['GÜNTHER AUS HOLZ 🦝', A(-0.18, 0.58, 0.25), [400, 1180]]]; L.forEach(([tx, p, at], i) => HUD.arrowLabel(x, s, tx, proj(p), at, since(t, S(10) + 0.1 + i * 0.25, 0.2))); bigLabel(x, '💰 VERKAUFEN', [540, 330], since(t, Ws(10, 'verkaufen') - 0.1, 0.2), '#3ddc84'); } }; }];
// 11 Er steht mit Pilzen, Honig, Wildfleisch und Holzfiguren auf dem Wochenmarkt. – Kamerafahrt über die Waren, dann Totale Markt
SH[11] = [(k, t) => { hideAll(); markt(); hintergrund(t); const d = amStand('smug', t); const c = SW(STM, 0, TOP + 0.1, 0.1);
    return { c: cam([c.x - 0.6, 1.65, c.z + 3.6], [c.x + 0.6, 1.65, c.z + 3.6], [c.x - 0.25, 1.15, c.z - 0.3], [c.x + 0.25, 1.15, c.z - 0.3], k, 44, 5), mode: MT,
      draw: x => { const L = [['PILZE 🍄', SW(STM, 0.75, TOP + 0.2, 0), [820, 560], 'pilzen'], ['HONIG 🍯', SW(STM, -0.15, TOP + 0.12, 0), [560, 470], 'honig'], ['WILD 🍖', SW(STM, -0.95, TOP + 0.15, 0.05), [250, 560], 'wildfleisch'], ['HOLZ-GÜNTHER 🦝', SW(STM, -0.4, TOP + 0.1, 0.25), [400, 1180], 'holzfiguren']]; L.forEach(([tx, p, at, w]) => HUD.arrowLabel(x, s, tx, proj(p), at, since(t, Ws(11, w) - 0.15, 0.2))); } }; },
  (k, t) => { hideAll(); markt(); hintergrund(t); amStand('grin', t); walkTo(oma, [-2.6, 0, 6.2], [-1.6, 0, 5.2], k, t); walkTo(tou, [2.4, 0, 6.8], [1.7, 0, 5.6], k, t); placeK(k1, [-8.5, 0, 3.8], 0.6, {}, 'neutral', t); placeK(k2, [-8.0, 0, 4.1], -0.4, {}, 'neutral', t); placeK(koch, [8.6, 0, 3.6], -0.9, {}, 'neutral', t);
    return { c: cam([1.8, 3.5, 12.4], [1.5, 3.3, 11.6], [0, 1.4, 0], [0, 1.4, 0.5], k, 48, 16), mode: MT, draw: x => bigLabel(x, '🏘️ WOCHENMARKT', [540, 330], since(t, Ws(11, 'wochenmarkt') - 0.3, 0.2), '#ffd43b') }; }];
// 12 Doch keiner kauft etwas. – Leute gehen vorbei, keiner schaut
SH[12] = [(k, t) => { hideAll(); markt(); hintergrund(t); const d = amStand('smug', t); d.userData.head.rotation.set(0, Math.sin(t * 2) * 0.3, 0); const kk = clamp((t - S(12) + 0.05) / (S(13) - S(12)));
  walkTo(oma, [-3.2, 0, 3.6], [2.8, 0, 3.5], kk, t); walkTo(p1, [3.4, 0, 4.4], [-2.6, 0, 4.5], kk, t); walkTo(tou, [-4.0, 0, 5.2], [1.6, 0, 5.1], kk * 0.9, t);
  return { c: standCam(k, { d: 6.4, y: 2.5, sx: 0.5, fov: 40, ty: 1.3 }), mode: MT, draw: x => bigLabel(x, '🦗 …', [540, 330], since(t, Ws(12, 'keiner') - 0.1, 0.2), '#fff') }; }];
// 13 Michael brüllt: – holt Luft, Keule hoch
SH[13] = [(k, t) => { hideAll(); markt(); hintergrund(t); STM.userData.keule.visible = false; const d = amStand('angst', t); const hp = armHoch(d, 1); keuleH.visible = true; keuleH.position.copy(hp).add(V(0, 0.08, 0)); keuleH.rotation.set(-1.2, 0, 0.3); d.userData.torso.rotation.x = -0.1 * k;
  return { c: faceCam(d, k, { d0: 2.6, d1: 2.4, sx: 0.3, ty: 0.15, tdy: -0.05, fov: 40 }), mode: MT, draw: x => bigLabel(x, '😤 TIEF LUFT HOLEN', [540, 330], since(t, S(13) + 0.05, 0.2), '#ffd43b') }; }];
// 14 Fleisch! – Mund weit offen, Schrei-Linien
SH[14] = [(k, t) => { hideAll(); markt(); hintergrund(t); STM.userData.keule.visible = false; const d = amStand('shock', t); d.userData.setMouthOpen(1); const hp = armHoch(d, 1); keuleH.visible = true; keuleH.position.copy(hp).add(V(Math.sin(t * 30) * 0.02, 0.08, 0)); keuleH.rotation.set(-1.2, 0, 0.3 + Math.sin(t * 25) * 0.1);
  const c = faceCam(d, k, { d0: 1.9, d1: 1.7, sx: 0.15, ty: 0.1, tdy: -0.05, fov: 40 }); c.pos.x += Math.sin(t * 47) * 0.02; c.pos.y += Math.sin(t * 53) * 0.015;
  return { c, mode: MT, draw: x => { shout(x, proj(head(d, 0.0)), t, S(14)); const sh = Math.sin(t * 60) * 6; bigLabel(x, '🍖 FLEISCH!!!', [540 + sh, 330], since(t, S(14) - 0.03, 0.12), '#ff6a6a', 'rgba(14,16,24,0.9)', 84); } }; }];
// 15 Die Leute rennen weg.
SH[15] = [(k, t) => { hideAll(); markt(); hintergrund(t, [p1, p2]); STM.userData.keule.visible = false; const d = amStand('shock', t); const hp = armHoch(d, 1); keuleH.visible = true; keuleH.position.copy(hp).add(V(0, 0.08, 0)); keuleH.rotation.set(-1.2, 0, 0.3);
  const u = clamp((t - S(15) + 0.2) / 1.3); const run = (dd, a, b, face = 'angst') => walkTo(dd, a, b, u, t, face, 1.0, 16);
  run(oma, [-0.7, 0, 3.6], [-1.6, 0, 8.4]); run(tou, [0.7, 0, 3.7], [1.7, 0, 8.6]); run(k1, [-0.2, 0, 4.2], [-0.7, 0, 9.0]); run(k2, [0.35, 0, 4.3], [0.8, 0, 9.2]); run(p1, [-1.5, 0, 4.6], [-3.0, 0, 8.0]); run(p2, [1.6, 0, 4.8], [3.1, 0, 8.2]);
  for (const dd of [oma, tou, k1, k2, p1, p2]) dd.userData.setMouthOpen(0.8);
  return { c: cam([0.3, 2.3, 11.6], [0.3, 2.5, 12.2], [0, 1.15, 3.6], [0, 1.15, 3.6], k, 48, 9), mode: MT, draw: x => bigLabel(x, '🏃💨 WEG HIER', [540, 330], since(t, Ws(15, 'rennen') - 0.2, 0.2), '#ffd43b') }; }];
// 16 Die Marktfrau gibt ihm einen Tipp: – Marktfrau kommt rüber
const MF_P = SW(STM, 1.5, 0, -0.35);
SH[16] = [(k, t) => { hideAll(); markt(); hintergrund(t, [mf]); const d = amStand('sad', t); d.userData.head.rotation.set(0, 0.5, 0); placeK(mf, [MF_P.x, 0, MF_P.z], -1.25, {}, 'neutral', t); mf.userData.laecheln(0.4); mf.userData.arms[1].rotation.set(-1.0, 0, -0.2); mf.userData.elbows[1].rotation.set(-1.4, 0.4, 0); mf.updateMatrixWorld(true);
  return { c: cam([MF_P.x - 0.55, 1.65, MF_P.z + 4.6], [MF_P.x - 0.6, 1.63, MF_P.z + 4.3], [MF_P.x - 0.75, 1.4, MF_P.z - 0.3], [MF_P.x - 0.75, 1.4, MF_P.z - 0.3], k, 42, 4), mode: MT,
    draw: x => { HUD.arrowLabel(x, s, 'MARKTFRAU 👵', proj(head(mf, 0.25)), [800, 560], since(t, Ws(16, 'marktfrau') - 0.2, 0.25)); bigLabel(x, '💡 TIPP', [540, 330], since(t, Ws(16, 'tipp') - 0.25, 0.2), '#ffd43b'); } }; }];
// 17 Lächeln. – Marktfrau lächelt breit (Nahaufnahme)
SH[17] = [(k, t) => { hideAll(); markt(); hintergrund(t, [mf]); amStand('neutral', t); const d = placeK(mf, [MF_P.x, 0, MF_P.z], -1.25, {}, 'neutral', t); mf.userData.laecheln(1.0); mf.userData.arms[1].rotation.set(-1.6, 0, -0.3); mf.userData.elbows[1].rotation.set(-1.8, 0.5, 0); mf.updateMatrixWorld(true);
  return { c: faceCam(d, k, { d0: 1.6, d1: 1.45, sx: 0.2, ty: 0.12, tdy: -0.06, fov: 36 }), mode: MT, draw: x => { flash(x, proj(head(d, -0.05)), t, 6, 150); bigLabel(x, '😁 LÄCHELN!', [540, 330], since(t, S(17) - 0.05, 0.15), '#3ddc84', 'rgba(14,16,24,0.88)', 70); } }; }];
// 18 Verbesserung Nummer eins: – Michael lächelt, weiße Zähne glitzern
SH[18] = [(k, t) => { hideAll(); markt(); hintergrund(t); const d = amStand('grin', t); d.userData.setMouthOpen(0.55);
  return { c: frontCam(d, k, { y: 1.45, d0: 3.4, d1: 3.1, sx: 0.25, ch: 1.6, fov: 40 }), mode: MT, draw: x => { flash(x, proj(head(d, -0.06)), t, 6, 110); bigLabel(x, '1️⃣ VERBESSERUNG', [540, 330], since(t, S(18), 0.2), '#3ddc84'); } }; }];
// 19 das Lächeln. – Nahaufnahme Lächeln + Stempel
SH[19] = [(k, t) => { hideAll(); markt(); hintergrund(t); const d = amStand('grin', t); d.userData.setMouthOpen(0.6);
  return { c: faceCam(d, k, { d0: 1.45, d1: 1.3, sx: 0.12, ty: 0.05, tdy: -0.08, fov: 34 }), mode: MT, draw: x => { flash(x, proj(head(d, -0.08)), t, 8, 90, '#ffffff'); HUD.fixStamp(x, s, W, H, 'LÄCHELN', clamp((t - S(19) + 0.05) / 1.0)); } }; }];
// 20 Eine Oma kauft den ganzen Honig. – Oma vorm Stand, drei Gläser in der Hand, Geld
SH[20] = [(k, t) => { hideAll(); markt(); hintergrund(t); const d = amStand('grin', t); d.userData.setMouthOpen(0.4); const o = vorStand(oma, 'neutral', t, -0.45); oma.userData.laecheln(0.8); const u = since(t, Ws(20, 'honig') - 0.4, 0.4);
  STM.userData.honig.visible = u < 0.5; if (u >= 0.5) { const hp = handVor(oma, 1, 0.1); glaeser.visible = true; glaeser.position.copy(hp).add(V(0, 0.0, 0.04)); glaeser.rotation.y = Math.PI; }
  return { c: cam([STEH.x + 0.9, 1.8, STEH.z + 5.0], [STEH.x + 0.85, 1.78, STEH.z + 4.7], [STEH.x - 0.1, 1.35, STEH.z + 0.6], [STEH.x - 0.1, 1.35, STEH.z + 0.6], k, 44, 4), mode: MT,
    draw: x => { HUD.arrowLabel(x, s, 'OMA 👵', proj(head(oma, 0.25)), [820, 560], since(t, Ws(20, 'oma') - 0.2, 0.25)); bigLabel(x, '🍯 ALLES!', [540, 330], since(t, Ws(20, 'ganzen') - 0.2, 0.2), '#ffd43b'); geldZaehler(x, t); } }; }];
// 21 Verbesserung Nummer zwei: – Michael hält einen Holz-Günther hoch
SH[21] = [(k, t) => { hideAll(); markt(); hintergrund(t); STM.userData.honig.visible = false; const d = amStand('smug', t); const hp = handVor(d, 1, 0.45); figurH.visible = true; figurH.position.copy(hp).add(V(0, 0.02, 0.02)); figurH.rotation.set(0, 0, 0);
  return { c: frontCam(d, k, { y: 1.4, d0: 3.2, d1: 2.95, sx: 0.3, ch: 1.55, fov: 42 }), mode: MT, draw: x => { flash(x, proj(figurH.position), t, 5, 90); bigLabel(x, '2️⃣ VERBESSERUNG', [540, 330], since(t, S(21), 0.2), '#3ddc84'); geldZaehler(x, t); } }; }];
// 22 die Holzfiguren. – Figuren nah + Stempel
SH[22] = [(k, t) => { hideAll(); markt(); hintergrund(t); STM.userData.honig.visible = false; amStand('smug', t); const c0 = SW(STM, -0.4, TOP + 0.08, 0.22);
  return { c: cam([c0.x + 0.25, c0.y + 0.55, c0.z + 1.45], [c0.x + 0.22, c0.y + 0.5, c0.z + 1.3], [c0.x, c0.y + 0.05, c0.z], [c0.x, c0.y + 0.05, c0.z], k, 40, 2), mode: MT, draw: x => { HUD.fixStamp(x, s, W, H, 'HOLZFIGUREN', clamp((t - S(22) + 0.05) / 1.0)); geldZaehler(x, t); } }; }];
// 23 Jede sieht aus wie Günther. – echter Günther sitzt zwischen den Figuren
SH[23] = [(k, t) => { hideAll(); markt(); hintergrund(t); STM.userData.honig.visible = false; amStand('smug', t); const gp = SW(STM, -0.15, TOP + 0.02, 0.28); place(gu, [gp.x, gp.y, gp.z], 0.15); gu.userData.head.rotation.set(0, Math.sin(t * 2) * 0.25, 0); gu.scale.setScalar(0.62);
  const c0 = SW(STM, -0.2, TOP + 0.16, 0.27); return { c: cam([c0.x + 0.1, c0.y + 0.3, c0.z + 2.1], [c0.x + 0.09, c0.y + 0.29, c0.z + 1.95], [c0.x, c0.y + 0.28, c0.z], [c0.x, c0.y + 0.28, c0.z], k, 42, 2), mode: MT,
    draw: x => { HUD.arrowLabel(x, s, 'DAS ORIGINAL 🦝', proj(wpos(gu.userData.head, [0, 0.1, 0])), [270, 900], since(t, Ws(23, 'günther') - 0.3, 0.25)); bigLabel(x, '🦝 = 🦝 = 🦝', [540, 330], since(t, Ws(23, 'aus') - 0.2, 0.2), '#ffd43b'); geldZaehler(x, t); } }; }];
// 24 Die Kinder lieben sie. – zwei Kinder mit Figuren, hüpfen
SH[24] = [(k, t) => { hideAll(); markt(); hintergrund(t); STM.userData.honig.visible = false; STM.userData.figuren.children.forEach((f, i) => f.visible = i > 2); const d = amStand('grin', t); d.userData.setMouthOpen(0.4);
  const hop = (dd, dx, ph) => { const b = KUNDE(dx); const y = Math.abs(Math.sin(t * 7 + ph)) * 0.12; placeK(dd, [b.x, y, b.z + 0.1], (dx > 0 ? -0.35 : 0.35), {}, 'grin', t); const hp = armHoch(dd, dx > 0 ? 0 : 1); return hp; };
  const h1 = hop(k1, -0.45, 0), h2 = hop(k2, 0.4, 1.3); figK1.visible = figK2.visible = true; figK1.position.copy(h1).add(V(0, 0.03, 0)); figK2.position.copy(h2).add(V(0, 0.03, 0)); k2.userData.laecheln?.(1);
  return { c: cam([STEH.x + 0.9, 1.25, STEH.z + 4.1], [STEH.x + 0.8, 1.22, STEH.z + 3.85], [STEH.x, 1.05, STEH.z + 1.6], [STEH.x, 1.05, STEH.z + 1.6], k, 44, 5), mode: MT,
    draw: x => { bigLabel(x, '😍 KINDER', [540, 330], since(t, Ws(24, 'kinder') - 0.2, 0.2), '#ff8ac8'); emoRise(x, proj(V(STEH.x, 1.4, STEH.z + 1.5)), t, '💖', 54, 3, 260); geldZaehler(x, t); } }; }];
// 25 Verbesserung Nummer drei: – Michael hebt den Pilzkorb
SH[25] = [(k, t) => { hideAll(); markt(); hintergrund(t); STM.userData.honig.visible = false; STM.userData.figuren.visible = false; STM.userData.korb.visible = false; const d = amStand('smug', t); const hp = handVor(d, 1, 0.25); korbH.visible = true; korbH.position.copy(hp).add(V(0, -0.2, 0.05)); korbH.rotation.set(0, 0, 0);
  return { c: frontCam(d, k, { y: 1.3, d0: 3.3, d1: 3.05, sx: 0.3, ch: 1.5, fov: 42 }), mode: MT, draw: x => { bigLabel(x, '3️⃣ VERBESSERUNG', [540, 330], since(t, S(25), 0.2), '#3ddc84'); geldZaehler(x, t); } }; }];
// 26 die Pilze. – Korb nah + Stempel
SH[26] = [(k, t) => { hideAll(); markt(); hintergrund(t); STM.userData.honig.visible = false; STM.userData.figuren.visible = false; amStand('smug', t); const c0 = SW(STM, 0.75, TOP + 0.12, 0);
  return { c: cam([c0.x - 0.15, c0.y + 0.75, c0.z + 1.25], [c0.x - 0.12, c0.y + 0.7, c0.z + 1.12], [c0.x, c0.y, c0.z], [c0.x, c0.y, c0.z], k, 40, 2), mode: MT, draw: x => { HUD.fixStamp(x, s, W, H, 'PILZE', clamp((t - S(26) + 0.05) / 1.0)); geldZaehler(x, t); } }; }];
// 27 Ein Koch kauft den ganzen Korb. – Koch nimmt den Korb, Daumen hoch
SH[27] = [(k, t) => { hideAll(); markt(); hintergrund(t); STM.userData.honig.visible = false; STM.userData.figuren.visible = false; const d = amStand('grin', t); const c = vorStand(koch, 'grin', t, 0.35); const u = since(t, Ws(27, 'korb') - 0.4, 0.3);
  STM.userData.korb.visible = u < 0.5; if (u >= 0.5) { const hp = handVor(koch, 0, 0.1); korbH.visible = true; korbH.position.copy(hp).add(V(0, -0.2, 0)); } const th = armHoch(koch, 1);
  return { c: cam([STEH.x - 0.5, 1.85, STEH.z + 6.2], [STEH.x - 0.48, 1.83, STEH.z + 5.9], [STEH.x + 0.1, 1.35, STEH.z + 0.55], [STEH.x + 0.1, 1.35, STEH.z + 0.55], k, 44, 4), mode: MT,
    draw: x => { HUD.arrowLabel(x, s, 'KOCH 👨‍🍳', proj(head(koch, 0.4)), [820, 560], since(t, Ws(27, 'koch') - 0.2, 0.25)); bigLabel(x, '🍄 GANZER KORB', [540, 330], since(t, Ws(27, 'ganzen') - 0.2, 0.2), '#ffd43b'); geldZaehler(x, t); } }; }];
// 28 Dann verkauft Günther heimlich Michaels Socken an einen Touristen. – Günther auf der Kiste, Socken hoch; Tourist fotografiert, zahlt
const GU_P = SW(STM, 1.55, 0, 0.75); const TOU_P = SW(STM, 2.45, 0, 1.45);
const perpCam = (k, dist, y, ty, f = 0.5) => { const m = GU_P.clone().lerp(TOU_P, f); const dv = TOU_P.clone().sub(GU_P).normalize(); let n = V(dv.z, 0, -dv.x); if (n.z < 0) n.negate(); const p0 = m.clone().addScaledVector(n, dist).setY(y), p1 = m.clone().addScaledVector(n, dist * 0.92).setY(y - 0.02); return cam(p0.toArray(), p1.toArray(), m.clone().setY(ty).toArray(), m.clone().setY(ty).toArray(), k, 42, 4); };
const sockenSzene = (t, k, face, zahlt) => { hideAll(); markt(); hintergrund(t); STM.userData.honig.visible = false; STM.userData.figuren.visible = false; STM.userData.korb.visible = false; const d = amStand('smug', t); d.rotation.y = -0.9; d.userData.head.rotation.set(0, -0.3, 0);   // Michael zählt abgewandt
  kisteG.visible = true; kisteG.position.set(GU_P.x, 0.21, GU_P.z); kisteG.rotation.y = 0.9; place(gu, [GU_P.x, 0.42, GU_P.z], 0.9); gu.scale.setScalar(1); gu.userData.arme.forEach((a, i) => a.rotation.set(-2.6 + Math.sin(t * 6 + i) * 0.1, 0, (i ? 1 : -1) * 0.3)); gu.updateMatrixWorld(true);
  const pa = wpos(gu.userData.arme[0], [0, -0.16, 0]), pb = wpos(gu.userData.arme[1], [0, -0.16, 0]); sock.visible = true; sock.position.copy(pa.clone().add(pb).multiplyScalar(0.5)).add(V(0, 0.02, 0)); sock.rotation.set(0, 0.9, 0);
  const tr = Math.atan2(GU_P.x - TOU_P.x, GU_P.z - TOU_P.z); placeK(tou, [TOU_P.x, 0, TOU_P.z], tr, {}, face, t); tou.userData.laecheln?.(); if (zahlt) { const hp = handVor(tou, 1, 0.2); fuenfer.visible = true; fuenfer.position.copy(hp).add(V(0, 0.02, 0)); fuenfer.rotation.set(0, tr, 0.2); } return d; };
SH[28] = [(k, t) => { sockenSzene(t, k, 'neutral', false); const c0 = GU_P.clone().lerp(TOU_P, 0.45);
    return { c: perpCam(k, 5.4, 1.7, 1.3, 0.5), mode: MT,
      draw: x => { HUD.arrowLabel(x, s, 'MICHAELS SOCKEN 🧦', proj(sock.position), [300, 560], since(t, Ws(28, 'socken') - 0.3, 0.25)); bigLabel(x, '🤫 HEIMLICH', [540, 330], since(t, Ws(28, 'heimlich') - 0.25, 0.2), '#ffd43b'); geldZaehler(x, t); } }; },
  (k, t) => { sockenSzene(t, k, 'grin', false); return { c: faceCam(tou, k, { d0: 2.6, d1: 2.4, sx: 0.25, ty: 0.12, tdy: -0.22, fov: 44 }), mode: MT,
      draw: x => { HUD.arrowLabel(x, s, 'TOURIST 📸', proj(head(tou, 0.3)), [780, 560], since(t, Ws(28, 'touristen') - 0.3, 0.25)); geldZaehler(x, t); } }; }];
// 29 Für fünf Euro. – Fünfer wechselt den Besitzer
SH[29] = [(k, t) => { sockenSzene(t, k, 'grin', true); const c0 = GU_P.clone().lerp(TOU_P, 0.5);
  return { c: perpCam(k, 4.0, 1.55, 1.2, 0.5), mode: MT, draw: x => { bigLabel(x, '🧦 = 5 €', [540, 330], since(t, Ws(29, 'euro') - 0.35, 0.2), '#3ddc84', 'rgba(14,16,24,0.88)', 70); flash(x, proj(fuenfer.position), t, 5, 80); geldZaehler(x, t); } }; }];
// 30–33 Vorher (Kartoffel) / Jetzt (60 €) – Wisch + Regler
SH[30] = [(k, t) => { hideAll(); return { c: VNC, mode: MT, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); HUD.badge(x, s, 'VORHER 🥔', 1, HUD.COL.rot); } }; }];
SH[31] = [(k, t) => { hideAll(); return { c: VNC, mode: MT, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); HUD.badge(x, s, 'VORHER 🥔', 1, HUD.COL.rot); bigLabel(x, '🥔 1 KARTOFFEL', [540, 330], since(t, Ws(31, 'kartoffel') - 0.3, 0.2), '#ff6a6a'); } }; }];
const wisch = (t, lab) => x => { const wk = clamp((t - S(32) + 0.05) / 0.4); x.drawImage(SNAP_VORHER, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(SNAP_NACHHER, 0, 0); x.restore(); if (wk < 1) { x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } }
  HUD.badge(x, s, wk < 0.5 ? 'VORHER 🥔' : 'JETZT 💶', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); if (wk >= 1) flash(x, [W * 0.5, H * 0.45], t, 7, 220);
  if (lab) { HUD.chadMeter(x, s, 40, 49, clamp((t - S(33) + 0.1) / 1.0), { y: 330, titel: 'STAND NACH TAG 5', links: 'WALDSCHRAT', rechts: 'GENTLEMAN', emos: ['🐻', '🌲', '🙂', '🎩'] }); bigLabel(x, '💶 60 €', [540, 1150], since(t, Ws(33, 'sechzig') - 0.3, 0.2), '#3ddc84', 'rgba(14,16,24,0.88)', 72); } };
SH[32] = [(k, t) => { hideAll(); return { c: NNC, mode: MT, draw: wisch(t, false) }; }];
SH[33] = [(k, t) => { hideAll(); return { c: NNC, mode: MT, draw: wisch(t, true) }; }];
// 34 Michael rechnet um: – kratzt sich am Kopf
SH[34] = [(k, t) => { hideAll(); markt(); hintergrund(t); STM.userData.honig.visible = false; STM.userData.korb.visible = false; STM.userData.figuren.children.forEach((f, i) => f.visible = i > 2); const d = amStand('neutral', t); const U = d.userData; U.arms[1].rotation.set(-2.6, 0, -0.75); U.elbows[1].rotation.set(-1.9 + Math.sin(t * 9) * 0.12, 0, 0); U.head.rotation.set(0.1, 0, 0.12); d.updateMatrixWorld(true); const hl = handVor(d, 0); beutel.visible = true; beutel.userData.setVoll(1); beutel.position.copy(hl).add(V(0, -0.02, 0));
  return { c: faceCam(d, k, { d0: 2.2, d1: 2.0, sx: 0.3, ty: 0.05, tdy: -0.12, fov: 40 }), mode: MT, draw: x => { bigLabel(x, '🧮 UMRECHNEN …', [540, 330], since(t, S(34) + 0.05, 0.2), '#ffd43b'); emoRise(x, proj(head(d, 0.35)), t, '❓', 50, 2, 120); } }; }];
// 35 Das sind zweihundert Eier. – Eier-Regen
SH[35] = [(k, t) => { hideAll(); markt(); hintergrund(t); STM.userData.honig.visible = false; STM.userData.korb.visible = false; STM.userData.figuren.children.forEach((f, i) => f.visible = i > 2); const d = amStand('grin', t); d.userData.setMouthOpen(0.5); const hl = handVor(d, 0, 0.3); beutel.visible = true; beutel.userData.setVoll(1); beutel.position.copy(hl).add(V(0, -0.02, 0));
  return { c: frontCam(d, k, { y: 1.35, d0: 3.0, d1: 2.8, sx: 0.25, ch: 1.55, fov: 42 }), mode: MT, draw: x => { emoRain(x, t, Ws(35, 'zweihundert') - 0.1); bigLabel(x, '60 € = 🥚 × 200', [540, 330], since(t, Ws(35, 'zweihundert') - 0.2, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 64); } }; }];
// 36 Nur trägt Michael immer noch eine Hose aus einem Kartoffelsack. – vor dem Stand, ganze Figur, Pfeil auf die Hose
SH[36] = [(k, t) => { hideAll(); markt(); hintergrund(t); const p = SW(STM, -1.9, 0, 1.0); const d = place(mi, [p.x, 0, p.z], 0.35, {}, 'sad', t); d.userData.head.rotation.set(0.35, 0, 0);
  const hp = wpos(d.userData.legs[0], [0.02, -0.25, 0.1]); return { c: frontCam(d, k, { y: 0.9, d0: 3.6, d1: 3.3, sx: 0.3, ch: 1.2, fov: 44 }), mode: MT,
    draw: x => { HUD.arrowLabel(x, s, 'KARTOFFELSACK 🥔', proj(hp), [780, 1180], since(t, Ws(36, 'hose') - 0.2, 0.25)); bigLabel(x, '👖 HOSE?!', [540, 330], since(t, Ws(36, 'kartoffelsack') - 0.4, 0.2), '#ff6a6a'); } }; }];
// 37 Und Steffi wartet seit fünf Tagen auf eine Antwort. – Handy in der Hand, Chat mit Steffi (ungelesen)
function steffiChat(x, k) { if (k <= 0) return; const a = ease(Math.min(1, k / 0.25)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, 780 + (1 - a) * 60);
  const PW = 560, PH = 880; x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 40; x.fillStyle = '#16161c'; x.beginPath(); x.roundRect(-PW / 2, -PH / 2, PW, PH, 64); x.fill(); x.shadowColor = 'transparent';
  x.save(); x.beginPath(); x.roundRect(-PW / 2 + 16, -PH / 2 + 16, PW - 32, PH - 32, 50); x.clip(); const X0 = -PW / 2 + 16, Y0 = -PH / 2 + 16, SW2 = PW - 32; x.fillStyle = '#f4eef2'; x.fillRect(X0, Y0, SW2, PH - 32);
  const g = x.createLinearGradient(0, Y0, 0, Y0 + 150); g.addColorStop(0, '#ff6a8a'); g.addColorStop(1, '#c8508a'); x.fillStyle = g; x.fillRect(X0, Y0, SW2, 150);
  x.save(); x.beginPath(); x.arc(X0 + 80, Y0 + 92, 40, 0, 7); x.clip(); x.drawImage(SNAP_STEFFI, SNAP_STEFFI.width * 0.3, SNAP_STEFFI.height * 0.2, SNAP_STEFFI.width * 0.4, SNAP_STEFFI.width * 0.4, X0 + 40, Y0 + 52, 80, 80); x.restore();
  HUD.txt(x, 'Steffi 🌲', X0 + 140, Y0 + 88, { px: 38 }); HUD.txt(x, 'Flammy · Match', X0 + 140, Y0 + 124, { px: 24, w: 'bold', col: '#ffe0ea' });
  const bub = (t, y, w) => { x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(X0 + 30, y, w, 88, 28); x.fill(); HUD.txt(x, t, X0 + 56, y + 56, { px: 30, w: 'bold', col: '#222' }); };
  bub('Hallo Michael 😊', Y0 + 200, 330); bub('Freu mich auf unser Date!', Y0 + 310, 440); bub('Alles gut bei dir? 🙈', Y0 + 420, 380);
  HUD.txt(x, 'vor 5 Tagen · keine Antwort', 0, Y0 + 560, { px: 26, w: 'bold', col: '#9a8a94', align: 'center' });
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(X0 + 24, Y0 + PH - 32 - 96, SW2 - 48, 70, 35); x.fill(); HUD.txt(x, 'Nachricht …', X0 + 56, Y0 + PH - 32 - 50, { px: 28, w: 'bold', col: '#b8b0b4' });
  x.restore(); x.restore(); }
SH[37] = [(k, t) => { hideAll(); markt(); hintergrund(t); const d = amStand('angst', t); handsPhone(d); phone.userData.glow.intensity = 0; phoneScreen('chat');
  return { c: faceCam(d, k, { d0: 2.3, d1: 2.15, sx: 0.3, ty: 0.0, tdy: -0.15, fov: 40 }), mode: MT, draw: x => { dim(0.35)(x); steffiChat(x, since(t, S(37) - 0.05, 0.25)); bigLabel(x, '💬 5 TAGE KEINE ANTWORT', [540, 250], since(t, Ws(37, 'tagen') - 0.3, 0.2), '#ff8ac8', 'rgba(14,16,24,0.88)', 50); } }; }];
// 38–40 Abstimmung MALL / HANDY vor Karo ohne Welt (38: A hell, 39: B hell, 40: beide)
const vL = makeMichael(ST4, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false }), vR = makeMichael(ST4, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false }); const VS = voteSet(vL, vR, ['#e0484a', '#2f8fe0']); [vL, vR].forEach(v => { v.userData.setBartGlanz(1); v.userData.setStink(0); });
VS.g.add(tuete); const vphone = phone.clone(true); vphone.scale.setScalar(2.2); VS.g.add(vphone);
const VOPTS = [{ wort: 'MALL', zeile: 'Erstes Mal in die Stadt.' }, { wort: 'HANDY', zeile: 'Steffi endlich schreiben.' }];
const voteF = (p0, p1, modeOf) => (k, t) => { hideAll(); HU.root.visible = false; MK.root.visible = false; VS.g.updateMatrixWorld(true); [vL, vR].forEach((d, i) => { d.userData.setStink(0); d.userData.update(t + i); }); const [mode, t0] = modeOf(t);
  const aL = mode === 1 ? since(t, t0, 0.2) : 0, aR = mode === 0 ? since(t, t0, 0.2) : 0; vL.scale.setScalar(mode === 0 ? 1.05 : 1); vR.scale.setScalar(mode === 1 ? 1.05 : 1); vL.userData.setFace(mode === 1 ? 'neutral' : 'grin'); vR.userData.setFace(mode === 0 ? 'neutral' : 'grin');
  pose(vL, {}); vL.userData.arms[0].rotation.set(-1.25, 0, 0.3); vL.userData.elbows[0].rotation.set(-0.5, 0, 0); vL.updateMatrixWorld(true); tuete.position.copy(VS.g.worldToLocal(wpos(vL.userData.hands[0], [0, -0.08, 0.04]))); tuete.rotation.set(0, 0.2, Math.sin(t * 3) * 0.1); vphone.visible = true; tuete.visible = true;
  pose(vR, {}); vR.userData.arms[1].rotation.set(-2.2, 0, -0.45); vR.userData.elbows[1].rotation.set(-0.6, 0, 0); vR.updateMatrixWorld(true); vphone.position.copy(VS.g.worldToLocal(wpos(vR.userData.hands[1], [0, -0.1, 0.03]))); vphone.rotation.set(0, -0.22, Math.sin(t * 8) * 0.15);
  return { c: cam(p0, p1, [-300, 1.1, 0], [-300, 1.1, 0], k, 33, 3), mode: STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, titel: 'ABSTIMMUNG', unter: 'MICHAEL MACHT, WAS IHR WÄHLT →' }); VSD(0, aL)(x); VSD(1, aR)(x); } }; };
SH[38] = [voteF([-300, 2.0, 8.4], [-300, 2.0, 8.1], () => [0, S(38) - 0.04])];
SH[39] = [voteF([-300, 2.0, 8.1], [-300, 2.0, 7.8], () => [1, S(39) - 0.04])];
SH[40] = [voteF([-300, 2.0, 7.8], [-300, 2.0, 7.5], () => [2, 0])];

K.finish(SH, { KEY: { michael: 'gelb', bäcker: 'gelb', brötchen: 'gelb', kartoffel: 'rot', tagen: 'gelb', fünf: 'gelb', '5': 'gelb', handy: 'lila', match: 'pink', steffi: 'pink', problem: 'rot', menschen: 'rot', date: 'pink', '9': 'gelb', neun: 'gelb',
    kommentiert: 'gelb', geld: 'gruen', plan: 'gelb', erster: 'gelb', verkaufen: 'gruen', wald: 'gruen', pilzen: 'gelb', honig: 'gelb', wildfleisch: 'rot', holzfiguren: 'gelb', wochenmarkt: 'blau', keiner: 'rot', brüllt: 'rot', fleisch: 'rot', rennen: 'rot', weg: 'rot',
    marktfrau: 'gelb', tipp: 'gelb', lächeln: 'gruen', verbesserung: 'gruen', '1': 'gruen', '2': 'gruen', '3': 'gruen', oma: 'gelb', ganzen: 'gelb', günther: 'gelb', kinder: 'pink', lieben: 'pink', pilze: 'gelb', koch: 'gelb', korb: 'gelb', heimlich: 'lila', socken: 'rot', touristen: 'gelb',
    euro: 'gruen', vorher: 'rot', jetzt: 'gruen', '60': 'gruen', sechzig: 'gruen', rechnet: 'gelb', '200': 'gelb', eier: 'gelb', hose: 'rot', kartoffelsack: 'rot', antwort: 'pink', mall: 'rot', schreiben: 'blau', wort: 'gelb' },
  NUM: { neun: '9', fünf: '5', sechzig: '60', zweihundert: '200', eins: '1', zwei: '2', drei: '3' }, CAPY: { 38: 0.33, 39: 0.33, 40: 0.33 } });
