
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
