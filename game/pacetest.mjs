// כמה זמן לוקח סבב בלי זמן חשיבה, במהירות אמיתית. node pacetest.mjs [קובץ html]. אותם משחקים בכל גרסה
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { chromium } from './pw.mjs'; const v=/version:'([^']+)'/.exec(fs.readFileSync(new URL('./src/registry.js',import.meta.url),'utf8'))[1];
const file=process.argv[2]?pathToFileURL(path.resolve(process.argv[2])).href:new URL(`./dragon-cards-${v}.html`,import.meta.url).href, b=await chromium.launch(), rows=[];
await Promise.all([['fighter',11,.2],['wizard',12,.2],['fighter',13,.8],['wizard',14,.8]].map(async([cls,seed,r])=>{ const p=await (await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})).newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message)); await p.goto(file);
  await p.evaluate(([cls,seed,r])=>{ const R=Math.random; Math.random=()=>r; DC.ui.start(cls,seed); Math.random=R; document.querySelector('#ok').click(); window.T0=performance.now(); window.IDLE=0;
    // בוחר מיד, דרך אותן נגיעות: אפס זמן חשיבה. IDLE = זמן שהמסך חיכה לבוט
    const q=s=>document.querySelector(s); (async()=>{ for(;;){ await new Promise(r=>setTimeout(r,4)); const st=DC.ui.state(); if(st.phase==='end'){ window.DONE=performance.now()-T0; return; } const re=q('.react .card,.react .yes'); if(re){ re.click(); continue; } if(!st.ready) continue; const t=performance.now(), a=DC.ai.normal(DC.ui.S,st.me);
      if(!a) q('.endb').click(); else { (a.k==='m'?q('.ab[data-x=move]'):a.k==='c'?q(`.hand .card[data-id=${a.id}]`):q(`.ab[data-x=${a.id}]`)).click(); if(a.to!==undefined){ const d=a.k==='m'?null:DC.engine.defOf(DC.ui.S.p[st.me],a), sh=d&&d.zone&&DC.zones[d.zone].shape, c=sh?[...Array(20).keys()].find(p=>DC.engine.anchor(sh,p)===a.to):a.to; q(`.cell[data-p="${c}"]`).click(); } q('.sheet .go')?.click(); }
      window.IDLE+=performance.now()-t; } })(); },[cls,seed,r]);
  await p.waitForFunction(()=>window.DONE,null,{timeout:560000}); rows.push(await p.evaluate(([cls,seed])=>({cls,seed,rounds:DC.ui.S.round,win:DC.ui.S.over,sec:+(DONE/1000).toFixed(1),perRound:+((DONE-IDLE)/1000/DC.ui.S.round).toFixed(1)}),[cls,seed])); if(errs.length) console.log(errs); }));
rows.sort((a,b)=>a.seed-b.seed); console.table(rows); console.log('ממוצע לסבב',(rows.reduce((s,r)=>s+r.perRound*r.rounds,0)/rows.reduce((s,r)=>s+r.rounds,0)).toFixed(1),'שניות'); await b.close();
