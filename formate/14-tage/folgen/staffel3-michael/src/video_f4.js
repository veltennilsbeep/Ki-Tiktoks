// Staffel 3 „Michael, der Waldmann“ – Folge 4 (Tag 4): KÖRPERHAARE (Verlierer Abstimmung 2, Vorlauf → Option B). Skript f4/SKRIPT.md, Timing f4/plan/timeline.json (39 Sätze, 61,4 s).
// Stand vorher (nach F3): gepflegter Vollbart, weiße Zähne mit Lücke, sauber, Weste cremeweiß. Ergebnis: Arme, Brust/Bauch, Rücken rasiert (fell.js).
// Orte: Hof, Feuerstelle (Harz), Hütte innen (Kommode/Büro-Kiste), Gehege (Ziege), Abstimmungs-Studio (x = −300, ohne Welt).
import { initSerie3 } from './serie3.js';
import { MICHAEL_TAG0 } from './figuren.js';
import { stump } from './huette.js';
import { fellMichael, makeEichhorn, westeAus } from './fell.js';
const K = await initSerie3(4);
const { THREE, E, W, H, s, V, ease, clamp, HU, HL, person, prop, onHide, hideAll, place, proj, wpos, cam, S, Ws, since, head, dim, bigLabel, voteSet, VSD, STUDIO, HUD, M, box, cyl, sphere, makeMichael, makeSteffi, makeGuenther, pose } = K;

// ---------- Licht ----------
const TAG = HL.TAG, ABEND = HL.ABEND;
const NACHT_IN = { ...HL.NACHT, hemi: [0x6a78c0, 0x2a2430, 1.0], exp: 1.25, fogD: 0.004, vig: 0.3 };
const INNEN = { ...HL.INNEN, exp: 1.1 };

// ---------- Figuren ----------
const ST3 = { ...MICHAEL_TAG0, stink: 0, fliegen: 0, dreck: 0, haarFett: 0 };
const mi = person(makeMichael(ST3, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber' }));                                  // Stand nach Folge 3, mit Weste, haarige Arme
const miF = person(makeMichael({ ...ST3, oberteil: 'nackt', bauchhaare: 0, rueckenhaare: 0 }, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false }));   // ohne Weste, Fell (fell.js)
const miC = person(makeMichael({ ...ST3, bauchhaare: 0, rueckenhaare: 0 }, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false }));   // nach Tag 4: mit Weste, glatte Arme
const miW = person(makeMichael());   // Rückblende (Tag 0): Rauschebart
const st = person(makeSteffi());
const gu = makeGuenther(); person(gu); gu.userData.setFace = () => {};
const ei = makeEichhorn(); ei.userData.scl = 1.5; person(ei); ei.userData.setFace = () => {};
westeAus(miF); const F = fellMichael(miF);
for (const m of [mi, miF, miC, miW]) { m.userData.setBartGlanz?.(1); m.userData.setStink(0); for (const f of m.userData.feet) { const hm = M({ color: 0x2a1a10 }); for (let i = 0; i < 14; i++) { const h = cyl(0.0012, 0.0012, 0.022, hm, (i % 5 - 2) * 0.018, 0.012, 0.13 + Math.floor(i / 5) * 0.03, 3); h.rotation.set(0.6 + (i % 3) * 0.3, 0, (i % 2 ? 1 : -1) * 0.4); f.add(h); } } }
miW.userData.setStink(1.4); miW.userData.setBartGlanz = undefined;
const FU = miF.userData;

// ---------- Requisiten ----------
const holz = M({ color: 0x8a5a32, roughness: 0.7 });
const harzM = new THREE.MeshStandardMaterial({ color: 0xd88a1a, roughness: 0.12, metalness: 0.05, emissive: 0x3a1a00, emissiveIntensity: 0.25 });
// Harztopf (Tontopf mit goldenem Harz) + Holzspatel
const topf = (() => { const g = new THREE.Group(); const pr = []; for (let i = 0; i <= 10; i++) { const k = i / 10; pr.push(new THREE.Vector2(0.06 + 0.06 * Math.sin(k * Math.PI * 0.8), k * 0.14)); }
  const m = new THREE.Mesh(new THREE.LatheGeometry(pr, 24), new THREE.MeshStandardMaterial({ color: 0x9a5a34, roughness: 0.8, side: THREE.DoubleSide })); m.castShadow = true; g.add(m);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(0.095, 24), harzM); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.12; g.add(fl);
  for (let i = 0; i < 3; i++) { const dr = sphere(0.012, harzM, Math.cos(i * 2.1) * 0.1, 0.1 - i * 0.025, Math.sin(i * 2.1) * 0.1, 8); dr.scale.y = 1.8; g.add(dr); } g.userData.top = () => wpos(g, [0, 0.12, 0]); return g; })();
E.scene.add(topf); prop(topf);
const spatel = (() => { const g = new THREE.Group(); g.add(box(0.03, 0.26, 0.008, holz, 0, 0.13, 0)); const h = sphere(0.022, harzM, 0, 0.25, 0, 10); h.scale.set(1, 1.3, 0.5); g.add(h); return g; })(); E.scene.add(spatel); prop(spatel);
// Wachs-Stoffstreifen (Leinen, unten Harz)
const streifen = (() => { const g = new THREE.Group(); g.add(box(0.075, 0.2, 0.006, M({ color: 0xe8dcc0, roughness: 0.9 }), 0, 0, 0)); g.add(box(0.07, 0.19, 0.004, harzM, 0, 0, -0.005)); return g; })(); E.scene.add(streifen); prop(streifen);
// Harz-Kleckse im Armfell (am Unterarm links)
const harzArm = new THREE.Group(); FU.elbows[0].add(harzArm); for (let i = 0; i < 9; i++) { const a = i * 2.4; const b = sphere(0.014 + (i % 3) * 0.006, harzM, Math.cos(a) * 0.06, -0.05 - i * 0.017, Math.sin(a) * 0.06 + 0.01, 8); b.scale.set(1, 1.5, 1); harzArm.add(b); } harzArm.visible = false;
// Rasierer (alt, grau, mit Scherkopf) – Batterien 2021
const rasierer = (() => { const g = new THREE.Group(); const gr = M({ color: 0x3a3e46, roughness: 0.35, metalness: 0.3 }); g.add(box(0.05, 0.13, 0.032, gr, 0, 0, 0, 0.012)); g.add(box(0.058, 0.03, 0.036, M({ color: 0xc8ccd2, metalness: 0.85, roughness: 0.25 }), 0, 0.078, 0, 0.008));
  for (let i = 0; i < 5; i++) g.add(box(0.05, 0.003, 0.038, M({ color: 0x8a8e94, metalness: 0.9, roughness: 0.3 }), 0, 0.068 + i * 0.005, 0)); g.add(cyl(0.007, 0.007, 0.004, M({ color: 0x3ddc84, emissive: 0x1a8a3a, emissiveIntensity: 1 }), 0, 0.02, 0.017, 10)).children.at(-1).rotation.x = Math.PI / 2;
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })(); E.scene.add(rasierer); prop(rasierer);
const batt = (() => { const g = new THREE.Group(); for (const dx of [-0.02, 0.02]) { g.add(cyl(0.008, 0.008, 0.05, M({ color: 0xd8a020, metalness: 0.5, roughness: 0.3 }), dx, 0, 0, 12)).children.at(-1).rotation.z = Math.PI / 2; } g.children.forEach((c, i) => c.position.set(0, 0, (i - 0.5) * 0.02)); return g; })(); E.scene.add(batt); prop(batt);
// Armbanduhr (unter dem Fell am linken Handgelenk, Büro-Uhr)
const uhr = (() => { const g = new THREE.Group(); const band = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.009, 8, 24), M({ color: 0x2a1c14, roughness: 0.6 })); band.rotation.x = Math.PI / 2; band.scale.set(1, 1, 1.6); g.add(band);
  const gh = cyl(0.026, 0.026, 0.012, M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.2 }), 0, 0, 0.05, 20); gh.rotation.x = Math.PI / 2; g.add(gh); const zb = new THREE.Mesh(new THREE.CircleGeometry(0.021, 20), new THREE.MeshStandardMaterial({ color: 0xf4f2ea, roughness: 0.4 })); zb.position.z = 0.0565; g.add(zb);
  for (const [l, a] of [[0.014, 0.3], [0.019, 1.9]]) { const z = box(0.002, l, 0.001, M({ color: 0x111111 }), Math.sin(a) * l / 2, Math.cos(a) * l / 2, 0.058); z.rotation.z = -a; g.add(z); } return g; })();
FU.elbows[0].add(uhr); uhr.position.set(0, -0.215, 0); uhr.rotation.set(0, Math.PI / 2 + 0.3, 0); uhr.scale.setScalar(0.92);
// Haar-Kissen (rasierte Haare zum Kissen gestopft) + abrasierte Fell-Flocken
const furTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#4a3020'; x.fillRect(0, 0, 256, 256); let sd = 9; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < 9000; i++) { x.strokeStyle = r() < 0.5 ? 'rgba(0,0,0,0.25)' : 'rgba(255,230,200,0.15)'; x.lineWidth = 1.3; const px = r() * 256, py = r() * 256, a = r() * 6.3; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * 6, py + Math.sin(a) * 6 + 3, px + Math.cos(a) * 11, py + Math.sin(a) * 11); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; })();
const fellM = new THREE.MeshStandardMaterial({ map: furTex, roughness: 1 });
const kissen = (() => { const g = new THREE.Group(); const lein = M({ color: 0xf0e8d8, roughness: 0.9 }); const k = box(0.62, 0.2, 0.42, lein, 0, 0.12, 0, 0.09); k.receiveShadow = true; g.add(k);
  let sd = 4; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; const hm = [M({ color: 0x4a3020, roughness: 0.6 }), M({ color: 0x5e3e26, roughness: 0.6 })];
  for (let i = 0; i < 150; i++) { const side = i % 4; const u = r() - 0.5; const p = side < 2 ? V(u * 0.6, 0.1 + r() * 0.06, (side ? 1 : -1) * 0.2) : V((side === 2 ? 1 : -1) * 0.3, 0.1 + r() * 0.06, u * 0.4); const out = side < 2 ? V(0, 0.3, side ? 1 : -1) : V(side === 2 ? 1 : -1, 0.3, 0);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.08 + r() * 0.07, 4), hm[i % 2]); c.position.copy(p).addScaledVector(out.normalize(), 0.02); c.quaternion.setFromUnitVectors(V(0, 1, 0), out.clone().add(V((r() - 0.5) * 0.6, r() * 0.3, (r() - 0.5) * 0.6)).normalize()); g.add(c); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })();
E.scene.add(kissen); prop(kissen);
const flocken = (() => { const g = new THREE.Group(); E.scene.add(g); for (let i = 0; i < 26; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), fellM); f.scale.set(1.4, 0.5, 1); g.add(f); } return g; })(); prop(flocken);
// Haufen am Boden (wächst beim Rasieren)
const haufen = (() => { const g = new THREE.Group(); E.scene.add(g); for (let i = 0; i < 14; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.09 + (i % 4) * 0.025, 14, 10), fellM); const a = i * 2.4, r = 0.05 + (i % 5) * 0.05; h.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r); h.scale.set(1.2, 0.45, 1); h.castShadow = h.receiveShadow = true; g.add(h); } return g; })(); prop(haufen);
const setHaufen = (k) => haufen.children.forEach((h, i) => { h.visible = i / 14 < k; });
// Weste lose (cremeweiß) zum Ausziehen
const westeLos = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#ece2cc'; x.fillRect(0, 0, 256, 256); let sd = 11; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < 7000; i++) { x.strokeStyle = r() < 0.5 ? 'rgba(0,0,0,0.2)' : 'rgba(255,240,220,0.14)'; x.lineWidth = 1.1; const px = r() * 256, py = r() * 256, a = 1.35 + (r() - 0.5) * 0.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * 9, py + Math.sin(a) * 9); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); const fm = new THREE.MeshStandardMaterial({ map: t, roughness: 1, side: THREE.DoubleSide });
  const sh = new THREE.Shape(); sh.moveTo(-0.24, -0.32); sh.lineTo(0.24, -0.32); sh.lineTo(0.25, 0.18); sh.lineTo(0.13, 0.3); sh.lineTo(0.06, 0.12); sh.lineTo(-0.06, 0.12); sh.lineTo(-0.13, 0.3); sh.lineTo(-0.25, 0.18); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }); geo.translate(0, 0, -0.015); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 + 0.5, uv.getY(i) * 2 + 0.5);
  const m = new THREE.Mesh(geo, fm); m.castShadow = true; const g = new THREE.Group(); g.add(m); return g; })(); E.scene.add(westeLos); prop(westeLos);
// Geldbeutel (leer)
const beutel = (() => { const g = new THREE.Group(); const lm = M({ color: 0x5a3a22, roughness: 0.6 }), im = M({ color: 0x3a2416, roughness: 0.7 }), nm = M({ color: 0xc8a060, roughness: 0.5 });
  for (const sd of [-1, 1]) { const h = new THREE.Group(); h.rotation.z = sd * 0.35; g.add(h); h.add(box(0.1, 0.004, 0.085, lm, sd * 0.05, 0, 0, 0.002)); h.add(box(0.085, 0.003, 0.07, im, sd * 0.05, 0.0035, 0, 0.002)); h.add(box(0.07, 0.006, 0.018, im, sd * 0.05, 0.006, 0.02, 0.002)); h.add(box(0.1, 0.002, 0.002, nm, sd * 0.05, 0.003, 0.041)); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; })(); E.scene.add(beutel); prop(beutel);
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

onHide.push(() => { HU.root.visible = true; HU.huehner.forEach(h => h.visible = true); setSchub(0); schubLicht.intensity = 0; HU.ziege.position.set(7.0, 0, 4.6); HU.ziege.rotation.set(0, -2.4, 0); HU.ziege.userData.head.rotation.set(0.15, 0, 0);
  for (const U of [mi.userData, FU, miC.userData]) { U.head.rotation.set(0, 0, 0); U.setMouthOpen(0); } F.all(1); harzArm.visible = false; uhr.visible = true; setHaufen(0); phone.userData.glow.intensity = 0; westeLos.scale.setScalar(1);
  gu.userData.setPose('sitz'); gu.userData.head.rotation.set(0, 0, 0); gu.userData.arme.forEach((a, i) => a.rotation.set(-0.7, 0, (i ? 1 : -1) * 0.15)); gu.userData.body.position.set(0, 0, 0); gu.userData.body.rotation.set(0, 0, 0);
  ei.userData.setPose('sitz'); ei.userData.nuss.visible = true; ei.userData.arme.forEach(a => a.rotation.set(-0.9, 0, 0)); });

// ---------- Hilfsfunktionen ----------
function faceCam(d, k, o = {}) { const ty = o.ty ?? 0.1, d0 = o.d0 ?? 1.9, d1 = o.d1 ?? 1.55, sx = o.sx ?? 0.25, dy = o.dy ?? 0.04; const tg = head(d, ty); const a = d.rotation.y + (o.ang ?? 0);
  const at = (dist) => V(tg.x + Math.sin(a) * dist + Math.cos(a) * sx, tg.y + dy, tg.z + Math.cos(a) * dist - Math.sin(a) * sx);
  const p = at(d0).lerp(at(d1), ease(k)); return { pos: p, target: tg.clone().add(V(0, o.tdy ?? -0.06, 0)), fov: o.fov ?? 34, shadow: 3 }; }
function frontCam(d, k, o = {}) { const a = d.rotation.y + (o.ang ?? 0); const b = d.position; const y = o.y ?? 1.1, d0 = o.d0 ?? 3.2, d1 = o.d1 ?? 2.8, sx = o.sx ?? 0.2, ch = o.ch ?? y + 0.15;
  const at = (dist) => V(b.x + Math.sin(a) * dist + Math.cos(a) * sx, ch, b.z + Math.cos(a) * dist - Math.sin(a) * sx); return { pos: at(d0).lerp(at(d1), ease(k)), target: V(b.x, y, b.z), fov: o.fov ?? 42, shadow: o.shadow ?? 4 }; }
const VNP = [-0.6, 0, 4.4];
const SITZ = [-4.05, 0, 3.75], SITZ_RY = 0.1; const hocker = stump(0.24, 0.42, SITZ[0], 0, SITZ[2] - 0.08); E.scene.add(hocker);
const GSTUMP = [-3.3, 0, 3.4]; const gStump = stump(0.2, 0.36, GSTUMP[0], 0, GSTUMP[2]); E.scene.add(gStump);
const handVor = (d, i = 0) => { const U = d.userData; U.arms[i].rotation.set(-1.15, 0, i ? -0.25 : 0.25); U.elbows[i].rotation.set(-0.5, i ? 0.3 : -0.3, 0); d.updateMatrixWorld(true); return wpos(U.hands[i], [0, -0.1, 0.05]); };
// Arm zum Rasieren/Wachsen vorhalten (links, Unterarm waagrecht vor dem Bauch) + rechte Hand am Arm
const armVor = (d) => { const U = d.userData; U.arms[0].rotation.set(-0.55, 0, 0.55); U.elbows[0].rotation.set(-1.35, -0.6, 0); d.updateMatrixWorld(true); };
const rechtsAn = (d, p) => { const U = d.userData; U.arms[1].rotation.set(-0.9, 0, -0.15); U.elbows[1].rotation.set(-1.25, 0.5, 0); d.updateMatrixWorld(true); return wpos(U.hands[1], [0, -0.1, 0.04]); };
function flash(x, p, t, n = 6, r = 120, col = '#fff6d8') { if (!p) return; x.save(); for (let i = 0; i < n; i++) { const f = (t * 0.9 + i / n) % 1; const a = i * 2.4 + t * 0.4; const rr2 = r * (0.5 + 0.5 * ((i * 37) % 10) / 10) * s; const X = p[0] + Math.cos(a) * rr2, Y = p[1] + Math.sin(a) * rr2 * 0.9 - f * 30 * s; const sz = Math.sin(f * Math.PI) * 22 * s;
    x.globalAlpha = Math.sin(f * Math.PI); x.fillStyle = col; x.beginPath(); x.moveTo(X, Y - sz); x.quadraticCurveTo(X, Y, X + sz, Y); x.quadraticCurveTo(X, Y, X, Y + sz); x.quadraticCurveTo(X, Y, X - sz, Y); x.quadraticCurveTo(X, Y, X, Y - sz); x.fill(); } x.restore(); }
function bzz(x, p, t, txt = 'BZZZ') { if (!p) return; x.save(); x.font = `bold ${46 * s}px Poppins`; x.textAlign = 'center'; for (let i = 0; i < 3; i++) { const f = (t * 2.5 + i / 3) % 1; x.globalAlpha = 1 - f; x.fillStyle = '#ffd43b'; x.strokeStyle = 'rgba(14,16,24,0.9)'; x.lineWidth = 8 * s;
    const X = p[0] + (i - 1) * 90 * s + Math.sin(t * 60 + i) * 4 * s, Y = p[1] - (40 + f * 120) * s; x.strokeText(txt, X, Y); x.fillText(txt, X, Y); } x.restore(); }
function ziegeAt(p, ry, hx = 0, hy = 0) { const z = HU.ziege; z.position.set(...p); z.rotation.set(0, ry, 0); z.userData.head.rotation.set(0.15 + hx, hy, 0); return z; }
// Flocken fliegen vom Rasierer weg
function flockenAt(p, t, n = 16) { flocken.visible = true; flocken.children.forEach((f, i) => { const ff = (t * 1.6 + i / 26) % 1; const a = i * 2.4; f.visible = i < n; f.position.set(p.x + Math.cos(a) * 0.05 + Math.cos(a) * ff * 0.25, p.y - ff * ff * 0.9 + 0.02, p.z + Math.sin(a) * 0.05 + Math.sin(a) * ff * 0.12); f.rotation.set(ff * 6 + i, i, 0); }); }
// Eichhörnchen auf Michaels linker Schulter
const eiPlace = (p, ry) => { place(ei, [p.x, p.y, p.z], ry); ei.scale.setScalar(1.5); };
const aufSchulter = (d, t) => { d.updateMatrixWorld(true); const p = wpos(d.userData.arms[0], [0.03, 0.06, -0.02]); eiPlace(p, d.rotation.y + 0.5); ei.userData.arme.forEach((a, i) => a.rotation.set(-1.4 + Math.sin(t * 14 + i) * 0.15, 0, 0)); ei.userData.head.rotation.set(0, Math.sin(t * 2) * 0.2, 0); return p; };

// ---------- Schnappschüsse ----------
const snap = (setup, c, mode) => { hideAll(); setup(); const m = E.setMode('day', mode); E.render(c, m); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(E.renderer.domElement, 0, 0); return cv; };
const SNAP_STEFFI = snap(() => { place(st, [-6.5, 0, 7.2], 0.3); st.userData.laecheln(0.6); }, { pos: V(-6.3, 1.62, 8.6), target: V(-6.45, 1.56, 7.2), fov: 34, shadow: 3 }, TAG);
const VNC = (() => { const b = V(...VNP); return { pos: V(b.x + 0.12, 1.4, b.z + 2.45), target: V(b.x, 1.22, b.z), fov: 38, shadow: 3 }; })();
const SNAP_VORHER = snap(() => { place(miF, VNP, 0.06, {}, 'neutral', 0.4); F.all(1); miF.userData.update(1.3); }, VNC, TAG);
const SNAP_NACHHER = snap(() => { place(miF, VNP, 0.06, {}, 'grin', 0.4); F.all(0); uhr.visible = true; FU.setMouthOpen(0.6); miF.userData.update(1.3); }, VNC, TAG);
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

// ---------- Saubere Ecke in der Hütte (Nils 31.12.: Hook vor hellem, ordentlichem Hintergrund, damit das Ungepflegte rausknallt) ----------
const ECKE = (() => { const g = new THREE.Group(); const FYh = HU.FY; g.position.set(3.28, FYh, -2.45); E.scene.add(g);
  const kc = document.createElement('canvas'); kc.width = 512; kc.height = 512; { const x = kc.getContext('2d'); x.fillStyle = '#efe7da'; x.fillRect(0, 0, 512, 512); let sd = 5; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '180,160,130' : '255,255,250'},${0.05 + r() * 0.06})`; const w = 8 + r() * 40; x.fillRect(r() * 512, r() * 512, w, w * 0.4); } }
  const kt = new THREE.CanvasTexture(kc); kt.colorSpace = THREE.SRGBColorSpace; kt.wrapS = kt.wrapT = THREE.RepeatWrapping; kt.repeat.set(2, 2);
  const wand = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.3), new THREE.MeshStandardMaterial({ map: kt, roughness: 0.95 })); wand.rotation.y = -Math.PI / 2; wand.position.set(0, 1.15, 0); wand.receiveShadow = true; g.add(wand);
  const leiste = M({ color: 0xb8865a, roughness: 0.6 }); g.add(box(0.03, 0.08, 2.9, leiste, -0.015, 0.04, 0)); g.add(box(0.03, 0.05, 2.9, leiste, -0.015, 2.28, 0));
  // Teppich (gestreift)
  const tc = document.createElement('canvas'); tc.width = 256; tc.height = 128; { const x = tc.getContext('2d'); const cols = ['#c9584a', '#f1e3c8', '#3d6a8a', '#f1e3c8']; for (let i = 0; i < 16; i++) { x.fillStyle = cols[i % 4]; x.fillRect(i * 16, 0, 16, 128); } x.strokeStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 128; i += 4) { x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); } }
  const tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.SRGBColorSpace; const tep = box(1.5, 0.012, 2.2, new THREE.MeshStandardMaterial({ map: tt, roughness: 1 }), -0.95, 0.008, 0, 0.004); g.add(tep);
  // Regal mit gefalteter Wäsche, Büchern, Glas mit Blumen
  const holzH = M({ color: 0xc49a6a, roughness: 0.55 }); for (const y of [1.35, 1.75]) g.add(box(0.26, 0.035, 1.0, holzH, -0.14, y, -0.75));
  const tuch = [0xf4f0e6, 0x9cc0d8, 0xe8c8a0]; for (let i = 0; i < 3; i++) g.add(box(0.2, 0.05, 0.3, M({ color: tuch[i], roughness: 0.9 }), -0.14, 1.395 + i * 0.05, -1.0));
  const buch = [0x8a3a3a, 0x2f5a7a, 0x3a6a3a, 0xc8a040, 0x6a4a8a]; for (let i = 0; i < 5; i++) { const b = box(0.18, 0.22 - (i % 2) * 0.03, 0.04, M({ color: buch[i], roughness: 0.6 }), -0.14, 1.88 - (i % 2) * 0.015, -0.55 + i * 0.05); g.add(b); }
  const vase = cyl(0.05, 0.04, 0.16, new THREE.MeshStandardMaterial({ color: 0xbfe0e8, roughness: 0.1, transparent: true, opacity: 0.7 }), -0.14, 1.45, -0.5, 14); g.add(vase);
  for (let i = 0; i < 5; i++) { const st2 = cyl(0.004, 0.004, 0.2, M({ color: 0x4a7a3a }), -0.14 + Math.cos(i * 1.3) * 0.02, 1.6, -0.5 + Math.sin(i * 1.3) * 0.02, 4); g.add(st2); g.add(sphere(0.022, M({ color: [0xf0c040, 0xf6f2ea, 0xe86a8a][i % 3], roughness: 0.6 }), -0.14 + Math.cos(i * 1.3) * 0.04, 1.72, -0.5 + Math.sin(i * 1.3) * 0.04, 8)); }
  // runder Spiegel + Bilderrahmen (Wald-Aquarell)
  const sp = new THREE.Mesh(new THREE.CircleGeometry(0.24, 32), new THREE.MeshStandardMaterial({ color: 0xcfe0ea, metalness: 0.9, roughness: 0.08 })); sp.rotation.y = -Math.PI / 2; sp.position.set(-0.02, 1.62, 0.55); g.add(sp);
  const rr = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.02, 8, 32), holzH); rr.rotation.y = -Math.PI / 2; rr.position.copy(sp.position); g.add(rr);
  const bc = document.createElement('canvas'); bc.width = 128; bc.height = 160; { const x = bc.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, '#bfe0f0'); gr.addColorStop(1, '#f6efe0'); x.fillStyle = gr; x.fillRect(0, 0, 128, 160); x.fillStyle = '#5a8a5a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(10 + i * 20, 130); x.lineTo(20 + i * 20, 60 + (i % 3) * 12); x.lineTo(30 + i * 20, 130); x.fill(); } }
  const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; const bild = box(0.02, 0.4, 0.32, [holzH, holzH, holzH, holzH, holzH, holzH], -0.02, 1.25, 1.0); g.add(bild); const bp = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.34), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.8 })); bp.rotation.y = -Math.PI / 2; bp.position.set(-0.035, 1.25, 1.0); g.add(bp);
  // Pflanze im Topf auf dem Boden + kleine Lampe
  const tp = cyl(0.14, 0.11, 0.26, M({ color: 0xd8c8b0, roughness: 0.7 }), -0.3, 0.13, 1.15, 16); g.add(tp); for (let i = 0; i < 9; i++) { const bl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), M({ color: 0x4a8a4a, roughness: 0.6 })); bl.scale.set(0.45, 1.3, 0.2); bl.position.set(-0.3 + Math.cos(i * 0.7) * 0.07, 0.42 + (i % 3) * 0.07, 1.15 + Math.sin(i * 0.7) * 0.07); bl.rotation.set(Math.sin(i) * 0.4, i * 0.7, Math.cos(i) * 0.4); g.add(bl); }
  const lampe = new THREE.PointLight(0xffe2b8, 0, 4.5, 1.6); lampe.position.set(-1.3, 2.0, 0.2); g.add(lampe); g.userData.lampe = lampe;
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); wand.castShadow = false; g.visible = false; return g; })();
prop(ECKE);
const ECKE_P = [2.45, HU.FY, -2.4], ECKE_RY = -Math.PI / 2;
const ECKE_L = { ...HL.INNEN, exp: 1.18, hemi: [0xfff4e6, 0x9a7a58, 1.15], fill: 0.5, vig: 0.18, sat: 1.05 };
const inEcke = (d, face, t) => { HU.setInnen(true); ECKE.visible = true; ECKE.userData.lampe.intensity = 2.4; return place(d, ECKE_P, ECKE_RY, {}, face, t); };
const eckeCam = (k, o = {}) => { const b = V(...ECKE_P); const y = HU.FY + (o.y ?? 1.25), dd0 = o.d0 ?? 3.0, dd1 = o.d1 ?? 2.6, sx = o.sx ?? 0.15; const at = (dd) => V(b.x - dd, HU.FY + (o.ch ?? (o.y ?? 1.25) + 0.15), b.z - sx); return { pos: at(dd0).lerp(at(dd1), ease(k)), target: V(b.x, y, b.z), fov: o.fov ?? 42, shadow: 4 }; };
// Herzen über dem Kopf (er denkt an Steffi) – absurder Widerspruch zum Waldschrat-Look
function herzen(x, p, t, n = 6) { if (!p) return; x.save(); for (let i = 0; i < n; i++) { const f = (t * 0.55 + i / n) % 1; const X = p[0] + (i % 2 ? 1 : -1) * (120 + (i % 3) * 35) * s + Math.sin(i * 2.3 + t * 2) * 18 * s, Y = p[1] + 60 * s - f * 170 * s; const sz = (44 + (i % 3) * 14) * s * (0.7 + 0.3 * Math.sin(f * Math.PI));
    x.globalAlpha = Math.min(1, Math.sin(f * Math.PI) * 1.4); x.fillStyle = ['#ff4d6d', '#ff8ac8', '#ff2d55'][i % 3]; x.strokeStyle = 'rgba(40,10,20,0.55)'; x.lineWidth = 3 * s; x.beginPath(); x.moveTo(X, Y + sz * 0.35); x.bezierCurveTo(X - sz, Y - sz * 0.35, X - sz * 0.45, Y - sz, X, Y - sz * 0.45); x.bezierCurveTo(X + sz * 0.45, Y - sz, X + sz, Y - sz * 0.35, X, Y + sz * 0.35); x.fill(); x.stroke(); } x.restore(); }
const HOOK2 = false;   // Nils 31.12.: neuer Hook in der sauberen Ecke – für Tag 4 nicht gerendert (kein Okay vor dem Render), Vorlage für nächste Folgen (true setzen)
const SH = [];
// 0 Das ist Michael. – Hof, sauber nach Tag 3, weiße Weste
SH[0] = [(k, t) => { hideAll(); const d = place(mi, VNP, 0.1, {}, 'smug', t);
  return { c: frontCam(d, k, { y: 1.15, d0: 3.6, d1: 3.1, sx: 0.3, fov: 42 }), mode: TAG, draw: x => bigLabel(x, '🧔 MICHAEL', [540, 330], since(t, 0.15, 0.25)) }; }];
// 1 Michael zieht seine Weste aus. – erst Weste an (Hände am Kragen), dann Fell + Weste fliegt weg
const T_AUS = S(1) + (S(2) - S(1)) * 0.42;
SH[1] = [(k, t) => { hideAll();
  if (t < T_AUS) { const d = place(mi, VNP, 0.1, {}, 'smug', t); const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.9, 0, (i ? -1 : 1) * 0.1); U.elbows[i].rotation.set(-1.9, (i ? 1 : -1) * 0.4, 0); }); d.updateMatrixWorld(true);
    return { c: frontCam(d, k, { y: 1.2, d0: 3.0, d1: 2.8, sx: 0.25, ch: 1.4, fov: 42 }), mode: TAG }; }
  const u = clamp((t - T_AUS) / 0.5); const d = place(miF, VNP, 0.1, {}, 'grin', t); F.all(1); const U = d.userData; U.arms[1].rotation.set(-1.0 + u * 0.6, 0, -0.5 - u * 0.2); U.elbows[1].rotation.set(-0.4, 0, 0); d.updateMatrixWorld(true);
  const hp = wpos(U.hands[1], [0, -0.08, 0]); const fu = clamp((t - T_AUS) / 0.7); westeLos.visible = true; westeLos.scale.setScalar(0.8); westeLos.position.copy(hp).add(V(0.12 + 0.25 * fu, -0.3 - (hp.y - 0.35) * fu * fu, 0.05)); westeLos.rotation.set(-0.2 - fu * 1.2, 0.3, 0.4 + fu * 0.8);
  return { c: frontCam(d, k, { y: 1.2, d0: 3.0, d1: 2.8, sx: 0.25, ch: 1.4, fov: 42 }), mode: TAG, draw: x => { flash(x, proj(wpos(U.torso, [0, 0.3, 0.2])), t, 7, 220); bigLabel(x, '🐻 FELL!', [540, 330], since(t, T_AUS + 0.05, 0.2), '#ffd43b'); } }; }];
// 2 Ein Eichhörnchen hält ihn für einen Baum. – klettert auf die Schulter, knabbert
SH[2] = [(k, t) => { hideAll(); const d = place(miF, VNP, 0.1, {}, 'neutral', t); F.all(1); const t0 = S(2) - 0.04; const u = clamp((t - t0) / 0.9);
  let p; if (u < 1) { const g0 = V(VNP[0] + 0.9, 0, VNP[2] + 0.3); const sh = wpos(d.userData.arms[0], [0, 0.065, -0.01]); const via = V(VNP[0] + 0.25, 0.75, VNP[2] + 0.15); const uu = ease(u);
      p = uu < 0.5 ? g0.clone().lerp(via, uu * 2) : via.clone().lerp(sh, (uu - 0.5) * 2); eiPlace(p, -1.2 + uu * 1.5); ei.userData.setPose('lauf'); ei.userData.nuss.visible = false; }
  else { p = aufSchulter(d, t); d.userData.setFace(t > t0 + 1.3 ? 'shock' : 'neutral'); d.userData.head.rotation.set(0, 0.35, 0); }
  return { c: { pos: V(VNP[0] + 0.95, 1.7, VNP[2] + 1.75), target: V(VNP[0] - 0.05, 1.42, VNP[2]), fov: 40, shadow: 3 }, mode: TAG,
    draw: x => { bigLabel(x, '🐿️ = 🌳 ?', [540, 330], since(t, Ws(2, 'baum') - 0.35, 0.2), '#ffd43b'); } }; }];
// 3 Rückblende: „Und das war Michael vor vier Tagen“ = Michael Tag 0 selbst; „als … Handy geklingelt hat“ = Schublade halb offen von oben, Dating-App
const T_ALS = Ws(3, 'als') - 0.06;
SH[3] = [(k, t) => { hideAll(); HU.setInnen(true);
  if (t < T_ALS) { const u = clamp((t - S(3) + 0.04) / (T_ALS - S(3) + 0.04)); const d = place(miW, [-0.35, HU.FY, -4.2], 0.25, {}, 'neutral', t); d.userData.setStink(1.4); d.userData.head.rotation.set(0, Math.sin(t * 1.5) * 0.08, 0);
    return { c: faceCam(d, u, { d0: 2.5, d1: 2.2, sx: 0.25, ty: 0.0, tdy: -0.16, fov: 40 }), mode: NACHT_IN, draw: x => { HUD.badge(x, s, '⏪ VOR 4 TAGEN', 1, HUD.COL.lila); bigLabel(x, '🧔 MICHAEL · TAG 0', [540, 330], since(t, Ws(3, 'michael') - 0.15, 0.2), '#ffd43b'); } }; }
  const u = clamp((t - T_ALS) / (S(4) - 0.04 - T_ALS)); setSchub(0.75, 0.6, t); schubLicht.intensity = 0.2 + 0.1 * Math.sin(t * 20); schub.parent.updateMatrixWorld(true);
  phone.visible = true; phone.position.copy(wpos(schub, [0.02 + Math.sin(t * 70) * 0.003, -0.112, 0.08])); phone.rotation.set(-Math.PI / 2, 0, 0.25 + Math.sin(t * 60) * 0.02); phone.userData.glow.intensity = 0.2;
  const pc = wpos(schub, [0.02, -0.11, 0.08]);
  return { c: cam([pc.x + 0.05, pc.y + 1.05, pc.z + 0.2], [pc.x + 0.03, pc.y + 0.8, pc.z + 0.15], [pc.x - 0.02, pc.y, pc.z - 0.03], [pc.x - 0.01, pc.y, pc.z - 0.02], u, 44, 2), mode: NACHT_IN,
    draw: x => { HUD.badge(x, s, '⏪ VOR 4 TAGEN', 1, HUD.COL.lila); bigLabel(x, '📳 BRRRR', [540, 330], since(t, T_ALS + 0.1, 0.15), '#fff'); HUD.arrowLabel(x, s, 'DATING-APP 🔥', proj(pc), [760, 1560], since(t, Ws(3, 'handy') - 0.2, 0.25)); } }; }];
// 4 Ein Match mit Steffi.
SH[4] = [(k, t) => { hideAll(); HU.setInnen(true); const d = place(miW, [0.2, HU.FY, -3.8], -0.25, {}, 'shock', t); handsPhone(d); phone.userData.glow.intensity = 0.9;
  return { c: faceCam(d, k, { d0: 2.3, d1: 2.15, sx: 0.3, ty: 0.0, tdy: -0.15, fov: 40 }), mode: NACHT_IN, draw: x => { dim(0.4)(x); phoneMatch(x, since(t, S(4) - 0.05, 0.25), since(t, Ws(4, 'steffi') - 0.35, 0.6)); HUD.badge(x, s, '⏪ VOR 4 TAGEN', 1, HUD.COL.lila); } }; }];
// 5 Das Problem:
SH[5] = [(k, t) => { hideAll(); HU.setStrahlen(false); place(mi, [0, 0, 5.2], 0, {}, 'sad', t);
  return { c: cam([0.3, 1.5, 8.2], [0.9, 3.6, 10.6], [0, 1.1, 5.2], [0, 0.9, 4.8], k, 44, 10), mode: ABEND, draw: x => bigLabel(x, '⚠️ DAS PROBLEM', [540, 330], since(t, S(5), 0.2), '#ff6a6a') }; }];
// 6 seit fünf Jahren keinen Menschen / Date in zehn Tagen
SH[6] = [(k, t) => { hideAll(); const d = place(mi, [0, 0, 5.2], 0.2, {}, 'angst', t); return { c: faceCam(d, k, { d0: 2.2, d1: 1.8, sx: -0.25, ty: 0.05, tdy: -0.12, fov: 38 }), mode: ABEND, draw: x => bigLabel(x, '👥 5 JAHRE KEIN MENSCH', [540, 330], since(t, Ws(6, 'menschen') - 0.4, 0.2), '#ffd43b') }; },
  (k, t) => { hideAll(); HU.setStrahlen(false); const d = place(mi, [0, 0, 5.2], 0.2, {}, 'shock', t); d.userData.arms.forEach((a, i) => a.rotation.set(-0.3, 0, (i ? -1 : 1) * 0.5)); d.updateMatrixWorld(true);
    return { c: cam([1.3, 1.4, 8.0], [1.0, 1.4, 7.4], [0, 1.2, 5.2], [0, 1.25, 5.2], k, 42, 6), mode: ABEND, draw: x => bigLabel(x, '📅 DATE IN 10 TAGEN', [540, 330], since(t, Ws(6, 'zehn') - 0.2, 0.2), '#ffd43b', 'rgba(14,16,24,0.88)', 58) }; }];
// 7–8 Und jetzt das, was knapp verloren hat: Körperhaare. – Kommentar-Karte, Badge TAG 4
const KOMM = t => x => { HUD.badge(x, s, 'TAG 4', since(t, S(7), 0.2), HUD.COL.gruen); HUD.comment(x, s, W, H, 'baerbel.99', 'KÖRPERHAARE!!! der hat mehr fell als meine katze 😭🐈', since(t, S(7) + 0.05, 0.35), { likes: '3.987', tag: '· Folge 2', y: 300 }); };
SH[7] = [(k, t) => { hideAll(); const d = place(miF, VNP, 0.1, {}, 'neutral', t); F.all(1); return { c: frontCam(d, k, { y: 1.62, d0: 2.7, d1: 2.5, sx: 0.2, ch: 1.6, fov: 42 }), mode: TAG, draw: KOMM(t) }; }];
SH[8] = [(k, t) => { hideAll(); const d = place(miF, VNP, 0.1, {}, 'shock', t); F.all(1); return { c: frontCam(d, k, { y: 1.55, d0: 2.3, d1: 2.15, sx: 0.15, ch: 1.55, fov: 42 }), mode: TAG, draw: x => { KOMM(t)(x); bigLabel(x, '🐻 KÖRPERHAARE', [540, 1150], since(t, S(8) - 0.05, 0.15), '#ffd43b', 'rgba(14,16,24,0.85)', 66); } }; }];
// 9 Michael ist behaarter als Günther. – beide nebeneinander (Günther auf dem Baumstumpf)
SH[9] = [(k, t) => { hideAll(); const d = place(miF, [-3.75, 0, 3.4], 0.35, {}, 'smug', t); F.all(1); place(gu, [GSTUMP[0], 0.36, GSTUMP[2]], -0.3); gu.userData.head.rotation.set(-0.1, -0.6 + Math.sin(t * 2) * 0.1, 0);
  return { c: cam([-3.15, 1.45, 6.6], [-3.2, 1.42, 6.3], [-3.5, 1.05, 3.4], [-3.5, 1.05, 3.4], k, 42, 4), mode: TAG,
    draw: x => { HUD.arrowLabel(x, s, 'MICHAEL 🐻🐻🐻', proj(wpos(d.userData.torso, [0, 0.35, 0.2])), [300, 560], since(t, Ws(9, 'michael') - 0.1, 0.25)); HUD.arrowLabel(x, s, 'GÜNTHER 🦝', proj(wpos(gu.userData.head, [0, 0.05, 0])), [800, 760], since(t, Ws(9, 'günther') - 0.25, 0.25)); bigLabel(x, '📏 BEHAARTER', [540, 330], since(t, Ws(9, 'behaarter') - 0.2, 0.2), '#ff6a6a'); } }; }];
// 10 Erster Plan: – Feuerstelle, Harztopf am Feuer
const TOPF_P = V(-4.35, 0.03, 4.35);
const harzCam = (d, k, ap, f = 1) => { const hd = head(d, 0.0); const tg = ap.clone().lerp(hd, 0.45); return cam([tg.x + 0.45 * f, tg.y + 0.15, tg.z + 1.85 * f], [tg.x + 0.42 * f, tg.y + 0.13, tg.z + 1.72 * f], [tg.x, tg.y, tg.z], [tg.x, tg.y, tg.z], k, 42, 3); };
const amFeuer = (face, t) => { HU.setFeuer(true); topf.visible = true; topf.position.copy(TOPF_P); return place(miF, SITZ, SITZ_RY, { sit: true, seatH: 0.46 }, face, t); };
SH[10] = [(k, t) => { hideAll(); const d = amFeuer('smug', t); F.all(1); return { c: cam([-2.3, 1.55, 7.2], [-2.5, 1.5, 6.9], [-4.3, 0.75, 4.0], [-4.3, 0.75, 4.0], k, 46, 5), mode: TAG, draw: x => bigLabel(x, '🌲 NATUR-PLAN', [540, 330], since(t, S(10), 0.2), '#ffd43b') }; }];
// 11 Waxing mit Baumharz. – Spatel mit Harz, auf den Arm streichen
SH[11] = [(k, t) => { hideAll(); const d = amFeuer('grin', t); F.all(1); armVor(d); const U = d.userData; const ap = wpos(U.elbows[0], [0, -0.12, 0.05]); const w = Math.sin(t * 8); const hp = rechtsAn(d); spatel.visible = true; spatel.position.copy(ap).add(V(0.04 + w * 0.03, 0.02, 0.06)); spatel.rotation.set(-0.6, 0.3, 1.2 + w * 0.2);
  return { c: harzCam(d, k, ap), mode: TAG,
    draw: x => { HUD.arrowLabel(x, s, 'BAUMHARZ 🍯', proj(spatel.localToWorld(V(0, 0.25, 0))), [300, 560], since(t, Ws(11, 'baumharz') - 0.2, 0.25)); bigLabel(x, '🌲 WAXING', [540, 330], since(t, Ws(11, 'waxing') - 0.15, 0.2), '#ffd43b'); } }; }];
// 12 Michael reißt ab. – Streifen fliegt hoch
SH[12] = [(k, t) => { hideAll(); const d = amFeuer('angst', t); F.all(1); armVor(d); const U = d.userData; const ap = wpos(U.elbows[0], [0, -0.12, 0.06]); const t0 = Ws(12, 'reißt') - 0.05; const u = clamp((t - t0) / 0.25);
  const hp = rechtsAn(d); U.arms[1].rotation.x = -0.9 - u * 1.2; d.updateMatrixWorld(true); const hp2 = wpos(U.hands[1], [0, -0.1, 0.04]); streifen.visible = true; streifen.position.copy(ap.clone().lerp(hp2, u)); streifen.rotation.set(-0.5 - u * 1.5, 0.3, 1.2 - u);
  if (u >= 1) d.userData.setMouthOpen(1);
  return { c: harzCam(d, k, ap, 1.25), mode: TAG,
    draw: x => bigLabel(x, '💥 RATSCH!', [540, 330], since(t, t0 + 0.1, 0.12), '#ff6a6a', 'rgba(14,16,24,0.88)', 72) }; }];
// 13 Die Haare bleiben dran. – Arm nah: Fell unverändert, Streifen leer
SH[13] = [(k, t) => { hideAll(); const d = amFeuer('shock', t); F.all(1); armVor(d); const U = d.userData; const ap = wpos(U.elbows[0], [0, -0.12, 0.06]); U.arms[1].rotation.set(-2.0, 0, -0.3); U.elbows[1].rotation.set(-0.5, 0, 0); d.updateMatrixWorld(true); streifen.visible = true; streifen.position.copy(wpos(U.hands[1], [0, -0.16, 0.03])); streifen.rotation.set(0.2, 0.3, 0.1);
  return { c: harzCam(d, k, ap, 0.9), mode: TAG,
    draw: x => { HUD.arrowLabel(x, s, 'HAARE: NOCH DA 🤨', proj(ap), [300, 560], since(t, Ws(13, 'haare') - 0.1, 0.25)); } }; }];
// 14 Das Harz auch. – Harz-Kleckse kleben im Fell
SH[14] = [(k, t) => { hideAll(); const d = amFeuer('angst', t); F.all(1); harzArm.visible = true; armVor(d); const U = d.userData; const ap = wpos(U.elbows[0], [0, -0.12, 0.06]);
  return { c: harzCam(d, k, ap, 0.9), mode: TAG,
    draw: x => { flash(x, proj(ap), t, 5, 90, '#ffc04a'); bigLabel(x, '🍯 HARZ: AUCH', [540, 330], since(t, Ws(14, 'harz') - 0.15, 0.2), '#ffa53a'); } }; }];
// 15 Dann setzt sich Günther auf seinen Rücken. – Sprung vom Baumstumpf
const guAmRuecken = (d, t, wackel = 0) => { d.updateMatrixWorld(true); const p = wpos(d.userData.torso, [0, 0.12, -0.24]); place(gu, [p.x, p.y, p.z], d.rotation.y); gu.userData.arme.forEach((a, i) => a.rotation.set(-1.9 + Math.sin(t * 12 + i) * 0.1 * wackel, 0, (i ? 1 : -1) * 0.75)); gu.userData.head.rotation.set(0.1, (Math.sin(t * 3) * 0.3) * (0.5 + wackel), 0); };
SH[15] = [(k, t) => { hideAll(); const d = amFeuer('neutral', t); F.all(1); harzArm.visible = true; d.updateMatrixWorld(true); const t0 = Ws(15, 'setzt') - 0.1; const u = clamp((t - t0) / 0.6); const tgt = wpos(d.userData.torso, [0, 0.12, -0.24]);
  if (u < 1) { const a = V(GSTUMP[0], 0.36, GSTUMP[2]); const p = a.clone().lerp(tgt, ease(u)); p.y += Math.sin(u * Math.PI) * 0.5; place(gu, [p.x, p.y, p.z], -2.2 + u * 2.3); gu.userData.arme.forEach(a2 => a2.rotation.set(-2.2, 0, 0)); } else guAmRuecken(d, t);
  return { c: cam([-5.9, 1.3, 4.6], [-5.8, 1.3, 4.5], [-3.95, 0.95, 3.6], [-3.95, 0.95, 3.6], k, 44, 4), mode: TAG, draw: x => bigLabel(x, '🦝 HOPP!', [540, 330], since(t, t0 + 0.2, 0.15), '#ffd43b') }; }];
// 16 Jetzt klebt Günther fest. – Michael steht auf und dreht sich, Günther hängt dran
SH[16] = [(k, t) => { hideAll(); topf.visible = true; topf.position.copy(TOPF_P); HU.setFeuer(true); const ry = 0.1 + Math.PI + Math.sin(t * 3.5) * 0.6; const d = place(miF, [-3.95, 0, 4.2], ry, {}, 'angst', t); F.all(1); harzArm.visible = true;
  const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-2.2 + Math.sin(t * 8 + i) * 0.15, 0, (i ? -1 : 1) * 0.5); U.elbows[i].rotation.set(-1.5, 0, 0); }); d.updateMatrixWorld(true); guAmRuecken(d, t, 1);
  return { c: cam([-3.6, 1.6, 6.9], [-3.65, 1.58, 6.6], [-3.95, 1.15, 4.2], [-3.95, 1.15, 4.2], k, 42, 4), mode: TAG, draw: x => { HUD.arrowLabel(x, s, 'FESTGEKLEBT 🍯', proj(wpos(gu.userData.head, [0, 0.08, 0])), [780, 1180], since(t, Ws(16, 'klebt') - 0.1, 0.25)); bigLabel(x, '🦝 + 🍯 = 😱', [540, 330], since(t, S(16) + 0.1, 0.2), '#ffd43b'); } }; }];
// 17 In der alten Büro-Kiste findet er einen Rasierer mit Batterien von 2021. – Schublade von oben, dann Rasierer + Batterien
const T_RAS = Ws(17, 'rasierer') - 0.15;
SH[17] = [(k, t) => { hideAll(); HU.setInnen(true); setSchub(0.8); schub.parent.updateMatrixWorld(true); const rp = wpos(schub, [0.05, -0.1, 0.06]); rasierer.visible = true; rasierer.position.copy(rp); rasierer.rotation.set(-Math.PI / 2, 0, 0.5);
    batt.visible = true; batt.position.copy(wpos(schub, [-0.12, -0.11, 0.0])); batt.rotation.set(0, 0.4, 0);
    return { c: cam([rp.x + 0.02, rp.y + 1.1, rp.z + 0.35], [rp.x + 0.02, rp.y + 0.85, rp.z + 0.28], [rp.x - 0.02, rp.y, rp.z], [rp.x - 0.02, rp.y, rp.z], k, 42, 2), mode: INNEN, draw: x => { bigLabel(x, '📦 BÜRO-KISTE', [540, 330], since(t, Ws(17, 'büro-kiste') - 0.2, 0.2), '#ffd43b'); HUD.arrowLabel(x, s, 'RASIERER 🪒', proj(rp), [760, 1500], since(t, T_RAS, 0.25)); } }; },
  (k, t) => { hideAll(); HU.setInnen(true); const d = place(miF, [-0.5, HU.FY, -4.6], 0.15, {}, 'smug', t); F.all(1); harzArm.visible = true; const hp = handVor(d, 1); const hl = handVor(d, 0); rasierer.visible = true; rasierer.position.copy(hp).add(V(0, 0.02, 0)); rasierer.rotation.set(0, 0.15, 0); batt.visible = true; batt.position.copy(hl).add(V(0, 0.02, 0)); batt.rotation.set(0.3, 0.6, 0);
    return { c: frontCam(d, k, { y: 1.2 + HU.FY, d0: 2.1, d1: 2.0, sx: 0.1, ch: 1.4 + HU.FY, fov: 42 }), mode: INNEN, draw: x => HUD.arrowLabel(x, s, 'BATTERIEN: 2021 🔋', proj(batt.position), [300, 560], since(t, Ws(17, 'batterien') - 0.2, 0.25)) }; }];
// 18 Er brummt noch. – Rasierer vibriert vor Michaels Gesicht
SH[18] = [(k, t) => { hideAll(); HU.setInnen(true); const d = place(miF, [-0.5, HU.FY, -4.6], 0.15, {}, 'grin', t); F.all(1); harzArm.visible = true; const U = d.userData; U.arms[1].rotation.set(-1.6, 0, -0.3); U.elbows[1].rotation.set(-1.5, 0.6, 0); d.updateMatrixWorld(true); const hp = wpos(U.hands[1], [0, -0.09, 0.04]); rasierer.visible = true; rasierer.position.copy(hp).add(V(Math.sin(t * 80) * 0.004, 0.02, 0)); rasierer.rotation.set(0, 0.15, Math.sin(t * 70) * 0.05);
  return { c: faceCam(d, k, { d0: 2.3, d1: 2.15, sx: -0.3, ty: -0.1, tdy: -0.15, fov: 40 }), mode: INNEN, draw: x => bzz(x, proj(rasierer.position.clone().add(V(0, 0.1, 0))), t) }; }];
// 19–21 Verbesserung Nummer eins: die Arme. – Arm rasieren (Hand → Schulter), Uhr am Handgelenk
const rasierArm = (d, t, k0) => { armVor(d); const U = d.userData; const pos = 0.25 + (1 - k0) * 0.75; const ap = wpos(U.elbows[0], [0.0, -0.22 + 0.2 * clamp(pos), 0.05]); const hp = rechtsAn(d); rasierer.visible = true; rasierer.position.copy(ap).add(V(0.02, 0.03 + Math.sin(t * 9) * 0.01, 0.06)); rasierer.rotation.set(-0.3, 0.6, 1.3); return ap; };
SH[19] = [(k, t) => { hideAll(); const d = place(miF, VNP, 0.1, {}, 'smug', t); F.all(1); harzArm.visible = false; const hp = handVor(d, 1); rasierer.visible = true; rasierer.position.copy(hp).add(V(Math.sin(t * 80) * 0.004, 0.02, 0)); rasierer.rotation.set(0, 0.15, 0);
  return { c: frontCam(d, k, { y: 1.2, d0: 2.7, d1: 2.5, sx: 0.2, ch: 1.45, fov: 42 }), mode: TAG, draw: x => { flash(x, proj(rasierer.position), t, 5, 90); bigLabel(x, '1️⃣ VERBESSERUNG', [540, 330], since(t, S(19), 0.2), '#3ddc84'); } }; }];
SH[20] = [(k, t) => { hideAll(); const d = place(miF, VNP, 0.1, {}, 'grin', t); F.all(1); const kk = 1 - clamp((t - S(20)) / (S(22) - S(20) - 0.2)); F.set('armL', kk); uhr.visible = true; const ap = rasierArm(d, t, kk); flockenAt(rasierer.position, t, 14); 
  return { c: frontCam(d, k, { y: 1.25, d0: 2.5, d1: 2.4, sx: 0.25, ch: 1.45, fov: 42 }), mode: TAG, draw: x => HUD.fixStamp(x, s, W, H, 'ARME', clamp((t - S(20) + 0.05) / 1.0)) }; }];
SH[21] = [(k, t) => { hideAll(); const d = place(miF, VNP, 0.1, {}, 'shock', t); F.all(1); const kk = 1 - clamp((t - S(20)) / (S(22) - S(20) - 0.2)); F.set('armL', kk); const U = d.userData; armVor(d); const up = wpos(uhr, [0, 0, 0.05]); rasierArm(d, t, kk); flockenAt(rasierer.position, t, 10);
    return { c: cam([up.x + 0.32, up.y + 0.22, up.z + 0.5], [up.x + 0.28, up.y + 0.2, up.z + 0.45], [up.x, up.y, up.z], [up.x, up.y, up.z], k, 40, 2), mode: TAG,
      draw: x => { HUD.fixStamp(x, s, W, H, 'ARME', clamp((t - S(20) + 0.05) / 1.0)); const ta = Ws(21, 'armbanduhr') - 0.3; if (t > ta) flash(x, proj(up), t, 7, 120); HUD.arrowLabel(x, s, 'BÜRO-UHR ⌚', proj(up), [760, 1180], since(t, ta, 0.25)); bigLabel(x, '⌚ DA IST SIE JA!', [540, 330], since(t, ta + 0.1, 0.2), '#ffd43b'); } }; }];
// 22–24 Verbesserung Nummer zwei: Brust und Bauch. – Haare reichen für ein Kissen
SH[22] = [(k, t) => { hideAll(); const d = place(miF, VNP, 0.1, {}, 'smug', t); F.all(1); F.set('armL', 0); F.set('armR', 0);
  return { c: frontCam(d, k, { y: 1.0, d0: 3.2, d1: 3.0, sx: 0.3, ch: 1.35, fov: 44 }), mode: TAG, draw: x => bigLabel(x, '2️⃣ VERBESSERUNG', [540, 330], since(t, S(22), 0.2), '#3ddc84') }; }];
SH[23] = [(k, t) => { hideAll(); const d = place(miF, VNP, 0.1, {}, 'grin', t); F.all(1); F.set('armL', 0); F.set('armR', 0); const kk = 1 - clamp((t - S(23) + 0.1) / (S(24) - S(23) + 0.3)); F.set('front', kk);
  const U = d.userData; U.arms[1].rotation.set(-0.7, 0, -0.1); U.elbows[1].rotation.set(-1.5, 0.6, 0); d.updateMatrixWorld(true); const y = 0.5 - (1 - kk) * 0.5; const rp = wpos(U.torso, [0.02, y, 0.23]); rasierer.visible = true; rasierer.position.copy(rp).add(V(Math.sin(t * 9) * 0.04, 0, 0)); rasierer.rotation.set(0.2, 0, 0.1);
  flockenAt(rp, t, 18);
  return { c: frontCam(d, k, { y: 1.3, d0: 2.5, d1: 2.4, sx: 0.2, ch: 1.5, fov: 42 }), mode: TAG, draw: x => HUD.fixStamp(x, s, W, H, 'BRUST + BAUCH', clamp((t - S(23) + 0.05) / 1.0)) }; }];
SH[24] = [(k, t) => { hideAll(); kissen.visible = true; kissen.position.set(VNP[0] + 0.2, 0, VNP[2] + 0.7); kissen.rotation.y = 0.3; const u = clamp((t - Ws(24, 'kissen') + 0.6) / 0.5);
  place(gu, [VNP[0] + 0.2, 0.2, VNP[2] + 0.72], 0.6); gu.userData.setPose('vier'); gu.userData.body.rotation.set(1.45 * u, 0, 0); gu.userData.body.position.set(0, 0.1 * u, 0); gu.userData.head.rotation.set(-1.2 * u, 0.4, 0); gu.visible = u > 0;
  const kp = kissen.position; return { c: cam([kp.x + 0.55, 0.95, kp.z + 1.7], [kp.x + 0.5, 0.9, kp.z + 1.55], [kp.x, 0.2, kp.z], [kp.x, 0.2, kp.z], k, 42, 3), mode: TAG,
    draw: x => { bigLabel(x, '🛏️ EIN GANZES KISSEN', [540, 330], since(t, Ws(24, 'kissen') - 0.3, 0.2), '#ffd43b'); if (u >= 1) HUD.arrowLabel(x, s, 'GÜNTHER: 😴', proj(wpos(gu.userData.head)), [760, 1180], since(t, Ws(24, 'kissen') + 0.2, 0.25)); } }; }];
// 25–28 Verbesserung Nummer drei: der Rücken. Da hilft die Ziege. Sie hält die Haare für Heu. – im Gehege
const GEH = [5.3, 0, 5.3], GEH_RY = -0.35;
const ballen = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#d8b860'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 1500; i++) { x.strokeStyle = Math.random() < 0.5 ? 'rgba(120,90,30,0.4)' : 'rgba(255,240,180,0.4)'; x.lineWidth = 1; const px = Math.random() * 128, py = Math.random() * 128; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 10, py + (Math.random() - 0.5) * 3); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = box(0.9, 0.42, 0.55, new THREE.MeshStandardMaterial({ map: t, roughness: 1 }), 0, 0.21, 0); g.add(box(0.92, 0.02, 0.02, M({ color: 0x8a3a2a }), 0, 0.0, 0.15), box(0.92, 0.02, 0.02, M({ color: 0x8a3a2a }), 0, 0.0, -0.15)); g.children.forEach(c2 => c2.position.y = 0.212); return g; })();
E.scene.add(ballen); prop(ballen);
const sitzGehege = (face, t) => { HU.huehner.forEach(h => h.visible = false); ballen.visible = true; ballen.position.set(GEH[0], 0, GEH[2] - 0.05); ballen.rotation.y = GEH_RY; const d = place(miF, GEH, GEH_RY, { sit: true, seatH: 0.44 }, face, t); F.all(1); F.set('armL', 0); F.set('armR', 0); F.set('front', 0); return d; };
const FW = V(Math.sin(GEH_RY), 0, Math.cos(GEH_RY)), LX = V(Math.cos(GEH_RY), 0, -Math.sin(GEH_RY));
const seitCam = (k, d0 = 2.6) => { const b = V(...GEH).addScaledVector(FW, -0.3); const at = (dd) => b.clone().addScaledVector(LX, dd).addScaledVector(FW, dd * 0.55).setY(1.25); return { pos: at(d0).lerp(at(d0 - 0.2), ease(k)), target: b.clone().setY(0.9), fov: 42, shadow: 4 }; };
const amGehege = (face, t) => { const d = place(miF, GEH, GEH_RY, {}, face, t); F.all(1); F.set('armL', 0); F.set('armR', 0); F.set('front', 0); return d; };
SH[25] = [(k, t) => { hideAll(); const d = amGehege('smug', t); ziegeAt([6.9, 0, 4.0], -0.9);
  return { c: frontCam(d, k, { y: 1.05, d0: 3.4, d1: 3.1, sx: 0.3, ch: 1.4, fov: 44 }), mode: TAG, draw: x => bigLabel(x, '3️⃣ VERBESSERUNG', [540, 330], since(t, S(25), 0.2), '#3ddc84') }; }];
SH[26] = [(k, t) => { hideAll(); const d = amGehege('angst', t); ziegeAt([6.9, 0, 4.0], -0.9); const U = d.userData; U.arms[1].rotation.set(-2.9, 0, -0.2); U.elbows[1].rotation.set(-2.3 + Math.sin(t * 6) * 0.15, 0, 0); d.updateMatrixWorld(true); const hp = wpos(U.hands[1], [0, -0.1, 0]); rasierer.visible = true; rasierer.position.copy(hp); rasierer.rotation.set(Math.PI, 0, 0);
  const a = d.rotation.y + Math.PI * 0.8; const b = d.position; return { c: { pos: V(b.x + Math.sin(a) * 2.4, 1.45, b.z + Math.cos(a) * 2.4), target: V(b.x, 1.25, b.z), fov: 42, shadow: 4 }, mode: TAG,
    draw: x => { HUD.fixStamp(x, s, W, H, 'RÜCKEN', clamp((t - S(26) + 0.05) / 1.0)); } }; }];
SH[27] = [(k, t) => { hideAll(); const d = sitzGehege('smug', t); const u = ease(clamp((t - S(27)) / 1.0)); const g1 = V(...GEH).addScaledVector(FW, -0.95); const zp = g1.clone().addScaledVector(FW, -0.9 * (1 - u)).addScaledVector(LX, 0.4 * (1 - u)); ziegeAt([zp.x, 0, zp.z], GEH_RY, 0.0, Math.sin(t * 3) * 0.2);
  return { c: seitCam(k, 3.4), mode: TAG, draw: x => bigLabel(x, '🐐 HILFT', [540, 330], since(t, Ws(27, 'ziege') - 0.3, 0.2), '#ffd43b') }; }];
SH[28] = [(k, t) => { hideAll(); const d = sitzGehege('grin', t); const kk = 1 - clamp((t - S(28) + 0.1) / (S(29) - S(28) - 0.1)); F.set('back', kk); d.updateMatrixWorld(true);
  const y = 0.08 + (1 - kk) * 0.4; const bp = wpos(d.userData.torso, [0.03, y, -0.3]); const g0 = V(...GEH).addScaledVector(FW, -1.0); const z = ziegeAt([g0.x, 0, g0.z], GEH_RY, 0, 0); z.updateMatrixWorld(true);
  const hd = wpos(z.userData.head, [0, 0, 0.05]); const dv = bp.clone().sub(hd).setY(0); dv.clampLength(0, 0.9); z.position.add(dv); z.userData.head.rotation.x = 0.15 + Math.sin(t * 14) * 0.06 + clamp((hd.y - bp.y) * 1.6, -0.6, 0.9); flockenAt(bp, t, 8);
  return { c: seitCam(k, 3.0), mode: TAG, draw: x => bigLabel(x, '🐐 = 🌾 HEU?!', [540, 330], since(t, Ws(28, 'heu') - 0.3, 0.2), '#ffd43b') }; }];
// 29–32 Vorher (Bär) / Nachher (Mensch) – Wisch + Regler
SH[29] = [(k, t) => { hideAll(); return { c: VNC, mode: TAG, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); HUD.badge(x, s, 'VORHER 🐻', 1, HUD.COL.rot); } }; }];
SH[30] = [(k, t) => { hideAll(); return { c: VNC, mode: TAG, draw: x => { x.drawImage(SNAP_VORHER, 0, 0); HUD.badge(x, s, 'VORHER 🐻', 1, HUD.COL.rot); bigLabel(x, '🐻 BÄR', [540, 330], since(t, Ws(30, 'bär') - 0.3, 0.2), '#ff6a6a'); } }; }];
const wisch = (t, lab) => x => { const wk = clamp((t - S(31) + 0.05) / 0.4); x.drawImage(SNAP_VORHER, 0, 0); if (wk > 0) { x.save(); x.beginPath(); x.rect(W * (1 - wk), 0, W * wk, H); x.clip(); x.drawImage(SNAP_NACHHER, 0, 0); x.restore(); if (wk < 1) { x.fillStyle = '#fff'; x.fillRect(W * (1 - wk) - 6 * s, 0, 12 * s, H); } }
  HUD.badge(x, s, wk < 0.5 ? 'VORHER 🐻' : 'NACHHER 🙂', 1, wk < 0.5 ? HUD.COL.rot : HUD.COL.gruen); if (wk >= 1) flash(x, [W * 0.5, H * 0.45], t, 7, 220);
  if (lab) { HUD.chadMeter(x, s, 31, 40, clamp((t - S(32) + 0.1) / 1.0), { y: 330, titel: 'STAND NACH TAG 4', links: 'WALDSCHRAT', rechts: 'GENTLEMAN', emos: ['🐻', '🌲', '🙂', '🎩'] }); bigLabel(x, '🙂 MENSCH', [540, 1150], since(t, Ws(32, 'mensch') - 0.3, 0.2), '#3ddc84'); } };
SH[31] = [(k, t) => { hideAll(); return { c: VNC, mode: TAG, draw: wisch(t, false) }; }];
SH[32] = [(k, t) => { hideAll(); return { c: VNC, mode: TAG, draw: wisch(t, true) }; }];
// 33 Das Eichhörnchen zieht beleidigt aus. – springt von der Schulter, rennt mit der Nuss weg
SH[33] = [(k, t) => { hideAll(); const d = place(miF, VNP, 0.1, {}, 'neutral', t); F.all(0); d.userData.head.rotation.set(0, 0.4, 0); const t0 = S(33) + 0.35; const u = clamp((t - t0) / 1.2);
  if (u <= 0) { aufSchulter(d, t); ei.userData.head.rotation.set(0.2, -0.5, 0); }
  else { const sh = wpos(d.userData.arms[0], [0, 0.065, -0.01]); const g1 = V(VNP[0] + 1.6, 0, VNP[2] - 0.4); const p = sh.clone().lerp(g1, u); p.y = Math.max(0, sh.y * (1 - u) + Math.sin(u * Math.PI) * 0.3 - u * 0.1); eiPlace(p, 1.9); ei.userData.setPose('lauf'); ei.userData.schwanz.rotation.x = -0.5 + Math.sin(t * 20) * 0.2; }
  return { c: { pos: V(VNP[0] + 0.55, 1.55, VNP[2] + 3.2), target: V(VNP[0] + 0.4, 1.15, VNP[2]), fov: 44, shadow: 4 }, mode: TAG, draw: x => bigLabel(x, '🐿️😤 ZIEHT AUS', [540, 330], since(t, Ws(33, 'beleidigt') - 0.3, 0.2), '#ffd43b') }; }];
// 34 Nur hat Michael immer noch kein Geld. – leerer Beutel (Weste wieder an)
SH[34] = [(k, t) => { hideAll(); const d = place(miC, VNP, 0.1, {}, 'sad', t); const hp = handVor(d); beutel.visible = true; beutel.position.copy(hp).add(V(0, -0.02, 0)); beutel.rotation.set(0.5, 0, 0);
  return { c: cam([hp.x + 0.45, hp.y + 0.35, hp.z + 0.75], [hp.x + 0.4, hp.y + 0.3, hp.z + 0.65], [hp.x, hp.y, hp.z], [hp.x, hp.y - 0.02, hp.z], k, 42, 2), mode: TAG, draw: x => { const p = proj(beutel.position); if (p) { x.save(); x.font = `${60 * s}px "Noto Color Emoji"`; x.textAlign = 'center'; const f = (t * 0.8) % 1; x.globalAlpha = 1 - f; x.fillText('🕸️', p[0], p[1] + f * 160 * s); x.restore(); } bigLabel(x, '💸 0 €', [540, 330], since(t, Ws(34, 'geld') - 0.3, 0.2), '#ff6a6a', 'rgba(14,16,24,0.85)', 70); } }; }];
// 35 Und seine Haare sehen aus wie bei einem Höhlenmenschen.
SH[35] = [(k, t) => { hideAll(); const d = place(miC, VNP, 0.1, {}, 'neutral', t);
  return { c: faceCam(d, k, { d0: 1.7, d1: 1.45, sx: 0.25, ty: 0.12, tdy: -0.05, fov: 36 }), mode: TAG, draw: x => { HUD.arrowLabel(x, s, 'HAARE 🦁', proj(head(d, 0.3)), [760, 560], since(t, Ws(35, 'haare') - 0.15, 0.25)); bigLabel(x, '🪨 HÖHLENMENSCH', [540, 330], since(t, Ws(35, 'höhlenmenschen') - 0.4, 0.2), '#ff6a6a'); } }; }];
// 36–38 Abstimmung GELD / FRISEUR vor Karo ohne Welt (36: A hell, 37: B hell, 38: beide)
const VST = { ...ST3, bauchhaare: 0, rueckenhaare: 0 };
const vL = makeMichael(VST, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false }), vR = makeMichael(VST, { bart: 'gepflegt', zaehne: 'weiss', weste: 'sauber', armhaare: false }); const VS = voteSet(vL, vR, ['#d8a82a', '#8a4ac8']); [vL, vR].forEach(v => { v.userData.setBartGlanz(1); v.userData.setStink(0); });
const muenze = (() => { const g = new THREE.Group(); const gm = M({ color: 0xe8c040, metalness: 0.9, roughness: 0.25 }); for (let i = 0; i < 3; i++) { const c = cyl(0.05, 0.05, 0.01, gm, 0, i * 0.012, 0, 20); g.add(c); } return g; })(); VS.g.add(muenze);
const schere = (() => { const g = new THREE.Group(); const sm = M({ color: 0xd8dce0, metalness: 0.9, roughness: 0.2 }), gm = M({ color: 0x8a4ac8, roughness: 0.4 }); for (const sd of [-1, 1]) { const b = box(0.012, 0.13, 0.004, sm, 0, 0.06, 0); const r = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.007, 6, 14), gm); r.position.set(sd * 0.02, -0.03, 0); const h = new THREE.Group(); h.add(b, r); h.rotation.z = sd * 0.25; g.add(h); } return g; })(); VS.g.add(schere);
const VOPTS = [{ wort: 'GELD', zeile: 'Erst Geld verdienen.' }, { wort: 'FRISEUR', zeile: 'Die Mähne muss ab.' }];
const voteF = (p0, p1, modeOf) => (k, t) => { hideAll(); HU.root.visible = false; VS.g.updateMatrixWorld(true); [vL, vR].forEach((d, i) => { d.userData.setStink(0); d.userData.update(t + i); }); const [mode, t0] = modeOf(t);
  const aL = mode === 1 ? since(t, t0, 0.2) : 0, aR = mode === 0 ? since(t, t0, 0.2) : 0; vL.scale.setScalar(mode === 0 ? 1.05 : 1); vR.scale.setScalar(mode === 1 ? 1.05 : 1); vL.userData.setFace(mode === 1 ? 'neutral' : 'grin'); vR.userData.setFace(mode === 0 ? 'neutral' : 'grin');
  pose(vL, {}); vL.userData.arms[0].rotation.set(-1.25, 0, 0.3); vL.userData.elbows[0].rotation.set(-0.5, 0, 0); vL.updateMatrixWorld(true); muenze.position.copy(VS.g.worldToLocal(wpos(vL.userData.hands[0], [0, -0.1, 0.06]))); muenze.rotation.set(1.2, 0, Math.sin(t * 3) * 0.3);
  pose(vR, {}); vR.userData.arms[1].rotation.set(-2.2, 0, -0.45); vR.userData.elbows[1].rotation.set(-0.6, 0, 0); vR.updateMatrixWorld(true); schere.position.copy(VS.g.worldToLocal(wpos(vR.userData.hands[1], [0, -0.12, 0.03]))); schere.rotation.set(0, -0.22, Math.sin(t * 8) * 0.15);
  return { c: cam(p0, p1, [-300, 1.1, 0], [-300, 1.1, 0], k, 33, 3), mode: STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS, { t, titel: 'ABSTIMMUNG', unter: 'MICHAEL MACHT, WAS IHR WÄHLT →' }); VSD(0, aL)(x); VSD(1, aR)(x); } }; };
SH[36] = [voteF([-300, 2.0, 8.4], [-300, 2.0, 8.1], () => [0, S(36) - 0.04])];
SH[37] = [voteF([-300, 2.0, 8.1], [-300, 2.0, 7.8], () => [1, S(37) - 0.04])];
SH[38] = [voteF([-300, 2.0, 7.8], [-300, 2.0, 7.5], () => [2, 0])];

if (HOOK2) {
  SH[0] = [(k, t) => { hideAll(); const d = inEcke(mi, 'grin', t); d.userData.head.rotation.set(0, 0, 0.08 * Math.sin(t * 3));
      return { c: eckeCam(k, { y: 1.2, d0: 3.3, d1: 2.6, sx: 0.1 }), mode: ECKE_L, draw: x => { herzen(x, proj(head(d, 0.28)), t); bigLabel(x, '🧔 MICHAEL', [540, 330], since(t, 0.1, 0.2)); } }; }];
  SH[1] = [(k, t) => { hideAll();
    if (t < T_AUS) { const d = inEcke(mi, 'smug', t); const U = d.userData; U.arms.forEach((a, i) => { a.rotation.set(-0.9, 0, (i ? -1 : 1) * 0.1); U.elbows[i].rotation.set(-1.9, (i ? 1 : -1) * 0.4, 0); }); d.updateMatrixWorld(true);
      return { c: eckeCam(k, { y: 1.3, d0: 2.4, d1: 2.2, sx: 0.12 }), mode: ECKE_L, draw: x => herzen(x, proj(head(d, 0.28)), t, 4) }; }
    const u = clamp((t - T_AUS) / 0.5); const d = inEcke(miF, 'grin', t); F.all(1); const U = d.userData; U.arms[1].rotation.set(-1.0 + u * 0.6, 0, -0.5 - u * 0.2); U.elbows[1].rotation.set(-0.4, 0, 0); d.updateMatrixWorld(true);
    const hp = wpos(U.hands[1], [0, -0.08, 0]); const fu = clamp((t - T_AUS) / 0.7); westeLos.visible = true; westeLos.scale.setScalar(0.8); westeLos.position.copy(hp).add(V(0.05, -0.3 - (hp.y - HU.FY - 0.35) * fu * fu, 0.12 + 0.25 * fu)); westeLos.rotation.set(-0.2 - fu * 1.2, -1.2, 0.4 + fu * 0.8);
    const zk = ease(clamp((t - T_AUS) / 0.35)); return { c: eckeCam(zk, { y: 1.2, d0: 2.8, d1: 2.45, sx: 0.12 }), mode: ECKE_L, draw: x => { flash(x, proj(wpos(U.torso, [0, 0.3, 0.2])), t, 7, 220); bigLabel(x, '🐻 FELL!', [540, 330], since(t, T_AUS + 0.05, 0.2), '#ffd43b'); } }; }];
  SH[2] = [(k, t) => { hideAll(); const d = inEcke(miF, 'neutral', t); F.all(1); const t0 = S(2) - 0.04; const u = clamp((t - t0) / 0.9);
    let p; if (u < 1) { const g0 = V(ECKE_P[0] - 0.5, HU.FY, ECKE_P[2] + 1.0); const sh = wpos(d.userData.arms[0], [0, 0.065, -0.01]); const via = V(ECKE_P[0] - 0.12, HU.FY + 0.8, ECKE_P[2] + 0.3); const uu = ease(u);
        p = uu < 0.5 ? g0.clone().lerp(via, uu * 2) : via.clone().lerp(sh, (uu - 0.5) * 2); eiPlace(p, Math.PI + 0.3 - uu * 1.6); ei.userData.setPose('lauf'); ei.userData.nuss.visible = false; }
    else { p = aufSchulter(d, t); d.userData.setFace(t > t0 + 1.3 ? 'shock' : 'neutral'); d.userData.head.rotation.set(0, 0.35, 0); }
    const b = V(...ECKE_P); return { c: { pos: V(b.x - 1.9, HU.FY + 1.62, b.z + 0.85), target: V(b.x, HU.FY + 1.48, b.z + 0.05), fov: 40, shadow: 3 }, mode: ECKE_L,
      draw: x => { herzen(x, proj(head(d, 0.28)), t, 4); bigLabel(x, '🐿️ = 🌳 ?', [540, 330], since(t, Ws(2, 'baum') - 0.35, 0.2), '#ffd43b'); } }; }];
}

K.finish(SH, { KEY: { michael: 'gelb', weste: 'gelb', eichhörnchen: 'rot', baum: 'gelb', tagen: 'gelb', fünf: 'gelb', '5': 'gelb', handy: 'lila', match: 'pink', steffi: 'pink', problem: 'rot', menschen: 'rot', date: 'pink', '10': 'gelb', zehn: 'gelb',
    knapp: 'gelb', verloren: 'rot', körperhaare: 'rot', behaarter: 'rot', günther: 'gelb', plan: 'gelb', erster: 'gelb', waxing: 'gelb', baumharz: 'gelb', reißt: 'rot', haare: 'rot', dran: 'rot', harz: 'gelb', rücken: 'gelb', klebt: 'rot', fest: 'rot',
    'büro-kiste': 'blau', rasierer: 'gruen', batterien: 'gelb', '2021': 'gelb', brummt: 'gruen', verbesserung: 'gruen', '1': 'gruen', '2': 'gruen', '3': 'gruen', arme: 'gruen', armbanduhr: 'blau', brust: 'gruen', bauch: 'gruen', kissen: 'gelb', ziege: 'gelb', heu: 'gelb',
    vorher: 'rot', bär: 'rot', jetzt: 'gruen', mensch: 'gruen', beleidigt: 'rot', geld: 'gelb', höhlenmenschen: 'rot', friseur: 'lila', wort: 'gelb' },
  NUM: { zehn: '10', fünf: '5', vier: '4', eins: '1', zwei: '2', drei: '3', zweitausendeinundzwanzig: '2021' }, CAPY: { 36: 0.33, 37: 0.33, 38: 0.33 } });
