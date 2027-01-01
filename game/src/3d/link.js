// החיבור למשחק. הלוח הרגיל נשאר בדף, שקוף, ומקבל את הנגיעות והגרירות: כל משבצת שלו מונחת בדיוק על המשבצת שמצוירת. ה-canvas מתחתיו רק מצייר.
// שום דבר כאן לא מחליט: מקום, HP, מצבים וסימונים נקראים מהממשק אחרי כל ציור שלו (build, sync, paint).
const DESK=DC.desk, q$=s=>document.querySelector(s), CALM=matchMedia('(prefers-reduced-motion:reduce)').matches, LV=[2.5,2,1.5,1.15];
let st=null, acts=null, board=null, me=0, now=null, grid=null, broken=false;
const flip=p=>me===0?p:SQ-1-p, pc=(x,y)=>({ x:x/grid.w*100, y:y/grid.h*100 });
// ---------- מקומות על המסך ----------
// at, box ו-point של המחשב, מחושבים מהמצלמה. בלוח הרגיל הם עובדים כמו תמיד
const reg={ at:DESK.at, box:DESK.box, point:DESK.point }, spot=(p,fx,fy)=>pc(...st.screen(V(p%COLS-2+fx,0,(p/COLS|0)-2.5+fy)));
DESK.at=(p,fx=.5,fy=.5)=>D3.on?spot(p,fx,fy):reg.at(p,fx,fy);
DESK.point=(x,y)=>D3.on?spot(0,x+.5,y+.5):reg.point(x,y);
DESK.box=p=>D3.on?{ t:spot(p,.5,0).y, b:spot(p,.5,1).y, x:spot(p,.5,.7).x, l:spot(p,0,.5).x, r:spot(p,1,.2).x }:reg.box(p);
const dpr=()=>Math.min(devicePixelRatio||1,LV[lv]);
// הגודל של הלוח השתנה: המצלמה מתאימה את עצמה, והמשבצות השקופות זזות אחריה
function fit(){ if(!D3.on||!board?.isConnected) return false; let w=board.clientWidth, h=board.clientHeight; if(w<40||h<40){ if(grid) return false; w=h=400; } if(grid&&grid.w===w&&grid.h===h) return false; grid={w,h}; st.size(w,h,dpr()); lay(); seat(); dirty=2; return true; }
// המד יושב בפינה של הלוח, גם במחשב, שם הלוח הוא רק חלק מהמסך
function seat(){ const m=q$('.d3m'); if(!m||!board?.isConnected) return; const a=m.parentElement.getBoundingClientRect(), b=board.getBoundingClientRect(); m.style.left=(b.left-a.left).toFixed(1)+'px'; m.style.top=(b.top-a.top).toFixed(1)+'px'; }
function lay(){ [...board.querySelectorAll('.cell')].forEach((c,v)=>{ const P=[[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>st.screen(V(v%COLS-2+x,0,(v/COLS|0)-2.5+y))), l=Math.min(...P.map(p=>p[0])), r=Math.max(...P.map(p=>p[0])), t=Math.min(...P.map(p=>p[1])), b=Math.max(...P.map(p=>p[1])); c.style.cssText=`left:${l.toFixed(1)}px;top:${t.toFixed(1)}px;width:${(r-l).toFixed(1)}px;height:${(b-t).toFixed(1)}px;clip-path:polygon(${P.map(p=>`${(p[0]-l).toFixed(1)}px ${(p[1]-t).toFixed(1)}px`).join()})`; }); }
// ---------- התחלה וסוף ----------
const fits=o=>!broken&&!o.J&&!o.TM&&o.S.p.length===2&&o.S.p.every(P=>P.cls in SCALE);
function open(){ if(st) return true; try{ const c=document.createElement('canvas'); c.className='d3c'; c.setAttribute('aria-hidden','true'); const s=new Stage(c,{calm:CALM}); st=s; acts=new Acts(s); c.addEventListener('webglcontextlost',e=>{ e.preventDefault(); if(st===s) lost=performance.now(); }); c.addEventListener('webglcontextrestored',()=>{ if(st===s){ lost=0; dirty=4; s.fire.shadow.needsUpdate=true; } }); return true; }catch(e){ console.error(e); broken=true; st=null; return false; } }
D3.build=o=>{ closeOff(); if(!fits(o)) return D3.off(); if(!open()) return; board=q$('.board'); me=o.ME; D3.on=true; grid=null; lost=st.r.getContext().isContextLost()?performance.now():0; q$('.game').classList.add('in3d'); board.prepend(st.canvas); chart(); acts.reset();
  now=null; if(DESK.on()) DESK.size(); fit(); st.set(o.S.p.map((P,w)=>({ w, cls:P.cls, me:w===me, pos:flip(P.pos) })),o.S.pillars.map(flip)); try{ st.warm(); }catch(e){ return fail(e); } dirty=4; watch.disconnect(); watch.observe(board); };
const closeOff=()=>{ D3.on=false; grid=null; watch.disconnect(); };
// יצאנו מהקרב: הכול משתחרר, כולל ה-WebGL. בין קרב לקרב ("שוב") הבמה נשארת, ורק מה ששייך לקרב מתחלף
D3.off=()=>{ closeOff(); if(!st) return; const s=st; st=null; acts=null; try{ s.off(); }catch(e){} s.canvas.remove(); };
// משהו נשבר: הלוח הרגיל חוזר, באותו רגע של הקרב
function fail(e){ console.error('3d',e); broken=true; const g=q$('.game.in3d'); D3.off(); if(!g) return; g.classList.remove('in3d'); g.querySelectorAll('.cell').forEach(c=>c.style.cssText=''); g.querySelectorAll('.tok,.plt').forEach(t=>{ for(const k of ['--fh','--fb','--fw','--up','--dx']) t.style.removeProperty(k); }); g.querySelectorAll('.d3st').forEach(x=>x.remove()); q$('.d3m')?.remove(); DC.ui.redraw(); }
const watch=new ResizeObserver(()=>{ if(fit()) DC.ui.redraw(); }); addEventListener('resize',()=>{ fit(); });
// ---------- אחרי כל ציור של המשחק ----------
D3.sync=o=>{ if(!D3.on||!board.isConnected) return; const { V:G }=o; now=G; const tiles=G.p.map(P=>flip(P.pos));
  const want=new Set(G.pillars.map(flip)); for(const p of [...st.pil.keys()]) if(!want.has(p)&&!st.pil.get(p).dying) st.unpillar(p); for(const p of want) st.pillar(p);
  G.p.forEach((P,w)=>{ const U=st.unit(w); if(!U) return; if(U.goal!==tiles[w]) acts.travel(U,tiles[w]); const has=f=>P.st.some(s=>f(DC.statuses[s.id])); U.now=G.turn===w&&P.hp>0; st.dress(U,{ held:has(d=>d.noMove), bind:has(d=>d.look==='bind') }); st.fade(U,has(d=>d.hush)?.42:1); if(!U.dead){ U.rig.lieTo=has(d=>d.stand)?1:0; if(CALM) U.rig.lie=U.rig.lieTo; } plate(U,w,P,tiles,o.stMarks); }); dirty=2; };
// המד, הסמלים וגודל הדמות. מי שמישהו עומד ממש לפניו: המד שלו עולה מעל הראש, כדי שלא יוסתר
function plate(U,w,P,tiles,marks){ const t=q$(`.tok[data-u="${w}"]`), e=q$(`.plt[data-u="${w}"]`), p=tiles[w], B=st.body(p), low=U.dead||P.st.some(s=>DC.statuses[s.id].stand), h=(B.b-B.t)*(low?.62:1), row=DESK.box(p).b/100*grid.h, o=tiles[1-w], front=o===p+COLS, side=(o/COLS|0)===(p/COLS|0)&&Math.abs(o-p)===1; const set=(n,k,v)=>n.style.setProperty(k,v.toFixed(1)+'px'); set(t,'--fh',h); set(t,'--fb',row-B.b); set(t,'--fw',B.w);
  const lift=front?Math.min(row-B.t+2,row-24):0; set(e,'--up',-lift); const room=(spot(p,1,.8).x-spot(p,0,.8).x)/100*grid.w, wide=e.offsetWidth, x=spot(p,.5,.7).x/100*grid.w, edge=wide/2+3; set(e,'--dx',side?Math.sign(p-o)*Math.max(0,(wide+5-room)/2):x<edge?edge-x:x>grid.w-edge?grid.w-edge-x:0); e.classList.toggle('up',front);
  let s=t.querySelector('.d3st'); if(!s){ s=document.createElement('span'); s.className='d3st'; t.append(s); } const k=P.hp>0?marks({...P,conc:null}):''; if(s.dataset.k!==k){ s.dataset.k=k; s.innerHTML=k; } }
// ---------- סימונים: הצבעים של look.css, כמו שהם ----------
// הקלאסים של המשבצת נבדקים על משבצת נסתרת, מחוץ ללוח, והתשובה נשמרת
const seen=new Map(), TAGS=['pil','rng','go','opp','hot','hid','tgt2','tgt','area','bad','hlf','blk','at','aid','aidt'], lin=s=>{ const m=s.match(/[\d.]+/g).map(Number); return [..._c.setRGB(m[0]/255,m[1]/255,m[2]/255,THREE.SRGBColorSpace).toArray(),m[3]??1]; };
function colors(key){ if(seen.has(key)) return seen.get(key); const box=document.createElement('div'); box.className='game'; box.style.display='none'; box.innerHTML=`<button class="cell ${key}"></button><button class="cell ${key.includes('pil')?'pil':''}"></button>`; document.body.append(box); const [a,b]=[...box.children].map(n=>{ const s=getComputedStyle(n); return { bg:s.backgroundColor, sh:s.boxShadow }; }); box.remove(); const m={}, z=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z'))||1;
  if(a.bg!==b.bg) m.fill=[...lin(a.bg).slice(0,3),.55]; const L=a.sh===b.sh?[]:[...a.sh.matchAll(/(rgba?\([^)]+\)) 0px 0px 0px ([\d.]+)px inset/g)].map(x=>({ c:lin(x[1]), w:+x[2] })), wd=(x,o=0)=>[...x.c.slice(0,3),Math.max(.028,(x.w-o)/88/(innerWidth>=900?1.45:1))]; if(L[0]) m.b1=wd(L[0]); if(L[1]) m.b2=wd(L[1],L[0].w); if(key.includes('at')&&/(^| )at( |$)/.test(key)) m.at=1; void z; seen.set(key,m); return m; }
D3.paint=()=>{ if(!D3.on||!board.isConnected) return; const pick=board.classList.contains('pickd'), list=[], zones=[]; let sum=''; [...board.querySelectorAll('.cell')].forEach((c,v)=>{ const k=TAGS.filter(t=>c.classList.contains(t)), key=k.join(' '), on=k.some(t=>!['pil','hlf','blk','at'].includes(t)); list[v]={ ...colors(key), dim:pick&&!on&&!c.matches('.hlf,.blk') }; zones[v]=ZKIND.reduce((n,z,i)=>n|(c.classList.contains('z-'+z)?1<<i:0),0); sum+=key+pick+zones[v]+'|'; }); const P=st.pil; for(const [p,q] of P){ const c=board.querySelectorAll('.cell')[p], t=c.classList.contains('blk')?1:c.classList.contains('hlf')?2:0; if(q.tint!==t){ q.tint=t; q.m.emissive.set(t===1?'#c23a3e':t===2?'#a08a3a':'#000000'); q.m.emissiveIntensity=t?.9:0; } } if(sum!==st.marks.key){ st.marks.key=sum; st.marks.set(list,zones); } dirty=2; };
// ---------- נגיעות ----------
// הנגיעה הולכת לפי הרצפה. משבצת חוקית תמיד זוכה, גם כשדמות מסתירה אותה. אחרת, מי שנגעו בגוף שלו
let echo=false; const legal=c=>c.matches('.go,.tgt,.tgt2,.aid,.aidt,.area,.at')||c.matches('.rng')&&!board.querySelector('.tgt,.tgt2');
function bodyAt(x,y){ let hit=null; for(const U of st.units){ if(U.dead) continue; const t=q$(`.tok[data-u="${U.w}"] .in`).getBoundingClientRect(), m=t.width*.2; if(x>=t.left+m&&x<=t.right-m&&y>=t.top&&y<=t.bottom&&(!hit||U.goal>hit.goal)) hit=U; } return hit; }
document.addEventListener('click',e=>{ if(echo||!D3.on||!e.isTrusted&&!e.clientX) return; const c=e.target.closest?.('.board .cell'); if(!c||legal(c)) return; const U=bodyAt(e.clientX,e.clientY); if(!U) return; const to=board.querySelectorAll('.cell')[U.goal]; if(to===c) return; e.stopPropagation(); e.preventDefault(); echo=true; try{ to.click(); } finally { echo=false; } },true);
// ---------- ציור ----------
let raf=0, last=0, dirty=0, lost=0, lv=0, was=false; const cover=()=>document.hidden||!st.canvas.isConnected||!!q$('.modal:not(.side)');
function frame(t){ requestAnimationFrame(frame); if(!D3.on||!st){ last=0; return; } if(document.hidden){ last=0; was=false; return; }
  if(lost){ if(!st.canvas.isConnected||t-lost<1500) return; return again(); }
  const busy=st.lively||dirty>0, gap=st.marks.moving&&!CALM?30:48; if(!busy&&(CALM||cover()||t-last<gap)){ was=false; return; } const ms=last&&t>last?t-last:16.7; if(busy&&was) meter(ms); was=busy; last=t; if(dirty) dirty--; try{ st.update(Math.min(.05,ms/1000/Math.min(1,Math.max(.02,DC.speed)))); if(!D3.still) st.render(); }catch(e){ if(!st?.r.getContext().isContextLost()) fail(e); } }
// WebGL נעלם ולא חזר לבד: במה חדשה באותו מקום. לא הצליח: הלוח הרגיל
function again(){ if(!now) return; const s=st, G=now; st=null; acts=null; s.canvas.remove(); try{ s.off(); }catch(e){} D3.on=false; if(!open()) { broken=true; st=null; return fail('no webgl'); } D3.on=true; lost=0; board.prepend(st.canvas); grid=null; fit(); st.set(G.p.map((P,w)=>({ w, cls:P.cls, me:w===me, pos:flip(P.pos) })),G.pillars.map(flip)); st.warm(); DC.ui.redraw(); }
document.addEventListener('visibilitychange',()=>{ if(!document.hidden){ last=0; dirty=4; if(lost) lost=performance.now(); } });
// ---------- מד הקצב, וחדות שיורדת לבד ----------
// נמדד רק כשמשהו זז. 30 תמונות קבועות בשנייה אחרי ירידה אחת = הטלפון עצמו מגביל (חיסכון בסוללה), ואז החדות לא ממשיכה לרדת
let acc=[], half=[], worst=0, skipN=3, capped=false, rate=0;
function meter(ms){ if(skipN>0){ skipN--; return; } acc.push(Math.min(ms,120)); half.push(Math.min(ms,250)); const add=l=>l.reduce((a,b)=>a+b,0), h=add(half); if(h>=500){ rate=1000*half.length/h; half=[]; worst=worst?Math.min(worst,rate):rate; show(); } const s=add(acc); if(s<1000) return; const avg=s/acc.length; acc=[]; if(capped||avg<=19.5) return; if(avg>31.5&&avg<35&&lv>0){ lv=1; capped=true; } else if(lv<LV.length-1){ do lv++; while(lv<LV.length-1&&LV[lv]>=(devicePixelRatio||1)); } else { capped=true; } skipN=8; grid=null; fit(); show(); }
function show(){ const m=q$('.d3m'); if(!m) return; const f=n=>n?Math.round(n):'–'; m.querySelector('b').textContent=f(rate); if(m.classList.contains('open')) m.querySelector('span').innerHTML=`<i>עכשיו <bdi>${f(rate)}</bdi></i><i>הכי נמוך <bdi>${f(worst)}</bdi></i><i>חדות <bdi>${+dpr().toFixed(2)}×</bdi></i>${capped&&lv===1?'<i>הטלפון מגביל ל-30</i>':''}`; }
function chart(){ if(q$('.d3m')) return; const m=document.createElement('button'); m.className='d3m'; m.setAttribute('aria-label','קצב תמונות'); m.innerHTML='<b>–</b><span></span>'; m.onclick=()=>{ m.classList.toggle('open'); show(); }; q$('.arena').append(m); seat(); show(); }
// הבמה נבנית בזמן מסך בחירת הקלפים, כדי שהקרב ייפתח בלי עצירה
setTimeout(function pre(){ if(!st&&!broken&&q$('.mull')&&open()){ for(const k in SCALE) st.rigs[k]??=new Rig(k,SCALE[k]); } setTimeout(pre,400); },250);
Object.defineProperties(D3,Object.getOwnPropertyDescriptors({ get stage(){ return st; }, get acts(){ return acts; }, legal, bodyAt, get meter(){ return { rate, worst, dpr:dpr(), lv }; }, fail, get lost(){ return lost; }, get broken(){ return broken; } }));
requestAnimationFrame(frame);
