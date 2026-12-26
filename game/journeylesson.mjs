// השיעור של קרב 1 בלחיצות: node journeylesson.mjs phone|small|desk [תיקייה לצילומים]
// בכל שלב: רק הפעולה המסומנת עובדת, ההסבר לא מסתיר אותה, סגירה ופתיחה חוזרות לאותו שלב, ודילוג עובד
import { createRequire } from 'module';
const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright');
import { readFileSync } from 'fs';
const size=process.argv[2]||'phone', dir=process.argv[3], V={ phone:[390,844], small:[360,740], desk:[1440,900] }[size];
const ver=readFileSync('src/registry.js','utf8').match(/version\s*[:=]\s*'([^']+)'/)[1], url='file://'+process.cwd()+`/dragon-cards-${ver}.html`;
const b=await chromium.launch(), ctx=await b.newContext({ viewport:{width:V[0],height:V[1]}, isMobile:V[0]<900, hasTouch:V[0]<900, deviceScaleFactor:dir?2:1 });
const p=await ctx.newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
let fails=0; const ok=(x,t)=>{ if(!x){ fails++; console.log('✗ '+t); } };
const wait=ms=>p.waitForTimeout(ms);
let n=0; const shot=async name=>{ if(dir) await p.screenshot({ path:`${dir}/${size}-${String(++n).padStart(2,'0')}-${name}.png` }); };
const speed=()=>p.evaluate(()=>{ DC.speed=.3; });
const info=()=>p.evaluate(()=>{ const S=DC.ui.S, U=DC.ui.state(); return { les:S?.les?.i, round:S?.round, ready:U.ready, unl:document.querySelectorAll('.unl').length, over:S?.over??null, hp:S?.p.map(q=>q.hp), pos:S?.p.map(q=>q.pos), hand:S?.p[0].hand.slice(), tip:document.querySelector('.tip.ls span')?.textContent||'', scr:document.querySelector('.screen')?.className||'' }; });
const settle=async()=>{ for(let k=0;k<200;k++){ const s=await info(); if(s.unl>1) ok(false,'שתי אנימציות יחד'); if(s.scr) return s; if(s.ready&&!s.unl) { await wait(60); const t=await info(); if(!t.unl&&t.ready) return t; } await wait(50); } ok(false,'תקוע: '+JSON.stringify(await info())); return info(); };
// אנימציית "נפתח לך": צילום, ואז מחכים שתעבור
const unl=async()=>{ for(let k=0;k<40;k++){ const s=await info(); if(s.unl){ const name=await p.textContent('.unl h3'); await shot('new-'+name.replace(/\W+/g,'')); ok(!s.tip,'ההסבר לא מופיע בזמן האנימציה: '+s.tip); const t0=Date.now(); await p.waitForSelector('.unl',{ state:'detached', timeout:3000 }); ok(Date.now()-t0<1500,'אנימציה ארוכה'); return name; } if(s.ready&&s.tip) return null; await wait(50); } return null; };
const marked=()=>p.evaluate(()=>[...document.querySelectorAll('.game .hint')].map(x=>x.className+'|'+(x.dataset.x||x.dataset.id||x.dataset.p||x.textContent.trim().slice(0,20))));
// ההסבר לא מכסה את מה שמסומן, ומה שמסומן באמת מקבל את הנגיעה
const covers=()=>p.evaluate(()=>{ const bad=[], tip=document.querySelector('.tip.ls')?.getBoundingClientRect(); for(const x of document.querySelectorAll('.game .hint:not(.nx)')){ const r=x.getBoundingClientRect(); if(tip&&Math.min(r.right,tip.right)-Math.max(r.left,tip.left)>2&&Math.min(r.bottom,tip.bottom)-Math.max(r.top,tip.top)>2) bad.push('ההסבר מכסה '+x.className); const h=document.elementFromPoint(r.left+Math.min(20,r.width/2),r.top+r.height/2); if(h&&!x.contains(h)&&!h.contains(x)&&!h.closest('.tok,.fls,.ray,.fx,canvas')) bad.push(x.className+' מכוסה ע"י '+h.className); if(r.bottom>innerHeight+1||r.right>innerWidth+1||r.top<-1||r.left<-1) bad.push(x.className+' מחוץ למסך'); }
  const s=document.querySelector('.tip.ls span'); if(s){ const lines=Math.round(s.offsetHeight/parseFloat(getComputedStyle(s).lineHeight)); if(lines>2) bad.push('ההסבר '+lines+' שורות: '+s.textContent); } return { bad, over:document.documentElement.scrollWidth-innerWidth }; });
// נגיעות אקראיות בכל מקום שאינו מסומן: שום דבר לא זז
const noise=async where=>{ const snap=()=>p.evaluate(()=>JSON.stringify([DC.ui.S.les?.i,DC.ui.S.p.map(q=>[q.pos,q.hp]),DC.ui.S.p[0].hand,DC.ui.S.turn])); const before=await snap();
  const pts=await p.evaluate(()=>{ const skip=e=>e.closest('.hint,.tip,.mn,.lg,.snd,.sheet'); const out=[]; for(const e of document.querySelectorAll('.game button,.game .cell,.game .card')){ const r=e.getBoundingClientRect(); if(!r.width) continue; const x=r.left+r.width/2, y=r.top+r.height/2, h=document.elementFromPoint(x,y); if(h&&!skip(h)&&!h.closest('.endb.hint')) out.push([x,y]); } return out; });
  for(const [x,y] of pts.sort(()=>Math.random()-.5).slice(0,14)){ const skip=await p.evaluate(([x,y])=>{ const h=document.elementFromPoint(x,y); return !h||!!h.closest('.hint,.tip,.mn,.lg,.snd,.pop,.modal'); },[x,y]); if(skip) continue; await p.mouse.click(x,y); }
  await wait(80); const pop=await p.$('.pop'); if(pop){ ok(false,where+': נפתח חלון בנגיעה אחרת'); await p.click('.pop'); }
  ok(await snap()===before,`${where}: נגיעה אחרת שינתה את המצב`); };
const tap=async sel=>{ const h=await p.$(sel); if(!h){ ok(false,'אין '+sel); return; } const r=await h.boundingBox(); await p.mouse.click(r.x+Math.min(24,r.width/2),r.y+r.height/2); };
const cellHint=async()=>{ const s=await info(); return p.evaluate(()=>document.querySelector('.cell.hint')?.dataset.p); };
await p.goto(url); await p.evaluate(()=>localStorage.clear()); await p.reload(); await speed();
await p.click('#jr'); await p.click('.jfights .fight'); await p.waitForSelector('.game');
const seen=[]; let prev=-1, reloads=0;
const NAMES=['eco','move','sword','end1','wind','hand','heavy','end2','axe','free','end3','yours'];
for(let guard=0;guard<60;guard++){
  await unl(); let s=await settle(); if(s.scr||s.les===undefined){ console.log("יציאה",JSON.stringify(s)); break; }
  if(s.les!==prev){ prev=s.les; await wait(120); if(s.les===0) await wait(1500);
    s=await settle(); seen.push(s.tip); await shot(NAMES[s.les]);
    const c=await covers(); ok(!c.bad.length,`שלב ${s.les}: ${c.bad.join(' | ')}`); ok(c.over<=0,`שלב ${s.les}: גלילה לצדדים`); ok(!!s.tip,`שלב ${s.les}: אין הסבר`);
    ok((await marked()).length>0||s.les===11,`שלב ${s.les}: אין סימון`);
    if(s.les<11) await noise('שלב '+s.les);
    // סגירה ופתיחה באמצע: אותו שלב, אותו מצב
    const before=await info(); await p.reload(); await speed(); await p.click('#jr'); await p.click('.jfights .fight'); await p.waitForSelector('.game'); const again=await unl(); ok(!again,'אנימציה חוזרת אחרי סגירה: '+again); const after=await settle(); reloads++;
    ok(after.les===before.les&&JSON.stringify([after.pos,after.hp,after.hand])===JSON.stringify([before.pos,before.hp,before.hand]),`שלב ${before.les}: אחרי סגירה ${JSON.stringify(after)}`); s=after; }
  if(s.les===11) break;
  if(s.les===0||s.les===5) await p.click('.tip .nx');
  else if(s.les===3||s.les===7||s.les===10) await tap('.endb');
  else if(s.les===1) await tap('.cell.hint');
  else if(s.les===2){ await tap('.ab[data-x=sword]'); await wait(150); await shot('sword-odds'); const c=await covers(); ok(!c.bad.length,'אחוז: '+c.bad.join(' | ')); ok((await info()).tip.includes('הסיכוי'),'הסבר הסיכוי'); await p.click(`.cell[data-p="${(await info()).pos[1]}"]`,{ force:true }); }
  else if(s.les===4){ await tap('.ab[data-x=wind]'); await wait(120); await tap('.sheet .btn.go'); }
  else if(s.les===6){ await tap('.hand .card[data-id=heavy]'); await wait(120); await p.click(`.cell[data-p="${(await info()).pos[1]}"]`,{ force:true }); }
  else if(s.les===8){ await tap('.hand .card[data-id=handaxe]'); await wait(120); await p.click(`.cell[data-p="${(await info()).pos[3]}"]`,{ force:true }); }
  else if(s.les===9){ if(await p.$('.ab.hint[data-x=move]')&&!await p.$('.ab.hint[data-x=sword]')){ await tap('.ab[data-x=move]'); await wait(200); await shot('free-move'); await tap('.cell.hint'); await wait(500); await settle(); await shot('free-after'); }
    ok(await p.$('.ab.hint[data-x=sword]')&&await p.$('.hand .card.hint[data-id=heavy]'),'שתי התקפות לבחירה'); ok(await p.evaluate(()=>{ const S=DC.ui.S; return S.p.filter((P,w)=>w&&P.hp>0&&DC.engine.dist(P.pos,S.p[0].pos)===1).length; })>=2,'שתי מטרות'); await tap('.hand .card[data-id=heavy]'); await wait(150); await shot('free-picked'); const t=await p.evaluate(()=>{ const c=document.querySelector('.cell.tgt,.cell.tgt2'); return c?.dataset.p; }); if(t) await p.click(`.cell[data-p="${t}"]`,{ force:true }); if((await info()).les===9){ const g=await p.$('.sheet .btn.go'); if(g) await g.click(); } }
  await wait(250); }
let s=await settle(); ok(s.les===11||s.les===undefined,'הגענו לתור 4: '+JSON.stringify(s)); console.log('מצב בתחילת תור 4:',JSON.stringify({ hp:s.hp, pos:s.pos, hand:s.hand, round:s.round }));
ok(!await p.$('.game.les'),'בתור 4 הכול פתוח'); ok(s.hp.slice(1).filter(x=>x>0).length===2,'נשארו שני Goblins');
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
ok((await p.textContent('#tonext'))==='לקרב הבא','כפתור לקרב הבא');
await p.click('#tonext'); await p.waitForSelector('#ok,.game'); if(await p.$('#ok')){ await shot('fight2-mull'); await p.click('#ok'); }
await settle(); await shot('fight2');
await p.click('.mn'); await p.click('.modal .btn:has-text("המסע"), .modal #quit, .modal .q').catch(()=>{});
// שוב את ההדרכה, ודילוג מכל שלב
await p.goto(url); await speed(); await p.click('#jr'); ok(!!await p.$('.jfights .replay'),'כפתור לשחק שוב');
const runBefore=await p.evaluate(()=>JSON.stringify([DC.journeyUI.run.next,DC.journeyUI.run.second])); await p.click('.jfights .replay'); await p.waitForSelector('.game'); await settle(); ok((await info()).les===0,'שוב: מתחילים מהשלב הראשון'); ok(!(await p.$('.unl')),'אנימציה לא חוזרת באותו מסע'); await p.click('.tip .sk'); await p.waitForSelector('.screen.jr'); ok(await p.evaluate(()=>JSON.stringify([DC.journeyUI.run.next,DC.journeyUI.run.second]))===runBefore,'שוב לא משנה התקדמות');
for(let at=0;at<11;at++){ await p.evaluate(()=>localStorage.clear()); await p.reload(); await speed(); await p.click('#jr'); await p.click('.jfights .fight'); await p.waitForSelector('.game');
  await p.evaluate(at=>{ DC.ui.S.les.i=at; DC.ui.redraw(); },at); await unl(); await wait(150); await p.click('.tip .sk'); await p.waitForSelector('.game'); await wait(200); const t=await settle(); ok(t.les===undefined&&!await p.$('.game.les')&&!t.tip,`דילוג משלב ${at}: ${JSON.stringify(t)}`); ok(t.ready,'אחרי דילוג התור פתוח'); }
console.log(`${size}: ${seen.length} שלבים, ${reloads} סגירות`); seen.forEach((t,i)=>console.log(' ',i,t));
errs.forEach(e=>console.log('שגיאה: '+e)); await b.close(); console.log(fails||errs.length?`${fails} כשלים, ${errs.length} שגיאות`:'עבר'); process.exit(fails||errs.length?1:0);
