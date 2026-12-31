// Tier-Doku Rettungs-Reihe #13 – Leopardgecko (Seite: Intro-Lootbox, Übergang, Tierheim, Telefon-Outro)
import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack, mat, add as add0, group, canvasTex, rng } from './engine.js';
import { buildWorld, ROOM, RM, BT, AQ, FC, TUBE, PLAT, BOWLS, HAM, PIT, S0 } from './tierheim.js';
import { poseGerbil, poseDragon, poseAxo } from './tiere.js';
import { poseFerretHQ } from './ferret.js';
import { makeChin, poseChin } from './outro_tiere2.js';                                 // Folge 8: Chinchilla (fertig, Baumhaus)
import { makeGuineaHQ, poseGuineaHQ } from './meersch.js';                                // Folge 9: Meerschweinchen = Haupttier (2 Stück)
import { applyMsGehege, GB } from './msgehege.js';
import { makeRatHQ, poseRat, makeLeo, poseLeo } from './outro_tiere4.js';               // Folge 12: Ratten (fertig), Folge 13: Leopardgecko = Haupttier
import { makeCat, poseCat, makeMouseHQ, poseMouse } from './outro_tiere5.js';            // Telefon: Katze vs. Farbmaus
import { applyRatTurm, RT_FERTIG } from './ratturm.js';
import { applyGeckoTerra, makeCricketM } from './geckoterra.js';
import { makeIgelHQ, poseIgelHQ } from './igel.js';                                       // Folge 10: Igel = Haupttier
import { applyIgGehege } from './igelgehege.js';
import { makeSittichHQ, poseSittich, sitHead } from './sittich.js';                       // Folge 11: Wellensittiche = Haupttiere
import { applySittVol } from './sittvol.js';
import { CT, SANDH, CT_FERTIG } from './chinturm.js';
import { poseRabbitHQ } from './kanin.js';
import { KG, KDOOR, ETA, RAMP, HAY, DIG, HIDE, COOL, SCAGE } from './gehege.js';
import { poseDegu } from './degu.js';
import { applyTisch, TB_FERTIG, TB, SUN } from './tisch.js';
import { poseTurtle } from './turtle.js';
import { makeHamster, poseHamster } from './outro_tiere.js';
import { HG, HWHEEL, HHOUSE } from './hamglas.js';
import { DG, SAND, WHEEL, RAUFE, HUT, TUN } from './glas.js';
import { poseSnake } from './snake.js';
import { poseCanary, V, VDOOR, BATH, BOWL, PERCH } from './voliere.js';
import { TOFF, TER, TY, FRZ } from './terra.js';
import { stateAt, DURATION, SHOTS, toNew, toOld, C, MAIN_T, OUTRO_T, NAME, canHead, kanHead, hamHead, CHS, inVol, IGS, leoHead, DISH, LS } from './rettung_timeline.js';
const gHead = c => [c.x, c.y + 0.085, c.z];
const degHead = c => [c.x, c.y + 0.07, c.z];
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI, INK = '#1a1a21';
const P = new URLSearchParams(location.search);
const QW = parseInt(P.get('w') || '0'), QH = parseInt(P.get('h') || '0');
const SS = QW ? QW / OUT_W : parseFloat(P.get('ss') || '1');
const E = createEngine({ ss: SS, linePx: 5 }); E.renderer.localClippingEnabled = true;
const { scene, camera } = E;
await document.fonts.load('800 80px Poppins'); await document.fonts.load('700 80px Poppins');
const O = buildWorld(scene); O.ham = makeHamster(); O.room.add(O.ham); O.chin = makeChin('#a3a9b2', '#6c737d', 'chin'); O.room.add(O.chin);
O.pa = makeGuineaHQ('tri', 'msA'); O.room.add(O.pa); O.pb = makeGuineaHQ('gold', 'msB'); O.room.add(O.pb);   // Folge 9: Meerschweinchen (fertig, in Raum-Koordinaten)
O.igel = makeIgelHQ('igel'); scene.add(O.igel);
O.sa = makeSittichHQ('a'); scene.add(O.sa); O.sb = makeSittichHQ('b'); scene.add(O.sb);
O.ra = makeRatHQ('a'); scene.add(O.ra); O.rb = makeRatHQ('b'); scene.add(O.rb);
O.leo = makeLeo(); scene.add(O.leo);
// alte Haut an Zehen + Rücken (Häutung): helle Fetzen an den Unterschenkeln und auf dem Rücken
O.leoShed = []; { const sm = new THREE.MeshLambertMaterial({ color: '#f4eee0' }); const u = O.leo.userData;
  u.legs.forEach(lg => { const { sx, low } = lg.userData; for (let f = -1; f <= 1; f++) { const m = add(low, new THREE.SphereGeometry(1, 8, 6), sm, [sx * 0.002 + f * 0.0045, -0.0155, 0.006], [0, 0, 0], [0.0042, 0.0032, 0.0058], { group: 'leo', cast: false }); O.leoShed.push(m); } });
  for (const [i, x, z, r] of [[1, 0.006, 0.004, 0.011], [2, -0.009, 0.0, 0.012], [3, 0.008, -0.002, 0.012], [4, -0.006, 0.0, 0.011], [6, 0.004, 0.0, 0.008], [7, -0.003, 0.0, 0.007]]) O.leoShed.push(add(u.segs[i], new THREE.SphereGeometry(1, 10, 6), sm, [x, 0.0125, z], [0, 0, 0], [r, r * 0.45, r * 1.2], { group: 'leo', cast: false }));
  for (const [x, z] of [[0.012, 0.0], [-0.01, 0.012]]) O.leoShed.push(add(u.head, new THREE.SphereGeometry(1, 8, 6), sm, [x, 0.017, z], [0, 0, 0], [0.008, 0.0035, 0.008], { group: 'leo', cast: false })); }
// Napf mit Heimchen vor dem frierenden Gecko (er frisst nicht)
O.dish = group(scene, [DISH.x, 0, DISH.z]); add(O.dish, new THREE.CylinderGeometry(0.042, 0.034, 0.026, 18).translate(0, 0.013, 0), mat('#7fb6d6'), [0, 0, 0], [0, 0, 0], 1, { group: 'dish' });
add(O.dish, new THREE.CylinderGeometry(0.036, 0.036, 0.004, 18), mat('#eef2f4'), [0, 0.021, 0], [0, 0, 0], 1, { group: 'dishF' });
for (let i = 0; i < 3; i++) { const c = makeCricketM(); c.position.set(Math.cos(i * 2.1) * 0.015, 0.025, Math.sin(i * 2.1) * 0.015); c.rotation.y = i * 2; O.dish.add(c); }
// Riegel an der Revier-Tür (Folge 11): Platte am Zaunpfosten + Bolzen, der sich vor die Tür schiebt
O.boltG = group(O.room, [FC.x0 - 0.022, 0.33, FC.door[1] + 0.035]); add(O.boltG, boxB(0.008, 0.05, 0.05), mat('#9aa0a8'), [0, -0.025, 0], [0, 0, 0], 1, { group: 'fBolt' });
O.boltPin = add(O.boltG, new THREE.CylinderGeometry(0.007, 0.007, 0.07, 10).rotateX(PI / 2), mat('#c9a43a'), [-0.008, 0, 0], [0, 0, 0], 1, { group: 'fBoltP' }); add(O.boltPin, new THREE.CylinderGeometry(0.004, 0.004, 0.025, 8), mat('#c9a43a'), [-0.008, 0.012, 0.01], [0, 0, 0], 1, { group: 'fBoltP' });
const SHIFT = 6.5, FS = 1.2;
const SKY_ROOM = new THREE.Color('#cfe2f0'), SKY_DUSK = new THREE.Color('#2c3150'), SKY_PHONE = new THREE.Color('#1e2440');
const U = (t, a, b) => clamp01((t - a) / (b - a)), Rr = (t, a, b) => smooth(U(t, a, b)), UD = (t, a, b, c, d) => Math.min(Rr(t, a, b), 1 - Rr(t, c, d));

// ================= Intro-Set: Haustür (verschiebbar), Karton + Effekte (fest am Landepunkt) =================
const IN = {};
const IA = 1.0, CA_ = Math.cos(IA), SA_ = Math.sin(IA);   // Folge 10: Intro um S0 gedreht (Kamera von vorne rechts)
const RO = (dx, dz) => [S0.x + dx * CA_ + dz * SA_, S0.z - dx * SA_ + dz * CA_];
const RIGHT = [CA_, -SA_];
const IS = group(scene, [RO(0, 0.35)[0], 0, RO(0, 0.35)[1]], [0, IA, 0]);      // Haustür-Kulisse (fährt beim Übergang nach links weg)
const FX = group(scene, [RO(0, 0.35)[0], 0, RO(0, 0.35)[1]], [0, IA, 0]);      // Karton, Strahlen, Konfetti (bleiben stehen)
function buildIntro() {
  // Veranda-Fliesen, Stufe, Hauswand, Tür, Lampe, Pflanze
  const tileT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8a8580'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = ['#b9b2a8', '#aaa398', '#c2bbb0'][(i + j * 2) % 3]; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } }, [6, 4]);
  add(IS, new THREE.PlaneGeometry(6, 4).rotateX(-PI / 2), mat('#ffffff', { map: tileT }), [0, 0.003, 0.6], [0, 0, 0], 1, { cast: false, group: 'tiles' });
  add(IS, boxB(6, 0.17, 1.2), mat('#9a948c'), [0, -0.17, 3.2], [0, 0, 0], 1, { cast: false, group: 'step' });
  const plT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e9dcc6'; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? 'rgba(180,160,130,0.12)' : 'rgba(255,255,255,0.25)'; g.fillRect(r() * w, r() * h, 3, 3); } }, [3, 2]);
  const wallM = mat('#ffffff', { map: plT });
  // Wand mit Türloch
  { const s = new THREE.Shape(); s.moveTo(-3, 0); s.lineTo(3, 0); s.lineTo(3, 3.2); s.lineTo(-3, 3.2); s.closePath(); const hp = new THREE.Path(); hp.moveTo(-0.5, 0); hp.lineTo(-0.5, 2.15); hp.lineTo(0.5, 2.15); hp.lineTo(0.5, 0); hp.closePath(); s.holes.push(hp);
    add(IS, new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }), wallM, [0, 0, -1.4], [0, 0, 0], 1, { group: 'wall' }); }
  const doorT = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#2f6a5a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#24564a'; g.lineWidth = 8; g.strokeRect(16, 16, w - 32, 100); g.strokeRect(16, 136, w - 32, 104); g.fillStyle = '#ffd98a'; g.fillRect(40, 34, 48, 64); g.fillStyle = '#2f6a5a'; g.fillRect(62, 34, 4, 64); g.fillRect(40, 64, 48, 4); });
  IN.doorM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: doorT, emissive: '#ffffff', emissiveMap: canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffcf70'; g.fillRect(40, 34, 48, 64); }), emissiveIntensity: 0.9 });
  add(IS, boxB(0.98, 2.13, 0.05), IN.doorM, [0, 0.002, -1.32], [0, 0, 0], 1, { group: 'door' });
  add(IS, new THREE.SphereGeometry(0.03, 12, 8), mat('#d9b04a'), [0.38, 1.0, -1.28], [0, 0, 0], 1, { group: 'knob' });
  for (const [x, w, h] of [[-0.53, 0.08, 2.2], [0.53, 0.08, 2.2]]) add(IS, boxB(w, h, 0.08), mat('#f4efe6'), [x, 0, -1.11], [0, 0, 0], 1, { group: 'frame' });
  add(IS, boxB(1.14, 0.08, 0.08), mat('#f4efe6'), [0, 2.18, -1.11], [0, 0, 0], 1, { group: 'frame' });
  add(IS, boxB(1.3, 0.06, 0.4), mat('#a8a29a'), [0, 0, -0.95], [0, 0, 0], 1, { group: 'sill', cast: false });
  // Wandlampe (warm) + Hausnummer + Briefkasten
  IN.lampM = new THREE.MeshLambertMaterial({ color: '#fff0c0', emissive: '#ffcf70', emissiveIntensity: 1.0 });
  add(IS, boxB(0.16, 0.26, 0.12), mat('#2a2e34'), [0.85, 1.75, -1.05], [0, 0, 0], 1, { group: 'lamp' });
  add(IS, boxB(0.12, 0.2, 0.1), IN.lampM, [0.85, 1.78, -1.03], [0, 0, 0], 1, { group: 'lampG', cast: false });
  add(IS, boxB(0.24, 0.24, 0.02), mat('#ffffff', { map: canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#2a3a5a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = '800 40px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('7', w / 2, h / 2 + 2); }) }), [-0.85, 1.6, -1.09], [0, 0, 0], 1, { group: 'nr' });
  add(IS, boxB(0.32, 0.4, 0.14), mat('#c0392b'), [-0.9, 0.95, -1.03], [0, 0, 0], 1, { group: 'mail' });
  // Pflanzkübel links + rechts
  for (const [x, z, k] of [[-1.15, -0.75, 0], [1.2, -0.75, 1]]) { add(IS, new THREE.CylinderGeometry(0.22, 0.17, 0.42, 16).translate(0, 0.21, 0), mat('#3a3f48'), [x, 0, z], [0, 0, 0], 1, { group: 'kuebel' + k });
    for (let l = 0; l < 7; l++) { const a = l * 0.9; add(IS, new THREE.SphereGeometry(1, 12, 8), mat(['#4f8f4a', '#5f9f55'][l % 2]), [x + Math.cos(a) * 0.14, 0.6 + (l % 3) * 0.12, z + Math.sin(a) * 0.14], [0.3, a, 0.5], [0.2, 0.035, 0.12], { group: 'kl' + k }); } }
  // Fußmatte
  const matT = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#7a5a3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a3e24'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#4a321c'; g.font = '800 34px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HALLO', w / 2, h / 2 + 2); });
  add(IS, boxB(0.9, 0.012, 0.55), [mat('#6a4a30'), mat('#6a4a30'), mat('#ffffff', { map: matT }), mat('#6a4a30'), mat('#6a4a30'), mat('#6a4a30')], [0, 0.006, -0.35], [0, 0, 0], 1, { group: 'mat', cast: false });
  // Folge 13: Winter – Schnee auf der Veranda, Schneeflocken (der Gecko saß draußen in der Kälte)
  const snowT = canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const r = rng(17); g.fillStyle = '#f4f8fc';
    for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, rr = 18 + r() * 46; g.beginPath(); g.ellipse(x, y, rr * 1.4, rr, r() * 3, 0, 7); g.fill(); } });
  add(IS, new THREE.PlaneGeometry(6, 3.4).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: snowT, transparent: true, alphaTest: 0.5 }), [0, 0.007, 0.9], [0, 0, 0], 1, { cast: false, group: 'snowG', noPass: true });
  add(IS, boxB(6, 0.02, 1.2), mat('#f2f6fa'), [0, 0.0, 3.2], [0, 0, 0], 1, { cast: false, group: 'snowStep' });
  for (const [x, z] of [[-1.15, -0.75], [1.2, -0.75]]) add(IS, new THREE.CylinderGeometry(0.2, 0.2, 0.02, 16), mat('#f2f6fa'), [x, 0.425, z], [0, 0, 0], 1, { group: 'snowK', cast: false });
  add(IS, boxB(1.3, 0.02, 0.4), mat('#f2f6fa'), [0, 0.06, -0.95], [0, 0, 0], 1, { group: 'snowSill', cast: false });
  IN.flakes = []; { const r = rng(29), fm = new THREE.MeshBasicMaterial({ color: '#ffffff' }); for (let k = 0; k < 170; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.006 + r() * 0.005, 6, 4), fm); m.userData = { x: (r() - 0.5) * 2.4, z: -1.0 + r() * 2.6, y0: r() * 2.2, v: 0.25 + r() * 0.2, ph: r() * 6 }; m.userData.noPass = true; IS.add(m); IN.flakes.push(m); } }
  // Karton mit Luftlöchern + Stülpdeckel
  const W = 0.44, D = 0.32, H = 0.26;
  IN.box = group(FX, [0, 0.016, -0.35]); IN.body = group(IN.box);
  const cb = mat('#c99a63'), cb2 = mat('#b5864f');
  add(IN.body, boxB(W, 0.008, D), cb2, [0, 0, 0], [0, 0, 0], 1, { group: 'box' });
  for (const s of [-1, 1]) { add(IN.body, boxB(W, H, 0.008), cb, [0, 0, s * (D / 2 - 0.004)], [0, 0, 0], 1, { group: 'box' }); add(IN.body, boxB(0.008, H, D - 0.016), cb, [s * (W / 2 - 0.004), 0, 0], [0, 0, 0], 1, { group: 'box' }); }
  // Aufschrift vorne
  add(IN.body, new THREE.PlaneGeometry(0.34, 0.064), new THREE.MeshLambertMaterial({ map: canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#c99a63'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8342a'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#b8342a'; g.font = '800 40px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('VORSICHT: LEBENDE TIERE', w / 2, h / 2 + 2); }), transparent: false }), [0, 0.07, D / 2 + 0.0045], [0, 0, 0], 1, { group: 'boxTxt', cast: false });
  // Luftlöcher: dunkel, leuchten beim Trommelwirbel
  IN.holeM = new THREE.MeshBasicMaterial({ color: '#2a1a0e' }); IN.holes = [];
  for (const [x, y] of [[-0.12, 0.17], [-0.04, 0.19], [0.04, 0.17], [0.12, 0.19]]) IN.holes.push(add(IN.body, new THREE.CircleGeometry(0.013, 16), IN.holeM, [x, y, D / 2 + 0.0045], [0, 0, 0], 1, { group: 'hole', cast: false }));
  for (const s of [-1, 1]) for (const [z, y] of [[-0.07, 0.17], [0.0, 0.19], [0.07, 0.17]]) IN.holes.push(add(IN.body, new THREE.CircleGeometry(0.013, 16), IN.holeM, [s * (W / 2 + 0.0005), y, z], [0, s * PI / 2, 0], 1, { group: 'hole', cast: false }));
  // Klebeband-Kreuz auf dem Deckel
  IN.lid = group(IN.box, [0, H - 0.03, 0]);
  add(IN.lid, boxB(W + 0.02, 0.006, D + 0.02), cb, [0, 0.042, 0], [0, 0, 0], 1, { group: 'lid' });
  for (const s of [-1, 1]) { add(IN.lid, boxB(W + 0.02, 0.048, 0.006), cb2, [0, 0, s * (D / 2 + 0.007)], [0, 0, 0], 1, { group: 'lid' }); add(IN.lid, boxB(0.006, 0.048, D + 0.008), cb2, [s * (W / 2 + 0.007), 0, 0], [0, 0, 0], 1, { group: 'lid' }); }
  add(IN.lid, boxB(0.06, 0.002, D + 0.022), mat('#e6d3a6'), [0, 0.048, 0], [0, 0, 0], 1, { group: 'tape', cast: false });
  // Schneehaube auf dem Deckel
  { const sm = mat('#f4f8fc'); add(IN.lid, boxB(W - 0.02, 0.008, D - 0.03), sm, [0, 0.05, 0], [0, 0, 0], 1, { group: 'lidSnow', cast: false }); const r = rng(31); for (let k = 0; k < 9; k++) add(IN.lid, new THREE.SphereGeometry(1, 10, 6, 0, PI * 2, 0, PI / 2), sm, [(r() - 0.5) * (W - 0.1), 0.056, (r() - 0.5) * (D - 0.1)], [0, r() * 3, 0], [0.05 + r() * 0.03, 0.012, 0.04 + r() * 0.02], { group: 'lidSnow', cast: false }); }
  // Lichtspalt zwischen Deckel und Karton
  IN.seamM = new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  IN.seam = add(IN.box, boxB(W + 0.03, 0.02, D + 0.03), IN.seamM, [0, H - 0.035, 0], [0, 0, 0], 1, { group: 'seam', cast: false, noPass: true });
  // Frettchen im Karton (steigt auf, Pfoten auf dem Rand)
  // Lichtstrahlen hinter dem Karton (additiv, drehen sich)
  const rayT = canvasTex(512, 512, (g, w, h) => { const c = w / 2; for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; g.fillStyle = i % 2 ? 'rgba(255,230,140,0.55)' : 'rgba(255,255,220,0.35)'; g.beginPath(); g.moveTo(c, c); g.arc(c, c, c, a, a + PI / 18); g.closePath(); g.fill(); }
    const gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  IN.rayM = new THREE.MeshBasicMaterial({ map: rayT, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  IN.rays = add(FX, new THREE.PlaneGeometry(2.6, 2.6), IN.rayM, [0, 0.45, -0.75], [0, 0, 0], 1, { group: 'rays', cast: false, noPass: true });
  // Konfetti
  IN.conf = []; const r = rng(11), cols = ['#ff5a7a', '#ffd23a', '#4fc3f7', '#7ed957', '#b388ff', '#ff9f43', '#ffffff'];
  for (let k = 0; k < 140; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 0.011), new THREE.MeshBasicMaterial({ color: cols[k % cols.length], side: THREE.DoubleSide }));
    m.userData = { v: [(r() - 0.5) * 1.6, 1.6 + r() * 1.6, (r() - 0.5) * 1.0 + 0.35], s: [r() * 9, r() * 9, r() * 9], o: [(r() - 0.5) * 0.3, 0.25, (r() - 0.5) * 0.2], d: r() * 0.08 }; m.userData.noPass = true; m.visible = false; FX.add(m); IN.conf.push(m); }
  // Funkeln (kleine Sterne)
  IN.spark = []; for (let k = 0; k < 16; k++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.012, 0), new THREE.MeshBasicMaterial({ color: '#fff6c0' })); m.userData.noPass = true; m.visible = false; FX.add(m); IN.spark.push(m); }
  // Rauchwolke beim Aufploppen
  IN.smoke = []; for (let k = 0; k < 12; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: '#f4f2ee', transparent: true, opacity: 0, depthWrite: false })); m.userData = { a: k / 12 * PI * 2, r: 0.18 + (k % 3) * 0.05 }; m.userData.noPass = true; FX.add(m); IN.smoke.push(m); }
  // Staubring bei der Landung
  IN.dust = []; for (let k = 0; k < 10; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#efe6d6', transparent: true, opacity: 0, depthWrite: false })); m.userData = { a: k / 10 * PI * 2 }; m.userData.noPass = true; scene.add(m); IN.dust.push(m); }
}
buildIntro();

// ================= Outro-Set: rotes Telefon (weit unter der Welt) =================
const OU = {};
const OS = group(scene, [0, -100, 0]);
function buildOutro() {
  // Raum: Tapete, Fenster mit Nacht-Stadt, Vorhänge, Schreibtisch, Lampe
  const wpT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2f4a48'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.ellipse(16 + i * 32 + (j % 2) * 16, 16 + j * 32, 6, 10, 0, 0, 7); g.fill(); } }, [5, 3]);
  { const s = new THREE.Shape(); s.moveTo(-3, -1); s.lineTo(3, -1); s.lineTo(3, 2.6); s.lineTo(-3, 2.6); s.closePath(); const hp = new THREE.Path(); hp.moveTo(0.55, 0.25); hp.lineTo(0.55, 1.55); hp.lineTo(1.65, 1.55); hp.lineTo(1.65, 0.25); hp.closePath(); s.holes.push(hp);
    add(OS, new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }), mat('#ffffff', { map: wpT }), [0, 0, -1.2], [0, 0, 0], 1, { group: 'wall' }); }
  // Nacht-Stadt hinter dem Fenster
  const cityT = canvasTex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#141a38'); gr.addColorStop(1, '#3a3a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng(3);
    g.fillStyle = '#f4f0d8'; g.beginPath(); g.arc(400, 50, 22, 0, 7); g.fill(); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(r() * w, r() * h * 0.4, 2, 2); }
    let x = 0; while (x < w) { const bw = 30 + r() * 50, bh = 60 + r() * 140; g.fillStyle = ['#0f1428', '#161c36', '#1b2140'][Math.floor(r() * 3)]; g.fillRect(x, h - bh, bw, bh); for (let yy = h - bh + 8; yy < h - 6; yy += 14) for (let xx = x + 5; xx < x + bw - 6; xx += 11) if (r() < 0.35) { g.fillStyle = '#ffd27a'; g.fillRect(xx, yy, 5, 7); } x += bw + 2; } });
  add(OS, new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: cityT }), [1.1, 0.9, -3.0], [0, 0, 0], 1, { group: 'city', cast: false });
  for (const [x, w] of [[0.55, 0.05], [1.65, 0.05]]) add(OS, boxB(w, 1.3, 0.06), mat('#e9e6e0'), [x, 0.25, -1.02], [0, 0, 0], 1, { group: 'winF' });
  for (const y of [0.25, 0.88, 1.52]) add(OS, boxB(1.15, 0.05, 0.06), mat('#e9e6e0'), [1.1, y, -1.02], [0, 0, 0], 1, { group: 'winF' });
  add(OS, boxB(0.05, 1.3, 0.05), mat('#e9e6e0'), [1.1, 0.25, -1.02], [0, 0, 0], 1, { group: 'winF' });
  for (const x of [0.42, 1.78]) add(OS, boxB(0.24, 1.9, 0.06), mat('#8a3a3a'), [x, -0.15, -0.94], [0, 0, 0], 1, { group: 'curt' + x });
  // Bild links an der Wand
  add(OS, boxB(0.5, 0.62, 0.03), mat('#3a2a1e'), [-0.9, 0.7, -0.99], [0, 0, 0], 1, { group: 'pic' });
  add(OS, boxB(0.42, 0.54, 0.01), new THREE.MeshLambertMaterial({ map: canvasTex(128, 160, (g, w, h) => { g.fillStyle = '#e9dcc6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c98a4e'; g.beginPath(); g.ellipse(64, 95, 34, 22, 0, 0, 7); g.fill(); g.beginPath(); g.arc(64, 62, 20, 0, 7); g.fill(); g.fillStyle = '#c98a4e'; g.beginPath(); g.ellipse(50, 44, 7, 12, -0.3, 0, 7); g.ellipse(78, 44, 7, 12, 0.3, 0, 7); g.fill(); g.fillStyle = '#1a1a21'; g.fillRect(56, 58, 4, 4); g.fillRect(68, 58, 4, 4); }) }), [-0.9, 0.74, -0.97], [0, 0, 0], 1, { group: 'picI', cast: false });
  // Schreibtisch
  const woodT = canvasTex(256, 128, (g, w, h) => { for (let i = 0; i < 6; i++) { g.fillStyle = ['#7a4e30', '#6e4428', '#845636'][i % 3]; g.fillRect(0, i * h / 6, w, h / 6); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, i * h / 6, w, 2); } }, [2, 1]);
  add(OS, boxB(2.6, 0.05, 1.2), mat('#ffffff', { map: woodT }), [0, -0.05, -0.35], [0, 0, 0], 1, { group: 'desk' });
  add(OS, boxB(2.6, 0.9, 0.05), mat('#5a3a24'), [0, -0.95, 0.23], [0, 0, 0], 1, { group: 'deskF', cast: false });
  // Schreibtischlampe rechts
  OU.lampM = new THREE.MeshLambertMaterial({ color: '#fff0c0', emissive: '#ffcf70', emissiveIntensity: 1.0 });
  { const L = group(OS, [0.62, 0, -0.62]); add(L, new THREE.CylinderGeometry(0.08, 0.09, 0.02, 20).translate(0, 0.01, 0), mat('#2a3a30'), [0, 0, 0], [0, 0, 0], 1, { group: 'dl' });
    add(L, new THREE.CylinderGeometry(0.008, 0.008, 0.42, 8).translate(0, 0.21, 0), mat('#2a3a30'), [0, 0.02, 0], [0, 0, -0.25], 1, { group: 'dl' });
    add(L, new THREE.ConeGeometry(0.09, 0.11, 20, 1, true).translate(0, -0.055, 0), new THREE.MeshLambertMaterial({ color: '#2f6a4a', side: THREE.DoubleSide }), [-0.1, 0.43, 0], [0, 0, 0.6], 1, { group: 'dlS' });
    add(L, new THREE.SphereGeometry(0.03, 12, 8), OU.lampM, [-0.13, 0.38, 0], [0, 0, 0], 1, { group: 'dlB', cast: false }); }
  // Notizblock + Stift + Tasse
  add(OS, boxB(0.2, 0.012, 0.26), mat('#f2e8c8'), [-0.5, 0.0, -0.3], [0, 0.25, 0], 1, { group: 'note' });
  add(OS, new THREE.CylinderGeometry(0.005, 0.005, 0.17, 8).rotateZ(PI / 2), mat('#3a6aa8'), [-0.45, 0.018, -0.22], [0, 0.6, 0], 1, { group: 'pen' });
  add(OS, new THREE.CylinderGeometry(0.045, 0.04, 0.1, 18).translate(0, 0.05, 0), mat('#e9e6e0'), [-0.62, 0.0, -0.62], [0, 0, 0], 1, { group: 'mug' });
  add(OS, new THREE.TorusGeometry(0.03, 0.008, 8, 14), mat('#e9e6e0'), [-0.575, 0.055, -0.62], [0, 0, PI / 2], 1, { group: 'mug' });
  // ---------- rotes Wählscheiben-Telefon ----------
  const red = mat('#e0342c'), red2 = mat('#c22a24'), cream = mat('#f4ead2'), metal = mat('#c9ccd2'), black = mat('#1a1a21');
  OU.phone = group(OS, [0, 0.0, -0.3]); OU.base = group(OU.phone);
  add(OU.base, new THREE.CylinderGeometry(0.155, 0.165, 0.025, 40).translate(0, 0.0125, 0), red2, [0, 0, 0], [0, 0, 0], 1, { group: 'phoneB' });
  add(OU.base, new THREE.SphereGeometry(1, 40, 20, 0, PI * 2, 0, PI / 2), red, [0, 0.02, 0], [0, 0, 0], [0.15, 0.12, 0.14], { group: 'phone' });
  // Wählscheibe auf der schrägen Front (Elevation 38°)
  { const e = 0.66, py = 0.02 + 0.12 * Math.sin(e), pz = 0.14 * Math.cos(e);
  OU.dial = group(OU.base, [0, py + 0.004, pz + 0.006], [-(PI / 2 - e) - 0.12, 0, 0]);
  add(OU.dial, new THREE.CylinderGeometry(0.066, 0.068, 0.014, 40).rotateX(PI / 2), cream, [0, 0, 0.0], [0, 0, 0], 1, { group: 'dialBase' });
  OU.dialRot = group(OU.dial, [0, 0, 0.008]);
  { const ds = new THREE.Shape(); ds.absarc(0, 0, 0.062, 0, PI * 2, false); const ih = new THREE.Path(); ih.absarc(0, 0, 0.026, 0, PI * 2, true); ds.holes.push(ih); for (let i = 0; i < 10; i++) { const a = PI / 2 + 0.45 + i * 0.47; const h = new THREE.Path(); h.absarc(Math.cos(a) * 0.044, Math.sin(a) * 0.044, 0.0105, 0, PI * 2, true); ds.holes.push(h); }
    add(OU.dialRot, new THREE.ExtrudeGeometry(ds, { depth: 0.005, bevelEnabled: false, curveSegments: 20 }), mat('#f0efe8'), [0, 0, 0], [0, 0, 0], 1, { group: 'dialRing' });
    add(OU.dial, new THREE.CylinderGeometry(0.024, 0.024, 0.012, 28).rotateX(PI / 2), mat('#ffffff', { map: canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#fff8e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c22a24'; g.font = '800 15px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SOS', w / 2, h / 2 - 8); g.font = '700 11px Poppins'; g.fillText('TIERE', w / 2, h / 2 + 9); }) }), [0, 0, 0.012], [0, 0, 0], 1, { group: 'dialC' });
    for (let i = 0; i < 10; i++) { const a = PI / 2 + 0.45 + i * 0.47; add(OU.dial, new THREE.CircleGeometry(0.004, 10), black, [Math.cos(a) * 0.044, Math.sin(a) * 0.044, 0.0075], [0, 0, 0], 1, { group: 'dialN', cast: false, noPass: true }); }
    add(OU.dial, boxB(0.006, 0.02, 0.01), metal, [0.05, -0.042, 0.012], [0, 0, 0.7], 1, { group: 'dialStop' }); } }
  // Gabel (zwei Zinken) oben
  for (const s of [-1, 1]) add(OU.base, boxB(0.03, 0.05, 0.04), red2, [s * 0.1, 0.1, -0.04], [0, 0, 0], 1, { group: 'fork' + s });
  // Hörer
  OU.hand = group(OU.phone, [0, 0.172, -0.04]); OU.handIn = group(OU.hand);
  add(OU.handIn, new THREE.CylinderGeometry(0.02, 0.02, 0.2, 14).rotateZ(PI / 2), red, [0, 0.01, 0], [0, 0, 0], 1, { group: 'hand' });
  for (const s of [-1, 1]) { add(OU.handIn, new THREE.CylinderGeometry(0.042, 0.032, 0.045, 20), red, [s * 0.115, -0.005, 0], [0, 0, 0], 1, { group: 'hand' }); add(OU.handIn, new THREE.CylinderGeometry(0.03, 0.03, 0.004, 20), red2, [s * 0.115, -0.029, 0], [0, 0, 0], 1, { group: 'handC', cast: false }); }
  // Spiralkabel (wird jedes Bild neu gebogen)
  OU.cordM = red2; OU.cord = new THREE.Mesh(new THREE.BufferGeometry(), red2); OU.cord.castShadow = true; OU.cord.userData.lineGroup = 'cord'; OS.add(OU.cord);
  // ---------- Sprechblase (3D, weiß, Kontur) mit zwei Feldern + Tieren ----------
  OU.bub = group(OS, [0, 0.52, -0.35]);
  { const w = 0.62, h = 0.5, r = 0.08; const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r);
    s.lineTo(w / 2 + 0.12, h / 2 + 0.06); s.lineTo(w / 2 - 0.12, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    add(OU.bub, new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3 }), new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide }), [0, 0, -0.02], [0, 0, 0], [-1, 1, 1], { group: 'bub', cast: false });
    const gridT = (col) => canvasTex(128, 128, (g, W, H) => { g.fillStyle = col; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, H); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(W, i * 32); g.stroke(); } });
    OU.panels = [['#7fc4ee', -1], ['#f4b6cc', 1]].map(([c, sx]) => add(OU.bub, new THREE.PlaneGeometry(0.27, 0.3), mat('#ffffff', { map: gridT(c) }), [sx * 0.15, -0.06, 0.008], [0, 0, 0], 1, { group: 'panel' + sx, cast: false })); }
  // Tiere: Chinchilla links, Meerschweinchen rechts
  OU.sWrap = group(OU.bub, [-0.15, -0.205, 0.05], [0.15, 0.45, 0]); OU.cat = makeCat(); OU.sWrap.add(OU.cat);
  OU.cWrap = group(OU.bub, [0.15, -0.205, 0.05], [0.15, -0.45, 0]); OU.mouse = makeMouseHQ(); OU.cWrap.add(OU.mouse);

}
buildOutro();
function cordGeo(a, b) {
  const pts = []; const n = 160, A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); const up = new THREE.Vector3(0, 1, 0), sag = Math.max(0, 0.25 - L * 0.4);
  const dn = d.clone().normalize(), s1 = new THREE.Vector3().crossVectors(dn, up).normalize(); if (s1.lengthSq() < 0.01) s1.set(1, 0, 0); const s2 = new THREE.Vector3().crossVectors(s1, dn).normalize();
  for (let i = 0; i <= n; i++) { const u = i / n, p = A.clone().addScaledVector(d, u); p.y -= Math.sin(u * PI) * sag; const ang = u * 22 * PI * 2; p.addScaledVector(s1, Math.cos(ang) * 0.009).addScaledVector(s2, Math.sin(ang) * 0.009); pts.push(p); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.0032, 6, false);
}

// ================= Zustand anwenden =================
const words = await (await fetch('words.json')).json();
const WC = await (await fetch('words_cut.json')).json();
const wc = i => WC[i];                                   // Schnitt-Zeiten der Wörter
const OUTW = WC.map((w, i) => [w[0], w[1], w[2], i]).filter(w => w[1] >= toNew(OUTRO_T) - 0.01);
const O0 = toNew(OUTRO_T), PICK = OUTW[4][1] - 0.05, BUB = PICK + 0.3, OPT_A = OUTW.find(w => w[0].startsWith('Katze'))[1], OPT_B = OUTW.find(w => w[0].startsWith('Farbmaus'))[1], ODER = OUTW.find(w => w[0] === 'oder')[1], SCHREIB = OUTW.find(w => w[0] === 'Schreib')[1];
const RINGS = [[O0 - 0.05, O0 + 0.45], [O0 + 0.62, O0 + 1.05]];
const ROLL_C = [WC[3][1], C.BURST];
let FRAME_SKY = SKY_ROOM;
function sunAt(ct, half) {
  const LDIR = new THREE.Vector3(10, 6, 2).normalize(), LU = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), LDIR).normalize(), LV = new THREE.Vector3().crossVectors(LDIR, LU).normalize();
  const texel = 2 * half / 2048, pu = Math.round((ct[0] * LU.x + ct[1] * LU.y + ct[2] * LU.z) / texel) * texel, pv = Math.round((ct[0] * LV.x + ct[1] * LV.y + ct[2] * LV.z) / texel) * texel, pd = ct[0] * LDIR.x + ct[1] * LDIR.y + ct[2] * LDIR.z;
  const c = new THREE.Vector3().addScaledVector(LU, pu).addScaledVector(LV, pv).addScaledVector(LDIR, pd);
  O.sun.position.copy(c).addScaledVector(LDIR, 60); O.sun.target.position.copy(c);
  Object.assign(O.sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 10, far: 120 }); O.sun.shadow.camera.updateProjectionMatrix();
}
function applyRoomAnimals(s) {
  const tf = s.tf;
  // Rennmaus-Umzug
  O.brackets.forEach((b, k) => { b.visible = s.brackets[k] > 0.02; b.scale.setScalar(Math.max(0.001, easeOutBack(s.brackets[k]))); });
  O.shelf.visible = s.shelf > 0.02; O.shelf.userData.x0 ??= O.shelf.position.x; O.shelf.position.x = O.shelf.userData.x0 + (1 - smooth(s.shelf)) * -1.2; O.shelf.scale.x = Math.max(0.001, s.shelf);
  O.rmG.position.y = s.rmY;
  O.rmLid.visible = s.rmLid > 0.02; O.rmLid.position.y = RM.glass + 0.004 + (1 - smooth(s.rmLid)) * 0.35;
  O.lock.visible = s.lock > 0.02; O.lock.scale.setScalar(Math.max(0.001, easeOutBack(s.lock))); O.lock.children[1].position.y = s.lock > 0.95 ? 0 : 0.012;
  poseGerbil(O.ger, { ...s.g1, y: O.rmHy, tf }); poseGerbil(O.ger2, { ...s.g2, y: O.rmHy, tf });
  // Aquarium-Deckel schiebt sich von vorne drauf
  O.aqLid.visible = s.aqLid > 0.02; O.aqLid.userData.z0 ??= O.aqLid.position.z; O.aqLid.position.z = O.aqLid.userData.z0 + (1 - smooth(s.aqLid)) * 1.5;
  poseAxo(O.axo, { x: (AQ.x0 + AQ.x1) / 2 + 0.06, y: O.aqFloor + 0.004, z: -0.2 + Math.sin(tf * 0.4) * 0.05, rot: 0.25 + s.axo.look * 0.6 + Math.sin(tf * 0.3) * 0.1, tf, swim: 0.2 + s.axo.up * 0.6, pitch: -s.axo.up * 0.35, gillFwd: 0 });
  poseDragon(O.drag, { x: BT.x1 - 0.35, y: O.btSurf + 0.026, z: (BT.z0 + BT.z1) / 2 - 0.05, rot: -1.25, flat: 0.8, tf, bob: s.drag.bob, lookUp: s.drag.lookUp, puff: s.drag.puff });
  // Revier
  O.tiles.forEach(m => { const k = clamp01((s.tiles * 1.4 - m.userData.d * 0.4) * 2.5); m.visible = k > 0.02; m.scale.set(easeOutBack(k), 1, easeOutBack(k)); });
  O.posts.forEach(m => { m.visible = s.posts > 0.02; m.scale.y = Math.max(0.001, smooth(s.posts)); });
  O.fence.forEach(({ g, k }) => { g.visible = s.fence[k] > 0.02; g.scale.y = Math.max(0.001, smooth(s.fence[k])); });
  O.door.visible = s.door > 0.02; O.door.rotation.y = (1 - smooth(s.door)) * 1.4; O.door.scale.y = Math.max(0.001, Math.min(1, s.door * 3));
  // Röhren
  O.tubes.forEach((tb, i) => { const k = s.tubes[i]; tb.g.visible = k > 0.01; tb.m.scale.y = Math.max(0.001, k); tb.j.visible = k > 0.98; });
  O.tubeIn.visible = O.tubeHole.visible = s.tubes[0] > 0.1; O.plat.visible = s.plat > 0.02; O.plat.scale.setScalar(Math.max(0.001, easeOutBack(s.plat)));
  // Futterecke
  O.bowls.visible = s.bowlMat > 0.02; O.bowls.children[0].scale.set(Math.max(0.001, easeOutBack(s.bowlMat)), 1, Math.max(0.001, easeOutBack(s.bowlMat)));
  O.bowlA.forEach((b, k) => { b.visible = s.bowls[k] > 0.02; b.scale.setScalar(Math.max(0.001, easeOutBack(s.bowls[k]))); });
  O.meat.forEach((m, k) => { m.visible = s.meat[k] > 0.02; m.userData.y0 ??= m.position.y; m.position.y = m.userData.y0 + (1 - smooth(s.meat[k])) * 0.15; });
  O.water.visible = s.water > 0.02; O.water.position.y = 0.025 + 0.033 * smooth(s.water);
  // Hängematten
  O.hams.forEach((h, k) => { h.visible = s.hams[k] > 0.02; h.scale.setScalar(Math.max(0.001, easeOutBack(s.hams[k]))); });
  // Bällebad
  O.pit.visible = s.pit > 0.02; O.pitFloor.scale.set(Math.max(0.001, easeOutBack(s.pit)), 1, Math.max(0.001, easeOutBack(s.pit)));
  O.pitWalls.forEach((m, k) => { m.visible = s.pitW[k] > 0.02; m.scale.y = Math.max(0.001, smooth(s.pitW[k])); });
  const bt = toNew(s.time) - toNew(66.1), inPit = s.time >= 67.534;
  O.balls.forEach((m, k) => { const u = bt - m.userData.d; m.visible = u > 0; if (!m.visible) return; const [x, y, z] = m.userData.p; const fall = Math.min(1, u / 0.35);
    const yy = fall < 1 ? 0.6 - (0.6 - y) * fall * fall : y + (inPit ? Math.abs(Math.sin(s.tf * 6 + k)) * 0.012 : 0); m.position.set(x, yy, z); });
  // Bartagamen-Lampe flackert leicht
  O.btLampM.color.setRGB(1, 0.82 + 0.03 * Math.sin(tf * 11), 0.48);
}
// Gecko im Intro/Übergang (Schnitt-Zeit tc, Weltkoordinaten): hebt den Kopf im Karton, wird herausgehoben, fällt auf den Boden
function leoIntro(tc) {
  const rise = easeOutBack(clamp01((tc - C.BURST - 0.02) / 0.4));
  let y = 0, look = Math.sin(tc * 2.2) * 0.4 * clamp01((tc - C.BURST - 0.4) * 2), up = 0;
  if (tc < C.LIFT[0]) { y = 0.02 + 0.16 * rise; up = 0.5; }
  else if (tc < C.DROP[0]) { const u = smooth(U(tc, C.LIFT[0], C.LIFT[1])); y = 0.18 + u * 0.12; look = 0; up = 0.5 - u * 0.3; }
  else { const u = U(tc, C.DROP[0], C.DROP[1]); y = 0.3 * (1 - u * u); up = 0.2 * (1 - u); }
  if (tc >= C.DROP[1]) { const v = tc - C.DROP[1]; y = 0; up = 0; look = Math.sin(v * 2.5) * 0.4 * clamp01(v * 2); }
  const sq = tc >= C.DROP[1] ? Math.exp(-(tc - C.DROP[1]) * 12) * Math.sin((tc - C.DROP[1]) * 30) : 0;
  poseLeo(O.leo, { x: S0.x, y: y - Math.max(0, sq) * 0.004, z: S0.z, rot: IA, tf: tc, look, lookUp: up, show: tc >= C.BURST ? 1 : 0, blink: 0 }); O.leo.scale.setScalar(LS);
  O.leoShed.forEach(m => m.visible = false);
}
function poseLeoM(c) { poseLeo(O.leo, c); O.leo.scale.setScalar(LS);
  const sh = c.shiver || 0; if (sh > 0.01) { O.leo.position.x += Math.sin(c.tf * 71) * 0.0016 * sh; O.leo.position.z += Math.sin(c.tf * 63 + 1) * 0.0012 * sh; }
  O.leoShed.forEach(m => m.visible = (c.shed || 0) > 0.5); }
function poseChinM(c) { const dc = Math.hypot(...camera.position.toArray().map((q, i) => q - [c.x, c.y, c.z][i]));
  poseChin(O.chin, c, dc / CHS); O.chin.scale.setScalar(CHS); }
function applyIntro(tc) {
  const burst = C.BURST, roll = U(tc, ROLL_C[0], burst);
  // Karton: ploppt mit Rauch auf, fällt 5 cm, rappelt + bläht sich, Deckel fliegt
  const app = clamp01(tc / 0.18), dropY = tc < 0.18 ? 0.05 * (1 - smooth(app)) + 0.05 : Math.max(0, 0.05 - (tc - 0.18) * 0.6) * 0, land = tc - 0.26;
  IN.box.visible = tc < C.LIFT[1] - 0.02;
  const a = tc < burst ? Math.max(0.3 + 0.2 * clamp01(tc - 0.3), 0.5 + roll * 0.5) * (tc > 0.3 ? 1 : 0) : 0;
  const f1 = Math.sin(tc * 47), f2 = Math.sin(tc * 61 + 1), f3 = Math.sin(tc * 29 + 2);
  const sh = a * (tc < ROLL_C[0] ? Math.max(0, Math.sin(tc * 9)) ** 4 : 1);
  const swell = tc < burst ? (0.025 + 0.09 * roll * roll) * (0.6 + 0.4 * Math.sin(tc * 22)) * (tc > 0.3 ? 1 : 0) : 0;
  const popS = tc < 0.12 ? easeOutBack(tc / 0.12) : 1, squash = land > 0 && land < 0.2 ? Math.sin(land / 0.2 * PI) * 0.12 : 0;
  const gone = tc > C.LIFT[0] + 0.1 ? 1 - smooth(U(tc, C.LIFT[0] + 0.1, C.LIFT[1] + 0.1)) : 1;
  IN.box.position.set(f1 * 0.008 * sh, 0.016 + (tc < 0.26 ? 0.05 * (1 - smooth(U(tc, 0.12, 0.26))) : 0) + Math.max(0, f2) * 0.01 * sh, -0.35 + f3 * 0.004 * sh);
  IN.box.rotation.set(f2 * 0.04 * sh, 0, f1 * 0.05 * sh);
  IN.box.scale.set(popS * gone * (1 + squash * 0.6), popS * gone * (1 - squash), popS * gone * (1 + squash * 0.6));
  IN.body.scale.set(1 + swell, 1 + swell * 0.6, 1 + swell);
  if (tc < burst) { IN.lid.position.set(0, 0.23 + Math.max(0, Math.sin(tc * 31)) * 0.02 * sh + swell * 0.15, 0); IN.lid.rotation.set(f3 * 0.06 * sh, 0, f2 * 0.08 * sh); }
  else { const u = tc - burst; IN.lid.position.set(-0.35 * u, 0.23 + 3.2 * u - 2.5 * u * u, 0.35 * u); IN.lid.rotation.set(-5 * u, 0.6 * u, 7 * u); }
  IN.lid.visible = tc < burst + 0.9;
  const glow = tc < burst ? 0.15 * clamp01(tc - 0.5) + 0.85 * roll * roll : Math.max(0, 1 - (tc - burst) / 0.4);
  IN.holeM.color.set('#2a1a0e').lerp(new THREE.Color('#ffe9a0'), glow * (0.75 + 0.25 * Math.sin(tc * 40)));
  IN.seamM.opacity = tc < burst ? glow * 0.8 : 0;
  IN.smoke.forEach((m, k) => { const u = tc / 0.55; m.visible = u < 1; if (!m.visible) return; const r = m.userData.r * (0.5 + u * 1.2), a2 = m.userData.a; m.position.set(Math.cos(a2) * r, 0.05 + u * 0.12 + (k % 2) * 0.04, -0.35 + Math.sin(a2) * r * 0.7); m.scale.setScalar(0.05 + u * 0.06); m.material.opacity = 0.85 * (1 - u); });
  IN.rays.visible = tc >= burst && tc < C.SW[1]; IN.rayM.opacity = 0.9 * clamp01((tc - burst) / 0.15); IN.rays.rotation.z = tc * 0.6; IN.rays.scale.setScalar(0.6 + 0.4 * easeOutBack(clamp01((tc - burst) / 0.4)));
  IN.conf.forEach((m, k) => { const u = tc - burst - m.userData.d; m.visible = u > 0 && tc < C.SW[1]; if (!m.visible) return; const [vx, vy, vz] = m.userData.v, [ox, oy, oz] = m.userData.o; const drag = 1 - Math.exp(-u * 2.2);
    m.position.set(ox + vx * drag / 2.2, 0.27 + oy + vy * drag / 2.2 - 0.55 * u * u, -0.35 + oz + vz * drag / 2.2); const [a1, a2, a3] = m.userData.s; m.rotation.set(a1 * u + k, a2 * u, a3 * u); });
  IN.spark.forEach((m, k) => { const u = tc - burst - 0.2 - k * 0.05; m.visible = u > 0 && tc < C.SW[0]; if (!m.visible) return; const ph = (u * 1.3) % 1, a2 = k * 2.4; m.position.set(Math.cos(a2) * (0.22 + 0.05 * (k % 3)), 0.35 + Math.sin(a2) * 0.18, -0.25); m.scale.setScalar(Math.sin(ph * PI) * 1.2 + 0.001); m.rotation.y = u * 3; });
  IN.dust.forEach((m, k) => { const u = (tc - C.DROP[1]) / 0.5; m.visible = u > 0 && u < 1; if (!m.visible) return; const a2 = m.userData.a; m.position.set(S0.x + Math.cos(a2) * (0.03 + u * 0.06), 0.008 + u * 0.012, S0.z + Math.sin(a2) * (0.025 + u * 0.05)); m.scale.setScalar(0.006 + u * 0.006); m.material.opacity = 0.6 * (1 - u); });
  IN.flakes.forEach(m => { const d = m.userData, y = ((d.y0 - tc * d.v) % 2.2 + 2.2) % 2.2; m.position.set(d.x + Math.sin(tc * 1.3 + d.ph) * 0.04, y, d.z); });
  // Kulissen-Wechsel (Swoosh nach links)
  const sw = smooth(U(tc, C.SW[0], C.SW[1]));
  { const p0 = RO(0, 0.35); IS.position.set(p0[0] - sw * SHIFT * RIGHT[0], 0, p0[1] - sw * SHIFT * RIGHT[1]); } IS.visible = sw < 0.999;
  O.room.position.set((1 - sw) * SHIFT * RIGHT[0], 0, (1 - sw) * SHIFT * RIGHT[1]);
  FRAME_SKY = sw < 0.5 ? SKY_DUSK : SKY_ROOM;
  leoIntro(tc); O.ra.visible = O.rb.visible = false; O.igel.visible = false; poseSittich(O.sa, { ...window.__sa }); poseSittich(O.sb, { ...window.__sb });
  // Kamera
  const push = smooth(U(tc, 0, burst));
  // Offsets relativ zu S0 (dx, y, dz) in der gedrehten Intro-Ebene
  let co = [lerp(0.25, 0.08, push), lerp(0.95, 0.62, push), lerp(1.85, 0.95, push)], cy = lerp(0.2, 0.17, push);
  if (tc >= burst) { const b = smooth(U(tc, burst, burst + 0.5)); co = [lerp(0.08, 0.0, b), lerp(0.62, 0.58, b), lerp(0.95, 0.82, b)]; cy = lerp(0.17, 0.3, b); }
  if (tc >= C.LIFT[0]) { const b = smooth(U(tc, C.LIFT[0], C.MAIN)); co = [lerp(co[0], 0.2, b), lerp(co[1], 0.34, b), lerp(co[2], 0.78, b)]; cy = lerp(cy, 0.12, b); }
  const cxz = RO(co[0], co[2]); let cp = [cxz[0], co[1], cxz[1]], ct = [S0.x, cy, S0.z];
  const cs = sh * 0.004 + (tc >= burst && tc < burst + 0.25 ? (1 - (tc - burst) / 0.25) * 0.02 : 0);
  return { pos: [cp[0] + Math.sin(tc * 53) * cs, cp[1] + Math.sin(tc * 41) * cs, cp[2]], target: ct, fov: 40, dist: 1.0, dusk: 1 - sw };
}
function applyOutro(tc) {
  const ringOn = RINGS.find(([a, b]) => tc >= a && tc < b) ? 1 : 0, r = ringOn * (0.6 + 0.4 * Math.abs(Math.sin(tc * 6)));
  OU.phone.position.set(Math.sin(tc * 90) * 0.004 * r, Math.abs(Math.sin(tc * 70)) * 0.004 * r, -0.3 + Math.sin(tc * 77) * 0.003 * r); OU.phone.rotation.set(0, Math.sin(tc * 83) * 0.03 * r, Math.sin(tc * 97) * 0.025 * r);
  const pk = smooth(U(tc, PICK, PICK + 0.4));
  OU.hand.position.set(-pk * 0.5, 0.172 + Math.abs(Math.sin(tc * 55)) * 0.012 * r + pk * 0.85, -0.04 - pk * 0.35); OU.hand.rotation.set(-pk * 0.4, 0, Math.sin(tc * 60) * 0.05 * r - pk * 0.9);
  OS.updateMatrixWorld(true);
  const a = new THREE.Vector3(-0.13, 0.04, -0.09).applyMatrix4(OU.phone.matrixWorld), b = new THREE.Vector3(-0.115, -0.02, 0).applyMatrix4(OU.handIn.matrixWorld);
  OU.cord.geometry.dispose(); OU.cord.geometry = cordGeo([a.x, a.y, a.z], [b.x, b.y, b.z]);
  const bk = easeOutBack(clamp01((tc - BUB) / 0.4));
  OU.bub.visible = tc >= BUB; OU.bub.scale.setScalar(Math.max(0.001, bk)); OU.bub.position.set(0.02 - (1 - bk) * 0.2, 0.52 + (1 - bk) * 0.15, -0.35);
  const pa = easeOutBack(clamp01((tc - OPT_A + 0.05) / 0.35)), pb = easeOutBack(clamp01((tc - OPT_B + 0.05) / 0.35));
  OU.sWrap.visible = pa > 0.01; OU.sWrap.scale.setScalar(CAT_S * Math.max(0.001, pa)); { const up = UD(tc, OPT_A, OPT_A + 0.15, OPT_A + 0.7, OPT_A + 0.9); poseCat(OU.cat, { x: 0, y: 0, z: 0, rot: 0, tf: tc, sit: 1, look: Math.sin(tc * 1.3) * 0.3 * (1 - up), head: -0.15 * up, tailUp: 0.5 + 0.4 * up, eyes: Math.sin(tc * 1.6) > 0.985 ? 1 : 0, earsBack: 0 }); }
  OU.cWrap.visible = pb > 0.01; OU.cWrap.scale.setScalar(MOUSE_S * Math.max(0.001, pb)); { const up = UD(tc, OPT_B, OPT_B + 0.15, OPT_B + 0.7, OPT_B + 0.9); poseMouse(OU.mouse, { x: 0, y: 0, z: 0, rot: 0, tf: tc, sniff: 1, rear: 0.8 * up, look: Math.sin(tc * 1.5) * 0.35 * (1 - up), groom: up > 0.5 ? 0.6 : 0, seed: 0.9 }); }
  const zo = smooth(U(tc, PICK - 0.1, BUB + 0.45));
  const cp = [lerp(0.1, 0.0, zo) + Math.sin(tc * 0.7) * 0.01, lerp(0.42, 0.55, zo), lerp(0.62, 1.25, zo)], ct = [0, lerp(0.1, 0.36, zo), lerp(-0.3, -0.33, zo)];
  const cs = r * 0.0025;
  return { pos: [cp[0] + Math.sin(tc * 50) * cs, cp[1] + Math.sin(tc * 43) * cs - 100, cp[2]], target: [ct[0], ct[1] - 100, ct[2]], fov: 42, dist: 1.0 };
}
// ---------- Kornnatter-Terrarium + Futterstation (lokale Koordinaten in O.terra) ----------
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const sy = (m, k) => { m.visible = k > 0.02; m.userData.sy0 ??= m.scale.y; m.scale.y = Math.max(0.001, smooth(k)) * m.userData.sy0; };
const popS = (m, k) => { m.visible = k > 0.02; m.userData.s0 ??= m.scale.clone(); const c = pop(k); m.scale.set(m.userData.s0.x * c, m.userData.s0.y * c, m.userData.s0.z * c); };
const DOORS0 = O.doors.map(d => d.position.z), VINE0 = O.vines.map(v => v.scale.clone());
const FRZ0 = [(FRZ.x0 + FRZ.x1) / 2, (FRZ.z0 + FRZ.z1) / 2], BOWLW = [0, 0, 0];
// Folge 3: Schlangenhaus komplett fertig (alle Bau-Werte = 1), Gefrierschrank zu, keine Frostmaus
const TF1 = { frz: 1, tray: 1, bowl: 1, frzDoor: 0, mistT: -1, fm: null, tw: null, steamK: 0, cabB: 1, cabS: [1, 1], cabBk: 1, cabT: 1, cabD: [1, 1], tF: 1, tBk: 1, tS: [1, 1], tT: 1, tFr: 1, gl: [1, 1], slock: 1, therm: [1, 1], soil: 0.07, caveW: [1, 1, 1], caveC: 1, lamp: 1, bulb: 1, br: [1, 1, 1, 1], vine: () => 1, plants: [1, 1, 1, 1], mo: 1, moss: 1, moLid: 1, shed: 0 };
function applyTerra(s) {
  const tf = s.tf;
  // Futterstation
  popS(O.frz, s.frz); popS(O.tray, s.tray); popS(O.bowl, s.bowl);
  O.frzDoor.rotation.y = smooth(s.frzDoor) * 1.65;
  O.mist.forEach((m, k) => { if (s.mistT < 0) { m.visible = false; return; } const ph = (s.mistT * 2.2 + k / 9) % 1; m.visible = true;
    m.position.set(FRZ0[0] + 0.18 + ph * 0.35, 0.15 + (k % 4) * 0.15 - ph * 0.12, FRZ0[1] + Math.sin(k * 2.3) * 0.16); m.scale.setScalar(0.6 + ph * 1.4); m.material.opacity = 0.42 * (1 - ph) * Math.min(1, s.mistT * 6) * (1 - Math.max(0, (s.mistT - 0.8) * 5)); });
  if (s.fm) { O.fmouse.visible = true; O.fmouse.position.set(...s.fm.p); O.fmouse.rotation.set(s.fm.hang ? -0.9 : 0, s.fm.rot, 0); const fz = O.fmouse.userData; fz.frost.material.opacity = 0.6 * s.fm.frost; fz.frost.visible = s.fm.frost > 0.02;
    fz.fur.color.setRGB(lerp(0.96, 0.85, s.fm.frost), lerp(0.88, 0.84, s.fm.frost), lerp(0.86, 0.86, s.fm.frost)); } else O.fmouse.visible = false;

  if (s.tw) { O.tweez.visible = true; O.tweez.position.set(...s.tw.tip); O.tweez.rotation.set(-1.0, 0.9, 0); } else O.tweez.visible = false;
  O.steam.forEach((m, k) => { const ph = (tf * 0.45 + k / 6) % 1; m.visible = s.steamK > 0.02; m.position.set(BOWLW[0] + Math.sin(k * 2.1 + tf) * 0.03, 0.09 + ph * 0.22, BOWLW[2] + Math.cos(k * 1.7) * 0.03); m.scale.setScalar(0.5 + ph * 1.2); m.material.opacity = 0.35 * s.steamK * (1 - ph); });
  // Unterschrank
  { const c = O.cab; c.base.visible = s.cabB > 0.02; c.base.scale.set(pop(s.cabB), 1, pop(s.cabB)); c.sides.forEach((m, k) => sy(m, s.cabS[k])); sy(c.back, s.cabBk);
    c.top.visible = s.cabT > 0.02; c.top.position.y = TER.cab - 0.02 + (1 - smooth(s.cabT)) * 0.35;
    c.doors.forEach((d, k) => { d.visible = s.cabD[k] > 0.02; d.scale.setScalar(pop(s.cabD[k])); }); }
  // Terrarium
  O.tFloor.visible = s.tF > 0.02; O.tFloor.scale.set(pop(s.tF), 1, pop(s.tF)); sy(O.tBack, s.tBk); O.tRock.visible = s.tBk > 0.95; O.tSides.forEach((m, k) => sy(m, s.tS[k]));
  O.tTop.visible = s.tT > 0.02; O.tTop.position.y = TY - 0.01 + TER.h + (1 - smooth(s.tT)) * 0.4; O.tFront.forEach(m => popS(m, s.tFr));
  O.doors.forEach((d, k) => { d.visible = s.gl[k] > 0.02; d.position.z = DOORS0[k] + (k ? 1 : -1) * (1 - smooth(s.gl[k])) * 0.7; });
  popS(O.tLock, s.slock); O.therm.forEach((m, k) => popS(m, s.therm[k]));
  O.soil.visible = s.soil > 0.002; O.soil.scale.y = Math.max(0.001, s.soil);
  const sh = s.soil;
  O.caveW.position.y = TY + sh; O.caveWp.forEach((m, k) => { m.visible = s.caveW[k] > 0.02; if (k < 2) m.scale.y = Math.max(0.001, smooth(s.caveW[k])); else m.position.y = 0.08 + (1 - smooth(s.caveW[k])) * 0.3; });
  O.caveC.position.y = TY + sh; O.caveC.visible = s.caveC > 0.02; O.caveC.scale.setScalar(pop(s.caveC));
  O.sunStone.position.y = TY + sh; O.sunStone.visible = s.tF > 0.5;
  // Lampe
  O.lamp.visible = s.lamp > 0.02; O.lamp.scale.setScalar(pop(s.lamp));
  O.bulbM.emissiveIntensity = 0.95 * s.bulb; O.glow.material.opacity = 0.13 * s.bulb; O.glow.visible = s.bulb > 0.02; O.spot.intensity = 2.2 * s.bulb;
  // Äste, Ranken, Pflanzen
  O.branches.forEach((g, k) => { const u = s.br[k]; g.visible = u > 0.01; g.scale.set(1, Math.max(0.001, smooth(u)), 1); });
  O.vines.forEach((v, k) => { const u = s.vine(v.userData.u); v.visible = u > 0.02; const c = pop(u); v.scale.set(VINE0[k].x * c, VINE0[k].y * c, VINE0[k].z * c); });
  O.plants.forEach((g, k) => popS(g, s.plants[k]));
  // Häutungsbox
  O.moult.visible = s.mo > 0.02; O.moult.scale.set(1, Math.max(0.001, pop(s.mo)), 1);
  O.moss.scale.y = Math.max(0.001, 0.07 * smooth(s.moss)); O.moss.visible = s.moss > 0.02; O.mossBits.forEach((m, k) => { m.visible = s.moss > 0.3 + k * 0.06; m.position.y = 0.06 * smooth(s.moss) + 0.004; });
  O.moultLid.visible = s.moLid > 0.02; O.moultLid.position.y = 0.09 + (1 - smooth(s.moLid)) * 0.2;
  O.shed.visible = !!s.shed;
  O.bath.visible = false; O.bathW.visible = false;
}
// ---------- Voliere (Raum-Koordinaten) ----------
const VO0 = {};
const VF = { vBase: 1, vTray: 1, vPosts: [1, 1, 1, 1], vWalls: [1, 1, 1, 1], vRoof: 1, vDoor: 1, vDoorOpen: 0, vPerch: 0, vFine: 1, vLock: 1, cage: 0, br: [1, 1, 1], bathOn: false, bath: { tub: 0, water: 0, walls: [0, 0, 0], roof: 0 }, drops: -1, huskT: -1, huskEat: 0, huskOut: false, huskIn: -1, fh: { base: 1, walls: [1, 1, 1, 1], roof: 1 }, sprout: 1, rollBox: 1, cloth: 0 };
function applyVoliere(s) {
  const vo = O.vo, tf = s.tf;
  vo.base.visible = s.vBase > 0.02; vo.base.scale.set(pop(s.vBase), Math.max(0.001, smooth(s.vBase)), pop(s.vBase));
  vo.tray.visible = s.vTray > 0.02; vo.tray.position.y = V.yb + (1 - smooth(s.vTray)) * 0.4; vo.tray.scale.set(pop(s.vTray), 1, pop(s.vTray));
  vo.posts.forEach((m, k) => sy(m, s.vPosts[k])); vo.walls.forEach((m, k) => sy(m, s.vWalls[k]));
  vo.roof.visible = s.vRoof > 0.02; vo.roof.position.y = V.y1 + (1 - smooth(s.vRoof)) * 0.45;
  vo.door.visible = s.vDoor > 0.02; vo.door.scale.y = Math.max(0.001, smooth(s.vDoor)); vo.door.rotation.y = -smooth(s.vDoorOpen) * 1.9;
  vo.fine.forEach(m => { m.visible = s.vFine > 0.01; m.scale.y = Math.max(0.001, smooth(s.vFine)); }); vo.fineTop.forEach(m => { m.visible = s.vFine > 0.99; }); vo.doorFine.visible = s.vFine > 0.99;
  vo.lock.visible = s.vLock > 0.02; vo.lock.scale.setScalar(pop(s.vLock)); vo.lock.children[1].position.y = s.vLock > 0.95 ? 0 : 0.012; vo.lock.visible = vo.lock.visible && s.vDoorOpen < 0.05;
  vo.latch.visible = s.vDoor > 0.9 && s.vDoorOpen < 0.05;
  vo.perch.forEach(m => { m.visible = s.vPerch > 0.02; m.scale.set(1, Math.max(0.001, s.vPerch), 1); });
  vo.branches.forEach((g, k) => { const u = s.br[k]; g.visible = u > 0.01; g.userData.inner.scale.set(Math.max(0.001, 0.4 + 0.6 * smooth(u)), Math.max(0.001, 0.4 + 0.6 * smooth(u)), Math.max(0.001, smooth(u))); });
  // Körnerschalen: fliegen aus dem Napf durch die Stäbe auf den Boden, Frettchen frisst sie
  vo.husks.forEach((m, k) => { const d = m.userData; let vis = false;
    if (s.huskT >= 0 && s.huskOut) { const u = s.huskT - d.d * 2.6; if (u > 0) { vis = true; const fl = Math.min(1, u / 0.55), [lx, lz] = d.land;
        const fz = Math.sqrt(fl), x = lerp(BOWL.x, lx, fz), z = lerp(BOWL.z - 0.03, lz, fz), y = fl < 1 ? lerp(V.y0 + 0.05, 0.004, fl * fl) + Math.sin(fl * PI) * 0.12 * d.up : 0.004;
        m.position.set(x, y, z); m.rotation.set(u * 9, u * 7, 0); if (fl >= 1) m.rotation.set(0, k, 0);
        if (s.huskEat > (k / vo.husks.length) * 0.9) vis = false; } }
    if (s.huskIn >= 0 && k < 10) { const u = (s.huskIn * 1.4 + k * 0.23) % 1.4; vis = u < 1; const a = k * 2.3, r = 0.04 + 0.05 * u;
      m.position.set(BOWL.x + Math.cos(a) * r, V.y0 + 0.05 + Math.sin(u * PI) * 0.09, BOWL.z + Math.sin(a) * r * 0.8); m.rotation.set(u * 8, k, 0); }
    m.visible = vis; });
  // Futterhaus
  { const f = s.fh; vo.fhBase.visible = f.base > 0.02; vo.fhBase.scale.set(pop(f.base), 1, pop(f.base));
    vo.fhWalls.forEach((g, k) => { g.visible = f.walls[k] > 0.02; g.scale.y = Math.max(0.001, smooth(f.walls[k])); });
    vo.fhRoof.visible = f.roof > 0.02; vo.fhRoof.position.y = 0.22 + (1 - smooth(f.roof)) * 0.3;
    vo.bowl.position.y = V.y0 + 0.02 * smooth(f.base); }
  vo.bowl.visible = s.vRoof > 0.5;
  vo.sprout.visible = s.sprout > 0.02; vo.sprout.scale.setScalar(pop(s.sprout));
  // Badehaus
  { const b = s.bath; vo.bath.visible = b.tub > 0.02 && s.bathOn; vo.bathTub.scale.set(pop(b.tub), 1, pop(b.tub)); vo.bathW.visible = b.water > 0.02; vo.bathW.scale.y = Math.max(0.001, smooth(b.water));
    vo.bathWalls.forEach((g, k) => { g.visible = b.walls[k] > 0.02; g.scale.y = Math.max(0.001, smooth(b.walls[k])); }); vo.bathRoof.visible = b.roof > 0.02; vo.bathRoof.position.y = 0.035 + BATH.h + (1 - smooth(b.roof)) * 0.25; }
  vo.drops.forEach((m, k) => { if (s.drops < 0) { m.visible = false; return; } const ph = (s.drops * 1.7 + k / 18) % 1, a = k * 2.4; m.visible = ph < 0.9;
    const c = s.can; const vx = Math.cos(a) * 0.5, vz = Math.sin(a) * 0.35; let x = c.x + vx * ph * 0.35, z = c.z + vz * ph * 0.35, y = BATH.y + 0.05 + ph * 0.25 - ph * ph * 0.35;
    x = Math.max(BATH.x - BATH.w / 2 + 0.01, Math.min(BATH.x + BATH.w / 2 - 0.01, x)); z = Math.max(BATH.z - BATH.d / 2 + 0.01, Math.min(BATH.z + BATH.d / 2 + 0.05, z)); m.position.set(x, Math.max(BATH.y + 0.03, y), z); });
  // Rollo
  vo.rollBox.visible = s.rollBox > 0.02; vo.rollBox.scale.setScalar(pop(s.rollBox));
  vo.cloth.forEach(m => { m.visible = s.cloth > 0.01; m.scale.y = Math.max(0.001, s.cloth); }); vo.clothTop.visible = s.cloth > 0.01; vo.clothTop.scale.z = Math.max(0.001, Math.min(1, s.cloth * 4));
  // kleiner Käfig
  O.cage.visible = s.cage > 0.02; O.cage.scale.setScalar(pop(s.cage));
}
// ---------- Gehege (Raum-Koordinaten) ----------
function applyGehege(s, intro, outro) {
  const K = O.kg, tf = s.tf, fin = true;
  const v = (x) => fin ? 1 : (x ?? 0);
  K.floor.visible = v(s.kFloor) > 0.02; K.floor.scale.set(pop(v(s.kFloor)), 1, pop(v(s.kFloor)));
  K.posts.forEach((m, k) => sy(m, v(s.kPosts?.[k])));
  K.walls.forEach((g, k) => sy(g, v(s.kWalls?.[k])));
  { const kd = v(s.kDoor); K.door.visible = kd > 0.02; K.door.scale.y = Math.max(0.001, smooth(kd)); }
  K.etaLegs.forEach(m => sy(m, v(s.kEtaL))); { const e = v(s.kEta); K.eta.visible = e > 0.02; K.eta.position.y = KG.fy + ETA.h + (1 - smooth(e)) * 0.4; }
  { const rp = v(s.kRamp); K.ramp.visible = rp > 0.02; K.rampIn.scale.set(Math.max(0.001, smooth(rp)), 1, 1); }
  popS(K.water, v(s.kWater));
  { const l = v(s.kLid); K.lid.visible = l > 0.02; K.lid.position.y = KG.fy + KG.wh + 0.012 + (1 - smooth(l)) * 0.6; }
  { const lk = v(s.kLock); K.lock.visible = lk > 0.02; K.lock.scale.setScalar(1.3 * pop(lk)); K.lock.children[1].position.y = lk > 0.95 ? 0 : 0.012; K.latch.visible = v(s.kDoor) > 0.9; }
  // Heuraufe
  { const h = fin ? { back: 1, sides: [1, 1], bars: 1, roof: 1, fill: 1 } : s.hay || { back: 0, sides: [0, 0], bars: 0, roof: 0, fill: 0 };
    sy(K.hay.back, h.back); K.hay.sides.forEach((g, k) => sy(g, h.sides[k])); sy(K.hay.bars, h.bars);
    K.hay.roof.visible = h.roof > 0.02; K.hay.roof.position.y = KG.fy + 0.12 + 0.24 + (1 - smooth(h.roof)) * 0.3;
    K.hay.fill.visible = h.fill > 0.02; K.hay.fill.scale.set(1, Math.max(0.001, h.fill), 1);
    K.hayDrop.forEach((m, k) => { const d = m.userData, u = (s.hayT ?? -1) - d.d; m.visible = !fin && (s.hayT ?? -1) >= 0 && u > 0 && u < 0.5; if (!m.visible) return; const f = u / 0.5;
      m.position.set(HAY.x + d.dx, KG.fy + 0.6 - f * f * 0.42, KG.z0 + 0.02 + d.dz); m.rotation.set(d.s + u * 6, d.s, u * 4); }); }
  // Einstreu-Späne beim Buddeln (am Boden) und Erdkrümel in der Buddelkiste
  const spray = (arr, T0, src, yb) => arr.forEach((m, k) => { const d = m.userData; if (fin || T0 < 0) { m.visible = false; return; } const ph = (T0 * 1.6 + d.d) % 1; m.visible = true;
    const back = (s.kan?.rot ?? 0) + PI, a = back + d.a * 0.6, r = ph * 0.22 * d.v;
    m.position.set(src[0] + Math.sin(a) * r, yb + Math.sin(ph * PI) * 0.1 * d.v + 0.004, src[2] + Math.cos(a) * r); m.rotation.set(d.s + ph * 8, d.s * 2, ph * 5); });
  { const c = s.kan || { x: 0, y: 0, z: 0, rot: 0 }; const src = [c.x + Math.sin(c.rot) * 0.06, 0, c.z + Math.cos(c.rot) * 0.06];
    spray(K.chips, s.chipT ?? -1, src, KG.fy + 0.008); spray(K.crumbs, s.crumbT ?? -1, src, KG.fy + 0.12); }
  // Buddelkiste
  { const d = fin ? { base: 1, walls: [1, 1, 1, 1], soil: 1 } : s.dig || { base: 0, walls: [0, 0, 0, 0], soil: 0 };
    K.dig.base.visible = d.base > 0.02; K.dig.base.scale.set(pop(d.base), 1, pop(d.base)); K.dig.walls.forEach((g, k) => sy(g, d.walls[k]));
    K.dig.soil.visible = d.soil > 0.01; K.dig.soil.scale.y = Math.max(0.001, 0.1 * smooth(d.soil)); K.dig.mound.visible = d.soil > 0.9; }
  // Versteck
  { const h = fin ? { floor: 1, walls: [1, 1, 1, 1], roof: 1 } : s.hide || { floor: 0, walls: [0, 0, 0, 0], roof: 0 };
    K.hide.floor.visible = h.floor > 0.02; K.hide.floor.scale.set(pop(h.floor), 1, pop(h.floor)); K.hide.walls.forEach((g, k) => sy(g, h.walls[k]));
    K.hide.roof.visible = h.roof > 0.02; K.hide.roof.position.y = KG.fy + 0.002 + HIDE.h + (1 - smooth(h.roof)) * 0.35; }
  // Kühlplatte + Frost-Glitzer
  { const c = v(s.cool); K.cool.visible = c > 0.02; K.cool.position.y = KG.fy + 0.002 + (1 - smooth(c)) * 0.35;
    K.frost.forEach((m, k) => { const T0 = fin ? -1 : (s.frostT ?? -1); if (T0 < 0) { m.visible = false; return; } const ph = (T0 * 0.9 + k / 10) % 1; m.visible = T0 > 0.3;
      m.position.set(COOL.x + Math.sin(k * 2.4) * COOL.w * 0.42, KG.fy + COOL.t + 0.01 + ph * 0.09, COOL.z + Math.cos(k * 1.7) * COOL.d * 0.42); m.scale.setScalar(Math.sin(ph * PI) * 1.1 + 0.001); m.rotation.y = ph * 4; }); }
  // kleiner Käfig
  K.cage.visible = !fin && (s.cage ?? 0) > 0.02; K.cage.scale.setScalar(pop(s.cage ?? 0));
  // Wärmelampe der Bartagame (heller beim Hitze-Abschnitt)
  const ht = fin ? 0 : (s.heat || 0); O.btSpot.intensity = 0.6 + 1.4 * ht; if (O.btCone) O.btCone.material.opacity = 0.14 + 0.16 * ht;
}

// ---------- Degu: Glasgehege (Raum-Koordinaten) ----------
const DS = 1.0;
const CAR = group(O.room); { add(CAR, new THREE.ConeGeometry(0.016, 0.11, 14).rotateX(PI / 2), mat('#f08a2a'), [0, 0, 0], [0, 0, 0], 1, { group: 'carrot' });
  for (let k = 0; k < 3; k++) add(CAR, new THREE.ConeGeometry(0.006, 0.05, 6).translate(0, 0.025, 0), mat(['#5f9a3a', '#78b04a', '#4f8a32'][k]), [0, 0, -0.055], [-1.3 + k * 0.25, 0, (k - 1) * 0.4], 1, { group: 'carrotL', cast: false }); }
const APL = group(O.room); { add(APL, new THREE.SphereGeometry(0.03, 20, 14), mat('#d8423a'), [0, 0.028, 0], [0, 0, 0], [1, 0.9, 1], { group: 'apple' });
  add(APL, new THREE.CylinderGeometry(0.0025, 0.002, 0.018, 6), mat('#6b4a2a'), [0, 0.06, 0], [0.2, 0, 0.15], 1, { group: 'appleS', cast: false });
  add(APL, new THREE.CircleGeometry(0.019, 18), mat('#f6ecc8'), [0.0, 0.03, 0.0285], [0, 0, 0], 1, { group: 'appleB', cast: false, noPass: true });
  add(APL, new THREE.ConeGeometry(0.006, 0.022, 5).rotateZ(PI / 2), mat('#5f9a3a'), [0.01, 0.062, 0], [0, 0, 0.3], 1, { group: 'appleL', cast: false }); }
function placeApple(c) { APL.visible = (c.apple || 0) > 0.5; if (!APL.visible) return; const h = kanHead(c), a = c.rot;
  APL.position.set(h[0] + Math.sin(a) * 0.09, KG.fy + 0.002, h[2] + Math.cos(a) * 0.09); APL.rotation.set(0, a + PI, 0); }
function placeCarrot(c) { placeApple(c); CAR.visible = (c.carrot || 0) > 0.5; if (!CAR.visible) return; const h = kanHead(c), tf = c.tf;
  // Möhre liegt vor dem Kaninchen auf dem Boden, Spitze zum Maul, wird kürzer
  const a = c.rot; CAR.position.set(h[0] + Math.sin(a) * 0.1, h[1] - 0.045, h[2] + Math.cos(a) * 0.1); CAR.rotation.set(0.15, a + PI, 0); }
const DEGM = []; O.degu.traverse(o => { if (o.isMesh && o.material && o.material.map && o.userData.lineGroup === 'degu') DEGM.push(o.material); }); const DEGM_U = [...new Set(DEGM)];
function applyGlas(s, outro) {
  const D = O.dg, g = s.dg, tf = s.tf;
  popS(D.cab, g.cab); D.cab.visible = g.cab > 0.02; D.cab.scale.set(1, Math.max(0.001, smooth(g.cab)), 1);
  D.floor.visible = g.floor > 0.02; D.floor.scale.set(pop(g.floor), 1, pop(g.floor));
  D.posts.forEach((m, k) => sy(m, g.posts[k])); D.walls.forEach((m, k) => sy(m, g.walls[k]));
  D.rail.visible = g.walls[3] > 0.9;
  D.doors.forEach((d2, k) => { const u = g.doors[k]; d2.visible = u > 0.02; d2.position.z = d2.userData.z0 + d2.userData.s * (1 - smooth(u)) * 0.5; d2.scale.y = Math.max(0.001, Math.min(1, u * 4)); });
  D.roof.visible = g.roof > 0.02; D.roof.position.y = DG.top + 0.004 + (1 - smooth(g.roof)) * 0.5;
  D.lock.visible = g.lock > 0.02; D.lock.scale.setScalar(1.2 * pop(g.lock)); D.lock.children[1].position.y = g.lock > 0.95 ? 0 : 0.012;
  // Erde steigt, Tunnel werden gegraben (Füllstücke verschwinden der Reihe nach)
  D.soil.visible = g.soil > 0.004; D.soil.scale.y = Math.max(0.001, g.soil);
  D.clip.constant = DG.fy + DG.soil * Math.max(0.001, g.soil) - 0.0005;
  D.fill.forEach((f, k) => { const th = (k + 0.6) / D.fill.length; f.visible = g.dig < th; });
  D.mounds.forEach((m, k) => { m.visible = g.dig > (k ? 0.97 : 0.02); });
  // Sandbad
  D.sand.visible = g.sand > 0.02; D.sand.scale.setScalar(pop(g.sand)); D.sandFill.visible = g.sandFill > 0.02; D.sandFill.scale.y = Math.max(0.001, 0.045 * smooth(g.sandFill));
  D.dust.forEach((m, k) => { if (g.sandT < 0) { m.visible = false; return; } const ph = (g.sandT * 1.1 + k / D.dust.length) % 1, a = k * 2.4; m.visible = true;
    m.position.set(SAND.x + Math.cos(a) * (0.03 + ph * 0.09), DG.sy + 0.06 + ph * 0.12, SAND.z + Math.sin(a) * (0.03 + ph * 0.09)); m.scale.setScalar(0.02 + ph * 0.04); m.material.opacity = 0.5 * Math.sin(ph * PI); });
  D.grains.forEach((m, k) => { if (g.sandT < 0) { m.visible = false; return; } const d = m.userData, ph = (g.sandT * 1.6 + d.d) % 1; m.visible = true;
    m.position.set(SAND.x + Math.cos(d.a) * (0.02 + ph * 0.1 * d.v), DG.sy + 0.07 + Math.sin(ph * PI) * 0.09 * d.v, SAND.z + Math.sin(d.a) * (0.02 + ph * 0.1 * d.v)); });
  // Raufe
  sy(D.raufe.frame, g.raufe); D.raufe.fill.visible = g.hay > 0.02; D.raufe.fill.scale.set(1, Math.max(0.001, g.hay), 1); D.herbs.forEach((h, k) => popS(h, g.herbs[k]));
  // Laufrad
  popS(D.wheel.stand, g.stand); popS(D.wheel.rot, g.wheel); D.wheel.spin.rotation.x = g.spin * 5.5;
  popS(D.bottle, g.bottle);
  // Holz- und Plastikhäuschen vom Anfang
  D.hut.visible = D.plast.visible = !!s.hut;
  D.bites.forEach((m, k) => { const u = g.bites[k]; m.visible = u > 0.02; m.scale.setScalar(Math.max(0.001, u)); }); D.pBite.visible = g.pBite > 0.02; D.pBite.scale.setScalar(Math.max(0.001, g.pBite));
  D.chips.forEach((m, k) => { const d = m.userData; if (g.chipT < 0 || !s.deg || ((k % 4 === 3) !== (g.pBite > 0) && k % 2)) { m.visible = false; return; } const ph = (g.chipT * 1.8 + d.d) % 1; m.visible = true; const c = s.deg, h = degHead(c);
    const a = c.rot + PI + d.a * 0.9, r = ph * 0.16 * d.v; m.position.set(h[0] + Math.sin(c.rot) * 0.03 + Math.sin(a) * r, Math.max(0.004, h[1] - 0.04 + Math.sin(ph * PI) * 0.07 * d.v - ph * 0.06), h[2] + Math.cos(c.rot) * 0.03 + Math.cos(a) * r); m.rotation.set(d.s + ph * 8, d.s * 2, ph * 5); });
  // Fell fettig (dunkler, speckig) bzw. nach dem Sandbad sauber
  const gr = outro ? 0 : g.grease; DEGM_U.forEach(m => m.color.setRGB(1 - 0.36 * gr, 1 - 0.4 * gr, 1 - 0.46 * gr));
}
// ---------- Hamster + Glasgehege (Raum-Koordinaten) ----------
function poseHam(c) { poseHamster(O.ham, { ...c, scale: c.scale || 1 });
  O.ham.rotation.x = 0; if (c.pitch) { O.ham.rotation.order = 'YXZ'; O.ham.rotation.x = -c.pitch; }
  if (c.jump > 0.02) O.ham.userData.body.position.y += Math.sin(Math.min(1, c.jump) * PI) * 0.01; }
const HGW0 = [];
function applyHamGlas(g, tf) {
  const D = O.hg;
  D.cab.visible = g.cab > 0.02; D.cab.scale.set(1, Math.max(0.001, smooth(g.cab)), 1);
  D.floor.visible = g.floor > 0.02; D.floor.scale.set(pop(g.floor), 1, pop(g.floor));
  D.posts.forEach((m, k) => sy(m, g.posts[k])); D.walls.forEach((m, k) => sy(m, g.walls[k]));
  D.rail.visible = g.walls[3] > 0.9;
  D.doors.forEach((d2, k) => { const u = g.doors[k]; d2.visible = u > 0.02; d2.position.z = d2.userData.z0 + d2.userData.s * (1 - smooth(u)) * 0.5; d2.scale.y = Math.max(0.001, Math.min(1, u * 4)); });
  D.roof.visible = g.roof > 0.02; D.roof.position.y = HG.top + 0.004 + (1 - smooth(g.roof)) * 0.5;
  D.lock.visible = g.lock > 0.02; D.lock.scale.setScalar(1.2 * pop(g.lock)); D.lock.children[1].position.y = g.lock > 0.95 ? 0 : 0.012;
  D.soil.visible = g.soil > 0.004; D.soil.scale.y = Math.max(0.001, g.soil);
  D.clip.constant = HG.fy + HG.soil * Math.max(0.001, g.soil) - 0.0005;
  D.fill.forEach((f, k) => { const th = (k + 0.6) / D.fill.length; f.visible = g.dig < th; });
  D.mounds.forEach((m, k) => { m.visible = g.dig > (k ? 0.97 : 0.02); });
  const sTop = HG.fy + HG.soil * g.soil;
  D.flakes.forEach((m, k) => { const d = m.userData; if (g.flakeT < 0) { m.visible = false; return; } const ph = (g.flakeT * 1.3 + d.d) % 1, y = HG.top + 0.05 - ph * (HG.top + 0.05 - sTop);
    m.visible = g.flakeT < 4 && y > sTop + 0.004; m.position.set(d.x + Math.sin(ph * 6 + d.s) * 0.01, y, d.z); m.rotation.set(d.s + ph * 7, d.s * 2, ph * 5); });
  popS(D.wheel.stand, g.stand); popS(D.wheel.rot, g.wheel); D.wheel.spin.rotation.x = -g.spin * 7.5;
  popS(D.wheel.bear, g.bear); popS(D.wheel.cork, g.corkW);
  popS(D.bowl, g.bowl); D.bowlFill.scale.y = Math.max(0.001, 0.014 * g.bowlFill);
  { const h = g.house, H = D.house; H.floor.visible = h.floor > 0.02; H.floor.scale.set(pop(h.floor), 1, pop(h.floor));
    H.walls.forEach((m, k) => sy(m, h.walls[k])); sy(H.div, h.div);
    H.roof.visible = h.roof > 0.02; H.roof.position.y = HG.sy + 0.01 + HHOUSE.h + (1 - smooth(h.roof)) * 0.3;
    popS(H.nest, h.nest); popS(H.seeds, h.seeds); popS(H.seeds2, h.seeds); }
  D.drops.forEach((m, k) => { const d = m.userData; if (g.dropT < 0 || !window.__hamC) { m.visible = false; return; } const ph = (g.dropT * 1.4 + d.d) % 1, c = window.__hamC, hh = hamHead(c);
    m.visible = g.dropT < 2.4; m.position.set(hh[0] + Math.cos(d.a) * 0.03 * ph * d.v, Math.max(HG.sy + 0.014, hh[1] - 0.02 - ph * ph * 0.06), hh[2] + Math.sin(d.a) * 0.03 * ph * d.v + 0.02); });
  popS(D.bottle, g.bottle);
  D.cork.forEach((m, k) => sy(m, g.corkWall[k]));
}
// ---------- Chinchilla-Kletterturm (Raum-Koordinaten) ----------
function applyChinTurm(g, tf) {
  const D = O.ct;
  D.ghost.visible = (g.ghost || 0) > 0.01; D.ghost.scale.y = Math.max(0.001, g.ghostH || 0); D.ghostM.opacity = 0.16 * Math.min(1, (g.ghost || 0) * 3); D.ghostL.opacity = 0.9 * Math.min(1, (g.ghost || 0) * 3);
  D.base.visible = g.base > 0.02; D.base.scale.set(pop(g.base), Math.max(0.001, smooth(g.base)), pop(g.base));
  D.posts.forEach((m, k) => sy(m, g.posts[k])); sy(D.back, g.back); D.grids.forEach((m, k) => sy(m, g.grids[k]));
  D.door.visible = g.door > 0.02; D.door.rotation.y = (1 - smooth(g.door)) * 1.6; D.door.scale.setScalar(Math.max(0.001, Math.min(1, g.door * 3)));
  D.roof.visible = g.roof > 0.02; D.roof.position.y = CT.top + 0.005 + (1 - smooth(g.roof)) * 0.5;
  D.shelves.forEach((m, k) => { const u = g.shelves[k]; m.visible = u > 0.02; m.position.x = m.userData.x0 + (1 - easeOutBack(u)) * 0.7; });
  D.gran.visible = g.gran > 0.02; D.gran.position.x = -2.62; D.gran.position.y = CT.fy + 0.003 + (1 - Math.min(1, g.gran * 1.15)) * 0.24; D.gran.scale.setScalar(Math.max(0.001, Math.min(1, g.gran * 3)));
  D.sandHouse.forEach((m, k) => { const u = g.sandHouse[k]; m.visible = u > 0.02;
    if (k === 0) m.scale.set(pop(u), 1, pop(u)); else if (k === 1) m.scale.set(1, Math.max(0.001, smooth(u)), 1); else m.position.y = m.userData.y0 + (1 - smooth(u)) * 0.25; });
  D.sand.visible = g.sand > 0.02 && g.sandHouse[0] > 0.5; D.sand.scale.y = Math.max(0.001, SANDH.sand * smooth(g.sand));
  D.dust.forEach(m => { const d = m.userData; if (g.dustT < 0) { m.visible = false; return; } const ph = (g.dustT * 0.9 * d.v + d.d) % 1;
    m.visible = true; m.position.set(SANDH.x + Math.cos(d.a + ph * 2) * (0.03 + ph * 0.1), SANDH.y + 0.06 + ph * (SANDH.h - 0.08) * (0.4 + 0.6 * d.h), SANDH.z + Math.sin(d.a + ph * 2) * (0.03 + ph * 0.08));
    m.scale.setScalar(0.012 + ph * 0.022); m.material.opacity = 0.55 * Math.sin(ph * PI) * Math.min(1, g.dustT * 3); });
  const T = g.tree; T.floor = T.floor ?? 1; D.tree.floor.visible = T.floor > 0.02; D.tree.floor.scale.set(pop(T.floor), 1, pop(T.floor));
  D.tree.walls.forEach((m, k) => { m.visible = T.walls[k] > 0.02; m.scale.y = Math.max(0.001, smooth(T.walls[k])); });
  D.tree.roof.visible = T.roof > 0.02; D.tree.roof.position.y = TREE_Y + (1 - smooth(T.roof)) * 0.3;
  D.thermFill.scale.y = Math.max(0.001, 0.17 * Math.min(1, Math.max(0, (g.therm - 10) / 20)));
}
const TREE_Y = O.ct.tree.roof.position.y;
// Futter der Gemüsebar: ploppt in der Luft auf, schwebt, fällt aufs Brett
function placeFood(s) { O.mg.gb.food.forEach((m, k) => { const p = s.foodPop ? s.foodPop[k] : 1, d = s.foodDrop ?? 1; m.userData.y0 ??= m.position.y; m.userData.r0 ??= m.rotation.y;
  m.visible = p > 0.02; if (!m.visible) return; const fl = 1 - d, c = Math.max(0.001, easeOutBack(p)) * (1 + 0.4 * fl); m.scale.setScalar(c);
  const bob = Math.sin((s.foodT || 0) * 3 + k) * 0.008 * fl; m.position.y = m.userData.y0 + fl * (0.16 + (k % 3) * 0.03) + bob; m.rotation.y = m.userData.r0 + fl * (s.foodT || 0) * 1.2; }); }
function apply(s) {
  window.__hamC = s.ham; window.__sa = s.sa; window.__sb = s.sb;
  const tc = s.tc;
  const intro = tc < C.MAIN, outro = s.time >= OUTRO_T;
  applyRoomAnimals(s); O.tubes[O.tubes.length - 1].j.visible = false;   // Röhren-Ende offen (Frettchen kommt heraus)
  let cam;
  if (intro) cam = applyIntro(tc);
  else { IS.visible = false; FX.visible = !outro && false; IN.dust.forEach(m => m.visible = false); IN.smoke.forEach(m => m.visible = false); O.room.position.set(0, 0, 0); FRAME_SKY = SKY_ROOM; IN.box.visible = false;
    if (!outro) { poseIgelHQ(O.igel, s.ig1); poseSittich(O.sa, s.sa); poseSittich(O.sb, s.sb); poseRat(O.ra, s.ra); poseRat(O.rb, s.rb); poseLeoM(s.leo); } else O.igel.visible = O.sa.visible = O.sb.visible = O.ra.visible = O.rb.visible = O.leo.visible = false; }
  O.dish.visible = !!s.dish && !outro;
  if (!outro) { poseGuineaHQ(O.pa, s.ga); poseGuineaHQ(O.pb, s.gb); } else { O.pa.visible = O.pb.visible = false; }
  if (!outro) poseChinM(s.chin); else O.chin.visible = false;
  if (!outro) poseHam(s.ham); else O.ham.visible = false;
  if (!outro) poseTurtle(O.turt, s.turt); else O.turt.visible = false;
  if (!outro) { poseDegu(O.degu, s.deg); O.degu.rotation.x = 0; O.degu.scale.setScalar(DS); } else O.degu.visible = false;
  if (!outro) { poseRabbitHQ(O.kan, s.kan); placeCarrot(s.kan); } else { O.kan.visible = false; CAR.visible = false; APL.visible = false; }
  if (!outro) poseCanary(O.canary, s.can); else O.canary.visible = false;
  if (!outro && s.sn) poseSnake(O.snake, s.sn); else O.snake.visible = false;
  if (!outro) { poseFerretHQ(O.fer, s.f); O.fer.scale.setScalar(FS); } else O.fer.visible = false;
  applyTerra({ ...TF1, tf: s.tf }); applyVoliere({ ...VF, tf: s.tf, can: s.can }); applyGehege(s, intro, outro); applyGlas(s, outro);
  applyTisch(O, window.TBV || s.tb, s.tf); applyHamGlas(window.HGV || s.hg, s.tf); applyChinTurm(CT_FERTIG, s.tf); applyMsGehege(O, window.MGV || s.mg); placeFood(s); applyIgGehege(O, window.IGV || s.ig, s.pr); applySittVol(O, window.SVV || s.sv, {}); applyRatTurm(O, RT_FERTIG, {}); applyGeckoTerra(O, window.GTV || s.gt, s.gtfx || { tf: s.tf });
  O.door.visible = true; O.door.scale.y = 1; O.door.rotation.y = (1 - smooth(s.door)) * 1.4;
  O.boltG.visible = s.bolt > 0.02; O.boltG.scale.setScalar(Math.max(0.001, easeOutBack(s.bolt))); O.boltPin.position.z = -0.008 - 0.035 * smooth(clamp01((s.bolt - 0.8) * 5));
  if (intro) FX.visible = true;
  if (outro) cam = applyOutro(tc); else if (!intro) cam = s.cam;
  if (window.CAMOV) cam = { dist: 2, ...window.CAMOV };
  OS.visible = outro;
  O.room.visible = !outro;
  // Licht
  const ct = cam.target, half = outro ? 1.5 : (cam.dist > 3 ? 6 : 3.5);
  sunAt(ct, half);
  const dusk = intro ? cam.dusk : 0;
  O.sun.intensity = (outro ? 0.26 : lerp(0.5, 0.22, dusk)) * PI; O.sun.color.set(dusk > 0.5 || outro ? '#ffd9a8' : '#ffd29a');
  O.amb.intensity = (outro ? 0.58 : lerp(0.7, 0.62, dusk)) * PI;
  const Gr = E.post.uniforms.grade.value, GA = E.post.uniforms.gradeAdd.value;
  if (outro) { Gr.set(0.95, 0.93, 1.0); GA.set(0.01, 0.0, 0.02); }
  else if (intro && dusk > 0.5) { const roll = U(tc, ROLL_C[0], C.BURST), fl = tc >= C.BURST ? Math.max(0, 1 - (tc - C.BURST) / 0.25) : 0; Gr.set(0.92 + 0.1 * roll, 0.9 + 0.08 * roll, 0.98); GA.set(0.02 + fl * 0.8, 0.01 + fl * 0.8, 0.02 + fl * 0.75); }
  else { const dk = s.dusk || 0, inV = (cam.inV || cam.inS) ? 1 : 0, nt = (s.night || 0) * (s.nightAll ? 1 : inV);
    Gr.set(lerp(1.03, 0.78, dk) - 0.3 * nt, lerp(1.0, 0.8, dk) - 0.28 * nt, lerp(0.95, 1.0, dk) - 0.14 * nt); GA.set(lerp(0.015, 0.0, dk), lerp(0.008, 0.0, dk), lerp(0.0, 0.035, dk) + 0.01 * nt);
    O.amb.intensity = lerp(0.7, 0.55, dk) * PI; O.sun.intensity = lerp(0.5, 0.3, dk) * PI;
    O.btLampM.emissiveIntensity = 1 + dk * 0.6; O.sunPatchM.opacity = 0.26 * (1 - dk);
    const ht = s.heat || 0; if (ht > 0) { Gr.set(Gr.x + 0.04 * ht, Gr.y - 0.01 * ht, Gr.z - 0.08 * ht); GA.set(GA.x + 0.03 * ht, GA.y + 0.008 * ht, GA.z); } }        // warmes Licht; abends kühler, unter dem Rollo dunkel
  scene.background.copy(outro ? SKY_PHONE : FRAME_SKY);
  camera.position.set(...cam.pos); camera.fov = cam.fov;
  camera.near = 0.02; camera.far = 600; camera.updateProjectionMatrix(); camera.lookAt(...cam.target);
  s._cam = cam;
}

// ================= 2D-Overlay =================
function outlined(g, text, x, y, size, fill, stroke = INK, weight = 800) { g.font = `${weight} ${size}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.22; g.strokeStyle = stroke; g.strokeText(text, x, y); g.fillStyle = fill; g.fillText(text, x, y); }
function star(g, x, y, r, rot) { g.save(); g.translate(x, y); g.rotate(Math.sin(rot) * 0.2); g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = -PI / 2 + i * PI / 5; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fillStyle = '#ffd23a'; g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round'; g.fill(); g.stroke(); g.restore(); }
function heart(g, x, y, s, c) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = c; g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-12, -4, -6, -14, 0, -6); g.bezierCurveTo(6, -14, 12, -4, 0, 6); g.fill(); g.restore(); }
function heartO(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-12, -4, -6, -14, 0, -6); g.bezierCurveTo(6, -14, 12, -4, 0, 6); g.lineWidth = 2.6; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.fillStyle = '#ff5a7a'; g.fill(); g.restore(); }
function sub(g, w, u) { const sc = 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u), rot = 1.0 * Math.exp(-11 * u) * Math.sin(19 * u) * PI / 180;
  g.save(); g.globalAlpha = Math.min(1, u / 0.07); g.translate(OUT_W / 2, OUT_H * 0.72); g.rotate(rot); g.scale(sc, sc); outlined(g, w, 0, 0, 72, '#ffffff'); g.restore(); g.globalAlpha = 1; }
const proj = v => { const p = new THREE.Vector3(...v).project(camera); return [(p.x * 0.5 + 0.5) * OUT_W, (1 - (p.y * 0.5 + 0.5)) * OUT_H]; };
// stilisierte Kommentar-Blasen (PLATZHALTER: vor dem Upload durch echte Top-Kommentare ersetzen)
const COMMENTS = ['Rettet den Leopardgecko', 'Geckos lächeln immer', 'Team Gecko'];
const CAT_S = 0.5, MOUSE_S = 1.45;   // Folge 12: Katze (~0,5 m) / Farbmaus
function drawOverlay(g, s) {
  const tc = s.tc, intro = tc < C.MAIN, outro = s.time >= OUTRO_T;
  if (intro && tc < C.BURST) COMMENTS.forEach((txt, k) => { const ta = 0.12 + k * 0.28; const u = clamp01((tc - ta) / 0.25); if (u <= 0) return; const out = clamp01((tc - (C.BURST - 0.2)) / 0.18);
    const sc = (0.84 + 0.16 * easeOutBack(u)) * (1 - out * 0.3), y = 200 + k * 140, x = OUT_W / 2 + (k - 1) * 30;
    g.save(); g.globalAlpha = Math.min(1, u / 0.2) * (1 - out); g.translate(x, y); g.scale(sc, sc); g.rotate((k - 1) * -0.02);
    g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(-330, -52, 660, 104, 30); g.fill(); g.stroke();
    g.fillStyle = ['#ff8fab', '#7fc4ee', '#a6e06a'][k]; g.beginPath(); g.arc(-270, 0, 32, 0, 7); g.fill(); g.lineWidth = 5; g.stroke();
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = INK; g.font = '800 40px Poppins'; g.fillText(txt, -220, 2); heart(g, 285, -4, 2.2, '#fe2c55'); g.restore(); });
  // Name + GERETTET! (vom Knall bis kurz nach dem Swoosh, fliegt mit nach links)
  if (intro && tc >= C.BURST + 0.04 && tc < C.SW[1]) { const u = tc - C.BURST - 0.04, k = easeOutBack(clamp01(u / 0.3)), sw = smooth(U(tc, C.SW[0], C.SW[1])), y = 330;
    g.save(); g.globalAlpha = 1 - sw; g.translate(OUT_W / 2 - sw * 900, y); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k);
    g.font = '800 136px Poppins'; const nfs = Math.min(136, Math.floor(136 * 880 / (g.measureText(NAME).width + 60))); g.font = `800 ${nfs}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 32 * nfs / 136; g.strokeStyle = INK; g.strokeText(NAME, 0, 0);
    const gr = g.createLinearGradient(0, -70, 0, 70); gr.addColorStop(0, '#fff3a0'); gr.addColorStop(0.5, '#ffc531'); gr.addColorStop(1, '#ff9a1f'); g.fillStyle = gr; g.fillText(NAME, 0, 0);
    g.save(); g.globalCompositeOperation = 'source-atop'; const sx = -700 + ((u * 1400) % 1600); const sg = g.createLinearGradient(sx - 60, 0, sx + 60, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.85)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillRect(-700, -90, 1400, 180); g.restore();
    const b = easeOutBack(clamp01((u - 0.12) / 0.3)); if (b > 0) { g.save(); g.translate(0, -125); g.scale(b, b); g.fillStyle = '#7ed957'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(-190, -40, 380, 80, 40); g.fill(); g.stroke();
      g.fillStyle = '#ffffff'; g.font = '800 46px Poppins'; g.lineWidth = 10; g.strokeText('GERETTET!', 0, 3); g.fillText('GERETTET!', 0, 3); g.restore(); }
    g.restore(); for (let i = 0; i < 3; i++) { const sk = easeOutBack(clamp01((u - 0.2 - i * 0.08) / 0.25)); if (sk > 0) star(g, OUT_W / 2 + (i - 1) * 110 - sw * 900, y + 120, 34 * sk, u * 2 + i); } }
  // Labels (Tierheim-Teil)
  if (!intro && !outro) s.labels.forEach(L => { const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc2 = L.scale ?? 1; outlined(g, L.text, x, y, 64 * sc2, L.color || '#ffc531'); if (L.sub) outlined(g, L.sub, x, y + 64 * sc2, 42 * sc2, L.color || '#ffc531', INK, 700); g.globalAlpha = 1; });
  // Herzen über den beiden (zu zweit) + QUIEK-Blasen
  if (!intro && !outro && s.hearts > 0.01) { const a = proj(leoHead(s.leo)), mx = a[0], my = a[1] - 120;
    for (let k = 0; k < 5; k++) { const ph = (s.tf * 0.7 + k / 5) % 1; g.save(); g.globalAlpha = s.hearts * Math.sin(ph * PI); heartO(g, mx + Math.sin(k * 2.1 + ph * 3) * 90, my - ph * 220, 3.2 + 1.2 * Math.sin(ph * PI)); g.restore(); } }
  if (!intro && !outro && s.quiek) s.quiek.forEach(q => { if (q.k <= 0.01) return; const [hx, hy] = proj(gHead(q.w === 'a' ? s.ga : s.gb)); if (hx < -100 || hx > OUT_W + 100) return; const k = (0.84 + 0.16 * easeOutBack(q.k)) * (1 + 0.04 * Math.sin(s.tf * 26));
    g.save(); g.globalAlpha = Math.min(1, q.k * 3); g.translate(Math.min(OUT_W - 200, Math.max(200, hx)), Math.max(220, hy - 190)); g.scale(k, k); g.rotate(Math.sin(s.tf * 20) * 0.04); outlined(g, 'QUIEK!', 0, 0, 84, '#ffd23a'); g.restore(); });
  // Noten, wenn er singt
  if (!intro && !outro && s.notes >= 0) { const [hx, hy] = proj(canHead(s.can)), nd = hx > 600 ? -1 : 1; for (let k = 0; k < 4; k++) { const ph = (s.notes * 0.8 + k * 0.25) % 1; const x = hx + nd * (110 + ph * 150) + Math.sin(ph * 6 + k) * 30, y = hy - 110 - ph * 240;
      g.save(); g.globalAlpha = Math.min(1, ph * 5) * (1 - ph); g.translate(x, y); g.rotate(Math.sin(ph * 5 + k) * 0.25); outlined(g, k % 2 ? '♫' : '♪', 0, 0, 84, ['#ffd23a', '#ff8fab', '#7fd0ff', '#a6e06a'][k]); g.restore(); } }
  // Glitzer, wenn das Fell wieder sauber ist
  if (!intro && !outro && s.dg && s.dg.shine > 0 && s.deg) { const [hx, hy] = proj([s.deg.x, s.deg.y + 0.07, s.deg.z]); for (let k = 0; k < 5; k++) { const ph = (s.tf * 0.9 + k / 5) % 1, a = k * 1.9;
      g.save(); g.globalAlpha = s.dg.shine * Math.sin(ph * PI); star(g, hx + Math.cos(a) * (90 + 40 * ph), hy + Math.sin(a) * (70 + 30 * ph) - 30, 18 + 14 * Math.sin(ph * PI), ph * 3); g.restore(); } }
  // Zzz, wenn er schläft
  if (!intro && !outro && s.can && s.can.sleep > 0.5 && s.dusk > 0.5 && (s._cam?.inV || s.cloth < 0.3)) { const [hx, hy] = proj(canHead(s.can)); for (let k = 0; k < 3; k++) { const ph = (s.tf * 0.5 + k / 3) % 1;
      g.save(); g.globalAlpha = Math.min(1, ph * 4) * (1 - ph) * Math.min(1, (s.can.sleep - 0.5) * 4); g.translate(hx + 70 + ph * 110, hy - 70 - ph * 220); outlined(g, 'z', 0, 0, 56 + ph * 40, '#e9eefc'); g.restore(); } }
  // (Folge 8: keine Zzz über dem Hamster – er schläft nur im Hintergrund)
  // Quietschen am Laufrad (bis die Kugellager kommen)
  if (!intro && !outro && s.hg && s.hg.squeak >= 0) { const [wx, wy] = proj([HWHEEL.x, HG.sy + 0.19, HWHEEL.z]); const on = wx > -200 && wx < OUT_W + 200 && wy > -200 && wy < OUT_H + 200;
    if (on) for (let k = 0; k < 3; k++) { const ph = (s.hg.squeak * 1.6 + k / 3) % 1, a = -0.9 + k * 0.9;
      g.save(); g.globalAlpha = Math.sin(ph * PI); g.translate(wx + Math.cos(a - PI / 2) * (150 + ph * 60), wy + Math.sin(a - PI / 2) * (150 + ph * 60)); g.rotate(a);
      g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 16; for (const o of [-24, 0, 24]) { g.beginPath(); g.moveTo(o, 0); g.lineTo(o * 1.4, -46); g.stroke(); }
      g.strokeStyle = '#ff6b5e'; g.lineWidth = 8; for (const o of [-24, 0, 24]) { g.beginPath(); g.moveTo(o, 0); g.lineTo(o * 1.4, -46); g.stroke(); } g.restore(); }
    if (on && s.hg.squeak > 0.35) { const k = 1 + 0.05 * Math.sin(s.tf * 30); g.save(); g.translate(Math.min(OUT_W - 260, Math.max(260, wx)), Math.max(260, wy - 300)); g.scale(k, k); g.rotate(Math.sin(s.tf * 24) * 0.05); outlined(g, 'QUIETSCH!', 0, 0, 92, '#ff6b5e'); g.restore(); } }
  // rotes X über der Milchschale
  if (!intro && !outro && s.xmark && s.xmark.k > 0.01) { const [x, y] = proj(s.xmark.p), k = (0.84 + 0.16 * easeOutBack(s.xmark.k)) * 90;
    g.save(); g.globalAlpha = Math.min(1, s.xmark.k * 2); g.lineCap = 'round'; for (const [w, c] of [[44, INK], [26, '#ff4b4b']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x - k, y - k); g.lineTo(x + k, y + k); g.moveTo(x + k, y - k); g.lineTo(x - k, y + k); g.stroke(); } g.restore(); }
  // Zzz über dem schlafenden Igel
  if (!intro && !outro && s.zzz) { const [hx, hy] = proj(s.zzz.p); if (hx > -200 && hx < OUT_W + 200) for (let k = 0; k < 3; k++) { const ph = (s.tf * 0.5 + k / 3) % 1;
      g.save(); g.globalAlpha = Math.min(1, ph * 4) * (1 - ph); g.translate(Math.min(OUT_W - 120, hx + 70 + ph * 110), Math.max(160, hy - 90 - ph * 220)); outlined(g, 'z', 0, 0, 56 + ph * 40, '#e9eefc'); g.restore(); } }
  // Schreck-Ausrufezeichen
  if (!intro && !outro && s.alarm > 0.01) { const [hx, hy] = proj(leoHead(s.leo)); const k = 0.84 + 0.16 * easeOutBack(s.alarm); g.save(); g.globalAlpha = Math.min(1, s.alarm * 2); g.translate(Math.min(OUT_W - 150, Math.max(150, hx)), Math.max(200, hy - 200)); g.scale(k, k); g.rotate(Math.sin(s.tf * 24) * 0.06); outlined(g, '!', 0, 0, 150, '#ffd23a'); g.restore(); }
  // Outro: Klingeln, Sprechblase, Namen, Knopf
  if (outro) {
    if (RINGS.find(([a, b]) => tc >= a && tc < b)) { const [x, y] = proj([0, 0.22 - 100, -0.3]);
      g.save(); g.lineCap = 'round'; for (const sgn of [-1, 1]) for (let i = 0; i < 3; i++) { const ph = (tc * 3 + i * 0.33) % 1; g.globalAlpha = 1 - ph; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.arc(x, y, 150 + ph * 120, sgn > 0 ? -0.5 : PI - 0.5, sgn > 0 ? 0.5 : PI + 0.5); g.stroke(); g.strokeStyle = '#ffd23a'; g.lineWidth = 6; g.stroke(); } g.restore();
      const k = 1 + 0.06 * Math.sin(tc * 30); g.save(); g.translate(OUT_W / 2, 330); g.scale(k, k); g.rotate(Math.sin(tc * 25) * 0.04); outlined(g, 'RING RING!', 0, 0, 110, '#ff4b4b'); g.restore(); }
    if (tc >= BUB) { const bk = clamp01((tc - BUB - 0.1) / 0.3); const [x, y] = proj([0.0, 0.52 + 0.19 - 100, -0.33]);
      g.save(); g.globalAlpha = bk; outlined(g, 'Nur EIN Tier', x, y - 30, 64 * (0.84 + 0.16 * easeOutBack(bk)), '#ffffff'); outlined(g, 'kann gerettet werden!', x, y + 40, 50 * (0.84 + 0.16 * easeOutBack(bk)), '#ffc531'); g.restore();
      for (const [nm, tt, xx] of [['KATZE', OPT_A, -0.15], ['FARBMAUS', OPT_B, 0.15]]) { const k = easeOutBack(clamp01((tc - tt) / 0.3)); if (k <= 0) continue; const [nx, ny] = proj([xx, 0.52 + 0.075 - 100, -0.32]);
        g.save(); g.translate(nx, ny); g.scale(k, k); outlined(g, nm, 0, 0, nm.length > 6 ? 36 : 40, '#ffffff'); g.restore(); }
      const ok = easeOutBack(clamp01((tc - ODER) / 0.3)); if (ok > 0) { const [ox, oy] = proj([0, 0.52 - 0.06 - 100, -0.3]); g.save(); g.translate(ox, oy); g.scale(ok, ok); g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.fill(); g.stroke(); outlined(g, 'oder', 0, 2, 40, INK, '#ffffff'); g.restore(); }
      const ck = easeOutBack(clamp01((tc - SCHREIB) / 0.3)); if (ck > 0) { const k = ck * (1 + 0.04 * Math.sin(tc * 8)); g.save(); g.translate(OUT_W / 2, OUT_H * 0.86); g.scale(k, k); g.fillStyle = '#fe2c55'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.roundRect(-430, -70, 860, 140, 70); g.fill(); g.stroke(); outlined(g, 'Schreib es in die Kommentare!', 0, 2, 50, '#ffffff'); g.restore(); } } }
  // Untertitel (nicht während Name groß steht, nicht während des Knopfs)
  const nameUp = intro && tc >= C.BURST && tc < C.SW[1];
  if (s.sub && !nameUp && !(outro && tc >= SCHREIB)) sub(g, s.sub, s.subU);
}

// ================= Komposition + Bewegungsunschärfe beim Swoosh =================
const OW = QW || OUT_W, OH = QH || OUT_H, OS2 = OW / OUT_W;
const out = document.createElement('canvas'); out.width = OW; out.height = OH; document.body.appendChild(out);
const og = out.getContext('2d'); og.imageSmoothingEnabled = true; og.imageSmoothingQuality = 'high';
const acc = document.createElement('canvas'); acc.width = OW; acc.height = OH; const ag = acc.getContext('2d');
const base = () => ({ cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], sub: '', time: 0 });
function stateAtCut(tc) { return stateAt(toOld(tc), base(), words); }
function compose(tc, frame = 0) {
  const blur = tc > C.SW[0] - 0.02 && tc < C.SW[1] + 0.03;
  if (blur) { const N = 7, sh = 1 / 30;
    for (let k = 0; k < N; k++) { const s = stateAtCut(tc - sh * k / N); s.tc = tc - sh * k / N; s.tf = s.tc; apply(s); E.render(frame); ag.globalAlpha = 1 / (k + 1); ag.drawImage(E.renderer.domElement, 0, 0, OW, OH); }
    ag.globalAlpha = 1; og.setTransform(1, 0, 0, 1, 0, 0); og.drawImage(acc, 0, 0); }
  const s = stateAtCut(tc); s.tc = tc; s.tf = tc;
  if (!blur) { apply(s); E.render(frame); og.setTransform(1, 0, 0, 1, 0, 0); og.drawImage(E.renderer.domElement, 0, 0, OW, OH); } else apply(s);
  og.setTransform(OS2, 0, 0, OS2, 0, 0); drawOverlay(og, s); og.setTransform(1, 0, 0, 1, 0, 0);
}
const NEW_DUR = WC[WC.length - 1][2] + 0.27;
window.NFRAMES = Math.round(NEW_DUR * 30);
window.renderFrame = n => compose(Math.min(n, window.NFRAMES - 1) / 30, n);
window.TD = { scene, camera, frameAt: (tc, f = 0, type = 'image/jpeg', q = 0.9) => { compose(tc, f); return out.toDataURL(type, q); }, DUR: NEW_DUR, O, stateAt, toNew, toOld };
window.__ready = true; window.ready = true;

window.TD.view = (tc, p, t, fov = 50) => { const s = stateAtCut(tc); s.tc = tc; s.tf = tc; apply(s); camera.position.set(...p); camera.fov = fov; camera.near = 0.02; camera.updateProjectionMatrix(); camera.lookAt(...t); E.render(0); return E.renderer.domElement.toDataURL('image/jpeg', 0.9); };
