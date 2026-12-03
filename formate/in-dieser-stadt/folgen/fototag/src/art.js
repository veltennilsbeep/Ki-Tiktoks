// Art Direction – Fototag: Roblox-Stadt im Herbst, Licht wie Akku v2 (leicht cinematisch, warme Sonne, mehr Glanz).
// Ausnahmen: Rathausflur nachts (Szene 11–12), Bens Zimmer am Abend (Szene 9), Rückblende 1996 (Sepia).
export const PAL = {
  plaster: [0xf2e4c8, 0xf0c9a0, 0xe8a98c, 0xf4e2a8, 0xc8dcc0, 0xeebcae, 0xdccbb0],
  trim: 0xffffff, roof: 0xc0583e, glass: 0x8cc4ec, stone: 0xc9c2b4, metal: 0x3e4246,
  wood: 0x9a6a42, bark: 0x5e4630,
  // Herbstlaub
  leaves: [0xe8741c, 0xd8452a, 0xf2b42a, 0xc2561e, 0xf09a2a],
  skyTop: 0x4f9fe8, skyHor: 0xdcecff, fog: 0xdfe8f4,
  nightTop: 0x070d24, nightHor: 0x24305e, nightFog: 0x141c3c,
};
export const LIGHT = {
  keyDir: [-0.6, 0.7, 0.62], key: 3.1, keyColor: 0xffe4c0,
  hemi: 0.85, hemiSky: 0xd4e2ff, hemiGround: 0xa08460,
  fill: 0.35, fillColor: 0xdbe8ff, fillDir: [0.8, 0.45, 0.6],
  rim: 1.4, rimColor: 0xd8e8ff, rimDir: [0.55, 0.55, -1.0],
  env: 0.85,
};
// Nacht (Flur): kühles Mondlicht durch die Fenster
export const NIGHT = {
  keyDir: [0.6, 0.9, 0.35], key: 0.9, keyColor: 0x9db4ff,
  hemi: 0.5, hemiSky: 0x5a6aa8, hemiGround: 0x2a2838,
  fill: 0.25, fillColor: 0x8090d0, rim: 0.5, rimColor: 0xa8b8ff, env: 0.22,
};
export const GRADE = { exposure: 1.05, contrast: 1.08, saturation: 1.1, vignette: 0.16, bloom: 0.2 };
export const FOG = { color: 0xdfe8f4, density: 0.0045 };
