// Look „Der Tacho“: Roblox-Figuren, cinematisches Licht. Showroom: Nachmittagssonne durch die Glasfront (Gegenlicht),
// Werkstatt: kühle Röhren + warmes Licht durchs offene Tor, Autobahn: heller, leicht bedeckter Tag.
// key: [Farbe, Stärke], keyDir: Richtung zur Sonne, hemi: [Himmel, Boden, Stärke], sky: [oben, Horizont, Sonne]
export const MODES = {
  show: { key: [0xffe0bc, 4.6], keyDir: [0.45, 0.42, 1], hemi: [0xe8eeff, 0xcab89c, 0.5], ao: 2.6, rim: [0xffdcb4, 1.6], rimDir: [0.3, 0.35, 1], env: 0.5,
    sky: [0x3f86d8, 0xffe2c0, 0xfff0d0], exposure: 0.9, vignette: 0.2, bloom: 0.2, contrast: 1.09, saturation: 1.1, warm: 0.03 },
  shop: { key: [0xffd8a8, 3.6], keyDir: [0.25, 0.4, 1], hemi: [0xdfe8f6, 0x8a8478, 0.42], ao: 2.8, rim: [0xffc890, 2.0], rimDir: [0.2, 0.3, 1], env: 0.35,
    sky: [0x4a8ad8, 0xf0e4d0, 0xfff0d0], exposure: 1.0, vignette: 0.2, bloom: 0.22, contrast: 1.08, saturation: 1.05, warm: 0.02 },
  hw: { key: [0xfff0dc, 3.6], keyDir: [-0.5, 0.55, -0.7], hemi: [0xdce4f0, 0x6a7a4a, 0.75], ao: 2.2, rim: [0xe0e8ff, 1.2], rimDir: [-0.3, 0.4, -1], env: 0.5,
    sky: [0x6a8cb8, 0xdde4ec, 0xfff6e8], exposure: 1.0, vignette: 0.2, bloom: 0.18, contrast: 1.06, saturation: 1.0, warm: 0.0 },
};
export const GRADE = { exposure: 1.0, contrast: 1.06, saturation: 1.1, vignette: 0.18, bloom: 0.2, warm: 0.02 };
