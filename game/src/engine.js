// מנוע הכללים. לא מכיר שמות של קלפים, מקצועות או מצבים: הכול מגיע מהנתונים.
// כל פעולה היא generator שעוצר כששחקן צריך להחליט על Reaction ומקבל תשובה.
(function(){
const { cards, classes, statuses, granted } = DC, MAXLVL=10;
// ---------- קבועים מחושבים מראש: סכום ה-mod של כל היכולות שנפתחו ----------
const feat={};
function features(cls,lvl){ const k=cls+lvl; if(feat[k]) return feat[k]; const o={hp:0,slots:0};
  for(const f of classes[cls].features) if(f.lvl<=lvl) { o.slots+=f.slots||0; for(const m in f.mod||{}) o[m]=(o[m]||0)+f.mod[m]; }
  return feat[k]=o; }
// ---------- אקראיות עם seed ----------
function rnd(S){ let t=S.rng=(S.rng+0x6D2B79F5)|0; t=Math.imul(t^t>>>15,1|t); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }
const die=(S,n)=>1+Math.floor(rnd(S)*n);
const roll=(S,d,times=1)=>{ let s=0; for(let i=0;i<d[0]*times;i++) s+=die(S,d[1]); return s; };
function shuffle(S,a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(rnd(S)*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const avg=d=>d[0]*(d[1]+1)/2;
// ---------- קריאת מצב ----------
function sum(P,k){ let v=features(P.cls,P.lvl)[k]||0; for(const s of P.st){ const x=statuses[s.id][k]; if(x) v+=x; } return v; }
const has=(P,k)=>{ if(features(P.cls,P.lvl)[k]) return true; for(const s of P.st) if(statuses[s.id][k]) return true; return false; };
const prof=l=>l>=9?4:l>=5?3:2;
const mod=(P,a)=>classes[P.cls].mods[a]+sum(P,a);
const AC=P=>classes[P.cls].ac+sum(P,'ac');
const atkBonus=(P,by)=>prof(P.lvl)+mod(P,classes[P.cls].main)+(by==='weapon'?sum(P,'hit'):0);
const DCof=P=>8+prof(P.lvl)+mod(P,classes[P.cls].main);
const saveBonus=(P,a)=>mod(P,a)+(classes[P.cls].saves.includes(a)?prof(P.lvl):0)+(a==='dex'?sum(P,'dexSave'):0);
const foe=w=>1-w;
const emit=(S,e)=>{ if(S.ev) S.ev.push(e); return e; };
// כמה Spell Slots יש בסך הכול ברמה הזאת. P.slots הוא כמה מהם פנויים
const slotMax=P=>{ const K=classes[P.cls]; return K.slots?K.slots.start+features(P.cls,P.lvl).slots:0; };
// הקוביות של אפקט, אחרי שדרוג Cantrip ותוספות קבועות
function scaled(P,c,op){ let d=op.d?op.d.slice():null, count=op.count||1, plus=op.plus||0;
  if(c&&c.cantrip&&d) d[0]+=sum(P,'cantrip');
  if(op.mod) plus+=mod(P,classes[P.cls].main);
  if(op.by==='weapon'&&op.mod) plus+=sum(P,'dmg');
  return { d, count, plus }; }
function strikeOp(P,o){ const w=classes[P.cls].weapon; return { op:'atk', kind:'melee', by:'weapon', d:w.d, mod:1, plus:w.plus, type:w.type, count:1, reach:o&&o.reach }; }
// ---------- חוקיות ----------
function defOf(P,act){ if(act.k==='c') return cards[act.id]; if(act.k==='x') return classes[P.cls].actions.find(a=>a.id===act.id)||granted[act.id]; return null; }
// מחזיר null אם אפשר, אחרת סיבה
function blocked(S,w,def){ const P=S.p[w], F=S.p[foe(w)], cost=def.cost;
  if(def.level&&def.level>P.lvl) return 'lvl';
  if(def.react) return 'react';
  if(def.once&&P.used[def.id]) return 'used';
  if(def.perTurn&&P.tused[def.id]) return 'used';
  for(const c of cost) if(!P[c]) return c;
  if(def.needsUsed&&P[def.needsUsed]) return 'has'+def.needsUsed;
  if(cost.includes('m')&&has(P,'noMove')) return 'stuck';
  if((cost.includes('a')&&!P.b||cost==='b'&&!P.a)&&has(P,'aOrB')) return 'slow';
  if(def.s&&P.slots<1) return 'slot';
  if(def.restore&&P.slots>=slotMax(P)) return 'full';
  if(def.from&&P.row!==def.from) return 'from';
  if(def.to&&F.row!==def.to&&!(def.melee&&has(P,'reach'))) return 'to';
  return null; }
const moveBlocked=(S,w)=>{ const P=S.p[w]; return !P.m?'m':has(P,'noMove')?'stuck':null; };
function legal(S,w){ const P=S.p[w], out=[], seen={};
  for(let i=0;i<P.hand.length;i++){ const id=P.hand[i]; if(!seen[id]&&!blocked(S,w,cards[id])){ seen[id]=1; out.push({k:'c',id}); } }
  for(const a of classes[P.cls].actions) if(a.lvl<=P.lvl&&!blocked(S,w,a)) out.push({k:'x',id:a.id});
  for(const s of P.st){ const g=statuses[s.id].grant; if(g&&!blocked(S,w,granted[g])) out.push({k:'x',id:g}); }
  if(!moveBlocked(S,w)) out.push({k:'m'});
  return out; }
// ---------- מצבים וריכוז ----------
function addSt(S,w,id,src,dc){ const P=S.p[w], d=statuses[id]; P.st=P.st.filter(s=>s.id!==id); P.st.push({ id, n:d.n||0, left:d.images||0, row:d.zone?P.row:null, src, dc:dc||0 }); emit(S,{t:'st',w,id}); }
function rmSt(S,w,id){ const P=S.p[w]; if(P.st.some(s=>s.id===id)){ P.st=P.st.filter(s=>s.id!==id); emit(S,{t:'unst',w,id});
  for(const q of [0,1]) if(S.p[q].conc&&S.p[q].conc.id===id&&S.p[q].conc.on===w) { S.p[q].conc=null; } } }
function endConc(S,w){ const c=S.p[w].conc; if(!c) return; S.p[w].conc=null; rmSt(S,c.on,c.id); }
// ---------- גלגולים ----------
function d20(S,adv,dis){ const a=die(S,20); if(!!adv===!!dis) return { r:a, d:[a], m:0 }; const b=die(S,20); return { r:adv?Math.max(a,b):Math.min(a,b), d:[a,b], m:adv?1:-1 }; }
// why = {name, free}: מה הפעיל את ה-Save. מחזיר את האירוע; מי שקרא מוסיף לו dmg או fx לפני שהוא מוצג
function save(S,w,stat,dc,quiet,check,why){ const P=S.p[w], b=check?mod(P,stat):saveBonus(P,stat);
  let x=d20(S,has(P,'saveAdv')||(stat==='dex'&&has(P,'dexAdv')),stat==='dex'&&has(P,'dexDis')), ok=x.r+b>=dc;
  let e=emit(S,{t:'save',w,stat,...x,b,dc,ok,quiet,check,...why});
  if(!ok&&!quiet&&!check&&has(P,'reroll')&&!P.used.reroll){ P.used.reroll=1; e.re=1; x=d20(S,0,0); ok=x.r+b>=dc; e=emit(S,{t:'save',w,stat,...x,b,dc,ok,again:1,...why}); }
  return e; }
// ---------- Reaction ----------
function reactions(S,w,on){ const P=S.p[w]; if(!P.r||has(P,'noReact')) return []; const o=[];
  for(const id of P.hand){ const c=cards[id]; if(c.react&&c.react.on===on&&c.level<=P.lvl&&(!c.s||P.slots>0)&&!o.includes(id)) o.push(id); } return o; }
function payCard(S,w,id){ const P=S.p[w], c=cards[id]; P.hand.splice(P.hand.indexOf(id),1); P.disc.push(id); if(c.s) P.slots--; if(S.stat) S.stat.play(w,id); }
function heal(S,w,n){ const P=S.p[w], v=Math.min(n,P.max-P.hp); P.hp+=v; emit(S,{t:'heal',w,n:v,hp:P.hp}); }
// נזק. מחזיר כמה נכנס בפועל
function* hurt(S,w,n,type,o){ const P=S.p[w]; if(S.over!==null||n<=0) return 0; let after=null;
  if(w!==S.turn&&n>S.dec[w]){ const opts=reactions(S,w,'damage');
    if(opts.length){ const id=yield { k:'react', w, on:'damage', n, type, opts };
      if(id){ const c=cards[id]; payCard(S,w,id); P.r=0; emit(S,{t:'react',w,id});
        if(c.react.reduce){ const r=c.react.reduce, cut=Math.min(n,roll(S,r.d)+(r.lvl?P.lvl:0)); n-=cut; emit(S,{t:'cut',w,n:cut}); }
        after=c.react.after?c:null; }
      else S.dec[w]=n; } }
  P.hp=Math.max(0,P.hp-n); if(S.stat) S.stat.dmg(foe(w),n,o); emit(S,{t:'dmg',w,n,type,hp:P.hp});
  if(P.hp<=0){ S.over=foe(w); emit(S,{t:'over',w:S.over}); return n; }
  if(P.conc&&n>0){ if(!save(S,w,'con',Math.max(10,n>>1),1).ok) { emit(S,{t:'lost',w,id:P.conc.id}); endConc(S,w); } }
  if(after) yield* runOps(S,w,after,after.react.after,{});
  return n; }
// ---------- התקפה אחת ----------
function* attack(S,w,c,op,X,sc){ const A=S.p[w], T=S.p[foe(w)], t=foe(w), melee=op.kind==='melee', spell=op.by==='spell';
  X.i=(X.i||0)+1;
  const im=T.st.find(s=>s.id==='images'||statuses[s.id].images);
  if(im&&!op.summon){ const need=im.left>=3?6:im.left===2?8:11, r=die(S,20); if(r>=need){ const x=d20(S,0,0), hit=x.r+atkBonus(A,op.by)+(op.hit||0)>=10+mod(T,'dex'); emit(S,{t:'image',w:t,hit,left:im.left-(hit?1:0),i:X.i,of:X.of}); if(hit&&--im.left<=0) rmSt(S,t,im.id); return; } }
  const adv=has(A,'adv')||has(T,'foeAdv')||(melee&&has(T,'meleeFoeAdv'))||(op.advMetal&&classes[T.cls].metal);
  const dis=(!op.summon&&has(A,'dis'))||has(T,'foeDis')||(spell&&has(T,'spellFoeDis'))||(!melee&&(has(T,'rangedFoeDis')||(A.row==='f'&&T.row==='f')));
  const x=d20(S,adv,dis), b=atkBonus(A,op.by)+(op.hit||0), crit=x.r>=20-(spell?0:sum(A,'crit')), fumble=x.r===1; let ac=AC(T), hit=!fumble&&(crit||x.r+b>=ac);
  emit(S,{t:'roll',w,...x,b,ac,hit,crit:crit&&hit,fumble,name:c&&c.name,big:!(c&&c.basic),i:X.i,of:X.of});
  if(hit&&!crit&&w===S.turn){ const opts=reactions(S,t,'hit').filter(id=>x.r+b<ac+(statuses[cards[id].react.st].ac||0));
    if(opts.length){ const id=yield { k:'react', w:t, on:'hit', total:x.r+b, ac, opts, est:avg(sc.d||[0,0])+sc.plus };
      if(id){ payCard(S,t,id); T.r=0; emit(S,{t:'react',w:t,id}); addSt(S,t,cards[id].react.st,t); ac=AC(T); hit=x.r+b>=ac; if(!hit) emit(S,{t:'blocked',w:t}); } } }
  if(!hit){ emit(S,{t:'miss',w:t,fumble}); return; }
  if(sc.d){ let n=roll(S,sc.d,crit?2:1)+sc.plus; if(crit&&op.critDice) n+=roll(S,op.critDice);
    if(!spell&&op.type!=='none') for(const s of A.st){ const wd=statuses[s.id].wdice; if(wd) n+=roll(S,wd,crit?2:1); }
    if(!X.evo&&c&&c.school==='evo'&&has(A,'evo')){ X.evo=1; n+=mod(A,'int'); }
    const got=yield* hurt(S,t,n,op.type,c&&c.name); if(S.over!==null) return;
    if(op.drain&&got) heal(S,w,got>>1); }
  if(op.on) yield* runOps(S,w,c,op.on,X); if(S.over!==null) return;
  if(melee&&!op.summon&&sc.d) for(const s of T.st.slice()){ const th=statuses[s.id].thorns; if(th&&w===S.turn){ yield* hurt(S,w,roll(S,th.d),th.type,statuses[s.id].name); if(S.over!==null) return; } } }
const fxOf=ops=>(ops||[]).filter(o=>o.op==='st'||o.op==='conc').map(o=>o.id);
// ---------- הפעלת אפקטים ----------
function* runOps(S,w,c,ops,X){ const A=S.p[w], t=foe(w), T=S.p[t];
  for(const op of ops){ if(S.over!==null) return;
    switch(op.op){
      case 'strike': { const o=strikeOp(A,op), sc=scaled(A,null,o); if(!X.of) X.of=has(A,'oneAttack')?1:op.count||1; for(let i=0;i<(op.count||1)&&(i<1||!has(A,'oneAttack'));i++) yield* attack(S,w,c&&c.basic?c:{name:classes[A.cls].weapon.name,basic:1},o,X,sc); break; }
      case 'atk': { const sc=scaled(A,c,op); if(!X.of) X.of=has(A,'oneAttack')&&!op.summon?1:sc.count; for(let i=0;i<sc.count&&S.over===null&&(i<1||op.summon||!has(A,'oneAttack'));i++) yield* attack(S,w,c,op,X,sc); break; }
      case 'auto': { const sc=scaled(A,c,op); let n=0; for(let i=0;i<sc.count;i++) n+=roll(S,sc.d)+sc.plus; if(!X.evo&&c.school==='evo'&&has(A,'evo')){ X.evo=1; n+=mod(A,'int'); } emit(S,{t:'auto',w,count:sc.count,name:c.name}); yield* hurt(S,t,n,op.type,c.name); break; }
      case 'save': { const e=save(S,t,op.stat,op.dc||DCof(A),0,0,{name:c&&c.name}), ok=e.ok; e.fx=fxOf(op.fail); if(op.d){ const sc=scaled(A,c,op); let n=roll(S,sc.d)+(op.d2?roll(S,op.d2):0)+sc.plus; if(!X.evo&&c.school==='evo'&&has(A,'evo')){ X.evo=1; n+=mod(A,'int'); }
          if(ok) n=op.half?n>>1:0; e.dmg=n; if(n) yield* hurt(S,t,n,op.type,c.name); }
        if(!ok&&op.fail&&S.over===null) yield* runOps(S,w,c,op.fail,X); break; }
      case 'st': addSt(S,op.who==='self'?w:t,op.id,w,op.dc); break;
      case 'conc': { if(A.conc) endConc(S,w); const on=op.who==='self'?w:t; addSt(S,on,op.id,w); A.conc={id:op.id,on}; break; }
      case 'clear': for(const id of op.ids) rmSt(S,w,id); break;
      case 'row': { const q=op.who==='self'?w:t, P=S.p[q], to=op.to==='x'?(P.row==='f'?'b':'f'):op.to; if(P.row!==to){ P.row=to; emit(S,{t:'row',w:q,row:to,forced:q!==w}); } break; }
      case 'heal': heal(S,w,roll(S,op.d)+(op.plus||0)+(op.lvl?A.lvl:0)); break;
      case 'gain': if(op.a) A.a+=op.a; if(op.slots) A.slots=Math.min(slotMax(A),A.slots+op.slots); emit(S,{t:'gain',w,a:op.a,slots:op.slots}); break;
    } } }
// ---------- פעולה של שחקן ----------
function* act(S,ac){ const w=S.turn, P=S.p[w];
  if(ac.k==='m'){ P.m=0; P.row=P.row==='f'?'b':'f'; emit(S,{t:'row',w,row:P.row}); return; }
  const def=defOf(P,ac); for(const c of def.cost) P[c]--;
  if(def.once) P.used[def.id]=1; if(def.perTurn) P.tused[def.id]=1;
  if(ac.k==='c'){ payCard(S,w,ac.id); emit(S,{t:'play',w,id:ac.id}); } else { if(S.stat) S.stat.use(w,ac.id); emit(S,{t:'use',w,id:ac.id}); }
  // X.i, X.of: התקפה i מתוך of, כולל Extra Attack
  const main=countAtk(P,def), X={ i:0, of:0 }; if(main) X.of=main+extraN(S,w,def);
  yield* runOps(S,w,def,def.ops,X); if(S.over!==null) return;
  const n=extraN(S,w,def); if(!main) X.of=n;
  for(let i=0;i<n&&S.over===null;i++) yield* runOps(S,w,null,[{op:'strike',reach:def.charge||has(P,'reach')}],X); }
const countAtk=(P,def)=>{ let n=0; for(const o of def.ops) if(o.op==='strike') n+=o.count||1; else if(o.op==='atk') n+=scaled(P,def,o).count; return n&&has(P,'oneAttack')&&!def.ops.some(o=>o.summon)?1:n; };
// Extra Attack: כמה מכות Longsword נוספות מגיעות אחרי התקפה ב-Action
function extraN(S,w,def){ const P=S.p[w]; if(!def.attack||!def.cost.includes('a')||has(P,'oneAttack')||(def.charge&&!has(P,'chargeExtra'))) return 0;
  return def.charge||has(P,'reach')||(P.row==='f'&&S.p[foe(w)].row==='f')?sum(P,'extra'):0; }
// ---------- תור ----------
function draw(S,w,n=1){ const P=S.p[w]; for(let i=0;i<n;i++){ if(!P.deck.length){ if(!P.disc.length) return; P.deck=shuffle(S,P.disc); P.disc=[]; emit(S,{t:'reshuffle',w}); } if(P.hand.length>=10) return; const id=P.deck.pop(); P.hand.push(id); if(S.stat) S.stat.draw(w,id); emit(S,{t:'draw',w,id}); } }
function* tick(S,w,at){ const P=S.p[w];
  for(const s of P.st.slice()){ const tk=statuses[s.id].tick; if(!tk||tk.at!==at||S.over!==null) continue; if(s.row&&s.row!==P.row) continue;
    const src=S.p[s.src], d=tk.d.slice(); let n=roll(S,d); emit(S,{t:'tick',w,id:s.id}); if(tk.save){ const e=save(S,w,tk.save,DCof(src),0,0,{name:statuses[s.id].name}); if(e.ok) n=tk.half?n>>1:0; e.dmg=n; } yield* hurt(S,w,n,tk.type,statuses[s.id].name); }
  for(const s of S.p[foe(w)].st.slice()){ const tk=statuses[s.id].foeTick; if(!tk||tk.at!==at||S.over!==null) continue; let n=roll(S,tk.d); emit(S,{t:'tick',w,id:s.id}); const e=save(S,w,tk.save,DCof(S.p[foe(w)]),0,0,{name:statuses[s.id].name}); if(e.ok) n=tk.half?n>>1:0; e.dmg=n; yield* hurt(S,w,n,tk.type,statuses[s.id].name); } }
function* begin(S){ const w=S.turn, P=S.p[w], K=classes[P.cls]; S.n++; if(w===S.first) S.round++;
  emit(S,{t:'turn',w});
  P.a=P.b=P.m=P.r=1; P.tused={}; S.dec=[0,0];
  P.st=P.st.filter(s=>{ if(statuses[s.id].at==='start'){ emit(S,{t:'unst',w,id:s.id}); return false; } return true; });
  if(P.started&&P.lvl<MAXLVL){ P.lvl++; let up=K.hpUp, sl=0; const nf=K.features.filter(f=>f.lvl===P.lvl); for(const f of nf){ up+=f.hp||0; sl+=f.slots||0; } P.max+=up; P.hp+=up; if(K.slots) P.slots=Math.min(slotMax(P),P.slots+sl); emit(S,{t:'level',w,lvl:P.lvl,up,sl,hp:P.hp,max:P.max,slots:P.slots,f:nf.map(f=>f.id)}); }
  P.started=1; const R=DC.rules;
  if(R.pick>1){ const o=[]; for(let i=0;i<R.pick;i++){ if(!P.deck.length&&P.disc.length){ P.deck=shuffle(S,P.disc); P.disc=[]; } if(P.deck.length) o.push(P.deck.pop()); }
    if(o.length){ const id=o.length>1?yield { k:'pick', w, opts:o }:o[0]; for(const x of o) if(x!==id) P.deck.unshift(x); P.deck.push(id); draw(S,w); } }
  else draw(S,w,R.draw);
  if(P.st.some(s=>statuses[s.id].stand)){ P.m=0; for(const s of P.st.slice()) if(statuses[s.id].stand) rmSt(S,w,s.id); }
  yield* tick(S,w,'start'); }
function* finish(S){ const w=S.turn, P=S.p[w];
  for(const s of P.st.slice()){ const o=statuses[s.id].endOps; if(o&&S.over===null) { emit(S,{t:'tick',w,id:s.id}); yield* runOps(S,w,{name:statuses[s.id].name},o,{}); } }
  yield* tick(S,w,'end'); if(S.over!==null) return;
  for(const s of P.st.slice()){ const d=statuses[s.id]; const sv=d.endSave||d.endCheck; if(sv){ if(save(S,w,sv,s.dc||DCof(S.p[s.src]),0,!!d.endCheck,{name:d.name,free:1}).ok) rmSt(S,w,s.id); } else if(d.at==='end') rmSt(S,w,s.id); else if(d.n&&--s.n<=0) rmSt(S,w,s.id); }
  S.turn=foe(w); }
// ---------- משחק חדש ----------
function create(o){ const S={ rng:o.seed|0, n:0, round:0, turn:o.first, first:o.first, over:null, dec:[0,0], ev:o.log?[]:null, stat:o.stat||null, p:[] };
  o.cls.forEach((id,w)=>{ const K=classes[id]; S.p.push({ cls:id, lvl:1, hp:K.hp+(w===o.first?0:DC.rules.secondHp), max:K.hp+(w===o.first?0:DC.rules.secondHp), row:K.row, deck:shuffle(S,DC.decks[id].slice()), hand:[], disc:[], a:1,b:1,m:1,r:1, slots:K.slots?K.slots.start:0, used:{}, tused:{}, st:[], conc:null, started:0 }); });
  for(const w of [0,1]) deal(S,S.p[w],w===o.first?DC.rules.handFirst:DC.rules.handSecond);
  return S; }
// יד פתיחה: מגרילים שוב עד שהיד עומדת בכללים, אז כל יד חוקית נשארת סבירה באותה מידה
const okHand=h=>{ const r=DC.rules.open; let lo=0,hi=0; for(const id of h){ const l=cards[id].level; if(l<=r.low) lo++; if(l>r.high) hi++; } return lo>=r.minLow&&hi<=r.maxHigh; };
function deal(S,P,n){ const keep=P.hand; for(let i=0;i<4000;i++){ shuffle(S,P.deck); const h=keep.concat(P.deck.slice(-n)); if(okHand(h)){ P.hand=h; P.deck.length-=n; return true; } } return false; }
function mulligan(S,w,ids){ const P=S.p[w]; if(!ids.length) return; for(const id of ids) P.hand.splice(P.hand.indexOf(id),1); 
  // הקלפים שהוחזרו לא נשלפים שוב, אלא אם בלעדיהם אין יד חוקית
  if(deal(S,P,ids.length)) P.deck.push(...ids); else { P.deck.push(...ids); deal(S,P,ids.length); } shuffle(S,P.deck); }
function clone(S){ return { rng:S.rng,n:S.n,round:S.round,turn:S.turn,first:S.first,over:S.over,dec:S.dec.slice(),ev:null,stat:null,p:S.p.map(P=>({ cls:P.cls,lvl:P.lvl,hp:P.hp,max:P.max,row:P.row,deck:P.deck.slice(),hand:P.hand.slice(),disc:P.disc.slice(),a:P.a,b:P.b,m:P.m,r:P.r,slots:P.slots,used:{...P.used},tused:{...P.tused},st:P.st.map(s=>({...s})),conc:P.conc?{...P.conc}:null,started:P.started })) }; }
// open: לפחות minLow קלפים עד רמה low, ולכל היותר maxHigh קלפים מעל רמה high. draw/pick: שליפה בתור (pick=2: שולפים 2 ובוחרים אחד)
DC.rules={ handFirst:5, handSecond:6, secondHp:15, open:{ low:3, minLow:2, high:7, maxHigh:1 }, draw:1, pick:1 };
DC.engine={ create,mulligan,begin,act,finish,legal,blocked,moveBlocked,defOf,clone,scaled,strikeOp,features,sum,has,mod,prof,AC,atkBonus,DCof,saveBonus,slotMax,okHand,reactions,shuffle,rnd,die,avg,foe,MAXLVL };
})();
