// Poly-Haven-Texturen (aus Ians Ordner, auf 512 px verkleinert) + Helfer
import * as THREE from 'three';

export const TEX = {};
const FILES = {
  darkWood: 'dark_wood_diff_1k.jpg', tableWood: 'wood_table_001_diff_1k.jpg', oak: 'oak_wood_planks_diff_1k.jpg',
  roof: 'clay_roof_tiles_diff_1k.jpg', roof2: 'clay_roof_tiles_02_diff_1k.jpg', plaster: 'painted_plaster_wall_diff_1k.jpg',
  plasterRough: 'white_plaster_rough_01_diff_1k.jpg', stucco: 'white_stucco_diff_1k.jpg', stoneTiles: 'stone_tiles_diff_1k.jpg',
  herring: 'herringbone_pavement_diff_1k.jpg', marble: 'marble_01_diff_2k.jpg', planks: 'brown_planks_03_diff_1k.jpg', granite: 'granite_tile_diff_1k.jpg',
};
export async function loadTextures() {
  const L = new THREE.TextureLoader();
  await Promise.all(Object.entries(FILES).map(([k, f]) => new Promise((res, rej) => L.load('/tex/' + f, t => {
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; TEX[k] = t; res();
  }, undefined, rej))));
}
/** Kopie einer Textur mit eigener Wiederholung */
export function rep(t, x, y = x) { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; }

export const M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, envMapIntensity: 0.35, ...o });
export function mesh(g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; }
/** Box mit Welt-UVs (Textur kachelt in Metern) */
export function boxUV(w, h, d, tile = 4) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    const sx = ax > 0.5 ? d : w, sy = ay > 0.5 ? d : h;
    uv.setXY(i, uv.getX(i) * sx / tile, uv.getY(i) * sy / tile);
  }
  return g;
}
export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const clamp01 = v => Math.max(0, Math.min(1, v));
export const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;   // ease-in-out (kubisch)
export const smooth = (a, b, v) => { const k = clamp01((v - a) / (b - a)); return k * k * (3 - 2 * k); };
