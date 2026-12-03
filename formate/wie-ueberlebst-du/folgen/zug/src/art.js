// Art Direction – Zug (Skill stylized-low-poly). Alle Look-Konstanten zentral.
export const PAL = {
  // Zug außen
  trainRed: 0xc4152b, trainWhite: 0xe9e7e2, trainGrey: 0x5b6067, trainDark: 0x26292e, roof: 0x8d9298, under: 0x2a2c30,
  glassOut: 0x1d2a33, headlight: 0xfff1c8, coupler: 0x3a3d42,
  // Zug innen
  wallIn: 0xe4e1da, wallInLow: 0x6f7883, ceiling: 0xd9d6cf, floor: 0x5d6670, seat: 0x2f5d8f, seatAccent: 0xd23b3b, seatShell: 0x8e959d,
  pole: 0xd8dde2, poleYellow: 0xf2c200, rack: 0xb8bec5, ledStrip: 0xfff2dc, displayBg: 0x06070a, displayTxt: 0xffa424,
  doorFrame: 0x9aa1a8, doorGlass: 0x8fb3c4,
  // Führerstand
  desk: 0x30353c, deskTop: 0x1d2025, cabSeat: 0x3f5a85,
  btnRed: 0xe0262b, btnGreen: 0x2bc451, btnYellow: 0xffc400, btnBlue: 0x2a7de0, btnWhite: 0xf2f2f2, btnOrange: 0xff7a1a,
  warn: 0xff3b20, emergency: 0xe3141c,
  // Gleis & Landschaft
  rail: 0x8a8f96, railTop: 0xc5cad0, sleeper: 0xa08a74, ballast: 0x8b8378,
  ground: 0x6b6a3a, moss: 0x55643a, earth: 0x6e5a40, path: 0x8f7a58,
  grass: [0x6f8c3f, 0x5f7c38, 0x83984a, 0x958f4f], leafA: 0x557f38, leafB: 0x426a33, leafC: 0x6b8a3a, leafAutumn: 0x9a8a3a, leafBush: 0x5f8a3c,
  conifer: 0x2f5233, coniferB: 0x3b5e36, bark: 0x6a4e35, barkDark: 0x4d3a2a, deadWood: 0x8c7c66, rock: 0x8a887e,
  skyTop: 0x5f86b8, skyHor: 0xf2c79a, fog: 0xc9b49a,
  // Figuren
  jacket: 0xf5b400, jacketRib: 0xb27a00, pantsDark: 0x1b1e26, shoeWhite: 0xeeeeea, soleGrey: 0x7c7c80, hairDark: 0x16100b,
};
export const LIGHT = {
  env: 0.3,
  sunDir: [0.42, 0.33, 0.85], sun: 4.6, sunColor: 0xffb070,          // tiefe warme Abendsonne von der +z-Seite, leicht von vorne
  hemi: 0.55, hemiSky: 0x9fb6d8, hemiGround: 0x5a4a36,
  fill: 0.35, fillColor: 0x9db8e6, rim: 1.4, rimColor: 0xa8c6ff,
  inner: 0.9, innerColor: 0xffe6c4, beams: 0.16,
};
export const AO = { radius: 0.6, falloff: 0.6, intensity: 3.0 };
export const GRADE = { exposure: 1.06, saturation: 1.1, contrast: 1.16, vignette: 0.5,
  shadowTint: [0.86, 0.98, 1.08], highlightTint: [1.08, 0.99, 0.86],
  bloom: 0.25, bloomRadius: 0.5, bloomThreshold: 1.4 };
export const FOG = { color: 0xc9b49a, near: 110, far: 900 };

// Zug-Geometrie (Meter). Gleis entlang x, Zug fährt Richtung +x. Baum liegt bei x=0 quer über dem Gleis.
export const TR = { floor: 1.25, CL: 17.0, gap: 0.9, W: 2.92, innerZ: 1.36, H: 2.25, roofTop: 2.62, railY: 0.6, gauge: 1.435 };

// Kleidung: Material-Name -> Poly-Haven-Stoff (Graustufen-Detail), Stärke, Kachel
export const CLOTH = [
  [/Jacke|Pullover|Pulli|Bund/i, 'knitted_fleece', 0.35, 0.22],
  [/Jeans/i, 'denim_fabric', 0.22],
  [/Bluse|Oberteil|Hemd/i, 'cotton_jersey', 0.2],
  [/Hose/i, 'denim_fabric', 0.16],
  [/Sakko/i, 'poly_wool_herringbone', 0.25],
  [/Schuhe/i, 'fabric_leather_01', 0.15],
];
