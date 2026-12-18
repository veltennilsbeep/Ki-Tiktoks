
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
