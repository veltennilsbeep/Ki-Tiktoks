// Eigenes Gesichter-Set im Decal-Stil (aus dem Kit, Auswahl)
import * as THREE from 'three';

const INK = '#1a1614', TONGUE = '#e0605f', TEETH = '#ffffff';
function eye(x, cx, cy, rx = 22, ry = 36, look = [5, -6]) {
  x.fillStyle = INK; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx + look[0], cy + look[1] - ry * 0.3, rx * 0.36, ry * 0.26, 0, 0, 7); x.fill();
  x.beginPath(); x.arc(cx - rx * 0.35, cy + ry * 0.45, rx * 0.15, 0, 7); x.fill();
}
function brow(x, x0, y0, x1, y1, w = 12) { x.strokeStyle = INK; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 6, x1, y1); x.stroke(); }
function blush(x, a = 0.28) { x.fillStyle = `rgba(235,110,110,${a})`; [[150, 300], [362, 300]].forEach(([cx, cy]) => { x.beginPath(); x.ellipse(cx, cy, 34, 18, 0, 0, 7); x.fill(); }); }
function stroke(x, w = 14) { x.strokeStyle = INK; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; }
function bigEyes(x, y = 220, r = 44, iris = 15) { [196, 316].forEach(cx => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx, y, r * 0.82, r, 0, 0, 7); x.fill(); x.strokeStyle = INK; x.lineWidth = 7; x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(cx, y + 6, iris, 0, 7); x.fill(); }); }
function drop(x, cx, cy) { x.fillStyle = '#9fd6ff'; x.beginPath(); x.moveTo(cx, cy); x.quadraticCurveTo(cx + 22, cy + 44, cx, cy + 56); x.quadraticCurveTo(cx - 22, cy + 44, cx, cy); x.fill(); }
function openSmile(x, cy = 300, w = 80, h = 80) {
  x.fillStyle = INK; x.beginPath(); x.moveTo(256 - w, cy); x.quadraticCurveTo(256, cy + 10, 256 + w, cy); x.quadraticCurveTo(256 + w * 0.9, cy + h * 1.3, 256, cy + h * 1.3); x.quadraticCurveTo(256 - w * 0.9, cy + h * 1.3, 256 - w, cy); x.fill();
  x.fillStyle = TEETH; x.beginPath(); x.moveTo(256 - w + 12, cy + 7); x.quadraticCurveTo(256, cy + 15, 256 + w - 12, cy + 7); x.lineTo(256 + w - 18, cy + 30); x.quadraticCurveTo(256, cy + 36, 256 - w + 18, cy + 30); x.fill();
  x.fillStyle = TONGUE; x.beginPath(); x.ellipse(256, cy + h * 1.08, w * 0.5, h * 0.22, 0, 0, 7); x.fill();
}
function openO(x, cy = 345, rx = 30, ry = 40, tongue = true) { x.fillStyle = INK; x.beginPath(); x.ellipse(256, cy, rx, ry, 0, 0, 7); x.fill(); if (tongue) { x.fillStyle = TONGUE; x.beginPath(); x.ellipse(256, cy + ry * 0.55, rx * 0.6, ry * 0.3, 0, 0, 7); x.fill(); } }
function openFrown(x, cy = 350, w = 62, h = 48) {
  x.fillStyle = INK; x.beginPath(); x.moveTo(256 - w, cy + h * 0.6); x.quadraticCurveTo(256, cy - h, 256 + w, cy + h * 0.6); x.quadraticCurveTo(256, cy + h * 0.9, 256 - w, cy + h * 0.6); x.fill();
  x.fillStyle = TEETH; x.beginPath(); x.moveTo(256 - w * 0.6, cy - h * 0.05); x.quadraticCurveTo(256, cy - h * 0.62, 256 + w * 0.6, cy - h * 0.05); x.lineTo(256 + w * 0.5, cy + h * 0.1); x.quadraticCurveTo(256, cy - h * 0.35, 256 - w * 0.5, cy + h * 0.1); x.fill();
}

const FACES = {
  smile: { base(x) { eye(x, 196, 220); eye(x, 316, 220); blush(x, 0.18); },
    mouth(x) { stroke(x); x.beginPath(); x.arc(256, 280, 70, 0.22 * Math.PI, 0.78 * Math.PI); x.stroke(); }, talk(x) { openSmile(x, 312, 58, 46); } },
  grin: { base(x) { eye(x, 196, 210, 22, 34); eye(x, 316, 210, 22, 34); blush(x, 0.25); },
    mouth(x) { openSmile(x, 290, 90, 70); }, talk(x) { openSmile(x, 290, 84, 92); } },
  scared: { base(x) { bigEyes(x, 220, 44, 13); brow(x, 150, 160, 226, 138); brow(x, 362, 160, 286, 138); drop(x, 380, 140); },
    mouth(x) { openO(x, 345, 30, 40, false); }, talk(x) { openO(x, 350, 38, 54); } },
  shocked: { base(x) { bigEyes(x, 216, 44, 15); brow(x, 150, 140, 236, 130); brow(x, 362, 140, 276, 130); },
    mouth(x) { openO(x, 350, 38, 50); }, talk(x) { openO(x, 340, 30, 30); } },
  nervous: { base(x) { eye(x, 196, 222, 20, 30, [-6, -4]); eye(x, 316, 222, 20, 30, [-6, -4]); brow(x, 160, 160, 226, 172, 10); brow(x, 352, 160, 286, 172, 10); drop(x, 390, 150); },
    mouth(x) { stroke(x, 11); x.beginPath(); x.moveTo(186, 340); for (let i = 0; i <= 6; i++) x.lineTo(186 + i * 23.3, i % 2 ? 326 : 344); x.stroke(); },
    talk(x) { x.fillStyle = INK; x.beginPath(); x.roundRect(196, 318, 120, 50, 22); x.fill(); } },
  cry: { base(x) { stroke(x, 12); x.beginPath(); x.arc(196, 222, 26, 1.1 * Math.PI, 1.9 * Math.PI); x.moveTo(342, 222); x.arc(316, 222, 26, 1.1 * Math.PI, 1.9 * Math.PI); x.stroke();
      brow(x, 160, 168, 226, 152, 10); brow(x, 352, 168, 286, 152, 10);
      x.fillStyle = 'rgba(120,190,255,0.9)'; [[180, 234], [330, 234]].forEach(([cx, cy]) => { x.beginPath(); x.roundRect(cx - 12, cy, 26, 150, 13); x.fill(); }); },
    mouth(x) { x.fillStyle = INK; x.beginPath(); x.moveTo(206, 360); x.quadraticCurveTo(256, 300, 306, 360); x.quadraticCurveTo(256, 344, 206, 360); x.fill(); }, talk(x) { openFrown(x, 345, 56, 56); } },
  tearsmile: { base(x) { stroke(x, 12); x.beginPath(); x.arc(196, 232, 24, 1.15 * Math.PI, 1.85 * Math.PI); x.moveTo(338, 232); x.arc(316, 232, 24, 1.15 * Math.PI, 1.85 * Math.PI); x.stroke();
      brow(x, 160, 168, 226, 156, 10); brow(x, 352, 168, 286, 156, 10); blush(x, 0.3);
      x.fillStyle = 'rgba(120,190,255,0.9)'; [[182, 238], [330, 238]].forEach(([cx, cy]) => { x.beginPath(); x.roundRect(cx - 10, cy, 22, 110, 11); x.fill(); }); },
    mouth(x) { stroke(x, 13); x.beginPath(); x.arc(256, 300, 52, 0.25 * Math.PI, 0.75 * Math.PI); x.stroke(); }, talk(x) { openSmile(x, 318, 50, 40); } },
  grim: { base(x) { [196, 316].forEach(cx => { x.fillStyle = INK; x.beginPath(); x.ellipse(cx, 230, 21, 24, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx + 5, 228, 6, 5, 0, 0, 7); x.fill(); });
      stroke(x, 15); x.beginPath(); x.moveTo(156, 186); x.lineTo(232, 196); x.moveTo(356, 186); x.lineTo(280, 196); x.stroke(); },
    mouth(x) { stroke(x, 13); x.beginPath(); x.moveTo(206, 338); x.lineTo(306, 338); x.stroke(); }, talk(x) { x.fillStyle = INK; x.beginPath(); x.roundRect(214, 326, 84, 26, 10); x.fill(); } },
  sleep: { base(x) { stroke(x, 12); x.beginPath(); x.moveTo(170, 228); x.quadraticCurveTo(196, 244, 222, 228); x.moveTo(290, 228); x.quadraticCurveTo(316, 244, 342, 228); x.stroke(); },
    mouth(x) { openO(x, 330, 16, 14, false); }, talk(x) { openO(x, 330, 20, 18, false); } },
  // neu (Schul-Format): traurig-ruhig (Mundwinkel leicht runter, Blick gesenkt)
  sad: { base(x) { eye(x, 196, 232, 20, 28, [0, 4]); eye(x, 316, 232, 20, 28, [0, 4]); brow(x, 160, 176, 226, 160, 10); brow(x, 352, 176, 286, 160, 10); },
    mouth(x) { stroke(x, 12); x.beginPath(); x.arc(256, 380, 50, 1.25 * Math.PI, 1.75 * Math.PI); x.stroke(); }, talk(x) { openFrown(x, 352, 50, 40); } },
};
export const FACE_NAMES = Object.keys(FACES);
const cache = new Map();
export function faceTex(kind = 'smile', talking = false) {
  const key = kind + (talking ? ':talk' : ''); if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.translate(256, 270); x.scale(1.38, 1.38); x.translate(-256, -270);
  const [kn, ...mods] = kind.split('+'); const f = FACES[kn] || FACES.smile;
  // Tier-Gesichter (Tierschule): Flecken/Masken VOR den Augen malen
  if (mods.includes('coon')) { x.fillStyle = '#f4f2ee'; x.beginPath(); x.ellipse(256, 196, 190, 58, 0, 0, 7); x.fill();
    x.fillStyle = '#26262c'; x.beginPath(); x.moveTo(110, 200); x.quadraticCurveTo(160, 150, 236, 182); x.quadraticCurveTo(256, 196, 276, 182); x.quadraticCurveTo(352, 150, 402, 200); x.quadraticCurveTo(380, 268, 300, 262); x.quadraticCurveTo(256, 244, 212, 262); x.quadraticCurveTo(132, 268, 110, 200); x.fill();
    x.fillStyle = '#ffffff'; [196, 316].forEach(cx => { x.beginPath(); x.ellipse(cx, 220, 34, 44, 0, 0, 7); x.fill(); }); }
  if (mods.includes('sloth')) { x.fillStyle = '#f2e4c8'; x.beginPath(); x.ellipse(256, 250, 200, 150, 0, 0, 7); x.fill();
    x.fillStyle = '#4a321e'; [[196, -1], [316, 1]].forEach(([cx, s]) => { x.beginPath(); x.ellipse(cx + s * 8, 236, 52, 36, s * -0.45, 0, 7); x.fill(); });
    x.fillStyle = '#ffffff'; [196, 316].forEach(cx => { x.beginPath(); x.ellipse(cx, 222, 30, 40, 0, 0, 7); x.fill(); }); }
  if (mods.includes('magpie')) { x.fillStyle = '#ffffff'; [196, 316].forEach(cx => { x.beginPath(); x.ellipse(cx, 222, 40, 50, 0, 0, 7); x.fill(); }); x.fillStyle = '#3a4a9a'; x.beginPath(); x.ellipse(256, 150, 120, 26, 0, 0, 7); x.fill(); }
  if (mods.includes('owl')) { x.fillStyle = '#f0dcc0'; [196, 316].forEach(cx => { x.beginPath(); x.arc(cx, 222, 82, 0, 7); x.fill(); }); x.strokeStyle = '#8a5a30'; x.lineWidth = 10; [196, 316].forEach(cx => { x.beginPath(); x.arc(cx, 222, 82, 0, 7); x.stroke(); }); }
  if (mods.includes('panda')) { x.fillStyle = '#1e1e22'; [[196, -1], [316, 1]].forEach(([cx, s]) => { x.beginPath(); x.ellipse(cx, 228, 52, 62, s * -0.5, 0, 7); x.fill(); }); x.fillStyle = '#ffffff'; [196, 316].forEach(cx => { x.beginPath(); x.ellipse(cx, 220, 30, 40, 0, 0, 7); x.fill(); }); }
  if (mods.includes('fox')) { x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(120, 250); x.quadraticCurveTo(256, 470, 392, 250); x.quadraticCurveTo(256, 300, 120, 250); x.fill(); }
  if (mods.includes('camo')) { // nur zwei Augen in der Tapete (Chamäleon getarnt)
    const shut = kn === 'blink'; [196, 316].forEach(cx => { if (shut) { stroke(x, 10); x.beginPath(); x.moveTo(cx - 34, 226); x.quadraticCurveTo(cx, 240, cx + 34, 226); x.stroke(); return; }
      x.fillStyle = '#d8c060'; x.beginPath(); x.arc(cx, 222, 46, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx, 222, 34, 0, 7); x.fill(); x.fillStyle = INK; x.beginPath(); x.arc(cx - 6, 226, 15, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx - 1, 219, 5, 0, 7); x.fill(); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; cache.set(key, t); return t; }
  if (mods.includes('one')) { // Kyklop: ein großes Auge statt zwei
    const big = kn === 'shocked' || kn === 'scared'; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(256, 215, big ? 70 : 60, big ? 74 : 56, 0, 0, 7); x.fill(); x.strokeStyle = INK; x.lineWidth = 8; x.stroke();
    x.fillStyle = '#7a3fd0'; x.beginPath(); x.arc(256, 222, big ? 22 : 28, 0, 7); x.fill(); x.fillStyle = INK; x.beginPath(); x.arc(256, 222, big ? 11 : 14, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(266, 210, 7, 0, 7); x.fill();
    if (kn === 'grim') { stroke(x, 15); x.beginPath(); x.moveTo(190, 150); x.lineTo(322, 165); x.stroke(); }
  } else f.base(x);
  (talking ? f.talk : f.mouth)(x);
  const nose = (col, w = 30, h = 20, y = 282) => { x.fillStyle = col; x.beginPath(); x.moveTo(256 - w, y - h * 0.5); x.quadraticCurveTo(256, y - h * 1.1, 256 + w, y - h * 0.5); x.quadraticCurveTo(256 + w * 0.5, y + h, 256, y + h); x.quadraticCurveTo(256 - w * 0.5, y + h, 256 - w, y - h * 0.5); x.fill(); x.fillStyle = 'rgba(255,255,255,0.5)'; x.beginPath(); x.ellipse(256 - w * 0.3, y - h * 0.3, w * 0.22, h * 0.18, 0, 0, 7); x.fill(); };
  if (mods.includes('coon') || mods.includes('fox') || mods.includes('panda')) nose('#1a1614');
  if (mods.includes('sloth')) nose('#3a2414', 26, 18, 286);
  if (mods.includes('bunny')) nose('#ff8aa8', 20, 14, 284);
  if (mods.includes('pig')) { x.fillStyle = '#ff9ab0'; x.beginPath(); x.ellipse(256, 284, 50, 34, 0, 0, 7); x.fill(); x.strokeStyle = '#d86a88'; x.lineWidth = 5; x.stroke(); x.fillStyle = '#a84a68'; [236, 276].forEach(cx => { x.beginPath(); x.ellipse(cx, 284, 9, 14, 0, 0, 7); x.fill(); }); }
  if (mods.includes('mole')) { x.fillStyle = '#ff7aa0'; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; x.beginPath(); x.ellipse(256 + Math.cos(a) * 22, 282 + Math.sin(a) * 22, 14, 7, a, 0, 7); x.fill(); } x.beginPath(); x.arc(256, 282, 20, 0, 7); x.fill(); }
  if (mods.includes('fangs')) { x.fillStyle = '#ffffff'; x.strokeStyle = INK; x.lineWidth = 4; [226, 286].forEach(cx => { x.beginPath(); x.moveTo(cx - 13, talking || kn === 'grin' || kn === 'shocked' ? 310 : 318); x.lineTo(cx + 13, talking || kn === 'grin' || kn === 'shocked' ? 310 : 318); x.lineTo(cx, talking || kn === 'grin' || kn === 'shocked' ? 348 : 352); x.closePath(); x.fill(); x.stroke(); }); }
  if (mods.includes('wolf')) { x.fillStyle = INK; x.beginPath(); x.moveTo(226, 268); x.lineTo(286, 268); x.quadraticCurveTo(256, 302, 256, 302); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,0.5)'; x.beginPath(); x.ellipse(246, 274, 8, 4, 0, 0, 7); x.fill();
    x.fillStyle = 'rgba(30,20,10,0.55)'; [[170, 300], [150, 315], [342, 300], [362, 315]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill(); });
    if (kn === 'grim' || kn === 'grin' || talking) { x.fillStyle = '#fff'; [[222, 330], [290, 330]].forEach(([a, b]) => { x.beginPath(); x.moveTo(a - 10, b - 6); x.lineTo(a + 10, b - 6); x.lineTo(a, b + 20); x.closePath(); x.fill(); }); } }
  if (mods.includes('stitch')) { stroke(x, 6); x.beginPath(); x.moveTo(170, 120); x.lineTo(300, 140); for (let i = 0; i < 6; i++) { const px = 180 + i * 22, py = 121 + i * 3.4; x.moveTo(px, py - 12); x.lineTo(px + 3, py + 12); } x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache.set(key, t); return t;
}
