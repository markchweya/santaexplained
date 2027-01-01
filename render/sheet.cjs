// contact sheet: node sheet.cjs out.png scale t1 t2 ...
const { chromium } = require('playwright'); const { execSync } = require('child_process'); const fs=require('fs');
(async()=>{const [out,sc,...ts]=process.argv.slice(2); const s=+sc; const LW=process.env.LAND?1920:1080, LH=process.env.LAND?1080:1920;
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:LW*s,height:LH*s}}); p.on('pageerror',e=>console.log('[err]',e.message)); p.on('console',m=>{if(m.type()==='error')console.log('[c]',m.text())});
await p.goto('http://localhost:8765/web/'+(process.env.PAGE||'index.html')+'?s='+s+(process.env.LAND?'&land=1&k='+(process.env.KV||0.8):'')+(process.env.AO==='0'?'&ao=0':'')); await p.waitForFunction('window.ready',null,{timeout:180000});
console.log(JSON.stringify(await p.evaluate('window.CUES')));
const files=[]; for(const [i,t] of ts.entries()){ const t0=Date.now(); await p.evaluate(`window.renderTime(${t})`); const f=`/tmp/claude-0/s/956575772983/scratchpad/sh_${i}.png`; await p.screenshot({path:f}); files.push(f); if(i==0)console.log('ms/frame',Date.now()-t0); }
await b.close();
const cols=Math.min(files.length,process.env.LAND?4:6), rows=Math.ceil(files.length/cols);
execSync(`ffmpeg -y -loglevel error ${files.map(f=>'-i '+f).join(' ')} -filter_complex "${files.map((_,i)=>`[${i}:v]`).join('')}xstack=inputs=${files.length}:layout=${files.map((_,i)=>`${(i%cols)*LW*s}_${Math.floor(i/cols)*LH*s}`).join('|')}" ${out}`);
})();
