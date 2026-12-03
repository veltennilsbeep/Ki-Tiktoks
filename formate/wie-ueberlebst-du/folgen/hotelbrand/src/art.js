// Art Direction – Hotelbrand (Skill stylized-low-poly). Alle Look-Konstanten zentral.
// Stimmung: Nacht. Kühles Mondlicht (Teal) als Gegenpol, das Feuer ist das warme Key-Light (Orange).
// Innen: warmes, gedimmtes Nachttischlicht; Flur: flackernde Deckenlampen, Rauch unter der Decke, Flammen.
export const PAL = {
  // Zimmer
  wallRoom: 0xe8dccb, wallAccent: 0x6b4a34, floorWood: 0xffffff, carpetRug: 0xb9a48a, ceiling: 0xf2ece2,
  bedFrame: 0x5a3b28, sheet: 0xf4f1ea, sheetWet: 0xb9c3c8, duvet: 0xeeeae2, pillow: 0xfbf9f3, throwRed: 0x8c2f2a,
  door: 0x5b3a26, doorFrame: 0xe8e0d2, handle: 0xc9b27a, curtain: 0x8a6a4c, glass: 0x1b2a33,
  // Bad
  tileWall: 0xf0efe9, tileFloor: 0xb8b5ae, porcelain: 0xf6f6f2, chrome: 0xd6dbe0, mirror: 0x9fb3bf, towel: 0xe9e4da,
  // Flur
  carpetHall: 0x8b2a2c, wallHall: 0xe2d2b6, wainscot: 0x5c3d29, liftDoor: 0xb9bcc0, liftFrame: 0x6f7378, exitGreen: 0x2fd27a,
  // Fassade & Stadt
  facade: 0xd9d2c6, facadeDark: 0x8d8a85, slab: 0xbab3a8, rail: 0x2c3136, railGlass: 0x6f8c99, winLit: 0xffc98a, winDark: 0x101820,
  pipe: 0x8d949b, bracket: 0x5c6167, screw: 0xb8bcc1,
  asphalt: 0x4a4c50, walk: 0x9d958a, buildingFar: 0x1b232c, buildingMid: 0x2a333d,
  leafA: 0x3f6a33, leafB: 0x355a2c, bark: 0x5a4330, car: [0x7a1f22, 0x2f4f7f, 0xcfcfcf, 0x1e1f22, 0x3d6b4f],
  // Himmel (Nacht)
  skyTop: 0x060b16, skyMid: 0x0f1c30, skyHor: 0x2a3550, cityGlow: 0x8a5a3a, moon: 0xdfe8ff,
  // Feuer & Rauch
  fireCore: 0xfff2b0, fireMid: 0xff9a2a, fireOut: 0xd8381a, ember: 0xffb040, smoke: 0x2d2b2a, smokeLit: 0x5a4a40,
  water: 0x9fd4ff,
  // Figuren (Hauptfigur wie im Zug-/Tornado-Video)
  jacket: 0xf5b400, jacketRib: 0xb27a00, pantsDark: 0x1b1e26, shoeWhite: 0xeeeeea, soleGrey: 0x7c7c80, hairDark: 0x16100b,
  ffRed: 0x6e1414, ffRedDark: 0x4a0d0e, reflect: 0xf2d22a, reflectSilver: 0xd9dde0, helmet: 0xe8e4d6, ffBlack: 0x141517,
  phone: 0x15171a,
};
export const LIGHT = {
  env: 0.28,
  // Mond als Haupt-Richtungslicht (kühl), kommt schräg von vorne-links über der Straße
  sunDir: [-0.45, 0.62, 0.64], sun: 1.6, sunColor: 0x9fb8ff,
  hemi: 0.32, hemiSky: 0x5a6f99, hemiGround: 0x2a2018,
  fill: 0.25, fillColor: 0x8fa9c9, rim: 1.1, rimColor: 0xa8c6ff,
  lamp: 0xffc888, fire: 0xff8a3a, fireDeep: 0xff5a1e, hall: 0xffd6a0,
};
export const AO = { radius: 0.55, falloff: 0.6, intensity: 2.6 };
export const GRADE = { exposure: 1.05, saturation: 1.06, contrast: 1.16, vignette: 0.55,
  shadowTint: [0.84, 0.97, 1.12], highlightTint: [1.12, 0.99, 0.84],
  bloom: 0.32, bloomRadius: 0.5, bloomThreshold: 1.1 };
export const FOG = { color: 0x1a1d24, near: 30, far: 260 };

// Gebäude (Meter). Boden des 12. Stocks = y 0. Straße liegt 12 Stockwerke tiefer.
export const FLOOR_H = 3.2;
export const B = { floors: 15, heroFloor: 12, ground: -12 * 3.2, x0: -16.1, x1: 16.1, front: 0, back: -12.0,
  mod: 4.6, roomH: 2.7, balD: 1.45 };
// Zimmer der Hauptfigur (x links/rechts, z: 0 = Fassade/Balkontür, -5 = Flurwand)
export const ROOM = { x0: -2.2, x1: 2.2, z0: -5.0, z1: 0, h: 2.7, doorX: -0.55, doorW: 0.92,
  bath: { x0: 0.45, x1: 2.2, z0: -5.0, z1: -2.75, doorZ: -3.55 } };
export const HALL = { z0: -6.9, z1: -5.2, x0: -16.0, x1: 16.0, h: 2.7, liftX: -6.9 };
export const PIPE = { x: 2.3, z: 0.36, r: 0.06, wall: 0.18 };

// Kleidung: Material-Name -> Poly-Haven-Stoff (Graustufen-Detail), Stärke, Kachel
export const CLOTH = [
  [/Jacke|Pullover|Pulli|Bund/i, 'knitted_fleece', 0.35, 0.22],
  [/Jeans/i, 'denim_fabric', 0.22],
  [/Bluse|Oberteil|Hemd/i, 'cotton_jersey', 0.2],
  [/Hose/i, 'denim_fabric', 0.16],
  [/Sakko/i, 'poly_wool_herringbone', 0.25],
  [/Schuhe/i, 'fabric_leather_01', 0.15],
];
