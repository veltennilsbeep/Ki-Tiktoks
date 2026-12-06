// Prozedurale Texturen (Poly Haven ist aus der Cloud gesperrt) + Bau-Helfer
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const css = (c, k = 1) => { const q = new THREE.Color(c).multiplyScalar(k); return `rgb(${Math.min(255, q.r * 255) | 0},${Math.min(255, q.g * 255) | 0},${Math.min(255, q.b * 255) | 0})`; };
function cv(n = 512) { const c = document.createElement('canvas'); c.width = c.height = n; return [c, c.getContext('2d')]; }
function fin(c, rx = 1, ry = rx, srgb = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
function noise(x, n, r, amt = 0.08, count = 14000, size = 3) { for (let i = 0; i < count; i++) { const v = (r() - 0.5) * amt * 2; x.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; x.fillRect(r() * n, r() * n, size, size); } }
function blotch(x, n, r, col, a, count = 40, rad = 60) { for (let i = 0; i < count; i++) { const cx = r() * n, cy = r() * n, rr = rad * (0.4 + r()); const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); x.fillStyle = g; x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); } }

const cache = {};
const memo = (k, f) => cache[k] || (cache[k] = f());

export const T = {
  planks: (color = 0x9a6a42, rx = 1, ry = 1, seed = 1) => { const [c, x] = cv(); const r = rng(seed); x.fillStyle = css(color); x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 8; i++) { x.fillStyle = css(color, 0.85 + r() * 0.3); x.fillRect(0, i * 64, 512, 62); for (let k = 0; k < 18; k++) { x.strokeStyle = `rgba(0,0,0,${0.05 + r() * 0.07})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const y = i * 64 + r() * 60; x.moveTo(0, y); x.bezierCurveTo(170, y + r() * 6 - 3, 340, y + r() * 6 - 3, 512, y + r() * 4 - 2); x.stroke(); }
      x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, i * 64 + 62, 512, 2); const off = r() * 512; x.fillRect(off, i * 64, 2, 62); }
    noise(x, 512, r, 0.05); return fin(c, rx, ry); },
  grass: (color = 0x5fae3a, rx = 1) => { const [c, x] = cv(); const r = rng(3); x.fillStyle = css(color); x.fillRect(0, 0, 512, 512); blotch(x, 512, r, 'rgba(30,70,10,A)', 0.18, 50, 80); blotch(x, 512, r, 'rgba(200,230,120,A)', 0.12, 40, 60);
    for (let i = 0; i < 9000; i++) { x.strokeStyle = r() < 0.5 ? 'rgba(20,60,10,0.18)' : 'rgba(210,240,140,0.16)'; x.lineWidth = 1.5; const px = r() * 512, py = r() * 512; x.beginPath(); x.moveTo(px, py); x.lineTo(px + r() * 3 - 1.5, py - 4 - r() * 5); x.stroke(); } return fin(c, rx); },
  sand: (color = 0xc8b48a, rx = 1, wet = 0) => { const [c, x] = cv(); const r = rng(5); x.fillStyle = css(color); x.fillRect(0, 0, 512, 512); blotch(x, 512, r, 'rgba(80,70,50,A)', 0.12 + wet * 0.1, 40, 70);
    if (wet) { for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(60,50,35,${0.12 + r() * 0.1})`; x.lineWidth = 3 + r() * 3; x.beginPath(); const y = i * 20 + r() * 8; x.moveTo(0, y); for (let k = 0; k <= 16; k++) x.lineTo(k * 32, y + Math.sin(k * 0.9 + i) * 5); x.stroke(); } }
    noise(x, 512, r, 0.07, 20000, 2); return fin(c, rx); },
  plaster: (color = 0xf0e6d2, rx = 1) => { const [c, x] = cv(); const r = rng(7); x.fillStyle = css(color); x.fillRect(0, 0, 512, 512); blotch(x, 512, r, 'rgba(0,0,0,A)', 0.05, 30, 90); noise(x, 512, r, 0.04); return fin(c, rx); },
  bricks: (color = 0xb0553e, rx = 1, ry = 1) => { const [c, x] = cv(); const r = rng(9); x.fillStyle = '#d8d0c0'; x.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) { const ox = (j % 2) * 32; x.fillStyle = css(color, 0.8 + r() * 0.35); x.fillRect(i * 64 + ox + 2, j * 32 + 2, 60, 28); }
    noise(x, 512, r, 0.06); return fin(c, rx, ry); },
  roof: (color = 0xb24a34, rx = 1, ry = 1) => { const [c, x] = cv(); const r = rng(11); x.fillStyle = css(color, 0.7); x.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 10; j++) for (let i = 0; i < 9; i++) { const ox = (j % 2) * 30; x.fillStyle = css(color, 0.85 + r() * 0.3); x.beginPath(); x.roundRect(i * 60 + ox - 30, j * 52, 56, 50, [0, 0, 22, 22]); x.fill(); }
    noise(x, 512, r, 0.05); return fin(c, rx, ry); },
  metal: (color = 0xd8d8d8, rx = 1) => { const [c, x] = cv(); const r = rng(13); x.fillStyle = css(color); x.fillRect(0, 0, 512, 512); for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(255,255,255,${r() * 0.05})`; x.fillRect(0, r() * 512, 512, 1); } noise(x, 512, r, 0.03); return fin(c, rx); },
  bark: (color = 0x6a4a30, rx = 1, ry = 1) => { const [c, x] = cv(); const r = rng(15); x.fillStyle = css(color); x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 120; i++) { x.strokeStyle = `rgba(0,0,0,${0.1 + r() * 0.2})`; x.lineWidth = 2 + r() * 6; const px = r() * 512; x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + r() * 20 - 10, 170, px + r() * 20 - 10, 340, px + r() * 10 - 5, 512); x.stroke(); }
    noise(x, 512, r, 0.08); return fin(c, rx, ry); },
  leaves: (color = 0x4c9a34) => memo('lv' + color, () => { const [c, x] = cv(256); const r = rng(17); x.fillStyle = css(color); x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 700; i++) { x.fillStyle = r() < 0.5 ? css(color, 0.7) : css(color, 1.25); x.beginPath(); x.ellipse(r() * 256, r() * 256, 6 + r() * 6, 3 + r() * 3, r() * 3, 0, 7); x.fill(); } return fin(c, 2); }),
  moss: (color = 0x4a6a38, rx = 1) => { const [c, x] = cv(); const r = rng(19); x.fillStyle = css(color); x.fillRect(0, 0, 512, 512); blotch(x, 512, r, 'rgba(20,30,10,A)', 0.25, 60, 60); blotch(x, 512, r, 'rgba(160,190,90,A)', 0.15, 50, 40); noise(x, 512, r, 0.08, 20000, 2); return fin(c, rx); },
  carpet: (color = 0x5a6aa8, rx = 1) => { const [c, x] = cv(); const r = rng(21); x.fillStyle = css(color); x.fillRect(0, 0, 512, 512); noise(x, 512, r, 0.06, 30000, 2); return fin(c, rx); },
  gravel: (color = 0x8a8478, rx = 1) => { const [c, x] = cv(); const r = rng(23); x.fillStyle = css(color); x.fillRect(0, 0, 512, 512); for (let i = 0; i < 4000; i++) { x.fillStyle = css(color, 0.6 + r() * 0.8); x.beginPath(); x.ellipse(r() * 512, r() * 512, 3 + r() * 5, 2 + r() * 4, r() * 3, 0, 7); x.fill(); } return fin(c, rx); },
  stone: (color = 0x8a8a84, rx = 1) => { const [c, x] = cv(); const r = rng(25); x.fillStyle = css(color); x.fillRect(0, 0, 512, 512); blotch(x, 512, r, 'rgba(0,0,0,A)', 0.15, 50, 60); blotch(x, 512, r, 'rgba(255,255,255,A)', 0.1, 30, 50); noise(x, 512, r, 0.08); return fin(c, rx); },
  chalk: () => memo('chalk', () => { const [c, x] = cv(); const r = rng(27); x.fillStyle = '#2f4a3c'; x.fillRect(0, 0, 512, 512); blotch(x, 512, r, 'rgba(255,255,255,A)', 0.05, 30, 80); return fin(c); }),
};

export function label(text, o = {}) {
  const w = o.w ?? 1024, h = o.h ?? 256; const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = o.bg ?? '#ffffff'; if (o.bg !== 'none') x.fillRect(0, 0, w, h);
  x.fillStyle = o.color ?? '#222'; x.font = `bold ${o.size ?? 150}px Poppins, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (o.stroke) { x.lineWidth = o.stroke; x.strokeStyle = o.strokeColor ?? '#000'; x.strokeText(text, w / 2, h / 2 + 8); }
  x.fillText(text, w / 2, h / 2 + 8);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export const M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, envMapIntensity: 0.35, ...o });
export function mesh(g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; }
export function box(w, h, d, m, x = 0, y = 0, z = 0, r = 0) { return mesh(r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d), m, x, y, z); }
/** Box mit Welt-UVs (Textur kachelt in Metern) */
export function boxUV(w, h, d, m, x, y, z, tile = 2) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const sx = ax > 0.5 ? d : w, sy = ay > 0.5 ? d : h; uv.setXY(i, uv.getX(i) * sx / tile, uv.getY(i) * sy / tile); }
  return mesh(g, m, x, y, z);
}
export function cyl(rt, rb, h, m, x = 0, y = 0, z = 0, seg = 16) { return mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z); }
export function sphere(r, m, x = 0, y = 0, z = 0, seg = 16) { return mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg * 0.6)), m, x, y, z); }
/** Satteldach-Prisma (Breite w in x, Tiefe d in z, Höhe h) */
export function gable(w, h, d, m) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return mesh(g, m); }
export const lerp = (a, b, k) => a + (b - a) * k;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
