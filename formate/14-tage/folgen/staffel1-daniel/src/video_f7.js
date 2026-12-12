// Folge 7 „Tag 7 von 14“ – Brille (Verlierer Abstimmung 3): Flaschenboden-Gläser, Klebeband-Bügel, Brille seit der 5. Klasse,
// Optiker „Optik Scharfblick“: Garderobenständer begrüßt, Sehtafel nur Zeile 1, dünne Gläser, Gestell-Probe (Stern/Ski/Monokel) → schlicht schwarz.
// Kettenreaktion: scharf sehen → Gameshirt + Bart fallen auf. Timing aus f7/plan/timeline.json
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { createDaniel, pose, TAG1 } from './daniel.js';
import { buildZimmer } from './zimmer.js';
import { buildOptiker, OX, glasses, lensDisc, tapeOnArm } from './optiker.js';
import { labCoat } from './zahnarzt.js';
import { T, M, box, cyl, sphere } from './tex.js';
import * as HUD from './hud.js';

const TL = await (await fetch('/f7/plan/timeline.json')).json(); const SN = TL.sentences; const DUR = TL.duration; const FPS = 30;
const E = await createEngine(); const { W, H } = E; const s = W / 1080;
await document.fonts.load('bold 60px "Comic Relief"').catch(() => {}); await document.fonts.load('40px "Noto Color Emoji"').catch(() => {}); await document.fonts.load('bold 60px Poppins').catch(() => {});
// Ausgabe-Canvas als ERSTES Canvas (render_hq.mjs liest document.querySelector('canvas'))
const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H; document.body.prepend(out); const ox = out.getContext('2d');
const V = (...a) => new THREE.Vector3(...a);
const ease = k => { k = Math.max(0, Math.min(1, k)); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ZX = OX;

// ---------- Licht ----------
const NIGHT = { skyTop: 0x0a1028, skyHor: 0x1a2448, fog: 0x0a1028, fogD: 0.0, key: [0x9ab4ff, 0.45, [0.3, 0.9, 0.5]], hemi: [0x7a8ed0, 0x3a2a3a, 1.0], fill: 0.18, rim: [0x8ab0ff, 0.6], env: 0.35, clouds: false, stars: false, vig: 0.3, bloom: 0.32, exp: 1.12, sat: 1.18, con: 1.06 };
const DAYROOM = { skyTop: 0x3f86e8, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.0015, key: [0xfff1dc, 1.6, [-0.15, 0.85, -0.55]], hemi: [0xf2f6ff, 0xc8b49a, 1.15], fill: 0.4, rim: [0xfff0d0, 0.4], env: 0.8, clouds: true, stars: false, vig: 0.14, bloom: 0.16, exp: 1.0, sat: 1.15, con: 1.05 };
const STUDIO = { skyTop: 0x4fa3f0, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.0, key: [0xfff1dc, 2.4, [-0.3, 0.7, 0.9]], hemi: [0xeaf2ff, 0x9a8a78, 1.15], fill: 0.55, rim: [0xffffff, 0.9], env: 0.8, clouds: false, stars: false, vig: 0.08, bloom: 0.08, exp: 1.0, sat: 1.12, con: 1.05 };
const PHOTO = { skyTop: 0x5aa0f0, skyHor: 0xd8ecff, fog: 0xdcecff, fogD: 0.002, key: [0xffe8c8, 2.6, [-0.5, 0.6, 0.8]], hemi: [0xeaf2ff, 0xa89880, 1.1], fill: 0.4, rim: [0xfff0d0, 0.5], env: 0.8, clouds: true, stars: false, vig: 0.1, bloom: 0.12, exp: 1.02, sat: 1.0, con: 1.0 };
const SHOP = { skyTop: 0x4f96ee, skyHor: 0xd2eaff, fog: 0xdcecff, fogD: 0.0025, key: [0xfff4e6, 1.5, [0.3, 0.75, 0.8]], hemi: [0xfff6f0, 0x9a8a88, 0.9], fill: 0.32, rim: [0xfff0e0, 0.45], env: 0.6, clouds: true, stars: false, vig: 0.18, bloom: 0.07, exp: 0.86, sat: 1.12, con: 1.08 };
const STREET = { skyTop: 0x3f8ae8, skyHor: 0xcfe8ff, fog: 0xd8ecff, fogD: 0.004, key: [0xfff1dc, 2.7, [-0.45, 0.75, 0.55]], hemi: [0xd8ecff, 0xb8a890, 1.1], fill: 0.35, rim: [0xcfe0ff, 0.5], env: 0.8, clouds: true, stars: false, vig: 0.15, bloom: 0.16, exp: 1.0, sat: 1.12, con: 1.06 };

// ---------- Zustände ----------
const HEUTE = { ...TAG1, stink: 0, fliegen: 0, haarFett: 0, fettHaut: 0, pickel: 0, flecken: 0.5, naegel: 0, frisur: 'mittelscheitel', monobraue: 0, headset: false, zaehne: 0 };   // Stand nach Folge 6 (GLATT)
const OHNE = { ...HEUTE, brille: 'keine', augen: 'schoen' };   // beim Gestell-Anprobieren (neue Augen, Nils 13.12.)
const NEU = { ...HEUTE, brille: 'boston', augen: 'schoen' };   // Stand nach Tag 7: Boston-Brille + schönere Augen (Nils 13.12.)
const HEUTE_S = { ...HEUTE, augen: 'schoen' };                 // alte Brille, dünne Gläser, neue Augen
const OPT = { ...TAG1, pickel: 0, fettHaut: 0, augenringe: 0, blass: 0.1, muede: 0, haarFett: 0, frisur: 'buzz', bart: 0, monobraue: 0, bauchhaare: 0, rueckenhaare: 0, bauch: 0.15, doppelkinn: 0, buckel: 0, fliegen: 0, stink: 0, zaehne: 0, naegel: 0, flecken: 0, oberteil: 'hemd', hose: 'jeans', schuhe: 'sneaker', headset: false, brille: 'neu', hautfarbe: 0.35 };

// ---------- Welt ----------
const Z = buildZimmer(E); const P = buildOptiker(E); const PA = P.A;
const d1 = createDaniel(TAG1), dH = createDaniel(HEUTE), dHs = createDaniel(HEUTE_S), dK = createDaniel(OHNE), dN = createDaniel(NEU), opt = createDaniel(OPT);
const persons = [d1, dH, dHs, dK, dN, opt]; persons.forEach(d => E.scene.add(d));
// Optikerin: Kittel, blonder Zopf, Ohrringe
labCoat(opt); { const hm = new THREE.MeshStandardMaterial({ color: 0xd8b060, roughness: 0.7 }); opt.userData.head.add(sphere(0.07, hm, 0, 0.3, -0.13, 18)); const tail = cyl(0.035, 0.02, 0.22, hm, 0, 0.18, -0.2, 12); tail.rotation.x = 0.35; opt.userData.head.add(tail);
  for (const sx of [-1, 1]) { const fr = sphere(0.03, hm, sx * 0.1, 0.3, 0.09, 10); fr.scale.set(1.4, 0.7, 1); opt.userData.head.add(fr); opt.userData.head.add(sphere(0.012, M({ color: 0x9ad0ff, metalness: 0.6, roughness: 0.2 }), sx * 0.162, 0.105, 0.0, 8)); } }
// alte Brille: Klebeband am rechten Bügel (bei d1 und dH)
const tapeH = tapeOnArm(1); dH.userData.head.add(tapeH); d1.userData.head.add(tapeOnArm(1)); dHs.userData.head.add(tapeOnArm(1));
const bigEyes = (d, g) => d.userData.eyes.forEach(e => e.scale.setScalar(g));
// Brillen zum Anprobieren (an dK) + Requisiten
const gStern = glasses('stern'), gSki = glasses('ski'), gMono = glasses('monokel'), gRund = glasses('rund', 0xc8302a);
const lensThin = lensDisc(false);
// Ehrenplatz: alte Brille auf Sockel mit Schild (Schreibtisch im Zimmer, neben dem Wecker)
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const shrine = new THREE.Group(); E.scene.add(shrine); { shrine.add(box(0.2, 0.07, 0.14, M({ color: 0x3a2a1a, roughness: 0.4 }), 0, 0.035, 0, 0.01)); shrine.add(box(0.16, 0.02, 0.11, M({ color: 0x8a1a2a, roughness: 0.9 }), 0, 0.08, 0, 0.005));
  const old = glasses('rund', 0x1a1a1a); old.scale.setScalar(1.15); old.position.set(0, 0.09 - 0.185 * 1.15 + 0.06, -0.178 * 1.15 + 0.02); shrine.add(old); const tp = tapeOnArm(1); tp.scale.setScalar(1.15); tp.position.multiplyScalar(1.15).add(old.position); shrine.add(tp);
  for (const sx of [-1, 1]) { const d = cyl(0.05, 0.05, 0.02, new THREE.MeshPhysicalMaterial({ color: 0xdde6c8, roughness: 0.04, transparent: true, opacity: 0.5, depthWrite: false }), sx * 0.069, 0.09 + 0.06, 0.03, 24); d.rotation.x = Math.PI / 2; shrine.add(d); }
  const [c, x] = cv(256, 64); x.fillStyle = '#d8b040'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#3a2a10'; x.font = 'bold 30px Poppins'; x.textAlign = 'center'; x.fillText('2008 – 2026', 128, 44); const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.03), new THREE.MeshStandardMaterial({ map: ctex(c), metalness: 0.5, roughness: 0.3 })); pl.position.set(0, 0.035, 0.071); shrine.add(pl); }
shrine.position.set(0.12, 0.77, -1.5); shrine.rotation.y = 0.15;
// Wecker (seit F6 auf dem Schreibtisch)
const clock = new THREE.Group(); E.scene.add(clock); { clock.add(box(0.2, 0.11, 0.08, M({ color: 0x2a2c34, roughness: 0.4 }), 0, 0.055, 0, 0.02)); const [c, x] = cv(512, 256); x.fillStyle = '#081008'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#ff4a3a'; x.font = 'bold 150px Poppins'; x.textAlign = 'center'; x.fillText('21:30', 256, 150); x.font = 'bold 54px Poppins'; x.fillStyle = '#ffd43b'; x.fillText('SKINCARE ⏰', 256, 226);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.085), new THREE.MeshStandardMaterial({ map: ctex(c), emissive: 0xffffff, emissiveMap: ctex(c), emissiveIntensity: 0.9 })); scr.position.set(0, 0.058, 0.041); clock.add(scr); }
clock.position.set(0.48, 0.77, -1.5); clock.rotation.y = 0.25;
// Glitzer
const sparks = new THREE.Group(); E.scene.add(sparks); { const sm = new THREE.MeshBasicMaterial({ color: 0xfff6c0 }); for (let i = 0; i < 14; i++) { const st = new THREE.Group(); st.add(box(0.06, 0.012, 0.012, sm), box(0.012, 0.06, 0.012, sm)); st.userData.o = [Math.cos(i * 2.4) * 0.3, (i % 5) * 0.08 - 0.1, Math.sin(i * 2.4) * 0.12 + 0.15, i * 0.37]; sparks.add(st); } }
// Abstimmung (x = −300): OUTFIT vs BART (wie F6)
function voteSet(x, st, propL, propR) { const g = new THREE.Group(); g.position.set(x, 0, 0); E.scene.add(g);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(HUD.voteBackground(['#8a4ad0', '#d0823a'])), toneMapped: false })); bg.material.map.colorSpace = THREE.SRGBColorSpace; bg.position.set(0, 1.1, -1.2); g.add(bg);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.ShadowMaterial({ opacity: 0.35 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const L = createDaniel(st), R = createDaniel(st); g.add(L, R); L.position.set(-0.5, 0, 0); R.position.set(0.5, 0, 0); L.rotation.y = 0.18; R.rotation.y = -0.18; L.userData.setFace('grin'); R.userData.setFace('angst'); pose(L, { hold: true }); pose(R, { hold: true });
  L.userData.hands[0].add(propL); R.userData.hands[0].add(propR); return { g, L, R }; }
const shirtP = new THREE.Group(); { shirtP.add(box(0.2, 0.03, 0.16, M({ color: 0x3a6ad0, roughness: 0.8 }), 0, 0, 0, 0.01)); shirtP.add(box(0.2, 0.032, 0.03, M({ color: 0xf4f4f0, roughness: 0.8 }), 0, 0, 0.03)); shirtP.add(box(0.05, 0.034, 0.03, M({ color: 0xf0c02a }), 0.04, 0, -0.03)); } shirtP.scale.setScalar(1.7); shirtP.position.set(0, -0.1, 0.08); shirtP.rotation.x = 0.5;
const trimP = new THREE.Group(); { trimP.add(box(0.035, 0.13, 0.025, M({ color: 0x1a1a1e, roughness: 0.4 }), 0, 0, 0, 0.01)); trimP.add(box(0.04, 0.02, 0.02, M({ color: 0xc8ccd2, metalness: 0.85, roughness: 0.25 }), 0, 0.075, 0)); for (let i = 0; i < 6; i++) trimP.add(box(0.004, 0.012, 0.004, M({ color: 0xd8dce2, metalness: 0.9 }), -0.016 + i * 0.0065, 0.09, 0)); trimP.add(box(0.012, 0.012, 0.004, M({ color: 0x3ddc84, emissive: 0x3ddc84, emissiveIntensity: 0.6 }), 0, 0.02, 0.014)); } trimP.scale.setScalar(1.8); trimP.position.set(0, -0.06, 0.05);
const VS = voteSet(-300, NEU, shirtP, trimP);

// ---------- Helfer ----------
const PROPS = [gStern, gSki, gMono, gRund, lensThin];
function hideAll() { PA.phoropter.visible = true; persons.forEach(d => { d.visible = false; d.position.set(0, -50, 0); d.userData.setMouthOpen(0); d.userData.eyes?.forEach(e => e.scale.setScalar(1)); d.userData.head.rotation.set(0, 0, 0); }); PROPS.forEach(o => o.parent && o.parent.remove(o));
  sparks.visible = false; shrine.visible = true; }
function place(d, p, ry = 0, ps = {}, face = 'neutral', t = 0) { d.visible = true; d.position.set(...p); d.rotation.set(0, ry, 0); d.userData.setFace(face); pose(d, ps); d.userData.update(t); d.updateMatrixWorld(true); return d; }
function proj(v) { const p = v.clone().project(E.cam); if (p.z > 1) return null; return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
const wpos = (o, l = [0, 0, 0]) => { o.updateMatrixWorld(true); return o.localToWorld(V(...l)); };
const L3 = (a, b, k) => V(...a).lerp(V(...b), ease(k));
const cam = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => ({ pos: L3(p0, p1, k), target: L3(t0, t1, k), fov, shadow });
const camP = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => cam([ZX + p0[0], p0[1], p0[2]], [ZX + p1[0], p1[1], p1[2]], [ZX + t0[0], t0[1], t0[2]], [ZX + t1[0], t1[1], t1[2]], k, fov, shadow);
let zState = ''; function room(st) { clock.visible = st.muell === 0; shrine.visible = false; const full = { muell: 1, schimmel: 1, rollladen: 0, kakerlake: true, licht: 'nacht', bettAlt: 1, ...st }; const key = JSON.stringify(full); if (key !== zState) { Z.set(full); zState = key; } }
const S = i => SN[i].start; const Wt = (word, n = 0) => { let c = 0; for (const se of SN) for (const w of se.words) if (w.w.toLowerCase().replace(/[^a-zäöüß-]/g, '') === word) { if (c === n) return w.start; c++; } return 0; };
const since = (t, t0, d = 0.25) => clamp((t - t0) / d);
const head = (d, y = 0.17) => wpos(d.userData.head, [0, y, 0]);
const mouthP = d => wpos(d.userData.head, [0, 0.08, 0.16]);
const ROACH0 = { p: V(-1.0, 0.32, 0.5), ry: 0.7 }; const PIL = V(-1.68, 0.66, -1.62);
function roachAt(p, ry) { Z.roach.position.copy(p); Z.roach.rotation.y = ry; }
function karo(x) { x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(90,130,200,0.35)'; x.lineWidth = 2 * s; for (let i = 0; i < W; i += 36 * s) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j < H; j += 36 * s) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); } }
const tag1 = (t) => x => HUD.badge(x, s, 'TAG 1', since(t, 0, 0.2), HUD.COL.rot);
const shake = (t, t0, amp = 0.04) => { const e = Math.max(0, 1 - (t - t0) / 0.6); return e > 0 && t >= t0 ? V(Math.sin(t * 61) * amp * e, Math.sin(t * 47 + 1) * amp * e, 0) : V(0, 0, 0); };
const glitter = (d, t, y = 0.1) => { sparks.visible = true; const h = head(d, y); sparks.position.copy(h); sparks.children.forEach(st => { const [ox, oy, oz, ph] = st.userData.o; const f = (t * 0.7 + ph) % 1; st.position.set(ox * (1 + f * 0.3), oy + f * 0.2, oz); st.scale.setScalar(Math.sin(f * Math.PI) * 1.2); st.rotation.z = f * 3; }); };
function glint(x, p, k, size = 60) { if (!p || k <= 0) return; x.save(); x.translate(p[0], p[1]); x.rotate(k * 1.2); const r = size * s * (0.6 + 0.4 * Math.sin(k * 9)); x.fillStyle = 'rgba(255,255,240,0.95)'; x.shadowColor = '#fff'; x.shadowBlur = 20 * s; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, rr = i % 2 ? r * 0.18 : r; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); x.fill(); x.restore(); }
function faceCam(d, k, dist0, dist1, side = 0.0, up = 0.0, fov = 40, y = 0.15) { const m = wpos(d.userData.head, [0, y, 0.14]); const n = wpos(d.userData.head, [0, y, 1]).sub(wpos(d.userData.head, [0, y, 0])).normalize(); const sideV = V(n.z, 0, -n.x); const p0 = m.clone().addScaledVector(n, dist0).addScaledVector(sideV, side).add(V(0, up, 0)), p1 = m.clone().addScaledVector(n, dist1).addScaledVector(sideV, side * 0.9).add(V(0, up, 0)); return { pos: p0.lerp(p1, ease(k)), target: m.clone(), fov, shadow: 2 }; }
function holdUp(d, o, p = [0, -0.07, 0.04], r = [0, 0, 0]) { d.userData.arms[0].rotation.set(-1.7, 0, 0.45); d.userData.elbows[0].rotation.set(-1.3, 0, 0); d.userData.hands[0].add(o); o.position.set(...p); o.rotation.set(...r); d.updateMatrixWorld(true); return o; }
function wave(d, t) { const a = d.userData.arms[1]; a.rotation.set(-0.3, 0, -2.5); d.userData.elbows[1].rotation.set(-0.3 - 0.5 * (0.5 + 0.5 * Math.sin(t * 16)), 0, 0); d.updateMatrixWorld(true); }
// Foto „klasse 5b · 2008“: kleiner Daniel mit derselben Brille
let snap = null; { const dY = createDaniel({ ...TAG1, bauch: 0.3, frisur: 'mittelscheitel', oberteil: 'tshirt', pickel: 0, augenringe: 0, muede: 0, monobraue: 0.3, headset: false, haarFett: 0.2, fettHaut: 0, stink: 0, fliegen: 0, naegel: 0, flecken: 0, doppelkinn: 0, buckel: 0.2, bart: 0, brille: 'alt' }); E.scene.add(dY); dY.scale.setScalar(0.72);
  const ph = new THREE.Group(); ph.position.set(60, 0, 0); E.scene.add(ph); const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), M({ map: T.bricks(0xb86a4a, 4, 3) })); wall.position.set(0, 2.5, -1.2); ph.add(wall); const gr = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), M({ map: T.gravel(0x9a948a, 4) })); gr.rotation.x = -Math.PI / 2; ph.add(gr);
  const bag = new THREE.Group(); bag.add(box(0.3, 0.36, 0.14, M({ color: 0x2a8ad0, roughness: 0.6 }), 0, 0, 0, 0.04), box(0.22, 0.12, 0.03, M({ color: 0xf0c02a, roughness: 0.6 }), 0, -0.08, 0.08, 0.01)); for (const sx of [-1, 1]) bag.add(box(0.035, 0.32, 0.02, M({ color: 0x1a4a8a }), sx * 0.1, 0.02, 0.1)); bag.position.set(0, 0.25, -0.2); dY.userData.torso.add(bag);
  const tut = new THREE.Group(); tut.add(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.55, 20), M({ color: 0xe84a6a, roughness: 0.5 }))); tut.children[0].rotation.x = Math.PI; tut.add(cyl(0.11, 0.1, 0.05, M({ color: 0xf0c02a }), 0, 0.29, 0, 20));
  persons.forEach(d => d.visible = false); Z.root.visible = false; place(dY, [60, 0, 0], 0.15, { hold: true }, 'grin', 0); dY.userData.hands[0].add(tut); tut.position.set(0, 0.05, 0.08); tut.rotation.x = -0.3; dY.updateMatrixWorld(true);
  const m = E.setMode('inside', PHOTO); E.render({ pos: V(60.05, 1.2, 2.0), target: V(60.03, 1.12, 0), fov: 40, shadow: 4 }, m);
  snap = document.createElement('canvas'); snap.width = W; snap.height = H; snap.getContext('2d').drawImage(E.renderer.domElement, 0, 0); dY.visible = false; Z.root.visible = true; zState = ''; }

// ---------- Shots ----------
const SH = [];
const ROOMSTAND = [0.15, 0, 0.35];
const CLEAN = (licht = 'tag') => room({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: licht === 'tag' ? 1 : 0.2, licht });
// 0–4 Hook: Tag-1-Daniel im alten Zimmer (wie F6)
SH[0] = [(k, t) => { hideAll(); room({}); roachAt(ROACH0.p, ROACH0.ry); place(d1, ROOMSTAND, -0.2, {}, 'neutral', t); return { c: cam([-0.1, 1.15, 3.4], [-0.05, 1.15, 2.9], [0.12, 1.0, 0.3], [0.12, 1.05, 0.3], k, 50, 5), mode: NIGHT, draw: tag1(t) }; }];
SH[1] = [(k, t) => { hideAll(); room({}); place(d1, ROOMSTAND, 0.5, {}, 'smug', t); return { c: cam([1.2, 1.25, 2.0], [1.1, 1.2, 1.85], [0.15, 1.05, 0.35], [0.15, 1.05, 0.35], k, 46, 4), mode: NIGHT, draw: x => { tag1(t)(x); HUD.arrowLabel(x, s, 'STINKT', proj(V(0.55, 1.2, 0.45)), [760, 560], since(t, Wt('stinkt'), 0.25)); } }; },
  (k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, -0.25, {}, 'neutral', t); const h = head(d, 0.2); const fly = d.userData.fx.userData.flies[1]; return { c: cam([h.x - 0.25, h.y + 0.1, h.z + 1.4], [h.x - 0.2, h.y + 0.08, h.z + 1.2], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: NIGHT, draw: x => { tag1(t)(x); HUD.arrowLabel(x, s, 'UNTERMIETER', proj(wpos(fly)), [300, 560], since(t, Wt('fliegen'), 0.25)); } }; }];
SH[2] = [(k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x - 0.2, h.y, h.z + 1.5], [h.x - 0.15, h.y, h.z + 1.25], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: x => HUD.trainPanel(x, s, 8, clamp((t - S(2) + 0.05) / 1.9), { y: 420 }) }; }];
SH[3] = [(k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, 0.3, {}, 'neutral', t); const h = head(d); return { c: cam([h.x + 0.6, h.y + 0.05, h.z + 1.3], [h.x + 0.5, h.y + 0.05, h.z + 1.15], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.1, h.z], k, 44, 3), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'WIRKLICH 😬', proj(head(d, 0.36)), [760, 520], since(t, Wt('wirklich'), 0.25)) }; }];
SH[4] = [(k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.9], [h.x, h.y - 0.02, h.z + 1.15], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: NIGHT }; }];
// 5 Inzwischen: Haare, Zähne, Haut – Badge TAG 7
const tag7 = (t) => x => HUD.badge(x, s, 'TAG 7', since(t, S(5), 0.2), HUD.COL.gruen);
SH[5] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dH, ROOMSTAND, -0.1, { present: true }, 'smug', t); const h = head(d, 0.22); return { c: cam([h.x + 0.3, h.y + 0.05, h.z + 1.8], [h.x + 0.22, h.y + 0.04, h.z + 1.5], [h.x, h.y - 0.08, h.z], [h.x, h.y - 0.06, h.z], k, 44, 3), mode: DAYROOM, draw: x => { tag7(t)(x); HUD.arrowLabel(x, s, 'HAARE ✓', proj(head(d, 0.36)), [760, 520], since(t, Wt('haare'), 0.25)); } }; },
  (k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dH, ROOMSTAND, 0.05, {}, 'grin', t); d.userData.setMouthOpen(0.7); glitter(d, t, 0.08); const h = head(d, 0.12); return { c: cam([h.x + 0.12, h.y + 0.02, h.z + 1.1], [h.x + 0.1, h.y + 0.02, h.z + 0.98], [h.x, h.y + 0.02, h.z], [h.x, h.y + 0.02, h.z], k, 42, 3), mode: DAYROOM, draw: x => { tag7(t)(x); HUD.arrowLabel(x, s, 'ZÄHNE ✓', proj(mouthP(d)), [760, 1480], since(t, Wt('zähne'), 0.25)); } }; },
  (k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dH, ROOMSTAND, -0.15, {}, 'smug', t); const h = head(d, 0.16); return { c: cam([h.x - 0.12, h.y + 0.03, h.z + 1.0], [h.x - 0.1, h.y + 0.03, h.z + 0.9], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 42, 2), mode: DAYROOM, draw: x => { tag7(t)(x); HUD.arrowLabel(x, s, 'HAUT ✓', proj(wpos(d.userData.head, [0.09, 0.1, 0.14])), [760, 520], since(t, Wt('haut'), 0.25)); } }; }];
// 6 Und jetzt das, was knapp verloren hat: / 7 Brille. – Kommentar-Karte
const KOMM = (t, k0) => x => { x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, 0, W, H); HUD.comment(x, s, W, H, 'pixelpaule', 'BRILLE!!! mit den gläsern kann er die sonne anzünden 😭', since(t, k0, 0.35), { y: 520, tag: '· Folge 5', likes: '1.736', antwort: true }); };
SH[6] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dH, [-0.3, 0, -0.2], 0.5, {}, 'neutral', t); return { c: cam([0.55, 1.75, 1.9], [0.5, 1.78, 1.82], [-0.55, 0.8, -1.0], [-0.55, 0.8, -1.0], k, 64, 6), mode: DAYROOM, draw: KOMM(t, S(6) + 0.3) }; }];
SH[7] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dH, [-0.3, 0, -0.2], 0.5, {}, 'shock', t); bigEyes(d, 1.3); return { c: cam([0.5, 1.78, 1.82], [0.45, 1.8, 1.75], [-0.55, 0.8, -1.0], [-0.55, 0.8, -1.0], k, 64, 6), mode: DAYROOM, draw: KOMM(t, S(6) + 0.3) }; }];
// 8 Also gut.
SH[8] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, -0.15, { present: true }, 'smug', t); const h = head(d); return { c: cam([h.x + 0.2, h.y - 0.1, h.z + 1.6], [h.x + 0.15, h.y - 0.1, h.z + 1.45], [h.x, h.y - 0.25, h.z], [h.x, h.y - 0.25, h.z], k, 46, 3), mode: DAYROOM }; }];
// 9 Seine Brille hat folgende Probleme:
SH[9] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, 0.0, {}, 'neutral', t); const h = head(d, 0.18); return { c: cam([h.x + 0.25, h.y + 0.05, h.z + 1.3], [h.x + 0.18, h.y + 0.04, h.z + 1.1], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 42, 3), mode: DAYROOM }; }];
// 10 Gläser so dick, dass die Augen doppelt so groß aussehen
SH[10] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, 0.0, {}, 'neutral', t); const g = 1 + 0.45 * ease(since(t, Wt('doppelt') - 0.1, 0.4)); bigEyes(d, g); const h = head(d, 0.185); const sk = shake(t, Wt('groß'), 0.006);
  const c = cam([h.x + 0.03, h.y + 0.01, h.z + 0.9], [h.x + 0.02, h.y + 0.01, h.z + 0.78], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 40, 2); c.pos.add(sk);
  return { c, mode: DAYROOM, draw: x => { HUD.arrowLabel(x, s, 'FLASCHENBÖDEN', proj(wpos(d.userData.head, [0.06, 0.23, 0.18])), [760, 480], since(t, Wt('dick'), 0.25)); HUD.arrowLabel(x, s, 'AUGEN ×2', proj(wpos(d.userData.head, [-0.06, 0.15, 0.18])), [300, 1480], since(t, Wt('doppelt'), 0.25)); } }; }];
// 11 Bügel mit Klebeband
SH[11] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, 0.9, {}, 'smug', t); bigEyes(d, 1.3); const tp = wpos(tapeH); const h = head(d, 0.18);
  return { c: cam([tp.x + 0.55, tp.y + 0.06, tp.z + 0.35], [tp.x + 0.47, tp.y + 0.05, tp.z + 0.3], [tp.x - 0.04, tp.y - 0.01, tp.z - 0.02], [tp.x - 0.04, tp.y - 0.01, tp.z - 0.02], k, 40, 2), mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, 'KLEBEBAND 🩹', proj(tp), [760, 520], since(t, Wt('klebeband') - 0.1, 0.25)) }; }];
// 12 Seit der fünften Klasse – Polaroid kleiner Daniel mit derselben Brille
SH[12] = [(k, t) => { hideAll(); return { c: { pos: V(60.05, 1.2, 2.0), target: V(60.03, 1.12, 0), fov: 40, shadow: 3 }, mode: PHOTO, draw: x => { karo(x); HUD.polaroid(x, s, W, H, snap, 'klasse 5b · 2008', since(t, S(12) - 0.05, 0.4), { y: 860, rot: -0.06 + 0.03 * k }); HUD.arrowLabel(x, s, 'DIESELBE BRILLE', [560 * s, 640 * s], [540, 1500], since(t, Wt('klasse') - 0.1, 0.25)); } }; }];
// 13 Verbesserung Nummer eins: – Straße zum Optiker
SH[13] = [(k, t) => { hideAll(); place(dH, [ZX - 5.2 + 1.8 * k, 0.12, 3.7], Math.PI / 2 - 0.25, { walk: t * 7, amp: 0.45 }, 'neutral', t); return { c: camP([-4.4, 1.45, 7.6], [-2.8, 1.45, 7.3], [-4.6, 1.9, 2.8], [-3.0, 1.9, 2.8], k, 52, 8), mode: STREET }; }];
// 14 Ab zum Optiker. – Eingang mit Schild
SH[14] = [(k, t) => { hideAll(); place(dH, [ZX + 2.6 + 1.5 * k, 0.12, 3.6 - 0.4 * k], Math.PI / 2 - 0.5 * k, { walk: t * 7, amp: 0.4 }, 'smug', t); return { c: camP([1.4, 1.55, 9.0], [1.8, 1.6, 8.6], [2.3, 2.6, 2.4], [2.7, 2.6, 2.4], k, 58, 7), mode: STREET }; }];
// 15 Sehtest: begrüßt den Garderobenständer
const OPTW = [0.3, 0, 0.3];
const DW = [ZX + 1.3, 0, 1.2], DWR = 0.88;
SH[15] = [(k, t) => { hideAll(); const d = place(dH, DW, DWR, {}, 'grin', t); bigEyes(d, 1.3); if (t > Wt('begrüßt') - 0.1) wave(d, t); PA.phoropter.visible = false; const h = head(d, 0.12);
    return { c: { pos: V(ZX + 2.42, 1.5, 0.3 + 0.08 * ease(k)), target: V(ZX + 1.55, 1.3, 1.5), fov: 60, shadow: 4 }, mode: SHOP }; },
  (k, t) => { hideAll(); const d = place(dH, DW, DWR, {}, 'grin', t); bigEyes(d, 1.3); wave(d, t); PA.phoropter.visible = false; const o = place(opt, [ZX + OPTW[0], 0, OPTW[2]], 0.9, {}, 'shock', t); const cs = wpos(PA.coat, [0, 1.65, 0.1]);
    return { c: camP([-0.4, 1.6, -1.95], [-0.3, 1.6, -1.85], [1.2, 1.15, 1.0], [1.2, 1.15, 1.0], k, 54, 5), mode: SHOP, draw: x => { HUD.arrowLabel(x, s, 'HALLO? 👋', proj(cs), [760, 480], since(t, Wt('garderobenständer') - 0.05, 0.25)); } }; }];
// 16 Sehtafel: nur die erste Zeile
const SEAT = [ZX + 0.4, 0, 1.3];
SH[16] = [(k, t) => { hideAll(); const d = place(dH, SEAT, Math.PI, { sit: true, seatH: 0.55 }, 'angst', t); bigEyes(d, 1.3); place(opt, [ZX + 1.2, 0, 0.35], -1.9, {}, 'neutral', t);
    return { c: camP([0.95, 1.5, 2.15], [0.9, 1.48, 2.05], [0.35, 1.3, -1.5], [0.35, 1.32, -1.5], k, 48, 5), mode: SHOP }; },
  (k, t) => { hideAll(); const ch = wpos(PA.chart); return { c: { pos: ch.clone().add(V(0.06 - 0.04 * ease(k), 0.02, 1.25 - 0.15 * ease(k))), target: ch.clone(), fov: 44, shadow: 2 }, mode: SHOP,
    draw: x => { HUD.arrowLabel(x, s, 'ZEILE 1 ✓', proj(wpos(PA.chart, [0.13, 0.3, 0])), [760, 420], since(t, Wt('erste') - 0.1, 0.25)); HUD.arrowLabel(x, s, 'REST: ???', proj(wpos(PA.chart, [0.1, -0.2, 0])), [760, 1500], since(t, Wt('zeile') + 0.05, 0.25)); HUD.fixStamp(x, s, W, H, 'SEHTEST', clamp((t - Wt('zeile') - 0.25) / 1.0)); } }; }];
// 17 Verbesserung Nummer zwei: – Optikerin hinter der Theke mit dem neuen Glas
const OPTT = [ZX + 1.45, 0, -2.0];
const lensAt = o => { o.userData.arms[0].rotation.set(-1.5, 0, 0.3); o.userData.elbows[0].rotation.set(-0.9, 0, 0); o.updateMatrixWorld(true); E.scene.add(lensThin); lensThin.scale.setScalar(1.6); lensThin.rotation.set(0, 0, 0); lensThin.position.copy(head(o, 0.02)).add(V(0.13, -0.06, 0.32)); return wpos(lensThin); };
SH[17] = [(k, t) => { hideAll(); const o = place(opt, OPTT, 0, {}, 'grin', t); lensAt(o); place(dH, [ZX + 0.3, 0, -1.1], Math.PI / 2, {}, 'neutral', t);
  return { c: camP([0.6, 1.55, 0.45], [0.68, 1.55, 0.3], [1.45, 1.35, -1.9], [1.45, 1.35, -1.9], k, 50, 5), mode: SHOP }; }];
// 18 Neue Gläser. – Glas ganz nah
SH[18] = [(k, t) => { hideAll(); const o = place(opt, OPTT, 0, {}, 'grin', t); const lp = lensAt(o);
  return { c: { pos: lp.clone().add(V(-0.08 + 0.04 * ease(k), 0.12, 0.8 - 0.1 * ease(k))), target: lp.clone().add(V(-0.06, 0.1, -0.15)), fov: 42, shadow: 2 }, mode: SHOP, draw: x => { glint(x, proj(lp.clone().add(V(-0.03, 0.04, 0.02))), 0.5 + t * 0.4, 50); HUD.arrowLabel(x, s, '0,9 MM', proj(lp), [760, 480], since(t, Wt('gläser', 1) - 0.05, 0.25)); } }; }];
// 19 Hauchdünn – Augen schrumpfen auf normal
SH[19] = [(k, t) => { hideAll(); const g0 = 1.3 - 0.3 * ease(since(t, Wt('normale') - 0.2, 0.4)); const d = place(g0 < 1.05 ? dHs : dH, [ZX + 0.9, 0, -0.75], 0.45, {}, 'neutral', t); const g = g0 < 1.05 ? 1 : g0; bigEyes(d, g); if (g0 < 1.05) d.userData.setFace('grin');
  return { c: faceCam(d, k, 0.95, 0.85, 0.05, 0.02, 40, 0.17), mode: SHOP, draw: x => { HUD.arrowLabel(x, s, 'HAUCHDÜNN', proj(wpos(d.userData.head, [0.07, 0.2, 0.18])), [760, 480], since(t, Wt('hauchdünn'), 0.25)); if (g < 1.05) glint(x, proj(wpos(d.userData.head, [-0.06, 0.2, 0.19])), 0.5 + t * 0.4, 40); HUD.arrowLabel(x, s, 'AUGEN NORMAL ✓', proj(wpos(d.userData.head, [-0.06, 0.16, 0.18])), [300, 1480], since(t, Wt('normale') + 0.1, 0.25)); HUD.fixStamp(x, s, W, H, 'GLÄSER', clamp((t - Wt('größe') - 0.2) / 1.0)); } }; }];
// 20 Verbesserung Nummer drei: – vor der Gestell-Wand
SH[20] = [(k, t) => { hideAll(); place(dK, [ZX - 1.75, 0, -0.1], -Math.PI / 2 + 0.35, {}, 'neutral', t); return { c: camP([0.3, 1.6, 1.6], [0.15, 1.58, 1.45], [-2.1, 1.25, -0.4], [-2.1, 1.25, -0.4], k, 52, 6), mode: SHOP }; }];
// 21 Ein neues Gestell. – Gestell-Wand nah
SH[21] = [(k, t) => { hideAll(); return { c: camP([-1.4, 1.5, 0.7], [-1.45, 1.48, 0.4], [-2.6, 1.3, -0.4], [-2.6, 1.3, -0.6], k, 46, 3), mode: SHOP }; }];
// 22 Er probiert alles: – rote Rundbrille, Blick in den Spiegel
const TRY = [ZX + 0.75, 0, -0.65];
const onFace = (d, g) => { d.userData.head.add(g); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); };
SH[22] = [(k, t) => { hideAll(); const d = place(dK, TRY, 0.55, {}, 'smug', t); onFace(d, gRund); return { c: faceCam(d, k, 1.1, 1.0, -0.12, 0.03, 42, 0.15), mode: SHOP }; }];
// 23 Sternchenbrille, Skibrille, Monokel
const tryShot = (g, lab, word, face) => (k, t) => { hideAll(); const d = place(dK, TRY, 0.55, {}, face, t); onFace(d, g); if (g === gMono) d.userData.setFace('smug'); const c = faceCam(d, k, 0.95, 0.88, 0.08, 0.02, 40, 0.16);
  return { c, mode: SHOP, draw: x => HUD.arrowLabel(x, s, lab, proj(wpos(d.userData.head, [0.06, 0.24, 0.18])), [760, 480], since(t, Wt(word) - 0.05, 0.2)) }; };
const T23 = [tryShot(gStern, 'STERNCHEN ⭐', 'sternchenbrille', 'grin'), tryShot(gSki, 'SKI 🎿', 'skibrille', 'grin'), tryShot(gMono, 'MONOKEL 🧐', 'monokel', 'smug')];
// Wechsel genau auf den Wörtern (nicht in gleichen Dritteln)
SH[23] = [(k, t) => { const b1 = Wt('skibrille') - 0.06, b2 = Wt('monokel') - 0.06, a = S(23) - 0.04, e = S(24) - 0.04; const j = t < b1 ? 0 : t < b2 ? 1 : 2; const [sa, sb] = [[a, b1], [b1, b2], [b2, e]][j]; return T23[j](clamp((t - sa) / (sb - sa)), t); }];
// 24 Die Optikerin sagt jedes Mal: Nein.
SH[24] = [(k, t) => { hideAll(); const o = place(opt, [ZX + 1.55, 0, -0.95], -1.15, {}, 'neutral', t); const nk = since(t, Wt('nein') - 0.05, 0.1); if (nk > 0) { o.userData.setFace('angst'); o.userData.head.rotation.y = Math.sin((t - Wt('nein')) * 22) * 0.18 * Math.max(0, 1 - (t - Wt('nein')) * 1.2); }
    return { c: faceCam(o, k, 1.05, 0.95, 0.1, 0.03, 42, 0.14), mode: SHOP, draw: x => HUD.arrowLabel(x, s, 'NEIN.', proj(head(o, 0.36)), [300, 480], since(t, Wt('nein'), 0.2)) }; },
  (k, t) => { hideAll(); place(opt, [ZX + 1.55, 0, -0.95], -1.15, {}, 'angst', t); const d = place(dK, TRY, 0.55, {}, 'sad', t); onFace(d, gMono); return { c: faceCam(d, k, 1.15, 1.05, -0.15, 0.03, 42, 0.13), mode: SHOP, draw: x => HUD.arrowLabel(x, s, 'NEIN ✗✗✗', proj(wpos(d.userData.head, [-0.07, 0.25, 0.17])), [300, 480], 1) }; }];
// 25 Am Ende: schlicht und schwarz – neue Brille, Glitzer, Stempel
SH[25] = [(k, t) => { hideAll(); const d = place(dN, TRY, 0.55, {}, since(t, Wt('schlicht'), 0.1) > 0 ? 'grin' : 'smug', t); if (t > Wt('schwarz') - 0.1) glitter(d, t, 0.16); place(opt, [ZX + 1.55, 0, -0.95], -1.15, {}, 'grin', t);
  return { c: faceCam(d, k, 1.05, 0.92, 0.1, 0.02, 40, 0.15), mode: SHOP, draw: x => { HUD.arrowLabel(x, s, 'SCHLICHT ✓', proj(wpos(d.userData.head, [0.06, 0.23, 0.18])), [760, 480], since(t, Wt('schlicht'), 0.25)); HUD.fixStamp(x, s, W, H, 'GESTELL', clamp((t - Wt('schwarz') - 0.2) / 1.0)); } }; }];
// 26 Das Ergebnis: – Zimmer am Tag, Daniel dreht sich um
SH[26] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dN, ROOMSTAND, Math.PI * (1 - ease(k * 1.4)), {}, 'smug', t); const h = head(d, 0.15); return { c: cam([h.x + 0.1, h.y - 0.05, h.z + 1.6], [h.x + 0.08, h.y - 0.03, h.z + 1.2], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.05, h.z], k, 44, 4), mode: DAYROOM }; }];
// 27 Er sieht scharf. – Blick durch seine Augen: unscharf → scharf
SH[27] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const bl = 1 - ease(since(t, Wt('scharf') - 0.15, 0.35)); return { c: cam([0.2, 1.6, 1.4], [0.2, 1.6, 1.3], [0.6, 1.0, -1.6], [0.6, 1.0, -1.6], k, 58, 5), mode: DAYROOM, blur: bl * 16,
  draw: x => HUD.arrowLabel(x, s, 'SCHARF ✓', [540 * s, 700 * s], [540, 480], since(t, Wt('scharf') + 0.05, 0.25)) }; }];
// 28 Und er sieht scharf aus. – Gesicht, Glitzer
SH[28] = [(k, t) => { hideAll(); CLEAN(); const d = place(dN, ROOMSTAND, 0.05, {}, 'grin', t); glitter(d, t, 0.16); const h = head(d, 0.17); return { c: cam([h.x + 0.1, h.y + 0.02, h.z + 1.05], [h.x + 0.08, h.y + 0.02, h.z + 0.92], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 42, 2), mode: DAYROOM,
  draw: x => { glint(x, proj(wpos(d.userData.head, [0.07, 0.2, 0.19])), 0.4 + t * 0.4, 45); HUD.arrowLabel(x, s, 'SCHARF ✓✓', proj(wpos(d.userData.head, [-0.06, 0.24, 0.18])), [300, 480], since(t, Wt('scharf', 1), 0.25)); } }; }];
// 29 Die alte Brille bekommt einen Ehrenplatz im Regal. – Sockel auf dem Schreibtisch
SH[29] = [(k, t) => { hideAll(); CLEAN(); shrine.visible = true; const sp = wpos(shrine, [0, 0.12, 0]); return { c: cam([sp.x - 0.08, sp.y + 0.12, sp.z + 0.62], [sp.x - 0.05, sp.y + 0.1, sp.z + 0.5], [sp.x, sp.y - 0.02, sp.z], [sp.x, sp.y - 0.02, sp.z], k, 42, 2), mode: DAYROOM,
  draw: x => { glint(x, proj(sp.clone().add(V(-0.07, 0.04, 0.04))), 0.6 + t * 0.4, 30); HUD.arrowLabel(x, s, 'EHRENPLATZ 🏆', proj(sp), [540, 480], since(t, Wt('ehrenplatz') - 0.05, 0.25)); } }; }];
// 30 Aber dann:
SH[30] = [(k, t) => { hideAll(); CLEAN(); const d = place(dN, ROOMSTAND, 0.0, {}, 'neutral', t); const h = head(d, 0.18); return { c: cam([h.x, h.y + 0.02, h.z + 1.25], [h.x, h.y + 0.02, h.z + 1.05], [h.x, h.y - 0.03, h.z], [h.x, h.y - 0.03, h.z], k, 42, 2), mode: DAYROOM }; }];
// 31 sieht scharf, was er anhat – Blick runter aufs Gameshirt
SH[31] = [(k, t) => { hideAll(); CLEAN(); const d = place(dN, ROOMSTAND, 0.0, {}, 'shock', t); const dn = ease(since(t, S(31) + 0.3, 0.5)); d.userData.head.rotation.x = 0.45 * dn; d.updateMatrixWorld(true); const h = head(d, 0.0);
  return { c: cam([h.x + 0.35, h.y + 0.15, h.z + 1.55], [h.x + 0.3, h.y + 0.12, h.z + 1.4], [h.x, h.y - 0.3, h.z], [h.x, h.y - 0.3, h.z], k, 46, 3), mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, 'GAMESHIRT SEIT 2019', proj(wpos(d.userData.torso, [0, 0.25, 0.25])), [540, 1500], since(t, Wt('anhat'), 0.25)) }; }];
// 32 Und seinen Bart.
SH[32] = [(k, t) => { hideAll(); CLEAN(); const d = place(dN, ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d, 0.05); const sk = shake(t, Wt('bart'), 0.006); const c = cam([h.x - 0.12, h.y - 0.05, h.z + 1.15], [h.x - 0.1, h.y - 0.05, h.z + 1.02], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 40, 2); c.pos.add(sk);
  return { c, mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, 'BART 🧔', proj(wpos(d.userData.head, [0.05, 0.02, 0.15])), [760, 1480], since(t, Wt('bart'), 0.25)) }; }];
// 33–35 Stand nach Tag 7 – Regler 40 → 46
const meter = t => x => HUD.chadMeter(x, s, 40, 46, clamp((t - S(33)) / 2.6), { y: 300, titel: 'STAND NACH TAG 7' });
SH[33] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dN, ROOMSTAND, -0.1, { present: true }, 'grin', t); return { c: cam([0.3, 1.25, 2.9], [0.25, 1.22, 2.7], [0.12, 1.0, 0.3], [0.12, 1.0, 0.3], k, 50, 5), mode: DAYROOM, draw: meter(t) }; }];
SH[34] = [(k, t) => { hideAll(); CLEAN(); const d = place(dN, ROOMSTAND, -0.05, {}, 'grin', t); glitter(d, t, 0.16); const h = head(d, 0.15); return { c: cam([h.x + 0.15, h.y - 0.1, h.z + 1.8], [h.x + 0.12, h.y - 0.1, h.z + 1.6], [h.x, h.y + 0.05, h.z], [h.x, h.y + 0.05, h.z], k, 44, 3), mode: DAYROOM, draw: meter(t) }; }];
SH[35] = [(k, t) => { hideAll(); CLEAN(); place(dN, ROOMSTAND, -0.05, {}, 'smug', t); return { c: cam([0.2, 0.95, 2.4], [0.2, 1.0, 2.15], [0.15, 0.8, 0.35], [0.15, 0.85, 0.35], k, 50, 5), mode: DAYROOM, draw: x => { meter(t)(x); HUD.arrowLabel(x, s, 'NOCH NICHT', proj(V(0.15, 0.95, 0.5)), [540, 1480], since(t, Wt('rest'), 0.25)); } }; }];
// 36 Und jetzt ihr: – Blick in die Kamera
SH[36] = [(k, t) => { hideAll(); CLEAN(); const d = place(dN, ROOMSTAND, 0.0, {}, 'grin', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.9], [h.x, h.y - 0.02, h.z + 1.15], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: DAYROOM }; }];
// 37 Outfit oder Bart? / 38 Kommentiert ein Wort.
const VOPTS = [{ wort: 'OUTFIT', zeile: 'Gameshirt seit 2019 nicht gewechselt.' }, { wort: 'BART', zeile: 'Bart und Rücken wie ein Teppich.' }];
const v = (k, t, p0, p1) => { hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i)); return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: STUDIO, draw: x => HUD.voteOverlay(x, s, W, H, VOPTS, { t }) }; };
SH[37] = [(k, t) => v(k, t, [-300, 1.0, 8.4], [-300, 1.0, 7.8])];
SH[38] = [(k, t) => v(k, t, [-300, 1.0, 7.8], [-300, 1.0, 7.4])];

// ---------- Untertitel ----------
const NUM = { acht: '8', eins: '1', zwei: '2', drei: '3', sieben: '7' };
const KEY = { daniel: 'gelb', stinkt: 'rot', fliegen: 'rot', problem: 'rot', '8': 'gelb', 'discord-freundin': 'lila', lea: 'pink', wirklich: 'rot', helfen: 'gruen', haare: 'gruen', zähne: 'gruen', strahlen: 'gruen', haut: 'gruen', glatt: 'gruen', verloren: 'rot', brille: 'gelb', probleme: 'rot', dick: 'rot', doppelt: 'rot', groß: 'rot', klebeband: 'rot', fünften: 'rot', klasse: 'rot', verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', '3': 'gruen', optiker: 'blau', sehtest: 'blau', garderobenständer: 'rot', sehtafel: 'blau', erste: 'rot', zeile: 'rot', gläser: 'blau', hauchdünn: 'gruen', normale: 'gruen', gestell: 'blau', sternchenbrille: 'pink', skibrille: 'gelb', monokel: 'lila', nein: 'rot', schlicht: 'gruen', schwarz: 'gruen', ergebnis: 'gelb', scharf: 'gruen', ehrenplatz: 'gelb', anhat: 'rot', bart: 'gelb', '7': 'gelb', sitzt: 'gruen', rest: 'rot', outfit: 'gelb', wort: 'gelb' };
const CAPS = [];
SN.forEach((se, si) => { const ws = se.words; let g = [];
  const flush = (endT) => { if (!g.length) return; CAPS.push({ t0: g[0].start, t1: endT, si, words: g.map(w => { let raw = w.w.toLowerCase(); const core = raw.replace(/[^a-zäöüß0-9-]/g, ''); const disp = NUM[core] ? raw.replace(core, NUM[core]) : raw; const key = NUM[core] || core; return [disp, KEY[key] || 0]; }) }); g = []; };
  ws.forEach((w) => { if (g.length && (g.length >= 3 || /[,.:?!]$/.test(g[g.length - 1].w) || w.w.length > 13)) flush(w.start); g.push(w); });
  flush(si + 1 < SN.length ? Math.min(se.end + 0.35, SN[si + 1].start) : DUR); });
const CAPY = { 6: 0.8, 7: 0.8, 12: 0.7, 33: 0.68, 34: 0.68, 35: 0.68, 37: 0.62, 38: 0.62 };

// ---------- Frame ----------
function shotAt(t) { for (let i = 0; i < SN.length; i++) { const a = i === 0 ? 0 : S(i) - 0.04, b = i + 1 < SN.length ? S(i + 1) - 0.04 : DUR + 1; if (t >= a && t < b) { const n = SH[i].length; const j = Math.min(n - 1, Math.floor((t - a) / (b - a) * n)); const sa = a + (b - a) * j / n, sb = a + (b - a) * (j + 1) / n; return { i, j, k: (t - sa) / (sb - sa) }; } } return { i: SN.length - 1, j: 0, k: 1 }; }
window.renderFrame = (n) => { const t = n / FPS; const { i, j, k } = shotAt(t); roachAt(ROACH0.p, ROACH0.ry); const r = SH[i][j](clamp(k), t);
  const m = E.setMode('inside', r.mode); E.render(r.c, m); E.cam.updateMatrixWorld(); ox.clearRect(0, 0, W, H);
  if (r.blur > 0.2) { ox.save(); ox.filter = `blur(${(r.blur * s).toFixed(1)}px)`; ox.drawImage(E.renderer.domElement, -20 * s, -20 * s, W + 40 * s, H + 40 * s); ox.restore(); } else ox.drawImage(E.renderer.domElement, 0, 0);
  if (r.draw) r.draw(ox);
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (c) HUD.captionSoft(ox, s, W, H, c.words, t - c.t0, CAPY[c.si] ?? 0.64);
  return { i, j }; };
window.FRAMES = Math.round(DUR * FPS);
window.VIEWS = []; SN.forEach((se, i) => { const a = i === 0 ? 0 : S(i) - 0.04, b = i + 1 < SN.length ? S(i + 1) - 0.04 : DUR; SH[i].forEach((_, j) => { const tm = a + (b - a) * (j + 0.6) / SH[i].length; window.VIEWS.push({ name: `s${String(i).padStart(2, '0')}_${j}`, t: tm }); }); });
window.renderView = async (q) => { window.renderFrame(Math.round(window.VIEWS[q].t * FPS)); };
window.ready = true;
