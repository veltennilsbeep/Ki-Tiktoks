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
