// מצבים שיושבים על דמות. המנוע קורא רק את המפתחות, בלי לדעת מה שם המצב.
// ac/hit/dmg/str/int: תוספת. adv/dis: על ההתקפות שלי. foeAdv/foeDis: על התקפות נגדי.
// hush: הדמות מוסתרת, רק לתצוגה. nextAtk: נגמר אחרי ההתקפה הבאה שלי. safe: תזוזה בלי Opportunity Attack. endHurt: נזק בסוף התור של מי שהמצב עליו.
// deathWard: פעם אחת נשארים עם 1 במקום 0. foeTick.r: רק מי שעד המרחק הזה. bySrc: n נספר בסופי התור של מי שהטיל. look: סוג האפקט, כשהוא לא לפי המפתחות.
// at:'start' = נגמר בתחילת התור הבא שלי. n = כמה סופי תור שלי זה מחזיק. worth = הערכה גסה ל-AI המהיר.
DC.statuses = {
  prone:      { name:'Prone', icon:'down', bad:1, stand:1, meleeFoeAdv:1, rangedFoeDis:1, oppDis:1, worth:4, text:'התקפות Melee נגדך ב-Advantage, Ranged ב-Disadvantage, ו-Opportunity Attack שלך ב-Disadvantage, עד תחילת התור הבא שלך. אז קמים, ויש משבצת אחת פחות ב-Move.' },
  restrained: { name:'Restrained', icon:'web', bad:1, noMove:1, dis:1, foeAdv:1, dexDis:1, endCheck:'str', worth:9, text:'בלי Move. התקפות שלך ב-Disadvantage, נגדך ב-Advantage. STR Check בסוף התור משחרר.' },
  slow:       { name:'Slow', icon:'slow', bad:1, ac:-2, dexSave:-2, speed:-1, noReact:1, aOrB:1, oneAttack:1, endSave:'wis', worth:11, text:'AC ו-DEX Save ‎−2. Move קטן במשבצת. בלי Reaction. Action או Bonus Action, לא שניהם. התקפה אחת בתור. WIS Save בסוף התור משחרר.' },
  frost:      { name:'Ray of Frost', icon:'cold', bad:1, speed:-1, n:1, worth:1.5, text:'ה-Move הבא קטן במשבצת.' },
  shocked:    { name:'Shocking Grasp', icon:'bolt', bad:1, noReact:1, at:'start', worth:1.5, text:'בלי Reaction עד תחילת התור הבא שלך.' },
  icy:        { name:'Ice Storm', icon:'cold', bad:1, speed:-1, n:1, worth:1.5, text:'השטח קפוא. ה-Move הבא קטן במשבצת.' },
  shield:     { name:'Shield', icon:'shield', ac:5, at:'start', worth:5, text:'AC ‎+5 עד תחילת התור הבא שלך.' },
  images:     { name:'Mirror Image', icon:'mirror', images:3, n:3, worth:10, text:'העתקים שיכולים לספוג התקפות במקומך. כל פגיעה בהעתק מעלימה אותו. לחש Save, יד, נשק מרחף ו-Elemental לא פוגעים בהעתקים.' },
  fireshield: { name:'Fire Shield', icon:'fire', thorns:{ d:[2,8], type:'fire' }, n:3, worth:11, text:'מי שפוגע בך ב-Melee ממשבצת צמודה סופג 2d8 נזק fire.' },
  leap:       { name:'Battle Leap', icon:'leap', reach:1, at:'end', worth:5, text:'בתור הזה התקפות Melee שלך מגיעות עד 2 משבצות.' },
  flame:      { name:'Flame Tongue', icon:'fire', wdice:[2,6,'fire'], n:2, worth:14, text:'כל פגיעת נשק: עוד 2d6 נזק fire.' },
  haste:      { name:'Potion of Speed', icon:'speed', ac:2, dexAdv:1, extra:1, speed:2, n:2, worth:14, text:'AC ‎+2, Move של 5 משבצות, Advantage ב-DEX Save, ועוד מכת Longsword בכל התקפה ב-Action.' },
  spellguard: { name:'Spellguard Shield', icon:'ward', saveAdv:1, spellFoeDis:1, n:4, worth:11, text:'Advantage בכל Save. התקפות לחש נגדך ב-Disadvantage.' },
  giant:      { name:'Giant Strength', icon:'fist', str:2, n:99, worth:12, text:'STR 25: עוד ‎+2 לפגיעה, לנזק, ל-STR Save ול-DC של הקלפים.' },
  sphere:     { name:'Flaming Sphere', icon:'fire', grant:'ram', foeTick:{ at:'end', save:'dex', d:[2,6], half:1, type:'fire' }, worth:13, text:'בסוף כל תור של היריב: DEX Save או 2d6 נזק fire. ב-Bonus Action הכדור מתנגש בו.' },
  hand:       { name:'Arcane Hand', icon:'hand', grant:'fist', worth:16, text:'ב-Bonus Action בכל תור, מהתור שאחרי ההטלה: ‏Clenched Fist.' },
  elemental:  { name:'Elemental', icon:'rock', endOps:[{ op:'atk', kind:'melee', by:'spell', count:2, d:[2,8], plus:5, type:'bludgeoning', summon:1 }], worth:20, text:'בסוף כל תור שלך מכה פעמיים.' },
  hidden:     { name:'Hide', icon:'hide', adv:1, hush:1, at:'end', worth:0, text:'‏Advantage להתקפות שלך עד סוף התור שלך, גם אחרי שיוצאים מהמחסה.' },
  aimed:      { name:'Steady Aim', icon:'range', adv:1, nextAtk:1, at:'end', worth:0, text:'‏Advantage להתקפה הבאה שלך, עד סוף התור שלך.' },
  disengage:  { name:'Disengage', icon:'dodge', safe:1, at:'end', worth:0, text:'תזוזה בלי Opportunity Attack עד סוף התור שלך.' },
  unseen:     { name:'Eversmoking Bottle', icon:'mist', adv:1, hush:1, at:'end', worth:0, text:'‏Advantage להתקפות שלך עד סוף התור שלך.' },
  smoke:      { name:'Smoke', icon:'mist', foeDis:1, at:'start', worth:5, text:'Disadvantage להתקפות נגדך עד תחילת התור הבא שלך.' },
  invisible:  { name:'Greater Invisibility', icon:'mirror', adv:1, foeDis:1, hush:1, n:2, worth:7, text:'‏Advantage להתקפות שלך ו-Disadvantage להתקפות נגדך, עד סוף התור הבא שלך.' },
  blinded:    { name:'Blinded', icon:'blind', bad:1, dis:1, foeAdv:1, n:1, worth:7, text:'התקפות שלך ב-Disadvantage, התקפות נגדך ב-Advantage, עד סוף התור הבא שלך.' },
  poisoned:   { name:'Poisoned', icon:'poison', bad:1, dis:1, n:1, worth:5, text:'התקפות שלך ב-Disadvantage עד סוף התור הבא שלך.' },
  pinned:     { name:'Pinning Shot', icon:'arrow', bad:1, noMove:1, n:1, worth:4, text:'בלי Move עד סוף התור הבא שלך.' },
  venom:      { name:'Venom', icon:'poison', bad:1, endHurt:{ save:'con', d:[2,6], half:1, type:'poison' }, n:3, worth:13, text:'בסוף כל תור שלך: CON Save, ‏2d6 נזק poison, הצלחה: חצי. ‏3 תורות שלך.' },
  faith:      { name:'Shield of Faith', icon:'aegis', ac:2, look:'shield', worth:9, text:'AC ‎+2.' },
  lit:        { name:'Guiding Bolt', icon:'beam', bad:1, foeAdv:1, n:2, bySrc:1, worth:3, text:'Advantage להתקפות נגדך עד סוף התור הבא של היריב.' },
  halt:       { name:'Command', icon:'voice', bad:1, noMove:1, look:'debuff', n:1, worth:3, text:'בלי Move עד סוף התור הבא שלך.' },
  spirit:     { name:'Spiritual Weapon', icon:'hammer', grant:'spiritw', n:3, worth:14, text:'ב-Bonus Action בתור שלך הנשק תוקף, עד סוף התור השני הבא שלך.' },
  guardians:  { name:'Spirit Guardians', icon:'spirits', foeTick:{ at:'end', r:1, save:'wis', d:[3,8], half:1, type:'radiant' }, worth:15, text:'כל תור של היריב שנגמר כשהוא צמוד: WIS Save, ‏3d8 נזק radiant. הצלחה: חצי.' },
  deathward:  { name:'Death Ward', icon:'ward', deathWard:1, look:'shield', worth:16, text:'פעם אחת: נזק שמוריד ל-0 משאיר 1 HP.' },
  spiked:     { name:'Caltrops', icon:'caltrops', bad:1, noMove:1, n:1, worth:4, text:'בלי Move עד סוף התור שלך. ‏Teleport או דחיפה מהשטח משחררים.' },
};
// שטחים על הלוח. shape: צורה מתוך המנוע. נפגעים כשנכנסים וכשמסיימים שם תור, לכל היותר פעם אחת בכל תור.
// שטח שמונח על דמות פוגע בה מיד, וזה נחשב הפעם של אותו תור. עם enter רק כניסה פוגעת.
// castSave: Save רק ברגע הטלת הלחש. save: Save בכל פעם. d: נזק, חצי בהצלחה. st: מצב במקום נזק
DC.zones = {
  wall:  { name:'Wall of Fire', icon:'fire', shape:'line3', castSave:'dex', d:[6,8], type:'fire', worth:9, text:'מי שנכנס או מסיים כאן תור סופג 6d8 נזק fire.' },
  web:   { name:'Web', icon:'web', shape:'sq2', save:'dex', st:'restrained', worth:4, text:'מי שנכנס או מסיים כאן תור: DEX Save או Restrained.' },
  cloud: { name:'Cloudkill', icon:'poison', shape:'sq3', save:'con', d:[8,8], type:'poison', worth:10, text:'מי שנכנס או מסיים כאן תור: CON Save, 8d8 נזק poison. הצלחה: חצי.' },
  // foes: פוגע רק ביריבים של מי שהניח. cap: כמה נזק השטח עושה בסך הכול, ואז הוא נעלם
  guardian: { name:'Guardian of Faith', icon:'guardian', shape:'sq2', save:'dex', d:[2,8], type:'radiant', turns:3, foes:1, cap:60, worth:5, text:'פוגע רק ביריב של מי שהטיל. נכנס או מסיים כאן תור: DEX Save, ‏2d8 נזק radiant. הצלחה: חצי. נעלם אחרי 60 נזק בסך הכול.' },
  locusts: { name:'Insect Plague', icon:'locust', shape:'sq3', save:'con', d:[4,10], type:'piercing', look:'swarm', worth:9, text:'מי שנכנס או מסיים כאן תור, גם מי שהטיל: CON Save, ‏4d10 נזק piercing. הצלחה: חצי.' },
  // enter: פוגע רק במי שנכנס. turns: נשאר על הלוח בלי ריכוז. harm: כמה ה-AI נזהר
  caltrops: { name:'Caltrops', icon:'caltrops', shape:'sq2', save:'dex', st:'spiked', enter:1, turns:3, look:'piercing', harm:4, worth:4, text:'מי שנכנס לכאן, גם מי שהניח: DEX Save או בלי Move עד סוף התור שלו.' },
};
// פעולות שמצב נותן לבעליו
DC.granted = {
  ram: { id:'ram', place:1, range:4, name:'Flaming Sphere', cost:'b', icon:'fire', perTurn:1, text:'DEX Save: {d} נזק fire. הצלחה: חצי.', ops:[{ op:'save', stat:'dex', d:[2,6], half:1, type:'fire', summon:1 }] },
  spiritw: { id:'spiritw', place:1, range:3, name:'Spiritual Weapon', cost:'b', icon:'hammer', perTurn:1, text:'התקפת לחש: {d} נזק force.', ops:[{ op:'atk', kind:'melee', by:'spell', d:[2,6], mod:1, type:'force', summon:1 }] },
  fist: { id:'fist', place:1, range:4, name:'Clenched Fist', cost:'b', icon:'hand', perTurn:1, text:'התקפת לחש: {d} נזק force.', ops:[{ op:'atk', kind:'melee', by:'spell', d:[4,8], type:'force', summon:1 }] },
};
