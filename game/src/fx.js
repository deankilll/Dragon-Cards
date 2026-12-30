// אפקטים על הלוח. שומע אירועים דרך DC.cues ומצייר על canvas אחד שפועל רק כשיש מה לצייר.
(function(){
// הסט שמשחקים בו עכשיו (2 נגד 2 או הרגיל)
const dat=()=>DC.now||DC;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches, TAU=Math.PI*2, R=(a,b)=>a+Math.random()*(b-a), any=a=>a[Math.random()*a.length|0];
// צבעים לכל סוג: בהיר, עיקרי, כהה
const C={ fire:['#ffe08a','#ff8a2a','#d8431f'], cold:['#effcff','#8fdcff','#3a9be0'], lightning:['#fffbd0','#ffe14a','#7db4ff'], thunder:['#f0e8ff','#a99bff','#5b6bd8'], force:['#ffe0f8','#ff86e4','#b04bff'], necrotic:['#e6b8f7','#a655c0','#5a2470'], poison:['#e2ff94','#96d63c','#4c8a22'], acid:['#e6fff6','#7ae0bd','#2f8a72'],
  radiant:['#ffffff','#fff0a8','#ffc93c'], swarm:['#d8e08a','#7a8a2c','#2c3210'], ward:['#ffffff','#ffe9a0','#8cc8ff'],
  slashing:['#ffffff','#dfe9ff','#ff5b5b'], piercing:['#ffffff','#ffd9a0','#ff5b5b'], bludgeoning:['#fff0cf','#e0b277','#8a5a2a'], heal:['#e0fff0','#74efc9','#3ecfae'], shield:['#e6f5ff','#8cc8ff','#3f7fd0'], tele:['#eaffff','#8ef0e0','#4aa8a0'], move:['#a99dbd','#8d829f','#5c5470'],
  steal:['#fff3c4','#ffcf4a','#a8741e'], dash:['#ffffff','#ff8ad8','#8a2f7a'], shade:['#b9a8ff','#4a3a86','#120c22'],
  hide:['#d9c6ff','#7a63b8','#2a2140'], sneak:['#ffffff','#ff5b8a','#7a1038'],
  psychic:['#f6ffd0','#b8f03c','#4e7a1e'], quake:['#fff0cf','#c9a06a','#6b4a2a'], mark:['#ffd7c2','#ff5a3c','#8a1f14'],
  web:['#ffffff','#e8ecf5','#b9c2d6'], bind:['#ead6ff','#b06bff','#7a3fd0'], buff:['#fff3c4','#ffd267','#e2b04f'], debuff:['#d8c8f0','#9a7fc4','#5b4680'], slot:['#ead6ff','#b06bff','#7a3fd0'], stamina:['#ffd9e2','#ff7f9d','#d04a6c'] };
let cv,g,parts=[],hold=0,raf=0,last=0,slow=0,q=1,W=0,H=0;
// ---------- מנוע חלקיקים ----------
function wake(){ if(!cv){ cv=document.createElement('canvas'); cv.className='fx'; cv.setAttribute('aria-hidden','true'); document.body.append(cv); g=cv.getContext('2d'); }
  const d=Math.min(2,devicePixelRatio||1); if(W!==innerWidth||H!==innerHeight||cv.width!==Math.round(W*d)){ W=innerWidth; H=innerHeight; cv.width=Math.round(W*d); cv.height=Math.round(H*d); g.setTransform(d,0,0,d,0,0); }
  if(!raf){ last=performance.now(); raf=requestAnimationFrame(tick); } }
// s צורה, x y מקום, a זווית, v מהירות, up כוח למעלה, r גודל, gr גדילה, life שניות, at השהיה, c צבע, w עובי, glow
function add(o){ const k=Math.max(.2,DC.speed); parts.push({ s:'dot',a:0,v:0,up:0,drag:2.5,r:4,gr:0,life:.5,at:0,c:'#fff',w:3,rot:0,vr:0,t:0,...o,life:(o.life||.5)*k,at:(o.at||0)*k,vx:Math.cos(o.a||0)*(o.v||0)/k,vy:Math.sin(o.a||0)*(o.v||0)/k }); wake(); }
const many=(n,f)=>{ for(let i=0,m=Math.max(1,Math.round(n*q));i<m;i++) add(f(i,m)); };
function tick(now){ let dt=Math.min(.05,(now-last)/1000); last=now; slow=dt>.026?slow+1:Math.max(0,slow-1); if(slow>14) q=.5; // מכשיר איטי: חצי מהחלקיקים
  if(hold>0){ hold-=dt; dt=0; } // עצירה ברגע הפגיעה: הכול מצויר ולא זז
  g.clearRect(0,0,W,H); const next=[]; for(const p of parts){ if(p.at>0){ p.at-=dt; next.push(p); continue; } p.t+=dt; if(p.t>=p.life) continue; next.push(p); const f=Math.exp(-p.drag*dt); p.vx*=f; p.vy=p.vy*f-p.up*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.rot+=p.vr*dt; draw(p,p.t/p.life); }
  parts=next; raf=parts.length?requestAnimationFrame(tick):0; if(!raf) g.clearRect(0,0,W,H); }
const poly=(n,r,k=1,a0=0)=>{ g.beginPath(); for(let i=0;i<n;i++){ const a=a0+i/n*TAU, z=i%2?r*k:r; g.lineTo(Math.cos(a)*z,Math.sin(a)*z); } g.closePath(); };
const ease=k=>1-(1-k)**3;
const SHAPE={
  dot(p,r){ g.beginPath(); g.arc(0,0,r,0,TAU); g.fill(); },
  puff(p,r,k){ g.globalAlpha*=.55; g.beginPath(); g.arc(0,0,r,0,TAU); g.fill(); },
  // שבר זכוכית, כמו על הקלפים
  shard(p,r){ g.beginPath(); g.moveTo(r*1.5,0); g.lineTo(-r,r*.6); g.lineTo(-r*.6,-r*.7); g.closePath(); g.fill(); g.lineWidth=1.2; g.strokeStyle='#0b0c14'; g.stroke(); },
  streak(p,r){ g.lineWidth=p.w; g.beginPath(); g.moveTo(-r,0); g.lineTo(r,0); g.stroke(); },
  ring(p,r,k){ g.lineWidth=p.w*(1-k*.7); g.beginPath(); g.arc(0,0,r,0,TAU); g.stroke(); },
  plus(p,r){ g.fillRect(-r,-r*.32,r*2,r*.64); g.fillRect(-r*.32,-r,r*.64,r*2); },
  star(p,r){ poly(p.n||16,r,.45); g.fill(); },
  hex(p,r){ g.lineWidth=p.w; poly(6,r,1,Math.PI/6); g.stroke(); g.globalAlpha*=.22; g.fill(); },
  // חתך סהר שנפתח
  slash(p,r,k){ const s=-1.25, e=s+2.5*ease(Math.min(1,k*2.2)); g.beginPath(); g.arc(0,0,r,s,e); g.arc(-r*.34,0,r*.98,e*.9,s*.9,true); g.closePath(); g.fill(); },
  bolt(p){ g.lineJoin='round'; for(const [w,c] of [[p.w*2.6,C.lightning[2]],[p.w,C.lightning[0]]]){ g.lineWidth=w; g.strokeStyle=c; g.beginPath(); for(const [x,y] of p.pts) g.lineTo(x-p.x,y-p.y); g.stroke(); } },
  // קורי עכביש
  net(p,r,k){ const z=r*ease(Math.min(1,k*2)); g.lineWidth=p.w; g.beginPath(); for(let i=0;i<8;i++){ const a=i/8*TAU; g.moveTo(0,0); g.lineTo(Math.cos(a)*z,Math.sin(a)*z); } g.stroke(); for(const f of [.45,.8]){ poly(8,z*f); g.stroke(); } },
  // משהו שעף מנקודה לנקודה ומשאיר שובל
  fly(p,r,k){ const e=k*k*(1.6-.6*k), x=p.x0+(p.x1-p.x0)*e, y=p.y0+(p.y1-p.y0)*e-Math.sin(k*Math.PI)*(p.arc||0); p.x=x; p.y=y; trail(p); },
  // תאורה בלי תנועה, ל-reduced motion
  glow(p,r,k){ const q=g.createRadialGradient(0,0,0,0,0,r); q.addColorStop(0,p.c); q.addColorStop(1,'transparent'); g.globalAlpha=.75*(1-k); g.fillStyle=q; g.beginPath(); g.arc(0,0,r,0,TAU); g.fill(); } };
function draw(p,k){ g.save(); g.translate(p.x,p.y); g.rotate(p.rot); g.globalAlpha=Math.min(1,(1-k)*(p.fade||2)); if(p.glow) g.globalCompositeOperation='lighter'; g.fillStyle=g.strokeStyle=p.c; g.lineCap='round'; SHAPE[p.s](p,Math.max(0,p.r*(1+p.gr*ease(k))),k); g.restore(); }
// ראש ושובל של כל סוג, כשהוא באוויר
function trail(p){ const c=C[p.kind], u=p.u, a=Math.atan2(p.y1-p.y0,p.x1-p.x0), k=p.kind; g.rotate(a);
  // פגיון שנזרק: להב, מגן יד וידית, עם הקצה קדימה
  if(p.shot==='dagger'){ const z=u*.17, part=(c,l)=>{ g.fillStyle=c; g.beginPath(); for(const [x,y] of l) g.lineTo(x*z,y*z); g.closePath(); g.fill(); g.stroke(); }; g.lineWidth=1.8; g.lineJoin='round'; g.strokeStyle='#0b0c14'; part('#8a5c34',[[-1.15,-.13],[-.45,-.13],[-.45,.13],[-1.15,.13]]); part('#e2b04f',[[-.5,-.4],[-.32,-.4],[-.32,.4],[-.5,.4]]); part('#dfe6ee',[[-.32,-.24],[.5,-.2],[.95,0],[.5,.2],[-.32,.24]]); return; }
  if(k==='slashing'||k==='bludgeoning'){ g.rotate(p.t*26); g.fillStyle=c[1]; SHAPE.shard(p,u*.15); }
  else if(k==='piercing'){ g.strokeStyle='#0b0c14'; g.lineWidth=6; SHAPE.streak({w:7},u*.2); g.strokeStyle=c[1]; SHAPE.streak({w:3.5},u*.2); }
  else if(k==='cold'){ g.fillStyle=c[0]; SHAPE.shard(p,u*.14); } else { g.fillStyle=c[1]; SHAPE.dot(p,u*.13); g.fillStyle=c[0]; SHAPE.dot(p,u*.075); }
  if(Math.random()<.75*q) add({ s:k==='cold'?'shard':'dot', x:p.x,y:p.y,a:R(0,TAU),v:u*.5,r:u*R(.03,.075),life:.28,c:any(c),glow:k!=='necrotic',rot:R(0,6) }); }
const zig=(x0,y0,x1,y1,j)=>[...Array(9)].map((_,i)=>[x0+(x1-x0)*i/8+(i%8?R(-j,j):0),y0+(y1-y0)*i/8+(i%8?R(-j,j):0)]);
// ---------- פגיעה, לפי סוג. x,y מרכז, u גודל משבצת, m עוצמה, a כיוון ההתקפה ----------
const chips=(c,x,y,u,n,m)=>many(n,()=>({ s:'shard',x,y,a:R(0,TAU),v:u*R(1.5,4)*m,up:-u*5,r:u*R(.04,.09),life:R(.35,.6),c:any(c),rot:R(0,6),vr:R(-9,9) }));
const flash=(c,x,y,u,m)=>add({ s:'star',x,y,r:u*.42*m,gr:.5,life:.2,c,fade:3,rot:R(0,1) });
const ring=(c,x,y,u,o={})=>add({ s:'ring',x,y,r:u*.16,gr:3.2,life:.4,c,w:5,...o });
const HIT={
  fire(c,x,y,u,m){ flash(c[0],x,y,u,m); ring(c[1],x,y,u); many(28*m,i=>({ x:x+R(-.3,.3)*u,y:y+R(-.05,.4)*u,a:R(0,TAU),v:u*R(.3,1.6),up:u*4.5,r:u*R(.08,.2),gr:-.85,life:R(.35,.75),c:c[2-i*3/28/m|0]||c[0] })); },
  cold(c,x,y,u,m){ many(8,(i,n)=>({ s:'streak',x:x+Math.cos(i/n*TAU)*u*.3,y:y+Math.sin(i/n*TAU)*u*.3,rot:i/n*TAU,r:u*.18*m,gr:.5,life:.45,c:c[0],w:4,fade:3 })); chips(c,x,y,u,12,m); ring(c[1],x,y,u,{gr:2}); },
  lightning(c,x,y,u,m){ flash(c[0],x,y,u,m*1.1); many(4,i=>{ const a=i/4*TAU+R(0,1); return { s:'bolt',x,y,pts:zig(x,y,x+Math.cos(a)*u*.7*m,y+Math.sin(a)*u*.7*m,u*.12),w:2.5,life:.22,at:i*.03 }; }); many(8,()=>({ x,y,a:R(0,TAU),v:u*R(2,5),r:u*.035,life:.3,c:c[0],glow:1 })); },
  thunder(c,x,y,u,m){ many(3,i=>({ s:'ring',x,y,r:u*.15,gr:5*m,life:.5,at:i*.08,c:c[i],w:8 })); many(10,()=>({ s:'puff',x,y:y+u*.3,a:R(0,TAU),v:u*2.4,r:u*.12,life:.4,c:c[1] })); },
  force(c,x,y,u,m){ many(14,(i,n)=>{ const a=i/n*TAU; return { x:x+Math.cos(a)*u*.6,y:y+Math.sin(a)*u*.6,a:a+Math.PI,v:u*2.4,drag:.5,r:u*.05,life:.22,c:c[1],glow:1 }; }); add({ s:'star',n:8,x,y,r:u*.4*m,gr:.6,life:.3,at:.14,c:c[0],glow:1 }); ring(c[2],x,y,u,{at:.14}); },
  necrotic(c,x,y,u,m){ many(14*m,(i,n)=>{ const a=i/n*TAU+R(0,.4); return { s:'puff',x:x+Math.cos(a)*u*.55,y:y+Math.sin(a)*u*.55,a:a+2.2,v:u*1.8,drag:1,r:u*R(.1,.2),gr:-.7,life:R(.4,.65),c:any(c) }; }); add({ s:'ring',x,y,r:u*.6,gr:-.8,life:.45,c:c[0],w:5 }); },
  acid(c,x,y,u,m){ many(14*m,()=>({ s:'dot',x:x+R(-.25,.25)*u,y:y+R(-.2,.2)*u,a:R(0,TAU),v:u*R(.6,2),g:u*3,r:u*R(.03,.08),life:R(.35,.65),c:any(c) })); ring(c[1],x,y,u,{gr:1.4}); },
  poison(c,x,y,u,m){ many(16*m,()=>({ s:Math.random()<.4?'ring':'puff',x:x+R(-.4,.4)*u,y:y+R(-.1,.4)*u,a:-Math.PI/2+R(-.5,.5),v:u*R(.3,1),up:u*1.2,r:u*R(.06,.15),gr:.5,w:2.5,life:R(.45,.8),at:R(0,.15),c:any(c) })); },
  // עמוד אור שיורד מלמעלה, וקרניים מהמקום שנפגע
  radiant(c,x,y,u,m){ many(7,(i,n)=>({ s:'streak',x:x+((i+.5)/n-.5)*u*.5,y:y-u*.35,rot:Math.PI/2,a:Math.PI/2,v:u*R(.6,1.4),r:u*R(.55,.95)*m,life:R(.26,.42),at:i%3*.02,c:i%2?c[1]:c[0],w:R(4,9),glow:1 })); many(8,(i,n)=>({ s:'streak',x:x+Math.cos(i/n*TAU)*u*.34,y:y+Math.sin(i/n*TAU)*u*.34,rot:i/n*TAU,a:i/n*TAU,v:u*1.1,r:u*.17*m,life:.36,at:.08,c:c[2],w:4,glow:1 })); add({ s:'glow',x,y,r:u*.55*m,life:.34,c:c[1] }); many(8*m,()=>({ s:'star',x:x+R(-.35,.35)*u,y:y+R(-.3,.4)*u,a:-Math.PI/2,v:u*R(.3,.9),drag:.6,r:u*R(.04,.08),life:R(.45,.75),at:R(.08,.2),c:any(c),glow:1 })); },
  // נחיל שמסתחרר סביב המשבצת
  swarm(c,x,y,u,m){ many(26*m,i=>{ const a=R(0,TAU), d=R(.15,.55); return { s:'streak',x:x+Math.cos(a)*u*d,y:y+Math.sin(a)*u*d*.8,rot:a+Math.PI/2,a:a+Math.PI/2+R(-.5,.5),v:u*R(1.2,2.8),drag:1.2,r:u*R(.03,.06),w:R(3,5),life:R(.35,.7),at:R(0,.18),c:any(c) }; }); },
  // כיפת אור שנסגרת על הדמות
  ward(c,x,y,u){ add({ s:'glow',x,y,r:u*.8,life:.7,c:c[1] }); many(3,i=>({ s:'ring',x,y,r:u*(1.1-i*.2),gr:-.55,life:.6,at:i*.09,c:c[i],w:6 })); many(18,(i,n)=>{ const a=i/n*TAU; return { s:'star',x:x+Math.cos(a)*u*.8,y:y+Math.sin(a)*u*.8,a:a+Math.PI,v:u*1.2,drag:.8,r:u*R(.06,.1),life:.65,at:.05,c:any(c),glow:1 }; }); },
  slashing(c,x,y,u,m,a){ add({ s:'slash',x:x-Math.cos(a)*u*.2,y:y-Math.sin(a)*u*.2,r:u*.55*m,rot:a+R(-.5,.5),life:.26,c:c[0],glow:1 }); chips([c[1],c[2],c[2]],x,y,u,8,m); },
  piercing(c,x,y,u,m,a){ add({ s:'streak',x,y,rot:a,r:u*.5*m,gr:.4,life:.2,c:c[0],w:5,glow:1 }); many(9*m,()=>({ s:'streak',x,y,...(b=>({a:b,rot:b}))(a+R(-.5,.5)),v:u*R(2,5),r:u*.07,life:.28,c:any(c),w:2.5 })); },
  bludgeoning(c,x,y,u,m){ add({ s:'star',x,y,r:u*.36*m,gr:.35,life:.24,c:c[0],rot:R(0,1),fade:3 }); add({ s:'star',x,y,r:u*.22*m,gr:.35,life:.24,c:c[1],rot:R(0,1) }); many(9,()=>({ s:'puff',x,y:y+u*.35,a:R(-3.14,0),v:u*2,r:u*.1,gr:.8,life:.42,c:c[1] })); },
  heal(c,x,y,u){ many(10,i=>({ s:'plus',x:x+R(-.42,.42)*u,y:y+R(0,.45)*u,a:-Math.PI/2,v:u*R(.5,1),drag:.6,r:u*R(.05,.1),life:R(.5,.8),at:i*.03,c:any(c) })); ring(c[1],x,y+u*.3,u,{gr:2,w:3}); },
  shield(c,x,y,u,m){ add({ s:'hex',x,y,r:u*.56*m,gr:.12,life:.5,c:c[1],w:5 }); add({ s:'hex',x,y,r:u*.4*m,gr:.5,life:.35,c:c[0],w:2 }); },
  tele(c,x,y,u){ many(12,()=>({ s:'streak',x:x+R(-.32,.32)*u,y:y+R(-.2,.5)*u,rot:Math.PI/2,a:-Math.PI/2,v:u*R(1,3),r:u*R(.08,.22),life:R(.3,.5),c:any(c),w:3,glow:1 })); ring(c[1],x,y+u*.4,u,{gr:2}); },
  move(c,x,y,u){ many(4,()=>({ s:'puff',x:x+R(-.2,.2)*u,y:y+u*.5,a:R(-3.1,0),v:u*.7,r:u*.07,gr:.8,life:.32,c:any(c) })); },
  // מטבעות שנשפכים מכיס חתוך
  steal(c,x,y,u,m,a){ add({ s:'slash',x,y:y+u*.1,r:u*.34,rot:a,life:.24,c:c[0],glow:1 }); many(16,i=>({ s:i%3?'dot':'ring',x:x+R(-.12,.12)*u,y:y+u*.1,a:-Math.PI/2+R(-1.1,1.1),v:u*R(1.6,3.4),up:-u*7,drag:.6,r:u*R(.045,.08),w:3,life:R(.5,.8),at:.06+i*.012,c:any(c) })); },
  // פסים של ריצה, בכיוון ההפוך לתנועה
  dash(c,x,y,u,m,a){ many(11,i=>({ s:'streak',x:x+R(-.2,.2)*u,y:y+R(-.35,.4)*u,rot:a,a:a+Math.PI,v:u*R(.4,1.6),r:u*R(.12,.32),life:R(.22,.42),at:i*.01,c:any(c),w:R(2,4.5),glow:1 })); many(4,()=>({ s:'puff',x,y:y+u*.45,a:a+Math.PI+R(-.6,.6),v:u*.9,r:u*.07,gr:.9,life:.36,c:C.move[1] })); },
  // הצל נשאב לרצפה ועולה ממנה
  shade(c,x,y,u){ many(16,(i,n)=>({ s:'streak',x:x+((i+.5)/n-.5)*u*.8,y:y+R(-.35,.35)*u,rot:Math.PI/2,a:Math.PI/2*(i%2?1:-1),v:u*R(.4,1.5),r:u*R(.16,.36),life:R(.35,.6),at:i*.008,c:i%4?any([c[1],c[2]]):c[0],w:R(4,8) })); add({ s:'puff',x,y:y+u*.4,r:u*.42,gr:-.6,life:.55,c:c[2] }); add({ s:'ring',x,y:y+u*.4,r:u*.14,gr:2.6,life:.45,c:c[0],w:3 }); },
  // עשן כהה שנסגר על הדמות
  hide(c,x,y,u){ many(18,(i,n)=>{ const a=i/n*TAU; return { s:'puff',x:x+Math.cos(a)*u*.62,y:y+Math.sin(a)*u*.5,a:a+2.4,v:u*1.5,drag:1.2,r:u*R(.12,.22),gr:.3,life:R(.5,.85),at:i*.012,c:any([c[1],c[2],c[2]]) }; }); add({ s:'ring',x,y,r:u*.65,gr:-.75,life:.5,c:c[0],w:3 }); },
  // שני חתכים מצטלבים ונקודה אחת מדויקת
  sneak(c,x,y,u,m,a){ add({ s:'slash',x,y,r:u*.62,rot:a+.75,life:.3,c:c[0],glow:1 }); add({ s:'slash',x,y,r:u*.62,rot:a-.75,life:.3,at:.07,c:c[1],glow:1 }); add({ s:'star',x,y,r:u*.34,gr:.7,life:.32,at:.1,c:c[1],rot:a }); chips([c[1],c[2],c[0]],x,y,u,12,1); },
  // מבט: טבעות שמתכווצות לעין, ושברי אבן
  psychic(c,x,y,u,m){ add({ s:'glow',x,y,r:u*.6*m,life:.4,c:c[1] }); many(3,i=>({ s:'ring',x,y,r:u*(.75-i*.16)*m,gr:-.6,life:.5,at:i*.06,c:c[i],w:5 })); chips(['#c9ccd3','#8c8a99',c[1]],x,y,u,10*m,.8); },
  // הרצפה נשברת
  quake(c,x,y,u,m){ add({ s:'star',x,y:y+u*.25,r:u*.4*m,gr:.4,life:.24,c:c[0],rot:R(0,1),fade:3 }); chips([c[1],c[2],'#a79dbd'],x,y+u*.25,u,12*m,1.1); many(7,()=>({ s:'puff',x:x+R(-.3,.3)*u,y:y+u*.35,a:R(-3.14,0),v:u*1.8,r:u*.13,gr:1,life:.5,c:c[1] })); },
  mark(c,x,y,u){ add({ s:'ring',x,y,r:u*.62,gr:-.7,life:.5,c:c[1],w:5 }); add({ s:'glow',x,y,r:u*.5,life:.4,c:c[2] }); },
  bind(c,x,y,u,m){ for(let i=0;i<3;i++) add({ s:'ring',x,y:y-u*(.3-.3*i),r:u*.75*m,gr:-.45,life:.6,at:i*.09,c:c[1],w:5,glow:1,fade:3 }); },
  web(c,x,y,u,m){ add({ s:'net',x,y,r:u*.55*m,life:.55,c:c[0],w:2,rot:R(0,1) }); },
  buff(c,x,y,u){ many(14,i=>({ s:'star',n:8,x:x+R(-.42,.42)*u,y:y+R(-.1,.5)*u,a:-Math.PI/2,v:u*R(.5,1.3),drag:.8,r:u*R(.07,.13),life:.6,at:i*.012,c:any(c),glow:1 })); },
  debuff(c,x,y,u){ many(9,i=>({ s:'puff',x:x+R(-.35,.35)*u,y:y-u*.4,a:Math.PI/2,v:u*R(.5,1.1),drag:.7,r:u*R(.05,.1),life:.55,at:i*.025,c:any(c) })); add({ s:'ring',x,y,r:u*.6,gr:-.6,life:.4,c:c[1],w:4 }); } };
let shown={};
function hit(k,x,y,u,m=1,a=0){ const c=C[k]||C.force; shown[k]=(shown[k]||0)+1; if(calm) return add({ s:'glow',x,y,r:u*.6*Math.min(1.3,m),life:k==='move'?.01:.5,c:c[1] }); (HIT[k]||HIT.force)(c,x,y,u,m,a); }
const shake=(v,n)=>{ const b=!calm&&v.board(); if(!b) return; b.jolt?.cancel(); b.jolt=b.animate([{translate:'0 0'},{translate:`${n}px ${-n*.6}px`},{translate:`${-n}px ${n*.5}px`},{translate:`${n*.5}px 0`},{translate:'0 0'}],{duration:260*Math.max(.1,DC.speed)}); };
const body=(v,w,fr,o)=>{ if(!calm) v.tok(w)?.querySelector('.in').animate(fr,{duration:300*Math.max(.1,DC.speed),easing:'ease-out',...o}); };
const ang=(A,B)=>Math.atan2(B.y-A.y,B.x-A.x);
const zoneKind=id=>dat().zones[id].look||dat().zones[id].type||'web';
// שטח שמתפשט למשבצת של עמוד שירד: האפקט שלו, רק על המשבצות החדשות
const fill=(e,v,ps)=>{ for(const f of e.fill) for(const p of ps) if(f.cells>>p&1){ const B=v.at(p); hit(zoneKind(f.id),B.x,B.y,B.u,.9); } };
// ---------- מה קורה בכל אירוע ----------
const ON={
  // התקפה או לחש בדרך. צמוד: הסתערות קצרה. אחרת משהו עף. miss עובר ליד היריב
  async fly(e,v){ const A=v.at(v.pos(e.w)), B=v.at(e.to), u=A.u, a=ang(A,B), c=C[e.kind]||C.force;
    if(e.melee){ const d=Math.min(u*.45,Math.hypot(B.x-A.x,B.y-A.y)*.4); body(v,e.w,[{translate:'0 0'},{translate:`${Math.cos(a)*d}px ${Math.sin(a)*d}px`,offset:.5},{translate:'0 0'}],{duration:340*Math.max(.1,DC.speed)}); return; }
    if(calm) return; const x1=e.miss?B.x+Math.cos(a+.35)*u*1.1:B.x, y1=e.miss?B.y+Math.sin(a+.35)*u*1.1:B.y, ms=e.kind==='lightning'?90:e.shot?360:220, n=e.n||1; if(e.shot) shown['shot-'+e.shot]=1;
    if(e.kind==='lightning') add({ s:'bolt',x:A.x,y:A.y,pts:zig(A.x,A.y,x1,y1,u*.16),w:3.5,life:.24 });
    else if(e.kind==='thunder') many(3,i=>({ s:'ring',x:A.x,y:A.y,r:u*.2,gr:6,life:.42,at:i*.06,c:c[i],w:7 }));
    else for(let i=0;i<n;i++) add({ s:'fly',kind:e.kind,shot:e.shot,u:n>1?u*.75:u,x:A.x,y:A.y,x0:A.x,y0:A.y,x1,y1,arc:n>1?(i-(n-1)/2)*u*.9:0,at:i*.07,life:ms/1000,drag:0,fade:9 });
    if(!e.miss) await v.wait(ms+(n-1)*70); },
  // לפי הדרגה (DC.impact). מוחצת: האפקט קופא לרגע, ואז גל הדף, הדיפה ורעידה
  async dmg(e,v){ const B=v.at(v.pos(e.w)), A=v.at(v.other(e.w)), t=e.tier||DC.impact.tiers[1], w=e.weak?DC.impact.weak.k:1, a=ang(A,B), c=C[e.type]||C.force; hit(e.type,B.x,B.y,B.u,t.k*w,a); shown['tier-'+t.id]=1; if(calm) return;
    if(t.stop){ hold=t.stop/1000*DC.speed; await v.wait(t.stop); hold=0; }
    if(e.crit) ring(C.buff[1],B.x,B.y,B.u,{gr:6,w:8,life:.5}); for(let i=0;i<t.wave;i++) ring(c[i%3],B.x,B.y,B.u,{r:B.u*.3,gr:5+i*2,w:11-i*3,life:.5,at:i*.05}); if(t.shake) shake(v,t.shake*w);
    if(t.knock){ const d=B.u*t.knock*w, x=Math.cos(a)*d, y=Math.sin(a)*d; body(v,e.w,[{translate:'0 0'},{translate:`${x}px ${y}px`,offset:.22,easing:'ease-in-out'},{translate:'0 0'}],{duration:(t.wave?420:320)*Math.max(.1,DC.speed)}); } if(t.knock) chips(c,B.x,B.y,B.u,(t.wave?16:8)*w,1.2); },
  sneak(e,v){ const B=v.at(v.pos(e.on)), A=v.at(v.pos(e.w)); hit('sneak',B.x,B.y,B.u,1,ang(A,B)); },
  topple(e,v){ const A=v.at(e.p), c=['#cbc4b6','#b0a99c','#857e73']; for(let p=0;p<dat().engine.N;p++) if(e.cells>>p&1){ const B=v.at(p); hit('bludgeoning',B.x,B.y,B.u,1.1); if(!calm) chips(c,B.x,B.y,B.u,12,1); } if(!calm) chips(c,A.x,A.y,A.u,10,1); fill(e,v,[e.p]); shake(v,8); },
  collapse(e,v){ const c=['#cbc4b6','#b0a99c','#857e73']; for(const p of e.pillars){ const A=v.at(p); hit('bludgeoning',A.x,A.y,A.u,.9); if(!calm) chips(c,A.x,A.y,A.u,10,1); } fill(e,v,e.pillars); shake(v,8); },
  miss(e,v){ body(v,e.w,[{translate:'0 0'},{translate:'14px 0',offset:.35},{translate:'0 0'}]); },
  image(e,v){ const B=v.at(v.pos(e.w)); hit('buff',B.x,B.y,B.u); },
  blocked(e,v){ const B=v.at(v.pos(e.w)); hit('shield',B.x,B.y,B.u,1.15); },
  cut(e,v){ const B=v.at(v.pos(e.w)); hit('shield',B.x,B.y,B.u); },
  pillar(e,v){ const B=v.at(e.by); hit('shield',B.x,B.y,B.u,1.1); chips(['#cbc4b6','#b0a99c','#857e73'],B.x,B.y,B.u,calm?0:12,1); },
  heal(e,v){ const B=v.at(v.pos(e.w)); hit('heal',B.x,B.y,B.u); },
  st(e,v){ const B=v.at(v.pos(e.w)); hit(DC.cues.state(dat().statuses[e.id]),B.x,B.y,B.u); },
  ward(e,v){ const B=v.at(v.pos(e.w)); hit('ward',B.x,B.y,B.u,1.2); },
  gain(e,v){ const B=v.at(v.pos(e.w)); hit('buff',B.x,B.y,B.u); },
  move(e,v){ const A=v.at(e.from), B=v.at(e.to), k={ tele:'tele', shade:'shade', slip:'dash' }[e.how]||'move'; hit(k,A.x,A.y,A.u,1,ang(A,B)); if(k==='tele'||k==='shade'||e.how==='leap') hit(k,B.x,B.y,B.u); },
  discard(e,v){ const B=v.at(v.pos(e.w)), A=v.at(v.other(e.w)); hit('steal',B.x,B.y,B.u,1,ang(A,B)); },
  newzone(e,v){ const k=zoneKind(e.id); for(let p=0;p<dat().engine.N;p++) if(e.cells>>p&1){ const B=v.at(p); hit(k,B.x,B.y,B.u,.9); } },
  // מהלך מסומן שיורד: הבוס מתרומם ומכה, הגל יוצא ממנו משבצת אחרי משבצת, והלוח רועד
  async fall(e,v){ const z=dat().zones[e.id], k=z.fall||zoneKind(e.id), A=v.at(v.pos(e.w)), slam=k==='quake', l=dat().engine.cellsOf(e.cells);
    if(!calm){ body(v,e.w,slam?[{translate:'0 0',scale:'1'},{translate:'0 -26%',scale:'1.12',offset:.55,easing:'ease-in'},{translate:'0 4%',scale:'1.1 .92',offset:.75},{translate:'0 0',scale:'1'}]:[{scale:'1'},{scale:'1.16',offset:.5},{scale:'1'}],{duration:560*Math.max(.1,DC.speed)}); await v.wait(slam?380:260); }
    for(const p of l){ const B=v.at(p), d=Math.hypot(B.x-A.x,B.y-A.y); if(!slam&&!calm) add({ s:'streak',x:(A.x+B.x)/2,y:(A.y+B.y)/2,rot:ang(A,B),r:d/2,life:.4,c:C[k][1],w:12,glow:1 }); hit(k,B.x,B.y,B.u,slam?1.2:.9); } if(calm) return;
    if(slam){ shake(v,14); for(let i=0;i<3;i++) ring(C.quake[i%2],A.x,A.y+A.u*.3,A.u,{r:A.u*.3,gr:6+i*2,w:12-i*3,life:.6,at:i*.07}); } else ring(C[k][1],A.x,A.y,A.u,{gr:7,w:8,life:.6}); },
  // המשאב יוצא מהמקום שהתרוקן בפס ומגיע לדמות
  play(e,v){ const c=dat().cards[e.id]; if(c.s) spend(e.w,v,dat().classes[c.cls].slots.kind||'slot'); }, react(e,v){ ON.play(e,v); },
  land(e,v){ if(e.r===20||e.crit){ const b=v.dice(); if(b&&!calm){ ring(C.buff[1],b.x,b.y,b.u,{gr:7,w:7,life:.55}); many(16,()=>{ const a=R(0,TAU); return { s:'star',n:8,x:b.x+Math.cos(a)*b.u*.8,y:b.y+Math.sin(a)*b.u*.8,a,v:b.u*R(2,5),r:b.u*.07,life:.6,c:any(C.buff),glow:1 }; }); } } },
  turn(e,v){ if(e.w===v.me){ const B=v.at(v.pos(e.w)); if(!calm) ring(C.buff[1],B.x,B.y+B.u*.3,B.u,{gr:3,w:4,life:.5}); } },
  level(e,v){ const B=v.at(v.pos(e.w)), me=e.w===v.me; if(calm) return hit('buff',B.x,B.y,B.u,1.3); shown.level=1; many(me?26:12,i=>({ s:'star',n:8,x:B.x+R(-.4,.4)*B.u,y:B.y+B.u*.4,a:-Math.PI/2+R(-.35,.35),v:B.u*R(2,5.5),drag:1.4,r:B.u*R(.04,.1),life:R(.6,1.1),at:i*.018,c:any(C.buff),glow:1 })); ring(C.buff[0],B.x,B.y+B.u*.3,B.u,{gr:5,w:6,life:.6}); },
  // עמידה אחרונה: שתי טבעות וקרני אור מהדמות
  hold(e,v){ const B=v.at(v.pos(e.w)); hit('shield',B.x,B.y,B.u,.8); },
  lost(e,v){ const B=v.at(v.pos(e.w)); if(calm) return hit('debuff',B.x,B.y,B.u); shown.lost=1; chips(C.slot,B.x,B.y-B.u*.2,B.u,14,1); add({ s:'ring',x:B.x,y:B.y,r:B.u*.6,gr:.4,life:.3,c:C.slot[1],w:5 }); },
  over(e,v){ const l=v.loser(e.w), B=v.at(v.pos(l)); if(DC.dragonUI.tok(l)) return void DC.dragonUI.sink(); if(calm) return; v.tok(l)?.querySelector('.in').animate([{rotate:'0deg',opacity:1},{rotate:'80deg',opacity:.35}],{duration:620*Math.max(.1,DC.speed),easing:'ease-in',fill:'forwards'}); chips(C.move,B.x,B.y,B.u,18,1); shake(v,7); },
  finale(e){ if(calm) return; shown[e.win?'win':'lose']=1; const u=Math.min(innerWidth,700)/6, jewel=['#ffd267','#ff5b6b','#5fa8ff','#74efc9','#c79bff'];
    if(e.win){ many(70,()=>({ s:'shard',x:R(0,innerWidth),y:-R(10,innerHeight*.3),a:Math.PI/2,v:u*R(1,2),up:-u*1.2,drag:.6,r:u*R(.06,.13),life:R(1.8,2.8),at:R(0,.5),c:any(jewel),rot:R(0,6),vr:R(-6,6) })); many(4,i=>({ s:'ring',x:innerWidth/2,y:innerHeight*.35,r:u*.3,gr:9,life:.9,at:i*.14,c:C.buff[1],w:7 })); }
    else many(34,()=>({ s:'puff',x:R(0,innerWidth),y:-R(0,innerHeight*.2),a:Math.PI/2+R(-.3,.3),v:u*R(1,1.8),drag:.15,r:u*R(.04,.1),life:R(1.8,3),at:R(0,.6),c:any(['#6c6280','#463c5c','#8e2f3a']) })); } };
function spend(w,v,k){ shown[k]=(shown[k]||0)+1; const P=v.pip(w), B=v.at(v.pos(w)), c=C[k]; if(!P) return; if(calm) return add({ s:'glow',x:P.x,y:P.y,r:22,life:.4,c:c[1] }); add({ s:'ring',x:P.x,y:P.y,r:5,gr:4,life:.35,c:c[1],w:4 });
  many(9,i=>{ const a=Math.atan2(B.y-P.y,B.x-P.x), d=Math.hypot(B.x-P.x,B.y-P.y), T=.34; return { x:P.x+R(-6,6),y:P.y+R(-6,6),a:a+R(-.06,.06),v:d/T,drag:0,r:R(3,6),life:T,at:.05+i*.014,c:any(c),glow:1,fade:5 }; }); }
DC.cues.hear((t,e,v)=>{ if(cv) cv.classList.toggle('top',t==='finale'); else if(t==='finale'){ wake(); cv.classList.add('top'); } return ON[t]&&ON[t](e,v); });
DC.fx={ kinds:Object.keys(C).filter(k=>HIT[k]), hit, clear(){ parts=[]; }, get shown(){ return shown; }, get busy(){ return parts.length; } };
})();
