// מוקאפים 0.2 למסך המחשב: סידור אחד, שתי גרסאות. מצב נבחר ב-hash:  #f-1-1  =  גרסה (f שטוח, t הטיה) - קרב (1, 2, b בוס) - מצב
// מצבים: 1 התור שלי, 2 בחירת מטרה, 3 יד של 7, 4 קלף מוגדל, 5 היד של החבר מוגדלת, 6 התור של החבר
// מעבר עכבר על קלף, על היד של החבר ועל יריב (בבחירת מטרה) עובד באמת. שאר המסך תמונה. המספרים מהמנוע של המשחק.
// הציורים, חישוב הטקסט והחלקים הבסיסיים מ-mockups-desk-0.1/mock.js
{
const [O='f',M='1',s0='1',X]=location.hash.slice(1).split('-'), SC=+s0, TILT=O==='t', TEAM=M!=='1', D=TEAM?DC.duo:DC;
if(M==='b') D.classes.ogre=DC.classes.ogre;
const E=D.engine, T=DC.str, icon=DC.icon, { cards, classes, statuses }=D, app=document.getElementById('app'), GW=E.W, GH=E.H, LV=8;
// ---------- המצב ----------
const S=TEAM?E.create({ seed:3, teams:[['fighter','wizard'],['rogue','cleric']], log:1, pillars:[6,13,16,23] }):E.create({ seed:3, first:0, cls:['fighter','wizard'], log:1 });
if(TEAM){ const by=c=>S.p.find(P=>P.cls===c); S.p=['fighter','wizard','rogue','cleric'].map(by); if(M==='b'){ const g=by('cleric'); g.side=S.p[0].side; S.p=[S.p[0],S.p[1],g,{ ...structuredClone(S.p[2]), cls:'ogre', side:1-S.p[0].side, st:[], hand:[], hp:DC.classes.ogre.hp, max:DC.classes.ogre.hp }]; } }
else { S.pillars=[4,6,13,15]; S.wall=S.pillars.reduce((a,p)=>a|1<<p,0); }
const cur=SC===6?1:0, side=S.p[0].side, mine=w=>S.p[w].side===side, all=S.p.map((P,w)=>w), foes=all.filter(w=>!mine(w)), pals=all.filter(w=>mine(w)&&w!==cur), boss=w=>classes[S.p[w].cls].boss, name=w=>classes[S.p[w].cls].name;
const put=(w,pos,hp,hand,more)=>{ const P=S.p[w], K=classes[P.cls]; P.pos=pos; if(!K.boss){ P.lvl=LV; P.max=K.hp+(LV-1)*K.hpUp; } P.hp=Math.min(hp,P.max); if(hand) P.hand=hand; Object.assign(P,more||{}); }, st=(w,id)=>S.p[w].st.push({ id, n:0, left:2, src:0 });
const H4=['handaxe','hook','skull','brace'], H7=TEAM?['handaxe','hook','slam','skull','heroism','protection','potion']:['handaxe','hook','slam','skull','brace','potion','net'], WZ=['fireball','shieldspell','misty','lightning','web'].filter(c=>cards[c]);
const fill=(l,n)=>{ l=l.filter(c=>cards[c]); for(const c of D.decks.fighter) if(l.length<n&&!l.includes(c)) l.push(c); return l.slice(0,n); }, H0=SC===3||SC===4?fill(H7,7):fill(H4,4);
if(M==='1'){ put(0,9,71,H0,{ slots:4 }); put(1,2,52,WZ,{ slots:5 }); st(1,'slow'); }
if(M==='2'){ put(0,17,58,H0,{ slots:4 }); put(1,21,41,WZ.slice(0,4),{ slots:5 }); put(2,7,44,['bolt','trip','help','oil','dagger']); put(3,8,63,['gbolt','command','inflict','plague']); st(3,'prone'); st(1,'hasted'); }
if(M==='b'){ put(0,17,58,H0,{ slots:4 }); put(1,26,41,WZ.slice(0,4),{ slots:5 }); put(2,19,63,['gbolt','command','inflict','plague'],{ slots:4 }); put(3,7,118); }
if(X){ X.split('.').forEach((p,w)=>S.p[w]&&(S.p[w].pos=+p)); S.pillars=S.pillars.filter(p=>!S.p.some(P=>P.pos===p)); }   // רביעי ב-hash: מקומות אחרים, לבדיקת צפיפות
const HOT=M==='b'?[11,12,13,16,17,18].filter(p=>!S.pillars.includes(p)):[];   // איפה תרד המכה של ה-Ogre
S.turn=cur; S.round=LV; const me=S.p[cur], K0=classes[me.cls].slots?.kind||'slot';
const AX=cards.handaxe, axe=t=>E.odds(S,0,AX,{ t })?.atks?.[0]||{ p:0 }, can=SC===2?foes.filter(t=>E.aim(S,0,AX,t)!=='total'&&E.dist(S.p[t].pos,me.pos)<=AX.range):[]; let TG=can[0];
let hov=SC===4?1:-1, peek=SC===5?pals[0]:-1;
// ---------- טקסט של קלף, מועתק מ-ui.js ----------
const num=s=>s.replace(/\u200e/g,'').replace(/([A-Za-z0-9}][.,:]) (?=[A-Z{])/g,'$1 \u200f').replace(/[+\u2212]?\d+d\d+(?:[+\u2212-]\d+)*(?:\+\d+d\d+)*|[+\u2212]\d+/g,m=>`<bdi>${m}</bdi>`);
const dstr=(d,p,x)=>d?`${d[0]}d${d[1]}${x?`+${x[0]}d${x[1]}`:''}${p?(p>0?'+':'−')+Math.abs(p):''}`:'';
function find(ops,k){ for(const o of ops||[]){ if(o[k]&&o.op!=='heal') return o; const q=find(o.on,k)||find(o.fail,k); if(q) return q; } return null; }
function describe(P,def){ const ops=def.ops||(def.react&&def.react.after)||[], o=find(ops,'d'), sc=o?E.scaled(P,def,o):{}, h=ops.find(x=>x.op==='heal'), w=def.text.includes('{w}')?E.scaled(P,null,E.strikeOp(P)):null;
  return num(def.text.replace('{m}',E.speed(P)+1).replace('{d}',o?dstr(sc.d,sc.plus,o.d2):'').replace('{n}',sc.count||'').replace('{w}',w?dstr(w.d,w.plus):'').replace('{h}',h?h.d[0]?dstr(h.d,E.healPlus(P,def,h)):E.healPlus(P,def,h)+' HP':'')); }
const costIc=c=>[...c].map(x=>`<span class="c-${x}">${icon(x)}</span>`).join('');
const COST={ a:'Action', b:'Bonus Action', m:'Move', r:'Reaction' };
const card=(P,id,cls='',css='',big)=>{ const c=cards[id], k=classes[P.cls].slots?.kind||'slot', lock=c.level>LV; return `<div class="card ${lock?'locked':c.cost!=='r'?'ok':''} ${big?'zoom':''} ${cls}" style="${css}">${DC.glass(c.icon,id)}<span class="nm">${c.name}</span><span class="lv">${c.level}</span>${c.range?`<span class="rg">${icon('range')}${c.range}</span>`:''}<span class="co">${costIc(c.cost)}${c.s?`<span class="sl c-s k-${k}">1${icon(k)}</span>`:''}</span>${big?`<span class="tx">${describe(P,c)}</span><span class="ft">${lock?`נפתח ב-Level ${c.level}`:[...c.cost].map(x=>COST[x]).join(' + ')}</span>`:''}<span class="lock">${icon('lock')}</span></div>`; };
// ---------- היד: מניפה. הריווח מצטמצם כשיש יותר קלפים, והשכנים זזים הצידה מהקלף המוגדל ----------
const CW=106, BIG=226, ROOM=816;
const fan=()=>{ const h=me.hand, n=h.length, step=Math.min(CW-3,(ROOM-2*30-CW)/Math.max(1,n-1)); return h.map((id,i)=>{ const d=(n-1)/2-i, x=d*step, rot=d*1.7, y=d*d*.9; 
    if(i===hov){ const lim=(ROOM-BIG)/2; return card(me,id,'hot',`--x:${Math.max(-lim,Math.min(lim,x))};z-index:40`,1); }
    let px=x; if(hov>=0){ const lim=(ROOM-BIG)/2, bx=Math.max(-lim,Math.min(lim,((n-1)/2-hov)*step)), s=i<hov?1:-1, k=s>0?hov:n-1-hov, j=s>0?hov-i:i-hov, from=bx+s*(BIG/2+22), to=Math.max(s*from,((n-1)/2)*step+8); px=k>1?s*Math.min(to,s*from+(to-s*from)*(j-1)/(k-1)):s*Math.max(s*from,s*x); if(s*from>ROOM/2-80) px=s*Math.min(s*px,ROOM/2-80); }
    return card(me,id,SC===2&&id==='handaxe'&&cur===0?'sel':'',`--x:${px};--y:${y};--r:${SC===2&&id==='handaxe'?0:rot}deg;z-index:${10+i}`); }).join('')+h.map((id,i)=>`<i class="hit" data-h="${i}" style="--x:${((n-1)/2-i)*step};--sw:${step}"></i>`).join(''); };
// ---------- דמויות בפינות ----------
const bust=w=>`<span class="bust ${boss(w)?'mon':''} b-${S.p[w].cls}">${DC.figure(S.p[w].cls)}</span>`, hp=w=>{ const P=S.p[w], p=P.hp/P.max*100; return `<span class="hp"><i style="width:${p}%"></i><b>${P.hp}/${P.max}</b></span>`; }, ac=w=>`<span class="ac">${icon('shield')}<bdi>${E.AC(S.p[w])}</bdi></span>`;
const sts=w=>S.p[w].st.map(s=>statuses[s.id]).filter(Boolean).map(d=>`<i class="${d.bad?'bad':''}">${icon(d.icon)}</i>`).join(''), back=n=>`<span class="hc">${[...Array(n)].map(()=>'<i></i>').join('')}<b>${n}</b></span>`;
const NXT=cur?-1:M==='2'?2:M==='b'?1:-1;
const unit=w=>`<div class="unit ${mine(w)?'m':'f'} ${w===cur?'now':''}">${w===cur?'<em>עכשיו</em>':w===NXT?'<em class="nx">הבא</em>':''}${bust(w)}<div class="ui"><div class="u1"><b>${name(w)}</b>${ac(w)}</div>${hp(w)}<div class="u2">${boss(w)?`<span class="rdy">${icon('hammer')}מתכונן: Smash</span>`:mine(w)?'':back(S.p[w].hand.length)}<span class="sts">${sts(w)}</span></div></div></div>`;
const adj=foes.some(t=>E.dist(S.p[t].pos,me.pos)===1);
const kit=()=>{ const m=E.slotMax(me); return `<div class="eco">${[['a','Action'],['b','Bonus'],['m','Move '+E.speed(me)],['r','Reaction']].map(([k,n])=>`<span class="gem"><span class="c-${k}">${icon(k)}</span><small>${n}</small></span>`).join('')}</div><div class="pip k-${K0}"><b>${T.res[K0].name}</b><span>${[...Array(m)].map((_,i)=>`<i class="${i<me.slots?'':'no'}">${icon(K0)}</i>`).join('')}</span><bdi>${me.slots}/${m}</bdi></div>
  <div class="acts"><button class="ab"><span class="cs">${costIc('m')}</span><span>Move</span></button>${classes[me.cls].actions.filter(a=>a.lvl<=LV&&!a.lift).slice(0,5).map(a=>`<button class="ab ${a.range===1&&!a.pick&&!adj||a.id==='surge'?'off':''}"><span class="cs">${costIc(a.cost)||icon(a.icon)}</span><span>${a.name}</span></button>`).join('')}</div>`; };
const pal=w=>`<div class="pal">${unit(w)}<div class="mini" data-peek="${w}">${S.p[w].hand.map((id,i,a)=>`<i style="--i:${i-(a.length-1)/2}">${DC.glass(cards[id].icon,id)}</i>`).join('')}</div></div>`;
const PEEK=()=>peek<0?'':`<div class="peek ${cur===1?'R':''}"><b>היד של ${name(peek)}</b><div>${S.p[peek].hand.map(id=>card(S.p[peek],id,'','',1)).join('')}</div></div>`;
// ---------- הלוח ----------
const cell=p=>{ const x=p%GW, y=p/GW|0, pl=S.pillars.includes(p), t=can.find(f=>S.p[f].pos===p), rng=SC===2&&!pl&&E.dist(p,me.pos)<=AX.range&&p!==me.pos; return `<span class="cell ${(x+y)%2?'alt':''} ${pl?'pil':''} ${HOT.includes(p)?'hotz':''} ${t!==undefined?(t===TG?'tgt':'tgt2'):rng?'rng':''}" data-p="${p}"></span>`; };
const d20=`<svg class="deco" viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="62" cy="104" rx="46" ry="9" fill="#0007"/><g stroke="#1c0f0b" stroke-width="2.5" stroke-linejoin="round"><path d="M60 8L104 33V83L60 108L16 83V33Z" fill="#8a2430"/><path d="M60 8L104 33L87 78H33L16 33Z" fill="#b13a44"/><path d="M60 24L87 78H33Z" fill="#d35a5c"/><path d="M60 8V24M104 33L60 24L16 33M104 83L87 78L60 108L33 78L16 83" fill="none"/></g><text x="60" y="69" text-anchor="middle" font-family="Assistant" font-weight="800" font-size="25" fill="#ffe9c4">20</text></svg>`;
const candle=`<svg class="deco" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="38" r="38" fill="#ffc65a" opacity=".13"/><circle cx="60" cy="36" r="21" fill="#ffd880" opacity=".18"/><ellipse cx="60" cy="102" rx="40" ry="11" fill="#6f4c22" stroke="#1c0f0b" stroke-width="2.5"/><ellipse cx="60" cy="98" rx="31" ry="7" fill="#a97a3a"/><path d="M45 54H75V96C70 101 50 101 45 96Z" fill="#f0dfb8" stroke="#1c0f0b" stroke-width="2.5"/><path d="M45 55C50 60 52 66 53 74C56 66 60 60 75 56C70 49 50 49 45 55Z" fill="#fff3d2"/><path d="M60 14C68 28 70 34 67 41C64 48 56 48 53 41C50 34 55 28 60 14Z" fill="#f59a2c" stroke="#1c0f0b" stroke-width="2"/><path d="M60 27C64 34 65 38 60 43C55 38 56 34 60 27Z" fill="#fff0b0"/></svg>`;
const L=()=>document.querySelector('.lay');
function pieces(){ const lay=L(), lr=lay.getBoundingClientRect(), box=p=>document.querySelector(`.cell[data-p="${p}"]`).getBoundingClientRect(), H=[], rh=y=>TILT?box(y*GW).height:box(0).height, rim=document.querySelector('.bd').getBoundingClientRect().top;
  // גובה הדמות = גובה השורה שלה, אז היא לא עולה על מי שעומד מעליה ולא נחתכת בשורה העליונה. גם בוס: הוא רחב יותר, לא גבוה יותר
  const stand=(p,k,html,cls)=>{ const r=box(p), foot=r.bottom-r.height*(TILT?.07:.05), h=Math.min(r.height*k,foot-rim-2); H.push(`<div class="st ${cls}" style="left:${r.left+r.width/2-lr.left}px;top:${foot-lr.top}px;height:${h}px;z-index:${10+Math.round(r.top)}">${html}</div>`); };
  S.pillars.forEach(p=>stand(p,.86,DC.pillar(),'pl'));
  S.p.forEach((P,w)=>stand(P.pos,TILT?1.04:.98,`<span class="rg0"></span>${DC.figure(P.cls)}`,`${mine(w)?'m':'f'} ${w===cur?'now':''}`));
  if(SC===2){ const a=box(me.pos), b=box(S.p[TG].pos), mid=r=>[r.left+r.width/2-lr.left,r.top+r.height/2-lr.top], [ax,ay]=mid(a), [bx,by]=mid(b), up=Math.abs(ax-bx)<a.width*.4, ln=Math.hypot(bx-ax,by-ay), ux=(bx-ax)/ln, uy=(by-ay)/ln, cut=(r,k)=>k*Math.min(r.width/Math.max(.01,Math.abs(ux)),r.height/Math.max(.01,Math.abs(uy)))/2, x1=ax+ux*cut(a,1.02), y1=ay+uy*cut(a,1.02), x2=bx-ux*cut(b,.86), y2=by-uy*cut(b,.86), bow=up?a.width*.12:0, mx=(x1+x2)/2+bow, my=(y1+y2)/2-(up?0:a.height*.2), g=Math.atan2(y2-my,x2-mx), q=a.height*.15, tip=(d,k)=>`${x2-Math.cos(g+d)*q*k},${y2-Math.sin(g+d)*q*k}`;
    H.push(`<svg class="aim"><path class="u" d="M${x1} ${y1}Q${mx} ${my} ${x2-Math.cos(g)*q} ${y2-Math.sin(g)*q}"/><path class="o" d="M${x1} ${y1}Q${mx} ${my} ${x2-Math.cos(g)*q} ${y2-Math.sin(g)*q}"/><path class="tip" d="M${x2},${y2}L${tip(.55,1.5)}L${tip(-.55,1.5)}Z"/></svg>`);
    for(const t of can){ const r=box(S.p[t].pos), o=axe(t), L0=boss(t); H.push(`<div class="tg ${t===TG?'':'dim'}" data-t="${t}" style="left:${r.left-lr.left+r.width*.025}px;top:${r.top-lr.top+r.height*.06}px"><b>${Math.round(o.p*100)}%</b>${o.cov?`<span>${icon('shield')}+${o.cov}</span>`:''}</div>`); } }
  lay.innerHTML=H.join(''); }
function draw(){ const big=`<div class="big">${unit(cur)}${kit()}</div>`, small=pals.length?`<div class="pals">${pals.map(pal).join('')}</div>`:d20;
  app.innerHTML=`<div class="mk ${O} m${M} s${SC}"><div class="wood"></div><div class="inlay"></div><div class="stage"><div class="bd" style="--c:${GW};--r:${GH}">${[...Array(GW*GH)].map((_,p)=>cell(p)).join('')}</div></div><div class="lay"></div>
  ${foes.length>1?`<div class="cor tl">${unit(foes[0])}</div><div class="cor tr">${unit(foes[1])}</div>`:`<div class="cor tl">${unit(foes[0])}</div><div class="cor tr">${candle}</div>`}
  <div class="cor br">${cur===0?big:small}</div><div class="cor bl">${cur===0?small:big}</div>
  <div class="tools"><button aria-label="יומן">${icon('cards')}</button><button aria-label="תפריט"><b>☰</b></button></div><button class="end"><b>סיום<br>תור</b></button><section class="hand">${fan()}</section><div class="pk">${PEEK()}</div></div>`; pieces(); }
draw(); addEventListener('resize',draw); addEventListener('hashchange',()=>location.reload());
// ---------- מעבר עכבר ----------
const setH=i=>{ if(i!==hov){ hov=i; document.querySelector('.hand').innerHTML=fan(); } }, setP=w=>{ if(w!==peek){ peek=w; document.querySelector('.pk').innerHTML=PEEK(); } };
app.addEventListener('mousemove',e=>{ const h=e.target.closest('[data-h]'), k=e.target.closest('[data-peek]'), t=e.target.closest('[data-p]'); setH(h?+h.dataset.h:-1); setP(k?+k.dataset.peek:-1); if(t&&can.length>1){ const w=can.find(f=>S.p[f].pos===+t.dataset.p); if(w!==undefined&&w!==TG){ TG=w; draw(); } } });
}
