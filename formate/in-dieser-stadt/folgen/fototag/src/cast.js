// Besetzung Fototag – jede Figur genau einmal definiert (Variable 3), in allen Szenen aus derselben Spec erzeugt
// Türkis gehört Ben (auffälligste Farbe im Bild); kein Statist trägt Türkis.
export const CAST = {
  ben: { skin: 0xf2c9a0, face: 'nervous', hair: { style: 'fringe', color: 0x8a6a3a },
    top: { type: 'hoodie', color: 0x18c8d0 }, bottom: { type: 'jeans', color: 0x2f4a7a }, shoes: { color: 0xf2f2f2, sole: 0x9a9a9a } },
  mama: { skin: 0xf0c4a0, face: 'smile', hair: { style: 'ponytail', color: 0x7a5230 },
    top: { type: 'jacket', color: 0x2f5a3e, inner: 0xf2ead8, kind: 'cotton' }, bottom: { type: 'slacks', color: 0x4a4a52 }, shoes: { color: 0x6b4a2e, sole: 0x2a1e14 } },
  // junge Mama 1996 (Rückblende): gleiche Frisur, Neunziger-Kleidung
  mamaYoung: { skin: 0xf0c4a0, face: 'blink', hair: { style: 'ponytail', color: 0x7a5230 },
    top: { type: 'tee', color: 0xf2a0b8, print: 'star', printColor: 0xffffff }, bottom: { type: 'jeans', color: 0x5a7ab0 }, shoes: { color: 0xf2f2f2, sole: 0xd04a8a } },
  klick: { skin: 0xf4e6dc, face: 'creepysmile', hair: { style: 'swoop', color: 0x0e0e10 },
    top: { type: 'jacket', color: 0x1a1a1e, inner: 0xf4f4f4, kind: 'cotton', bow: 0xc0202a }, bottom: { type: 'slacks', color: 0x141418 }, shoes: { color: 0x0a0a0a, sole: 0x0a0a0a } },
  emil: { skin: 0xd9a273, face: 'grim', hair: { style: 'curly', color: 0x9a3a1e },
    top: { type: 'tee', color: 0xffd23a, print: 'star', printColor: 0xffffff }, bottom: { type: 'shorts', color: 0x2f5ab0, stripe: 0xffffff }, shoes: { color: 0xd8402f, sole: 0xf2f2f2 } },
  anni: { skin: 0xf2d0b0, face: 'smile', hair: { style: 'ponytail', color: 0x161214 },
    top: { type: 'jersey', color: 0x7a3ab0, trim: 0x30d0c0, number: '96' }, bottom: { type: 'jogger', color: 0xf06ab0, stripe: 0xffffff }, shoes: { color: 0xf2f2f2, sole: 0x7a3ab0 } },
  oma: { skin: 0xf2d6c0, face: 'grim', hair: { style: 'long', color: 0xc8c8cc },
    top: { type: 'flannel', color: 0xb03030, inner: 0xf2f2f2 }, bottom: { type: 'slacks', color: 0x5a4a4a }, shoes: { color: 0x3a2a20, sole: 0x2a1e14 } },
  eismann: { skin: 0xc68e62, face: 'grim', hair: { style: 'spiky', color: 0x4a2c1a },
    top: { type: 'shirt', color: 0xf4f4f4, tie: 0xe07aa0 }, bottom: { type: 'slacks', color: 0xe8e0d0 }, shoes: { color: 0xf2f2f2, sole: 0x9a9a9a } },
};
// Statisten (nie Türkis – Türkis gehört Ben)
const SK = [0xf2c9a0, 0xc68e62, 0x8a5a3c, 0xf0d2b4, 0xe0a878, 0x6e4630];
const HAIR = ['fringe', 'spiky', 'long', 'curly', 'ponytail', 'swoop'];
const HC = [0x2a1c16, 0x4a2c1a, 0xc0562e, 0x1d1714, 0x6a4a34, 0x9a9a9a, 0xe0b84a];
const TOPS = [
  { type: 'tee', color: 0x7a5aa6, print: 'star', printColor: 0xffffff }, { type: 'shirt', color: 0xeef0f4, tie: 0x2a3a6a },
  { type: 'jacket', color: 0x6a7a5a, inner: 0xe0e0e0, kind: 'cotton' }, { type: 'tee', color: 0x3a8a6a, print: 'bolt', printColor: 0xffffff },
  { type: 'hoodie', color: 0xc03a3a }, { type: 'flannel', color: 0x3a5a7a, inner: 0xdddddd }, { type: 'jersey', color: 0x3a6ad0, trim: 0xf2f2f2, number: '4' },
  { type: 'tee', color: 0xe0702a, print: 'star', printColor: 0x2a2a2a }, { type: 'hoodie', color: 0x4a4a8a }, { type: 'flannel', color: 0x8a6a2a, inner: 0x222222 },
  { type: 'hoodie', color: 0xa03a6a }, { type: 'jersey', color: 0xd04a2a, trim: 0xffffff, number: '9' },
];
const BOTS = [{ type: 'jeans' }, { type: 'slacks', color: 0x3a3a40 }, { type: 'cargo', color: 0x6a6a50 }, { type: 'jogger', color: 0x4a4a52 }, { type: 'jeans', color: 0x2a3a5a }, { type: 'slacks', color: 0x5a4a3a }, { type: 'shorts', color: 0x3a4a6a }];
export function extraSpec(i) {
  return { skin: SK[(i * 5 + 1) % SK.length], face: 'grim', hair: { style: HAIR[(i * 7 + 2) % HAIR.length], color: HC[(i * 3 + 1) % HC.length] },
    top: TOPS[(i * 4 + 1) % TOPS.length], bottom: BOTS[(i * 5 + 2) % BOTS.length], shoes: { color: [0x2a2a2a, 0x6b4a2e, 0xf2f2f2][i % 3], sole: 0xe8e0d0 } };
}
