// Art Direction – Fünf-Sekunden-Folge: echter Roblox-Spiele-Look (hell, neutral, NICHT cinematisch).
// Ausnahmen (Szenennotiz): Stadtplatz nachts (S7–8, S21–26) und der Keller unter der Stadt (S27–40).
export const PAL = {
  plaster: [0xf2e4c8, 0xf0c9a0, 0xe8a98c, 0xf4e2a8, 0xc8dcc0, 0xeebcae, 0xdccbb0],
  trim: 0xffffff, roof: 0xc0583e, glass: 0x9cd0f4, stone: 0xc9c2b4, metal: 0x3e4246,
  wood: 0x9a6a42, bark: 0x6a4a30,
  leaves: [0x5fae3a, 0x4c9a34, 0x78c04a, 0x58a83c],
  skyTop: 0x4fa3f0, skyHor: 0xcfe9ff, fog: 0xdcecff,
  nightTop: 0x070d24, nightHor: 0x24305e, nightFog: 0x141c3c,
};
export const LIGHT = {
  keyDir: [-0.55, 0.85, 0.55], key: 2.6, keyColor: 0xfffaf0,
  hemi: 1.35, hemiSky: 0xd8ecff, hemiGround: 0xb8a890,
  fill: 0.35, fillColor: 0xf0f6ff, fillDir: [0.8, 0.45, 0.6],
  rim: 0.25, rimColor: 0xffffff, rimDir: [0.55, 0.55, -1.0],
  env: 0.8,
};
// Nacht: kühles, aber helles Mondlicht (Gesichter immer lesbar)
export const NIGHT = {
  keyDir: [0.5, 0.9, 0.45], key: 1.2, keyColor: 0xa8bcff,
  hemi: 0.7, hemiSky: 0x6a7ab8, hemiGround: 0x2a2838,
  fill: 0.3, fillColor: 0x8a9ad8, rim: 0.4, rimColor: 0xa8b8ff, env: 0.3,
};
export const GRADE = { exposure: 1.0, contrast: 1.0, saturation: 1.12, vignette: 0.08, bloom: 0.1 };
export const FOG = { color: 0xdcecff, density: 0.0035 };
