// Art Direction – Roblox-Look (Ian): hell, neutrales Tageslicht, hellblauer Himmel, kräftige helle Farben,
// KEIN cinematisches Licht, kein Teal/Orange-Grading, kaum Vignette.
export const SQ = 60;               // Kantenlänge eines Schachfelds in Metern
export const PAL = {
  boardLight: 0xe8d2a8, boardDark: 0x7a5236, frame: 0x5a3a24, table: 0x6a4630,
  black: 0x26252c, white: 0xf6f1e6,
  plaster: [0xf2e4c8, 0xf0c9a0, 0xe8a98c, 0xf4e2a8, 0xc8dcc0, 0xeebcae, 0xdccbb0],
  trim: 0xffffff, roof: 0xc0583e, roofDark: 0x8a4a3a, roofBlue: 0x5a7a96, glass: 0x8cc4ec,
  cobble: 0xb8aa96, cobbleDark: 0x8a7e70, grout: 0x6a6058,
  stone: 0xc9c2b4, metal: 0x3e4246, wood: 0x9a6a42, bark: 0x6e5236, leafA: 0x5cb83a, leafB: 0x48a034,
  windowWarm: 0xffd890, lampWarm: 0xffe0a0,
  hand: 0xf2c49a,
  skyTop: 0x4fa3f0, skyHor: 0xcfe9ff, fog: 0xcfe6ff,
  skin: 0xf2c9a0,
};
export const LIGHT = {
  keyDir: [-0.45, 1.0, 0.55], key: 2.6, keyColor: 0xfffaf0,   // hohe, neutrale Sonne
  hemi: 1.35, hemiSky: 0xd8ecff, hemiGround: 0xa89a88,
  fill: 0.55, fillColor: 0xffffff, fillDir: [0.8, 0.5, -0.6],
  rim: 0.35, rimColor: 0xffffff, rimDir: [0.5, 0.7, -1.0],
  env: 0.6,
};
export const GRADE = { exposure: 1.0, contrast: 1.03, saturation: 1.12, vignette: 0.1,
  shadowTint: [1, 1, 1], highlightTint: [1, 1, 1], bloom: 0.12 };
export const FOG = { color: 0xcfe6ff, density: 0.00045 };
