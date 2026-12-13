// node scripts/probe.mjs <frame> <out.png> "<js vor dem Rendern>"
import fs from 'node:fs'; import { open, grab } from './browser.mjs';
const [f, out, js] = process.argv.slice(2); const { p, close } = await open(540, 960);
await p.evaluate(js); fs.writeFileSync(out, await grab(p, +f)); await close();
