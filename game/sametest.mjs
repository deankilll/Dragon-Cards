// 1 נגד 1 ומסע 1 לא משתנים: אותם seeds נותנים בדיוק אותם משחקים. node sametest.mjs
// הכול נרשם מחדש ב-0.16.1 (Critical Hit), אחרי ש-critsame.mjs הראה שמשחקים בלי Critical Hit נשארו זהים ל-0.16
// נכנסים לחתימה: כל אירוע על כל השדות, כל הפעולות החוקיות, הסיכויים שמוצגים, והמצב המלא בסוף כל תור.
// שינוי מכוון בחוקים, במספרים או במסע: SHOW=1 מדפיס חתימות חדשות. ‏ONLY=journey או ONLY=duel מריץ רק חלק
import fs from 'node:fs'; import vm from 'node:vm'; import crypto from 'node:crypto'; import { ORDER } from './sim.mjs';
for(const f of [...ORDER,'data/monsters.js','journey.js']) vm.runInThisContext(fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'),{filename:f});
const DC=globalThis.DC, E=DC.engine, A=DC.ai, J=DC.journey, K=['fighter','wizard','rogue','cleric'];
// 1 נגד 1 רץ כאן עם הזירות וה-Spell Slots של 0.16.6. חתימות זהות = שום דבר אחר לא השתנה. המשחקים עם הערכים החדשים נרשמים ב-dicetest.mjs
DC.rules.layouts=[[5,9,10,14],[6,9,10,13],[4,6,13,15],[5,7,12,14]]; DC.classes.wizard.slots.start=2;
// וגם עם הרמות של 0.16.7 ל-Wizard (Shocking Grasp ב-7, ‏Arcane Recovery ב-6), כאן ובמסע 1
for(const W of [DC.classes.wizard,DC.classes.jwizard]){ const f=id=>W.features.find(x=>x.id===id), a=id=>W.actions.find(x=>x.id===id); W.opp[1].lvl=a('shock').lvl=f('sg').lvl=7; f('slot5').slots=2; a('recovery').ops[0].slots=2; /* הערכים של 0.20 */ f('sg').slots=2; a('recovery').lvl=f('recF').lvl=6; delete f('recF').slots; }
const WANT={
  'duel fighter-wizard normal':'178dbd923fe4a442f9899a97',
  'duel fighter-wizard random':'253e974e9d764c88cf0715c3',
  'duel fighter-wizard hard':'8159fca08be111108ec0a8cb',
  'duel fighter-rogue normal':'34f902a118fcadbf75cc22b7',
  'duel fighter-rogue random':'d75ee2f115a81ab87dd3113d',
  'duel fighter-rogue hard':'027860583ede14e55f3ba9ce',
  'duel rogue-wizard normal':'78682c8eeade95270167991d',
  'duel rogue-wizard random':'d804924e707a169b0c4674f4',
  'duel rogue-wizard hard':'a72af7547da44e8b9fe113b0',
  'duel cleric-fighter normal':'abaf7e00e8fd1e1798f54693',
  'duel cleric-fighter random':'80e8d3058b1d9869dba61c88',
  'duel cleric-fighter hard':'35aa8c44e9e87686d69eb45a',
  'duel cleric-wizard normal':'c796b2de3f28d15d33835513',
  'duel cleric-wizard random':'1cb1f2196023476c42027737',
  'duel cleric-wizard hard':'05879f3d88de02a959d01d02',
  'duel cleric-rogue normal':'2ab94cf9e5bdad3751da9b10',
  'duel cleric-rogue random':'5d12bdddb4c1fc7ec8e185ac',
  'duel cleric-rogue hard':'7ab73ff538917395b53f0225',
  'duel four random':'7e4cca2507e925479ab49054',
  'journey 1 normal':'c743c527918c1a6852c56390',
  'journey 1 random':'f7a38bb681be2a35c1b477be',
  'journey 1 hard':'e5e1f7900d97c1e9ea7fd14d',
  'journey 2 normal':'aeb74de4e58125f30e7835d6',
  'journey 2 random':'3783a603e301e4d2ae349bb9',
  'journey 2 hard':'edec8c041cf82114cff92aab',
  'journey 3 normal':'e9cb7b85cc00fae7c35a0f63',
  'journey 3 random':'95d4b05034a2bea3e8e93257',
  'journey 3 hard':'e8c053897cdfc2e4f7d1cfbf',
  'journey 4 normal':'04540d092752478fcdbfb625',
  'journey 4 random':'bcc02c435f44e59d1fce7f35',
  'journey 4 hard':'c6f141760a145f6c11165a67',
  'journey lesson':'38bda6a9ac9967c105bd5bcc',
};
const state=S=>JSON.stringify([S.rng,S.n,S.round,S.turn,S.over,S.wall,S.zones,S.p.map(P=>[P.cls,P.side,P.pos,P.lvl,P.hp,P.max,P.a,P.b,P.m,P.r,P.mu,P.sp,P.slots,P.hand,P.deck,P.disc,P.st,P.conc,P.used,P.tused])]);
function play(h,S,mode,seed,brains){ let rs=seed*7+1, k=0; const rnd=()=>{ rs=Math.imul(rs^rs>>>15,2246822519)+0x9E3779B9|0; return (rs>>>0)/4294967296; };
  // אקראי: גם התשובות ל-Reaction אקראיות
  const drive=g=>{ if(mode!=='random') return A.drive(g,S); let r=g.next(); while(!r.done){ const q=r.value; r=g.next(q.k==='react'?[null,...q.opts][Math.floor(rnd()*(q.opts.length+1))]:q.k==='opp'?rnd()<.7:q.k==='step'?(rnd()<.3?null:q.opts[Math.floor(rnd()*q.opts.length)].to):A.react(S,q)); } };
  const flush=()=>{ for(const e of S.ev) if(e.t==='heal') for(const k of ['by','name','all','lim','parts']) delete e[k]; /* נוספו ב-0.21, לתצוגה */ h.update(JSON.stringify(S.ev)); S.ev.length=0; };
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
