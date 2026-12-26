// השוואה לפני ואחרי שינוי: אותם זוגות ואותם seeds כמו matrix.mjs, ומשחק מול משחק.
// node clearcmp.mjs run out.json [600]  (מריצים מתוך התיקייה של הקוד שבודקים)
// node clearcmp.mjs diff before.json after.json [report.md]
import { Worker } from 'node:worker_threads'; import fs from 'node:fs'; import os from 'node:os'; import vm from 'node:vm'; import crypto from 'node:crypto';
const [mode,a,b,c]=process.argv.slice(2);
if(mode==='run'){
  const { ORDER }=await import('./sim.mjs'); for(const f of ORDER) vm.runInThisContext(fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'),{filename:f});
  const K=globalThis.DC.classes, ids=Object.keys(K), base=x=>K[x].base||x, N=+b||600;
  const pairs=ids.flatMap((x,i)=>ids.slice(i+1).filter(y=>base(x)!==base(y)).map(y=>i===0&&y===ids[1]?[x,y]:[y,x]));
  const jobs=[]; for(const lv of ['normal','hard']) for(const p of pairs){ const step=lv==='hard'?20:100; for(let g=0;g<N;g+=step) jobs.push({lv,p,from:g,to:Math.min(N,g+step)}); }
  const out=[]; let left=jobs.length; const t0=Date.now();
  const run=j=>new Promise((ok,no)=>{ const w=new Worker(new URL('./sim.mjs',import.meta.url),{workerData:{from:j.from,to:j.to,samples:6,depth:2,sets:[],q:j.lv==='normal'?['quick']:[],pair:j.p}}); w.on('message',ok); w.on('error',no); });
  await Promise.all([...Array(os.cpus().length)].map(async()=>{ for(let j;j=jobs.shift();){ const G=await run(j); G.forEach((g,i)=>out.push({ lv:j.lv, pair:j.p.join('-'), g:j.from+i, win:g.win, round:g.round, fall:g.st.played.some(x=>x.pillarfall)?1:0, h:crypto.createHash('sha1').update(JSON.stringify([g.turns,g.st,g.win,g.round,g.n,g.hp])).digest('hex') })); if(--left%40===0) console.error(`${left} נשארו, ${((Date.now()-t0)/1000).toFixed(0)}s`); } }));
  fs.writeFileSync(a,JSON.stringify(out)); console.log(out.length+' משחקים, '+((Date.now()-t0)/1000).toFixed(0)+'s');
} else {
  const A=JSON.parse(fs.readFileSync(a)), B=JSON.parse(fs.readFileSync(b)), key=x=>x.lv+' '+x.pair+' '+x.g, m=new Map(B.map(x=>[key(x),x])), pc=(n,d)=>(100*n/d).toFixed(1);
  const sum=G=>{ const D=G.filter(x=>x.win!==null), r=D.map(x=>x.round).sort((p,q)=>p-q); return { win:pc(D.filter(x=>x.win===0).length,D.length), rounds:`${r[r.length>>1]} (${r[r.length*.1|0]}-${r[r.length*.9|0]})`, max:r.at(-1), r16:pc(G.filter(x=>x.round>=16).length,G.length), r20:pc(G.filter(x=>x.round>=20).length,G.length), open:G.length-D.length }; };
  const cells=[...new Set(A.map(x=>x.lv+' '+x.pair))], rows=[]; const tot={ early:0, same:0, bad:0, fall:0, fallDiff:0 };
  for(const k of cells){ const x=A.filter(g=>g.lv+' '+g.pair===k), y=x.map(g=>m.get(key(g))), p=sum(x), q=sum(y), [lv,pair]=k.split(' ');
    x.forEach((g,i)=>{ const h=y[i]; if(Math.max(g.round,h.round)>14) return; if(g.fall||h.fall){ tot.fall++; if(g.h!==h.h) tot.fallDiff++; } else { tot.early++; if(g.h===h.h) tot.same++; else { tot.bad++; console.log('שונה בלי סיבה: '+key(g)); } } });
    rows.push(`| ${lv==='hard'?'קשה':'רגיל'} | ${pair} | ${p.win}% → ${q.win}% | ${p.rounds} → ${q.rounds} | ${p.r16}% → ${q.r16}% | ${p.r20}% → ${q.r20}% | ${p.max} → ${q.max} | ${p.open} → ${q.open} |`); }
  const md=`| היריב | זוג (ניצחונות של הראשון) | ניצחונות | סבבים (10%-90%) | הגיעו לסבב 16 | לסבב 20 | הארוך ביותר | לא נגמרו |\n|---|---|---|---|---|---|---|---|\n${rows.join('\n')}\n\nמשחקים שנגמרו עד סבב 14 בלי Falling Pillar: ${tot.early}, זהים: ${tot.same}, שונים: ${tot.bad}. עם Falling Pillar: ${tot.fall}, מהם השתנו: ${tot.fallDiff}.`;
  console.log(md); if(c) fs.writeFileSync(c,`# סבב 16: נופלים רק העמודים, והשטחים מתמלאים\n\nאותם seeds לפני (0.11.1) ואחרי (0.11.2), ${A.length} משחקים. הרצה: \`node clearcmp.mjs\`.\n\n${md}\n`);
}
