// כמה Rage שווה בכל מצב. node rageval.mjs <states per foe> <rollouts> "sets". לכל מצב: אותו לוח, פעם עם ופעם בלי, עד סוף המשחק
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import fs from 'node:fs'; import vm from 'node:vm'; const ORDER=['registry.js','data/statuses.js','data/fighter.js','data/wizard.js','data/rogue.js','data/cleric.js','data/barbarian.js','data/druid.js','engine.js','ai.js'];
if(isMainThread){ const [N,K,extra='']=process.argv.slice(2), sets=fs.readFileSync('barbarian.sets','utf8').trim().split(';').concat(extra.split(';')).filter(Boolean), jobs=[];
  for(const f of ['fighter','wizard','rogue','cleric']) for(let i=0;i<4;i++) jobs.push({f,i,n:Math.ceil(N/4),K:+K,sets,order:ORDER}); const R=[];
  await Promise.all([0,1,2,3].map(async()=>{ for(let j;j=jobs.shift();) R.push(...await new Promise((ok,no)=>{ const w=new Worker(new URL(import.meta.url),{workerData:j}); w.on('message',ok); w.on('error',no); })); }));
  const out=(name,F)=>{ const L=R.filter(F); if(L.length<8) return; const m=L.reduce((s,r)=>s+r.d,0)/L.length, sd=Math.sqrt(L.reduce((s,r)=>s+(r.d-m)**2,0)/L.length/L.length); console.log(name.padEnd(26),'n',String(L.length).padStart(4),' שינוי בניצחון',(100*m).toFixed(1).padStart(6),'±'+(196*sd).toFixed(1),' כדאי ב',(100*L.filter(r=>r.d>0).length/L.length).toFixed(0)+'%',' ה-AI בחר',(100*L.filter(r=>r.ai).length/L.length).toFixed(0)+'%'); };
  out('הכול',()=>1); for(const f of ['fighter','wizard','rogue','cleric']) out(f,r=>r.f===f);
  out('level 2',r=>r.lvl===2); out('level 3-5',r=>r.lvl>2&&r.lvl<6); out('level 6+',r=>r.lvl>5); out('HP > 70%',r=>r.hp>.7); out('HP 35-70%',r=>r.hp>.35&&r.hp<=.7); out('HP < 35%',r=>r.hp<=.35);
  out('foe HP <= 20',r=>r.fhp<=20); out('foe HP > 45',r=>r.fhp>45); out('צמוד',r=>r.dist===1); out('מרחק 2-3',r=>r.dist>1&&r.dist<4); out('מרחק 4',r=>r.dist>3); out('שימוש אחרון',r=>r.uses===1); out('יש עוד',r=>r.uses>1); fs.writeFileSync('rageval.json',JSON.stringify(R));
} else { const {f,i,n,K,sets,order}=workerData; for(const x of order) vm.runInThisContext(fs.readFileSync(new URL('./src/'+x,import.meta.url),'utf8'),{filename:x});
  for(const s of sets){ const k0=s.indexOf('='), k=s.slice(0,k0).split('.'); let o=globalThis.DC; for(const x of k.slice(0,-1)) o=o[x]; o[k.at(-1)]=JSON.parse(s.slice(k0+1)); }
  const DC=globalThis.DC,E=DC.engine,A=DC.ai,out=[]; const turn=S=>{ const w=S.turn; for(let q=0;q<12&&S.over===null;q++){ const a=A.normal(S,w); if(!a) break; A.drive(E.act(S,a),S); } if(S.over===null) A.drive(E.finish(S),S); };
  const end=S=>{ let g=0; turn(S); while(S.over===null&&g++<60){ A.drive(E.begin(S),S); if(S.over===null) turn(S); } return S.over===0?1:S.over===null?.5:0; };
  for(let g=0;out.length<n;g++){ const S=E.create({seed:(g*31+i)*7919+17,first:g%2,cls:['barbarian',f]}); for(const w of [0,1]) E.mulligan(S,w,A.mull(S,w)); let guard=0, got=0;
    while(S.over===null&&guard++<40){ A.drive(E.begin(S),S); if(S.over!==null) break; if(S.turn===1){ turn(S); continue; }
      for(let q=0;q<12&&S.over===null;q++){ const P=S.p[0],T=S.p[1], a=A.normal(S,0); const can=E.legal(S,0).some(x=>x.id==='rage');
        // נקודת ההחלטה: צמודים, לפני ההתקפה, אחרי שה-AI סיים עם Bonus
        if(can&&!got&&(g+(guard>>1))%2===0){ got=1; let d=0; for(let k=0;k<K;k++){ const seed=Math.imul(g*977+k*7+guard,2654435761)|0; const x=E.clone(S), y=E.clone(S); x.rng=y.rng=seed; for(const z of [x,y]){ const F=z.p[1], m=F.hand.length, all=E.shuffle(z,F.deck.concat(F.hand)); F.hand=all.slice(0,m); F.deck=all.slice(m); E.shuffle(z,z.p[0].deck); }
            A.drive(E.act(x,{k:'x',id:'rage'}),x); y.p[0].tused.rage=1; d+=end(x)-end(y); }
          out.push({f,d:d/K,lvl:P.lvl,hp:P.hp/P.max,fhp:T.hp,prone:T.st.some(s=>s.id==='prone')?1:0,rage:P.st.some(s=>s.id==='rage')?1:0,ai:a&&a.id==='rage'?1:0,dist:E.dist(P.pos,T.pos),uses:P.slots,adj:0,S0:P.slots,sh:P.hand.filter(i=>DC.cards[i].react&&DC.cards[i].level<=P.lvl).length,x:null,gain:A.reckGain(S,0,1,E.legal(S,0).filter(x=>x.k!=='m'&&x.k!=='e').map(x=>({a:x,d:E.defOf(P,x)})),A.geo(S,P.pos,1))}); out.at(-1).x={...A.reckX}; }
        if(!a) break; A.drive(E.act(S,a),S); } if(S.over===null) A.drive(E.finish(S),S); } }
  parentPort.postMessage(out); }
