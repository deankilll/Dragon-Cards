// טבלת איזון של כל הזוגות, מהנתונים. node matrix.mjs [games=600] [normal|hard] [rogue-wizard | @cleric ...] [reports/x.md] [path=value ...]
// בלי normal או hard: שתי הרמות. @cleric = רק זוגות עם המקצוע הזה. המשחקים עצמם רצים ב-sim.mjs, אז אותו זוג ואותו seed נותנים אותו משחק
import { Worker } from 'node:worker_threads'; import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import os from 'node:os'; import { ORDER } from './sim.mjs';
for(const f of ORDER) vm.runInThisContext(fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'),{filename:f});
const DC=globalThis.DC, K=DC.classes, a=process.argv.slice(2), N=+a.find(x=>/^\d+$/.test(x))||600, sets=a.filter(x=>x.includes('=')), only=a.filter(x=>x[0]==='@').map(x=>x.slice(1)), named=a.filter(x=>x.split('-').length===2&&x.split('-').every(c=>K[c])), rep=a.find(x=>x.endsWith('.md'));
const LV=a.includes('normal')?['normal']:a.includes('hard')?['hard']:['normal','hard'], NAME={normal:'רגיל',hard:'קשה'}, SAMPLES=6, DEPTH=2;
// שני סאבקלאסים של אותו מקצוע (base זהה) לא נפגשים
const ids=Object.keys(K), base=c=>K[c].base||c, pairs=named.length?named.map(x=>x.split('-')):ids.flatMap((x,i)=>ids.slice(i+1).filter(y=>base(x)!==base(y)).map(y=>i===0&&y===ids[1]?[x,y]:[y,x])).filter(p=>!only.length||p.some(c=>only.includes(base(c))||only.includes(c)));
// היעד: 45-55 בין מקצועות בסיסיים, 40-60 כשיש סאבקלאס שני
const goal=p=>p.some(c=>K[c].base)?[40,60]:[45,55];
const jobs=[]; for(const lv of LV) for(const p of pairs){ const step=lv==='hard'?20:100; for(let g=0;g<N;g+=step) jobs.push({lv,p,from:g,to:Math.min(N,g+step)}); }
jobs.sort((x,y)=>(x.lv==='normal')-(y.lv==='normal')); const R={}, t0=Date.now(); let left=jobs.length;
const run=j=>new Promise((ok,no)=>{ const w=new Worker(new URL('./sim.mjs',import.meta.url),{workerData:{from:j.from,to:j.to,samples:SAMPLES,depth:DEPTH,sets,q:j.lv==='normal'?['quick']:[],pair:j.p}}); w.on('message',ok); w.on('error',no); });
await Promise.all([...Array(os.cpus().length)].map(async()=>{ for(let j;j=jobs.shift();){ const G=await run(j); (R[j.lv+j.p]??=[]).push(...G.map(g=>({win:g.win,first:g.first,round:g.round,heal:g.st.heal}))); if(--left%20===0) console.error(`${left} נשארו, ${((Date.now()-t0)/1000).toFixed(0)}s`); } }));
const pc=(x,n)=>n?(100*x/n).toFixed(1)+'%':'-', rows=[];
for(const lv of LV) for(const p of pairs){ const G=R[lv+p], D=G.filter(g=>g.win!==null), n=D.length, w=D.filter(g=>g.win===0).length, q=w/n, [lo,hi]=goal(p), r=D.map(g=>g.round).sort((x,y)=>x-y), h=i=>(G.reduce((s,g)=>s+g.heal[i],0)/G.length).toFixed(0);
  rows.push({ lv:NAME[lv], pair:p.map(c=>K[c].name).join(' מול '), games:G.length, win:pc(w,n), pm:'±'+(196*Math.sqrt(q*(1-q)/n)).toFixed(1), ok:q*100>=lo&&q*100<=hi?'כן':'**לא**', goal:`${lo}-${hi}%`, rounds:`${r[n>>1]} (${r[n*.1|0]}-${r[n*.9|0]})`, first:pc(D.filter(g=>g.win===g.first).length,n), late:pc(G.filter(g=>g.round>=DC.rules.clear).length,G.length), heal:`${h(0)} / ${h(1)}`, open:G.length-n }); }
const HEAD={ lv:'היריב', pair:'זוג', games:'משחקים', win:'ניצחונות של הראשון', pm:'טעות', goal:'יעד', ok:'ביעד', rounds:'סבבים (10%-90%)', first:'מי שמתחיל', late:'הגיעו לסבב '+DC.rules.clear, heal:'ריפוי במשחק', open:'לא נגמרו' }, md=`| ${Object.values(HEAD).join(' | ')} |\n|${'---|'.repeat(Object.keys(HEAD).length)}\n${rows.map(r=>`| ${Object.keys(HEAD).map(k=>r[k]).join(' | ')} |`).join('\n')}`;
console.log(md); console.log(((Date.now()-t0)/1000).toFixed(0)+'s');
if(rep){ fs.mkdirSync(path.dirname(path.resolve(rep)),{recursive:true}); fs.writeFileSync(rep,`# טבלת איזון, גרסה ${DC.version}\n\nמחשב נגד מחשב, שני הצדדים באותה רמה. כל צד מתחיל חצי מהמשחקים. ברמה הקשה כל בחירה נבדקת מול ${SAMPLES} עתידים (במשחק עצמו: עד 40).\nהרצה: \`node matrix.mjs ${a.join(' ')}\`\n\n${md}\n\n"טעות" = טווח של 95%.\n`); }
