// Folge 16b – NEUES INTRO (Nils 16.12.): Flash-forward Kerzenlicht-Date → „Und das war Daniel vor fünfzehn Tagen, als …“ → Tag 1 + Lea-Chat + Zug → Foto-Chat + Polaroid → vorher/nachher „Und ihr habt ihm geholfen.“ Rest wie F16. Timing f16b/plan/timeline.json
// Folge 16 „Das Date“ – Blumen (Abstimmung 8): Mamas Auto zum Bahnhof, Zug fährt ein, Lea, „ganz anders als auf dem Profilbild“,
// Eiscafé, Park (3 Stunden ohne Gaming-Wort), Restaurant Kerzenlicht, Tür aufhalten, kerzengerade, Kribbeln – Frage: Ja oder Nein? Timing f16/plan/timeline.json
import { initSerie, L, NACH9, NEBEN } from './serie.js';
import { buildLaden, RX } from './laden2.js';
import { buildBahnhof, buildPark, BX, PKX } from './bahnhof.js';
import { LEA, addLea } from './lea.js';
import { car } from './friseur.js';
const K = await initSerie('16b');
const { THREE, E, V, ease, clamp, person, prop, onHide, hideAll, place, proj, wpos, cam, CLEAN, S, Wt, since, head, shake, glitter, counter, HUD, s, W, H, M, box, sphere, cyl, KOMM, snap } = K;
const ABEND = { skyTop: 0x0b1230, skyHor: 0x2a3466, fog: 0x1a2040, fogD: 0.004, key: [0xffb070, 0.9, [0.3, 0.8, 0.5]], hemi: [0xffd0a0, 0x2a1a18, 0.6], fill: 0.22, rim: [0xffc080, 0.6], env: 0.35, clouds: false, stars: true, vig: 0.3, bloom: 0.32, exp: 1.0, sat: 1.15, con: 1.08 };
const NACHM = { ...L.STREET, key: [0xffe4c0, 2.4, [-0.6, 0.55, 0.55]], skyHor: 0xffe2c0, sat: 1.15 };

// ---------- Zustände ----------
const DATE = { ...NACH9, muskel: 1, bauch: 0.15, doppelkinn: 0, augenringe: 0, muede: 0, blass: 0, buckel: 0 };
// ---------- Welt ----------
const RS = buildLaden(E, 'restaurant', RX), BH = buildBahnhof(E), PK = buildPark(E);
(RS.A.near || []).forEach(o => { const x = o.position.x; if (Math.abs(x) < 6 || Math.abs(x - (RS.A.shops['EISCAFÉ'].position.x)) < 4) o.visible = false; });
// Ring-Bäume/Deko der Nachbar-Welten ragen in die anderen Orte (Baumstamm im Park, F15/F16) – ausblenden
{ const LOCS = [RX, BX, PKX]; E.scene.children.forEach(g => { const X0 = g.position.x; if (!LOCS.includes(X0) || !g.isGroup) return; g.children.forEach(o => { const wx = X0 + o.position.x; if (LOCS.some(X1 => X1 !== X0 && Math.abs(wx - X1) < 8)) o.visible = false; }); }); }
const dD = person(DATE), lea = addLea(person(LEA));
const camR = K.camAt(RX), camB = K.camAt(BX), camP = K.camAt(PKX);
// Requisiten
const bouquet = () => { const g = new THREE.Group(); g.add(cyl(0.02, 0.05, 0.2, M({ color: 0x3a8a3a }), 0, -0.05, 0, 8)); const fc = [0xe84a6a, 0xf0c02a, 0xf4f4f0, 0xe84a6a, 0xa04ad8, 0xf07a2a, 0xe84a6a]; fc.forEach((c, i) => g.add(sphere(0.04, M({ color: c, roughness: 0.7 }), Math.cos(i * 0.9) * 0.05 * (i % 3), 0.08 + (i % 2) * 0.03, Math.sin(i * 0.9) * 0.05 * (i % 3), 10))); g.add(cyl(0.07, 0.03, 0.12, M({ color: 0xf4e8f0, roughness: 0.6 }), 0, 0.0, 0, 10)); g.position.set(0, -0.05, 0.06); return g; };
const strauss = prop(bouquet()), strauss2 = prop(bouquet());
const cone = (c) => { const g = new THREE.Group(); const w = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 12), M({ color: 0xd8a860, roughness: 0.8 })); w.rotation.x = Math.PI; g.add(w); g.add(sphere(0.04, M({ color: c, roughness: 0.6 }), 0, 0.07, 0, 12)); g.position.set(0, -0.02, 0.05); return g; };
const eisD = prop(cone(0xf4c8d8)), eisL = prop(cone(0x8a5a3a));
const mamaCar = car(0xd8342a); E.scene.add(mamaCar); mamaCar.visible = false; onHide.push(() => { mamaCar.visible = false; });
// Eiscafé-Tisch auf dem Gehweg
const EX = RX + RS.A.shops['EISCAFÉ'].position.x; const EIW = RS.A.shops['EISCAFÉ'].userData.w - 0.6;
const gaeste = [0, 1, 2].map(i => person({ ...NEBEN, hautfarbe: [0.1, 0.4, 0.0][i], frisur: ['buzz', 'mittelscheitel', 'vokuhila'][i], oberteil: 'tshirt', shirtFarbe: ['#3a8a5a', '#c87a2a', '#6a4ad0'][i] }));
function eisGaeste(t) { const RDZ = 2.4; [[EX + EIW / 2 - 1.0 - 0.5, 1], [EX + EIW / 2 - 1.0 + 0.5, -1], [EX + EIW / 2 - 2.2 - 0.5, 1]].forEach(([x, f], i) => { const g = place(gaeste[i], [x, 0.0, RDZ - 1.3], f * Math.PI / 2, { sit: true, seatH: 0.46 }, i % 2 ? 'grin' : 'smug', t); g.userData.setMouthOpen(0.3 * Math.abs(Math.sin(t * 7 + i))); }); }
const bistro = new THREE.Group(); E.scene.add(bistro); bistro.position.set(EX, 0.12, 3.6);
{ const wm = M({ color: 0xf4f4f0, roughness: 0.4 }), st = M({ color: 0x2a2e34, metalness: 0.6, roughness: 0.4 }); bistro.add(cyl(0.38, 0.38, 0.03, wm, 0, 0.74, 0, 20)); bistro.add(cyl(0.03, 0.03, 0.74, st, 0, 0.37, 0, 8)); bistro.add(cyl(0.22, 0.22, 0.02, st, 0, 0.01, 0, 16));
  for (const sx of [-1, 1]) { const ch = new THREE.Group(); ch.position.set(sx * 0.62, 0, 0); ch.rotation.y = -sx * Math.PI / 2; bistro.add(ch); ch.add(cyl(0.2, 0.2, 0.03, M({ color: 0x7ac8e8 }), 0, 0.46, 0, 16)); ch.add(box(0.38, 0.4, 0.03, M({ color: 0x7ac8e8 }), 0, 0.7, -0.18, 0.02)); for (const [a, b] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) ch.add(cyl(0.012, 0.012, 0.46, st, a, 0.23, b, 6)); }
}
// Restaurant-Plätze
const tbl = RS.A.date; tbl.updateMatrixWorld(true);
const seat = (sz) => tbl.localToWorld(V(0, 0, sz)); const TC = tbl.localToWorld(V(0, 0, 0));
const faceTo = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);
const SD = seat(-0.62), SL = seat(0.62);
function sitDate(t, fD = 'smug', fL = 'grin') { const d = place(dD, [SD.x, 0, SD.z], faceTo(SD, TC), { sit: true, seatH: 0.47 }, fD, t); const l = place(lea, [SL.x, 0, SL.z], faceTo(SL, TC), { sit: true, seatH: 0.47 }, fL, t); return [d, l]; }
function faceCam(d, dist, side = 0, dy = 0, k = 0, push = 0.12, fov = 42, sh = 2) { const ry = d.rotation.y, f = V(Math.sin(ry), 0, Math.cos(ry)), pp = V(f.z, 0, -f.x); const h = head(d, 0.1); const p0 = h.clone().addScaledVector(f, dist).addScaledVector(pp, side); p0.y += dy; const p1 = h.clone().addScaledVector(f, dist - push).addScaledVector(pp, side); p1.y += dy; return cam(p0.toArray(), p1.toArray(), h.toArray(), h.toArray(), k, fov, sh); }
function blase(x, txt, at, k, px = 60) { if (k <= 0) return; const e = Math.min(1, k / 0.2); x.save(); x.scale(s, s); x.translate(at[0], at[1]); x.scale(0.8 + 0.2 * e, 0.8 + 0.2 * e); x.globalAlpha = e; x.fillStyle = '#fff'; x.strokeStyle = '#1a1a24'; x.lineWidth = 6; x.font = `bold ${px}px Poppins`; const w = x.measureText(txt).width + 70;
  x.beginPath(); x.roundRect(-w / 2, -60, w, 110, 40); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-20, 48); x.lineTo(-40, 90); x.lineTo(10, 48); x.closePath(); x.fill(); x.fillStyle = '#1a1a24'; x.textAlign = 'center'; x.fillText(txt, 0, 18); x.restore(); }
function herzen(x, t, n = 7, area = [540, 700, 380]) { x.save(); x.scale(s, s); x.font = '64px "Noto Color Emoji"'; x.textAlign = 'center'; for (let i = 0; i < n; i++) { const f = (t * 0.6 + i / n) % 1; x.globalAlpha = Math.sin(f * Math.PI); x.fillText('❤️', area[0] + Math.sin(i * 2.3 + t) * area[2], area[1] + 200 - f * 400); } x.restore(); }
function falter(x, t, at) { x.save(); x.scale(s, s); x.font = '70px "Noto Color Emoji"'; x.textAlign = 'center'; for (let i = 0; i < 5; i++) { const a = t * 3 + i * 1.3; x.fillText('🦋', at[0] + Math.cos(a) * (80 + i * 20), at[1] + Math.sin(a * 1.3) * 70); } x.restore(); }
// Abstimmung: JA (Herz) vs NEIN (weiße Fahne)
const herz = new THREE.Group(); { const hs = new THREE.Shape(); hs.moveTo(0, -0.06); hs.bezierCurveTo(-0.11, 0.0, -0.07, 0.08, 0, 0.04); hs.bezierCurveTo(0.07, 0.08, 0.11, 0.0, 0, -0.06); const hm = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.04, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }), M({ color: 0xe8243a, roughness: 0.35 })); hm.position.z = -0.02; herz.add(hm); herz.position.set(0, -0.06, 0.07); }
const flag = new THREE.Group(); { flag.add(cyl(0.006, 0.006, 0.3, M({ color: 0x8a6a4a }), 0, 0.05, 0, 6)); flag.add(box(0.14, 0.09, 0.004, M({ color: 0xf8f8f4, roughness: 0.9 }), 0.07, 0.15, 0)); flag.position.set(0, -0.08, 0.06); }
const VS = K.voteSet(DATE, herz, flag, ['#e8243a', '#6a6a7a']);

// ---------- Shots ----------
const SH = [];
// ---------- NEUES INTRO (Sätze 0–4) ----------
const { room, ROACH0, roachAt, tag1, karo, d1: TAG1D, ROOMSTAND } = K;
const dim = (a) => x => { x.fillStyle = `rgba(0,0,0,${a})`; x.fillRect(0, 0, W, H); };
const MSG2 = [{ text: 'HAB GEBUCHT!!! 🚆💕' }];
const MSG3 = [{ text: 'du siehst bestimmt noch aus wie auf dem foto oder? 😳' }];
const dV = person(DATE);   // zweiter Daniel für vorher/nachher
// 0 „Das ist Daniel.“ – Kerzenlicht, Daniel lächelt (Lea gegenüber)
SH[0] = [(k, t) => { hideAll(); const [d, l] = sitDate(t, 'grin', 'grin'); return { c: faceCam(d, 1.25, -0.45, 0.05, k, 0.12, 46, 3), mode: ABEND }; }];
// 1 „Er sitzt gerade mit einem Mädchen bei Kerzenlicht.“ – (a) Tisch weit, (b) Kerze nah
SH[1] = [(k, t) => { hideAll(); sitDate(t, 'smug', 'grin'); return { c: camR([-1.6, 1.7, 2.1], [-1.4, 1.65, 1.95], [0.6, 0.9, 0.9], [0.6, 0.9, 0.9], k, 50, 5), mode: ABEND, draw: x => HUD.arrowLabel(x, s, 'LEA 💖', proj(wpos(lea.userData.head, [0, 0.3, 0])), [760, 480], since(t, Wt('mädchen'), 0.25)) }; },
  (k, t) => { hideAll(); sitDate(t); const cp = wpos(tbl.userData.candle, [0, 0.12, 0]); return { c: cam([cp.x + 0.6, cp.y + 0.2, cp.z + 0.55], [cp.x + 0.52, cp.y + 0.18, cp.z + 0.48], [cp.x, cp.y, cp.z], [cp.x, cp.y, cp.z], k, 40, 2), mode: ABEND, draw: x => HUD.arrowLabel(x, s, 'KERZENLICHT 🕯️', proj(cp), [540, 480], since(t, Wt('kerzenlicht'), 0.25)) }; }];
// 2 „Und das war Daniel vor fünfzehn Tagen, als er erfahren hat, dass seine Discord-Freundin Lea kommt.“
SH[2] = [(k, t) => { hideAll(); room({}); roachAt(ROACH0.p, ROACH0.ry); place(TAG1D, ROOMSTAND, -0.2, {}, 'neutral', t); return { c: cam([-0.1, 1.2, 3.4], [-0.05, 1.2, 2.95], [0.12, 1.0, 0.3], [0.12, 1.05, 0.3], k, 50, 5), mode: L.NIGHT, draw: x => { tag1(t - S(2))(x); HUD.arrowLabel(x, s, 'STINKT', proj(V(0.45, 1.2, 0.45)), [790, 520], since(t, S(2) + 0.35, 0.25)); } }; },
  (k, t) => { hideAll(); room({}); const d = place(TAG1D, ROOMSTAND, -0.25, {}, 'neutral', t); const h = head(d, 0.2); const fly = d.userData.fx.userData.flies[1]; return { c: cam([h.x - 0.25, h.y + 0.1, h.z + 1.4], [h.x - 0.2, h.y + 0.08, h.z + 1.2], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: L.NIGHT, draw: x => { tag1(1)(x); HUD.arrowLabel(x, s, 'UNTERMIETER', proj(wpos(fly)), [300, 560], since(t, Wt('fünfzehn'), 0.25)); } }; },
  (k, t) => { hideAll(); room({}); const d = place(TAG1D, ROOMSTAND, -0.2, {}, since(t, Wt('discord-freundin'), 0.05) > 0 ? 'shock' : 'angst', t); const h = head(d); return { c: cam([h.x - 0.2, h.y + 0.05, h.z + 1.75], [h.x - 0.15, h.y + 0.05, h.z + 1.5], [h.x, h.y - 0.25, h.z], [h.x, h.y - 0.23, h.z], k, 42, 3), mode: L.NIGHT, draw: x => { dim(0.3)(x); HUD.chatCard(x, s, W, H, MSG2, since(t, Wt('erfahren') - 0.1, 0.3), { y: 980 }); HUD.trainPanel(x, s, 14, clamp((t - Wt('discord-freundin') + 0.1) / 2.6), { y: 330 }); } }; }];
// 3 „Und sie weiß nicht, wie er wirklich aussieht.“
SH[3] = [(k, t) => { hideAll(); room({}); const d = place(TAG1D, ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y + 0.05, h.z + 1.9], [h.x, h.y + 0.05, h.z + 1.5], [h.x, h.y - 0.28, h.z], [h.x, h.y - 0.26, h.z], k, 42, 3), mode: L.NIGHT, draw: x => { dim(0.3)(x); HUD.chatCard(x, s, W, H, MSG3, since(t, S(3) - 0.05, 0.3), { y: 1000 }); } }; },
  (k, t) => { hideAll(); return { c: { pos: V(60.1, 1.62, 2.6), target: V(60.05, 1.6, 0), fov: 40, shadow: 3 }, mode: L.PHOTO, draw: x => { karo(x); HUD.polaroid(x, s, W, H, snap, 'dani abi 2018 :)', since(t, Wt('wirklich') - 0.2, 0.4), { y: 470, rot: -0.06 + 0.03 * k }); } }; }];
// 4 „Und ihr habt ihm geholfen.“ – vorher/nachher nebeneinander
SH[4] = [(k, t) => { hideAll(); CLEAN(); const now = since(t, S(4) + 0.35, 0.05) > 0; place(TAG1D, [-0.45, 0, 0.35], 0.15, {}, 'neutral', t); const d = place(dV, [0.6, 0, 0.35], -0.15, { present: now }, now ? 'grin' : 'smug', t); if (now) glitter(d, t, -0.1);
  return { c: cam([0.08, 1.25, 3.2], [0.08, 1.23, 3.0], [0.08, 1.0, 0.35], [0.08, 1.0, 0.35], k, 60, 5), mode: L.DAYROOM, draw: x => { HUD.arrowLabel(x, s, 'TAG 1', proj(V(-0.45, 2.0, 0.35)), [300, 480], since(t, S(4), 0.25)); HUD.arrowLabel(x, s, 'HEUTE', proj(V(0.6, 2.0, 0.35)), [760, 480], since(t, Wt('geholfen') - 0.2, 0.25)); } }; }];
// 5 Ihr habt kommentiert: / 6 Blumen.
const KO = t => KOMM(t, S(5) + 0.2, 'rosenrot.mia', 'BLUMEN!! pralinen sind was für den zweiten tag 🌹', '3.208', '· Folge 15');
SH[5] = [(k, t) => { hideAll(); const d = place(dD, [EX - 1.5, 0.12, 3.7], 0.2, { hold: true }, 'smug', t); d.userData.hands[0].add(strauss); return { c: cam([EX - 1.3, 1.5, 6.0], [EX - 1.3, 1.5, 5.8], [EX - 1.5, 1.6, 3.7], [EX - 1.5, 1.6, 3.7], k, 54, 4), mode: L.STREET, draw: KO(t) }; }];
SH[6] = [(k, t) => { hideAll(); const d = place(dD, [EX - 1.5, 0.12, 3.7], 0.2, { hold: true }, 'grin', t); d.userData.hands[0].add(strauss); glitter(d, t, -0.2); const h = head(d, 0.0); return { c: cam([h.x + 0.25, h.y, h.z + 1.9], [h.x + 0.22, h.y, h.z + 1.7], [h.x, h.y - 0.25, h.z], [h.x, h.y - 0.25, h.z], k, 46, 3), mode: L.STREET, draw: x => HUD.arrowLabel(x, s, 'BLUMEN 💐', proj(wpos(strauss, [0, 0.1, 0])), [760, 1480], since(t, S(6), 0.25)) }; }];
// 7 Mit Mamas Auto zum Bahnhof
SH[7] = [(k, t) => { hideAll(); const x0 = RX - 8 + (t - S(7)) * 6; mamaCar.visible = true; mamaCar.position.set(x0, 0, 7.4); mamaCar.rotation.set(0, 0, 0); mamaCar.updateMatrixWorld(true); const sp = mamaCar.localToWorld(mamaCar.userData.seat(-1)); const d = place(dD, [sp.x, sp.y, sp.z], Math.PI / 2, { sit: true, seatH: 0.44, typing: true }, 'grin', t); d.userData.hands[1].add(strauss2); const nb = (RS.A.near || []).filter(o => o.visible); nb.forEach(o => o.visible = false); onHide.push(() => nb.forEach(o => o.visible = true));
  return { c: cam([x0 + 0.4, 1.5, 3.2], [x0 + 1.4, 1.5, 3.2], [x0 + 0.1, 1.05, 7.4], [x0 + 1.1, 1.05, 7.4], k, 48, 6), mode: L.STREET, draw: x => HUD.arrowLabel(x, s, 'MAMAS AUTO 🚗', proj(V(x0 + 1.2, 1.9, 7.4)), [540, 480], since(t, Wt('auto'), 0.25)) }; }];
// 8 Der Zug fährt ein. / 9 Und da ist sie: / 10 Lea.
const DOOR = BH.A.doorX, PZ = 0.4;
const DS = [BX + DOOR + 0.2, PZ, -0.2];
SH[8] = [(k, t) => { hideAll(); const f = ease(clamp((t - S(8) + 0.2) / (S(9) - S(8) + 0.3))); BH.A.setTrain(40 * (1 - f), 0); const d = place(dD, DS, Math.PI - 0.5, { hold: true }, 'smug', t); d.userData.hands[0].add(strauss);
  return { c: camB([DOOR + 6.0, 1.6, 0.9], [DOOR + 5.8, 1.6, 0.85], [DOOR - 2.0, 1.3, -2.2], [DOOR - 2.0, 1.3, -2.2], k, 54, 6), mode: L.STREET, draw: x => HUD.arrowLabel(x, s, 'GLEIS 3 🚆', proj(wpos(BH.A.sign)), [540, 420], since(t, Wt('zug'), 0.25)) }; }];
SH[9] = [(k, t) => { hideAll(); BH.A.setTrain(0, ease(clamp((t - S(9)) / 0.6))); const d = place(dD, DS, Math.PI, { hold: true }, 'angst', t); d.userData.hands[0].add(strauss);
  return { c: camB([DOOR + 1.2, 2.05, 1.7], [DOOR + 1.15, 2.05, 1.55], [DOOR, 1.5, -1.8], [DOOR, 1.5, -1.8], k, 52, 5), mode: L.STREET }; }];
SH[10] = [(k, t) => { hideAll(); BH.A.setTrain(0, 1); const l = place(lea, [BX + DOOR, PZ, -1.0], 0.1, {}, 'grin', t); glitter(l, t, 0.1); place(dD, DS, Math.PI, { hold: true }, 'shock', t); dD.userData.hands[0].add(strauss); 
  return { c: faceCam(l, 1.1, 0.85, 0.0, k, 0.15, 46, 3), mode: L.STREET, draw: x => HUD.arrowLabel(x, s, 'LEA 💖', proj(wpos(l.userData.head, [0, 0.3, 0])), [760, 480], since(t, S(10), 0.25)) }; }];
// 11 Sie schaut ihn lange an / 12 Profilbild / 13 Daniel wird rot
function meet(t, fL = 'neutral', fD = 'smug') { BH.A.setTrain(0, 1); const l = place(lea, [BX + DOOR + 0.1, PZ, -0.75], 0.0, {}, fL, t); const d = place(dD, [BX + DOOR + 0.15, PZ, 0.15], Math.PI, { hold: true }, fD, t); d.userData.hands[0].add(strauss); return [d, l]; }
SH[11] = [(k, t) => { hideAll(); const [d, l] = meet(t, 'neutral'); return { c: faceCam(l, 1.3, 0.9, 0.0, k, 0.25, 46, 3), mode: L.STREET }; }];
SH[12] = [(k, t) => { hideAll(); const [d, l] = meet(t, 'shock'); return { c: faceCam(l, 1.1, 0.85, 0.0, k, 0.1, 46, 3), mode: L.STREET, draw: x => HUD.polaroid(x, s, W, H, snap, 'profilbild 2018 :)', since(t, Wt('profilbild') - 0.4, 0.4), { y: 560, rot: 0.06 }) }; }];
SH[13] = [(k, t) => { hideAll(); const [d, l] = meet(t, 'neutral', 'grin'); const c = faceCam(d, 0.9, -0.35, 0.0, k, 0.1, 44, 3); return { c, mode: L.STREET, draw: x => { const kk = since(t, Wt('rot') - 0.1, 0.4); if (kk > 0) { x.save(); x.fillStyle = `rgba(255,60,90,${0.18 * Math.min(1, kk)})`; x.fillRect(0, 0, W, H); x.restore(); } HUD.arrowLabel(x, s, 'ROT 😳', proj(wpos(d.userData.head, [0.08, 0.05, 0.14])), [760, 480], since(t, Wt('rot'), 0.25)); } }; }];
// 14 Erste Station: / 15 Eis essen. / 16 Lea lacht
SH[14] = [(k, t) => { hideAll(); const wx = EX - 3.2 + 1.2 * k; place(dD, [wx, 0.12, 4.4], Math.PI / 2, { walk: t * 6.5, amp: 0.4 }, 'grin', t); place(lea, [wx - 0.1, 0.12, 5.0], Math.PI / 2, { walk: t * 6.5 + 1.5, amp: 0.4 }, 'grin', t); return { c: cam([EX - 0.5, 2.0, 10.0], [EX - 0.3, 1.95, 9.7], [EX - 0.8, 1.6, 3.0], [EX - 0.6, 1.6, 3.0], k, 52, 6), mode: L.STREET, draw: x => HUD.arrowLabel(x, s, 'STATION 1: EISCAFÉ 🍦', proj(V(EX, 3.0, 2.4)), [540, 420], since(t, S(14), 0.25)) }; }];
function eisSit(t, fD, fL) { eisGaeste(t); const d = place(dD, [EX - 0.62, 0.12, 3.6], Math.PI / 2, { sit: true, seatH: 0.47, hold: true }, fD, t); d.userData.hands[0].add(eisD); const l = place(lea, [EX + 0.62, 0.12, 3.6], -Math.PI / 2, { sit: true, seatH: 0.47, hold: true }, fL, t); l.userData.hands[0].add(eisL); return [d, l]; }
SH[15] = [(k, t) => { hideAll(); const [d, l] = eisSit(t, 'grin', 'grin'); return { c: cam([EX + 0.1, 1.5, 6.0], [EX + 0.1, 1.48, 5.7], [EX, 0.95, 3.6], [EX, 0.95, 3.6], k, 50, 5), mode: L.STREET }; }];
SH[16] = [(k, t) => { hideAll(); const [d, l] = eisSit(t, 'smug', 'grin'); l.userData.head.rotation.set(-0.25 + 0.08 * Math.sin(t * 14), 0, 0.1); l.updateMatrixWorld(true); l.userData.setMouthOpen(0.7 + 0.3 * Math.abs(Math.sin(t * 12)));
  return { c: faceCam(l, 1.05, -0.45, 0.0, k, 0.1, 46, 3), mode: L.STREET, draw: x => blase(x, 'HAHAHA 😂', [700, 440], since(t, Wt('lacht'), 0.2)) }; }];
// 17 Zweite Station: / 18 der Park. / 19 drei Stunden ohne Gaming-Wort
SH[17] = [(k, t) => { hideAll(); const wx = PKX - 4 + 1.2 * k; place(dD, [wx, 0, 0.35], Math.PI / 2, { walk: t * 6.5, amp: 0.4 }, 'grin', t); place(lea, [wx - 0.1, 0, -0.35], Math.PI / 2, { walk: t * 6.5 + 1.5, amp: 0.4 }, 'grin', t); return { c: cam([PKX - 0.5, 2.2, 6.5], [PKX - 0.3, 2.15, 6.2], [PKX - 2.5, 1.0, 0], [PKX - 2.2, 1.0, 0], k, 54, 6), mode: NACHM, draw: x => HUD.arrowLabel(x, s, 'STATION 2: PARK 🌳', proj(V(PKX - 3, 2.4, 0)), [540, 420], since(t, S(17), 0.25)) }; }];
function bank(t, fD = 'grin', fL = 'grin') { const d = place(dD, [PKX - 0.4, 0, -1.65], 0.25, { sit: true, seatH: 0.47 }, fD, t); const l = place(lea, [PKX + 0.4, 0, -1.65], -0.25, { sit: true, seatH: 0.47 }, fL, t); return [d, l]; }
SH[18] = [(k, t) => { hideAll(); bank(t); return { c: camP([1.2, 1.6, 3.6], [1.0, 1.55, 3.3], [0, 0.9, -1.6], [0, 0.9, -1.6], k, 50, 5), mode: NACHM }; }];
SH[19] = [(k, t) => { hideAll(); const [d, l] = bank(t, 'grin', 'grin'); d.userData.setMouthOpen(0.4 * Math.abs(Math.sin(t * 9))); l.userData.setMouthOpen(0.4 * Math.abs(Math.cos(t * 8)));
  return { c: camP([0.0, 1.3, 1.7], [0.0, 1.3, 1.55], [0, 1.15, -1.6], [0, 1.15, -1.6], k, 46, 4), mode: NACHM, draw: x => { counter(x, 'GEREDET', '3 STUNDEN', since(t, Wt('stunden'), 0.2), 470); HUD.arrowLabel(x, s, 'GAMING-WÖRTER: 0 ✓', [540 * s, 1100 * s], [540, 1480], since(t, Wt('gaming-wort'), 0.25)); } }; }];
// 20 Dritte Station: / 21 das Restaurant. / 22 Kerzenlicht. / 23 Tür auf + kerzengerade
SH[20] = [(k, t) => { hideAll(); return { c: camR([-1.5, 2.2, 10.5], [-1.3, 2.1, 10.0], [0.0, 2.6, 2.4], [0.0, 2.6, 2.4], k, 52, 6), mode: ABEND, draw: x => HUD.arrowLabel(x, s, 'STATION 3: RESTAURANT 🕯️', proj(V(RX, 3.4, 2.4)), [540, 420], since(t, S(20), 0.25)) }; }];
SH[21] = [(k, t) => { hideAll(); sitDate(t); return { c: camR([-1.6, 1.7, 2.1], [-1.4, 1.65, 1.95], [0.6, 0.9, 0.9], [0.6, 0.9, 0.9], k, 50, 5), mode: ABEND }; }];
SH[22] = [(k, t) => { hideAll(); sitDate(t); const cp = wpos(tbl.userData.candle, [0, 0.12, 0]); return { c: cam([cp.x + 0.6, cp.y + 0.2, cp.z + 0.55], [cp.x + 0.52, cp.y + 0.18, cp.z + 0.48], [cp.x, cp.y, cp.z], [cp.x, cp.y, cp.z], k, 40, 2), mode: ABEND, draw: x => HUD.arrowLabel(x, s, 'KERZENLICHT 🕯️', proj(cp), [540, 480], since(t, S(22), 0.25)) }; }];
const DOORP = [RX + 4.7, 0.12, 3.1];
const TUER = RS.A.tuer; onHide.push(() => { TUER.rotation.y = 0; });
SH[23] = [(k, t) => { hideAll(); TUER.rotation.y = -1.35 * ease(clamp((t - S(23) + 0.1) / 0.5)); TUER.updateMatrixWorld(true); const hp = TUER.localToWorld(V(1.1, 0, 0)); const d = place(dD, [hp.x + 0.35, 0.12, hp.z + 0.2], -Math.PI / 2 - 0.4, { present: true }, 'smug', t); const f = ease(k);
    place(lea, [RX + 5.9 - 1.3 * f, 0.12, 4.4 - 1.5 * f], Math.atan2(-1.3, -1.5), { walk: t * 6, amp: 0.35 }, 'grin', t);
    return { c: camR([2.2, 1.7, 7.6], [2.35, 1.68, 7.3], [4.6, 1.3, 2.8], [4.6, 1.3, 2.8], k, 50, 5), mode: ABEND, draw: x => HUD.arrowLabel(x, s, 'TÜR AUF ✓', proj(TUER.localToWorld(V(0.55, 2.2, 0))), [760, 480], since(t, Wt('tür'), 0.25)) }; },
  (k, t) => { hideAll(); const [d] = sitDate(t, 'smug', 'grin'); const sp = V(SD.x, 0, SD.z); const ry = d.rotation.y, pp = V(Math.cos(ry), 0, -Math.sin(ry));
    return { c: cam([sp.x + pp.x * 1.8, 1.15, sp.z + pp.z * 1.8], [sp.x + pp.x * 1.65, 1.15, sp.z + pp.z * 1.65], [sp.x, 0.95, sp.z], [sp.x, 0.95, sp.z], k, 50, 4), mode: ABEND, draw: x => HUD.arrowLabel(x, s, 'KERZENGERADE ✓', proj(wpos(d.userData.torso, [0, 0.4, -0.15])), [760, 480], since(t, Wt('kerzengerade'), 0.25)) }; }];
// 24 Lea sagt: / 25 schönster Tag / 26 schaut ihn an / 27 Ganz lange. / 28 Kribbeln / 29 Frage
SH[24] = [(k, t) => { hideAll(); const [d, l] = sitDate(t, 'smug', 'grin'); return { c: faceCam(l, 1.2, 0.4, 0.05, k, 0.1, 46, 3), mode: ABEND }; }];
SH[25] = [(k, t) => { hideAll(); const [d, l] = sitDate(t, 'smug', 'grin'); return { c: faceCam(l, 1.0, 0.35, 0.05, k, 0.15, 44, 3), mode: ABEND, draw: x => herzen(x, t, 6, [540, 560, 330]) }; }];
SH[26] = [(k, t) => { hideAll(); const [d, l] = sitDate(t, 'smug', 'neutral'); return { c: faceCam(d, 1.15, -0.45, 0.05, k, 0.1, 46, 3), mode: ABEND }; }];
SH[27] = [(k, t) => { hideAll(); const [d, l] = sitDate(t, 'neutral', 'neutral'); return { c: faceCam(l, 0.95, 0.0, 0.03, k, 0.3, 42, 2), mode: ABEND }; }];
SH[28] = [(k, t) => { hideAll(); const [d, l] = sitDate(t, 'grin', 'neutral'); const bp = wpos(d.userData.torso, [0, 0.1, 0.2]); const c = faceCam(d, 1.4, 0.55, -0.3, k, 0.1, 48, 3); return { c, mode: ABEND, draw: x => { const p = proj(bp); falter(x, t, [p[0] / s, p[1] / s]); HUD.arrowLabel(x, s, 'KRIBBELN 🦋', p, [760, 1480], since(t, Wt('kribbeln'), 0.25)); } }; }];
SH[29] = [(k, t) => { hideAll(); const [d, l] = sitDate(t, 'angst', 'neutral'); const c = faceCam(d, 0.85, -0.2, 0.02, k, 0.15, 42, 2); c.pos.add(shake(t, S(29), 0.003)); return { c, mode: ABEND }; }];
SH[30] = [(k, t) => { hideAll(); sitDate(t, 'angst', 'grin'); return { c: camR([-1.6, 1.7, 2.1], [-1.45, 1.62, 1.85], [0.6, 0.95, 0.9], [0.6, 0.95, 0.9], k, 50, 5), mode: ABEND, draw: x => herzen(x, t, 4, [540, 420, 300]) }; }];
Object.assign(SH, K.voteShots(VS, [{ wort: 'JA', zeile: 'Er fragt sie heute Abend.' }, { wort: 'NEIN', zeile: 'Er wartet lieber noch.' }], 31, 32));

K.finish(SH, { KEY: { daniel: 'gelb', mädchen: 'pink', kerzenlicht: 'gelb', '15': 'gelb', tagen: 'gelb', wirklich: 'rot', lea: 'pink', 'discord-freundin': 'lila', geholfen: 'gruen', blumen: 'gelb', mamas: 'pink', auto: 'blau', bahnhof: 'lila', zug: 'lila', profilbild: 'gelb', rot: 'rot', station: 'gelb', eis: 'blau', witze: 'gelb', park: 'gruen', stunden: 'blau', 'gaming-wort': 'lila', restaurant: 'gelb', kerzenlicht: 'gelb', tür: 'blau', kerzengerade: 'gruen', schönste: 'pink', lange: 'pink', kribbeln: 'pink', bauch: 'pink', frage: 'gelb', zusammen: 'pink', ja: 'gruen', nein: 'rot' },
  CAPY: { 2: 0.72, 3: 0.76, 5: 0.8, 6: 0.72, 12: 0.8, 19: 0.72, 31: 0.62, 32: 0.62 } });
