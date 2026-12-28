// המדריך: לוחם ותיק עם בועת דיבור ליד הדבר שלוחצים עליו, וחץ אליו. ‏journey-ui.js אומר מה ואיפה, וכאן רק הציור והמקום
(function(){
const L='#0c0d14', part=(c,d,x='')=>`<path d="${d}" fill="${c}" stroke="${L}" stroke-width="3" stroke-linejoin="round" ${x}/>`;
// ציור מקורי: קסדה פתוחה, זקן אפור, צלקת וצעיף
const ART=`<svg class="gf" viewBox="0 0 120 120" aria-hidden="true">${part('#5d6b80','M10 118 C12 94 28 84 44 82 L76 82 C94 84 108 94 110 118Z')}${part('#8c9bb0','M6 112 C6 92 20 82 38 86 C42 98 34 110 24 118 L6 118Z')}${part('#8c9bb0','M114 112 C114 92 100 82 82 86 C78 98 86 110 96 118 L114 118Z')}${part('#a8382f','M34 80 C46 90 74 90 86 80 L90 92 C74 102 46 102 30 92Z')}${part('#e0ac82','M36 40 C36 30 84 30 84 40 L84 66 C80 84 40 84 36 66Z')}${part('#c9ccd3','M34 56 C40 64 48 64 52 60 C56 57 64 57 68 60 C72 64 80 64 86 56 C90 78 78 104 60 108 C42 104 30 78 34 56Z')}${part('#e6e8ec','M42 62 C48 56 56 56 60 61 C64 56 72 56 78 62 C72 70 64 69 60 65 C56 69 48 70 42 62Z')}<path d="M53 75 C57 78 63 78 67 75" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/><circle cx="49" cy="48" r="3.4" fill="${L}"/><circle cx="71" cy="48" r="3.4" fill="${L}"/><path d="M41 41 L55 43 M79 41 L65 43" stroke="#d5d8de" stroke-width="5" stroke-linecap="round"/><path d="M76 38 L80 56" stroke="#9c4a3a" stroke-width="2.6" stroke-linecap="round"/>${part('#94a3b8','M28 42 C24 14 44 4 60 4 C76 4 96 14 92 42 C82 34 72 32 65 32 L65 50 L60 55 L55 50 L55 32 C48 32 38 34 28 42Z')}${part('#d9a441','M28 42 C38 34 48 32 60 32 C72 32 82 34 92 42 L92 34 C82 26 72 24 60 24 C48 24 38 26 28 34Z')}</svg>`;
let box=null, arrow=null, cur=null;
const PAD=6, GAP=20, app=()=>document.querySelector('#app');
function hide(){ box?.remove(); arrow?.remove(); box=arrow=cur=null; document.querySelectorAll('.gside').forEach(x=>x.remove()); }
// o: key, text, at = על מה מצביעים, keep = מה אסור להסתיר, btn:[טקסט, פעולה], side:[טקסט, פעולה], quiet = בלי חץ, clean = חץ רק כשהוא לא עובר על שום דבר מ-keep, wide = טקסט ארוך: בטלפון בועה רחבה ונמוכה, שמעדיפה לכסות קלפים (גם את הקלף שמצביעים עליו) ולא את מה שב-keep
function say(o){ if(!box?.isConnected||cur.key!==o.key){ const calm=!!box?.isConnected; hide(); arrow=document.createElementNS('http://www.w3.org/2000/svg','svg'); arrow.setAttribute('class','garr'); arrow.setAttribute('aria-hidden','true');
    box=document.createElement('div'); box.className='guide'+(calm?' next':'')+(o.wide?' wide':''); box.setAttribute('role','status'); box.innerHTML=`${ART}<p>${o.text}</p>${o.btn?`<button class="nx">${o.btn[0]}</button>`:''}`;
    if(o.btn) box.querySelector('.nx').onclick=e=>{ e.stopPropagation(); o.btn[1](); }; app().append(arrow,box); }
  cur=o; side(o.side); place(); const n=box; for(const t of [80,280,520]) setTimeout(()=>box===n&&place(),t); }
// הדילוג: קטן, מחוץ לבועה. בטלפון ליד התפריט, ובמחשב בתחתית היומן
function side(s){ const to=document.querySelector(innerWidth<900?'.pan.foe .tools,.duo .strip .tools':'.jrn,.duo .strip .tools'), old=document.querySelector('.gside'); if(!s||!to) return old?.remove(); if(old?.parentNode===to) return; old?.remove(); const b=document.createElement('button'); b.className='gside'; b.textContent=s[0]; b.onclick=e=>{ e.stopPropagation(); s[1](); }; innerWidth<900&&!to.closest('.strip')?to.prepend(b):to.append(b); }
const over=(a,b)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t));
const R=(e,up=0,m=0)=>{ const r=e.getBoundingClientRect(); return { l:r.left-m, r:r.right+m, t:r.top-r.height*up-m, b:r.bottom+m }; };
const apart=(a,b)=>Math.hypot(Math.max(0,a.l-b.r,b.l-a.r),Math.max(0,a.t-b.b,b.t-a.b));
// עוברים על כל המקומות במסך: קודם לא להסתיר כלום, אחר כך הכי קרוב למטרה
function place(){ if(!box?.isConnected) return hide(); const at=cur.at.filter(x=>x?.isConnected), W=innerWidth, H=innerHeight; if(!at.length){ box.style.visibility='hidden'; arrow.innerHTML=''; return; } box.style.visibility='';
  const T=at.map(e=>R(e)), hard=[...[...document.querySelectorAll('.gside')].map(e=>R(e)),...(cur.wide?[]:at.map(e=>R(e,0,2))),...cur.keep().filter(Boolean).map(e=>R(e,e.matches('.cell')?.36:0,2))], soft=[...document.querySelectorAll('.game .hand .card,.game .ab,.game .hp,.game .sheet .tx,.game .eco,.game .tools')].filter(e=>e.offsetWidth).map(e=>R(e));
  // כפתורים שאפשר ללחוץ עכשיו: עדיף לכסות משבצות ריקות
  const use=[...document.querySelectorAll('.game .ab.ok,.game .endb')].map(e=>R(e));
  const figs=cur.keep().filter(Boolean).map(e=>R(e,0,-4)), bars=[...document.querySelectorAll('.game .hp,.game .endb')].map(e=>R(e)), w=box.offsetWidth, h=box.offsetHeight; let best=null, low=Infinity;
  for(let y=PAD;y<=H-h-PAD;y+=6) for(let x=PAD;x<=W-w-PAD;x+=6){ const B={ l:x, r:x+w, t:y, b:y+h }; let s=0; for(const k of T) s+=Math.abs(apart(B,k)-GAP)*(T.length>1?.5:1); if(s>=low) continue; for(const k of hard) s+=over(B,k)*50; if(s>=low) continue; for(const k of soft) s+=over(B,k)*.012; if(cur.wide) for(const k of T) s+=over(B,k)*.1; for(const k of use) s+=over(B,k)*.02; s+=Math.abs(x+w/2-(T[0].l+T[0].r)/2)*.05; if(s>=low) continue; for(const k of T) s+=crosses(line(B,k),k,figs)*400+crosses(line(B,k),k,bars)*60; if(s<low){ low=s; best=B; } }
  if(!best) best={ l:PAD, r:PAD+w, t:PAD, b:PAD+h }; box.style.left=best.l+'px'; box.style.top=best.t+'px';
  arrow.setAttribute('viewBox',`0 0 ${W} ${H}`); arrow.innerHTML=cur.quiet?'':T.filter(k=>!(cur.wide&&over(best,k))).filter(k=>!cur.clean||!crosses(line(best,k),k,cur.keep().filter(Boolean).map(e=>R(e,0,9)))).map(k=>tail(best,k)).join(''); }
// החץ: מהצד של הבועה שפונה למטרה, עד שפת המטרה. גם הוא לא עובר על דמויות
function line(B,k){ const cl=(v,a,b)=>Math.max(a,Math.min(b,v)), kx=(k.l+k.r)/2, ky=(k.t+k.b)/2, dx=Math.max(k.l-B.r,B.l-k.r), dy=Math.max(k.t-B.b,B.t-k.b), flat=dy>=dx;
  const bx=flat?cl(kx,B.l+26,B.r-26):kx>B.r?B.r-3:B.l+3, by=flat?(ky>B.b?B.b-3:B.t+3):cl(ky,B.t+20,B.b-20), ex=flat?cl(bx,k.l+8,k.r-8):kx>B.r?k.l+2:k.r-2, ey=flat?(ky>B.b?k.t+2:k.b-2):cl(by,k.t+8,k.b-8); return [bx,by,ex,ey]; }
const inside=(x,y,r,m)=>x>r.l-m&&x<r.r+m&&y>r.t-m&&y<r.b+m;
function crosses([bx,by,ex,ey],k,list){ let n=0; for(const r of list) for(let i=0;i<8;i++){ const x=bx+(ex-bx)*i/8, y=by+(ey-by)*i/8; if(inside(x,y,r,0)&&!inside(x,y,k,2)){ n++; break; } } return n; }
function tail(B,k){ const [bx,by,ex,ey]=line(B,k), d=Math.hypot(ex-bx,ey-by)||1, nx=-(ey-by)/d*11, ny=(ex-bx)/d*11; return `<path d="M${bx+nx} ${by+ny}L${ex} ${ey}L${bx-nx} ${by-ny}Z"/>`; }
addEventListener('resize',()=>box&&place()); addEventListener('scroll',()=>box&&place(),true);
DC.guide={ say, hide, place, ART };
})();
