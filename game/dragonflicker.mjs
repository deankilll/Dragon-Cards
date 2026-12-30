// הדרקון לא מהבהב: קרב דרקון מלא במהירות רגילה, מהכניסה ועד הסוף, בלחיצות. סופר כמה פעמים .drg3.main ו-.lair3 נוספו לעמוד (מותר רק בכניסה, בהחלפת תנוחה ובשינוי גודל אמיתי),
// ובודק בכל פריים שהוא לא קופץ ביותר מ-3 פיקסלים כשאין אנימציה. node dragonflicker.mjs [390x844,360x640,1440x900] [seed]. כדקה וחצי, כל הגדלים יחד
import { createRequire } from 'module'; import fs from 'node:fs'; import { FAST, PLAY, WATCH } from './flickcase.mjs';
const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright');
const [,,sz='390x844,360x640,1440x900',seed='5']=process.argv, ver=/version:'([^']+)'/.exec(fs.readFileSync('src/registry.js','utf8'))[1], url='file://'+process.cwd()+`/dragon-cards-${ver}.html`;
const b=await chromium.launch(); let fails=0, n=0;
await Promise.all(sz.split(',').map(async s=>{ const [w,h]=s.split('x').map(Number), c=await b.newContext({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900}), p=await c.newPage(); p.setDefaultTimeout(20000); const ok=(x,t)=>{ n++; if(!x){ fails++; console.log('✗',s,t); } }; p.on('pageerror',e=>ok(0,e.message));
  try{ await p.goto(url); await p.evaluate(FAST,5); await p.reload(); await p.evaluate(PLAY,+seed); await p.evaluate(WATCH); await p.click('#j2'); await p.click('.story .fight');
    // שינוי גובה קטן (שורת הכתובת של Safari) באמצע הקרב לא בונה כלום
    let small=0; const t0=Date.now(); while(Date.now()-t0<150000){ await p.waitForTimeout(120); const r=await p.evaluate(()=>window.play1()); if(r==='end') break; if(r==='turn'&&!small){ small=1; const a=await p.evaluate(()=>{ FL.off=1; return FL.add.length+FL.lair; }); for(const d of [-14,0]){ await p.setViewportSize({width:w,height:h+d}); await p.evaluate(()=>{ FL.last=null; }); await p.waitForTimeout(250); } ok(a===await p.evaluate(()=>{ FL.last=null; FL.off=0; return FL.add.length+FL.lair; }),'שינוי גובה קטן בנה מחדש'); } }
    const r=await p.evaluate(()=>FL); console.log(s,`${(Date.now()-t0)/1000|0} שניות, ${r.round} סבבים, פריימים ${r.frames} (הארוך ${r.max.toFixed(0)}ms), דרקון ${r.add.join('>')}, רקע ${r.lair}, קפיצות ${r.jumps.length}, רעידות ${r.shakes}, הבזקים ${r.hits}`);
    ok(r.over!==null,'הקרב לא נגמר'); ok(r.ph.join('')==='123','כל השלבים: '+r.ph); ok(r.add.join('>')===r.want.join('>'),`נוסף ${r.add.join('>')} במקום ${r.want.join('>')}`); ok(r.lair===1,'הרקע נוסף '+r.lair); ok(!r.jumps.length,'קפץ: '+r.jumps.slice(0,4).join(' | ')); ok(!r.empty,'פריים בלי דרקון: '+r.empty); ok(r.shakes>2&&r.hits>3,'היו רעידות ופגיעות'); ok(w>=900||r.geo.length===1,'הלוח זז בין התורות: '+r.geo.join(' | '));
  }catch(e){ ok(0,e.message.split('\n').slice(0,3).join(' ')); } await c.close(); }));
await b.close(); console.log(fails?fails+' נכשלו':n+' בדיקות עברו'); process.exit(fails?1:0);
