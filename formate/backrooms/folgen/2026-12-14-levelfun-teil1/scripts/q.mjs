import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 270, height: 480 } }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:8767/index.html?w=270&h=480'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
console.log(await p.evaluate(process.argv[2])); await b.close();
