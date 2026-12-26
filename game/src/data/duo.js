// 2 נגד 2. סט נתונים נפרד מ-1 נגד 1, עם מנוע משלו: DC.duo = { cards, classes, statuses, granted, zones, decks, rules, engine, ai }.
// נטען אחרי engine.js ו-ai.js. לא ב-ORDER של sim.mjs, אז כלי 1 נגד 1 והמסע לא רואים אותו.
(function(){
const D=DC.duo={ cards:{...DC.cards}, classes:{...DC.classes}, statuses:{...DC.statuses}, granted:{...DC.granted}, zones:{...DC.zones}, decks:{...DC.decks} };
// ---------- כללים ----------
// layouts: 4 סידורי עמודים ל-5×6, כל אחד סימטרי בסיבוב. גם אם דמות אחת עומדת באמצע הדרך תמיד יש דרך אחרת (duotest.mjs)
D.rules={ ...DC.rules, team:1, layouts:[[6,13,16,23],[8,11,18,21],[7,10,19,22],[7,14,15,22]],
  // ידיים קטנות יותר, כי יש שתיים. אין תוספת לצד שני: ה-Initiative מחליף אותה
  handFirst:4, handSecond:4, handMax:7, secondHp:0 };
D.engine=DC.makeEngine(D,5,6);
D.ai=DC.makeAI(D);
})();
