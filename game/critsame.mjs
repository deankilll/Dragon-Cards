// כלל ה-Critical Hit (0.15) מול הקוד הישן: משחק בלי אף Critical Hit זהה לגמרי, ומשחק עם Critical Hit זהה עד הראשון. node critsame.mjs [git ref=0628073]
// אותם seeds בשני המנועים, זה לצד זה: 1 נגד 1, מסע 1 ו-2 נגד 2. נבדק כל אירוע, כל פעולה חוקית והמצב המלא בסוף כל תור.
// ביריב הקשה הפעולות נלקחות מהמשחק הישן, כי הוא מדמיין עתידים שיש בהם Critical Hit ויכול לבחור אחרת גם במשחק בלי אחד כזה
import fs from 'node:fs'; import vm from 'node:vm'; import { execFileSync, spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { ORDER } from './sim.mjs';
// שלושה חלקים במקביל: duel, journey, duo
const part=process.argv[3]; if(!part){ const go=p=>new Promise(r=>spawn(process.execPath,[fileURLToPath(import.meta.url),process.argv[2]||'0628073',p],{stdio:'inherit'}).on('exit',r)); process.exit(Math.max(...await Promise.all(['duel','journey','duo'].map(go)))); }
const ref=process.argv[2], FILES=[...ORDER,'data/monsters.js','journey.js','data/duo.js','duo-ai.js'], here=new URL('.',import.meta.url);
const load=read=>{ const c=vm.createContext({ console }); for(const f of FILES) vm.runInContext(read(f),c,{filename:f}); return vm.runInContext('DC',c); };
const OLD=load(f=>execFileSync('git',['show',`${ref}:./src/${f}`],{cwd:here,encoding:'utf8',maxBuffer:1e8})), NEW=load(f=>fs.readFileSync(new URL('./src/'+f,here),'utf8'));
const K=['fighter','wizard','rogue','cleric'], TEAMS=K.flatMap((a,i)=>K.slice(i+1).map(b=>[a,b]));
const state=S=>JSON.stringify({...S,ev:0,stat:0});
// משחק אחד כרשימה של צעדים. at = הצעד שבו היה ה-Critical Hit הראשון
function play(D,J,S,mode,seed,acts){ const E=D.engine, A=D.ai, L=[], done=[]; let rs=seed*7+1, k=0, at=-1, i=0; const rnd=()=>{ rs=Math.imul(rs^rs>>>15,2246822519)+0x9E3779B9|0; return (rs>>>0)/4294967296; };
  const drive=g=>{ let r=g.next(); while(!r.done){ const q=r.value; r=g.next(mode!=='random'?A.react(S,q):q.k==='react'?[null,...q.opts][Math.floor(rnd()*(q.opts.length+1))]:q.k==='opp'?rnd()<.7:q.k==='step'?(rnd()<.3?null:q.opts[Math.floor(rnd()*q.opts.length)].to):A.react(S,q)); }
    if(at<0&&S.ev.some(e=>e.t==='roll'&&e.crit)) at=L.length; L.push(JSON.stringify(S.ev)); S.ev.length=0; };
  while(S.over===null&&k++<200){ const w=S.turn, br=J&&D.classes[S.p[w].cls].brain; drive(E.begin(S)); if(S.over!==null) break;
    if(br){ for(const a of J.scripted(S)?J.goblinScript(S,E):br(S,E)){ drive(E.act(S,a)); if(S.over!==null) break; } }
    else for(let n=0;n<20&&S.over===null&&S.p[w].hp>0;n++){ const M=E.legal(S,w); L.push(JSON.stringify(M)); const a=acts?acts[i++]:mode==='random'?(M.length&&rnd()>.12?M[Math.floor(rnd()*M.length)]:null):mode==='hard'?A.choose(S,{samples:4,depth:1,seed:seed*31+k*7+n}):A.normal(S,w); done.push(a); if(!a||a.k==='e') break;
      // אחרי Critical Hit המשחק נפרד מהישן, ופעולה שלו כבר לא בהכרח חוקית
      if(acts&&!M.some(m=>JSON.stringify(m)===JSON.stringify(a))) return { L, at, done }; drive(E.act(S,a)); }
    if(S.over===null) drive(E.finish(S)); L.push(state(S)); } return { L, at, done }; }
const sum={}; let bad=0;
function check(group,seed,mode,make){ const a=play(...make(OLD),mode,seed), b=play(...make(NEW),mode,seed,mode==='hard'?a.done:undefined), s=sum[group]??={ n:0, clean:0, crit:0 }; s.n++; a.at<0?s.clean++:s.crit++;
  // בלי Critical Hit: הכול. עם: כל מה שלפניו
  const upto=a.at<0?Math.max(a.L.length,b.L.length):a.at; for(let i=0;i<upto;i++) if(a.L[i]!==b.L[i]){ if(bad++<5) console.log(`✕ ${group} ${mode} seed ${seed}: שונה בצעד ${i} מתוך ${a.L.length}`,'\n ',String(a.L[i]).slice(0,300),'\n ',String(b.L[i]).slice(0,300)); return; }
  if(a.at<0!==b.at<0||a.at>=0&&a.at!==b.at){ bad++; console.log('✕ Critical Hit במקום אחר',group,seed); } }
if(part==='duel') for(const a of K) for(const b of K) if(a<b) for(const [mode,N] of [['normal',250],['random',250],['hard',3]]) for(let g=0;g<N;g++){ const seed=g*7919+17; check('1 נגד 1 '+mode,seed,mode,DC=>{ const S=DC.engine.create({seed,first:g%2,cls:g&2?[a,b]:[b,a],log:1}); S.p.forEach((P,i)=>DC.engine.mulligan(S,i,DC.ai.mull(S,i))); return [DC,null,S]; }); }
if(part==='journey') for(let f=0;f<4;f++) for(const [mode,N] of [['normal',250],['random',250]]) for(let g=0;g<N;g++){ const seed=g*7919+17; check('מסע '+mode,seed,mode,DC=>{ const J=DC.journey, run=J.newRun(); for(let i=0;i<f;i++) J.won(run); return [DC,J,J.create(run,f,seed,{log:1})]; }); }
if(part==='duo') for(const [mode,N] of [['normal',400],['random',900]]) for(let g=0;g<N;g++){ const seed=g*7919+17; check('2 נגד 2 '+mode,seed,mode,({duo:D})=>[D,null,D.engine.create({seed,teams:[TEAMS[g%6],TEAMS[(g/6|0)%6]],log:1})]); }
for(const k in sum) console.log(`${k}: ${sum[k].n} משחקים. בלי Critical Hit ${sum[k].clean}, עם ${sum[k].crit}`); console.log(bad?bad+' שונים':part+': כולם זהים. בלי Critical Hit עד הסוף, ועם Critical Hit עד הראשון'); if(bad) process.exitCode=1;
