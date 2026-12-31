# מבנה, כלים ובדיקות

לפי נושא: מנוע, ממשק, AI, מסע 1, מסע 2, 2 נגד 2, אתר. בכל נושא הכותרות אומרות מאיזו גרסה השורות.
השורות הועברו מ-CLAUDE.md כמו שהן. כששורות סותרות, המאוחרת קובעת. כל הפקודות רצות מתוך `game/`.

שורות ישנות שכבר לא מדויקות:
- "הממשק וה-AI בנויים ל-1v1" (מנוע): מ-0.16 יש מסך ו-AI גם ל-2 נגד 2.
- היעדים של `journeysim.mjs` (מסע 1) ושל קרבות 1 ו-2 (מסע 2): היעדים בתוקף ב-CLAUDE.md.
- "לשחקן: טוטוריאל" (מסע 1): מ-0.21 השם הוא "אימון".
- כרזת הנזק (ממשק): מ-0.22 זה חלון אחד בסוף התור, `turnSums` ו-`summary`.

## מנוע

### כללי משחק
- דמות עם מקצוע ו-HP. גרסה ראשונה: Fighter נגד Wizard, בוחרים צד.
- בכל תור: Action אחד, Bonus Action אחד, Move אחד. Reaction אחד בין התורות. כל קלף עולה אחד מהם. לחשים חזקים עולים גם Spell Slot.
- שני הצדדים עולים רמה בכל תור, 1 עד 10. כל רמה פותחת יכולת או התקפה של המקצוע.
- חפיסה אחת לשחקן, כל הרמות מעורבבות. רמה כתובה על הקלף. קלף נעול נשאר ביד ונראה נעול.
- `level` נשמר בנתוני כל קלף, כדי שאפשר יהיה לחלק לכמה חפיסות בעתיד. לא לבנות את זה עכשיו.
- הגנות ממזל: החלפת קלפים ביד הפתיחה, והתקפה בסיסית שתמיד זמינה.
- לוח משותף 4×5, מתחילים בצדדים מנוגדים. Melee צמוד, Ranged ולחשים לפי טווח על הקלף.
- d20 בהתקפות גדולות, רגע מיוחד ל-20 ול-1.

### מבנה `game/`
- `src/data/*.js`: מקצועות, קלפים ומצבים. קלף חדש = שורה ב-`DC.addCards`. מקצוע חדש = קובץ עם `DC.addClass` + שורה ב-`ORDER` של `sim.mjs`.
- `src/engine.js`: כללים, בלי שמות של קלפים. כל פעולה היא generator שעוצר ל-Reaction. משבצת = `y*4+x`. ‏`S.p` הוא רשימת דמויות עם `side`, ועובד גם עם 4 דמויות (נבדק ב-`test.mjs`). הממשק וה-AI בנויים ל-1v1.
- הרכב החפיסה: `copies` ב-`DC.addClass` של המקצוע. בלי שורה = פעם אחת, 2 = פעמיים, 0 = נשאר בקוד ולא בחפיסה. ‏`DC.decks` נבנה מזה, תמיד 20 קלפים.
- סאבקלאס: כל יכולת, פעולה וקלף ששייכים אליו מסומנים `sub:'life'` ב-`data/cleric.js` (2 יכולות, פעולה אחת, 5 קלפים). סאבקלאס אחר יהיה מקצוע נגזר (`{...base,id,base,...}`) שמחליף בדיוק אותם. המנוע וה-AI לא מכירים את הסימון (נבדק ב-`clerictest.mjs`). מסך בחירה עוד לא קיים.
- על קלף או פעולה: `burn:1` = יוצא מהמשחק אחרי השימוש. ריפוי עם `cap:.5` נעצר בחצי מה-HP וחסום מעליו (`healRoom`, `healPlus`). יכולות: `healer` (2 + רמת הלחש לריפוי), `holy` (קוביות d8 בפגיעת נשק, פעם בתור). מצבים: `deathWard`, ‏`foeTick.r` (רק עד המרחק הזה), `bySrc` (הזמן נספר בסופי התור של מי שהטיל), `look` (סוג האפקט). שטח: `foes:1` = פוגע רק ביריבים (`harms`).
- סבב 16 (`DC.rules.clear`): רק העמודים יורדים (`clearBoard`). אזהרה בתחילת סבב 15, רק אם יש עמודים.
- עמוד שיורד (סבב 16 או Falling Pillar): `unwall` ב-`engine.js` מוסיף את המשבצת לכל שטח שהצורה המלאה שלו (`z.full`) מכסה אותה, בלי נזק. שטח בלי `full` (שמירה מ-0.11.1) משוחזר מהצורה. סימון של `mark` (‏`warn`) לא מתמלא.
- משאב של מקצוע: `slots:{start,kind,keep}` ב-`DC.addClass`, `slots` ב-feature, `s:1` על קלף, `P.slots`. ‏`kind` בוחר טקסטים (`DC.str.res`), אייקון וצבע (`.k-<kind>`): `slot` = Spell Slots, `stamina` = Stamina. `keep:1` = ה-AI שומר לקלפים חזקים.
- שני עותקים ביד הם אותו id. מהממשק נשלח גם `i`, המקום ביד, ו-`E.mulligan` מקבל מקום או id.
- על קלף: `range` 1-4, ו-`pick` כשבוחרים משבצת (`zone`, `charge`, `tele`, `leap`). `place:1` = עמוד לא חוסם (מניחים על הלוח או שולחים משהו אחר). שטחים על הלוח: `DC.zones` ב-`statuses.js`.
- כמה צריך להוציא: רק `E.odds(S,w,def,{to,t,ops,opp})` ב-`engine.js` מחשב (עם `hitNeed`, ‏`chance`, ‏`critOn`, ‏`hitBonus`, ‏`imgNeed`, שגם ההתקפה עצמה קוראת). `oddsText` ב-`ui.js` רק מנסח. האירועים `roll` ו-`save` נושאים `need`. סוג אפקט חדש שמגלגל = שורה ב-`odds` (נבדק ב-`oddstest.mjs` על כל פעולה חוקית במשחקים שלמים).
- Advantage ו-Disadvantage: הכלל רק ב-`edgeWhy` ו-`saveWhy` ב-`engine.js`. `edge` והתצוגה קוראים משם, והאירועים `roll` ו-`save` נושאים `ed`. מצב חדש עם `adv`/`dis` מוסבר לבד (`whytest.mjs`, `whyui.mjs`).
- Prone: ‏`closeFoeAdv` ו-`farFoeDis`. ‏`closeBy(op,מרחק)` ב-`engine.js` הוא המקום היחיד שמחליט מה "צמוד", וגם `ai.js` קורא אותו.
- הטלות נזק: `roll` רושם את הקוביות ל-`parts`, והאירוע `pool` יוצא מ-`hurt` לפני `cut` ו-`dmg`. נרשם רק כש-`S.ev` קיים. מקור נזק חדש חייב להעביר `parts` (נבדק ב-`dicetest.mjs`).
- תזוזה באמצע פעולה: ה-op ‏`slip` שואל `{k:'step',opts}`, והתשובה משבצת או null (משבצת 0 היא תשובה תקינה). `shade:1` עם `pick:'tele'` = רק משבצת עם Total Cover.
- Critical Hit לפי סבב: `DC.rules.critFull:5`. לפניו חצי מהמקסימום לכל קבוצת קוביות, מעוגל למטה, והחלק נושא `half:1`.
- Critical Hit: ‏`critRoll` ב-`engine.js`, לקוביות של נשק, קלף, מצב ו-Blessed Strikes. מטיל פעם אחת ומוסיף ל-`parts` חלק `{k:'max',of,d,n}`. ‏Sneak Attack (מ-0.16): פי שניים קוביות, בלי `max`. ‏`critDice` (Vorpal, ‏Mace of Smiting) נשאר הטלה נוספת. ה-AI לא סופר קריטי בנזק הצפוי, אז אין שם מה לעדכן. בדיקה מול גרסה קודמת מ-git: `node critsame.mjs [ref] [duel|journey|duo]` (כדקה, משווה עד הקריטי הראשון).

### 2 נגד 2 (מ-0.16 במשחק)
- **1 נגד 1 והמסע לא משתנים**: `node sametest.mjs` משווה 1,252 משחקים (1 נגד 1 ל-0.14.1, המסע ל-0.14.2) (`SHOW=1` מדפיס hashes חדשים, `ONLY=duel|journey`).
- Half Cover מדמות: `soft` ו-`softBy` ב-`engine.js` (עמוד או דמות עומדת בקו, `screen`). לפגיעה ול-Save קוראים להם. ‏`cover` = עמודים בלבד, ומשמש ל-Total Cover, ‏Hide ו-Shadow Step.

### מבנה חדש ב-0.22
- מרחק, קו וצמידות אל דמות גדולה: רק `E.spot`, ‏`E.on`, ‏`E.beside`, ‏`E.under` ב-`engine.js`. לא לקרוא `P.pos` של הדרקון. ‏`E.air(P)` = באוויר, `E.border(P)` = גבול השלב, `P.ph` = השלב.

### מבנה חדש ב-0.21
- ריפוי: `heal` ב-`engine.js` שולח `parts`, ‏`all` (הסכום המלא) ו-`lim` (`half` או `full`, כשנעצר). הציור: `rollPool` עם `heal:1`.
- Sneak Attack: הסיבה רק מ-`E.sneakWhy` (`near`, `pal`, `adv` או null). התג: `sneakTag` ב-`ui.js`.
- `slots.tip` על מקצוע = הסבר אחר למשאב. ‏`jwizard` עם עותק משלו של היכולות, בערכים של 0.20.
- סימון (`warn`) של מי שנפל נעלם, רק ב-`TEAM`. ‏`all:1` על `fall` = פוגע בכל מי שבסימון, באותה הטלת נזק.

### מבנה חדש ב-0.19
- `reinforce` ב-`engine.js`: אירועי `gone` (מתים יורדים, `P.gone`), `join` (מהקצה), `march` (הליכה בלי Opportunity Attack) והקפה של הגיבור. ‏`holds` = מי תופס משבצת: גופה של מפלצת לא.
- `clear:1` על פעולה = אסור דמות על הקו (`inLine`, סיבה `total`). `shot` = ציור החפץ שעף ב-`fx.js`.

### מה השתנה ב-0.10.3 (ציד באגים, `reports/bughunt-0.10.3.md`)
- פעולה שמצב נותן (`grant`) זמינה רק מהתור שאחרי ההטלה (`tused[id]=2`, סיבה `next`).
- נזק ש-Reaction ספגה כולו: אירוע `blocked` עם `all:1`, ולא `dmg` עם 0.
- `halved` ב-`engine.js` הוא המקום היחיד של חצי נזק ו-Evasion.

### בדיקות וכלים
- `node test.mjs` (כללים)
- `node covertest.mjs` (מחסה ופיצול Move בלחיצות, שני הגדלים)
- `node copytest.mjs` (שני עותקים ביד בלחיצות)
- `node staminatest.mjs` (Stamina, ו-Shield שלא הוצע ביומן)
- `node trace.mjs <seed> <מי מתחיל>` (משחק כתוב)
- `node roguetest.mjs` (כללי Rogue, ה-AI שלו, ו-Fighter נגד Wizard זהה ל-0.8)
- `node clerictest.mjs` (כללי Cleric וה-AI שלו)
- `node dicetest.mjs` (אותו seed = אותו משחק, וסכום הקוביות = הנזק. שינוי מכוון בחוקים, במספרים או ביריב: `SHOW=1` מדפיס hashes חדשים)
- `node hunttest.mjs` (טקסט מול מנוע לכל קלף, מצב ומשך)
- `node huntgames.mjs [400] [12] [400]` (כל הזיווגים ברגיל, בקשה ובמהלכים אקראיים: קריסות ומצבים בלתי אפשריים)
- `node oddstest.mjs [10000]` (הסיכוי המוצג מול הטלות אמיתיות)
- `node logtest.mjs` (המסך והיומן שווים למנוע)

## ממשק

### עיצוב ומוקאפים
- עיצוב שנבחר לשלב 3: כיוון ד (מיניאטורות במבוך) עם קלפי ויטראז' של כיוון ו. מקור: `design/mockups-3d-0.2/` (`worlds.js` dungeon, `cards.js` STY.f).
- מוקאפים ישנים: `design/mockups-0.1/`, `design/mockups-3d-0.2/`. לא קוד המשחק.

### מבנה `game/`
- `src/ui.js`, `ui.css`, `strings.js`, `icons.js`, `figures.js`: ממשק.
- `src/cues.js`: גשר בין הממשק לאפקטים ולצלילים. `ui.js` קורא ל-`tell` על כל אירוע, ו-`fx.js` (‏canvas אחד) ו-`sound.js` (‏Web Audio) נרשמים ב-`DC.cues.hear`. המנוע לא מכיר אותם. האפקט והצליל נבחרים לפי סוג הנזק או הפעולה בנתונים, אף פעם לא לפי קלף. סוג נזק חדש = שורה ב-`C` וב-`HIT` של `fx.js` ושורה ב-`KIT` של `sound.js` (נבדק ב-`fxtest.mjs`).
- דרגות פגיעה: רק ב-`src/impact.js` (`DC.impact`). ‏`ui.js`, ‏`fx.js` ו-`sound.js` קוראים `e.tier` ו-`e.weak` מהאירוע `dmg`, וגם התלת-ממד יקרא משם.
- טקסט של קלף, פעולה או מצב: `text` = קודם מה קורה, אחר כך התנאי. `more` = פרט נדיר, נפתח בכפתור המידע (`moreOf` ב-`ui.js`, שמוסיף לבד הסבר ל-Prone, ‏Restrained ו-Blinded). ‏`hunttest.mjs` בודק את שניהם יחד.
- בלי גלילה: הגדלים של מסכי הפתיחה, המפה והסוף לפי `dvh`, בסוף `ui.css` וב-`desk.css`. מסך חדש: להוסיף ל-`fittest.mjs`. גרירה מותרת רק ברשימה שנגללת (`body` עם `touch-action:none`).
- `reveal` ב-`ui.js` = היד אחרי ההחלפה. בוס: לא מקבל `snug`, ובמחשב `HEAD` ב-`desk.js` = המקום לראש מעל הלוח.
- המדריך: `src/guide.js` (`DC.guide.say({key,text,at,keep,btn,side})`) מצייר ומוצא מקום שלא מסתיר את המטרה (`at`) ואת `keep`. הסבר חדש בקרב = שורה ב-`TIP` וב-`TIPS` של `journey-ui.js` וטקסט ב-`j.tip`. סימון (`hint`, ‏`fresh`) הוא outline פנימי, כדי שלא ייחתך ביד ובפאנל.
- היכולות והקלפים ביד נשארים אותו אלמנט בין ציורים (`keyed` ב-`ui.js`), ובחירה שנפתחה כשלא יכולתי לשחק נבנית מחדש (`revive`).
- טקסט של מצב כתוב מצד מי שהוא עליו. כשזה היריב, `DC.str.whose` מחליף את "שלך" ו"של היריב".
- מסך הרמות (`levels` ב-`ui.js`) נבנה מ-`features`, ‏`hp`, ‏`hpUp` ו-`slots` של המקצוע. בלי טקסט משלו.

### 2 נגד 2 (מ-0.16 במשחק)
- מראה (מ-0.16.5, כל המצבים): צבעים, חומרים, מסגרות וגופנים רק ב-`:root` של `src/look.css`, בלי קובצי תמונה (האבן היא SVG קטן בתוך ה-CSS). מסך חדש לוקח משם ולא מגדיר צבע חדש. אותו `build` ואותו `panel` ב-`ui.js` לכל המצבים. קלף נעול או חסום = `.lock`.
- מסך המחשב (מ-900px, כל המצבים): `src/desk.css` (הכול בתוך media) ו-`src/desk.js` (`DC.desk`), ללוח 4×5 ו-5×6. יחידת הגודל `--z` = פיקסל אחד במסך 1440x900. `size` קובע `--gw --gh --gf --cw --hw` על `.game`, והדמויות, המדים והאפקטים ממוקמים מאותם מספרים (`at`, ‏`box`). רק `.floor` מוטה. ‏`spot` = מקום קלף במניפה, `fan` = גודל וצעד, `dress` = מה חסר לקלף, `zoom` = ריחוף (עכבר בלבד), `fit` = הגובה שנשאר לחלון הצד. ב-1 נגד 1 ובמסע (`.mono`): היומן `.jrn` משמאל, היריב למעלה מימין, אני למטה מימין, והאזהרה `.mnote` בעמודה הימנית.
- מספר נזק, "החטאה" וקוביות קטנות: ‏`bodyOf` ו-`onBody` ב-`ui.js` הם המקום היחיד שמחליט איפה, על גוף הדמות ומעל המד.
- `keyed` מחליף ילד אחרי ילד (`kids`) ולא `innerHTML`: ריקון של קלף באמצע לחיצה מבטל אותה בדפדפן.
- תג ADV או DIS: ‏`edgeOf` ו-`edgeMarks` ב-`ui.js` (בכל `paint`), ועל יריב בלוח `tags` ב-`duo-ui.js` (`.ed`). הסימן הוא `m` מ-`E.odds`, כלומר `edgeWhy`. צבעים: `--adv`, ‏`--dis`.
- זירה: `src/arena.js` (`DC.arena`: ‏`html`, ‏`bind`, ‏`pillars`), השמות ב-`T.arena.names` לפי הסדר של `rules.layouts`. נשמר הסידור עצמו ב-`dragon-cards-arena`. אקראי = `pillars` לא נשלח למנוע, אז אותו seed נותן אותו משחק. המסע לא קורא משם.
- כפתורים בטלפון: `tight`, אז `packed`. הקלף הגדול במחשב (`.zc`) שוכב בגובה היד: אסור שיעלה מעל הלוח.
- `node fittest.mjs [תיקייה|-] [390x560,...]` (כ-30 שניות לגודל): כל מסך בלי גלילה, כפתורים 44px, בלי סימון, לחיצה ארוכה. ‏`node mulltest.mjs [תיקייה|-]`: יד הפתיחה אחרי החלפה. ‏`node bosstest.mjs [תיקייה|-] [גדלים]`: גודל הבוס בכל משבצת ובתנועה.
- `node arenatest.mjs [תיקייה|-] [390x844,...]` (כדקה, 6 גדלים): תגים מול `edgeWhy`, זירות, Move ושמות, דילוג בשיעור, קלף גדול במחשב. ‏`node arenasim.mjs [1000] [200] [300] [reports/x.md]`: אחוזי ניצחון לפי מקצוע בכל זירה (רגיל, קשה, 2 נגד 2).
- `node looktest.mjs [תיקייה|-] [390x844,1440x900]` (כדקה, 5 גדלים): מספרים על הדמות שנפגעה, Move אחרי Charge, חלונות אטומים, אזהרה מחוץ ללוח, "רמה" על קלף נעול, אותם חומרים בכל מצב, שינוי גודל ב-1 נגד 1.
- `node desktest.mjs [תיקייה|-] [hd,desk,wide,full,ultra,pad]` (כ-40 שניות): הטיה מול DOM, שום דבר לא זז כשנפתח חלון, ריחוף ומגע, Reaction, סוף, שינוי גודל באמצע קרב. ‏`node handtest.mjs [תיקייה|-]` (כ-25 שניות): היד עם 4-8 קלפים בכל המקצועות והמצבים.
- היד (מ-0.16.4, כל המצבים): `hand` ב-`ui.js`. הסדר על המסך, ב-DOM וב-`data-i` = הסדר ב-`P.hand`: הישן משמאל, החדש מימין ולמעלה. אסור למיין. `r0` אפשר עכשיו, `r1` פתוח, `r2` נעול: רק מראה. ‏`cov` = קלף מכוסה, `--vis` = כמה רואים ממנו, ‏`nameFit` = גודל השם (13 עד 11px, עד 3 שורות, שבירה בין מילים), ו-`nn` = מילה לא נכנסת, אז ציור בלי שם. ב-1 נגד 1 ובמסע לפחות `STEP` ‏35px מכל קלף, ומעבר לזה היד נגללת לקצה הימני (לא בזמן שהאצבע עליה).
- HP ו-AC על הדמויות (מ-0.16.3, כל המצבים): `.plates` ו-`plate` ב-`ui.js`. ‏`.hpb` = המד (`i` = המילוי, `b` = המספר), `.acb` = המגן, `s` = HP זמני. הגדלים בסוף `ui.css`: `--bh` עובי, `--bz` = הגובה שהמד תופס בתחתית המשבצת (הדמות והסימנים עומדים מעליו), `--sw` מגן. ‏`.tok` הוא בגובה המשבצת, ו-`.in` = גובה הדמות באחוזים ממנה. ‏`snug` = שכן מעל או שורה עליונה, `tagd` = תגית סיכוי מעל, `nar` = בוס עם שכן בצד. תגית סיכוי שאין לה מקום מעל הדמות: `.tag.tin`.
- שכבות: `.board` הוא `isolation:isolate`, אז שום דבר שעל הלוח לא עולה מעל `.dice` ו-`.pool.big` (20) או ההודעות. ‏`clearFls` מוריד מספרי נזק לפני הטלה.
- פרצוף בעיגול: `DC.bust` ב-`figures.js`, חלון ריבועי סביב הראש (`HEAD`). מקצוע חדש = שורה ב-`HEAD`. בכל `.bust` משתמשים בו ולא ב-`DC.figure`.
- `node hudtest.mjs [תיקייה|-] [phone,small,low,desk,wide] [גרסה]` (כ-40 שניות לכל הגדלים): מדים, הטלות (מי באמת מעל הקובייה), וראשים. ‏`ONLY=mid,r-crit,heads` לחלק.
- הודעות על הלוח (`.dmgs`, ‏`.ended`, ‏`.oan`): `place` ב-`ui.js` מוצא מקום שלא מכסה דמות, ואם אין, מקטין (`tight`). הודעה חדשה = להוסיף את המחלקה ל-`place`.
- אפקט שנגמר: `ends`, ‏`lasting`, ‏`flushEnds` ב-`ui.js`, מהאירועים `unst` ו-`unzone`, פעם אחת בסוף פעולה. ‏`quiet` = כבר הוצג אחרת (ריכוז שנשבר, Save שהצליח).
- המשך משחק: `resumable()` ב-`ui.js` (‏`#res`) וב-`duo-ui.js` (‏`#cont`). אזהרה לפני מחיקה: `freshGame` (‏`#wold`, ‏`#wnew`).
- כרזת הנזק: `summary` ב-`ui.js` סוכמת את `roll`, ‏`save` ו-`dmg` של פעולה אחת. מוצגת מ-20% מה-HP המלא או כשמישהו נפל.

### מבנה חדש ב-0.24.1
- הודעות על הלוח: `place` בוחר מקום פעם אחת, ו-`seat` מזיז רק את ה-toast החדש. `boxOf` = המקום בלי אנימציית הכניסה.
- חלונית ארוכה בטלפון: `--ov` והמחלקה `tall`. אסור לתת לה גובה שמשתתף בגריד (`contain-intrinsic-size`), כי הלוח מתקצר.
- חלון הקובייה: `ahead` = ההתקפות הבאות באותה פעולה, `boxH` = הגובה לכל הרצף. הרקע `--slate`.
- `leftovers`: התקפה נספרת רק אם יש לה מטרה בלי Disadvantage, לפי `E.edge`.
- הדרקון: `cracks` ב-`dragon-art.js` (`.gl`, רק opacity משתנה), ו-`.rim` = קו מתאר למי שעומד ב-`UNDER`.
- בדיקה: `node steadytest.mjs [390x664,390x844] [seed]` (קרבות 2, 3, 5 ו-6 בטלפון, כל פריים נמדד, כדקה).

### מבנה חדש ב-0.23
- גרירה: `src/drag.js` (`DC.drag`: ‏`init`, ‏`cut`, ‏`on`). אין בו כללים: הוא קורא ל-`pick`, ל-`retarget` ול-`commit` של `ui.js`. מתחילה אחרי 10 פיקסלים למעלה. `cut` = ביטול, ונקרא מ-`closePop`. ‏`hurtsUs` ב-`ui.js` = שטח שפוגע בצוות שלי, אז השחרור משאיר את החלונית פתוחה.
- פעם במשחק: `once` על פעולה או `uniq` על קלף. המחלקות `uq` (צהוב) ו-`uqh` (ריפוי), רק כשזה יעשה משהו עכשיו (`uqOf` ב-`ui.js`), הצבעים `--uq` ו-`--uqh` ב-`look.css`.
- סיום תור: `leftovers` (מה אפשר באמת, בלי פעם במשחק ובלי קלף שרק מזיז), ‏`endHint` (‏`.endb[data-mv]`, לא כשיריב צמוד) ו-`askEnd` (‏`.endq`) ב-`ui.js`. ההגדרה: `dragon-cards-save-ends`. פעולה חדשה שלא עושה כלום לפעמים: לבדוק שם.
- בדיקות: `node dragtest.mjs [גדלים] [תיקייה|-]` ו-`node endtest.mjs [גדלים] [תיקייה|-]` (כחצי דקה), ‏`node tipplace.mjs [גדלים] [תיקייה|-] [seeds=5,11]` (כל 16 ההסברים, כדקה לגודל), ‏`xvfb-run -a /usr/bin/python3.12 dragwebkit.py 390x844|1280x800` (גרירה ב-WebKit, אירועים מלאכותיים).
- בדיקה חדשה בלחיצות: `chromium` מ-`pw.mjs`, שמכבה את תזכורת סיום התור. לא לקרוא ל-localStorage מתוך `addInitScript` לפני reload: ב-Chromium זה מאבד שמירות.

### מבנה חדש ב-0.22
- סיכום נזק: `turnSums` ו-`summary` ב-`ui.js`, חלון אחד בסוף תור. ההגדרה ב-`<מפתח השמירה>-dmgs`.

### תיקונים אחרונים ל-0.22: מבנה
- חלון הקובייה: `face` (מה כתוב), ‏`lay` (מודד את הגבהים לפי הסוף), ‏`chain` (ההטלות הבאות), ‏`flock` (מקדים Save של כמה דמויות מול אותו דבר, רק בתצוגה), ‏`hushAll` ו-`unpark` (הודעות). הודעה חדשה על המסך = להוסיף ל-`hushAll`.
- `mute:1` על מצב = הסיום שלו לא מוצג.

### מבנה חדש ב-0.21
- גודל דמות: `.tok .in` עם `grid-template-rows:100%`. בלי זה WebKit משאיר את ה-SVG בגובה הקודם. בדיקה: `node sizetest.mjs` (‏`sizecase.js` רץ גם ב-WebKit). ‏`DC.ui.ev` = הטיפול באירועים, לבדיקות.

### מבנה חדש ב-0.20
- מסכים (`ui.js`): `menu` (`#jr`, `#j2`, `#duel`, `#duo`), `enter` (להמשיך או חדש), `prep` = דמויות ואז `field` = זירה ורמה (`#next`, `#go`, חזרה `#bk`). ‏`nav`, ‏`backTo` ו-`hold` = כפתור החזרה של הטלפון. הבחירה האחרונה ב-`<מפתח השמירה>-who`.
- קו הכיוון: רק `aimLine`, ‏`aimSvg` ו-`reachOf` ב-`ui.js`, לטלפון ולמחשב. מצבים: `ring`, `ok`, `half`, `no` (עמוד), `far`. במחשב `DK.point` רק ממיר מיקום.
- משאב שנוצל: `spendMark(w)`.
- בדיקות: `node navtest.mjs`, ‏`node replaytest.mjs`, ‏`node aimtest.mjs [תיקייה|-]`, ‏`node paritytest.mjs` (אותם משחקים ב-390 וב-1280), ‏`node cubetest.mjs [400]` (מנוע), ‏`node cubeui.mjs [גדלים] [תיקייה|-] [seed]` (קרב 4 בלחיצות, seeds ‏5, 11, 23).
- `bosstest` ו-`textui` נופלות לפעמים כשהן רצות יחד עם בדיקות אחרות: להריץ לבד.

### מבנה חדש ב-0.19
- שתי שורות פעולה לכל דמות, מתחלקות ב-`low` שב-`render` (`ui.js`): `.acts` = Move, נשק וכפתורים זמניים, ‏`.cans` = שאר היכולות, אף פעם לא ריקה. המקום של `.cans` קבוע (`size` ב-`desk.js`). בדיקה: `rowtest.mjs`. הקלף הגדול: `zoom` ו-`fitZoom` ב-`desk.js`.

### מה השתנה ב-0.10.3 (ציד באגים, `reports/bughunt-0.10.3.md`)
- ‏{m} בטקסט = Move ועוד 1 (Charge). ‏`slots.note` = משפט למקצוע אחד בהסבר של המשאב.

### בדיקות וכלים
- `node uitest.mjs phone|desk fighter|wizard 0.05 [תיקייה]` (משחק מלא בלחיצות, `LVL=hard` ליריב הקשה)
- `node picktest.mjs phone|desk` (בחירה בתור היריב)
- `node conctest.mjs` (אזהרת ריכוז, ביטול, החלפה וסימן בלחיצות)
- `node movetest.mjs` (משבצות של Move ו-Charge בלחיצות)
- `node fxtest.mjs` (אפקט וצליל לכל סוג, עוצמות, צבעי קובייה, ריכוז, השתקה, קיצור בנגיעה, reduced motion)
- `node pacetest.mjs [קובץ]` (שניות לסבב בלי זמן חשיבה, כ-3 דקות)
- `node rogueui.mjs` (Rogue בלחיצות)
- `node clericui.mjs` (Cleric בלחיצות)
- `node levelstest.mjs` (מסך הרמות מול המנוע)
- `node rollstest.mjs` (הטלות נזק על המסך)
- `node savetest.mjs` (סדר ההצגה של Save עם נזק)
- `node textui.mjs` (טקסט חתוך ב-390, 360 ו-1280)
- `node oddsui.mjs [תיקייה]` (שורת הסיכוי, ADV, ‏Mace ודרגות הפגיעה בלחיצות, 390, 360 ו-1280)
- בדיקות בלחיצות לא מריצים יחד עם סימולציה, העומס מפיל אותן. ‏`sim.mjs` ו-`trace.mjs` מקבלים זוג: `rogue-fighter`, `rogue-wizard`. ‏`uitest.mjs` מקבל `FOE=`.

## AI

### מבנה `game/`
- `src/ai.js`: ‏`choose` = היריב הקשה, `normal` = היריב הרגיל (`quick` עם הגנות מטעויות). `quick` בלי סינון רץ גם בתוך `choose`, אז שינוי בו משנה את הקשה. הקשה משחק קדימה עתידים אפשריים. לא רואה את היד של השני. אין בו קוד לקלף מסוים.
- טבלת איזון של כל הזוגות: `node matrix.mjs [600] [normal|hard] [rogue-wizard | @cleric] [reports/x.md] [path=value]`. ‏`path=value` בודק מספר אחר בלי לשנות את הקוד. קורא את `src/` תוך כדי ריצה, אז להריץ ארוך מעותק של התיקייה.
- כל שינוי מספרים בקלף: להריץ שוב את `sim.mjs` ולעדכן את הדוח.

### 2 נגד 2 (מ-0.16 במשחק)
- מי שחיכה תור שלם (`P.wait`) מוכן לעבור גם בשטח מסוכן, אחרת שני אחרונים מחכים בלי סוף (תוקן ב-0.16, נבדק ב-`duotest.mjs`).

### מבנה חדש ב-0.21
- סימולציה: `leave` ב-`journeysim.mjs` = שחקן רגיל יוצא מסימון אחרי שתקף. ה-AI של 2 נגד 2 לא עושה את זה.

### מה השתנה ב-0.10.3 (ציד באגים, `reports/bughunt-0.10.3.md`)
- `P.wait` = התור הקודם נגמר בלי Action ובלי תזוזה. היריב הרגיל מתקרב אז, ולא רק מסבב 13.

### בדיקות וכלים
- `node sim.mjs 1200 20 2 reports/balance-<גרסה>.md` (איזון, כ-5 דקות. לבדיקה מהירה: `400 6 2 nocards`. עם `q0` ה-Fighter משחק כמו היריב הרגיל, `q1` ה-Wizard, `quick` שניהם, ודוח נפרד לכל אחד)
- `node leveltest.mjs` (בחירת רמת היריב ושמירה)
- `node slots.mjs [600]` (כמה תורות נתקעים בלי Spell Slot)

## מסע 1

### מבנה `game/`
- מסע: `src/data/monsters.js` (מפלצות, `monster:1` = לא ב-1 נגד 1, ‏`brain` = generator של פעולות, `look` = ציור), `src/journey.js` (קרבות, פרסים, התקדמות, בלי DOM), `src/journey-ui.js` (מסכים, שמירה, הסברים). שני קבצי הנתונים לא ב-`ORDER` של `sim.mjs`, אז כלי 1 נגד 1 לא רואים אותם. קרב חדש = שורה ב-`FIGHTS`. מהלך מסומן: op ‏`mark` (שטח עם `warn:1`, לא פוגע) ו-`fall` (יורד ופוגע במי שנשאר). ב-`ui.js`, ‏`FOE` = האויב שבמוקד, ו-`J` = ההווים של קרב מסע.
- בוסים (`boss:1` ב-`monsters.js`): `brain` מסמן (`mark` ומצב `ready`) ובתור הבא מפעיל (`fall`). ‏`pose` על מצב = התנוחה (`.tok[data-pose]`, ‏`.wp` ו-`.eyes` ב-`figures.js`). על שטח: `look:'mark'` = אפקט הסימון, `fall` = סוג האפקט והצליל של המכה (האירוע `fall`). התצוגה של הסימון: `warns` ב-`ui.js`. ה-AI של 1 נגד 1 לא רואה סימון (`harms`), אז הסימולציה נותנת לשחקן עותק שרואה (`see` ב-`journeysim.mjs`).
- שיעור קרב 1: `LESSON` ב-`journey.js` (לוח, יד, שליפות, קוביות, שלבים: `t` לפני הבחירה, `then` אחריה, `any` = לבחירה). שינוי בלוח או בשלבים: להעלות `v`, כי שמירה עם `v` אחר מתחילה מחדש. ‏`S.fix` = קוביות קבועות (`die` ב-`engine.js`). הסימון, הנעילה ו"נפתח לך" ב-`journey-ui.js` (`lesson`, `marks`, `unlock`). שינוי במנוע או ב-HP: להריץ `journeylesson.mjs`, `unlocktest.mjs`, `lessonsim.mjs` (מתור 4, מתחיל, 95% לפחות).
- עליית רמה בקרב מסע: `levelNew` ו-`levelShow` ב-`journey-ui.js`, חלון אחד לכל מה שנפתח. השורה של כל פריט = המשפט הראשון של הטקסט שלו, אז המשפט הראשון חייב לומר מה קורה. `unlock` = רק השיעור.
- הסידורים של המסע: `LAYOUTS` ב-`journey.js`, נפרד מ-`DC.rules.layouts`. ‏`jwizard` מתחיל עם 2 Spell Slots.
- הסברים במסע (מקרב 2): `TIP`, ‏`TIPS` ו-`CORE` ב-`journey-ui.js`. לכל היותר 3 חדשים בקרב (`tips.n`), ו-`CORE` שומר להם מקום. כשיש סימון על הלוח מוצג רק ההסבר עליו. ‏`opp` ו-`react` בתוך חלון השאלה (`ask`).
- סימון של בוס: `fair` ב-`monsters.js` מסמן רק מה שאפשר לתקוף ולצאת ממנו (`DC.monsters.hitLeave`). המשפט מעל הלוח: `markNote` ב-`ui.js`.
- `askOpp` על קרב ב-`FIGHTS`: בפעם הראשונה שהיריב מתרחק, השאלה מופיעה גם בלי קלף Reaction (`S.askOpp`). לא קיים ב-1 נגד 1.
- אחרי כל קרב חוזרים למפה. קרב מתחיל רק בלחיצה.
- פרסים במסע: `J.PICK=0`. התשתית (`REWARDS`, `take`) נשארת, אולי למסע 2.

### 2 נגד 2 (מ-0.16 במשחק)
- `unlocktest.mjs desk` נתקע לפעמים גם ב-0.14.1 המקורי: כשההסבר על עליית רמה פתוח, הבדיקה לא סוגרת אותו. המשחק תקין.

### מבנה חדש ב-0.21
- לשחקן: "אימון" = מסע 1 (לא "טוטוריאל").

### מבנה חדש ב-0.20
- לשחקן: "טוטוריאל" = מסע 1, "הרפתקה" = מסע 2. בקוד השמות הישנים נשארו.
- שידור חוזר: `data.replay` נפרד מהקרב השמור של ההתקדמות, `play(fi,re)`, בשני המסעות. הפסד: `#retry` ו-`#tomap`.

### בדיקות וכלים
- `node journeytest.mjs` (כללי המסע)
- `node journeysim.mjs [2000] [normal|novice|blind|hard] [fights=3,4] [classes.ogre.hp=200]` (אחוזי ניצחון במסע, יעדים 97%, 92-95%, 88%, 80%)
- `node journeyui.mjs phone|small|desk [תיקייה]` (מסע שלם בלחיצות, עם שמירה וחזרה בכל קרב)
- `node journeylesson.mjs phone|small|desk [תיקייה|-] [גרסה]` (השיעור בלחיצות עכבר אמיתיות. עם 0.12 הוא נכשל על Handaxe)
- `node journey142test.mjs` (Goblins, ‏Wizard, ‏Opportunity Attack, סימון)
- `node tipstest.mjs phone|small|desk` (ההסברים של 0.14.2 והמשפט על הסימון)
- `node guidetest.mjs phone|small|desk` (המדריך בקרב 2, ושמות ארוכים ב"נפתח לך")
- `node unlocktest.mjs phone|desk` ("נפתח לך")
- `node lessonsim.mjs`

## מסע 2

### מסע 2 (מ-0.17): "קן הדרקון"
- `src/journey2.js` (`DC.journey2`, בלי DOM): רשימת `FIGHTS`. קרב חדש = למלא את השורה שלו ולהוריד `soon`: ‏`lvl`, ‏`pillars` ו-`at` (הלוח והגיבור), `foes`, ולפי הצורך `deck`, ‏`cap`, ‏`keep`, ‏`tips`, ‏`arena`, ‏`props`. ההכנה של קרב משותפת: `DC.journey.make(J,...)`.
- `src/journey2-ui.js`: מפה, שמירה (`dragon-cards-j2`, הקרב שבאמצע לפי `id` ולא לפי מספר), הסברים (`TIP`, נחשב כהוצג רק כשנסגר). מסכי ניצחון והפסד: `winScreen` ו-`loseScreen` של `journey-ui.js`.
- `src/journey2-art.js`: ציורים מהמוקאפים (`design/mockups-journey2-0.2` ו-`0.3` בענף `claude/laughing-edison-fh28pj`), `rooms`, ‏`props`, ‏`floor`. דמות על הלוח: `DC.addFigure(id,ציור,חלון,פרצוף)`. `src/journey2.css`: זירה `.th-<arena>` ומפה, הצבעים ב-`look.css`.
- דבר אחר במקום עמוד: `prop` ו-`propName` בהווים. אותם חוקים כמו עמוד.
- ‏Pack Tactics: ‏`pack` ב-features, הכלל ב-`edgeWhy`. התג האדום: `J.adv` ב-`journey2.js` (נבדק מול הטלות אמיתיות ב-`j2test.mjs`).
- `keep` של הבועה כולל דמויות, HP, ‏AC ו-ADV. ‏`clean:1` ב-`DC.guide.say` = חץ רק כשהוא לא עובר עליהם.
- אין כלובים ואין בחירת חבר: הדמויות מצטרפות באמצע קרב. כל 6 הקרבות בנויים (מ-0.22).
- **קרב לצוות** (מ-0.18): שורה ב-`FIGHTS` עם `units` רצה על `DC.duo` (5×6, החוקים והמסך של 2 נגד 2). דמות = `{cls,at,lvl,cap,deck,keep,say}`, ‏`at` מספר או רשימה (אקראי), מפלצת = צד 1. ‏`join:[{round,units,fill}]` = מי שנכנס בתחילת הסבב (`fill` = עד כמה מפלצות חיות). סדר `units` = סדר התורות, בלי Initiative (מי שנכנס עם `fill`: הסדר בקרב הוא הגיבור החדש, הוותיק, ואז המפלצות). ‏`say` = הבועה בכניסה. ‏`after` = הרמה אחרי ניצחון, `heroes` = מי מופיע במסך הניצחון. ‏1-3 גיבורים, 1-4 מפלצות.
- במנוע: `createParty`, ‏`reinforce` (מ-`begin`, אירוע `join`), ‏`coming(S,side)`. יריב שבדרך מונע סיום, גיבור שבדרך לא מציל מהפסד. ההכנה: `makeTeam` ב-`journey.js`. מפלצת חדשה לקרב צוות: גם ב-`DC.duo.classes` (סוף החלק של ה-Kobolds ב-`monsters.js`), וה-`brain` שלה בוחר מ-`E.foesOf`.
- בממשק: `DC.ui.team(S,hooks)` עם `journey:1`, אז גם `J` וגם `TM` פעילים. ‏`late` = מי שכבר ב-`V` ועוד לא הופיע. ‏`joined` ב-`journey2-ui.js` = הבועה. ‏`.six` = יותר מ-5 דמויות. ‏`wide:1` ב-`DC.guide.say` = בועה רחבה ונמוכה בטלפון, לטקסט ארוך.
- בדיקות: `node j2test.mjs`, ‏`node j2ui.mjs [390x844,360x640,1280x800] [תיקייה|-]` (כ-25 שניות), ‏`node journeysim.mjs 3000 j2 [normal|novice]` (יעד מ-0.17.1: רגיל כ-93%, מתחיל כ-75%. קרב 2: ‏90-93% ו-70% לפחות), ‏`node partytest.mjs` (כללי קרב צוות), ‏`node ambushui.mjs [390x844,360x640,1280x800] [תיקייה|-] [seed]` (קרב 2 בלחיצות, כ-דקה. seed ‏11 = נפילה, הרמה והפסד), ‏`node j2save.mjs <הגרסה הקודמת>` (שמירה באמצע קרב).

### מבנה חדש ב-0.24.1
- `door` על גיבור ב-`join` = כניסה קבועה (`atDoor` ב-`engine.js`): המשבצת הראשונה ברשימה שפנויה ולא צמודה לאויב, בלי ללכת. `surround` משאיר לפחות אחת כזאת. בלי `door`: `behind`, כמו Rogue בקרב 4.
- `armorBrain`: קנס 10 על מרחק 3 מה-Fanatic כשמשם יש התקפה, אחרת 30.

### מבנה חדש ב-0.23
- הסברים בהרפתקה: `top:1` ב-`DC.guide.say` = `above` ב-`guide.js`. מנסה כמה צורות (`wide`, ‏`slim`, ‏`thin`, ‏`bare`) ובוחר את הגבוהה ביותר שלא מכסה כלום. בטלפון מותר לכסות את שורת התורות, כי ה-HP כתוב גם על הלוח. אסור `transition` על `.guide`: המידות נמדדות מיד.

### מבנה חדש ב-0.22
- הדרקון (`cinderwing` ב-`monsters.js`): ‏`body` = המשבצות שלו, `fixed` = לא זז ולא מקבל מצבים שמפילים, עוצרים או מאטים, `phases` = חלקי ה-HP של הגבולות, `air` = השלב שבאוויר, `minor` = הפעולה הקטנה אחרי תור של גיבור, `brain` = סוף הסבב (נשימה).
- כננות: `winch` על קרב, `S.winch`, ‏`S.pulled`, ‏`E.winches(S)`, הפעולה מ-`E.extras(S,w)`. ‏`melt` על `fall` = עמוד שנמס (לא כננת). אירועים: `phase`, ‏`winch`, ‏`melt`, ‏`immune`.
- בחירת צוות (0.24): ‏`seats` על קרב = המקומות של שני הנבחרים, ו-`pick:1` על דמות ב-`units` = אפשר לבחור אותה. ‏`J.cast(F,run)` מחזיר את הקרב עם הצוות של `run.team` (‏`units`, ‏`heroes`, ‏`party`), וכל מי שמצייר את הצוות עובר דרכו. ‏`run.team` = לפי סדר הבחירה, הלוח והתורות לפי הסדר ב-`units`. ‏`J.teamOk`, ‏`J.teamOf`, ‏`J.MATES`. שדה חדש על דמות חייב להיכנס ל-`copyUnit`.
- שני ה-Kobolds (0.24): ‏`join:[{ ph:2, call }]` = נכנסים בסוף התור שבו יריב הגיע לשלב 2 (‏`landed`, ‏`reinforce(S,1)` מ-`finish`). ‏`call` = השורה מ-`j2.call`. ‏`kobold3` ב-`monsters.js`: ‏`mob:1` = בלי אריח, רק HP על הלוח. ‏`last:1` על `cinderwing` = כשהוא מת הקרב נגמר. דמות `fixed` חוסמת את כל המשבצות שלה גם לחברים שלה (`roam`), ומתחת לדרקון באוויר בוחרים קודם את מי שעומד שם (`foeAt`, ‏`unitAt`, ‏`whoAt`).
- ציור: `src/dragon-art.js` (‏`DC.dragonArt`), מיקום ותנועה `src/dragon-ui.js` (‏`DC.dragonUI`), ‏`src/dragon.css`. מסכי הצוות והסיום: `teams` ו-`ending` ב-`journey2-ui.js`.
- בדיקות: `node dragontest.mjs` (מנוע), ‏`node dragonui.mjs [גדלים] [תיקייה|-] [seed]` (קרב 6 בלחיצות: שלושת הצוותים בשני הגדלים הראשונים, ואחד בשאר, כדקה לגודל), ‏`node teamtest.mjs [גדלים] [תיקייה|-]` (מסך הצוות, הסיום, המפה ושמירות מ-0.22 ומעלה, כדקה), ‏`node koboldui.mjs [גדלים] [תיקייה|-]` (ה-Kobolds על המסך, כחצי דקה), ‏`node sumtest.mjs`. סימולציה: ‏`node journeysim.mjs 3000 j2 fights=6 team=rogue,cleric [winch=all|melee|none]`, ו-`novice+` = מתחיל שיוצא מסימון. `paritytest` לבד: כ-150 שניות.

### תיקונים אחרונים ל-0.22: מבנה
- הדרקון נבנה מחדש רק כש-`base` או התנוחה משתנים (`draw` ב-`dragon-ui.js`, ‏`SLACK`). מדידה תמיד דרך `still` (בלי ה-translate של הלוח). ‏`busy` = באמצע המראה או התרסקות. ‏`go(...,{free:1})` = התנועה מתבטלת כשהיא נגמרת. רעידת לוח: רק דרך `board.jolt`.
- צל והבזק של הדרקון: ‏`FLAT` ב-`dragon-art.js` (צללית), ‏`.shw` ו-`.zap`. אסור `filter` על `.drg3`. פה פתוח = `.opn`, שני הראשים באותו ציור.
- "לפתוח הכול": ‏`data.all` ב-`journey2-ui.js`, רץ דרך `replay`.
- בדיקות: `node dragonflicker.mjs [גדלים] [seed]` (קרב דרקון מלא במהירות רגילה, כ-2.5 דקות), ‏`node dicewin.mjs [גדלים] [seed]` (חלון הקובייה, כדקה), ‏`xvfb-run -a /usr/bin/python3.12 flickwebkit.py dragon|dice 390x844` (אותו דבר ב-WebKit), ‏`node lasttest.mjs [גדלים] [תיקייה|-]` (תווית, תפריט, שמירה מ-325 HP, לפתוח הכול, כ-40 שניות). המשותף: `flickcase.mjs`.

### מבנה חדש ב-0.21
- קרב 5 (`lair`): ‏`songBrain`, ‏`breathBrain`, ‏`breathCells`, ‏`safePull` ב-`monsters.js`. הסדר Fighter, ‏Rogue, ‏Wyrmling, ‏Harpy מבטיח תור לצאת. ‏`party` על קרב = מי מצויר במפה.
- הסברים: נחשב כהוצג אחרי "הבנתי" או 1.5 שניות. לחיצה כפולה לא סוגרת שניים (`GAP`).
- בדיקות: `node lairtest.mjs [250]`, ‏`node lairui.mjs [גדלים] [תיקייה|-] [seed]` (קרב 5 בלחיצות, כחצי דקה), ‏`node sizetest.mjs [גדלים]` (כדקה וחצי).

### מבנה חדש ב-0.20
- קובייה (`monsters.js`): מפתחות על מקצוע `engulf:{round,st}` ו-`split:{into}`. במנוע `within(P)`, ‏`host(S,w)`, ‏`gutless(def)` (סיבה `inside`), ‏`engulf`, ‏`divide`, ‏`letGo`, והמפתח `startHurt` על מצב. אירועים `engulf`, `free`, `split`. ‏`wait:1` על דמות ב-`units` = מקום שמור למי שייכנס מהפיצול. ‏`short` = שם קצר לאריח.

### מבנה חדש ב-0.19
- `rev` על שורה ב-`FIGHTS`: להעלות כשהמהלך של קרב משתנה. שמירה מאמצע הקרב עם `rev` אחר מתחילה אותו מחדש עם משפט אחד.
- `won`, ‏`bye:{cls,text}` = הכותרת והפרידה במסך הניצחון. הקלפים בו = החפיסה של הקרב הבא פחות מה שכבר היה.
- מצב `held` (Hold Person): `noMove`, ‏`endSave:'wis'`, ריכוז של ה-Fanatic. ה-`brain` של `armor` ו-`fanatic` ב-`monsters.js`.
- בדיקות: `node templeui.mjs [390x844,360x640,1280x800] [תיקייה|-] [seed]` (קרב 3 בלחיצות, כחצי דקה. seed ‏5 ו-11 = נפילה והרמה), ‏`node zoomtest.mjs [תיקייה|-]` (הקלף הגדול ושורת ה-Cantrips לכל קלף, 7 גדלים, בלי הבהוב, כ-25 שניות).

## 2 נגד 2

### 2 נגד 2 (מ-0.16 במשחק)
- המסך: `src/duo-ui.js` (`DC.duoUI`, בחירת צוות, אריחים, הצצה, סוף, שמירה ב-`dragon-cards-duo`) ו-`src/duo.css`. הלוח, היד והחלונית נשארים ב-`ui.js`: `use(D)` מחליף סט נתונים, ו-`TM` = ההווים של 2 נגד 2 (כמו `J` במסע). הטלפון לפי מוקאפ א ב-`duo.css`.
- בדיקות מסך: `node duoui.mjs [phone|low|small|desk|all] [תיקייה|-] [games=6] [seed=1]` (משחקים שלמים בלחיצות, כל לחיצה מושווית למנוע), `node duostates.mjs [תיקייה|-] [all|שם]` (כל מצב לבד: חפיפות, חיתוך, גודל כפתורים, שטח על חבר, Protection).
- מנוע: `DC.makeEngine(D,W,H)` ו-`DC.makeAI(D)`. בפנים `DC` = סט הנתונים שהתקבל. `DC.engine` = 4×5. ‏`DC.duo` = סט נפרד (`cards`, `classes`, `statuses`, `decks`, `rules`, `engine`, `ai`) על 5×6. כל כלל של צוות מאחורי `TEAM` (‏`rules.team`).
- `src/data/duo.js`: חוקים, סידורי עמודים, צורות של שטחים, קלפי חיזוק, חפיסות. נטען אחרי `ai.js`. ‏`orig` על קלף = מה שונה מה-SRD. ‏`src/duo-ai.js`: היריב הרגיל כצוות (`plan` נותן ציון לכל משבצת, `buff` מחשב כמה חיזוק שווה). אין יריב קשה לצוות.
- `E.create({seed,teams:[[a,b],[c,d]]})`: ‏`S.p` בסדר ה-Initiative ונשאר כך. מי שנפל נשאר ב-`S.p` ועל הלוח. כיוון על חבר: `aid:1` (אני או חבר), `lift:1` (חבר שנפל), והפעולה נשלחת עם `t`.
- שטח מיידי: `pick:'blast'` ו-`shape` (`sq2`, `sq3`, `cone2`, `cone3`, `front`, `line`, `ring`). ‏`spots` מחזיר `{to,cells,hit}`. ב-1 נגד 1 אין `blast`.
- מפתחות של מצבים רק לצוות: `tmp`, `bless`, `sharp`, `strAdv`, `palAdv`, `srcStart`. אירועים חדשים: `init`, `alone`, `raise`, `blast`, `absorb`, ותזוזה `how:'back'`. שאלת Reaction חדשה: `on:'guard'` עם `by` ו-`t`. סיבות חדשות: `target`, `nomate`.
- בדיקות: `node duotest.mjs` (כללים ויריב), `node duohunt.mjs [400] [seed] [random|ai]` (מצבים בלתי אפשריים, כל פעולה חוקית מתבצעת), `node duosim.mjs [300] [reports/x.md] [path=value]` (כל הצוותים, 1,000 לזוג בדקה), `node duosim.mjs trace <seed> fighter-wizard rogue-cleric` (משחק כתוב).
- יציאה חופשית: `E.flank(S,w,q,p)` ב-`engine.js` הוא המקום היחיד שמחליט, והתנועה, ההדגשה וה-AI קוראים ממנו. מספיק שחבר עומד צמוד ל-q, מכל כיוון. ‏`beside:1` על `pick:'tele'` = רק ליד חבר שעומד.
- תוצאות (1,000 לזוג, `reports/duo-0.14.2.md`): ממוצע לצוות 44-56% (Fighter + Rogue ‏55.8%, Fighter + Cleric ‏43.8%), זוג בודד 36-64%, מי שפותח 57.8%, ‏10 סבבים. לפני תיקון ה-HP: ‏39-62% (`reports/duo-0.14.1.md`).
- מוקאפים למסך: `design/mockups-duo-0.1/` (`mock.js`, `node shoot.mjs`, `node page.mjs`), ‏https://claude.ai/artifact/SAgixP5nFSt9KmtH4YBYQR. ‏א = שורת התורות (מומלץ), ב = צוות מול צוות, ג = הכול על הלוח. המספרים בתמונות מהמנוע.

## אתר

### מבנה `game/`
- גרסה במקום אחד: `src/registry.js`. `node build.mjs` בונה `dragon-cards-<גרסה>.html` עצמאי, ובשורש הריפו `index.html` זהה ו-`sw.js` (מ-`src/sw.js`).

### האתר (מ-0.21.1): GitHub Pages מהשורש של main
- כתובת: ‏https://deankilll.github.io/Dragon-Cards/ (אחרי שדין מפעיל Pages). בשורש: `index.html` ו-`sw.js` נבנים, אסור לערוך ידנית. ‏`manifest.webmanifest`, ‏`.nojekyll` והאייקונים קבועים. אייקון חדש: `node icon.mjs`.
- `src/sw.js`: הדף מהרשת, ומהמכשיר אם אין תשובה מלאה תוך 3 שניות. ההורדה ממשיכה ברקע. ‏cache בשם `dragon-cards-<גרסה>`, ונמחקים רק כאלה שמתחילים ב-`dragon-cards-`. מטפל רק בדף הראשי, ב-manifest ובאייקונים. קובץ חדש בשורש שהמשחק צריך = שורה ב-`CORE`.
- `src/site.js` (`DC.site`): קוד ההתקדמות `DC1.<סכום ביקורת>.<base64>` עם כל מפתחות `dragon-cards-*`, ורישום ה-service worker (רק https, לא ב-Claude). הכפתורים: `bindProg` ב-`ui.js`. ‏`.pcode` = המקום היחיד שבו מותר לסמן טקסט.
- המשחק לא טוען כלום מבחוץ (נבדק ב-`sitetest.mjs`, בקוד ובבקשות בפועל).
- בדיקות: `node sitetest.mjs [phone|desk]` (Chromium, כחצי דקה), ‏`xvfb-run -a /usr/bin/python3.12 sitewebkit.py 390x844` וגם `1280x800` (WebKitGTK, כ-45 שניות. ההתקנה כתובה בראש הקובץ). השרת: `siteserve.mjs`.
