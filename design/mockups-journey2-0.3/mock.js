// מוקאפים 0.3 של מסע 2 (המשך של 0.2) במראה של 0.16.6. נטען מעל המשחק האמיתי (shoot.mjs). הקרבות = המנוע והמסך האמיתיים, ורק מה שחדש מצויר כאן. לא קוד המשחק
(function(){
const $=(q,b=document)=>b.querySelector(q), $$=(q,b=document)=>[...b.querySelectorAll(q)], el=h=>{ const t=document.createElement('template'); t.innerHTML=h.trim(); return t.content.firstElementChild; };
const app=$('#app'), PHONE=innerWidth<900, I=DC.icon, wait=ms=>new Promise(r=>setTimeout(r,ms)), svgUrl=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`;
DC.speed=.01;
// ---------- דמויות חדשות בתוך הציורים של המשחק: דמות על הלוח (token) ופרצוף בעיגול (bust) ----------
let dragon='AIR';
const NEW={ kobold:['0 4 200 224','22 14 150 150'], armor:['0 -20 240 314','70 -10 110 110'], fanatic:['0 0 220 290','58 10 104 104'], cube:['10 20 240 250','20 34 220 220'], harpy:['0 0 300 288','90 10 130 130'], wyrmling:['10 10 260 242','66 10 148 148'], dragon:[null,'112 -22 178 178'] };
const { figure, token, bust }=DC, art=id=>id==='dragon'?ART[dragon]():ART[id](), box=(s,v)=>v?s.replace(/viewBox="[^"]*"/,`viewBox="${v}"`):s;
DC.figure=id=>NEW[id]?art(id):figure(id); DC.token=id=>NEW[id]?box(art(id),NEW[id][0]):token(id); DC.bust=id=>NEW[id]?box(id==='dragon'?ART.A():art(id),NEW[id][1]):bust(id);
const foe=(D,id,name,hp,ac,o={})=>{ D.classes[id]={ ...DC.classes.goblin, id, look:id, name, hp, ac, ...o }; D.decks[id]=[]; };
for(const D of [DC,DC.duo]){ foe(D,'kobold','Kobold',10,13,{ weapon:{ name:'Dagger', d:[1,4], plus:0, type:'piercing' } }); foe(D,'armor','Armor',45,17); foe(D,'fanatic','Fanatic',44,13); foe(D,'cube','Cube',72,6); foe(D,'harpy','Harpy',36,12); foe(D,'wyrmling','Wyrmling',75,15); foe(D,'dragon','Cinderwing',300,16,{ boss:1 }); }
// ---------- זירות: רצפה, עמודים ומסגרת בלבד ----------
const noise=(f,seed,o,k=2.6)=>`<filter id="a" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="${o}" seed="${seed}" stitchTiles="stitch" result="n"/><feDiffuseLighting in="n" surfaceScale="${k}" diffuseConstant="1.05" lighting-color="#fff"><feDistantLight azimuth="235" elevation="60"/></feDiffuseLighting></filter><rect width="400" height="400" filter="url(#a)"/>`;
const tile=s=>svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">${s}</svg>`);
let z=11; const R=()=>(z=z*16807%2147483647)/2147483647;
const straw=[...Array(150)].map(()=>{ const x=R()*400,y=R()*400,a=R()*6.3,l=14+R()*22; return `<path d="M${x} ${y}q${Math.cos(a)*l/2+4} ${Math.sin(a)*l/2-3} ${Math.cos(a)*l} ${Math.sin(a)*l}" stroke="${R()<.5?'#fff':'#e8d9a0'}" stroke-opacity=".8" stroke-width="2.4" fill="none"/>`; }).join('');
const veins=[...Array(13)].map(()=>{ let x=R()*400,y=R()*400,d=`M${x} ${y}`; for(let i=0;i<5;i++){ x+=20+R()*46; y+=R()*50-18; d+=`L${x} ${y}`; } return `<path d="${d}" stroke="#7f88a8" stroke-opacity=".55" stroke-width="${1+R()*2}" fill="none"/>`; }).join('');
const moss=[...Array(22)].map(()=>`<ellipse cx="${R()*400}" cy="${R()*400}" rx="${14+R()*30}" ry="${8+R()*16}" fill="#9ad06a" opacity="${.25+R()*.3}"/>`).join('');
const cracks=[...Array(16)].map(()=>{ let x=R()*400,y=R()*400,d=`M${x} ${y}`; for(let i=0;i<4;i++){ x+=R()*60-24; y+=12+R()*26; d+=`L${x} ${y}`; } return `<path d="${d}" stroke="#a3481f" stroke-opacity=".6" stroke-width="2.2" fill="none"/>`; }).join('');
const TEX={ pen:tile(noise('.05 .02',7,3,2)+straw), temple:tile('<rect width="400" height="400" fill="#f2f2f6"/>'+veins), tunnel:tile(noise('.03 .035',21,5,5)+moss), lair:tile(noise('.022 .02',33,5,6)+cracks) };
for(const k in TEX) document.documentElement.style.setProperty('--tex-'+k,TEX[k]);
function theme(k){ const g=$('.game'); g.classList.add('th','th-'+k); $$('.cell.pil .pl').forEach(p=>p.replaceWith(el(ART.pil[k]()))); if(k==='lair') $$('.cell.pil .pl').forEach((p,i)=>i%2&&p.replaceWith(el(ART.rock()))); }
// ---------- קרב אמיתי ----------
const L=(k,t)=>`<div class="ln ${k}">${t}</div>`, nop=()=>{}, ready=async()=>{ for(let i=0;i<100&&!DC.ui.state().ready;i++) await wait(50); await wait(120); };
const lift=(D,P,lvl,hp,hand)=>{ const K=D.classes[P.cls]; P.lvl=lvl; let h=K.hp+(K.hpUp||0)*(lvl-1); for(const f of K.features) if(f.lvl<=lvl) h+=f.hp||0; P.max=h; P.hp=hp??h; P.hand=hand||[]; P.slots=K.slots?D.engine.slotMax(P):0; P.st=[]; P.started=1; P.a=P.b=P.m=P.r=1; };
// יתרון של יריב עליי = סימון אדום על הדמות שלו (ב-DC.str הסימון שלי ירוק, כי הוא טוב לי)
const foeAdv=u=>$(`.tok[data-u="${u}"]`).append(el('<b class="fadv">ADV</b>'));
const d20=(n,on)=>`<span class="d ${on?'on':''}"><svg viewBox="0 0 40 44" aria-hidden="true"><path d="M20 2L38 12V32L20 42L2 32V12Z" fill="currentColor" stroke="#241804" stroke-width="2.6" stroke-linejoin="round"/><path d="M20 2L31 29H9ZM9 29L2 12M31 29L38 12M9 29L20 42L31 29M2 32L9 29M38 32L31 29" fill="none" stroke="#241804" stroke-opacity=".35" stroke-width="1.6"/></svg><b>${n}</b></span>`;
const say=(text,at,a,b,k)=>{ DC.guide.say({ key:'x', text:`${text}<span class="two2 ${k}">${d20(a,k==='hi')}${d20(b,k!=='hi')}</span>`, at, keep:()=>$$('.tok .fig,.hascage') }); };
async function board(o){ const D=DC.duo, E=D.engine, S=E.create({ seed:3, teams:[['fighter','wizard'],['rogue','cleric']], log:1, pillars:o.pil }), P=o.units.map(u=>S.p.find(x=>x.cls===u[0])||null), left=S.p.filter(x=>!P.includes(x)); S.p=P.map(x=>x||left.shift()||structuredClone(S.p[0])); o.units.forEach(([c,pos,side,hp,hand,lvl],i)=>{ const Q=S.p[i]; Q.cls=c; Q.side=side; Q.pos=pos; if(!Q.st) Q.st=[]; lift(D,Q,lvl||(side?1:o.lvl),hp,hand); });
  D.zones.smash={ ...DC.zones.smash, name:'Fire Breath', icon:'fire' }; D.zones.tick=undefined; delete D.zones.tick; if(o.mark) S.zones.push({ id:'smash', src:o.units.findIndex(u=>u[2]), cells:o.mark.reduce((m,p)=>m|1<<p,0), hit:0 });
  S.round=o.round||4; if(o.before) o.before(S); S.turn=o.turn; S.ev=[]; DC.ui.team(S,{ ...DC.duoUI.hooks, save:nop, end:nop },{ logs:[L('h',`סבב ${o.round||4}`)] }); await ready(); if(o.units.length>5) $('.game').classList.add('six'); await wait(700); theme(o.th); const n=$('.mnote'); $$('.wl').forEach(w=>w.remove()); if(n) o.note?n.querySelector('span').textContent=o.note:n.remove(); else if(o.note) $('.arena').append(el(`<div class="mnote" role="status">${o.icon?I(o.icon):''}<span>${o.note}</span></div>`)); }
// ---------- הצטרפות: בועה על הלוח, ואור על המשבצת שנכנסים אליה ----------
const cellBox=p=>$(`.cell[data-p="${p}"]`).getBoundingClientRect();
function enter(u,pos,text,o){ $('.game').classList.add('joining'); const c=$(`.cell[data-p="${pos}"]`), r=cellBox(pos), t=$(`.tok[data-u="${u}"]`); c.classList.add('ent'); t.classList.add('entt');
  const a=cellBox(o.from), z=cellBox(o.to), b=el(`<div class="spk" role="status"><p>${text}</p></div>`); app.append(b); const w=z.right-a.left-8, x=a.left+4; b.style.cssText=`left:${x}px;width:${w}px`; const h=b.offsetHeight, y=(a.top+z.bottom)/2-h/2; b.style.top=y+'px';
  // הזנב: מהבועה אל הדמות
  const cx=r.left+r.width/2, cy=r.top+r.height*.3, left=cx<x, inX=cx>x&&cx<x+w, bx=inX?cx:left?x+3:x+w-3, by=inX?(cy<y?y+3:y+h-3):Math.min(y+h-16,Math.max(y+16,cy)), ex=inX?cx:left?r.right-r.width*.2:r.left+r.width*.2, ey=inX?(cy<y?r.bottom-2:r.top-r.height*.06):cy, n=inX?[11,0]:[0,11];
  app.append(el(`<svg class="spt" viewBox="0 0 ${innerWidth} ${innerHeight}"><path d="M${bx-n[0]} ${by-n[1]}L${ex} ${ey}L${bx+n[0]} ${by+n[1]}Z"/></svg>`)); }
const say2=(text,at)=>DC.guide.say({ key:'y', text, at, keep:()=>$$('.tok .fig,.plt .hpb,.cell.pil') });
const KB=(p,hp=10)=>['kobold',p,1,hp];
const AMB=(t,cl)=>({ th:'pen', lvl:3, round:3, pil:[1,8,14,20], units:[['fighter',17,0,24,['heavy','handaxe','brace','potion']],KB(16,10),KB(18,4),['cleric',cl,0,57,['gbolt','healword','faithcard','cure']],KB(12),KB(22,7)], turn:t });
// קובייה על 2x2 משבצות. p = המשבצת השמאלית העליונה
function big2(u,p,inner){ const t=$(`.tok[data-u="${u}"]`), pl=$(`.plt[data-u="${u}"]`), a=cellBox(p), z=cellBox(p+6), b=$('.board').getBoundingClientRect(), hh=z.bottom-a.top, zf=DC.duo.engine.W; t.classList.add('cub2'); $('.in',t).innerHTML=inner; $$('.cell.k2').forEach(x=>x.classList.remove('k2')); for(const q of [p,p+1,p+zf,p+zf+1]) $(`.cell[data-p="${q}"]`).classList.add('k2');
  const cx=(a.left+z.right)/2-b.left; t.style.cssText+=`;left:${cx}px!important;top:${a.top-b.top}px!important;height:${hh}px!important;z-index:7`; pl.style.cssText=`left:${cx}px;top:${z.bottom-b.top}px;width:${(z.right-a.left)*.72}px`; }
// ---------- הדרקון הוא חלק מהזירה: 3 המשבצות האמצעיות בשורה העליונה (1, 2, 3) ----------
// pose: peek = כניסה, sit = שלב 1, dive = שלב 2, lean = שלב 3. הציור נכנס ללוח עצמו, מתחת לדמויות, למדים ולסימוני האש
const DR=(pose,o)=>async()=>{ await board({ th:'lair', lvl:7, units:[], ...o, units:[...o.units,['dragon',2,1,o.hp]] }); await dragonUp(pose,o); };
async function dragonUp(pose,o){ const g=$('.game'); g.classList.add('cw','d-'+pose); const z=PHONE?1:innerHeight/900; $('.mnote')?.remove();
  for(const x of [$('.tok[data-u="3"]'),$('.plt[data-u="3"]')]) x.style.display='none'; mini(3,o.hp,300); $('.tile[data-u="3"]').classList.remove('low'); $$('.tile[data-u="3"] .ac bdi').forEach(b=>b.textContent=o.ac||16); if(!PHONE){ const l=$$('.hand .in .card'), n=l.length, w=Math.min(196,(816-8*(n-1))/n)*z; l.forEach((c,i)=>{ c.style.left=`calc(50% + ${(i-(n-1)/2)*(w+8*z)}px)`; c.style.width=w+'px'; c.classList.remove('cov','wide'); c.style.setProperty('--vis',w+'px'); }); } await wait(900);
  const b=$('.board'), B=b.getBoundingClientRect(), c0=cellBox(2), y=c0.bottom/z, put=(s,host,first)=>{ const d=el(`<div class="drg3">${s}</div>`), H=host===b?B:{ left:0, top:0 }; d.style.cssText=`left:${innerWidth/2-H.left}px;top:${-H.top}px;width:${PHONE?390:1440*z}px`; first?host.prepend(d):host.insertBefore(d,$('.ray',b)); return d; };
  const bg=el(`<div class="lair3">${ART.LAIR(PHONE?390:1440,PHONE?844:900,c0.top/z)}</div>`);
  if(pose==='peek'){ put(ART.PEEK(),g,1); put(ART.PEEK(1),b); } else put(pose==='sit'?ART.SIT(y):pose==='dive'?ART.DIVE():ART.LEAN(y),b); g.prepend(bg);
  if(pose==='sit'||pose==='lean') for(const p of [1,2,3]) $(`.cell[data-p="${p}"]`).classList.add('his');
  if(PHONE) g.append(el(`<div class="bhp"><span class="acb"><svg viewBox="0 0 28 32" aria-hidden="true"><path d="M14 1.200c3.600 2.500 7.600 3.500 12.600 3.600v10c0 8-5 12.900-12.600 16C6.400 27.700 1.400 22.800 1.400 14.800v-10C6.400 4.700 10.400 3.700 14 1.200z"/></svg><em>${o.ac||16}</em></span><i style="width:${o.hp/3}%"></i><b dir="ltr">${o.hp}/300</b></div>`));
  if(pose==='dive'){ const a=cellBox(6), e=cellBox(8), s=el('<span class="shd"></span>'); s.style.cssText=`left:${a.left-B.left-a.width*.35}px;top:${a.top-B.top+a.height*.02}px;width:${e.right-a.left+a.width*.7}px;height:${a.height*.96}px`; b.insertBefore(s,$('.drg3',b)); }
  if(o.push!==undefined){ const c=$(`.cell[data-p="${o.push}"]`); c.append(el('<span class="psh"><svg viewBox="0 0 80 80" aria-hidden="true"><path d="M5 22l8 9 8-9M5 38l8 9 8-9M59 22l8 9 8-9M59 38l8 9 8-9" fill="none" stroke="#0c0d14" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 22l8 9 8-9M5 38l8 9 8-9M59 22l8 9 8-9M59 38l8 9 8-9" fill="none" stroke="#ffd45a" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>')); }
  if(o.line){ const fb=$('.arena').getBoundingClientRect().bottom; g.append(el(`<div class="fnote" ${PHONE?`style="top:${fb+3}px"`:''} role="status">${I(o.icon||'fire')}<span>${o.line}</span></div>`)); }
  if(pose==='peek'){ g.classList.add('pre'); $$('.tile').forEach(t=>t.classList.remove('now')); $$('.tile em').forEach(x=>x.style.display='none'); } }
function winch(p,done){ const c=$(`.cell[data-p="${p}"]`); c.classList.add('hasw',done?'wd':'wo'); ($('.pl',c)||c.appendChild(el('<i></i>'))).replaceWith(el(`<span class="wn">${ART.winch()}</span>`)); if(done) c.append(el('<b class="wk">✓</b>')); }
function winchBtn(){ const b=$('.ab:not([data-x=move])'), n=b.cloneNode(true); n.dataset.x='winch'; n.className='ab ok'; n.innerHTML=`<span class="tp"><span class="c-a">${I('a')}</span></span><span>כננת</span>`; $('.acts').children[1].before(n); if($('.acts').children.length>5) $('.acts').lastElementChild.remove(); }
// ---------- סוף קרב 3: מסך הניצחון של המשחק, והמשפט של Cleric בתוכו ----------
function temple(){ const K=DC.classes.fighter, a=4, b=5, F=K.features.filter(f=>f.lvl===b), rows=F.filter(f=>f.name&&!f.mod?.hidden).map(f=>[f.icon,f.name]); rows.push(['heal',`<span dir="rtl">עוד ${K.hpUp+F.reduce((n,f)=>n+(f.hp||0),0)} HP</span>`]); const sl=F.reduce((n,f)=>n+(f.slots||0),0); if(sl) rows.push(['stamina',`<span dir="rtl">עוד ${sl} Stamina</span>`]); for(const id of [...new Set(DC.decks.fighter)]) if(DC.cards[id].level===b) rows.push([DC.cards[id].icon,DC.cards[id].name]);
  DC.ui.leave(); app.innerHTML=`<div class="screen jr jwin win3"><h2>המקדש ניצל</h2><section class="bye">${DC.figure('cleric')}<div class="spk in"><p>יש לי עוד עבודה כאן.<br>ניפגש בקן.</p></div></section><div class="jup"><div class="jlv big"><b>${b}</b></div></div><p class="jh">עלית לרמה ${b}</p><ul class="jgains">${rows.map(([i,n])=>`<li><button>${I(i)}<bdi>${n}</bdi></button></li>`).join('')}</ul><button class="btn">למסך המסע</button></div>`; }
// בועת המדריך. בטלפון על משבצות ריקות בשורה התחתונה, ומסגרת זוהרת על מה שלוחצים
const hint=(q,text)=>{ const c=$(q); c.classList.add('hintc'); if(!PHONE) return say2(text,[c]); const a=cellBox(25), z=cellBox(28), b=el(`<div class="guide short" role="status">${DC.guide.ART}<p>${text}</p></div>`); app.append(b); b.style.cssText=`left:${a.left+2}px;width:${z.right-a.left-10}px;max-width:none;box-sizing:border-box`; b.style.top=(a.top+a.bottom)/2-b.offsetHeight/2+'px'; };
const CUBE=()=>({ th:'tunnel', lvl:5, round:3, pil:[5,8,20,14], units:[['fighter',18,0,49],['cube',23,1,72],['rogue',29,0,undefined,['bolt','cutpurse','hitrun','shadowstep']]], turn:2 });
const cube=async()=>{ await board(CUBE()); mini(1,104,144); big2(1,17,ART.engulf('fighter')); inside(0,1); };
const LAIR5=()=>({ th:'lair', lvl:6, round:3, pil:[8,11,18,21], units:[['fighter',17,0,61],['wyrmling',7,1,55],['wizard',29,0,undefined,['fireball','shieldspell','scorching','misty']],['harpy',3,1,36]], turn:2, mark:[12,16,17] });
const SC={
 ambush:async()=>{ const o=AMB(3,25); o.units[3][3]=undefined; await board(o); enter(3,25,'הפיח על המקדש שלי לא יירד לבד. אני איתך.',{ from:26, to:28 }); [1,2,4,5].forEach(foeAdv); },
 temple,
 cube:async()=>{ await cube(); enter(2,29,'באתי רק בשביל הזהב. טוב, כמעט רק.',{ from:25, to:27 }); },
 rogue:async()=>{ await cube(); hint('.ab[data-x=shortsword]','פגיעה מקרוב מוסיפה Sneak Attack: עוד 4d6, פעם בתור.'); },
 split:async()=>{ await board({ th:'tunnel', lvl:5, pil:[5,8,20,14], note:'הקובייה התפצלה לשתיים', units:[['fighter',22,0,45,['heavy','handaxe','brace','javelins']],['cube',16,1,36],['rogue',29,0,53,['bolt','cutpurse','hitrun']],['cube',18,1,36]], turn:0 }); mini(1,36,36); mini(3,36,36); const a=cellBox(16), z=cellBox(18), B=$('.board').getBoundingClientRect(), s=el(ART.goo()); s.style.cssText=`left:${a.left+a.width*.35-B.left}px;top:${a.top+a.height*.12-B.top}px;width:${z.right-a.left-a.width*.7}px;height:${a.height*1.05}px`; $('.board').insertBefore(s,$('.ray')); },
 lair:async()=>{ await board(LAIR5()); enter(2,29,'כן, זה אני, מהפעם ההיא. הפעם אני בצד שלך.',{ from:26, to:28 }); },
 wizard:async()=>{ await board(LAIR5()); hint('.hand .card[data-id=fireball]','Fireball פוגע ב-3×3, וגם בחברים. כוון רחוק מ-Fighter.'); },
 peek:DR('peek',{ hp:300, line:'Cinderwing מטפס אל הקן', pil:[10,14,21,23], round:1, units:[['fighter',17,0,110,['heavy','slam','brace','javelins']],['wizard',26,0,95,['fireball','misty','shieldspell']],['cleric',28,0,102,['gbolt','healword']]], turn:0 }),
 sit:DR('sit',{ hp:300, pil:[10,14,21,23], round:1, units:[['fighter',7,0,110,['heavy','slam','brace','javelins']],['wizard',26,0,95,['fireball','misty','shieldspell']],['cleric',17,0,102,['gbolt','healword']]], turn:0 }),
 dive:async()=>{ await DR('dive',{ hp:174, pil:[10,14,21,23], line:'האש תיפול אחרי התור של Wizard', mark:[15,16,20,25,26,27], units:[['fighter',11,0,68,['handaxe','slam']],['cleric',13,0,71,['gbolt','healword','guardcard','cure']],['wizard',26,0,49,['fireball','misty','shieldspell']]], turn:1 })(); winch(10,1); winch(14); winchBtn(); },
 lean:DR('lean',{ hp:64, ac:13, pil:[14,20], push:6, line:'Fighter נדחף. האש תיפול אחרי Wizard', mark:[17,18,22,23,24,27,28], units:[['fighter',6,0,41,['handaxe','slam','brace','javelins']],['cleric',15,0,58,['gbolt','healword']],['wizard',28,0,31,['fireball','misty','shieldspell']]], turn:0 }) };
function mini(u,hp,max){ for(const x of [$(`.plt[data-u="${u}"]`),$(`.tile[data-u="${u}"]`)]){ const h=x.querySelector('.hpb,.hp'); $('b',h).textContent=`${hp}/${max}`; $('i',h).style.width=hp/max*100+'%'; const u2=$('u',h); if(u2) u2.style.width=hp/max*100+'%'; } }
// ה-HP של מי שבפנים: מעל המד של הקובייה
function inside(u,cube){ $(`.tok[data-u="${u}"]`).style.display='none'; const p=$(`.plt[data-u="${u}"]`), q=$(`.plt[data-u="${cube}"]`), h=$('.hpb',q).getBoundingClientRect().height; p.style.left=q.style.left; p.style.top=parseFloat(q.style.top)-h*1.55+'px'; p.style.width=parseFloat(q.style.width)*.8+'px'; }
window.MOCK=async k=>{ await SC[k](); await wait(500); };
})();
