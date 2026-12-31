// מסע 2: המפה, השמירה (dragon-cards-j2) ושני ההסברים של קרב 1. הקרב רץ ב-ui.js, הכללים ב-journey2.js, הציורים ב-journey2-art.js, ומסכי הניצחון וההפסד של מסע 1 (journey-ui.js).
(function(){
const J=DC.journey2, T=DC.str, L=T.j, N=T.j2, U=DC.journeyUI, { icon }=DC, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], app=$('#app');
const KEY='dragon-cards-j2', copy=x=>JSON.parse(JSON.stringify(x));
// rev של קרב ב-journey2.js עולה כשמשנים את מהלך הקרב: שמירה מאמצע קרב עם rev אחר מתחילה אותו מחדש, עם משפט אחד
// run = ההתקדמות. ‏run.snap = הקרב שבאמצע, ו-f שלו = ה-id של הקרב, אז קרבות חדשים לא מבלבלים אותו. tips: off = בלי הסברים, seen = מה כבר הוצג, גם בין ניסיונות
// replay = קרב באמצע של "לשחק שוב", בלי לגעת בהתקדמות
// all = כל הקרבות פתוחים. קרב שעוד לא הגעתי אליו רץ כמו "לשחק שוב": ברמה שלו, ובלי לגעת בהתקדמות
const data={ run:null, tips:{ off:0, seen:{} }, note:null, replay:null, all:0 };
const save=()=>{ if(data.run) data.run.v=DC.version; try{ localStorage.setItem(KEY,JSON.stringify(data)); }catch(e){} };
// שמירה שלא מתאימה לא נמחקת: עותק שלה נשאר בצד
const shelve=(v,raw)=>{ try{ localStorage.setItem(`${KEY}-old-${v||'x'}-${Date.now()}`,raw); }catch(e){} };
const fits=r=>r.id==='j2'&&DC.saves.includes(r.v)&&Number.isInteger(r.next)&&r.next>=0&&r.next<=J.FIGHTS.length;
const at=id=>J.FIGHTS.findIndex(f=>f.id===id);
const fitsSnap=s=>{ try{ const F=J.FIGHTS[at(s.f)]; if(!F||F.soon||(F.rev||0)!==(s.rev||0)) return false; const D=F.units?DC.duo:DC, all=[...s.S.p,...(s.S.join||[]).flatMap(j=>j.units)]; return DC.saves.includes(s.v)&&(!F.units||s.S.board===D.engine.W+'x'+D.engine.H)&&all.every(P=>D.classes[P.cls]&&P.st.every(x=>D.statuses[x.id])&&[...P.hand,...P.deck,...P.disc].every(id=>D.cards[id]))&&s.S.zones.every(z=>D.zones[z.id]); }catch(e){ return false; } };
function boot(hot){ let raw=null, x=null; try{ raw=localStorage.getItem(KEY); x=JSON.parse(raw); }catch(e){} const broken=!!raw&&!x; x??=hot; if(x?.tips) data.tips={ off:x.tips.off?1:0, seen:x.tips.seen||{}, v:x.tips.v }; if(!data.tips.v) for(const k of ['slots','sneak']) delete data.tips.seen[k]; if(!(data.tips.v>=2)){ data.tips.v=2; for(const k of ['sneak','hide','breath']) delete data.tips.seen[k]; } /* נוסח חדש ב-0.21, ובגרסה הקודמת לחיצה כפולה סגרה אותם בלי שנראו */  data.note=x?.note||null; data.all=x?.all?1:0; data.replay=x?.replay&&fitsSnap(x.replay)?x.replay:null; const r=x?.run; if(x?.replay&&!data.replay){ shelve(x.replay.v,raw??JSON.stringify(x)); data.note={ k:'fight' }; }
  if(r&&fits(r)){ data.run=r; delete r.boon; /* השיפור לצוות של 0.22 עד 0.23.1 ירד */ if(!J.teamOk(r.team)) delete r.team; delete r.over; delete r.second; if(r.snap&&!fitsSnap(r.snap)){ shelve(r.v,raw??JSON.stringify(x)); r.snap=null; data.note={ k:'fight' }; save(); } }
  else if(r||broken){ shelve(r?.v,raw??JSON.stringify(x)); data.note={ k:'run', v:r?.v||'' }; save(); } }
const going=()=>!!(data.run?.snap||data.replay);
// ---------- מפה: חתך בתוך ההר. נגיעה בחדר מחליפה את הפס שלמטה ----------
let sel=0;
// משפט אחד על שמירה שלא התאימה, במפה ובמסך הצוות
const noteHTML=()=>{ const n=data.note; return n?`<div class="jnote" role="status"><span>${n.k==='run'?L.oldRun(n.v):L.oldFight}</span><button id="jnok">${L.gotIt}</button></div>`:''; }, noteOk=()=>{ const b=$('#jnok'); if(b) b.onclick=()=>{ data.note=null; save(); $('.jnote').remove(); }; };
function open(){ data.run??=J.newRun(); save(); map(); }
function map(){ start(); const run=data.run; if(J.FIGHTS[run.next]?.seats&&!run.team&&!run.snap) return teams(()=>play(run.next)); const cur=Math.min(run.next,J.FIGHTS.length-1); sel=cur; const st=i=>i<run.next?'done':i===run.next?'cur':data.all?'free':'shut', heroOf=F=>{ const l=J.cast(F,run).party||[J.HERO]; return `<span class="party n${l.length}">${l.map(c=>DC.figure(c)).join('')}</span>`; };
  const room=(F,i)=>{ const s=st(i); return `<button class="rm rm${i+1} ${s} w-${F.room}" data-i="${i}" aria-label="${F.name}${s==='shut'?', '+N.lock:s==='done'?', '+L.done:''}"><span class="in2">${DC.j2art.rooms[F.room](s==='cur'?heroOf(F):'')}</span><b class="rnb">${s==='done'?'✓':s==='shut'?icon('lock'):i+1}</b><b class="nl"><span dir="rtl">${F.name}</span></b>${F.mini?`<b class="mini-b">${N.mini}</b>`:''}</button>`; };
  U.screen('m2'+(run.next>=J.FIGHTS.length?' alldone':''),`<h1>${N.title}</h1>${run.next>=J.FIGHTS.length?`<b class="m2all">✓ ${N.end.title}</b>`:''}${noteHTML()}<div class="cut">${J.FIGHTS.map(room).join('')}${[1,2,3,4,5].map(i=>`<i class="dr d${i} ${i<=run.next?'on':''}"></i>`).join('')}</div><section class="story" aria-live="polite"></section><div class="row m2row"><button class="chip" id="back">${L.back}</button><button class="chip" id="all" aria-pressed="${!!data.all}">${data.all?N.allOn:N.all}</button><button class="chip" id="restart">${L.restart}</button></div>`);
  $$('.in2 svg').forEach(s=>s.setAttribute('preserveAspectRatio','xMidYMax meet'));
  $$('.rm').forEach(b=>b.onclick=()=>{ sel=+b.dataset.i; story(); }); story();
  $('#back').onclick=()=>DC.ui.menu(); $('#restart').onclick=restart; $('#all').onclick=()=>{ data.all=data.all?0:1; save(); const at=sel; map(); if(data.all||at<=run.next){ sel=at; story(); } }; noteOk(); }
// השם, המשפט והכפתור של החדר שנבחר. קרב נעול: רק השם, בלי לגלות מה קורה בו
function story(){ const run=data.run, F=J.FIGHTS[sel], done=sel<run.next, now=sel===run.next, free=!done&&!now&&!!data.all, mid=data.replay?.f===F.id; $$('.rm').forEach((b,i)=>b.setAttribute('aria-pressed',i===sel));
  $('.story').innerHTML=`<div><h2>${F.name}</h2><p>${done||free?F.story:now?F.soon?L.soon:F.story:N.lock}</p>${F.seats&&((done||free)&&!mid||now&&!run.snap)?swap():''}</div>${now&&!F.soon?`<button class="btn fight">${run.snap?L.resume:L.fight}</button>`:done?`<div class="dn2"><b class="ok2">✓ ${L.done}</b><button class="btn alt re">${mid?L.resume:L.re}</button></div>`:free?`<button class="btn re">${mid?L.resume:L.fight}</button>`:''}`;
  const b=$('.story .fight'); if(b) b.onclick=()=>play(sel); const re=$('.story .re'); if(re) re.onclick=()=>replay(F); if($('#bnsw')) $('#bnsw').onclick=()=>now?teams(()=>play(sel)):replay(F); }
// ---------- מי בא לדרקון: ה-Fighter ושניים מתוך שלושה. נגיעה בשלישי מחליפה את מי שנבחר ראשון. נשמר ב-run.team ----------
// go = מה "לקרב" פותח. "למפה" וגם החזרה של הטלפון: אל המפה, עם מה שמסומן
const swap=()=>`<button class="chip teamb" id="bnsw">${N.team.swap}</button>`;
function teams(go){ start(); const keep=t=>{ data.run.team=t; save(); }, now=()=>J.teamOf(data.run), nm=c=>DC.classes[c].name, back=()=>{ keep(now()); map(); };
  const one=c=>`<button class="mopt" data-c="${c}">${DC.figure(c)}<b>${nm(c)}</b><span>${N.team[c]}</span><i class="ok3">✓</i></button>`;
  U.screen('teams',`<h1>${N.team.title}</h1>${noteHTML()}<div class="mlist"><div class="mopt lock" data-c="${J.HERO}" role="img" aria-label="${nm(J.HERO)}, ${N.lock}">${DC.figure(J.HERO)}<b>${nm(J.HERO)}</b><span>&nbsp;</span><i class="ok3">${icon('lock')}</i></div>${J.MATES.map(one).join('')}</div><button class="btn" id="tgo">${N.team.go}</button><button class="chip teamb" id="tback">${L.toMap}</button>`,back); $('#tback').onclick=back; noteOk();
  const mark=()=>$$('button.mopt').forEach(b=>b.setAttribute('aria-pressed',now().includes(b.dataset.c))); mark();
  $$('button.mopt').forEach(b=>b.onclick=()=>{ const t=now(), c=b.dataset.c; if(!t.includes(c)) keep([t[1],c]); mark(); }); $('#tgo').onclick=()=>{ keep(now()); go(); }; }
// סוף ההרפתקה: הדרקון המובס ושלושת הגיבורים. גם אחרי ניצחון חוזר
function ending(F){ U.screen('jend2',`<h1>${N.end.title}</h1><div class="slain">${DC.dragonArt.SLAIN()}</div><div class="trio">${F.heroes.map(c=>DC.figure(c)).join('')}</div><p class="jh">${N.end.text}</p><button class="btn" id="tomap">${L.toMap}</button>`,map); $('#tomap').onclick=map; }
const fresh=()=>{ data.run=J.newRun(); data.tips.seen={}; data.note=null; data.replay=null; save(); map(); };
function restart(){ const r=data.run; if(!r.next&&!r.snap) return fresh(); const m=DC.ui.modal(L.restart,`<p>${L.sure}</p><div class="row"><button class="btn alt" id="yes">${L.yes}</button></div>`); m.querySelector('#yes').onclick=()=>{ m.remove(); fresh(); }; }
// ---------- קרב ----------
// קרב לצוות (units) רץ על הלוח והנתונים של 2 נגד 2
const setOf=F=>F?.units?DC.duo:DC, E=()=>setOf(fight).engine;
let cur=null, fight=null;
const start=()=>{ cur=null; fight=null; DC.guide.hide(); };
const replay=F=>U.held(data.replay&&J.FIGHTS[at(data.replay.f)],F,f=>{ if(data.replay?.f!==f.id) for(const k of f.tips||[]) delete data.tips.seen[k]; const go=()=>play(at(f.id),1); f.seats&&data.replay?.f!==f.id?teams(go):go(); },()=>{ data.replay=null; });
// re = שוב קרב שכבר ניצחתי בו: ברמה, ב-HP ובחפיסה שלו, ושמור בנפרד מההתקדמות
function play(fi,re){ const run=re?{ ...J.newRun(), team:data.run.team }:data.run, F=J.FIGHTS[fi], snap=re?data.replay:run.snap, old=snap?.f===F.id?copy(snap):null; U.mark(); start(); data.note=null; DC.j2art.floor(F.arena);
  const S=old?old.S:J.create(run,fi,Math.random()*2**31|0,{ log:1 }), h=hooks(fi,F.seats?J.cast(F,{ team:S.p.filter(P=>!P.side&&P.cls!==J.HERO).map(P=>P.cls) }):F,re); if(!F.units) return DC.ui.fight(S,h,old);
  const base=DC.duoUI.hooks; DC.ui.team(S,{ ...base, ...h, journey:1, joined, get blast(){ return base.blast; }, set blast(v){ base.blast=v; } },old); }
function hooks(fi,F,re){ fight=F; const thing=p=>DC.ui.S?.pillars.includes(p)&&F.props?.[p]; return { open:F.lvl, keep:F.keep?.length||0, mull:!F.deck, cls:(F.arena?'th th-'+F.arena:'')+(F.winch?' cw':''), enter:F.winch&&DC.dragonUI.enter,
  prop:p=>thing(p)?DC.j2art.props[F.props[p]]():'', propName:p=>thing(p)?N.props[F.props[p]]:'',
  save:x=>{ const y=x?{ ...copy(x), f:F.id, rev:F.rev||0 }:null; if(re) data.replay=y; else data.run.snap=y; save(); },
  // התוצאה נשמרת מיד, והמסך מתחלף אחרי רגע כדי שרואים את הסוף
  result:win=>{ const run=data.run; done(); start(); if(re) data.replay=null; else if(win)J.won(run); else J.lost(run); save(); },
  end:win=>{ const now=DC.ui.S; setTimeout(()=>{ if(DC.ui.S===now) !win?U.loseScreen({ look:F.look, again:()=>play(fi,re), go:map, more:F.seats&&{ html:swap(), go:()=>teams(()=>play(fi,re)) } }):re&&fi===J.FIGHTS.length-1?ending(F):re?U.rewon(F,F.lvl,map,{ title:F.won, bye:F.bye }):victory(fi,F); },1100*DC.speed); },
  quit:()=>{ start(); map(); }, rows, bind, render, ask(){}, acted:a=>{ if(cur) close(!!TIP[cur].card&&a.id===TIP[cur].card); }, before(){}, after(){}, brain:()=>null }; }
// מי שמצטרף אומר את המשפט שלו (say). הבועה לידו, החץ אליו, ונגיעה מקצרת. המקום לפי המוקאפ: שלוש המשבצות שלידו, באותה שורה
async function joined(w){ const P=DC.ui.V.p[w], u=fight?.join?.flatMap(j=>j.units).find(u=>u.cls===P.cls&&u.say); if(!u) return; const rect=p=>DC.ui.cell(p).getBoundingClientRect(), W=E().W, x=P.pos%W, y0=P.pos-x, right=x<W/2, a=rect(y0+(right?Math.min(x+1,W-1):Math.max(x-3,0))), z=rect(y0+(right?Math.min(x+3,W-1):Math.max(x-1,0))), b=document.createElement('div');
  b.className='spk'; b.setAttribute('role','status'); b.innerHTML=`<p>${u.say}</p>`; app.append(b); b.style.left=a.left+4+'px'; b.style.width=z.right-a.left-8+'px'; const h=b.offsetHeight, top=Math.min(Math.max((a.top+z.bottom)/2-h/2,a.top+3),innerHeight-h-6); b.style.top=top+'px';
  const f0=DC.ui.tok(w).querySelector('.fig').getBoundingClientRect(), c0=rect(P.pos), f={ width:f0.width, height:f0.height, left:c0.left+c0.width/2-f0.width/2, right:c0.left+c0.width/2+f0.width/2, top:c0.bottom-c0.height*.12-f0.height }, /* לפי המשבצת: הדמות אולי עוד בדרך אליה */ bx=right?a.left+7:z.right-7, ex=right?Math.min(f.right-f.width*.18,bx-14):Math.max(f.left+f.width*.18,bx+14), ty=f.top+f.height*.42, by=Math.max(top+16,Math.min(top+h-16,ty)), s=document.createElementNS('http://www.w3.org/2000/svg','svg'); s.setAttribute('class','spt'); s.setAttribute('viewBox',`0 0 ${innerWidth} ${innerHeight}`); s.setAttribute('aria-hidden','true'); s.innerHTML=`<path d="M${bx} ${by-10}L${ex} ${ty}L${bx} ${by+10}"/>`; app.append(s);
  await DC.ui.wait(3400); b.remove(); s.remove(); }
// קלפים: רק מה שיהיה בחפיסה בקרב הבא ועוד לא היה בקרב הזה. קרב שעוד לא נבנה: אין לו חפיסה, אז בלי קלפים
const deckOf=(F,c)=>(F?.units||[]).concat((F?.join||[]).flatMap(j=>j.units)).find(u=>u.cls===c)?.deck||[];
function victory(fi,F){ const X=J.FIGHTS[fi+1]; if(!X) return ending(F); const fresh=c=>[...new Set(deckOf(X,c))].filter(id=>!deckOf(F,c).includes(id)); U.winScreen({ name:F.win||F.name, title:F.won, bye:F.bye, fresh, a:F.lvl, b:F.after||X?.lvl||0, team:F.after&&F.heroes, next:X?N.next(X.name)+(X.soon?`. ${L.soon}`:''):'', go:X.seats?()=>teams(()=>play(fi+1)):map }); }
// ---------- הסברים: אחד בכל פעם, רק כשזה קורה, ופעם אחת במסע ----------
const adj=(V,a,b)=>E().dist(V.p[a].pos,V.p[b].pos)===1, foes=V=>V.p.map((P,w)=>w).filter(w=>V.p[w].side!==V.p[0].side&&V.p[w].hp>0);
const TIP={ adv:{ at:()=>$$('.fadv').map(x=>x.closest('.tok').querySelector('.fig')) },
  axe:{ want:c=>c.V.p[c.ME].b>0&&c.V.p[c.ME].hand.includes('handaxe')&&foes(c.V).some(w=>adj(c.V,c.ME,w)), at:()=>$$('.hand .card[data-id=handaxe]').slice(-1) } };
// התור הראשון של Cleric, ודמות ששוכבת ועוד אפשר להרים. החץ אל הדמות עצמה
const body=w=>DC.ui.tok(w).querySelector('.fig'), fallen=V=>V.p.findIndex(P=>P.side===0&&P.hp<=0&&!P.raised);
TIP.cleric={ want:c=>c.V.p[c.ME].cls==='cleric', at:()=>[body(DC.ui.state().me)] };
// Shield of Faith, בשני צעדים: הקלף, ואחרי שנבחר ה-Fighter. נחשב כהוצג רק כשהוטל או נסגר (done). אם אי אפשר להטיל עכשיו על ה-Fighter, הוא מחכה לתור אחר
const pal=V=>V.p.findIndex(P=>P.cls==='fighter');
TIP.faith={ card:'faithcard', want:c=>{ const P=c.V.p[c.ME], w=pal(c.V); return P.cls==='cleric'&&P.hand.includes('faithcard')&&w>=0&&!DC.duo.engine.blocked(c.V,c.ME,DC.duo.cards.faithcard,w); }, at:()=>$$('.hand .card[data-id=faithcard]').slice(-1), then:()=>[body(pal(DC.ui.V))] };
TIP.down={ want:c=>c.V.p[c.ME].hp>0&&fallen(c.V)>=0, at:()=>[body(fallen(DC.ui.V))], name:()=>DC.duo.classes[DC.ui.V.p[fallen(DC.ui.V)].cls].name };
// Hold Person תפס גיבור, וה-Fanatic ריפא. החץ אל ה-Fanatic
const fan=V=>V.p.findIndex(P=>P.cls==='fanatic'&&P.hp>0), atFan=()=>{ const w=fan(DC.ui.V); return w<0?[]:[body(w)]; };
TIP.hold={ want:c=>fan(c.V)>=0&&c.V.p.some(P=>P.side===0&&P.hp>0&&P.st.some(s=>s.id==='held')), at:atFan };
TIP.mend={ want:c=>{ const w=fan(c.V); return w>=0&&c.V.p[w].used.mended>0&&c.V.p.some(P=>P.cls==='armor'&&P.hp>0); }, at:atFan };
// המנהרות: מי שבלוע בקובייה, ו-Sneak Attack בתור הראשון של Rogue
const eaten=V=>V.p.findIndex(P=>P.hp>0&&DC.duo.engine.within(P));
TIP.inside={ want:c=>c.V.p[c.ME].cls!=='rogue'&&eaten(c.V)>=0, at:()=>{ const V=DC.ui.V, w=eaten(V); return w<0?[]:[body(DC.duo.engine.host(V,w))]; } };
// ההסבר מצביע על יריב שאפשר לתקוף עכשיו: קודם מי שבמוקד, אחר כך הקרוב. אין כזה: על ה-Rogue
const prey=()=>{ const { V, foe }=DC.ui, E=DC.duo.engine, me=DC.ui.state().me, P=V.p[me], acts=DC.duo.classes[P.cls].actions.filter(a=>a.range&&!a.pick&&!a.aid&&!a.lift&&a.lvl<=P.lvl), l=V.p.map((Q,i)=>i).filter(i=>V.p[i].side!==P.side&&V.p[i].hp>0&&acts.some(a=>!E.blocked(V,me,a,i))); return l.includes(foe)?foe:l.sort((a,b)=>E.dist(P.pos,V.p[a].pos)-E.dist(P.pos,V.p[b].pos))[0]??me; };
TIP.sneak={ want:c=>c.V.p[c.ME].cls==='rogue', at:()=>[body(prey())] };
TIP.rogue={ want:c=>c.V.p[c.ME].cls==='rogue', at:()=>[body(DC.ui.state().me)] };
// הקן: חרוט מסומן, ושיר שתפס גיבור
const flame=V=>V.zones.some(z=>z.id==='breath'), harp=V=>V.p.findIndex(P=>P.cls==='harpy'&&P.hp>0);
// השם = אחרי מי האש נופלת. ריק = אחרי מי שמשחק עכשיו
TIP.breath={ want:c=>flame(c.V), name:()=>{ const V=DC.ui.V, z=V.zones.find(z=>z.id==='breath'), w=z?DC.ui.lastOf(z.src):V.turn; return w===V.turn?'':DC.duo.classes[V.p[w].cls].name; }, at:()=>$$('.cell .wl').slice(0,1).map(x=>x.closest('.cell')) };
TIP.song={ want:c=>harp(c.V)>=0&&c.V.p.some(P=>P.side===0&&P.hp>0&&P.st.some(s=>s.id==='lured')), at:()=>{ const w=harp(DC.ui.V); return w<0?[]:[body(w)]; } };
// אחרי ההסבר על Cleric: שורת ה-Spell Slots
TIP.slots={ want:c=>c.V.p[c.ME].cls==='cleric', at:()=>$$('.pan.me .slots') };
// מישהו עומד בקו של התקפה מרחוק שאפשר עכשיו, מול המטרה שבמוקד או אחרת. מחזיר את מי שחוסם, או -1. הכלל רק ב-screen במנוע
const inWay=c=>{ const V=c.V, D=DC.duo, e=D.engine, w=c.ME, P=V.p[w]; if(P.hp<=0) return -1; const L=[...P.hand.map(id=>D.cards[id]),...D.classes[P.cls].actions.filter(a=>a.lvl<=P.lvl)].filter(d=>d.range>1&&!d.pick&&!d.react&&(d.ops||[]).some(o=>o.op==='atk'&&!o.summon&&o.kind!=='melee'));
  for(const t of [c.FOE,...foes(V)]) if(V.p[t]?.hp>0&&!e.cover(V,P.pos,V.p[t].pos)&&L.some(d=>!e.blocked(V,w,d,t))){ const i=e.screen(V,w,P.pos,V.p[t].pos); if(i>=0) return i; } return -1; };
let blocker=-1; TIP.cover={ want:c=>(blocker=inWay(c))>=0, at:()=>blocker<0?[]:[body(blocker)] };
// הדרקון: אחרי הנשימה הראשונה, כשהוא ממריא, וכשהוא מתרסק
const wing3=V=>V.p.find(P=>P.ph&&P.hp>0), chest=()=>$$('.bhp').filter(x=>x.offsetWidth).concat($$('.tile.f').filter(x=>x.offsetWidth)).slice(0,1);
TIP.glow={ want:c=>!!wing3(c.V)?.st.some(s=>s.id==='glow'), at:chest };
TIP.winch={ want:c=>wing3(c.V)?.ph===2, at:()=>$$('.cell.wo') };
TIP.rage={ want:c=>wing3(c.V)?.ph===3, at:()=>$$('.cell .wl').slice(0,1).map(x=>x.closest('.cell')).concat(chest()).slice(0,1) };
TIP.adv.want=()=>TIP.adv.at().length>0;
// נחשב כהוצג רק כשהוא נסגר: מי שיצא באמצע יראה אותו כשיחזור
// הסבר שנעלם מהר כי התור נגמר או כי פעלת (ולא בלחיצה עליו) עוד לא נקרא, אז הוא יחזור. SHOWN = כמה זמן מספיק
let since=0, shut=-1e9; const SHOWN=1500, GAP=400; const done=read=>{ if(cur){ if(read||!TIP[cur].card&&performance.now()-since>=SHOWN) data.tips.seen[cur]=1; cur=null; save(); } }, close=read=>{ done(read); unhint(); }, unhint=()=>{ DC.guide.hide(); $$('.hint').forEach(x=>x.classList.remove('hint')); };
const off=()=>{ data.tips.off=1; save(); close(1); };
// מה שהבועה לא מסתירה אף פעם: דמויות, HP, ‏AC, ‏ADV וכפתורים
const keep=()=>[...$$('.tok').filter(t=>DC.ui.V.p[t.dataset.u].hp>0).map(t=>t.querySelector('.fig')),...$$('.plt .hpb,.plt .acb,.fadv,.pan .hp,.tile .hp,.tile .ac,.pan .bust,.tile .bust,.game .ab,.game .endb,.tools button')].filter(x=>x&&x.getBoundingClientRect().width);
// ADV אדום על יריב, רק כשההתקפה שלו מהמקום הזה באמת ב-Advantage. מתעדכן בכל ציור
function marks(V){ const mine=V.p.map((P,w)=>w).filter(w=>V.p[w].side===0&&V.p[w].hp>0); $$('.tok[data-w=foe]').forEach(t=>{ const w=+t.dataset.u, on=mine.some(me=>J.adv(V,E(),w,me)), b=t.querySelector('.fadv'); if(on&&!b){ const n=document.createElement('b'); n.className='fadv'; n.textContent=N.adv; n.setAttribute('aria-label',N.advOn(DC.classes[V.p[w].cls].name)); t.append(n); } else if(!on&&b) b.remove(); }); }
function render(c){ marks(c.V); DC.dragonUI.draw(); if(data.tips.off) return unhint(); if(c.V.turn!==c.ME){ done(); return unhint(); }
  if(cur&&!TIP[cur].want(c)) done();
  if(c.ready&&!cur&&!DC.ui.picked){ cur=(fight?.tips||[]).find(id=>!data.tips.seen[id]&&TIP[id].want(c))||null; if(cur) since=performance.now(); }
  const T0=TIP[cur], pk=DC.ui.picked, two=!!(cur&&pk&&T0.card&&T0.card===pk.id), to=cur&&(!pk||two)?(two?T0.then():T0.at()):[]; if(!to.length) return unhint(); $$('.hint').forEach(x=>x.classList.remove('hint')); (cur==='adv'?$$('.fadv'):to).forEach(x=>x.classList.add('hint'));
  const t=N.tip[cur+(two?2:'')], odds=DC.ui.odds; DC.guide.say({ key:'j2:'+cur+(two?2:'')+(odds?'':'-'), card:T0.card, text:typeof t==='function'?t(odds,TIP[cur].name?.()):t, at:to, keep, quiet:cur==='adv', clean:1, top:1, wide:['adv','axe','slots','cover','inside','rogue','sneak','breath','song'].includes(cur), btn:[L.gotIt,()=>{ /* לחיצה כפולה על ההסבר הקודם לא סוגרת גם את זה */ if(performance.now()-shut<GAP) return; shut=performance.now(); close(1); DC.ui.redraw(); }], side:[L.noTips,off] }); }
// ההסבר על ADV בלי חץ: התגים עצמם מודגשים, וחץ היה עובר על HP
// בחירה שנפתחה או נסגרה משנה את ההסבר
const again=()=>setTimeout(()=>{ if(cur&&$('.game.th')) DC.ui.redraw(); },0);
document.addEventListener('click',again); document.addEventListener('keyup',e=>e.key==='Escape'&&again());
// בתפריט ☰: להדליק ולכבות. הדלקה מחזירה גם את מה שכבר הוצג
const rows=()=>`<div class="rset tset" role="group" aria-label="${L.tips}"><h3>${L.tips}</h3>${['on','off'].map(k=>`<button data-k="${k}" aria-pressed="${!data.tips.off===(k==='on')}">${L[k]}</button>`).join('')}</div>`;
const bind=m=>m.querySelectorAll('.tset button').forEach(b=>b.onclick=()=>{ if(b.dataset.k==='on'){ if(data.tips.off) data.tips={ off:0, seen:{}, v:2 }; save(); } else off(); b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b)); });
DC.journey2UI={ going, open, boot, kept:()=>data, get tip(){ return cur; } };
})();
