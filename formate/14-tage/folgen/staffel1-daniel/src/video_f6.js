// Folge 6 „Tag 6 von 14“ – Haut (Gewinner Abstimmung 3): Sternbild-Pickel, Pfannen-Stirn, Pickel „Kevin“, Hautärztin mit Taschenrechner,
// grüne Maske (Ork), Skincare-Routine mit Wecker; Kettenreaktion → dicke Brillengläser. Timing aus f6/plan/timeline.json
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { createDaniel, pose, TAG1 } from './daniel.js';
import { buildZimmer } from './zimmer.js';
import { buildHautarzt, HX, calculator, brush, maskBowl, pan, tube } from './hautarzt.js';
import { labCoat } from './zahnarzt.js';
import { buildBad } from './bad.js';
import { T, M, box, cyl, sphere, rng } from './tex.js';
import * as HUD from './hud.js';

const TL = await (await fetch('/f6/plan/timeline.json')).json(); const SN = TL.sentences; const DUR = TL.duration; const FPS = 30;
const E = await createEngine(); const { W, H } = E; const s = W / 1080;
await document.fonts.load('bold 60px "Comic Relief"').catch(() => {}); await document.fonts.load('40px "Noto Color Emoji"').catch(() => {}); await document.fonts.load('bold 60px Poppins').catch(() => {});
// Ausgabe-Canvas als ERSTES Canvas (render_hq.mjs liest document.querySelector('canvas'))
const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H; document.body.prepend(out); const ox = out.getContext('2d');
const V = (...a) => new THREE.Vector3(...a);
const ease = k => { k = Math.max(0, Math.min(1, k)); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ZX = HX;

// ---------- Licht ----------
const NIGHT = { skyTop: 0x0a1028, skyHor: 0x1a2448, fog: 0x0a1028, fogD: 0.0, key: [0x9ab4ff, 0.45, [0.3, 0.9, 0.5]], hemi: [0x7a8ed0, 0x3a2a3a, 1.0], fill: 0.18, rim: [0x8ab0ff, 0.6], env: 0.35, clouds: false, stars: false, vig: 0.3, bloom: 0.32, exp: 1.12, sat: 1.18, con: 1.06 };
const EVENING = { ...NIGHT, hemi: [0x8a94d0, 0x4a3a3a, 1.15], fill: 0.25, exp: 1.18, vig: 0.26 };
const DAYROOM = { skyTop: 0x3f86e8, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.0015, key: [0xfff1dc, 1.6, [-0.15, 0.85, -0.55]], hemi: [0xf2f6ff, 0xc8b49a, 1.15], fill: 0.4, rim: [0xfff0d0, 0.4], env: 0.8, clouds: true, stars: false, vig: 0.14, bloom: 0.16, exp: 1.0, sat: 1.15, con: 1.05 };
const STUDIO = { skyTop: 0x4fa3f0, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.0, key: [0xfff1dc, 2.4, [-0.3, 0.7, 0.9]], hemi: [0xeaf2ff, 0x9a8a78, 1.15], fill: 0.55, rim: [0xffffff, 0.9], env: 0.8, clouds: false, stars: false, vig: 0.08, bloom: 0.08, exp: 1.0, sat: 1.12, con: 1.05 };
const PHOTO = { skyTop: 0x5aa0f0, skyHor: 0xd8ecff, fog: 0xdcecff, fogD: 0.002, key: [0xffe8c8, 2.6, [-0.5, 0.6, 0.8]], hemi: [0xeaf2ff, 0xa89880, 1.1], fill: 0.4, rim: [0xfff0d0, 0.5], env: 0.8, clouds: true, stars: false, vig: 0.1, bloom: 0.12, exp: 1.02, sat: 1.0, con: 1.0 };
const PRAXIS = { skyTop: 0x4f96ee, skyHor: 0xd2eaff, fog: 0xdcecff, fogD: 0.0025, key: [0xfff4e6, 1.5, [0.3, 0.75, 0.8]], hemi: [0xfff6f0, 0x9a8a88, 0.85], fill: 0.3, rim: [0xfff0e0, 0.45], env: 0.55, clouds: true, stars: false, vig: 0.18, bloom: 0.07, exp: 0.84, sat: 1.12, con: 1.08 };
const STREET = { skyTop: 0x3f8ae8, skyHor: 0xcfe8ff, fog: 0xd8ecff, fogD: 0.004, key: [0xfff1dc, 2.7, [-0.45, 0.75, 0.55]], hemi: [0xd8ecff, 0xb8a890, 1.1], fill: 0.35, rim: [0xcfe0ff, 0.5], env: 0.8, clouds: true, stars: false, vig: 0.15, bloom: 0.16, exp: 1.0, sat: 1.12, con: 1.06 };
const BATH = { skyTop: 0x9ac8e8, skyHor: 0xe8f4ff, fog: 0xe8f4ff, fogD: 0.0, key: [0xfff4e4, 0.55, [-0.2, 0.9, 0.4]], hemi: [0xf4f8ff, 0xb8ac98, 0.75], fill: 0.25, rim: [0xffffff, 0.4], env: 0.5, clouds: false, stars: false, vig: 0.22, bloom: 0.08, exp: 0.95, sat: 1.15, con: 1.06 };

// ---------- Zustände ----------
const HEUTE = { ...TAG1, stink: 0, fliegen: 0, haarFett: 0, fettHaut: 0.6, flecken: 0.5, naegel: 0, frisur: 'mittelscheitel', monobraue: 0, headset: false, zaehne: 0 };   // Stand nach Folge 5
const NACHMASKE = { ...HEUTE, pickel: 0.35, fettHaut: 0.35 };   // Maske ab, Kevin weg
const GLATT = { ...HEUTE, pickel: 0, fettHaut: 0 };              // nach der Routine (Stand nach Tag 6)
const DERM = { ...TAG1, pickel: 0, fettHaut: 0, augenringe: 0, blass: 0.1, muede: 0, haarFett: 0, frisur: 'buzz', bart: 0, monobraue: 0, bauchhaare: 0, rueckenhaare: 0, bauch: 0.15, doppelkinn: 0, buckel: 0, fliegen: 0, stink: 0, zaehne: 0, naegel: 0, flecken: 0, oberteil: 'hemd', hose: 'jeans', schuhe: 'sneaker', headset: false, brille: 'neu', hautfarbe: 0.2 };

// ---------- Welt ----------
const Z = buildZimmer(E); const P = buildHautarzt(E); const PA = P.A; const B = buildBad(E); const BA = B.A;
const d1 = createDaniel(TAG1), dH = createDaniel(HEUTE), dK = createDaniel(NACHMASKE), dG = createDaniel(GLATT), derm = createDaniel(DERM);
const persons = [d1, dH, dK, dG, derm]; persons.forEach(d => E.scene.add(d));
// Hautärztin: Kittel, Dutt, Ohrringe
labCoat(derm); { const hm = new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.75 }); const bun = sphere(0.075, hm, 0, 0.3, -0.12, 18); derm.userData.head.add(bun); const bun2 = sphere(0.05, hm, 0, 0.36, -0.15, 14); derm.userData.head.add(bun2);
  for (const sx of [-1, 1]) { const fr = sphere(0.03, hm, sx * 0.1, 0.3, 0.09, 10); fr.scale.set(1.4, 0.7, 1); derm.userData.head.add(fr); derm.userData.head.add(sphere(0.012, M({ color: 0xf0c02a, metalness: 0.8, roughness: 0.25 }), sx * 0.162, 0.105, 0.0, 8)); } }
// Kevin: der größte Pickel (linke Wange von Daniel aus gesehen rechts im Bild)
const KEVL = (() => { const d = V(-0.6, -0.12, 0.79).normalize(); const p = d.clone().multiplyScalar(0.16); p.y = p.y * 1.06 + 0.16; return { p, d }; })();
function addKevin(dd) { const g = new THREE.Group(); const red = new THREE.MeshStandardMaterial({ color: 0xd8382e, roughness: 0.3 }); const b = sphere(0.022, red, 0, 0, 0, 16); b.scale.set(1, 1, 0.75); g.add(b); const w = sphere(0.011, new THREE.MeshStandardMaterial({ color: 0xfff4c8, roughness: 0.25 }), 0, 0.004, 0.014, 12); g.add(w);
  const rg = new THREE.Mesh(new THREE.CircleGeometry(0.035, 20), new THREE.MeshStandardMaterial({ color: 0xe05a4a, transparent: true, opacity: 0.45, roughness: 0.6, depthWrite: false })); rg.position.z = -0.008; g.add(rg);
  g.position.copy(KEVL.p); g.lookAt(KEVL.p.clone().add(KEVL.d)); dd.userData.head.add(g); return g; }
const kevin = addKevin(dH);
// grüne Maske (Gesichtsschale über dH)
const maskM = new THREE.MeshStandardMaterial({ color: 0x6aa84a, roughness: 0.95, transparent: true, opacity: 1 });
const maskG = new THREE.Group(); dH.userData.head.add(maskG); { const sh = new THREE.Mesh(new THREE.SphereGeometry(0.1655, 40, 24, Math.PI / 2 - 1.15, 2.3, Math.PI * 0.27, Math.PI * 0.5), maskM); sh.scale.set(1, 1.06, 1); sh.position.y = 0.16; maskG.add(sh);
  const nose = sphere(0.036, maskM, 0, 0.14, 0.167, 14); nose.scale.set(1.05, 0.95, 1.1); maskG.add(nose); const r = rng(5); for (let i = 0; i < 24; i++) { const a = (r() - 0.5) * 2, yy = (r() - 0.3) * 0.9; const d = V(Math.sin(a), yy, Math.cos(a)).normalize(); const p = d.clone().multiplyScalar(0.168); p.y = p.y * 1.06 + 0.16; if (p.z < 0.06) continue; const b = sphere(0.006 + r() * 0.005, maskM, p.x, p.y, p.z, 8); maskG.add(b); } }
maskG.visible = false;
// Requisiten
const calc = calculator(), br = brush(), bowl = maskBowl(), pfanne = pan(); E.scene.add(pfanne);
const tWash = tube(0xe8f4ff, 0x4a9ad8), tCreme = tube(0xffffff, 0xd88a7a), tSun = new THREE.Group(); { tSun.add(cyl(0.03, 0.03, 0.15, M({ color: 0xf0a020, roughness: 0.35 }), 0, 0, 0, 16)); tSun.add(cyl(0.018, 0.022, 0.04, M({ color: 0xffffff }), 0, 0.095, 0, 12)); const [c, x] = cv(128, 128); x.fillStyle = '#f0a020'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#fff'; x.font = 'bold 44px Poppins'; x.textAlign = 'center'; x.fillText('SPF', 64, 56); x.fillText('50', 64, 104); const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.05), new THREE.MeshStandardMaterial({ map: ctex(c), roughness: 0.4 })); lab.position.set(0, 0, 0.031); tSun.add(lab); }
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
// Schaum beim Waschen
const foam = new THREE.Group(); { const fm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }); const r = rng(9); for (let i = 0; i < 22; i++) { const a = (r() - 0.5) * 1.8, yy = (r() - 0.45) * 0.9; const d = V(Math.sin(a), yy, Math.cos(a)).normalize(); const p = d.clone().multiplyScalar(0.165); p.y = p.y * 1.06 + 0.16; if (p.z < 0.07) continue; foam.add(sphere(0.012 + r() * 0.014, fm, p.x, p.y, p.z, 10)); } }
// Wecker (Schreibtisch): Digitalanzeige „21:30 SKINCARE“
const clock = new THREE.Group(); E.scene.add(clock); { clock.add(box(0.2, 0.11, 0.08, M({ color: 0x2a2c34, roughness: 0.4 }), 0, 0.055, 0, 0.02)); const [c, x] = cv(512, 256); x.fillStyle = '#081008'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#ff4a3a'; x.font = 'bold 150px Poppins'; x.textAlign = 'center'; x.fillText('21:30', 256, 150); x.font = 'bold 54px Poppins'; x.fillStyle = '#ffd43b'; x.fillText('SKINCARE ⏰', 256, 226);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.085), new THREE.MeshStandardMaterial({ map: ctex(c), emissive: 0xffffff, emissiveMap: ctex(c), emissiveIntensity: 0.9 })); scr.position.set(0, 0.058, 0.041); clock.add(scr); for (const sx of [-1, 1]) clock.add(sphere(0.025, M({ color: 0xc8ccd2, metalness: 0.8, roughness: 0.3 }), sx * 0.07, 0.125, 0, 10)); }
clock.position.set(0.48, 0.77, -1.5); clock.rotation.y = 0.25;
// Glitzer
const sparks = new THREE.Group(); E.scene.add(sparks); { const sm = new THREE.MeshBasicMaterial({ color: 0xfff6c0 }); for (let i = 0; i < 14; i++) { const st = new THREE.Group(); st.add(box(0.06, 0.012, 0.012, sm), box(0.012, 0.06, 0.012, sm)); st.userData.o = [Math.cos(i * 2.4) * 0.3, (i % 5) * 0.08 - 0.1, Math.sin(i * 2.4) * 0.12 + 0.15, i * 0.37]; sparks.add(st); } }
// Pickel-Positionen (Kopf-lokal) für die Sternbilder
const PIMP = []; { const ref = new THREE.Color(0xd2403a); dH.userData.head.children.forEach(o => { const c = o.isMesh && o.material?.color; if (c && Math.abs(c.r - ref.r) + Math.abs(c.g - ref.g) + Math.abs(c.b - ref.b) < 0.03 && o.position.z > 0.07) PIMP.push(o.position.clone()); }); }
const STAR = (() => { const pts = PIMP.slice().sort((a, b) => a.x - b.x); const path = []; if (!pts.length) return path; let cur = pts.shift(); path.push(cur); while (pts.length && path.length < 8) { pts.sort((a, b) => a.distanceTo(cur) - b.distanceTo(cur)); cur = pts.shift(); path.push(cur); } return path; })();
// Abstimmung (x = −300): OUTFIT vs BART
function voteSet(x, st, propL, propR) { const g = new THREE.Group(); g.position.set(x, 0, 0); E.scene.add(g);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(HUD.voteBackground(['#8a4ad0', '#d0823a'])), toneMapped: false })); bg.material.map.colorSpace = THREE.SRGBColorSpace; bg.position.set(0, 1.1, -1.2); g.add(bg);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.ShadowMaterial({ opacity: 0.35 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const L = createDaniel(st), R = createDaniel(st); g.add(L, R); L.position.set(-0.5, 0, 0); R.position.set(0.5, 0, 0); L.rotation.y = 0.18; R.rotation.y = -0.18; L.userData.setFace('grin'); R.userData.setFace('angst'); pose(L, { hold: true }); pose(R, { hold: true });
  L.userData.hands[0].add(propL); R.userData.hands[0].add(propR); return { g, L, R }; }
const shirtP = new THREE.Group(); { shirtP.add(box(0.2, 0.03, 0.16, M({ color: 0x3a6ad0, roughness: 0.8 }), 0, 0, 0, 0.01)); shirtP.add(box(0.2, 0.032, 0.03, M({ color: 0xf4f4f0, roughness: 0.8 }), 0, 0, 0.03)); shirtP.add(box(0.05, 0.034, 0.03, M({ color: 0xf0c02a }), 0.04, 0, -0.03)); } shirtP.scale.setScalar(1.7); shirtP.position.set(0, -0.1, 0.08); shirtP.rotation.x = 0.5;
const trimP = new THREE.Group(); { trimP.add(box(0.035, 0.13, 0.025, M({ color: 0x1a1a1e, roughness: 0.4 }), 0, 0, 0, 0.01)); trimP.add(box(0.04, 0.02, 0.02, M({ color: 0xc8ccd2, metalness: 0.85, roughness: 0.25 }), 0, 0.075, 0)); for (let i = 0; i < 6; i++) trimP.add(box(0.004, 0.012, 0.004, M({ color: 0xd8dce2, metalness: 0.9 }), -0.016 + i * 0.0065, 0.09, 0)); trimP.add(box(0.012, 0.012, 0.004, M({ color: 0x3ddc84, emissive: 0x3ddc84, emissiveIntensity: 0.6 }), 0, 0.02, 0.014)); } trimP.scale.setScalar(1.8); trimP.position.set(0, -0.06, 0.05);
const VS = voteSet(-300, GLATT, shirtP, trimP);

// ---------- Helfer ----------
const CLOCK = P.root.children.find(o => o.geometry && o.geometry.type === 'CircleGeometry');
function hideAll() { if (CLOCK) CLOCK.rotation.z = 0; persons.forEach(d => { d.visible = false; d.position.set(0, -50, 0); d.userData.setMouthOpen(0); d.userData.eyes?.forEach(e => e.scale.setScalar(1)); }); [calc, br, bowl, tWash, tCreme, tSun, foam].forEach(o => o.parent && o.parent.remove(o)); maskG.visible = false; maskG.position.set(0, 0, 0); maskM.opacity = 1; kevin.visible = true;
  sparks.visible = false; pfanne.visible = false; clock.position.y = 0.77; BA.setWater(0, 0); BA.hairball.visible = false; BA.socks.visible = false; BA.setDoor(0.95); PA.lampLight.emissiveIntensity = 1.6; }
function place(d, p, ry = 0, ps = {}, face = 'neutral', t = 0) { d.visible = true; d.position.set(...p); d.rotation.set(0, ry, 0); d.userData.setFace(face); pose(d, ps); d.userData.update(t); d.updateMatrixWorld(true); return d; }
function proj(v) { const p = v.clone().project(E.cam); if (p.z > 1) return null; return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
const wpos = (o, l = [0, 0, 0]) => { o.updateMatrixWorld(true); return o.localToWorld(V(...l)); };
const L3 = (a, b, k) => V(...a).lerp(V(...b), ease(k));
const cam = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => ({ pos: L3(p0, p1, k), target: L3(t0, t1, k), fov, shadow });
const camP = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => cam([ZX + p0[0], p0[1], p0[2]], [ZX + p1[0], p1[1], p1[2]], [ZX + t0[0], t0[1], t0[2]], [ZX + t1[0], t1[1], t1[2]], k, fov, shadow);
let zState = ''; function room(st) { clock.visible = st.muell === 0; const full = { muell: 1, schimmel: 1, rollladen: 0, kakerlake: true, licht: 'nacht', bettAlt: 1, ...st }; const key = JSON.stringify(full); if (key !== zState) { Z.set(full); zState = key; } }
const S = i => SN[i].start; const Wt = (word, n = 0) => { let c = 0; for (const se of SN) for (const w of se.words) if (w.w.toLowerCase().replace(/[^a-zäöüß-]/g, '') === word) { if (c === n) return w.start; c++; } return 0; };
const since = (t, t0, d = 0.25) => clamp((t - t0) / d);
const head = (d, y = 0.17) => wpos(d.userData.head, [0, y, 0]);
const mouthP = d => wpos(d.userData.head, [0, 0.08, 0.16]);
const ROACH0 = { p: V(-1.0, 0.32, 0.5), ry: 0.7 }; const PIL = V(-1.68, 0.66, -1.62);
function roachAt(p, ry) { Z.roach.position.copy(p); Z.roach.rotation.y = ry; }
// Foto „dani abi 2018“ (wie F5) + Kevin-Foto (Nahaufnahme)
let snap = null, kevSnap = null; { const dY = createDaniel({ ...TAG1, bauch: 0, frisur: 'mittelscheitel', oberteil: 'tshirt', pickel: 0.15, augenringe: 0, muede: 0.1, monobraue: 0.4, headset: false, haarFett: 0, fettHaut: 0, stink: 0, fliegen: 0, naegel: 0, flecken: 0, doppelkinn: 0, buckel: 0, bart: 0 }); E.scene.add(dY);
  const ph = new THREE.Group(); ph.position.set(60, 0, 0); E.scene.add(ph); const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), M({ map: T.bricks(0xa8503a, 4, 3) })); wall.position.set(0, 2.5, -1.2); ph.add(wall); const gr = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), M({ map: T.gravel(0x9a948a, 4) })); gr.rotation.x = -Math.PI / 2; ph.add(gr);
  const hat = new THREE.Group(); hat.add(box(0.36, 0.02, 0.36, M({ color: 0x15151a, roughness: 0.6 }), 0, 0, 0), cyl(0.15, 0.15, 0.08, M({ color: 0x15151a }), 0, -0.04, 0, 20), cyl(0.006, 0.006, 0.14, M({ color: 0xf0c02a }), 0.16, -0.06, 0.1, 6)); hat.rotation.set(-0.15, 0.6, 0.08); hat.position.set(0, 0.35, 0); dY.userData.head.add(hat);
  persons.forEach(d => d.visible = false); Z.root.visible = false; place(dY, [60, 0, 0], 0.15, { present: true }, 'grin'); let m = E.setMode('inside', PHOTO); E.render({ pos: V(60.1, 1.62, 2.6), target: V(60.05, 1.6, 0), fov: 40, shadow: 4 }, m);
  snap = document.createElement('canvas'); snap.width = W; snap.height = H; snap.getContext('2d').drawImage(E.renderer.domElement, 0, 0); dY.visible = false;
  // Kevin-Foto: Nahaufnahme der Wange im hellen Zimmer
  Z.root.visible = true; room({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: 1, licht: 'tag' }); place(dH, [0.15, 0, 0.35], 0, {}, 'grin'); const kp = wpos(kevin); m = E.setMode('inside', DAYROOM); E.render({ pos: kp.clone().add(V(-0.06, 0.02, 0.28)), target: kp, fov: 36, shadow: 2 }, m);
  kevSnap = document.createElement('canvas'); kevSnap.width = W; kevSnap.height = H; kevSnap.getContext('2d').drawImage(E.renderer.domElement, 0, 0); dH.visible = false; zState = ''; }
function karo(x) { x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(90,130,200,0.35)'; x.lineWidth = 2 * s; for (let i = 0; i < W; i += 36 * s) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j < H; j += 36 * s) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); } }
const tag1 = (t) => x => HUD.badge(x, s, 'TAG 1', since(t, 0, 0.2), HUD.COL.rot);
const shake = (t, t0, amp = 0.04) => { const e = Math.max(0, 1 - (t - t0) / 0.6); return e > 0 && t >= t0 ? V(Math.sin(t * 61) * amp * e, Math.sin(t * 47 + 1) * amp * e, 0) : V(0, 0, 0); };
const glitter = (d, t, y = 0.1) => { sparks.visible = true; const h = head(d, y); sparks.position.copy(h); sparks.children.forEach(st => { const [ox, oy, oz, ph] = st.userData.o; const f = (t * 0.7 + ph) % 1; st.position.set(ox * (1 + f * 0.3), oy + f * 0.2, oz); st.scale.setScalar(Math.sin(f * Math.PI) * 1.2); st.rotation.z = f * 3; }); };
// Glanz-Stern (2D) an einer Bildposition
function glint(x, p, k, size = 60) { if (!p || k <= 0) return; x.save(); x.translate(p[0], p[1]); x.rotate(k * 1.2); const r = size * s * (0.6 + 0.4 * Math.sin(k * 9)); x.fillStyle = 'rgba(255,255,240,0.95)'; x.shadowColor = '#fff'; x.shadowBlur = 20 * s; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, rr = i % 2 ? r * 0.18 : r; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); x.fill(); x.restore(); }
// Sternbild-Linien über die Pickel
function constellation(x, d, k) { if (k <= 0 || STAR.length < 2) return; const pts = STAR.map(p => proj(wpos(d.userData.head, [p.x, p.y, p.z]))); const n = (pts.length - 1) * clamp(k);
  x.save(); x.strokeStyle = 'rgba(255,255,255,0.95)'; x.lineWidth = 6 * s; x.shadowColor = 'rgba(120,180,255,0.9)'; x.shadowBlur = 12 * s; x.setLineDash([10 * s, 7 * s]); x.beginPath();
  for (let i = 0; i <= Math.floor(n); i++) { const p = pts[i]; if (!p) continue; if (i === 0) x.moveTo(...p); else x.lineTo(...p); } const f = n - Math.floor(n), i0 = Math.floor(n); if (f > 0 && pts[i0] && pts[i0 + 1]) x.lineTo(pts[i0][0] + (pts[i0 + 1][0] - pts[i0][0]) * f, pts[i0][1] + (pts[i0 + 1][1] - pts[i0][1]) * f); x.stroke(); x.setLineDash([]);
  for (let i = 0; i <= Math.floor(n) && i < pts.length; i++) if (pts[i]) { x.fillStyle = '#fff6c0'; x.beginPath(); x.arc(pts[i][0], pts[i][1], 7 * s, 0, 7); x.fill(); } x.restore(); }
// Zähler-Panel („PICKEL: 112“)
function counter(x, label, val, k, y = 520) { if (k <= 0) return; x.save(); x.scale(s, s); x.globalAlpha = Math.min(1, k * 4); x.translate(540, y); const sc = 0.85 + 0.15 * ease(k * 3); x.scale(sc, sc); x.fillStyle = 'rgba(14,16,24,0.85)'; x.beginPath(); x.roundRect(-250, -70, 500, 140, 28); x.fill();
  x.font = 'bold 44px Poppins'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(label, 0, -10); x.font = 'bold 64px Poppins'; x.fillStyle = HUD.COL.rot; x.fillText(val, 0, 52); x.restore(); }

// Praxis: Patient im Behandlungsstuhl (Blick +x, zurückgelehnt), Ärztin an der Seite
const SEAT = [ZX + 0.02, 0, 0];
function chairPose(d, face, t, open = 0) { place(d, SEAT, Math.PI / 2, { sit: true, seatH: 0.58, lean: -0.92 }, face, t); d.userData.head.rotation.x = -0.25; d.userData.arms.forEach((a, i) => { a.rotation.set(-0.2, 0, (i ? -1 : 1) * 0.35); d.userData.elbows[i].rotation.set(-0.9, 0, 0); }); if (open) d.userData.setMouthOpen(open); d.updateMatrixWorld(true); PA.spot.target.position.copy(head(d, 0.1)); return d; }
function dermAt(p, ry, face, t, ps = { hold: true }) { return place(derm, [ZX + p[0], 0, p[2]], ry, ps, face, t); }
function reach(k = 1) { const a = derm.userData.arms[0]; a.rotation.set(-1.45 * k - 0.1, 0, 0.25); derm.userData.elbows[0].rotation.set(-0.35, 0, 0); derm.updateMatrixWorld(true); }
function faceDir(d) { return wpos(d.userData.head, [0, 0.12, 1]).sub(wpos(d.userData.head, [0, 0.12, 0])).normalize(); }
function faceCam(d, k, dist0, dist1, side = 0.0, up = 0.0, fov = 40, y = 0.15) { const m = wpos(d.userData.head, [0, y, 0.14]), n = faceDir(d); const sideV = V(0, 0, 1); const p0 = m.clone().addScaledVector(n, dist0).addScaledVector(sideV, side).add(V(0, up, 0)), p1 = m.clone().addScaledVector(n, dist1).addScaledVector(sideV, side * 0.9).add(V(0, up, 0)); return { pos: p0.lerp(p1, ease(k)), target: m.clone(), fov, shadow: 2 }; }
// Hände ans Gesicht (Waschen/Eincremen)
function faceHands(d, w = 0) { d.userData.arms.forEach((a, i) => { a.rotation.set(-1.25 + Math.sin(w) * 0.07 * (i ? 1 : -1), 0, (i ? -1 : 1) * 0.42); d.userData.elbows[i].rotation.set(-2.15, 0, 0); }); d.updateMatrixWorld(true); }
function holdUp(d, o, p = [0, -0.07, 0.04], r = [0, 0, 0]) { d.userData.arms[0].rotation.set(-1.7, 0, 0.45); d.userData.elbows[0].rotation.set(-1.3, 0, 0); d.userData.hands[0].add(o); o.position.set(...p); o.rotation.set(...r); d.updateMatrixWorld(true); return o; }

// ---------- Shots ----------
const SH = [];
const ROOMSTAND = [0.15, 0, 0.35];
const CLEAN = (licht = 'tag') => room({ muell: 0, schimmel: 0, bettAlt: 0, rollladen: licht === 'tag' ? 1 : 0.2, licht });
// 0–4 Hook: Tag-1-Daniel im alten Zimmer
SH[0] = [(k, t) => { hideAll(); room({}); roachAt(ROACH0.p, ROACH0.ry); place(d1, ROOMSTAND, -0.2, {}, 'neutral', t); return { c: cam([-0.1, 1.15, 3.4], [-0.05, 1.15, 2.9], [0.12, 1.0, 0.3], [0.12, 1.05, 0.3], k, 50, 5), mode: NIGHT, draw: tag1(t) }; }];
SH[1] = [(k, t) => { hideAll(); room({}); place(d1, ROOMSTAND, 0.5, {}, 'smug', t); return { c: cam([1.2, 1.25, 2.0], [1.1, 1.2, 1.85], [0.15, 1.05, 0.35], [0.15, 1.05, 0.35], k, 46, 4), mode: NIGHT, draw: x => { tag1(t)(x); HUD.arrowLabel(x, s, 'STINKT', proj(V(0.55, 1.2, 0.45)), [760, 560], since(t, Wt('stinkt'), 0.25)); } }; },
  (k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, -0.25, {}, 'neutral', t); const h = head(d, 0.2); const fly = d.userData.fx.userData.flies[1]; return { c: cam([h.x - 0.25, h.y + 0.1, h.z + 1.4], [h.x - 0.2, h.y + 0.08, h.z + 1.2], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: NIGHT, draw: x => { tag1(t)(x); HUD.arrowLabel(x, s, 'UNTERMIETER', proj(wpos(fly)), [300, 560], since(t, Wt('fliegen'), 0.25)); } }; }];
SH[2] = [(k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x - 0.2, h.y, h.z + 1.5], [h.x - 0.15, h.y, h.z + 1.25], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: x => HUD.trainPanel(x, s, 9, clamp((t - S(2) + 0.05) / 1.9), { y: 420 }) }; }];
SH[3] = [(k, t) => { hideAll(); return { c: { pos: V(60.1, 1.62, 2.6), target: V(60.05, 1.6, 0), fov: 40, shadow: 3 }, mode: PHOTO, draw: x => { karo(x); HUD.polaroid(x, s, W, H, snap, 'dani abi 2018 :)', since(t, S(3) - 0.05, 0.4), { y: 860, rot: -0.06 + 0.03 * k }); } }; }];
SH[4] = [(k, t) => { hideAll(); room({}); const d = place(d1, ROOMSTAND, 0.0, {}, 'angst', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.9], [h.x, h.y - 0.02, h.z + 1.15], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: NIGHT }; }];
// 5 Inzwischen geduscht, Haare sitzen, Zähne strahlen – Badge TAG 6
const tag6 = (t) => x => HUD.badge(x, s, 'TAG 6', since(t, S(5), 0.2), HUD.COL.gruen);
SH[5] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dH, ROOMSTAND, -0.1, { present: true }, 'smug', t); return { c: cam([0.3, 1.25, 2.9], [0.2, 1.2, 2.6], [0.12, 1.0, 0.3], [0.12, 1.0, 0.3], k, 50, 5), mode: DAYROOM, draw: x => { tag6(t)(x); HUD.arrowLabel(x, s, 'GEDUSCHT ✓', proj(head(dH, -0.25)), [300, 520], since(t, Wt('geduscht'), 0.25)); } }; },
  (k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dH, ROOMSTAND, -0.1, {}, 'smug', t); const h = head(d, 0.22); return { c: cam([h.x + 0.2, h.y + 0.05, h.z + 1.45], [h.x + 0.16, h.y + 0.04, h.z + 1.3], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 42, 3), mode: DAYROOM, draw: x => { tag6(t)(x); HUD.arrowLabel(x, s, 'HAARE ✓', proj(head(d, 0.36)), [760, 520], since(t, Wt('haare'), 0.25)); } }; },
  (k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dH, ROOMSTAND, 0.05, {}, 'grin', t); d.userData.setMouthOpen(0.7); glitter(d, t, 0.08); const h = head(d, 0.12); return { c: cam([h.x + 0.12, h.y + 0.02, h.z + 1.1], [h.x + 0.1, h.y + 0.02, h.z + 0.98], [h.x, h.y + 0.02, h.z], [h.x, h.y + 0.02, h.z], k, 42, 3), mode: DAYROOM, draw: x => { tag6(t)(x); HUD.arrowLabel(x, s, 'ZÄHNE ✓', proj(mouthP(d)), [760, 1000], since(t, Wt('zähne'), 0.25)); } }; }];
// 6 Ihr habt kommentiert: / 7 Haut. – Kommentar-Karte
const KOMM = (t, k0) => x => { x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, 0, W, H); HUD.comment(x, s, W, H, 'lenny.exe', 'HAUT!!! seine stirn reflektiert mein handylicht 😭', since(t, k0, 0.35), { y: 520, tag: '· Folge 5', likes: '2.087', antwort: true }); };
SH[6] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dH, [-0.3, 0, -0.2], 0.5, {}, 'neutral', t); return { c: cam([0.55, 1.75, 1.9], [0.5, 1.78, 1.82], [-0.55, 0.8, -1.0], [-0.55, 0.8, -1.0], k, 64, 6), mode: DAYROOM, draw: KOMM(t, S(6) + 0.2) }; }];
SH[7] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dH, [-0.3, 0, -0.2], 0.5, {}, 'shock', t); return { c: cam([0.5, 1.78, 1.82], [0.45, 1.8, 1.75], [-0.55, 0.8, -1.0], [-0.55, 0.8, -1.0], k, 64, 6), mode: DAYROOM, draw: KOMM(t, S(6) + 0.2) }; }];
// 8 Also gut.
SH[8] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, -0.15, { present: true }, 'smug', t); const h = head(d); return { c: cam([h.x + 0.2, h.y - 0.1, h.z + 1.6], [h.x + 0.15, h.y - 0.1, h.z + 1.45], [h.x, h.y - 0.25, h.z], [h.x, h.y - 0.25, h.z], k, 46, 3), mode: DAYROOM }; }];
// 9 Seine Haut hat folgende Probleme: – Gesicht nah
SH[9] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, 0.0, {}, 'neutral', t); const h = head(d, 0.17); return { c: cam([h.x + 0.25, h.y + 0.05, h.z + 1.3], [h.x + 0.18, h.y + 0.04, h.z + 1.1], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 42, 3), mode: DAYROOM }; }];
// 10 Sternbilder – Linien über die Pickel
SH[10] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, 0.0, {}, 'neutral', t); const h = head(d, 0.16); return { c: cam([h.x + 0.05, h.y + 0.02, h.z + 0.95], [h.x + 0.04, h.y + 0.02, h.z + 0.85], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 40, 2), mode: DAYROOM,
  draw: x => { constellation(x, d, (t - Wt('sternbilder') + 0.15) / 0.6); HUD.arrowLabel(x, s, 'GROSSER WAGEN', proj(head(d, 0.32)), [540, 420], since(t, Wt('sternbilder') + 0.5, 0.25)); } }; }];
// 11 Stirn glänzt wie eine Pfanne – Stirn + Pfanne daneben
SH[11] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, 0.0, {}, 'neutral', t); const h = head(d, 0.27); return { c: cam([h.x - 0.1, h.y + 0.1, h.z + 0.85], [h.x - 0.08, h.y + 0.08, h.z + 0.75], [h.x, h.y - 0.06, h.z], [h.x, h.y - 0.06, h.z], k, 40, 2), mode: DAYROOM,
  draw: x => { glint(x, proj(wpos(d.userData.head, [0.03, 0.29, 0.15])), since(t, Wt('glänzt') - 0.05, 0.3) * (1 + t * 0.2), 70); HUD.arrowLabel(x, s, 'GLANZ 98 %', proj(wpos(d.userData.head, [0.0, 0.3, 0.15])), [760, 520], since(t, Wt('glänzt'), 0.25)); } }; },
  (k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, 0.0, {}, 'smug', t); const h = head(d, 0.2); pfanne.visible = true; const pk = ease(since(t, Wt('pfanne') - 0.15, 0.25)); pfanne.position.copy(h).add(V(0.25, -0.07, 0.12)); pfanne.rotation.set(0.75, 0, -0.9); pfanne.scale.setScalar(0.001 + 0.75 * pk);
    return { c: cam([h.x + 0.2, h.y + 0.1, h.z + 1.35], [h.x + 0.19, h.y + 0.09, h.z + 1.2], [h.x + 0.19, h.y - 0.02, h.z], [h.x + 0.19, h.y - 0.02, h.z], k, 42, 3), mode: DAYROOM, draw: x => { glint(x, proj(wpos(d.userData.head, [0.03, 0.29, 0.15])), 0.6 + t * 0.3, 55); glint(x, proj(pfanne.position.clone().add(V(-0.04, 0.05, 0.03))), pk * (0.5 + t * 0.3), 65); } }; }];
// 12 Kevin – Wange ganz nah
SH[12] = [(k, t) => { hideAll(); CLEAN(); const d = place(dH, ROOMSTAND, 0.0, {}, 'grin', t); const kp = wpos(kevin); return { c: cam([kp.x - 0.18, kp.y + 0.04, kp.z + 0.62], [kp.x - 0.14, kp.y + 0.03, kp.z + 0.5], [kp.x + 0.05, kp.y + 0.03, kp.z], [kp.x + 0.05, kp.y + 0.03, kp.z], k, 40, 2), mode: DAYROOM,
  draw: x => HUD.arrowLabel(x, s, 'KEVIN 👋', proj(kp), [300, 560], since(t, Wt('kevin'), 0.25)) }; }];
// 13 Verbesserung Nummer eins: – Straße zur Praxis
SH[13] = [(k, t) => { hideAll(); place(dH, [ZX - 5.2 + 1.8 * k, 0.12, 3.7], Math.PI / 2 - 0.25, { walk: t * 7, amp: 0.45 }, 'neutral', t); return { c: camP([-4.4, 1.45, 7.6], [-2.8, 1.45, 7.3], [-4.6, 1.9, 2.8], [-3.0, 1.9, 2.8], k, 52, 8), mode: STREET }; }];
// 14 Ab zur Hautärztin. – Eingang mit Schild
SH[14] = [(k, t) => { hideAll(); place(dH, [ZX + 2.6 + 1.5 * k, 0.12, 3.6 - 0.4 * k], Math.PI / 2 - 0.5 * k, { walk: t * 7, amp: 0.4 }, 'smug', t); return { c: camP([1.4, 1.55, 9.0], [1.8, 1.6, 8.6], [2.3, 2.6, 2.4], [2.7, 2.6, 2.4], k, 58, 7), mode: STREET }; }];
// 15 Sie zählt die Pickel … und holt einen Taschenrechner.
const dermSide = [-0.48, 0, 0.62];
SH[15] = [(k, t) => { hideAll(); const d = chairPose(dH, 'angst', t); dermAt(dermSide, Math.PI, 'neutral', t); reach(0.6); const n = Math.floor(clamp((t - Wt('zählt')) / 1.0) * 112);
    return { c: camP([-1.75, 1.5, -0.95], [-1.65, 1.5, -0.85], [-0.4, 1.22, 0.4], [-0.4, 1.22, 0.4], k, 50, 4), mode: PRAXIS, draw: x => counter(x, 'PICKEL', String(n), since(t, Wt('zählt'), 0.2), 470) }; },
  (k, t) => { hideAll(); chairPose(dH, 'angst', t); const b = dermAt([-1.0, 0, 0.9], 0.6, 'shock', t, {}); calc.scale.setScalar(1.8); holdUp(b, calc, [0, -0.1, 0.06], [0.2, Math.PI, 0]); const cp = wpos(calc); const h = head(b, 0.1); const fd = V(Math.sin(0.6), 0, Math.cos(0.6)); const mid = cp.clone().lerp(h, 0.5);
    return { c: { pos: mid.clone().addScaledVector(fd, 1.05 - 0.12 * ease(k)).add(V(0.12, 0.03, -0.1)), target: mid, fov: 44, shadow: 3 }, mode: PRAXIS,
      draw: x => { HUD.arrowLabel(x, s, 'ERROR', proj(cp), [760, 520], since(t, Wt('taschenrechner'), 0.25)); HUD.fixStamp(x, s, W, H, 'HAUTÄRZTIN', clamp((t - Wt('taschenrechner') - 0.4) / 1.0)); } }; }];
// 16 Verbesserung Nummer zwei: – Ärztin mit Schale + Pinsel
SH[16] = [(k, t) => { hideAll(); chairPose(dH, 'angst', t); const b = dermAt(dermSide, Math.PI, 'grin', t); reach(0.7); b.userData.hands[0].add(br); br.position.set(0, -0.05, 0.04); br.rotation.set(1.2, 0, 0); b.userData.hands[1].add(bowl); bowl.position.set(0, -0.06, 0.05);
  return { c: camP([-2.0, 1.55, -1.2], [-1.9, 1.55, -1.1], [-0.35, 1.15, 0.35], [-0.35, 1.15, 0.35], k, 54, 6), mode: PRAXIS }; }];
// 17 Eine grüne Gesichtsmaske. – Maske kommt drauf
SH[17] = [(k, t) => { hideAll(); const d = chairPose(dH, 'neutral', t); const mk = since(t, S(17) + 0.1, 0.9); maskG.visible = mk > 0; maskM.opacity = Math.min(1, mk * 1.5); kevin.visible = mk < 0.6; dermAt(dermSide, Math.PI, 'neutral', t); reach(0.8); derm.userData.hands[0].add(br); br.position.set(0, -0.05, 0.04); br.rotation.set(1.2, 0, 0);
  return { c: faceCam(d, k, 1.05, 0.92, 0.2, 0.04, 40), mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, 'GRÜN', proj(wpos(d.userData.head, [0.07, 0.24, 0.15])), [760, 520], since(t, Wt('grüne'), 0.25)) }; }];
// 18 Ork – Nahaufnahme mit Maske
SH[18] = [(k, t) => { hideAll(); const d = chairPose(dH, 'smug', t); maskG.visible = true; kevin.visible = false; const sk = shake(t, Wt('ork') - 0.05, 0.01); const c = faceCam(d, k, 0.9, 0.8, -0.1, 0.03, 40); c.pos.add(sk);
  return { c, mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, 'ORK LVL 1 ⚔️', proj(wpos(d.userData.head, [0, 0.34, 0.1])), [540, 480], since(t, Wt('ork'), 0.25)) }; }];
// 19 Zwanzig Minuten später: – Wanduhr dreht vor
SH[19] = [(k, t) => { hideAll(); chairPose(dH, 'smug', t); maskG.visible = true; if (CLOCK) CLOCK.rotation.z = -k * 8; return { c: camP([-1.2, 2.3, -1.3], [-1.2, 2.3, -1.45], [-1.2, 2.3, -2.1], [-1.2, 2.3, -2.1], k, 40, 3), mode: PRAXIS, draw: x => HUD.arrowLabel(x, s, '+20 MIN', proj(V(ZX - 1.2, 2.45, -2.0)), [540, 480], since(t, S(19), 0.25)) }; }];
// 20 Die Maske kommt ab, und Kevin ist weg.
SH[20] = [(k, t) => { hideAll(); const off = since(t, Wt('ab', 1) - 0.15, 0.45); const d = chairPose(off >= 1 ? dK : dH, off >= 1 ? 'grin' : 'neutral', t); if (off < 1) { maskG.visible = true; kevin.visible = false; maskG.position.set(0, 0.02 * off, 0.12 * ease(off)); maskM.opacity = 1 - off; }
    return { c: faceCam(d, k, 0.95, 0.85, 0.14, 0.03, 40), mode: PRAXIS }; },
  (k, t) => { hideAll(); const d = chairPose(dK, 'grin', t); glitter(d, t, 0.12); const kp = wpos(d.userData.head, [KEVL.p.x, KEVL.p.y, KEVL.p.z]);
    return { c: faceCam(d, k, 0.85, 0.75, 0.12, 0.02, 40, 0.13), mode: PRAXIS, draw: x => { HUD.arrowLabel(x, s, 'KEVIN ✗', proj(kp), [300, 560], since(t, Wt('kevin', 1), 0.25)); HUD.fixStamp(x, s, W, H, 'MASKE', clamp((t - Wt('weg') - 0.3) / 1.0)); } }; }];
// 21 Verbesserung Nummer drei: – Bad abends, Daniel am Waschbecken
const MIR = [40.75, 0, -0.1];
SH[21] = [(k, t) => { hideAll(); place(dK, MIR, Math.PI / 2, {}, 'neutral', t); return { c: cam([39.75, 1.45, 1.15], [39.5, 1.4, 0.5], [40.75, 1.1, -0.1], [40.75, 1.1, -0.1], k, 60, 4), mode: BATH }; }];
// 22 Eine Routine. – Drei Produkte am Waschbecken
const sinkTop = () => wpos(BA.sink, [0, 0.92, 0]);
SH[22] = [(k, t) => { hideAll(); const st = sinkTop(); [tWash, tCreme, tSun].forEach((o, i) => { E.scene.add(o); o.position.copy(st).add(V(-0.08, 0.07, -0.2 + i * 0.075)); o.rotation.set(0, -Math.PI / 2, 0); o.visible = since(t, S(22) + i * 0.12, 0.1) > 0; });
  return { c: cam([st.x - 0.55, st.y + 0.25, st.z + 0.42], [st.x - 0.47, st.y + 0.22, st.z + 0.36], [st.x - 0.08, st.y + 0.07, st.z - 0.12], [st.x - 0.08, st.y + 0.07, st.z - 0.12], k, 46, 3), mode: BATH, draw: x => HUD.arrowLabel(x, s, 'ROUTINE', proj(st.clone().add(V(-0.08, 0.18, -0.12))), [540, 520], since(t, Wt('routine'), 0.25)) }; }];
// 23 Waschen, Creme, Sonnenschutz.
const BRY = -Math.PI / 2 + 0.45; const bathFace = (d, k) => { const h = head(d, 0.12); const n = V(Math.sin(BRY), 0, Math.cos(BRY)); const p0 = h.clone().addScaledVector(n, 1.4).add(V(0, 0.02, 0)), p1 = h.clone().addScaledVector(n, 1.25).add(V(0, 0.02, 0)); return { pos: p0.lerp(p1, ease(k)), target: h.clone().add(V(0, -0.14, 0)), fov: 44, shadow: 3 }; };
SH[23] = [(k, t) => { hideAll(); const d = place(dK, MIR, BRY, {}, 'smug', t); faceHands(d, t * 14); d.userData.head.add(foam); foam.visible = true; return { c: bathFace(d, k), mode: BATH, draw: x => HUD.arrowLabel(x, s, '1  WASCHEN', proj(head(d, 0.32)), [540, 480], since(t, Wt('waschen'), 0.2)) }; },
  (k, t) => { hideAll(); const d = place(dK, MIR, BRY, {}, 'grin', t); faceHands(d, 0.5); d.userData.head.add(tCreme); tCreme.position.set(0.13, 0.06, 0.2); tCreme.rotation.set(0.3, 0, 0.5); return { c: bathFace(d, k), mode: BATH, draw: x => HUD.arrowLabel(x, s, '2  CREME', proj(wpos(tCreme)), [760, 520], since(t, Wt('creme'), 0.2)) }; },
  (k, t) => { hideAll(); const d = place(dK, MIR, BRY, {}, 'smug', t); faceHands(d, 0.5); d.userData.head.add(tSun); tSun.position.set(-0.14, 0.04, 0.21); tSun.rotation.set(0.2, 0, -0.4); return { c: bathFace(d, k), mode: BATH, draw: x => HUD.arrowLabel(x, s, '3  SPF 50 ☀️', proj(wpos(tSun)), [760, 520], since(t, Wt('sonnenschutz'), 0.2)) }; }];
// 24 Jeden Abend. – Zimmer abends, Daniel cremt sich am Schreibtisch ein
SH[24] = [(k, t) => { hideAll(); CLEAN('nacht'); const d = place(dK, [0.0, 0, -0.6], -0.3, {}, 'smug', t); faceHands(d, t * 10); const h = head(d, 0.12);
  return { c: cam([h.x + 0.55, h.y + 0.15, h.z + 1.35], [h.x + 0.45, h.y + 0.12, h.z + 1.15], [h.x, h.y - 0.15, h.z], [h.x, h.y - 0.15, h.z], k, 48, 4), mode: EVENING, draw: x => HUD.arrowLabel(x, s, 'JEDEN ABEND', proj(head(d, 0.36)), [540, 480], since(t, Wt('jeden'), 0.25)) }; }];
// 25 Wecker gestellt – Wecker klingelt
SH[25] = [(k, t) => { hideAll(); CLEAN('nacht'); const ring = since(t, Wt('wecker') - 0.1, 0.05) > 0; clock.position.y = 0.77 + (ring ? Math.abs(Math.sin(t * 40)) * 0.01 : 0); clock.rotation.z = ring ? Math.sin(t * 55) * 0.05 : 0; const cp = wpos(clock, [0, 0.06, 0]);
  return { c: cam([cp.x - 0.12, cp.y + 0.12, cp.z + 0.62], [cp.x - 0.08, cp.y + 0.1, cp.z + 0.5], [cp.x, cp.y, cp.z], [cp.x, cp.y, cp.z], k, 42, 2), mode: EVENING, draw: x => { if (ring) { glint(x, proj(cp.clone().add(V(-0.12, 0.1, 0))), 0.5 + t, 30); glint(x, proj(cp.clone().add(V(0.12, 0.1, 0))), 0.8 + t, 30); } HUD.fixStamp(x, s, W, H, 'ROUTINE', clamp((t - Wt('gestellt') - 0.3) / 1.0)); } }; }];
// 26 Das Ergebnis: – Zimmer am Tag, Daniel dreht sich um
SH[26] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); const d = place(dG, ROOMSTAND, Math.PI * (1 - ease(k * 1.4)), {}, 'smug', t); const h = head(d, 0.15); return { c: cam([h.x + 0.1, h.y - 0.05, h.z + 1.6], [h.x + 0.08, h.y - 0.03, h.z + 1.2], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.05, h.z], k, 44, 4), mode: DAYROOM }; }];
// 27 Glatte Haut. – Glitzer
SH[27] = [(k, t) => { hideAll(); CLEAN(); const d = place(dG, ROOMSTAND, 0.05, {}, 'grin', t); glitter(d, t, 0.14); const h = head(d, 0.16); return { c: cam([h.x + 0.1, h.y + 0.02, h.z + 1.05], [h.x + 0.08, h.y + 0.02, h.z + 0.92], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 42, 2), mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, 'GLATT ✓', proj(wpos(d.userData.head, [-0.09, 0.12, 0.13])), [300, 1480], since(t, Wt('glatte'), 0.25)) }; }];
// 28 Kein Glanz, keine Pickel.
SH[28] = [(k, t) => { hideAll(); CLEAN(); const d = place(dG, ROOMSTAND, -0.1, {}, 'smug', t); const h = head(d, 0.2); return { c: cam([h.x - 0.12, h.y + 0.04, h.z + 0.98], [h.x - 0.1, h.y + 0.04, h.z + 0.88], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 40, 2), mode: DAYROOM,
  draw: x => { HUD.arrowLabel(x, s, 'MATT ✓', proj(wpos(d.userData.head, [0.02, 0.29, 0.15])), [760, 480], since(t, Wt('glanz'), 0.25)); HUD.arrowLabel(x, s, 'PICKEL: 0', proj(wpos(d.userData.head, [-0.1, 0.1, 0.13])), [300, 1480], since(t, Wt('pickel', 3), 0.25)); } }; }];
// 29 Nur Kevin fehlt ihm ein bisschen. – traurig + Kevin-Foto
SH[29] = [(k, t) => { hideAll(); CLEAN(); const d = place(dG, ROOMSTAND, 0.1, {}, 'sad', t); const h = head(d, 0.12); return { c: cam([h.x + 0.1, h.y + 0.02, h.z + 1.75], [h.x + 0.08, h.y + 0.02, h.z + 1.6], [h.x, h.y - 0.3, h.z], [h.x, h.y - 0.3, h.z], k, 44, 3), mode: DAYROOM,
  draw: x => HUD.polaroid(x, s, W, H, kevSnap, 'rip kevin 🕊️', since(t, Wt('kevin', 2) - 0.05, 0.4), { y: 1330, rot: 0.07 - 0.02 * k }) }; }];
// 30 Aber dann: / 31 dicke Brillengläser – Augen wirken riesig
SH[30] = [(k, t) => { hideAll(); CLEAN(); const d = place(dG, ROOMSTAND, 0.0, {}, 'neutral', t); const h = head(d, 0.18); return { c: cam([h.x, h.y + 0.02, h.z + 1.25], [h.x, h.y + 0.02, h.z + 1.05], [h.x, h.y - 0.03, h.z], [h.x, h.y - 0.03, h.z], k, 42, 2), mode: DAYROOM }; }];
SH[31] = [(k, t) => { hideAll(); CLEAN(); const d = place(dG, ROOMSTAND, 0.0, {}, 'shock', t); const g = 1 + 0.32 * ease(since(t, Wt('dick') - 0.1, 0.35)); d.userData.eyes.forEach(e => e.scale.setScalar(g)); const h = head(d, 0.185); const sk = shake(t, Wt('brillengläser'), 0.006);
  const c = cam([h.x + 0.02, h.y + 0.01, h.z + 0.72], [h.x + 0.01, h.y + 0.01, h.z + 0.6], [h.x, h.y, h.z], [h.x, h.y, h.z], k, 40, 2); c.pos.add(sk); return { c, mode: DAYROOM, draw: x => HUD.arrowLabel(x, s, 'FLASCHENBÖDEN', proj(wpos(d.userData.head, [0.06, 0.185, 0.18])), [760, 1480], since(t, Wt('brillengläser'), 0.25)) }; }];
// 32–34 Stand nach Tag 6 – Regler 34 → 40
const meter = t => x => HUD.chadMeter(x, s, 34, 40, clamp((t - S(32)) / 2.6), { y: 300, titel: 'STAND NACH TAG 6' });
SH[32] = [(k, t) => { hideAll(); CLEAN(); roachAt(PIL, Math.PI * 0.9); place(dG, ROOMSTAND, -0.1, { present: true }, 'grin', t); return { c: cam([0.3, 1.25, 2.9], [0.25, 1.22, 2.7], [0.12, 1.0, 0.3], [0.12, 1.0, 0.3], k, 50, 5), mode: DAYROOM, draw: meter(t) }; }];
SH[33] = [(k, t) => { hideAll(); CLEAN(); const d = place(dG, ROOMSTAND, -0.05, {}, 'grin', t); glitter(d, t, 0.14); const h = head(d, 0.15); return { c: cam([h.x + 0.15, h.y - 0.1, h.z + 1.8], [h.x + 0.12, h.y - 0.1, h.z + 1.6], [h.x, h.y + 0.05, h.z], [h.x, h.y + 0.05, h.z], k, 44, 3), mode: DAYROOM, draw: meter(t) }; }];
SH[34] = [(k, t) => { hideAll(); CLEAN(); place(dG, ROOMSTAND, -0.05, {}, 'smug', t); return { c: cam([0.2, 0.95, 2.4], [0.2, 1.0, 2.15], [0.15, 0.8, 0.35], [0.15, 0.85, 0.35], k, 50, 5), mode: DAYROOM, draw: x => { meter(t)(x); HUD.arrowLabel(x, s, 'NOCH NICHT', proj(V(0.15, 0.95, 0.5)), [540, 1480], since(t, Wt('rest'), 0.25)); } }; }];
// 35 Und jetzt ihr: – Blick in die Kamera
SH[35] = [(k, t) => { hideAll(); CLEAN(); const d = place(dG, ROOMSTAND, 0.0, {}, 'grin', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.9], [h.x, h.y - 0.02, h.z + 1.15], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: DAYROOM }; }];
// 36 Outfit oder Bart? / 37 Kommentiert ein Wort.
const VOPTS = [{ wort: 'OUTFIT', zeile: 'Gameshirt seit 2019 nicht gewechselt.' }, { wort: 'BART', zeile: 'Bart und Rücken wie ein Teppich.' }];
const v = (k, t, p0, p1) => { hideAll(); [VS.L, VS.R].forEach((d, i) => d.userData.update(t + i)); return { c: cam(p0, p1, [-300, 1.0, 0], [-300, 1.0, 0], k, 33, 3), mode: STUDIO, draw: x => HUD.voteOverlay(x, s, W, H, VOPTS, { t }) }; };
SH[36] = [(k, t) => v(k, t, [-300, 1.0, 8.4], [-300, 1.0, 7.8])];
SH[37] = [(k, t) => v(k, t, [-300, 1.0, 7.8], [-300, 1.0, 7.4])];

// ---------- Untertitel ----------
const NUM = { neun: '9', zwanzig: '20', eins: '1', zwei: '2', drei: '3', sechs: '6' };
const KEY = { daniel: 'gelb', stinkt: 'rot', fliegen: 'rot', problem: 'rot', '9': 'gelb', 'discord-freundin': 'lila', lea: 'pink', wirklich: 'rot', helfen: 'gruen', geduscht: 'gruen', haare: 'gruen', zähne: 'gruen', strahlen: 'gruen', kommentiert: 'gelb', haut: 'gelb', probleme: 'rot', pickel: 'rot', sternbilder: 'blau', stirn: 'gelb', glänzt: 'gelb', pfanne: 'gelb', kevin: 'rot', verbesserung: 'gelb', '1': 'gruen', '2': 'gruen', '3': 'gruen', hautärztin: 'blau', taschenrechner: 'rot', grüne: 'gruen', gesichtsmaske: 'gruen', ork: 'gruen', '20': 'gelb', minuten: 'gelb', maske: 'gruen', weg: 'gruen', routine: 'blau', waschen: 'blau', creme: 'blau', sonnenschutz: 'gelb', abend: 'lila', wecker: 'rot', ergebnis: 'gelb', glatte: 'gruen', glanz: 'gruen', bisschen: 'blau', dick: 'rot', brillengläser: 'rot', '6': 'gelb', glatt: 'gruen', rest: 'rot', outfit: 'gelb', bart: 'gelb', wort: 'gelb' };
const CAPS = [];
SN.forEach((se, si) => { const ws = se.words; let g = [];
  const flush = (endT) => { if (!g.length) return; CAPS.push({ t0: g[0].start, t1: endT, si, words: g.map(w => { let raw = w.w.toLowerCase(); const core = raw.replace(/[^a-zäöüß0-9-]/g, ''); const disp = NUM[core] ? raw.replace(core, NUM[core]) : raw; const key = NUM[core] || core; return [disp, KEY[key] || 0]; }) }); g = []; };
  ws.forEach((w) => { if (g.length && (g.length >= 3 || /[,.:?!]$/.test(g[g.length - 1].w) || w.w.length > 13)) flush(w.start); g.push(w); });
  flush(si + 1 < SN.length ? Math.min(se.end + 0.35, SN[si + 1].start) : DUR); });
const CAPY = { 6: 0.8, 7: 0.8, 29: 0.5, 32: 0.68, 33: 0.68, 34: 0.68, 36: 0.62, 37: 0.62 };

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
