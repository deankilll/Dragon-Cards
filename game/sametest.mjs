// 1 נגד 1 ומסע 1 לא משתנים: אותם seeds נותנים בדיוק אותם משחקים. node sametest.mjs
// הכול נרשם מחדש ב-0.15 (Critical Hit), אחרי ש-critsame.mjs הראה שמשחקים בלי Critical Hit נשארו זהים ל-0.14.2
// נכנסים לחתימה: כל אירוע על כל השדות, כל הפעולות החוקיות, הסיכויים שמוצגים, והמצב המלא בסוף כל תור.
// שינוי מכוון בחוקים, במספרים או במסע: SHOW=1 מדפיס חתימות חדשות. ‏ONLY=journey או ONLY=duel מריץ רק חלק
import fs from 'node:fs'; import vm from 'node:vm'; import crypto from 'node:crypto'; import { ORDER } from './sim.mjs';
for(const f of [...ORDER,'data/monsters.js','journey.js']) vm.runInThisContext(fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'),{filename:f});
const DC=globalThis.DC, E=DC.engine, A=DC.ai, J=DC.journey, K=['fighter','wizard','rogue','cleric'];
const WANT={
  'duel fighter-wizard normal':'23a209bffb9a6bed4b686171',
  'duel fighter-wizard random':'877223ba5bdcad304a638082',
  'duel fighter-wizard hard':'889fc814392dbcaf3248ba02',
  'duel fighter-rogue normal':'b78d2ad774662a3610411247',
  'duel fighter-rogue random':'01e3bbe27c7677c63b514c40',
  'duel fighter-rogue hard':'78174815af9acbb99ed5a25e',
  'duel rogue-wizard normal':'61487cbdce857cd3c01ffec5',
  'duel rogue-wizard random':'34680ff09a4152fca076baeb',
  'duel rogue-wizard hard':'d1f2100f991701bd4dc95cb1',
  'duel cleric-fighter normal':'3650e0fe8041f1c0f6fe5da4',
  'duel cleric-fighter random':'fad64c5c2cb338ec63374278',
  'duel cleric-fighter hard':'1931d5247dff88e4aa6fcde8',
  'duel cleric-wizard normal':'446e39ad8b41dd360d97185c',
  'duel cleric-wizard random':'6da49d11cc069c233e88abe3',
  'duel cleric-wizard hard':'97c3620b4a28e346a4c05793',
  'duel cleric-rogue normal':'acede2286e591f4f72ed1140',
  'duel cleric-rogue random':'759c49f614c5f8573f2a52d9',
  'duel cleric-rogue hard':'84165dc790ad36cb9881b0fb',
  'duel four random':'19eaa37be7687a59af636678',
  'journey 1 normal':'cd06f1e98327d5a60ae677bb',
  'journey 1 random':'bd47c78e0f6f99d426b708be',
  'journey 1 hard':'5c2edffb0ebb121424f45ae3',
  'journey 2 normal':'d9e8e6a5f7c2820dcdb9286a',
  'journey 2 random':'0148bbc0d42007ce12248aa9',
  'journey 2 hard':'9c0ef2fa3c192477f4c28def',
  'journey 3 normal':'e561b1de92af25238a824f79',
  'journey 3 random':'45469969406033a3f78113c4',
  'journey 3 hard':'b25552eaaa11c0253746aa7e',
  'journey 4 normal':'1adee89c70102195809ba8a0',
  'journey 4 random':'de8af59a0a281b0118efbad3',
  'journey 4 hard':'8906c363b7ec7aa4a0cb213d',
  'journey lesson':'37e8e3083daeae18cee4ac8a',
};
const state=S=>JSON.stringify([S.rng,S.n,S.round,S.turn,S.over,S.wall,S.zones,S.p.map(P=>[P.cls,P.side,P.pos,P.lvl,P.hp,P.max,P.a,P.b,P.m,P.r,P.mu,P.sp,P.slots,P.hand,P.deck,P.disc,P.st,P.conc,P.used,P.tused])]);
function play(h,S,mode,seed,brains){ let rs=seed*7+1, k=0; const rnd=()=>{ rs=Math.imul(rs^rs>>>15,2246822519)+0x9E3779B9|0; return (rs>>>0)/4294967296; };
  // אקראי: גם התשובות ל-Reaction אקראיות
  const drive=g=>{ if(mode!=='random') return A.drive(g,S); let r=g.next(); while(!r.done){ const q=r.value; r=g.next(q.k==='react'?[null,...q.opts][Math.floor(rnd()*(q.opts.length+1))]:q.k==='opp'?rnd()<.7:q.k==='step'?(rnd()<.3?null:q.opts[Math.floor(rnd()*q.opts.length)].to):A.react(S,q)); } };
  const flush=()=>{ h.update(JSON.stringify(S.ev)); S.ev.length=0; };
  while(S.over===null&&k++<200){ const w=S.turn, br=brains&&DC.classes[S.p[w].cls].brain; drive(E.begin(S)); if(S.over!==null) break;
    if(br){ for(const a of J.scripted(S)?J.goblinScript(S,E):br(S,E)){ h.update(JSON.stringify(a)); drive(E.act(S,a)); if(S.over!==null) break; } }
    else for(let i=0;i<16&&S.over===null&&S.p[w].hp>0;i++){ const L=E.legal(S,w); h.update(JSON.stringify(L)); if(i===0) for(const a of L){ const d=E.defOf(S.p[w],a); if(d&&(d.range||d.pick)) h.update(JSON.stringify(E.odds(S,w,d,{to:a.to,t:a.t}))||''); }
      const a=mode==='random'?(L.length&&rnd()>.12?L[Math.floor(rnd()*L.length)]:null):mode==='hard'?A.choose(S,{samples:4,depth:S.p.length>2?2:1,seed:seed*31+k*7+i}):A.normal(S,w); if(!a||a.k==='e') break; h.update(JSON.stringify(a)); drive(E.act(S,a)); }
    if(S.over===null) drive(E.finish(S)); flush(); h.update(state(S)); } }
let bad=0, n=0; const t0=Date.now(), only=process.env.ONLY;
const check=(name,N,make)=>{ if(only&&!name.startsWith(only)) return; const h=crypto.createHash('sha256'); for(let g=0;g<N;g++) make(h,g); const x=h.digest('hex').slice(0,24); n+=N; if(process.env.SHOW) console.log(`  '${name}':'${x}',`); else if(x!==WANT[name]){ bad++; console.log('✕ השתנה: '+name); } };
const duel=(cls,mode)=>(h,g)=>{ const seed=g*7919+17, S=E.create({seed,first:g%cls.length,cls,log:1}); S.p.forEach((P,i)=>E.mulligan(S,i,A.mull(S,i))); play(h,S,mode,seed); };
for(const a of K) for(const b of K) if(a<b) for(const [mode,N] of [['normal',60],['random',60],['hard',4]]) check(`duel ${a}-${b} ${mode}`,N,(h,g)=>duel(g%2?[a,b]:[b,a],mode)(h,g));
// ארבע דמויות על לוח 4×5, בכללים הישנים (כך test.mjs בודק את המנוע)
check('duel four random',60,duel(['fighter','rogue','wizard','cleric'],'random'));
for(let f=0;f<J.FIGHTS.length;f++) for(const [mode,N] of [['normal',60],['random',40],['hard',2]]) check(`journey ${f+1} ${mode}`,N,(h,g)=>{ const run=J.newRun(); for(let i=0;i<f;i++) J.won(run); const seed=g*7919+17; play(h,J.create(run,f,seed,{log:1}),mode,seed,1); });
check('journey lesson',40,(h,g)=>play(h,J.create(J.newRun(),0,g*7919+17,{log:1,lesson:1}),'normal',g,1));
console.log(bad?bad+' השתנו':n+' משחקים זהים',((Date.now()-t0)/1000).toFixed(0)+'s'); if(bad) process.exitCode=1;
