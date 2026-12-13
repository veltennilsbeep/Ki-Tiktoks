// Folge 9 „Tag 9“ – Bart & Körperhaare (Verlierer Abstimmung 4): Bart wie schlecht gemähter Rasen, Rückenhaare, Fussel-Nest im Bauchnabel,
// zurück zum Friseur „Schnittpunkt“ (Heckenschere), drei Wachsstreifen (Vögel fliegen weg), Rasierer am Bauch, zwei Besen. Timing f9/plan/timeline.json
import { initSerie, L, NACH7 } from './serie.js';
import { buildFriseur, SX, hedgeTrimmer, waxStrip, cape, hairPile, comb } from './friseur.js';
const K = await initSerie(9);
const { THREE, E, V, ease, clamp, person, prop, onHide, hideAll, place, proj, wpos, cam, CLEAN, S, Wt, since, head, PIL, roachAt, ROOMSTAND, shake, glitter, glint, counter, HUD, s, W, H, M, box, sphere, cyl, KOMM, rng } = K;
const camS = K.camAt(SX);
const SALON = { skyTop: 0x4f96ee, skyHor: 0xd2eaff, fog: 0xdcecff, fogD: 0.0025, key: [0xfff0d8, 2.2, [0.35, 0.75, 0.75]], hemi: [0xf4f0e8, 0xb89a7a, 1.2], fill: 0.35, rim: [0xffe6c0, 0.5], env: 0.85, clouds: true, stars: false, vig: 0.15, bloom: 0.2, exp: 1.02, sat: 1.12, con: 1.05 };

// ---------- Zustände ----------
const HEUTE = { ...NACH7, oberteil: 'hemd', hose: 'jeans', schuhe: 'sneaker', flecken: 0 };   // Stand nach Folge 8
const NK = { ...HEUTE, oberteil: 'nackt' };
const NK_B = { ...NK, bart: 0 }, NK_BR = { ...NK_B, rueckenhaare: 0 }, NK_ALL = { ...NK_BR, bauchhaare: 0 };
const RAS = { ...HEUTE, bart: 0 };
const END9 = { ...HEUTE, bart: 0, rueckenhaare: 0, bauchhaare: 0 };            // Stand nach Tag 9
const BARBER = { ...NACH7, frisur: 'buzz', bart: 1, monobraue: 0, bauchhaare: 0, rueckenhaare: 0, bauch: 0.45, doppelkinn: 0.1, buckel: 0, augenringe: 0, muede: 0, blass: 0, oberteil: 'tshirt', hose: 'jeans', schuhe: 'sneaker', hautfarbe: 0.7 };
// ---------- Welt ----------
const F = buildFriseur(E); const FA = F.A;
const dH = person(HEUTE), dNK = person(NK), dNB = person(NK_B), dNBR = person(NK_BR), dNA = person(NK_ALL), dR = person(RAS), dE = person(END9), bb = person(BARBER);
{ const am = new THREE.MeshStandardMaterial({ color: 0x1e3a30, roughness: 0.6 }); const ap = new THREE.Group(); ap.add(box(0.38, 0.5, 0.02, am, 0, 0.3, 0.25, 0.01)); bb.userData.torso.add(ap); }
const hedge = prop(hedgeTrimmer()); hedge.scale.setScalar(1.5);
const capeA = cape(); E.scene.add(capeA);
const pile = hairPile(11); F.root.add(pile); pile.position.set(-0.4, 0, -0.2); pile.scale.setScalar(2.6);
// Wachsstreifen auf dem Rücken (an den Torso gehängt)
const strips = [0, 1, 2].map(i => { const st = waxStrip(1); st.scale.set(2.2, 2.2, 2.2); return st; });
// Rasierer, Besen, Fussel-Nest
const razor = prop(new THREE.Group()); { razor.add(box(0.03, 0.14, 0.025, M({ color: 0x2a6ad0, roughness: 0.4 }), 0, 0, 0, 0.01)); razor.add(box(0.06, 0.02, 0.02, M({ color: 0xd8dce2, metalness: 0.9, roughness: 0.2 }), 0, 0.08, 0.005)); }
const broom = () => { const g = new THREE.Group(); g.add(cyl(0.012, 0.012, 1.2, M({ color: 0x8a6a4a, roughness: 0.6 }), 0, 0.6, 0, 8)); g.add(box(0.3, 0.08, 0.06, M({ color: 0xc0392b, roughness: 0.5 }), 0, 0.02, 0, 0.01)); for (let i = 0; i < 14; i++) g.add(box(0.012, 0.1, 0.04, M({ color: 0xd8b860 }), -0.13 + i * 0.02, -0.06, 0)); return g; };
const broom1 = prop(broom()), broom2 = broom(); F.root.add(broom2); broom2.position.set(-1.8, 0, -0.4); broom2.rotation.z = 0.15;
const nest = prop(new THREE.Group()); { const fm = M({ color: 0x8a8a90, roughness: 1 }); const r = rng(6); for (let i = 0; i < 18; i++) nest.add(sphere(0.012 + r() * 0.01, fm, (r() - 0.5) * 0.05, (r() - 0.5) * 0.03, (r() - 0.5) * 0.04, 8)); for (const sx of [-1, 1]) { nest.add(sphere(0.008, M({ color: 0xffffff }), sx * 0.012, 0.012, 0.03, 8)); nest.add(sphere(0.004, M({ color: 0x111111 }), sx * 0.012, 0.013, 0.037, 6)); } }
const falls = new THREE.Group(); E.scene.add(falls); { const hm = new THREE.MeshStandardMaterial({ color: 0x3a2616, roughness: 0.4 }); const r = rng(8); for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V((r() - 0.5) * 0.05, -0.05, (r() - 0.5) * 0.04), V((r() - 0.5) * 0.08, -0.12, (r() - 0.5) * 0.06)]), 5, 0.004, 4), hm); m.userData.o = [(r() - 0.5) * 0.3, r(), (r() - 0.5) * 0.2, r() * 6]; falls.add(m); } }
function fall(p, t) { falls.visible = true; falls.position.copy(p); falls.children.forEach(m => { const [ox, ph, oz, rz] = m.userData.o; const f = (t * 0.8 + ph) % 1; m.position.set(ox, -f * 0.9, oz + 0.1); m.rotation.set(rz + f * 3, f * 2, rz); }); }
onHide.push(() => { capeA.visible = false; falls.visible = false; F.flyBirds(0, 0); FA.door.rotation.y = 0; strips.forEach(st => st.parent && st.parent.remove(st)); pile.visible = true; });
// Salon-Positionen
const CH = FA.stations[0]; const SEAT = [SX + CH, 0, -1.2];
const capeOn = (d) => { capeA.visible = true; capeA.position.copy(head(d, -0.05)).add(V(0, -0.02, 0.0)); };
function sitA(d, face, t) { place(d, SEAT, 0, { sit: true, seatH: 0.56 }, face, t); d.userData.arms.forEach((a, i) => { a.rotation.set(-0.5, 0, (i ? -1 : 1) * 0.35); d.userData.elbows[i].rotation.set(-0.9, 0, 0); }); d.updateMatrixWorld(true); return d; }
function barberAt(p, ry, face, t, ps = { hold: true }) { return place(bb, [SX + p[0], 0, p[2]], ry, ps, face, t); }
const STAND = [SX + 0.3, 0, 0.1];   // Daniel steht im Salon (Blick +z zum Schaufenster)
// Abstimmung wie F8
const apple = new THREE.Group(); apple.add(sphere(0.05, M({ color: 0xd8342a, roughness: 0.35 }), 0, 0, 0, 18)); apple.add(cyl(0.005, 0.005, 0.03, M({ color: 0x5a3a22 }), 0, 0.055, 0, 6)); apple.position.set(0, -0.07, 0.05);
const dumb = new THREE.Group(); { const im = M({ color: 0x2a2a30, roughness: 0.4, metalness: 0.5 }); const bar = cyl(0.01, 0.01, 0.2, M({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.25 }), 0, 0, 0, 8); bar.rotation.z = Math.PI / 2; dumb.add(bar); for (const sx of [-1, 1]) { const w = cyl(0.045, 0.045, 0.04, im, sx * 0.08, 0, 0, 16); w.rotation.z = Math.PI / 2; dumb.add(w); } } dumb.position.set(0, -0.06, 0.04);
const VS = K.voteSet(END9, apple, dumb, ['#2aa05a', '#d0402a']);

// ---------- Shots ----------
const SH = K.hook(6);
const tag9 = K.tagN('TAG 9', S(5));
// 5 Inzwischen: Haut, Brille, Outfit
SH[5] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dH, ROOMSTAND, 0.05, {}, 'grin', t); glitter(d, t, 0.14); const h = head(d, 0.16); return { c: cam([h.x + 0.1, h.y + 0.02, h.z + 1.05], [h.x + 0.08, h.y + 0.02, h.z + 0.92], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 42, 3), mode: L.DAYROOM, draw: x => { tag9(t)(x); HUD.arrowLabel(x, s, 'HAUT ✓', proj(wpos(d.userData.head, [-0.09, 0.12, 0.13])), [300, 1480], since(t, Wt('haut'), 0.25)); } }; },
  (k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dH, ROOMSTAND, -0.05, {}, 'smug', t); const h = head(d, 0.18); return { c: cam([h.x - 0.05, h.y + 0.02, h.z + 0.95], [h.x - 0.04, h.y + 0.02, h.z + 0.85], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 42, 2), mode: L.DAYROOM, draw: x => { tag9(t)(x); HUD.arrowLabel(x, s, 'BRILLE ✓', proj(wpos(d.userData.head, [0.06, 0.185, 0.18])), [760, 480], since(t, Wt('brille'), 0.25)); } }; },
  (k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dH, ROOMSTAND, -0.1, { present: true }, 'smug', t); return { c: cam([0.3, 1.25, 2.9], [0.2, 1.2, 2.6], [0.12, 1.0, 0.3], [0.12, 1.0, 0.3], k, 50, 5), mode: L.DAYROOM, draw: x => { tag9(t)(x); HUD.arrowLabel(x, s, 'OUTFIT ✓', proj(wpos(d.userData.torso, [0, 0.25, 0.2])), [760, 520], since(t, Wt('outfit'), 0.25)); } }; }];
// 6 Und jetzt das, was knapp verloren hat: / 7 Bart.
const KO = t => KOMM(t, S(6) + 0.3, 'mia.zockt', 'BART!! der sieht aus wie mein rasen nach dem urlaub 😭', '1.876', '· Folge 8');
SH[6] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dH, [-0.3, 0, -0.2], 0.5, {}, 'neutral', t); return { c: cam([0.55, 1.75, 1.9], [0.5, 1.78, 1.82], [-0.55, 0.8, -1.0], [-0.55, 0.8, -1.0], k, 64, 6), mode: L.DAYROOM, draw: KO(t) }; }];
SH[7] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dH, [-0.3, 0, -0.2], 0.5, {}, 'grin', t); return { c: cam([0.5, 1.78, 1.82], [0.45, 1.8, 1.75], [-0.55, 0.8, -1.0], [-0.55, 0.8, -1.0], k, 64, 6), mode: L.DAYROOM, draw: KO(t) }; }];
// 8 Also gut. / 9 Probleme – Hemd aus
SH[8] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, -0.15, { present: true }, 'smug', t); const h = head(d); return { c: cam([h.x + 0.2, h.y - 0.1, h.z + 1.6], [h.x + 0.15, h.y - 0.1, h.z + 1.45], [h.x, h.y - 0.25, h.z], [h.x, h.y - 0.25, h.z], k, 46, 3), mode: L.DAYROOM }; }];
SH[9] = [(k, t) => { hideAll(); CLEAN(); place(dNK, ROOMSTAND, 0.0, {}, 'neutral', t); return { c: cam([0.25, 1.0, 3.0], [0.2, 1.0, 2.7], [0.15, 0.95, 0.35], [0.15, 0.95, 0.35], k, 50, 5), mode: L.DAYROOM }; }];
// 10 Bart wie schlecht gemähter Rasen
SH[10] = [(k, t) => { hideAll(); CLEAN(); const d = place(dNK, ROOMSTAND, 0.0, {}, 'neutral', t); const h = head(d, 0.08); return { c: cam([h.x + 0.12, h.y + 0.02, h.z + 0.85], [h.x + 0.1, h.y + 0.02, h.z + 0.75], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 42, 2), mode: L.DAYROOM, draw: x => HUD.arrowLabel(x, s, 'RASEN 🌱', proj(wpos(d.userData.head, [0.09, 0.05, 0.12])), [760, 1480], since(t, Wt('flecken'), 0.25)) }; }];
// 11 Rücken – von hinten
SH[11] = [(k, t) => { hideAll(); CLEAN(); const d = place(dNK, ROOMSTAND, Math.PI, {}, 'neutral', t); const bp = wpos(d.userData.torso, [0, 0.3, -0.2]); return { c: cam([bp.x + 0.2, bp.y + 0.2, bp.z + 1.4], [bp.x + 0.15, bp.y + 0.15, bp.z + 1.2], [bp.x, bp.y, bp.z], [bp.x, bp.y, bp.z], k, 46, 3), mode: L.DAYROOM, draw: x => HUD.arrowLabel(x, s, 'MEHR ALS AUF DEM KOPF', proj(bp), [540, 480], since(t, Wt('rücken'), 0.25)) }; }];
// 12 Fussel-Nest im Bauchnabel
SH[12] = [(k, t) => { hideAll(); CLEAN(); const d = place(dNK, ROOMSTAND, 0.0, {}, 'shock', t); E.scene.add(nest); const np = wpos(d.userData.torso, [0, 0.03, 0.36]); nest.position.copy(np); nest.scale.setScalar(1.3); nest.rotation.y = Math.sin(t * 3) * 0.3;
  return { c: cam([np.x + 0.1, np.y + 0.12, np.z + 0.8], [np.x + 0.08, np.y + 0.1, np.z + 0.62], [np.x, np.y + 0.02, np.z], [np.x, np.y + 0.02, np.z], k, 44, 2), mode: L.DAYROOM, draw: x => HUD.arrowLabel(x, s, 'FUSSEL-NEST', proj(np), [300, 520], since(t, Wt('bauchnabel'), 0.25)) }; }];
// 13 Verbesserung Nummer eins: – Straße / 14 Zurück zum Friseur
SH[13] = [(k, t) => { hideAll(); place(dH, [SX - 4.2 + 1.6 * k, 0.12, 3.5], Math.PI / 2 - 0.35, { walk: t * 7, amp: 0.45 }, 'neutral', t); return { c: camS([-1.6, 1.45, 6.6], [-1.6, 1.45, 6.3], [-3.6, 1.5, 2.8], [-2.4, 1.5, 2.8], k, 50, 7), mode: L.STREET }; }];
SH[14] = [(k, t) => { hideAll(); FA.door.rotation.y = -1.1 * ease(clamp(k * 1.5)); place(dH, [SX - 1.8 + 1.6 * k, 0.12, 3.0 - 0.3 * k], Math.PI / 2 - 0.4 * k, { walk: t * 7, amp: 0.4 }, 'smug', t); return { c: camS([1.6, 1.5, 6.2], [1.4, 1.5, 6.0], [-0.3, 1.5, 2.3], [-0.2, 1.5, 2.3], k, 46, 6), mode: L.STREET }; }];
// 15 Friseur erkennt ihn wieder … Heckenschere
SH[15] = [(k, t) => { hideAll(); const b = barberAt([0.3, 0, 0.6], 0.0, 'shock', t, {}); const h = head(b); return { c: cam([h.x + 0.1, h.y - 0.05, h.z + 1.2], [h.x + 0.08, h.y - 0.05, h.z + 0.95], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: SALON, draw: x => HUD.arrowLabel(x, s, 'DU SCHON WIEDER', proj(head(b, 0.4)), [540, 480], since(t, Wt('erkennt'), 0.25)) }; },
  (k, t) => { hideAll(); const b = barberAt([0.3, 0, 0.6], 0.15, 'grin', t, { hold: true }); b.userData.hands[0].add(hedge); hedge.position.set(0, -0.1, 0.05); hedge.rotation.set(-0.3, 0, 0.2); b.userData.arms[0].rotation.set(-1.4 - 0.2 * Math.sin(t * 9), 0, 0.3); b.updateMatrixWorld(true); const h = head(b, -0.25);
    return { c: cam([h.x - 0.2, h.y + 0.1, h.z + 1.45], [h.x - 0.15, h.y + 0.1, h.z + 1.3], [h.x + 0.12, h.y + 0.05, h.z], [h.x + 0.12, h.y + 0.05, h.z], k, 56, 4), mode: SALON }; }];
// 16 Bart ab, die Kanten gerade.
SH[16] = [(k, t) => { hideAll(); const off = since(t, Wt('ab') - 0.1, 0.4) >= 1; const d = sitA(off ? dR : dH, off ? 'smug' : 'angst', t); capeOn(d); const b = barberAt([CH + 0.55, 0, -0.85], -Math.PI / 2 - 0.4, 'grin', t); b.userData.hands[0].add(hedge); hedge.position.set(0, -0.1, 0.05); hedge.rotation.set(-0.3, 0, 0.2); b.userData.arms[0].rotation.set(-1.6, 0.2 * Math.sin(t * 16), 0.4); b.updateMatrixWorld(true);
  const h = head(d, 0.08); if (!off) fall(head(d, 0.02).add(V(0, 0, 0.12)), t);
  return { c: cam([h.x + 0.15, h.y + 0.05, h.z + 1.2], [h.x + 0.12, h.y + 0.05, h.z + 1.05], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 44, 3), mode: SALON, draw: x => { if (off) HUD.arrowLabel(x, s, 'KANTEN GERADE ✓', proj(wpos(d.userData.head, [0.09, 0.05, 0.12])), [760, 1480], since(t, Wt('kanten'), 0.25)); HUD.fixStamp(x, s, W, H, 'BART', clamp((t - Wt('gerade') - 0.3) / 1.0)); } }; }];
// 17 Verbesserung Nummer zwei: / 18 Der Rücken. – Daniel ohne Hemd, Rücken zur Kamera, Friseur mit Wachsstreifen
const BACKP = [SX + 0.1, 0, -0.2];
function backShot(d, k, t, dist = 1.4) { const bp = wpos(d.userData.torso, [0, 0.3, -0.2]); return cam([bp.x + 0.3, bp.y + 0.25, bp.z - dist], [bp.x + 0.25, bp.y + 0.2, bp.z - dist + 0.2], [bp.x, bp.y, bp.z], [bp.x, bp.y, bp.z], k, 48, 3); }
SH[17] = [(k, t) => { hideAll(); const d = place(dNB, BACKP, 0, {}, 'angst', t); barberAt([0.75, 0, -0.75], -0.9, 'grin', t); return { c: backShot(d, k, t, 1.9), mode: SALON }; }];
SH[18] = [(k, t) => { hideAll(); const d = place(dNB, BACKP, 0, {}, 'angst', t); strips.forEach((st, i) => { d.userData.torso.add(st); st.position.set(-0.1 + i * 0.1, 0.35 - (i % 2) * 0.08, -0.29); st.rotation.set(0, Math.PI, 1.3); }); return { c: backShot(d, k, t, 1.2), mode: SALON, draw: x => HUD.arrowLabel(x, s, '3 STREIFEN', proj(wpos(d.userData.torso, [0, 0.35, -0.3])), [540, 480], since(t, S(18) + 0.1, 0.25)) }; }];
// 19 Drei Wachsstreifen, drei Schreie. – Gesicht von vorn, drei Rucks
SH[19] = [0, 1, 2].map(n => (k, t) => { hideAll(); const d = place(n < 2 ? dNB : dNBR, BACKP, 0, {}, k > 0.25 ? 'shock' : 'angst', t); d.userData.setMouthOpen(k > 0.25 ? 1 : 0.2); strips.slice(n + 1).forEach((st, i) => { d.userData.torso.add(st); st.position.set(-0.1 + (n + 1 + i) * 0.1, 0.35 - ((n + 1 + i) % 2) * 0.08, -0.29); st.rotation.set(0, Math.PI, 1.3); }); const h = head(d, 0.12); const c = cam([h.x + 0.05, h.y + 0.02, h.z + 0.95], [h.x + 0.04, h.y + 0.02, h.z + 0.82], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 44, 2); c.pos.add(shake(t, t - k * 0.4 + 0.1, 0.03));
  return { c, mode: SALON, draw: x => HUD.arrowLabel(x, s, ['AUA', 'AUAAA', 'AUAAAAA!'][n], proj(head(d, 0.4)), [540, 480], k > 0.25 ? 1 : 0) }; });
// 20 Draußen fliegen wieder die Vögel weg.
SH[20] = [(k, t) => { hideAll(); F.flyBirds(clamp((t - S(20)) / 1.4), t); const sk = shake(t, S(20), 0.12); return { c: { pos: V(SX + 1.2, 1.4, 13.5).add(sk), target: V(SX + 0.2, 5.2, 2.2).add(sk), fov: 56, shadow: 16 }, mode: L.STREET, draw: x => HUD.fixStamp(x, s, W, H, 'RÜCKEN', clamp((t - Wt('weg') - 0.2) / 1.0)) }; }];
// 21 Verbesserung Nummer drei: / 22 Der Bauch. / 23 Mit dem Rasierer. / 24 Fussel-Nest wird umgesiedelt.
SH[21] = [(k, t) => { hideAll(); place(dNBR, STAND, 0, {}, 'neutral', t); const b = barberAt([0.85, 0, 0.45], -Math.PI / 2 - 0.2, 'grin', t); b.userData.hands[0].add(razor); razor.position.set(0, -0.06, 0.04); return { c: camS([0.5, 1.3, 2.4], [0.5, 1.28, 2.2], [0.5, 1.0, 0.1], [0.5, 1.0, 0.1], k, 52, 5), mode: SALON }; }];
const bellyCam = (d, k, dd = 0.9) => { const bp = wpos(d.userData.torso, [0, 0.08, 0.3]); return { bp, c: cam([bp.x + 0.15, bp.y + 0.12, bp.z + dd], [bp.x + 0.12, bp.y + 0.1, bp.z + dd - 0.15], [bp.x, bp.y, bp.z], [bp.x, bp.y, bp.z], k, 46, 3) }; };
SH[22] = [(k, t) => { hideAll(); const d = place(dNBR, STAND, 0, {}, 'angst', t); const { bp, c } = bellyCam(d, k); return { c, mode: SALON, draw: x => HUD.arrowLabel(x, s, 'BAUCH', proj(bp), [300, 520], since(t, Wt('bauch'), 0.25)) }; }];
SH[23] = [(k, t) => { hideAll(); const d = place(dNBR, STAND, 0, {}, 'shock', t); const { bp, c } = bellyCam(d, k); E.scene.add(razor); razor.position.copy(bp).add(V(0.12 - 0.24 * ((t * 2) % 1), 0.05, 0.08)); razor.rotation.set(0, 0, Math.PI / 2); return { c, mode: SALON, draw: x => HUD.arrowLabel(x, s, 'BZZZ', proj(razor.position), [760, 520], since(t, Wt('rasierer'), 0.2)) }; }];
SH[24] = [(k, t) => { hideAll(); const b = barberAt([2.25, 0, 1.25], -0.5, 'smug', t); const np = wpos(b.userData.hands[0], [0, -0.04, 0.06]); const f = ease(clamp((t - Wt('umgesiedelt') + 0.2) / 0.6)); E.scene.add(nest); nest.scale.setScalar(3.2); const sill = V(SX + 2.0, 0.98, 2.0); nest.position.copy(np).lerp(sill, f);
  return { c: camS([1.35, 1.3, 1.1], [1.4, 1.28, 1.2], [1.95, 1.05, 1.95], [1.95, 1.05, 1.95], k, 50, 3), mode: SALON, draw: x => { HUD.arrowLabel(x, s, 'NEUE WOHNUNG', proj(nest.position), [300, 520], since(t, Wt('umgesiedelt'), 0.25)); HUD.fixStamp(x, s, W, H, 'BAUCH', clamp((t - Wt('umgesiedelt') - 0.4) / 1.0)); } }; }];
// 25 Das Ergebnis: / 26 Glatt rasiert, glatter Rücken.
SH[25] = [(k, t) => { hideAll(); const d = place(dE, STAND, Math.PI * (1 - ease(k * 1.4)), {}, 'smug', t); const h = head(d, 0.15); return { c: cam([h.x + 0.1, h.y - 0.05, h.z + 1.6], [h.x + 0.08, h.y - 0.03, h.z + 1.25], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.05, h.z], k, 44, 4), mode: SALON }; }];
SH[26] = [(k, t) => { hideAll(); const d = place(dE, STAND, 0.05, {}, 'grin', t); glitter(d, t, 0.06); const h = head(d, 0.1); return { c: cam([h.x + 0.1, h.y + 0.02, h.z + 1.0], [h.x + 0.08, h.y + 0.02, h.z + 0.88], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 42, 2), mode: SALON, draw: x => { HUD.arrowLabel(x, s, 'GLATT ✓', proj(wpos(d.userData.head, [0.09, 0.05, 0.12])), [760, 1480], since(t, Wt('glatt'), 0.25)); glint(x, proj(wpos(d.userData.head, [-0.08, 0.06, 0.14])), since(t, Wt('glatt'), 0.3) * (1 + t * 0.2), 45); } }; }];
// 27 Zwei Besen für den Haarhaufen
SH[27] = [(k, t) => { hideAll(); const b = barberAt([0.45, 0, 0.25], -Math.PI / 2 + 0.3, 'shock', t, { hold: true }); b.userData.hands[0].add(broom1); broom1.position.set(0, -0.6, 0.05); broom1.rotation.set(0.3 + 0.25 * Math.sin(t * 8), 0, 0); place(dE, [SX - 1.3, 0, 0.6], 0.5, {}, 'grin', t);
  return { c: camS([-1.2, 1.65, 1.9], [-1.1, 1.6, 1.75], [0.0, 0.75, -0.1], [0.0, 0.75, -0.1], k, 56, 5), mode: SALON, draw: x => HUD.arrowLabel(x, s, '2 BESEN', proj(V(SX - 0.4, 0.6, -0.2)), [540, 480], since(t, Wt('besen'), 0.25)) }; }];
// 28 Aber dann: / 29 Doppelkinn
SH[28] = [(k, t) => { hideAll(); const d = place(dE, STAND, 0.0, {}, 'neutral', t); const h = head(d, 0.15); return { c: cam([h.x, h.y, h.z + 1.25], [h.x, h.y, h.z + 1.05], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: SALON }; }];
SH[29] = [(k, t) => { hideAll(); const d = place(dE, STAND, 0.0, {}, 'shock', t); const h = head(d, 0.06); const cp = wpos(d.userData.head, [0, 0.03, 0.07]); return { c: cam([h.x + 1.3, h.y + 0.05, h.z + 0.75], [h.x + 1.2, h.y + 0.05, h.z + 0.68], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 2), mode: SALON, draw: x => HUD.arrowLabel(x, s, 'DOPPELKINN', proj(cp), [760, 1480], since(t, Wt('doppelkinn'), 0.25)) }; }];
// 30–32 Stand nach Tag 9 – Regler 52 → 58
const meter = t => x => HUD.chadMeter(x, s, 52, 58, clamp((t - S(30)) / 2.6), { y: 300, titel: 'STAND NACH TAG 9' });
SH[30] = [(k, t) => { hideAll(); place(dE, STAND, 0.05, { present: true }, 'grin', t); return { c: camS([0.35, 1.35, 2.1], [0.35, 1.33, 2.0], [0.3, 1.1, 0.1], [0.3, 1.1, 0.1], k, 58, 5), mode: SALON, draw: meter(t) }; }];
SH[31] = [(k, t) => { hideAll(); const d = place(dE, STAND, 0.05, {}, 'grin', t); glitter(d, t, 0.06); const h = head(d, 0.15); return { c: cam([h.x + 0.15, h.y - 0.25, h.z + 2.0], [h.x + 0.12, h.y - 0.25, h.z + 1.8], [h.x, h.y - 0.25, h.z], [h.x, h.y - 0.25, h.z], k, 44, 3), mode: SALON, draw: meter(t) }; }];
SH[32] = [(k, t) => { hideAll(); const d = place(dE, STAND, 0.05, {}, 'smug', t); const h = head(d, 0.0); return { c: cam([h.x + 0.05, h.y - 0.25, h.z + 1.3], [h.x + 0.04, h.y - 0.25, h.z + 1.15], [h.x, h.y - 0.35, h.z], [h.x, h.y - 0.35, h.z], k, 44, 3), mode: SALON, draw: x => { meter(t)(x); HUD.arrowLabel(x, s, 'NOCH NICHT', proj(wpos(d.userData.torso, [0, 0.05, 0.35])), [760, 1480], since(t, Wt('rest'), 0.25)); } }; }];
// 33 Und jetzt ihr:
SH[33] = [(k, t) => { hideAll(); const d = place(dE, STAND, 0.0, {}, 'grin', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.9], [h.x, h.y - 0.02, h.z + 1.15], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: SALON }; }];
Object.assign(SH, K.voteShots(VS, [{ wort: 'ERNÄHRUNG', zeile: 'Drei Energydrinks zum Frühstück.' }, { wort: 'TRAINING', zeile: 'Arme dünner als sein Ladekabel.' }], 34, 35));

K.finish(SH, { KEY: { haut: 'gruen', glatt: 'gruen', brille: 'gruen', neu: 'gruen', outfit: 'gruen', sitzt: 'gruen', bart: 'gelb', haare: 'rot', flecken: 'rot', rasen: 'gruen', rücken: 'rot', kopf: 'rot', bauchnabel: 'rot', 'fussel-nest': 'gelb', friseur: 'blau', heckenschere: 'rot', ab: 'gruen', kanten: 'gruen', gerade: 'gruen', wachsstreifen: 'blau', schreie: 'rot', vögel: 'gelb', bauch: 'rot', rasierer: 'blau', umgesiedelt: 'gelb', rasiert: 'gruen', glatter: 'gruen', besen: 'gelb', haarhaufen: 'rot', doppelkinn: 'rot', weg: 'gruen', ernährung: 'gelb', training: 'gelb', '6': 'gelb', '9': 'gelb' },
  CAPY: { 6: 0.8, 7: 0.8, 30: 0.68, 31: 0.68, 32: 0.68, 34: 0.62, 35: 0.62 } });
