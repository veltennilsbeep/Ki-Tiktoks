// Stofftexturen für Kleidung (Falten, Nähte, Gewebe) – prozedural (aus dem Kit)
import * as THREE from 'three';

function cv(n = 512) { const c = document.createElement('canvas'); c.width = c.height = n; return [c, c.getContext('2d')]; }
function rr(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
const css = (c, k = 1) => { const q = new THREE.Color(c).multiplyScalar(k); return `rgb(${Math.min(255, q.r * 255) | 0},${Math.min(255, q.g * 255) | 0},${Math.min(255, q.b * 255) | 0})`; };
function finish(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

function weave(x, n, kind, r) {
  if (kind === 'denim') { for (let i = -n; i < n * 2; i += 4) { x.strokeStyle = `rgba(255,255,255,${0.05 + r() * 0.05})`; x.lineWidth = 1.4; x.beginPath(); x.moveTo(i, 0); x.lineTo(i + n, n); x.stroke(); } }
  else if (kind === 'knit') { for (let j = 0; j < n; j += 6) for (let i = 0; i < n; i += 6) { x.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.05})`; x.fillRect(i, j, 3, 5); } }
  else if (kind === 'mesh') { for (let j = 0; j < n; j += 8) for (let i = (j / 8 % 2) * 4; i < n; i += 8) { x.fillStyle = 'rgba(0,0,0,0.12)'; x.beginPath(); x.arc(i, j, 1.6, 0, 7); x.fill(); } }
  else { for (let i = 0; i < n; i += 3) { x.fillStyle = 'rgba(0,0,0,0.035)'; x.fillRect(0, i, n, 1); x.fillRect(i, 0, 1, n); } }
  for (let i = 0; i < 9000; i++) { const v = (r() - 0.5) * 0.1; x.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; x.fillRect(r() * n, r() * n, 2, 2); }
}
function folds(x, n, r, count = 7, dir = 'v') {
  for (let i = 0; i < count; i++) {
    const p = r() * n, len = n * (0.25 + r() * 0.4), s = r() * (n - len);
    x.strokeStyle = `rgba(0,0,0,${0.08 + r() * 0.08})`; x.lineWidth = 4 + r() * 8; x.lineCap = 'round';
    x.beginPath(); if (dir === 'v') { x.moveTo(p, s); x.quadraticCurveTo(p + (r() - 0.5) * 40, s + len / 2, p + (r() - 0.5) * 30, s + len); }
    else { x.moveTo(s, p); x.quadraticCurveTo(s + len / 2, p + (r() - 0.5) * 30, s + len, p + (r() - 0.5) * 20); } x.stroke();
    x.strokeStyle = `rgba(255,255,255,${0.05 + r() * 0.05})`; x.lineWidth = 3; x.beginPath();
    if (dir === 'v') { x.moveTo(p + 7, s); x.quadraticCurveTo(p + 7 + (r() - 0.5) * 30, s + len / 2, p + 7, s + len * 0.8); } else { x.moveTo(s, p - 7); x.lineTo(s + len * 0.8, p - 7); } x.stroke();
  }
}
function shade(x, n) { const g = x.createLinearGradient(0, 0, 0, n); g.addColorStop(0, 'rgba(255,255,255,0.06)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.16)'); x.fillStyle = g; x.fillRect(0, 0, n, n); }
function seams(x, n, color) { x.strokeStyle = color; x.lineWidth = 2; x.setLineDash([7, 6]); [[10, 10, 10, n - 10], [n - 10, 10, n - 10, n - 10]].forEach(([a, b, c, d]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }); x.setLineDash([]); }

export function clothTex(color, kind = 'cotton', seed = 1, opt = {}) {
  const n = 512, [c, x] = cv(n), r = rr(seed * 97 + 3);
  x.fillStyle = css(color); x.fillRect(0, 0, n, n);
  if (kind === 'plaid') {
    const dark = css(color, 0.55), light = css(color, 1.35);
    for (let i = 0; i < n; i += 96) { x.fillStyle = dark; x.globalAlpha = 0.55; x.fillRect(i, 0, 40, n); x.fillRect(0, i, n, 40); x.globalAlpha = 0.35; x.fillStyle = light; x.fillRect(i + 60, 0, 6, n); x.fillRect(0, i + 60, n, 6); }
    x.globalAlpha = 1;
  }
  if (kind === 'denim') { const g = x.createRadialGradient(n / 2, n * 0.45, 20, n / 2, n * 0.45, n * 0.6); g.addColorStop(0, 'rgba(255,255,255,0.14)'); g.addColorStop(1, 'rgba(0,0,0,0.08)'); x.fillStyle = g; x.fillRect(0, 0, n, n); }
  weave(x, n, kind === 'plaid' ? 'cotton' : kind, r);
  folds(x, n, r, opt.folds ?? 7, opt.foldDir || 'v');
  if (opt.knee) { for (let k = 0; k < 3; k++) { x.strokeStyle = 'rgba(0,0,0,0.13)'; x.lineWidth = 5; x.beginPath(); const y = n * 0.42 + k * 18; x.moveTo(n * 0.2, y); x.quadraticCurveTo(n * 0.5, y + 14, n * 0.8, y - 4); x.stroke(); } }
  if (opt.stripe) { x.fillStyle = css(opt.stripe); x.fillRect(0, 0, 34, n); x.fillRect(n - 34, 0, 34, n); }
  seams(x, n, kind === 'denim' ? 'rgba(230,170,80,0.75)' : 'rgba(0,0,0,0.25)');
  shade(x, n);
  return finish(c);
}
export function ribTex(color) { const n = 128, [c, x] = cv(n); x.fillStyle = css(color, 0.92); x.fillRect(0, 0, n, n); for (let i = 0; i < n; i += 8) { x.fillStyle = 'rgba(0,0,0,0.16)'; x.fillRect(i, 0, 3, n); } return finish(c); }
export function printTex(kind, color) {
  const n = 512, [c, x] = cv(n);
  x.fillStyle = css(color); x.strokeStyle = 'rgba(0,0,0,0.85)'; x.lineWidth = 14; x.lineJoin = 'round';
  if (kind === 'bolt') { x.beginPath(); x.moveTo(290, 40); x.lineTo(150, 270); x.lineTo(250, 270); x.lineTo(200, 470); x.lineTo(370, 210); x.lineTo(265, 210); x.closePath(); x.fill(); x.stroke(); }
  else if (kind === 'moon') { x.beginPath(); x.arc(256, 256, 190, 0, 7); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(340, 200, 165, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#fff'; [[120, 120, 14], [400, 380, 10], [150, 420, 8]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }); }
  else if (kind === 'star') { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rad = i % 2 ? 90 : 210; x.lineTo(256 + Math.cos(a) * rad, 270 + Math.sin(a) * rad); } x.closePath(); x.fill(); x.stroke(); }
  else { x.font = 'bold 300px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 18; x.strokeText(kind, 256, 270); x.fillText(kind, 256, 270); }
  return finish(c);
}
