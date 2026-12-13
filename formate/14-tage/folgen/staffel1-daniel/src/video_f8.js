// Folge 8 „Tag 8“ – Outfit (Gewinner Abstimmung 4): Gameshirt seit 2019, Loch in der Jogginghose, Latschen, Modegeschäft „Fadenkreuz“,
// Verkäuferin hält sich die Nase zu, Knopf fliegt, Sneaker, Latschen in Mülleimer mit Warnschild, Spiegel-Selfie (18 Versuche). Timing f8/plan/timeline.json
import { initSerie, L, NACH7, NEBEN, addBun } from './serie.js';
import { buildModeladen, MX, hangShirt, trashCan, latschen, sneakerPair, button } from './modeladen.js';
const K = await initSerie(8);
const { THREE, E, V, ease, clamp, person, prop, onHide, hideAll, place, proj, wpos, cam, CLEAN, S, Wt, since, head, PIL, roachAt, ROOMSTAND, shake, glitter, glint, counter, HUD, s, W, H, M, box, sphere, cyl, pose, KOMM } = K;
const camP = K.camAt(MX);

// ---------- Zustände ----------
const HEUTE = { ...NACH7 };                                                     // Stand nach Folge 7
const NEU8 = { ...HEUTE, oberteil: 'hemd', hose: 'jeans', schuhe: 'sneaker', flecken: 0 };   // Stand nach Tag 8
const VK = { ...NEBEN, hautfarbe: 0.45, oberteil: 'tshirt' };
// ---------- Welt ----------
const P = buildModeladen(E); const PA = P.A;
const dH = person(HEUTE), dN = person(NEU8), vk = person(VK); addBun(vk, 0x2a1a12);
// Schürze Verkäuferin
{ const ap = box(0.36, 0.5, 0.02, M({ color: 0x1a1a1e, roughness: 0.8 }), 0, 0.05, 0.16, 0.01); vk.userData.torso.add(ap); ap.add(box(0.14, 0.06, 0.01, M({ color: 0xf0c02a }), 0.08, 0.15, 0.012)); }
// Loch in der Jogginghose (hinten)
const hipsH = dH.children.find(o => o.isGroup && Math.abs(o.position.y - 0.84) < 0.02);
{ const lo = new THREE.Group(); const sk = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), M({ color: 0xf2b48f, roughness: 0.6 })); lo.add(sk); const rim = new THREE.Mesh(new THREE.RingGeometry(0.045, 0.056, 20), M({ color: 0x15151c, roughness: 1 })); lo.add(rim); lo.position.set(0.05, -0.07, -0.205); lo.rotation.y = Math.PI; hipsH?.add(lo); }
// Requisiten
const hemdP = prop(hangShirt(0xcfe0f2, 1)); const latsch = prop(latschen()); const can = trashCan(); E.scene.add(can); const knopf = prop(button()); const phone = prop(box(0.07, 0.14, 0.01, M({ color: 0x15151a, roughness: 0.3 })));
can.position.set(MX - 0.6, 0, 1.85);
// Stinkwolke (Latschen)
const cloud = new THREE.Group(); E.scene.add(cloud); { const cm = new THREE.MeshStandardMaterial({ color: 0x9ad04a, transparent: true, opacity: 0.5, roughness: 1, depthWrite: false }); for (let i = 0; i < 10; i++) cloud.add(sphere(0.025 + i * 0.003, cm, 0, 0, 0, 10)); }
function stink(p, t) { cloud.visible = true; cloud.position.copy(p); cloud.children.forEach((b, i) => { const f = (t * 0.6 + i / 10) % 1; b.position.set(Math.sin(i * 2.1) * 0.12, f * 0.5, Math.cos(i * 1.7) * 0.1); b.scale.setScalar(0.5 + f * 1.3); b.material.opacity = 0.35 * Math.sin(f * Math.PI); }); }
onHide.push(() => { cloud.visible = false; can.userData.lid.rotation.x = 0; PA.cabin.userData.curtain.visible = true; });
// Abstimmung: ERNÄHRUNG (Apfel) vs TRAINING (Hantel)
const apple = new THREE.Group(); apple.add(sphere(0.05, M({ color: 0xd8342a, roughness: 0.35 }), 0, 0, 0, 18)); apple.add(cyl(0.005, 0.005, 0.03, M({ color: 0x5a3a22 }), 0, 0.055, 0, 6)); apple.add(box(0.03, 0.005, 0.015, M({ color: 0x3a8a3a }), 0.015, 0.065, 0)); apple.position.set(0, -0.07, 0.05);
const dumb = new THREE.Group(); { const im = M({ color: 0x2a2a30, roughness: 0.4, metalness: 0.5 }); const bar = cyl(0.01, 0.01, 0.2, M({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.25 }), 0, 0, 0, 8); bar.rotation.z = Math.PI / 2; dumb.add(bar); for (const sx of [-1, 1]) { const w = cyl(0.045, 0.045, 0.04, im, sx * 0.08, 0, 0, 16); w.rotation.z = Math.PI / 2; dumb.add(w); } } dumb.position.set(0, -0.06, 0.04);
const VS = K.voteSet(NEU8, apple, dumb, ['#2aa05a', '#d0402a']);

// ---------- Shots ----------
const SH = K.hook(7);
const tag8 = K.tagN('TAG 8', S(5));
// 5 Inzwischen: Haare, Haut, Brille
SH[5] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dH, ROOMSTAND, -0.1, {}, 'smug', t); const h = head(d, 0.22); return { c: cam([h.x + 0.2, h.y + 0.05, h.z + 1.45], [h.x + 0.16, h.y + 0.04, h.z + 1.3], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 42, 3), mode: L.DAYROOM, draw: x => { tag8(t)(x); HUD.arrowLabel(x, s, 'HAARE ✓', proj(head(d, 0.36)), [760, 520], since(t, Wt('haare'), 0.25)); } }; },
  (k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dH, ROOMSTAND, 0.05, {}, 'grin', t); glitter(d, t, 0.14); const h = head(d, 0.16); return { c: cam([h.x + 0.1, h.y + 0.02, h.z + 1.05], [h.x + 0.08, h.y + 0.02, h.z + 0.92], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 42, 3), mode: L.DAYROOM, draw: x => { tag8(t)(x); HUD.arrowLabel(x, s, 'HAUT ✓', proj(wpos(d.userData.head, [-0.09, 0.12, 0.13])), [300, 1480], since(t, Wt('haut'), 0.25)); } }; },
  (k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dH, ROOMSTAND, -0.05, {}, 'smug', t); const h = head(d, 0.18); return { c: cam([h.x - 0.05, h.y + 0.02, h.z + 0.95], [h.x - 0.04, h.y + 0.02, h.z + 0.85], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 42, 2), mode: L.DAYROOM, draw: x => { tag8(t)(x); HUD.arrowLabel(x, s, 'BRILLE ✓', proj(wpos(d.userData.head, [0.06, 0.185, 0.18])), [760, 480], since(t, Wt('brille'), 0.25)); } }; }];
// 6 Ihr habt kommentiert: / 7 Outfit.
const KO = t => KOMM(t, S(6) + 0.2, 'jonas.ttv', 'OUTFIT!!! das gameshirt hat mehr flecken als mein bildschirm 😭', '3.204', '· Folge 7');
SH[6] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dH, [-0.3, 0, -0.2], 0.5, {}, 'neutral', t); return { c: cam([0.55, 1.75, 1.9], [0.5, 1.78, 1.82], [-0.55, 0.8, -1.0], [-0.55, 0.8, -1.0], k, 64, 6), mode: L.DAYROOM, draw: KO(t) }; }];
SH[7] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dH, [-0.3, 0, -0.2], 0.5, {}, 'shock', t); return { c: cam([0.5, 1.78, 1.82], [0.45, 1.8, 1.75], [-0.55, 0.8, -1.0], [-0.55, 0.8, -1.0], k, 64, 6), mode: L.DAYROOM, draw: KO(t) }; }];
// 8 Also gut. / 9 Probleme – ganzer Körper
SH[8] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, -0.15, { present: true }, 'smug', t); const h = head(d); return { c: cam([h.x + 0.2, h.y - 0.1, h.z + 1.6], [h.x + 0.15, h.y - 0.1, h.z + 1.45], [h.x, h.y - 0.25, h.z], [h.x, h.y - 0.25, h.z], k, 46, 3), mode: L.DAYROOM }; }];
SH[9] = [(k, t) => { hideAll(); CLEAN(); place(dH, ROOMSTAND, 0.0, {}, 'neutral', t); return { c: cam([0.25, 1.0, 3.0], [0.2, 1.0, 2.7], [0.15, 0.85, 0.35], [0.15, 0.85, 0.35], k, 50, 5), mode: L.DAYROOM }; }];
// 10 Gameshirt seit 2019
SH[10] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, 0.0, {}, 'smug', t); const c0 = wpos(d.userData.torso, [0, 0.2, 0.2]); return { c: cam([c0.x + 0.1, c0.y + 0.05, c0.z + 1.0], [c0.x + 0.08, c0.y + 0.05, c0.z + 0.85], [c0.x, c0.y, c0.z], [c0.x, c0.y, c0.z], k, 44, 3), mode: L.DAYROOM, draw: x => HUD.arrowLabel(x, s, 'SEIT 2019', proj(c0), [760, 520], since(t, Wt('seit'), 0.25)) }; }];
// 11 Loch in der Jogginghose – von hinten
SH[11] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, Math.PI - 0.3, {}, 'neutral', t); const hp = wpos(hipsH || d, [0.05, -0.07, -0.21]); return { c: cam([hp.x + 0.45, hp.y + 0.3, hp.z + 1.3], [hp.x + 0.38, hp.y + 0.25, hp.z + 1.1], [hp.x, hp.y + 0.05, hp.z], [hp.x, hp.y + 0.05, hp.z], k, 46, 3), mode: L.DAYROOM, draw: x => HUD.arrowLabel(x, s, 'LOCH', proj(hp), [760, 520], since(t, Wt('loch'), 0.25)) }; }];
// 12 Latschen riecht man
SH[12] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, 0.0, {}, 'neutral', t); const fp = wpos(d, [0, 0.05, 0.12]); stink(fp, t); return { c: cam([fp.x + 0.2, fp.y + 0.55, fp.z + 1.35], [fp.x + 0.16, fp.y + 0.5, fp.z + 1.2], [fp.x, fp.y + 0.15, fp.z], [fp.x, fp.y + 0.15, fp.z], k, 46, 3), mode: L.DAYROOM, draw: x => HUD.arrowLabel(x, s, 'LATSCHEN ☣️', proj(fp), [300, 560], since(t, Wt('latschen'), 0.25)) }; }];
// 13 Verbesserung Nummer eins: – Straße / 14 Ab ins Modegeschäft
SH[13] = [(k, t) => { hideAll(); place(dH, [MX - 5.2 + 1.8 * k, 0.12, 3.7], Math.PI / 2 - 0.25, { walk: t * 7, amp: 0.45 }, 'neutral', t); return { c: camP([-4.4, 1.45, 7.6], [-2.8, 1.45, 7.3], [-4.6, 1.9, 2.8], [-3.0, 1.9, 2.8], k, 52, 8), mode: L.STREET }; }];
SH[14] = [(k, t) => { hideAll(); place(dH, [MX + 2.6 + 1.5 * k, 0.12, 3.6 - 0.4 * k], Math.PI / 2 - 0.5 * k, { walk: t * 7, amp: 0.4 }, 'smug', t); return { c: camP([1.4, 1.55, 9.0], [1.8, 1.6, 8.6], [2.3, 2.6, 2.4], [2.7, 2.6, 2.4], k, 58, 7), mode: L.STREET }; }];
// 15 Verkäuferin hält sich die Nase zu … schiebt ihn in die Umkleide
function noseHold(d) { const a = d.userData.arms[0]; a.rotation.set(-2.0, 0, 0.55); d.userData.elbows[0].rotation.set(-2.2, 0, 0); d.updateMatrixWorld(true); }
SH[15] = [(k, t) => { hideAll(); const d = place(dH, [MX + 0.3, 0, 1.6 - 0.4 * k], Math.PI - 0.2, { walk: t * 6, amp: 0.3 * (1 - k) }, 'grin', t); const v = place(vk, [MX + 0.9, 0, 0.6], -2.4, {}, since(t, Wt('nase') - 0.3, 0.1) > 0 ? 'shock' : 'neutral', t); if (since(t, Wt('nase') - 0.2, 0.1) > 0) noseHold(v); stink(wpos(d, [0, 0.9, 0]), t);
    return { c: camP([-1.2, 1.75, -1.4], [-1.05, 1.72, -1.25], [0.6, 1.2, 1.0], [0.6, 1.2, 1.0], k, 52, 5), mode: L.SHOP }; },
  (k, t) => { hideAll(); const x0 = MX + 1.4 + 1.6 * ease(k); place(dH, [x0, 0, -0.2], Math.PI / 2, { walk: t * 8, amp: 0.35 }, 'shock', t); const v = place(vk, [x0 - 0.55, 0, -0.2], Math.PI / 2, { walk: t * 8, amp: 0.3, armsUp: false }, 'angst', t); v.userData.arms.forEach(a => a.rotation.set(-1.5, 0, 0)); noseHold(v);
    return { c: camP([1.5, 1.5, 1.9], [1.8, 1.5, 1.8], [2.6, 1.1, -0.3], [3.1, 1.1, -0.3], k, 54, 5), mode: L.SHOP, draw: x => HUD.fixStamp(x, s, W, H, 'MODEGESCHÄFT', clamp((t - Wt('umkleide') - 0.3) / 1.0)) }; }];
// 16 Verbesserung Nummer zwei: – vor der Umkleide mit Hemd
const CAB = [MX + 4.35, 0, -1.6]; const CABIN = [MX + 4.95, 0, -1.6];
SH[16] = [(k, t) => { hideAll(); const d = place(dH, CAB, -Math.PI / 2 + 0.7, { hold: true }, 'smug', t); d.userData.hands[0].add(hemdP); hemdP.position.set(0, -0.05, 0.08); hemdP.rotation.set(0, 0, 0); return { c: cam([CAB[0] - 1.3, 1.5, CAB[2] + 1.4], [CAB[0] - 1.2, 1.48, CAB[2] + 1.25], [CAB[0] + 0.3, 1.1, CAB[2]], [CAB[0] + 0.3, 1.1, CAB[2]], k, 54, 5), mode: L.SHOP }; }];
// 17 Ein Hemd und eine Jeans. – Vorhang auf
SH[17] = [(k, t) => { hideAll(); const op = since(t, S(17) - 0.05, 0.25) > 0; PA.cabin.userData.curtain.visible = !op; const d = place(op ? dN : dH, CABIN, -Math.PI / 2, { present: op }, op ? 'smug' : 'neutral', t); if (op) glitter(d, t, -0.3);
  return { c: cam([CABIN[0] - 2.35, 1.35, CABIN[2] + 0.15], [CABIN[0] - 2.15, 1.3, CABIN[2] + 0.12], [CABIN[0], 1.0, CABIN[2]], [CABIN[0], 1.0, CABIN[2]], k, 52, 4), mode: L.SHOP, draw: x => { if (op) { HUD.arrowLabel(x, s, 'HEMD', proj(wpos(d.userData.torso, [0, 0.3, 0.2])), [300, 520], since(t, Wt('hemd'), 0.25)); HUD.arrowLabel(x, s, 'JEANS', proj(wpos(d, [0.08, 0.5, 0.1])), [760, 1450], since(t, Wt('jeans'), 0.25)); } } }; }];
// 18 Knopf fliegt quer durch den Laden
SH[18] = [(k, t) => { hideAll(); PA.cabin.userData.curtain.visible = false; const d = place(dN, CABIN, -Math.PI / 2, {}, since(t, Wt('fliegt') - 0.1, 0.05) > 0 ? 'shock' : 'smug', t); const b0 = wpos(d.userData.torso, [0, 0.1, 0.33]); const f = clamp((t - Wt('fliegt') + 0.1) / 1.2);
  if (f > 0) { E.scene.add(knopf); knopf.position.copy(b0).add(V(-1.6 * f, 0.6 * Math.sin(f * Math.PI), 1.4 * f)); knopf.rotation.set(t * 20, t * 13, 0); knopf.scale.setScalar(2.5); }
  const c = cam([CABIN[0] - 2.1, 1.3, CABIN[2] + 0.2], [CABIN[0] - 2.0, 1.3, CABIN[2] + 0.4], [b0.x, b0.y + 0.15, b0.z], [b0.x, b0.y + 0.15, b0.z + 0.1], k, 54, 3); c.pos.add(shake(t, Wt('knopf'), 0.02));
  return { c, mode: L.SHOP, draw: x => HUD.arrowLabel(x, s, 'PLOPP!', f > 0 && f < 1 ? proj(knopf.position) : null, [540, 480], since(t, Wt('knopf'), 0.2)) }; }];
// 19 Eine Nummer größer, und es sitzt. – vor dem Spiegel
const MIRP = [MX + 0.1, 0, 0.2];
SH[19] = [(k, t) => { hideAll(); const d = place(dN, MIRP, 0.35, { present: true }, 'grin', t); glitter(d, t, -0.2); const h = head(d, 0.0);
  return { c: cam([h.x + 0.6, h.y + 0.05, h.z + 1.8], [h.x + 0.52, h.y + 0.03, h.z + 1.6], [h.x, h.y - 0.2, h.z], [h.x, h.y - 0.2, h.z], k, 54, 4), mode: L.SHOP, draw: x => { HUD.arrowLabel(x, s, 'SITZT ✓', proj(wpos(d.userData.torso, [0, 0.25, 0.2])), [760, 520], since(t, Wt('sitzt'), 0.25)); HUD.fixStamp(x, s, W, H, 'HEMD + JEANS', clamp((t - Wt('sitzt') - 0.2) / 1.0)); } }; }];
// 20 Verbesserung Nummer drei: – Schuhwand
SH[20] = [(k, t) => { hideAll(); place(dN, [MX - 1.6, 0, -0.4], -Math.PI / 2, {}, 'smug', t); return { c: camP([0.4, 1.5, 0.9], [0.25, 1.45, 0.8], [-2.4, 1.1, -0.6], [-2.4, 1.1, -0.6], k, 54, 5), mode: L.SHOP }; }];
// 21 Neue Sneaker – Füße nah
SH[21] = [(k, t) => { hideAll(); const d = place(dN, [MX + 0.2, 0, 0.3], 0.2, {}, 'grin', t); const fp = wpos(d, [0, 0.05, 0.12]); glitter(d, t, -1.55); return { c: cam([fp.x + 0.2, fp.y + 0.35, fp.z + 0.85], [fp.x + 0.15, fp.y + 0.3, fp.z + 0.7], [fp.x, fp.y + 0.05, fp.z], [fp.x, fp.y + 0.05, fp.z], k, 44, 2), mode: L.SHOP, draw: x => HUD.arrowLabel(x, s, 'SNEAKER ✓', proj(fp), [760, 560], since(t, Wt('sneaker'), 0.25)) }; }];
// 22 Latschen in den Mülleimer mit Deckel / 23 Und Warnschild.
SH[22] = [(k, t) => { hideAll(); const cp = can.position.clone(); const f = clamp((t - S(22) - 0.6) / 0.9); E.scene.add(latsch); latsch.position.copy(cp).add(V(-0.8 * (1 - f), 0.6 + 0.9 * Math.sin(f * Math.PI) * (1 - f * 0.3) - 0.1 * f, 0.4 * (1 - f))); latsch.rotation.set(f * 6, f * 3, 0); latsch.visible = f < 0.98;
    const lid = since(t, Wt('deckel') - 0.1, 0.25); can.userData.lid.rotation.x = f < 0.9 ? -1.2 : -1.2 * (1 - lid); if (f < 0.9) can.userData.lid.rotation.x = -1.2; if (lid > 0) can.userData.lid.rotation.x = -1.2 * (1 - lid);
    place(dN, [cp.x - 0.85, 0, cp.z - 0.55], Math.PI / 2 + 0.3, {}, 'angst', t); return { c: cam([cp.x + 0.5, 1.3, cp.z - 1.5], [cp.x + 0.42, 1.25, cp.z - 1.35], [cp.x - 0.25, 0.6, cp.z], [cp.x - 0.25, 0.6, cp.z], k, 50, 3), mode: L.SHOP }; }];
SH[23] = [(k, t) => { hideAll(); const cp = can.position.clone(); return { c: cam([cp.x + 0.15, 0.75, cp.z - 1.0], [cp.x + 0.12, 0.7, cp.z - 0.85], [cp.x, 0.35, cp.z], [cp.x, 0.35, cp.z], k, 42, 2), mode: L.SHOP, draw: x => { HUD.arrowLabel(x, s, 'GEFAHR', proj(cp.clone().add(V(0, 0.3, 0.17))), [300, 520], since(t, Wt('warnschild'), 0.2)); HUD.fixStamp(x, s, W, H, 'SNEAKER', clamp((t - Wt('warnschild') - 0.3) / 1.0)); } }; }];
// Schild am Eimer zeigt zur Kamera (Kamera steht hinter dem Laden-Eingang → Eimer drehen)
can.rotation.y = Math.PI;
// 24 Das Ergebnis: – aus dem Laden auf die Straße
SH[24] = [(k, t) => { hideAll(); place(dN, [MX + 3.3, 0.12, 3.0 + 1.0 * k], 0.05, { walk: t * 7, amp: 0.4 }, 'smug', t); return { c: camP([2.6, 1.5, 6.4], [2.7, 1.45, 6.1], [3.3, 0.9, 3.4], [3.3, 0.9, 3.8], k, 52, 6), mode: L.STREET }; }];
// 25 als hätte er ein Leben – Straße, Pose
SH[25] = [(k, t) => { hideAll(); const d = place(dN, [MX + 2.2, 0.12, 5.1], Math.PI + 0.1, { present: true }, 'grin', t); glitter(d, t, -0.25); const h = head(d, 0.0); return { c: cam([h.x + 0.3, h.y - 0.25, h.z - 2.6], [h.x + 0.2, h.y - 0.25, h.z - 2.2], [h.x, h.y - 0.45, h.z], [h.x, h.y - 0.4, h.z], k, 50, 5), mode: L.STREET, draw: x => HUD.arrowLabel(x, s, 'HAT EIN LEBEN', proj(head(d, 0.4)), [540, 480], since(t, Wt('leben'), 0.25)) }; }];
// 26 Spiegel-Selfie: 18 Versuche
SH[26] = [(k, t) => { hideAll(); const d = place(dN, MIRP, 0.35, { phone: true }, ['grin', 'smug', 'shock', 'grin'][Math.floor(t * 4) % 4], t); d.userData.hands[0].add(phone); phone.position.set(0, -0.04, 0.05); const n = 1 + Math.floor(clamp((t - S(26)) / (S(27) - S(26) - 0.3)) * 17);
  const h = head(d, 0.0); return { c: cam([h.x + 0.45, h.y + 0.08, h.z + 1.25], [h.x + 0.4, h.y + 0.08, h.z + 1.12], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 54, 3), mode: L.SHOP, draw: x => { counter(x, 'SELFIE-VERSUCH', String(n), since(t, S(26) + 0.1, 0.2), 1460); if ((t * 4) % 1 < 0.12) { x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(0, 0, W, H); } } }; }];
// 27 Aber dann: / 28 Bart
SH[27] = [(k, t) => { hideAll(); const d = place(dN, [MX + 2.2, 0.12, 5.1], Math.PI, {}, 'neutral', t); const h = head(d, 0.15); return { c: cam([h.x, h.y, h.z - 1.25], [h.x, h.y, h.z - 1.05], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: L.STREET }; }];
SH[28] = [(k, t) => { hideAll(); const d = place(dN, [MX + 2.2, 0.12, 5.1], Math.PI, {}, 'shock', t); const h = head(d, 0.06); const bp = wpos(d.userData.head, [0.08, 0.04, 0.12]); return { c: cam([h.x + 0.15, h.y + 0.02, h.z - 0.9], [h.x + 0.12, h.y + 0.02, h.z - 0.78], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 42, 2), mode: L.STREET, draw: x => HUD.arrowLabel(x, s, 'WILDWUCHS', proj(bp), [760, 1480], since(t, Wt('bart'), 0.25)) }; }];
// 29–31 Stand nach Tag 8 – Regler 46 → 52
const meter = t => x => HUD.chadMeter(x, s, 46, 52, clamp((t - S(29)) / 2.6), { y: 300, titel: 'STAND NACH TAG 8' });
SH[29] = [(k, t) => { hideAll(); place(dN, [MX + 1.6, 0.12, 5.1], Math.PI + 0.05, { present: true }, 'grin', t); return { c: camP([1.7, 1.3, 2.7], [1.7, 1.3, 2.9], [1.6, 1.15, 6.0], [1.6, 1.15, 6.0], k, 46, 6), mode: L.STREET, draw: meter(t) }; }];
SH[30] = [(k, t) => { hideAll(); const d = place(dN, [MX + 1.6, 0.12, 5.1], Math.PI + 0.05, {}, 'grin', t); glitter(d, t, -0.2); const h = head(d, 0.15); return { c: cam([h.x + 0.15, h.y - 0.25, h.z - 2.0], [h.x + 0.12, h.y - 0.25, h.z - 1.8], [h.x, h.y - 0.25, h.z], [h.x, h.y - 0.25, h.z], k, 44, 3), mode: L.STREET, draw: meter(t) }; }];
SH[31] = [(k, t) => { hideAll(); const d = place(dN, [MX + 1.6, 0.12, 5.1], Math.PI + 0.05, {}, 'smug', t); const h = head(d, 0.06); return { c: cam([h.x + 0.05, h.y + 0.02, h.z - 1.0], [h.x + 0.04, h.y + 0.02, h.z - 0.9], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 42, 3), mode: L.STREET, draw: x => { meter(t)(x); HUD.arrowLabel(x, s, 'NOCH NICHT', proj(wpos(d.userData.head, [0.08, 0.04, 0.12])), [760, 1480], since(t, Wt('rest'), 0.25)); } }; }];
// 32 Und jetzt ihr:
SH[32] = [(k, t) => { hideAll(); const d = place(dN, [MX + 1.6, 0.12, 5.1], Math.PI, {}, 'grin', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z - 1.9], [h.x, h.y - 0.02, h.z - 1.15], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: L.STREET }; }];
// 33 Ernährung oder Training? / 34 Kommentiert ein Wort.
Object.assign(SH, K.voteShots(VS, [{ wort: 'ERNÄHRUNG', zeile: 'Drei Energydrinks zum Frühstück.' }, { wort: 'TRAINING', zeile: 'Arme dünner als sein Ladekabel.' }], 33, 34));

K.finish(SH, { KEY: { haare: 'gruen', haut: 'gruen', glatt: 'gruen', brille: 'gruen', neu: 'gruen', outfit: 'gelb', gameshirt: 'rot', '2019': 'rot', jogginghose: 'rot', loch: 'rot', latschen: 'rot', riecht: 'rot', modegeschäft: 'blau', verkäuferin: 'blau', nase: 'rot', umkleide: 'blau', hemd: 'gruen', jeans: 'blau', knopf: 'rot', fliegt: 'rot', größer: 'gruen', sitzt: 'gruen', sneaker: 'gruen', mülleimer: 'rot', warnschild: 'rot', leben: 'gruen', 'spiegel-selfie': 'blau', '18': 'gelb', bart: 'rot', wild: 'rot', '8': 'gelb', '7': 'gelb', ernährung: 'gelb', training: 'gelb' },
  NUM: { zweitausendneunzehn: '2019' }, CAPY: { 6: 0.8, 7: 0.8, 26: 0.72, 29: 0.68, 30: 0.68, 31: 0.68, 33: 0.62, 34: 0.62 } });
