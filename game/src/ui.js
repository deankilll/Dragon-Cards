// ממשק. מקבל אירועים מהמנוע, מציג אותם אחד אחרי השני, ומחזיר למנוע את הבחירות של השחקן.
(function(){
const E=DC.engine, T=DC.str, { cards, classes, statuses, granted, icon }=DC, $=s=>document.querySelector(s), app=$('#app');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches; DC.speed=1; DC.aiSamples=40; DC.aiMs=140;
const wait=ms=>new Promise(r=>setTimeout(r,ms*DC.speed*(calm?.75:1)));
const el=(h,p)=>{ const t=document.createElement('template'); t.innerHTML=h.trim(); const n=t.content.firstElementChild; if(p) p.append(n); return n; };
let S=null,V=null,ME=0,FOE=1,game=0,sel=null,resolveTurn=null,logs=[],phase='menu',side='fighter',busy=false,fresh=null;
// ---------- שמירה ----------
const KEY='dragon-cards-save';
const snap=()=>S&&phase==='main'&&S.over===null&&!busy&&S.turn===ME?{ v:DC.version, S:{...S,ev:[],stat:null}, ME, logs:logs.slice(-60) }:null;
let kept=null; function store(x){ kept=x; try{ x?localStorage.setItem(KEY,JSON.stringify(x)):localStorage.removeItem(KEY); }catch(e){} }
function saved(){ try{ const x=JSON.parse(localStorage.getItem(KEY)); if(x&&x.v===DC.version) return x; }catch(e){} return kept&&kept.v===DC.version?kept:null; }
// ---------- טקסט ----------
const num=s=>s.replace(/\u200e/g,'').replace(/\d+d\d+(?:[+\u2212-]\d+)*(?:\+\d+d\d+)*|[+\u2212]\d+/g,m=>`<bdi>${m}</bdi>`);
const dstr=(d,p,x)=>d?`${d[0]}d${d[1]}${x?`+${x[0]}d${x[1]}`:''}${p?(p>0?'+':'−')+Math.abs(p):''}`:'';
function find(ops,k){ for(const o of ops||[]){ if(o[k]&&o.op!=='heal') return o; const q=find(o.on,k)||find(o.fail,k); if(q) return q; } return null; }
function describe(P,def){ const ops=def.ops||(def.react&&def.react.after)||[], o=find(ops,'d'), sc=o?E.scaled(P,def,o):{}, h=ops.find(x=>x.op==='heal'), w=def.text.includes('{w}')?E.scaled(P,null,E.strikeOp(P)):null;
  return num(def.text.replace('{d}',o?dstr(sc.d,sc.plus,o.d2):'').replace('{n}',sc.count||'').replace('{w}',w?dstr(w.d,w.plus):'').replace('{h}',h?dstr(h.d,(h.plus||0)+(h.lvl?P.lvl:0)):'')); }
const costIc=c=>[...c].map(x=>`<span class="c-${x}">${icon(x)}</span>`).join('');
function cardHTML(id,P,o={}){ const c=cards[id], locked=c.level>P.lvl;
  return `<${o.tag||'button'} class="card ${o.big?'big':''} ${locked&&!o.open?'locked':''} ${o.cls||''}" data-id="${id}" ${o.at||''} aria-label="${c.name}, Level ${c.level}, ${T.cost[c.cost]}${locked?', '+T.why.lvl(c.level):''}">${DC.glass(c.icon,id)}<span class="nm">${c.name}</span>${o.big?`<span class="tx">${describe(P,c)}</span><span class="ty"><span class="c-${c.cost}">${icon(c.cost)}</span>${T.cost[c.cost]}${c.s?`<span class="c-s">${icon('slot')}</span>${T.slotCost(1)}`:''}${c.conc?`<span>${icon('conc')}</span>`:''}</span>`:''}<span class="lv">${c.level}</span><span class="co">${costIc(c.cost)}${c.s?`<span class="c-s sl">1${icon('slot')}</span>`:''}</span><span class="lock">${icon('lock')}</span></${o.tag||'button'}>`; }
const whyText=(r,def)=>r==='lvl'?T.why.lvl(def.level):r==='slot'?`${T.why.slot}${moreSlots(V.p[ME],'. ')}`:T.why[r]||T.why.wait;
// מתי מקבלים עוד Spell Slots
const moreSlots=(P,pre='')=>{ const f=classes[P.cls].features.find(f=>f.slots&&f.lvl>P.lvl); return f?pre+T.moreSlots(f.slots,f.lvl):''; };
// ---------- מסכים ----------
function menu(){ game++; phase='menu'; S=null; const sv=saved();
  app.innerHTML=`<div class="screen"><h1>${T.title}</h1><h2>${T.choose}</h2><div class="sides">${['fighter','wizard'].map(c=>{ const K=classes[c]; return `<button class="side" data-c="${c}" aria-pressed="${c===side}">${DC.figure(c)}<b>${K.name}</b><span class="row"><span class="stat">${icon('heal')}${K.hp}</span><span class="stat">${icon('shield')}${K.ac}</span></span></button>`; }).join('')}</div><div class="row"><button class="btn" id="go">${T.start}</button>${sv?`<button class="btn alt" id="res">${T.resume}</button>`:''}</div><button class="chip" id="about" style="min-height:44px">${T.about}</button><span class="ver">v${DC.version}</span></div>`;
  app.querySelectorAll('.side').forEach(b=>b.onclick=()=>{ side=b.dataset.c; app.querySelectorAll('.side').forEach(x=>x.setAttribute('aria-pressed',x===b)); });
  $('#go').onclick=()=>start(side); $('#about').onclick=about; if(sv) $('#res').onclick=()=>resume(sv); }
function modal(title,html){ const m=el(`<div class="modal" role="dialog" aria-label="${title}"><div class="bx"><h2>${title}</h2>${html}<button class="btn">${T.close}</button></div></div>`,app); const x=()=>m.remove(); m.querySelector('.bx>.btn').onclick=x; m.onclick=e=>{ if(e.target===m) x(); }; return m; }
const about=()=>modal(T.about,T.aboutBody+`<p>${T.title} v${DC.version}</p>`);
async function start(cls,seed){ const g=++game; side=cls; store(null); ME=0; FOE=1; logs=[]; const other=cls==='fighter'?'wizard':'fighter', first=Math.random()<.5?0:1;
  S=E.create({seed:seed??(Math.random()*2**31|0),first,cls:[cls,other],log:1}); phase='mull';
  await new Promise(done=>{ const pick=new Set(), P=S.p[ME];
    app.innerHTML=`<div class="screen"><h1 style="font-size:34px">${T.mullTitle}</h1><div>${first===ME?T.first:T.second(DC.rules.secondHp)}</div><div class="mull">${P.hand.map((id,i)=>cardHTML(id,P,{open:1,at:`data-i="${i}"`,cls:''})).join('')}</div><div>${T.mullHint}</div><button class="btn" id="ok">${T.mullKeep}</button><span class="ver">v${DC.version}</span></div>`;
    app.querySelectorAll('.mull .card').forEach(c=>{ c.style.setProperty('--w',innerWidth<900?'106px':'130px'); c.onclick=()=>{ const i=+c.dataset.i; pick.has(i)?pick.delete(i):pick.add(i); c.classList.toggle('pick',pick.has(i)); c.setAttribute('aria-pressed',pick.has(i)); $('#ok').textContent=pick.size?T.mullSwap(pick.size):T.mullKeep; }; });
    $('#ok').onclick=()=>{ E.mulligan(S,ME,[...pick].map(i=>P.hand[i])); done(); }; });
  if(g!==game) return; E.mulligan(S,FOE,DC.ai.mull(S,FOE)); phase='main'; V=E.clone(S); build(); loop(g,false); }
function resume(x){ const g=++game; S=x.S; S.ev=[]; ME=x.ME; FOE=1-ME; side=S.p[ME].cls; logs=x.logs||[]; phase='main'; V=E.clone(S); build(); loop(g,true); }
// ---------- לוח ----------
function build(){ app.innerHTML=`<div class="game"><section class="pan foe"></section><section class="arena">${[[FOE,'b'],[FOE,'f'],0,[ME,'f'],[ME,'b']].map(b=>b?`<div class="band ${b[1]==='f'?'fr':''}" data-b="${b[0]}${b[1]}"><span class="lb">${b[1]==='f'?T.front:T.back}</span></div>`:'<div class="rift"></div>').join('')}<div class="tok" data-w="foe" data-c="${S.p[FOE].cls}"><div class="in">${DC.figure(S.p[FOE].cls)}</div></div><div class="tok" data-w="me" data-c="${S.p[ME].cls}"><div class="in">${DC.figure(S.p[ME].cls)}</div></div><div class="tools"><button class="lg" aria-label="${T.log}">${T.log}</button><button class="mn" aria-label="${T.menu}">✕</button></div><div class="dice"></div></section><section class="pan me"></section><section class="acts"></section><section class="hand"><div class="in"></div></section><aside class="side-log"></aside></div>`;
  $('.lg').onclick=()=>{ const m=modal(T.log,`<div class="ev">${logs.join('')}</div>`); const e=m.querySelector('.ev'); e.scrollTop=e.scrollHeight; };
  $('.mn').onclick=()=>{ const m=modal(T.quit,`<div class="row"><button class="btn" id="yes">${T.menu}</button></div>`); m.querySelector('#yes').onclick=()=>{ menu(); }; };
  render(); if(logs.length) $('.side-log').innerHTML=logs.join(''); }
// גובה כפות הרגליים בכל שורה: 0 = השחקן, 1 = היריב
const TOP={ f0:'74%', b0:'96.5%', f1:'51%', b1:'28.5%' };
function chip(k,html,cls=''){ return `<button class="chip ${cls}" data-tip="${k}">${html}</button>`; }
function panel(w){ const P=V.p[w], K=classes[P.cls], me=w===ME, max=E.slotMax(P);
  const box=$(me?'.pan.me':'.pan.foe'); box.classList.toggle('on',V.turn===w);
  const st=P.st.map(s=>{ const d=statuses[s.id]; return chip('st:'+s.id,icon(d.icon)+(s.left||(d.n&&d.n<50?s.n:'')),'st '+(d.bad?'bad':'')); }).join('');
  const hp=Math.max(0,P.hp/P.max*100);
  if(!box.firstChild) box.innerHTML=`<span class="who">${K.name}<small></small></span><span class="hp"><u></u><i></i><b></b></span><span class="meta"></span>${K.slots?'<button class="slots" data-tip="slots"></button>':''}${me?`<button class="btn endb">${T.end}</button>`:''}`;
  box.querySelector('small').textContent=T.lvl(P.lvl); const h=box.querySelector('.hp'); h.classList.toggle('low',hp<30); h.querySelector('i').style.width=h.querySelector('u').style.width=hp+'%'; h.querySelector('b').textContent=`${P.hp} / ${P.max}`;
  box.querySelector('.meta').innerHTML=chip('ac',icon('shield')+E.AC(P))+(me?'':chip('hand',icon('cards')+P.hand.length))+st+(me?`<span class="eco">${['a','b','m','r'].map(k=>chip(k,`<span class="c-${k}">${icon(k)}</span>`+(P[k]>1?P[k]:''),P[k]&&!(k==='m'&&E.has(P,'noMove'))&&!(k==='r'&&E.has(P,'noReact'))?'':'no')).join('')}</span>`:'');
  if(K.slots) box.querySelector('.slots').innerHTML=`<b>${T.slots}</b><bdi>${P.slots}/${max}</bdi><span class="pips">${[...Array(max)].map((_,i)=>`<i class="${i<P.slots?'':'no'}">${icon('slot')}</i>`).join('')}</span><small>${moreSlots(P)}</small>`;
  box.querySelectorAll('[data-tip]').forEach(b=>b.onclick=()=>tip(b.dataset.tip)); if(me) box.querySelector('.endb').onclick=()=>endTurn(); }
function tip(k){ let t,x; if(k.startsWith('st:')){ const s=statuses[k.slice(3)]; t=s.name; x=num(s.text); } else { x=T.tip[k]; t={ac:'AC',slots:'Spell Slots',hand:T.foe,a:'Action',b:'Bonus Action',m:'Move',r:'Reaction'}[k]; } if(k==='hand') x=`${T.tip.hand}: ${V.p[FOE].hand.length}`;
  closePop(); const p=el(`<div class="pop"><div class="tipbox"><h3>${t}</h3>${x}</div></div>`,app); p.onclick=()=>p.remove(); }
const canAct=()=>resolveTurn&&!busy;
function render(){ if(phase!=='main'||!$('.game')) return; panel(FOE); panel(ME); const P=V.p[ME], ready=canAct();
  for(const w of [FOE,ME]){ const t=$(`.tok[data-w=${w===ME?'me':'foe'}]`); t.style.top=TOP[V.p[w].row+(w===ME?0:1)]; t.classList.toggle('prone',V.p[w].st.some(s=>statuses[s.id].stand)); }
  document.querySelectorAll('.band').forEach(b=>{ const w=+b.dataset.b[0], r=b.dataset.b[1]; b.classList.toggle('burn',V.p[w].st.some(s=>s.row===r)); b.querySelector('.mv')?.remove(); if(w===ME&&r!==P.row&&ready&&!E.moveBlocked(S,ME)){ const m=el(`<button class="mv">${icon('m')}${T.move}</button>`,b); m.onclick=()=>doAct({k:'m'}); } });
  // יכולות
  const list=classes[P.cls].actions.filter(a=>a.lvl<=P.lvl).concat(P.st.map(s=>granted[statuses[s.id].grant]).filter(Boolean)), box=$('.acts'); box.innerHTML='';
  for(const a of list){ const r=E.blocked(V,ME,a), ok=ready&&!r; if(a.once&&P.used[a.id]) continue; const b=el(`<button class="ab ${ok?'ok':'off'}" data-x="${a.id}"><span class="tp">${costIc(a.cost)}<span class="k">${icon(a.icon,'k')}</span></span><span>${a.name}</span></button>`,box); b.onclick=()=>pick({k:'x',id:a.id},b); }
  hand();
  const more=ready&&E.legal(S,ME).some(a=>a.k!=='m'); $('.endb').disabled=!ready; $('.endb').classList.toggle('done',ready&&!more); }
function hand(){ const P=V.p[ME], box=$('.hand .in'), n=P.hand.length, ready=canAct(), W=$('.hand').clientWidth-6, cw=parseFloat(getComputedStyle($('.hand')).getPropertyValue('--w'))||92, gap=n>1?Math.min(cw+8,Math.max(44,(W-cw)/(n-1))):0, tot=cw+gap*(n-1);
  box.style.width=Math.max(tot,0)+'px'; box.innerHTML=P.hand.map((id,i)=>{ const c=cards[id], r=E.blocked(V,ME,c); return cardHTML(id,P,{ cls:(ready&&!r?'ok':r&&!(c.react&&c.level<=P.lvl)?'off':'')+(fresh===i?' new':''), at:`data-i="${i}" style="left:${(i*gap).toFixed(1)}px;z-index:${i}"` }); }).join(''); fresh=null;
  box.querySelectorAll('.card').forEach(b=>b.onclick=()=>pick({k:'c',id:b.dataset.id},b)); }
// ---------- בחירה: נגיעה פותחת הסבר, כפתור או נגיעה שנייה משחקים ----------
function closePop(){ $('.pop')?.remove(); document.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel')); sel=null; }
function pick(a,node){ closePop(); const P=V.p[ME], def=E.defOf(P,a), r=E.blocked(V,ME,def), ok=canAct()&&!r; node.classList.add('sel'); sel=a;
  const face=a.k==='c'?cardHTML(a.id,P,{big:1,tag:'div',cls:'long'}):`<div class="tipbox"><h3>${def.name}</h3><div class="row" style="margin-bottom:6px">${costIc(def.cost)} ${T.cost[def.cost]}</div>${describe(P,def)}</div>`;
  const p=el(`<div class="pop">${face}${ok?`<button class="btn go">${a.k==='c'?T.play:T.use}</button>`:`<div class="why">${canAct()||r==='lvl'||r==='react'?whyText(r,def):T.why.wait}</div>`}</div>`,app);
  p.onclick=e=>{ const f=e.target.closest('.card,.tipbox,.go'); closePop(); if(f&&ok&&canAct()) doAct(a); }; }
async function doAct(a){ if(!canAct()) return; closePop(); busy=true; const g=game; render(); await drive(E.act(S,a),g); if(g!==game) return; busy=false; sync(); store(snap()); if(S.over!==null&&resolveTurn){ resolveTurn(); resolveTurn=null; } }
function endTurn(){ if(!canAct()) return; closePop(); const r=resolveTurn; resolveTurn=null; render(); r(); }
function sync(){ V=E.clone(S); render(); }
// ---------- לולאת המשחק ----------
async function drive(gen,g){ let r=gen.next(); for(;;){ await play(g); if(g!==game) return; if(r.done) return; const q=r.value; r=gen.next(q.w===ME?await ask(q,g):DC.ai.react(S,q)); } }
async function loop(g,mid){ while(S.over===null&&g===game){ const w=S.turn;
    if(!mid){ await drive(E.begin(S),g); if(g!==game) return; sync(); } mid=false; if(S.over!==null) break;
    if(w===ME){ busy=false; const p=new Promise(r=>resolveTurn=r); render(); store(snap()); await p; if(g!==game) return; }
    else for(let i=0;i<14&&S.over===null;i++){ await wait(i?260:120); const a=DC.ai.choose(S,{samples:DC.aiSamples,depth:2,ms:DC.aiMs}); if(g!==game) return; if(a.k==='e') break; await drive(E.act(S,a),g); if(g!==game) return; sync(); }
    if(S.over===null){ await drive(E.finish(S),g); if(g!==game) return; sync(); } }
  if(g===game) finale(); }
function ask(q,g){ return new Promise(done=>{ const P=S.p[ME], one=q.opts.length===1; render();
  const m=el(`<div class="react" role="dialog"><h2>Reaction</h2><div class="q">${T.reactQ[q.on](q.on==='hit'?q.total:q.n,q.ac)}</div><div class="opts ${one?'one':''}">${q.opts.map(id=>cardHTML(id,P,{big:1})).join('')}</div><button class="btn alt no">${T.no}</button></div>`,app);
  const end=v=>{ m.remove(); if(g===game) done(v); }; m.querySelector('.no').onclick=()=>end(null); m.querySelectorAll('.card').forEach(c=>c.onclick=()=>end(c.dataset.id)); }); }
function finale(){ store(null); phase='end'; const w=S.over===ME; el(`<div class="modal"><div class="bx" style="border:0;background:none">${DC.figure(S.p[S.over].cls).replace('class="fig"','class="fig" style="height:30dvh"')}<div class="endt ${w?'w':'l'}">${w?T.win:T.lose}</div><div>${T.rounds(S.round)}</div><div class="row"><button class="btn" id="ag">${T.again}</button><button class="btn alt" id="sw">${T.swap}</button></div><button class="chip" id="mn" style="min-height:44px">${T.menu}</button></div></div>`,app);
  $('#ag').onclick=()=>start(side); $('#sw').onclick=()=>start(side==='fighter'?'wizard':'fighter'); $('#mn').onclick=menu; }
// ---------- אירועים ----------
// k: h כותרת, n פעולה, g טוב לשחקן, b רע לשחקן
const good=x=>x?'g':'b', nameOf=w=>classes[S.p[w].cls].name;
function log(k,h,w){ const x=`<div class="ln ${k} ${w===undefined?'':w===ME?'m':'f'}">${h}</div>`; logs.push(x); if(logs.length>300) logs.shift(); const s=$('.side-log'); if(s){ s.insertAdjacentHTML('beforeend',x); s.scrollTop=s.scrollHeight; } }
const tok=w=>$(`.tok[data-w=${w===ME?'me':'foe'}]`);
function pulse(w,c){ const t=tok(w); t.classList.remove(c); void t.offsetWidth; t.classList.add(c); setTimeout(()=>t.classList.remove(c),420); }
function float(w,txt,c=''){ const a=$('.arena'), f=el(`<div class="fl ${c}" style="top:calc(${TOP[V.p[w].row+(w===ME?0:1)]} - 27cqh)">${txt}</div>`,a); setTimeout(()=>f.remove(),1100*Math.max(.3,DC.speed)); }
async function toast(h,ms){ const t=el(`<div class="toast">${h}</div>`,$('.arena')); await wait(ms); t.remove(); }
async function orb(w,k){ if(calm) return; const a=$('.arena'), t=1-w, y=q=>TOP[V.p[q].row+(q===ME?0:1)], o=el(`<div class="orb" style="margin-top:-13cqh;top:${y(w)};--oh:${DC.hue(k)}"></div>`,a); await o.animate([{top:y(w)},{top:y(t)}],{duration:240*DC.speed+1,easing:'ease-in'}).finished.catch(()=>{}); o.remove(); }
const sign=n=>n<0?'− '+-n:'+ '+n;
async function dice(e,big,eq,res,ok,head=''){ const D=$('.dice'), mine=e.w===ME; D.className='dice on '+(big?'':'sm ')+(mine?'':'foe'); D.innerHTML=`<div class="hd">${head}</div><div class="ds">${e.d.map(()=>`<div class="d ${calm?'':'spin'}">${DC.die()}<b></b></div>`).join('')}</div><div class="eq"></div><div class="rs"></div>`;
  const ds=[...D.querySelectorAll('.d')], bs=ds.map(x=>x.querySelector('b')); const n=calm?1:big?8:4; for(let i=0;i<n;i++){ bs.forEach(b=>b.textContent=1+Math.floor(Math.random()*20)); await wait(big?62:50); }
  ds.forEach((x,i)=>{ x.classList.remove('spin'); bs[i].textContent=e.d[i]; }); if(e.d.length>1) ds[e.d[0]===e.r?1:0].classList.add('x');
  if(e.r===20) D.classList.add('n20'); if(e.r===1) D.classList.add('n1');
  D.querySelector('.eq').innerHTML=eq; const R=D.querySelector('.rs'); R.innerHTML=res; R.classList.add(good(ok)); await wait(e.r===20||e.r===1?1250:big?800:520); D.className='dice'; }
let lastIcon='star', series=[];
// כותרת לכמה התקפות באותה פעולה: מה יצא מהקודמות, ואיזו עכשיו
const seriesHead=e=>{ if(!(e.of>1)) return ''; if(e.i===1) series=[]; return `<span>${T.atkOf(e.i,e.of)}</span><span class="sr">${[...Array(e.of)].map((_,i)=>{ const s=series[i]; return `<i class="${s?s.k:i===e.i-1?'now':''}">${s?s.t:i+1}</i>`; }).join('')}</span>`; };
const mark=(e,ok,t)=>{ if(e.of>1) series[e.i-1]={k:good(ok),t}; };
// Save: מה יצא מזה למי שתקף, ואם זה טוב לשחקן
function outcome(e){ const mine=e.w===ME, n=e.name;
  if(e.re) return [T.save.again,mine];
  if(e.free) return [e.ok?T.save.free(n):T.save.stay(n),mine===e.ok];
  if(e.dmg!==undefined) return [e.dmg?(e.ok?T.save.half:T.save.full)(`<bdi>${e.dmg}</bdi>`):T.save.none,mine===!e.dmg];
  return [e.ok?T.save.resist:(e.fx||[]).map(i=>statuses[i].name).join(', ')||T.hit,mine===e.ok]; }
const H={
  async turn(e){ closePop(); V.turn=e.w; series=[]; if(e.w===S.first) log('h',T.round(S.round)); await toast(e.w===ME?T.yourTurn:T.foeTurn,e.w===ME?620:480); },
  async level(e){ const P=V.p[e.w]; P.lvl=e.lvl; P.hp=e.hp; P.max=e.max; P.slots=e.slots; render(); const fs=e.f.map(id=>classes[P.cls].features.find(f=>f.id===id)), me=e.w===ME; log('n',`${nameOf(e.w)} ${T.lvl(e.lvl)}: ${fs.map(f=>f.name).join(', ')}`,e.w);
    const n=el(`<div class="lvup ${me?'':'sm'}"><div class="l">${me?T.lvl(e.lvl):classes[P.cls].name+' '+T.lvl(e.lvl)}</div>${fs.map(f=>`<div class="n">${f.name}</div>${me?`<div class="t">${num(f.text)}</div>`:''}`).join('')}${me?`<div class="t">${num('+'+e.up)} HP${e.sl?` · ${num('+'+e.sl)} Spell Slots`:''}</div>`:''}</div>`,$('.arena')); await wait(me?1500:800); n.remove(); },
  async draw(e){ V.p[e.w].hand.push(e.id); if(e.w===ME){ fresh=V.p[ME].hand.length-1; render(); await wait(320); } else render(); },
  async play(e){ const P=V.p[e.w], c=cards[e.id]; lastIcon=c.icon; P.hand.splice(P.hand.indexOf(e.id),1); if(c.s) P.slots--; P[c.cost]=Math.max(0,P[c.cost]-1); log('n',`${nameOf(e.w)}: ${c.name}`,e.w); render(); const n=el(`<div class="shown">${cardHTML(e.id,P,{big:1,tag:'div',open:1})}</div>`,$('.arena')); await wait(e.w===ME?420:1000); n.remove(); },
  async use(e){ const P=V.p[e.w], d=E.defOf(P,{k:'x',id:e.id}); lastIcon=d.icon; for(const c of d.cost) P[c]=Math.max(0,P[c]-1); if(d.once) P.used[d.id]=1; if(d.perTurn) P.tused[d.id]=1; log('n',`${nameOf(e.w)}: ${d.name}`,e.w); render(); if(e.w!==ME||!d.basic) await toast(d.name,e.w===ME?420:620); },
  async react(e){ const P=V.p[e.w], c=cards[e.id]; P.hand.splice(P.hand.indexOf(e.id),1); P.r=0; if(c.s) P.slots--; log('n',`${nameOf(e.w)}, Reaction: ${c.name}`,e.w); render(); const n=el(`<div class="shown">${cardHTML(e.id,P,{big:1,tag:'div',open:1})}</div>`,$('.arena')); await wait(e.w===ME?450:900); n.remove(); },
  async roll(e){ const tot=e.r+e.b, ok=(e.w===ME)===e.hit, eq=`<bdi>${e.r} ${sign(e.b)} = ${tot}</bdi> ${T.vs} AC ${e.ac}`, head=seriesHead(e); await dice(e,e.big||e.of>1||e.r===20||e.r===1,eq,e.crit?T.crit:e.r===1?`${T.nat1}. ${T.miss}`:e.hit?T.hit:T.miss,ok,head); mark(e,ok,e.hit?'✓':'✕');
    log(good(ok),`${e.name||''}${e.of>1?`, ${T.atkOf(e.i,e.of)}`:''}: ${e.crit?T.crit:e.hit?T.hit:T.miss} (<bdi>${tot}</bdi> ${T.vs} AC ${e.ac})`); if(e.hit) await strikeFx(e.w,e.name); },
  // Save שקט הוא Concentration: האירוע lost מספר אם הוא נשבר
  async save(e){ if(e.quiet) return; const n=`${e.stat.toUpperCase()} ${e.check?'Check':'Save'}`, [t,ok]=outcome(e); await dice(e,true,`${nameOf(e.w)}: ${n} <bdi>${e.r+e.b}</bdi> ${T.vs} DC ${e.dc}`,t,ok); log(good(ok),`${e.name&&!e.free?e.name+': ':''}${t} (${nameOf(e.w)}, ${n} <bdi>${e.r+e.b}</bdi> ${T.vs} DC ${e.dc})`); },
  async auto(e){ await strikeFx(e.w); },
  async miss(e){ float(e.w,T.missed,'txt'); await wait(260); },
  async blocked(e){ float(e.w,T.blocked,'txt'); const s=series.length-1; if(s>=0) series[s]={k:good(e.w===ME),t:'✕'}; log(good(e.w===ME),T.blocked); await wait(420); },
  async image(e){ seriesHead(e); mark(e,e.w===ME,'✕'); log(good(e.w===ME),`${e.of>1?T.atkOf(e.i,e.of)+': ':''}${e.hit?T.image:T.imageMiss}`); float(e.w,e.hit?T.image:T.imageMiss,'txt'); const s=V.p[e.w].st.find(x=>statuses[x.id].images); if(s) s.left=e.left; render(); await wait(620); },
  async cut(e){ float(e.w,T.cut(e.n),'txt'); await wait(420); },
  async dmg(e){ const P=V.p[e.w]; P.hp=e.hp; pulse(e.w,'hurt'); float(e.w,'−'+e.n,e.n>=20?'big':''); log(good(e.w!==ME),`${nameOf(e.w)} <bdi>−${e.n}</bdi> HP`); render(); await wait(560); },
  async heal(e){ V.p[e.w].hp=e.hp; float(e.w,'+'+e.n,'heal'); log(good(e.w===ME),`${nameOf(e.w)} <bdi>+${e.n}</bdi> HP`); render(); await wait(480); },
  async row(e){ V.p[e.w].row=e.row; render(); await wait(400); },
  async st(e){ const d=statuses[e.id], P=V.p[e.w]; P.st=P.st.filter(s=>s.id!==e.id); P.st.push({id:e.id,n:d.n||0,left:d.images||0,row:d.zone?P.row:null}); float(e.w,d.name,'txt'); log(good(!d.bad===(e.w===ME)),`${nameOf(e.w)}: ${d.name}`); render(); await wait(420); },
  async unst(e){ V.p[e.w].st=V.p[e.w].st.filter(s=>s.id!==e.id); render(); },
  async lost(e){ float(e.w,T.lost(statuses[e.id].name),'txt'); log(good(e.w!==ME),T.lost(statuses[e.id].name)); await wait(560); },
  async tick(e){ await toast(statuses[e.id].name,460); lastIcon=statuses[e.id].icon; },
  async gain(e){ if(e.a) V.p[e.w].a+=e.a; if(e.slots) V.p[e.w].slots=S.p[e.w].slots; render(); await wait(200); },
  async over(){ await wait(700); },
  async reshuffle(){}
};
async function strikeFx(w,name){ const melee=['sword','swords','fist','shield','axe'].includes(lastIcon); pulse(w,'atk'); if(melee) await wait(170); else await orb(w,lastIcon); }
async function play(g){ const list=S.ev.splice(0); for(const e of list){ if(g!==game) return; if(H[e.t]) await H[e.t](e); } }
// ---------- התחלה ----------
addEventListener('resize',()=>{ if(phase==='main') render(); });
addEventListener('keydown',e=>{ if(e.key==='Escape'){ closePop(); $('.modal .bx>.btn')?.click(); } });
DC.ui={ get S(){return S}, get V(){return V}, start, menu, state:()=>({phase,busy,turn:S&&S.turn===ME,ready:!!canAct()}) };
const hot=window.claude&&window.claude.hot; if(hot&&hot.snapshot) hot.snapshot(()=>({save:kept}));
const boot=d=>{ if(d&&d.save) kept=d.save; menu(); };
if(hot&&hot.ready) hot.ready(boot); else boot(hot&&hot.data);
})();
