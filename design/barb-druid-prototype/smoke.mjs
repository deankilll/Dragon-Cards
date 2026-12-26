import fs from 'node:fs'; import vm from 'node:vm'; import { ORDER } from './sim.mjs';
for(const f of ORDER) vm.runInThisContext(fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'),{filename:f});
for(const s of (process.env.SETS||"").split(";").filter(Boolean)){ const i=s.indexOf("="), k=s.slice(0,i).split("."); let o=globalThis.DC; for(const x of k.slice(0,-1)) o=o[x]; o[k.at(-1)]=JSON.parse(s.slice(i+1)); }
const DC=globalThis.DC,E=DC.engine; const lv=process.argv[2]||'normal', N=+process.argv[3]||100;
const agg={};
for(const cls of (process.env.CLS||'barbarian,druid').split(',')) for(const foe of (process.env.FOES||'fighter,wizard,rogue,cleric').split(',')){
  const a=agg[cls+' '+foe]={win:0,n:0,round:0,use:{},play:{},zone:{},step:[0,0],form:0,shape:0,rageEnd:0,rageTurns:0,turns:0,idle:0,draw:{}};
  for(let g=0;g<N;g++){ const first=g%2; const S=E.create({seed:g*7919+17,first,cls:[cls,foe],stat:{play:(w,i)=>{ if(w===0) a.play[i]=(a.play[i]||0)+1; },use:(w,i)=>{ if(w===0) a.use[i]=(a.use[i]||0)+1; },draw:(w,i)=>{ if(w===0) a.draw[i]=(a.draw[i]||0)+1; },dmg:(src,n,o)=>{ const k=src===0?o:'foe:'+o; (a.dmg??={})[k]=((a.dmg??{})[k]||0)+n; },zone:(w,z)=>a.zone[z]=(a.zone[z]||0)+1,step:(w,n,how)=>{ if(w===1){ a.step[0]+=n; a.step[1]++; } },form:(w,n)=>a.form+=n,shape:()=>a.shape++,heal:()=>{}}});
    for(const w of [0,1]) E.mulligan(S,w,DC.ai.mull(S,w)); let guard=0;
    while(S.over===null&&guard++<120){ const w=S.turn; DC.ai.drive(E.begin(S),S); if(S.over!==null) break; let did=0;
      for(let i=0;i<12&&S.over===null;i++){ const x=lv==='normal'?(DC.ai.normal(S,w)||{k:'e'}):DC.ai.choose(S,{samples:6,depth:2}); if(x.k==='e') break; if(x.k!=='m') did=1; DC.ai.drive(E.act(S,x),S); }
      if(w===0){ a.turns++; if(!did) a.idle++; if(cls==='barbarian'&&S.p[0].st.some(s=>s.id==='rage')) a.rageTurns++; }
      if(S.over===null) DC.ai.drive(E.finish(S),S); }
    if(S.over!==null){ a.n++; a.round+=S.round; if(S.over===0) a.win++; } }
  const f=x=>Object.entries(x).map(([k,v])=>k+' '+(v/N).toFixed(2)).join(', ');
  console.log(`## ${cls} vs ${foe}: ${(100*a.win/a.n).toFixed(1)}% n=${a.n} rounds ${(a.round/a.n).toFixed(1)} idle ${(100*a.idle/a.turns).toFixed(1)}%`+(cls==='barbarian'?` rage-turns ${(100*a.rageTurns/a.turns).toFixed(0)}%`:` shape/g ${(a.shape/N).toFixed(2)} formAbsorb/g ${(a.form/N).toFixed(1)} spikeDmg/g ${(a.step[0]/N).toFixed(1)} (${(a.step[1]/N).toFixed(2)} steps) zones ${f(a.zone)}`));
  if(process.env.DMG) console.log(' dmg/g',Object.entries(a.dmg).sort((x,y)=>y[1]-x[1]).map(([k,v])=>k+' '+(v/N).toFixed(1)).join(', '));
  if(process.argv[4]==='cards'){ console.log(' use',f(a.use)); console.log(' play/draw',Object.keys(a.draw).map(k=>k+' '+((a.play[k]||0)/a.draw[k]*100).toFixed(0)+'%').join(', ')); }
}
