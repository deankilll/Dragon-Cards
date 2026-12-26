// מחשב נגד מחשב. node sim.mjs [games=400] [samples=6] [depth=2] [reports/x.md] [path=value ...] [nocards] [idle] [fighter-wizard|rogue-fighter|cleric-rogue...: הזוג, צד 0 וצד 1] [q0|q1|r0|r1: צד שמשחק כמו היריב הרגיל או אקראי. quick = שני הצדדים רגיל]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url'; import os from 'node:os';
const here=path.dirname(fileURLToPath(import.meta.url)), src=path.join(here,'src');
export const ORDER=['registry.js','data/statuses.js','data/fighter.js','data/wizard.js','data/rogue.js','data/cleric.js','data/barbarian.js','data/druid.js','engine.js','ai.js'];
function load(sets){ for(const f of ORDER) vm.runInThisContext(fs.readFileSync(path.join(src,f),'utf8'),{filename:f});
  for(const s of sets){ const [p,v]=s.split('='); const k=p.split('.'); let o=globalThis.DC; for(const x of k.slice(0,-1)) o=o[x]; o[k.at(-1)]=JSON.parse(v); } return globalThis.DC; }
// ---------- מחסה ----------
const atkDef=d=>!d.react&&(d.pick==='zone'||d.pick==='charge'||(d.range&&d.pick===undefined));
function offence(S,w,DC){ const E=DC.engine, P=S.p[w], l=P.hand.map(i=>DC.cards[i]).concat(DC.classes[P.cls].actions.filter(a=>a.lvl<=P.lvl),P.st.map(s=>DC.granted[DC.statuses[s.id].grant]).filter(Boolean)); return l.filter(d=>atkDef(d)&&!E.unpaid(S,w,d)); }
// יש מהמשבצת הזאת מהלך שפוגע ביריב?
function canHurt(S,w,DC,L){ const E=DC.engine, f=E.foe(S,w), F=S.p[f]; return L.some(d=>d.pick==='zone'?E.spots(S,w,d).some(s=>s.cells>>F.pos&1):d.pick==='charge'?E.spots(S,w,d).length>0:!E.aim(S,w,d,f)); }
function reachHurt(S,w,DC){ const E=DC.engine, P=S.p[w], L=offence(S,w,DC), pos=P.pos; if(canHurt(S,w,DC,L)) return true; const M=E.moves(S,w), T=L.filter(d=>d.pick!=='charge'); let ok=false; for(const m of M){ P.pos=m.to; ok=canHurt(S,w,DC,T); P.pos=pos; if(ok) break; } return ok; }
// מצב המחסה בתחילת תור: d מרחק, c מחסה, blk = יש התקפה בטווח ורק Total Cover חוסם אותה, no = אין אף התקפה גם אחרי Move, ובלי העמודים הייתה
function coverAt(S,w,DC){ const E=DC.engine, P=S.p[w], f=E.foe(S,w), F=S.p[f], wall=S.wall, blk=offence(S,w,DC).some(d=>d.range&&!d.pick&&E.aim(S,w,d,f)==='total'); let no=!reachHurt(S,w,DC); if(no){ S.wall=0; no=reachHurt(S,w,DC); S.wall=wall; } return { d:E.dist(P.pos,F.pos), c:E.cover(S,P.pos,F.pos), blk, no }; }
// לחש פתוח ביד שאי אפשר להטיל רק כי נגמר המשאב. left = גם נשארה לו פעולה פנויה
function dry(S,w,DC,left){ const P=S.p[w]; return P.slots?0:P.hand.some(id=>{ const c=DC.cards[id]; return c.s&&c.level<=P.lvl&&(!left||!c.react&&[...c.cost].every(k=>P[k]>0)); })?1:0; }
function run({from,to,samples,depth,sets,q,pair}){ const DC=load(sets), E=DC.engine, out=[];
  let cur={}; for(let g=from;g<to;g++){ const first=g%2, st={cv:{ac:[0,0],dex:[0,0]},mv:[0,0],away:[0,0],opp:[0,0],zn:{},lead:{},sneak:[0,0,0],dist:0,early:[{},{}],played:[{},{}],drawn:[{},{}],used:[{},{}],dmg:[0,0],heal:[0,0],by:[{},{}]}; // 0, 1 = שני הצדדים של pair
    const S=E.create({seed:g*7919+17,first,cls:pair,stat:{sneak:(w,melee)=>{ st.sneak[cur.hid?2:melee?0:1]++; },cover:(w,k)=>st.cv[k][w]++,play:(w,i)=>st.played[w][i]=(st.played[w][i]||0)+1,draw:(w,i)=>{ st.drawn[w][i]=1; if(S.p[w].lvl<=6) st.early[w][i]=1; },use:(w,i)=>st.used[w][i]=(st.used[w][i]||0)+1,move:(w,a,b,how)=>{ const f=S.p[E.foe(S,w)].pos; cur.mv=1; cur.run=(cur.run||0)+E.dist(b,f)-E.dist(a,f); if(how===undefined){ cur.walks=(cur.walks||0)+1; if(cur.walks>1&&cur.acted) cur.split=1; } },opp:w=>st.opp[w]++,zone:(w,z)=>st.zn[z]=(st.zn[z]||0)+1,heal:(w,n)=>st.heal[w]+=n,dmg:(w,n,o)=>{ st.dmg[w]+=n; st.by[w][o]=(st.by[w][o]||0)+n; }}});
    for(const w of [0,1]) E.mulligan(S,w,DC.ai.mull(S,w)); for(const w of [0,1]) for(const c of S.p[w].hand) st.drawn[w][c]=st.early[w][c]=1;
    const turns=[]; let guard=0;
    while(S.over===null&&guard++<120){ const w=S.turn; DC.ai.drive(E.begin(S),S); if(S.over!==null) break; const P=S.p[w];
      // תור תקוע: אין ביד אף קלף פתוח שאפשר לשחק בתור הזה, גם אחרי Move
      cur={}; const cv0=coverAt(S,w,DC); const canNear=E.near(S,w)||E.moves(S,w).some(m=>E.dist(m.to,S.p[1-w].pos)===1)||E.spots(S,w,{pick:'charge'}).length>0; const can=()=>P.hand.some(id=>{ const c=DC.cards[id]; return !c.react&&!E.blocked(S,w,c); }), pos0=P.pos;
      let ok=can(); if(!ok) for(const m of E.moves(S,w)){ P.pos=m.to; if(can()) ok=true; P.pos=pos0; if(ok) break; }
      const dry0=dry(S,w,DC); const locked=P.hand.every(id=>DC.cards[id].level>P.lvl), re=P.hand.some(id=>DC.cards[id].react&&DC.cards[id].level<=P.lvl);
      let acts=0,cardsN=0; const could=P.hand.filter(id=>{const c=DC.cards[id];return !c.react&&!E.blocked(S,w,c)}), sl=P.slots; for(let i=0;i<12&&S.over===null;i++){ const lv=q.includes('r'+w)?'r':q.includes('q'+w)||q.includes('quick')?'q':''; const L=lv==='r'?[...E.legal(S,w),{k:'e'}]:0; const a=lv==='r'?L[Math.floor(Math.random()*L.length)]:lv==='q'?(DC.ai.normal(S,w)||{k:'e'}):DC.ai.choose(S,{samples,depth}); if(a.k==='e') break; if(a.k!=='m'){ acts++; if(cur.walks) cur.acted=1; const D=E.defOf(P,a); if(atkDef(D)||D.pick==='pillar') cur.atk=1; if(D.hide||D.shade) cur.hid=1; } if(a.k==='c') cardsN++; DC.ai.drive(E.act(S,a),S); }
      const live=S.over===null, d1=live?E.dist(P.pos,S.p[1-w].pos):0, c1=live?E.cover(S,P.pos,S.p[1-w].pos):0; const dry1=dry(S,w,DC,1); cur.away=cur.run>0; cur.closer=cur.run<0; turns.push([w,P.lvl,ok?0:locked?2:re?3:1,acts,cardsN,P.hand.length,cardsN?null:could,sl,cur.mv?1:0,cur.away?1:0,S.over===null?E.dist(S.p[0].pos,S.p[1].pos):0,cur.closer?1:0,canNear?1:0,{...cv0,dry0,dry1,c1,d1,hid:cur.hid?1:0,split:cur.split?1:0,atk:cur.atk?1:0}]); if(S.over===null) DC.ai.drive(E.finish(S),S);
      // סוף סבב = אחרי התור של מי שמשחק שני. מי מוביל באחוז ה-HP: 1 = צד 0, 0 = תיקו, 1- = צד 1
      if(S.over===null&&w!==first) st.lead[S.round]=Math.sign(S.p[0].hp/S.p[0].max-S.p[1].hp/S.p[1].max); }
    out.push({first,wall:S.pillars.join(),win:S.over,round:S.round,n:S.n,turns,st,hp:S.over!==null?S.p[S.over].hp:0}); }
  return out; }
if(!isMainThread&&!workerData.hunt){ parentPort.postMessage(run(workerData)); }
else if(process.argv[1]===fileURLToPath(import.meta.url)){
  const a=process.argv.slice(2), sets=a.filter(x=>x.includes('=')).map(x=>x.replace(/^--/,'')), nums=a.filter(x=>/^\d+$/.test(x)).map(Number), q=a.filter(x=>/^(quick|[qr][01])$/.test(x)), rep=a.find(x=>x.endsWith('.md')), pair=(a.find(x=>/^(fighter|wizard|rogue|cleric)-(fighter|wizard|rogue|cleric)$/.test(x))||'fighter-wizard').split('-'), NM=pair.map(c=>c[0].toUpperCase()+c.slice(1));
  const N=nums[0]||400, samples=nums[1]||6, depth=nums[2]||2, W=os.cpus().length, t0=Date.now();
  const parts=await Promise.all([...Array(W)].map((_,i)=>new Promise((r,j)=>{ const k=new Worker(fileURLToPath(import.meta.url),{workerData:{from:Math.floor(N*i/W),to:Math.floor(N*(i+1)/W),samples,depth,sets,q,pair}}); k.on('message',r); k.on('error',j); })));
  const G=parts.flat(), DC=load(sets), pc=(x,n)=>n?(100*x/n).toFixed(1)+'%':'-', done=G.filter(g=>g.win!==null), avg=(l,f)=>l.reduce((s,x)=>s+f(x),0)/l.length;
  const rounds=done.map(g=>g.round).sort((x,y)=>x-y), T=G.flatMap(g=>g.turns), pct=p=>rounds[Math.floor(rounds.length*p)];
  const R={ pair:pair.join('-'), games:N, unfinished:N-done.length, winA:pc(done.filter(g=>g.win===0).length,done.length), firstWin:pc(done.filter(g=>g.win===g.first).length,done.length),
    firstA:pc(done.filter(g=>g.first===0&&g.win===0).length,done.filter(g=>g.first===0).length), firstB:pc(done.filter(g=>g.first===1&&g.win===1).length,done.filter(g=>g.first===1).length),
    rounds:`avg ${avg(done,g=>g.round).toFixed(1)}, p10 ${pct(.1)}, median ${pct(.5)}, p90 ${pct(.9)}, max ${rounds.at(-1)}`, reach10:pc(done.filter(g=>g.turns.some(t=>t[1]===10)).length,done.length), turnsPerGame:avg(done,g=>g.n).toFixed(1), actionsPerTurn:avg(T,t=>t[3]).toFixed(2), cardsPerTurn:avg(T,t=>t[4]).toFixed(2), winnerHp:avg(done,g=>g.hp).toFixed(0), dmg:pair.map((c,w)=>c+' '+avg(done,g=>g.st.dmg[w]).toFixed(0)).join(', ') };
  // התחבאות: רק למקצוע עם פעולת hide
  const hw=pair.findIndex(p=>DC.classes[p].actions.some(x=>x.hide)), HD=hw<0?null:(()=>{ const t=T.filter(x=>x[0]===hw), n=[0,1,2].map(k=>done.reduce((s,g)=>s+g.st.sneak[k],0)), all=n[0]+n[1]+n[2]; return { hid:pc(t.filter(x=>x[13].hid).length,t.length), idle:pc(t.filter(x=>x[13].hid&&!x[13].atk).length,t.length), perGame:(all/done.length).toFixed(2), after:pc(n[2],all), far:pc(n[1],all), near:pc(n[0],all) }; })();
  // תזוזה, סך הכול בתור ורק מה שזז בעצמו: בכמה תורות זזים, בכמה מתרחקים, ומה קורה למי שמתרחק ברוב התורות
  const mvOf=w=>{ const t=T.filter(x=>x[0]===w), run=done.filter(g=>{ const u=g.turns.filter(x=>x[0]===w); return u.length>=4&&u.filter(x=>x[9]).length/u.length>=.6; }); return { moved:pc(t.filter(x=>x[8]).length,t.length), closer:pc(t.filter(x=>x[11]).length,t.length), away:pc(t.filter(x=>x[9]).length,t.length), kept:pc(t.filter(x=>x[12]&&x[10]>1).length,t.filter(x=>x[12]&&x[10]).length), opp:avg(done,g=>g.st.opp[w]).toFixed(2), runner:pc(run.length,done.length), runnerWin:pc(run.filter(g=>g.win===w).length,run.length) }; }, MV=[mvOf(0),mvOf(1)], dd=T.filter(t=>t[10]); R.endDist=[1,2,3,4].map(d=>d+': '+pc(dd.filter(t=>t[10]===d).length,dd.length)).join(', '); R.zones=Object.keys(DC.zones).map(z=>z+' '+avg(done,g=>g.st.zn[z]||0).toFixed(2)).join(', ');
  // מחסה. "מסתתר ובורח" = סיים תור עם Total Cover, או התרחק מהיריב בתזוזה שלו
  const cvOf=w=>{ const t=T.filter(x=>x[0]===w), c=x=>x[13], hide=x=>c(x).c1===2||x[9], H=done.filter(g=>{ const u=g.turns.filter(x=>x[0]===w); return u.length>=4&&u.filter(hide).length/u.length>.5; }), n=done.length;
    return { endTotal:pc(t.filter(x=>c(x).c1===2).length,t.length), endHalf:pc(t.filter(x=>c(x).c1===1).length,t.length), split:pc(t.filter(x=>c(x).split).length,t.length), peek:pc(t.filter(x=>c(x).atk&&c(x).c1===2).length,t.length), blocked:t.filter(x=>c(x).blk).length/n, gaveUp:t.filter(x=>c(x).blk&&!c(x).atk).length/n, noAttack:pc(t.filter(x=>c(x).no).length,t.length), savedAC:done.reduce((s,g)=>s+g.st.cv.ac[w],0)/n, savedDEX:done.reduce((s,g)=>s+g.st.cv.dex[w],0)/n, hider:pc(H.length,n), hiderWin:pc(H.filter(g=>g.win===w).length,H.length) }; }, CV=[cvOf(0),cvOf(1)], f2=x=>x.toFixed(2);
  // בכל משחק: כמה פעמים עמוד חסם התקפה (פעם אחת לתור) או הפך פגיעה להחטאה, או Save שנכשל להצלחה
  const perGame=done.map(g=>g.turns.filter(x=>x[13].blk).length+g.st.cv.ac[0]+g.st.cv.ac[1]+g.st.cv.dex[0]+g.st.cv.dex[1]).sort((a,b)=>a-b);
  R.coverTurns=pc(T.filter(x=>x[13].c1).length,T.length); R.coverPerGame=f2(perGame.reduce((a,b)=>a+b,0)/perGame.length); R.coverMedian=perGame[perGame.length>>1]; R.games2=pc(perGame.filter(x=>x>=2).length,perGame.length); R.noAttack=pc(T.filter(x=>x[13].no).length,T.length);
  const lead=[2,4,6,8].map(r=>{ const l=done.filter(g=>g.st.lead[r]!==undefined), f=l.filter(g=>g.st.lead[r]>0).length; return { round:r, games:l.length, fighter:f, pct:pc(f,l.length), tie:l.filter(g=>!g.st.lead[r]).length }; });
  console.log(pair[0]+' leads in HP%'); console.table(lead);
  console.log(R); for(const w of [0,1]) console.log('cover',pair[w],JSON.stringify(CV[w],(k,v)=>typeof v==='number'?+v.toFixed(2):v)); console.log('move',pair[0],MV[0]); console.log('move',pair[1],MV[1]); const stuck=w=>{ const t=T.filter(x=>x[0]===w); return { stuck:pc(t.filter(x=>x[2]===1||x[2]===2).length,t.length), allLocked:pc(t.filter(x=>x[2]===2).length,t.length), onlyReaction:pc(t.filter(x=>x[2]===3).length,t.length), noCardPlayed:pc(t.filter(x=>!x[4]).length,t.length), byLevel:[...Array(10)].map((_,l)=>{ const u=t.filter(x=>x[1]===l+1); return u.length?Math.round(100*u.filter(x=>x[2]===1||x[2]===2).length/u.length):0; }).join(' '), maxHand:Math.max(...t.map(x=>x[5])) }; };
  console.log(pair[0],stuck(0)); console.log(pair[1],stuck(1)); if(HD) console.log('hide',HD);
  const cardStats=[0,1].map(w=>[...new Set(DC.decks[pair[w]])].map(id=>{ const pl=done.filter(g=>g.st.played[w][id]), dr=done.filter(g=>g.st.drawn[w][id]), long=done.filter(g=>g.round>=7), wr=l=>l.length?l.filter(g=>g.win===w).length/l.length*100:NaN;
    return { id, lvl:DC.cards[id].level, drawn:dr.length, playedIfDrawn:Math.round(100*pl.length/dr.length), impact:+(wr(long.filter(g=>g.st.early[w][id]))-wr(long.filter(g=>!g.st.early[w][id]))).toFixed(1), winPlayed:+wr(pl).toFixed(1) }; }));
  // עותקים: בכמה משחקים כל קלף כפול שוחק 0, 1, 2 או יותר פעמים. high = קלפים מרמות 8-10. idle = תורות בלי שום התקפה
  const times=(w,id)=>[0,1,2,3].map(k=>pc(done.filter(g=>Math.min(3,g.st.played[w][id]||0)===k).length,done.length)), noAtk=[0,1].map(w=>{ const t=T.filter(x=>x[0]===w); return pc(t.filter(x=>!x[13].atk).length,t.length); });
  const twice=[0,1].map(w=>{ const d=DC.decks[pair[w]]; return [...new Set(d.filter((x,i)=>d.indexOf(x)!==i))].map(id=>({id,t:times(w,id)})); }), high=[0,1].map(w=>[...new Set(DC.decks[pair[w]])].filter(id=>DC.cards[id].level>=8).map(id=>({id,p:pc(done.filter(g=>g.st.played[w][id]).length,done.length)})));
  // לכל סידור עמודים: ניצחונות Fighter, תורות שמסתיימים צמוד, ותורות של Fighter בלי התקפה
  const byWall=DC.rules.layouts.map(l=>{ const g=done.filter(x=>x.wall===l.join()), t=g.flatMap(x=>x.turns), e=t.filter(x=>x[10]), f=t.filter(x=>x[0]===0); return { wall:l.join(' '), games:g.length, fighter:pc(g.filter(x=>x.win===0).length,g.length), near:pc(e.filter(x=>x[10]===1).length,e.length), noAtk:pc(f.filter(x=>!x[13].atk).length,f.length) }; }), adj=pc(dd.filter(t=>t[10]===1).length,dd.length);
  console.log('adjacent',adj); console.table(byWall);
  console.log('turns without attack',noAtk.join(' / ')); for(const w of [0,1]) console.log(twice[w].map(x=>x.id+' '+x.t.join(' ')).join(' | '),'\n ',high[w].map(x=>x.id+' '+x.p).join(', '));
  if(!a.includes('nocards')) cardStats.forEach(t=>console.table(t));
  const use=[0,1].map(w=>{ const o={}; for(const g of done) for(const k in g.st.used[w]) o[k]=(o[k]||0)+g.st.used[w][k]/done.length; for(const k in o) o[k]=+o[k].toFixed(2); return o; }); const by=[0,1].map(w=>{ const o={}; for(const g of done) for(const k in g.st.by[w]) o[k]=(o[k]||0)+g.st.by[w][k]/done.length; return Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v.toFixed(1)).join(', '); }); console.log('dmgBy',by); if(a.includes('idle')) for(const w of [0,1]){ const c={}; const t=T.filter(x=>x[0]===w&&x[6]); for(const x of t) for(const id of x[6]) c[id]=(c[id]||0)+1; console.log('idle',t.length,'empty',t.filter(x=>!x[6].length).length,'slots0',t.filter(x=>x[7]===0).length, Object.entries(c).sort((a,b)=>b[1]-a[1]).map(x=>x.join(' ')).join(', '),'| by lvl',[...Array(10)].map((_,l)=>t.filter(x=>x[1]===l+1).length).join(' ')); } console.log(use, ((Date.now()-t0)/1000).toFixed(1)+'s');
  if(rep){ const nm=id=>DC.cards[id].name, U=[stuck(0),stuck(1)], all=T.filter(t=>t[2]===1||t[2]===2).length;
    fs.mkdirSync(path.dirname(path.resolve(rep)),{recursive:true}); fs.writeFileSync(rep,`# דוח איזון, גרסה ${DC.version}

${N} משחקים של מחשב נגד מחשב. לכל בחירה ה-AI משחק קדימה ${samples} עתידים. שני הצדדים מתחילים מספר שווה של משחקים.${q.length?`\nמצב מיוחד: ${q.join(' ')} (q0 = ${NM[0]} משחק כמו היריב הרגיל, q1 = ${NM[1]}, quick = שניהם. מי שלא מוזכר משחק כמו הקשה).`:''}
הרצה: \`node sim.mjs ${N} ${samples} ${depth}${pair.join('-')==='fighter-wizard'?'':' '+pair.join('-')}${q.length?' '+q.join(' '):''} ${rep}\`

| | |
|---|---|
| ניצחונות ${NM[0]} | ${R.winA} |
| ניצחונות ${NM[1]} | ${pc(done.filter(g=>g.win===1).length,done.length)} |
| ניצחונות של מי שמתחיל | ${R.firstWin} |
| ${NM[0]} כשהוא מתחיל | ${R.firstA} |
| ${NM[1]} כשהוא מתחיל | ${R.firstB} |
| סבבים במשחק | ${R.rounds} |
| משחקים שהגיעו ל-Level 10 | ${R.reach10} |
| קלפים בתור | ${R.cardsPerTurn} |
| תורות תקועים | ${pc(all,T.length)} |
| תורות שמסתיימים כשהדמויות צמודות | ${adj} |
| תורות של ${NM[0]} בלי התקפה | ${noAtk[0]} |
| תורות של ${NM[1]} בלי התקפה | ${noAtk[1]} |

| סוף סבב | משחקים שעוד נמשכו | ${NM[0]} מוביל באחוז HP | חלק מהם |
|---|---|---|---|
${lead.map(x=>`| ${x.round} | ${x.games} | ${x.fighter} | ${x.pct} |`).join('\n')}

| עמודים | משחקים | ${NM[0]} מנצח | תורות צמודים | ${NM[0]} בלי התקפה |
|---|---|---|---|---|
${byWall.map(x=>`| ${x.wall} | ${x.games} | ${x.fighter} | ${x.near} | ${x.noAtk} |`).join('\n')}

| תזוזה | ${NM[0]} | ${NM[1]} |
|---|---|---|
| תורות עם תזוזה | ${MV[0].moved} | ${MV[1].moved} |
| תורות של התקרבות ליריב | ${MV[0].closer} | ${MV[1].closer} |
| תורות של התרחקות מהיריב | ${MV[0].away} | ${MV[1].away} |
| סיים רחוק מהיריב אף שיכול היה להיות צמוד | ${MV[0].kept} | ${MV[1].kept} |
| Opportunity Attacks שביצע במשחק | ${MV[0].opp} | ${MV[1].opp} |
| משחקים שבהם התרחק ב-60% מהתורות או יותר | ${MV[0].runner} | ${MV[1].runner} |
| ניצחונות במשחקים האלה | ${MV[0].runnerWin} | ${MV[1].runnerWin} |

מרחק בין הדמויות בסוף תור: ${R.endDist}. פגיעות משטחים במשחק: ${R.zones}.

| מחסה | ${NM[0]} | ${NM[1]} |
|---|---|---|
| סיים תור עם Total Cover | ${CV[0].endTotal} | ${CV[1].endTotal} |
| סיים תור עם Half Cover | ${CV[0].endHalf} | ${CV[1].endHalf} |
| תורות שבהם תקף וסיים מאחורי Total Cover | ${CV[0].peek} | ${CV[1].peek} |
| תורות שבהם פיצל את ה-Move לפני ואחרי פעולה | ${CV[0].split} | ${CV[1].split} |
| התחיל תור כשעמוד חוסם לו התקפה שבטווח (במשחק) | ${f2(CV[0].blocked)} | ${f2(CV[1].blocked)} |
| מתוכם, לא תקף בכלל באותו תור (במשחק) | ${f2(CV[0].gaveUp)} | ${f2(CV[1].gaveUp)} |
| תורות בלי אף מהלך התקפה בגלל עמוד | ${CV[0].noAttack} | ${CV[1].noAttack} |
| פגיעות שהמחסה שלו הפך להחטאה (במשחק) | ${f2(CV[0].savedAC)} | ${f2(CV[1].savedAC)} |
| DEX Save שהמחסה שלו הציל (במשחק) | ${f2(CV[0].savedDEX)} | ${f2(CV[1].savedDEX)} |
| משחקים שבהם רוב התורות הסתתר או ברח | ${CV[0].hider} | ${CV[1].hider} |
| ניצחונות במשחקים האלה | ${CV[0].hiderWin} | ${CV[1].hiderWin} |

- **תורות שמסתיימים במחסה כלשהו:** ${R.coverTurns}.
- **המחסה חסם או הציל:** ${R.coverPerGame} פעמים במשחק בממוצע, חציון ${R.coverMedian}. לפחות פעמיים ב-${R.games2} מהמשחקים.
- **תורות בלי אף מהלך התקפה בגלל עמוד:** ${R.noAttack}.

"חסם" נספר לכל היותר פעם אחת בתור. "הסתתר או ברח" = סיים תור עם Total Cover, או התרחק מהיריב בתזוזה שלו.

תור תקוע: אין ביד אף קלף שאפשר לשחק בתור הזה, גם אחרי Move, ואין Reaction פתוח. ההתקפה הבסיסית תמיד זמינה.

| תורות תקועים לפי רמה | ${[...Array(10)].map((_,l)=>l+1).join(' | ')} | סך הכול |
|---|${'---|'.repeat(11)}
| ${NM[0]} | ${U[0].byLevel.split(' ').map(x=>x+'%').join(' | ')} | ${U[0].stuck} |
| ${NM[1]} | ${U[1].byLevel.split(' ').map(x=>x+'%').join(' | ')} | ${U[1].stuck} |

${HD?`## התחבאות ו-Sneak Attack

| | |
|---|---|
| תורות שבהם עשה Hide | ${HD.hid} |
| תורות שבהם עשה Hide ולא תקף (יעד: עד 5%) | ${HD.idle} |
| Sneak Attack במשחק | ${HD.perGame} |
| מתוכם אחרי Hide | ${HD.after} |
| מתוכם מרחוק עם Advantage אחר | ${HD.far} |
| מתוכם צמוד, בלי Hide | ${HD.near} |

`:''}## קלפים כפולים

בכמה מהמשחקים הקלף שוחק. 3 ומעלה קורה רק אחרי שהחפיסה התערבבה מחדש.

| קלף | 0 | 1 | 2 | 3 ומעלה |
|---|---|---|---|---|
${twice.flat().map(x=>`| ${nm(x.id)} | ${x.t.join(' | ')} |`).join('\n')}

## קלפים מרמות 8 עד 10

| קלף | Level | משחקים שבהם שוחק |
|---|---|---|
${high.flat().map(x=>`| ${nm(x.id)} | ${DC.cards[x.id].level} | ${x.p} |`).join('\n')}

## כל הקלפים

השפעה: הפרש אחוזי הניצחון בין משחקים שבהם הקלף נשלף עד Level 6 לבין משחקים שבהם לא, מתוך משחקים של 7 סבבים ומעלה. סטיית תקן של כ-${(100/Math.sqrt(N)*1.08).toFixed(0)} נקודות, אז רק הפרש גדול מפי שניים אומר משהו.

${cardStats.map((t,w)=>`## ${NM[w]}\n\n| קלף | Level | שוחק אם נשלף | השפעה |\n|---|---|---|---|\n${t.map(c=>`| ${nm(c.id)} | ${c.lvl} | ${c.playedIfDrawn}% | ${c.impact>0?'+':''}${c.impact} |`).join('\n')}`).join('\n\n')}
`); }
}
