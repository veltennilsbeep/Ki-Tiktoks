// Spiel 1 „Die Gondel“ – Teil 2 „Übergewicht“. EINE durchgehende Einstellung aus Julians Sicht.
// Hook: Julian springt in die abfahrende Gondel 2. Drinnen: Rocco, Bulle, Mira, Timo. Übergewicht, Rocco stößt Timo raus.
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
  DEP: 0.3,            // Gondel 2 fährt los
  JUMP: 0.85,          // Julian springt von der Kante
  CATCH: 1.15,         // Hände auf dem Kabinenboden, Beine über dem Abgrund
  PULL0: 2.75, PULL1: 3.55,   // Mira zieht ihn rein
  DCLOSE: 3.75,        // Tür schließt
  SAG: 4.6,            // Gondel bleibt ruckartig stehen und sackt ab
  LEVER: 15.0,         // Rocco reißt den Not-Hebel, Tür auf
  BGRAB: 16.55,        // Bulle packt Julian am Kragen
  BPUSH: 16.85,        // drückt ihn an die offene Tür
  BREL: 19.55,         // Bulle lässt los (Mira zerrt an ihm)
  RGO: 23.15,          // Rocco geht auf Timo los
  RGRAB: 24.35,        // packt Timo
  DRAG: 24.75,         // zerrt ihn zur Tür
  PUSH: 26.0,          // stößt ihn raus
  HANG: 26.5,          // Timo hängt an der Kante
  KNEEL: 26.35,        // Julian stürzt zur Tür und kniet
  BOOT: 31.5,          // Roccos Stiefel neben Timos Fingern
  SLIP: 39.9,          // Timos linke Hand rutscht ab, Gondel ruckt
  REACH: 40.1,         // Julian streckt die Hand aus
  CARD: 41.6,
};
const VO = { mira_halt: 0.7, ansage_ueber: 5.0, mira_fuenf: 7.75, timo_leicht: 11.3, rocco_neue: 15.1, mira_los: 17.5, timo_bitte: 19.6, rocco_dann: 23.1, timo_hoch: 27.9, rocco_lass: 31.0, mira_seil: 34.2, ansage_zehn: 37.0, frage: T.CARD + 0.2 };
const END = VO.frage + 4.0 + 0.3;
window.DURATION = END;
// Untertitel: 2–4 Wörter, Zeiten aus den ElevenLabs-Wortzeiten (relativ zur Datei). *Wort* = gelb
const WORDS = {
  mira_halt: [['*Julian!*', 0.16, 0.92], ['Halt dich *fest!*', 1.12, 2.48]],
  ansage_ueber: [['Gondel *zwei.*', 0.161, 1.281], ['*Übergewicht.*', 1.601, 2.561]],
  mira_fuenf: [['Wir sind *fünf!*', 0.08, 1.04], ['Wenn keiner rausgeht,', 1.2, 2.12], ['stürzen wir *alle ab!*', 2.16, 3.36]],
  timo_leicht: [['Ich… ich bin', 0.08, 0.8], ['ganz *leicht!*', 0.88, 1.72], ['Ich bleib ganz still', 1.92, 2.8], ['in der *Ecke!*', 2.84, 3.76]],
  rocco_neue: [['Der *Neue*', 0.24, 0.96], ['*fliegt.*', 1.12, 2.16]],
  mira_los: [['*Lass ihn los!*', 0.16, 1.6]],
  timo_bitte: [['*Bitte…*', 0.08, 0.72], ['hört auf!', 0.96, 1.84], ['Ich hab eine', 2.08, 2.56], ['kleine *Tochter!*', 2.64, 3.84]],
  rocco_dann: [['Dann eben *du.*', 1.12, 2.56]],
  timo_hoch: [['*Julian,* bitte!', 0.16, 1.48], ['Zieh mich *hoch!*', 1.68, 2.8]],
  rocco_lass: [['Lass ihn.', 0.432, 1.2], ['Oder du *gehst mit.*', 1.52, 2.88]],
  mira_seil: [['Wenn du ihn *hochziehst,*', 0.08, 1.16], ['reißt das *Seil!*', 1.2, 2.48]],
  ansage_zehn: [['Gondel zwei.', 0.161, 1.087], ['Noch *zehn Sekunden.*', 1.367, 2.807]],
};
const WHO = { mira_halt: 'mira', mira_fuenf: 'mira', mira_los: 'mira', mira_seil: 'mira', ansage_ueber: 'ansage', ansage_zehn: 'ansage', timo_leicht: 'timo', timo_bitte: 'timo', timo_hoch: 'timo', rocco_neue: 'rocco', rocco_dann: 'rocco', rocco_lass: 'rocco' };
const CAPS = []; for (const [k, ws] of Object.entries(WORDS)) ws.forEach(([txt, a, b], i) => { const st = VO[k] + a - 0.04; const nx = ws[i + 1] ? VO[k] + ws[i + 1][1] - 0.04 : VO[k] + b + 0.3; CAPS.push([st, Math.min(nx, VO[k] + b + 0.45), WHO[k], txt]); });
const DL = Object.entries(WORDS).map(([k, ws]) => [VO[k] + ws[0][1], VO[k] + ws[ws.length - 1][2], WHO[k], k]);
window.VOICE_LINES = DL.map(d => ({ k: d[3], who: d[2], a: d[0], b: d[1] }));
const TAGS = [[1.35, 2.7, 'mira', 'MIRA', '342'], [4.0, 5.4, 'rocco', 'ROCCO', '017'], [11.9, 13.8, 'timo', 'TIMO', '133']];
window.VOTE = { kicker: 'Deine Entscheidung', title: ['Würdest du', 'eher …'], A: ['Timo hochziehen', 'egal, was Rocco sagt'], B: ['Loslassen', 'damit das Seil hält'], popA: 0.587, popB: 1.8 };

// ================= GONDEL 2 (fährt ab, bleibt über dem Abgrund stehen) =================
const G2 = makeGondola(0x3db8ff, '2');
const signMat = G => G.sign.material[5];
// Weg auf dem Seil: anfahren (1,4 m/s²), rollen, bei SAG abrupt stehen
const A_ACC = 1.4, V_MAX = 1.4, tA = V_MAX / A_ACC;
const travel = t => { const u = Math.max(0, Math.min(t, T.SAG) - T.DEP); return u < tA ? 0.5 * A_ACC * u * u : 0.5 * A_ACC * tA * tA + V_MAX * (u - tA); };
const S_STOP = travel(T.SAG);
// Ruck-Ereignisse: [Zeit, Absacken in m, Stärke des Schaukelns]
const JOLTS = [[T.SAG, 0.42, 1.0], [T.PUSH + 0.05, 0.1, 0.55], [T.SLIP, 0.16, 0.8]];
function placeG2(t) {
  const b = G2.body, root = G2.root; b.rotation.set(0, 0, 0); b.position.set(0, 0, 0);
  const s = travel(t); const z = DOCK.z + s; const zc = Math.max(z, 2.25);
  let y = (z <= 2.25 ? CABLE_Y : cableY(zc));
  let rx = 0, rz = 0;
  if (t > T.DEP && t < T.SAG) { const u = t - T.DEP; rx = -0.05 * smooth(u / 0.6) * Math.exp(-u * 0.7) + 0.012 * Math.sin(u * 2.6); }
  for (const [tj, drop, amp] of JOLTS) if (t > tj) { const u = t - tj; y -= drop * smooth(u / 0.1); rx += amp * 0.075 * Math.exp(-u * 1.0) * Math.sin(u * 3.2); rz += amp * 0.03 * Math.exp(-u * 0.9) * Math.sin(u * 2.7 + 0.6); }
  if (t > T.SAG) rz += 0.006 * Math.sin(t * 1.3) + 0.004 * Math.sin(t * 2.9);   // leises Pendeln im Hängen
  // ab Timos Hängen: Gewicht an der Tür zieht die Kabine leicht nach vorn
  if (t > T.HANG) rx -= 0.025 * smooth((t - T.HANG) / 0.6);
  root.position.set(0, y, z); b.rotation.set(rx, 0, rz);
  G2.setDoor(t < T.DCLOSE ? 1 : t < T.LEVER + 0.35 ? 1 - smooth((t - T.DCLOSE) / 0.55) : smooth((t - T.LEVER - 0.35) / 0.5));
  // Schild: ab Übergewicht rot blinkend
  const sm = signMat(G2); const al = t > T.SAG + 0.1 && Math.sin((t - T.SAG) * 9) > -0.2;
  sm.emissive.setRGB(al ? 1 : 1, al ? 0.15 : 1, al ? 0.15 : 1); sm.emissiveIntensity = al ? 0.9 : 0.55;
  root.updateMatrixWorld(true);
}
// Punkt in Kabinen-Koordinaten (x quer, y über dem Boden, z: Tür bei -1,3) → Welt
const cab = (x, y, z) => G2.cabin.localToWorld(V(x, CAB.FLOOR + y, z));
const cabFloorY = () => cab(0, 0, 0).y;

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
// Timo: schmal, Brille, zerzauste Haare – der Sympathieträger dieser Folge
const TIMO = makePerson({ num: '133', skin: SKINS[3], hair: 'quiff', hairC: HAIRC[2], glasses: true, height: 0.97 });
for (const P of [MIRA, KALLE, ROCCO, BULLE, RUTH, TIMO]) scene.add(P.root);
const GUARD_POS = [[-10.1, -12.5], [-10.1, -8.8], [-10.1, -5.0], [-10.1, -1.6], [10.1, -12.5], [10.1, -8.8], [10.1, -5.0], [10.1, -1.6], [-5, -14.3], [0, -14.3], [5, -14.3], [-5.4, -0.7], [5.4, -0.7]];
const guards = GUARD_POS.map(() => { const G = makePerson({ type: 'guard' }); scene.add(G.root); return G; });

// Menge auf dem Bahnsteig: schaut der Gondel hinterher, erschrickt bei jedem Ruck
const crowd = [];
for (let i = 0; i < 34; i++) {
  const fem = r2() < 0.45; const hair = fem ? ['bun', 'long', 'bob', 'short', 'curly'][Math.floor(r2() * 5)] : ['short', 'quiff', 'bald', 'curly', 'buzz'][Math.floor(r2() * 5)];
  const P = makePerson({ num: uniqNum(), skin: SKINS[Math.floor(r2() * SKINS.length)], hair, hairC: HAIRC[Math.floor(r2() * HAIRC.length)], female: fem, beard: !fem && r2() < 0.25, height: 0.94 + r2() * 0.12 });
  scene.add(P.root);
  let x, z; do { x = -8.6 + r2() * 17.2; z = -0.75 - r2() * 6.5 - (Math.abs(x) < 2.6 ? 0.6 : 0); } while ((Math.abs(x + 0.15) < 2.4 && z > -3.4) || (Math.abs(x + 2.2) < 0.9 && z > -1.8));
  crowd.push({ P, pos: V(x, 0, z), seed: r2() * 10, react: 0.15 + r2() * 0.35, hands: r2() < 0.5 ? 'head' : 'mouth', step: r2() < 0.4 });
}
const KALLE_P = V(-2.6, 0, -0.85), RUTH_P = V(-1.75, 0, -0.95);

// ================= WEGE IN DER KABINE (Kabinen-Koordinaten x, z) =================
const L2 = (x, z) => V(x, 0, z);
// Julian
const J_HANG = L2(-0.05, -1.66);        // Oberkörper über der Kante
const J_IN = L2(-0.12, -0.52);          // steht drin
const J_DOOR = L2(-0.08, -1.12);        // an die Tür gedrückt
const J_BACK = L2(-0.18, -0.72);        // wieder drin
const J_KNEEL = L2(0.2, -1.12);        // kniet an der Tür
// Mira
const M_DOOR = L2(-0.34, -0.62), M_IN = L2(-0.78, -0.18), M_PULLB = L2(-0.62, -0.32), M_SIDE = L2(-0.5, -0.92);
// Rocco
const R0 = L2(0.42, 0.72), R_LEV = L2(0.95, 0.52), R_TIMO = L2(0.78, -0.18), R_DOOR = L2(0.62, -0.92), R_BOOT = L2(0.82, -1.02);
// Bulle
const B0 = L2(-0.6, 0.78), B_PUSH = L2(-0.14, 0.24), B_BACK = L2(-0.55, 0.55);
// Timo
const TM0 = L2(1.02, -0.86), TM_DOOR = L2(0.3, -1.1);
const HANG_X = 0.26;

function stepState(A, B, t0, dur, t) {
  const k = smooth((t - t0) / dur), d = A.distanceTo(B);
  const v = (smooth((t + 1 / 60 - t0) / dur) - smooth((t - 1 / 60 - t0) / dur)) * d * 30;
  return { pos: A.clone().lerp(B, k), v, a: 0, ph: k * d * 2 * Math.PI / 1.1, moving: v > 0.05 };
}
// mehrere Etappen hintereinander: [[t0, dur, A, B], …]
function legs(L, t) { let st = { pos: L[0][2].clone(), v: 0, a: 0, ph: 0, moving: false }, ph = 0;
  for (const [t0, dur, A, B] of L) { if (t < t0) break; const s = stepState(A, B, t0, dur, t); st = { ...s, ph: ph + s.ph }; ph += A.distanceTo(B) * 2 * Math.PI / 1.1 * (t >= t0 + dur ? 1 : 0); }
  return st; }
const miraLegs = [[T.PULL0 - 0.1, 0.6, M_DOOR, M_IN], [T.BGRAB + 0.9, 0.5, M_IN, M_PULLB], [T.BREL + 0.3, 0.6, M_PULLB, M_IN], [T.KNEEL + 0.2, 0.8, M_IN, M_SIDE]];
const roccoLegs = [[T.LEVER - 0.75, 0.6, R0, R_LEV], [T.LEVER + 0.6, 0.6, R_LEV, R0], [T.RGO, 1.1, R0, R_TIMO], [T.DRAG, 1.0, R_TIMO, R_DOOR], [T.HANG + 0.4, 0.8, R_DOOR, R_BOOT]];
const bulleLegs = [[T.BGRAB - 0.5, 0.75, B0, B_PUSH], [T.BPUSH, 0.75, B_PUSH, L2(-0.12, -0.36)], [T.BREL, 0.9, L2(-0.12, -0.36), B_BACK]];
const timoLegs = [[T.DRAG + 0.05, 0.95, TM0, TM_DOOR]];

const ego = makeEgoArms(camera, SKINS[1], '271');
enableShadows(scene);
scene.traverse(o => { if (o.isMesh && o.geometry && o.geometry.type === 'CircleGeometry' && o.material.isMeshBasicMaterial) o.castShadow = false; });

// ================= BLICK-REGIE =================
const head = P => { P.root.updateMatrixWorld(true); return new THREE.Vector3().setFromMatrixPosition(P.head.matrixWorld); };
const timoHead = () => head(TIMO);
const LOOK = [   // [Start, Dauer, Ziel, -] – weiche Kopfdrehungen (Smootherstep)
  [0, 0, t => cab(0.05 + 0.55 * t, 1.25, 0.2), 0],                 // auf die abfahrende Gondel zu, leicht nach links
  [T.JUMP - 0.05, 0.32, () => cab(-0.1, 0.55, -0.7), 0],            // Sprung: Mira an der Tür
  [1.3, 0.75, () => V(-0.4, 0.2, -2.2), 0],                         // Blick zurück: Bahnsteig, Lücke, Abgrund
  [2.05, 0.7, () => head(MIRA), 0],
  [T.PULL0 + 0.0, 0.95, () => cab(0.05, 1.45, 0.9), 0],             // hochgezogen, Blick in die Kabine
  [3.75, 0.8, () => head(ROCCO), 0],
  [T.SAG + 0.15, 0.55, () => cab(0, 1.75, 1.2), 0],                  // rote Warnlampe an der Stirnwand
  [VO.mira_fuenf - 0.15, 0.7, () => head(MIRA), 0],
  [VO.timo_leicht - 0.45, 1.55, timoHead, 0],                        // Timo in der Ecke
  [VO.rocco_neue - 0.3, 1.0, () => head(ROCCO), 0],
  [T.BGRAB - 0.35, 0.55, () => head(BULLE), 0],
  [17.85, 1.2, () => cab(1.4, -1.6, -6.2), 0],                      // über die Schulter: Bahnsteig weit weg, Abgrund darunter
  [19.3, 1.45, timoHead, 0],                               // Timo fleht
  [T.RGO + 0.1, 0.8, () => head(ROCCO), 0],
  [T.DRAG + 0.2, 0.8, timoHead, 0],
  [T.PUSH + 0.05, 0.78, () => cab(HANG_X, -0.5, -1.62), 0],           // Timo hängt an der Kante
  [T.BOOT - 1.05, 1.2, () => head(ROCCO), 0],
  [VO.mira_seil - 0.75, 1.15, () => head(MIRA), 0],
  [VO.mira_seil + 2.1, 0.7, () => cab(-0.3, 0.05, -1.2), 0],          // Blick über den Boden zurück zur Kante
  [VO.mira_seil + 2.8, 0.7, () => cab(HANG_X, -0.5, -1.62), 0],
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
  if (t < 2.4) { ctx.save(); ctx.globalAlpha = smooth(t / 0.25) * (1 - smooth((t - 2.0) / 0.4)); ctx.font = '900 46px Anton'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.fillStyle = '#ffd93b'; ctx.strokeStyle = '#000'; ctx.lineWidth = 9; ctx.strokeText('SPIEL 1 · TEIL 2', W / 2, 250); ctx.fillText('SPIEL 1 · TEIL 2', W / 2, 250); ctx.restore(); }
  if (t > T.SAG + 0.2) {
    const txt = 'MAX 4  ·  DRIN: 5'; const red = t < T.SAG + 3.2 ? Math.abs(Math.sin((t - T.SAG) * 7)) > 0.45 : true;
    ctx.save(); ctx.globalAlpha = smooth((t - T.SAG - 0.2) / 0.25); ctx.font = '900 50px Montserrat'; const w = ctx.measureText(txt).width + 80; const x = (W - w) / 2, y = 190;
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
  placeG2(tc);
  const floorY = cabFloorY();
  // Warnlampe
  const wOn = tc > T.SAG + 0.1 && Math.sin((tc - T.SAG) * 9) > -0.2; warnMat.emissiveIntensity = wOn ? 2.2 : 0.05; warnLight.intensity = wOn ? 5 : 0;
  leverG.userData.h.rotation.x = -1.1 * smooth((tc - T.LEVER + 0.1) / 0.2);

  // Wachen
  GUARD_POS.forEach(([x, z], k) => { const p = V(x, 0, z); setPerson(guards[k], p, yawTo(p, V(x * 0.3, 0, 4)), { v: 0, t: tc + k, seed: k * 3, look: noise(tc, 0.3, k) * 0.45 }); });

  // ---------- Ich (Kamera) ----------
  let camPos, me = { v: 0, ph: 0, a: 0 }, bobOn = 1, kneelH = 0;
  const RUN0 = V(-0.15, 0, -2.25), EDGE = V(-0.08, 0, -0.06);
  if (tc < T.JUMP) {   // Sprint zur Kante
    const u = tc / T.JUMP; const p = RUN0.clone().lerp(EDGE, u * (0.82 + 0.18 * u)); me = { v: 3.3, ph: tc * 11.5, a: 1.5 };
    camPos = V(p.x, 1.6, p.z);
  } else if (tc < T.CATCH) {   // Flug: Bogen von der Kante zur Kabinenkante
    const u = (tc - T.JUMP) / (T.CATCH - T.JUMP); const A = V(EDGE.x, 1.6, EDGE.z), B = cab(J_HANG.x, 0.34, J_HANG.z);
    camPos = A.clone().lerp(B, s5(u)).add(V(0, 0.28 * Math.sin(Math.PI * u), 0)); bobOn = 0;
  } else if (tc < T.PULL0) {   // hängt mit dem Oberkörper auf dem Boden, Beine baumeln
    const u = tc - T.CATCH; camPos = cab(J_HANG.x + 0.02 * Math.sin(u * 3.1), 0.34 - 0.09 * Math.exp(-u * 4) * Math.cos(u * 9) - 0.03 * Math.sin(u * 2.2), J_HANG.z + 0.02 * Math.sin(u * 2.5)); bobOn = 0;
  } else if (tc < T.PULL1) {   // reingezogen: über die Kante aufs Knie, dann hoch
    const u = (tc - T.PULL0) / (T.PULL1 - T.PULL0); const A = cab(J_HANG.x, 0.34, J_HANG.z), M = cab(-0.08, 0.95, -0.95), B = cab(J_IN.x, 1.56, J_IN.z);
    camPos = u < 0.5 ? A.clone().lerp(M, s5(u / 0.5)) : M.clone().lerp(B, s5((u - 0.5) / 0.5)); bobOn = 0;
  } else {
    // drin: stehen – gegen die Tür gedrückt – zurück – an der Tür knien
    let lp, h = 1.56;
    if (tc < T.BPUSH) lp = J_IN.clone();
    else if (tc < T.BREL) { const st = stepState(J_IN, J_DOOR, T.BPUSH, 0.75, tc); lp = st.pos; me = { v: st.v, ph: st.ph, a: 0 }; h = 1.56 - 0.12 * smooth((tc - T.BPUSH) / 0.6); }
    else if (tc < T.KNEEL) { const st = stepState(J_DOOR, J_BACK, T.BREL, 0.6, tc); lp = st.pos; me = { v: st.v, ph: st.ph, a: 0 }; h = 1.44 + 0.12 * smooth((tc - T.BREL) / 0.5); }
    else { const st = stepState(J_BACK, J_KNEEL, T.KNEEL, 0.75, tc); lp = st.pos; me = { v: st.v * 0.6, ph: st.ph, a: 0 }; kneelH = smooth((tc - T.KNEEL - 0.25) / 0.7); h = lerp(1.56, 0.88, kneelH); }
    camPos = cab(lp.x, h, lp.z);
  }
  const [ly, lp0] = lookAt(tc, camPos);
  let yaw = ly + noise(tc, 0.45, 2) * 0.008, pitch = THREE.MathUtils.clamp(lp0 + noise(tc, 0.6, 8) * 0.006, -1.25, 0.75);
  let jolt = 0; for (const [tj, , amp] of JOLTS) if (tc > tj) { const u = tc - tj; jolt += amp * 0.06 * Math.exp(-u * 5) * Math.sin(u * 30); }
  if (tc > T.CATCH && tc < T.CATCH + 0.6) { const u = tc - T.CATCH; jolt += 0.07 * Math.exp(-u * 7) * Math.sin(u * 32); }
  if (tc > T.BPUSH && tc < T.BPUSH + 0.6) { const u = tc - T.BPUSH; jolt += 0.05 * Math.exp(-u * 6) * Math.sin(u * 25); }
  const bob = egoBob(me.v * bobOn, me.ph, me.a, tc);
  const right = rightOf(yaw);
  camPos.add(V(0, bob.up, 0)).addScaledVector(right, bob.side);
  // gegen die Tür gedrückt: Oberkörper hängt leicht nach hinten raus
  const lean = pulse(tc, T.BPUSH + 0.3, T.BREL, 0.5, 0.4); camPos.addScaledVector(fwdOf(yaw), -0.22 * lean);
  const over = Math.max(0.5 * pulse(tc, VO.timo_hoch + 0.6, T.BOOT + 0.1, 0.6, 0.45), smooth((tc - T.REACH) / 1.1)); if (over > 0.001) camPos.add(cab(J_KNEEL.x, 0, -1.3).sub(cab(J_KNEEL.x, 0, J_KNEEL.z)).setY(0).normalize().multiplyScalar(0.16 * over)).add(V(0, -0.14 * over, 0));
  const roll = bob.roll + jolt * 0.4 + 0.05 * lean * Math.sin(tc * 2.1) + G2.body.rotation.z * 0.6;
  camera.position.copy(camPos);
  camera.rotation.set(pitch - bob.pitch + jolt + 0.08 * lean, yaw + Math.PI, roll);
  camera.fov = 72 + bob.fovAdd + 4 * pulse(tc, T.JUMP, T.CATCH + 0.2, 0.15, 0.3); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  const toCam = w => camera.worldToLocal(w.clone());

  // ---------- Ego-Arme ----------
  const SL = V(-0.22, -0.32, 0.05), SR = V(0.22, -0.32, 0.05);
  if (tc < T.JUMP) { for (const s of [-1, 1]) { const sw = Math.sin(me.ph + (s > 0 ? Math.PI : 0)); egoArm(ego[s], true, s < 0 ? SL : SR, V(s * 0.24, -0.42 + 0.1 * Math.max(0, sw), -0.32 - 0.24 * sw), V(0, -1, 0), 0.85, 0); } }
  else if (tc < T.PULL1 + 0.1) {   // Hände auf dem Kabinenboden (links: Mira hält das Handgelenk)
    const k = smooth((tc - T.JUMP) / 0.25);
    for (const s of [-1, 1]) { const hw = cab(J_HANG.x + s * 0.3, 0.03, -1.22 + (s < 0 ? 0.12 : 0)); let hl = toCam(hw); if (tc > T.PULL0) hl.lerp(V(s * 0.25, -0.45, -0.35), smooth((tc - T.PULL0 - 0.3) / 0.5));
      egoArm(ego[s], true, s < 0 ? SL : SR, V(s * 0.24, -0.15, -0.5).lerp(hl, k), V(s * 0.6, -1, 0.2).normalize(), 0.9, 0); } }
  else if (tc > T.BGRAB && tc < T.BREL + 0.25) {   // an Bulles Unterarmen festkrallen
    BULLE.root.updateMatrixWorld(true); const k = pulse(tc, T.BGRAB, T.BREL, 0.3, 0.25);
    for (const s of [-1, 1]) { const el = toCam(wpos(BULLE.arm[s].el)); egoArm(ego[s], k > 0.02, s < 0 ? SL : SR, V(s * 0.25, -0.62, -0.25).lerp(el, k), V(s * 0.6, -1, 0).normalize(), 0.95, 0); } }
  else if (tc > T.KNEEL + 0.4) {   // kniet: links am Türrahmen, rechts Richtung Timo
    const kL = smooth((tc - T.KNEEL - 0.5) / 0.5);
    egoArm(ego[-1], true, SL, V(-0.25, -0.62, -0.25).lerp(toCam(cab(-0.66, 0.55, -1.25)), kL), V(-0.6, -1, 0).normalize(), 0.95, 0);
    const reachK = Math.max(0.55 * pulse(tc, VO.timo_hoch + 0.6, T.BOOT + 0.1, 0.6, 0.45), smooth((tc - T.REACH) / 1.1));
    const tgt = cab(HANG_X + 0.02, 0.02 - 0.06 * smooth((tc - T.REACH) / 1.1), -1.4);
    egoArm(ego[1], reachK > 0.02, SR, V(0.25, -0.6, -0.25).lerp(toCam(tgt), reachK), V(0.5, -1, 0).normalize(), 0.3 + 0.4 * reachK, 0);
  } else { egoArm(ego[-1], false); egoArm(ego[1], false); }

  // ---------- Mira ----------
  { let lp, yaw2, st = { v: 0, a: 0, ph: 0 }, kn = 0, look = 0;
    if (tc < T.PULL0 - 0.1) { lp = M_DOOR.clone(); yaw2 = Math.PI; kn = smooth((tc - 0.35) / 0.5) * (1 - smooth((tc - T.PULL0) / 0.5)); look = 0.35; }
    else { const s = legs(miraLegs, tc); lp = s.pos; st = s; kn = (1 - smooth((tc - T.PULL0) / 0.5));
      const tgt = tc < T.BGRAB ? J_IN : tc < T.BREL + 0.4 ? B_PUSH : tc < VO.mira_seil - 0.4 ? TM0.clone().lerp(L2(HANG_X, -1.4), smooth((tc - T.PUSH) / 0.6)) : J_KNEEL;
      yaw2 = s.moving ? Math.atan2(s.pos.x - M_IN.x, s.pos.z - M_IN.z) * 0 + yawTo(lp, tgt) : yawTo(lp, tgt); }
    setPersonC(MIRA, lp, yaw2, { ...st, t: tc, seed: 1, brow: 0.95, look, mouth: talking('mira', tc) });
    kneelPose(MIRA, kn);
    if (kn > 0.05) { // beide Hände um Julians linkes Handgelenk
      const wr = cab(J_HANG.x - 0.3, 0.06, -1.15); const pull = smooth((tc - T.PULL0) / 0.6); wr.lerp(cab(-0.2, 0.75, -0.75), pull);
      for (const s of [-1, 1]) reachArm(MIRA, s, wpos(MIRA.arm[s].sh).add(V(0, -0.5, 0)).lerp(wr.clone().add(V(s * 0.04, 0, 0)), smooth((tc - 0.75) / 0.35)), V(0, -1, 0)); }
    if (tc > T.BGRAB + 1.0 && tc < T.BREL + 0.3) { const k = pulse(tc, T.BGRAB + 1.1, T.BREL + 0.1, 0.3, 0.3); BULLE.root.updateMatrixWorld(true); const e = wpos(BULLE.arm[-1].el); for (const s of [-1, 1]) reachArm(MIRA, s, wpos(MIRA.arm[s].sh).add(V(0, -0.5, 0)).lerp(e.clone().add(V(0, s * 0.05, 0)), k), V(0, -1, 0)); }
    if (tc > T.PUSH - 0.1 && tc < VO.mira_seil - 0.3) handToMouth(MIRA, pulse(tc, T.PUSH, VO.mira_seil - 0.5, 0.25, 0.4), yaw2);
    if (tc > VO.mira_seil - 0.3) gesture(MIRA, pulse(tc, VO.mira_seil - 0.1, VO.mira_seil + 2.6, 0.3, 0.4), yaw2, tc, 2);
    if (tc > VO.mira_fuenf - 0.2 && tc < VO.mira_fuenf + 3.5) gesture(MIRA, pulse(tc, VO.mira_fuenf, VO.mira_fuenf + 3.3, 0.25, 0.35), yaw2, tc, 1);
  }

  // ---------- Rocco ----------
  { const s = legs(roccoLegs, tc); const lp = s.pos; let yaw2;
    const tgt = tc < 4.4 ? J_IN : tc < T.LEVER - 0.8 ? (tc < VO.timo_leicht + 1 ? TM0 : J_IN) : tc < T.LEVER + 0.5 ? L2(1.6, 0.55) : tc < T.RGO - 0.3 ? J_IN : tc < T.PUSH ? TIMO_LP() : tc < T.BOOT - 0.5 ? L2(HANG_X, -1.4) : tc < VO.rocco_lass + 2.9 ? J_KNEEL : L2(HANG_X, -1.4);
    yaw2 = s.moving ? lerpAng(s.yawM ?? yawTo(lp, tgt), yawTo(lp, tgt), 0.5) : yawTo(lp, tgt);
    const grin = (tc > 3.9 && tc < 6) || (tc > VO.rocco_neue && tc < 17.5) || (tc > VO.rocco_dann && tc < T.HANG + 1.5) || tc > VO.rocco_lass;
    setPersonC(ROCCO, lp, yaw2, { ...s, t: tc, seed: 8, brow: grin ? 0.1 : 0.4, mouth: talking('rocco', tc) + (grin ? 0.35 : 0) });
    ROCCO.root.updateMatrixWorld(true);
    // Not-Hebel
    const lk = pulse(tc, T.LEVER - 0.25, T.LEVER + 0.35, 0.25, 0.3); if (lk > 0.01) reachArm(ROCCO, -1, wpos(ROCCO.arm[-1].sh).add(V(0, -0.55, 0)).lerp(cab(CAB.CW / 2 - 0.24, 1.3, 0.55), lk), V(0, -1, 0));
    // Timo packen und zur Tür zerren
    const gk = pulse(tc, T.RGRAB - 0.15, T.PUSH + 0.15, 0.25, 0.25); if (gk > 0.01) { TIMO.root.updateMatrixWorld(true); const c = wpos(TIMO.spine).add(V(0, 0.28, 0)); for (const sd of [-1, 1]) reachArm(ROCCO, sd, wpos(ROCCO.arm[sd].sh).add(V(0, -0.55, 0)).lerp(c.clone().addScaledVector(rightOf(yaw2), -sd * 0.1), gk), V(0, -1, 0).addScaledVector(rightOf(yaw2), -sd * 0.6).normalize()); }
    // Stoß: Arme schnellen nach vorn
    const pk = pulse(tc, T.PUSH - 0.05, T.PUSH + 0.45, 0.08, 0.35); if (pk > 0.01) for (const sd of [-1, 1]) reachArm(ROCCO, sd, wpos(ROCCO.arm[sd].sh).add(V(0, -0.55, 0)).lerp(wpos(ROCCO.arm[sd].sh).addScaledVector(fwdOf(yaw2), 0.58).add(V(0, -0.05, 0)), pk), V(0, -1, 0));
    // Stiefel neben Timos Fingern
    const bk = pulse(tc, T.BOOT, 60, 0.5, 0.3); if (bk > 0.01) { const L = ROCCO.leg[-1]; L.hip.rotation.x = lerp(L.hip.rotation.x, -0.62, bk); L.kn.rotation.x = lerp(L.kn.rotation.x, 0.55, bk); L.ft.rotation.x = lerp(L.ft.rotation.x, 0.15, bk); ROCCO.spine.rotation.x += -0.06 * bk; }
    // knackt mit den Fingern, als Timo fleht
    const cr = pulse(tc, VO.timo_bitte + 0.6, T.RGO - 0.1, 0.3, 0.3); if (cr > 0.01) { const c = wpos(ROCCO.spine).add(V(0, 0.2, 0)).addScaledVector(fwdOf(yaw2), 0.3); for (const sd of [-1, 1]) reachArm(ROCCO, sd, wpos(ROCCO.arm[sd].sh).add(V(0, -0.6, 0)).lerp(c.clone().addScaledVector(rightOf(yaw2), -sd * 0.03), cr), V(0, -1, 0).addScaledVector(rightOf(yaw2), -sd).normalize()); }
    if (tc > VO.rocco_lass && tc < VO.rocco_lass + 3) point(ROCCO, pulse(tc, VO.rocco_lass + 1.3, VO.rocco_lass + 2.9, 0.25, 0.3), yaw2, camera.position);
  }

  // ---------- Bulle ----------
  { const s = legs(bulleLegs, tc); const lp = s.pos; const tgt = tc < T.BGRAB - 0.6 ? (tc < T.SAG ? J_IN : L2(0.3, 0.2)) : tc < T.BREL + 0.3 ? J_IN.clone().lerp(J_DOOR, smooth((tc - T.BPUSH) / 0.75)) : tc < T.PUSH ? TM0 : L2(HANG_X, -1.3);
    const yaw2 = yawTo(lp, tgt);
    setPersonC(BULLE, lp, yaw2, { ...s, t: tc, seed: 5, brow: -0.45, look: 0, mouth: 0.33 });
    const gk = pulse(tc, T.BGRAB, T.BREL, 0.3, 0.3);
    if (gk > 0.01) { BULLE.root.updateMatrixWorld(true); for (const sd of [-1, 1]) reachArm(BULLE, sd, wpos(BULLE.arm[sd].sh).add(V(0, -0.55, 0)).lerp(camera.localToWorld(V(sd * 0.11, -0.3, -0.12)), gk), V(0, -1, 0).addScaledVector(rightOf(yaw2), -sd * 0.7).normalize()); }
    else if (tc < T.BGRAB - 0.6 || tc > T.BREL + 1.0) crossArms(BULLE, yaw2);
  }

  // ---------- Timo ----------
  { const P = TIMO; let lp, yaw2, st = { v: 0, a: 0, ph: 0 };
    if (tc < T.PUSH) {
      const s = legs(timoLegs, tc); lp = s.pos; st = s;
      const tgt = tc < VO.timo_leicht - 0.3 ? (tc < T.SAG ? L2(0.5, 0.3) : J_IN) : tc < VO.timo_leicht + 3.9 ? J_IN : tc < T.RGO ? (tc < T.BREL ? J_DOOR : J_IN) : tc < T.DRAG ? R_TIMO : L2(-0.4, -1.3);
      yaw2 = yawTo(lp, tgt) + (tc > T.DRAG ? 0.4 * Math.sin(tc * 9) : 0);
      setPersonC(P, lp, yaw2, { ...st, t: tc, seed: 11, brow: 1, look: 0.2 * Math.sin(tc * 5), mouth: talking('timo', tc) + (tc > T.RGRAB ? 0.6 : 0), lean: tc > T.DRAG ? -0.2 : 0 });
      cowerPose(P, smooth((tc - T.SAG) / 0.5) * (1 - smooth((tc - T.RGRAB) / 0.3)) * (1 - 0.6 * pulse(tc, VO.timo_leicht, VO.timo_leicht + 3.7, 0.4, 0.4)));
      if (tc > T.SAG && tc < T.RGRAB) { const kk = pulse(tc, T.SAG + 0.2, T.RGRAB, 0.4, 0.2) * (1 - 0.5 * pulse(tc, VO.timo_leicht, VO.timo_leicht + 3.6, 0.3, 0.3)); handsToHead(P, kk, yaw2); }
      if (tc > VO.timo_bitte && tc < VO.timo_bitte + 4) gesture(P, pulse(tc, VO.timo_bitte + 0.05, VO.timo_bitte + 3.8, 0.2, 0.3), yaw2, tc, 4);
      if (tc > T.RGRAB) { P.root.updateMatrixWorld(true); const r = wpos(ROCCO.head).add(V(0, -0.3, 0)); for (const sd of [-1, 1]) reach(P, smooth((tc - T.RGRAB) / 0.3), yaw2, r, sd); }
    } else {
      // rausgestoßen: kippt rückwärts aus der Tür, fängt sich an der Kante, hängt
      const f = tc - T.PUSH; const out = cab(HANG_X, 0, -1.3);
      const standW = cab(TM_DOOR.x, 0, TM_DOOR.z), hangW = cab(HANG_X, -1.76, -1.5);
      const slip = tc > T.SLIP ? 0.03 * smooth((tc - T.SLIP) / 0.12) : 0;
      if (f < 0.5) { const u = s5(f / 0.5); P.root.position.copy(standW.clone().lerp(hangW, u).add(V(0, 0.35 * Math.sin(Math.PI * u) - 0.1, 0))); P.root.rotation.set(-0.9 * Math.sin(Math.PI * u) * 0.8, 0, 0.2 * Math.sin(Math.PI * u), 'YXZ'); }
      else { const u = f - 0.5; P.root.position.copy(hangW).add(V(0, -0.06 * Math.exp(-u * 3) * Math.cos(u * 9) - slip, 0)); P.root.rotation.set(0.12 * Math.sin(u * 1.9) * Math.exp(-u * 0.1) + G2.body.rotation.x, 0, 0.06 * Math.sin(u * 1.3) + (tc > T.SLIP ? 0.1 * smooth((tc - T.SLIP) / 0.3) : 0), 'YXZ'); }
      P.root.visible = true; poseLoco(P, { v: 0, t: tc, seed: 11, brow: 1, look: -0.5, mouth: talking('timo', tc) + 0.5 });
      // Beine baumeln
      for (const sd of [-1, 1]) { const L = P.leg[sd]; L.hip.rotation.x = -0.15 + 0.25 * Math.sin(tc * 2.4 + sd); L.kn.rotation.x = 0.35 + 0.2 * Math.sin(tc * 2.9 + sd * 2); }
      P.head.rotation.x = -1.05; P.head.rotation.y = 0;
      // Hände an der Kante (links rutscht bei SLIP ab und greift nach oben ins Leere)
      P.root.updateMatrixWorld(true);
      for (const sd of [-1, 1]) { let h = cab(HANG_X + sd * 0.2, 0.03, -1.27); if (sd > 0 && tc > T.SLIP) h = cab(HANG_X + 0.08 + 0.05 * Math.sin(tc * 6), -0.12 + 0.05 * Math.sin(tc * 8), -1.48); const k = smooth((f - 0.25) / 0.25); reachArm(P, sd, wpos(P.arm[sd].sh).add(V(0, -0.5, 0)).lerp(h, k), V(0, 0, 1)); }
    }
  }

  // ---------- Bahnsteig: Kalle, Ruth, Menge ----------
  const G2w = G2.root.position.clone().setY(0);
  const shock = t0 => pulse(tc, t0, t0 + 2.2, 0.25, 0.6);
  { const y = yawTo(KALLE_P, G2w); setPerson(KALLE, KALLE_P, y, { v: 0, t: tc, seed: 3, brow: 0.9, look: 0.15 }); handsToHead(KALLE, Math.max(shock(T.SAG + 0.2), shock(T.PUSH + 0.2), shock(T.SLIP + 0.2)), y); }
  { const y = yawTo(RUTH_P, G2w); setPerson(RUTH, RUTH_P, y, { v: 0, t: tc, seed: 7, brow: 1, look: 0.2 }); handToMouth(RUTH, Math.max(shock(T.SAG + 0.3), shock(T.PUSH + 0.3), shock(T.SLIP + 0.3)), y); }
  for (const c of crowd) {
    let p = c.pos.clone(); let st = { v: 0, a: 0, ph: 0 };
    if (c.step) { const jj = jostle(c, tc, 0, 0.1); p.add(jj.off); st = { v: jj.v, a: 0, ph: jj.ph }; }
    const y = yawTo(p, G2w) + noise(tc, 0.6, c.seed) * 0.18;
    setPerson(c.P, p, y, { ...st, t: tc, seed: c.seed, look: 0.12 + noise(tc, 0.9, c.seed) * 0.15, brow: 0.8, mouth: (tc > T.PUSH && tc < T.PUSH + 1.4) || (tc > T.SLIP && tc < T.SLIP + 1.2) ? 0.8 : 0 });
    const k = Math.max(shock(T.SAG + c.react), shock(T.PUSH + c.react), shock(T.SLIP + c.react));
    if (c.hands === 'head') handsToHead(c.P, k, y); else handToMouth(c.P, k, y);
  }
}
const TIMO_LP = () => legs(timoLegs, Math.min(window.__tc ?? 0, T.PUSH)).pos;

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
window.TIMES = { ...T, VO, END, S_STOP };
window.traceAt = t => { window.__tc = Math.min(t, T.CARD); applyFrame(t); applyFrame(t); const q = camera.quaternion; return [camera.position.x, camera.position.y, camera.position.z, q.x, q.y, q.z, q.w]; };
window.dbgAt = t => { window.traceAt(t); const f = v => v.toArray().map(x => x.toFixed(2)).join(','); return `cam ${f(camera.position)} | mira ${f(MIRA.root.position)} | rocco ${f(ROCCO.root.position)} | timo ${f(TIMO.root.position)}`; };
window.nearAt = t => [];
window.voicePan = () => { const SPK = { mira: MIRA, rocco: ROCCO, timo: TIMO }; return window.VOICE_LINES.map(l => { if (l.who === 'ansage') return { k: l.k, pan: 0, dist: 0 }; const m = (l.a + l.b) / 2; window.traceAt(m); const hp = wpos(SPK[l.who].head); const q = camera.worldToLocal(hp.clone()); const d = q.length(); return { k: l.k, pan: Math.max(-1, Math.min(1, q.x / Math.max(0.6, Math.hypot(q.x, q.z)))), behind: q.z > 0, dist: +d.toFixed(2) }; }); };
window.debugView = (t, p, l) => { window.__tc = Math.min(t, T.CARD); applyFrame(t); applyFrame(t); camera.position.set(...p); camera.lookAt(...l); camera.updateMatrixWorld(true); composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); return out.toDataURL('image/jpeg', 0.9); };
window.__glLost = () => renderer.getContext().isContextLost();
window.VIDEO_READY = true;
