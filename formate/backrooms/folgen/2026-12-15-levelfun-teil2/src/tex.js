// Prozedurale Texturen (deterministisch). 1 Textur-Kachel = 1 Meter, UVs in Metern.
import * as THREE from 'three';

export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const cache = {};
export function cv(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); return c; }
export function tex(c, srgb = true, rep = 1) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(rep, rep); return t; }

function noise(size, seed, scales) {
  const r = rng(seed), d = new Float32Array(size * size);
  for (const [cells, amp] of scales) {
    const g = []; for (let i = 0; i < cells * cells; i++) g.push(r());
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const fx = x / size * cells, fy = y / size * cells, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), q = (a, b) => g[((b % cells) * cells) + (a % cells)];
      d[y * size + x] += amp * ((q(ix, iy) * (1 - sx) + q(ix + 1, iy) * sx) * (1 - sy) + (q(ix, iy + 1) * (1 - sx) + q(ix + 1, iy + 1) * sx) * sy);
    }
  }
  return d;
}
function heightToNormal(h, size, k) {
  return cv(size, size, (c) => { const im = c.createImageData(size, size), d = im.data;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const l = h[y * size + (x - 1 + size) % size], r = h[y * size + (x + 1) % size], u = h[((y - 1 + size) % size) * size + x], dn = h[((y + 1) % size) * size + x];
      let nx = (l - r) * k, ny = (dn - u) * k, nz = 1; const L = Math.hypot(nx, ny, nz); const i = (y * size + x) * 4;
      d[i] = (nx / L * .5 + .5) * 255; d[i + 1] = (ny / L * .5 + .5) * 255; d[i + 2] = (nz / L * .5 + .5) * 255; d[i + 3] = 255; }
    c.putImageData(im, 0, 0); });
}

// Fliesen: n Fliesen pro Meter
export function tiles({ n = 8, base = [240, 243, 242], grout = [196, 206, 205], seed = 1, size = 512, gw = 0.07, vary = 0.035, accent = null } = {}) {
  const key = 'tile' + n + base + grout + seed + (accent ? accent.join() : ''); if (cache[key]) return cache[key];
  const r = rng(seed), nz = noise(size, seed, [[16, 0.5], [64, 0.5]]); const tv = []; for (let i = 0; i < n * n; i++) tv.push(1 - vary + r() * vary);
  const cell = size / n, h = new Float32Array(size * size);
  const col = cv(size, size, (c) => { const im = c.createImageData(size, size), d = im.data;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const cx = (x % cell) / cell, cy = (y % cell) / cell, e = Math.min(cx, cy, 1 - cx, 1 - cy), g = e < gw / 2;
      const ti = Math.floor(y / cell) * n + Math.floor(x / cell); const nn = nz[y * size + x];
      h[y * size + x] = g ? 0 : 0.5 + 0.5 * Math.min(1, (e - gw / 2) / 0.06);
      let b = base; if (accent && accent[2](Math.floor(x / cell), Math.floor(y / cell))) b = accent[0];
      const v = g ? grout.map(q => q * (0.94 + nn * 0.1)) : b.map(q => q * tv[ti] * (0.99 + nn * 0.02));
      const i = (y * size + x) * 4; d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = 255; }
    c.putImageData(im, 0, 0); });
  return cache[key] = { map: tex(col), normalMap: tex(heightToNormal(h, size, 5), false) };
}
export function waterNormal() { if (cache.wn) return cache.wn; const s = 256, n = noise(s, 21, [[4, 0.5], [8, 0.3], [16, 0.2]]); return cache.wn = tex(heightToNormal(n, s, 2.2), false); }
export function caustics() {
  if (cache.ca) return cache.ca; const s = 256, a = noise(s, 33, [[6, 0.6], [12, 0.4]]), b = noise(s, 38, [[6, 0.6], [12, 0.4]]);
  return cache.ca = tex(cv(s, s, (c) => { const im = c.createImageData(s, s), d = im.data; for (let i = 0; i < s * s; i++) { const v = Math.max(0, Math.min(1, Math.pow(1 - Math.abs(a[i] - b[i]) * 2.4, 7))); d[i * 4] = v * 200; d[i * 4 + 1] = v * 255; d[i * 4 + 2] = v * 245; d[i * 4 + 3] = 255; } c.putImageData(im, 0, 0); }));
}
// weicher Verlauf (für AO-Streifen und Blob-Schatten)
export function gradStrip() { if (cache.gs) return cache.gs; const t = new THREE.CanvasTexture(cv(4, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = g; c.fillRect(0, 0, w, h); })); return cache.gs = t; }
export function blob() { if (cache.bl) return cache.bl; return cache.bl = new THREE.CanvasTexture(cv(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(0.5, 'rgba(0,0,0,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); })); }
export function plain({ base = [200, 200, 200], seed = 3, amp = 0.12, scales = [[8, 0.5], [32, 0.3], [128, 0.2]], size = 256 } = {}) {
  const key = 'pl' + base + seed + amp; if (cache[key]) return cache[key]; const n = noise(size, seed, scales);
  return cache[key] = tex(cv(size, size, (c) => { const im = c.createImageData(size, size), d = im.data; for (let i = 0; i < size * size; i++) { const v = 1 - amp / 2 + n[i] * amp; d[i * 4] = base[0] * v; d[i * 4 + 1] = base[1] * v; d[i * 4 + 2] = base[2] * v; d[i * 4 + 3] = 255; } c.putImageData(im, 0, 0); }));
}
// Level-0-Tapete (gelb, feines Muster)
export function wallpaper() {
  if (cache.wp) return cache.wp; const s = 256, n = noise(s, 7, [[8, 0.6], [64, 0.4]]);
  return cache.wp = tex(cv(s, s, (c) => { const im = c.createImageData(s, s), d = im.data; for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const i = y * s + x; const st = (x % 32 < 3) ? 0.9 : 1; const dot = ((x + 8) % 32 < 6 && (y % 32) < 6) ? 0.93 : 1; const v = st * dot * (0.92 + n[i] * 0.12); d[i * 4] = 214 * v; d[i * 4 + 1] = 196 * v; d[i * 4 + 2] = 118 * v; d[i * 4 + 3] = 255; } c.putImageData(im, 0, 0); }));
}
export function textTex(w, h, draw) { const t = new THREE.CanvasTexture(cv(w, h, draw)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
