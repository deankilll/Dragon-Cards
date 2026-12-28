// רמת היריב בלחיצות: ברירת מחדל, שמירה בין משחקים, והמשך משחק ברמה שבה התחיל. node leveltest.mjs [תיקייה]
import { createRequire } from 'node:module'; import fs from 'node:fs'; import assert from 'node:assert/strict';
const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright'), v=/version:'([^']+)'/.exec(fs.readFileSync(new URL('./src/registry.js',import.meta.url),'utf8'))[1], b=await chromium.launch(); let n=0;
const url=new URL(`./dragon-cards-${v}.html`,import.meta.url).href;
for(const [dev,o] of [['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}],['desk',{viewport:{width:1280,height:800}}]]){ const c=await b.newContext(o), p=await c.newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message));
  const on=()=>p.getAttribute('.lvls [aria-pressed=true]','data-l'), open=async()=>{ await p.goto(url); await p.click('#duel'); if(await p.$('#wnew')) await p.click('#wnew'); await p.click('#next'); await p.waitForSelector('.lvls'); }, foe=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dragon-cards-save')).foe);
  const play=async()=>{ await p.click('#go'); await p.evaluate(()=>{ DC.speed=.05; }); await p.click('#ok'); await p.waitForFunction(()=>DC.ui.state().ready&&localStorage.getItem('dragon-cards-save')); };
  try{ await open(); assert.equal(await on(),'normal'); for(const e of await p.$$('.lvls button')){ const r=await e.boundingBox(); assert.ok(r.height>=44&&r.width>=44); } if(process.argv[2]) await p.screenshot({path:`${process.argv[2]}/level-${dev}.png`});
    await play(); assert.equal(await foe(),'normal'); await open(); await p.click('.lvls [data-l=hard]'); await open(); assert.equal(await on(),'hard','לא נשמר');
    // המשך משחק שהתחיל ברגיל נשאר רגיל, גם אם הבחירה עכשיו קשה
    await p.goto(url); await p.click('#duel'); await p.click('#wold'); await p.waitForFunction(()=>DC.ui.state().ready); assert.equal(await foe(),'normal'); await p.evaluate(()=>{ window.H=0; DC.speed=.05; const f=DC.ai.choose; DC.ai.choose=(S,o)=>{ H++; return f(S,o); }; }); await p.click('.endb'); await p.waitForFunction(()=>DC.ui.state().ready||document.querySelector('.react')); assert.equal(await p.evaluate(()=>H),0);
    await open(); await play(); assert.equal(await foe(),'hard'); await open(); await p.click('.lvls [data-l=normal]'); await open(); assert.equal(await on(),'normal'); assert.deepEqual(errs,[]); n++; }catch(e){ console.log('✕',dev,e.message); process.exitCode=1; } await c.close(); }
console.log(n+' מתוך 2 עברו'); await b.close();
