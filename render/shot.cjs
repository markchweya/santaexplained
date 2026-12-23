const { chromium } = require('playwright');
(async()=>{const [url,out,w,h,wait]=process.argv.slice(2);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+w,height:+h}}); p.on('console',m=>console.log('[c]',m.text())); p.on('pageerror',e=>console.log('[err]',e.message));
await p.goto(url); await p.waitForFunction(wait||'window.done',null,{timeout:120000}).catch(e=>console.log('timeout'));
await p.screenshot({path:out}); await b.close();})();
