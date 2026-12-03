// Art Direction – Tsunami am Strand (Skill stylized-low-poly). Alle Look-Konstanten zentral.
// Stimmung: Goldene Stunde am Meer. Tiefe, warme Sonne steht über dem Meer (-z) leicht links –
// Gesichter von Figuren, die aufs Meer schauen, sind warm angestrahlt; Blicke aufs Meer zeigen die Welle im Gegenlicht
// (Kamm leuchtet türkis durch).
export const PAL = {
  // Strand
  sand: [0xe2c99a, 0xdcc394, 0xe5cea2, 0xd8bf90], sandWet: 0xa8916a, sandDark: 0x8d7856, seabed: 0x7f6f55, seabedWet: 0x6a5c47,
  weed: 0x3f6a3a, weedDark: 0x2f5230, shell: 0xf1e4d2, starfish: 0xe8743a, fish: 0xf2a23a,
  // Promenade, Café, Hügel
  pave: 0xd8cdbd, wall: 0xb9ad9a, stucco: 0xf3eee4, trim: 0x2f7fa8, trimDark: 0x1e5a7a, awningA: 0xe0483a, awningB: 0xf5efe2,
  rail: 0xe8e8e2, railDark: 0x5a6068, pole: 0x6a7078, grassHill: [0x7c9a45, 0x6f8e3e, 0x8aa64e, 0x9c9a55], rock: 0x9a958a, stairs: 0xcfc6b6,
  wood: 0xb08a5c, woodOld: 0x8a7458, glass: 0x2a3e4a, glassLit: 0xffd9a0,
  palmTrunk: 0x8a6a48, palmLeaf: [0x4f8a3a, 0x5f9a40, 0x467d35],
  // Strand-Requisiten
  umbrella: [[0xe0483a,0xf5efe2],[0x2f7fa8,0xf5efe2],[0xf2b53a,0xf5efe2],[0x3aa38a,0xf5efe2]], towel: [0xe0483a,0x2f7fa8,0xf2b53a,0x9a4fc0,0x3aa38a],
  lounger: 0xf3f1ea, loungerFab: 0x2f7fa8, unicorn: 0xfbf8f2, unicornHorn: 0xf2c24a, mane: [0xff7eb6,0xb07cff,0x6fc6ff,0xffd36a],
  shovel: 0xd23b2b, shovelHandle: 0x9c7650, plank: 0x8f7a5e, siren: 0xd8261c, sirenBody: 0xe9e4d6,
  // Wasser
  sea: 0x1f7f8f, seaDeep: 0x0d4d63, seaShallow: 0x47c1c3, foam: 0xf4fbfb, waveDeep: 0x0b4a5e, waveLit: 0x58d6cf,
  // Himmel
  skyTop: 0x4f86c2, skyMid: 0x9cc0dc, skyHor: 0xffd29a, sun: 0xffe2b0, cloud: 0xfff1de, cloudShade: 0xd9b7a8,
  // Figuren
  phone: 0x15171a,
};
export const LIGHT = {
  env: 0.3,
  sunDir: [-0.72, 0.3, -0.62], sun: 4.6, sunColor: 0xffb070,     // tiefe Sonne über dem Meer, leicht links
  hemi: 0.62, hemiSky: 0x9cb8d8, hemiGround: 0x8a6e50,
  fill: 0.35, fillColor: 0x9db8e6, rim: 1.2, rimColor: 0xbcd4ff, rimDir: [0.5, 0.7, 0.9],
  beams: 0.14,
};
export const AO = { radius: 0.8, falloff: 0.6, intensity: 2.8 };
export const GRADE = { exposure: 1.0, saturation: 1.08, contrast: 1.14, vignette: 0.5,
  shadowTint: [0.86, 0.98, 1.1], highlightTint: [1.08, 0.99, 0.86],
  bloom: 0.2, bloomRadius: 0.45, bloomThreshold: 1.6 };
export const FOG = { color: 0xe8cdb0, near: 70, far: 520 };
export const UNDER = { color: 0x1d6f7c, near: 0.5, far: 16 };   // Unterwasser-Sicht

// Geometrie (Meter): Strand entlang x. -z = Meer, +z = Land.
// Uferlinie (Wasserstand 0) bei z=-4. Strand steigt bis z=13 auf 0.6 m. Ufermauer bei z=13.5, Promenade y=1.4 bis z=21,
// dahinter der grasbewachsene Hügel (Plateau y=10 ab z≈37). Treppe bei x=12: Strand -> Promenade -> Hügel.
export const GEO = { shore: -4, beachEnd: 13.5, promY: 1.4, promZ1: 21, hillZ: 37, hillY: 10, stairX: 12, stairW: 3.0,
  cafe: { x: -7, z: 17.6, w: 8.0, d: 5.2, h: 3.4 }, siren: [3.5, 14.1], hero: [1.2, 3.0], unicorn: [2.6, 2.2], shovel: [-0.4, 3.6], plank: [-3.4, 2.6], hole: [-0.9, 4.6] };

// Kleidung: Material-Name -> Poly-Haven-Stoff (Graustufen-Detail), Stärke, Kachel
export const CLOTH = [
  [/Shirt/i, 'cotton_jersey', 0.22, 0.16],
  [/Hose/i, 'cotton_jersey', 0.16, 0.14],
  [/Schuerze/i, 'cotton_jersey', 0.25, 0.14],
  [/Cappy/i, 'denim_fabric', 0.12],
];
