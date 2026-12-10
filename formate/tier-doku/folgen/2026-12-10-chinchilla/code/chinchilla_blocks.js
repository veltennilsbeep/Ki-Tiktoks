// Grobe Gebäude-Quader (wie chinchilla.js) für die Kamera-Kollision: [x0, x1, y0, y1, z0, z1]
export const BLOCKS = [];
const add = (x0, x1, z0, z1, h) => BLOCKS.push([x0, x1, 0, h, z0, z1]);
for (let k = -5; k <= 5; k++) { if (k) add(k * 6 - 3, k * 6 + 3, -5.2, 5.2, 8.6); add(k * 6, k * 6 + 6, 22, 31, 8.6); add(k * 6 - 1, k * 6 + 5, -43, -34, 8.6); }
for (const [z0, z1] of [[-60, -42], [-36, -14], [-8, 8], [20, 36]]) { add(40, 52, z0, z1, 16.5); add(-52, -40, z0, z1, 16.5); }
for (let x = -36; x < 36; x += 12) { add(x, x + 12, 40, 52, 16); add(x, x + 12, -72, -58, 16); }
