// Besetzung „Der Tacho“ – jede Figur genau einmal definiert.
// Ich-Erzähler (Mechaniker): dunkelblauer Overall mit rotem Streifen. Chef Ralf Stein: weißer Anzug, Gold, Sonnenbräune, blond zurückgegelt.
export const CAST = {
  ich: { skin: 0xf0c8a0, face: 'grim', hair: { style: 'spiky', color: 0x2a1c16 },
    top: { type: 'overall', color: 0x2e4a7e, accent: 0xd8402f, patch: 'STEIN' }, bottom: { type: 'cargo', color: 0x2e4a7e }, shoes: { color: 0x1e1e22, sole: 0x3a3a3e } },
  ralf: { skin: 0xd9a273, face: 'grin', hair: { style: 'slick', color: 0xd8b25a },
    top: { type: 'suit', color: 0xf0ece2, shirt: 0x1c1c22, pocket: 0xe8c060 }, bottom: { type: 'slacks', color: 0xf0ece2 }, shoes: { color: 0x8a5a2a, dress: true } },
  oma: { skin: 0xf2d4bc, face: 'smile', hair: { style: 'curly', color: 0xd4d4d8 }, glasses: true,
    top: { type: 'sweater', color: 0x8a4a6a, shirt: 0xf4efe6 }, bottom: { type: 'slacks', color: 0x5a5a62 }, shoes: { color: 0x4a3a2e, dress: true } },
  vater: { skin: 0xc68e62, face: 'grin', hair: { style: 'fringe', color: 0x2a1c16 },
    top: { type: 'jacket', color: 0x3a5a8a, inner: 0xf2f2f2, kind: 'denim' }, bottom: { type: 'jeans', color: 0x2e3440 }, shoes: { color: 0xf2f2f2, sole: 0xe0e0e0 } },
  mutter: { skin: 0xf0c4a0, face: 'smile', hair: { style: 'ponytail', color: 0x6a4a34 },
    top: { type: 'tee', color: 0xe8a63a, print: 'star', printColor: 0xffffff }, bottom: { type: 'jeans' }, shoes: { color: 0xf2f2f2, sole: 0xe8e0d0 } },
  kind: { skin: 0xd8a47a, face: 'grin', hair: { style: 'messy', color: 0x3a2618 },
    top: { type: 'tee', color: 0x3aa86a, print: 'bolt', printColor: 0xffe040 }, bottom: { type: 'shorts', color: 0x2e3a5a }, shoes: { color: 0xe84a3a, sole: 0xffffff } },
  reporterin: { skin: 0xf2cfae, face: 'smile', hair: { style: 'ponytail', color: 0xb85a2a },
    top: { type: 'suit', color: 0x2e4a5e, shirt: 0xf4f4f4 }, bottom: { type: 'slacks', color: 0x2a2c34 }, shoes: { color: 0x1a1a1a, dress: true } },
  fotograf: { skin: 0x8a5a3c, face: 'smile', hair: { style: 'bun', color: 0x1d1714 },
    top: { type: 'jacket', color: 0x5a5e3a, inner: 0x2a2a2a, kind: 'cotton' }, bottom: { type: 'cargo', color: 0x3a3a3e }, shoes: { color: 0x2a2a2a, sole: 0x3a3a3a } },
};
const SK = [0xf2c9a0, 0xc68e62, 0x8a5a3c, 0xf0d2b4, 0xe0a878, 0x6e4630];
const HAIR = ['messy', 'long', 'curly', 'ponytail', 'slick', 'bun', 'fringe', 'swoop'];
const HC = [0x2a1c16, 0x4a2c1a, 0x8a6a3a, 0x1d1714, 0x6a4a34, 0x9a9a9a, 0xe0b84a, 0xb85a2a];
// Gäste der Neueröffnung: schick-leger (Sakko, Hemd, Pulli), keine Weiß-/Navy-Hauptfarben
const GAST = [
  { type: 'jacket', color: 0x6a5a48, inner: 0xf6eee0, kind: 'cotton' }, { type: 'shirt', color: 0xdce8f4, tie: 0x2a3a6a }, { type: 'sweater', color: 0x4a6a5a, shirt: 0xf2f2f2 },
  { type: 'flannel', color: 0x8a3a3a, inner: 0x222222 }, { type: 'jacket', color: 0x3a3a40, inner: 0xe8e8e8, kind: 'cotton' }, { type: 'tee', color: 0xf0a030, print: 'star', printColor: 0x2a2a2a },
  { type: 'sweater', color: 0xb98d5e, shirt: 0xf6f6f2 }, { type: 'hoodie', color: 0x6a5aa6 }, { type: 'shirt', color: 0xf6eee0, tie: 0x3a6a4a }, { type: 'jacket', color: 0x8a6a8a, inner: 0xf0f0f0, kind: 'cotton' },
];
const FACES = ['smile', 'grin', 'smile', 'smirk', 'smile', 'wink'];
export function guestSpec(i) {
  return { skin: SK[(i * 5 + 1) % SK.length], face: FACES[i % FACES.length], hair: { style: HAIR[(i * 3 + 2) % HAIR.length], color: HC[(i * 3 + 1) % HC.length] },
    top: GAST[(i * 3 + 1) % GAST.length], bottom: [{ type: 'jeans' }, { type: 'slacks', color: 0x3a3a40 }, { type: 'jeans', color: 0x2a3a5a }, { type: 'slacks', color: 0x4a4036 }][i % 4],
    shoes: [{ color: 0x2a2a2a, sole: 0xe8e0d0 }, { color: 0x3a2a1e, dress: true }, { color: 0xf2f2f2, sole: 0xe8e8e8 }][i % 3] };
}
// Kollegen in der Werkstatt: graue Overalls
export function colleagueSpec(i) {
  return { skin: SK[(i * 2 + 3) % SK.length], face: ['smile', 'nervous', 'scared'][i % 3], hair: { style: ['fringe', 'swoop', 'curly'][i % 3], color: HC[(i * 5 + 2) % HC.length] },
    top: { type: 'overall', color: 0x5a5e66, accent: 0xd8402f, patch: 'STEIN' }, bottom: { type: 'cargo', color: 0x5a5e66 }, shoes: { color: 0x1e1e22, sole: 0x3a3a3e } };
}
