// משחק אחד כתוב: node trace.mjs [seed] [first] [rogue-fighter] [path=value...]
import fs from 'node:fs'; import vm from 'node:vm'; import { ORDER } from './sim.mjs';
for(const f of ORDER) vm.runInThisContext(fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'),{filename:f});
const a=process.argv.slice(2); for(const s of a.filter(x=>x.includes('='))){ const [p,v]=s.split('='); const k=p.split('.'); let o=DC; for(const x of k.slice(0,-1)) o=o[x]; o[k.at(-1)]=JSON.parse(v); }
const E=DC.engine, S=E.create({seed:+a[0]||1,first:+a[1]||0,cls:(a.find(x=>/^[a-z]+-[a-z]+$/.test(x))||'fighter-wizard').split('-'),log:1}); for(const w of [0,1]) E.mulligan(S,w,DC.ai.mull(S,w));
const flush=()=>{ for(const e of S.ev){ const w=e.w!==undefined?S.p[e.w].cls[0].toUpperCase():''; const {t,w:_,...r}=e; if(t==='draw')continue; console.log('   ',w,t,Object.entries(r).map(([k,v])=>k+':'+(Array.isArray(v)?v.join('/'):v)).join(' ')); } S.ev.length=0; };
while(S.over===null){ const w=S.turn; DC.ai.drive(E.begin(S),S); const P=S.p[w]; console.log(`--- ${P.cls} L${P.lvl} hp ${S.p[0].hp}/${S.p[1].hp} pos ${S.p.map(p=>p.pos%4+','+(p.pos>>2)).join(' ')} pillars ${S.pillars} slots ${P.slots} hand ${P.hand.map(i=>i+DC.cards[i].level).join(' ')}`); flush();
 for(let i=0;i<12&&S.over===null;i++){ const c=DC.ai.choose(S,{samples:20,depth:2}); if(c.k==='e')break; console.log('  >',c.k,c.id||'',c.to??''); DC.ai.drive(E.act(S,c),S); flush(); } if(S.over===null) DC.ai.drive(E.finish(S),S); flush(); }
