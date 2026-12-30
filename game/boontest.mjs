// השיפור לצוות לפני קרב הדרקון, והסוף של ההרפתקה, בלחיצות: אחרי קרב 5, מי שכבר ניצח בו ב-0.21.1, החלפה מהמפה, אחרי הפסד ובשידור חוזר, מה הוא עושה בקרב, ניצחון, מסך הסיום, מפה שהושלמה ולשחק שוב.
// node boontest.mjs [390x844,360x640,1280x800,1440x900] [תיקייה|-]
import { createRequire } from 'module'; import fs from 'node:fs';
const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright');
const [,,sz='390x844,360x640,1280x800,1440x900',dir='-']=process.argv, ver=/version:'([^']+)'/.exec(fs.readFileSync('src/registry.js','utf8'))[1], url='file://'+process.cwd()+`/dragon-cards-${ver}.html`; if(dir!=='-') fs.mkdirSync(dir,{recursive:true});
const TEXT={ hp:'עוד 4 HP לכל אחד', card:'עוד קלף ביד הפתיחה לכל אחד', ac:'AC +1 לכל אחד' }, END='Cinderwing נופל, והאבן נסדקת. על צווארו קולר ברזל. מישהו החזיק אותו, ויש עוד שש גחלים.';
const b=await chromium.launch(); let fails=0, n=0;
await Promise.all(sz.split(',').map(async s=>{ const [w,h]=s.split('x').map(Number), c=await b.newContext({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900,deviceScaleFactor:dir==='-'?1:2}), p=await c.newPage(); p.setDefaultTimeout(12000);
  const ok=(x,t)=>{ n++; if(!x){ fails++; console.log('✗',s,t); } }, shot=async k=>{ if(dir!=='-') await p.screenshot({path:`${dir}/${s}-${k}.png`}); };
  p.on('pageerror',e=>ok(0,e.message)); p.on('console',m=>m.type()==='error'&&ok(0,m.text()));
  // מסך בלי גלילה, הכול בתוך החלון, בלי חפיפות, וכפתורים 44px
  const fit=async(k,q)=>{ const r=await p.evaluate(q=>{ const o=[], l=[...document.querySelectorAll(q)].filter(e=>e.getBoundingClientRect().width), r=e=>e.getBoundingClientRect(), S=document.querySelector('.screen'); if(document.scrollingElement.scrollHeight>innerHeight+1||S.scrollHeight>S.clientHeight+1) o.push('גלילה '+S.scrollHeight+'>'+S.clientHeight); l.forEach((e,i)=>{ const a=r(e); if(a.left<-1||a.right>innerWidth+1||a.top<-1||a.bottom>innerHeight+1) o.push('בחוץ '+e.className); if(e.scrollWidth>e.clientWidth+1&&!/slain/.test(e.className)) o.push('נחתך '+e.className); l.slice(i+1).forEach(f=>{ const z=r(f); if(!e.contains(f)&&Math.min(a.right,z.right)-Math.max(a.left,z.left)>2&&Math.min(a.bottom,z.bottom)-Math.max(a.top,z.top)>2) o.push('חפיפה '+(e.className||e.tagName)+' + '+(f.className||f.tagName)); }); if(e.tagName==='BUTTON'&&(a.height<43.5||a.width<43.5)) o.push('קטן '+e.className); }); return o; },q); ok(!r.length,k+': '+r.join(' | ')); };
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dragon-cards-j2')));
  const put=(next,v,boon)=>p.evaluate(([next,v,boon])=>{ const r={ ...DC.journey2.newRun(), v:v||DC.version, next, snap:null }; if(boon) r.boon=boon; localStorage.setItem('dragon-cards-j2',JSON.stringify({ tips:{ off:1, seen:{}, v:2 }, note:null, run:r })); },[next,v,boon]);
  const go=async()=>{ await p.reload(); await p.evaluate(()=>{ DC.speed=.05; }); await p.click('#j2'); };
  const ready=()=>p.waitForFunction(()=>DC.ui.state?.().ready&&!DC.dragonUI.stage);
  const force=win=>p.evaluate(win=>{ const S=DC.ui.S; S.over=win?0:1; for(const P of S.p) if(P.side===(win?1:0)) P.hp=0; document.querySelector('.endb').click(); },win);
  // מה הקרב באמת נותן, מול אותו קרב בלי שיפור. ה-Fighter כבר שלף את הקלף של התור הראשון
  const party=()=>p.evaluate(()=>{ const S=DC.ui.S, E=DC.duo.engine; return S.p.slice(0,3).map(P=>({ max:P.max, ac:E.AC(P), n:P.hand.length })); }), plus=async(k,d)=>{ const b0=await p.evaluate(()=>{ const S=DC.journey2.create(DC.journey2.newRun(),5,3,{}), E=DC.duo.engine; return S.p.slice(0,3).map(P=>({ max:P.max, ac:E.AC(P), n:P.hand.length })); }), g=await party(); ok(g.every((x,i)=>x.max===b0[i].max+(d==='hp'?4:0)&&x.ac===b0[i].ac+(d==='ac'?1:0)&&x.n===b0[i].n+(d==='card'?1:0)+(i?0:1)),k+' '+d+' '+JSON.stringify([b0,g])); };
  const pick=async(k,on)=>{ await p.waitForSelector('.boons'); ok((await p.$$('.bopt')).length===3&&(await p.$$('.boons .trio .fig')).length===3,'שלוש אפשרויות'); for(const id in TEXT) ok((await p.textContent(`.bopt[data-b=${id}]`)).trim()===TEXT[id],'טקסט '+id+': '+await p.textContent(`.bopt[data-b=${id}]`)); ok(await p.$$eval('.bopt[aria-pressed=true]',l=>l.map(x=>x.dataset.b).join())===(on||''),'מה מסומן: '+on); await fit('בחירה','.boons h1,.boons .jh,.boons .trio,.bopt'); await p.click(`.bopt[data-b=${k}]`); };
  try{ await p.goto(url); await p.evaluate(()=>localStorage.clear());
    // אחרי ניצחון בקרב 5: מסך הניצחון, ואז הבחירה
    await put(4); await go(); ok(!await p.$('.boons')&&!await p.$('#bnsw'),'לפני קרב 5 אין בחירה'); await p.click('.story .fight'); await ready(); await force(1); await p.click('#tonext'); await p.waitForSelector('.boons'); await shot('boons'); await pick('card'); await p.waitForSelector('.m2'); ok((await saved()).run.boon==='card','הבחירה נשמרה'); ok((await p.textContent('#bnsw')).includes(TEXT.card),'הבחירה על המפה'); await fit('מפה עם בחירה','.m2 h1,.cut,.story h2,.story p,.story .btn,#bnsw,.m2row .chip'); await shot('map');
    await p.click('.story .fight'); await ready(); await plus('קרב','card'); await p.evaluate(()=>DC.ui.leave());
    // ניצח בקרב 5 בגרסה קודמת: הבחירה נפתחת עם המפה. יציאה בלי לבחור: היא חוזרת
    await put(5,'0.21.1'); await go(); await p.waitForSelector('.boons'); await go(); await pick('hp'); await p.waitForSelector('.m2'); await go(); ok(!await p.$('.boons')&&(await p.textContent('#bnsw')).includes(TEXT.hp),'אחרי הבחירה לא שואל שוב');
    // החלפה מהמפה, ואז אחרי הפסד
    await p.click('#bnsw'); await pick('ac','hp'); await p.waitForSelector('.m2'); await p.click('.story .fight'); await ready(); await plus('אחרי החלפה','ac'); ok(await p.evaluate(()=>[...document.querySelectorAll('.plt .acb')].length>0),'מגן AC');
    await force(0); await p.waitForSelector('.jlose'); await fit('הפסד','.jlose h2,.jlose .jh,.jlose .btn,#bnsw'); await shot('lose'); await p.click('#bnsw'); await pick('hp','ac'); await ready(); await plus('אחרי הפסד','hp'); ok(await p.evaluate(()=>DC.ui.S.round===1),'קרב חדש');
    // שמירה באמצע: אותו צוות
    await go(); ok(!await p.$('#bnsw'),'באמצע קרב אי אפשר להחליף'); await p.click('.story .fight'); await ready(); await plus('אחרי חזרה','hp');
    // ניצחון: מסך הסיום, ומפה שהושלמה
    await force(1); await p.waitForSelector('.jend2'); await p.waitForTimeout(100); ok(await p.textContent('.jend2 .jh')===END,'הטקסט של הסיום'); ok((await p.$$('.jend2 .trio .fig')).length===3&&!!await p.$('.slain svg'),'הדרקון ושלושת הגיבורים'); await fit('סיום','.jend2 h1,.slain,.jend2 .trio,.jend2 .jh,.jend2 .btn'); await shot('end'); await p.click('#tomap'); await p.waitForSelector('.m2.alldone'); ok((await p.$$('.rm.done')).length===6&&(await p.textContent('.m2all')).includes('ההרפתקה הושלמה'),'המפה הושלמה'); await fit('מפה שהושלמה','.m2 h1,.m2all,.cut,.story h2,.story p,.story .btn,#bnsw,.m2row .chip'); await shot('done');
    await go(); ok(await p.$('.m2.alldone')&&(await saved()).run.next===6,'נשאר אחרי סגירה');
    for(let i=0;i<6;i++){ await p.click(`.rm${i+1}`); ok(await p.$('.story .re'),'לשחק שוב קרב '+(i+1)); ok(!!await p.$('#bnsw')===(i===5),'החלפה רק בקרב 6: '+(i+1)); }
    await p.click('#bnsw'); await pick('card','hp'); await p.waitForSelector('.m2'); await p.click('.rm6'); await p.click('.story .re'); await ready(); await plus('שוב','card'); await force(0); await p.waitForSelector('.jlose'); await p.click('#retry'); await ready(); await force(1); await p.waitForSelector('.jend2'); await p.click('#tomap'); ok((await saved()).run.next===6,'ניצחון חוזר לא משנה התקדמות');
    // בחירה לא מוכרת בשמירה: נשאל שוב. מסע חדש: בלי בחירה
    await put(5,0,'zzz'); await go(); ok(await p.$('.boons'),'בחירה לא מוכרת'); await pick('ac'); await p.click('#restart'); await p.click('.menum #yes,.modal #yes'); await p.waitForSelector('.rm1.cur'); ok(!(await saved()).run.boon,'מסע חדש בלי בחירה');
  }catch(e){ ok(0,e.message.split('\n').slice(0,4).join(' ')); await shot('ERR'); }
  await c.close(); }));
await b.close(); console.log(fails?fails+' נכשלו':n+' בדיקות עברו'); process.exit(fails?1:0);
