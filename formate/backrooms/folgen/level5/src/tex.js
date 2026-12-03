// Texturen: geladene PBR-Sets + kleine prozedurale Helfer. Deterministisch.
import * as THREE from 'three';

export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const loader = new THREE.TextureLoader();
const cache = {};
export const ANISO = 8;
const pending = [];
export function load(name, srgb = true) {
  const k = name + srgb; if (cache[k]) return cache[k];
  const t = loader.load('./assets/tex/' + name + '.jpg'); pending.push(new Promise(r => { const iv = setInterval(() => { if (t.image && t.image.complete !== false) { clearInterval(iv); r(); } }, 20); }));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO; if (srgb) t.colorSpace = THREE.SRGBColorSpace; cache[k] = t; return t;
}
export const texturesReady = () => Promise.all(pending);

// PBR-Set (Poly Haven: _diff, _nor, _arm)
export function ph(name, opts = {}) {
  return new THREE.MeshStandardMaterial({ map: load(name + '_diff'), normalMap: load(name + '_nor', false), roughnessMap: load(name + '_arm', false), metalnessMap: opts.metal ? load(name + '_arm', false) : null, roughness: 1, metalness: opts.metal ? 1 : 0, envMapIntensity: 0.5, ...opts.m });
}
export function set3(col, nor, rough, m = {}) {
  return new THREE.MeshStandardMaterial({ map: load(col), normalMap: nor ? load(nor, false) : null, roughnessMap: rough ? load(rough, false) : null, roughness: 1, metalness: 0, envMapIntensity: 0.5, ...m });
}

// Canvas-Text (Schilder, Nummern)
export function textTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d'); draw(ctx, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; t.userData.ctx = ctx; return t; }

// Weiche Wasser-Normalmap (animiert über offset)
export function waterNormal(size = 256, seed = 21) {
  if (cache.water) return cache.water;
  const r = rng(seed); const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); const img = g.createImageData(size, size);
  const ph = []; for (let i = 0; i < 9; i++) ph.push([r() * 6.28, 1 + Math.floor(r() * 5), 1 + Math.floor(r() * 5), 0.3 + r() * 0.7]);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let dx = 0, dy = 0; for (const [p, a, b, w] of ph) { const s = Math.cos((a * x + b * y) / size * 6.283 + p) * w; dx += s * a; dy += s * b; }
    const nx = -dx * 0.06, ny = -dy * 0.06, l = Math.hypot(nx, ny, 1); const i = (y * size + x) * 4;
    img.data[i] = (nx / l * .5 + .5) * 255; img.data[i + 1] = (ny / l * .5 + .5) * 255; img.data[i + 2] = (1 / l * .5 + .5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return cache.water = t;
}
