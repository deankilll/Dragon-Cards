// מסע 2: המפה, השמירה (dragon-cards-j2) ושני ההסברים של קרב 1. הקרב רץ ב-ui.js, הכללים ב-journey2.js, הציורים ב-journey2-art.js, ומסכי הניצחון וההפסד של מסע 1 (journey-ui.js).
(function(){
const J=DC.journey2, T=DC.str, L=T.j, N=T.j2, U=DC.journeyUI, { icon }=DC, E=DC.engine, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], app=$('#app');
const KEY='dragon-cards-j2', copy=x=>JSON.parse(JSON.stringify(x));
// run = ההתקדמות. ‏run.snap = הקרב שבאמצע, ו-f שלו = ה-id של הקרב, אז קרבות חדשים לא מבלבלים אותו. tips: off = בלי הסברים, seen = מה כבר הוצג, גם בין ניסיונות
const data={ run:null, tips:{ off:0, seen:{} }, note:null };
const save=()=>{ if(data.run) data.run.v=DC.version; try{ localStorage.setItem(KEY,JSON.stringify(data)); }catch(e){} };
// שמירה שלא מתאימה לא נמחקת: עותק שלה נשאר בצד
const shelve=(v,raw)=>{ try{ localStorage.setItem(`${KEY}-old-${v||'x'}-${Date.now()}`,raw); }catch(e){} };
const fits=r=>r.id==='j2'&&DC.saves.includes(r.v)&&Number.isInteger(r.next)&&r.next>=0&&r.next<=J.FIGHTS.length;
const at=id=>J.FIGHTS.findIndex(f=>f.id===id);
const fitsSnap=s=>{ try{ const F=J.FIGHTS[at(s.f)]; return DC.ui.fits(s)&&!!F&&!F.soon&&s.S.p.every(P=>DC.classes[P.cls]&&P.st.every(x=>DC.statuses[x.id]))&&s.S.zones.every(z=>DC.zones[z.id]); }catch(e){ return false; } };
function boot(hot){ let raw=null, x=null; try{ raw=localStorage.getItem(KEY); x=JSON.parse(raw); }catch(e){} const broken=!!raw&&!x; x??=hot; if(x?.tips) data.tips={ off:x.tips.off?1:0, seen:x.tips.seen||{} }; data.note=x?.note||null; const r=x?.run;
  if(r&&fits(r)){ data.run=r; if(r.snap&&!fitsSnap(r.snap)){ shelve(r.v,raw??JSON.stringify(x)); r.snap=null; data.note={ k:'fight' }; save(); } }
  else if(r||broken){ shelve(r?.v,raw??JSON.stringify(x)); data.note={ k:'run', v:r?.v||'' }; save(); } }
const button=()=>{ const r=data.run, going=r&&!r.over&&(r.next||r.snap); return `<button class="jbtn" id="j2">${DC.token('kobold')}<span><b>${N.name}</b><small>${going?N.going:N.sub}</small></span></button>`; };
// ---------- מפה: חתך בתוך ההר. נגיעה בחדר מחליפה את הפס שלמטה ----------
let sel=0;
function open(){ data.run??=J.newRun(); save(); map(); }
function map(){ start(); const run=data.run, cur=Math.min(run.next,J.FIGHTS.length-1); sel=cur; const st=i=>i<run.next?'done':i===run.next&&!run.over?'cur':'shut', hero=`<span class="party">${DC.figure(J.HERO)}</span>`, n=data.note;
  const room=(F,i)=>{ const s=st(i); return `<button class="rm rm${i+1} ${s} w-${F.room}" data-i="${i}" aria-label="${F.name}${s==='shut'?', '+N.lock:s==='done'?', '+L.done:''}"><span class="in2">${DC.j2art.rooms[F.room](s==='cur'?hero:'')}</span><b class="rnb">${s==='done'?'✓':s==='cur'?i+1:icon('lock')}</b><b class="nl"><span dir="rtl">${F.name}</span></b>${F.mini?`<b class="mini-b">${N.mini}</b>`:''}</button>`; };
  U.screen('m2',`<h1>${N.title}</h1>${n?`<div class="jnote" role="status"><span>${n.k==='run'?L.oldRun(n.v):L.oldFight}</span><button id="jnok">${L.gotIt}</button></div>`:''}<div class="cut">${J.FIGHTS.map(room).join('')}${[1,2,3,4,5].map(i=>`<i class="dr d${i} ${i<=run.next?'on':''}"></i>`).join('')}</div><section class="story" aria-live="polite"></section><div class="row m2row"><button class="chip" id="back">${L.back}</button><span class="sec2 ${run.second?'':'no'}">${icon('heal')}${L.second}: ${run.second?L.has:L.used}</span><button class="chip" id="restart">${run.over?L.newRun:L.restart}</button></div>`);
  $$('.in2 svg').forEach(s=>s.setAttribute('preserveAspectRatio','xMidYMax meet'));
  $$('.rm').forEach(b=>b.onclick=()=>{ sel=+b.dataset.i; story(); }); story();
  $('#back').onclick=()=>DC.ui.menu(); $('#restart').onclick=restart; if($('#jnok')) $('#jnok').onclick=()=>{ data.note=null; save(); $('.jnote').remove(); }; }
// השם, המשפט והכפתור של החדר שנבחר. קרב נעול: רק השם, בלי לגלות מה קורה בו
function story(){ const run=data.run, F=J.FIGHTS[sel], done=sel<run.next, now=sel===run.next&&!run.over; $$('.rm').forEach((b,i)=>b.setAttribute('aria-pressed',i===sel));
  $('.story').innerHTML=`<div><h2>${F.name}</h2><p>${run.over&&!done?L.over:done?F.story:now?F.soon?L.soon:F.story:N.lock}</p></div>${now&&!F.soon?`<button class="btn fight">${run.snap?L.resume:L.fight}</button>`:done?`<b class="ok2">✓ ${L.done}</b>`:''}`;
  const b=$('.story .fight'); if(b) b.onclick=()=>play(sel); }
const fresh=()=>{ data.run=J.newRun(); data.tips.seen={}; data.note=null; save(); map(); };
function restart(){ const r=data.run; if(r.over||!r.next&&!r.snap&&r.second) return fresh(); const m=DC.ui.modal(L.restart,`<p>${L.sure}</p><div class="row"><button class="btn alt" id="yes">${L.yes}</button></div>`); m.querySelector('#yes').onclick=()=>{ m.remove(); fresh(); }; }
// ---------- קרב ----------
let cur=null, fight=null;
const start=()=>{ cur=null; fight=null; DC.guide.hide(); };
function play(fi){ const run=data.run, F=J.FIGHTS[fi], old=run.snap?.f===F.id?copy(run.snap):null; U.mark(); start(); data.note=null; DC.j2art.floor(F.arena);
  DC.ui.fight(old?old.S:J.create(run,fi,Math.random()*2**31|0,{ log:1 }),hooks(fi,F),old); }
function hooks(fi,F){ fight=F; const thing=p=>DC.ui.S?.pillars.includes(p)&&F.props?.[p]; return { open:F.lvl, keep:F.keep?.length||0, mull:!F.deck, cls:F.arena?'th th-'+F.arena:'',
  prop:p=>thing(p)?DC.j2art.props[F.props[p]]():'', propName:p=>thing(p)?N.props[F.props[p]]:'',
  save:x=>{ data.run.snap=x?{ ...copy(x), f:F.id }:null; save(); },
  // התוצאה נשמרת מיד, והמסך מתחלף אחרי רגע כדי שרואים את הסוף
  end:win=>{ const run=data.run; done(); start(); if(win) J.won(run); else J.lost(run); save(); const now=DC.ui.S; setTimeout(()=>{ if(DC.ui.S===now) win?victory(fi):U.loseScreen({ run, look:F.look, fresh, go:map }); },1100*DC.speed); },
  quit:()=>{ start(); map(); }, rows, bind, render, ask(){}, acted(){ if(cur) close(); }, before(){}, after(){}, brain:()=>null }; }
function victory(fi){ const F=J.FIGHTS[fi], X=J.FIGHTS[fi+1]; U.winScreen({ name:F.win||F.name, a:F.lvl, b:X?.lvl||0, next:X?N.next(X.name)+(X.soon?`. ${L.soon}`:''):'', go:map }); }
// ---------- הסברים: אחד בכל פעם, רק כשזה קורה, ופעם אחת במסע ----------
const adj=(V,a,b)=>E.dist(V.p[a].pos,V.p[b].pos)===1, foes=V=>V.p.map((P,w)=>w).filter(w=>V.p[w].side!==V.p[0].side&&V.p[w].hp>0);
const TIP={ adv:{ at:()=>$$('.fadv').map(x=>x.closest('.tok').querySelector('.fig')) },
  axe:{ want:c=>c.V.p[c.ME].b>0&&c.V.p[c.ME].hand.includes('handaxe')&&foes(c.V).some(w=>adj(c.V,c.ME,w)), at:()=>$$('.hand .card[data-id=handaxe]').slice(-1) } };
TIP.adv.want=()=>TIP.adv.at().length>0;
// נחשב כהוצג רק כשהוא נסגר: מי שיצא באמצע יראה אותו כשיחזור
const done=()=>{ if(cur){ data.tips.seen[cur]=1; cur=null; save(); } }, close=()=>{ done(); unhint(); }, unhint=()=>{ DC.guide.hide(); $$('.hint').forEach(x=>x.classList.remove('hint')); };
const off=()=>{ data.tips.off=1; save(); close(); };
// מה שהבועה לא מסתירה אף פעם: דמויות, HP, ‏AC ו-ADV
const keep=()=>[...$$('.tok').filter(t=>DC.ui.V.p[t.dataset.u].hp>0).map(t=>t.querySelector('.fig')),...$$('.plt .hpb,.plt .acb,.fadv,.pan .hp,.tile .hp,.tile .ac,.pan .bust,.tile .bust')].filter(x=>x&&x.getBoundingClientRect().width);
// ADV אדום על יריב, רק כשההתקפה שלו מהמקום הזה באמת ב-Advantage. מתעדכן בכל ציור
function marks(V){ const me=0; $$('.tok[data-w=foe]').forEach(t=>{ const w=+t.dataset.u, on=J.adv(V,E,w,me), b=t.querySelector('.fadv'); if(on&&!b){ const n=document.createElement('b'); n.className='fadv'; n.textContent=N.adv; n.setAttribute('aria-label',N.advOn(DC.classes[V.p[w].cls].name)); t.append(n); } else if(!on&&b) b.remove(); }); }
function render(c){ marks(c.V); if(data.tips.off) return unhint(); if(c.V.turn!==c.ME){ done(); return unhint(); }
  if(cur&&!TIP[cur].want(c)) done();
  if(c.ready&&!cur&&!DC.ui.picked){ cur=(fight?.tips||[]).find(id=>!data.tips.seen[id]&&TIP[id].want(c))||null; }
  const to=cur&&!DC.ui.picked?TIP[cur].at():[]; if(!to.length) return unhint(); $$('.hint').forEach(x=>x.classList.remove('hint')); (cur==='adv'?$$('.fadv'):to).forEach(x=>x.classList.add('hint'));
  DC.guide.say({ key:'j2:'+cur, text:N.tip[cur], at:to, keep, quiet:cur==='adv', clean:1, btn:[L.gotIt,()=>{ close(); DC.ui.redraw(); }], side:[L.noTips,off] }); }
// ההסבר על ADV בלי חץ: התגים עצמם מודגשים, וחץ היה עובר על HP
// בחירה שנפתחה או נסגרה משנה את ההסבר
const again=()=>setTimeout(()=>{ if(cur&&$('.game.th')) DC.ui.redraw(); },0);
document.addEventListener('click',again); document.addEventListener('keyup',e=>e.key==='Escape'&&again());
// בתפריט ☰: להדליק ולכבות. הדלקה מחזירה גם את מה שכבר הוצג
const rows=()=>`<div class="rset tset" role="group" aria-label="${L.tips}"><h3>${L.tips}</h3>${['on','off'].map(k=>`<button data-k="${k}" aria-pressed="${!data.tips.off===(k==='on')}">${L[k]}</button>`).join('')}</div>`;
const bind=m=>m.querySelectorAll('.tset button').forEach(b=>b.onclick=()=>{ if(b.dataset.k==='on'){ if(data.tips.off) data.tips={ off:0, seen:{} }; save(); } else off(); b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b)); });
DC.journey2UI={ button, open, boot, kept:()=>data, get tip(){ return cur; } };
})();
