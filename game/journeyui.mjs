// בדיקה בלחיצות של המסע: משחקים את שני הקרבות במסך, כמו שחקן. node journeyui.mjs phone|small|desk|lap [תיקייה לצילומים]
import { createRequire } from 'module';
const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright');
import { readFileSync } from 'fs';
const size=process.argv[2]||'phone', dir=process.argv[3], V={ phone:[390,844], small:[360,740], desk:[1440,900], lap:[1280,720] }[size];
const ver=readFileSync('src/registry.js','utf8').match(/version\s*[:=]\s*'([^']+)'/)[1], url='file://'+process.cwd()+`/dragon-cards-${ver}.html`;
const b=await chromium.launch(), ctx=await b.newContext({ viewport:{width:V[0],height:V[1]}, isMobile:V[0]<900, hasTouch:V[0]<900, deviceScaleFactor:dir?2:1, reducedMotion:'reduce' });
const p=await ctx.newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
let fails=0; const ok=(x,t)=>{ if(!x){ fails++; console.log('✗ '+t); } };
const shots=new Set(), shot=async n=>{ if(dir&&!shots.has(n)){ shots.add(n); await p.screenshot({path:`${dir}/${size}-${n}.png`}); } };
// אין גלילה לצדדים, וכל מה שלוחצים עליו בגודל 44px לפחות
const layout=async where=>{ const r=await p.evaluate(()=>{ const bad=[...document.querySelectorAll('button:not([disabled])')].filter(b=>{ const r=b.getBoundingClientRect(), s=getComputedStyle(b); return r.width&&s.visibility!=='hidden'&&!b.closest('.hand,.sheet')&&!b.classList.contains('lvb')&&!b.matches('.pan .chip,.pan .slots')&&(r.height<43.5||r.width<43.5); }).map(b=>b.className+' '+b.textContent.trim().slice(0,20)+' '+Math.round(b.getBoundingClientRect().width)+'x'+Math.round(b.getBoundingClientRect().height)); return { over:document.documentElement.scrollWidth-innerWidth, bad }; });
  ok(r.over<=0,`${where}: גלילה לצדדים ${r.over}px`); ok(!r.bad.length,`${where}: כפתורים קטנים ${r.bad.join(' | ')}`); };
const state=()=>p.evaluate(()=>{ const U=DC.ui, S=U.S, E=DC.engine; const scr=document.querySelector('.screen'); return { jr:DC.journeyUI.run, scr:scr?.className||'', modal:!!document.querySelector('.react,.modal'), ready:!!document.querySelector('.endb:not([disabled])')&&!!S&&S.turn===0&&S.over===null, over:S?.over??null }; });
// תור של השחקן: היריב הרגיל בוחר פעולה, והבדיקה מבצעת אותה בלחיצות
let multiT=0, tipSeen=new Set();
async function step(){
  const t=await p.$eval('.tip span',x=>x.textContent).catch(()=>null); if(t){ tipSeen.add(t); await shot('tip'+tipSeen.size); await layout('הסבר'); }
  const m=await p.evaluate(()=>{ const U=DC.ui, S=U.S, E=DC.engine, acts=E.legal(S,0).filter(a=>a.k!=='m'||DC.ai.normal); const a=DC.ai.normal(E.clone(S),0); if(!a||a.k==='e') return null; const P=S.p[0]; const def=a.k==='m'?null:E.defOf(P,a); return { a, t:a.t??E.foe(S,0), pick:def?.pick||null, range:def?.range||0, pos:S.p.map(q=>q.pos), multi:S.p.length>2, i:a.k==='c'?P.hand.indexOf(a.id):-1 }; });
  if(!m){ await p.click('.endb'); return; }
  const { a }=m, q=a.k==='c'?`.hand .card[data-i="${m.i}"]`:`.ab[data-x="${a.k==='m'?'move':a.id}"]`;
  // קלפים חופפים: נוגעים בקצה הגלוי
  if(a.k==='c') await p.$eval(q,x=>x.click()); else await p.click(q);
  const cell=to=>p.click(`.cell[data-p="${to}"]`,{ force:true });
  if(a.k==='m'||m.pick){ if(a.to!==undefined){ await cell(a.to); const still=await p.$('.sheet .btn.go'); if(still) await still.click(); } else { const go=await p.$('.sheet .btn.go'); if(go) await go.click(); } }
  else if(m.range){ const t=m.t??1; if(m.multi){ multiT++; const f=await p.evaluate(()=>DC.ui.foe); if(f!==t) await cell(m.pos[t]); if(await p.evaluate(()=>DC.ui.foe)!==t){ ok(false,'המטרה לא עברה: '+JSON.stringify([m, await p.evaluate(()=>({foe:DC.ui.foe,sheet:document.querySelector('.sheet')?.innerText,pos:DC.ui.S.p.map(q=>[q.pos,q.hp])}))])); await p.screenshot({path:'/tmp/claude-0/s/074457347785/scratchpad/bad.png'}); process.exit(1); } await shot('target'); if(multiT<3) await layout('בחירת מטרה'); } await cell(m.pos[t]); }
  else { const go=await p.$('.sheet .btn.go'); if(go) await go.click(); }
  const left=await p.$('.sheet .x'); if(left){ await left.click(); await p.click('.endb'); } }
async function fight(n){ let steps=0, idle=0, shotT=0;
  await p.waitForSelector('.game, #ok'); if(await p.$('#ok')){ await shot(`mull${n}`); await layout('יד פתיחה'); ok(await p.$$eval('.mull .kept',x=>x.length)===2,'שני קלפים נשארים ביד הפתיחה'); await p.click('#ok'); }
  for(;;){ const s=await state(); if(s.scr.includes('jwin')||s.scr.includes('jlose')) return s.scr;
    const react=await p.$('.react'); if(react){ await shot(`react${n}`); const t=await p.$eval('.react .tip span',x=>x.textContent).catch(()=>null); if(t){ tipSeen.add(t); await shot('react-tip'); await layout('Reaction'); }
      const c=await p.$('.react .card'); c?await c.click():await p.click('.react .no'); continue; }
    if(s.ready){ idle=0; if(shotT++===0){ await shot(`fight${n}`); await layout(`קרב ${n}`); } if(steps++>600) return 'stuck'; await step(); await p.waitForTimeout(60); }
    else { if(idle++>600) return 'stuck'; await p.waitForTimeout(100); } } }
await p.goto(url); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.evaluate(()=>{ DC.speed=.15; DC.rules; });
await shot('menu'); await layout('תפריט'); ok(await p.$$eval('.side',x=>x.length)===4,'4 דמויות ב-1 נגד 1');
await p.click('#jr'); await shot('map'); await layout('מסך מסע'); ok(await p.$$eval('.jfights li',x=>x.length)===4,'ארבעה קרבות'); ok(await p.$$eval('.jfights li.soon',x=>x.length)===2,'שניים בקרוב');
await p.click('.jfights .fight'); await p.waitForSelector('.game');
ok((await p.textContent('.tip span').catch(()=>''))?.includes('Move'),'ההסבר הראשון הוא Move');
// סגירת הדף באמצע קרב: חוזרים לאותו מצב
await p.waitForSelector('.endb:not([disabled])'); const before=await p.evaluate(()=>JSON.stringify(DC.ui.S.p.map(q=>[q.cls,q.pos,q.hp])));
await p.waitForSelector('.endb:not([disabled])'); await p.reload(); await p.evaluate(()=>{ DC.speed=.15; }); await p.click('#jr'); ok((await p.textContent('.jfights .fight'))==='להמשיך','כפתור להמשיך אחרי סגירה'); await p.click('.jfights .fight'); await p.waitForSelector('.game');
ok(await p.evaluate(()=>JSON.stringify(DC.ui.S.p.map(q=>[q.cls,q.pos,q.hp])))===before,'אותו מצב אחרי סגירה');
let wins=0, tries=0;
for(let n=1;n<=2;n++){ if(n>1) await p.click('.jfights .fight'); let r=await fight(n); tries++;
  while(r.includes('jlose')){ await shot('lose'); await layout('הפסד'); console.log(`הפסד בקרב ${n}`); if(await p.evaluate(()=>DC.journeyUI.run.over)) break; await p.click('#retry'); r=await fight(n); tries++; }
  ok(r.includes('jwin'),`קרב ${n}: ${r}`); if(!r.includes('jwin')) break; wins++; await shot(`win${n}`); await layout('ניצחון');
  await p.click('#topick'); await shot(`pick${n}`); await layout('פרס'); ok(await p.$$eval('.rw',x=>x.length)===3,'שלושה שיפורים');
  // הפרס נשמר גם אם סוגרים לפני הבחירה
  if(n===1){ await p.reload(); await p.evaluate(()=>{ DC.speed=.15; }); await p.click('#jr'); ok(!!await p.$('.jpick'),'מסך הפרס חוזר אחרי סגירה'); }
  await p.click('.rw'); await p.click('#take'); await shot(`map${n}`); await layout('מסע אחרי פרס'); }
ok(wins===2,'שני ניצחונות');
if(wins===2){ const run=await p.evaluate(()=>DC.journeyUI.run); ok(run.next===2&&run.got.length===2,'התקדמות: '+JSON.stringify(run)); ok(!await p.$('.jfights .fight'),'אין כפתור לקרב שעוד לא קיים'); }
ok(await p.evaluate(()=>!!localStorage.getItem('dragon-cards-before-lock')),'הסימון "שיחק לפני הנעילות"');
console.log(`${size}: ${wins} ניצחונות ב-${tries} נסיונות, ${multiT} בחירות מטרה, הסברים: ${[...tipSeen].length}`); [...tipSeen].forEach(t=>console.log('  '+t));
errs.forEach(e=>console.log('שגיאה: '+e)); await b.close(); console.log(fails||errs.length?`${fails} כשלים, ${errs.length} שגיאות`:'עבר'); process.exit(fails||errs.length?1:0);
