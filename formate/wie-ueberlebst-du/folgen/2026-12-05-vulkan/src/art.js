// Art Direction – Tornado (Skill stylized-low-poly). Alle Look-Konstanten zentral.
// Stimmung: Gewitterhimmel (dunkles Teal-Grau oben), darunter ein heller, warmer Horizontstreifen mit tiefer Sonne
// -> klassisches „Tornado-Licht“: warmes Streiflicht von der Seite, kühle dunkle Schatten.
export const PAL = {
  // Straße & Grundstücke
  asphalt: 0x5a5c60, curb: 0xb9b5ac, walk: 0xb7aea0, line: 0xe9e4d6, lawn: [0x5f7d3a, 0x587636, 0x6a8540, 0x4f6c33], earth: 0x6e5a40,
  hedge: 0x3f6230, fenceWood: 0xd8cbb4, fenceDark: 0x7a5b3c, mailbox: 0x2f5f8f, bin: 0x2e4a33, binLid: 0x253c2a, binBlue: 0x2c4f86,
  // Häuser
  wallA: 0xe6dccb, wallB: 0xd9c7a8, wallC: 0xc9d1cf, wallD: 0xe9d3c3, brick: 0xb87a5c, roofA: 0x8a3b2c, roofB: 0x4b4f57, roofC: 0x6b4232,
  trim: 0xf1ede4, door: 0x6b3f25, doorHero: 0x2f5d7a, glass: 0x23323c, glassLit: 0xffd9a0, plinth: 0x8e8a84,
  // Keller
  concrete: 0x9a958d, concreteDark: 0x6f6b65, shelfWood: 0x9c7650, shelfMetal: 0x8a9096, jar: 0xc28a3a, box: 0xb08a5c, bulb: 0xffd49a,
  // Fahrzeuge
  car: 0x2f7f8f, carDark: 0x1d2328, chrome: 0xc9ced3, tire: 0x1b1b1d, rim: 0xb8bcc2, tail: 0xc4151c, head: 0xfff1c8, seatCar: 0x2b2f36,
  bikeFrame: 0xd23b2b, bikeDark: 0x232528,
  // Vegetation
  leafA: 0x557f38, leafB: 0x426a33, leafC: 0x6b8a3a, leafAutumn: 0x9a8a3a, leafBush: 0x5f8a3c, bark: 0x6a4e35,
  grass: [0x6f8c3f, 0x5f7c38, 0x83984a, 0x958f4f],
  // Himmel & Sturm
  skyTop: 0x2c3a40, skyMid: 0x4d5d5c, skyHor: 0xf0b071, cloud: 0x3a4648, cloudLit: 0x7d7568, funnel: 0x3c4241, funnelDark: 0x262c2c, dust: 0x6e6252,
  fog: 0x6f7570,
  // Figuren (Hauptfigur wie im Zug-Video)
  jacket: 0xf5b400, jacketRib: 0xb27a00, pantsDark: 0x1b1e26, shoeWhite: 0xeeeeea, soleGrey: 0x7c7c80, hairDark: 0x16100b,
  phone: 0x15171a, phoneScreen: 0xff3b2a,
};
export const LIGHT = {
  env: 0.28,
  sunDir: [0.75, 0.22, -0.62], sun: 4.2, sunColor: 0xffa865,            // tiefe Sonne unter der Wolkendecke (Horizont +x/-z)
  hemi: 0.5, hemiSky: 0x7f95a0, hemiGround: 0x4a3e30,
  fill: 0.35, fillColor: 0x8fa9c9, rim: 1.3, rimColor: 0xa8c6ff,
  beams: 0.16, cellar: 1.0, cellarColor: 0xffc98a,
};
export const AO = { radius: 0.7, falloff: 0.6, intensity: 3.0 };
export const GRADE = { exposure: 1.02, saturation: 1.04, contrast: 1.18, vignette: 0.55,
  shadowTint: [0.84, 0.98, 1.1], highlightTint: [1.1, 0.99, 0.84],
  bloom: 0.25, bloomRadius: 0.5, bloomThreshold: 1.3 };
export const FOG = { color: 0x6f7570, near: 45, far: 260 };

// Geometrie der Siedlung (Meter): Straße entlang x (z=0 Mitte), Haus der Hauptfigur bei x=0 auf +z-Seite.
export const ST = { roadW: 7.0, walkW: 1.8, curbH: 0.14, X0: -170, X1: 90, lotD: 22 };
export const HOUSE = { x: 0, z: 13.5, w: 9.0, d: 8.0, wallH: 3.0, ridge: 2.6, doorX: 1.6, cellar: 2.7 };

// Kleidung: Material-Name -> Poly-Haven-Stoff (Graustufen-Detail), Stärke, Kachel
export const CLOTH = [
  [/Jacke|Pullover|Pulli|Bund/i, 'knitted_fleece', 0.35, 0.22],
  [/Jeans/i, 'denim_fabric', 0.22],
  [/Bluse|Oberteil|Hemd/i, 'cotton_jersey', 0.2],
  [/Hose/i, 'denim_fabric', 0.16],
  [/Sakko/i, 'poly_wool_herringbone', 0.25],
  [/Schuhe/i, 'fabric_leather_01', 0.15],
];
