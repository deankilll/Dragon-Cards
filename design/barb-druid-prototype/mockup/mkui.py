# מוקאפ בלבד: מזריק את ה-Barbarian לעותק של ממשק המשחק
import re,pathlib,json,shutil
S=pathlib.Path('/tmp/claude-0/s/773730345632/scratchpad'); U=S/'look/ui/src'; G=S/'wt/game/src'; B=S/'b6/src'
for f in ['engine.js','ai.js']: shutil.copy(B/f,U/f)
for f in ['ui.js','ui.css','icons.js','figures.js','strings.js']: shutil.copy(G/f,U/f)
d=(B/'data/barbarian.js').read_text()
TX={
 'greataxe':('axe','Melee: {w} נזק.'),'handthrow':('axe','Ranged: {d} נזק.'),
 'rage':('rage','עולה Rage אחד. ‏3 תורות: ‎+2 לנזק, ומכל פגיעת נשק נגדך יורד 3. נגמר גם בתור שלא תקפת ולא נפגעת. אחר כך Winded.'),
 'reckless':('reck','לפני ההתקפה הראשונה. ‏Advantage להתקפות Melee שלך בתור הזה. עד התור הבא שלך: ליריב Advantage נגדך, ואין לך Reaction.'),
 'cleave':('axe','Melee: {d} נזק. עם Reckless Attack: עוד 2d6.'),'haxes':('axe','Ranged: {d} נזק. פגיעה: ה-Move הבא של היריב קטן ב-2 משבצות.'),
 'shove':('fist','STR Save. כישלון: דחיפה משבצת אחת ו-Prone.'),'shrug':('fist','Reaction. אחרי שנפגעת: {r} פחות נזק, ו-Advantage להתקפה הבאה שלך.'),
 'bpotion':('potion','ריפוי {h}. אם Rage פעיל: עוד תור אחד.'),'warcry':('voice','WIS Save. כישלון: Poisoned.'),
 'sleap':('leap','קפיצה עד 2 משבצות, גם מעל עמוד. נחיתה צמוד ליריב: DEX Save, {d} נזק. הצלחה: חצי.'),
 'bjavelin':('bolt','DC 15 DEX Save: {d} נזק lightning. הצלחה: חצי.'),'bonebreak':('hammer','Melee: {d} נזק. פגיעה: CON Save. כישלון: בלי Move בתור הבא של היריב.'),
 'boots':('speed','Move גדול ב-2 משבצות, 3 תורות.'),'relent':('ward','צריך Rage. פעם אחת: נזק שמוריד אותך ל-0 משאיר לך 1 HP.'),
 'blast':('rock','DEX Save: {d} נזק. הצלחה: חצי.'),'quake':('rock','DEX Save: {d} נזק. כישלון: גם Prone. הצלחה: חצי.'),
 'belt':('rage','נכנסים ל-Rage בלי לשלם. הוא לא נגמר עד סוף המשחק.'),'rampage':('swords','עד 4 התקפות. החטאה עוצרת.'),'worldbreak':('axe','Melee: {d} נזק.'),
}
for k,(ic,tx) in TX.items():
    d,n=re.subn(r"(\{ id:'"+k+r"',)",lambda m:m[1]+f" icon:{ic!r}, text:{tx!r},",d,count=1); assert n,k
FT={'rageF':('rage','2 שימושים במשחק.'),'reck':('reck','Advantage ל-DEX Save, ו-Reckless Attack.'),'frenzyF':('axe','Rage נוסף. ‏Rage ו-Reckless יחד: עוד 2d6 לפגיעה הראשונה בתור.'),'asi4':('star','‎+1 לפגיעה, לנזק ול-DC.'),'extra':('swords','עוד התקפה, ועוד משבצת Move.'),'rage4':('rage','עוד Rage.'),'pounceF':('leap','Rage נותן גם חצי Move חינם.'),'asi8':('star','‎+1 לפגיעה, לנזק ול-DC.'),'brutal':('axe','עוד קובייה ב-Critical Hit, ו-Frenzy של 3d6.'),'retalF':('r','Reaction: פגעו בך מצמוד, מחזירים התקפה.')}
for k,(ic,tx) in FT.items():
    d,n=re.subn(r"(id:'"+k+r"',)",lambda m:m[1]+f" icon:{ic!r}, text:{tx!r},",d,count=1); assert n,k
ST={'rage':('rage','‎+2 לנזק. כל פגיעת נשק נגדך: 3 פחות.'),'reckless':('reck','Advantage להתקפות Melee שלך. ליריב Advantage נגדך, ואין לך Reaction.'),'winded':('down','אי אפשר להפעיל Rage עד סוף התור הבא.'),'spite':('fist','Advantage להתקפה הבאה שלך.'),'endless':('rage','ה-Rage לא נגמר.'),'hamstring':('axe','ה-Move הבא קטן ב-2 משבצות.'),'boots':('speed','Move גדול ב-2 משבצות.')}
h,t=d.split("Object.assign(DC.statuses,{")
for k,(ic,tx) in ST.items():
    t,n=re.subn(r"\b("+k+r":\{ )",lambda m:m[1]+f"icon:{ic!r}, text:{tx!r}, ",t,count=1); assert n,k
d=h+"Object.assign(DC.statuses,{"+t
sets=re.sub(r'\.(\d+)\.',r'[\1].',(S/'b6/barbarian.sets').read_text().strip())
d+='\n'+';'.join('DC.'+x for x in sets.split(';') if x)+';\n'
(U/'data/barbarian.js').write_text(d)
def sub(f,a,b):
    p=U/f; t=p.read_text(); assert t.count(a)>=1,(f,a[:60]); p.write_text(t.replace(a,b,1))
sub('icons.js',"\nconst I={","\nconst I={\n rage:'M5.500 1.500l4.200 7.500-1.700 13-4.500-10zM12.200 1l3.300 8.500-2.200 13.500-3.600-12zM19 2.500l1.800 9-4.300 10.500-1.500-10.500z', reck:'M10.500 2.500L4 5v6c0 5 2.500 9 7 11l1.200-5.500-3-3.500 2.800-4zM13.500 2.500L20 5v6c0 5-2.300 8.800-6.500 10.800l1.500-5.600-3-3.700 3-4z',")
s=(U/'strings.js').read_text(); s=s.replace("    stamina:{ name:'Stamina'","    rage:{ name:'Rage', cost:'1 Rage', none:'אין Rage פנוי', full:'כל ה-Rage פנוי', short:'אין Rage', tip:'כניסה ל-Rage עולה 1. מקבלים עוד 1 ברמות 3 ו-6.' },\n    stamina:{ name:'Stamina'",1); (U/'strings.js').write_text(s)
figs=(S/'look/figs.js').read_text()
p=U/'figures.js'; p.write_text(p.read_text()+"\n"+figs+"\n{ const f0=DC.figure; DC.figure=c=>c==='barbarian'?barbSVG(globalThis.BK||'axe'):f0(c); }\n")
p=U/'ui.css'; p.write_text(p.read_text()+"""
:root{--rage:#ff5a2e}
.c-s.k-rage,.sheet .c-s.k-rage{color:var(--rage)}.slots.k-rage b{color:#ffb49a}.slots.k-rage .pips{color:var(--rage);gap:3px}.slots.k-rage .pips .no .ic{stroke:#a8604a}
.tok.raging .fig{filter:drop-shadow(0 0 2px #ffd08a) drop-shadow(0 0 7px #ff5a2e) drop-shadow(0 3px 4px #000a)}
.tok.raging .in::before{border-color:#ff5a2e;box-shadow:0 0 14px 3px #ff5a2e,inset 0 0 10px #ff5a2e;background:#3a120a}
.tok .rp{position:absolute;top:calc(-1*min(23cqh,38cqw) - 2.4cqh);left:0;transform:translateX(-50%);display:flex;gap:2px;color:#ff7a4a;font-size:15px;z-index:3;direction:ltr;filter:drop-shadow(0 0 2px #000) drop-shadow(0 0 1px #000)}.tok .rp .no{opacity:.28}
.tok .ra{position:absolute;bottom:min(8cqh,13cqw);left:max(-9.5cqh,-14cqw);transform:translate(-50%,0);z-index:4;display:flex;gap:2px;align-items:center;white-space:nowrap;direction:ltr;border-radius:8px;padding:2px 5px 3px;font:800 11px/1.1 var(--f);box-shadow:0 0 0 2px #0b0a12}
.tok .ra.up{background:#6ff0cb;color:#0b2a24}.tok .ra.dn{background:#ffb457;color:#2c1500}.tok .ra .ic{font-size:14px}
""")
p=U/'ui.js'; t=p.read_text()
t=t.replace(".replace('{n}',sc.count",".replace('{r}',def.react?.reduce?dstr(def.react.reduce.d,0):'').replace('{n}',sc.count",1)
a="DC.ui={ get S(){return S}"; assert a in t
t=t.replace(a,"""const extra=()=>{ if(!V) return; for(const w of [ME,FOE]){ const k=tok(w); if(!k) continue; const P=V.p[w], r=P.st.find(s=>s.id==='rage'), mine=P.st.some(s=>s.id==='reckless'), his=V.p[1-w].st.some(s=>s.id==='reckless'); k.classList.toggle('raging',!!r); let h=''; if(w===FOE&&V.p[ME].st.some(s=>s.id==="reckless")) h+=`<span class="ra dn">${icon("sword")}ADV</span>`; let x=k.querySelector('.xx'); if(!x){ x=document.createElement('span'); x.className='xx'; k.append(x); } if(x.dataset.h!==h){ x.dataset.h=h; x.innerHTML=h; } } }; setInterval(extra,120);
DC.ui={ sync(){ sync(); for(const w of [ME,FOE]){ const k=tok(w); k.style.left=cx(V.p[w].pos)+"%"; k.style.top=cy(V.p[w].pos)+"%"; } extra(); }, get S(){return S}""",1); p.write_text(t)
p=S/'look/ui/sim.mjs'; t=p.read_text() if 'barbarian' in p.read_text() else p.read_text().replace("'data/cleric.js',","'data/cleric.js','data/barbarian.js',"); p.write_text(t)
