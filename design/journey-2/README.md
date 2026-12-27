# תכנון מסע 2

תכנון בלבד. שום דבר כאן לא נטען במשחק, ושום קובץ ב-`game/` לא השתנה. הענף יוצא מ-`claude/amazing-shannon-yhuk02` (0.15).

- `index.html`: כל התכנון בדף אחד. נבנה עם `node page.mjs`.
- `mock.html` עם `mock.js`, `mock.css`, `base.css`: המוקאפים. `node shoot.mjs /tmp/shots` מצלם ובודק ב-390 וב-1440, ואז המרה ל-webp בתיקייה `img`.
- `figures.js`: ציורים מקוריים של 3 דרקונים ו-6 אויבים, באותו סגנון של `game/src/figures.js`.
- `proto/`: סימולציה למספרים המשוערים. קוראת את `game/src` ומשנה את המנוע רק בזיכרון.
  - `node proto/fights.mjs 500`: קרבות 1 עד 6.
  - `node proto/dragon.mjs 500 miss=0.15`: הדרקון, שחקן רגיל. מתחיל: `miss=0.5 novice=0.15`. שתי דמויות: `two=1 hp=250`.
  - אם `engine.js` השתנה, הסימולציה נעצרת ואומרת איזה תיקון צריך לעדכן.

המספרים של האויבים במקור נבדקו מול המרה ל-Markdown של SRD 5.2.1 (CC-BY-4.0), לא מול ה-PDF.
