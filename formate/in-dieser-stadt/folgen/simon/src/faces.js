// Eigenes Gesichter-Set im Decal-Stil (512x512, transparent)
// Jedes Gesicht = base (Augen, Brauen, Extras) + mouth (geschlossen) + talk (offener Mund im selben Ausdruck)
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

// --- Mundformen ---
// Offener lachender Mund (D-Form) mit Zähnen + Zunge
function openSmile(x, cy = 300, w = 80, h = 80) {
  x.fillStyle = INK; x.beginPath(); x.moveTo(256 - w, cy); x.quadraticCurveTo(256, cy + 10, 256 + w, cy); x.quadraticCurveTo(256 + w * 0.9, cy + h * 1.3, 256, cy + h * 1.3); x.quadraticCurveTo(256 - w * 0.9, cy + h * 1.3, 256 - w, cy); x.fill();
  x.fillStyle = TEETH; x.beginPath(); x.moveTo(256 - w + 12, cy + 7); x.quadraticCurveTo(256, cy + 15, 256 + w - 12, cy + 7); x.lineTo(256 + w - 18, cy + 30); x.quadraticCurveTo(256, cy + 36, 256 - w + 18, cy + 30); x.fill();
  x.fillStyle = TONGUE; x.beginPath(); x.ellipse(256, cy + h * 1.08, w * 0.5, h * 0.22, 0, 0, 7); x.fill();
}
// Ovaler offener Mund
function openO(x, cy = 345, rx = 30, ry = 40, tongue = true) { x.fillStyle = INK; x.beginPath(); x.ellipse(256, cy, rx, ry, 0, 0, 7); x.fill(); if (tongue) { x.fillStyle = TONGUE; x.beginPath(); x.ellipse(256, cy + ry * 0.55, rx * 0.6, ry * 0.3, 0, 0, 7); x.fill(); } }
// Offener Mund mit Mundwinkeln nach unten (Schimpfen, Weinen)
function openFrown(x, cy = 350, w = 62, h = 48) {
  x.fillStyle = INK; x.beginPath(); x.moveTo(256 - w, cy + h * 0.6); x.quadraticCurveTo(256, cy - h, 256 + w, cy + h * 0.6); x.quadraticCurveTo(256, cy + h * 0.9, 256 - w, cy + h * 0.6); x.fill();
  x.fillStyle = TEETH; x.beginPath(); x.moveTo(256 - w * 0.6, cy - h * 0.05); x.quadraticCurveTo(256, cy - h * 0.62, 256 + w * 0.6, cy - h * 0.05); x.lineTo(256 + w * 0.5, cy + h * 0.1); x.quadraticCurveTo(256, cy - h * 0.35, 256 - w * 0.5, cy + h * 0.1); x.fill();
}
// Schiefer offener Mund (cool, schelmisch)
function openSide(x, cy = 320) {
  x.fillStyle = INK; x.beginPath(); x.moveTo(204, cy + 6); x.quadraticCurveTo(270, cy + 20, 320, cy - 14); x.quadraticCurveTo(300, cy + 62, 240, cy + 46); x.quadraticCurveTo(212, cy + 36, 204, cy + 6); x.fill();
  x.fillStyle = TONGUE; x.beginPath(); x.ellipse(262, cy + 40, 26, 9, -0.25, 0, 7); x.fill();
}

const FACES = {
  smile: { base(x) { eye(x, 196, 220); eye(x, 316, 220); blush(x, 0.18); },
    mouth(x) { stroke(x); x.beginPath(); x.arc(256, 280, 70, 0.22 * Math.PI, 0.78 * Math.PI); x.stroke(); },
    talk(x) { openSmile(x, 312, 58, 46); } },
  grin: { base(x) { eye(x, 196, 210, 22, 34); eye(x, 316, 210, 22, 34); blush(x, 0.25); },
    mouth(x) { openSmile(x, 290, 90, 70); },
    talk(x) { openSmile(x, 290, 84, 92); } },
  scared: { base(x) { bigEyes(x, 220, 44, 13); brow(x, 150, 160, 226, 138); brow(x, 362, 160, 286, 138); drop(x, 380, 140); },
    mouth(x) { openO(x, 345, 30, 40, false); },
    talk(x) { openO(x, 350, 38, 54); } },
  angry: { base(x) { eye(x, 196, 230, 20, 28, [4, -2]); eye(x, 316, 230, 20, 28, [4, -2]); stroke(x, 16); x.beginPath(); x.moveTo(150, 168); x.lineTo(232, 198); x.moveTo(362, 168); x.lineTo(280, 198); x.stroke();
      x.strokeStyle = '#c0392b'; x.lineWidth = 7; x.beginPath(); x.moveTo(372, 110); x.lineTo(392, 130); x.moveTo(392, 110); x.lineTo(372, 130); x.stroke(); },
    mouth(x) { stroke(x, 13); x.beginPath(); x.arc(256, 380, 60, 1.2 * Math.PI, 1.8 * Math.PI); x.stroke(); },
    talk(x) { openFrown(x, 352, 66, 52); } },
  cool: { base(x) { x.fillStyle = INK; x.beginPath(); x.roundRect(130, 186, 112, 64, [8, 8, 30, 30]); x.roundRect(270, 186, 112, 64, [8, 8, 30, 30]); x.fill();
      x.fillRect(236, 196, 40, 12); x.fillRect(110, 190, 26, 10); x.fillRect(376, 190, 26, 10);
      x.fillStyle = 'rgba(255,255,255,0.55)'; x.beginPath(); x.moveTo(150, 200); x.lineTo(176, 200); x.lineTo(152, 232); x.fill(); x.beginPath(); x.moveTo(290, 200); x.lineTo(316, 200); x.lineTo(292, 232); x.fill(); },
    mouth(x) { stroke(x, 13); x.beginPath(); x.moveTo(204, 330); x.quadraticCurveTo(270, 344, 318, 312); x.stroke(); },
    talk(x) { openSide(x, 320); } },
  cry: { base(x) { stroke(x, 12); x.beginPath(); x.arc(196, 222, 26, 1.1 * Math.PI, 1.9 * Math.PI); x.moveTo(342, 222); x.arc(316, 222, 26, 1.1 * Math.PI, 1.9 * Math.PI); x.stroke();
      brow(x, 160, 168, 226, 152, 10); brow(x, 352, 168, 286, 152, 10);
      x.fillStyle = 'rgba(120,190,255,0.9)'; [[180, 234], [330, 234]].forEach(([cx, cy]) => { x.beginPath(); x.roundRect(cx - 12, cy, 26, 150, 13); x.fill(); }); },
    mouth(x) { x.fillStyle = INK; x.beginPath(); x.moveTo(206, 360); x.quadraticCurveTo(256, 300, 306, 360); x.quadraticCurveTo(256, 344, 206, 360); x.fill(); },
    talk(x) { openFrown(x, 345, 56, 56); } },
  smirk: { base(x) { eye(x, 196, 222, 20, 32); eye(x, 316, 222, 20, 32); brow(x, 160, 170, 226, 168, 11); brow(x, 290, 150, 356, 140, 11); },
    mouth(x) { stroke(x, 13); x.beginPath(); x.moveTo(200, 330); x.quadraticCurveTo(270, 340, 320, 300); x.stroke(); x.beginPath(); x.moveTo(312, 292); x.lineTo(330, 306); x.stroke(); },
    talk(x) { openSide(x, 316); } },
  shocked: { base(x) { bigEyes(x, 216, 44, 15); brow(x, 150, 140, 236, 130); brow(x, 362, 140, 276, 130); },
    mouth(x) { openO(x, 350, 38, 50); },
    talk(x) { openO(x, 340, 30, 30); } }, // beim Sprechen klappt der Mund kurz kleiner zusammen
  wink: { base(x) { eye(x, 196, 220); stroke(x, 12); x.beginPath(); x.moveTo(288, 226); x.quadraticCurveTo(316, 204, 344, 226); x.stroke(); blush(x, 0.3); },
    mouth(x) { stroke(x, 14); x.beginPath(); x.arc(256, 282, 64, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke(); x.fillStyle = TONGUE; x.beginPath(); x.ellipse(266, 346, 18, 20, 0.2, 0, Math.PI); x.fill(); },
    talk(x) { openSmile(x, 310, 56, 46); } },
  nervous: { base(x) { eye(x, 196, 222, 20, 30, [-6, -4]); eye(x, 316, 222, 20, 30, [-6, -4]); brow(x, 160, 160, 226, 172, 10); brow(x, 352, 160, 286, 172, 10); drop(x, 390, 150);
      x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 4; x.beginPath(); x.moveTo(384, 180); x.lineTo(382, 196); x.stroke(); },
    mouth(x) { stroke(x, 11); x.beginPath(); x.moveTo(186, 340); for (let i = 0; i <= 6; i++) x.lineTo(186 + i * 23.3, i % 2 ? 326 : 344); x.stroke(); },
    talk(x) { x.fillStyle = INK; x.beginPath(); x.roundRect(196, 318, 120, 50, 22); x.fill(); x.fillStyle = TEETH; x.fillRect(206, 322, 100, 12); x.fillRect(206, 352, 100, 12); } },
  // Neu (Akku-Folge): schlafend (Augen als Striche, kleiner offener Mund) und "weint, lächelt aber"
  sleep: { base(x) { stroke(x, 12); x.beginPath(); x.moveTo(170, 228); x.quadraticCurveTo(196, 244, 222, 228); x.moveTo(290, 228); x.quadraticCurveTo(316, 244, 342, 228); x.stroke(); blush(x, 0.15); },
    mouth(x) { openO(x, 330, 16, 14, false); },
    talk(x) { openO(x, 330, 20, 18, false); } },
  tearsmile: { base(x) { stroke(x, 12); x.beginPath(); x.arc(196, 232, 24, 1.15 * Math.PI, 1.85 * Math.PI); x.moveTo(338, 232); x.arc(316, 232, 24, 1.15 * Math.PI, 1.85 * Math.PI); x.stroke();
      brow(x, 160, 168, 226, 156, 10); brow(x, 352, 168, 286, 156, 10); blush(x, 0.3);
      x.fillStyle = 'rgba(120,190,255,0.9)'; [[182, 238], [330, 238]].forEach(([cx, cy]) => { x.beginPath(); x.roundRect(cx - 10, cy, 22, 110, 11); x.fill(); }); },
    mouth(x) { stroke(x, 13); x.beginPath(); x.arc(256, 300, 52, 0.25 * Math.PI, 0.75 * Math.PI); x.stroke(); },
    talk(x) { openSmile(x, 318, 50, 40); } },
  // Neu (Fototag-Folge): grimmig (ernst, Mund als Strich), blinzeln (Augen zugekniffen), Grusel-Lächeln (Herr Klick)
  grim: { base(x) { [196, 316].forEach(cx => { x.fillStyle = INK; x.beginPath(); x.ellipse(cx, 230, 21, 24, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx + 5, 228, 6, 5, 0, 0, 7); x.fill(); });
      stroke(x, 15); x.beginPath(); x.moveTo(156, 186); x.lineTo(232, 196); x.moveTo(356, 186); x.lineTo(280, 196); x.stroke(); },
    mouth(x) { stroke(x, 13); x.beginPath(); x.moveTo(206, 338); x.lineTo(306, 338); x.stroke(); },
    talk(x) { x.fillStyle = INK; x.beginPath(); x.roundRect(214, 326, 84, 26, 10); x.fill(); } },
  blink: { base(x) { stroke(x, 13); x.beginPath(); x.moveTo(168, 206); x.lineTo(214, 226); x.lineTo(168, 246); x.moveTo(344, 206); x.lineTo(298, 226); x.lineTo(344, 246); x.stroke();
      brow(x, 160, 176, 226, 186, 10); brow(x, 352, 176, 286, 186, 10); },
    mouth(x) { stroke(x, 12); x.beginPath(); x.moveTo(214, 336); x.quadraticCurveTo(256, 330, 298, 336); x.stroke(); },
    talk(x) { openO(x, 336, 18, 16, false); } },
  creepysmile: { base(x) { [196, 316].forEach(cx => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx, 212, 40, 46, 0, 0, 7); x.fill(); x.strokeStyle = INK; x.lineWidth = 7; x.stroke();
        x.fillStyle = INK; x.beginPath(); x.arc(cx, 212, 9, 0, 7); x.fill(); });
      brow(x, 150, 150, 230, 146, 9); brow(x, 362, 150, 282, 146, 9);
      x.strokeStyle = 'rgba(26,22,20,0.55)'; x.lineWidth = 5; x.beginPath(); x.moveTo(110, 296); x.quadraticCurveTo(118, 318, 130, 330); x.moveTo(402, 296); x.quadraticCurveTo(394, 318, 382, 330); x.stroke(); },
    mouth(x) { const cy = 300; x.fillStyle = INK; x.beginPath(); x.moveTo(124, cy - 14); x.quadraticCurveTo(256, cy + 30, 388, cy - 14); x.quadraticCurveTo(256, cy + 120, 124, cy - 14); x.fill();
      x.fillStyle = TEETH; x.beginPath(); x.moveTo(140, cy - 6); x.quadraticCurveTo(256, cy + 34, 372, cy - 6); x.quadraticCurveTo(256, cy + 104, 140, cy - 6); x.fill();
      x.strokeStyle = INK; x.lineWidth = 4; for (let i = 1; i < 12; i++) { const px = 140 + i * 232 / 12; x.beginPath(); x.moveTo(px, cy - 20); x.lineTo(px, cy + 110); x.stroke(); }
      x.lineWidth = 5; x.beginPath(); x.moveTo(140, cy - 6); x.quadraticCurveTo(256, cy + 72, 372, cy - 6); x.stroke(); },
    talk(x) { FACES.creepysmile.mouth(x); } },
  // Neu (Fünf-Sekunden-Folge): Hausmeister – kleine weiß leuchtende Punktaugen, kein Mund (dunkle Augenhöhlen)
  blank: { base(x) { [200, 312].forEach(cx => { x.fillStyle = '#0c0a0e'; x.beginPath(); x.ellipse(cx, 226, 44, 36, 0, 0, 7); x.fill();
        const g = x.createRadialGradient(cx, 226, 2, cx, 226, 30); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#f4fbff'); g.addColorStop(1, 'rgba(220,240,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, 226, 30, 0, 7); x.fill(); }); },
    mouth() {}, talk() {} },
  // Neu (Simon-Folge): Babygesicht – riesige runde Augen mit Glanzpunkt, rosa Bäckchen, winziger runder Mund, blinzelt nie
  baby: { base(x) { [192, 320].forEach(cx => { x.fillStyle = '#100c10'; x.beginPath(); x.ellipse(cx, 222, 46, 52, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx + 14, 202, 15, 17, 0, 0, 7); x.fill(); x.beginPath(); x.arc(cx - 16, 246, 7, 0, 7); x.fill(); });
      x.fillStyle = 'rgba(245,120,140,0.42)'; [[130, 300], [382, 300]].forEach(([cx, cy]) => { x.beginPath(); x.ellipse(cx, cy, 40, 22, 0, 0, 7); x.fill(); });
      x.strokeStyle = 'rgba(26,22,20,0.5)'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(150, 150); x.quadraticCurveTo(190, 138, 228, 150); x.moveTo(362, 150); x.quadraticCurveTo(322, 138, 284, 150); x.stroke(); },
    mouth(x) { x.fillStyle = '#7a2a3a'; x.beginPath(); x.ellipse(256, 334, 16, 13, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,0.4)'; x.beginPath(); x.ellipse(250, 329, 5, 3, 0, 0, 7); x.fill(); },
    talk(x) { x.fillStyle = '#7a2a3a'; x.beginPath(); x.ellipse(256, 338, 24, 22, 0, 0, 7); x.fill(); } },
  babycry: { base(x) { [192, 320].forEach(cx => { x.fillStyle = '#100c10'; x.beginPath(); x.ellipse(cx, 226, 40, 40, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx + 12, 210, 12, 13, 0, 0, 7); x.fill(); });
      x.fillStyle = 'rgba(120,190,255,0.92)'; [[176, 256], [336, 256]].forEach(([cx, cy]) => { x.beginPath(); x.roundRect(cx - 12, cy, 26, 130, 13); x.fill(); });
      x.fillStyle = 'rgba(245,120,140,0.5)'; [[130, 300], [382, 300]].forEach(([cx, cy]) => { x.beginPath(); x.ellipse(cx, cy, 40, 22, 0, 0, 7); x.fill(); });
      x.strokeStyle = '#1a1614'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(150, 168); x.lineTo(226, 150); x.moveTo(362, 168); x.lineTo(286, 150); x.stroke(); },
    mouth(x) { x.fillStyle = '#7a2a3a'; x.beginPath(); x.moveTo(214, 360); x.quadraticCurveTo(256, 300, 298, 360); x.quadraticCurveTo(256, 346, 214, 360); x.fill(); },
    talk(x) { x.fillStyle = '#7a2a3a'; x.beginPath(); x.ellipse(256, 350, 30, 28, 0, 0, 7); x.fill(); } },
  babyblink: { base(x) { x.strokeStyle = '#100c10'; x.lineWidth = 13; x.lineCap = 'round'; [192, 320].forEach(cx => { x.beginPath(); x.moveTo(cx - 40, 228); x.quadraticCurveTo(cx, 248, cx + 40, 228); x.stroke(); });
      x.fillStyle = 'rgba(245,120,140,0.42)'; [[130, 300], [382, 300]].forEach(([cx, cy]) => { x.beginPath(); x.ellipse(cx, cy, 40, 22, 0, 0, 7); x.fill(); }); },
    mouth(x) { x.fillStyle = '#7a2a3a'; x.beginPath(); x.ellipse(256, 334, 16, 13, 0, 0, 7); x.fill(); }, talk(x) { x.fillStyle = '#7a2a3a'; x.beginPath(); x.ellipse(256, 338, 22, 20, 0, 0, 7); x.fill(); } },
  blankoff: { base(x) { [200, 312].forEach(cx => { x.fillStyle = 'rgba(20,18,22,0.85)'; x.beginPath(); x.ellipse(cx, 226, 40, 30, 0, 0, 7); x.fill(); }); },
    mouth() {}, talk() {} },
};
export const FACE_NAMES = Object.keys(FACES);

const cache = new Map();
/** faceTex(kind, talking=false) – Textur wird gecacht, damit Umschalten pro Frame nichts kostet */
export function faceTex(kind = 'smile', talking = false) {
  const key = kind + (talking ? ':talk' : ''); if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.translate(256, 270); x.scale(1.38, 1.38); x.translate(-256, -270);
  const f = FACES[kind] || FACES.smile; f.base(x); (talking ? f.talk : f.mouth)(x);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache.set(key, t); return t;
}

/**
 * Sprech-Animation: Mund wechselt zwischen zu und offen, Ausdruck bleibt.
 * lines: [[start, end], ...] in Sekunden (aus den Wort-Zeitstempeln der Stimme).
 * Rhythmus ~7 Wechsel/s mit leichter, seeded Unregelmäßigkeit; kurz vor Satzende Mund zu.
 */
export function isMouthOpen(t, lines, seed = 1) {
  for (const [a, b] of lines) {
    if (t < a || t > b - 0.06) continue;
    const k = Math.floor((t - a) * 7.5);
    const h = Math.sin((k + 1) * 12.9898 * seed + seed * 78.233) * 43758.5453; const r = h - Math.floor(h);
    return k % 2 === 0 ? r > 0.15 : r > 0.8; // meist abwechselnd, manchmal zweimal offen/zu
  }
  return false;
}
