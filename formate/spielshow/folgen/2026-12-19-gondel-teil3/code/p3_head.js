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
