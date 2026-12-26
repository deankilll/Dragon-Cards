# Barbarian ו-Druid: אבטיפוס

ניסוי בלבד, על בסיס 0.10.6. קוד המשחק ב-`game/` לא השתנה, והמקצועות עוד לא מופיעים במשחק (אין להם ממשק, אפקטים או אייקונים).

## מה יש כאן
- `src/ai.js`: ה-AI החדש. קוצים, Wild Shape, שבירת Concentration.
- `src/engine.js`: המנוע עם מה שחסר למקצועות החדשים.
- `src/data/barbarian.js`, `src/data/druid.js`: המקצועות. שאר הנתונים זהים ל-0.10.6.
- `barbarian.sets`, `druid.sets`: **המספרים הסופיים**. הם גוברים על המספרים שבקובצי המקצועות. הסקריפטים `ev`, `stats` טוענים אותם לבד.
- `before/`: ה-AI והמספרים מהסבב הקודם, להשוואה.
- `results/`: הפלט של ההרצות. `page/`: המקור של דף התוכנית.

לראות מה השתנה מול המשחק (מהשורש):
`git diff --no-index game/src/ai.js design/barb-druid-prototype/src/ai.js`, ואותו דבר ל-`engine.js`. נכון מול 0.10.6.

## איך מריצים
Node בלבד, בלי התקנות. להריץ מתוך התיקייה הזאת:

```
node ev.mjs druid 1000 normal                     # Druid מול ארבעת המקצועות, רגיל
node ev.mjs barbarian 600 hard                    # קשה, 6 דגימות
SM=20 node ev.mjs druid 200 hard                  # קשה, 20 דגימות
node ev.mjs barbarian 1000 normal "$(cat druid.sets)" druid        # אחד מול השני
node ev.mjs druid 1000 normal "zones.moon.d=[2,10]"                # ניסוי של מספר אחד
node stats.mjs normal 1000                        # כמה פעמים במשחק כל דבר קורה, וכמה נזק
node matrix.mjs 600 normal fighter-wizard cleric-wizard            # זוגות קיימים עם ה-AI החדש
bash abl.sh                                       # להחזיר כל חריגה מה-SRD לבד
```

המספר הוא אחוז הניצחונות של המקצוע הראשון. רגיל לוקח פחות מדקה, קשה כ-10 דקות ויותר. `matrix` לא טוען את קובצי ה-`.sets`, אז הוא מתאים רק למקצועות הקיימים.
עוד כלים: `diag.mjs` (פירוט קלפים ונזק), `search.mjs` ו-`mk.mjs` (החיפוש של מספרי ה-Druid), `smoke.mjs`, `unit.mjs`. ‏`smoke` לא טוען את קובצי ה-`.sets`: להריץ עם `SETS="$(cat druid.sets)"`.

## מספרים סופיים (אחוז ניצחונות)
רגיל: 1,000 משחקים לתא. קשה: 600, עם 6 דגימות. יעד: 45-55%.

| מול | Barbarian רגיל | Barbarian קשה | Druid רגיל | Druid קשה |
|---|---|---|---|---|
| Fighter | 46.6 | 47.2 | 46.6 | 49.4 |
| Wizard | 45.8 | 51.5 | **55.2** | **55.3** |
| Rogue | 51.4 | **63.8** | 45.1 | **56.0** |
| Cleric | 52.6 | 55.0 | 51.8 | 53.3 |

Barbarian מול Druid: **59.9** ברגיל, 54.5 בקשה. מודגש: מחוץ ליעד.

## מה דין החליט
1. Barbarian: ‏38 HP.
2. החריגות מה-SRD ב-Druid מתקבלות. איזון חשוב יותר מדיוק.
3. קודם מתקנים את היריב הקשה ואת המדידה שלו, בצ'אט נפרד.
4. אחרי זה: שבירת Concentration ב-AI גם למקצועות הקיימים, יחד עם איזון Cleric מול Wizard.
5. סאבקלאסים: יוחלט בהמשך. Berserker ו-Circle of the Land כאן רק לסימולציה.

## חשוב לדעת
- עם 6 דגימות היריב הקשה חלש מהרגיל, גם בין המקצועות הקיימים. לכן כל מספרי ה"קשה" כאן זמניים, ויש למדוד שוב אחרי סעיף 3.
- שבירת Concentration משנה זוגות קיימים: Cleric מול Wizard עלה ברגיל מ-53.7% ל-58.3% (600 משחקים, `results/existing-pairs.log`).
- Spike Growth ודחיפה לתוך קוצים עדיין כמעט לא תורמים.
