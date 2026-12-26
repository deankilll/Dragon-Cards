// מדדי התנהגות ל-Druid: node stats.mjs normal|hard <games> "sets" (4 workers)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import fs from 'node:fs'; import vm from 'node:vm';
const FOES=['fighter','wizard','rogue','cleric'];
if(isMainThread){
  const [lv,N,extra='']=process.argv.slice(2);
  const base=fs.existsSync(new URL('./druid.sets',import.meta.url))?fs.readFileSync(new URL('./druid.sets',import.meta.url),'utf8').trim().split(';'):[];
  const sets=base.concat(extra.split(';')).filter(Boolean);
  const jobs=[]; for(const f of FOES) for(let g=0;g<+N;g+=25) jobs.push({f,from:g,to:Math.min(+N,g+25),lv,sets});
  const R={};
  await Promise.all([0,1,2,3].map(async()=>{ for(let j;j=jobs.shift();){ const r=await new Promise((ok,no)=>{ const w=new Worker(new URL(import.meta.url),{workerData:j}); w.on('message',ok); w.on('error',no); });
    const a=R[j.f]??={}; for(const k in r) a[k]=(a[k]||0)+r[k]; } }));
  const keys=['win','spikeCast','spikeSteps','spikeWalk','spikeForced','spikeSelf','dwave','vine','forcedIn','wolf','bear','shapeHigh','wolfDmg','bearDmg','dwaveDmg','vineDmg','moonDmg','conc','lost'];
  const avg=k=>FOES.reduce((s,f)=>s+(R[f][k]||0)/R[f].n,0)/4;
  console.log(lv,'n/cell',N,'| per game, avg of 4 foes:', keys.map(k=>k+' '+avg(k).toFixed(2)).join(', '));
  for(const f of FOES) console.log(' ',f, ['win','spikeCast','spikeSteps','spikeWalk','spikeForced','wolf','bear','shapeHigh','conc','lost'].map(k=>k+' '+((R[f][k]||0)/R[f].n).toFixed(2)).join(' '));
} else {
  const {f,from,to,lv,sets}=workerData;
  const ORDER=['registry.js','data/statuses.js','data/fighter.js','data/wizard.js','data/rogue.js','data/cleric.js','data/barbarian.js','data/druid.js','engine.js','ai.js'];
  for(const x of ORDER) vm.runInThisContext(fs.readFileSync(new URL('./src/'+x,import.meta.url),'utf8'),{filename:x});
  for(const s of sets){ const i=s.indexOf('='), k=s.slice(0,i).split('.'); let o=globalThis.DC; for(const x of k.slice(0,-1)) o=o[x]; o[k.at(-1)]=JSON.parse(s.slice(i+1)); }
  const DC=globalThis.DC, E=DC.engine, A={n:0}; const add=(k,v=1)=>A[k]=(A[k]||0)+v;
  const nameKey={ 'Spike Growth':null, 'Thunderwave':'dwaveDmg', 'Vine Lash':'vineDmg', 'Moonbeam':'moonDmg' };
  for(let g=from;g<to;g++){ let S; const first=g%2;
    S=E.create({seed:g*7919+17,first,cls:['druid',f],stat:{
      play:(w,id)=>{ if(w===0){ if(id==='spike') add('spikeCast'); if(id==='dwave') add('dwave'); if(id==='vine') add('vine'); } },
      use:()=>{}, draw:()=>{}, zone:()=>{},
      shape:(w,id)=>{ if(w===0){ add(id); if(S.p[0].hp>=S.p[0].max*.6) add('shapeHigh'); } },
      step:(w,n,how)=>{ if(w===1){ add('spikeSteps'); const forced=how==='push'||how==='pull'; add(forced?'spikeForced':'spikeWalk',n); if(forced) add('forcedIn'); } else add('spikeSelf',n); },
      dmg:(src,n,o)=>{ if(src!==0) return; if(nameKey[o]) add(nameKey[o],n); if(o==='Wolf'||o==='Dire Wolf') add('wolfDmg',n); if(o==='Black Bear'||o==='Brown Bear') add('bearDmg',n); },
    }});
    for(const w of [0,1]) E.mulligan(S,w,DC.ai.mull(S,w)); let guard=0;
    while(S.over===null&&guard++<120){ const w=S.turn; DC.ai.drive(E.begin(S),S); if(S.over!==null) break;
      for(let i=0;i<12&&S.over===null;i++){ const before=S.p[0].conc?.id; const x=lv==='normal'?(DC.ai.normal(S,w)||{k:'e'}):DC.ai.choose(S,{samples:6,depth:2}); if(x.k==='e') break; DC.ai.drive(E.act(S,x),S);
        const after=S.p[0].conc?.id; if(after&&after!==before) add('conc'); if(w===1&&before&&!after) add('lost'); }
      if(S.over===null){ const before=S.p[0].conc?.id; DC.ai.drive(E.finish(S),S); if(w===1&&before&&!S.p[0].conc) add('lost'); } }
    A.n++; if(S.over===0) add('win',100); }
  parentPort.postMessage(A);
}
