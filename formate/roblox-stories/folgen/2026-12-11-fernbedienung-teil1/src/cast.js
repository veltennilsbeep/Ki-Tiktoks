// Besetzung „Die Fernbedienung“ – jede Figur genau einmal definiert.
// Signalfarbe Petrol gehört dem Ich-Erzähler (Jonas). Der Chef trägt Weinrot (Antipathie-Farbe).
export const CAST = {
  // Jonas zur Jahresfeier: petrolblauer Anzug, weißes Hemd, dunkle Krawatte, verwuschelte Haare
  ich: { skin: 0xf2c9a0, face: 'grim', hair: { style: 'messy', color: 0x5a3620 },
    top: { type: 'suit', color: 0x1d6f8f, shirt: 0xffffff, tie: 0x1a2238 }, bottom: { type: 'slacks', color: 0x1d6f8f }, shoes: { color: 0x3a2416, dress: true } },
  // Jonas im Büro: Hoodie in seiner Farbe
  ichBuero: { skin: 0xf2c9a0, face: 'smile', hair: { style: 'messy', color: 0x5a3620 },
    top: { type: 'sweater', color: 0xb98d5e, shirt: 0xf6f6f2 }, bottom: { type: 'slacks', color: 0x3a3c44 }, shoes: { color: 0x5a3820, dress: true } },
  // Chef Markus Krämer: weinroter Anzug, schwarzes Hemd ohne Krawatte, goldenes Einstecktuch, zurückgegelt mit Geheimratsecken
  chef: { skin: 0xf0d2b4, face: 'smirk', hair: { style: 'slick', color: 0xb4b4ba }, glasses: true,
    top: { type: 'suit', color: 0x6e1a28, shirt: 0x1c1c22, pocket: 0xe8c060 }, bottom: { type: 'slacks', color: 0x6e1a28 }, shoes: { color: 0x141414, dress: true } },
  bm: { skin: 0xc68e62, face: 'smile', hair: { style: 'slick', color: 0x3a3a3e }, chain: true,
    top: { type: 'suit', color: 0x2e323c, shirt: 0xeef0f4, tie: 0x2a5a9a }, bottom: { type: 'slacks', color: 0x2e323c }, shoes: { color: 0x141414, dress: true } },
  stadt: { skin: 0xf0c4a0, face: 'smile', hair: { style: 'ponytail', color: 0x8a6a3a },
    top: { type: 'suit', color: 0x4a5a6e, shirt: 0xf4f4f4 }, bottom: { type: 'slacks', color: 0x4a5a6e }, shoes: { color: 0x2a2a2a, dress: true } },
};
const SK = [0xf2c9a0, 0xc68e62, 0x8a5a3c, 0xf0d2b4, 0xe0a878, 0x6e4630];
const HAIR = ['messy', 'long', 'curly', 'ponytail', 'slick', 'bun', 'fringe'];
const HC = [0x2a1c16, 0x4a2c1a, 0x8a6a3a, 0x1d1714, 0x6a4a34, 0x9a9a9a, 0xe0b84a, 0xb85a2a];
// Gäste der Jahresfeier: festlich (Sakkos, Hemden), keine Petrol- oder Weinrot-Töne
const FEST = [
  { type: 'suit', color: 0x2a3350, shirt: 0xffffff, tie: 0x8a2a3a }, { type: 'suit', color: 0x3a3a40, shirt: 0xdce8f4, tie: 0x2a3a6a },
  { type: 'suit', color: 0x1e1e24, shirt: 0xffffff, tie: 0x1a1a1a }, { type: 'suit', color: 0x6a5a48, shirt: 0xf6eee0 },
  { type: 'jacket', color: 0x2a3350, inner: 0xffffff, kind: 'cotton' }, { type: 'shirt', color: 0xeef0f4, tie: 0x2a3a6a },
  { type: 'jacket', color: 0x5a5e66, inner: 0xe8e8e8, kind: 'cotton' }, { type: 'shirt', color: 0xdce8f4, tie: 0x8a6a2a },
  { type: 'jacket', color: 0x1e1e24, inner: 0xffffff, kind: 'cotton', bow: 0x1a1a1a }, { type: 'shirt', color: 0xf6eee0, tie: 0x3a6a4a },
  { type: 'jacket', color: 0x6a5a8a, inner: 0xf0f0f0, kind: 'cotton' }, { type: 'jacket', color: 0xc8b89a, inner: 0xffffff, kind: 'cotton' },
];
// Kollegen im Büro: Alltagskleidung
const BUERO = [
  { type: 'flannel', color: 0x3a5a7a, inner: 0x222222 }, { type: 'tee', color: 0xf0a030, print: 'star', printColor: 0x2a2a2a },
  { type: 'shirt', color: 0xdce8f4, tie: 0x3a3a50 }, { type: 'hoodie', color: 0x4a4a8a }, { type: 'jacket', color: 0x3a5a8a, inner: 0xe0e0e0, kind: 'denim' },
  { type: 'tee', color: 0x7a5aa6, print: 'star', printColor: 0xffffff }, { type: 'hoodie', color: 0xd8b040 },
];
const FACES = ['smile', 'grin', 'smile', 'smirk', 'smile', 'wink'];
export function guestSpec(i) {
  return { skin: SK[(i * 5 + 1) % SK.length], face: FACES[i % FACES.length], hair: { style: HAIR[(i * 3 + 2) % HAIR.length], color: HC[(i * 3 + 1) % HC.length] },
    top: FEST[(i * 3 + 1) % FEST.length], bottom: { type: 'slacks', color: [0x2a2c34, 0x3a3a40, 0x1e1e24, 0x4a4036][i % 4] }, shoes: { color: [0x1a1a1a, 0x3a2a1e][i % 2], dress: true } };
}
export function colleagueSpec(i) {
  return { skin: SK[(i * 2 + 3) % SK.length], face: FACES[(i + 2) % FACES.length], hair: { style: HAIR[(i * 5 + 1) % HAIR.length], color: HC[(i * 5 + 2) % HC.length] },
    top: BUERO[i % BUERO.length], bottom: [{ type: 'jeans' }, { type: 'slacks', color: 0x3a3a40 }, { type: 'cargo', color: 0x6a6a50 }, { type: 'jeans', color: 0x2a3a5a }][i % 4], shoes: { color: [0x2a2a2a, 0xf2f2f2, 0x6b4a2e][i % 3], sole: 0xe8e0d0 } };
}
