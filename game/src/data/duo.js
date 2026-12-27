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
const raise={ id:'raise', lvl:1, lift:1, range:1, name:'להרים חבר', cost:'b', icon:'heal', text:'חבר צמוד שנפל קם עם 40% מה-HP המלא שלו. פעם אחת לכל דמות.', ops:[{ op:'raise' }] };
for(const id in D.classes) D.classes[id]={ ...D.classes[id], actions:[...D.classes[id].actions,raise] };
// איזון של 2 נגד 2 בלבד: HP לכל רמה. Wizard ‏8 ו-Rogue ‏9 אושרו על ידי דין. ‏Cleric ‏9 הוחלט לבד ב-0.16.1, ודין עוד לא אישר. ב-1 נגד 1 ובמסע: Wizard ‏11, Rogue ‏8
D.classes.wizard.hpUp=8; D.classes.rogue.hpUp=9; D.classes.cleric.hpUp=9;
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
  { id:'shatter', level:4, s:2, school:'evo', name:'Shatter', cost:'a', icon:'wave', range:3, pick:'blast', shape:'sq2', text:'רעש על 2×2. ‏CON Save: {d} נזק thunder. הצלחה: חצי.'+all+' גם אתה.', ops:[{ op:'save', stat:'con', d:[3,8], half:1, type:'thunder' }] },
  { id:'lightning', level:5, s:3, school:'evo', name:'Lightning Bolt', cost:'a', icon:'bolt', range:4, pick:'blast', shape:'line', text:'קו ישר ממך עד סוף הלוח. ‏DEX Save: {d} נזק lightning. הצלחה: חצי.'+all, ops:[{ op:'save', stat:'dex', d:[8,6], half:1, type:'lightning' }] },
]);
// ---------- קלפים שמחזקים חבר ----------
// aid:1 = על עצמי או על חבר, עד range. orig = מה שונה מה-SRD (מקורי), לתצוגה ב"אודות". בלי orig = לפי ה-SRD, חוץ ממשך: דקה או שעה הן 2 עד 4 תורות, כמו בכל המשחק
const S=D.statuses;
S.help={ name:'Help', icon:'voice', bad:1, palAdv:1, srcStart:1, worth:0, text:'ההתקפה הבאה נגדך של מי שעוזרים לו ב-Advantage, עד תחילת התור הבא של מי שעזר.' };
S.sharp={ name:'Oil of Sharpness', icon:'dagger', hit:3, sharp:3, n:2, worth:10, text:'עוד ‎+3 לפגיעה ולנזק של התקפות נשק.' };
S.heroism={ name:'Potion of Heroism', icon:'potion', tmp:10, bless:[1,4], n:3, worth:12, text:'עוד 1d4 לכל התקפה ו-Save, ו-10 HP זמניים שיורדים קודם.' };
S.hasted={ name:'Haste', icon:'speed', ac:2, speed:2, dexAdv:1, grant:'swing', worth:14, text:'AC ‎+2, עוד 2 משבצות ב-Move, ‏Advantage ב-DEX Save, ועוד מכת נשק אחת בכל תור.' };
S.enlarged={ name:'Enlarge', icon:'fist', wdice:[1,4], strAdv:1, worth:6, text:'כל פגיעת נשק: עוד 1d4 נזק. ‏Advantage ב-STR Save וב-STR Check.' };
S.ginv={ name:'Greater Invisibility', icon:'mirror', adv:1, foeDis:1, hush:1, worth:14, text:'‏Advantage להתקפות שלך ו-Disadvantage להתקפות נגדך.' };
D.granted.swing={ id:'swing', melee:1, range:1, name:'Haste', cost:'', icon:'speed', perTurn:1, text:'מכת נשק אחת, בלי Action.', ops:[{ op:'swing' }] };
add('cleric',[
  { id:'kinstep', level:3, s:2, needMate:1, beside:1, range:3, pick:'tele', name:'Kindred Step', cost:'b', icon:'kin', orig:'קלף מקורי שלנו, לא מה-SRD', text:'שיגור עד 3 משבצות, רק למשבצת פנויה שצמודה לחבר. בלי Opportunity Attack.', ops:[{ op:'tele' }] },
]);
add('fighter',[
  { id:'protection', level:2, name:'Protection', cost:'r', icon:'shield', orig:'ב-SRD זה Fighting Style ולא קלף', react:{ on:'guard' }, text:'Reaction. כשתוקפים חבר שצמוד אליך: ההתקפה ב-Disadvantage.' },
  { id:'heroism', level:5, aid:1, range:1, name:'Potion of Heroism', cost:'b', icon:'potion', orig:'Bonus Action, ו-3 תורות', text:'עליך או על חבר צמוד: 10 HP זמניים, ועוד 1d4 לכל התקפה ו-Save. ‏3 תורות של מי ששתה.', ops:[{ op:'st', id:'heroism', who:'target' }] },
]);
add('wizard',[
  { id:'enlarge', level:3, s:2, conc:1, aid:1, range:2, name:'Enlarge', cost:'b', icon:'fist', orig:'Bonus Action', text:'עליך או על חבר: כל פגיעת נשק מוסיפה 1d4 נזק, ו-Advantage ב-STR Save.', ops:[{ op:'conc', id:'enlarged', who:'target' }] },
  { id:'hastespell', level:6, s:3, conc:1, aid:1, range:2, name:'Haste', cost:'b', icon:'speed', orig:'Bonus Action, עוד 2 משבצות במקום Move כפול, ובלי העייפות בסוף', text:'עליך או על חבר: AC ‎+2, עוד 2 משבצות ב-Move, ‏Advantage ב-DEX Save, ועוד מכת נשק אחת בכל תור.', ops:[{ op:'conc', id:'hasted', who:'target' }] },
  { id:'ginvspell', level:8, s:4, conc:1, aid:1, range:1, name:'Greater Invisibility', cost:'b', icon:'mirror', orig:'Bonus Action', text:'עליך או על חבר צמוד: ‏Advantage להתקפות שלו ו-Disadvantage להתקפות נגדו.', ops:[{ op:'conc', id:'ginv', who:'target' }] },
]);
add('rogue',[
  { id:'help', level:1, needMate:1, range:1, name:'Help', cost:'b', icon:'voice', orig:'Bonus Action במקום Action', text:'על יריב צמוד: ההתקפה הבאה של החבר עליו ב-Advantage, עד תחילת התור הבא שלך.', ops:[{ op:'st', id:'help', who:'foe' }] },
  { id:'oil', level:5, aid:1, range:1, name:'Oil of Sharpness', cost:'b', icon:'dagger', orig:'Bonus Action במקום דקה, 2 תורות, וגם על נשק bludgeoning', text:'עליך או על חבר צמוד: עוד ‎+3 לפגיעה ולנזק של התקפות נשק. ‏2 תורות של מי שקיבל.', ops:[{ op:'st', id:'sharp', who:'target' }] },
]);
// אותם קלפים מ-1 נגד 1, ומעכשיו גם על חבר. הטווח מה-SRD: נגיעה = 1, ‏60ft = 3
const aid=(id,range,text,more)=>{ const c=D.cards[id]; D.cards[id]={ ...c, aid:1, range, text, ...more, ops:c.ops.map(o=>({ ...o, who:'target' })) }; }, burnt=' אחרי השימוש הקלף יוצא מהמשחק.';
aid('potion',1,'עליך או על חבר צמוד: ריפוי {h}.');
aid('healword',3,'עליך או על חבר: ריפוי {h}, עד חצי מה-HP שלו.'+burnt);
aid('cure',1,'עליך או על חבר צמוד: ריפוי {h}, עד חצי מה-HP שלו.'+burnt);
aid('faithcard',3,'עליך או על חבר: AC ‎+2 כל עוד הריכוז נמשך.');
aid('wardcard',1,'עליך או על חבר צמוד. פעם אחת: נזק שמוריד ל-0 משאיר 1 HP.'+burnt);
D.cards.masscure={ ...D.cards.masscure, text:'עליך וגם על חבר עד 3 משבצות: ריפוי {h}, עד חצי מה-HP של כל אחד.'+burnt, ops:[{ ...D.cards.masscure.ops[0], all:3 }] };
{ const K=D.classes.cleric; D.classes.cleric={ ...K, actions:K.actions.map(a=>a.id==='preserve'?{ ...a, aid:1, range:2, text:'עליך או על חבר: ריפוי {h}, עד חצי מה-HP שלו. פעם במשחק.', ops:a.ops.map(o=>({ ...o, who:'target' })) }:a) }; }
// ---------- חפיסות: 20 קלפים לכל דמות ----------
// out: עותק אחד יוצא על כל אזכור. in: נכנס
const deck=(cls,out,into)=>{ const l=D.decks[cls].slice(); for(const id of out) l.splice(l.indexOf(id),1); D.decks[cls]=l.concat(into); };
deck('fighter',['brace','javelins'],['protection','heroism']);
deck('wizard',['missile','thunderwave','misty','vampiric','slowcard','fireshield','handcard'],['burning','enlarge','shatter','lightning','hastespell','icestorm','ginvspell']);
deck('rogue',['steady','uncanny'],['help','oil']);
deck('cleric',['gbolt'],['kinstep']);
D.engine=DC.makeEngine(D,5,6);
D.ai=DC.makeAI(D);
})();
