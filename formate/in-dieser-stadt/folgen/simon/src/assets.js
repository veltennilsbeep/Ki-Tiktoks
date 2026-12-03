// Poly-Haven-Texturen (aus Ians Ordner, auf 512 px verkleinert) + Helfer
import * as THREE from 'three';

export const TEX = {};
const FILES = {
  darkWood: 'dark_wood_diff_1k.jpg', tableWood: 'wood_table_001_diff_1k.jpg', oak: 'oak_wood_planks_diff_1k.jpg',
  roof: 'clay_roof_tiles_diff_1k.jpg', roof2: 'clay_roof_tiles_02_diff_1k.jpg', plaster: 'painted_plaster_wall_diff_1k.jpg',
  plasterRough: 'white_plaster_rough_01_diff_1k.jpg', stucco: 'white_stucco_diff_1k.jpg', stoneTiles: 'stone_tiles_diff_1k.jpg',
  herring: 'herringbone_pavement_diff_1k.jpg', marble: 'marble_01_diff_2k.jpg', planks: 'brown_planks_03_diff_1k.jpg', granite: 'granite_tile_diff_1k.jpg',
};
// Komplette Poly-Haven-Sets (Farbe + Normal + ARM = AO/Rauheit/Metall) aus Ians "Wie überlebst du"-Bibliothek
const SETS = { brick: 'brick_wall_02', plasterP: 'painted_plaster_wall', plasterW: 'white_plaster_02', plasterR: 'white_plaster_rough_01', stuccoW: 'white_stucco',
  plasterG: 'plaster_grey_04:2k', pavers: 'concrete_pavers', herringP: 'herringbone_pavement', graniteP: 'granite_tile', stoneP: 'stone_tiles', roofP: 'clay_roof_tiles',
  roofP2: 'clay_roof_tiles_02', oakP: 'oak_wood_planks', planksP: 'brown_planks_03', darkWoodP: 'dark_wood', metalP: 'metal_plate', concrete: 'concrete_wall_003', rock: 'rock_face_03',
  grass: 'leafy_grass', ground: 'forest_ground_04', asphalt2: 'asphalt_02', bark: 'bark_platanus', ceiling: 'ceiling_interior', fleece: 'knitted_fleece', wool: 'poly_wool_herringbone',
  carpet: 'dirty_carpet', leather: 'fabric_leather_02', jersey: 'cotton_jersey', woodPl: 'wood_planks', weathered: 'weathered_planks', bluePl: 'blue_painted_planks', rubber: 'rubber_tiles', rusty: 'rusty_metal_02' };
export const PBR = {};
export async function loadTextures() {
  const L = new THREE.TextureLoader();
  const load = (f, srgb) => new Promise((res, rej) => L.load('/tex/' + f, t => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; res(t); }, undefined, rej));
  await Promise.all(Object.entries(FILES).map(async ([k, f]) => { TEX[k] = await load(f, true); }));
  await Promise.all(Object.entries(SETS).map(async ([k, v]) => { const [n, r = '1k'] = v.split(':');
    PBR[k] = { map: await load(`${n}_diff_${r}.jpg`, true), normalMap: await load(`${n}_nor_gl_${r}.jpg`, false), arm: await load(`${n}_arm_${r}.jpg`, false) }; }));
}
/**
 * PBR-Material mit Welt-Projektion (Box-Mapping): Textur kachelt in Metern, egal welche UVs die Geometrie hat.
 * set: Schlüssel aus SETS, scale: Meter pro Kachel, color: Tönung (weiß = Original)
 */
export function pbrW(set, scale = 2, o = {}) {
  const P = PBR[set];
  const m = new THREE.MeshStandardMaterial({ map: P.map, normalMap: P.normalMap, roughnessMap: P.arm, aoMap: P.arm, aoMapIntensity: 0.8,
    normalScale: new THREE.Vector2(o.normal ?? 1.1, o.normal ?? 1.1), roughness: o.rough ?? 1, metalness: o.metal ?? 0, envMapIntensity: o.env ?? 0.55, color: o.color ?? 0xffffff, ...(o.extra || {}) });
  if (o.metal) m.metalnessMap = P.arm;
  const k = 1 / scale, rot = o.rot ? 1 : 0;
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      { vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz; vec3 wn = abs(normalize(mat3(modelMatrix) * normal));
        vec2 puv = wn.y > 0.6 ? wp.xz : (wn.x > wn.z ? vec2(wp.z, wp.y) : vec2(wp.x, wp.y));
        ${rot ? 'puv = vec2(puv.y, puv.x);' : ''}
        puv *= ${k.toFixed(5)};
        #ifdef USE_MAP
        vMapUv = puv;
        #endif
        #ifdef USE_NORMALMAP
        vNormalMapUv = puv;
        #endif
        #ifdef USE_ROUGHNESSMAP
        vRoughnessMapUv = puv;
        #endif
        #ifdef USE_METALNESSMAP
        vMetalnessMapUv = puv;
        #endif
        #ifdef USE_AOMAP
        vAoMapUv = puv;
        #endif
      }`);
  };
  m.customProgramCacheKey = () => 'pbrW' + k + rot;
  return m;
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
