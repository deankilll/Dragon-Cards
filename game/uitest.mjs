// משחק מלא בלחיצות אמיתיות: node uitest.mjs <phone|desk> <fighter|wizard> <speed> [shots dir] [stop round]
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright');
const [,,dev='phone',cls='fighter',speed='0.05',dir='',stop='99']=process.argv, v=/version:'([^']+)'/.exec(fs.readFileSync(new URL('./src/registry.js',import.meta.url),'utf8'))[1];
const b=await chromium.launch(), H=+(process.env.H||0), ctx=await b.newContext(dev==='phone'?{viewport:{width:390,height:H||844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:H||800}});
const p=await ctx.newPage(), errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto(new URL(`./dragon-cards-${v}.html`,import.meta.url).href); let n=0; const shot=async t=>{ if(dir){ await p.screenshot({path:`${dir}/${dev}-${cls}-${t}.png`}); n++; } };
const layout=()=>p.evaluate(()=>{ const o=[]; const W=innerWidth,Hh=innerHeight; if(document.documentElement.scrollWidth>W) o.push('hscroll'); for(const e of document.querySelectorAll('button,.pan,.arena,.hand,.band .lb')){ const r=e.getBoundingClientRect(); if(!r.width) continue; if(!e.closest('.hand,.acts,.mull,.screen,.modal')&&(r.left<-1||r.right>W+1||r.top<-1||r.bottom>Hh+1)) o.push('out '+e.className+' '+[r.left,r.top,r.right,r.bottom].map(Math.round)); if(e.tagName==='BUTTON'&&!e.closest('.hand')&&(r.width<43.5||(r.height<43.5&&!e.matches('.chip,.slots')))) o.push('small '+e.className+' '+Math.round(r.width)+'x'+Math.round(r.height)); } for(const e of document.querySelectorAll('.nm,.ab span,.who,.endb')) if(e.scrollWidth>e.clientWidth+2&&e.clientWidth) o.push('clip '+e.textContent.slice(0,24)); return [...new Set(o)]; });
const issues=new Set(); const chk=async w=>{ for(const i of await layout()) issues.add(w+': '+i); };
// מקליט מה מוצג על המסך: תוצאת קובייה, צבע, ו-HP. הבדיקה למטה משווה ביניהם
await p.evaluate(()=>{ const R=window.REC=[], hp={}; new MutationObserver(ms=>{ for(const m of ms){ const t=m.target.nodeType===1?m.target:m.target.parentElement; if(!t) continue;
  if(t.classList.contains('rs')&&t.textContent&&m.addedNodes.length){ const D=t.closest('.dice'); queueMicrotask(()=>R.push({k:'dice',res:t.textContent,eq:D.querySelector('.eq').textContent,head:D.querySelector('.hd span')?.textContent||'',foe:D.classList.contains('foe'),g:t.classList.contains('g')})); }
  const h=t.closest&&t.closest('.hp b'); if(h){ const w=h.closest('.pan').classList.contains('me')?'me':'foe', v=parseInt(h.textContent); if(hp[w]!==undefined&&v<hp[w]) R.push({k:'hp',w,n:hp[w]-v,left:v}); hp[w]=v; }
  for(const n of m.addedNodes) if(n.nodeType===1) for(const c of ['toast','shown','lvup','fl']) if(n.classList.contains(c)) R.push({k:c,t:n.textContent}); } }).observe(document.body,{subtree:true,childList:true,characterData:true}); });
await shot('0menu'); await chk('menu'); await p.click(`.side[data-c=${cls}]`); await p.click('#about'); await p.waitForTimeout(150); await shot('0about'); await p.click('.modal .btn'); await p.click('#go'); await p.waitForTimeout(200);
await p.evaluate(s=>{ DC.speed=s; },+speed); await p.click('.mull .card:nth-child(2)'); await shot('1mull'); await chk('mull'); await p.click('#ok');
let acts=0,moves=0,re=0,turns=0,seen={},myMs=0,t0=Date.now(),last=0; const cap=Date.now()+(+process.env.CAP||55000);
while(Date.now()<cap){ const s=await p.evaluate(()=>({...DC.ui.state(),react:!!document.querySelector('.react'),end:DC.ui.state().phase==='end',round:DC.ui.S?.round,ev:document.querySelector('.lvup')?'level':document.querySelector('.shown')?'foecard':document.querySelector('.dice.on')?(document.querySelector('.n20')?'n20':document.querySelector('.n1')?'n1':'dice'):''}));
  if(s.end){ await p.waitForTimeout(100); await shot('9end'); await chk('end'); break; }
  if(s.ev&&!seen[s.ev]&&dir){ seen[s.ev]=1; await shot('5'+s.ev); }
  if(s.react){ if(!re) { await shot('6react'); await chk('react'); } re++; await p.click(re%3?'.react .card':'.react .no'); continue; }
  if(!s.ready){ await p.waitForTimeout(+speed>.3?60:8); continue; }
  if(s.round>+stop) break;
  if(s.round!==last){ last=s.round; turns++; if([1,4,8].includes(s.round)){ await shot('3turn'+s.round); } await chk('turn'+s.round); }
  const a=await p.evaluate(()=>DC.ai.choose(DC.ui.S,{samples:8,depth:2}));
  if(a.k==='e'){ await p.click('.endb'); await p.waitForTimeout(20); continue; }
  if(a.k==='m'){ await p.click('.mv'); moves++; await p.waitForTimeout(20); continue; }
  const q=a.k==='c'?`.hand .card[data-id=${a.id}]`:`.ab[data-x=${a.id}]`; await p.locator(q).first().evaluate(e=>e.scrollIntoView({inline:'center'})); const bx=await p.locator(q).first().boundingBox(); await p.mouse.click(bx.x+16,bx.y+bx.height*.6);
  if(!await p.$('.pop .go')){ issues.add('no go button for '+a.id); await shot('err'); break; }
  if(acts===1||acts===6){ await shot('4pop'+acts); } acts++; await p.click('.pop .go'); await p.waitForTimeout(15); }
const fin=await p.evaluate(()=>({st:DC.ui.state(),win:DC.ui.S.over,round:DC.ui.S.round,n:DC.ui.S.n}));
// ---------- מה שהוצג מול מה שקרה ל-HP ----------
const rec=await p.evaluate(()=>REC), sem={hit:0,miss:0,half:0,full:0,none:0,series:0}, bad=(m,i)=>issues.add('SEM '+m+' '+JSON.stringify(rec.slice(Math.max(0,i-1),i+4)));
rec.forEach((r,i)=>{ if(r.k!=='dice') return; let j=i+1; const seg=[]; while(j<rec.length&&!['dice','toast','shown','lvup'].includes(rec[j].k)) seg.push(rec[j++]); const roller=r.foe?'foe':'me', other=r.foe?'me':'foe', cut=seg.some(x=>x.k==='fl'&&/פחות/.test(x.t)), next=rec[j];
  if(/ AC /.test(r.eq)){ const miss=/החטאה/.test(r.res), lost=seg.filter(x=>x.k==='hp'&&x.w===other); if(r.g!==((roller==='me')!==miss)) bad('color',i);
    if(miss){ sem.miss++; if(!/0 נזק/.test(r.res)) bad('miss text',i); if(lost.length) bad('damage after miss',i); } else { sem.hit++; if(!lost.length&&!seg.some(x=>x.k==='fl')&&!(next&&next.k==='shown')) bad('hit without damage',i); }
    if(r.head){ sem.series++; const [a,n]=r.head.match(/\d+/g).map(Number); if(a<1||a>n) bad('series',i); if(a>1){ const q=rec.slice(0,i).filter(x=>x.k==='dice'&&x.head&&x.foe===r.foe).at(-1); if(!q||!q.head||+q.head.match(/\d+/)[0]!==a-1) bad('series order',i); } } }
  const m=/^(חצי נזק|נזק מלא): (\d+)/.exec(r.res); if(m){ sem[m[1]==='חצי נזק'?'half':'full']++; if(r.g!==(roller==='foe')) bad('save color',i); const l=rec.slice(i+1).find(x=>x.k==='hp'||x.k==='dice'); if(!cut&&!(next&&next.k==='shown')&&(!l||l.k!=='hp'||l.w!==roller||(l.n!==+m[2]&&l.left>0))) bad('save damage',i); }
  if(/^נחסם/.test(r.res)){ sem.none++; if(r.g!==(roller==='me')) bad('block color',i); if(seg.some(x=>x.k==='hp'&&x.w===roller)) bad('damage after block',i); }
  if(/הצליח|נכשל/.test(r.res)) bad('old wording',i); });
console.log(JSON.stringify({dev,cls,sem,acts,moves,re,turns,ms:Date.now()-t0,fin,errs,issues:[...issues]})); await b.close();
