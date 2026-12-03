// Art Direction – Schneesturm (Skill stylized-low-poly). Alle Look-Konstanten zentral.
// Stimmung: Anfang = ruhiger Winterwald mit tiefer, warmer Nachmittagssonne (Gegenlicht durch die Tannen),
// dann zieht der Sturm auf: Sonne verschwindet, alles wird kühl blau-grau, Sicht fällt bis fast auf null.
// In der Hütte: warmes Öllampenlicht gegen kaltes Fensterlicht (Teal/Orange).
export const PAL = {
  snow: 0xeef3f8, snowShade: 0xc9d6e6, snowDeep: 0xb4c4d8, track: 0xa9b9cc, print: 0x8796ab,
  fir: [0x2f4a36, 0x284231, 0x355440, 0x2b4636], firDark: 0x1f3428, firSnow: 0xe4ecf2,
  bark: 0x5a4030, rock: 0x7b7f86, log: 0x6a4e38,
  skyTop: 0x6d86a6, skyHor: 0xf2c79a, skyStormTop: 0x7d8a9c, skyStormHor: 0xbac5d1,
  fogCalm: 0xc8ccd0, fogStorm: 0xb3bfcc,
  // Hütte
  cabinWall: 0xffffff, cabinRoof: 0xffffff, cabinTrim: 0x4a3426, lampGlow: 0xffb35c, windowLit: 0xffc27a,
  // Figuren
  jacket: 0xf5b400, jacketRib: 0xb27a00, pantsDark: 0x1c2030, boot: 0x3a2618, bootSole: 0x1c1410, hairDark: 0x16100b,
  hat: 0x8c1414, glove: 0x18181c, pack: 0x22384f,
  w1Jacket: 0xb3261e, w1Hat: 0x3d4450, w1Pack: 0x4a3a22,
  w2Jacket: 0x1f8a8a, w2Hat: 0x5a2a72, w2Pants: 0x2a2f3c, w2Pack: 0x37522e,
  w3Jacket: 0x2756a6, w3Hat: 0x2f5a2a, w3Pack: 0x50301f,
  bear: 0x4a3020, bearLight: 0x7a5636, bearNose: 0x141010,
};
export const LIGHT = {
  env: 0.28,
  sunDir: [0.78, 0.30, 0.55], sun: 4.6, sunColor: 0xffa865,        // tief, von vorne (+x): Gegenlicht für die Wandergruppe
  hemi: 0.55, hemiSky: 0x9fb6d6, hemiGround: 0x6a6460,
  fill: 0.4, fillColor: 0x9db8e6, rim: 1.2, rimColor: 0xb8d2ff,
  beams: 0.16,
  // Sturm
  stormSun: 0.3, stormHemi: 1.05, stormHemiSky: 0xb9c6d8,
  // Hütte innen
  lamp: 2.2, lampColor: 0xffb066, window: 1.6, windowColor: 0x9fc0ff,
};
export const AO = { radius: 0.8, falloff: 0.6, intensity: 3.0 };
export const GRADE = { exposure: 1.0, saturation: 1.04, contrast: 1.16, vignette: 0.55,
  shadowTint: [0.86, 0.98, 1.1], highlightTint: [1.08, 0.99, 0.86],
  bloom: 0.22, bloomRadius: 0.45, bloomThreshold: 1.6 };
export const FOG = { calm: [18, 150], storm: [3.5, 34], inside: [9, 70] };

// Welt (Meter): Wanderweg entlang +x bei z=0; Hütte in einer Lichtung, Tür in der Westwand (zum Weg hin), öffnet nach innen (+x)
export const CAB = { x0: 5.5, x1: 10.5, z0: -8.6, z1: -3.8, wallH: 2.45, ridge: 1.35, doorZ: -6.2, doorW: 0.95, doorH: 1.95, winZ: -7.6 };

// Kleidung: Material-Name -> Poly-Haven-Stoff (Graustufen-Detail), Stärke, Kachel
export const CLOTH = [
  [/Muetze/i, 'knitted_fleece', 0.5, 0.06],
  [/Jacke|Pullover|Pulli|Bund|Bluse/i, 'knitted_fleece', 0.3, 0.2],
  [/Handschuhe/i, 'knitted_fleece', 0.35, 0.05],
  [/Rucksack(?!_Schnalle)/i, 'poly_wool_herringbone', 0.25, 0.12],
  [/Jeans/i, 'denim_fabric', 0.22],
  [/Hose/i, 'denim_fabric', 0.16],
  [/Schuhe|Stiefel/i, 'fabric_leather_01', 0.2],
];
