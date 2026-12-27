// copies במקצוע = כמה עותקים מכל קלף בחפיסה. קלף שלא כתוב שם נמצא פעם אחת, ו-0 = נשאר בקוד ולא בחפיסה.
// saves = גרסאות שמשחק שמור מהן עדיין נפתח.
// רישום נתונים. קלף או מקצוע חדש נכנס דרך כאן, בלי לגעת במנוע.
var DC = globalThis.DC = { version:'0.16.4', saves:['0.8','0.9','0.9.1','0.9.2','0.9.3','0.9.4','0.10','0.10.1','0.10.2','0.10.3','0.10.4','0.10.5','0.10.6','0.11','0.11.1','0.11.2','0.12','0.13','0.14','0.14.1','0.14.2','0.15','0.16','0.16.1','0.16.2','0.16.3','0.16.4'],  classes:{}, cards:{}, decks:{}, statuses:{}, zones:{}, granted:{},
  addClass(c){ DC.classes[c.id]=c; DC.decks[c.id]=DC.decks[c.id]||[]; },
  addCards(cls,list){ for(const c of list){ c.cls=cls; DC.cards[c.id]=c; for(let n=DC.classes[cls].copies?.[c.id]??1;n-->0;) DC.decks[cls].push(c.id); } } };
