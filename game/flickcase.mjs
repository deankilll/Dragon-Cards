// משותף ל-dragonflicker.mjs ול-dicewin.mjs (Chromium) ול-flickwebkit.py (WebKit). הפונקציות רצות בתוך הדף
export const FAST=next=>{ localStorage.clear(); localStorage.setItem('dragon-cards-save-ends','off'); localStorage.setItem('dragon-cards-j2',JSON.stringify({ tips:{ off:1, seen:{} }, note:null, run:{ ...DC.journey2.newRun(), team:next===5?['rogue','wizard']:undefined, v:DC.version, next, snap:null } })); };
// לחיצות על המסך, אחת בכל קריאה: מה שהיריב הרגיל היה עושה עם הגיבור הזה. הגיבורים מתרפאים, והדרקון נחלש עד קרוב לגבול, אז הקרב עובר את כל השלבים בזמן קצר
export const PLAY=seed=>{ const J=DC.journey2, mk=J.create, $=q=>document.querySelector(q); J.create=(r,f,_,o)=>mk(r,f,seed,o); let stuck=0, at=''; const ph={};
  window.play1=heal=>{ if($('.screen')) return 'end'; const y=$('.react .card,.react .yes'); if(y){ y.click(); return 'react'; } if($('.stepbar .no')){ $('.stepbar .no').click(); return 'step'; } if(DC.dragonUI.stage||!DC.ui.state?.().ready) return 'wait';
    const S=DC.ui.S, V=DC.ui.V, E=DC.duo.engine, w=S.turn, P=S.p[w], end=()=>{ $('.sheet .x')?.click(); $('.endb').click(); return 'turn'; }; if(P.side) return 'wait';
    for(const G of [S,V]) for(const q of G.p) if(!q.side&&q.hp>0) q.hp=q.max; const d=S.p.findIndex(q=>q.cls==='cinderwing'); if(d>=0){ const b=E.border(S.p[d]); ph[S.p[d].ph||1]??=S.round; if(S.p[d].hp>b+9&&S.round>ph[S.p[d].ph||1]) for(const G of [S,V]) G.p[d].hp=b+9; S.p[d].ac=5; }
    const key=S.n+'/'+w; stuck=key===at?stuck+1:0; at=key; if(stuck>2) return end(); const a=DC.duo.ai.normal(E.clone(S),w); if(!a||a.k==='e') return end(); const tap=p=>$(`.cell[data-p="${p}"]`)?.click(), go=()=>{ const g=$('.sheet .go'); if(DC.ui.state().ready&&g&&!g.disabled) g.click(); };
    const q=a.k==='c'?$(`.hand .card[data-i="${P.hand.indexOf(a.id)}"]`):a.k==='m'?$('.ab[data-x="move"]'):$(`.ab[data-x="${a.id}"],.cans [data-x="${a.id}"]`); if(!q) return end(); q.click(); if(!DC.ui.state().ready) return 'act'; if(a.to!==undefined) tap(a.to); else if(a.t!==undefined) tap(S.p[a.t].pos); go(); return 'act'; }; };
// הדרקון: כמה פעמים הציור והרקע נוספו, ובכל פריים איפה הוא
export const WATCH=()=>{ const FL=window.FL={ frames:0, max:0, add:[], want:['sit'], lair:0, jumps:[], shakes:0, hits:0, empty:0, ph:[1], geo:[], last:null }, $=q=>document.querySelector(q), POSE={ 1:'sit', 2:'dive', 3:'lean' };
  new MutationObserver(l=>{ for(const m of l) for(const x of m.addedNodes) if(!x.isConnected) continue; /* ירד לפני שצויר */ else if(x.classList?.contains('drg3')&&x.classList.contains('main')) FL.add.push(/p-(\w+)/.exec(x.className)[1]); else if(x.classList?.contains('lair3')) FL.lair++; }).observe(document.body,{subtree:true,childList:true});
  let ph=1, t0=performance.now(), was=0, hit=0; const busy=e=>e.getAnimations().some(a=>a.playState==='running');
  const tick=()=>{ const now=performance.now(); FL.frames++; FL.max=Math.max(FL.max,now-t0); t0=now; const S=DC.ui.S, V=DC.ui.V, B=$('.board'), d=[...document.querySelectorAll('.board>.drg3.main')].at(-1);
    if(B&&V?.p[3]?.cls==='cinderwing'&&!DC.dragonUI.stage) { FL.over=S.over; FL.round=S.round; } if(B&&V?.p[3]?.cls==='cinderwing'&&!DC.dragonUI.stage&&S.over===null){ const P=V.p[3]; if((P.ph||1)!==ph){ ph=P.ph; FL.ph.push(ph); FL.want.push(POSE[ph]); }
      if(B.jolt!==was){ was=B.jolt; if(was) FL.shakes++; } const h=!!d?.classList.contains('hurt'); if(h&&!hit) FL.hits++; hit=h;
      if(!d) FL.empty++; else { const r=d.querySelector('svg').getBoundingClientRect(), c=[r.left,r.top,r.width,r.height]; if(FL.off||[d,d.firstElementChild,B].some(busy)) FL.last=null; else { if(FL.last&&c.some((v,i)=>Math.abs(v-FL.last[i])>3)) FL.jumps.push(FL.last.map(Math.round)+'→'+c.map(Math.round)); FL.last=c; } }
      // הלוח, השורה העליונה והיד באותו מקום בתור של כולם (טלפון)
      if(innerWidth<900&&DC.ui.state().ready&&!busy(B)&&!$('.sheet')&&!FL.off){ const f=q=>{ const r=$(q).getBoundingClientRect(); return [r.top,r.bottom].map(Math.round); }, k=[f('.board'),f('.cell[data-p="2"]'),f('.hand')].join(); if(!FL.geo.includes(k)) FL.geo.push(k); } }
    else FL.last=null; requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
// חלון הקובייה: בכל פריים שהוא פתוח, המקום של כל שורה ומה עוד מוצג. runs = חלון אחד מהפתיחה ועד הסגירה
export const WINDOW=()=>{ const W=window.WN={ runs:[], pools:0, bigs:[] }; let cur=null; const vis=e=>{ const r=e.getBoundingClientRect(), c=getComputedStyle(e); return r.width&&r.height&&c.visibility!=='hidden'&&+c.opacity>.02; }, add=(l,x)=>l.includes(x)||l.push(x);
  const tick=()=>{ const D=document.querySelector('.dice.on'), big=document.querySelector('.pool.big'); if(big) W.pools++;
    if(D){ if(!cur) W.runs.push(cur={ rows:{}, moved:[], other:[], names:[], frames:0 }); cur.frames++; const hd=D.querySelector('.hd').textContent; if(cur.names.at(-1)!==hd) cur.names.push(hd);
      for(const q of ['.hd','.nd','.ds','.eq','.rs','']){ const e=q?D.querySelector(q):D; if(!e) continue; const r=e.getBoundingClientRect(), v=[r.top,r.height], o=cur.rows[q]??=v; if(o.some((x,i)=>Math.abs(x-v[i])>.6)) add(cur.moved,(q||'החלון')+' '+o.map(x=>x.toFixed(1))+'→'+v.map(x=>x.toFixed(1))); } }
    else cur=null;
    if(D&&cur.frames%6===1){ const r=D.getBoundingClientRect(); D.style.pointerEvents='auto'; for(const [x,y] of [[.5,.2],[.5,.5],[.5,.75],[.25,.75],[.75,.75]]){ const t=document.elementFromPoint(r.left+r.width*x,r.top+r.height*y); if(t&&!t.closest('.dice')) add(cur.other,'מעל החלון: '+t.className); } D.style.pointerEvents=''; }
    if(D||big) for(const e of document.querySelectorAll('.toast,.dmgs,.ended,.oan,.fl,.shown,.lvup')) if(vis(e)&&!e.closest('.dice,.pool')) add(D?cur.other:W.bigs,e.className+': '+e.textContent.slice(0,40));
    requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
