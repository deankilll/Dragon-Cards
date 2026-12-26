// מסכי המסע, שמירת ההתקדמות וההסברים. הקרב עצמו רץ ב-ui.js (DC.ui.fight), והכללים ב-journey.js.
(function(){
const J=DC.journey, T=DC.str, L=T.j, { classes, cards, icon }=DC, $=s=>document.querySelector(s), app=$('#app');
const KEY='dragon-cards-journey', MARK='dragon-cards-before-lock';
// run = ההתקדמות (journey.js). tips: off = בלי הסברים, seen = כמה פעמים כל הסבר הוצג. מי שעשה את הפעולה לא רואה אותו שוב
// note = שמירה מגרסה קודמת שלא התאימה: מה לא התאים, עד שמאשרים
const data={ run:null, tips:{ off:0, seen:{} }, note:null };
// v של המסע = הגרסה שכתבה אותו אחרונה. לפיה (DC.saves) יודעים אם הוא עדיין מתאים
const save=()=>{ if(data.run) data.run.v=DC.version; try{ localStorage.setItem(KEY,JSON.stringify(data)); }catch(e){} };
// שמירה שלא מתאימה לא נמחקת: עותק שלה נשאר בצד
const shelve=(v,raw)=>{ try{ localStorage.setItem(`${KEY}-old-${v||'x'}-${Date.now()}`,raw); }catch(e){} };
const fitsRun=r=>r.id==='j1'&&DC.saves.includes(r.v)&&Array.isArray(r.got)&&r.got.every(J.reward)&&r.next>=0&&r.next<=J.FIGHTS.length&&(r.pick===null||!!J.REWARDS[r.pick]);
const fitsSnap=s=>{ try{ const F=J.FIGHTS[s.fi]; return DC.ui.fits(s)&&!!F&&!F.soon&&s.S.p.every(P=>P.st.every(x=>DC.statuses[x.id]))&&s.S.zones.every(z=>DC.zones[z.id]); }catch(e){ return false; } };
// מי ששיחק לפני שייכנסו נעילות לדמויות. בגרסה הבאה זה מה שמשאיר לו הכול פתוח
const mark=()=>{ try{ if(!localStorage.getItem(MARK)) localStorage.setItem(MARK,DC.version); }catch(e){} };
function boot(hot){ let raw=null, x=null; try{ raw=localStorage.getItem(KEY); x=JSON.parse(raw); }catch(e){} const broken=!!raw&&!x; x??=hot; if(x?.tips) data.tips={ off:x.tips.off?1:0, seen:x.tips.seen||{} }; data.note=x?.note||null;
  const r=x?.run;
  if(r&&fitsRun(r)){ data.run=r; if(r.snap&&!fitsSnap(r.snap)){ shelve(r.v,raw??JSON.stringify(x)); r.snap=null; data.note={ k:'fight' }; save(); } }
  else if(r||broken){ shelve(r?.v,raw??JSON.stringify(x)); data.note={ k:'run', v:r?.v||'' }; save(); }
  try{ if(Object.keys(localStorage).some(k=>k.startsWith('dragon-cards'))) mark(); }catch(e){} }
const copy=x=>JSON.parse(JSON.stringify(x)), fig=f=>DC.ui.figure(f);
// ---------- מסכים ----------
const screen=(cls,html)=>{ DC.ui.leave(); app.innerHTML=`<div class="screen jr ${cls}">${html}</div>`; };
const on=(q,f)=>{ const b=$(q); if(b) b.onclick=f; };
const button=()=>{ const r=data.run, going=r&&(r.next>0||r.pick!==null||r.snap)&&!r.over; return `<button class="jbtn" id="jr">${fig('fighter')}<span><b>${L.title}</b><small>${going?L.cont:L.sub}</small></span></button>`; };
function open(){ data.run??=J.newRun(); save(); if(data.run.pick!==null) return rewards(); map(); }
function map(){ const run=data.run, lvl=J.LEVELS[Math.min(run.next,J.LEVELS.length-1)], got=run.got.map(J.reward);
  const row=(f,i)=>{ const done=i<run.next, cur=!run.over&&i===run.next&&!f.soon, going=run.snap?.fi===i;
    return `<li class="${done?'done':cur?'cur':f.soon?'soon':'wait'}" data-f="${f.id}"><b class="n">${done?'✓':i+1}</b>${f.look?fig(f.look):'<span class="jq" aria-hidden="true">?</span>'}<div class="jt"><h3><bdi>${f.name}</bdi></h3><p>${f.teach}</p></div>${cur?`<div class="act"><button class="btn fight">${going?L.resume:L.fight}</button>${i===0&&!going?`<button class="chip skip">${L.skip}</button>`:''}</div>`:`<span class="st">${f.soon?L.soon:done?L.done:''}</span>`}</li>`; };
  const n=data.note, note=n?`<div class="jnote" role="status"><span>${n.k==='run'?L.oldRun(n.v):L.oldFight}</span><button id="jnok">${L.gotIt}</button></div>`:'';
  screen('jmap',`<h1>${L.title}</h1>${note}<section class="jbox jhero">${fig(J.HERO)}<div class="jlv"><b>${lvl}</b><small>${L.open}</small></div><div class="jgear"><div class="jchips">${got.map(r=>`<span class="jchip">${icon(r.icon)}<bdi>${r.name}</bdi></span>`).join('')}</div><div class="jsec ${run.second?'':'no'}">${icon('heal')}<span>${L.second}: ${run.second?L.has:L.used}</span></div></div></section>${run.over?`<p class="jh">${L.over}</p>`:''}<ol class="jfights">${J.FIGHTS.map(row).join('')}</ol><div class="row"><button class="btn alt" id="back">${L.back}</button><button class="chip" id="restart">${run.over?L.new:L.restart}</button></div>`);
  on('.jfights .fight',()=>play(run.next)); on('.jfights .skip',()=>{ J.won(run); save(); rewards(); }); on('#back',()=>DC.ui.menu()); on('#restart',restart); on('#jnok',()=>{ data.note=null; save(); $('.jnote').remove(); }); }
const fresh=()=>{ data.run=J.newRun(); data.tips.seen={}; data.note=null; save(); map(); };
function restart(){ const r=data.run; if(r.over||(!r.next&&!r.snap&&r.pick===null)) return fresh(); const m=DC.ui.modal(L.restart,`<p>${L.sure}</p><div class="row"><button class="btn alt" id="yes">${L.yes}</button></div>`); m.querySelector('#yes').onclick=()=>{ m.remove(); fresh(); }; }
function rewards(){ const run=data.run, list=J.REWARDS[run.pick]; let id=null;
  screen('jpick',`<h2>${L.pick}</h2><div class="jrw">${list.map(r=>`<button class="rw" data-id="${r.id}" aria-pressed="false">${icon(r.icon)}<span><b><bdi>${r.name}</bdi></b><small>${r.text}</small></span></button>`).join('')}</div><button class="btn" id="take" disabled>${L.take}</button>`);
  app.querySelectorAll('.rw').forEach(b=>b.onclick=()=>{ id=b.dataset.id; app.querySelectorAll('.rw').forEach(x=>x.setAttribute('aria-pressed',x===b)); $('#take').disabled=false; });
  on('#take',()=>{ if(J.take(run,id)){ save(); map(); } }); }
function victory(fi){ const run=data.run, F=J.FIGHTS[fi], a=J.LEVELS[fi], b=J.LEVELS[fi+1], got=run.got.map(J.reward), news=classes[J.HERO].features.filter(f=>f.lvl>a&&f.lvl<=b).map(f=>f.name);
  screen('jwin',`<h2>${L.won(F.win||F.name)}</h2><div class="jup"><div class="jlv"><b>${a}</b><small>${L.opened}</small></div><span aria-hidden="true">▲</span><div class="jlv big"><b>${b}</b><small>${L.next}</small></div></div><p class="jh">${L.up(b)}</p><section class="jbox">${got.length?`<p><small>${L.kept}:</small> <bdi>${got.map(r=>r.name).join(' · ')}</bdi></p>`:''}<p><small>${L.fresh}:</small> <bdi>${news.join(', ')}</bdi></p></section>${fi===1&&!data.tips.off?`<p class="jwarm">${L.warm}</p>`:''}<button class="btn" id="topick">${L.toPick}</button>`);
  on('#topick',rewards); }
function defeat(fi){ const run=data.run, F=J.FIGHTS[fi];
  screen('jlose',`<h2>${run.over?L.over:L.lose}</h2>${fig(F.look)}<p class="jh">${run.over?L.overText:L.again}</p><div class="row"><button class="btn" id="retry">${run.over?L.new:L.retry}</button><button class="btn alt" id="tomap">${L.toMap}</button></div>`);
  on('#retry',()=>run.over?fresh():play(fi)); on('#tomap',map); }
// ---------- קרב ----------
function play(fi){ const run=data.run, F=J.FIGHTS[fi], old=run.snap?.fi===fi?copy(run.snap):null; mark(); cur=null; shownAt=''; data.note=null;
  const S=old?old.S:J.create(run,fi,Math.random()*2**31|0,{ log:1 });
  DC.ui.fight(S,hooks(fi,F),old); }
function hooks(fi,F){ return { open:J.LEVELS[fi], keep:F.keep?.length||0,
  save:x=>{ data.run.snap=x?{ ...copy(x), fi }:null; save(); },
  // התוצאה נשמרת מיד, והמסך מתחלף אחרי רגע כדי שרואים את הסוף
  end:win=>{ const run=data.run; cur=null; if(win) J.won(run); else J.lost(run); save(); const at=DC.ui.S; setTimeout(()=>{ if(DC.ui.S===at) win?victory(fi):defeat(fi); },1100*DC.speed); },
  quit:map, rows, bind, render:c=>render(F,c), ask:(m,q)=>ask(F,m,q), acted }; }
// ---------- הסברים ----------
// עד שלושה בקרב. כל אחד: מתי הוא רלוונטי, מה לסמן, ומה סוגר אותו. מי שהתעלם רואה אותו עוד פעם אחת, בתור אחר
const E=DC.engine, adj=(V,a,b)=>E.dist(V.p[a].pos,V.p[b].pos)===1, can=(c,d)=>c.targets(d).length>0, sword=()=>classes[J.HERO].actions.find(a=>a.id==='sword');
const TIPS={
  goblins:['move','attack','bonus'], wizard:['level','react','adv'] };
const TIP={
  move:{ want:c=>!c.V.p[c.ME].mu&&E.moves(c.V,c.ME).length>0&&!c.V.p.some((q,i)=>i!==c.ME&&q.hp>0&&adj(c.V,c.ME,i)), at:['.ab[data-x=move]'], done:a=>a.k==='m' },
  attack:{ want:c=>can(c,sword())||c.V.p[c.ME].hand.includes('heavy')&&can(c,cards.heavy), at:['.ab[data-x=sword]','.hand .card[data-id=heavy]'], done:(a,d)=>d&&d.cost.includes('a') },
  bonus:{ want:c=>!c.V.p[c.ME].a&&c.V.p[c.ME].hand.includes('handaxe')&&can(c,cards.handaxe), at:['.hand .card[data-id=handaxe]'], done:(a,d)=>d&&d.cost.includes('b') },
  level:{ want:c=>c.V.p[c.ME].lvl>J.LEVELS[1], at:['.pan.me .lvb'], done:()=>true, text:c=>L.tip.level(c.V.p[c.ME].lvl) },
  adv:{ want:c=>c.V.p[c.ME].a&&c.V.p[c.FOE].st.some(s=>s.id==='prone')&&adj(c.V,c.ME,c.FOE), at:['.ab[data-x=sword]'], done:(a,d)=>d&&d.cost.includes('a') },
};
let cur=null, text='';
const SHOWS=2, DONE=9;
let shownAt='';
const unhint=()=>{ document.querySelectorAll('.pan>.tip').forEach(x=>x.remove()); document.querySelectorAll('.hint').forEach(x=>x.classList.remove('hint')); };
const off=()=>{ data.tips.off=1; cur=null; save(); unhint(); document.querySelectorAll('.tip').forEach(x=>x.remove()); };
const tipBox=t=>{ const n=document.createElement('div'); n.className='tip'; n.setAttribute('role','status'); n.innerHTML=`<span>${t}</span><button>${L.noTips}</button>`; n.querySelector('button').onclick=e=>{ e.stopPropagation(); off(); }; return n; };
// ההסבר מעל היד. במסך נמוך אין שם מקום בלי לכווץ את המשבצות, אז הוא מכסה לרגע את השורה התחתונה של היריבים
const low=matchMedia('(max-width:899px) and (max-height:800px)');
function draw(){ const pan=$(low.matches?'.pan.foe':'.pan.me'), old=pan?.querySelector('.tip'); if(!cur||!pan){ unhint(); return; }
  if(!old||old.dataset.id!==cur){ old?.remove(); const n=tipBox(text); n.dataset.id=cur; low.matches?pan.append(n):pan.prepend(n); }
  document.querySelectorAll('.hint').forEach(x=>x.classList.remove('hint')); for(const q of TIP[cur].at) document.querySelectorAll(q).forEach(x=>x.classList.add('hint')); }
function render(F,c){ if(data.tips.off) return unhint(); if(c.V.turn!==c.ME){ cur=null; return unhint(); }
  if(c.ready&&!cur){ const id=(TIPS[F.id]||[]).find(id=>TIP[id]&&(data.tips.seen[id]||0)<SHOWS&&TIP[id].want(c)); if(id){ cur=id; text=TIP[id].text?.(c)??L.tip[id]; if(shownAt!==id+':'+c.V.round){ shownAt=id+':'+c.V.round; data.tips.seen[id]=(data.tips.seen[id]||0)+1; save(); } } }
  draw(); }
function acted(a,def){ if(cur&&TIP[cur].done(a,def)){ data.tips.seen[cur]=DONE; save(); cur=null; unhint(); } }
// Brace: ההסבר בתוך חלון ה-Reaction, כי הוא מכסה את המשחק
function ask(F,m,q){ if(data.tips.off||data.tips.seen.react||!(TIPS[F.id]||[]).includes('react')||q.on!=='damage'||!q.opts?.includes('brace')) return; data.tips.seen.react=1; save(); m.querySelector('h2').after(tipBox(L.tip.react)); m.querySelector('.card[data-id=brace]')?.classList.add('hint'); }
// בתפריט ☰: להדליק ולכבות. הדלקה מחזירה גם את מה שכבר הוצג
const rows=()=>`<div class="rset tset" role="group" aria-label="${L.tips}"><h3>${L.tips}</h3>${['on','off'].map(k=>`<button data-k="${k}" aria-pressed="${!data.tips.off===(k==='on')}">${L[k]}</button>`).join('')}</div>`;
const bind=m=>m.querySelectorAll('.tset button').forEach(b=>b.onclick=()=>{ if(b.dataset.k==='on'){ if(data.tips.off){ data.tips.off=0; data.tips.seen={}; save(); } } else off(); b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b)); });
DC.journeyUI={ button, open, boot, mark, kept:()=>data, get run(){ return data.run; }, get tips(){ return data.tips; } };
})();
