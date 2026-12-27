// מוקאפים למסך המחשב: ?o=a|b|c (כיוון) &m=1|2|j (1 נגד 1, 2 נגד 2, מסע) &s=1|2|3 (התור שלי, בחירת מטרה, יד של 7). רק תמונות, שום דבר לא לחיץ.
// הדמויות, הקלפים, היכולות, ה-HP, ה-AC והאחוזים מגיעים מהמשחק ומהמנוע.
{
const q=new URLSearchParams(location.search), O=q.get('o')||'a', M=q.get('m')||'1', SC=+(q.get('s')||1), DUO=M==='2', D=DUO?DC.duo:DC, E=D.engine, T=DC.str, icon=DC.icon, { cards, classes }=D, app=document.getElementById('app'), GW=E.W, GH=E.H, LV=8;
// ---------- המצב ----------
const S=DUO?E.create({ seed:3, teams:[['fighter','wizard'],['rogue','cleric']], log:1, pillars:[6,13,16,23] }):M==='j'?DC.journey.create(DC.journey.newRun(),0,5):E.create({ seed:3, first:0, cls:['fighter','wizard'], log:1 });
if(DUO) S.p=['fighter','rogue','wizard','cleric'].map(c=>S.p.find(P=>P.cls===c)); else if(M==='1') { S.pillars=[4,6,13,15]; }
const mine=w=>S.p[w].side===S.p[0].side, foes=S.p.map((P,w)=>w).filter(w=>!mine(w)), PAL=DUO?2:-1, lvl=M==='j'?3:LV;
const put=(w,pos,hp,hand,more)=>{ const P=S.p[w], K=classes[P.cls]; P.pos=pos; if(!K.monster){ P.lvl=lvl; P.max=K.hp+(lvl-1)*K.hpUp; } P.hp=Math.min(hp,P.max); if(hand) P.hand=hand; Object.assign(P,more||{}); };
const H4=['handaxe','hook','skull','brace'].filter(c=>cards[c]), H7=(DUO?['handaxe','hook','slam','heroism','potion','protection','action']:['handaxe','hook','slam','potion','brace','net','action']).filter(c=>cards[c]), fill=(l,n)=>{ for(const c of D.decks.fighter) if(l.length<n&&!l.includes(c)) l.push(c); return l.slice(0,n); };
put(0,DUO?17:M==='j'?13:9,DUO?58:71,SC===3?fill(H7,7):fill(H4,4),{slots:4}); if(M==='j') S.p[0].pos=17;
if(DUO){ put(1,7,44,['bolt','trip','help','oil','dagger']); put(2,21,41,['fireball','shieldspell','misty','lightning'],{slots:5}); put(3,8,63,['gbolt','command','mace','cure'],{slots:4}); } else if(M==='1') put(1,2,52,['fireball','shieldspell','misty','lightning','web'],{slots:5});
const st=(w,id)=>D.statuses[id]&&S.p[w].st.push({id,n:0,left:2,src:0}); if(DUO){ st(3,'prone'); st(2,'hasted'); } else if(M==='1') st(1,'slow');
S.turn=0; S.round=lvl; const me=S.p[0], TG=DUO?1:foes.find(t=>E.dist(S.p[t].pos,me.pos)<=3)??foes[0], name=w=>classes[S.p[w].cls].name;
const pc=p=>Math.round(p*100)+'%', axe=t=>E.odds(S,0,cards.handaxe,{t})?.atks?.[0]||{p:0}, can=foes.filter(t=>E.aim(S,0,cards.handaxe,t)!=='total'&&E.dist(S.p[t].pos,me.pos)<=(cards.handaxe.range||3));
// ---------- חלקים ----------
// הטקסט של הקלף כמו במשחק (מועתק מ-ui.js)
const num=s=>s.replace(/\u200e/g,'').replace(/([A-Za-z0-9}][.,:]) (?=[A-Z{])/g,'$1 \u200f').replace(/[+\u2212]?\d+d\d+(?:[+\u2212-]\d+)*(?:\+\d+d\d+)*|[+\u2212]\d+/g,m=>`<bdi>${m}</bdi>`);
const dstr=(d,p,x)=>d?`${d[0]}d${d[1]}${x?`+${x[0]}d${x[1]}`:''}${p?(p>0?'+':'−')+Math.abs(p):''}`:'';
function find(ops,k){ for(const o of ops||[]){ if(o[k]&&o.op!=='heal') return o; const q=find(o.on,k)||find(o.fail,k); if(q) return q; } return null; }
function describe(P,def){ const ops=def.ops||(def.react&&def.react.after)||[], o=find(ops,'d'), sc=o?E.scaled(P,def,o):{}, h=ops.find(x=>x.op==='heal'), w=def.text.includes('{w}')?E.scaled(P,null,E.strikeOp(P)):null;
  return num(def.text.replace('{m}',E.speed(P)+1).replace('{d}',o?dstr(sc.d,sc.plus,o.d2):'').replace('{n}',sc.count||'').replace('{w}',w?dstr(w.d,w.plus):'').replace('{h}',h?h.d[0]?dstr(h.d,E.healPlus(P,def,h)):E.healPlus(P,def,h)+' HP':'')); }
const costIc=c=>[...c].map(x=>`<span class="c-${x}">${icon(x)}</span>`).join(''), K0=classes[me.cls].slots?.kind||'slot';
const N=me.hand.length, okC=id=>cards[id].level<=lvl&&(cards[id].cost!=='r');
const card=(id,i=0)=>{ const c=cards[id], sel=SC===2&&id==='handaxe'; return `<button class="card ${c.level>lvl?'locked':okC(id)?'ok':''} ${sel?'sel':''}" style="--i:${i}">${DC.glass(c.icon,id)}<span class="nm">${c.name}</span><span class="lv">${c.level}</span>${c.range?`<span class="rg">${icon('range')}${c.range}</span>`:''}<span class="co">${costIc(c.cost)}${c.s?`<span class="sl c-s k-${K0}">1${icon(K0)}</span>`:''}</span>${O==='b'&&N===4?`<span class="tx">${describe(me,c)}</span>`:''}<span class="lock">${icon('lock')}</span></button>`; };
const hand=()=>`<section class="hand n${N}" style="--n:${N}">${me.hand.map(card).join('')}</section>`;
const bust=w=>`<span class="bust ${classes[S.p[w].cls].monster?'mon':''}">${DC.figure(S.p[w].cls)}</span>`, hp=w=>{ const P=S.p[w], p=P.hp/P.max*100; return `<span class="hp ${p<30?'low':''}"><i style="width:${p}%"></i><b>${P.hp}/${P.max}</b></span>`; }, ac=w=>`<span class="ac">${icon('shield')}<bdi>${E.AC(S.p[w])}</bdi></span>`;
const sts=w=>S.p[w].st.map(s=>D.statuses[s.id]).map(d=>`<i class="${d.bad?'bad':''}">${icon(d.icon)}</i>`).join('');
// סדר התורות: ב-2 נגד 2 מספר ליד כל דמות. ב-1 נגד 1 מיותר
const tag=w=>w===0?'<em>עכשיו</em>':DUO&&w===1?'<em class="nx">הבא</em>':'';
const unit=w=>`<div class="unit ${mine(w)?'m':'f'} ${w===0?'now':''}">${tag(w)}${bust(w)}<div class="ui"><div class="u1"><b>${name(w)}</b>${ac(w)}</div>${hp(w)}<div class="u2"><span class="sts">${sts(w)}</span>${classes[S.p[w].cls].monster?'':`<span class="hc">${icon('cards')}${S.p[w].hand.length}</span>`}</div></div></div>`;
const eco=()=>`<div class="eco">${[['a','Action'],['b','Bonus'],['m','Move'],['r','Reaction']].map(([k,n])=>`<span class="gem g-${k}"><span class="c-${k}">${icon(k)}</span><small>${n}${k==='m'?` ${E.speed(me)}`:''}</small></span>`).join('')}</div>`;
const pips=()=>{ const m=E.slotMax(me); return `<div class="pip k-${K0}"><b>${T.res[K0].name}</b><span>${[...Array(m)].map((_,i)=>`<i class="${i<me.slots?'':'no'}">${icon(K0)}</i>`).join('')}</span><bdi>${me.slots}/${m}</bdi></div>`; };
const adj=foes.some(t=>E.dist(S.p[t].pos,me.pos)===1), acts=()=>`<section class="acts"><button class="ab ok">${icon('m','c-m')}<span>Move</span></button>${classes[me.cls].actions.filter(a=>a.lvl<=lvl&&!a.lift).slice(0,5).map(a=>`<button class="ab ${a.range===1&&!a.pick&&!adj||a.id==='surge'?'off':'ok'}"><span class="cs">${costIc(a.cost)||icon(a.icon)}</span><span>${a.name}</span></button>`).join('')}</section>`;
const end=()=>`<button class="end"><b>סיום תור</b></button>`, tools=()=>`<div class="tools"><button aria-label="יומן">${icon('cards')}<span>יומן</span></button><button aria-label="תפריט"><b>☰</b></button></div>`;
const info=()=>{ const c=cards.handaxe, a=axe(TG); return `<section class="info"><div class="i1"><h3>Handaxe על ${name(TG)}</h3><button class="x">✕</button></div><div class="i2"><strong>${pc(a.p)}</strong><p>${costIc(c.cost)} ${describe(me,c)}</p></div><button class="go">לשחק</button></section>`; };
const pal=()=>DUO?`<div class="mate"><span class="fan">${S.p[PAL].hand.map((id,i)=>`<i style="--i:${i}">${DC.glass(cards[id].icon,id)}</i>`).join('')}</span><span>היד של ${name(PAL)}</span></div>`:'';
// ---------- הלוח. ב-ג הוא שוכב: הצד שלי מימין ---------
const LAND=O==='c', C=LAND?GH:GW, R=LAND?GW:GH, at=p=>{ const x=p%GW, y=p/GW|0; return LAND?[y,x]:[x,y]; };
const board=()=>`<div class="bd" style="--c:${C};--r:${R}">${[...Array(GW*GH)].map((_,p)=>{ const [x,y]=at(p), pl=S.pillars.includes(p), t=SC===2&&can.find(f=>S.p[f].pos===p), rng=SC===2&&!pl&&E.dist(p,me.pos)<=3&&p!==me.pos; return `<span class="cell ${(x+y)%2?'alt':''} ${pl?'pil':''} ${t?(t===TG?'tgt':'tgt2'):rng?'rng':''}" data-p="${p}" style="grid-area:${y+1}/${x+1}"></span>`; }).join('')}</div>`;
const V={
 // א. השולחן: לוח בפרספקטיבה, דמויות עומדות, יד כמניפה בקצה השולחן
 a:()=>`<div class="wood"></div><div class="stage"><div class="scene">${board()}</div></div><div class="lay"></div>
  <div class="fo">${foes.map(unit).join('')}</div><div class="my">${unit(0)}${DUO?unit(PAL):''}</div>${tools()}<div class="dock"><div class="lf">${eco()}${pips()}</div><div class="mid">${acts()}${hand()}</div><div class="rt">${end()}${pal()}</div></div>${SC===2?info():''}`,
 // ב. לוח השחקן: הלוח בכל הגובה, וכל מה שלוחצים עליו על משטח אחד לידו
 b:()=>`<div class="wood"></div><div class="bw">${board()}<div class="lay"></div></div><aside class="mat"><div class="us">${foes.map(unit).join('')}${unit(0)}${DUO?unit(PAL):''}</div><div class="rs">${eco()}${pips()}</div>${SC===2?info():acts()}${hand()}<div class="ft">${end()}${pal()}${tools()}</div></aside>`,
 // ג. הזירה: הלוח שוכב לרוחב כל המסך, HP על הדמויות, ופס אחד למטה
 c:()=>`<div class="hall"></div><div class="bw">${board()}<div class="lay"></div></div><div class="bar">${`<div class="who">${bust(0)}<div><b>${name(0)}</b><span>Level ${lvl}</span></div>${pips()}${tools()}</div>`}${SC===2?info():`<div class="do">${eco()}${acts()}</div>`}${hand()}<div class="fin">${end()}${pal()}</div></div>` };
app.innerHTML=`<div class="mk ${O} m${M} s${SC}">${V[O]()}</div>`;
// ---------- דמויות ועמודים עומדים, לפי המקום האמיתי של המשבצת על המסך ----------
const L=document.querySelector('.lay'), lr=L.getBoundingClientRect(), base=document.querySelector(`.cell[data-p="${GW*(GH-1)}"]`).getBoundingClientRect().width; const box=p=>document.querySelector(`.cell[data-p="${p}"]`).getBoundingClientRect(), H=[];
const stand=(p,h,html,cls,k=1)=>{ const r=box(p), s=O==='a'?r.width/base:1, hh=h*s; H.push(`<div class="st ${cls}" style="left:${r.left+r.width/2-lr.left}px;top:${r.bottom-r.height*(O==='a'?.3:.12)-lr.top}px;height:${hh}px;z-index:${10+Math.round(r.top)};--s:${s}">${html}</div>`); };
const u=O==='a'?base*1.12:O==='b'?Math.min(box(0).height*1.22,box(0).width*1.25):box(0).height*1.32;
S.pillars.forEach(p=>stand(p,u*(O==='a'?.62:O==='c'?.72:.8),DC.pillar(),'pl'));
S.p.forEach((P,w)=>{ const a=axe(w), onT=SC===2&&can.includes(w), t=onT?`<div class="tg ${w===TG?'':'dim'} ${O!=='a'&&at(P.pos)[1]===0?'lo':''} ${classes[P.cls].monster?'low':''}"><b>${pc(a.p)}</b>${a.cov?`<span>${icon('shield')}+${a.cov}</span>`:''}</div>`:''; stand(P.pos,u,`${t}<span class="rg0"></span>${DC.figure(P.cls)}${O==='c'?`<div class="hb ${mine(w)?'m':'f'}">${ac(w)}${hp(w)}<span class="sts">${sts(w)}</span></div>${tag(w)}`:''}`,`${mine(w)?'m':'f'} ${w===0?'now':''}`); });
L.innerHTML=H.join('');
if(SC===2){ const a=box(me.pos), b=box(S.p[TG].pos), X=r=>r.left+r.width/2-lr.left, Y=r=>r.top+r.height*.55-lr.top; L.insertAdjacentHTML('afterbegin',`<svg class="aim"><line x1="${X(a)}" y1="${Y(a)}" x2="${X(b)}" y2="${Y(b)}"/></svg>`); }
}
