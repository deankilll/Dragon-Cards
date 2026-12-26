// בדיקה בלחיצות של המסע: מסע שלם, ארבעת הקרבות, בלחיצות אמיתיות (בלי force), ושמירה וחזרה באמצע כל קרב. node journeyui.mjs phone|small|desk|lap [תיקייה לצילומים]
// השחקן הוא היריב הרגיל, ורואה משבצות מסומנות כמו ב-journeysim.mjs. מסע שנגמר בהפסד ממשיך מאותו קרב, ונכתב בסוף
import { createRequire } from 'module';
const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright');
import { readFileSync } from 'fs';
const size=process.argv[2]||'phone', dir=process.argv[3], V={ phone:[390,844], small:[360,740], desk:[1440,860], lap:[1280,720] }[size];
const ver=readFileSync('src/registry.js','utf8').match(/version\s*[:=]\s*'([^']+)'/)[1], url='file://'+process.cwd()+`/dragon-cards-${ver}.html`;
const b=await chromium.launch(), ctx=await b.newContext({ viewport:{width:V[0],height:V[1]}, isMobile:V[0]<900, hasTouch:V[0]<900, deviceScaleFactor:dir?2:1, reducedMotion:'reduce' });
const p=await ctx.newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
let fails=0; const ok=(x,t)=>{ if(!x){ fails++; console.log('✗ '+t); } };
const shots=new Set(), shot=async n=>{ if(dir&&!shots.has(n)){ shots.add(n); await p.screenshot({path:`${dir}/${size}-${n}.png`}); } };
// אין גלילה לצדדים, וכל מה שלוחצים עליו בגודל 44px לפחות
const layout=async where=>{ const r=await p.evaluate(()=>{ const bad=[...document.querySelectorAll('button:not([disabled])')].filter(b=>{ const r=b.getBoundingClientRect(), s=getComputedStyle(b); return r.width&&s.visibility!=='hidden'&&!b.closest('.hand,.sheet')&&!b.classList.contains('lvb')&&!b.matches('.pan .chip,.pan .slots')&&(b.offsetHeight<44||b.offsetWidth<44); }).map(b=>b.className+' '+b.textContent.trim().slice(0,20)+' '+b.offsetWidth+'x'+b.offsetHeight); return { over:document.documentElement.scrollWidth-innerWidth, bad }; });
  ok(r.over<=0,`${where}: גלילה לצדדים ${r.over}px`); ok(!r.bad.length,`${where}: כפתורים קטנים ${r.bad.join(' | ')}`); };
const state=()=>p.evaluate(()=>{ const U=DC.ui, S=U.S, E=DC.engine; const scr=document.querySelector('.screen'); return { jr:DC.journeyUI.run, scr:scr?.className||'', modal:!!document.querySelector('.react,.modal'), ready:!!document.querySelector('.endb:not([disabled])')&&!!S&&S.turn===0&&S.over===null, over:S?.over??null }; });
// תור של השחקן: היריב הרגיל בוחר פעולה, והבדיקה מבצעת אותה בלחיצות
let multiT=0, tipSeen=new Set(), tipAt={}, news=0, marks=0, resumed=0;
async function step(){
  const u=await p.$('.unl'); if(u){ await shot('new'+(++news)); await p.waitForSelector('.unl',{state:'detached'}); }
  const t=await p.$eval('.guide p',x=>x.textContent).catch(()=>null); if(t&&!tipSeen.has(t)){ tipSeen.add(t); await shot('tip'+tipSeen.size); await layout('הסבר'); }
  const w=await p.evaluate(()=>{ const S=DC.ui.S, z=S.zones.find(z=>DC.zones[z.id].warn); return z&&{ id:z.id, n:DC.engine.cellsOf(z.cells).length, wi:document.querySelectorAll('.wi').length, wl:[...document.querySelectorAll('.wl')].map(x=>x.textContent), z:document.querySelectorAll('.cell.z-'+z.id).length, pose:document.querySelector('.tok.boss').dataset.pose }; });
  if(w){ marks++; ok(w.wi===w.n&&w.z===w.n,'סימון חסר '+JSON.stringify(w)); ok(w.wl.length<=1&&w.wl.every(x=>x==='אחרי התור שלך'),'מתי: '+w.wl); ok(w.pose==='up'||w.pose==='','תנוחה '+w.pose); await shot('mark-'+w.id); await layout('סימון'); }
  const m=await p.evaluate(()=>{ const U=DC.ui, S=U.S, E=DC.engine, h=E.harms; E.harms=(S,z,w)=>DC.zones[z.id].warn?S.p[z.src].side!==S.p[w].side:h(S,z,w); const a=DC.ai.normal(E.clone(S),0); E.harms=h; if(!a||a.k==='e') return null; const P=S.p[0]; const def=a.k==='m'?null:E.defOf(P,a); return { a, t:a.t??E.foe(S,0), pick:def?.pick||null, range:def?.range||0, pos:S.p.map(q=>q.pos), multi:S.p.length>2, i:a.k==='c'?P.hand.indexOf(a.id):-1 }; });
  if(!m){ await p.click('.endb'); return; }
  const { a }=m, q=a.k==='c'?`.hand .card[data-i="${m.i}"]`:`.ab[data-x="${a.k==='m'?'move':a.id}"]`;
  // קלפים חופפים: נוגעים בקצה הגלוי
  // הבועה יכולה לכסות קלף: אז סוגרים אותה ב"הבנתי", כמו שחקן
  const tap=async(q,o={})=>{ try{ await p.click(q,{ timeout:1500, ...o }); }catch(e){ const nx=await p.$('.guide .nx'); if(!nx){ console.log(String(e).slice(0,700)); await p.screenshot({path:`/tmp/bad-${size}.png`}); throw e; } await nx.click(); await p.click(q,{ timeout:3000, ...o }); } };
  await tap(q,a.k==='c'?{ position:{ x:12, y:60 } }:{});
  const cell=to=>tap(`.cell[data-p="${to}"]`);
  if(a.k==='m'||m.pick){ if(a.to!==undefined){ await cell(a.to); const still=await p.$('.sheet .btn.go'); if(still) await still.click(); } else { const go=await p.$('.sheet .btn.go'); if(go) await go.click(); } }
  else if(m.range){ const t=m.t??1; if(m.multi){ multiT++; const f=await p.evaluate(()=>DC.ui.foe); if(f!==t) await cell(m.pos[t]); if(await p.evaluate(()=>DC.ui.foe)!==t){ ok(false,'המטרה לא עברה: '+JSON.stringify([m, await p.evaluate(()=>({foe:DC.ui.foe,sheet:document.querySelector('.sheet')?.innerText,pos:DC.ui.S.p.map(q=>[q.pos,q.hp])}))])); await p.screenshot({path:'/tmp/bad.png'}); process.exit(1); } await shot('target'); if(multiT<3) await layout('בחירת מטרה'); } await cell(m.pos[t]); }
  else { const go=await p.$('.sheet .btn.go'); if(go) await go.click(); }
  const left=await p.$('.sheet .x'); if(left){ await left.click(); await p.click('.endb'); } }
const back=new Set(); let noted=0;
// אחרי קרב: המפה, הקרב הבא בולט, שום קרב לא מתחיל לבד
async function toFight(k){ await p.waitForSelector('.jfights'); await p.waitForTimeout(500); ok(!await p.$('.game, #ok'),'קרב לא מתחיל לבד'); ok(await p.$$eval('.jfights .cur em',l=>l.length===1&&l[0].textContent==='הקרב הבא'),'הקרב הבא מסומן'); ok(await p.$$eval('.jfights .done',l=>l.length)===k-1,'קרבות שניצחתי מסומנים'); await shot('map'+k); await layout('מפה'); await p.click('.jfights .fight'); await p.waitForSelector('#ok,.game'); }
async function fight(n){ let steps=0, idle=0, shotT=0;
  await p.waitForSelector('.game, #ok'); if(await p.$('#ok')){ await shot(`mull${n}`); await layout('יד פתיחה'); ok(await p.$$eval('.mull .kept',x=>x.length)===(n===2?2:0),'שני קלפים נשארים ביד הפתיחה'); await p.click('#ok'); }
  for(;;){ const s=await state(); if(/jwin|jlose|jend/.test(s.scr)) return s.scr;
    const react=await p.$('.react'); if(react){ await shot(`react${n}`); const t=await p.$eval('.react .guide p',x=>x.textContent).catch(()=>null); if(t){ tipSeen.add(t); await shot('react-tip'); await layout('Reaction'); }
      const c=await p.$('.react .card'); c?await c.click():await p.click('.react .no'); continue; }
    if(s.ready){ idle=0; if(shotT++===0){ await shot(`fight${n}`); await layout(`קרב ${n}`); }
      // סוגרים את הדף באמצע הקרב, וחוזרים לאותו מצב בדיוק. בבוסים כשיש סימון על הלוח
      if(!back.has(n)&&(n>2?await p.evaluate(()=>DC.ui.S.zones.some(z=>DC.zones[z.id].warn)):shotT>1)){ back.add(n); if(n>2){ const t=await p.$eval('.guide p',x=>x.textContent).catch(()=>null); ok(!!t||!!await p.$('.mnote'),`קרב ${n}: משפט בסימון הראשון`); if(t){ tipSeen.add(t); await shot('bosstip'+n); await layout('הסבר בוס'); } } const st=()=>p.evaluate(()=>JSON.stringify([DC.ui.S.p.map(q=>[q.cls,q.pos,q.hp,q.hand,q.st]),DC.ui.S.zones])), was=await st(); await p.reload(); await p.evaluate(()=>{ DC.speed=.15; }); await p.click('#jr'); ok((await p.textContent('.jfights .fight'))==='להמשיך',`קרב ${n}: כפתור להמשיך`); await p.click('.jfights .fight'); await p.waitForSelector('.endb:not([disabled])'); ok(await st()===was,`קרב ${n}: אותו מצב אחרי חזרה`); resumed++; continue; }
      // כל תור עם סימון: יש משפט על המסך, מהמדריך או מעל הלוח
      if(await p.evaluate(()=>DC.ui.S.zones.some(z=>DC.zones[z.id].warn)&&!DC.ui.picked&&!document.querySelector('.unl,.pop,.sheet'))){ const x=await p.evaluate(()=>{ const m=document.querySelector('.mnote'), g=document.querySelector('.guide p'), can=!DC.engine.moveBlocked(DC.ui.S,0)||DC.ui.S.p[0].a; return { m:m&&getComputedStyle(m).visibility!=='hidden'?m.textContent:'', g:g?.textContent||'', can, st:DC.ui.state(), P:[DC.ui.S.p[0].a,DC.ui.S.p[0].pos,DC.ui.S.p[0].m,DC.ui.S.p[0].hp], z:DC.ui.S.zones.filter(z=>DC.zones[z.id].warn).map(z=>[z.id,z.cells,z.src]), mb:DC.engine.moveBlocked(DC.ui.S,0), hs:DC.ui.S.p[0].st.map(s=>s.id), mu:DC.ui.S.p[0].mu, el:!!m, o:[...document.querySelectorAll('.react,.modal,.stepbar,.dice.on,.endb[disabled]')].map(e=>e.className) }; }); ok(x.m||/הסימון/.test(x.g)||!x.can,'בלי משפט על הסימון '+JSON.stringify(x)); if(x.m){ noted++; if(noted<3) { await shot('mnote'+noted); await layout('משפט סימון'); } } }
      if(steps++>600) return 'stuck'; await step(); await p.waitForTimeout(60); }
    else { if(idle++>600) return 'stuck'; await p.waitForTimeout(100); } } }
await p.goto(url); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.evaluate(()=>{ DC.speed=.15; DC.rules; });
await shot('menu'); await layout('תפריט'); ok(await p.$$eval('.side',x=>x.length)===4,'4 דמויות ב-1 נגד 1');
await p.click('#jr'); await shot('map'); await layout('מסך מסע'); ok(await p.$$eval('.jfights li',x=>x.length)===4,'ארבעה קרבות'); ok(!await p.$('.jfights li.soon'),'אין יותר בקרוב'); ok(await p.$$eval('.jfights .fig',x=>x.length)===4,'דמות לכל קרב');
await p.click('.jfights .fight'); await p.waitForSelector('.gside'); await p.click('.gside'); await p.waitForSelector('.game');
ok(!await p.$('.game.les'),'דילוג על ההדרכה');
// סגירת הדף באמצע קרב: חוזרים לאותו מצב
await p.waitForSelector('.endb:not([disabled])'); const before=await p.evaluate(()=>JSON.stringify(DC.ui.S.p.map(q=>[q.cls,q.pos,q.hp])));
await p.waitForSelector('.endb:not([disabled])'); await p.reload(); await p.evaluate(()=>{ DC.speed=.15; }); await p.click('#jr'); ok((await p.textContent('.jfights .fight'))==='להמשיך','כפתור להמשיך אחרי סגירה'); await p.click('.jfights .fight'); await p.waitForSelector('.game');
ok(await p.evaluate(()=>JSON.stringify(DC.ui.S.p.map(q=>[q.cls,q.pos,q.hp])))===before,'אותו מצב אחרי סגירה');
let wins=0, tries=0, saved=0;
for(let n=1;n<=4;n++){ const had=tipSeen.size; let r=await fight(n); tries++; if(n>1) ok(tipSeen.size-had<=3,`קרב ${n}: יותר מ-3 הסברים חדשים: ${[...tipSeen].slice(had).join(' | ')}`);
  while(r.includes('jlose')){ await shot('lose'); await layout('הפסד'); console.log(`הפסד בקרב ${n}`); if(await p.evaluate(()=>DC.journeyUI.run.over)){ ok((await p.textContent('.jlose h2'))==='המסע נגמר','מסע שנגמר'); ok((await p.textContent('#retry'))==='מסע חדש','כפתור מסע חדש אחרי הפסד'); if(saved++>3) break; await p.evaluate(()=>{ const k='dragon-cards-journey', x=JSON.parse(localStorage.getItem(k)); x.run.over=0; x.run.second=1; localStorage.setItem(k,JSON.stringify(x)); }); await p.reload(); await p.evaluate(()=>{ DC.speed=.15; }); await p.click('#jr'); await p.click('.jfights .fight'); } else { ok(!await p.$('#retry'),'אחרי הפסד רק כפתור למפה'); await p.click('#tomap'); await toFight(n); } r=await fight(n); tries++; }
  if(n===4){ ok(r.includes('jend'),`קרב 4: ${r}`); if(!r.includes('jend')) break; wins++; await shot('end'); await layout('סוף המסע'); ok(await p.$$eval('.jfoes li',x=>x.length)===4,'ארבעת היריבים במסך הסיום'); await p.click('#tomap'); await shot('map-end'); ok((await p.textContent('#restart'))==='מסע חדש','כפתור מסע חדש בסוף'); await layout('מסך מסע אחרי הסוף'); break; }
  ok(r.includes('jwin'),`קרב ${n}: ${r}`); if(!r.includes('jwin')) break; wins++; await shot(`win${n}`); await layout('ניצחון');
  ok(await p.$$eval('.jgains li',x=>x.length)>=2,'מה נפתח'); ok(!await p.$('.rw,#topick'),'אין בחירת שיפור');
  ok((await p.textContent('#tonext'))==='למסך המסע','כפתור למפה'); await p.click('#tonext'); await toFight(n+1); }
ok(wins===4,'ארבעה ניצחונות'); ok(noted>0,'משפט הסימון מעל הלוח'); ok(resumed===4,'שמירה וחזרה בכל קרב: '+resumed); ok(marks>3,'סימונים '+marks);
for(const t of ['הוא עומד להביט! אפשר לתקוף, ואז לצאת מהסימון. עמוד מסתיר.','הוא מרים את הנשק! אפשר לתקוף, ואז לצאת מהסימון.','הוא תקוע. עכשיו תתקוף!']) ok(tipSeen.has(t),'לא הופיע: '+t);
if(wins===4){ const run=await p.evaluate(()=>DC.journeyUI.run); ok(run.next===4&&!run.snap,'התקדמות: '+JSON.stringify(run)); ok(!await p.$('.jfights .fight')&&await p.$$eval('.jfights .done',x=>x.length)===4,'כל הקרבות מסומנים'); await p.click('#back'); ok((await p.textContent('#jr')).includes('המסע הושלם'),'הושלם במסך הראשי'); await p.click('#jr'); await p.click('#restart'); await p.click('#yes'); ok((await p.textContent('.jhero .jlv b'))==='1','מסע חדש'); }
ok(await p.evaluate(()=>!!localStorage.getItem('dragon-cards-before-lock')),'הסימון "שיחק לפני הנעילות"');
console.log(`${size}: ${wins} ניצחונות ב-${tries} נסיונות, ${saved?saved+' מסעות שנגמרו והמשיכו, ':''}${marks} תורות עם סימון, ${multiT} בחירות מטרה, הסברים: ${[...tipSeen].length}`); [...tipSeen].forEach(t=>console.log('  '+t));
errs.forEach(e=>console.log('שגיאה: '+e)); await b.close(); console.log(fails||errs.length?`${fails} כשלים, ${errs.length} שגיאות`:'עבר'); process.exit(fails||errs.length?1:0);
