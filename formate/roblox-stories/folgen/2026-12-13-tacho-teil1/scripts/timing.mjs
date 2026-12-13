import { open, grab } from './browser.mjs';
const [w, h, list] = process.argv.slice(2); const { p, close } = await open(w, h);
for (const f of list.split(',').map(Number)) { await grab(p, f); const t0 = Date.now(); await grab(p, f + 1); console.log(f, ((Date.now() - t0) / 1000).toFixed(2) + 's'); }
await close();
