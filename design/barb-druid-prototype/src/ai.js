// יריב מחשב. לכל פעולה חוקית משחק קדימה כמה עתידים אפשריים ובוחר את הטוב בממוצע.
// לא רואה את היד של השני: בכל עתיד הקלפים הנסתרים מעורבבים מחדש. אין קוד לקלף מסוים.
(function(){
const E=DC.engine, { cards, classes, statuses, granted, zones }=DC, { avg, has, sum, mod, dist }=E;
const drive=(g,S)=>{ let r=g.next(); while(!r.done) r=g.next(react(S,r.value)); return r.value; };
const pHit=(b,ac,m)=>{ let p=Math.max(.05,Math.min(.95,(21+b-ac)/20)); return m>0?1-(1-p)*(1-p):m<0?p*p:p; };
// גאומטריה בין משבצת שלי ליריב: d מרחק, cov מחסה (0, 1 Half, 2 Total)
const geo=(S,pos,t)=>({ d:dist(pos,S.p[t].pos), cov:E.cover(S,pos,S.p[t].pos), pos });
// sly = מקצוע עם Sneak Attack. מולו ובשבילו מחשבים גם Advantage ו-Disadvantage של עצמך. בלי מקצוע כזה במשחק הכול כמו קודם
const acts=P=>E.actions(P);
const sly=P=>classes[P.cls].sly??=classes[P.cls].features.some(f=>f.mod&&f.mod.sneak);
const inZone=(S,p,w)=>{ let v=0; for(const z of S.zones) if(z.cells>>p&1&&!zones[z.id].enter&&!zones[z.id].step&&!zones[z.id].once&&E.harms(S,z,w)) v+=E.zoneHarm(z); return v; };
// שטחים שפוגעים בכל צעד (Spike Growth)
const stepMask=S=>{ let m=0; for(const z of S.zones) if(zones[z.id].step) m|=z.cells; return m; };
const stepDmg=(S,p)=>{ let v=0; for(const z of S.zones) if(zones[z.id].step&&z.cells>>p&1) v+=avg(zones[z.id].step.d); return v; };
// המסלול הזול מ-from אל אחת ממשבצות goal: כמה משבצות קוצים בו וכמה Move הוא עולה. spikes = משבצות הקוצים, slow = משבצות שעולות 2
function crossing(from,goal,occ,spikes,slow){ if(goal>>from&1) return {hits:0,mp:0}; const best=new Array(E.N).fill(1e9), info=[], done=[]; best[from]=0; info[from]={hits:0,mp:0};
  for(;;){ let p=-1; for(let q=0;q<E.N;q++) if(!done[q]&&best[q]<1e9&&(p<0||best[q]<best[p])) p=q; if(p<0) return null; if(goal>>p&1) return info[p]; done[p]=1;
    for(const q of E.STEP[p]){ if(occ>>q&1) continue; const mp=(slow>>q&1)?2:1, s=spikes>>q&1, c=best[p]+mp+s*2; if(c<best[q]){ best[q]=c; info[q]={hits:info[p].hits+s,mp:info[p].mp+mp}; } } } }
// כמה הריכוז של T שווה (מול A), וכמה סיכוי לשבור אותו: hits = כמה מקרי נזק, p = הסיכוי שכל אחד קורה, d = הנזק בכל אחד
function breakBonus(S,w,t,hits,p,d){ const T=S.p[t], A=S.p[w]; if(!T.conc||T.side===A.side||d<=0) return 0; const dc=Math.max(10,Math.floor(d/2)), q=Math.max(0,Math.min(1,(dc-E.saveBonus(T,'con')-1)/20)); return (1-Math.pow(1-p*q,hits))*concNow(S,T,A); }
// נזק צפוי בסוף התור של w מיריב שמחזיק מצב עם foeTick.r, אם יסיים במשבצת p
const aura=(S,p,w,t)=>{ let v=0; for(const s of S.p[t].st){ const k=statuses[s.id].foeTick; if(k&&k.r&&dist(p,S.p[t].pos)<=k.r) v+=avg(k.d)*(k.half?.75:.5); } return v; };
// g.next = התור הבא של w (לחישוב סכנה), g.adv = נניח שיהיה לו Advantage.
// כמה שווה הריכוז הנוכחי שלי: שטח רק אם היריב בתוכו או תפוס בו
const concNow=(S,A,T)=>{ const c=A.conc, z=c.zone&&zones[c.id]; if(!z) return statuses[c.id].worth; const on=S.zones.some(q=>q.id===c.id&&q.cells>>T.pos&1), held=T.st.filter(s=>s.zone===c.id).reduce((v,s)=>v+statuses[s.id].worth,0); return held+(on?(z.d?avg(z.d)*.75:0)+z.worth:z.worth*.35); };
// תוחלת של פעולה: נזק ו-worth, מהמשבצת g.pos על דמות t. to = משבצת שנבחרה לשטח
function value(S,w,t,def,ops,g,to){ const A=S.p[w], T=S.p[t]; let v=def&&def.conc&&ops===def.ops?-concCost(A):0;
  for(const o0 of ops){ const op=o0.op==='strike'?E.strikeOp(A):o0;
    switch(op.op){
      case 'atk': { const sc=E.scaled(A,def,op), melee=op.kind==='melee'; const odd=sly(A)||sly(T), adv=has(T,'foeAdv')||!odd&&!op.summon&&has(A,'seen')||odd&&!op.summon&&(g.adv||has(A,'adv'))||(melee&&(has(T,'meleeFoeAdv')||!op.summon&&has(A,'meleeAdv')))||(op.advMetal&&classes[T.cls].metal), dis=(!op.summon&&has(A,'dis'))||(g.opp&&has(A,'oppDis'))||odd&&has(T,'foeDis')||(op.by==='spell'&&has(T,'spellFoeDis'))||(!melee&&!op.summon&&g.d===1);
        const p=pHit(E.atkBonus(A,op.by,op.stat)+(op.hit||0),E.AC(T)+(g.cov&&!op.summon?DC.rules.cover:0),adv&&!dis?1:dis&&!adv?-1:0), n=o0.op==='strike'?(o0.chain?1+p+p*p+p*p*p:o0.count||1):sc.count; let d=sc.d?avg(sc.d)+sc.plus:0; if(sc.d&&op.by==='weapon') for(const s of A.st){ const x=statuses[s.id].wdice; if(x) d+=avg(x); }
        if(odd&&op.by==='weapon'&&!op.summon&&!dis&&(adv||melee&&g.d===1)&&(g.next||S.turn===w&&!A.tused.sneak)) v+=(1-(1-p)**n)*3.5*sum(A,'sneak');
        if(op.by==='weapon'&&!op.summon&&op.type!=='none'&&sum(A,'holy')&&(g.next||S.turn===w&&!A.tused.holy)) v+=(1-(1-p)**n)*4.5*sum(A,'holy');
        v+=n*p*(d*(op.drain?1.4:1)+(op.on?value(S,w,t,def,op.on,g):0))+breakBonus(S,w,t,n,p,d); if(melee&&!op.summon&&g.d===1) for(const s of T.st){ const th=statuses[s.id].thorns; if(th) v-=n*p*avg(th.d)*.8; } break; }
      case 'auto': { const sc=E.scaled(A,def,op); v+=sc.count*(avg(sc.d)+sc.plus)+breakBonus(S,w,t,sc.count,1,avg(sc.d)+sc.plus); break; }
      case 'save': { const p=Math.max(0,Math.min(1,((op.dc||E.DCof(A))-E.saveBonus(T,op.stat)-(op.stat==='dex'&&g.cov&&!op.summon?DC.rules.cover:0)-1)/20)); if(op.d){ const sc=E.scaled(A,def,op), d=avg(sc.d)+(op.d2?avg(op.d2):0)+sc.plus; v+=d*(op.half&&op.stat==='dex'&&has(T,'evasion')?p/2:p+(op.half?(1-p)/2:0))+breakBonus(S,w,t,1,op.half?1:p,d*(op.half?p+(1-p)/2:1)); } if(op.fail) v+=p*value(S,w,t,def,op.fail,g); break; }
      case 'st': case 'conc': { const on=S.p[op.who==='self'?w:t]; if(!on.st.some(s=>s.id===op.id)&&!(on.form&&statuses[op.id].acMin)) v+=statuses[op.id].acMin?Math.max(0,statuses[op.id].acMin-E.AC(on))*4:statuses[op.id].worth||0; break; }
      case 'shape': v+=A.form?0:shapeGain(S,w,t,op.id,g); break;
      case 'unshape': break;
      case 'pounce': v+=sum(A,'pounce')?2:0; break;
      case 'movezone': { const z=zones[op.id], m=E.area(S,z.shape,to), now=S.zones.find(q=>q.id===op.id&&q.src===w); if(now&&now.cells>>T.pos&1&&!(m>>g.pos&1)) v+=0.5; if(m>>T.pos&1) v+=avg(z.d)*.75+(now&&now.cells>>T.pos&1?0:2); if(m>>g.pos&1) v-=avg(z.d); break; }
      case 'zone': { const z=zones[op.id], m=E.area(S,z.shape,to), hit=m>>T.pos&1, me=m>>g.pos&1;
        // Spike Growth: נזק לכל משבצת. שווה הרבה כשהיריב צריך לעבור שם כדי לפעול
        if(z.step){ const spikes=m|stepMask(S), slow=E.slowMask(S)|m, occ=S.wall|1<<g.pos, see=sight(S), vis=see[0][g.pos]|see[1][g.pos];
          let goal=0; for(const a of acts(T)) if(a.basic&&!a.pick&&a.lvl<=T.lvl) goal|=within(E.rangeOf(T,a),g.pos)&vis; goal&=~occ; const c=crossing(T.pos,goal,occ,spikes,slow), mv=Math.max(1,E.baseSpeed(T));
          const d=avg(z.step.d); if(!c) v+=14; else { v+=c.hits*d*(DC.rules.spikeHit??1.6)+Math.max(0,Math.ceil(c.mp/mv)-1)*7; }
          // היריב שבא מקרוב ימשיך לעבור בשטח גם בתורות הבאים
          if(acts(T).every(a=>!a.basic||a.pick||a.lvl>T.lvl||a.melee||E.rangeOf(T,a)<3)) v+=d*(DC.rules.spikeStay??1.5);
          // דחיפה או משיכה ביד: משבצות קוצים ליד היריב שוות יותר
          let around=0; for(const q of E.STEP[T.pos]) if(m>>q&1) around++; let best=0; for(const id of A.hand){ const o=(cards[id].ops||[]).find(o=>(o.fail||o.on||[]).some(x=>x.op==='push'||x.op==='pull')); if(!o||E.rangeOf(A,cards[id])<g.d) continue; const x=(o.fail||o.on).find(x=>x.op==='push'||x.op==='pull'), old=A.pos; A.pos=g.pos; const path=E.shovePath(S,w,t,x.n,x.op==='pull'); A.pos=old; let n=0; for(const q of path) if(m>>q&1) n++; if(n>best) best=n; } v+=best*d*.8+around*d*.3;
          if(g.d===1) v+=around*d*.35; v+=z.worth*.2-(me?2:0); break; }
        if(z.once){ const p=Math.max(0,Math.min(1,(E.DCof(A)-E.saveBonus(T,z.castSave)-1)/20)); v+=hit?p*(statuses[z.st].worth+2):0; break; } v+=(hit?(z.d?avg(z.d)*.75:0)+z.worth:z.worth*.35)-(me?E.zoneHarm(op):0); break; }
      // שטח שעוצר תזוזה: שווה כשהוא בדרך של היריב, או כשאפשר לדחוף אותו לשם
      case 'trap': { const z=zones[op.id], m=E.area(S,z.shape,to); let k=0; for(const q of E.STEP[T.pos]) if(m>>q&1) k++; if(S.zones.some(z=>z.id===op.id&&z.src===w)) break;
        // שטח שפוגע גם בסיום תור: היריב שבתוכו נפגע מיד, ואחר כך חייב לצאת או להיפגע שוב
        v+=z.enter?z.worth*k/2:z.worth*k/4+(m>>T.pos&1?value(S,w,t,def,[{op:'save',stat:z.save,d:z.d,half:1}],g)+z.worth/2+avg(z.d)*.3:0)-(!z.foes&&m>>g.pos&1?E.zoneHarm(op):0); break; }
      case 'topple': { const s=E.fallSpots(S,g.pos,def.fall).find(s=>(to===undefined||s.to===to)&&s.cells>>T.pos&1); if(s) v+=value(S,w,t,def,op.on,g); break; }
      case 'discard': if(T.hand.length) v+=3.5; break;
      case 'slip': v+=slipGain(S,w,t,op.n,g); break;
      case 'heal': if(op.cap){ v+=healWorth(A,T,def,op); break; } v+=Math.min(A.max-A.hp,avg(op.d)+(op.plus||0)+(op.lvl?A.lvl:0))*.8; break;
      case 'push': case 'pull': { const spiky=stepMask(S); if(g.pos!==A.pos&&!spiky) break; const old=A.pos; A.pos=g.pos; const path=E.shovePath(S,w,t,op.n,op.op==='pull'); A.pos=old; let z=0,st=0; for(const q of path){ z=Math.max(z,inZone(S,q,t)); st+=stepDmg(S,q); } v+=z*.8+st+breakBonus(S,w,t,st?1:0,1,st)+(path.length?1.5:0); break; }
      case 'gain': v+=op.a?12:op.b?bonusLeft(S,w,t,g):Math.min(op.slots,E.slotMax(A)-A.slots)*6; break;
    } } return v; }
// ריפוי עם תקרה: שווה את מה שבאמת יתרפא. פחות כשחלק מהקלף מתבזבז (הוא יוצא מהמשחק) או כשהיריב כמעט נופל, יותר כשנשאר מעט HP
function healWorth(A,T,def,op){ const all=avg(op.d)+E.healPlus(A,def,op), got=Math.min(all,E.healRoom(A,op)); if(got<=0) return 0; const low=A.hp<8+2*A.lvl?1.1:.8, v=got*(T.hp<=10+A.lvl?low*.4:low); return def&&(def.burn||def.once)?v-(all-got)*.5:v; }
// כמה שווה עוד Bonus Action עכשיו: הקלף הכי טוב ביד
function bonusLeft(S,w,t,g){ const P=S.p[w]; let b=0; P.b++; for(const id of P.hand){ const d=cards[id]; if(d.cost!=='b'||E.unpaid(S,w,d)||d.pick||d.range&&E.aim(S,w,d,t)) continue; b=Math.max(b,value(S,w,t,d,d.ops,g)); } P.b--; return b>3?b-2:0; }
const concCost=A=>!A.conc?0:(A.conc.zone?zones[A.conc.id].worth*.5:statuses[A.conc.id].worth*.8);
// ---------- Reaction ----------
const pickBest=(S,q)=>{ const l=S.p[q.w].lvl, v=id=>{ const c=cards[id].level; return c<=l?100+c:50-c; }; return q.opts.reduce((a,b)=>v(b)>v(a)?b:a); };
// נחיתה שפוגעת במי שצמוד (op near)
function nearV(S,w,d,to){ const o=(d.ops||[]).find(o=>o.op==='near'), f=o?E.foe(S,w):-1; return f>=0&&dist(to,S.p[f].pos)===1?value(S,w,f,d,o.ops,{d:1,cov:0,pos:to}):0; }
function react(S,q){ if(q.k==='pick') return pickBest(S,q); if(q.k==='step') return stepBest(S,q);
  // Opportunity Attack עולה את ה-Reaction. מוותרים רק כשהנזק הצפוי קטן ויש קלף תגובה טוב
  if(q.k==='opp'){ const o=E.oppOf(S.p[q.w]); return value(S,q.w,q.by,o.def,[o.op],{...geo(S,S.p[q.w].pos,q.by),opp:1})>=4; }
  if(q.on==='hit') return q.est>=5||S.p[q.w].slots>2?q.opts[0]:null;
  const P=S.p[q.w]; if(q.n<7&&q.n<P.hp) return null; let best=null,bv=0; const dead=q.n>=P.hp&&!has(P,'deathWard'), f=E.foe(S,q.w);
  for(const id of q.opts){ const r=cards[id].react; let v=0; if(r.reduce) v=r.reduce.half?q.n/2+(q.n>>1<P.hp&&dead?100:0):Math.min(q.n,avg(r.reduce.d)+(r.reduce.lvl?P.lvl:0))+(dead?100:0); if(r.after) v+=dead?0:value(S,q.w,f,cards[id],r.after,geo(S,P.pos,f)); if(v>bv){ bv=v; best=id; } } return best; }
// ---------- הערכת מיקום ----------
// קבוצות של משבצות הן מסכות ביטים. לכל סידור עמודים: מאיפה רואים כל משבצת בלי מחסה (0), ועם Half Cover (1)
const N=E.N, WITHIN=[0,1,2,3,4,5].map(r=>[...Array(N)].map((_,p)=>{ let m=0; for(let q=0;q<N;q++) if(q!==p&&dist(p,q)<=r) m|=1<<q; return m; })), SIGHT={};
const sight=S=>SIGHT[S.wall]??=[0,1].map(c=>[...Array(N)].map((_,p)=>{ let m=0; for(let q=0;q<N;q++) if(q!==p&&!(S.wall>>q&1)&&E.cover(S,q,p)===c) m|=1<<q; return m; }));
// צעד אחד של Move, בלי אלכסון
const STEP=E.STEP.map(l=>l.reduce((m,q)=>m|1<<q,0));
const grow=(m,occ)=>{ let o=m; for(let b=m;b;b&=b-1) o|=STEP[31-Math.clz32(b&-b)]; return o&~occ|m; };
// mask: p היא כבר קבוצה של משבצות
const reach=(S,p,n,occ,mask)=>{ let m=mask?p:1<<p; while(n-->0) m=grow(m,occ); return m; };
const within=(r,p)=>WITHIN[r>5?5:r][p];
// כמה w יכול להוציא מהמשבצת g: הפעולה הטובה ב-Action ועוד הטובה ב-Bonus Action
function potential(S,w,t,list,g){ const P=S.p[w]; let a=0,b=0;
  for(const d of list){ if(d.pick==='pillar'){ a=Math.max(a,value(S,w,t,d,d.ops,g)); continue; } if(d.pick||!d.range||g.d>E.rangeOf(P,d)||g.cov===2&&!d.place) continue; let v=value(S,w,t,d,d.ops,g); if(d.attack&&g.cov<2&&g.d<=1+sum(P,'reach')) v+=extra(P,S,w,t,g); if(d.s) v-=slotCost(P,d); if(d.cost==='b') b=Math.max(b,v); else a=Math.max(a,v); } return a+b; }
// מקצוע עם keep (Stamina): כמה קלפים חזקים ביד יישארו בלי משאב, אחרי מה שעוד יתקבל עד שהם ייפתחו. n = כמה פנויים
const STRONG=8;
function short(P,n,than=0){ const K=classes[P.cls]; if(!K.slots||!K.slots.keep) return 0; let need=0, top=P.lvl; for(const id of P.hand){ const c=cards[id]; if(c.s&&c.level>=STRONG&&c.level>than){ need++; if(c.level>top) top=c.level; } } if(!need) return 0;
  for(const f of K.features) if(f.slots&&f.lvl>P.lvl&&f.lvl<=top) n+=f.slots; return Math.max(0,need-n); }
const slotCost=(P,d)=>Math.max(0,3-P.slots)*2+(short(P,P.slots-1,d.level)>short(P,P.slots,d.level)?KEEP:0);
const KEEP=14;
const extra=(P,S,w,t,g)=>{ const n=sum(P,'extra'); return n?n*value(S,w,t,null,[{op:'strike'}],g):0; };
// מפת הסכנה של w מול t. מחזיר פונקציה: כמה t יוציא ממני בתור הבא אם אעמוד ב-pos.
// מתחשב במשבצות ש-t באמת יכול להגיע אליהן, אז מחסה שווה רק כשהוא לא יכול פשוט לעקוף אותו. רק ההתקפות הבסיסיות שלו
const reachSlow=(S,p,n,occ)=>{ const slow=E.slowMask(S); if(!slow) return reach(S,p,n,occ); let cur=[1<<p]; let all=1<<p; for(let k=1;k<=n;k++){ const a=grow(cur[k-1],occ)&~slow, b=k>=2?grow(cur[k-2],occ)&slow:0; cur[k]=a|b|cur[k-1]; all|=cur[k]; } return all; };
function threats(S,w,t){ const F=S.p[t], see=sight(S), R=reachSlow(S,F.pos,has(F,'noMove')?0:Math.max(0,E.baseSpeed(F)+sum(F,'speed')-sum(F,'stand')),S.wall), here=1<<F.pos, L=[], memo={}, hid=classes[F.cls].actions.some(a=>a.hide&&a.lvl<=F.lvl)&&!has(F,'dis'), half=has(F,'sneakHalf'), mv=hid&&(has(F,'noMove')?0:Math.max(0,E.baseSpeed(F)+sum(F,'speed')-sum(F,'stand'))), steps=hid&&[...Array(mv+1)].map((_,k)=>reach(S,F.pos,k,S.wall));
  for(const a of acts(F)) if(a.basic&&!a.pick&&a.lvl<=F.lvl){ const v=(d,cov,adv)=>value(S,t,w,a,a.ops,{d,cov,pos:F.pos,next:1,adv}); L.push(a.melee?{m:1,r:E.rangeOf(F,a),v:v(1,0)+extra(F,S,t,w,{d:1,cov:0,pos:F.pos})}:{r:E.rangeOf(F,a),v0:v(2,0),v1:v(2,1),va:v(1,0),...(hid?{h0:v(2,0,1),h1:v(2,1,1)}:{})}); if(a.melee&&hid) L.at(-1).h=v(1,0,1); }
  const spikes=stepMask(S), R0=spikes?reachSlow(S,F.pos,has(F,'noMove')?0:Math.max(0,E.baseSpeed(F)+sum(F,'speed')-sum(F,'stand')),S.wall|spikes):R;
  return pos=>{ if(memo[pos]!==undefined) return memo[pos]; let m=0; for(const a of L){ const I=within(a.r,pos), adj=WITHIN[1][pos], vis=see[0][pos]|see[1][pos];
      for(const [set,v] of a.m?[[I&vis,a.v]]:[[I&see[0][pos]&~adj,a.v0],[I&see[1][pos],a.v1],[I&adj,a.va]]) if(R&set) m=Math.max(m,here&set?v:v*(R0&set?.92:.7)); }
    // מי שיודע להתחבא: לאן הוא מגיע אחרי שעבר במשבצת מוסתרת ממני, ומשם תוקף עם Advantage
    if(hid){ const cover=~(see[0][pos]|(half?0:see[1][pos]))&~S.wall&~(1<<pos)&(1<<N)-1; let H=0; for(let k=0;k<=mv;k++) H|=reach(S,steps[k]&cover,mv-k,S.wall|1<<pos,1); for(const a of L){ const I=within(a.r,pos), adj=WITHIN[1][pos]; for(const [set,v] of a.m?[[I&(see[0][pos]|see[1][pos]),a.h]]:[[I&see[0][pos]&~adj,a.h0],[I&see[1][pos]&~adj,a.h1]]) if(H&set) m=Math.max(m,v*.92); } }
    return memo[pos]=m*.8; }; }
const danger=(S,w,t,pos)=>threats(S,w,t)(pos)+inZone(S,pos,w)+aura(S,pos,w,t);
// הערכת משבצת לתזוזה: מה יוצא ממנה עכשיו, כמה מסוכן להישאר שם או במקום שאפשר עוד לחזור אליו אחרי ההתקפה (פיצול Move),
// וכמה רחוק ממנה עד מקום שאפשר לתקוף ממנו. כך עוקפים עמוד כשהיריב מסתתר
function scout(S,w,t,L){ const P=S.p[w], F=S.p[t], th=threats(S,w,t), act=P.a||P.b, left=E.moveBlocked(S,w)?0:E.left(P), occ=S.wall|1<<F.pos, oa=F.r&&!has(F,'noReact')&&!has(P,'safe')?E.oaCost(S,t,w):0, pm={}, am={}, odd=sly(P), spikes=stepMask(S), free=L.filter(d=>!E.roots(d)), fm=free.length<L.length?{}:pm;
  const au=S.p.some(Q=>Q.st.some(s=>statuses[s.id].foeTick?.r)), dng=p=>th(p)+(S.zones.length?inZone(S,p,w):0)+(au?aura(S,p,w,t):0), of=(p,m,l)=>{ if(!act) return 0; const g=geo(S,p,t), k=odd||spikes?p:g.d*3+g.cov; g.after=after; return m[k]??=potential(S,w,t,l,g); }, pot=p=>of(p,pm,L);
  const after=(p,n)=>{ const k=p*8+n; if(am[k]!==undefined) return am[k]; let b=dng(p); if(n>0) for(let m=reach(S,p,n,occ)&~(1<<p);m;m&=m-1){ const q=31-Math.clz32(m&-m), v=dng(q)+.3+(oa&&dist(p,F.pos)===1&&dist(q,F.pos)>1?oa:0); if(v<b) b=v; } return am[k]=b; };
  // משבצות שמהן התקפה בסיסית מגיעה ליריב
  const see=sight(S), vis=see[0][F.pos]|see[1][F.pos]; let from=0; for(const a of acts(P)) if(a.basic&&!a.pick&&a.lvl<=P.lvl) from|=within(E.rangeOf(P,a),F.pos)&vis; from&=~S.wall;
  const gap=p=>{ if(spikes){ const c=crossing(p,from,occ,spikes,E.slowMask(S)); return c?Math.min(8,c.mp+c.hits*2):8; } let m=1<<p, k=0; while(!(m&from)&&k<8){ m=grow(m,occ); k++; } return k; };
  // n = כמה משבצות הדרך לשם לוקחת. שתי תוכניות: לתקוף ולהמשיך לזוז, או לחש גדול שמסיים את ה-Move
  return { pot, dng, after, score(p,n){ const v=of(p,fm,free), k=from>>p&1?0:gap(p), a=v-(v>0?after(p,Math.max(0,left-n)):dng(p)); return (fm===pm?a:Math.max(a,pot(p)-dng(p)))-(k?Math.max(0,k-2)*.8+k*.15:0); } }; }
// תזוזה חינם אחרי התקפה. slipGain: כמה סכנה היא חוסכת מהמשבצת g.pos, מול מה שה-Move שנשאר נותן בלעדיה. stepBest: לאן, או null להישאר
const shelter=(S,p,t)=>E.cover(S,p,S.p[t].pos)*.6;
function slipGain(S,w,t,n,g){ const A=S.p[w]; if(g.next||has(A,'noMove')) return 0; const af=g.after||scout(S,w,t,[]).after, l=E.moveBlocked(S,w)?0:E.left(A), f=p=>af(p,l)-shelter(S,p,t); let b=1e9; const now=f(g.pos);
  for(let m=reach(S,g.pos,n,S.wall|1<<S.p[t].pos)&~(1<<g.pos);m;m&=m-1) b=Math.min(b,f(31-Math.clz32(m&-m))+.3); return Math.max(0,now-b); }
function stepBest(S,q){ const { w, t }=q, P=S.p[w], sc=scout(S,w,t,usable(S,w).map(u=>u.d)), l=E.moveBlocked(S,w)?0:E.left(P), f=p=>sc.pot(p)-sc.after(p,l)+shelter(S,p,t); let b=null, bv=f(P.pos)+.3;
  for(const m of q.opts){ const v=f(m.to)-m.cost; if(v>bv){ bv=v; b=m.to; } } return b; }
// ---------- Wild Shape: כמה שווה להיות חיה עכשיו ----------
const CASTER={int:1,wis:1,cha:1};
// הלחש או ה-Cantrip הטוב ביותר שאפשר להטיל עכשיו ב-Action כאדם (כשהדמות לא בצורה)
function spellBest(S,w,t,g){ const P=S.p[w]; let b=0; const one=d=>{ if(!d.ops||d.cost!=='a'&&d.cost!=='am'||d.beast||d.shape) return; if(d.s&&(d.level>P.lvl||d.s>P.slots)) return; if(d.pick==='zone'){ let z=-1e9; for(const s of E.spots(S,w,d)) z=Math.max(z,value(S,w,t,d,d.ops,g,s.to)); b=Math.max(b,z-(d.s?slotCost(P,d):0)); return; } if(d.pick||d.range&&(g.d>E.rangeOf(P,d)||g.cov===2)) return; b=Math.max(b,value(S,w,t,d,d.ops,g)-(d.s?slotCost(P,d):0)); };
  for(const id of P.hand) one(cards[id]); for(const d of acts(P)) if(d.basic&&d.lvl<=P.lvl) one(d); for(const s of P.st){ const k=statuses[s.id].grant; if(k&&granted[k].cost==='a') one(granted[k]); } return b; }
// מה ההתקפה של החיה שווה בתור הזה: מלא אם אפשר להגיע, מעט אם לא
function formBest(S,w,t,id,g){ const A=S.p[w], f=DC.forms[id][sum(A,'big')?1:0], old=A.form, a=f.actions[0]; A.form={kind:id,hp:f.hp}; const v=value(S,w,t,a,a.ops,{d:1,cov:0,pos:A.pos}); A.form=old; return g.d<=1||g.d<=f.speed+1&&A.m?v:v*.25; }
function shapeGain(S,w,t,id,g){ const A=S.p[w], T=S.p[t], f=DC.forms[id][sum(A,'big')?1:0];
  // נזק שצפוי להגיע אלי בסבבים הקרובים: מההתקפות הבסיסיות, ולפחות לפי הרמה
  const inc=Math.max(threats(S,w,t)(A.pos),4+A.lvl*1.4), low=A.hp<A.max*.45, phys=!CASTER[classes[T.cls].main];
  const ac0=E.AC(A); A.form={kind:id,hp:f.hp}; const ac1=E.AC(A); A.form=null;
  const absorb=Math.min(f.hp,inc*2.2)*(low?1.3:1)+(phys?(DC.rules.formCut||0)*2.5:0)+(ac1-ac0)*inc*.12;
  const human=spellBest(S,w,t,g), beast=formBest(S,w,t,id,g);
  return absorb*(DC.rules.shapeAbsorb??.8)+(A.a?beast-human:(beast-human)*.5); }
// ---------- מדיניות מהירה: מה עושים בתוך העתידים המדומים ----------
function usable(S,w){ const P=S.p[w], o=[], seen={}; for(const id of P.hand) if(!seen[id]){ seen[id]=1; const d=cards[id]; if(!E.unpaid(S,w,d)) o.push({a:{k:'c',id},d}); }
  for(const d of acts(P)) if(d.lvl<=P.lvl&&!E.unpaid(S,w,d)) o.push({a:{k:'x',id:d.id},d}); for(const s of P.st){ const g=statuses[s.id].grant; if(g&&!E.unpaid(S,w,granted[g])) o.push({a:{k:'x',id:g},d:granted[g]}); } return o; }
// ---------- התחבאות, כיוון וניתוק ----------
// פעולה שנותנת לי Advantage או תזוזה חופשית שווה משהו רק בגלל מה שבא אחריה. לכן מנסים אותה על הלוח:
// כמה שווה התור הטוב ביותר אחריה, גם אם צריך קודם לזוז למשבצת מוסתרת, מול התור הטוב ביותר בלעדיה.
// מחזיר את הצעד הראשון, או null
function setup(S,w,t,U,ok,need=1){ const P=S.p[w], self=d=>(d.ops||[]).filter(o=>o.op==='st'&&o.who==='self').map(o=>o.id), adv=has(P,'adv');
  const D=U.filter(u=>P.a||!u.d.ops.some(o=>statuses[o.id]?.adv)).filter(u=>self(u.d).some(i=>statuses[i].adv&&!adv||statuses[i].safe&&!has(P,'safe')&&E.near(S,w))); if(!D.length) return null;
  const go=m=>!ok||ok.move(m), top=()=>{ const sc=scout(S,w,t,usable(S,w).map(u=>u.d)); let b=sc.score(P.pos,0); for(const m of E.moves(S,w)) if(go(m)) b=Math.max(b,sc.score(m.to,m.n)-m.cost); return b; };
  let best=top()+need, act=null; const k={ st:P.st, b:P.b, m:P.m, mu:P.mu, pos:P.pos, hand:P.hand }, back=()=>Object.assign(P,k);
  const test=(d,first,cost)=>{ const ids=self(d); P.st=[...P.st,...ids.map(id=>({ id, n:statuses[id].n||0, left:0, src:w, dc:0 }))]; if(d.cost[0]==='b') P.b--; if(d.cost.includes('m')) P.m=0; if(cards[d.id]) P.hand=P.hand.filter(x=>x!==d.id);
    const v=top()-cost+ids.reduce((s,i)=>s+statuses[i].worth,0); back(); if(v>best){ best=v; act=first; } };
  for(const {a,d} of D){ if(d.pick){ for(const s of E.spots(S,w,d)) if(!ok||ok.path([s.to])){ P.pos=s.to; test(d,{...a,to:s.to},inZone(S,s.to,w)+1); } continue; } if(!d.hide){ test(d,a,cards[d.id]?.level>5?3:0); continue; } if(E.hideAt(S,w,P.pos)){ test(d,a,0); continue; }
    if(!E.moveBlocked(S,w)) for(const m of E.moves(S,w).filter(m=>go(m)&&E.hideAt(S,w,m.to)).sort((x,y)=>x.n+x.cost-y.n-y.cost).slice(0,4)){ P.pos=m.to; P.mu+=m.n; test(d,{k:'m',to:m.to},m.cost); } }
  return act; }
// Rage: רק כשתקפתי בתור הזה או שיש מאיפה לתקוף בו. אחרת הוא נגמר בסוף התור והשימוש אבד
function rageOk(S,w,t){ const P=S.p[w], T=S.p[t].pos; if(P.tused.atk) return true; if(!P.a) return false; const see=sight(S), vis=see[0][T]|see[1][T]; let from=0; for(const a of acts(P)) if(a.basic&&a.attack&&a.lvl<=P.lvl) from|=within(E.rangeOf(P,a),T)&vis; if(from>>P.pos&1) return true; return !E.moveBlocked(S,w)&&E.moves(S,w).some(m=>from>>m.to&1); }
// Reckless Attack: כמה נזק ה-Advantage מוסיף להתקפה הטובה ביד, מול כמה הוא מוסיף ליריב בתור הבא
function reckGain(S,w,t,U,g){ const P=S.p[w], T=S.p[t], F=E.actions(T).filter(x=>x.basic&&!x.pick&&x.lvl<=T.lvl), th=()=>{ let m=0; for(const a of F) if(E.rangeOf(T,a)+E.baseSpeed(T)>=g.d){ const v=value(S,t,w,a,a.ops,{d:a.melee?1:2,cov:0,pos:T.pos,next:1})+(a.melee?extra(T,S,t,w,{d:1,cov:0,pos:T.pos}):0); if(v>m) m=v; } return m; }, R={id:'reckless',n:0,left:0,src:w,dc:0}, L=U.filter(u=>u.d.cost[0]==='a'&&u.d.attack&&!E.aim(S,w,u.d,t)), st=P.st;
  const top=()=>{ let b=0,m=0; for(const {d} of L){ const v=value(S,w,t,d,d.ops,g)+extra(P,S,w,t,g); if(v>b){ b=v; m=d.melee; } } return [b,m]; };
  if(!L.length) return -1; const a=top(), th0=th(); P.st=[...st,R]; const b=top(), th1=th(); P.st=st; if(!b[1]) return -1;
  const s=statuses.reckless, phys=s.open&&F.some(x=>['slashing','piercing','bludgeoning'].includes((x.ops[0].op==='strike'?E.strikeOp(T):x.ops[0]).type));
  const x={ hit:b[0]-a[0]+(sum(P,'frenzy')&&has(P,'rage')&&!P.tused.frenzy&&!DC.rules.frenzyFree?.85*3.5*(DC.rules.frenzyDice??2):0), top:b[0], risk:th1-th0, th:th1, cut:s.open&&has(P,'rage')&&phys?3.5:0, react:s.noReact&&P.r?P.hand.filter(i=>cards[i].react&&cards[i].level<=P.lvl).length?4.5+P.lvl*.6:0:0 };
  if(DC.ai) DC.ai.reckX=x; const W=DC.rules.reckW||[1,-1,-1,-1], kill=T.hp<=x.top*1.4, low=P.hp<=x.th*2;
  return x.hit*(kill?DC.rules.reckKill??2:1)-(x.risk+x.cut+x.react)*(DC.rules.reckFear??1)*(low&&!kill?1.3:1); }
// ok: סינון של פעולות ומשבצות, רק ליריב הרגיל. בלי סינון = המדיניות שבתוך העתידים של היריב הקשה
function quick(S,w,ok){ const P=S.p[w], t=E.foe(S,w); if(t<0) return null; const U=ok?usable(S,w).filter(u=>ok.use(u.d)):usable(S,w), g=geo(S,P.pos,t); let best=null, bv=1.5, root=false;
  if(sly(P)){ const a=setup(S,w,t,U,ok); if(a) return a; }
  const rk=U.find(u=>u.a.id==='reckless'); if(rk&&g.d<=1+sum(P,'reach')&&P.a&&(DC.rules.oldReck?g.d===1&&!has(P,'dis')&&(P.hp>=P.max*.35||S.p[t].hp<=30):reckGain(S,w,t,U,g)>(DC.rules.reckMin??0))) return rk.a;
  if(P.form&&P.a&&P.b){ const un=U.find(u=>u.a.id==='unshape'); if(un){ const f=P.form; P.form=null; const human=spellBest(S,w,t,g); P.form=f; const beast=formBest(S,w,t,f.kind,g); if(human>beast+f.hp*.45+(DC.rules.unshapeMin??6)) return un.a; } }
  const consider=(a,v,r)=>{ if(v>bv){ bv=v; best=a; root=r; } };
  let bestD=null; for(const {a,d} of U){ let v, to; if(d.ops[0].op==='unshape'||d.shape) continue;
    if(d.id==='rage'&&!(DC.rules.oldRage?(g.d<=E.left(P)+2||S.p[t].hp>0&&g.cov<2&&g.d<=3):rageOk(S,w,t))) continue;
    if(d.pick==='zone'){ let z=-1e9; for(const s of E.spots(S,w,d)){ if(ok&&s.cells>>P.pos&1&&!zones[d.zone].foes) continue; const x=value(S,w,t,d,d.ops,g,s.to); if(x>z){ z=x; to=s.to; } } v=z; }
    else if(d.pick==='charge'){ let z=-1e9; for(const s of E.spots(S,w,d)){ if(ok&&!ok.path(s.path)) continue; let x=value(S,w,t,d,[d.ops[1]],{d:1,cov:false,pos:P.pos})-inZone(S,s.to,w); for(const q of s.path) x-=inZone(S,q,w)*.5; if(x>z){ z=x; to=s.to; } } if(to===undefined) continue; v=z; }
    else if(d.pick==='pillar'){ v=0; for(const s of E.spots(S,w,d)){ const x=value(S,w,t,d,d.ops,g,s.to); if(x>v){ v=x; to=s.to; } } }
    else if(d.pick) continue;
    else if(d.range){ if(E.aim(S,w,d,t)) continue; v=value(S,w,t,d,d.ops,g); if(d.attack&&g.cov<2&&g.d<=1+sum(P,'reach')) v+=extra(P,S,w,t,g); }
    else { v=value(S,w,t,d,d.ops,g); if(d.cost===''&&!d.once&&!d.ops.some(o=>o.sneak)) v=0; }
    if(d.s) v-=slotCost(P,d); if(v<=1) continue; if(d.cost==='b') v+=100; if(d.cost==='') v+=v>4?50:-50; v*=.85+E.rnd(S)*.3; if(v>bv) bestD=d; consider(to===undefined?a:{...a,to},v,E.roots(d)); }
  // Wild Shape: אחרי ה-Action אם יש לחש טוב, לפניו אם החיה שווה יותר
  if(!P.form&&!DC.rules.noShape){ const sh=U.filter(u=>u.d.shape); if(sh.length){ const castFirst=best&&P.a&&bestD&&bestD.cost==='a'&&bestD.s&&!bestD.beast;
      if(!castFirst){ let su=null, sv=DC.rules.shapeMin??8; for(const u of sh){ const x=shapeGain(S,w,t,u.d.shape,g); if(x>sv){ sv=x; su=u; } } if(su&&!(best&&bestD&&bestD.cost==='b'&&bv-100>sv)) return su.a; } } }
  // תזוזה: לפני ההתקפה אם מהמשבצת החדשה יוצא יותר, או אחריה אם נשאר מסוכן
  const hops=[]; for(const m of E.moves(S,w)) if(!ok||ok.move(m)) hops.push({a:{k:'m',to:m.to},to:m.to,c:m.cost,n:m.n}); for(const {a,d} of U) if((d.pick==='tele'||d.pick==='leap')&&!d.shade) for(const s of E.spots(S,w,d)) if(!ok||ok.path([s.to])) hops.push({a:{...a,to:s.to},to:s.to,c:inZone(S,s.to,w)+(d.s?3+slotCost(P,d):2)-(nearV(S,w,d,s.to)),n:d.cost==='m'?9:0});
  if(hops.length){ const sc=scout(S,w,t,U.map(u=>u.d)), here=sc.score(P.pos,0); let hb=null,hv=here+1.5; for(const h of hops){ const v=sc.score(h.to,h.n)-h.c+E.rnd(S)*.5; if(v>hv){ hv=v; hb=h; } }
    // אם יש התקפה טובה כבר עכשיו, קודם תוקפים וזזים אחר כך. לא לפני לחש שמסיים את ה-Move
    if(hb&&(!best||root||sc.pot(hb.to)>sc.pot(P.pos)+1.5)) return hb.a; }
  return best; }
// ---------- היריב הרגיל: quick, בלי טעויות מביכות ----------
// שווה להחליף ריכוז? לא באותו סוג של דבר חלש יותר, ורק כשמרוויחים בבירור. concCost כבר בתוך value, אז מחזירים אותו
function swapOk(S,w,t,d){ const A=S.p[w], T=S.p[t], now=concNow(S,A,T), id=d.ops.find(o=>o.op==='conc')?.id; if(id&&!A.conc.zone&&statuses[id].worth<=statuses[A.conc.id].worth) return false;
  const g=geo(S,A.pos,t), v=d.pick==='zone'?Math.max(-1e9,...E.spots(S,w,d).filter(s=>!(s.cells>>A.pos&1)).map(s=>value(S,w,t,d,d.ops,g,s.to))):value(S,w,t,d,d.ops,g); return v+concCost(A)>=now+3; }
function normal(S,w){ const P=S.p[w], t=E.foe(S,w); if(t<0) return null; const bad=z=>!zones[z.id].step&&!zones[z.id].once, hot=p=>S.zones.some(z=>bad(z)&&z.cells>>p&1&&E.harms(S,z,w)), inside=S.zones.some(z=>bad(z)&&z.cells>>P.pos&1&&!zones[z.id].enter&&E.harms(S,z,w));
  // לא נכנסים לשטח מסוכן, ולא מניחים אחד על עצמך. מי שכבר בתוכו יכול לעבור בו רק כדי לצאת
  const ok={ use:d=>!d.conc||!P.conc||swapOk(S,w,t,d), path:l=>!l.some(hot), move:m=>inside?!hot(m.to):!E.moveZones(S,w,m).filter(id=>!zones[id].step&&!zones[id].once).length };
  const a=quick(S,w,ok); if(a) return a;
  // לפני סיום התור: התקפה בסיסית פנויה, צעד בטוח שממנו יש כזאת, ויציאה משטח מסוכן
  const base=acts(P).filter(d=>d.basic&&!d.pick&&d.lvl<=P.lvl), hit=()=>{ const g=geo(S,P.pos,t); return base.filter(d=>!E.blocked(S,w,d)).map(d=>[d,value(S,w,t,d,d.ops,g)]).reduce((x,y)=>!x||y[1]>x[1]?y:x,null); };
  const h=hit(); if(h) return {k:'x',id:h[0].id}; const M=E.moves(S,w).filter(ok.move), pos=P.pos, best=(l,f)=>l.reduce((x,m)=>{ const v=f(m); return v>x[1]?[m,v]:x; },[null,-1e9])[0];
  if(P.a){ const m=best(M.filter(m=>!m.oa),m=>{ P.pos=m.to; const h=hit(); P.pos=pos; return h&&m.cost<P.hp?h[1]-m.n*.1-m.cost*.6:-1e9; }); if(m) return {k:'m',to:m.to}; }
  for(const d of acts(P)) if(d.basic&&d.pick==='charge'&&d.lvl<=P.lvl&&!E.blocked(S,w,d)){ const s=E.spots(S,w,d).find(s=>ok.path(s.path)); if(s) return {k:'x',id:d.id,to:s.to}; }
  if(inside&&M.length){ const th=threats(S,w,t), m=best(M,m=>-th(m.to)-m.cost); return {k:'m',to:m.to}; }
  // תור שלם בלי Action ובלי תזוזה, או משחק ארוך: לא ממשיכים לחכות מאחורי עמוד, מתקרבים למקום שאפשר לתקוף ממנו
  if((S.round>12||P.wait)&&P.a&&!P.mu&&M.length){ const T=S.p[t].pos, see=sight(S), vis=see[0][T]|see[1][T], occ=S.wall|1<<T|S.zones.reduce((m,z)=>m|z.cells,0); let from=0; for(const d of base) from|=within(E.rangeOf(P,d),T)&vis; from&=~occ;
    const gap=p=>{ let m=1<<p, k=0; while(!(m&from)&&k<12){ m=grow(m,occ); k++; } return k; }, m=best(M,m=>-gap(m.to)-m.n*.1-(m.oa?.5:0)); if(m&&gap(m.to)<gap(P.pos)) return {k:'m',to:m.to}; }
  return null; }
// קלף שיוצא מהמשחק אחרי השימוש שווה שמירה עד שהוא עושה את כל שלו
const BURN=.1;
function evalS(S,w){ const me=S.p[w].side; if(S.over!==null) return S.over===me?3-S.n*.01:-3+S.n*.01;
  let v=0; for(const P of S.p){ if(P.hp<=0) continue; let x=P.hp/70+(P.form?P.form.hp/90:0)+Math.max(0,E.wsLeft(P))*.05+P.hand.length*.003+P.slots*.004-short(P,P.slots)*KEEP/70-(S.zones.length?inZone(S,P.pos,S.p.indexOf(P))/140:0); for(const id of P.hand) if(cards[id].burn) x+=BURN; for(const s of P.st) if(statuses[s.id].deathWard) x+=.2; for(const a of acts(P)) if(a.once&&!P.used[a.id]) x+=.06; v+=P.side===me?x:-x; } return v; }
function hide(S,w){ S.p.forEach((F,i)=>{ if(i===w||F.side===S.p[w].side) return; const n=F.hand.length, all=E.shuffle(S,F.deck.concat(F.hand)); F.hand=all.slice(0,n); F.deck=all.slice(n); }); E.shuffle(S,S.p[w].deck); }
function playTurn(S){ const w=S.turn; for(let i=0;i<9&&S.over===null&&S.p[w].hp>0;i++){ const a=quick(S,w); if(!a) break; drive(E.act(S,a),S); } if(S.over===null) drive(E.finish(S),S); }
// הבחירות ששווה לבדוק לעומק: כל הקלפים, ומכל בחירת משבצת רק כמה טובות
function shortlist(S,w){ const P=S.p[w], t=E.foe(S,w), L=E.legal(S,w), out=[], by={}; if(t<0) return L; const U=usable(S,w).map(u=>u.d), mv=E.moves(S,w), g0=geo(S,P.pos,t), sc=scout(S,w,t,U);
  // ריפוי שרובו מתבזבז לא נבדק בכלל
  const spill=d=>{ const o=d&&d.ops&&d.ops[0]; return o&&o.cap&&(d.burn||d.once)&&E.healRoom(P,o)<(avg(o.d)+E.healPlus(P,d,o))/2; };
  for(const a of L){ const d=E.defOf(P,a); if(a.to===undefined){ if(!spill(d)) out.push(a); continue; } let s;
    if(d&&(d.pick==='zone'||d.pick==='pillar')) s=value(S,w,t,d,d.ops,g0,a.to); else { const m=a.k==='m'&&mv.find(m=>m.to===a.to); s=sc.score(a.to,m?m.n:d.cost.includes('m')?9:0)-(m?m.cost:inZone(S,a.to,w)); }
    (by[a.k==='m'?'m':a.id]??=[]).push({a,s}); }
  for(const k in by){ const l=by[k].sort((x,y)=>y.s-x.s), n=k==='m'?5:3; out.push(...l.slice(0,n).map(x=>x.a)); if(k==='m'&&l.length>n){ // וגם המשבצת הכי בטוחה
      const r=l.slice(n).reduce((a,b)=>sc.dng(b.a.to)<sc.dng(a.a.to)?b:a); out.push(r.a); } }
  // גם הצעד הראשון של התוכנית להתחבא, אם הוא לא ברשימה
  if(sly(P)){ const a=setup(S,w,t,usable(S,w),null,0); if(a&&!out.some(x=>x.k===a.k&&x.id===a.id&&x.to===a.to)) out.push(a); }
  return out; }
function choose(S,o){ const w=S.turn, P=S.p[w], L=shortlist(S,w).filter(a=>a.id!=='rage'||rageOk(S,w,E.foe(S,w))); if(!L.length) return {k:'e'};
  // התקפה בסיסית לא עולה כלום, אז לא מסיימים תור כשהיא עוד פנויה
  if(!L.some(a=>{ const d=E.defOf(P,a); return d&&d.basic; })) L.push({k:'e'}); if(L.length===1) return L[0];
  const K=o.samples, depth=o.depth, n=L.length, tot=new Float64Array(n), t=E.foe(S,w), g=geo(S,P.pos,t); let seed=(o.seed||S.rng)^0x5bd1e995;
  const t0=o.ms?Date.now():0; let done=0;
  for(let k=0;k<K;k++){ if(o.ms&&k>=8&&Date.now()-t0>o.ms) break; done++; const base=E.clone(S); seed=Math.imul(seed+k+1,1103515245)+12345|0; base.rng=seed; hide(base,w);
    for(let i=0;i<n;i++){ const s=E.clone(base); if(L[i].k==='e') drive(E.finish(s),s); else { drive(E.act(s,L[i]),s); if(s.over===null) playTurn(s); }
      // אותו מזל לכל האפשרויות בתורות הבאים, כדי להשוות את הבחירה ולא את הקובייה
      for(let j=0;j<depth&&s.over===null;j++){ s.rng=Math.imul(seed^(j+1)*0x9E3779B9,1597334677)|0; drive(E.begin(s),s); if(s.over===null) playTurn(s); }
      tot[i]+=evalS(s,w); } }
  let b=0,bv=-1e9; for(let i=0;i<n;i++){ const a=L[i], d=E.defOf(P,a), pr=!d?(a.k==='e'?.4:0):d.pick==='charge'?value(S,w,t,d,[d.ops[1]],{d:1,cov:false,pos:P.pos}):value(S,w,t,d,d.ops,g,a.to), v=tot[i]/done+Math.min(20,pr)/70*PRIOR; if(v>bv+1e-9){ bv=v; b=i; } } return L[b]; }
const PRIOR=.35;
const mull=(S,w)=>S.p[w].hand.filter(id=>cards[id].level>DC.rules.aiKeep);
DC.rules.aiKeep=2;
DC.ai={ reckGain, choose, react, mull, quick, normal, drive, value, geo, danger };
})();
