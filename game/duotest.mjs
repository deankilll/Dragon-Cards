// כללי 2 נגד 2. node duotest.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict'; import { ORDER } from './sim.mjs';
export const FILES=[...ORDER,'data/duo.js'];
for(const f of FILES) vm.runInThisContext(fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'),{filename:f});
const DC=globalThis.DC, D=DC.duo, E=D.engine, E1=DC.engine; let n=0; const eq=assert.equal, same=assert.deepEqual, ok=assert.ok;
const t=(name,f)=>{ try{ f(); n++; }catch(e){ console.log('✕',name,'\n ',(e.stack||'').split('\n').slice(0,4).join('\n  ').slice(0,900)); process.exitCode=1; } };
const X=p=>p%E.W, Y=p=>p/E.W|0, wall=l=>l.reduce((m,p)=>m|1<<p,0);
// ---------- לוח ----------
t('שני גדלים חיים יחד: 4×5 ל-1 נגד 1, ‏5×6 לצוות',()=>{ same([E1.W,E1.H,E1.N],[4,5,20]); same([E.W,E.H,E.N],[5,6,30]); eq(E1.dist(0,19),4); eq(E.dist(0,29),5); eq(E1.dist(3,4),3); eq(E.dist(3,4),1); for(let p=0;p<30;p++) for(const q of E.STEP[p]) eq(Math.abs(X(p)-X(q))+Math.abs(Y(p)-Y(q)),1); });
t('סידורי העמודים: 4, סימטריים, 4 עמודים, ותמיד יש דרך גם כשמשבצת אחת תפוסה',()=>{ const L=D.rules.layouts; eq(L.length,4); eq(new Set(L.map(String)).size,4); const joined=b=>{ const f=[...Array(30).keys()].filter(p=>!(b>>p&1)), s=new Set([f[0]]), q=[f[0]]; while(q.length) for(const c of E.STEP[q.pop()]) if(!(b>>c&1)&&!s.has(c)){ s.add(c); q.push(c); } return s.size===f.length; };
  for(const l of L){ eq(l.length,4); same(l.map(p=>29-p).sort((a,b)=>a-b),l); for(const p of [1,3,26,28]) ok(!l.includes(p),'עמוד על מקום התחלה'); const m=wall(l); ok(joined(m)); for(let c=0;c<30;c++) if(!(m>>c&1)) ok(joined(m|1<<c),l+' נחסם ב-'+c); } });
t('מחסה על 5×6: זהה לשני הכיוונים, אין בין צמודים, ויש גם Half וגם Total',()=>{ const c=[0,0,0]; for(const l of D.rules.layouts){ const S={wall:wall(l)}; for(let a=0;a<30;a++) for(let b=0;b<30;b++){ if(a===b||S.wall>>a&1||S.wall>>b&1) continue; const v=E.cover(S,a,b); eq(v,E.cover(S,b,a)); if(E.dist(a,b)===1) eq(v,0); c[v]++; if(v) ok(l.includes(E.coverBy(S,a,b))); else eq(E.coverBy(S,a,b),-1); } } ok(c[1]>400&&c[2]>400,c.join()); });
t('כלל שליש המשבצת לא גבולי: אין קו שעובר קרוב לשליש',()=>{ for(let a=0;a<30;a++) for(let b=0;b<30;b++) if(a!==b) for(let c=0;c<30;c++){ const vx=X(b)-X(a), vy=Y(b)-Y(a), o=Math.abs(vx*(Y(c)-Y(a))-vy*(X(c)-X(a)))/Math.hypot(vx,vy); ok(Math.abs(o-1/3)>.009,[a,b,c,o].join()); } });
console.log(n+' בדיקות של 2 נגד 2 עברו');
