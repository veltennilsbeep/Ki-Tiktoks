// Art Direction – Fahrstuhl (Skill stylized-low-poly). Alle Look-Konstanten zentral.
export const PAL = {
  steel: 0xc9ced3, steelDark: 0x4a5058, steelDoor: 0xb7bcc2, seam: 0x22262b, rail: 0xd8dde2,
  floorTint: 0x6a6e74, ceilTint: 0x3c4046, panel: 0x2b2f35, btnRing: 0xc7ccd1, btnFace: 0x1c1f23,
  btnGlow: 0xffc46b, displayBg: 0x070809, displayRed: 0xff3b2a, emergency: 0xd61f1f, bell: 0xfff4d8,
  hallFloor: 0xf1e9dc, hallWall: 0xe9e2d6, hallCeil: 0xf3efe8, wood: 0xb98a62, shaft: 0x7d7a74,
  ledWarm: 0xffe2b8, ledCool: 0xbcd4ff,
  // Figuren
  jacket: 0x9fd18a, jacketRib: 0x6f9d5e, jeansBeige: 0xc8b48e, shoeBlack: 0x141414, soleW: 0xe8e4dc, hairDark: 0x1b120c,
  medicWhite: 0xf2f2ee, medicRib: 0xd5d5cf, medicCross: 0xd0141c, medicShoe: 0x23262b,
};
// Licht-Zustände in der Kabine (normal -> Zwischenfall -> beruhigt) und Flur mit tiefer Abendsonne
export const LIGHT = {
  env: 0.28,
  // Kabine: warmes Oberlicht mit Kegeln, kühles Gegenlicht vom Spiegel, rote Anzeige als Akzent
  cabin: { normal:{ led:1.0, key:11.0, fill:0.30, rim:2.4, disp:0.25, cone:0.03, env:0.9, fillCol:0xdfe6f2, exposure:1.02 },
           alarm: { led:0.35, key:2.6, fill:0.08, rim:3.4, disp:1.1, cone:0.015, env:0.3, fillCol:0x6f8fb8, exposure:1.08 },
           calm:  { led:0.65, key:6.0, fill:0.22, rim:2.4, disp:0.5, cone:0.02, env:0.6, fillCol:0xc9d4e6, exposure:1.02 } },
  keyColor: 0xffd6a4, fillColor: 0x9db8e6, rimColor: 0xa8c6ff,
  hall: { sunPos:[-9, 4.2, 6], sun: 3.2, sunColor: 0xffae6a, hemi:0.2, hemiSky:0x7f9cc8, hemiGround:0x5c4636, beams:0.06, ceil:0.3 },
};
export const AO = { radius: 0.45, falloff: 0.5, intensity: 3.2 };
export const GRADE = { exposure: 1.05, saturation: 1.08, contrast: 1.2, vignette: 0.62,
  shadowTint: [0.86, 0.98, 1.08], highlightTint: [1.08, 0.99, 0.86],
  bloom: 0.22, bloomRadius: 0.45, bloomThreshold: 1.6 };
export const FOG = { color: 0xa8927a, near: 9, far: 40 };

// Kleidung: Material-Name -> Poly-Haven-Stoff (Graustufen-Detail), Stärke
export const CLOTH = [
  [/Pullover|Pulli|Bund/i, (typeof location!=='undefined'&&new URLSearchParams(location.search).get('jt'))||'denim_fabric', +((typeof location!=='undefined'&&new URLSearchParams(location.search).get('js'))||0.55), +((typeof location!=='undefined'&&new URLSearchParams(location.search).get('jtile'))||0.5)],
  [/Jeans/i, 'denim_fabric', 0.22],
  [/Bluse|Oberteil/i, 'cotton_jersey', 0.2],
  [/Hose/i, 'cotton_jersey', 0.18],
  [/Schuhe/i, 'fabric_leather_01', 0.2],
];
