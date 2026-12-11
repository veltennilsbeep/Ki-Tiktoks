// Folge 4 „Tag 4 von 14“ – Haare (Gewinner Abstimmung 2): Friseur, Waschen ×3, Schnitt, Monobraue weg, Mittelscheitel, Headset rutscht. Timing aus f4/plan/timeline.json
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { createDaniel, pose, TAG1 } from './daniel.js';
import { buildZimmer } from './zimmer.js';
import { buildFriseur, SX, hedgeTrimmer, scissors, waxStrip, hairPile, cape, comb } from './friseur.js';
import { T, M, box, cyl, sphere, rng } from './tex.js';
import * as HUD from './hud.js';

const TL = await (await fetch('/f4/plan/timeline.json')).json(); const SN = TL.sentences; const DUR = TL.duration; const FPS = 30;
const E = await createEngine(); const { W, H } = E; const s = W / 1080;
await document.fonts.load('bold 60px "Comic Relief"').catch(() => {}); await document.fonts.load('40px "Noto Color Emoji"').catch(() => {}); await document.fonts.load('bold 60px Poppins').catch(() => {});
const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H; document.body.appendChild(out); const ox = out.getContext('2d');
const V = (...a) => new THREE.Vector3(...a);
const ease = k => { k = Math.max(0, Math.min(1, k)); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---------- Licht ----------
const NIGHT = { skyTop: 0x0a1028, skyHor: 0x1a2448, fog: 0x0a1028, fogD: 0.0, key: [0x9ab4ff, 0.45, [0.3, 0.9, 0.5]], hemi: [0x7a8ed0, 0x3a2a3a, 1.0], fill: 0.18, rim: [0x8ab0ff, 0.6], env: 0.35, clouds: false, stars: false, vig: 0.3, bloom: 0.32, exp: 1.12, sat: 1.18, con: 1.06 };
const DAYROOM = { skyTop: 0x3f86e8, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.0015, key: [0xfff1dc, 1.6, [-0.15, 0.85, -0.55]], hemi: [0xf2f6ff, 0xc8b49a, 1.15], fill: 0.4, rim: [0xfff0d0, 0.4], env: 0.8, clouds: true, stars: false, vig: 0.14, bloom: 0.16, exp: 1.0, sat: 1.15, con: 1.05 };
const STUDIO = { skyTop: 0x4fa3f0, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.0, key: [0xfff1dc, 2.4, [-0.3, 0.7, 0.9]], hemi: [0xeaf2ff, 0x9a8a78, 1.15], fill: 0.55, rim: [0xffffff, 0.9], env: 0.8, clouds: false, stars: false, vig: 0.08, bloom: 0.08, exp: 1.0, sat: 1.12, con: 1.05 };
const PHOTO = { skyTop: 0x5aa0f0, skyHor: 0xd8ecff, fog: 0xdcecff, fogD: 0.002, key: [0xffe8c8, 2.6, [-0.5, 0.6, 0.8]], hemi: [0xeaf2ff, 0xa89880, 1.1], fill: 0.4, rim: [0xfff0d0, 0.5], env: 0.8, clouds: true, stars: false, vig: 0.1, bloom: 0.12, exp: 1.02, sat: 1.0, con: 1.0 };
// Salon innen: warm, Sonne fällt schräg durchs Schaufenster; Straße: sonniger Vormittag
const SALON = { skyTop: 0x4f96ee, skyHor: 0xd2eaff, fog: 0xdcecff, fogD: 0.0025, key: [0xfff0d8, 2.2, [0.35, 0.75, 0.75]], hemi: [0xf4f0e8, 0xb89a7a, 1.2], fill: 0.35, rim: [0xffe6c0, 0.5], env: 0.85, clouds: true, stars: false, vig: 0.15, bloom: 0.2, exp: 1.02, sat: 1.12, con: 1.05 };
const STREET = { skyTop: 0x3f8ae8, skyHor: 0xcfe8ff, fog: 0xd8ecff, fogD: 0.004, key: [0xfff1dc, 2.7, [-0.45, 0.75, 0.55]], hemi: [0xd8ecff, 0xb8a890, 1.1], fill: 0.35, rim: [0xcfe0ff, 0.5], env: 0.8, clouds: true, stars: false, vig: 0.15, bloom: 0.16, exp: 1.0, sat: 1.12, con: 1.06 };

// ---------- Zustände ----------
const HEUTE = { ...TAG1, stink: 0, fliegen: 0, haarFett: 0.55, fettHaut: 0.6, flecken: 0.5, naegel: 0 };   // Stand nach Folge 3 (Haare wieder fettig)
const WET = { ...HEUTE, haarFett: 1 };
const TOWEL = { ...HEUTE, frisur: 'buzz', haarFett: 0 };            // Haare unterm Handtuch (Turban deckt den Kopf)
const NOBROW = { ...TOWEL, monobraue: 0 };
const NACH = { ...HEUTE, frisur: 'mittelscheitel', haarFett: 0, monobraue: 0 };
const NACH2 = { ...NACH, headset: false };
const BARBER = { ...TAG1, pickel: 0, fettHaut: 0.1, augenringe: 0, blass: 0, muede: 0, haarFett: 0, frisur: 'buzz', bart: 1, monobraue: 0, bauchhaare: 0, rueckenhaare: 0, bauch: 0.45, doppelkinn: 0.1, buckel: 0, fliegen: 0, stink: 0, zaehne: 0, naegel: 0, flecken: 0, oberteil: 'tshirt', hose: 'jeans', schuhe: 'sneaker', headset: false, brille: 'neu', hautfarbe: 0.7 };

// ---------- Welt ----------
const Z = buildZimmer(E); const F = buildFriseur(E); const FA = F.A;
const d1 = createDaniel(TAG1), dH = createDaniel(HEUTE), dW = createDaniel(WET), dT = createDaniel(TOWEL), dB = createDaniel(NOBROW), dN = createDaniel(NACH), dN2 = createDaniel(NACH2), bb = createDaniel(BARBER);
const persons = [d1, dH, dW, dT, dB, dN, dN2, bb]; persons.forEach(d => E.scene.add(d));
// Schürze für den Friseur
{ const ap = new THREE.Group(); const am = new THREE.MeshStandardMaterial({ color: 0x1e3a30, roughness: 0.6 }); ap.add(box(0.38, 0.5, 0.02, am, 0, 0.3, 0.25, 0.01)); ap.add(box(0.03, 0.2, 0.01, am, -0.1, 0.6, 0.2), box(0.03, 0.2, 0.01, am, 0.1, 0.6, 0.2)); const pk = box(0.2, 0.08, 0.015, new THREE.MeshStandardMaterial({ color: 0x2a4a3e }), 0, 0.2, 0.265); ap.add(pk); const cb = comb(); cb.scale.setScalar(0.5); cb.position.set(-0.04, 0.25, 0.275); cb.rotation.z = 1.4; ap.add(cb); bb.userData.torso.add(ap); }
// Requisiten
const hedge = hedgeTrimmer(); const sc = scissors(); const strip = waxStrip(0), stripH = waxStrip(1);
bb.userData.hands[0].add(hedge); hedge.scale.setScalar(1.5); hedge.position.set(0, -0.1, 0.05); hedge.rotation.set(-0.3, 0, 0.2);
bb.userData.hands[0].add(sc); sc.position.set(0, -0.06, 0.03); sc.rotation.set(-1.0, 0, 0);
bb.userData.hands[0].add(stripH); stripH.position.set(0, -0.08, 0.04); stripH.rotation.set(-0.2, 0, 1.2);
dT.userData.head.add(strip); strip.scale.set(1.2, 1.4, 1); strip.position.set(0, 0.24, 0.178); strip.rotation.x = -0.35;
const towelM = new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.95 });
for (const d of [dT, dB]) { const tw = new THREE.Group(); const c = sphere(0.19, towelM, 0, 0.31, -0.03, 24); c.scale.set(1.0, 0.75, 1.0); tw.add(c); const roll = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 10, 32), towelM); roll.rotation.x = Math.PI / 2 - 0.35; roll.position.set(0, 0.33, -0.02); tw.add(roll); const knot = sphere(0.06, towelM, 0, 0.42, 0.1, 12); tw.add(knot); tw.traverse(o => { if (o.isMesh) o.castShadow = true; }); d.userData.head.add(tw); }
const capeA = cape(); E.scene.add(capeA); const pile = hairPile(5); F.root.add(pile); pile.position.set(-0.9, 0, -0.75);
// fallende Strähnen
const falls = new THREE.Group(); E.scene.add(falls); { const hm = new THREE.MeshStandardMaterial({ color: 0x3a2616, roughness: 0.4 }); const r = rng(8); for (let i = 0; i < 40; i++) { const p0 = V(0, 0, 0), p1 = V((r() - 0.5) * 0.05, -0.05, (r() - 0.5) * 0.04), p2 = V((r() - 0.5) * 0.08, -0.1 - r() * 0.06, (r() - 0.5) * 0.06); const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p0, p1, p2]), 5, 0.004, 4), hm); m.userData.o = [(r() - 0.5) * 0.36, r(), (r() - 0.5) * 0.3, r() * 6]; falls.add(m); } }
// Schaum beim Waschen
const foam = new THREE.Group(); E.scene.add(foam); { const fm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }); const r = rng(3); for (let i = 0; i < 26; i++) { const b = sphere(0.025 + r() * 0.03, fm, (r() - 0.5) * 0.3, r() * 0.12, (r() - 0.5) * 0.28, 10); foam.add(b); } }
// Glitzer beim Ergebnis
const sparks = new THREE.Group(); E.scene.add(sparks); { const sm = new THREE.MeshBasicMaterial({ color: 0xfff6c0 }); for (let i = 0; i < 14; i++) { const st = new THREE.Group(); st.add(box(0.06, 0.012, 0.012, sm), box(0.012, 0.06, 0.012, sm)); st.userData.o = [Math.cos(i * 2.4) * 0.3, (i % 5) * 0.08 - 0.1, Math.sin(i * 2.4) * 0.12 + 0.15, i * 0.37]; sparks.add(st); } }
// Abstimmung (x = −300): HAUT vs BRILLE
function voteSet(x, st, propL, propR) { const g = new THREE.Group(); g.position.set(x, 0, 0); E.scene.add(g);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(HUD.voteBackground(['#e0702f', '#2f6fe0'])), toneMapped: false })); bg.material.map.colorSpace = THREE.SRGBColorSpace; bg.position.set(0, 1.1, -1.2); g.add(bg);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.ShadowMaterial({ opacity: 0.35 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const L = createDaniel(st), R = createDaniel(st); g.add(L, R); L.position.set(-0.5, 0, 0); R.position.set(0.5, 0, 0); L.rotation.y = 0.18; R.rotation.y = -0.18; L.userData.setFace('angst'); R.userData.setFace('grin'); pose(L, { hold: true }); pose(R, { hold: true });
  L.userData.hands[0].add(propL); R.userData.hands[0].add(propR); return { g, L, R }; }
const tube = new THREE.Group(); { tube.add(box(0.05, 0.16, 0.022, M({ color: 0xf4f4f0, roughness: 0.4 }), 0, 0, 0, 0.008)); tube.add(cyl(0.012, 0.012, 0.025, M({ color: 0x3ac0e8 }), 0, 0.09, 0, 10)); tube.add(box(0.052, 0.04, 0.024, M({ color: 0x3ac0e8 }), 0, -0.02, 0)); } tube.position.set(0, -0.06, 0.04);
const glassesP = new THREE.Group(); { const fm = M({ color: 0x1a1a1a, roughness: 0.35 }); for (const sx of [-1, 1]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.006, 8, 22), fm); ring.position.x = sx * 0.042; glassesP.add(ring); } glassesP.add(box(0.02, 0.006, 0.006, fm, 0, 0.01, 0)); } glassesP.position.set(0, -0.07, 0.05); glassesP.rotation.x = -0.3;
const VS = voteSet(-300, NACH2, tube, glassesP);

// ---------- Helfer ----------
function hideAll() { persons.forEach(d => { d.visible = false; d.position.set(0, -50, 0); }); hedge.visible = sc.visible = stripH.visible = strip.visible = false; capeA.visible = false; falls.visible = false; foam.visible = false; sparks.visible = false; pile.visible = false; FA.stream.visible = false; F.flyBirds(0, 0); FA.door.rotation.y = 0; [dN, dH].forEach(d => { if (d.userData.headsetG) d.userData.headsetG.position.set(0, 0, 0); }); }
function place(d, p, ry = 0, ps = {}, face = 'neutral', t = 0) { d.visible = true; d.position.set(...p); d.rotation.set(0, ry, 0); d.userData.setFace(face); pose(d, ps); d.userData.update(t); d.updateMatrixWorld(true); return d; }
function proj(v) { const p = v.clone().project(E.cam); if (p.z > 1) return null; return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
const wpos = (o, l = [0, 0, 0]) => { o.updateMatrixWorld(true); return o.localToWorld(V(...l)); };
const L3 = (a, b, k) => V(...a).lerp(V(...b), ease(k));
const cam = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => ({ pos: L3(p0, p1, k), target: L3(t0, t1, k), fov, shadow });
const camS = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => cam([SX + p0[0], p0[1], p0[2]], [SX + p1[0], p1[1], p1[2]], [SX + t0[0], t0[1], t0[2]], [SX + t1[0], t1[1], t1[2]], k, fov, shadow);
let zState = ''; function room(st) { const full = { muell: 1, schimmel: 1, rollladen: 0, kakerlake: true, licht: 'nacht', bettAlt: 1, ...st }; const key = JSON.stringify(full); if (key !== zState) { Z.set(full); zState = key; } }
const S = i => SN[i].start; const Wt = (word, n = 0) => { let c = 0; for (const se of SN) for (const w of se.words) if (w.w.toLowerCase().replace(/[^a-zäöüß-]/g, '') === word) { if (c === n) return w.start; c++; } return 0; };
const since = (t, t0, d = 0.25) => clamp((t - t0) / d);
const head = (d, y = 0.17) => wpos(d.userData.head, [0, y, 0]);
const ROACH0 = { p: V(-1.0, 0.32, 0.5), ry: 0.7 }; const PIL = V(-1.68, 0.66, -1.62);
function roachAt(p, ry) { Z.roach.position.copy(p); Z.roach.rotation.y = ry; }
let snap = null; { const dY = createDaniel({ ...TAG1, bauch: 0, frisur: 'mittelscheitel', oberteil: 'tshirt', pickel: 0.15, augenringe: 0, muede: 0.1, monobraue: 0.4, headset: false, haarFett: 0, fettHaut: 0, stink: 0, fliegen: 0, naegel: 0, flecken: 0, doppelkinn: 0, buckel: 0, bart: 0 }); E.scene.add(dY);
  const ph = new THREE.Group(); ph.position.set(60, 0, 0); E.scene.add(ph); const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), M({ map: T.bricks(0xa8503a, 4, 3) })); wall.position.set(0, 2.5, -1.2); ph.add(wall); const gr = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), M({ map: T.gravel(0x9a948a, 4) })); gr.rotation.x = -Math.PI / 2; ph.add(gr);
  const hat = new THREE.Group(); hat.add(box(0.36, 0.02, 0.36, M({ color: 0x15151a, roughness: 0.6 }), 0, 0, 0), cyl(0.15, 0.15, 0.08, M({ color: 0x15151a }), 0, -0.04, 0, 20), cyl(0.006, 0.006, 0.14, M({ color: 0xf0c02a }), 0.16, -0.06, 0.1, 6)); hat.rotation.set(-0.15, 0.6, 0.08); hat.position.set(0, 0.35, 0); dY.userData.head.add(hat);
  persons.forEach(d => d.visible = false); Z.root.visible = false; place(dY, [60, 0, 0], 0.15, { present: true }, 'grin'); const m = E.setMode('inside', PHOTO); E.render({ pos: V(60.1, 1.62, 2.6), target: V(60.05, 1.6, 0), fov: 40, shadow: 4 }, m);
  snap = document.createElement('canvas'); snap.width = W; snap.height = H; snap.getContext('2d').drawImage(E.renderer.domElement, 0, 0); dY.visible = false; Z.root.visible = true; }
function karo(x) { x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(90,130,200,0.35)'; x.lineWidth = 2 * s; for (let i = 0; i < W; i += 36 * s) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j < H; j += 36 * s) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); } }
const tag1 = (t) => x => HUD.badge(x, s, 'TAG 1', since(t, 0, 0.2), HUD.COL.rot);
const shake = (t, t0, amp = 0.04) => { const e = Math.max(0, 1 - (t - t0) / 0.6); return e > 0 && t >= t0 ? V(Math.sin(t * 61) * amp * e, Math.sin(t * 47 + 1) * amp * e, 0) : V(0, 0, 0); };

// Salon-Positionen (lokal)
const CH = FA.stations[0];                 // Stuhl A (x = −0.9)
const SEAT = [CH, 0, -1.2];                // Daniel sitzt, Blick nach +z (zum Schaufenster)
const sitPS = { sit: true, seatH: 0.56 };
const capeOn = (d) => { capeA.visible = true; capeA.position.copy(head(d, -0.05)).add(V(0, -0.02, 0.0)); };
function sitA(d, face, t, ps = {}) { place(d, [SX + SEAT[0], 0, SEAT[2]], 0, { ...sitPS, ...ps }, face, t); d.userData.arms.forEach((a, i) => { a.rotation.set(-0.5, 0, (i ? -1 : 1) * 0.35); d.userData.elbows[i].rotation.set(-0.9, 0, 0); }); return d; }
function barberAt(p, ry, face, t, ps = { hold: true }) { return place(bb, [SX + p[0], 0, p[2]], ry, ps, face, t); }
// Waschplatz: Weltpunkte
const washW = (l) => wpos(FA.wash, l);
function washPose(d, face, t) { const p = washW([0, 0, 0.36]); place(d, [p.x, 0, p.z], -Math.PI / 2, { sit: true, seatH: 0.56, lean: -0.95 }, face, t); d.userData.head.rotation.x = -0.35; d.userData.arms.forEach((a, i) => { a.rotation.set(-0.3, 0, (i ? -1 : 1) * 0.3); d.userData.elbows[i].rotation.set(-0.5, 0, 0); }); d.updateMatrixWorld(true); return d; }

// ---------- Shots ----------
const SH = [];
const ROOMSTAND = [0.15, 0, 0.35];
const CLEAN = () => room({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht: 'tag' });
// 0–4 Hook: Tag-1-Daniel im alten Zimmer
SH[0] = [(k, t) => { hideAll(); room({}); roachAt(ROACH0.p, ROACH0.ry); place(d1, ROOMSTAND, -0.2, {}, 'neutral', t); return { c: cam([-0.1, 1.15, 3.4], [-0.05, 1.15, 2.9], [0.12, 1.0, 0.3], [0.12, 1.05, 0.3], k, 50, 5), mode: NIGHT, draw: tag1(t) }; }];
SH[1] = [(k, t) => { hideAll(); room({}); place(d1, ROOMSTAND, 0.5, {}, 'smug', t); return { c: cam([1.2, 1.25, 2.0], [1.1, 1.2, 1.85], [0.15, 1.05, 0.35], [0.15, 1.05, 0.35], k, 46, 4), mode: NIGHT, draw: x => { tag1(t)(x); HUD.arrowLabel(x, s, 'STINKT', proj(V(0.55, 1.2, 0.45)), [760, 560], since(t, Wt('stinkt'), 0.25)); } }; },
  (k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, -0.25, {}, 'neutral', t); const h = head(d, 0.2); const fly = d.userData.fx.userData.flies[1]; return { c: cam([h.x - 0.25, h.y + 0.1, h.z + 1.4], [h.x - 0.2, h.y + 0.08, h.z + 1.2], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: NIGHT, draw: x => { tag1(t)(x); HUD.arrowLabel(x, s, 'UNTERMIETER', proj(wpos(fly)), [300, 560], since(t, Wt('fliegen'), 0.25)); } }; }];
SH[2] = [(k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x - 0.2, h.y, h.z + 1.5], [h.x - 0.15, h.y, h.z + 1.25], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: x => HUD.trainPanel(x, s, 11, clamp((t - S(2) + 0.05) / 1.9), { y: 420 }) }; }];
SH[3] = [(k, t) => { hideAll(); return { c: { pos: V(60.1, 1.62, 2.6), target: V(60.05, 1.6, 0), fov: 40, shadow: 3 }, mode: PHOTO, draw: x => { karo(x); HUD.polaroid(x, s, W, H, snap, 'dani abi 2018 :)', since(t, S(3) - 0.05, 0.4), { y: 860, rot: -0.06 + 0.03 * k }); } }; }];
SH[4] = [(k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.9], [h.x, h.y - 0.02, h.z + 1.15], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: NIGHT }; }];
// 5 Inzwischen geduscht + Zimmer sauber – aktueller Stand, Badge TAG 4
const tag4 = (t) => x => HUD.badge(x, s, 'TAG 4', since(t, S(5), 0.2), HUD.COL.gruen);
SH[5] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dH, ROOMSTAND, -0.1, { present: true }, 'smug', t); return { c: cam([0.3, 1.25, 2.9], [0.2, 1.2, 2.6], [0.12, 1.0, 0.3], [0.12, 1.0, 0.3], k, 50, 5), mode: DAYROOM, draw: x => { tag4(t)(x); HUD.arrowLabel(x, s, 'GEDUSCHT ✓', proj(head(dH, 0.0)), [300, 520], since(t, Wt('geduscht'), 0.25)); } }; },
  (k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); return { c: cam([0.55, 1.75, 1.9], [0.45, 1.8, 1.75], [-0.75, 0.75, -1.3], [-0.75, 0.75, -1.3], k, 64, 6), mode: DAYROOM, draw: x => { tag4(t)(x); HUD.arrowLabel(x, s, 'SAUBER ✓', proj(V(-0.8, 0.5, -0.8)), [540, 560], since(t, Wt('sauber'), 0.25)); } }; }];
// 6 Ihr habt kommentiert: / 7 Haare. – Kommentar-Karte
const KOMM = (t, k0) => x => { x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, 0, W, H); HUD.comment(x, s, W, H, 'jonas.tsx', 'HAARE!! der hat ne frisur wie ein nasser wischmopp 😭', since(t, k0, 0.35), { y: 520, tag: '· Folge 2', likes: '1.873', antwort: true }); };
SH[6] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dH, [-0.3, 0, -0.2], 0.5, {}, 'neutral', t); return { c: cam([0.55, 1.75, 1.9], [0.5, 1.78, 1.82], [-0.55, 0.8, -1.0], [-0.55, 0.8, -1.0], k, 64, 6), mode: DAYROOM, draw: KOMM(t, S(6)) }; }];
SH[7] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dH, [-0.3, 0, -0.2], 0.5, {}, 'smug', t); return { c: cam([0.5, 1.78, 1.82], [0.45, 1.8, 1.75], [-0.55, 0.8, -1.0], [-0.55, 0.8, -1.0], k, 64, 6), mode: DAYROOM, draw: KOMM(t, S(6)) }; }];
// 8 Also gut.
SH[8] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, -0.15, { present: true }, 'smug', t); const h = head(d); return { c: cam([h.x + 0.2, h.y - 0.1, h.z + 1.6], [h.x + 0.15, h.y - 0.1, h.z + 1.45], [h.x, h.y - 0.25, h.z], [h.x, h.y - 0.25, h.z], k, 46, 3), mode: DAYROOM }; }];
// 9 Probleme – Kopf seitlich
SH[9] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, 0.6, {}, 'neutral', t); const h = head(d, 0.12); return { c: cam([h.x + 1.1, h.y + 0.15, h.z + 0.6], [h.x + 0.8, h.y + 0.1, h.z + 0.45], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 42, 3), mode: DAYROOM }; }];
// 10 Seit zwei Jahren nicht geschnitten – Hinterkopf
SH[10] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, Math.PI - 0.3, {}, 'neutral', t); const h = head(d, 0.1); return { c: cam([h.x - 0.2, h.y + 0.1, h.z - 0.9], [h.x - 0.15, h.y + 0.05, h.z - 0.75], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 44, 3), mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, '2 JAHRE', proj(head(d, 0.0).add(V(0, 0, 0.0))), [540, 560], since(t, Wt('jahren'), 0.25)) }; }];
// 11 Trotz Dusche fettig – Oberkopf glänzt
SH[11] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, 0.2, {}, 'smug', t); const h = head(d, 0.3); return { c: cam([h.x + 0.25, h.y + 0.45, h.z + 0.75], [h.x + 0.2, h.y + 0.38, h.z + 0.62], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, 'GLÄNZT', proj(head(d, 0.34)), [760, 520], since(t, Wt('fettig'), 0.25)) }; }];
// 12 Augenbraue, die einfach durchgeht – Gesicht nah
SH[12] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d, 0.23); return { c: cam([h.x + 0.05, h.y, h.z + 0.75], [h.x + 0.03, h.y, h.z + 0.55], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 40, 2), mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, 'MONOBRAUE', proj(wpos(d.userData.head, [0, 0.232, 0.16])), [540, 520], since(t, Wt('augenbraue'), 0.25)) }; }];
// 13 Verbesserung Nummer eins: – Straße, Daniel läuft zum Salon
SH[13] = [(k, t) => { hideAll(); place(dH, [SX - 4.2 + 1.6 * k, 0.12, 3.5], Math.PI / 2 - 0.35, { walk: t * 7, amp: 0.45 }, 'neutral', t); return { c: camS([-1.6, 1.45, 6.6], [-1.6, 1.45, 6.3], [-3.6, 1.5, 2.8], [-2.4, 1.5, 2.8], k, 50, 7), mode: STREET }; }];
// 14 Ab zum Friseur. – Tür, Glöckchen
SH[14] = [(k, t) => { hideAll(); FA.door.rotation.y = -1.1 * ease(clamp(k * 1.5)); place(dH, [SX - 1.8 + 1.6 * k, 0.12, 3.0 - 0.3 * k], Math.PI / 2 - 0.4 * k, { walk: t * 7, amp: 0.4 }, 'smug', t); return { c: camS([1.6, 1.5, 6.2], [1.4, 1.5, 6.0], [-0.3, 1.5, 2.3], [-0.2, 1.5, 2.3], k, 46, 6), mode: STREET }; }];
// 15 Der Friseur sieht ihn … holt die Heckenschere.
SH[15] = [(k, t) => { hideAll(); const b = barberAt([0.3, 0, 0.6], 0.0, 'shock', t, {}); const h = head(b); return { c: cam([h.x + 0.1, h.y - 0.05, h.z + 1.2], [h.x + 0.08, h.y - 0.05, h.z + 0.95], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.08, h.z], k, 44, 3), mode: SALON }; },
  (k, t) => { hideAll(); hedge.visible = true; const b = barberAt([0.3, 0, 0.6], 0.15, 'grin', t, { hold: true }); b.userData.arms[0].rotation.set(-1.4 - 0.2 * Math.sin(t * 9), 0, 0.3); b.updateMatrixWorld(true); const h = head(b, -0.25); return { c: cam([h.x - 0.2, h.y + 0.1, h.z + 1.45], [h.x - 0.15, h.y + 0.1, h.z + 1.3], [h.x + 0.12, h.y + 0.05, h.z], [h.x + 0.12, h.y + 0.05, h.z], k, 56, 4), mode: SALON, draw: x => HUD.fixStamp(x, s, W, H, 'FRISEUR', clamp((t - Wt('heckenschere') - 0.25) / 1.0)) }; }];
// 16 Verbesserung Nummer zwei: / 17 Waschen. / 18 Dreimal. / 19 Wasser klar
SH[16] = [(k, t) => { hideAll(); F.setWater(1); const d = washPose(dW, 'angst', t); FA.stream.visible = true; barberAt([2.15, 0, -0.45], 0.1, 'neutral', t, { hold: true }); const wp = washW([0, 0.9, -0.1]); return { c: cam([wp.x - 0.55, 1.55, wp.z + 2.2], [wp.x - 0.5, 1.5, wp.z + 1.95], [wp.x - 0.25, 0.85, wp.z], [wp.x - 0.25, 0.85, wp.z], k, 50, 4), mode: SALON }; }];
const washClose = (dirt, lab, t0) => (k, t) => { hideAll(); F.setWater(dirt); const d = washPose(dW, 'angst', t); FA.stream.visible = true; foam.visible = dirt > 0.3; foam.position.copy(head(d, 0.2)); foam.children.forEach((b, i) => b.position.y = (i % 6) * 0.02 + Math.sin(t * 6 + i) * 0.01); const wp = washW([0, 0.92, -0.28]); return { c: cam([wp.x - 0.15, wp.y + 1.35, wp.z + 0.55], [wp.x - 0.12, wp.y + 1.2, wp.z + 0.5], [wp.x - 0.08, wp.y, wp.z], [wp.x - 0.08, wp.y, wp.z], k, 44, 3), mode: SALON, draw: lab ? x => HUD.arrowLabel(x, s, lab, proj(wp), [540, 560], since(t, t0, 0.2)) : null }; };
SH[17] = [washClose(1, 'WASCHGANG 1', S(17))];
SH[18] = [washClose(0.75, 'WASCHGANG 2', S(18)), washClose(0.45, 'WASCHGANG 3', S(18) + (S(19) - S(18)) / 2)];
SH[19] = [(k, t) => { hideAll(); F.setWater(0.02); const wp = washW([0, 0.92, -0.28]); washPose(dN, 'grin', t); dN.visible = false; return { c: cam([wp.x - 0.2, wp.y + 1.05, wp.z + 0.5], [wp.x - 0.18, wp.y + 0.95, wp.z + 0.45], [wp.x, wp.y, wp.z], [wp.x, wp.y, wp.z], k, 42, 2), mode: SALON, draw: x => HUD.arrowLabel(x, s, 'ENDLICH KLAR', proj(wp), [540, 560], since(t, Wt('klar'), 0.25)) }; }];
// 20 Dann wird geschnitten. – Stuhl A, Umhang, Strähnen fallen
SH[20] = [(k, t) => { hideAll(); const d = sitA(dW, 'angst', t); capeOn(d); sc.visible = true; const b = barberAt([CH + 0.5, 0, -0.95], -Math.PI / 2 - 0.3, 'neutral', t); b.userData.arms[0].rotation.set(-1.9, 0.3 * Math.sin(t * 14), 0.4); b.updateMatrixWorld(true);
  falls.visible = true; const hp = head(d, 0.25); falls.children.forEach(m => { const [ox, ph, oz, sp] = m.userData.o; const f = (t * 0.8 + ph) % 1; m.position.set(hp.x + ox * (0.6 + f * 0.6), hp.y - f * 1.3, hp.z + oz); m.rotation.set(f * sp, f * 2, 0); });
  return { c: camS([CH + 0.15, 1.5, 0.9], [CH + 0.1, 1.45, 0.65], [CH, 1.15, -1.2], [CH, 1.1, -1.2], k, 46, 4), mode: SALON }; }];
// 21 Haarhaufen: zwei Chips + USB-Stick
SH[21] = [(k, t) => { hideAll(); pile.visible = true; const p = wpos(pile); return { c: cam([p.x + 0.55, 0.65, p.z + 0.7], [p.x + 0.45, 0.55, p.z + 0.58], [p.x, 0.05, p.z], [p.x, 0.05, p.z], k, 44, 3), mode: SALON, draw: x => HUD.arrowLabel(x, s, '2 CHIPS', proj(wpos(pile.userData.chips[0])), [300, 560], since(t, Wt('chips'), 0.25)) }; },
  (k, t) => { hideAll(); pile.visible = true; const p = wpos(pile.userData.usb); return { c: cam([p.x + 0.3, 0.35, p.z + 0.4], [p.x + 0.25, 0.3, p.z + 0.33], [p.x, 0.06, p.z], [p.x, 0.06, p.z], k, 40, 2), mode: SALON, draw: x => { HUD.arrowLabel(x, s, 'USB-STICK', proj(p), [700, 560], since(t, Wt('usb-stick'), 0.25)); HUD.fixStamp(x, s, W, H, 'WASCHEN + SCHNITT', clamp((t - Wt('usb-stick') - 0.45) / 1.0)); } }; }];
// 22 Verbesserung Nummer drei: – Handtuch-Turban, Friseur mit Streifen
SH[22] = [(k, t) => { hideAll(); const d = sitA(dT, 'neutral', t); capeOn(d); stripH.visible = true; barberAt([CH + 0.55, 0, -0.9], -Math.PI / 2 - 0.4, 'smug', t); return { c: camS([CH + 0.9, 1.45, 0.6], [CH + 0.8, 1.42, 0.45], [CH + 0.15, 1.1, -1.15], [CH + 0.15, 1.1, -1.15], k, 48, 4), mode: SALON }; }];
// 23 Die Monobraue muss weg. – Nah aufs Gesicht
SH[23] = [(k, t) => { hideAll(); const d = sitA(dT, 'angst', t); capeOn(d); const h = head(d, 0.18); return { c: cam([h.x + 0.04, h.y + 0.02, h.z + 1.0], [h.x + 0.03, h.y + 0.02, h.z + 0.8], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 40, 2), mode: SALON, draw: x => HUD.arrowLabel(x, s, 'MUSS WEG', proj(wpos(d.userData.head, [0, 0.232, 0.16])), [540, 520], since(t, Wt('monobraue'), 0.25)) }; }];
// 24 Ein Wachsstreifen. – Streifen drauf
SH[24] = [(k, t) => { hideAll(); const d = sitA(dT, 'angst', t); capeOn(d); strip.visible = true; const h = head(d, 0.18); return { c: cam([h.x + 0.3, h.y + 0.05, h.z + 0.9], [h.x + 0.25, h.y + 0.04, h.z + 0.75], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 40, 2), mode: SALON }; }];
// 25 Ein Ruck. – abgerissen, Wackler
SH[25] = [(k, t) => { hideAll(); const d = sitA(dB, 'shock', t); capeOn(d); stripH.visible = true; const b = barberAt([CH + 0.45, 0, -0.85], -Math.PI / 2 - 0.5, 'grin', t); b.userData.arms[0].rotation.set(-1.2 - 0.9 * ease(k * 3), 0, 0.5); b.updateMatrixWorld(true); const h = head(d, 0.2); const sk = shake(t, S(25) + 0.05, 0.03);
  return { c: { pos: V(h.x - 0.4, h.y + 0.08, h.z + 1.05).add(sk), target: V(h.x + 0.12, h.y + 0.02, h.z).add(sk), fov: 50, shadow: 3 }, mode: SALON }; }];
// 26 Die ganze Straße hört ihn schreien. – Straße, Vögel fliegen auf
SH[26] = [(k, t) => { hideAll(); F.flyBirds(clamp((t - S(26)) / 1.4), t); const sk = shake(t, S(26), 0.12); return { c: { pos: V(SX + 1.2, 1.4, 13.5).add(sk), target: V(SX + 0.2, 5.2, 2.2).add(sk), fov: 56, shadow: 16 }, mode: STREET, draw: x => HUD.fixStamp(x, s, W, H, 'MONOBRAUE', clamp((t - S(26) - 0.7) / 1.0)) }; }];
// 27 Das Ergebnis: / 28 Mittelscheitel. – Enthüllung mit Glitzer
const glitter = (d, t) => { sparks.visible = true; const h = head(d, 0.2); sparks.position.copy(h); sparks.children.forEach(st => { const [ox, oy, oz, ph] = st.userData.o; const f = (t * 0.7 + ph) % 1; st.position.set(ox * (1 + f * 0.3), oy + f * 0.2, oz); st.scale.setScalar(Math.sin(f * Math.PI) * 1.2); st.rotation.z = f * 3; }); };
SH[27] = [(k, t) => { hideAll(); const d = sitA(dN, 'smug', t); capeOn(d); return { c: camS([CH + 0.05, 1.35, 1.2], [CH + 0.03, 1.3, 0.6], [CH, 1.25, -1.2], [CH, 1.3, -1.2], k, 44, 4), mode: SALON }; }];
SH[28] = [(k, t) => { hideAll(); const d = sitA(dN, 'grin', t); capeOn(d); glitter(d, t); const h = head(d, 0.2); return { c: cam([h.x + 0.1, h.y + 0.05, h.z + 0.85], [h.x + 0.08, h.y + 0.03, h.z + 0.7], [h.x, h.y - 0.03, h.z], [h.x, h.y - 0.03, h.z], k, 42, 2), mode: SALON, draw: x => HUD.arrowLabel(x, s, 'MITTELSCHEITEL', proj(head(d, 0.36)), [540, 480], since(t, S(28), 0.25)) }; }];
// 29 Daniel erkennt sich selbst nicht. – Blick aus dem Spiegel
SH[29] = [(k, t) => { hideAll(); const d = sitA(dN, 'shock', t); capeOn(d); const h = head(d, 0.18);
  return { c: cam([h.x - 0.05, h.y + 0.02, h.z + 0.85], [h.x - 0.04, h.y + 0.01, h.z + 0.7], [h.x, h.y - 0.03, h.z], [h.x, h.y - 0.03, h.z], k, 42, 2), mode: SALON, draw: x => HUD.arrowLabel(x, s, 'WER IST DAS?', proj(head(d, 0.4)), [540, 480], since(t, Wt('erkennt'), 0.25)) }; }];
// 30 Aber dann: / 31 Headset rutscht runter
SH[30] = [(k, t) => { hideAll(); const d = place(dN, [SX + 0.6, 0, 0.6], 0.1, {}, 'grin', t); const h = head(d, 0.15); return { c: cam([h.x + 0.1, h.y, h.z + 1.0], [h.x + 0.08, h.y, h.z + 0.85], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: SALON }; }];
SH[31] = [(k, t) => { hideAll(); const d = place(dN, [SX + 0.6, 0, 0.6], 0.1, {}, k > 0.45 ? 'shock' : 'grin', t); const sl = ease(clamp((t - Wt('rutscht')) / 0.45)); d.userData.headsetG.position.set(0, -0.17 * sl, 0.01 * sl); const h = head(d, 0.12);
  return { c: cam([h.x + 0.12, h.y + 0.02, h.z + 0.95], [h.x + 0.1, h.y + 0.02, h.z + 0.8], [h.x, h.y - 0.04, h.z], [h.x, h.y - 0.04, h.z], k, 42, 3), mode: SALON, draw: x => HUD.arrowLabel(x, s, 'KEIN HALT MEHR', proj(head(d, 0.3)), [540, 480], since(t, Wt('headset'), 0.25)) }; }];
// 32–34 Stand nach Tag 4 – vor dem Salon, Regler 22 → 28
const meter = t => x => HUD.chadMeter(x, s, 22, 28, clamp((t - S(32)) / 2.6), { y: 520, titel: 'STAND NACH TAG 4' });
SH[32] = [(k, t) => { hideAll(); place(dN2, [SX + 0.9, 0.12, 3.2], 0.05, { present: true }, 'grin', t); return { c: camS([1.0, 1.25, 7.0], [1.0, 1.25, 6.7], [0.8, 1.35, 3.0], [0.8, 1.35, 3.0], k, 46, 6), mode: STREET, draw: meter(t) }; }];
SH[33] = [(k, t) => { hideAll(); const d = place(dN2, [SX + 0.9, 0.12, 3.2], 0.05, {}, 'grin', t); glitter(d, t); const h = head(d, 0.15); return { c: cam([h.x + 0.15, h.y - 0.1, h.z + 1.8], [h.x + 0.12, h.y - 0.1, h.z + 1.6], [h.x, h.y + 0.08, h.z], [h.x, h.y + 0.08, h.z], k, 44, 3), mode: STREET, draw: meter(t) }; }];
SH[34] = [(k, t) => { hideAll(); place(dN2, [SX + 0.9, 0.12, 3.2], 0.05, {}, 'smug', t); return { c: camS([0.95, 0.9, 5.4], [0.95, 0.95, 5.1], [0.9, 0.75, 3.2], [0.9, 0.8, 3.2], k, 50, 5), mode: STREET, draw: x => { meter(t)(x); HUD.arrowLabel(x, s, 'NOCH NICHT', proj(V(SX + 0.9, 0.9, 3.35)), [540, 1300], since(t, Wt('rest'), 0.25)); } }; }];
// 35 Und jetzt ihr: – Blick in die Kamera
SH[35] = [(k, t) => { hideAll(); const d = place(dN2, [SX + 0.9, 0.12, 3.2], 0.0, {}, 'grin', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.9], [h.x, h.y - 0.02, h.z + 1.15], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: STREET }; }];
// 36 Haut oder Brille? / 37 Kommentiert ein Wort.
const VOPTS = [{ wort: 'HAUT', zeile: 'Mehr Pickel als Discord-Freunde.' }, { wort: 'BRILLE', zeile: 'Gläser dick wie Flaschenböden.' }];
const v = (k, t, p0, p1) => { hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i)); return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: STUDIO, draw: x => HUD.voteOverlay(x, s, W, H, VOPTS, { t }) }; };
SH[36] = [(k, t) => v(k, t, [-300, 1.0, 8.4], [-300, 1.0, 7.8])];
SH[37] = [(k, t) => v(k, t, [-300, 1.0, 7.8], [-300, 1.0, 7.4])];

// ---------- Untertitel ----------
const NUM = { elf: '11', zwei: '2', eins: '1', drei: '3', vier: '4' };
const KEY = { daniel: 'gelb', stinkt: 'rot', fliegen: 'rot', problem: 'rot', '11': 'gelb', 'discord-freundin': 'lila', lea: 'pink', wirklich: 'rot', helfen: 'gruen', geduscht: 'gruen', sauber: 'gruen', kommentiert: 'gelb', haare: 'gelb', probleme: 'rot', '2': 'rot', jahren: 'rot', geschnitten: 'rot', fettig: 'rot', augenbraue: 'rot', durchgeht: 'rot', verbesserung: 'gelb', '1': 'gruen', '3': 'gruen', friseur: 'gruen', heckenschere: 'rot', waschen: 'blau', dreimal: 'blau', klar: 'blau', chips: 'gelb', 'usb-stick': 'gelb', monobraue: 'rot', weg: 'gruen', wachsstreifen: 'gelb', ruck: 'rot', schreien: 'rot', 'straße': 'gelb', ergebnis: 'gelb', mittelscheitel: 'gruen', selbst: 'gelb', headset: 'rot', runter: 'rot', '4': 'gelb', sitzen: 'gruen', rest: 'rot', haut: 'gelb', brille: 'gelb', wort: 'gelb' };
const CAPS = [];
SN.forEach((se, si) => { const ws = se.words; let g = [];
  const flush = (endT) => { if (!g.length) return; CAPS.push({ t0: g[0].start, t1: endT, si, words: g.map(w => { let raw = w.w.toLowerCase(); const core = raw.replace(/[^a-zäöüß0-9-]/g, ''); const disp = NUM[core] ? raw.replace(core, NUM[core]) : raw; const key = NUM[core] || core; return [disp, KEY[key] || 0]; }) }); g = []; };
  ws.forEach((w) => { if (g.length && (g.length >= 3 || /[,.:?!]$/.test(g[g.length - 1].w) || w.w.length > 13)) flush(w.start); g.push(w); });
  flush(si + 1 < SN.length ? Math.min(se.end + 0.35, SN[si + 1].start) : DUR); });
const CAPY = { 6: 0.8, 7: 0.8, 32: 0.68, 33: 0.68, 34: 0.68, 36: 0.62, 37: 0.62 };

// ---------- Frame ----------
function shotAt(t) { for (let i = 0; i < SN.length; i++) { const a = i === 0 ? 0 : S(i) - 0.04, b = i + 1 < SN.length ? S(i + 1) - 0.04 : DUR + 1; if (t >= a && t < b) { const n = SH[i].length; const j = Math.min(n - 1, Math.floor((t - a) / (b - a) * n)); const sa = a + (b - a) * j / n, sb = a + (b - a) * (j + 1) / n; return { i, j, k: (t - sa) / (sb - sa) }; } } return { i: SN.length - 1, j: 0, k: 1 }; }
window.renderFrame = (n) => { const t = n / FPS; const { i, j, k } = shotAt(t); roachAt(ROACH0.p, ROACH0.ry); F.pole(t); const r = SH[i][j](clamp(k), t);
  const m = E.setMode('inside', r.mode); E.render(r.c, m); E.cam.updateMatrixWorld(); ox.clearRect(0, 0, W, H); ox.drawImage(E.renderer.domElement, 0, 0); if (r.draw) r.draw(ox);
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (c) HUD.captionSoft(ox, s, W, H, c.words, t - c.t0, CAPY[c.si] ?? 0.64);
  return { i, j }; };
window.FRAMES = Math.round(DUR * FPS);
window.VIEWS = []; SN.forEach((se, i) => { const a = i === 0 ? 0 : S(i) - 0.04, b = i + 1 < SN.length ? S(i + 1) - 0.04 : DUR; SH[i].forEach((_, j) => { const tm = a + (b - a) * (j + 0.6) / SH[i].length; window.VIEWS.push({ name: `s${String(i).padStart(2, '0')}_${j}`, t: tm }); }); });
window.renderView = async (q) => { window.renderFrame(Math.round(window.VIEWS[q].t * FPS)); };
window.ready = true;
