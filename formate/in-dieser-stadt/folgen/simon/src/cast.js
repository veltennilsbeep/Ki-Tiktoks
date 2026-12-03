// Besetzung „Simon sagt“ – jede Figur genau einmal definiert (Variable 3), in allen Szenen aus derselben Spec.
// Knallrot (0xe8281e) gehört dem Erzähler: kein Statist trägt Rot.
import * as THREE from 'three';
export const RED = 0xe8281e, BABY = 0x78b4e6;
export const CAST = {
  ich: { skin: 0xf2c9a0, face: 'nervous', hair: { style: 'swoop', color: 0x8a6a3a },
    top: { type: 'hoodie', color: RED }, bottom: { type: 'jeans', color: 0x2a3a6a }, shoes: { color: 0xf2f2f2, sole: 0xb0b0b0 } },
  philipp: { skin: 0xf4cfa8, face: 'grin', hair: { style: 'curly', color: 0xe8c860 },
    top: { type: 'tee', color: 0x8ac8f0, print: 'star', printColor: 0xffffff }, bottom: { type: 'shorts', color: 0x2a6a3a }, shoes: { color: 0xf2c43a, sole: 0xffffff } },
  papa: { skin: 0xf0c8a4, face: 'nervous', hair: { style: 'swoop', color: 0x5a3a20 }, beard: 0x5a3a20,
    top: { type: 'flannel', color: 0x2a5aa8, inner: 0xf0f0f0 }, bottom: { type: 'cargo', color: 0xc8b48a }, shoes: { color: 0x6b4a2e, sole: 0x3a2a1e } },
  mama: { skin: 0xf0c4a0, face: 'smile', hair: { style: 'bun', color: 0x8a3b1e },
    top: { type: 'jacket', color: 0x3a8a4a, inner: 0xf6f6f6, kind: 'cotton' }, bottom: { type: 'slacks', color: 0x6a6a72 }, shoes: { color: 0x3a2a20, sole: 0x2a1a14 } },
  simon: { skin: 0xf8d8c8, face: 'baby', hair: { style: 'curl', color: 0xa8784a },
    top: { type: 'onesie', color: BABY }, bottom: { type: 'slacks', color: BABY }, shoes: { color: BABY, sole: 0xffffff } },
  pfarrer: { skin: 0xe8c0a0, face: 'smile', hair: { style: 'swoop', color: 0xb0b0b0 },
    top: { type: 'shirt', color: 0x22222a, tie: 0x22222a, priest: true }, bottom: { type: 'slacks', color: 0x22222a }, shoes: { color: 0x101010, sole: 0x101010 } },
  braut: { skin: 0xf4d2b4, face: 'smile', hair: { style: 'bun', color: 0xe0b84a }, veil: true, dress: 0xfbf8f2,
    top: { type: 'tee', color: 0xfbf8f2, print: ' ', printColor: 0xfbf8f2 }, bottom: { type: 'slacks', color: 0xfbf8f2 }, shoes: { color: 0xf4f0e8, sole: 0xe8e0d0 } },
  braeutigam: { skin: 0xd9a273, face: 'smile', hair: { style: 'swoop', color: 0x1d1714 },
    top: { type: 'jacket', color: 0x1e1e24, inner: 0xffffff, kind: 'cotton', bow: 0x1a1a1a }, bottom: { type: 'slacks', color: 0x1e1e24 }, shoes: { color: 0x101010, sole: 0x101010 } },
  busfahrer: { skin: 0xc68e62, face: 'grin', hair: { style: 'spiky', color: 0x2a1c16 }, cap: 0x2a4a8a,
    top: { type: 'shirt', color: 0x9cc8ec, tie: 0x2a4a8a }, bottom: { type: 'slacks', color: 0x2a3a5a }, shoes: { color: 0x2a2a2a, sole: 0x2a2a2a } },
  oma: { skin: 0xf0d2b4, face: 'smile', hair: { style: 'bun', color: 0xd8d8d8 },
    top: { type: 'jacket', color: 0xb05a8a, inner: 0xf4f0e6, kind: 'cotton' }, bottom: { type: 'slacks', color: 0x5a5a6a }, shoes: { color: 0x3a2a20, sole: 0x2a1a14 } },
  nase: { skin: 0xe0a878, face: 'smile', hair: { style: 'fringe', color: 0x2a1c16 },
    top: { type: 'tee', color: 0xf0a030, print: 'bolt', printColor: 0xffffff }, bottom: { type: 'jeans', color: 0x2a3a5a }, shoes: { color: 0x2a2a2a, sole: 0xe8e0d0 } },
};
/** Bank-Version einer Spec: Farben zu 55 % entsättigt (wirkt verstaubt, erstarrt) */
export function grey(spec, k = 0.55) {
  const g = c => new THREE.Color(c).lerp(new THREE.Color(0x9a9a9a), k).getHex();
  const o = JSON.parse(JSON.stringify(spec));
  const walk = (x) => { for (const key of Object.keys(x)) { const v = x[key]; if (typeof v === 'number' && /color|skin|sole|beard|dress|inner|tie|trim|printColor|bow|cap|stripe/.test(key)) x[key] = g(v); else if (v && typeof v === 'object') walk(v); } };
  walk(o); return o;
}
const SK = [0xf2c9a0, 0xc68e62, 0x8a5a3c, 0xf0d2b4, 0xe0a878, 0x6e4630];
const HAIR = ['fringe', 'spiky', 'long', 'swoop', 'ponytail', 'bun'];
const HC = [0x2a1c16, 0x4a2c1a, 0x8a6a3a, 0x1d1714, 0x6a4a34, 0x9a9a9a, 0xe0b84a, 0xb85a2a];
// Statisten: nie Rot (gehört dem Erzähler)
const TOPS = [
  { type: 'tee', color: 0x2a7ad0, print: 'star', printColor: 0xffffff }, { type: 'shirt', color: 0xeef0f4, tie: 0x2a4a8a },
  { type: 'jacket', color: 0x8a5a3a, inner: 0xe0e0e0, kind: 'cotton' }, { type: 'tee', color: 0xf0a030, print: 'bolt', printColor: 0xffffff },
  { type: 'hoodie', color: 0xd070a0 }, { type: 'flannel', color: 0x3a6a4a, inner: 0xdddddd }, { type: 'jersey', color: 0x2ab08a, trim: 0xf2f2f2, number: '9' },
  { type: 'tee', color: 0xf0e070, print: 'star', printColor: 0x2a2a2a }, { type: 'hoodie', color: 0x6a4a8a }, { type: 'flannel', color: 0x7a6a3a, inner: 0x222222 },
  { type: 'hoodie', color: 0x1f6f78 }, { type: 'tee', color: 0x5ab0a0, print: 'bolt', printColor: 0xffffff }, { type: 'jacket', color: 0x5a6a4a, inner: 0xf0f0f0, kind: 'cotton' },
];
const BOTS = [{ type: 'jeans' }, { type: 'slacks', color: 0x3a3a40 }, { type: 'cargo', color: 0x6a6a50 }, { type: 'jogger', color: 0x4a4a52 }, { type: 'jeans', color: 0x2a3a5a }, { type: 'slacks', color: 0x5a4a3a }, { type: 'shorts', color: 0x5a4a3a }];
const FACES = ['smile', 'grin', 'smile', 'smirk', 'smile', 'wink'];
export function extraSpec(i) {
  return { skin: SK[(i * 5 + 1) % SK.length], face: FACES[i % FACES.length], hair: { style: HAIR[(i * 3 + 2) % HAIR.length], color: HC[(i * 3 + 1) % HC.length] },
    top: TOPS[(i * 4 + 1) % TOPS.length], bottom: BOTS[(i * 5 + 2) % BOTS.length], shoes: { color: [0x2a2a2a, 0x6b4a2e, 0xf2f2f2][i % 3], sole: 0xe8e0d0 } };
}
