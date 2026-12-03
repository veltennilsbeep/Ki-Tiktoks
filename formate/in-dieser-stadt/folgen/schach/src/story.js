// Staging: wer/was ist zu welcher Zeit wo. Alle Zeiten aus timeline.json (Wort-Zeitstempel).
import * as THREE from 'three';
import { S, E, W, WE, DUR } from './timeline.js';
import { sq } from './board.js';
import { pose } from './avatar.js';
import { updateFx } from './town.js';
import { clamp01, ease, smooth } from './assets.js';

export let C = {};       // Cue-Zeiten
export function computeCues() {
  C = {};
  // Szene 1: Hand verschiebt Turm, Läufer wird geschlagen und vom Brett genommen
  C.rookGrab = S(1) - 0.2; C.rookMove0 = S(1) + 0.35; C.rookMove1 = W(1, 'bebt') - 0.05; C.rookRel = C.rookMove1 + 0.5;
  C.bishopGrab = W(2, 'geschlagen') - 0.1; C.bishopLift0 = W(2, 'verschwindet') - 0.1; C.bishopLift1 = E(2) + 0.4;
  // Szene 2: Springer springt weg (c6-e5), Dame weicht aus (g6-c2), Springer springt zurück (e5-c6)
  C.j1Land = W(5, 'bebten') - 0.05; C.j1Up = C.j1Land - 1.25;
  C.q0a = C.j1Land + 0.35; C.q0b = C.q0a + 1.2;
  C.j2Land = E(6) - 0.12; C.j2Up = C.j2Land - 1.15;
  // Szene 3: Dame c2-e4, e4-e7
  C.q1a = W(7, 'rückte') - 0.1; C.q1b = Math.min(WE(7, 'näher'), S(8) - 0.2);
  C.q2a = S(8) - 0.05; C.q2b = W(8, 'diagonal') + 0.35;
  C.danger0 = C.q2b; C.danger1 = E(9) + 0.2; C.danger2 = S(16); C.danger3 = W(18, 'Springer');
  // Szene 4/5: Rathaus, Pfeile auf dem alten Brett
  C.exit0 = S(10) - 0.3; C.exit1 = E(10) + 0.6;
  C.ar1 = W(12, 'Zug'); C.ar2 = W(12, 'Springer'); C.ar3 = W(12, 'herangesprungen'); C.ar4 = C.ar3 + 0.6;
  C.ar5 = W(13, 'Dame'); C.ar6 = W(13, 'zurückgewichen');
  C.glow = W(14, 'Springer'); C.realize = W(14, 'verstand'); C.relief = W(15, 'ferngehalten');
  // Szene 6: Keller, letzter Sprung, Dame verschwindet
  C.run0 = S(17) - 0.2; C.run1 = E(17) + 0.4;
  C.j3Land = W(19, 'Feld'); C.j3Up = Math.max(W(18, 'sprang') - 0.25, C.j3Land - 1.6);
  C.qGrab = C.j3Land - 1.25; C.qLift0 = C.j3Land - 0.8; C.qLift1 = W(20, 'verschwand') + 0.6; C.qLightsOff = W(21, 'Stadt'); C.qGone = E(21) + 0.3;
  // Szene 7
  C.out0 = S(22) - 0.1; C.out1 = W(22, 'stand');
  C.end = DUR();
  return C;
}

// ---------- Hilfsfunktionen ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function slide(p, a, b, t0, t1, t) { const k = ease(clamp01((t - t0) / (t1 - t0))); p.position.copy(lerpV(sq(a), sq(b), k)); return k; }
function jump(p, a, b, t0, t1, t, h = 92) { const k0 = clamp01((t - t0) / (t1 - t0)); const k = ease(k0); const pos = lerpV(sq(a), sq(b), k); pos.y = 4 * h * k0 * (1 - k0); p.position.copy(pos); p.rotation.z = Math.sin(k0 * Math.PI) * 0.12 * Math.sign(sq(b).x - sq(a).x); return k0; }
// Beben-Envelope
function quake(events, t) { let q = 0; for (const e of events) { const dt = t - e.t; if (dt >= -0.05 && dt < 3) q += e.amp * Math.exp(-Math.max(0, dt) * 2.6) * (dt < 0 ? 0 : 1); } return q; }
function shakeTown(group, q, t, seed) { const n = (a) => Math.sin(t * 37 + a + seed) * 0.6 + Math.sin(t * 61 + a * 2 + seed) * 0.4; group.position.set(n(1) * q * 0.45, Math.abs(n(2)) * q * 0.12, n(3) * q * 0.45); group.rotation.set(n(4) * q * 0.012, 0, n(5) * q * 0.012); }
function markFade(m, t0, t1, t, fin = 0.25, fout = 0.5) { m.userData.set(t < t0 || t > t1 + fout ? 0 : Math.min(clamp01((t - t0) / fin), 1 - clamp01((t - t1) / fout))); }
/** Hand-Keyframes: [{t, p:[x,y,z], yaw, pitch, grip}] */
function handAt(hand, keys, t) {
  if (t < keys[0].t || t > keys[keys.length - 1].t) { hand.visible = false; return null; }
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1], k = ease(clamp01((t - a.t) / (b.t - a.t)));
  hand.visible = true; hand.position.set(...a.p.map((v, j) => v + (b.p[j] - v) * k));
  hand.rotation.set(0, 0, 0); hand.rotateY(a.yaw + (b.yaw - a.yaw) * k); hand.rotateX(a.pitch + (b.pitch - a.pitch) * k);
  hand.userData.setGrip(a.grip + (b.grip - a.grip) * k); return k;
}
/** Punkt unter den gekrümmten Fingern (dort hängt die gegriffene Figur) */
function gripPoint(hand) { hand.updateMatrixWorld(true); return V(0, -24, 26).applyMatrix4(hand.matrixWorld); }

// Figur auf Stadtboden der Bauernstadt platzieren (lokale Koordinaten)
function place(av, x, z, ry, y = 0) { av.visible = true; av.position.set(x, y, z); av.rotation.set(0, ry, 0); }
function walk(av, a, b, t0, t1, t, y = 0, amp = 0.75) { const k = clamp01((t - t0) / (t1 - t0)); const x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k; const ry = Math.atan2(b[0] - a[0], b[1] - a[1]); av.visible = true; av.position.set(x, y, z); av.rotation.set(0, ry, 0); const moving = k > 0 && k < 1; pose(av, moving ? { walk: (t - t0) * 9, amp } : {}); return k; }
const faceDir = (dx, dz) => Math.atan2(dx, dz);
const NE = faceDir(1, -1), WEST = -Math.PI / 2, NORTH = Math.PI;

// Statisten auf dem Platz (lokal Bauernstadt)
const EX_POS = [[-2.5, 1.0], [2.8, 0.2], [-1.0, 6.0], [3.6, 5.0], [-6.0, 3.2], [6.2, 8.2], [1.2, 9.6], [-3.6, -1.8], [-8.2, 8.8], [8.4, 3.6]];
const HATCH = [[-4.4, 7.6], [4.4, 7.8]];

// ---------- Altes Schachbrett im Rathaus: eingezeichnete Zugfolge ----------
const ARROWS = [ // [von, über, nach, Farbe, gestrichelt]
  ['f1', null, 'b5', 'w', false, 1], ['c6', 'c4', 'd4', 'k', false, 2], ['b5', null, 'b1', 'w', true, 3],
  ['b1', null, 'g6', 'w', false, 4], ['c6', 'c5', 'e5', 'k', false, 5], ['g6', null, 'c2', 'w', true, 6],
];
let boardKey = '';
function drawRecordBoard(rb, t) {
  const at = [C.ar1, C.ar2, C.ar5, C.ar3 - 0.15, C.ar3 + 0.35, C.ar6];
  const vis = at.map(a => t >= a); const glow = t >= C.glow; const key = vis.join() + glow;
  if (key === boardKey) return; boardKey = key;
  const c = rb.canvas, x = c.getContext('2d'), N = 1024, m = 64, q = (N - 2 * m) / 8;
  x.fillStyle = '#5a3a22'; x.fillRect(0, 0, N, N);
  for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) { x.fillStyle = (f + r) % 2 ? '#c9a878' : '#6e4a2c'; x.fillRect(m + f * q, m + r * q, q, q); }
  x.strokeStyle = '#2a1a0e'; x.lineWidth = 6; x.strokeRect(m, m, N - 2 * m, N - 2 * m);
  x.fillStyle = '#e8d0a0'; x.font = 'bold 34px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  'abcdefgh'.split('').forEach((l, i) => { x.fillText(l, m + (i + 0.5) * q, N - m / 2); }); for (let r = 0; r < 8; r++) x.fillText(String(8 - r), m / 2, m + (r + 0.5) * q);
  // Altes Papier-Gefühl
  const g = x.createRadialGradient(N / 2, N / 2, 100, N / 2, N / 2, 720); g.addColorStop(0, 'rgba(255,230,180,0.08)'); g.addColorStop(1, 'rgba(40,20,5,0.4)'); x.fillStyle = g; x.fillRect(0, 0, N, N);
  const P = s => [m + (s.charCodeAt(0) - 97 + 0.5) * q, m + (8 - +s[1] + 0.5) * q];
  const piece = (s, col, letter) => { const [px, py] = P(s); x.beginPath(); x.arc(px, py, q * 0.32, 0, 7); x.fillStyle = col === 'w' ? '#f4ecda' : '#16141a'; x.fill(); x.lineWidth = 5; x.strokeStyle = col === 'w' ? '#2a2018' : '#d8c8a8'; x.stroke(); x.fillStyle = col === 'w' ? '#2a2018' : '#f0e4c8'; x.font = `bold ${q * 0.36}px sans-serif`; x.fillText(letter, px, py + 2); };
  ARROWS.forEach(([a, via, b, col, dash, num], i) => {
    if (!vis[i]) return; const pts = [a, via, b].filter(Boolean).map(P);
    const red = glow && col === 'k'; x.strokeStyle = red ? '#ff3a24' : (col === 'w' ? '#f8f0dc' : '#3ac8ff'); x.lineWidth = red ? 16 : 12; x.lineCap = 'round'; x.lineJoin = 'round';
    x.setLineDash(dash ? [22, 18] : []); if (red) { x.shadowColor = '#ff2a10'; x.shadowBlur = 30; }
    x.beginPath(); x.moveTo(...pts[0]); pts.slice(1).forEach(p => x.lineTo(...p)); x.stroke(); x.setLineDash([]); x.shadowBlur = 0;
    const [ex, ey] = pts[pts.length - 1], [sx, sy] = pts[pts.length - 2]; const ang = Math.atan2(ey - sy, ex - sx);
    x.fillStyle = x.strokeStyle; x.beginPath(); x.moveTo(ex + Math.cos(ang) * 10, ey + Math.sin(ang) * 10); x.lineTo(ex - Math.cos(ang - 0.5) * 40, ey - Math.sin(ang - 0.5) * 40); x.lineTo(ex - Math.cos(ang + 0.5) * 40, ey - Math.sin(ang + 0.5) * 40); x.fill();
    const [nx, ny] = pts[0]; x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(nx - q * 0.3, ny - q * 0.3, 20, 0, 7); x.fill(); x.fillStyle = '#1a1208'; x.font = 'bold 28px sans-serif'; x.fillText(String(num), nx - q * 0.3, ny - q * 0.28);
  });
  if (glow) ['b5', 'g6'].forEach(s => { const [px, py] = P(s); x.strokeStyle = '#ff3a24'; x.lineWidth = 10; x.shadowColor = '#ff2a10'; x.shadowBlur = 30; x.beginPath(); x.arc(px, py, q * 0.46, 0, 7); x.stroke(); x.shadowBlur = 0; });
  piece('d6', 'b', 'B'); piece('c6', 'b', 'S'); piece('e7', 'w', 'D');
  rb.tex.needsUpdate = true;
}

export function stageFrame(Wd, t) {
  drawRecordBoard(Wd.towns.pawn.rathaus.board, t);
  const { pawn, knight, queen, towns, held, nia, extras, kExtras, marks } = Wd;
  // ---------- Figuren ----------
  // Turm a1-a4 (Szene 1) mit weißer Hand
  const R = Wd.pieces.R; const rookK = slide(R, 'a1', 'a4', C.rookMove0, C.rookMove1, t);
  const rp = R.position, rTop = R.userData.topY;
  const hw = Wd.handW;
  let hk = null;
  if (t < C.bishopGrab - 1.2) {
    hk = handAt(hw, [
      { t: C.rookGrab - 1.6, p: [rp.x * 0 + sq('a1').x, rTop + 330, sq('a1').z + 330], yaw: Math.PI, pitch: 0.55, grip: 0 },
      { t: C.rookGrab, p: [sq('a1').x, rTop + 34, sq('a1').z + 26], yaw: Math.PI, pitch: 0.42, grip: 0.1 },
      { t: C.rookMove0, p: [sq('a1').x, rTop + 30, sq('a1').z + 26], yaw: Math.PI, pitch: 0.42, grip: 0.85 },
      { t: C.rookMove1, p: [sq('a4').x, rTop + 30, sq('a4').z + 26], yaw: Math.PI, pitch: 0.42, grip: 0.85 },
      { t: C.rookRel, p: [sq('a4').x, rTop + 40, sq('a4').z + 30], yaw: Math.PI, pitch: 0.45, grip: 0.1 },
      { t: C.rookRel + 1.0, p: [sq('a4').x - 40, rTop + 330, sq('a4').z + 360], yaw: Math.PI, pitch: 0.55, grip: 0 },
    ], t);
  } else {
    // Läufer h4 wird geschlagen und hochgehoben
    const bp = sq('h4'), bTop = Wd.pieces.bB.userData.topY;
    hk = handAt(hw, [
      { t: C.bishopGrab - 1.2, p: [bp.x + 30, bTop + 330, bp.z + 330], yaw: Math.PI, pitch: 0.55, grip: 0 },
      { t: C.bishopGrab, p: [bp.x, bTop + 34, bp.z + 26], yaw: Math.PI, pitch: 0.42, grip: 0.1 },
      { t: C.bishopLift0, p: [bp.x, bTop + 34, bp.z + 26], yaw: Math.PI, pitch: 0.42, grip: 0.9 },
      { t: C.bishopLift1, p: [bp.x + 60, bTop + 420, bp.z + 260], yaw: Math.PI, pitch: 0.3, grip: 0.9 },
      { t: C.bishopLift1 + 3, p: [bp.x + 90, bTop + 700, bp.z + 420], yaw: Math.PI, pitch: 0.3, grip: 0.9 },
    ], t);
    const B = Wd.pieces.bB;
    if (t >= C.bishopLift0) { const g = gripPoint(hw); B.position.set(g.x, g.y - B.userData.topY + 2, g.z); B.rotation.x = -clamp01((t - C.bishopLift0) / 2) * 0.25; }
    B.visible = t < C.bishopLift1 + 2.5;
  }
  // Springer
  const kn = knight;
  if (t < C.j1Up) kn.position.copy(sq('c6'));
  else if (t < C.j2Up) jump(kn, 'c6', 'e5', C.j1Up, C.j1Land, t);
  else if (t < C.j3Up) jump(kn, 'e5', 'c6', C.j2Up, C.j2Land, t);
  else jump(kn, 'c6', 'e7', C.j3Up, C.j3Land, t, 105);
  // Dame
  let qVisible = true;
  if (t < C.q1a) slide(queen, 'g6', 'c2', C.q0a, C.q0b, t);
  else if (t < C.q2a) slide(queen, 'c2', 'e4', C.q1a, C.q1b, t);
  else if (t < C.qLift0) slide(queen, 'e4', 'e7', C.q2a, C.q2b, t);
  // Schwarze Hand nimmt die Dame
  const ep = sq('e7'), qTop = queen.userData.topY;
  const hb = Wd.handB;
  handAt(hb, [
    { t: C.qGrab - 1.3, p: [ep.x - 20, qTop + 360, ep.z - 340], yaw: 0, pitch: 0.55, grip: 0 },
    { t: C.qGrab, p: [ep.x, qTop + 40, ep.z - 28], yaw: 0, pitch: 0.42, grip: 0.1 },
    { t: C.qLift0, p: [ep.x, qTop + 40, ep.z - 28], yaw: 0, pitch: 0.42, grip: 0.95 },
    { t: C.qLift1, p: [ep.x - 30, qTop + 300, ep.z - 220], yaw: 0, pitch: 0.3, grip: 0.95 },
    { t: C.qGone + 2, p: [ep.x - 60, qTop + 900, ep.z - 600], yaw: 0, pitch: 0.25, grip: 0.95 },
  ], t);
  if (t >= C.qLift0) {
    const g = gripPoint(hb); queen.position.set(g.x, g.y - qTop - 4, g.z); queen.rotation.x = clamp01((t - C.qLift0) / 1.5) * 0.18;
    qVisible = t < C.qGone + 2;
  }
  queen.visible = qVisible;
  // Lichter der Damen-Stadt gehen aus
  const qLight = 1 - smooth(C.qLightsOff - 0.2, C.qLightsOff + 0.7, t) * (0.6 + 0.4 * (Math.sin(t * 40) > 0 ? 1 : 0));
  towns.queen.group.traverse(o => { if (o.isMesh && o.material.emissive && o.material.userData.baseEm == null) o.material.userData.baseEm = o.material.emissiveIntensity; });
  towns.queen.group.traverse(o => { if (o.isMesh && o.material.userData.baseEm != null && o.material.userData.queenOwned) o.material.emissiveIntensity = o.material.userData.baseEm * qLight; });

  // ---------- Markierungen ----------
  markFade(marks.rook, C.rookMove0 - 0.3, C.rookMove1 + 0.3, t);
  markFade(marks.j1, C.j1Up - 0.25, C.j1Land + 0.3, t);
  markFade(marks.q0, C.q0a - 0.2, C.q0b + 0.2, t);
  markFade(marks.j2, C.j2Up - 0.25, C.j2Land + 0.3, t);
  markFade(marks.q1, C.q1a - 0.2, C.q1b + 0.2, t);
  markFade(marks.q2, C.q2a - 0.2, C.q2b + 0.2, t);
  markFade(marks.danger, C.danger0, C.danger1, t, 0.15, 0.4);
  if (t > C.danger2 - 0.5) markFade(marks.danger, C.danger2, C.danger3, t, 0.15, 0.4);
  marks.danger.userData.set(marks.danger.visible ? (0.75 + 0.25 * Math.sin(t * 9)) * (marks.danger.children[0].material.opacity / 0.85) : 0);
  markFade(marks.j3, C.j3Up - 0.4, C.j3Land + 0.3, t);

  // ---------- Beben ----------
  const pawnEv = [{ t: C.j1Land, amp: 1.0 }, { t: C.j2Land, amp: 1.25 }, { t: C.q2b, amp: 0.35 }, { t: C.j3Up, amp: 0.5 }, { t: C.j3Land, amp: 1.35 }];
  const knEv = [{ t: C.j1Up, amp: 0.8 }, { t: C.j1Land, amp: 1.5 }, { t: C.j2Up, amp: 0.8 }, { t: C.j2Land, amp: 1.5 }, { t: C.j3Up, amp: 0.8 }, { t: C.j3Land, amp: 1.7 }];
  const qEv = [{ t: C.q0a, amp: 0.6 }, { t: C.q1a, amp: 0.6 }, { t: C.q2a, amp: 0.6 }, { t: C.j3Land, amp: 1.6 }];
  const qp = quake(pawnEv, t), qk = quake(knEv, t), qq = quake(qEv, t);
  const qr = quake([{ t: C.rookMove0, amp: 0.9 }, { t: C.rookMove1, amp: 1.2 }], t);
  shakeTown(towns.pawn.group, qp, t, 1); shakeTown(towns.knight.group, qk, t, 2); shakeTown(towns.queen.group, qq, t, 3); shakeTown(R.userData.town, qr * 6, t, 4);
  const dmgP = 0.2 + (t > C.j1Land ? 0.15 : 0) + (t > C.j2Land ? 0.15 : 0) + (t > C.j3Land ? 0.3 : 0);
  const dmgK = 0.3 + (t > C.j1Land ? 0.15 : 0) + (t > C.j2Land ? 0.15 : 0) + (t > C.j3Land ? 0.3 : 0);
  updateFx(towns.pawn.fx, t, pawnEv, dmgP); updateFx(towns.knight.fx, t, knEv, dmgK); updateFx(towns.queen.fx, t, qEv, 0);
  towns.pawn.holes.forEach((h, i) => h.visible = i / towns.pawn.holes.length < dmgP - 0.15);
  towns.knight.holes.forEach((h, i) => h.visible = i / towns.knight.holes.length < dmgK - 0.1);
  const swing = (lamps, q, s) => lamps.forEach((l, i) => { l.rotation.z = Math.sin(t * 5.5 + i) * Math.min(0.5, q * 0.35); l.rotation.x = Math.cos(t * 4.7 + i * 2) * Math.min(0.35, q * 0.2); });
  swing(towns.pawn.lamps, qp); swing(towns.knight.lamps, qk); swing(towns.queen.lamps, qq);
  // Silhouetten in der Damen-Stadt wippen
  towns.queen.people.forEach(p => { p.position.y = Math.abs(Math.sin(t * 3 + p.userData.ph)) * 0.08; });

  // Kellerluken öffnen sich zum Hineinrennen und Herauskommen
  const hOpen = Math.max(smooth(C.run0 - 0.6, C.run0, t) * (1 - smooth(C.run1 + 0.7, C.run1 + 1.2, t)), smooth(C.out0 - 0.5, C.out0, t) * (1 - smooth(S(23), S(23) + 0.5, t)));
  towns.pawn.hatches.forEach(h => h.userData.setOpen(hOpen));
  stageCharacters(Wd, t, qp, qk);
  return { qp, qk };
}

function stageCharacters(Wd, t, qp, qk) {
  const { held, nia, extras, kExtras, towns } = Wd; const T = towns.pawn.terrace; const RH = towns.pawn.rathaus.group.position;
  const scared = qp > 0.35;
  // Rathaus-Innenraum (lokal Stadt): Tisch bei (0, -7.0), Tür bei z = -3.1, Westfenster x = -5, Nordfenster (2.5, -10.1)
  // ---- Erzähler ----
  let hf = 'smile';
  if (t < S(3)) { held.visible = true; place(held, -0.6, 2.5, 0.4); pose(held, {}); }
  else if (t < S(9)) { // Dach-Terrasse mit Nia
    place(held, T.x - 1.4, T.z - 0.8, WEST, T.y); const lookQ = t > S(7) ? smooth(S(7), S(7) + 0.8, t) : 0; held.rotation.y = WEST - lookQ * 2.36;
    pose(held, { look: t > S(4) && t < S(5) ? -0.15 : 0 }); hf = scared ? 'scared' : (t > S(5) ? 'nervous' : 'smile'); if (t > S(7)) hf = 'scared';
  } else if (t < S(10)) { walk(held, [-1.0, 4.0], [-0.4, -2.6], S(9), E(9) + 0.3, t); hf = 'scared'; }
  else if (t < S(15)) { place(held, 0.15, -5.75, NORTH); pose(held, { look: t > C.ar1 && t < C.ar6 ? Math.sin((t - C.ar1) * 1.4) * 0.15 : 0 }); hf = t < S(11) ? 'nervous' : 'nervous';
    if (t > C.realize) hf = 'shocked'; held.userData.head.rotation.x = 0.35; }
  else if (t < S(16)) { place(held, -4.1, -6.4, WEST); pose(held, {}); hf = t > C.relief - 0.2 ? 'smile' : 'shocked'; }
  else if (t < S(22)) { place(held, 2.5, -9.4, NORTH); pose(held, { look: t > C.j3Up && t < C.j3Land ? -0.3 + clamp01((t - C.j3Up) / (C.j3Land - C.j3Up)) * 0.7 : 0.1 }); hf = t < S(18) ? 'nervous' : (t < C.j3Land ? 'shocked' : 'shocked'); if (t > S(20)) hf = 'smile'; }
  else if (t < S(23)) { walk(held, [0, -3.0], [-1.6, 4.6], C.out0 + 0.2, E(22) - 0.1, t); hf = 'smile'; }
  else { place(held, 12.6, -2.6, NE); pose(held, { look: t > S(26) ? 0 : 0.1 }); hf = 'smile'; }
  if (scared && hf === 'smile') hf = 'scared';
  held.userData.setFace(hf);
  // ---- Nia ----
  let nf = 'nervous';
  if (t < S(3)) { place(nia, 0.9, 2.9, -0.5); pose(nia, {}); nf = 'smile'; }
  else if (t < S(9)) { place(nia, T.x - 1.4, T.z + 0.9, WEST, T.y); if (t > S(7)) nia.rotation.y = WEST - smooth(S(7), S(7) + 0.8, t) * 2.36; pose(nia, { point: t > S(6) && t < S(7) - 0.2 }); nf = scared ? 'scared' : (t > S(6) ? 'angry' : 'nervous'); if (t > S(7)) nf = 'scared'; }
  else if (t < S(10)) { walk(nia, [0.6, 4.6], [0.6, -2.4], S(9), E(9) + 0.3, t); nf = 'scared'; }
  else if (t < S(16)) { place(nia, 0.3, -3.5, NORTH); pose(nia, { wave: t > S(12) && Math.sin(t * 3) > 0.2 }); nf = 'nervous'; }
  else if (t < S(17) + 0.6) { place(nia, 0.3, -3.5, NORTH); pose(nia, { wave: true }); nf = 'scared'; }
  else if (t < C.run1 + 0.4) { // rennt zur Kellerluke und steigt hinab
    const k = walk(nia, [0.3, -2.6], [HATCH[0][0] + 0.5, HATCH[0][1] - 0.3], S(17) + 0.6, C.run1, t, 0, 0.9); nf = 'scared';
    if (k >= 1) nia.position.y = -2.2 * clamp01((t - C.run1) / 0.4);
  } else if (t < C.out0) { nia.visible = false; }
  else if (t < S(23)) { const k = clamp01((t - C.out0) / 0.9); place(nia, HATCH[0][0] + 0.3, HATCH[0][1] - 0.4 - k * 0.6, NORTH, -2.0 + 2.0 * k); if (k >= 1) walk(nia, [HATCH[0][0] + 0.3, HATCH[0][1] - 1.0], [-2.6, 5.4], C.out0 + 0.9, C.out0 + 3.4, t); else pose(nia, { walk: t * 9, amp: 0.5 }); nf = t > C.out1 ? 'smile' : 'nervous'; }
  else { place(nia, 13.6, -1.2, NE + 0.1); pose(nia, {}); nf = 'smile'; }
  if (scared && (nf === 'smile' || nf === 'nervous')) nf = 'scared';
  nia.userData.setFace(nf);
  // ---- Statisten ----
  extras.forEach((a, i) => {
    const [bx, bz] = EX_POS[i]; const h = HATCH[i % 2]; let f = 'smile';
    const towardKnight = WEST + (bz - 1) * 0.04, towardQueen = NE;
    if (t < S(7)) { // Platz: Alltag, dann Ärger über den Springer
      place(a, bx, bz, i * 0.9); pose(a, { look: Math.sin(t * 0.7 + i) * 0.3 });
      if (t > C.j1Land - 0.3) { a.rotation.y = towardKnight; f = 'nervous'; }
      if (t > S(6)) { pose(a, { point: i % 3 !== 2 }); f = i % 2 ? 'angry' : 'nervous'; }
      if (qp > 0.35) f = 'scared';
    } else if (t < S(9)) { place(a, bx, bz, towardQueen); pose(a, { point: i % 2 === 0 && t > C.q2b }); f = t > C.q1a + 0.5 ? 'scared' : 'nervous'; if (i % 4 === 1) f = 'shocked'; }
    else if (t < S(10)) { const k = walk(a, [bx, bz], [(i % 5 - 2) * 0.6, -2.4], S(9) + i * 0.08, E(9) + 0.6, t, 0, 0.9); f = 'scared'; }
    else if (t < S(11)) { // strömen aus dem Rathaus (nur 4 sichtbar im Innenraum, Rest draußen)
      if (i < 4) { walk(a, [(i - 1.5) * 1.1, -8.5 + (i % 2) * 0.8], [(i - 1.5) * 0.5, -1.0], C.exit0 + i * 0.25, C.exit0 + 1.6 + i * 0.25, t, 0, 0.9); }
      else a.visible = false; f = 'scared';
    } else if (t < S(16)) { a.visible = false; }
    else if (t < C.run1 + 0.5) { // rennen in die Keller
      const start = [h[0] + (i % 2 ? 4 : -4) + (i % 3) * 0.8, h[1] - 5 + (i % 4)], end = [h[0], h[1]];
      const t0 = S(16) + 0.4 + i * 0.22, t1 = t0 + 2.2;
      const k = walk(a, start, end, t0, t1, t, 0, 0.95); if (k >= 1) a.position.y = -2.2 * clamp01((t - t1) / 0.35); if (t > t1 + 0.35) a.visible = false; f = 'scared';
    } else if (t < C.out0 + 0.2) a.visible = false;
    else { // kommen wieder heraus
      const t0 = C.out0 + 0.3 + i * 0.28; const k = clamp01((t - t0) / 0.8);
      if (t < t0) { a.visible = false; }
      else if (k < 1) { place(a, h[0], h[1], i % 2 ? Math.PI : 0, -2.2 + 2.2 * k); pose(a, { walk: t * 9, amp: 0.5 }); }
      else { const tgt = [bx * 0.8, bz * 0.6 - 1]; walk(a, [h[0], h[1] - 0.6], tgt, t0 + 0.8, t0 + 3, t, 0, 0.6); if (t > t0 + 3) { a.rotation.y = towardQueen + (i - 5) * 0.08; pose(a, { look: Math.sin(t + i) * 0.2 }); } }
      f = t > S(23) ? 'smile' : 'nervous';
    }
    if (a.visible && Math.abs(a.userData.legs[0].rotation.x) < 0.01) { a.userData.torso.rotation.y = Math.sin(t * 1.3 + i * 1.7) * 0.05; }
    a.userData.setFace(f);
  });
  // ---- Bewohner der Springer-Stadt (lokal Springer-Plattform) ----
  const KF = towns.knight.flatRoof;
  const kpos = [[KF.x - 0.8, KF.z - 1.0, KF.y], [KF.x + 0.6, KF.z + 1.1, KF.y], [-4.5, -7.5, 0], [-2.0, 7.0, 0]];
  kExtras.forEach((a, i) => {
    const [x, z, y] = kpos[i]; place(a, x, z, -Math.PI / 2 + (i - 1.5) * 0.3, y);
    // Blickrichtung: lokal -x zeigt (bei Springer-Drehung -90°) Richtung Welt +z ... einfache Lösung: Richtung Bauernstadt berechnen
    const pw = Wd.pawn.position, kw = Wd.knight.position; const dir = new THREE.Vector3(pw.x - kw.x, 0, pw.z - kw.z); dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), -Wd.knight.rotation.y);
    a.rotation.y = Math.atan2(dir.x, dir.z) + (i - 1.5) * 0.15;
    pose(a, { wave: t > S(25) && i === 1 && Math.sin(t * 4) > -0.2 });
    a.userData.setFace(qk > 0.35 ? 'scared' : (t > S(23) ? 'smile' : 'nervous'));
  });
}
