import fs from 'node:fs'; import { open } from './browser.mjs';
const { p, close } = await open(108, 192); const c = await p.evaluate(() => window.CUES());
fs.writeFileSync('plan/cues.json', JSON.stringify(c, null, 1)); console.log(Object.entries(c).filter(([k, v]) => typeof v === 'number').map(([k, v]) => `${k}=${v.toFixed(2)}`).join(' ')); await close();
