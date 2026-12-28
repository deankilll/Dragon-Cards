// "נפתח לך" בקרב 2: עליות רמה באמצע הקרב. node unlocktest.mjs phone|desk [תיקייה]
// חלון אחד לכל עליית רמה, עם כל היכולות והקלפים של הרמה, סגירה באמצע אנימציה ממשיכה, ו"בלי הסברים" מכבה
import { createRequire } from 'module';
const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright');
import { readFileSync } from 'fs';
const size=process.argv[2]||'phone', dir=process.argv[3], V={ phone:[390,844], desk:[1440,900] }[size];
const ver=readFileSync('src/registry.js','utf8').match(/version\s*[:=]\s*'([^']+)'/)[1], url='file://'+process.cwd()+`/dragon-cards-${ver}.html`;
const b=await chromium.launch(), p=await b.newPage({ viewport:{width:V[0],height:V[1]}, isMobile:V[0]<900, hasTouch:V[0]<900, deviceScaleFactor:dir?2:1 }), errs=[]; p.on('pageerror',e=>errs.push(e.message)); const log=[]; await p.exposeFunction('unlLog',(k,n)=>log.push([k,n,Date.now()])); await p.addInitScript(()=>new MutationObserver(m=>{ for(const r of m){ for(const n of r.addedNodes) if(n.classList?.contains('unl')) window.unlLog(n.querySelector('h3').textContent+' | '+[...n.querySelectorAll('li b bdi')].map(x=>x.textContent).join(', '),document.querySelectorAll('.unl').length); } }).observe(document,{ childList:true, subtree:true }));
let fails=0; const ok=(x,t)=>{ if(!x){ fails++; console.log('✗ '+t); } };
const speed=()=>p.evaluate(()=>{ DC.speed=.3; });
const open=async()=>{ await p.click('#jr'); await p.click('.jfights .fight'); await p.waitForSelector('#ok,.game'); if(await p.$('#ok')) await p.click('#ok'); };
const start=async off=>{ await p.goto(url); await p.evaluate(()=>localStorage.clear()); await p.reload(); await speed(); await p.click('#jr'); await p.click('.jfights .skip'); if(off) await p.evaluate(()=>{ DC.journeyUI.tips.off=1; }); await p.click('.jfights .fight'); await p.waitForSelector('#ok'); await p.click('#ok'); };
const seen=[]; let shots=0, reloaded=0;
// משחקים תורות (HP מלא לשני הצדדים, כדי שהקרב יימשך) עד רמה 7
const run=async()=>{ for(let k=0;k<900;k++){ const s=await p.evaluate(()=>({ n:document.querySelectorAll('.unl').length, name:document.querySelector('.unl h3')?.textContent, end:!!document.querySelector('.endb:not([disabled])'), react:!!document.querySelector('.react'), lvl:DC.ui.S.p[0].lvl, over:DC.ui.S.over, tip:!!document.querySelector('.guide') }));
  if(s.over!==null||s.lvl>=7&&!s.n&&s.end) return s.lvl;
  if(s.react){ await p.click('.react .no'); continue; }
  if(s.n){ ok(s.n===1,'שתי אנימציות יחד'); ok(!s.tip,'הסבר בזמן אנימציה');
    if(dir&&shots<3) await p.screenshot({ path:`${dir}/${size}-up${++shots}.png` });
    if(!reloaded&&seen.length===1){ reloaded=1; const name=s.name; await p.reload(); await speed(); await open(); await p.waitForSelector('.unl',{ timeout:8000 }); ok((await p.textContent('.unl h3'))===name,'אחרי סגירה באמצע אנימציה היא חוזרת: '+name); }
    const q=await p.evaluate(()=>{ const n=document.querySelector('.unl'); if(!n) return null; const B=n.querySelector('.ubx').getBoundingClientRect(), S=DC.ui.S.p[0], C=DC.classes.fighter; return { lvl:S.lvl, rows:[...n.querySelectorAll('li')].map(l=>[l.querySelector('bdi').textContent,l.querySelector('p').textContent]), want:[...C.features.filter(f=>f.lvl===S.lvl).map(f=>f.name),...[...new Set(DC.decks.fighter)].filter(i=>DC.cards[i].level===S.lvl).map(i=>DC.cards[i].name)], fit:B.top>=0&&B.bottom<=innerHeight&&n.querySelector('.ubx').scrollHeight<=n.querySelector('.ubx').clientHeight+1 }; }); if(q){ ok(q.fit,'החלון לא נכנס ברמה '+q.lvl); ok(q.rows.map(x=>x[0]).join()===q.want.join(),`רמה ${q.lvl}: ${q.rows.map(x=>x[0])} במקום ${q.want}`); ok(q.rows.every(x=>x[1].length>5&&!/[{}]/.test(x[1])),'שורה חסרה '+JSON.stringify(q.rows)); } const key=await p.textContent('.unl h3').catch(()=>''); if(!key) continue; const t0=Date.now(); await p.waitForSelector('.unl',{ state:'detached', timeout:4000 }); ok(Date.now()-t0<3600,'חלון ארוך'); seen.push(key); continue; }
  if(s.end){ await p.waitForTimeout(120); if(await p.$('.unl')) continue; await p.evaluate(()=>{ for(const P of DC.ui.S.p) P.hp=P.max; }); await p.click('.endb',{ timeout:2000 }).catch(()=>{}); }
  await p.waitForTimeout(80); } return 0; };
await start(); const lvl=await run(); ok(lvl>=7,'הגענו לרמה 7: '+lvl); ok(new Set(seen).size===seen.length,'כל דבר פעם אחת: '+seen.join(' / ')); ok(seen.length>=3,'היו אנימציות');
console.log(seen.map(x=>'  '+x).join('\n')); console.log('לפי הדף:'); log.forEach(x=>console.log('  ',x[0].slice(0,70),x[1])); ok(log.every(x=>x[1]===1),'שתי אנימציות יחד'); ok(new Set(log.map(x=>x[0].split(' | ')[0])).size>=3&&log.filter((x,i)=>log.findIndex(y=>y[0]===x[0])===i).length===new Set(log.map(x=>x[0].split(' | ')[0])).size,'יותר מחלון אחד לרמה');
seen.length=0; reloaded=1; await start(1); await run(); ok(!seen.length,'בלי הסברים: אין אנימציות');
errs.forEach(e=>console.log('שגיאה: '+e)); await b.close(); console.log(fails||errs.length?`${fails} כשלים, ${errs.length} שגיאות`:`${size}: עבר`); process.exit(fails||errs.length?1:0);
