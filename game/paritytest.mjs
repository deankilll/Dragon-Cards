// אותם מהלכים ב-390 וב-1280: סימונים, טקסטים, הודעות ותוצאה זהים. ‏node paritytest.mjs [seeds=2]
// בכל תור שלי פותחים כל קלף וכל יכולת, רושמים מה מסומן ומה כתוב, ואז משחקים מהלך אחד בלחיצות
import { createRequire } from 'module'; import { readFileSync } from 'fs';
const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright'), v=readFileSync(new URL('./src/registry.js',import.meta.url),'utf8').match(/version:'([^']+)'/)[1], url=new URL(`./dragon-cards-${v}.html`,import.meta.url).href, N=+process.argv[2]||2;
const JOBS=[];
for(let s=1;s<=N;s++) for(const m of [['duel','fighter','wizard'],['duel','wizard','rogue'],['duel','rogue','cleric'],['duel','cleric','fighter'],['duo',['fighter','wizard'],['rogue','cleric']],['duo',['rogue','cleric'],['fighter','wizard']],['j2',1],['j2',2],['j2',3]]) JOBS.push([m,s*97+m[0].length]);

async function play([m,seed]){
  const T=[], $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], nap=t=>new Promise(r=>setTimeout(r,t));
  const txt=n=>(n?.textContent||'').replace(/[\u200e\u200f\u202a-\u202e]/g,'').replace(/\s+/g,' ').trim();
  let z=seed; Math.random=()=>{ z=(z*16807)%2147483647; return z/2147483647; }; DC.speed=.02;
  const rnd=(()=>{ let y=seed*7+1; return ()=>{ y=(y*16807)%2147483647; return y/2147483647; }; })();
  // כל הודעה שמופיעה על המסך, לפי הסדר
  const MSG='.dice .hd,.dice .nd,.shown .cap,.shown .card .nm,.dmgs,.ended,.oan,.toast,.fl,.inits h3', seen=new WeakSet();
  new MutationObserver(l=>{ for(const x of l) for(const n of x.addedNodes) if(n.nodeType===1) for(const q of [n,...n.querySelectorAll('*')]) if(q.matches(MSG)&&!seen.has(q)){ seen.add(q); T.push('msg '+q.classList[0]+' '+txt(q)); } }).observe(document.querySelector('#app'),{childList:true,subtree:true});
  if(m[0]==='duel') DC.ui.start(m[1],seed,m[2]);
  else if(m[0]==='duo') DC.duoUI.start(seed,[m[1],m[2]]);
  else { $('#j2').click(); const K=DC.journey2UI.kept(); K.run.next=m[1]; K.tips.off=1; $('#back').click(); $('#j2').click(); $('.story .fight').click(); }
  const st=()=>DC.ui.state();
  const sig=()=>{ const o={}; for(const k of ['fk','hid','rng','tgt','tgt2','go','opp','hot','area','at','bad','aid','aidt','blk','hlf']){ const c=$$('.cell.'+k).map(x=>x.dataset.p).sort().join(); if(c) o[k]=c; }
    const a=$('.ray .arrow'); return JSON.stringify([o,a?a.getAttribute('class')+(a.querySelector('.ring')?' ring':''):'',txt($('.rayt')),['.hd h3','.hd .od','.nt','.tx','.why','.go'].map(q=>txt($('.sheet '+q))),$$('.board .tag').map(txt).sort()]); };
  let turns=0, r=0, last=null;
  for(let i=0;i<4000&&turns<7&&(!last||DC.ui.S&&DC.ui.S.over===null);i++){ last=DC.ui.S||last;
    if($('#ok')){ $('#ok').click(); await nap(30); continue; }
    const re=$('.react');
    if(re){ T.push('react '+txt(re.querySelector('h2'))+'|'+txt(re.querySelector('.q'))+'|'+[...re.querySelectorAll('.card .nm')].map(txt)+'|'+[...re.querySelectorAll('.btn')].map(txt)); const c=re.querySelector('.card,.yes'); (r++%2||!c?re.querySelector('.no'):c).click(); await nap(15); continue; }
    if(!st().ready){ await nap(8); continue; }
    const S=DC.ui.S, E=(S.board==='5x6'?DC.duo:DC).engine, w=st().me;
    T.push(`turn ${S.round} ${w} ${JSON.stringify(S.p.map(P=>[P.pos,P.hp,P.lvl,P.slots,P.hand.join()]))} ${txt($('.endb'))}`);
    const nodes=()=>[...$$('.hand .card[data-id]'),...$$('.ab[data-x]')], key=n=>n.dataset.x||n.dataset.id+n.dataset.i;
    for(const k of nodes().map(key).sort()){ const n=nodes().find(n=>key(n)===k); if(!n) continue; n.click(); T.push('pick '+k+' '+sig()); if($('.sheet')) DC.ui.close(); $('.pop')?.click(); }
    // מהלך אחד מהמותרים, עם נטייה לתקוף
    let L=E.legal(S,w).filter(a=>a.k!=='e'); const at=L.filter(a=>a.k!=='m'); if(at.length&&rnd()<.8) L=at;
    if(!L.length||rnd()<.12){ T.push('end'); turns++; $('.endb').click(); await nap(20); continue; }
    const a=L[rnd()*L.length|0], c=p=>$(`.cell[data-p="${p}"]`), n=a.k==='m'?$('.ab[data-x=move]'):a.k==='c'?$$('.hand .card').find(c=>c.dataset.id===a.id):$(`.ab[data-x="${a.id}"]`);
    T.push('do '+JSON.stringify(a)); if(!n){ T.push('no node'); turns++; $('.endb').click(); await nap(20); continue; }
    n.click();
    if(a.to!==undefined) c(a.to)?.click(); else if(a.t!==undefined&&a.t!==w&&$('.sheet')) c(S.p[a.t].pos)?.click();
    await nap(1); $('.sheet .go')?.click(); await nap(20); if(st().ready&&$('.sheet')) DC.ui.close(); await nap(5); }
  // לחכות שתור היריב ייגמר, כדי שכל ההודעות יירשמו
  for(let i=0;i<900&&DC.ui.S?.over===null&&!st().ready&&!$('.react');i++) await nap(10); await nap(200);
  T.push('fin '+JSON.stringify((DC.ui.S||last).p.map(P=>[P.pos,P.hp]))); return T; }

const b=await chromium.launch(); let bad=0, steps=0, picks=0, msgs=0; const queue=JOBS.slice();
await Promise.all([1,2,3].map(async()=>{ for(let j;j=queue.shift();){
  const [x,y]=await Promise.all([[390,844],[1280,800]].map(async([w,h])=>{ const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'}), p=await c.newPage(), errs=[]; p.on('pageerror',e=>errs.push('ERR '+e.message)); await p.goto(url); const r=await p.evaluate(play,j).catch(e=>['ERR '+e.message.slice(0,300)]); await c.close(); return r.concat(errs); }));
  steps+=x.length; picks+=x.filter(t=>t.startsWith('pick')).length; msgs+=x.filter(t=>t.startsWith('msg')).length;
  const i=x.findIndex((t,i)=>t!==y[i]);
  if(i>=0||x.length!==y.length||x.some(t=>t.startsWith('ERR'))||x.length<40){ bad++; const k=i<0?Math.min(x.length,y.length)-1:i; console.log('✕',JSON.stringify(j),k,'\n  לפני:',(x[k-1]||'').slice(0,160),'\n  טלפון:',(x[k]||'').slice(0,800),'\n  מחשב: ',(y[k]||'').slice(0,800)); } } }));
await b.close(); console.log(bad?`${bad} משחקים שונים מתוך ${JOBS.length}`:`${JOBS.length} משחקים זהים בטלפון ובמחשב: ${steps} שורות, ${picks} בחירות, ${msgs} הודעות`); process.exit(bad?1:0);
