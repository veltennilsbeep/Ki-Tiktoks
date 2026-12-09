// Folge 2 „Tag 2 von 14“ – Duschen, Wäsche, Fußnägel. Shot-Plan pro Satz (Timing aus f2/plan/timeline.json)
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { createDaniel, pose, TAG1 } from './daniel.js';
import { buildZimmer, cockroach } from './zimmer.js';
import { buildBad, suitcaseFly, hairball } from './bad.js';
import { T, M, box, cyl, sphere } from './tex.js';
import * as HUD from './hud.js';

const TL = await (await fetch('/f2/plan/timeline.json')).json(); const SN = TL.sentences; const DUR = TL.duration; const FPS = 30;
const E = await createEngine(); const { W, H } = E; const s = W / 1080;
await document.fonts.load('40px "Noto Color Emoji"').catch(() => {}); await document.fonts.load('bold 60px Poppins').catch(() => {});
const out = document.createElement('canvas'); out.id = 'out'; out.width = W; out.height = H; document.body.appendChild(out); const ox = out.getContext('2d');
const V = (...a) => new THREE.Vector3(...a);
const ease = k => { k = Math.max(0, Math.min(1, k)); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---------- Licht ----------
const NIGHT = { skyTop: 0x0a1028, skyHor: 0x1a2448, fog: 0x0a1028, fogD: 0.0, key: [0x9ab4ff, 0.45, [0.3, 0.9, 0.5]], hemi: [0x7a8ed0, 0x3a2a3a, 1.0], fill: 0.18, rim: [0x8ab0ff, 0.6], env: 0.35, clouds: false, stars: false, vig: 0.3, bloom: 0.32, exp: 1.12, sat: 1.18, con: 1.06 };
const BATH = { skyTop: 0x9ac8e8, skyHor: 0xe8f4ff, fog: 0xe8f4ff, fogD: 0.0, key: [0xfff4e4, 0.55, [-0.2, 0.9, 0.4]], hemi: [0xf4f8ff, 0xb8ac98, 0.75], fill: 0.25, rim: [0xffffff, 0.4], env: 0.5, clouds: false, stars: false, vig: 0.22, bloom: 0.08, exp: 0.95, sat: 1.15, con: 1.06 };
const STUDIO = { skyTop: 0x4fa3f0, skyHor: 0xcfe9ff, fog: 0xdcecff, fogD: 0.0, key: [0xfff1dc, 2.4, [-0.3, 0.7, 0.9]], hemi: [0xeaf2ff, 0x9a8a78, 1.15], fill: 0.55, rim: [0xffffff, 0.9], env: 0.8, clouds: false, stars: false, vig: 0.08, bloom: 0.08, exp: 1.0, sat: 1.12, con: 1.05 };

// ---------- Zustände von Daniel ----------
const STA = { ...TAG1 };                                                                  // vor der Dusche
const SSH = { ...TAG1, oberteil: 'nackt', hose: 'boxer', schuhe: 'barfuss', headset: false }; // unter der Dusche
const SCL = { ...SSH, stink: 0, fliegen: 0, haarFett: 0.35, fettHaut: 0.6 };            // nach der Dusche (Rücken, Waschmaschine)
const SSHIRT = { ...TAG1, stink: 0, fliegen: 0, haarFett: 0.35, fettHaut: 0.6, flecken: 0.5, schuhe: 'barfuss' }; // T-Shirt gewaschen, Nägel noch lang
const SEND = { ...SSHIRT, naegel: 0, schuhe: 'latschen' };                                   // Ende Tag 2

// ---------- Welt ----------
const Z = buildZimmer(E); Z.set({ licht: 'nacht' });
const B = buildBad(E); const BA = B.A; const bw = (x, y, z) => V(40 + x, y, z);
const dA = createDaniel(STA), dSh = createDaniel(SSH), dCl = createDaniel(SCL), dSt = createDaniel(SSHIRT), dEnd = createDaniel(SEND);
[dA, dSh, dCl, dSt, dEnd].forEach(d => E.scene.add(d));
// Schaum auf dem Kopf/Schultern von dSh
const foam = new THREE.Group(); { const fm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }); for (let i = 0; i < 46; i++) { const a = i * 2.39, h = (i % 9) / 9; const b = sphere(0.035 + (i % 5) * 0.008, fm, Math.cos(a) * 0.14 * (1 - h * 0.6), 0.2 + h * 0.17, Math.sin(a) * 0.14 * (1 - h * 0.6), 10); foam.add(b); } dSh.userData.head.add(foam); }
const foamBody = new THREE.Group(); { const fm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }); for (let i = 0; i < 40; i++) { const a = i * 2.39; const y = 0.05 + (i % 10) * 0.05; const r = 0.2 + 0.06 * Math.sin(y * 6); foamBody.add(sphere(0.03 + (i % 4) * 0.01, fm, Math.cos(a) * r * 1.15, y, Math.sin(a) * r + 0.05, 8)); } dSh.userData.torso.add(foamBody); }
// Duschgel-Flasche in der rechten Hand
const gel = new THREE.Group(); gel.add(cyl(0.032, 0.036, 0.18, M({ color: 0x3ac08a, roughness: 0.3 }), 0, -0.02, 0, 12)); gel.add(cyl(0.014, 0.014, 0.03, M({ color: 0xffffff }), 0, 0.085, 0, 8)); dSh.userData.hands[1].add(gel); gel.position.set(0, -0.06, 0.03);
// Haarball in der linken Hand (für „älter als …“)
const hbHand = hairball(); hbHand.scale.setScalar(0.9); dSh.userData.hands[0].add(hbHand); hbHand.position.set(0, -0.1, 0.04);
// Kamm im Rückenhaar von dCl
const comb = new THREE.Group(); { const cm = M({ color: 0x2a6ad0, roughness: 0.4 }); comb.add(box(0.16, 0.035, 0.01, cm, 0, 0, 0)); for (let i = 0; i < 14; i++) comb.add(box(0.004, 0.035, 0.006, cm, -0.07 + i * 0.0107, -0.03, 0)); comb.rotation.set(0.2, Math.PI, 0.5); comb.position.set(0.05, 0.36, -0.27); dCl.userData.torso.add(comb); }
// Energy-Dose (Boden) + Dose in der Hand + Nagelknipser + fliegender Nagel
const canM = new THREE.MeshStandardMaterial({ color: 0x2ad04a, roughness: 0.3, metalness: 0.5 });
const mkCan = () => { const g = new THREE.Group(); g.add(cyl(0.033, 0.033, 0.12, canM, 0, 0.06, 0, 14), cyl(0.03, 0.033, 0.01, M({ color: 0xcccccc, metalness: 0.8, roughness: 0.3 }), 0, 0.125, 0, 14), box(0.067, 0.03, 0.002, M({ color: 0x111111 }), 0, 0.07, 0.033)); return g; };
const floorCan = mkCan(); floorCan.position.copy(bw(0.42, 0, -0.38)); E.scene.add(floorCan);
const handCan = mkCan(); dSt.userData.hands[1].add(handCan); handCan.position.set(0, -0.12, 0.03); handCan.rotation.x = Math.PI;
const clipper = new THREE.Group(); clipper.add(box(0.07, 0.012, 0.02, M({ color: 0xdadfe6, metalness: 0.9, roughness: 0.2 }), 0, 0, 0), box(0.06, 0.008, 0.018, M({ color: 0xdadfe6, metalness: 0.9, roughness: 0.2 }), 0.005, 0.014, 0)); E.scene.add(clipper);
const nailBit = box(0.024, 0.006, 0.03, M({ color: 0xd9b84a, roughness: 0.35 }), 0, 0, 0); E.scene.add(nailBit);
// Fliegen mit Koffern
const flyers = []; for (let i = 0; i < 6; i++) { const f = suitcaseFly(); f.scale.setScalar(1.8); E.scene.add(f); flyers.push(f); }
// Socken stehen
// Abstimmung Folge 1 (Ergebnis) bei x = 200
function voteSet(x, st, propL, propR) { const g = new THREE.Group(); g.position.set(x, 0, 0); E.scene.add(g);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(HUD.voteBackground()), toneMapped: false })); bg.material.map.colorSpace = THREE.SRGBColorSpace; bg.position.set(0, 1.1, -1.2); g.add(bg);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.ShadowMaterial({ opacity: 0.35 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const L = createDaniel(st), R = createDaniel(st); g.add(L, R); L.position.set(-0.5, 0, 0); R.position.set(0.5, 0, 0); L.rotation.y = 0.18; R.rotation.y = -0.18; L.userData.setFace('grin'); R.userData.setFace('angst'); pose(L, { hold: true }); pose(R, { hold: true });
  L.userData.hands[0].add(propL); R.userData.hands[0].add(propR); return { g, L, R }; }
const chrome = new THREE.MeshStandardMaterial({ color: 0xdadfe6, metalness: 0.9, roughness: 0.2 });
const showerP = new THREE.Group(); showerP.add(cyl(0.015, 0.018, 0.18, chrome, 0, -0.06, 0, 10)); { const h2 = cyl(0.06, 0.05, 0.03, chrome, 0, 0.05, 0.03, 20); h2.rotation.x = 1.2; showerP.add(h2); } showerP.position.set(0, -0.05, 0.03); showerP.rotation.set(-1.2, 0, 0);
const bagP = new THREE.Group(); { const bm = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.25, metalness: 0.1 }); const bb = sphere(0.17, bm, 0, -0.22, 0, 20); bb.scale.set(1, 1.25, 0.95); bagP.add(bb, cyl(0.02, 0.05, 0.08, bm, 0, -0.02, 0, 10)); } bagP.position.set(0, -0.06, 0.02);
const V1 = voteSet(200, TAG1, showerP, bagP);
const combP = new THREE.Group(); { const cm = M({ color: 0xe84a8a, roughness: 0.4 }); combP.add(box(0.2, 0.045, 0.012, cm, 0, 0, 0)); for (let i = 0; i < 16; i++) combP.add(box(0.005, 0.05, 0.008, cm, -0.09 + i * 0.012, -0.045, 0)); } combP.rotation.set(0, 0, 1.2); combP.position.set(0, -0.05, 0.05);
const brushP = new THREE.Group(); { brushP.add(box(0.022, 0.2, 0.018, M({ color: 0x2a9af0, roughness: 0.3 }), 0, 0.02, 0)); brushP.add(box(0.026, 0.035, 0.03, M({ color: 0xffffff, roughness: 0.8 }), 0, 0.11, 0.015)); } brushP.position.set(0, -0.05, 0.04); brushP.rotation.set(-0.6, 0, 0);
const V2 = voteSet(300, SEND, combP, brushP);

// ---------- Helfer ----------
const persons = [dA, dSh, dCl, dSt, dEnd];
function hideAll() { persons.forEach(d => { d.visible = false; d.userData.stinkMul = 1; d.userData.hideFlies = false; }); flyers.forEach(f => f.visible = false); clipper.visible = false; nailBit.visible = false; BA.setWater(0, 0); BA.hairball.visible = false; BA.socks.visible = false; BA.setDoor(0.95); foam.visible = foamBody.visible = false; gel.visible = hbHand.visible = false; handCan.visible = false; floorCan.visible = true; }
function place(d, p, ry = 0, ps = {}, face = 'neutral', t = 0) { d.visible = true; d.position.set(...p); d.rotation.set(0, ry, 0); d.userData.setFace(face); pose(d, ps); d.userData.update(t); d.updateMatrixWorld(true); return d; }
function proj(v) { const p = v.clone().project(E.cam); if (p.z > 1) return null; return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
const wpos = (o, l = [0, 0, 0]) => { o.updateMatrixWorld(true); return o.localToWorld(V(...l)); };
const L3 = (a, b, k) => V(...a).lerp(V(...b), ease(k));
const cam = (p0, p1, t0, t1, k, fov = 46, shadow = 5) => ({ pos: L3(p0, p1, k), target: L3(t0, t1, k), fov, shadow });
let zState = ''; function room(st) { const key = JSON.stringify(st); if (key !== zState) { Z.set(st); zState = key; } }
const S = i => SN[i].start; const Wt = (word, n = 0) => { let c = 0; for (const se of SN) for (const w of se.words) if (w.w.toLowerCase().replace(/[^a-zäöüß-]/g, '') === word) { if (c === n) return w.start; c++; } return 0; };
const since = (t, t0, d = 0.25) => clamp((t - t0) / d);
const SHP = [40 - 1.4 + 0.46, 0.1, -1.3 + 0.46]; // Duschplatz (Füße auf der Wanne)
function inShower(t, face = 'neutral', ps = {}) { hideAll(); const d = place(dSh, SHP, 0.25, ps, face, t); BA.setWater(1, t, 1); return d; }
const head = (d, y = 0.17) => wpos(d.userData.head, [0, y, 0]);

// ---------- Shots ----------
const SH = [];
const VOPTS1 = [{ wort: 'DUSCHEN', zeile: '19 Tage. Die Fliegen zahlen Miete.' }, { wort: 'AUFRÄUMEN', zeile: '212 Flaschen. Die Kakerlake hat Kinder.' }];
const v1 = (k, t, p0, p1, res) => { hideAll(); [V1.L, V1.R].forEach((d, i) => d.userData.update(t + i)); return { c: cam(p0, p1, [200, 1.0, 0], [200, 1.0, 0], k, 33, 3), mode: STUDIO, draw: x => { HUD.voteOverlay(x, s, W, H, VOPTS1, { t }); if (res) HUD.voteResult(x, s, W, H, 0, 2, since(t, S(1) - 0.05, 0.6)); } }; };
// 0 Ihr habt entschieden: / 1 Duschen.
SH[0] = [(k, t) => v1(k, t, [200, 1.0, 8.6], [200, 1.0, 8.0], false)];
SH[1] = [(k, t) => v1(k, t, [200, 1.0, 8.0], [199.6, 1.0, 7.2], true)];
// 2 Tag zwei. – Daniel im dunklen Zimmer, Push
SH[2] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); place(dA, [0.15, 0, 0.35], -0.2, {}, 'neutral', t); return { c: cam([-0.1, 1.2, 2.9], [-0.05, 1.2, 2.5], [0.12, 1.1, 0.3], [0.12, 1.15, 0.3], k, 48, 5), mode: NIGHT }; }];
// 3 Lea kommt in 13 Tagen – Zug-Einblendung
SH[3] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); const d = place(dA, [0.15, 0, 0.35], -0.2, {}, 'angst', t); const h = head(d); return { c: cam([h.x - 0.2, h.y, h.z + 1.5], [h.x - 0.15, h.y, h.z + 1.25], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.08, h.z], k, 42, 3), mode: NIGHT, draw: x => HUD.trainPanel(x, s, 13, clamp((t - S(3) + 0.1) / 1.8), { y: 420 }) }; }];
// 4 Daniel betritt das Badezimmer – (a) Tür geht auf, (b) er läuft rein
SH[4] = [(k, t) => { hideAll(); BA.setDoor(ease(k * 1.6)); const z = 2.3 - 0.6 * ease(k); place(dA, [39.4, 0, z], Math.PI, { walk: t * 7, amp: 0.4 }, 'neutral', t); return { c: cam([40.85, 1.55, -0.9], [40.8, 1.5, -0.8], [39.4, 1.2, 1.4], [39.4, 1.2, 1.35], k, 50, 5), mode: BATH }; },
  (k, t) => { hideAll(); const z = 1.5 - 0.8 * ease(k); place(dA, [39.45, 0, z], Math.PI - 0.2 * k, { walk: t * 7, amp: 0.4 * (1 - k * 0.6) }, 'shock', t); return { c: cam([40.6, 1.3, -1.0], [40.55, 1.32, -0.9], [39.45, 1.15, z], [39.45, 1.2, 0.7], k, 52, 5), mode: BATH }; }];
// 5 Die Fliegen kommen mit – Kopf mit Fliegen
SH[5] = [(k, t) => { hideAll(); const d = place(dA, [39.5, 0, 0.6], Math.PI - 0.4, {}, 'neutral', t); const h = head(d, 0.2); const fly = d.userData.fx.userData.flies[1]; return { c: cam([h.x + 0.25, h.y + 0.05, h.z - 1.3], [h.x + 0.2, h.y + 0.05, h.z - 1.1], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: BATH, draw: x => HUD.arrowLabel(x, s, 'KOMMEN MIT', proj(wpos(fly)), [760, 560], since(t, Wt('fliegen'), 0.25)) }; }];
// 6 Erster Schritt: – Duschkopf
SH[6] = [(k, t) => { hideAll(); place(dSh, SHP, 0.25, {}, 'neutral', t); const hp = BA.headPos.clone().add(V(40, 0, 0)); return { c: cam([hp.x + 0.55, hp.y - 0.25, hp.z + 1.4], [hp.x + 0.5, hp.y - 0.22, hp.z + 1.25], [hp.x + 0.05, hp.y - 0.35, hp.z], [hp.x + 0.05, hp.y - 0.3, hp.z], k, 46, 3), mode: BATH }; }];
// 7 Wasser an. – Wasser startet
SH[7] = [(k, t) => { const d = inShower(t, 'shock', { armsUp: true }); BA.setWater(clamp(k * 2), t, 0.3); return { c: cam([39.85, 1.35, 1.2], [39.8, 1.4, 1.05], [39.06, 1.15, -0.84], [39.06, 1.25, -0.84], k, 62, 4), mode: BATH }; }];
// 8 Das Wasser … ist braun. – Wanne nah
SH[8] = [(k, t) => { inShower(t); BA.setWater(1, t, clamp(k * 1.5)); const dp = BA.drainPos.clone().add(V(40, 0, 0)); return { c: cam([dp.x + 0.55, 0.75, dp.z + 0.8], [dp.x + 0.45, 0.6, dp.z + 0.65], [dp.x, 0.1, dp.z], [dp.x, 0.1, dp.z], k, 44, 3), mode: BATH, draw: x => HUD.arrowLabel(x, s, 'BRAUN', proj(dp.clone().add(V(0.12, 0, 0.12))), [760, 1350], since(t, Wt('braun'), 0.25)) }; }];
// 9 Im Abfluss: / 10 ein Haarball.
SH[9] = [(k, t) => { inShower(t); const dp = BA.drainPos.clone().add(V(40, 0, 0)); return { c: cam([dp.x + 0.3, 0.55, dp.z + 0.4], [dp.x + 0.22, 0.45, dp.z + 0.3], [dp.x - 0.05, 0.1, dp.z - 0.05], [dp.x - 0.05, 0.1, dp.z - 0.05], k, 40, 2), mode: BATH }; }];
SH[10] = [(k, t) => { inShower(t); BA.hairball.visible = true; BA.hairball.position.y = 0.1 + 0.04 * Math.sin(clamp(k * 3) * Math.PI); const dp = BA.drainPos.clone().add(V(40, 0, 0)); return { c: cam([dp.x + 0.25, 0.42, dp.z + 0.3], [dp.x + 0.2, 0.38, dp.z + 0.25], [dp.x - 0.05, 0.13, dp.z - 0.05], [dp.x - 0.05, 0.13, dp.z - 0.05], k, 40, 2), mode: BATH, draw: x => HUD.arrowLabel(x, s, 'UNTERMIETER NR. 2', proj(dp.clone().add(V(-0.05, 0.08, -0.05))), [540, 620], since(t, Wt('haarball'), 0.25)) }; }];
// 11 Er ist älter als Daniels Discord-Account. – Daniel hält den Haarball hoch
SH[11] = [(k, t) => { const d = inShower(t, 'shock', { hold: true }); hbHand.visible = true; const h = head(d); return { c: cam([h.x + 0.6, h.y - 0.1, h.z + 1.8], [h.x + 0.55, h.y - 0.1, h.z + 1.65], [h.x + 0.1, h.y - 0.3, h.z], [h.x + 0.1, h.y - 0.28, h.z], k, 50, 3), mode: BATH }; }];
// 12 Dann: / 13 eine komplette Flasche Duschgel. – Flasche, Schaum
SH[12] = [(k, t) => { const d = inShower(t, 'smug', { drink: true }); gel.visible = true; gel.scale.set(1, 1, 1); const h = head(d); return { c: cam([h.x + 0.55, h.y - 0.05, h.z + 1.5], [h.x + 0.5, h.y - 0.05, h.z + 1.4], [h.x + 0.05, h.y - 0.15, h.z], [h.x + 0.05, h.y - 0.15, h.z], k, 46, 3), mode: BATH }; }];
SH[13] = [(k, t) => { const d = inShower(t, 'grin', { scrub: t }); foam.visible = foamBody.visible = true; const f = 0.3 + 0.7 * ease(k); foam.scale.setScalar(f); foamBody.scale.setScalar(f); return { c: cam([39.85, 1.45, 1.2], [39.8, 1.45, 1.05], [39.06, 1.3, -0.84], [39.06, 1.35, -0.84], k, 58, 4), mode: BATH, draw: x => HUD.arrowLabel(x, s, 'GANZE FLASCHE', proj(head(d, 0.4)), [760, 560], since(t, Wt('duschgel'), 0.25)) }; }];
// 14 Die Stinkwolke löst sich auf. – Stinklinien verschwinden
SH[14] = [(k, t) => { const d = inShower(t, 'grin', {}); foam.visible = foamBody.visible = true; foam.scale.setScalar(1 - 0.6 * k); foamBody.scale.setScalar(1 - 0.6 * k); d.userData.stinkMul = 1 - ease(k * 1.3); d.userData.update(t); BA.setWater(1, t, 0.4); return { c: cam([39.4, 1.35, 1.22], [39.45, 1.4, 1.1], [39.06, 1.2, -0.84], [39.06, 1.25, -0.84], k, 62, 4), mode: BATH }; }];
// 15 Und die Fliegen? / 16 Die ziehen aus. – Fliegen mit Koffern fliegen in die Lüftung
const flyStart = V(39.1, 1.95, -0.8), ventP = V(40, 2.2, -1.22);
SH[15] = [(k, t) => { const d = inShower(t, 'neutral', {}); d.userData.stinkMul = 0; d.userData.update(t); BA.setWater(1, t, 0); const h = head(d, 0.25); return { c: cam([h.x + 0.5, h.y + 0.1, h.z + 1.6], [h.x + 0.45, h.y + 0.1, h.z + 1.45], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 46, 3), mode: BATH }; }];
SH[16] = [(k, t) => { const d = inShower(t, 'neutral', {}); d.userData.stinkMul = 0; d.userData.hideFlies = true; d.userData.update(t); BA.setWater(1, t, 0);
  flyers.forEach((f, i) => { f.visible = true; const kk = clamp(k * 1.3 - i * 0.07); const p = flyStart.clone().lerp(ventP, ease(kk)); p.y += Math.sin(kk * Math.PI) * 0.25 + Math.sin(t * 9 + i) * 0.03; p.x += (i - 2.5) * 0.06 * (1 - kk); f.position.copy(p); f.lookAt(ventP); f.visible = kk < 0.97; const fl = Math.sin(t * 90 + i) * 0.8; f.userData['w1'].rotation.z = 0.5 + fl; f.userData['w-1'].rotation.z = -0.5 - fl; });
  return { c: cam([40.1, 1.55, 0.7], [40.1, 1.6, 0.6], [39.55, 2.0, -1.0], [39.7, 2.1, -1.1], k, 52, 4), mode: BATH, draw: x => HUD.arrowLabel(x, s, 'UMZUG', proj(ventP), [760, 1250], since(t, Wt('ziehen'), 0.25)) }; }];
// 17 Fix Nummer eins: / 18 erledigt.
SH[17] = [(k, t) => { hideAll(); place(dCl, [39.4, 0, -0.1], 0.3, {}, 'grin', t); return { c: cam([40.1, 1.35, 1.2], [40.05, 1.35, 1.1], [39.4, 1.0, -0.3], [39.4, 1.05, -0.3], k, 64, 4), mode: BATH }; }];
SH[18] = [(k, t) => { hideAll(); place(dCl, [39.4, 0, -0.1], 0.3, { armsUp: true }, 'grin', t); return { c: cam([40.05, 1.35, 1.1], [40.0, 1.35, 1.05], [39.4, 1.05, -0.3], [39.4, 1.05, -0.3], k, 64, 4), mode: BATH, draw: x => HUD.fixStamp(x, s, W, H, 'DUSCHEN', clamp((t - S(18) + 0.05) / 1.1)) }; }];
// 19 Aber jetzt sieht man … – Kamera fährt hinter Daniel (vor dem Spiegel)
const MIR = [40.75, 0, -0.1];
SH[19] = [(k, t) => { hideAll(); place(dCl, MIR, Math.PI / 2, {}, 'neutral', t); return { c: cam([39.75, 1.45, 1.15], [39.5, 1.4, 0.5], [40.75, 1.1, -0.1], [40.75, 1.1, -0.1], k, 60, 4), mode: BATH }; },
  (k, t) => { hideAll(); place(dCl, MIR, Math.PI / 2, {}, 'neutral', t); return { c: cam([39.5, 1.4, 0.5], [39.35, 1.35, 0.0], [40.75, 1.15, -0.1], [40.75, 1.15, -0.1], k, 58, 4), mode: BATH }; }];
// 20 Rückenhaare. – Rücken nah, Label
SH[20] = [(k, t) => { hideAll(); const d = place(dCl, MIR, Math.PI / 2, {}, 'neutral', t); const b = wpos(d.userData.torso, [0, 0.35, -0.22]); return { c: cam([b.x - 0.75, b.y + 0.05, b.z + 0.15], [b.x - 0.6, b.y + 0.05, b.z + 0.1], [b.x, b.y - 0.02, b.z], [b.x, b.y - 0.02, b.z], k, 44, 3), mode: BATH, draw: x => HUD.arrowLabel(x, s, 'TEPPICH', proj(b), [300, 560], since(t, S(20) + 0.1, 0.25)) }; }];
// 21 So dicht, dass man sie kämmen könnte. – Kamm steckt im Rückenhaar
SH[21] = [(k, t) => { hideAll(); const d = place(dCl, MIR, Math.PI / 2, {}, 'neutral', t); comb.visible = t > Wt('kämmen') - 0.1; const b = wpos(d.userData.torso, [0.05, 0.36, -0.25]); return { c: cam([b.x - 0.5, b.y + 0.1, b.z - 0.25], [b.x - 0.42, b.y + 0.08, b.z - 0.2], [b.x, b.y, b.z], [b.x, b.y, b.z], k, 42, 2), mode: BATH }; }];
// 22 Dazu kommen wir noch. – Gesicht im Spiegel / über die Schulter
SH[22] = [(k, t) => { hideAll(); const d = place(dCl, MIR, Math.PI / 2 - 0.5, {}, 'angst', t); const h = head(d); return { c: cam([h.x + 0.45, h.y + 0.02, h.z + 0.75], [h.x + 0.4, h.y + 0.02, h.z + 0.62], [h.x, h.y - 0.05, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: BATH }; }];
// 23 Fix Nummer zwei: / 24 Wäsche. / 25 Waschmaschine – Trommel
const WSH = [40.25, 0, 0.88];
SH[23] = [(k, t) => { hideAll(); BA.setDrum(0, 1); const wp = BA.washerPos; return { c: cam([wp.x - 0.9, 0.85, wp.z - 0.4], [wp.x - 0.8, 0.8, wp.z - 0.35], [wp.x, 0.45, wp.z], [wp.x, 0.45, wp.z], k, 46, 3), mode: BATH }; }];
SH[24] = [(k, t) => { hideAll(); place(dCl, WSH, Math.PI / 2, { hold: true }, 'smug', t); BA.setDrum(0, 1); return { c: cam([39.75, 1.35, -0.6], [39.7, 1.32, -0.5], [40.5, 0.75, 0.85], [40.5, 0.75, 0.85], k, 58, 4), mode: BATH }; }];
SH[25] = [(k, t) => { hideAll(); BA.setDrum(t, 1); const wp = BA.washerPos; return { c: cam([wp.x - 0.55, 0.5, wp.z], [wp.x - 0.45, 0.48, wp.z], [wp.x, 0.42, wp.z], [wp.x, 0.42, wp.z], k, 44, 2), mode: BATH, draw: x => HUD.arrowLabel(x, s, 'ERSTE WÄSCHE SEIT 2024', proj(V(wp.x, 0.6, wp.z)), [540, 560], since(t, Wt('waschmaschine'), 0.25)) }; }];
// 26 Die Socken stehen … von allein.
SH[26] = [(k, t) => { hideAll(); BA.socks.visible = true; const sp = bw(0.55, 0.15, 0.55); return { c: cam([sp.x - 0.5, 0.45, sp.z - 0.55], [sp.x - 0.42, 0.4, sp.z - 0.45], [sp.x, 0.15, sp.z], [sp.x, 0.15, sp.z], k, 44, 2), mode: BATH, draw: x => HUD.arrowLabel(x, s, 'STEHEN VON ALLEIN', proj(sp.clone().add(V(0, 0.18, 0))), [540, 620], since(t, Wt('stehen'), 0.25)) }; }];
// 27 Aber das T-Shirt ist fast wieder grau. – Daniel im T-Shirt
SH[27] = [(k, t) => { hideAll(); place(dSt, [40.3, 0, 0.0], -0.4, { present: true }, 'grin', t); return { c: cam([39.6, 1.3, 1.22], [39.62, 1.28, 1.12], [40.3, 1.0, -0.1], [40.3, 1.0, -0.1], k, 62, 4), mode: BATH, draw: x => { HUD.arrowLabel(x, s, 'FAST GRAU', proj(wpos(dSt.userData.torso, [0, 0.3, 0.3])), [300, 560], since(t, Wt('grau'), 0.25)); HUD.fixStamp(x, s, W, H, 'WÄSCHE', clamp((t - Wt('grau') - 0.15) / 1.0)); } }; }];
// 28 Fix Nummer drei: / 29 Fußnägel. / 30 Nagel landet in der Dose / 31 trinkt weiter
const WCP = [40.75, 0, -0.86];
function wcSit(t, face, ps = {}) { hideAll(); const d = place(dSt, WCP, 0, { sit: true, seatH: 0.5, ...ps }, face, t); return d; }
const toeOf = d => wpos(d.userData.feet[1], [0.03, 0.0, 0.2]);
SH[28] = [(k, t) => { const d = wcSit(t, 'neutral'); const tp = toeOf(d); d.userData.feet.forEach(f => (f.userData.nails || []).forEach(n => n.scale.z = 1)); return { c: cam([tp.x + 0.35, 0.35, tp.z + 0.45], [tp.x + 0.3, 0.3, tp.z + 0.38], [tp.x, 0.05, tp.z], [tp.x, 0.05, tp.z], k, 40, 2), mode: BATH, draw: x => HUD.arrowLabel(x, s, 'KRALLEN', proj(tp), [700, 620], since(t, S(28) + 0.1, 0.25)) }; }];
SH[29] = [(k, t) => { const d = wcSit(t, 'angst'); const tp = toeOf(d); d.userData.feet.forEach(f => (f.userData.nails || []).forEach(n => n.scale.z = 1)); clipper.visible = true; clipper.position.copy(tp).add(V(0.0, 0.02 + 0.1 * (1 - ease(k)), 0.06 + 0.15 * (1 - ease(k)))); clipper.rotation.set(0, Math.PI / 2, 0); return { c: cam([tp.x + 0.3, 0.3, tp.z + 0.4], [tp.x + 0.25, 0.25, tp.z + 0.33], [tp.x, 0.05, tp.z], [tp.x, 0.05, tp.z], k, 40, 2), mode: BATH }; }];
SH[30] = [(k, t) => { const d = wcSit(t, 'shock'); const tp = toeOf(d); d.userData.feet.forEach(f => (f.userData.nails || []).forEach((n, j) => n.scale.z = (f === d.userData.feet[1] && j === 0) ? (k > 0.12 ? 0.25 : 1) : 1)); clipper.visible = k < 0.3; clipper.position.copy(tp).add(V(0, 0.02, 0.06));
  const cp = wpos(floorCan, [0, 0.13, 0]); const kk = clamp((k - 0.12) / 0.6); nailBit.visible = k > 0.12 && kk < 1; const p = tp.clone().lerp(cp, kk); p.y += Math.sin(kk * Math.PI) * 0.35; nailBit.position.copy(p); nailBit.rotation.set(t * 20, t * 13, 0);
  return { c: cam([tp.x + 0.15, 0.55, tp.z + 0.75], [tp.x + 0.1, 0.55, tp.z + 0.7], [(tp.x + cp.x) / 2, 0.12, (tp.z + cp.z) / 2], [(tp.x + cp.x) / 2, 0.12, (tp.z + cp.z) / 2], k, 46, 3), mode: BATH, draw: x => { if (kk >= 1) HUD.arrowLabel(x, s, 'TREFFER', proj(cp), [760, 1250], since(t, S(30) + 0.72 * (SN[30].end - S(30) + 0.1), 0.25)); } }; }];
SH[31] = [(k, t) => { floorCan.visible = false; const d = wcSit(t, 'smug', { drink: true }); handCan.visible = true; d.userData.feet.forEach(f => (f.userData.nails || []).forEach(n => n.scale.z = 0.25)); const h = head(d); return { c: cam([h.x + 0.35, h.y - 0.05, h.z + 1.55], [h.x + 0.3, h.y - 0.05, h.z + 1.4], [h.x + 0.05, h.y - 0.18, h.z], [h.x + 0.05, h.y - 0.18, h.z], k, 48, 3), mode: BATH, draw: x => HUD.fixStamp(x, s, W, H, 'NÄGEL', clamp((t - S(31) - 0.35) / 1.0)) }; }];
// 32 Stand nach Tag zwei: / 33 Er riecht wieder wie ein Mensch. – Regler 0 → 12
const meter = (t) => x => HUD.chadMeter(x, s, 0, 12, clamp((t - S(32)) / 2.4), { y: 520, titel: 'STAND NACH TAG 2' });
SH[32] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); place(dEnd, [0.15, 0, 0.35], -0.12, {}, 'neutral', t); return { c: cam([-0.05, 1.1, 3.3], [-0.05, 1.1, 3.1], [0.1, 0.95, 0.3], [0.1, 0.95, 0.3], k, 50, 5), mode: NIGHT, draw: meter(t) }; }];
SH[33] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); place(dEnd, [0.15, 0, 0.35], -0.12, {}, 'grin', t); return { c: cam([0.25, 1.2, 2.6], [0.25, 1.2, 2.4], [0.12, 1.05, 0.3], [0.12, 1.05, 0.3], k, 50, 5), mode: NIGHT, draw: meter(t) }; }];
// 34 Aufräumen ist für morgen fest eingeplant. – Zimmer weit + Karte
SH[34] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); return { c: cam([0.55, 1.75, 1.9], [0.45, 1.8, 1.7], [-0.75, 0.75, -1.3], [-0.75, 0.75, -1.3], k, 64, 6), mode: NIGHT, draw: x => HUD.lockedPanel(x, s, W, H, 'AUFRÄUMEN', 'FEST EINGEPLANT ✓ · TAG 3', since(t, Wt('fest') - 0.15, 0.4), { y: 560 }) }; }];
// 35 Und jetzt seid ihr dran: – Blick in die Kamera
SH[35] = [(k, t) => { hideAll(); room({ licht: 'nacht' }); const d = place(dEnd, [0.15, 0, 0.35], 0.0, {}, 'grin', t); const h = head(d); return { c: cam([h.x, h.y - 0.05, h.z + 1.9], [h.x, h.y - 0.02, h.z + 1.1], [h.x, h.y - 0.12, h.z], [h.x, h.y - 0.05, h.z], k, 42, 3), mode: NIGHT }; }];
// 36 Haare oder Zähne? / 37 Kommentiert ein Wort. – Abstimmungskarte
const VOPTS2 = [{ wort: 'HAARE', zeile: 'Fettig seit 2023. Glänzt im Dunkeln.' }, { wort: 'ZÄHNE', zeile: 'Gelb wie seine Energy-Dosen.' }];
const v2 = (k, t, p0, p1) => { hideAll(); [V2.L, V2.R].forEach((d, i) => d.userData.update(t + i)); return { c: cam(p0, p1, [300, 1.0, 0], [300, 1.0, 0], k, 33, 3), mode: STUDIO, draw: x => HUD.voteOverlay(x, s, W, H, VOPTS2, { t }) }; };
SH[36] = [(k, t) => v2(k, t, [300, 1.0, 8.4], [300, 1.0, 7.8])];
SH[37] = [(k, t) => v2(k, t, [300, 1.0, 7.8], [300, 1.0, 7.4])];

// ---------- Untertitel ----------
const NUM = { dreizehn: '13', neunzehn: '19', zwei: '2', eins: '1', drei: '3' };
const KEY = { duschen: 'blau', entschieden: 0, '2': 'gelb', '13': 'gelb', lea: 'pink', '19': 'rot', badezimmer: 'gelb', fliegen: 'rot', wasser: 'blau', braun: 'rot', haarball: 'rot', 'discord-account': 'lila', duschgel: 'gruen', stinkwolke: 'gruen', ziehen: 'gelb', aus: 'gelb', '1': 'gruen', erledigt: 'gruen', verbesserung: 'gelb', 't-shirt': 'gelb', rückenhaare: 'rot', kämmen: 'rot', wäsche: 'gruen', waschmaschine: 'gelb', socken: 'rot', allein: 'rot', grau: 'gruen', '3': 'gruen', fußnägel: 'rot', nagel: 'rot', 'energy-dose': 'gruen', weiter: 'gelb', mensch: 'gruen', aufräumen: 'gruen', eingeplant: 'gruen', ihr: 'gruen', haare: 'blau', zähne: 'gruen', wort: 'gelb' };
const CAPS = [];
SN.forEach((se, si) => { const ws = se.words; let g = [];
  const flush = (endT) => { if (!g.length) return; CAPS.push({ t0: g[0].start, t1: endT, si, words: g.map(w => { let raw = w.w.toLowerCase(); const core = raw.replace(/[^a-zäöüß0-9-]/g, ''); const disp = NUM[core] ? raw.replace(core, NUM[core]) : raw; const key = NUM[core] || core; return [disp, KEY[key] || 0]; }) }); g = []; };
  ws.forEach((w) => { if (g.length && (g.length >= 3 || /[,.:?!]$/.test(g[g.length - 1].w) || w.w.length > 13)) flush(w.start); g.push(w); });
  flush(si + 1 < SN.length ? Math.min(se.end + 0.35, SN[si + 1].start) : DUR); });
const CAPY = { 0: 0.62, 1: 0.62, 32: 0.68, 33: 0.68, 34: 0.8, 36: 0.62, 37: 0.62 };

// ---------- Frame ----------
function shotAt(t) { for (let i = 0; i < SN.length; i++) { const a = i === 0 ? 0 : S(i) - 0.04, b = i + 1 < SN.length ? S(i + 1) - 0.04 : DUR + 1; if (t >= a && t < b) { const n = SH[i].length; const j = Math.min(n - 1, Math.floor((t - a) / (b - a) * n)); const sa = a + (b - a) * j / n, sb = a + (b - a) * (j + 1) / n; return { i, j, k: (t - sa) / (sb - sa) }; } } return { i: SN.length - 1, j: 0, k: 1 }; }
window.renderFrame = (n) => { const t = n / FPS; const { i, j, k } = shotAt(t); comb.visible = false; const r = SH[i][j](clamp(k), t);
  const m = E.setMode('inside', r.mode); E.render(r.c, m); E.cam.updateMatrixWorld(); ox.clearRect(0, 0, W, H); ox.drawImage(E.renderer.domElement, 0, 0); if (r.draw) r.draw(ox);
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (c) HUD.caption(ox, s, W, H, c.words, clamp((t - c.t0) / 0.18), CAPY[c.si] ?? 0.64);
  return { i, j }; };
window.FRAMES = Math.round(DUR * FPS);
window.VIEWS = []; SN.forEach((se, i) => { const a = i === 0 ? 0 : S(i) - 0.04, b = i + 1 < SN.length ? S(i + 1) - 0.04 : DUR; SH[i].forEach((_, j) => { const tm = a + (b - a) * (j + 0.6) / SH[i].length; window.VIEWS.push({ name: `s${String(i).padStart(2, '0')}_${j}`, t: tm }); }); });
window.renderView = async (q) => { window.renderFrame(Math.round(window.VIEWS[q].t * FPS)); };
window.ready = true;
