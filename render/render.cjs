// node render.cjs start end  -> frames/f_%05d.jpg
const { chromium } = require('playwright');
(async()=>{const [a,b]=process.argv.slice(2).map(Number);
const br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await br.newPage({viewport:process.env.LAND?{width:1920,height:1080}:{width:1080,height:1920}}); p.on('pageerror',e=>console.log('[err]',e.message));
await p.goto('http://localhost:8765/web/'+(process.env.PAGE||'index.html')+(process.env.LAND?'?land=1&k='+(process.env.KV||0.8):'')); await p.waitForFunction('window.ready',null,{timeout:300000});
for(let f=a;f<b;f++){ await p.evaluate(`window.renderFrame(${f})`); await p.screenshot({path:'/home/user/santaexplained/'+(process.env.FRAMES||'frames')+'/f_'+String(f).padStart(5,'0')+'.jpg',type:'jpeg',quality:95}); if((f-a)%100==0)console.log(a,f,new Date().toISOString()); }
await br.close();})();
