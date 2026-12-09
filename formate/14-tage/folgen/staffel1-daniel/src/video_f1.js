// Folge 1 „Tag 1 von 14“ – Shot-Plan pro Satz (Timing aus f1/plan/timeline.json)
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { createDaniel, pose, TAG1, GEPFLEGT } from './daniel.js';
import { buildZimmer } from './zimmer.js';
import { T, M, box, cyl, sphere, rng } from './tex.js';
import * as HUD from './hud.js';

const TL = await (await fetch('/f1/plan/timeline.json')).json(); const SN = TL.sentences; const DUR = TL.duration; const FPS = 30;
const E = await createEngine(); const { W, H } = E; const s = W / 1080;
await document.fonts.load('bold 60px "Comic Relief"').catch(() => {}); await document.fonts.load('40px "Noto Color Emoji"').catch(() => {}); await document.fonts.load('bold 60px Poppins').catch(() => {});
const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H; document.body.appendChild(out); const ox = out.getContext('2d');
const V = (...a) => new THREE.Vector3(...a);
const ease = k => { k = Math.max(0, Math.min(1, k)); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---------- Licht ----------
const NIGHT = { skyTop: 0x0a1028, skyHor: 0x1a2448, fog: 0x0a1028, fogD: 0.0, key: [0x9ab4ff, 0.45, [0.3, 0.9, 0.5]], hemi: [0x7a8ed0, 0x3a2a3a, 1.0], fill: 0.18, rim: [0x8ab0ff, 0.6], env: 0.35, clouds: false, stars: false, vig: 0.3, bloom: 0.32, exp: 1.12, sat: 1.18, con: 1.06 };
const DARK = { ...NIGHT, hemi: [0x4a5a98, 0x1a1420, 0.55], key: [0x8aa4ff, 0.25, [0.3, 0.9, 0.5]], exp: 0.95, vig: 0.45 };
const STUDIO = { skyTop: 0x4fa3f0, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.0, key: [0xfff1dc, 2.4, [-0.3, 0.7, 0.9]], hemi: [0xeaf2ff, 0x9a8a78, 1.15], fill: 0.55, rim: [0xffffff, 0.9], env: 0.8, clouds: false, stars: false, vig: 0.08, bloom: 0.08, exp: 1.0, sat: 1.12, con: 1.05 };
const PHOTO = { skyTop: 0x5aa0f0, skyHor: 0xd8ecff, fog: 0xdcecff, fogD: 0.002, key: [0xffe8c8, 2.6, [-0.5, 0.6, 0.8]], hemi: [0xeaf2ff, 0xa89880, 1.1], fill: 0.4, rim: [0xfff0d0, 0.5], env: 0.8, clouds: true, stars: false, vig: 0.1, bloom: 0.12, exp: 1.02, sat: 1.0, con: 1.0 };

// ---------- Welt ----------
const Z = buildZimmer(E); Z.set({ licht: 'nacht' });
const BED = { ...TAG1, schuhe: 'socken' };
const dBed = createDaniel(BED); E.scene.add(dBed);
const dMain = createDaniel(TAG1); E.scene.add(dMain);
const YOUNG = { ...GEPFLEGT, bauch: 0, frisur: 'mittelscheitel', oberteil: 'tshirt', brille: 'alt', pickel: 0.15, augenringe: 0, muede: 0.1, monobraue: 0.4, headset: false };
const dYoung = createDaniel(YOUNG); E.scene.add(dYoung);
const photo = new THREE.Group(); photo.position.set(60, 0, 0); E.scene.add(photo);
{ const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), M({ map: T.bricks(0xa8503a, 4, 3) })); wall.position.set(0, 2.5, -1.2); photo.add(wall); const gr = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), M({ map: T.gravel(0x9a948a, 4) })); gr.rotation.x = -Math.PI / 2; photo.add(gr); }
{ const hat = new THREE.Group(); hat.add(box(0.36, 0.02, 0.36, M({ color: 0x15151a, roughness: 0.6 }), 0, 0, 0), cyl(0.15, 0.15, 0.08, M({ color: 0x15151a }), 0, -0.04, 0, 20), cyl(0.006, 0.006, 0.14, M({ color: 0xf0c02a }), 0.16, -0.06, 0.1, 6)); hat.rotation.set(-0.15, 0.6, 0.08); hat.position.set(0, 0.35, 0); dYoung.userData.head.add(hat); }
// Abstimmungs-Set (x = 200)
const vote = new THREE.Group(); vote.position.set(200, 0, 0); E.scene.add(vote);
const vbg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(HUD.voteBackground()), toneMapped: false })); vbg.material.map.colorSpace = THREE.SRGBColorSpace; vbg.position.set(0, 1.1, -1.2); vote.add(vbg);
const vfloor = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.ShadowMaterial({ opacity: 0.35 })); vfloor.rotation.x = -Math.PI / 2; vfloor.receiveShadow = true; vote.add(vfloor);
const dVL = createDaniel(TAG1), dVR = createDaniel(TAG1); vote.add(dVL, dVR);
const chrome = new THREE.MeshStandardMaterial({ color: 0xdadfe6, metalness: 0.9, roughness: 0.2 });
const shower = new THREE.Group(); shower.add(cyl(0.015, 0.018, 0.18, chrome, 0, -0.06, 0, 10)); { const h2 = cyl(0.06, 0.05, 0.03, chrome, 0, 0.05, 0.03, 20); h2.rotation.x = 1.2; shower.add(h2); }
shower.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, -0.15, 0), V(0.05, -0.4, 0.05), V(-0.05, -0.7, 0.1), V(0.1, -0.9, 0.1)]), 20, 0.008, 6), chrome));
const bag = new THREE.Group(); { const bm = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.25, metalness: 0.1 }); const bb = sphere(0.17, bm, 0, -0.22, 0, 20); bb.scale.set(1, 1.25, 0.95); bag.add(bb, cyl(0.02, 0.05, 0.08, bm, 0, -0.02, 0, 10)); }
dVL.position.set(-0.5, 0, 0); dVR.position.set(0.5, 0, 0); dVL.rotation.y = 0.18; dVR.rotation.y = -0.18;
dVL.userData.setFace('grin'); dVR.userData.setFace('angst'); pose(dVL, { hold: true }); pose(dVR, { hold: true });
dVL.userData.hands[0].add(shower); shower.position.set(0, -0.05, 0.03); shower.rotation.set(-1.2, 0, 0); dVR.userData.hands[0].add(bag); bag.position.set(0, -0.06, 0.02);
const voteRoach = (await import('./zimmer.js')).cockroach(); voteRoach.scale.multiplyScalar(2.2); vote.add(voteRoach);

// ---------- Bett-Szene: Daniel liegt, daneben Kissen mit Socken, Decke mit zwei Beulen ----------
const bedG = Z.A.bed; Z.A.bed.userData.blanket.visible = false;
const fake = new THREE.Group(); Z.root.add(fake); { const pm = M({ color: 0xece4d0, roughness: 0.95 }); const bol = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 1.05, 8, 16), pm); bol.rotation.x = Math.PI / 2; bol.position.set(0, 0.66, -0.75); bol.castShadow = true; fake.add(bol);
  const sockM = M({ color: 0xe8e2d4, roughness: 0.95 }); for (const sx of [-0.06, 0.06]) { const so = box(0.09, 0.2, 0.07, sockM, sx, 0.66, -0.06, 0.03); so.rotation.x = -0.15; fake.add(so); const st = box(0.09, 0.04, 0.072, M({ color: 0xc0392b }), sx, 0.73, -0.07, 0.01); st.rotation.x = -0.15; fake.add(st); }
  fake.position.set(-1.42, 0, 0); }
function layDaniel(laptop = true) { const d = dBed; d.visible = true; d.position.set(-1.84, 0.62, 0.0); d.rotation.set(-Math.PI / 2 + 0.12, 0, 0); d.userData.setFace('neutral'); pose(d, { lie: true, laptopLie: laptop }); d.userData.head.rotation.x = 0.55; d.updateMatrixWorld(true);
  const belly = d.userData.torso.localToWorld(V(0, 0.24, 0.42)); Z.laptop.position.copy(belly); Z.laptop.rotation.set(-0.1, Math.PI, 0); Z.laptop.userData.lid.rotation.x = -0.35; return d; }
// Decke als Höhenfeld über Daniel + Kissen (einmal per Raycast gebaut)
let cover = null;
function buildCover() { layDaniel(false); Z.laptop.visible = false; Z.root.updateMatrixWorld(true); const NX = 44, NZ = 64, w = 1.1, l = 1.36; const g = new THREE.PlaneGeometry(w, l, NX, NZ); g.rotateX(-Math.PI / 2);
  const targets = []; [dBed, fake].forEach(o => o.traverse(m => { if (m.isMesh && m.visible) targets.push(m); })); const rc = new THREE.Raycaster(); const p = g.attributes.position; const cx = -1.67, cz = -0.73; const hs = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, z = p.getZ(i) + cz; rc.set(V(x, 3, z), V(0, -1, 0)); const hit = rc.intersectObjects(targets, false)[0]; hs.push(Math.max(0.6, hit ? hit.point.y + 0.035 : 0.6)); }
  for (let it = 0; it < 4; it++) { const c = hs.slice(); for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { let a = 0, n = 0; for (const [di, dj] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii > NX || jj > NZ) continue; a += c[jj * (NX + 1) + ii]; n++; } hs[j * (NX + 1) + i] = Math.max(c[j * (NX + 1) + i] * 0.4 + a / n * 0.6, 0.6); } }
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const k = j * (NX + 1) + i; let y = hs[k]; if (i === 0 || i === NX) y -= 0.12; p.setY(k, y); } g.computeVertexNormals();
  const m = new THREE.Mesh(g, Z.A.blanketM); m.position.set(cx, 0, cz); m.castShadow = m.receiveShadow = true; m.material.side = THREE.DoubleSide; Z.root.add(m); cover = m; }
buildCover();

// ---------- Helfer ----------
const persons = [dBed, dMain, dYoung];
function hideAll() { persons.forEach(d => d.visible = false); Z.laptop.visible = false; cover.visible = false; fake.visible = false; Z.laptop.userData.light.intensity = 0; }
function place(d, p, ry = 0, ps = {}, face = 'neutral', t = 0) { d.visible = true; d.position.set(...p); d.rotation.set(0, ry, 0); d.userData.setFace(face); pose(d, ps); d.userData.update(t); d.updateMatrixWorld(true); return d; }
function proj(v) { const p = v.clone().project(E.cam); if (p.z > 1) return null; return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
const wpos = (o, l = [0, 0, 0]) => { o.updateMatrixWorld(true); return o.localToWorld(V(...l)); };
const L3 = (a, b, k) => V(...a).lerp(V(...b), ease(k));
const cam = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => ({ pos: L3(p0, p1, k), target: L3(t0, t1, k), fov, shadow });
let zState = ''; function room(st) { const key = JSON.stringify(st); if (key !== zState) { Z.set(st); zState = key; } }
function bedScene(t, face = 'neutral') { hideAll(); room({ licht: 'nacht' }); const d = layDaniel(); d.userData.setFace(face); d.userData.update(t); Z.laptop.visible = true; Z.laptop.userData.light.intensity = 1.8; fake.visible = true; return d; }
const dim = (a) => x => { x.fillStyle = `rgba(0,0,0,${a})`; x.fillRect(0, 0, W, H); };
// Polaroid-Bild einmal rendern
let snap = null;
function makeSnap() { hideAll(); place(dYoung, [60, 0, 0], 0.15, { present: true }, 'grin'); const m = E.setMode('inside', PHOTO); E.render({ pos: V(60.1, 1.62, 2.6), target: V(60.05, 1.6, 0), fov: 40, shadow: 4 }, m); snap = document.createElement('canvas'); snap.width = W; snap.height = H; snap.getContext('2d').drawImage(E.renderer.domElement, 0, 0); dYoung.visible = false; }
makeSnap();
function karo(x) { x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(90,130,200,0.35)'; x.lineWidth = 2 * s; for (let i = 0; i < W; i += 36 * s) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j < H; j += 36 * s) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); } }
const S = i => SN[i].start; const Wt = (word, n = 0) => { let c = 0; for (const se of SN) for (const w of se.words) if (w.w.toLowerCase().replace(/[^a-zäöüß-]/g, '') === word) { if (c === n) return w.start; c++; } return 0; };
const since = (t, t0, d = 0.25) => clamp((t - t0) / d);

// Chat-Nachrichten
const MSG1 = [{ text: 'kanns kaum erwarten dich endlich zu sehen 🥺' }];
const MSG2 = [{ text: 'HAB GEBUCHT!!! 🚆💕' }];
const MSG3 = [{ text: 'du siehst bestimmt noch aus wie auf dem foto oder? 😳' }];

// ---------- Shots: SH[i] = Liste von Funktionen (k = Fortschritt in der Einstellung, t = Zeit) ----------
const SH = [];
// 0 Vier Uhr morgens – Bett von oben, dunkel, Decke mit zwei Beulen
SH[0] = [(k, t) => { cover.position.set(-1.67, 0, -0.73); cover.rotation.set(0, 0, 0); hideAll(); room({ licht: 'nacht' }); layDaniel(false); cover.visible = true; fake.visible = true; return { c: cam([-1.15, 2.35, 1.0], [-1.2, 2.15, 0.8], [-1.66, 0.6, -0.75], [-1.66, 0.6, -0.75], k, 52, 4), mode: DARK }; }];
// 1 Zwei Menschen in einem Bett – vier Füße am Bettende
SH[1] = [(k, t) => { cover.position.set(-1.67, 0, -0.73); cover.rotation.set(0, 0, 0); hideAll(); room({ licht: 'nacht' }); layDaniel(false); cover.visible = true; fake.visible = true; return { c: cam([-1.6, 1.2, 1.75], [-1.62, 1.12, 1.55], [-1.64, 0.6, -0.2], [-1.64, 0.6, -0.25], k, 40, 3), mode: DARK }; }];
// 2 Falsch. – Decke fliegt weg
SH[2] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); layDaniel(); fake.visible = true; Z.laptop.visible = true; cover.visible = k < 0.75; const kk = ease(k / 0.7); cover.position.set(-1.67 + kk * 0.9, kk * 1.6, -0.73 + kk * 1.2); cover.rotation.set(-kk * 1.1, kk * 0.4, kk * 0.3); Z.laptop.userData.light.intensity = 1.8 * clamp(k * 2);
  const shake = k < 0.3 ? Math.sin(k * 90) * 0.02 : 0; return { c: { pos: V(-0.6 + shake, 2.3, 0.6), target: V(-1.64, 0.6, -0.95), fov: 54, shadow: 5 }, mode: NIGHT }; }];
// 3 Das ist Daniel.
SH[3] = [(k, t) => { cover.position.set(-1.67, 0, -0.73); cover.rotation.set(0, 0, 0); bedScene(t); return { c: cam([-0.55, 2.2, 0.55], [-0.6, 2.1, 0.35], [-1.62, 0.6, -1.05], [-1.64, 0.62, -1.1], k, 54, 5), mode: NIGHT }; }];
// 4 Kissen mit Socken – Label
SH[4] = [(k, t) => { bedScene(t); return { c: cam([-0.85, 1.35, 0.55], [-0.9, 1.3, 0.45], [-1.42, 0.65, -0.45], [-1.42, 0.66, -0.5], k, 48, 3), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'FAKE-FREUNDIN', proj(V(-1.42, 0.8, -0.6)), [560, 560], since(t, S(4) + 0.5, 0.3)) }; }];
// 5 Daniel ist 26 – Gesicht im Laptop-Licht
SH[5] = [(k, t) => { const d = bedScene(t, 'neutral'); const h = wpos(d.userData.head, [0, 0.17, 0]); return { c: cam([h.x + 0.4, h.y + 0.95, h.z + 0.9], [h.x + 0.3, h.y + 0.8, h.z + 0.72], [h.x, h.y + 0.08, h.z + 0.05], [h.x, h.y + 0.08, h.z + 0.05], k, 40, 3), mode: NIGHT }; }];
// 6 Daniel hat eine Freundin – Chat
SH[6] = [(k, t) => { bedScene(t, 'grin'); return { c: cam([-0.55, 2.2, 0.55], [-0.75, 2.0, 0.2], [-1.62, 0.6, -1.05], [-1.62, 0.6, -1.1], k, 54, 5), mode: NIGHT, draw: x => { dim(0.35)(x); HUD.chatCard(x, s, W, H, MSG1, since(t, S(6), 0.3), { y: 560 }); } }; }];
// 7 Naja. – Gesicht verlegen
SH[7] = [(k, t) => { const d = bedScene(t, 'smug'); const h = wpos(d.userData.head, [0, 0.17, 0]); return { c: cam([h.x + 0.3, h.y + 0.8, h.z + 0.7], [h.x + 0.3, h.y + 0.75, h.z + 0.62], [h.x, h.y + 0.08, h.z], [h.x, h.y + 0.08, h.z], k, 40, 3), mode: NIGHT }; }];
// 8 Ein Discord-Kitten – Chat mit Label
SH[8] = [(k, t) => { bedScene(t, 'grin'); return { c: cam([-0.75, 2.0, 0.2], [-0.85, 1.9, 0.1], [-1.62, 0.6, -1.1], [-1.62, 0.6, -1.1], k, 54, 5), mode: NIGHT, draw: x => { dim(0.45)(x); HUD.chatCard(x, s, W, H, MSG1, 1, { y: 560 }); HUD.arrowLabel(x, s, 'KITTEN 🐱', [180 * s, 606 * s], [330, 470], since(t, S(8) + 0.15, 0.3)); } }; }];
// 9 Sie heißt Lea … hat gerade gebucht – (a) Chat „hab gebucht“, (b) Ticket über erschrockenem Daniel
SH[9] = [(k, t) => { bedScene(t, 'shock'); return { c: cam([-0.85, 1.9, 0.1], [-0.95, 1.8, 0.0], [-1.62, 0.6, -1.1], [-1.62, 0.65, -1.1], k, 54, 5), mode: NIGHT, draw: x => { dim(0.45)(x); HUD.chatCard(x, s, W, H, MSG2, since(t, S(9), 0.3), { y: 560 }); } }; },
  (k, t) => { hideAll(); room({ licht: 'nacht' }); place(dMain, [0.6, 0, 0.1], -0.4, { armsUp: k > 0.3 }, 'shock', t); return { c: cam([0.2, 1.5, 1.85], [0.25, 1.55, 1.6], [0.5, 1.2, 0], [0.5, 1.3, 0], k, 48, 5), mode: NIGHT, draw: x => { dim(0.35)(x); HUD.ticket(x, s, W, H, since(t, Wt('gebucht.') - 0.35, 0.45)); } }; }];
// 10 In vierzehn Tagen steht sie vor seiner Tür – Tür + Zug-Einblendung
SH[10] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); return { c: cam([0.3, 1.35, 1.15], [0.6, 1.3, 1.15], [2.2, 1.25, 1.15], [2.2, 1.2, 1.15], k, 50, 5), mode: NIGHT, draw: x => HUD.trainPanel(x, s, 14, clamp((t - S(10) + 0.1) / 2.0), { y: 420 }) }; }];
// 11 Das Problem: – erschrockenes Gesicht
SH[11] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); const d = place(dMain, [0.6, 0, 0.1], -0.4, {}, 'angst', t); const h = wpos(d.userData.head, [0, 0.17, 0]); return { c: cam([h.x - 0.3, h.y + 0.05, h.z + 1.25], [h.x - 0.25, h.y + 0.05, h.z + 1.05], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 40, 3), mode: NIGHT }; }];
// 12 Lea kennt nur dieses Foto – Polaroid
SH[12] = [(k, t) => { hideAll(); return { c: { pos: V(60.1, 1.62, 2.6), target: V(60.05, 1.6, 0), fov: 40, shadow: 3 }, mode: PHOTO, draw: x => { karo(x); HUD.polaroid(x, s, W, H, snap, 'dani abi 2018 :)', since(t, S(12) - 0.05, 0.4), { y: 860, rot: -0.06 + 0.03 * k }); } }; }];
// 13 Und das ist Daniel heute – Fahrt von den Latschen hoch
SH[13] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); const d = place(dMain, [0.15, 0, 0.35], -0.25, {}, 'neutral', t); const toe = wpos(d.userData.feet[1], [0.03, 0, 0.19]);
  return { c: cam([-0.05, 0.35, 1.7], [-0.15, 1.25, 3.4], [0.12, 0.15, 0.4], [0.12, 1.05, 0.3], k, 50, 5), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'KRALLEN', proj(toe), [300, 1500], k < 0.55 ? since(t, S(13) + 0.1, 0.25) : 0) }; }];
// 14 Letzte Dusche: – Kopf mit Fliegen
SH[14] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); const d = place(dMain, [0.15, 0, 0.35], -0.25, {}, 'neutral', t); const h = wpos(d.userData.head, [0, 0.2, 0]); const fly = d.userData.fx.userData.flies[1];
  return { c: cam([h.x - 0.25, h.y + 0.1, h.z + 1.4], [h.x - 0.2, h.y + 0.08, h.z + 1.2], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'UNTERMIETER', proj(wpos(fly)), [300, 560], since(t, S(14) + 0.1, 0.25)) }; }];
// 15 vor neunzehn Tagen – Oberkörper, Stinklinien, Flecken
SH[15] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); const d = place(dMain, [0.15, 0, 0.35], 0.5, {}, 'smug', t); return { c: cam([0.9, 1.25, 1.4], [0.8, 1.2, 1.25], [0.15, 1.05, 0.35], [0.15, 1.05, 0.35], k, 46, 4), mode: NIGHT }; }];
// 16 Rollladen seit 2022 – (a) Rollladen nah, (b) Zimmer weit mit Labels
SH[16] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); return { c: cam([-0.2, 1.55, -0.3], [-0.3, 1.6, -0.6], [-0.45, 1.55, -2.0], [-0.45, 1.6, -2.0], k, 50, 4), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'SEIT 2022', proj(Z.A.rollladen), [540, 1280], since(t, Wt('seit') , 0.25)) }; },
  (k, t) => { hideAll(); room({ licht: 'nacht' }); return { c: cam([0.55, 1.75, 1.9], [0.45, 1.85, 1.7], [-0.75, 0.75, -1.3], [-0.75, 0.75, -1.3], k, 64, 6), mode: NIGHT, draw: x => { HUD.arrowLabel(x, s, 'SCHIMMEL', proj(Z.A.schimmel), [220, 560], since(t, S(16) + 1.35, 0.25)); HUD.arrowLabel(x, s, 'PFAND: 53 €', proj(Z.A.pfand), [780, 1500], since(t, S(16) + 1.6, 0.25)); } }; }];
// 17 Mitbewohner – Kakerlake
SH[17] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); const p = wpos(Z.roach); Z.roach.rotation.y = 0.7 + Math.sin(t * 3) * 0.15; return { c: cam([p.x + 0.45, p.y + 0.35, p.z + 0.65], [p.x + 0.32, p.y + 0.28, p.z + 0.5], [p.x, p.y + 0.03, p.z], [p.x, p.y + 0.03, p.z], k, 38, 1.5), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'MITARBEITER DES MONATS', proj(p.clone().add(V(0, 0.06, 0))), [540, 620], since(t, S(17) + 0.35, 0.25)) }; }];
// 18 Mama stellt ihm das Essen vor die Tür – Tellerstapel + Türschild
SH[18] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); return { c: cam([1.15, 0.95, 1.35], [1.25, 0.9, 1.25], [1.85, 0.1, 0.45], [1.9, 0.2, 0.5], k, 50, 4), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'TELLER NR. 47', proj(Z.A.teller), [380, 1300], since(t, Wt('essen'), 0.25)) }; }];
// 19 Er ist Moderator – Daniel am Schreibtisch
function deskDaniel(t, face = 'neutral') { hideAll(); room({ licht: 'nacht' }); Z.A.chair.rotation.y = Math.PI + 0.35; const c = Z.A.chair.position; return place(dMain, [c.x - 0.02, 0, c.z - 0.05], Math.PI + 0.35, { sit: true, seatH: 0.62, typing: true }, face, t); }
SH[19] = [(k, t) => { const d = deskDaniel(t, 'smug'); const h = wpos(d.userData.head, [0, 0.17, 0]); return { c: cam([h.x + 1.1, h.y + 0.2, h.z - 0.4], [h.x + 0.95, h.y + 0.15, h.z - 0.5], [h.x - 0.1, h.y - 0.25, h.z - 0.3], [h.x - 0.1, h.y - 0.25, h.z - 0.35], k, 50, 4), mode: NIGHT }; }];
// 20 Auf drei Discord-Servern – Monitor nah
SH[20] = [(k, t) => { deskDaniel(t); const dp = Z.A.desk.position; return { c: cam([dp.x - 0.15, 1.15, dp.z + 0.75], [dp.x - 0.2, 1.13, dp.z + 0.6], [dp.x - 0.1, 1.1, dp.z - 0.2], [dp.x - 0.1, 1.1, dp.z - 0.2], k, 44, 3), mode: NIGHT, draw: x => HUD.arrowLabel(x, s, 'MOD × 3', proj(V(dp.x - 0.46, 1.25, dp.z - 0.18)), [760, 560], since(t, Wt('drei'), 0.25)) }; }];
// 21 Dann schreibt Lea: – Daniel tippt, Nachricht kommt
SH[21] = [(k, t) => { const d = deskDaniel(t, 'neutral'); const h = wpos(d.userData.head, [0, 0.17, 0]); return { c: cam([h.x - 0.55, h.y + 0.05, h.z - 1.55], [h.x - 0.5, h.y + 0.05, h.z - 1.4], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.1, h.z], k, 44, 3), mode: NIGHT, draw: x => { dim(0.3)(x); HUD.chatCard(x, s, W, H, [], 1, { y: 560, typing: true }); } }; }];
// 22 Du siehst bestimmt noch aus wie auf dem Foto, oder?
SH[22] = [(k, t) => { const d = deskDaniel(t, 'neutral'); const h = wpos(d.userData.head, [0, 0.17, 0]); return { c: cam([h.x - 0.5, h.y + 0.05, h.z - 1.4], [h.x - 0.4, h.y + 0.05, h.z - 1.2], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.1, h.z], k, 44, 3), mode: NIGHT, draw: x => { dim(0.4)(x); HUD.chatCard(x, s, W, H, MSG3, since(t, S(22), 0.3), { y: 560 }); } }; }];
// 23 Daniel schreibt: – Panik-Gesicht
SH[23] = [(k, t) => { const d = deskDaniel(t, 'angst'); const h = wpos(d.userData.head, [0, 0.17, 0]); return { c: cam([h.x - 0.35, h.y + 0.0, h.z - 1.0], [h.x - 0.3, h.y + 0.0, h.z - 0.85], [h.x, h.y - 0.02, h.z], [h.x, h.y - 0.02, h.z], k, 40, 3), mode: NIGHT }; }];
// 24 Ja klar.
SH[24] = [(k, t) => { const d = deskDaniel(t, 'grin'); const h = wpos(d.userData.head, [0, 0.17, 0]); return { c: cam([h.x - 0.5, h.y + 0.05, h.z - 1.4], [h.x - 0.45, h.y + 0.05, h.z - 1.3], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.1, h.z], k, 44, 3), mode: NIGHT, draw: x => { dim(0.4)(x); HUD.chatCard(x, s, W, H, [...MSG3, { me: true, text: 'ja klar 😎' }], 1, { y: 520 }); } }; }];
// 25 + 26 Stand heute: komplett ungepflegt – Daniel frontal + Regler
const standFront = (k, t, a, b) => { hideAll(); room({ licht: 'nacht' }); place(dMain, [0.15, 0, 0.35], -0.12, {}, 'neutral', t); return { c: cam(a[0], b[0], a[1], b[1], k, 50, 5), mode: NIGHT, draw: x => HUD.chadMeter(x, s, 0, 0, clamp((t - S(25)) / 1.6), { y: 520, titel: 'STAND HEUTE' }) }; };
SH[25] = [(k, t) => standFront(k, t, [[-0.05, 1.1, 3.3], [0.1, 0.95, 0.3]], [[-0.05, 1.1, 3.1], [0.1, 0.95, 0.3]])];
SH[26] = [(k, t) => standFront(k, t, [[0.25, 1.2, 2.6], [0.12, 1.05, 0.3]], [[0.25, 1.2, 2.4], [0.12, 1.05, 0.3]])];
// 27 Daniel hat vierzehn Tage – Zug-Einblendung
SH[27] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); place(dMain, [0.15, 0, 0.35], -0.12, {}, 'angst', t); return { c: cam([0.4, 1.35, 2.0], [0.35, 1.35, 1.8], [0.12, 1.25, 0.3], [0.12, 1.25, 0.3], k, 46, 4), mode: NIGHT, draw: x => HUD.trainPanel(x, s, 14, clamp((t - S(27) + 0.1) / 1.5), { y: 420 }) }; }];
// 28 Und ihr entscheidet, was er fixt – Blick in die Kamera, Push-in
SH[28] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); const d = place(dMain, [0.15, 0, 0.35], 0.0, {}, 'grin', t); const h = wpos(d.userData.head, [0, 0.17, 0]); return { c: cam([h.x, h.y - 0.05, h.z + 1.9], [h.x, h.y - 0.02, h.z + 1.1], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: NIGHT }; }];
// 29–31 Abstimmungskarte
const VOPTS = [{ wort: 'DUSCHEN', zeile: '19 Tage. Die Fliegen zahlen Miete.' }, { wort: 'AUFRÄUMEN', zeile: '212 Flaschen. Die Kakerlake hat Kinder.' }];
function voteShot(k, t, p0, p1, bonus) { hideAll(); [dVL, dVR].forEach((d, i) => d.userData.update(t + i)); const rk = clamp((t - S(31)) / 1.6); voteRoach.visible = t > S(31) - 0.05; voteRoach.position.set(-1.3 + rk * 1.3, 0, 0.6); voteRoach.rotation.y = Math.PI / 2;
  return { c: cam(p0, p1, [200, 1.0, 0], [200, 1.0, 0], k, 33, 3), mode: STUDIO, draw: x => HUD.voteOverlay(x, s, W, H, VOPTS, { t, bonus: bonus ? '🪳 BONUS: Gib der Kakerlake einen Namen!' : null }) }; }
SH[29] = [(k, t) => voteShot(k, t, [200, 1.0, 8.4], [200, 1.0, 7.8], false)];
SH[30] = [(k, t) => voteShot(k, t, [200, 1.0, 7.8], [200, 1.0, 7.5], false)];
SH[31] = [(k, t) => voteShot(k, t, [200, 1.0, 7.5], [200, 1.0, 7.2], true)];

// ---------- Untertitel ----------
const NUM = { sechsundzwanzig: '26', vierzehn: '14', neunzehn: '19', zweitausendzweiundzwanzig: '2022', drei: '3' };
const KEY = { daniel: 'gelb', falsch: 'rot', kissen: 'gelb', socken: 'gelb', '26': 'gelb', freundin: 'gelb', naja: 0, 'discord-kitten': 'lila', lea: 'pink', wien: 'gelb', gebucht: 'gelb', '14': 'gelb', problem: 'rot', foto: 'rot', heute: 'rot', dusche: 'rot', '19': 'rot', '2022': 'rot', mitbewohner: 'gelb', mama: 'gelb', moderator: 'lila', '3': 'lila', 'discord-servern': 'lila', klar: 'gelb', komplett: 'rot', ungepflegt: 'rot', ihr: 'gruen', fixt: 'gruen', verbessert: 'gruen', wort: 'gelb', duschen: 'blau', aufräumen: 'gruen', namen: 'gelb', menschen: 'gelb', morgens: 0 };
const CAPS = []; // { t0, t1, words: [[w, col]] }
SN.forEach((se, si) => { const ws = se.words; let g = [];
  const flush = (endT) => { if (!g.length) return; CAPS.push({ t0: g[0].start, t1: endT, si, words: g.map(w => { let raw = w.w.toLowerCase(); const core = raw.replace(/[^a-zäöüß0-9-]/g, ''); const disp = NUM[core] ? raw.replace(core, NUM[core]) : raw; const key = NUM[core] || core; return [disp, KEY[key] || 0]; }) }); g = []; };
  ws.forEach((w, j) => { if (g.length && (g.length >= 3 || /[,.:?!]$/.test(g[g.length - 1].w) || w.w.length > 13)) flush(w.start); g.push(w); });
  flush(si + 1 < SN.length ? Math.min(se.end + 0.35, SN[si + 1].start) : DUR); });
const CAPY = { 6: 0.8, 8: 0.8, 9: 0.8, 12: 0.82, 21: 0.8, 22: 0.8, 24: 0.82, 25: 0.68, 26: 0.68, 27: 0.68, 29: 0.62, 30: 0.62, 31: 0.62 };

// ---------- Frame ----------
function shotAt(t) { for (let i = 0; i < SN.length; i++) { const a = i === 0 ? 0 : S(i) - 0.04, b = i + 1 < SN.length ? S(i + 1) - 0.04 : DUR + 1; if (t >= a && t < b) { const n = SH[i].length; const j = Math.min(n - 1, Math.floor((t - a) / (b - a) * n)); const sa = a + (b - a) * j / n, sb = a + (b - a) * (j + 1) / n; return { i, j, k: (t - sa) / (sb - sa) }; } } return { i: SN.length - 1, j: SH[SN.length - 1].length - 1, k: 1 }; }
window.renderFrame = (n) => { const t = n / FPS; const { i, j, k } = shotAt(t); Z.A.chair.rotation.y = 0.5; Z.roach.rotation.y = 0.7; const r = SH[i][j](clamp(k), t);
  const m = E.setMode('inside', r.mode); E.render(r.c, m); E.cam.updateMatrixWorld(); ox.clearRect(0, 0, W, H); ox.drawImage(E.renderer.domElement, 0, 0); if (r.draw) r.draw(ox);
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (c) HUD.caption(ox, s, W, H, c.words, clamp((t - c.t0) / 0.18), CAPY[c.si] ?? 0.64);
  return { i, j }; };
window.FRAMES = Math.round(DUR * FPS);
// Prüf-Stills: eine Ansicht pro Einstellung (Mitte)
window.VIEWS = []; SN.forEach((se, i) => { const a = i === 0 ? 0 : S(i) - 0.04, b = i + 1 < SN.length ? S(i + 1) - 0.04 : DUR; SH[i].forEach((_, j) => { const tm = a + (b - a) * (j + 0.6) / SH[i].length; window.VIEWS.push({ name: `s${String(i).padStart(2, '0')}_${j}`, t: tm }); }); });
window.renderView = async (q) => { window.renderFrame(Math.round(window.VIEWS[q].t * FPS)); };
window.ready = true;
