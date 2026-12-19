// Spiel 1 „Die Gondel“ – Teil 3 „Hunderttausend“. EINE durchgehende Einstellung aus Julians Sicht.
// Hook: Seillitze reißt, Gondel fällt ein Stück, Julian reißt Timo rein. Neue Regel: 100.000 € pro Sturz.
// Bulle drückt Julian an die Scheibe, Rocco will Mira rauswerfen, Gondel 3 mit Kalle und Oma Ruth kommt hinterher.
import { THREE, scene, camera, renderer, composer, W, H, SS, DOCK, CABLE_Y, CAB, rnd, enableShadows, makeGondola, cableY } from './world.js';
import { makePerson, reachArm, makeEgoArms, egoArm, SKINS, HAIRC } from './people.js';
import { smooth, makePath, simulate, poseLoco, egoBob } from './motion.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = x => Math.max(0, Math.min(1, x));
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const lerpAng = (a, b, k) => a + angDiff(a, b) * k;
const noise = (t, f, s) => Math.sin(t * f + s) * 0.6 + Math.sin(t * f * 2.13 + s * 1.7) * 0.3 + Math.sin(t * f * 4.7 + s * 0.3) * 0.1;
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const r2 = (() => { let s = 4242; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const pulse = (t, a, b, fi = 0.3, fo = 0.3) => smooth((t - a) / fi) * (1 - smooth((t - b) / fo));
const s5 = u => { u = clamp01(u); return u * u * u * (u * (6 * u - 15) + 10); };

// ================= ZEITPLAN =================
const T = {
  SNAP: 0.55,          // Seillitze reißt, Gondel fällt
  YANK: 0.62,          // Julian reißt Timo über die Kante
  FALLB: 0.8,          // Julian kippt nach hinten auf den Boden
  UP: 5.7,             // steht auf
  G3GO: 11.0, G3STOP: 18.5,   // Gondel 3 kommt hinterher
  BGO: 16.6,           // Bulle kommt auf Julian zu
  PIN: 18.2,           // drückt ihn an die rechte Scheibe
  RGO: 19.3, RGRAB: 20.3, DRAG: 20.5, OUT: 22.2,   // Rocco packt Mira, zerrt sie zur Tür, drückt sie raus
  JOLT2: 30.95,        // Gondel ruckt, Bulle rutscht weg
  LUNGE: 31.6,         // Julian stürzt zur Tür
  RTURN: 32.4,         // Rocco dreht sich um – Rücken zum Abgrund
  HANDS: 34.5,         // Julians Hände an Roccos Brust
  CARD: 36.8,
};
const VO = { timo_danke: 1.6, ansage_geld: 5.4, rocco_vier: 10.3, rocco_bulle: 13.9, mira_raus: 16.2, rocco_suesse: 19.5, kalle_los: 22.6, ruth_hilf: 25.2, rocco_vorbei: 27.4, mira_hilf: 31.5, ansage_fuenf: 33.6, frage: T.CARD + 0.2 };
const END = VO.frage + 4.64 + 0.3;
window.DURATION = END;
const WORDS = {
  timo_danke: [['*Danke…*', 0.88, 1.76], ['danke, *Julian.*', 2.16, 3.36]],
  ansage_geld: [['Neue *Regel.*', 0.161, 1.121], ['Für jeden Spieler,', 1.361, 2.214], ['der *fällt:*', 2.268, 2.961], ['*hunderttausend Euro.*', 3.201, 4.641]],
  rocco_vier: [['Vier Leute…', 0.24, 1.44], ['*vierhunderttausend.*', 1.76, 3.36]],
  rocco_bulle: [['*Bulle.*', 0.16, 0.76], ['Den *Neuen.*', 1.04, 2.08]],
  mira_raus: [['*Julian…*', 0.16, 0.88], ['die wollen uns', 1.12, 1.6], ['jetzt *rauswerfen!*', 1.64, 2.96]],
  rocco_suesse: [['*Hunderttausend,*', 0.313, 1.64], ['*Süße.*', 1.76, 2.64]],
  kalle_los: [['*Julian!*', 0.3, 0.76], ['Lass sie *nicht los!*', 0.96, 2.4]],
  ruth_hilf: [['*Hilf ihr,*', 0.24, 1.12], ['*Junge!*', 1.28, 2.08]],
  rocco_vorbei: [['*Loslassen,* Süße.', 0.16, 1.56], ['Ist ganz schnell', 1.84, 2.64], ['*vorbei.*', 2.72, 3.36]],
  mira_hilf: [['*Julian,*', 0.16, 0.84], ['*hilf mir!*', 0.96, 2.0]],
  ansage_fuenf: [['Gondel zwei.', 0.086, 1.086], ['Noch *fünf Sekunden.*', 1.366, 2.886]],
};
const WHO = { timo_danke: 'timo', ansage_geld: 'ansage', ansage_fuenf: 'ansage', rocco_vier: 'rocco', rocco_bulle: 'rocco', rocco_suesse: 'rocco', rocco_vorbei: 'rocco', mira_raus: 'mira', mira_hilf: 'mira', kalle_los: 'kalle', ruth_hilf: 'ruth' };
const CAPS = []; for (const [k, ws] of Object.entries(WORDS)) ws.forEach(([txt, a, b], i) => { const st = VO[k] + a - 0.04; const nx = ws[i + 1] ? VO[k] + ws[i + 1][1] - 0.04 : VO[k] + b + 0.3; CAPS.push([st, Math.min(nx, VO[k] + b + 0.45), WHO[k], txt]); });
const DL = Object.entries(WORDS).map(([k, ws]) => [VO[k] + ws[0][1], VO[k] + ws[ws.length - 1][2], WHO[k], k]);
window.VOICE_LINES = DL.map(d => ({ k: d[3], who: d[2], a: d[0], b: d[1] }));
const TAGS = [[2.4, 4.4, 'timo', 'TIMO', '133'], [10.4, 12.0, 'rocco', 'ROCCO', '017'], [22.7, 24.5, 'kalle', 'KALLE', '205'], [25.3, 27.0, 'ruth', 'OMA RUTH', '402']];
window.VOTE = { kicker: 'Deine Entscheidung', title: ['Würdest du', 'eher …'], A: ['Rocco rausstoßen', 'und 100.000 € kassieren'], B: ['Nur Mira festhalten', 'Rocco bleibt drin'], popA: 0.56, popB: 1.973 };

// ================= GONDEL 2 – hängt über dem Abgrund (Stand vom Ende Teil 2) =================
const G2 = makeGondola(0x3db8ff, '2');
const signMat = G => G.sign.material[5];
const Z2 = DOCK.z + 5.32;                         // Haltepunkt aus Teil 2
const PRE_DROP = 0.42 + 0.1 + 0.16;               // Absacken aus Teil 2
const JOLTS = [[T.SNAP, 0.4, 1.6], [T.JOLT2, 0.14, 0.9]];
function placeG2(t) {
  const b = G2.body, root = G2.root; b.rotation.set(0, 0, 0); b.position.set(0, 0, 0);
  let y = cableY(Z2) - PRE_DROP, rx = -0.025 + 0.01 * Math.sin(t * 1.1), rz = 0.006 * Math.sin(t * 1.3) + 0.004 * Math.sin(t * 2.9);
  for (const [tj, drop, amp] of JOLTS) if (t > tj) { const u = t - tj; y -= drop * smooth(u / 0.18) - drop * 0.12 * Math.exp(-u * 2.5) * Math.sin(u * 7) * smooth(u / 0.2); rx += amp * 0.075 * Math.exp(-u * 0.9) * Math.sin(u * 3.0); rz += amp * 0.035 * Math.exp(-u * 0.8) * Math.sin(u * 2.6 + 0.6); }
  root.position.set(0, y, Z2); b.rotation.set(rx, 0, rz);
  G2.setDoor(1);
  const sm = signMat(G2); const al = Math.sin(t * 9) > -0.2; sm.emissive.setRGB(1, al ? 0.15 : 1, al ? 0.15 : 1); sm.emissiveIntensity = al ? 0.9 : 0.55;
  root.updateMatrixWorld(true);
}
const cab = (x, y, z) => G2.cabin.localToWorld(V(x, CAB.FLOOR + y, z));
const cabFloorY = () => cab(0, 0, 0).y;

// ================= GONDEL 3 – kommt mit Kalle und Oma Ruth hinterher =================
const G3 = makeGondola(0xffb02e, '3');
const Z3STOP = Z2 - 4.0;
function placeG3(t) {
  const u = s5((t - T.G3GO) / (T.G3STOP - T.G3GO)); const z = lerp(DOCK.z - 0.0, Z3STOP, u);
  // das Seil hängt durch die schwere Gondel 2 stark durch → Gondel 3 rollt mit hinunter, bleibt knapp über Gondel 2
  const yNat = z <= 2.25 ? CABLE_Y : cableY(z); const yLow = G2.root.position.y + 0.35;
  const y = lerp(yNat, yLow, s5((z - DOCK.z) / (Z3STOP - DOCK.z)));
  G3.body.rotation.set(-0.03 * Math.sin(Math.PI * u) + (t > T.G3STOP ? 0.03 * Math.exp(-(t - T.G3STOP) * 1.2) * Math.sin((t - T.G3STOP) * 3) : 0), 0, 0.005 * Math.sin(t * 1.4));
  G3.root.position.set(0, y, z); G3.setDoor(0); G3.root.updateMatrixWorld(true);
}
const cab3 = (x, y, z) => G3.cabin.localToWorld(V(x, CAB.FLOOR + y, z));
// Innenleuchte (warm) + rote Warnlampe an der Decke
const cabLight = new THREE.PointLight(0xffe6c4, 1.1, 4.5, 2); cabLight.position.set(0, CAB.FLOOR + CAB.CH + 0.02, 0.1); G2.cabin.add(cabLight);
const warnMat = new THREE.MeshStandardMaterial({ color: 0x8a1c1c, emissive: 0xff2020, emissiveIntensity: 0, roughness: 0.3 });
const warn = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), warnMat);
{ const base = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.04), new THREE.MeshStandardMaterial({ color: 0x2a2a30, roughness: 0.6 })); base.position.set(0, CAB.FLOOR + 1.75, CAB.CD / 2 - 0.09); G2.cabin.add(base); } warn.rotation.x = -Math.PI / 2; warn.position.set(0, CAB.FLOOR + 1.75, CAB.CD / 2 - 0.11); G2.cabin.add(warn);
const warnLight = new THREE.PointLight(0xff2a2a, 0, 3.0, 2); warnLight.position.set(0, CAB.FLOOR + 1.75, CAB.CD / 2 - 0.35); G2.cabin.add(warnLight);
// Deckenleuchte etwas gedämpft (sonst Blendfleck)
G2.cabin.traverse(o => { if (o.isMesh && o.geometry.type === 'CircleGeometry' && o.material.isMeshBasicMaterial) o.material = new THREE.MeshBasicMaterial({ color: 0xcfc2a6 }); });
// Abgrund: schwache Lichter weit unten, damit man die Tiefe sieht (Wände laufen ins Schwarze)
for (const [z, y] of [[4, -9], [9, -12], [14, -9]]) { const pl = new THREE.PointLight(0x7f8fb8, 60, 16, 2); pl.position.set(0, y, z); scene.add(pl); }
// Not-Hebel an der linken Wand (x+)
const leverG = new THREE.Group(); leverG.position.set(CAB.CW / 2 - 0.14, CAB.FLOOR + 1.25, 0.55); G2.cabin.add(leverG);
{ const box = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.14), new THREE.MeshStandardMaterial({ color: 0xffd93b, roughness: 0.6 })); leverG.add(box);
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 10), new THREE.MeshStandardMaterial({ color: 0xd8202a, roughness: 0.5 })); h.position.set(-0.08, 0.05, 0); h.rotation.z = Math.PI / 2; leverG.add(h); leverG.userData.h = h; }

// ================= FIGUREN =================
const nums = new Set(['271', '342', '017', '078', '205', '402', '133']);
const uniqNum = () => { let n; do { n = String(Math.floor(rnd() * 455) + 1).padStart(3, '0'); } while (nums.has(n)); nums.add(n); return n; };
const MIRA = makePerson({ num: '342', skin: SKINS[4], hair: 'bun', hairC: 0xe2c17a, female: true, freckles: true, scrunchie: 0x8a2be2 });
const KALLE = makePerson({ num: '205', skin: SKINS[0], hair: 'curly', hairC: 0xc2562a, beard: 'curly', plaster: true, belly: true, bulk: 1.22, height: 1.1 });
const ROCCO = makePerson({ num: '017', skin: SKINS[1], hair: 'bald', hairC: 0x1a1210, beard: true, scar: true, goldTooth: true, chain: 'gold', neckTattoo: true, bulk: 1.18, height: 1.09 });
const BULLE = makePerson({ num: '078', skin: SKINS[2], hair: 'mohawk', hairC: 0x111111, bulk: 1.3, height: 1.11 });
const RUTH = makePerson({ num: '402', skin: SKINS[4], hair: 'perm', hairC: 0xf0efea, female: true, glasses: true, chain: 'pearl', height: 0.95 });
const TIMO = makePerson({ num: '133', skin: SKINS[3], hair: 'quiff', hairC: HAIRC[2], glasses: true, height: 0.97 });
for (const P of [MIRA, KALLE, ROCCO, BULLE, RUTH, TIMO]) scene.add(P.root);
const GUARD_POS = [[-10.1, -12.5], [-10.1, -8.8], [-10.1, -5.0], [-10.1, -1.6], [10.1, -12.5], [10.1, -8.8], [10.1, -5.0], [10.1, -1.6], [-5, -14.3], [0, -14.3], [5, -14.3], [-5.4, -0.7], [5.4, -0.7]];
const guards = GUARD_POS.map(() => { const G = makePerson({ type: 'guard' }); scene.add(G.root); return G; });
// Menge auf dem Bahnsteig (weit hinten)
const crowd = [];
for (let i = 0; i < 34; i++) {
  const fem = r2() < 0.45; const hair = fem ? ['bun', 'long', 'bob', 'short', 'curly'][Math.floor(r2() * 5)] : ['short', 'quiff', 'bald', 'curly', 'buzz'][Math.floor(r2() * 5)];
  const P = makePerson({ num: uniqNum(), skin: SKINS[Math.floor(r2() * SKINS.length)], hair, hairC: HAIRC[Math.floor(r2() * HAIRC.length)], female: fem, beard: !fem && r2() < 0.25, height: 0.94 + r2() * 0.12 });
  scene.add(P.root);
  let x, z; do { x = -8.6 + r2() * 17.2; z = -0.75 - r2() * 6.5; } while (Math.abs(x) < 2.0 && z > -2.2);
  crowd.push({ P, pos: V(x, 0, z), seed: r2() * 10, react: 0.15 + r2() * 0.35, hands: r2() < 0.5 ? 'head' : 'mouth', step: r2() < 0.4 });
}

// ================= ORTE IN DER KABINE (x quer, z: Tür bei -1,3) =================
const L2 = (x, z) => V(x, 0, z);
const HANG_X = 0.26;
const J_KNEEL = L2(0.2, -1.12);       // Start: kniet an der Tür
const J_FLOOR = L2(0.12, -0.62);      // nach hinten gekippt, sitzt auf dem Boden
const J_MID = L2(0.0, -0.35);         // steht in der Mitte
const J_PIN = L2(-1.12, -0.18);       // an die rechte Scheibe gedrückt
const J_LUNGE = L2(-0.16, -0.08);     // zur Tür gestürzt, hinter Rocco
const TF = L2(1.12, -0.25);           // Timo sitzt an der linken Wand bei der Tür
const M3 = L2(-0.6, -0.62), M3B = L2(0.22, -0.82), M_DOOR = L2(-0.3, -1.3);
const R3 = L2(0.55, 0.72), R_MIRA = L2(0.42, -0.42), R_DOOR = L2(0.05, -1.04);
const B3 = L2(-0.55, 0.75), B_NEAR = L2(-0.35, 0.05), B_PIN = L2(-0.58, -0.16), B_FALL = L2(-0.35, 0.15);

function stepState(A, B, t0, dur, t) {
  const k = smooth((t - t0) / dur), d = A.distanceTo(B);
  const v = (smooth((t + 1 / 60 - t0) / dur) - smooth((t - 1 / 60 - t0) / dur)) * d * 30;
  return { pos: A.clone().lerp(B, k), v, a: 0, ph: k * d * 2 * Math.PI / 1.1, moving: v > 0.05 };
}
function legs(L, t) { let st = { pos: L[0][2].clone(), v: 0, a: 0, ph: 0, moving: false }, ph = 0;
  for (const [t0, dur, A, B] of L) { if (t < t0) break; const s = stepState(A, B, t0, dur, t); st = { ...s, ph: ph + s.ph }; ph += A.distanceTo(B) * 2 * Math.PI / 1.1 * (t >= t0 + dur ? 1 : 0); }
  return st; }
const miraLegs = [[T.BGO + 0.6, 0.8, M3, M3B], [T.DRAG, 1.5, M3B, M_DOOR]];
const roccoLegs = [[T.RGO, 0.95, R3, R_MIRA], [T.DRAG, 1.5, R_MIRA, R_DOOR]];
const bulleLegs = [[T.BGO, 1.4, B3, B_NEAR], [T.PIN, 0.7, B_NEAR, B_PIN], [T.JOLT2 + 0.1, 0.45, B_PIN, B_FALL]];

const ego = makeEgoArms(camera, SKINS[1], '271');
enableShadows(scene);
scene.traverse(o => { if (o.isMesh && o.geometry && o.geometry.type === 'CircleGeometry' && o.material.isMeshBasicMaterial) o.castShadow = false; });

// ================= BLICK-REGIE =================
const head = P => { P.root.updateMatrixWorld(true); return new THREE.Vector3().setFromMatrixPosition(P.head.matrixWorld); };
const timoHead = () => head(TIMO);
const g3Win = () => cab3(0, 1.45, 1.1);
const doorView = () => cab(-0.3, 1.05, -1.3).lerp(g3Win(), 0.22);
const LOOK = [   // [Start, Dauer, Ziel, -] – Schlüssel überlappen nie (Start ≥ vorheriger Start + Dauer)
  [0, 0, t => cab(HANG_X, -0.5 + 0.35 * clamp01(t / 0.55), -1.62), 0],   // Timo hängt, Julian zieht
  [T.FALLB, 0.75, () => cab(0.1, 2.3, 0.2), 0],                       // kippt nach hinten: Decke, Warnlampe
  [1.6, 0.95, timoHead, 0],                                            // Timo liegt keuchend am Boden
  [T.UP + 0.2, 1.0, () => head(ROCCO), 0],
  [8.3, 0.9, () => head(BULLE), 0],                                   // Rocco und Bulle schauen sich an
  [VO.rocco_vier - 0.1, 0.85, () => head(ROCCO), 0],
  [VO.mira_raus - 0.5, 1.15, () => head(MIRA), 0],
  [T.BGO + 0.7, 0.9, () => head(BULLE), 0],
  [T.RGO + 0.6, 1.0, () => head(ROCCO).lerp(head(MIRA), 0.5), 0],      // Rocco packt Mira
  [VO.kalle_los - 0.5, 1.1, doorView, 0],                              // Tür, Mira, dahinter Gondel 3
  [VO.rocco_vorbei - 0.2, 0.9, () => head(ROCCO).lerp(head(MIRA), 0.4), 0],
  [VO.mira_hilf + 0.05, 0.7, () => head(MIRA), 0],
  [T.RTURN + 0.1, 0.8, () => head(ROCCO), 0],                         // Rocco dreht sich um
  [T.HANDS - 0.2, 0.7, () => wpos(ROCCO.spine).add(V(0, 0.5, 0)), 0], // Roccos Brust, Abgrund dahinter
];
function glanceAt(t) { return [0, 0]; }
function lookAt(t, camPos) {
  let i = 0; while (i < LOOK.length - 1 && LOOK[i + 1][0] <= t) i++;
  const ang = L => { const p = L[2](t); const dx = p.x - camPos.x, dz = p.z - camPos.z; return [Math.atan2(dx, dz), Math.atan2(p.y - camPos.y, Math.hypot(dx, dz)), L[3]]; };
  const [y1, p1, h1] = ang(LOOK[i]); if (i === 0) return [y1, p1, h1];
  const [y0, p0, h0] = ang(LOOK[i - 1]); const u = clamp01((t - LOOK[i][0]) / LOOK[i][1]); const k = u * u * u * (u * (6 * u - 15) + 10);
  return [lerpAng(y0, y1, k), lerp(p0, p1, k), lerp(h0, h1, k)];
}

// ================= HILFEN FÜR KÖRPER =================
camera.rotation.order = 'YXZ';
const eyeLight = new THREE.PointLight(0xffe8d0, 1.1, 8, 2); eyeLight.position.set(0.3, 0.35, 0.2); camera.add(eyeLight);
function setPerson(P, pos, yaw, st) { P.root.position.set(pos.x, 0, pos.z); P.root.rotation.set(0, yaw, 0); poseLoco(P, st); P.root.visible = true; }
// in der Kabine: Position in Kabinen-Koordinaten, Füße auf dem (schaukelnden) Boden, Neigung der Kabine mitnehmen
function setPersonC(P, lp, yaw, st) { const w = cab(lp.x, 0, lp.z); P.root.position.copy(w); P.root.rotation.set(G2.body.rotation.x, yaw, G2.body.rotation.z, 'YXZ'); poseLoco(P, st); P.root.visible = true; }
const talking = (who, t) => DL.some(d => d[2] === who && t > d[0] - 0.02 && t < d[1] - 0.08) ? Math.abs(Math.sin(t * 13)) * 0.9 : 0;
const wpos = o => new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
const fwdOf = y => V(Math.sin(y), 0, Math.cos(y)), rightOf = y => V(-Math.cos(y), 0, Math.sin(y));
// Hände an den Kopf (Schock)
function handsToHead(P, k, yaw) { if (k < 0.01) return; P.root.updateMatrixWorld(true); const h = wpos(P.head); for (const s of [-1, 1]) { const out = rightOf(yaw).multiplyScalar(-s); const sh = wpos(P.arm[s].sh); reachArm(P, s, sh.clone().add(V(0, -0.55, 0)).lerp(h.clone().addScaledVector(out, 0.12).add(V(0, 0.02, 0)).addScaledVector(fwdOf(yaw), 0.03), k), out.clone().add(V(0, -0.3, 0)).normalize()); } }
// Hand vor den Mund
function handToMouth(P, k, yaw) { if (k < 0.01) return; P.root.updateMatrixWorld(true); const h = wpos(P.head).addScaledVector(fwdOf(yaw), 0.13).add(V(0, -0.06, 0)); const sh = wpos(P.arm[-1].sh); reachArm(P, -1, sh.clone().add(V(0, -0.55, 0)).lerp(h, k), rightOf(yaw).add(V(0, -1, 0)).normalize()); }
// mit dem Arm zeigen
function point(P, k, yaw, tgt) { if (k < 0.01) return; P.root.updateMatrixWorld(true); const sh = wpos(P.arm[-1].sh); const d = tgt.clone().sub(sh).normalize(); reachArm(P, -1, sh.clone().add(V(0, -0.55, 0)).lerp(sh.clone().addScaledVector(d, 0.6), k), V(0, -1, 0)); }
// nach etwas greifen (Tür)
function reach(P, k, yaw, tgt, s = -1) { if (k < 0.01) return; P.root.updateMatrixWorld(true); const sh = wpos(P.arm[s].sh); const d = tgt.clone().sub(sh); if (d.length() > 0.58) d.setLength(0.58); reachArm(P, s, sh.clone().add(V(0, -0.55, 0)).lerp(sh.clone().add(d), k), V(0, -1, 0).addScaledVector(rightOf(yaw), -s * 0.6).normalize()); }
// beim Reden gestikulieren
function gesture(P, k, yaw, t, seed) { if (k < 0.01) return; P.root.updateMatrixWorld(true); const sp = wpos(P.spine); const f = fwdOf(yaw), r = rightOf(yaw); const s = Math.sin(t * 2.3 + seed) > 0 ? -1 : 1;
  const tgt = sp.clone().add(V(0, 0.22 + 0.05 * Math.sin(t * 5.1 + seed), 0)).addScaledVector(f, 0.33 + 0.05 * Math.sin(t * 3.7)).addScaledVector(r, -s * (0.16 + 0.05 * Math.sin(t * 4.3 + seed))); const sh = wpos(P.arm[s].sh); reachArm(P, s, sh.clone().add(V(0, -0.55, 0)).lerp(tgt, k), V(0, -1, 0).addScaledVector(r, -s * 0.7).normalize()); }
// Arme verschränken
function crossArms(P, yaw) { P.root.updateMatrixWorld(true); const sp = wpos(P.spine); const f = fwdOf(yaw), r = rightOf(yaw); for (const s of [-1, 1]) { const tgt = sp.clone().add(V(0, 0.2 + s * 0.02, 0)).addScaledVector(f, 0.2).addScaledVector(r, s * 0.13); reachArm(P, s, tgt, V(0, -1, 0).addScaledVector(r, -s * 0.8).normalize()); } }
// Sitzen (Knie angezogen, Arme um die Knie) – k = 1 sitzend
function sitPose(P, k) { if (k < 0.001) return; P.pelvis.position.y = lerp(P.pelvis.position.y, 0.17, k); P.spine.rotation.x = lerp(P.spine.rotation.x, 0.32, k); P.head.rotation.x = lerp(P.head.rotation.x, -0.25, k);
  for (const s of [-1, 1]) { const L = P.leg[s]; L.hip.rotation.x = lerp(L.hip.rotation.x, -1.35, k); L.hip.rotation.z = lerp(L.hip.rotation.z, s * 0.18, k); L.kn.rotation.x = lerp(L.kn.rotation.x, 2.05, k); L.ft.rotation.x = lerp(L.ft.rotation.x, -0.5, k);
    const A = P.arm[s]; A.sh.rotation.x = lerp(A.sh.rotation.x, -0.75, k); A.sh.rotation.z = lerp(A.sh.rotation.z, s * 0.25, k); A.el.rotation.x = lerp(A.el.rotation.x, -1.0, k); } }
// kleine Schritte im Gedränge (echte Schritte statt Rutschen)
function jostle(c, t, t0, amp = 0.16) { const per = 1.3 + (c.seed % 1) * 0.8; const n = Math.floor(Math.max(0, t - t0) / per); const u = Math.max(0, t - t0) / per - n; const off = i => i < 0 ? V(0, 0, 0) : V(Math.sin(i * 7.1 + c.seed * 3) * amp, 0, Math.cos(i * 5.3 + c.seed) * amp * 0.7);
  const A = off(n - 1), B = off(n); const k = smooth(u / 0.45); const v = (smooth((u + 0.02) / 0.45) - smooth((u - 0.02) / 0.45)) / (0.04 * per) * A.distanceTo(B); return { off: A.clone().lerp(B, k), v, ph: (n + k) * 2.4 }; }

// ================= OVERLAY =================
const popS = u => 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u);
function overlay(ctx, t) {
  if (t < 2.4) { ctx.save(); ctx.globalAlpha = smooth(t / 0.25) * (1 - smooth((t - 2.0) / 0.4)); ctx.font = '900 46px Anton'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.fillStyle = '#ffd93b'; ctx.strokeStyle = '#000'; ctx.lineWidth = 9; ctx.strokeText('SPIEL 1 · TEIL 3', W / 2, 250); ctx.fillText('SPIEL 1 · TEIL 3', W / 2, 250); ctx.restore(); }
  const TP = VO.ansage_geld + 4.0; if (t > TP) {
    const txt = '100.000 €  PRO STURZ'; const red = t < TP + 3 ? Math.abs(Math.sin((t - TP) * 7)) > 0.45 : true;
    ctx.save(); ctx.globalAlpha = smooth((t - TP) / 0.25); ctx.font = '900 50px Montserrat'; const w = ctx.measureText(txt).width + 80; const x = (W - w) / 2, y = 190;
    ctx.fillStyle = red ? 'rgba(225,30,40,0.94)' : 'rgba(255,255,255,0.93)'; ctx.strokeStyle = red ? '#ffd0d0' : '#2a2440'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(x, y, w, 88, 44); ctx.fill(); ctx.stroke();
    ctx.fillStyle = red ? '#fff' : '#2a2440'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, y + 47); ctx.restore();
  }
  for (const [a, b, who, txt] of CAPS) if (t >= a && t < b) {
    const u = t - a; const sc = popS(u); const al = Math.min(1, u / 0.07) * (1 - smooth((t - b + 0.06) / 0.06));
    ctx.save(); ctx.globalAlpha = al; ctx.translate(W / 2, 1390); ctx.scale(sc, sc); ctx.rotate(1.0 * Math.exp(-11 * u) * Math.sin(19 * u) * Math.PI / 180);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = '900 92px Montserrat';
    const parts = txt.split(/(\*[^*]+\*)/).filter(Boolean).map(p => p.startsWith('*') ? [p.slice(1, -1), '#ffc61a'] : [p, '#ffffff']);
    const tw = parts.reduce((s, [p]) => s + ctx.measureText(p).width, 0); if (tw > 960) { const f = 960 / tw; ctx.scale(f, f); }
    let x = -tw / 2;
    for (const [p, c] of parts) { ctx.lineWidth = 17; ctx.strokeStyle = '#000'; ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14; ctx.strokeText(p, x, 0); ctx.shadowBlur = 0; ctx.fillStyle = c; ctx.fillText(p, x, 0); x += ctx.measureText(p).width; }
    if (who === 'ansage') { ctx.textAlign = 'center'; ctx.font = '800 32px Montserrat'; ctx.fillStyle = 'rgba(255,217,59,0.95)'; ctx.strokeStyle = '#000'; ctx.lineWidth = 7; ctx.strokeText('DURCHSAGE', 0, -88); ctx.fillText('DURCHSAGE', 0, -88); }
    ctx.restore();
  }
}
const nameTagPos = { mira: () => head(MIRA), kalle: () => head(KALLE), rocco: () => head(ROCCO), ruth: () => head(RUTH), timo: () => head(TIMO) };
function nameTags(ctx, t) {
  for (const [a, b, who, nm, nr] of TAGS) if (t >= a && t < b) {
    const p = nameTagPos[who]().add(V(0, 0.42, 0)); const q = p.clone().project(camera); if (q.z > 1) continue;
    const x = (q.x * 0.5 + 0.5) * W, y = (-q.y * 0.5 + 0.5) * H; if (x < 80 || x > W - 80 || y < 300 || y > H - 400) continue;
    const u = t - a; const al = Math.min(1, u / 0.12) * (1 - smooth((t - b + 0.25) / 0.25)); const sc = popS(u);
    ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 46px Anton'; const w = ctx.measureText(nm).width; ctx.font = '800 30px Montserrat'; const w2 = ctx.measureText(nr).width; const tw = w + w2 + 70;
    ctx.fillStyle = 'rgba(20,18,30,0.82)'; ctx.beginPath(); ctx.roundRect(-tw / 2, -36, tw, 72, 36); ctx.fill(); ctx.strokeStyle = who === 'rocco' ? '#ff4a3d' : '#ffd93b'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 46px Anton'; ctx.fillText(nm, -tw / 2 + 25 + w / 2, 2); ctx.fillStyle = who === 'rocco' ? '#ff8a80' : '#ffd93b'; ctx.font = '800 30px Montserrat'; ctx.fillText(nr, tw / 2 - 25 - w2 / 2, 3);
    ctx.beginPath(); ctx.moveTo(-12, 36); ctx.lineTo(12, 36); ctx.lineTo(0, 52); ctx.closePath(); ctx.fillStyle = 'rgba(20,18,30,0.82)'; ctx.fill();
    ctx.restore();
  }
}
const VOTE = window.VOTE || { kicker: 'Deine Entscheidung', title: ['Würdest du', 'eher …'], A: ['Sofort einsteigen', 'mit Mira – sicherer Platz'], B: ['Auf Oma Ruth warten', 'vielleicht kommt keine mehr'] };
let frozen = null;
function endCard(ctx, t) {
  const T_CARD = T.CARD; const k = smooth((t - T_CARD) / 0.3);
  if (!frozen) { frozen = document.createElement('canvas'); frozen.width = ctx.canvas.width; frozen.height = ctx.canvas.height; frozen.getContext('2d').drawImage(ctx.canvas, 0, 0); }
  ctx.save();
  ctx.filter = `blur(${10 * SS * k}px) brightness(${1 - 0.55 * k}) saturate(${1 - 0.4 * k})`; ctx.drawImage(frozen, 0, 0, W, H); ctx.filter = 'none';
  ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = '700 38px Montserrat'; ctx.fillStyle = 'rgba(210,210,215,0.85)'; ctx.fillText(VOTE.kicker, W / 2, 360);
  ctx.font = '900 118px Anton'; ctx.lineWidth = 16; ctx.strokeStyle = '#000';
  [[VOTE.title[0], 470, '#ffffff'], [VOTE.title[1], 590, '#ffc61a']].forEach(([s, y, c]) => { ctx.strokeText(s, W / 2, y); ctx.fillStyle = c; ctx.fillText(s, W / 2, y); });
  const cards = [['A', VOTE.A, ['#ff4a3d', '#d4001a'], '#ffffff'], ['B', VOTE.B, ['#7fe3ff', '#3a7bff'], '#04163a']];
  cards.forEach(([L, [t1, t2], [c1, c2], ink], i) => {
    const kk = smooth((t - T_CARD - 0.2 - i * 0.15) / 0.35);
    const x = 70 + (1 - kk) * (i ? 300 : -300), y = 720 + i * 300, w = W - 140, h = 240;
    // erst abgedunkelt; wenn die Frage die Option nennt: Klick + Aufploppen
    const tp = T_CARD + 0.2 + (i ? (VOTE.popB ?? 3.2) : (VOTE.popA ?? 0.9)); const u = Math.max(0, t - tp), on = t >= tp ? Math.min(1, u / 0.12) : 0;
    const sc = t >= tp ? 1 - 0.07 * Math.exp(-11 * u) * Math.cos(16 * u) : 0.95;
    ctx.save(); ctx.globalAlpha = k * kk;
    ctx.translate(x + w / 2, y + h / 2); ctx.scale(sc, sc); ctx.translate(-(x + w / 2), -(y + h / 2));
    ctx.filter = `brightness(${0.42 + 0.58 * on}) saturate(${0.25 + 0.75 * on})`;
    ctx.shadowColor = c2; ctx.shadowBlur = 8 + 36 * on;
    const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, 40); ctx.fill(); ctx.shadowBlur = 0;
    const sh = (t * 0.6 + i * 0.5) % 2.2 - 0.6; const gg = ctx.createLinearGradient(x + sh * w - 120, y, x + sh * w + 120, y + h); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,0.28)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 40); ctx.clip(); ctx.fillStyle = gg; ctx.fillRect(x, y, w, h); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(x, y, w, h, 40); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.roundRect(x + 30, y + 30, 180, 180, 30); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 150px Anton'; ctx.fillText(L, x + 120, y + 124);
    ctx.textAlign = 'left'; ctx.fillStyle = ink; let fs = 64; ctx.font = `900 ${fs}px Anton`;
    while (ctx.measureText(t1.toUpperCase()).width > w - 280 && fs > 40) { fs -= 2; ctx.font = `900 ${fs}px Anton`; }
    ctx.fillText(t1.toUpperCase(), x + 245, y + 95);
    ctx.font = '800 40px Montserrat'; ctx.globalAlpha = k * kk * 0.92; ctx.fillText(t2, x + 245, y + 165);
    ctx.restore();
  });
  const ko = smooth((t - T_CARD - 0.5) / 0.25); ctx.save(); ctx.globalAlpha = k * ko; ctx.translate(W / 2, 990); ctx.scale(0.6 + 0.4 * ko, 0.6 + 0.4 * ko);
  ctx.fillStyle = '#111'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 64, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = '900 32px Montserrat'; ctx.fillText('ODER', 0, 2); ctx.restore();
  ctx.globalAlpha = k * smooth((t - T_CARD - 0.8) / 0.3); ctx.font = '700 40px Montserrat'; ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillText('Schreib es in die Kommentare.', W / 2, 1335);
  ctx.restore();
}

// ================= POSEN =================
// Knien (k = 1 kniet): Becken runter, Oberschenkel nach vorn, Unterschenkel flach nach hinten
function kneelPose(P, k) { if (k < 0.001) return; P.pelvis.position.y = lerp(P.pelvis.position.y, 0.52, k); P.spine.rotation.x = lerp(P.spine.rotation.x, 0.3, k);
  for (const s of [-1, 1]) { const L = P.leg[s]; L.hip.rotation.x = lerp(L.hip.rotation.x, s < 0 ? -0.35 : -1.2, k); L.kn.rotation.x = lerp(L.kn.rotation.x, s < 0 ? 1.75 : 1.35, k); L.ft.rotation.x = lerp(L.ft.rotation.x, 0.2, k); } }
// Ducken in der Ecke: Knie leicht gebeugt, Schultern hoch
function cowerPose(P, k) { if (k < 0.001) return; P.pelvis.position.y = lerp(P.pelvis.position.y, 0.84, k); P.spine.rotation.x = lerp(P.spine.rotation.x, 0.22, k);
  for (const s of [-1, 1]) { const L = P.leg[s]; L.hip.rotation.x = lerp(L.hip.rotation.x, -0.35, k); L.kn.rotation.x = lerp(L.kn.rotation.x, 0.65, k); L.ft.rotation.x = lerp(L.ft.rotation.x, -0.25, k); } }

// ================= FRAME =================
export function applyFrame(t) {
  const tc = Math.min(t, T.CARD);
  placeG2(tc); placeG3(tc);
  // Warnlampe blinkt durchgehend; beim Riss flackert das Innenlicht
  const wOn = Math.sin(tc * 9) > -0.2; warnMat.emissiveIntensity = wOn ? 2.2 : 0.05; warnLight.intensity = wOn ? 5 : 0;
  cabLight.intensity = 1.1 * (tc > T.SNAP && tc < T.SNAP + 0.9 ? (Math.sin(tc * 61) > 0.1 ? 1 : 0.15) : 1);
  leverG.userData.h.rotation.x = -1.1;

  GUARD_POS.forEach(([x, z], k) => { const p = V(x, 0, z); setPerson(guards[k], p, yawTo(p, V(x * 0.3, 0, 4)), { v: 0, t: tc + k, seed: k * 3, look: noise(tc, 0.3, k) * 0.45 }); });

  // ---------- Ich (Kamera) ----------
  let camPos, me = { v: 0, ph: 0, a: 0 };
  if (tc < T.FALLB) { const u = clamp01(tc / T.YANK); camPos = cab(J_KNEEL.x, 0.88 - 0.05 * u + 0.12 * smooth((tc - T.SNAP) / 0.2), J_KNEEL.z - 0.1 + 0.08 * u); }
  else if (tc < T.UP) {   // nach hinten auf den Boden gekippt, dann aufgesetzt
    const k = s5((tc - T.FALLB) / 0.5); const A = cab(J_KNEEL.x, 0.95, J_KNEEL.z), B = cab(J_FLOOR.x, 0.42, J_FLOOR.z + 0.15), C = cab(J_FLOOR.x, 0.82, J_FLOOR.z);
    camPos = A.clone().lerp(B, k).lerp(C, smooth((tc - 1.5) / 0.8)); }
  else if (tc < T.PIN) { const k = smooth((tc - T.UP) / 0.9); const st = stepState(J_FLOOR, J_MID, T.UP + 0.3, 0.9, tc); camPos = cab(st.pos.x, lerp(0.82, 1.56, k), st.pos.z); me = { v: st.v, ph: st.ph, a: 0 }; }
  else if (tc < T.LUNGE) { const st = stepState(J_MID, J_PIN, T.PIN, 0.6, tc); camPos = cab(st.pos.x, 1.56 - 0.1 * smooth((tc - T.PIN) / 0.5), st.pos.z); me = { v: st.v * 0.5, ph: st.ph, a: 0 }; }
  else { const st = stepState(J_PIN, J_LUNGE, T.LUNGE, 1.0, tc); camPos = cab(st.pos.x, 1.46 + 0.08 * smooth((tc - T.LUNGE) / 0.6), st.pos.z); me = { v: st.v, ph: st.ph, a: 0.8 }; }
  const [ly, lp0] = lookAt(tc, camPos);
  let yaw = ly + noise(tc, 0.45, 2) * 0.008, pitch = THREE.MathUtils.clamp(lp0 + noise(tc, 0.6, 8) * 0.006, -1.25, 0.95);
  let jolt = 0; for (const [tj, , amp] of JOLTS) if (tc > tj) { const u = tc - tj; jolt += amp * 0.06 * Math.exp(-u * 4.5) * Math.sin(u * 30); }
  if (tc > T.PIN + 0.55 && tc < T.PIN + 1.3) { const u = tc - T.PIN - 0.55; jolt += 0.05 * Math.exp(-u * 6) * Math.sin(u * 26); }
  const bob = egoBob(me.v, me.ph, me.a, tc);
  camPos.add(V(0, bob.up, 0)).addScaledVector(rightOf(yaw), bob.side);
  const pinned = pulse(tc, T.PIN + 0.5, T.JOLT2 + 0.2, 0.3, 0.3);
  const roll = bob.roll + jolt * 0.4 + G2.body.rotation.z * 0.6 + 0.06 * pinned + 0.25 * pulse(tc, T.FALLB, 1.9, 0.3, 0.6);
  camera.position.copy(camPos);
  camera.rotation.set(pitch - bob.pitch + jolt, yaw + Math.PI, roll);
  camera.fov = 72 + bob.fovAdd; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  const toCam = w => camera.worldToLocal(w.clone());

  // ---------- Ego-Arme ----------
  const SL = V(-0.22, -0.32, 0.05), SR = V(0.22, -0.32, 0.05);
  if (tc < T.FALLB + 0.25) {   // rechte Hand hält Timos Handgelenk, linke am Türrahmen
    TIMO.root.updateMatrixWorld(true); const wr = wpos(TIMO.arm[1].hand);
    egoArm(ego[1], true, SR, toCam(wr.add(V(0, 0.03, 0.02))), V(0.5, -1, 0).normalize(), 0.98, 0);
    egoArm(ego[-1], true, SL, toCam(cab(-0.46, 0.55, -1.25)), V(-0.6, -1, 0).normalize(), 0.95, 0);
  } else if (tc < 1.9) {   // fängt sich mit den Händen am Boden ab
    for (const s of [-1, 1]) egoArm(ego[s], true, s < 0 ? SL : SR, toCam(cab(J_FLOOR.x + s * 0.32, 0.02, J_FLOOR.z + 0.05)), V(s * 0.6, -1, 0).normalize(), 0.95, 0);
  } else if (tc > T.PIN && tc < T.JOLT2 + 0.3) {   // stemmt sich gegen Bulles Arm
    BULLE.root.updateMatrixWorld(true); const k = pulse(tc, T.PIN + 0.2, T.JOLT2 + 0.2, 0.3, 0.25);
    for (const s of [-1, 1]) { const el = toCam(wpos(BULLE.arm[s].el)); egoArm(ego[s], k > 0.02, s < 0 ? SL : SR, V(s * 0.25, -0.62, -0.25).lerp(el, k), V(s * 0.6, -1, 0).normalize(), 0.95, 0); }
  } else if (tc > T.LUNGE + 0.5) {   // Hände gehen an Roccos Brust
    ROCCO.root.updateMatrixWorld(true); const k = smooth((tc - T.HANDS + 0.6) / 0.9), r = 0.5 * smooth((tc - T.LUNGE - 0.5) / 0.6);
    const ch = wpos(ROCCO.spine).add(V(0, 0.3, 0));
    for (const s of [-1, 1]) { const tgt = toCam(ch.clone().addScaledVector(rightOf(yaw), s * 0.13)); egoArm(ego[s], true, s < 0 ? SL : SR, V(s * 0.25, -0.55, -0.3).lerp(tgt, Math.max(r * 0.4, k)), V(s * 0.5, -1, 0).normalize(), 0.75 + 0.25 * k, 0); }
  } else { egoArm(ego[-1], false); egoArm(ego[1], false); }

  // ---------- Timo ----------
  { const P = TIMO;
    if (tc < T.YANK + 0.55) {   // hängt, wird bei Riss + Ruck über die Kante gerissen
      const hangW = cab(HANG_X, -1.76, -1.5); const u = s5((tc - T.YANK) / 0.55);
      const inW = cab(0.95, 0.0, -0.95);
      P.root.position.copy(hangW.clone().lerp(inW, u).add(V(0, 0.55 * Math.sin(Math.PI * u) + 0.04 * Math.sin(tc * 5), 0)));
      P.root.rotation.set(-1.2 * Math.sin(Math.PI * u) * 0.6 + G2.body.rotation.x, 0, 0.1 * (1 - u), 'YXZ'); P.root.visible = true;
      poseLoco(P, { v: 0, t: tc, seed: 11, brow: 1, look: -0.5, mouth: 0.6 });
      P.head.rotation.x = -1.05 * (1 - u);
      for (const sd of [-1, 1]) { const L = P.leg[sd]; L.hip.rotation.x = -0.15 + 0.25 * Math.sin(tc * 2.4 + sd); L.kn.rotation.x = 0.35; }
      P.root.updateMatrixWorld(true);
      const hR = cab(J_KNEEL.x + 0.02, 0.06 + 0.25 * smooth(tc / T.SNAP), -1.36); reachArm(P, 1, wpos(P.arm[1].sh).add(V(0, -0.5, 0)).lerp(hR, 1 - u), V(0, 0, 1));
      reachArm(P, -1, wpos(P.arm[-1].sh).add(V(0, -0.5, 0)).lerp(cab(HANG_X - 0.2, 0.03, -1.27), (1 - u) * (tc < T.SNAP ? 1 : 0)), V(0, 0, 1));
    } else {   // liegt, rappelt sich an die Wand, sitzt keuchend
      const sitK = smooth((tc - 1.4) / 1.2); const lp = L2(0.95 + (TF.x - 0.95) * sitK, -0.95 + (TF.z + 0.95) * sitK);
      const y = yawTo(lp, tc < 8 ? J_FLOOR : J_MID) + (tc < 1.6 ? 0.6 : 0);
      setPersonC(P, lp, y, { v: 0, t: tc, seed: 11, brow: 1, look: 0.15, mouth: talking('timo', tc) + (tc < VO.timo_danke + 0.9 ? 0.4 * Math.abs(Math.sin(tc * 7)) : 0) });
      sitPose(P, 1);
      if (tc > T.PIN) handsToHead(P, pulse(tc, T.PIN + 0.3, T.CARD, 0.4, 0.3) * 0.8, y);
    }
  }

  // ---------- Mira ----------
  { let lp, yaw2, st = { v: 0, a: 0, ph: 0 };
    if (tc < T.OUT) { const s = legs(miraLegs, tc); lp = s.pos; st = s;
      const tgt = tc < T.SNAP + 0.3 ? L2(HANG_X, -1.4) : tc < VO.mira_raus - 0.2 ? (tc < T.UP ? TF : R3) : tc < T.RGRAB ? J_MID : R_MIRA;
      yaw2 = yawTo(lp, tgt) + (tc > T.DRAG ? 0.5 * Math.sin(tc * 8) : 0); }
    else { lp = M_DOOR.clone(); yaw2 = yawTo(lp, L2(-0.2, 0.5)); }
    const out = smooth((tc - T.OUT) / 0.5);
    if (tc < T.OUT) setPersonC(MIRA, lp, yaw2, { ...st, t: tc, seed: 1, brow: 0.95, look: tc > T.RGRAB ? 0.5 * Math.sin(tc * 6) : 0, mouth: talking('mira', tc) + (tc > T.RGRAB ? 0.5 : 0), lean: tc > T.DRAG ? -0.2 : 0 });
    else {   // halb draußen: Füße auf der Kante, Oberkörper über dem Abgrund, eine Hand am Türrahmen
      setPersonC(MIRA, lp.clone().add(V(0, 0, -0.12 * out)), yaw2, { v: 0, t: tc, seed: 1, brow: 1, look: 0.3 * Math.sin(tc * 3), mouth: talking('mira', tc) + 0.45 });
      MIRA.root.rotation.set(-0.72 * out + G2.body.rotation.x + 0.06 * Math.sin(tc * 2.3), yaw2, G2.body.rotation.z, 'YXZ');
      MIRA.root.updateMatrixWorld(true);
      reachArm(MIRA, 1, cab(-0.72, 1.25, -1.26), V(0, -1, 0));                  // hält sich am rechten Türpfosten
      const free = tc > T.RTURN ? camera.localToWorld(V(-0.25, -0.05, -1.1)) : wpos(ROCCO.arm[-1].el);
      reachArm(MIRA, -1, wpos(MIRA.arm[-1].sh).add(V(0, -0.5, 0)).lerp(free, 0.9), V(0, -1, 0));
    }
    if (tc > VO.mira_raus - 0.1 && tc < VO.mira_raus + 2.9) gesture(MIRA, pulse(tc, VO.mira_raus, VO.mira_raus + 2.8, 0.25, 0.35), yaw2, tc, 1);
    if (tc > T.SNAP && tc < 3.5) handToMouth(MIRA, pulse(tc, T.SNAP + 0.2, 3.2, 0.25, 0.4), yaw2);
  }

  // ---------- Rocco ----------
  { const s = legs(roccoLegs, tc); const lp = s.pos; let yaw2;
    const tgt = tc < T.UP ? TF : tc < 8.2 ? J_MID : tc < 9.3 ? B3 : tc < T.RGO ? (tc < VO.rocco_bulle + 1 ? J_MID : B3) : tc < T.DRAG ? M3B : tc < T.RTURN ? L2(-0.25, -1.6) : J_PIN.clone().lerp(J_LUNGE, smooth((tc - T.LUNGE) / 1.0));
    yaw2 = yawTo(lp, tgt);
    if (tc > T.RTURN) yaw2 = lerpAng(yawTo(lp, L2(-0.25, -1.6)), yawTo(lp, J_LUNGE), smooth((tc - T.RTURN) / 0.6));
    const grin = (tc > 6.5 && tc < 17) || (tc > VO.rocco_suesse && tc < T.RTURN + 0.4);
    setPersonC(ROCCO, lp, yaw2, { ...s, t: tc, seed: 8, brow: tc > T.RTURN + 0.4 ? 0.85 : grin ? 0.1 : 0.4, mouth: talking('rocco', tc) + (grin ? 0.35 : 0) + (tc > T.RTURN + 0.4 ? 0.45 : 0) });
    ROCCO.root.updateMatrixWorld(true); MIRA.root.updateMatrixWorld(true);
    // packt Mira, zerrt sie, drückt sie raus, löst ihre Finger
    const gk = pulse(tc, T.RGRAB - 0.15, T.RTURN, 0.25, 0.4);
    if (gk > 0.01) { const tgtL = tc < T.OUT ? wpos(MIRA.arm[-1].el) : cab(-0.68, 1.22, -1.22); const tgtR = tc < T.OUT ? wpos(MIRA.spine).add(V(0, 0.25, 0)) : wpos(MIRA.arm[-1].el);
      reachArm(ROCCO, 1, wpos(ROCCO.arm[1].sh).add(V(0, -0.55, 0)).lerp(tgtL, gk), V(0, -1, 0));
      reachArm(ROCCO, -1, wpos(ROCCO.arm[-1].sh).add(V(0, -0.55, 0)).lerp(tgtR, gk), V(0, -1, 0)); }
    // hebt die Hände leicht, als Julian vor ihm steht
    const hk = pulse(tc, T.RTURN + 0.5, 60, 0.4, 0.3); if (hk > 0.01) for (const sd of [-1, 1]) reachArm(ROCCO, sd, wpos(ROCCO.arm[sd].sh).add(V(0, -0.55, 0)).lerp(wpos(ROCCO.arm[sd].sh).addScaledVector(fwdOf(yaw2), 0.3).add(V(0, -0.2, 0)), hk), V(0, -1, 0));
    if (tc > VO.rocco_bulle && tc < VO.rocco_bulle + 2.2) point(ROCCO, pulse(tc, VO.rocco_bulle + 0.9, VO.rocco_bulle + 2.0, 0.2, 0.3), yaw2, camera.position.clone().add(V(0, -0.7, 0)));
  }

  // ---------- Bulle ----------
  { const s = legs(bulleLegs, tc); const lp = s.pos; const tgt = tc < 8.2 ? J_MID : tc < 9.3 ? R3 : tc < T.JOLT2 ? J_MID.clone().lerp(J_PIN, smooth((tc - T.PIN) / 0.6)) : J_LUNGE;
    const yaw2 = yawTo(lp, tgt);
    setPersonC(BULLE, lp, yaw2, { ...s, t: tc, seed: 5, brow: -0.45, look: 0, mouth: 0.33 });
    const gk = pulse(tc, T.PIN, T.JOLT2 + 0.05, 0.3, 0.2);
    if (gk > 0.01) { BULLE.root.updateMatrixWorld(true); for (const sd of [-1, 1]) reachArm(BULLE, sd, wpos(BULLE.arm[sd].sh).add(V(0, -0.55, 0)).lerp(camera.localToWorld(V(sd * 0.12, -0.32, -0.1)), gk), V(0, -1, 0).addScaledVector(rightOf(yaw2), -sd * 0.7).normalize()); }
    else if (tc < T.BGO) crossArms(BULLE, yaw2);
    kneelPose(BULLE, smooth((tc - T.JOLT2 - 0.1) / 0.35));   // rutscht weg, landet auf einem Knie
  }

  // ---------- Gondel 3: Kalle und Oma Ruth an der vorderen Scheibe ----------
  { const k3 = V(-0.42, 0, 0.72), r3 = V(0.42, 0, 0.78);
    for (const [P, lp, sd] of [[KALLE, k3, 3], [RUTH, r3, 7]]) { const w = cab3(lp.x, 0, lp.z); P.root.position.copy(w); P.root.rotation.set(G3.body.rotation.x, 0, 0, 'YXZ'); poseLoco(P, { v: 0, t: tc, seed: sd, brow: 1, look: 0.2, mouth: talking(P === KALLE ? 'kalle' : 'ruth', tc) }); P.root.visible = true; P.root.updateMatrixWorld(true);
      const hit = P === KALLE ? pulse(tc, T.G3STOP - 0.5, T.CARD, 0.3, 0.3) : pulse(tc, VO.ruth_hilf - 0.3, T.CARD, 0.3, 0.3);
      for (const s of [-1, 1]) { const ph = Math.max(0, Math.sin(tc * 7 + s * 1.6)); const g = cab3(lp.x + s * 0.18, 1.45 + 0.05 * ph, 1.22 - 0.12 * ph); if (hit > 0.01) reachArm(P, s, wpos(P.arm[s].sh).add(V(0, -0.5, 0)).lerp(g, hit), V(0, -1, 0)); } }
  }

  // ---------- Bahnsteig ----------
  const G2w = G2.root.position.clone().setY(0);
  const shock = t0 => pulse(tc, t0, t0 + 2.2, 0.25, 0.6);
  for (const c of crowd) {
    let p = c.pos.clone(); let st = { v: 0, a: 0, ph: 0 };
    if (c.step) { const jj = jostle(c, tc, 0, 0.1); p.add(jj.off); st = { v: jj.v, a: 0, ph: jj.ph }; }
    const y = yawTo(p, G2w) + noise(tc, 0.6, c.seed) * 0.18;
    setPerson(c.P, p, y, { ...st, t: tc, seed: c.seed, look: 0.12 + noise(tc, 0.9, c.seed) * 0.15, brow: 0.8, mouth: (tc > T.SNAP && tc < T.SNAP + 1.6) || (tc > T.OUT && tc < T.OUT + 1.4) ? 0.8 : 0 });
    const k = Math.max(shock(T.SNAP + c.react), shock(T.OUT + c.react), shock(T.JOLT2 + c.react));
    if (c.hands === 'head') handsToHead(c.P, k, y); else handToMouth(c.P, k, y);
  }
}
const out = document.createElement('canvas'); out.width = W * SS; out.height = H * SS; const octx = out.getContext('2d'); octx.setTransform(SS, 0, 0, SS, 0, 0);
function drawFrame(t) {
  window.__tc = Math.min(t, T.CARD);
  applyFrame(t); applyFrame(t);   // 2× damit Blickziele die aktuellen Positionen haben
  composer.render();
  octx.filter = 'contrast(1.12) saturate(0.88)'; octx.drawImage(renderer.domElement, 0, 0, W, H); octx.filter = 'none';
  const vg = octx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  if (t < T.CARD) { overlay(octx, t); nameTags(octx, t); frozen = null; } else endCard(octx, t);
}
window.renderAt = async (t, q = 0.92) => { drawFrame(t); return out.toDataURL('image/jpeg', q); };
window.renderPNG = async t => { drawFrame(t); return out.toDataURL('image/png'); };
window.TIMES = { ...T, VO, END };
window.traceAt = t => { window.__tc = Math.min(t, T.CARD); applyFrame(t); applyFrame(t); const q = camera.quaternion; return [camera.position.x, camera.position.y, camera.position.z, q.x, q.y, q.z, q.w]; };
window.dbgAt = t => { window.traceAt(t); const f = v => v.toArray().map(x => x.toFixed(2)).join(','); return `cam ${f(camera.position)} | mira ${f(MIRA.root.position)} | rocco ${f(ROCCO.root.position)} | timo ${f(TIMO.root.position)}`; };
window.nearAt = t => [];
window.voicePan = () => { const SPK = { mira: MIRA, rocco: ROCCO, timo: TIMO, kalle: KALLE, ruth: RUTH }; return window.VOICE_LINES.map(l => { if (l.who === 'ansage') return { k: l.k, pan: 0, dist: 0 }; const m = (l.a + l.b) / 2; window.traceAt(m); const hp = wpos(SPK[l.who].head); const q = camera.worldToLocal(hp.clone()); const d = q.length(); return { k: l.k, pan: Math.max(-1, Math.min(1, q.x / Math.max(0.6, Math.hypot(q.x, q.z)))), behind: q.z > 0, dist: +d.toFixed(2) }; }); };
window.debugView = (t, p, l) => { window.__tc = Math.min(t, T.CARD); applyFrame(t); applyFrame(t); camera.position.set(...p); camera.lookAt(...l); camera.updateMatrixWorld(true); composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); return out.toDataURL('image/jpeg', 0.9); };
window.__glLost = () => renderer.getContext().isContextLost();
window.VIDEO_READY = true;
