// Besetzung Haustier – jede Figur genau einmal definiert (Variable 3), in allen Szenen aus derselben Spec.
// Knallblau (0x1f6bff) gehört Leo: kein Statist trägt dieses Blau.
export const BLUE = 0x1f6bff, LILA = 0x9a4ad8;
export const CAST = {
  leo: { skin: 0xf2c9a0, face: 'nervous', hair: { style: 'fringe', color: 0x8a5a30 },
    top: { type: 'hoodie', color: BLUE }, bottom: { type: 'jeans', color: 0x6a6e78 }, shoes: { color: 0xf2f2f2, sole: 0xb0b0b0 } },
  mila: { skin: 0xf4cfa8, face: 'smile', hair: { style: 'ponytail', color: 0xc8703a, tie: LILA },
    top: { type: 'tee', color: LILA, print: 'star', printColor: 0xffe14a }, bottom: { type: 'shorts', color: 0x4a6a9a }, shoes: { color: 0xf08ab8, sole: 0xffffff } },
  mama: { skin: 0xf0c4a0, face: 'smile', hair: { style: 'long', color: 0x6a4428 },
    top: { type: 'flannel', color: 0x3a8a4a, inner: 0xf6f6f6 }, bottom: { type: 'slacks', color: 0x6a6a72 }, shoes: { color: 0x6b4a2e, sole: 0x3a2a1e } },
  papa: { skin: 0xf0c8a4, face: 'smile', hair: { style: 'swoop', color: 0x3a2618 }, beard: 0x3a2618,
    top: { type: 'shirt', color: 0x9cc8ec, tie: 0x2a4a7a }, bottom: { type: 'cargo', color: 0xc8b48a }, shoes: { color: 0x3a2a20, sole: 0x2a1a14 } },
  haendler: { skin: 0xe8b890, face: 'grim', hair: { style: 'spiky', color: 0x9a9a9a }, goggles: true, apron: 0x3a7a4a,
    top: { type: 'shirt', color: 0xf4f4f4, tie: 0xd8d8d8 }, bottom: { type: 'slacks', color: 0x4a4a52 }, shoes: { color: 0x2a2a2a, sole: 0x2a2a2a } },
  kunde: { skin: 0xc68e62, face: 'nervous', hair: { style: 'curly', color: 0x2a1c16 },
    top: { type: 'jacket', color: 0xc8643a, inner: 0xf0f0f0, kind: 'cotton' }, bottom: { type: 'jeans', color: 0x2a3a5a }, shoes: { color: 0x6b4a2e, sole: 0xe8e0d0 } },
  braut: { skin: 0xf4d2b4, face: 'smile', hair: { style: 'bun', color: 0xe0b84a }, veil: true, dress: 0xfbf8f2,
    top: { type: 'tee', color: 0xfbf8f2, print: ' ', printColor: 0xfbf8f2 }, bottom: { type: 'slacks', color: 0xfbf8f2 }, shoes: { color: 0xf4f0e8, sole: 0xe8e0d0 } },
  braeutigam: { skin: 0xd9a273, face: 'smile', hair: { style: 'swoop', color: 0x1d1714 },
    top: { type: 'jacket', color: 0x1e1e24, inner: 0xffffff, kind: 'cotton', bow: 0x1a1a1a }, bottom: { type: 'slacks', color: 0x1e1e24 }, shoes: { color: 0x101010, sole: 0x101010 } },
  dackelmann: { skin: 0xf0d2b4, face: 'smile', hair: { style: 'swoop', color: 0x9a9a9a },
    top: { type: 'jacket', color: 0x8a6a4a, inner: 0xf2e040, kind: 'cotton' }, bottom: { type: 'slacks', color: 0x4a4038 }, shoes: { color: 0x3a2a20, sole: 0x2a1a14 } },
  losmann: { skin: 0xe0a878, face: 'grim', hair: { style: 'curly', color: 0x1a1414 }, flatcap: 0x5a4a3a,
    top: { type: 'flannel', color: 0xc83a3a, inner: 0xeeeeee }, bottom: { type: 'jeans', color: 0x2a3a5a }, shoes: { color: 0x2a2a2a, sole: 0x2a2a2a } },
  kassierer: { skin: 0xd8c0a8, face: 'smirk', hair: { style: 'swoop', color: 0xb0b0b0 },
    top: { type: 'jacket', color: 0x2a1a3a, inner: 0x6a1a2a, kind: 'cotton' }, bottom: { type: 'slacks', color: 0x1e1e24 }, shoes: { color: 0x101010, sole: 0x101010 } },
};
// Tierfarben: Halsband = Kleidungsfarbe der Person
export const PETS = {
  leo: { fur: 0xe0a84a, belly: 0xf2cf88, collar: BLUE },
  bello: { fur: 0xe0a84a, belly: 0xf2cf88, collar: 0xd8342a },
  mila: { fur: 0xead0a4, collar: LILA },
  mama: { fur: 0x9a9aa2, collar: 0x3a8a4a },
  papa: { color: 0xf08a2a, collar: 0x9cc8ec },
  dackel: { fur: 0x8a4a22, belly: 0xa8643a, collar: 0xf2e040, long: true },
};
const SK = [0xf2c9a0, 0xc68e62, 0x8a5a3c, 0xf0d2b4, 0xe0a878, 0x6e4630];
const HAIR = ['fringe', 'spiky', 'long', 'curly', 'ponytail', 'swoop', 'bun'];
const HC = [0x2a1c16, 0x4a2c1a, 0x8a6a3a, 0x1d1714, 0x6a4a34, 0x9a9a9a, 0xe0b84a, 0xb85a2a];
// Statisten: nie Knallblau
const TOPS = [
  { type: 'tee', color: 0xe8443a, print: 'star', printColor: 0xffffff }, { type: 'shirt', color: 0xeef0f4, tie: 0x8a2a3a },
  { type: 'jacket', color: 0x8a5a3a, inner: 0xe0e0e0, kind: 'cotton' }, { type: 'tee', color: 0xf0a030, print: 'bolt', printColor: 0xffffff },
  { type: 'hoodie', color: 0xd070a0 }, { type: 'flannel', color: 0xa03a3a, inner: 0xdddddd }, { type: 'jersey', color: 0x2ab08a, trim: 0xf2f2f2, number: '9' },
  { type: 'tee', color: 0xf0e070, print: 'star', printColor: 0x2a2a2a }, { type: 'hoodie', color: 0x6a4a8a }, { type: 'flannel', color: 0x7a6a3a, inner: 0x222222 },
  { type: 'hoodie', color: 0xe86a3a }, { type: 'tee', color: 0x5ab0a0, print: 'bolt', printColor: 0xffffff }, { type: 'jacket', color: 0x5a6a4a, inner: 0xf0f0f0, kind: 'cotton' },
];
const BOTS = [{ type: 'jeans' }, { type: 'slacks', color: 0x3a3a40 }, { type: 'cargo', color: 0x6a6a50 }, { type: 'jogger', color: 0x4a4a52 }, { type: 'jeans', color: 0x2a3a5a }, { type: 'slacks', color: 0x5a4a3a }, { type: 'shorts', color: 0x5a4a3a }];
const FACES = ['smile', 'grin', 'smile', 'smirk', 'smile', 'wink'];
export function extraSpec(i) {
  return { skin: SK[(i * 5 + 1) % SK.length], face: FACES[i % FACES.length], hair: { style: HAIR[(i * 3 + 2) % HAIR.length], color: HC[(i * 3 + 1) % HC.length] },
    top: TOPS[(i * 4 + 1) % TOPS.length], bottom: BOTS[(i * 5 + 2) % BOTS.length], shoes: { color: [0x2a2a2a, 0x6b4a2e, 0xf2f2f2][i % 3], sole: 0xe8e0d0 } };
}
