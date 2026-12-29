// Cinderwing על המסך: הדרקון עצמו (שכבה אחת בתוך הלוח, מתחת לדמויות), הקן שמאחוריו, ה-HP על המסגרת בטלפון, הכננות, והמעברים בין השלבים.
// draw() נקרא בכל ציור של הלוח (journey2-ui.js) ומציב לפי המצב ב-V. הציורים ב-dragon-art.js, הכללים במנוע. בכל קרב אחר שום דבר כאן לא רץ
(function(){
let K=null, stage=null, runs=[]; const A=()=>DC.dragonArt, $=(q,b=document)=>b.querySelector(q), $$=(q,b=document)=>[...b.querySelectorAll(q)], big=()=>innerWidth>=900;
const game=()=>$('.game.cw'), who=()=>K?.V&&game()?K.V.p.findIndex(P=>K.classOf(P.cls)?.body):-1, cellsOf=w=>K.classOf(K.V.p[w].cls).body;
// stage = לוח הקרב שבו רצה עכשיו כניסה. קרב אחר שנפתח בינתיים לא מושפע ממנה
const entering=()=>!!stage&&stage===game();
const unit=()=>big()?Math.min(innerWidth/1440,innerHeight/900):1, rect=p=>$(`.cell[data-p="${p}"]`).getBoundingClientRect();
// המקום: rim = הקצה העליון של הלוח, y = תחתית השורה העליונה, ביחידות של הציור
const spotOf=w=>{ const u=unit(), c=rect(cellsOf(w)[1]); return { u, wd:innerWidth/2/u, rim:c.top/u, y:c.bottom/u }; };
const poseOf=P=>P.hp<=0?'down':['','sit','dive','lean'][P.ph]||'sit';
const layer=(cls,svg)=>{ const d=document.createElement('div'); d.className='drg3 '+cls; d.innerHTML=`<div class="in">${svg}</div>`; return d; };
// מציב שכבה כך שהנקודה (0,0) שלה באמצע הלוח ובקצה המסך
const put=(d,front)=>{ const b=$('.board'), g=game(), B=b.getBoundingClientRect(), c=rect(2), x=c.left+c.width/2; if(front){ b.insertBefore(d,$('.ray',b)); d.style.cssText=`left:${x-B.left}px;top:${-B.top}px;width:${innerWidth}px`; } else { $('.lair3').after(d); d.style.cssText=`left:${x}px;top:0;width:${innerWidth}px`; } return d; };
const drawn=(pose,s,open)=>pose==='dive'?A().DIVE(s.wd,s.y):pose==='lean'||pose==='down'?A().LEAN(s.wd,s.y):A().SIT(s.wd,s.y,open);
const art=()=>$('.board>.drg3.main');
function draw(){ const w=who(); if(w<0) return; const g=game(), P=K.V.p[w], s=spotOf(w), size=[innerWidth,innerHeight,s.y.toFixed(1)].join();
  if($('.lair3')?.dataset.k!==size){ $('.lair3')?.remove(); const d=document.createElement('div'); d.className='lair3'; d.dataset.k=size; d.innerHTML=A().LAIR(Math.round(innerWidth/s.u),Math.round(innerHeight/s.u),s.rim); g.prepend(d); }
  g.classList.toggle('pre',entering()); frame(w,P); cranks(); if(entering()) return;
  const pose=poseOf(P), open=K.V.zones.some(z=>z.src===w), key=[size,pose,pose==='sit'&&open].join(); let d=art(); if(pose==='down'&&d) return;
  if(d?.dataset.k!==key){ d?.remove(); d=put(layer('main p-'+pose,drawn(pose,s,open)),1); d.dataset.k=key; $('.in',d).style.transformOrigin=`50% ${s.y*s.u}px`; }
  d.classList.toggle('glo',P.st.some(x=>x.id==='glow')); const up=pose==='dive'; $$('.cell').forEach(c=>c.classList.toggle('his',!up&&pose!=='down'&&cellsOf(w).includes(+c.dataset.p)));
  let h=$('.board>.shd'); if(!up) return h?.remove(); if(!h){ h=document.createElement('span'); h.className='shd'; $('.board').insertBefore(h,d); } const B=$('.board').getBoundingClientRect(), a=rect(6), z=rect(8); h.style.cssText=`left:${a.left-B.left-a.width*.35}px;top:${a.top-B.top}px;width:${z.right-a.left+a.width*.7}px;height:${a.height}px`; }
// ה-HP שלו: בטלפון על המסגרת העליונה, ובמחשב באריח שלו. אף פעם לא גם על הלוח
const SH='<svg viewBox="0 0 28 32" aria-hidden="true"><path d="M14 1.200c3.600 2.500 7.600 3.500 12.600 3.600v10c0 8-5 12.900-12.600 16C6.400 27.700 1.400 22.800 1.400 14.800v-10C6.400 4.700 10.400 3.700 14 1.200z"/></svg>';
// במחשב: שלושה גיבורים. הפעיל בפינה שלו (Rogue משמאל, האחרים מימין), והשניים האחרים זה מעל זה בצד השני. מחזיר את הצד של הפעיל, או 0 בקרב אחר
function sides(BIG){ if(who()<0) return 0; const s=BIG===1?2:1, rest=K.V.p.map((P,w)=>w).filter(w=>K.ours(w)&&w!==BIG), set=(w,r)=>{ const t=$(`.tile[data-u="${w}"]`); if(t) t.dataset.row=r; }; set(BIG,s); rest.forEach((w,i)=>set(w,i?(s===1?5:3):3-s)); return s; }
function frame(w,P){ $$('.strip .tile').forEach(t=>t.classList.toggle('mee',+t.dataset.u===K.ME)); let b=$('.strip>.bhp'); const t=$('.strip .tools'); if(!t) return; if(!b){ b=K.el(`<button class="bhp"><span class="bar"><i></i><b dir="ltr"></b><span class="acb">${SH}<em></em></span></span></button>`); b.onclick=()=>DC.duoUI.card(w); t.before(b); }
  const hp=Math.max(0,P.hp), v=`${hp}/${P.max}`, n=$('b',b), was=n.textContent, low=P.st.some(x=>x.id==='glow'); n.textContent=v; $('i',b).style.width=hp/P.max*100+'%'; $('em',b).textContent=K.E.AC(P); b.setAttribute('aria-label',`${K.nameOf(w)}, ${v} HP, AC ${K.E.AC(P)}`); b.classList.toggle('soft',low); $(`.tile[data-u="${w}"]`)?.classList.toggle('soft',low);
  if(was&&was!==v){ const r=$('.bar',b); r.classList.remove('hop'); void r.offsetWidth; r.classList.add('hop'); } }
// כננות: פתוחה למשיכה, או כבר משוכה (סימן ירוק, והידית למטה)
function cranks(){ const V=K.V, free=K.E.winches(V); for(const p of V.winch||[]){ const c=$(`.cell[data-p="${p}"]`), on=V.pulled.includes(p); if(!c) continue; c.classList.toggle('wd',on); c.classList.toggle('wo',free.includes(p)); if(on&&!$('.wk',c)) c.append(K.el('<b class="wk">✓</b>')); } }
// ---------- תנועה ----------
// כל תנועה קצרה, ונגיעה מקצרת אותה (K.wait). במצב רגוע רק הופעה והיעלמות
const calm=()=>K.calm, T=ms=>ms*Math.max(.02,DC.speed);
const go=(e,fr,ms,o={})=>{ const a=e.animate(calm()?[{opacity:fr[0].opacity??1},{opacity:fr.at(-1).opacity??1}]:fr,{ duration:Math.max(1,T(calm()?Math.min(ms,200):ms)), easing:'cubic-bezier(.3,.7,.3,1)', fill:'both', ...o }); runs.push(a); return a; };
const rest=async ms=>{ await K.wait(ms); for(const a of runs.splice(0)) try{ a.finish(); }catch(e){} };
const quake=n=>{ if(!calm()) $('.board')?.animate([{translate:'0 0'},{translate:`${n}px ${n*.7}px`},{translate:`${-n}px ${-n*.4}px`},{translate:`${n*.5}px 0`},{translate:'0 0'}],{ duration:Math.max(1,T(340)) }); };
// הכניסה: כפות על שפת הלוח, הראש עולה ומציץ, ואז הוא נכנס ומתיישב. alive = אותו קרב עדיין על המסך
async function enter(alive){ const w=who(); if(w<0) return; const mine=stage=game(); art()?.remove(); $$('.cell.his').forEach(c=>c.classList.remove('his')); const B=$('.board'), low=big()?84*unit():0; B.style.translate=`0 ${low}px`; draw(); const s=spotOf(w), h=innerHeight, bk=put(layer('back',A().PEEK.back(s.wd,s.rim)),0), ft=put(layer('feet',A().PEEK.feet(s.wd,s.rim)),1), hd=put(layer('face',A().PEEK.head(s.wd,s.rim)),1), all=[bk,ft,hd]; hd.style.opacity=0;
  const over=async f=>{ if(!alive()) throw 0; await f(); if(!alive()) throw 0; };
  try{ go(bk,[{translate:`0 ${h*.3}px`,opacity:0},{translate:'0 0',opacity:1}],520); go(ft,[{translate:'0 -40px',opacity:0},{translate:'0 6px',opacity:1,offset:.7},{translate:'0 0',opacity:1}],320); DC.cues.tell('thud',{ big:1 },K.view); await over(()=>rest(420));
    // עד שהוא מעל השפה רואים רק את מה שמעליה
    const cut=`inset(-50vh 0 calc(100% - ${s.rim*s.u}px) 0)`; hd.style.height=h+'px'; hd.style.clipPath=cut; go(hd,[{translate:`0 ${150*s.u}px`,opacity:1},{translate:'0 0',opacity:1}],420); await over(()=>rest(420)); hd.style.clipPath='none'; hd.style.opacity=1;
    go(hd,[{translate:`0 ${-14*s.u}px`,opacity:1},{translate:'0 0',opacity:1}],260); await over(()=>rest(760));
    // במחשב הלוח ירד קצת כדי לפנות מקום לראש, ועכשיו הוא חוזר
    B.style.translate=''; stage=null; draw(); const d=art(); stage=mine; if(low&&!calm()) B.animate([{translate:`0 ${low}px`},{translate:'0 0'}],{ duration:Math.max(1,T(460)), easing:'cubic-bezier(.3,.7,.3,1)' }); go(d,[{translate:`0 ${-s.y*.9*s.u}px`,opacity:0},{translate:`0 ${8*s.u}px`,opacity:1,offset:.75},{translate:'0 0',opacity:1}],460); for(const x of all) go(x,[{opacity:1},{opacity:0}],240); setTimeout(()=>alive()&&quake(4),T(330)); DC.cues.tell('topple',{ cells:0, fill:[], p:2 },K.view); await over(()=>rest(500));
  }catch(e){ if(e) throw e; } finally { B.style.translate=''; for(const x of all) x.remove(); if(stage===mine){ runs=[]; stage=null; } } if(alive()) K.render(); }
// מעבר לשלב ph. ממריא: עולה מחוץ למסך וחוזר בצלילה. נפילה: מתרסק על המשבצות שלו
async function shift(ph){ const w=who(); if(w<0) return; const old=art(), s=spotOf(w), up=s.y*s.u; if(!old){ K.render(); return; }
  if(ph===2){ go(old,[{translate:'0 0',opacity:1},{translate:`0 ${10*s.u}px`,opacity:1,offset:.25},{translate:`0 ${-up*1.25}px`,opacity:0}],520,{ easing:'ease-in' }); DC.cues.tell('fly',{ w, to:2, kind:'thunder', miss:1 },K.view); await rest(520); K.render(); const d=art(); if(d&&d!==old){ go(d,[{translate:`0 ${-up}px`,opacity:0},{translate:`0 ${8*s.u}px`,opacity:1,offset:.75},{translate:'0 0',opacity:1}],420); await rest(460); } return; }
  go(old,[{translate:'0 0',opacity:1},{translate:`0 ${-26*s.u}px`,opacity:1,offset:.45},{translate:`0 ${20*s.u}px`,opacity:1}],420,{ easing:'ease-in' }); await rest(420); K.render(); const d=art(); if(d&&d!==old) go(d,[{translate:`0 ${-24*s.u}px`,opacity:1},{translate:`0 ${10*s.u}px`,opacity:1,offset:.4},{translate:'0 0',opacity:1}],320); quake(9); DC.cues.tell('topple',{ cells:cellsOf(w).reduce((m,p)=>m|1<<p,0), fill:[], p:2 },K.view); await rest(480); }
// נפל בפעם האחרונה: שוקע ומתכהה
function sink(){ const d=art(); if(d) $('.in',d).animate(calm()?[{opacity:1},{opacity:.4}]:[{translate:'0 0',rotate:'0deg',filter:'none'},{translate:'0 -8px',rotate:'-1deg',offset:.3},{translate:'0 26px',rotate:'3deg',filter:'grayscale(.7) brightness(.55)'}],{ duration:Math.max(1,T(820)), easing:'ease-in', fill:'forwards' }); return !!d; }
const pulse=(w,c,lvl)=>{ const d=w===who()&&art(); if(!d) return; d.classList.remove(c); void d.offsetWidth; d.dataset.hit=lvl||''; d.classList.add(c); setTimeout(()=>d.classList.remove(c),420); };
DC.dragonUI={ init:k=>{ K=k; }, draw, sides, enter, shift, sink, pulse, tok:w=>w===who()?art():null, get stage(){ return entering()?'enter':null; } };
})();
