// מחשב נגד מחשב. node sim.mjs [games=400] [samples=6] [depth=2] [reports/x.md] [path=value ...] [nocards] [idle] [q0|q1|r0|r1: צד שמשחק מהר או אקראי]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url'; import os from 'node:os';
const here=path.dirname(fileURLToPath(import.meta.url)), src=path.join(here,'src');
export const ORDER=['registry.js','data/statuses.js','data/fighter.js','data/wizard.js','engine.js','ai.js'];
function load(sets){ for(const f of ORDER) vm.runInThisContext(fs.readFileSync(path.join(src,f),'utf8'),{filename:f});
  for(const s of sets){ const [p,v]=s.split('='); const k=p.split('.'); let o=globalThis.DC; for(const x of k.slice(0,-1)) o=o[x]; o[k.at(-1)]=JSON.parse(v); } return globalThis.DC; }
function run({from,to,samples,depth,sets,q}){ const DC=load(sets), E=DC.engine, out=[];
  let cur={}; for(let g=from;g<to;g++){ const first=g%2, st={mv:[0,0],away:[0,0],opp:[0,0],zn:{},dist:0,early:[{},{}],played:[{},{}],drawn:[{},{}],used:[{},{}],dmg:[0,0],by:[{},{}]}; // 0=fighter 1=wizard
    const S=E.create({seed:g*7919+17,first,cls:['fighter','wizard'],stat:{play:(w,i)=>st.played[w][i]=1,draw:(w,i)=>{ st.drawn[w][i]=1; if(S.p[w].lvl<=6) st.early[w][i]=1; },use:(w,i)=>st.used[w][i]=(st.used[w][i]||0)+1,move:(w,a,b,how)=>{ const f=S.p[E.foe(S,w)].pos; cur.mv=1; if(E.dist(b,f)>E.dist(a,f)) cur.away=1; if(E.dist(b,f)<E.dist(a,f)) cur.closer=1; },opp:w=>st.opp[w]++,zone:(w,z)=>st.zn[z]=(st.zn[z]||0)+1,dmg:(w,n,o)=>{ st.dmg[w]+=n; st.by[w][o]=(st.by[w][o]||0)+n; }}});
    for(const w of [0,1]) E.mulligan(S,w,DC.ai.mull(S,w)); for(const w of [0,1]) for(const c of S.p[w].hand) st.drawn[w][c]=st.early[w][c]=1;
    const turns=[]; let guard=0;
    while(S.over===null&&guard++<120){ const w=S.turn; DC.ai.drive(E.begin(S),S); if(S.over!==null) break; const P=S.p[w];
      // תור תקוע: אין ביד אף קלף פתוח שאפשר לשחק בתור הזה, גם אחרי Move
      cur={}; const canNear=E.near(S,w)||E.moves(S,w).some(m=>E.dist(m.to,S.p[1-w].pos)===1)||E.spots(S,w,{pick:'charge'}).length>0; const can=()=>P.hand.some(id=>{ const c=DC.cards[id]; return !c.react&&!E.blocked(S,w,c); }), pos0=P.pos;
      let ok=can(); if(!ok) for(const m of E.moves(S,w)){ P.pos=m.to; if(can()) ok=true; P.pos=pos0; if(ok) break; }
      const locked=P.hand.every(id=>DC.cards[id].level>P.lvl), re=P.hand.some(id=>DC.cards[id].react&&DC.cards[id].level<=P.lvl);
      let acts=0,cardsN=0; const could=P.hand.filter(id=>{const c=DC.cards[id];return !c.react&&!E.blocked(S,w,c)}), sl=P.slots; for(let i=0;i<12&&S.over===null;i++){ const lv=q.includes('r'+w)?'r':q.includes('q'+w)||q.includes('quick')?'q':''; const L=lv==='r'?[...E.legal(S,w),{k:'e'}]:0; const a=lv==='r'?L[Math.floor(Math.random()*L.length)]:lv==='q'?(DC.ai.quick(S,w)||{k:'e'}):DC.ai.choose(S,{samples,depth}); if(a.k==='e') break; if(a.k!=='m') acts++; if(a.k==='c') cardsN++; DC.ai.drive(E.act(S,a),S); }
      turns.push([w,P.lvl,ok?0:locked?2:re?3:1,acts,cardsN,P.hand.length,cardsN?null:could,sl,cur.mv?1:0,cur.away?1:0,S.over===null?E.dist(S.p[0].pos,S.p[1].pos):0,cur.closer?1:0,canNear?1:0]); if(S.over===null) DC.ai.drive(E.finish(S),S); }
    out.push({first,win:S.over,round:S.round,n:S.n,turns,st,hp:S.over!==null?S.p[S.over].hp:0}); }
  return out; }
if(!isMainThread){ parentPort.postMessage(run(workerData)); }
else if(process.argv[1]===fileURLToPath(import.meta.url)){
  const a=process.argv.slice(2), sets=a.filter(x=>x.includes('=')).map(x=>x.replace(/^--/,'')), nums=a.filter(x=>/^\d+$/.test(x)).map(Number), q=a.filter(x=>/^(quick|[qr][01])$/.test(x)), rep=a.find(x=>x.endsWith('.md'));
  const N=nums[0]||400, samples=nums[1]||6, depth=nums[2]||2, W=os.cpus().length, t0=Date.now();
  const parts=await Promise.all([...Array(W)].map((_,i)=>new Promise((r,j)=>{ const k=new Worker(fileURLToPath(import.meta.url),{workerData:{from:Math.floor(N*i/W),to:Math.floor(N*(i+1)/W),samples,depth,sets,q}}); k.on('message',r); k.on('error',j); })));
  const G=parts.flat(), DC=load(sets), pc=(x,n)=>n?(100*x/n).toFixed(1)+'%':'-', done=G.filter(g=>g.win!==null), avg=(l,f)=>l.reduce((s,x)=>s+f(x),0)/l.length;
  const rounds=done.map(g=>g.round).sort((x,y)=>x-y), T=G.flatMap(g=>g.turns), pct=p=>rounds[Math.floor(rounds.length*p)];
  const R={ games:N, unfinished:N-done.length, fighterWin:pc(done.filter(g=>g.win===0).length,done.length), firstWin:pc(done.filter(g=>g.win===g.first).length,done.length),
    fighterWhenFirst:pc(done.filter(g=>g.first===0&&g.win===0).length,done.filter(g=>g.first===0).length), wizardWhenFirst:pc(done.filter(g=>g.first===1&&g.win===1).length,done.filter(g=>g.first===1).length),
    rounds:`avg ${avg(done,g=>g.round).toFixed(1)}, p10 ${pct(.1)}, median ${pct(.5)}, p90 ${pct(.9)}, max ${rounds.at(-1)}`, reach10:pc(done.filter(g=>g.turns.some(t=>t[1]===10)).length,done.length), turnsPerGame:avg(done,g=>g.n).toFixed(1), actionsPerTurn:avg(T,t=>t[3]).toFixed(2), cardsPerTurn:avg(T,t=>t[4]).toFixed(2), winnerHp:avg(done,g=>g.hp).toFixed(0), dmg:['fighter','wizard'].map((c,w)=>c+' '+avg(done,g=>g.st.dmg[w]).toFixed(0)).join(', ') };
  // תזוזה: בכמה תורות זזים, בכמה מתרחקים, ומה קורה למי שמתרחק ברוב התורות
  const mvOf=w=>{ const t=T.filter(x=>x[0]===w), run=done.filter(g=>{ const u=g.turns.filter(x=>x[0]===w); return u.length>=4&&u.filter(x=>x[9]).length/u.length>=.6; }); return { moved:pc(t.filter(x=>x[8]).length,t.length), closer:pc(t.filter(x=>x[11]).length,t.length), away:pc(t.filter(x=>x[9]).length,t.length), kept:pc(t.filter(x=>x[12]&&x[10]>1).length,t.filter(x=>x[12]&&x[10]).length), opp:avg(done,g=>g.st.opp[w]).toFixed(2), runner:pc(run.length,done.length), runnerWin:pc(run.filter(g=>g.win===w).length,run.length) }; }, MV=[mvOf(0),mvOf(1)], dd=T.filter(t=>t[10]); R.endDist=[1,2,3,4].map(d=>d+': '+pc(dd.filter(t=>t[10]===d).length,dd.length)).join(', '); R.zones=Object.keys(DC.zones).map(z=>z+' '+avg(done,g=>g.st.zn[z]||0).toFixed(2)).join(', ');
  console.log(R); console.log('move fighter',MV[0]); console.log('move wizard',MV[1]); const stuck=w=>{ const t=T.filter(x=>x[0]===w); return { stuck:pc(t.filter(x=>x[2]===1||x[2]===2).length,t.length), allLocked:pc(t.filter(x=>x[2]===2).length,t.length), onlyReaction:pc(t.filter(x=>x[2]===3).length,t.length), noCardPlayed:pc(t.filter(x=>!x[4]).length,t.length), byLevel:[...Array(10)].map((_,l)=>{ const u=t.filter(x=>x[1]===l+1); return u.length?Math.round(100*u.filter(x=>x[2]===1||x[2]===2).length/u.length):0; }).join(' '), maxHand:Math.max(...t.map(x=>x[5])) }; };
  console.log('fighter',stuck(0)); console.log('wizard',stuck(1));
  const cardStats=[0,1].map(w=>DC.decks[['fighter','wizard'][w]].map(id=>{ const pl=done.filter(g=>g.st.played[w][id]), dr=done.filter(g=>g.st.drawn[w][id]), long=done.filter(g=>g.round>=7), wr=l=>l.length?l.filter(g=>g.win===w).length/l.length*100:NaN;
    return { id, lvl:DC.cards[id].level, drawn:dr.length, playedIfDrawn:Math.round(100*pl.length/dr.length), impact:+(wr(long.filter(g=>g.st.early[w][id]))-wr(long.filter(g=>!g.st.early[w][id]))).toFixed(1), winPlayed:+wr(pl).toFixed(1) }; }));
  if(!a.includes('nocards')) cardStats.forEach(t=>console.table(t));
  const use=[0,1].map(w=>{ const o={}; for(const g of done) for(const k in g.st.used[w]) o[k]=(o[k]||0)+g.st.used[w][k]/done.length; for(const k in o) o[k]=+o[k].toFixed(2); return o; }); const by=[0,1].map(w=>{ const o={}; for(const g of done) for(const k in g.st.by[w]) o[k]=(o[k]||0)+g.st.by[w][k]/done.length; return Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v.toFixed(1)).join(', '); }); console.log('dmgBy',by); if(a.includes('idle')) for(const w of [0,1]){ const c={}; const t=T.filter(x=>x[0]===w&&x[6]); for(const x of t) for(const id of x[6]) c[id]=(c[id]||0)+1; console.log('idle',t.length,'empty',t.filter(x=>!x[6].length).length,'slots0',t.filter(x=>x[7]===0).length, Object.entries(c).sort((a,b)=>b[1]-a[1]).map(x=>x.join(' ')).join(', '),'| by lvl',[...Array(10)].map((_,l)=>t.filter(x=>x[1]===l+1).length).join(' ')); } console.log(use, ((Date.now()-t0)/1000).toFixed(1)+'s');
  if(rep){ const nm=id=>DC.cards[id].name, U=[stuck(0),stuck(1)], all=T.filter(t=>t[2]===1||t[2]===2).length;
    fs.mkdirSync(path.dirname(path.resolve(rep)),{recursive:true}); fs.writeFileSync(rep,`# דוח איזון, גרסה ${DC.version}

${N} משחקים של מחשב נגד מחשב. לכל בחירה ה-AI משחק קדימה ${samples} עתידים. שני הצדדים מתחילים מספר שווה של משחקים.
הרצה: \`node sim.mjs ${N} ${samples} ${depth} ${rep}\`

| | |
|---|---|
| ניצחונות Fighter | ${R.fighterWin} |
| ניצחונות Wizard | ${pc(done.filter(g=>g.win===1).length,done.length)} |
| ניצחונות של מי שמתחיל | ${R.firstWin} |
| Fighter כשהוא מתחיל | ${R.fighterWhenFirst} |
| Wizard כשהוא מתחיל | ${R.wizardWhenFirst} |
| סבבים במשחק | ${R.rounds} |
| משחקים שהגיעו ל-Level 10 | ${R.reach10} |
| קלפים בתור | ${R.cardsPerTurn} |
| תורות תקועים | ${pc(all,T.length)} |

| תזוזה | Fighter | Wizard |
|---|---|---|
| תורות עם תזוזה | ${MV[0].moved} | ${MV[1].moved} |
| תורות של התקרבות ליריב | ${MV[0].closer} | ${MV[1].closer} |
| תורות של התרחקות מהיריב | ${MV[0].away} | ${MV[1].away} |
| סיים רחוק מהיריב אף שיכול היה להיות צמוד | ${MV[0].kept} | ${MV[1].kept} |
| Opportunity Attacks שביצע במשחק | ${MV[0].opp} | ${MV[1].opp} |
| משחקים שבהם התרחק ב-60% מהתורות או יותר | ${MV[0].runner} | ${MV[1].runner} |
| ניצחונות במשחקים האלה | ${MV[0].runnerWin} | ${MV[1].runnerWin} |

מרחק בין הדמויות בסוף תור: ${R.endDist}. פגיעות משטחים במשחק: ${R.zones}.

תור תקוע: אין ביד אף קלף שאפשר לשחק בתור הזה, גם אחרי Move, ואין Reaction פתוח. ההתקפה הבסיסית תמיד זמינה.

| תורות תקועים לפי רמה | ${[...Array(10)].map((_,l)=>l+1).join(' | ')} | סך הכול |
|---|${'---|'.repeat(11)}
| Fighter | ${U[0].byLevel.split(' ').map(x=>x+'%').join(' | ')} | ${U[0].stuck} |
| Wizard | ${U[1].byLevel.split(' ').map(x=>x+'%').join(' | ')} | ${U[1].stuck} |

השפעה: הפרש אחוזי הניצחון בין משחקים שבהם הקלף נשלף עד Level 6 לבין משחקים שבהם לא, מתוך משחקים של 7 סבבים ומעלה. סטיית תקן של כ-${(100/Math.sqrt(N)*1.08).toFixed(0)} נקודות, אז רק הפרש גדול מפי שניים אומר משהו.

${cardStats.map((t,w)=>`## ${['Fighter','Wizard'][w]}\n\n| קלף | Level | שוחק אם נשלף | השפעה |\n|---|---|---|---|\n${t.map(c=>`| ${nm(c.id)} | ${c.lvl} | ${c.playedIfDrawn}% | ${c.impact>0?'+':''}${c.impact} |`).join('\n')}`).join('\n\n')}
`); }
}
