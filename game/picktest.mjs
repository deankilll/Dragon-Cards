// נגיעה בקלף או ביכולת בתור היריב: כשהתור שלי מתחיל הבחירה פעילה, ונגיעה ממש בהחלפת התור עובדת. node picktest.mjs <phone|desk>
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright');
const dev=process.argv[2]||'phone', v=/version:'([^']+)'/.exec(fs.readFileSync(new URL('./src/registry.js',import.meta.url),'utf8'))[1];
const b=await chromium.launch(), p=await b.newPage(dev==='phone'?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:800}}), errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(new URL(`./dragon-cards-${v}.html`,import.meta.url).href); await p.evaluate(()=>localStorage.clear()); await p.reload();
const ok=(c,m)=>{ if(!c) errs.push(m); }, ready=()=>p.waitForFunction(()=>DC.ui.state().ready,null,{timeout:30000});
// עד תור היריב: מסיימים תור, ואם שואלים על Reaction עונים לא
const toFoe=async()=>{ await p.click('.endb'); await p.waitForFunction(()=>!DC.ui.state().ready); };
// שאלת Reaction באמצע סוגרת את הבחירה, כי היא חלון. עונים בלי להזיז את העכבר
let asked=0; const toMe=async()=>{ asked=0; for(;;){ await p.waitForFunction(()=>DC.ui.state().ready||document.querySelector('.react .no'),null,{timeout:30000}); const n=await p.$('.react .no'); if(!n) return; asked=1; await n.evaluate(e=>e.click()); } };
const why=()=>p.evaluate(()=>document.querySelector('.sheet .why')?.textContent||'');
const center=async q=>{ const r=await p.locator(q).first().boundingBox(); return [r.x+Math.min(16,r.width/2),r.y+r.height*.6]; };
async function suite(tag){
  // 1: בחירה בתור היריב מתעדכנת כשהתור שלי מתחיל
  await ready(); await toFoe(); await p.click('.ab[data-x=move]'); ok(await p.$('.sheet'),tag+': אין חלונית בתור היריב'); await toMe();
  if(asked){ console.log(tag,'Reaction באמצע, מנסים שוב'); await ready(); await p.click('.ab[data-x=move]'); }
  ok(await p.$('.sheet'),tag+': הבחירה נסגרה כשהתור התחלף'); ok((await why())!=='תור היריב',tag+': נשאר "תור היריב"'); ok(await p.$$eval('.cell.go',l=>l.length),tag+': אין משבצות אחרי שהתור שלי התחיל');
  const to=await p.evaluate(()=>{ const c=document.querySelector('.cell.go:not(.opp):not(.hot)'); return c?+c.dataset.p:null; }); if(to!==null){ await p.click(`.cell[data-p="${to}"]`); await p.waitForTimeout(400); ok(await p.evaluate(t=>DC.ui.S.p[DC.ui.state().me].pos===t,to),tag+': נגיעה אחת לא הזיזה'); } else if(await p.$('.sheet .x')) await p.click('.sheet .x');
  // 2: אותו דבר עם קלף
  await ready(); await toFoe(); const id=await p.evaluate(()=>document.querySelector('.hand .card:not(.locked)')?.dataset.id); if(id){ await p.locator(`.hand .card[data-id=${id}]`).first().click({position:{x:16,y:80}}); await toMe(); if(!asked){ ok(await p.$('.sheet'),tag+': בחירת הקלף נסגרה'); ok((await why())!=='תור היריב',tag+': קלף נשאר "תור היריב"'); ok(await p.$('.hand .card.sel'),tag+': הקלף לא מסומן'); } if(await p.$('.sheet')) await p.click('.sheet .x'); } else await toMe();
  // 3: נגיעה שמתחילה בתור היריב ונגמרת בתור שלי, על יכולת ועל קלף
  for(const q of ['.ab[data-x=move]','.hand .card:not(.locked)']){ await ready(); await toFoe(); if(!await p.$(q)){ await toMe(); continue; } await p.locator(q).first().evaluate(e=>e.scrollIntoView({inline:'center',block:'nearest'})); const node=await p.$(q), [x,y]=await center(q); await p.mouse.move(x,y); await p.mouse.down(); await toMe(); await p.waitForTimeout(350); { const [a,c]=await node.evaluate(e=>{ const r=e.getBoundingClientRect(); return [r.left+Math.min(16,r.width/2),r.top+r.height*.6]; }); await p.mouse.move(a,c); } await p.mouse.up(); await p.waitForTimeout(100);
    ok(await node.evaluate(e=>e.isConnected),tag+': האלמנט הוחלף '+q); ok(await p.$('.sheet'),tag+': הנגיעה בהחלפת התור אבדה '+q); ok((await why())!=='תור היריב',tag+': נגיעה בהחלפת התור נתקעה '+q); if(await p.$('.sheet')) await p.click('.sheet .x'); }
  console.log(tag,'נבדק'); }
try{ await p.click('#duel'); await p.click('.pk.m[data-c=fighter]'); await p.click('#next'); await p.click('#go'); await p.click('#ok'); await p.evaluate(()=>{ DC.speed=.6; }); await suite('1 נגד 1');
await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.click('#jr'); await p.evaluate(()=>{ const r=DC.journeyUI.run; r.next=1; r.noLesson=1; DC.journeyUI.tips.off=1; }); await p.click('#back'); await p.click('#jr'); await p.click('.jfights .fight'); await p.click('#ok'); await p.evaluate(()=>{ DC.speed=.6; }); await suite('מסע, קרב 2'); }catch(e){ errs.push(e.message.split('\n')[0]); }
console.log(errs.length?errs.join('\n'):'בחירה בתור היריב: עבר ('+dev+')'); await b.close(); process.exit(errs.length?1:0);
