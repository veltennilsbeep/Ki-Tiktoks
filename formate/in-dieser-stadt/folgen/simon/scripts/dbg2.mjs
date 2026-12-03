import { open } from './browser.mjs';
const { p, close } = await open(108, 192);
const r = await p.evaluate(() => { window.renderFrame(723); const c = window.WD.cart; const m = window.WD.mila; return { cv: c.visible, cp: c.position.toArray(), mv: m.visible, mp: m.position.toArray(), par: c.parent && c.parent.visible }; });
console.log(JSON.stringify(r)); await close();
