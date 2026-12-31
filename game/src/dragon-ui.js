// Cinderwing על המסך: הדרקון עצמו (שכבה אחת בתוך הלוח, מתחת לדמויות), הקן שמאחוריו, ה-HP על המסגרת בטלפון, הכננות, והמעברים בין השלבים.
// draw() נקרא בכל ציור של הלוח (journey2-ui.js) ומציב לפי המצב ב-V. הציורים ב-dragon-art.js, הכללים במנוע. בכל קרב אחר שום דבר כאן לא רץ
(function(){
let K=null, stage=null, busy=null, base=null, runs=[]; const A=()=>DC.dragonArt, $=(q,b=document)=>b.querySelector(q), $$=(q,b=document)=>[...b.querySelectorAll(q)], big=()=>innerWidth>=900;
const game=()=>$('.game.cw'), who=()=>K?.V&&game()?K.V.p.findIndex(P=>K.classOf(P.cls)?.body):-1, cellsOf=w=>K.classOf(K.V.p[w].cls).body;
// stage = לוח הקרב שבו רצה עכשיו כניסה. קרב אחר שנפתח בינתיים לא מושפע ממנה
const entering=()=>!!stage&&stage===game();
const unit=()=>big()?Math.min(innerWidth/1440,innerHeight/900):1, still=e=>{ const r=e.getBoundingClientRect(), t=getComputedStyle($('.board')).translate, [x,y=0]=!t||t==='none'?[0]:t.split(' ').map(parseFloat); return new DOMRect(r.left-x,r.top-y,r.width,r.height); }, rect=p=>still($(`.cell[data-p="${p}"]`));
// still = המקום של הלוח בלי התזוזה הרגעית שלו (רעידה, או הירידה שלו בכניסה במחשב), אז מדידה באמצע רעידה לא מזיזה את הדרקון
// המקום: rim = הקצה העליון של הלוח, y = תחתית השורה העליונה, ביחידות של הציור
const spotOf=w=>{ const u=unit(), c=rect(cellsOf(w)[1]); return { u, wd:innerWidth/2/u, rim:c.top/u, y:c.bottom/u }; };
const poseOf=P=>P.hp<=0?'down':['','sit','dive','lean'][P.ph]||'sit';
// הצל והבזק הפגיעה הם צללית של אותו ציור, בלי filter: ‏.shw בתוך ה-SVG, ו-.zap שכבה שרק ה-opacity שלה משתנה
const layer=(cls,svg)=>{ const d=document.createElement('div'), i=svg.indexOf('>')+1, flat=A().FLAT(svg.slice(i,-6)); d.className='drg3 '+cls; d.innerHTML=`<div class="in">${svg.slice(0,i)}<g class="shw" color="#000" opacity=".4" transform="translate(0 6)">${flat}</g>${svg.slice(i)}${/main/.test(cls)?`<div class="zap">${svg.slice(0,i)}${flat}</svg></div>`:''}</div>`; return d; };
// מציב שכבה כך שהנקודה (0,0) שלה באמצע הלוח ובקצה המסך
const put=(d,front)=>{ const b=$('.board'), g=game(), B=still(b), c=rect(2), x=c.left+c.width/2; if(front){ b.insertBefore(d,$('.ray',b)); d.style.cssText=`left:${x-B.left}px;top:${-B.top}px;width:${innerWidth}px`; } else { $('.lair3').after(d); d.style.cssText=`left:${x}px;top:0;width:${innerWidth}px`; } return d; };
const drawn=(pose,s)=>pose==='dive'?A().DIVE(s.wd,s.y):pose==='lean'||pose==='down'?A().LEAN(s.wd,s.y):A().SIT(s.wd,s.y);
const art=()=>$('.board>.drg3.main');
// הישן יורד רק אחרי שהחדש כבר צויר על המסך
const off=e=>{ if(!e) return; e.classList.remove('main'); e.classList.add('gone'); requestAnimationFrame(()=>requestAnimationFrame(()=>e.remove())); };
// הציור נבנה מחדש רק כשהתנוחה מתחלפת או כשהמסך באמת משנה גודל: רוחב אחר, או שהשורה העליונה זזה ביותר מ-SLACK פיקסלים. שינוי קטן יותר (שורת הכתובת של Safari) רק מזיז את אותו ציור
const SLACK=20;
// המשבצות שהראש והכפות שלו מגיעים אליהן. מי שעומד בהן מקבל קו מתאר (‎.rim), כי הצבעים נבלעים בציור
const UNDER=[1,2,3,6,7,8];
function draw(){ const w=who(); if(w<0) return; const g=game(), P=K.V.p[w], s=spotOf(w), px=s.y*s.u, held=entering()||busy===g;
  if(base?.g!==g||!held&&(base.w!==innerWidth||Math.abs(base.px-px)>SLACK)){ base={ g, w:innerWidth, px, k:(base?.k||0)+1 }; const old=$('.lair3'), d=document.createElement('div'); d.className='lair3'; d.innerHTML=A().LAIR(Math.round(innerWidth/s.u),Math.round(innerHeight/s.u),s.rim); g.prepend(d); if(old){ old.classList.add('gone'); requestAnimationFrame(()=>requestAnimationFrame(()=>old.remove())); } }
  g.classList.toggle('pre',entering()); frame(w,P); cranks(); K.V.p.forEach((Q,i)=>$(`.tok[data-u="${i}"]`)?.classList.toggle('rim',i!==w&&UNDER.includes(Q.pos))); if(held) return;
  const pose=poseOf(P), key=base.k+pose; let d=art(); if(pose==='down'&&d) return;
  if(d?.dataset.k!==key){ const old=d; d=put(layer('main p-'+pose,drawn(pose,s)),1); d.dataset.k=key; d.dataset.y=px; $('.in',d).style.transformOrigin=`50% ${px}px`; off(old); }
  if(!$('.sheet')||!d.style.top){ /* חלונית פתוחה מקצרת את הלוח לרגע, והוא נשאר במקומו */ const B=still($('.board')), c=rect(2), top=(px-d.dataset.y-B.top).toFixed(1)+'px', left=(c.left+c.width/2-B.left).toFixed(1)+'px'; if(d.style.top!==top) d.style.top=top; if(d.style.left!==left) d.style.left=left; } d.classList.toggle('opn',K.V.zones.some(z=>z.src===w));
  const lit=P.st.some(x=>x.id==='glow'); d.classList.toggle('glo',lit); const up=pose==='dive'; $$('.cell').forEach(c=>{ const on=!up&&pose!=='down'&&cellsOf(w).includes(+c.dataset.p); c.classList.toggle('his',on); c.classList.toggle('lit',on&&lit); });
  let h=$('.board>.shd'); if(!up) return h?.remove(); if(!h){ h=document.createElement('span'); h.className='shd'; $('.board').insertBefore(h,d); } const B=still($('.board')), a=rect(6), z=rect(8); h.style.cssText=`left:${a.left-B.left-a.width*.35}px;top:${a.top-B.top}px;width:${z.right-a.left+a.width*.7}px;height:${a.height}px`; }
// ה-HP שלו: בטלפון על המסגרת העליונה, ובמחשב באריח שלו. אף פעם לא גם על הלוח
const SH='<svg viewBox="0 0 28 32" aria-hidden="true"><path d="M14 1.200c3.600 2.500 7.600 3.500 12.600 3.600v10c0 8-5 12.900-12.600 16C6.400 27.700 1.400 22.800 1.400 14.800v-10C6.400 4.700 10.400 3.700 14 1.200z"/></svg>';
// במחשב: שלושה גיבורים. הפעיל בפינה שלו (Rogue משמאל, האחרים מימין), והשניים האחרים זה מעל זה בצד השני. מחזיר את הצד של הפעיל, או 0 בקרב אחר
function sides(BIG){ if(who()<0) return 0; const s=BIG===1?2:1, rest=K.V.p.map((P,w)=>w).filter(w=>K.ours(w)&&w!==BIG), set=(w,r)=>{ const t=$(`.tile[data-u="${w}"]`); if(t) t.dataset.row=r; }; set(BIG,s); rest.forEach((w,i)=>set(w,i?(s===1?5:3):3-s)); return s; }
function frame(w,P){ $$('.strip .tile').forEach(t=>t.classList.toggle('mee',+t.dataset.u===K.ME)); let b=$('.strip>.bhp'); const t=$('.strip .tools'); if(!t) return; if(!b){ b=K.el(`<button class="bhp"><span class="bar"><i></i><b dir="ltr"></b><span class="acb">${SH}<em></em></span></span></button>`); b.onclick=()=>DC.duoUI.card(w); t.before(b); }
  const hp=Math.max(0,P.hp), v=`${hp}/${P.max}`, n=$('b',b), was=n.textContent, low=P.st.some(x=>x.id==='glow'); n.textContent=v; $('i',b).style.width=hp/P.max*100+'%'; $('em',b).textContent=K.E.AC(P); b.setAttribute('aria-label',`${K.nameOf(w)}, ${v} HP, AC ${K.E.AC(P)}`); b.classList.toggle('soft',low); $(`.tile[data-u="${w}"]`)?.classList.toggle('soft',low);
  if(was&&was!==v){ const r=$('.bar',b); r.classList.remove('hop'); void r.offsetWidth; r.classList.add('hop'); } }
// כננות: פתוחה למשיכה, או כבר משוכה (סימן ירוק, והידית למטה). כננת שנשרפה: המשבצת ריקה, בלי סימן
function cranks(){ const V=K.V, free=K.E.winches(V); for(const p of V.winch||[]){ const c=$(`.cell[data-p="${p}"]`); if(!c) continue; if(!V.pillars.includes(p)){ c.classList.remove('wd','wo'); $('.wk',c)?.remove(); continue; } const on=V.pulled.includes(p); c.classList.toggle('wd',on); c.classList.toggle('wo',free.includes(p)); if(on&&!$('.wk',c)) c.append(K.el('<b class="wk">✓</b>')); } }
// ---------- תנועה ----------
// כל תנועה קצרה, ונגיעה מקצרת אותה (K.wait). במצב רגוע רק הופעה והיעלמות
const calm=()=>K.calm, T=ms=>ms*Math.max(.02,DC.speed);
// תנועה חדשה מבטלת את הקודמת על אותו אלמנט. free = בסוף האלמנט חוזר להיות בלי תנועה
const live=new WeakMap(), go=(e,fr,ms,{ free, ...o }={})=>{ live.get(e)?.cancel(); const a=e.animate(calm()?[{opacity:fr[0].opacity??1},{opacity:fr.at(-1).opacity??1}]:fr,{ duration:Math.max(1,T(calm()?Math.min(ms,200):ms)), easing:'cubic-bezier(.3,.7,.3,1)', fill:'both', ...o }); live.set(e,a); if(free) a.onfinish=()=>{ if(live.get(e)===a) a.cancel(); }; runs.push(a); return a; };
const rest=async ms=>{ await K.wait(ms); for(const a of runs.splice(0)) try{ a.finish(); }catch(e){} };
const quake=n=>{ const b=$('.board'); if(calm()||!b) return; b.jolt?.cancel(); b.jolt=b.animate([{translate:'0 0'},{translate:`${n}px ${n*.7}px`},{translate:`${-n}px ${-n*.4}px`},{translate:`${n*.5}px 0`},{translate:'0 0'}],{ duration:Math.max(1,T(340)) }); }; // jolt = הרעידה האחרונה של הלוח, גם זו של fx.js
// הכניסה: כפות על שפת הלוח, הראש עולה ומציץ, ואז הוא נכנס ומתיישב. alive = אותו קרב עדיין על המסך
async function enter(alive){ const w=who(); if(w<0) return; const mine=stage=game(); art()?.remove(); $$('.cell.his').forEach(c=>c.classList.remove('his','lit')); const B=$('.board'), low=big()?84*unit():0; B.style.translate=`0 ${low}px`; draw(); const s=spotOf(w), h=innerHeight, bk=put(layer('back',A().PEEK.back(s.wd,s.rim+low/s.u)),0), ft=put(layer('feet',A().PEEK.feet(s.wd,s.rim)),1), hd=put(layer('face',A().PEEK.head(s.wd,s.rim)),1), all=[bk,ft,hd]; hd.style.opacity=0;
  const over=async f=>{ if(!alive()) throw 0; await f(); if(!alive()) throw 0; };
  try{ go(bk,[{translate:`0 ${h*.3}px`,opacity:0},{translate:'0 0',opacity:1}],520); go(ft,[{translate:'0 -40px',opacity:0},{translate:'0 6px',opacity:1,offset:.7},{translate:'0 0',opacity:1}],320); DC.cues.tell('thud',{ big:1 },K.view); await over(()=>rest(420));
    // עד שהוא מעל השפה רואים רק את מה שמעליה
    const cut=`inset(-50vh 0 calc(100% - ${s.rim*s.u}px) 0)`; hd.style.height=h+'px'; hd.style.clipPath=cut; go(hd,[{translate:`0 ${150*s.u}px`,opacity:1},{translate:'0 0',opacity:1}],420); await over(()=>rest(420)); hd.style.clipPath='none'; hd.style.opacity=1;
    go(hd,[{translate:`0 ${-14*s.u}px`,opacity:1},{translate:'0 0',opacity:1}],260); await over(()=>rest(760));
    // במחשב הלוח ירד קצת כדי לפנות מקום לראש, ועכשיו הוא חוזר
    B.style.translate=''; stage=null; draw(); const d=art(); stage=mine; if(low&&!calm()) B.jolt=B.animate([{translate:`0 ${low}px`},{translate:'0 0'}],{ duration:Math.max(1,T(460)), easing:'cubic-bezier(.3,.7,.3,1)' }); go(d,[{translate:`0 ${-s.y*.9*s.u}px`,opacity:0},{translate:`0 ${8*s.u}px`,opacity:1,offset:.75},{translate:'0 0',opacity:1}],460,{ free:1 }); for(const x of all) go(x,[{opacity:1},{opacity:0}],240); setTimeout(()=>alive()&&quake(4),T(low?470:330)); DC.cues.tell('topple',{ cells:0, fill:[], p:2 },K.view); await over(()=>rest(500));
  }catch(e){ if(e) throw e; } finally { B.style.translate=''; for(const x of all) x.remove(); if(stage===mine){ runs=[]; stage=null; } } if(alive()) K.render(); }
// מעבר לשלב ph. ממריא: עולה מחוץ למסך וחוזר בצלילה. נפילה: מתרסק על המשבצות שלו
async function shift(ph){ const w=who(); if(w<0) return; const old=art(), g=game(), s=spotOf(w), up=s.y*s.u; if(!old){ K.render(); return; }
  // busy = באמצע המעבר. ציור של הלוח בזמן הזה לא נוגע בדרקון
  const fresh=()=>{ busy=null; K.render(); busy=g; const d=art(); return d!==old&&d; }; busy=g;
  try{ if(ph===2){ go(old,[{translate:'0 0',opacity:1},{translate:`0 ${10*s.u}px`,opacity:1,offset:.25},{translate:`0 ${-up*1.25}px`,opacity:0}],520,{ easing:'ease-in' }); DC.cues.tell('fly',{ w, to:2, kind:'thunder', miss:1 },K.view); await rest(520); const d=fresh(); if(d){ go(d,[{translate:`0 ${-up}px`,opacity:0},{translate:`0 ${8*s.u}px`,opacity:1,offset:.75},{translate:'0 0',opacity:1}],420,{ free:1 }); await rest(460); } return; }
    go(old,[{translate:'0 0',opacity:1},{translate:`0 ${-26*s.u}px`,opacity:1,offset:.45},{translate:`0 ${20*s.u}px`,opacity:1}],420,{ easing:'ease-in' }); await rest(420); const d=fresh(); if(d) go(d,[{translate:`0 ${20*s.u}px`,opacity:1},{translate:`0 ${-8*s.u}px`,opacity:1,offset:.5},{translate:'0 0',opacity:1}],320,{ free:1 }); quake(9); DC.cues.tell('topple',{ cells:cellsOf(w).reduce((m,p)=>m|1<<p,0), fill:[], p:2 },K.view); await rest(480); }
  finally{ if(busy===g) busy=null; } }
// נפל בפעם האחרונה: שוקע ומתכהה
function sink(){ const d=art(); if(!d) return false; const o={ duration:Math.max(1,T(820)), easing:'ease-in', fill:'forwards' }, i=$('.in',d); d.classList.remove('hurt','act'); d.classList.add('dead'); if(calm()) i.animate([{opacity:1},{opacity:.4}],o); else { i.animate([{translate:'0 0',rotate:'0deg'},{translate:'0 -8px',rotate:'-1deg',offset:.3},{translate:'0 26px',rotate:'3deg'}],o); $('.zap',d).animate([{opacity:0},{opacity:.62}],o); } return true; }
const pulse=(w,c,lvl)=>{ const d=w===who()&&art(); if(!d||d.classList.contains('dead')) return; clearTimeout(d.off); d.classList.remove('hurt','act'); void d.offsetWidth; d.dataset.hit=lvl||''; d.classList.add(c); d.off=setTimeout(()=>d.classList.remove(c),420); };
DC.dragonUI={ init:k=>{ K=k; }, draw, sides, enter, shift, sink, pulse, tok:w=>w===who()?art():null, get stage(){ return entering()?'enter':null; } };
})();
