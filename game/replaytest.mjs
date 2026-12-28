// לנסות שוב, לשחק שוב ושמירות ישנות, בטוטוריאל ובהרפתקה, בלחיצות. ‏node replaytest.mjs
import { createRequire } from 'module'; import { readFileSync, existsSync } from 'fs';
const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright'), ver=readFileSync(new URL('./src/registry.js',import.meta.url),'utf8').match(/version:'([^']+)'/)[1], url=v=>new URL(`./dragon-cards-${v}.html`,import.meta.url).href;
let n=0,bad=0; const b=await chromium.launch();
const KEYS={ jr:'dragon-cards-journey', j2:'dragon-cards-j2' };
async function open(w,h,tag){ const p=await (await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'})).newPage(); p.setDefaultTimeout(9000); const ok=(x,t)=>{ n++; if(!x){ bad++; console.log('✕',tag,t); } }; p.on('pageerror',e=>ok(0,e.message));
  const go=async(v,m)=>{ await p.goto(url(v)); await p.evaluate(()=>{ DC.speed=.05; }); await p.click('#'+m); }, data=m=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEYS[m]);
  const edit=(m,f,a)=>p.evaluate(([k,f,a])=>{ const x=JSON.parse(localStorage.getItem(k)); (0,eval)(f)(x,a); localStorage.setItem(k,JSON.stringify(x)); },[KEYS[m],f.toString(),a]);
  const ready=()=>p.waitForFunction(()=>{ document.querySelector('.react .no')?.click(); document.querySelector('#ok')?.click(); return DC.ui.state?.().ready; });
  const end=win=>p.evaluate(win=>{ document.querySelector('.guide .nx')?.click(); const S=DC.ui.S; delete S.join; delete S.les; S.over=win?0:1; document.querySelector('.endb').click(); },win);
  // מצב הקרב: מה שצריך להישאר זהה אחרי סגירה
  const state=()=>p.evaluate(()=>JSON.stringify([DC.ui.S.round,DC.ui.S.p.map(q=>[q.cls,q.pos,q.hp,q.lvl,q.hand,q.deck])]));
  return { p,ok,go,data,edit,ready,end,state }; }
// כל מצב: מגיעים לסוף, משחקים שוב כל קרב, וההתקדמות לא זזה
async function mode(m,w,h){ const { p,ok,go,data,edit,ready,end,state }=await open(w,h,m+' '+w), F=m==='jr'?'.jfights .fight':'.story .fight', pick=async i=>{ if(m==='j2') await p.click(`.rm${i+1}`); }, re=i=>m==='jr'?`.jfights .re[data-i="${i}"]`:'.story .re';
  await go(ver,m); const L=await p.evaluate(m=>(m==='jr'?DC.journey:DC.journey2).FIGHTS.filter(f=>!f.soon).length,m), info=i=>p.evaluate(([m,i])=>{ const J=m==='jr'?DC.journey:DC.journey2, F=J.FIGHTS[i], a=DC.ui.S, S=J.create(J.newRun(),i,5,{}); const k=P=>[P.cls,P.lvl,P.max,[...P.hand,...P.deck,...P.disc].sort().join()]; return [JSON.stringify(a.p.map(k).slice(0,1)),JSON.stringify(S.p.map(k).slice(0,1)),a.round]; },[m,i]);
  // שלושה הפסדים ברצף, "לנסות שוב" ו"למפה"
  await p.click(F); await ready(); for(let i=0;i<3;i++){ await end(0); await p.waitForSelector('.jlose'); ok(await p.textContent('#retry')==='לנסות שוב'&&await p.textContent('#tomap')==='למפה','כפתורי הפסד'); if(i<2){ await p.click('#retry'); await ready(); ok(await p.evaluate(()=>DC.ui.S.round)===1,'מההתחלה'); } }
  await p.click('#tomap'); ok(await p.textContent(F)==='להילחם'&&(await data(m)).run.next===0,'אחרי הפסדים: אותו קרב');
  await edit(m,(x,n)=>{ x.run.next=n; },L); await go(ver,m); if(m==='j2'){ await pick(1); await p.click('.rm1'); }
  for(let i=0;i<L;i++){ await pick(i); ok(await p.textContent(re(i))==='לשחק שוב','לשחק שוב '+i); await p.click(re(i)); await ready(); const x=await info(i); if(m==='j2'||i) ok(x[0]===x[1],`קרב ${i}: רמה, HP וחפיסה ${x[0]} ${x[1]}`); ok(x[2]===1||m==='jr','סבב 1'); await end(i%2); await p.waitForSelector(i%2?'.jwin':'.jlose'); if(i%2) ok(!await p.$('.jup,.jgains'),'בלי עליית רמה'); await p.click(i%2?'#tonext':'#tomap'); ok((await data(m)).run.next===L&&!(await data(m)).replay,'ההתקדמות לא זזה '+i); }
  // קרב של ההתקדמות וקרב חוזר, שניהם באמצע, כל אחד לבד
  await edit(m,(x)=>{ x.run.next=1; }); await go(ver,m); await p.click(F); await ready(); await p.click('.endb'); await ready(); const main=await state(); await go(ver,m); await pick(0); await p.click(re(0)); await ready(); const r0=await state(); ok(r0!==main,'קרב אחר'); await go(ver,m); ok(await p.evaluate(m=>!!({jr:DC.journeyUI,j2:DC.journey2UI})[m].going(),m),'להמשיך');
  if(m==='j2') await p.click('.rm2'); ok(await p.textContent(F)==='להמשיך','הקרב של ההתקדמות שמור'); await p.click(F); await ready(); ok(await state()===main,'הקרב של ההתקדמות זהה'); await go(ver,m); await pick(0); ok(await p.textContent(re(0))==='להמשיך','הקרב החוזר שמור'); await p.click(re(0)); await ready(); ok(await state()===r0,'הקרב החוזר זהה');
  // קרב חוזר אחר: שואלים פעם אחת
  await edit(m,x=>{ x.run.next=2; x.run.snap=null; }); await go(ver,m); await pick(1); await p.click(re(1)); await p.waitForSelector('.wipe'); await p.click('#hold1'); await ready(); ok(await state()===r0,'להמשיך את הישן'); await go(ver,m); await pick(1); await p.click(re(1)); await p.click('#hnew'); await ready(); ok(!await p.$('.wipe')&&(await data(m)).replay&&await state()!==r0,'התחיל קרב אחר'); await end(1); await p.waitForSelector('.jwin'); ok((await data(m)).run.next===2,'ההתקדמות נשארה'); await p.context().close(); }
// שמירות מגרסאות קודמות: באמצע קרב, ו"המסע נגמר"
async function old(m,v){ const { p,ok,go,data,edit,ready,end,state }=await open(390,844,m+' '+v), F=m==='jr'?'.jfights .fight':'.story .fight'; await p.goto(url(v)); if(!await p.$('#'+m)) return;
  await go(v,m); await p.click(F); await ready(); await p.waitForTimeout(150); const was=await state(); await go(ver,m); ok(await p.textContent(F)==='להמשיך'&&!await p.$('.jnote'),'באמצע קרב: להמשיך'); await p.click(F); await ready(); ok(await state()===was,'אותו קרב');
  // הגרסה הישנה עצמה מגיעה ל"המסע נגמר". בהרפתקה של 0.17.1 היה רק קרב 1
  const at=m==='j2'&&v==='0.17.1'?0:1;
  await p.evaluate(()=>localStorage.clear()); await go(v,m); await edit(m,(x,at)=>{ x.run.next=at; x.run.noLesson=1; },at); await go(v,m); for(let i=0;i<2;i++){ await p.click(F); await ready(); await end(0); await p.waitForSelector('.jlose'); await p.click('#tomap').catch(()=>{}); await p.waitForSelector('.jfights,.m2'); }
  ok((await data(m)).run.over===1,'המסע נגמר בגרסה הישנה'); await go(ver,m); const r=(await data(m)).run; ok(r.next===at&&await p.textContent(F)==='להילחם'&&!await p.$('.jnote'),'חוזר לקרב שבו הפסיד'); await p.click(F); await ready(); await end(1); await p.waitForSelector('.jwin'); ok((await data(m)).run.next===at+1,'וממשיך משם'); await p.context().close(); }
const jobs=[...[[390,844],[1280,800]].flatMap(([w,h])=>['jr','j2'].map(m=>()=>mode(m,w,h))),...['0.17.1','0.19'].filter(v=>existsSync(new URL(`./dragon-cards-${v}.html`,import.meta.url))).flatMap(v=>['jr','j2'].map(m=>()=>old(m,v)))];
await Promise.all(jobs.map(f=>f().catch(e=>{ bad++; console.log('✕',e.message.split('\n').slice(0,4).join(' '),e.stack.match(/replaytest.mjs:\d+:\d+/g)?.join()); })));
await b.close(); console.log(bad?bad+' נכשלו':n+' בדיקות של ניסיונות, שידור חוזר ושמירות עברו'); process.exit(bad?1:0);
