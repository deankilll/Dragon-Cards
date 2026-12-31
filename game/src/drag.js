// גרירת קלף מהיד ללוח, באצבע ובעכבר. כאן רק התנועה והציור: הבחירה, הבדיקה והביצוע הם pick, retarget, zoneAt ו-commit של ui.js.
// live = הגרירה עכשיו, wait = לחצו על קלף ועוד לא זזו מספיק. שום דבר כאן לא משנה את הלוח ולא את המקום של היד.
(function(){
const START=10; let K=null, wait=null, live=null, own=false, eat=0;
const inside=f=>{ const o=own; own=true; try{ return f(); } finally { own=o; } };
// חלון פתוח, בועת הסבר או שאלה: בלי גרירה. חלון הצד במחשב (יומן) לא חוסם
// הסבר שמלמד קלף מסוים (data-card) לא חוסם אותו
const shut=id=>K.phase!=='main'||K.closed()||!!K.S?.les||[...document.querySelectorAll('.guide,.unl,.modal:not(.side),.pop,.react,.stepbar')].some(x=>!x.dataset.card||x.dataset.card!==id);
const node=()=>K.$(`.hand .card[data-i="${live.i}"][data-id="${live.id}"]`);
const box=l=>l.reduce((a,b)=>({ l:Math.min(a.l,b.left), t:Math.min(a.t,b.top), r:Math.max(a.r,b.right), b:Math.max(a.b,b.bottom) }),{l:1e9,t:1e9,r:-1e9,b:-1e9});
const has=(r,x,y,m=0)=>x>=r.left-m&&x<=r.right+m&&y>=r.top-m&&y<=r.bottom+m;
// המשבצת שמתחת לאצבע. ברווח שבין משבצות: הקרובה
function cellAt(x,y){ const hit=document.elementsFromPoint(x,y).find(e=>e.matches('.board .cell')); if(hit) return +hit.dataset.p; let b=null, d=10; for(const c of document.querySelectorAll('.board .cell')){ const r=c.getBoundingClientRect(), q=Math.hypot(Math.max(0,r.left-x,x-r.right),Math.max(0,r.top-y,y-r.bottom)); if(q<d){ d=q; b=+c.dataset.p; } } return b; }
// הדמות: מי שעל המשבצת, ואם אין שם מישהו מתאים, מי שהציור שלו מתחת לאצבע (במחשב הדמות גבוהה מהמשבצת שלה)
function unitAt(x,y,p,list,on){ const w=p===null?-1:list.find(i=>on(i,p)&&!K.E.air(K.V.p[i]))??list.find(i=>on(i,p))??-1; if(w>=0) return w; /* מי שמתחת לדרקון שבאוויר קודם לו */ return list.find(i=>{ const f=K.$(`.tok[data-u="${i}"] .fig`); return f&&!K.big(i)&&has(f.getBoundingClientRect(),x,y); })??-1; }
// מה נמצא מתחת לאצבע, לפי סוג הבחירה. מעדכן את הבחירה עצמה, כדי שהלוח יסומן כמו בלחיצה. מחזיר האם אפשר לשחרר כאן
function aim(x,y){ const s=K.sel, p=cellAt(x,y);
  if(s.kind==='self') return p!==null||has(K.$('.board').getBoundingClientRect(),x,y);
  if(s.kind==='target'){ const w=unitAt(x,y,p,K.shootable(s.def),(i,q)=>K.E.on(K.V.p[i],q)); if(w<0) return false; if(w!==K.FOE) inside(()=>K.retarget(w)); return !!K.sel?.ok; }
  if(s.kind==='ally'){ const w=unitAt(x,y,p,s.al,(i,q)=>K.V.p[i].pos===q); if(w<0) return false; if(w!==s.t){ s.t=w; K.paint(); K.panels(); } return true; }
  const t=p===null?undefined:s.kind==='zone'?K.zoneAt(p):p, ok=t!==undefined&&s.spots.has(t), to=ok?t:undefined; if(s.to!==to){ s.to=to; K.paint(); K.panels(); } return ok; }
// ---------- ציור: שכבה אחת מעל הכול, שלא מקבלת נגיעות ----------
function layer(n,r){ const h=K.el('<div class="drag" aria-hidden="true"><svg><path class="u"/><path class="o"/><path class="tip"/></svg><i class="dring"></i><div class="dlab"></div></div>',document.body), c=n.cloneNode(true); c.className=n.className.replace(/\b(sel|new|lift|off|cov|wide|n3|thin|nn)\b/g,''); c.removeAttribute('style'); c.classList.add('ghost'); c.style.cssText=`--w:${r.w}px;--vis:${r.w}px;--ns:${n.style.getPropertyValue('--ns')||'13px'};width:${r.w}px;height:${r.h}px;left:${r.x}px;top:${r.y}px`; h.append(c); return h; }
function draw(){ const { h, r, x, y, hit }=live, s=K.sel, self=s.kind==='self', q=v=>h.querySelector(v), g=q('.ghost'), k=.62, H=innerHeight, W=innerWidth;
  // הקלף הקטן: בלי מטרה הוא הולך עם האצבע, ועם מטרה הוא נשאר ליד המקום שלו ביד
  const gx=self?x:Math.max(r.w*k/2+4,Math.min(W-r.w*k/2-4,r.x+r.w/2)), gy=self?y-r.h*.2:Math.min(r.y+r.h*k/2,H-r.h*k/2-4); g.style.transform=`translate(${gx-r.x-r.w/2}px,${gy-r.y-r.h/2}px) scale(${k})`;
  h.className='drag k-'+(s.kind==='ally'?'aid':s.kind==='target'?'foe':'spot')+(hit?' hit':'');
  // החץ: קשת מהקלף לאצבע
  const a=[gx,gy-r.h*k*.42], d=Math.hypot(x-a[0],y-a[1]), sv=q('svg'); sv.style.display=self||d<24?'none':''; if(!self&&d>=24){ const c=[(a[0]+x)/2+(a[0]-x)*.18,Math.min(a[1],y)+Math.abs(a[1]-y)*.38], t=Math.atan2(y-c[1],x-c[0]), z=22, e=[x-Math.cos(t)*z*.8,y-Math.sin(t)*z*.8], f=n=>n.toFixed(1), p=`M${f(a[0])} ${f(a[1])}Q${f(c[0])} ${f(c[1])} ${f(e[0])} ${f(e[1])}`, tp=o=>`${f(x-Math.cos(t+o)*z)} ${f(y-Math.sin(t+o)*z)}`; q('.u').setAttribute('d',p); q('.o').setAttribute('d',p); q('.tip').setAttribute('d',`M${f(x)} ${f(y)}L${tp(.5)}L${tp(-.5)}Z`); }
  // טבעת סביב מי שייפגע, גדולה מהאצבע, על כל המשבצות שלו
  const w=!hit?-1:s.kind==='target'?K.FOE:s.kind==='ally'?s.t:-1, ring=q('.dring'); ring.hidden=w<0; if(w>=0){ const l=[...document.querySelectorAll('.board .cell')].filter(c=>K.E.on(K.V.p[w],+c.dataset.p)).map(c=>c.getBoundingClientRect()), fg=K.$(`.tok[data-u="${w}"] .fig`); if(fg&&!K.big(w)) l.push(fg.getBoundingClientRect()); const b=box(l), m=5; ring.style.cssText=`left:${b.l-m}px;top:${b.t-m}px;width:${b.r-b.l+m*2}px;height:${b.b-b.t+m*2}px`; }
  // ליד הקלף: על מי, מה הסיכוי, ואזהרת ריכוז
  const L=q('.dlab'), od=hit&&w>=0&&s.kind==='target'?K.selOdds():null, cw=K.concWarn(K.V.p[K.ME],s.def), t=(w>=0?`<b>${K.nameOf(w)}</b>${od?.big?` ${od.big.say||K.pct(od.big.p)}`:''}`:'')+(cw?`<span>${cw}</span>`:''); if(L.innerHTML!==t) L.innerHTML=t; L.hidden=!t; if(t){ const lw=L.offsetWidth, up=self?gy-r.h*k/2-8:Math.min(gy-r.h*k/2,r.y)-6; L.style.left=Math.max(6,Math.min(W-lw-6,gx-lw/2+(self?0:gx<W/2?lw*.6+r.w*k*.3:-lw*.6-r.w*k*.3)))+'px'; L.style.top=Math.max(4,self?up-L.offsetHeight:gy-r.h*k/2)+'px'; } }
const mark=()=>{ const g=K.$('.game'), n=node(); g?.classList.add('dragging'); g?.classList.toggle('dhit',!!live.hit); n?.classList.add('lift'); };
// ---------- מהלך הגרירה ----------
function begin(e){ const n=wait.n, r=n.getBoundingClientRect(), a={k:'c',id:n.dataset.id,i:+n.dataset.i}, w=n.offsetWidth, hh=n.offsetHeight, c={ x:r.left+r.width/2-w/2, y:r.top+r.height/2-hh/2, w, h:hh }; const id=wait.id; wait=null; eat=Infinity; K.unhover();
  live={ id:a.id, i:a.i, pid:id, r:c, x:e.clientX, y:e.clientY, hit:false }; K.mute(true); inside(()=>{ K.closePop(); K.pick(a,n); }); const s=K.sel;
  // אי אפשר לשחק: זז מעט, חוזר, והסיבה הקיימת נפתחת בחלונית הרגילה
  if(!s||!s.ok){ const k=node()||n; live=null; K.mute(false); if(s) K.sheet(); if(!K.calm) k.animate([{translate:'0 0'},{translate:'0 -16px'},{translate:'0 0'}],{duration:220,easing:'ease-out'}); return; }
  if(s.kind==='zone'||s.kind==='go'){ s.to=undefined; } live.h=layer(node()||n,c); move(e); }
function move(e){ if(!K.sel||!K.canAct()||shut(live.id)) return cancel(); live.x=e.clientX; live.y=e.clientY; const h=aim(live.x,live.y); if(!K.sel) return cancel(); if(h!==live.hit||!live.drawn){ live.hit=h; live.drawn=1; K.paint(); K.panels(); } mark(); draw(); }
function clear(){ const l=live; live=null; K.mute(false); K.$('.game')?.classList.remove('dragging','dhit'); document.querySelectorAll('.card.lift').forEach(x=>x.classList.remove('lift')); return l; }
// הקלף חוזר ליד
function cancel(){ if(!live) return; const n=node(), l=clear(); inside(()=>K.closePop()); if(!l.h) return; const g=l.h.querySelector('.ghost'); l.h.querySelectorAll(':scope>:not(.ghost)').forEach(x=>x.remove()); if(K.calm||!n){ l.h.remove(); return; } n.classList.add('lift'); g.classList.add('home'); g.style.transform='none'; setTimeout(()=>{ l.h.remove(); n.classList.remove('lift'); },170); }
function drop(e){ move(e); if(!live) return; if(!live.hit) return cancel(); const s=K.sel, spot=s.spots.get(s.to), l=clear(); l.h.remove();
  // שטח שפוגע גם בי או בחבר, ומשבצת מסוכנת: הבחירה נשארת פתוחה, עם האזהרה והאישור של היום
  if(s.kind==='zone'?K.hurtsUs(s):s.kind==='go'&&(spot.oa||spot.z.length)){ if(s.kind==='zone') s.tap=cellAt(l.x,l.y); K.paint(); return K.sheet(); }
  K.commit(); }
const now=()=>performance.now();
function bind(){ document.addEventListener('pointerdown',e=>{ if(live||wait){ if(live) cancel(); wait=null; return; } eat=0; if(!e.isPrimary||e.button) return; const n=e.target.closest?.('.hand .in:not(.see) .card[data-i]'); if(!n||shut(n.dataset.id)||K.cardOf(n.dataset.id).react) return; wait={ n, id:e.pointerId, x:e.clientX, y:e.clientY }; },true);
  document.addEventListener('pointermove',e=>{ if(wait&&e.pointerId===wait.id){ if(e.pointerType==='mouse'&&!(e.buttons&1)) wait=null; else if(wait.y-e.clientY>=START){ if(shut(wait.n.dataset.id)||!wait.n.isConnected) wait=null; else begin(e); } return; } if(!live||e.pointerId!==live.pid) return; if(e.pointerType==='mouse'&&(e.buttons&2||!(e.buttons&1))) return cancel(); move(e); },true);
  document.addEventListener('pointerup',e=>{ wait=null; if(eat===Infinity) eat=now(); if(live&&e.pointerId===live.pid) drop(e); },true);
  document.addEventListener('pointercancel',e=>{ wait=null; eat=0; if(live) cancel(); },true);
  // הלחיצה שהדפדפן שולח בסוף גרירה בעכבר היא לא לחיצה
  document.addEventListener('click',e=>{ if(!e.isTrusted||!eat) return; const drop=now()-eat<80; if(eat!==Infinity) eat=0; if(drop){ e.stopPropagation(); e.preventDefault(); } },true);
  addEventListener('resize',()=>{ wait=null; cancel(); }); addEventListener('blur',()=>{ wait=null; cancel(); }); document.addEventListener('visibilitychange',()=>{ if(document.hidden){ wait=null; cancel(); } }); }
// cut = הבחירה נסגרה מבחוץ (Escape, חלון, סוף תור): הקלף חוזר
DC.drag={ init:k=>{ K=k; bind(); }, cut:()=>{ if(live&&!own) cancel(); }, get on(){ return !!live; } };
})();
