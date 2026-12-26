// 1 נגד 1 ומסע 1 לא משתנים: אותם seeds נותנים בדיוק אותם משחקים. node sametest.mjs
// 1 נגד 1 נרשם מ-0.14.1, לפני שהתחיל 2 נגד 2. המסע נרשם מ-0.14.2 (זהה ל-0.14.2 לבדה), ששינתה את המפלצות
// נכנסים לחתימה: כל אירוע על כל השדות, כל הפעולות החוקיות, הסיכויים שמוצגים, והמצב המלא בסוף כל תור.
// שינוי מכוון בחוקים, במספרים או במסע: SHOW=1 מדפיס חתימות חדשות. ‏ONLY=journey או ONLY=duel מריץ רק חלק
import fs from 'node:fs'; import vm from 'node:vm'; import crypto from 'node:crypto'; import { ORDER } from './sim.mjs';
for(const f of [...ORDER,'data/monsters.js','journey.js']) vm.runInThisContext(fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'),{filename:f});
const DC=globalThis.DC, E=DC.engine, A=DC.ai, J=DC.journey, K=['fighter','wizard','rogue','cleric'];
const WANT={
  'duel fighter-wizard normal':'f58d9274554bb52e3df80f90',
  'duel fighter-wizard random':'a54321e2bc0a2a42d35a75c2',
  'duel fighter-wizard hard':'1ffe40bb5c5a3090b953f13a',
  'duel fighter-rogue normal':'dd064f9993a2d642933ff2a1',
  'duel fighter-rogue random':'7f3e1004572039bb01d424e7',
  'duel fighter-rogue hard':'2d47f4b797a252f65d660e20',
  'duel rogue-wizard normal':'a8f9ee233de9b5fffb29cabc',
  'duel rogue-wizard random':'d1137259361f0b69b4612f71',
  'duel rogue-wizard hard':'6b21556e8c24eac79bdfb3cf',
  'duel cleric-fighter normal':'9321d250a4f3fbd5af646157',
  'duel cleric-fighter random':'b3cd05b0353dfc333ba77e75',
  'duel cleric-fighter hard':'bccdd1f8114199e0aaab8f5e',
  'duel cleric-wizard normal':'a175022ad1184820bc42ee23',
  'duel cleric-wizard random':'f310c0af9939906c294c1796',
  'duel cleric-wizard hard':'420f0b39f880e23780b8c87c',
  'duel cleric-rogue normal':'198eeac7eca7f2cf975877cc',
  'duel cleric-rogue random':'3877728fed57173fd0fc19a2',
  'duel cleric-rogue hard':'d1dba730f9fa7171141dc449',
  'duel four random':'6aabb1391e2fb505154a73a9',
  'journey 1 normal':'2a0111fa6a0a60975bd2e5a4',
  'journey 1 random':'1da2e8b312fac6ae24fca612',
  'journey 1 hard':'22c5cabbeed185d0a8139e5b',
  'journey 2 normal':'047d9de9711e33339694444a',
  'journey 2 random':'8ce431f1fb1a523764b9bf46',
  'journey 2 hard':'ea7d25be3dd8244ebe78f363',
  'journey 3 normal':'216d1afe71e74379586eeec2',
  'journey 3 random':'16fbdb10de5abec66604ea21',
  'journey 3 hard':'1336a6579aa5e169eaa8247b',
  'journey 4 normal':'d4baf1c937c6d1e5e4e511ed',
  'journey 4 random':'2d07aa677a63a18f0573e587',
  'journey 4 hard':'f24b87e0c8766897a8ba3fa4',
  'journey lesson':'baa22beff411c37a108e4bb5',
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
