// משחקי 2 נגד 2 אקראיים, שמחפשים מצבים בלתי אפשריים. node duohunt.mjs [משחקים=240] [seed=1] [random|ai]
// random: פעולות חוקיות אקראיות ותשובות אקראיות ל-Reaction. ai: שני הצדדים הם היריב הרגיל
import { D, TEAMS } from './duoload.mjs';
const E=D.engine, A=D.ai, G=+(process.argv[2]||240), S0=+(process.argv[3]||1), MODE=process.argv[4]||'random';
const need=(c,m)=>{ if(!c) throw Error(m); };
// כל מה שחייב להיות נכון בכל רגע בין שתי פעולות
function check(S,burned){ const at=new Set(); S.p.forEach((P,i)=>{ need(!at.has(P.pos),'שתי דמויות על '+P.pos); at.add(P.pos); need(P.pos>=0&&P.pos<30&&!(S.wall>>P.pos&1),'דמות על עמוד');
    need(P.hp>=0&&P.hp<=P.max&&P.tmp>=0&&Number.isInteger(P.hp),'HP '+P.hp); need(P.hand.length<=7,'יד '+P.hand.length); need(P.slots>=0&&P.slots<=E.slotMax(P),'slots '+P.slots); need(P.a>=0&&P.b>=0&&P.m>=0&&P.r>=0&&P.mu<=E.speed(P)+9,'פעולות'); need(P.lvl<=10&&P.lvl<=Math.max(1,S.round),'רמה');
    need(P.hand.length+P.deck.length+P.disc.length+burned[i]===20,'קלפים '+(P.hand.length+P.deck.length+P.disc.length+burned[i]));
    if(P.hp<=0) need(!P.st.length&&!P.conc&&!P.tmp,'מצב על מי שנפל'); if(P.conc&&!P.conc.zone) need(S.p[P.conc.on].st.some(s=>s.id===P.conc.id&&s.src===i),'ריכוז בלי מצב '+P.conc.id); if(P.conc&&P.conc.zone) need(S.zones.some(z=>z.id===P.conc.id&&z.src===i),'ריכוז בלי שטח');
    for(const s of P.st){ need(D.statuses[s.id],s.id); if(s.zone) need(S.zones.some(z=>z.id===s.zone&&z.src===s.src),'מצב של שטח שנעלם'); } if(P.tmp) need(P.st.some(s=>D.statuses[s.id].tmp),'HP זמניים בלי מקור'); });
  for(const z of S.zones) need(!(z.cells&S.wall),'שטח על עמוד'); need(S.over===null||S.p.filter(P=>P.side!==S.over).every(P=>P.hp<=0),'ניצחון כשיש מי שעומד'); need(S.over!==null||[0,1].every(s=>S.p.some(P=>P.side===s&&P.hp>0)),'צד שלם למטה והמשחק ממשיך'); }
const count={ games:0, turns:0, acts:0, tried:0, raise:0, down:0, long:0 }, kinds=new Set(), fails=[];
for(let g=0;g<G;g++){ const seed=S0*100003+g*7919, S=E.create({ seed, teams:[TEAMS[g%6],TEAMS[(g/6|0)%6]], log:1 }), burned=[0,0,0,0]; let r=seed^0x9e37; const rnd=()=>{ r=Math.imul(r^r>>>15,2246822519)+1|0; return ((r^r>>>13)>>>0)/4294967296; };
  const answer=(T,q)=>{ need(q.opts,'שאלה בלי אפשרויות'); if(q.k==='step') return rnd()<.7?q.opts[rnd()*q.opts.length|0].to:null; if(q.k==='opp') return rnd()<.8; need(T.p[q.w].hp>0&&T.p[q.w].r,'Reaction של מי שלא יכול'); return rnd()<.6?q.opts[rnd()*q.opts.length|0]:null; };
  const drive=(g,T)=>{ let x=g.next(), k=0; while(!x.done){ need(k++<60,'שאלות בלי סוף'); x=g.next(MODE==='ai'&&T===S?A.react(T,x.value):answer(T,x.value)); } };
  let last='', mark=0;
  const burnt=T=>{ for(;mark<T.ev.length;mark++){ const e=T.ev[mark]; kinds.add(e.t); if(e.t==='play'&&D.cards[e.id].burn) burned[e.w]++; if(e.t==='raise') count.raise++; if(e.t==='down') count.down++; } };
  try{ while(S.over===null&&S.n<(MODE==='ai'?240:320)){ last='begin'; drive(E.begin(S),S); burnt(S); check(S,burned); const w=S.turn; need(S.p[w].hp>0,'תור של מי שנפל'); let k=0;
      for(;S.over===null&&S.p[w].hp>0;k++){ need(k<40,'תור בלי סוף'); const L=E.legal(S,w), P=S.p[w];
        // כל פעולה חוקית מתבצעת, על עותק, ועולה את מה שכתוב עליה
        if(g%4===0&&k<2||rnd()<.03) for(const a of L){ last='try '+JSON.stringify(a); const T=E.clone(S), d=E.defOf(P,a), b2=burned.slice(); if(d){ need(!E.unpaid(S,w,d),'חוקי אבל '+E.unpaid(S,w,d)); if(d.range||d.pick){ const h=JSON.stringify(S.p); E.odds(S,w,d,a); need(JSON.stringify(S.p)===h,'odds שינה את המשחק'); } if(d.burn) b2[w]++; } drive(E.act(T,a),T); count.tried++; const Q=T.p[w]; if(a.k==='m') need(Q.mu>P.mu||Q.hp<=0||T.over!==null,'Move שלא זז'); else if(Q.hp>0&&!d.ops?.some(o=>o.op==='gain')) for(const c of d.cost) need(Q[c]===P[c]-1,'לא עלה '+c); check(T,b2); }
        let a; if(MODE==='ai') a=A.normal(S,w); else { const hit=L.filter(a=>a.k!=='m'); a=rnd()<.12?null:hit.length&&(S.n>120||rnd()<.6)?hit[rnd()*hit.length|0]:L[rnd()*L.length|0]; }
        if(!a) break; last=JSON.stringify(a); need(L.some(b=>b.k===a.k&&b.id===a.id&&b.to===a.to&&(a.t===undefined||b.t===a.t||a.to!==undefined)),'פעולה לא חוקית'); drive(E.act(S,a),S); burnt(S); count.acts++; check(S,burned); }
      last='finish'; if(S.over===null) drive(E.finish(S),S); burnt(S); check(S,burned); count.turns++; }
    if(S.over===null) count.long++; count.games++; }
  catch(e){ fails.push(`seed ${seed} ${S.p.map(P=>P.cls)} תור ${S.n} ${last}: ${(e.stack||'').split('\n').slice(0,3).join(' ')}`); if(fails.length>=6) break; } }
for(const f of fails) console.log('✕',f);
console.log(`${count.games} משחקים, ${count.turns} תורות, ${count.acts} פעולות, ${count.tried} פעולות חוקיות שנוסו, ${count.down} נפילות, ${count.raise} הרמות, ${count.long} לא נגמרו`); console.log('אירועים:',[...kinds].sort().join(' '));
if(fails.length||MODE==='ai'&&count.long) process.exitCode=1;
