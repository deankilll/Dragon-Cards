# בונה את index.html. מספרים: res.json. ציורים: figs.js
import json,re,subprocess,pathlib
H=pathlib.Path(__file__).parent; R=json.loads((H/'res.json').read_text())
bd=lambda s:f'<bdi>{s}</bdi>'
F=[('fighter','Fighter'),('wizard','Wizard'),('rogue','Rogue'),('cleric','Cleric')]
def cell(x,e): return f'<td class="{"ok" if 45<=x<=55 else "off"}">{x:.1f}%<small>±{e}</small></td>'
def bal():
    h='<div class="scroll"><table class="bal"><thead><tr><th rowspan="2">מול</th><th colspan="2">א. ההמלצה</th><th colspan="2">ב. לפי הקשה</th></tr><tr><th>רגיל</th><th>קשה</th><th>רגיל</th><th>קשה</th></tr></thead><tbody>'
    for k,n in F: h+=f'<tr><th>{bd(n)}</th>'+''.join(cell(R[o][l][k],R[o]['e'+l]) for o in 'AB' for l in ('normal','hard'))+'</tr>'
    return h+'</tbody></table></div>'
def table(head,rows): return '<div class="scroll"><table><thead><tr>'+''.join(f'<th>{x}</th>' for x in head)+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td>{x}</td>' for x in r)+'</tr>' for r in rows)+'</tbody></table></div>'
T={'s':'<i class="t s">SRD</i>','a':'<i class="t a">הותאם</i>','o':'<i class="t o">שלנו</i>'}
A='<b class="cost act">Action</b>'; B='<b class="cost bon">Bonus</b>'; Re='<b class="cost rea">Reaction</b>'
levels=[('‏<bdi>Rage</bdi>, ‏2 שימושים במשחק. ‏<bdi>Unarmored Defense</bdi>: ‏AC 13.','a'),('<bdi>Reckless Attack</bdi>. ‏<bdi>Danger Sense</bdi>: ‏Advantage ב-DEX Save.','a'),('<bdi>Frenzy</bdi>: ב-Rage ועם Reckless, הפגיעה הראשונה בתור עושה עוד 2d6 (‏3d6 מרמה 9). עוד Rage (‏3).','a'),('‏STR 18.','a'),('<bdi>Extra Attack</bdi>: אחרי כל התקפה ב-Action, עוד מכת Greataxe. ‏<bdi>Fast Movement</bdi>: ‏Move 4.','a'),('עוד Rage (‏4).','a'),('<bdi>Instinctive Pounce</bdi>: כשמפעילים Rage, תזוזה חינם עד חצי Move (‏2 משבצות).','a'),('‏STR 20.','a'),('<bdi>Brutal Critical</bdi>: עוד קובייה ב-Critical Hit. ‏Rage: <bdi dir="ltr">+3</bdi> לנזק, ומוריד 4 במקום 3.','a'),('<bdi>Retaliation</bdi>: פגעו בך מצמוד? מחזיר מכת Greataxe ב-Reaction.','a')]
cards=[(1,'Wild Swing',1,A,'צמוד. ‏2d6+STR. עם Reckless: ‏3d6+STR.','o'),(1,'Hamstring Throw',1,A,'טווח 2. ‏2d8+STR. פגיעה: ה-Move הבא של היריב קטן ב-2.','o'),(2,'Shove',1,B,'צמוד. ‏STR Save. כישלון: דחיפה משבצת ו-Prone.','a'),(2,'Spite',1,Re,'אחרי שנפגעת: ‏1d8 פחות נזק, ו-Advantage להתקפה הבאה שלך.','o'),(3,'Feed the Fury',0,B,'ריפוי 4d4+4. אם Rage פעיל: עוד תור אחד שלו.','o'),(3,'War Cry',0,B,'טווח 2. ‏WIS Save. כישלון: ‏Poisoned, ‏Disadvantage להתקפות של היריב בתור הבא שלו.','o'),(4,'Crashing Leap',0,B,'קפיצה עד 2 משבצות, גם מעל עמוד. נחיתה צמוד ליריב: ‏DEX Save, ‏2d8. הצלחה: חצי.','o'),(5,'Javelin of Lightning',0,A,'טווח 4. ‏DC 15 DEX Save, ‏7d6 lightning. הצלחה: חצי.','a'),(6,'Bone Breaker',0,A,'צמוד. ‏3d8+STR. פגיעה: ‏CON Save. כישלון: בלי Move בתור הבא.','o'),(6,'Boots of Speed',0,B,'עוד 2 משבצות Move, ‏3 תורות.','a'),(7,'Relentless Rage',0,B,'צריך Rage. פעם במשחק: נזק שמוריד ל-0 משאיר 1 HP.','a'),(7,'Boulder Toss',0,A,'טווח 3. ‏DEX Save, ‏4d10. הצלחה: חצי.','o'),(8,'Earthsplitter',0,A,'טווח 2. ‏DEX Save, ‏8d6. כישלון: גם Prone. הצלחה: חצי.','o'),(9,'Rampage',0,A,'צמוד. עד 4 התקפות Greataxe. החטאה עוצרת.','o'),(9,'Endless Rage',0,B,'‏Rage בלי לשלם, גם כשאתה Winded. נמשך עד סוף המשחק. פעם במשחק.','o'),(10,'World Breaker',0,A,'צמוד. ‏6d12+STR.','o')]
assert len(cards)==16 and sum(c[2] for c in cards)==4
def cardt(): return '<div class="scroll"><table class="cards"><thead><tr><th>Lvl</th><th>קלף</th><th>עולה</th><th>מה קורה</th><th>מקור</th></tr></thead><tbody>'+''.join(f'<tr><td class="n">{l}</td><td class="nm">{bd(n)}{" <b class=x2>×2</b>" if x else ""}</td><td class="c">{c}</td><td>{t}</td><td>{T[g]}</td></tr>' for l,n,x,c,t,g in cards)+'</tbody></table></div>'
lev=lambda:'<ol class="levels">'+''.join(f'<li><span class="lv">{i}</span><span>{x}</span>{T[g]}</li>' for i,(x,g) in enumerate(levels,1))+'</ol>'
swap=[('Great Cleave','דומה ל-<bdi>Heavy Strike</bdi> של Fighter','Wild Swing','סיבה לבחור Reckless'),('Twin Handaxes','דומה ל-<bdi>Twin Javelins</bdi>','Hamstring Throw','עוצר את מי שבורח ממך'),('Shrug It Off','דומה ל-<bdi>Brace</bdi>','Spite','פוגעים בך, אתה מחזיר חזק יותר'),('Potion of Greater Healing','זהה לקלף של Fighter','Feed the Fury','הריפוי גם מאריך Rage'),('Savage Leap','כמעט לא שיחקו (‏59%), ודומה ל-<bdi>Battle Leap</bdi>','Crashing Leap','הנחיתה עצמה פוגעת (‏87%)'),('Horn of Blasting','הכי פחות שיחקו (‏56%)','Boulder Toss','אותו תפקיד, בלי חפץ קסם (‏67%)'),('Belt of Giant Strength','דומה ל-<bdi>Potion of Giant Strength</bdi>','Endless Rage','רגע שיא של המקצוע'),('Rampage','דומה ל-<bdi>Onslaught</bdi>','Rampage','החטאה עוצרת, אז Reckless חשוב')]
swapt=lambda:table(['היה','למה','עכשיו','מה זה נותן'],[(bd(a),b,f'<b>{bd(c)}</b>',d) for a,b,c,d in swap])+'<p>נשארו דומים לקלפים של אחרים: ‏<bdi>Boots of Speed</bdi> ו-<bdi>Javelin of Lightning</bdi>. הם חפצי קסם משותפים, ומשחקים בהם ב-80% ומעלה.</p>'
reck=lambda:table(['מצב','שווה','כדאי?'],[('HP מתחת ל-35%','<bdi dir="ltr">+6.3</bdi>','כן'),('רמה 6 ומעלה','<bdi dir="ltr">+5.9</bdi>','כן'),('בזמן Rage','<bdi dir="ltr">+3.1</bdi>','לרוב'),('בלי קלף Reaction ביד','<bdi dir="ltr">+3.1</bdi>','לרוב'),('עם <bdi>Spite</bdi> ביד','<bdi dir="ltr">+0.7</bdi>','תלוי'),('בלי Rage','<bdi dir="ltr">−0.7</bdi>','לרוב לא'),('היריב Prone (כבר יש Advantage)','<bdi dir="ltr">−3.3</bdi>','לא')])+'<p><b>בסך הכול:</b> כדאי ב-53% מהמצבים, וה-AI הרגיל בוחר בו ב-67%. כשהוא בוחר זה שווה ‏3.5 נקודות, וכשהוא מוותר זה היה מוריד 1.3. ברמה 2 הוא מוותר כמעט תמיד. היריב הקשה בוחר בו הרבה יותר, כמעט בכל תור צמוד, חוץ מאשר מול <bdi>Fighter</bdi>.</p>'
pol=lambda:table(['מי שמשחק','אחוז ניצחונות'],[('בוחר לפי המצב','<b>50.9%</b>'),('תמיד Reckless','48.2%'),('אף פעם לא','26.3%')])
def subs():
    D=[('berserker','Berserker','s','כל מה שיש לו הולך למכה אחת.','‏<bdi>Frenzy</bdi>: ב-Rage ועם Reckless, הפגיעה הראשונה בתור עושה עוד 2d6 (‏3d6 מרמה 9).','‏<bdi>Retaliation</bdi>: פגעו בך מצמוד? מחזיר מכת Greataxe ב-Reaction. עובד גם אחרי Reckless.','רמה 5. ‏Rage ב-Bonus, ‏Reckless, ואז שתי מכות Greataxe עם Advantage. הראשונה שפוגעת: ‏1d12+4+2 ועוד 2d6. עכשיו גם ליריב יש Advantage, ואין לך Spite.','קטן. בלי כפתור ובלי סימן חדש.'),
     ('juggernaut','Juggernaut','o','הלוח הוא הנשק.','ב-Rage, הפגיעה הראשונה בתור דוחפת משבצת, ואתה נכנס אחריה. אם אין לאן לדחוף: עוד 2d8.','הטחה בעמוד, בקיר או בקצה: ‏3d8.','רמה 5. היריב עם הגב לעמוד. ‏Rage, זזת כך שהעמוד מאחוריו, מכה ראשונה: ‏1d12+4+2 ועוד 2d8. המכה השנייה רגילה, והוא עדיין צמוד.','בינוני. דחיפה באמצע התקפה, וה-AI צריך ללמוד לכוון לעמודים.'),
     ('scar','Scarborn','o','כל פגיעה בך היא דלק.','כניסה ל-Rage נותנת לפחות צלקת אחת. כל פגיעה שספגת ב-Rage: עוד צלקת, עד 3. הפגיעה הראשונה בתור משתמשת בכולן: ‏1d10 לכל אחת.','הנזק של הצלקות גם מרפא אותך.','רמה 5. ספגת שתי פגיעות בתור של היריב, אז יש 3 צלקות. מכה: ‏1d12+4+2 ועוד 3d10, והצלקות מתאפסות.','בינוני. צריך מונה צלקות ליד הדמות.')]
    h=''
    for k,n,g,l,a,b,x,z in D:
        r=R['subs'][k]
        h+=f'<div class="lead"><h3>{bd(n)} {T[g]}</h3><p class="note">{l}</p><p><b class="k">רמה 3:</b> {a}</p><p><b class="k">רמה 10:</b> {b}</p><p><b class="k">תור לדוגמה:</b> {x}</p><p><b class="k">בנייה:</b> {z}</p><table class="bal"><thead><tr><th></th><th>רגיל</th><th>קשה</th></tr></thead><tbody>'+''.join(f'<tr><th>{bd(m)}</th>{cell(r["normal"][q],r["en"])}{cell(r["hard"][q],r["eh"])}</tr>' for q,m in F)+f'<tr><th>ממוצע</th>{cell(r["normal"]["all"],r["enall"])}{cell(r["hard"]["all"],r["ehall"])}</tr></tbody></table></div>'
    return h
build=[('1. מנוע, בלי מקצוע','<bdi>engine.js</bdi>, ‏<bdi>statuses.js</bdi>','‏Rage, ‏Reckless, ‏Winded, הארכת מצב, נחיתה שפוגעת, שרשרת התקפות','<bdi>dicetest.mjs</bdi>: כל הזוגות הקיימים זהים באותם seeds. ‏<bdi>test.mjs</bdi>','<b>בינוני:</b> נוגע בקוד של התקפה ונזק. ה-hash תופס כל שינוי'),
 ('2. נתונים','<bdi>data/barbarian.js</bdi> חדש, ‏<bdi>sim.mjs</bdi>','מקצוע, ‏16 קלפים, ‏10 רמות, <bdi>Frenzy</bdi> ו-<bdi>Retaliation</bdi> מסומנים בנתונים, טקסטים בלי "Berserker" ובלי "סאבקלאס"','<bdi>barbtest.mjs</bdi> חדש: כל קלף ויכולת. ‏<bdi>levelstest.mjs</bdi>, ‏<bdi>rollstest.mjs</bdi>','נמוך'),
 ('3. ‏AI','<bdi>ai.js</bdi>','מתי Reckless ומתי Rage. באבטיפוס כתוב השם של היכולת, במשחק זה חייב להיות דגל בנתונים','הזוגות הקיימים זהים. בחירה לפי מצב מנצחת "תמיד" ו"אף פעם"','<b>גבוה:</b> שינוי ב-<bdi>quick</bdi> משנה גם את היריב הקשה'),
 ('4. איזון','<bdi>reports/</bdi>, מספרים ב-<bdi>barbarian.js</bdi> בלבד','‏1,000 משחקים ברגיל, ‏600 בקשה עם 20 דגימות ומעלה, מול ארבעה','‏45-55%, עם טווח הטעות בדוח','<b>בינוני:</b> תלוי בתיקון של היריב הקשה'),
 ('5. ממשק','<bdi>figures.js</bdi>, ‏<bdi>icons.js</bdi>, ‏<bdi>strings.js</bdi>, ‏<bdi>ui.js</bdi>, ‏<bdi>ui.css</bdi>','דמות 2, זוהר, תג ADV רק כשליריב יש Advantage נגדך, משאב Rage, הסבר לפני Reckless, מקצוע חמישי במסך הבחירה','<bdi>barbui.mjs</bdi> חדש, ‏<bdi>uitest.mjs</bdi>, ‏<bdi>whyui.mjs</bdi>, ‏<bdi>textui.mjs</bdi>, ב-390 וב-1280','<b>בינוני:</b> חמישה מקצועות בשורה לא ייכנסו ב-390. צריך שתי שורות'),
 ('6. אפקטים וצליל','<bdi>fx.js</bdi>, ‏<bdi>sound.js</bdi>, ‏<bdi>cues.js</bdi>','‏Rage, סוף Rage, ‏Reckless, מכה ענקית','<bdi>fxtest.mjs</bdi>, ‏<bdi>pacetest.mjs</bdi>, ‏reduced motion','נמוך. ‏World Breaker צריך להיבחר לפי גודל הנזק, לא לפי שם'),
 ('7. מסירה','<bdi>registry.js</bdi>, ‏<bdi>CHANGELOG</bdi>, ‏<bdi>CLAUDE.md</bdi>','גרסה, קובץ, משחק שמור, קרדיט','כל הבדיקות, ומשחק מלא בלחיצות מול כל יריב','נמוך')]
buildt=lambda:'<div class="steps">'+''.join(f'<div class="lead"><h3>{a}</h3><p>{c}</p><p><b class="k">קבצים:</b> {b}</p><p><b class="k">בדיקות:</b> {d}</p><p><b class="k">סיכון:</b> {e}</p></div>' for a,b,c,d,e in build)+'</div>'
figs=subprocess.run(['node','-e',"require('vm').runInThisContext(require('fs').readFileSync(process.argv[1],'utf8'));console.log(JSON.stringify(['axe','mask','mane'].map(k=>barbSVG(k))))",str(H/'figs.js')],capture_output=True,text=True,check=True).stdout
FD=[('1. לוחם הפרווה','זקן, פרוות זאב וגרזן מורם. הכי קלאסי.'),('2. מסכת הגולגולת','קרניים, צבעי מלחמה ועיניים שבוערות. ב-Rage העיניים נדלקות.'),('3. הרעמה האדומה','לוחמת עם גרזן על הכתף, רגע לפני זינוק. ב-Rage הרעמה זוהרת.')]
figh=''.join(f'<figure>{s}<figcaption><b>{a}</b><br>{b}</figcaption></figure>' for s,(a,b) in zip(json.loads(figs),FD))
o=(H/'barb.html').read_text()
for k,v in dict(BBAL=bal(),OPTB=R['optB'],RECK=reck(),POL=pol(),FIGS=figh,SUBS=subs(),BL=lev(),BC=cardt(),SWAP=swapt(),MINPLAY='67',BUILD=buildt()).items(): o=o.replace('{{'+k+'}}',v)
css=(H/'style.css').read_text()+'''
td small{display:block;font-size:.7rem;font-weight:400;color:var(--dim)}
.figs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.figs figure{margin:0;background:var(--panel);border:1px solid var(--edge);border-radius:12px;padding:12px 8px}.figs svg{display:block;margin:0 auto;width:100%;height:clamp(150px,34vw,300px);overflow:visible}
.shots{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}.shots figure,.wide{margin:0}.wide{margin-top:20px}img{display:block;width:100%;height:auto;border:1px solid var(--edge);border-radius:12px}
.three{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(270px,1fr))}.three .lead,.steps .lead{margin:0}.three h3,.steps h3{margin:4px 0 8px}
.steps{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(290px,1fr))}
details{margin-top:56px;border:1px solid var(--edge);border-radius:12px;padding:0 16px}summary{min-height:56px;display:flex;align-items:center;justify-content:center;font:900 1.4rem var(--h);color:var(--dim);cursor:pointer}summary:focus-visible{outline:2px solid var(--gold)}.h{font-size:1.35rem;color:var(--gold)}
@media (max-width:640px){.shots{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.figs{gap:8px}.figs figcaption{font-size:.8rem}}
'''
b=dict(fighter=(46.6,49.4),wizard=(55.2,55.3),rogue=(45.1,56.0),cleric=(51.8,53.3))
db=table(['Druid מול','רגיל','קשה, ‏6 דגימות'],[(bd(n),f'{b[k][0]}%',f'{b[k][1]}%') for k,n in F])
out=f'''<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Barbarian ו-Druid: תוכנית</title><meta name="claude:search" content="Dragon Cards: תוכנית סופית ל-Barbarian, איזון, סאבקלאסים, מוקאפים, בנייה. Druid בהמתנה">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Assistant:wght@400;600;800&family=Frank+Ruhl+Libre:wght@700;900&display=swap" rel="stylesheet">
<style>{css}</style></head><body><main>
<h1>Barbarian: התוכנית</h1>
<p class="sub">‏Dragon Cards, רמות 1 עד 10, על <bdi>0.10.6</bdi>. תכנון בלבד, המשחק לא השתנה.</p>
<nav><a href="#bal">איזון</a><a href="#feel">Reckless ו-Rage</a><a href="#look">מראה</a><a href="#sub">Berserker</a><a href="#barb">המקצוע</a><a href="#build">בנייה</a><a href="#q">הוחלט</a><a href="#dru">Druid</a></nav>
{o}
<details id="dru"><summary>Druid, בהמתנה</summary><p class="note">כמו שהיה בסבב הקודם. לא נגעתי.</p>{db}{(H/'druid.html').read_text()}</details>
<p class="note">‏SRD: ‏System Reference Document 5.1 ו-5.2.1, ‏Wizards of the Coast, ‏CC-BY-4.0. {T['s']} כמו במקור. {T['a']} מה-SRD עם שינוי. {T['o']} מקורי. סימון המקור לפי מה שנרשם בסבב הקודם, לא נבדק שוב מול ה-PDF.</p>
</main></body></html>'''
assert '{{' not in out; (H/'index.html').write_text(out); print(len(out)//1024,'KB')
