// רישום נתונים. קלף או מקצוע חדש נכנס דרך כאן, בלי לגעת במנוע.
var DC = globalThis.DC = { version:'0.3', classes:{}, cards:{}, decks:{}, statuses:{}, granted:{},
  addClass(c){ DC.classes[c.id]=c; DC.decks[c.id]=DC.decks[c.id]||[]; },
  addCards(cls,list){ for(const c of list){ c.cls=cls; DC.cards[c.id]=c; DC.decks[cls].push(c.id); } } };
