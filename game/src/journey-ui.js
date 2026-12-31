// מסכי המסע, שמירת ההתקדמות וההסברים. הקרב עצמו רץ ב-ui.js (DC.ui.fight), והכללים ב-journey.js.
(function(){
const J=DC.journey, T=DC.str, L=T.j, { classes, cards, icon }=DC, $=s=>document.querySelector(s), app=$('#app');
const KEY='dragon-cards-journey', MARK='dragon-cards-before-lock';
// run = ההתקדמות (journey.js). tips: off = בלי הסברים, seen = כמה פעמים כל הסבר הוצג. מי שעשה את הפעולה לא רואה אותו שוב
// note = שמירה מגרסה קודמת שלא התאימה: מה לא התאים, עד שמאשרים
// replay = קרב באמצע של "לשחק שוב" (fi = איזה קרב), בלי לגעת בהתקדמות. tips.glow = מה שנפתח ועוד לא השתמשו בו
const data={ run:null, tips:{ off:0, seen:{}, glow:[], n:0 }, note:null, replay:null };
// v של המסע = הגרסה שכתבה אותו אחרונה. לפיה (DC.saves) יודעים אם הוא עדיין מתאים
const save=()=>{ if(data.run) data.run.v=DC.version; try{ localStorage.setItem(KEY,JSON.stringify(data)); }catch(e){} };
// שמירה שלא מתאימה לא נמחקת: עותק שלה נשאר בצד
const shelve=(v,raw)=>{ try{ localStorage.setItem(`${KEY}-old-${v||'x'}-${Date.now()}`,raw); }catch(e){} };
const fitsRun=r=>r.id==='j1'&&DC.saves.includes(r.v)&&Array.isArray(r.got)&&r.got.every(J.reward)&&r.next>=0&&r.next<=J.FIGHTS.length&&(r.pick===null||!!J.REWARDS[r.pick]);
// שיעור מתסריט ישן (0.12): מתור 4 הוא כבר קרב רגיל וממשיך, ולפני זה הלוח והשלבים לא מתאימים
const oldLesson=s=>!!s.S?.les&&s.S.les.v!==J.LESSON.v;
const fitsSnap=s=>{ try{ if(oldLesson(s)){ if(s.S.round<=3) return false; delete s.S.les; } const F=J.FIGHTS[s.fi]; return DC.ui.fits(s)&&!!F&&!F.soon&&s.S.p.every(P=>P.st.every(x=>DC.statuses[x.id]))&&s.S.zones.every(z=>DC.zones[z.id]); }catch(e){ return false; } };
// מי ששיחק לפני שייכנסו נעילות לדמויות. בגרסה הבאה זה מה שמשאיר לו הכול פתוח
const mark=()=>{ try{ if(!localStorage.getItem(MARK)) localStorage.setItem(MARK,DC.version); }catch(e){} };
function boot(hot){ let raw=null, x=null; try{ raw=localStorage.getItem(KEY); x=JSON.parse(raw); }catch(e){} const broken=!!raw&&!x; x??=hot; if(x?.tips) data.tips={ off:x.tips.off?1:0, seen:x.tips.seen||{}, glow:x.tips.glow||[], n:x.tips.n||0 }; data.note=x?.note||null; data.replay=x?.replay&&fitsSnap(x.replay)?x.replay:null; const lost=!!x?.replay&&!data.replay; if(lost) shelve(x.replay.v,raw??JSON.stringify(x));
  const r=x?.run;
  if(r&&fitsRun(r)){ data.run=r; delete r.over; delete r.second; /* עד 0.19: מי שהמסע שלו נגמר חוזר לקרב שבו הפסיד */ if(r.snap&&!fitsSnap(r.snap)){ shelve(r.v,raw??JSON.stringify(x)); r.snap=null; data.note={ k:'fight' }; save(); } else if(lost){ data.note={ k:'fight' }; save(); } }
  else if(r||broken){ shelve(r?.v,raw??JSON.stringify(x)); data.note={ k:'run', v:r?.v||'' }; save(); }
  try{ const r2=JSON.parse(localStorage.getItem('dragon-cards-j2')||'null')?.run; if(data.run?.next||data.run?.snap||r2?.next||r2?.snap||localStorage.getItem('dragon-cards-save')||localStorage.getItem('dragon-cards-duo')) mark(); }catch(e){} }
const copy=x=>JSON.parse(JSON.stringify(x)), fig=f=>DC.ui.figure(f);
// ---------- מסכים ----------
// back = לאן חוזרים, בכפתור החזרה של הטלפון
const screen=(cls,html,back)=>{ DC.ui.leave(); DC.ui.nav(back||(()=>DC.ui.menu())); app.innerHTML=`<div class="screen jr ${cls}">${html}</div>`; };
const on=(q,f)=>{ const b=$(q); if(b) b.onclick=f; };
// going = יש קרב שמור. known = שיחקו כאן כבר
const going=()=>!!(data.run?.snap||data.replay), known=()=>{ try{ if(localStorage.getItem(MARK)) return true; }catch(e){} return !!(data.run?.next||data.run?.snap); };
const playable=i=>!!J.FIGHTS[i]&&!J.FIGHTS[i].soon;
// שמירה ממסך בחירת השיפור של 0.11.2: ממשיכים ישר לקרב הבא
function open(){ const run=data.run??=J.newRun(); save(); if(run.pick!==null&&!J.PICK){ run.next=run.pick+1; run.pick=null; save(); } map(); }
function map(){ const run=data.run, lvl=J.LEVELS[Math.min(run.next,J.LEVELS.length-1)];
  const row=(f,i)=>{ const done=i<run.next, cur=i===run.next&&!f.soon, going=run.snap?.fi===i;
    return `<li class="${done?'done':cur?'cur':f.soon?'soon':'wait'}" data-f="${f.id}"><b class="n">${done?'✓':i+1}</b>${f.look?fig(f.look):'<span class="jq" aria-hidden="true">?</span>'}<div class="jt">${cur?`<em>${L.nextFight}</em>`:''}<h3><bdi>${f.name}</bdi></h3><p>${f.teach}</p></div>${cur?`<div class="act"><button class="btn fight">${going?L.resume:L.fight}</button>${i===0&&!going?`<button class="chip skip">${L.skip}</button>`:''}</div>`:done&&!f.soon?`<button class="chip re" data-i="${i}">${data.replay?.fi===i?L.resume:L.re}</button>`:`<span class="st">${f.soon?L.soon:''}</span>`}${i===0&&!done&&run.noLesson?`<button class="chip replay">${L.replay}</button>`:''}</li>`; };
  const n=data.note, note=n?`<div class="jnote" role="status"><span>${n.k==='run'?L.oldRun(n.v):L.oldFight}</span><button id="jnok">${L.gotIt}</button></div>`:'';
  screen('jmap',`<h1>${L.title}</h1>${note}<section class="jbox jhero">${fig(J.HERO)}<div class="jlv"><b>${lvl}</b><small>${L.open}</small></div></section>${run.next>=J.FIGHTS.length?`<p class="jh">${L.end.done}</p>`:''}<ol class="jfights">${J.FIGHTS.map(row).join('')}</ol><div class="row"><button class="btn alt" id="back">${L.back}</button><button class="chip" id="restart">${L.restart}</button></div>`);
  $('.jfights .cur')?.scrollIntoView({ block:'nearest' }); on('.jfights .fight',()=>play(run.next)); on('.jfights .skip',()=>{ J.won(run); save(); map(); }); on('.jfights .replay',()=>replay(0)); app.querySelectorAll('.jfights .re').forEach(b=>b.onclick=()=>replay(+b.dataset.i)); on('#back',()=>DC.ui.menu()); on('#restart',restart); on('#jnok',()=>{ data.note=null; save(); $('.jnote').remove(); }); }
const fresh=()=>{ data.run=J.newRun(); data.tips.seen={}; data.tips.glow=[]; data.replay=null; data.note=null; save(); map(); };
function restart(){ const r=data.run; if(!r.next&&!r.snap&&r.pick===null) return fresh(); const m=DC.ui.modal(L.restart,`<p>${L.sure}</p><div class="row"><button class="btn alt" id="yes">${L.yes}</button></div>`); m.querySelector('#yes').onclick=()=>{ m.remove(); fresh(); }; }
// כל מה שעליית הרמה נותנת, מהנתונים של הדמות. כל שורה נפתחת להסבר
// cls ו-D: לקרב צוות של מסע 2 (המספרים והקלפים של 2 נגד 2)
function gains(a,b,cls=J.HERO,D=DC,fresh){ const { classes, cards }=D, K=classes[cls], F=K.features.filter(f=>f.lvl>a&&f.lvl<=b), sum=k=>F.reduce((n,f)=>n+(f[k]||0),0), res=T.res[K.slots?.kind||'slot'], P={ cls, lvl:b, st:[] };
  const rows=F.filter(f=>f.name&&!f.mod?.hidden).map(f=>[f.icon,f.name,f.text]);
  rows.push(['heal',L.moreHp(K.hpUp*(b-a)+sum('hp')),L.hpText]); if(K.slots&&sum('slots')) rows.push([K.slots.kind||'slot',L.more(sum('slots'),res.name),res.tip]);
  for(const id of fresh||new Set(D.decks[cls])) if(fresh||cards[id].level>a&&cards[id].level<=b) rows.push([cards[id].icon,cards[id].name,DC.ui.describe(P,cards[id])]);
  return rows; }
function victory(fi){ const F=J.FIGHTS[fi]; winScreen({ name:F.win||F.name, a:J.LEVELS[fi], b:J.LEVELS[fi+1], warm:fi===1&&!data.tips.off, go:map }); }
// המסך של ניצחון, גם במסע 2. a, b = הרמה לפני ואחרי. בלי עליית רמה: הגיבור ומשפט אחד (next)
// team = כמה דמויות עלו יחד: רשימה לכל אחת
// title = כותרת אחרת, bye = דמות שנשארת ומה שהיא אומרת, fresh(cls) = הקלפים החדשים בחפיסה של הקרב הבא. דמות אחת שעלתה: רשימה אחת בלי כותרת
function winScreen({ name, a, b, warm, next, go, team, title, bye, fresh }){ const one=team?.length===1, D2=DC.duo, rows=c=>list(gains(a,b,c,D2,fresh?.(c))); const up=b>a, head=`<h2>${title||L.won(name)}</h2>${bye?`<section class="bye">${fig(bye.cls)}<div class="spk in"><p>${bye.say}</p></div></section>`:''}`, list=l=>`<ul class="jgains">${l.map(([i,n,t])=>`<li><button aria-expanded="false">${icon(i)}<bdi>${n}</bdi></button><p hidden>${t}</p></li>`).join('')}</ul>`;
  screen('jwin'+(bye?' wbye':''),!up?`${head}${fig(J.HERO)}<p class="jh">${next||''}</p><button class="btn" id="tonext">${L.toMap}</button>`:`${head}<div class="jup"><div class="jlv big"><b>${b}</b></div></div><p class="jh">${team&&!one?L.upAll(b):L.up(b)}</p>${one?rows(team[0]):team?`<div class="jteam">${team.map(c=>`<section>${fig(c)}<h3>${DC.duo.classes[c].name}</h3>${rows(c)}</section>`).join('')}</div>`:list(gains(a,b))}${warm?`<p class="jwarm">${L.warm}</p>`:''}<button class="btn" id="tonext">${L.toMap}</button>`);
  app.querySelectorAll('.jgains button').forEach(x=>x.onclick=()=>{ const p=x.nextElementSibling; const open=p.hidden; app.querySelectorAll('.jgains p').forEach(q=>{ q.hidden=true; q.previousElementSibling.setAttribute('aria-expanded',false); }); p.hidden=!open; x.setAttribute('aria-expanded',open); });
  on('#tonext',go); }
// אחרי הקרב האחרון. ההתקדמות נשארת, ו'מסע חדש' מוחק אותה כמו במסך המסע
function ending(){ screen('jend',`<h2>${L.end.title}</h2>${fig(J.HERO)}<p class="jh">${L.end.text}<br>${L.end.lvl(E.MAXLVL)}</p><ul class="jfoes">${J.FIGHTS.map(f=>`<li>${fig(f.look)}<bdi>${f.name}</bdi><b>✓</b></li>`).join('')}</ul><div class="row"><button class="btn" id="tomap">${L.toMap}</button></div>`);
  on('#tomap',map); }
// ניצחון בקרב חוזר: בלי רמה ובלי קלפים, כי ההתקדמות לא השתנתה
const rewon=(F,a,go,x)=>winScreen({ name:F.win||F.name, a, b:0, next:L.reWon, go, ...x });
const defeat=(fi,re)=>loseScreen({ look:J.FIGHTS[fi].look, again:()=>re?replay(fi):play(fi), go:map });
// again = אותו קרב מההתחלה
// more = כפתור נוסף: { html, go }
function loseScreen({ look, again, go, more }){
  screen('jlose',`<h2>${L.lose}</h2>${fig(look)}<p class="jh">${L.again}</p><div class="row"><button class="btn" id="retry">${L.retry}</button><button class="btn alt" id="tomap">${L.toMap}</button></div>${more?more.html:''}`);
  if(more) on('#tmsw',more.go); on('#retry',again); on('#tomap',go); }
// ---------- קרב ----------
// השיעור: רק בקרב 1, לפני שניצחו אותו, וכשההסברים דלוקים
function play(fi){ const run=data.run, F=J.FIGHTS[fi], old=run.snap?.fi===fi?copy(run.snap):null; mark(); start(); data.note=null; if(!old) data.tips.n=0;
  const S=old?old.S:J.create(run,fi,Math.random()*2**31|0,{ log:1, lesson:fi===0&&!run.next&&!run.noLesson&&!data.tips.off }); if(F.askOpp&&S.askOpp===undefined) S.askOpp=0;
  DC.ui.fight(S,hooks(fi,F),old); }
// קרב שכבר ניצחתי בו, מההתחלה ובלי לשנות את ההתקדמות. קרב 1 = ההדרכה, אז ההסברים נדלקים
function replay(fi){ held(data.replay&&J.FIGHTS[data.replay.fi],J.FIGHTS[fi],i=>again1(J.FIGHTS.indexOf(i)),()=>{ data.replay=null; }); }
function again1(fi){ const old=data.replay?.fi===fi?copy(data.replay):null; if(!fi&&data.tips.off) data.tips.off=0; if(!old) data.tips.n=0; save(); start();
  DC.ui.fight(old?old.S:J.create(J.newRun(),fi,Math.random()*2**31|0,{ log:1, lesson:!fi }),hooks(fi,J.FIGHTS[fi],1),old); }
// קרב חוזר אחר שמור באמצע (a): שואלים פעם אחת אם להמשיך אותו או להתחיל את b במקומו. גם להרפתקה
function held(a,b,go,drop){ if(!a||a===b) return go(b); const m=DC.ui.modal(b.name,`<p>${L.other(a.name)}</p><div class="row"><button class="btn" id="hold1">${L.resume}</button><button class="btn alt" id="hnew">${L.startNew(b.name)}</button></div>`); m.classList.add('wipe'); m.querySelector('#hold1').onclick=()=>{ m.remove(); go(a); }; m.querySelector('#hnew').onclick=()=>{ m.remove(); drop(); go(b); }; }
const start=()=>{ cur=null; allow=null; fight=null; DC.guide.hide(); };
// replay = ההדרכה שוב: נשמרת בצד, ולא משנה את ההתקדמות
function hooks(fi,F,replay){ fight={ fi, F, replay }; return { open:J.LEVELS[fi], keep:F.keep?.length||0, mull:!F.deck,
  save:x=>{ const y=x?{ ...copy(x), fi }:null; if(replay) data.replay=y; else data.run.snap=y; save(); },
  // התוצאה נשמרת מיד, והמסך מתחלף אחרי רגע כדי שרואים את הסוף
  result:win=>{ const run=data.run; start(); if(replay) data.replay=null; else if(win) J.won(run); else { J.lost(run); if(!fi) run.noLesson=1; } save(); },
  end:win=>{ const at=DC.ui.S; setTimeout(()=>{ if(DC.ui.S===at) !win?defeat(fi,replay):replay?rewon(F,J.LEVELS[fi],map):J.FIGHTS[fi+1]?victory(fi):ending(); },1100*DC.speed); },
  quit:()=>{ start(); map(); }, rows, bind, render:c=>render(F,c), ask:(m,q)=>ask(F,m,q), acted, before, after,
  brain:S=>J.scripted(S)?J.goblinScript:null }; }
// ---------- נפתח לך ----------
// אנימציה אחת לדבר חדש: גדול באמצע, ואז עף למקום הקבוע שלו ונשאר זוהר עד השימוש הראשון. אף פעם לא שתיים יחד
let showing=null;
const seenNew=k=>!!data.tips.seen['new:'+k];
function unlock(x){ if(showing) return; const calm=matchMedia('(prefers-reduced-motion:reduce)').matches, n=document.createElement('div'); n.className='unl'; n.setAttribute('role','status');
  n.innerHTML=`<div class="ubx"><small>${L.new.title}</small><span class="uic">${icon(x.icon)}</span><h3><bdi>${x.name}</bdi></h3><p>${x.text}</p></div>`; app.append(n); showing=n; DC.sound.play('unlock');
  const h=n.querySelector('h3'); for(let f=29;f>14&&h.scrollWidth>h.clientWidth;f--) h.style.fontSize=f+'px';
  let timer=0; const done=()=>{ if(showing!==n) return; showing=null; clearTimeout(timer); const live=n.isConnected; n.remove(); if(!live) return; data.tips.seen['new:'+x.key]=1; if(x.glow) data.tips.glow.push({ q:x.at, ids:x.glow }); save(); DC.ui.redraw(); };
  const fly=()=>{ const to=document.querySelector(x.at)?.getBoundingClientRect(), box=n.querySelector('.ubx'), from=box.getBoundingClientRect(); if(calm||!to||!box.animate) return done();
    n.classList.add('go'); box.animate([{ transform:'none', opacity:1 },{ transform:`translate(${to.left+to.width/2-from.left-from.width/2}px,${to.top+to.height/2-from.top-from.height/2}px) scale(.15)`, opacity:.4 }],{ duration:400*DC.speed, easing:'ease-in', fill:'forwards' }); timer=setTimeout(done,400*DC.speed); };
  n.onclick=done; timer=setTimeout(fly,(calm?1500:1100)*DC.speed); }
// עליית רמה באמצע קרב: חלון אחד לכל מה שנפתח, יכולות ואז קלפים, שורה קצרה לכל אחד. השורה = המשפט הראשון של הטקסט
const line=t=>(/^(Reaction\. )?[^.]*\./.exec(t)||[t])[0];
function levelNew(c){ const P=c.V.p[c.ME], from=J.LEVELS[fight.fi], K=classes[J.HERO], fresh=x=>x>from&&x<=P.lvl;
  return [...K.features.filter(f=>f.name&&fresh(f.lvl)&&!seenNew(f.id)).map(f=>({ key:f.id, icon:f.icon, name:f.name, text:line(f.text), q:f.use?`.ab[data-x=${f.use}]`:'.pan.me .lvb', ids:[f.use||'e'] })),
    ...[...new Set(DC.decks[J.HERO])].filter(id=>fresh(cards[id].level)&&!seenNew('card:'+id)).map(id=>({ key:'card:'+id, icon:cards[id].icon, name:cards[id].name, text:line(DC.ui.describe(P,cards[id])), q:`.hand .card[data-id=${id}]`, ids:[id], card:1 }))]; }
function levelShow(F,c){ if(showing) return false; const l=levelNew(c); if(!l.length) return false; const lvl=c.V.p[c.ME].lvl, n=document.createElement('div'); n.className='unl lst'; n.setAttribute('role','status');
  n.innerHTML=`<div class="ubx"><h3>${L.new.level(lvl)}</h3><ul>${l.map(x=>`<li class="${x.card?'c':''}">${icon(x.icon)}<div><b><bdi>${x.name}</bdi>${x.card?`<small>${L.new.card}</small>`:''}</b><p>${x.text}</p></div></li>`).join('')}</ul><small>${L.new.tap}</small></div>`; app.append(n); showing=n; DC.sound.play('unlock');
  let timer=0; const done=()=>{ if(showing!==n) return; showing=null; clearTimeout(timer); const live=n.isConnected; n.remove(); if(!live) return; for(const x of l){ data.tips.seen['new:'+x.key]=1; data.tips.glow.push({ q:x.q, ids:x.ids }); } save(); DC.ui.redraw(); };
  n.onclick=done; timer=setTimeout(done,(1600+l.length*1100)*DC.speed); return true; }
const glow=()=>{ document.querySelectorAll('.fresh').forEach(x=>x.classList.remove('fresh')); for(const g of data.tips.glow) document.querySelectorAll(g.q).forEach(x=>x.classList.add('fresh')); };
const used=a=>{ const id=a.k==='e'?'e':a.k==='m'?'move':a.id, n=data.tips.glow.length; data.tips.glow=data.tips.glow.filter(g=>!g.ids.includes(id)); if(n!==data.tips.glow.length) save(); };
// ---------- השיעור ----------
// בכל שלב רק מה שמסומן פתוח (allow). התפריט, "לדלג על ההדרכה" והאנימציה תמיד פתוחים. נגיעה אחרת מבליטה שוב את הסימון
let allow=null, fight=null;
const ALWAYS='.mn,.snd,.lg,.modal,.guide,.gside,.unl';
// מה מוסתר לפני שלומדים אותו: מופיע בשלב שפותח אותו (new)
const HIDE=['move','sword','wind','hand','charge'].map(k=>[k,J.LESSON.steps.findIndex(x=>x.new===k)]);
const step=()=>J.LESSON.steps[DC.ui.S?.les?.i];
const same=(o,a)=>o.k===a.k&&o.id===a.id;
function before(a){ const S=DC.ui.S; if(!S.les||!J.scripted(S)) return; const d=J.LESSON.dice[S.round]?.[a.id]; if(d) S.fix=d.slice(); }
function after(a){ used(a); const S=DC.ui.S, st=S.les&&step(); if(!st) return; if(st.open) return finish(); if((st.any||[st.a]).some(o=>o&&same(o,a))) S.les.i++; }
function finish(){ delete DC.ui.S.les; clearLesson(); }
function clearLesson(){ allow=null; const g=$('.game'); if(g){ g.classList.remove('les'); delete g.dataset.h; delete g.dataset.eco; } unhint(); }
function advance(){ const S=DC.ui.S; S.les.i++; DC.ui.keep(); DC.ui.redraw(); }
const q=s=>[...document.querySelectorAll(s)], cellAt=p=>$(`.cell[data-p="${p}"]`);
// מה שהבועה לא מסתירה: הדמויות שעל הלוח ואחוז הפגיעה
const unit=(V,w)=>$(`.tok.boss[data-u="${w}"] .fig`)||cellAt(V.p[w].pos);
const keepOf=V=>()=>[...V.p.flatMap((P,w)=>P.hp>0?[unit(V,w)]:[]),...q('.sheet .od')];
function lesson(c){ const S=DC.ui.S, g=$('.game'), st=step(); if(!g||!st) return;
  const i=S.les.i; g.dataset.h=HIDE.filter(([,at])=>i<at||i===at&&st.new&&!seenNew(st.new)).map(x=>x[0]).join(' ');
  if(c.V.turn!==c.ME||!c.ready){ unhint(); delete g.dataset.eco; allow=c.V.turn===c.ME?allow:null; return; }
  g.classList.toggle('les',!st.open); glow();
  if(st.new&&!seenNew(st.new)){ unhint(); allow=[]; const [name,text]=st.new==='move'?L.new.move(E.speed(c.V.p[c.ME])):L.new[st.new], ic={ move:'m', sword:'sword', wind:'heal', hand:'sword', handaxe:'axe', charge:'leap' }[st.new], at=st.new==='hand'?'.hand .card[data-id=heavy]':st.new==='handaxe'?'.hand .card[data-id=handaxe]':`.ab[data-x=${st.new}]`;
    return unlock({ key:st.new, icon:ic, name, text, at, glow:[st.new==='hand'?'heavy':st.new] }); }
  // המטרה עוברת ל-Goblin של השלב לפני שבוחרים. ‏target מצייר מחדש, והציור הזה הוא שמסמן. אם כבר יש בחירה היא נבנית מחדש אחרי הציור, אז מסמנים שוב
  const t=(st.any?.[0]||st.a)?.t; if(t!==undefined&&c.FOE!==t){ DC.ui.target(t); if(DC.ui.picked) setTimeout(()=>DC.ui.redraw(),0); return; }
  if(st.open){ if(DC.ui.picked) return finish(); allow=null; hint([]); return DC.guide.say({ key:'yours', text:L.les.yours, at:[cellAt(c.V.p[c.ME].pos)], quiet:1, keep:keepOf(c.V), btn:[L.gotIt,()=>{ finish(); DC.ui.keep(); }] }); }
  marks(c,st); }
const hint=l=>{ q('.hint').forEach(x=>l.includes(x)||x.classList.remove('hint')); l.forEach(x=>x?.classList.add('hint')); };
// מסומן ופתוח: רק מה שלוחצים עליו עכשיו. קודם היכולת או הקלף, ואחרי שבחרו רק המטרה
function marks(c,st){ const V=c.V, g=$('.game'), a=DC.ui.picked, opts=st.any||[st.a]; let at, open, t=st.t;
  // בחירה שנשארה מתור היריב ולא שייכת לשלב נסגרת
  if(a&&(st.info||!opts.some(o=>o&&o.k===a.k&&(o.k==='m'||o.id===a.id)))){ DC.ui.close(); return marks(c,st); }
  if(st.info) g.dataset.eco=1; else delete g.dataset.eco;
  if(st.info){ at=[$('.pan.me .eco')]; open=[]; }
  else if(st.a?.k==='e') at=open=[$('.endb')];
  else { const o=a&&opts.find(o=>o.k===a.k&&(o.k==='m'||o.id===a.id)); if(o){ t=st.then; at=open=[cellAt(o.k==='m'?o.to:o.t===undefined?V.p[c.ME].pos:V.p[o.t].pos)]; }
    else { const node=o=>q(o.k==='c'?`.hand .card[data-id=${o.id}]`:`.ab[data-x="${o.k==='m'?'move':o.id}"]`); open=opts.flatMap(node); at=opts.map(o=>node(o)[0]); } }
  allow=open.filter(Boolean); const x=L.les[t], text=t==='go'?x(E.speed(V.p[c.ME])):t==='odds'?x($('.sheet .ov .pc')?.textContent):x;
  DC.guide.say({ key:DC.ui.S.les.i+':'+text, text, at, keep:keepOf(V), side:[L.les.skip,skip], btn:st.info?[L.les.next,advance]:null }); hint(st.info?[$('.guide .nx')]:at); }
// דילוג: הקרב הרגיל מההתחלה. ב"שוב" פשוט חוזרים למסך המסע
function skip(){ const r=fight?.replay; start(); if(r){ data.replay=null; save(); return map(); } data.run.noLesson=1; data.run.snap=null; save(); play(0); }
document.addEventListener('click',e=>{ if(!allow||!e.isTrusted||!$('.game')||e.target.closest(ALWAYS)||allow.some(x=>x.contains(e.target))) return; e.stopImmediatePropagation(); e.preventDefault(); q('.game .hint').forEach(x=>{ x.classList.remove('hint'); void x.offsetWidth; x.classList.add('hint'); }); },true);
// בחירה שנפתחה או נסגרה משנה את הסימון
const again=()=>setTimeout(()=>{ if((DC.ui.S?.les||cur||fight&&!data.tips.seen.oaMe)&&!showing&&$('.game')) DC.ui.redraw(); },0);
document.addEventListener('click',again); document.addEventListener('keyup',e=>e.key==='Escape'&&again());
// ---------- הסברים ----------
// בקרב 1 יש שיעור. מקרב 2 אותו מדריך: מתי ההסבר רלוונטי, על מה מצביעים, ומה סוגר אותו. כל אחד פעם אחת במסע, ולכל היותר 3 חדשים בקרב
const E=DC.engine, adj=(V,a,b)=>E.dist(V.p[a].pos,V.p[b].pos)===1;
// לפי סדר חשיבות. CORE שומרים להם מקום בין ה-3
const CORE={ wizard:['opp','oaMe','res'], basilisk:['gaze'], ogre:['smash','stuck'] }, MORE=['react','lvl','surge','adv'];
const TIPS={ wizard:['oaMe','res',...MORE], basilisk:['gaze','oaMe','res',...MORE,'opp'], ogre:['smash','stuck','oaMe','res',...MORE,'opp'] };
const room=(F,id)=>{ const core=CORE[F.id]||[], wait=core.includes(id)?0:core.filter(x=>!data.tips.seen[x]).length; return !data.tips.seen[id]&&(data.tips.n||0)+wait<3; };
const count=id=>{ data.tips.seen[id]=1; data.tips.n=(data.tips.n||0)+1; save(); };
// בוס סימן, ואפשר לתקוף ואז לסיים מחוץ לסימון
const marked=(c,id)=>c.V.zones.some(z=>z.id===id&&c.V.p[c.ME].a>0&&DC.monsters.hitLeave(E.clone(c.V),E,c.ME,z.src,z.cells,E.moveBlocked(c.V,c.ME)?0:E.left(c.V.p[c.ME])).ok);
// עוד Action עכשיו באמת ייתן התקפה: אותו מצב, עם Action
const strike=c=>{ const S=E.clone(c.V), P=S.p[c.ME]; if(P.a||!E.legal(S,c.ME).some(a=>a.id==='surge')) return false; P.a=1; return E.legal(S,c.ME).some(a=>{ const d=a.k!=='m'&&a.k!=='e'&&E.defOf(P,a); return d&&d.cost.includes('a')&&d.range&&!d.pick; }); };
// יש Stamina או Spell Slot, ויש עכשיו קלף ביד שעולה אותם
const paid=c=>{ const P=c.V.p[c.ME]; return P.slots>0&&E.legal(E.clone(c.V),c.ME).some(a=>a.k==='c'&&E.defOf(P,a).s); };
const resText=c=>{ const K=classes[c.V.p[c.ME].cls].slots; return L.tip.res[K.kind||'slot']+(K.note?' '+K.note:''); };
const TIP={
  opp:{ want:()=>false },
  oaMe:{ want:()=>DC.ui.oaAt!=null, at:()=>cellAt(DC.ui.oaAt), keep:()=>q('.sheet .bt'), picked:1, done:()=>true },
  res:{ want:paid, at:'.pan.me .slots', text:resText, done:()=>true },
  lvl:{ want:c=>c.V.p[c.ME].lvl>J.LEVELS[fight.fi], at:'.pan.me .lvb', done:()=>true },
  surge:{ want:strike, at:'.ab[data-x=surge]', done:()=>true },
  gaze:{ want:c=>marked(c,'gaze'), at:'.ab[data-x=move]', done:()=>true },
  smash:{ want:c=>marked(c,'smash'), at:'.ab[data-x=move]', done:()=>true },
  stuck:{ want:c=>c.V.p[c.FOE].st.some(s=>s.id==='stuck')&&c.V.p[c.ME].a>0, at:c=>unit(c.V,c.FOE), done:()=>true },
  react:{ want:()=>false },
  adv:{ want:c=>c.V.p[c.ME].a&&c.V.p[c.FOE].st.some(s=>s.id==='prone')&&adj(c.V,c.ME,c.FOE), at:'.ab[data-x=sword]', done:(a,d)=>d&&d.cost.includes('a') },
};
let cur=null;
const unhint=()=>{ DC.guide.hide(); q('.hint').forEach(x=>x.classList.remove('hint')); $('.game')?.classList.remove('tipon'); };
const off=()=>{ data.tips.off=1; data.tips.glow=[]; cur=null; save(); unhint(); q('.fresh').forEach(x=>x.classList.remove('fresh')); showing?.remove(); showing=null; if(DC.ui.S?.les) skip(); };
const close=()=>{ cur=null; unhint(); };
// כשבוחרים משהו הבועה מפנה את הלוח, חוץ מההסבר על הבחירה עצמה
function draw(c){ const t=cur&&TIP[cur], at=t&&(typeof t.at==='string'?$(t.at):t.at(c)); if(!at||DC.ui.picked&&!t.picked) return unhint(); $('.game').classList.add('tipon'); hint([at]); const keep=keepOf(c.V); DC.guide.say({ key:'tip:'+cur, text:t.text?t.text(c):L.tip[cur], at:[at], keep:t.keep?()=>[...keep(),...t.keep()]:keep, btn:[L.gotIt,close] }); }
function render(F,c){ $('.game')?.classList.add('jg'); if(DC.ui.S?.les&&!data.tips.off) return lesson(c); if($('.game.les')) clearLesson(); if(data.tips.off) return unhint(); glow(); if(c.V.turn!==c.ME){ cur=null; return unhint(); }
  if(c.ready&&(showing||levelShow(F,c))) return close();
  // עומדים להתרחק מיריב צמוד: זה קודם לכל הסבר אחר
  if(cur==='oaMe'&&!TIP.oaMe.want()) cur=null;
  if(c.ready&&TIP.oaMe.want()&&room(F,'oaMe')){ count('oaMe'); cur='oaMe'; }
  if(c.ready&&!cur&&!DC.ui.picked){ // כשיש סימון של בוס, המשפט שלו קודם: רק ההסבר על הסימון
    const hot=c.V.zones.some(z=>DC.zones[z.id].warn); cur=(TIPS[F.id]||[]).find(id=>(!hot||id==='gaze'||id==='smash')&&room(F,id)&&TIP[id].want(c))||null; if(cur) count(cur); }
  draw(c); }
function acted(a,def){ if(cur&&TIP[cur].done(a,def)) close(); }
// Brace ו-Opportunity Attack: ההסבר בתוך חלון השאלה, כי הוא מכסה את המשחק
function ask(F,m,q){ const id=q.k==='opp'?'opp':q.on==='damage'&&q.opts?.includes('brace')?'react':null; if(data.tips.off||!id||!(CORE[F.id]?.includes(id)||TIPS[F.id]?.includes(id))||!room(F,id)) return; count(id); const n=document.createElement('div'); n.className='guide in'; n.setAttribute('role','status'); n.innerHTML=`${DC.guide.ART}<p>${L.tip[id]}</p><button class="goff">${L.noTips}</button>`; n.querySelector('.goff').onclick=e=>{ e.stopPropagation(); off(); n.remove(); }; m.querySelector('h2').after(n); m.querySelector('.card[data-id=brace]')?.classList.add('hint'); }
// בתפריט ☰: להדליק ולכבות. הדלקה מחזירה גם את מה שכבר הוצג
const rows=()=>`${DC.ui.S?.les?`<button class="chip sk">${L.les.skip}</button>`:''}<div class="rset tset" role="group" aria-label="${L.tips}"><h3>${L.tips}</h3>${['on','off'].map(k=>`<button data-k="${k}" aria-pressed="${!data.tips.off===(k==='on')}">${L[k]}</button>`).join('')}</div>`;
const bind=m=>{ const sk=m.querySelector('.sk'); if(sk) sk.onclick=()=>{ m.remove(); skip(); }; m.querySelectorAll('.tset button').forEach(b=>b.onclick=()=>{ if(b.dataset.k==='on'){ if(data.tips.off){ data.tips.off=0; data.tips.seen={}; save(); } } else off(); b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b)); }); };
DC.journeyUI={ rewon, held, screen, winScreen, loseScreen, unlock, going, known, open, boot, mark, kept:()=>data, get run(){ return data.run; }, get tips(){ return data.tips; } };
})();
