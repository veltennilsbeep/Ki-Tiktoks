// Besetzung Fünf-Sekunden – jede Figur genau einmal definiert (Variable 3), in allen Szenen aus derselben Spec.
// Orange gehört Tim, Rot gehört Mats' Mütze: kein Statist trägt Orange oder Rot.
export const CAST = {
  tim: { skin: 0xf2c9a0, face: 'smile', hair: { style: 'fringe', color: 0x5a3a20 },
    top: { type: 'hoodie', color: 0xff8a10 }, bottom: { type: 'jeans', color: 0x2f4a7a }, shoes: { color: 0xf2f2f2, sole: 0x9a9a9a } },
  mats: { skin: 0xd9a273, face: 'smile', hair: { style: 'curly', color: 0x161214 }, beanie: 0xe0242a,
    top: { type: 'jacket', color: 0x24345e, inner: 0xe8e8e8, kind: 'cotton' }, bottom: { type: 'cargo', color: 0x6a6e74 }, shoes: { color: 0x2a2a2a, sole: 0xe8e8e8 } },
  // Hausmeister (Riese, Skalierung 2,5): grauer Kittel, Gummistiefel dunkelgrün, Gesicht 'blank'
  hm: { skin: 0xc8c4bc, face: 'blank', hair: { style: 'swoop', color: 0x8a8a8a },
    top: { type: 'jacket', color: 0x6e7278, inner: 0x5a5e64, kind: 'cotton' }, bottom: { type: 'slacks', color: 0x5e6268 }, shoes: { color: 0x2f5a3a, sole: 0x1e3a26 } },
  baecker: { skin: 0xf0d2b4, face: 'smile', hair: { style: 'spiky', color: 0x4a2c1a }, chef: true,
    top: { type: 'shirt', color: 0xf6f6f6, tie: 0xe8e8e8 }, bottom: { type: 'slacks', color: 0xe8e2d8 }, shoes: { color: 0xf2f2f2, sole: 0x9a9a9a } },
  kunde: { skin: 0xc68e62, face: 'smile', hair: { style: 'long', color: 0x2a1c16 },
    top: { type: 'tee', color: 0x7a5aa6, print: 'star', printColor: 0xffffff }, bottom: { type: 'jeans', color: 0x3a5a8a }, shoes: { color: 0x6b4a2e, sole: 0x2a1e14 } },
  torwart: { skin: 0xf2c9a0, face: 'grin', hair: { style: 'long', color: 0xe0c060 },
    top: { type: 'jersey', color: 0x5ef03a, trim: 0x1a1a1a, number: '1' }, bottom: { type: 'shorts', color: 0x1a1a1a, stripe: 0x5ef03a }, shoes: { color: 0x1a1a1a, sole: 0x5ef03a } },
  schuetze: { skin: 0x8a5a3c, face: 'smirk', hair: { style: 'spiky', color: 0x1d1714 },
    top: { type: 'jersey', color: 0x3a6ad0, trim: 0xf2f2f2, number: '9' }, bottom: { type: 'shorts', color: 0xf2f2f2, stripe: 0x3a6ad0 }, shoes: { color: 0xf2f2f2, sole: 0x3a6ad0 } },
};
const SK = [0xf2c9a0, 0xc68e62, 0x8a5a3c, 0xf0d2b4, 0xe0a878, 0x6e4630];
const HAIR = ['fringe', 'spiky', 'long', 'curly', 'ponytail', 'swoop'];
const HC = [0x2a1c16, 0x4a2c1a, 0x8a6a3a, 0x1d1714, 0x6a4a34, 0x9a9a9a, 0xe0b84a];
const TOPS = [
  { type: 'tee', color: 0x7a5aa6, print: 'star', printColor: 0xffffff }, { type: 'shirt', color: 0xeef0f4, tie: 0x2a3a6a },
  { type: 'jacket', color: 0x6a7a5a, inner: 0xe0e0e0, kind: 'cotton' }, { type: 'tee', color: 0x3a8a6a, print: 'bolt', printColor: 0xffffff },
  { type: 'hoodie', color: 0x3a8ac0 }, { type: 'flannel', color: 0x3a5a7a, inner: 0xdddddd }, { type: 'jersey', color: 0x3a6ad0, trim: 0xf2f2f2, number: '4' },
  { type: 'tee', color: 0x30b0a0, print: 'star', printColor: 0x2a2a2a }, { type: 'hoodie', color: 0x4a4a8a }, { type: 'flannel', color: 0x4a7a3a, inner: 0x222222 },
  { type: 'hoodie', color: 0xa070c0 }, { type: 'tee', color: 0xf0e070, print: 'bolt', printColor: 0x3a3a3a },
];
const BOTS = [{ type: 'jeans' }, { type: 'slacks', color: 0x3a3a40 }, { type: 'cargo', color: 0x6a6a50 }, { type: 'jogger', color: 0x4a4a52 }, { type: 'jeans', color: 0x2a3a5a }, { type: 'slacks', color: 0x5a4a3a }, { type: 'shorts', color: 0x3a4a6a }];
const FACES = ['smile', 'nervous', 'smile', 'grin', 'nervous', 'smirk'];
export function extraSpec(i) {
  return { skin: SK[(i * 5 + 1) % SK.length], face: FACES[i % FACES.length], hair: { style: HAIR[(i * 7 + 2) % HAIR.length], color: HC[(i * 3 + 1) % HC.length] },
    top: TOPS[(i * 4 + 1) % TOPS.length], bottom: BOTS[(i * 5 + 2) % BOTS.length], shoes: { color: [0x2a2a2a, 0x6b4a2e, 0xf2f2f2][i % 3], sole: 0xe8e0d0 } };
}
