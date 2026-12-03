// Art Direction – Roblox-Look (Ian): hell, neutrales Tageslicht, hellblauer Himmel, kräftige helle Farben.
// Ausnahme (von Ian freigegeben): Nacht-/Dämmerungsszenen 7–13 (Kinderzimmer, Gasse, Kirchturm).
export const PAL = {
  plaster: [0xf2e4c8, 0xf0c9a0, 0xe8a98c, 0xf4e2a8, 0xc8dcc0, 0xeebcae, 0xdccbb0],
  finnHouse: 0x9fd0ec, finnDoor: 0xffc61a,
  trim: 0xffffff, roof: 0xc0583e, glass: 0x8cc4ec, stone: 0xc9c2b4, metal: 0x3e4246,
  wood: 0x9a6a42, bark: 0x6e5236, leafA: 0x5cb83a, leafB: 0x48a034,
  cable: 0x1c1c22, cableGlow: 0xffd23a, cableDead: 0x7a7a7e,
  skyTop: 0x4fa3f0, skyHor: 0xcfe9ff, fog: 0xcfe6ff,
  nightTop: 0x070d24, nightHor: 0x24305e, nightFog: 0x141c3c,
};
export const LIGHT = {
  keyDir: [-0.45, 1.0, 0.55], key: 2.6, keyColor: 0xfffaf0,
  hemi: 1.35, hemiSky: 0xd8ecff, hemiGround: 0xa89a88,
  fill: 0.55, fillColor: 0xffffff, fillDir: [0.8, 0.5, -0.6],
  rim: 0.35, rimColor: 0xffffff, rimDir: [0.5, 0.7, -1.0],
  env: 0.6,
};
// Nacht: kühles Mondlicht, gedämpftes Hemisphere-Licht – Gesichter bleiben lesbar
export const NIGHT = {
  keyDir: [0.6, 0.9, 0.35], key: 0.9, keyColor: 0x9db4ff,
  hemi: 0.55, hemiSky: 0x5a6aa8, hemiGround: 0x2a2838,
  fill: 0.25, fillColor: 0x8090d0, rim: 0.5, rimColor: 0xa8b8ff, env: 0.22,
};
export const GRADE = { exposure: 1.0, contrast: 1.03, saturation: 1.12, vignette: 0.1,
  shadowTint: [1, 1, 1], highlightTint: [1, 1, 1], bloom: 0.12 };
export const FOG = { color: 0xcfe6ff, density: 0.0045 };
