// Folge 3 „Tag 3 von 14“ – Aufräumen (Rollladen, Müll, Schimmel/Bett), Hook mit Tag-1-Daniel, Kommentar-Einblendung. Timing aus f3/plan/timeline.json
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { createDaniel, pose, TAG1, GEPFLEGT } from './daniel.js';
import { buildZimmer, cockroach } from './zimmer.js';
import { T, M, box, cyl, sphere, rng } from './tex.js';
import * as HUD from './hud.js';

const TL = await (await fetch('/f3/plan/timeline.json')).json(); const SN = TL.sentences; const DUR = TL.duration; const FPS = 30;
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

// ---------- Zustände ----------
const HEUTE = { ...TAG1, stink: 0, fliegen: 0, haarFett: 0.35, fettHaut: 0.6, flecken: 0.5, naegel: 0 }; // Stand nach Folge 2
const RUECKEN = { ...HEUTE, oberteil: 'nackt', schuhe: 'latschen' };

// ---------- Welt ----------
const Z = buildZimmer(E);
const d1 = createDaniel(TAG1), dH = createDaniel(HEUTE), dR = createDaniel(RUECKEN); [d1, dH, dR].forEach(d => E.scene.add(d));
const YOUNG = { ...GEPFLEGT, bauch: 0, frisur: 'mittelscheitel', oberteil: 'tshirt', brille: 'alt', pickel: 0.15, augenringe: 0, muede: 0.1, monobraue: 0.4, headset: false };
const dY = createDaniel(YOUNG); E.scene.add(dY);
const photo = new THREE.Group(); photo.position.set(60, 0, 0); E.scene.add(photo);
{ const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), M({ map: T.bricks(0xa8503a, 4, 3) })); wall.position.set(0, 2.5, -1.2); photo.add(wall); const gr = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), M({ map: T.gravel(0x9a948a, 4) })); gr.rotation.x = -Math.PI / 2; photo.add(gr); }
{ const hat = new THREE.Group(); hat.add(box(0.36, 0.02, 0.36, M({ color: 0x15151a, roughness: 0.6 }), 0, 0, 0), cyl(0.15, 0.15, 0.08, M({ color: 0x15151a }), 0, -0.04, 0, 20), cyl(0.006, 0.006, 0.14, M({ color: 0xf0c02a }), 0.16, -0.06, 0.1, 6)); hat.rotation.set(-0.15, 0.6, 0.08); hat.position.set(0, 0.35, 0); dY.userData.head.add(hat); }
// Requisiten
const bagM = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.25, metalness: 0.1 });
const mkBag = () => { const g = new THREE.Group(); const b = sphere(0.2, bagM, 0, 0.22, 0, 16); b.scale.set(1, 1.15, 0.95); g.add(b, cyl(0.02, 0.05, 0.08, bagM, 0, 0.47, 0, 8)); for (const sx of [-1, 1]) { const e = sphere(0.03, bagM, sx * 0.03, 0.52, 0, 8); e.scale.set(0.6, 1.4, 0.6); g.add(e); } g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
const bags = []; for (let i = 0; i < 9; i++) { const b = mkBag(); b.position.set(1.95 - (i % 3) * 0.38, 0, 0.35 + Math.floor(i / 3) * 0.36 + (i % 2) * 0.05); b.rotation.y = i; Z.root.add(b); bags.push(b); }
const handBag = mkBag(); handBag.scale.setScalar(0.8); E.scene.add(handBag); const bagToHand = () => { const hp = wpos(dH.userData.hands[0], [0, -0.06, 0]); handBag.position.copy(hp).add(V(0, -0.44, 0)); handBag.visible = true; };
const canM = new THREE.MeshStandardMaterial({ color: 0x2ad04a, roughness: 0.3, metalness: 0.5 });
const mkCan = () => { const g = new THREE.Group(); g.add(cyl(0.033, 0.033, 0.12, canM, 0, 0.06, 0, 14), cyl(0.03, 0.033, 0.01, M({ color: 0xcccccc, metalness: 0.8, roughness: 0.3 }), 0, 0.125, 0, 14), box(0.067, 0.03, 0.002, M({ color: 0x111111 }), 0, 0.07, 0.033)); return g; };
const pyramid = new THREE.Group(); Z.A.desk.add(pyramid); pyramid.position.set(-0.45, 0.76, 0.12); [[0, 0], [1, 0], [2, 0], [3, 0], [0.5, 1], [1.5, 1], [2.5, 1], [1, 2], [2, 2], [1.5, 3]].forEach(([i, j]) => { const c = mkCan(); c.position.set(i * 0.07 - 0.1, j * 0.125, 0); pyramid.add(c); });
const handCan = mkCan(); dH.userData.hands[1].add(handCan); handCan.position.set(0, -0.12, 0.03); handCan.rotation.x = Math.PI;
// Unterm Bett: Teller + Socke von 2019
const under = new THREE.Group(); Z.root.add(under); under.position.set(-0.95, 0, -0.55); for (let i = 0; i < 3; i++) under.add(cyl(0.12, 0.09, 0.02, M({ color: 0xf4f4f0, roughness: 0.3 }), i * 0.05 - 0.05, 0.01 + i * 0.022, i * 0.03, 18)); const sock19 = new THREE.Group(); sock19.position.set(0.3, 0, 0.2); { const sm = M({ color: 0x7a7458, roughness: 1 }); const a = box(0.08, 0.06, 0.24, sm, 0, 0.03, 0, 0.025); const b = box(0.08, 0.06, 0.13, sm, 0, 0.03, 0.17, 0.025); b.rotation.y = 0.5; b.position.x = 0.03; sock19.add(a, b); sock19.add(box(0.082, 0.02, 0.05, M({ color: 0x3a3a3a }), 0, 0.03, -0.1)); } sock19.rotation.y = 0.8; under.add(sock19);
// Alte Bettwäsche steht von allein
const oldSheet = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.25, 0.06), Z.A.blanketM.clone()); oldSheet.material.map = Z.A.blanketM.map.clone(); oldSheet.position.set(-0.75, 0.63, 0.05); oldSheet.rotation.set(0.04, 0.5, 0.03); oldSheet.castShadow = true; Z.root.add(oldSheet);
// Zisch-Rauch (Vampir)
const puffs = new THREE.Group(); E.scene.add(puffs); const pm = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, roughness: 1, depthWrite: false }); for (let i = 0; i < 14; i++) { const p = sphere(0.05, pm, 0, 0, 0, 10); p.userData.o = [Math.cos(i * 2.4) * 0.22, (i % 5) * 0.08, Math.sin(i * 2.4) * 0.15 + 0.1, i * 0.13]; puffs.add(p); }
// Koffer für die Kakerlake
const roachCase = box(0.07, 0.05, 0.025, M({ color: 0x8a4a1a, roughness: 0.6 }), 0, 0, 0); Z.root.add(roachCase);
// Abstimmung (x = 300): HAARE vs ZÄHNE (gleiche Abstimmung wie Folge 2, Nils 09.12.)
function voteSet(x, st, propL, propR) { const g = new THREE.Group(); g.position.set(x, 0, 0); E.scene.add(g);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(HUD.voteBackground()), toneMapped: false })); bg.material.map.colorSpace = THREE.SRGBColorSpace; bg.position.set(0, 1.1, -1.2); g.add(bg);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.ShadowMaterial({ opacity: 0.35 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const L = createDaniel(st), R = createDaniel(st); g.add(L, R); L.position.set(-0.5, 0, 0); R.position.set(0.5, 0, 0); L.rotation.y = 0.18; R.rotation.y = -0.18; L.userData.setFace('angst'); R.userData.setFace('grin'); pose(L, { hold: true }); pose(R, { hold: true });
  L.userData.hands[0].add(propL); R.userData.hands[0].add(propR); return { g, L, R }; }
const wax = new THREE.Group(); wax.add(box(0.08, 0.2, 0.008, M({ color: 0xf0d8a0, roughness: 0.5 }), 0, -0.02, 0)); wax.add(box(0.08, 0.04, 0.009, M({ color: 0xe84a8a }), 0, 0.09, 0)); wax.position.set(0, -0.05, 0.05);
const razor = new THREE.Group(); razor.add(box(0.025, 0.18, 0.02, M({ color: 0x2a6ad0, roughness: 0.4 }), 0, -0.02, 0)); razor.add(box(0.07, 0.02, 0.025, M({ color: 0xdadfe6, metalness: 0.8, roughness: 0.2 }), 0, 0.08, 0.01)); razor.position.set(0, -0.05, 0.05);
const combP = new THREE.Group(); { const cm = M({ color: 0xe84a8a, roughness: 0.4 }); combP.add(box(0.2, 0.045, 0.012, cm, 0, 0, 0)); for (let i = 0; i < 16; i++) combP.add(box(0.005, 0.05, 0.008, cm, -0.09 + i * 0.012, -0.045, 0)); } combP.rotation.set(0, 0, 1.2); combP.position.set(0, -0.05, 0.05);
const brushP = new THREE.Group(); { brushP.add(box(0.022, 0.2, 0.018, M({ color: 0x2a9af0, roughness: 0.3 }), 0, 0.02, 0)); brushP.add(box(0.026, 0.035, 0.03, M({ color: 0xffffff, roughness: 0.8 }), 0, 0.11, 0.015)); } brushP.position.set(0, -0.05, 0.04); brushP.rotation.set(-0.6, 0, 0);
const VS = voteSet(300, HEUTE, combP, brushP);

// ---------- Helfer ----------
const persons = [d1, dH, dR, dY];
function hideAll() { persons.forEach(d => d.visible = false); bags.forEach(b => b.visible = false); handBag.visible = false; pyramid.visible = false; handCan.visible = false; under.visible = false; oldSheet.visible = false; puffs.visible = false; roachCase.visible = false; Z.laptop.visible = false; }
function place(d, p, ry = 0, ps = {}, face = 'neutral', t = 0) { d.visible = true; d.position.set(...p); d.rotation.set(0, ry, 0); d.userData.setFace(face); pose(d, ps); d.userData.update(t); d.updateMatrixWorld(true); return d; }
function proj(v) { const p = v.clone().project(E.cam); if (p.z > 1) return null; return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
const wpos = (o, l = [0, 0, 0]) => { o.updateMatrixWorld(true); return o.localToWorld(V(...l)); };
const L3 = (a, b, k) => V(...a).lerp(V(...b), ease(k));
const cam = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => ({ pos: L3(p0, p1, k), target: L3(t0, t1, k), fov, shadow });
let zState = ''; function room(st) { const full = { muell: 1, schimmel: 1, rollladen: 0, kakerlake: true, licht: 'nacht', bettAlt: 1, ...st }; const key = JSON.stringify(full); if (key !== zState) { Z.set(full); zState = key; } }
const S = i => SN[i].start; const Wt = (word, n = 0) => { let c = 0; for (const se of SN) for (const w of se.words) if (w.w.toLowerCase().replace(/[^a-zäöüß-]/g, '') === word) { if (c === n) return w.start; c++; } return 0; };
const since = (t, t0, d = 0.25) => clamp((t - t0) / d);
const head = (d, y = 0.17) => wpos(d.userData.head, [0, y, 0]);
const ROACH0 = { p: V(-1.0, 0.32, 0.5), ry: 0.7 };
function roachAt(p, ry) { Z.roach.position.copy(p); Z.roach.rotation.y = ry; }
let snap = null; function makeSnap() { hideAll(); place(dY, [60, 0, 0], 0.15, { present: true }, 'grin'); const m = E.setMode('inside', PHOTO); E.render({ pos: V(60.1, 1.62, 2.6), target: V(60.05, 1.6, 0), fov: 40, shadow: 4 }, m); snap = document.createElement('canvas'); snap.width = W; snap.height = H; snap.getContext('2d').drawImage(E.renderer.domElement, 0, 0); dY.visible = false; }
makeSnap();
function karo(x) { x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(90,130,200,0.35)'; x.lineWidth = 2 * s; for (let i = 0; i < W; i += 36 * s) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j < H; j += 36 * s) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); } }
const tag1 = (t) => x => HUD.badge(x, s, 'TAG 1', since(t, 0, 0.2), HUD.COL.rot);

// ---------- Shots ----------
const SH = [];
const ROOMSTAND = [0.15, 0, 0.35];
// 0 Das ist Daniel. – Tag-1-Daniel, Push
SH[0] = [(k, t) => { hideAll(); room({}); roachAt(ROACH0.p, ROACH0.ry); place(d1, ROOMSTAND, -0.2, {}, 'neutral', t); return { c: cam([-0.1, 1.15, 3.4], [-0.05, 1.15, 2.9], [0.12, 1.0, 0.3], [0.12, 1.05, 0.3], k, 50, 5), mode: NIGHT, draw: tag1(t) }; }];
// 1 Er stinkt, er hat Fliegen, und er hat ein Problem: – (a) Stinklinien, (b) Fliegen am Kopf
SH[1] = [(k, t) => { hideAll(); room({}); place(d1, ROOMSTAND, 0.5, {}, 'smug', t); return { c: cam([1.2, 1.25, 2.0], [1.1, 1.2, 1.85], [0.15, 1.05, 0.35], [0.15, 1.05, 0.35], k, 46, 4), mode: NIGHT, draw: x => { tag1(t)(x); HUD.arrowLabel(x, s, 'STINKT', proj(V(0.55, 1.2, 0.45)), [760, 560], since(t, Wt('stinkt'), 0.25)); } }; },
  (k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, -0.25, {}, 'neutral', t); const h = head(d, 0.2); const fly = d.userData.fx.userData.flies[1]; return { c: cam([h.x - 0.25, h.y + 0.1, h.z + 1.4], [h.x - 0.2, h.y + 0.08, h.z + 1.2], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: NIGHT, draw: x => { tag1(t)(x); HUD.arrowLabel(x, s, 'UNTERMIETER', proj(wpos(fly)), [300, 560], since(t, Wt('fliegen'), 0.25)); } }; }];
// 2 In zwölf Tagen kommt seine Discord-Freundin Lea. – Zug 12 Tage
SH[2] = [(k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x - 0.2, h.y, h.z + 1.5], [h.x - 0.15, h.y, h.z + 1.25], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: x => HUD.trainPanel(x, s, 12, clamp((t - S(2) + 0.05) / 1.9), { y: 420 }) }; }];
// 3 Sie weiß nicht, wie er wirklich aussieht. – Abifoto
SH[3] = [(k, t) => { hideAll(); return { c: { pos: V(60.1, 1.62, 2.6), target: V(60.05, 1.6, 0), fov: 40, shadow: 3 }, mode: PHOTO, draw: x => { karo(x); HUD.polaroid(x, s, W, H, snap, 'dani abi 2018 :)', since(t, S(3) - 0.05, 0.4), { y: 860, rot: -0.06 + 0.03 * k }); } }; }];
// 4 Und ihr müsst ihm helfen. – Blick in die Kamera
SH[4] = [(k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.9], [h.x, h.y - 0.02, h.z + 1.15], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: NIGHT }; }];
// 5 Ihr habt kommentiert: / 6 Zimmer aufräumen. – Kommentar über dem Zimmer
const KOMM = (t, k0) => x => { x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, 0, W, H); HUD.comment(x, s, W, H, 'lena.xo', 'ZIMMER AUFRÄUMEN 😭 die kakerlake zahlt da schon miete', since(t, k0, 0.35), { y: 520, tag: '· Folge 1', likes: '2.418', antwort: true }); };
SH[5] = [(k, t) => { hideAll(); room({}); roachAt(ROACH0.p, ROACH0.ry); return { c: cam([0.55, 1.75, 1.9], [0.5, 1.8, 1.8], [-0.75, 0.75, -1.3], [-0.75, 0.75, -1.3], k, 64, 6), mode: NIGHT, draw: KOMM(t, S(5)) }; }];
SH[6] = [(k, t) => { hideAll(); room({}); return { c: cam([0.5, 1.8, 1.8], [0.45, 1.85, 1.7], [-0.75, 0.75, -1.3], [-0.75, 0.75, -1.3], k, 64, 6), mode: NIGHT, draw: KOMM(t, S(5)) }; }];
// 7 Also gut. – Daniel heute, schulterzuckend
SH[7] = [(k, t) => { hideAll(); room({}); const d = place(dH, ROOMSTAND, -0.15, { present: true }, 'smug', t); const h = head(d); return { c: cam([h.x + 0.2, h.y - 0.1, h.z + 1.6], [h.x + 0.15, h.y - 0.1, h.z + 1.45], [h.x, h.y - 0.25, h.z], [h.x, h.y - 0.25, h.z], k, 46, 3), mode: NIGHT }; }];
// 8 Das Zimmer hat folgende Schäden: – Zimmer weit
SH[8] = [(k, t) => { hideAll(); room({}); roachAt(ROACH0.p, ROACH0.ry); return { c: cam([1.5, 1.9, 1.6], [1.3, 1.85, 1.5], [-0.6, 0.6, -0.8], [-0.7, 0.6, -0.9], k, 66, 6), mode: NIGHT }; }];
// 9 212 Pfandflaschen. / 10 Sechs Pizzakartons. / 11 Schimmel hinterm Bett.
SH[9] = [(k, t) => { hideAll(); room({}); const p = Z.A.pfand; return { c: cam([p.x + 0.7, 0.9, p.z + 1.1], [p.x + 0.6, 0.85, p.z + 0.95], [p.x, 0.25, p.z], [p.x, 0.25, p.z], k, 48, 3), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, '212 FLASCHEN', proj(V(p.x, 0.45, p.z)), [540, 560], since(t, S(9), 0.25)) }; }];
SH[10] = [(k, t) => { hideAll(); room({}); roachAt(ROACH0.p, ROACH0.ry); const p = V(-1.0, 0.2, 0.55); return { c: cam([p.x + 0.6, 0.8, p.z + 0.75], [p.x + 0.5, 0.75, p.z + 0.65], [p.x, 0.15, p.z], [p.x, 0.15, p.z], k, 46, 3), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, '6 KARTONS', proj(V(p.x, 0.3, p.z)), [760, 620], since(t, S(10), 0.25)) }; }];
SH[11] = [(k, t) => { hideAll(); room({}); return { c: cam([-1.0, 1.3, 0.4], [-1.1, 1.28, 0.25], [-1.85, 1.0, -1.7], [-1.85, 1.0, -1.75], k, 50, 4), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'SCHIMMEL', proj(Z.A.schimmel), [700, 560], since(t, S(11), 0.25)) }; }];
// 12 Und ein Rollladen, der seit 2022 unten ist. – (a) Rollladen, (b) Label
SH[12] = [(k, t) => { hideAll(); room({}); return { c: cam([0.1, 1.5, 0.3], [0.0, 1.55, 0.0], [-0.45, 1.55, -2.0], [-0.45, 1.6, -2.0], k, 50, 4), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'SEIT 2022', proj(Z.A.rollladen), [540, 1280], since(t, Wt('seit'), 0.25)) }; }];
// 13 Verbesserung Nummer eins: / 14 Rollladen hoch. – Daniel zieht am Gurt, Rollladen fährt hoch
const WINP = [-0.15, 0, -1.45];
SH[13] = [(k, t) => { hideAll(); room({}); place(dH, WINP, Math.PI + 0.3, { armsUp: true }, 'neutral', t); return { c: cam([0.6, 1.3, 0.6], [0.55, 1.3, 0.5], [-0.3, 1.2, -1.6], [-0.3, 1.2, -1.6], k, 54, 4), mode: NIGHT }; }];
SH[14] = [(k, t) => { hideAll(); const r = ease(k); room({ rollladen: Math.round(r * 20) / 20, licht: r > 0.35 ? 'tag' : 'nacht' }); place(dH, WINP, Math.PI + 0.3, { armsUp: true }, 'shock', t); return { c: cam([0.55, 1.3, 0.5], [0.5, 1.35, 0.45], [-0.35, 1.35, -1.7], [-0.4, 1.5, -1.8], k, 56, 4), mode: r > 0.35 ? DAYROOM : NIGHT, draw: x => HUD.fixStamp(x, s, W, H, 'ROLLLADEN', clamp((t - S(14) - 0.25) / 1.1)) }; }];
// 15 Zum ersten Mal seit drei Jahren sieht Daniel die Sonne. – (a) Gesicht im Licht, (b) Blick nach draußen
SH[15] = [(k, t) => { hideAll(); room({ rollladen: 1, licht: 'tag' }); const d = place(dH, WINP, Math.PI + 0.15, {}, 'shock', t); const h = head(d); return { c: cam([h.x + 0.2, h.y - 0.05, h.z - 1.0], [h.x + 0.15, h.y - 0.05, h.z - 0.85], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 44, 3), mode: DAYROOM }; },
  (k, t) => { hideAll(); room({ rollladen: 1, licht: 'tag' }); place(dH, WINP, Math.PI + 0.15, {}, 'shock', t); return { c: cam([0.3, 1.55, 0.5], [0.2, 1.55, 0.3], [-0.45, 1.4, -2.2], [-0.45, 1.35, -2.5], k, 54, 4), mode: DAYROOM }; }];
// 16 Er zischt wie ein Vampir. – Arme vors Gesicht, Rauch
SH[16] = [(k, t) => { hideAll(); room({ rollladen: 1, licht: 'tag' }); const d = place(dH, WINP, Math.PI + 0.15, { armsUp: true }, 'angst', t); d.userData.arms.forEach((a, i) => { a.rotation.set(-2.0, 0, (i ? -1 : 1) * 0.9); d.userData.elbows[i].rotation.set(-1.8, 0, 0); }); const h = head(d); puffs.visible = true; puffs.position.copy(h).add(V(0, -0.35, 0));
  puffs.children.forEach(p => { const [ox, oy, oz, ph] = p.userData.o; const f = (t * 0.9 + ph) % 1; p.position.set(ox * (1 + f), oy + f * 0.6, oz); p.scale.setScalar(0.6 + f * 1.4); p.material.opacity = 0.7 * (1 - f); });
  return { c: cam([h.x + 0.35, h.y - 0.1, h.z - 1.6], [h.x + 0.3, h.y - 0.1, h.z - 1.45], [h.x, h.y - 0.25, h.z], [h.x, h.y - 0.25, h.z], k, 46, 3), mode: DAYROOM }; }];
// 17 Verbesserung Nummer zwei: / 18 Müll raus. / 19 Neun Müllsäcke.
const DAY = (st = {}) => room({ rollladen: 1, licht: 'tag', ...st });
SH[17] = [(k, t) => { hideAll(); DAY({ muell: 0.85 }); place(dH, [0.3, 0, 0.0], 0.5, { hold: true }, 'smug', t); bagToHand(); return { c: cam([1.0, 1.25, 2.3], [0.95, 1.25, 2.15], [0.3, 0.8, 0.0], [0.3, 0.8, 0.0], k, 54, 5), mode: DAYROOM }; }];
SH[18] = [(k, t) => { hideAll(); DAY({ muell: Math.round((0.85 - 0.6 * k) * 40) / 40 }); place(dH, [0.3 + 0.5 * k, 0, 0.0 + 0.6 * k], 0.9, { walk: t * 7, amp: 0.4, hold: true }, 'grin', t); bagToHand(); return { c: cam([0.0, 1.25, 2.4], [0.05, 1.25, 2.3], [0.4, 0.8, 0.1], [0.75, 0.8, 0.5], k, 56, 5), mode: DAYROOM }; }];
SH[19] = [(k, t) => { hideAll(); DAY({ muell: 0.2 }); bags.forEach((b, i) => b.visible = since(t, S(19) - 0.1 + i * 0.07, 0.01) >= 1); return { c: cam([0.6, 1.0, 1.75], [0.55, 1.0, 1.65], [1.6, 0.3, 0.75], [1.6, 0.3, 0.75], k, 52, 4), mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, '9 SÄCKE', proj(V(1.6, 0.55, 0.7)), [540, 560], since(t, Wt('müllsäcke'), 0.25)) }; }];
// 20 Unter dem Bett … Teller … Socke von 2019 – (a) Teller, (b) Socke
SH[20] = [(k, t) => { hideAll(); DAY({ muell: 0.2 }); under.visible = true; const p = wpos(under); return { c: cam([p.x + 0.6, 0.55, p.z + 0.75], [p.x + 0.5, 0.5, p.z + 0.62], [p.x + 0.1, 0.05, p.z + 0.05], [p.x + 0.1, 0.05, p.z + 0.05], k, 46, 2), mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, 'MAMAS TELLER', proj(p.clone().add(V(0, 0.08, 0))), [700, 560], since(t, Wt('teller'), 0.25)) }; },
  (k, t) => { hideAll(); DAY({ muell: 0.2 }); under.visible = true; const p = wpos(sock19); return { c: cam([p.x + 0.45, 0.4, p.z + 0.55], [p.x + 0.4, 0.38, p.z + 0.48], [p.x, 0.04, p.z], [p.x, 0.04, p.z], k, 44, 2), mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, 'SOCKE (2019)', proj(p.clone().add(V(0, 0.07, 0))), [540, 600], since(t, Wt('socke'), 0.25)) }; }];
// 21 Die Pfandflaschen bringen 53 Euro. – Pfandbon
SH[21] = [(k, t) => { hideAll(); DAY({ muell: 0.1 }); bags.forEach(b => b.visible = true); return { c: cam([0.6, 1.0, 1.75], [0.55, 1.0, 1.7], [1.6, 0.3, 0.75], [1.6, 0.3, 0.75], k, 52, 4), mode: DAYROOM, draw: x => { x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, 0, W, H); HUD.receipt(x, s, W, H, since(t, S(21) - 0.05, 0.45)); } }; }];
// 22 Davon kauft Daniel: / 23 Energy. / 24 Natürlich.
SH[22] = [(k, t) => { hideAll(); DAY({ muell: 0.1 }); place(dH, [0.9, 0, -0.5], Math.PI + 0.3, {}, 'smug', t); const h = head(dH); return { c: cam([h.x - 0.4, h.y - 0.05, h.z + 1.3], [h.x - 0.35, h.y - 0.05, h.z + 1.15], [h.x, h.y - 0.15, h.z], [h.x, h.y - 0.15, h.z], k, 46, 3), mode: DAYROOM }; }];
SH[23] = [(k, t) => { hideAll(); DAY({ muell: 0.1 }); pyramid.visible = true; const p = wpos(pyramid, [0.1, 0.25, 0]); return { c: cam([p.x - 0.6, p.y + 0.3, p.z + 0.65], [p.x - 0.55, p.y + 0.28, p.z + 0.58], [p.x, p.y, p.z], [p.x, p.y, p.z], k, 46, 3), mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, '53 € ENERGY', proj(p.clone().add(V(0, 0.28, 0))), [540, 560], since(t, S(23), 0.25)) }; }];
SH[24] = [(k, t) => { hideAll(); DAY({ muell: 0.1 }); pyramid.visible = true; const d = place(dH, [0.9, 0, -0.5], 0.4, { drink: true }, 'smug', t); handCan.visible = true; const h = head(d); return { c: cam([h.x + 0.2, h.y - 0.05, h.z + 1.4], [h.x + 0.18, h.y - 0.05, h.z + 1.3], [h.x, h.y - 0.15, h.z], [h.x, h.y - 0.15, h.z], k, 46, 3), mode: DAYROOM, draw: x => HUD.fixStamp(x, s, W, H, 'MÜLL', clamp((t - S(24) - 0.2) / 1.0)) }; }];
// 25 Verbesserung Nummer drei: / 26 Schimmel weg und Bett neu bezogen. / 27 Bettwäsche steht von allein.
SH[25] = [(k, t) => { hideAll(); DAY({ muell: 0 }); return { c: cam([-1.0, 1.3, 0.4], [-1.05, 1.28, 0.3], [-1.85, 1.0, -1.7], [-1.85, 1.0, -1.75], k, 50, 4), mode: DAYROOM }; }];
SH[26] = [(k, t) => { hideAll(); DAY({ muell: 0, schimmel: Math.round((1 - ease(k * 1.8)) * 20) / 20 }); return { c: cam([-1.0, 1.3, 0.4], [-1.1, 1.25, 0.25], [-1.85, 1.0, -1.7], [-1.85, 0.9, -1.6], k, 52, 4), mode: DAYROOM }; },
  (k, t) => { hideAll(); DAY({ muell: 0, schimmel: 0, bettAlt: k > 0.3 ? 0 : 1 }); return { c: cam([-0.4, 1.7, 0.9], [-0.5, 1.65, 0.8], [-1.68, 0.5, -0.95], [-1.68, 0.5, -0.95], k, 54, 5), mode: DAYROOM }; }];
SH[27] = [(k, t) => { hideAll(); DAY({ muell: 0, schimmel: 0, bettAlt: 0 }); oldSheet.visible = true; return { c: cam([0.45, 1.15, 2.1], [0.4, 1.12, 1.95], [-0.75, 0.6, 0.05], [-0.75, 0.6, 0.05], k, 50, 4), mode: DAYROOM, draw: x => { HUD.arrowLabel(x, s, 'STEHT VON ALLEIN', proj(V(-0.75, 1.15, 0.05)), [540, 560], since(t, Wt('steht'), 0.25)); HUD.fixStamp(x, s, W, H, 'BETT', clamp((t - Wt('allein') - 0.1) / 1.0)); } }; }];
// 28 Aber dann: / 29 Die Kakerlake hat kein Zuhause mehr. / 30 Sie zieht jetzt in sein Bett.
const RP = V(-0.6, 0.0, 0.4);
SH[28] = [(k, t) => { hideAll(); DAY({ muell: 0, schimmel: 0, bettAlt: 0 }); roachAt(RP, 0.4 + Math.sin(t * 2) * 0.2); return { c: cam([RP.x + 0.4, 0.3, RP.z + 0.5], [RP.x + 0.35, 0.28, RP.z + 0.45], [RP.x, 0.03, RP.z], [RP.x, 0.03, RP.z], k, 40, 2), mode: DAYROOM }; }];
SH[29] = [(k, t) => { hideAll(); DAY({ muell: 0, schimmel: 0, bettAlt: 0 }); roachAt(RP, 0.4); return { c: cam([RP.x + 0.35, 0.25, RP.z + 0.42], [RP.x + 0.3, 0.22, RP.z + 0.36], [RP.x, 0.03, RP.z], [RP.x, 0.03, RP.z], k, 40, 2), mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, 'OBDACHLOS', proj(RP.clone().add(V(0, 0.05, 0))), [540, 620], since(t, Wt('zuhause'), 0.25)) }; }];
const PIL = V(-1.68, 0.66, -1.62);
SH[30] = [(k, t) => { hideAll(); DAY({ muell: 0, schimmel: 0, bettAlt: 0 }); roachAt(PIL, Math.PI * 0.9); roachCase.visible = true; roachCase.position.copy(PIL).add(V(0.12, 0.03, 0.05)); return { c: cam([PIL.x + 0.5, PIL.y + 0.35, PIL.z + 0.65], [PIL.x + 0.42, PIL.y + 0.3, PIL.z + 0.55], [PIL.x, PIL.y, PIL.z], [PIL.x, PIL.y, PIL.z], k, 44, 2), mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, 'NEUER MITBEWOHNER', proj(PIL.clone().add(V(0, 0.06, 0))), [540, 620], since(t, S(30) + 0.6, 0.25)) }; }];
// 31 Stand nach Tag drei: / 32 Das Zimmer ist sauber. / 33 Daniel noch nicht ganz. – Regler 12 → 22
const meter = t => x => HUD.chadMeter(x, s, 12, 22, clamp((t - S(31)) / 2.6), { y: 520, titel: 'STAND NACH TAG 3' });
SH[31] = [(k, t) => { hideAll(); DAY({ muell: 0, schimmel: 0, bettAlt: 0 }); roachAt(PIL, Math.PI * 0.9); place(dH, ROOMSTAND, -0.12, {}, 'neutral', t); return { c: cam([-0.05, 1.1, 3.3], [-0.05, 1.1, 3.1], [0.1, 0.95, 0.3], [0.1, 0.95, 0.3], k, 50, 5), mode: DAYROOM, draw: meter(t) }; }];
SH[32] = [(k, t) => { hideAll(); DAY({ muell: 0, schimmel: 0, bettAlt: 0 }); roachAt(PIL, Math.PI * 0.9); return { c: cam([0.55, 1.75, 1.9], [0.45, 1.8, 1.7], [-0.75, 0.75, -1.3], [-0.75, 0.75, -1.3], k, 64, 6), mode: DAYROOM, draw: meter(t) }; }];
SH[33] = [(k, t) => { hideAll(); DAY({ muell: 0, schimmel: 0, bettAlt: 0 }); place(dH, ROOMSTAND, -0.12, {}, 'smug', t); return { c: cam([0.25, 1.2, 2.6], [0.25, 1.2, 2.4], [0.12, 1.05, 0.3], [0.12, 1.05, 0.3], k, 50, 5), mode: DAYROOM, draw: meter(t) }; }];
// 34 Und jetzt ihr: – Blick in die Kamera
SH[34] = [(k, t) => { hideAll(); DAY({ muell: 0, schimmel: 0, bettAlt: 0 }); const d = place(dH, ROOMSTAND, 0.0, {}, 'grin', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.9], [h.x, h.y - 0.02, h.z + 1.15], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: DAYROOM }; }];
// 35 Haare oder Zähne? / 36 Kommentiert ein Wort.
const VOPTS = [{ wort: 'HAARE', zeile: 'Fettig seit 2023. Glänzt im Dunkeln.' }, { wort: 'ZÄHNE', zeile: 'Gelb wie seine Energy-Dosen.' }];
const v = (k, t, p0, p1) => { hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i)); return { c: cam(p0, p1, [300, 1.0, 0], [300, 1.0, 0], k, 33, 3), mode: STUDIO, draw: x => HUD.voteOverlay(x, s, W, H, VOPTS, { t }) }; };
SH[35] = [(k, t) => v(k, t, [300, 1.0, 8.4], [300, 1.0, 7.8])];
SH[36] = [(k, t) => v(k, t, [300, 1.0, 7.8], [300, 1.0, 7.4])];

// ---------- Untertitel ----------
const NUM = { zwölf: '12', zweihundertzwölf: '212', sechs: '6', zweitausendzweiundzwanzig: '2022', eins: '1', drei: '3', zwei: '2', neun: '9', zweitausendneunzehn: '2019', dreiundfünfzig: '53' };
const KEY = { haare: 'gelb', zähne: 'gelb', daniel: 'gelb', stinkt: 'rot', fliegen: 'rot', problem: 'rot', '12': 'gelb', 'discord-freundin': 'lila', lea: 'pink', wirklich: 'rot', helfen: 'gruen', ihr: 'gruen', kommentiert: 'gelb', aufräumen: 'gruen', schäden: 'rot', '212': 'rot', pfandflaschen: 'rot', '6': 'rot', pizzakartons: 'rot', schimmel: 'rot', '2022': 'rot', verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', '3': 'gruen', hoch: 'gruen', sonne: 'gelb', vampir: 'rot', müll: 'gruen', '9': 'gelb', müllsäcke: 'gelb', teller: 'gelb', mama: 'gelb', socke: 'rot', '2019': 'rot', '53': 'gruen', euro: 'gruen', energy: 'gruen', natürlich: 'gelb', weg: 'gruen', bezogen: 'gruen', allein: 'rot', kakerlake: 'gelb', zuhause: 'rot', bett: 'gelb', sauber: 'gruen', ganz: 'rot', rückenhaare: 'rot', wachs: 'blau', rasierer: 'gruen', wort: 'gelb' };
const CAPS = [];
SN.forEach((se, si) => { const ws = se.words; let g = [];
  const flush = (endT) => { if (!g.length) return; CAPS.push({ t0: g[0].start, t1: endT, si, words: g.map(w => { let raw = w.w.toLowerCase(); const core = raw.replace(/[^a-zäöüß0-9-]/g, ''); const disp = NUM[core] ? raw.replace(core, NUM[core]) : raw; const key = NUM[core] || core; return [disp, KEY[key] || 0]; }) }); g = []; };
  ws.forEach((w) => { if (g.length && (g.length >= 3 || /[,.:?!]$/.test(g[g.length - 1].w) || w.w.length > 13)) flush(w.start); g.push(w); });
  flush(si + 1 < SN.length ? Math.min(se.end + 0.35, SN[si + 1].start) : DUR); });
const CAPY = { 5: 0.8, 6: 0.8, 21: 0.84, 31: 0.68, 32: 0.68, 33: 0.68, 36: 0.62, 37: 0.62 };

// ---------- Frame ----------
function shotAt(t) { for (let i = 0; i < SN.length; i++) { const a = i === 0 ? 0 : S(i) - 0.04, b = i + 1 < SN.length ? S(i + 1) - 0.04 : DUR + 1; if (t >= a && t < b) { const n = SH[i].length; const j = Math.min(n - 1, Math.floor((t - a) / (b - a) * n)); const sa = a + (b - a) * j / n, sb = a + (b - a) * (j + 1) / n; return { i, j, k: (t - sa) / (sb - sa) }; } } return { i: SN.length - 1, j: 0, k: 1 }; }
window.renderFrame = (n) => { const t = n / FPS; const { i, j, k } = shotAt(t); roachAt(ROACH0.p, ROACH0.ry); const r = SH[i][j](clamp(k), t);
  const m = E.setMode('inside', r.mode); E.render(r.c, m); E.cam.updateMatrixWorld(); ox.clearRect(0, 0, W, H); ox.drawImage(E.renderer.domElement, 0, 0); if (r.draw) r.draw(ox);
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (c) HUD.caption(ox, s, W, H, c.words, clamp((t - c.t0) / 0.18), CAPY[c.si] ?? 0.64);
  return { i, j }; };
window.FRAMES = Math.round(DUR * FPS);
window.VIEWS = []; SN.forEach((se, i) => { const a = i === 0 ? 0 : S(i) - 0.04, b = i + 1 < SN.length ? S(i + 1) - 0.04 : DUR; SH[i].forEach((_, j) => { const tm = a + (b - a) * (j + 0.6) / SH[i].length; window.VIEWS.push({ name: `s${String(i).padStart(2, '0')}_${j}`, t: tm }); }); });
window.renderView = async (q) => { window.renderFrame(Math.round(window.VIEWS[q].t * FPS)); };
window.ready = true;
