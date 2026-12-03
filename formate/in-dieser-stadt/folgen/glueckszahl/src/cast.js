// Besetzung Glückszahl – jede Figur genau einmal definiert (Variable 3), in allen Szenen aus derselben Spec.
// Knallgrün gehört Nils (Kleeblatt-Grün): kein Statist trägt Grün.
export const CAST = {
  nils: { skin: 0xf2c9a0, face: 'nervous', hair: { style: 'fringe', color: 0x6b4423 },
    top: { type: 'hoodie', color: 0x2ecc40 }, bottom: { type: 'jeans', color: 0x2f4a7a }, shoes: { color: 0xf2f2f2, sole: 0xb0b0b0 } },
  oma: { skin: 0xf0c4a0, face: 'smile', hair: { style: 'bun', color: 0xc8c8cc }, glasses: true,
    top: { type: 'jacket', color: 0xd9a0a8, inner: 0xf6f6f6, kind: 'knit' }, bottom: { type: 'slacks', color: 0x7a7a80 }, shoes: { color: 0x6b4a2e, sole: 0x3a2a1e } },
  omaJung: { skin: 0xf0c4a0, face: 'nervous', hair: { style: 'bun', color: 0x6a4a34 }, glasses: true,
    top: { type: 'jacket', color: 0xd9a0a8, inner: 0xf6f6f6, kind: 'knit' }, bottom: { type: 'slacks', color: 0x5a5a62 }, shoes: { color: 0x6b4a2e, sole: 0x3a2a1e } },
  kevin: { skin: 0xd9a273, face: 'smirk', hair: { style: 'swoop', color: 0xe8c860 },
    top: { type: 'jacket', color: 0x6a3ab0, inner: 0xf2c43a, kind: 'cotton' }, bottom: { type: 'cargo', color: 0x26262a }, shoes: { color: 0xd8b040, sole: 0xf2f2f2 } },
  baecker: { skin: 0xf0d2b4, face: 'smile', hair: { style: 'spiky', color: 0x5a3a20 }, chef: true,
    top: { type: 'shirt', color: 0xf6f6f6, tie: 0xe8e8e8 }, bottom: { type: 'slacks', color: 0xe8e2d8 }, shoes: { color: 0xf2f2f2, sole: 0x9a9a9a } },
  ansager: { skin: 0xc68e62, face: 'grin', hair: { style: 'swoop', color: 0x1a1414 },
    top: { type: 'jacket', color: 0xd03a3a, inner: 0xffffff, kind: 'cotton' }, bottom: { type: 'slacks', color: 0x1e1e24 }, shoes: { color: 0x1a1a1a, sole: 0x1a1a1a } },
};
// Glückszahlen der Hauptfiguren
export const LUCK = { kevin: 999, oma: 1000, nils: 0, baecker: 640, ansager: 410 };
const SK = [0xf2c9a0, 0xc68e62, 0x8a5a3c, 0xf0d2b4, 0xe0a878, 0x6e4630];
const HAIR = ['fringe', 'spiky', 'long', 'curly', 'ponytail', 'swoop'];
const HC = [0x2a1c16, 0x4a2c1a, 0x8a6a3a, 0x1d1714, 0x6a4a34, 0x9a9a9a, 0xe0b84a, 0xb85a2a];
const TOPS = [
  { type: 'tee', color: 0x7a5aa6, print: 'star', printColor: 0xffffff }, { type: 'shirt', color: 0xeef0f4, tie: 0x2a3a6a },
  { type: 'jacket', color: 0x3a5a8a, inner: 0xe0e0e0, kind: 'denim' }, { type: 'tee', color: 0xe0503a, print: 'bolt', printColor: 0xffffff },
  { type: 'hoodie', color: 0x3a8ac0 }, { type: 'flannel', color: 0xa03a3a, inner: 0xdddddd }, { type: 'jersey', color: 0x3a6ad0, trim: 0xf2f2f2, number: '4' },
  { type: 'tee', color: 0xf0a030, print: 'star', printColor: 0x2a2a2a }, { type: 'hoodie', color: 0x4a4a8a }, { type: 'flannel', color: 0x3a5a7a, inner: 0x222222 },
  { type: 'hoodie', color: 0xd070a0 }, { type: 'tee', color: 0xf0e070, print: 'bolt', printColor: 0x3a3a3a }, { type: 'jacket', color: 0x8a6a4a, inner: 0xf0f0f0, kind: 'cotton' },
];
const BOTS = [{ type: 'jeans' }, { type: 'slacks', color: 0x3a3a40 }, { type: 'cargo', color: 0x6a6a50 }, { type: 'jogger', color: 0x4a4a52 }, { type: 'jeans', color: 0x2a3a5a }, { type: 'slacks', color: 0x5a4a3a }, { type: 'shorts', color: 0x3a4a6a }];
const FACES = ['smile', 'grin', 'smile', 'smirk', 'smile', 'wink'];
export function extraSpec(i) {
  return { skin: SK[(i * 5 + 1) % SK.length], face: FACES[i % FACES.length], hair: { style: HAIR[(i * 7 + 2) % HAIR.length], color: HC[(i * 3 + 1) % HC.length] },
    top: TOPS[(i * 4 + 1) % TOPS.length], bottom: BOTS[(i * 5 + 2) % BOTS.length], shoes: { color: [0x2a2a2a, 0x6b4a2e, 0xf2f2f2][i % 3], sole: 0xe8e0d0 } };
}
export const extraLuck = i => 80 + ((i * 337 + 113) % 790);
