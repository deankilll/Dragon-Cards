// משחק מלא בלחיצות אמיתיות: node uitest.mjs <phone|desk> <fighter|wizard> <speed> [shots dir] [stop round]
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright');
const [,,dev='phone',cls='fighter',speed='0.05',dir='',stop='99']=process.argv, v=/version:'([^']+)'/.exec(fs.readFileSync(new URL('./src/registry.js',import.meta.url),'utf8'))[1];
const b=await chromium.launch(), H=+(process.env.H||0), ctx=await b.newContext(dev==='phone'?{viewport:{width:390,height:H||844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:H||800}});
const p=await ctx.newPage(), errs=[]; p.on('pageerror',e=>errs.push('PAGE '+e.message)); p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto(new URL(`./dragon-cards-${v}.html`,import.meta.url).href); let n=0; const shot=async t=>{ if(dir){ await p.screenshot({path:`${dir}/${dev}-${cls}-${t}.png`}); n++; } };
const layout=()=>p.evaluate(()=>{ const o=[]; const W=innerWidth,Hh=innerHeight; if(document.documentElement.scrollWidth>W) o.push('hscroll'); for(const e of document.querySelectorAll('button,.pan,.arena,.hand,.band .lb')){ const r=e.getBoundingClientRect(); if(!r.width) continue; if(!e.closest('.hand,.acts,.mull,.screen,.modal')&&(r.left<-1||r.right>W+1||r.top<-1||r.bottom>Hh+1)) o.push('out '+e.className+' '+[r.left,r.top,r.right,r.bottom].map(Math.round)); if(e.tagName==='BUTTON'&&!e.closest('.hand')&&(r.width<43.5||(r.height<43.5&&!e.classList.contains('chip')))) o.push('small '+e.className+' '+Math.round(r.width)+'x'+Math.round(r.height)); } for(const e of document.querySelectorAll('.nm,.ab span,.who,.endb')) if(e.scrollWidth>e.clientWidth+2&&e.clientWidth) o.push('clip '+e.textContent.slice(0,24)); return [...new Set(o)]; });
const issues=new Set(); const chk=async w=>{ for(const i of await layout()) issues.add(w+': '+i); };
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
console.log(JSON.stringify({dev,cls,acts,moves,re,turns,ms:Date.now()-t0,fin,errs,issues:[...issues]})); await b.close();
