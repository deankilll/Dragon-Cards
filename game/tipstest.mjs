// ההסברים החדשים של 0.14.2 בלחיצות: Opportunity Attack (שלו ושלי), Stamina ו-Spell Slots, המשפט על סימון, והפסד שחוזר למפה. node tipstest.mjs <phone|small|desk> [shots]
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright');
const [,,dev='phone',dir='']=process.argv, v=/version:'([^']+)'/.exec(fs.readFileSync(new URL('./src/registry.js',import.meta.url),'utf8'))[1], V={ phone:[390,844], small:[360,740], desk:[1280,720] }[dev];
const b=await chromium.launch(), p=await b.newPage({ viewport:{width:V[0],height:V[1]}, isMobile:V[0]<900, hasTouch:V[0]<900 }), errs=[]; p.on('pageerror',e=>errs.push(e.message));
const ok=(c,m)=>{ if(!c) errs.push('✗ '+m); }, shot=async n=>dir&&p.screenshot({ path:`${dir}/${dev}-${n}.png` });
const say=()=>p.evaluate(()=>[...document.querySelectorAll('.guide p')].map(x=>x.textContent));
const ready=async()=>{ for(let k=0;k<200;k++){ if(await p.$('.jlose,.jwin')) return; const no=await p.$('.react .no'); if(no){ await no.click(); continue; } if(await p.evaluate(()=>DC.ui.state().ready&&!document.querySelector('.unl'))) return p.waitForTimeout(150); await p.waitForTimeout(100); } };
async function open(fi){ await p.goto(new URL(`./dragon-cards-${v}.html`,import.meta.url).href); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.evaluate(()=>{ DC.speed=.1; }); await p.click('#jr'); await p.evaluate(n=>{ const r=DC.journeyUI.run; r.next=n; r.noLesson=1; },fi); await p.click('#back'); await p.click('#jr'); await p.click('.jfights .fight'); await p.waitForSelector('#ok,.game'); if(await p.$('#ok')) await p.click('#ok'); await ready(); }
// הגיבור צמוד ליריב, במקום שממנו יש לו לאן לסגת
const together=()=>p.evaluate(()=>{ const S=DC.ui.S, E=DC.engine, [H,W]=S.p; for(let a=0;a<20;a++) for(const bb of E.STEP[a]){ if(S.pillars.includes(a)||S.pillars.includes(bb)) continue; H.pos=a; W.pos=bb; W.mu=0; W.root=0; W.m=1; W.fledR=undefined; const back=E.moves(S,1).some(m=>E.dist(m.to,a)===2&&E.cover(S,m.to,a)<2); if(back&&E.moves(S,0).some(m=>m.oa)){ for(const P of S.p) P.hp=P.max=300; DC.ui.V.p.forEach((P,i)=>{ const Q=S.p[i]; for(const k of ['pos','hp','max','mu','root','m','a']) P[k]=Q[k]; P.hand=Q.hand.slice(); }); DC.ui.keep(); DC.ui.redraw(); return true; } } return false; });
// ---------- קרב 2 ----------
await open(1); ok(await together(),'אין מצב צמוד'); await p.evaluate(()=>{ DC.ui.S.p[0].hand.unshift('slam'); DC.ui.V.p[0].hand.unshift('slam'); DC.ui.redraw(); }); await p.waitForTimeout(500);
let t=await say(); ok(t.length===1&&t[0].startsWith('Stamina:')&&t[0].includes('חוזרת בקרב הבא'),'הסבר Stamina: '+t); await shot('stamina'); if(await p.$('.guide .nx')) await p.click('.guide .nx');
await p.click('.endb'); await p.waitForSelector('.react',{ timeout:15000 }); ok((await say()).join()==='מי שמתרחק מיריב צמוד חוטף התקפה.','שאלת OA בלי ההסבר: '+await say()); await shot('opp'); await p.click('.react .no'); await ready(); for(let k=0;k<8;k++) await p.waitForTimeout(300); await ready();
ok(await together(),'אין מצב צמוד'); await p.waitForTimeout(500); ok(!(await say()).length,'הסבר חוזר: '+await say());
await p.click('.ab[data-x=move]'); ok(!(await say()).length,'בועה לפני שבחרו משבצת'); const sq=await p.evaluate(()=>{ const c=document.querySelector('.cell.go.opp'); return c?+c.dataset.p:null; }); ok(sq!==null,'אין משבצת עם Opportunity Attack'); await p.click(`.cell[data-p="${sq}"]`); await p.waitForTimeout(700);
t=await say(); ok(t.join()==='גם אתה תחטוף התקפה אם תתרחק ממנו.','הסבר לפני יציאה: '+t); await shot('oame');
ok(await p.evaluate(()=>{ const g=document.querySelector('.guide').getBoundingClientRect(), b=document.querySelector('.sheet .bt').getBoundingClientRect(); return g.bottom<=b.top+1||g.top>=b.bottom-1||g.right<=b.left+1||g.left>=b.right-1; }),'הבועה מכסה את הכפתור');
await p.click(`.cell[data-p="${sq}"]`); await ready(); ok(await p.evaluate(s=>DC.ui.S.p[0].pos===s,sq),'לא זזתי'); ok(!(await say()).length,'הבועה נשארה');
ok(await p.evaluate(()=>DC.journeyUI.tips.n===3),'3 הסברים חדשים: '+await p.evaluate(()=>JSON.stringify(DC.journeyUI.tips)));
for(let k=0;k<3&&!await p.$('.jlose,.jwin');k++){ await p.click('.endb'); await p.waitForTimeout(300); await ready(); ok(!(await say()).length,'הסבר רביעי: '+await say()); }
// ---------- הפסד: חוזרים למפה ----------
for(let k=0;k<20&&!await p.$('.jlose');k++){ await p.evaluate(()=>{ DC.ui.S.p[0].hp=1; }); const no=await p.$('.react .no'); if(no) await no.click(); else if(await p.$('.endb:not([disabled])')) await p.click('.endb'); await p.waitForTimeout(400); }
await p.waitForSelector('.jlose'); ok(!await p.$('#retry'),'אין כפתור שמתחיל קרב'); await shot('lose'); await p.click('#tomap'); await p.waitForTimeout(400); ok(!await p.$('.game,#ok'),'קרב לא מתחיל לבד'); ok(await p.textContent('.jfights .cur em')==='הקרב הבא','הקרב הבא מסומן'); ok(await p.$$eval('.jfights .done',l=>l.length)===1,'קרב 1 מסומן'); await shot('map');
// ---------- Spell Slots לדמות שמטילה לחשים ----------
// במסע 1 הגיבור תמיד Fighter, אז מחליפים לו מקצוע באמצע הקרב: ההסבר נבנה מנתוני המקצוע
await open(1); await p.evaluate(()=>{ for(const G of [DC.ui.S,DC.ui.V]){ const P=G.p[0]; P.cls='wizard'; P.hand.unshift('missile','misty'); P.slots=2; } const t=DC.journeyUI.tips; delete t.seen.res; t.n=0; DC.ui.redraw(); }); await p.waitForTimeout(500);
t=await say(); ok(t.some(x=>x.startsWith('Spell Slots:')&&x.includes('Cantrips חינם')&&x.includes('Arcane Recovery')),'הסבר Spell Slots: '+t); await shot('slots');
// ---------- סימון של בוס ----------
for(const fi of [2,3]){ await open(fi); for(let k=0;k<12&&!await p.$('.wi');k++){ await p.evaluate(()=>{ for(const P of DC.ui.S.p) P.hp=P.max=400; }); if(await p.$('.guide .nx')) await p.click('.guide .nx'); await p.click('.endb'); await p.waitForTimeout(300); await ready(); }
  await p.waitForTimeout(500); t=await say(); ok(t.join().includes('אפשר לתקוף, ואז לצאת מהסימון.'),`קרב ${fi+1}: המדריך בסימון הראשון: ${t}`); ok(!await p.isVisible('.mnote'),'שני משפטים יחד'); await shot('mark'+fi); await p.click('.guide .nx'); await p.waitForTimeout(150);
  ok(await p.isVisible('.mnote')&&await p.textContent('.mnote')==='אפשר לתקוף, ואז לצאת מהסימון.',`קרב ${fi+1}: המשפט מעל הלוח`); ok(await p.evaluate(()=>{ const m=document.querySelector('.mnote').getBoundingClientRect(), b=document.querySelector('.board').getBoundingClientRect(), a=document.querySelector('.arena').getBoundingClientRect(); return innerWidth<900?m.bottom<=b.top+2&&m.left>=a.left&&m.right<=a.right:m.left>=b.right&&m.right<=innerWidth&&m.top>=0; }),'המשפט מסתיר את הלוח או חורג'); await shot('note'+fi); }
console.log(errs.length?errs.join('\n'):`הסברים של 0.14.2: עבר (${dev})`); await b.close(); process.exit(errs.length?1:0);
