// 2 נגד 2. סט נתונים נפרד מ-1 נגד 1, עם מנוע משלו: DC.duo = { cards, classes, statuses, granted, zones, decks, rules, engine, ai }.
// נטען אחרי engine.js ו-ai.js. לא ב-ORDER של sim.mjs, אז כלי 1 נגד 1 והמסע לא רואים אותו.
(function(){
const D=DC.duo={ cards:{...DC.cards}, classes:{...DC.classes}, statuses:{...DC.statuses}, granted:{...DC.granted}, zones:{...DC.zones}, decks:{...DC.decks} };
// ---------- כללים ----------
// layouts: 4 סידורי עמודים ל-5×6, כל אחד סימטרי בסיבוב. גם אם דמות אחת עומדת באמצע הדרך תמיד יש דרך אחרת (duotest.mjs)
D.rules={ ...DC.rules, team:1, layouts:[[6,13,16,23],[8,11,18,21],[7,10,19,22],[7,14,15,22]],
  // ידיים קטנות יותר, כי יש שתיים. אין תוספת לצד שני: ה-Initiative מחליף אותה
  handFirst:4, handSecond:4, handMax:7, secondHp:0,
  // raise: חלק מה-HP המלא שאיתו קם מי שהרימו אותו
  raise:.4 };
// ---------- להרים חבר: פעולה של כולם. מקורי (ב-SRD אפשר רק לייצב מי שנפל) ----------
const raise={ id:'raise', lvl:1, lift:1, range:1, name:'להרים חבר', cost:'a', icon:'heal', text:'חבר צמוד שנפל קם עם 40% מה-HP המלא שלו. פעם אחת לכל דמות.', ops:[{ op:'raise' }] };
for(const id in D.classes) D.classes[id]={ ...D.classes[id], actions:[...D.classes[id].actions,raise] };
// ---------- שטחים ----------
// לכל קלף שטח צורה אמיתית, והוא פוגע בכל מי שבתוכה, גם בחבר וגם במי שהטיל. ב-1 נגד 1 אותם קלפים מכוונים על היריב, כמו תמיד.
// 5ft של ה-SRD לא נכנסים ללוח, אז הצורות לפי הרדיוס: ‏20ft = ‏3×3 (כמו Cloudkill), ‏10ft = ‏2×2. חרוט: ‏15ft = שתי שורות, ‏60ft = שלוש.
// הטקסט נכתב כאן כי הוא מתאר את הצורה. כל השאר (קוביות, Save, רמה, עלות) נשאר מהקלף המקורי
const area=(id,shape,text,more)=>{ const { place, ...c }=D.cards[id]; D.cards[id]={ ...c, pick:'blast', shape, text, ...more }; };
const all=' גם חבר נפגע.';
area('fireball','sq3','פיצוץ על 3×3. ‏DEX Save: {d} נזק fire. הצלחה: חצי.'+all+' גם אתה.');
area('necklace','sq3','פיצוץ על 3×3. ‏DC 15 DEX Save: {d} נזק fire. הצלחה: חצי.'+all+' גם אתה.');
area('icestorm','sq3','ברד על 3×3. ‏DEX Save: {d} נזק. הצלחה: חצי. בכל מקרה ה-Move הבא קטן במשבצת.'+all+' גם אתה.');
area('flamestrike','sq2','עמוד אש על 2×2. ‏DEX Save: {d} נזק fire ו-radiant. הצלחה: חצי.'+all+' גם אתה.');
area('finaldawn','sq3','אור על 3×3. ‏CON Save: {d} נזק radiant. כישלון: גם Blinded עד סוף התור הבא של מי שנפגע. הצלחה: חצי נזק.'+all+' גם אתה.');
area('burning','cone2','חרוט לפניך: משבצת אחת ואז 3. ‏DEX Save: {d} נזק fire. הצלחה: חצי.'+all);
area('cone','cone3','חרוט לפניך: משבצת אחת, ואז 3 ו-3. ‏CON Save: {d} נזק cold. הצלחה: חצי.'+all);
area('thunderwave','front','3 המשבצות הצמודות בכיוון אחד. ‏CON Save: {d} נזק thunder ונהדפים עד 2 משבצות. הצלחה: חצי, בלי הדיפה.'+all);
area('dawnburst','ring','כל המשבצות שסביבך. ‏CON Save: {d} נזק radiant. כישלון: גם Blinded עד סוף התור הבא של מי שנפגע. הצלחה: חצי נזק.'+all);
area('jlightning','line','קו ישר ממך עד סוף הלוח. ‏DC 15 DEX Save: {d} נזק lightning. הצלחה: חצי.'+all);
D.cards.pillarfall={ ...D.cards.pillarfall, text:D.cards.pillarfall.text.replace('יריב שם:','מי שעומד שם, גם חבר:').replace('של היריב','שלו') };
// חדשים, מה-SRD
const add=(cls,l)=>{ for(const c of l) D.cards[c.id]={ ...c, cls, duo:1 }; };
add('wizard',[
  { id:'shatter', level:4, s:2, school:'evo', name:'Shatter', cost:'a', icon:'sound', range:3, pick:'blast', shape:'sq2', text:'רעש על 2×2. ‏CON Save: {d} נזק thunder. הצלחה: חצי.'+all+' גם אתה.', ops:[{ op:'save', stat:'con', d:[3,8], half:1, type:'thunder' }] },
  { id:'lightning', level:5, s:3, school:'evo', name:'Lightning Bolt', cost:'a', icon:'bolt', range:4, pick:'blast', shape:'line', text:'קו ישר ממך עד סוף הלוח. ‏DEX Save: {d} נזק lightning. הצלחה: חצי.'+all, ops:[{ op:'save', stat:'dex', d:[8,6], half:1, type:'lightning' }] },
]);
D.engine=DC.makeEngine(D,5,6);
D.ai=DC.makeAI(D);
})();
