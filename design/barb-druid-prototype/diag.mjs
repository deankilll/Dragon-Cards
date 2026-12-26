// אבחון זוג: node diag.mjs a b normal|hard games "sets"
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import fs from 'node:fs'; import vm from 'node:vm';
if(isMainThread){
  const [a,b,lv,N,extra='']=process.argv.slice(2);
  const sets=[]; for(const f of ['druid','barbarian']) if([a,b].includes(f)) sets.push(...fs.readFileSync(new URL('./'+f+'.sets',import.meta.url),'utf8').trim().split(';')); sets.push(...extra.split(';')); 
  const jobs=[]; for(let g=0;g<+N;g+=10) jobs.push({a,b,lv,from:g,to:Math.min(+N,g+10),sets:sets.filter(Boolean)});
  const R={};
  await Promise.all([0,1,2,3].map(async()=>{ for(let j;j=jobs.shift();){ const r=await new Promise((ok,no)=>{ const w=new Worker(new URL(import.meta.url),{workerData:j}); w.on('message',ok); w.on('error',no); }); for(const k in r) R[k]=(R[k]||0)+r[k]; } }));
  const n=R.n, show=p=>Object.entries(R).filter(([k])=>k.startsWith(p)).sort((x,y)=>y[1]-x[1]).map(([k,v])=>k.slice(p.length)+' '+(v/n).toFixed(2)).join(', ');
  console.log(`## ${a} vs ${b} ${lv} n=${n} win ${(100*R.win/n).toFixed(1)} rounds ${(R.rounds/n).toFixed(1)}`);
  for(const w of [0,1]) console.log(' side',w,'\n  dmg',show(w+':d:'),'\n  use',show(w+':u:'),'\n  st',show(w+':s:'));
} else {
  const {a,b,lv,from,to,sets}=workerData;
  for(const x of ['registry.js','data/statuses.js','data/fighter.js','data/wizard.js','data/rogue.js','data/cleric.js','data/barbarian.js','data/druid.js','engine.js','ai.js']) vm.runInThisContext(fs.readFileSync(new URL('./src/'+x,import.meta.url),'utf8'),{filename:x});
  for(const s of sets){ const i=s.indexOf('='), k=s.slice(0,i).split('.'); let o=globalThis.DC; for(const x of k.slice(0,-1)) o=o[x]; o[k.at(-1)]=JSON.parse(s.slice(i+1)); }
  const DC=globalThis.DC, E=DC.engine, A={n:0,win:0,rounds:0}; const add=(k,v=1)=>A[k]=(A[k]||0)+v;
  for(let g=from;g<to;g++){ const first=g%2;
    const S=E.create({seed:g*7919+17,first,cls:[a,b],stat:{ play:(w,id)=>add(w+':u:'+id), use:(w,id)=>add(w+':u:'+id), draw:()=>{}, zone:()=>{}, dmg:(src,n,o)=>add(src+':d:'+o,n) }});
    for(const w of [0,1]) E.mulligan(S,w,DC.ai.mull(S,w)); let guard=0;
    while(S.over===null&&guard++<120){ const w=S.turn; DC.ai.drive(E.begin(S),S); if(S.over!==null) break;
      for(let i=0;i<12&&S.over===null;i++){ const x=(lv==='normal'||lv.length===2&&lv[w]==='n')?(DC.ai.normal(S,w)||{k:'e'}):DC.ai.choose(S,{samples:+(process.env.SM||6),depth:2}); if(x.k==='e') break; DC.ai.drive(E.act(S,x),S); }
      add(w+':s:turns'); if(E.dist(S.p[0].pos,S.p[1].pos)===1) add(w+':s:adjacentEnd'); for(const s of S.p[w].st) add(w+':s:'+s.id);
      if(S.over===null) DC.ai.drive(E.finish(S),S); }
    A.n++; A.rounds+=S.round; if(S.over===0) A.win++; }
  parentPort.postMessage(A);
}
