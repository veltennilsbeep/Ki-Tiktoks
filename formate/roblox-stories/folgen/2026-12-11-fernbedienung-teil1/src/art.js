// Look „Die Fernbedienung“: Roblox-Figuren, cinematisches Licht (goldene Stunde durch Fenster), sauberes Grading.
// key: [Farbe, Stärke], keyDir: Richtung zur Sonne, hemi: [Himmel, Boden, Stärke], sky: [oben, Horizont, Sonne]
export const MODES = {
  hall: { key: [0xffa862, 10.5], keyDir: [1, 0.3, 0.22], hemi: [0xffe0cc, 0x8a6a54, 0.32], ao: 2.8, rim: [0xa8b8ff, 0.5], rimDir: [-1, 0.4, 0.3], env: 0.35,
    sky: [0x34569c, 0xffa86a, 0xffd49a], exposure: 1.0, vignette: 0.22, bloom: 0.26, contrast: 1.08, saturation: 1.1, warm: 0.03 },
  day: { key: [0xffcf96, 5.4], keyDir: [0.85, 0.4, -1], hemi: [0xdde8ff, 0xd8bc9c, 0.42], ao: 2.8, rim: [0xffc890, 2.6], rimDir: [0.35, 0.3, -1], env: 0.45,
    sky: [0x3f86d8, 0xffe0bc, 0xfff0d0], exposure: 1.0, vignette: 0.18, bloom: 0.22, contrast: 1.06, saturation: 1.1, warm: 0.025 },
  night: { ao: 2.2, key: [0x8090d0, 0.45], keyDir: [-0.4, 0.6, -1], hemi: [0x3a4a80, 0x101018, 0.32], rim: [0x8aa0e0, 0.3], rimDir: [0.2, 0.4, -1], env: 0.15,
    sky: [0x060a1c, 0x2a3466, 0x000000], exposure: 1.0, vignette: 0.26, bloom: 0.32, contrast: 1.08, saturation: 1.05, warm: 0.0 },
};
export const GRADE = { exposure: 1.0, contrast: 1.06, saturation: 1.1, vignette: 0.18, bloom: 0.2, warm: 0.02 };
