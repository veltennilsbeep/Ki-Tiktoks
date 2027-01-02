// Staffel 3 „Michael, der Waldmann“ – Folge 9 (Tag 9): BAUMARKT (Gewinner Abstimmung 5, Vorlauf → Option A). Skript f9/SKRIPT.md, Timing f9/plan/timeline.json (29 Sätze, 62,9 s).
// Stand vorher (nach F8): rot kariertes Holzfällerhemd, Jeans, Sneaker, kurzer Seitenscheitel, gestutzter Vollbart, weiße Zähne, Handy geladen, kein Geld.
// Ergebnis: echtes Klo mit Spülung im Klo-Häuschen, Dusche mit Solar-Boiler, Hütte Schwedenrot mit weißen Fenstern, grüner Tür, Blumenkästen + Lichterkette (src/reno.js, gilt ab jetzt dauerhaft).
// Orte: Plumpsklo (Hook), Hütte innen (Schublade/Bankkarte), WERKHOF Baumarkt (src/baumarkt.js, x = 1200), Klo/Dusche/Hütte nach dem Umbau, Feuerstelle, Abstimmungs-Studio (x = −300).
// Hinweis: erzeugt aus src/video_f9.tpl.js (Bausteine aus video_f5.js + video_f8.tpl.js) → python3 f9/baue_js.py
import { initSerie3 } from './serie3.js';
import { MICHAEL_TAG0 } from './figuren.js';
import { stump } from './huette.js';
import { buildBaumarkt, BAUM_L, einkaufswagen, toilette, farbeimer } from './baumarkt.js';
import { renoHuette, guentherFarbe } from './reno.js';
import { westeAus } from './fell.js';
import { karoTex } from './mall.js';
const K = await initSerie3(9);
const { THREE, E, W, H, s, V, ease, clamp, HU, HL, person, prop, onHide, hideAll, place, proj, wpos, cam, S, Ws, since, head, dim, bigLabel, voteSet, VSD, STUDIO, HUD, M, box, cyl, sphere, makeMichael, makeSteffi, makeGuenther, pose } = K;

// ---------- Licht ----------
const TAG = HL.TAG, ABEND = HL.ABEND, BL = BAUM_L.HALLE;
const NACHT_IN = { ...HL.NACHT, hemi: [0x6a78c0, 0x2a2430, 1.0], exp: 1.25, fogD: 0.004, vig: 0.3 };
const INNEN_L = { ...HL.INNEN, exp: 1.22, hemi: [0xfff0dc, 0x8a6a48, 1.2], fill: 0.5, vig: 0.2 };
const KLO_L = { ...HL.TAG, hemi: [0xdce8ff, 0x5a4a38, 1.15], fill: 0.45, exp: 1.18 };   // in das Klo-Häuschen hinein (heller)

// ---------- Welt ----------
const BM = buildBaumarkt(E); BM.root.visible = false;
const baumarkt = () => { HU.root.visible = false; BM.root.visible = true; };
const B = (x, y, z) => BM.W(x, y, z);
const R = renoHuette(HU, E);

// ---------- Figuren ----------
const ST5 = { ...MICHAEL_TAG0, stink: 0, fliegen: 0, dreck: 0, haarFett: 0, bauchhaare: 0, rueckenhaare: 0 };
const VST6 = { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false, haare: 'scheitel', bartKurz: 1 };
// Outfit wie nach Folge 7/8: Jeans, rot kariertes Holzfällerhemd, Sneaker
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
const guFarbe = guentherFarbe(gu);

// ---------- Requisiten ----------
const M2 = (c, o = {}) => M({ color: c, ...o });
const ZEITUNG = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 360; const x = c.getContext('2d'); x.fillStyle = '#efeae0'; x.fillRect(0, 0, 512, 360); x.fillStyle = '#1a1a1a'; x.font = 'bold 54px Poppins'; x.textAlign = 'center'; x.fillText('WALD-ZEITUNG', 256, 62); x.fillRect(20, 78, 472, 4);
  x.font = 'bold 34px Poppins'; x.fillText('WASCHBÄR KNACKT', 256, 128); x.fillText('MÜLLTONNE', 256, 166); x.fillStyle = '#8a8a86'; x.fillRect(30, 190, 200, 140); for (let i = 0; i < 9; i++) { x.fillStyle = '#6a6a66'; x.fillRect(250, 196 + i * 15, 220 - (i % 3) * 20, 6); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group(); const pm = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide });
  const a = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.24), pm); a.position.x = -0.17; a.rotation.y = 0.35; const b = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.24), pm); b.position.x = 0.17; b.rotation.y = -0.35; const pa = new THREE.Group(); pa.add(a); a.position.z = 0.03; const pb = new THREE.Group(); pb.add(b); b.position.z = 0.03; g.add(pa, pb); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
E.scene.add(ZEITUNG); prop(ZEITUNG);
const KARTE = (() => { const c = document.createElement('canvas'); c.width = 340; c.height = 214; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 340, 214); g.addColorStop(0, '#1e4a9a'); g.addColorStop(1, '#0e2a5a'); x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, 340, 214, 18); x.fill();
  x.fillStyle = '#d8b850'; x.beginPath(); x.roundRect(36, 70, 54, 42, 8); x.fill(); x.strokeStyle = '#9a7a30'; x.lineWidth = 2; x.strokeRect(48, 76, 30, 30); x.fillStyle = '#fff'; x.font = 'bold 26px Poppins'; x.fillText('GIROKARTE', 36, 46); x.font = 'bold 22px Poppins'; x.fillText('MICHAEL W.', 36, 180); x.font = '18px Poppins'; x.fillText('gültig bis 03/22', 200, 150);
  x.fillStyle = 'rgba(255,255,255,0.12)'; x.beginPath(); x.arc(300, 30, 110, 0, 7); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = box(0.0856, 0.0015, 0.054, [M2(0x1e3a7a), M2(0x1e3a7a), new THREE.MeshStandardMaterial({ map: t, roughness: 0.35, metalness: 0.2 }), M2(0x1e3a7a), M2(0x1e3a7a), M2(0x1e3a7a)], 0, 0, 0); m.castShadow = true; const g2 = new THREE.Group(); g2.add(m); return g2; })();
E.scene.add(KARTE); prop(KARTE);
const LOEFFEL = (() => { const g = new THREE.Group(); const sm = M2(0xd8dce0, { metalness: 0.95, roughness: 0.18 }); const st = box(0.012, 0.004, 0.13, sm, 0, 0, -0.07, 0.002); g.add(st); const b2 = sphere(0.022, sm, 0, 0, 0.02, 14); b2.scale.set(0.8, 0.25, 1.15); g.add(b2); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
E.scene.add(LOEFFEL); prop(LOEFFEL);
const WAGEN = einkaufswagen(); E.scene.add(WAGEN); prop(WAGEN); const WKLO = toilette(); WKLO.scale.setScalar(0.62); WAGEN.add(WKLO); WKLO.position.set(0.05, 0.52, 0); WKLO.rotation.y = Math.PI / 2;
const WEIMER = [0xc8342a, 0xf4f0e6].map((c, i) => { const e = farbeimer(c, 0.9); WAGEN.add(e); e.position.set(-0.3, 0.52, i ? 0.13 : -0.13); return e; });
const EIMER = [farbeimer(0xc8342a, 1.0), farbeimer(0xf4f0e6, 1.0), farbeimer(0xc8342a, 1.0)]; EIMER.forEach(e => { E.scene.add(e); prop(e); });
const PINSEL = (() => { const g = new THREE.Group(); g.add(cyl(0.008, 0.01, 0.16, M2(0xc89a5a, { roughness: 0.6 }), 0, 0.08, 0, 8)); g.add(box(0.05, 0.02, 0.014, M2(0x8a8e92, { metalness: 0.8 }), 0, 0.17, 0)); const b = box(0.05, 0.05, 0.016, M2(0xc8342a, { roughness: 0.9 }), 0, 0.2, 0); g.add(b); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
E.scene.add(PINSEL); prop(PINSEL);
const ROLLE = (() => { const g = new THREE.Group(); const st2 = M2(0xb8bcc2, { metalness: 0.9, roughness: 0.3 }); g.add(cyl(0.013, 0.013, 0.3, M2(0xf07a1a, { roughness: 0.5 }), 0, 0.15, 0, 8)); g.add(cyl(0.004, 0.004, 0.14, st2, 0, 0.36, 0, 6)); const r2 = cyl(0.035, 0.035, 0.2, M2(0xc8342a, { roughness: 1 }), 0.0, 0.44, 0, 14); r2.rotation.z = Math.PI / 2; g.add(r2); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
E.scene.add(ROLLE); prop(ROLLE);
const handtuch = box(0.34, 0.5, 0.02, M2(0x4a8ac8, { roughness: 1 }), 0, 0, 0, 0.01); E.scene.add(handtuch); prop(handtuch);
// Abstimmungs-Requisiten: Sprechblase (REDEN) + Parfumflasche (DUFT)
const blase = (() => { const g = new THREE.Group(); g.add(box(0.36, 0.24, 0.06, M2(0xffffff, { roughness: 0.4 }), 0, 0, 0, 0.06)); const sp = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 8), M2(0xffffff, { roughness: 0.4 })); sp.position.set(-0.1, -0.14, 0); sp.rotation.z = 0.5; g.add(sp); for (let i = 0; i < 3; i++) g.add(sphere(0.025, M2(0x8a4ad8), -0.09 + i * 0.09, 0, 0.035, 10)); return g; })();
const flasche = (() => { const g = new THREE.Group(); g.add(cyl(0.07, 0.07, 0.16, new THREE.MeshStandardMaterial({ color: 0x9ad8c8, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.75 }), 0, 0, 0, 20)); g.add(cyl(0.05, 0.05, 0.13, M2(0x3a9a5a, { roughness: 0.3, emissive: 0x1a4a2a, emissiveIntensity: 0.3 }), 0, -0.01, 0, 16)); g.add(cyl(0.025, 0.025, 0.04, M2(0xd8b850, { metalness: 0.9, roughness: 0.2 }), 0, 0.1, 0, 14)); g.add(sphere(0.035, M2(0x2a2a2e, { roughness: 0.4 }), 0, 0.145, 0, 12)); const bl = sphere(0.04, M2(0x3a7a32), 0.03, 0.0, 0.066, 8); bl.scale.set(1, 1.6, 0.2); g.add(bl); return g; })();
// Handy + Kommode mit Schublade (wie Folge 0–8)
{{phone}}
onHide.push(() => { HU.root.visible = true; BM.root.visible = false; BM.tuer(0); HU.huehner.forEach((h, i) => { h.visible = true; h.position.copy(HUEHN0[i][0]); h.rotation.y = HUEHN0[i][1]; }); HU.ziege.position.copy(ZIEGE0[0]); HU.ziege.rotation.y = ZIEGE0[1];
  setSchub(0); schubLicht.intensity = 0; phone.userData.glow.intensity = 0; hocker.visible = false; SOCKEL.visible = false; phoneScreen('dating'); phone.scale.setScalar(1);
  R.set(false); R.licht(0); R.strudel(false); HU.kloTuer.rotation.y = 0; if (R.vorhang) { R.vorhang.scale.set(1, 1, 1); R.vorhang.position.x = 0; } guFarbe(0); LOEFFEL.scale.setScalar(1);
  for (const d of [mi]) { const U = d.userData; U.head.rotation.set(0, 0, 0); U.setMouthOpen(0); U.setStink(0); }
  gu.userData.setPose('sitz'); gu.userData.head.rotation.set(0, 0, 0); gu.userData.arme.forEach((a, i) => a.rotation.set(-0.7, 0, (i ? 1 : -1) * 0.15)); gu.userData.body.position.set(0, 0, 0); gu.userData.body.rotation.set(0, 0, 0); gu.userData.body.scale.set(1, 1, 1); });
const HUEHN0 = HU.huehner.map(h => [h.position.clone(), h.rotation.y]); const ZIEGE0 = [HU.ziege.position.clone(), HU.ziege.rotation.y];
const kloLicht = new THREE.PointLight(0xfff0dc, 0, 3.5, 1.5); HU.klo.add(kloLicht); kloLicht.position.set(0, 1.8, 0.4); onHide.push(() => { kloLicht.intensity = 0; });
const neu = () => { R.set(true); R.licht(0.6); };   // Hütte nach dem Umbau
// Feuerstelle (Sitz auf dem Baumstumpf wie Folge 4–8)
const SITZ = [-4.05, 0, 3.75], SITZ_RY = 0.1; const hocker = stump(0.24, 0.42, SITZ[0], 0, SITZ[2] - 0.08); E.scene.add(hocker); prop(hocker);
const amFeuer = (d, face, t, feuer = true) => { hocker.visible = true; HU.setFeuer(feuer); return place(d, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, face, t); };
const SOCKEL = stump(0.2, 0.8, SITZ[0] + 0.34, 0, SITZ[2] - 0.55); E.scene.add(SOCKEL); prop(SOCKEL);

{{helpers}}
const guen = (p, ry, sc = 0.75) => { place(gu, [p.x, p.y, p.z], ry); gu.scale.setScalar(sc); gu.updateMatrixWorld(true); return gu; };
const guKlotz = (sc = 0.72) => { SOCKEL.visible = true; return guen(V(SITZ[0] + 0.34, 0.82, SITZ[2] - 0.55), 0.2, sc); };
const fwd = (d, dd = 1) => V(Math.sin(d.rotation.y) * dd, 0, Math.cos(d.rotation.y) * dd);
const rgt = (d, dd = 1) => V(Math.cos(d.rotation.y) * dd, 0, -Math.sin(d.rotation.y) * dd);
// Klo-Häuschen: lokale Punkte → Welt (vorne = +z lokal)
const KL = HU.KLO, KRY = -0.4; const KW = (x, y, z) => { HU.klo.updateMatrixWorld(true); return HU.klo.localToWorld(V(x, y, z)); };
const DW = (x, y, z) => { HU.dusche.updateMatrixWorld(true); return HU.dusche.localToWorld(V(x, y, z)); }; const DRY = 0.35;
const zeitungVor = (g, t) => { const U = g.userData; U.arme.forEach((a, i) => a.rotation.set(-1.05, 0, (i ? 1 : -1) * 0.5)); g.updateMatrixWorld(true); const p = wpos(U.head, [0, -0.3, 0.2]); ZEITUNG.visible = true; ZEITUNG.position.copy(p); ZEITUNG.rotation.set(-0.15, g.rotation.y, 0); ZEITUNG.scale.setScalar(g.scale.x / 0.75 * 0.75); ZEITUNG.rotateX(Math.sin(t * 2) * 0.03); };
const pfoteHoch = (g) => { const U = g.userData; U.arme[1].rotation.set(-2.7, 0, 0.4); g.updateMatrixWorld(true); return wpos(U.arme[1], [0, -0.13, 0]); };
function hopsen(d, t) { d.position.y += Math.abs(Math.sin(t * 9)) * 0.06; const U = d.userData; U.legs?.forEach((l, i) => l.rotation.set(0, 0, (i ? 1 : -1) * -0.08)); d.updateMatrixWorld(true); }
function bankKarte(x, k) { if (k <= 0) return; const a = ease(Math.min(1, k)); x.save(); x.scale(s, s); x.globalAlpha = a; x.translate(540, 1040 + (1 - a) * 50); x.scale(0.72 + 0.08 * a, 0.72 + 0.08 * a);
  HUD.panel(x, -380, -250, 760, 500, 40, 'rgba(255,255,255,0.96)'); x.fillStyle = '#1e4a9a'; x.beginPath(); x.roundRect(-380, -250, 760, 110, [40, 40, 0, 0]); x.fill();
  HUD.txt(x, '🏦 KONTO · MICHAEL W.', 0, -180, { px: 40, align: 'center', col: '#ffffff' }); HUD.txt(x, 'Letzter Eingang:', -320, -70, { px: 34, align: 'left', col: '#555a66' }); HUD.txt(x, 'Gehalt März 2022', -320, -20, { px: 44, align: 'left', col: '#1a1a22' });
  HUD.txt(x, '+ 3.480,00 €', 320, 80, { px: 76, align: 'right', col: '#1f9a4a' }); x.fillStyle = '#e4e6ea'; x.fillRect(-320, 130, 640, 3); HUD.txt(x, 'Ausgaben seit 2022: 0,00 € 🌲', 0, 195, { px: 34, align: 'center', col: '#555a66' }); x.restore(); }

// ---------- Schnappschüsse ----------
const snap = (setup, c, mode) => { hideAll(); setup(); if (typeof c === 'function') c = c(); const m = E.setMode('day', mode); E.render(c, m); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(E.renderer.domElement, 0, 0); return cv; };
const SNAP_STEFFI = snap(() => { place(st, [-6.5, 0, 7.2], 0.3); st.userData.laecheln(0.6); }, { pos: V(-6.3, 1.62, 8.6), target: V(-6.45, 1.56, 7.2), fov: 34, shadow: 3 }, TAG);
const VNC = { pos: V(2.2, 1.75, 9.6), target: V(0.2, 1.75, -1.5), fov: 46, shadow: 12 };   // Vorher/Nachher: Hütte von vorne
const VNM = [0.6, 0, 4.6];
const SNAP_VORHER = snap(() => { const d = place(mi, VNM, -0.15, {}, 'sad', 0.4); }, VNC, TAG);
const SNAP_NACHHER = snap(() => { neu(); R.licht(1); const d = place(mi, VNM, -0.15, {}, 'grin', 0.4); d.userData.setMouthOpen(0.35); armHoch(d, 1); }, VNC, TAG);
{{phonematch}}
const SH = [];
// 0 Das ist Michael. – vor dem Plumpsklo, tritt von einem Bein aufs andere
const MK0 = () => KW(0.95, 0, 1.15);   // Michael rechts neben der Klotür
SH[0] = [(k, t) => { hideAll(); const p = MK0(); const d = place(mi, [p.x, 0, p.z], KRY - 0.9, {}, 'angst', t); hopsen(d, t);
  return { c: cam(KW(0.9, 1.5, 4.8).toArray(), KW(0.95, 1.45, 4.2).toArray(), KW(0.75, 1.25, 1.0).toArray(), KW(0.8, 1.25, 1.1).toArray(), k, 44, 6), mode: TAG, draw: x => { bigLabel(x, '🧔 MICHAEL', [540, 330], since(t, 0.1, 0.2)); } }; }];
// 1 Michael muss dringend aufs Klo. – Nahaufnahme, hüpft, klopft
SH[1] = [(k, t) => { hideAll(); const p = MK0(); const d = place(mi, [p.x, 0, p.z], KRY - 0.9, {}, 'angst', t); hopsen(d, t); const U = d.userData; U.arms[1].rotation.set(-1.4, 0, -0.9 + Math.sin(t * 14) * 0.15); U.elbows[1].rotation.set(-1.2, 0, 0); d.updateMatrixWorld(true);
  return { c: faceCam(d, k, { d0: 2.8, d1: 2.4, sx: -0.35, ty: 0.0, tdy: -0.25, fov: 42 }), mode: TAG, draw: x => { bigLabel(x, '🚽 DRINGEND!!', [540, 330], since(t, Ws(1, 'klo') - 0.4, 0.15), '#ff6a6a'); HUD.badge(x, s, '💦 SEIT 1 STUNDE', since(t, S(1) + 0.3, 0.2), HUD.COL.blau); } }; }];
// 2 Aber im Plumpsklo sitzt Günther und liest Zeitung. – Tür geht auf, Günther auf dem Sitz mit der Wald-Zeitung
SH[2] = [(k, t) => { hideAll(); kloLicht.intensity = 1.3; const u = clamp((t - S(2)) / 0.5); HU.kloTuer.rotation.y = -1.7 * ease(u); const gp = KW(0, 0.56, -0.32); const g = guen(gp, KRY, 0.7); zeitungVor(g, t); gu.userData.head.rotation.set(0.15, 0, 0);
    const p = MK0(); const d = place(mi, [p.x, 0, p.z], KRY - 1.3, {}, 'shock', t);
    return { c: cam(KW(0.1, 1.2, 2.9).toArray(), KW(0.05, 1.15, 2.5).toArray(), KW(0, 0.85, -0.2).toArray(), KW(0, 0.85, -0.2).toArray(), k, 46, 4), mode: KLO_L, draw: x => { bigLabel(x, '📰 BESETZT', [540, 330], since(t, Ws(2, 'günther') - 0.2, 0.2), '#ffd43b'); HUD.arrowLabel(x, s, 'GÜNTHER 🦝', proj(wpos(gu.userData.head, [0, 0.15, 0])), [300, 620], since(t, Ws(2, 'zeitung') - 0.3, 0.25)); } }; }];
// 3 Rückblende: Michael Tag 0 selbst, dann Schublade von oben mit Dating-App
const T_ALS = Ws(3, 'als') - 0.06;
SH[3] = [(k, t) => { hideAll(); HU.setInnen(true);
  if (t < T_ALS) { const u = clamp((t - S(3) + 0.04) / (T_ALS - S(3) + 0.04)); const d = place(miW, [-0.35, HU.FY, -4.2], 0.25, {}, 'neutral', t); d.userData.setStink(1.4); d.userData.head.rotation.set(0, Math.sin(t * 1.5) * 0.08, 0);
    return { c: faceCam(d, u, { d0: 2.5, d1: 2.2, sx: 0.25, ty: 0.0, tdy: -0.16, fov: 40 }), mode: NACHT_IN, draw: x => { HUD.badge(x, s, '⏪ VOR 9 TAGEN', 1, HUD.COL.lila); bigLabel(x, '🧔 MICHAEL · TAG 0', [540, 330], since(t, Ws(3, 'michael') - 0.15, 0.2), '#ffd43b'); } }; }
  const u = clamp((t - T_ALS) / (S(4) - 0.04 - T_ALS)); setSchub(0.75, 0.6, t); schubLicht.intensity = 0.2 + 0.1 * Math.sin(t * 20); schub.parent.updateMatrixWorld(true);
  phone.visible = true; phone.position.copy(wpos(schub, [0.02 + Math.sin(t * 70) * 0.003, -0.112, 0.08])); phone.rotation.set(-Math.PI / 2, 0, 0.25 + Math.sin(t * 60) * 0.02); phone.userData.glow.intensity = 0.2;
  const pc = wpos(schub, [0.02, -0.11, 0.08]);
  return { c: cam([pc.x + 0.05, pc.y + 1.05, pc.z + 0.2], [pc.x + 0.03, pc.y + 0.8, pc.z + 0.15], [pc.x - 0.02, pc.y, pc.z - 0.03], [pc.x - 0.01, pc.y, pc.z - 0.02], u, 44, 2), mode: NACHT_IN,
    draw: x => { HUD.badge(x, s, '⏪ VOR 9 TAGEN', 1, HUD.COL.lila); bigLabel(x, '📳 BRRRR', [540, 330], since(t, T_ALS + 0.1, 0.15), '#fff'); HUD.arrowLabel(x, s, 'DATING-APP 🔥', proj(pc), [760, 1560], since(t, Ws(3, 'handy') - 0.2, 0.25)); } }; }];
// 4 Ein Match mit Steffi.
SH[4] = [(k, t) => { hideAll(); HU.setInnen(true); const d = place(miW, [0.2, HU.FY, -3.8], -0.25, {}, 'shock', t); handsPhone(d); phone.userData.glow.intensity = 0.9;
  return { c: faceCam(d, k, { d0: 2.3, d1: 2.15, sx: 0.3, ty: 0.0, tdy: -0.15, fov: 40 }), mode: NACHT_IN, draw: x => { dim(0.4)(x); phoneMatch(x, since(t, S(4) - 0.05, 0.25), since(t, Ws(4, 'steffi') - 0.35, 0.6)); HUD.badge(x, s, '⏪ VOR 9 TAGEN', 1, HUD.COL.lila); } }; }];
// 5 Das Problem: … seit fünf Jahren keinen Menschen / Date in fünf Tagen
SH[5] = [(k, t) => { hideAll(); HU.setStrahlen(false); const d = place(mi, [0, 0, 5.2], 0, {}, 'sad', t);
    return { c: cam([0.3, 1.5, 8.2], [0.9, 3.6, 10.6], [0, 1.1, 5.2], [0, 0.9, 4.8], k, 44, 10), mode: ABEND, draw: x => { bigLabel(x, '⚠️ DAS PROBLEM', [540, 330], since(t, S(5), 0.2), '#ff6a6a'); if (t > Ws(5, 'menschen') - 0.5) bigLabel(x, '👥 5 JAHRE KEIN MENSCH', [540, 470], since(t, Ws(5, 'menschen') - 0.5, 0.2), '#ffd43b'); } }; },
  (k, t) => { hideAll(); HU.setStrahlen(false); const d = place(mi, [0, 0, 5.2], 0.2, {}, 'shock', t); d.userData.arms.forEach((a, i) => a.rotation.set(-0.3, 0, (i ? -1 : 1) * 0.5)); d.updateMatrixWorld(true);
    return { c: cam([1.3, 1.4, 8.0], [1.0, 1.4, 7.4], [0, 1.2, 5.2], [0, 1.25, 5.2], k, 42, 6), mode: ABEND, draw: x => bigLabel(x, '📅 DATE IN 5 TAGEN', [540, 330], since(t, Ws(5, 'fünf', 1) - 0.2, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 58) }; }];
// 6 Ihr habt kommentiert: Baumarkt. – Kommentar-Karte, Badge TAG 9
const KOMM = t => x => { HUD.badge(x, s, 'TAG 9', since(t, S(6), 0.2), HUD.COL.gruen); HUD.comment(x, s, W, H, 'leonie.2011', 'BAUMARKT!! der mann braucht ein echtes klo 😭🚽', since(t, S(6) + 0.05, 0.35), { likes: '6.318', tag: '· Folge 7', y: 300 }); };
SH[6] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, t > Ws(6, 'baumarkt') ? 'grin' : 'neutral', t); if (t > Ws(6, 'baumarkt')) armHoch(d, 1);
  return { c: frontCam(d, k, { y: 1.55, d0: 2.8, d1: 2.5, sx: 0.2, ch: 1.6, fov: 42 }), mode: TAG, draw: x => { KOMM(t)(x); bigLabel(x, '🔨 BAUMARKT', [540, 1240], since(t, Ws(6, 'baumarkt') - 0.05, 0.15), '#ffd43b', 'rgba(14,16,24,0.85)', 66); } }; }];
// 7 Nach dem Date will er Steffi seine Hütte zeigen. – vor der Veranda, Herzen, Steffi-Foto als Gedanke
SH[7] = [(k, t) => { hideAll(); const d = place(mi, [0.35, 0, 2.55], 0.25, {}, 'grin', t); d.userData.head.rotation.set(-0.1, 0, 0.08 * Math.sin(t * 3));
  return { c: cam([1.4, 1.55, 6.4], [1.2, 1.55, 5.7], [0.2, 1.55, 1.5], [0.25, 1.6, 1.6], k, 44, 8), mode: TAG, draw: x => { herzen(x, proj(head(d, 0.32)), t, 5); bigLabel(x, '🏡 HÜTTE ZEIGEN', [540, 330], since(t, Ws(7, 'hütte') - 0.4, 0.2), '#ff8ac8');
    const a = since(t, Ws(7, 'steffi') - 0.3, 0.25); if (a > 0) { x.save(); x.globalAlpha = a; x.translate(790 * s, 650 * s); x.rotate(0.06); x.fillStyle = '#fff'; x.fillRect(-130 * s, -150 * s, 260 * s, 300 * s); photo(x, SNAP_STEFFI, -115 * s, -135 * s, 230 * s, 230 * s, 6); HUD.txt(x, 'Steffi 💕', 0, 124, { px: 30 * s, align: 'center', col: '#333' }); x.restore(); } } }; }];
// 8 Aber da gibt es nur ein Plumpsklo und eine Dusche aus einem Regenfass.
SH[8] = [(k, t) => { hideAll(); return { c: cam(KW(-1.4, 1.5, 4.2).toArray(), KW(-1.2, 1.45, 3.7).toArray(), KW(0, 1.2, 0).toArray(), KW(0, 1.2, 0).toArray(), k, 46, 6), mode: TAG,
    draw: x => { bigLabel(x, '🚽 PLUMPSKLO', [540, 330], since(t, Ws(8, 'plumpsklo') - 0.4, 0.2), '#ff6a6a'); emoRise(x, proj(KW(0, 2.5, 0)), t, '🪰', 44, 3, 120); } }; },
  (k, t) => { hideAll(); return { c: cam(DW(1.8, 1.7, 3.6).toArray(), DW(1.5, 1.8, 3.2).toArray(), DW(0, 2.0, 0).toArray(), DW(0, 2.2, 0).toArray(), k, 46, 6), mode: TAG,
    draw: x => { bigLabel(x, '🛢️ REGENFASS-DUSCHE', [540, 330], since(t, Ws(8, 'dusche') - 0.4, 0.2), '#ff6a6a', 'rgba(14,16,24,0.88)', 54); emoRise(x, proj(DW(0, 1.3, 0.7)), t, '🥶', 50, 1, 0); } }; }];
// 9 In der Schublade findet er seine alte Bankkarte. – Schublade von oben, Karte, dann Hand
SH[9] = [(k, t) => { hideAll(); HU.setInnen(true); setSchub(0.75); schub.parent.updateMatrixWorld(true); const pc = wpos(schub, [0.0, -0.11, 0.08]); KARTE.visible = true; KARTE.position.copy(pc); KARTE.rotation.set(0, 0.3, 0); KARTE.scale.setScalar(1);
  return { c: cam([pc.x + 0.05, pc.y + 0.95, pc.z + 0.25], [pc.x + 0.03, pc.y + 0.55, pc.z + 0.12], [pc.x, pc.y, pc.z - 0.02], [pc.x, pc.y, pc.z - 0.01], k, 44, 2), mode: INNEN_L,
    draw: x => { HUD.arrowLabel(x, s, 'ALTE BANKKARTE 💳', proj(pc), [740, 1500], since(t, Ws(9, 'bankkarte') - 0.4, 0.25)); flash(x, proj(pc), t, 6, 110); } }; }];
// 10 Darauf: sein letztes Gehalt von vor fünf Jahren. – Michael hält die Karte hoch, Konto-Karte eingeblendet
SH[10] = [(k, t) => { hideAll(); HU.setInnen(true); const d = place(mi, [0.2, HU.FY, -3.6], -0.25, {}, 'shock', t); const hp = armHoch(d, 1); KARTE.visible = true; KARTE.position.copy(hp).add(V(0, 0.06, 0)); KARTE.rotation.set(Math.PI / 2 - 0.2, d.rotation.y, 0); KARTE.scale.setScalar(1.6);
  const g = t > Ws(10, 'gehalt') - 0.2; if (g) d.userData.setFace('grin'), d.userData.setMouthOpen(0.4);
  return { c: faceCam(d, k, { d0: 2.6, d1: 2.4, sx: 0.3, ty: 0.05, tdy: -0.42, fov: 42 }), mode: INNEN_L, draw: x => { dim(0.25)(x); bankKarte(x, since(t, S(10) + 0.05, 0.3)); if (g) flash(x, [540 * s, 900 * s], t, 8, 260); } }; }];
// 11 Ab in den Baumarkt. – draußen vor dem WERKHOF, Tür geht auf, Michael mit Einkaufswagen
SH[11] = [(k, t) => { hideAll(); baumarkt(); BM.tuer(clamp(k * 1.6)); const z = 13.5 - k * 2.6; const d = place(mi, [B(0.3, 0, z).x, 0, z], Math.PI, { walk: t * 6.5, amp: 0.4 }, 'smug', t);
  WAGEN.visible = true; WKLO.visible = false; WEIMER.forEach(e => e.visible = false); WAGEN.position.copy(B(0.3, 0, z - 1.05)); WAGEN.rotation.y = Math.PI / 2; const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-1.0, 0, (i ? -1 : 1) * 0.1); U.elbows[i].rotation.set(-0.6, 0, 0); }); d.updateMatrixWorld(true);
  return { c: cam(B(2.4, 1.6, 20.5).toArray(), B(2.0, 1.7, 19.3).toArray(), B(0, 3.2, 9).toArray(), B(0, 3.0, 9).toArray(), k, 50, 14), mode: BL, draw: x => { bigLabel(x, '🔨 AB IN DEN BAUMARKT', [540, 330], since(t, S(11), 0.15), '#ffd43b', 'rgba(14,16,24,0.88)', 56); } }; }];
// Baumarkt-Helfer: Michael schiebt den Wagen (Wagen vor ihm)
const schiebt = (d, inhalt = {}) => { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-1.0, 0, (i ? -1 : 1) * 0.1); U.elbows[i].rotation.set(-0.6, 0, 0); }); d.updateMatrixWorld(true); WAGEN.visible = true; WKLO.visible = !!inhalt.klo; WEIMER.forEach(e => e.visible = !!inhalt.farbe);
  WAGEN.position.copy(d.position).add(fwd(d, 1.05)); WAGEN.rotation.y = d.rotation.y - Math.PI / 2; };
// 12 Verbesserung Nummer eins: das Klo. – Sanitär-Ausstellung, Michael vor den Klos, Stempel
SH[12] = [(k, t) => { hideAll(); baumarkt(); const d = place(mi, [B(-11.5, 0, -5.6).x, 0.18, -5.6], Math.PI / 2 - 0.3, {}, 'grin', t); schiebt(d); WAGEN.visible = false; d.userData.setMouthOpen(t > Ws(12, 'klo') ? 0.35 : 0);
  return { c: cam(B(-8.4, 1.55, -4.2).toArray(), B(-8.9, 1.5, -4.5).toArray(), B(-12.2, 1.05, -6.1).toArray(), B(-12.2, 1.1, -6.1).toArray(), k, 48, 6), mode: BL, draw: x => { bigLabel(x, '1️⃣ VERBESSERUNG', [540, 330], since(t, S(12), 0.2), '#3ddc84'); HUD.fixStamp(x, s, W, H, 'KLO', clamp((t - Ws(12, 'klo') + 0.1) / 1.0)); } }; }];
// 13 Ein echtes Klo mit Spülung. – Klo-Häuschen neu, Tür offen, Michael drückt die Spülung
SH[13] = [(k, t) => { hideAll(); kloLicht.intensity = 2.2; R.teil('klo', true); HU.kloTuer.rotation.y = -1.7;   const kp = KW(0, 0.6, -0.2); R.strudel(t > Ws(13, 'spülung') - 0.1, t);
  return { c: cam(KW(-0.5, 1.45, 2.7).toArray(), KW(-0.35, 1.35, 2.3).toArray(), KW(0.05, 0.75, -0.2).toArray(), KW(0.05, 0.75, -0.2).toArray(), k, 46, 4), mode: KLO_L, draw: x => { bigLabel(x, '🚽 ECHTES KLO', [540, 330], since(t, S(13), 0.2), '#3ddc84'); flash(x, proj(kp), t, 7, 140); if (t > Ws(13, 'spülung') - 0.2) HUD.badge(x, s, '🌊 MIT SPÜLUNG', since(t, Ws(13, 'spülung') - 0.2, 0.2), HUD.COL.blau); } }; }];
// 14 Günther testet es sofort. – Günther auf dem neuen Klo, Zeitung, Pfote hoch
SH[14] = [(k, t) => { hideAll(); kloLicht.intensity = 2.2; R.teil('klo', true); HU.kloTuer.rotation.y = -1.7; const g = guen(KW(0, 0.54, -0.28), KRY, 0.66); const pp = pfoteHoch(g); gu.userData.arme[0].rotation.set(-1.2, 0, -0.4); gu.userData.head.rotation.set(-0.1, Math.sin(t * 3) * 0.2, 0);
  return { c: cam(KW(0.25, 1.05, 1.9).toArray(), KW(0.2, 1.0, 1.6).toArray(), KW(0, 0.85, -0.25).toArray(), KW(0, 0.85, -0.25).toArray(), k, 44, 3), mode: KLO_L, draw: x => { bigLabel(x, '🦝 TEST: 10/10', [540, 330], since(t, Ws(14, 'testet') - 0.3, 0.2), '#ffd43b'); emoRise(x, proj(pp), t, '👍', 60, 1, 0); } }; }];
// 15 Und spült Michaels Löffel runter. – Löffel dreht sich im Strudel, verschwindet; Michael entsetzt (kurz)
const T_SP = S(15) + 0.2;
SH[15] = [(k, t) => { hideAll(); kloLicht.intensity = 2.2; R.teil('klo', true); HU.kloTuer.rotation.y = -1.7; const u = clamp((t - T_SP) / 1.3); R.strudel(true, t); const w = R.KLO.userData.wasser; const c0 = wpos(w, [0, 0, 0]);
  LOEFFEL.visible = true; const a = t * 9; const rr = 0.09 * (1 - u); LOEFFEL.position.copy(c0).add(V(Math.cos(a) * rr, 0.02 - u * 0.04, Math.sin(a) * rr)); LOEFFEL.rotation.set(0, -a, 0.2); LOEFFEL.scale.setScalar(Math.max(0.01, 1.9 * (1 - u * u * u)));
  const g = guen(KW(0.42, 0.0, 0.05), KRY - 0.6, 0.6); gu.userData.arme[1].rotation.set(-2.2, 0, 0.3); gu.userData.head.rotation.set(0.5, 0, 0);
  return { c: { pos: c0.clone().add(V(0.05, 0.72, 0.42)).lerp(c0.clone().add(V(0.04, 0.6, 0.34)), ease(k)), target: c0.clone(), fov: 46, shadow: 2 }, mode: KLO_L,
    draw: x => { dim(0.32)(x); bigLabel(x, '🥄 TSCHÜSS, LÖFFEL!', [540, 330], since(t, Ws(15, 'löffel') - 0.4, 0.2), '#ff6a6a'); } }; }];
// 16 Verbesserung Nummer zwei: die Dusche. – Michael steht in der Duschkabine im Baumarkt
SH[16] = [(k, t) => { hideAll(); baumarkt(); const dz = BM.DUSCHEN[0].position; const d = place(mi, [B(-13.45, 0, 0).x, 0.18, dz.z], Math.PI / 2 - 0.35, {}, 'grin', t); d.userData.head.rotation.set(-0.35, 0, 0);
  return { c: cam(B(-11.0, 1.55, -1.3).toArray(), B(-11.3, 1.55, -1.5).toArray(), B(-13.4, 1.4, -2.6).toArray(), B(-13.4, 1.45, -2.6).toArray(), k, 48, 5), mode: BL, draw: x => { bigLabel(x, '2️⃣ VERBESSERUNG', [540, 330], since(t, S(16), 0.2), '#3ddc84'); HUD.fixStamp(x, s, W, H, 'DUSCHE', clamp((t - Ws(16, 'dusche') + 0.1) / 1.0)); } }; }];
// 17 Mit Solar-Boiler auf dem Dach. – Dusche daheim, Blick hoch, Michael zeigt nach oben
SH[17] = [(k, t) => { hideAll(); R.teil('dusche', true); const p = DW(1.25, 0, 1.2); const d = place(mi, [p.x, 0, p.z], DRY + 0.6, {}, 'grin', t); const hp = armHoch(d, 0); d.userData.head.rotation.set(-0.4, 0, 0);
  const sb = DW(0, 3.15, -0.15); return { c: cam(DW(2.6, 1.3, 4.0).toArray(), DW(2.3, 1.2, 3.6).toArray(), DW(0.4, 2.2, 0).toArray(), DW(0.3, 2.45, 0).toArray(), k, 50, 7), mode: TAG,
    draw: x => { bigLabel(x, '☀️ SOLAR-BOILER', [540, 330], since(t, Ws(17, 'solar-boiler') - 0.3, 0.2), '#ffd43b'); HUD.arrowLabel(x, s, 'WARMWASSER 🔥', proj(sb), [760, 620], since(t, S(17) + 0.3, 0.25)); flash(x, proj(sb), t, 6, 140); } }; }];
// 18 Sogar die Hühner wollen mit duschen. – Wasser läuft, Vorhang zur Seite, drei Hühner unter der Brause, Dampf
SH[18] = [(k, t) => { hideAll(); R.teil('dusche', true); R.wasser(true, t); if (R.vorhang) { R.vorhang.scale.set(0.3, 1, 1); R.vorhang.position.x = -0.42; }
  const hs = HU.huehner; [[-0.2, 0.05, 0.3], [0.18, -0.12, -0.5], [0.05, 0.22, 2.8]].forEach(([x, z, ry], i) => { const h = hs[i]; h.position.copy(DW(x, 0.14, z)); h.rotation.y = DRY + ry + Math.sin(t * 3 + i) * 0.2; }); hs[3].visible = false;
  const p = DW(0.95, 0, 1.25); const d = place(mi, [p.x, 0, p.z], DRY + 3.6, {}, 'grin', t); d.userData.setMouthOpen(0.3 + 0.2 * Math.abs(Math.sin(t * 7))); handtuch.visible = true; handtuch.position.copy(wpos(d.userData.hands[1], [0, -0.2, 0.05])); handtuch.rotation.set(0, d.rotation.y, 0.1);
  return { c: cam(DW(0.15, 1.35, 2.6).toArray(), DW(0.1, 1.25, 2.25).toArray(), DW(0, 0.55, 0).toArray(), DW(0, 0.6, 0).toArray(), k, 50, 4), mode: TAG,
    draw: x => { bigLabel(x, '🐔 WARMDUSCHE', [540, 330], since(t, Ws(18, 'hühner') - 0.3, 0.2), '#ffd43b'); emoRise(x, proj(DW(0, 1.1, 0)), t, '♨️', 50, 2, 90); } }; }];
// 19 Verbesserung Nummer drei: die Hütte. – Farben-Abteilung, Michael mit Farbeimern, Wagen mit Klo
SH[19] = [(k, t) => { hideAll(); baumarkt(); const d = place(mi, [B(11.9, 0, -3.2).x, 0, -3.2], -Math.PI / 2 - 0.55, {}, 'grin', t); const U = d.userData; const a = handVor(d, 0, 0.1), b = handVor(d, 1, 0.1);
  EIMER[0].visible = EIMER[1].visible = true; EIMER[0].position.copy(a).add(V(0, -0.2, 0)); EIMER[1].position.copy(b).add(V(0, -0.2, 0));
  WAGEN.visible = true; WKLO.visible = true; WEIMER.forEach(e => e.visible = true); WAGEN.position.copy(B(10.6, 0, -1.8)); WAGEN.rotation.y = 0.3;
  return { c: cam(B(9.2, 1.5, -0.9).toArray(), B(9.5, 1.5, -1.3).toArray(), B(12.0, 1.3, -3.4).toArray(), B(12.0, 1.35, -3.4).toArray(), k, 48, 6), mode: BL, draw: x => { bigLabel(x, '3️⃣ VERBESSERUNG', [540, 330], since(t, S(19), 0.2), '#3ddc84'); HUD.fixStamp(x, s, W, H, 'HÜTTE', clamp((t - Ws(19, 'hütte') + 0.1) / 1.0)); } }; }];
// 20 Neue Farbe, Blumenkästen und eine Lichterkette. – Hütte neu: weit (Farbe, Blumenkästen), dann Veranda mit Lichterkette
const zf = HU.HUETTE.z1;
SH[20] = [(k, t) => { hideAll(); neu(); const d = place(mi, [-1.6, 0, 3.4], 0.5, {}, 'grin', t); d.updateMatrixWorld(true); ROLLE.visible = true; const hp = armHoch(d, 1); ROLLE.position.copy(hp).add(V(0, -0.25, 0)); ROLLE.rotation.set(0, 0, 0.2);
    return { c: cam([3.6, 1.9, 9.2], [2.8, 1.8, 8.4], [0, 1.6, -1.5], [0, 1.6, -1.5], k, 48, 12), mode: TAG, draw: x => { bigLabel(x, '🎨 NEUE FARBE', [540, 330], since(t, Ws(20, 'farbe') - 0.35, 0.2), '#ff6a6a');
      HUD.arrowLabel(x, s, 'BLUMENKÄSTEN 🌸', proj(V(2.0, 1.35, zf + 0.35)), [800, 1250], since(t, Ws(20, 'blumenkästen') - 0.3, 0.25)); } }; },
  (k, t) => { hideAll(); neu(); R.licht(0.6 + 0.4 * clamp((t - Ws(20, 'lichterkette') + 0.3) / 0.3)); return { c: cam([1.9, 1.7, zf + 4.4], [1.5, 1.75, zf + 3.9], [0, 2.1, zf + 1.6], [0, 2.2, zf + 1.6], k, 46, 6), mode: TAG,
    draw: x => { bigLabel(x, '✨ LICHTERKETTE', [540, 330], since(t, Ws(20, 'lichterkette') - 0.3, 0.2), '#ffd43b'); flash(x, proj(V(0, 2.3, zf + 1.78)), t, 8, 260, '#ffe8a8'); } }; }];
// 21 Günther streicht lieber sich selbst an. – Günther rot, Pinsel am Bauch, Michael dahinter entsetzt
SH[21] = [(k, t) => { hideAll(); neu(); const g = guen(V(0.9, 0, 2.9), -0.35, 0.78); guFarbe(0.35 + 0.6 * clamp((t - S(21)) / 1.2)); const U = gu.userData; U.arme[1].rotation.set(-1.0 + Math.sin(t * 9) * 0.35, 0, 0.5); U.arme[0].rotation.set(-0.5, 0, -0.2); U.head.rotation.set(0.2, 0.3, 0); g.updateMatrixWorld(true);
  PINSEL.visible = true; PINSEL.position.copy(wpos(U.arme[1], [0, -0.12, 0.02])); PINSEL.rotation.set(-1.2, g.rotation.y, 0.4); EIMER[2].visible = true; EIMER[2].position.set(0.55, 0, 3.2);
  return { c: cam([0.6, 0.62, 4.25], [0.62, 0.6, 4.0], [0.95, 0.42, 2.85], [0.95, 0.44, 2.85], k, 50, 5), mode: TAG, draw: x => { bigLabel(x, '🦝🎨 SELBST GESTRICHEN', [540, 330], since(t, Ws(21, 'sich') - 0.35, 0.2), '#ff6a6a', 'rgba(14,16,24,0.88)', 54); } }; }];
// 22–23 Vorher (Plumpsklo + Regenfass) / Jetzt (echtes Bad, Hütte wie im Katalog) – Wisch + Regler
SH[22] = [(k, t) => { hideAll(); return { c: VNC, mode: TAG, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); HUD.badge(x, s, 'VORHER 🪵', 1, HUD.COL.rot); bigLabel(x, '🚽🛢️ PLUMPSKLO + REGENFASS', [540, 1130], since(t, Ws(22, 'plumpsklo') - 0.3, 0.2), '#ff6a6a', 'rgba(14,16,24,0.88)', 48); } }; }];
const wisch = (t) => x => { const wk = clamp((t - S(23) + 0.05) / 0.4); x.drawImage(SNAP_VORHER, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(SNAP_NACHHER, 0, 0); x.restore(); if (wk < 1) { x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } }
  HUD.badge(x, s, wk < 0.5 ? 'VORHER 🪵' : 'JETZT 🏡', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); if (wk >= 1) flash(x, [W * 0.5, H * 0.4], t, 7, 220);
  HUD.chadMeter(x, s, 76, 83, clamp((t - S(23) - 0.4) / 1.0), { y: 330, titel: 'STAND NACH TAG 9', links: 'WALDSCHRAT', rechts: 'GENTLEMAN', emos: ['🐻', '🌲', '🙂', '🎩'] });
  bigLabel(x, '🛁 ECHTES BAD', [540, 1130], since(t, Ws(23, 'bad') - 0.3, 0.2), '#3ddc84'); bigLabel(x, '📖 WIE IM KATALOG', [540, 1270], since(t, Ws(23, 'katalog') - 0.4, 0.2), '#ffd43b'); };
SH[23] = [(k, t) => { hideAll(); return { c: VNC, mode: TAG, draw: wisch(t) }; }];
// 24 Aber reden kann er immer noch nur mit Günther. – am Feuer, Michael redet, Günther auf dem Klotz
SH[24] = [(k, t) => { hideAll(); neu(); const d = amFeuer(mi, 'grin', t, false); d.userData.setMouthOpen(0.3 * Math.abs(Math.sin(t * 9))); d.userData.head.rotation.set(0, 0.45, 0); const g = guKlotz(); gu.userData.head.rotation.set(0.1, -0.6, 0);
  return { c: cam([SITZ[0] + 1.6, 1.3, SITZ[2] + 2.2], [SITZ[0] + 1.4, 1.25, SITZ[2] + 1.95], [SITZ[0] + 0.2, 0.95, SITZ[2] - 0.2], [SITZ[0] + 0.2, 0.95, SITZ[2] - 0.2], k, 44, 5), mode: TAG,
    draw: x => { bigLabel(x, '💬 NUR MIT GÜNTHER', [540, 330], since(t, Ws(24, 'günther') - 0.4, 0.2), '#ffd43b'); emoRise(x, proj(head(d, 0.25)), t, '💬', 50, 2, 80); } }; }];
// 25 Und er riecht nach Lagerfeuer und Ziege. – Feuer an, Rauch, Ziege neben ihm, Stinkwolke
SH[25] = [(k, t) => { hideAll(); neu(); const d = amFeuer(mi, 'smug', t, true); d.userData.setStink(0.8); const z = HU.ziege; z.position.set(SITZ[0] + 0.95, 0, SITZ[2] + 0.35); z.rotation.y = -1.9;
  return { c: cam([SITZ[0] + 0.9, 1.25, SITZ[2] + 3.0], [SITZ[0] + 0.8, 1.2, SITZ[2] + 2.6], [SITZ[0] + 0.4, 0.85, SITZ[2]], [SITZ[0] + 0.4, 0.85, SITZ[2]], k, 46, 5), mode: TAG,
    draw: x => { bigLabel(x, '🔥 LAGERFEUER', [540, 330], since(t, Ws(25, 'lagerfeuer') - 0.35, 0.2), '#ff6a6a'); bigLabel(x, '🐐 + ZIEGE', [540, 470], since(t, Ws(25, 'ziege') - 0.35, 0.2), '#ff6a6a'); emoRise(x, proj(head(d, 0.3)), t, '💨', 46, 3, 110); } }; }];
// 26–28 Abstimmung REDEN / DUFT vor Karo ohne Welt (26: A hell, 27: B hell, 28: beide)
const vL = outfit(), vR = outfit(); const VS = voteSet(vL, vR, ['#8a4ad8', '#2fb0a0']); [vL, vR].forEach(v => { v.userData.setBartGlanz?.(1); v.userData.setStink(0); });
VS.g.add(blase); VS.g.add(flasche); blase.scale.setScalar(1.7); flasche.scale.setScalar(1.9);
const VOPTS = [{ wort: 'REDEN', zeile: 'Small Talk mit Menschen üben.' }, { wort: 'DUFT', zeile: 'Sein eigenes Wald-Parfum.' }];
const voteF = (p0, p1, modeOf) => (k, t) => { hideAll(); HU.root.visible = false; BM.root.visible = false; VS.g.updateMatrixWorld(true); [vL, vR].forEach((d, i) => { d.userData.setStink(0); d.userData.update(t + i); }); const [mode, t0] = modeOf(t);
  const aL = mode === 1 ? since(t, t0, 0.2) : 0, aR = mode === 0 ? since(t, t0, 0.2) : 0; vL.scale.setScalar(mode === 0 ? 1.05 : 1); vR.scale.setScalar(mode === 1 ? 1.05 : 1); vL.userData.setFace(mode === 1 ? 'neutral' : 'grin'); vR.userData.setFace(mode === 0 ? 'neutral' : 'grin');
  pose(vL, {}); vL.userData.arms[0].rotation.set(-2.2, 0, 0.45); vL.userData.elbows[0].rotation.set(-0.6, 0, 0); vL.updateMatrixWorld(true); blase.position.copy(VS.g.worldToLocal(wpos(vL.userData.hands[0], [0, 0.3, 0.12]))); blase.rotation.set(0, 0.2, Math.sin(t * 4) * 0.12); vL.userData.setMouthOpen(mode !== 1 ? 0.3 * Math.abs(Math.sin(t * 8)) : 0);
  pose(vR, {}); vR.userData.arms[1].rotation.set(-2.2, 0, -0.45); vR.userData.elbows[1].rotation.set(-0.6, 0, 0); vR.updateMatrixWorld(true); flasche.position.copy(VS.g.worldToLocal(wpos(vR.userData.hands[1], [0, -0.02, 0.03]))); flasche.rotation.set(0, -0.22, Math.sin(t * 4) * 0.15);
  return { c: cam(p0, p1, [-300, 1.1, 0], [-300, 1.1, 0], k, 33, 3), mode: STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, titel: 'ABSTIMMUNG', unter: 'MICHAEL MACHT, WAS IHR WÄHLT →' }); VSD(0, aL)(x); VSD(1, aR)(x); } }; };
SH[26] = [voteF([-300, 2.0, 8.4], [-300, 2.0, 8.1], () => [0, S(26) - 0.04])];
SH[27] = [voteF([-300, 2.0, 8.1], [-300, 2.0, 7.8], () => [1, S(27) - 0.04])];
SH[28] = [voteF([-300, 2.0, 7.8], [-300, 2.0, 7.5], () => [2, 0])];

K.finish(SH, { KEY: { michael: 'gelb', klo: 'rot', dringend: 'rot', plumpsklo: 'rot', günther: 'gelb', zeitung: 'gelb', tagen: 'gelb', fünf: 'gelb', '5': 'gelb', '9': 'gelb', neun: 'gelb', steffi: 'pink', match: 'pink', problem: 'rot', menschen: 'rot', date: 'pink',
    kommentiert: 'gelb', baumarkt: 'gelb', hütte: 'gelb', dusche: 'blau', regenfass: 'rot', schublade: 'gelb', bankkarte: 'blau', gehalt: 'gruen', verbesserung: 'gruen', '1': 'gruen', '2': 'gruen', '3': 'gruen', echtes: 'gruen', spülung: 'blau', testet: 'gelb', spült: 'rot', löffel: 'rot',
    'solar-boiler': 'gelb', dach: 'gelb', hühner: 'gelb', duschen: 'blau', farbe: 'rot', blumenkästen: 'pink', lichterkette: 'gelb', streicht: 'rot', selbst: 'rot', vorher: 'rot', jetzt: 'gruen', bad: 'gruen', katalog: 'gelb', reden: 'lila', lagerfeuer: 'rot', ziege: 'rot', menschen_: 'lila', parfum: 'gruen', wort: 'gelb' },
  NUM: { fünf: '5', neun: '9', eins: '1', zwei: '2', drei: '3' }, CAPY: { 26: 0.33, 27: 0.33, 28: 0.33 } });
