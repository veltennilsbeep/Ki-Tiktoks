// Besetzung – jede Figur genau einmal definiert, in allen Szenen aus derselben Spec erzeugt
export const CAST = {
  // Erzähler: dunkelblauer Kapuzenpullover, helle Hose, kleine Umhängetasche (Frisur/Haarfarbe = Annahme)
  held: { skin: 0xf2c9a0, face: 'smile', hair: { style: 'fringe', color: 0x3a2416 },
    top: { type: 'hoodie', color: 0x1f3f8f }, bottom: { type: 'cargo', color: 0xd8cdb4 },
    shoes: { color: 0xf2f2f2, sole: 0x1f3f8f }, bag: { color: 0x8a5a34, strap: 0x5a3a22 } },
  // Nia: rotbrauner Pferdeschwanz, senfgelbes Karohemd über dunklem Shirt, Jeans (von Ian gewählt)
  nia: { skin: 0xe8b48c, face: 'nervous', hair: { style: 'ponytail', color: 0x9a4426 },
    top: { type: 'flannel', color: 0xb8902e, inner: 0x2a2a30 }, bottom: { type: 'jeans', color: 0x3b5b8c },
    shoes: { color: 0x6b4a2e, sole: 0xf0e8d8 } },
};
// Statisten (Bauernstadt + Springer-Stadt)
const SK = [0xf2c9a0, 0xc68e62, 0x8a5a3c, 0xf0d2b4, 0xe0a878, 0x6e4630];
const HAIR = ['fringe', 'spiky', 'long', 'curly', 'ponytail', 'swoop'];
const HC = [0x2a1c16, 0x4a2c1a, 0xc0562e, 0x1d1714, 0xe8c25a, 0x6a4a34];
const TOPS = [
  { type: 'tee', color: 0x7a5aa6, print: 'star', printColor: 0xffffff }, { type: 'shirt', color: 0xeef0f4, tie: 0x2a3a6a },
  { type: 'jacket', color: 0x6a7a5a, inner: 0xe0e0e0, kind: 'cotton' }, { type: 'tee', color: 0x3a8a6a, print: 'bolt', printColor: 0xffe0a0 },
  { type: 'hoodie', color: 0x8a3a3a }, { type: 'flannel', color: 0x3a5a7a, inner: 0xdddddd }, { type: 'jersey', color: 0x5a5a62, trim: 0xf2f2f2, number: '4' },
  { type: 'tee', color: 0xd8a040, print: 'star', printColor: 0x8a2a2a },
];
const BOTS = [{ type: 'jeans' }, { type: 'slacks', color: 0x3a3a40 }, { type: 'cargo', color: 0x6a6a50 }, { type: 'jogger', color: 0x4a4a52 }, { type: 'jeans', color: 0x2a3a5a }, { type: 'slacks', color: 0x5a4a3a }];
export function extraSpec(i) {
  return { skin: SK[(i * 5 + 1) % SK.length], face: 'smile', hair: { style: HAIR[(i * 7 + 2) % HAIR.length], color: HC[(i * 3 + 1) % HC.length] },
    top: TOPS[(i * 3) % TOPS.length], bottom: BOTS[(i * 5 + 2) % BOTS.length], shoes: { color: [0x2a2a2a, 0x6b4a2e, 0xf2f2f2][i % 3], sole: 0xe8e0d0 } };
}
