// הטלות נזק: אותו seed נותן אותו משחק כמו לפני 0.9.1, והקוביות שמוצגות הן אלה שהמנוע הטיל. node dicetest.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import crypto from 'node:crypto'; import assert from 'node:assert/strict'; import { ORDER } from './sim.mjs';
const g=globalThis; g.window??=g; for(const f of ORDER) vm.runInThisContext(fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'),f); const DC=g.DC, E=DC.engine; let n=0; const t=(name,f)=>{ try{ f(); n++; }catch(e){ console.log('✕',name,'\n ',e.message.slice(0,900)); process.exitCode=1; } };
// הוספנו רק את האירוע pool ואת השדה parts. בלעדיהם הכול חייב להיות זהה
const plain=ev=>JSON.stringify(ev.filter(e=>e.t!=='pool'),(k,v)=>k==='parts'||k==='ed'?undefined:v), POOL=[];
const game=(h,cls,seed,mode)=>{ const S=E.create({seed:seed*7919+17,first:seed%2,cls,log:1}); for(const i of [0,1]) E.mulligan(S,i,DC.ai.mull(S,i)); let k=0; const flush=()=>{ h.update(plain(S.ev)); POOL.push(S.ev.splice(0)); };
  while(S.over===null&&k++<120){ const w=S.turn; DC.ai.drive(E.begin(S),S); for(let i=0;i<14&&S.over===null;i++){ const a=mode==='normal'?DC.ai.normal(S,w):DC.ai.choose(S,{samples:4,depth:1,seed:seed*31+k*7+i}); if(!a||a.k==='e') break; h.update(JSON.stringify(a)); DC.ai.drive(E.act(S,a),S); } if(S.over===null) DC.ai.drive(E.finish(S),S); flush(); } h.update(JSON.stringify([S.over,S.round,S.rng,S.p.map(p=>[p.hp,p.pos,p.hand])])); };
// נרשם מהקוד שלפני הטלות הנזק. הזוגות של Rogue עודכנו ב-0.9.2 (40 HP). עודכנו גם ב-0.9.3 (Prone). ‏Fighter מול Wizard עודכן ב-0.9.4 (סבב 16). שינוי בחוקים, במספרים או ביריב משנה אותם בכוונה: SHOW=1 מדפיס את החדשים
const WANT={
  'fighter-wizard normal':'2f0bfb7faccd2c62417f5977', 'fighter-wizard hard':'63a3f90905f80910431c0687',
  'rogue-fighter normal':'2705bbfe9fe79c2c81205970', 'rogue-fighter hard':'31c7f1da3dbdb05b08d19937',
  'rogue-wizard normal':'127bd444aa94d8d396fbdbb2', 'rogue-wizard hard':'ff120416fe2609862f5fef3f',
  // Cleric עודכן ב-0.10.1 (8 HP לרמה) וב-0.10.2 (שטח פוגע ברגע ההנחה). כל הזוגות עודכנו ב-0.10.3 (Arcane Hand, ‏Slow, ‏Reaction, והיריב הרגיל)
  'cleric-fighter normal':'0ad28501acde2c2d17895244', 'cleric-fighter hard':'e206a114a8cdb3846a288674',
  'cleric-wizard normal':'a1617bd4146315c0a9cea726', 'cleric-wizard hard':'3ca89ed53c9b40a35add2fdb',
  'cleric-rogue normal':'e08e842bc8fe5e614caebbe9', 'cleric-rogue hard':'76eb1749348cecd5376e2555' };
for(const cls of [['fighter','wizard'],['rogue','fighter'],['rogue','wizard'],['cleric','fighter'],['cleric','wizard'],['cleric','rogue']]) for(const [mode,N] of [['normal',80],['hard',8]]) t(`${cls.join('-')} ${mode}: אותו משחק`,()=>{ const h=crypto.createHash('sha256'); for(let s=0;s<N;s++) game(h,cls,s,mode); const x=h.digest('hex').slice(0,24), k=cls.join('-')+' '+mode; if(process.env.SHOW) console.log(`  '${k}':'${x}',`); assert.equal(x,WANT[k],k); });
// סכום החלקים = הנזק. half ו-evasion מחליפים את הסכום
const total=ps=>ps.reduce((a,p)=>p.k==='half'||p.k==='evasion'?p.n:a+(p.r?p.r.reduce((x,y)=>x+y,0):p.n),0);
t('כל הטלה: הקוביות בטווח, הסכום הוא הנזק, וכל נזק מגיע עם הטלה',()=>{ let c=0,crit=0,half=0,cut=0; const kinds=new Set(); for(const L of POOL){ let p=null,left=0; for(const e of L){ if(e.t==='pool'){ assert.equal(p,null); p=e; left=e.n; c++; crit+=e.crit; assert.equal(total(e.parts),e.n,JSON.stringify(e)); for(const x of e.parts){ kinds.add(x.k); if(x.r){ assert.equal(x.r.length,x.d[0]); assert.ok(x.r.every(v=>v>=1&&v<=x.d[1])); } } half+=e.parts.some(x=>x.k==='half'||x.k==='evasion'); }
    if(e.t==='cut'){ cut++; left-=e.n; if(e.parts[0].k!=='half') assert.ok(e.n<=total(e.parts)); } if(e.t==='dmg'){ assert.ok(p,'נזק בלי הטלה'); assert.equal(e.n,left); assert.equal(e.type,p.type); p=null; } if(e.t==='blocked'&&e.all){ assert.ok(p); assert.equal(left,0); p=null; } } assert.equal(p,null); }
  assert.ok(c>2000&&crit>30&&half>30&&cut>20,[c,crit,half,cut].join()); for(const k of ['dice','stat','sneak','half','evasion','st','crit','holy']) assert.ok(kinds.has(k),'לא נבדק '+k); });
t('Critical Hit מכפיל קוביות ולא תוספות, גם ב-Sneak Attack',()=>{ let n=0; for(const L of POOL) for(const e of L) if(e.t==='pool'&&e.name==='Shortsword'){ const w=e.parts[0]; assert.deepEqual(w.d,[e.crit?2:1,6]); const s=e.parts.find(x=>x.k==='sneak'); if(s&&e.crit){ n++; assert.equal(s.d[0]%2,0); } assert.equal(e.parts.filter(x=>x.k==='stat'&&x.stat==='dex').length,1); } assert.ok(n>5,n); });
t('הסימולציה של היריב לא רושמת כלום',()=>{ const S=E.create({seed:4,first:0,cls:['rogue','wizard']}); DC.ai.drive(E.begin(S),S); assert.equal(E.clone(S).ev,null); });
console.log(n+' בדיקות של הטלות נזק עברו');
