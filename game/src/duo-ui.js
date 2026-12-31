// 2 נגד 2: רק מה ששונה מ-ui.js. שורת הדמויות, הצצה ביד של החבר, סימונים על הלוח, בחירת צוות, סוף קרב ושמירה.
// כל מה שקורה בקרב (בחירה, הטלות, אירועים) נשאר ב-ui.js. הסידור בטלפון ובמחשב הוא אותו HTML, ורק duo.css מסדר אותו אחרת.
(function(){
let K=null, look=null; const DK=DC.desk; const T=DC.str, D=T.duo, icon=DC.icon, DS=DC.duo, E=DS.engine, KEY='dragon-cards-duo', TKEY=KEY+'-teams', NOTE=KEY+'-note';
const HEROES=()=>Object.keys(DS.classes).filter(c=>!DS.classes[c].monster), nm=c=>DS.classes[c].name, pct=p=>Math.min(99,Math.max(1,Math.round(p*100)))+'%', whole=p=>p<=0?'0%':p>=1?'100%':pct(p);
const bust=(w,P=K.V.p[w])=>`<span class="bust">${DC.bust(P.cls)}</span>`, mates=(V,w)=>[...V.p.keys()].filter(i=>i!==w&&V.p[i].side===V.p[w].side&&!K.late.has(i)), mate=(V,w)=>mates(V,w)[0];
// ---------- שמירה ----------
let kept=null;
const store=x=>{ kept=x; try{ x?localStorage.setItem(KEY,JSON.stringify(x)):localStorage.removeItem(KEY); }catch(e){} };
function fits(x){ try{ return !!x&&DC.saves.includes(x.v)&&x.S.p.length===4&&x.S.board===E.W+'x'+E.H&&x.S.over===null&&x.S.p.every(P=>DS.classes[P.cls]&&P.st.every(s=>DS.statuses[s.id])&&[...P.hand,...P.deck,...P.disc].every(id=>DS.cards[id]))&&x.S.zones.every(z=>DS.zones[z.id]); }catch(e){ return false; } }
function saved(){ try{ const x=JSON.parse(localStorage.getItem(KEY)); if(fits(x)) return x; }catch(e){} return fits(kept)?kept:null; }
// שמירה שלא מתאימה לא נמחקת, אלא עוברת הצדה, ומודיעים פעם אחת
function shelve(){ try{ const raw=localStorage.getItem(KEY); if(!raw) return; let x=null; try{ x=JSON.parse(raw); }catch(e){} if(fits(x)) return; localStorage.setItem(`${KEY}-old-${x?.v||'x'}-${Date.now()}`,raw); localStorage.setItem(NOTE,x?.v||'?'); localStorage.removeItem(KEY); }catch(e){} }
// ---------- בחירת צוות ----------
let my=['fighter','wizard'], his=['rogue','cleric'];
try{ const x=JSON.parse(localStorage.getItem(TKEY)), good=t=>Array.isArray(t)&&t.length===2&&t[0]!==t[1]&&t.every(c=>HEROES().includes(c)); if(x&&good(x.my)&&good(x.his)){ my=x.my; his=x.his; } }catch(e){}
// שני מסכים, כמו ב-1 נגד 1: הצוותים, ואז הזירה
function open(){ const {$,app}=K, row=(l,k)=>HEROES().map(c=>{ const i=l.indexOf(c); return K.pick1(c,k,i>=0,DS.classes[c],i>=0?`<i class="n">${i+1}</i>`:''); }).join(''); let note=null; try{ note=localStorage.getItem(NOTE); }catch(e){} DC.ui.leave();
  K.prep(D.title,K.menu,`${note?`<div class="jnote" role="status"><span>${T.oldGame(note==='?'?'':note)}</span><button id="gnok">${T.j.gotIt}</button></div>`:''}<div class="cols"><section class="tm"><h2>${D.mine}</h2><p>${D.pick}</p><div class="pks">${row(my,'m')}</div></section><section class="tf"><div class="fh"><h2>${D.foes}</h2><button class="btn alt rnd">${icon('d20')}${D.random}</button></div><div class="pks f">${row(his,'f')}</div></section></div>`,`<button class="btn go" id="next"${my.length===2&&his.length===2?'':' disabled'}>${my.length===2&&his.length===2?T.next:D.need}</button>`);
  // נגיעה בשלישית מחליפה את מי שנבחרה ראשונה, אז תמיד יש צוות מלא
  const sw=(l,c)=>l.includes(c)?l.filter(x=>x!==c):[...l,c].slice(-2), keep=()=>{ try{ localStorage.setItem(TKEY,JSON.stringify({my,his})); }catch(e){} };
  app.querySelectorAll('.pk').forEach(b=>b.onclick=()=>{ if(b.classList.contains('m')) my=sw(my,b.dataset.c); else his=sw(his,b.dataset.c); if(my.length===2&&his.length===2) keep(); open(); });
  $('.rnd').onclick=()=>{ const l=HEROES(); his=[]; while(his.length<2) his.push(l.splice(Math.random()*l.length|0,1)[0]); if(my.length===2) keep(); open(); };
  $('#next').onclick=field; if(note) $('#gnok').onclick=()=>{ try{ localStorage.removeItem(NOTE); }catch(e){} $('.jnote').remove(); }; }
function field(){ const {$,app}=K; K.prep(D.title,open,`${K.versus(my,his)}${DC.arena.html('duo')}`,`<button class="btn go" id="go">${T.start}</button>`,'fieldsc'); DC.arena.bind('duo',app); $('#go').onclick=()=>start(); }
// מה ששמור, בשביל "המשך משחק" בתפריט הראשי: הטקסט, ומתי נשמר
function resumable(){ const x=saved(); return x&&{ id:'cont', at:x.at||0, text:`${D.title}, ${Object.keys(DC.classes).filter(c=>x.S.p.some(P=>P.side===0&&P.cls===c)).map(nm).join(D.and)}, ${T.round(x.S.round)}`, go:()=>DC.ui.team(revived(x),hooks,x) }; }
const revived=x=>({...x.S,ev:[],stat:null});
function start(seed,t=[my,his]){ DC.journeyUI?.mark(); store(null); look=null; hooks.blast=0; DC.ui.team(E.create({ seed:seed??(Math.random()*2**31|0), teams:t.map(x=>x.slice()), pillars:DC.arena.pillars('duo'), log:1 }),hooks); }
// ---------- שורת הדמויות ----------
const nextUp=V=>{ const n=V.p.length; for(let q=(V.turn+1)%n,i=0;i<n;i++,q=(q+1)%n) if(V.p[q].hp>0) return q; };
// מי משחק לפני w, מבין מי שעומד
const before=(V,w)=>{ const n=V.p.length; for(let q=(w+n-1)%n;q!==w;q=(q+n-1)%n) if(V.p[q].hp>0) return q; return w; };
const stIcons=P=>{ const l=P.st.map(s=>K.statusOf(s.id)).filter(Boolean).sort((a,b)=>(b.bad||0)-(a.bad||0)), c=P.conc&&K.concCard(P.conc.id); return (c?`<i class="cc">${icon('conc')}</i>`:'')+l.slice(0,c?3:4).map(d=>`<i class="${d.bad?'bad':''}">${icon(d.icon)}</i>`).join(''); };
// הלוחיות של הדמויות: בטלפון שורה למעלה (רק 2 נגד 2), ובמחשב הפינות, בכל המצבים
function panels(){ const { V,$,ME,FOE,sel,E,team }=K, box=$('.strip'), nm=c=>K.classOf(c).short||K.classOf(c).name; if(!box||!V.p.length) return; if(look!==null&&V.p[look].hp<=0) look=null;
  // מישהו נכנס לקרב: השורה נבנית מחדש
  const here=V.p.map((P,w)=>w).filter(w=>!V.p[w].gone&&!K.classOf(V.p[w].cls).mob); /* mob = בלי אריח */ if(box.firstChild&&box.querySelectorAll('.tile').length!==here.length) box.innerHTML=''; K.$('.game').classList.toggle('six',team&&here.length>5);
  if(!box.firstChild){ box.innerHTML=here.map(w=>[V.p[w],w]).map(([P,w])=>`<button class="tile ${K.ours(w)?'m':'f'}" data-u="${w}"><em></em>${bust(w)}<span class="nm">${team?nm(P.cls):K.nameOf(w)}</span><span class="ac"></span><span class="hp"><u></u><i></i><b></b></span><span class="ts"></span><span class="hc"></span></button>`).join('')+(team?`<button class="mini" hidden></button>${K.tools()}`:'');
    box.querySelectorAll('.tile').forEach(b=>b.onclick=()=>unit(+b.dataset.u,1)); if(team) K.bindTools(box);
    // במחשב: לכל דמות פינה קבועה. data-row 1 = הראשונה של הצוות בסדר התורות
    for(const s of [0,1]) here.filter(w=>(K.ours(w)?0:1)===s).forEach((w,i)=>box.querySelector(`.tile[data-u="${w}"]`).dataset.row=team||!s?i+1:2+i); if(!team) box.style.setProperty('--foes',V.p.length-1); }
  const nx=nextUp(V); for(const b of box.querySelectorAll('.tile')){ const w=+b.dataset.u, P=V.p[w], dn=P.hp<=0, hp=Math.max(0,P.hp/P.max*100), h=b.querySelector('.hp'), now=V.turn===w&&!dn, em=b.querySelector('em');
    b.classList.toggle('late',K.late.has(w)); b.classList.toggle('now',now); b.classList.toggle('dn',dn); b.classList.toggle('look',look===w); b.classList.toggle('aim',!!sel&&(sel.kind==='target'&&sel.ok&&w===FOE||sel.kind==='ally'&&sel.ok&&w===sel.t)); b.classList.toggle('hurt',team&&!!sel&&sel.ok&&K.ours(w)&&hits(sel).some(x=>x.w===w));
    { const next=team&&w===nx; em.textContent=now?D.now:next?D.next:''; em.className=now?'':'nx'; em.hidden=!now&&!next; } b.querySelector('.ac').innerHTML=`${icon('shield')}<bdi>${E.AC(P)}</bdi>`; h.classList.toggle('low',hp<30); h.querySelector('i').style.width=h.querySelector('u').style.width=hp+'%'; h.querySelector('b').textContent=dn?T.fallen:`${P.hp}${P.tmp?`+${P.tmp}`:''}/${P.max}`; b.querySelector('.ts').innerHTML=dn?'':stIcons(P);
    b.classList.toggle('big',K.ours(w)&&w===K.BIG); b.classList.toggle('mate',K.ours(w)&&w!==K.BIG); b.classList.toggle('ask',!!K.$('.game.asks')&&w===ME); b.querySelector('.hc').innerHTML=K.ours(w)||dn||team&&K.classOf(P.cls).monster||!K.classOf(P.cls).features.length?'':`${icon('cards')}<bdi>${P.hand.length}</bdi>`;
    b.setAttribute('aria-label',`${K.nameOf(w)}, ${dn?T.fallen:`${P.hp} HP, AC ${E.AC(P)}`}${now?', '+D.now:''}`); }
  if(team) bar(); }
// היד של החבר. בטלפון: פס במקום הפאנל שלי והיכולות, והיד עצמה במקום היד שלי. במחשב: שורה קטנה מתחת לחבר, ולוח עם הקלפים כשלוחצים עליה
function bar(){ const { V,$,ME,BIG }=K, g=$('.game'), b=$('.peek'), on=look!==null, X=DK.on(), pal=mate(V,BIG), m=$('.mini'); g.classList.toggle('see',on); b.hidden=!on; { const side=DC.dragonUI.sides(BIG); g.dataset.big=side||$(`.tile[data-u="${BIG}"]`).dataset.row; }
  m.hidden=!X||pal===undefined; if(!m.hidden){ m.innerHTML=DK.mini(pal); m.disabled=V.p[pal].hp<=0; m.dataset.u=pal; m.setAttribute('aria-label',D.handOf(nm(V.p[pal].cls))); m.setAttribute('aria-expanded',look===pal); m.onclick=()=>peek(look===pal?null:pal); }
  if(on){ const mineNow=K.ours(V.turn)&&V.turn!==look; b.innerHTML=X?`<header><b>${D.handOf(nm(V.p[look].cls))}</b><button class="bk" aria-label="${T.close}">✕</button></header><div class="pkc" style="--n:${V.p[look].hand.length}">${DK.big(look)}</div>`:`${bust(look)}<div><b>${D.handOf(nm(V.p[look].cls))}</b><small>${D.watch(nm(V.p[before(V,look)].cls))}</small><span class="sts">${chips(look)}</span></div><button class="btn alt bk">${mineNow||V.turn!==look?D.back(nm(V.p[ME].cls)):T.close}</button>`; b.querySelector('.bk').onclick=()=>peek(null); if(!X) bind(b); } }
const chips=w=>K.V.p[w].st.map(s=>{ const d=DS.statuses[s.id]; return K.chip('st:'+s.id+':'+w,icon(d.icon)+(s.left||(d.n&&d.n<50?s.n:'')),'st '+(d.bad?'bad':'')); }).join('');
const bind=box=>box.querySelectorAll('[data-tip]').forEach(b=>b.onclick=()=>{ const [,id,w]=b.dataset.tip.split(':'), d=DS.statuses[id]; K.info(d.name,K.num(T.whose(d.text+(d.more?' '+d.more:''),!K.ours(+w)))); });
function peek(w){ if(look===w) return; look=w; if(K.phase!=='main'||!K.$('.game')) return; K.closePop(); K.render(); }
// נגיעה בדמות, בשורה או על הלוח
function unit(w,all){ const { V,ME,sel }=K, P=V.p[w]; if(!K.team){ if(sel&&sel.kind==='target'&&!K.ours(w)&&P.hp>0&&w!==K.FOE) return K.retarget(w); if(!K.ours(w)&&P.hp>0&&w!==K.FOE){ K.FOE=w; K.render(); } K.closePop(); return card(w); } if(sel&&sel.ok){ if(sel.kind==='target'&&!K.ours(w)&&P.hp>0) return w===K.FOE?undefined:K.retarget(w); if(sel.kind==='ally'&&sel.al.includes(w)){ sel.t=w; K.paint(); K.sheet(); return panels(); } }
  // בשורה למעלה: כל הפירוט, גם של חבר. על הלוח: היד של החבר
  if(!all&&P.hp>0&&K.ours(w)&&w!==ME) return peek(look===w?null:w); K.closePop(); if(look!==null) peek(null); if(!K.ours(w)&&P.hp>0) K.FOE=w; card(w); }
// כל מה שידוע על דמות: בשורה אין מקום לזה
function card(w){ const P=K.V.p[w], C0=K.classOf(P.cls), C=K.team&&C0.monster?{...C0,features:[]}:C0, E=K.E, cc=P.conc&&K.concCard(P.conc.id), res=C.slots?`<span class="k-${K.kindOf(P.cls)}">${K.resOf(P.cls).name} <bdi>${P.slots}/${E.slotMax(P)}</bdi></span>`:'';
  const m=K.modal(K.nameOf(w),`<div class="uc ${K.ours(w)?'m':'f'}">${DC.figure(P.cls)}<div class="uf">${C.features.length?`<span>${T.lvl(P.lvl)}</span>`:''}<span>${icon('heal')}<bdi>${Math.max(0,P.hp)}/${P.max}</bdi> HP</span><span>${icon('shield')}AC <bdi>${E.AC(P)}</bdi></span>${C.features.length?`<span>${icon('cards')}${D.cards(P.hand.length)}</span>`:''}${res}</div></div>${P.hp<=0?`<p>${P.raised?D.gone:D.fell}</p>`:''}${P.tmp?`<p>${D.tmp(P.tmp)}</p>`:''}<div class="ul">${cc?`<div><b>${icon('conc')}${T.concOn(cc.name)}</b></div>`:''}${P.st.map(s=>{ const d=K.statusOf(s.id), n=s.left||(d.n&&d.n<50?s.n:''); return `<div class="${d.bad?'bad':''}"><b>${icon(d.icon)}${d.name}${n?` <bdi>${n}</bdi>`:''}</b><span>${K.num(T.whose(d.text+(d.more?' '+d.more:''),!K.ours(w)))}</span></div>`; }).join('')}</div>`); m.classList.add('ucm');
  if(K.team&&K.ours(w)&&P.hp>0&&w!==K.ME&&K.phase==='main'){ const b=K.el(`<button class="btn alt hnd">${D.handOf(nm(P.cls))}</button>`); m.querySelector('.bx>.btn').before(b); b.onclick=()=>{ m.remove(); peek(w); }; } }
// קלף ביד של החבר: רק לקרוא
// בטלפון: הקלף עולה מתוך המניפה, והטקסט שלו נפתח מעליה, כמו ביד שלי. במחשב: חלון
function show(id,w,node){ const on=node?.classList.contains('sel'); K.closePop(); if(innerWidth<900&&node){ if(on) return; const P=K.V.p[w], c=DS.cards[id]; node.classList.add('sel');
    const n=K.el(`<div class="sheet ro"><div class="hd"><div class="top"><h3>${c.name} <small>${T.lvl(c.level)}</small></h3></div><button class="x" aria-label="${T.close}">✕</button></div><div class="nt"><span class="alt">${c.level>P.lvl?T.why.lvl(c.level)+'. ':''}${D.only}</span></div><div class="tx"><div class="mt">${K.costIc(c.cost)} ${T.cost[c.cost]}${c.range?`<span class="tg">${icon('range')}${T.range(c.range)}</span>`:''}${c.s?`<span class="tg c-s k-${K.kindOf(c.cls)}">1${icon(K.kindOf(c.cls))}</span>`:''}</div><p>${K.describe(P,c)}</p></div></div>`,K.$('.game')); n.querySelector('.x').onclick=K.closePop; return; }
  const p=K.el(`<div class="pop">${K.cardHTML(id,K.V.p[w],{big:1,tag:'div',open:1})}<div class="why">${D.only}</div></div>`,K.app); p.onclick=()=>p.remove(); }
// ---------- יציאה חופשית: גם חבר צמוד לאותו אויב ----------
const foes=()=>{ const { V }=K; return [...V.p.keys()].filter(i=>!K.ours(i)&&V.p[i].hp>0); };
// ממי מהצמודים אליי יוצאים עכשיו בלי Opportunity Attack: [{f, m}]
const freed=()=>foes().map(f=>({f,m:E.flank(K.V,K.ME,f)})).filter(x=>x.m>=0);
// אם אעמוד ב-p, אהיה צמוד למישהו שגם חבר צמוד אליו?
const flanks=p=>foes().some(f=>E.flank(K.V,K.ME,f,p)>=0);
const lines=(sel,mx,my)=>{ if(!sel||sel.a.k!=='m'||!sel.ok) return ''; const { V,ME }=K, h=freed().map(({f,m})=>{ const pt=w=>`${mx(V.p[w].pos)},${my(V.p[w].pos)}`; return `<polyline class="fk" points="${pt(ME)} ${pt(f)} ${pt(m)}"/>`; }).join(''); return h&&`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${h}</svg>`; };
// ---------- מטרות ----------
// מי ייפגע מהשטח שנבחר, ובאיזה סיכוי: [{w,p}]
function hits(sel){ const { V,ME }=K; if(!sel||!sel.ok||sel.kind!=='zone'||sel.to===undefined) return []; const d=sel.def, s=sel.spots.get(sel.to); if(!s) return [];
  if(d.pick==='blast') return E.odds(V,ME,d,{to:sel.to})?.hits.map(h=>({w:h.w,p:h.p}))||[];
  const l=E.inside(V,ME,s.cells); if(d.pick==='pillar') return l.map(w=>({w,p:E.odds(V,ME,d,{to:sel.to,t:w})?.save?.p}));
  return l.map(w=>({w,z:E.odds(V,ME,d,{to:sel.to,t:w})?.zone?.now})).filter(x=>x.z).map(x=>({w:x.w,p:x.z.sure?1:x.z.p})); }
const hurts=sel=>hits(sel).some(h=>K.ours(h.w));
// בחירה התחילה: על מי, ומאיפה מתחיל השטח
function picked(sel){ if(look!==null){ look=null; bar(); } const { V,ME }=K, d=sel.def; if(sel.kind==='ally'){ sel.al=sel.ok?E.targetsOf(V,ME,d).filter(i=>!E.aim(V,ME,d,i)):[]; const pal=sel.al.find(i=>i!==ME); sel.t=d.lift?sel.al[0]:d.ops[0].op==='heal'?sel.al.slice().sort((a,b)=>V.p[a].hp/V.p[a].max-V.p[b].hp/V.p[b].max)[0]:pal??sel.al[0]; }
  if(sel.kind==='zone'&&sel.ok&&d.pick!=='pillar'&&sel.spots.size){ const val=to=>{ sel.to=to; return hits(sel).reduce((n,h)=>n+(K.ours(h.w)?-1.6:1)*(1+h.p),0); }; let b=null, bv=-1e9; for(const to of sel.spots.keys()){ const v=val(to); if(v>bv){ bv=v; b=to; } } sel.to=d.pick==='zone'&&bv<=0?undefined:b; } }
// איזה שטח נגיעה במשבצת p בוחרת. בחרוט ובקו: הכיוון, ומי שכבר נבחר נשאר אם p בתוכו
function spotAt(sel,p){ const d=sel.def; if(E.isPlaced(d)){ const a=E.anchor(d.shape,p); if(sel.spots.has(a)) return a; return [...sel.spots.values()].filter(s=>s.cells>>p&1).sort((x,y)=>E.dist(x.to,p)-E.dist(y.to,p))[0]?.to; } if(sel.spots.has(p)) return p; if(sel.spots.get(sel.to)?.cells>>p&1) return sel.to; return [...sel.spots.values()].find(s=>s.cells>>p&1)?.to; }
const on=sel=>sel.kind==='target'?D.on(K.nameOf(K.FOE)):sel.kind==='ally'?(sel.def.lift?`: ${nm(K.V.p[sel.t].cls)}`:sel.t===K.ME?D.self:D.on(nm(K.V.p[sel.t].cls))):'';
function notes(sel){ const { V,ME }=K, o=[]; if(!sel.ok) return o; if(sel.a.k==='m'){ const F=freed().map(x=>x.f); for(const f of F) o.push(['fkn',icon('flank')+D.flanked(K.nameOf(f))]); for(const f of foes()) if(!F.includes(f)&&E.beside(V,f,V.p[ME].pos)&&V.p[f].st.some(s=>K.statusOf(s.id).prep)) o.push(['fkn',icon('flank')+D.prep(K.classOf(V.p[f].cls).short||K.nameOf(f))]); if(sel.to===undefined&&K.$('.cell.fk')) o.push(['fkn dim',icon('flank')+D.flankGo]); } if(sel.nope) o.push(['alt',D.nope]); const h=hits(sel); for(const x of h) if(K.ours(x.w)) o.push(['risk',icon('warn')+(x.w===ME?D.meIn:D.palIn(nm(V.p[x.w].cls)))]);
  if(sel.kind==='zone'&&h.length&&K.odds) o.push(['vic',h.map(x=>`<b class="${K.ours(x.w)?'m':'f'}">${x.w===ME?D.me:nm(V.p[x.w].cls)}${x.p===undefined?'':` <bdi>${whole(x.p)}</bdi>`}</b>`).join('')]);
  const other=sel.kind==='target'?K.targets(sel.def).find(i=>i!==K.FOE):sel.kind==='ally'?sel.al.find(i=>i!==sel.t):undefined; if(other!==undefined) o.push(['alt',D.move(K.nameOf(other))]);
  if(sel.kind==='ally'&&sel.def.lift) o.push(['',D.rise(nm(V.p[sel.t].cls),Math.ceil(V.p[sel.t].max*DS.rules.raise))]); return o; }
// תגיות על הלוח: הסיכוי מעל כל מטרה
function tags(sel){ const { $,V,ME }=K, B=$('.board'); if(!B) return; let L=B.querySelector('.tags'); if(!L) L=K.el('<div class="tags"></div>',B); const l=[]; if(sel&&sel.ok){
    // האחוז, ולידו ADV או DIS של ההתקפה על המטרה הזאת. התג נשאר גם כשהאחוזים כבויים
    if(sel.kind==='target') for(const t of K.targets(sel.def)){ const r=E.odds(V,ME,sel.def,{t}), m=r?.atks?.[0].m||0, p=!K.odds?undefined:r?.atks?r.atks[0].p:r?.save&&!r.save.sure?r.save.p:undefined, h=(p!==undefined?`<b>${whole(p)}</b>${r.atks&&r.atks[0].cov?K.cvIc(1):''}`:'')+(m?`<i class="ed ${m>0?'adv':'dis'}" role="img" aria-label="${m>0?T.odds.adv:T.odds.dis}">${m>0?'ADV':'DIS'}</i>`:''); if(h) l.push([t,h,(t===K.FOE?'':'dim')+(m?' edg':'')]); }
    if(sel.a.k==='m') for(const {f} of freed()) l.push([f,icon('flank')+`<b>${D.free}</b>`,'free']);
    if(sel.kind==='zone') for(const h of hits(sel)) if(K.ours(h.w)||K.odds) l.push([h.w,(K.ours(h.w)?icon('warn'):'')+(K.odds&&h.p!==undefined?`<b>${whole(h.p)}</b>`:''),K.ours(h.w)?'warn':'pink']);
    if(sel.kind==='ally') for(const t of sel.al) l.push([t,sel.def.lift?`${icon('heal')}<b>${D.lift}</b>`:icon(sel.def.icon),t===sel.t?'aid':'aid dim']); }
  // side: בטלפון, כשאין מקום מעל הראש (שורה ראשונה, או דמות במשבצת שמעל), התגית בתוך המשבצת והדמות זזה קצת הצדה, כדי לא לכסות HP של אף אחד
  B.querySelectorAll('.tok').forEach(t=>t.classList.remove('nudge','tagd')); L.innerHTML=l.map(([w,h,c])=>{ const p=V.p[w].pos, y=p/E.W|0, side=!y||V.p.some(Q=>Q.pos===p-E.W); $(`.tok[data-u="${w}"]`).classList.add(side?'nudge':'tagd'); const r=K.rowOf(p), X=DK.on(); return `<div class="tag ${c}${y?'':' lo'}${side?' tin':''}" style="--rr:${X?DK.box(p).r:(p%E.W+1)*20}%;--tt:${r.t}%;left:${K.cx(p)}%;top:${y?r.t:r.b}%">${h}</div>`; }).join(''); 
  // תגית רחבה שנוגעת במספר של דמות בשורה שמעליה: נכנסת לתוך המשבצת, כמו כשיש שם דמות
  const no=[...B.querySelectorAll('.plt:not([hidden]) :is(.hpb,.acb)')].map(e=>e.getBoundingClientRect()); [...L.children].forEach((t,i)=>{ if(t.classList.contains('tin')) return; const a=t.getBoundingClientRect(); if(no.some(b=>a.left<b.right-2&&a.right>b.left+2&&a.top<b.bottom-2&&a.bottom>b.top+2)){ t.classList.add('tin'); $(`.tok[data-u="${l[i][0]}"]`).classList.add('nudge'); } }); }
// מי עומד במשבצת. מי שחי קודם, אחר כך גיבור ששוכב. גופה של מפלצת לא נחשבת
const whoAt=p=>{ const L=K.V.p, i=L.findIndex(P=>P.pos===p&&P.hp>0&&!E.within(P)&&!E.fixed(P)); if(i>=0) return i; const f=L.findIndex(P=>P.hp>0&&E.fixed(P)&&E.on(P,p)); return f>=0?f:L.findIndex(P=>P.pos===p&&!K.classOf(P.cls).monster); };
// נגיעה בלוח. true = טופל כאן
function tap(p,sel){ if(look!==null&&!sel){ const w=whoAt(p); if(w!==look){ peek(null); return true; } } const { V,ME }=K; let w=whoAt(p); if(sel){ if(sel.kind!=='ally'||!sel.ok) return false; w=sel.al.find(i=>V.p[i].pos===p)??w; /* גם מי שבלוע */ if(!sel.al.includes(w)){ K.closePop(); return true; } if(w!==sel.t){ unit(w); return true; } return false; }
  if(w>=0&&w!==ME){ unit(w); return true; } return false; }
// ההרמה מופיעה רק כשיש את מי להרים, וראשונה
const order=l=>{ const { V,ME }=K, can=mates(V,ME).some(m=>V.p[m].hp<=0&&!V.p[m].raised), r=l.filter(a=>a.lift); return can?[...r,...l.filter(a=>!a.lift)]:l.filter(a=>!a.lift); };
// ---------- אירועים שיש רק בצוות ----------
// אחרי כל ציור: הכפתור הגדול אומר של מי התור, והחלונית יודעת כמה מקום יש לה
function after(){ const e=K.$('.endb'); if(!e) return; const foe=!K.ours(K.V.turn), t=foe?D.foeEnd:T.end; if(e.textContent!==t) e.textContent=t; e.classList.toggle('wait',foe); DK.fit(); DK.rezoom(); }
const events={
  async init(e){ const h=e.order.map((u,i)=>`<li class="${u.side?'f':'m'}"><i>${i+1}</i>${bust(u.w)}<b>${K.nameOf(u.w)}</b><bdi>${u.d+u.dex}</bdi></li>`).join(''); K.log('h','Initiative'); e.order.forEach(u=>K.log('n',`${K.nameOf(u.w)}: <bdi>d20 (${u.d}) ${u.dex<0?'−':'+'} ${Math.abs(u.dex)} = ${u.d+u.dex}</bdi>${u.held?'. '+D.held:''}`,u.w)); const n=K.el(`<div class="inits"><h3>Initiative</h3><ol>${h}</ol>${e.order.some(u=>u.held)?`<small>${D.held}</small>`:''}</div>`,K.$('.arena')); await K.wait(2200); n.remove(); },
  async raise(e){ const P=K.V.p[e.w]; Object.assign(P,{ hp:e.hp, max:e.max, lvl:e.lvl, slots:e.slots, raised:1 }); K.log(K.good(K.ours(e.w)),D.rose(K.nameOf(e.w),e.hp)); K.render(); K.float(e.w,'+'+e.hp,'heal'); await K.wait(700); },
  // השטח נדלק לרגע, ואז Save לכל אחד
  async blast(e){ hooks.blast=1; const l=E.cellsOf(e.cells).map(p=>K.$(`.cell[data-p="${p}"]`)); l.forEach(c=>c.classList.add('boom')); await K.wait(460); l.forEach(c=>c.classList.remove('boom')); },
  async absorb(e){ K.V.p[e.w].tmp=e.left; K.float(e.w,D.soak(e.n),'txt sv'); K.log(K.good(K.ours(e.w)),D.soakLog(K.nameOf(e.w),e.n)); K.render(); await K.wait(420); } };
// ---------- סוף ----------
function end(win){ store(null); look=null; const { S }=K, t=[0,1].map(s=>S.p.filter(P=>P.side===s).map(P=>P.cls)); K.endScreen({ win, who:win?'':D.foes, figs:S.p.filter(P=>P.side===S.over), again:()=>start(undefined,t), swap:D.other, other:quit }); }
function quit(){ look=null; DC.ui.leave(); open(); }
const hooks={ blast:0, flanks, lines, save:store, panels, look:()=>look, peek, show, order, picked, spotAt, hits, hurts, on, notes, tags, tap, end, quit,
  // מי הטיל את הלחש ש-w עושה נגדו Save: מי שבתור, או מי שהגיב
  source:(w,re)=>[K.V.turn!==w?K.V.turn:re??w,w], face:w=>`${bust(w)}<b>${nm(K.V.p[w].cls)}</b>` };
DC.duoUI={ hooks, panels, card, after, resumable, get teams(){ return [...my,...his]; }, field, open, events, start, fits, kept:()=>kept, init:k=>{ K=k; DK.init(k); DC.dragonUI.init(k); }, boot(x){ if(x) kept=x; shelve(); }, get look(){ return look; }, unlook(){ look=null; } };
})();
