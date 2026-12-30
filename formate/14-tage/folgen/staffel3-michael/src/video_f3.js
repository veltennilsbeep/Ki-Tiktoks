// Staffel 3 „Michael, der Waldmann“ – Folge 3 (Tag 3): WASCHEN (Gewinner Abstimmung 2, Vorlauf → Option A). Skript f3/SKRIPT.md, Timing f3/plan/timeline.json (43 Sätze, 71,1 s).
// Stand vorher (nach F2): gepflegter Vollbart, weiße Zähne mit Lücke, Stinkwolke, Fliegen, braune Fellweste. Ergebnis: sauber, Weste eigentlich cremeweiß.
// Orte: Hof, Feuerstelle (Seifen-Kessel), Dusch-Hütte (Regenfass), Gehege (Eier), Tor/Waldweg (Dorf), Fass in der Sonne (Hof), Waschzuber an der Wäscheleine, Abstimmungs-Studio (x = −300).
import { initSerie3 } from './serie3.js';
import { MICHAEL_TAG0 } from './figuren.js';
import { stump, barrel } from './huette.js';
const K = await initSerie3(3);
const { THREE, E, W, H, s, V, ease, clamp, HU, HL, person, prop, onHide, hideAll, place, proj, wpos, cam, S, Ws, since, head, dim, bigLabel, voteSet, VSD, STUDIO, HUD, M, box, cyl, sphere, makeMichael, makeSteffi, makeGuenther, pose } = K;

// ---------- Licht ----------
const TAG = HL.TAG, ABEND = HL.ABEND, SONNE = { ...HL.TAG, exp: 1.18, bloom: 0.42 };
const NACHT_IN = { ...HL.NACHT, hemi: [0x6a78c0, 0x2a2430, 1.0], exp: 1.25, fogD: 0.004, vig: 0.3 };
const REGEN = { ...HL.TAG_FLACH, skyTop: 0x56606c, skyHor: 0x9aa2a6, fog: 0x8c969a, fogD: 0.03, key: [0xc8d0d8, 1.3, [-0.4, 0.8, 0.4]], hemi: [0xb4c0cc, 0x3a4034, 1.05], fill: 0.3, rim: [0xd8e0e8, 0.3], sat: 0.78, con: 1.04, vig: 0.3, bloom: 0.1, exp: 1.0 };
const KALT = { ...HL.TAG, key: [0xd8e8ff, 3.0, [-0.72, 0.36, 0.42]], hemi: [0xa8c8f0, 0x30303a, 0.85], sat: 0.85, exp: 1.1 };

// ---------- Figuren ----------
const mi = person(makeMichael(MICHAEL_TAG0, { bart: 'gepflegt', zaehne: 'weiss', weste: 'braun' }));   // Stand nach Folge 2: dreckig, Stinkwolke, Fliegen
const miC = person(makeMichael({ ...MICHAEL_TAG0, stink: 0, fliegen: 0, dreck: 0, haarFett: 0 }, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber' }));   // nach dem Waschen
const miW = person(makeMichael());   // Rückblende (vor 3 Tagen): Rauschebart
const st = person(makeSteffi());
const gu = makeGuenther(); person(gu); gu.userData.setFace = () => {};
for (const m of [mi, miC, miW]) for (const f of m.userData.feet) { const hm = M({ color: 0x2a1a10 }); for (let i = 0; i < 14; i++) { const h = cyl(0.0012, 0.0012, 0.022, hm, (i % 5 - 2) * 0.018, 0.012, 0.13 + Math.floor(i / 5) * 0.03, 3); h.rotation.set(0.6 + (i % 3) * 0.3, 0, (i % 2 ? 1 : -1) * 0.4); f.add(h); } }
const MU = mi.userData, CU = miC.userData; MU.setBartGlanz(1); CU.setBartGlanz(1); CU.setStink(0);
let SEED = 3; const R = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; };

// ---------- Requisiten ----------
const holz = M({ color: 0x8a5a32, roughness: 0.7 });
const schaumM = new THREE.MeshStandardMaterial({ color: 0xf8fbfa, roughness: 0.55 });
// Seifen-Kessel auf Dreibein über der Feuerstelle
const FX = HU.FEUER;
const kessel = (() => { const g = new THREE.Group(); g.position.set(FX.x, 0, FX.z); E.scene.add(g); const st = M({ color: 0x5a3e28, roughness: 0.9 });
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + 0.3; const p0 = V(Math.cos(a) * 0.75, 0, Math.sin(a) * 0.75), p1 = V(0, 1.35, 0); const c = cyl(0.03, 0.035, p0.distanceTo(p1), st, 0, 0, 0, 7); c.position.copy(p0.clone().add(p1).multiplyScalar(0.5)); c.quaternion.setFromUnitVectors(V(0, 1, 0), p1.clone().sub(p0).normalize()); g.add(c); }
  const iron = new THREE.MeshStandardMaterial({ color: 0x2a2624, metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide }); const pr = []; for (let i = 0; i <= 12; i++) { const k = i / 12; pr.push(new THREE.Vector2(0.06 + 0.2 * Math.sin(k * Math.PI * 0.62), k * 0.28)); }
  const pot = new THREE.Mesh(new THREE.LatheGeometry(pr, 24), iron); pot.position.y = 0.42; pot.castShadow = true; g.add(pot); g.add(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 6, 24), iron)).children.at(-1).rotation.x = Math.PI / 2; g.children.at(-1).position.y = 0.7;
  const goo = new THREE.Mesh(new THREE.CircleGeometry(0.18, 24), new THREE.MeshStandardMaterial({ color: 0x6a5a2a, roughness: 0.25 })); goo.rotation.x = -Math.PI / 2; goo.position.y = 0.66; g.add(goo);
  const bub = []; for (let i = 0; i < 7; i++) { const b = sphere(0.016 + (i % 3) * 0.006, M({ color: 0x8a7a3a, roughness: 0.2 }), Math.cos(i * 2.3) * 0.1, 0.665, Math.sin(i * 2.3) * 0.1, 8); g.add(b); bub.push(b); }
  const kette = cyl(0.006, 0.006, 0.63, M({ color: 0x3a3a3a, metalness: 0.7 }), 0, 1.03, 0, 4); g.add(kette); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData = { bub, goo, top: V(FX.x, 0.68, FX.z) }; return g; })();
prop(kessel);
const ruehr = cyl(0.012, 0.015, 0.8, M({ color: 0x6a4a30, roughness: 0.9 })); E.scene.add(ruehr); prop(ruehr);
const fett = (() => { const g = sphere(0.06, M({ color: 0xeee4c8, roughness: 0.35 }), 0, 0, 0, 12); g.scale.set(1.3, 0.8, 1); return g; })(); E.scene.add(fett); prop(fett);
const ascheSchale = (() => { const g = new THREE.Group(); const pr = []; for (let i = 0; i <= 10; i++) { const k = i / 10; pr.push(new THREE.Vector2(0.03 + 0.07 * Math.sin(k * Math.PI / 2), k * 0.065)); } const m = new THREE.Mesh(new THREE.LatheGeometry(pr, 24), new THREE.MeshStandardMaterial({ color: 0x8a5a32, roughness: 0.7, side: THREE.DoubleSide })); m.castShadow = true; g.add(m);
  const f = sphere(0.088, M({ color: 0x6e6c6a, roughness: 1 }), 0, 0.03, 0, 16); f.scale.y = 0.35; g.add(f); return g; })(); E.scene.add(ascheSchale); prop(ascheSchale);
// Dusche: Vorhang halbhoch (nur Brust bis Knie verdeckt), Wasserstrahlen aus dem Eimer
const D = HU.dusche; const vorhang = D.children.find(c => c.geometry?.type === 'PlaneGeometry' && Math.abs(c.position.y - 1.12) < 0.01);
const VH0 = vorhang ? [vorhang.position.y, vorhang.scale.y] : null; const stange = D.children.find(c => c !== vorhang && Math.abs(c.position.y - 1.88) < 0.02);
const DUSCH = wpos(D, [0, 0, 0.05]), DUSCH_RY = D.rotation.y;
const wasserM = new THREE.MeshStandardMaterial({ color: 0xdcefff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.5, depthWrite: false });   // ohne transmission (Render-Zeit halbiert)
const strahl = new THREE.Group(); D.add(strahl); for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 0.02 + (i % 3) * 0.035; const c = cyl(0.007, 0.012, 0.55, wasserM, Math.cos(a) * r, 1.93, Math.sin(a) * r, 5); strahl.add(c); }
const tropfen = new THREE.Group(); D.add(tropfen); for (let i = 0; i < 26; i++) { const d = sphere(0.011, wasserM, 0, 0, 0, 6); d.scale.y = 1.8; tropfen.add(d); }
function wasser(on, t) { strahl.visible = on; tropfen.visible = on; if (!on) return; strahl.children.forEach((c, i) => { c.scale.x = c.scale.z = 1 + 0.25 * Math.sin(t * 30 + i); });
  tropfen.children.forEach((d, i) => { const f = (t * 1.6 + i / 26) % 1; const a = i * 2.4; const rr = 0.16 + (i % 4) * 0.05; d.position.set(Math.cos(a) * rr * (0.4 + f), 1.62 - f * 1.45, Math.sin(a) * rr * (0.4 + f)); }); }
// Eier (Hühner legen vor Schreck) + Eierkorb + Ei aus den Haaren
const eiM = M({ color: 0xf2e6d2, roughness: 0.45 });
const ei = () => { const e = sphere(0.024, eiM, 0, 0, 0, 14); e.scale.set(1, 1.3, 1); e.castShadow = true; return e; };
const eier = HU.huehner.map(() => { const e = ei(); e.scale.multiplyScalar(1.6); E.scene.add(e); prop(e); return e; });
const korb = (() => { const g = new THREE.Group(); const km = new THREE.MeshStandardMaterial({ color: 0xb08a50, roughness: 0.9, side: THREE.DoubleSide }); const pr = []; for (let i = 0; i <= 8; i++) { const k = i / 8; pr.push(new THREE.Vector2(0.08 + 0.06 * k, k * 0.1)); }
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pr, 18), km)); const hk = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.008, 6, 20, Math.PI), km); hk.position.y = 0.1; g.add(hk); for (let i = 0; i < 12; i++) { const e = ei(); e.scale.multiplyScalar(0.9); const a = i * 2.4, r = 0.03 + (i % 3) * 0.03; e.position.set(Math.cos(a) * r, 0.06 + (i > 6 ? 0.03 : 0), Math.sin(a) * r); g.add(e); } return g; })();
E.scene.add(korb); prop(korb);
const tuete = (() => { const g = new THREE.Group(); const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#c8a878'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(90,60,30,${Math.random() * 0.08})`; x.fillRect(Math.random() * 256, Math.random() * 256, 3, 1); }
  x.fillStyle = '#3a6a2a'; x.font = 'bold 40px Poppins'; x.textAlign = 'center'; x.fillText('DORF', 128, 110); x.fillText('LADEN', 128, 156); x.font = '44px "Noto Color Emoji"'; x.fillText('🌾', 128, 210); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const bm = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), pm = M({ color: 0xc8a878, roughness: 0.9 }); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.14), [pm, pm, pm, pm, bm, bm])); g.children[0].position.y = 0.15;
  for (const sd of [-1, 1]) g.add(box(0.24, 0.06, 0.004, pm, 0, 0.32, sd * 0.06)); g.add(box(0.06, 0.1, 0.04, M({ color: 0xf0ece0 }), -0.05, 0.33, 0)); g.add(cyl(0.025, 0.025, 0.14, M({ color: 0x3a9ad8 }), 0.06, 0.36, 0, 10)); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
E.scene.add(tuete); prop(tuete);
// Kernseife + Shampoo-Flasche
const seife = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#efe6c8'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#b8a878'; x.font = 'bold 30px Poppins'; x.textAlign = 'center'; x.fillText('KERN', 64, 43); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = M({ color: 0xefe6c8, roughness: 0.5 }); const g = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.035, 0.06), [m, m, new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), m, m, m]); g.castShadow = true; return g; })(); E.scene.add(seife); prop(seife);
const flasche = (() => { const g = new THREE.Group(); const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#4ab8f0'); gr.addColorStop(1, '#2a6ad8'); x.fillStyle = gr; x.fillRect(0, 0, 128, 256);
  x.fillStyle = '#fff'; x.font = 'bold 22px Poppins'; x.textAlign = 'center'; x.fillText('SHAMPOO', 64, 130); x.font = '40px "Noto Color Emoji"'; x.fillText('🫧', 64, 190); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.16, 18), new THREE.MeshStandardMaterial({ map: t, roughness: 0.25 })); b.position.y = 0.08; g.add(b); g.add(cyl(0.014, 0.02, 0.03, M({ color: 0xf0f4f8, roughness: 0.3 }), 0, 0.175, 0, 12)); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })(); E.scene.add(flasche); prop(flasche);
// Schaum am Arm (Kernseife) und auf dem Kopf (Shampoo)
const armSchaumM = new THREE.MeshStandardMaterial({ color: 0xf8fbfa, roughness: 0.55 });
const BRAUN = new THREE.Color(0x7a5a34), WEISS = new THREE.Color(0xf8fbfa);
function schaumGruppe(par, n, mk) { const g = new THREE.Group(); par.add(g); g.visible = false; for (let i = 0; i < n; i++) g.add(mk(i)); return g; }
const armSchaum = [mi, miC].map(d => schaumGruppe(d.userData.elbows[0], 18, i => sphere(0.018 + R() * 0.016, armSchaumM, (R() - 0.5) * 0.08, -0.04 - R() * 0.22, (R() - 0.5) * 0.08, 8)));
const kopfSchaum = [mi, miC].map(d => schaumGruppe(d.userData.head, 34, i => { const a = R() * Math.PI * 2, el = 0.75 + R() * 0.8; const rr = 0.24 + R() * 0.05; return sphere(0.028 + R() * 0.025, schaumM, Math.cos(a) * Math.cos(el) * rr, 0.12 + Math.sin(el) * rr, Math.sin(a) * Math.cos(el) * rr * 0.95 - 0.07, 8); }));
// Fass in der Sonne (Badewanne für Günther)
const FASS = V(2.2, 0, 6.2);
const fass = (() => { const g = new THREE.Group(); g.position.copy(FASS); E.scene.add(g); const b = barrel(); b.scale.setScalar(0.85); g.add(b); const wM = new THREE.MeshStandardMaterial({ color: 0x6aa0b8, roughness: 0.05, metalness: 0.15, transparent: true, opacity: 0.9 });
  const ws = new THREE.Mesh(new THREE.CircleGeometry(0.27, 24), wM); ws.rotation.x = -Math.PI / 2; ws.position.y = 0.66; g.add(ws); const sch = new THREE.Group(); g.add(sch); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.08 + (i % 4) * 0.045; sch.add(sphere(0.02 + (i % 3) * 0.01, schaumM, Math.cos(a) * r, 0.67, Math.sin(a) * r, 8)); }
  g.userData = { ws, sch, top: V(FASS.x, 0.66, FASS.z) }; return g; })();
// Günthers Beute im Fass: Löffel, Zahnpasta-Tube (F2), Schlüssel, Socke, Nuss
const beute = (() => { const g = new THREE.Group(); E.scene.add(g); const met = M({ color: 0xd8dce0, metalness: 0.9, roughness: 0.2 });
  const loe = new THREE.Group(); loe.add(box(0.012, 0.12, 0.004, met, 0, 0.0, 0)); const sch = sphere(0.022, met, 0, 0.07, 0, 12); sch.scale.set(0.8, 1.1, 0.3); loe.add(sch); g.add(loe);
  const tb = new THREE.Group(); { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#f4f8f4'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#1f9a5a'; x.fillRect(0, 40, 128, 50); x.fillStyle = '#fff'; x.font = 'bold 26px Poppins'; x.textAlign = 'center'; x.fillText('MINZE', 64, 75); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.11, 14), new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 })); tb.add(m); tb.add(cyl(0.01, 0.01, 0.02, M({ color: 0x1f9a5a }), 0, -0.065, 0, 10)); } g.add(tb);
  const key = new THREE.Group(); const gold = M({ color: 0xe0b840, metalness: 0.9, roughness: 0.25 }); key.add(new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.006, 6, 14), gold)); key.add(box(0.008, 0.06, 0.004, gold, 0, -0.045, 0)); key.add(box(0.016, 0.008, 0.004, gold, 0.008, -0.07, 0)); g.add(key);
  const socke = new THREE.Group(); const sm = M({ color: 0xc83a3a, roughness: 0.9 }); socke.add(cyl(0.025, 0.025, 0.1, sm, 0, 0.03, 0, 10)); const f = cyl(0.024, 0.024, 0.07, sm, 0.03, -0.025, 0, 10); f.rotation.z = Math.PI / 2; socke.add(f); socke.add(cyl(0.026, 0.026, 0.02, M({ color: 0xf0f0f0 }), 0, 0.085, 0, 10)); g.add(socke);
  const nuss = sphere(0.022, M({ color: 0x9a6a38, roughness: 0.5 }), 0, 0, 0, 10); g.add(nuss); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData = { loe, tb, key, socke, nuss }; return g; })(); prop(beute);
// Waschzuber + Waschbrett an der Wäscheleine, lose Weste (Fell-Fläche)
const ZUB = V(-8.4, 0, 0.6);
const zuber = (() => { const g = new THREE.Group(); g.position.copy(ZUB); E.scene.add(g); const pr = []; for (let i = 0; i <= 10; i++) { const k = i / 10; pr.push(new THREE.Vector2(0.38 + 0.08 * k, k * 0.36)); } const m = new THREE.Mesh(new THREE.LatheGeometry(pr, 28), new THREE.MeshStandardMaterial({ color: 0x8a6440, roughness: 0.8, side: THREE.DoubleSide })); m.castShadow = true; g.add(m);
  for (const y of [0.06, 0.3]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.39 + y * 0.22, 0.012, 6, 28), M({ color: 0x3a3634, metalness: 0.6 })); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
  const wM = M({ color: 0x8a7a5a, roughness: 0.1 }); const ws = new THREE.Mesh(new THREE.CircleGeometry(0.44, 28), wM); ws.rotation.x = -Math.PI / 2; ws.position.y = 0.3; g.add(ws); const sch = new THREE.Group(); g.add(sch); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.1 + (i % 5) * 0.06; sch.add(sphere(0.025 + (i % 3) * 0.012, schaumM, Math.cos(a) * r, 0.31, Math.sin(a) * r, 8)); }
  const brett = new THREE.Group(); brett.position.set(0, 0.25, -0.2); brett.rotation.x = -0.35; g.add(brett); brett.add(box(0.4, 0.6, 0.03, holz, 0, 0.1, 0)); for (let i = 0; i < 9; i++) brett.add(cyl(0.012, 0.012, 0.34, M({ color: 0xb8b8b0, metalness: 0.6, roughness: 0.35 }), 0, -0.05 + i * 0.04, 0.02, 6)).children.at(-1).rotation.z = Math.PI / 2;
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData = { wM, sch }; return g; })(); prop(zuber);
const westeLos = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#ece2cc'; x.fillRect(0, 0, 256, 256); let sd = 11; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < 7000; i++) { x.strokeStyle = r() < 0.5 ? 'rgba(0,0,0,0.2)' : 'rgba(255,240,220,0.14)'; x.lineWidth = 1.1; const px = r() * 256, py = r() * 256, a = 1.35 + (r() - 0.5) * 0.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * 9, py + Math.sin(a) * 9); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); const fm = new THREE.MeshStandardMaterial({ map: t, roughness: 1, side: THREE.DoubleSide });
  const sh = new THREE.Shape(); sh.moveTo(-0.24, -0.32); sh.lineTo(0.24, -0.32); sh.lineTo(0.25, 0.18); sh.lineTo(0.13, 0.3); sh.lineTo(0.06, 0.12); sh.lineTo(-0.06, 0.12); sh.lineTo(-0.13, 0.3); sh.lineTo(-0.25, 0.18); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }); geo.translate(0, 0, -0.015); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 + 0.5, uv.getY(i) * 2 + 0.5);
  const m = new THREE.Mesh(geo, fm); m.castShadow = true; const g = new THREE.Group(); g.add(m); g.userData = { fm, set: k => fm.color.copy(new THREE.Color().setRGB(0.23, 0.135, 0.07)).lerp(new THREE.Color(1, 1, 1), k) }; return g; })();
E.scene.add(westeLos); prop(westeLos);
// Geldbeutel (leer)
const beutel = (() => { const g = new THREE.Group(); const lm = M({ color: 0x5a3a22, roughness: 0.6 }), im = M({ color: 0x3a2416, roughness: 0.7 }), nm = M({ color: 0xc8a060, roughness: 0.5 });
  for (const sd of [-1, 1]) { const h = new THREE.Group(); h.rotation.z = sd * 0.35; g.add(h); h.add(box(0.1, 0.004, 0.085, lm, sd * 0.05, 0, 0, 0.002)); h.add(box(0.085, 0.003, 0.07, im, sd * 0.05, 0.0035, 0, 0.002)); h.add(box(0.07, 0.006, 0.018, im, sd * 0.05, 0.006, 0.02, 0.002)); h.add(box(0.1, 0.002, 0.002, nm, sd * 0.05, 0.003, 0.041)); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })(); E.scene.add(beutel); prop(beutel);
// Fliegen, die zur Ziege ziehen (eigene Gruppe, etwas größer)
const fliegenZ = (() => { const g = new THREE.Group(); E.scene.add(g); const fb = M({ color: 0x15151a, roughness: 0.4 }), fw = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < 7; i++) { const f = new THREE.Group(); const b = sphere(0.02, fb, 0, 0, 0, 8); b.scale.set(1, 0.8, 1.4); f.add(b); for (const sd of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.025, 8), fw); w.scale.set(0.6, 1, 1); w.position.set(sd * 0.02, 0.01, -0.004); w.rotation.set(-Math.PI / 2, 0, sd * 0.5); f.add(w); } g.add(f); } return g; })(); prop(fliegenZ);
// Handy (Rückblende) + Kommode mit Schublade (wie Folge 0–2)
const phone = (() => { const g = new THREE.Group(); const c = document.createElement('canvas'); c.width = 270; c.height = 560; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  g.add(box(0.075, 0.155, 0.01, M({ color: 0x1a1a22, roughness: 0.3, metalness: 0.4 }), 0, 0, 0, 0.008)); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.142), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scr.position.z = 0.0056; g.add(scr);
  const glow = new THREE.PointLight(0xb8d0ff, 0, 1.4, 2); glow.position.set(0, 0, 0.12); g.add(glow); g.userData = { c, x: c.getContext('2d'), t, glow }; return g; })();
E.scene.add(phone); prop(phone);
{ const x = phone.userData.x; const g = x.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#ff6a8a'); g.addColorStop(1, '#7a3ad0'); x.fillStyle = g; x.fillRect(0, 0, 270, 560); x.font = '120px "Noto Color Emoji"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('💚', 135, 250); x.fillStyle = '#fff'; x.font = 'bold 34px Poppins'; x.fillText('1 Nachricht', 135, 380); phone.userData.t.needsUpdate = true; }
const KOM = V(-0.7, HU.FY, -5.82); const schub = new THREE.Group();
{ const km = M({ color: 0x6a4a2e, roughness: 0.8 }); const g = new THREE.Group(); g.position.copy(KOM); E.scene.add(g); g.add(box(0.9, 0.78, 0.45, km, 0, 0.39, 0)); g.add(box(0.94, 0.04, 0.48, M({ color: 0x5a3c22 }), 0, 0.8, 0));
  g.add(box(0.84, 0.3, 0.02, M({ color: 0x5a3c22 }), 0, 0.2, 0.226)); g.add(sphere(0.022, M({ color: 0x2a2a2a, metalness: 0.6 }), 0, 0.2, 0.245, 10));
  schub.position.set(0, 0.58, 0); g.add(schub); schub.add(box(0.84, 0.3, 0.02, M({ color: 0x5a3c22 }), 0, 0, 0.226), sphere(0.022, M({ color: 0x2a2a2a, metalness: 0.6 }), 0, 0, 0.245, 10)); schub.add(box(0.8, 0.02, 0.42, km, 0, -0.13, 0.02)); for (const sx of [-0.4, 0.4]) schub.add(box(0.02, 0.24, 0.42, km, sx, -0.02, 0.02)); schub.add(box(0.8, 0.24, 0.02, km, 0, -0.02, -0.19));
  g.add(cyl(0.06, 0.05, 0.12, M({ color: 0xc8b890, roughness: 0.6 }), 0.3, 0.86, -0.05, 12)); g.add(sphere(0.05, M({ color: 0xe8e0c8 }), -0.25, 0.85, 0, 10)); }
const schubLicht = new THREE.PointLight(0xb8d0ff, 0, 1.5, 2); schubLicht.position.set(0, 0.1, 0.1); schub.add(schubLicht);
function setSchub(open, shake = 0, t = 0) { schub.position.z = open * 0.34; schub.position.x = shake ? Math.sin(t * 90) * 0.006 * shake : 0; schub.rotation.z = shake ? Math.sin(t * 70) * 0.012 * shake : 0; }

const HUHN0 = HU.huehner.map(h => [h.position.clone(), h.rotation.y]);
onHide.push(() => { HU.root.visible = true; westeLos.scale.setScalar(1); setSchub(0); schubLicht.intensity = 0; HU.ziege.position.set(7.0, 0, 4.6); HU.ziege.rotation.set(0, -2.4, 0); HU.ziege.userData.head.rotation.set(0.15, 0, 0);
  HU.huehner.forEach((h, i) => { h.position.copy(HUHN0[i][0]); h.rotation.set(0, HUHN0[i][1], 0); h.scale.setScalar(1); h.userData.head.rotation.set(0, 0, 0); });
  MU.fx.userData.flies.forEach(f => { f.scale.setScalar(1); f.rotation.set(0, 0, 0); }); for (const U of [MU, CU]) { U.head.rotation.set(0, 0, 0); U.weste.visible = true; U.hideFlies = false; U.setMouthOpen(0); } MU.setStink(1.4); MU.setWeste(0); CU.setWeste(1); CU.setStink(0); mi.rotation.x = 0;
  armSchaum.forEach(g => g.visible = false); kopfSchaum.forEach(g => g.visible = false); armSchaumM.color.copy(WEISS); wasser(false, 0); if (vorhang) { vorhang.position.y = VH0[0]; vorhang.scale.y = VH0[1]; } if (stange) stange.position.y = 1.88;
  fass.visible = true; fass.userData.sch.visible = false; HU.axt.visible = true; phone.userData.glow.intensity = 0;
  gu.userData.setPose('sitz'); gu.userData.head.rotation.set(0, 0, 0); gu.userData.arme.forEach((a, i) => a.rotation.set(-0.7, 0, (i ? 1 : -1) * 0.15)); gu.userData.body.position.set(0, 0, 0); });

// ---------- Hilfsfunktionen ----------
function faceCam(d, k, o = {}) { const ty = o.ty ?? 0.1, d0 = o.d0 ?? 1.9, d1 = o.d1 ?? 1.55, sx = o.sx ?? 0.25, dy = o.dy ?? 0.04; const tg = head(d, ty); const a = d.rotation.y + (o.ang ?? 0);
  const at = (dist) => V(tg.x + Math.sin(a) * dist + Math.cos(a) * sx, tg.y + dy, tg.z + Math.cos(a) * dist - Math.sin(a) * sx);
  const p = at(d0).lerp(at(d1), ease(k)); return { pos: p, target: tg.clone().add(V(0, o.tdy ?? -0.06, 0)), fov: o.fov ?? 34, shadow: 3 }; }
// Kamera vor einer Figur auf Höhe y (Ganzkörper/halbnah)
function frontCam(d, k, o = {}) { const a = d.rotation.y + (o.ang ?? 0); const b = d.position; const y = o.y ?? 1.1, d0 = o.d0 ?? 3.2, d1 = o.d1 ?? 2.8, sx = o.sx ?? 0.2, ch = o.ch ?? y + 0.15;
  const at = (dist) => V(b.x + Math.sin(a) * dist + Math.cos(a) * sx, ch, b.z + Math.cos(a) * dist - Math.sin(a) * sx); return { pos: at(d0).lerp(at(d1), ease(k)), target: V(b.x, y, b.z), fov: o.fov ?? 42, shadow: o.shadow ?? 4 }; }
const VNP = [-0.6, 0, 4.4];
const SITZ = [-4.05, 0, 3.75], SITZ_RY = 0.1; const hocker = stump(0.24, 0.42, SITZ[0], 0, SITZ[2] - 0.08); E.scene.add(hocker);
const sniff = (d) => { const U = d.userData; U.arms[0].rotation.set(-1.25, 0, 0.55); U.elbows[0].rotation.set(-1.7, -0.3, 0); U.head.rotation.set(0.5, -0.15, 0); d.updateMatrixWorld(true); };
const naseZu = (d) => { const U = d.userData; U.arms[1].rotation.set(-1.75, 0, -0.42); U.elbows[1].rotation.set(-2.0, 0.3, 0); d.updateMatrixWorld(true); };
const handVor = (d, i = 0) => { const U = d.userData; U.arms[i].rotation.set(-1.15, 0, i ? -0.25 : 0.25); U.elbows[i].rotation.set(-0.5, i ? 0.3 : -0.3, 0); d.updateMatrixWorld(true); return wpos(U.hands[i], [0, -0.1, 0.05]); };
const handHoch = (d, i = 0) => { const U = d.userData; U.arms[i].rotation.set(-2.05, 0, i ? -0.35 : 0.35); U.elbows[i].rotation.set(-0.95, i ? 0.3 : -0.3, 0); d.updateMatrixWorld(true); return wpos(U.hands[i], [0, -0.09, 0.04]); };
const beideVor = (d) => { const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-1.2, 0, (i ? -1 : 1) * 0.12); U.elbows[i].rotation.set(-0.45, 0, 0); }); d.updateMatrixWorld(true); const a = wpos(U.hands[0], [0, -0.1, 0.04]), b = wpos(U.hands[1], [0, -0.1, 0.04]); return a.add(b).multiplyScalar(0.5); };
// Fliegen der Figur: kreisen (fall = 0) bzw. fallen nacheinander zu Boden (fall 0…1)
function fliegenFall(d, fall, t) { const U = d.userData, fx = U.fx; d.updateMatrixWorld(true); const lp = d.worldToLocal(U.head.localToWorld(V(0, 0.18, 0)));
  fx.userData.flies.forEach((f, i) => { const sd = f.userData.seed; const a = t * (1.6 + i * 0.13) + sd * 3; const Rr = 0.26 + 0.05 * Math.sin(t * 2.3 + sd); f.scale.setScalar(2.2); f.visible = true;
    const p0 = V(lp.x + Math.cos(a) * Rr, lp.y - 0.05 + 0.07 * Math.sin(t * 3.1 + sd * 2), lp.z + Math.sin(a) * Rr * 0.8 + 0.1); const k = clamp(fall * 1.8 - i * 0.11);
    if (k <= 0) { f.position.copy(p0); f.rotation.set(0, -a, 0); return; } const g = k * k; const a0 = sd * 3; const pg = V(Math.cos(a0) * 0.32, 0.03, 0.25 + Math.sin(a0) * 0.18);
    f.position.lerpVectors(p0, pg, g); f.position.x += Math.sin(k * 14 + i) * 0.04 * (1 - k); f.rotation.set(Math.PI * Math.min(1, k * 1.3), -a0, Math.sin(k * 20) * 0.3); }); }
function flash(x, p, t, n = 6, r = 120, col = '#fff6d8') { if (!p) return; x.save(); for (let i = 0; i < n; i++) { const f = (t * 0.9 + i / n) % 1; const a = i * 2.4 + t * 0.4; const rr2 = r * (0.5 + 0.5 * ((i * 37) % 10) / 10) * s; const X = p[0] + Math.cos(a) * rr2, Y = p[1] + Math.sin(a) * rr2 * 0.9 - f * 30 * s; const sz = Math.sin(f * Math.PI) * 22 * s;
    x.globalAlpha = Math.sin(f * Math.PI); x.fillStyle = col; x.beginPath(); x.moveTo(X, Y - sz); x.quadraticCurveTo(X, Y, X + sz, Y); x.quadraticCurveTo(X, Y, X, Y + sz); x.quadraticCurveTo(X, Y, X - sz, Y); x.quadraticCurveTo(X, Y, X, Y - sz); x.fill(); } x.restore(); }
function regen(x, t, a = 1) { x.save(); x.strokeStyle = 'rgba(210,225,240,0.55)'; x.lineCap = 'round'; x.globalAlpha = a; for (let i = 0; i < 140; i++) { const sx = ((i * 97.3) % 1080) * s, sp = 1500 + (i % 7) * 200; const y = ((t * sp + i * 311) % 2200 - 200) * s; x.lineWidth = (2 + (i % 3)) * s; x.beginPath(); x.moveTo(sx, y); x.lineTo(sx - 10 * s, y + 46 * s); x.stroke(); } x.restore(); }
function gestank(x, p, t, col = 'rgba(140,210,60,0.8)', n = 5, h = 320) { if (!p) return; x.save(); x.strokeStyle = col; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const f = (t * 0.6 + i / n) % 1; x.globalAlpha = Math.sin(f * Math.PI) * 0.9; x.lineWidth = 12 * s; x.beginPath();
    for (let j = 0; j < 14; j++) { const yy = p[1] - (f * 80 + j * h / 14) * s, xx = p[0] + (i - (n - 1) / 2) * 60 * s + Math.sin(j * 0.7 + t * 3 + i) * 22 * s; j ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); } x.restore(); }
function dampf(x, p, t) { if (!p) return; x.save(); x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineCap = 'round'; for (let i = 0; i < 3; i++) { x.lineWidth = 10 * s; x.globalAlpha = 0.6; x.beginPath(); for (let j = 0; j < 12; j++) { const yy = p[1] - j * 22 * s, xx = p[0] + (i - 1) * 40 * s + Math.sin(j * 0.6 + t * 4 + i) * 14 * s; j ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); } x.restore(); }
function schrei(x, p, t) { if (!p) return; x.save(); x.strokeStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 4; i++) { const f = (t * 2.2 + i / 4) % 1; x.globalAlpha = 1 - f; x.lineWidth = 8 * s; x.beginPath(); x.arc(p[0], p[1], (60 + f * 420) * s, -2.6, -0.5); x.stroke(); } x.restore(); }
function eis(x, t) { x.save(); x.font = `${70 * s}px "Noto Color Emoji"`; x.textAlign = 'center'; for (let i = 0; i < 8; i++) { const f = (t * 0.4 + i / 8) % 1; x.globalAlpha = Math.sin(f * Math.PI) * 0.9; x.fillText('❄️', ((i * 173) % 1000 + 40) * s, (500 + ((i * 251) % 700) - f * 200) * s); } x.restore(); }
function thermo(x, k, X = 880, Y = 760) { x.save(); x.scale(s, s); x.translate(X, Y); HUD.panel(x, -70, -260, 140, 470, 30, 'rgba(14,16,24,0.85)'); x.fillStyle = '#3a3e4a'; x.beginPath(); x.roundRect(-18, -220, 36, 330, 18); x.fill();
  const h = 300 * k; const g = x.createLinearGradient(0, 110, 0, -220); g.addColorStop(0, '#4ab8f0'); g.addColorStop(1, '#ff5a3a'); x.fillStyle = g; x.beginPath(); x.roundRect(-12, 110 - h, 24, h + 20, 12); x.fill(); x.beginPath(); x.arc(0, 140, 40, 0, 7); x.fillStyle = k > 0.5 ? '#ff7a3a' : '#4ab8f0'; x.fill();
  HUD.txt(x, `${Math.round(8 + 30 * k)}°`, 0, 210 - 3, { px: 40, align: 'center', col: '#fff' }); x.restore(); }
function uhr(x, k, X = 200, Y = 760) { x.save(); x.scale(s, s); x.translate(X, Y); x.fillStyle = 'rgba(14,16,24,0.85)'; x.beginPath(); x.arc(0, 0, 120, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 8; x.beginPath(); x.arc(0, 0, 96, 0, 7); x.stroke();
  x.lineCap = 'round'; const a = -Math.PI / 2 + k * Math.PI * 2 * 3; x.lineWidth = 10; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 70, Math.sin(a) * 70); x.stroke(); const b = -Math.PI / 2 + k * Math.PI / 2; x.lineWidth = 14; x.strokeStyle = '#ffd43b'; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(b) * 48, Math.sin(b) * 48); x.stroke(); x.restore(); }
const GEH = [5.0, 0, 5.4];
function ziegeAt(p, ry, hx = 0, hy = 0) { const z = HU.ziege; z.position.set(...p); z.rotation.set(0, ry, 0); z.userData.head.rotation.set(0.15 + hx, hy, 0); return z; }
const inDusche = (d, face, t, o = {}) => { const p = wpos(D, [o.x ?? 0, 0.12, o.z ?? 0.05]); place(d, [p.x, 0.12, p.z], DUSCH_RY + (o.ry ?? 0), {}, face, t); d.userData.weste.visible = false; d.userData.hideFlies = true; if (vorhang) { vorhang.scale.y = 0.72; vorhang.position.y = 0.98; } if (stange) stange.position.y = 1.53; return d; };
const duschCam = (k, o = {}) => { const a = DUSCH_RY + (o.ang ?? 0); const b = DUSCH; const at = (dd, h) => V(b.x + Math.sin(a) * dd + Math.cos(a) * (o.sx ?? 0.15), h, b.z + Math.cos(a) * dd - Math.sin(a) * (o.sx ?? 0.15)); return { pos: at(o.d0 ?? 3.0, o.h0 ?? 1.7).lerp(at(o.d1 ?? 2.7, o.h1 ?? 1.7), ease(k)), target: V(b.x, o.ty ?? 1.55, b.z), fov: o.fov ?? 40, shadow: 4 }; };

// ---------- Schnappschüsse ----------
const snap = (setup, c, mode) => { hideAll(); setup(); const m = E.setMode('day', mode); E.render(c, m); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(E.renderer.domElement, 0, 0); return cv; };
const SNAP_STEFFI = snap(() => { place(st, [-6.5, 0, 7.2], 0.3); st.userData.laecheln(0.6); }, { pos: V(-6.3, 1.62, 8.6), target: V(-6.45, 1.56, 7.2), fov: 34, shadow: 3 }, TAG);
const VNC = (() => { place(mi, VNP, 0.06); const b = V(...VNP); return { pos: V(b.x + 0.12, 1.45, b.z + 2.15), target: V(b.x, 1.28, b.z), fov: 36, shadow: 3 }; })();
const SNAP_VORHER = snap(() => { place(mi, VNP, 0.06, {}, 'neutral', 0.4); MU.setStink(2.0); MU.setWeste(0); mi.userData.update(1.3); }, VNC, TAG);
const SNAP_NACHHER = snap(() => { place(miC, VNP, 0.06, {}, 'grin', 0.4); CU.setMouthOpen(0.6); CU.setWeste(1); miC.userData.update(1.3); }, VNC, TAG);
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
// 0 Das ist Michael. – Hof, Stinkwolke, Fliegen
SH[0] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'smug', t); MU.setStink(1.6);
  return { c: frontCam(d, k, { y: 1.15, d0: 3.6, d1: 3.1, sx: 0.3, fov: 42 }), mode: TAG, draw: x => bigLabel(x, '🧔 MICHAEL', [540, 330], since(t, 0.15, 0.25)) }; }];
// 1 Michael riecht an seiner Weste.
SH[1] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'neutral', t); sniff(d); MU.setStink(2.2); if (k > 0.55) d.userData.setFace('angst');
  return { c: frontCam(d, k, { y: 1.42, d0: 2.0, d1: 1.75, sx: 0.25, ch: 1.6, fov: 38 }), mode: TAG, draw: x => { gestank(x, proj(wpos(d.userData.torso, [0, 0.5, 0.15])), t, 'rgba(140,210,60,0.7)', 3, 260); bigLabel(x, '👃 SNIFF …', [540, 330], since(t, Ws(1, 'riecht') - 0.1, 0.2)); } }; }];
// 2 Die Fliegen fallen in Ohnmacht.
SH[2] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'angst', t); sniff(d); MU.setStink(2.2); const f0 = Ws(2, 'fallen') - 0.15; fliegenFall(d, clamp((t - f0) / 1.1), t); const fl = d.userData.fx.userData.flies[2];
  return { c: frontCam(d, k, { y: 1.0, d0: 3.1, d1: 2.8, sx: 0.25, ch: 1.15, fov: 46 }), mode: TAG, draw: x => { if (t > f0 + 0.8) HUD.arrowLabel(x, s, 'K.O. 😵‍💫', proj(wpos(fl)), [760, 1150], since(t, f0 + 0.8, 0.2)); bigLabel(x, '🪰💫 OHNMACHT', [540, 330], since(t, Ws(2, 'ohnmacht') - 0.3, 0.2), '#ff6a6a'); } }; }];
// 3 Rückblende: vor drei Tagen klingelt das Handy
SH[3] = [(k, t) => { hideAll(); HU.setInnen(true); setSchub(0, 1, t); schubLicht.intensity = 0.6 + 0.4 * Math.sin(t * 20);
    return { c: cam([KOM.x + 0.4, KOM.y + 1.2, KOM.z + 1.6], [KOM.x + 0.3, KOM.y + 1.1, KOM.z + 1.3], [KOM.x, KOM.y + 0.55, KOM.z + 0.2], [KOM.x, KOM.y + 0.58, KOM.z + 0.2], k, 44, 3), mode: NACHT_IN, draw: x => { HUD.badge(x, s, '⏪ VOR 3 TAGEN', 1, HUD.COL.lila); bigLabel(x, '📳 BRRRR', [540, 600], since(t, Ws(3, 'handy') - 0.6, 0.15), '#fff'); } }; },
  (k, t) => { hideAll(); HU.setInnen(true); const d = place(miW, [0.2, HU.FY, -3.8], -0.25, {}, 'shock', t); handsPhone(d); phone.userData.glow.intensity = 0.8; place(gu, [0.62, HU.FY, -3.55], -0.6); gu.userData.head.rotation.set(-0.4, 0.3, 0);
    return { c: faceCam(d, k, { d0: 2.3, d1: 2.05, sx: 0.3, ty: 0.0, tdy: -0.2, fov: 40 }), mode: NACHT_IN, draw: x => HUD.badge(x, s, '⏪ VOR 3 TAGEN', 1, HUD.COL.lila) }; }];
// 4 Ein Match mit Steffi.
SH[4] = [(k, t) => { hideAll(); HU.setInnen(true); const d = place(miW, [0.2, HU.FY, -3.8], -0.25, {}, 'shock', t); handsPhone(d); phone.userData.glow.intensity = 0.9;
  return { c: faceCam(d, k, { d0: 2.3, d1: 2.15, sx: 0.3, ty: 0.0, tdy: -0.15, fov: 40 }), mode: NACHT_IN, draw: x => { dim(0.4)(x); phoneMatch(x, since(t, S(4) - 0.05, 0.25), since(t, Ws(4, 'steffi') - 0.35, 0.6)); HUD.badge(x, s, '⏪ VOR 3 TAGEN', 1, HUD.COL.lila); } }; }];
// 5 Das Problem:
SH[5] = [(k, t) => { hideAll(); HU.setStrahlen(false); place(mi, [0, 0, 5.2], 0, {}, 'sad', t);
  return { c: cam([0.3, 1.5, 8.2], [0.9, 3.6, 10.6], [0, 1.1, 5.2], [0, 0.9, 4.8], k, 44, 10), mode: ABEND, draw: x => bigLabel(x, '⚠️ DAS PROBLEM', [540, 330], since(t, S(5), 0.2), '#ff6a6a') }; }];
// 6 seit fünf Jahren keinen Menschen / Date in elf Tagen
SH[6] = [(k, t) => { hideAll(); const d = place(mi, [0, 0, 5.2], 0.2, {}, 'angst', t); return { c: faceCam(d, k, { d0: 2.2, d1: 1.8, sx: -0.25, ty: 0.05, tdy: -0.12, fov: 38 }), mode: ABEND, draw: x => bigLabel(x, '👥 5 JAHRE KEIN MENSCH', [540, 330], since(t, Ws(6, 'menschen') - 0.4, 0.2), '#ffd43b') }; },
  (k, t) => { hideAll(); HU.setStrahlen(false); const d = place(mi, [0, 0, 5.2], 0.2, {}, 'shock', t); d.userData.arms.forEach((a, i) => a.rotation.set(-0.3, 0, (i ? -1 : 1) * 0.5)); d.updateMatrixWorld(true);
    return { c: cam([1.3, 1.4, 8.0], [1.0, 1.4, 7.4], [0, 1.2, 5.2], [0, 1.25, 5.2], k, 42, 6), mode: ABEND, draw: x => bigLabel(x, '📅 DATE IN 11 TAGEN', [540, 330], since(t, Ws(6, 'elf') - 0.2, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 58) }; }];
// 7–8 Ihr habt kommentiert: Waschen. – Kommentar-Karte, Badge TAG 3
const KOMM = t => x => { HUD.badge(x, s, 'TAG 3', since(t, S(7), 0.2), HUD.COL.gruen); HUD.comment(x, s, W, H, 'moosmama_', 'WASCHEN!!! ich kann ihn durchs handy riechen 🤢🧼', since(t, S(7) + 0.05, 0.35), { likes: '5.212', tag: '· Folge 1', y: 300 }); };
SH[7] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'neutral', t); MU.setStink(1.8); return { c: faceCam(d, k, { d0: 2.1, d1: 1.9, sx: 0.25, ty: 0.0, tdy: 0.05, fov: 38 }), mode: TAG, draw: KOMM(t) }; }];
SH[8] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'shock', t); MU.setStink(1.8); return { c: faceCam(d, k, { d0: 1.6, d1: 1.45, sx: 0.2, ty: 0.0, tdy: 0.0, fov: 36 }), mode: TAG, draw: x => { KOMM(t)(x); bigLabel(x, '🧼 WASCHEN', [540, 1150], since(t, S(8) - 0.05, 0.15), '#7ad0f0', 'rgba(14,16,24,0.85)', 70); } }; }];
// 9 Seit fünf Jahren wäscht sich Michael nur, wenn es regnet. – Regen, Arme ausgebreitet
SH[9] = [(k, t) => { hideAll(); HU.setStrahlen(false); const d = place(mi, [0.2, 0, 5.0], 0.15, { present: true }, 'grin', t); d.userData.setMouthOpen(0.4); MU.head.rotation.set(-0.35, 0, 0); d.updateMatrixWorld(true);
    return { c: frontCam(d, k, { y: 1.2, d0: 4.2, d1: 3.6, sx: 0.4, ch: 1.5, fov: 44 }), mode: REGEN, draw: x => { regen(x, t); bigLabel(x, '🌧️ = DUSCHE', [540, 330], since(t, Ws(9, 'regnet') - 0.3, 0.2), '#7ad0f0'); } }; },
  (k, t) => { hideAll(); HU.setStrahlen(false); const d = place(mi, [0.2, 0, 5.0], 0.15, { present: true }, 'grin', t); d.userData.setMouthOpen(0.5); MU.head.rotation.set(-0.35, 0, 0); d.updateMatrixWorld(true);
    return { c: faceCam(d, k, { d0: 1.6, d1: 1.4, sx: 0.2, ty: 0.0, tdy: -0.05, fov: 36 }), mode: REGEN, draw: x => { regen(x, t); HUD.arrowLabel(x, s, 'SHAMPOO: 🌧️', proj(head(d, 0.22)), [300, 560], since(t, S(9) + 1.2, 0.25)); } }; }];
// 10 Erster Plan: – Feuerstelle mit Kessel
const kocht = (t) => { HU.setFeuer(true); kessel.visible = true; kessel.userData.bub.forEach((b, i) => { const f = (t * 1.3 + i / 7) % 1; b.scale.setScalar(0.4 + f); b.visible = f < 0.9; }); };
SH[10] = [(k, t) => { hideAll(); kocht(t); const d = place(mi, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, 'smug', t); const U = d.userData; U.arms[0].rotation.set(-1.2, 0, 0.35); U.elbows[0].rotation.set(-0.6, 0, 0); d.updateMatrixWorld(true);
  const hp = wpos(U.hands[0], [0, -0.1, 0.04]); ruehr.visible = true; ruehr.position.copy(hp).add(V(0.0, -0.2, 0.08)); ruehr.rotation.set(0.6, 0, -0.3);
  return { c: cam([-2.3, 1.55, 7.6], [-2.5, 1.5, 7.2], [-4.4, 0.8, 4.3], [-4.4, 0.8, 4.3], k, 46, 5), mode: TAG, draw: x => bigLabel(x, '🔥 NATUR-PLAN 1', [540, 330], since(t, S(10), 0.2), '#ffd43b') }; }];
// 11 Seife selber machen. – rühren
const ruehren = (d, t) => { const U = d.userData; const w = Math.sin(t * 5); U.arms[0].rotation.set(-1.25 + w * 0.08, w * 0.15, 0.3); U.elbows[0].rotation.set(-0.7, 0, 0); d.updateMatrixWorld(true); const tip = kessel.userData.top.clone().add(V(Math.cos(t * 5) * 0.08, 0, Math.sin(t * 5) * 0.08)); const hp = wpos(U.hands[0], [0, -0.1, 0.04]);
  ruehr.visible = true; ruehr.position.copy(hp.clone().add(tip).multiplyScalar(0.5)); ruehr.scale.y = hp.distanceTo(tip) / 0.8 * 1.02; ruehr.quaternion.setFromUnitVectors(V(0, 1, 0), hp.clone().sub(tip).normalize()); };
SH[11] = [(k, t) => { hideAll(); kocht(t); const d = place(mi, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, 'smug', t); ruehren(d, t);
  return { c: cam([-2.4, 1.5, 7.3], [-2.55, 1.48, 7.0], [-4.4, 0.8, 4.3], [-4.4, 0.8, 4.3], k, 46, 4), mode: TAG, draw: x => { dampf(x, proj(kessel.userData.top), t); bigLabel(x, '🧼 SEIFE SELBST GEMACHT', [540, 330], since(t, Ws(11, 'seife') - 0.2, 0.2), '#ffd43b'); } }; }];
// 12 Asche und Tierfett, über dem Feuer gekocht. – Nah am Kessel
SH[12] = [(k, t) => { hideAll(); kocht(t); const tp = kessel.userData.top; fett.visible = true; const fk = clamp((t - Ws(12, 'tierfett')) / 0.6); fett.position.set(tp.x - 0.05, tp.y + 0.35 * (1 - fk * fk) + 0.01, tp.z + 0.04); fett.scale.set(1.3, 0.8, 1).multiplyScalar(1 - fk * 0.4);
  return { c: cam([tp.x + 0.75, tp.y + 0.6, tp.z + 1.05], [tp.x + 0.6, tp.y + 0.5, tp.z + 0.9], [tp.x + 0.1, tp.y - 0.05, tp.z + 0.1], [tp.x + 0.08, tp.y - 0.05, tp.z + 0.1], k, 42, 2), mode: TAG,
    draw: x => { dampf(x, proj(tp), t); HUD.arrowLabel(x, s, 'ASCHE ⚱️', proj(tp.clone().add(V(0.08, -0.02, 0.05))), [780, 620], since(t, Ws(12, 'asche') - 0.15, 0.25)); HUD.arrowLabel(x, s, 'TIERFETT 🥓', proj(fett.position), [300, 560], since(t, Ws(12, 'tierfett') - 0.15, 0.25)); } }; }];
// 13 Leider riecht die Seife schlimmer als Michael. – Nase zu, Günther flieht
SH[13] = [(k, t) => { hideAll(); kocht(t); const d = place(mi, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, 'angst', t); naseZu(d); ruehren(d, t);
    return { c: faceCam(d, k, { d0: 1.8, d1: 1.6, sx: -0.3, ty: 0.0, tdy: -0.15, fov: 38 }), mode: TAG, draw: x => { gestank(x, proj(kessel.userData.top), t, 'rgba(150,120,40,0.85)', 5, 420); bigLabel(x, '🤢 SCHLIMMER ALS MICHAEL', [540, 330], since(t, Ws(13, 'schlimmer') - 0.2, 0.2), '#ff6a6a'); } }; },
  (k, t) => { hideAll(); kocht(t); place(mi, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, 'angst', t); naseZu(mi); const u = ease(clamp(k * 1.1)); place(gu, [-3.0 + u * 1.2, 0, 2.6 + u * 1.5], 0.68); gu.userData.setPose('vier'); gu.position.y = Math.abs(Math.sin(t * 18)) * 0.04;
    const gp = gu.position; return { c: { pos: V(gp.x + 1.0, 0.95, gp.z + 2.2), target: V(gp.x, 0.3, gp.z), fov: 46, shadow: 4 }, mode: TAG, draw: x => { gestank(x, proj(kessel.userData.top), t, 'rgba(150,120,40,0.85)', 4, 360); bigLabel(x, '🦝💨 SOGAR GÜNTHER', [540, 330], since(t, S(13) + 1.0, 0.2), '#ffd43b'); } }; }];
// 14 Zweiter Plan: – Dusch-Hütte
SH[14] = [(k, t) => { hideAll(); inDusche(mi, 'smug', t); const a = DUSCH_RY;
  return { c: cam([DUSCH.x + Math.sin(a) * 4.6 + 1.0, 2.0, DUSCH.z + Math.cos(a) * 4.6], [DUSCH.x + Math.sin(a) * 4.0 + 0.8, 1.9, DUSCH.z + Math.cos(a) * 4.0], [DUSCH.x, 1.5, DUSCH.z], [DUSCH.x, 1.6, DUSCH.z], k, 46, 6), mode: TAG, draw: x => bigLabel(x, '🚿 NATUR-PLAN 2', [540, 330], since(t, S(14), 0.2), '#ffd43b') }; }];
// 15 die Regenfass-Dusche. – Blick hoch zum Fass
SH[15] = [(k, t) => { hideAll(); inDusche(mi, 'smug', t); const U = mi.userData; U.arms[1].rotation.set(-2.6, 0, -0.3); U.elbows[1].rotation.set(-0.3, 0, 0); mi.updateMatrixWorld(true); const fp = wpos(D, [0, 3.1, 0]);
  return { c: duschCam(k, { d0: 3.6, d1: 3.3, h0: 1.5, h1: 1.45, ty: 2.45, fov: 50, sx: 0.5 }), mode: TAG, draw: x => HUD.arrowLabel(x, s, 'REGENFASS 🛢️', proj(fp), [300, 560], since(t, Ws(15, 'regenfass-dusche') - 0.2, 0.25)) }; }];
// 16 Das Wasser ist eiskalt.
SH[16] = [(k, t) => { hideAll(); const d = inDusche(mi, 'shock', t); wasser(true, t); const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.6 + Math.sin(t * 40 + i) * 0.04, 0, (i ? -1 : 1) * 0.25); U.elbows[i].rotation.set(-2.1, 0, (i ? 1 : -1) * 0.3); }); d.position.x += Math.sin(t * 50) * 0.008; d.updateMatrixWorld(true);
  return { c: duschCam(k, { d0: 2.1, d1: 1.9, h0: 1.85, h1: 1.85, ty: 1.72, fov: 38 }), mode: KALT, draw: x => { eis(x, t); bigLabel(x, '🥶 EISKALT', [540, 330], since(t, Ws(16, 'eiskalt') - 0.3, 0.2), '#7ad0f0'); } }; }];
// 17 Michael schreit so laut, dass die Hühner vor Schreck Eier legen.
SH[17] = [(k, t) => { hideAll(); const d = inDusche(mi, 'shock', t); wasser(true, t); d.userData.setMouthOpen(1); MU.head.rotation.set(-0.3, 0, 0); const U = d.userData; U.arms.forEach((a, i) => a.rotation.set(-2.7, 0, (i ? -1 : 1) * 0.5)); d.updateMatrixWorld(true);
    return { c: duschCam(k, { d0: 1.8, d1: 1.6, h0: 1.9, h1: 1.92, ty: 1.8, fov: 38, sx: 0.1 }), mode: KALT, draw: x => { schrei(x, proj(head(d, 0.0)), t); bigLabel(x, 'AAAAAAH!!', [540, 330], since(t, Ws(17, 'schreit') - 0.15, 0.15), '#ff6a6a', 'rgba(14,16,24,0.88)', 72); } }; },
  (k, t) => { hideAll(); const t0 = Ws(17, 'eier') - 0.35; HU.huehner.forEach((h, i) => { const ti = t0 + i * 0.1; const j = clamp((t - ti) / 0.35); h.position.set(5.3 + i * 0.55, Math.sin(j * Math.PI) * 0.35, 5.0 + (i % 2) * 0.25); h.rotation.set(0, Math.PI * 0.15 + (i - 1.5) * 0.15, 0); h.userData.head.rotation.set(j > 0 && j < 1 ? -0.5 : 0, 0, 0);
      const e = eier[i]; e.visible = t > ti + 0.18; e.position.set(h.position.x - 0.03, 0.03, 5.0 + (i % 2) * 0.25 - 0.12); });
    return { c: cam([6.15, 1.05, 8.3], [6.15, 1.0, 8.0], [6.1, 0.3, 5.1], [6.1, 0.3, 5.1], k, 46, 3), mode: TAG, draw: x => { if (t > t0 + 0.1) bigLabel(x, '🥚🥚🥚🥚 PLOPP!', [540, 330], since(t, t0 + 0.3, 0.15), '#ffd43b'); } }; }];
// 18 Mit den Eiern kauft er im Dorf Kernseife und Shampoo. – raus durchs Tor, zurück mit Tüte
SH[18] = [(k, t) => { hideAll(); MU.setStink(0.5); const u = ease(clamp(k)); const d = place(mi, [0.1, 0, 9.0 + u * 3.2], 0, { walk: t * 7, amp: 0.6 }, 'smug', t); const U = d.userData; U.arms[0].rotation.set(-0.35, 0, 0.35); U.elbows[0].rotation.set(-1.3, 0, 0); d.updateMatrixWorld(true);
    korb.visible = true; korb.position.copy(wpos(U.hands[0], [0, -0.12, 0.04])).add(V(0, -0.04, 0)); korb.rotation.set(0, 0, 0);
    return { c: cam([2.6, 1.45, 7.6], [2.6, 1.45, 9.4], [0.1, 1.0, 9.0], [0.1, 1.0, 12.2], k, 44, 6), mode: TAG, draw: x => bigLabel(x, '🥚 × 12 → 🏘️ DORF', [540, 330], since(t, Ws(18, 'eiern') - 0.2, 0.2), '#ffd43b') }; },
  (k, t) => { hideAll(); MU.setStink(0.5); const u = ease(clamp(k)); const d = place(mi, [0.0, 0, 13.6 - u * 2.6], Math.PI, { walk: t * 7, amp: 0.6 }, 'grin', t); const U = d.userData; U.arms[1].rotation.set(-0.4, 0, -0.3); U.elbows[1].rotation.set(-1.2, 0, 0); d.updateMatrixWorld(true);
    tuete.visible = true; tuete.position.copy(wpos(U.hands[1], [0, -0.1, 0.0])).add(V(0, -0.33, 0)); tuete.rotation.set(0, Math.PI, 0);
    return { c: cam([0.8, 1.45, 8.3], [0.7, 1.45, 8.6], [0.0, 1.0, 12.5], [0.0, 1.0, 11.2], k, 42, 5), mode: TAG, draw: x => { HUD.arrowLabel(x, s, 'KERNSEIFE + SHAMPOO 🧼', proj(tuete.position.clone().add(V(0, 0.25, 0))), [300, 560], since(t, Ws(18, 'kernseife') - 0.2, 0.25)); } }; }];
// 19–21 Verbesserung Nummer eins: echte Kernseife – Schaum sofort braun
SH[19] = [(k, t) => { hideAll(); const d = inDusche(mi, 'grin', t); const hp = handHoch(d); seife.visible = true; seife.position.copy(hp).add(V(0, 0.03, 0)); seife.rotation.set(0, DUSCH_RY + 0.3, 0);
  return { c: duschCam(k, { d0: 1.9, d1: 1.75, h0: 1.85, h1: 1.85, ty: 1.68, fov: 40, sx: 0.12 }), mode: TAG, draw: x => { flash(x, proj(seife.position), t, 5, 90); bigLabel(x, '1️⃣ VERBESSERUNG', [540, 330], since(t, S(19), 0.2), '#3ddc84'); } }; }];
const schrubb = (d, t, i = 0) => { const U = d.userData; const w = Math.sin(t * 12); U.arms[0].rotation.set(-2.7, 0, 0.55); U.elbows[0].rotation.set(-0.25, 0, 0); U.arms[1].rotation.set(-2.35 + w * 0.06, 0, -0.15); U.elbows[1].rotation.set(-1.1 + w * 0.12, -0.3, 0); d.updateMatrixWorld(true);
  const hp = wpos(U.elbows[0], [0.0, -0.14 + w * 0.05, 0.07]); seife.visible = true; seife.position.copy(hp); seife.rotation.set(0.2, DUSCH_RY + 1.2, 0.3); armSchaum[i].visible = true; return hp; };
SH[20] = [(k, t) => { hideAll(); const d = inDusche(mi, 'grin', t); schrubb(d, t); MU.setStink(1.0);
  return { c: duschCam(k, { d0: 1.85, d1: 1.7, h0: 1.85, h1: 1.85, ty: 1.66, fov: 40, sx: 0.0 }), mode: TAG, draw: x => HUD.fixStamp(x, s, W, H, 'KERNSEIFE', clamp((t - S(20) + 0.05) / 1.0)) }; }];
SH[21] = [(k, t) => { hideAll(); const d = inDusche(mi, 'shock', t); const hp = schrubb(d, t); const bk = clamp((t - Ws(21, 'sofort')) / 0.5); armSchaumM.color.copy(WEISS).lerp(BRAUN, bk); MU.setStink(0.6);
  const ap = wpos(d.userData.elbows[0], [0, -0.13, 0.04]); return { c: cam([ap.x + Math.sin(DUSCH_RY) * 1.05 + 0.1, ap.y + 0.2, ap.z + Math.cos(DUSCH_RY) * 1.05], [ap.x + Math.sin(DUSCH_RY) * 0.95 + 0.08, ap.y + 0.18, ap.z + Math.cos(DUSCH_RY) * 0.95], [ap.x, ap.y, ap.z], [ap.x, ap.y, ap.z], k, 40, 2), mode: TAG,
    draw: x => bigLabel(x, '🟤 SOFORT BRAUN', [540, 330], since(t, Ws(21, 'braun') - 0.25, 0.2), '#c8925a') }; }];
// 22–24 Verbesserung Nummer zwei: Shampoo – Ei fällt aus den Haaren
SH[22] = [(k, t) => { hideAll(); const d = inDusche(mi, 'smug', t); const hp = handHoch(d, 1); flasche.visible = true; flasche.position.copy(hp).add(V(0, -0.02, 0)); flasche.rotation.set(0, DUSCH_RY, 0); MU.setStink(0.4); armSchaumM.color.copy(BRAUN);
  return { c: duschCam(k, { d0: 1.9, d1: 1.75, h0: 1.85, h1: 1.85, ty: 1.68, fov: 40, sx: -0.12 }), mode: TAG, draw: x => { flash(x, proj(flasche.position.clone().add(V(0, 0.1, 0))), t, 5, 90); bigLabel(x, '2️⃣ VERBESSERUNG', [540, 330], since(t, S(22), 0.2), '#3ddc84'); } }; }];
SH[23] = [(k, t) => { hideAll(); const d = inDusche(mi, 'grin', t); pose(d, { scrub: t }); d.userData.weste.visible = false; kopfSchaum[0].visible = true; MU.setStink(0.2); kopfSchaum[0].children.forEach((b, i) => b.scale.setScalar(clamp(k * 2 + (i % 5) * 0.1)));
  return { c: duschCam(k, { d0: 1.8, d1: 1.7, h0: 1.95, h1: 1.95, ty: 1.82, fov: 38, sx: 0.12 }), mode: TAG, draw: x => HUD.fixStamp(x, s, W, H, 'SHAMPOO', clamp((t - S(23) + 0.05) / 1.0)) }; }];
const eiFall = ei(); E.scene.add(eiFall); prop(eiFall); eiFall.scale.multiplyScalar(1.3);
SH[24] = [(k, t) => { hideAll(); const d = inDusche(mi, 'shock', t); pose(d, { scrub: Math.min(t, Ws(24, 'ei') - 0.4) }); d.userData.weste.visible = false; kopfSchaum[0].visible = true; MU.setStink(0);
    const t0 = Ws(24, 'fällt') - 0.15; const f = Math.max(0, t - t0); const p0 = wpos(MU.head, [0.12, 0.26, 0.12]); eiFall.visible = true; eiFall.position.copy(p0).add(V(0.02 * f, -4.9 * f * f, 0.04 * f)); if (eiFall.position.y < 0.2) eiFall.position.y = 0.2; eiFall.rotation.z = f * 6;
    return { c: duschCam(k, { d0: 2.0, d1: 1.95, h0: 1.8, h1: 1.78, ty: 1.55, fov: 44, sx: 0.12 }), mode: TAG, draw: x => bigLabel(x, '🥚 ?!', [540, 330], since(t, Ws(24, 'ei') - 0.1, 0.15), '#ffd43b', 'rgba(14,16,24,0.85)', 70) }; }];
// 25 Verbesserung Nummer drei: – sauberer Michael am Fass
const amFass = (d, face, t) => place(d, [FASS.x - 0.55, 0, FASS.z + 0.15], Math.PI / 2 - 0.35, {}, face, t);
SH[25] = [(k, t) => { hideAll(); const d = amFass(miC, 'smug', t); const U = d.userData; U.arms[0].rotation.set(-0.9, 0, 0.5); U.elbows[0].rotation.set(-0.4, 0, 0); d.updateMatrixWorld(true);
  return { c: cam([FASS.x + 0.7, 1.75, FASS.z + 3.4], [FASS.x + 0.6, 1.7, FASS.z + 3.0], [FASS.x - 0.3, 1.3, FASS.z], [FASS.x - 0.3, 1.3, FASS.z], k, 46, 5), mode: SONNE, draw: x => bigLabel(x, '3️⃣ VERBESSERUNG', [540, 330], since(t, S(25), 0.2), '#3ddc84') }; }];
SH[26] = [(k, t) => { hideAll(); const d = amFass(miC, 'grin', t); const U = d.userData; U.arms[0].rotation.set(-0.9, 0, 0.5); U.elbows[0].rotation.set(-0.4, 0, 0); d.updateMatrixWorld(true); const tp = fass.userData.top;
  return { c: cam([tp.x + 0.5, tp.y + 0.75, tp.z + 1.0], [tp.x + 0.45, tp.y + 0.65, tp.z + 0.85], [tp.x, tp.y, tp.z], [tp.x, tp.y, tp.z], k, 42, 3), mode: SONNE, draw: x => { dampf(x, proj(tp), t); HUD.fixStamp(x, s, W, H, 'WARMES WASSER', clamp((t - S(26) + 0.05) / 1.0)); } }; }];
// 27 Michael stellt das Fass in die Sonne. – Totale, Sonne
SH[27] = [(k, t) => { hideAll(); const d = amFass(miC, 'smug', t); const U = d.userData; U.arms[1].rotation.set(-2.5, 0, -0.5); U.elbows[1].rotation.set(-0.2, 0, 0); d.updateMatrixWorld(true);
  return { c: cam([FASS.x + 2.4, 1.3, FASS.z + 3.6], [FASS.x + 2.2, 1.4, FASS.z + 3.2], [FASS.x - 0.4, 1.3, FASS.z], [FASS.x - 0.4, 1.4, FASS.z], k, 46, 6), mode: SONNE, draw: x => { HUD.arrowLabel(x, s, 'SONNE ☀️', proj(wpos(U.hands[1], [0, -0.08, 0])), [300, 560], since(t, Ws(27, 'sonne') - 0.25, 0.25)); } }; }];
// 28 Nach drei Stunden ist es warm wie eine Badewanne. – Uhr + Thermometer, Hand ins Wasser
SH[28] = [(k, t) => { hideAll(); const d = amFass(miC, 'grin', t); const tk = clamp((t - S(28)) / 1.3); const U = d.userData; U.arms[1].rotation.set(-1.0, 0.2, -0.1); U.elbows[1].rotation.set(-0.5, 0, 0); d.updateMatrixWorld(true);
  return { c: cam([FASS.x + 1.9, 1.8, FASS.z + 3.1], [FASS.x + 1.75, 1.75, FASS.z + 2.85], [FASS.x - 0.25, 1.22, FASS.z], [FASS.x - 0.25, 1.22, FASS.z], k, 46, 4), mode: SONNE, draw: x => { dampf(x, proj(fass.userData.top), t); uhr(x, tk); thermo(x, tk); bigLabel(x, '⏱️ 3 STUNDEN', [540, 330], since(t, Ws(28, 'stunden') - 0.3, 0.2), '#ffd43b'); if (tk >= 1) bigLabel(x, '🛁 BADEWANNE', [540, 470], since(t, Ws(28, 'badewanne') - 0.2, 0.2), '#3ddc84'); } }; }];
// 29 Doch dann sitzt Günther im Fass und wäscht alles, was er Michael geklaut hat.
const guImFass = (t, k) => { place(gu, [FASS.x, 0.32, FASS.z], 0.45); gu.userData.arme.forEach((a, i) => a.rotation.set(-1.5 + Math.sin(t * 9 + i * 3) * 0.25, 0, (i ? 1 : -1) * 0.25)); gu.userData.head.rotation.set(-0.15, Math.sin(t * 2) * 0.15, 0); fass.userData.sch.visible = true; gu.updateMatrixWorld(true);
  const B = beute.userData; beute.visible = true; const tp = fass.userData.top; const fl = (o, a, r, ph) => { o.position.set(tp.x + Math.cos(a + t * 0.4) * r, tp.y + 0.01 + Math.sin(t * 3 + ph) * 0.006, tp.z + Math.sin(a + t * 0.4) * r); };
  fl(B.tb, 0.4, 0.2, 0); B.tb.rotation.set(Math.PI / 2, 0, 0.8); fl(B.socke, 2.4, 0.19, 1); B.socke.rotation.set(Math.PI / 2, 0, 1.5); fl(B.nuss, 3.6, 0.18, 2);
  const pf = wpos(gu.userData.arme[0].userData.pfote ?? gu.userData.arme[0], [0, -0.03, 0.04]); B.loe.position.copy(pf); B.loe.rotation.set(0.4, 0.3, Math.sin(t * 9) * 0.4); const pf2 = wpos(gu.userData.arme[1].userData.pfote ?? gu.userData.arme[1], [0, -0.03, 0.04]); B.key.position.copy(pf2); B.key.rotation.set(0, 0.5, Math.sin(t * 9 + 3) * 0.4); };
SH[29] = [(k, t) => { hideAll(); guImFass(t, k); const d = place(miC, [FASS.x + 0.8, 0, FASS.z - 0.55], -1.0, {}, 'shock', t);
    return { c: cam([FASS.x + 0.5, 1.45, FASS.z + 2.9], [FASS.x + 0.45, 1.4, FASS.z + 2.6], [FASS.x + 0.3, 1.0, FASS.z], [FASS.x + 0.3, 1.0, FASS.z], k, 46, 4), mode: SONNE, draw: x => bigLabel(x, '🦝 BESETZT!', [540, 330], since(t, Ws(29, 'günther') - 0.2, 0.2), '#ffd43b') }; },
  (k, t) => { hideAll(); guImFass(t, k); const B = beute.userData; const tp = fass.userData.top;
    return { c: cam([tp.x + 0.35, tp.y + 0.75, tp.z + 0.85], [tp.x + 0.3, tp.y + 0.68, tp.z + 0.75], [tp.x, tp.y + 0.12, tp.z], [tp.x, tp.y + 0.12, tp.z], k, 40, 2), mode: SONNE,
      draw: x => { const t0 = Ws(29, 'alles') - 0.2; HUD.arrowLabel(x, s, 'LÖFFEL (F1) 🥄', proj(B.loe.position), [300, 520], since(t, t0, 0.2)); HUD.arrowLabel(x, s, 'ZAHNPASTA (F2)', proj(B.tb.position), [780, 640], since(t, t0 + 0.25, 0.2)); HUD.arrowLabel(x, s, 'MICHAELS SOCKE 🧦', proj(B.socke.position), [300, 1180], since(t, t0 + 0.5, 0.2)); } }; }];
// 30 Er ist eben ein Waschbär.
SH[30] = [(k, t) => { hideAll(); guImFass(t, k); const hp = wpos(gu.userData.head); const a = 0.45;
  return { c: { pos: V(hp.x + Math.sin(a) * (1.05 - 0.15 * ease(k)) + 0.05, hp.y + 0.05, hp.z + Math.cos(a) * (1.05 - 0.15 * ease(k))), target: hp.clone().add(V(0, -0.08, 0)), fov: 36, shadow: 2 }, mode: SONNE, draw: x => { flash(x, proj(hp), t, 6, 160); bigLabel(x, '🦝🧼 WASCH-BÄR', [540, 330], since(t, Ws(30, 'waschbär') - 0.35, 0.2), '#7ad0f0'); } }; }];
// 31 Zum Schluss wäscht Michael auch seine Weste. – Zuber + Waschbrett
const amZuber = (d, face, t) => { place(d, [ZUB.x, 0, ZUB.z + 0.72], Math.PI, {}, face, t); d.userData.weste.visible = false; return d; };
SH[31] = [(k, t) => { hideAll(); zuber.visible = true; const d = amZuber(miC, 'smug', t); const U = d.userData; const w = Math.sin(t * 10); U.arms.forEach((a, i) => { a.rotation.set(-1.05 + w * 0.12, 0, (i ? -1 : 1) * 0.15); U.elbows[i].rotation.set(-0.55 - w * 0.1, 0, 0); }); d.updateMatrixWorld(true);
  const m = beideVor(d); westeLos.visible = true; westeLos.position.copy(m).add(V(0, -0.02, -0.12)); westeLos.rotation.set(-1.2, 0, 0); westeLos.userData.set(0.15 * clamp(k)); zuber.userData.wM.color.set(0x6a5a3a);
  return { c: cam([ZUB.x + 1.3, 1.75, ZUB.z - 2.1], [ZUB.x + 1.15, 1.7, ZUB.z - 1.85], [ZUB.x, 1.0, ZUB.z + 0.4], [ZUB.x, 1.0, ZUB.z + 0.4], k, 46, 4), mode: TAG, draw: x => bigLabel(x, '🧺 WESTE WASCHEN', [540, 330], since(t, Ws(31, 'weste') - 0.3, 0.2), '#ffd43b') }; }];
// 32 Die ist gar nicht braun, sondern weiß. – Weste hochhalten, wird hell
SH[32] = [(k, t) => { hideAll(); zuber.visible = true; const d = amZuber(miC, 'shock', t); d.rotation.y = Math.PI - 2.6; d.updateMatrixWorld(true); const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-1.75, 0, (i ? -1 : 1) * 0.15); U.elbows[i].rotation.set(-0.2, 0, 0); }); d.updateMatrixWorld(true);
  const m = wpos(U.hands[0], [0, -0.06, 0.04]).add(wpos(U.hands[1], [0, -0.06, 0.04])).multiplyScalar(0.5); westeLos.visible = true; westeLos.scale.setScalar(0.85); westeLos.position.copy(m).add(V(0, -0.27, 0)); westeLos.rotation.set(0, d.rotation.y, 0); const wk = clamp((t - Ws(32, 'weiß') + 0.35) / 0.45); westeLos.userData.set(0.15 + 0.85 * wk);
  const a = d.rotation.y; const b = d.position; return { c: { pos: V(b.x + Math.sin(a) * 2.4 + Math.cos(a) * 0.2, 1.55, b.z + Math.cos(a) * 2.4 - Math.sin(a) * 0.2), target: V(b.x, 1.32, b.z), fov: 42, shadow: 3 }, mode: TAG,
    draw: x => { if (wk > 0) flash(x, proj(westeLos.position), t, 7, 200); bigLabel(x, wk < 0.5 ? '🟤 BRAUN?' : '🤯 WEISS!', [540, 330], since(t, wk < 0.5 ? Ws(32, 'braun') - 0.2 : Ws(32, 'weiß') - 0.2, 0.2), wk < 0.5 ? '#c8925a' : '#fff'); } }; }];
// 33–36 Vorher / Nachher (Wisch) + Regler
SH[33] = [(k, t) => { hideAll(); place(mi, VNP, 0.06); return { c: VNC, mode: TAG, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); HUD.badge(x, s, 'VORHER 🦨', 1, HUD.COL.rot); } }; }];
SH[34] = [(k, t) => { hideAll(); place(mi, VNP, 0.06); return { c: VNC, mode: TAG, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); HUD.badge(x, s, 'VORHER 🦨', 1, HUD.COL.rot); bigLabel(x, '🐐💦 NASSE ZIEGE', [540, 330], since(t, Ws(34, 'ziege') - 0.3, 0.2), '#ff6a6a'); } }; }];
const wisch = (t, lab) => x => { const wk = clamp((t - S(35) + 0.05) / 0.4); x.drawImage(SNAP_VORHER, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(SNAP_NACHHER, 0, 0); x.restore(); if (wk < 1) { x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } }
  HUD.badge(x, s, wk < 0.5 ? 'VORHER 🦨' : 'NACHHER 🌸', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); if (wk >= 1) flash(x, [W * 0.5, H * 0.45], t, 7, 220); if (lab) { HUD.chadMeter(x, s, 20, 31, clamp((t - S(36) + 0.1) / 1.0), { y: 330, titel: 'STAND NACH TAG 3', links: 'WALDSCHRAT', rechts: 'GENTLEMAN', emos: ['🦨', '🌲', '🙂', '🎩'] }); bigLabel(x, '🌸 FRISCHE WÄSCHE', [540, 1150], since(t, Ws(36, 'wäsche') - 0.3, 0.2), '#3ddc84'); } };
SH[35] = [(k, t) => { hideAll(); place(mi, VNP, 0.06); return { c: VNC, mode: TAG, draw: wisch(t, false) }; }];
SH[36] = [(k, t) => { hideAll(); place(mi, VNP, 0.06); return { c: VNC, mode: TAG, draw: wisch(t, true) }; }];
// 37 Die Fliegen ziehen beleidigt zur Ziege.
SH[37] = [(k, t) => { hideAll(); const z = ziegeAt([6.4, 0, 5.2], -0.6, 0.1, 0.2 + Math.sin(t * 2) * 0.2); place(miC, [4.6, 0, 6.3], 2.4, {}, 'smug', t); const hp = wpos(z.userData.head, [0, 0.05, 0]);
  const u = ease(clamp((t - S(37)) / 0.9)); fliegenZ.visible = true; fliegenZ.children.forEach((f, i) => { const a = t * (1.8 + i * 0.15) + i * 0.9; const rr = 0.28 + 0.06 * Math.sin(t * 2 + i); const p1 = V(hp.x + Math.cos(a) * rr, hp.y + 0.1 + 0.08 * Math.sin(t * 3 + i), hp.z + Math.sin(a) * rr); const p0 = V(4.6 + Math.cos(a) * 0.3, 1.9, 6.3 + Math.sin(a) * 0.3); f.position.lerpVectors(p0, p1, u); f.rotation.y = -a; f.scale.setScalar(1.6); });
  return { c: cam([5.2, 1.45, 8.6], [5.3, 1.42, 8.3], [5.6, 1.0, 5.7], [5.8, 0.9, 5.5], k, 44, 4), mode: TAG, draw: x => bigLabel(x, '🪰😤 → 🐐', [540, 330], since(t, Ws(37, 'beleidigt') - 0.3, 0.2), '#ffd43b') }; }];
// 38 Nur hat Michael kein Geld. – leerer Beutel
SH[38] = [(k, t) => { hideAll(); const d = place(miC, VNP, 0.1, {}, 'sad', t); const hp = handVor(d); beutel.visible = true; beutel.position.copy(hp).add(V(0, -0.02, 0)); beutel.rotation.set(0.5, 0, 0);
  return { c: cam([hp.x + 0.45, hp.y + 0.35, hp.z + 0.75], [hp.x + 0.4, hp.y + 0.3, hp.z + 0.65], [hp.x, hp.y, hp.z], [hp.x, hp.y - 0.02, hp.z], k, 42, 2), mode: TAG, draw: x => { const p = proj(beutel.position); if (p) { x.save(); x.font = `${60 * s}px "Noto Color Emoji"`; x.textAlign = 'center'; const f = (t * 0.8) % 1; x.globalAlpha = 1 - f; x.fillText('🕸️', p[0], p[1] + f * 160 * s); x.restore(); } bigLabel(x, '💸 0 €', [540, 330], since(t, Ws(38, 'geld') - 0.3, 0.2), '#ff6a6a', 'rgba(14,16,24,0.85)', 70); } }; }];
// 39 Und seine Haare sehen aus wie bei einem Höhlenmenschen.
SH[39] = [(k, t) => { hideAll(); const d = place(miC, VNP, 0.1, {}, 'neutral', t);
  return { c: faceCam(d, k, { d0: 1.7, d1: 1.45, sx: 0.25, ty: 0.12, tdy: -0.05, fov: 36 }), mode: TAG, draw: x => { HUD.arrowLabel(x, s, 'HAARE 🦁', proj(head(d, 0.3)), [760, 560], since(t, Ws(39, 'haare') - 0.15, 0.25)); bigLabel(x, '🪨 HÖHLENMENSCH', [540, 330], since(t, Ws(39, 'höhlenmenschen') - 0.4, 0.2), '#ff6a6a'); } }; }];
// 40–42 Abstimmung GELD / FRISEUR mit Hervorhebung (40: A hell, 41: B hell, 42: beide)
const VST = { ...MICHAEL_TAG0, stink: 0, fliegen: 0, dreck: 0, haarFett: 0 };
const vL = makeMichael(VST, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber' }), vR = makeMichael(VST, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber' }); const VS = voteSet(vL, vR, ['#d8a82a', '#8a4ac8']); [vL, vR].forEach(v => { v.userData.setBartGlanz(1); v.userData.setStink(0); });
const muenze = (() => { const g = new THREE.Group(); const gm = M({ color: 0xe8c040, metalness: 0.9, roughness: 0.25 }); for (let i = 0; i < 3; i++) { const c = cyl(0.05, 0.05, 0.01, gm, 0, i * 0.012, 0, 20); g.add(c); } return g; })(); VS.g.add(muenze);
const schere = (() => { const g = new THREE.Group(); const sm = M({ color: 0xd8dce0, metalness: 0.9, roughness: 0.2 }), gm = M({ color: 0x8a4ac8, roughness: 0.4 }); for (const sd of [-1, 1]) { const b = box(0.012, 0.13, 0.004, sm, 0, 0.06, 0); const r = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.007, 6, 14), gm); r.position.set(sd * 0.02, -0.03, 0); const h = new THREE.Group(); h.add(b, r); h.rotation.z = sd * 0.25; g.add(h); } return g; })(); VS.g.add(schere);
const VOPTS = [{ wort: 'GELD', zeile: 'Erst Geld verdienen.' }, { wort: 'FRISEUR', zeile: 'Die Mähne muss ab.' }];
const voteF = (p0, p1, modeOf) => (k, t) => { hideAll(); HU.root.visible = false; VS.g.updateMatrixWorld(true); [vL, vR].forEach((d, i) => { d.userData.update(t + i); }); const [mode, t0] = modeOf(t);
  const aL = mode === 1 ? since(t, t0, 0.2) : 0, aR = mode === 0 ? since(t, t0, 0.2) : 0; vL.scale.setScalar(mode === 0 ? 1.05 : 1); vR.scale.setScalar(mode === 1 ? 1.05 : 1); vL.userData.setFace(mode === 1 ? 'neutral' : 'grin'); vR.userData.setFace(mode === 0 ? 'neutral' : 'grin');
  pose(vL, {}); vL.userData.arms[0].rotation.set(-1.25, 0, 0.3); vL.userData.elbows[0].rotation.set(-0.5, 0, 0); vL.updateMatrixWorld(true); muenze.position.copy(VS.g.worldToLocal(wpos(vL.userData.hands[0], [0, -0.1, 0.06]))); muenze.rotation.set(1.2, 0, Math.sin(t * 3) * 0.3);
  pose(vR, {}); vR.userData.arms[1].rotation.set(-2.2, 0, -0.45); vR.userData.elbows[1].rotation.set(-0.6, 0, 0); vR.updateMatrixWorld(true); schere.position.copy(VS.g.worldToLocal(wpos(vR.userData.hands[1], [0, -0.12, 0.03]))); schere.rotation.set(0, -0.22, Math.sin(t * 8) * 0.15);
  return { c: cam(p0, p1, [-300, 1.1, 0], [-300, 1.1, 0], k, 33, 3), mode: STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, titel: 'ABSTIMMUNG', unter: 'MICHAEL MACHT, WAS IHR WÄHLT →' }); VSD(0, aL)(x); VSD(1, aR)(x); } }; };
SH[40] = [voteF([-300, 2.0, 8.4], [-300, 2.0, 8.1], () => [0, S(40) - 0.04])];
SH[41] = [voteF([-300, 2.0, 8.1], [-300, 2.0, 7.8], () => [1, S(41) - 0.04])];
SH[42] = [voteF([-300, 2.0, 7.8], [-300, 2.0, 7.5], () => [2, 0])];

K.finish(SH, { KEY: { michael: 'gelb', riecht: 'rot', weste: 'gelb', fliegen: 'rot', ohnmacht: 'rot', tagen: 'gelb', fünf: 'gelb', '5': 'gelb', handy: 'lila', match: 'pink', steffi: 'pink', problem: 'rot', menschen: 'rot', date: 'pink', '11': 'gelb', elf: 'gelb',
    kommentiert: 'gelb', waschen: 'blau', regnet: 'blau', plan: 'gelb', erster: 'gelb', zweiter: 'gelb', seife: 'gelb', asche: 'rot', tierfett: 'rot', feuer: 'rot', schlimmer: 'rot', 'regenfass-dusche': 'blau', eiskalt: 'blau', schreit: 'rot', hühner: 'gelb', eier: 'gelb', dorf: 'gruen', kernseife: 'gruen', shampoo: 'gruen',
    verbesserung: 'gruen', '1': 'gruen', '2': 'gruen', '3': 'gruen', eins: 'gruen', zwei: 'gruen', drei: 'gruen', schaum: 'blau', braun: 'rot', ei: 'gelb', warmes: 'gruen', wasser: 'blau', fass: 'gelb', sonne: 'gelb', stunden: 'gelb', badewanne: 'gruen', günther: 'gelb', geklaut: 'rot', waschbär: 'blau',
    weiß: 'gruen', vorher: 'rot', ziege: 'rot', jetzt: 'gruen', wäsche: 'gruen', beleidigt: 'rot', geld: 'gelb', haare: 'rot', höhlenmenschen: 'rot', friseur: 'lila', wort: 'gelb' },
  NUM: { elf: '11', fünf: '5', drei: '3', eins: '1', zwei: '2', zwölf: '12' }, CAPY: { 40: 0.33, 41: 0.33, 42: 0.33 } });
