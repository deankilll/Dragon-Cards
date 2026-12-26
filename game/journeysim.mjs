// מסע 1 על הקוד האמיתי של המשחק: node journeysim.mjs [1000] [normal|novice|hard] [fights=1,2] [s20]
// normal = היריב הרגיל משחק את ה-Fighter. novice = רבע מהפעולות מהלך חוקי אקראי. hard = המתכנן (איטי). היעד נמדד ב-normal.
import fs from 'node:fs'; import vm from 'node:vm'; import os from 'node:os'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
// ‏sim.mjs מריץ worker משלו כשמייבאים אותו מתוך worker, אז רשימת הקבצים עוברת אליו מהתהליך הראשי
export const files=async()=>[...(await import('./sim.mjs')).ORDER,'data/monsters.js','journey.js'];
export function load(list){ for(const f of list) vm.runInThisContext(fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'),{filename:f}); return globalThis.DC; }
export const TARGET=[97,[92,95]];
// מה שעובר לקרב 2. בלי בחירת שיפורים (PICK=0) יש רק עליית רמה
export const runFor=(DC,fi,seed)=>{ const J=DC.journey, run=J.newRun(); for(let f=0;f<fi;f++){ J.won(run); if(run.pick!==null) J.take(run,J.REWARDS[f][(Math.imul(seed,2654435761)>>>8)%3].id); } return run; };
export function fight(DC,fi,seed,who,samples=20){ const E=DC.engine, A=DC.ai, S=DC.journey.create(runFor(DC,fi,seed),fi,seed);
  if(fi===1){ E.mulligan(S,0,S.p[0].hand.slice(2).map((id,i)=>DC.cards[id].level>DC.journey.LEVELS[fi]+1?i+2:-1).filter(i=>i>=0)); }
  let turns=0, mine=0, noAtk=0;
  while(S.over===null&&turns++<240){ const w=S.turn, br=DC.classes[S.p[w].cls].brain; A.drive(E.begin(S),S); if(S.over!==null) break;
    if(br){ for(const a of br(S,E)){ A.drive(E.act(S,a),S); if(S.over!==null) break; } }
    else { let atk=0; for(let i=0;i<12&&S.over===null;i++){ let a=null; if(who==='hard') a=A.choose(S,{ samples, depth:S.p.length }); else { if(who==='novice'&&E.rnd(S)<.25){ const L=E.legal(S,0); if(L.length) a=L[Math.floor(E.rnd(S)*L.length)]; } a??=A.normal(S,0); } if(!a||a.k==='e') break; if(a.k!=='m'){ const D=E.defOf(S.p[0],a); if(D.range||D.pick==='charge') atk=1; } A.drive(E.act(S,a),S); } mine++; if(!atk) noAtk++; }
    if(S.over===null) A.drive(E.finish(S),S); }
  return { win:S.over===0, open:S.over===null, round:S.round, hp:S.p[0].hp/S.p[0].max, lvl:S.p[0].lvl, mine, noAtk }; }
const sum=(l,f)=>l.reduce((s,x)=>s+f(x),0), pc=(a,b)=>b?+(100*a/b).toFixed(1):0;
if(!isMainThread){ const j=workerData, DC=load(j.files), out=[]; for(let g=j.from;g<j.to;g++) out.push(fight(DC,j.f,g*7919+17,j.who,j.samples)); parentPort.postMessage(out); }
else if(process.argv[1]===fileURLToPath(import.meta.url)){ const a=process.argv.slice(2), n=+(a.find(x=>/^\d{2,}$/.test(x))||1000), who=a.filter(x=>/^(normal|novice|hard)$/.test(x)), fights=(a.find(x=>x.startsWith('fights='))||'fights=1,2').slice(7).split(',').map(x=>x-1), samples=+(a.find(x=>/^s\d+$/.test(x))||'s20').slice(1);
  const list=await files();
  for(const f of fights) for(const w of who.length?who:['normal','novice']){ const W=Math.min(os.cpus().length,n), G=(await Promise.all([...Array(W)].map((_,i)=>new Promise((r,j)=>{ const k=new Worker(fileURLToPath(import.meta.url),{ workerData:{ files:list, f, who:w, samples, from:Math.floor(n*i/W), to:Math.floor(n*(i+1)/W) } }); k.on('message',r); k.on('error',j); })))).flat(), win=G.filter(g=>g.win);
    console.log(JSON.stringify({ fight:f+1, who:w, n, win:pc(win.length,n), goal:w==='normal'?TARGET[f]:undefined, open:G.filter(g=>g.open).length||undefined, rounds:+(sum(G,g=>g.round)/n).toFixed(1), hpLeft:pc(sum(win,g=>g.hp),win.length), noAtk:pc(sum(G,g=>g.noAtk),sum(G,g=>g.mine)), lvl:+(sum(G,g=>g.lvl)/n).toFixed(1) })); } }
