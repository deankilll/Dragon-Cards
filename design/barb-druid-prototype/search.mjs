// חיפוש ל-Druid: המינימום פיצוי שעומד ביעד ברגיל. node search.mjs evals games seed
import { Worker } from 'node:worker_threads'; import fs from 'node:fs';
const EV=+process.argv[2], N=+process.argv[3], FOES=['fighter','wizard','rogue','cleric']; let seed=+process.argv[4];
export const DICE=[ // dwave calll pack ice woods spikes moon cantrip vine
 [[2,8],[3,10],[3,10],[2,10],[5,8],[2,4],[2,10],[1,8],[2,6]],
 [[3,8],[3,10],[3,10],[3,8],[5,8],[2,4],[3,10],[1,8],[2,6]],
 [[3,8],[4,10],[4,10],[4,8],[5,8],[3,4],[3,10],[1,10],[2,6]],
 [[4,8],[5,10],[4,10],[5,8],[6,8],[3,4],[4,10],[1,10],[3,6]] ];
const J=JSON.stringify;
function sets(p){ const D=DICE[p.dice], bc=Math.round(p.cut*.6), f=(k,i,ac,hp)=>[`forms.${k}.${i}.ac=${ac+p.fa}`,`forms.${k}.${i}.hp=${hp}`];
  return [`classes.druid.hp=${p.hp}`,`classes.druid.hpUp=${p.hpUp}`,`classes.druid.ac=${p.ac}`,`statuses.bark.acMin=${Math.max(17,p.ac+1)}`,`rules.formCut=${p.cut}`,`statuses.bark.resist=${bc?'{"slashing":1,"piercing":1,"bludgeoning":1}':'{}'}`,`statuses.bark.cut=${bc}`,
    ...f('wolf',0,13,11),...f('wolf',1,14,37),...f('bear',0,11,19),...f('bear',1,11,34),
    `cards.dwave.ops.0.d=${J(D[0])}`,`cards.calll.ops.1.d=${J(D[1])}`,`granted.boltd.ops.0.d=${J(D[1])}`,`cards.pack.ops.1.d=${J(D[2])}`,`granted.packd.ops.0.d=${J(D[2])}`,`cards.dice.ops.0.d=${J(D[3])}`,`cards.dice.ops.0.d2=[4,6]`,`statuses.woods.foeTick.d=${J(D[4])}`,`zones.spikes.step.d=${J(D[5])}`,`zones.moon.d=${J(D[6])}`,`classes.druid.actions.0.ops.0.d=${J(D[7])}`,`cards.vine.ops.0.d=${J(D[8])}`,`cards.thick.react.reduce={"d":[1,8],"lvl":1}`,`classes.druid.actions.4.ops.0.d=[2,6]`,`rules.shapeMin=27`];
}
const space={ ac:[16,17,18,19], fa:[0,1,2,3,5], cut:[0,1,2,3,4,5], dice:[0,1,2,3], hp:[36,40,44,48,52,56,60], hpUp:[6,7,8,9,10,11,12] };
const cost=p=>(p.ac-16)*6+p.fa*3+p.cut*3+p.dice*5;
const run=(foe,s)=>new Promise((ok,no)=>{ const w=new Worker(new URL('./sim.mjs',import.meta.url),{workerData:{from:0,to:N,samples:6,depth:2,sets:s,q:['quick'],pair:['druid',foe]}}); w.on('message',ok); w.on('error',no); });
async function score(p){ const R=await Promise.all(FOES.map(f=>run(f,sets(p)))); const w=R.map(G=>{ const d=G.filter(g=>g.win!==null); return 100*d.filter(g=>g.win===0).length/d.length; }); const miss=w.reduce((a,x)=>a+Math.max(0,Math.abs(x-49)-4)**2,0); return { p, w, miss, s:miss*1.5+cost(p) }; }
const rnd=()=>((seed=(seed*48271)%2147483647)/2147483647), pick=a=>a[Math.floor(rnd()*a.length)], keys=Object.keys(space);
const top=[]; const seen=new Set();
let cur=await score({ac:19,fa:3,cut:5,dice:2,hp:40,hpUp:7}); top.push(cur);
for(let e=0;e<EV;e++){ let p; if(e<EV*.25) p=Object.fromEntries(keys.map(k=>[k,pick(space[k])])); else { p={...(rnd()<.6?top[0]:pick(top)).p}; const m=1+Math.floor(rnd()*3); for(let i=0;i<m;i++){ const k=pick(keys), a=space[k], j=a.indexOf(p[k]); p[k]=a[Math.max(0,Math.min(a.length-1,j+(rnd()<.5?-1:1)))]; } }
  const key=J(p); if(seen.has(key)) continue; seen.add(key); const r=await score(p); top.push(r); top.sort((a,b)=>a.s-b.s); top.length=Math.min(top.length,10);
  if(top[0]===r) console.log(e,'miss',r.miss.toFixed(0),'cost',cost(p),r.w.map(x=>x.toFixed(0)).join('/'),J(p)); }
fs.writeFileSync('search-'+process.argv[4]+'.json',J(top.map(t=>({...t,sets:sets(t.p)}))));
console.log('top'); for(const r of top.slice(0,6)) console.log(' miss',r.miss.toFixed(0),'cost',cost(r.p),r.w.map(x=>x.toFixed(0)).join('/'),J(r.p));
