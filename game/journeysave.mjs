// שמירה מגרסה קודמת: כל הגרסאות עולות לאותו קישור, אז ההתקדמות חייבת לעבור. node journeysave.mjs [הגרסה הקודמת]
import { createRequire } from 'module';
import { readFileSync } from 'fs';
const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright');
const prev=process.argv[2]||'0.11', ver=readFileSync(new URL('./src/registry.js',import.meta.url),'utf8').match(/version:'([^']+)'/)[1];
const url=v=>new URL(`./dragon-cards-${v}.html`,import.meta.url).href;
const b=await chromium.launch(), p=await (await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})).newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
let n=0, bad=0; const ok=(x,t)=>{ n++; if(!x){ bad++; console.log('✕ '+t); } };
const go=async v=>{ await p.goto(url(v)); await p.evaluate(()=>{ DC.speed=.15; }); };
const ready=()=>p.waitForSelector('.endb:not([disabled])',{timeout:60000});
const units=()=>p.evaluate(()=>JSON.stringify(DC.ui.S.p.map(q=>[q.cls,q.pos,q.hp,q.hand])));
const stored=k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k), olds=k=>p.evaluate(k=>Object.keys(localStorage).filter(x=>x.startsWith(k+'-old-')).length,k);
const edit=(k,f)=>p.evaluate(([k,f])=>{ const x=JSON.parse(localStorage.getItem(k)); (0,eval)(f)(x); localStorage.setItem(k,JSON.stringify(x)); },[k,f.toString()]);
const note=async()=>(await p.$('.jnote span'))?await p.textContent('.jnote span'):'';
// עד 0.11.2 בוחרים שיפור אחרי קרב. מ-0.12 אין בחירה, ויש שיעור בקרב 1
const picks=/^0\.11/.test(prev);
const J='dragon-cards-journey', G='dragon-cards-save';
// בגרסה הקודמת: מדלגים על קרב 1, בוחרים שיפור, ועוצרים באמצע קרב 2. ועוד משחק 1 נגד 1 באמצע
await go(prev); await p.evaluate(()=>localStorage.clear()); await go(prev);
/* מ-0.20: מסך ראשי, דמויות, ואז זירה */ if(!await p.$('#go')){ await p.click('#duel'); await p.click('#next'); } await p.click('#go'); await p.click('#ok'); await ready(); const duel=await units();
await go(prev); await p.click('#jr'); await p.click('.jfights .skip'); if(picks){ await p.click('#topick').catch(()=>{}); await p.click('.rw[data-id=sword]'); await p.click('#take'); } await p.click('.jfights .fight'); await p.click('#ok'); await ready(); const fight=await units();
const keep=await p.evaluate(()=>JSON.stringify(localStorage));
// בגרסה החדשה הכול ממשיך
await go(ver); ok(!await note(),'בלי הודעה כשהכול מתאים'); ok((await p.textContent('.ver')).includes(ver),'מספר הגרסה במסך');
ok(!!await p.$('#duel em'),'אפשר להמשיך את ה-1 נגד 1');
await p.click('#jr'); ok(!await note(),'בלי הודעה במסע'); ok((await p.textContent('.jhero .jlv b'))==='3'&&!await p.$('.jchips'),'הרמה נשארה, והשיפורים לא מוצגים');
ok((await p.textContent('.jfights .fight'))==='להמשיך','אפשר להמשיך את הקרב'); await p.click('.jfights .fight'); await ready(); ok(await units()===fight,'אותו קרב, אותו מצב');
ok((await stored(J)).run.v===ver,'השמירה מסומנת בגרסה החדשה');
if(picks) ok(await p.evaluate(()=>DC.ui.S.p[0].st.some(x=>x.id==='rSword')),'בקרב שכבר התחיל השיפור נשאר');
// מי שעמד במסך הבחירה עובר ישר לקרב הבא, בלי שיפור. מי שבחר ועוד לא התחיל ממשיך בלעדיו
for(const took of picks?[0,1]:[]){ await go(prev); await p.evaluate(()=>localStorage.clear()); await go(prev); await p.click('#jr'); await p.click('.jfights .skip'); await p.click('#topick').catch(()=>{}); if(took){ await p.click('.rw[data-id=sword]'); await p.click('#take'); }
  await go(ver); await p.click('#jr'); if(took) await p.click('.jfights .fight'); await p.waitForSelector('#ok'); await p.click('#ok'); await ready();
  ok(await p.evaluate(()=>DC.journeyUI.run.next===1&&DC.journeyUI.run.pick===null&&DC.ui.S.p[0].lvl===3&&!DC.ui.S.p[0].st.length),took?'בחר שיפור: קרב 2 בלעדיו':'עמד במסך הבחירה: ישר לקרב 2'); }
// באמצע שיעור מ-0.12: הלוח והשלבים השתנו. עד תור 3 הקרב מתחיל מחדש עם הודעה, ומתור 4 הוא ממשיך כקרב רגיל. כך גם "לשחק שוב"
// השיעור לא השתנה (מ-0.13): פשוט ממשיכים אותו, בלי הודעה
await go(prev); const lv=await p.evaluate(()=>DC.journey.LESSON?.v); await go(ver); const same=lv===await p.evaluate(()=>DC.journey.LESSON.v);
if(same) for(const how of ['mid','replay']){ await go(prev); await p.evaluate(()=>localStorage.clear()); await go(prev); await p.click('#jr'); if(how==='replay'){ await p.click('.jfights .skip'); await p.locator('.jfights .replay,.jfights .re').first().click(); } else await p.click('.jfights .fight'); await p.waitForSelector('.game'); await p.waitForTimeout(400); const was=await units(), tip=await p.textContent('.guide p');
  await go(ver); await p.click('#jr'); ok(!await note(),how+': בלי הודעה'); await p.click(how==='mid'?'.jfights .fight':'.jfights .re'); await p.waitForSelector('.guide'); ok(await units()===was&&await p.textContent('.guide p')===tip,how+': אותו שלב בהדרכה'); }
// מי שסיים את קרב 2 כשקרב 3 עוד היה "בקרוב"
if(prev==='0.13'){ await go(prev); await p.evaluate(()=>localStorage.clear()); await go(prev); await p.click('#jr'); await p.click('.jfights .skip'); await edit(J,x=>{ x.run.next=2; x.run.snap=null; }); await go(prev); await p.click('#jr'); ok(!await p.$('.jfights .fight'),'ב-0.13 אין קרב 3'); await go(ver); await p.click('#jr'); ok(!await note(),'סיים קרב 2: בלי הודעה'); await p.click('.jfights .fight'); await p.click('#ok'); await ready(); ok(await p.evaluate(()=>DC.ui.S.p[1].cls==='basilisk'&&DC.ui.S.p[0].lvl===5),'סיים קרב 2 ב-0.13: ממשיך ל-Basilisk'); }
if(!picks&&!same) for(const how of ['mid','late','replay']){ await go(prev); await p.evaluate(()=>localStorage.clear()); await go(prev); await p.click('#jr'); if(how==='replay'){ await p.click('.jfights .skip'); await p.locator('.jfights .replay,.jfights .re').first().click(); } else await p.click('.jfights .fight'); await p.waitForSelector('.game'); await p.waitForTimeout(400);
  await p.evaluate(late=>{ const S=DC.ui.S; S.les.i=late?11:4; S.round=late?4:2; DC.ui.keep(); },how==='late'); const was=await units(); await go(ver); await p.click('#jr');
  if(how==='late'){ ok(!await note(),'שיעור 0.12 בתור 4: בלי הודעה'); await p.click('.jfights .fight'); await ready(); ok(await units()===was&&!await p.$('.guide'),'וממשיך מאותו מצב'); }
  else { ok((await note()).includes('הקרב שנשמר'),how+': הודעה אחת'); ok(await olds(J)>=1,how+': עותק בצד'); await p.click(how==='mid'?'.jfights .fight':'.jfights .re'); await p.waitForSelector('.game'); ok(await p.evaluate(()=>DC.ui.S.les?.i===0&&DC.ui.S.les.v===DC.journey.LESSON.v&&DC.ui.S.p[0].pos===DC.journey.LESSON.hero),how+': ההדרכה החדשה מההתחלה'); } }
const reset=async()=>{ await go(ver); await p.evaluate(k=>{ localStorage.clear(); Object.entries(JSON.parse(k)).forEach(([a,b])=>localStorage.setItem(a,b)); },keep); };
// קרב שמור שלא מתאים: ההתקדמות נשארת, הקרב מתחיל מחדש, ומודיעים
await reset(); await edit(J,x=>x.run.snap.S.p[0].hand.push('nocard')); await go(ver); await p.click('#jr');
ok((await note()).includes('הקרב שנשמר'),'הודעה על הקרב'); ok((await p.textContent('.jfights .fight'))==='להילחם'&&(await p.textContent('.jhero .jlv b'))==='3','ההתקדמות נשארה'); ok(await olds(J)===1,'עותק של הקרב הישן');
await go(ver); await p.click('#jr'); ok(!!await note(),'ההודעה נשארת עד שמאשרים'); await p.click('#jnok'); ok(!await note(),'ההודעה נסגרת'); await go(ver); await p.click('#jr'); ok(!await note(),'ולא חוזרת');
// מסע שלא מתאים בכלל
await reset(); await edit(J,x=>{ x.run.v='9.9'; }); await go(ver); await p.click('#jr');
ok((await note()).includes('מגרסה 9.9'),'הודעה על המסע'); ok((await p.textContent('.jhero .jlv b'))==='1','מסע חדש'); ok(await olds(J)===1,'עותק של המסע הישן');
// שמירה פגומה
await reset(); await p.evaluate(k=>localStorage.setItem(k,'{oops'),J); await go(ver); await p.click('#jr'); ok((await note()).includes('השמירה הקודמת'),'הודעה על שמירה פגומה'); ok(await olds(J)===1,'עותק של השמירה הפגומה');
// 1 נגד 1 שלא מתאים
await reset(); await edit(G,x=>{ x.v='9.9'; }); await go(ver); await p.click('#duel'); ok((await note()).includes('מגרסה 9.9'),'הודעה על משחק שמור'); ok(await olds(G)===1&&!await stored(G),'המשחק הישן הוזז הצדה'); await p.click('#gnok'); await go(ver); await p.click('#duel'); ok(!await note(),'ולא חוזרת');
errs.forEach(e=>console.log('שגיאה: '+e)); await b.close(); console.log(bad||errs.length?`${bad} כשלים, ${errs.length} שגיאות`:`${n-bad} מתוך ${n} עברו (${prev} ← ${ver})`); process.exit(bad||errs.length?1:0);
