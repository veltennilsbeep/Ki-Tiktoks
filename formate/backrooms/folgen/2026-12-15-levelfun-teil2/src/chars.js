// 2D-Figuren (Stickman-Look mit dicker schwarzer Kontur) als Billboards in der 3D-Welt.
import * as THREE from 'three';
import { blob } from './tex.js';

const OL = '#111214';
const K = 2; // Canvas-Auflösung (512x1024 * K/2)

function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function fs(c, fill, lw = 10) { c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); }
function limb(c, pts, w, col) { // Gliedmaße: schwarze Kontur + Farbfüllung
  c.lineCap = 'round'; c.lineJoin = 'round';
  const path = () => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); };
  path(); c.strokeStyle = OL; c.lineWidth = w + (col ? 12 : 0); c.stroke();
  if (col) { path(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
}
const P = (a, b) => [a, b];

// ---------------- DU ----------------
export const DEF_STYLE = { skin: '#fbf8f2', hair: '#4a2f1e', shirt: '#f2c12e', shirtD: '#d9a51c', shorts: '#27396b', towel: true, cap: null, ring: null, bare: false, longHair: false };
let ST = DEF_STYLE;
function face(c, cx, cy, s, side) {
  const e = s.expr || 'neutral', lk = s.look || 0, sh = e === 'panic' ? Math.sin(s.t * 70) * 2.5 : 0, blink = s.blink;
  const eyes = side ? [[cx + 52, cy + 4]] : [[cx - 42, cy + 8], [cx + 42, cy + 8]];
  c.lineCap = 'round';
  for (let i = 0; i < eyes.length; i++) {
    const [ex, ey] = eyes[i];
    if (blink) { c.beginPath(); c.moveTo(ex - 13, ey); c.lineTo(ex + 13, ey); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); continue; }
    if (e === 'scared' || e === 'panic') {
      c.beginPath(); c.ellipse(ex + sh, ey, 25, 29, 0, 0, 7); fs(c, '#ffffff', 7);
      c.beginPath(); c.arc(ex + sh + lk * 9 + (side ? 6 : 0), ey + 2, 8.5, 0, 7); c.fillStyle = OL; c.fill();
    } else {
      c.beginPath(); c.ellipse(ex + lk * 5, ey, 12, 16, 0, 0, 7); c.fillStyle = OL; c.fill();
      c.beginPath(); c.arc(ex + lk * 5 + 4, ey - 6, 4, 0, 7); c.fillStyle = '#fff'; c.fill();
    }
    // Augenbrauen
    c.beginPath(); c.lineWidth = 8; c.strokeStyle = OL;
    const by = ey - (e === 'scared' || e === 'panic' ? 46 : 36), inner = side ? -1 : (i === 0 ? 1 : -1);
    if (e === 'scared' || e === 'panic') { c.moveTo(ex - 20 * inner, by + 4); c.lineTo(ex + 16 * inner, by - 8); }
    else if (e === 'confused' && i === 1) { c.moveTo(ex - 18, by - 10); c.quadraticCurveTo(ex, by - 22, ex + 18, by - 8); }
    else if (e === 'worried') { c.moveTo(ex - 18 * inner, by + 2); c.lineTo(ex + 16 * inner, by - 6); }
    else { c.moveTo(ex - 16, by); c.lineTo(ex + 16, by); }
    c.stroke();
  }
  // Mund
  const mx = side ? cx + 66 : cx, my = cy + 64; c.lineWidth = 7; c.strokeStyle = OL; c.beginPath();
  if (e === 'scared') { c.ellipse(mx, my + 4, 10, 13, 0, 0, 7); c.fillStyle = '#3a1414'; c.fill(); c.stroke(); }
  else if (e === 'panic') { c.moveTo(mx - 26, my); for (let k = 0; k < 4; k++) c.lineTo(mx - 26 + (k + 0.5) * 13, my + (k % 2 ? -6 : 6)); c.lineTo(mx + 26, my); c.stroke(); }
  else if (e === 'confused') { c.moveTo(mx - 18, my + 4); c.lineTo(mx + 16, my - 4); c.stroke(); }
  else if (e === 'worried') { c.moveTo(mx - 16, my + 4); c.quadraticCurveTo(mx, my - 6, mx + 16, my + 4); c.stroke(); }
  else { c.moveTo(mx - 15, my); c.quadraticCurveTo(mx, my + 6, mx + 15, my); c.stroke(); }
  if (e === 'panic' || e === 'scared') { // Schweißtropfen
    const dx = side ? cx - 70 : cx + 98, dy = cy - 40 + ((s.t * 40) % 30);
    c.beginPath(); c.moveTo(dx, dy - 22); c.quadraticCurveTo(dx + 14, dy, dx, dy + 8); c.quadraticCurveTo(dx - 14, dy, dx, dy - 22); fs(c, '#8fd3f4', 5);
  }
}
function headFront(c, cx, cy, s) {
  const SKIN = ST.skin, HAIR = ST.hair;
  c.beginPath(); c.arc(cx, cy, 112, 0, 7); fs(c, SKIN, 10);
  // Haare
  c.save(); c.beginPath(); c.arc(cx, cy, 107, 0, 7); c.clip();
  c.beginPath(); c.moveTo(cx - 120, cy - 30); c.quadraticCurveTo(cx - 60, cy - 70, cx - 20, cy - 52); c.quadraticCurveTo(cx + 20, cy - 80, cx + 120, cy - 40); c.lineTo(cx + 120, cy - 140); c.lineTo(cx - 120, cy - 140); c.closePath(); c.fillStyle = HAIR; c.fill(); c.restore();
  c.beginPath(); c.moveTo(cx - 106, cy - 34); c.quadraticCurveTo(cx - 60, cy - 70, cx - 20, cy - 52); c.quadraticCurveTo(cx + 20, cy - 80, cx + 108, cy - 38); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.arc(cx, cy, 112, 0, 7); c.lineWidth = 10; c.strokeStyle = OL; c.stroke();
  face(c, cx, cy, s, false);
}
function headBack(c, cx, cy) {
  const SKIN = ST.skin, HAIR = ST.hair;
  c.beginPath(); c.arc(cx, cy, 112, 0, 7); fs(c, SKIN, 10);
  c.save(); c.beginPath(); c.arc(cx, cy, 107, 0, 7); c.clip(); c.beginPath(); c.moveTo(cx - 120, cy + 50); c.quadraticCurveTo(cx, cy + 75, cx + 120, cy + 50); c.lineTo(cx + 120, cy - 140); c.lineTo(cx - 120, cy - 140); c.closePath(); c.fillStyle = HAIR; c.fill(); c.restore();
  c.beginPath(); c.moveTo(cx - 100, cy + 52); c.quadraticCurveTo(cx, cy + 75, cx + 100, cy + 52); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.arc(cx, cy, 112, 0, 7); c.lineWidth = 10; c.stroke();
}
function headSide(c, cx, cy, s) {
  const SKIN = ST.skin, HAIR = ST.hair;
  c.beginPath(); c.arc(cx, cy, 112, 0, 7); fs(c, SKIN, 10);
  c.save(); c.beginPath(); c.arc(cx, cy, 107, 0, 7); c.clip(); c.beginPath(); c.moveTo(cx + 120, cy - 52); c.quadraticCurveTo(cx + 30, cy - 70, cx - 10, cy - 20); c.quadraticCurveTo(cx - 30, cy + 30, cx - 60, cy + 70); c.lineTo(cx - 130, cy + 70); c.lineTo(cx - 130, cy - 140); c.lineTo(cx + 120, cy - 140); c.closePath(); c.fillStyle = HAIR; c.fill(); c.restore();
  c.beginPath(); c.moveTo(cx + 104, cy - 52); c.quadraticCurveTo(cx + 30, cy - 70, cx - 10, cy - 20); c.quadraticCurveTo(cx - 30, cy + 30, cx - 62, cy + 76); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.arc(cx, cy, 112, 0, 7); c.lineWidth = 10; c.stroke();
  // Ohr
  c.beginPath(); c.ellipse(cx - 18, cy + 18, 16, 22, 0, 0, 7); fs(c, SKIN, 7);
  face(c, cx, cy, s, true);
}
function towel(c, x, y, len) {
  rr(c, x - 22, y, 44, len, 10); fs(c, '#f6f6f0', 8);
  c.fillStyle = '#3b7fd1'; c.fillRect(x - 18, y + len - 44, 36, 9); c.fillRect(x - 18, y + len - 26, 36, 9);
}
function capAndHair(c, cx, cy, view) { // Badekappe / lange Haare über dem Kopf
  if (ST.longHair && view !== 'side') { c.save(); c.globalCompositeOperation = 'destination-over'; c.beginPath(); c.ellipse(cx, cy + 40, 132, 150, 0, Math.PI * 1.0, Math.PI * 2.0); c.lineTo(cx + 128, cy + 150); c.lineTo(cx - 128, cy + 150); c.closePath(); c.fillStyle = ST.hair; c.fill(); c.lineWidth = 10; c.strokeStyle = OL; c.stroke(); c.restore(); }
  if (ST.cap) { c.save(); c.beginPath(); c.arc(cx, cy, 107, 0, 7); c.clip(); c.fillStyle = ST.cap; c.fillRect(cx - 120, cy - 130, 240, view === 'back' ? 190 : 82); c.restore(); c.beginPath(); c.arc(cx, cy, 112, 0, 7); c.lineWidth = 10; c.strokeStyle = OL; c.stroke();
    if (view !== 'back') { c.beginPath(); c.moveTo(cx - 108, cy - 46); c.lineTo(cx + 108, cy - 46); c.lineWidth = 8; c.stroke(); } }
}
function torso(c, x, y, w, h, back) {
  rr(c, x, y, w, h, 44);
  if (ST.bare) { fs(c, ST.skin); if (!back) { c.beginPath(); c.arc(x + w / 2, y + h * 0.55, 5, 0, 7); c.fillStyle = OL; c.fill(); } }
  else { fs(c, ST.shirt); c.fillStyle = ST.shirtD; c.fillRect(x + 8, y + h - 34, w - 16, 10); }
}
function ring(c, cx, y) { if (!ST.ring) return; c.beginPath(); c.ellipse(cx, y, 132, 46, 0, 0, 7); fs(c, ST.ring, 10); c.beginPath(); c.ellipse(cx, y - 6, 82, 20, 0, 0, 7); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fill(); c.fillStyle = '#fff'; for (const dx of [-96, 0, 96]) { c.beginPath(); c.ellipse(cx + dx, y + 4, 16, 30, 0, 0, 7); c.fill(); } }

// Person (Du + Badegäste). Gehen: Phase aus zurückgelegtem Weg, Ausschlag aus Geschwindigkeit (walk = 0..1.4)
export function drawDu(c, s) {
  ST = s.style || DEF_STYLE;
  const v = s.view || 'front', t = s.t || 0, ph = s.phase || 0, wa = s.walk || 0;
  if (s.sit) return drawSit(c, s);
  const bob = -Math.abs(Math.sin(ph)) * 14 * Math.min(1, wa) + (s.shake ? Math.sin(t * 90) * 2 : 0);
  c.save(); c.translate(0, bob);
  if (v === 'side') {
    c.save(); if (s.dir < 0) { c.translate(512, 0); c.scale(-1, 1); }
    const lean = Math.min(0.12, wa * 0.07); c.translate(256, 770); c.rotate(lean * 0.6); c.translate(-256, -770);
    const hip = [256, 770], L1 = 112, L2 = 112;
    // Bein mit Knie: Oberschenkel-Winkel a, Knie beugt beim Nach-vorne-Schwingen
    const leg = (a, knee) => { const kn = [hip[0] + Math.sin(a) * L1, hip[1] + Math.cos(a) * L1]; const b2 = a - knee; const ft = [kn[0] + Math.sin(b2) * L2, kn[1] + Math.cos(b2) * L2]; const lowest = hip[1] + L1 + L2; return [hip, kn, [ft[0], Math.min(ft[1], lowest)]]; };
    const amp = 0.5 * Math.min(1.4, wa), s1 = Math.sin(ph);
    const a1 = s1 * amp, a2 = -a1;
    const k1 = Math.max(0, Math.cos(ph)) * 0.9 * Math.min(1.4, wa), k2 = Math.max(0, -Math.cos(ph)) * 0.9 * Math.min(1.4, wa);
    const shoe = (p, dark) => { c.beginPath(); c.ellipse(p[0] + 12, p[1] + 2, 26, 13, 0, 0, 7); c.fillStyle = dark ? '#2a2a2e' : OL; c.fill(); };
    const arm = (a) => { const sh = [252, 515]; const el = [sh[0] + Math.sin(a) * 95, sh[1] + Math.cos(a) * 95]; const fa = a + 0.25 * Math.min(1, wa) + (s.armRaise || 0); const hd = [el[0] + Math.sin(fa) * 95, el[1] + Math.cos(fa) * 95]; limb(c, [sh, el, hd], 13, null); c.beginPath(); c.arc(hd[0], hd[1], 15, 0, 7); c.fillStyle = OL; c.fill(); };
    const aa = -s1 * 0.55 * Math.min(1.4, wa);
    const pl2 = leg(a2, k2); limb(c, pl2, 14, ST.bare ? null : null); shoe(pl2[2], 1);
    arm(-aa + (s.armFwd || 0));
    rr(c, 206, 700, 100, 92, 20); fs(c, ST.shorts);
    const pl1 = leg(a1, k1); limb(c, pl1, 14, null); shoe(pl1[2]);
    torso(c, 194, 478, 124, 246); ring(c, 256, 735);
    if (ST.towel) towel(c, 236, 480, 150);
    arm(aa + (s.armFwd || 0));
    headSide(c, 258, 368, s); capAndHair(c, 258, 368, 'side');
    c.restore();
  } else {
    const back = v === 'back';
    const sway = Math.sin(ph) * 7 * Math.min(1, wa); c.translate(sway, 0);
    const hips = [[228, 778], [284, 778]], L = 214, A = Math.min(1.4, wa);
    const legs = () => { for (let i = 0; i < 2; i++) {
      const sp = Math.sin(ph + i * Math.PI), lift = Math.max(0, sp) * 46 * A; const spread = (s.spread || 0) * (i ? 1 : -1);
      const foot = [hips[i][0] + (i ? 10 : -10) + spread - sway * 0.6, hips[i][1] + L - lift - bob];
      const knee = [(hips[i][0] + foot[0]) / 2 + (i ? 16 : -16) * (lift / 46), (hips[i][1] + foot[1]) / 2 - lift * 0.15];
      limb(c, [hips[i], knee, foot], 14, null);
      const fw = 24 - (back ? 0 : 6) * (lift / 46), fh = 13 + (back ? 3 : 4) * (lift / 46); c.beginPath(); c.ellipse(foot[0] + (i ? 8 : -8), foot[1] + 4, fw, fh, 0, 0, 7); c.fillStyle = OL; c.fill(); } };
    legs();
    rr(c, 184, 700, 144, 92, 22); fs(c, ST.shorts); c.beginPath(); c.moveTo(256, 740); c.lineTo(256, 792); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
    const armF = (side) => { const sh = [256 + side * 76, 512]; let hd;
      const sw = Math.sin(ph + (side > 0 ? 0 : Math.PI)) * A; // vor/zurück: Hand hebt sich und kommt näher an den Körper
      if (s.arms === 'freeze') hd = [256 + side * 112, 690]; else if (s.arms === 'up') hd = [256 + side * 150, 380]; else if (s.arms === 'wall' && side > 0) hd = [256 + 150, 470]; else if (s.arms === 'reach' && side > 0) hd = [256 + 170, 560];
      else hd = [256 + side * (104 - Math.max(0, sw) * 18), 702 - Math.max(0, sw) * 52 + Math.max(0, -sw) * 6];
      const el = [(sh[0] + hd[0]) / 2 + side * 16, (sh[1] + hd[1]) / 2 + 6]; const front = (sw > 0) !== back;
      return () => { limb(c, [sh, el, hd], 13, null); c.beginPath(); c.arc(hd[0], hd[1], 16, 0, 7); c.fillStyle = OL; c.fill(); };
    };
    const L_ = armF(-1), R_ = armF(1);
    if (back) { L_(); R_(); }
    torso(c, 176, 478, 160, 246, back); ring(c, 256, 735);
    if (!back && !ST.bare) { c.beginPath(); c.moveTo(226, 482); c.quadraticCurveTo(256, 512, 286, 482); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); }
    if (ST.towel) towel(c, back ? 300 : 212, 480, back ? 130 : 160);
    if (!back) { L_(); R_(); }
    if (back) { headBack(c, 256, 368); capAndHair(c, 256, 368, 'back'); } else { headFront(c, 256, 368, s); capAndHair(c, 256, 368, 'front'); }
  }
  c.restore();
}
function drawSit(c, s) { // sitzend, von vorne (Bank)
  c.save(); c.translate(0, 150);
  for (const sd of [-1, 1]) { const hip = [256 + sd * 30, 700], kn = [256 + sd * 44, 760], ft = [256 + sd * 48, 850]; limb(c, [hip, kn, ft], 14, null); c.beginPath(); c.ellipse(ft[0] + sd * 8, ft[1] + 4, 24, 13, 0, 0, 7); c.fillStyle = OL; c.fill(); }
  rr(c, 184, 660, 144, 80, 22); fs(c, ST.shorts);
  torso(c, 176, 440, 160, 240, false); if (ST.towel) towel(c, 212, 442, 150);
  for (const sd of [-1, 1]) { const sh = [256 + sd * 76, 474], hd = [256 + sd * 96, 690]; limb(c, [sh, [256 + sd * 108, 590], hd], 13, null); c.beginPath(); c.arc(hd[0], hd[1], 16, 0, 7); c.fillStyle = OL; c.fill(); }
  headFront(c, 256, 330, s); capAndHair(c, 256, 330, 'front');
  c.restore();
}

// Schwimmer im Wasser: Kopf mit Kappe/Brille + Arm im Kraulzug (unten wird abgeschnitten)
export function drawSwimmer(c, s) {
  ST = s.style || DEF_STYLE; const ph = s.phase || 0;
  c.save(); c.translate(0, 560);
  // Arm
  const a = ph % (Math.PI * 2), up = Math.sin(a);
  if (up > -0.2) { const sh = [256 + (s.dir || 1) * 40, 380]; const hd = [sh[0] + Math.cos(a) * 150 * (s.dir || 1), sh[1] - Math.max(0, up) * 170]; limb(c, [sh, [(sh[0] + hd[0]) / 2, (sh[1] + hd[1]) / 2 - 30], hd], 30, ST.skin); }
  c.beginPath(); c.ellipse(256, 380, 118, 104, 0, 0, 7); fs(c, ST.skin, 10);
  c.save(); c.beginPath(); c.ellipse(256, 380, 113, 99, 0, 0, 7); c.clip(); c.fillStyle = ST.cap || '#d93a3a'; c.fillRect(120, 260, 272, 90); c.restore();
  c.beginPath(); c.ellipse(256, 380, 118, 104, 0, 0, 7); c.lineWidth = 10; c.strokeStyle = OL; c.stroke();
  c.lineWidth = 9; c.beginPath(); c.moveTo(140, 392); c.lineTo(372, 392); c.stroke();
  for (const dx of [-42, 42]) { c.beginPath(); c.ellipse(256 + dx, 392, 30, 22, 0, 0, 7); fs(c, '#7fd0ff', 8); }
  c.restore();
}

// ---------------- BADEMEISTER ----------------
const PALE = '#dfe4de', PALE_D = '#b9c2bd', RED = '#c8262c';
function hairStrands(c, cx, cy, side, t) {
  c.lineCap = 'round'; const r = [0.1, 0.7, 0.3, 0.9, 0.5, 0.2, 0.8];
  const sx = side ? [-58, -48, -38, -26, -60] : [-62, -54, -44, 44, 54, 62];
  sx.forEach((dx, i) => { const len = 150 + r[i % 7] * 110, sway = Math.sin(t * 1.3 + i) * 4; c.beginPath(); c.moveTo(cx + dx * 0.55, cy - 74); c.quadraticCurveTo(cx + dx * 1.18, cy - 10, cx + dx * 1.08 + sway, cy - 74 + len); c.lineWidth = 7 + (i % 3) * 2; c.strokeStyle = '#0b0c0e'; c.stroke(); });
}
function bmHead(c, cx, cy, s, side) {
  // Hinterhaar
  c.beginPath(); c.ellipse(cx, cy, 60, 82, 0, 0, 7); fs(c, PALE, 9);
  c.save(); c.beginPath(); c.ellipse(cx, cy, 56, 78, 0, 0, 7); c.clip(); c.fillStyle = '#0b0c0e'; c.beginPath(); c.ellipse(cx + (side ? -34 : 0), cy - 78, 74, 34, side ? -0.3 : 0, 0, 7); c.fill(); if (side) { c.beginPath(); c.ellipse(cx - 52, cy - 10, 26, 80, 0, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(80,100,95,0.18)'; c.beginPath(); c.ellipse(cx, cy + 60, 60, 30, 0, 0, 7); c.fill(); c.restore();
  const lk = s.look || 0;
  const eyes = side ? [[cx + 26, cy + 6]] : [[cx - 24, cy + 4], [cx + 24, cy + 4]];
  for (const [ex, ey] of eyes) { c.beginPath(); c.ellipse(ex, ey, side ? 15 : 18, 27, side ? 0 : (ex < cx ? 0.18 : -0.18), 0, 7); c.fillStyle = '#050506'; c.fill(); c.beginPath(); c.arc(ex + lk * 6, ey + 2, 3.2, 0, 7); c.fillStyle = '#f4f4f4'; c.fill(); if (s._eyes) { const p = c.getTransform().transformPoint(new DOMPoint(ex + lk * 6, ey + 2)); s._eyes.push([p.x, p.y, c.getTransform().a]); } }
  const mx = side ? cx + 30 : cx, my = cy + 52;
  if (s.whistle) { // Pfeife im Mund
    c.beginPath(); c.arc(mx, my, 9, 0, 7); c.fillStyle = '#050506'; c.fill();
    c.save(); c.translate(mx + (side ? 8 : 0), my + 6); c.rotate(side ? 0.2 : 0); rr(c, -6, -10, side ? 56 : 30, 22, 8); fs(c, '#c9d0d4', 6); c.beginPath(); c.arc(side ? 40 : 18, 6, 12, 0, 7); fs(c, '#c9d0d4', 6); c.restore();
  } else { c.beginPath(); c.moveTo(mx - (side ? 6 : 30), my); c.quadraticCurveTo(mx, my + 8, mx + (side ? 20 : 30), my - 2); c.lineWidth = 5; c.strokeStyle = '#050506'; c.stroke(); }
  hairStrands(c, cx, cy, side, s.t || 0);
}
export function drawBM(c, s) {
  if (s.sil) s._eyes = [];
  const v = s.view || 'front', t = s.t || 0, ph = s.phase || 0, wa = s.walk || 0, lean = s.lean || 0;
  const bob = -Math.abs(Math.sin(ph)) * 8 * wa;
  c.save(); c.translate(0, bob);
  if (v === 'side') {
    if (s.dir < 0) { c.translate(512, 0); c.scale(-1, 1); }
    const hip = [250, 640];
    const leg = (a, lift) => { const kn = [hip[0] + Math.sin(a + 0.25) * 180, hip[1] + Math.cos(a + 0.25) * 180 - lift * 0.5]; const ft = [kn[0] + Math.sin(a - 0.15) * 180, kn[1] + Math.cos(a - 0.15) * 180 - lift]; return [hip, kn, ft]; };
    const a = Math.sin(ph) * 0.35 * wa, l1 = Math.max(0, Math.cos(ph)) * 18 * wa, l2 = Math.max(0, -Math.cos(ph)) * 18 * wa;
    const foot = (p) => { c.beginPath(); c.ellipse(p[0] + 20, p[1] + 2, 34, 9, 0, 0, 7); fs(c, PALE, 6); };
    const lg2 = leg(-a, l2); limb(c, lg2, 13, PALE_D); foot(lg2[2]);
    // Oberkörper um Hüfte gedreht (Lean)
    const up = (fn) => { c.save(); c.translate(hip[0], hip[1]); c.rotate(lean); c.translate(-hip[0], -hip[1]); fn(); c.restore(); };
    const arm = (k, col) => up(() => { const sh = [252, 330]; const sa = k * Math.sin(ph) * 0.2 * wa + (s.reach || 0) * (k > 0 ? 1 : 0.6) + lean * 0.9; const el = [sh[0] + Math.sin(sa) * 200, sh[1] + Math.cos(sa) * 200]; const hd = [el[0] + Math.sin(sa + 0.12) * 210, el[1] + Math.cos(sa + 0.12) * 210]; limb(c, [sh, el, hd], 12, col); for (let f = -1.5; f <= 1.5; f++) limb(c, [hd, [hd[0] + Math.sin(sa + 0.1 + f * 0.12) * 60, hd[1] + Math.cos(sa + 0.1 + f * 0.12) * 60]], 4, col); });
    arm(-1, PALE_D);
    up(() => { c.beginPath(); c.moveTo(232, 320); c.quadraticCurveTo(206, 470, 222, 600); c.lineTo(282, 600); c.quadraticCurveTo(292, 470, 276, 320); c.closePath(); fs(c, PALE, 9);
      c.strokeStyle = 'rgba(120,135,130,0.7)'; c.lineWidth = 4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(240, 380 + i * 28); c.quadraticCurveTo(262, 372 + i * 28, 280, 384 + i * 28); c.stroke(); }
      rr(c, 214, 580, 80, 96, 16); fs(c, RED, 9); c.fillStyle = '#fff'; c.fillRect(250, 590, 10, 80);
      limb(c, [[254, 330], [262, 250], [270 + lean * 60, 200 - lean * 10]], 16, PALE);
      if (!s.whistle) { c.beginPath(); c.moveTo(262, 252); c.quadraticCurveTo(300, 330, 266, 400); c.lineWidth = 4; c.strokeStyle = RED; c.stroke(); rr(c, 256, 396, 34, 16, 6); fs(c, '#c9d0d4', 5); }
      bmHead(c, 262 + lean * 60, 150 - lean * 10, s, true); });
    const lg1 = leg(a, l1); limb(c, lg1, 13, PALE); foot(lg1[2]);
    arm(1, PALE);
  } else {
    const back = v === 'back';
    const legs = [[232, 640], [280, 640]];
    legs.forEach((h, i) => { const sd = i ? 1 : -1, lift = Math.max(0, Math.sin(ph + i * Math.PI)) * 18 * wa; const kn = [h[0] + sd * 34, 820 - lift * 0.5]; const ft = [h[0] + sd * 22, 1000 - lift]; limb(c, [h, kn, ft], 13, PALE); c.beginPath(); c.ellipse(ft[0] + sd * 8, ft[1] + 3, 22, 10, 0, 0, 7); fs(c, PALE, 6); });
    // Torso
    c.beginPath(); c.moveTo(180, 316); c.quadraticCurveTo(256, 296, 332, 316); c.quadraticCurveTo(318, 460, 296, 600); c.lineTo(216, 600); c.quadraticCurveTo(194, 460, 180, 316); c.closePath(); fs(c, PALE, 9);
    if (!back) { c.strokeStyle = 'rgba(120,135,130,0.75)'; c.lineWidth = 4; for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(256 + sd * 8, 380 + i * 30); c.quadraticCurveTo(256 + sd * 40, 370 + i * 30, 256 + sd * 56, 392 + i * 30); c.stroke(); } }
    rr(c, 206, 580, 100, 96, 18); fs(c, RED, 9); c.fillStyle = '#fff'; c.fillRect(214, 590, 10, 80); c.fillRect(288, 590, 10, 80);
    // Arme (sehr lang)
    for (const sd of [-1, 1]) { const sw = Math.sin(ph + (sd > 0 ? Math.PI : 0)) * 10 * wa; const sh = [256 + sd * 72, 322], el = [256 + sd * 104, 540 + sw], hd = [256 + sd * 98 + (s.reach || 0) * sd * 40, 770 + sw - (s.reach || 0) * 120];
      limb(c, [sh, el, hd], 12, PALE); for (let f = -1.5; f <= 1.5; f++) limb(c, [hd, [hd[0] + f * 9 + sd * 4, hd[1] + 62]], 4, PALE); }
    limb(c, [[256, 316], [256, 240]], 22, PALE);
    if (!back && !s.whistle) { c.beginPath(); c.moveTo(236, 262); c.quadraticCurveTo(250, 380, 256, 410); c.quadraticCurveTo(264, 380, 276, 262); c.lineWidth = 4; c.strokeStyle = RED; c.stroke(); rr(c, 238, 404, 36, 18, 6); fs(c, '#c9d0d4', 5); }
    if (back) { c.beginPath(); c.ellipse(256, 170, 60, 82, 0, 0, 7); fs(c, '#0b0c0e', 9); hairStrands(c, 256, 170, false, t); }
    else bmHead(c, 256, 170, s, false);
  }
  // Silhouette: alles dunkel, nur die Pupillen leuchten
  if (s.sil) { const m = c.getTransform(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(6,10,12,${s.sil})`; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.globalCompositeOperation = 'source-over';
    for (const [x, y, k] of (s._eyes || [])) { const g = c.createRadialGradient(x, y, 0, x, y, 18 * k); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.25, 'rgba(220,255,250,0.5)'); g.addColorStop(1, 'rgba(160,255,240,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 18 * k, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 3.6 * k, 0, 7); c.fill(); }
    c.restore(); c.restore(); return; }
  // Tropfen
  for (let i = 0; i < 5; i++) { const ph2 = (t * 0.9 + i * 0.37) % 1; const x = [210, 300, 180, 330, 250][i], y = 330 + ph2 * 560; c.globalAlpha = 1 - ph2; c.beginPath(); c.ellipse(x, y, 4, 8, 0, 0, 7); c.fillStyle = '#bfe9f0'; c.fill(); }
  c.globalAlpha = 1; c.restore();
}

// Sprite-Objekt: Billboard + Blob-Schatten
export function makeSprite(draw, wM, hM, footPx = 1000, cw = 512, KK = K) {
  const canvas = document.createElement('canvas'); canvas.width = cw * KK; canvas.height = 1024 * KK; const ctx = canvas.getContext('2d');
  const tx = new THREE.CanvasTexture(canvas); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: 0.02, depthWrite: true, side: THREE.DoubleSide });
  const W = wM * cw / 512; const geo = new THREE.PlaneGeometry(W, hM); geo.translate(0, hM / 2 - hM * (1 - footPx / 1024), 0);
  const plane = new THREE.Mesh(geo, mat); plane.renderOrder = 5;
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(wM * 0.85, wM * 0.35), new THREE.MeshBasicMaterial({ map: blob(), transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.015; sh.renderOrder = 2;
  const root = new THREE.Group(); root.add(plane, sh);
  return { root, plane, shadow: sh, mat, canvas,
    update(state) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.setTransform(KK, 0, 0, KK, (cw - 512) / 2 * KK, 0); draw(ctx, state); tx.needsUpdate = true; } };
}

// Bademeister taucht am Beckenrand auf: erst Hände, dann Augen. Kante (Beckenrand) bei y=EDGE, Wasser bei y=EDGE+30.
export function drawPeek(c, s) {
  const EDGE = s.edge || 552, hands = s.hands || 0, rise = s.rise || 0, t = s.t || 0;
  // Ringe im Wasser
  for (let i = 0; i < 3; i++) { const u = ((t * 0.7 + i / 3) % 1); if (s.ripple === 0) break; c.beginPath(); c.ellipse(256, EDGE + 32, 60 + u * 260, (60 + u * 260) * 0.12, 0, 0, 7); c.lineWidth = 4; c.strokeStyle = `rgba(210,250,250,${0.45 * (1 - u) * Math.min(1, hands * 2)})`; c.stroke(); }
  // Kopf (hinter den Händen)
  const cy = EDGE + 200 - rise * 238;
  c.save(); c.beginPath(); c.rect(-400, -100, 1400, EDGE + 34 + 100); c.clip();
  c.beginPath(); c.ellipse(256, cy, 64, 86, 0, 0, 7); fs(c, PALE, 9);
  c.save(); c.beginPath(); c.ellipse(256, cy, 60, 82, 0, 0, 7); c.clip(); c.fillStyle = '#0b0c0e'; c.beginPath(); c.ellipse(256, cy - 84, 80, 40, 0, 0, 7); c.fill(); c.restore();
  for (const dx of [-26, 26]) { c.beginPath(); c.ellipse(256 + dx, cy + 6, 19, 28, dx < 0 ? 0.18 : -0.18, 0, 7); c.fillStyle = '#050506'; c.fill(); c.beginPath(); c.arc(256 + dx + (s.look || 0) * 5, cy + 8, 4.2, 0, 7); c.fillStyle = '#f4f4f4'; c.fill(); }
  // nasse Strähnen über die Stirn
  c.lineCap = 'round'; [-62, -52, -40, 40, 52, 62].forEach((dx, i) => { c.beginPath(); c.moveTo(256 + dx * 0.5, cy - 78); c.quadraticCurveTo(256 + dx * 1.2, cy - 20, 256 + dx * 1.1 + Math.sin(t + i) * 3, cy + 60 + (i % 3) * 30); c.lineWidth = 7 + (i % 2) * 3; c.strokeStyle = '#0b0c0e'; c.stroke(); });
  c.restore();
  // Hände: krallen sich über die Kante (Finger hoch und über den Rand gebogen)
  if (hands > 0) for (const sd of [-1, 1]) {
    const hx = 256 + sd * 122, up = (1 - Math.min(1, hands)) * 110;
    c.save(); c.beginPath(); c.rect(-400, -100, 1400, EDGE + 34 + 100); c.clip();
    limb(c, [[hx + sd * 14, EDGE + 140 + up], [hx, EDGE + 22 + up]], 40, PALE);
    c.beginPath(); c.ellipse(hx, EDGE + 18 + up, 36, 26, 0, 0, 7); fs(c, PALE, 8);
    for (let f = -1.5; f <= 1.5; f++) { const bx = hx + f * 17; const k1 = [bx + f * 2, EDGE - 24 + up], tip = [bx + f * 3 - sd * 4, EDGE - 4 + up - Math.abs(f) * 3];
      limb(c, [[bx, EDGE + 10 + up], k1, [bx + f * 4, EDGE - 34 + up], tip], 8, PALE);
      c.beginPath(); c.arc(tip[0], tip[1] + 2, 4, 0, 7); c.fillStyle = '#3a3f3c'; c.fill(); }
    limb(c, [[hx - sd * 30, EDGE + 22 + up], [hx - sd * 44, EDGE + 2 + up], [hx - sd * 40, EDGE - 10 + up]], 8, PALE);
    c.restore();
  }
}

// ---------------- PARTYGOER ----------------
// Gelber runder Kopf mit gemaltem Lächeln, dünner gelber Körper. sil: alles dunkel, nur Lächeln/Augen bleiben (schwach) sichtbar.
const PGY = '#e8c22a', PGYD = '#b8931a';
export function drawPG(c, s) {
  const t = s.t || 0, ph = s.phase || 0, wa = s.walk || 0, lean = s.lean || 0, sm = s.smile ?? 1;
  const bob = -Math.abs(Math.sin(ph)) * 8 * wa + Math.sin(t * 1.7 + (s.seed || 0)) * 3;
  c.save(); c.translate(0, bob);
  // Beine
  for (const sd of [-1, 1]) { const lift = Math.max(0, Math.sin(ph + (sd > 0 ? Math.PI : 0))) * 20 * wa; const h = [256 + sd * 26, 640], kn = [256 + sd * 34, 820 - lift * 0.5], ft = [256 + sd * 30, 1000 - lift]; limb(c, [h, kn, ft], 18, PGYD); c.beginPath(); c.ellipse(ft[0] + sd * 8, ft[1] + 2, 26, 11, 0, 0, 7); fs(c, PGYD, 6); }
  c.save(); c.translate(256, 640); c.rotate(lean); c.translate(-256, -640);
  // Körper
  c.beginPath(); c.moveTo(200, 360); c.quadraticCurveTo(256, 340, 312, 360); c.quadraticCurveTo(306, 500, 292, 650); c.lineTo(220, 650); c.quadraticCurveTo(206, 500, 200, 360); c.closePath(); fs(c, PGY, 9);
  // Arme (sehr lang), optional einer hält Teller mit Kuchen nach vorne
  for (const sd of [-1, 1]) { const sh = [256 + sd * 52, 372]; const off = s.offer && sd > 0 ? s.offer : 0; const sw = Math.sin(ph + (sd > 0 ? Math.PI : 0)) * 10 * wa;
    let el = [256 + sd * 86, 560 + sw], hd = [256 + sd * 80, 760 + sw];
    if (off) { el = [256 + sd * (86 + 40 * off), 560 - 150 * off]; hd = [256 + sd * (80 + 120 * off), 760 - 330 * off]; }
    if (s.wave && sd < 0) { el = [256 - 120, 300]; hd = [256 - 150 + Math.sin(t * 9) * 20, 170]; }
    limb(c, [sh, el, hd], 13, PGY); for (let f = -1.5; f <= 1.5; f++) limb(c, [hd, [hd[0] + f * 10 + sd * 4, hd[1] + (off ? -20 : 50)]], 5, PGY);
    if (off) { c.beginPath(); c.ellipse(hd[0], hd[1] - 18, 64, 14, 0, 0, 7); fs(c, '#ffffff', 6); c.beginPath(); c.moveTo(hd[0] - 34, hd[1] - 24); c.lineTo(hd[0] + 30, hd[1] - 30); c.lineTo(hd[0] + 26, hd[1] - 82); c.closePath(); fs(c, '#f6a0c0', 6); c.beginPath(); c.moveTo(hd[0] - 34, hd[1] - 24); c.lineTo(hd[0] + 26, hd[1] - 82); c.lineWidth = 10; c.strokeStyle = '#fff'; c.stroke(); } }
  // Hals + Kopf
  limb(c, [[256, 360], [256, 300]], 16, PGY);
  const hx = 256, hy = 190, R = 120; s._eyes = [];
  c.beginPath(); c.ellipse(hx, hy, R, R * 0.98, 0, 0, 7); fs(c, PGY, 10);
  c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.ellipse(hx - 40, hy - 50, 34, 22, -0.4, 0, 7); c.fill();
  // Augen: schwarze Ovale (gemalt), Lächeln: breit, schwarz, mit Zähnen
  const eye = (ex) => { c.beginPath(); c.ellipse(ex, hy - 18, 15, 28, 0, 0, 7); c.fillStyle = '#0a0806'; c.fill(); const p = c.getTransform().transformPoint(new DOMPoint(ex, hy - 18)); s._eyes.push([p.x, p.y, c.getTransform().a]); };
  eye(hx - 42); eye(hx + 42);
  const mw = 82 + 10 * sm; c.beginPath(); c.moveTo(hx - mw, hy + 22); c.quadraticCurveTo(hx, hy + 22 + 120 * sm, hx + mw, hy + 22); c.quadraticCurveTo(hx, hy + 22 + 60 * sm, hx - mw, hy + 22); c.closePath(); c.fillStyle = '#0a0806'; c.fill();
  c.save(); c.clip(); c.fillStyle = '#f4f0e4'; for (let k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(hx + k * 18 - 8, hy + 26 + 50 * sm * (1 - (k / 5) ** 2) * 0.6); c.lineTo(hx + k * 18 + 8, hy + 26 + 50 * sm * (1 - (k / 5) ** 2) * 0.6); c.lineTo(hx + k * 18, hy + 52 + 55 * sm * (1 - (k / 5) ** 2) * 0.6); c.fill(); } c.restore();
  c.beginPath(); c.moveTo(hx - mw, hy + 22); c.quadraticCurveTo(hx, hy + 22 + 120 * sm, hx + mw, hy + 22); c.lineWidth = 6; c.strokeStyle = '#0a0806'; c.stroke();
  c.restore();
  if (s.sil) { // Silhouette: alles dunkel, Lächeln + Augen schwach erhalten
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(8,6,4,${s.sil})`; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.globalCompositeOperation = 'source-over';
    if (s.glowSmile) { const m = c.getTransform(); }
    for (const [x, y, k] of (s._eyes || [])) { if (!s.eyeGlow) break; const g = c.createRadialGradient(x, y, 0, x, y, 16 * k); g.addColorStop(0, 'rgba(255,240,180,0.9)'); g.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 16 * k, 0, 7); c.fill(); }
    c.restore();
  }
  c.restore();
}
