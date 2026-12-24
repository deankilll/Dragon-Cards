// node shoot.js [themes] [scale] — renders mock.html to PNGs in ./out
const {chromium}=require('playwright'),path=require('path');(async()=>{const b=await chromium.launch();const s=+(process.argv[3]||1);
for(const t of (process.argv[2]||'abc'))for(const[v,w,h]of[['phone',390,844],['desk',1280,800],['card',440,600]]){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:s});p.on('pageerror',e=>console.log(t,v,e.message));await p.goto('file://'+path.resolve(__dirname,'mock.html')+`?t=${t}&v=${v}`);await p.waitForFunction(()=>document.title==='ready',null,{timeout:15000});await p.waitForTimeout(300);
const o=await p.evaluate(()=>[...document.querySelectorAll('.t,.cost,.nm,.btn,.res div,.txt')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent));if(o.length)console.log(t,v,'overflow',o);
await p.screenshot({path:`${__dirname}/out/${t}-${v}.png`});await p.close()}await b.close()})();
