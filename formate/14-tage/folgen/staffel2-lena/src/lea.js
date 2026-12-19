// Lea (Discord-Freundin) – gleiche Figurenbasis wie Daniel: lange Haare (hinten bis über die Schultern), schöne Augen mit Wimpern,
// pinkes Oberteil, Rock. LEA = heute (Glow-up), LEA_ALT = Foto „vor 15 Tagen“ (fettige Haare, Pickel, Pulli mit Ketchup-Fleck).
import * as THREE from 'three';
import { NEBEN } from './serie.js';
import { M, box, cyl, sphere } from './tex.js';
export const LEA = { ...NEBEN, frisur: 'lang', haarFett: 0, augen: 'schoen', brille: 'keine', bauch: 0.0, doppelkinn: 0, buckel: 0, hautfarbe: 0.06, blass: 0, oberteil: 'tshirt', shirtFarbe: '#e86a9a', hose: 'jeans', schuhe: 'sneaker', bart: 0, monobraue: 0, muskel: 0 };
export const LEA_ALT = { ...LEA, haarFett: 1, pickel: 0.8, fettHaut: 0.6, augenringe: 0.7, blass: 0.3, buckel: 0.6, bauch: 0.25, augen: undefined, brille: 'alt', shirtFarbe: '#7a7a84' };
export function addLea(d, o = {}) {
  const hairCol = o.alt ? 0x2e1e12 : 0x5a3a22; const hm = M({ color: hairCol, roughness: o.alt ? 0.25 : 0.7 });
  const H = d.userData.head;
  // langes Haar hinten (abgerundete Platte) + seitliche Strähnen
  const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.22, 6, 16), hm); back.scale.set(1.15, 1.0, 0.45); back.position.set(0, 0.05, -0.1); back.castShadow = true; H.add(back);
  for (const sx of [-1, 1]) { const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.22, 4, 10), hm); s.position.set(sx * 0.15, 0.05, -0.01); s.rotation.z = sx * 0.08; s.castShadow = true; H.add(s); }
  // feinere Augenbrauen
  d.userData.brows?.forEach(b => b.scale.set(0.85, 0.5, 0.7));
  // Lippen
  const lip = box(0.05, 0.012, 0.01, M({ color: o.alt ? 0xb07070 : 0xd8607a, roughness: 0.4 }), 0, 0.055, 0.158, 0.005); H.add(lip); d.userData.lip = lip;
  // Oberteil + Rock
  const top = M({ color: o.alt ? 0x6a6a72 : 0xe86a9a, roughness: 0.85 });
  const g = new THREE.Group(); d.userData.torso.add(g); d.userData.top = g;
  if (o.alt) { g.add(sphere(0.04, M({ color: 0xc8241a, roughness: 0.4 }), 0.07, 0.3, 0.17, 10)); }   // Ketchup-Fleck
  else { const skirt = cyl(0.19, 0.27, 0.32, M({ color: 0x2a3a6a, roughness: 0.8 }), 0, -0.1, 0, 20); d.userData.hips.add(skirt); d.userData.skirt = skirt; }
  return d;
}
