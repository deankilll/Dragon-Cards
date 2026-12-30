// האתר (GitHub Pages): אופליין, רשת תקועה, מעבר גרסה, העברת התקדמות, ושום דבר לא נטען מבחוץ. node sitetest.mjs [phone|desk] (Chromium, כחצי דקה). ‏WebKit: ‏sitewebkit.py
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { createRequire } from 'node:module'; import { serve, copy, FILES } from './siteserve.mjs';
const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright'), only=process.argv[2], R=new URL('..',import.meta.url).pathname, rd=f=>fs.readFileSync(R+f,'utf8'), ver=/version:'([^']+)'/.exec(rd('game/src/registry.js'))[1];
let n=0, bad=0; const ok=(x,t)=>{ n++; if(!x){ bad++; console.log('✕',t); } };
// ---------- הקבצים ----------
const html=rd('index.html'); ok(html===rd(`game/dragon-cards-${ver}.html`),'index.html זהה לקובץ הגרסה'); ok(rd('sw.js').includes(`VERSION='dragon-cards-${ver}'`)&&!/%V%/.test(rd('sw.js')),'הגרסה ב-sw.js'); ok(fs.existsSync(R+'.nojekyll'),'.nojekyll');
const man=JSON.parse(rd('manifest.webmanifest')); ok(man.name==='Dragon Cards'&&man.display==='standalone'&&!/"(\/|https?:)/.test(rd('manifest.webmanifest')),'manifest יחסי');
for(const [f,s] of [['apple-touch-icon.png',180],['icon-192.png',192],['icon-512.png',512]]){ const b=fs.readFileSync(R+f); ok(b.readUInt32BE(16)===s&&b.readUInt32BE(20)===s,f+' בגודל '+s); }
// שום קישור לטעינה מבחוץ: כתובת חיצונית מותרת רק כטקסט (הקרדיט) וכשם של SVG
const ext=[...html.matchAll(/(?:src|href|action|poster)\s*=\s*\\?["'](?!data:|#|%23)([^"'$]+)|url\(\s*["']?(?!data:|#|["']?\$|`)([^)"']+)|@import[^;]+|\b(?:fetch|importScripts|import)\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon/g)].map(m=>m[0]).filter(x=>!/^href="(manifest\.webmanifest|apple-touch-icon\.png)$/.test(x)); ok(!ext.length,'טעינה מבחוץ בקוד: '+ext.slice(0,4).join(' | '));
// ---------- בדפדפן ----------
const ready=p=>p.waitForFunction(()=>{ document.querySelector('.react .no')?.click(); return DC.ui.state?.().ready; },null,{ timeout:30000 });
const version=p=>p.textContent('.ver'), swOn=p=>p.evaluate(async()=>{ await navigator.serviceWorker.ready; for(let i=0;i<100&&!navigator.serviceWorker.controller;i++) await new Promise(r=>setTimeout(r,50)); return !!navigator.serviceWorker.controller; }), units=p=>p.evaluate(()=>JSON.stringify(DC.ui.S.p.map(q=>[q.cls,q.pos,q.hp,q.hand])));
async function round(p){ const r=await p.evaluate(()=>{ DC.speed=.05; return DC.ui.S.round; }); await p.click('.endb'); await p.waitForFunction(r=>{ document.querySelector('.react .no')?.click(); document.querySelector('.endq .yes')?.click(); return DC.ui.S.over!==null||DC.ui.S.round>r&&DC.ui.state().ready; },r,{ timeout:30000 }); return await p.evaluate(()=>DC.ui.S.round)>r; }
const start=async p=>{ await p.click('#duel'); if(await p.$('#wnew')) await p.click('#wnew'); await p.click('#next'); await p.click('#go'); await p.waitForSelector('#ok'); await p.click('#ok'); await ready(p); };
async function run(tag,view){ const T=t=>`${tag}: ${t}`, tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dc-site-')), A=copy(tmp+'/a','0.21'), B=copy(tmp+'/b'), s=await serve(A), out=new Set(); let c,p;
  // סגירה ופתיחה מחדש של הדפדפן כולו, עם אותו אחסון
  const open=async()=>{ if(c) await c.close(); c=await chromium.launchPersistentContext(tmp+'/profile',{ ...view, args:['--ignore-certificate-errors'] }); c.on('request',q=>{ if(!/^(data|blob):/.test(q.url())&&!q.url().startsWith(new URL(s.url).origin)) out.add(q.url()); }); p=c.pages()[0]||await c.newPage(); p.on('pageerror',e=>ok(0,T('שגיאה: '+e.message))); const t=Date.now(); await p.goto(s.url,{ waitUntil:'load', timeout:20000 }); await p.waitForSelector('.hm'); return Date.now()-t; };
  try{
    await open(); ok(await swOn(p),T('ה-service worker פעיל')); ok(await version(p)==='v0.21',T('הגרסה הישנה'));
    ok(await p.evaluate(async fs=>{ const c=await caches.open('dragon-cards-0.21'), k=(await c.keys()).map(r=>new URL(r.url).pathname.split('/').pop()); return fs.filter(f=>f!=='sw.js').every(f=>k.includes(f)); },FILES),T('הדף, ה-manifest והאייקונים שמורים'));
    // אחרי פתיחה אחת: בלי רשת, דפדפן חדש, וסבב
    await s.off(); await open(); ok(await p.evaluate(async()=>(await fetch('icon-192.png')).ok&&(await fetch('manifest.webmanifest')).ok),T('אייקון ו-manifest בלי רשת')); await start(p); ok(await round(p),T('סבב בלי רשת')); const was=await units(p);
    await open(); await p.click('#duel'); await p.click('#wold'); await ready(p); ok(await units(p)===was,T('הקרב ממשיך אחרי סגירה בלי רשת'));
    // רשת שלא עונה, או מתחילה ונתקעת
    await s.on(); for(const m of ['hang','half']){ s.mode=m; const ms=await open(); ok(ms>2700&&ms<6500,T(`${m}: נפתח אחרי ${ms}ms`)); ok(await version(p)==='v0.21',T(m+': מהמכשיר')); s.cut(); }
    await p.click('#duel'); await p.click('#wold'); await ready(p); ok(await round(p),T('סבב ברשת תקועה')); const mid=await units(p);
    // תשובה שהיא לא המשחק: מהמכשיר, ולא נשמרת
    for(const m of ['junk','bad']){ s.mode=m; await open(); ok(await version(p)==='v0.21',T(m+': מהמכשיר')); } await s.off(); await open(); ok(await version(p)==='v0.21',T('הדף הזר לא נשמר')); await s.on();
    // גרסה חדשה: מופיעה בפתיחה הראשונה, השמירה נשארת, ורק ה-cache של המשחק מתחלף
    await p.evaluate(async()=>{ await caches.open('tab-v1.0.40'); await caches.open('dragon-cards-0.1'); }); s.mode='ok'; s.dir=B; await open(); ok(await version(p)==='v'+ver,T('הגרסה החדשה בפתיחה הראשונה')); await p.evaluate(async v=>{ for(let i=0;i<100;i++){ const k=await caches.keys(); if(k.includes('dragon-cards-'+v)&&!k.includes('dragon-cards-0.21')) break; await new Promise(r=>setTimeout(r,100)); } },ver); const k=await p.evaluate(()=>caches.keys()); ok(k.sort().join()===`dragon-cards-${ver},tab-v1.0.40`,T('caches: '+k));
    await p.click('#duel'); await p.click('#wold'); await ready(p); ok(await units(p)===mid,T('השמירה עברה לגרסה החדשה')); await s.off(); await open(); ok(await version(p)==='v'+ver,T('החדשה גם בלי רשת')); await s.on();
    // קישורים אחרים באותו דומיין, וגרסאות ישנות בתיקיית game, לא מוחלפים בדף הראשי
    await p.goto(s.url+'game/x.html').catch(()=>{}); ok(!await p.$('.hm'),T('רק הדף הראשי מגיע מהמכשיר')); await open();
    // ---------- העברת התקדמות ----------
    const all=()=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort())); await p.evaluate(()=>localStorage.setItem('other-app','x')); const full=await all(); await c.grantPermissions(['clipboard-read','clipboard-write'],{ origin:new URL(s.url).origin });
    await p.click('#set'); await p.click('#pcopy'); await p.waitForFunction(()=>document.querySelector('#pcopy').textContent===DC.str.prog.done); const code=await p.evaluate(()=>navigator.clipboard.readText()); ok(/^DC1\./.test(code),T('הקוד הועתק'));
    await p.evaluate(()=>{ Object.keys(localStorage).filter(k=>k.startsWith('dragon-cards-')).forEach(k=>localStorage.removeItem(k)); localStorage.setItem('dragon-cards-mute','1'); }); await p.reload(); const before=await all();
    const paste=async t=>{ await p.click('#set'); await p.click('#ppaste'); await p.fill('.pcode',t); await p.click('#pnext'); }, fake=(v,d)=>p.evaluate(([v,d])=>{ const old=DC.version, keep={...localStorage}; localStorage.clear(); for(const k in d) localStorage.setItem(k,d[k]); DC.version=v; const c=DC.site.code(); DC.version=old; localStorage.clear(); for(const k in keep) localStorage.setItem(k,keep[k]); return c; },[v,d]);
    const flip=code.slice(0,200)+(code[200]==='A'?'B':'A')+code.slice(201); for(const [t,x] of [['ריק',''],['סתם טקסט','שלום'],['נחתך',code.slice(0,-9)],['תו אחד שונה',flip],['מגרסה עתידית',await fake('9.9',{ 'dragon-cards-mute':'1' })]]){ await paste(x); ok(!!await p.textContent('.perr')&&!await p.$('#pyes')&&await all()===before,T('קוד לא תקין: '+t)); await p.click('.modal .bx>.btn'); }
    await paste(code); await p.waitForSelector('#pyes'); await p.click('.modal .bx>.btn'); ok(await all()===before,T('ביטול לא משנה כלום'));
    // אין מקום: מה שהיה חוזר
    await paste(code); await p.evaluate(()=>{ const f=Storage.prototype.setItem; let i=0; window.back=()=>{ Storage.prototype.setItem=f; }; Storage.prototype.setItem=function(k,v){ if(++i===2){ Storage.prototype.setItem=f; throw new DOMException('x','QuotaExceededError'); } return f.call(this,k,v); }; }); await p.click('#pyes'); ok(await all()===before&&!!await p.textContent('.perr'),T('אין מקום: הכול נשאר')); await p.evaluate(()=>window.back()); await p.click('.modal .bx>.btn');
    // קוד שעבר בהודעה: שבירות שורה וסימני כיוון
    await paste('\u200f'+code.replace(/(.{70})/g,'$1\n')+' '); await Promise.all([p.waitForNavigation(),p.click('#pyes')]); await p.waitForSelector('.hm'); ok(await all()===full,T('ההתקדמות עברה במלואה')); await p.click('#duel'); await p.click('#wold'); await ready(p); ok(await units(p)===mid,T('והקרב ממשיך'));
    ok(!out.size,T('בקשות החוצה: '+[...out]));
    // בלי service worker בקישור של Claude ובקובץ מקומי
    for(const [host,want] of [['claude.ai',0],['x.claudeusercontent.com',0],['x.github.io',1]]){ const q=await c.newPage(); await q.addInitScript(()=>{ window.regs=0; navigator.serviceWorker.register=async()=>{ window.regs++; }; }); await q.route(`https://${host}/**`,r=>r.fulfill({ contentType:'text/html; charset=utf-8', body:html })); await q.goto(`https://${host}/g/`,{ waitUntil:'load' }); await q.waitForTimeout(200); ok(await q.evaluate(()=>regs)===want,T(`רישום ב-${host}: ${want}`)); await q.close(); }
  }catch(e){ ok(0,T(e.stack.split('\n').slice(0,6).join(' '))); }
  await c?.close(); await s.off().catch(()=>{}); fs.rmSync(tmp,{ recursive:true, force:true }); }
await Promise.all([['phone',{ viewport:{ width:390, height:844 }, isMobile:true, hasTouch:true }],['desk',{ viewport:{ width:1280, height:800 } }]].filter(x=>!only||x[0]===only).map(x=>run(...x)));
console.log(bad?bad+' נכשלו':n+' בדיקות עברו'); process.exit(bad?1:0);
