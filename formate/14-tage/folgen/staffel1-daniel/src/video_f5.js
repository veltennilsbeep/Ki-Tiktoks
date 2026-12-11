// Folge 5 „Tag 5 von 14“ – Zähne (Verlierer Abstimmung 2): Zahnarzt mit Gasmaske, Zahnseide (Pizza von Silvester), Bleaching, Lücke zu. Timing aus f5/plan/timeline.json
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { createDaniel, pose, TAG1 } from './daniel.js';
import { buildZimmer } from './zimmer.js';
import { buildZahnarzt, ZX, gasMask, sunglasses, mouthMask, labCoat, floss, pizzaBit, uvLamp } from './zahnarzt.js';
import { plant } from './friseur.js';
import { T, M, box, cyl, sphere, rng } from './tex.js';
import * as HUD from './hud.js';

const TL = await (await fetch('/f5/plan/timeline.json')).json(); const SN = TL.sentences; const DUR = TL.duration; const FPS = 30;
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
// Praxis: kühles, klares Licht durch die Fenster; Straße: sonniger Vormittag; UV: Bleaching-Lampe an
const PRAXIS = { skyTop: 0x4f96ee, skyHor: 0xd2eaff, fog: 0xdcecff, fogD: 0.0025, key: [0xfff4e6, 1.5, [0.3, 0.75, 0.8]], hemi: [0xf0f6ff, 0x8a9898, 0.85], fill: 0.3, rim: [0xe0f0ff, 0.45], env: 0.55, clouds: true, stars: false, vig: 0.18, bloom: 0.07, exp: 0.82, sat: 1.12, con: 1.08 };
const UV = { ...PRAXIS, key: [0x8aa0ff, 0.9, [0.3, 0.75, 0.8]], hemi: [0x7a8cff, 0x30305a, 0.8], fill: 0.2, rim: [0x6a8aff, 0.9], env: 0.5, vig: 0.28, bloom: 0.45, exp: 1.05, sat: 1.2 };
const STREET = { skyTop: 0x3f8ae8, skyHor: 0xcfe8ff, fog: 0xd8ecff, fogD: 0.004, key: [0xfff1dc, 2.7, [-0.45, 0.75, 0.55]], hemi: [0xd8ecff, 0xb8a890, 1.1], fill: 0.35, rim: [0xcfe0ff, 0.5], env: 0.8, clouds: true, stars: false, vig: 0.15, bloom: 0.16, exp: 1.0, sat: 1.12, con: 1.06 };

// ---------- Zustände ----------
const HEUTE = { ...TAG1, stink: 0, fliegen: 0, haarFett: 0, fettHaut: 0.6, flecken: 0.5, naegel: 0, frisur: 'mittelscheitel', monobraue: 0, headset: false };   // Stand nach Folge 4
const WEISS = { ...HEUTE, zaehne: 0 };              // nach Bleaching + Füllung
const DOC = { ...TAG1, pickel: 0, fettHaut: 0, augenringe: 0, blass: 0, muede: 0, haarFett: 0, frisur: 'buzz', bart: 0, monobraue: 0, bauchhaare: 0, rueckenhaare: 0, bauch: 0.3, doppelkinn: 0, buckel: 0, fliegen: 0, stink: 0, zaehne: 0, naegel: 0, flecken: 0, oberteil: 'hemd', hose: 'jeans', schuhe: 'sneaker', headset: false, brille: 'neu', hautfarbe: 0.35 };

// ---------- Welt ----------
const Z = buildZimmer(E); const P = buildZahnarzt(E); const PA = P.A;
const d1 = createDaniel(TAG1), dH = createDaniel(HEUTE), dG = createDaniel(WEISS), dL = createDaniel(WEISS), doc = createDaniel(DOC);
const persons = [d1, dH, dG, dL, doc]; persons.forEach(d => E.scene.add(d));
// dL = weiße Zähne, aber Lücke noch offen (Satz 24)
{ const gap = box(0.008, 0.014, 0.005, M({ color: 0x3a1a10 }), 0.012, 0.007, 0.021); dL.userData.mouthG.add(gap); }
// Zahnarzt: Kittel, Mundschutz, Gasmaske, Sonnenbrille
labCoat(doc); const mm = mouthMask(); doc.userData.head.add(mm); const gm = gasMask(); doc.userData.head.add(gm); const sg = sunglasses(); doc.userData.head.add(sg);
const fl = floss(), uv = uvLamp(), pz = pizzaBit(); pz.scale.setScalar(1.3);
// an den Kopf des Patienten hängen (Kopf-Koordinaten: Mund bei (0, 0,09, 0,17))
function onHead(o, d, p, r = [0, 0, 0]) { d.userData.head.add(o); o.position.set(...p); o.rotation.set(...r); o.visible = true; d.updateMatrixWorld(true); return o; }
// Pflanze im Zimmer (welkt beim Ausatmen)
const pot = plant(0.75); pot.position.set(0.72, 0.76, -1.45); E.scene.add(pot); const potLeaves = pot.children.slice(1); potLeaves.forEach(l => l.userData.p0 = l.position.clone());
const leafM = potLeaves[0]?.material; const leafCol0 = leafM ? leafM.color.clone() : null;
function wilt(k) { potLeaves.forEach((l, i) => { const p = l.userData.p0; l.position.set(p.x * (1 + k * 0.8), p.y - k * (p.y - 0.25) * 0.75, p.z * (1 + k * 0.8)); l.rotation.z = (p.x >= 0 ? -1 : 1) * k * 1.2; l.scale.set(0.8, 1.3 - k * 0.5, 0.8); }); if (leafM) leafM.color.copy(leafCol0).lerp(new THREE.Color(0x8a6a2a), k); }
// Atemwolke (grün)
const breath = new THREE.Group(); E.scene.add(breath); { const bm = new THREE.MeshStandardMaterial({ color: 0x9ad04a, transparent: true, opacity: 0.55, roughness: 1, depthWrite: false }); for (let i = 0; i < 9; i++) breath.add(sphere(0.05 + i * 0.01, bm, 0, 0, 0, 10)); }
// Glitzer
const sparks = new THREE.Group(); E.scene.add(sparks); { const sm = new THREE.MeshBasicMaterial({ color: 0xfff6c0 }); for (let i = 0; i < 14; i++) { const st = new THREE.Group(); st.add(box(0.06, 0.012, 0.012, sm), box(0.012, 0.06, 0.012, sm)); st.userData.o = [Math.cos(i * 2.4) * 0.3, (i % 5) * 0.08 - 0.1, Math.sin(i * 2.4) * 0.12 + 0.15, i * 0.37]; sparks.add(st); } }
// Käse-Ecke (gelb wie Käse)
const cheese = new THREE.Group(); E.scene.add(cheese); { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.16, 0); sh.lineTo(0, 0.1); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }); const m = new THREE.Mesh(g, M({ color: 0xf2c23a, roughness: 0.5 })); m.castShadow = true; cheese.add(m); for (const [x, y] of [[0.04, 0.03], [0.09, 0.02], [0.03, 0.065]]) cheese.add(sphere(0.012, M({ color: 0xc8981a }), x, y, 0.082, 8)); }
// Abstimmung (x = −300): HAUT vs BRILLE – wie in Folge 4
function voteSet(x, st, propL, propR) { const g = new THREE.Group(); g.position.set(x, 0, 0); E.scene.add(g);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(HUD.voteBackground(['#e0702f', '#2f6fe0'])), toneMapped: false })); bg.material.map.colorSpace = THREE.SRGBColorSpace; bg.position.set(0, 1.1, -1.2); g.add(bg);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.ShadowMaterial({ opacity: 0.35 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const L = createDaniel(st), R = createDaniel(st); g.add(L, R); L.position.set(-0.5, 0, 0); R.position.set(0.5, 0, 0); L.rotation.y = 0.18; R.rotation.y = -0.18; L.userData.setFace('angst'); R.userData.setFace('grin'); pose(L, { hold: true }); pose(R, { hold: true });
  L.userData.hands[0].add(propL); R.userData.hands[0].add(propR); return { g, L, R }; }
const tube = new THREE.Group(); { tube.add(box(0.05, 0.16, 0.022, M({ color: 0xf4f4f0, roughness: 0.4 }), 0, 0, 0, 0.008)); tube.add(cyl(0.012, 0.012, 0.025, M({ color: 0x3ac0e8 }), 0, 0.09, 0, 10)); tube.add(box(0.052, 0.04, 0.024, M({ color: 0x3ac0e8 }), 0, -0.02, 0)); } tube.position.set(0, -0.06, 0.04);
const glassesP = new THREE.Group(); { const fm = M({ color: 0x1a1a1a, roughness: 0.35 }); for (const sx of [-1, 1]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.006, 8, 22), fm); ring.position.x = sx * 0.042; glassesP.add(ring); } glassesP.add(box(0.02, 0.006, 0.006, fm, 0, 0.01, 0)); } glassesP.position.set(0, -0.07, 0.05); glassesP.rotation.x = -0.3;
const VS = voteSet(-300, WEISS, tube, glassesP);

// ---------- Helfer ----------
const CLOCK = P.root.children.find(o => o.geometry && o.geometry.type === 'CircleGeometry');
function hideAll() { if (CLOCK) CLOCK.rotation.z = 0; persons.forEach(d => { d.visible = false; d.position.set(0, -50, 0); d.userData.setMouthOpen(0); }); [fl, uv, pz].forEach(o => o.parent && o.parent.remove(o)); mm.visible = gm.visible = sg.visible = false; sparks.visible = false; breath.visible = false; cheese.visible = false; pot.visible = false; P.uv(false); uv.userData.glow.emissiveIntensity = 0; PA.lampLight.emissiveIntensity = 1.6; }
function place(d, p, ry = 0, ps = {}, face = 'neutral', t = 0) { d.visible = true; d.position.set(...p); d.rotation.set(0, ry, 0); d.userData.setFace(face); pose(d, ps); d.userData.update(t); d.updateMatrixWorld(true); return d; }
function proj(v) { const p = v.clone().project(E.cam); if (p.z > 1) return null; return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
const wpos = (o, l = [0, 0, 0]) => { o.updateMatrixWorld(true); return o.localToWorld(V(...l)); };
const L3 = (a, b, k) => V(...a).lerp(V(...b), ease(k));
const cam = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => ({ pos: L3(p0, p1, k), target: L3(t0, t1, k), fov, shadow });
const camP = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => cam([ZX + p0[0], p0[1], p0[2]], [ZX + p1[0], p1[1], p1[2]], [ZX + t0[0], t0[1], t0[2]], [ZX + t1[0], t1[1], t1[2]], k, fov, shadow);
let zState = ''; function room(st) { const full = { muell: 1, schimmel: 1, rollladen: 0, kakerlake: true, licht: 'nacht', bettAlt: 1, ...st }; const key = JSON.stringify(full); if (key !== zState) { Z.set(full); zState = key; } }
const S = i => SN[i].start; const Wt = (word, n = 0) => { let c = 0; for (const se of SN) for (const w of se.words) if (w.w.toLowerCase().replace(/[^a-zäöüß-]/g, '') === word) { if (c === n) return w.start; c++; } return 0; };
const since = (t, t0, d = 0.25) => clamp((t - t0) / d);
const head = (d, y = 0.17) => wpos(d.userData.head, [0, y, 0]);
const mouthP = d => wpos(d.userData.head, [0, 0.08, 0.16]);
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
const glitter = (d, t, y = 0.1) => { sparks.visible = true; const h = head(d, y); sparks.position.copy(h); sparks.children.forEach(st => { const [ox, oy, oz, ph] = st.userData.o; const f = (t * 0.7 + ph) % 1; st.position.set(ox * (1 + f * 0.3), oy + f * 0.2, oz); st.scale.setScalar(Math.sin(f * Math.PI) * 1.2); st.rotation.z = f * 3; }); };

// Praxis: Patient im Behandlungsstuhl (Blick +x, zurückgelehnt), Zahnarzt an der Seite (z = +0,55), Blick zum Kopf
const SEAT = [ZX + 0.02, 0, 0];
function chairPose(d, face, t, open = 0) { place(d, SEAT, Math.PI / 2, { sit: true, seatH: 0.58, lean: -0.92 }, face, t); d.userData.head.rotation.x = -0.25; d.userData.arms.forEach((a, i) => { a.rotation.set(-0.2, 0, (i ? -1 : 1) * 0.35); d.userData.elbows[i].rotation.set(-0.9, 0, 0); }); if (open) d.userData.setMouthOpen(open); d.updateMatrixWorld(true); PA.spot.target.position.copy(head(d, 0.1)); return d; }
function docAt(p, ry, face, t, ps = { hold: true }) { return place(doc, [ZX + p[0], 0, p[2]], ry, ps, face, t); }
// Arm des Zahnarztes zum Mund des Patienten
function reach(d, k = 1) { const a = doc.userData.arms[0]; a.rotation.set(-1.45 * k - 0.1, 0, 0.25); doc.userData.elbows[0].rotation.set(-0.35, 0, 0); doc.updateMatrixWorld(true); }
// Kamera auf den Mund des liegenden Patienten (aus Blickrichtung des Gesichts)
function faceDir(d) { return wpos(d.userData.head, [0, 0.09, 1]).sub(wpos(d.userData.head, [0, 0.09, 0])).normalize(); }
function mouthCam(d, k, dist0, dist1, side = 0.0, up = 0.0, fov = 40) { const m = mouthP(d), n = faceDir(d); const sideV = V(0, 0, 1); const p0 = m.clone().addScaledVector(n, dist0).addScaledVector(sideV, side).add(V(0, up, 0)), p1 = m.clone().addScaledVector(n, dist1).addScaledVector(sideV, side * 0.9).add(V(0, up, 0)); return { pos: p0.lerp(p1, ease(k)), target: m.clone(), fov, shadow: 2 }; }

// ---------- Shots ----------
const SH = [];
const ROOMSTAND = [0.15, 0, 0.35];
const CLEAN = () => room({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht: 'tag' });
// 0–4 Hook: Tag-1-Daniel im alten Zimmer
SH[0] = [(k, t) => { hideAll(); room({}); roachAt(ROACH0.p, ROACH0.ry); place(d1, ROOMSTAND, -0.2, {}, 'neutral', t); return { c: cam([-0.1, 1.15, 3.4], [-0.05, 1.15, 2.9], [0.12, 1.0, 0.3], [0.12, 1.05, 0.3], k, 50, 5), mode: NIGHT, draw: tag1(t) }; }];
SH[1] = [(k, t) => { hideAll(); room({}); place(d1, ROOMSTAND, 0.5, {}, 'smug', t); return { c: cam([1.2, 1.25, 2.0], [1.1, 1.2, 1.85], [0.15, 1.05, 0.35], [0.15, 1.05, 0.35], k, 46, 4), mode: NIGHT, draw: x => { tag1(t)(x); HUD.arrowLabel(x, s, 'STINKT', proj(V(0.55, 1.2, 0.45)), [760, 560], since(t, Wt('stinkt'), 0.25)); } }; },
  (k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, -0.25, {}, 'neutral', t); const h = head(d, 0.2); const fly = d.userData.fx.userData.flies[1]; return { c: cam([h.x - 0.25, h.y + 0.1, h.z + 1.4], [h.x - 0.2, h.y + 0.08, h.z + 1.2], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: NIGHT, draw: x => { tag1(t)(x); HUD.arrowLabel(x, s, 'UNTERMIETER', proj(wpos(fly)), [300, 560], since(t, Wt('fliegen'), 0.25)); } }; }];
SH[2] = [(k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x - 0.2, h.y, h.z + 1.5], [h.x - 0.15, h.y, h.z + 1.25], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: x => HUD.trainPanel(x, s, 10, clamp((t - S(2) + 0.05) / 1.9), { y: 420 }) }; }];
SH[3] = [(k, t) => { hideAll(); return { c: { pos: V(60.1, 1.62, 2.6), target: V(60.05, 1.6, 0), fov: 40, shadow: 3 }, mode: PHOTO, draw: x => { karo(x); HUD.polaroid(x, s, W, H, snap, 'dani abi 2018 :)', since(t, S(3) - 0.05, 0.4), { y: 860, rot: -0.06 + 0.03 * k }); } }; }];
SH[4] = [(k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.9], [h.x, h.y - 0.02, h.z + 1.15], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: NIGHT }; }];
// 5 Inzwischen geduscht, Haare sitzen – aktueller Stand, Badge TAG 5
const tag5 = (t) => x => HUD.badge(x, s, 'TAG 5', since(t, S(5), 0.2), HUD.COL.gruen);
SH[5] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dH, ROOMSTAND, -0.1, { present: true }, 'smug', t); return { c: cam([0.3, 1.25, 2.9], [0.2, 1.2, 2.6], [0.12, 1.0, 0.3], [0.12, 1.0, 0.3], k, 50, 5), mode: DAYROOM, draw: x => { tag5(t)(x); HUD.arrowLabel(x, s, 'GEDUSCHT ✓', proj(head(dH, -0.25)), [300, 520], since(t, Wt('geduscht'), 0.25)); } }; },
  (k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dH, ROOMSTAND, -0.1, {}, 'smug', t); const h = head(d, 0.22); return { c: cam([h.x + 0.15, h.y + 0.1, h.z + 1.05], [h.x + 0.12, h.y + 0.08, h.z + 0.9], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 42, 3), mode: DAYROOM, draw: x => { tag5(t)(x); HUD.arrowLabel(x, s, 'HAARE ✓', proj(head(d, 0.36)), [760, 520], since(t, Wt('haare'), 0.25)); } }; }];
// 6 Und jetzt das, was knapp verloren hat: / 7 Zähne. – Kommentar-Karte
const KOMM = (t, k0) => x => { x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, 0, W, H); HUD.comment(x, s, W, H, 'mia.zockt', 'ZÄHNE!!! die sind gelber als sein gaming-stuhl 😭', since(t, k0, 0.35), { y: 520, tag: '· Folge 3', likes: '1.412', antwort: true }); };
SH[6] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dH, [-0.3, 0, -0.2], 0.5, {}, 'neutral', t); return { c: cam([0.55, 1.75, 1.9], [0.5, 1.78, 1.82], [-0.55, 0.8, -1.0], [-0.55, 0.8, -1.0], k, 64, 6), mode: DAYROOM, draw: KOMM(t, S(6) + 0.3) }; }];
SH[7] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dH, [-0.3, 0, -0.2], 0.5, {}, 'grin', t); return { c: cam([0.5, 1.78, 1.82], [0.45, 1.8, 1.75], [-0.55, 0.8, -1.0], [-0.55, 0.8, -1.0], k, 64, 6), mode: DAYROOM, draw: KOMM(t, S(6) + 0.3) }; }];
// 8 Also gut.
SH[8] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, -0.15, { present: true }, 'smug', t); const h = head(d); return { c: cam([h.x + 0.2, h.y - 0.1, h.z + 1.6], [h.x + 0.15, h.y - 0.1, h.z + 1.45], [h.x, h.y - 0.25, h.z], [h.x, h.y - 0.25, h.z], k, 46, 3), mode: DAYROOM }; }];
// 9 Seine Zähne haben folgende Probleme: – Daniel grinst breit
SH[9] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, 0.1, {}, 'grin', t); d.userData.setMouthOpen(0.8); const h = head(d, 0.12); return { c: cam([h.x + 0.3, h.y + 0.05, h.z + 1.2], [h.x + 0.2, h.y + 0.03, h.z + 0.95], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 42, 3), mode: DAYROOM }; }];
// 10 Gelb wie Käse – Mund nah, Käse daneben
SH[10] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, 0.0, {}, 'grin', t); d.userData.setMouthOpen(0.9); const m = mouthP(d); cheese.visible = since(t, Wt('käse') - 0.1, 0.2) > 0; cheese.position.copy(m).add(V(0.1, -0.07, 0.05)); cheese.rotation.set(0.2, -0.5, 0.1); cheese.scale.setScalar(0.5 * ease(since(t, Wt('käse') - 0.1, 0.25)) + 0.001);
  return { c: cam([m.x + 0.08, m.y + 0.04, m.z + 0.72], [m.x + 0.06, m.y + 0.03, m.z + 0.58], [m.x + 0.04, m.y - 0.01, m.z], [m.x + 0.04, m.y - 0.01, m.z], k, 40, 2), mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, 'GELB', proj(m), [300, 560], since(t, Wt('gelb'), 0.25)) }; }];
// 11 Vorne ist eine Lücke.
SH[11] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, 0.0, {}, 'grin', t); d.userData.setMouthOpen(0.9); const m = mouthP(d); const gp = wpos(d.userData.mouthG, [0.012, 0.007, 0.024]);
  return { c: cam([m.x - 0.04, m.y + 0.03, m.z + 0.6], [m.x - 0.03, m.y + 0.02, m.z + 0.48], [m.x + 0.006, m.y, m.z], [m.x + 0.006, m.y, m.z], k, 40, 2), mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, 'LÜCKE', proj(gp), [760, 560], since(t, Wt('lücke'), 0.25)) }; }];
// 12 Atem lässt Pflanzen welken – Daniel haucht die Pflanze auf dem Schreibtisch an
SH[12] = [(k, t) => { hideAll(); CLEAN(); pot.visible = true; const d = place(dH, [0.22, 0, -1.4], Math.PI / 2, {}, 'shock', t); d.userData.setMouthOpen(0.7); const wk = ease(clamp((t - Wt('welken') + 0.4) / 0.9)); wilt(wk);
  breath.visible = true; const m = mouthP(d); breath.children.forEach((b, i) => { const f = (t * 0.9 + i / 9) % 1; b.position.copy(m).add(V(0.06 + f * 0.4, -0.08 * f, 0.01 * Math.sin(i))); b.scale.setScalar(0.6 + f * 1.2); b.material.opacity = 0.5 * Math.sin(f * Math.PI); });
  return { c: cam([0.05, 1.5, 0.45], [0.08, 1.48, 0.25], [0.6, 1.25, -1.42], [0.6, 1.25, -1.42], k, 46, 4), mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, 'TOT', proj(V(0.72, 0.95, -1.45)), [760, 1250], since(t, Wt('welken'), 0.25)) }; }];
wilt(0);
// 13 Verbesserung Nummer eins: – Straße, Daniel läuft zur Praxis
SH[13] = [(k, t) => { hideAll(); place(dH, [ZX - 5.2 + 1.8 * k, 0.12, 3.7], Math.PI / 2 - 0.25, { walk: t * 7, amp: 0.45 }, 'neutral', t); return { c: camP([-4.4, 1.45, 7.6], [-2.8, 1.45, 7.3], [-4.6, 1.9, 2.8], [-3.0, 1.9, 2.8], k, 52, 8), mode: STREET }; }];
// 14 Ab zum Zahnarzt. – Eingang mit Schild
SH[14] = [(k, t) => { hideAll(); place(dH, [ZX + 2.6 + 1.5 * k, 0.12, 3.6 - 0.4 * k], Math.PI / 2 - 0.5 * k, { walk: t * 7, amp: 0.4 }, 'smug', t); return { c: camP([2.2, 1.5, 8.6], [2.6, 1.55, 8.2], [3.6, 2.5, 2.4], [4.0, 2.5, 2.4], k, 56, 7), mode: STREET }; }];
// 15 Der Zahnarzt schaut einmal rein … und setzt eine Gasmaske auf.
const docSide = [-0.48, 0, 0.62];
SH[15] = [(k, t) => { hideAll(); const d = chairPose(dH, 'shock', t, 1); mm.visible = true; docAt(docSide, Math.PI, 'neutral', t); reach(d, 0.6); return { c: camP([0.9, 1.8, 1.7], [0.8, 1.75, 1.55], [-0.45, 1.15, 0.3], [-0.45, 1.15, 0.3], k, 50, 4), mode: PRAXIS }; },
  (k, t) => { hideAll(); const d = chairPose(dH, 'shock', t, 1); gm.visible = since(t, Wt('gasmaske') - 0.15, 0.1) > 0; mm.visible = !gm.visible; const b = docAt([-1.0, 0, 0.9], 0.6, 'shock', t); const h = head(b, 0.14);
    return { c: cam([h.x + 0.48, h.y + 0.02, h.z + 0.78], [h.x + 0.4, h.y + 0.02, h.z + 0.66], [h.x, h.y - 0.03, h.z], [h.x, h.y - 0.03, h.z], k, 46, 3), mode: PRAXIS, draw: x => HUD.fixStamp(x, s, W, H, 'ZAHNARZT', clamp((t - Wt('auf') - 0.15) / 1.0)) }; }];
// 16 Verbesserung Nummer zwei: – Raum weit
SH[16] = [(k, t) => { hideAll(); const d = chairPose(dH, 'angst', t, 0.8); gm.visible = true; onHead(fl, d, [0, 0.09, 0.19]); docAt(docSide, Math.PI, 'neutral', t); reach(d, 0.75); return { c: camP([1.9, 1.7, 2.05], [1.75, 1.65, 1.9], [-0.3, 0.95, 0.1], [-0.3, 0.95, 0.1], k, 54, 6), mode: PRAXIS }; }];
// 17 Zahnseide. – Faden am Mund
SH[17] = [(k, t) => { hideAll(); const d = chairPose(dH, 'shock', t, 1); gm.visible = true; onHead(fl, d, [0, 0.09 + 0.004 * Math.sin(t * 30), 0.19]); docAt(docSide, Math.PI, 'neutral', t); reach(d, 0.75); const m = mouthP(d);
  return { c: mouthCam(d, k, 0.62, 0.5, 0.12, 0.04, 40), mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, 'ZAHNSEIDE', proj(wpos(fl, [0.12, 0, 0])), [760, 560], since(t, S(17), 0.25)) }; }];
// 18 Zum allerersten Mal. – Daniel panisch
SH[18] = [(k, t) => { hideAll(); const d = chairPose(dH, 'angst', t, 0.8); gm.visible = true; onHead(fl, d, [0, 0.09 + 0.004 * Math.sin(t * 30), 0.19]); docAt(docSide, Math.PI, 'neutral', t); reach(d, 0.75); const sk = shake(t, S(18) + 0.1, 0.012); const c = mouthCam(d, k, 0.85, 0.7, -0.1, 0.1, 42); c.pos.add(sk); c.target = head(d, 0.14);
  return { c, mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, '1. MAL', proj(head(d, 0.4)), [540, 480], since(t, Wt('allerersten'), 0.25)) }; }];
// 19 Pizza von Silvester – Stück am Faden
SH[19] = [(k, t) => { hideAll(); const d = chairPose(dH, 'shock', t, 1); gm.visible = true; const pull = ease(clamp(k * 1.6)); onHead(fl, d, [0, 0.09, 0.19 + 0.08 * pull]); onHead(pz, d, [-0.03, 0.07, 0.2 + 0.08 * pull], [0.2, 0.4, 0.1 + Math.sin(t * 3) * 0.2]);
  const b = docAt(docSide, Math.PI, 'neutral', t); reach(d, 0.75); const fp = wpos(pz);
  return { c: mouthCam(d, k, 0.55, 0.45, -0.06, 0.02, 40), mode: PRAXIS, draw: x => { HUD.arrowLabel(x, s, 'SILVESTER 🍕', proj(fp), [300, 560], since(t, Wt('pizza'), 0.25)); HUD.fixStamp(x, s, W, H, 'ZAHNSEIDE', clamp((t - Wt('silvester') - 0.35) / 1.0)); } }; }];
// 20 Verbesserung Nummer drei: – Zahnarzt mit Bleaching-Gerät
SH[20] = [(k, t) => { hideAll(); const d = chairPose(dH, 'angst', t); mm.visible = true; onHead(uv, d, [0, 0.09, 0.3], [0, Math.PI, Math.PI]); uv.scale.setScalar(0.75); docAt(docSide, Math.PI - 0.2, 'grin', t); reach(d, 0.7); return { c: camP([0.9, 1.65, 1.95], [0.8, 1.6, 1.75], [-0.4, 1.05, 0.15], [-0.4, 1.05, 0.15], k, 50, 5), mode: PRAXIS }; }];
// 21 Bleaching. – Gerät vor dem Mund (noch aus)
SH[21] = [(k, t) => { hideAll(); const d = chairPose(dH, 'grin', t, 0.9); mm.visible = true; onHead(uv, d, [0, 0.07, 0.3 - 0.05 * ease(k)], [0, Math.PI, Math.PI]); uv.scale.setScalar(0.75); docAt(docSide, Math.PI, 'neutral', t); reach(d, 0.75); return { c: mouthCam(d, k, 0.85, 0.7, 0.3, 0.1, 42), mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, 'BLEACHING', proj(wpos(uv)), [760, 560], since(t, S(21) + 0.1, 0.25)) }; }];
// 22 Die blaue Lampe geht an. – UV-Licht
SH[22] = [(k, t) => { hideAll(); const d = chairPose(dH, 'grin', t, 0.9); mm.visible = true; onHead(uv, d, [0, 0.07, 0.25], [0, Math.PI, Math.PI]); uv.scale.setScalar(0.75); docAt(docSide, Math.PI, 'neutral', t); reach(d, 0.75); const on = since(t, Wt('an') - 0.1, 0.08) > 0; P.uv(on); uv.userData.glow.emissiveIntensity = on ? 3.5 : 0;
  return { c: mouthCam(d, k, 0.95, 0.8, 0.45, 0.15, 44), mode: on ? UV : PRAXIS }; }];
// 23 Zehn Minuten später: – Wanduhr dreht vor
SH[23] = [(k, t) => { hideAll(); chairPose(dH, 'grin', t, 0.9); if (CLOCK) CLOCK.rotation.z = -k * 4; return { c: camP([-1.2, 2.3, -1.3], [-1.2, 2.3, -1.45], [-1.2, 2.3, -2.1], [-1.2, 2.3, -2.1], k, 40, 3), mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, '+10 MIN', proj(V(ZX - 1.2, 2.1, -2.0)), [540, 1250], since(t, S(23), 0.25)) }; }];
// 24 So weiß, dass der Zahnarzt eine Sonnenbrille braucht.
SH[24] = [(k, t) => { hideAll(); const d = chairPose(dL, 'grin', t, 0.9); glitter(d, t, 0.06); return { c: mouthCam(d, k, 0.7, 0.55, 0.05, 0.03, 40), mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, 'WEISS', proj(mouthP(d)), [300, 560], since(t, Wt('weiß', 1), 0.25)) }; },
  (k, t) => { hideAll(); chairPose(dL, 'grin', t, 0.9); mm.visible = true; sg.visible = since(t, Wt('sonnenbrille') - 0.1, 0.1) > 0; const b = docAt([-1.0, 0, 0.9], 0.6, sg.visible ? 'smug' : 'shock', t, {}); const h = head(b, 0.17);
    return { c: cam([h.x + 0.45, h.y + 0.02, h.z + 0.72], [h.x + 0.38, h.y + 0.02, h.z + 0.6], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 44, 3), mode: PRAXIS }; }];
// 25 Und die Lücke wird gefüllt.
SH[25] = [(k, t) => { hideAll(); const fill = since(t, Wt('gefüllt') - 0.05, 0.1) > 0; const d = chairPose(fill ? dG : dL, 'grin', t, 0.95); const gp = wpos(d.userData.mouthG, [0.012, 0.007, 0.024]); if (fill) glitter(d, t, 0.06);
  return { c: mouthCam(d, k, 0.62, 0.5, 0.0, 0.03, 40), mode: PRAXIS, draw: x => { HUD.arrowLabel(x, s, fill ? 'LÜCKE ZU ✓' : 'LÜCKE', proj(gp), [760, 560], since(t, Wt('lücke', 1), 0.25)); HUD.fixStamp(x, s, W, H, 'BLEACHING', clamp((t - Wt('gefüllt') - 0.35) / 1.0)); } }; }];
// 26 Das Ergebnis: – Daniel steht auf, Spiegel
SH[26] = [(k, t) => { hideAll(); const d = place(dG, [ZX + 0.6, 0, 0.9], 0.15, {}, 'smug', t); const h = head(d, 0.15); docAt([-0.6, 0, 0.9], 0.5, 'grin', t, {}); mm.visible = true; return { c: cam([h.x + 0.1, h.y - 0.05, h.z + 1.6], [h.x + 0.08, h.y - 0.03, h.z + 1.2], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.05, h.z], k, 44, 4), mode: PRAXIS }; }];
// 27 Ein Lächeln. – Glitzer
SH[27] = [(k, t) => { hideAll(); const d = place(dG, [ZX + 0.6, 0, 0.9], 0.1, {}, 'grin', t); d.userData.setMouthOpen(0.6); glitter(d, t, 0.08); const h = head(d, 0.12); return { c: cam([h.x + 0.08, h.y + 0.02, h.z + 0.75], [h.x + 0.06, h.y + 0.02, h.z + 0.6], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 42, 2), mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, 'LÄCHELN ✓', proj(mouthP(d)), [540, 1250], since(t, S(27) + 0.15, 0.25)) }; }];
// 28 Zum ersten Mal seit Jahren – vor dem Fenster, Straße hinter ihm
SH[28] = [(k, t) => { hideAll(); const d = place(dG, [ZX + 0.2, 0, 1.6], Math.PI - 0.15, { present: true }, 'grin', t); d.userData.setMouthOpen(0.6); const h = head(d, 0.1); return { c: cam([h.x - 0.2, h.y + 0.05, h.z - 1.5], [h.x - 0.15, h.y + 0.05, h.z - 1.25], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.1, h.z], k, 46, 3), mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, 'SEIT 2019', proj(head(d, 0.4)), [540, 480], since(t, Wt('jahren'), 0.25)) }; }];
// 29 Aber dann: / 30 Pickel fallen noch mehr auf
SH[29] = [(k, t) => { hideAll(); const d = place(dG, [ZX + 0.2, 0, 1.6], Math.PI - 0.15, {}, 'grin', t); const h = head(d, 0.15); return { c: cam([h.x - 0.1, h.y, h.z - 1.0], [h.x - 0.08, h.y, h.z - 0.85], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: PRAXIS }; }];
SH[30] = [(k, t) => { hideAll(); const d = place(dG, [ZX + 0.2, 0, 1.6], Math.PI - 0.15, {}, 'grin', t); d.userData.setMouthOpen(0.7); const h = head(d, 0.14); const ck = wpos(d.userData.head, [0.085, 0.12, 0.15]);
  return { c: cam([h.x - 0.08, h.y, h.z - 0.8], [h.x - 0.06, h.y, h.z - 0.65], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 40, 2), mode: PRAXIS, draw: x => { HUD.arrowLabel(x, s, 'WEISS ✓', proj(mouthP(d)), [300, 1480], since(t, Wt('weißen'), 0.25)); HUD.arrowLabel(x, s, 'PICKEL', proj(ck), [760, 520], since(t, Wt('pickel'), 0.25)); } }; }];
// 31–33 Stand nach Tag 5 – vor der Praxis, Regler 28 → 34
const meter = t => x => HUD.chadMeter(x, s, 28, 34, clamp((t - S(31)) / 2.6), { y: 520, titel: 'STAND NACH TAG 5' });
SH[31] = [(k, t) => { hideAll(); place(dG, [ZX + 1.6, 0.12, 3.4], 0.05, { present: true }, 'grin', t); return { c: camP([1.7, 1.3, 7.6], [1.7, 1.3, 7.3], [1.6, 1.5, 3.0], [1.6, 1.5, 3.0], k, 46, 6), mode: STREET, draw: meter(t) }; }];
SH[32] = [(k, t) => { hideAll(); const d = place(dG, [ZX + 1.6, 0.12, 3.4], 0.05, {}, 'grin', t); d.userData.setMouthOpen(0.6); glitter(d, t, 0.08); const h = head(d, 0.15); return { c: cam([h.x + 0.15, h.y - 0.1, h.z + 1.8], [h.x + 0.12, h.y - 0.1, h.z + 1.6], [h.x, h.y + 0.08, h.z], [h.x, h.y + 0.08, h.z], k, 44, 3), mode: STREET, draw: meter(t) }; }];
SH[33] = [(k, t) => { hideAll(); const d = place(dG, [ZX + 1.6, 0.12, 3.4], 0.05, {}, 'smug', t); return { c: camP([1.65, 0.95, 5.6], [1.65, 1.0, 5.3], [1.6, 0.85, 3.4], [1.6, 0.9, 3.4], k, 50, 5), mode: STREET, draw: x => { meter(t)(x); HUD.arrowLabel(x, s, 'NOCH NICHT', proj(V(ZX + 1.6, 0.95, 3.55)), [540, 1300], since(t, Wt('rest'), 0.25)); } }; }];
// 34 Und jetzt ihr: – Blick in die Kamera
SH[34] = [(k, t) => { hideAll(); const d = place(dG, [ZX + 1.6, 0.12, 3.4], 0.0, {}, 'grin', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.9], [h.x, h.y - 0.02, h.z + 1.15], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: STREET }; }];
// 35 Haut oder Brille? / 36 Kommentiert ein Wort.
const VOPTS = [{ wort: 'HAUT', zeile: 'Mehr Pickel als Discord-Freunde.' }, { wort: 'BRILLE', zeile: 'Gläser dick wie Flaschenböden.' }];
const v = (k, t, p0, p1) => { hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i)); return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: STUDIO, draw: x => HUD.voteOverlay(x, s, W, H, VOPTS, { t }) }; };
SH[35] = [(k, t) => v(k, t, [-300, 1.0, 8.4], [-300, 1.0, 7.8])];
SH[36] = [(k, t) => v(k, t, [-300, 1.0, 7.8], [-300, 1.0, 7.4])];

// ---------- Untertitel ----------
const NUM = { zehn: '10', zwei: '2', eins: '1', drei: '3', fünf: '5' };
const KEY = { daniel: 'gelb', stinkt: 'rot', fliegen: 'rot', problem: 'rot', '10': 'gelb', 'discord-freundin': 'lila', lea: 'pink', wirklich: 'rot', helfen: 'gruen', geduscht: 'gruen', haare: 'gruen', sitzen: 'gruen', knapp: 'gelb', verloren: 'rot', zähne: 'gelb', probleme: 'rot', gelb: 'gelb', käse: 'gelb', lücke: 'rot', atem: 'rot', pflanzen: 'gruen', welken: 'rot', verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', '3': 'gruen', zahnarzt: 'blau', gasmaske: 'rot', zahnseide: 'blau', allerersten: 'rot', pizza: 'gelb', silvester: 'gelb', bleaching: 'blau', blaue: 'blau', lampe: 'blau', minuten: 'gelb', weiß: 'weiss', sonnenbrille: 'gelb', gefüllt: 'gruen', ergebnis: 'gelb', lächeln: 'gruen', lächelt: 'gruen', jahren: 'gelb', weißen: 'gruen', pickel: 'rot', '5': 'gelb', strahlen: 'gruen', rest: 'rot', haut: 'gelb', brille: 'gelb', wort: 'gelb' };
const CAPS = [];
SN.forEach((se, si) => { const ws = se.words; let g = [];
  const flush = (endT) => { if (!g.length) return; CAPS.push({ t0: g[0].start, t1: endT, si, words: g.map(w => { let raw = w.w.toLowerCase(); const core = raw.replace(/[^a-zäöüß0-9-]/g, ''); const disp = NUM[core] ? raw.replace(core, NUM[core]) : raw; const key = NUM[core] || core; return [disp, KEY[key] || 0]; }) }); g = []; };
  ws.forEach((w) => { if (g.length && (g.length >= 3 || /[,.:?!]$/.test(g[g.length - 1].w) || w.w.length > 13)) flush(w.start); g.push(w); });
  flush(si + 1 < SN.length ? Math.min(se.end + 0.35, SN[si + 1].start) : DUR); });
const CAPY = { 6: 0.8, 7: 0.8, 31: 0.68, 32: 0.68, 33: 0.68, 35: 0.62, 36: 0.62 };

// ---------- Frame ----------
function shotAt(t) { for (let i = 0; i < SN.length; i++) { const a = i === 0 ? 0 : S(i) - 0.04, b = i + 1 < SN.length ? S(i + 1) - 0.04 : DUR + 1; if (t >= a && t < b) { const n = SH[i].length; const j = Math.min(n - 1, Math.floor((t - a) / (b - a) * n)); const sa = a + (b - a) * j / n, sb = a + (b - a) * (j + 1) / n; return { i, j, k: (t - sa) / (sb - sa) }; } } return { i: SN.length - 1, j: 0, k: 1 }; }
window.renderFrame = (n) => { const t = n / FPS; const { i, j, k } = shotAt(t); roachAt(ROACH0.p, ROACH0.ry); const r = SH[i][j](clamp(k), t);
  const m = E.setMode('inside', r.mode); E.render(r.c, m); E.cam.updateMatrixWorld(); ox.clearRect(0, 0, W, H); ox.drawImage(E.renderer.domElement, 0, 0); if (r.draw) r.draw(ox);
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (c) HUD.captionSoft(ox, s, W, H, c.words, t - c.t0, CAPY[c.si] ?? 0.64);
  return { i, j }; };
window.FRAMES = Math.round(DUR * FPS);
window.VIEWS = []; SN.forEach((se, i) => { const a = i === 0 ? 0 : S(i) - 0.04, b = i + 1 < SN.length ? S(i + 1) - 0.04 : DUR; SH[i].forEach((_, j) => { const tm = a + (b - a) * (j + 0.6) / SH[i].length; window.VIEWS.push({ name: `s${String(i).padStart(2, '0')}_${j}`, t: tm }); }); });
window.renderView = async (q) => { window.renderFrame(Math.round(window.VIEWS[q].t * FPS)); };
window.ready = true;
