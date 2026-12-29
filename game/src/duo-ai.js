// היריב הרגיל כצוות, 2 נגד 2. נטען אחרי data/duo.js ומחליף את normal, react ו-drive של DC.duo.ai.
// בכל צעד: לכל משבצת שאפשר להגיע אליה, כמה שווה מה שעושים משם, פחות כמה מסוכן להישאר (או לחזור) אחר כך.
// לא רואה את היד של היריבים, ואין בו קוד לקלף, למצב או למקצוע מסוים: הכול לפי מה שכתוב בנתונים
(function(){
const D=DC.duo, E=D.engine, B=D.ai, K=B.kit, { cards, classes, statuses, zones }=D, { dist, avg, has, sum, N }=E, value=B.value;
const low=m=>31-Math.clz32(m&-m), lasts=P=>(P.hp+P.tmp)*(1+(E.AC(P)-14)*.06);
// lasts = כמה דמות מחזיקה עוד: ה-HP שלה עכשיו, לפי ה-AC. חבר שמחזיק פחות ממני בבירור הוא "החלש", ושומרים עליו
// כמה שווה להוציא v על יריב t: לא יותר ממה שנשאר לו, יותר על מי שפצוע ועל מי שמסוכן, ותוספת כשיש סיכוי להפיל
const FALL=12;
function targets(S,w){ const M=E.matesOf(S,w), weak=M.find(i=>lasts(S.p[i])<lasts(S.p[w])*.85), F=E.foesOf(S,w), hurt=F.map(t=>best1(S,t,w)), top=Math.max(1,...hurt), W=[];
  F.forEach((t,k)=>{ const T=S.p[t], hp=T.hp+T.tmp, close=weak!==undefined&&!E.fixed(T)&&dist(T.pos,S.p[weak].pos)<=E.speed(T)+1; W[t]={ hp, w:.85+.35*(1-T.hp/T.max)+.3*hurt[k]/top+(close?.12:0), kill:FALL+2*T.lvl }; }); return { F, W, M, weak }; }
const gainOn=(q,v)=>v<=0?v:Math.min(v,q.hp)*q.w+q.kill*Math.max(0,Math.min(.85,v/q.hp*.8-.25));
// ההתקפה הבסיסית הטובה של i על t, כשהוא במקום שנוח לו
function best1(S,i,t){ const P=S.p[i]; let b=0; for(const a of classes[P.cls].actions) if(a.basic&&!a.pick&&a.lvl<=P.lvl){ const g={d:a.melee?1:2,cov:0,pos:P.pos,next:1}; b=Math.max(b,value(S,i,t,a,a.ops,g)+(a.attack?K.extra(P,S,i,t,g):0)); } return b; }
// כמה מצב של חיזוק שווה על i: ההפרש בנזק שהוא מוציא ושהוא סופג, לפי כמה תורות זה נמשך
const COUNTED=['adv','foeDis','hit','sharp','bless','ac','wdice','extra','str','dmg'];
function buff(S,i,id,conc){ const P=S.p[i], d=statuses[id]; if(P.st.some(s=>s.id===id)) return 0; if(d.deathWard) return d.worth*(1.25-P.hp/P.max); if(!d.grant&&!COUNTED.some(k=>d[k])) return d.worth;
  const F=E.foesOf(S,i), off=()=>Math.max(0,...F.map(t=>best1(S,i,t))), def=()=>F.reduce((s,t)=>s+best1(S,t,i),0)/Math.max(1,E.matesOf(S,i).length+1), st=P.st, o=off(), h=def(); P.st=[...st,{id,n:0,left:0,src:i,dc:0}]; let o2=off(); const h2=def(), sw=d.grant&&D.granted[d.grant];
  if(sw) o2+=Math.max(...F.map(t=>value(S,i,t,sw,sw.ops,{d:1,cov:0,pos:P.pos,next:1})))*.8; P.st=st; return ((o2-o)*.85+(h-h2)*.6)*(conc?2.4:Math.min(3,d.n||2))+(d.tmp||0)*.8; }
// ריפוי על i: מה שבאמת יתרפא, יותר כשהוא קרוב ליפול, פחות כשחלק מקלף חד פעמי מתבזבז
function cure(S,w,i,def,op){ const P=S.p[i], all=avg(op.d)+E.healPlus(S.p[w],def,op), got=Math.min(all,E.healRoom(P,op)); if(got<=0) return 0; const risk=E.foesOf(S,i).reduce((s,t)=>s+best1(S,t,i),0); return got*(P.hp<=risk*1.3?1.15:.7)+(P.hp<=risk?6:0)-(def.burn||def.once?(all-got)*.6:0); }
// פעולה על עצמי או על חבר
function aidWorth(S,w,i,def){ let v=0; for(const op of def.ops) v+=op.op==='heal'?cure(S,w,i,def,op):op.op==='st'||op.op==='conc'?buff(S,i,op.id,op.op==='conc'):0; return v; }
const raiseWorth=P=>10+P.max*D.rules.raise*.55+1.5*P.lvl;
// ---------- התור ----------
function plan(S,w){ const P=S.p[w], Q=targets(S,w), { F, W, M, weak }=Q; if(!F.length) return null; const mates=S.p.flatMap((R,i)=>i!==w&&R.side===P.side?[i]:[]), pals=mates.reduce((m,i)=>S.p[i].hp>0?m|1<<S.p[i].pos:m,0), foes=F.reduce((m,i)=>m|E.maskOf(S.p[i]),0), occ=S.wall|F.reduce((m,i)=>E.air(S.p[i])?m:m|E.maskOf(S.p[i]),0), stop=~S.p.reduce((m,R,i)=>i===w||!E.holds(R)?m:m|E.maskOf(R),0);
  const U=K.usable(S,w).map(({a,d})=>({ a, d, price:(d.s?K.slotCost(P,d):0)+(d.conc&&P.conc?Math.max(...F.map(t=>K.concNow(S,P,S.p[t])))+3:0) }));
  const down=mates.find(i=>S.p[i].hp<=0&&!S.p[i].raised), left=E.moveBlocked(S,w)?0:E.left(P), alone=!M.length;
  // ---------- סכנה ----------
  const TH=F.map(t=>K.threats(S,w,t)), frail=M.length>0&&lasts(P)<lasts(S.p[M[0]])*.85, fear=(alone?.75:frail?.8:.5)*(P.hp<P.max*.35?1.25:1), ward=P.hand.some(id=>cards[id].react&&cards[id].react.on==='guard'&&cards[id].level<=P.lvl), rm={};
  const risk=p=>{ if(rm[p]!==undefined) return rm[p]; let r=0; for(const th of TH) r+=th(p); if(S.zones.length) r+=K.inZone(S,p,w); for(const t of F) r+=K.aura(S,p,w,t); let v=r*fear+(r>=P.hp+P.tmp?FALL*.8:0);
    // לשמור על החלש: לעמוד ליד מי שיכול להגיע אליו, או צמוד אליו עם קלף ששומר עליו
    if(weak!==undefined){ const m=S.p[weak].pos; for(const t of F){ const T=S.p[t]; if(!E.fixed(T)&&dist(T.pos,m)<=E.speed(T)+1&&dist(p,T.pos)===1) v-=1.5; } if(ward&&dist(p,m)===1) v-=2.5; }
    return rm[p]=v; };
  const guards=F.filter(t=>S.p[t].r&&!E.fixed(S.p[t])&&!has(S.p[t],'noReact')), oaOf=(p,q)=>{ let c=0; for(const t of guards){ const f=S.p[t].pos; if(dist(p,f)===1&&dist(q,f)>1&&E.flank(S,w,t,p)<0) c+=E.oaCost(S,t,w)*.8; } return c; }, safe=has(P,'safe'), am={};
  // הסכנה בסוף התור אם נשארו עוד n משבצות אחרי מה שעושים ב-p
  const after=(p,n,free=safe)=>{ const k=(p*8+n)*2+(free?1:0); if(am[k]!==undefined) return am[k]; let b=risk(p); if(n>0) for(let m=K.reach(S,p,n,occ)&stop&~(1<<p);m;m&=m-1){ const q=low(m), v=risk(q)+.3; if(v<b){ const c=v+(free?0:oaOf(p,q)); if(c<b) b=c; } } return am[k]=b; };
  // ---------- מה עושים ממשבצת p ----------
  const memo=new Map(), local=d=>d.ops.some(o=>o.op==='slip'||o.on&&o.on.some(x=>x.op==='pull'||x.op==='push')||o.fail&&o.fail.some(x=>x.op==='pull'||x.op==='push'));
  const hit=(u,t,p,near,adv)=>{ const d=u.d, T=S.p[t], q=E.spot(S,t,p), g={ d:dist(p,q), cov:E.soft(S,w,p,q), pos:p, near, adv }; if(d.melee&&E.air(T)||g.d>E.rangeOf(P,d)||g.cov===2&&!d.place) return -1; const go=()=>{ if(d.attack&&g.cov<2&&g.d<=1+sum(P,'reach')) return gainOn(W[t],value(S,w,t,d,d.ops,g)+K.extra(P,S,w,t,g)); return gainOn(W[t],value(S,w,t,d,d.ops,g)); }; if(u.local??=local(d)) return go();
    const k=u.a.id+'|'+t+'|'+Math.min(g.d,2)*12+(g.d<=1+sum(P,'reach')?6:0)+'|'+g.cov*4+(near?2:0)+(adv?1:0); let v=memo.get(k); if(v===undefined) memo.set(k,v=go()); return v; };
  // שטחים: אף פעם לא על חבר ולא עליי. placed = כל המקומות על הלוח, פעם אחת לכל קלף
  const placed=u=>u.places??=(()=>{ const d=u.d, z=d.pick==='zone'?zones[d.zone]:null, sh=z?z.shape:d.shape, seen={}, o=[]; for(let q=0;q<N;q++){ const a=E.anchor(sh,q); if(seen[a]) continue; seen[a]=1; const m=E.area(S,sh,a); if(!(m&foes)&&!(z&&z.enter)||!(z&&z.foes)&&m&pals) continue; o.push({to:a,m}); } return o; })();
  const blast=(u,p,cells)=>{ let v=0; for(const t of F) if(E.under(S.p[t],cells)){ const c=E.soft(S,w,p,E.spot(S,t,p)), k=u.a.id+'#'+t+c; let x=memo.get(k); if(x===undefined) memo.set(k,x=gainOn(W[t],value(S,w,t,u.d,u.d.ops,{d:2,cov:c?1:0,pos:p}))); v+=x; } return v; };
  const onZone=(u,p,to,m)=>{ const z=zones[u.d.zone], op=u.d.ops[0]; let v=0; for(const t of F){ const T=S.p[t]; if(op.op==='trap') v+=value(S,w,t,u.d,u.d.ops,{d:2,cov:0,pos:p},to)*W[t].w; else if(E.under(T,m)) v+=gainOn(W[t],(z.d?avg(z.d)*.75:0)+z.worth); } return v; };
  function spotOf(u,p){ const d=u.d; let b=0, to; if(d.pick==='zone'||E.isPlaced(d)){ const near=K.within(d.range,p)|1<<p, own=d.pick==='zone'&&zones[d.zone].foes; for(const s of placed(u)) if(s.m&near&&(own||!(s.m>>p&1))){ const v=d.pick==='zone'?onZone(u,p,s.to,s.m):blast(u,p,s.m); if(v>b){ b=v; to=s.to; } } }
    else { const L=d.shape==='ring'?[p]:K.around[p]; for(const q of L){ const m=E.burst(S,p,d,q); if(!(m&foes)||m&pals) continue; const v=blast(u,p,m); if(v>b){ b=v; to=q; } } } return { v:b, to }; }
  // הפעולה הטובה של u ממשבצת p: {v, a}
  function use(u,p,near,adv){ const d=u.d; let b=0, a=null; const take=(v,x)=>{ if(v>b){ b=v; a=x; } };
    if(d.lift){ if(down!==undefined&&dist(p,S.p[down].pos)===1&&E.cover(S,p,S.p[down].pos)<2) take(raiseWorth(S.p[down]),{t:down}); }
    else if(d.aid){ for(const i of [w,...M]) if(i===w||dist(p,S.p[i].pos)<=d.range&&E.cover(S,p,S.p[i].pos)<2) take((u.on??={})[i]??=aidWorth(S,w,i,d),{t:i}); }
    else if(d.pick==='zone'||d.pick==='blast'){ const s=spotOf(u,p); if(s.v>0) take(s.v,{to:s.to}); }
    else if(d.pick==='pillar'){ for(const s of E.fallSpots(S,p,d.fall)) if(s.cells&foes&&!(s.cells&pals)){ let v=0; for(const t of F) if(E.under(S.p[t],s.cells)) v+=gainOn(W[t],value(S,w,t,d,d.ops,{d:2,cov:0,pos:p},s.to)); take(v,{to:s.to}); } }
    else if(d.pick) return null;
    else if(d.range){ for(const t of F){ if(d.ops[0].id&&statuses[d.ops[0].id]?.palAdv){ if(E.beside(S,t,p)&&!S.p[t].st.some(s=>s.id===d.ops[0].id)) take(Math.max(...M.map(i=>S.p[i].hp>0&&E.between(S,i,t)<=E.speed(S.p[i])+1?best1(S,i,t)*.3+sum(S.p[i],'sneak')*2:0),0)*W[t].w,{t}); continue; } take(hit(u,t,p,near,adv),{t}); } }
    else { if(u.self===undefined){ let v=0; for(const op of d.ops){ if(op.op==='heal') v+=(op.all?E.cured(S,w,op):[w]).reduce((s,i)=>s+cure(S,w,i,d,op),0); else if((op.op==='st'||op.op==='conc')&&op.who==='self') v+=P.st.some(s=>s.id===op.id)?0:statuses[op.id].worth; else if(op.op==='gain') v+=op.b&&!op.a?Math.max(0,bonus()):value(S,w,F[0],d,[op],{d:2,cov:0,pos:p}); else v+=Math.max(...F.map(t=>value(S,w,t,d,[op],{d:2,cov:0,pos:p}))); } u.self=v; } take(u.self,{}); }
    // מה שלא התקפה בסיסית חייב להיות שווה את המחיר
    b-=u.price; if(b<=0||!d.basic&&b<=1) return null; return { v:b, a:{...u.a,...a}, u }; }
  // עוד Bonus Action שווה את הקלף הטוב שעוד אפשר לשחק בו
  function bonus(){ let b=0; P.b++; for(const id of P.hand){ const d=cards[id]; if(d.cost!=='b'||E.unpaid(S,w,d)) continue; const x=use({a:{k:'c',id},d,price:0},P.pos,E.near(S,w),0); if(x) b=Math.max(b,x.v); } P.b--; return b>4?b-3:0; }
  const nears=p=>F.some(t=>E.beside(S,t,p));
  // כל מה שאפשר לעשות מ-p: הפעולות הטובות, לפי כמה Action ו-Bonus Action נשארו. בסיסית אפשר פעמיים
  function pot(p,adv){ const n=nears(p), A=[], O=[]; let v=0, f=null; for(const u of U){ const c=u.d.cost; if(c.includes('m')) continue; const x=use(u,p,n,adv); if(!x) continue; if(c==='a'){ A.push(x); if(u.a.k==='x'&&!u.d.once&&!u.d.lift&&P.a>1) A.push(x); } else if(c==='b') O.push(x); else { v+=x.v; if(!f||x.v>f.v) f=x; } }
    A.sort((x,y)=>y.v-x.v); O.sort((x,y)=>y.v-x.v); for(let i=0;i<P.a&&i<A.length;i++) v+=A[i].v; if(P.b&&O.length) v+=O[0].v; return { v, a:A[0], b:P.b?O[0]:null, f }; }
  const pm={}, pots=(p,adv)=>pm[p*2+(adv?1:0)]??=pot(p,adv);
  // ---------- להתקרב ----------
  // כמה צעדים מכל משבצת עד מקום שתוקפים ממנו (או עד החבר שנפל)
  const field=goal=>{ const o=new Array(N).fill(12); let m=goal&~occ, k=0; for(let was=0;m!==was&&k<12;k++){ for(let x=m&~was;x;x&=x-1) o[low(x)]=k; was=m; m=K.grow(m,occ); } return o; };
  let from=0; const sight=K.sight(S); for(const t of F) for(const q of E.cellsOf(E.maskOf(S.p[t]))){ for(const a of classes[P.cls].actions) if(a.basic&&!a.pick&&a.lvl<=P.lvl&&!(a.melee&&E.air(S.p[t]))) from|=K.within(E.rangeOf(P,a),q)&(sight[0][q]|sight[1][q]); } const far=field(from), body=down===undefined?null:field(K.within(1,S.p[down].pos)&stop), late=S.round>12||P.wait||alone&&S.round>6;
  const drift=p=>{ const k=far[p]; let v=k?k*(late&&P.a?4:.4)+Math.max(0,k-2)*.6:0; if(body&&body[p]) v+=body[p]*2.5; return v; };
  // n = כמה משבצות כבר הלכו
  const score=(p,n,adv,free)=>{ const x=P.a||P.b?pots(p,adv):{v:0}; return x.v-after(p,Math.max(0,left-n),free)*(late&&!x.v?.3:1)-(x.v>0&&!body?0:drift(p)); };
  return { S, w, P, F, U, M, foes, pals, left, score, pots, use, risk, after, nears, down, body, drift }; }
// ---------- הבחירה ----------
function normal(S,w){ const X=plan(S,w); if(!X) return null; const { P, F, U, left, score, pots, pals }=X, hot=p=>S.zones.some(z=>z.cells>>p&1&&E.harms(S,z,w)&&!(z.hit>>w&1&&zones[z.id].enter)), stuck=S.zones.some(z=>z.cells>>P.pos&1&&!zones[z.id].enter&&E.harms(S,z,w));
  const adv=has(P,'adv'), here=score(P.pos,0,adv); let bv=here+.6, best=null; const go=(v,a)=>{ if(v>bv){ bv=v; best=a; } };
  // לא נכנסים לשטח מסוכן. מי שכבר בתוכו עובר בו רק כדי לצאת
  // אחרי תור שלם של המתנה (P.wait) מותר גם דרך שטח, והנזק הצפוי שלו כבר בתוך m.cost
  const ALL=left?E.moves(S,w):[], ML=P.wait?ALL:ALL.filter(m=>stuck?!hot(m.to):!S.zones.length||!E.moveZones(S,w,m).length); for(const m of ML) go(score(m.to,m.n,adv)-m.cost,{k:'m',to:m.to});
  for(const u of U){ const d=u.d, self=d.ops.filter(o=>o.op==='st'&&o.who==='self').map(o=>statuses[o.id]), sees=self.some(s=>s.adv)&&!adv&&P.a>0;
    // התקפה שהיא גם תזוזה
    if(d.pick==='charge'){ for(const s of E.spots(S,w,d)) if(!s.path.some(hot)){ const v=X.use({a:u.a,d:{...d,pick:0,range:1,melee:1,attack:has(P,'chargeExtra'),basic:1,ops:[d.ops[1]]},price:u.price},s.to,1,adv); if(v) go(v.v-X.after(s.to,0)-E.zonesAt(S,s.to).length*2,{...u.a,to:s.to,t:v.a.t}); } continue; }
    if((d.pick==='tele'||d.pick==='leap')&&d.shade){ for(const s of E.spots(S,w,d)) if(!hot(s.to)&&P.a) go(ambush(X,s.to,ML.length?left:0)-3,{...u.a,to:s.to}); continue; }
    if(d.pick==='tele'||d.pick==='leap'){ for(const s of E.spots(S,w,d)) if(!hot(s.to)) go(score(s.to,d.cost==='m'?9:0,adv)-(d.cost==='b'?pots(s.to,adv).b?.v||0:0)-u.price-1,{...u.a,to:s.to}); continue; }
    // להתחבא ואז לתקוף: ממשבצת מוסתרת, גם אם צריך קודם ללכת אליה
    if(d.hide&&sees){ if(E.hideAt(S,w,P.pos)) go(ambush(X,P.pos,left),u.a); else for(const m of ML.filter(m=>E.hideAt(S,w,m.to)).sort((x,y)=>x.n+x.cost-y.n-y.cost).slice(0,4)) go(ambush(X,m.to,left-m.n)-m.cost-.2,{k:'m',to:m.to}); continue; }
    if(sees&&!d.pick){ go(score(P.pos,0,1)+self.reduce((s,x)=>s+x.worth,0)-u.price-1,u.a); for(const m of ML) go(score(m.to,m.n,1)-m.cost-u.price-1+self.reduce((s,x)=>s+x.worth,0),u.a); }
    // לצאת בלי Opportunity Attack
    if(self.some(s=>s.safe)&&!has(P,'safe')&&left&&X.nears(P.pos)){ go(pots(P.pos,adv).v-X.after(P.pos,left,1)-1,u.a); } }
  if(best) return best;
  // נשארים כאן: קודם מה שחינם, אחר כך Bonus Action ואז Action
  const x=pots(P.pos,adv); if(x.f&&x.f.v>4) return x.f.a; if(x.b) return x.b.a; if(P.a&&x.a) return x.a.a; if(x.f&&x.f.v>1) return x.f.a;
  // שני צדדים שמחכים זה לזה מעבר לשטח שלא נגמר: מי שכבר חיכה תור מתקרב בכל זאת, כדי שהקרב ייגמר
  if(P.wait&&P.a){ let q=null, bd=X.drift(P.pos)-.01; for(const m of ALL){ const d=X.drift(m.to); if(d<bd||q&&d===bd&&m.cost<q.cost){ bd=d; q=m; } } if(q) return {k:'m',to:q.to}; }
  return null; }
// הכי טוב שיוצא אחרי שהתחבאתי ב-p ונשארו n משבצות: לזוז למקום שרואים ממנו ולתקוף עם Advantage
function ambush(X,p,n){ const { S }=X; let b=X.score(p,X.left-n,1); if(n>0) for(let m=K.reach(S,p,n,S.wall|X.foes)&~X.pals&~(1<<p);m;m&=m-1){ const q=low(m); if(E.unitAt(S,q)>=0) continue; const v=X.score(q,X.left-n+1,1)-.2; if(v>b) b=v; } return b-.8; }
// ---------- Reaction ----------
// לשמור על חבר: כשהמכה גדולה, או כשהוא עלול ליפול ממנה
function react(S,q){ if(q.on==='guard'){ const T=S.p[q.t]; return q.est>=6||T.hp+T.tmp<=q.est*2?q.opts[0]:null; } return B.react(S,q); }
const drive=(g,S)=>{ let r=g.next(); while(!r.done) r=g.next(react(S,r.value)); return r.value; };
D.ai={ ...B, normal, react, drive, plan, buff, targets };
// היריב הקשה עוד לא מכיר חבר (חלק 2)
delete D.ai.choose;
})();
