import json, sys, pathlib
here=pathlib.Path(__file__).parent
res=json.loads((here/'results.json').read_text())

def cell(b,a):
    if a is None: return f'<td class="na"><s>{b}</s>…</td>'
    c='ok' if 45<=a<=55 else 'off'
    return f'<td class="{c}"><s>{b:.1f}</s>{a:.1f}</td>'
def baltable():
    rows=[('Fighter','fighter'),('Wizard','wizard'),('Rogue','rogue'),('Cleric','cleric')]
    h='<div class="scroll"><table class="bal"><thead><tr><th rowspan="2">מול</th><th colspan="2">Barbarian מנצח</th><th colspan="2">Druid מנצח</th></tr><tr><th>רגיל</th><th>קשה</th><th>רגיל</th><th>קשה</th></tr></thead><tbody>'
    for n,k in rows:
        h+=f'<tr><th><bdi>{n}</bdi></th>'+''.join(cell(res['before'][c][l][k],res['after'][c][l].get(k)) for c in ('barbarian','druid') for l in ('normal','hard'))+'</tr>'
    bd,ad=res['before']['bd'],res['after']['bd']
    h+='<tr><th><bdi>Barb</bdi> מול <bdi>Druid</bdi></th>'+''.join(cell(bd[l],ad.get(l)) for l in ('normal','hard'))+'<td colspan="2"></td></tr>'
    return h+'</tbody></table></div>'
def table(head,rows,cls=''):
    return f'<div class="scroll"><table class="{cls}"><thead><tr>'+''.join(f'<th>{x}</th>' for x in head)+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td>{x}</td>' for x in r)+'</tr>' for r in rows)+'</tbody></table></div>'

TAG={'s':'<i class="t s">SRD</i>','a':'<i class="t a">הותאם</i>','o':'<i class="t o">שלנו</i>'}
def cards(lst):
    h='<div class="scroll"><table class="cards"><thead><tr><th>Lvl</th><th>קלף</th><th>עולה</th><th>מה קורה</th><th>מקור</th></tr></thead><tbody>'
    for lvl,name,two,cost,text,tag in lst:
        h+=f'<tr><td class="n">{lvl}</td><td class="nm"><bdi>{name}</bdi>{" <b class=x2>×2</b>" if two else ""}</td><td class="c">{cost}</td><td>{text}</td><td>{TAG[tag]}</td></tr>'
    return h+'</tbody></table></div>'
def levels(lst):
    h='<ol class="levels">'
    for i,(text,tag) in enumerate(lst,1):
        h+=f'<li><span class="lv">{i}</span><span>{text}</span>{TAG[tag]}</li>'
    return h+'</ol>'

A='<b class="cost act">Action</b>'; B='<b class="cost bon">Bonus</b>'; R='<b class="cost rea">Reaction</b>'; AM='<b class="cost act">Action</b> <b class="cost mov">Move</b>'
def S(n): return f' <b class="cost slot">{n} Slot</b>'

barb_levels=[
 ('<bdi>Rage</bdi> (‏2 שימושים). <bdi>Unarmored Defense</bdi>: ‏AC 13. ‏<bdi>Greataxe</bdi> ו-<bdi>Handaxe</bdi>.','a'),
 ('<bdi>Reckless Attack</bdi>. ‏<bdi>Danger Sense</bdi>: Advantage ב-DEX Save.','s'),
 ('סאבקלאס (בסימולציה: <bdi>Berserker</bdi>, ‏<bdi>Frenzy</bdi>). עוד Rage (‏3).','a'),
 ('STR 18.','a'),
 ('<bdi>Extra Attack</bdi>. ‏<bdi>Fast Movement</bdi>: ‏Move 4 במקום 3.','a'),
 ('עוד Rage (‏4).','s'),
 ('<bdi>Instinctive Pounce</bdi>: כשמפעילים Rage, עד 2 משבצות חינם.','a'),
 ('STR 20.','a'),
 ('<bdi>Brutal Critical</bdi>: עוד d12 ב-Critical. נזק Rage +3, וההפחתה עולה ל-4.','a'),
 ('יכולת סאבקלאס (בסימולציה: <bdi>Retaliation</bdi>, מכה חוזרת ב-Reaction).','s'),
]
barb_cards=[
 (1,'Great Cleave',1,A,'צמוד. 2d8+STR נזק slashing.','o'),
 (1,'Twin Handaxes',1,A,'טווח 2. שתי התקפות, כל אחת 1d6+STR.','o'),
 (2,'Shove',1,B,'צמוד. STR Save. כשלון: נדחף משבצת ונופל Prone.','a'),
 (2,'Shrug It Off',1,R,'כשנפגעים: מפחית 1d8 נזק.','o'),
 (3,'Potion of Greater Healing',0,B,'מרפא 4d4+4.','s'),
 (3,'War Cry',0,B,'טווח 2. WIS Save. כשלון: Disadvantage בהתקפות שלו, בתור הבא שלו.','o'),
 (4,'Savage Leap',0,B,'קפיצה עד 3 משבצות. בתור הזה Melee מגיע עד 2.','o'),
 (5,'Javelin of Lightning',0,A,'טווח 4. DEX Save (‏DC 15). ‏7d6 lightning, הצלחה: חצי. (‏SRD: ‏4d6, ‏DC 13)','a'),
 (6,'Bone Breaker',0,A,'צמוד. 3d8+STR. אם פגע: CON Save, כשלון: בלי Move בתור הבא.','o'),
 (6,'Boots of Speed',0,B,'עוד 2 משבצות ב-Move, ל-3 תורות.','a'),
 (7,'Relentless Rage',0,B,'רק ב-Rage, פעם אחת במשחק: נזק שמוריד ל-0 משאיר 1 HP.','a'),
 (7,'Horn of Blasting',0,A,'טווח 2. CON Save (‏DC 15). ‏5d6 thunder, הצלחה: חצי. כשלון: נדחף.','a'),
 (8,'Earthsplitter',0,A,'טווח 2. DEX Save. ‏8d6 bludgeoning, הצלחה: חצי. כשלון: Prone.','o'),
 (9,'Belt of Giant Strength',0,B,'STR 25 עד סוף המשחק.','a'),
 (9,'Rampage',0,A,'צמוד. שלוש התקפות Greataxe.','o'),
 (10,'World Breaker',0,A,'צמוד. 6d12+STR.','o'),
]
dru_levels=[
 ('<bdi>Spellcasting</bdi>, ‏2 Spell Slots. ‏<bdi>Produce Flame</bdi> ו-<bdi>Quarterstaff</bdi>. ‏AC 16.','a'),
 ('<bdi>Wild Shape</bdi>: ‏<bdi>Wolf</bdi>, ‏2 שימושים.','s'),
 ('סאבקלאס (בסימולציה: <bdi>Circle of the Land</bdi>, ‏<bdi>Land’s Aid</bdi>). ‏Slots +2.','a'),
 ('<bdi>Black Bear</bdi>. ‏WIS 18.','a'),
 ('<bdi>Produce Flame</bdi> מתחזק לשתי קוביות. ‏Slots +2.','s'),
 ('<bdi>Wild Shape</bdi>: שימוש שלישי.','s'),
 ('<bdi>Primal Strike</bdi>: נזק נוסף בהתקפות נשק. ‏Slots +2.','a'),
 ('WIS 20. החיות גדלות: <bdi>Dire Wolf</bdi>, ‏<bdi>Brown Bear</bdi>.','a'),
 ('לחשים ברמה 5. ‏Slots +2.','a'),
 ('יכולת סאבקלאס (בסימולציה: <bdi>Nature’s Ward</bdi>, חצי נזק fire).','a'),
]
dru_cards=[
 (1,'Entangle',1,A+S(1),'שטח 2×2 בטווח 3, Concentration. מי שבפנים: STR Save, כשלון: Restrained. כל צעד בשטח עולה 2 Move.','a'),
 (1,'Healing Word',0,B+S(1),'מרפא 2d4+WIS, עד חצי מה-HP. פעם אחת במשחק.','a'),
 (2,'Thunderwave',1,A+S(1),'צמוד. CON Save. ‏4d8 thunder ונדחף 2, הצלחה: חצי. (‏SRD: ‏2d8)','a'),
 (2,'Vine Lash 🐾',1,B,'טווח 3. התקפת לחש, 3d6, ומושך 2 משבצות. עובד גם בצורת חיה.','o'),
 (3,'Spike Growth',1,A+S(2),'שטח 3×3 בטווח 4, Concentration. <b>2d4 על כל משבצת שנכנסים אליה</b>, וכל צעד עולה 2 Move.','a'),
 (3,'Moonbeam',0,A+S(2),'שטח 2×2, Concentration. CON Save, ‏4d10 radiant. אפשר להזיז ב-Bonus. (‏SRD: ‏2d10)','a'),
 (3,'Barkskin',0,B+S(2),'‏4 תורות: AC לפחות 20, ו-3 פחות נזק פיזי. (‏SRD: ‏AC 17 בלבד)','a'),
 (4,'Pounce 🐾',0,AM,'ריצה בקו ישר והתקפה.','o'),
 (5,'Call Lightning',0,A+S(3),'טווח 4, Concentration. DEX Save, ‏5d10, ובכל תור אפשר ברק נוסף ב-Action. (‏SRD: ‏3d10)','a'),
 (5,'Conjure Animals',0,A+S(3),'טווח 3, Concentration. להקה: DEX Save, ‏4d10, ובכל תור שוב ב-Bonus. (‏SRD: ‏3d10)','a'),
 (6,'Thick Hide 🐾',0,R,'כשנפגעים: מפחית 1d8+Level.','o'),
 (7,'Ice Storm',0,A+S(4),'DEX Save. ‏5d8+4d6, הצלחה: חצי. (‏SRD: ‏2d10+4d6)','a'),
 (7,'Conjure Woodland Beings',0,A+S(4),'Concentration. צמוד אליך בסוף תור: WIS Save, ‏5d8 force.','a'),
 (8,'Primal Roar 🐾',0,B,'טווח 3. WIS Save. כשלון: Disadvantage בהתקפות שלו.','o'),
 (9,'Insect Plague',0,A+S(5),'שטח 3×3, Concentration. CON Save, ‏4d10 piercing, גם ברגע ההטלה. זהה ל-Cleric.','a'),
 (10,'Mass Cure Wounds',0,A+S(5),'מרפא 5d8+WIS, עד חצי מה-HP. פעם אחת במשחק.','a'),
]
assert len(barb_cards)==16 and len(dru_cards)==16

# ---------- מוקאפים ----------
def pillar(): return '<div class="cell pil"><span></span></div>'
def board(cells):
    h='<div class="board">'
    for i in range(20):
        c=cells.get(i,{})
        if c.get('p'): h+=pillar(); continue
        h+=f'<div class="cell {c.get("k","")}">{c.get("h","")}</div>'
    return h+'</div>'
AXE='<svg viewBox="0 0 24 24"><path d="M5 20 16 8" stroke="#f4ecdb" stroke-width="2.4" stroke-linecap="round"/><path d="M12 4c4-2 9 1 9 7-3-2-5-2-7 0l-3-3c0-1 0-3 1-4z" fill="#e2b04f"/></svg>'
STAFF='<svg viewBox="0 0 24 24"><path d="M12 3v18" stroke="#f4ecdb" stroke-width="2" stroke-linecap="round"/><path d="M12 2l3 4-3 4-3-4z" fill="#63aeff"/></svg>'
BEAR='<svg viewBox="0 0 24 24"><g fill="#f4ecdb"><ellipse cx="12" cy="16" rx="6" ry="5"/><circle cx="5" cy="10" r="2.6"/><circle cx="9.5" cy="6.5" r="2.6"/><circle cx="14.5" cy="6.5" r="2.6"/><circle cx="19" cy="10" r="2.6"/></g></svg>'
DAG='<svg viewBox="0 0 24 24"><path d="M12 2l3 12h-6z" fill="#f4ecdb"/><path d="M7 15h10M12 15v6" stroke="#e2b04f" stroke-width="2.4" stroke-linecap="round"/></svg>'
def tok(icon,cls,hp): return f'<div class="tok {cls}">{icon}<em>{hp}</em></div>'
def bar(cur,mx,cls=''): return f'<div class="hp {cls}"><i style="width:{round(100*cur/mx)}%"></i><span>{cur}/{mx}</span></div>'
def pips(n,mx,cls): return f'<span class="pips {cls}">'+''.join(f'<i class="{"on" if i<n else ""}"></i>' for i in range(mx))+f'<em>{n}/{mx}</em></span>'
def card(lvl,name,cost,text,lock=''):
    l=f'<div class="lock">{lock}</div>' if lock else ''
    return f'<div class="card {"locked" if lock else ""}"><span class="clv">{lvl}</span><span class="cc {cost}"></span><h5><bdi>{name}</bdi></h5><p>{text}</p>{l}</div>'
def btn(t,sub,cls=''): return f'<div class="btn {cls}"><b>{t}</b><small>{sub}</small></div>'
def phone(foe,cells,me,buttons,hand,label):
    return f'''<figure class="phone" aria-label="{label}"><div class="screen">
<div class="panel foe">{foe}</div>{board(cells)}<div class="panel me">{me}</div>
<div class="turn"><b class="cost act">Action</b><b class="cost bon">Bonus</b><b class="cost mov">Move</b><b class="cost rea">Reaction</b><span class="end">סיום תור</span></div>
<div class="btns">{buttons}</div><div class="hand">{hand}</div></div><figcaption>{label}</figcaption></figure>'''

barb_phone=phone(
 '<div class="row"><b><bdi>Wizard</bdi></b><small>Level 6</small>'+pips(3,6,'slot')+'</div>'+bar(58,102,'red'),
 {5:{'p':1},6:{'p':1},13:{'p':1},14:{'p':1},1:{'h':tok(STAFF,'foe',58),'k':'tgt'},9:{'k':'go'},10:{'k':'go'},4:{'k':'go'},0:{'k':'go'},8:{'h':tok(AXE,'mine rage',61)},12:{'k':'go'},16:{'k':'go'}},
 '<div class="row"><b><bdi>Barbarian</bdi></b><small>Level 6</small>'+pips(3,4,'rage')+'</div>'+bar(61,78)+'<div class="chips"><span class="chip rage">Rage · עוד 2 תורות</span><span class="chip warn">Reckless: Advantage לשניכם</span></div>',
 btn('Greataxe','1d12+4','a')+btn('Handaxe','טווח 2','a')+btn('Reckless','פעיל','on')+btn('Rage','פעיל','off'),
 card(1,'Great Cleave','a','צמוד. 2d8+STR')+card(2,'Shove','b','דוחף ומפיל')+card(2,'Shrug It Off','r','מפחית 1d8')+card(5,'Javelin of Lightning','a','7d6, טווח 4'),
 'Barbarian ברמה 6, ב-Rage')

sp={'k':'spk','h':'<u>2d4</u>'}
dru_phone=phone(
 '<div class="row"><b><bdi>Fighter</bdi></b><small>Level 6</small>'+pips(2,4,'st')+'</div>'+bar(58,101,'red'),
 {5:{'p':1},6:{'p':1},13:{'p':1},14:{'p':1},0:sp,1:dict(sp),2:sp,4:dict(sp,h='<u>2d4</u>'+tok(DAG,'foe',58),k='spk tgt'),8:sp,9:sp,10:sp,17:{'h':tok(BEAR,'mine beast',14),'k':''},16:{'k':'go'},18:{'k':'go'},12:{'k':'go'}},
 '<div class="row"><b><bdi>Black Bear</bdi></b><small>Druid · Level 6</small>'+pips(4,6,'slot')+'</div>'+bar(14,19,'form')+bar(62,78,'small')+'<div class="chips"><span class="chip conc">◎ Spike Growth</span><span class="chip">Wild Shape 2/3</span></div>',
 btn('Bite + Claws','1d6+2 · 2d4+2','a')+btn('חזרה לאדם','Bonus','b'),
 card(2,'Vine Lash 🐾','b','מושך 2 משבצות')+card(6,'Thick Hide 🐾','r','מפחית נזק')+card(3,'Moonbeam','a','4d10, שטח',lock='🐾 בצורת אדם')+card(1,'Entangle','a','Restrained',lock='🐾 בצורת אדם'),
 'Druid ברמה 6, בצורת Black Bear')

tpl=(here/'page.html').read_text()
out=tpl.replace('{{BAL}}',baltable()).replace('{{BL}}',levels(barb_levels)).replace('{{BC}}',cards(barb_cards)).replace('{{DL}}',levels(dru_levels)).replace('{{DC}}',cards(dru_cards)).replace('{{BP}}',barb_phone).replace('{{DP}}',dru_phone).replace('{{OUT}}',res['out']).replace('{{S20}}',res['s20']).replace('{{AI}}',table(['בכל משחק','רגיל לפני','רגיל אחרי','קשה לפני','קשה אחרי'],res['ai'],'bal')).replace('{{SRD}}',table(['מה','אצלנו','SRD','בניסוי עם ערך ה-SRD'],res['gap'],'gap'))
assert '{{' not in out
(here/'index.html').write_text(out)
