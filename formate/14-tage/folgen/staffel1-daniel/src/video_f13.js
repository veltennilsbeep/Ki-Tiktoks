// Folge 13 „Tag 13“ – Führerschein (Verlierer Abstimmung 6): Lea kommt mit dem Zug, nur in Rennspielen gefahren (rückwärts),
// Fahrschule (Schilder aus Spielen), erste Fahrstunde (Nitro-Knopf, Fahrlehrer krallt sich fest), Einparken (Blumenbeet, 10. Versuch),
// bestanden, Mama leiht ihm ihr Auto, Führerscheinfoto zeigt den Buckel. Timing f13/plan/timeline.json
import { initSerie, L, NACH9, NEBEN, MAMA, addMama } from './serie.js';
import { buildKueche, KX } from './kueche.js';
import { car } from './friseur.js';
const K = await initSerie(13);
const { THREE, E, V, ease, clamp, person, prop, onHide, hideAll, place, proj, wpos, cam, CLEAN, S, Wt, since, head, PIL, roachAt, ROOMSTAND, shake, glitter, counter, HUD, s, W, H, M, box, sphere, cyl, KOMM, Z } = K;
const camK = K.camAt(KX);

// ---------- Zustände ----------
const HEUTE = { ...NACH9, muskel: 1, bauch: 0.15, doppelkinn: 0, augenringe: 0, muede: 0, blass: 0 };   // Stand nach Folge 12 (Buckel noch da)
// ---------- Welt ----------
const KU = buildKueche(E);
const dH = person(HEUTE), dP = person(HEUTE), mama = addMama(person(MAMA)), lehrer = person({ ...NEBEN, oberteil: 'hemd', brille: 'neu' });
const FX = KX + KU.A.fahr.position.x;            // Mitte der Fahrschul-Fassade (Front bei z = 2,4)
const STREETZ = 3.7;                              // Gehweg vor den Häusern
const GX0 = KX + 4.5; KU.A.near.forEach(o => { const wx = KX + o.position.x; if (Math.abs(wx - FX) < 4.5 || Math.abs(wx - GX0) < 5) o.visible = false; });   // Bäume/Laternen/Autos vor Fahrschule und Parklücke weg (Sicht frei)
// Mamas Auto, Parklücke (zwei zusätzliche Autos), Blumenbeet
const GX = KX + 4.5, GZ = 6.4;
for (const dx of [-5.3, 5.3]) { const c = car([0x2a6ad0, 0x8a8a90][dx > 0 ? 1 : 0]); c.position.set(GX + dx, 0, GZ); E.scene.add(c); }
const mamaCar = car(0xd8342a); E.scene.add(mamaCar); mamaCar.visible = false;
const beet = new THREE.Group(); E.scene.add(beet); beet.position.set(KX + 3.8, 0.12, 4.15);
{ beet.add(box(3.0, 0.22, 0.95, M({ color: 0xb8b2a6, roughness: 0.9 }), 0, 0.11, 0)); beet.add(box(2.85, 0.05, 0.8, M({ color: 0x4a3222, roughness: 1 }), 0, 0.22, 0));
  const fc = [0xe84a6a, 0xf0c02a, 0xf4f4f0, 0xa04ad8, 0xf07a2a]; const r = K.rng(9); for (let i = 0; i < 46; i++) { const fx = -1.35 + r() * 2.7, fz = -0.35 + r() * 0.7; beet.add(cyl(0.008, 0.008, 0.16, M({ color: 0x3a7a2a }), fx, 0.3, fz, 5)); beet.add(sphere(0.035, M({ color: fc[i % 5], roughness: 0.7 }), fx, 0.39, fz, 8)); } }
// Fahrschulauto (offenes Innenleben für die Kamera), vorne = +x, Fahrer links (−z)
const fcar = new THREE.Group(); E.scene.add(fcar);
{ const body = M({ color: 0xf4f4f0, roughness: 0.3, metalness: 0.3 }), blue = M({ color: 0x2a6ad0, roughness: 0.35 }), dark = M({ color: 0x1a1c22, roughness: 0.6 }), seatM = M({ color: 0x2a2c34, roughness: 0.8 }), tyre = M({ color: 0x151515, roughness: 0.9 });
  fcar.add(box(4.0, 0.36, 1.75, body, 0, 0.42, 0, 0.12));                                     // Unterboden
  for (const sz of [-1, 1]) { fcar.add(box(2.1, 0.42, 0.07, body, -0.2, 0.8, sz * 0.84, 0.03)); fcar.add(box(2.1, 0.08, 0.08, blue, -0.2, 0.7, sz * 0.86)); } // Türen + Streifen
  fcar.add(box(1.15, 0.36, 1.75, body, 1.42, 0.78, 0, 0.1)); fcar.add(box(0.95, 0.42, 1.75, body, -1.55, 0.8, 0, 0.1));   // Motorhaube, Heck
  fcar.add(box(2.0, 0.06, 1.66, body, -0.25, 1.5, 0, 0.03));                                   // Dach
  for (const [px, pz] of [[0.72, -0.8], [0.72, 0.8], [-1.2, -0.8], [-1.2, 0.8]]) { const p = box(0.07, 0.5, 0.07, body, px, 1.25, pz); if (px > 0) p.rotation.z = 0.45; fcar.add(p); }
  fcar.add(box(0.32, 0.22, 1.6, dark, 0.62, 0.9, 0, 0.04));                                    // Armaturenbrett
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.6), new THREE.MeshPhysicalMaterial({ color: 0xd8ecff, transparent: true, opacity: 0.12, roughness: 0.03, depthWrite: false, side: THREE.DoubleSide })); ws.position.set(0.84, 1.24, 0); ws.rotation.set(0, Math.PI / 2, 0); ws.rotateX(-0.45); fcar.add(ws);
  for (const [x, w, h] of [[0.75, 0.06, 0.04]]) fcar.add(box(w, h, 0.4, M({ color: 0x3a8ad0, emissive: 0x2a6ad0, emissiveIntensity: 0.6 }), x - 0.12, 1.02, -0.38));
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 8, 24), dark); wheel.position.set(0.38, 0.98, -0.38); wheel.rotation.y = Math.PI / 2; wheel.rotation.x = 0; wheel.rotation.z = 0; const wg = new THREE.Group(); wg.position.set(0.38, 0.98, -0.38); wg.rotation.z = -0.45; fcar.add(wg); wheel.position.set(0, 0, 0); wg.add(wheel); wg.add(cyl(0.03, 0.03, 0.2, dark, 0.1, 0, 0, 8)).rotation.z = Math.PI / 2;
  for (const sz of [-0.38, 0.38]) { fcar.add(box(0.48, 0.12, 0.5, seatM, -0.15, 0.6, sz, 0.04)); const b = box(0.1, 0.7, 0.5, seatM, -0.42, 0.95, sz, 0.04); b.rotation.z = 0.15; fcar.add(b); fcar.add(box(0.1, 0.16, 0.3, seatM, -0.5, 1.37, sz, 0.03)); }
  fcar.add(box(0.5, 0.5, 1.6, seatM, -1.0, 0.8, 0, 0.04));                                      // Rückbank
  for (const sx of [-1.3, 1.3]) for (const sz of [-0.82, 0.82]) { const w = cyl(0.34, 0.34, 0.24, tyre, sx, 0.34, sz, 18); w.rotation.x = Math.PI / 2; fcar.add(w); }
  for (const sz of [-0.6, 0.6]) fcar.add(box(0.05, 0.14, 0.3, new THREE.MeshStandardMaterial({ color: 0xfff6d0, emissive: 0xfff2c0, emissiveIntensity: 0.4 }), 2.0, 0.75, sz));
  const sc = document.createElement('canvas'); sc.width = 512; sc.height = 128; { const x = sc.getContext('2d'); x.fillStyle = '#f0c02a'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#1a1a1a'; x.font = 'bold 72px Poppins'; x.textAlign = 'center'; x.fillText('FAHRSCHULE', 256, 90); }
  const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace; const sm = M({ map: st, roughness: 0.4 }); const sign = box(0.9, 0.22, 0.12, sm, -0.25, 1.65, 0); fcar.add(sign);
  fcar.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
fcar.visible = false;
const CARSEAT = (c, side) => wpos(c, [-0.12, 0.14, side * 0.38]);   // Fußpunkt der Sitzenden
// Schilder vor der Fahrschule
function signTex(kind) { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
  if (kind === 'stop') { x.fillStyle = '#d8242a'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; x.lineTo(128 + 120 * Math.cos(a), 128 + 120 * Math.sin(a)); } x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 10; x.stroke(); x.fillStyle = '#fff'; x.font = 'bold 74px Poppins'; x.textAlign = 'center'; x.fillText('STOP', 128, 154); }
  if (kind === 'vorfahrt') { x.fillStyle = '#fff'; x.strokeStyle = '#d8242a'; x.lineWidth = 26; x.beginPath(); x.moveTo(20, 30); x.lineTo(236, 30); x.lineTo(128, 226); x.closePath(); x.fill(); x.stroke(); }
  if (kind === '30') { x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 128, 118, 0, 7); x.fill(); x.strokeStyle = '#d8242a'; x.lineWidth = 24; x.stroke(); x.fillStyle = '#1a1a1a'; x.font = 'bold 110px Poppins'; x.textAlign = 'center'; x.fillText('30', 128, 166); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const signs = ['stop', 'vorfahrt', '30'].map((k, i) => { const g = new THREE.Group(); g.add(cyl(0.03, 0.03, 2.2, M({ color: 0x9aa0a8, metalness: 0.7, roughness: 0.3 }), 0, 1.1, 0, 8)); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), M({ map: signTex(k), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); p.position.set(0, 2.0, 0.04); g.add(p); g.userData.plate = p; g.position.set(FX + [-1.5, 1.0, 1.8][i], 0.12, 4.6); g.rotation.y = 0.0; E.scene.add(g); return g; });
// Requisiten: Führerschein-Karte, Schlüssel
const lic = prop(new THREE.Group()); lic.add(box(0.11, 0.07, 0.004, M({ color: 0xf0b8d0, roughness: 0.4 }), 0, 0, 0, 0.004)); lic.add(box(0.03, 0.04, 0.005, M({ color: 0x8aa0c0 }), -0.03, 0, 0.001)); lic.position.set(0, -0.08, 0.06);
const key = prop(new THREE.Group()); key.add(box(0.05, 0.07, 0.015, M({ color: 0x1a1a1e, roughness: 0.4 }), 0, 0, 0, 0.01)); key.add(box(0.012, 0.07, 0.006, M({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.25 }), 0, 0.065, 0)); key.position.set(0, -0.06, 0.04);
onHide.push(() => { fcar.visible = false; mamaCar.visible = false; });
// Führerscheinfoto: Daniel sitzt krumm vor grauem Hintergrund (einmal vorab gerendert)
let foto = null; { const ph = new THREE.Group(); ph.position.set(900, 0, 0); E.scene.add(ph); const bg = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), M({ color: 0xc8d0d8, roughness: 0.95 })); bg.position.set(0, 2.0, -1.0); ph.add(bg); const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), M({ color: 0xa8a8a8 })); fl.rotation.x = -Math.PI / 2; ph.add(fl);
  hideAll(); const d = place(dP, [900, 0, 0], 0, { sit: true, seatH: 0.5, lean: 0.55 }, 'neutral', 0); d.userData.head.rotation.set(-0.25, 0, 0.18); d.updateMatrixWorld(true); const h = head(d, 0.05);
  foto = K.shot({ pos: V(h.x + 0.9, h.y + 0.05, h.z + 1.6), target: V(h.x + 0.05, h.y - 0.22, h.z - 0.05), fov: 40, shadow: 3 }, L.PHOTO); dP.visible = false; ph.visible = false; onHide.push(() => { ph.visible = false; }); }
function licenseCard(x, k, rot = -0.04) { if (k <= 0) return; const e = ease(Math.min(1, k)); x.save(); x.scale(s, s); x.translate(540, 820); x.rotate(rot); x.scale(0.84 + 0.16 * e, 0.84 + 0.16 * e); x.globalAlpha = Math.min(1, k / 0.25);
  const w = 880, h = 560; x.shadowColor = 'rgba(0,0,0,0.35)'; x.shadowBlur = 30; const g = x.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, '#f6c8dc'); g.addColorStop(1, '#d8e8f8'); x.fillStyle = g; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 36); x.fill(); x.shadowBlur = 0;
  x.fillStyle = '#2a4a9a'; x.font = 'bold 54px Poppins'; x.textAlign = 'left'; x.fillText('FÜHRERSCHEIN', -w / 2 + 330, -h / 2 + 90);
  x.fillStyle = '#3a3a4a'; x.font = 'bold 34px Poppins'; [['1.', 'DANIEL'], ['3.', 'TAG 13'], ['9.', 'B ✓']].forEach(([a, b], i) => { x.fillText(a, -w / 2 + 330, -h / 2 + 190 + i * 70); x.fillText(b, -w / 2 + 390, -h / 2 + 190 + i * 70); });
  const pw = 270, ph = 350, px = -w / 2 + 40, py = -h / 2 + 130; x.fillStyle = '#fff'; x.fillRect(px - 6, py - 6, pw + 12, ph + 12); const sw = W * 0.62, sh = sw * ph / pw; x.drawImage(foto, (W - sw) / 2, H * 0.5 - sh * 0.5, sw, sh, px, py, pw, ph);
  x.fillStyle = '#2a4a9a'; x.beginPath(); x.arc(w / 2 - 90, -h / 2 + 80, 42, 0, 7); x.fill(); x.fillStyle = '#f0c02a'; x.font = 'bold 40px Poppins'; x.textAlign = 'center'; x.fillText('D', w / 2 - 90, -h / 2 + 94); x.restore(); }
// Abstimmung wie F12: HALTUNG (Buch) vs DATE-VORBEREITUNG (Parfum)
const book = new THREE.Group(); book.add(box(0.16, 0.035, 0.22, M({ color: 0x2a4a8a, roughness: 0.6 }), 0, 0, 0, 0.005)); book.add(box(0.15, 0.03, 0.21, M({ color: 0xf4f0e6 }), 0.006, 0, 0)); book.position.set(0, -0.08, 0.06); book.rotation.x = 1.2;
const perf = new THREE.Group(); perf.add(box(0.07, 0.09, 0.035, new THREE.MeshPhysicalMaterial({ color: 0xf0b0d0, transparent: true, opacity: 0.8, roughness: 0.05 }), 0, 0, 0, 0.01)); perf.add(cyl(0.012, 0.012, 0.03, M({ color: 0xd8b82a, metalness: 0.8, roughness: 0.25 }), 0, 0.06, 0, 10)); perf.position.set(0, -0.06, 0.05);
const VS = K.voteSet(HEUTE, book, perf, ['#d08a2a', '#d84a8a']);
function wheelPose(d) { d.userData.arms.forEach((a, i) => { a.rotation.set(-1.15, 0, (i ? -1 : 1) * 0.12); d.userData.elbows[i].rotation.set(-0.35, 0, 0); }); d.updateMatrixWorld(true); }
function seatIn(d, c, side, face, t) { const p = CARSEAT(c, side); place(d, [p.x, p.y, p.z], c.rotation.y + Math.PI / 2, { sit: true, seatH: 0.44 }, face, t); return d; }

// ---------- Shots ----------
const SH = K.hook(2);
const tag13 = K.tagN('TAG 13', S(5));
SH[5] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dH, ROOMSTAND, -0.1, { present: true }, 'smug', t); return { c: cam([0.3, 1.25, 2.9], [0.2, 1.2, 2.6], [0.12, 1.0, 0.3], [0.12, 1.0, 0.3], k, 50, 5), mode: L.DAYROOM, draw: x => { tag13(t)(x); HUD.arrowLabel(x, s, 'SCHLANK ✓', proj(wpos(d.userData.torso, [0, 0.1, 0.2])), [760, 520], since(t, Wt('schlank'), 0.25)); } }; },
  (k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dH, ROOMSTAND, 0.05, {}, 'grin', t); const h = head(d, 0.12); return { c: cam([h.x + 0.1, h.y + 0.02, h.z + 1.0], [h.x + 0.08, h.y + 0.02, h.z + 0.88], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 42, 2), mode: L.DAYROOM, draw: x => { tag13(t)(x); HUD.arrowLabel(x, s, 'AUSGESCHLAFEN ✓', proj(wpos(d.userData.head, [0.06, 0.19, 0.17])), [760, 480], since(t, Wt('ausgeschlafen'), 0.25)); } }; }];
const KO = t => KOMM(t, S(6) + 0.2, 'turbo.tim', 'FÜHRERSCHEIN!! wie will er sonst zum bahnhof 😭', '1.877', '· Folge 11');
SH[6] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dH, [-0.3, 0, -0.2], 0.5, {}, 'neutral', t); return { c: cam([0.55, 1.75, 1.9], [0.5, 1.78, 1.82], [-0.55, 0.8, -1.0], [-0.55, 0.8, -1.0], k, 64, 6), mode: L.DAYROOM, draw: KO(t) }; }];
SH[7] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dH, [-0.3, 0, -0.2], 0.5, {}, 'shock', t); return { c: cam([0.5, 1.78, 1.82], [0.45, 1.8, 1.75], [-0.55, 0.8, -1.0], [-0.55, 0.8, -1.0], k, 64, 6), mode: L.DAYROOM, draw: KO(t) }; }];
SH[8] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, -0.15, { present: true }, 'smug', t); const h = head(d); return { c: cam([h.x + 0.2, h.y - 0.1, h.z + 1.6], [h.x + 0.15, h.y - 0.1, h.z + 1.45], [h.x, h.y - 0.25, h.z], [h.x, h.y - 0.25, h.z], k, 46, 3), mode: L.DAYROOM }; }];
// 9 Probleme / 10 Lea kommt mit dem Zug / 11 keinen Führerschein – vor Mamas Haus
const HAUS = [KX + 1.2, 0.12, STREETZ];
SH[9] = [(k, t) => { hideAll(); place(dH, HAUS, 0.2, {}, 'neutral', t); return { c: camK([0.9, 1.55, 5.35], [1.0, 1.53, 5.2], [1.2, 1.25, 3.6], [1.2, 1.25, 3.6], k, 60, 4), mode: L.STREET }; }];
SH[10] = [(k, t) => { hideAll(); const d = place(dH, HAUS, 0.3, { phone: true }, 'angst', t); const h = head(d, -0.1); return { c: cam([h.x + 0.3, h.y + 0.05, h.z + 1.6], [h.x + 0.28, h.y + 0.05, h.z + 1.45], [h.x, h.y - 0.15, h.z], [h.x, h.y - 0.15, h.z], k, 48, 3), mode: L.STREET, draw: x => counter(x, 'LEA KOMMT', 'MIT DEM ZUG 🚆', since(t, Wt('zug'), 0.2), 470) }; }];
SH[11] = [(k, t) => { hideAll(); const d = place(dH, HAUS, 0.1, {}, 'shock', t); const h = head(d, 0.12); return { c: cam([h.x + 0.05, h.y + 0.02, h.z + 1.0], [h.x + 0.04, h.y + 0.02, h.z + 0.86], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 42, 2), mode: L.STREET, draw: x => HUD.fixStamp(x, s, W, H, 'FÜHRERSCHEIN ✗', clamp((t - Wt('führerschein', 1) - 0.1) / 1.0)) }; }];
// 12 nur in Rennspielen / 13 meistens rückwärts – am PC
const MON = V(1.2, 1.12, -1.82);
SH[12] = [(k, t) => { hideAll(); CLEAN('nacht'); Z.A.chair.visible = false; const d = place(dH, [1.0, 0, -0.75], 0.5 + Math.PI, { sit: true, seatH: 0.52, typing: true }, 'grin', t); return { c: cam([0.0, 1.5, 0.6], [0.05, 1.48, 0.5], [1.15, 1.0, -1.3], [1.15, 1.0, -1.3], k, 54, 4), mode: L.EVENING, draw: x => HUD.arrowLabel(x, s, 'RENNSPIEL 🏎️', proj(MON), [540, 480], since(t, Wt('rennspielen'), 0.25)) }; }];
SH[13] = [(k, t) => { hideAll(); CLEAN('nacht'); Z.A.chair.visible = false; const d = place(dH, [1.0, 0, -0.75], 0.5 + Math.PI, { sit: true, seatH: 0.52, typing: true }, 'smug', t); const h = head(d); const c = cam([h.x - 1.1, h.y + 0.25, h.z - 1.0], [h.x - 1.0, h.y + 0.22, h.z - 0.92], [h.x, h.y - 0.2, h.z], [h.x, h.y - 0.2, h.z], k, 50, 3); c.pos.add(shake(t, S(13) + 0.1, 0.01));
  return { c, mode: L.EVENING, draw: x => counter(x, 'GANG', 'R  ⏪', since(t, Wt('rückwärts'), 0.2), 470) }; }];
// 14 Verbesserung Nummer eins: / 15 Ab in die Fahrschule. / 16 Theorie: Schilder aus Spielen
const FS = [FX - 0.3, 0.12, STREETZ];
SH[14] = [(k, t) => { hideAll(); const wx = FX - 2.6 + 1.4 * k; place(dH, [wx, 0.12, 5.1], Math.PI / 2, { walk: t * 7, amp: 0.45 }, 'smug', t); return { c: cam([wx + 0.6, 1.6, 9.0], [wx + 0.8, 1.58, 8.7], [wx + 0.6, 1.4, 4.0], [wx + 0.8, 1.4, 4.0], k, 50, 6), mode: L.STREET }; }];
SH[15] = [(k, t) => { hideAll(); place(dH, FS, 0.15, { present: true }, 'grin', t); return { c: cam([FX + 0.3, 1.4, 8.4], [FX + 0.25, 1.4, 7.9], [FX, 2.0, 2.4], [FX, 1.8, 2.4], k, 54, 6), mode: L.STREET, draw: x => HUD.arrowLabel(x, s, 'FAHRSCHULE', proj(V(FX, 3.2, 2.4)), [540, 420], since(t, Wt('fahrschule'), 0.25)) }; }];
SH[16] = [(k, t) => { hideAll(); place(dH, [FX - 0.3, 0.12, 4.0], 0.15, { present: true }, 'smug', t); const lab = ['STOP ✓', 'VORFAHRT ✓', '30 ✓'], at = [[230, 520], [540, 420], [850, 520]];
  return { c: cam([FX + 0.1, 1.8, 10.2], [FX + 0.1, 1.78, 9.8], [FX + 0.1, 1.45, 4.3], [FX + 0.1, 1.45, 4.3], k, 52, 6), mode: L.STREET, draw: x => { signs.forEach((g, i) => HUD.arrowLabel(x, s, lab[i], proj(wpos(g.userData.plate)), at[i], since(t, S(16) + 0.5 + i * 0.6, 0.25))); counter(x, 'THEORIE', '0 FEHLER', since(t, Wt('schilder'), 0.2), 1450); } }; }];
// 17 Verbesserung Nummer zwei: / 18 Die erste Fahrstunde. / 19 Nitro-Knopf / 20 Fahrlehrer krallt sich
const ROADZ = 8.2;
function carAt(x, z = ROADZ, ry = 0) { fcar.visible = true; fcar.position.set(x, 0, z); fcar.rotation.set(0, ry, 0); fcar.updateMatrixWorld(true); return fcar; }
SH[17] = [(k, t) => { hideAll(); carAt(FX + 2.5); place(dH, [FX + 1.0, 0.12, 5.0], Math.PI / 2 + 0.4, {}, 'smug', t); place(lehrer, [FX + 2.4, 0.12, 5.1], -Math.PI / 2 - 0.3, {}, 'neutral', t); return { c: cam([FX - 0.4, 2.6, 11.2], [FX - 0.2, 2.55, 10.9], [FX + 1.7, 1.0, 5.6], [FX + 1.7, 1.0, 5.6], k, 54, 6), mode: L.STREET }; }];
SH[18] = [(k, t) => { hideAll(); const x0 = FX - 4 + (t - S(18)) * 4.5; const c = carAt(x0); seatIn(dH, c, -1, 'grin', t); wheelPose(dH); seatIn(lehrer, c, 1, 'neutral', t);
  return { c: cam([x0 + 3.5, 1.3, 10.6], [x0 + 4.2, 1.3, 10.6], [x0 + 0.3, 0.9, ROADZ], [x0 + 0.8, 0.9, ROADZ], k, 50, 6), mode: L.STREET, draw: x => HUD.arrowLabel(x, s, 'FAHRSTUNDE 1', proj(V(x0, 1.8, ROADZ)), [540, 480], since(t, Wt('fahrstunde'), 0.25)) }; }];
const IN = () => carAt(FX + 1.5);
SH[19] = [(k, t) => { hideAll(); const c = IN(); const d = seatIn(dH, c, -1, 'smug', t); d.userData.arms[0].rotation.set(-1.25 + 0.1 * Math.sin(t * 12), 0.0, 0.4); d.userData.elbows[0].rotation.set(-0.3, 0, 0); d.updateMatrixWorld(true); seatIn(lehrer, c, 1, 'neutral', t); const h = head(d);
  return { c: cam([h.x + 1.9, h.y + 0.1, h.z + 0.25], [h.x + 1.75, h.y + 0.08, h.z + 0.22], [h.x, h.y - 0.25, h.z + 0.2], [h.x, h.y - 0.25, h.z + 0.2], k, 50, 3), mode: L.STREET, draw: x => HUD.arrowLabel(x, s, 'NITRO? 🔥', proj(wpos(c, [0.55, 1.0, -0.1])), [760, 1480], since(t, Wt('nitro-knopf'), 0.25)) }; }];
SH[20] = [(k, t) => { hideAll(); const c = IN(); const d = seatIn(dH, c, -1, 'grin', t); wheelPose(d); const l = seatIn(lehrer, c, 1, 'angst', t); l.userData.arms.forEach((a, i) => { a.rotation.set(-1.45, 0, (i ? -1 : 1) * 0.15); l.userData.elbows[i].rotation.set(-0.1, 0, 0); }); l.updateMatrixWorld(true); const h = head(l);
  const cc = cam([h.x + 0.35, h.y + 0.02, h.z + 1.5], [h.x + 0.3, h.y + 0.02, h.z + 1.35], [h.x + 0.1, h.y - 0.15, h.z], [h.x + 0.1, h.y - 0.15, h.z], k, 50, 3); cc.pos.add(shake(t, S(20), 0.008));
  return { c: cc, mode: L.STREET, draw: x => HUD.arrowLabel(x, s, 'FAHRLEHRER 😱', proj(wpos(l.userData.head, [0, 0.2, 0])), [300, 480], since(t, Wt('fahrlehrer'), 0.25)) }; }];
// 21 Verbesserung Nummer drei: / 22 Einparken. / 23 Blumenbeet / 24 zehnter Versuch
SH[21] = [(k, t) => { hideAll(); const c = carAt(GX + 5.5 - 1.5 * k, ROADZ, 0); seatIn(dH, c, -1, 'neutral', t); wheelPose(dH); seatIn(lehrer, c, 1, 'neutral', t); return { c: cam([GX + 10.0, 2.6, 10.2], [GX + 9.6, 2.55, 10.1], [GX + 4.5 - 1.5 * k, 0.8, ROADZ], [GX + 4.2 - 1.5 * k, 0.8, ROADZ], k, 50, 6), mode: L.STREET }; }];
SH[22] = [(k, t) => { hideAll(); const f = ease(clamp((t - S(22)) / 1.2)); const c = carAt(GX + 3.0 - 2.2 * f, ROADZ - 1.2 * f, -0.4 * Math.sin(f * Math.PI)); seatIn(dH, c, -1, 'angst', t); wheelPose(dH); seatIn(lehrer, c, 1, 'neutral', t);
  return { c: cam([GX + 0.5, 6.5, 10.8], [GX + 0.5, 6.4, 10.6], [GX + 0.8, 0.3, 6.8], [GX + 0.8, 0.3, 6.8], k, 46, 6), mode: L.STREET, draw: x => HUD.arrowLabel(x, s, 'PARKLÜCKE', proj(V(GX, 0.3, GZ)), [760, 1480], since(t, Wt('einparken'), 0.25)) }; }];
SH[23] = [(k, t) => { hideAll(); const c = carAt(GX - 1.8, 5.75, 0.6); c.rotation.x = 0.06; c.position.y = 0.12; c.updateMatrixWorld(true); seatIn(dH, c, -1, 'shock', t); seatIn(lehrer, c, 1, 'angst', t);
  return { c: cam([GX + 2.6, 3.8, 9.2], [GX + 2.5, 3.75, 9.0], [GX - 0.7, 0.4, 4.4], [GX - 0.7, 0.4, 4.4], k, 52, 6), mode: L.STREET, draw: x => { counter(x, 'VERSUCH', '1', since(t, Wt('ersten'), 0.2), 470); HUD.arrowLabel(x, s, 'BLUMENBEET 🌷', proj(V(KX + 3.8, 0.5, 4.15)), [300, 1480], since(t, Wt('blumenbeet'), 0.25)); } }; }];
SH[24] = [(k, t) => { hideAll(); const c = carAt(GX, GZ, 0); seatIn(dH, c, -1, 'grin', t); seatIn(lehrer, c, 1, 'grin', t);
  return { c: cam([GX + 1.2, 6.0, 10.8], [GX + 1.0, 5.8, 10.5], [GX, 0.4, GZ], [GX, 0.4, GZ], k, 46, 6), mode: L.STREET, draw: x => { counter(x, 'VERSUCH', '10', since(t, Wt('zehnten'), 0.2), 470); HUD.fixStamp(x, s, W, H, 'EINGEPARKT', clamp((t - Wt('passt') - 0.1) / 1.0)); } }; }];
// 25 Das Ergebnis: / 26 Bestanden. / 27 Mama leiht ihm ihr Auto
const VOR = [KX + 1.6, 0.12, 4.6];
function mamasCar() { mamaCar.visible = true; mamaCar.position.set(GX, 0, GZ); mamaCar.updateMatrixWorld(true); }
SH[25] = [(k, t) => { hideAll(); mamasCar(); const d = place(dH, VOR, Math.PI * (1 - ease(k * 1.4)), {}, 'smug', t); const h = head(d, 0.0); return { c: cam([h.x + 0.2, h.y - 0.1, h.z + 1.9], [h.x + 0.15, h.y - 0.08, h.z + 1.6], [h.x, h.y - 0.3, h.z], [h.x, h.y - 0.25, h.z], k, 48, 4), mode: L.STREET }; }];
SH[26] = [(k, t) => { hideAll(); mamasCar(); const d = place(dH, VOR, 0.1, { hold: true }, 'grin', t); d.userData.hands[0].add(lic); glitter(d, t, -0.2); const h = head(d, -0.1);
  return { c: cam([h.x + 0.2, h.y, h.z + 1.6], [h.x + 0.18, h.y, h.z + 1.4], [h.x, h.y - 0.2, h.z], [h.x, h.y - 0.2, h.z], k, 48, 3), mode: L.STREET, draw: x => HUD.fixStamp(x, s, W, H, 'BESTANDEN', clamp((t - Wt('bestanden') - 0.05) / 1.0)) }; }];
SH[27] = [(k, t) => { hideAll(); mamasCar(); place(dH, [KX + 1.3, 0.12, 4.7], Math.PI / 2 - 0.3, {}, 'grin', t); const m = place(mama, [KX + 2.2, 0.12, 4.75], -Math.PI / 2 + 0.3, { hold: true }, 'grin', t); m.userData.hands[0].add(key);
  return { c: camK([1.75, 1.45, 2.6], [1.75, 1.45, 2.7], [1.75, 1.2, 4.7], [1.75, 1.2, 4.7], k, 62, 5), mode: L.STREET, draw: x => HUD.arrowLabel(x, s, 'MAMAS AUTO 🚗', proj(V(GX, 1.6, GZ)), [760, 480], since(t, Wt('auto'), 0.25)) }; }];
// 28 Aber dann: / 29 Führerscheinfoto krumm
SH[28] = [(k, t) => { hideAll(); mamasCar(); const d = place(dH, VOR, 0.0, { hold: true }, 'neutral', t); d.userData.hands[0].add(lic); const h = head(d, 0.15); return { c: cam([h.x, h.y, h.z + 1.25], [h.x, h.y, h.z + 1.05], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: L.STREET }; }];
SH[29] = [(k, t) => { hideAll(); mamasCar(); place(dH, VOR, 0.0, { hold: true }, 'shock', t); dH.userData.hands[0].add(lic); const h = head(dH, -0.3);
  return { c: cam([h.x + 0.3, h.y + 0.2, h.z + 1.5], [h.x + 0.28, h.y + 0.2, h.z + 1.4], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.1, h.z], k, 46, 3), mode: L.STREET, draw: x => { x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, 0, W, H); licenseCard(x, since(t, S(29) + 0.1, 0.4)); HUD.arrowLabel(x, s, 'KRUMM 😬', [380 * s, 760 * s], [300, 1300], since(t, Wt('krumm'), 0.25)); } }; }];
// 30–32 Stand nach Tag 13 – Regler 80 → 86
const meter = t => x => HUD.chadMeter(x, s, 80, 86, clamp((t - S(30)) / 2.6), { y: 300, titel: 'STAND NACH TAG 13' });
SH[30] = [(k, t) => { hideAll(); mamasCar(); place(dH, [KX + 2.0, 0.12, 5.0], Math.PI - 0.25, { present: true }, 'grin', t); return { c: camK([1.6, 1.3, 2.7], [1.65, 1.3, 2.8], [2.2, 1.35, 5.6], [2.2, 1.35, 5.6], k, 60, 6), mode: L.STREET, draw: meter(t) }; }];
SH[31] = [(k, t) => { hideAll(); mamasCar(); const d = place(dH, [KX + 2.0, 0.12, 5.0], Math.PI - 0.15, { hold: true }, 'grin', t); d.userData.hands[0].add(key); glitter(d, t, -0.2); const h = head(d, -0.1); return { c: cam([h.x - 0.5, h.y - 0.2, h.z - 2.1], [h.x - 0.42, h.y - 0.2, h.z - 1.9], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 48, 4), mode: L.STREET, draw: x => { meter(t)(x); HUD.arrowLabel(x, s, 'DARF FAHREN ✓', proj(wpos(key)), [760, 1480], since(t, Wt('fahren'), 0.25)); } }; }];
SH[32] = [(k, t) => { hideAll(); mamasCar(); const d = place(dH, [KX + 2.0, 0.12, 5.0], Math.PI - 0.05, { lean: 0.25 }, 'smug', t); return { c: camK([-0.7, 1.3, 4.9], [-0.6, 1.3, 4.92], [2.0, 1.2, 5.0], [2.0, 1.2, 5.0], k, 50, 5), mode: L.STREET, draw: x => { meter(t)(x); HUD.arrowLabel(x, s, 'BUCKEL ✗', proj(wpos(d.userData.torso, [0, 0.45, -0.1])), [760, 1480], since(t, Wt('rest'), 0.25)); } }; }];
SH[33] = [(k, t) => { hideAll(); mamasCar(); const d = place(dH, [KX + 2.0, 0.12, 5.0], Math.PI, {}, 'grin', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z - 1.9], [h.x, h.y - 0.02, h.z - 1.15], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: L.STREET }; }];
Object.assign(SH, K.voteShots(VS, [{ wort: 'HALTUNG', zeile: 'Buckel wie ein Fragezeichen.' }, { wort: 'DATE-PLAN', zeile: 'Parfum, Tisch, Plan für den Tag.' }], 34, 35));

K.finish(SH, { KEY: { schlank: 'gruen', stark: 'gruen', ausgeschlafen: 'gruen', führerschein: 'gelb', verloren: 'rot', zug: 'lila', lea: 'pink', abholen: 'rot', keinen: 'rot', rennspielen: 'lila', rückwärts: 'rot', fahrschule: 'blau', theorie: 'blau', schilder: 'gelb', umgefahren: 'rot', fahrstunde: 'blau', 'nitro-knopf': 'rot', fahrlehrer: 'gelb', armaturenbrett: 'rot', einparken: 'blau', blumenbeet: 'rot', zehnten: 'gruen', passt: 'gruen', bestanden: 'gruen', mama: 'pink', auto: 'blau', führerscheinfoto: 'gelb', krumm: 'rot', fahren: 'gruen', haltung: 'gelb', 'date-vorbereitung': 'gelb', '2': 'gelb', '13': 'gelb' },
  CAPY: { 6: 0.8, 7: 0.8, 10: 0.72, 16: 0.66, 29: 0.86, 30: 0.68, 31: 0.68, 32: 0.68, 34: 0.62, 35: 0.62 } });
