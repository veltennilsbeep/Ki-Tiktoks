// Besetzung – jede Figur genau einmal definiert (Variable 3), in allen Szenen aus derselben Spec erzeugt
export const CAST = {
  finn: { skin: 0xf2c9a0, face: 'nervous', hair: { style: 'fringe', color: 0x3b2414 },
    top: { type: 'hoodie', color: 0xffc61a }, bottom: { type: 'jeans', color: 0x2f4a7a }, shoes: { color: 0xf2f2f2, sole: 0x9a9a9a } },
  mama: { skin: 0xf0c4a0, face: 'smile', hair: { style: 'long', color: 0x8a3b1e },
    top: { type: 'flannel', color: 0x7a4fb0, inner: 0xf2f2f2 }, bottom: { type: 'slacks', color: 0x3a3a42 }, shoes: { color: 0x6b4a2e, sole: 0x2a1e14 } },
  bernd: { skin: 0xd9a273, face: 'grin', hair: { style: 'swoop', color: 0x9a9a9a },
    top: { type: 'shirt', color: 0xa8d0f0, tie: 0xc0302a }, bottom: { type: 'cargo', color: 0xc8b48a }, shoes: { color: 0x1f1f1f, sole: 0x1f1f1f } },
  komiker: { skin: 0x7a4a2a, face: 'smirk', hair: { style: 'spiky', color: 0x141414 },
    top: { type: 'tee', color: 0xf07a20, print: 'HAHA', printColor: 0xffffff }, bottom: { type: 'jogger', color: 0x222226, stripe: 0xffffff }, shoes: { color: 0xf2f2f2, sole: 0xf07a20 } },
  morgen: { skin: 0xf2d0b0, face: 'smile', hair: { style: 'curly', color: 0xe0b84a },
    top: { type: 'tee', color: 0x8ad06a, print: 'star', printColor: 0xffffff }, bottom: { type: 'shorts', color: 0x8a8a90 }, shoes: { color: 0x3a6ab0, sole: 0xf2f2f2 } },
  witz: { skin: 0xc68e62, face: 'wink', hair: { style: 'ponytail', color: 0xf06ab0 },
    top: { type: 'hoodie', color: 0x2ab8b0 }, bottom: { type: 'jeans', color: 0x7aa0d0 }, shoes: { color: 0xf2f2f2, sole: 0xf06ab0 } },
};
// Statisten (nie Gelb – Gelb gehört Finn)
const SK = [0xf2c9a0, 0xc68e62, 0x8a5a3c, 0xf0d2b4, 0xe0a878, 0x6e4630];
const HAIR = ['fringe', 'spiky', 'long', 'curly', 'ponytail', 'swoop'];
const HC = [0x2a1c16, 0x4a2c1a, 0xc0562e, 0x1d1714, 0x6a4a34, 0x9a9a9a];
const TOPS = [
  { type: 'tee', color: 0x7a5aa6, print: 'star', printColor: 0xffffff }, { type: 'shirt', color: 0xeef0f4, tie: 0x2a3a6a },
  { type: 'jacket', color: 0x6a7a5a, inner: 0xe0e0e0, kind: 'cotton' }, { type: 'tee', color: 0x3a8a6a, print: 'bolt', printColor: 0xffffff },
  { type: 'hoodie', color: 0xc03a3a }, { type: 'flannel', color: 0x3a5a7a, inner: 0xdddddd }, { type: 'jersey', color: 0x3a6ad0, trim: 0xf2f2f2, number: '4' },
  { type: 'tee', color: 0xe0702a, print: 'star', printColor: 0x2a2a2a }, { type: 'hoodie', color: 0x4a4a8a },
];
const BOTS = [{ type: 'jeans' }, { type: 'slacks', color: 0x3a3a40 }, { type: 'cargo', color: 0x6a6a50 }, { type: 'jogger', color: 0x4a4a52 }, { type: 'jeans', color: 0x2a3a5a }, { type: 'slacks', color: 0x5a4a3a }];
export function extraSpec(i) {
  return { skin: SK[(i * 5 + 1) % SK.length], face: i % 2 ? 'smile' : 'grin', hair: { style: HAIR[(i * 7 + 2) % HAIR.length], color: HC[(i * 3 + 1) % HC.length] },
    top: TOPS[(i * 4 + 1) % TOPS.length], bottom: BOTS[(i * 5 + 2) % BOTS.length], shoes: { color: [0x2a2a2a, 0x6b4a2e, 0xf2f2f2][i % 3], sole: 0xe8e0d0 } };
}
