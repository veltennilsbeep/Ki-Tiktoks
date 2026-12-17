// Spiel 1 „Die Gondel“ – Teil 1 (Fassung 2: schnelles Pacing). EINE durchgehende Einstellung aus Julians Sicht.
import { THREE, scene, camera, renderer, composer, W, H, DOCK, CABLE_Y, CAB, rnd, enableShadows, makeGondola, cableY, cableWhip } from './world.js';
import { makePerson, reachArm, makeEgoArms, egoArm, SKINS, HAIRC } from './people.js';
import { smooth, makePath, simulate, poseLoco, egoBob } from './motion.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = x => Math.max(0, Math.min(1, x));
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const lerpAng = (a, b, k) => a + angDiff(a, b) * k;
const noise = (t, f, s) => Math.sin(t * f + s) * 0.6 + Math.sin(t * f * 2.13 + s * 1.7) * 0.3 + Math.sin(t * f * 4.7 + s * 0.3) * 0.1;
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const r2 = (() => { let s = 777; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const DOOR_Z = DOCK.z - CAB.CD / 2 - 0.08;
const inCab = p => p.z > DOOR_Z - 0.05 && p.z < DOCK.z + CAB.CD / 2 && Math.abs(p.x) < CAB.CW / 2;
const groundY = p => inCab(p) ? CAB.FLOOR : 0;
const slotW = (lx, lz) => V(lx, 0, DOCK.z + lz);
const pulse = (t, a, b, fi = 0.3, fo = 0.3) => smooth((t - a) / fi) * (1 - smooth((t - b) / fo));

// ================= ZEITPLAN =================
const T = {
  GONG1: 0.0, G1_IN0: 0.9, G1_IN1: 6.6, G1_OPEN: 7.1, RUSH: 8.9,
  TURN_MIRA: 9.85, GRAB: 12.7, GO: 13.5,
  G1_CLOSE: 17.9, G1_DEP: 18.6, LURCH: 21.1, SNAP: 22.0,
  ROCCO_TURN: 30.5, GONG2: 33.2, G2_IN0: 32.7, G2_IN1: 36.8, G2_OPEN: 37.2, RB_GO: 34.6,
  VRUN: 34.8, KICK: 37.45, R_TO_MIRA: 37.95, GRAB2: 39.5, PULL: 39.95,
  RUTH_GO: 39.3, RUTH_TURN: 42.2, BACK_TURN: 45.6, STEP: 46.4,
  CARD: 49.6, KALLE_ASIDE: 18.7,
};
T.IMPACT = T.SNAP + 2.6; T.VFALL = T.KICK + 0.42; T.VIMPACT = T.VFALL + 2.3;
const VO = { ansage1: 0.35, mira1: 10.55, kalle2: 15.85, kalle3: 24.9, mira3: 27.7, rocco: 30.4, ansage2: 33.45, omg: T.KICK + 0.5, rocco2: 38.9, mira4: 39.7, ruth2: 42.3, mira2: 46.9, frage2: T.CARD + 0.2 };
const END = VO.frage2 + 6.64 + 0.3;
window.DURATION = END;
// Untertitel: 2–4 Wörter, Zeiten aus den ElevenLabs-Wortzeiten (relativ zur Datei). *Wort* = gelb
const WORDS = {
  ansage1: [['Spiel eins:', 0.161, 1.201], ['Die *Gondel.*', 1.441, 2.441], ['Jede Gondel bringt euch', 2.801, 3.841], ['auf die andere *Seite.*', 3.921, 5.161], ['Wie viele *Gondeln* kommen,', 5.441, 6.721], ['wissen nur *wir.*', 6.828, 8.001], ['Wer zurückbleibt,', 8.081, 9.121], ['*scheidet aus.*', 9.201, 10.161]],
  mira1: [['*Julian!*', 0.08, 0.68], ['Wir müssen die', 0.88, 1.36], ['*erste Gondel* kriegen!', 1.44, 2.6], ['Wenn keine mehr kommt,', 2.64, 3.48], ["war's das mit *uns!*", 3.52, 4.64]],
  kalle2: [['Warte, Kleiner!', 0.155, 1.121], ['Die ist *viel zu voll!*', 1.281, 2.721]],
  kalle3: [['Oh Gott...', 0.08, 1.16], ['die sind *alle weg.*', 1.44, 2.64]],
  mira3: [['*Julian...*', 0.24, 1.2], ['das hätten wir', 1.52, 2.32], ['*sein können.*', 2.44, 3.2]],
  rocco: [['Danke fürs *Testen.*', 0.96, 2.56]],
  ansage2: [['*Zwölf* Spieler –', 0.161, 1.487], ['*ausgeschieden.*', 1.527, 2.647]],
  omg: [['*Oh mein Gott!*', 0.16, 1.52]],
  rocco2: [['Du kommst mit,', 0.08, 1.08], ['*Süße.*', 1.2, 2.0]],
  mira4: [['*Lass mich los!*', 0.16, 1.48], ['*Julian!*', 1.68, 2.72]],
  ruth2: [['*Schätzchen,*', 0.24, 1.0], ['wartet auf mich!', 1.2, 2.2], ['Ich muss *mitkommen!*', 2.4, 3.76]],
  mira2: [['*Julian,*', 0.16, 0.8], ['jetzt oder *nie!*', 0.96, 2.48]],
};
const WHO = { ansage1: 'ansage', ansage2: 'ansage', mira1: 'mira', mira2: 'mira', mira3: 'mira', mira4: 'mira', kalle2: 'kalle', kalle3: 'kalle', rocco: 'rocco', rocco2: 'rocco', ruth2: 'ruth', omg: 'crowd' };
const CAPS = []; for (const [k, ws] of Object.entries(WORDS)) ws.forEach(([txt, a, b], i) => { const st = VO[k] + a - 0.04; const nx = ws[i + 1] ? VO[k] + ws[i + 1][1] - 0.04 : VO[k] + b + 0.3; CAPS.push([st, Math.min(nx, VO[k] + b + 0.45), WHO[k], txt]); });
const DL = Object.entries(WORDS).map(([k, ws]) => [VO[k] + ws[0][1], VO[k] + ws[ws.length - 1][2], WHO[k], k]);
window.VOICE_LINES = DL.map(d => ({ k: d[3], who: d[2], a: d[0], b: d[1] }));
const TAGS = [[8.45, 10.0, 'rocco', 'ROCCO', '017'], [10.9, 12.6, 'mira', 'MIRA', '342'], [16.0, 18.0, 'kalle', 'KALLE', '205'], [43.7, 45.5, 'ruth', 'OMA RUTH', '402']];
window.VOTE = { kicker: 'Deine Entscheidung', title: ['Würdest du', 'eher …'], A: ['Mira hinterher', 'in die Gondel – zu Rocco'], B: ['Bei Oma Ruth bleiben', 'vielleicht kommt keine mehr'] };

// ================= ORTE =================
const ME0 = V(-2.6, 0, -8.2), RUN_END = V(-0.45, 0, -2.75), ME2 = V(-0.35, 0, -1.75);
const M0 = V(-3.6, 0, -7.35);
const K0 = V(-4.1, 0, -5.3), K1 = V(-0.25, 0, -1.3), K2 = V(-2.25, 0, -1.15);
const R0 = V(1.6, 0, -6.0), R1 = V(2.6, 0, -2.1), B0 = V(2.5, 0, -6.7), B1 = V(3.4, 0, -2.8);
const RUTH0 = V(-3.3, 0, -9.9), RUTH1 = V(-2.05, 0, -5.5);

// ================= GONDELN =================
const G1 = makeGondola(0xff4a4f, '1');
const G2 = makeGondola(0x3db8ff, '2');
const railX = (t, t0, t1) => 12.6 * (1 - smooth(clamp01((t - t0) / (t1 - t0))));
const DEP_ACC = 1.0, DEP_V = 2.0;
const depS = t => { const u = Math.max(0, t - T.G1_DEP); const tA = DEP_V / DEP_ACC; return u < tA ? 0.5 * DEP_ACC * u * u : 0.5 * DEP_ACC * tA * tA + DEP_V * (u - tA); };
const signMat = G => G.sign.material[5];
function placeGondola(G, t, which) {
  const b = G.body, root = G.root; b.rotation.set(0, 0, 0); b.position.set(0, 0, 0); G.trolley.visible = true; G.arm.visible = true; G.trolley.position.set(0, 0, 0);
  if (which === 1) {
    signMat(G).emissiveIntensity = 0.55;
    if (t < T.G1_DEP) {
      root.position.set(railX(t, T.G1_IN0, T.G1_IN1), CABLE_Y, DOCK.z);
      const ts = t - T.G1_IN1; b.rotation.z = ts > 0 ? 0.07 * Math.exp(-ts * 1.1) * Math.sin(ts * 3.1) : -0.03 * Math.sin(Math.PI * clamp01((t - T.G1_IN0) / (T.G1_IN1 - T.G1_IN0)));
      if (t > T.G1_CLOSE) { const u = t - T.G1_CLOSE; b.rotation.x = 0.02 * Math.sin(u * 7) * Math.exp(-u); }   // Gedränge innen
    } else {
      const s = Math.min(depS(t), depS(T.SNAP)); const z = DOCK.z + s; const zc = Math.max(z, 2.25);
      const extra = 0.3 * smooth(s / 3);
      root.position.set(0, (z <= 2.25 ? CABLE_Y : cableY(zc)) - extra, z);
      const u = t - T.G1_DEP; b.rotation.x = -0.06 * smooth(u / 0.6) * Math.exp(-u * 0.6) + 0.03 * Math.sin(u * 2.8) * smooth(u / 1.0);
      b.rotation.z = 0.022 * Math.sin(u * 2.1 + 1);
      if (t > T.LURCH) { const l = t - T.LURCH; root.position.y -= 0.45 * smooth(l / 0.12); b.rotation.x += 0.17 * Math.exp(-l * 1.6) * Math.sin(l * 5.2); b.rotation.z += 0.1 * Math.exp(-l * 1.3) * Math.sin(l * 4.4 + 0.5); }
      if (t > T.SNAP) {   // Gehänge reißt: erst kippt eine Seite weg, dann freier Fall mit Schwung nach vorn, die Kabine dreht sich langsam
        const f = t - T.SNAP; G.arm.visible = f < 0.04;
        b.position.set(0.22 * f, -0.5 * 9.81 * f * f, 1.4 * f);
        b.rotation.x = 0.55 * (1 - Math.exp(-2.6 * f)) + 0.42 * f; b.rotation.z = -0.32 * f - 0.06 * Math.sin(f * 4) * Math.exp(-f);
        G.trolley.position.y = 0.22 * Math.exp(-f * 2.2) * Math.sin(f * 14);
        const dark = clamp01(1 - f / 1.1); signMat(G).emissiveIntensity = 0.55 * dark;
      }
    }
    G.setDoor(t < T.G1_OPEN ? 0 : t < T.G1_CLOSE ? smooth((t - T.G1_OPEN) / 0.6) : 1 - smooth((t - T.G1_CLOSE) / 0.55));
    G.root.visible = t < T.SNAP + 2.7;
    G.body.visible = t < T.SNAP + 2.7;
  } else {
    root.position.set(railX(t, T.G2_IN0, T.G2_IN1), CABLE_Y, DOCK.z);
    const ts = t - T.G2_IN1; b.rotation.z = ts > 0 ? 0.07 * Math.exp(-ts * 1.1) * Math.sin(ts * 3.1) : -0.03 * Math.sin(Math.PI * clamp01((t - T.G2_IN0) / (T.G2_IN1 - T.G2_IN0)));
    G.setDoor(t < T.G2_OPEN ? 0 : smooth((t - T.G2_OPEN) / 0.6));
    G.root.visible = t > T.G2_IN0 - 0.5;
  }
}
