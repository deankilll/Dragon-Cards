// יריב מחשב. לכל פעולה חוקית משחק קדימה כמה עתידים אפשריים ובוחר את הטוב בממוצע.
// לא רואה את היד של השני: בכל עתיד הקלפים הנסתרים מעורבבים מחדש. אין קוד לקלף מסוים.
(function(){
const E=DC.engine, { cards, classes, statuses, granted }=DC, { foe, avg, has, sum, mod }=E;
const drive=(g,S)=>{ let r=g.next(); while(!r.done) r=g.next(react(S,r.value)); return r.value; };
const pHit=(b,ac,m)=>{ let p=Math.max(.05,Math.min(.95,(21+b-ac)/20)); return m>0?1-(1-p)*(1-p):m<0?p*p:p; };
// הערכה מהירה של פעולה, לפי תוחלת נזק ו-worth
function value(S,w,def,ops){ const A=S.p[w], T=S.p[foe(w)]; let v=0;
  for(const o0 of ops){ const op=o0.op==='strike'?E.strikeOp(A,o0):o0;
    switch(op.op){
      case 'atk': { const sc=E.scaled(A,def,op), melee=op.kind==='melee'; const adv=has(T,'foeAdv')||(melee&&has(T,'meleeFoeAdv'))||(op.advMetal&&classes[T.cls].metal), dis=(!op.summon&&has(A,'dis'))||(op.by==='spell'&&has(T,'spellFoeDis'))||(!melee&&A.row==='f'&&T.row==='f');
        const p=pHit(E.atkBonus(A,op.by)+(op.hit||0),E.AC(T),adv&&!dis?1:dis&&!adv?-1:0), n=o0.op==='strike'?(o0.count||1):sc.count; let d=sc.d?avg(sc.d)+sc.plus:0; if(sc.d&&op.by==='weapon') for(const s of A.st){ const x=statuses[s.id].wdice; if(x) d+=avg(x); }
        v+=n*p*(d*(op.drain?1.4:1)+(op.on?value(S,w,def,op.on):0)); break; }
      case 'auto': { const sc=E.scaled(A,def,op); v+=sc.count*(avg(sc.d)+sc.plus); break; }
      case 'save': { const p=Math.max(0,Math.min(1,((op.dc||E.DCof(A))-E.saveBonus(T,op.stat)-1)/20)); if(op.d){ const sc=E.scaled(A,def,op), d=avg(sc.d)+(op.d2?avg(op.d2):0)+sc.plus; v+=d*(p+(op.half?(1-p)/2:0)); } if(op.fail) v+=p*value(S,w,def,op.fail); break; }
      case 'st': case 'conc': { const on=S.p[op.who==='self'?w:foe(w)]; if(!on.st.some(s=>s.id===op.id)) v+=statuses[op.id].worth||0; if(op.op==='conc'&&A.conc) v-=statuses[A.conc.id].worth*.8; break; }
      case 'heal': v+=Math.min(A.max-A.hp,avg(op.d)+(op.plus||0)+(op.lvl?A.lvl:0))*.8; break;
      case 'row': if(op.who==='foe'&&T.row!==op.to) v+=op.to==='f'?(A.a?6:2):3; break;
      case 'gain': v+=op.a?12:Math.min(op.slots,E.slotMax(A)-A.slots)*6; break;
    } } return v; }
// שליפת 2 ובחירת אחד: הקלף הפתוח הכי חזק, ואם אין, זה שייפתח הכי מוקדם
const pickBest=(S,q)=>{ const l=S.p[q.w].lvl, v=id=>{ const c=cards[id].level; return c<=l?100+c:50-c; }; return q.opts.reduce((a,b)=>v(b)>v(a)?b:a); };
function react(S,q){ if(q.k==='pick') return pickBest(S,q); if(q.on==='hit') return q.est>=5||S.p[q.w].slots>2?q.opts[0]:null;
  if(q.n<7&&q.n<S.p[q.w].hp) return null; let best=null,bv=0; const dead=q.n>=S.p[q.w].hp;
  for(const id of q.opts){ const r=cards[id].react; let v=0; if(r.reduce) v=Math.min(q.n,avg(r.reduce.d)+(r.reduce.lvl?S.p[q.w].lvl:0))+(dead?100:0); if(r.after) v=dead?0:value(S,q.w,cards[id],r.after); if(v>bv){ bv=v; best=id; } } return best; }
// מדיניות מהירה: מה עושים בתוך העתידים המדומים
function quick(S,w){ const P=S.p[w], F=S.p[foe(w)]; let best=null, bv=1.5;
  for(const a of E.legal(S,w)){ let v; if(a.k==='m') continue; const d=E.defOf(P,a); v=value(S,w,d,d.ops); if(d.attack&&d.cost.includes('a')&&!(d.charge&&!has(P,'chargeExtra'))) v+=sum(P,'extra')*4*(P.row==='f'&&F.row==='f'||d.charge?2:0);
    if(d.s) v-=Math.max(0,3-P.slots)*2; if(d.cost==='b') v+=100; if(d.cost==='m') v+=F.row==='b'?101:-50; if(d.cost==='') v+=v>4?50:-50; v*=.85+E.rnd(S)*.3; if(v>bv){ bv=v; best=a; } }
  if(best) return best;
  if(P.row!==classes[P.cls].row&&!E.moveBlocked(S,w)) return {k:'m'};
  return null; }
function evalS(S,w){ if(S.over!==null) return S.over===w?3-S.n*.01:-3+S.n*.01; const a=S.p[w], b=S.p[foe(w)];
  const side=P=>{ let v=P.hp/70+P.hand.length*.003+P.slots*.004; for(const x of classes[P.cls].actions) if(x.once&&!P.used[x.id]) v+=.06; return v; };
  return side(a)-side(b); }
function hide(S,w){ const F=S.p[foe(w)], n=F.hand.length, all=E.shuffle(S,F.deck.concat(F.hand)); F.hand=all.slice(0,n); F.deck=all.slice(n); E.shuffle(S,S.p[w].deck); }
function playTurn(S){ const w=S.turn; for(let i=0;i<8&&S.over===null;i++){ const a=quick(S,w); if(!a) break; drive(E.act(S,a),S); } if(S.over===null) drive(E.finish(S),S); }
function choose(S,o){ const w=S.turn, P=S.p[w], L=E.legal(S,w); if(!L.length) return {k:'e'};
  // התקפה בסיסית לא עולה כלום, אז לא מסיימים תור כשהיא עוד פנויה
  if(!L.some(a=>{ const d=E.defOf(P,a); return d&&d.basic; })) L.push({k:'e'}); if(L.length===1) return L[0];
  const K=o.samples, depth=o.depth, N=L.length, tot=new Float64Array(N); let seed=(o.seed||S.rng)^0x5bd1e995;
  const t0=o.ms?Date.now():0; let done=0;
  for(let k=0;k<K;k++){ if(o.ms&&k>=10&&Date.now()-t0>o.ms) break; done++; const base=E.clone(S); seed=Math.imul(seed+k+1,1103515245)+12345|0; base.rng=seed; hide(base,w);
    for(let i=0;i<N;i++){ const s=E.clone(base); if(L[i].k==='e') drive(E.finish(s),s); else { drive(E.act(s,L[i]),s); if(s.over===null) playTurn(s); }
      // אותו מזל לכל האפשרויות בתורות הבאים, כדי להשוות את הבחירה ולא את הקובייה
      for(let t=0;t<depth&&s.over===null;t++){ s.rng=Math.imul(seed^(t+1)*0x9E3779B9,1597334677)|0; drive(E.begin(s),s); if(s.over===null) playTurn(s); }
      tot[i]+=evalS(s,w); } }
  let b=0,bv=-1e9; for(let i=0;i<N;i++){ const d=E.defOf(P,L[i]), v=tot[i]/done+(d?Math.min(20,value(S,w,d,d.ops))/70*PRIOR:0); if(v>bv+1e-9){ bv=v; b=i; } } return L[b]; }
const PRIOR=.35;
const mull=(S,w)=>S.p[w].hand.filter(id=>cards[id].level>DC.rules.aiKeep);
DC.rules.aiKeep=2;
DC.ai={ choose, react, mull, quick, drive, value };
})();
