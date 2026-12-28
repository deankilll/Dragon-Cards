// המסך של המחשב (900px ומעלה), בכל המצבים: שולחן עץ ולוח אבן בהטיה קלה. כאן רק מה ששונה מהטלפון, וכל הסידור ב-desk.css.
// הכול ביחידה אחת, --z: פיקסל אחד במסך של 1440x900. ה-HTML הוא אותו HTML של הטלפון, אז אפשר לשנות גודל חלון באמצע קרב.
(function(){
const T=DC.str, icon=DC.icon; let K=null;
// ---------- הלוח המוטה ----------
// רק המשבצות (.floor) מוטות. הדמויות, המדים והתגיות עומדים מעליהן, במקום שמחושב כאן. אותם מספרים כמו ב-CSS של .board ו-.floor
// size קובע את המידות לפי הלוח (5x6 ב-2 נגד 2, 4x5 בשאר) ולפי גובה הקלף, ומעביר אותן ל-CSS: ‎--gw רוחב, ‎--gh גובה, ‎--gf אורך הלוח לפני ההטיה, ‎--cw רוחב קלף
const PAD=7, GAP=4, PER=1900, DEG=15*Math.PI/180, SIN=Math.sin(DEG), COS=Math.cos(DEG), LIFT=.6; let COL=5, ROW=6, BW=812, BH=718, FH=778, OY=BH*LIFT, CW=0, CH=0, CARD=106, WIDE=816, SIDE=296;
// בקרב בוס הלוח מתחיל נמוך יותר, כדי שהראש של הבוס ייכנס מעל השורה העליונה בלי להקטין אותו
const HEAD=50;
const unit=()=>Math.min(innerWidth/1440,innerHeight/900);
// הקצה העליון של הלוח נשאר באותו מקום (2.8 מעל המסגרת) בכל גובה
const long=h=>PER*(h+2.8)/(PER*COS-((1-LIFT)*h+2.8)*SIN);
function size(){ const g=K.$('.game'), z=unit(), W=K.E.W, H=K.E.H; COL=W; ROW=H; SIDE=K.team?296:330; BW=K.team?812:700;
  // הקלף לא קטן מ-0.16.4: ב-1 נגד 1 ובמסע לפחות 124 פיקסלים (104 בחלון נמוך). הלוח מתקצר מעט כדי שהיד לא תכסה את השורה התחתונה
  CARD=K.team?106:Math.max(106,(innerHeight<=760?104:124)/z); const bt=g.classList.contains('bossf')?HEAD:0; // שורת ה-Cantrips מעל היד: מקום קבוע לאורך כל הקרב, אם למישהו מהצוות שלי יש כאלה (גם למי שעוד לא נכנס)
  const can=[...K.V.p.filter((P,w)=>K.ours(w)),...(K.S?.join||[]).flatMap(j=>j.units).filter(u=>!K.classOf(u.cls).monster)].some(P=>K.classOf(P.cls).actions.some(a=>a.cantrip)); BH=(K.team?718:Math.min(718,innerHeight/z-CARD/.7-31))-bt-(can?Math.max(44,44/z)+20:0); FH=long(BH); OY=BH*LIFT; CW=(BW-2*PAD-(W-1)*GAP)/W; CH=(FH-2*PAD-(H-1)*GAP)/H;
  const rim=Math.max(18,innerWidth/z/2-800); WIDE=K.team?816:Math.min(940,innerWidth/z-2*(rim+SIDE)-8); for(const [k,v] of Object.entries({bt,gw:BW,gh:BH,gf:FH,cw:CARD,hw:WIDE})) g.style.setProperty('--'+k,v.toFixed(2)); }
// נקודה במשבצת p, באחוזים מהלוח. fx, fy = איפה בתוך המשבצת, מ-0 עד 1
function at(p,fx=.5,fy=.5){ const X=PAD+p%COL*(CW+GAP)+fx*CW-BW/2, d=FH-(PAD+(p/COL|0)*(CH+GAP)+fy*CH), s=PER/(PER+d*SIN); return { x:(BW/2+X*s)/BW*100, y:(BH-OY-(d*COS-OY)*s)/BH*100 }; }
const box=p=>({ t:at(p,.5,0).y, b:at(p,.5,1).y, x:at(p,.5,.93).x, l:at(p,0,.5).x, r:at(p,1,.2).x });
// ---------- היד ----------
// step = המרחק בין קלפים. עד 7 קלפים כל השמות נקראים בחלק שלא מכוסה
const stepOf=n=>Math.min(CARD-3,(WIDE-(K.team?52:28)-CARD)/Math.max(1,n-1));
const spot=(i,n)=>{ const mid=(n-1)/2, step=stepOf(n), d=i-mid, f=Math.min(1,3/Math.max(1,mid)); return `--x:${(d*step).toFixed(1)};--y:${(d*d*.9*f*f).toFixed(1)};--rot:${(d*1.7*f).toFixed(2)}deg;z-index:${i}`; };
// בפיקסלים: רוחב קלף, וכמה רואים מקלף מכוסה
const fan=n=>({ w:CARD*unit(), step:stepOf(n)*unit() });
// מה חסר לקלף פתוח: סמל ומילה קצרה. הסיבה המלאה על הקלף המוגדל
const lack=(r,P)=>{ const k=K.classOf(P.cls).slots?K.kindOf(P.cls):'b'; return { a:['a','Action'], b:['b','Bonus'], hasb:['b','Bonus'], m:['m','Move'], moved:['m','Move'], stuck:['m','Move'], slot:[k,k==='slot'?'Slot':'Stamina'], far:['range','טווח'], total:['pillar','חסום'], cap:['heal','מעל חצי'], line:['dash','קו ישר'], near:['range','צמוד'], target:['range','מטרה'], nomate:['kin','חבר'], beside:['kin','מקום'], spot:['m','מקום'], pillar:['pillar','עמוד'], nocover:['shield','Cover'], shade:['shield','Cover'], full:[k,'מלא'] }[r]||['warn','לא עכשיו']; };
// הפס על קלף פתוח שאי אפשר לשחק עכשיו. small(t) = המילה לא נכנסת, ואז רק הסמל
function dress(b,r,P,small){ const [s,t]=lack(r,P); b.append(K.el(`<span class="need y-${s}">${icon(s)}${small(t)?'':`<b>${t}</b>`}</span>`)); }
// ריחוף: קלף גדול לאורך, מעל הקלף שביד, באותן פרופורציות. הוא לא תופס עכבר ולא מזיז את השכנים, אז אפשר לעבור עליהם ברצף. בנגיעה אין ריחוף, והטקסט בחלונית
let hov=null;
function zoom(n){ const H=K.$('.hand'), old=H?.querySelector('.zc'); hov=n&&on()&&n.isConnected&&!n.classList.contains('sel')&&K.phase==='main'?n:null; if(!hov){ old?.remove(); return; } const P=K.V.p[K.ME], id=n.dataset.id, c=K.cardOf(id), r=K.blockedMe(c), key=[id,n.dataset.i,r,P.lvl].join(); if(old?.dataset.k===key) return; old?.remove();
  const z=K.el(`<div class="zc" data-k="${key}">${K.cardHTML(id,P,{big:1,tag:'div',open:1,cls:c.level>P.lvl?'shut':r&&!c.react?'lack':''})}</div>`); const why=c.level>P.lvl?T.why.lvl(c.level):r&&(K.canAct()||r!=='wait')?K.whyText(r,c):''; if(why) z.firstChild.append(K.el(`<span class="whyb">${icon(c.level>P.lvl?'lock':c.react?'r':lack(r,P)[0])}<b>${why}</b></span>`)); H.append(z); fitZoom(z,n,H); }
// הגודל: הקלף גדל (באותן פרופורציות) עד שכל הטקסט נכנס בגופן הנוח, ורק אחר כך הגופן קטן. המקום: מעל הקלף שביד, וכולו בתוך המסך
function fitZoom(z,n,H){ const u=unit(), h=H.getBoundingClientRect(), c=n.getBoundingClientRect(), tx=z.querySelector('.tx'), top=c.top-6, room=top-8, most=Math.min(room*.7,420*u); let f=Math.max(15,18*u), w=Math.min(most,290*u); const full=()=>{ z.style.setProperty('--zw',w+'px'); z.style.setProperty('--tf',f+'px'); return tx.scrollHeight<=tx.clientHeight+1; };
  while(!full()){ if(w<most) w=Math.min(most,w+12); else if(f>13) f-=.5; else break; }
  z.style.left=Math.max(8,Math.min(innerWidth-w-8,c.left+c.width/2-w/2))-h.left+'px'; z.style.bottom=h.bottom-top+'px'; }
// רק תזוזה אמיתית של העכבר: קלף שנכנס מתחת לעכבר עומד כשהיד מסתדרת מחדש לא קופץ
let mx=-1, my=-1; document.addEventListener('pointermove',e=>{ if(!K||e.pointerType!=='mouse'||!on()||e.clientX===mx&&e.clientY===my) return; mx=e.clientX; my=e.clientY; zoom(e.target.closest?.('.hand .in .card[data-id]')||null); });
document.addEventListener('pointerdown',e=>{ if(e.pointerType!=='mouse'&&K&&on()) zoom(null); });
// ---------- חץ: ממשבצת למשבצת, מקצה לקצה ----------
function arrow(a,b,bad){ const A=at(a), B=at(b), q=(p,s)=>[p.x*BW/100,p.y*BH/100], [ax,ay]=q(A), [bx,by]=q(B), ln=Math.hypot(bx-ax,by-ay)||1, ux=(bx-ax)/ln, uy=(by-ay)/ln, cut=k=>k*Math.min(CW/Math.max(.01,Math.abs(ux)),CH*.95/Math.max(.01,Math.abs(uy)))/2, x1=ax+ux*cut(.8), y1=ay+uy*cut(.8), x2=bx-ux*cut(.86), y2=by-uy*cut(.86), up=Math.abs(ax-bx)<CW*.4, mx=(x1+x2)/2+(up?18:0), my=(y1+y2)/2-(up?0:24), g=Math.atan2(y2-my,x2-mx), h=19, tip=(d,k)=>`${x2-Math.cos(g+d)*h*k},${y2-Math.sin(g+d)*h*k}`, path=`M${x1} ${y1}Q${mx} ${my} ${x2-Math.cos(g)*h*.8} ${y2-Math.sin(g)*h*.8}`;
  return `<svg class="arrow${bad?' bad':''}" viewBox="0 0 ${BW} ${BH}" preserveAspectRatio="none" aria-hidden="true"><path class="u" d="${path}"/><path class="o" d="${path}"/><path class="tip" d="M${x2},${y2}L${tip(.55,1.5)}L${tip(-.55,1.5)}Z"/></svg>`; }
// ---------- פינות ----------
// היד של החבר: שורה קטנה מתחת לדמות שלו. לחיצה פותחת אותה גדולה, מעל היד
const mini=(w)=>{ const P=K.V.p[w], n=P.hand.length; return P.hand.map((id,i)=>`<i style="--i:${i-(n-1)/2};--n:${n}">${DC.glass(K.cardOf(id).icon,id)}</i>`).join(''); };
const big=w=>{ const P=K.V.p[w]; return P.hand.map(id=>{ const c=K.cardOf(id); return K.cardHTML(id,P,{big:1,tag:'div',open:1,cls:c.level>P.lvl?'shut':''}); }).join(''); };
// כמה מקום יש לחלונית בטור השמאלי, עד מה שעומד בפינה למטה. ב-1 נגד 1 ובמסע אין שם דמות, רק היומן
function fit(){ const g=K.$('.game'); if(!g||!on()) return; const z=unit(), low=K.team&&g.querySelector('.tile.m[data-row="2"]'), t=low?low.getBoundingClientRect().top-154*z:innerHeight-112*z; g.parentNode.style.setProperty('--room',Math.max(230,t)+'px'); }
// ---------- סוף: קרני ויטראז' ----------
function rays(win){ const c=win?['#d99a2b','#f0c05a','#1f9c86','#36c3a6','#b9502c','#f3d68a']:['#28314f','#3a4670','#4c2438','#69304a','#1f2740','#56608a']; let z=win?7:3, o=''; const rnd=()=>(z=z*16807%2147483647)/2147483647, N=26, rs=[0,300,560,900,1500], pt=(k,r)=>{ const a=(k+(r%2?.3:0))/N*Math.PI*2; return `${(Math.cos(a)*rs[r]).toFixed(1)} ${(Math.sin(a)*rs[r]).toFixed(1)}`; };
  for(let r=0;r<4;r++) for(let k=0;k<N;k++) o+=`<path d="M${pt(k,r)}L${pt(k+1,r)}L${pt(k+1,r+1)}L${pt(k,r+1)}Z" fill="${c[rnd()*c.length|0]}"/>`; return `<svg class="rays" viewBox="-800 -450 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g stroke="#0c0a12" stroke-width="5" stroke-linejoin="round">${o}</g></svg>`; }
const on=()=>!!K&&innerWidth>=900;
DC.desk={ init:k=>{ K=k; }, on, size, at, box, spot, fan, dress, zoom, rezoom:()=>zoom(hov&&hov.isConnected?hov:null), arrow, mini, big, fit, rays };
})();
