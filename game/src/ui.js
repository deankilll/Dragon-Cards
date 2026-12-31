// ממשק. מקבל אירועים מהמנוע, מציג אותם אחד אחרי השני, ומחזיר למנוע את הבחירות של השחקן.
(function(){
const T=DC.str, icon=DC.icon, $=s=>document.querySelector(s), app=$('#app');
// הסט שמשחקים בו: DC (1 נגד 1 והמסע) או DC.duo (2 נגד 2). DC.now בשביל האפקטים והצלילים
let E,AI,cards,classes,statuses,granted,zones; const use=D=>{ ({ cards, classes, statuses, granted, zones }=D); E=D.engine; AI=D.ai; DC.now=D; }; use(DC);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches; DC.speed=1; DC.aiSamples=40; DC.aiMs=140;
// נגיעה במסך בזמן שמשהו מוצג מקצרת את מה שמוצג עכשיו. hurry: גם הקובייה נעצרת
const naps=new Set(); let hurry=false,ate=false;
const wait=ms=>new Promise(r=>{ const f=()=>{ clearTimeout(id); naps.delete(f); r(); }, id=setTimeout(f,ms*DC.speed*(calm?.75:1)); naps.add(f); });
const el=(h,p)=>{ const t=document.createElement('template'); t.innerHTML=h.trim(); const n=t.content.firstElementChild; if(p) p.append(n); return n; };
let S=null,V=null,ME=0,FOE=1,game=0,sel=null,resolveTurn=null,logs=[],phase='menu',side='fighter',busy=false,fresh=null,rival=null;
// step = בחירת משבצת באמצע פעולה (תזוזה חינם): opts משבצת -> שטחים שפוגעים בדרך, at מחכה לאישור, end עונה למנוע
let step=null;
// J = קרב של המסע (journey-ui.js), או null ב-1 נגד 1. lastHit = מי מהאויבים נפגע אחרון
let J=null,lastHit=null;
// TM = קרב 2 נגד 2 (duo-ui.js), או null. ME הוא אז הדמות שלי שבתור או שנשאלת. pair = מי תוקף את מי עכשיו
let TM=null,pair=null;
// הצד שלי. ב-1 נגד 1 ובמסע זה תמיד רק ME
const ours=w=>S.p[w].side===S.p[ME].side;
// פעולה על חבר: חיזוק, ריפוי או הרמה
const ally=def=>!!TM&&!!def&&!!(def.aid||def.lift);
// ---------- כמה אויבים ----------
// FOE = המטרה שבמוקד. ב-1 נגד 1 זה תמיד היריב היחיד
const isFoe=w=>V.p[w].side!==V.p[ME].side, enemies=()=>[...V.p.keys()].filter(isFoe), multi=()=>!!TM||enemies().length>1, living=()=>enemies().filter(i=>V.p[i].hp>0);
// מי שבלוע בקובייה: באותה משבצת, מצויר בתוכה. swal(w) = הוא בפנים
const swal=w=>E.within?.(V.p[w])||false;
const foeAt=p=>{ const l=living().filter(i=>E.on(V.p[i],p)); return l.find(i=>!E.fixed(V.p[i]))??l[0]??-1; }; // מי שעומד מתחת לדרקון קודם לו
// המטרות שאפשר להפעיל עליהן את הפעולה, והחלשה מביניהן
const targets=def=>living().filter(t=>!E.blocked(V,ME,def,t)), weakest=l=>l.slice().sort((a,b)=>V.p[a].hp-V.p[b].hp||E.dist(V.p[ME].pos,V.p[a].pos)-E.dist(V.p[ME].pos,V.p[b].pos))[0];
const aimed=def=>multi()&&def.range&&!def.pick&&!ally(def);
// אין אף יריב עומד (בין גלים בקרב של מסע): מי שנפל הוא לא מטרה
const mark1=()=>living().length?FOE:undefined;
// lockOf = נעול תמיד, בכל תור ואצל כל דמות: רמה, ואז משאב. blockedMe = כל הסיבות, והנעילות האלה קודמות. myTurn: אחרי שה-Action וה-Bonus התחדשו (האירוע turn), כי בתחילת התור V עוד מחזיק את מה שנוצל
let begun=-1; const lockOf=(P,d)=>(d.level??d.lvl)>P.lvl?'lvl':d.s&&P.slots<1?'slot':null, myTurn=()=>V.turn===ME&&begun===ME, whyNow=d=>lockOf(V.p[ME],d)||(myTurn()||d.react?blockedMe(d):null);
const blockedMe=def=>lockOf(V.p[ME],def)||(aimed(def)&&targets(def).length?null:multi()&&def.range&&!def.pick&&!ally(def)?E.blocked(V,ME,def,mark1()):E.blocked(V,ME,def));
// מי נמצא מול w: בשביל אפקטים והתקפות בדרך
const foeOf=w=>pair&&pair.includes(w)&&pair[0]!==pair[1]?pair[pair[0]===w?1:0]:isFoe(w)?ME:isFoe(V.turn)?V.turn:FOE;
// ---------- שמירה ----------
const KEY='dragon-cards-save';
// רמת היריב: normal או hard. נשמרת בין משחקים, ומשחק שממשיכים שומר על הרמה שבה התחיל
let level='normal'; const LKEY=KEY+'-level'; try{ if(localStorage.getItem(LKEY)==='hard') level='hard'; }catch(e){}
const setLevel=l=>{ level=l==='hard'?'hard':'normal'; try{ localStorage.setItem(LKEY,level); }catch(e){} };
const snap=()=>S&&phase==='main'&&S.over===null&&!busy&&S.turn===ME?{ v:DC.version, S:{...S,ev:[],stat:null}, ME, foe:playing, logs:logs.slice(-60), at:Date.now() }:null;
let kept=null; function store(x){ if(J) return J.save(x); if(TM) return TM.save(x); kept=x; try{ x?localStorage.setItem(KEY,JSON.stringify(x)):localStorage.removeItem(KEY); }catch(e){} }
function saved(){ try{ const x=JSON.parse(localStorage.getItem(KEY)); if(fits(x)) return x; }catch(e){} return fits(kept)?kept:null; }
// מה ששמור, בשביל "המשך משחק". גם ל-duo-ui.js יש כזה, והאחרון ששיחקו בו ראשון
function resumable(){ const x=saved(), nm=w=>classes[x.S.p[w].cls].name; return x&&{ id:'res', at:x.at||0, text:T.savedDuel(nm(x.ME),nm(1-x.ME),x.S.round), go:()=>resume(x) }; }
// משחק מגרסה שעדיין מתאימה, וכל הקלפים והמקצועות שבו מוכרים
// משחק שמור מגרסה שלא מתאימה: לא נמחק, עובר הצדה, ומודיעים פעם אחת
const NOTE=KEY+'-note';
function shelve(){ try{ const raw=localStorage.getItem(KEY); if(!raw) return; let x=null; try{ x=JSON.parse(raw); }catch(e){} if(fits(x)) return; localStorage.setItem(`${KEY}-old-${x?.v||'x'}-${Date.now()}`,raw); localStorage.setItem(NOTE,x?.v||'?'); localStorage.removeItem(KEY); }catch(e){} }
const oldNote=()=>{ let v=null; try{ v=localStorage.getItem(NOTE); }catch(e){} return v?`<div class="jnote" role="status"><span>${T.oldGame(v==='?'?'':v)}</span><button id="gnok">${T.j.gotIt}</button></div>`:''; };
function fits(x){ try{ return !!x&&DC.saves.includes(x.v)&&x.S.p.every(P=>classes[P.cls]&&[...P.hand,...P.deck,...P.disc].every(id=>cards[id])); }catch(e){ return false; } }
// ---------- טקסט ----------
// שני מונחים באנגלית עם פסיק או נקודה ביניהם: סימן כיוון, כדי שהסדר לא יתהפך בעברית
const num=s=>s.replace(/\u200e/g,'').replace(/([A-Za-z0-9}][.,:]) (?=[A-Z{])/g,'$1 \u200f').replace(/[+\u2212]?\d+d\d+(?:[+\u2212-]\d+)*(?:\+\d+d\d+)*|[+\u2212]\d+/g,m=>`<bdi>${m}</bdi>`);
const dstr=(d,p,x)=>d?`${d[0]}d${d[1]}${x?`+${x[0]}d${x[1]}`:''}${p?(p>0?'+':'−')+Math.abs(p):''}`:'';
function find(ops,k){ for(const o of ops||[]){ if(o[k]&&o.op!=='heal') return o; const q=find(o.on,k)||find(o.fail,k); if(q) return q; } return null; }
function describe(P,def){ const ops=def.ops||(def.react&&def.react.after)||[], o=find(ops,'d'), sc=o?E.scaled(P,def,o):{}, h=ops.find(x=>x.op==='heal'), w=def.text.includes('{w}')?E.scaled(P,null,E.strikeOp(P)):null;
  return num(def.text.replace('{m}',E.speed(P)+1).replace('{d}',o?dstr(sc.d,sc.plus,o.d2):'').replace('{n}',sc.count||'').replace('{w}',w?dstr(w.d,w.plus):'').replace('{h}',h?h.d[0]?dstr(h.d,E.healPlus(P,def,h)):E.healPlus(P,def,h)+' HP':'')); }
// מה שיורד מהקלף ונפתח בלחיצה: more מהנתונים, ומה עושה מצב שהשם שלו כתוב על הקלף
const WORDS=['prone','restrained','blinded'];
const moreOf=(P,d)=>[...(d.more?[describe(P,{...d,text:d.more})]:[]),...WORDS.filter(k=>d.text.includes(statuses[k].name)).map(k=>`<bdi>${statuses[k].name}</bdi>: ${num(T.whose(statuses[k].text,true))}`)];
const fullText=s=>s.text+(s.more?' '+s.more:'');
const costIc=c=>[...c].map(x=>`<span class="c-${x}">${icon(x)}</span>`).join('');
function cardHTML(id,P,o={}){ const c=cards[id], locked=c.level>P.lvl;
  return `<${o.tag||'button'} class="card ${o.big?'big':''} ${locked&&!o.open?'locked':''} ${c.name.length>19?'l3':''} ${o.cls||''}" data-id="${id}" ${o.at||''} aria-label="${c.name}, Level ${c.level}, ${T.cost[c.cost]}${locked?', '+T.why.lvl(c.level):''}">${DC.glass(c.icon,id)}<span class="nm">${c.name}</span>${o.big?`<span class="tx">${describe(P,c)}</span><span class="ty"><span>${costIc(c.cost)}</span>${T.cost[c.cost]}${c.s?`<span class="c-s k-${kindOf(c.cls)}">${icon(kindOf(c.cls))}</span>${resOf(c.cls).cost}`:''}${c.conc?`<span>${icon('conc')}</span>`:''}${c.range?`<span>${T.range(c.range)}</span>`:''}</span>`:''}<span class="lv">${c.level}</span>${c.range?`<span class="rg">${icon('range')}${c.range}</span>`:''}<span class="co">${costIc(c.cost)}${c.s?`<span class="c-s sl k-${kindOf(c.cls)}">1${icon(kindOf(c.cls))}</span>`:''}</span><span class="lock">${icon('lock')}<em>${T.duo.locked}</em><b>${c.level}</b></span></${o.tag||'button'}>`; }
const whyText=(r,def)=>TM&&(r==='target'||r==='nomate')?T.duo.none:TM&&r==='far'&&(ally(def)||def?.pick==='blast')?(def.pick?T.duo.farBlast:def.range>1?T.duo.farAid:T.duo.far):r==='lvl'?T.why.lvl(def.level??def.lvl):r==='slot'?`${resOf(V.p[ME].cls).none}${moreSlots(V.p[ME],'. ')}`:r==='full'?resOf(V.p[ME].cls).full:r==='nocover'&&E.has(V.p[ME],'sneakHalf')?T.why.nocoverHalf:T.why[r]||T.why.wait;
// המשאב של המקצוע: slot = Spell Slots, stamina = Stamina. אותו שם לאייקון, לצבע ולטקסטים
const kindOf=cls=>classes[cls].slots.kind||'slot', resOf=cls=>T.res[kindOf(cls)];
// מתי מקבלים עוד
const moreSlots=(P,pre='')=>{ const f=classes[P.cls].features.find(f=>f.slots&&f.lvl>P.lvl); return f?pre+T.moreSlots(f.slots,f.lvl):''; };
// ---------- צלילים ----------
// שורת "כמה צריך להוציא", לפני הטלה ובמסך הקובייה. דלוק כברירת מחדל
const OKEY=KEY+'-odds'; let showOdds=true; try{ showOdds=localStorage.getItem(OKEY)!=='off'; }catch(e){}
const bindOdds=m=>m.querySelectorAll('.oset:not(.sset,.eset) button').forEach(b=>b.onclick=()=>{ showOdds=b.dataset.k==='on'; try{ localStorage.setItem(OKEY,showOdds?'on':'off'); }catch(e){} b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b)); if(sel) sheet(); });
// הטלות נזק: full = גדולה כשמגיע, fast = תמיד קטנה, off = רק ביומן. בנפרד למכות שלי ושל היריב
const RKEY=KEY+'-rolls', rolls={ me:'full', foe:'fast' }; try{ const x=JSON.parse(localStorage.getItem(RKEY)||'{}'); for(const q in rolls) if(['full','fast','off'].includes(x[q])) rolls[q]=x[q]; }catch(e){}
const rollRows=()=>Object.keys(rolls).map(q=>`<div class="rset" role="group" aria-label="${T.rolls[q]}"><h3>${T.rolls[q]}</h3>${['full','fast','off'].map(k=>`<button data-q="${q}" data-k="${k}" aria-pressed="${rolls[q]===k}">${T.rolls[k]}</button>`).join('')}</div>`).join('')+(phase!=='main'||TM?sumRow():'')+endRow()+`<div class="rset oset" role="group" aria-label="${T.odds.title}"><h3>${T.odds.title}</h3>${['on','off'].map(k=>`<button data-k="${k}" aria-pressed="${showOdds===(k==='on')}">${T.odds[k]}</button>`).join('')}</div>`;
// סיכום הנזק: שייך לקרבות של צוות, אז בתפריט של 1 נגד 1 ושל האימון הוא לא מופיע
const SKEY=KEY+'-dmgs'; let showSum=true; try{ showSum=localStorage.getItem(SKEY)!=='off'; }catch(e){}
const sumRow=()=>`<div class="rset oset sset" role="group" aria-label="${T.dmgs.title}"><h3>${T.dmgs.title}</h3>${['on','off'].map(k=>`<button data-k="${k}" aria-pressed="${showSum===(k==='on')}">${T.dmgs[k]}</button>`).join('')}</div>`;
const bindSum=m=>m.querySelectorAll('.sset button').forEach(b=>b.onclick=()=>{ showSum=b.dataset.k==='on'; try{ localStorage.setItem(SKEY,showSum?'on':'off'); }catch(e){} if(!showSum) $('.dmgs')?.remove(); b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b)); });
// תזכורת בסיום תור: השאלה לפני סיום, והשורה "נשארה תנועה" על הכפתור. דלוק כברירת מחדל
const NKEY=KEY+'-ends'; let showEnds=true; try{ showEnds=localStorage.getItem(NKEY)!=='off'; }catch(e){}
const endRow=()=>`<div class="rset oset eset" role="group" aria-label="${T.ends.title}"><h3>${T.ends.title}</h3>${['on','off'].map(k=>`<button data-k="${k}" aria-pressed="${showEnds===(k==='on')}">${T.ends[k]}</button>`).join('')}</div>`;
const bindEnds=m=>m.querySelectorAll('.eset button').forEach(b=>b.onclick=()=>{ showEnds=b.dataset.k==='on'; try{ localStorage.setItem(NKEY,showEnds?'on':'off'); }catch(e){} b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b)); if(phase==='main') endHint(); });
const bindRolls=m=>{ bindOdds(m); bindSum(m); bindEnds(m); m.querySelectorAll('.rset:not(.oset) button').forEach(b=>b.onclick=()=>{ rolls[b.dataset.q]=b.dataset.k; try{ localStorage.setItem(RKEY,JSON.stringify(rolls)); }catch(e){} b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b)); }); };
const sndIn=()=>icon(DC.sound.muted?'mute':'sound'), sndBtn=()=>`<button class="snd" aria-label="${T.sound}" aria-pressed="${!DC.sound.muted}">${sndIn()}</button>`;
function bindSnd(){ const all=[...document.querySelectorAll('.snd')]; for(const b of all) b.onclick=()=>{ DC.sound.toggle(); for(const x of all){ x.innerHTML=sndIn(); x.setAttribute('aria-pressed',!DC.sound.muted); } }; }
// ---------- מסכים ----------
const heroes=()=>Object.keys(classes).filter(c=>!classes[c].monster);
// כפתור החזרה של הטלפון (ושל הדפדפן): לכל מסך חוץ מהראשי יש לאן לחזור. רשומה אחת בהיסטוריה, ומתחדשת אחרי כל חזרה. חלון פתוח נסגר קודם
let backTo=null, held=false; const hold=()=>{ if(held) return; try{ history.pushState({dc:1},''); held=true; }catch(e){} };
function nav(f){ backTo=f; if(f) hold(); }
try{ held=!!history.state?.dc; }catch(e){}
addEventListener('popstate',()=>{ held=false; const end=$('.modal.dend'), m=[...document.querySelectorAll('.modal:not(.dend)')].at(-1); if(!m&&!backTo) return history.back(); if(m) m.remove(); else if(end) end.querySelector('#mn').click(); else if(!$('.react')) backTo(); if(backTo) hold(); });
// המסך הראשי: ארבעה מצבים, והשאר קטן למטה. להמשיך = יש במצב הזה קרב שמור. שחקן חדש: הטוטוריאל מודגש
const isNew=()=>!DC.journeyUI?.known();
function menu(){ game++; step=null; J=null; TM=null; use(DC); phase='menu'; S=null; nav(null); const both=l=>l.map(DC.figure).join('');
  const modes=[['jr',T.j.title,DC.figure('fighter'),DC.journeyUI.going()],['j2',T.j2.name,DC.j2art.dragon(),DC.journey2UI.going()],['duel',T.duel,both([side,rival]),!!saved()],['duo',T.duo.title,both(DC.duoUI.teams),!!DC.duoUI.resumable()]];
  app.innerHTML=`<div class="screen hm"><h1>${T.title}</h1><div class="md4">${modes.map(([id,n,f,on])=>`<button class="mode ${id==='jr'&&isNew()?'new':''}" id="${id}"><span class="fg">${f}</span><b>${n}</b>${on?`<em>${T.wipe.old}</em>`:''}</button>`).join('')}</div><div class="hmr"><button class="chip" id="set">${T.settings}</button><button class="chip" id="about">${T.about}</button>${sndBtn()}<span class="ver">v${DC.version}</span></div></div>`; bindSnd();
  $('#jr').onclick=()=>DC.journeyUI.open(); $('#j2').onclick=()=>DC.journey2UI.open(); $('#duel').onclick=()=>enter(resumable(),T.duel,who); $('#duo').onclick=()=>enter(DC.duoUI.resumable(),T.duo.title,DC.duoUI.open);
  $('#about').onclick=about; $('#set').onclick=()=>{ const m=modal(T.settings,rollRows()+progRow); m.classList.add('msets'); bindRolls(m); bindProg(m); }; }
// העברת ההתקדמות בין האתר לקישור של Claude: קוד טקסט (site.js). רק מהמסך הראשי, כשאין קרב פתוח
const PG=T.prog, progRow=`<div class="pset"><button class="chip" id="pcopy">${PG.copy}</button><button class="chip" id="ppaste">${PG.paste}</button></div>`, box=(ro,at)=>`<textarea class="pcode" dir="ltr" rows="4" spellcheck="false" autocomplete="off" autocapitalize="off" ${ro?'readonly':''} aria-label="${at}" placeholder="${ro?'':at}"></textarea>`;
function bindProg(m){ const b=m.querySelector('#pcopy'); b.onclick=async()=>{ const c=DC.site.code(); if(!c) return void(b.textContent=PG.none); if(await DC.site.copy(c)) return void(b.textContent=PG.done);
    /* הדפדפן לא נתן להעתיק לבד */ m.remove(); const t=modal(PG.copy,`<p>${PG.by}</p>${box(1,PG.by)}`).querySelector('textarea'); t.value=c; t.focus(); t.select(); };
  m.querySelector('#ppaste').onclick=()=>{ m.remove(); const q=modal(PG.paste,`${box(0,PG.here)}<p class="perr" role="alert"></p><div class="row"><button class="btn" id="pnext">${PG.next}</button></div>`), t=q.querySelector('textarea'), no=q.querySelector('.bx>.btn'); no.classList.add('alt'); no.textContent=PG.no; t.focus();
    q.querySelector('#pnext').onclick=()=>{ const x=DC.site.read(t.value); if(x.bad) return void(q.querySelector('.perr').textContent=PG[x.bad]); q.remove();
      const a=modal(PG.ask,`<p>${PG.warn}</p><p class="perr" role="alert"></p><div class="row"><button class="btn" id="pyes">${PG.yes}</button></div>`), n=a.querySelector('.bx>.btn'); n.classList.add('alt'); n.textContent=PG.no; a.querySelector('#pyes').onclick=()=>{ if(DC.site.put(x.data)) location.reload(); else a.querySelector('.perr').textContent=PG.full; }; }; }; }
// מצב עם משחק שמור: להמשיך או משחק חדש. השמור נמחק רק כשהמשחק החדש מתחיל
function enter(x,title,go){ if(!x) return go(); const m=modal(title,`<p>${x.text}</p><div class="row"><button class="btn" id="wold">${T.wipe.old}</button><button class="btn alt" id="wnew">${T.wipe.new}</button></div>`); m.classList.add('wipe'); m.querySelector('#wold').onclick=()=>{ m.remove(); x.go(); }; m.querySelector('#wnew').onclick=()=>{ m.remove(); go(); }; }
// שני מסכי ההכנה, אותו מבנה ב-1 נגד 1 וב-2 נגד 2: דמויות, ואז זירה. foot = הכפתור שלמטה
function prep(title,back,body,foot,cls=''){ app.innerHTML=`<div class="screen teamsc ${cls}"><button class="bk" id="bk" aria-label="${T.back}">${icon('back')}</button><h1>${title}</h1>${body}<div class="gorow">${foot}</div></div>`; $('#bk').onclick=back; nav(back); }
const pick1=(c,k,on,C=classes[c],i='')=>`<button class="pk ${k}" data-c="${c}" aria-pressed="${on}">${i}${DC.figure(c)}<b>${C.name}</b>${k==='m'?`<span class="row"><span class="stat">${icon('heal')}${C.hp}</span><span class="stat">${icon('shield')}${C.ac}</span></span>`:''}</button>`;
// 1 נגד 1, מסך הדמויות. הבחירה האחרונה נזכרת
const foeFor=c=>c==='fighter'?'wizard':'fighter', WKEY=KEY+'-who';
rival=foeFor(side); try{ const x=JSON.parse(localStorage.getItem(WKEY)); if(x&&x.me!==x.foe&&[x.me,x.foe].every(c=>heroes().includes(c))){ side=x.me; rival=x.foe; } }catch(e){}
const keepWho=()=>{ try{ localStorage.setItem(WKEY,JSON.stringify({ me:side, foe:rival })); }catch(e){} };
function who(){ leave(); if(rival===side) rival=foeFor(side);
  prep(T.duel,menu,`${oldNote()}<div class="cols"><section class="tm"><h2>${T.choose}</h2><div class="pks">${heroes().map(c=>`<div class="sd">${pick1(c,'m',c===side)}<button class="lvo" data-c="${c}" aria-label="${T.lvls} ${classes[c].name}">${T.lvls}</button></div>`).join('')}</div></section><section class="tf"><h2>${T.chooseFoe}</h2><div class="pks f three">${heroes().filter(c=>c!==side).map(c=>pick1(c,'f',c===rival)).join('')}</div></section></div>`,`<button class="btn go" id="next">${T.next}</button>`,'duelsc');
  app.querySelectorAll('.pk').forEach(b=>b.onclick=()=>{ if(b.classList.contains('m')) side=b.dataset.c; else rival=b.dataset.c; if(rival===side) rival=foeFor(side); keepWho(); who(); });
  app.querySelectorAll('.lvo').forEach(b=>b.onclick=()=>levels(b.dataset.c)); $('#next').onclick=field;
  if($('#gnok')) $('#gnok').onclick=()=>{ try{ localStorage.removeItem(NOTE); }catch(e){} $('.jnote').remove(); }; }
// מי מול מי, מעל הזירות
const versus=(a,b)=>`<div class="versus"><span class="m">${a.map(DC.figure).join('')}</span><b>${T.against}</b><span class="f">${b.map(DC.figure).join('')}</span></div>`;
// 1 נגד 1, מסך הזירה ורמת היריב
function field(){ prep(T.duel,who,`${versus([side],[rival])}${DC.arena.html('duel')}<div class="lvls" role="group" aria-label="${T.foeLevel}"><h2>${T.foeLevel}</h2>${Object.keys(T.levels).map(l=>`<button data-l="${l}" aria-pressed="${l===level}">${T.levels[l]}</button>`).join('')}</div>`,`<button class="btn go" id="go">${T.start}</button>`,'fieldsc');
  app.querySelectorAll('.lvls button').forEach(b=>b.onclick=()=>{ setLevel(b.dataset.l); app.querySelectorAll('.lvls button').forEach(x=>x.setAttribute('aria-pressed',x===b)); });
  DC.arena.bind('duel',app); $('#go').onclick=()=>start(side,undefined,rival); }
// במחשב: יומן, תפריט ופרטי דמות בטור השמאלי, אחד בכל פעם, בלי לכסות את הלוח ובלי לעצור את המשחק
const sideOff=()=>document.querySelectorAll('.modal.side').forEach(x=>x.remove());
function modal(title,html,mid){ const side=!mid&&desk()&&phase==='main'; hold(); if(side){ closePop(); sideOff(); } const m=el(`<div class="modal" role="dialog" aria-label="${title}"><div class="bx"><h2>${title}</h2>${html}<button class="btn">${T.close}</button></div></div>`,app); const x=()=>m.remove(); m.querySelector('.bx>.btn').onclick=x; m.onclick=e=>{ if(e.target===m) x(); }; if(side) m.classList.add('side'); return m; }
const about=()=>modal(T.about,`<div class="abt">${T.aboutBody}<p>${T.title} v${DC.version}</p></div>`).classList.add('abm');
let playing='normal';
// אחרי הבחירה: היד החדשה לרגע לפני הקרב. מה שהוחלף מתהפך במקומו לקלף החדש. נגיעה מדלגת. L = [{P, box, ix}], ix = המקומות שהוחלפו, מהקטן לגדול (כך המנוע מוסיף אותם, בסוף היד)
async function reveal(L){ const scr=$('.screen'), n=L.reduce((a,x)=>a+x.ix.length,0); let off=false, cut; const stop=new Promise(r=>cut=()=>{ off=true; r(); }), nap=ms=>off?0:Promise.race([wait(ms),stop]);
  scr.classList.add('rev'); scr.onclick=cut; const b=$('#ok'); b.removeAttribute('id'); b.disabled=true; app.querySelectorAll('.mull .card').forEach(c=>{ c.onclick=null; c.classList.remove('pick'); c.removeAttribute('aria-pressed'); });
  if(!n) return nap(600);
  const F=L.flatMap(({P,box,ix})=>{ const got=P.hand.slice(P.hand.length-ix.length); return ix.map((i,k)=>({ c:box.querySelector(`.card[data-i="${i}"]`), id:got[k], P })); });
  await nap(80); if(!calm&&!off){ F.forEach(x=>x.c.classList.add('flip')); await nap(220); }
  for(const x of F){ const m=el(cardHTML(x.id,x.P,{open:1,cls:'got'+(calm||off?'':' flip')})); m.style.cssText=x.c.style.cssText; x.c.replaceWith(m); x.m=m; } tell('draw',{}); F[0].m.offsetWidth; F.forEach(x=>x.m.classList.remove('flip'));
  await nap(1200); }
// החלפה ביד הפתיחה. keep = מספר הקלפים הראשונים שנשארים תמיד
const mullScreen=(note,keep=0,title=T.mullTitle)=>new Promise(done=>{ phase='mull'; const pick=new Set(), P=S.p[ME];
    app.innerHTML=`<div class="screen m1"><h1>${title}</h1><div>${note}</div><div class="mull">${P.hand.map((id,i)=>cardHTML(id,P,{open:1,at:`data-i="${i}"`,cls:i<keep?'kept':''})).join('')}</div><div class="mh">${T.mullHint}</div><button class="btn" id="ok">${T.mullKeep}</button><span class="ver">v${DC.version}</span></div>`;
    app.querySelectorAll('.mull .card').forEach(c=>{ if(+c.dataset.i<keep){ c.append(el(`<b class="keep">${T.mullStay}</b>`)); c.setAttribute('aria-disabled','true'); return; } c.onclick=()=>{ const i=+c.dataset.i; pick.has(i)?pick.delete(i):pick.add(i); c.classList.toggle('pick',pick.has(i)); c.setAttribute('aria-pressed',pick.has(i)); $('#ok').textContent=pick.size?T.mullSwap(pick.size):T.mullKeep; }; });
    $('#ok').onclick=e=>{ e.stopPropagation(); const ix=[...pick].sort((a,b)=>a-b); E.mulligan(S,ME,ix); reveal([{ P, box:$('.mull'), ix }]).then(done); }; });
// 2 נגד 2: שתי הידיים במסך אחד, וכפתור אחד. ההחלפה במנוע באותו סדר: קודם הדמות שמשחקת קודם
const mullTeam=us=>new Promise(done=>{ phase='mull'; nav(()=>{ leave(); DC.duoUI.field(); }); const picks=new Map(us.map(w=>[w,new Set()]));
    app.innerHTML=`<div class="screen mt"><h1>${T.mullTitle}</h1>${us.map(w=>{ const P=S.p[w]; return `<section data-u="${w}"><h2><span class="bust">${DC.bust(P.cls)}</span>${classes[P.cls].name}</h2><div class="mull">${P.hand.map((id,i)=>cardHTML(id,P,{open:1,at:`data-i="${i}" aria-pressed="false"`})).join('')}</div></section>`; }).join('')}<div class="mh">${T.mullHint}</div><button class="btn" id="ok">${T.mullKeep}</button><span class="ver">v${DC.version}</span></div>`;
    app.querySelectorAll('.mull .card').forEach(c=>c.onclick=()=>{ const k=picks.get(+c.closest('section').dataset.u), i=+c.dataset.i; k.has(i)?k.delete(i):k.add(i); c.classList.toggle('pick',k.has(i)); c.setAttribute('aria-pressed',k.has(i)); const n=[...picks.values()].reduce((a,x)=>a+x.size,0); $('#ok').textContent=n?T.mullSwap(n):T.mullKeep; });
    $('#ok').onclick=e=>{ e.stopPropagation(); const L=[]; for(const [w,k] of picks){ const ix=[...k].sort((a,b)=>a-b); E.mulligan(S,w,ix); L.push({ P:S.p[w], box:$(`section[data-u="${w}"] .mull`), ix }); } reveal(L).then(done); }; });
const clean=()=>{ chain=[]; after1=[]; rowsAt=null; boxH=0; parked=null; };
async function start(cls,seed,vs){ const g=++game; clean(); sums=[]; turnSums=[]; step=null; J=null; TM=null; use(DC); pair=null; DC.journeyUI?.mark(); side=cls; const other=vs&&vs!==cls?vs:foeFor(cls); rival=other; keepWho(); playing=level; store(null); ME=0; FOE=1; logs=[]; const first=Math.random()<.5?0:1;
  S=E.create({seed:seed??(Math.random()*2**31|0),first,cls:[cls,other],pillars:DC.arena.pillars('duel'),log:1});
  nav(field); await mullScreen(first===ME?T.first:T.second(DC.rules.secondHp));
  if(g!==game) return; E.mulligan(S,FOE,AI.mull(S,FOE)); phase='main'; V=E.clone(S); build(); loop(g,false); }
// עוזבים את המשחק בלי לצייר מסך: מסכי המסע מציירים בעצמם
function leave(){ game++; clean(); sums=[]; turnSums=[]; step=null; J=null; TM=null; use(DC); sel=null; resolveTurn=null; phase='menu'; S=null; }
// קרב של המסע: S מוכן, hooks מ-journey-ui.js. old = משחק שמור מאמצע הקרב
async function fight(x,hooks,old){ const g=++game; clean(); sums=[]; turnSums=[]; TM=null; use(DC); pair=null; step=null; resolveTurn=null; busy=false; J=hooks; S=x; S.ev??=[]; ME=0; FOE=1; playing='normal'; logs=old?.logs||[]; lastHit=null;
  if(!old&&hooks.mull){ nav(()=>hooks.quit()); await mullScreen(T.first,hooks.keep); if(g!==game) return; }
  phase='main'; V=E.clone(S); if(V.p[FOE].hp<=0) FOE=living()[0]??1; build(); loop(g,!!old); }
function resume(x){ const g=++game; clean(); sums=[]; turnSums=[]; J=null; TM=null; use(DC); pair=null; S=x.S; S.ev=[]; ME=x.ME; FOE=1-ME; side=S.p[ME].cls; rival=S.p[FOE].cls; playing=x.foe||'normal'; logs=x.logs||[]; phase='main'; V=E.clone(S); build(); loop(g,true); }
// צוות: S מוכן, hooks מ-duo-ui.js. שתי ידיים לבחירה, ואז אותה לולאה. קרב צוות של מסע (hooks.journey): גם J, בלי החלפת קלפים
async function team(x,hooks,old){ const g=++game; clean(); sums=[]; turnSums=[]; step=null; resolveTurn=null; busy=false; J=hooks.journey?hooks:null; use(DC.duo); TM=hooks; DC.duoUI.unlook(); told=0; late.clear(); pair=null; S=x; S.ev??=[]; sel=null; playing='normal'; logs=old?.logs||[]; lastHit=null; const all=[...S.p.keys()], us=all.filter(w=>S.p[w].side===0), them=all.filter(w=>S.p[w].side===1); ME=us[0]; FOE=them[0];
  if(!old&&!J){ await mullTeam(us); if(g!==game) return; for(const w of them) E.mulligan(S,w,AI.mull(S,w)); }
  ME=us.includes(S.turn)?S.turn:us.find(w=>S.p[w].hp>0)??us[0]; phase='main'; V=E.clone(S); if(V.p[FOE].hp<=0) FOE=living()[0]??FOE; build(); if(!old&&J?.enter){ await J.enter(()=>g===game); if(g!==game) return; } loop(g,!!old); }
// ---------- לוח ----------
// השחקן תמיד למטה
// במחשב הלוח מוטה, והמקומות באים מ-desk.js. rowOf = הקצה העליון והתחתון של המשבצת, באחוזים
const DK=DC.desk, vis=p=>TM||ME===0?p:E.N-1-p, cx=p=>desk()?DK.box(vis(p)).x:(vis(p)%E.W+.5)*100/E.W, cy=p=>desk()?DK.at(vis(p),.5,.93).y:((vis(p)/E.W|0)+.93)*100/E.H, rowOf=p=>desk()?DK.box(vis(p)):{t:(vis(p)/E.W|0)*100/E.H,b:((vis(p)/E.W|0)+1)*100/E.H};
// BIG = הדמות הגדולה בפינה במחשב. לא מתחלפת כששואלים את החבר על Reaction, כדי ששום דבר לא יזוז
let BIG=0, asking=false;
const cell=p=>$(`.cell[data-p="${p}"]`);
// בזירה של מסע יש דברים אחרים במקום עמודים (חבית, גדר), עם אותם חוקים. ‏cls של ההווים = מראה הזירה
const propName=p=>J?.propName?.(p)||T.pillar;
// דמות על הלוח והמד שלה
const tokHTML=w=>`<div class="tok${classes[S.p[w].cls].boss?' boss':''}${classes[S.p[w].cls].body?' fix':''}" data-w="${ours(w)?'me':'foe'}" data-u="${w}" data-c="${S.p[w].cls}" data-k="${S.p[w].cls}"><div class="in">${DC.token(S.p[w].cls)}</div>${!ours(w)&&multi()&&!TM?`<span class="tn">${unitNo(w)}</span>`:''}<span class="bnd"><i></i><i></i><i></i></span><span class="cv"></span><button class="cn" hidden></button></div>`;
const pltHTML=w=>`<span class="plt ${ours(w)?'m':'f'}${classes[S.p[w].cls].boss?' boss':''}" data-u="${w}"><span class="hpb"><i></i><b></b></span><span class="acb">${SHIELD}<em></em></span><s hidden></s></span>`;
// late = מי שכבר ב-V ועוד לא נכנס למסך. told = הסבב שכבר נכתב ביומן
const late=new Set(); let told=0, arrived=null; // arrived = גיבור שסיים להיכנס ועוד לא אמר את המשפט שלו
function build(){ asking=false; shot=null; nav(()=>phase==='main'&&openQuit()); const cells=[...Array(E.N)].map((_,v)=>{ const p=vis(v), x=v%E.W, y=v/E.W|0, pl=S.pillars.includes(p); return `<button class="cell ${(x+y)%2?'alt':''} ${pl?'pil':''}" data-p="${p}" aria-label="${pl?propName(p):T.cell(x,y)}">${pl?J?.prop?.(p)||DC.pillar():''}<span class="mk"></span></button>`; }).join('');
  BIG=ME;
  // אותו HTML לכל המצבים ולשני המסכים: duo = 2 נגד 2, mono = 1 נגד 1 והמסע, bossf = קרב בוס. jrn = היומן הקבוע של המחשב
  app.innerHTML=`<div class="game ${J?.cls||''} ${TM?'duo':'mono'}${!TM&&enemies().some(w=>classes[V.p[w].cls].boss)?' bossf':''}" data-big="1"><section class="strip"></section>${TM?'':'<section class="pan foe"></section>'}<section class="arena"><div class="board"><div class="floor">${cells}</div><div class="ray"></div><div class="rayt"></div>${[...S.p.keys()].sort((a,b)=>(a===ME)-(b===ME)).map(tokHTML).join('')}<div class="plates">${[...S.p.keys()].map(pltHTML).join('')}</div></div><div class="dice"></div></section><section class="pan me"></section><section class="acts"></section><section class="cans"></section>${TM?'<section class="peek" hidden></section>':''}<section class="hand"><div class="in"></div></section>${TM?'<div class="side-log"></div>':`<aside class="jrn"><header>${sndBtn()}<b>${T.log}</b><button class="mn" aria-label="${T.gameMenu}">☰</button></header><div class="side-log"></div></aside>`}</div>`;
  if(!TM){ bindSnd(); $('.jrn .mn').onclick=openQuit; }
  app.querySelectorAll('.cell').forEach(c=>c.onclick=()=>tapCell(+c.dataset.p));
  render(); if(logs.length){ const s=$('.side-log'); s.innerHTML=logs.join(''); s.scrollTop=s.scrollHeight; } }
const openLog=()=>{ if($('.modal.side.logm')) return sideOff(); const m=modal(T.log,`<div class="ev">${logs.join('')}</div>`); m.classList.add('logm'); const e=m.querySelector('.ev'); e.scrollTop=e.scrollHeight; };
const openQuit=()=>{ if($('.modal.side.menum')) return sideOff(); const m=modal(T.gameMenu,`<div class="row">${sndBtn()}</div>${rollRows()}${J?J.rows():''}<div class="row"><button class="btn alt" id="yes">${J?T.j.quit:T.quit}</button></div>`); m.classList.add('menum'); bindRolls(m); bindSnd(); J?.bind(m); m.querySelector('#yes').onclick=()=>{ m.remove(); J?J.quit():TM?TM.quit():menu(); }; };
// ריכוז: הקלף שמחזיק מצב או שטח. concWarn: מה הקלף הזה יסיים.
const holds=(ops,id)=>(ops||[]).some(o=>((o.op==='conc'||o.op==='zone')&&(!id||o.id===id))||holds(o.fail,id)||holds(o.on,id));
const concCard=id=>[...Object.values(cards),...Object.values(classes).flatMap(K=>K.actions||[])].find(c=>c.conc&&holds(c.ops,id));
const concWarn=(P,d)=>!P.conc||!d||!d.conc?'':T.concEnd(concCard(P.conc.id).name);
function concInfo(w){ const c=V.p[w].conc; if(c) info(T.concOn(concCard(c.id).name),`${num(zones[c.id]?zones[c.id].text:T.whose(fullText(statuses[c.id]),isFoe(c.on)))}<br>${T.tip.conc}`); }
// ---------- Sneak Attack ----------
const dice6=P=>E.sum(P,'sneak'), hideDef=P=>classes[P.cls].actions.find(a=>a.hide&&a.lvl<=P.lvl);
// האם Sneak Attack זמין עכשיו ל-w. [מחלקה, המילה שעל השורה, הסיבה שבלחיצה]. מספיק יריב אחד שאפשר, וקודם מי שבמוקד
function sneakNow(w){ const L=T.sneak, G=L.now; if(V.turn!==w) return ['',L.no0,G.wait]; const op=kind=>({kind,by:'weapon'}), at=(t,k)=>E.noSneak(V,w,t,op(k),E.edge(V,w,t,op(k))), l=[...V.p.keys()].filter(t=>V.p[t].side!==V.p[w].side&&V.p[t].hp>0).sort((a,b)=>(b===FOE)-(a===FOE)); let why='';
  for(const t of l){ const r=at(t,'ranged'), m=at(t,'melee'); if(r==='used') return ['no',L.used,G.used]; const n=bdi(nameOf(t)); if(!r) return ['yes',L.any,G.any(n,L.why[E.sneakWhy(V,w,t,op('ranged'))]||'')]; if(!m) return ['yes',L.any,G.near(n)]; why||=m==='dis'?G.dis:TM?G.advTeam:G.adv; } return ['no',L.no0,why||G.adv]; }
// הערה בחלונית של התקפה: כמה Sneak Attack מוסיף, או למה לא
function sneakNote(def){ const P=V.p[ME], o=dice6(P)&&(def.ops||[]).find(x=>x.op==='strike'||x.op==='atk'); if(!o||V.turn!==ME||E.dist(P.pos,foePos())>E.rangeOf(P,def)) return null; const op=o.op==='strike'?E.strikeOp(P):o, r=E.noSneak(V,ME,FOE,op,E.edge(V,ME,FOE,op)); return r==='none'?null:r?['cov',T.sneak.no[r==='adv'&&TM?'advTeam':r]]:['snk',icon('dagger')+num(T.sneak.add(dice6(P)))]; }
// התג על המטרה שבמוקד: כמה Sneak Attack יוסיף, ולמה. רק כשיחול. מתחת למד, ואם שם עומד מישהו: על הרגליים
function sneakTag(){ const B=$('.board'); let n=B.querySelector('.snk-t'); const P=V.p[ME], o=sel?.ok&&sel.kind==='target'&&V.turn===ME&&dice6(P)&&(sel.def.ops||[]).find(x=>x.op==='strike'||x.op==='atk'), y=o&&E.sneakWhy(V,ME,FOE,o.op==='strike'?E.strikeOp(P):o); if(!y) return n?.remove();
  n??=el('<div class="snk-t" role="status"></div>',B); const p=V.p[FOE].pos, q=p+E.W, up=q>=E.N||V.p.some((Q,i)=>i!==FOE&&Q.pos===q&&!Q.gone&&(Q.hp>0||!classes[Q.cls].monster))||vis(q)<vis(p), r=rowOf(p); n.className='snk-t'+(up?' up':''); n.innerHTML=`<b>${T.sneak.name}</b><span><bdi>+${dice6(P)}d6</bdi> <i>${T.sneak.why[y]}</i></span>`; n.style.left=cx(p)+'%'; n.style.top=r.b+'%';
  // לא נחתך בקצה הלוח
  const a=n.getBoundingClientRect(), L=Math.max(4-a.left,0)+Math.min(innerWidth-4-a.right,0); if(L) n.style.left=`calc(${cx(p)}% + ${L}px)`; }
// אפשר להתחבא מהמשבצת p?
const canHide=p=>{ const P=V.p[ME]; return !!hideDef(P)&&P.b>0&&!P.st.some(s=>statuses[s.id].adv&&s.id===hideDef(P).ops[0].id)&&E.hideAt(V,ME,p); };
// כל הרמות של מקצוע, מהנתונים שלו בלבד. now = הרמה עכשיו, ובלי now (מסך הבחירה) כולן נראות אותו דבר
// open = במסע: רמת הפתיחה. עד אליה זהב מלא, ומה שהתחמם בקרב הזה במסגרת בלבד
function levels(c,now){ const K=classes[c], open=J&&S&&S.p[ME].cls===c?J.open:0; const m=modal(K.name,`<ol class="lvs">${[...Array(E.MAXLVL)].map((_,i)=>{ const l=i+1, F=K.features.filter(f=>f.lvl===l), sum=(k,v)=>F.reduce((n,f)=>n+(f[k]||0),v), sl=K.slots?sum('slots',l===1?K.slots.start:0):0, plus=n=>`<bdi>${l===1?'':'+'}${n}</bdi>`;
  return `<li class="${!now?'':open&&l>open&&l<=now?'warm'+(l===now?' now':''):l<now?'got':l===now?'got now':'next'}"${l===now?' aria-current="step"':''}><b class="n">${l}</b><div class="ft">${F.map(f=>`<div><h3>${icon(f.icon)}${f.name}</h3><p>${num(f.text)}</p></div>`).join('')}</div><span class="up"><span>${plus(sum('hp',l===1?K.hp:K.hpUp))} HP</span>${sl?`<span class="k-${kindOf(c)}">${plus(sl)} ${icon(kindOf(c))}</span>`:''}</span></li>`; }).join('')}</ol>`,1);
  m.classList.add('lvm'); const at=m.querySelector('.now'), box=m.querySelector('.lvs'); if(at) box.scrollTop=at.offsetTop-box.offsetTop-box.clientHeight/2+at.offsetHeight/2; m.querySelector('.bx>.btn').focus({preventScroll:true}); }
function chip(k,html,cls=''){ return `<button class="chip ${cls}" data-tip="${k}">${html}</button>`; }
// מחסה כולל מי שעומד בקו (רק 2 נגד 2). ממשבצת p על המוקד
const softAt=p=>living().length?E.soft(V,ME,p,E.spot(V,FOE,p)):0, coverNow=()=>softAt(V.p[ME].pos), cvIc=c=>`<i class="cv${c}">${icon(c===2?'shield':'half')}</i>`;
// ---------- הפאנלים ----------
// יומן ותפריט: אותם שני כפתורים, באותו מקום, בכל המצבים. ההשתקה בתפריט
const tools=()=>`<span class="tools"><button class="lg" aria-label="${T.log}">${icon('book')}</button><button class="mn" aria-label="${T.gameMenu}">☰</button></span>`, bindTools=b=>{ b.querySelector('.lg').onclick=openLog; b.querySelector('.mn').onclick=openQuit; };
// סמלי המצבים של דמות. נגיעה בהם או בפרצוף פותחת את כל הפירוט
const stMarks=P=>(P.conc?`<i class="cc">${icon('conc')}</i>`:'')+P.st.map(s=>{ const d=statuses[s.id]; return `<i class="st ${d.bad?'bad':''}" data-st="${s.id}">${icon(d.icon)}${s.left||(d.n&&d.n<50?s.n:'')}</i>`; }).join('');
const details=w=>{ closePop(); DC.duoUI.card(w); }, acChip=P=>{ const cov=coverNow(); return chip('ac',(cov?cvIc(cov):icon('shield'))+`<bdi>${E.AC(P)}${cov===1?` <b class="plus">+${DC.rules.cover}</b>`:''}</bdi>`,cov?'cov':''); };
// כמה משבצות באמת נשארו: אחרי שה-Move נוצל (למשל ב-Charge) זה 0
const stepsOf=P=>!P.m||E.has(P,'noMove')?0:E.left(P);
// כמה אויבים, בטלפון: כפתור לכל אחד, עם ה-HP והמצבים שלו. נגיעה מכוונת אליו, ונגיעה במי שכבר בחור פותחת פירוט
function foesPanel(){ const box=$('.pan.foe'), L=enemies(); box.classList.add('many');
  if(!box.firstChild){ box.innerHTML=`<div class="foes">${L.map(w=>`<button class="fc" data-u="${w}"><span class="fn">${classes[V.p[w].cls].bow?icon('arrow'):''}<bdi>${nameOf(w)}</bdi></span><span class="hp"><u></u><i></i><b></b></span><span class="sts"></span></button>`).join('')}</div>${tools()}`; bindTools(box); }
  for(const b of box.querySelectorAll('.fc')){ const w=+b.dataset.u, P=V.p[w], hp=Math.max(0,P.hp/P.max*100), h=b.querySelector('.hp'); b.classList.toggle('down',P.hp<=0); b.classList.toggle('turn',V.turn===w); b.setAttribute('aria-pressed',w===FOE); h.classList.toggle('low',hp<30); h.querySelector('i').style.width=h.querySelector('u').style.width=hp+'%'; h.querySelector('b').textContent=P.hp>0?`${P.hp} / ${P.max}`:T.fallen; b.querySelector('.sts').innerHTML=P.hp>0?stMarks(P):''; b.onclick=()=>P.hp>0&&(w===FOE&&!sel?details(w):retarget(w)); } }
// מיקוד על אויב אחר. אם יש בחירה פתוחה, היא נבנית מחדש מולו
function retarget(w){ FOE=w; const a=sel?.a, open=sel?.open; if(sel) closePop(); render(); if(!a) return;
  const node=a.k==='c'?$(`.hand .card[data-i="${a.i}"]`):$(`.ab[data-x="${a.k==='m'?'move':a.id}"]`); pick(a,node,w); if(sel&&open){ sel.open=open; sheet(); }
  if(sel&&!sel.ok&&sel.kind==='target') float(w,sel.why,'txt'); }
// פאנל של דמות, אותו מבנה לשני הצדדים ולכל המצבים: פרצוף, ולוחית עם שלוש שורות (שם, פעולות או HP, משאב ומצבים)
function panel(w){ const P=V.p[w], K=classes[P.cls], me=w===ME, max=E.slotMax(P), steps=stepsOf(P);
  const box=$(me?'.pan.me':'.pan.foe'); box.classList.toggle('on',V.turn===w); if(box.dataset.u!==String(w)){ box.innerHTML=''; box.dataset.u=w; }
  const hp=Math.max(0,P.hp/P.max*100), bar='<span class="hp"><u></u><i></i><b></b></span>';
  if(!box.firstChild){ const res=K.slots?`<button class="slots k-${kindOf(P.cls)}" data-tip="res:${P.cls}"></button>`:dice6(P)?`<button class="slots k-sneak" data-tip="sneak:${w}"></button>`:'';
    box.innerHTML=`<button class="bust" aria-label="${nameOf(w)}">${DC.bust(P.cls)}</button><div class="pl8"><div class="r1"><span class="who">${K.name}</span><button class="lvb" aria-haspopup="dialog"${K.features.length?'':' hidden'}></button>${me?bar:'<span class="meta"></span>'}</div>${me?'<span class="meta"></span>':bar}<div class="r3">${res}<span class="sts"></span></div></div>${me?`<button class="btn endb">${T.end}</button>`:tools()}`;
    box.querySelector('.bust').onclick=box.querySelector('.sts').onclick=()=>details(+box.dataset.u); if(!me) bindTools(box); }
  const lb=box.querySelector('.lvb'); lb.textContent=T.lvl(P.lvl); lb.onclick=()=>levels(P.cls,V.p[w].lvl); const h=box.querySelector('.hp'); h.classList.toggle('low',hp<30); h.querySelector('i').style.width=h.querySelector('u').style.width=hp+'%'; h.querySelector('b').textContent=`${P.hp} / ${P.max}`;
  box.querySelector('.meta').innerHTML=me?`<span class="eco">${['a','b','m','r'].map(k=>chip(k,`<span class="c-${k}">${icon(k)}</span>`+(k==='m'?steps:P[k]>1?P[k]:''),(k==='m'?steps:P[k])&&!(k==='r'&&E.has(P,'noReact'))?'':'no')).join('')}</span>`:acChip(P)+(K.features.length?chip('hand',icon('cards')+P.hand.length):'');
  box.querySelector('.sts').innerHTML=stMarks(P);
  if(K.slots) box.querySelector('.slots').innerHTML=`<b>${resOf(P.cls).name}</b><bdi>${P.slots}/${max}</bdi><span class="pips">${[...Array(max)].map((_,i)=>`<i class="${i<P.slots?'':'no'}">${icon(kindOf(P.cls))}</i>`).join('')}</span>`;
  if(dice6(P)&&!K.slots){ const [k,x]=sneakNow(w); box.querySelector('.slots').innerHTML=`<b>${T.sneak.name}</b><bdi>${dice6(P)}d6</bdi><small class="${k}">${x}</small>`; }
  box.querySelectorAll('[data-tip]').forEach(b=>b.onclick=()=>tip(b.dataset.tip)); if(me) box.querySelector('.endb').onclick=askEnd; }
function tip(k){ let t,x; if(k.startsWith('st:')){ const [,id,w]=k.split(':'), s=statuses[id]; t=s.name; x=num(T.whose(fullText(s),isFoe(+w))); } else if(k.startsWith('sneak:')){ const w=+k.slice(6), y=ours(w)&&sneakNow(w); t=T.sneak.name; x=(y?`<b class="now ${y[0]}">${y[1]}. ${y[2]}</b><br>`:'')+num(T.sneak.tip(dice6(V.p[+k.slice(6)]),!!TM)); } else if(k.startsWith('res:')){ const c=k.slice(4), q=resOf(c), n=classes[c].slots.note; t=q.name; x=num((classes[c].slots.tip||q.tip)+(n?' '+n:''))+moreSlots(V.p.find(P=>P.cls===c),'<br>'); } else { x=k==='m'?T.tip.m(E.speed(V.p[ME])):T.tip[k]; t={ac:'AC',hand:T.foe,a:'Action',b:'Bonus Action',m:'Move',r:'Reaction'}[k]; } if(k.startsWith('ac')&&coverNow()) x+=`<br>${num(T.coverTip[coverNow()])}`; if(k==='hand') x=`${T.tip.hand}: ${V.p[FOE].hand.length}`;
  info(t,x); }
function info(t,x){ closePop(); const p=el(`<div class="pop"><div class="tipbox"><h3>${t}</h3>${x}</div></div>`,app); p.onclick=()=>p.remove(); }
// closed = הקרב נגמר, או שהגיבור שמשחק נפל: מאותו רגע שום דבר לא פתוח, גם לא לצפייה מוקדמת
const closed=()=>!S||S.over!==null||ours(S.turn)&&S.p[S.turn].hp<=0, canAct=()=>resolveTurn&&!busy&&!closed();
// ---------- HP ו-AC על הדמויות ----------
// מד מתחת לרגליים עם HP בצורה 36/48, ומגן קטן בקצה השמאלי שלו, בכל המצבים. שכבה מעל כל הדמויות. HP נמוך: קו ענבר סביב המד. HP שהשתנה: קפיצה קצרה.
// snug = יש דמות מעליה או שזו השורה העליונה: הדמות נמוכה יותר, כדי שהמד של השכן לא יעלה לה על הראש. בוס אף פעם לא: גודל אחד בכל הלוח (bosstest.mjs), ומי שמעליו עומד מאחוריו (over). nar = בוס עם שכן בצד: מד ברוחב משבצת אחת
const SHIELD='<svg viewBox="0 0 28 32" aria-hidden="true"><path d="M14 1.200c3.600 2.500 7.600 3.500 12.600 3.600v10c0 8-5 12.900-12.600 16C6.400 27.700 1.400 22.800 1.400 14.800v-10C6.400 4.700 10.400 3.700 14 1.200z"/></svg>';
// הציור מתחלף כשמישהו נבלע, משתחרר או כשהקובייה מתפצלת
function dress(w,t,Q){ const inn=V.p.findIndex((_,i)=>swal(i)&&E.host(V,i)===w), k=Q.cls+(inn<0?'':':'+V.p[inn].cls), pl=$(`.plt[data-u="${w}"]`), boss=!!classes[Q.cls].boss; if(t.dataset.k===k) return; t.dataset.k=k; t.dataset.c=Q.cls; t.classList.toggle('boss',boss); pl.classList.toggle('boss',boss); t.querySelector('.fig').replaceWith(el(inn<0?DC.token(Q.cls):DC.j2art.engulf(V.p[inn].cls))); }
function plate(w){ const P=V.p[w], e=$(`.plt[data-u="${w}"]`), y=vis(P.pos)/E.W|0, x=P.pos%E.W, hp=Math.max(0,P.hp), b=e.querySelector('b'), was=b.textContent, now=`${hp}/${P.max}`, by=f=>V.p.some((Q,i)=>i!==w&&Q.hp>0&&!swal(i)&&!swal(w)&&f(Q.pos%E.W-x,(vis(Q.pos)/E.W|0)-y)); e.hidden=P.hp<=0&&multi()||late.has(w)||P.pos<0||E.fixed(P); e.classList.toggle('inside',swal(w)); e.style.setProperty('--x',cx(P.pos)+'%'); e.style.top=rowOf(P.pos).b+'%'; e.classList.toggle('low',hp/P.max<.3); e.classList.toggle('nar',by((dx,dy)=>!dy&&Math.abs(dx)===1)); e.querySelector('i').style.width=Math.min(100,hp/P.max*100)+'%'; const t=tok(w); const boss=t.classList.contains('boss'), up=by((dx,dy)=>!dx&&dy===-1); t.classList.toggle('snug',!boss&&(!y||up)); t.classList.toggle('over',boss&&up); t.classList.toggle('top',boss&&!y); t.classList.toggle('tmp',!!P.tmp);
  const tmp=e.querySelector('s'); tmp.hidden=!P.tmp; tmp.textContent='+'+P.tmp; e.querySelector('em').textContent=E.AC(P); if(was===now) return; b.textContent=now; if(!was) return; const h=e.querySelector('.hpb'); h.classList.remove('hop'); void h.offsetWidth; h.classList.add('hop'); }
// ---------- הודעה על הלוח בלי לכסות דמות ----------
// נקרא פעם אחת לכל הודעה, ומשם היא לא זזה עד שהיא יורדת. מחפש מקום פנוי מכל הדמויות ומההודעות האחרות, הכי קרוב לגובה want (0 למעלה, .5 באמצע). keep = מי שכבר היה לה מקום נשארת בו, אם הוא עדיין פנוי.
// boxOf = המקום בלי ההגדלה של האנימציה בכניסה אם אין: ההודעה מצטמצמת (tight) ומנסים שוב
const boxOf=n=>{ const O=n.offsetParent, r=O.getBoundingClientRect(), t=getComputedStyle(n).transform, m=new DOMMatrix(t==='none'?'':t), x=r.left+O.clientLeft+n.offsetLeft+m.e, y=r.top+O.clientTop+n.offsetTop+m.f; return [x,y,x+n.offsetWidth,y+n.offsetHeight]; };
function place(n,want=.5,keep){ if(desk()&&n.matches('.dmgs')){ n.style.left=n.style.top=''; return; } const O=$('.arena').getBoundingClientRect(), A=desk()?$('.board').getBoundingClientRect():O, B=$('.board').getBoundingClientRect(), u=Math.min(B.width/E.W,B.height/E.H), no=[];
  for(const w of V.p.keys()){ const P=V.p[w], t=tok(w); if(P.hp<=0&&t.classList.contains('down')) continue; const f=t.querySelector('.in'), k=Math.max(f.offsetWidth/2,u*.52,27), x=B.left+cx(P.pos)/100*B.width, y=B.top+rowOf(P.pos).b/100*B.height, h=P.hp<=0?u*.7:Math.max(f.offsetHeight+18,u*.9); no.push(E.fixed(P)&&!E.air(P)?[x-1.6*B.width/E.W,y-h,x+1.6*B.width/E.W,y]:[x-k,y-h,x+k,y]); }
  for(const q of document.querySelectorAll('.arena>:is(.dmgs,.ended,.oan,.toast)')) if(q!==n) no.push([...boxOf(q),9]); // הודעה על הודעה גרוע יותר מהודעה על דמות
  if(keep&&n.style.top){ const a=boxOf(n); if(!no.some(r=>Math.min(a[2],r[2])-Math.max(a[0],r[0])>1&&Math.min(a[3],r[3])-Math.max(a[1],r[1])>1)) return; }
  const find=()=>{ const w=n.offsetWidth, h=n.offsetHeight; let b=null, bv=1e9; const W=A.width-w-6, H=A.height-h-6, mid=W/2; for(const x of [mid,mid*.5,mid*1.5,0,W]) for(let y=0;y<=H;y+=3){ const l=A.left+3+x, t=A.top+3+y; let v=Math.abs(y-H*want)+Math.abs(x-mid)*.35; for(const r of no){ const ox=Math.min(l+w,r[2])-Math.max(l,r[0]), oy=Math.min(t+h,r[3])-Math.max(t,r[1]); if(ox>1&&oy>1) v+=(r[4]||1)*1e4+ox*oy; } if(v<bv){ bv=v; b=[x+3,y+3]; } } return [b,bv]; };
  n.classList.remove('tight'); let [b,v]=find(); if(v>=1e4){ n.classList.add('tight'); [b,v]=find(); } if(b){ n.style.left=b[0]+A.left-O.left+'px'; n.style.top=b[1]+A.top-O.top+'px'; } }
// הודעה קצרה (toast) לא מכסה הודעה שכבר על המסך: היא עולה או יורדת אל מתחתיה, מה שקרוב יותר. מה שכבר מוצג לא זז
function seat(t){ const L=[...document.querySelectorAll('.arena>:is(.dmgs,.ended,.oan)')].map(boxOf); if(!L.length) return; const a=boxOf(t), g=4, A=desk()?{top:0,bottom:innerHeight}:$('.arena').getBoundingClientRect(), hit=d=>L.some(r=>a[2]>r[0]&&a[0]<r[2]&&a[3]+d>r[1]-g+.5&&a[1]+d<r[3]+g-.5); if(!hit(0)) return;
  const l=L.flatMap(r=>[r[1]-g-a[3],r[3]+g-a[1]]).filter(d=>!hit(d)), inn=l.filter(d=>a[1]+d>=A.top&&a[3]+d<=A.bottom), d=(inn.length?inn:l).sort((x,y)=>Math.abs(x)-Math.abs(y))[0]; if(d!==undefined) t.style.top=t.offsetTop+d+'px'; }
// ---------- אפקט של כמה תורות שנגמר ----------
// נאסף מהאירועים unst ו-unzone, ומוצג פעם אחת בסוף הפעולה. בלי מצבים של תור אחד, בלי מצבים פנימיים (mute), ובלי מה שכבר הוצג אחרת (ריכוז שנשבר, Save שהצליח)
let ends=[], quiet=new Set(), endBox=null, endAt=0; const lasting=d=>!d.mute&&!d.inside&&!d.at&&!d.nextAtk&&!d.bySrc&&!d.srcStart&&!d.stand&&!d.pose&&d.n!==1;
function flushEnds(){ const zs=ends.filter(x=>x.z), l=ends.filter(x=>!quiet.has(x.id)&&!quiet.has(x.id+':'+x.w)&&!(x.w!==undefined&&zs.some(z=>zones[z.id].st===x.id))); ends=[]; quiet=new Set(); if(!l.length||S.over!==null) return;
  const by=new Map(); for(const x of l){ const d=x.z?zones[x.id]:statuses[x.id], who=by.get(d.name)||[]; if(!x.z&&!d.grant&&!d.foeTick&&!d.endOps) who.push(nameOf(x.w)); by.set(d.name,who); }
  const items=[...by].map(([n,who])=>who.length?T.endedOn(`<bdi>${n}</bdi>`,[...new Set(who)].map(x=>`<bdi>${x}</bdi>`).join(' ו-')):`<bdi>${n}</bdi>`); const told=items.filter((_,i)=>!l.some(x=>x.spent&&zones[x.id].name===[...by.keys()][i])); if(told.length) log('n',T.ended(told));
  const old=endBox?.isConnected?endBox:null, all=[...(old?.items||[]),...items]; old?.remove(); const n=endBox=el(`<div class="ended" role="status">${icon('hourglass')}<span>${T.ended(all)}</span></div>`,$('.arena')); n.items=all; if(old){ n.style.left=old.style.left; n.style.top=old.style.top; } place(n,0,1); endFor(n,2400*Math.max(.2,DC.speed)); }
function endFor(n,ms){ const at=++endAt; n.till=performance.now()+ms; setTimeout(()=>{ if(at===endAt) n.remove(); },ms); }
function render(){ if(phase!=='main'||!$('.game')) return; if(V.p[FOE].hp<=0&&living().length) FOE=living()[0]; if(TM){ if(V.p[ME].hp<=0&&V.turn!==ME) ME=[...V.p.keys()].find(w=>ours(w)&&V.p[w].hp>0)??ME; if(!asking) BIG=ME; } else { BIG=ME; if(multi()) foesPanel(); else panel(FOE); } if(desk()) DK.size(); if(TM||desk()) DC.duoUI.panels(); const ask0=ME; if(desk()) ME=BIG; panel(ME); const P=V.p[ME], ready=canAct();
  for(const w of V.p.keys()){ const t=tok(w), Q=V.p[w]; dress(w,t,Q); t.classList.toggle('late',late.has(w)||Q.pos<0||swal(w)); { const dn=Q.hp<=0&&multi(), rest=TM&&!classes[Q.cls].monster; t.classList.toggle('fell',dn&&rest); t.classList.toggle('down',dn&&!rest); } t.classList.toggle('now',V.turn===w&&Q.hp>0); t.style.left=cx(Q.pos)+'%'; { const r=rowOf(Q.pos); t.style.top=r.t+'%'; t.style.height=desk()?r.b-r.t+'%':''; } t.style.zIndex=4+(vis(Q.pos)/E.W|0); t.classList.toggle('prone',Q.st.some(s=>statuses[s.id].stand)); t.classList.toggle('hush',Q.st.some(s=>statuses[s.id].hush)); t.classList.toggle('held',E.has(Q,'noMove')); t.classList.toggle('bind',Q.st.some(s=>statuses[s.id].look==='bind')); t.dataset.pose=Q.st.map(s=>statuses[s.id].pose).filter(Boolean).at(-1)||''; const cv=w===ME?coverNow():Q.hp>0?E.soft(V,ME,V.p[ME].pos,Q.pos):0; t.querySelector('.cv').innerHTML=cv?cvIc(cv):''; const cn=t.querySelector('.cn'), cc=Q.conc&&concCard(Q.conc.id); cn.hidden=!cc; if(cc&&cn.dataset.id!==cc.id){ cn.dataset.id=cc.id; cn.innerHTML=icon(cc.icon); cn.setAttribute('aria-label',`${nameOf(w)}, ${T.concOn(cc.name)}`); } cn.onclick=()=>concInfo(w); t.classList.toggle('edge',vis(Q.pos)%E.W===E.W-1); t.classList.toggle('edgel',vis(Q.pos)%E.W===0); plate(w); }
  document.querySelectorAll('.cell').forEach(c=>{ const p=+c.dataset.p; for(const z in zones) c.classList.toggle('z-'+z,V.zones.some(q=>q.id===z&&q.cells>>p&1)); });
  { const g=V.goo, old=$('.floor .goo'), at=old?+old.parentNode.dataset.p:undefined; if(at!==g){ old?.remove(); if(g!==undefined) cell(g).append(el(DC.j2art.goo())); } }
  warns();
  // כמה נזק נשאר לשטח עם תקרה: מספר על משבצת אחת שלו, רצוי בלי דמות ובלי עמוד
  document.querySelectorAll('.zl').forEach(x=>x.remove()); for(const z of V.zones){ const cap=zones[z.id].cap; if(!cap) continue; const l=E.cellsOf(z.cells).sort((a,b)=>vis(a)-vis(b)), p=l.find(q=>!V.pillars.includes(q)&&V.p.every(Q=>Q.pos!==q))??l[0], n=cap-(z.dealt||0); $(`.cell[data-p="${p}"]`).append(el(`<b class="zl" aria-label="${zones[z.id].name}: ${T.capLeft(n,cap)}">${n}</b>`)); }
  // יכולות. Move ראשון
  const list=E.extras(V,ME).map(id=>granted[id]).concat((TM?TM.order(classes[P.cls].actions):classes[P.cls].actions).filter(a=>a.lvl<=P.lvl)).concat(P.st.map(s=>granted[statuses[s.id].grant]).filter(Boolean)), box=$('.acts'), abs=[], own=classes[P.cls].actions;
  // שתי שורות, אותו כלל לכל דמות, ורק כאן. למעלה: Move, התקפות הנשק וכל כפתור זמני (לא ב-actions של המקצוע, או הרמה). למטה: שאר היכולות. אם עוד אין כאלה: הבאות בתור, כבויות, עם הרמה שלהן
  const low=a=>own.includes(a)&&!a.lift&&(!a.basic||!!a.cantrip); if(!list.some(low)){ const l=own.filter(low), n=Math.min(...l.map(a=>a.lvl)); list.push(...l.filter(a=>a.lvl===n)); }
  { const ok=ready&&!E.moveBlocked(S,ME), b=el(`<button class="ab ${ok?'ok':'off'}" data-x="move"><span class="tp">${costIc('m')}<bdi class="stp">${stepsOf(P)}/${E.speed(P)}</bdi></span><span>${T.move}</span></button>`); b.setAttribute('aria-label',`${T.move}, ${T.left(stepsOf(P),E.speed(P))}`); b.onclick=e=>pick({k:'m'},e.currentTarget); abs.push(b); }
  for(const a of list){ const r=blockedMe(a), ok=ready&&!r; soon=a.lvl>P.lvl; /* מי שנוצל נשאר במקומו, כבוי */ const b=el(`<button class="ab ${ok?'ok':'off'}${ok?uqOf(a):''}" data-x="${a.id}"><span class="tp">${soon?`<small class="lv">${T.lvl(a.lvl)}</small>`:costIc(a.cost)}${soon?'':a.lift?`<small dir="rtl">${ready&&r==='b'?T.duo.bonusOff:T.duo.bonus}</small>`:`<span class="k">${icon(a.icon,'k')}</span>`}${plusOf(a)}</span><span>${a.name}</span></button>`); if(a.once) b.setAttribute('aria-label',`${a.name}${soon?', '+T.lvl(a.lvl):''}, ${T.once}`); b.onclick=e=>pick({k:'x',id:a.id},e.currentTarget); abs.push(b); }
  const two=new Set(list.filter(low).map(a=>a.id)); keyed(box,abs.filter(n=>!two.has(n.dataset.x)),n=>n.dataset.x); keyed($('.cans'),abs.filter(n=>two.has(n.dataset.x)),n=>n.dataset.x);
  box.classList.remove('packed'); box.classList.toggle('tight',box.children.length>5); box.classList.toggle('packed',box.scrollWidth>box.clientWidth+1); /* שם בשתי שורות, למשל Spiritual Weapon */ const tall=[...box.children].filter(x=>{ const t=x.lastElementChild; return !desk()&&t.offsetHeight>parseFloat(getComputedStyle(t).fontSize)*1.8; }); for(const x of box.children) x.classList.toggle('tall',tall.includes(x));
  hand(); ME=ask0;
  const more=ready&&E.legal(S,ME).some(a=>a.k!=='m'); $('.endb').disabled=!ready; $('.endb').classList.toggle('done',ready&&!more); endHint(); markNote(); if(sel&&!sel.ready&&ready) revive(); paint(); DC.duoUI.after(); J?.render({ V, ME, FOE, ready, targets }); }
// מהלך מסומן של בוס: אייקון בכל משבצת, ומתי זה קורה, על משבצת אחת בלי דמות. נגיעה במשבצת מסבירה
const warnAt=p=>V.zones.find(z=>zones[z.id].warn&&V.p[z.src].side!==V.p[ME].side&&z.cells>>p&1);
let marked=null; // סומן בתור הזה. סימון ישן בתור היריב = המכה עכשיו
// הגיבור האחרון שעוד ישחק לפני שהמהלך המסומן יורד
const lastOf=src=>{ const n=V.p.length; for(let i=1;i<n;i++){ const w=(src-i+n)%n; if(ours(w)&&V.p[w].hp>0) return w; if(w===V.turn) break; } return V.turn; };
// אש של דרקון: הסימון אומר אחרי איזה תור היא נופלת, וכשהיא נופלת את השם שלה
const bdi=t=>`<bdi>${t}</bdi>`, fire=z=>zones[z.id].fall==='fire';
function warns(){ document.querySelectorAll('.wi,.wl').forEach(x=>x.remove()); for(const z of V.zones){ if(!zones[z.id].warn) continue; const l=E.cellsOf(z.cells).sort((a,b)=>vis(a)-vis(b)), free=l.filter(q=>V.p.every(Q=>Q.hp<=0||Q.pos!==q)), clear=free.find(q=>V.p.every(Q=>Q.pos!==q+(ME===0?E.W:-E.W))), at=clear??free[0]; for(const p of l) cell(p).append(el(`<i class="wi">${icon(zones[z.id].icon)}</i>`)); if(at!==undefined) cell(at).append(el(`<b class="wl${clear===undefined?' up':''}" dir="rtl">${ours(V.turn)&&lastOf(z.src)===V.turn?fire(z)?T.fireNow:T.warnNow:fire(z)?V.turn===z.src&&marked!==z.id?zones[z.id].name:T.fireAfter(bdi(nameOf(lastOf(z.src)))):ours(V.turn)?T.warnAfter(bdi(nameOf(lastOf(z.src)))):marked===z.id?T.warnSoon:T.warnGo}</b>`)); } }
// משפט כל עוד סימון של בוס מחכה: מה אפשר לעשות עכשיו. בטלפון מעל הלוח, ובמחשב בעמודה הימנית, מחוץ ללוח
function markNote(){ $('.mnote')?.remove(); if(TM||!canAct()) return; const z=V.zones.find(x=>zones[x.id].warn&&V.p[x.src].side!==V.p[ME].side); if(!z||!DC.monsters) return; const P=S.p[ME], inside=z.cells>>P.pos&1, can=!E.moveBlocked(S,ME);
  const all=P.a&&DC.monsters.hitLeave(S,E,ME,z.src,z.cells,can?E.left(P):0).ok, k=all?'hitLeave':!inside?'end':!can?'stay':P.a?'out':'now';
  if(k) $('.arena').append(el(`<div class="mnote${inside?' in':''}" role="status">${icon(zones[z.id].icon)}<span>${T.markNote[k]}</span></div>`)); }
// ילד אחרי ילד ולא innerHTML: ריקון של קלף באמצע לחיצה מבטל את הלחיצה בדפדפן
function kids(o,n){ const a=[...o.childNodes], b=[...n.childNodes]; b.forEach((y,i)=>{ if(!a[i]) o.append(y); else if(!a[i].isEqualNode(y)) a[i].replaceWith(y); }); for(const x of a.slice(b.length)) x.remove(); }
function keyed(box,nodes,key){ const old=new Map([...box.children].map(n=>[key(n),n])); nodes.forEach((n,i)=>{ let o=old.get(key(n)); if(o){ old.delete(key(n)); for(const a of [...o.attributes]) if(!n.hasAttribute(a.name)) o.removeAttribute(a.name); for(const a of n.attributes) if(o.getAttribute(a.name)!==a.value) o.setAttribute(a.name,a.value); kids(o,n); o.onclick=n.onclick; } else o=n; if(box.children[i]!==o) box.insertBefore(o,box.children[i]||null); }); for(const n of old.values()) n.remove(); }
// פעם במשחק (once), או קלף שמסומן uniq: צבע משלו, רק כשזה יעשה משהו עכשיו. uq צהוב, uqh ריפוי
const uqOf=d=>{ if(!d.once&&!d.uniq) return ''; const h=d.ops.find(o=>o.op==='heal'); return !h?' uq':d.aid||E.healRoom(V.p[ME],h)>0?' uqh':''; };
// ---------- היד ----------
// בכל המצבים: הסדר הוא סדר השליפה (P.hand), הישן משמאל והחדש מימין. הימני מעל כולם וגלוי כולו, והשאר חופפים ורואים את הצד השמאלי שלהם.
// desk = המסך של המחשב, בכל המצבים (desk.js, desk.css)
const desk=()=>innerWidth>=900;
// הרוחב בפועל: בטלפון הוא min() ב-CSS, אז אי אפשר לקרוא אותו מהמשתנה
const cardW=()=>{ const x=el('<i class="card" style="visibility:hidden"></i>',$('.hand .in')), w=x.getBoundingClientRect().width; x.remove(); return w; };
// שם על קלף מכוסה: הגופן הכי גדול (11 עד 13) שבו כל מילה נכנסת ברוחב w, עד 3 שורות. אין כזה: 0, ומציגים ציור בלי שם
const inkW=new Map(), ink=(t,s)=>{ if(!inkW.has(t)){ const g=ink.g??=document.createElement('canvas').getContext('2d'); g.font='800 100px Assistant'; inkW.set(t,g.measureText(t).width/100); } return inkW.get(t)*s; };
function nameFit(name,w,top=13,low=11){ for(let s=top;s>=low;s-=.5){ let n=1, x=0; for(const t of name.split(' ')){ const q=ink(t,s); if(q>w){ n=9; break; } if(x&&x+ink(' ',s)+q>w){ n++; x=q; } else x+=(x?ink(' ',s):0)+q; } if(n<=3) return {s,n}; } return null; }
document.fonts?.ready.then(()=>{ inkW.clear(); if(phase==='main') render(); });
const STEP=35; // כמה רואים לכל הפחות מקלף מכוסה בטלפון. מעבר לזה היד נגללת, והחדש תמיד במסך
function hand(){ const big=desk(), look=TM&&!big?TM.look():null, P=V.p[look??ME], box=$('.hand .in'), n=P.hand.length, ready=canAct()&&look===null; box.className='in fan'+(look!==null?' see':'');
  const W=$('.hand').clientWidth, G=big&&DK.fan(n), cw=big?G.w:cardW(), gap=n<2?0:big?G.step:Math.min(cw+5,Math.max(STEP,(W-cw)/(n-1))), tot=cw+gap*(n-1);
  // r0 אפשר עכשיו, r1 פתוח, r2 נעול. רק המראה, לא הסדר. רמה ומשאב נעולים תמיד, גם בתור של אחר ובהצצה. שאר הסיבות רק בתור שלי
  const mine=look===null&&myTurn(), lock=P.hand.map(id=>lockOf(P,cards[id])), why=lock.map((l,i)=>l||(mine?blockedMe(cards[P.hand[i]]):null)), rank=i=>lock[i]==='lvl'?2:why[i]?1:0;
  $('.hand').classList.toggle('long',!big&&tot>W+1); box.style.width=big?'':Math.max(tot,0)+'px'; const edge=big?1:parseFloat(getComputedStyle(box.firstElementChild||box).borderLeftWidth)||2, vis=gap-edge, cov=gap<cw-(big?0:4);
  // המפתח: איזה קלף, והעותק הכמה שלו
  const up=TM&&box.querySelector('.card.sel'), seen={}, copy=P.hand.map(id=>seen[id]=(seen[id]||0)+1);
  // hid = מכוסה בחלקו. השם מותאם לרוחב שרואים. thin = צר מדי למנעול ולשם יחד
  keyed(box,P.hand.map((id,i)=>{ const c=cards[id], r=why[i], k=rank(i), hid=cov&&i<n-1, see=hid?vis:cw-2*edge, f=nameFit(c.name,see-(big?hid?14:4:2),big?Math.max(13,cw*.142):13,hid?11:9.5) /* קלף גלוי: מילה אחת ארוכה (Thunderwave) קטנה עוד קצת במקום להישבר */, thin=see<62, at=`${big?DK.spot(i,n):`left:${(i*gap).toFixed(1)}px;z-index:${i}`};--vis:${see.toFixed(1)}px${f?`;--ns:${f.s}px;--nh:${Math.ceil(f.n*f.s*1.04+5)}px`:''}`;
    const b=el(cardHTML(id,P,{ cls:(ready&&!r?'ok':lock[i]||r&&!c.react?'off':'')+` r${k}${c.react&&k===1&&!lock[i]?' rx':''}${ready&&!r?uqOf(c):''}`+(hid?` cov${f?f.n>2?' n3':'':' nn'}${vis>=58?' wide':''}`:'')+(!hid&&!f?' nn':'')+(thin?' thin':'')+(fresh===i?' new':''), at:`data-i="${i}" data-n="${copy[i]}" style="${at}"` }));
    if(k===1&&(!c.react||lock[i])) DK.dress(b,r,P,t=>thin&&ink(t,12)>see-3); 
    b.onclick=e=>{ const n=e.currentTarget; if(look!==null) return TM.show(n.dataset.id,look,n); pick({k:'c',id:n.dataset.id,i:+n.dataset.i},n); }; return b; }),n=>n.dataset.id+'#'+n.dataset.n);
  // יד ארוכה מהמסך: קלף חדש (או תחילת קרב) גולל לקצה הימני. כשהאצבע על היד הגלילה מחכה, כדי שהנגיעה לא תלך לאיבוד
  const H=$('.hand'); if(H.dataset.n===undefined||n>+H.dataset.n){ if(H.matches(':active')) addEventListener('pointerup',()=>setTimeout(()=>{ H.scrollLeft=1e4; }),{once:true}); else H.scrollLeft=1e4; } H.dataset.n=n;
  fresh=null; if(up&&up.isConnected) up.classList.add('sel'); }
// ---------- כמה צריך להוציא ----------
// הכול מחושב ב-E.odds. כאן רק הטקסט
const atkOp=def=>{ const o=(def?.ops||[]).find(x=>x.op==='strike'||x.op==='atk'); return o&&(o.op==='strike'?E.strikeOp(V.p[ME]):o); };
// קוביות שנוספות לפגיעה הבאה בנשק (Blessed Strikes), כשהן זמינות עכשיו
const holyOf=def=>{ const o=atkOp(def), n=o?E.holyDice(V,ME,o):0; return n?`+${n}d8`:''; }, plusOf=def=>{ const h=holyOf(def); return h?`<bdi class="hb">${h}</bdi>`:''; };
// התג על כפתור או קלף: 1 = Advantage, ‏1- = Disadvantage, ‏0 = אין, או ששניהם ומבטלים זה את זה. מהמנוע (edgeWhy דרך odds), מול המטרה שנבחרה
function edgeOf(def){ if(!atkOp(def)) return 0; let to, t=FOE; if(def.pick==='charge'){ const L=E.spots(V,ME,def), s=(sel?.def===def&&L.find(x=>x.to===sel.to))||L.find(x=>nearFoe(x.to))||L[0]; if(!s) return 0; to=s.to; if(!nearFoe(to)) t=s.t??FOE; } else if(aimed(def)){ const L=targets(def); if(!L.length) return 0; if(!L.includes(FOE)) t=weakest(L); }
  return Math.sign(E.odds(V,ME,def,{to,t})?.atks?.[0].m||0); }
const EDGE={ '1':['adv','ADV'], '-1':['dis','DIS'] };
function edgeMark(b,m){ const o=b.querySelector('.av'), [c,x]=EDGE[m]||['','']; if((o?.textContent||'')===x) return; if(o){ o.remove(); b.classList.remove('adv','dis'); b._al?b.setAttribute('aria-label',b._al):b.removeAttribute('aria-label'); } if(!x) return; b._al=b.getAttribute('aria-label'); const name=b._al||b.innerText.replace(/\s+/g,' ').trim(); b.classList.add(c); b.append(el(`<b class="av" aria-hidden="true">${x}</b>`)); b.setAttribute('aria-label',`${name}, ${T.odds[c]}`); }
// בכל ציור של הלוח, כי גם מטרה או משבצת אחרת משנות את התג
function edgeMarks(){ if(!canAct()) return; const P=V.p[ME], acts=classes[P.cls].actions.concat(P.st.map(s=>granted[statuses[s.id].grant]).filter(Boolean)); document.querySelectorAll(':is(.acts,.cans) .ab.ok:not([data-x=move])').forEach(b=>{ const d=acts.find(a=>a.id===b.dataset.x); if(d) edgeMark(b,edgeOf(d)); }); document.querySelectorAll('.hand .in:not(.see) .card.ok').forEach(b=>edgeMark(b,edgeOf(cards[b.dataset.id]))); }
const pct=p=>`<b class="pc">${p<=0?0:p>=1?100:Math.min(99,Math.max(1,Math.round(p*100)))}%</b>`;
const sg=x=>`<span class="sg">${x}</span>`;
function atkText(L,mine){ const O=T.odds, G=[]; for(const a of L){ const g=G.at(-1); if(g&&g.need===a.need&&Math.abs(g.p-a.p)<.005) g.n++; else if(g&&G.length>1&&g.need===a.need) g.to=a.p; else G.push({...a,n:1}); }
  return `${sg(`${O.roll(mine)} <bdi>d20${G[0].b<0?'−':'+'}${Math.abs(G[0].b)}</bdi>`)} ${sg(`${O.vs} <bdi>AC ${G[0].ac}</bdi>,`)} ${G.map((g,i)=>`${!i?sg(O.need(g.need)+',')+' ':g.need===G[i-1].need?'':O.over(g.need)+', '}${g.to?`<bdi>${pct(g.p)}–${pct(g.to)}</bdi>`:pct(g.p)}${G.length===1&&g.n>1?' '+O.each(g.n):''}`).join(`, ${O.then} `)}`; }
const saveText=(s,who=1)=>{ const O=T.odds, me=s.w===ME; return s.sure?O.sure:`${sg(`${who?O.roll(me)+' ':''}<bdi>${s.stat.toUpperCase()} Save${s.b?` ${s.b<0?'−':'+'}${Math.abs(s.b)}`:''}</bdi>`)} ${sg(`${O.vs} <bdi>DC ${s.dc}</bdi>,`)} ${sg(O.need(s.need)+',')} ${sg(`${pct(s.p)} ${!s.dmg?O.grab:s.half&&!s.ev?O.full:O.hurt(me)}`)}`; };
// מה שרואים לפני שפותחים הסבר: אחוז לטובת מי שמטיל את הלחש, ומילה מתחתיו. או רק מילים, כשאין הטלה
const bigSave=s=>s.sure?{say:T.odds.auto}:{p:s.p,word:!s.dmg?T.odds.grabs:s.half&&s.ev?T.odds.halfDmg:T.odds.fullDmg};
function bigOdds(R){ const O=T.odds, z=R.zone; if(R.atks) return {p:R.atks[0].p}; if(R.save) return bigSave(R.save); if(!z) return {say:O.auto}; return z.enter?{p:z.later.p,word:O.enter}:z.now?bigSave(z.now):{say:O.notNow}; }
// האחוז עם כפתור המידע, וההסבר שנפתח ממנו. toggle אחד לחלונית ולחלונות השאלה
const odBox=(o,open)=>`<div class="od${o.big?'':' nob'}">${!o.big?'':`<span class="ov">${o.big.say?`<b class="os">${o.big.say}</b>`:pct(o.big.p)+(o.big.word?`<small>${o.big.word}</small>`:'')}</span>`}<button class="oi" aria-label="${T.odds.info}" aria-expanded="${!!open}">${icon('info')}</button>${o.wh?`<small class="wh">${o.wh}</small>`:''}</div>`;
const exBox=(o,notes)=>`<div class="ex">${o.line?`<div>${o.line}</div>`:''}${o.more.map(x=>`<div>${x}</div>`).join('')}${notes.map(([k,t])=>`<span class="${k}">${t}</span>`).join('')}</div>`;
document.addEventListener('click',e=>{ const b=e.target.closest?.('.oi'); if(!b) return; const on=b.closest('.sheet,.oq').classList.toggle('open'); b.setAttribute('aria-expanded',on); if(sel&&b.closest('.sheet')) sel.open=on; grow(b.closest('.sheet')); });
// טלפון: כמה ההסבר הפתוח צריך לגדול כדי שלא ייגלל
function grow(n){ if(!n||desk()) return; n.style.removeProperty('--more'); const x=n.querySelector('.ex'), d=n.classList.contains('open')&&x?x.scrollHeight-x.clientHeight:0; if(d>0) n.style.setProperty('--more',d+2+'px'); }
// מחזיר {big, line, more, notes}. line = השורה עצמה, more = הטלה שבאה אחריה (אחרי פגיעה, או בהמשך השטח), notes = סיבות
function oddsText(R,w=ME){ const O=T.odds, n=[], more=[]; let line=''; const why=s=>{ const t=T.edgeText(whoNear(V,w,s.ed)); if(t) n.push(['edge '+(s.m>0?'down':s.m<0?'up':'even'),t]); if(s.again) n.push(['',O.again]); };
  if(R.atks){ line=atkText(R.atks,w===ME); if(R.atks[0].img) n.push(['',O.img(Object.values(statuses).find(s=>s.images).name)]); if(R.on) more.push(`${O.onHit}: ${saveText(R.on,0)}`); }
  else if(R.save){ line=saveText(R.save); why(R.save); } else if(R.auto) line=O.auto;
  else if(R.zone){ const z=R.zone; if(z.enter) line=`${O.enter}: ${saveText(z.later)}`; else { line=`${O.now}: ${z.now?saveText(z.now):z.in?O.held:O.nobody}`; if(z.now) why(z.now); if(z.me) more.push(`${O.alsoMe}: ${saveText(z.me,0)}`); const s=z.now, q=z.later; more.push(`${O.later}: ${s&&q.need===s.need&&q.p===s.p?O.same:saveText(q,0)}`); } }
  return { big:bigOdds(R), line, more, notes:n }; }
// השורה של מה שנבחר עכשיו, כשיש מטרה
function selOdds(){ if(!showOdds&&!S.les||!sel?.def||sel.def.react||sel.def.level>V.p[ME].lvl||ally(sel.def)||sel.def.pick==='blast') return null; const d=sel.def; if(sel.kind==='target'?E.aim(V,ME,d,FOE):!sel.spots.size) return null; const to=sel.to??(sel.kind==='go'?sel.spots.keys().next().value:undefined); const R=E.odds(V,ME,d,{to,t:d.pick==='charge'?chargeAt(to):FOE}); return R&&oddsText(R); }
// Charge: את מי תוקפים מהמשבצת הזאת. המוקד אם הוא צמוד אליה
const chargeAt=to=>to!==undefined&&nearFoe(to)?FOE:sel.spots.get(to)?.t??FOE;
// ---------- בחירה ----------
// נגיעה בקלף או ביכולת מסמנת את הטווח על הלוח ופותחת חלונית. נגיעה שנייה, כפתור, או נגיעה ביריב משחקים.
// sel = {a, def, kind, ok, why, spots, to, tap}. kind: target על היריב, self על עצמי, zone שטח, go מעבר למשבצת
function closePop(){ DC.drag.cut(); $('.pop')?.remove(); $('.sheet:not(.stepbar)')?.remove(); document.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel')); sel=null; paint(); }
// מי שהוא חלק מהזירה תופס כמה משבצות: המשבצת שלו הקרובה אליי. nearFoe = צמוד אליו
const foePos=()=>E.spot(V,FOE,V.p[ME].pos), nearFoe=p=>E.beside(V,FOE,p);
// כננת: בוחרים משבצת כמו ב-Move, אבל לא זזים אליה
const crank=s=>s?.def?.pick==='winch';
function pick(a,node,forced){ if(closed()) return; const key=a.k+(a.id||'')+(a.i??''); if(sel&&sel.key===key){ if(sel.ok&&(sel.kind==='target'||sel.kind==='self'||sel.kind==='ally'||crank(sel)&&sel.to!==undefined||sel.kind==='zone'&&!TM?.hurts(sel))) return commit(); return closePop(); }
  closePop(); if(desk()) sideOff(); const P=V.p[ME], mv=a.k==='m', def=mv?null:E.defOf(P,a), ready=canAct(); if(def&&aimed(def)&&forced===undefined){ const L=targets(def); if(L.length&&!L.includes(FOE)){ FOE=weakest(L); render(); node=a.k==='c'?$(`.hand .card[data-i="${a.i}"]`):$(`.ab[data-x="${a.id}"]`); } }
  const r=mv?E.moveBlocked(V,ME):ally(def)?E.blocked(V,ME,def):lockOf(P,def)||(def.range&&!def.pick?E.blocked(V,ME,def,mark1()):E.blocked(V,ME,def)); node?.classList.add('sel');
  sel={ a, key, def, ready:!!ready, ok:ready&&!r, why:!r||(!ready&&!['lvl','slot','react'].includes(r))?T.why.wait:whyText(r,def), kind:mv||(def.pick&&def.pick!=='zone'&&def.pick!=='pillar'&&def.pick!=='blast')?'go':def.pick?'zone':ally(def)?'ally':def.range?'target':'self', spots:new Map() };
  if(!r||r==='react'){ if(mv) for(const m of E.moves(V,ME)) sel.spots.set(m.to,{to:m.to,oa:m.oa,z:E.moveZones(V,ME,m)}); else if(def.pick) for(const s of E.spots(V,ME,def)) sel.spots.set(s.to,{...s,z:s.cells!==undefined?[]:[...new Set([...(s.path||[]),s.to].flatMap(q=>E.zonesAt(V,q).filter(z=>E.harms(V,z,ME)).map(z=>z.id)))]}); }
  if(crank(sel)&&sel.spots.size===1) sel.to=[...sel.spots.keys()][0];
  if(desk()) setTimeout(DK.rezoom); if(TM) TM.picked(sel);
  // שטח מתחיל מהמקום שפוגע ביריב ולא בי, ואפשר להזיז
  if(sel.kind==='zone'&&sel.spots.size&&sel.to===undefined){ const g=AI.geo(V,P.pos,FOE); sel.to=[...sel.spots.keys()].map(t=>[t,AI.value(V,ME,FOE,def,def.ops,g,t)]).reduce((x,y)=>y[1]>x[1]?y:x)[0]; }
  paint(); sheet(); }
// מה Half Cover נותן ליריב מול הקלף הזה: AC, DEX Save, או כלום
const gains=d=>d.pick==='zone'?zones[d.zone].enter?'':((zones[d.zone].castSave||zones[d.zone].save)==='dex'?'dex':''):(d.ops||[]).some(o=>o.op==='strike'||o.op==='atk'&&!o.summon)?'ac':(d.ops||[]).some(o=>o.op==='save'&&o.stat==='dex'&&!o.summon)?'dex':'';
// עד איזה מרחק d מגיע מהמקום שלי. שטח: גם המשבצות שהצורה שלו מכסה סביב הנקודה שבטווח
function reachOf(d){ const me=V.p[ME].pos, r=E.rangeOf(V.p[ME],d)||0; if(d.pick!=='zone'&&d.pick!=='blast') return r; const all=[...Array(E.N).keys()], far=m=>Math.max(0,...E.cellsOf(m).map(c=>E.dist(me,c))), sh=d.pick==='zone'?zones[d.zone].shape:d.shape;
  if(d.pick==='zone'||E.isPlaced(d)) return Math.max(r,...all.map(p=>E.area(V,sh,E.anchor(sh,p))).filter(m=>E.cellsOf(m).some(c=>E.dist(me,c)<=r)).map(far)); return Math.max(r,...(d.shape==='ring'?[me]:all.filter(p=>E.dist(me,p)===1)).map(p=>far(E.burst(V,me,d,p)))); }
// הקו מהתוקף ליריב, אותו דבר בטלפון ובמחשב. st: ok פנוי, half חותך צד של עמוד, no חסום, far מחוץ לטווח. wall = העמוד שעוצר, reach = סוף הטווח
function aimLine(){ if(sel?.kind==='ally') return sel.ok&&sel.t!==undefined?{a:V.p[ME].pos,b:V.p[sel.t].pos,by:-1,st:'ok',t:'',aid:1}:null; if(!sel||!sel.def||!(sel.kind==='target'||sel.kind==='zone'&&sel.def.pick!=='pillar')) return null; const d=sel.def, a=V.p[ME].pos, b=foePos(), c=E.soft(V,ME,a,b), by=E.softBy(V,ME,a,b), g=c?gains(d):'', wall=E.cover(V,a,b)===2?E.coverBy(V,a,b):-1, reach=reachOf(d), n=E.dist(a,b);
  if(sel.kind==='zone'){ const s=sel.spots.get(sel.to), free=d.pick==='zone'||E.isPlaced(d); if(s&&s.cells>>b&1) return {a,b,by:g?by:-1,st:g?'half':'ok',t:g?T.gain[g]:''}; if(n>reach) return {a,b,by:-1,st:'far',t:'',reach,wall:free?-1:wall}; return !free&&wall>=0&&![...(sel.spots.size?sel.spots.values():E.spots(V,ME,d))].some(q=>q.cells>>b&1)?{a,b,by:wall,st:'no',t:T.blockedBy,wall}:null; }
  if(n>reach) return {a,b,by:-1,st:'far',t:'',reach,wall:d.place?-1:wall};
  return c===2&&!d.place?{a,b,by,st:'no',t:T.blockedBy,wall:by}:{a,b,by:g?by:-1,st:g?'half':'ok',t:g?T.gain[g]:''}; }
// מי שנותן את המחסה, כשזו דמות ולא עמוד
const unitOn=p=>TM&&p>=0&&!V.pillars.includes(p)?V.p.findIndex((P,i)=>P.hp>0&&P.pos===p&&!swal(i)):-1, giver=p=>{ const i=unitOn(p); return i<0?'':` (${nameOf(i)})`; };
const mx=p=>desk()?DK.at(vis(p)).x:(vis(p)%E.W+.5)*100/E.W, my=p=>desk()?DK.at(vis(p)).y:((vis(p)/E.W|0)+.5)*100/E.H;
let shot=null; // [מ, אל, יריב]: בזמן ההטלה
// ציור אחד לכל הגדלים. הנקודות במשבצות (gx, gy) ואז על המסך, כי הלוח במחשב מוטה, והעוביים לפי רוחב משבצת (u)
function aimSvg({a,b,st,reach,wall=-1,aid},bad){ const B=$('.board'), BW=B.offsetWidth, BH=B.offsetHeight, u=BW/E.W, W=E.W, xy=p=>[vis(p)%W,vis(p)/W|0], [ax,ay]=xy(a), [bx,by]=xy(b), dx=bx-ax, dy=by-ay, m=Math.max(Math.abs(dx),Math.abs(dy)), f=n=>n.toFixed(1), P=(x,y)=>{ if(!desk()) return [(x+.5)*BW/W,(y+.5)*BH/E.H]; const q=DK.point(x,y); return [q.x*BW/100,q.y*BH/100]; }, at=k=>P(ax+dx*k,ay+dy*k);
  const line=(p,q,c)=>`M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`, ln=(p,q,c,w)=>`<path class="${c}" d="${line(p,q)}" stroke-width="${f(w*u)}"${c[0]==='d'?` stroke-dasharray="${f(.02*u)} ${f(.13*u)}"`:''}/>`, solid=(p,q)=>ln(p,q,'u',.125)+ln(p,q,'o',.06), box=h=>`<svg class="arrow${bad?' bad':aid?' aid':''} s-${st}" viewBox="0 0 ${BW} ${BH}" aria-hidden="true">${h}</svg>`;
  // צמוד: טבעת כוונת סביב המטרה, בלי חץ. עזרה לחבר (aid): תמיד טבעת, ומרחוק גם קו
  const ring0=()=>{ const [cx,cy]=P(bx,by), r=u*.45, ring=`M${f(cx-r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(r*2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r*2)} 0`+[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>line([cx+x*r,cy+y*r],[cx+x*r*1.2,cy+y*r*1.2])).join(''); return `<path class="u" d="${ring}" stroke-width="${f(.1*u)}"/><path class="o ring" d="${ring}" stroke-width="${f(.05*u)}"/>`; };
  if(m<=1&&(st==='ok'||st==='half')) return box(ring0());
  const s=at(.42/m); if(st==='ok'||st==='half'){ const e=at(1-.45/m), g=Math.atan2(e[1]-s[1],e[0]-s[0]), h=.24*u, tip=d=>`${f(e[0]-Math.cos(g+d)*h)} ${f(e[1]-Math.sin(g+d)*h)}`, n=[e[0]-Math.cos(g)*h*.7,e[1]-Math.sin(g)*h*.7]; return box((aid?ring0():'')+solid(s,n)+`<path class="tip" d="M${f(e[0])} ${f(e[1])}L${tip(.5)}L${tip(-.5)}Z" stroke-width="${f(.03*u)}"/>`); }
  // לא מגיע: קו מלא עד סוף הטווח (סימן קצה) או עד העמוד, ומשם מקווקו חלש
  const [wx,wy]=wall>=0?xy(wall):[0,0], kr=st==='far'?reach/m:9, kw=wall>=0?((wx-ax)*dx+(wy-ay)*dy)/(dx*dx+dy*dy)-.5/m:9, k=Math.min(kr,kw), e=at(k), z=at(1-.12/m), g=Math.atan2(e[1]-s[1],e[0]-s[0])+Math.PI/2, c=[Math.cos(g)*.17*u,Math.sin(g)*.17*u]; return box((k<1?ln(e,z,'du',.13)+ln(e,z,'d',.075):'')+(k>.42/m+.02?solid(s,e):'')+(kr<kw?solid([e[0]-c[0],e[1]-c[1]],[e[0]+c[0],e[1]+c[1]]):'')); }
function ray(){ const L=aimLine(), R=$('.ray'), stop=L&&L.wall>=0&&(L.st==='no'||L.st==='far')?L.wall:-1; document.querySelectorAll('.cell').forEach(c=>{ const p=+c.dataset.p; c.classList.toggle('blk',p===stop); c.classList.toggle('hlf',!!L&&!!L.t&&L.by===p&&L.st==='half'); }); $('.rayt').innerHTML=L&&L.t?`<b class="${L.st}${unitOn(L.by)<0?'':' u'}" style="left:${mx(L.by)}%;top:${my(L.by)}%"><bdi>${L.t}</bdi></b>`:'';
  R.innerHTML=L?aimSvg(L):shot?aimSvg({a:shot[0],b:shot[1],st:'ok'},shot[2]):TM?TM.lines(sel,mx,my):''; }
const MARKS=['fk','hid','rng','tgt','tgt2','go','opp','hot','area','at','bad','aid','aidt'];
function paint(){ const B=document.querySelectorAll('.cell'); if(!B.length) return; const me=V.p[ME].pos, rg=sel&&sel.def&&sel.def.range?E.rangeOf(V.p[ME],sel.def):0, area=sel&&sel.kind==='zone'&&sel.to!==undefined?sel.spots.get(sel.to).cells:0;
  // משבצות שאפשר להתחבא בהן: כשבוחרים Move או Hide
  const mvs=sel?.a.k==='m', hides=new Set(); if(sel&&(sel.a.k==='m'||sel.def?.hide)){ if(canHide(me)) hides.add(me); if(!E.moveBlocked(V,ME)) for(const m of E.moves(V,ME)) if(canHide(m.to)) hides.add(m.to); }
  if(sel?.def?.shade) for(const p of sel.spots.keys()) hides.add(p); if(step) for(const p of [me,...step.opts.keys()]) if(canHide(p)) hides.add(p);
  $('.board').classList.toggle('pickd',!!(sel||step));
  B.forEach(c=>{ const p=+c.dataset.p, on=new Set(); let mk=''; if(sel){ const s=sel.kind==='go'&&sel.spots.get(p); if(s){ on.add('go'); if(s.oa){ on.add('opp'); mk+=icon('swords'); } if(s.z.length){ on.add('hot'); mk+=icon(zones[s.z[0]].icon); } else if(warnAt(p)) on.add('hot'); if(sel.to===p) on.add('at'); const cv=crank(sel)?0:softAt(p); if(cv) mk+=cvIc(cv); if(TM&&mvs&&TM.flanks(p)){ on.add('fk'); mk+=`<i class="fki">${icon('flank')}</i>`; } }
      if((sel.kind==='target'||sel.kind==='zone')&&(swal(ME)?p===me&&foePos()===me:p!==me)&&E.dist(me,p)<=rg&&!c.classList.contains('pil')&&(sel.kind==='zone'||sel.def.place||E.cover(V,me,p)<2)||sel.kind==='target'&&sel.ok&&E.fixed(V.p[FOE])&&E.on(V.p[FOE],p)){ on.add('rng'); if(sel.kind==='target'&&E.on(V.p[FOE],p)) on.add('tgt'); else if(sel.kind==='target'&&multi()&&foeAt(p)>=0&&!E.blocked(V,ME,sel.def,foeAt(p))) on.add('tgt2'); } if(sel.kind==='self'&&p===me) on.add('rng'); if(sel.def?.pick==='pillar'&&sel.spots.has(p)){ on.add('rng'); if(sel.to===p) on.add('at'); } if(area>>p&1){ on.add('area'); if(TM&&V.p.some((Q,i)=>Q.hp>0&&Q.pos===p&&ours(i)&&TM.hits(sel).some(h=>h.w===i))) on.add('bad'); } if(sel.kind==='ally'&&sel.ok) for(const i of sel.al) if(V.p[i].pos===p) on.add(i===sel.t?'aidt':'aid'); if(hides.has(p)){ on.add('hid'); mk+=`<i class="hd">${icon('hide')}</i>`; } }
    if(step&&(step.opts.has(p)||p===me)){ const z=step.opts.get(p)||[], cv=softAt(p); on.add(p===me?'rng':'go'); if(z.length){ on.add('hot'); mk+=icon(zones[z[0]].icon); } if(step.at===p) on.add('at'); if(cv) mk+=cvIc(cv); if(hides.has(p)){ on.add('hid'); mk+=`<i class="hd">${icon('hide')}</i>`; } }
    for(const k of MARKS) c.classList.toggle(k,on.has(k)); c.querySelector('.mk').innerHTML=mk; }); ray(); TM?.tags(sel); sneakTag(); edgeMarks(); }
// למה ההתקפה הזאת ב-Advantage או ב-Disadvantage, עוד לפני שמשחקים אותה
function edgeNote({def,kind}){ const P=V.p[ME], o=def&&(def.ops||[]).find(x=>x.op==='strike'||x.op==='atk'); if(!o||!(kind==='target'&&E.dist(P.pos,foePos())<=E.rangeOf(P,def)||def.pick==='charge')) return null;
  const y=E.edgeWhy(V,ME,FOE,o.op==='strike'?E.strikeOp(P):o), m=y.adv.length&&y.dis.length?'even':y.adv.length?'up':'down', t=T.edgeText(whoNear(V,ME,y)); return t?['edge '+m,t,m==='down'&&y.dis.some(x=>x.k==='close')]:null; }
// ההסבר על יריב צמוד אומר מי צמוד ולמי, כי לא תמיד זה מי שתוקפים. w = התוקף
const whoNear=(G,w,y)=>{ if(!y?.dis.some(x=>x.k==='close')) return y; const i=G.p.findIndex((Q,j)=>Q.side!==G.p[w].side&&Q.hp>0&&E.beside(G,j,G.p[w].pos)); return i<0?y:{ ...y, dis:y.dis.map(x=>x.k==='close'?{ ...x, who:nameOf(i), me:ours(w) }:x) }; };
// הסיבה ל-Advantage או Disadvantage של Opportunity Attack של w על t
const oppWhy=(G,w,t)=>T.edgeText(whoNear(G,w,E.edgeWhy(G,w,t,E.oppOf(G.p[w]).op,1)));
const oaText=(G,w,t)=>{ const x=oppWhy(G,w,t); return T.oaWarn(nameOf(w))+(x?` (${x})`:''); };
// שתי רשימות: מה שתמיד כתוב, ומה שמסביר את הסיכוי (Cover, Advantage)
function notes(){ const o=[], why=[], P=V.p[ME], s=sel.spots.get(sel.to); if(TM) o.push(...TM.notes(sel)); if(sel.kind==='zone'&&zones[sel.def.zone]?.enter&&s&&s.cells>>foePos()&1) o.push(['safe',T.trapOn]); if(sel.kind==='go'){ const all=s?[s]:[...sel.spots.values()]; if(s){ if(s.oa) o.push(['opp',oaText(V,TM?living().find(i=>s.oa>>i&1)??FOE:FOE,ME)]); if(s.z.length) { const z=zones[s.z[0]]; o.push(['hot',(z.enter?T.trapWarn:T.zoneWarn)(z.name)]); } } else { if(all.some(x=>x.oa)) o.push(['opp',icon('swords')+T.oa]); const z=all.find(x=>x.z.length); if(z) o.push(['hot',icon(zones[z.z[0]].icon)+zones[z.z[0]].name]); }
    if(!crank(sel)) for(const c of [2,1]) if(all.some(x=>softAt(x.to)===c)) o.push(['c'+c,cvIc(c)+(c===2?T.total:T.half)]); }
  if((sel.a.k==='m'||sel.def?.hide)&&document.querySelector('.cell.hid')) o.push(['hdn',icon('hide')+T.hideHere(E.has(V.p[ME],'sneakHalf'))]); if(sel.kind==='target'){ const q=sneakNote(sel.def); if(q) o.push(q); } const hb=holyOf(sel.def); if(hb) o.push(['snk',`${icon('mace')}${T.holy}: <bdi>${hb}</bdi>`]);
  const L=aimLine(); if(L&&L.st==='no') o.push(['c2',cvIc(2)+T.total]); if(L&&L.st==='half'){ const c=coverNow(); why.push(['c'+c,cvIc(c)+`<bdi>${c===2?T.total:T.half}: ${L.t}${giver(L.by)}</bdi>`]); } const y=edgeNote(sel); if(y) (y[2]?o:why).push(y); const h=sel.ok&&(sel.def?.ops||[]).find(x=>x.op==='heal'&&x.cap); if(h) o.push(['',icon('heal')+T.healRoom(E.healRoom(sel.kind==='ally'?V.p[sel.t]:P,h))]); return [o,why]; }
// שטח ועמוד: אפשר להזיז בנגיעה. כתוב מעל הכפתור
const pickHint=()=>sel.kind==='zone'&&sel.ok&&(sel.def.pick==='zone'||sel.spots.size>1)?`<span class="ph">${sel.def.pick!=='pillar'?T.pickZone:T.pickPillar}</span>`:'';
let muted=false; // בזמן גרירה אין חלונית, כדי שהלוח לא יזוז
// wh: במחשב השורה על יריב צמוד יושבת בתוך שורת האחוז, כדי שהחלונית לא תגדל
function sheet(){ $('.sheet:not(.stepbar)')?.remove(); if(muted||!sel) return; const od=selOdds(), P=V.p[ME], d=sel.def, mo=d?moreOf(P,d):[], ob=od||(mo.length?{line:'',more:[]}:null), a=sel.a, mv=a.k==='m', go=sel.kind==='go', s=sel.spots.get(sel.to), can=sel.ok&&(!go||s), cw=sel.ok?concWarn(P,d):'', risk=!!TM&&sel.ok&&TM.hurts(sel), [nt,why]=notes(), near=desk()&&od?.big?nt.findIndex(x=>x[2]):-1, wh=near<0?'':nt.splice(near,1)[0][1], spans=l=>l.map(([k,t])=>`<span class="${k}">${t}</span>`).join('');
  const meta=mv?`${costIc('m')} ${T.cost.m}`:`${costIc(d.cost)} ${T.cost[d.cost]}${d.range?`<span class="tg">${icon('range')}${T.range(d.range)}</span>`:''}${d.s?`<span class="tg c-s k-${kindOf(d.cls)}">1${icon(kindOf(d.cls))}</span>`:''}${d.conc?`<span class="tg cc" aria-label="Concentration">${icon('conc')}<span>Concentration</span></span>`:''}`;
  const n=el(`<div class="sheet"><div class="hd"><div class="top"><h3>${mv?T.move:d.name}${TM&&sel.ok?TM.on(sel):''}${d&&d.level?` <small>${T.lvl(d.level)}</small>`:''}</h3></div>${ob?odBox({...ob,wh},sel.open):''}<button class="x" aria-label="${T.close}">✕</button></div><div class="nt">${spans(od||!showOdds?nt:nt.concat(why))}</div><div class="tx"><div class="mt">${meta}</div>${cw?`<div class="cwarn">${icon('conc')}${cw}</div>`:''}<p>${mv?T.moveText(stepsOf(P),E.speed(P)):describe(P,d)}</p></div>${ob?exBox({...ob,line:mo.length&&ob.line===`${T.odds.now}: ${T.odds.nobody}`?'':ob.line,more:ob.more.concat(mo)},od?od.notes.concat(why):[]):''}<div class="bt">${pickHint()}${can?`<button class="btn go${cw||risk?' swap':''}">${risk?T.duo.anyway:cw?T.concSwap:go&&!crank(sel)?T.go:a.k==='c'?T.play:T.use}</button>`:`<span class="why">${sel.ok?T.pickCell:sel.why}</span>`}</div></div>`,$('.game'));
  // טקסט ארוך מהמקום: במחשב החלונית גולשת מעט למטה, ובטלפון היא גדלה למטה (--ov), מעל שורת היכולות השנייה. הלוח לא זז אף פעם
  const ov=Math.max(...['.tx','.bt'].map(q=>n.querySelector(q)).map(x=>x.scrollHeight-x.clientHeight)); if(ov>0&&!desk()){ if(innerWidth>=900) n.style.marginBottom=-Math.min(ov+1,90)+'px'; else { n.style.setProperty('--ov',Math.min(ov+1,90)+'px'); n.classList.add('tall'); } }
  if(sel.open&&ob) n.classList.add('open');
  grow(n);
  n.onclick=e=>{ if(e.target.closest('.x')) return closePop(); if(e.target.closest('.oi,.ex')) return; if(sel&&sel.ok&&(e.target.closest('.go')||sel.kind==='target'||sel.kind==='self'||sel.kind==='ally')) commit(); }; }
function revive(){ const { a, open }=sel; closePop(); let i=a.i; if(a.k==='c'&&V.p[ME].hand[i]!==a.id) i=V.p[ME].hand.indexOf(a.id);
  const node=a.k==='c'?$(`.hand .card[data-i="${i}"]`):$(`.ab[data-x="${a.k==='m'?'move':a.id}"]`); if(!node) return; pick(a.k==='c'?{...a,i}:a,node); if(open&&sel){ sel.open=1; sheet(); } }
function commit(){ const s=sel; if(!s||!s.ok||!canAct()) return; const a={...s.a}; if(s.kind==='go'||s.kind==='zone'){ if(s.to===undefined) return; a.to=s.to; } if(s.kind==='ally') a.t=s.t; if(multi()&&s.def){ if(aimed(s.def)) a.t=FOE; else if(s.def.pick==='charge') a.t=chargeAt(s.to); } J?.acted(a,s.def); doAct(a); }
// איפה השטח (או העמוד) שנבחר כשנוגעים במשבצת p. גם ללחיצה וגם לגרירה
const zoneAt=p=>sel.def.pick==='pillar'?(sel.spots.has(p)?p:[...sel.spots.values()].find(s=>s.cells>>p&1)?.to):sel.def.pick==='blast'?TM.spotAt(sel,p):E.anchor(zones[sel.def.zone].shape,p);
// השטח שנבחר פוגע גם בי או בחבר
const hurtsUs=s=>{ if(TM) return TM.hurts(s); const q=s.spots.get(s.to), z=zones[s.def.zone]; return !!q&&s.def.pick==='zone'&&!z.foes&&!z.enter&&!!(q.cells>>V.p[ME].pos&1); };
function tapCell(p){ if(ate||closed()) return; if(step){ const z=step.opts.get(p); if(!z) return; if(z.length&&step.at!==p){ const n=zones[z[0]]; step.at=p; step.note(`<span class="hot">${icon(n.icon)}${(n.enter?T.trapWarn:T.zoneWarn)(n.name)}</span>`); return paint(); } return step.end(p); } if(sel&&sel.kind==='target'&&multi()){ const w=foeAt(p); if(w>=0&&w!==FOE) return retarget(w); } if(TM&&TM.tap(p,sel)) return; if(!sel){ if(multi()&&foeAt(p)>=0){ FOE=foeAt(p); return render(); } if(p===V.p[ME].pos){ const b=$('.ab[data-x=move]'); return pick({k:'m'},b); } const z=E.zonesAt(V,p)[0]; if(z) return info(zones[z.id].name,num(zones[z.id].text)+(zones[z.id].cap?`<br>${T.capLeft(zones[z.id].cap-(z.dealt||0),zones[z.id].cap)}.`:'')+(z.left?`<br>${T.turnsLeft(z.left,ours(z.src))}`:'')); if(S.pillars.includes(p)) return info(propName(p),num(T.pillarText)); return; }
  if(sel.ok){ if(sel.kind==='go'){ const s=sel.spots.get(p); if(s){ // משבצת מסוכנת צריכה אישור
        const sure=!(s.oa||s.z.length)||sel.to===p; sel.to=p; if(sure) return commit(); paint(); return sheet(); } }
    else if(sel.kind==='zone'){ const t=zoneAt(p); if(sel.spots.has(t)){ if(sel.tap===p&&sel.to===t&&!TM?.hurts(sel)) return commit(); sel.to=t; sel.tap=p; sel.nope=0; paint(); return sheet(); } if(sel.def.pick==='blast'){ sel.nope=1; return sheet(); } }
    else if(sel.kind==='ally'?V.p[sel.t]?.pos===p:E.on(V.p[FOE],p)||sel.kind==='self') return commit(); }
  closePop(); }
async function doAct(a){ if(!canAct()) return; closePop(); busy=true; const g=game; render(); J?.before?.(a); await drive(E.act(S,a),g); if(g!==game) return; delete S.fix; J?.after?.(a); busy=false; sync(); store(snap()); if((S.over!==null||S.p[S.turn].hp<=0)&&resolveTurn){ resolveTurn(); resolveTurn=null; } }
function endTurn(){ if(!canAct()) return; closePop(); J?.after?.({k:'e'}); const r=resolveTurn; resolveTurn=null; render(); r(); }
// ---------- מה עוד אפשר לעשות בתור ----------
// פעולות וקלפים שיש להם עכשיו מהלך חוקי עם השפעה, מהמקום שבו עומדים. לא נספרים: פעם במשחק, קלף שרק מזיז אותי, Disengage, תזוזה, ריפוי ב-HP מלא, התקפה שכל המטרות שלה עכשיו ב-Disadvantage, ומצב שנגמר עם התור כשאין התקפה אחרת להשתמש בו
function leftovers(G=S){ const P=G.p[ME], by=new Map(), foes=[...G.p.keys()].filter(i=>G.p[i].side!==P.side&&G.p[i].hp>0), hitOp=d=>d.ops?.some(o=>o.op==='strike'||o.op==='atk'); for(const a of E.legal(G,ME)){ if(a.k==='m') continue; const d=E.defOf(P,a); if(!d) continue; const q=by.get(d.id)||{d,as:[]}; q.as.push(a); by.set(d.id,q); }
  const all=[...by.values()], pays=(d,x)=>[...x.cost].every(c=>c==='m'||P[c]>[...d.cost].filter(y=>y===c).length), on=(t,id)=>{ const s=G.p[t].st.find(x=>x.id===id), i=statuses[id].images; return !!s&&!(i&&s.left<i); };
  // יש לה עכשיו מטרה בלי Disadvantage. Charge: מהמשבצת שאליה הוא מגיע
  const fair=({d,as})=>{ const o=d.ops?.find(o=>o.op==='strike'||o.op==='atk'); if(!o) return false; const op=o.op==='strike'?E.strikeOp(P):o, sp=d.pick==='charge'?E.spots(G,ME,d):null; return as.some(a=>{ let X=G, t=a.t; if(sp){ t??=sp.find(s=>s.to===a.to)?.t; X=E.clone(G); X.p[ME].pos=a.to; } t??=foes[0]; return t!==undefined&&E.edge(X,ME,t,op)>=0; }); };
  const worth=({d,as})=>{ const ops=d.ops||[], conc=ops.find(o=>o.op==='conc'); if(d.cost==='m'||d.once||d.uniq) return false; if(d.lift) return true; if(hitOp(d)) return fair({d,as}); if(d.pick==='tele'||d.pick==='leap') return false;
    const gain=ops.find(o=>o.op==='gain'); if(gain) return !!gain.slots&&P.slots<E.slotMax(P);
    const heal=ops.find(o=>o.op==='heal'); if(heal) return heal.all?E.cured(G,ME,heal).length>0:as.some(a=>E.healRoom(G.p[a.t??ME],heal)>0);
    if(d.pick==='zone'){ if(zones[d.zone].enter) return false; const sp=E.spots(G,ME,d); return foes.some(f=>sp.some(s=>E.under(G.p[f],s.cells))); } if(d.pick==='pillar') return E.spots(G,ME,d).some(s=>foes.some(f=>E.under(G.p[f],s.cells)));
    if(d.pick||d.range&&!d.aid) return true;
    const st=conc||ops.find(o=>o.op==='st'&&(statuses[o.id].at!=='end'||statuses[o.id].adv||statuses[o.id].reach)); if(!st) return false; if(conc&&P.conc?.id===d.id&&!d.aid) return false;
    if(statuses[st.id].at==='end'&&!ops.some(o=>o.op==='st'&&statuses[o.id].at!=='end')) return !on(ME,st.id)&&all.some(x=>x.d!==d&&fair(x)&&pays(d,x.d)); return as.some(a=>!on(a.t??ME,st.id)); };
  return all.filter(worth).map(x=>x.d); }
// "נשארה תנועה": רק כשאין שום דבר אחר לעשות, אף יריב לא צמוד אליי, ויש צעד בלי Opportunity Attack. הטקסט ב-::after, אז גודל הכפתור לא משתנה
function endHint(){ const b=$('.endb'); if(!b) return; const on=showEnds&&canAct()&&!S.les&&!living().some(i=>!E.air(S.p[i])&&E.beside(S,i,S.p[ME].pos))&&!E.moveBlocked(S,ME)&&E.moves(S,ME).some(m=>!m.oa)&&!leftovers().length; if(on){ b.dataset.mv=T.ends.move; b.setAttribute('aria-label',`${T.end}, ${T.ends.move}`); } else { delete b.dataset.mv; b.removeAttribute('aria-label'); } }
function askEnd(){ if(!canAct()||$('.endq')) return; const l=showEnds&&!S.les?leftovers():[]; if(!l.length) return endTurn(); closePop(); hold(); const G=[['a',d=>d.cost.includes('a')],['b',d=>d.cost.includes('b')&&!d.cost.includes('a')],['',d=>!d.cost]].map(([k,f])=>[k,[...new Set(l.filter(f).map(d=>d.name))]]).filter(x=>x[1].length);
  const m=el(`<div class="modal endq" role="dialog" aria-label="${T.ends.ask}"><div class="bx"><h2>${T.ends.ask}</h2><ul>${G.map(([k,n])=>`<li class="q-${k||'free'}"><b>${k?costIc(k):''}<bdi>${k?T.cost[k]:T.ends.free}</bdi></b><span>${n.slice(0,4).map(bdi).join(', ')}${n.length>4?` ${T.ends.more(n.length-4)}`:''}</span></li>`).join('')}</ul><div class="row"><button class="btn yes">${T.end}</button><button class="btn alt no">${T.back}</button></div></div></div>`,app), x=()=>m.remove();
  m.querySelector('.no').onclick=x; m.onclick=e=>{ if(e.target===m) x(); }; m.querySelector('.yes').onclick=()=>{ x(); endTurn(); }; }
function sync(){ V=E.clone(S); render(); }
// ---------- לולאת המשחק ----------
async function drive(gen,g){ let r=gen.next(); for(;;){ if(g===game){ if(S.over!==null) settle(); else if(closed()&&sel) closePop(); } await play(g); if(g!==game) return; if(r.done){ flushEnds(); return tally(); } const q=r.value; r=gen.next(ours(q.w)?await ask(q,g):AI.react(S,q)); } }
async function loop(g,mid){ begun=mid?S.turn:-1; while(S.over===null&&g===game){ let w=S.turn;
    if(!mid){ await drive(E.begin(S),g); if(g!==game) return; sync(); } mid=false; if(S.over!==null) break; w=S.turn; // כניסה באמצע קרב יכולה לשנות את מי שמשחק עכשיו
    // גיבור שנפל בתחילת התור שלו (חומצה, שטח): התור נגמר לבד
    if(ours(w)&&S.p[w].hp<=0) await wait(400);
    else if(ours(w)){ ME=w; busy=false; hurry=false; const p=new Promise(r=>resolveTurn=r); render(); store(snap()); await p; if(g!==game) return; }
    else if(classes[S.p[w].cls].brain){ let i=0; for(const a of (J?.brain?.(S)||classes[S.p[w].cls].brain)(S,E)){ await wait(i++?260:120); if(g!==game) return; await drive(E.act(S,a),g); if(g!==game) return; sync(); if(S.over!==null||S.p[w].hp<=0) break; } }
    else for(let i=0;i<14&&S.over===null;i++){ await wait(i?260:120); if(g!==game) return; const a=playing==='hard'?AI.choose(S,{samples:DC.aiSamples,depth:2,ms:DC.aiMs}):AI.normal(S,w)||{k:'e'}; if(g!==game) return; if(a.k==='e') break; await drive(E.act(S,a),g); if(g!==game) return; sync(); }
    begun=-1; if(S.over===null){ await drive(E.finish(S),g); if(g!==game) return; sync(); } await summary(); if(g!==game) return; }
  if(g===game) finale(); }
const askOdds=(R,name,notes=[])=>{ const o=oddsText(R); return `<div class="oq">${name?`<bdi>${name}</bdi>`:''}${odBox(o)}${exBox(o,o.notes.concat(notes))}</div>`; };
// קלף Reaction שתוקף או מטיל Save על מי שפגע: אותה שורה, בחלון השאלה
const afterOdds=q=>!showOdds?'':q.opts.filter(id=>cards[id].react.after).map(id=>{ const R=E.odds(S,ME,cards[id],{ops:cards[id].react.after,...(TM&&!ours(S.turn)?{t:S.turn}:{})}); return R?askOdds(R,cards[id].name):''; }).join('');
function ask(q,g){ return new Promise(ok=>{ const done=v=>{ asking=false; $('.game').classList.remove('asks'); if(TM&&ours(S.turn)) ME=S.turn; else if(TM&&desk()) ME=BIG; ok(v); }; if(TM){ asking=true; ME=q.w; TM.peek(null); } if(desk()) sideOff(); $('.game').classList.add('asks'); const P=S.p[ME], whom=TM?`<div class="asked">${TM.face(ME)}</div>`:'', one=q.opts?.length===1; closePop(); render();
  if(q.k==='step'){ const m=el(`<div class="sheet stepbar" role="dialog"><div class="tx"><h3>${T.stepQ(q.n)}</h3><p>${T.stepFree}</p><div class="nt"></div></div><div class="bt"><button class="btn alt no">${T.stay}</button></div></div>`,$('.game')), end=v=>{ step=null; m.remove(); paint(); if(g===game) done(v); };
    step={ end, note:t=>{ m.querySelector('.nt').innerHTML=t; }, opts:new Map(q.opts.map(o=>[o.to,E.moveZones(S,ME,o)])) }; m.querySelector('.no').onclick=()=>end(null); paint(); return; }
  if(q.k==='opp'){ const m=el(`<div class="react" role="dialog">${whom}<h2>${T.oa}</h2><div class="q">${T.oppQ(nameOf(q.by),q.name)}</div>${showOdds?askOdds(E.odds(S,ME,E.oppOf(P).def,{t:q.by,ops:[E.oppOf(P).op],opp:1}),'',oppWhy(S,ME,q.by)?[['edge',oppWhy(S,ME,q.by)]]:[]):''}<div class="row"><button class="btn yes">${T.oppYes}</button><button class="btn alt no">${T.oppNo}</button></div></div>`,app); const end=v=>{ m.remove(); if(g===game) done(v); }; m.querySelector('.yes').onclick=()=>end(true); m.querySelector('.no').onclick=()=>end(false); J?.ask(m,q); return; }
  const m=el(`<div class="react" role="dialog">${whom}<h2>Reaction</h2><div class="q">${q.on==='guard'?T.duo.guard(nameOf(q.by),nameOf(q.t)):T.reactQ[q.on](q.on==='hit'?q.total:q.n,q.ac)}</div><div class="opts ${one?'one':''}">${q.opts.map(id=>cardHTML(id,P,{big:1})).join('')}</div>${afterOdds(q)}<div class="row"><button class="btn alt no">${T.no}</button></div></div>`,app);
  const end=v=>{ m.remove(); if(g===game) done(v); }; m.querySelector('.no').onclick=()=>end(null); m.querySelectorAll('.card').forEach(c=>c.onclick=()=>end(c.dataset.id)); J?.ask(m,q); }); }
// התוצאה נשמרת מיד כשהקרב נגמר, פעם אחת, לפני ההצגה של המכה ושל הסיכום. finale = רק המסכים
let settled=0; const weWon=()=>S.over===S.p[ME].side; function settle(){ if(settled===game) return; settled=game; closePop(); if(J) J.result(weWon()); else store(null); }
function finale(){ settle(); phase='end'; const w=weWon(); tell('finale',{win:w}); if(J) return J.end(w); if(TM) return TM.end(w); const P=S.p[S.over]; endScreen({ win:w, who:w?'':T.duo.foe, figs:[P], again:()=>start(side,undefined,rival), swap:T.swap, other:()=>start(rival,undefined,side) }); }
// מסך הסוף של 1 נגד 1 ושל 2 נגד 2: מי שניצח, על קרני ויטראז'
function endScreen({ win, who, figs, again, swap, other }){ el(`<div class="modal dend ${win?'w':'l'}">${DK.rays(win)}<div class="bx">${who?`<h3 class="who">${who}</h3>`:''}<div class="two">${figs.map(P=>`<span class="${P.hp<=0?'dn':''}">${DC.figure(P.cls)}<b>${classes[P.cls].name}</b><small>${P.hp>0?`<bdi>${P.hp}/${P.max}</bdi> HP`:T.fallen}</small></span>`).join('')}</div><div class="endt ${win?'w':'l'}">${win?T.win:T.lose}</div><div>${T.rounds(S.round)}</div><div class="row"><button class="btn" id="ag">${T.again}</button><button class="btn alt" id="sw">${swap}</button></div><button class="chip" id="mn" style="min-height:44px">${T.menu}</button></div></div>`,app);
  $('#ag').onclick=again; $('#sw').onclick=other; $('#mn').onclick=()=>{ leave(); menu(); }; }
// ---------- אירועים ----------
// k: h כותרת, n פעולה, g טוב לשחקן, b רע לשחקן
const good=x=>x?'g':'b', unitNo=w=>S.p.filter((q,i)=>i<=w&&classes[q.cls].name===classes[S.p[w].cls].name).length, nameOf=w=>{ if(TM){ const L=V.p[w]?V.p:S.p, c=L[w].cls, n=classes[c].name, same=L.filter(q=>q.pos>=0&&q.side===L[w].side&&classes[q.cls].name===n); return !ours(w)&&L.some((q,i)=>q.cls===c&&ours(i))?`${n} ${T.duo.foe}`:same.length>1?`${n} ${same.indexOf(L[w])+1}`:n; } const n=classes[S.p[w].cls].name; return S.p.filter(q=>classes[q.cls].name===n).length>1?`${n} ${unitNo(w)}`:n; };
function log(k,h,w){ const x=`<div class="ln ${k} ${w===undefined?'':ours(w)?'m':'f'}">${h}</div>`; logs.push(x); if(logs.length>300) logs.shift(); const s=$('.side-log'); if(s){ s.insertAdjacentHTML('beforeend',x); s.scrollTop=s.scrollHeight; } const o=$('.modal.side.logm .ev'); if(o){ o.insertAdjacentHTML('beforeend',x); o.scrollTop=o.scrollHeight; } }
const tok=w=>$(`.tok[data-u="${w}"]`);
function pulse(w,c,lvl=''){ const t=tok(w); t.classList.remove(c); void t.offsetWidth; t.dataset.hit=lvl; t.classList.add(c); DC.dragonUI.pulse(w,c,lvl); setTimeout(()=>t.classList.remove(c),420); }
// at = משבצת, אם זה לא על דמות
// שכבה בגודל הלוח מעל האפקטים, כדי שמספר הנזק תמיד ייקרא
function floats(){ const L=$('.fls')||el('<div class="fls"></div>',$('.game')), r=$('.board').getBoundingClientRect(); L.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; return L; }
// איפה הגוף של מי שנפגע: האמצע שלו, למעלה, ולמטה עד המד. at = משבצת (עמוד) במקום דמות. בפיקסלים של שכבת המספרים
function bodyOf(w,at){ const L=floats().getBoundingClientRect(), T0=at===undefined&&tok(w), a=(T0?T0.querySelector('.in'):cell(at)).getBoundingClientRect(), bar=T0&&$(`.plt[data-u="${w}"]:not([hidden]) .hpb`)?.getBoundingClientRect(), x=T0?T0.getBoundingClientRect():a, bot=bar?Math.min(bar.top,a.bottom):a.bottom; return { x:x.left+x.width/2-L.left, t:Math.max(a.top,L.top)-L.top, b:bot-L.top-2, L }; }
// מציב על הגוף, צמוד מעל המד, בלי לצאת מהמסך. up = כמה מעל, כשכבר יש שם מספר
function onBody(n,B,up=0){ const w=n.offsetWidth/2+3; n.style.left=Math.max(w-B.L.left,Math.min(innerWidth-w-B.L.left,B.x))+'px'; n.style.top=Math.max(2-B.L.top,B.b-up-n.offsetHeight)+'px'; }
// לכל היותר שני מספרים על דמות אחת, זה מעל זה. כשאין מקום הישן יורד
function float(w,txt,c='',at){ const key=at===undefined?'u'+w:'p'+at, B=bodyOf(w,at), h=B.b-B.t, f=el(`<div class="fl ${c}" data-on="${key}">${txt}</div>`,floats()); if(c.startsWith('dm')||c==='heal') f.style.fontSize=Math.min(parseFloat(getComputedStyle(f).fontSize),Math.max(24,h*.8))+'px';
  const old=[...document.querySelectorAll('.fl')].filter(x=>x!==f&&x.dataset.on===key); while(old.length>1||old.length&&old[0].offsetHeight+f.offsetHeight>h+6) old.shift().remove(); onBody(f,B,old.length?old[0].offsetHeight:0); setTimeout(()=>f.remove(),1100*Math.max(.3,DC.speed)); return f; }
// המספר סופר מהר מ-0 עד הנזק. נגיעה, מצב רגוע או מהירות גבוהה: ישר המספר הסופי
function countUp(f,n,ms){ f.dataset.n=n; ms*=DC.speed; if(calm||hurry||n<3||ms<40) return; const t0=performance.now(), step=now=>{ const k=hurry?1:Math.min(1,(now-t0)/ms); f.textContent='−'+Math.max(1,Math.round(n*(1-(1-k)**2))); if(k<1&&f.isConnected) requestAnimationFrame(step); }; f.textContent='−1'; requestAnimationFrame(step); }
// גיבור שלי שילם Spell Slot או Stamina: היהלום שנוצל מהבהב ונכבה, ולידו 1-. מי שהפאנל הגדול לא שלו: על הגוף
function spendMark(w){ if(!ours(w)) return; const k=kindOf(V.p[w].cls), i=$('.pan.me').dataset.u===String(w)&&document.querySelectorAll('.pan.me .pips i')[V.p[w].slots], r=i&&i.getBoundingClientRect(); if(!r||!r.width) return float(w,`<bdi>−1</bdi> ${icon(k)}`,'txt slt k-'+k);
  const n=el(`<span class="spent k-${k}" role="status" aria-label="−1 ${T.res[k].name}">${icon(k)}<b><bdi>−1</bdi></b></span>`,app); n.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;font-size:${Math.max(14,r.height)}px`; setTimeout(()=>n.remove(),1300*Math.max(.3,DC.speed)); }
async function toast(h,ms){ const t=el(`<div class="toast">${h}</div>`,$('.arena')); seat(t); await wait(ms); t.remove(); }
// ---------- אפקטים וצלילים ----------
// מה ש-fx.js ו-sound.js צריכים מהמסך. at = מרכז הדמות במשבצת, בפיקסלים, ו-u גודל משבצת
const mid=(e,u)=>{ const r=e&&e.getBoundingClientRect(); return r&&r.width?{x:r.left+r.width/2,y:r.top+r.height/2,u:u||r.width/2}:null; };
const view={ get me(){return ME}, other:w=>V.p[foeOf(w)].pos, loser:side=>TM?lastHit??ME:side===V.p[ME].side?lastHit??FOE:ME, wait, tok:w=>DC.dragonUI.tok(w)||tok(w), board:()=>$('.board'), pos:w=>V.p[w].pos, dice:()=>mid($('.dice .d:not(.x)')), pip:w=>TM&&desk()&&w!==BIG?null:mid(document.querySelectorAll(`.pan.${w===ME?'me':'foe'} .pips i`)[V.p[w].slots]),
  at:p=>{ const b=$('.board').getBoundingClientRect(); if(desk()){ const q=DK.at(vis(p),.5,.35), r=DK.box(vis(p)); return { x:b.left+cx(p)/100*b.width, y:b.top+q.y/100*b.height, u:(r.b-r.t)/100*b.height }; } return { x:b.left+cx(p)/100*b.width, y:b.top+cy(p)/100*b.height-b.height*.1, u:b.height/E.H }; } };
const tell=(t,e)=>DC.cues.tell(t,e,view);
// התקפה או לחש בדרך ליריב, לפי הסוג מתוך הנתונים. to = משבצת אחרת, כשעמוד עצר
async function fly(w,name,o={}){ const k=DC.cues.kind(name), p=tell('fly',{ w,to:V.p[foeOf(w)].pos,...k,...o }); if(k.melee) await wait(170); await p; }
const sign=n=>n<0?'− '+-n:'+ '+n;
// ---------- מה עשה נזק גדול (2 נגד 2) ----------
// כל קלף, יכולת, תגובה או שטח בפעולה אחת הוא קבוצה: מי, מה, כמה התקפות פגעו, כמה קריטי, וכמה נזק לכל אחד
let sums=[]; const big=(P,x)=>x.fell||x.n>=P.max*.2;
const bag=(by,name)=>{ if(!TM) return {to:new Map()}; let b=sums.find(x=>x.by===by&&x.name===name); if(!b) sums.push(b={by,name,all:0,hit:0,crit:0,to:new Map()}); return b; };
let lastBag=null, cur=null; const unhit=()=>{ const b=lastBag; lastBag=null; if(!b) return; b.hit--; if(b.last.crit) b.crit--; };
// אחרי כל פעולה: הפירוט ביומן. הכרזה מחכה לסוף התור, כדי שיהיה לכל היותר חלון אחד בתור
let turnSums=[]; const hits2=l=>l.map(([w,x])=>`<span class="${ours(w)?'m':'f'}">${nameOf(w)} <bdi>−${x.n}</bdi>${x.fell?` <i>${T.fallen}</i>`:''}</span>`).join('');
function tally(){ const D=T.duo; for(const b of sums){ const to=[...b.to]; if(!to.length) continue; b.who=b.by===undefined?'':nameOf(b.by); turnSums.push(b); if((b.all>1||to.length>1)&&to.some(([w,x])=>big(S.p[w],x))) log(good(ours(b.by)),D.sumLog(b.who,b.name,b.all?D.sum(b.hit,b.all):'',b.crit?D.sumCrit(b.crit):'',to.map(([w,x])=>`${nameOf(w)} <bdi>−${x.n}</bdi>${x.fell?` (${T.fallen})`:''}`).join(', ')),b.by); } sums=[]; lastBag=null; }
// כרזה אחת לכל התור, מעל הלוח, ולא חוסמת נגיעה. התקפה אחת: כמה פגעו. שתיים ומעלה: שורה לכל אחת, ולמטה סך הנזק לכל דמות
async function summary(){ const l=turnSums, D=T.duo, all=new Map(); turnSums=[]; for(const b of l) for(const [w,x] of b.to){ const y=all.get(w)||{n:0}; y.n+=x.n; if(x.fell) y.fell=1; all.set(w,y); }
  if(!showSum||![...all].some(([w,x])=>big(S.p[w],x))) return; const one=l.length===1&&l[0], who=[...new Set(l.map(b=>b.who))], me=l.reduce((n,b)=>[...b.to].reduce((n,[w,x])=>n+(ours(w)?-x.n:x.n),n),0)>0; $('.dmgs')?.remove(); let h;
  if(one){ const hit=one.all?D.sum(one.hit,one.all):'', cr=one.crit?D.sumCrit(one.crit):''; h=`<div class="dn"><b>${one.name}</b><small>${one.who}${one.opp?`, ${T.oa}`:''}</small></div>${hit||cr?`<div class="dh">${hit?`<span>${hit}</span>`:''}${cr?`<span class="cr">${cr}</span>`:''}</div>`:''}<div class="dt">${hits2([...one.to])}</div>`; }
  else h=`<div class="dl">${l.map(b=>`<div><b>${b.name}</b>${who.length>1?`<small>${b.who}</small>`:''}${b.crit?`<small class="cr">${D.sumCrit(b.crit)}</small>`:''}<span class="dt">${hits2([...b.to].map(([w,x])=>[w,{n:x.n}]))}</span></div>`).join('')}</div><div class="dt sum"><small>${T.dmgs.all}</small>${hits2([...all])}</div>`;
  const m=el(`<div class="dmgs ${me?'m':'f'}${one?'':' many'}" role="status">${h}</div>`,$('.arena')); place(m); await wait(1000+(one?0:350*(l.length-1))); setTimeout(()=>m.remove(),1400*Math.max(.2,DC.speed)); }
// מספר נזק של ההתקפה הקודמת לא נשאר מעל הקובייה הבאה
const clearFls=()=>document.querySelectorAll('.fls .fl').forEach(f=>f.remove());
// כשקובייה על המסך אין שום הודעה איתה. מה שכבר נקרא יורד, והודעה על אפקט שנגמר מחכה (parked) ומוצגת שוב בסוף הפעולה, לזמן שנשאר לה
let parked=null; function hushAll(fls=1){ if(fls) clearFls(); if(endBox?.isConnected){ endAt++; const left=endBox.till-performance.now(); if(left>500) parked={ n:endBox, left }; endBox.remove(); } document.querySelectorAll('.arena>:is(.toast,.dmgs,.oan)').forEach(x=>x.remove()); }
function unpark(){ const p=parked; parked=null; if(!p||S.over!==null||!$('.arena')) return; if(endBox?.isConnected&&endBox!==p.n) return; endBox=p.n; $('.arena').append(p.n); place(p.n,0,1); endFor(p.n,p.left); }
// ahead = ההתקפות הבאות באותה פעולה, רק כדי שהחלון יהיה בגודל אחד לכולן.
// chain = ההטלות שבאות מיד אחרי זו (האש על שני גיבורים, הטלה חוזרת). החלון נשאר פתוח ביניהן, ורק התוכן מתחלף
let chain=[], ahead=[]; const rolls1=e=>e?.t==='roll'||e?.t==='save'&&!e.quiet;
// מה כתוב בחלון: מי מטיל, החישוב והתוצאה. אותו מבנה להתקפה ול-Save
function face(e){ if(e.t==='roll'){ const tot=e.r+e.b, ok=(ours(e.w))===e.hit; return { big:!!(e.big||e.of>1||e.r===20||e.r===1), ok, res:e.crit?T.crit:e.r===1?`${T.nat1}. ${T.miss}`:e.hit?T.hit:T.miss, head:(TM?`<span>${T.duo.vs(nameOf(e.w),nameOf(e.on))}</span>`:'')+seriesHead(e), eq:`<bdi>${e.r} ${sign(e.b)} = ${tot}</bdi> ${T.vs} AC ${e.ac}${e.cov?`<small>${T.cover}</small>`:''}` }; }
  const [res,ok]=outcome(e); return { big:true, ok, res, head:`<span>${bdi(nameOf(e.w))}: ${bdi(saveName(e))}</span>`, eq:`<bdi>${e.r+e.b}</bdi> ${T.vs} DC ${e.dc}${e.cov?`<small>${T.half2}</small>`:''}` }; }
const saveName=e=>`${e.stat.toUpperCase()} ${e.check?'Check':'Save'}`;
const ROWS=['.hd','.nd','.eq','.rs'];
// end = איך החלון ייראה בסוף. הגובה של כל שורה נמדד לפיו מראש, בכל ההטלות שברצף, אז כשהחישוב והתוצאה מופיעים שום דבר לא זז
function lay(D,e,f,end){ const why=T.edgeText(whoNear(V,e.w,e.ed)); D.className='dice on '+(f.big?'':'sm ')+(e.of>1?'ser ':'')+(ours(e.w)?'':'foe')+(end?landed(e):''); D.innerHTML=`<div class="hd">${f.head}</div>${showOdds&&e.need!==undefined?`<div class="nd">${e.ac===undefined?T.odds.dieNeed(e.need):T.odds.need(e.need)}</div>`:''}<div class="ds">${e.d.map(()=>`<div class="d ${calm||end?'':'spin'}">${DC.die()}<b></b></div>`).join('')}</div><div class="eq"></div><div class="rs"></div>`; if(end) told2(D,e,f); return why; }
const told2=(D,e,f)=>{ const why=T.edgeText(whoNear(V,e.w,e.ed)), R=D.querySelector('.rs'); D.querySelector('.eq').innerHTML=f.eq+(why?`<small class="why">${why}</small>`:''); R.innerHTML=f.res; R.classList.add(good(f.ok)); };
const landed=e=>(e.r===20?' n20':'')+(e.r===1?' n1':'')+(e.crit?' crit':e.hit===false||e.ok?' miss':'');
// boxH = הגובה של חלון הקובייה האחרון, כדי שגם ההתקפה הבאה באותה פעולה וחלון הנזק שאחריו יהיו באותו גודל
let rowsAt=null, boxH=0; async function dice(e,f){ hushAll(); const D=$('.dice'), all=[e,...chain,...ahead]; $('.game').classList.add('rolling'); if(!rowsAt){ rowsAt={}; D.style.minHeight=''; for(const x of all){ lay(D,x,x===e?f:face(x),1); for(const q of ROWS){ const r=D.querySelector(q); if(r) rowsAt[q]=Math.max(rowsAt[q]||0,r.getBoundingClientRect().height); } rowsAt.box=Math.max(rowsAt.box||0,D.offsetHeight); } if(e.i>1) rowsAt.box=Math.max(rowsAt.box,boxH); boxH=rowsAt.box; D.style.minHeight=desk()?'':boxH+'px'; }
  const why=lay(D,e,f), big=f.big, more=chain.length>0; for(const q of ROWS) if(D.querySelector(q)) D.querySelector(q).style.minHeight=rowsAt[q]+'px';
  const ds=[...D.querySelectorAll('.d')], bs=ds.map(x=>x.querySelector('b')); const n=calm?1:big?8:4; for(let i=0;i<n&&!hurry;i++){ bs.forEach(b=>b.textContent=1+Math.floor(Math.random()*20)); tell('rattle',{big}); await wait(big?62:50); }
  ds.forEach((x,i)=>{ x.classList.remove('spin'); bs[i].textContent=e.d[i]; }); if(e.d.length>1) ds[e.d[0]===e.r?1:0].classList.add('x');
  clearFls(); D.className+=landed(e); told2(D,e,f); tell('land',{r:e.r,w:e.w,crit:e.crit,big}); const ms=e.r===20||e.r===1?1250:big?800:520; await wait(why?Math.max(ms,calm?1600:1200):ms); if(more) return; rowsAt=null; D.className='dice'; $('.game')?.classList.remove('rolling'); }
// ---------- הטלות נזק ----------
// הכול מהאירוע pool של המנוע. formula = הפירוט המלא, גם ליומן. cuts = מה שהוריד Reaction
let hitNow=null, reacted='', reactor=null; const minus=n=>n<0?' − ':' + ';
const partName=(p,k=p.k)=>k==='sneak'?T.sneak.name+' ':k==='holy'?T.holy+' ':k==='st'?statuses[p.id].name+' ':k==='crit'?T.crit+' ':'';
// Critical Hit: המקסימום של הקוביות, לפני ההטלה שלהן. השם נכתב פעם אחת, על המקסימום
const isMax=p=>p.k==='max', maxOf=e=>e.parts.reduce((s,p)=>s+(isMax(p)?p.n:0),0);
// חלקים שמחליפים את הסכום: חצי נזק, Evasion, ותקרה של שטח
const isCut=p=>p.k==='half'||p.k==='evasion'||p.k==='cap'||p.k==='lim';
function formula(e,cuts=[]){ let x='', all=0; for(const [i,p] of e.parts.entries()){ if(isMax(p)){ all+=p.n; x+=(x?' + ':'')+`${p.of==='sneak'?'<em>':''}${partName(p,p.of)}<b class="mx">${p.half?'½ ':''}max ${p.d[0]}d${p.d[1]} (${p.n})</b>${p.of==='sneak'?'</em>':''}`; continue; } if(isCut(p)){ x+=` = ${all} → ${p.k==='half'?'½':p.k==='cap'?p.ph?T.capPhase:T.capCut:p.k==='lim'?T.healLim[p.lim]:T.evasion}`; all=p.n; continue; } const v=p.r?p.r.reduce((a,b)=>a+b,0):p.n; all+=v; x+=(x?minus(p.r?1:v):v<0?'− ':'')+(p.r?`${p.k==='sneak'?'<em>':''}${i&&isMax(e.parts[i-1])?'':partName(p)}${p.d[0]}d${p.d[1]} (${p.r.join(', ')})${p.k==='sneak'?'</em>':''}`:`${p.stat?p.stat.toUpperCase()+' ':p.k==='min'?'min ':''}${Math.abs(v)}`); } x+=` = ${all}`;
  for(const c of cuts){ all-=c.n; x+=` → ${c.name} ${sign(-c.n)} = ${all}`; } return x; }
const nDice=e=>e.parts.reduce((n,p)=>n+(p.r?p.r.length:0),0);
async function rollPool(e,big){ hushAll(big); const mine=ours(e.by), n=nDice(e), last=e.parts.at(-1), cut=isCut(last), mx=maxOf(e), add=e.parts.reduce((s,p)=>s+(p.r||isCut(p)||isMax(p)?0:p.n),0), full=e.parts.reduce((s,p)=>s+(p.r?p.r.reduce((a,b)=>a+b,0):0),add+mx);
  const sn=e.parts.find(p=>p.k==='sneak'), pd=p=>(p.r||[]).map(v=>`<i class="pd s${p.d[1]} p-${p.k}"><b>${v}</b></i>`).join('');
  const m=el(`<div class="pool ${big?'big':'sm'} ${e.heal?'heal ':''}${mine?'':'foe'} ${n>8?'many':''} ${calm?'':'spin'}"><div class="ds">${mx?`<span class="mxc"><small>${e.parts.some(p=>p.half)?T.critHalf:T.critMax}</small><b>${mx}</b></span><span class="ad pl">+</span>`:''}${e.parts.map(p=>p===sn?'':pd(p)).join('')}${add?`<span class="ad">${sign(add)}</span>`:''}</div>${sn?`<div class="ds snr"><small>${T.sneak.name}</small>${pd(sn)}<b class="ad">+${sn.r.reduce((a,b)=>a+b,0)}</b></div>`:''}${big?`<div class="eq">${formula(e)}</div>`:''}<div class="to">${cut?`<s>${full}</s> `:''}${e.heal?'+':''}${e.n}${last.k==='lim'&&!big?`<small class="lim">${T.healLim[last.lim]}</small>`:''}</div></div>`,big?$('.arena'):floats());
  if(!big) onBody(m,bodyOf(e.w)); else if(boxH&&!desk()) m.style.minHeight=boxH+'px';
  tell('rattle',{big}); await wait(calm?0:big?300:120); if(!hurry){ m.classList.remove('spin'); if(!calm) tell('thud',{big}); await wait(big?620:330); } m.remove(); }
let crit=false, series=[];
// כותרת לכמה התקפות באותה פעולה: מה יצא מהקודמות, ואיזו עכשיו
const seriesHead=e=>{ if(!(e.of>1)) return ''; if(e.i===1) series=[]; return `<span>${T.atkOf(e.i,e.of)}</span><span class="sr">${[...Array(e.of)].map((_,i)=>{ const s=series[i]; return `<i class="${s?s.k:i===e.i-1?'now':''}">${s?s.t:i+1}</i>`; }).join('')}</span>`; };
const mark=(e,ok,t)=>{ if(e.of>1) series[e.i-1]={k:good(ok),t}; };
// Save: מה התוצאה, ואם היא טובה לשחקן. כשיש נזק המספר לא כתוב כאן: הוא מגיע אחרי הקוביות, באירוע dmg
function outcome(e){ const mine=ours(e.w), n=e.name;
  if(e.re) return [T.save.again,mine];
  if(e.free) return [e.ok?T.save.free(n):T.save.stay(n),mine===e.ok];
  if(e.dmg!==undefined) return [(!e.dmg?T.save.none:e.ok?T.save.half:e.ev?T.save.failHalf:T.save.fail)+(e.ev?` <small class="ev">${T.evasion}</small>`:''),mine===!e.dmg];
  return [e.ok?T.save.resist:(e.fx||[]).map(i=>statuses[i].name).join(', ')||T.hit,mine===e.ok]; }
// ביומן: שתי הקוביות, איזו נבחרה ולמה
const logWhy=e=>{ const t=T.edgeText(whoNear(V,e.w,e.ed)); return t?`<small class="wy">${e.d.length>1?T.edge.dice(e.d,e.r)+'. ':''}${t}</small>`:''; };
// במחשב הקלף של היריב נשאר בצד עד המהלך הבא, כדי שיהיה זמן לקרוא. נגיעה בו סוגרת

// הלחש או האש בדרך למי שהטיל Save. בכמה הטלות ברצף הכול יוצא יחד, אחרי שהחלון נסגר
let after1=[]; async function sent(e){ const k=DC.cues.kind(e.name); if(e.name&&!e.free&&!e.re&&!k.zone&&(e.dmg||!e.ok)&&!(TM&&(TM.blast||foeOf(e.w)===e.w))) await fly(foeOf(e.w),e.name,{to:V.p[e.w].pos}); }
const H={
  async turn(e){ begun=e.w; if(!ours(e.w)||TM) closePop(); if(arrived===e.w){ arrived=null; const c=cell(V.p[e.w].pos); c.classList.add('ent'); await J?.joined?.(e.w); c.classList.remove('ent'); } $('.shown.stay')?.remove(); marked=null; pair=null; if(TM&&ours(e.w)){ ME=e.w; TM.peek(null); } V.turn=e.w; V.p[e.w].a=V.p[e.w].b=V.p[e.w].m=V.p[e.w].r=1; V.p[e.w].mu=0; V.p[e.w].tused={}; series=[]; if(e.round&&e.round!==told) log('h',T.round(e.round)); if(e.round===DC.rules.critFull) log('n',T.critFull); if(TM) render(); if(!E.fixed(V.p[e.w])) await toast(TM?(ours(e.w)?T.duo.turn:T.unitTurn)(nameOf(e.w)):ours(e.w)?T.yourTurn:multi()?T.unitTurn(nameOf(e.w)):T.foeTurn,ours(e.w)?620:480); if(e.round===DC.rules.clear-1&&V.wall){ log('n',T.clearSoon); await toast(`<small>${T.clearSoon}</small>`,1300); } },
  // דמות שנכנסת באמצע קרב. כל מי שבאותו גל כבר ב-S, אז כולם נכנסים ל-V יחד ומופיעים אחד אחרי השני
  async join(e){ if(e.round){ log('h',T.round(e.round)); told=e.round; } const now=E.clone(S).p; for(let w=V.p.length;w<now.length;w++){ V.p.push(now[w]); late.add(w); now[w].pos=e.at; $('.board .plates').before(el(tokHTML(w))); $('.plates').append(el(pltHTML(w))); }
    if(e.call){ log('n',T.j2.call[e.call]); toast(T.j2.call[e.call],2200); }
    const t=tok(e.w), c=cell(e.at); t.classList.add('fast'); V.p[e.w].pos=e.at; if(ours(e.w)){ arrived=e.w; V.turn=e.w; } render(); void t.offsetWidth; late.delete(e.w); render(); /* fast: כל אחד מופיע בכניסה שלו, ולא מחליק אליה מהכניסה של הראשון */ log(good(ours(e.w)),T.duo.joined(nameOf(e.w)),e.w); t.classList.add('enter'); c.classList.add('ent'); await wait(320); t.classList.remove('enter','fast'); c.classList.remove('ent'); },
  // מפלצת שמתה לפני שנכנסו חדשות: האריח שלה יורד מהצד
  gone(e){ V.p[e.w].gone=1; if(FOE===e.w) FOE=enemies().find(w=>V.p[w].hp>0)??FOE; render(); },
  // העמודים מתפוררים. השטחים יורדים באירועים conc ו-unzone שבאים מיד אחרי
  async collapse(e){ log('n',T.cleared); if(e.fill.length) log('n',T.filled); e.pillars.forEach(p=>cell(p).classList.add('fallen')); await toast(`<small>${T.cleared}</small>`,1100); V.pillars=[]; V.wall=0; e.pillars.forEach(unpillar); fill(e.fill); render(); },
  async level(e){ const P=V.p[e.w]; P.lvl=e.lvl; P.hp=e.hp; P.max=e.max; P.slots=e.slots; render(); const fs=e.f.map(id=>classes[P.cls].features.find(f=>f.id===id)), me=ours(e.w); log('n',`${nameOf(e.w)} ${T.lvl(e.lvl)}: ${fs.map(f=>f.name).join(', ')}`,e.w);
    const n=el(`<div class="lvup ${me?'':'sm'}"><div class="l">${me&&!TM?T.lvl(e.lvl):classes[P.cls].name+' '+T.lvl(e.lvl)}</div>${fs.map(f=>`<div class="n">${f.name}</div>${me?`<div class="t">${num(f.text)}</div>`:''}`).join('')}${me?`<div class="t">${num('+'+e.up)} HP${e.sl?` · ${num('+'+e.sl)} ${resOf(P.cls).name}`:''}</div>`:''}</div>`,$('.arena')); await wait(me?1500:800); n.remove(); },
  async draw(e){ V.p[e.w].hand.push(e.id); if(e.w===ME){ fresh=V.p[ME].hand.length-1; render(); await wait(320); } else render(); },
  async play(e){ if(TM) TM.blast=0; $('.shown.stay')?.remove(); $('.dmgs')?.remove(); cur={by:e.w,name:cards[e.id].name}; const P=V.p[e.w], c=cards[e.id]; E.take(P.hand,e.id,e.i); if(c.s) P.slots--; for(const x of c.cost) P[x]=Math.max(0,P[x]-1); log('n',`${nameOf(e.w)}: ${c.name}${c.burn?`. ${T.burned(c.name)}`:''}`,e.w); render(); if(c.s) spendMark(e.w); const n=el(`<div class="shown ${ours(e.w)?'':'f'}"><div class="cap">${T.duo.plays(nameOf(e.w))}</div>${cardHTML(e.id,P,{big:1,tag:'div',open:1})}</div>`,$('.arena')); await wait(ours(e.w)?420:1000); n.remove(); },
  async use(e){ const P=V.p[e.w], d=E.defOf(P,{k:'x',id:e.id}); $('.shown.stay')?.remove(); $('.dmgs')?.remove(); cur={by:e.w,name:d.name}; for(const c of d.cost) P[c]=Math.max(0,P[c]-1); if(d.once) P.used[d.id]=(P.used[d.id]||0)+1; if(d.perTurn) P.tused[d.id]=1; log('n',d.say||`${nameOf(e.w)}: ${d.name}`,e.w); render(); if(!ours(e.w)||!d.basic) await toast(d.say||d.name,ours(e.w)?420:620); },
  async react(e){ const P=V.p[e.w], c=cards[e.id]; reacted=c.name; reactor=e.w; P.hand.splice(P.hand.indexOf(e.id),1); P.r=0; if(c.s) P.slots--; log('n',`${nameOf(e.w)}, Reaction: ${c.name}`,e.w); render(); if(c.s) spendMark(e.w); const n=el(`<div class="shown ${ours(e.w)?'':'f'}"><div class="cap">${T.duo.plays(nameOf(e.w))}</div>${cardHTML(e.id,P,{big:1,tag:'div',open:1})}</div>`,$('.arena')); await wait(ours(e.w)?450:900); n.remove(); },
  async roll(e){ if(TM){ pair=[e.w,e.on]; const b=bag(e.w,e.name); b.all++; if(e.hit){ b.hit++; if(e.crit) b.crit++; } b.last=e; lastBag=b; } const tot=e.r+e.b, f=face(e), ok=f.ok; shot=[E.spot(V,e.w,V.p[e.on].pos),E.spot(V,e.on,V.p[e.w].pos),!ours(e.w)]; ray(); await dice(e,f); if(shot){ shot=null; ray(); } mark(e,ok,e.hit?'✓':'✕');
    log(good(ok),`${e.name||''}${e.of>1?`, ${T.atkOf(e.i,e.of)}`:''}: ${e.crit?T.crit:e.hit?T.hit:T.miss} <span class="nb">(<bdi>${tot}</bdi> ${T.vs} AC ${e.ac})</span>${e.saved?`. ${T.savedBy}${giver(e.by)}`:''}${logWhy(e)}`); crit=e.crit; if(e.hit) await fly(e.w,e.name); else if(e.saved){ if(unitOn(e.by)>=0){ fly(e.w,e.name,{miss:1}); await unitSaved(e.on,e.by); } else { await fly(e.w,e.name,{to:e.by}); await pillarHit(e.on,e.by); } } else fly(e.w,e.name,{miss:1}); },
  // Save שקט הוא Concentration אחרי פגיעה. נכשל: האירוע lost מגיע מיד אחריו
  async save(e){ if(e.free&&e.ok) for(const x of V.p[e.w].st) if(statuses[x.id].name===e.name) quiet.add(x.id+':'+e.w); if(TM&&!e.quiet) pair=TM.source(e.w,reactor); if(e.quiet){ if(!e.ok||!V.p[e.w].conc) return; tell('hold',e); float(e.w,T.held,'txt'); log(good(ours(e.w)),T.heldLog(concCard(V.p[e.w].conc.id).name)+logWhy(e)); await wait(480); return; } const n=saveName(e), f=face(e), t=f.res, ok=f.ok, more=chain.length>0; await dice(e,f); log(good(ok),`${e.name&&!e.free?e.name+': ':''}${t} (${nameOf(e.w)}, ${n} <bdi>${e.r+e.b}</bdi> ${T.vs} DC ${e.dc})${e.saved?`. ${T.savedBy}${giver(e.by)}`:''}${logWhy(e)}`); if(more){ after1.push(e); return; } const l=[...after1.splice(0),e]; for(const x of l) if(x.saved&&x.by>=0) await (unitOn(x.by)>=0?unitSaved:pillarHit)(x.w,x.by); await Promise.all(l.map(x=>sent(x))); },
  async auto(e){ if(TM){ pair=[e.w,e.on]; lastBag=null; } await fly(e.w,e.name,{n:e.count}); },
  async sneak(e){ V.p[e.w].tused.sneak=1; render(); if(rolls[ours(e.w)?'me':'foe']!=='off') return wait(160); float(e.on,`${T.sneak.name} +${e.n}`,'txt snk'); await wait(520); },
  // ההטלה באה אחרי שהפגיעה ודאית, ולפני שה-HP יורד. גדולה: Critical Hit, ‏Sneak Attack או 4 קוביות ומעלה
  async pool(e){ if(TM&&e.by!==undefined) pair=[e.by,e.w]; hitNow={e,cuts:[]}; const k=rolls[ours(e.by)?'me':'foe']; if(k!=='off') await rollPool(e,k==='full'&&(e.crit||nDice(e)>=4||e.parts.some(p=>p.k==='sneak'))); },
  async topple(e){ V.pillars=V.pillars.filter(p=>p!==e.p); V.wall&=~(1<<e.p); unpillar(e.p); fill(e.fill); log('n',T.fell); if(e.fill.length) log('n',T.filled); render(); await wait(520); },
  // קרב הדרקון: מעבר שלב, כננת שנמשכה, עמוד שהאש המיסה, ומצב שלא נתפס עליו
  async phase(e){ const P=V.p[e.w]; P.ph=e.ph; P.hp=e.hp; log('n',T.j2.phase[e.ph](nameOf(e.w))); await DC.dragonUI.shift(e.ph); render(); },
  async winch(e){ V.pulled=[...V.pulled,e.p]; render(); tell('pillar',{w:e.w,by:e.p}); log('g',T.j2.pulled(nameOf(e.w),V.pulled.length,V.winch.length)); await wait(520); },
  async melt(e){ V.pillars=V.pillars.filter(p=>p!==e.p); V.wall&=~(1<<e.p); unpillar(e.p); fill(e.fill); tell('topple',{...e,cells:0}); log('n',T.j2.melt(propName(e.p))); render(); await wait(420); },
  async immune(e){ float(e.w,T.j2.immune,'txt'); log('n',`${statuses[e.id].name}: ${T.j2.immune}`); await wait(420); },
  async miss(e){ if(e.saved) return; float(e.w,T.missed,'txt'); await wait(260); },
  // למה Shield לא הוצע. רק ביומן, ורק לצד שלי
  noreact(e){ if(ours(e.w)) log('n',T.noReact(cards[e.id],e)); },
  async blocked(e){ unhit(); const fm=e.all&&hitNow?`<bdi class="fm">${formula(hitNow.e,hitNow.cuts)}</bdi>`:''; hitNow=null; crit=false; float(e.w,T.blocked,'txt'); const s=series.length-1; if(s>=0) series[s]={k:good(ours(e.w)),t:'✕'}; log(good(ours(e.w)),T.blocked+fm); await wait(420); },
  async image(e){ if(TM&&cur) bag(cur.by,cur.name).all++; seriesHead(e); mark(e,ours(e.w),'✕'); log(good(ours(e.w)),`${e.of>1?T.atkOf(e.i,e.of)+': ':''}${e.hit?T.image:T.imageMiss}`); float(e.w,(e.of>1?`${e.i}/${e.of} `:'')+(e.hit?T.image:T.imageMiss),'txt'); const s=V.p[e.w].st.find(x=>statuses[x.id].images); if(s) s.left=e.left; render(); await wait(620); },
  async cut(e){ const by=reacted; if(hitNow) hitNow.cuts.push({n:e.n,name:by}); float(e.w,`<bdi>${by} ${sign(-e.n)}</bdi>`,'txt sv'); log(good(ours(e.w)),`${by}: ${T.cut(e.n)}`); await wait(480); },
  async dmg(e){ const P=V.p[e.w], t=e.tier=DC.impact.of(e.n,P.max,{crit,kill:e.hp<=0}), last=hitNow?.e.parts.at(-1); e.crit=crit; crit=false; e.weak=!!hitNow&&(hitNow.cuts.length>0||last.k==='half'||last.k==='evasion'); if(t.stop&&!calm) await wait(t.stop); if(TM&&hitNow){ const b=bag(hitNow.e.by,hitNow.e.name), x=b.to.get(e.w)||{n:0}; x.n+=e.n; if(e.hp<=0) x.fell=1; b.to.set(e.w,x); } P.hp=e.hp; if(TM||!ours(e.w)) lastHit=e.w; pulse(e.w,'hurt',t.id); countUp(float(e.w,'−'+e.n,`dm ${t.id}${e.weak?' weak':''}`),e.n,t.count); log(good(!ours(e.w)),`${nameOf(e.w)} <bdi>−${e.n}</bdi> HP${hitNow?`<bdi class="fm">${formula(hitNow.e,hitNow.cuts)}</bdi>`:''}`); hitNow=null; render(); await wait(560+(calm?0:t.more)); },
  // deathWard: נשארים עם 1 HP
  async ward(e){ quiet.add(e.id+':'+e.w); const n=statuses[e.id].name; float(e.w,n,'txt sv'); log(good(ours(e.w)),T.warded(n)); await toast(T.warded(n),900); },
  // קלף שנזרק מהיד: שני הצדדים רואים איזה
  async discard(e){ const P=V.p[e.w], c=cards[e.id]; E.take(P.hand,e.id,e.i); log(good(!ours(e.w)),`${T.dropped(nameOf(e.w))}: ${c.name}`); render(); const n=el(`<div class="shown drop"><div class="cap">${T.dropped(nameOf(e.w))}</div>${cardHTML(e.id,P,{big:1,tag:'div',open:1})}</div>`,$('.arena')); await wait(1100); n.remove(); },
  // הקוביות של הריפוי לפי אותה הגדרה כמו נזק. lim = נעצר בתקרה: רואים כמה יצא, כמה נכנס ולמה
  async heal(e){ const by=e.by??e.w, h={...e,by,heal:1,parts:[...(e.parts||[]),...(e.lim?[{k:'lim',lim:e.lim,n:e.n}]:[])]}, k=rolls[ours(by)?'me':'foe'], roll=nDice(h)>0&&k!=='off'; if(roll) await rollPool(h,k==='full'&&nDice(h)>=4);
    V.p[e.w].hp=e.hp; float(e.w,'+'+e.n+(e.lim&&!roll?`<small class="lim">${T.healLim[e.lim]}</small>`:''),'heal'); log(good(ours(e.w)),`${nameOf(e.w)} <bdi>+${e.n}</bdi> HP${e.parts?.length?`<bdi class="fm">${formula(h)}</bdi>`:e.lim?`<bdi class="fm">${e.all} → ${T.healLim[e.lim]} = ${e.n}</bdi>`:''}`); render(); await wait(480); },
  async move(e){ V.p[e.w].pos=e.to; V.p.forEach((Q,i)=>{ if(swal(i)&&E.host(V,i)===e.w) Q.pos=e.to; }); if(e.how==='walk') V.p[e.w].mu++; tok(e.w).classList.toggle('fast',e.how==='tele'||e.how==='shade'); render(); if(e.how==='push'||e.how==='pull') pulse(e.w,'hurt'); await wait(e.how==='march'?170:e.how==='walk'||e.how==='dash'?230:320); },
  // הקובייה בולעת (engulf), מתפצלת (split), ומי שבפנים יוצא (free)
  async engulf(e){ V.p[e.w].pos=e.to; log(good(!ours(e.on)),T.engulfed(nameOf(e.w),nameOf(e.on))); render(); await wait(420); },
  async free(e){ V.p[e.w].pos=e.to; log(good(ours(e.w)),T.freed(nameOf(e.w))); render(); await wait(320); },
  async split(e){ const K=classes[S.p[e.o].cls]; [[e.w,e.at[0]],[e.o,e.at[1]]].forEach(([w,p])=>{ const Q=V.p[w]; delete Q.gone; Object.assign(Q,{ cls:K.id, pos:p, hp:e.hp, max:e.hp, lvl:1, tmp:0, st:[], conc:null, used:{} }); }); V.goo=e.p; FOE=e.w; log('g',T.split); { const Q=V.p[e.o], to=Q.pos, l=[tok(e.o),$(`.plt[data-u="${e.o}"]`)]; Q.pos=e.p; l.forEach(x=>x.style.transition='none'); render(); void l[0].offsetWidth; l.forEach(x=>x.style.transition=''); Q.pos=to; } render(); [e.w,e.o].forEach(w=>pulse(w,'enter')); toast(`<span class="gd">${T.split}</span>`,1800); await wait(650); },
  async opp(e){ if(TM) { bag(e.w,e.name).opp=1; cur={by:e.w,name:e.name}; } V.p[e.w].r=0; log('n',`${nameOf(e.w)}: ${T.oa}, ${e.name}`,e.w); render(); const who=[e.w,e.by], n=el(`<div class="oan ${ours(e.w)?'m':'f'}" role="status"><b>${T.oa}</b><span>${T.oaOn(nameOf(e.w),nameOf(e.by))}</span></div>`,$('.arena')); who.forEach((w,i)=>tok(w).classList.add('lit',i?'at':'by')); place(n); await wait(1500); n.remove(); who.forEach(w=>tok(w).classList.remove('lit','at','by')); },
  async zone(e){ const z=zones[e.id]; log('n',z.name); await toast(z.name,420); },
  async conc(e){ V.p[e.w].conc=e.id?{id:e.id}:null; render(); },
  async newzone(e){ ends=ends.filter(x=>!(x.z&&x.id===e.id)); marked=e.id; V.zones.push({id:e.id,src:e.w,cells:e.cells,hit:0,left:zones[e.id].turns}); render(); await wait(420); },
  // שטח עם תקרת נזק: כמה נשאר לו, ומתי הוא נגמר
  async zoneleft(e){ const z=V.zones.find(z=>z.id===e.id&&z.src===e.w); if(z) z.dealt=e.dealt; log('n',`${zones[e.id].name}: ${T.capLeft(zones[e.id].cap-e.dealt,zones[e.id].cap)}`); render(); },
  // מהלך מסומן שיורד: הסימון נעלם כשהמכה מגיעה
  async fall(e){ await wait(calm?120:380); V.zones=V.zones.filter(z=>!(z.id===e.id&&z.src===e.w)); render(); await wait(420); },
  async unzone(e){ if(!zones[e.id].warn) ends.push({ id:e.id, z:1, spent:e.spent }); V.zones=V.zones.filter(z=>!(z.id===e.id&&z.src===e.w)); render(); if(e.spent){ const t=T.capDone(zones[e.id].name,zones[e.id].cap); log('n',t); } },
  async st(e){ ends=ends.filter(x=>x.id!==e.id||x.w!==e.w); const d=statuses[e.id], P=V.p[e.w]; P.st=P.st.filter(s=>s.id!==e.id); P.st.push({id:e.id,n:d.n||0,left:d.images||0,src:e.src}); float(e.w,d.name,'txt'); log(good(!d.bad===(ours(e.w))),`${nameOf(e.w)}: ${d.name}`); render(); await wait(420); },
  async unst(e){ if(lasting(statuses[e.id])&&V.p[e.w].hp>0) ends.push({ id:e.id, w:e.w }); V.p[e.w].st=V.p[e.w].st.filter(s=>s.id!==e.id); render(); },
  async lost(e){ quiet.add(e.id); if(zones[e.id]?.st) quiet.add(zones[e.id].st); const n=concCard(e.id).name; float(e.w,T.lost(n),'txt'); log(good(!ours(e.w)),T.lost(n)); await wait(560); },
  async tick(e){ await toast(statuses[e.id].name,460); },
  async gain(e){ if(e.a) V.p[e.w].a+=e.a; if(e.b) V.p[e.w].b+=e.b; if(e.sneak) V.p[e.w].tused.sneak=0; if(e.slots) V.p[e.w].slots=S.p[e.w].slots; render(); await wait(200); },
  async over(){ await wait(700); },
  // אחד מכמה אויבים נפל, והקרב נמשך
  async down(e){ V.p[e.w].hp=0; log(good(!ours(e.w)),T.fell1(nameOf(e.w))); render(); await wait(420); },
  async reshuffle(){}
};
// שטחים שקיבלו את המשבצת של עמוד שירד
const fill=l=>{ for(const f of l){ const z=V.zones.find(z=>z.id===f.id&&z.src===f.w); if(z) z.cells=f.cells; } };
const unpillar=p=>{ const c=cell(p); c.classList.remove('pil','blk','hlf','fallen'); c.querySelector('.pl')?.remove(); c.setAttribute('aria-label',T.cell(vis(p)%E.W,vis(p)/E.W|0)); };
// העמוד ספג את הפגיעה
async function pillarHit(w,by){ tell('pillar',{w,by}); const c=cell(by); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); setTimeout(()=>c.classList.remove('bump'),700); float(w,T.savedBy,'txt sv',by); await wait(720); }
// דמות בקו הצילה את המטרה: הדגשה שלה, והטקסט מעל מי שניצל
async function unitSaved(w,by){ const t=tok(unitOn(by)); t.classList.add('lit'); float(w,T.savedByWho(nameOf(unitOn(by))),'txt sv'); await wait(720); t.classList.remove('lit'); }
// כמה דמויות מטילות Save מול אותו דבר: קודם כל ההטלות ברצף, ואז הנזק של כל אחת
const PART=new Set(['pool','dmg','cut','blocked','st','unst','ward','lost','conc','unzone','down','alone','absorb','immune','noreact']), kin=(a,b)=>a?.t==='save'&&b.t==='save'&&!a.quiet&&!b.quiet&&!a.free&&!b.free&&a.name===b.name&&a.stat===b.stat&&a.dc===b.dc;
function flock(l){ const o=[...l]; for(let i=0;i<o.length;i++){ if(!rolls1(o[i])||o[i].t!=='save') continue; let k=i+1; while(kin(o[k],o[i])) k++; for(let j=k;j<o.length&&(PART.has(o[j].t)||o[j].t==='save'&&(o[j].quiet||kin(o[j],o[i])));j++) if(kin(o[j],o[i])){ o.splice(k,0,o.splice(j,1)[0]); k++; } i=k-1; } return o; }
async function play(g){ const list=flock(S.ev.splice(0)); try{ await run(list,g); } finally { if(g===game){ chain=[]; after1=[]; rowsAt=null; boxH=0; unpark(); } } }
async function run(list,g){ for(const [i,e] of list.entries()){ if(g!==game) return; hurry=false; chain=[]; if(rolls1(e)) for(let j=i+1;rolls1(list[j]);j++) chain.push(list[j]); ahead=e.of>e.i?list.slice(i+1+chain.length).filter(x=>x.t==='roll'&&x.w===e.w&&x.of===e.of&&x.i>e.i).slice(0,e.of-e.i):[]; const p=H[e.t]&&H[e.t](e); tell(e.t,e); await p; } }
// ---------- התחלה ----------
// בלי סימון, בלי גרירה ובלי התפריט של לחיצה ארוכה. באנדרואיד לחיצה ארוכה מבטלת את הלחיצה הרגילה, אז הקלף נפתח מכאן. באייפון היא נפתחת לבד
for(const k of ['selectstart','dragstart']) document.addEventListener(k,e=>{ if(!e.target.closest?.('textarea')) e.preventDefault(); });
document.addEventListener('contextmenu',e=>{ if(e.target.closest?.('textarea')) return; e.preventDefault(); if(e.pointerType==='touch'&&!DC.drag.on) e.target.closest?.('.hand .card')?.click(); });
addEventListener('pointerdown',e=>{ ate=false; if(phase!=='main'||canAct()||!naps.size||e.target.closest('button:not(.cell),.pop,.modal,.react,.sheet')) return; ate=hurry=true; [...naps].forEach(f=>f()); },true);
addEventListener('resize',()=>{ if(phase!=='main') return; if(!desk()) sideOff(); render(); if(sel) sheet(); });
addEventListener('keydown',e=>{ if(e.key==='Escape'){ if(phase==='main'){ closePop(); TM?.peek(null); } $('.modal .bx>.btn')?.click(); $('.modal.wipe')?.remove(); $('.modal.endq')?.remove(); } });
DC.ui={ ev:H, leftovers:()=>leftovers().map(d=>d.id), lastOf, view, nav, get odds(){return showOdds}, wait, cell, tok, get S(){return S}, get V(){return V}, get foe(){return FOE}, start, menu, leave, fight, fits, modal, get picked(){ return sel&&sel.a; }, get at(){ return sel?.to; }, get oaAt(){ return sel&&sel.a.k==='m'&&sel.to!==undefined&&sel.spots.get(sel.to)?.oa?sel.to:null; }, figure:c=>DC.figure(c), describe, cardHTML, team, redraw:render, keep:()=>store(snap()), close:closePop, target:retarget, state:()=>({phase,me:ME,busy,turn:S&&S.turn===ME,ready:!!canAct()}) };
const hot=window.claude&&window.claude.hot; if(hot&&hot.snapshot) hot.snapshot(()=>({save:kept,journey:DC.journeyUI?.kept(),j2:DC.journey2UI?.kept(),duo:DC.duoUI?.kept()}));
// מה ש-duo-ui.js ו-desk.js צריכים מהממשק
if(DC.duoUI){ Object.assign(H,DC.duoUI.events); DC.duoUI.init({ view, get V(){return V}, get S(){return S}, get E(){return E}, get ME(){return ME}, get FOE(){return FOE}, set FOE(w){FOE=w}, get sel(){return sel}, get odds(){return showOdds}, get logs(){return logs}, get phase(){return phase}, T, $, el, app, icon, ours, living, targets, nameOf, statusOf:id=>statuses[id], classOf:id=>classes[id], cardOf:id=>cards[id], zoneOf:id=>zones[id], concCard, cardHTML, chip, info, modal, prep, pick1, versus, num, describe, costIc, pct, cx, cy, vis, cvIc, kindOf, resOf, retarget, closePop, rowOf, render, sheet, paint, openLog, openQuit, sndBtn, bindSnd, log, float, toast, wait, good, menu, about, canAct, calm, blockedMe:whyNow, lockOf, whyText, sideOff, endScreen, tools, bindTools, get BIG(){return BIG}, get team(){return !!TM}, late }); }
DC.drag.init({ get V(){return V}, get S(){return S}, get E(){return E}, get ME(){return ME}, get FOE(){return FOE}, get sel(){return sel}, get phase(){return phase}, calm, $, el, canAct, closed, cardOf:id=>cards[id], shootable:targets, big:w=>E.fixed(V.p[w]), nameOf, pct, concWarn, selOdds, pick, retarget, zoneAt, hurtsUs, commit, closePop, paint, sheet, mute:v=>{ muted=v; }, panels:()=>{ if(TM) DC.duoUI.panels(); }, unhover:()=>desk()&&DK.zoom(null) });
const boot=d=>{ if(d&&d.save) kept=d.save; DC.journeyUI?.boot(d?.journey); DC.journey2UI?.boot(d?.j2); DC.duoUI?.boot(d?.duo); shelve(); menu(); };
if(hot&&hot.ready) hot.ready(boot); else boot(hot&&hot.data);
})();
