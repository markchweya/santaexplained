// Export a film page's timing cues: node cues.cjs <page> <dir>
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 108, height: 192 } });
  p.on('pageerror', e => console.log('[err]', e.message)); await p.goto(`http://localhost:8765/web/${process.argv[2]}?s=0.1`); await p.waitForFunction('window.ready', null, { timeout: 180000 });
  const c = await p.evaluate('window.CUES'); fs.writeFileSync(`../web/${process.argv[3]}/cues.json`, JSON.stringify(c)); console.log('cues', c.dur, Object.keys(c.T).length); await b.close(); })();
