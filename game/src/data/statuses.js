// מצבים שיושבים על דמות. המנוע קורא רק את המפתחות, בלי לדעת מה שם המצב.
// ac/hit/dmg/str/int: תוספת. adv/dis: על ההתקפות שלי. foeAdv/foeDis: על התקפות נגדי.
// at:'start' = נגמר בתחילת התור הבא שלי. n = כמה סופי תור שלי זה מחזיק. worth = הערכה גסה ל-AI המהיר.
DC.statuses = {
  prone:      { name:'Prone', icon:'down', bad:1, stand:1, meleeFoeAdv:1, rangedFoeDis:1, worth:4, text:'התקפות Melee נגדך ב-Advantage. הקימה עולה את ה-Move הבא.' },
  restrained: { name:'Restrained', icon:'web', bad:1, noMove:1, dis:1, foeAdv:1, dexDis:1, endCheck:'str', worth:9, text:'בלי Move. התקפות שלך ב-Disadvantage, נגדך ב-Advantage. STR Check בסוף התור משחרר.' },
  slow:       { name:'Slow', icon:'slow', bad:1, ac:-2, dexSave:-2, noReact:1, aOrB:1, oneAttack:1, endSave:'wis', worth:11, text:'AC ו-DEX Save ‎−2. בלי Reaction. Action או Bonus Action, לא שניהם. התקפה אחת בתור. WIS Save בסוף התור משחרר.' },
  frost:      { name:'Ray of Frost', icon:'cold', bad:1, noMove:1, n:1, worth:2, text:'בלי Move בתור הבא.' },
  shocked:    { name:'Shocking Grasp', icon:'bolt', bad:1, noReact:1, at:'start', worth:1.5, text:'בלי Reaction עד תחילת התור הבא.' },
  icy:        { name:'Ice Storm', icon:'cold', bad:1, noMove:1, n:1, worth:2, text:'השטח קפוא. בלי Move בתור הבא.' },
  shield:     { name:'Shield', icon:'shield', ac:5, at:'start', worth:5, text:'AC ‎+5 עד תחילת התור הבא שלך.' },
  images:     { name:'Mirror Image', icon:'mirror', images:3, n:3, worth:10, text:'העתקים שסופגים התקפות במקומך.' },
  fireshield: { name:'Fire Shield', icon:'fire', thorns:{ d:[2,8], type:'fire' }, n:3, worth:11, text:'מי שפוגע בך ב-Melee סופג 2d8 נזק fire.' },
  leap:       { name:'Battle Leap', icon:'leap', reach:1, at:'end', worth:5, text:'התקפות Melee שלך מגיעות לשתי השורות בתור הזה.' },
  flame:      { name:'Flame Tongue', icon:'fire', wdice:[2,6,'fire'], n:2, worth:14, text:'כל פגיעת נשק: עוד 2d6 נזק fire.' },
  haste:      { name:'Potion of Speed', icon:'speed', ac:2, dexAdv:1, extra:1, n:3, worth:16, text:'AC ‎+2, Advantage ב-DEX Save, ועוד מכת Longsword בכל התקפה.' },
  spellguard: { name:'Spellguard Shield', icon:'ward', saveAdv:1, spellFoeDis:1, n:4, worth:11, text:'Advantage בכל Save. התקפות לחש נגדך ב-Disadvantage.' },
  giant:      { name:'Giant Strength', icon:'fist', str:2, n:99, worth:12, text:'STR 25: עוד ‎+2 לפגיעה ולנזק.' },
  sphere:     { name:'Flaming Sphere', icon:'fire', grant:'ram', foeTick:{ at:'end', save:'dex', d:[2,6], half:1, type:'fire' }, worth:13, text:'בסוף כל תור של היריב: DEX Save או 2d6 נזק fire. ב-Bonus Action הכדור מתנגש בו.' },
  wall:       { name:'Wall of Fire', icon:'fire', bad:1, zone:1, tick:{ at:'end', d:[5,8], type:'fire' }, worth:16, text:'מי שמסיים תור בשורה הבוערת סופג 5d8 נזק fire.' },
  cloud:      { name:'Cloudkill', icon:'poison', bad:1, tick:{ at:'start', save:'con', d:[5,8], half:1, type:'poison' }, worth:18, text:'בתחילת התור שלך: CON Save או 5d8 נזק poison.' },
  hand:       { name:'Arcane Hand', icon:'hand', grant:'fist', worth:16, text:'בכל תור, ב-Bonus Action: ‏Clenched Fist.' },
  elemental:  { name:'Elemental', icon:'rock', endOps:[{ op:'atk', kind:'melee', by:'spell', count:2, d:[2,8], plus:5, type:'bludgeoning', reach:1, summon:1 }], worth:20, text:'בסוף כל תור שלך מכה פעמיים.' },
};
// פעולות שמצב נותן לבעליו
DC.granted = {
  ram: { id:'ram', name:'Flaming Sphere', cost:'b', icon:'fire', perTurn:1, text:'DEX Save: {d} נזק fire. הצלחה: חצי.', ops:[{ op:'save', stat:'dex', d:[2,6], half:1, type:'fire' }] },
  fist: { id:'fist', name:'Clenched Fist', cost:'b', icon:'hand', perTurn:1, text:'התקפת לחש: {d} נזק force.', ops:[{ op:'atk', kind:'melee', by:'spell', d:[4,8], type:'force', reach:1, summon:1 }] },
};
