const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); for(const [w,h,n] of [[390,844,'ph'],[1280,900,'dk']]){ const p=await b.newPage({viewport:{width:w,height:h}}); await p.goto('file://'+__dirname+'/index.html'); await p.waitForTimeout(600);
  console.log(n,await p.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,wide:[...document.querySelectorAll('.scroll')].filter(e=>e.scrollWidth>e.clientWidth+1).length,font:document.fonts.check('16px Assistant')})));
  const ph=await p.$$('.phone'); for(let i=0;i<ph.length;i++) await ph[i].screenshot({path:n+'-phone'+i+'.png'});
  await p.screenshot({path:n+'-top.png'}); await p.evaluate(()=>document.querySelector('#barb').scrollIntoView()); await p.screenshot({path:n+'-barb.png'}); }
 await b.close(); })();
