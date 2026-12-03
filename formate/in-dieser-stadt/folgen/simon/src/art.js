// Art Direction – Simon-Folge: Roblox-Spiele-Look mit leicht cinematischem Licht (Ian, Stand 27.11.).
// Alles am Tag. Kinderzimmer: kühles Fensterlicht + warme Deckenlampe.
export const PAL = {
  plaster: [0xf2e4c8, 0xf0c9a0, 0xe8a98c, 0xf4e2a8, 0xc8dcc0, 0xeebcae, 0xdccbb0],
  trim: 0xffffff, roof: 0xc0583e, glass: 0x9cd0f4, stone: 0xc9c2b4, metal: 0x3e4246,
  wood: 0x9a6a42, bark: 0x6a4a30,
  leaves: [0x5fae3a, 0x4c9a34, 0x78c04a, 0x58a83c],
  skyTop: 0x4fa3f0, skyHor: 0xd4ecff, fog: 0xdcecff,
  nightTop: 0x0a1030, nightHor: 0x2a3468, nightFog: 0x1a2248,
};
export const LIGHT = {
  keyDir: [-0.55, 0.78, 0.6], key: 2.8, keyColor: 0xfff1dc,
  hemi: 1.1, hemiSky: 0xd8ecff, hemiGround: 0xc0ac90,
  fill: 0.3, fillColor: 0xf0f6ff, fillDir: [0.8, 0.45, 0.6],
  rim: 0.5, rimColor: 0xcfe0ff, rimDir: [0.55, 0.55, -1.0],
  env: 0.75,
};
// Nacht (Kirmes): kühles, helles Mondlicht + warmes Kirmeslicht; Gesichter immer lesbar
export const NIGHT = {
  keyDir: [0.45, 0.85, 0.5], key: 0.85, keyColor: 0xa8bcff,
  hemi: 0.75, hemiSky: 0x7080c8, hemiGround: 0x4a3a40,
  fill: 0.35, fillColor: 0xffc890, fillDir: [-0.6, 0.4, 0.7], rim: 0.6, rimColor: 0xb8c8ff, env: 0.35,
};
// Abend im Wohnzimmer: warmes Lampenlicht, kühles Fensterlicht
export const ROOM = { keyDir: [0.1, 0.6, -0.8], key: 1.3, keyColor: 0xeaf4ff, hemi: 2.1, hemiSky: 0xfff4e6, hemiGround: 0xc8a888, fill: 0.55, fillColor: 0xfff0d8, fillDir: [0.4, 0.6, 0.8], rim: 0.3, rimColor: 0xd8e8ff, rimDir: [0.55, 0.55, -1.0], env: 0.8 };
export const GRADE = { exposure: 1.0, contrast: 1.06, saturation: 1.12, vignette: 0.17, bloom: 0.18 };
export const FOG = { color: 0xdcecff, density: 0.0028 };
