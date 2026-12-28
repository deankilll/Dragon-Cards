// 2 נגד 2. סט נתונים נפרד מ-1 נגד 1, עם מנוע משלו: DC.duo = { cards, classes, statuses, granted, zones, decks, rules, engine, ai }.
// נטען אחרי engine.js ו-ai.js. לא ב-ORDER של sim.mjs, אז כלי 1 נגד 1 והמסע לא רואים אותו.
(function(){
const D=DC.duo={ cards:{...DC.cards}, classes:{...DC.classes}, statuses:{...DC.statuses}, granted:{...DC.granted}, zones:{...DC.zones}, decks:{...DC.decks} };
// ---------- כללים ----------
// layouts: 4 סידורי עמודים ל-5×6, כל אחד סימטרי בסיבוב, ואף אחד הוא לא תמונת מראה של אחר. גם אם דמות אחת עומדת באמצע הדרך תמיד יש דרך אחרת (duotest.mjs)
D.rules={ ...DC.rules, team:1, layouts:[[6,13,16,23],[7,10,19,22],[11,12,17,18],[6,8,21,23]],
  // ידיים קטנות יותר, כי יש שתיים. אין תוספת לצד שני: ה-Initiative מחליף אותה
  handFirst:4, handSecond:4, handMax:7, secondHp:0,
  // raise: חלק מה-HP המלא שאיתו קם מי שהרימו אותו
  raise:.4 };
// ---------- להרים חבר: פעולה של כולם. מקורי (ב-SRD אפשר רק לייצב מי שנפל) ----------
const raise={ id:'raise', lvl:1, lift:1, range:1, name:'להרים חבר', cost:'b', icon:'heal', text:'חבר צמוד שנפל קם עם 40% מה-HP המלא שלו. פעם אחת לכל דמות.', ops:[{ op:'raise' }] };
for(const id in D.classes) D.classes[id]={ ...D.classes[id], actions:[...D.classes[id].actions,raise] };
// איזון של 2 נגד 2 בלבד: HP לכל רמה. Wizard ‏8 ו-Rogue ‏9 אושרו על ידי דין. ‏Cleric ‏9 הוחלט לבד ב-0.16.1, ודין עוד לא אישר. ב-1 נגד 1 ובמסע: Wizard ‏11, Rogue ‏8
D.classes.wizard.hpUp=8; D.classes.rogue.hpUp=9; D.classes.cleric.hpUp=9;
// Sneak Attack: בצוות גם חבר שצמוד למטרה מספיק (pal ב-engine.js)
D.classes.rogue={ ...D.classes.rogue, features:D.classes.rogue.features.map(f=>f.id==='sneak1'?{ ...f, text:'פגיעה מוסיפה 2d6 נזק, פעם בתור שלך. צריך לעמוד צמוד ב-Melee, או שחבר צמוד למטרה, או Advantage. לא עם Disadvantage. ב-Critical Hit: פי שניים קוביות.' }:f) };
// ---------- שטחים ----------
// לכל קלף שטח צורה אמיתית, והוא פוגע בכל מי שבתוכה, גם בחבר וגם במי שהטיל. ב-1 נגד 1 אותם קלפים מכוונים על היריב, כמו תמיד.
// 5ft של ה-SRD לא נכנסים ללוח, אז הצורות לפי הרדיוס: ‏20ft = ‏3×3 (כמו Cloudkill), ‏10ft = ‏2×2. חרוט: ‏15ft = שתי שורות, ‏60ft = שלוש.
// הטקסט נכתב כאן כי הוא מתאר את הצורה. כל השאר (קוביות, Save, רמה, עלות) נשאר מהקלף המקורי
const area=(id,shape,text,more)=>{ const { place, ...c }=D.cards[id]; D.cards[id]={ ...c, pick:'blast', shape, text, ...more }; };
area('fireball','sq3','פיצוץ על 3×3: ‏{d} נזק fire, או חצי למי שהצליח ב-DEX Save. גם חבר ואתה נפגעים.');
area('necklace','sq3','פיצוץ על 3×3: ‏{d} נזק fire, או חצי למי שהצליח ב-DEX Save (DC 15). גם חבר ואתה נפגעים.');
area('icestorm','sq3','ברד על 3×3: ‏{d} נזק, או חצי למי שהצליח ב-DEX Save. בכל מקרה ה-Move הבא קטן במשבצת. גם חבר ואתה נפגעים.');
area('flamestrike','sq2','עמוד אש על 2×2: ‏{d} נזק fire ו-radiant, או חצי למי שהצליח ב-DEX Save. גם חבר ואתה נפגעים.');
area('finaldawn','sq3','אור על 3×3: ‏{d} נזק radiant ו-Blinded עד סוף התור הבא של מי שנפגע. מי שהצליח ב-CON Save: רק חצי נזק. גם חבר ואתה נפגעים.');
area('burning','cone2','חרוט לפניך, משבצת אחת ואז 3: ‏{d} נזק fire, או חצי למי שהצליח ב-DEX Save. גם חבר נפגע.');
area('cone','cone3','חרוט לפניך, משבצת אחת ואז 3 ו-3: ‏{d} נזק cold, או חצי למי שהצליח ב-CON Save. גם חבר נפגע.');
area('thunderwave','front','3 המשבצות הצמודות בכיוון אחד: {d} נזק thunder, והדיפה עד 2 משבצות. מי שהצליח ב-CON Save: חצי נזק, בלי הדיפה. גם חבר נפגע.');
area('dawnburst','ring','כל המשבצות שסביבך: {d} נזק radiant ו-Blinded עד סוף התור הבא של מי שנפגע. מי שהצליח ב-CON Save: רק חצי נזק. גם חבר נפגע.');
area('jlightning','line','קו ישר ממך עד סוף הלוח: {d} נזק lightning, או חצי למי שהצליח ב-DEX Save (DC 15). גם חבר נפגע.');
D.cards.pillarfall={ ...D.cards.pillarfall, text:D.cards.pillarfall.text.replace('יריב ששם סופג','מי ששם, גם חבר, סופג') };
// חדשים, מה-SRD
const add=(cls,l)=>{ for(const c of l) D.cards[c.id]={ ...c, cls, duo:1 }; };
add('wizard',[
  { id:'shatter', level:4, s:2, school:'evo', name:'Shatter', cost:'a', icon:'wave', range:3, pick:'blast', shape:'sq2', text:'רעש על 2×2: ‏{d} נזק thunder, או חצי למי שהצליח ב-CON Save. גם חבר ואתה נפגעים.', ops:[{ op:'save', stat:'con', d:[3,8], half:1, type:'thunder' }] },
  { id:'lightning', level:5, s:3, school:'evo', name:'Lightning Bolt', cost:'a', icon:'bolt', range:4, pick:'blast', shape:'line', text:'קו ישר ממך עד סוף הלוח: {d} נזק lightning, או חצי למי שהצליח ב-DEX Save. גם חבר נפגע.', ops:[{ op:'save', stat:'dex', d:[8,6], half:1, type:'lightning' }] },
]);
// ---------- קלפים שמחזקים חבר ----------
// aid:1 = על עצמי או על חבר, עד range. orig = מה שונה מה-SRD (מקורי), לתצוגה ב"אודות". בלי orig = לפי ה-SRD, חוץ ממשך: דקה או שעה הן 2 עד 4 תורות, כמו בכל המשחק
const S=D.statuses;
S.help={ name:'Help', icon:'voice', bad:1, palAdv:1, srcStart:1, worth:0, text:'ההתקפה הבאה נגדך של מי שעוזרים לו ב-Advantage, עד תחילת התור הבא של מי שעזר.' };
S.sharp={ name:'Oil of Sharpness', icon:'dagger', hit:3, sharp:3, n:2, worth:10, text:'עוד ‎+3 לפגיעה ולנזק של התקפות נשק.' };
S.heroism={ name:'Potion of Heroism', icon:'potion', tmp:10, bless:[1,4], n:3, worth:12, text:'עוד 1d4 לכל התקפה ו-Save, ו-10 HP זמניים שיורדים קודם.' };
S.hasted={ name:'Haste', icon:'speed', ac:2, speed:2, dexAdv:1, grant:'swing', worth:14, text:'עוד 2 משבצות ב-Move, ‏AC ‎+2, ‏Advantage ב-DEX Save, ועוד מכת נשק אחת בכל תור.' };
S.enlarged={ name:'Enlarge', icon:'fist', wdice:[1,4], strAdv:1, worth:6, text:'כל פגיעת נשק מוסיפה 1d4 נזק. Advantage ב-STR Save וב-STR Check.' };
S.ginv={ name:'Greater Invisibility', icon:'mirror', adv:1, foeDis:1, hush:1, worth:14, text:'התקפות שלך ב-Advantage והתקפות נגדך ב-Disadvantage.' };
D.granted.swing={ id:'swing', melee:1, range:1, name:'Haste', cost:'', icon:'speed', perTurn:1, text:'מכת נשק אחת, בלי Action.', ops:[{ op:'swing' }] };
add('cleric',[
  { id:'kinstep', level:3, s:2, needMate:1, beside:1, range:3, pick:'tele', name:'Kindred Step', cost:'b', icon:'kin', orig:'קלף מקורי שלנו, לא מה-SRD', text:'Teleport למשבצת פנויה שצמודה לחבר, עד 3 משבצות. בלי Opportunity Attack.', ops:[{ op:'tele' }] },
]);
add('fighter',[
  { id:'protection', level:2, name:'Protection', cost:'r', icon:'shield', orig:'ב-SRD זה Fighting Style ולא קלף', react:{ on:'guard' }, text:'Reaction. ההתקפה על חבר שצמוד אליך היא ב-Disadvantage.' },
  { id:'heroism', level:5, aid:1, range:1, name:'Potion of Heroism', cost:'b', icon:'potion', orig:'Bonus Action, ו-3 תורות', text:'עליך או על חבר צמוד: 10 HP זמניים, ועוד 1d4 לכל התקפה ו-Save. ל-3 תורות של מי ששתה.', ops:[{ op:'st', id:'heroism', who:'target' }] },
]);
add('wizard',[
  { id:'enlarge', level:3, s:2, conc:1, aid:1, range:2, name:'Enlarge', cost:'b', icon:'fist', orig:'Bonus Action', text:'עליך או על חבר: כל פגיעת נשק מוסיפה 1d4 נזק, ו-Advantage ב-STR Save.', ops:[{ op:'conc', id:'enlarged', who:'target' }] },
  { id:'hastespell', level:6, s:3, conc:1, aid:1, range:2, name:'Haste', cost:'b', icon:'speed', orig:'Bonus Action, עוד 2 משבצות במקום Move כפול, ובלי העייפות בסוף', text:'עליך או על חבר: עוד 2 משבצות ב-Move, ‏AC ‎+2, ועוד מכת נשק אחת בכל תור.', more:'גם Advantage ב-DEX Save.', ops:[{ op:'conc', id:'hasted', who:'target' }] },
  { id:'ginvspell', level:8, s:4, conc:1, aid:1, range:1, name:'Greater Invisibility', cost:'b', icon:'mirror', orig:'Bonus Action', text:'עליך או על חבר צמוד: התקפות שלו ב-Advantage והתקפות נגדו ב-Disadvantage.', ops:[{ op:'conc', id:'ginv', who:'target' }] },
]);
add('rogue',[
  { id:'help', level:1, needMate:1, range:1, name:'Help', cost:'b', icon:'voice', orig:'Bonus Action במקום Action', text:'ההתקפה הבאה של החבר על יריב שצמוד אליך היא ב-Advantage, עד תחילת התור הבא שלך.', ops:[{ op:'st', id:'help', who:'foe' }] },
  { id:'oil', level:5, aid:1, range:1, name:'Oil of Sharpness', cost:'b', icon:'dagger', orig:'Bonus Action במקום דקה, 2 תורות, וגם על נשק bludgeoning', text:'עליך או על חבר צמוד: עוד ‎+3 לפגיעה ולנזק של התקפות נשק. ל-2 תורות של מי שקיבל.', ops:[{ op:'st', id:'sharp', who:'target' }] },
]);
// אותם קלפים מ-1 נגד 1, ומעכשיו גם על חבר. הטווח מה-SRD: נגיעה = 1, ‏60ft = 3
const aid=(id,range,text,more)=>{ const c=D.cards[id]; D.cards[id]={ ...c, aid:1, range, text, ...more, ops:c.ops.map(o=>({ ...o, who:'target' })) }; }, burnt=' הקלף יוצא מהמשחק.';
aid('potion',1,'עליך או על חבר צמוד: ריפוי {h}.');
aid('healword',3,'עליך או על חבר: ריפוי {h}, רק עד חצי מה-HP המלא.'+burnt);
aid('cure',1,'עליך או על חבר צמוד: ריפוי {h}, רק עד חצי מה-HP המלא.'+burnt);
aid('faithcard',3,'עליך או על חבר: AC ‎+2 כל עוד הריכוז נמשך.');
aid('wardcard',1,'עליך או על חבר צמוד: בפעם הבאה שנזק מוריד ל-0, נשאר 1 HP.'+burnt);
D.cards.masscure={ ...D.cards.masscure, text:'עליך וגם על חבר עד 3 משבצות: ריפוי {h}, רק עד חצי מה-HP המלא של כל אחד.'+burnt, ops:[{ ...D.cards.masscure.ops[0], all:3 }] };
{ const K=D.classes.cleric; D.classes.cleric={ ...K, actions:K.actions.map(a=>a.id==='preserve'?{ ...a, aid:1, range:2, text:'עליך או על חבר: ריפוי {h}, רק עד חצי מה-HP המלא. פעם במשחק.', ops:a.ops.map(o=>({ ...o, who:'target' })) }:a) }; }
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
