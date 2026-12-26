// מסכי המסע, שמירת ההתקדמות וההסברים. הקרב עצמו רץ ב-ui.js (DC.ui.fight), והכללים ב-journey.js.
(function(){
const J=DC.journey, T=DC.str, L=T.j, { classes, cards, icon }=DC, $=s=>document.querySelector(s), app=$('#app');
const KEY='dragon-cards-journey', MARK='dragon-cards-before-lock';
// run = ההתקדמות (journey.js). tips: off = בלי הסברים, seen = כמה פעמים כל הסבר הוצג. מי שעשה את הפעולה לא רואה אותו שוב
// note = שמירה מגרסה קודמת שלא התאימה: מה לא התאים, עד שמאשרים
// replay = שמירה של "לשחק שוב את ההדרכה", בלי לגעת בהתקדמות. tips.glow = מה שנפתח ועוד לא השתמשו בו
const data={ run:null, tips:{ off:0, seen:{}, glow:[] }, note:null, replay:null };
// v של המסע = הגרסה שכתבה אותו אחרונה. לפיה (DC.saves) יודעים אם הוא עדיין מתאים
const save=()=>{ if(data.run) data.run.v=DC.version; try{ localStorage.setItem(KEY,JSON.stringify(data)); }catch(e){} };
// שמירה שלא מתאימה לא נמחקת: עותק שלה נשאר בצד
const shelve=(v,raw)=>{ try{ localStorage.setItem(`${KEY}-old-${v||'x'}-${Date.now()}`,raw); }catch(e){} };
const fitsRun=r=>r.id==='j1'&&DC.saves.includes(r.v)&&Array.isArray(r.got)&&r.got.every(J.reward)&&r.next>=0&&r.next<=J.FIGHTS.length&&(r.pick===null||!!J.REWARDS[r.pick]);
const fitsSnap=s=>{ try{ const F=J.FIGHTS[s.fi]; return DC.ui.fits(s)&&!!F&&!F.soon&&s.S.p.every(P=>P.st.every(x=>DC.statuses[x.id]))&&s.S.zones.every(z=>DC.zones[z.id]); }catch(e){ return false; } };
// מי ששיחק לפני שייכנסו נעילות לדמויות. בגרסה הבאה זה מה שמשאיר לו הכול פתוח
const mark=()=>{ try{ if(!localStorage.getItem(MARK)) localStorage.setItem(MARK,DC.version); }catch(e){} };
function boot(hot){ let raw=null, x=null; try{ raw=localStorage.getItem(KEY); x=JSON.parse(raw); }catch(e){} const broken=!!raw&&!x; x??=hot; if(x?.tips) data.tips={ off:x.tips.off?1:0, seen:x.tips.seen||{}, glow:x.tips.glow||[] }; data.note=x?.note||null; data.replay=x?.replay&&fitsSnap(x.replay)?x.replay:null;
  const r=x?.run;
  if(r&&fitsRun(r)){ data.run=r; if(r.snap&&!fitsSnap(r.snap)){ shelve(r.v,raw??JSON.stringify(x)); r.snap=null; data.note={ k:'fight' }; save(); } }
  else if(r||broken){ shelve(r?.v,raw??JSON.stringify(x)); data.note={ k:'run', v:r?.v||'' }; save(); }
  try{ if(Object.keys(localStorage).some(k=>k.startsWith('dragon-cards'))) mark(); }catch(e){} }
const copy=x=>JSON.parse(JSON.stringify(x)), fig=f=>DC.ui.figure(f);
// ---------- מסכים ----------
const screen=(cls,html)=>{ DC.ui.leave(); app.innerHTML=`<div class="screen jr ${cls}">${html}</div>`; };
const on=(q,f)=>{ const b=$(q); if(b) b.onclick=f; };
const button=()=>{ const r=data.run, going=r&&(r.next>0||r.pick!==null||r.snap)&&!r.over; return `<button class="jbtn" id="jr">${fig('fighter')}<span><b>${L.title}</b><small>${going?L.cont:L.sub}</small></span></button>`; };
const playable=i=>!!J.FIGHTS[i]&&!J.FIGHTS[i].soon;
// שמירה ממסך בחירת השיפור של 0.11.2: ממשיכים ישר לקרב הבא
function open(){ const run=data.run??=J.newRun(); save(); if(run.pick!==null&&!J.PICK){ run.next=run.pick+1; run.pick=null; save(); if(playable(run.next)&&!run.over) return play(run.next); } map(); }
function map(){ const run=data.run, lvl=J.LEVELS[Math.min(run.next,J.LEVELS.length-1)];
  const row=(f,i)=>{ const done=i<run.next, cur=!run.over&&i===run.next&&!f.soon, going=run.snap?.fi===i;
    return `<li class="${done?'done':cur?'cur':f.soon?'soon':'wait'}" data-f="${f.id}"><b class="n">${done?'✓':i+1}</b>${f.look?fig(f.look):'<span class="jq" aria-hidden="true">?</span>'}<div class="jt"><h3><bdi>${f.name}</bdi></h3><p>${f.teach}</p></div>${cur?`<div class="act"><button class="btn fight">${going?L.resume:L.fight}</button>${i===0&&!going?`<button class="chip skip">${L.skip}</button>`:''}</div>`:`<span class="st">${f.soon?L.soon:done?L.done:''}</span>`}${i===0&&(done||run.noLesson)?`<button class="chip replay">${L.replay}</button>`:''}</li>`; };
  const n=data.note, note=n?`<div class="jnote" role="status"><span>${n.k==='run'?L.oldRun(n.v):L.oldFight}</span><button id="jnok">${L.gotIt}</button></div>`:'';
  screen('jmap',`<h1>${L.title}</h1>${note}<section class="jbox jhero">${fig(J.HERO)}<div class="jlv"><b>${lvl}</b><small>${L.open}</small></div><div class="jgear"><div class="jsec ${run.second?'':'no'}">${icon('heal')}<span>${L.second}: ${run.second?L.has:L.used}</span></div></div></section>${run.over?`<p class="jh">${L.over}</p>`:''}<ol class="jfights">${J.FIGHTS.map(row).join('')}</ol><div class="row"><button class="btn alt" id="back">${L.back}</button><button class="chip" id="restart">${run.over?L.new:L.restart}</button></div>`);
  on('.jfights .fight',()=>play(run.next)); on('.jfights .skip',()=>{ J.won(run); save(); map(); }); on('.jfights .replay',replay); on('#back',()=>DC.ui.menu()); on('#restart',restart); on('#jnok',()=>{ data.note=null; save(); $('.jnote').remove(); }); }
const fresh=()=>{ data.run=J.newRun(); data.tips.seen={}; data.tips.glow=[]; data.replay=null; data.note=null; save(); map(); };
function restart(){ const r=data.run; if(r.over||(!r.next&&!r.snap&&r.pick===null)) return fresh(); const m=DC.ui.modal(L.restart,`<p>${L.sure}</p><div class="row"><button class="btn alt" id="yes">${L.yes}</button></div>`); m.querySelector('#yes').onclick=()=>{ m.remove(); fresh(); }; }
// כל מה שעליית הרמה נותנת, מהנתונים של הדמות. כל שורה נפתחת להסבר
function gains(a,b){ const K=classes[J.HERO], F=K.features.filter(f=>f.lvl>a&&f.lvl<=b), sum=k=>F.reduce((n,f)=>n+(f[k]||0),0), res=T.res[K.slots?.kind||'slot'], P={ cls:J.HERO, lvl:b, st:[] };
  const rows=F.filter(f=>f.name&&!f.mod?.hidden).map(f=>[f.icon,f.name,f.text]);
  rows.push(['heal',L.moreHp(K.hpUp*(b-a)+sum('hp')),L.hpText]); if(K.slots&&sum('slots')) rows.push([K.slots.kind||'slot',L.more(sum('slots'),res.name),res.tip]);
  for(const id of [...new Set(DC.decks[J.HERO])]) if(cards[id].level>a&&cards[id].level<=b) rows.push([cards[id].icon,cards[id].name,DC.ui.describe(P,cards[id])]);
  return rows; }
function victory(fi){ const F=J.FIGHTS[fi], a=J.LEVELS[fi], b=J.LEVELS[fi+1], more=playable(fi+1);
  screen('jwin',`<h2>${L.won(F.win||F.name)}</h2><div class="jup"><div class="jlv big"><b>${b}</b></div></div><p class="jh">${L.up(b)}</p><ul class="jgains">${gains(a,b).map(([i,n,t])=>`<li><button aria-expanded="false">${icon(i)}<bdi>${n}</bdi></button><p hidden>${t}</p></li>`).join('')}</ul>${fi===1&&!data.tips.off?`<p class="jwarm">${L.warm}</p>`:''}<button class="btn" id="tonext">${more?L.toNext:L.toMap}</button>`);
  app.querySelectorAll('.jgains button').forEach(x=>x.onclick=()=>{ const p=x.nextElementSibling; p.hidden=!p.hidden; x.setAttribute('aria-expanded',!p.hidden); });
  on('#tonext',()=>more?play(fi+1):map()); }
function defeat(fi){ const run=data.run, F=J.FIGHTS[fi];
  screen('jlose',`<h2>${run.over?L.over:L.lose}</h2>${fig(F.look)}<p class="jh">${run.over?L.overText:L.again}</p><div class="row"><button class="btn" id="retry">${run.over?L.new:L.retry}</button><button class="btn alt" id="tomap">${L.toMap}</button></div>`);
  on('#retry',()=>run.over?fresh():play(fi)); on('#tomap',map); }
// ---------- קרב ----------
// השיעור: רק בקרב 1, לפני שניצחו אותו, וכשההסברים דלוקים
function play(fi){ const run=data.run, F=J.FIGHTS[fi], old=run.snap?.fi===fi?copy(run.snap):null; mark(); start(); data.note=null;
  const S=old?old.S:J.create(run,fi,Math.random()*2**31|0,{ log:1, lesson:fi===0&&!run.next&&!run.noLesson&&!data.tips.off });
  DC.ui.fight(S,hooks(fi,F),old); }
function replay(){ const F=J.FIGHTS[0], old=data.replay?copy(data.replay):null; if(data.tips.off){ data.tips.off=0; save(); } start();
  DC.ui.fight(old?old.S:J.create(J.newRun(),0,Math.random()*2**31|0,{ log:1, lesson:1 }),hooks(0,F,1),old); }
const start=()=>{ cur=null; shownAt=''; allow=null; fight=null; };
// replay = ההדרכה שוב: נשמרת בצד, ולא משנה את ההתקדמות
function hooks(fi,F,replay){ fight={ fi, F, replay }; return { open:J.LEVELS[fi], keep:F.keep?.length||0,
  save:x=>{ const y=x?{ ...copy(x), fi }:null; if(replay) data.replay=y; else data.run.snap=y; save(); },
  // התוצאה נשמרת מיד, והמסך מתחלף אחרי רגע כדי שרואים את הסוף
  end:win=>{ const run=data.run; start(); if(replay) data.replay=null; else if(win) J.won(run); else { J.lost(run); if(!fi) run.noLesson=1; } save(); const at=DC.ui.S; setTimeout(()=>{ if(DC.ui.S===at) replay?map():win?victory(fi):defeat(fi); },1100*DC.speed); },
  quit:()=>{ start(); map(); }, rows, bind, render:c=>render(F,c), ask:(m,q)=>ask(F,m,q), acted, before, after,
  brain:S=>J.scripted(S)?J.goblinScript:null }; }
// ---------- נפתח לך ----------
// אנימציה אחת לדבר חדש: גדול באמצע, ואז עף למקום הקבוע שלו ונשאר זוהר עד השימוש הראשון. אף פעם לא שתיים יחד
let showing=null;
const seenNew=k=>!!data.tips.seen['new:'+k];
function unlock(x){ if(showing) return; const calm=matchMedia('(prefers-reduced-motion:reduce)').matches, n=document.createElement('div'); n.className='unl'; n.setAttribute('role','status');
  n.innerHTML=`<div class="ubx"><small>${L.new.title}</small><span class="uic">${icon(x.icon)}</span><h3><bdi>${x.name}</bdi></h3><p>${x.text}</p></div>`; app.append(n); showing=n; DC.sound.play('unlock');
  let timer=0; const done=()=>{ if(showing!==n) return; showing=null; clearTimeout(timer); const live=n.isConnected; n.remove(); if(!live) return; data.tips.seen['new:'+x.key]=1; if(x.glow) data.tips.glow.push({ q:x.at, ids:x.glow }); save(); DC.ui.redraw(); };
  const fly=()=>{ const to=document.querySelector(x.at)?.getBoundingClientRect(), box=n.querySelector('.ubx'), from=box.getBoundingClientRect(); if(calm||!to||!box.animate) return done();
    n.classList.add('go'); box.animate([{ transform:'none', opacity:1 },{ transform:`translate(${to.left+to.width/2-from.left-from.width/2}px,${to.top+to.height/2-from.top-from.height/2}px) scale(.15)`, opacity:.4 }],{ duration:400*DC.speed, easing:'ease-in', fill:'forwards' }); timer=setTimeout(done,400*DC.speed); };
  n.onclick=done; timer=setTimeout(fly,(calm?1500:1100)*DC.speed); }
// עליית רמה באמצע קרב: כל יכולת חדשה לחוד, ואז כל הקלפים החדשים יחד
function levelNew(F,c){ const P=c.V.p[c.ME], from=J.LEVELS[fight.fi];
  for(const f of classes[J.HERO].features) if(f.lvl>from&&f.lvl<=P.lvl&&!seenNew(f.id)) return { key:f.id, icon:f.icon, name:f.name, text:f.text, at:f.use?`.ab[data-x=${f.use}]`:'.pan.me .lvb', glow:[f.use||'e'] };
  const ids=[...new Set(DC.decks[J.HERO])].filter(id=>cards[id].level>from&&cards[id].level<=P.lvl), key='cards:'+P.lvl, got=ids.filter(id=>!seenNew('card:'+id));
  if(!got.length) return null; for(const id of got) data.tips.seen['new:card:'+id]=0;
  return { key, ids:got, icon:'cards', name:L.new.cards, text:`<bdi>${got.map(id=>cards[id].name).join(', ')}</bdi>`, at:'.hand', glow:null }; }
function levelShow(F,c){ const x=levelNew(F,c); if(!x) return false; if(x.ids){ for(const id of x.ids) data.tips.seen['new:card:'+id]=1; data.tips.glow.push(...x.ids.map(id=>({ q:`.hand .card[data-id=${id}]`, ids:[id] }))); } unlock(x); return true; }
const glow=()=>{ document.querySelectorAll('.fresh').forEach(x=>x.classList.remove('fresh')); for(const g of data.tips.glow) document.querySelectorAll(g.q).forEach(x=>x.classList.add('fresh')); };
const used=a=>{ const id=a.k==='e'?'e':a.k==='m'?'move':a.id, n=data.tips.glow.length; data.tips.glow=data.tips.glow.filter(g=>!g.ids.includes(id)); if(n!==data.tips.glow.length) save(); };
// ---------- השיעור ----------
// בכל שלב רק מה שמסומן פתוח (allow). התפריט, "לדלג על ההדרכה" והאנימציה תמיד פתוחים. נגיעה אחרת מבליטה שוב את הסימון
let allow=null, fight=null;
const ALWAYS='.mn,.snd,.lg,.modal,.tip,.unl';
// מה מוסתר לפני שלומדים אותו: [מה, מאיזה שלב הוא מופיע]
const HIDE=[['move',1],['sword',2],['wind',4],['hand',5],['charge',11]];
const step=()=>J.LESSON.steps[DC.ui.S?.les?.i];
function before(a){ const S=DC.ui.S; if(!S.les||!J.scripted(S)) return; const d=J.LESSON.dice[S.round]?.[a.id]; if(d) S.fix=d.slice(); }
function after(a){ used(a); const S=DC.ui.S, st=S.les&&step(); if(!st) return; if(st.open){ delete S.les; return clearLesson(); }
  if(st.free?!S.p[0].a||a.k==='e':st.a&&st.a.k===a.k&&st.a.id===a.id) S.les.i++; }
function clearLesson(){ allow=null; const g=$('.game'); if(g){ g.classList.remove('les'); delete g.dataset.h; delete g.dataset.eco; } unhint(); document.querySelectorAll('.tip').forEach(x=>x.remove()); }
function advance(){ const S=DC.ui.S; S.les.i++; DC.ui.keep(); DC.ui.redraw(); }
const q=s=>[...document.querySelectorAll(s)];
function lesson(c){ const S=DC.ui.S, g=$('.game'), st=step(); if(!g||!st) return;
  const i=S.les.i; g.dataset.h=HIDE.filter(([,at])=>i<at||i===at&&st.new&&!seenNew(st.new)).map(x=>x[0]).join(' ');
  unhint(); if(c.V.turn!==c.ME||!c.ready){ q('.tip').forEach(x=>x.remove()); allow=c.V.turn===c.ME?allow:null; return; }
  g.classList.toggle('les',!st.open); glow();
  if(st.new&&!seenNew(st.new)){ q('.tip').forEach(x=>x.remove()); allow=[]; const [name,text]=st.new==='move'?L.new.move(E.speed(c.V.p[c.ME])):L.new[st.new], ic={ move:'m', sword:'sword', wind:'heal', hand:'sword', handaxe:'axe', charge:'leap' }[st.new], at=st.new==='hand'?'.hand .card[data-id=heavy]':st.new==='handaxe'?'.hand .card[data-id=handaxe]':`.ab[data-x=${st.new}]`;
    return unlock({ key:st.new, icon:ic, name, text, at, glow:[st.new==='hand'?'heavy':st.new] }); }
  if(st.open) allow=null; else marks(c,st);
  lessonTip(st,c); }
// מה מסומן ופתוח בשלב הזה
function marks(c,st){ const V=c.V, hint=[], open=[], node=s=>document.querySelector(s), cellOf=w=>node(`.cell[data-p="${V.p[w].pos}"]`);
  // הבחירה מהממשק, לא מהמסך: render בונה את הכפתורים מחדש
  const a=DC.ui.picked, sel=a?node(a.k==='c'?`.hand .card[data-i="${a.i}"]`:`.ab[data-x="${a.k==='m'?'move':a.id}"]`):null; sel?.classList.add('sel');
  if(st.info){ if(st.t==='eco') $('.game').dataset.eco=1; }
  else if(st.free){ delete $('.game').dataset.eco; const foes=V.p.map((P,w)=>w).filter(w=>w!==c.ME&&V.p[w].hp>0), adj=E.moves(V,c.ME).filter(m=>foes.some(w=>E.dist(m.to,V.p[w].pos)===1)).map(m=>node(`.cell[data-p="${m.to}"]`));
    const moving=a?.k==='m', mv=adj.length?node('.ab[data-x=move]'):null, hit=[node('.ab[data-x=sword]'),node('.hand .card[data-id=heavy]')];
    // מסמנים רק מה שאפשר לבצע מהמקום הזה. כשאין יריב צמוד: קודם Move
    const can=foes.some(w=>E.dist(V.p[c.ME].pos,V.p[w].pos)===1), goal=q('.cell.tgt,.cell.tgt2');
    open.push(...(can?hit:[]),mv,...q('.sheet .go'),...q('.sheet .x'),...q('.fc'),...(moving?adj:foes.map(cellOf)));
    if(moving) hint.push(...adj); else if(sel&&goal.length) hint.push(...goal,...q('.sheet .go')); else hint.push(...(can?[...hit,mv]:[mv])); }
  else if(st.a.k==='e'){ const b=node('.endb'); hint.push(b); open.push(b); }
  else if(st.a.k==='m'){ const to=node(`.cell[data-p="${st.a.to}"]`), b=node('.ab[data-x=move]'); if(!sel) return b.click(); hint.push(to); open.push(to); }
  else { const card=st.a.k==='c', b=node(card?`.hand .card[data-id=${st.a.id}]`:`.ab[data-x=${st.a.id}]`), on=sel&&(card?sel.dataset.id===st.a.id:sel.dataset.x===st.a.id); if(!b) return;
    if(on&&st.a.t!==undefined&&c.FOE!==st.a.t) return DC.ui.target(st.a.t);
    open.push(b); if(!on) hint.push(b); else if(st.a.t!==undefined){ const at=cellOf(st.a.t); hint.push(at,node('.sheet .ov')); open.push(at); } else { hint.push(node('.sheet .go')); open.push(node('.sheet .go')); } }
  for(const x of hint) x?.classList.add('hint'); allow=open.filter(Boolean); }
// ההסבר של השלב, במקום של ההסברים
function lessonTip(st,c){ const stuck=st.free&&!c.V.p.some((P,w)=>w!==c.ME&&P.hp>0&&DC.engine.dist(P.pos,c.V.p[c.ME].pos)===1), t=st.sel&&DC.ui.picked?st.sel:stuck?'freeMove':st.t, key=DC.ui.S.les.i+':'+t;
  // כשחלונית פתוחה היא מכסה את הפאנל, אז ההסבר עובר לתוכה במקום הטקסט של הקלף
  const inSheet=document.querySelector('.sheet:not(.stepbar) .tx'), pan=inSheet||$(low.matches?'.pan.foe':'.pan.me'); let n=pan.querySelector('.tip');
  if(!n||n.dataset.id!==key){ q('.tip').forEach(x=>x.remove()); n=document.createElement('div'); n.className='tip ls'; n.dataset.id=key; n.setAttribute('role','status');
    n.innerHTML=`<span>${L.les[t]}</span>${st.info?`<button class="nx">${L.les.next}</button>`:''}${st.open?'':`<button class="sk">${L.les.skip}</button>`}`;
    n.onclick=e=>e.stopPropagation(); const nx=n.querySelector('.nx'), sk=n.querySelector('.sk'); if(nx) nx.onclick=e=>{ e.stopPropagation(); advance(); }; if(sk) sk.onclick=e=>{ e.stopPropagation(); skip(); }; !inSheet&&low.matches?pan.append(n):pan.prepend(n); }
  if(st.info) n.querySelector('.nx').classList.add('hint'); }
// דילוג: הקרב הרגיל מההתחלה. ב"שוב" פשוט חוזרים למסך המסע
function skip(){ const r=fight?.replay; start(); if(r){ data.replay=null; save(); return map(); } data.run.noLesson=1; data.run.snap=null; save(); play(0); }
document.addEventListener('click',e=>{ if(!allow||!e.isTrusted||!$('.game')||e.target.closest(ALWAYS)||allow.some(x=>x.contains(e.target))) return; e.stopImmediatePropagation(); e.preventDefault(); q('.game .hint').forEach(x=>{ x.classList.remove('hint'); void x.offsetWidth; x.classList.add('hint'); }); },true);
// בחירה שנפתחה או נסגרה משנה את הסימון
document.addEventListener('click',()=>setTimeout(()=>{ if(DC.ui.S?.les&&!showing&&$('.game')) DC.ui.redraw(); },0));
// ---------- הסברים ----------
// בקרב 1 במקום ההסברים יש שיעור. כל אחד: מתי הוא רלוונטי, מה לסמן, ומה סוגר אותו. מי שהתעלם רואה אותו עוד פעם אחת, בתור אחר
const E=DC.engine, adj=(V,a,b)=>E.dist(V.p[a].pos,V.p[b].pos)===1;
const TIPS={
  wizard:['react','adv'] };
const TIP={
  adv:{ want:c=>c.V.p[c.ME].a&&c.V.p[c.FOE].st.some(s=>s.id==='prone')&&adj(c.V,c.ME,c.FOE), at:['.ab[data-x=sword]'], done:(a,d)=>d&&d.cost.includes('a') },
};
let cur=null, text='';
const SHOWS=2, DONE=9;
let shownAt='';
const unhint=()=>{ document.querySelectorAll('.pan>.tip').forEach(x=>x.remove()); document.querySelectorAll('.hint').forEach(x=>x.classList.remove('hint')); };
const off=()=>{ data.tips.off=1; data.tips.glow=[]; cur=null; save(); unhint(); document.querySelectorAll('.tip,.fresh').forEach(x=>x.matches('.tip')?x.remove():x.classList.remove('fresh')); showing?.remove(); showing=null; if(DC.ui.S?.les) skip(); };
const tipBox=t=>{ const n=document.createElement('div'); n.className='tip'; n.setAttribute('role','status'); n.innerHTML=`<span>${t}</span><button>${L.noTips}</button>`; n.querySelector('button').onclick=e=>{ e.stopPropagation(); off(); }; return n; };
// ההסבר מעל היד. במסך נמוך אין שם מקום בלי לכווץ את המשבצות, אז הוא מכסה לרגע את השורה התחתונה של היריבים
const low=matchMedia('(max-width:899px) and (max-height:800px)');
function draw(){ const pan=$(low.matches?'.pan.foe':'.pan.me'), old=pan?.querySelector('.tip'); if(!cur||!pan){ unhint(); return; }
  if(!old||old.dataset.id!==cur){ old?.remove(); const n=tipBox(text); n.dataset.id=cur; low.matches?pan.append(n):pan.prepend(n); }
  document.querySelectorAll('.hint').forEach(x=>x.classList.remove('hint')); for(const q of TIP[cur].at) document.querySelectorAll(q).forEach(x=>x.classList.add('hint')); }
function render(F,c){ if(DC.ui.S?.les&&!data.tips.off) return lesson(c); if($('.game.les')) clearLesson(); if(data.tips.off) return unhint(); glow(); if(c.V.turn!==c.ME){ cur=null; return unhint(); }
  if(c.ready&&(showing||levelShow(F,c))){ cur=null; q('.tip').forEach(x=>x.remove()); return unhint(); }
  if(c.ready&&!cur){ const id=(TIPS[F.id]||[]).find(id=>TIP[id]&&(data.tips.seen[id]||0)<SHOWS&&TIP[id].want(c)); if(id){ cur=id; text=TIP[id].text?.(c)??L.tip[id]; if(shownAt!==id+':'+c.V.round){ shownAt=id+':'+c.V.round; data.tips.seen[id]=(data.tips.seen[id]||0)+1; save(); } } }
  draw(); }
function acted(a,def){ if(cur&&TIP[cur].done(a,def)){ data.tips.seen[cur]=DONE; save(); cur=null; unhint(); } }
// Brace: ההסבר בתוך חלון ה-Reaction, כי הוא מכסה את המשחק
function ask(F,m,q){ if(data.tips.off||data.tips.seen.react||!(TIPS[F.id]||[]).includes('react')||q.on!=='damage'||!q.opts?.includes('brace')) return; data.tips.seen.react=1; save(); m.querySelector('h2').after(tipBox(L.tip.react)); m.querySelector('.card[data-id=brace]')?.classList.add('hint'); }
// בתפריט ☰: להדליק ולכבות. הדלקה מחזירה גם את מה שכבר הוצג
const rows=()=>`${DC.ui.S?.les?`<button class="chip sk">${L.les.skip}</button>`:''}<div class="rset tset" role="group" aria-label="${L.tips}"><h3>${L.tips}</h3>${['on','off'].map(k=>`<button data-k="${k}" aria-pressed="${!data.tips.off===(k==='on')}">${L[k]}</button>`).join('')}</div>`;
const bind=m=>{ const sk=m.querySelector('.sk'); if(sk) sk.onclick=()=>{ m.remove(); skip(); }; m.querySelectorAll('.tset button').forEach(b=>b.onclick=()=>{ if(b.dataset.k==='on'){ if(data.tips.off){ data.tips.off=0; data.tips.seen={}; save(); } } else off(); b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b)); }); };
DC.journeyUI={ button, open, boot, mark, kept:()=>data, get run(){ return data.run; }, get tips(){ return data.tips; } };
})();
