// השיעור של קרב 1 בלחיצות עכבר אמיתיות: node journeylesson.mjs phone|small|desk [תיקייה לצילומים] [גרסה]
// לוחצים רק במקום שבו האלמנט באמת גלוי, בלי force ובלי click() מהקוד. עם גרסה (0.12) רק עוברים על השלבים, כדי לראות שהבדיקה תופסת את הבאג של Handaxe
// בכל שלב: דבר אחד מסומן, ובתוך המסגרת. הבועה במסך ולא מסתירה מטרה, דמויות או אחוז. נגיעה אחרת לא עושה כלום. סגירה ופתיחה חוזרות לאותו שלב
import { createRequire } from 'module';
const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright');
import { readFileSync } from 'fs';
const size=process.argv[2]||'phone', dir=process.argv[3]==='-'?'':process.argv[3], old=process.argv[4], V={ phone:[390,844], small:[360,740], desk:[1440,860] }[size];
const ver=old||readFileSync('src/registry.js','utf8').match(/version\s*[:=]\s*'([^']+)'/)[1], url='file://'+process.cwd()+`/dragon-cards-${ver}.html`;
const b=await chromium.launch(), ctx=await b.newContext({ viewport:{width:V[0],height:V[1]}, isMobile:V[0]<900, hasTouch:V[0]<900, deviceScaleFactor:dir?2:1 });
const p=await ctx.newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
let fails=0; const ok=(x,t)=>{ if(!x){ fails++; console.log('✗ '+t); } };
const wait=ms=>p.waitForTimeout(ms);
let n=0; const shot=async name=>{ if(dir) await p.screenshot({ path:`${dir}/${size}-${String(++n).padStart(2,'0')}-${name}.png` }); };
const speed=()=>p.evaluate(()=>{ DC.speed=.3; });
const info=()=>p.evaluate(()=>{ const S=DC.ui.S, U=DC.ui.state(), P=S?.p[0]; return { les:S?.les?.i, round:S?.round, ready:U.ready, unl:document.querySelectorAll('.unl').length, over:S?.over??null, hp:S?.p.map(q=>q.hp), pos:S?.p.map(q=>q.pos), hand:P?.hand.slice(), tip:document.querySelector('.guide p,.tip.ls span')?.textContent||'', scr:document.querySelector('.screen')?.className||'' }; });
const settle=async()=>{ for(let k=0;k<200;k++){ const s=await info(); if(s.unl>1) ok(false,'שתי אנימציות יחד'); if(s.scr) return s; if(s.ready&&!s.unl) { await wait(60); const t=await info(); if(!t.unl&&t.ready) return t; } await wait(50); } ok(false,'תקוע: '+JSON.stringify(await info())); return info(); };
// אנימציית "נפתח לך": בתוך המסך ובלי בועה, ואז מחכים שתעבור
const unl=async()=>{ for(let k=0;k<40;k++){ const s=await info(); if(s.unl){ const name=await p.textContent('.unl h3'); await shot('new-'+name.replace(/\W+/g,'')); ok(!s.tip,'ההסבר לא מופיע בזמן האנימציה: '+s.tip); const t0=Date.now(); await p.waitForSelector('.unl',{ state:'detached', timeout:3000 }); ok(Date.now()-t0<1500,'אנימציה ארוכה'); return name; } if(s.ready&&s.tip) return null; await wait(50); } return null; };
// לחיצת עכבר אמיתית: מחפשים נקודה שבה האלמנט הוא מה שרואים
const spot=q=>p.evaluate(q=>{ for(const e of document.querySelectorAll(q)){ const r=e.getBoundingClientRect(); for(const [fx,fy] of [[.5,.5],[.2,.5],[.8,.5],[.5,.25],[.5,.8],[.15,.2]]){ const x=r.left+r.width*fx, y=r.top+r.height*fy, h=document.elementFromPoint(x,y); if(h&&e.contains(h)) return [x,y]; } } return null; },q);
const press=async q=>{ const at=await spot(q); if(!at){ ok(false,'אי אפשר ללחוץ על '+q); return false; } await p.mouse.move(...at); await p.mouse.down(); await wait(30); await p.mouse.up(); await wait(140); return true; };
const cell=pos=>`.cell[data-p="${pos}"]`;
const look=()=>p.evaluate(()=>{ const bad=[], B=document.querySelector('.guide')?.getBoundingClientRect(), hints=[...document.querySelectorAll('.hint')], hit=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
  if(!B) return { bad:['אין בועה'], n:hints.length };
  if(B.left<0||B.top<0||B.right>innerWidth||B.bottom>innerHeight) bad.push('הבועה מחוץ למסך');
  const V=DC.ui.V, see=[...hints.filter(x=>!x.closest('.guide')),...document.querySelectorAll('.sheet .od'),...V.p.map((P,w)=>[P,w]).filter(([P])=>P.hp>0).map(([,w])=>document.querySelector(`.tok[data-u="${w}"] svg`))].filter(Boolean);
  for(const x of see) if(hit(x.getBoundingClientRect(),B)) bad.push('הבועה מסתירה '+(x.className.baseVal??x.className));
  for(const x of hints){ const r=x.getBoundingClientRect(); for(let e=x.parentElement;e&&e!==document.body;e=e.parentElement){ const c=getComputedStyle(e); if(c.overflowX!=='visible'||c.overflowY!=='visible'||innerWidth<900&&e.matches('.pan')){ const k=e.getBoundingClientRect(); if(r.left<k.left-1||r.right>k.right+1||r.top<k.top-1||r.bottom>k.bottom+1) bad.push(`${x.className} חורג מ-${e.className}`); } } const s=getComputedStyle(x); if(parseFloat(s.outlineOffset)+parseFloat(s.outlineWidth)>0) bad.push('הסימון מחוץ לאלמנט'); }
  const arrow=document.querySelector('.garr path'), goal=hints.filter(x=>!x.closest('.guide')).map(x=>x.getBoundingClientRect()); if(arrow) for(const [P,w] of V.p.map((P,w)=>[P,w])) if(P.hp>0){ const r=document.querySelector(`.tok[data-u="${w}"] svg`).getBoundingClientRect(), pt=document.querySelector('.garr').createSVGPoint(); let n=0; for(let i=2;i<9;i++) for(let j=2;j<9;j++){ pt.x=r.left+r.width*i/10; pt.y=r.top+r.height*j/10; if(!goal.some(g=>pt.x>g.left&&pt.x<g.right&&pt.y>g.top&&pt.y<g.bottom)&&[...document.querySelectorAll('.garr path')].some(a=>a.isPointInFill(pt))) n++; } if(n>3) bad.push('החץ עובר על דמות '+w); }
  // זוהר אחר, חוץ ממה שלוחצים עליו
  if(DC.ui.S.les&&!DC.journey.LESSON.steps[DC.ui.S.les.i].open) for(const x of document.querySelectorAll('.game .fresh:not(.hint),.game .card.ok:not(.hint),.endb:not(.hint),.ab:not(.hint)')){ const s=getComputedStyle(x); if(x.matches('.fresh,.card.ok')&&(s.outlineStyle!=='none'||s.boxShadow!=='none')||s.animationName!=='none'&&s.animationName!=='nw') bad.push('זוהר מיותר: '+x.className); }
  if(document.querySelector('.game[data-eco]')&&DC.ui.S.les?.i>0) bad.push('אנימציית הפעולות עוד דולקת');
  const s=document.querySelector('.guide p'), lines=Math.round(s.offsetHeight/parseFloat(getComputedStyle(s).lineHeight)); if(lines>3) bad.push(lines+' שורות: '+s.textContent); if(/סיימת/.test(s.textContent)) bad.push('כתוב סיימת');
  if(document.documentElement.scrollWidth>innerWidth) bad.push('גלילה לצדדים'); const k=document.querySelector('.gside')?.getBoundingClientRect(); if(k&&(k.height<44||hit(k,B))) bad.push('כפתור הדילוג');
  return { bad, n:hints.length }; });
// לחיצות אקראיות בכל מקום שאינו מסומן: שום דבר לא זז
const noise=async where=>{ const snap=()=>p.evaluate(()=>JSON.stringify([DC.ui.S.les?.i,DC.ui.S.p.map(q=>[q.pos,q.hp]),DC.ui.S.p[0].hand,DC.ui.S.turn,DC.ui.picked])); const before=await snap(), SK='.hint,.guide,.gside,.mn,.lg,.snd,.modal';
  const pts=await p.evaluate(SK=>{ const out=[], ids=[...document.querySelectorAll('.card.hint')].map(x=>x.dataset.id), twin=h=>ids.includes(h.closest('.card')?.dataset.id); // עותק שני של הקלף המסומן פתוח גם הוא
    for(const e of document.querySelectorAll('.game button,.game .cell,.game .card')){ const r=e.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2, h=r.width&&document.elementFromPoint(x,y); if(h&&!h.closest(SK)&&!twin(h)) out.push([x,y]); } return out; },SK);
  for(const [x,y] of pts.sort(()=>Math.random()-.5).slice(0,12)) if(await p.evaluate(([x,y,SK])=>{ const h=document.elementFromPoint(x,y); return h&&!h.closest(SK); },[x,y,SK])) await p.mouse.click(x,y);
  await wait(80); ok(!await p.$('.pop'),where+': נפתח חלון בלחיצה אחרת'); ok(await snap()===before,`${where}: לחיצה אחרת שינתה את המצב`); };
const enter=async()=>{ await speed(); await p.click('#jr'); await p.click('.jfights .fight'); await p.waitForSelector('.game'); };
await p.goto(url); await p.evaluate(()=>localStorage.clear()); await p.reload(); await enter();
const seen=[], steps=await p.evaluate(()=>DC.journey.LESSON.steps), LAST=steps.length-1; let prev=-1, reloads=0, pick2=size==='desk'?0:1;
const NAMES=steps.map(x=>x.t), sel=o=>o.k==='c'?`.hand .card[data-id=${o.id}]`:`.ab[data-x=${o.k==='m'?'move':o.id}]`;
const check=async name=>{ if(old) return; const l=await look(); l.bad.forEach(x=>ok(false,name+': '+x)); const want=name.startsWith('any')&&!name.endsWith('+')?2:name.startsWith('yours')?0:1; ok(l.n===want,`${name}: ${l.n} סימונים`); if(!name.startsWith('yours')) await noise(name); };
for(let guard=0;guard<40;guard++){ await unl(); let s=await settle(); if(s.scr||s.les===undefined) break; const st=steps[s.les], name=NAMES[s.les];
  ok(s.les!==prev,`שלב ${name}: הלחיצות לא קידמו אותו`); if(s.les===prev) break; prev=s.les; await wait(560); s=await info(); seen.push(s.tip); await shot(name); await check(name);
  if(!old){ // סגירה ופתיחה באמצע: אותו שלב, אותו מצב
    await p.reload(); await enter(); ok(!await unl(),name+': אנימציה חוזרת אחרי סגירה'); const t=await settle(); reloads++; ok(JSON.stringify([t.les,t.pos,t.hp,t.hand,t.tip])===JSON.stringify([s.les,s.pos,s.hp,s.hand,s.tip]),`${name}: אחרי סגירה ${JSON.stringify(t)}`); }
  if(st.open) break;
  if(st.info){ await press('.guide .nx,.tip .nx'); continue; }
  if(st.free){ await press('.ab[data-x=move]'); await press('.cell.hint'); await wait(500); await settle(); await press('.ab[data-x=sword]'); await press('.cell.tgt'); continue; }
  const a=st.any?st.any[pick2]:st.a; if(a.k==='e'){ await press('.endb'); await wait(300); const t=await settle(); if(s.round===1&&!old) ok(t.hp[0]===35,'בתור 1 איבדנו 13: '+t.hp[0]); if(s.round===2&&!old) ok(t.hp[0]===46,'בתור 2 אף אחד לא פגע: '+t.hp[0]); continue; }
  if(a.k!=='m'||st.then) await press(sel(a)); await wait(560); if(!old){ const t=await info(); ok(t.les===s.les,name+': הבחירה עצמה לא מבצעת'); seen.push(t.tip); await shot(name+'-then'); await check(name+'+');
    if(st.t==='sword'){ const pc=await p.textContent('.sheet .ov .pc'); ok(t.tip.includes(pc),`האחוז בבועה: ${t.tip} / ${pc}`); } }
  // עכשיו המטרה עצמה: ‏Goblin, משבצת או הדמות שלי
  if(old&&a.id==='wind') await press('.sheet .go'); // ב-0.12 הכפתור הזה היה הדרך היחידה
  else await press(cell(a.k==='m'?a.to:a.t===undefined?s.pos[0]:s.pos[a.t])); await wait(500); const t=await settle();
  if(a.t!==undefined) ok(t.hp[a.t]<s.hp[a.t],`${name}: לחיצה על המטרה לא עשתה כלום (${s.hp[a.t]} > ${t.hp[a.t]})`); if(a.k==='m') ok(t.pos[0]===a.to,name+': לא זזנו'); if(a.id==='wind'&&!old) ok(t.hp[0]===s.hp[0]+11,'Second Wind מרפא 11'); if(a.id==='heavy'&&s.round===2) ok(t.hp[1]===0,'Heavy Strike הורג'); }
if(old){ await b.close(); console.log(fails?`${old}: ${fails} כשלים`:`${old}: עבר`); process.exit(fails?1:0); }
let s=await settle(); ok(s.les===LAST,'הגענו לתור 4: '+JSON.stringify(s)); console.log('מצב בתחילת תור 4:',JSON.stringify({ hp:s.hp, pos:s.pos, hand:s.hand, round:s.round }));
ok(!await p.$('.game.les'),'בתור 4 הכול פתוח'); ok(s.hp.slice(1).filter(x=>x>0).length===2,'נשארו שני Goblins'); await press('.guide .nx'); ok(!await p.$('.guide'),'הבועה נסגרת'); ok((await info()).les===undefined,'השיעור נגמר');
// מכאן משחקים: היריב הרגיל בוחר, ולוחצים
for(let k=0;k<80;k++){ await unl(); s=await settle(); if(s.scr) break;
  const m=await p.evaluate(()=>{ const U=DC.ui, S=U.S, E=DC.engine, a=DC.ai.normal(E.clone(S),0); if(!a||a.k==='e') return null; const P=S.p[0], def=a.k==='m'?null:E.defOf(P,a); return { a, t:a.t??E.foe(S,0), pick:def?.pick||null, range:def?.range||0, pos:S.p.map(q=>q.pos), i:a.k==='c'?P.hand.indexOf(a.id):-1 }; });
  if(!m){ await p.click('.endb'); await wait(300); continue; }
  const { a }=m, q=a.k==='c'?`.hand .card[data-i="${m.i}"]`:`.ab[data-x="${a.k==='m'?'move':a.id}"]`;
  await p.$eval(q,x=>x.click()); const cell=to=>p.click(`.cell[data-p="${to}"]`,{ force:true });
  if(a.k==='m'||m.pick){ if(a.to!==undefined) await cell(a.to); const g=await p.$('.sheet .btn.go'); if(g) await g.click(); }
  else if(m.range){ if(await p.evaluate(()=>DC.ui.foe)!==m.t) await cell(m.pos[m.t]); await cell(m.pos[m.t]); }
  else { const g=await p.$('.sheet .btn.go'); if(g) await g.click(); }
  const left=await p.$('.sheet .x'); if(left){ await left.click(); await p.click('.endb'); }
  await wait(250); }
await wait(600); s=await info(); ok(s.scr.includes('jwin'),'ניצחון: '+s.scr); await shot('win');
ok(await p.$$eval('.jgains li',x=>x.length)>=5,'שורות במסך הניצחון'); await p.click('.jgains button'); ok(await p.$eval('.jgains p',x=>!x.hidden),'הסבר בנגיעה'); await shot('win-open');
ok((await p.textContent('#tonext'))==='למסך המסע','כפתור למפה');
await p.click('#tonext'); await p.waitForSelector('.jfights'); ok(!await p.$('.game, #ok'),'קרב 2 לא מתחיל לבד'); await p.click('.jfights .fight'); await p.waitForSelector('#ok,.game'); if(await p.$('#ok')){ await shot('fight2-mull'); await p.click('#ok'); }
await settle(); await shot('fight2');
await p.click('.mn:visible'); await p.click('.modal .btn:has-text("המסע"), .modal #quit, .modal .q').catch(()=>{});
// שוב את ההדרכה, ודילוג מכל שלב
await p.goto(url); await speed(); await p.click('#jr'); ok(!!await p.$('.jfights .replay'),'כפתור לשחק שוב');
const run=()=>p.evaluate(()=>JSON.stringify([DC.journeyUI.run.next,DC.journeyUI.run.second])), runBefore=await run(); await p.click('.jfights .replay'); await p.waitForSelector('.game'); await settle(); ok((await info()).les===0,'שוב: מתחילים מהשלב הראשון'); ok(!(await p.$('.unl')),'אנימציה לא חוזרת באותו מסע'); await press('.gside'); await p.waitForSelector('.screen.jr'); ok(await run()===runBefore,'שוב לא משנה התקדמות'); ok(!await p.$('.guide,.garr'),'הבועה נעלמת');
for(let at=0;at<LAST;at++){ await p.evaluate(()=>localStorage.clear()); await p.reload(); await enter();
  await p.evaluate(at=>{ DC.ui.S.les.i=at; DC.ui.redraw(); },at); await unl(); await wait(150); await press('.gside'); await p.waitForSelector('.game'); await wait(200); const t=await settle(); ok(t.les===undefined&&!await p.$('.game.les')&&!t.tip,`דילוג משלב ${at}: ${JSON.stringify(t)}`); ok(t.ready,'אחרי דילוג התור פתוח'); }
console.log(`${size}: ${LAST+1} שלבים, ${reloads} סגירות`); seen.forEach((t,i)=>console.log(' ',i,t));
errs.forEach(e=>console.log('שגיאה: '+e)); await b.close(); console.log(fails||errs.length?`${fails} כשלים, ${errs.length} שגיאות`:'עבר'); process.exit(fails||errs.length?1:0);
