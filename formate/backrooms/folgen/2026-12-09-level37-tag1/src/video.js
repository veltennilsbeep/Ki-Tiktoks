// Level 37 – Poolrooms, Tag 1. Zeit t = absolute Videozeit (0–4,2 s = importiertes Fahrstuhl-Intro, gerendert ab 4,2 s).
// Leitlinie (Nils 09.12.): Ästhetik zuerst, Entität nie zeigen (nur Spuren, Silhouette, Wellen, Platschen), Regel nur als Stimmung.
// Standbild-Stil: Posen pro Einstellung eingefroren (tf), Kamera, Wasser, Kaustik und Licht leben weiter.
import * as THREE from 'three';
import { makeTrack as T, makePoseKeys as PK, placeActor, camShot, checkShots, ease, lerp } from './stage.js';
import { WY } from './pool.js';
const PI = Math.PI;
const TL = await (await fetch('./plan/timeline.json')).json();
export const DUR = +(TL.dur + 0.2).toFixed(3);
const s = i => TL.sentences[i].t0;
const W = (i, k) => TL.sentences[i].words[k][1];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function build(ctx) {
  const { scene, camera, U, crew, shade, pose, poseMannequin, water, CAUS, sun, hemi, fill, glowL } = ctx; const A = [0, 0, 0];
  // ---------- Zeiten ----------
  const STILL = s(16) + 0.35, GO = s(21), SPLASH = W(24, 1), BACK = s(28), STAIR = s(32), TOPT = s(33), PRINTS2 = s(35);
  // ---------- Wege ----------
  const duT = T([[0, 5.0, 0.35, { ry: 0 }], [4.6, 5.0, 0.35, { ry: 0 }], [6.2, 5.2, 2.4], [10.0, 5.5, 6.4], [12.6, 5.4, 9.6], [14.6, 2.9, 10.9], [15.6, 2.55, 11.6, { ry: PI / 2 }], [20.6, 2.55, 11.7, { ry: PI / 2 }],
    [23.4, 6.1, 15.0, { ry: PI / 2 }], [BACK, 6.15, 15.2, { ry: PI / 2 }], [BACK + 0.4, 6.0, 14.6, { ry: PI + 0.25 }], [s(29) - 0.02, 5.6, 13.9], [s(29), 2.7, 9.2, { lin: 1 }], [STAIR - 0.3, 0.3, 4.6], [STAIR + 1.6, 0.2, 2.2, { y: 1.35 }], [TOPT - 0.1, 0.25, -0.35, { y: 2.4 }],
    [TOPT + 0.6, 0.3, -0.7, { y: 2.4, ry: 0 }], [DUR + 1, 0.3, -0.7, { y: 2.4, ry: 0 }]], { stride: 1.1 });
  const blT = T([[0, 5.1, -0.4, { ry: 0 }], [5.0, 5.1, -0.4, { ry: 0 }], [6.7, 6.0, 1.6], [10.5, 6.2, 6.0], [13.0, 6.0, 9.4], [14.8, 3.4, 10.4], [15.8, 2.9, 10.8, { ry: 1.0 }], [20.6, 2.9, 10.9, { ry: 1.0 }],
    [23.8, 6.5, 16.5, { ry: PI / 2 }], [GO, 6.55, 16.6, { ry: PI / 2 }], [GO + 0.8, 8.6, 16.1, { y: 0.26 }], [s(22) + 1.2, 14.0, 16.0, { y: 0.26 }], [s(23) + 0.6, 19.4, 16.2, { y: 0.26 }],
    [s(23) + 1.0, 21.0, 17.2, { y: 0 }], [SPLASH, 21.5, 18.8, { y: 0 }], [DUR + 1, 21.5, 18.8, { y: 0 }]], { stride: 1.15 });
  const duP = PK([[0, {}], [W(5, 3), { lookYaw: 0.2 }], [s(5) + 1.2, { reachR: 0.45, lookPitch: 0.05 }], [s(8), { reachR: 0 }], [s(10), { lookPitch: 0.35, brace: 0.2 }], [s(13), { lookPitch: 0.2, lookYaw: 0.1, brace: 0.2 }],
    [s(15), { lookPitch: -0.05, brace: 0.35 }], [s(16), { brace: 0.45, flinch: 0.2 }], [s(19), { brace: 0.5, lookPitch: 0.25 }], [s(20), { brace: 0.4, lookYaw: -0.4 }], [GO, { brace: 0.4, lookYaw: 0.5 }],
    [SPLASH, { brace: 0.6, flinch: 0.8, lookYaw: 0.3 }], [s(25) + 0.5, { brace: 0.55, flinch: 0.4 }], [BACK, { brace: 0.5 }], [s(30), { brace: 0.55, lookYaw: 1.4, twist: 0.4 }], [s(31) + 0.6, { brace: 0.5 }],
    [TOPT, { brace: 0.35, lookPitch: 0.3 }], [PRINTS2, { brace: 0.55, lookPitch: 0.55, lookYaw: -0.5 }], [s(37), { brace: 0.7, flinch: 0.5, lookPitch: 0.4, lookYaw: -0.6 }], [DUR + 1, { brace: 0.7, flinch: 0.5, lookPitch: 0.4, lookYaw: -0.6 }]]);
  const blP = PK([[0, {}], [s(5) + 1.0, { lookYaw: 0.5 }], [s(10), { lookPitch: 0.35, reachR: 0.5 }], [s(15), { lookYaw: 0.1, brace: 0.3 }], [s(19), { brace: 0.4 }], [GO, { brace: 0.2, reachR: 0.35 }], [s(22), { lookYaw: -0.9, twist: -0.3, reachR: 0.35 }], [s(23), { reachR: 0.2 }]]);

  // ---------- Requisiten ----------
  const footTex = new THREE.TextureLoader().load('./assets/tex/foot.png');
  const footM = new THREE.MeshStandardMaterial({ color: 0x3a4b4f, roughness: 0.28, metalness: 0.0, envMapIntensity: 0.6, transparent: true, alphaMap: footTex, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const footG = new THREE.PlaneGeometry(0.12, 0.25);
  const prints = [], prints2 = [];
  const addPrint = (arr, x, y, z, ry, side) => { const m = new THREE.Mesh(footG, footM); m.rotation.set(-PI / 2, 0, ry); m.scale.x = side; m.position.set(x, y + 0.004, z); m.renderOrder = 4; scene.add(m); arr.push(m); };
  for (let i = 0; i < 32; i++) { const x = 8.45 + i * 0.36; if (x > 19.85) break; addPrint(prints, x, 0.26, 16.0 + (i % 2 ? 0.11 : -0.11), -PI / 2, i % 2 ? 1 : -1); }
  for (let i = 0; i < 7; i++) addPrint(prints2, -0.45 + (i % 2 ? 0.1 : -0.1), 2.4, 0.15 - i * 0.36, PI, i % 2 ? 1 : -1);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.028, 10, 28), new THREE.MeshStandardMaterial({ color: 0x2a6fd6, roughness: 0.6 })); band.rotation.x = PI / 2 + 0.25; band.scale.set(1, 1.35, 1); scene.add(band);
  // ---------- Ringwellen (Ereignisse) ----------
  const RIP = [];
  const ripAt = (x, z, t, k = 1) => RIP.push([x, z, t, k]);
  ripAt(21.5, 19.0, SPLASH, 1.8); ripAt(21.3, 18.6, SPLASH + 0.25, 1.2);
  // Wellen hinter dir, ohne Ursache (folgen dir zurück)
  for (const [dt, back] of [[0.15, 2.0], [0.75, 1.8], [1.35, 1.6], [1.95, 1.5], [2.55, 1.4], [3.1, 1.3]]) RIP.push(['du', back, s(30) + dt, 1.0]);
  ripAt(3.5, 30.0, s(39) + 0.1, 0.9); // ganz am Ende: ein einzelner Ring weit hinten in der Halle

  // ---------- Kamera ----------
  const SHOTS = []; const F = (t0, name, fn, fov = 46, x = {}) => SHOTS.push({ t0, name, fn, fov, ...x });
  const v = new THREE.Vector3();
  const R = n => { const o = crew[n].position; return [o.x, o.y, o.z]; };
  const hp = n => { crew[n].userData.bones.head.getWorldPosition(v); return [v.x, v.y, v.z]; };
  const add = (a, dx = 0, dy = 0, dz = 0) => [a[0] + dx, a[1] + dy, a[2] + dz];
  const mixp = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  const st = (p0, p1, l0, l1) => k => ({ p: mixp(p0, p1, k), l: mixp(l0, l1 || l0, k) });
  // 4,2: Fahrstuhl von außen (im Wasser), Türen gehen auf
  F(4.2, 'A: Fahrstuhltür von außen, geht auf', st([3.0, 1.15, 4.6], [3.15, 1.12, 4.2], [5.0, 1.25, 0.0]), 46, { tf: 5.0 });
  F(5.15, 'B: hinter euch aus dem Fahrstuhl ins Wasser', k => ({ p: [7.5, 1.6, 4.8 - k * 0.2], l: add(R('du'), -0.2, 1.0, 0) }), 50);
  F(s(1), 'Die Poolrooms: große Halle, Säulen, Bogen', st([-6.6, 1.45, 1.6], [-6.2, 1.5, 2.4], [2.0, 1.2, 20.0]), 50);
  F(s(2), 'Weiße Kacheln: Säulenfuß im Wasser, Kaustik', st([-2.7, 0.55, 9.5], [-2.6, 0.6, 9.9], [-4.0, 0.9, 12.0]), 44);
  F(W(2, 2), 'warmes Wasser: Oberlicht spiegelt sich', st([1.5, 1.6, 15.6], [1.7, 1.55, 16.2], [1.6, 0.16, 19.6]), 48);
  F(W(2, 4) + 0.1, 'kein einziges Geräusch: Bogen in die leere Halle 2', st([0.0, 1.6, 17.5], [0.0, 1.65, 19.0], [0.0, 1.4, 40.0]), 46);
  F(s(3), 'Nur du und dein Kollege: beide im Wasser (3/4 vorn)', k => ({ p: add(R('du'), 0.9 - k * 0.2, 1.05, 3.6), l: add(mixp(R('du'), R('blau'), 0.5), 0, 1.0, 0) }), 44);
  F(W(3, 3), 'Kollege neben dir (seitlich weit)', k => ({ p: add(R('du'), 0.4, 1.4, 3.2), l: add(mixp(R('du'), R('blau'), 0.5), 0, 1.0, 0) }), 44);
  F(W(3, 6), 'blaues Band (seitlich)', k => ({ p: add(R('blau'), 1.6, 1.45, 1.8 + k * 0.2), l: add(R('blau'), 0, 1.25, 0) }), 40);
  F(s(4), 'Ihr watet durch Hallen: von oben, Sonnenflecken', k => ({ p: [1.5 + k * 0.2, 3.9, 3.0], l: [5.0, 0.2, 9.0] }), 54);
  F(W(4, 3) + 0.1, 'kein Ende: endlose Säulen, ihr klein', k => ({ p: [-2.0, 1.0, 23.0 - k * 0.5], l: add(R('du'), 0, 1.0, 0) }), 44);
  F(s(5), 'Säule mit Zettel, ihr kommt näher', k => ({ p: [0.2, 2.1, 7.8 + k * 0.3], l: [3.2, 1.2, 12.0] }), 46, { tf: s(5) + 0.4 });
  F(W(5, 4) + 0.05, 'über deine Schulter zum Zettel', k => ({ p: [-0.2, 1.9, 14.2], l: [3.4, 1.3, 11.6] }), 44);
  F(s(6), 'Zettel frontal (lesbar)', st([2.2, 1.55, 12.05], [2.35, 1.55, 12.05], [3.63, 1.52, 12.05]), 38, { close: 1 });
  F(W(7, 3) + 0.05, 'Zettel nah, Wasserspiegelung unten', st([2.55, 1.35, 11.6], [2.6, 1.36, 11.7], [3.63, 1.45, 12.05]), 42, { close: 1 });
  F(W(7, 6), 'ihr beide vor der Säule (von hinten seitlich)', k => ({ p: [-0.9, 2.0, 15.4 + k * 0.2], l: [3.0, 1.1, 11.4] }), 46);
  F(s(8), 'Ihr geht weiter: zwischen den Säulen (von hinten)', k => ({ p: add(R('du'), -2.2, 1.6, -2.8 + k * 0.3), l: add(R('du'), 0.6, 0.9, 1.5) }), 48);
  F(s(9), 'Plätschern: Beine im Wasser, Ringe', k => ({ p: add(R('blau'), 3.2, 0.55, 2.6), l: add(R('blau'), 0, 0.6, 0) }), 44);
  F(W(9, 4), 'hallt durch die Hallen: leerer Lichtschacht links', st([-5.0, 1.5, 9.0], [-5.2, 1.55, 9.6], [-10.5, 1.8, 12.0]), 48);
  F(s(10), 'Dann siehst du sie: du bleibst stehen (vorn)', k => ({ p: add(R('du'), -2.6, 1.6, 3.0), l: add(R('du'), 0, 1.0, 0) }), 42);
  F(s(11), 'Nasse Fußabdrücke: Gang-Eingang von oben', st([6.9, 2.4, 15.3], [7.1, 2.35, 15.4], [10.0, 0.26, 16.0]), 46);
  F(s(12), 'Barfuß: Abdruck nah', st([9.45, 1.1, 15.2], [9.5, 1.05, 15.3], [10.3, 0.26, 16.0]), 40, { close: 1 });
  F(s(13), 'Sie führen weg: Spur den Gang hinunter', st([8.6, 0.85, 16.05], [9.1, 0.85, 16.05], [20.0, 0.6, 16.0]), 40);
  F(s(14), 'Um die nächste Ecke: Spur endet am Wasser', k => ({ p: [18.0 + k * 0.2, 1.3, 15.3], l: [21.2, 0.4, 17.6] }), 46);
  F(s(15), 'Am Ende des Gangs: Gestalt im hellen Bogen', st([9.4, 1.5, 15.75], [9.9, 1.5, 15.75], [23.0, 1.3, 16.0]), 36, { shade: 1 });
  F(W(15, 4) + 0.05, 'bewegt sich etwas: Bogen leer', st([10.2, 1.5, 15.75], [10.4, 1.5, 15.75], [23.0, 1.3, 16.0]), 36);
  F(s(16), 'Wasser wird still: tief über der Fläche', st([2.0, 0.42, 20.0], [2.3, 0.42, 19.2], [6.5, 1.0, 14.0]), 44);
  F(W(16, 4), 'Spiegel: ihr zwei im glatten Wasser', k => ({ p: add(R('du'), 1.6, 0.45, -4.4 + k * 0.2), l: add(R('du'), 0, 0.8, 0.6) }), 44);
  F(s(17), 'Kein Plätschern mehr: Halle als Spiegel', k => ({ p: [-6.0 + k * 0.2, 1.2, 2.0], l: [2.0, 1.0, 22.0] }), 46);
  F(s(18), 'Keine Wellen: Säulen gespiegelt', st([-2.0, 0.5, 26.0], [-2.0, 0.5, 26.6], [0.5, 1.2, 40.0]), 46);
  F(s(19), 'Nur euer Atem: dein Visier', k => ({ p: [8.8 + k * 0.15, 1.75, 15.5], l: add(hp('du'), 0, -0.25, 0) }), 40);
  F(s(20), 'Frage A: Spuren in den Gang', st([6.9, 1.4, 15.1], [7.2, 1.38, 15.2], [14.0, 0.8, 16.0]), 42);
  F(W(20, 4), 'Frage A: Spur nah im Gang', st([8.3, 0.9, 15.4], [8.6, 0.88, 15.45], [11.0, 0.26, 16.0]), 42);
  F(W(20, 6), 'Frage B: zurück in die leeren Hallen', k => ({ p: [4.6, 2.3, 15.2 - k * 0.3], l: [-1.0, 0.9, 4.0] }), 48);
  F(W(20, 10), 'Frage: ihr zwischen Gang und Halle (weit)', k => ({ p: [2.2, 2.0, 19.8 - k * 0.3], l: [7.0, 0.9, 15.4] }), 46);
  F(s(21), 'Kollege geht in den Gang (von hinten)', k => ({ p: add(R('blau'), -3.4, 1.6, -0.4), l: add(R('blau'), 2.0, 1.0, 0) }), 44);
  F(s(22), 'Vielleicht ist da noch jemand: er im Gang, schaut zurück', k => ({ p: add(R('blau'), -3.6, 1.5, -0.1), l: add(R('blau'), 0, 1.2, 0) }), 40);
  F(s(23), 'Um die Ecke: er verschwindet am Knick', st([9.2, 1.5, 15.7], [9.6, 1.5, 15.7], [21.0, 1.0, 17.0]), 36);
  F(SPLASH - 0.12, 'Ein Platschen: Ringe hinter dem Knick', st([20.6, 1.6, 15.2], [20.6, 1.6, 15.2], [21.4, 0.16, 19.0]), 46, { shake: 0.02, shakeAt: SPLASH, shakeDur: 0.25 });
  F(s(25), 'Dann nichts mehr: du allein (vorn)', k => ({ p: [9.4 - k * 0.15, 1.7, 16.2], l: add(R('du'), 0, 1.1, 0) }), 40);
  F(s(26), 'Der Gang ist leer', st([8.8, 1.5, 15.9], [9.6, 1.5, 15.9], [23.0, 1.2, 16.0]), 38);
  F(s(27), 'Nur sein blaues Band treibt', st([21.0, 1.25, 17.0], [21.05, 1.2, 17.2], [21.4, 0.16, 18.9]), 40);
  F(W(27, 4), 'Band von nah, Wasser wieder ganz glatt', st([22.2, 0.7, 19.6], [22.15, 0.66, 19.55], [21.45, 0.16, 18.9]), 38);
  F(s(28), 'Du gehst zurück: von vorn durch die Halle', k => ({ p: add(R('du'), -1.0, 3.2, -2.0), l: add(R('du'), 0, 0.9, 0) }), 42);
  F(s(29), 'Ganz langsam: von oben, du allein im Spiegel', k => ({ p: add(R('du'), -3.0, 3.4, 2.4), l: add(R('du'), 0, 0.2, 0) }), 50);
  F(s(30), 'Hinter dir kräuselt sich das Wasser', k => ({ p: [2.8, 0.85, 11.8 - k * 0.2], l: [1.6, 0.6, 7.0] }), 44, { close: 1 });
  F(W(30, 3), 'Ringe hinter dir (Rückblick tief)', k => ({ p: [3.2, 0.5, 12.6], l: [1.2, 0.5, 6.0] }), 46, { close: 1 });
  F(s(31), 'Als würde etwas mitlaufen: von oben', k => ({ p: [3.6, 3.2, 11.4], l: [1.0, 0.2, 6.0] }), 46, { close: 1 });
  F(s(32), 'Treppe nach oben: Licht von oben', k => ({ p: [-1.2, 1.2, 7.8 - k * 0.3], l: [0, 1.6, 1.0] }), 48);
  F(W(32, 4), 'Treppe: Licht fällt von oben (frontal)', k => ({ p: [-1.4, 2.0, 6.4], l: add(R('du'), 0, 1.1, -0.6) }), 48);
  F(W(32, 7), 'raus aus dem Wasser: du steigst (seitlich)', k => ({ p: [2.6, 1.4, 6.5], l: add(R('du'), 0, 1.0, 0) }), 44);
  F(s(33), 'Oben drehst du dich um (von unten)', k => ({ p: [0.6, 1.4, 5.2 + k * 0.2], l: add(R('du'), 0, 1.0, 0) }), 44);
  F(s(34), 'Wasser wieder ganz ruhig: Blick von oben', k => ({ p: add(R('du'), 0.2, 1.2, 0.2), l: [1.0, 0.2, 12.0] }), 48);
  F(W(34, 3), 'Halle unten, glatt wie Glas (weit)', st([-6.5, 3.0, 2.0], [-6.3, 3.0, 2.3], [3.0, 0.2, 18.0]), 50);
  F(s(35), 'auf den Kacheln neben dir', k => ({ p: [-2.0, 4.1, -3.4], l: [-0.4, 2.4, -0.3] }), 44);
  F(W(35, 3), 'Kacheln oben: Spuren kommen aus dem Wasser', k => ({ p: [-1.2, 3.6, 2.0 - k * 0.2], l: [-0.45, 2.4, -0.6] }), 46, { close: 1 });
  F(s(36), 'nasse Fußabdrücke (nah)', st([-0.1, 3.3, 0.5], [-0.1, 3.25, 0.4], [-0.45, 2.4, -0.4]), 44, { close: 1 });
  F(s(37), 'Deine sind es nicht: du erstarrt (weit)', k => ({ p: [-3.6, 3.7, -3.6], l: add(R('du'), 0, 0.9, 0) }), 46);
  F(s(38), 'Kommentiere: die Halle unten, still', k => ({ p: [-1.7, 3.8, -4.1], l: [1.6, 0.6, 12.0] }), 50, { close: 1 });
  F(W(38, 2), 'du oben am Geländer, Halle dahinter', k => ({ p: [-2.8, 3.8, -3.6], l: add(R('du'), 0.8, 0.9, 1.0) }), 48, { close: 1 });
  F(s(39), 'Folge für Tag 2: ein Ring weit hinten', k => ({ p: add(R('du'), 0.6, 1.5, 1.2), l: [3.5, 0.3, 28.0] }), 40);
  SHOTS.forEach((x, i) => { x.t1 = i < SHOTS.length - 1 ? SHOTS[i + 1].t0 : DUR; });

  function calmAt(t) { if (t < STILL) return 0; if (t < STILL + 0.9) return ease((t - STILL) / 0.9); return 1; }
  function apply(t) {
    const sh = SHOTS.find(x => t >= x.t0 && t < x.t1) || SHOTS[0];
    const T0 = t; const tf = sh.tf ?? (sh.t0 + (sh.t1 - sh.t0) * 0.5);
    placeActor(crew.du, duT, duP, tf, A); placeActor(crew.blau, blT, blP, tf, A);
    crew.du.visible = true; crew.blau.visible = tf < s(23) + 1.1;
    // Fahrstuhltüren
    const op = clamp((T0 - 4.35) / 0.7, 0, 1); U.doors[0].position.x = 4.7 - 0.56 * ease(op); U.doors[1].position.x = 5.3 + 0.56 * ease(op);
    // Gestalt: nur in einer Einstellung, als Silhouette im Gegenlicht
    shade.visible = !!sh.shade; if (shade.visible) { shade.position.set(22.55, 0.26, 16.0); shade.rotation.y = 1.45; poseMannequin(shade, { walk: { ph: 0.9, amp: 0.85 }, headYaw: -0.5 }); }
    // Spuren
    prints.forEach(p => p.visible = true); prints2.forEach(p => p.visible = T0 >= s(33) + 0.4);
    // Band
    band.visible = T0 >= s(26); band.position.set(21.45 + Math.sin(T0 * 0.4) * 0.04, WY + 0.012, 18.9 + Math.cos(T0 * 0.33) * 0.03); band.rotation.z = T0 * 0.05;
    // Wasser: Ruhe + Ringwellen
    const calm = calmAt(T0); water.material.uniforms.calm.value = calm; CAUS.still.value = calm;
    const act = []; for (const r of RIP) { let [x, z, t0, k] = r; if (x === 'du') { const d = crew.du.position; x = d.x + 0.3; z = d.z + z; } if (T0 >= t0 && T0 - t0 < 6) act.push([x, z, t0, k]); }
    // Schritt-Ringe, solange gelaufen wird und das Wasser nicht still ist
    if (calm < 0.5) for (const n of ['du', 'blau']) { const p = crew[n].position; if (p.y < 0.05) act.push([p.x, p.z, T0 - ((T0 * 1.3 + (n === 'du' ? 0 : 0.5)) % 1.6), 0.5]); }
    act.sort((a, b) => b[2] - a[2]); const ru = water.material.uniforms.rip.value;
    for (let i = 0; i < 4; i++) { const a = act[i]; if (a) ru[i].set(a[0], a[1], a[2], a[3]); else ru[i].set(0, 0, -99, 0); }
    // Kamera
    const ll = camShot(camera, sh, T0, A);
    // Mindestabstand 2,4 m zu den Figuren (Nils: ästhetisch = Raum im Bild, keine Anzug-Nahaufnahmen); nur innerhalb des eigenen Raums
    if (!sh.close) {
      const zone = c => (Math.abs(c.x) < 7.7 && c.z > 0.35 && c.z < 47.6 && c.y < 4.3) ? 1 : (c.x > 8.1 && c.x < 22.7 && c.z > 14.75 && c.z < 17.25 && c.y < 2.9) ? 2 : (c.x > 20.25 && c.x < 22.75 && c.z > 17.2 && c.z < 29.6) ? 3 : (Math.abs(c.x) < 7.7 && c.z < -0.2 && c.z > -4.7 && c.y > 2.6) ? 4 : (c.x > 8.1 && c.x < 19.8 && c.z > 0.3 && c.z < 11.7) ? 5 : 0;
      const inPillar = c => [[-4, 4], [-4, 8], [-4, 12], [-4, 16], [-4, 20], [4, 4], [4, 8], [4, 12], [4, 16], [4, 20], [-4, 28], [0, 28], [4, 28], [-4, 32], [0, 32], [4, 32], [-4, 36], [0, 36], [4, 36], [-4, 40], [0, 40], [4, 40], [-4, 44], [0, 44], [4, 44], [14, 4], [14, 8]].some(([x, z]) => Math.abs(c.x - x) < 0.6 && Math.abs(c.z - z) < 0.6);
      const z0 = zone(camera.position);
      for (const n of ['du', 'blau']) { const ex = crew[n]; if (!ex.visible) continue; const ch = ex.position.clone().setY(ex.position.y + 1.1); const d = camera.position.distanceTo(ch);
        if (d < 2.4 && d > 0.05) { const dir = camera.position.clone().sub(ch).normalize(); for (let want = 2.4; want > d; want -= 0.1) { const c = ch.clone().addScaledVector(dir, want); if (zone(c) === z0 && z0 && !inPillar(c)) { camera.position.copy(c); break; } } } }
      camera.lookAt(ll[0], ll[1], ll[2]);
    }
    for (const n of ['du', 'blau']) { const ex = crew[n]; if (ex.visible && camera.position.distanceTo(ex.position.clone().setY(ex.position.y + 1.0)) < 0.65) ex.visible = false; }
    // Aufheller für Figuren (weich, aus Kamerarichtung oben)
    fill.position.copy(camera.position).add(new THREE.Vector3(0, 0.8, 0)); fill.intensity = 2.2; fill.distance = 7;
    glowL.position.set(22.0, 1.6, 16.0); glowL.intensity = 5;
  }
  const chk = checkShots(SHOTS.filter(x => x.t0 >= 4.19), DUR); console.log('SHOTCHECK', JSON.stringify(chk));
  return { DUR, SHOTS, apply };
}
