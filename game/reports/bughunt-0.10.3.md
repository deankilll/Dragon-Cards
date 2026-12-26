# ציד באגים, גרסה 0.10.3

נבדקו 69 קלפים, 18 פעולות, 40 יכולות, 34 מצבים ו-6 שטחים של 4 המקצועות, מול הטקסט ומול SRD 5.1 ו-5.2.1.

## נמצא ותוקן
| מה | לפני | אחרי | בדיקה |
|---|---|---|---|
| Arcane Hand | ‏Clenched Fist היה זמין כבר בתור ההטלה | מהתור הבא, כמו בטקסט וב-SRD | `hunttest` |
| Slow | ‏Action Surge ו-Fast Hands עקפו את "‏Action או Bonus Action" | לא עוקפים | `hunttest` |
| Reaction על מכה קטלנית | אחרי ויתור על נזק גדול, לא נשאלת גם על נזק קטן שמוריד ל-0 | נשאלת | `hunttest` |
| Indomitable | ה-Save החוזר התעלם מ-Advantage ו-Disadvantage | אותם תנאים | `hunttest` |
| Evasion | לא חל על DEX Save בסוף תור | חל | `hunttest` |
| נזק שנספג כולו | המסך הציג "−0" ואנימציית פגיעה | "נחסם, 0 נזק", וביומן הפירוט | `hunttest`, `logtest` |
| אזהרת שטח ב-Move | הופיעה גם כשכבר נפגעת ממנו בתור הזה | לא מופיעה | `hunttest` |
| היריב הרגיל נתקע | ב-7.9% מהמשחקים 3 תורות ריקים ברצף ומעלה, עד 16 | 0 מתוך 900, ומתקרב אחרי תור אחד | `hunttest` |
| הסבר Spell Slots של Cleric | הזכיר Arcane Recovery של Wizard | רק מה ששייך למקצוע | `hunttest` |
| HP של היריב ב-360 פיקסלים | המספר נחתך | נכנס | `textui` |
| סדר מתהפך | "Bonus Action. WIS Save" ודומיו נקראו הפוך מימין לשמאל | סדר נכון, 48 מקומות | `textui` |
| טקסטים לא מדויקים | משך, טווח, Reaction, או בונוס שלא היו כתובים | תוקנו ב-Fighter, ‏Wizard, ‏Cleric ובמצבים | `hunttest` |

## שונה מה-SRD, לא שונה כאן
| מה | אצלנו | ב-SRD |
|---|---|---|
| Insect Plague (תוקן ב-0.10.4) | ‏6d10, בלי Concentration | ‏4d10, עם Concentration |
| Guardian of Faith (מ-0.10.4: ‏2d8 עם תקרה) | ‏4d8, גם בהנחה, בלי תקרה | ‏20 נזק, רק בכניסה, עד 60 |
| Spirit Guardians | ‏4d8, בסוף התור, צמוד | ‏3d8, בתחילת התור או בכניסה, 15 רגל |
| Wall of Fire, Cloudkill | ‏6d8, ‏8d8 | ‏5d8, ‏5d8 |
| Thunderwave, Vampiric Touch | ‏3d8, ‏4d6 | ‏2d8, ‏3d6 |
| Javelin of Lightning | ‏DC 15, ‏7d6 | ‏DC 13, ‏4d6 |
| Web, Cloudkill | פוגעים בסוף תור | בתחילת תור |
| Guiding Bolt | ‏Advantage לכל ההתקפות עד סוף התור הבא | רק להתקפה הבאה |
| Shield | לא עוצר Magic Missile | עוצר |
| Greater Invisibility | בלי Concentration | עם Concentration |
| Preserve Life | 3 לכל רמה | 5 לכל רמה |
| Prone | בלי Disadvantage להתקפות של עצמך, קימה עולה משבצת | ‏Disadvantage, חצי Move |
| דחיפה לתוך Caltrops או Web | מי שנתפס נעצר באמצע הדחיפה | דחיפה לא נעצרת |
| Slow | ‏Move פחות משבצת, לחשים לא מתעכבים | חצי Move, ‏d20 על לחש |

## משחקים אוטומטיים
`node huntgames.mjs 400 25 400`: כל הזיווגים משני הצדדים. ‏4,800 ברגיל, ‏300 בקשה ו-4,800 במהלכים אקראיים. אפס קריסות, מצבים בלתי אפשריים ומשחקים שלא נגמרו.
בנוסף 12 משחקים שלמים בלחיצות (`logtest`): כל מה שעל המסך וביומן שווה למנוע.
