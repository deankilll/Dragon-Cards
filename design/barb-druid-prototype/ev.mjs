// הערכה מקבילית: node ev.mjs <who> <games> normal|hard "extra sets" [foes]
import { Worker } from 'node:worker_threads'; import fs from 'node:fs';
const [who,N,lv,extra='',foes='fighter,wizard,rogue,cleric']=process.argv.slice(2);
const base=fs.existsSync(who+'.sets')?fs.readFileSync(who+'.sets','utf8').trim().split(';'):[];
const sets=base.concat(extra.split(';')).filter(Boolean), q=lv==='normal'?['quick']:[];
const jobs=[]; for(const f of foes.split(',')){ const step=lv==='hard'?15:200; for(let g=0;g<+N;g+=step) jobs.push({f,from:g,to:Math.min(+N,g+step)}); }
const R={}; const run=j=>new Promise((ok,no)=>{ const w=new Worker(new URL('./sim.mjs',import.meta.url),{workerData:{from:j.from,to:j.to,samples:+(process.env.SM||6),depth:2,sets,q,pair:[who,j.f]}}); w.on('message',ok); w.on('error',no); });
await Promise.all([0,1,2,3].map(async()=>{ for(let j;j=jobs.shift();) (R[j.f]??=[]).push(...await run(j)); }));
const out={}; for(const f of foes.split(',')){ const G=R[f], d=G.filter(g=>g.win!==null), r=d.map(g=>g.round).sort((a,b)=>a-b);
  out[f]={ win:+(100*d.filter(g=>g.win===0).length/d.length).toFixed(1), n:d.length, open:G.length-d.length, med:r[r.length>>1], p10:r[r.length*.1|0], p90:r[r.length*.9|0], first:+(100*d.filter(g=>g.win===g.first).length/d.length).toFixed(1) }; }
console.log(process.argv[6]?'':'', foes.split(',').map(f=>`${f} ${out[f].win}`).join(' | '));
fs.appendFileSync('ev.jsonl',JSON.stringify({who,N,lv,extra,out})+'\n');
